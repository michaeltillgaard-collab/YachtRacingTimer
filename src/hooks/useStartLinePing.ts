import { useCallback, useEffect, useMemo, useState } from 'react';

export interface LineEndpoint {
  lat: number;
  lon: number;
  accuracy: number | null;
  pingedAt: number;
}

export interface StartLineTelemetry {
  distanceM: number;
  isOcs: boolean;
  speedKn: number | null;
  etaSec: number | null;
  accuracyM: number | null;
}

export type LinePingError =
  | null
  | 'gps-unsupported'
  | 'location-denied'
  | 'location-unavailable'
  | 'line-too-short';

const LINE_BOAT_KEY = 'racetimer.lineBoat';
const LINE_PIN_KEY = 'racetimer.linePin';
const EARTH_RADIUS_M = 6371000;

function loadPoint(key: string): LineEndpoint | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<LineEndpoint>;
    if (typeof parsed.lat === 'number' && typeof parsed.lon === 'number') {
      return {
        lat: parsed.lat,
        lon: parsed.lon,
        accuracy: typeof parsed.accuracy === 'number' ? parsed.accuracy : null,
        pingedAt: typeof parsed.pingedAt === 'number' ? parsed.pingedAt : Date.now(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

function savePoint(key: string, point: LineEndpoint | null) {
  try {
    if (point === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(point));
  } catch {
    // Ignore storage errors
  }
}

interface LocalXY {
  x: number;
  y: number;
}

function toLocalMeters(origin: LineEndpoint, lat: number, lon: number): LocalXY {
  const rad = Math.PI / 180;
  const cosLat = Math.cos(origin.lat * rad);
  return {
    x: (lon - origin.lon) * rad * EARTH_RADIUS_M * cosLat,
    y: (lat - origin.lat) * rad * EARTH_RADIUS_M,
  };
}

interface LiveCoords {
  lat: number;
  lon: number;
  speedMs: number | null;
  headingDeg: number | null;
  accuracyM: number | null;
}

export function useStartLinePing(activeWatch: boolean, windDirectionDeg: number | null) {
  const [boatEnd, setBoatEnd] = useState<LineEndpoint | null>(() => loadPoint(LINE_BOAT_KEY));
  const [pinEnd, setPinEnd] = useState<LineEndpoint | null>(() => loadPoint(LINE_PIN_KEY));
  const [pinging, setPinging] = useState<'boat' | 'pin' | null>(null);
  const [pingError, setPingError] = useState<LinePingError>(null);
  const [liveCoords, setLiveCoords] = useState<LiveCoords | null>(null);

  const lineLengthM = useMemo(() => {
    if (!boatEnd || !pinEnd) return null;
    const p = toLocalMeters(boatEnd, pinEnd.lat, pinEnd.lon);
    return Math.round(Math.hypot(p.x, p.y));
  }, [boatEnd, pinEnd]);

  const lineReady = lineLengthM !== null && lineLengthM >= 5;

  const pingEnd = useCallback((which: 'boat' | 'pin') => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setPingError('gps-unsupported');
      return;
    }

    setPinging(which);
    setPingError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const point: LineEndpoint = {
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          accuracy: typeof pos.coords.accuracy === 'number' ? Math.round(pos.coords.accuracy) : null,
          pingedAt: Date.now(),
        };
        if (which === 'boat') {
          setBoatEnd(point);
          savePoint(LINE_BOAT_KEY, point);
        } else {
          setPinEnd(point);
          savePoint(LINE_PIN_KEY, point);
        }
        setLiveCoords({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          speedMs:
            typeof pos.coords.speed === 'number' && !Number.isNaN(pos.coords.speed)
              ? Math.max(0, pos.coords.speed)
              : null,
          headingDeg:
            typeof pos.coords.heading === 'number' && !Number.isNaN(pos.coords.heading)
              ? pos.coords.heading
              : null,
          accuracyM: typeof pos.coords.accuracy === 'number' ? Math.round(pos.coords.accuracy) : null,
        });
        setPinging(null);
      },
      (err) => {
        setPinging(null);
        setPingError(err.code === err.PERMISSION_DENIED ? 'location-denied' : 'location-unavailable');
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  const clearLine = useCallback(() => {
    setBoatEnd(null);
    setPinEnd(null);
    setLiveCoords(null);
    setPingError(null);
    savePoint(LINE_BOAT_KEY, null);
    savePoint(LINE_PIN_KEY, null);
  }, []);

  useEffect(() => {
    if (!activeWatch || !lineReady) {
      return;
    }
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setLiveCoords({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          speedMs:
            typeof pos.coords.speed === 'number' && !Number.isNaN(pos.coords.speed)
              ? Math.max(0, pos.coords.speed)
              : null,
          headingDeg:
            typeof pos.coords.heading === 'number' && !Number.isNaN(pos.coords.heading)
              ? pos.coords.heading
              : null,
          accuracyM: typeof pos.coords.accuracy === 'number' ? Math.round(pos.coords.accuracy) : null,
        });
      },
      () => {
        // Keep last known position if a watch tick temporarily fails
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 1000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [activeWatch, lineReady]);

  const telemetry = useMemo<StartLineTelemetry | null>(() => {
    if (!boatEnd || !pinEnd || !lineReady || !liveCoords) return null;

    const pinXY = toLocalMeters(boatEnd, pinEnd.lat, pinEnd.lon);
    const len = Math.hypot(pinXY.x, pinXY.y);
    if (len < 5) return null;

    // Unit vector along line from boatEnd -> pinEnd
    const ux = pinXY.x / len;
    const uy = pinXY.y / len;

    // Standard starboard-end committee boat: looking from boat -> pin, course side is right-hand normal (-uy, ux).
    let nx = -uy;
    let ny = ux;

    // If wind direction (where wind comes FROM) is known, align normal toward upwind course side.
    if (typeof windDirectionDeg === 'number' && !Number.isNaN(windDirectionDeg)) {
      const windRad = (windDirectionDeg * Math.PI) / 180;
      const upwindX = Math.sin(windRad);
      const upwindY = Math.cos(windRad);
      if (nx * upwindX + ny * upwindY < 0) {
        nx = -nx;
        ny = -ny;
      }
    }

    const boatXY = toLocalMeters(boatEnd, liveCoords.lat, liveCoords.lon);
    const signedDist = boatXY.x * nx + boatXY.y * ny;
    const isOcs = signedDist > 0;
    const distanceM = Math.round(Math.abs(signedDist));

    const speedMs = liveCoords.speedMs;
    const speedKn = speedMs !== null ? Number((speedMs * 1.94384).toFixed(1)) : null;

    let etaSec: number | null = null;
    if (!isOcs && speedMs !== null && speedMs > 0.25) {
      if (liveCoords.headingDeg !== null) {
        const cogRad = (liveCoords.headingDeg * Math.PI) / 180;
        const vx = speedMs * Math.sin(cogRad);
        const vy = speedMs * Math.cos(cogRad);
        const closingMs = vx * nx + vy * ny;
        if (closingMs > 0.25) {
          etaSec = Math.min(999, Math.round(distanceM / closingMs));
        }
      } else {
        etaSec = Math.min(999, Math.round(distanceM / speedMs));
      }
    }

    return {
      distanceM,
      isOcs,
      speedKn,
      etaSec,
      accuracyM: liveCoords.accuracyM,
    };
  }, [boatEnd, pinEnd, lineReady, liveCoords, windDirectionDeg]);

  const effectiveError: LinePingError =
    pingError || (boatEnd && pinEnd && lineLengthM !== null && lineLengthM < 5 ? 'line-too-short' : null);

  return {
    boatEnd,
    pinEnd,
    lineLengthM,
    lineReady,
    pinging,
    pingError: effectiveError,
    telemetry,
    pingBoat: () => pingEnd('boat'),
    pingPin: () => pingEnd('pin'),
    clearLine,
  };
}
