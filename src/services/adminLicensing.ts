import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { auth, googleProvider } from '../firebaseAuth';
import { fetchLicensingPolicy } from './licensing';
import {
  ADMIN_PRIMARY_EMAIL,
  loadCachedAccount,
  saveCachedAccount,
  saveCachedPolicy,
  sha256Hex,
  type AdminLicenseItem,
  type AdminUserAccount,
  type LicensingPolicy,
} from './licensingLocal';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export async function signInAdminWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
}

export async function checkIsUserAdmin(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === ADMIN_PRIMARY_EMAIL) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchAdminDashboardData(): Promise<{
  policy: LicensingPolicy;
  licenses: AdminLicenseItem[];
}> {
  const policy = await fetchLicensingPolicy();
  const path = 'adminLicenses';
  let adminSnap;
  try {
    adminSnap = await getDocs(query(collection(db, path), orderBy('createdAt', 'desc')));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path, auth.currentUser);
  }

  const rawItems = adminSnap.docs.map((docSnap) => {
    const d = docSnap.data();
    return {
      id: docSnap.id,
      code: typeof d.code === 'string' ? d.code : '',
      codeHash: typeof d.codeHash === 'string' ? d.codeHash : '',
      codeMasked: typeof d.codeMasked === 'string' ? d.codeMasked : '',
      label: typeof d.label === 'string' ? d.label : '',
      maxActivations: typeof d.maxActivations === 'number' ? d.maxActivations : 1,
      activations: typeof d.activations === 'number' ? d.activations : 0,
      activationVersion: typeof d.activationVersion === 'number' ? d.activationVersion : 1,
      revoked: d.revoked === true,
      createdAtMs: d.createdAt instanceof Timestamp ? d.createdAt.toMillis() : Date.now(),
      expiresAtMs: d.expiresAt instanceof Timestamp ? d.expiresAt.toMillis() : null,
    };
  });

  const enriched = await Promise.all(
    rawItems.map(async (item) => {
      if (!item.codeHash) return item;
      try {
        const redSnap = await getDoc(doc(db, 'licenses', item.codeHash));
        if (redSnap.exists()) {
          const rd = redSnap.data();
          if (typeof rd.activations === 'number') {
            return { ...item, activations: rd.activations };
          }
        }
      } catch {
        // Keep admin copy count if lookup fails
      }
      return item;
    })
  );

  return { policy, licenses: enriched };
}

export async function saveLicensingPolicy(
  uid: string,
  licensingEnabled: boolean,
  trialDays: number
): Promise<void> {
  const clampedDays = Math.max(0, Math.min(3650, Math.round(trialDays)));
  const path = 'appConfig/licensing';
  try {
    await setDoc(doc(db, 'appConfig', 'licensing'), {
      licensingEnabled,
      trialDays: clampedDays,
      updatedAt: serverTimestamp(),
      updatedBy: uid,
    });
    saveCachedPolicy({ licensingEnabled, trialDays: clampedDays });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path, auth.currentUser);
  }
}

function generateLicenseCodeString(): string {
  const pick = (len: number): string => {
    const bytes = new Uint8Array(len);
    crypto.getRandomValues(bytes);
    let out = '';
    for (let i = 0; i < len; i += 1) {
      out += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
    }
    return out;
  };
  return `YRT-${pick(4)}-${pick(4)}`;
}

function maskCode(code: string): string {
  const parts = code.split('-');
  if (parts.length === 3) {
    return `${parts[0]}-••••-${parts[2]}`;
  }
  return `••••-${code.slice(-4)}`;
}

function generateDocId(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function createFirebaseLicense(
  uid: string,
  opts: {
    label: string;
    maxActivations: number;
    expiresInDays: number | null;
  }
): Promise<AdminLicenseItem> {
  const code = generateLicenseCodeString();
  const codeHash = await sha256Hex(code);
  const codeMasked = maskCode(code);
  const label = opts.label.trim().slice(0, 80);
  const maxActivations = Math.max(1, Math.min(100, Math.round(opts.maxActivations)));
  const expiresAtTs =
    opts.expiresInDays !== null && opts.expiresInDays > 0
      ? Timestamp.fromMillis(Date.now() + Math.round(opts.expiresInDays) * 86_400_000)
      : null;

  const id = generateDocId();
  const batch = writeBatch(db);

  batch.set(doc(db, 'adminLicenses', id), {
    code,
    codeHash,
    codeMasked,
    label,
    maxActivations,
    activations: 0,
    activationVersion: 1,
    revoked: false,
    expiresAt: expiresAtTs,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    createdBy: uid,
  });

  batch.set(doc(db, 'licenses', codeHash), {
    codeMasked,
    label,
    maxActivations,
    activations: 0,
    activationVersion: 1,
    revoked: false,
    expiresAt: expiresAtTs,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `adminLicenses/${id}`, auth.currentUser);
  }

  return {
    id,
    code,
    codeHash,
    codeMasked,
    label,
    maxActivations,
    activations: 0,
    activationVersion: 1,
    revoked: false,
    createdAtMs: Date.now(),
    expiresAtMs: expiresAtTs ? expiresAtTs.toMillis() : null,
  };
}

export async function updateFirebaseLicense(
  item: AdminLicenseItem,
  patch: { revoked?: boolean; resetActivations?: boolean }
): Promise<AdminLicenseItem> {
  const nextRevoked = typeof patch.revoked === 'boolean' ? patch.revoked : item.revoked;
  const nextActivations = patch.resetActivations ? 0 : item.activations;
  const nextVersion = patch.resetActivations ? item.activationVersion + 1 : item.activationVersion;

  const updateFields = {
    revoked: nextRevoked,
    activations: nextActivations,
    activationVersion: nextVersion,
    updatedAt: serverTimestamp(),
  };

  const batch = writeBatch(db);
  batch.update(doc(db, 'adminLicenses', item.id), updateFields);
  batch.update(doc(db, 'licenses', item.codeHash), updateFields);

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `adminLicenses/${item.id}`, auth.currentUser);
  }

  return {
    ...item,
    revoked: nextRevoked,
    activations: nextActivations,
    activationVersion: nextVersion,
  };
}

export async function deleteFirebaseLicense(item: AdminLicenseItem): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'adminLicenses', item.id));
  batch.delete(doc(db, 'licenses', item.codeHash));

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `adminLicenses/${item.id}`, auth.currentUser);
  }
}

export async function fetchAdminUsers(): Promise<AdminUserAccount[]> {
  const path = 'users';
  let snap;
  try {
    snap = await getDocs(query(collection(db, path), orderBy('createdAt', 'desc')));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path, auth.currentUser);
  }

  return snap.docs.map((d) => {
    const data = d.data();
    return {
      uid: typeof data.uid === 'string' ? data.uid : d.id,
      email: typeof data.email === 'string' ? data.email : '',
      displayName: typeof data.displayName === 'string' ? data.displayName : '',
      note: typeof data.note === 'string' ? data.note : '',
      licenseApproved: data.licenseApproved === true,
      licenseRequested: data.licenseRequested === true,
      licenseRequestedAtMs:
        data.licenseRequestedAt instanceof Timestamp ? data.licenseRequestedAt.toMillis() : null,
      trialStartedAtMs:
        data.trialStartedAt instanceof Timestamp ? data.trialStartedAt.toMillis() : Date.now(),
      createdAtMs: data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now(),
    };
  });
}

export async function setUserLicenseApproval(uid: string, approved: boolean): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      licenseApproved: approved,
      updatedAt: serverTimestamp(),
    });
    const cached = loadCachedAccount();
    if (cached && cached.uid === uid) {
      saveCachedAccount({ ...cached, licenseApproved: approved });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path, auth.currentUser);
  }
}
