export const ADMIN_PRIMARY_EMAIL = 'michaeltillgaard@gmail.com';
const TRIAL_START_KEY = 'racetimer.trialStartMs';
const POLICY_CACHE_KEY = 'racetimer.licensingPolicy';
const ACCOUNT_CACHE_KEY = 'racetimer.accountCache';

export interface CachedAccountInfo {
  uid: string;
  email: string;
  emailVerified: boolean;
  displayName: string;
  note: string;
  licenseApproved: boolean;
  licenseRequested: boolean;
  trialStartedAtMs: number | null;
}

export interface LicensingPolicy {
  licensingEnabled: boolean;
  trialDays: number;
}

export type AccessMode = 'licensed' | 'trial' | 'open' | 'locked' | 'preview';

export interface AccessStatus {
  mode: AccessMode;
  licensingEnabled: boolean;
  trialDays: number;
  trialDaysRemaining: number;
  trialEndsAtMs: number;
  account: CachedAccountInfo | null;
}

export interface AdminUserAccount {
  uid: string;
  email: string;
  displayName: string;
  note: string;
  licenseApproved: boolean;
  licenseRequested: boolean;
  licenseRequestedAtMs: number | null;
  trialStartedAtMs: number;
  createdAtMs: number;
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

export function loadCachedAccount(): CachedAccountInfo | null {
  try {
    const raw = localStorage.getItem(ACCOUNT_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedAccountInfo>;
    if (typeof parsed.uid === 'string' && typeof parsed.email === 'string') {
      return {
        uid: parsed.uid,
        email: parsed.email,
        emailVerified: parsed.emailVerified === true,
        displayName: typeof parsed.displayName === 'string' ? parsed.displayName : '',
        note: typeof parsed.note === 'string' ? parsed.note : '',
        licenseApproved: parsed.licenseApproved === true,
        licenseRequested: parsed.licenseRequested === true,
        trialStartedAtMs:
          typeof parsed.trialStartedAtMs === 'number' && Number.isFinite(parsed.trialStartedAtMs)
            ? parsed.trialStartedAtMs
            : null,
      };
    }
  } catch {
    // Ignore malformed cache
  }
  return null;
}

export function saveCachedAccount(account: CachedAccountInfo | null): void {
  try {
    if (!account) {
      localStorage.removeItem(ACCOUNT_CACHE_KEY);
    } else {
      localStorage.setItem(ACCOUNT_CACHE_KEY, JSON.stringify(account));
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
  account: CachedAccountInfo | null = null
): AccessStatus {
  const effectiveTrialStart =
    account?.trialStartedAtMs && account.trialStartedAtMs > 0
      ? Math.min(trialStartMs, account.trialStartedAtMs)
      : trialStartMs;
  const trialEndsAtMs = effectiveTrialStart + policy.trialDays * 86_400_000;
  const msRemaining = Math.max(0, trialEndsAtMs - Date.now());
  const trialDaysRemaining = Math.ceil(msRemaining / 86_400_000);

  const accountLicensed = Boolean(account && account.emailVerified && account.licenseApproved);

  if (accountLicensed) {
    return {
      mode: 'licensed',
      licensingEnabled: policy.licensingEnabled,
      trialDays: policy.trialDays,
      trialDaysRemaining,
      trialEndsAtMs,
      account,
    };
  }

  if (!policy.licensingEnabled) {
    return {
      mode: 'open',
      licensingEnabled: false,
      trialDays: policy.trialDays,
      trialDaysRemaining,
      trialEndsAtMs,
      account,
    };
  }

  if (!account || !account.emailVerified) {
    return {
      mode: 'preview',
      licensingEnabled: true,
      trialDays: policy.trialDays,
      trialDaysRemaining: policy.trialDays,
      trialEndsAtMs,
      account,
    };
  }

  if (policy.trialDays > 0 && Date.now() < trialEndsAtMs) {
    return {
      mode: 'trial',
      licensingEnabled: true,
      trialDays: policy.trialDays,
      trialDaysRemaining,
      trialEndsAtMs,
      account,
    };
  }

  return {
    mode: 'locked',
    licensingEnabled: true,
    trialDays: policy.trialDays,
    trialDaysRemaining: 0,
    trialEndsAtMs,
    account,
  };
}

/**
 * Synchronous, zero-network access status check using localStorage so the timer
 * opens immediately on launch even on weak harbor connections.
 */
export function getInstantAccessStatus(): AccessStatus {
  const trialStartMs = getOrCreateTrialStartMs();
  const policy = loadCachedPolicy();
  const account = loadCachedAccount();
  return computeAccessStatus(trialStartMs, policy, account);
}
