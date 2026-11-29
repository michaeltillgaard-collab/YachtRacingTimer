import React, { useState } from 'react';
import { KeyRound, Moon, RefreshCw, ShieldCheck, Sun, WifiOff } from 'lucide-react';
import type { Language, Translations } from '../i18n/translations';
import type { DisplayTheme } from './SettingsModal';

interface LicenseGateScreenProps {
  offlineFirstRun: boolean;
  onActivateCode: (code: string) => Promise<{ ok: boolean; error?: string }>;
  onRetryStatus: () => Promise<void>;
  onOpenAdmin: () => void;
  theme: DisplayTheme;
  onChangeTheme: (theme: DisplayTheme) => void;
  lang: Language;
  onChangeLanguage: (lang: Language) => void;
  t: Translations;
}

const LANGUAGES: Array<{ code: Language; short: string }> = [
  { code: 'en', short: 'EN' },
  { code: 'da', short: 'DA' },
  { code: 'de', short: 'DE' },
];

export const LicenseGateScreen: React.FC<LicenseGateScreenProps> = ({
  offlineFirstRun,
  onActivateCode,
  onRetryStatus,
  onOpenAdmin,
  theme,
  onChangeTheme,
  lang,
  onChangeLanguage,
  t,
}) => {
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isDay = theme === 'day';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || submitting) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);
    const res = await onActivateCode(code);
    setSubmitting(false);
    if (res.ok) {
      setSuccessMsg(t.licenseSuccessMsg);
      setCode('');
    } else if (res.error === 'NETWORK_OFFLINE') {
      setErrorMsg(t.licenseOfflineErr);
    } else {
      setErrorMsg(t.licenseInvalidCodeErr);
    }
  };

  const handleRetry = async () => {
    setRetrying(true);
    setErrorMsg(null);
    await onRetryStatus();
    setRetrying(false);
  };

  return (
    <div
      className={`flex min-h-[100dvh] flex-col justify-between p-4 ${
        isDay ? 'bg-[#f4f7f9] text-slate-900' : 'bg-[#080d10] text-slate-100'
      }`}
    >
      {/* Top minimal bar */}
      <div className="mx-auto flex w-full max-w-md items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
            <path d="M15.5 4L6.5 22h9V4z" fill="#ff5a47" />
            <path d="M17.5 9l8 13h-8V9z" fill={isDay ? '#0f172a' : '#f8fafc'} />
            <path d="M4 24h24l-3 4H7l-3-4z" fill="#ff5a47" />
          </svg>
          <span className="text-sm font-bold tracking-tight">YachtRacing Timer</span>
        </div>

        <div className="flex items-center gap-1.5">
          <div
            className={`inline-flex rounded-xl border p-0.5 ${
              isDay ? 'border-slate-300 bg-white' : 'border-neutral-800 bg-neutral-900'
            }`}
          >
            {LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => onChangeLanguage(item.code)}
                className={`rounded-lg px-2 py-1 text-[11px] font-semibold ${
                  lang === item.code
                    ? 'bg-[#22c55e] text-black'
                    : isDay
                    ? 'text-slate-600'
                    : 'text-neutral-300'
                }`}
              >
                {item.short}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onChangeTheme(isDay ? 'night' : 'day')}
            aria-label={isDay ? t.switchToNight : t.switchToDay}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border ${
              isDay
                ? 'border-slate-300 bg-white text-slate-700'
                : 'border-neutral-800 bg-neutral-900 text-neutral-200'
            }`}
          >
            {isDay ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Center Lock Card */}
      <main className="mx-auto my-auto w-full max-w-md py-6">
        <div
          className={`rounded-2xl border p-6 shadow-xl ${
            isDay
              ? 'border-slate-200 bg-white'
              : 'border-neutral-800 bg-[#0d1418]'
          }`}
        >
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#ff5a47]/40 bg-[#ff5a47]/10 text-[#ff5a47]">
            {offlineFirstRun ? (
              <WifiOff className="h-5 w-5" />
            ) : (
              <KeyRound className="h-5 w-5" />
            )}
          </div>

          <h1 className="m-0 text-xl font-extrabold tracking-tight">
            {offlineFirstRun ? t.licenseOfflineFirstRunTitle : t.licenseExpiredTitle}
          </h1>
          <p
            className={`mt-2 mb-5 text-sm leading-relaxed ${
              isDay ? 'text-slate-600' : 'text-neutral-400'
            }`}
          >
            {offlineFirstRun ? t.licenseOfflineFirstRunDesc : t.licenseExpiredDesc}
          </p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-3">
            <label className="flex flex-col gap-1.5">
              <span
                className={`text-xs font-semibold uppercase tracking-wider ${
                  isDay ? 'text-slate-500' : 'text-neutral-400'
                }`}
              >
                {t.licenseCodeLabel}
              </span>
              <input
                type="text"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                placeholder={t.licenseCodePlaceholder}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className={`w-full rounded-xl border px-3.5 py-3 font-mono text-base font-bold tracking-wider uppercase focus:outline-none ${
                  isDay
                    ? 'border-slate-300 bg-slate-50 text-slate-900 focus:border-[#dc2626]'
                    : 'border-neutral-700 bg-black text-white focus:border-[#18ff4d]'
                }`}
              />
            </label>

            {errorMsg && (
              <p
                role="alert"
                className={`m-0 text-xs font-medium ${
                  isDay ? 'text-red-600' : 'text-red-400'
                }`}
              >
                {errorMsg}
              </p>
            )}

            {successMsg && (
              <p
                className={`m-0 flex items-center gap-1.5 text-xs font-semibold ${
                  isDay ? 'text-emerald-700' : 'text-[#18ff4d]'
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                {successMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={!code.trim() || submitting}
              className={`min-h-[46px] rounded-xl px-4 text-sm font-bold transition disabled:opacity-50 ${
                isDay
                  ? 'bg-[#dc2626] text-white active:bg-[#b91c1c]'
                  : 'bg-[#18ff4d] text-black active:bg-[#4ade80]'
              }`}
            >
              {submitting ? t.licenseActivatingBtn : t.licenseActivateBtn}
            </button>
          </form>

          <button
            type="button"
            onClick={handleRetry}
            disabled={retrying}
            className={`mt-3 inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition ${
              isDay
                ? 'border-slate-300 bg-slate-50 text-slate-700 active:bg-slate-100'
                : 'border-neutral-700 bg-neutral-900 text-neutral-300 active:bg-neutral-800'
            }`}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${retrying ? 'animate-spin' : ''}`} />
            <span>{t.licenseRetryBtn}</span>
          </button>
        </div>
      </main>

      <footer className="mx-auto flex w-full max-w-md items-center justify-between pb-2 text-[11px]">
        <span className={isDay ? 'text-slate-400' : 'text-neutral-600'}>
          © 2026 Michael Tillgaard
        </span>
        <button
          type="button"
          onClick={onOpenAdmin}
          className={`rounded-lg px-2 py-1 font-medium underline-offset-2 hover:underline ${
            isDay ? 'text-slate-500' : 'text-neutral-500'
          }`}
        >
          {t.licenseAdminBtn}
        </button>
      </footer>
    </div>
  );
};
