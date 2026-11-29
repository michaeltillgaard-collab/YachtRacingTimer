import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { Translations } from '../i18n/translations';

export const PWAInstallButton: React.FC<{ t: Translations }> = ({ t }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex items-center gap-1.5 rounded-lg border border-[#ff2a1f]/70 bg-black px-2.5 py-1.5 text-xs font-semibold text-[#ff2a1f] transition active:bg-[#2a0805]"
      >
        <Download className="h-3.5 w-3.5" />
        <span className="hidden sm:inline">{t.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-700 bg-black px-2.5 py-1.5 text-xs font-medium text-neutral-300 transition active:bg-neutral-900"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.installIOS}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
            <div className="w-full max-w-sm rounded-2xl border border-[#ff2a1f]/60 bg-black p-6 text-left shadow-2xl">
              <h3 className="text-lg font-bold text-[#ff2a1f]">{t.installIOSTitle}</h3>
              <p className="mt-3 text-sm leading-relaxed text-neutral-300">
                {t.installIOSStep1Before}
                <strong className="text-white">{t.installIOSStep1Bold}</strong>
                {t.installIOSStep1After}
                <br />
                {t.installIOSStep2Before}
                <strong className="text-white">{t.installIOSStep2Bold}</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-xl bg-[#ff2a1f] py-2.5 text-sm font-semibold text-black active:bg-[#ff6a60]"
              >
                {t.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
