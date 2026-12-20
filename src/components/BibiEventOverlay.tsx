import React from 'react';

interface BibiEventOverlayProps {
  visible: boolean;
  onSkip?: () => void;
}

export const BibiEventOverlay: React.FC<BibiEventOverlayProps> = ({
  visible,
  onSkip,
}) => {
  if (!visible) return null;

  return (
    <div
      dir="rtl"
      onClick={onSkip}
      role="dialog"
      aria-label="נפתח סקין סודי ביבי"
      className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-slate-950/60 p-5 backdrop-blur-[2px] select-none cursor-pointer"
    >
      {/* Milestone badge */}
      <div className="mb-3 rounded-full bg-amber-400 px-4 py-1 font-display text-xs font-extrabold text-slate-950 shadow-lg">
        1,000,000 נקודות!
      </div>

      {/* Speech bubble */}
      <div className="relative rounded-2xl border-2 border-blue-500 bg-white px-7 py-4 text-center shadow-2xl">
        <p className="font-display text-2xl font-black text-slate-900">&quot;אתם אמיצים&quot;</p>
        <p className="mt-1 text-sm font-semibold text-blue-600">ביבי עצר את השוטר!</p>
        <div className="mx-auto mt-2 -mb-6 h-4 w-4 rotate-45 border-r-2 border-b-2 border-blue-500 bg-white" />
      </div>

      {/* Secret skin unlock card */}
      <div className="mt-8 w-full max-w-[300px] rounded-2xl border border-sky-400/55 bg-slate-900/95 px-5 py-4 text-center text-white shadow-2xl">
        <p className="font-display text-base font-extrabold text-sky-300">
          נפתח סקין סודי: ביבי
        </p>
        <p className="mt-1.5 text-xs text-slate-200">
          יכולת מיוחדת: כל כוס קפה שווה{' '}
          <span className="font-bold text-amber-300">×2 קפה</span>
        </p>
        <p className="mt-1 text-xs font-semibold text-sky-200">
          וחסין מפני מכשולים ומעצר!
        </p>
      </div>

      <span className="mt-4 text-[11px] font-medium text-white/75">לחץ כדי להמשיך</span>
    </div>
  );
};
