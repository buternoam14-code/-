import React, { useEffect, useRef, useState } from 'react';

interface ResumeCountdownProps {
  isActive: boolean;
  isMuted?: boolean;
  onComplete: () => void;
}

export const ResumeCountdown: React.FC<ResumeCountdownProps> = ({
  isActive,
  isMuted = false,
  onComplete,
}) => {
  const [count, setCount] = useState<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!isActive) {
      setCount(null);
      return;
    }

    let audioCtx: AudioContext | null = null;
    const playBeep = (frequency: number) => {
      if (isMuted) return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        if (!audioCtx) audioCtx = new AudioCtx();
        if (audioCtx.state === 'suspended') {
          audioCtx.resume().catch(() => {});
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = frequency;
        gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.16);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.16);
      } catch {
        // Ignore audio errors in restricted browsers
      }
    };

    setCount(3);
    playBeep(520);

    const t2 = window.setTimeout(() => {
      setCount(2);
      playBeep(520);
    }, 850);

    const t1 = window.setTimeout(() => {
      setCount(1);
      playBeep(660);
    }, 1700);

    const done = window.setTimeout(() => {
      playBeep(880);
      setCount(null);
      onCompleteRef.current();
    }, 2550);

    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t1);
      window.clearTimeout(done);
      if (audioCtx) {
        audioCtx.close().catch(() => {});
        audioCtx = null;
      }
    };
  }, [isActive, isMuted]);

  if (!isActive || count === null) return null;

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-slate-950/32 select-none touch-none"
      dir="rtl"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div
        key={count}
        className="flex h-40 w-40 items-center justify-center rounded-full border-[6px] border-[#fbbf24] bg-[#0f172a]/58 shadow-[0_0_38px_rgba(251,191,36,0.68),inset_0_0_24px_rgba(251,191,36,0.22)] animate-ping-once"
      >
        <span className="font-display text-[88px] font-black leading-none text-[#fbbf24] drop-shadow-[0_6px_12px_rgba(0,0,0,0.65)]">
          {count}
        </span>
      </div>
    </div>
  );
};
