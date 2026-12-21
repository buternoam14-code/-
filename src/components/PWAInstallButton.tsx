import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Hide automatically when already launched as an installed standalone app
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          void handleClick();
        }}
        dir="rtl"
        aria-label="התקן את המשחק"
        className="pointer-events-auto flex h-9 items-center gap-1.5 rounded-full bg-[#1f2940]/85 px-3 text-white border border-white/25 backdrop-blur-xs shadow-lg transition-transform hover:brightness-110 active:scale-95 cursor-pointer whitespace-nowrap"
      >
        <Download className="h-4 w-4 shrink-0 text-white" strokeWidth={2.3} aria-hidden="true" />
        <span className="font-display text-[13px] font-extrabold leading-none">התקנה</span>
      </button>

      {showGuide && (
        <div
          dir="rtl"
          className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-[#070d1f]/75 px-5 backdrop-blur-xs"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="relative w-full max-w-[310px] rounded-3xl border border-white/20 bg-gradient-to-b from-[#17253d] to-[#0d1729] p-5 text-white shadow-[0_24px_60px_rgba(0,0,0,0.7)]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowGuide(false)}
              aria-label="סגור"
              className="absolute top-3 left-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-slate-200 hover:bg-white/20 cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={2.4} />
            </button>

            <div className="flex flex-col items-center text-center">
              <img
                src="/icon-192.png"
                alt="ריצת איילון"
                className="h-14 w-14 rounded-2xl border border-white/20 shadow-lg"
              />
              <h3 className="mt-3 font-display text-xl font-black text-white">
                התקנת ריצת איילון
              </h3>

              {isIOS ? (
                <div className="mt-2.5 space-y-1.5 font-display text-sm text-slate-200">
                  <p className="flex items-center justify-center gap-1.5">
                    <span>1. לחץ על כפתור השיתוף</span>
                    <Share className="h-4 w-4 text-sky-300 shrink-0" />
                  </p>
                  <p>2. גלול למטה ובחר <strong>״הוסף למסך הבית״</strong></p>
                </div>
              ) : (
                <div className="mt-2.5 space-y-1.5 font-display text-sm text-slate-200">
                  <p>1. פתח את התפריט בדפדפן (⋮)</p>
                  <p>2. בחר <strong>״התקן אפליקציה״</strong> או <strong>״הוסף למסך הבית״</strong></p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-4 h-11 w-full rounded-full border border-[#88dbff]/60 bg-gradient-to-b from-[#55beff] via-[#1c92f4] to-[#0867d2] font-display text-base font-extrabold text-white shadow-[0_4px_0_#064491] active:scale-97 cursor-pointer"
              >
                הבנתי
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
