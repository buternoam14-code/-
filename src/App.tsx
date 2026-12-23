import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Gift,
  Lock,
  LogOut,
  Magnet,
  Pause,
  Shield,
  Shirt,
  ShoppingBag,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from './firebase';
import { AyalonRunnerEngine } from './game/engine';
import { loadAndSyncUserSave, pushUserSave } from './game/cloudSync';
import { HudSnapshot, RUNNER_SKINS, SkinDef, SkinId } from './game/types';
import { ResumeCountdown } from './components/ResumeCountdown';
import { GameOverScreen } from './components/GameOverScreen';
import { AuthScreen } from './components/AuthScreen';
import { BibiEventOverlay } from './components/BibiEventOverlay';
import { CoffeeShopTab } from './components/CoffeeShopTab';
import { DailyRewardsScreen } from './components/DailyRewardsScreen';
import { PWAInstallButton } from './components/PWAInstallButton';
import { LoadingScreen } from './components/LoadingScreen';
import { CoffeeIcon } from './components/CoffeeIcon';

type TitleModal = 'none' | 'skins' | 'shop' | 'daily';

function CoffeeCupIcon({ className = 'h-5 w-4 shrink-0' }: { className?: string }) {
  return <CoffeeIcon className={className} />;
}

function CharacterPortrait({
  skin,
  src,
  locked = false,
  secretLocked = false,
}: {
  skin: SkinDef;
  src?: string;
  locked?: boolean;
  secretLocked?: boolean;
}) {
  if (secretLocked) {
    return (
      <div
        className="relative flex w-full items-center justify-center overflow-hidden rounded-[12px] bg-[radial-gradient(circle_at_50%_42%,#334155_0%,#182032_52%,#0b0f19_100%)] ring-1 ring-white/15 shadow-[inset_0_2px_10px_rgba(255,255,255,0.08)]"
        style={{ aspectRatio: '288 / 348' }}
      >
        {src ? (
          <img
            src={src}
            alt="סודי"
            draggable={false}
            className="pointer-events-none h-full w-full object-contain select-none drop-shadow-[0_0_8px_rgba(255,255,255,0.18)]"
          />
        ) : (
          <div className="flex flex-col items-center justify-center gap-1.5 text-white">
            <Lock className="h-5 w-5 text-white/75" />
            <span className="font-display text-sm font-black tracking-tight text-white">
              סודי
            </span>
          </div>
        )}
      </div>
    );
  }
  return (
    <div className="relative flex w-full items-center justify-center" style={{ aspectRatio: '288 / 348' }}>
      {src ? (
        <img
          src={src}
          alt={skin.name}
          draggable={false}
          className={`pointer-events-none h-full w-full object-contain select-none drop-shadow-[0_4px_8px_rgba(0,0,0,0.45)] transition-all duration-200 ${
            locked ? 'opacity-55 brightness-75 saturate-75' : 'opacity-100'
          }`}
        />
      ) : (
        <div
          className="h-14 w-14 animate-pulse rounded-full border-2 border-white/25"
          style={{ backgroundColor: `${skin.swatch}55` }}
        />
      )}
    </div>
  );
}

const INITIAL_HUD: HudSnapshot = {
  phase: 'title',
  score: 0,
  bestScore: 0,
  coffees: 0,
  totalCoffees: 0,
  distance: 0,
  speedKmh: 0,
  multiplier: 1,
  stumbleActive: false,
  shieldActive: false,
  powerUps: [],
  muted: false,
  caughtReason: null,
  newRecord: false,
  webglError: false,
  activeSkin: 'classic',
  ownedSkins: ['classic'],
  starterShields: 0,
  starterMagnets: 0,
  magnetLevel: 0,
  bibiEventActive: false,
};

function AuthenticatedGame({ user }: { user: User }) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const gameAreaRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<AyalonRunnerEngine | null>(null);
  const userRef = useRef<User>(user);
  userRef.current = user;
  const swipeStartRef = useRef<{ id: number; x: number; y: number; fired: boolean } | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [modal, setModal] = useState<TitleModal>('none');
  const [shopTab, setShopTab] = useState<'skins' | 'coffee'>('skins');
  const [resuming, setResuming] = useState(false);
  const [coffeePulse, setCoffeePulse] = useState(false);
  const [coffeePopKey, setCoffeePopKey] = useState(0);
  const prevCoffeesRef = useRef(0);
  const [previewSkinId, setPreviewSkinId] = useState<SkinId>('classic');
  const [skinPortraits, setSkinPortraits] = useState<Partial<Record<SkinId, string>>>({});
  const stripBtnRefs = useRef<Partial<Record<SkinId, HTMLButtonElement | null>>>({});

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let cancelled = false;
    const engine = new AyalonRunnerEngine(
      container,
      (snapshot) => {
        setHud(snapshot);
      },
      (portraits) => {
        setSkinPortraits(portraits);
      },
      undefined,
      (saveData) => {
        void pushUserSave(userRef.current, saveData).catch(() => {});
      },
    );
    engineRef.current = engine;

    loadAndSyncUserSave(userRef.current)
      .then((merged) => {
        if (!cancelled) {
          engine.applyExternalSave(merged);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      engine.dispose();
      engineRef.current = null;
    };
  }, [user.uid]);

  // Silently clear payment query params if returning from an external redirect
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has('payment')) {
      params.delete('payment');
      const next = params.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${next ? `?${next}` : ''}`);
    }
  }, []);

  // Track coffee pickups for crisp "+1" floating feedback & counter bounce
  useEffect(() => {
    if (hud.phase === 'playing' && hud.coffees > prevCoffeesRef.current) {
      setCoffeePopKey((k) => k + 1);
    }
    prevCoffeesRef.current = hud.coffees;
  }, [hud.phase, hud.coffees]);

  // Cancel countdown if game leaves paused state externally
  useEffect(() => {
    if (hud.phase !== 'paused') {
      setResuming(false);
    }
  }, [hud.phase]);

  // Unlock Web Audio cleanly on first user gesture (only when unmuted)
  useEffect(() => {
    const unlock = () => engineRef.current?.unlockAudio();
    window.addEventListener('pointerdown', unlock, { once: true, passive: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  // Sync live 3D character showcase mode directly with the Skins modal
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (hud.phase === 'title' && modal === 'skins') {
      engine.setSkinShowcase(true, previewSkinId);
    } else {
      engine.setSkinShowcase(false);
    }
  }, [hud.phase, modal, previewSkinId]);

  // Keyboard support for desktop testing (instant keydown, ignores held auto-repeat, works in EN & HE layouts)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const engine = engineRef.current;
      if (!engine) return;
      const key = e.key.toLowerCase();
      const code = e.code;

      if (modal !== 'none') {
        if (key === 'escape') setModal('none');
        return;
      }

      if (key === 'arrowleft' || key === 'a' || code === 'KeyA') {
        e.preventDefault();
        engine.moveLeft();
      } else if (key === 'arrowright' || key === 'd' || code === 'KeyD') {
        e.preventDefault();
        engine.moveRight();
      } else if (key === 'arrowup' || key === 'w' || code === 'KeyW' || key === ' ') {
        e.preventDefault();
        if (hud.phase === 'title' || hud.phase === 'gameover') {
          engine.start();
        } else {
          engine.jump();
        }
      } else if (key === 'arrowdown' || key === 's' || code === 'KeyS') {
        e.preventDefault();
        engine.slide();
      } else if (key === 'p' || key === 'escape') {
        if (hud.phase === 'playing') engine.pause();
        else if (hud.phase === 'paused' && !resuming) setResuming(true);
      } else if (key === 'enter' && (hud.phase === 'title' || hud.phase === 'gameover')) {
        engine.start();
      } else if (key === 'm') {
        engine.toggleMute();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hud.phase, modal, resuming]);

  // Prevent browser scroll, bounce, swipe-back & pull-to-refresh on mobile while playing, and clear stale swipe locks
  useEffect(() => {
    if (hud.phase !== 'playing') {
      swipeStartRef.current = null;
      return;
    }

    const area = gameAreaRef.current;
    if (!area) return;

    const preventTouchScroll = (e: TouchEvent) => {
      if ((e.target as HTMLElement | null)?.closest('button')) return;
      if (e.cancelable) e.preventDefault();
    };

    const onWindowPointerEnd = (e: PointerEvent) => {
      if (swipeStartRef.current?.id === e.pointerId) {
        swipeStartRef.current = null;
      }
    };

    area.addEventListener('touchstart', preventTouchScroll, { passive: false });
    area.addEventListener('touchmove', preventTouchScroll, { passive: false });
    window.addEventListener('pointerup', onWindowPointerEnd);
    window.addEventListener('pointercancel', onWindowPointerEnd);

    return () => {
      area.removeEventListener('touchstart', preventTouchScroll);
      area.removeEventListener('touchmove', preventTouchScroll);
      window.removeEventListener('pointerup', onWindowPointerEnd);
      window.removeEventListener('pointercancel', onWindowPointerEnd);
    };
  }, [hud.phase]);

  // Snappy mobile swipe gesture detection (fires immediately on pointermove, 1 action per touch)
  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (hud.phase !== 'playing') return;
      if ((e.target as HTMLElement).closest('button')) return;
      if (swipeStartRef.current !== null) return;
      swipeStartRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY, fired: false };
    },
    [hud.phase],
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const start = swipeStartRef.current;
      const engine = engineRef.current;
      if (!start || start.id !== e.pointerId || start.fired || !engine || hud.phase !== 'playing') {
        return;
      }

      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      const threshold = 22;

      if (Math.abs(dx) >= threshold || Math.abs(dy) >= threshold) {
        start.fired = true;
        if (Math.abs(dx) >= Math.abs(dy)) {
          if (dx < 0) engine.moveLeft();
          else engine.moveRight();
        } else {
          if (dy < 0) engine.jump();
          else engine.slide();
        }
      }
    },
    [hud.phase],
  );

  const handlePointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (swipeStartRef.current?.id === e.pointerId) {
      swipeStartRef.current = null;
    }
  }, []);

  const handleStart = useCallback(() => {
    engineRef.current?.playClick();
    prevCoffeesRef.current = 0;
    setCoffeePopKey(0);
    setResuming(false);
    setModal('none');
    engineRef.current?.start();
  }, []);

  const handleGoHome = useCallback(() => {
    engineRef.current?.playClick();
    setResuming(false);
    setModal('none');
    engineRef.current?.goHome();
  }, []);

  const handlePauseToggle = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.playClick();
    if (hud.phase === 'playing') engine.pause();
    else if (hud.phase === 'paused') setResuming(true);
  }, [hud.phase]);

  const handleCountdownComplete = useCallback(() => {
    setResuming(false);
    engineRef.current?.resume();
  }, []);

  const handleMuteToggle = useCallback(() => {
    engineRef.current?.toggleMute();
  }, []);

  const handleOpenSkins = useCallback(() => {
    engineRef.current?.playClick();
    setPreviewSkinId(hud.activeSkin);
    setModal('skins');
  }, [hud.activeSkin]);

  const handleOpenShop = useCallback((initialTab: 'skins' | 'coffee' = 'skins') => {
    engineRef.current?.playClick();
    setShopTab(initialTab);
    setModal('shop');
  }, []);

  const handleOpenDaily = useCallback(() => {
    engineRef.current?.playClick();
    setModal('daily');
  }, []);

  const handleClaimDailyReward = useCallback((coffeeAmount: number) => {
    engineRef.current?.addCoffee(coffeeAmount);
  }, []);

  const handleCloseModal = useCallback(() => {
    engineRef.current?.playClick();
    setModal('none');
  }, []);

  const handleSkinSelect = useCallback((id: SkinId) => {
    engineRef.current?.playClick();
    const ok = engineRef.current?.selectOrBuySkin(id);
    if (ok === false) {
      setCoffeePulse(true);
      window.setTimeout(() => setCoffeePulse(false), 450);
    }
  }, []);

  const stepPreviewSkin = useCallback(
    (delta: number) => {
      engineRef.current?.playClick();
      const idx = RUNNER_SKINS.findIndex((s) => s.id === previewSkinId);
      const safeIdx = idx >= 0 ? idx : 0;
      const nextIdx = (safeIdx + delta + RUNNER_SKINS.length) % RUNNER_SKINS.length;
      const nextId = RUNNER_SKINS[nextIdx].id;
      setPreviewSkinId(nextId);
      stripBtnRefs.current[nextId]?.scrollIntoView({
        behavior: 'smooth',
        inline: 'center',
        block: 'nearest',
      });
    },
    [previewSkinId],
  );

  const previewSkin = RUNNER_SKINS.find((s) => s.id === previewSkinId) ?? RUNNER_SKINS[0];
  const previewOwned = hud.ownedSkins.includes(previewSkin.id);
  const previewActive = hud.activeSkin === previewSkin.id;

  return (
    <div
      dir="rtl"
      className="flex h-[100dvh] w-full items-center justify-center bg-[#070d1f] overflow-hidden select-none"
    >
      {/* Mobile-first phone viewport: full-bleed on phones, centered 9:16 portrait frame on larger screens */}
      <div
        ref={gameAreaRef}
        className={`@container relative h-[100dvh] w-full overflow-hidden bg-[#131f3b] sm:h-[min(100dvh,920px)] sm:w-auto sm:aspect-[423/758] sm:rounded-[34px] sm:shadow-[0_24px_80px_rgba(0,0,0,0.82)] sm:ring-4 sm:ring-slate-800/90 ${
          hud.phase === 'playing' ? 'touch-none overscroll-none' : ''
        }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        {/* Dedicated isolated 3D WebGL canvas container */}
        <div ref={mountRef} className="absolute inset-0 h-full w-full touch-none overscroll-none [&>canvas]:touch-none" />

        {/* Subtle WebGL lost fallback */}
        {hud.webglError && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-slate-900 p-6 text-center text-white">
            <p className="font-display text-xl font-bold">התצוגה התלת-ממדית הופסקה</p>
            <p className="mt-2 text-sm text-slate-300">רעננו את העמוד כדי להמשיך לשחק.</p>
          </div>
        )}

        {/* ACTIVE PLAY HUD — stays softly visible behind the 3-2-1 resume countdown */}
        {(hud.phase === 'playing' || (hud.phase === 'paused' && resuming)) && (
          <>
            <header
              dir="ltr"
              className="pointer-events-none absolute top-0 inset-x-0 z-20 flex items-center justify-between gap-2 px-3.5 pt-3.5"
            >
              {/* Circular Pause Button (left) */}
              <button
                type="button"
                onClick={handlePauseToggle}
                aria-label="השהה משחק"
                className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#1e2438]/78 text-white shadow-lg border border-white/15 backdrop-blur-xs transition-transform active:scale-90 cursor-pointer"
              >
                <Pause className="h-5 w-5 fill-current" />
              </button>

              {/* Center Coffee Pill (subtle bounce + floating "+1" on pickup) */}
              <div className="relative flex items-center justify-center">
                <div
                  key={coffeePopKey}
                  dir="rtl"
                  className={`flex items-center gap-1.5 rounded-full bg-[#1e2438]/78 px-3.5 py-1.5 text-white shadow-lg border border-white/15 backdrop-blur-xs ${
                    coffeePopKey > 0 ? 'animate-coffee-pop' : ''
                  }`}
                >
                  <CoffeeIcon className="h-7 w-6 -my-1 shrink-0" />
                  <span className="font-display text-lg font-extrabold leading-none tabular-nums">
                    {hud.coffees}
                  </span>
                </div>
                {coffeePopKey > 0 && (
                  <span
                    key={`plus-${coffeePopKey}`}
                    className="pointer-events-none absolute top-full left-1/2 mt-0.5 font-display text-sm font-black text-amber-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] animate-float-plus"
                  >
                    +{hud.activeSkin === 'bibi' ? 2 : 1}
                  </span>
                )}
              </div>

              {/* Right Score Pill + one-time "שיא חדש!" badge */}
              <div className="relative flex flex-col items-end">
                <div className="min-w-[74px] rounded-full bg-[#1e2438]/78 px-4 py-1.5 text-center text-white shadow-lg border border-white/15 backdrop-blur-xs">
                  <span className="font-display text-xl font-extrabold leading-none tabular-nums">
                    {hud.score.toLocaleString('he-IL')}
                  </span>
                </div>
                {hud.newRecord && (
                  <div className="pointer-events-none absolute top-full right-0 mt-1.5 flex items-center gap-1 rounded-full border border-amber-200/80 bg-gradient-to-b from-amber-300 to-amber-500 px-2.5 py-0.5 font-display text-[11px] font-black text-slate-950 shadow-md whitespace-nowrap animate-record-badge">
                    <Trophy className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>שיא חדש!</span>
                  </div>
                )}
              </div>
            </header>

            {hud.stumbleActive && (
              <div className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 z-20 rounded-full bg-red-600/92 px-3.5 py-1 text-xs font-bold text-white shadow-md whitespace-nowrap">
                זהירות! השוטר ממש מאחוריך
              </div>
            )}

            {/* Active Power-Up Indicators (Shield has NO timer!) */}
            {(hud.shieldActive || hud.powerUps.length > 0) && (
              <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
                {hud.shieldActive && (
                  <div className="flex items-center gap-1.5 rounded-xl bg-sky-950/88 px-3 py-1.5 text-sky-200 shadow-lg border border-sky-400/50">
                    <Shield className="h-4 w-4 text-sky-300 fill-sky-400/30 shrink-0" aria-hidden="true" />
                    <span className="font-display text-xs font-bold whitespace-nowrap">מגן פעיל</span>
                  </div>
                )}
                {hud.powerUps.map((p) => {
                  const pct = Math.max(0, Math.min(100, (p.remaining / p.duration) * 100));
                  return (
                    <div
                      key={p.type}
                      className="flex items-center gap-2 rounded-xl bg-slate-950/80 px-2.5 py-1.5 text-white shadow-lg border border-white/10"
                    >
                      <Magnet className="h-4 w-4 text-red-400 shrink-0" aria-hidden="true" />
                      <div className="h-2 w-16 overflow-hidden rounded-full bg-white/20">
                        <div
                          className="h-full bg-red-400 transition-[width] duration-100"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {/* HOME SCREEN — razor-sharp high-DPI vector UI floating over the LIVE 3D sunset highway */}
        {hud.phase === 'title' && (
          <div
            className={`pointer-events-none absolute inset-0 z-20 flex flex-col justify-between px-5 pt-4 pb-6 ${
              modal === 'none'
                ? 'bg-gradient-to-b from-[#131d3d]/62 via-transparent to-[#0f172a]/52'
                : ''
            }`}
          >
            {modal === 'none' && (
              <>
                {/* Top header: Mute circle (left in LTR -> left side) + crisp giant title */}
                <div className="flex flex-col items-center">
                  <div className="flex w-full items-center justify-between gap-2" dir="ltr">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <button
                        type="button"
                        onClick={handleMuteToggle}
                        aria-label={hud.muted ? 'הפעל צליל' : 'השתק צליל'}
                        className="pointer-events-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#24324d]/78 text-white border border-white/30 backdrop-blur-xs shadow-lg transition-transform active:scale-90 hover:brightness-110 cursor-pointer"
                      >
                        {hud.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          void signOut(auth);
                        }}
                        aria-label="התנתק"
                        title={user.displayName || user.email || 'התנתק'}
                        className="pointer-events-auto flex h-9 min-w-0 items-center gap-1.5 rounded-full bg-[#24324d]/78 px-2.5 text-white border border-white/25 backdrop-blur-xs shadow-lg transition-transform active:scale-90 hover:brightness-110 cursor-pointer"
                      >
                        <LogOut className="h-3.5 w-3.5 text-slate-200 shrink-0" />
                        <span className="max-w-[54px] sm:max-w-[78px] truncate font-display text-xs font-bold text-slate-100">
                          {user.displayName || 'יציאה'}
                        </span>
                      </button>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <PWAInstallButton />
                      <div
                        dir="rtl"
                        className="relative flex h-9 items-center gap-2 overflow-hidden rounded-full border border-[#d6bf72]/70 bg-gradient-to-b from-[#1f2c44]/95 to-[#121c2e]/95 pl-3.5 pr-2.5 shadow-[0_4px_12px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.16)] whitespace-nowrap"
                      >
                        {/* Glossy top sheen matching mockup */}
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 h-[48%] rounded-b-[100%] bg-gradient-to-b from-white/14 to-white/[0.03]"
                        />

                        {/* Illustrated steaming takeout coffee cup with bean emblem */}
                        <svg
                          viewBox="0 0 40 44"
                          className="relative z-10 h-7 w-auto shrink-0"
                          aria-hidden="true"
                        >
                          <defs>
                            <radialGradient id="home-cup-glow" cx="50%" cy="54%" r="48%">
                              <stop offset="0%" stopColor="#ffd770" stopOpacity="0.48" />
                              <stop offset="100%" stopColor="#ffd770" stopOpacity="0" />
                            </radialGradient>
                          </defs>
                          {/* Soft warm halo */}
                          <circle cx="20" cy="24" r="18" fill="url(#home-cup-glow)" />
                          {/* Three wavy golden steam wisps */}
                          <path
                            d="M 14.5 11.5 C 13.5 9.5 16 8.3 14.7 6"
                            fill="none"
                            stroke="#f6e38c"
                            strokeWidth="1.65"
                            strokeLinecap="round"
                          />
                          <path
                            d="M 20 10.8 C 19 8.8 21.5 7.4 20.2 5"
                            fill="none"
                            stroke="#f6e38c"
                            strokeWidth="1.65"
                            strokeLinecap="round"
                          />
                          <path
                            d="M 25.5 11.5 C 24.5 9.5 27 8.3 25.7 6"
                            fill="none"
                            stroke="#f6e38c"
                            strokeWidth="1.65"
                            strokeLinecap="round"
                          />
                          {/* Soft contact shadow under cup */}
                          <ellipse cx="20" cy="39.2" rx="9" ry="1.9" fill="#060a14" opacity="0.58" />
                          {/* Cream tapered paper cup body */}
                          <path d="M 11.5 19 L 28.5 19 L 26.2 38.2 L 13.8 38.2 Z" fill="#faf4e8" />
                          {/* Right-side body shading */}
                          <path d="M 22.8 19 L 28.5 19 L 26.2 38.2 L 22 38.2 Z" fill="#dfd2be" />
                          {/* Top shadow band under lid rim */}
                          <path d="M 11.5 19 L 28.5 19 L 28.1 21.4 L 11.9 21.4 Z" fill="#c7b69d" opacity="0.55" />
                          {/* Kraft cardboard sleeve */}
                          <path d="M 12.1 23.6 L 27.9 23.6 L 26.9 33.4 L 13.1 33.4 Z" fill="#b48152" />
                          <path d="M 22.5 23.6 L 27.9 23.6 L 26.9 33.4 L 21.8 33.4 Z" fill="#92633a" />
                          {/* Tiny sleeve top/bottom highlight lines */}
                          <path d="M 12.1 23.8 L 27.9 23.8" stroke="#d9b086" strokeWidth="0.6" opacity="0.6" />
                          <path d="M 13.1 33.2 L 26.9 33.2" stroke="#6b4423" strokeWidth="0.6" opacity="0.6" />
                          {/* Coffee bean emblem on sleeve */}
                          <ellipse cx="20" cy="28.5" rx="2.7" ry="3.5" fill="#5e3619" />
                          <path
                            d="M 20.3 25.4 C 19.1 27.2 21.1 29.4 19.7 31.6"
                            fill="none"
                            stroke="#c99666"
                            strokeWidth="0.9"
                            strokeLinecap="round"
                          />
                          {/* White lid dome */}
                          <path d="M 11.5 16.5 L 12.7 13.2 L 27.3 13.2 L 28.5 16.5 Z" fill="#ffffff" />
                          <path d="M 23.2 13.2 L 27.3 13.2 L 28.5 16.5 L 23.2 16.5 Z" fill="#e5dfd6" />
                          {/* Sip hole on right side of lid */}
                          <ellipse cx="24.2" cy="14.7" rx="1.6" ry="0.9" fill="#6b4a33" />
                          {/* Flat lid rim overhang */}
                          <rect x="9.5" y="16.3" width="21" height="2.8" rx="1.4" fill="#ffffff" />
                          <path d="M 9.6 18.2 C 13 19.2 27 19.2 30.4 18.2" fill="none" stroke="#c4bab0" strokeWidth="0.9" />
                        </svg>

                        <span className="relative z-10 font-display text-[15px] font-black leading-none tracking-tight tabular-nums text-[#fce47c] drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
                          {hud.totalCoffees.toLocaleString('he-IL')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <h1
                    className="mt-6 font-display text-[52px] sm:text-[62px] font-black leading-none tracking-tight text-white text-center"
                    style={{
                      WebkitTextStroke: '7px #162344',
                      paintOrder: 'stroke fill',
                      filter: 'drop-shadow(0 6px 14px rgba(10, 14, 28, 0.65))',
                    }}
                  >
                    ריצת איילון
                  </h1>
                </div>

                {/* Bottom action stack — exact glossy layout & order from user mockup */}
                <div className="pointer-events-auto mx-auto flex w-full max-w-[272px] flex-col items-center gap-2.5 pb-1">
                  <button
                    type="button"
                    onClick={handleOpenSkins}
                    className="flex h-[46px] w-[172px] items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#9485ff] via-[#6e5ef2] to-[#4f40c7] text-white font-display text-[17px] font-extrabold shadow-[inset_0_2.5px_0_rgba(255,255,255,0.48),inset_0_-2px_0_rgba(40,26,120,0.4),0_4px_0_#312591,0_8px_18px_rgba(0,0,0,0.42)] border border-[#b9aeff]/70 transition-transform active:scale-[0.96] active:translate-y-0.5 active:brightness-95 hover:brightness-108 cursor-pointer whitespace-nowrap"
                  >
                    <Shirt className="h-[18px] w-[18px] shrink-0" strokeWidth={2.4} />
                    <span>סקינים</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenShop('skins')}
                    className="flex h-[46px] w-[172px] items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#55beff] via-[#1c92f4] to-[#0867d2] text-white font-display text-[17px] font-extrabold shadow-[inset_0_2.5px_0_rgba(255,255,255,0.5),inset_0_-2px_0_rgba(5,58,130,0.4),0_4px_0_#064491,0_8px_18px_rgba(0,0,0,0.42)] border border-[#88dbff]/70 transition-transform active:scale-[0.96] active:translate-y-0.5 active:brightness-95 hover:brightness-108 cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingBag className="h-[18px] w-[18px] shrink-0" strokeWidth={2.4} />
                    <span>חנות</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleOpenDaily}
                    className="flex h-[46px] w-[172px] items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#39d4a0] via-[#0fb37e] to-[#05825b] text-white font-display text-[17px] font-extrabold shadow-[inset_0_2.5px_0_rgba(255,255,255,0.48),inset_0_-2px_0_rgba(3,78,54,0.42),0_4px_0_#04573e,0_8px_18px_rgba(0,0,0,0.42)] border border-[#7cf0c8]/65 transition-transform active:scale-[0.96] active:translate-y-0.5 active:brightness-95 hover:brightness-108 cursor-pointer whitespace-nowrap"
                  >
                    <Gift className="h-[18px] w-[18px] shrink-0" strokeWidth={2.4} />
                    <span>פרס יומי</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleStart}
                    className="mt-1 flex h-[74px] w-full items-center justify-center rounded-full bg-gradient-to-b from-[#ffe95f] via-[#ffbf1a] to-[#ff9800] text-[#111827] font-display text-[40px] font-black tracking-tight shadow-[inset_0_4px_0_rgba(255,255,255,0.68),inset_0_-3px_0_rgba(196,102,0,0.35),0_6px_0_#c96a00,0_14px_26px_rgba(0,0,0,0.48)] border-2 border-[#fff4a8]/90 transition-transform active:scale-[0.96] active:translate-y-1 active:shadow-[inset_0_3px_0_rgba(255,255,255,0.45),0_2px_0_#c96a00] hover:brightness-105 cursor-pointer whitespace-nowrap"
                  >
                    <span className="drop-shadow-[0_1px_0_rgba(255,255,255,0.5)]">שחק</span>
                  </button>

                  <div className="mt-1 flex items-center justify-center gap-1.5 rounded-full bg-[#1e2638]/82 px-5 py-1.5 text-white border border-white/25 backdrop-blur-xs shadow-md font-display text-sm font-bold tabular-nums whitespace-nowrap">
                    <Crown className="h-4 w-4 text-slate-100 fill-slate-100/20 shrink-0" aria-hidden="true" />
                    <span>שיא: {hud.bestScore.toLocaleString('he-IL')}</span>
                  </div>
                </div>
              </>
            )}

            {/* SKINS MODAL — transparent live 3D showcase over the real sunset highway */}
            {modal === 'skins' && (
              <div className="pointer-events-auto absolute inset-0 z-30 flex flex-col justify-between px-4 pt-4 pb-5 text-white">
                {/* Soft top & bottom gradient scrims so the LIVE 3D character & sunset highway stay crystal-clear in the center */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[18%] bg-gradient-to-b from-[#0d1629]/72 to-transparent" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[44%] bg-gradient-to-t from-[#0d1629]/92 via-[#131d36]/78 to-transparent" />

                {/* Header: × close (right), glowing purple-outlined סקינים (center), shirt X/8 pill (left) */}
                <div className="relative z-10 flex items-center justify-between px-1">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    aria-label="סגור"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-[#364463]/82 text-white shadow-md backdrop-blur-xs transition-transform hover:brightness-110 active:scale-[0.96] cursor-pointer"
                  >
                    <X className="h-5 w-5 stroke-[2.6]" />
                  </button>

                  <h2
                    className="font-display text-[32px] font-black leading-none tracking-tight text-white"
                    style={{
                      WebkitTextStroke: '4px #6b5be6',
                      paintOrder: 'stroke fill',
                      filter: 'drop-shadow(0 3px 10px rgba(107, 91, 230, 0.7))',
                    }}
                  >
                    סקינים
                  </h2>

                  <div
                    dir="ltr"
                    className="flex min-w-[70px] items-center justify-center gap-1.5 rounded-full border border-white/25 bg-[#192235]/85 px-3 py-1.5 text-white shadow-md backdrop-blur-xs"
                  >
                    <Shirt className="h-4 w-4 shrink-0 text-slate-100 fill-slate-100/20" />
                    <span className="font-display text-sm font-black leading-none tabular-nums">
                      {hud.ownedSkins.length}/{RUNNER_SKINS.length}
                    </span>
                  </div>
                </div>

                {/* Middle open stage — real live 3D character shines straight through with left/right arrows */}
                <div className="relative z-10 flex flex-1 items-center justify-between px-0.5">
                  <button
                    type="button"
                    onClick={() => stepPreviewSkin(-1)}
                    aria-label="דמות קודמת"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-[#25314b]/75 text-white shadow-lg backdrop-blur-xs transition-transform hover:brightness-115 active:scale-90 cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5 stroke-[2.6]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => stepPreviewSkin(1)}
                    aria-label="דמות הבאה"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/30 bg-[#25314b]/75 text-white shadow-lg backdrop-blur-xs transition-transform hover:brightness-115 active:scale-90 cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5 stroke-[2.6]" />
                  </button>
                </div>

                {/* Bottom controls stack */}
                <div className="relative z-10 flex flex-col items-center">
                  {/* Selected Character Name & Glossy Status / Action Button */}
                  <h3 className="font-display text-[30px] font-black leading-none text-white drop-shadow-[0_3px_8px_rgba(0,0,0,0.85)]">
                    {!previewOwned && previewSkin.secret ? 'סודי' : previewSkin.name}
                  </h3>

                  <button
                    type="button"
                    disabled={!previewOwned && Boolean(previewSkin.secret)}
                    onClick={() => {
                      if (previewOwned) handleSkinSelect(previewSkin.id);
                      else if (!previewSkin.secret) handleOpenShop('skins');
                    }}
                    className={`mt-2.5 flex h-11 min-w-[162px] items-center justify-center gap-2 rounded-full px-6 font-display text-[17px] font-black leading-none transition-transform whitespace-nowrap ${
                      previewActive
                        ? 'border border-[#b8ffc0]/85 bg-gradient-to-b from-[#66ff7a] via-[#2fe34e] to-[#18b634] text-[#072c0f] shadow-[inset_0_2px_0_rgba(255,255,255,0.68),0_4px_0_#0f8224,0_8px_18px_rgba(34,197,94,0.38)] active:translate-y-0.5 hover:brightness-105 cursor-pointer'
                        : previewOwned
                          ? 'border border-[#96dbff]/80 bg-gradient-to-b from-[#55beff] via-[#1c92f4] to-[#0867d2] text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.55),0_4px_0_#064491,0_8px_18px_rgba(14,165,233,0.35)] active:translate-y-0.5 hover:brightness-105 cursor-pointer'
                          : previewSkin.secret
                            ? 'border border-white/25 bg-gradient-to-b from-[#161a24] to-[#080a0f] text-white/95 shadow-[0_4px_0_#030406,0_8px_18px_rgba(0,0,0,0.52)] cursor-default'
                            : 'border border-slate-300/45 bg-gradient-to-b from-[#7a8494] via-[#606a7a] to-[#4a5464] text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.28),0_4px_0_#323a46,0_8px_18px_rgba(0,0,0,0.42)] active:translate-y-0.5 hover:brightness-105 cursor-pointer'
                    }`}
                  >
                    {previewActive ? (
                      <>
                        <Check className="h-5 w-5 stroke-[3.5] shrink-0" />
                        <span>בשימוש</span>
                      </>
                    ) : previewOwned ? (
                      <span>בחר</span>
                    ) : previewSkin.secret ? (
                      <>
                        <Lock className="h-4 w-4 stroke-[2.5] text-white/85 shrink-0" />
                        <span className="text-[15px]">סודי</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-[18px] w-[18px] stroke-[2.5] fill-white/15 shrink-0" />
                        <span>נעול</span>
                      </>
                    )}
                  </button>

                  {/* Bottom horizontal 4-card scrollable skin selector strip */}
                  <div className="mt-4 flex w-full max-w-[366px] gap-2 overflow-x-auto pb-1.5 pt-1 px-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {RUNNER_SKINS.map((skin) => {
                      const owned = hud.ownedSkins.includes(skin.id);
                      const selected = previewSkin.id === skin.id;
                      const isSecretLocked = Boolean(skin.secret) && !owned;
                      return (
                        <button
                          key={skin.id}
                          ref={(el) => {
                            stripBtnRefs.current[skin.id] = el;
                          }}
                          type="button"
                          onClick={() => setPreviewSkinId(skin.id)}
                          className={`relative flex w-[78px] shrink-0 flex-col items-center gap-1 rounded-[14px] p-1.5 backdrop-blur-sm transition-all cursor-pointer ${
                            selected
                              ? owned
                                ? 'border-2 border-[#b9a6ff] bg-[#2a3356]/85 shadow-[0_0_16px_rgba(148,125,255,0.68),inset_0_0_12px_rgba(167,139,250,0.22)]'
                                : isSecretLocked
                                  ? 'border-2 border-white/60 bg-[#0b0e16]/95 shadow-[0_0_14px_rgba(255,255,255,0.24)]'
                                  : 'border-2 border-[#ffd447] bg-[#2d3247]/88 shadow-[0_0_16px_rgba(255,212,71,0.65),0_0_6px_rgba(148,125,255,0.45),inset_0_0_10px_rgba(255,212,71,0.16)]'
                              : isSecretLocked
                                ? 'border border-white/18 bg-[#0b0e16]/88 hover:border-white/35'
                                : 'border border-slate-300/22 bg-[#192236]/74 hover:border-slate-200/40'
                          }`}
                        >
                          <div className="relative w-full">
                            <CharacterPortrait
                              skin={skin}
                              src={skinPortraits[skin.id]}
                              locked={!owned && !selected}
                              secretLocked={isSecretLocked}
                            />
                            {!owned && (
                              <span className="absolute bottom-0.5 left-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-white/25 bg-[#121929]/90 text-slate-200 shadow">
                                <Lock className="h-3 w-3" />
                              </span>
                            )}
                          </div>
                          <span className="w-full truncate text-center font-display text-[11px] font-bold leading-tight text-white/95">
                            {isSecretLocked ? 'סודי' : skin.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Bottom glossy purple "לחנות" button */}
                  <button
                    type="button"
                    onClick={() => handleOpenShop('skins')}
                    className="mt-2.5 flex h-11 min-w-[144px] items-center justify-center gap-2 rounded-2xl border border-[#b4a9ff]/65 bg-gradient-to-b from-[#9485ff] via-[#6e5ef2] to-[#4f40c7] px-6 font-display text-base font-extrabold text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.48),0_4px_0_#312591,0_8px_18px_rgba(0,0,0,0.38)] transition-transform hover:brightness-108 active:scale-[0.96] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
                  >
                    <ShoppingBag className="h-4 w-4 shrink-0" />
                    <span>לחנות</span>
                  </button>
                </div>
              </div>
            )}

            {/* SHOP VIEW — unified Coffee & Skins tabs matching the user's mockup */}
            {modal === 'shop' && (
              <CoffeeShopTab
                coffeeBalance={hud.totalCoffees}
                activeTab={shopTab}
                onTabChange={(tab) => {
                  engineRef.current?.playClick();
                  setShopTab(tab);
                }}
                onBack={handleCloseModal}
                coffeePulse={coffeePulse}
                skinsContent={
                  <div className="grid grid-cols-2 gap-3 pb-2">
                    {RUNNER_SKINS.map((skin) => {
                      const owned = hud.ownedSkins.includes(skin.id);
                      const active = hud.activeSkin === skin.id;
                      const isSecretLocked = Boolean(skin.secret) && !owned;
                      return (
                        <div
                          key={skin.id}
                          className="flex flex-col items-center justify-between gap-2 rounded-[18px] border border-slate-200/20 bg-gradient-to-b from-[#132238]/95 to-[#0d1a2c]/95 px-2.5 pt-2.5 pb-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_8px_18px_rgba(0,0,0,0.32)]"
                        >
                          <div className="flex flex-col items-center gap-0.5">
                            <span className="font-display text-[17px] font-extrabold leading-tight text-white text-center drop-shadow-[0_2px_3px_rgba(0,0,0,0.65)] whitespace-nowrap">
                              {isSecretLocked ? 'סודי' : skin.name}
                            </span>
                            {skin.secret && owned && (
                              <span className="rounded-full bg-amber-400/20 px-2 py-0.5 font-display text-[10px] font-extrabold text-amber-300 border border-amber-300/35">
                                ×2 קפה
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            disabled={isSecretLocked}
                            onClick={() => handleSkinSelect(skin.id)}
                            className={`w-full transition-transform ${
                              isSecretLocked ? 'cursor-default' : 'cursor-pointer active:scale-97'
                            }`}
                          >
                            <CharacterPortrait
                              skin={skin}
                              src={skinPortraits[skin.id]}
                              locked={isSecretLocked}
                              secretLocked={isSecretLocked}
                            />
                          </button>

                          <button
                            type="button"
                            disabled={isSecretLocked}
                            onClick={() => handleSkinSelect(skin.id)}
                            className={`flex h-9 w-full items-center justify-center gap-1.5 rounded-full font-display text-[15px] font-black leading-none transition-transform whitespace-nowrap ${
                              active
                                ? 'border border-[#b8ffc0]/85 bg-gradient-to-b from-[#66ff7a] via-[#2fe34e] to-[#18b634] text-[#072c0f] shadow-[inset_0_2px_0_rgba(255,255,255,0.65),0_3px_0_#0f8224] active:translate-y-0.5 hover:brightness-105 cursor-pointer'
                                : owned
                                  ? 'border border-[#96dbff]/80 bg-gradient-to-b from-[#55beff] via-[#1c92f4] to-[#0867d2] text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.55),0_3px_0_#064491] active:translate-y-0.5 hover:brightness-105 cursor-pointer'
                                  : isSecretLocked
                                    ? 'border border-white/22 bg-[#080a10] text-white/90 cursor-default'
                                    : 'border border-[#fff5a8]/90 bg-gradient-to-b from-[#fff16a] via-[#ffd026] to-[#f4a100] text-[#1c1203] shadow-[inset_0_2px_0_rgba(255,255,255,0.72),0_3px_0_#b57100] active:translate-y-0.5 hover:brightness-105 cursor-pointer'
                            }`}
                          >
                            {active ? (
                              <>
                                <Check className="h-4 w-4 stroke-[3.5] shrink-0" />
                                <span>בשימוש</span>
                              </>
                            ) : owned ? (
                              <span>בחר</span>
                            ) : isSecretLocked ? (
                              <>
                                <Lock className="h-3.5 w-3.5 text-white/85 shrink-0" />
                                <span className="text-[12px]">סודי</span>
                              </>
                            ) : (
                              <>
                                <CoffeeCupIcon className="h-[18px] w-[15px] shrink-0" />
                                <span className="tabular-nums">
                                  {skin.cost.toLocaleString('he-IL')}
                                </span>
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                }
              />
            )}

            {/* DAILY REWARDS SCREEN */}
            {modal === 'daily' && (
              <DailyRewardsScreen
                coffeeBalance={hud.totalCoffees}
                onBack={handleCloseModal}
                onClaimCoffee={handleClaimDailyReward}
              />
            )}
          </div>
        )}

        {/* PAUSE OVERLAY — translucent frosted card over the exact frozen 3D moment */}
        {hud.phase === 'paused' && !resuming && (
          <div className="absolute inset-0 z-30 flex flex-col items-center justify-center px-5 pt-5 pb-6">
            {/* Soft top header tint + crisp title above card */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[18%] bg-gradient-to-b from-[#1a2240]/58 to-transparent" />
            <h2 className="relative z-10 mb-5 font-display text-[26px] font-black leading-none tracking-tight text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.65)]">
              ריצת איילון
            </h2>

            {/* Outer police-siren gradient border frame (blue left -> subtle pink/red right) */}
            <div
              className="relative z-10 w-full max-w-[300px] rounded-[26px] p-[1.5px] shadow-[0_22px_56px_rgba(0,0,0,0.58),0_0_24px_rgba(59,130,246,0.2),0_0_24px_rgba(239,68,68,0.16)]"
              style={{
                background:
                  'linear-gradient(120deg, rgba(96,165,250,0.88) 0%, rgba(148,163,184,0.34) 42%, rgba(248,113,113,0.72) 78%, rgba(71,85,105,0.42) 100%)',
              }}
            >
              <div className="flex flex-col items-center rounded-[24.5px] bg-[#161f33]/58 px-5 pt-7 pb-6 text-center text-white backdrop-blur-md">
                {/* Circular Pause Icon */}
                <div className="flex h-[58px] w-[58px] items-center justify-center rounded-full border-2 border-white/28 bg-[#1c253b]/80 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_6px_18px_rgba(0,0,0,0.35)]">
                  <Pause className="h-7 w-7 fill-current text-white" strokeWidth={1.6} />
                </div>

                {/* Title */}
                <h3 className="mt-3.5 font-display text-[38px] font-black leading-none tracking-tight text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.5)]">
                  השהיה
                </h3>

                {/* Glossy Action Buttons */}
                <div className="mt-6 flex w-full flex-col gap-3">
                  <button
                    type="button"
                    onClick={handlePauseToggle}
                    className="flex h-[52px] w-full items-center justify-center rounded-2xl border border-[#fff2a6]/75 bg-gradient-to-b from-[#ffe24f] via-[#ffbe14] to-[#ff9e00] font-display text-[21px] font-black text-[#111827] shadow-[inset_0_2px_0_rgba(255,255,255,0.6),0_4px_0_#c97200,0_10px_22px_rgba(255,184,20,0.28)] transition-transform hover:brightness-105 active:scale-[0.96] active:translate-y-0.5 cursor-pointer"
                  >
                    המשך
                  </button>
                  <button
                    type="button"
                    onClick={handleStart}
                    className="flex h-[48px] w-full items-center justify-center rounded-2xl border border-[#96ceff]/58 bg-gradient-to-b from-[#55b4ff] via-[#2b7cf6] to-[#1d5bd8] font-display text-[19px] font-extrabold text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.44),0_4px_0_#1440a3,0_8px_18px_rgba(37,99,235,0.28)] transition-transform hover:brightness-106 active:scale-[0.96] active:translate-y-0.5 cursor-pointer"
                  >
                    התחל מחדש
                  </button>
                  <button
                    type="button"
                    onClick={handleGoHome}
                    className="flex h-[46px] w-full items-center justify-center rounded-2xl border border-white/18 bg-gradient-to-b from-[#4a5c7d]/92 to-[#34435e]/92 font-display text-[18px] font-extrabold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_4px_12px_rgba(0,0,0,0.28)] transition-transform hover:brightness-108 active:scale-[0.96] active:translate-y-0.5 cursor-pointer"
                  >
                    תפריט ראשי
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3-2-1 RESUME COUNTDOWN OVERLAY — glowing golden circle over frozen 3D highway */}
        <ResumeCountdown
          isActive={hud.phase === 'paused' && resuming}
          isMuted={hud.muted}
          onComplete={handleCountdownComplete}
        />

        {/* SECRET BIBI 1,000,000 SCORE MILESTONE OVERLAY */}
        <BibiEventOverlay
          visible={hud.bibiEventActive}
          onSkip={() => engineRef.current?.skipBibiEvent()}
        />

        {/* GAME OVER OVERLAY — frosted glass "נתפסת!" card with per-skin arrest illustration & score/coffee stats */}
        <GameOverScreen
          isOpen={hud.phase === 'gameover'}
          score={hud.score}
          coffeeEarned={hud.coffees}
          selectedSkin={hud.activeSkin}
          onRestart={handleStart}
          onMainMenu={handleGoHome}
        />
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [showLoading, setShowLoading] = useState(true);

  const handleLoadingFinished = useCallback(() => {
    setShowLoading(false);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  let content: React.ReactNode;
  if (!authReady) {
    content = (
      <div
        dir="rtl"
        className="flex h-[100dvh] w-full items-center justify-center bg-[#131f3b] text-white"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-sky-400/30 border-t-sky-400" />
          <span className="font-display text-sm font-bold text-slate-200">טוען...</span>
        </div>
      </div>
    );
  } else if (!user) {
    content = <AuthScreen onAuthSuccess={setUser} />;
  } else {
    content = <AuthenticatedGame user={user} />;
  }

  return (
    <>
      {content}
      {showLoading && <LoadingScreen onFinished={handleLoadingFinished} />}
    </>
  );
}
