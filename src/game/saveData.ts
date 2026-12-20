import {
  RUNNER_SKINS,
  SkinId,
  STORAGE_BEST_KEY,
  STORAGE_COFFEE_KEY,
  STORAGE_MAGNET_LEVEL_KEY,
  STORAGE_MUTED_KEY,
  STORAGE_OWNED_SKINS_KEY,
  STORAGE_SKIN_KEY,
  STORAGE_STARTER_MAGNETS_KEY,
  STORAGE_STARTER_SHIELDS_KEY,
} from './types';
import { BIBI_SKIN_ID, isBibiSkinUnlocked } from '../bibiMilestone';

const STORAGE_KEY = 'ayalon_run_save_v1';
const DEFAULT_SKIN: SkinId = 'classic';
const VALID_SKIN_IDS = new Set<string>(RUNNER_SKINS.map((s) => s.id));

export interface GameSaveData {
  highScore: number;
  coffee: number;
  unlockedSkins: SkinId[];
  selectedSkin: SkinId;
  isMuted: boolean;
  starterShields: number;
  starterMagnets: number;
  magnetLevel: number;
}

const DEFAULT_SAVE: GameSaveData = {
  highScore: 0,
  coffee: 0,
  unlockedSkins: [DEFAULT_SKIN],
  selectedSkin: DEFAULT_SKIN,
  isMuted: false,
  starterShields: 0,
  starterMagnets: 0,
  magnetLevel: 0,
};

function safeNum(value: unknown, fallback = 0): number {
  const num = typeof value === 'number' ? value : typeof value === 'string' ? Number(value) : NaN;
  return Number.isFinite(num) && num >= 0 ? Math.floor(num) : fallback;
}

function sanitizeSkins(raw: unknown): SkinId[] {
  const valid = Array.isArray(raw)
    ? raw.filter((id): id is SkinId => typeof id === 'string' && VALID_SKIN_IDS.has(id))
    : [];
  const merged = new Set<SkinId>([DEFAULT_SKIN, ...valid]);
  if (isBibiSkinUnlocked()) merged.add(BIBI_SKIN_ID);
  return Array.from(merged);
}

/** One-time automatic migration from earlier per-key localStorage entries so no player progress is lost */
function tryMigrateLegacySave(): GameSaveData | null {
  try {
    const rawBest = window.localStorage.getItem(STORAGE_BEST_KEY);
    const rawCoffee = window.localStorage.getItem(STORAGE_COFFEE_KEY);
    const rawOwned = window.localStorage.getItem(STORAGE_OWNED_SKINS_KEY);
    const rawSkin = window.localStorage.getItem(STORAGE_SKIN_KEY);
    const rawMuted = window.localStorage.getItem(STORAGE_MUTED_KEY);
    const rawShields = window.localStorage.getItem(STORAGE_STARTER_SHIELDS_KEY);
    const rawMagnets = window.localStorage.getItem(STORAGE_STARTER_MAGNETS_KEY);
    const rawMagLvl = window.localStorage.getItem(STORAGE_MAGNET_LEVEL_KEY);

    if (
      rawBest === null &&
      rawCoffee === null &&
      rawOwned === null &&
      rawSkin === null &&
      rawMuted === null &&
      rawShields === null &&
      rawMagnets === null &&
      rawMagLvl === null
    ) {
      return null;
    }

    let parsedOwned: unknown = [];
    if (rawOwned) {
      try {
        parsedOwned = JSON.parse(rawOwned);
      } catch {
        parsedOwned = [];
      }
    }
    const unlockedSkins = sanitizeSkins(parsedOwned);
    const selectedSkin =
      rawSkin && VALID_SKIN_IDS.has(rawSkin) && unlockedSkins.includes(rawSkin as SkinId)
        ? (rawSkin as SkinId)
        : DEFAULT_SKIN;

    const migrated: GameSaveData = {
      highScore: safeNum(rawBest, 0),
      coffee: safeNum(rawCoffee, 0),
      unlockedSkins,
      selectedSkin,
      isMuted: rawMuted === '1',
      starterShields: safeNum(rawShields, 0),
      starterMagnets: safeNum(rawMagnets, 0),
      magnetLevel: Math.min(3, safeNum(rawMagLvl, 0)),
    };
    saveGameData(migrated);
    return migrated;
  } catch {
    return null;
  }
}

/** טעינת השמירה עם הגנה מנתונים פגומים או מצב גלישה פרטית */
export function loadGameData(): GameSaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const migrated = tryMigrateLegacySave();
      if (migrated) return migrated;
      return {
        ...DEFAULT_SAVE,
        unlockedSkins: isBibiSkinUnlocked() ? [DEFAULT_SKIN, BIBI_SKIN_ID] : [DEFAULT_SKIN],
      };
    }
    const parsed = JSON.parse(raw) as Partial<GameSaveData>;
    const unlockedSkins = sanitizeSkins(parsed.unlockedSkins);
    const selectedSkin =
      parsed.selectedSkin &&
      VALID_SKIN_IDS.has(parsed.selectedSkin) &&
      unlockedSkins.includes(parsed.selectedSkin)
        ? parsed.selectedSkin
        : DEFAULT_SKIN;

    return {
      highScore: safeNum(parsed.highScore, 0),
      coffee: safeNum(parsed.coffee, 0),
      unlockedSkins,
      selectedSkin,
      isMuted: Boolean(parsed.isMuted),
      starterShields: safeNum(parsed.starterShields, 0),
      starterMagnets: safeNum(parsed.starterMagnets, 0),
      magnetLevel: Math.min(3, safeNum(parsed.magnetLevel, 0)),
    };
  } catch {
    return { ...DEFAULT_SAVE, unlockedSkins: [...DEFAULT_SAVE.unlockedSkins] };
  }
}

/** שמירה מלאה ב-localStorage */
export function saveGameData(data: GameSaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // מתעלם משגיאת אחסון (למשל גלישה פרטית מלאה)
  }
}

/** לעדכון ושמירה אוטומטית בסוף ריצה */
export function recordRunResult(
  score: number,
  coffeeEarned: number,
): { data: GameSaveData; isNewHighScore: boolean } {
  const current = loadGameData();
  const cleanScore = Math.max(0, Math.floor(score));
  const isNewHighScore = cleanScore > current.highScore;
  const updated: GameSaveData = {
    ...current,
    highScore: isNewHighScore ? cleanScore : current.highScore,
    coffee: current.coffee + Math.max(0, Math.floor(coffeeEarned)),
  };
  saveGameData(updated);
  return { data: updated, isNewHighScore };
}

/** רכישת סקין ושמירה מיידית אם יש מספיק כוסות קפה */
export function purchaseSkin(
  skinId: SkinId,
  price: number,
): { ok: boolean; data: GameSaveData } {
  const current = loadGameData();
  const def = RUNNER_SKINS.find((s) => s.id === skinId);
  if (!def) {
    return { ok: false, data: current };
  }
  if (current.unlockedSkins.includes(skinId)) {
    return { ok: true, data: current };
  }
  if (def.secret) {
    return { ok: false, data: current };
  }
  if (current.coffee < price) {
    return { ok: false, data: current };
  }
  const updated: GameSaveData = {
    ...current,
    coffee: current.coffee - price,
    unlockedSkins: [...current.unlockedSkins, skinId],
    selectedSkin: skinId,
  };
  saveGameData(updated);
  return { ok: true, data: updated };
}

/** החלפה לסקין פתוח ושמירה אוטומטית */
export function selectSkin(skinId: SkinId): GameSaveData {
  const current = loadGameData();
  if (!current.unlockedSkins.includes(skinId)) return current;
  const updated: GameSaveData = { ...current, selectedSkin: skinId };
  saveGameData(updated);
  return updated;
}

/** שמירת מצב ההשתקה */
export function toggleMute(): GameSaveData {
  const current = loadGameData();
  const updated: GameSaveData = { ...current, isMuted: !current.isMuted };
  saveGameData(updated);
  return updated;
}
