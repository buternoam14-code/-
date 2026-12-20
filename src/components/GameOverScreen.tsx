import React from 'react';
import { Coffee } from 'lucide-react';
import type { SkinId } from '../game/types';

interface GameOverScreenProps {
  isOpen: boolean;
  score: number;
  coffeeEarned: number;
  selectedSkin: SkinId;
  onRestart: () => void;
  onMainMenu: () => void;
}

const GAME_OVER_IMAGES: Record<SkinId, string> = {
  classic: '/gameover/classic.png',
  sporty: '/gameover/sporty.png',
  turquoise: '/gameover/turquoise.png',
  chef: '/gameover/chef.png',
  beach: '/gameover/beach.png',
  ninja: '/gameover/ninja.png',
  rich: '/gameover/rich.png',
  astronaut: '/gameover/astronaut.png',
  bibi: '/gameover/classic.png',
};

export const GameOverScreen: React.FC<GameOverScreenProps> = ({
  isOpen,
  score,
  coffeeEarned,
  selectedSkin,
  onRestart,
  onMainMenu,
}) => {
  if (!isOpen) return null;

  const imageSrc = GAME_OVER_IMAGES[selectedSkin] ?? GAME_OVER_IMAGES.classic;

  return (
    <div
      dir="rtl"
      className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-slate-950/55 px-5 pt-5 pb-6 backdrop-blur-[3px] select-none"
    >
      {/* Top title above card */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[18%] bg-gradient-to-b from-[#1a2240]/70 to-transparent" />
      <h2 className="relative z-10 mb-3.5 font-display text-[26px] font-black leading-none tracking-tight text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.65)]">
        ריצת איילון
      </h2>

      {/* Outer police-siren gradient border frame (blue -> red) */}
      <div
        className="relative z-10 w-full max-w-[330px] rounded-[28px] p-[1.5px] shadow-[0_24px_64px_rgba(0,0,0,0.7),0_0_28px_rgba(59,130,246,0.24),0_0_28px_rgba(239,68,68,0.22)]"
        style={{
          background:
            'linear-gradient(115deg, rgba(96,165,250,0.92) 0%, rgba(148,163,184,0.35) 38%, rgba(248,113,113,0.9) 72%, rgba(71,85,105,0.45) 100%)',
        }}
      >
        <div className="relative flex flex-col items-center overflow-hidden rounded-[26.5px] bg-[#161f33]/82 px-4 pt-5 pb-4 text-white backdrop-blur-md">
          {/* Ambient blue + red siren glow behind title */}
          <div className="pointer-events-none absolute -top-8 left-4 h-28 w-28 rounded-full bg-blue-500/42 blur-2xl" />
          <div className="pointer-events-none absolute -top-8 right-4 h-28 w-28 rounded-full bg-red-500/38 blur-2xl" />

          {/* Glowing "נתפסת!" heading + handcuffs accent */}
          <div className="relative z-10 flex items-start justify-center">
            <svg
              viewBox="0 0 44 28"
              className="absolute -top-2.5 -right-7 h-7 w-10 rotate-12 drop-shadow-[0_2px_4px_rgba(0,0,0,0.55)]"
              aria-hidden="true"
            >
              <circle cx="11" cy="14" r="7.5" fill="none" stroke="#e2e8f0" strokeWidth="3.2" />
              <circle cx="33" cy="14" r="7.5" fill="none" stroke="#cbd5e1" strokeWidth="3.2" />
              <path
                d="M18.5 14h7"
                stroke="#f1f5f9"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeDasharray="2 2.5"
              />
            </svg>
            <h3
              className="font-display text-[44px] font-black leading-none tracking-tight text-white"
              style={{
                textShadow:
                  '-4px 0 18px rgba(59,130,246,0.95), 4px 0 18px rgba(239,68,68,0.88), 0 3px 10px rgba(0,0,0,0.55)',
              }}
            >
              נתפסת!
            </h3>
          </div>

          {/* Matching HD arrest illustration for the active skin */}
          <div
            className="relative z-10 mt-3 w-full overflow-hidden rounded-[18px] border border-white/10 bg-[#1a293c] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_10px_24px_rgba(0,0,0,0.45)]"
            style={{ aspectRatio: '553 / 405' }}
          >
            <img
              src={imageSrc}
              alt="נתפסת על ידי שוטר"
              draggable={false}
              referrerPolicy="no-referrer"
              className="pointer-events-none h-full w-full object-cover select-none"
            />
          </div>

          {/* Stats box: Score & Coffee cups only (no high score) */}
          <div className="relative z-10 mt-3 w-full rounded-[18px] border border-white/12 bg-[#121a2d]/85 px-4 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-[17px] font-bold text-slate-200">
                ניקוד
              </span>
              <span className="font-display text-[22px] font-black leading-none text-white tabular-nums">
                {score.toLocaleString('he-IL')}
              </span>
            </div>

            <div className="my-2.5 h-px w-full bg-white/14" />

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Coffee className="h-5 w-4 shrink-0 text-[#facc15]" strokeWidth={2.5} aria-hidden="true" />
                <span className="font-display text-[17px] font-bold text-slate-200">
                  כוסות קפה
                </span>
              </div>
              <span className="font-display text-[22px] font-black leading-none text-white tabular-nums">
                {coffeeEarned.toLocaleString('he-IL')}
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="relative z-10 mt-3.5 flex w-full flex-col gap-2.5">
            <button
              type="button"
              onClick={onRestart}
              className="flex h-[54px] w-full items-center justify-center rounded-2xl border border-[#fff2a6]/75 bg-gradient-to-b from-[#ffe24f] via-[#ffbe14] to-[#ff9e00] font-display text-[22px] font-black text-[#111827] shadow-[inset_0_2px_0_rgba(255,255,255,0.6),0_4px_0_#c97200,0_10px_24px_rgba(255,184,20,0.34)] transition-transform hover:brightness-105 active:scale-[0.96] active:translate-y-0.5 cursor-pointer"
            >
              שחק שוב
            </button>
            <button
              type="button"
              onClick={onMainMenu}
              className="flex h-[46px] w-full items-center justify-center rounded-2xl border border-white/18 bg-gradient-to-b from-[#4c5e80] to-[#344460] font-display text-[17px] font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_12px_rgba(0,0,0,0.32)] transition-transform hover:brightness-108 active:scale-[0.96] active:translate-y-0.5 cursor-pointer"
            >
              תפריט ראשי
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
