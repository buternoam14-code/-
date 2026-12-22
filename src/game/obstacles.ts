import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { createShadowMesh, SharedModelAssets } from './models';

export type ObstacleType =
  | 'car'       // ניידת משטרה
  | 'barrier'   // עבודות בכביש (גשר גבוה)
  | 'wall'      // קיר חסימה — מעבר נתיב
  | 'cones'     // קונוסים — קפיצה
  | 'pothole'   // בור בכביש — קפיצה
  | 'truck'     // משאית עבודות — מעבר נתיב
  | 'highGate'  // מחסום גבוה — החלקה
  | 'bus'       // אוטובוס ישראלי בנת"צ — מעבר נתיב בלבד
  | 'minibus'   // מיניבוס ישראלי בנת"צ — מעבר נתיב בלבד
  | 'taxi';     // מונית ישראלית — קפיצה מעליה

export type DodgeMode = 'jump' | 'slide' | 'lane';

export const OBSTACLE_RULES: Record<ObstacleType, DodgeMode> = {
  car: 'jump',
  wall: 'lane',
  truck: 'lane',
  barrier: 'slide',
  cones: 'jump',
  pothole: 'jump',
  highGate: 'slide',
  bus: 'lane',
  minibus: 'lane',
  taxi: 'jump',
};

export interface ObstacleHitSpec {
  dodgeMode: DodgeMode;
  lane: number;
  z: number;
  halfW: number;
  halfD: number;
  clearHeight: number;
  clearanceBottom: number;
  hit: boolean;
}

export interface PlayerHitState {
  x: number;
  y: number;
  playerTop: number;
  isSliding: boolean;
}

export interface TruckHandle {
  root: THREE.Group;
  beaconLeftMat: THREE.MeshBasicMaterial;
  beaconRightMat: THREE.MeshBasicMaterial;
}

/**
 * Shared collision check matching the physical clearance of every obstacle:
 * - jump: cleared when player's bottom Y >= clearHeight
 * - slide: cleared when sliding under clearanceBottom
 * - lane: requires switching lanes
 */
export function checkObstacleHit(
  obs: ObstacleHitSpec,
  laneX: number,
  player: PlayerHitState,
): boolean {
  if (obs.hit) return false;
  const overlapZ = obs.z - obs.halfD < 0.46 && obs.z + obs.halfD > -0.46;
  const overlapX = Math.abs(player.x - laneX) < obs.halfW + 0.12;
  if (!overlapZ || !overlapX) return false;

  if (obs.dodgeMode === 'jump' && player.y >= obs.clearHeight) {
    return false;
  }
  if (obs.dodgeMode === 'slide' && (player.isSliding || player.playerTop <= obs.clearanceBottom + 0.1)) {
    return false;
  }
  return true;
}

/** Returns a random obstacle type across all 7 road obstacles with balanced gameplay weights */
export function pickRandomObstacleType(): ObstacleType {
  const r = Math.random();
  if (r < 0.20) return 'car';
  if (r < 0.35) return 'barrier';
  if (r < 0.47) return 'wall';
  if (r < 0.62) return 'cones';
  if (r < 0.74) return 'pothole';
  if (r < 0.87) return 'truck';
  return 'highGate';
}

export interface NewObstacleAssets {
  stripeTex: THREE.CanvasTexture;
  potholeTex: THREE.CanvasTexture;
  coneBaseGeo: THREE.BoxGeometry;
  coneBodyGeo: THREE.ConeGeometry;
  coneStripeGeo: THREE.CylinderGeometry;
  coneTipGeo: THREE.CylinderGeometry;
  coneBaseMat: THREE.MeshLambertMaterial;
  coneOrangeMat: THREE.MeshLambertMaterial;
  coneWhiteMat: THREE.MeshBasicMaterial;
  dispose: () => void;
}

function createRedWhiteStripeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, c.width, c.height);

  // Crisp slanted warning stripes matching the reference barrier gate
  ctx.fillStyle = '#dc2626';
  for (let x = -96; x < c.width + 96; x += 88) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 44, 0);
    ctx.lineTo(x + 12, c.height);
    ctx.lineTo(x - 32, c.height);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle top/bottom border bevel lines
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.fillRect(0, 0, c.width, 6);
  ctx.fillRect(0, c.height - 6, c.width, 6);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

function createCrackedPotholeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);

  // Soft dark asphalt apron halo
  const grad = ctx.createRadialGradient(128, 128, 42, 128, 128, 124);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.92)');
  grad.addColorStop(0.55, 'rgba(30, 41, 59, 0.85)');
  grad.addColorStop(0.82, 'rgba(51, 65, 85, 0.45)');
  grad.addColorStop(1, 'rgba(51, 65, 85, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Radiating jagged fracture cracks
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const angles = [0.2, 0.95, 1.75, 2.55, 3.3, 4.1, 4.95, 5.7];
  for (const a of angles) {
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 52, 128 + Math.sin(a) * 48);
    ctx.lineTo(128 + Math.cos(a + 0.14) * 86, 128 + Math.sin(a - 0.1) * 78);
    ctx.lineTo(128 + Math.cos(a - 0.08) * 116, 128 + Math.sin(a + 0.08) * 108);
    ctx.stroke();
  }

  // Deep ragged void center
  ctx.fillStyle = '#07090e';
  ctx.beginPath();
  ctx.moveTo(128, 56);
  ctx.lineTo(176, 72);
  ctx.lineTo(196, 118);
  ctx.lineTo(172, 174);
  ctx.lineTo(122, 192);
  ctx.lineTo(74, 168);
  ctx.lineTo(56, 116);
  ctx.lineTo(80, 74);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createNewObstacleAssets(maxAnisotropy: number): NewObstacleAssets {
  const stripeTex = createRedWhiteStripeTexture(maxAnisotropy);
  const potholeTex = createCrackedPotholeTexture(maxAnisotropy);

  const assets: NewObstacleAssets = {
    stripeTex,
    potholeTex,
    coneBaseGeo: new RoundedBoxGeometry(0.46, 0.08, 0.46, 1, 0.015),
    coneBodyGeo: new THREE.ConeGeometry(0.2, 0.72, 8),
    coneStripeGeo: new THREE.CylinderGeometry(0.088, 0.128, 0.17, 8),
    coneTipGeo: new THREE.CylinderGeometry(0.042, 0.06, 0.06, 8),
    coneBaseMat: new THREE.MeshLambertMaterial({ color: 0x1e293b }),
    coneOrangeMat: new THREE.MeshLambertMaterial({ color: 0xf97316, flatShading: true }),
    coneWhiteMat: new THREE.MeshBasicMaterial({ color: 0xf8fafc }),
    dispose: () => {
      assets.stripeTex.dispose();
      assets.potholeTex.dispose();
      assets.coneBaseGeo.dispose();
      assets.coneBodyGeo.dispose();
      assets.coneStripeGeo.dispose();
      assets.coneTipGeo.dispose();
      assets.coneBaseMat.dispose();
      assets.coneOrangeMat.dispose();
      assets.coneWhiteMat.dispose();
    },
  };

  return assets;
}

function buildConeMesh(obsAssets: NewObstacleAssets, scale = 1): THREE.Group {
  const cone = new THREE.Group();

  const base = new THREE.Mesh(obsAssets.coneBaseGeo, obsAssets.coneBaseMat);
  base.position.y = 0.04;
  cone.add(base);

  const body = new THREE.Mesh(obsAssets.coneBodyGeo, obsAssets.coneOrangeMat);
  body.position.y = 0.42;
  cone.add(body);

  const stripe = new THREE.Mesh(obsAssets.coneStripeGeo, obsAssets.coneWhiteMat);
  stripe.position.y = 0.46;
  cone.add(stripe);

  // Crisp secondary orange cap ring so the top matches the reference silhouette
  const tip = new THREE.Mesh(obsAssets.coneTipGeo, obsAssets.coneOrangeMat);
  tip.position.y = 0.74;
  cone.add(tip);

  if (scale !== 1) cone.scale.setScalar(scale);
  return cone;
}

/**
 * 1. Traffic Cones Cluster (קונוסים — קפיצה)
 * Dense staggered 8-cone low-poly cluster matching the attached reference card.
 */
export function createConesObstacle(
  shared: SharedModelAssets,
  obsAssets: NewObstacleAssets,
): THREE.Group {
  const g = new THREE.Group();
  const layout: Array<[number, number, number]> = [
    [-0.78, 0.48, 0.96],
    [0.0, 0.52, 1.02],
    [0.78, 0.48, 0.95],
    [-0.4, 0.0, 1.04],
    [0.4, 0.0, 1.0],
    [-0.76, -0.48, 0.96],
    [0.0, -0.46, 0.98],
    [0.76, -0.48, 0.94],
  ];
  for (const [cx, cz, s] of layout) {
    const c = buildConeMesh(obsAssets, s);
    c.position.set(cx, 0, cz);
    g.add(c);
  }
  const shadow = createShadowMesh(shared, 2.35, 1.75);
  g.add(shadow);
  return g;
}

/**
 * 2. Cracked Asphalt Pothole (בור בכביש — קפיצה)
 * Jagged dark sinkhole surrounded by broken concrete slabs and 4 warning cones.
 */
export function createPotholeObstacle(
  obsAssets: NewObstacleAssets,
): THREE.Group {
  const g = new THREE.Group();

  // Cracked apron decal plane with polygonOffset so zero Z-fighting against scrolling road
  const apronMat = new THREE.MeshBasicMaterial({
    map: obsAssets.potholeTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(2.45, 2.15), apronMat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.y = 0.025;
  apron.renderOrder = 2;
  g.add(apron);

  // Sculpted jagged broken asphalt rim slabs around crater perimeter
  const rimShape = new THREE.Shape();
  const outerPts: Array<[number, number]> = [
    [-1.08, -0.52], [-0.45, -0.92], [0.42, -0.88], [1.06, -0.48],
    [1.14, 0.24], [0.68, 0.86], [-0.18, 0.92], [-0.94, 0.56],
  ];
  rimShape.moveTo(outerPts[0][0], outerPts[0][1]);
  for (let i = 1; i < outerPts.length; i++) rimShape.lineTo(outerPts[i][0], outerPts[i][1]);
  rimShape.closePath();

  const hole = new THREE.Path();
  const innerPts: Array<[number, number]> = [
    [-0.72, -0.28], [-0.26, -0.58], [0.34, -0.54], [0.74, -0.18],
    [0.64, 0.36], [0.18, 0.58], [-0.42, 0.46], [-0.76, 0.14],
  ];
  hole.moveTo(innerPts[0][0], innerPts[0][1]);
  for (let i = 1; i < innerPts.length; i++) hole.lineTo(innerPts[i][0], innerPts[i][1]);
  hole.closePath();
  rimShape.holes.push(hole);

  const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
    depth: 0.075,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.02,
    bevelSegments: 1,
  });
  rimGeo.rotateX(-Math.PI / 2);
  const rimMat = new THREE.MeshLambertMaterial({ color: 0x475569, flatShading: true });
  const rimMesh = new THREE.Mesh(rimGeo, rimMat);
  rimMesh.position.y = 0.01;
  g.add(rimMesh);

  // Dark inner earthen crater wall ledges for believable 3D sinkhole depth
  const pitWallMat = new THREE.MeshLambertMaterial({ color: 0x2a231f, flatShading: true });
  const innerSlab = new THREE.Mesh(new THREE.CylinderGeometry(0.74, 0.56, 0.055, 8), pitWallMat);
  innerSlab.position.y = 0.03;
  g.add(innerSlab);

  const abyssMat = new THREE.MeshBasicMaterial({ color: 0x05070b });
  const abyss = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.46, 0.06, 8), abyssMat);
  abyss.position.y = 0.032;
  g.add(abyss);

  // 4 orange/white mini warning cones framing the crater corners like the reference
  const conePositions: Array<[number, number]> = [
    [-0.92, 0.56],
    [0.92, 0.52],
    [-0.86, -0.58],
    [0.86, -0.56],
  ];
  for (const [cx, cz] of conePositions) {
    const c = buildConeMesh(obsAssets, 0.72);
    c.position.set(cx, 0, cz);
    g.add(c);
  }

  return g;
}

/**
 * 3. Construction Dump Truck (משאית עבודות — מעבר נתיב בלבד!)
 * Chunky yellow-amber low-poly work truck facing +Z toward the approaching player.
 */
export function createConstructionTruckObstacle(shared: SharedModelAssets): TruckHandle {
  const g = new THREE.Group();

  const yellowMat = new THREE.MeshLambertMaterial({ color: 0xf59e0b, flatShading: true });
  const yellowBrightMat = new THREE.MeshLambertMaterial({ color: 0xfbbf24, flatShading: true });
  const yellowDarkMat = new THREE.MeshLambertMaterial({ color: 0xd97706, flatShading: true });
  const chassisMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
  const grilleMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
  const bedInteriorMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
  const hubMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });

  // Heavy dark chassis frame running full length
  const chassis = new THREE.Mesh(
    new RoundedBoxGeometry(1.94, 0.34, 4.15, 1, 0.05),
    chassisMat,
  );
  chassis.position.set(0, 0.54, 0);
  g.add(chassis);

  // Lower front bumper + rear bumper bar
  const frontBumper = new THREE.Mesh(
    new RoundedBoxGeometry(2.08, 0.28, 0.28, 1, 0.04),
    chassisMat,
  );
  frontBumper.position.set(0, 0.48, 2.02);
  g.add(frontBumper);

  // Front yellow cab (faces +Z)
  const hood = new THREE.Mesh(
    new RoundedBoxGeometry(1.88, 0.72, 1.05, 2, 0.07),
    yellowBrightMat,
  );
  hood.position.set(0, 1.02, 1.48);
  g.add(hood);

  const cab = new THREE.Mesh(
    new RoundedBoxGeometry(1.92, 1.38, 1.24, 2, 0.08),
    yellowMat,
  );
  cab.position.set(0, 1.48, 0.78);
  g.add(cab);

  // Dark tinted wraparound windshield + side cab windows
  const frontGlass = new THREE.Mesh(
    new RoundedBoxGeometry(1.66, 0.62, 0.08, 1, 0.02),
    shared.glassMat,
  );
  frontGlass.position.set(0, 1.72, 1.38);
  g.add(frontGlass);

  for (const sx of [-0.95, 0.95]) {
    const sideGlass = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.54, 0.84),
      shared.glassMat,
    );
    sideGlass.position.set(sx, 1.72, 0.8);
    g.add(sideGlass);

    // Side wing mirrors
    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.28, 0.16), chassisMat);
    mirror.position.set(sx * 1.12, 1.66, 1.15);
    g.add(mirror);
  }

  // Front radiator grille slats + bright rectangular headlights
  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.42, 0.08), grilleMat);
  grille.position.set(0, 0.98, 2.01);
  g.add(grille);
  for (const gy of [0.88, 0.98, 1.08]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.035, 0.09), chassisMat);
    slat.position.set(0, gy, 2.02);
    g.add(slat);
  }
  for (const hx of [-0.74, 0.74]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.2, 0.09), shared.headlightMat);
    hl.position.set(hx, 0.92, 2.01);
    g.add(hl);
  }

  // Flashing amber roof lightbar matching reference truck
  const barMount = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.09, 0.28), chassisMat);
  barMount.position.set(0, 2.21, 0.85);
  g.add(barMount);

  const beaconLeftMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const beaconRightMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const beaconL = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.18, 0.24, 1, 0.04), beaconLeftMat);
  beaconL.position.set(-0.34, 2.33, 0.85);
  const beaconR = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.18, 0.24, 1, 0.04), beaconRightMat);
  beaconR.position.set(0.34, 2.33, 0.85);
  g.add(beaconL, beaconR);

  // Open yellow dump bed behind cab (-Z) with hollow dark floor & structural side walls
  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.24, 2.28), bedInteriorMat);
  bedFloor.position.set(0, 0.82, -0.96);
  g.add(bedFloor);

  for (const sx of [-0.94, 0.94]) {
    const sideWall = new THREE.Mesh(
      new RoundedBoxGeometry(0.16, 0.92, 2.32, 1, 0.03),
      yellowMat,
    );
    sideWall.position.set(sx, 1.32, -0.96);
    g.add(sideWall);

    // Subtle vertical dump-bed ribs
    for (const rz of [-1.72, -0.96, -0.2]) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.84, 0.12), yellowDarkMat);
      rib.position.set(sx, 1.3, rz);
      g.add(rib);
    }
  }

  // Front bulkhead shield rising cleanly behind cab + rear tailgate
  const headboard = new THREE.Mesh(new THREE.BoxGeometry(2.04, 1.2, 0.16), yellowDarkMat);
  headboard.position.set(0, 1.48, 0.16);
  g.add(headboard);

  const tailgate = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.88, 0.16), yellowDarkMat);
  tailgate.position.set(0, 1.3, -2.06);
  g.add(tailgate);

  // 4 chunky wheels with silver hubs
  const hubGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.34, 8);
  for (const wx of [-0.96, 0.96]) {
    for (const wz of [-1.26, 1.28]) {
      const wheel = new THREE.Mesh(shared.wheelGeo, shared.wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.scale.set(1.06, 1.15, 1.06);
      wheel.position.set(wx, 0.38, wz);
      g.add(wheel);

      const hub = new THREE.Mesh(hubGeo, hubMat);
      hub.rotation.z = Math.PI / 2;
      hub.position.set(wx, 0.38, wz);
      g.add(hub);
    }
  }

  const shadow = createShadowMesh(shared, 2.5, 4.7);
  g.add(shadow);

  return { root: g, beaconLeftMat, beaconRightMat };
}

/**
 * 4. High Red-and-White Striped Barrier Gate (מחסום גבוה — החלקה מתחת בלבד!)
 * Two beveled grey concrete pillars supporting a crisp diagonal red-white horizontal bar.
 */
export function createHighGateObstacle(
  shared: SharedModelAssets,
  obsAssets: NewObstacleAssets,
): THREE.Group {
  const g = new THREE.Group();

  const pillarMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8, flatShading: true });
  const baseMat = new THREE.MeshLambertMaterial({ color: 0x64748b, flatShading: true });
  const clampRedMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
  const barMat = new THREE.MeshBasicMaterial({ map: obsAssets.stripeTex });

  for (const sx of [-1.14, 1.14]) {
    // Wide beveled concrete foot plinth grounded on y = 0
    const foot = new THREE.Mesh(
      new RoundedBoxGeometry(0.56, 0.24, 0.56, 1, 0.04),
      baseMat,
    );
    foot.position.set(sx, 0.12, 0);
    g.add(foot);

    // Upright concrete gate column
    const post = new THREE.Mesh(
      new RoundedBoxGeometry(0.32, 2.02, 0.34, 1, 0.035),
      pillarMat,
    );
    post.position.set(sx, 1.18, 0);
    g.add(post);

    // Flat top cap bevel
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.4), baseMat);
    cap.position.set(sx, 2.22, 0);
    g.add(cap);

    // Red end clamp holding the horizontal striped barrier bar
    const clamp = new THREE.Mesh(new RoundedBoxGeometry(0.18, 0.46, 0.42, 1, 0.03), clampRedMat);
    clamp.position.set(sx + (sx < 0 ? -0.14 : 0.14), 1.54, 0);
    g.add(clamp);
  }

  // Horizontal red-and-white diagonal striped gate bar (bottom at y = 1.35 -> generous slide clearance!)
  const bar = new THREE.Mesh(
    new THREE.BoxGeometry(2.44, 0.38, 0.2),
    [clampRedMat, clampRedMat, barMat, barMat, barMat, barMat],
  );
  bar.position.set(0, 1.54, 0);
  g.add(bar);

  const shadow = createShadowMesh(shared, 2.75, 0.95);
  g.add(shadow);

  return g;
}
