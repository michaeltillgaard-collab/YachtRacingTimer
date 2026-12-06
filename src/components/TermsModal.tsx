import React from 'react';
import { Globe, Mail, Scale, X } from 'lucide-react';
import { LEGAL_CONTENT } from '../i18n/legalContent';
import type { Language } from '../i18n/translations';
import type { DisplayTheme } from './SettingsModal';

interface TermsModalProps {
  open: boolean;
  onClose: () => void;
  theme: DisplayTheme;
  lang: Language;
}

export const TermsModal: React.FC<TermsModalProps> = ({ open, onClose, theme, lang }) => {
  if (!open) return null;

  const isDay = theme === 'day';
  const doc = LEGAL_CONTENT[lang];

  const overlayCls = isDay ? 'bg-slate-900/45' : 'bg-black/80';
  const panelCls = isDay
    ? 'border-slate-300 bg-white text-slate-900'
    : 'border-neutral-800 bg-[#0b0f10] text-neutral-100';
  const dividerCls = isDay
    ? 'divide-slate-200 border-slate-200'
    : 'divide-neutral-800/80 border-neutral-800';
  const subCls = isDay ? 'text-slate-500' : 'text-[#9a9a9a]';
  const btnMutedCls = isDay
    ? 'border-slate-300 bg-slate-100 text-slate-800 active:bg-slate-200'
    : 'border-neutral-700 bg-neutral-900 text-neutral-200 active:bg-neutral-800';
  const cardBgCls = isDay
    ? 'border-slate-200 bg-slate-50/90'
    : 'border-neutral-800 bg-black/50';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4 ${overlayCls}`}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={doc.title}
        className={`flex max-h-[88dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl border shadow-2xl sm:rounded-2xl ${panelCls}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className={`flex items-center justify-between border-b px-4 py-3.5 sm:px-5 ${dividerCls}`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <Scale
              className={`h-4 w-4 shrink-0 ${isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]'}`}
            />
            <div className="min-w-0">
              <h2 className="m-0 truncate text-base font-bold">{doc.title}</h2>
              <div className={`text-[11px] ${subCls}`}>{doc.lastUpdated}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={doc.closeLabel}
            className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${btnMutedCls}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable sections */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          <div className="flex flex-col gap-3">
            {doc.sections.map((section) => (
              <section key={section.num} className={`rounded-xl border p-3.5 ${cardBgCls}`}>
                <div className="mb-1.5 flex items-baseline gap-2">
                  <span
                    className={`font-mono text-xs font-bold ${
                      isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]'
                    }`}
                  >
                    {section.num}
                  </span>
                  <h3 className="m-0 text-sm font-bold leading-snug">{section.title}</h3>
                </div>

                <div className={`flex flex-col gap-2 text-xs leading-relaxed ${subCls}`}>
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx} className="m-0">
                      {p}
                    </p>
                  ))}

                  {section.showContactLink && (
                    <div
                      className={`mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 rounded-lg border px-3 py-2 ${
                        isDay
                          ? 'border-slate-200 bg-white text-slate-800'
                          : 'border-neutral-800 bg-[#0b0f10] text-neutral-200'
                      }`}
                    >
                      <span className="font-semibold">Yachtracing.dk</span>
                      <span aria-hidden="true">·</span>
                      <a
                        href="https://www.yachtracing.dk"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-1 font-semibold underline underline-offset-2 ${
                          isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]'
                        }`}
                      >
                        <Globe className="h-3.5 w-3.5 shrink-0" />
                        www.yachtracing.dk
                      </a>
                      <span aria-hidden="true">·</span>
                      <a
                        href="mailto:support@yachtracing.dk?subject=YachtRacing%20Timer"
                        className={`inline-flex items-center gap-1 font-semibold underline underline-offset-2 ${
                          isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]'
                        }`}
                      >
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                        support@yachtracing.dk
                      </a>
                    </div>
                  )}
                </div>
              </section>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div
          className={`flex items-center justify-between gap-3 border-t px-4 py-3 pb-[calc(12px+env(safe-area-inset-bottom,0px))] sm:px-5 ${dividerCls}`}
        >
          <span className={`text-[11px] ${subCls}`}>
            © 2026 Yachtracing.dk · v{__APP_VERSION__}
          </span>
          <button
            type="button"
            onClick={onClose}
            className={`min-h-[38px] rounded-xl px-4 text-xs font-bold ${
              isDay
                ? 'bg-[#dc2626] text-white active:bg-[#b91c1c]'
                : 'bg-[#ff5a47] text-black active:bg-[#ff7a6b]'
            }`}
          >
            {doc.closeLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
