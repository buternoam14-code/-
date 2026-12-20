import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { GameSaveData, loadGameData, saveGameData } from './saveData';
import { RUNNER_SKINS, SkinId } from './types';

const VALID_SKIN_IDS = new Set<string>(RUNNER_SKINS.map((s) => s.id));
const MAX_STAT = 100_000_000;
const MAX_STARTERS = 999;

function clampInt(val: unknown, max: number): number {
  const n = typeof val === 'number' ? val : Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(max, Math.floor(n));
}

function sanitizeSkins(raw: unknown): SkinId[] {
  if (!Array.isArray(raw)) return ['classic'];
  const valid = raw.filter(
    (id): id is SkinId => typeof id === 'string' && VALID_SKIN_IDS.has(id),
  );
  return Array.from(new Set<SkinId>(['classic', ...valid])).slice(0, 9);
}

function sanitizeDisplayName(raw: string | null | undefined): string {
  return (raw ?? '').trim().slice(0, 64);
}

function toSanitizedSave(data: GameSaveData): GameSaveData {
  const unlockedSkins = sanitizeSkins(data.unlockedSkins);
  const selectedSkin = unlockedSkins.includes(data.selectedSkin)
    ? data.selectedSkin
    : 'classic';
  return {
    highScore: clampInt(data.highScore, MAX_STAT),
    coffee: clampInt(data.coffee, MAX_STAT),
    unlockedSkins,
    selectedSkin,
    isMuted: Boolean(data.isMuted),
    starterShields: clampInt(data.starterShields, MAX_STARTERS),
    starterMagnets: clampInt(data.starterMagnets, MAX_STARTERS),
    magnetLevel: Math.min(3, clampInt(data.magnetLevel, 3)),
  };
}

/** Merge local & cloud saves without ever losing unlocked skins or best scores */
function mergeSaves(local: GameSaveData, cloud: Partial<GameSaveData>): GameSaveData {
  const cloudSkins = sanitizeSkins(cloud.unlockedSkins);
  const localSkins = sanitizeSkins(local.unlockedSkins);
  const unlockedSkins = Array.from(new Set<SkinId>(['classic', ...cloudSkins, ...localSkins])).slice(
    0,
    9,
  );
  const preferredSkin =
    typeof cloud.selectedSkin === 'string' &&
    VALID_SKIN_IDS.has(cloud.selectedSkin) &&
    unlockedSkins.includes(cloud.selectedSkin as SkinId)
      ? (cloud.selectedSkin as SkinId)
      : unlockedSkins.includes(local.selectedSkin)
        ? local.selectedSkin
        : 'classic';

  return {
    highScore: Math.max(clampInt(local.highScore, MAX_STAT), clampInt(cloud.highScore, MAX_STAT)),
    coffee: Math.max(clampInt(local.coffee, MAX_STAT), clampInt(cloud.coffee, MAX_STAT)),
    unlockedSkins,
    selectedSkin: preferredSkin,
    isMuted: typeof cloud.isMuted === 'boolean' ? cloud.isMuted : Boolean(local.isMuted),
    starterShields: Math.max(
      clampInt(local.starterShields, MAX_STARTERS),
      clampInt(cloud.starterShields, MAX_STARTERS),
    ),
    starterMagnets: Math.max(
      clampInt(local.starterMagnets, MAX_STARTERS),
      clampInt(cloud.starterMagnets, MAX_STARTERS),
    ),
    magnetLevel: Math.min(
      3,
      Math.max(clampInt(local.magnetLevel, 3), clampInt(cloud.magnetLevel, 3)),
    ),
  };
}

export async function loadAndSyncUserSave(user: User): Promise<GameSaveData> {
  const local = loadGameData();
  const path = `users/${user.uid}`;

  let snap;
  try {
    snap = await getDoc(doc(db, 'users', user.uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }

  if (snap.exists()) {
    const cloud = snap.data() as Partial<GameSaveData>;
    const merged = mergeSaves(local, cloud);
    saveGameData(merged);

    // Only write back when the user's email is verified (enforced by firestore.rules)
    if (user.emailVerified) {
      const needsSync =
        merged.highScore !== clampInt(cloud.highScore, MAX_STAT) ||
        merged.unlockedSkins.length !== sanitizeSkins(cloud.unlockedSkins).length ||
        merged.magnetLevel !== Math.min(3, clampInt(cloud.magnetLevel, 3)) ||
        merged.starterShields !== clampInt(cloud.starterShields, MAX_STARTERS) ||
        merged.starterMagnets !== clampInt(cloud.starterMagnets, MAX_STARTERS);

      if (needsSync) {
        await pushUserSave(user, merged, true);
      }
    }
    return merged;
  }

  const initial = toSanitizedSave(local);
  if (user.emailVerified) {
    await pushUserSave(user, initial, false);
  }
  return initial;
}

export async function pushUserSave(
  user: User,
  rawSave: GameSaveData,
  docExists?: boolean,
): Promise<void> {
  if (!user.emailVerified) return;
  const save = toSanitizedSave(rawSave);
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const displayName = sanitizeDisplayName(user.displayName);

  // Note: `coffee` is server-managed on existing documents (blocked from client updates in firestore.rules)
  const updateFields = {
    displayName,
    highScore: save.highScore,
    unlockedSkins: save.unlockedSkins,
    selectedSkin: save.selectedSkin,
    isMuted: save.isMuted,
    starterShields: save.starterShields,
    starterMagnets: save.starterMagnets,
    magnetLevel: save.magnetLevel,
    updatedAt: serverTimestamp(),
  };

  const createFields = {
    ownerId: user.uid,
    ...updateFields,
    coffee: 0,
    createdAt: serverTimestamp(),
  };

  if (docExists === true) {
    try {
      await updateDoc(ref, updateFields);
      return;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  if (docExists === false) {
    try {
      await setDoc(ref, createFields);
      return;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, updateFields);
    } else {
      await setDoc(ref, createFields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
