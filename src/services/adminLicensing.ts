import { signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { auth, googleProvider } from '../firebaseAuth';
import { fetchLicensingPolicy } from './licensing';
import {
  ADMIN_PRIMARY_EMAIL,
  loadCachedAccount,
  saveCachedAccount,
  saveCachedPolicy,
  type AdminUserAccount,
  type LicensingPolicy,
} from './licensingLocal';

export async function signInAdminWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(auth);
  saveCachedAccount(null);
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

export async function fetchAdminUsers(): Promise<AdminUserAccount[]> {
  const path = 'users';
  let snap;
  try {
    snap = await getDocs(query(collection(db, path), orderBy('createdAt', 'desc'), limit(250)));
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

export async function fetchAdminUids(): Promise<string[]> {
  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => d.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path, auth.currentUser);
  }
}

export async function fetchAdminDashboardData(): Promise<{
  policy: LicensingPolicy;
  users: AdminUserAccount[];
  adminUids: string[];
}> {
  const [policy, users, adminUids] = await Promise.all([
    fetchLicensingPolicy(),
    fetchAdminUsers(),
    fetchAdminUids(),
  ]);
  return { policy, users, adminUids };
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

export async function setUserAdminRole(
  uid: string,
  email: string,
  grant: boolean
): Promise<void> {
  const cleanEmail = email.trim().toLowerCase().slice(0, 200);
  if (!grant && cleanEmail === ADMIN_PRIMARY_EMAIL) {
    return;
  }
  const path = `admins/${uid}`;
  try {
    if (grant) {
      if (cleanEmail.length < 3) {
        throw new Error('Missing valid email for admin role');
      }
      await setDoc(doc(db, 'admins', uid), {
        email: cleanEmail,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(doc(db, 'admins', uid));
    }
  } catch (error) {
    handleFirestoreError(
      error,
      grant ? OperationType.CREATE : OperationType.DELETE,
      path,
      auth.currentUser
    );
  }
}
