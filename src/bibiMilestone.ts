export const BIBI_SCORE_THRESHOLD = 1_000_000;
export const BIBI_SKIN_ID = 'bibi' as const;

const UNLOCK_STORAGE_KEY = 'ayalon_bibi_unlocked_v1';

export const BIBI_SKIN_CONFIG = {
  id: BIBI_SKIN_ID,
  name: 'ביבי',
  price: 0, // Secret skin — unlocked only at 1,000,000 score
  secret: true,
  coffeeMultiplier: 2,
  unstoppable: true,
  colors: {
    suit: '#1E293B',
    shirt: '#FFFFFF',
    tie: '#2563EB',
    hair: '#CBD5E1',
    signBg: '#1D4ED8',
    signText: '#FFFFFF',
  },
} as const;

/** Returns how many coffee units each collected cup is worth for the active skin */
export function getCoffeeValue(selectedSkin: string): number {
  return selectedSkin === BIBI_SKIN_ID ? BIBI_SKIN_CONFIG.coffeeMultiplier : 1;
}

/** Returns true if the active skin is immune to obstacles and arrest */
export function isUnstoppableSkin(selectedSkin: string): boolean {
  return selectedSkin === BIBI_SKIN_ID;
}

export function isBibiSkinUnlocked(): boolean {
  try {
    return window.localStorage.getItem(UNLOCK_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function unlockBibiSkin(): void {
  try {
    window.localStorage.setItem(UNLOCK_STORAGE_KEY, 'true');
  } catch {
    // Ignore storage failures (e.g. strict private browsing)
  }
}

/**
 * Tracks the 1,000,000-score milestone per run so the celebration triggers once
 * per run and unlocks the secret Bibi skin permanently.
 */
export class BibiMilestoneController {
  private triggeredInRun = false;
  private active = false;
  private timer = 0;
  private readonly duration: number;

  constructor(durationSeconds = 3.5) {
    this.duration = durationSeconds;
  }

  public resetRun(): void {
    this.triggeredInRun = false;
    this.active = false;
    this.timer = 0;
  }

  public isActive(): boolean {
    return this.active;
  }

  public skip(): boolean {
    if (!this.active) return false;
    this.active = false;
    this.timer = 0;
    return true;
  }

  public update(
    dt: number,
    score: number,
    onUnlock?: () => void,
  ): 'start' | 'end' | null {
    if (!this.triggeredInRun && score >= BIBI_SCORE_THRESHOLD) {
      this.triggeredInRun = true;
      this.active = true;
      this.timer = this.duration;
      if (!isBibiSkinUnlocked()) {
        unlockBibiSkin();
      }
      onUnlock?.();
      return 'start';
    }

    if (this.active) {
      this.timer -= dt;
      if (this.timer <= 0) {
        this.active = false;
        this.timer = 0;
        return 'end';
      }
    }

    return null;
  }
}
