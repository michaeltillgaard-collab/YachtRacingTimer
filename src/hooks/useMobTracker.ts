import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { haversineMeters } from './useRaceTracker';

export interface MobLockedPoint {
  lat: number;
  lon: number;
  accuracyM: number | null;
  lockedAt: number;
}

export interface MobCurrentPosition {
  lat: number;
  lon: number;
  speedKn: number | null;
  headingDeg: number | null;
  accuracyM: number | null;
  updatedAt: number;
}

export interface MobNavigationTelemetry {
  distanceM: number;
  bearingDeg: number;
  speedKn: number | null;
  accuracyM: number | null;
}

interface StoredMobState {
  triggeredAt: number;
  mobPoint: MobLockedPoint | null;
}

const ACTIVE_MOB_KEY = 'racetimer.activeMob';

function bearingDegrees(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const rad = Math.PI / 180;
  const phi1 = lat1 * rad;
  const phi2 = lat2 * rad;
  const dLon = (lon2 - lon1) * rad;
  const y = Math.sin(dLon) * Math.cos(phi2);
  const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);
  const deg = (Math.atan2(y, x) * 180) / Math.PI;
  return ((Math.round(deg) % 360) + 360) % 360;
}

function formatDecimalMinutes(absDeg: number, padDeg: number): string {
  const whole = Math.floor(absDeg);
  const mins = (absDeg - whole) * 60;
  return `${String(whole).padStart(padDeg, '0')}° ${mins.toFixed(3).padStart(6, '0')}'`;
}

export function formatNauticalCoords(lat: number, lon: number): string {
  const latHem = lat >= 0 ? 'N' : 'S';
  const lonHem = lon >= 0 ? 'E' : 'W';
  return `${formatDecimalMinutes(Math.abs(lat), 2)} ${latHem} · ${formatDecimalMinutes(
    Math.abs(lon),
    3
  )} ${lonHem}`;
}

export function formatMobElapsed(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

function loadStoredMob(): StoredMobState | null {
  try {
    const raw = localStorage.getItem(ACTIVE_MOB_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredMobState>;
    if (typeof parsed.triggeredAt !== 'number' || !Number.isFinite(parsed.triggeredAt)) {
      return null;
    }
    let mobPoint: MobLockedPoint | null = null;
    if (
      parsed.mobPoint &&
      typeof parsed.mobPoint.lat === 'number' &&
      typeof parsed.mobPoint.lon === 'number'
    ) {
      mobPoint = {
        lat: parsed.mobPoint.lat,
        lon: parsed.mobPoint.lon,
        accuracyM:
          typeof parsed.mobPoint.accuracyM === 'number' ? parsed.mobPoint.accuracyM : null,
        lockedAt:
          typeof parsed.mobPoint.lockedAt === 'number'
            ? parsed.mobPoint.lockedAt
            : parsed.triggeredAt,
      };
    }
    return {
      triggeredAt: parsed.triggeredAt,
      mobPoint,
    };
  } catch {
    return null;
  }
}

function saveStoredMob(state: StoredMobState | null): void {
  try {
    if (!state) localStorage.removeItem(ACTIVE_MOB_KEY);
    else localStorage.setItem(ACTIVE_MOB_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function useMobTracker() {
  const initialStored = useMemo(() => loadStoredMob(), []);

  const [triggeredAt, setTriggeredAt] = useState<number | null>(
    () => initialStored?.triggeredAt ?? null
  );
  const [mobPoint, setMobPoint] = useState<MobLockedPoint | null>(
    () => initialStored?.mobPoint ?? null
  );
  const [currentPos, setCurrentPos] = useState<MobCurrentPosition | null>(null);
  const [gpsError, setGpsError] = useState<'denied' | 'unavailable' | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const mobPointRef = useRef<MobLockedPoint | null>(mobPoint);
  mobPointRef.current = mobPoint;

  const triggeredAtRef = useRef<number | null>(triggeredAt);
  triggeredAtRef.current = triggeredAt;

  const isActive = triggeredAt !== null;

  // 250ms tick for crisp elapsed seconds while MOB is active
  useEffect(() => {
    if (!isActive) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => {
      setNowMs(Date.now());
    }, 250);
    return () => window.clearInterval(id);
  }, [isActive]);

  const lockIfNeeded = useCallback((pos: GeolocationPosition) => {
    const t = triggeredAtRef.current;
    if (t === null) return;

    const now = Date.now();
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;
    const accuracyM =
      typeof pos.coords.accuracy === 'number' && Number.isFinite(pos.coords.accuracy)
        ? Math.round(pos.coords.accuracy)
        : null;
    const speedKn =
      typeof pos.coords.speed === 'number' && !Number.isNaN(pos.coords.speed)
        ? Number((Math.max(0, pos.coords.speed) * 1.94384).toFixed(1))
        : null;
    const headingDeg =
      typeof pos.coords.heading === 'number' &&
      Number.isFinite(pos.coords.heading) &&
      pos.coords.heading >= 0
        ? ((Math.round(pos.coords.heading) % 360) + 360) % 360
        : null;

    setCurrentPos({
      lat,
      lon,
      speedKn,
      headingDeg,
      accuracyM,
      updatedAt: now,
    });

    if (!mobPointRef.current) {
      const locked: MobLockedPoint = {
        lat,
        lon,
        accuracyM,
        lockedAt: now,
      };
      mobPointRef.current = locked;
      setMobPoint(locked);
      saveStoredMob({ triggeredAt: t, mobPoint: locked });
    }
  }, []);

  // Continuous live GPS watch while MOB is active
  useEffect(() => {
    if (!isActive) return;
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGpsError('unavailable');
      return;
    }

    setGpsError(null);

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setGpsError(null);
        lockIfNeeded(pos);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError('denied');
        } else if (!mobPointRef.current) {
          setGpsError('unavailable');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 1000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [isActive, lockIfNeeded]);

  const triggerMob = useCallback(() => {
    const now = Date.now();
    triggeredAtRef.current = now;
    mobPointRef.current = null;
    setTriggeredAt(now);
    setMobPoint(null);
    setCurrentPos(null);
    setGpsError(null);
    setNowMs(now);
    saveStoredMob({ triggeredAt: now, mobPoint: null });

    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGpsError('unavailable');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsError(null);
        lockIfNeeded(pos);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setGpsError('denied');
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 2500 }
    );
  }, [lockIfNeeded]);

  const clearMob = useCallback(() => {
    triggeredAtRef.current = null;
    mobPointRef.current = null;
    setTriggeredAt(null);
    setMobPoint(null);
    setCurrentPos(null);
    setGpsError(null);
    saveStoredMob(null);
  }, []);

  const elapsedSec =
    triggeredAt !== null ? Math.max(0, Math.floor((nowMs - triggeredAt) / 1000)) : 0;

  const telemetry = useMemo<MobNavigationTelemetry | null>(() => {
    if (!mobPoint || !currentPos) return null;
    const distanceM = Math.round(
      haversineMeters(currentPos.lat, currentPos.lon, mobPoint.lat, mobPoint.lon)
    );
    const bearingDeg = bearingDegrees(
      currentPos.lat,
      currentPos.lon,
      mobPoint.lat,
      mobPoint.lon
    );
    return {
      distanceM,
      bearingDeg,
      speedKn: currentPos.speedKn,
      accuracyM: currentPos.accuracyM,
    };
  }, [mobPoint, currentPos]);

  return {
    isActive,
    triggeredAt,
    elapsedSec,
    mobPoint,
    currentPos,
    telemetry,
    gpsError,
    triggerMob,
    clearMob,
  };
}
