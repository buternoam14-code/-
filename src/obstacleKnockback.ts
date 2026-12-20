import * as THREE from 'three';

interface FlyingObstacle {
  mesh: THREE.Object3D;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  rz: number;
  life: number;
}

export class ObstacleKnockback {
  private flying: FlyingObstacle[] = [];

  /** Launches an obstacle spinning off to the side when hit by the unstoppable skin */
  public knockAside(obstacle: THREE.Object3D, side?: -1 | 1): void {
    if (this.flying.some((f) => f.mesh === obstacle)) return;
    const dir = side ?? (Math.random() < 0.5 ? -1 : 1);
    this.flying.push({
      mesh: obstacle,
      vx: dir * (14 + Math.random() * 6),
      vy: 8 + Math.random() * 4,
      vz: -(6 + Math.random() * 4),
      rx: (Math.random() * 6 + 4) * dir,
      rz: (Math.random() * 8 + 4) * -dir,
      life: 0.9,
    });
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(30);
      }
    } catch {
      // Ignore unsupported vibration APIs
    }
  }

  /** Advance flying obstacle physics every frame */
  public update(dt: number): void {
    for (let i = this.flying.length - 1; i >= 0; i--) {
      const f = this.flying[i];
      f.life -= dt;
      f.mesh.position.x += f.vx * dt;
      f.mesh.position.y += f.vy * dt;
      f.mesh.position.z += f.vz * dt;
      f.vy -= 28 * dt;
      f.mesh.rotation.x += f.rx * dt;
      f.mesh.rotation.z += f.rz * dt;
      if (f.life <= 0) {
        f.mesh.visible = false;
        f.mesh.rotation.set(0, 0, 0);
        this.flying.splice(i, 1);
      }
    }
  }

  public clear(): void {
    for (const f of this.flying) {
      f.mesh.rotation.set(0, 0, 0);
    }
    this.flying = [];
  }
}
