import React, { useId } from 'react';

interface CoffeeIconProps {
  className?: string;
}

/** אייקון כוס קפה טייק-אווי תלת-ממדית עם מכסה לבן, שרוול קרטון מחורץ ואדים רכים */
export const CoffeeIcon: React.FC<CoffeeIconProps> = ({
  className = 'h-6 w-5 shrink-0',
}) => {
  const uid = useId().replace(/:/g, '');
  const cupBodyId = `${uid}-cup`;
  const sleeveId = `${uid}-sleeve`;
  const lidSideId = `${uid}-lid-side`;
  const lidTopId = `${uid}-lid-top`;
  const steamId = `${uid}-steam`;

  return (
    <svg
      viewBox="0 0 64 78"
      fill="none"
      aria-hidden="true"
      className={`${className} drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]`}
    >
      <defs>
        {/* אדים חמימים רכים */}
        <linearGradient id={steamId} x1="32" y1="22" x2="32" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde6c4" stopOpacity="0.62" />
          <stop offset="55%" stopColor="#e5b890" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#d6a37f" stopOpacity="0" />
        </linearGradient>

        {/* גוף הכוס בגוון קרמל-ענבר עם הצללה גלילית */}
        <linearGradient id={cupBodyId} x1="12" y1="48" x2="52" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#b96d32" />
          <stop offset="22%" stopColor="#efad5d" />
          <stop offset="48%" stopColor="#e29648" />
          <stop offset="80%" stopColor="#c97a36" />
          <stop offset="100%" stopColor="#955426" />
        </linearGradient>

        {/* שרוול קרטון חום מחורץ */}
        <linearGradient id={sleeveId} x1="11" y1="49" x2="53" y2="49" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#92623a" />
          <stop offset="26%" stopColor="#c99968" />
          <stop offset="58%" stopColor="#b78352" />
          <stop offset="84%" stopColor="#98673e" />
          <stop offset="100%" stopColor="#724829" />
        </linearGradient>

        {/* דופן מכסה לבנה מעוגלת */}
        <linearGradient id={lidSideId} x1="10" y1="29" x2="54" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e5ded9" />
          <stop offset="28%" stopColor="#ffffff" />
          <stop offset="72%" stopColor="#ede7e3" />
          <stop offset="100%" stopColor="#c2b8b3" />
        </linearGradient>

        {/* משטח עליון של המכסה */}
        <linearGradient id={lidTopId} x1="15" y1="18" x2="49" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#ece6e2" />
          <stop offset="100%" stopColor="#d4cbc6" />
        </linearGradient>
      </defs>

      {/* 1. אדים עדינים העולים מהפתח */}
      <path
        d="M27.5 22C24.5 16.5 29.5 12.8 26.8 6.5C29.8 11.2 31.8 15.8 29.8 21.8Z"
        fill={`url(#${steamId})`}
      />
      <path
        d="M34.2 21.5C32.2 15.2 37.2 10.5 34.8 3.5C39.2 9.2 38.6 15.5 36.8 21.5Z"
        fill={`url(#${steamId})`}
      />
      <path
        d="M39.8 21.8C38.8 17.5 42.4 13.8 41.2 8.8C44.2 12.8 43.2 17.8 41.4 21.8Z"
        fill={`url(#${steamId})`}
        opacity="0.72"
      />

      {/* 2. גוף כוס הקפה התחתון (קרמל-ענבר) */}
      <path
        d="M13.5 32.5L18.4 68.2C18.9 71.2 24.9 73.2 32 73.2C39.1 73.2 45.1 71.2 45.6 68.2L50.5 32.5H13.5Z"
        fill={`url(#${cupBodyId})`}
        stroke="#633a1e"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />

      {/* צל דק מתחת למכסה */}
      <path
        d="M13.8 33.4C19.5 35.4 25.5 36 32 36C38.5 36 44.5 35.4 50.2 33.4L49.7 36.2C44 38 38.2 38.6 32 38.6C25.8 38.6 20 38 14.3 36.2L13.8 33.4Z"
        fill="#7d4319"
        opacity="0.45"
      />

      {/* ברק אנכי עדין על גוף הכוס (מתחת לשרוול) */}
      <path
        d="M21.2 58.6L22.5 69.2C23.5 69.7 25.2 70.1 26.8 70.3L25.8 59.1C24.1 59 22.6 58.8 21.2 58.6Z"
        fill="#fff1d6"
        opacity="0.34"
      />

      {/* קו שפה תחתונה כהה */}
      <path
        d="M18.6 67.2C21.2 69.8 26.4 71.1 32 71.1C37.6 71.1 42.8 69.8 45.4 67.2"
        stroke="#71401e"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* 3. שרוול קרטון גלי חום */}
      <path
        d="M12.6 37.8C18.5 40.3 25 41.3 32 41.3C39 41.3 45.5 40.3 51.4 37.8L48.6 57.5C43.2 59.9 37.7 60.8 32 60.8C26.3 60.8 20.8 59.9 15.4 57.5L12.6 37.8Z"
        fill={`url(#${sleeveId})`}
        stroke="#5d381d"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />

      {/* פסי חריץ גליים עדינים בשרוול */}
      <g stroke="#5b361a" strokeWidth="0.9" strokeLinecap="round" opacity="0.4">
        <line x1="15.8" y1="39.2" x2="18.1" y2="58.2" />
        <line x1="18.8" y1="40.1" x2="20.7" y2="59.1" />
        <line x1="21.9" y1="40.8" x2="23.4" y2="59.7" />
        <line x1="25.2" y1="41.2" x2="26.2" y2="60.1" />
        <line x1="28.6" y1="41.5" x2="29.1" y2="60.4" />
        <line x1="32.0" y1="41.6" x2="32.0" y2="60.5" />
        <line x1="35.4" y1="41.5" x2="34.9" y2="60.4" />
        <line x1="38.8" y1="41.2" x2="37.8" y2="60.1" />
        <line x1="42.1" y1="40.8" x2="40.6" y2="59.7" />
        <line x1="45.2" y1="40.1" x2="43.3" y2="59.1" />
        <line x1="48.2" y1="39.2" x2="45.9" y2="58.2" />
      </g>

      {/* הדגשת אור אנכית רכה על השרוול */}
      <path
        d="M21 40.3L22.7 59.4C24.2 59.7 25.8 59.9 27.4 60.1L26.1 41.1C24.3 40.9 22.6 40.6 21 40.3Z"
        fill="#fae0bd"
        opacity="0.18"
      />

      {/* שפה עליונה בהירה לשרוול */}
      <path
        d="M13.3 38.4C19 40.8 25.3 41.7 32 41.7C38.7 41.7 45 40.8 50.7 38.4"
        stroke="#e8c298"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.55"
      />

      {/* 4. מכסה פלסטיק לבן מוגבה (טבעת תחתונה + גוף + שקע עליון) */}
      <path
        d="M10.4 30.2C10.4 33.9 20.1 36.2 32 36.2C43.9 36.2 53.6 33.9 53.6 30.2L53.2 27.5C53.2 24.4 43.7 22 32 22C20.3 22 10.8 24.4 10.8 27.5L10.4 30.2Z"
        fill={`url(#${lidSideId})`}
        stroke="#6c5f58"
        strokeWidth="1.2"
      />
      <ellipse
        cx="32"
        cy="30.2"
        rx="21.6"
        ry="4.8"
        fill="none"
        stroke="#c9c0ba"
        strokeWidth="0.9"
        opacity="0.85"
      />

      {/* מדרגה עליונה של המכסה */}
      <path
        d="M14.2 24.8L15.1 21.4C15.9 18.8 23.2 17 32 17C40.8 17 48.1 18.8 48.9 21.4L49.8 24.8C49.8 27.6 41.8 29.8 32 29.8C22.2 29.8 14.2 27.6 14.2 24.8Z"
        fill={`url(#${lidSideId})`}
        stroke="#8d817b"
        strokeWidth="0.95"
      />

      {/* משטח עליון ושקע פנימי */}
      <ellipse
        cx="32"
        cy="21.4"
        rx="16.9"
        ry="4.2"
        fill={`url(#${lidTopId})`}
        stroke="#9b908a"
        strokeWidth="0.9"
      />
      <ellipse
        cx="32"
        cy="21.3"
        rx="12.6"
        ry="2.9"
        fill="#ddd6d2"
        stroke="#beb5b0"
        strokeWidth="0.85"
      />
      <ellipse cx="32" cy="21.8" rx="11.4" ry="2.2" fill="#f3efec" opacity="0.7" />

      {/* פתח שתייה קטן כהה */}
      <rect
        x="28.3"
        y="23.1"
        width="7.4"
        height="2.1"
        rx="1"
        fill="#705949"
        stroke="#4f3d30"
        strokeWidth="0.6"
      />

      {/* הבזק אור קטן על קצה המכסה משמאל */}
      <path
        d="M12.2 29.5C15.2 31.8 22.8 33.4 31.8 33.4"
        stroke="#ffffff"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.78"
      />
    </svg>
  );
};
