import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Translations } from '../i18n/translations';

interface PWAInstallButtonProps {
  t: Translations;
  isDay?: boolean;
  btnCls?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  t,
  isDay = false,
  btnCls = 'border-neutral-800 bg-[#0d151b] text-[#9a9a9a] hover:text-white active:bg-neutral-900',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => void handleClick()}
        aria-label={isIOS ? t.installIOS : t.installApp}
        title={isIOS ? t.installIOS : t.installApp}
        className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center gap-1.5 rounded-lg border px-2 transition ${btnCls}`}
      >
        <Download className="h-4 w-4" />
        <span className="hidden text-xs font-semibold sm:inline">
          {isIOS ? t.installIOS : t.installApp}
        </span>
      </button>

      {showGuide && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${
            isDay ? 'bg-slate-900/50' : 'bg-black/80'
          }`}
          onClick={() => setShowGuide(false)}
        >
          <div
            className={`w-full max-w-sm rounded-2xl border p-6 text-left shadow-2xl ${
              isDay
                ? 'border-slate-300 bg-white text-slate-900'
                : 'border-neutral-800 bg-[#0b0f10] text-neutral-100'
            }`}
            onClick={(e) => e.stopPropagation()}
          >
            <h3
              className={`text-lg font-bold ${
                isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]'
              }`}
            >
              {isIOS ? t.installIOSTitle : t.installBrowserTitle}
            </h3>
            {isIOS ? (
              <p
                className={`mt-3 text-sm leading-relaxed ${
                  isDay ? 'text-slate-600' : 'text-neutral-300'
                }`}
              >
                {t.installIOSStep1Before}
                <strong className={isDay ? 'text-slate-900' : 'text-white'}>
                  {t.installIOSStep1Bold}
                </strong>
                {t.installIOSStep1After}
                <br />
                {t.installIOSStep2Before}
                <strong className={isDay ? 'text-slate-900' : 'text-white'}>
                  {t.installIOSStep2Bold}
                </strong>
                .
              </p>
            ) : (
              <p
                className={`mt-3 text-sm leading-relaxed ${
                  isDay ? 'text-slate-600' : 'text-neutral-300'
                }`}
              >
                {t.installBrowserStep1}
                <br />
                <br />
                {t.installBrowserStep2}
              </p>
            )}
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className={`mt-5 w-full rounded-xl py-2.5 text-sm font-semibold ${
                isDay
                  ? 'bg-[#dc2626] text-white active:bg-[#b91c1c]'
                  : 'bg-[#ff5a47] text-black active:bg-[#ff7a6b]'
              }`}
            >
              {t.close}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
