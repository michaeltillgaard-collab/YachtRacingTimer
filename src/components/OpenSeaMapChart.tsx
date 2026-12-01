import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { RaceTrackData } from '../hooks/useRaceTracker';

interface OpenSeaMapChartProps {
  track: RaceTrackData;
  isDay: boolean;
  offlineHint: string;
}

export const OpenSeaMapChart: React.FC<OpenSeaMapChartProps> = ({
  track,
  isDay,
  offlineHint,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOffline, setIsOffline] = useState(
    () => typeof navigator !== 'undefined' && navigator.onLine === false
  );

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || track.points.length < 2) return;

    const latLngs: L.LatLngExpression[] = track.points.map((p) => [p.lat, p.lon]);
    const startPt = track.points[0];
    const finishPt = track.points[track.points.length - 1];

    const map = L.map(el, {
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    L.tileLayer('https://tiles.openseamap.org/seamark/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; OpenSeaMap',
    }).addTo(map);

    const routeLine = L.polyline(latLngs, {
      color: isDay ? '#dc2626' : '#ff3b30',
      weight: 4,
      opacity: 0.95,
      lineJoin: 'round',
      lineCap: 'round',
    }).addTo(map);

    L.circleMarker([startPt.lat, startPt.lon], {
      radius: 6,
      fillColor: '#18ff4d',
      color: '#000000',
      weight: 2,
      fillOpacity: 1,
    }).addTo(map);

    L.circleMarker([finishPt.lat, finishPt.lon], {
      radius: 6,
      fillColor: '#ffffff',
      color: '#dc2626',
      weight: 2.5,
      fillOpacity: 1,
    }).addTo(map);

    const bounds = routeLine.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [28, 28], maxZoom: 16 });
    } else {
      map.setView([startPt.lat, startPt.lon], 14);
    }

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 120);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
    };
  }, [track, isDay]);

  return (
    <div className="relative z-0 h-[270px] w-full overflow-hidden">
      <div
        ref={containerRef}
        className={`h-full w-full ${isDay ? 'bg-sky-50' : 'bg-[#0a141c] brightness-95'}`}
      />
      {isOffline && (
        <div className="pointer-events-none absolute inset-x-3 top-3 z-[500] rounded-lg border border-amber-500/40 bg-black/80 px-3 py-2 text-center text-xs font-medium text-amber-200 backdrop-blur-sm">
          {offlineHint}
        </div>
      )}
    </div>
  );
};
