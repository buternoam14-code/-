/** אינדקס נתיב התחבורה הציבורית (3 = נת"צ ימני מתוך 0,1,2,3) */
export const BUS_LANE_INDEX = 3;

export type TransitVehicleType = 'bus' | 'minibus' | 'taxi';

interface WeightedTransitItem {
  type: TransitVehicleType;
  weight: number;
}

/** מכשולים שמותרים בנתיב התחבורה (נת"צ) — רכבי תחבורה ציבורית בלבד */
export const BUS_LANE_ALLOWED: readonly TransitVehicleType[] = [
  'bus',
  'minibus',
  'taxi',
];

/** חלוקת המשקלים בנת"צ: 40% אוטובוס, 35% מיניבוס, 25% מונית */
export const BUS_LANE_WEIGHTS: readonly WeightedTransitItem[] = [
  { type: 'bus', weight: 40 },
  { type: 'minibus', weight: 35 },
  { type: 'taxi', weight: 25 },
];

/** תדירות מקסימלית לנתיב הנת"צ — כמעט בכל גל (95%) */
export const BUS_LANE_WAVE_SPAWN_CHANCE = 0.95;

/** מרווח מינימלי בין רכבי תחבורה עוקבים (16 מטר — בלי שיתנגשו אחד בשני) */
export const MIN_TRANSIT_GAP_Z = 16;

/** מהירות נסיעה זהה של אוטובוס, מיניבוס ומונית בנתיב הנת"צ (במטרים לשנייה, בנוסף למהירות הריצה) */
export const TRANSIT_DRIVE_SPEED = 7.5;

/** בוחר רכב תחבורה ציבורית אקראי לפי המשקלים (40% אוטובוס, 35% מיניבוס, 25% מונית) */
export function pickTransitVehicle(): TransitVehicleType {
  const totalWeight = BUS_LANE_WEIGHTS.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * totalWeight;
  for (const item of BUS_LANE_WEIGHTS) {
    roll -= item.weight;
    if (roll < 0) {
      return item.type;
    }
  }
  return 'bus';
}

/** טיימר עצמאי שמזרים אוטובוס/מיניבוס/מונית בנתיב 3 בלי לחכות לשאר הנתיבים */
export class BusLaneTrafficTimer {
  private cooldown = 1.2;

  private nextInterval(): number {
    return 1.4 + Math.random() * 1.2;
  }

  public shouldSpawn(dt: number, lastBusLaneVehicleZDistance: number): boolean {
    if (lastBusLaneVehicleZDistance < MIN_TRANSIT_GAP_Z) {
      return false;
    }
    this.cooldown -= dt;
    if (this.cooldown <= 0) {
      this.cooldown = this.nextInterval();
      return true;
    }
    return false;
  }

  public reset(): void {
    this.cooldown = 1.2;
  }
}
