import {
  doc,
  getDoc,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  computeAccessStatus,
  getOrCreateTrialStartMs,
  LicenseActivationError,
  loadCachedAccount,
  loadCachedPolicy,
  loadLocalReceipt,
  saveCachedPolicy,
  saveLocalReceipt,
  sha256Hex,
  type AccessStatus,
  type ActiveLicenseInfo,
  type LicensingPolicy,
} from './licensingLocal';

export * from './licensingLocal';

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

export async function fetchLicensingPolicy(): Promise<LicensingPolicy> {
  const path = 'appConfig/licensing';
  try {
    const snap = await getDoc(doc(db, 'appConfig', 'licensing'));
    if (!snap.exists()) {
      const fallback = { licensingEnabled: true, trialDays: 30 };
      saveCachedPolicy(fallback);
      return fallback;
    }
    const data = snap.data();
    const policy: LicensingPolicy = {
      licensingEnabled: typeof data.licensingEnabled === 'boolean' ? data.licensingEnabled : true,
      trialDays:
        typeof data.trialDays === 'number' && Number.isFinite(data.trialDays)
          ? Math.max(0, Math.min(3650, Math.round(data.trialDays)))
          : 30,
    };
    saveCachedPolicy(policy);
    return policy;
  } catch (error) {
    if (isOfflineFirestoreError(error)) {
      return loadCachedPolicy();
    }
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function resolveAccessStatus(): Promise<AccessStatus> {
  const trialStartMs = getOrCreateTrialStartMs();
  let policy: LicensingPolicy = loadCachedPolicy();

  try {
    policy = await fetchLicensingPolicy();
  } catch {
    // Fall back to cached policy if offline/uninitialized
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

  const account = loadCachedAccount();
  return computeAccessStatus(trialStartMs, policy, receipt, account);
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
