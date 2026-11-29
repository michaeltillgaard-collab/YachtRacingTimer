import React from 'react';
import { RefreshCw, Wind } from 'lucide-react';
import {
  formatWindSpeed,
  type WindErrorCode,
  type WindReading,
  type WindUnit,
} from '../hooks/useLocalWind';
import { formatCompassLocalized, type Language, type Translations } from '../i18n/translations';

interface WindBadgeProps {
  wind: WindReading | null;
  unit: WindUnit;
  loading: boolean;
  statusError: WindErrorCode | null;
  onRefresh: () => void;
  isDay: boolean;
  lang: Language;
  t: Translations;
}

export const WindBadge: React.FC<WindBadgeProps> = ({
  wind,
  unit,
  loading,
  statusError,
  onRefresh,
  isDay,
  lang,
  t,
}) => {
  const cardCls = isDay
    ? 'border-slate-300 bg-white text-slate-900'
    : 'border-neutral-800 bg-neutral-950 text-neutral-200';
  const mutedCls = isDay ? 'text-slate-500' : 'text-[#9a9a9a]';
  const accentCls = isDay ? 'text-[#dc2626]' : 'text-[#ff2a1f]';

  const errorText =
    statusError === 'gps-unsupported'
      ? t.gpsUnsupported
      : statusError === 'wind-unavailable'
      ? t.windUnavailable
      : statusError === 'offline'
      ? t.offlineLabel
      : statusError === 'location-denied'
      ? t.allowLocation
      : statusError === 'location-unavailable'
      ? t.locationUnavailable
      : null;

  return (
    <button
      type="button"
      onClick={onRefresh}
      aria-label={t.refreshWindAria}
      className={`flex w-full items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2 text-left transition active:opacity-80 ${cardCls}`}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <Wind className={`h-4 w-4 shrink-0 ${accentCls}`} />
        {wind ? (
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <span className={`font-mono text-sm font-bold tabular-nums ${accentCls}`}>
              {formatWindSpeed(wind.speedMs, unit)}
            </span>
            {wind.gustsMs !== null && (
              <span className={`font-mono text-xs tabular-nums ${mutedCls}`}>
                {t.gustLabel} {formatWindSpeed(wind.gustsMs, unit)}
              </span>
            )}
            <span className={`inline-flex items-center gap-1 text-xs font-medium ${mutedCls}`}>
              <svg
                viewBox="0 0 16 16"
                className="h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              >
                <g transform={`rotate(${Math.round(wind.directionDeg)} 8 8)`}>
                  <path
                    d="M8 2v10m0 0-3-3m3 3 3-3"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </g>
              </svg>
              {formatCompassLocalized(wind.directionDeg, lang)} {Math.round(wind.directionDeg)}°
            </span>
          </div>
        ) : (
          <span className={`text-xs ${mutedCls}`}>
            {loading ? t.fetchingWind : errorText || t.tapForWind}
          </span>
        )}
      </div>

      <RefreshCw
        className={`h-3.5 w-3.5 shrink-0 ${mutedCls} ${loading ? 'animate-spin' : ''}`}
      />
    </button>
  );
};
