import React from 'react';
import { Check, Compass, Loader2, X } from 'lucide-react';
import type { LineEndpoint, LinePingError } from '../hooks/useStartLinePing';
import type { Translations } from '../i18n/translations';

interface StartLinePingBarProps {
  boatEnd: LineEndpoint | null;
  pinEnd: LineEndpoint | null;
  lineLengthM: number | null;
  lineReady: boolean;
  pinging: 'boat' | 'pin' | null;
  pingError: LinePingError;
  onPingBoat: () => void;
  onPingPin: () => void;
  onClearLine: () => void;
  isDay: boolean;
  t: Translations;
}

export const StartLinePingBar: React.FC<StartLinePingBarProps> = ({
  boatEnd,
  pinEnd,
  lineLengthM,
  lineReady,
  pinging,
  pingError,
  onPingBoat,
  onPingPin,
  onClearLine,
  isDay,
  t,
}) => {
  const wrapCls = isDay
    ? 'border-slate-200 bg-white/90 text-slate-800'
    : 'border-neutral-800 bg-[#0b1014] text-neutral-200';
  const mutedCls = isDay ? 'text-slate-500' : 'text-[#8c969e]';
  const btnIdleCls = isDay
    ? 'border-slate-300 bg-slate-50 text-slate-700 hover:border-slate-400 active:bg-slate-100'
    : 'border-neutral-700 bg-black text-neutral-200 hover:border-neutral-500 active:bg-neutral-900';
  const btnPinnedCls = isDay
    ? 'border-emerald-600/60 bg-emerald-50 text-emerald-700 active:bg-emerald-100'
    : 'border-[#18ff4d]/50 bg-[#18ff4d]/10 text-[#18ff4d] active:bg-[#18ff4d]/20';

  const errorText =
    pingError === 'gps-unsupported'
      ? t.gpsUnsupported
      : pingError === 'location-denied'
      ? t.allowLocation
      : pingError === 'location-unavailable'
      ? t.locationUnavailable
      : pingError === 'line-too-short'
      ? t.lineTooShort
      : null;

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 ${wrapCls}`}
    >
      <div className="flex min-w-0 items-center gap-2 text-xs">
        <Compass
          className={`h-3.5 w-3.5 shrink-0 ${
            lineReady
              ? isDay
                ? 'text-emerald-600'
                : 'text-[#18ff4d]'
              : isDay
              ? 'text-slate-500'
              : 'text-[#9a9a9a]'
          }`}
          aria-hidden="true"
        />
        <div className="min-w-0 truncate">
          <span className="font-semibold">{t.startLineGpsLabel}</span>
          {errorText ? (
            <span className={`ml-1.5 ${isDay ? 'text-amber-700' : 'text-[#ffb020]'}`}>
              · {errorText}
            </span>
          ) : lineReady && lineLengthM !== null ? (
            <span
              className={`ml-1.5 font-mono tabular-nums ${
                isDay ? 'text-emerald-700' : 'text-[#18ff4d]'
              }`}
            >
              · {t.lineReadyMeters(lineLengthM)}
            </span>
          ) : (
            <span className={`ml-1.5 hidden sm:inline ${mutedCls}`}>· {t.lineNotPinned}</span>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={onPingBoat}
          disabled={pinging !== null}
          className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition ${
            boatEnd ? btnPinnedCls : btnIdleCls
          }`}
        >
          {pinging === 'boat' ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : boatEnd ? (
            <Check className="h-3 w-3" />
          ) : null}
          <span>{t.pingBoatBtn}</span>
        </button>

        <button
          type="button"
          onClick={onPingPin}
          disabled={pinging !== null}
          className={`inline-flex min-h-[34px] items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition ${
            pinEnd ? btnPinnedCls : btnIdleCls
          }`}
        >
          {pinging === 'pin' ? (
            <Loader2 className="h-3 w-3 animate-spin" />
          ) : pinEnd ? (
            <Check className="h-3 w-3" />
          ) : null}
          <span>{t.pingPinBtn}</span>
        </button>

        {(boatEnd || pinEnd) && (
          <button
            type="button"
            onClick={onClearLine}
            aria-label={t.clearLineAria}
            title={t.clearLineAria}
            className={`inline-flex h-[34px] w-[34px] items-center justify-center rounded-lg border transition ${btnIdleCls}`}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
