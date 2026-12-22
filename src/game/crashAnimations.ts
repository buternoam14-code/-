import * as THREE from 'three';
import type { CharacterRig } from './models';
import type { ObstacleType } from './obstacles';

export class CrashAnimator {
  private active = false;
  private type: ObstacleType = 'car';
  private elapsed = 0;
  private duration = 0.95;
  private startPos = new THREE.Vector3();
  private policeStartPos = new THREE.Vector3();
  private obstaclePos = new THREE.Vector3();
  private sideDir: -1 | 1 = 1;
  private onComplete?: () => void;

  public isPlaying(): boolean {
    return this.active;
  }

  public getType(): ObstacleType {
    return this.type;
  }

  /**
   * Triggers a unique obstacle-matched fall animation and positions the police
   * officer strictly behind the runner so they rush up and brake without clipping over.
   */
  public play(
    type: ObstacleType,
    playerRig: CharacterRig,
    policeRig: CharacterRig,
    obstaclePos?: THREE.Vector3,
    onComplete?: () => void,
  ): void {
    this.type = type;
    this.active = true;
    this.elapsed = 0;
    this.duration = type === 'pothole' ? 1.05 : 0.92;
    this.sideDir = Math.random() < 0.5 ? -1 : 1;

    const playerGroup = playerRig.root;
    const policeGroup = policeRig.root;

    this.startPos.copy(playerGroup.position);
    if (obstaclePos) this.obstaclePos.copy(obstaclePos);
    else this.obstaclePos.set(playerGroup.position.x, 0, playerGroup.position.z - 1);

    // Keep joints clean before animating dramatic crash limb poses
    if (playerRig.leftForearm) playerRig.leftForearm.rotation.set(0, 0, 0);
    if (playerRig.rightForearm) playerRig.rightForearm.rotation.set(0, 0, 0);
    if (playerRig.leftShin) playerRig.leftShin.rotation.set(0, 0, 0);
    if (playerRig.rightShin) playerRig.rightShin.rotation.set(0, 0, 0);
    if (policeRig.leftForearm) policeRig.leftForearm.rotation.set(-0.35, 0, 0);
    if (policeRig.rightForearm) policeRig.rightForearm.rotation.set(-0.35, 0, 0);

    // Always place officer behind player so they rush in and brake smoothly behind them
    policeGroup.visible = true;
    policeGroup.position.set(playerGroup.position.x, 0, Math.max(playerGroup.position.z + 4.8, policeGroup.position.z));
    policeGroup.rotation.set(0, 0, 0);
    this.policeStartPos.copy(policeGroup.position);

    this.onComplete = onComplete;

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate([50, 35, 85]);
      }
    } catch {
      // Ignore unsupported vibration APIs
    }
  }

  /** Cleanly restores both player and police rigs for a new run or title screen */
  public reset(playerRig: CharacterRig, policeRig?: CharacterRig): void {
    this.active = false;
    this.elapsed = 0;
    this.onComplete = undefined;

    const p = playerRig;
    p.root.rotation.set(0, 0, 0);
    p.root.scale.set(1, 1, 1);
    p.bodyGroup.position.set(0, 0, 0);
    p.bodyGroup.rotation.set(0, 0, 0);
    p.leftArm.rotation.set(0, 0, 0);
    p.rightArm.rotation.set(0, 0, 0);
    p.leftLeg.rotation.set(0, 0, 0);
    p.rightLeg.rotation.set(0, 0, 0);
    if (p.leftForearm) p.leftForearm.rotation.set(0, 0, 0);
    if (p.rightForearm) p.rightForearm.rotation.set(0, 0, 0);
    if (p.leftShin) p.leftShin.rotation.set(0, 0, 0);
    if (p.rightShin) p.rightShin.rotation.set(0, 0, 0);
    p.shadow.visible = true;

    if (policeRig) {
      policeRig.root.rotation.set(0, 0, 0);
      policeRig.bodyGroup.position.set(0, 0, 0);
      policeRig.bodyGroup.rotation.set(0, 0, 0);
      policeRig.leftArm.rotation.set(0, 0, 0);
      policeRig.rightArm.rotation.set(0, 0, 0);
      policeRig.leftLeg.rotation.set(0, 0, 0);
      policeRig.rightLeg.rotation.set(0, 0, 0);
      if (policeRig.leftForearm) policeRig.leftForearm.rotation.set(0, 0, 0);
      if (policeRig.rightForearm) policeRig.rightForearm.rotation.set(0, 0, 0);
      if (policeRig.leftShin) policeRig.leftShin.rotation.set(0, 0, 0);
      if (policeRig.rightShin) policeRig.rightShin.rotation.set(0, 0, 0);
    }
  }

  /** Advance fall animation & clamped police pursuit every frame while crashing */
  public update(dt: number, playerRig: CharacterRig, policeRig: CharacterRig): void {
    if (!this.active) return;

    this.elapsed += dt;
    const t = Math.min(1, this.elapsed / this.duration);
    const easeOut = 1 - Math.pow(1 - t, 3);
    const settleBounce = Math.abs(Math.sin(t * Math.PI * 2.2)) * (1 - t);

    const playerGroup = playerRig.root;
    const policeGroup = policeRig.root;

    // ------------------------------------------------------------------
    // 1. Unique per-obstacle fall physics & expressive limb poses
    // ------------------------------------------------------------------
    switch (this.type) {
      case 'pothole': {
        if (t < 0.22) {
          const hop = Math.sin((t / 0.22) * Math.PI);
          playerGroup.position.y = this.startPos.y + hop * 0.65;
          playerGroup.rotation.x = -hop * 0.22;
        } else {
          const f = (t - 0.22) / 0.78;
          playerGroup.position.y = this.startPos.y - f * f * 4.6;
          playerGroup.rotation.x = -0.25 - f * 0.55;
          playerGroup.rotation.y = this.sideDir * f * 1.4;
          playerGroup.scale.setScalar(Math.max(0.45, 1 - f * 0.48));
        }
        playerRig.leftArm.rotation.set(-2.45, 0, 0.42);
        playerRig.rightArm.rotation.set(-2.45, 0, -0.42);
        playerRig.leftLeg.rotation.x = -0.35 + Math.sin(t * 18) * 0.3;
        playerRig.rightLeg.rotation.x = 0.25 - Math.sin(t * 18) * 0.3;
        playerRig.shadow.visible = false;
        break;
      }
      case 'car':
      case 'taxi': {
        // Bounce off car/taxi hood with slight side tilt & soft rebound
        const arc = Math.sin(t * Math.PI) * 1.25;
        playerGroup.position.z = this.startPos.z + easeOut * 1.35;
        playerGroup.position.x = this.startPos.x + this.sideDir * easeOut * 0.35;
        playerGroup.position.y = Math.max(0.24, this.startPos.y * (1 - easeOut) + arc);
        playerGroup.rotation.x = easeOut * (Math.PI / 2);
        playerGroup.rotation.z = this.sideDir * easeOut * 0.28;
        playerRig.leftArm.rotation.set(-1.75 * easeOut, 0, 0.5 * easeOut);
        playerRig.rightArm.rotation.set(-1.85 * easeOut, 0, -0.5 * easeOut);
        playerRig.leftLeg.rotation.x = -0.3 * easeOut;
        playerRig.rightLeg.rotation.x = 0.2 * easeOut;
        break;
      }
      case 'truck':
      case 'bus':
      case 'minibus': {
        // Heavy knockback off large vehicle (truck, Israeli bus or minibus) with dramatic side roll
        const arc = Math.sin(t * Math.PI) * (this.type === 'bus' ? 1.75 : 1.55);
        playerGroup.position.z = this.startPos.z + easeOut * (this.type === 'bus' ? 1.95 : 1.75);
        playerGroup.position.x = this.startPos.x + this.sideDir * easeOut * (this.type === 'bus' ? 0.65 : 0.55);
        playerGroup.position.y = Math.max(0.24, this.startPos.y * (1 - easeOut) + arc);
        playerGroup.rotation.x = easeOut * (Math.PI / 2);
        playerGroup.rotation.z = this.sideDir * easeOut * 0.6;
        playerRig.leftArm.rotation.set(-2.0 * easeOut, 0, 0.65 * easeOut);
        playerRig.rightArm.rotation.set(-2.05 * easeOut, 0, -0.65 * easeOut);
        playerRig.leftLeg.rotation.x = -0.45 * easeOut;
        playerRig.rightLeg.rotation.x = 0.35 * easeOut;
        break;
      }
      case 'wall': {
        // Brief comedic squash against concrete wall, then slide down seated
        if (t < 0.2) {
          const s = t / 0.2;
          playerGroup.scale.set(1 + s * 0.16, 1 - s * 0.12, 0.72);
          playerGroup.position.z = this.startPos.z + s * 0.25;
          playerRig.leftArm.rotation.set(-1.5 * s, 0, 0.85 * s);
          playerRig.rightArm.rotation.set(-1.5 * s, 0, -0.85 * s);
        } else {
          const d = (t - 0.2) / 0.8;
          const e = 1 - Math.pow(1 - d, 2);
          playerGroup.scale.set(1, 1, 1);
          playerGroup.position.z = this.startPos.z + 0.25 + e * 0.55;
          playerGroup.position.y = Math.max(0.18, this.startPos.y * (1 - e));
          playerGroup.rotation.x = e * 1.05;
          playerRig.leftLeg.rotation.x = -1.05 * e;
          playerRig.rightLeg.rotation.x = -0.95 * e;
          playerRig.leftArm.rotation.set(-0.6, 0, 0.55);
          playerRig.rightArm.rotation.set(-0.6, 0, -0.55);
        }
        break;
      }
      case 'highGate': {
        // Head bonk on red-white barrier bar -> snap recoil back with short twist
        const snap = Math.sin(t * Math.PI) * 0.9;
        playerGroup.position.z = this.startPos.z + easeOut * 1.2;
        playerGroup.position.y = Math.max(0.24, this.startPos.y * (1 - easeOut) + snap * 0.65);
        playerGroup.rotation.x = easeOut * (Math.PI / 2);
        playerGroup.rotation.y = this.sideDir * easeOut * 0.35;
        playerRig.leftArm.rotation.set(-1.9 * easeOut, 0, 0.45 * easeOut);
        playerRig.rightArm.rotation.set(-1.9 * easeOut, 0, -0.45 * easeOut);
        break;
      }
      case 'cones': {
        // Bouncy forward stumble with side-to-side wobble onto stomach
        const hop = settleBounce * 0.45;
        playerGroup.position.z = this.startPos.z - easeOut * 0.95;
        playerGroup.position.x = this.startPos.x + Math.sin(t * Math.PI * 2) * 0.22;
        playerGroup.position.y = Math.max(0.22, this.startPos.y * (1 - easeOut) + hop);
        playerGroup.rotation.x = -easeOut * (Math.PI / 2);
        playerGroup.rotation.z = this.sideDir * easeOut * 0.25;
        playerRig.leftArm.rotation.set(-1.6 * easeOut, 0, 0.3 * easeOut);
        playerRig.rightArm.rotation.set(-1.65 * easeOut, 0, -0.3 * easeOut);
        playerRig.leftLeg.rotation.x = 0.42 * easeOut;
        playerRig.rightLeg.rotation.x = 0.56 * easeOut;
        break;
      }
      case 'barrier': {
        // Strong forward trip ("half-somersault") landing flat on stomach
        const flipHop = Math.sin(t * Math.PI) * 1.15;
        playerGroup.position.z = this.startPos.z - easeOut * 1.25;
        playerGroup.position.y = Math.max(0.22, this.startPos.y * (1 - easeOut) + flipHop);
        playerGroup.rotation.x = -easeOut * (Math.PI * 0.52);
        playerRig.leftArm.rotation.set(-1.7 * easeOut, 0, 0.35 * easeOut);
        playerRig.rightArm.rotation.set(-1.7 * easeOut, 0, -0.35 * easeOut);
        playerRig.leftLeg.rotation.x = 0.55 * easeOut;
        playerRig.rightLeg.rotation.x = 0.68 * easeOut;
        break;
      }
    }

    // ------------------------------------------------------------------
    // 2. Police officer chase & smooth brake — NEVER crosses over player!
    // ------------------------------------------------------------------
    const stopGapZ = this.type === 'pothole' ? 1.85 : 2.1;
    const targetPoliceZ =
      this.type === 'pothole'
        ? Math.max(this.obstaclePos.z + stopGapZ, this.startPos.z + 1.55)
        : playerGroup.position.z + stopGapZ;

    const policeApproach = Math.min(1, t / 0.68);
    const policeEase = 1 - Math.pow(1 - policeApproach, 3);
    const nextZ = this.policeStartPos.z + (targetPoliceZ - this.policeStartPos.z) * policeEase;

    // Hard clamp prevents officer from ever overlapping or walking past the player
    policeGroup.position.z = Math.max(targetPoliceZ, nextZ);
    policeGroup.position.x += (playerGroup.position.x - policeGroup.position.x) * Math.min(1, dt * 8);

    if (policeApproach < 1) {
      const sStride = this.elapsed * 16;
      policeRig.bodyGroup.position.y = Math.abs(Math.sin(sStride)) * 0.11;
      policeRig.leftLeg.rotation.x = Math.sin(sStride) * 0.72;
      policeRig.rightLeg.rotation.x = -Math.sin(sStride) * 0.72;
      policeRig.leftArm.rotation.x = -Math.sin(sStride) * 0.65;
      policeRig.rightArm.rotation.x = -0.8 + Math.sin(sStride) * 0.45;
      policeGroup.rotation.x = 0.14;
    } else {
      policeRig.bodyGroup.position.y *= 0.8;
      policeRig.leftLeg.rotation.x *= 0.75;
      policeRig.rightLeg.rotation.x *= 0.75;
      policeRig.leftArm.rotation.x = -0.4;
      policeRig.rightArm.rotation.x = -0.4;
      if (this.type === 'pothole') {
        // Lean forward peering down into the sinkhole!
        policeGroup.rotation.x = THREE.MathUtils.damp(policeGroup.rotation.x, 0.36, 9, dt);
      } else {
        policeGroup.rotation.x *= 0.85;
      }
    }

    if (t >= 1) {
      this.active = false;
      const cb = this.onComplete;
      this.onComplete = undefined;
      cb?.();
    }
  }
}
