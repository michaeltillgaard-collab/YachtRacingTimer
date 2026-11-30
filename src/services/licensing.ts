import {
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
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
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';

export const ADMIN_PRIMARY_EMAIL = 'michaeltillgaard@gmail.com';
const TRIAL_START_KEY = 'racetimer.trialStartMs';
const LICENSE_RECEIPT_KEY = 'racetimer.licenseReceipt';
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export interface ActiveLicenseInfo {
  codeHash: string;
  codeMasked: string;
  label: string;
  activationVersion: number;
  expiresAtMs: number | null;
}

export interface LicensingPolicy {
  licensingEnabled: boolean;
  trialDays: number;
}

export type AccessMode = 'licensed' | 'trial' | 'open' | 'locked';

export interface AccessStatus {
  mode: AccessMode;
  licensingEnabled: boolean;
  trialDays: number;
  trialDaysRemaining: number;
  trialEndsAtMs: number;
  license: ActiveLicenseInfo | null;
}

export interface AdminLicenseItem {
  id: string;
  code: string;
  codeHash: string;
  codeMasked: string;
  label: string;
  maxActivations: number;
  activations: number;
  activationVersion: number;
  revoked: boolean;
  createdAtMs: number;
  expiresAtMs: number | null;
}

export type LicenseActivationErrorCode =
  | 'INVALID_FORMAT'
  | 'CODE_NOT_FOUND'
  | 'CODE_REVOKED'
  | 'CODE_EXPIRED'
  | 'MAX_ACTIVATIONS'
  | 'OFFLINE_OR_ERROR';

export class LicenseActivationError extends Error {
  code: LicenseActivationErrorCode;
  constructor(code: LicenseActivationErrorCode) {
    super(code);
    this.code = code;
  }
}

function isOfflineFirestoreError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes('offline') ||
    msg.includes('unavailable') ||
    msg.includes('network') ||
    msg.includes('failed to get document because the client is offline')
  );
}

export async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function getOrCreateTrialStartMs(): number {
  try {
    const raw = localStorage.getItem(TRIAL_START_KEY);
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > 0 && parsed <= Date.now() + 86_400_000) {
        return parsed;
      }
    }
    const now = Date.now();
    localStorage.setItem(TRIAL_START_KEY, String(now));
    return now;
  } catch {
    return Date.now();
  }
}

function loadLocalReceipt(): ActiveLicenseInfo | null {
  try {
    const raw = localStorage.getItem(LICENSE_RECEIPT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ActiveLicenseInfo>;
    if (
      typeof parsed.codeHash === 'string' &&
      typeof parsed.codeMasked === 'string' &&
      typeof parsed.activationVersion === 'number'
    ) {
      return {
        codeHash: parsed.codeHash,
        codeMasked: parsed.codeMasked,
        label: typeof parsed.label === 'string' ? parsed.label : '',
        activationVersion: parsed.activationVersion,
        expiresAtMs: typeof parsed.expiresAtMs === 'number' ? parsed.expiresAtMs : null,
      };
    }
  } catch {
    // Ignore malformed receipt
  }
  return null;
}

function saveLocalReceipt(receipt: ActiveLicenseInfo | null): void {
  try {
    if (!receipt) {
      localStorage.removeItem(LICENSE_RECEIPT_KEY);
    } else {
      localStorage.setItem(LICENSE_RECEIPT_KEY, JSON.stringify(receipt));
    }
  } catch {
    // Ignore storage errors
  }
}

export function clearLocalLicense(): void {
  saveLocalReceipt(null);
}

export function expireLocalTrialForTesting(): void {
  try {
    const past = Date.now() - 31 * 86_400_000;
    localStorage.setItem(TRIAL_START_KEY, String(past));
  } catch {
    // Ignore
  }
}

export function resetLocalTrial(): void {
  try {
    localStorage.setItem(TRIAL_START_KEY, String(Date.now()));
  } catch {
    // Ignore
  }
}

export async function fetchLicensingPolicy(): Promise<LicensingPolicy> {
  const path = 'appConfig/licensing';
  try {
    const snap = await getDoc(doc(db, 'appConfig', 'licensing'));
    if (!snap.exists()) {
      return { licensingEnabled: true, trialDays: 30 };
    }
    const data = snap.data();
    return {
      licensingEnabled: typeof data.licensingEnabled === 'boolean' ? data.licensingEnabled : true,
      trialDays:
        typeof data.trialDays === 'number' && Number.isFinite(data.trialDays)
          ? Math.max(0, Math.min(3650, Math.round(data.trialDays)))
          : 30,
    };
  } catch (error) {
    if (isOfflineFirestoreError(error)) {
      return { licensingEnabled: true, trialDays: 30 };
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function resolveAccessStatus(): Promise<AccessStatus> {
  const trialStartMs = getOrCreateTrialStartMs();
  let policy: LicensingPolicy = { licensingEnabled: true, trialDays: 30 };

  try {
    policy = await fetchLicensingPolicy();
  } catch {
    // Fall back to default policy if offline/uninitialized
  }

  let receipt = loadLocalReceipt();
  if (receipt) {
    if (receipt.expiresAtMs !== null && receipt.expiresAtMs <= Date.now()) {
      saveLocalReceipt(null);
      receipt = null;
    } else {
      const path = `licenses/${receipt.codeHash}`;
      try {
        const snap = await getDoc(doc(db, 'licenses', receipt.codeHash));
        if (!snap.exists()) {
          saveLocalReceipt(null);
          receipt = null;
        } else {
          const data = snap.data();
          const expMs =
            data.expiresAt instanceof Timestamp ? data.expiresAt.toMillis() : null;
          if (
            data.revoked === true ||
            data.activationVersion !== receipt.activationVersion ||
            (expMs !== null && expMs <= Date.now())
          ) {
            saveLocalReceipt(null);
            receipt = null;
          } else {
            receipt = {
              codeHash: receipt.codeHash,
              codeMasked: typeof data.codeMasked === 'string' ? data.codeMasked : receipt.codeMasked,
              label: typeof data.label === 'string' ? data.label : receipt.label,
              activationVersion: receipt.activationVersion,
              expiresAtMs: expMs,
            };
            saveLocalReceipt(receipt);
          }
        }
      } catch (error) {
        if (!isOfflineFirestoreError(error)) {
          handleFirestoreError(error, OperationType.GET, path);
        }
        // Offline: keep valid local receipt so sailors can race without internet
      }
    }
  }

  const trialEndsAtMs = trialStartMs + policy.trialDays * 86_400_000;
  const msRemaining = Math.max(0, trialEndsAtMs - Date.now());
  const trialDaysRemaining = Math.ceil(msRemaining / 86_400_000);

  if (receipt) {
    return {
      mode: 'licensed',
      licensingEnabled: policy.licensingEnabled,
      trialDays: policy.trialDays,
      trialDaysRemaining,
      trialEndsAtMs,
      license: receipt,
    };
  }

  if (!policy.licensingEnabled) {
    return {
      mode: 'open',
      licensingEnabled: false,
      trialDays: policy.trialDays,
      trialDaysRemaining,
      trialEndsAtMs,
      license: null,
    };
  }

  if (policy.trialDays > 0 && Date.now() < trialEndsAtMs) {
    return {
      mode: 'trial',
      licensingEnabled: true,
      trialDays: policy.trialDays,
      trialDaysRemaining,
      trialEndsAtMs,
      license: null,
    };
  }

  return {
    mode: 'locked',
    licensingEnabled: true,
    trialDays: policy.trialDays,
    trialDaysRemaining: 0,
    trialEndsAtMs,
    license: null,
  };
}

export async function activateLicenseCode(rawCode: string): Promise<ActiveLicenseInfo> {
  const cleaned = rawCode.trim().toUpperCase();
  if (!/^[A-Z0-9-]{4,32}$/.test(cleaned)) {
    throw new LicenseActivationError('INVALID_FORMAT');
  }

  const codeHash = await sha256Hex(cleaned);
  const path = `licenses/${codeHash}`;
  const ref = doc(db, 'licenses', codeHash);

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    if (isOfflineFirestoreError(error)) {
      throw new LicenseActivationError('OFFLINE_OR_ERROR');
    }
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (!snap.exists()) {
    throw new LicenseActivationError('CODE_NOT_FOUND');
  }

  const data = snap.data();
  if (data.revoked === true) {
    throw new LicenseActivationError('CODE_REVOKED');
  }

  const expMs = data.expiresAt instanceof Timestamp ? data.expiresAt.toMillis() : null;
  if (expMs !== null && expMs <= Date.now()) {
    throw new LicenseActivationError('CODE_EXPIRED');
  }

  const activations = typeof data.activations === 'number' ? data.activations : 0;
  const maxActivations = typeof data.maxActivations === 'number' ? data.maxActivations : 1;
  if (activations >= maxActivations) {
    throw new LicenseActivationError('MAX_ACTIVATIONS');
  }

  try {
    await updateDoc(ref, {
      activations: activations + 1,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    if (isOfflineFirestoreError(error)) {
      throw new LicenseActivationError('OFFLINE_OR_ERROR');
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }

  const receipt: ActiveLicenseInfo = {
    codeHash,
    codeMasked: typeof data.codeMasked === 'string' ? data.codeMasked : 'YRT-••••',
    label: typeof data.label === 'string' ? data.label : '',
    activationVersion: typeof data.activationVersion === 'number' ? data.activationVersion : 1,
    expiresAtMs: expMs,
  };
  saveLocalReceipt(receipt);
  return receipt;
}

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
  const path = `admins/${user.uid}`;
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
    handleFirestoreError(error, OperationType.LIST, path);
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

  // Sync live activation counts from /licenses/{codeHash}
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
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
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
    handleFirestoreError(error, OperationType.WRITE, `adminLicenses/${id}`);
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
    handleFirestoreError(error, OperationType.UPDATE, `adminLicenses/${item.id}`);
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
    handleFirestoreError(error, OperationType.DELETE, `adminLicenses/${item.id}`);
  }
}
