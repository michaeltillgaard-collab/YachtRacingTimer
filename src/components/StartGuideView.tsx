import React from 'react';
import { ArrowDown, ArrowRight, ArrowUp, Info, Volume2 } from 'lucide-react';

interface StartGuideViewProps {
  onBackToTimer: () => void;
  isDay: boolean;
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

interface TimelineStep {
  time: string;
  title: string;
  description: string;
  sound: string;
  flag: 'class-up' | 'prep-up' | 'prep-down' | 'class-down';
}

const RULE_26_STEPS: TimelineStep[] = [
  {
    time: '05:00',
    title: 'Warning',
    description:
      'The class flag is raised with one sound. Start your five-minute countdown.',
    sound: 'One sound',
    flag: 'class-up',
  },
  {
    time: '04:00',
    title: 'Preparatory',
    description:
      'The preparatory flag is raised with one sound. The P flag is shown here as an example.',
    sound: 'One sound',
    flag: 'prep-up',
  },
  {
    time: '01:00',
    title: 'One minute',
    description:
      'The preparatory flag is lowered with one long sound. One minute to the start.',
    sound: 'One long sound',
    flag: 'prep-down',
  },
  {
    time: '00:00',
    title: 'Start',
    description:
      'The class flag is lowered with one sound. Your race is underway.',
    sound: 'One sound',
    flag: 'class-down',
  },
];

export const StartGuideView: React.FC<StartGuideViewProps> = ({ onBackToTimer, isDay }) => {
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
              Know the signals. Find your focus.
            </h1>
            <p className={`mt-1.5 mb-0 text-sm sm:text-base ${bodyCls}`}>
              The standard five-minute start, at a glance.
            </p>
          </div>

          <button
            type="button"
            onClick={onBackToTimer}
            className={`inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 self-start rounded-xl border px-4 py-2 text-sm font-semibold whitespace-nowrap transition ${backBtnCls}`}
          >
            <span>Back to timer</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </section>

        {/* Rule 26 4-Step Start Timeline */}
        <section
          aria-label="Rule 26 5-minute start sequence"
          className={`grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x ${borderCls}`}
        >
          {RULE_26_STEPS.map((step, idx) => (
            <div
              key={step.time}
              className={`flex flex-col justify-between ${
                idx === 0 ? 'lg:pr-6' : idx === 3 ? 'lg:pl-6' : 'lg:px-6'
              }`}
            >
              <div>
                {/* Flag + Direction + Tabular Time */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1.5">
                    {step.flag === 'class-up' && <ClassFlagIcon isDay={isDay} />}
                    {step.flag === 'class-down' && <ClassFlagIcon lowered isDay={isDay} />}
                    {(step.flag === 'prep-up' || step.flag === 'prep-down') && (
                      <PrepPFlagIcon />
                    )}
                    {step.flag === 'class-up' || step.flag === 'prep-up' ? (
                      <ArrowUp className={`h-4 w-4 ${mutedCls}`} aria-label="Flag raised" />
                    ) : (
                      <ArrowDown className={`h-4 w-4 ${mutedCls}`} aria-label="Flag lowered" />
                    )}
                  </div>

                  <span
                    className={`font-mono text-3xl font-semibold tracking-tight tabular-nums sm:text-[2.1rem] ${titleCls}`}
                  >
                    {step.time}
                  </span>
                </div>

                {/* Title + Description */}
                <h2 className={`mt-4 mb-0 text-lg font-bold tracking-tight ${titleCls}`}>
                  {step.title}
                </h2>
                <p className={`mt-2 mb-0 text-sm leading-relaxed ${bodyCls}`}>
                  {step.description}
                </p>
              </div>

              {/* Sound Cue */}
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
            <strong className={`font-semibold ${titleCls}`}>
              Follow the flags, not just the sound.
            </strong>{' '}
            Under World Sailing Rule 26, times are taken from the visual signals. Class flags vary,
            and preparatory flags may be P, I, Z, Z with I, U, or black. Always check the notice of
            race and sailing instructions.
          </p>
        </div>

        {/* RRS Preparatory Flags & Starting Penalties (Rule 30) */}
        <section className="flex flex-col gap-4">
          <div>
            <h2 className={`m-0 text-lg font-bold tracking-tight sm:text-xl ${titleCls}`}>
              Preparatory Signals &amp; Starting Penalties (RRS 26 &amp; 30)
            </h2>
            <p className={`mt-1 mb-0 text-sm ${bodyCls}`}>
              The preparatory flag displayed at 4:00 defines the penalty if your boat is On Course
              Side (OCS) before the starting signal.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <article className={`rounded-2xl border p-4 ${cardCls}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <PrepPFlagIcon className="h-5 w-7 shrink-0" />
                  <h3 className={`m-0 text-base font-bold ${titleCls}`}>P Flag</h3>
                </div>
                <span className={`font-mono text-xs tabular-nums ${mutedCls}`}>Rule 29.1</span>
              </div>
              <p className={`mt-2 mb-0 text-sm leading-relaxed ${bodyCls}`}>
                Standard start. If OCS at the start, return completely to the pre-start side of the
                line before starting.
              </p>
            </article>

            <article className={`rounded-2xl border p-4 ${cardCls}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <PrepIFlagIcon />
                  <h3 className={`m-0 text-base font-bold ${titleCls}`}>I Flag</h3>
                </div>
                <span className={`font-mono text-xs tabular-nums ${mutedCls}`}>Rule 30.1</span>
              </div>
              <p className={`mt-2 mb-0 text-sm leading-relaxed ${bodyCls}`}>
                Round-an-end rule. If any part of your boat is OCS during the final minute, you must
                sail around either end of the line to the pre-start side.
              </p>
            </article>

            <article className={`rounded-2xl border p-4 ${cardCls}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <PrepZFlagIcon />
                  <h3 className={`m-0 text-base font-bold ${titleCls}`}>Z Flag</h3>
                </div>
                <span className={`font-mono text-xs tabular-nums ${mutedCls}`}>Rule 30.2</span>
              </div>
              <p className={`mt-2 mb-0 text-sm leading-relaxed ${bodyCls}`}>
                20% scoring penalty if inside the triangle formed by the line ends and the first
                mark during the final minute—even if the race is restarted.
              </p>
            </article>

            <article className={`rounded-2xl border p-4 ${cardCls}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <PrepUFlagIcon />
                  <h3 className={`m-0 text-base font-bold ${titleCls}`}>U Flag</h3>
                </div>
                <span className={`font-mono text-xs tabular-nums ${mutedCls}`}>Rule 30.3</span>
              </div>
              <p className={`mt-2 mb-0 text-sm leading-relaxed ${bodyCls}`}>
                Disqualification (UFD) without a hearing if in the triangle during the last minute.
                Cleared if the race is postponed or restarted.
              </p>
            </article>

            <article className={`rounded-2xl border p-4 sm:col-span-2 lg:col-span-2 ${cardCls}`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <BlackFlagIcon />
                  <h3 className={`m-0 text-base font-bold ${titleCls}`}>Black Flag</h3>
                </div>
                <span className={`font-mono text-xs tabular-nums ${mutedCls}`}>Rule 30.4</span>
              </div>
              <p className={`mt-2 mb-0 text-sm leading-relaxed ${bodyCls}`}>
                Disqualification (BFD) without a hearing if in the triangle during the final minute.
                If there is a general recall or abandonment after start, you may not sail in the
                restarted race.
              </p>
            </article>
          </div>
        </section>

        {/* Recalls & Postponements (RRS 27.3 & 29) */}
        <section className="flex flex-col gap-4">
          <div>
            <h2 className={`m-0 text-lg font-bold tracking-tight sm:text-xl ${titleCls}`}>
              Recalls &amp; Postponements (RRS 27.3 &amp; 29)
            </h2>
          </div>

          <div className={`grid grid-cols-1 gap-4 border-t border-b py-4 md:grid-cols-3 ${borderCls}`}>
            <div>
              <div className="flex items-center gap-2.5">
                <XFlagIcon />
                <h3 className={`m-0 text-base font-bold ${titleCls}`}>Individual Recall</h3>
              </div>
              <div className={`mt-1 text-xs font-medium ${mutedCls}`}>
                Code Flag X · One sound at start
              </div>
              <p className={`mt-2 mb-0 text-sm leading-relaxed ${bodyCls}`}>
                One or more boats are OCS. Flag stays up until all OCS boats have cleared the line
                (or 4 minutes after start). Remember: Rule 29.1 requires you to keep clear while
                returning.
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2.5">
                <FirstSubFlagIcon />
                <h3 className={`m-0 text-base font-bold ${titleCls}`}>General Recall</h3>
              </div>
              <div className={`mt-1 text-xs font-medium ${mutedCls}`}>
                First Substitute · Two sounds
              </div>
              <p className={`mt-2 mb-0 text-sm leading-relaxed ${bodyCls}`}>
                Too many boats OCS or unidentified. The entire start is recalled. The new warning
                signal is made 1 minute after First Substitute is lowered (one sound).
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2.5">
                <APFlagIcon />
                <h3 className={`m-0 text-base font-bold ${titleCls}`}>Postponement (AP)</h3>
              </div>
              <div className={`mt-1 text-xs font-medium ${mutedCls}`}>
                Answering Pennant · Two sounds
              </div>
              <p className={`mt-2 mb-0 text-sm leading-relaxed ${bodyCls}`}>
                Races not started are postponed. When AP is lowered with one sound, the next
                warning signal follows 1 minute later—get ready to start your timer.
              </p>
            </div>
          </div>
        </section>

        {/* Right of Way on the Starting Line (RRS Part 2) */}
        <section className="flex flex-col gap-3">
          <div>
            <h2 className={`m-0 text-lg font-bold tracking-tight sm:text-xl ${titleCls}`}>
              Right of Way on the Starting Line (RRS Part 2)
            </h2>
            <p className={`mt-1 mb-0 text-sm ${bodyCls}`}>
              Before the starting signal, boats are racing from the preparatory signal (4:00) and
              standard Part 2 right-of-way rules apply.
            </p>
          </div>

          <div className={`divide-y rounded-2xl border ${borderCls} ${cardCls}`}>
            <div className="grid grid-cols-1 gap-1 px-4 py-3.5 sm:grid-cols-[180px_1fr] sm:gap-4">
              <div className={`text-sm font-bold ${titleCls}`}>Rule 10 · Opposite Tacks</div>
              <div className={`text-sm leading-relaxed ${bodyCls}`}>
                A port-tack boat must keep clear of a starboard-tack boat.
              </div>
            </div>

            <div className="grid grid-cols-1 gap-1 px-4 py-3.5 sm:grid-cols-[180px_1fr] sm:gap-4">
              <div className={`text-sm font-bold ${titleCls}`}>Rule 11 · Same Tack Overlap</div>
              <div className={`text-sm leading-relaxed ${bodyCls}`}>
                A windward boat must keep clear of a leeward boat. Hold your lane from below and
                watch for luffs before the gun.
              </div>
            </div>

            <div className="grid grid-cols-1 gap-1 px-4 py-3.5 sm:grid-cols-[180px_1fr] sm:gap-4">
              <div className={`text-sm font-bold ${titleCls}`}>Rule 12 · Clear Astern</div>
              <div className={`text-sm leading-relaxed ${bodyCls}`}>
                When not overlapped on the same tack, the boat clear astern must keep clear of the
                boat clear ahead.
              </div>
            </div>

            <div className="grid grid-cols-1 gap-1 px-4 py-3.5 sm:grid-cols-[180px_1fr] sm:gap-4">
              <div className={`text-sm font-bold ${titleCls}`}>Rule 14 · Avoiding Contact</div>
              <div className={`text-sm leading-relaxed ${bodyCls}`}>
                All boats, including a right-of-way boat, must avoid contact if reasonably possible.
              </div>
            </div>

            <div className="grid grid-cols-1 gap-1 px-4 py-3.5 sm:grid-cols-[180px_1fr] sm:gap-4">
              <div className={`text-sm font-bold ${titleCls}`}>Rules 15 &amp; 16 · Room</div>
              <div className={`text-sm leading-relaxed ${bodyCls}`}>
                When acquiring right of way or changing course, give the keep-clear boat room to
                keep clear.
              </div>
            </div>

            <div className="grid grid-cols-1 gap-1 px-4 py-3.5 sm:grid-cols-[180px_1fr] sm:gap-4">
              <div className={`text-sm font-bold ${titleCls}`}>
                Rule 18.1 · No Mark-Room
              </div>
              <div className={`text-sm leading-relaxed ${bodyCls}`}>
                Rule 18 (mark-room) does not apply at a starting mark surrounded by navigable water
                until boats pass it. Boats barging above the committee boat have no right to room.
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
};
