export interface DailyRewardItem {
  day: number;
  amount: number;
  label: string;
}

export const DAILY_REWARDS: DailyRewardItem[] = [
  { day: 1, amount: 150, label: '150 קפה' },
  { day: 2, amount: 250, label: '250 קפה' },
  { day: 3, amount: 400, label: '400 קפה' },
  { day: 4, amount: 600, label: '600 קפה' },
  { day: 5, amount: 850, label: '850 קפה' },
  { day: 6, amount: 1200, label: '1,200 קפה' },
  { day: 7, amount: 2500, label: '2,500 קפה' },
];

const STORAGE_KEY = 'ayalon_daily_rewards_v1';
const GEO_CACHE_KEY = 'ayalon_user_timezone_v1';
const GEO_CACHE_TTL_MS = 6 * 60 * 60 * 1000; // Refresh country/timezone every 6 hours

export interface DailyRewardsState {
  /** How many days have been claimed (0..7). At 7 all rewards are completed. */
  claimedCount: number;
  /** Last claim date formatted as YYYY-MM-DD in the user's detected country timezone */
  lastClaimDate: string | null;
}

export interface UserTimeZoneInfo {
  timeZone: string;
  countryCode: string | null;
  countryNameHe: string;
  /** Difference between real network clock and local device clock (ms) */
  clockOffsetMs: number;
  /** Whether this was confirmed from network GeoIP vs browser fallback */
  fromNetwork: boolean;
}

interface CachedGeo extends UserTimeZoneInfo {
  fetchedAt: number;
}

function isValidTimeZone(tz: unknown): tz is string {
  if (typeof tz !== 'string' || !tz.trim()) return false;
  try {
    Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

const TZ_COUNTRY_FALLBACK: Record<string, string> = {
  'Asia/Jerusalem': 'IL',
  'Asia/Tel_Aviv': 'IL',
  'Europe/London': 'GB',
  'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE',
  'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT',
  'Europe/Amsterdam': 'NL',
  'Europe/Athens': 'GR',
  'Europe/Moscow': 'RU',
  'Europe/Kyiv': 'UA',
  'Europe/Kiev': 'UA',
  'America/New_York': 'US',
  'America/Chicago': 'US',
  'America/Denver': 'US',
  'America/Los_Angeles': 'US',
  'America/Toronto': 'CA',
  'America/Sao_Paulo': 'BR',
  'America/Argentina/Buenos_Aires': 'AR',
  'Australia/Sydney': 'AU',
  'Asia/Dubai': 'AE',
  'Asia/Tokyo': 'JP',
  'Asia/Bangkok': 'TH',
  'Asia/Kolkata': 'IN',
};

export function getHebrewCountryName(countryCode: string | null, timeZone: string): string {
  const code = countryCode ?? TZ_COUNTRY_FALLBACK[timeZone] ?? null;
  if (code) {
    try {
      const displayNames = new Intl.DisplayNames(['he'], { type: 'region' });
      const localized = displayNames.of(code.toUpperCase());
      if (localized) return localized;
    } catch {
      // Fallback below
    }
  }
  const cityPart = timeZone.split('/').pop()?.replace(/_/g, ' ');
  return cityPart || timeZone;
}

export function getFallbackTimeZoneInfo(): UserTimeZoneInfo {
  const resolved = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const timeZone = isValidTimeZone(resolved) ? resolved : 'UTC';
  const countryCode = TZ_COUNTRY_FALLBACK[timeZone] ?? null;
  return {
    timeZone,
    countryCode,
    countryNameHe: getHebrewCountryName(countryCode, timeZone),
    clockOffsetMs: 0,
    fromNetwork: false,
  };
}

export function getCachedTimeZoneInfo(): UserTimeZoneInfo {
  try {
    const raw = localStorage.getItem(GEO_CACHE_KEY);
    if (!raw) return getFallbackTimeZoneInfo();
    const parsed = JSON.parse(raw) as Partial<CachedGeo>;
    if (
      typeof parsed.fetchedAt === 'number' &&
      Date.now() - parsed.fetchedAt < GEO_CACHE_TTL_MS &&
      isValidTimeZone(parsed.timeZone)
    ) {
      const countryCode = typeof parsed.countryCode === 'string' ? parsed.countryCode : null;
      return {
        timeZone: parsed.timeZone,
        countryCode,
        countryNameHe:
          typeof parsed.countryNameHe === 'string' && parsed.countryNameHe
            ? parsed.countryNameHe
            : getHebrewCountryName(countryCode, parsed.timeZone),
        clockOffsetMs:
          typeof parsed.clockOffsetMs === 'number' && Number.isFinite(parsed.clockOffsetMs)
            ? parsed.clockOffsetMs
            : 0,
        fromNetwork: Boolean(parsed.fromNetwork),
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return getFallbackTimeZoneInfo();
}

function saveCachedTimeZoneInfo(info: UserTimeZoneInfo): void {
  try {
    const payload: CachedGeo = { ...info, fetchedAt: Date.now() };
    localStorage.setItem(GEO_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage write errors
  }
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 3500): Promise<unknown> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const start = Date.now();
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    if (!res.ok) return null;
    const elapsed = Date.now() - start;
    const data = await res.json();
    return { data, elapsed, receivedAt: Date.now() };
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

/** Detects the player's real country & IANA timezone via IP lookup with browser fallback */
export async function detectUserTimeZone(): Promise<UserTimeZoneInfo> {
  const cached = getCachedTimeZoneInfo();
  if (cached.fromNetwork) {
    return cached;
  }

  // Primary: ipwho.is (HTTPS, CORS enabled, provides country code, IANA timezone & current local time)
  const ipWhoRes = (await fetchJsonWithTimeout('https://ipwho.is/')) as {
    data?: {
      success?: boolean;
      country_code?: string;
      timezone?: { id?: string; current_time?: string };
    };
    elapsed: number;
    receivedAt: number;
  } | null;

  if (ipWhoRes?.data?.success !== false && isValidTimeZone(ipWhoRes?.data?.timezone?.id)) {
    const timeZone = ipWhoRes.data.timezone.id;
    const countryCode =
      typeof ipWhoRes.data.country_code === 'string' && ipWhoRes.data.country_code.length === 2
        ? ipWhoRes.data.country_code.toUpperCase()
        : null;
    let clockOffsetMs = 0;
    const serverTimeStr = ipWhoRes.data.timezone.current_time;
    if (serverTimeStr && ipWhoRes.elapsed < 2000) {
      const parsedServerMs = Date.parse(serverTimeStr);
      if (Number.isFinite(parsedServerMs)) {
        const estimatedNow = parsedServerMs + ipWhoRes.elapsed / 2;
        const offset = estimatedNow - ipWhoRes.receivedAt;
        // Sanity-guard against malformed clock strings
        if (Math.abs(offset) < 24 * 60 * 60 * 1000) {
          clockOffsetMs = offset;
        }
      }
    }
    const info: UserTimeZoneInfo = {
      timeZone,
      countryCode,
      countryNameHe: getHebrewCountryName(countryCode, timeZone),
      clockOffsetMs,
      fromNetwork: true,
    };
    saveCachedTimeZoneInfo(info);
    return info;
  }

  // Backup: geojs.io (HTTPS, CORS enabled)
  const geoJsRes = (await fetchJsonWithTimeout('https://get.geojs.io/v1/ip/geo.json')) as {
    data?: { country_code?: string; timezone?: string };
  } | null;

  if (isValidTimeZone(geoJsRes?.data?.timezone)) {
    const timeZone = geoJsRes.data.timezone;
    const countryCode =
      typeof geoJsRes.data.country_code === 'string' && geoJsRes.data.country_code.length === 2
        ? geoJsRes.data.country_code.toUpperCase()
        : null;
    const info: UserTimeZoneInfo = {
      timeZone,
      countryCode,
      countryNameHe: getHebrewCountryName(countryCode, timeZone),
      clockOffsetMs: 0,
      fromNetwork: true,
    };
    saveCachedTimeZoneInfo(info);
    return info;
  }

  return getFallbackTimeZoneInfo();
}

/** Returns exact current Date adjusted by optional network clock offset */
export function getAccurateNow(clockOffsetMs = 0): Date {
  return new Date(Date.now() + clockOffsetMs);
}

function getZonedParts(date: Date, timeZone: string) {
  const safeTz = isValidTimeZone(timeZone) ? timeZone : 'UTC';
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: safeTz,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(date);
  const map: Record<string, number> = {};
  for (const p of parts) {
    if (p.type !== 'literal') map[p.type] = Number(p.value);
  }
  const hour = map.hour === 24 ? 0 : map.hour;
  return {
    year: map.year,
    month: map.month,
    day: map.day,
    hour,
    minute: map.minute,
    second: map.second,
  };
}

function getZoneOffsetMs(date: Date, timeZone: string): number {
  const p = getZonedParts(date, timeZone);
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
  const truncatedNow = Math.floor(date.getTime() / 1000) * 1000;
  return asUtc - truncatedNow;
}

/** Returns short GMT offset label for the given timezone (e.g. "GMT+2") */
export function getTimeZoneGmtLabel(timeZone: string, date = new Date()): string {
  const offsetMin = Math.round(getZoneOffsetMs(date, timeZone) / 60000);
  if (offsetMin === 0) return 'UTC';
  const sign = offsetMin > 0 ? '+' : '-';
  const abs = Math.abs(offsetMin);
  const h = Math.floor(abs / 60);
  const m = abs % 60;
  return m === 0 ? `GMT${sign}${h}` : `GMT${sign}${h}:${String(m).padStart(2, '0')}`;
}

/** Date string YYYY-MM-DD in the user's detected country timezone (rolls over at 00:00 there) */
export function getLocalDateKey(
  date = new Date(),
  timeZone = getCachedTimeZoneInfo().timeZone,
): string {
  const p = getZonedParts(date, timeZone);
  const y = String(p.year);
  const m = String(p.month).padStart(2, '0');
  const d = String(p.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Exact UTC timestamp when the clock in `timeZone` hits the next 00:00:00 (DST-safe) */
export function getNextMidnightUtcMs(
  now = new Date(),
  timeZone = getCachedTimeZoneInfo().timeZone,
): number {
  const p = getZonedParts(now, timeZone);
  const targetWallUtc = Date.UTC(p.year, p.month - 1, p.day + 1, 0, 0, 0);
  let guess = targetWallUtc - getZoneOffsetMs(now, timeZone);
  for (let i = 0; i < 2; i++) {
    guess = targetWallUtc - getZoneOffsetMs(new Date(guess), timeZone);
  }
  return guess;
}

export function loadDailyRewardsState(): DailyRewardsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { claimedCount: 0, lastClaimDate: null };
    const parsed = JSON.parse(raw);
    return {
      claimedCount: Math.max(0, Math.min(7, Number(parsed?.claimedCount) || 0)),
      lastClaimDate: typeof parsed?.lastClaimDate === 'string' ? parsed.lastClaimDate : null,
    };
  } catch {
    return { claimedCount: 0, lastClaimDate: null };
  }
}

export function saveDailyRewardsState(state: DailyRewardsState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage access errors
  }
}

/** Whether all 7 days have been claimed */
export function isDailyRewardsCompleted(state: DailyRewardsState): boolean {
  return state.claimedCount >= 7;
}

/** Whether today's reward can be claimed (past 00:00 in the detected country timezone and < 7 days) */
export function canClaimDailyReward(
  state: DailyRewardsState,
  now = new Date(),
  timeZone = getCachedTimeZoneInfo().timeZone,
): boolean {
  if (isDailyRewardsCompleted(state)) return false;
  return state.lastClaimDate !== getLocalDateKey(now, timeZone);
}

/** Index (0..6) of the next reward to claim */
export function getCurrentRewardDayIndex(state: DailyRewardsState): number {
  return Math.min(6, state.claimedCount);
}

/** Claims today's reward and persists state. Returns amount earned (or 0 if unavailable). */
export function claimDailyReward(
  tzInfo: UserTimeZoneInfo = getCachedTimeZoneInfo(),
): { amount: number; state: DailyRewardsState } {
  const current = loadDailyRewardsState();
  const now = getAccurateNow(tzInfo.clockOffsetMs);
  if (!canClaimDailyReward(current, now, tzInfo.timeZone)) {
    return { amount: 0, state: current };
  }

  const reward = DAILY_REWARDS[current.claimedCount];
  const next: DailyRewardsState = {
    claimedCount: current.claimedCount + 1,
    lastClaimDate: getLocalDateKey(now, tzInfo.timeZone),
  };
  saveDailyRewardsState(next);
  return { amount: reward.amount, state: next };
}

/** Returns HH:MM:SS until the next 00:00:00 in the user's detected country timezone */
export function getCountdownToMidnight(
  now = new Date(),
  timeZone = getCachedTimeZoneInfo().timeZone,
): string {
  const nextMidnightMs = getNextMidnightUtcMs(now, timeZone);
  const diffSec = Math.max(0, Math.ceil((nextMidnightMs - now.getTime()) / 1000));
  const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const s = String(diffSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}
