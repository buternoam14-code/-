import * as THREE from 'three';

interface Particle {
  mesh: THREE.Mesh;
  vel: THREE.Vector3;
  rotSpeed: THREE.Vector3;
  life: number;
  maxLife: number;
  gravity: number;
  grow: boolean;
}

export class GameEffects {
  private readonly scene: THREE.Scene;
  private particles: Particle[] = [];
  private orbitingStars: Array<{ group: THREE.Group; life: number; maxLife: number }> = [];
  private shakeTime = 0;
  private shakeIntensity = 0;

  // Shared geometries for smooth mobile performance
  private readonly dustGeo = new THREE.DodecahedronGeometry(0.18, 0);
  private readonly starGeo = new THREE.OctahedronGeometry(0.14, 0);
  private readonly shardGeo = new THREE.BoxGeometry(0.14, 0.14, 0.06);

  constructor(scene: THREE.Scene) {
    this.scene = scene;
  }

  /** Trigger a short camera impact shake */
  public triggerShake(intensity = 0.25, duration = 0.22): void {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  /** Returns the per-frame camera shake offset and advances the shake timer */
  public getShakeOffset(dt: number): { x: number; y: number } {
    if (this.shakeTime <= 0) return { x: 0, y: 0 };
    this.shakeTime = Math.max(0, this.shakeTime - dt);
    const power = this.shakeTime > 0 ? this.shakeIntensity : 0;
    if (this.shakeTime === 0) this.shakeIntensity = 0;
    return {
      x: (Math.random() - 0.5) * power * 2,
      y: (Math.random() - 0.5) * power * 1.6,
    };
  }

  /** Soft expanding dust puffs for jumps, slides, crashes, or police braking */
  public spawnDustPuff(pos: THREE.Vector3, count = 7, color = '#e2e8f0'): void {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.85,
      });
      const mesh = new THREE.Mesh(this.dustGeo, mat);
      mesh.position.set(pos.x, Math.max(0.12, pos.y), pos.z);
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 1.8 + Math.random() * 2.2;
      this.scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(
          Math.cos(angle) * speed,
          1.2 + Math.random() * 1.8,
          Math.sin(angle) * speed,
        ),
        rotSpeed: new THREE.Vector3(2, 3, 2),
        life: 0.55,
        maxLife: 0.55,
        gravity: 2.5,
        grow: true,
      });
    }
  }

  /** 4 yellow comic stars orbiting above the runner's head on crash */
  public spawnCrashStars(targetPos: THREE.Vector3, duration = 1.1): void {
    const group = new THREE.Group();
    for (let i = 0; i < 4; i++) {
      const starMat = new THREE.MeshBasicMaterial({
        color: '#fde047',
        transparent: true,
        opacity: 1,
      });
      const star = new THREE.Mesh(this.starGeo, starMat);
      const a = (Math.PI * 2 * i) / 4;
      star.position.set(Math.cos(a) * 0.65, 0, Math.sin(a) * 0.65);
      group.add(star);
    }
    group.position.set(targetPos.x, Math.max(0.65, targetPos.y + 2.25), targetPos.z);
    this.scene.add(group);
    this.orbitingStars.push({ group, life: duration, maxLife: duration });
    this.triggerShake(0.32, 0.28);
  }

  /** Flying blue energy shards when the blue shield bubble absorbs a hit */
  public spawnShieldShatter(pos: THREE.Vector3, count = 14): void {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#38bdf8' : '#2563eb',
        transparent: true,
        opacity: 0.95,
      });
      const mesh = new THREE.Mesh(this.shardGeo, mat);
      mesh.position.set(pos.x, pos.y + 1.1, pos.z);
      this.scene.add(mesh);
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 5;
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(
          Math.cos(angle) * speed,
          2 + Math.random() * 4,
          Math.sin(angle) * speed,
        ),
        rotSpeed: new THREE.Vector3(Math.random() * 8, Math.random() * 8, Math.random() * 8),
        life: 0.6,
        maxLife: 0.6,
        gravity: 14,
        grow: false,
      });
    }
    this.triggerShake(0.22, 0.18);
  }

  /** Golden star sparkles when collecting a coffee cup */
  public spawnCoffeeSparkle(pos: THREE.Vector3, count = 6): void {
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? '#fde047' : '#f59e0b',
        transparent: true,
        opacity: 0.95,
      });
      const mesh = new THREE.Mesh(this.starGeo, mat);
      mesh.scale.setScalar(0.55);
      mesh.position.set(pos.x, pos.y + 0.15, pos.z);
      this.scene.add(mesh);
      const a = (Math.PI * 2 * i) / count;
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(
          Math.cos(a) * 2.2,
          2.4 + Math.random() * 1.4,
          Math.sin(a) * 2.2,
        ),
        rotSpeed: new THREE.Vector3(4, 5, 3),
        life: 0.4,
        maxLife: 0.4,
        gravity: 6,
        grow: false,
      });
    }
  }

  /** Advance active particle physics and orbiting comic stars */
  public update(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.vel.y -= p.gravity * dt;
      p.mesh.rotation.x += p.rotSpeed.x * dt;
      p.mesh.rotation.y += p.rotSpeed.y * dt;
      p.mesh.rotation.z += p.rotSpeed.z * dt;
      const ratio = Math.max(0, p.life / p.maxLife);
      const mat = p.mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = ratio;
      if (p.grow) {
        p.mesh.scale.setScalar(1 + (1 - ratio) * 1.25);
      } else {
        p.mesh.scale.setScalar(Math.max(0.05, ratio));
      }
      if (p.life <= 0) {
        this.scene.remove(p.mesh);
        mat.dispose();
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.orbitingStars.length - 1; i >= 0; i--) {
      const s = this.orbitingStars[i];
      s.life -= dt;
      s.group.rotation.y += dt * 5.2;
      s.group.position.y += Math.sin(s.life * 8) * dt * 0.25;
      const ratio = Math.max(0, s.life / s.maxLife);
      s.group.children.forEach((child) => {
        const m = (child as THREE.Mesh).material as THREE.MeshBasicMaterial;
        m.opacity = Math.min(1, ratio * 1.5);
      });
      if (s.life <= 0) {
        this.scene.remove(s.group);
        s.group.children.forEach((child) => {
          ((child as THREE.Mesh).material as THREE.Material).dispose();
        });
        this.orbitingStars.splice(i, 1);
      }
    }
  }

  public clear(): void {
    for (const p of this.particles) {
      this.scene.remove(p.mesh);
      (p.mesh.material as THREE.Material).dispose();
    }
    this.particles = [];
    for (const s of this.orbitingStars) {
      this.scene.remove(s.group);
      s.group.children.forEach((child) => {
        ((child as THREE.Mesh).material as THREE.Material).dispose();
      });
    }
    this.orbitingStars = [];
    this.shakeTime = 0;
    this.shakeIntensity = 0;
  }

  public dispose(): void {
    this.clear();
    this.dustGeo.dispose();
    this.starGeo.dispose();
    this.shardGeo.dispose();
  }
}
