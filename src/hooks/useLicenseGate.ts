import { useCallback, useEffect, useState } from 'react';

export type LicenseStatus = 'checking' | 'trial' | 'licensed' | 'expired';

export interface LicenseState {
  status: LicenseStatus;
  deviceId: string | null;
  trialEndsAt: number | null;
  trialDaysLeft: number;
  licensedUntil: number | null;
  codeHint: string | null;
  offlineFirstRun: boolean;
}

interface CachedLicense {
  status: 'trial' | 'licensed' | 'expired';
  trialEndsAt: number;
  licensedUntil: number | null;
  codeHint: string | null;
  checkedAt: number;
}

const DEVICE_ID_KEY = 'racetimer.deviceId';
const CACHE_KEY = 'racetimer.licenseCache';
const DAY_MS = 24 * 60 * 60 * 1000;

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors
  }
}

function evaluateCache(cache: CachedLicense): Pick<
  LicenseState,
  'status' | 'trialEndsAt' | 'trialDaysLeft' | 'licensedUntil' | 'codeHint'
> {
  const now = Date.now();
  // Guard against trivial system clock rollback relative to last server check
  const effectiveNow = Math.max(now, cache.checkedAt);

  if (cache.status === 'licensed') {
    if (cache.licensedUntil === null || effectiveNow < cache.licensedUntil) {
      return {
        status: 'licensed',
        trialEndsAt: cache.trialEndsAt,
        trialDaysLeft: 0,
        licensedUntil: cache.licensedUntil,
        codeHint: cache.codeHint,
      };
    }
  }

  if (cache.status === 'trial' && effectiveNow < cache.trialEndsAt) {
    return {
      status: 'trial',
      trialEndsAt: cache.trialEndsAt,
      trialDaysLeft: Math.max(1, Math.ceil((cache.trialEndsAt - effectiveNow) / DAY_MS)),
      licensedUntil: null,
      codeHint: null,
    };
  }

  return {
    status: 'expired',
    trialEndsAt: cache.trialEndsAt,
    trialDaysLeft: 0,
    licensedUntil: null,
    codeHint: null,
  };
}

function readInitialCache(): {
  deviceId: string | null;
  cache: CachedLicense | null;
} {
  const deviceId = readStorage(DEVICE_ID_KEY);
  const raw = readStorage(CACHE_KEY);
  if (!raw) return { deviceId, cache: null };
  try {
    const parsed = JSON.parse(raw) as Partial<CachedLicense>;
    if (
      (parsed.status === 'trial' ||
        parsed.status === 'licensed' ||
        parsed.status === 'expired') &&
      typeof parsed.trialEndsAt === 'number' &&
      typeof parsed.checkedAt === 'number'
    ) {
      return {
        deviceId,
        cache: {
          status: parsed.status,
          trialEndsAt: parsed.trialEndsAt,
          licensedUntil:
            typeof parsed.licensedUntil === 'number' ? parsed.licensedUntil : null,
          codeHint: typeof parsed.codeHint === 'string' ? parsed.codeHint : null,
          checkedAt: parsed.checkedAt,
        },
      };
    }
  } catch {
    // Ignore invalid cache
  }
  return { deviceId, cache: null };
}

export function useLicenseGate() {
  const [state, setState] = useState<LicenseState>(() => {
    const { deviceId, cache } = readInitialCache();
    if (cache) {
      const evaluated = evaluateCache(cache);
      return {
        ...evaluated,
        deviceId,
        offlineFirstRun: false,
      };
    }
    return {
      status: 'checking',
      deviceId,
      trialEndsAt: null,
      trialDaysLeft: 30,
      licensedUntil: null,
      codeHint: null,
      offlineFirstRun: false,
    };
  });

  const applyServerPayload = useCallback(
    (payload: {
      status: 'trial' | 'licensed' | 'expired';
      deviceId: string;
      trialEndsAt: number;
      trialDaysLeft: number;
      licensedUntil: number | null;
      codeHint: string | null;
    }) => {
      writeStorage(DEVICE_ID_KEY, payload.deviceId);
      const cache: CachedLicense = {
        status: payload.status,
        trialEndsAt: payload.trialEndsAt,
        licensedUntil: payload.licensedUntil,
        codeHint: payload.codeHint,
        checkedAt: Date.now(),
      };
      writeStorage(CACHE_KEY, JSON.stringify(cache));
      setState({
        status: payload.status,
        deviceId: payload.deviceId,
        trialEndsAt: payload.trialEndsAt,
        trialDaysLeft: payload.trialDaysLeft,
        licensedUntil: payload.licensedUntil,
        codeHint: payload.codeHint,
        offlineFirstRun: false,
      });
    },
    []
  );

  const refreshLicense = useCallback(async () => {
    const storedDeviceId = readStorage(DEVICE_ID_KEY);
    try {
      const res = await fetch('/api/license/status', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'YachtRacingTimer',
        },
        body: JSON.stringify({ deviceId: storedDeviceId }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        status: 'trial' | 'licensed' | 'expired';
        deviceId: string;
        trialEndsAt: number;
        trialDaysLeft: number;
        licensedUntil: number | null;
        codeHint: string | null;
      };
      applyServerPayload(data);
    } catch {
      const { deviceId, cache } = readInitialCache();
      if (cache) {
        const evaluated = evaluateCache(cache);
        setState({
          ...evaluated,
          deviceId,
          offlineFirstRun: false,
        });
      } else {
        setState((prev) => ({
          ...prev,
          status: 'expired',
          offlineFirstRun: true,
        }));
      }
    }
  }, [applyServerPayload]);

  useEffect(() => {
    void refreshLicense();
    const handleOnline = () => {
      void refreshLicense();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [refreshLicense]);

  const activateCode = useCallback(
    async (rawCode: string): Promise<{ ok: boolean; error?: string }> => {
      const storedDeviceId = readStorage(DEVICE_ID_KEY);
      try {
        const res = await fetch('/api/license/activate', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'YachtRacingTimer',
          },
          body: JSON.stringify({
            deviceId: storedDeviceId,
            code: rawCode.trim().toUpperCase(),
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          error?: string;
          status?: 'trial' | 'licensed' | 'expired';
          deviceId?: string;
          trialEndsAt?: number;
          trialDaysLeft?: number;
          licensedUntil?: number | null;
          codeHint?: string | null;
        };
        if (!res.ok || !data.status || !data.deviceId) {
          return { ok: false, error: data.error || 'Activation failed' };
        }
        applyServerPayload({
          status: data.status,
          deviceId: data.deviceId,
          trialEndsAt: data.trialEndsAt ?? Date.now(),
          trialDaysLeft: data.trialDaysLeft ?? 0,
          licensedUntil: data.licensedUntil ?? null,
          codeHint: data.codeHint ?? null,
        });
        return { ok: true };
      } catch {
        return { ok: false, error: 'NETWORK_OFFLINE' };
      }
    },
    [applyServerPayload]
  );

  return {
    ...state,
    refreshLicense,
    activateCode,
  };
}
