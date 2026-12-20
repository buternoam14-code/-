import * as THREE from 'three';

function createMagnetEmblemTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  // Soft amber-orange radial glow behind the magnet emblem
  const glow = ctx.createRadialGradient(64, 64, 16, 64, 64, 58);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.58)');
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(64, 66);
  ctx.lineWidth = 18;
  ctx.lineCap = 'butt';

  // Red horseshoe body
  ctx.strokeStyle = '#EF4444';
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, Math.PI, false);
  ctx.moveTo(-26, 0);
  ctx.lineTo(-26, -24);
  ctx.moveTo(26, 0);
  ctx.lineTo(26, -24);
  ctx.stroke();

  // Metallic silver tips
  ctx.strokeStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.moveTo(-26, -24);
  ctx.lineTo(-26, -36);
  ctx.moveTo(26, -24);
  ctx.lineTo(26, -36);
  ctx.stroke();

  ctx.restore();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

export interface CoffeeCupLike {
  mesh: THREE.Object3D;
  collected?: boolean;
}

export interface CoffeeMagnetOptions {
  duration?: number;
  pullRadius?: number;
  collectRadius?: number;
  pullSpeed?: number;
}

export class CoffeeMagnet {
  public readonly group = new THREE.Group();

  private readonly emblem: THREE.Sprite;
  private readonly emblemMat: THREE.SpriteMaterial;
  private readonly ring: THREE.Mesh;
  private readonly ringMat: THREE.MeshBasicMaterial;
  private readonly defaultDuration: number;
  private duration: number;
  private readonly pullRadius: number;
  private readonly collectRadius: number;
  private readonly pullSpeed: number;
  private remaining = 0;
  private elapsed = 0;
  private readonly targetPos = new THREE.Vector3();

  constructor(options?: CoffeeMagnetOptions) {
    this.defaultDuration = options?.duration ?? 6;
    this.duration = this.defaultDuration;
    this.pullRadius = options?.pullRadius ?? 12;
    this.collectRadius = options?.collectRadius ?? 1.25;
    this.pullSpeed = options?.pullSpeed ?? 22;

    // Floating magnet emblem at upper-left side of character (clearly visible from behind)
    this.emblemMat = new THREE.SpriteMaterial({
      map: createMagnetEmblemTexture(),
      transparent: true,
      depthWrite: false,
    });
    this.emblem = new THREE.Sprite(this.emblemMat);
    this.emblem.scale.set(0.55, 0.55, 1);
    this.emblem.position.set(-0.72, 1.95, 0);
    this.emblem.renderOrder = 18;
    this.group.add(this.emblem);

    // Thin pulsing golden energy ring around the runner's feet
    const ringGeo = new THREE.RingGeometry(0.85, 1.02, 32);
    ringGeo.rotateX(-Math.PI / 2);
    this.ringMat = new THREE.MeshBasicMaterial({
      color: '#FBBF24',
      transparent: true,
      opacity: 0.65,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.ring = new THREE.Mesh(ringGeo, this.ringMat);
    this.ring.position.y = 0.08;
    this.ring.renderOrder = 5;
    this.group.add(this.ring);

    this.group.visible = false;
  }

  public attachTo(playerGroup: THREE.Object3D): void {
    playerGroup.add(this.group);
  }

  public isActive(): boolean {
    return this.remaining > 0;
  }

  public getRemainingSeconds(): number {
    return Math.max(0, this.remaining);
  }

  public getRemainingRatio(): number {
    return Math.max(0, Math.min(1, this.remaining / Math.max(0.001, this.duration)));
  }

  public activate(durationOverride?: number): void {
    this.duration = durationOverride ?? this.defaultDuration;
    this.remaining = this.duration;
    this.group.visible = true;
    this.emblemMat.opacity = 1;
    this.ringMat.opacity = 0.65;
  }

  public deactivate(): void {
    this.remaining = 0;
    this.group.visible = false;
  }

  /**
   * Sync visual animation (hovering emblem, pulsing ring, 1.5s warning blink)
   * when the runner engine drives coffee cup pulling directly with pooled objects.
   */
  public syncVisuals(dt: number, remainingSeconds: number, suppressed = false): void {
    this.remaining = Math.max(0, remainingSeconds);
    if (this.remaining <= 0 || suppressed) {
      this.group.visible = false;
      return;
    }

    this.elapsed += dt;
    this.group.visible = true;

    this.emblem.position.y = 1.95 + Math.sin(this.elapsed * 5.0) * 0.08;
    const pulse = 1 + Math.sin(this.elapsed * 6.0) * 0.08;
    this.ring.scale.setScalar(pulse);

    const warningBlink =
      this.remaining < 1.5 ? (Math.sin(this.elapsed * 18.0) > 0 ? 1 : 0.35) : 1;
    this.emblemMat.opacity = warningBlink;
    this.ringMat.opacity = 0.65 * warningBlink;
  }

  /**
   * Pulls any uncollected coffee cups within pullRadius towards the player.
   */
  public update(
    dt: number,
    playerWorldPos: THREE.Vector3,
    coffeeCups: CoffeeCupLike[],
    onCollect?: (cup: CoffeeCupLike) => void,
  ): void {
    if (this.remaining <= 0) return;
    this.remaining -= dt;
    if (this.remaining <= 0) {
      this.deactivate();
      return;
    }

    this.syncVisuals(dt, this.remaining, false);

    this.targetPos.set(playerWorldPos.x, playerWorldPos.y + 1.0, playerWorldPos.z);
    for (const cup of coffeeCups) {
      if (cup.collected || !cup.mesh.visible) continue;
      const dist = cup.mesh.position.distanceTo(this.targetPos);
      if (dist > this.pullRadius) continue;
      if (dist <= this.collectRadius) {
        cup.collected = true;
        cup.mesh.visible = false;
        onCollect?.(cup);
        continue;
      }
      const step = Math.min(1, (this.pullSpeed * dt) / Math.max(dist, 0.001));
      cup.mesh.position.lerp(this.targetPos, step);
    }
  }

  public dispose(): void {
    this.ring.geometry.dispose();
    this.ringMat.dispose();
    this.emblemMat.map?.dispose();
    this.emblemMat.dispose();
  }
}
