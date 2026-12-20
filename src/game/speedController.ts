export interface SpeedConfig {
  /** Initial speed at the start of a run */
  baseSpeed: number;
  /** Maximum speed ceiling so the game stays playable */
  maxSpeed: number;
  /** Distance scale over which speed ramps toward maxSpeed (smaller = faster ramp) */
  rampDistance: number;
  /** Minimum spacing between obstacles at baseSpeed */
  baseObstacleGap: number;
}

const DEFAULT_CONFIG: SpeedConfig = {
  baseSpeed: 16,
  maxSpeed: 38,
  rampDistance: 900,
  baseObstacleGap: 14,
};

export class SpeedController {
  private readonly cfg: SpeedConfig;
  private distance = 0;
  private currentSpeed: number;

  constructor(config?: Partial<SpeedConfig>) {
    this.cfg = { ...DEFAULT_CONFIG, ...config };
    this.currentSpeed = this.cfg.baseSpeed;
  }

  public reset(): void {
    this.distance = 0;
    this.currentSpeed = this.cfg.baseSpeed;
  }

  /** Call once per frame inside the simulation loop. Returns the updated speed. */
  public update(dt: number): number {
    this.distance += this.currentSpeed * dt;
    // Smooth exponential approach toward maxSpeed without exceeding it
    const progress = 1 - Math.exp(-this.distance / this.cfg.rampDistance);
    this.currentSpeed =
      this.cfg.baseSpeed + (this.cfg.maxSpeed - this.cfg.baseSpeed) * progress;
    return this.currentSpeed;
  }

  public getSpeed(): number {
    return this.currentSpeed;
  }

  public getDistance(): number {
    return this.distance;
  }

  /** Run animation speed multiplier scaling cleanly with speed */
  public getAnimMultiplier(): number {
    return this.currentSpeed / this.cfg.baseSpeed;
  }

  /** Fair obstacle spacing that grows alongside speed */
  public getObstacleGap(): number {
    const ratio = this.currentSpeed / this.cfg.baseSpeed;
    return this.cfg.baseObstacleGap * (0.85 + 0.35 * ratio);
  }
}
