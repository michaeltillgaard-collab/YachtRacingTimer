import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { Compass, Download, ExternalLink, Map, Navigation, X } from 'lucide-react';
import { buildGpxXml, haversineMeters, type RaceTrackData } from '../hooks/useRaceTracker';
import type { Translations } from '../i18n/translations';

const OpenSeaMapChart = React.lazy(() =>
  import('./OpenSeaMapChart').then((m) => ({ default: m.OpenSeaMapChart }))
);

interface TrackViewerModalProps {
  open: boolean;
  onClose: () => void;
  raceName: string;
  date: string;
  elapsedTime?: string;
  track: RaceTrackData | null;
  isDay: boolean;
  t: Translations;
}

export const TrackViewerModal: React.FC<TrackViewerModalProps> = ({
  open,
  onClose,
  raceName,
  date,
  elapsedTime,
  track,
  isDay,
  t,
}) => {
  const [viewMode, setViewMode] = useState<'seamap' | 'track'>(() =>
    typeof navigator !== 'undefined' && navigator.onLine === false ? 'track' : 'seamap'
  );

  useEffect(() => {
    if (open) {
      setViewMode(
        typeof navigator !== 'undefined' && navigator.onLine === false ? 'track' : 'seamap'
      );
    }
  }, [open]);

  const plot = useMemo(() => {
    if (!track || track.points.length < 2) return null;

    const origin = track.points[0];
    const finishPt = track.points[track.points.length - 1];
    const rad = Math.PI / 180;
    const cosLat = Math.cos(origin.lat * rad);
    const R = 6371000;

    const xy = track.points.map((p) => ({
      x: (p.lon - origin.lon) * rad * R * cosLat,
      y: (p.lat - origin.lat) * rad * R,
    }));

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let minLat = Infinity;
    let maxLat = -Infinity;
    let minLon = Infinity;
    let maxLon = -Infinity;
    for (let i = 0; i < xy.length; i++) {
      const pt = xy[i];
      const raw = track.points[i];
      if (pt.x < minX) minX = pt.x;
      if (pt.x > maxX) maxX = pt.x;
      if (pt.y < minY) minY = pt.y;
      if (pt.y > maxY) maxY = pt.y;
      if (raw.lat < minLat) minLat = raw.lat;
      if (raw.lat > maxLat) maxLat = raw.lat;
      if (raw.lon < minLon) minLon = raw.lon;
      if (raw.lon > maxLon) maxLon = raw.lon;
    }

    const spanX = Math.max(40, maxX - minX);
    const spanY = Math.max(40, maxY - minY);
    const span = Math.max(spanX, spanY);

    const size = 320;
    const pad = 28;
    const drawSize = size - pad * 2;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;

    const projected = xy.map((pt) => ({
      sx: Number((size / 2 + ((pt.x - cx) / span) * drawSize).toFixed(1)),
      sy: Number((size / 2 - ((pt.y - cy) / span) * drawSize).toFixed(1)),
    }));

    const pathD = projected
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'}${p.sx},${p.sy}`)
      .join(' ');

    // Calculate friendly scale bar length
    const rawScaleMeters = span * 0.25;
    const niceSteps = [25, 50, 100, 200, 500, 1000, 2000, 5000];
    const scaleMeters =
      niceSteps.find((s) => s >= rawScaleMeters) ?? niceSteps[niceSteps.length - 1];
    const scalePx = Math.min(110, Math.max(24, (scaleMeters / span) * drawSize));
    const scaleLabel =
      scaleMeters >= 1000 ? `${(scaleMeters / 1000).toFixed(1)} km` : `${scaleMeters} m`;

    const straightM = Math.round(
      haversineMeters(origin.lat, origin.lon, finishPt.lat, finishPt.lon)
    );

    const seaMapZoom =
      span < 450 ? 16 : span < 1200 ? 15 : span < 3500 ? 14 : span < 9000 ? 13 : span < 25000 ? 12 : 11;

    return {
      size,
      pathD,
      start: projected[0],
      finish: projected[projected.length - 1],
      scalePx,
      scaleLabel,
      straightM,
      centerLat: (minLat + maxLat) / 2,
      centerLon: (minLon + maxLon) / 2,
      startLat: origin.lat,
      startLon: origin.lon,
      seaMapZoom,
    };
  }, [track]);

  if (!open || !track || !plot) return null;

  const handleDownloadGpx = () => {
    const gpx = buildGpxXml(raceName || 'YachtRacing Track', track);
    const blob = new Blob([gpx], { type: 'application/gpx+xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const slug = (raceName || 'race')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug || 'race'}-${date}.gpx`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openSeaMapUrl = `https://map.openseamap.org/?zoom=${plot.seaMapZoom}&lat=${plot.centerLat.toFixed(
    5
  )}&lon=${plot.centerLon.toFixed(5)}&mlat=${plot.startLat.toFixed(5)}&mlon=${plot.startLon.toFixed(5)}`;

  const overlayCls = isDay ? 'bg-slate-900/50' : 'bg-black/80';
  const panelCls = isDay
    ? 'border-slate-300 bg-white text-slate-900'
    : 'border-neutral-800 bg-[#0b0f10] text-neutral-100';
  const dividerCls = isDay ? 'border-slate-200' : 'border-neutral-800';
  const subCls = isDay ? 'text-slate-500' : 'text-neutral-400';
  const btnMutedCls = isDay
    ? 'border-slate-300 bg-slate-100 text-slate-800 active:bg-slate-200'
    : 'border-neutral-700 bg-neutral-900 text-neutral-200 active:bg-neutral-800';
  const tabWrapCls = isDay ? 'border-slate-200 bg-slate-100' : 'border-neutral-800 bg-black/60';
  const tabActiveCls = isDay
    ? 'bg-white text-slate-900 shadow-sm'
    : 'bg-neutral-800 text-white';
  const tabInactiveCls = isDay
    ? 'text-slate-500 hover:text-slate-800'
    : 'text-neutral-400 hover:text-neutral-200';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-5 ${overlayCls}`}
      onClick={onClose}
    >
      <div
        className={`animate-sheet-up max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-2xl border shadow-2xl sm:rounded-2xl ${panelCls}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`flex items-center justify-between border-b px-4 py-3.5 ${dividerCls}`}>
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#18ff4d]/40 bg-[#18ff4d]/10 text-[#18ff4d]">
              <Navigation className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <h2 className="m-0 truncate text-base font-bold leading-tight">{raceName}</h2>
              <p className={`m-0 text-xs ${subCls}`}>
                {date} · {t.trackPointsLabel(track.points.length)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${btnMutedCls}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-4 p-4 sm:p-5">
          {/* Metrics Grid */}
          <div className="grid grid-cols-3 gap-2">
            <div className={`rounded-xl border px-3 py-2 text-center ${dividerCls}`}>
              <div className={`text-[10px] font-semibold uppercase tracking-wider ${subCls}`}>
                {t.trackDistanceLabel}
              </div>
              <div className="mt-0.5 font-mono text-base font-bold tabular-nums">
                {track.distanceNm.toFixed(2)} nm
              </div>
            </div>
            <div className={`rounded-xl border px-3 py-2 text-center ${dividerCls}`}>
              <div className={`text-[10px] font-semibold uppercase tracking-wider ${subCls}`}>
                {t.trackAvgSpeedLabel}
              </div>
              <div className="mt-0.5 font-mono text-base font-bold tabular-nums">
                {track.avgSpeedKn !== null ? `${track.avgSpeedKn.toFixed(1)} kn` : '—'}
              </div>
            </div>
            <div className={`rounded-xl border px-3 py-2 text-center ${dividerCls}`}>
              <div className={`text-[10px] font-semibold uppercase tracking-wider ${subCls}`}>
                {t.trackMaxSpeedLabel}
              </div>
              <div className="mt-0.5 font-mono text-base font-bold tabular-nums">
                {track.maxSpeedKn !== null ? `${track.maxSpeedKn.toFixed(1)} kn` : '—'}
              </div>
            </div>
          </div>

          {/* Chart Card: OpenSeaMap Nautical Chart & Offline Track */}
          <div
            className={`relative overflow-hidden rounded-2xl border ${
              isDay ? 'border-slate-200 bg-slate-50' : 'border-neutral-800 bg-[#05080a]'
            }`}
          >
            <div className={`flex items-center justify-between border-b px-3 py-2 ${dividerCls}`}>
              <div className={`grid w-full grid-cols-2 rounded-lg border p-0.5 ${tabWrapCls}`}>
                <button
                  type="button"
                  onClick={() => setViewMode('seamap')}
                  className={`inline-flex min-h-[32px] items-center justify-center gap-1.5 rounded-md px-3 text-xs font-semibold transition ${
                    viewMode === 'seamap' ? tabActiveCls : tabInactiveCls
                  }`}
                >
                  <Map className="h-3.5 w-3.5" />
                  {t.trackViewSeaMapTab}
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('track')}
                  className={`inline-flex min-h-[32px] items-center justify-center gap-1.5 rounded-md px-3 text-xs font-semibold transition ${
                    viewMode === 'track' ? tabActiveCls : tabInactiveCls
                  }`}
                >
                  <Compass className="h-3.5 w-3.5" />
                  {t.trackViewPlotTab}
                </button>
              </div>
            </div>

            {viewMode === 'seamap' ? (
              <Suspense
                fallback={
                  <div
                    className={`flex h-[270px] items-center justify-center text-xs ${subCls}`}
                  >
                    {t.openSeaMapLoading}
                  </div>
                }
              >
                <OpenSeaMapChart
                  track={track}
                  isDay={isDay}
                  offlineHint={t.openSeaMapOfflineHint}
                />
              </Suspense>
            ) : (
              <svg
                viewBox={`0 0 ${plot.size} ${plot.size}`}
                className="block h-[270px] w-full"
                role="img"
                aria-label={raceName}
              >
                {/* Subtle chart grid */}
                {[64, 128, 192, 256].map((pos) => (
                  <g key={pos} opacity={isDay ? 0.14 : 0.12}>
                    <line
                      x1={pos}
                      y1={0}
                      x2={pos}
                      y2={plot.size}
                      stroke={isDay ? '#475569' : '#94a3b8'}
                      strokeWidth="1"
                    />
                    <line
                      x1={0}
                      y1={pos}
                      x2={plot.size}
                      y2={pos}
                      stroke={isDay ? '#475569' : '#94a3b8'}
                      strokeWidth="1"
                    />
                  </g>
                ))}

                {/* North indicator */}
                <g transform={`translate(${plot.size - 24}, 24)`}>
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="700"
                    fill={isDay ? '#475569' : '#9ca3af'}
                  >
                    N ↑
                  </text>
                </g>

                {/* Track path */}
                <path
                  d={plot.pathD}
                  fill="none"
                  stroke={isDay ? '#dc2626' : '#ff5a47'}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Start point */}
                <circle
                  cx={plot.start.sx}
                  cy={plot.start.sy}
                  r="5.5"
                  fill="#18ff4d"
                  stroke={isDay ? '#ffffff' : '#000000'}
                  strokeWidth="2"
                />

                {/* Finish point */}
                <circle
                  cx={plot.finish.sx}
                  cy={plot.finish.sy}
                  r="5.5"
                  fill={isDay ? '#dc2626' : '#ffffff'}
                  stroke={isDay ? '#ffffff' : '#ff2a1f'}
                  strokeWidth="2"
                />

                {/* Scale bar */}
                <g transform={`translate(16, ${plot.size - 16})`}>
                  <line
                    x1="0"
                    y1="0"
                    x2={plot.scalePx}
                    y2="0"
                    stroke={isDay ? '#334155' : '#9ca3af'}
                    strokeWidth="2"
                  />
                  <text
                    x="0"
                    y="-5"
                    fontSize="9.5"
                    fontFamily="monospace"
                    fill={isDay ? '#334155' : '#9ca3af'}
                  >
                    {plot.scaleLabel}
                  </text>
                </g>
              </svg>
            )}

            <div
              className={`flex items-center justify-between border-t px-3 py-2 text-[11px] ${dividerCls} ${subCls}`}
            >
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#18ff4d]" />
                {t.trackStartLegend}
              </span>
              {elapsedTime && <span className="font-mono tabular-nums">{elapsedTime}</span>}
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`h-2 w-2 rounded-full ${isDay ? 'bg-[#dc2626]' : 'bg-white'}`}
                />
                {t.trackFinishLegend}
              </span>
            </div>
          </div>

          <p className={`m-0 text-xs leading-relaxed ${subCls}`}>{t.trackGpxHint}</p>

          <div className="flex flex-col gap-2 sm:flex-row">
            <button
              type="button"
              onClick={handleDownloadGpx}
              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#22c55e] px-4 text-sm font-bold text-black transition active:bg-[#16a34a]"
            >
              <Download className="h-4 w-4" />
              {t.exportGpxBtn}
            </button>
            <a
              href={openSeaMapUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold no-underline transition ${btnMutedCls}`}
            >
              <Compass className="h-4 w-4" />
              {t.openAreaInMapsBtn}
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
