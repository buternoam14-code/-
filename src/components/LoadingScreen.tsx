import React, { useEffect, useState } from 'react';
import { CoffeeIcon } from './CoffeeIcon';

const DEFAULT_LOADING_IMAGE = '/assets/aistudio/Screenshot_20261223_162023_Google_c8a98ff7.jpg';

const LOADING_TIPS = [
  'כוס קפה מוזהבת שווה פי 5 קפה!',
  'קפוץ מעל מוניות ועבור נתיב ליד אוטובוס!',
  'רק אוטובוסים, מיניבוסים ומוניות נוסעים בנת"צ!',
  'אל תשכח לאסוף את הפרס היומי שלך!',
];

interface LoadingScreenProps {
  /** מופעל פעם אחת כשהטעינה מסתיימת והמסך נעלם */
  onFinished: () => void;
  /** אופציונלי: נתיב לתמונת הרקע של מסך הטעינה */
  bgImageUrl?: string;
  /** משך הטעינה באלפיות שנייה (ברירת מחדל: 2400 = 2.4 שניות) */
  durationMs?: number;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  onFinished,
  bgImageUrl = DEFAULT_LOADING_IMAGE,
  durationMs = 2400,
}) => {
  const [progress, setProgress] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const [tip] = useState(
    () => LOADING_TIPS[Math.floor(Math.random() * LOADING_TIPS.length)],
  );

  useEffect(() => {
    const start = performance.now();
    let frameId = 0;
    let fadeTimer = 0;
    let cancelled = false;

    const tick = (now: number) => {
      if (cancelled) return;
      const elapsed = now - start;
      const pct = Math.min(100, (elapsed / durationMs) * 100);
      setProgress(pct);

      if (pct < 100) {
        frameId = requestAnimationFrame(tick);
      } else {
        setIsFading(true);
        fadeTimer = window.setTimeout(() => {
          if (!cancelled) onFinished();
        }, 400);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(fadeTimer);
    };
  }, [durationMs, onFinished]);

  return (
    <div
      dir="rtl"
      className={`fixed inset-0 z-[9999] flex items-center justify-center bg-[#0d1428] transition-opacity duration-400 select-none ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* מסגרת זהה למסגרת המשחק: מסך מלא בנייד, פורטרט ממורכז במחשב */}
      <div className="relative h-[100dvh] w-full overflow-hidden bg-[#131f3b] sm:h-[min(100dvh,920px)] sm:w-auto sm:aspect-[423/758] sm:rounded-[34px] sm:shadow-[0_24px_80px_rgba(0,0,0,0.82)] sm:ring-4 sm:ring-slate-800/90">
        {/* תמונת מסך הטעינה המלאה (כולל לוגו ריצת איילון והדמויות שרצות על הכביש) */}
        <img
          src={bgImageUrl}
          alt="ריצת איילון"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* מיסוך רך של האזור התחתון כדי להחליף את הפס הסטטי שבתמונה בפס טעינה חי ואנימטיבי */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0"
          style={{
            top: '79.2%',
            background:
              'linear-gradient(to bottom, rgba(31,34,40,0) 0%, rgba(31,34,40,0.92) 16%, rgba(28,31,37,0.99) 30%, #1d2026 100%)',
          }}
        />

        {/* פס הטעינה החי + כוס הקפה הנעה + הטיפ בעברית */}
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2.5 px-7 pb-5">
          <span
            className="font-display text-[22px] font-black leading-none text-[#ffd86b]"
            style={{
              textShadow: '0 2px 0 #7c4a12, 0 4px 12px rgba(0,0,0,0.75)',
            }}
          >
            טוען...
          </span>

          {/* מסגרת פס הטעינה בגוון טורקיז->זהב כמו בתמונה */}
          <div
            dir="ltr"
            className="relative h-6 w-full overflow-visible rounded-full border-2 border-[#c88a22] bg-[#362614]/85 p-[2px] shadow-[0_6px_18px_rgba(0,0,0,0.6),inset_0_2px_4px_rgba(0,0,0,0.65)]"
          >
            <div
              className="h-full rounded-full transition-[width] duration-75"
              style={{
                width: `${progress}%`,
                background:
                  'linear-gradient(to right, #1cc6d2 0%, #5fd5bc 28%, #f8c630 68%, #f59e0b 100%)',
                boxShadow: '0 0 12px rgba(251, 191, 36, 0.55)',
              }}
            />

            {/* כוס קפה שזזה לאורך פס הטעינה */}
            <div
              className="pointer-events-none absolute -top-[18px] transition-[left] duration-75"
              style={{
                left: `calc(${Math.max(4, Math.min(95, progress))}% - 19px)`,
              }}
            >
              <CoffeeIcon className="h-[48px] w-[39px] drop-shadow-[0_4px_8px_rgba(0,0,0,0.65)]" />
            </div>
          </div>

          {/* גלולת הטיפ בעברית */}
          <div className="mt-1 rounded-full border border-white/15 bg-[#33373f]/95 px-4 py-1.5 shadow-[0_4px_12px_rgba(0,0,0,0.45)]">
            <p className="text-center text-xs font-bold leading-tight text-white/95 sm:text-[13px]">
              <span className="text-[#fbbf24]">טיפ:</span> {tip}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
