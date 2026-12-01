import { doc, getDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import {
  computeAccessStatus,
  getOrCreateTrialStartMs,
  loadCachedAccount,
  loadCachedPolicy,
  saveCachedPolicy,
  type AccessStatus,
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

  const account = loadCachedAccount();
  return computeAccessStatus(trialStartMs, policy, account);
}
