import React, { useEffect, useState } from 'react';
import { ArrowRight, Check, Lock } from 'lucide-react';
import {
  DAILY_REWARDS,
  DailyRewardsState,
  UserTimeZoneInfo,
  canClaimDailyReward,
  claimDailyReward,
  detectUserTimeZone,
  getAccurateNow,
  getCachedTimeZoneInfo,
  getCountdownToMidnight,
  getTimeZoneGmtLabel,
  isDailyRewardsCompleted,
  loadDailyRewardsState,
} from '../dailyRewards';

interface DailyRewardsScreenProps {
  coffeeBalance: number;
  onBack: () => void;
  onClaimCoffee: (amount: number) => void;
}

/** Clean white-lid takeout coffee cup matching the daily rewards mockup */
function WhiteLidCup({ className = 'h-14 w-auto', uid }: { className?: string; uid: string }) {
  return (
    <svg viewBox="0 0 64 78" className={`${className} drop-shadow-[0_6px_10px_rgba(0,0,0,0.38)]`} aria-hidden="true">
      <defs>
        <linearGradient id={`wbody-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#faf6ee" />
          <stop offset="55%" stopColor="#e8dfd1" />
          <stop offset="100%" stopColor="#c7baa8" />
        </linearGradient>
        <linearGradient id={`wsleeve-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#c49567" />
          <stop offset="50%" stopColor="#a6774b" />
          <stop offset="100%" stopColor="#7d5633" />
        </linearGradient>
        <linearGradient id={`wlid-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="60%" stopColor="#e5e9ef" />
          <stop offset="100%" stopColor="#b9c2cf" />
        </linearGradient>
      </defs>
      {/* Cup body */}
      <path
        d="M 12 22 L 52 22 L 45 70 C 44.5 73 39 75 32 75 C 25 75 19.5 73 19 70 Z"
        fill={`url(#wbody-${uid})`}
      />
      {/* Cardboard heat sleeve */}
      <path
        d="M 14 34 C 22 37.5 42 37.5 50 34 L 47.2 58 C 40 61.5 24 61.5 16.8 58 Z"
        fill={`url(#wsleeve-${uid})`}
      />
      {/* Sleeve highlight */}
      <path d="M 19 37 L 25 38.2 L 23.6 56 L 18.8 55 Z" fill="#e8c39b" opacity="0.3" />
      {/* Cup shadow under lid */}
      <path d="M 12 22 L 52 22 L 51.2 26 C 42 29 22 29 12.8 26 Z" fill="#9e907e" opacity="0.45" />
      {/* Lid rim */}
      <rect x="8" y="14" width="48" height="9" rx="4.5" fill={`url(#wlid-${uid})`} />
      {/* Lid dome */}
      <path
        d="M 13 14 L 16 7 C 17 4.5 47 4.5 48 7 L 51 14 Z"
        fill={`url(#wlid-${uid})`}
      />
      {/* Lid top bevel */}
      <ellipse cx="32" cy="6.5" rx="14" ry="2.2" fill="#f8fafc" />
    </svg>
  );
}

/** Single golden cup for the Day 7 grand reward bundle */
function GoldenCup({
  x,
  y,
  scale = 1,
  uid,
}: {
  x: number;
  y: number;
  scale?: number;
  uid: string;
}) {
  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      <defs>
        <linearGradient id={`glid-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff0a6" />
          <stop offset="50%" stopColor="#f5c042" />
          <stop offset="100%" stopColor="#bf8215" />
        </linearGradient>
        <linearGradient id={`gbody-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffe48c" />
          <stop offset="55%" stopColor="#e8a735" />
          <stop offset="100%" stopColor="#b07014" />
        </linearGradient>
        <linearGradient id={`gsleeve-${uid}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#c98026" />
          <stop offset="55%" stopColor="#a35e16" />
          <stop offset="100%" stopColor="#703e0b" />
        </linearGradient>
      </defs>
      <path
        d="M -14 -8 L 14 -8 L 10 22 C 9.6 24.5 6 26 0 26 C -6 26 -9.6 24.5 -10 22 Z"
        fill={`url(#gbody-${uid})`}
      />
      <path
        d="M -12.6 2 C -6 4.6 6 4.6 12.6 2 L 10.9 16 C 5 18.2 -5 18.2 -10.9 16 Z"
        fill={`url(#gsleeve-${uid})`}
      />
      <ellipse cx="0" cy="-8" rx="16.5" ry="4.8" fill={`url(#glid-${uid})`} />
      <path
        d="M -13 -10 L -11 -16 C -9 -18.5 9 -18.5 11 -16 L 13 -10 C 9 -7 -9 -7 -13 -10 Z"
        fill={`url(#glid-${uid})`}
      />
      <ellipse cx="0" cy="-16" rx="9.5" ry="2.6" fill="#fff2b3" />
    </g>
  );
}

/** Day 7 bundle illustration: 4 glowing golden cups + small golden gift box */
function DaySevenArt() {
  return (
    <svg
      viewBox="0 0 138 96"
      className="h-[80px] w-auto shrink-0 drop-shadow-[0_6px_16px_rgba(245,180,45,0.35)]"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="d7-glow" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#facc15" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#facc15" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gift-body" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe485" />
          <stop offset="100%" stopColor="#cc8418" />
        </linearGradient>
        <linearGradient id="gift-ribbon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff7cc" />
          <stop offset="100%" stopColor="#e59a24" />
        </linearGradient>
      </defs>
      <ellipse cx="69" cy="54" rx="64" ry="40" fill="url(#d7-glow)" />
      {/* Back top cup */}
      <GoldenCup uid="d7-1" x={58} y={32} scale={0.94} />
      {/* Left cup */}
      <GoldenCup uid="d7-2" x={30} y={50} scale={0.92} />
      {/* Right cup */}
      <GoldenCup uid="d7-3" x={88} y={48} scale={0.92} />
      {/* Front center cup */}
      <GoldenCup uid="d7-4" x={60} y={62} scale={0.96} />
      {/* Small golden gift box at front right */}
      <g transform="translate(86, 56)">
        <rect x="0" y="10" width="32" height="24" rx="3" fill="url(#gift-body)" stroke="#8a520c" strokeWidth="1.2" />
        <rect x="-2" y="4" width="36" height="8" rx="2.5" fill="#ffd966" stroke="#8a520c" strokeWidth="1.2" />
        <rect x="13" y="4" width="6" height="30" fill="url(#gift-ribbon)" opacity="0.92" />
        <rect x="0" y="19" width="32" height="5" fill="#fff0a6" opacity="0.78" />
        {/* Bow loops */}
        <path d="M 16 4 C 10 -4 3 -2 7 4 Z" fill="#fff2b3" stroke="#b37010" strokeWidth="1" />
        <path d="M 16 4 C 22 -4 29 -2 25 4 Z" fill="#fff2b3" stroke="#b37010" strokeWidth="1" />
      </g>
    </svg>
  );
}

export const DailyRewardsScreen: React.FC<DailyRewardsScreenProps> = ({
  coffeeBalance,
  onBack,
  onClaimCoffee,
}) => {
  const [tzInfo, setTzInfo] = useState<UserTimeZoneInfo>(() => getCachedTimeZoneInfo());
  const [rewardsState, setRewardsState] = useState<DailyRewardsState>(() =>
    loadDailyRewardsState(),
  );
  const [, setTick] = useState(0);

  // Detect player's actual country & IANA timezone on mount (cached 6h, falls back to device timezone)
  useEffect(() => {
    let active = true;
    void detectUserTimeZone().then((detected) => {
      if (active) setTzInfo(detected);
    });
    return () => {
      active = false;
    };
  }, []);

  // Tick every second so the timer counts down accurately and unlocks right at 00:00 in the user's country
  useEffect(() => {
    const id = window.setInterval(() => {
      setTick((n) => n + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const accurateNow = getAccurateNow(tzInfo.clockOffsetMs);
  const completed = isDailyRewardsCompleted(rewardsState);
  const canClaim = canClaimDailyReward(rewardsState, accurateNow, tzInfo.timeZone);
  const countdown = getCountdownToMidnight(accurateNow, tzInfo.timeZone);
  const gmtLabel = getTimeZoneGmtLabel(tzInfo.timeZone, accurateNow);
  const activeDay = Math.min(7, rewardsState.claimedCount + 1);

  const handleClaim = () => {
    if (!canClaim) return;
    const result = claimDailyReward(tzInfo);
    if (result.amount > 0) {
      setRewardsState(result.state);
      onClaimCoffee(result.amount);
    }
  };

  return (
    <div
      dir="rtl"
      className="pointer-events-auto absolute inset-0 z-30 flex flex-col bg-gradient-to-b from-[#0b182c] via-[#091527] to-[#07101f] text-white px-4 pt-3.5 pb-4 select-none"
    >
      {/* Top header */}
      <div className="flex shrink-0 items-center justify-between pb-3 border-b border-slate-400/15">
        <button
          type="button"
          onClick={onBack}
          className="flex h-9 items-center gap-1.5 rounded-xl border border-slate-300/25 bg-[#1a2940]/85 px-3.5 text-sm font-bold text-slate-100 shadow-inner transition hover:bg-[#233754] active:scale-[0.96] cursor-pointer"
        >
          <ArrowRight className="h-4 w-4 text-slate-200" strokeWidth={2.5} />
          <span>חזור</span>
        </button>

        <h1 className="font-display text-[24px] font-black leading-none tracking-tight text-white">
          פרס יומי
        </h1>

        <div className="flex h-9 min-w-[78px] items-center justify-center gap-1.5 rounded-full border border-slate-300/20 bg-[#142338]/90 px-3 shadow-inner">
          <span className="font-display text-sm font-extrabold leading-none tabular-nums text-white">
            {coffeeBalance.toLocaleString('he-IL')}
          </span>
          <WhiteLidCup uid="hdr" className="h-5 w-auto" />
        </div>
      </div>

      {/* Subtitle + Streak badge */}
      <div className="mt-3 mb-3.5 shrink-0 text-center">
        <p className="font-display text-[14px] font-medium text-slate-300/90">
          {completed
            ? 'כל 7 הפרסים כבר נאספו!'
            : 'היכנס כל יום וקבל פרס גדול יותר!'}
        </p>
        <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-slate-300/20 bg-[#152236]/90 px-4 py-1 font-display text-xs font-bold text-white shadow-inner">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
          <span>{completed ? 'הושלם (7/7)' : `רצף: יום ${activeDay}`}</span>
        </div>
      </div>

      {/* Days 1–6 (clean uniform cards matching the mockup) */}
      <div className="grid min-h-0 flex-1 grid-cols-3 grid-rows-2 gap-2.5 mb-3">
        {DAILY_REWARDS.slice(0, 6).map((item, idx) => {
          const isClaimed = idx < rewardsState.claimedCount;
          const isLocked =
            idx > rewardsState.claimedCount ||
            (!canClaim && idx === rewardsState.claimedCount);
          return (
            <div
              key={item.day}
              className="relative flex h-full flex-col items-center justify-between rounded-2xl border border-slate-300/20 bg-gradient-to-b from-[#17253a]/95 to-[#121e30]/95 px-2 py-3 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_6px_14px_rgba(0,0,0,0.3)]"
            >
              {isClaimed ? (
                <span className="absolute top-2.5 left-2.5 text-emerald-400">
                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                </span>
              ) : isLocked ? (
                <span className="absolute top-2.5 left-2.5 text-slate-400/75">
                  <Lock className="h-3.5 w-3.5" strokeWidth={2.2} />
                </span>
              ) : null}

              <span
                className={`font-display text-[13px] font-bold leading-none ${
                  isClaimed || isLocked ? 'text-slate-300/80' : 'text-white'
                }`}
              >
                יום {item.day}
              </span>

              <div className="flex min-h-0 flex-1 items-center justify-center py-1">
                <WhiteLidCup
                  uid={`d${item.day}`}
                  className={`h-full max-h-[68px] w-auto transition-opacity ${
                    isClaimed ? 'opacity-40' : ''
                  }`}
                />
              </div>

              <span
                className={`font-display text-[13px] font-extrabold leading-none whitespace-nowrap ${
                  isClaimed ? 'text-slate-400' : 'text-white'
                }`}
              >
                {item.label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Day 7 — Wide grand reward card */}
      {(() => {
        const day7 = DAILY_REWARDS[6];
        const claimed7 = rewardsState.claimedCount >= 7;
        return (
          <div className="mb-3.5 flex shrink-0 items-center justify-between rounded-2xl border border-amber-400/55 bg-gradient-to-l from-[#332917]/95 via-[#2a2318]/95 to-[#162133]/95 px-5 py-3 shadow-[inset_0_1px_0_rgba(255,230,150,0.2),0_8px_18px_rgba(0,0,0,0.35)]">
            <div className="text-right">
              <p className="font-display text-[20px] font-black leading-tight text-white">
                יום {day7.day}
              </p>
              <p className="mt-0.5 font-display text-[19px] font-extrabold leading-tight text-amber-300">
                {claimed7 ? 'נאסף ✓' : day7.label}
              </p>
            </div>
            <DaySevenArt />
          </div>
        );
      })()}

      {/* Bottom claim / countdown / completed button */}
      <button
        type="button"
        disabled={!canClaim}
        onClick={handleClaim}
        className={`flex h-13 w-full shrink-0 items-center justify-center rounded-2xl font-display text-[20px] font-black transition ${
          completed
            ? 'border border-slate-600/60 bg-slate-800 text-slate-400 cursor-default'
            : canClaim
              ? 'border border-emerald-300/65 bg-gradient-to-b from-[#20d897] via-[#10b981] to-[#059669] text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.42),0_4px_0_#046c4e,0_10px_22px_rgba(16,185,129,0.32)] hover:brightness-105 active:scale-[0.98] active:translate-y-0.5 cursor-pointer'
              : 'border border-slate-600/60 bg-slate-800/95 text-slate-300 cursor-default'
        }`}
      >
        {completed
          ? 'הושלמו כל הפרסים'
          : canClaim
            ? 'אסוף פרס'
            : <span dir="rtl">נפתח בעוד <span dir="ltr" className="tabular-nums">{countdown}</span></span>}
      </button>

      {!completed && (
        <p className="mt-2 shrink-0 text-center font-display text-[11px] font-semibold text-slate-400">
          איפוס ב-00:00 לפי שעון {tzInfo.countryNameHe}{' '}
          <span dir="ltr" className="tabular-nums text-slate-300/90">
            ({gmtLabel})
          </span>
        </p>
      )}
    </div>
  );
};
