import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Award, Check, Copy, Lock, Radio, Sailboat, ShieldCheck, Trash2 } from 'lucide-react';
import type { Language, Translations } from '../i18n/translations';
import {
  EMPTY_BOAT_PROFILE,
  formatBoatLogSummary,
  hasBoatProfileData,
  type AisOnboardType,
  type BoatProfile,
  type CertificateType,
  type SailConfigType,
} from '../services/boatProfile';
import { BoatSafetyCardModal } from './BoatSafetyCardModal';

interface MyBoatPanelProps {
  profile: BoatProfile;
  onSaveProfile: (next: BoatProfile) => BoatProfile;
  readOnlyPreview?: boolean;
  onRequireAuth?: () => void;
  isDay: boolean;
  lang: Language;
  t: Translations;
}

const CERT_OPTIONS: Array<{ value: CertificateType; labelKey: 'none' | 'DH' | 'ORC' | 'LYS' | 'other' }> = [
  { value: '', labelKey: 'none' },
  { value: 'DH', labelKey: 'DH' },
  { value: 'ORC', labelKey: 'ORC' },
  { value: 'LYS', labelKey: 'LYS' },
  { value: 'Other', labelKey: 'other' },
];

export const MyBoatPanel: React.FC<MyBoatPanelProps> = ({
  profile,
  onSaveProfile,
  readOnlyPreview = false,
  onRequireAuth,
  isDay,
  lang,
  t,
}) => {
  const [draft, setDraft] = useState<BoatProfile>(profile);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [copiedFeedback, setCopiedFeedback] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const [safetyCardOpen, setSafetyCardOpen] = useState(false);
  const savedTimerRef = useRef<number | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current);
      if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
    };
  }, []);

  const previewSummary = useMemo(
    () =>
      formatBoatLogSummary(draft, {
        spinnakerShort: t.myBoatSailConfigSpinShort,
        nonSpinnakerShort: t.myBoatSailConfigNoSpinShort,
      }),
    [draft, t.myBoatSailConfigSpinShort, t.myBoatSailConfigNoSpinShort]
  );

  const hasAny = hasBoatProfileData(draft);

  const updateField = <K extends keyof BoatProfile>(key: K, value: BoatProfile[K]) => {
    setConfirmClear(false);
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnlyPreview) {
      onRequireAuth?.();
      return;
    }
    const saved = onSaveProfile(draft);
    setDraft(saved);
    setConfirmClear(false);
    setSavedFeedback(true);
    if (savedTimerRef.current !== null) window.clearTimeout(savedTimerRef.current);
    savedTimerRef.current = window.setTimeout(() => {
      setSavedFeedback(false);
      savedTimerRef.current = null;
    }, 2200);
  };

  const handleClear = () => {
    if (readOnlyPreview) {
      onRequireAuth?.();
      return;
    }
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    const cleared = onSaveProfile({ ...EMPTY_BOAT_PROFILE });
    setDraft(cleared);
    setConfirmClear(false);
  };

  const formattedShareText = useMemo(() => {
    const lines: string[] = [];
    if (draft.boatName.trim()) lines.push(`${t.myBoatNameLabel}: ${draft.boatName.trim()}`);
    if (draft.sailNumber.trim()) lines.push(`${t.myBoatSailNoLabel}: ${draft.sailNumber.trim()}`);
    if (draft.boatClass.trim()) lines.push(`${t.myBoatClassLabel}: ${draft.boatClass.trim()}`);
    if (draft.homePortClub.trim()) lines.push(`${t.myBoatPortClubLabel}: ${draft.homePortClub.trim()}`);
    if (draft.hullColor.trim()) lines.push(`${t.myBoatHullColorLabel}: ${draft.hullColor.trim()}`);
    if (draft.certType || draft.certNumber.trim()) {
      const certLabel =
        draft.certType === 'Other' ? t.myBoatCertOther : draft.certType || t.myBoatCertTypeLabel;
      lines.push(
        `${t.myBoatCertTypeLabel}: ${[certLabel, draft.certNumber.trim()].filter(Boolean).join(' · ')}`
      );
    }
    if (draft.sailConfig) {
      lines.push(
        `${t.myBoatSailConfigLabel}: ${
          draft.sailConfig === 'spinnaker' ? t.myBoatSailConfigSpin : t.myBoatSailConfigNoSpin
        }`
      );
    }
    if (draft.lengthMeters.trim()) lines.push(`${t.myBoatLengthLabel}: ${draft.lengthMeters.trim()} m`);
    if (draft.draftMeters.trim()) lines.push(`${t.myBoatDraftLabel}: ${draft.draftMeters.trim()} m`);
    if (draft.vhfCallSign.trim()) lines.push(`${t.myBoatVhfLabel}: ${draft.vhfCallSign.trim()}`);
    if (draft.mmsi.trim()) lines.push(`${t.myBoatMmsiLabel}: ${draft.mmsi.trim()}`);
    if (draft.aisOnboard) {
      lines.push(
        `${t.myBoatAisLabel}: ${draft.aisOnboard === 'yes' ? t.myBoatAisYes : t.myBoatAisNo}`
      );
    }
    return lines.join('\n');
  }, [draft, t]);

  const handleCopyInfo = async () => {
    if (!formattedShareText) return;

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(formattedShareText);
        setCopiedFeedback(true);
        if (copiedTimerRef.current !== null) window.clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = window.setTimeout(() => {
          setCopiedFeedback(false);
          copiedTimerRef.current = null;
        }, 2000);
      }
    } catch {
      // Ignore clipboard restrictions
    }
  };

  const cardCls = isDay
    ? 'border-slate-200 bg-white text-slate-900'
    : 'border-neutral-800 bg-[#0d151b] text-white';
  const inputCls = isDay
    ? 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#dc2626]'
    : 'border-neutral-700 bg-black text-white placeholder:text-neutral-500 focus:border-[#ff5a47]';
  const mutedCls = isDay ? 'text-slate-600' : 'text-[#9a9a9a]';
  const segWrapCls = isDay ? 'border-slate-300 bg-slate-100' : 'border-neutral-700 bg-black';
  const segActiveCls = isDay ? 'bg-[#dc2626] text-white' : 'bg-[#ff5a47] text-black';
  const primaryBtnCls = isDay
    ? 'border-[#dc2626] bg-[#dc2626] text-white active:bg-[#b91c1c]'
    : 'border-[#ff5a47] bg-[#ff5a47] text-black active:bg-[#ff7a6b]';
  const mutedBtnCls = isDay
    ? 'border-slate-300 bg-white text-slate-700 active:bg-slate-100'
    : 'border-neutral-700 bg-black text-neutral-300 active:bg-neutral-900';

  const getCertLabel = (key: 'none' | 'DH' | 'ORC' | 'LYS' | 'other') => {
    if (key === 'none') return t.myBoatCertNone;
    if (key === 'other') return t.myBoatCertOther;
    return key;
  };

  const sailConfigOptions: Array<{ value: SailConfigType; label: string }> = [
    { value: '', label: t.myBoatSailConfigUnset },
    { value: 'spinnaker', label: t.myBoatSailConfigSpin },
    { value: 'non-spinnaker', label: t.myBoatSailConfigNoSpin },
  ];

  const aisOptions: Array<{ value: AisOnboardType; label: string }> = [
    { value: '', label: t.myBoatAisUnset },
    { value: 'yes', label: t.myBoatAisYes },
    { value: 'no', label: t.myBoatAisNo },
  ];

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-4">
      {/* Intro / Auto-fill preview */}
      <div className={`rounded-2xl border p-4 ${cardCls}`}>
        <p className={`m-0 text-xs leading-relaxed ${mutedCls}`}>{t.myBoatSubtitle}</p>

        <div
          className={`mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 ${
            isDay
              ? 'border-slate-200 bg-slate-50'
              : 'border-neutral-800 bg-black/60'
          }`}
        >
          <div className="min-w-0 flex-1">
            <div className={`text-[11px] font-semibold uppercase tracking-wider ${mutedCls}`}>
              {t.myBoatAutoFillPreviewLabel}
            </div>
            <div className="mt-1 text-sm font-semibold">
              {previewSummary ? (
                <span className={isDay ? 'text-slate-900' : 'text-white'}>{previewSummary}</span>
              ) : (
                <span className={`font-normal ${mutedCls}`}>{t.myBoatAutoFillEmpty}</span>
              )}
            </div>
          </div>

          {hasAny && (
            <button
              type="button"
              onClick={() => setSafetyCardOpen(true)}
              className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                isDay
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 active:bg-emerald-100'
                  : 'border-[#18ff4d]/35 bg-[#18ff4d]/10 text-[#18ff4d] hover:bg-[#18ff4d]/15 active:bg-[#18ff4d]/20'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span>{t.myBoatSafetyCardBtn}</span>
            </button>
          )}
        </div>
      </div>

      {/* Section 1: Identification & Basic Details */}
      <section className={`rounded-2xl border p-4 sm:p-5 ${cardCls}`}>
        <div className="mb-3.5 flex items-center gap-2">
          <Sailboat className={`h-4 w-4 ${isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]'}`} />
          <h2 className="m-0 text-base font-bold">{t.myBoatSectionIdTitle}</h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
              {t.myBoatNameLabel}
            </label>
            <input
              type="text"
              value={draft.boatName}
              onChange={(e) => updateField('boatName', e.target.value)}
              placeholder={t.myBoatNamePlaceholder}
              maxLength={60}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none ${inputCls}`}
            />
          </div>

          <div>
            <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
              {t.myBoatSailNoLabel}
            </label>
            <input
              type="text"
              value={draft.sailNumber}
              onChange={(e) => updateField('sailNumber', e.target.value)}
              placeholder={t.myBoatSailNoPlaceholder}
              maxLength={30}
              className={`w-full rounded-xl border px-3 py-2.5 font-mono text-sm uppercase focus:outline-none ${inputCls}`}
            />
          </div>

          <div>
            <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
              {t.myBoatClassLabel}
            </label>
            <input
              type="text"
              value={draft.boatClass}
              onChange={(e) => updateField('boatClass', e.target.value)}
              placeholder={t.myBoatClassPlaceholder}
              maxLength={50}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none ${inputCls}`}
            />
          </div>

          <div>
            <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
              {t.myBoatHullColorLabel}
            </label>
            <input
              type="text"
              value={draft.hullColor}
              onChange={(e) => updateField('hullColor', e.target.value)}
              placeholder={t.myBoatHullColorPlaceholder}
              maxLength={50}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none ${inputCls}`}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
              {t.myBoatPortClubLabel}
            </label>
            <input
              type="text"
              value={draft.homePortClub}
              onChange={(e) => updateField('homePortClub', e.target.value)}
              placeholder={t.myBoatPortClubPlaceholder}
              maxLength={100}
              className={`w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none ${inputCls}`}
            />
          </div>
        </div>
      </section>

      {/* Section 2: Measurement Certificate & Handicap */}
      <section className={`rounded-2xl border p-4 sm:p-5 ${cardCls}`}>
        <div className="mb-1 flex items-center gap-2">
          <Award className={`h-4 w-4 ${isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]'}`} />
          <h2 className="m-0 text-base font-bold">{t.myBoatSectionCertTitle}</h2>
        </div>
        <p className={`mt-0 mb-3.5 text-xs leading-relaxed ${mutedCls}`}>
          {t.myBoatSectionCertDesc}
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
              {t.myBoatCertTypeLabel}
            </label>
            <div className={`grid grid-cols-3 gap-1 rounded-xl border p-1 sm:grid-cols-5 ${segWrapCls}`}>
              {CERT_OPTIONS.map((opt) => (
                <button
                  key={opt.labelKey}
                  type="button"
                  onClick={() => updateField('certType', opt.value)}
                  className={`rounded-lg px-2 py-2 text-xs font-semibold transition ${
                    draft.certType === opt.value ? segActiveCls : mutedCls
                  }`}
                >
                  {getCertLabel(opt.labelKey)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
              {t.myBoatCertNoLabel}
            </label>
            <input
              type="text"
              value={draft.certNumber}
              onChange={(e) => updateField('certNumber', e.target.value)}
              placeholder={t.myBoatCertNoPlaceholder}
              maxLength={40}
              className={`w-full rounded-xl border px-3 py-2.5 font-mono text-sm focus:outline-none ${inputCls}`}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
              {t.myBoatSailConfigLabel}
            </label>
            <div className={`grid grid-cols-1 gap-1 rounded-xl border p-1 sm:grid-cols-3 ${segWrapCls}`}>
              {sailConfigOptions.map((opt) => (
                <button
                  key={opt.value || 'unset'}
                  type="button"
                  onClick={() => updateField('sailConfig', opt.value)}
                  className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                    draft.sailConfig === opt.value ? segActiveCls : mutedCls
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
              {t.myBoatLengthLabel}
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={draft.lengthMeters}
              onChange={(e) => updateField('lengthMeters', e.target.value)}
              placeholder={t.myBoatLengthPlaceholder}
              maxLength={16}
              className={`w-full rounded-xl border px-3 py-2.5 font-mono text-sm focus:outline-none ${inputCls}`}
            />
          </div>

          <div>
            <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
              {t.myBoatDraftLabel}
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={draft.draftMeters}
              onChange={(e) => updateField('draftMeters', e.target.value)}
              placeholder={t.myBoatDraftPlaceholder}
              maxLength={16}
              className={`w-full rounded-xl border px-3 py-2.5 font-mono text-sm focus:outline-none ${inputCls}`}
            />
          </div>

          <div>
            <label className={`mb-1 flex items-center gap-1.5 text-xs font-medium ${mutedCls}`}>
              <Radio className="h-3 w-3" />
              {t.myBoatVhfLabel}
            </label>
            <input
              type="text"
              value={draft.vhfCallSign}
              onChange={(e) => updateField('vhfCallSign', e.target.value)}
              placeholder={t.myBoatVhfPlaceholder}
              maxLength={24}
              className={`w-full rounded-xl border px-3 py-2.5 font-mono text-sm uppercase focus:outline-none ${inputCls}`}
            />
          </div>

          <div>
            <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
              {t.myBoatMmsiLabel}
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={draft.mmsi}
              onChange={(e) => updateField('mmsi', e.target.value)}
              placeholder={t.myBoatMmsiPlaceholder}
              maxLength={20}
              className={`w-full rounded-xl border px-3 py-2.5 font-mono text-sm focus:outline-none ${inputCls}`}
            />
          </div>

          <div className="sm:col-span-2">
            <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
              {t.myBoatAisLabel}
            </label>
            <div className={`grid grid-cols-3 gap-1 rounded-xl border p-1 ${segWrapCls}`}>
              {aisOptions.map((opt) => (
                <button
                  key={opt.value || 'unset'}
                  type="button"
                  onClick={() => updateField('aisOnboard', opt.value)}
                  className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                    draft.aisOnboard === opt.value ? segActiveCls : mutedCls
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
        <div className="flex flex-wrap items-center gap-2">
          {hasAny && (
            <>
              <button
                type="button"
                onClick={() => setSafetyCardOpen(true)}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition ${
                  isDay
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800 active:bg-emerald-100'
                    : 'border-[#18ff4d]/35 bg-[#18ff4d]/10 text-[#18ff4d] active:bg-[#18ff4d]/20'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.myBoatSafetyCardBtn}
              </button>

              <button
                type="button"
                onClick={handleCopyInfo}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition ${
                  copiedFeedback
                    ? isDay
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                      : 'border-[#18ff4d]/50 bg-[#18ff4d]/10 text-[#18ff4d]'
                    : mutedBtnCls
                }`}
              >
                {copiedFeedback ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    {t.myBoatCopiedBtn}
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    {t.myBoatCopyBtn}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleClear}
                className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition ${
                  confirmClear
                    ? isDay
                      ? 'border-[#dc2626] bg-red-50 text-[#dc2626]'
                      : 'border-[#ff5a47] bg-[#ff5a47]/15 text-[#ff5a47]'
                    : mutedBtnCls
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" />
                {confirmClear ? t.myBoatClearConfirmBtn : t.myBoatClearBtn}
              </button>
            </>
          )}
        </div>

        <button
          type="submit"
          className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-5 text-sm font-bold transition ${
            readOnlyPreview
              ? isDay
                ? 'border-slate-300 bg-slate-200 text-slate-700 active:bg-slate-300'
                : 'border-neutral-700 bg-neutral-900 text-neutral-200 active:bg-neutral-800'
              : primaryBtnCls
          }`}
        >
          {readOnlyPreview ? (
            <>
              <Lock className="h-4 w-4 shrink-0" />
              <span>{t.previewSignInToSave}</span>
            </>
          ) : (
            <>
              {savedFeedback && <Check className="h-4 w-4" />}
              {savedFeedback ? t.myBoatSavedBadge : t.myBoatSaveBtn}
            </>
          )}
        </button>
      </div>

      <BoatSafetyCardModal
        open={safetyCardOpen}
        onClose={() => setSafetyCardOpen(false)}
        profile={draft}
        formattedShareText={formattedShareText}
        isDay={isDay}
        lang={lang}
        t={t}
      />
    </form>
  );
};
