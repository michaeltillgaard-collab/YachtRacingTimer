import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  LifeBuoy,
  MapPin,
  Minimize2,
  Navigation,
  Trash2,
} from 'lucide-react';
import { formatCompassLocalized, type Language, type Translations } from '../i18n/translations';
import {
  formatMobElapsed,
  formatNauticalCoords,
  type MobLockedPoint,
  type MobNavigationTelemetry,
} from '../hooks/useMobTracker';

interface MobEmergencyModalProps {
  open: boolean;
  elapsedSec: number;
  mobPoint: MobLockedPoint | null;
  telemetry: MobNavigationTelemetry | null;
  gpsError: 'denied' | 'unavailable' | null;
  onMinimize: () => void;
  onClearMob: () => void;
  isDay: boolean;
  lang: Language;
  t: Translations;
}

export const MobEmergencyModal: React.FC<MobEmergencyModalProps> = ({
  open,
  elapsedSec,
  mobPoint,
  telemetry,
  gpsError,
  onMinimize,
  onClearMob,
  isDay,
  lang,
  t,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);
  const [copied, setCopied] = useState(false);
  const confirmTimerRef = useRef<number | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      setConfirmClear(false);
      setCopied(false);
    }
    return () => {
      if (confirmTimerRef.current !== null) {
        window.clearTimeout(confirmTimerRef.current);
        confirmTimerRef.current = null;
      }
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = null;
      }
    };
  }, [open]);

  if (!open) return null;

  const formattedCoords = mobPoint ? formatNauticalCoords(mobPoint.lat, mobPoint.lon) : null;
  const bearingText = telemetry
    ? `${String(telemetry.bearingDeg).padStart(3, '0')}°`
    : '---°';
  const compassDir = telemetry ? formatCompassLocalized(telemetry.bearingDeg, lang) : '';

  const distanceDisplay = telemetry
    ? telemetry.distanceM >= 1000
      ? {
          value: (telemetry.distanceM / 1852).toFixed(2),
          unit: 'nm',
          sub: `${telemetry.distanceM} m`,
        }
      : {
          value: String(telemetry.distanceM),
          unit: 'm',
          sub: telemetry.distanceM >= 100 ? `${(telemetry.distanceM / 1852).toFixed(2)} nm` : null,
        }
    : { value: '—', unit: '', sub: null };

  const handleCopyCoords = async () => {
    if (!mobPoint || !formattedCoords) return;
    const summary = [
      `MOB (${formatMobElapsed(elapsedSec)})`,
      `${t.mobCoordsLabel}: ${formattedCoords}`,
      `GPS: ${mobPoint.lat.toFixed(6)}, ${mobPoint.lon.toFixed(6)}`,
      telemetry
        ? `${t.mobBearingLabel}: ${bearingText} (${compassDir}) · ${t.mobDistanceLabel}: ${distanceDisplay.value} ${distanceDisplay.unit}`
        : '',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(summary);
        setCopied(true);
        if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = window.setTimeout(() => {
          setCopied(false);
          copiedTimerRef.current = null;
        }, 2000);
      }
    } catch {
      // Ignore clipboard restrictions
    }
  };

  const handleClearClick = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      if (confirmTimerRef.current !== null) window.clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = window.setTimeout(() => {
        setConfirmClear(false);
        confirmTimerRef.current = null;
      }, 3500);
      return;
    }
    if (confirmTimerRef.current !== null) {
      window.clearTimeout(confirmTimerRef.current);
      confirmTimerRef.current = null;
    }
    setConfirmClear(false);
    onClearMob();
  };

  const overlayCls = isDay ? 'bg-slate-900/70' : 'bg-black/90';
  const panelCls = isDay
    ? 'border-red-500 bg-white text-slate-900'
    : 'border-[#ff2a1f]/70 bg-[#090405] text-white';
  const dividerCls = isDay ? 'border-slate-200' : 'border-red-950/80';
  const subCls = isDay ? 'text-slate-600' : 'text-red-200/70';
  const tileCls = isDay
    ? 'border-slate-200 bg-slate-50'
    : 'border-red-900/50 bg-[#140809]';
  const mutedBtnCls = isDay
    ? 'border-slate-300 bg-slate-100 text-slate-800 active:bg-slate-200'
    : 'border-neutral-700 bg-neutral-900 text-neutral-200 active:bg-neutral-800';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-5 ${overlayCls}`}
      role="dialog"
      aria-modal="true"
      aria-label={t.mobTitle}
    >
      <div
        className={`animate-sheet-up flex max-h-[94dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border-2 shadow-2xl sm:rounded-2xl ${panelCls}`}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between gap-3 border-b px-4 py-3.5 ${
            isDay ? 'border-red-200 bg-red-600 text-white' : 'border-red-900/70 bg-[#ff2a1f] text-black'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <LifeBuoy className="h-6 w-6 shrink-0" />
            <div>
              <h2 className="m-0 text-base leading-tight font-extrabold tracking-wide uppercase">
                {t.mobTitle}
              </h2>
              <p className="m-0 text-xs font-semibold opacity-90">{t.mobSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onMinimize}
            aria-label={t.mobMinimizeBtn}
            title={t.mobMinimizeBtn}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold ${
              isDay
                ? 'border-white/40 bg-white/15 text-white active:bg-white/25'
                : 'border-black/25 bg-black/15 text-black active:bg-black/25'
            }`}
          >
            <Minimize2 className="h-3.5 w-3.5" />
            <span>{t.mobMinimizeBtn}</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          <div className="flex flex-col gap-3.5">
            {/* GPS Status Warning / Acquiring */}
            {gpsError && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                  isDay
                    ? 'border-amber-300 bg-amber-50 text-amber-900'
                    : 'border-amber-500/50 bg-amber-950/50 text-amber-300'
                }`}
              >
                {gpsError === 'denied' ? t.mobGpsDenied : t.mobGpsUnavailable}
              </div>
            )}

            {!mobPoint && !gpsError && (
              <div
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                  isDay
                    ? 'border-red-200 bg-red-50 text-red-800'
                    : 'border-red-800/60 bg-red-950/40 text-red-200'
                }`}
              >
                <Navigation className="h-4 w-4 shrink-0 animate-pulse" />
                <span>{t.mobAcquiringGps}</span>
              </div>
            )}

            {/* Primary Navigation: Bearing + Distance */}
            <div className="grid grid-cols-2 gap-3">
              {/* Bearing back to MOB */}
              <div className={`flex flex-col items-center justify-center rounded-2xl border p-3.5 ${tileCls}`}>
                <span className={`text-[11px] font-bold tracking-widest uppercase ${subCls}`}>
                  {t.mobBearingLabel}
                </span>

                {/* Compass Ring & Bearing Arrow */}
                <div className="relative my-2 flex h-16 w-16 items-center justify-center">
                  <svg viewBox="0 0 64 64" className="h-full w-full" aria-hidden="true">
                    <circle
                      cx="32"
                      cy="32"
                      r="28"
                      fill="none"
                      stroke="currentColor"
                      strokeOpacity="0.22"
                      strokeWidth="2"
                    />
                    <text
                      x="32"
                      y="10"
                      textAnchor="middle"
                      fontSize="8"
                      fontWeight="700"
                      fill="currentColor"
                      opacity="0.55"
                    >
                      N
                    </text>
                    {telemetry && (
                      <g transform={`rotate(${telemetry.bearingDeg} 32 32)`}>
                        <polygon
                          points="32,12 39,34 32,29 25,34"
                          fill={isDay ? '#dc2626' : '#ff3b30'}
                        />
                        <line
                          x1="32"
                          y1="29"
                          x2="32"
                          y2="49"
                          stroke={isDay ? '#dc2626' : '#ff3b30'}
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          opacity="0.65"
                        />
                      </g>
                    )}
                  </svg>
                </div>

                <div
                  className={`font-mono text-3xl leading-none font-extrabold tabular-nums sm:text-4xl ${
                    isDay ? 'text-[#dc2626]' : 'text-[#ff453a]'
                  }`}
                >
                  {bearingText}
                </div>
                {compassDir && (
                  <div className={`mt-1 text-xs font-bold tracking-wider ${subCls}`}>
                    {compassDir}
                  </div>
                )}
              </div>

              {/* Distance back to MOB */}
              <div className={`flex flex-col items-center justify-center rounded-2xl border p-3.5 ${tileCls}`}>
                <span className={`text-[11px] font-bold tracking-widest uppercase ${subCls}`}>
                  {t.mobDistanceLabel}
                </span>

                <div className="my-3 flex items-baseline gap-1.5 font-mono leading-none font-extrabold tabular-nums">
                  <span
                    className={`text-4xl sm:text-5xl ${
                      isDay ? 'text-slate-900' : 'text-white'
                    }`}
                  >
                    {distanceDisplay.value}
                  </span>
                  {distanceDisplay.unit && (
                    <span className={`text-base font-bold ${subCls}`}>
                      {distanceDisplay.unit}
                    </span>
                  )}
                </div>

                {distanceDisplay.sub ? (
                  <div className={`font-mono text-xs font-semibold tabular-nums ${subCls}`}>
                    {distanceDisplay.sub}
                  </div>
                ) : (
                  <div className={`text-xs ${subCls}`}>&nbsp;</div>
                )}
              </div>
            </div>

            {/* Elapsed Time & Boat SOG */}
            <div className="grid grid-cols-2 gap-3">
              <div className={`rounded-2xl border px-3.5 py-3 text-center ${tileCls}`}>
                <div className={`text-[11px] font-semibold tracking-wider uppercase ${subCls}`}>
                  {t.mobElapsedLabel}
                </div>
                <div className="mt-1 font-mono text-2xl leading-none font-extrabold tabular-nums sm:text-3xl">
                  {formatMobElapsed(elapsedSec)}
                </div>
              </div>

              <div className={`rounded-2xl border px-3.5 py-3 text-center ${tileCls}`}>
                <div className={`text-[11px] font-semibold tracking-wider uppercase ${subCls}`}>
                  {t.mobSogLabel}
                </div>
                <div className="mt-1 flex items-baseline justify-center gap-1 font-mono leading-none font-extrabold tabular-nums">
                  <span className="text-2xl sm:text-3xl">
                    {telemetry?.speedKn !== null && telemetry?.speedKn !== undefined
                      ? telemetry.speedKn.toFixed(1)
                      : '—'}
                  </span>
                  <span className={`text-xs font-semibold ${subCls}`}>kn</span>
                </div>
              </div>
            </div>

            {/* Locked MOB Position */}
            <div className={`rounded-2xl border p-3.5 ${tileCls}`}>
              <div className="flex items-center justify-between gap-2">
                <div className={`flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase ${subCls}`}>
                  <MapPin className={`h-3.5 w-3.5 ${isDay ? 'text-[#dc2626]' : 'text-[#ff453a]'}`} />
                  <span>{t.mobCoordsLabel}</span>
                </div>
                {mobPoint?.accuracyM !== null && mobPoint?.accuracyM !== undefined && (
                  <span className={`font-mono text-[11px] tabular-nums ${subCls}`}>
                    ±{mobPoint.accuracyM} m
                  </span>
                )}
              </div>

              <div className="mt-1.5 font-mono text-sm font-bold tracking-tight tabular-nums sm:text-base">
                {formattedCoords ?? '—'}
              </div>

              {mobPoint && (
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className={`font-mono text-[11px] tabular-nums ${subCls}`}>
                    {mobPoint.lat.toFixed(5)}, {mobPoint.lon.toFixed(5)}
                  </span>

                  <button
                    type="button"
                    onClick={handleCopyCoords}
                    className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition ${
                      copied
                        ? isDay
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                          : 'border-[#18ff4d]/50 bg-[#18ff4d]/10 text-[#18ff4d]'
                        : mutedBtnCls
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        <span>{t.mobCopiedCoordsBtn}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>{t.mobCopyCoordsBtn}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className={`flex items-center justify-between gap-2 border-t px-4 py-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))] sm:px-5 ${dividerCls}`}
        >
          <button
            type="button"
            onClick={onMinimize}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold ${mutedBtnCls}`}
          >
            <Minimize2 className="h-3.5 w-3.5" />
            <span>{t.mobMinimizeBtn}</span>
          </button>

          <button
            type="button"
            onClick={handleClearClick}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-4 text-xs font-bold transition ${
              confirmClear
                ? isDay
                  ? 'border-[#dc2626] bg-[#dc2626] text-white'
                  : 'border-[#ff2a1f] bg-[#ff2a1f] text-black'
                : isDay
                ? 'border-red-300 bg-red-50 text-red-700 active:bg-red-100'
                : 'border-red-800 bg-red-950/60 text-red-200 active:bg-red-900/60'
            }`}
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{confirmClear ? t.mobClearConfirmBtn : t.mobClearBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
