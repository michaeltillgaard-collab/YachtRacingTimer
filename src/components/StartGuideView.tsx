import React from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Info, Volume2, Wind } from 'lucide-react';
import type { Translations } from '../i18n/translations';

interface StartGuideViewProps {
  onBackToTimer: () => void;
  isDay: boolean;
  t: Translations;
}

const ClassFlagIcon: React.FC<{ lowered?: boolean; isDay: boolean }> = ({ lowered, isDay }) => {
  const color = isDay ? '#dc2626' : '#ff5a47';
  return (
    <svg viewBox="0 0 28 28" className="h-6 w-6 shrink-0" aria-hidden="true">
      <line x1="5" y1="3" x2="5" y2="25" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M5 5h16l-2.5 5 2.5 5H5V5z"
        fill={lowered ? 'none' : color}
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
};

const PrepPFlagIcon: React.FC<{ className?: string }> = ({ className = 'h-6 w-6 shrink-0' }) => (
  <svg viewBox="0 0 28 24" className={className} aria-hidden="true">
    <rect x="1" y="2" width="26" height="20" rx="2" fill="#2563eb" />
    <rect x="8.5" y="7" width="11" height="10" rx="0.5" fill="#ffffff" />
  </svg>
);

const PrepIFlagIcon: React.FC = () => (
  <svg viewBox="0 0 28 24" className="h-5 w-7 shrink-0" aria-hidden="true">
    <rect x="1" y="2" width="26" height="20" rx="2" fill="#facc15" />
    <circle cx="14" cy="12" r="5" fill="#111827" />
  </svg>
);

const PrepZFlagIcon: React.FC = () => (
  <svg viewBox="0 0 28 24" className="h-5 w-7 shrink-0" aria-hidden="true">
    <rect x="1" y="2" width="26" height="20" rx="2" fill="#111827" />
    <polygon points="1,2 27,2 14,12" fill="#facc15" />
    <polygon points="27,2 27,22 14,12" fill="#38bdf8" />
    <polygon points="1,22 27,22 14,12" fill="#ef4444" />
    <polygon points="1,2 1,22 14,12" fill="#111827" />
  </svg>
);

const PrepUFlagIcon: React.FC = () => (
  <svg viewBox="0 0 28 24" className="h-5 w-7 shrink-0" aria-hidden="true">
    <rect x="1" y="2" width="13" height="10" fill="#dc2626" />
    <rect x="14" y="2" width="13" height="10" fill="#ffffff" />
    <rect x="1" y="12" width="13" height="10" fill="#ffffff" />
    <rect x="14" y="12" width="13" height="10" fill="#dc2626" />
    <rect x="1" y="2" width="26" height="20" rx="2" fill="none" stroke="#64748b" strokeWidth="1" />
  </svg>
);

const BlackFlagIcon: React.FC = () => (
  <svg viewBox="0 0 28 24" className="h-5 w-7 shrink-0" aria-hidden="true">
    <rect x="1" y="2" width="26" height="20" rx="2" fill="#090d11" stroke="#475569" strokeWidth="1.2" />
  </svg>
);

const XFlagIcon: React.FC = () => (
  <svg viewBox="0 0 28 24" className="h-5 w-7 shrink-0" aria-hidden="true">
    <rect x="1" y="2" width="26" height="20" rx="2" fill="#ffffff" stroke="#64748b" strokeWidth="1" />
    <rect x="11.5" y="2" width="5" height="20" fill="#2563eb" />
    <rect x="1" y="9.5" width="26" height="5" fill="#2563eb" />
  </svg>
);

const FirstSubFlagIcon: React.FC = () => (
  <svg viewBox="0 0 30 24" className="h-5 w-7 shrink-0" aria-hidden="true">
    <polygon points="1,2 28,12 1,22" fill="#2563eb" />
    <polygon points="6,7.5 20,12 6,16.5" fill="#facc15" />
  </svg>
);

const APFlagIcon: React.FC = () => (
  <svg viewBox="0 0 30 24" className="h-5 w-7 shrink-0" aria-hidden="true">
    <clipPath id="ap-pennant">
      <polygon points="1,2 28,7.5 28,16.5 1,22" />
    </clipPath>
    <g clipPath="url(#ap-pennant)">
      <rect x="1" y="2" width="6" height="20" fill="#dc2626" />
      <rect x="7" y="2" width="5.5" height="20" fill="#ffffff" />
      <rect x="12.5" y="2" width="5.5" height="20" fill="#dc2626" />
      <rect x="18" y="2" width="5.5" height="20" fill="#ffffff" />
      <rect x="23.5" y="2" width="5.5" height="20" fill="#dc2626" />
    </g>
    <polygon points="1,2 28,7.5 28,16.5 1,22" fill="none" stroke="#64748b" strokeWidth="1" />
  </svg>
);

const renderPrepIcon = (id: 'p' | 'i' | 'z' | 'u' | 'black') => {
  switch (id) {
    case 'p':
      return <PrepPFlagIcon className="h-5 w-7 shrink-0" />;
    case 'i':
      return <PrepIFlagIcon />;
    case 'z':
      return <PrepZFlagIcon />;
    case 'u':
      return <PrepUFlagIcon />;
    case 'black':
      return <BlackFlagIcon />;
  }
};

const renderRecallIcon = (id: 'x' | 'first-sub' | 'ap') => {
  switch (id) {
    case 'x':
      return <XFlagIcon />;
    case 'first-sub':
      return <FirstSubFlagIcon />;
    case 'ap':
      return <APFlagIcon />;
  }
};

export const StartGuideView: React.FC<StartGuideViewProps> = ({ onBackToTimer, isDay, t }) => {
  const titleCls = isDay ? 'text-slate-900' : 'text-white';
  const bodyCls = isDay ? 'text-slate-600' : 'text-slate-400';
  const mutedCls = isDay ? 'text-slate-500' : 'text-[#9a9a9a]';
  const borderCls = isDay ? 'border-slate-200' : 'border-neutral-800';
  const cardCls = isDay
    ? 'border-slate-200 bg-white text-slate-900'
    : 'border-neutral-800/90 bg-[#0d151b] text-slate-100';
  const backBtnCls = isDay
    ? 'border-slate-300 bg-white text-slate-800 hover:border-slate-400 active:bg-slate-100'
    : 'border-neutral-700 bg-[#0d151b] text-white hover:border-neutral-500 active:bg-neutral-900';
  const accentTextCls = isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]';

  return (
    <main className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto pt-4 pb-[calc(28px+env(safe-area-inset-bottom,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] sm:pt-6 sm:pl-[max(1.5rem,env(safe-area-inset-left,0px))] sm:pr-[max(1.5rem,env(safe-area-inset-right,0px))]">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 sm:gap-8">
        {/* Hero Header Row matching reference layout */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <h1
              className={`m-0 text-2xl font-extrabold tracking-tight text-balance sm:text-4xl ${titleCls}`}
            >
              {t.sgTitle}
            </h1>
            <p className={`mt-1.5 mb-0 text-sm sm:text-base ${bodyCls}`}>{t.sgSubtitle}</p>
          </div>

          <button
            type="button"
            onClick={onBackToTimer}
            className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 self-start rounded-xl border px-4 py-2 text-sm font-semibold whitespace-nowrap transition ${backBtnCls}`}
          >
            <span>{t.sgBackToTimer}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>

        {/* Rule 26 4-Step Start Timeline */}
        <section
          aria-label={t.sgTimelineAria}
          className={`grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x ${borderCls}`}
        >
          {t.sgSteps.map((step, idx) => (
            <div
              key={step.time}
              className={`flex flex-col justify-between ${
                idx === 0 ? 'lg:pr-6' : idx === 3 ? 'lg:pl-6' : 'lg:px-6'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    {step.flag === 'class-up' && <ClassFlagIcon isDay={isDay} />}
                    {step.flag === 'class-down' && <ClassFlagIcon lowered isDay={isDay} />}
                    {(step.flag === 'prep-up' || step.flag === 'prep-down') && (
                      <PrepPFlagIcon />
                    )}
                    {step.flag === 'class-up' || step.flag === 'prep-up' ? (
                      <ArrowUp className={`h-4 w-4 ${mutedCls}`} aria-hidden="true" />
                    ) : (
                      <ArrowDown className={`h-4 w-4 ${mutedCls}`} aria-hidden="true" />
                    )}
                  </div>

                  <span
                    className={`font-mono text-3xl font-semibold tracking-tight tabular-nums sm:text-[2.1rem] ${titleCls}`}
                  >
                    {step.time}
                  </span>
                </div>

                <h2 className={`mt-4 mb-0 text-lg font-bold tracking-tight ${titleCls}`}>
                  {step.title}
                </h2>
                <p className={`mt-2 mb-0 text-sm leading-relaxed ${bodyCls}`}>
                  {step.description}
                </p>
              </div>

              <div className={`mt-4 flex items-center gap-2 text-xs font-medium ${mutedCls}`}>
                <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{step.sound}</span>
              </div>
            </div>
          ))}
        </section>

        {/* Visual Signal Priority Callout */}
        <div
          className={`flex items-start gap-3 border-t border-b py-4 text-sm leading-relaxed ${borderCls} ${bodyCls}`}
        >
          <Info className={`mt-0.5 h-5 w-5 shrink-0 ${accentTextCls}`} aria-hidden="true" />
          <p className="m-0">
            <strong className={`font-semibold ${titleCls}`}>{t.sgNoticeLead}</strong>{' '}
            {t.sgNoticeBody}
          </p>
        </div>

        {/* RRS Preparatory Flags & Starting Penalties (Rule 30) */}
        <section className="flex flex-col gap-4">
          <div>
            <h2 className={`m-0 text-lg font-bold tracking-tight sm:text-xl ${titleCls}`}>
              {t.sgPrepTitle}
            </h2>
            <p className={`mt-1 mb-0 text-sm ${bodyCls}`}>{t.sgPrepSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {t.sgPrepCards.map((card) => (
              <article
                key={card.id}
                className={`rounded-2xl border p-4 ${
                  card.wide ? 'sm:col-span-2 lg:col-span-2' : ''
                } ${cardCls}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {renderPrepIcon(card.id)}
                    <h3 className={`m-0 text-base font-bold ${titleCls}`}>{card.title}</h3>
                  </div>
                  <span className={`font-mono text-xs tabular-nums ${mutedCls}`}>{card.rule}</span>
                </div>
                <p className={`mt-2 mb-0 text-sm leading-relaxed ${bodyCls}`}>{card.body}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Recalls & Postponements (RRS 27.3 & 29) */}
        <section className="flex flex-col gap-4">
          <div>
            <h2 className={`m-0 text-lg font-bold tracking-tight sm:text-xl ${titleCls}`}>
              {t.sgRecallsTitle}
            </h2>
          </div>

          <div className={`grid grid-cols-1 gap-4 border-t border-b py-4 md:grid-cols-3 ${borderCls}`}>
            {t.sgRecallCards.map((card) => (
              <div key={card.id}>
                <div className="flex items-center gap-2.5">
                  {renderRecallIcon(card.id)}
                  <h3 className={`m-0 text-base font-bold ${titleCls}`}>{card.title}</h3>
                </div>
                <div className={`mt-1 text-xs font-medium ${mutedCls}`}>{card.signal}</div>
                <p className={`mt-2 mb-0 text-sm leading-relaxed ${bodyCls}`}>{card.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Right of Way on the Starting Line (RRS Part 2) */}
        <section className="flex flex-col gap-3">
          <div>
            <h2 className={`m-0 text-lg font-bold tracking-tight sm:text-xl ${titleCls}`}>
              {t.sgRowTitle}
            </h2>
            <p className={`mt-1 mb-0 text-sm ${bodyCls}`}>{t.sgRowSubtitle}</p>
          </div>

          <div className={`divide-y rounded-2xl border ${borderCls} ${cardCls}`}>
            {t.sgRowRules.map((item) => (
              <div
                key={item.rule}
                className="grid grid-cols-1 gap-1 px-4 py-3.5 sm:grid-cols-[220px_1fr] sm:gap-4"
              >
                <div className={`text-sm font-bold ${titleCls}`}>{item.rule}</div>
                <div className={`text-sm leading-relaxed ${bodyCls}`}>{item.body}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Live Wind & Weather Data Source */}
        <section className={`flex flex-col gap-2 border-t pt-5 ${borderCls}`}>
          <div className="flex items-center gap-2">
            <Wind className={`h-4 w-4 shrink-0 ${accentTextCls}`} aria-hidden="true" />
            <h2 className={`m-0 text-base font-bold tracking-tight ${titleCls}`}>
              {t.sgWeatherTitle}
            </h2>
          </div>
          <p className={`m-0 text-sm leading-relaxed ${bodyCls}`}>
            <strong className={`font-semibold ${titleCls}`}>{t.sgWeatherLead}</strong>{' '}
            {t.sgWeatherBody}
          </p>
        </section>
      </div>
    </main>
  );
};
