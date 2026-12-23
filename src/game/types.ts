import {
  LANE_WIDTH as ENV_LANE_WIDTH,
  ROAD_WIDTH as ENV_ROAD_WIDTH,
  TOTAL_LANES as ENV_TOTAL_LANES,
  getLaneCenterX,
} from '../ayalonEnvironment';

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type PowerUpType = 'magnet' | 'shield';

export interface ActivePowerUp {
  type: 'magnet';
  remaining: number;
  duration: number;
}

export type SkinId =
  | 'classic'
  | 'sporty'
  | 'turquoise'
  | 'chef'
  | 'beach'
  | 'ninja'
  | 'rich'
  | 'astronaut'
  | 'bibi';

export type SkinAccessory =
  | 'cap'
  | 'headband'
  | 'chef'
  | 'beach'
  | 'ninja'
  | 'rich'
  | 'astronaut'
  | 'bibi';

export interface SignTheme {
  bg: string;
  innerBg: string;
  topStripe: string;
  bottomStripe: string;
  border: string;
  text: string;
  isBeach?: boolean;
  isMetallic?: boolean;
  noBorder?: boolean;
  edgeHex?: number;
}

export interface PortraitCrop {
  src: string;
  sheetW: number;
  sheetH: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SkinDef {
  id: SkinId;
  name: string;
  cost: number;
  shirtHex: number;
  pantsHex: number;
  capHex: number;
  brimHex: number;
  shoeHex: number;
  accentHex: number;
  beltHex: number;
  collarHex: number;
  shortLegs?: boolean;
  secret?: boolean;
  accessory: SkinAccessory;
  swatch: string;
  signTheme: SignTheme;
  portrait: PortraitCrop;
}

const SHOP_SHEET_1 = '/assets/aistudio/image_94a410d3.png';
const SHOP_SHEET_2 = '/assets/aistudio/image_c28cc56e.png';

/**
 * Display order matches the RTL 2x2 shop grid in the user's screenshots:
 * Row 1: מקורי (right) · ספורטיבי (left)
 * Row 2: טרנינג טורקיז (right) · שף (left)
 * Row 3: ים (right) · נינג׳ה (left)
 * Row 4: עשיר (right) · אסטרונאוט (left)
 */
export const RUNNER_SKINS: readonly SkinDef[] = [
  {
    id: 'classic',
    name: 'מקורי',
    cost: 0,
    shirtHex: 0x1d4ed8,
    pantsHex: 0x1e293b,
    capHex: 0x1d4ed8,
    brimHex: 0xf8fafc,
    shoeHex: 0xdc2626,
    accentHex: 0x38bdf8,
    beltHex: 0x6f4528,
    collarHex: 0x172554,
    accessory: 'cap',
    swatch: '#1d4ed8',
    signTheme: {
      bg: '#f4ead5',
      innerBg: '#ffffff',
      topStripe: '#0d47a1',
      bottomStripe: '#0d47a1',
      border: '#1e3a8a',
      text: '#0b2f78',
    },
    portrait: { src: SHOP_SHEET_1, sheetW: 425, sheetH: 764, x: 226, y: 182, w: 144, h: 174 },
  },
  {
    id: 'sporty',
    name: 'ספורטיבי',
    cost: 10000,
    shirtHex: 0xdc2626,
    pantsHex: 0x111827,
    capHex: 0xdc2626,
    brimHex: 0x1f2937,
    shoeHex: 0xdc2626,
    accentHex: 0xffffff,
    beltHex: 0x111827,
    collarHex: 0xffffff,
    shortLegs: true,
    accessory: 'headband',
    swatch: '#dc2626',
    signTheme: {
      bg: '#ffffff',
      innerBg: '#ffffff',
      topStripe: '#dc2626',
      bottomStripe: '#dc2626',
      border: '#dc2626',
      text: '#dc2626',
      edgeHex: 0xdc2626,
    },
    portrait: { src: SHOP_SHEET_1, sheetW: 425, sheetH: 764, x: 57, y: 182, w: 144, h: 174 },
  },
  {
    id: 'turquoise',
    name: 'טרנינג טורקיז',
    cost: 15000,
    shirtHex: 0x0ea5a0,
    pantsHex: 0x0ea5a0,
    capHex: 0xfacc15,
    brimHex: 0xfacc15,
    shoeHex: 0xfacc15,
    accentHex: 0xffffff,
    beltHex: 0x0f766e,
    collarHex: 0x0f766e,
    accessory: 'cap',
    swatch: '#14b8a6',
    signTheme: {
      bg: '#ffffff',
      innerBg: '#ffffff',
      topStripe: '#0d9488',
      bottomStripe: '#0d9488',
      border: '#0d9488',
      text: '#0f766e',
      edgeHex: 0x0d9488,
    },
    portrait: { src: SHOP_SHEET_1, sheetW: 425, sheetH: 764, x: 226, y: 458, w: 144, h: 174 },
  },
  {
    id: 'chef',
    name: 'שף',
    cost: 25000,
    shirtHex: 0xf8fafc,
    pantsHex: 0x1e3a5f,
    capHex: 0xf8fafc,
    brimHex: 0xf1f5f9,
    shoeHex: 0x5c3a21,
    accentHex: 0xdc2626,
    beltHex: 0x451a03,
    collarHex: 0xdc2626,
    accessory: 'chef',
    swatch: '#f8fafc',
    signTheme: {
      bg: '#ffffff',
      innerBg: '#ffffff',
      topStripe: '#ffffff',
      bottomStripe: '#ffffff',
      border: '#ffffff',
      text: '#b91c1c',
      noBorder: true,
      edgeHex: 0xe2e8f0,
    },
    portrait: { src: SHOP_SHEET_1, sheetW: 425, sheetH: 764, x: 57, y: 460, w: 144, h: 172 },
  },
  {
    id: 'beach',
    name: 'ים',
    cost: 35000,
    shirtHex: 0x14b8a6,
    pantsHex: 0xf1ede4,
    capHex: 0x78350f,
    brimHex: 0x111827,
    shoeHex: 0xd9a043,
    accentHex: 0xfb923c,
    beltHex: 0xf1ede4,
    collarHex: 0x0d9488,
    shortLegs: true,
    accessory: 'beach',
    swatch: '#38bdf8',
    signTheme: {
      bg: '#e0f2fe',
      innerBg: '#fef3c7',
      topStripe: '#38bdf8',
      bottomStripe: '#d9a760',
      border: '#f59e0b',
      text: '#1e293b',
      isBeach: true,
      edgeHex: 0xd97706,
    },
    portrait: { src: SHOP_SHEET_2, sheetW: 420, sheetH: 753, x: 219, y: 182, w: 144, h: 174 },
  },
  {
    id: 'ninja',
    name: 'נינג׳ה',
    cost: 50000,
    shirtHex: 0x1c1b24,
    pantsHex: 0x181720,
    capHex: 0x9333ea,
    brimHex: 0x7e22ce,
    shoeHex: 0x1c1b24,
    accentHex: 0x9333ea,
    beltHex: 0x7e22ce,
    collarHex: 0x9333ea,
    accessory: 'ninja',
    swatch: '#7e22ce',
    signTheme: {
      bg: '#16161e',
      innerBg: '#16161e',
      topStripe: '#9333ea',
      bottomStripe: '#9333ea',
      border: '#9333ea',
      text: '#ffffff',
      edgeHex: 0x7e22ce,
    },
    portrait: { src: SHOP_SHEET_2, sheetW: 420, sheetH: 753, x: 51, y: 182, w: 144, h: 174 },
  },
  {
    id: 'rich',
    name: 'עשיר',
    cost: 75000,
    shirtHex: 0x111318,
    pantsHex: 0x12141a,
    capHex: 0x111318,
    brimHex: 0xeab308,
    shoeHex: 0x14161d,
    accentHex: 0xeab308,
    beltHex: 0xeab308,
    collarHex: 0xeab308,
    accessory: 'rich',
    swatch: '#eab308',
    signTheme: {
      bg: '#0d0f14',
      innerBg: '#0d0f14',
      topStripe: '#eab308',
      bottomStripe: '#eab308',
      border: '#eab308',
      text: '#facc15',
      edgeHex: 0xd4a017,
    },
    portrait: { src: SHOP_SHEET_2, sheetW: 420, sheetH: 753, x: 219, y: 458, w: 144, h: 174 },
  },
  {
    id: 'astronaut',
    name: 'אסטרונאוט',
    cost: 100000,
    shirtHex: 0xf8fafc,
    pantsHex: 0xf1f5f9,
    capHex: 0xf8fafc,
    brimHex: 0x06b6d4,
    shoeHex: 0xe2e8f0,
    accentHex: 0x0284c7,
    beltHex: 0x94a3b8,
    collarHex: 0xf97316,
    accessory: 'astronaut',
    swatch: '#06b6d4',
    signTheme: {
      bg: '#1e3a8a',
      innerBg: '#0ea5e9',
      topStripe: '#38bdf8',
      bottomStripe: '#0284c7',
      border: '#38bdf8',
      text: '#ffffff',
      isMetallic: true,
      edgeHex: 0x38bdf8,
    },
    portrait: { src: SHOP_SHEET_2, sheetW: 420, sheetH: 753, x: 51, y: 458, w: 144, h: 174 },
  },
  {
    id: 'bibi',
    name: 'ביבי',
    cost: 0,
    secret: true,
    shirtHex: 0x1e293b,
    pantsHex: 0x1e293b,
    capHex: 0xcbd5e1,
    brimHex: 0x1e293b,
    shoeHex: 0x18181b,
    accentHex: 0x2563eb,
    beltHex: 0x1e293b,
    collarHex: 0xffffff,
    accessory: 'bibi',
    swatch: '#2563eb',
    signTheme: {
      bg: '#1d4ed8',
      innerBg: '#1d4ed8',
      topStripe: '#60a5fa',
      bottomStripe: '#60a5fa',
      border: '#93c5fd',
      text: '#ffffff',
    },
    portrait: { src: SHOP_SHEET_1, sheetW: 425, sheetH: 764, x: 226, y: 182, w: 144, h: 174 },
  },
] as const;

export interface HudSnapshot {
  phase: GamePhase;
  score: number;
  bestScore: number;
  coffees: number;
  totalCoffees: number;
  distance: number;
  speedKmh: number;
  multiplier: number;
  stumbleActive: boolean;
  shieldActive: boolean;
  powerUps: ActivePowerUp[];
  muted: boolean;
  caughtReason: 'crash' | 'caught' | null;
  newRecord: boolean;
  webglError: boolean;
  activeSkin: SkinId;
  ownedSkins: SkinId[];
  starterShields: number;
  starterMagnets: number;
  magnetLevel: number;
  bibiEventActive: boolean;
}

export const LANE_WIDTH = ENV_LANE_WIDTH;
export const LANE_COUNT = ENV_TOTAL_LANES;
export const LANE_POSITIONS = [
  getLaneCenterX(0),
  getLaneCenterX(1),
  getLaneCenterX(2),
  getLaneCenterX(3),
] as const;
export const ROAD_WIDTH = ENV_ROAD_WIDTH;
export const PLAYER_BASE_Y = 0;
export const POLICE_CAR_HEIGHT = 1.32;
export const WALL_HEIGHT = 3.5;

export const STORAGE_BEST_KEY = 'ayalon_run_best_score_v1';
export const STORAGE_COFFEE_KEY = 'ayalon_run_total_coffees_v1';
export const STORAGE_MUTED_KEY = 'ayalon_run_muted_v1';
export const STORAGE_SKIN_KEY = 'ayalon_run_active_skin_v1';
export const STORAGE_OWNED_SKINS_KEY = 'ayalon_run_owned_skins_v1';
export const STORAGE_STARTER_SHIELDS_KEY = 'ayalon_run_starter_shields_v1';
export const STORAGE_STARTER_MAGNETS_KEY = 'ayalon_run_starter_magnets_v1';
export const STORAGE_MAGNET_LEVEL_KEY = 'ayalon_run_magnet_level_v1';
