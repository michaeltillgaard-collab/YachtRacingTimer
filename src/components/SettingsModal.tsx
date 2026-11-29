import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, Flag, KeyRound, Shield, X } from 'lucide-react';
import type { LicenseStatus } from '../hooks/useLicenseGate';
import type { WindUnit } from '../hooks/useLocalWind';
import type { Language, Translations } from '../i18n/translations';

export type DisplayTheme = 'night' | 'day';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  fleetMinutes: number;
  onChangeFleetMinutes: (mins: number) => void;
  hornEnabled: boolean;
  onToggleHorn: () => void;
  onTestSound: () => void;
  startFlashEnabled: boolean;
  onToggleStartFlash: () => void;
  vibrationEnabled: boolean;
  onToggleVibration: () => void;
  startLinePingEnabled: boolean;
  onToggleStartLinePing: () => void;
  windUnit: WindUnit;
  onChangeWindUnit: (unit: WindUnit) => void;
  theme: DisplayTheme;
  onChangeTheme: (theme: DisplayTheme) => void;
  lang: Language;
  onChangeLanguage: (lang: Language) => void;
  licenseStatus: LicenseStatus;
  trialDaysLeft: number;
  licenseCodeHint: string | null;
  onActivateLicenseCode: (code: string) => Promise<{ ok: boolean; error?: string }>;
  onOpenAdmin: () => void;
  t: Translations;
}

const LANGUAGES: Array<{ code: Language; short: string; label: string }> = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'da', short: 'DA', label: 'Dansk' },
  { code: 'de', short: 'DE', label: 'Deutsch' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  fleetMinutes,
  onChangeFleetMinutes,
  hornEnabled,
  onToggleHorn,
  onTestSound,
  startFlashEnabled,
  onToggleStartFlash,
  vibrationEnabled,
  onToggleVibration,
  startLinePingEnabled,
  onToggleStartLinePing,
  windUnit,
  onChangeWindUnit,
  theme,
  onChangeTheme,
  lang,
  onChangeLanguage,
  licenseStatus,
  trialDaysLeft,
  licenseCodeHint,
  onActivateLicenseCode,
  onOpenAdmin,
  t,
}) => {
  const [showGuide, setShowGuide] = useState(false);
  const [showCodeEntry, setShowCodeEntry] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [codeBusy, setCodeBusy] = useState(false);
  const [codeFeedback, setCodeFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [pullDown, setPullDown] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const touchRef = useRef<{
    x: number;
    y: number;
    t: number;
    atTop: boolean;
  } | null>(null);

  useEffect(() => {
    if (!open) {
      setShowGuide(false);
      setShowCodeEntry(false);
      setCodeInput('');
      setCodeFeedback(null);
      setPullDown(false);
    }
  }, [open]);

  if (!open) return null;

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length !== 1) return;
    const scrollTop = panelRef.current?.scrollTop ?? 0;
    touchRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      t: Date.now(),
      atTop: scrollTop <= 2,
    };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchRef.current || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - touchRef.current.x;
    const dy = e.touches[0].clientY - touchRef.current.y;
    if (touchRef.current.atTop && dy > 28 && dy > Math.abs(dx) * 1.4) {
      setPullDown(true);
    } else if (dy <= 10) {
      setPullDown(false);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!touchRef.current || e.changedTouches.length === 0) {
      setPullDown(false);
      return;
    }
    const dx = e.changedTouches[0].clientX - touchRef.current.x;
    const dy = e.changedTouches[0].clientY - touchRef.current.y;
    const dt = Date.now() - touchRef.current.t;
    const wasAtTop = touchRef.current.atTop;
    touchRef.current = null;
    setPullDown(false);

    if (showGuide && dx > 60 && Math.abs(dx) > Math.abs(dy) * 1.35 && dt < 500) {
      setShowGuide(false);
      return;
    }

    if (wasAtTop && dy > 75 && dy > Math.abs(dx) * 1.35) {
      onClose();
    }
  };

  const isDay = theme === 'day';
  const overlayCls = isDay ? 'bg-slate-900/50' : 'bg-black/80';
  const panelCls = isDay
    ? 'border-slate-300 bg-white text-slate-900'
    : 'border-neutral-800 bg-[#0b0f10] text-neutral-100';
  const dividerCls = isDay
    ? 'divide-slate-200 border-slate-200'
    : 'divide-neutral-800/80 border-neutral-800';
  const subCls = isDay ? 'text-slate-500' : 'text-neutral-400';
  const btnMutedCls = isDay
    ? 'border-slate-300 bg-slate-100 text-slate-800 active:bg-slate-200'
    : 'border-neutral-700 bg-neutral-900 text-neutral-200 active:bg-neutral-800';
  const segWrapCls = isDay ? 'border-slate-300 bg-slate-100' : 'border-neutral-700 bg-neutral-900';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-5 ${overlayCls}`}
      onClick={onClose}
    >
      <div
        ref={panelRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`animate-sheet-up max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border shadow-2xl transition-transform duration-150 sm:rounded-2xl ${
          pullDown ? 'translate-y-4' : 'translate-y-0'
        } ${showGuide ? 'max-w-xl' : 'max-w-lg'} ${panelCls}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pt-2 pb-0.5 sm:hidden" aria-hidden="true">
          <span
            className={`h-1 w-10 rounded-full ${isDay ? 'bg-slate-300' : 'bg-neutral-700'}`}
          />
        </div>
        {/* Header */}
        <div className={`flex items-center justify-between border-b px-4 py-3.5 ${dividerCls}`}>
          <div className="flex items-center gap-3">
            {showGuide ? (
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label={t.backToSetup}
                className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border ${btnMutedCls}`}
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#18ff4d]/40 bg-[#18ff4d]/10 text-[#18ff4d]">
                <Flag className="h-4 w-4" />
              </div>
            )}
            <div>
              <h2 className="m-0 text-base font-bold leading-tight">
                {showGuide ? t.appGuideHeaderTitle : 'YachtRacing Timer'}
              </h2>
              <p className={`m-0 text-xs ${subCls}`}>
                {showGuide ? t.appGuideHeaderSubtitle : t.settingsSubtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeSettingsAria}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border ${btnMutedCls}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {showGuide ? (
          <div className={`divide-y px-4 ${dividerCls}`}>
            {t.appGuideSteps.map((step) => (
              <div key={step.num} className="py-3.5">
                <div className="flex items-baseline gap-2">
                  <span
                    className={`font-mono text-xs font-bold tabular-nums ${
                      isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]'
                    }`}
                  >
                    {step.num}
                  </span>
                  <h3 className="m-0 text-sm font-bold">{step.title}</h3>
                </div>
                <p className={`mt-1 mb-0 text-xs leading-relaxed sm:text-[13px] ${subCls}`}>
                  {step.body}
                </p>
              </div>
            ))}
            <div className="flex items-center justify-between gap-3 py-3.5">
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold ${btnMutedCls}`}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t.backToSetup}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="inline-flex min-h-[40px] items-center rounded-xl bg-[#22c55e] px-4 py-2 text-xs font-bold text-black"
              >
                {t.doneBtn}
              </button>
            </div>
          </div>
        ) : (
          /* Rows */
          <div className={`divide-y px-4 ${dividerCls}`}>
            {/* Fleet countdown */}
            <div className="flex items-center justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <div className="text-sm font-semibold">{t.fleetStartWarningLabel}</div>
                <div className={`text-xs ${subCls}`}>{t.fleetStartWarningDesc}</div>
              </div>
              <select
                aria-label={t.fleetStartWarningLabel}
                value={fleetMinutes}
                onChange={(e) => onChangeFleetMinutes(Number(e.target.value))}
                className={`shrink-0 rounded-xl border px-3 py-2 text-sm font-semibold focus:outline-none ${
                  isDay
                    ? 'border-emerald-600 bg-white text-slate-900'
                    : 'border-[#18ff4d]/70 bg-neutral-900 text-white'
                }`}
              >
                <option value={5}>5 {t.minUnit}</option>
                <option value={4}>4 {t.minUnit}</option>
                <option value={3}>3 {t.minUnit}</option>
              </select>
            </div>

            {/* Horn + Test sound */}
            <div className="flex items-center justify-between gap-3 py-3.5">
              <div className="min-w-0">
                <div className="text-sm font-semibold">{t.hornLabel}</div>
                <div className={`text-xs ${subCls}`}>{t.hornDesc}</div>
              </div>
              <div className="flex shrink-0 items-center gap-2.5">
                <button
                  type="button"
                  onClick={onTestSound}
                  className={`rounded-xl border px-3 py-1.5 text-xs font-semibold ${btnMutedCls}`}
                >
                  {t.testBtn}
                </button>
                <button
                  type="button"
                  role="switch"
                  aria-checked={hornEnabled}
                  aria-label={t.toggleHornAria}
                  onClick={onToggleHorn}
                  className={`relative h-7 w-12 rounded-full transition-colors ${
                    hornEnabled ? 'bg-[#22c55e]' : isDay ? 'bg-slate-300' : 'bg-neutral-700'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                      hornEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Start flash */}
            <div className="flex items-center justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <div className="text-sm font-semibold">{t.flashAtStartLabel}</div>
                <div className={`text-xs ${subCls}`}>{t.flashAtStartDesc}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={startFlashEnabled}
                aria-label={t.toggleFlashAria}
                onClick={onToggleStartFlash}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                  startFlashEnabled ? 'bg-[#22c55e]' : isDay ? 'bg-slate-300' : 'bg-neutral-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                    startFlashEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Vibration */}
            <div className="flex items-center justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <div className="text-sm font-semibold">{t.vibrationLabel}</div>
                <div className={`text-xs ${subCls}`}>{t.vibrationDesc}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={vibrationEnabled}
                aria-label={t.toggleVibrationAria}
                onClick={onToggleVibration}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                  vibrationEnabled ? 'bg-[#22c55e]' : isDay ? 'bg-slate-300' : 'bg-neutral-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                    vibrationEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Start line GPS ping */}
            <div className="flex items-center justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <div className="text-sm font-semibold">{t.startLinePingLabel}</div>
                <div className={`text-xs ${subCls}`}>{t.startLinePingDesc}</div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={startLinePingEnabled}
                aria-label={t.toggleStartLinePingAria}
                onClick={onToggleStartLinePing}
                className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                  startLinePingEnabled ? 'bg-[#22c55e]' : isDay ? 'bg-slate-300' : 'bg-neutral-700'
                }`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                    startLinePingEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Wind unit */}
            <div className="flex items-center justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <div className="text-sm font-semibold">{t.windUnitLabel}</div>
                <div className={`text-xs ${subCls}`}>{t.windUnitDesc}</div>
              </div>
              <div className={`inline-flex shrink-0 rounded-xl border p-0.5 ${segWrapCls}`}>
                <button
                  type="button"
                  onClick={() => onChangeWindUnit('ms')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    windUnit === 'ms'
                      ? 'bg-[#22c55e] text-black'
                      : isDay
                      ? 'text-slate-600'
                      : 'text-neutral-300'
                  }`}
                >
                  m/s
                </button>
                <button
                  type="button"
                  onClick={() => onChangeWindUnit('kts')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    windUnit === 'kts'
                      ? 'bg-[#22c55e] text-black'
                      : isDay
                      ? 'text-slate-600'
                      : 'text-neutral-300'
                  }`}
                >
                  kts
                </button>
              </div>
            </div>

            {/* Display Night / Day */}
            <div className="flex items-center justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <div className="text-sm font-semibold">{t.displayLabel}</div>
                <div className={`text-xs ${subCls}`}>{t.displayDesc}</div>
              </div>
              <div className={`inline-flex shrink-0 rounded-xl border p-0.5 ${segWrapCls}`}>
                <button
                  type="button"
                  onClick={() => onChangeTheme('night')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    theme === 'night'
                      ? 'bg-[#22c55e] text-black'
                      : isDay
                      ? 'text-slate-600'
                      : 'text-neutral-300'
                  }`}
                >
                  {t.nightLabel}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTheme('day')}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    theme === 'day'
                      ? 'bg-[#22c55e] text-black'
                      : isDay
                      ? 'text-slate-600'
                      : 'text-neutral-300'
                  }`}
                >
                  {t.dayLabel}
                </button>
              </div>
            </div>

            {/* Language EN / DA / DE */}
            <div className="flex items-center justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <div className="text-sm font-semibold">{t.languageLabel}</div>
                <div className={`text-xs ${subCls}`}>{t.languageDesc}</div>
              </div>
              <div className={`inline-flex shrink-0 rounded-xl border p-0.5 ${segWrapCls}`}>
                {LANGUAGES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => onChangeLanguage(item.code)}
                    aria-label={item.label}
                    title={item.label}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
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
            </div>

            {/* License & Access */}
            <div className="py-3.5">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{t.licenseRowTitle}</div>
                  <div className={`text-xs ${subCls}`}>
                    {licenseStatus === 'licensed'
                      ? t.licenseActiveStatus(licenseCodeHint)
                      : licenseStatus === 'trial'
                      ? t.licenseTrialStatus(trialDaysLeft)
                      : licenseStatus === 'expired'
                      ? t.licenseExpiredStatus
                      : t.licenseChecking}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {licenseStatus !== 'licensed' && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowCodeEntry((v) => !v);
                        setCodeFeedback(null);
                      }}
                      className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${btnMutedCls}`}
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      {t.licenseEnterCodeBtn}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAdmin();
                    }}
                    className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${btnMutedCls}`}
                  >
                    <Shield className="h-3.5 w-3.5" />
                    {t.licenseAdminBtn}
                  </button>
                </div>
              </div>

              {showCodeEntry && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!codeInput.trim() || codeBusy) return;
                    setCodeBusy(true);
                    setCodeFeedback(null);
                    const res = await onActivateLicenseCode(codeInput);
                    setCodeBusy(false);
                    if (res.ok) {
                      setCodeInput('');
                      setCodeFeedback({ ok: true, msg: t.licenseSuccessMsg });
                      setShowCodeEntry(false);
                    } else {
                      setCodeFeedback({
                        ok: false,
                        msg:
                          res.error === 'NETWORK_OFFLINE'
                            ? t.licenseOfflineErr
                            : t.licenseInvalidCodeErr,
                      });
                    }
                  }}
                  className="mt-2.5 flex items-center gap-2"
                >
                  <input
                    type="text"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    placeholder={t.licenseCodePlaceholder}
                    value={codeInput}
                    onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                    className={`min-w-0 flex-1 rounded-xl border px-3 py-2 font-mono text-xs font-bold tracking-wider uppercase focus:outline-none ${
                      isDay
                        ? 'border-slate-300 bg-slate-50 text-slate-900'
                        : 'border-neutral-700 bg-black text-white'
                    }`}
                  />
                  <button
                    type="submit"
                    disabled={!codeInput.trim() || codeBusy}
                    className="min-h-[36px] shrink-0 rounded-xl bg-[#22c55e] px-3 py-1.5 text-xs font-bold text-black disabled:opacity-50"
                  >
                    {codeBusy ? t.licenseActivatingBtn : t.licenseActivateBtn}
                  </button>
                </form>
              )}

              {codeFeedback && (
                <p
                  className={`mt-1.5 mb-0 text-xs font-medium ${
                    codeFeedback.ok ? 'text-[#22c55e]' : 'text-red-500'
                  }`}
                >
                  {codeFeedback.msg}
                </p>
              )}
            </div>

            {/* App Guide */}
            <div className="flex items-center justify-between gap-4 py-3.5">
              <div className="min-w-0">
                <div className="text-sm font-semibold">{t.appGuideRowTitle}</div>
                <div className={`text-xs ${subCls}`}>{t.appGuideRowDesc}</div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(true)}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${btnMutedCls}`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                {t.openGuideBtn}
              </button>
            </div>
          </div>
        )}

        <div
          className={`border-t px-4 py-2.5 text-center text-[11px] tracking-wide ${dividerCls} ${subCls}`}
        >
          © 2026 Michael Tillgaard
        </div>
      </div>
    </div>
  );
};
