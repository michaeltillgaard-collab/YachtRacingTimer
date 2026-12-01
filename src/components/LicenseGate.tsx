import React, { useState } from 'react';
import { ArrowLeft, KeyRound, Lock, Mail, Moon, ShieldCheck, Sun, UserCheck } from 'lucide-react';
import type { Language, Translations } from '../i18n/translations';
import {
  LicenseActivationError,
  type ActiveLicenseInfo,
  type CachedAccountInfo,
  type LicenseActivationErrorCode,
} from '../services/licensingLocal';
import type { DisplayTheme } from './SettingsModal';

interface LicenseGateProps {
  trialExpired: boolean;
  account: CachedAccountInfo | null;
  onActivated: (license: ActiveLicenseInfo) => void;
  onBackToTrial?: () => void;
  onOpenAuth: () => void;
  onOpenAdmin: () => void;
  onOpenTerms: () => void;
  theme: DisplayTheme;
  onToggleTheme: () => void;
  lang: Language;
  onChangeLanguage: (lang: Language) => void;
  t: Translations;
}

const LANGS: Array<{ code: Language; short: string }> = [
  { code: 'en', short: 'EN' },
  { code: 'da', short: 'DA' },
  { code: 'de', short: 'DE' },
];

export const LicenseGate: React.FC<LicenseGateProps> = ({
  trialExpired,
  account,
  onActivated,
  onBackToTrial,
  onOpenAuth,
  onOpenAdmin,
  onOpenTerms,
  theme,
  onToggleTheme,
  lang,
  onChangeLanguage,
  t,
}) => {
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const isDay = theme === 'day';

  const mapActivationError = (codeKey?: LicenseActivationErrorCode): string => {
    switch (codeKey) {
      case 'INVALID_FORMAT':
        return t.licenseErrFormat;
      case 'CODE_NOT_FOUND':
        return t.licenseErrNotFound;
      case 'CODE_REVOKED':
        return t.licenseErrRevoked;
      case 'CODE_EXPIRED':
        return t.licenseErrExpired;
      case 'MAX_ACTIVATIONS':
        return t.licenseErrMaxActivations;
      default:
        return t.licenseErrGeneric;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!/^[A-Z0-9-]{4,32}$/.test(cleaned)) {
      setErrorMsg(t.licenseErrFormat);
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const { activateLicenseCode } = await import('../services/licensing');
      const receipt = await activateLicenseCode(cleaned);
      onActivated(receipt);
    } catch (err) {
      if (err instanceof LicenseActivationError) {
        setErrorMsg(mapActivationError(err.code));
      } else {
        setErrorMsg(t.licenseErrGeneric);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`flex min-h-dvh flex-col justify-between px-4 py-6 ${
        isDay ? 'bg-slate-50 text-slate-900' : 'bg-black text-neutral-100'
      }`}
    >
      {/* Top utility bar */}
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5a47]" />
          <span className="text-sm font-extrabold tracking-tight">YachtRacing Timer</span>
        </div>
        <div className="flex items-center gap-2">
          <div
            className={`inline-flex rounded-xl border p-0.5 ${
              isDay ? 'border-slate-300 bg-white' : 'border-neutral-800 bg-neutral-950'
            }`}
          >
            {LANGS.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => onChangeLanguage(item.code)}
                className={`rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                  lang === item.code
                    ? 'bg-[#22c55e] text-black'
                    : isDay
                    ? 'text-slate-600'
                    : 'text-neutral-400'
                }`}
              >
                {item.short}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDay ? t.switchToNight : t.switchToDay}
            className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border ${
              isDay
                ? 'border-slate-300 bg-white text-slate-700'
                : 'border-neutral-800 bg-neutral-950 text-neutral-300'
            }`}
          >
            {isDay ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* License card */}
      <main className="mx-auto my-auto w-full max-w-md py-6">
        <div
          className={`rounded-2xl border p-5 shadow-xl sm:p-6 ${
            isDay ? 'border-slate-200 bg-white' : 'border-neutral-800 bg-[#0b0f10]'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                isDay
                  ? 'border-red-200 bg-red-50 text-[#dc2626]'
                  : 'border-[#ff5a47]/40 bg-[#ff5a47]/10 text-[#ff5a47]'
              }`}
            >
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="m-0 text-lg font-extrabold leading-tight">{t.licenseGateTitle}</h1>
              <p className={`mt-0.5 mb-0 text-xs ${isDay ? 'text-slate-500' : 'text-neutral-400'}`}>
                {trialExpired ? t.licenseGateTrialExpiredSubtitle : t.licenseGateSubtitle}
              </p>
            </div>
          </div>

          <div
            className={`mt-4 flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
              isDay
                ? 'border-emerald-200 bg-emerald-50/80 text-emerald-950'
                : 'border-[#18ff4d]/25 bg-[#18ff4d]/[0.07] text-neutral-200'
            }`}
          >
            <Mail
              className={`mt-0.5 h-4 w-4 shrink-0 ${
                isDay ? 'text-emerald-700' : 'text-[#18ff4d]'
              }`}
            />
            <p className="m-0">
              {t.licenseFreeInfoPrefix}{' '}
              <a
                href="mailto:michaeltillgaard@gmail.com?subject=YachtRacing%20Timer%20License"
                className={`font-semibold underline underline-offset-2 ${
                  isDay ? 'text-emerald-800' : 'text-[#18ff4d]'
                }`}
              >
                michaeltillgaard@gmail.com
              </a>
              .
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
            <div>
              <label
                htmlFor="license-code-input"
                className={`mb-1.5 block text-xs font-semibold ${
                  isDay ? 'text-slate-700' : 'text-neutral-300'
                }`}
              >
                {t.licenseCodeLabel}
              </label>
              <div className="relative">
                <KeyRound
                  className={`pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 ${
                    isDay ? 'text-slate-400' : 'text-neutral-500'
                  }`}
                />
                <input
                  id="license-code-input"
                  type="text"
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholder={t.licenseCodePlaceholder}
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  className={`min-h-[48px] w-full rounded-xl border pl-10 pr-3 font-mono text-base font-bold tracking-wider uppercase focus:outline-none ${
                    isDay
                      ? 'border-slate-300 bg-slate-50 text-slate-900 focus:border-[#dc2626]'
                      : 'border-neutral-700 bg-black text-white focus:border-[#ff5a47]'
                  }`}
                />
              </div>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className={`m-0 rounded-xl border px-3 py-2 text-xs font-medium ${
                  isDay
                    ? 'border-red-200 bg-red-50 text-[#dc2626]'
                    : 'border-[#ff5a47]/40 bg-[#ff5a47]/10 text-[#ff7a6b]'
                }`}
              >
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`min-h-[48px] rounded-xl font-bold transition disabled:opacity-60 ${
                isDay
                  ? 'bg-[#dc2626] text-white active:bg-[#b91c1c]'
                  : 'bg-[#ff2a1f] text-black active:bg-[#ff6a60]'
              }`}
            >
              {submitting ? t.activatingBtn : t.activateLicenseBtn}
            </button>

            {onBackToTrial && (
              <button
                type="button"
                onClick={onBackToTrial}
                className={`inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold ${
                  isDay
                    ? 'border-slate-300 bg-slate-100 text-slate-700 active:bg-slate-200'
                    : 'border-neutral-800 bg-neutral-900 text-neutral-300 active:bg-neutral-800'
                }`}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t.backToTrialBtn}
              </button>
            )}
          </form>

          <div className="mt-4 flex items-center gap-2.5">
            <div className={`h-px flex-1 ${isDay ? 'bg-slate-200' : 'bg-neutral-800'}`} />
            <span className={`text-[11px] font-medium ${isDay ? 'text-slate-500' : 'text-neutral-400'}`}>
              {t.licenseOrAccountDivider}
            </span>
            <div className={`h-px flex-1 ${isDay ? 'bg-slate-200' : 'bg-neutral-800'}`} />
          </div>

          <div className="mt-3 flex flex-col gap-2">
            {account && (
              <div
                className={`rounded-xl border px-3 py-2 text-center text-xs ${
                  isDay
                    ? 'border-slate-200 bg-slate-50 text-slate-700'
                    : 'border-neutral-800 bg-neutral-900/70 text-neutral-300'
                }`}
              >
                {t.licenseAccountSignedInNote(account.email)}
                {!account.emailVerified
                  ? ` · ${t.authVerifyTitle}`
                  : account.licenseRequested && !account.licenseApproved
                  ? ` · ${t.adminUserBadgeRequested}`
                  : ''}
              </div>
            )}
            <button
              type="button"
              onClick={onOpenAuth}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-4 text-xs font-bold transition ${
                isDay
                  ? 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50 active:bg-slate-100'
                  : 'border-neutral-700 bg-neutral-900 text-white hover:bg-neutral-800 active:bg-neutral-800'
              }`}
            >
              <UserCheck className="h-4 w-4 text-[#22c55e]" />
              {account ? t.licenseManageAccountBtn : t.licenseSignInWithAccountBtn}
            </button>
          </div>

          <p
            className={`mt-3 mb-0 text-center text-[11px] ${
              isDay ? 'text-slate-500' : 'text-neutral-500'
            }`}
          >
            {t.licenseOfflineHint}
          </p>
        </div>

        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={onOpenAdmin}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition ${
              isDay
                ? 'border-slate-300 bg-white text-slate-700 active:bg-slate-100'
                : 'border-neutral-800 bg-neutral-950 text-neutral-300 active:bg-neutral-900'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#22c55e]" />
            {t.openAdminBtn}
          </button>
        </div>
      </main>

      <footer
        className={`flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[11px] tracking-wide ${
          isDay ? 'text-slate-400' : 'text-neutral-600'
        }`}
      >
        <span>© 2026 Michael Tillgaard</span>
        <span aria-hidden="true">·</span>
        <button
          type="button"
          onClick={onOpenTerms}
          className={`underline underline-offset-2 transition ${
            isDay ? 'hover:text-slate-700' : 'hover:text-neutral-300'
          }`}
        >
          {t.legalFooterLink}
        </button>
      </footer>
    </div>
  );
};
