import React, { useEffect, useState } from 'react';

const LOADING_TIPS = [
  'טיפ: כוס קפה מוזהבת שווה פי 5 קפה!',
  'טיפ: קפוץ מעל מוניות ועבור נתיב ליד אוטובוס!',
  'טיפ: רק אוטובוסים, מיניבוסים ומוניות נוסעים בנת"צ!',
  'טיפ: אל תשכח לאסוף את הפרס היומי שלך!',
];

interface LoadingScreenProps {
  /** מופעל פעם אחת כשהטעינה מסתיימת והמסך נעלם */
  onFinished: () => void;
  /** אופציונלי: נתיב לתמונת הרקע של הכביש (אם תרצה לשים תמונה ב-public) */
  bgImageUrl?: string;
  /** משך הטעינה באלפיות שנייה (ברירת מחדל: 2400 = 2.4 שניות) */
  durationMs?: number;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({
  onFinished,
  bgImageUrl,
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
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-between overflow-hidden px-6 py-14 transition-opacity duration-400 select-none ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background: bgImageUrl
          ? `linear-gradient(to bottom, rgba(15,23,42,0.45), rgba(15,23,42,0.2) 50%, rgba(15,23,42,0.65)), url("${bgImageUrl}") center/cover no-repeat`
          : 'linear-gradient(to bottom, #6d63a6 0%, #c08694 30%, #f5b374 49%, #ffe9ad 52%, #59504b 52.5%, #3f3835 100%)',
      }}
    >
      {/* רקע שקיעת איילון נקייה ללא טקסט אפוי כשלא סופקה תמונת רקע */}
      {!bgImageUrl && (
        <svg
          aria-hidden="true"
          viewBox="0 0 420 760"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="ls-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#695fa3" />
              <stop offset="52%" stopColor="#bf8496" />
              <stop offset="86%" stopColor="#f7af70" />
              <stop offset="100%" stopColor="#ffdca2" />
            </linearGradient>
            <radialGradient id="ls-sun" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff8d6" stopOpacity="1" />
              <stop offset="35%" stopColor="#ffe194" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#f7a85c" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="ls-road" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#857468" />
              <stop offset="18%" stopColor="#635852" />
              <stop offset="100%" stopColor="#433c39" />
            </linearGradient>
          </defs>

          {/* שמיים + שמש בשקיעה */}
          <rect x="0" y="0" width="420" height="402" fill="url(#ls-sky)" />
          <circle cx="210" cy="390" r="115" fill="url(#ls-sun)" />

          {/* ענני low-poly רכים */}
          <polygon points="22,258 68,242 108,225 148,240 176,256 150,264 56,266" fill="#f7cbb0" opacity="0.85" />
          <polygon points="68,242 108,225 118,256 56,266" fill="#ffe1c4" opacity="0.7" />
          <polygon points="274,252 320,236 364,226 402,246 418,258 308,262" fill="#f4c2ab" opacity="0.85" />
          <polygon points="118,306 152,292 184,284 214,300 228,310 132,312" fill="#f8d2b8" opacity="0.75" />

          {/* קו הרקיע ובנייני צד פשוטים */}
          <rect x="0" y="396" width="420" height="364" fill="#b79880" />
          <polygon points="0,295 48,304 48,430 0,460" fill="#c7b09d" />
          <polygon points="48,316 86,324 86,422 48,430" fill="#b49a87" />
          <polygon points="86,336 118,342 118,412 86,422" fill="#c9b29e" />
          <polygon points="420,295 372,304 372,430 420,460" fill="#c2aa96" />
          <polygon points="372,316 334,324 334,422 372,430" fill="#af9583" />
          <polygon points="334,336 302,342 302,412 334,422" fill="#c4ad99" />

          {/* כביש איילון בפרספקטיבה (4 נתיבים) */}
          <polygon points="172,396 248,396 420,760 0,760" fill="url(#ls-road)" />

          {/* מעקות צד */}
          <polygon points="168,396 173,396 14,760 0,760" fill="#a8a29e" />
          <polygon points="247,396 252,396 420,760 406,760" fill="#a8a29e" />

          {/* קו לבן רציף שמאלי */}
          <line x1="176" y1="398" x2="26" y2="760" stroke="#f1f5f9" strokeWidth="3.5" opacity="0.82" />
          {/* קווי נתיבים מקווקווים לבנים */}
          <line x1="194" y1="398" x2="112" y2="760" stroke="#f8fafc" strokeWidth="3.5" strokeDasharray="18 22" opacity="0.82" />
          <line x1="210" y1="398" x2="210" y2="760" stroke="#f8fafc" strokeWidth="4" strokeDasharray="22 24" opacity="0.85" />
          {/* קווי נת"צ צהובים בצד ימין */}
          <line x1="226" y1="398" x2="314" y2="760" stroke="#facc15" strokeWidth="4" />
          <line x1="232" y1="398" x2="334" y2="760" stroke="#facc15" strokeWidth="3" strokeDasharray="16 20" />
          <line x1="244" y1="398" x2="396" y2="760" stroke="#facc15" strokeWidth="4" />

          {/* סימון נת"צ עדין על האספלט */}
          <text
            x="0"
            y="0"
            textAnchor="middle"
            fill="#facc15"
            fontSize="24"
            fontWeight="900"
            fontFamily="Heebo, Rubik, Arial, sans-serif"
            opacity="0.92"
            transform="translate(308, 618) skewX(18)"
          >
            נת&quot;צ
          </text>
        </svg>
      )}

      {/* כותרת המשחק */}
      <div className="relative z-10 mt-10 text-center">
        <h1
          className="font-display text-6xl font-black tracking-tight text-white leading-[1.02]"
          style={{
            WebkitTextStroke: '3px #7c4a12',
            paintOrder: 'stroke fill',
            textShadow: '0 6px 0 #7c4a12, 0 14px 28px rgba(15,23,42,0.55)',
          }}
        >
          ריצת
          <br />
          איילון
        </h1>
      </div>

      {/* אזור פס הטעינה והטיפ */}
      <div className="relative z-10 w-full max-w-sm mb-8 flex flex-col items-center gap-3">
        <span className="font-display text-white font-bold text-lg drop-shadow">
          טוען...
        </span>

        {/* מסגרת פס הטעינה */}
        <div className="relative w-full h-6 rounded-full bg-slate-900/65 border border-white/35 p-1 backdrop-blur-sm shadow-lg overflow-visible">
          {/* המילוי הזהוב */}
          <div
            className="h-full rounded-full bg-gradient-to-l from-amber-500 via-yellow-400 to-yellow-200 transition-[width] duration-75"
            style={{ width: `${progress}%` }}
          />

          {/* כוס קפה שזזה על קצה פס הטעינה */}
          <span
            aria-hidden="true"
            className="absolute -top-4 text-3xl leading-none drop-shadow-md transition-[right] duration-75"
            style={{
              right: `calc(${Math.max(2, Math.min(96, progress))}% - 14px)`,
            }}
          >
            ☕
          </span>
        </div>

        {/* טיפ קצר */}
        <p className="text-white/95 text-sm font-medium text-center drop-shadow mt-1">
          {tip}
        </p>
      </div>
    </div>
  );
};
