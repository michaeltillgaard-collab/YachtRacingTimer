import { useCallback, useEffect, useRef, useState } from 'react';

export interface RaceTrackPoint {
  lat: number;
  lon: number;
  t: number;
  spdKn: number | null;
}

export interface RaceTrackData {
  startedAt: number;
  endedAt: number;
  distanceNm: number;
  maxSpeedKn: number | null;
  avgSpeedKn: number | null;
  points: RaceTrackPoint[];
}

interface StoredActiveTrack {
  targetMs: number;
  points: RaceTrackPoint[];
  distanceM: number;
  maxSpeedKn: number | null;
}

const ACTIVE_TRACK_KEY = 'racetimer.activeTrack';
const EARTH_RADIUS_M = 6371000;
const MIN_INTERVAL_MS = 3000;
const FORCE_INTERVAL_MS = 15000;
const MIN_MOVE_M = 5;
const MAX_POINTS = 2400;

export function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * rad) *
      Math.cos(lat2 * rad) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return 2 * EARTH_RADIUS_M * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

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

function loadActiveTrack(targetMs: number | null): StoredActiveTrack | null {
  if (targetMs === null) return null;
  try {
    const raw = localStorage.getItem(ACTIVE_TRACK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredActiveTrack>;
    if (
      parsed.targetMs === targetMs &&
      Array.isArray(parsed.points) &&
      typeof parsed.distanceM === 'number'
    ) {
      return {
        targetMs,
        points: parsed.points,
        distanceM: parsed.distanceM,
        maxSpeedKn: typeof parsed.maxSpeedKn === 'number' ? parsed.maxSpeedKn : null,
      };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function saveActiveTrack(state: StoredActiveTrack | null): void {
  try {
    if (!state) {
      localStorage.removeItem(ACTIVE_TRACK_KEY);
    } else {
      localStorage.setItem(ACTIVE_TRACK_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function buildGpxXml(name: string, track: RaceTrackData): string {
  const safeName = name
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  const pts = track.points
    .map(
      (p) =>
        `      <trkpt lat="${p.lat.toFixed(6)}" lon="${p.lon.toFixed(6)}">\n        <time>${new Date(
          p.t
        ).toISOString()}</time>\n      </trkpt>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="YachtRacing Timer" xmlns="http://www.topografix.com/GPX/1/1">
  <metadata>
    <name>${safeName}</name>
    <time>${new Date(track.startedAt).toISOString()}</time>
  </metadata>
  <trk>
    <name>${safeName}</name>
    <trkseg>
${pts}
    </trkseg>
  </trk>
</gpx>`;
}

export function useRaceTracker(
  trackRouteEnabled: boolean,
  liveTelemetryEnabled: boolean,
  targetMs: number | null,
  nowMs: number
) {
  const isTrackingActive = trackRouteEnabled && targetMs !== null && nowMs >= targetMs;
  const isTelemetryActive = liveTelemetryEnabled && targetMs !== null && nowMs >= targetMs;
  const isWatchActive = isTrackingActive || isTelemetryActive;

  const [pointCount, setPointCount] = useState(0);
  const [distanceNm, setDistanceNm] = useState(0);
  const [currentSpeedKn, setCurrentSpeedKn] = useState<number | null>(null);
  const [currentHeadingDeg, setCurrentHeadingDeg] = useState<number | null>(null);
  const [maxSpeedKn, setMaxSpeedKn] = useState<number | null>(null);
  const [trackError, setTrackError] = useState<'denied' | 'unavailable' | null>(null);

  const stateRef = useRef<StoredActiveTrack | null>(null);
  const lastCogPointRef = useRef<{ lat: number; lon: number } | null>(null);
  const lastSpeedPointRef = useRef<{ lat: number; lon: number; t: number } | null>(null);

  // Sync or restore stored active track when targetMs or trackRouteEnabled changes
  useEffect(() => {
    if (targetMs === null || !trackRouteEnabled) {
      stateRef.current = null;
      setPointCount(0);
      setDistanceNm(0);
      setMaxSpeedKn(null);
      if (targetMs === null) {
        saveActiveTrack(null);
      }
    } else {
      const restored = loadActiveTrack(targetMs);
      if (restored) {
        stateRef.current = restored;
        setPointCount(restored.points.length);
        setDistanceNm(Number((restored.distanceM / 1852).toFixed(2)));
        setMaxSpeedKn(restored.maxSpeedKn);
      } else {
        const fresh: StoredActiveTrack = {
          targetMs,
          points: [],
          distanceM: 0,
          maxSpeedKn: null,
        };
        stateRef.current = fresh;
        setPointCount(0);
        setDistanceNm(0);
        setMaxSpeedKn(null);
      }
    }

    if (targetMs === null || (!trackRouteEnabled && !liveTelemetryEnabled)) {
      lastCogPointRef.current = null;
      lastSpeedPointRef.current = null;
      setCurrentSpeedKn(null);
      setCurrentHeadingDeg(null);
      setTrackError(null);
    }
  }, [trackRouteEnabled, liveTelemetryEnabled, targetMs]);

  useEffect(() => {
    if (!isWatchActive || targetMs === null) return;
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setTrackError('unavailable');
      return;
    }

    setTrackError(null);

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const now = Date.now();
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        const rawSpd =
          typeof pos.coords.speed === 'number' && !Number.isNaN(pos.coords.speed)
            ? Number((Math.max(0, pos.coords.speed) * 1.94384).toFixed(1))
            : null;

        if (rawSpd !== null) {
          setCurrentSpeedKn(rawSpd);
          lastSpeedPointRef.current = { lat, lon, t: now };
        } else if (!isTrackingActive) {
          const prevSpdPt = lastSpeedPointRef.current;
          if (!prevSpdPt) {
            lastSpeedPointRef.current = { lat, lon, t: now };
          } else {
            const dtSec = (now - prevSpdPt.t) / 1000;
            if (dtSec >= 2) {
              const dM = haversineMeters(prevSpdPt.lat, prevSpdPt.lon, lat, lon);
              if (dM / dtSec <= 23) {
                if (dM >= 1) {
                  setCurrentSpeedKn(Number(((dM / dtSec) * 1.94384).toFixed(1)));
                } else if (dtSec >= 5) {
                  setCurrentSpeedKn(0);
                }
                lastSpeedPointRef.current = { lat, lon, t: now };
              }
            }
          }
        }

        const rawHeading =
          typeof pos.coords.heading === 'number' &&
          Number.isFinite(pos.coords.heading) &&
          pos.coords.heading >= 0
            ? ((Math.round(pos.coords.heading) % 360) + 360) % 360
            : null;

        if (rawHeading !== null && (rawSpd === null || rawSpd >= 0.4)) {
          setCurrentHeadingDeg(rawHeading);
          lastCogPointRef.current = { lat, lon };
        } else if (!lastCogPointRef.current) {
          lastCogPointRef.current = { lat, lon };
        } else {
          const movedForCog = haversineMeters(
            lastCogPointRef.current.lat,
            lastCogPointRef.current.lon,
            lat,
            lon
          );
          if (movedForCog >= 5) {
            setCurrentHeadingDeg(
              bearingDegrees(lastCogPointRef.current.lat, lastCogPointRef.current.lon, lat, lon)
            );
            lastCogPointRef.current = { lat, lon };
          }
        }

        if (!isTrackingActive) return;

        const cur = stateRef.current ?? {
          targetMs,
          points: [],
          distanceM: 0,
          maxSpeedKn: null,
        };

        const prev = cur.points[cur.points.length - 1];
        let deltaM = 0;

        if (prev) {
          const dt = now - prev.t;
          if (dt < MIN_INTERVAL_MS) return;
          deltaM = haversineMeters(prev.lat, prev.lon, lat, lon);
          if (deltaM < MIN_MOVE_M && dt < FORCE_INTERVAL_MS) {
            return;
          }
        }

        // Ignore unrealistic GPS jumps (> 45 knots instantaneous teleport)
        if (prev && deltaM > 0) {
          const dtSec = Math.max(1, (now - prev.t) / 1000);
          if (deltaM / dtSec > 23) return;
        }

        let nextSpd = rawSpd;
        if (nextSpd === null && prev) {
          const dtSec = (now - prev.t) / 1000;
          if (dtSec > 0 && deltaM >= 1) {
            nextSpd = Number(((deltaM / dtSec) * 1.94384).toFixed(1));
            setCurrentSpeedKn(nextSpd);
          }
        }

        const nextDistanceM = cur.distanceM + (deltaM >= 2 ? deltaM : 0);
        const nextMaxSpd =
          nextSpd !== null
            ? cur.maxSpeedKn !== null
              ? Math.max(cur.maxSpeedKn, nextSpd)
              : nextSpd
            : cur.maxSpeedKn;

        let nextPoints = [...cur.points, { lat, lon, t: now, spdKn: nextSpd }];
        if (nextPoints.length > MAX_POINTS) {
          // Thin older points keeping start, every 2nd point, and latest tail
          const thinned: RaceTrackPoint[] = [nextPoints[0]];
          for (let i = 1; i < nextPoints.length - 20; i += 2) {
            thinned.push(nextPoints[i]);
          }
          nextPoints = thinned.concat(nextPoints.slice(-20));
        }

        const updated: StoredActiveTrack = {
          targetMs,
          points: nextPoints,
          distanceM: nextDistanceM,
          maxSpeedKn: nextMaxSpd,
        };
        stateRef.current = updated;
        saveActiveTrack(updated);

        setPointCount(nextPoints.length);
        setDistanceNm(Number((nextDistanceM / 1852).toFixed(2)));
        setMaxSpeedKn(nextMaxSpd);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setTrackError('denied');
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 2000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [isWatchActive, isTrackingActive, targetMs]);

  const snapshotTrack = useCallback((): RaceTrackData | undefined => {
    const cur = stateRef.current;
    if (!cur || cur.points.length < 2) return undefined;
    const startedAt = cur.targetMs;
    const endedAt = Math.max(startedAt + 1000, cur.points[cur.points.length - 1].t);
    const hours = (endedAt - startedAt) / 3_600_000;
    const distNm = Number((cur.distanceM / 1852).toFixed(2));
    const avgSpeedKn = hours > 0.001 ? Number((distNm / hours).toFixed(1)) : null;

    return {
      startedAt,
      endedAt,
      distanceNm: distNm,
      maxSpeedKn: cur.maxSpeedKn,
      avgSpeedKn,
      points: cur.points,
    };
  }, []);

  const clearTrack = useCallback(() => {
    stateRef.current = null;
    lastCogPointRef.current = null;
    lastSpeedPointRef.current = null;
    saveActiveTrack(null);
    setPointCount(0);
    setDistanceNm(0);
    setCurrentSpeedKn(null);
    setCurrentHeadingDeg(null);
    setMaxSpeedKn(null);
    setTrackError(null);
  }, []);

  return {
    isTrackingActive,
    isTelemetryActive,
    pointCount,
    distanceNm,
    currentSpeedKn,
    currentHeadingDeg,
    maxSpeedKn,
    trackError,
    snapshotTrack,
    clearTrack,
  };
}
