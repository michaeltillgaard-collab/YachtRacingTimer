import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Check,
  Copy,
  Radio,
  Sailboat,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { Language, Translations } from '../i18n/translations';
import type { BoatProfile } from '../services/boatProfile';

interface BoatSafetyCardModalProps {
  open: boolean;
  onClose: () => void;
  profile: BoatProfile;
  formattedShareText: string;
  isDay: boolean;
  lang: Language;
  t: Translations;
}

export const BoatSafetyCardModal: React.FC<BoatSafetyCardModalProps> = ({
  open,
  onClose,
  profile,
  formattedShareText,
  isDay,
  lang,
  t,
}) => {
  const [copied, setCopied] = useState(false);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) setCopied(false);
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
        copiedTimerRef.current = null;
      }
    };
  }, [open]);

  if (!open) return null;

  const canShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  const handleCopy = async () => {
    if (!formattedShareText) return;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(formattedShareText);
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

  const handleShare = async () => {
    if (!formattedShareText) return;
    const titleParts = [
      profile.boatName.trim() || t.myBoatSafetyCardUnnamedBoat,
      profile.sailNumber.trim().toUpperCase(),
    ].filter(Boolean);
    const shareTitle = `${titleParts.join(' · ')} — ${t.myBoatSafetyCardTitle}`;

    if (canShare) {
      try {
        await navigator.share({
          title: shareTitle,
          text: formattedShareText,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }
    await handleCopy();
  };

  const certTypeLabel =
    profile.certType === 'Other'
      ? t.myBoatCertOther
      : profile.certType
      ? profile.certType
      : '';
  const certSummary =
    certTypeLabel || profile.certNumber.trim()
      ? [certTypeLabel, profile.certNumber.trim()].filter(Boolean).join(' · ')
      : '—';

  const sailConfigLabel =
    profile.sailConfig === 'spinnaker'
      ? t.myBoatSailConfigSpin
      : profile.sailConfig === 'non-spinnaker'
      ? t.myBoatSailConfigNoSpin
      : '—';

  const aisText =
    profile.aisOnboard === 'yes'
      ? t.myBoatAisYes
      : profile.aisOnboard === 'no'
      ? t.myBoatAisNo
      : '—';

  const locale = lang === 'da' ? 'da-DK' : lang === 'de' ? 'de-DE' : 'en-GB';
  const dateLabel = new Date(profile.updatedAt ?? Date.now()).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const overlayCls = isDay ? 'bg-slate-900/55' : 'bg-black/85';
  const panelCls = isDay
    ? 'border-slate-300 bg-white text-slate-900'
    : 'border-neutral-800 bg-[#0b0f10] text-neutral-100';
  const dividerCls = isDay ? 'border-slate-200' : 'border-neutral-800';
  const subCls = isDay ? 'text-slate-600' : 'text-neutral-400';
  const cardBoxCls = isDay
    ? 'border-slate-200 bg-slate-50'
    : 'border-neutral-800 bg-[#10181d]';
  const btnMutedCls = isDay
    ? 'border-slate-300 bg-slate-100 text-slate-800 active:bg-slate-200'
    : 'border-neutral-700 bg-neutral-900 text-neutral-200 active:bg-neutral-800';
  const primaryBtnCls = isDay
    ? 'border-[#dc2626] bg-[#dc2626] text-white active:bg-[#b91c1c]'
    : 'border-[#ff5a47] bg-[#ff5a47] text-black active:bg-[#ff7a6b]';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-5 ${overlayCls}`}
      onClick={onClose}
    >
      <div
        className={`animate-sheet-up flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border shadow-2xl sm:rounded-2xl ${panelCls}`}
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
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#18ff4d]/40 bg-[#18ff4d]/10 text-[#18ff4d]">
              <ShieldCheck className="h-4.5 w-4.5" />
            </div>
            <div>
              <h2 className="m-0 text-base font-bold leading-tight">
                {t.myBoatSafetyCardTitle}
              </h2>
              <p className={`m-0 text-xs ${subCls}`}>{t.myBoatSafetyCardSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.myBoatSafetyCardCloseAria}
            className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${btnMutedCls}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Card Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          <div className="flex flex-col gap-3.5">
            {/* 1. Vessel Hero Card */}
            <div className={`rounded-2xl border p-4 ${cardBoxCls}`}>
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase ${subCls}`}
                >
                  <Sailboat className={`h-3.5 w-3.5 ${isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]'}`} />
                  {t.myBoatSafetyCardIdentitySection}
                </span>
                {profile.sailNumber.trim() && (
                  <span
                    className={`rounded-lg border px-2.5 py-0.5 font-mono text-sm font-bold uppercase ${
                      isDay
                        ? 'border-slate-300 bg-white text-slate-900'
                        : 'border-neutral-700 bg-black text-white'
                    }`}
                  >
                    {profile.sailNumber.trim()}
                  </span>
                )}
              </div>

              <div className="mt-2 text-2xl font-extrabold tracking-tight">
                {profile.boatName.trim() || (
                  <span className={subCls}>{t.myBoatSafetyCardUnnamedBoat}</span>
                )}
              </div>

              <div className={`mt-2.5 grid grid-cols-1 gap-2 border-t pt-2.5 text-xs sm:grid-cols-2 ${dividerCls}`}>
                <div>
                  <div className={`text-[11px] ${subCls}`}>{t.myBoatClassLabel}</div>
                  <div className="mt-0.5 font-semibold">
                    {profile.boatClass.trim() || '—'}
                  </div>
                </div>
                <div>
                  <div className={`text-[11px] ${subCls}`}>{t.myBoatHullColorLabel}</div>
                  <div className="mt-0.5 font-semibold">
                    {profile.hullColor.trim() || '—'}
                  </div>
                </div>
                {profile.homePortClub.trim() && (
                  <div className="sm:col-span-2">
                    <div className={`text-[11px] ${subCls}`}>{t.myBoatPortClubLabel}</div>
                    <div className="mt-0.5 font-semibold">{profile.homePortClub.trim()}</div>
                  </div>
                )}
              </div>
            </div>

            {/* 2. VHF, MMSI & AIS Safety Electronics */}
            <div
              className={`rounded-2xl border p-4 ${
                isDay
                  ? 'border-emerald-300 bg-emerald-50/70'
                  : 'border-[#18ff4d]/30 bg-[#09140d]'
              }`}
            >
              <div
                className={`mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase ${
                  isDay ? 'text-emerald-800' : 'text-[#7ab38a]'
                }`}
              >
                <Radio className="h-3.5 w-3.5" />
                {t.myBoatSafetyCardRadioSection}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div
                  className={`rounded-xl border px-3 py-2 ${
                    isDay
                      ? 'border-emerald-200 bg-white'
                      : 'border-[#18ff4d]/20 bg-black/50'
                  }`}
                >
                  <div className={`text-[11px] ${subCls}`}>{t.myBoatVhfLabel}</div>
                  <div className="mt-0.5 font-mono text-base font-bold uppercase tracking-wide">
                    {profile.vhfCallSign.trim() || '—'}
                  </div>
                </div>

                <div
                  className={`rounded-xl border px-3 py-2 ${
                    isDay
                      ? 'border-emerald-200 bg-white'
                      : 'border-[#18ff4d]/20 bg-black/50'
                  }`}
                >
                  <div className={`text-[11px] ${subCls}`}>{t.myBoatMmsiLabel}</div>
                  <div className="mt-0.5 font-mono text-base font-bold tracking-wide">
                    {profile.mmsi.trim() || '—'}
                  </div>
                </div>

                <div
                  className={`rounded-xl border px-3 py-2 ${
                    isDay
                      ? 'border-emerald-200 bg-white'
                      : 'border-[#18ff4d]/20 bg-black/50'
                  }`}
                >
                  <div className={`text-[11px] ${subCls}`}>{t.myBoatAisLabel}</div>
                  <div className="mt-1">
                    {profile.aisOnboard === 'yes' ? (
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ${
                          isDay
                            ? 'bg-emerald-600 text-white'
                            : 'bg-[#18ff4d] text-black'
                        }`}
                      >
                        {aisText}
                      </span>
                    ) : (
                      <span className="text-base font-bold">{aisText}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Measurement Certificate & Rig */}
            <div className={`rounded-2xl border p-4 ${cardBoxCls}`}>
              <div
                className={`mb-2.5 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase ${subCls}`}
              >
                <Award className={`h-3.5 w-3.5 ${isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]'}`} />
                {t.myBoatSafetyCardCertSection}
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className={`text-[11px] ${subCls}`}>{t.myBoatCertTypeLabel}</div>
                  <div className="mt-0.5 font-mono text-sm font-bold">{certSummary}</div>
                </div>

                <div>
                  <div className={`text-[11px] ${subCls}`}>{t.myBoatSailConfigLabel}</div>
                  <div className="mt-0.5 text-sm font-semibold">{sailConfigLabel}</div>
                </div>

                <div>
                  <div className={`text-[11px] ${subCls}`}>{t.myBoatLengthLabel}</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold">
                    {profile.lengthMeters.trim() ? `${profile.lengthMeters.trim()} m` : '—'}
                  </div>
                </div>

                <div>
                  <div className={`text-[11px] ${subCls}`}>{t.myBoatDraftLabel}</div>
                  <div className="mt-0.5 font-mono text-sm font-semibold">
                    {profile.draftMeters.trim() ? `${profile.draftMeters.trim()} m` : '—'}
                  </div>
                </div>
              </div>
            </div>

            <div className={`text-center text-[11px] ${subCls}`}>
              {t.myBoatSafetyCardSharedNote} · {t.myBoatSafetyCardUpdatedLabel}: {dateLabel}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))] sm:px-5 ${dividerCls}`}
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition ${
                copied
                  ? isDay
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                    : 'border-[#18ff4d]/50 bg-[#18ff4d]/10 text-[#18ff4d]'
                  : btnMutedCls
              }`}
            >
              {copied ? (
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

            {canShare && (
              <button
                type="button"
                onClick={handleShare}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition ${btnMutedCls}`}
              >
                <Share2 className="h-3.5 w-3.5" />
                {t.myBoatSafetyCardShareBtn}
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`inline-flex min-h-[40px] items-center rounded-xl border px-4 text-xs font-bold ${primaryBtnCls}`}
          >
            {t.doneBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
