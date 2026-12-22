import * as THREE from 'three';

export const GOLDEN_COFFEE_VALUE = 5;          // ×5 a regular coffee cup
export const GOLDEN_SPAWN_MIN_SEC = 40;        // Minimum seconds between spawns
export const GOLDEN_SPAWN_MAX_SEC = 110;       // Maximum seconds between spawns
export const GOLDEN_SPAWN_CHANCE = 1;          // Guaranteed spawn when cooldown expires

export interface GoldenCoffeeInstance {
  group: THREE.Group;
  ring: THREE.Mesh;
  sparkles: THREE.Mesh[];
  steam: THREE.Mesh[];
  baseY: number;
  age: number;
}

/** Creates a glowing coffee bean canvas texture for the sleeve emblem */
function createBeanTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);

  ctx.save();
  ctx.translate(64, 64);
  ctx.rotate(-0.25);

  // Warm glow behind the bean
  const glow = ctx.createRadialGradient(0, 0, 8, 0, 0, 52);
  glow.addColorStop(0, 'rgba(255, 224, 115, 0.9)');
  glow.addColorStop(1, 'rgba(255, 190, 40, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 52, 0, Math.PI * 2);
  ctx.fill();

  // Coffee bean silhouette
  ctx.fillStyle = '#fde68a';
  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Center crease
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -26);
  ctx.bezierCurveTo(10, -8, -10, 8, 0, 26);
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** Creates a rare Low-Poly 3D golden coffee cup collectible */
export function createGoldenCoffeeMesh(): GoldenCoffeeInstance {
  const group = new THREE.Group();

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xb45309,
    emissiveIntensity: 0.45,
    metalness: 0.85,
    roughness: 0.22,
    flatShading: true,
  });

  const lidMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.35,
    metalness: 0.65,
    roughness: 0.2,
    flatShading: true,
  });

  const sleeveMat = new THREE.MeshStandardMaterial({
    color: 0x92400e,
    emissive: 0x78350f,
    emissiveIntensity: 0.35,
    metalness: 0.55,
    roughness: 0.45,
    flatShading: true,
  });

  // Low-Poly faceted cup body
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.29, 1.05, 10),
    goldMat,
  );
  body.position.y = 0.65;
  group.add(body);

  // Bronze-gold heat sleeve
  const sleeve = new THREE.Mesh(
    new THREE.CylinderGeometry(0.395, 0.34, 0.42, 10),
    sleeveMat,
  );
  sleeve.position.y = 0.62;
  group.add(sleeve);

  // Glowing coffee bean emblem front & back
  const beanMat = new THREE.MeshBasicMaterial({
    map: createBeanTexture(),
    transparent: true,
    depthWrite: false,
  });
  const beanFront = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.38), beanMat);
  beanFront.position.set(0, 0.62, 0.385);
  group.add(beanFront);

  const beanBack = beanFront.clone();
  beanBack.position.z = -0.385;
  beanBack.rotation.y = Math.PI;
  group.add(beanBack);

  // Two-tier golden-white lid
  const lidRim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.47, 0.46, 0.13, 10),
    lidMat,
  );
  lidRim.position.y = 1.22;
  group.add(lidRim);

  const lidTop = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 0.43, 0.12, 10),
    lidMat,
  );
  lidTop.position.y = 1.33;
  group.add(lidTop);

  // Small sip hole
  const hole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, 0.04, 6),
    new THREE.MeshBasicMaterial({ color: 0x451a03 }),
  );
  hole.position.set(0.16, 1.385, 0.12);
  group.add(hole);

  // Floating golden energy ring underneath the cup
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.045, 8, 24),
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.92,
    }),
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.08;
  group.add(ring);

  // Orbiting gold sparkles
  const sparkles: THREE.Mesh[] = [];
  const sparkleMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const sparkleGeo = new THREE.OctahedronGeometry(0.07, 0);
  for (let i = 0; i < 6; i++) {
    const s = new THREE.Mesh(sparkleGeo, sparkleMat);
    const angle = (i / 6) * Math.PI * 2;
    s.position.set(Math.cos(angle) * 0.72, 0.45 + (i % 3) * 0.35, Math.sin(angle) * 0.72);
    s.userData = { angle, heightOffset: (i % 3) * 0.32, speed: 1.6 + (i % 2) * 0.5 };
    group.add(s);
    sparkles.push(s);
  }

  // Rising Low-Poly steam wisps
  const steam: THREE.Mesh[] = [];
  const steamMat = new THREE.MeshBasicMaterial({
    color: 0xfde68a,
    transparent: true,
    opacity: 0.55,
  });
  for (let i = 0; i < 3; i++) {
    const wisp = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), steamMat.clone());
    wisp.position.set((i - 1) * 0.14, 1.55 + i * 0.22, 0);
    wisp.userData = { phase: i * 1.1 };
    group.add(wisp);
    steam.push(wisp);
  }

  return { group, ring, sparkles, steam, baseY: 0.35, age: 0 };
}

/** Per-frame animation (spin, hover, pulsing ring, orbiting sparkles, rising steam) */
export function updateGoldenCoffee(item: GoldenCoffeeInstance, dt: number): void {
  item.age += dt;
  item.group.rotation.y += dt * 2.1;
  item.group.position.y = item.baseY + Math.sin(item.age * 3.2) * 0.14;

  // Pulse the energy ring
  const pulse = 1 + Math.sin(item.age * 4.5) * 0.08;
  item.ring.scale.set(pulse, pulse, 1);

  // Orbit sparkles around the cup
  for (const s of item.sparkles) {
    const a = s.userData.angle + item.age * s.userData.speed;
    s.position.set(
      Math.cos(a) * 0.72,
      0.55 + s.userData.heightOffset + Math.sin(item.age * 3 + a) * 0.12,
      Math.sin(a) * 0.72,
    );
    s.rotation.y += dt * 3;
    const sc = 0.7 + Math.abs(Math.sin(item.age * 4 + a)) * 0.6;
    s.scale.setScalar(sc);
  }

  // Loop rising steam wisps
  for (const w of item.steam) {
    const t = (item.age * 0.75 + w.userData.phase) % 1;
    w.position.y = 1.48 + t * 0.75;
    w.position.x = Math.sin(t * Math.PI * 2 + w.userData.phase) * 0.14;
    w.scale.setScalar(0.6 + t * 0.7);
    (w.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.6;
  }
}

/** Controls rare golden coffee spawn cadence (every 30–45 seconds, 8% chance + guarantee after +10s) */
export class GoldenCoffeeSpawner {
  private cooldown = this.nextCooldown();

  private nextCooldown(): number {
    return (
      GOLDEN_SPAWN_MIN_SEC +
      Math.random() * (GOLDEN_SPAWN_MAX_SEC - GOLDEN_SPAWN_MIN_SEC)
    );
  }

  shouldSpawn(dt: number): boolean {
    this.cooldown -= dt;
    if (this.cooldown <= 0) {
      if (Math.random() <= GOLDEN_SPAWN_CHANCE || this.cooldown < -10) {
        this.cooldown = this.nextCooldown();
        return true;
      }
      this.cooldown = 4; // Re-check in 4 seconds
    }
    return false;
  }

  reset(): void {
    this.cooldown = this.nextCooldown();
  }
}
