export const ADMIN_PRIMARY_EMAIL = 'michaeltillgaard@gmail.com';
const TRIAL_START_KEY = 'racetimer.trialStartMs';
const LICENSE_RECEIPT_KEY = 'racetimer.licenseReceipt';
const POLICY_CACHE_KEY = 'racetimer.licensingPolicy';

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

export async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function getOrCreateTrialStartMs(): number {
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

export function loadLocalReceipt(): ActiveLicenseInfo | null {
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

export function saveLocalReceipt(receipt: ActiveLicenseInfo | null): void {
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

export function loadCachedPolicy(): LicensingPolicy {
  try {
    const raw = localStorage.getItem(POLICY_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LicensingPolicy>;
      if (
        typeof parsed.licensingEnabled === 'boolean' &&
        typeof parsed.trialDays === 'number' &&
        Number.isFinite(parsed.trialDays)
      ) {
        return {
          licensingEnabled: parsed.licensingEnabled,
          trialDays: Math.max(0, Math.min(3650, Math.round(parsed.trialDays))),
        };
      }
    }
  } catch {
    // Ignore malformed cache
  }
  return { licensingEnabled: true, trialDays: 30 };
}

export function saveCachedPolicy(policy: LicensingPolicy): void {
  try {
    localStorage.setItem(POLICY_CACHE_KEY, JSON.stringify(policy));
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

export function computeAccessStatus(
  trialStartMs: number,
  policy: LicensingPolicy,
  receipt: ActiveLicenseInfo | null
): AccessStatus {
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

/**
 * Synchronous, zero-network access status check using localStorage so the timer
 * opens immediately on launch even on weak harbor connections.
 */
export function getInstantAccessStatus(): AccessStatus {
  const trialStartMs = getOrCreateTrialStartMs();
  const policy = loadCachedPolicy();
  let receipt = loadLocalReceipt();
  if (receipt && receipt.expiresAtMs !== null && receipt.expiresAtMs <= Date.now()) {
    saveLocalReceipt(null);
    receipt = null;
  }
  return computeAccessStatus(trialStartMs, policy, receipt);
}
