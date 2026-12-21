import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';

export interface CoffeePack {
  id: 'pack_1000' | 'pack_5000' | 'pack_10000' | 'pack_15000';
  amount: number;
  priceIls: number;
  label: string;
  priceLabel: string;
  imageUrl?: string;
}

export const COFFEE_PACKS: CoffeePack[] = [
  { id: 'pack_1000', amount: 1000, priceIls: 3, label: '1,000 קפה', priceLabel: '₪3' },
  { id: 'pack_5000', amount: 5000, priceIls: 8, label: '5,000 קפה', priceLabel: '₪8' },
  { id: 'pack_10000', amount: 10000, priceIls: 15, label: '10,000 קפה', priceLabel: '₪15' },
  { id: 'pack_15000', amount: 15000, priceIls: 20, label: '15,000 קפה', priceLabel: '₪20' },
];

interface CoffeeShopTabProps {
  coffeeBalance: number;
  activeTab: 'skins' | 'coffee';
  onTabChange: (tab: 'skins' | 'coffee') => void;
  onBack: () => void;
  onBuyPack?: (pack: CoffeePack) => Promise<void> | void;
  skinsContent?: React.ReactNode;
  coffeePulse?: boolean;
}

/** Single illustrated golden-lidded takeout coffee cup matching the game's shop art */
function TakeoutCup({
  x = 0,
  y = 0,
  scale = 1,
  rotate = 0,
  uid,
}: {
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  uid: string;
}) {
  const gradLid = `lid-${uid}`;
  const gradBody = `body-${uid}`;
  const gradSleeve = `sleeve-${uid}`;
  return (
    <g transform={`translate(${x}, ${y}) rotate(${rotate}) scale(${scale})`}>
      <defs>
        <linearGradient id={gradLid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe580" />
          <stop offset="52%" stopColor="#f2b134" />
          <stop offset="100%" stopColor="#b87414" />
        </linearGradient>
        <linearGradient id={gradBody} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#fff7e6" />
          <stop offset="55%" stopColor="#f0dec0" />
          <stop offset="100%" stopColor="#c9ad84" />
        </linearGradient>
        <linearGradient id={gradSleeve} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#c98442" />
          <stop offset="50%" stopColor="#a66227" />
          <stop offset="100%" stopColor="#703d14" />
        </linearGradient>
      </defs>
      {/* Cup body */}
      <path
        d="M -18 -14 L 18 -14 L 13 24 C 12.6 27 8 29 0 29 C -8 29 -12.6 27 -13 24 Z"
        fill={`url(#${gradBody})`}
        stroke="#4a2b10"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Kraft heat sleeve */}
      <path
        d="M -16.2 -1 C -9 2.2 9 2.2 16.2 -1 L 14.3 15 C 8 17.8 -8 17.8 -14.3 15 Z"
        fill={`url(#${gradSleeve})`}
        stroke="#4a2b10"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {/* Subtle sleeve highlight */}
      <path
        d="M -11 2 L -6 3 L -6.8 14 L -10.5 13.3 Z"
        fill="#f2c48c"
        opacity="0.34"
      />
      {/* Lid rim */}
      <ellipse
        cx="0"
        cy="-14"
        rx="21"
        ry="6.4"
        fill={`url(#${gradLid})`}
        stroke="#4a2b10"
        strokeWidth="2.2"
      />
      {/* Lid dome */}
      <path
        d="M -16.5 -16 L -14 -23 C -12 -26.5 12 -26.5 14 -23 L 16.5 -16 C 12 -12 -12 -12 -16.5 -16 Z"
        fill={`url(#${gradLid})`}
        stroke="#4a2b10"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Lid top recess */}
      <ellipse
        cx="0"
        cy="-23.2"
        rx="12.5"
        ry="4.2"
        fill="#f7c852"
        stroke="#4a2b10"
        strokeWidth="1.6"
      />
      <ellipse cx="0" cy="-23.2" rx="8.4" ry="2.5" fill="#6b3e19" opacity="0.72" />
    </g>
  );
}

/** Custom illustrated coffee cup bundles for the 4 shop packs */
function CoffeePackArt({ amount }: { amount: number }) {
  if (amount === 1000) {
    return (
      <svg viewBox="0 0 110 88" className="h-full max-h-28 w-auto drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]" aria-hidden="true">
        <ellipse cx="55" cy="77" rx="22" ry="5" fill="#000" opacity="0.32" />
        <TakeoutCup uid="p1-a" x={55} y={44} scale={1.15} />
      </svg>
    );
  }

  if (amount === 5000) {
    return (
      <svg viewBox="0 0 120 88" className="h-full max-h-28 w-auto drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]" aria-hidden="true">
        <ellipse cx="60" cy="77" rx="38" ry="6" fill="#000" opacity="0.32" />
        <TakeoutCup uid="p5-a" x={36} y={42} scale={0.86} />
        <TakeoutCup uid="p5-b" x={84} y={42} scale={0.86} />
        <TakeoutCup uid="p5-c" x={60} y={50} scale={0.94} />
      </svg>
    );
  }

  if (amount === 10000) {
    return (
      <svg viewBox="0 0 128 90" className="h-full max-h-28 w-auto drop-shadow-[0_8px_14px_rgba(0,0,0,0.45)]" aria-hidden="true">
        <ellipse cx="64" cy="80" rx="46" ry="7" fill="#000" opacity="0.36" />
        <TakeoutCup uid="p10-top" x={64} y={24} scale={0.62} />
        <TakeoutCup uid="p10-m1" x={42} y={36} scale={0.66} />
        <TakeoutCup uid="p10-m2" x={86} y={36} scale={0.66} />
        <TakeoutCup uid="p10-m3" x={64} y={44} scale={0.7} />
        <TakeoutCup uid="p10-b1" x={28} y={54} scale={0.68} />
        <TakeoutCup uid="p10-b2" x={100} y={54} scale={0.68} />
        <TakeoutCup uid="p10-b3" x={50} y={60} scale={0.72} />
        <TakeoutCup uid="p10-b4" x={78} y={60} scale={0.72} />
      </svg>
    );
  }

  // 15,000 pack — overflowing golden wooden crate of cups
  return (
    <svg viewBox="0 0 132 92" className="h-full max-h-28 w-auto drop-shadow-[0_8px_14px_rgba(0,0,0,0.46)]" aria-hidden="true">
      <defs>
        <linearGradient id="crate-front" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#d99438" />
          <stop offset="100%" stopColor="#8c5319" />
        </linearGradient>
        <linearGradient id="crate-side" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9e601e" />
          <stop offset="100%" stopColor="#5e340c" />
        </linearGradient>
      </defs>
      <ellipse cx="66" cy="82" rx="50" ry="7.5" fill="#000" opacity="0.38" />
      {/* Cups overflowing out the top of the crate */}
      <TakeoutCup uid="p15-t1" x={52} y={24} scale={0.5} rotate={-14} />
      <TakeoutCup uid="p15-t2" x={78} y={22} scale={0.5} rotate={12} />
      <TakeoutCup uid="p15-t3" x={65} y={28} scale={0.56} />
      <TakeoutCup uid="p15-t4" x={40} y={32} scale={0.52} rotate={-18} />
      <TakeoutCup uid="p15-t5" x={92} y={33} scale={0.5} rotate={16} />
      {/* Wooden crate body */}
      <polygon
        points="28,36 74,48 74,77 28,63"
        fill="url(#crate-front)"
        stroke="#4a280a"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <polygon
        points="74,48 104,36 104,63 74,77"
        fill="url(#crate-side)"
        stroke="#4a280a"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Crate wood slats */}
      <line x1="28" y1="45" x2="74" y2="57" stroke="#5e340c" strokeWidth="1.8" />
      <line x1="28" y1="54" x2="74" y2="67" stroke="#5e340c" strokeWidth="1.8" />
      <line x1="33" y1="40" x2="69" y2="70" stroke="#703d12" strokeWidth="3.5" opacity="0.5" />
      <line x1="74" y1="57" x2="104" y2="45" stroke="#422206" strokeWidth="1.8" />
      <line x1="74" y1="67" x2="104" y2="54" stroke="#422206" strokeWidth="1.8" />
      {/* Loose foreground cups beside crate */}
      <TakeoutCup uid="p15-f1" x={20} y={62} scale={0.54} />
      <TakeoutCup uid="p15-f2" x={110} y={59} scale={0.5} />
      <TakeoutCup uid="p15-f3" x={94} y={71} scale={0.48} rotate={78} />
    </svg>
  );
}

/** Compact cup icon for the top-left balance pill */
function BalanceCupIcon() {
  return (
    <svg viewBox="0 0 40 44" className="h-7 w-7 -my-1 -mr-1 shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]" aria-hidden="true">
      <TakeoutCup uid="bal-cup" x={20} y={24} scale={0.62} rotate={-10} />
    </svg>
  );
}

export const CoffeeShopTab: React.FC<CoffeeShopTabProps> = ({
  coffeeBalance,
  activeTab,
  onTabChange,
  onBack,
  onBuyPack,
  skinsContent,
  coffeePulse = false,
}) => {
  const [buyingId, setBuyingId] = useState<string | null>(null);

  const handleBuy = async (pack: CoffeePack) => {
    if (!onBuyPack || buyingId) return;
    setBuyingId(pack.id);
    try {
      await onBuyPack(pack);
    } finally {
      setBuyingId(null);
    }
  };

  return (
    <div
      dir="rtl"
      className="pointer-events-auto absolute inset-0 z-30 flex flex-col bg-gradient-to-b from-[#0b182c] via-[#091527] to-[#07101f] text-white px-4 pt-3 pb-3 select-none"
    >
      {/* Top header: < חזור (right), חנות (center), coffee balance pill (left) */}
      <div className="flex shrink-0 items-center justify-between pb-2.5 border-b border-slate-400/15">
        <button
          type="button"
          onClick={onBack}
          className="flex h-9 items-center gap-0.5 rounded-xl border border-slate-300/25 bg-[#1a2940]/85 pl-3 pr-2 text-sm font-bold text-slate-100 shadow-inner transition hover:bg-[#233754] active:scale-[0.96] cursor-pointer"
        >
          <ChevronRight className="h-4 w-4 text-slate-300" strokeWidth={2.6} />
          <span>חזור</span>
        </button>

        <h1 className="font-display text-[26px] font-black leading-none tracking-tight text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.55)]">
          חנות
        </h1>

        <div
          className={`flex h-9 min-w-[76px] items-center justify-center gap-1.5 rounded-full border px-3 shadow-inner transition-transform ${
            coffeePulse
              ? 'scale-110 border-amber-300 bg-amber-900/85 text-amber-100'
              : 'border-slate-300/20 bg-[#142338]/90 text-white'
          }`}
        >
          <span className="font-display text-sm font-extrabold leading-none tabular-nums">
            {coffeeBalance.toLocaleString('he-IL')}
          </span>
          <BalanceCupIcon />
        </div>
      </div>

      {/* Segmented Tabs: סקינים (right) / קפה (left) */}
      <div className="relative mt-3 mb-3.5 grid shrink-0 grid-cols-2 rounded-2xl border border-slate-400/25 bg-[#0e1b2f] p-1 shadow-[inset_0_2px_6px_rgba(0,0,0,0.45)]">
        <button
          type="button"
          onClick={() => onTabChange('skins')}
          className={`relative rounded-xl py-2 font-display text-[15px] font-extrabold transition cursor-pointer ${
            activeTab === 'skins'
              ? 'bg-gradient-to-b from-[#ffe273] via-[#f2b841] to-[#c98422] text-[#2a1702] shadow-[inset_0_2px_0_rgba(255,255,255,0.55),0_4px_12px_rgba(245,179,42,0.28)]'
              : 'text-slate-300/80 hover:text-white'
          }`}
        >
          סקינים
        </button>

        <button
          type="button"
          onClick={() => onTabChange('coffee')}
          className={`relative rounded-xl py-2 font-display text-[15px] font-extrabold transition cursor-pointer ${
            activeTab === 'coffee'
              ? 'bg-gradient-to-b from-[#ffe273] via-[#f2b841] to-[#c98422] text-[#2a1702] shadow-[inset_0_2px_0_rgba(255,255,255,0.55),0_4px_12px_rgba(245,179,42,0.28)]'
              : 'text-slate-300/80 hover:text-white'
          }`}
        >
          קפה
        </button>
      </div>

      {/* Tab Body */}
      {activeTab === 'skins' ? (
        <div className="min-h-0 flex-1 overflow-y-auto px-0.5 pb-1 [scrollbar-width:thin] [scrollbar-color:rgba(148,163,184,0.35)_transparent]">
          {skinsContent}
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-3.5 overflow-y-auto pb-3 [scrollbar-width:thin] [scrollbar-color:rgba(148,163,184,0.35)_transparent]">
          {COFFEE_PACKS.map((pack) => {
            const isBusy = buyingId === pack.id;
            const isPaused = !onBuyPack;
            return (
              <div
                key={pack.id}
                className={`flex h-full min-h-[180px] flex-col items-center justify-between rounded-2xl border px-3.5 py-4 text-center ${
                  isPaused
                    ? 'border-slate-500/20 bg-gradient-to-b from-[#1a222f]/90 to-[#121822]/90 opacity-60 grayscale-[70%] shadow-[0_4px_12px_rgba(0,0,0,0.28)]'
                    : 'border-slate-300/20 bg-gradient-to-b from-[#132238]/95 to-[#0d1a2c]/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_6px_14px_rgba(0,0,0,0.32)]'
                }`}
              >
                <div
                  className={`flex min-h-0 w-full flex-1 items-center justify-center py-1 ${
                    isPaused ? 'opacity-80 brightness-90' : ''
                  }`}
                >
                  {pack.imageUrl ? (
                    <img
                      src={pack.imageUrl}
                      alt={pack.label}
                      className="h-full max-h-28 w-auto object-contain"
                    />
                  ) : (
                    <CoffeePackArt amount={pack.amount} />
                  )}
                </div>

                <p
                  className={`mb-3 shrink-0 font-display text-[19px] font-extrabold leading-tight ${
                    isPaused ? 'text-slate-400' : 'text-slate-200'
                  }`}
                >
                  {pack.label}
                </p>

                <button
                  type="button"
                  disabled={isPaused || buyingId !== null}
                  onClick={onBuyPack ? () => handleBuy(pack) : undefined}
                  className={`flex h-12 w-full shrink-0 items-center justify-center rounded-xl border font-display text-[20px] font-black ${
                    isPaused
                      ? 'border-slate-500/25 bg-gradient-to-b from-[#4c5664] to-[#39414d] text-slate-300/80 shadow-[0_3px_0_#242a33] cursor-default'
                      : 'border-slate-300/25 bg-gradient-to-b from-[#6c7f96] to-[#526277] text-slate-100/95 shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_0_#364354] cursor-pointer'
                  }`}
                >
                  {isBusy ? '...' : <span dir="ltr">{pack.priceLabel}</span>}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer */}
      <div className="mt-auto shrink-0 border-t border-slate-400/15 pt-2.5 text-center">
        {activeTab === 'coffee' ? (
          <>
            <p className="font-display text-[15px] font-extrabold leading-tight text-slate-200">
              קניית הקפה תיפתח בקרוב
            </p>
            <p className="mt-1 font-display text-xs font-medium text-slate-400">
              בינתיים – רוצו ואספו כוסות קפה!
            </p>
          </>
        ) : (
          <p className="font-display text-xs font-semibold text-slate-400/80">
            בחר דמות לריצה
          </p>
        )}
      </div>
    </div>
  );
};
