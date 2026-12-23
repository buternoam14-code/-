import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ProceduralTextures } from './textures';
import { POLICE_CAR_HEIGHT, PowerUpType, ROAD_WIDTH, WALL_HEIGHT } from './types';
import { ShieldBubbleController } from './shieldEffect';

export interface CharacterSkinMats {
  torso: THREE.MeshStandardMaterial;
  torsoFrontMat: THREE.MeshStandardMaterial;
  torsoBackMat: THREE.MeshStandardMaterial;
  torsoDecalsGroup: THREE.Group;
  collar: THREE.MeshStandardMaterial;
  pelvis: THREE.MeshStandardMaterial;
  belt: THREE.MeshStandardMaterial;
  beltGroup: THREE.Group;
  sleeves: THREE.MeshStandardMaterial[];
  armLowers: THREE.MeshStandardMaterial[];
  handMats: THREE.MeshStandardMaterial[];
  armCuffs: THREE.MeshStandardMaterial[];
  armCuffMeshes: THREE.Mesh[];
  wristbandMeshes: THREE.Mesh[];
  legUppers: THREE.MeshStandardMaterial[];
  legLowers: THREE.MeshStandardMaterial[];
  cap: THREE.MeshStandardMaterial;
  capBrim: THREE.MeshStandardMaterial;
  capTopTrim: THREE.MeshStandardMaterial;
  headbandMat: THREE.MeshStandardMaterial;
  headbandTailsGroup: THREE.Group;
  shoes: THREE.MeshStandardMaterial[];
  shoeSoles: THREE.MeshStandardMaterial[];
  ankleCuffs: THREE.MeshStandardMaterial[];
  accents: THREE.MeshStandardMaterial[];
  signFaceMat: THREE.MeshBasicMaterial;
  signEdgeMat: THREE.MeshStandardMaterial;
  backpackGroup: THREE.Group;
  astroPackGroup: THREE.Group;
  astroChestGroup: THREE.Group;
  astroStripesMeshes: THREE.Mesh[];
  turquoiseStripesMeshes: THREE.Mesh[];
  beachSandalMeshes: THREE.Mesh[];
  shoeLacesMats: THREE.MeshStandardMaterial[];
  chefScarfGroup: THREE.Group;
  ninjaSashGroup: THREE.Group;
  capGroup: THREE.Group;
  capButtonMat: THREE.MeshStandardMaterial;
  capBackStrapMat: THREE.MeshStandardMaterial;
  hairTuftsGroup: THREE.Group;
  ponytailGroup: THREE.Group;
  sportyHairGroup: THREE.Group;
  headbandGroup: THREE.Group;
  chefHatGroup: THREE.Group;
  beachGlassesGroup: THREE.Group;
  richGlassesGroup: THREE.Group;
  ninjaMaskGroup: THREE.Group;
  astronautHelmetGroup: THREE.Group;
  bibiHairGroup: THREE.Group;
}

export interface CharacterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftForearm?: THREE.Group;
  rightForearm?: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftShin?: THREE.Group;
  rightShin?: THREE.Group;
  signPivot?: THREE.Group;
  shieldAura?: THREE.Object3D;
  shieldController?: ShieldBubbleController;
  skinMats?: CharacterSkinMats;
  faceMat?: THREE.MeshStandardMaterial;
  shadow: THREE.Mesh;
}

export interface PoliceCarHandle {
  root: THREE.Group;
  redMat: THREE.MeshBasicMaterial;
  blueMat: THREE.MeshBasicMaterial;
}

export interface MovingCarHandle {
  root: THREE.Group;
  wheels: THREE.Mesh[];
}

export interface SharedModelAssets {
  shadowPlaneGeo: THREE.PlaneGeometry;
  shadowMat: THREE.MeshBasicMaterial;
  coffeeCupGeo: THREE.CylinderGeometry;
  coffeeCupMat: THREE.MeshLambertMaterial;
  coffeeLidGeo: THREE.CylinderGeometry;
  coffeeLidMat: THREE.MeshLambertMaterial;
  coffeeHaloGeo: THREE.RingGeometry;
  coffeeHaloMat: THREE.MeshBasicMaterial;
  wheelGeo: THREE.CylinderGeometry;
  wheelMat: THREE.MeshLambertMaterial;
  glassMat: THREE.MeshLambertMaterial;
  headlightMat: THREE.MeshBasicMaterial;
  taillightMat: THREE.MeshBasicMaterial;
  bumperMat: THREE.MeshLambertMaterial;
  carBodyGeo: THREE.BoxGeometry;
  carCabinGeo: THREE.BoxGeometry;
  carSideGlassGeo: THREE.BoxGeometry;
  carHeadlightGeo: THREE.BoxGeometry;
  carBumperGeo: THREE.BoxGeometry;
  carColors: THREE.MeshLambertMaterial[];
  gantryPostGeo: THREE.BoxGeometry;
  gantryPostMat: THREE.MeshLambertMaterial;
  gantryFootGeo: THREE.BoxGeometry;
  gantryFootMat: THREE.MeshLambertMaterial;
  gantryBeamGeo: THREE.BoxGeometry;
  gantryBeamMat: THREE.MeshLambertMaterial;
  gantryCapGeo: THREE.BoxGeometry;
  wallGeo: THREE.BoxGeometry;
  wallFrontMat: THREE.MeshLambertMaterial;
  wallSideMat: THREE.MeshLambertMaterial;
  wallCapGeo: THREE.BoxGeometry;
  wallCapMat: THREE.MeshLambertMaterial;
  dispose: () => void;
}

export function createSharedAssets(textures: ProceduralTextures): SharedModelAssets {
  const carHexes = [0xe11d48, 0x2563eb, 0xf8fafc, 0xfacc15, 0x10b981, 0x64748b];
  const carColors = carHexes.map((c) => new THREE.MeshLambertMaterial({ color: c }));

  const assets: SharedModelAssets = {
    shadowPlaneGeo: new THREE.PlaneGeometry(1, 1),
    shadowMat: new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.62,
    }),

    // Combined cup + sleeve = 1 mesh!
    coffeeCupGeo: new THREE.CylinderGeometry(0.24, 0.17, 0.58, 10),
    coffeeCupMat: new THREE.MeshLambertMaterial({ map: textures.coffeeCupFull }),
    coffeeLidGeo: new THREE.CylinderGeometry(0.27, 0.26, 0.12, 10),
    coffeeLidMat: new THREE.MeshLambertMaterial({ color: 0x292524 }),
    coffeeHaloGeo: new THREE.RingGeometry(0.34, 0.49, 16),
    coffeeHaloMat: new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
    }),

    wheelGeo: new THREE.CylinderGeometry(0.36, 0.36, 0.26, 8),
    wheelMat: new THREE.MeshLambertMaterial({ color: 0x18181b }),
    glassMat: new THREE.MeshLambertMaterial({ color: 0x1e293b }),
    headlightMat: new THREE.MeshBasicMaterial({ color: 0xfef9c3 }),
    taillightMat: new THREE.MeshBasicMaterial({ color: 0xef4444 }),
    bumperMat: new THREE.MeshLambertMaterial({ color: 0x1f2937 }),

    carBodyGeo: new THREE.BoxGeometry(2.05, 0.78, 4.3),
    carCabinGeo: new THREE.BoxGeometry(1.78, 0.74, 2.35),
    carSideGlassGeo: new THREE.BoxGeometry(1.82, 0.46, 2.41),
    carHeadlightGeo: new THREE.BoxGeometry(0.42, 0.2, 0.08),
    carBumperGeo: new THREE.BoxGeometry(2.1, 0.24, 0.18),
    carColors,

    gantryPostGeo: new THREE.BoxGeometry(0.18, 2.75, 0.18),
    gantryPostMat: new THREE.MeshLambertMaterial({ color: 0x334155 }),
    gantryFootGeo: new THREE.BoxGeometry(0.42, 0.22, 0.65),
    gantryFootMat: new THREE.MeshLambertMaterial({ color: 0xfacc15 }),
    gantryBeamGeo: new THREE.BoxGeometry(2.58, 1.02, 0.32),
    gantryBeamMat: new THREE.MeshLambertMaterial({ map: textures.gantryStripes }),
    gantryCapGeo: new THREE.BoxGeometry(2.68, 0.12, 0.4),

    wallGeo: new THREE.BoxGeometry(2.52, WALL_HEIGHT, 0.72),
    wallFrontMat: new THREE.MeshLambertMaterial({ map: textures.wallFront }),
    wallSideMat: new THREE.MeshLambertMaterial({ color: 0x64748b }),
    wallCapGeo: new THREE.BoxGeometry(2.66, 0.18, 0.88),
    wallCapMat: new THREE.MeshLambertMaterial({ color: 0x475569 }),

    dispose: () => {
      assets.shadowPlaneGeo.dispose();
      assets.shadowMat.dispose();
      assets.coffeeCupGeo.dispose();
      assets.coffeeCupMat.dispose();
      assets.coffeeLidGeo.dispose();
      assets.coffeeLidMat.dispose();
      assets.coffeeHaloGeo.dispose();
      assets.coffeeHaloMat.dispose();
      assets.wheelGeo.dispose();
      assets.wheelMat.dispose();
      assets.glassMat.dispose();
      assets.headlightMat.dispose();
      assets.taillightMat.dispose();
      assets.bumperMat.dispose();
      assets.carBodyGeo.dispose();
      assets.carCabinGeo.dispose();
      assets.carSideGlassGeo.dispose();
      assets.carHeadlightGeo.dispose();
      assets.carBumperGeo.dispose();
      assets.carColors.forEach((m) => m.dispose());
      assets.gantryPostGeo.dispose();
      assets.gantryPostMat.dispose();
      assets.gantryFootGeo.dispose();
      assets.gantryFootMat.dispose();
      assets.gantryBeamGeo.dispose();
      assets.gantryBeamMat.dispose();
      assets.gantryCapGeo.dispose();
      assets.wallGeo.dispose();
      assets.wallFrontMat.dispose();
      assets.wallSideMat.dispose();
      assets.wallCapGeo.dispose();
      assets.wallCapMat.dispose();
    },
  };

  return assets;
}

export function createShadowMesh(shared: SharedModelAssets, width: number, depth: number): THREE.Mesh {
  const mesh = new THREE.Mesh(shared.shadowPlaneGeo, shared.shadowMat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.scale.set(width, depth, 1);
  mesh.position.y = 0.025;
  mesh.renderOrder = 1;
  return mesh;
}

/**
 * Clean 2-joint Blocky Low-Poly limb built with RoundedBoxGeometry so
 * elbows/knees bend naturally during the run cycle while preserving crisp toy bevels.
 */
function makeBlockyLimb(options: {
  upperColor: number;
  lowerColor: number;
  cuffColor?: number;
  shoeColor: number;
  shoeAccentColor?: number;
  soleColor?: number;
  width: number;
  length: number;
  isLeg: boolean;
  isBoot?: boolean;
  wristbandColor?: number;
}): { pivot: THREE.Group; lowerPivot: THREE.Group } {
  const {
    upperColor,
    lowerColor,
    cuffColor,
    shoeColor,
    shoeAccentColor = 0xf8fafc,
    soleColor = 0xf8fafc,
    width,
    length,
    isLeg,
    isBoot = false,
    wristbandColor,
  } = options;

  const pivot = new THREE.Group();
  const upperMat = new THREE.MeshStandardMaterial({ color: upperColor, roughness: 0.72, metalness: 0.04 });
  const lowerMat = new THREE.MeshStandardMaterial({ color: lowerColor, roughness: isLeg ? 0.7 : 0.64, metalness: 0.03 });
  pivot.userData.upperMat = upperMat;
  pivot.userData.lowerMat = lowerMat;

  const halfLen = length * 0.5;
  const r = width * 0.28;

  // Upper segment (shoulder->elbow or hip->knee)
  const upper = new THREE.Mesh(
    new RoundedBoxGeometry(width, halfLen + 0.04, width * 0.96, 3, r),
    upperMat,
  );
  upper.position.y = -halfLen * 0.48;
  pivot.add(upper);

  if (cuffColor !== undefined) {
    const cuffMat = new THREE.MeshStandardMaterial({ color: cuffColor, roughness: 0.62, metalness: 0.08 });
    const cuff = new THREE.Mesh(
      new RoundedBoxGeometry(width * 1.07, 0.065, width * 1.03, 3, width * 0.12),
      cuffMat,
    );
    cuff.position.y = -halfLen * 0.88;
    pivot.add(cuff);
    pivot.userData.cuffMat = cuffMat;
    pivot.userData.cuffMesh = cuff;
  }

  // Articulated lower segment pivot (elbow / knee)
  const lowerPivot = new THREE.Group();
  lowerPivot.position.set(0, -halfLen, 0);
  pivot.add(lowerPivot);

  const lower = new THREE.Mesh(
    new RoundedBoxGeometry(width * 0.88, halfLen + 0.02, width * 0.86, 3, width * 0.24),
    lowerMat,
  );
  lower.position.y = -halfLen * 0.46;
  lowerPivot.add(lower);

  if (isLeg) {
    // Ankle cuff / boot collar
    const ankleCuffMat = new THREE.MeshStandardMaterial({
      color: isBoot ? shoeColor : shoeAccentColor,
      roughness: 0.52,
      metalness: 0.08,
    });
    const ankleCuff = new THREE.Mesh(
      new RoundedBoxGeometry(width * 0.98, 0.068, width * 0.96, 3, width * 0.14),
      ankleCuffMat,
    );
    ankleCuff.position.y = -halfLen * 0.82;
    lowerPivot.add(ankleCuff);
    pivot.userData.ankleCuffMat = ankleCuffMat;

    const shoeMat = new THREE.MeshStandardMaterial({
      color: shoeColor,
      roughness: 0.36,
      metalness: 0.1,
    });
    pivot.userData.shoeMat = shoeMat;

    // Smooth vinyl-toy sneaker / boot
    const bootH = isBoot ? 0.17 : 0.145;
    const shoe = new THREE.Mesh(
      new RoundedBoxGeometry(width * 1.12, bootH, width * 1.62, 3, width * 0.22),
      shoeMat,
    );
    shoe.position.set(0, -halfLen - 0.01, -width * 0.26);
    lowerPivot.add(shoe);

    // Crisp white sole (or custom skin sole / dark tread on officer boots)
    const soleMat = new THREE.MeshStandardMaterial({
      color: soleColor,
      roughness: 0.48,
      metalness: 0.06,
    });
    const sole = new THREE.Mesh(
      new RoundedBoxGeometry(width * 1.18, 0.055, width * 1.68, 3, width * 0.1),
      soleMat,
    );
    sole.position.set(0, -halfLen - bootH * 0.48, -width * 0.26);
    lowerPivot.add(sole);
    pivot.userData.soleMat = soleMat;

    if (!isBoot) {
      // Crisp white sneaker laces/toe cap bar
      const stripeMat = new THREE.MeshStandardMaterial({
        color: shoeAccentColor,
        roughness: 0.44,
        metalness: 0.06,
      });
      const laces = new THREE.Mesh(
        new RoundedBoxGeometry(width * 0.62, 0.045, width * 0.56, 2, 0.018),
        stripeMat,
      );
      laces.position.set(0, -halfLen + bootH * 0.34, -width * 0.54);
      laces.rotation.x = 0.28;
      lowerPivot.add(laces);
      pivot.userData.lacesMat = stripeMat;
    }
  } else {
    if (wristbandColor !== undefined) {
      const bandMat = new THREE.MeshStandardMaterial({
        color: wristbandColor,
        roughness: 0.46,
        metalness: 0.16,
      });
      pivot.userData.bandMat = bandMat;
      const band = new THREE.Mesh(
        new RoundedBoxGeometry(width * 0.96, 0.075, width * 0.94, 3, width * 0.14),
        bandMat,
      );
      band.position.y = -halfLen * 0.72;
      lowerPivot.add(band);
      pivot.userData.bandMesh = band;
    }

    // Separate handMat so long-sleeved outfits keep warm skin hands (and astronaut keeps space gloves)!
    const handMat = new THREE.MeshStandardMaterial({
      color: shoeColor,
      roughness: 0.6,
      metalness: 0.02,
    });
    pivot.userData.handMat = handMat;

    // Smooth cartoon hand + thumb
    const hand = new THREE.Mesh(
      new RoundedBoxGeometry(width * 0.88, width * 0.9, width * 0.82, 3, width * 0.26),
      handMat,
    );
    hand.position.y = -halfLen * 0.98;
    lowerPivot.add(hand);

    const thumb = new THREE.Mesh(
      new RoundedBoxGeometry(width * 0.34, width * 0.48, width * 0.34, 2, width * 0.12),
      handMat,
    );
    thumb.position.set(width * 0.46, -halfLen * 0.94, -width * 0.18);
    thumb.rotation.z = -0.35;
    lowerPivot.add(thumb);
  }

  return { pivot, lowerPivot };
}

/**
 * Crisp Blocky Low-Poly head with RoundedBoxGeometry and razor-sharp flat front face panel (-Z).
 */
function addBlockyHead(
  headGroup: THREE.Group,
  frontFaceTex: THREE.CanvasTexture,
  skinHex: number,
  w: number,
  h: number,
  d: number,
): THREE.MeshStandardMaterial {
  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.6, metalness: 0.02 });
  const earInnerMat = new THREE.MeshStandardMaterial({ color: 0xd99672, roughness: 0.68, metalness: 0.01 });

  const neck = new THREE.Mesh(
    new RoundedBoxGeometry(w * 0.44, 0.15, d * 0.42, 3, 0.048),
    skinMat,
  );
  neck.position.y = 0.01;
  headGroup.add(neck);

  const headBox = new THREE.Mesh(
    new RoundedBoxGeometry(w, h, d, 4, 0.125),
    skinMat,
  );
  headBox.position.y = h * 0.52;
  headGroup.add(headBox);

  // Razor-sharp flat front face panel facing -Z (zero UV wrapping distortion!)
  const faceMat = new THREE.MeshStandardMaterial({ map: frontFaceTex, roughness: 0.62, metalness: 0.02 });
  const facePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.78, h * 0.78),
    faceMat,
  );
  facePlane.position.set(0, h * 0.52, -(d * 0.5 + 0.004));
  facePlane.rotation.y = Math.PI;
  headGroup.add(facePlane);

  // Soft sculpted side ears
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(
      new RoundedBoxGeometry(0.068, 0.125, 0.098, 3, 0.032),
      skinMat,
    );
    ear.position.set(sx * (w * 0.52), h * 0.5, 0.01);
    headGroup.add(ear);

    const inner = new THREE.Mesh(
      new RoundedBoxGeometry(0.025, 0.065, 0.05, 2, 0.012),
      earInnerMat,
    );
    inner.position.set(sx * (w * 0.55), h * 0.5, 0.005);
    headGroup.add(inner);
  }

  // Cute sculpted nose facing -Z
  const nose = new THREE.Mesh(
    new RoundedBoxGeometry(0.088, 0.082, 0.075, 3, 0.034),
    skinMat,
  );
  nose.position.set(0, h * 0.45, -(d * 0.5 + 0.025));
  headGroup.add(nose);

  return faceMat;
}

/**
 * Smooth sculpted vinyl-toy limb matching the rounded figurines in turnaround sheets 1 & 2.
 * Uses spherical shoulder/elbow/knee joints, smooth tapered capsule segments, cute rounded
 * hands, and chunky curved sneakers — zero boxy Minecraft/Roblox edges!
 */
function makeToyLimb(options: {
  upperColor: number;
  lowerColor: number;
  cuffColor?: number;
  shoeColor: number;
  shoeAccentColor?: number;
  soleColor?: number;
  width: number;
  length: number;
  isLeg: boolean;
  wristbandColor?: number;
}): { pivot: THREE.Group; lowerPivot: THREE.Group } {
  const {
    upperColor,
    lowerColor,
    cuffColor,
    shoeColor,
    shoeAccentColor = 0xf8fafc,
    soleColor = 0xf8fafc,
    width,
    length,
    isLeg,
    wristbandColor,
  } = options;

  const pivot = new THREE.Group();
  const upperMat = new THREE.MeshStandardMaterial({ color: upperColor, roughness: 0.62, metalness: 0.04 });
  const lowerMat = new THREE.MeshStandardMaterial({ color: lowerColor, roughness: isLeg ? 0.6 : 0.56, metalness: 0.03 });
  pivot.userData.upperMat = upperMat;
  pivot.userData.lowerMat = lowerMat;

  const halfLen = length * 0.5;
  const rTop = width * 0.48;
  const rMid = width * 0.43;
  const rBot = width * 0.39;

  // Smooth rounded shoulder / hip ball joint tucked seamlessly into torso
  const topBall = new THREE.Mesh(new THREE.SphereGeometry(rTop * 1.04, 18, 14), upperMat);
  topBall.position.y = -rTop * 0.15;
  pivot.add(topBall);

  // Smooth tapered upper limb cylinder
  const upperCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(rTop, rMid, halfLen, 20),
    upperMat,
  );
  upperCyl.position.y = -halfLen * 0.5;
  pivot.add(upperCyl);

  if (cuffColor !== undefined) {
    const cuffMat = new THREE.MeshStandardMaterial({ color: cuffColor, roughness: 0.55, metalness: 0.06 });
    const cuff = new THREE.Mesh(
      new THREE.TorusGeometry(rMid * 1.02, width * 0.12, 10, 20),
      cuffMat,
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -halfLen * 0.88;
    pivot.add(cuff);
    pivot.userData.cuffMat = cuffMat;
    pivot.userData.cuffMesh = cuff;
  }

  // Smooth spherical elbow / knee joint pivot
  const lowerPivot = new THREE.Group();
  lowerPivot.position.set(0, -halfLen, 0);
  pivot.add(lowerPivot);

  const jointBall = new THREE.Mesh(new THREE.SphereGeometry(rMid * 0.98, 16, 12), lowerMat);
  lowerPivot.add(jointBall);

  const lowerCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(rMid * 0.96, rBot, halfLen * 0.94, 20),
    lowerMat,
  );
  lowerCyl.position.y = -halfLen * 0.48;
  lowerPivot.add(lowerCyl);

  if (isLeg) {
    // Neat rounded ankle cuff / sock band
    const ankleCuffMat = new THREE.MeshStandardMaterial({
      color: shoeAccentColor,
      roughness: 0.5,
      metalness: 0.06,
    });
    const ankleCuff = new THREE.Mesh(
      new THREE.CylinderGeometry(rBot * 1.14, rBot * 1.12, 0.075, 20),
      ankleCuffMat,
    );
    ankleCuff.position.y = -halfLen * 0.84;
    lowerPivot.add(ankleCuff);
    pivot.userData.ankleCuffMat = ankleCuffMat;

    const shoeMat = new THREE.MeshStandardMaterial({
      color: shoeColor,
      roughness: 0.34,
      metalness: 0.08,
    });
    pivot.userData.shoeMat = shoeMat;

    // Adorable chunky rounded vinyl-toy sneaker upper
    const shoeUpper = new THREE.Mesh(
      new THREE.SphereGeometry(width * 0.58, 20, 14),
      shoeMat,
    );
    shoeUpper.scale.set(0.98, 0.56, 1.48);
    shoeUpper.position.set(0, -halfLen - 0.025, -width * 0.28);
    lowerPivot.add(shoeUpper);

    // Crisp thick rounded rubber sole
    const soleMat = new THREE.MeshStandardMaterial({
      color: soleColor,
      roughness: 0.44,
      metalness: 0.05,
    });
    const sole = new THREE.Mesh(
      new THREE.CylinderGeometry(width * 0.57, width * 0.59, 0.056, 22),
      soleMat,
    );
    sole.scale.set(0.98, 1, 1.48);
    sole.position.set(0, -halfLen - 0.078, -width * 0.28);
    lowerPivot.add(sole);
    pivot.userData.soleMat = soleMat;

    // Rounded laces / top accent strap
    const stripeMat = new THREE.MeshStandardMaterial({
      color: shoeAccentColor,
      roughness: 0.42,
      metalness: 0.06,
    });
    const laces = new THREE.Mesh(
      new RoundedBoxGeometry(width * 0.58, 0.04, width * 0.5, 3, 0.02),
      stripeMat,
    );
    laces.position.set(0, -halfLen + 0.036, -width * 0.48);
    laces.rotation.x = 0.28;
    lowerPivot.add(laces);
    pivot.userData.lacesMat = stripeMat;
  } else {
    if (wristbandColor !== undefined) {
      const bandMat = new THREE.MeshStandardMaterial({
        color: wristbandColor,
        roughness: 0.46,
        metalness: 0.1,
      });
      pivot.userData.bandMat = bandMat;
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(rBot * 1.02, width * 0.135, 10, 20),
        bandMat,
      );
      band.rotation.x = Math.PI / 2;
      band.position.y = -halfLen * 0.78;
      lowerPivot.add(band);
      pivot.userData.bandMesh = band;
    }

    // Separate handMat so long-sleeved outfits keep warm peach skin hands (white gloves for astronaut!)
    const handMat = new THREE.MeshStandardMaterial({
      color: shoeColor,
      roughness: 0.52,
      metalness: 0.02,
    });
    pivot.userData.handMat = handMat;

    // Cute plump rounded cartoon hand + thumb
    const hand = new THREE.Mesh(new THREE.SphereGeometry(width * 0.48, 18, 14), handMat);
    hand.scale.set(0.95, 1.02, 0.88);
    hand.position.y = -halfLen * 1.0;
    lowerPivot.add(hand);

    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(width * 0.13, width * 0.16, 6, 10), handMat);
    thumb.position.set(width * 0.42, -halfLen * 0.94, -width * 0.18);
    thumb.rotation.z = -0.45;
    lowerPivot.add(thumb);
  }

  return { pivot, lowerPivot };
}

/**
 * Smooth rounded vinyl-toy head with transparent curved face decal (zero square sticker seam!).
 */
function addToyHead(
  headGroup: THREE.Group,
  frontFaceTex: THREE.CanvasTexture,
  skinHex: number,
): THREE.MeshStandardMaterial {
  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.54, metalness: 0.02 });
  const earInnerMat = new THREE.MeshStandardMaterial({ color: 0xc97b56, roughness: 0.65, metalness: 0.01 });

  // Short smooth rounded neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.125, 0.14, 18), skinMat);
  neck.position.y = 0.01;
  headGroup.add(neck);

  // Adorable rounded vinyl-toy head (slightly wider than deep, soft friendly cheeks)
  const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.265, 32, 24), skinMat);
  headSphere.scale.set(1.06, 0.97, 0.96);
  headSphere.position.y = 0.255;
  headGroup.add(headSphere);

  // Transparent curved front face decal hugging the spherical contour — ZERO box border!
  const faceMat = new THREE.MeshStandardMaterial({
    map: frontFaceTex,
    transparent: true,
    alphaTest: 0.02,
    depthWrite: false,
    roughness: 0.5,
    metalness: 0.02,
  });
  const facePatch = new THREE.Mesh(
    new THREE.SphereGeometry(0.269, 24, 18, Math.PI * 0.5 - 0.66, 1.32, Math.PI * 0.25, Math.PI * 0.58),
    faceMat,
  );
  facePatch.scale.set(1.06, 0.97, 0.96);
  facePatch.position.y = 0.255;
  facePatch.rotation.y = Math.PI;
  headGroup.add(facePatch);

  // Cute round protruding toy ears
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.068, 16, 12), skinMat);
    ear.scale.set(0.62, 1.0, 0.85);
    ear.position.set(sx * 0.275, 0.235, 0.01);
    headGroup.add(ear);

    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), earInnerMat);
    inner.scale.set(0.45, 0.82, 0.65);
    inner.position.set(sx * 0.295, 0.235, -0.004);
    headGroup.add(inner);
  }

  // Cute small subtle rounded nose button matching turnaround sheets (no big potato block!)
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.036, 14, 12), skinMat);
  nose.scale.set(1.12, 0.85, 0.88);
  nose.position.set(0, 0.225, -0.262);
  headGroup.add(nose);

  return faceMat;
}

export function createPlayerCharacter(textures: ProceduralTextures, shared: SharedModelAssets): CharacterRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Rich warm tanned peach skin matching both turnaround sheets
  const skinColor = 0xe8a276;
  const shirtBlue = 0x1d4ed8;
  const shirtNavy = 0x172554;
  const pantsDark = 0x1e293b;
  const shoeRed = 0xdc2626;
  const bandCyan = 0x38bdf8;
  const hairBrown = 0x452815;

  // 1. Smooth sculpted rounded vinyl-toy torso (NO rectangular brick!)
  const torsoMat = new THREE.MeshStandardMaterial({ map: textures.playerShirt, roughness: 0.6, metalness: 0.04 });
  const torsoSolidMat = new THREE.MeshStandardMaterial({ color: shirtBlue, roughness: 0.6, metalness: 0.04 });

  const torsoBody = new THREE.Mesh(new THREE.CylinderGeometry(0.285, 0.258, 0.52, 28), torsoMat);
  torsoBody.scale.set(1.06, 1, 0.74);
  torsoBody.position.y = 1.13;
  bodyGroup.add(torsoBody);

  // Smooth rounded shoulder dome blending seamlessly into torso & neck
  const shoulderTrim = new THREE.Mesh(new THREE.SphereGeometry(0.285, 28, 16), torsoSolidMat);
  shoulderTrim.scale.set(1.06, 0.36, 0.74);
  shoulderTrim.position.y = 1.385;
  bodyGroup.add(shoulderTrim);

  // Smooth rounded hip cap closing lower waist cleanly
  const hipCap = new THREE.Mesh(new THREE.SphereGeometry(0.258, 24, 14), torsoSolidMat);
  hipCap.scale.set(1.06, 0.32, 0.74);
  hipCap.position.y = 0.875;
  bodyGroup.add(hipCap);

  // Curved front & back garment decal shells wrapping flush around the smooth torso!
  const torsoDecalsGroup = new THREE.Group();
  torsoDecalsGroup.visible = false;
  bodyGroup.add(torsoDecalsGroup);

  const torsoFrontMat = new THREE.MeshStandardMaterial({ map: textures.skinTorsoFront.sporty, roughness: 0.6, metalness: 0.04 });
  const torsoFrontShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.29, 0.263, 0.51, 24, 1, true, Math.PI - 0.88, 1.76),
    torsoFrontMat,
  );
  torsoFrontShell.scale.set(1.06, 1, 0.74);
  torsoFrontShell.position.y = 1.13;
  torsoDecalsGroup.add(torsoFrontShell);

  const torsoBackMat = new THREE.MeshStandardMaterial({ map: textures.skinTorsoBack.sporty, roughness: 0.6, metalness: 0.04 });
  const torsoBackShell = new THREE.Mesh(
    new THREE.CylinderGeometry(0.29, 0.263, 0.51, 24, 1, true, -0.88, 1.76),
    torsoBackMat,
  );
  torsoBackShell.scale.set(1.06, 1, 0.74);
  torsoBackShell.position.y = 1.13;
  torsoDecalsGroup.add(torsoBackShell);

  // Smooth rounded shirt collar torus
  const collarMat = new THREE.MeshStandardMaterial({ color: shirtNavy, roughness: 0.58, metalness: 0.05 });
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.032, 12, 24), collarMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.48;
  bodyGroup.add(collar);

  // Smooth rounded pelvis / shorts / hips matching the sculpted waist
  const pelvisMat = new THREE.MeshStandardMaterial({ color: pantsDark, roughness: 0.64, metalness: 0.04 });
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.275, 28, 18), pelvisMat);
  pelvis.scale.set(1.08, 0.62, 0.76);
  pelvis.position.y = 0.745;
  bodyGroup.add(pelvis);

  // Curved belt & gleaming buckle
  const beltGroup = new THREE.Group();
  bodyGroup.add(beltGroup);
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x6f4528, roughness: 0.44, metalness: 0.14 });
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.272, 0.272, 0.082, 28), beltMat);
  belt.scale.set(1.08, 1, 0.76);
  belt.position.y = 0.855;
  beltGroup.add(belt);

  const beltBuckle = new THREE.Mesh(
    new RoundedBoxGeometry(0.13, 0.09, 0.045, 3, 0.02),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.22, metalness: 0.85 }),
  );
  beltBuckle.position.set(0, 0.855, -0.212);
  beltGroup.add(beltBuckle);

  // Chef plump red knotted neckerchief scarf
  const chefScarfGroup = new THREE.Group();
  chefScarfGroup.visible = false;
  bodyGroup.add(chefScarfGroup);
  const chefRedMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.58, metalness: 0.04 });
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.052, 12, 24), chefRedMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.set(0, 1.485, 0);
  chefScarfGroup.add(scarfRing);
  const scarfKnotCenter = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), chefRedMat);
  scarfKnotCenter.position.set(0, 1.435, -0.195);
  chefScarfGroup.add(scarfKnotCenter);
  for (const [sx, rz] of [[-0.052, 0.3], [0.052, -0.3]] as const) {
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.14, 8, 12), chefRedMat);
    tail.position.set(sx, 1.32, -0.215);
    tail.rotation.z = rz;
    tail.rotation.x = -0.18;
    chefScarfGroup.add(tail);
  }

  // Ninja purple waist sash/obi wrapping smoothly around rounded waist
  const ninjaSashGroup = new THREE.Group();
  ninjaSashGroup.visible = false;
  bodyGroup.add(ninjaSashGroup);
  const ninjaPurpleMat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.58, metalness: 0.06 });
  const sashBand = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.095, 28), ninjaPurpleMat);
  sashBand.scale.set(1.08, 1, 0.77);
  sashBand.position.y = 0.86;
  ninjaSashGroup.add(sashBand);
  const sashKnot = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), ninjaPurpleMat);
  sashKnot.position.set(0, 0.855, -0.22);
  ninjaSashGroup.add(sashKnot);
  for (const [sx, rz, len] of [[-0.065, 0.3, 0.2], [0.065, -0.26, 0.16]] as const) {
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, len, 6, 10), ninjaPurpleMat);
    tail.position.set(sx, 0.73, -0.232);
    tail.rotation.z = rz;
    ninjaSashGroup.add(tail);
  }

  // 2. Classic Backpack Group hugging the rounded back seamlessly
  const backpackGroup = new THREE.Group();
  bodyGroup.add(backpackGroup);

  const packMat = new THREE.MeshStandardMaterial({ color: 0x1e232c, roughness: 0.65, metalness: 0.06 });
  const packDarkMat = new THREE.MeshStandardMaterial({ color: 0x14171e, roughness: 0.7, metalness: 0.08 });
  const strapMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.64, metalness: 0.06 });
  const pinMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.85 });

  const packMain = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.44, 0.2, 4, 0.09), packMat);
  packMain.position.set(0, 1.15, 0.24);
  backpackGroup.add(packMain);

  const packPocket = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.2, 0.08, 4, 0.04), packDarkMat);
  packPocket.position.set(0, 1.05, 0.345);
  backpackGroup.add(packPocket);

  const packZip = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.022, 0.018),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.3, metalness: 0.8 }),
  );
  packZip.position.set(0, 1.14, 0.382);
  backpackGroup.add(packZip);

  const packHandle = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.018, 8, 16, Math.PI), packDarkMat);
  packHandle.position.set(0, 1.37, 0.21);
  backpackGroup.add(packHandle);

  for (const sx of [-0.155, 0.155]) {
    const frontStrap = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.44, 6, 10), strapMat);
    frontStrap.scale.set(1.2, 1, 0.65);
    frontStrap.position.set(sx, 1.16, -0.195);
    backpackGroup.add(frontStrap);

    const topStrap = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.36, 6, 10), strapMat);
    topStrap.rotation.x = Math.PI / 2;
    topStrap.position.set(sx, 1.445, 0.015);
    backpackGroup.add(topStrap);

    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.034, 0.018), pinMat);
    pin.position.set(sx, 1.3, -0.218);
    backpackGroup.add(pin);
  }

  // 2b. Astronaut smooth rounded white life-support backpack
  const astroPackGroup = new THREE.Group();
  astroPackGroup.visible = false;
  bodyGroup.add(astroPackGroup);
  const apWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.28, metalness: 0.08 });
  const apGreyMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.34, metalness: 0.35 });
  const apBlueMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.28, metalness: 0.25 });
  const apOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.35, metalness: 0.1 });

  const apMain = new THREE.Mesh(new RoundedBoxGeometry(0.46, 0.5, 0.24, 4, 0.09), apWhiteMat);
  apMain.position.set(0, 1.18, 0.27);
  astroPackGroup.add(apMain);
  const apVentL = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.085, 0.055, 3, 0.025), apBlueMat);
  apVentL.position.set(0, 1.34, 0.39);
  astroPackGroup.add(apVentL);
  const apVentMid = new THREE.Mesh(new RoundedBoxGeometry(0.3, 0.14, 0.045, 3, 0.02), apGreyMat);
  apVentMid.position.set(0, 1.14, 0.39);
  astroPackGroup.add(apVentMid);
  const apDot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.02), apOrangeMat);
  apDot.position.set(-0.075, 1.14, 0.42);
  astroPackGroup.add(apDot);
  for (const sx of [-0.25, 0.25]) {
    const tank = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.34, 8, 14), apGreyMat);
    tank.position.set(sx, 1.15, 0.26);
    astroPackGroup.add(tank);
  }

  // 2c. Astronaut curved raised chest control module
  const astroChestGroup = new THREE.Group();
  astroChestGroup.visible = false;
  bodyGroup.add(astroChestGroup);
  const acBox = new THREE.Mesh(new RoundedBoxGeometry(0.26, 0.21, 0.07, 3, 0.03), apWhiteMat);
  acBox.position.set(0, 1.18, -0.215);
  astroChestGroup.add(acBox);
  const acScreen = new THREE.Mesh(new RoundedBoxGeometry(0.08, 0.12, 0.022, 2, 0.01), apBlueMat);
  acScreen.position.set(-0.055, 1.185, -0.25);
  astroChestGroup.add(acScreen);
  const acBtnRed = new THREE.Mesh(
    new RoundedBoxGeometry(0.065, 0.038, 0.022, 2, 0.01),
    new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3, metalness: 0.15 }),
  );
  acBtnRed.position.set(0.055, 1.225, -0.25);
  astroChestGroup.add(acBtnRed);
  const acBtnOrange = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), apOrangeMat);
  acBtnOrange.position.set(0.035, 1.168, -0.252);
  astroChestGroup.add(acBtnOrange);
  const acBtnCyan = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), apBlueMat);
  acBtnCyan.position.set(0.075, 1.168, -0.252);
  astroChestGroup.add(acBtnCyan);

  // 3. Smooth sculpted rounded vinyl-toy head
  const head = new THREE.Group();
  head.position.set(0, 1.5, 0);
  bodyGroup.add(head);
  const faceMat = addToyHead(head, textures.playerFaceFront, skinColor);

  // Rounded dark-brown hair hugging the back of the head (NO boxy bricks!)
  const hairTuftsGroup = new THREE.Group();
  head.add(hairTuftsGroup);
  const hairMat = new THREE.MeshStandardMaterial({ color: hairBrown, roughness: 0.62, metalness: 0.04 });
  const tieMat = new THREE.MeshStandardMaterial({ color: 0x1e1410, roughness: 0.6, metalness: 0.05 });

  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.272, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.65), hairMat);
  hairBack.scale.set(1.06, 0.98, 0.98);
  hairBack.position.set(0, 0.27, 0.02);
  hairBack.rotation.x = 0.24;
  hairTuftsGroup.add(hairBack);

  // Soft sculpted sideburns framing the round cheeks
  for (const sx of [-1, 1]) {
    const burn = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.1, 6, 10), hairMat);
    burn.position.set(sx * 0.25, 0.245, -0.02);
    hairTuftsGroup.add(burn);
  }

  // Split ponytail so ONLY Classic displays it
  const ponytailGroup = new THREE.Group();
  head.add(ponytailGroup);
  const hairTie = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.02, 8, 16), tieMat);
  hairTie.position.set(0, 0.22, 0.265);
  ponytailGroup.add(hairTie);
  const ponytail = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 12), hairMat);
  ponytail.position.set(0, 0.205, 0.31);
  ponytail.scale.set(0.95, 1.12, 0.92);
  ponytailGroup.add(ponytail);

  // Silver-gray smooth swept hair for secret Bibi skin
  const bibiHairGroup = new THREE.Group();
  bibiHairGroup.visible = false;
  head.add(bibiHairGroup);
  const bibiSilverMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.56, metalness: 0.08 });
  const bibiSilverLightMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.52, metalness: 0.08 });
  const bhCrown = new THREE.Mesh(new THREE.SphereGeometry(0.278, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.56), bibiSilverLightMat);
  bhCrown.scale.set(1.07, 1.0, 0.99);
  bhCrown.position.set(0, 0.29, 0.02);
  bibiHairGroup.add(bhCrown);
  const bhWave = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.26, 8, 14), bibiSilverMat);
  bhWave.rotation.z = Math.PI / 2 - 0.1;
  bhWave.position.set(0.01, 0.45, -0.11);
  bibiHairGroup.add(bhWave);
  const bhBack = new THREE.Mesh(new THREE.SphereGeometry(0.262, 22, 16), bibiSilverMat);
  bhBack.scale.set(1.02, 0.85, 0.65);
  bhBack.position.set(0, 0.24, 0.12);
  bibiHairGroup.add(bhBack);

  // 1. Smooth hemisphere baseball cap (Classic, Turquoise, Rich!)
  const capGroup = new THREE.Group();
  head.add(capGroup);
  const capBlueMat = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.56, metalness: 0.06 });
  const capWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.52, metalness: 0.06, side: THREE.DoubleSide });
  const capButtonMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48, metalness: 0.1 });
  const capBackStrapMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48, metalness: 0.12 });

  const capCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.285, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5),
    capBlueMat,
  );
  capCrown.scale.set(1.06, 0.94, 0.98);
  capCrown.position.set(0, 0.305, 0.01);
  capCrown.rotation.x = -0.06;
  capGroup.add(capCrown);

  const capButton = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), capButtonMat);
  capButton.position.set(0, 0.57, 0.0);
  capGroup.add(capButton);

  const capBackStrap = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.044, 0.04, 2, 0.015), capBackStrapMat);
  capBackStrap.position.set(0, 0.325, 0.275);
  capGroup.add(capBackStrap);

  // Smooth curved baseball visor brim
  const capBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.036, 24, 1, false, Math.PI * 0.65, Math.PI * 0.7), capBlueMat);
  capBrim.scale.set(1.08, 1, 1.48);
  capBrim.position.set(0, 0.32, -0.055);
  capBrim.rotation.x = 0.08;
  capGroup.add(capBrim);

  const capWhiteTrim = new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.265, 0.018, 24, 1, false, Math.PI * 0.65, Math.PI * 0.7), capWhiteMat);
  capWhiteTrim.scale.set(1.08, 1, 1.5);
  capWhiteTrim.position.set(0, 0.302, -0.055);
  capWhiteTrim.rotation.x = 0.08;
  capGroup.add(capWhiteTrim);

  // 2. Smooth curved athletic / ninja headband
  const headbandGroup = new THREE.Group();
  headbandGroup.visible = false;
  head.add(headbandGroup);
  const headbandMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.56, metalness: 0.05 });
  const hbRing = new THREE.Mesh(new THREE.TorusGeometry(0.268, 0.048, 14, 32), headbandMat);
  hbRing.scale.set(1.06, 0.96, 1.0);
  hbRing.rotation.x = Math.PI / 2 - 0.06;
  hbRing.position.set(0, 0.34, 0.01);
  headbandGroup.add(hbRing);

  // Sporty plump sculpted spiky dark-brown hair dome peaking cleanly over red headband
  const sportyHairGroup = new THREE.Group();
  sportyHairGroup.visible = false;
  head.add(sportyHairGroup);
  const spHairMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.62, metalness: 0.04 });
  const spBase = new THREE.Mesh(new THREE.SphereGeometry(0.274, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.54), spHairMat);
  spBase.scale.set(1.04, 0.88, 0.98);
  spBase.position.set(0, 0.32, 0.015);
  sportyHairGroup.add(spBase);
  for (const [sx, sy, sz, rx, rz] of [
    [-0.12, 0.5, -0.06, 0.38, 0.32],
    [0.0, 0.53, -0.07, 0.44, 0.0],
    [0.12, 0.5, -0.05, 0.35, -0.3],
    [-0.08, 0.48, 0.1, -0.32, 0.2],
    [0.08, 0.48, 0.1, -0.32, -0.2],
  ] as const) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.082, 0.17, 12), spHairMat);
    spike.position.set(sx, sy, sz);
    spike.rotation.set(rx, 0, rz);
    sportyHairGroup.add(spike);
  }

  // Ninja headband knot + flowing rounded purple ribbon tails
  const headbandTailsGroup = new THREE.Group();
  headbandGroup.add(headbandTailsGroup);
  const hbKnot = new THREE.Mesh(new THREE.SphereGeometry(0.062, 14, 12), headbandMat);
  hbKnot.position.set(0, 0.32, 0.275);
  headbandTailsGroup.add(hbKnot);
  for (const [sx, rz] of [[-0.07, 0.34], [0.07, -0.34]] as const) {
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.24, 6, 12), headbandMat);
    tail.position.set(sx, 0.18, 0.29);
    tail.rotation.x = 0.28;
    tail.rotation.z = rz;
    headbandTailsGroup.add(tail);
  }
  const sideTail = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.22, 6, 12), headbandMat);
  sideTail.rotation.z = Math.PI / 2 + 0.22;
  sideTail.rotation.y = 0.28;
  sideTail.position.set(-0.34, 0.35, 0.04);
  headbandTailsGroup.add(sideTail);

  // 3. Tall plump pleated white Chef toque smoothly seated on round head
  const chefHatGroup = new THREE.Group();
  chefHatGroup.visible = false;
  head.add(chefHatGroup);
  const chefWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6, metalness: 0.03 });
  const chefBandMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.62, metalness: 0.02 });
  const chefBand = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.25, 0.2, 24), chefBandMat);
  chefBand.scale.set(1.06, 1, 0.97);
  chefBand.position.set(0, 0.44, 0.005);
  chefHatGroup.add(chefBand);
  for (const [px, py, pz, r] of [
    [0, 0.64, 0, 0.245],
    [-0.175, 0.605, 0.015, 0.175],
    [0.175, 0.605, 0.015, 0.175],
    [0, 0.605, -0.14, 0.17],
    [0, 0.605, 0.14, 0.17],
    [-0.12, 0.67, -0.085, 0.145],
    [0.12, 0.67, -0.085, 0.145],
  ] as const) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), chefWhiteMat);
    puff.position.set(px, py, pz);
    chefHatGroup.add(puff);
  }

  // 4. Beach messy rounded dark-brown hair + stylish tortoiseshell sunglasses perched on forehead
  const beachGlassesGroup = new THREE.Group();
  beachGlassesGroup.visible = false;
  head.add(beachGlassesGroup);
  const tortFrameMat = new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.24, metalness: 0.25 });
  const tortTrimMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.26, metalness: 0.45 });
  const darkLensMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.06, metalness: 0.8 });
  const beachHair = new THREE.Mesh(new THREE.SphereGeometry(0.28, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.54), hairMat);
  beachHair.scale.set(1.06, 0.9, 0.99);
  beachHair.position.set(0, 0.31, 0.015);
  beachGlassesGroup.add(beachHair);
  for (const [bx, by, bz, rz] of [
    [-0.12, 0.49, -0.05, 0.22],
    [0.02, 0.51, -0.03, -0.08],
    [0.13, 0.485, -0.04, -0.24],
  ] as const) {
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), hairMat);
    tuft.scale.set(1.15, 0.72, 1.0);
    tuft.position.set(bx, by, bz);
    tuft.rotation.z = rz;
    beachGlassesGroup.add(tuft);
  }
  const beachBridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.026, 0.038), tortTrimMat);
  beachBridge.position.set(0, 0.415, -0.238);
  beachGlassesGroup.add(beachBridge);
  for (const sx of [-0.095, 0.095]) {
    const frame = new THREE.Mesh(new RoundedBoxGeometry(0.15, 0.098, 0.044, 3, 0.026), tortFrameMat);
    frame.position.set(sx, 0.415, -0.228);
    frame.rotation.set(-0.22, sx > 0 ? -0.18 : 0.18, 0);
    beachGlassesGroup.add(frame);
    const lens = new THREE.Mesh(new RoundedBoxGeometry(0.115, 0.068, 0.05, 3, 0.02), darkLensMat);
    lens.position.set(sx, 0.415, -0.234);
    lens.rotation.set(-0.22, sx > 0 ? -0.18 : 0.18, 0);
    beachGlassesGroup.add(lens);
  }

  // 5. Rich sleek glossy BLACK sunglasses curving along the rounded face
  const richGlassesGroup = new THREE.Group();
  richGlassesGroup.visible = false;
  head.add(richGlassesGroup);
  const richFrameMat = new THREE.MeshStandardMaterial({ color: 0x0a0b10, roughness: 0.2, metalness: 0.48 });
  const richGoldMat = new THREE.MeshStandardMaterial({ color: 0xd4a017, roughness: 0.2, metalness: 0.9 });
  for (const sx of [-0.092, 0.092]) {
    const rim = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.11, 0.042, 3, 0.03), richFrameMat);
    rim.position.set(sx, 0.26, -0.244);
    rim.rotation.y = sx > 0 ? -0.2 : 0.2;
    richGlassesGroup.add(rim);
    const lens = new THREE.Mesh(new RoundedBoxGeometry(0.132, 0.082, 0.048, 3, 0.024), darkLensMat);
    lens.position.set(sx, 0.26, -0.25);
    lens.rotation.y = sx > 0 ? -0.2 : 0.2;
    richGlassesGroup.add(lens);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.024, 0.038), richFrameMat);
  bridge.position.set(0, 0.274, -0.26);
  richGlassesGroup.add(bridge);
  const browBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.015, 0.032), richGoldMat);
  browBar.position.set(0, 0.312, -0.252);
  richGlassesGroup.add(browBar);

  // 6. Ninja smooth round dark cloth hood & lower mask (leaving focused eye slit clear!)
  const ninjaMaskGroup = new THREE.Group();
  ninjaMaskGroup.visible = false;
  head.add(ninjaMaskGroup);
  const ninjaClothMat = new THREE.MeshStandardMaterial({ color: 0x1a1724, roughness: 0.68, metalness: 0.04 });
  const ninjaHoodTop = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.45), ninjaClothMat);
  ninjaHoodTop.scale.set(1.06, 0.99, 0.98);
  ninjaHoodTop.position.set(0, 0.295, 0.005);
  ninjaMaskGroup.add(ninjaHoodTop);
  const ninjaHoodBack = new THREE.Mesh(new THREE.SphereGeometry(0.276, 24, 18), ninjaClothMat);
  ninjaHoodBack.scale.set(1.04, 0.96, 0.72);
  ninjaHoodBack.position.set(0, 0.25, 0.09);
  ninjaMaskGroup.add(ninjaHoodBack);
  const ninjaLowerMask = new THREE.Mesh(
    new THREE.SphereGeometry(0.274, 24, 16, 0, Math.PI * 2, Math.PI * 0.56, Math.PI * 0.44),
    ninjaClothMat,
  );
  ninjaLowerMask.scale.set(1.06, 0.98, 0.98);
  ninjaLowerMask.position.set(0, 0.26, -0.005);
  ninjaMaskGroup.add(ninjaLowerMask);

  // 7. Astronaut sleek spherical glossy white helmet + big curved cyan dome visor!
  const astronautHelmetGroup = new THREE.Group();
  astronautHelmetGroup.visible = false;
  head.add(astronautHelmetGroup);
  const astroShellMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.14, metalness: 0.08 });
  const astroShell = new THREE.Mesh(new THREE.SphereGeometry(0.325, 32, 24), astroShellMat);
  astroShell.scale.set(1.04, 0.98, 1.0);
  astroShell.position.set(0, 0.275, 0.0);
  astronautHelmetGroup.add(astroShell);

  const astroVisorFrame = new THREE.Mesh(
    new THREE.SphereGeometry(0.312, 28, 20, Math.PI * 0.5 - 0.86, 1.72, Math.PI * 0.2, Math.PI * 0.58),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.26, metalness: 0.58 }),
  );
  astroVisorFrame.scale.set(1.05, 0.96, 1.06);
  astroVisorFrame.position.set(0, 0.275, -0.025);
  astroVisorFrame.rotation.y = Math.PI;
  astronautHelmetGroup.add(astroVisorFrame);

  const astroVisor = new THREE.Mesh(
    new THREE.SphereGeometry(0.316, 28, 20, Math.PI * 0.5 - 0.78, 1.56, Math.PI * 0.24, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({
      map: textures.astroVisor,
      roughness: 0.05,
      metalness: 0.85,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.28,
    }),
  );
  astroVisor.scale.set(1.05, 0.96, 1.08);
  astroVisor.position.set(0, 0.275, -0.032);
  astroVisor.rotation.y = Math.PI;
  astronautHelmetGroup.add(astroVisor);

  for (const sx of [-0.325, 0.325]) {
    const pod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.088, 0.088, 0.07, 18),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.22, metalness: 0.4 }),
    );
    pod.rotation.z = Math.PI / 2;
    pod.position.set(sx, 0.26, 0.01);
    astronautHelmetGroup.add(pod);
  }

  const astroRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.042, 12, 28),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.32, metalness: 0.16 }),
  );
  astroRing.rotation.x = Math.PI / 2;
  astroRing.position.set(0, 0.015, 0);
  astronautHelmetGroup.add(astroRing);

  // 4. Smooth articulated vinyl-toy legs
  const leftLegBuilt = makeToyLimb({
    upperColor: pantsDark,
    lowerColor: pantsDark,
    shoeColor: shoeRed,
    shoeAccentColor: 0xf8fafc,
    soleColor: 0xf8fafc,
    width: 0.22,
    length: 0.65,
    isLeg: true,
  });
  leftLegBuilt.pivot.position.set(-0.155, 0.69, 0);
  bodyGroup.add(leftLegBuilt.pivot);

  const rightLegBuilt = makeToyLimb({
    upperColor: pantsDark,
    lowerColor: pantsDark,
    shoeColor: shoeRed,
    shoeAccentColor: 0xf8fafc,
    soleColor: 0xf8fafc,
    width: 0.22,
    length: 0.65,
    isLeg: true,
  });
  rightLegBuilt.pivot.position.set(0.155, 0.69, 0);
  bodyGroup.add(rightLegBuilt.pivot);

  // 5. Smooth articulated vinyl-toy arms tucked seamlessly into rounded shoulders
  const leftArmBuilt = makeToyLimb({
    upperColor: shirtBlue,
    lowerColor: skinColor,
    cuffColor: 0xffffff,
    shoeColor: skinColor,
    wristbandColor: bandCyan,
    width: 0.185,
    length: 0.56,
    isLeg: false,
  });
  leftArmBuilt.pivot.position.set(-0.345, 1.33, 0);
  bodyGroup.add(leftArmBuilt.pivot);

  const rightArmBuilt = makeToyLimb({
    upperColor: shirtBlue,
    lowerColor: skinColor,
    cuffColor: 0xffffff,
    shoeColor: skinColor,
    wristbandColor: bandCyan,
    width: 0.185,
    length: 0.56,
    isLeg: false,
  });
  rightArmBuilt.pivot.position.set(0.345, 1.33, 0);
  bodyGroup.add(rightArmBuilt.pivot);

  // Attach crisp 3D skin-specific limb stripes & beach sandal straps directly to rounded limb pivots
  const whiteStripeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.44, metalness: 0.06 });
  const astroOrangeMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.34, metalness: 0.1 });
  const sandalStrapMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.52, metalness: 0.05 });

  const turquoiseStripesMeshes: THREE.Mesh[] = [];
  for (const [legBuilt, sx] of [[leftLegBuilt, -0.106], [rightLegBuilt, 0.106]] as const) {
    const sTop = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.28, 0.044), whiteStripeMat);
    sTop.position.set(sx, -0.16, 0);
    sTop.visible = false;
    legBuilt.pivot.add(sTop);
    turquoiseStripesMeshes.push(sTop);
    const sBot = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.23, 0.042), whiteStripeMat);
    sBot.position.set(sx * 0.92, -0.13, 0);
    sBot.visible = false;
    legBuilt.lowerPivot.add(sBot);
    turquoiseStripesMeshes.push(sBot);
  }
  for (const [armBuilt, sx] of [[leftArmBuilt, -0.09], [rightArmBuilt, 0.09]] as const) {
    const sTop = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.24, 0.038), whiteStripeMat);
    sTop.position.set(sx, -0.135, 0);
    sTop.visible = false;
    armBuilt.pivot.add(sTop);
    turquoiseStripesMeshes.push(sTop);
    const sBot = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.2, 0.036), whiteStripeMat);
    sBot.position.set(sx * 0.9, -0.105, 0);
    sBot.visible = false;
    armBuilt.lowerPivot.add(sBot);
    turquoiseStripesMeshes.push(sBot);
  }

  // Astronaut rounded orange stripe rings matching turnaround sheet 2
  const astroStripesMeshes: THREE.Mesh[] = [];
  for (const armBuilt of [leftArmBuilt, rightArmBuilt]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.022, 10, 20), astroOrangeMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(0, -0.19, 0);
    band.visible = false;
    armBuilt.pivot.add(band);
    astroStripesMeshes.push(band);
  }
  for (const legBuilt of [leftLegBuilt, rightLegBuilt]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.102, 0.022, 10, 20), astroOrangeMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(0, -0.08, 0);
    band.visible = false;
    legBuilt.lowerPivot.add(band);
    astroStripesMeshes.push(band);
  }

  // Beach open sandal straps sitting cleanly over bare toes
  const beachSandalMeshes: THREE.Mesh[] = [];
  for (const legBuilt of [leftLegBuilt, rightLegBuilt]) {
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.02, 8, 18, Math.PI), sandalStrapMat);
    strap.position.set(0, -0.34, -0.08);
    strap.visible = false;
    legBuilt.lowerPivot.add(strap);
    beachSandalMeshes.push(strap);
  }

  // 6. Raised "רק ביבי" protest sign — sized so the entire sign fits comfortably inside the showcase!
  const signPivot = new THREE.Group();
  signPivot.position.set(0.05, -0.25, -0.02);
  rightArmBuilt.lowerPivot.add(signPivot);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.98, 12),
    new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.68, metalness: 0.04 }),
  );
  pole.position.set(0, 0.34, 0);
  signPivot.add(pole);

  const edgeMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.5, metalness: 0.14 });
  const signFaceMat = new THREE.MeshBasicMaterial({ map: textures.sign });
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.06, 0.66, 0.048),
    [edgeMat, edgeMat, edgeMat, edgeMat, signFaceMat, signFaceMat],
  );
  signBoard.position.set(-0.04, 0.8, 0);
  signPivot.add(signBoard);

  rightArmBuilt.pivot.rotation.x = -2.35;
  rightArmBuilt.pivot.rotation.z = -0.18;
  signPivot.rotation.x = 2.35;
  signPivot.rotation.z = 0.1;

  const shieldController = new ShieldBubbleController();
  const shieldAura = shieldController.root;
  root.add(shieldAura);

  const shadow = createShadowMesh(shared, 1.35, 1.35);
  root.add(shadow);

  const skinMats: CharacterSkinMats = {
    torso: torsoMat,
    torsoFrontMat,
    torsoBackMat,
    torsoDecalsGroup,
    collar: collarMat,
    pelvis: pelvisMat,
    belt: beltMat,
    beltGroup,
    sleeves: [torsoSolidMat, leftArmBuilt.pivot.userData.upperMat, rightArmBuilt.pivot.userData.upperMat].filter(Boolean),
    armLowers: [leftArmBuilt.pivot.userData.lowerMat, rightArmBuilt.pivot.userData.lowerMat].filter(Boolean),
    handMats: [leftArmBuilt.pivot.userData.handMat, rightArmBuilt.pivot.userData.handMat].filter(Boolean),
    armCuffs: [leftArmBuilt.pivot.userData.cuffMat, rightArmBuilt.pivot.userData.cuffMat].filter(Boolean),
    armCuffMeshes: [leftArmBuilt.pivot.userData.cuffMesh, rightArmBuilt.pivot.userData.cuffMesh].filter(Boolean),
    wristbandMeshes: [leftArmBuilt.pivot.userData.bandMesh, rightArmBuilt.pivot.userData.bandMesh].filter(Boolean),
    legUppers: [leftLegBuilt.pivot.userData.upperMat, rightLegBuilt.pivot.userData.upperMat].filter(Boolean),
    legLowers: [leftLegBuilt.pivot.userData.lowerMat, rightLegBuilt.pivot.userData.lowerMat].filter(Boolean),
    cap: capBlueMat,
    capBrim: capWhiteMat,
    capTopTrim: capBlueMat,
    capButtonMat,
    capBackStrapMat,
    headbandMat,
    headbandTailsGroup,
    shoes: [leftLegBuilt.pivot.userData.shoeMat, rightLegBuilt.pivot.userData.shoeMat].filter(Boolean),
    shoeSoles: [leftLegBuilt.pivot.userData.soleMat, rightLegBuilt.pivot.userData.soleMat].filter(Boolean),
    ankleCuffs: [leftLegBuilt.pivot.userData.ankleCuffMat, rightLegBuilt.pivot.userData.ankleCuffMat].filter(Boolean),
    shoeLacesMats: [leftLegBuilt.pivot.userData.lacesMat, rightLegBuilt.pivot.userData.lacesMat].filter(Boolean),
    accents: [leftArmBuilt.pivot.userData.bandMat, rightArmBuilt.pivot.userData.bandMat].filter(Boolean),
    signFaceMat,
    signEdgeMat: edgeMat,
    backpackGroup,
    astroPackGroup,
    astroChestGroup,
    astroStripesMeshes,
    turquoiseStripesMeshes,
    beachSandalMeshes,
    chefScarfGroup,
    ninjaSashGroup,
    capGroup,
    hairTuftsGroup,
    ponytailGroup,
    sportyHairGroup,
    headbandGroup,
    chefHatGroup,
    beachGlassesGroup,
    richGlassesGroup,
    ninjaMaskGroup,
    astronautHelmetGroup,
    bibiHairGroup,
  };

  return {
    root,
    bodyGroup,
    head,
    leftArm: leftArmBuilt.pivot,
    rightArm: rightArmBuilt.pivot,
    leftForearm: leftArmBuilt.lowerPivot,
    rightForearm: rightArmBuilt.lowerPivot,
    leftLeg: leftLegBuilt.pivot,
    rightLeg: rightLegBuilt.pivot,
    leftShin: leftLegBuilt.lowerPivot,
    rightShin: rightLegBuilt.lowerPivot,
    signPivot,
    shieldAura,
    shieldController,
    skinMats,
    faceMat,
    shadow,
  };
}

/**
 * Crisp Blocky Low-Poly Israeli Police Officer ("שוטר") using RoundedBoxGeometry,
 * dark navy tactical vest with sharp "משטרה" CanvasTexture front & back, gold badge,
 * thick brown mustache, comical angry brows, black utility belt & boots!
 */
export function createPoliceOfficerChaser(textures: ProceduralTextures, shared: SharedModelAssets): CharacterRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skinColor = 0xeeb98c;
  const shirtBlue = 0x2563eb;
  const vestNavy = 0x0f172a;
  const pantsDark = 0x111827;
  const bootBlack = 0x090b10;
  const goldHex = 0xfacc15;
  const hairBrown = 0x2e1c12;

  // 1. Light-blue/royal-blue shirt base torso (#2563eb)
  const shirtMat = new THREE.MeshLambertMaterial({ color: shirtBlue });
  const torso = new THREE.Mesh(
    new RoundedBoxGeometry(0.74, 0.72, 0.42, 2, 0.065),
    shirtMat,
  );
  torso.position.y = 1.18;
  bodyGroup.add(torso);

  // Shirt collar peeking cleanly around neck
  const collar = new THREE.Mesh(
    new RoundedBoxGeometry(0.32, 0.075, 0.27, 2, 0.025),
    shirtMat,
  );
  collar.position.y = 1.565;
  bodyGroup.add(collar);

  // 2. Distinct 3D Dark Navy Tactical Vest (#0f172a) with crisp front & back "משטרה" CanvasTexture panels!
  const vestMat = new THREE.MeshLambertMaterial({ color: vestNavy });
  const vestShell = new THREE.Mesh(
    new RoundedBoxGeometry(0.7, 0.56, 0.46, 2, 0.05),
    vestMat,
  );
  vestShell.position.y = 1.19;
  bodyGroup.add(vestShell);

  // Shoulder vest straps
  for (const sx of [-0.23, 0.23]) {
    const vStrap = new THREE.Mesh(
      new RoundedBoxGeometry(0.14, 0.08, 0.44, 1, 0.02),
      vestMat,
    );
    vStrap.position.set(sx, 1.515, 0);
    bodyGroup.add(vStrap);

    const pip = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 0.025, 0.045),
      new THREE.MeshBasicMaterial({ color: goldHex }),
    );
    pip.position.set(sx, 1.56, 0);
    bodyGroup.add(pip);
  }

  // Razor-sharp FRONT tactical vest panel (facing -Z) with pockets, yellow stripe & "משטרה"
  const frontPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.49),
    new THREE.MeshLambertMaterial({ map: textures.policeVestFront }),
  );
  frontPanel.position.set(0, 1.185, -0.234);
  frontPanel.rotation.y = Math.PI;
  bodyGroup.add(frontPanel);

  // Razor-sharp BACK tactical vest panel (facing +Z) with yellow stripe & "משטרה"
  const backPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(0.58, 0.49),
    new THREE.MeshLambertMaterial({ map: textures.policeVestBack }),
  );
  backPanel.position.set(0, 1.185, 0.234);
  bodyGroup.add(backPanel);

  // Raised gold police chest badge shield (viewer's right = officer's left chest, -X!)
  const badge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.072, 0.062, 0.032, 6),
    new THREE.MeshBasicMaterial({ color: goldHex }),
  );
  badge.rotation.x = Math.PI / 2;
  badge.position.set(-0.18, 1.32, -0.246);
  bodyGroup.add(badge);

  // 3. Dark trousers pelvis, black utility belt, white/silver buckle & side pouches
  const pelvis = new THREE.Mesh(
    new RoundedBoxGeometry(0.68, 0.28, 0.4, 2, 0.055),
    new THREE.MeshLambertMaterial({ color: pantsDark }),
  );
  pelvis.position.y = 0.74;
  bodyGroup.add(pelvis);

  const belt = new THREE.Mesh(
    new RoundedBoxGeometry(0.75, 0.11, 0.455, 2, 0.028),
    vestMat,
  );
  belt.position.y = 0.865;
  bodyGroup.add(belt);

  const buckle = new THREE.Mesh(
    new RoundedBoxGeometry(0.15, 0.105, 0.055, 1, 0.015),
    new THREE.MeshBasicMaterial({ color: 0xf1f5f9 }),
  );
  buckle.position.set(0, 0.865, -0.232);
  bodyGroup.add(buckle);

  // Side radio + tactical pouch
  const radio = new THREE.Mesh(
    new RoundedBoxGeometry(0.12, 0.2, 0.14, 1, 0.02),
    vestMat,
  );
  radio.position.set(0.39, 0.88, 0.02);
  bodyGroup.add(radio);

  const antenna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.014, 0.2, 6),
    vestMat,
  );
  antenna.position.set(0.4, 1.07, 0.02);
  bodyGroup.add(antenna);

  const pouch = new THREE.Mesh(
    new RoundedBoxGeometry(0.12, 0.16, 0.15, 1, 0.02),
    vestMat,
  );
  pouch.position.set(-0.39, 0.86, 0.02);
  bodyGroup.add(pouch);

  // 4. Head with razor-sharp angry-brows + thick brown mustache face panel & neat brown hair
  const head = new THREE.Group();
  head.position.set(0, 1.61, 0);
  bodyGroup.add(head);
  addBlockyHead(head, textures.policeFaceFront, skinColor, 0.49, 0.45, 0.45);

  const hairMat = new THREE.MeshLambertMaterial({ color: hairBrown });
  const backHair = new THREE.Mesh(
    new RoundedBoxGeometry(0.51, 0.26, 0.22, 2, 0.06),
    hairMat,
  );
  backHair.position.set(0, 0.24, 0.14);
  head.add(backHair);
  for (const sx of [-0.24, 0.24]) {
    const sideHair = new THREE.Mesh(
      new RoundedBoxGeometry(0.055, 0.17, 0.16, 1, 0.015),
      hairMat,
    );
    sideHair.position.set(sx, 0.27, -0.02);
    head.add(sideHair);
  }

  // Dark navy peaked Police Cap (#0f172a) with small gold emblem badge
  const capBand = new THREE.Mesh(
    new RoundedBoxGeometry(0.52, 0.11, 0.5, 2, 0.03),
    vestMat,
  );
  capBand.position.set(0, 0.43, 0.01);
  head.add(capBand);

  const capTop = new THREE.Mesh(
    new RoundedBoxGeometry(0.6, 0.13, 0.58, 2, 0.045),
    new THREE.MeshLambertMaterial({ color: 0x172554 }),
  );
  capTop.position.set(0, 0.52, 0.02);
  capTop.rotation.x = -0.07;
  head.add(capTop);

  // Glossy black forward visor (-Z)
  const capVisor = new THREE.Mesh(
    new RoundedBoxGeometry(0.49, 0.045, 0.26, 2, 0.018),
    new THREE.MeshLambertMaterial({ color: bootBlack }),
  );
  capVisor.position.set(0, 0.39, -0.27);
  capVisor.rotation.x = 0.12;
  head.add(capVisor);

  // Small gold emblem shield on front of cap
  const emblem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.068, 0.052, 0.032, 6),
    new THREE.MeshBasicMaterial({ color: goldHex }),
  );
  emblem.rotation.x = Math.PI / 2 - 0.06;
  emblem.position.set(0, 0.495, -0.275);
  head.add(emblem);

  // 5. Articulated 2-joint legs & chunky black boots
  const leftLegBuilt = makeBlockyLimb({
    upperColor: pantsDark,
    lowerColor: pantsDark,
    shoeColor: bootBlack,
    soleColor: 0x1e293b,
    width: 0.245,
    length: 0.7,
    isLeg: true,
    isBoot: true,
  });
  leftLegBuilt.pivot.position.set(-0.195, 0.7, 0);
  bodyGroup.add(leftLegBuilt.pivot);

  const rightLegBuilt = makeBlockyLimb({
    upperColor: pantsDark,
    lowerColor: pantsDark,
    shoeColor: bootBlack,
    soleColor: 0x1e293b,
    width: 0.245,
    length: 0.7,
    isLeg: true,
    isBoot: true,
  });
  rightLegBuilt.pivot.position.set(0.195, 0.7, 0);
  bodyGroup.add(rightLegBuilt.pivot);

  // 6. Articulated 2-joint arms (blue sleeves #2563eb with dark cuffs)
  const leftArmBuilt = makeBlockyLimb({
    upperColor: shirtBlue,
    lowerColor: skinColor,
    cuffColor: vestNavy,
    shoeColor: skinColor,
    width: 0.21,
    length: 0.6,
    isLeg: false,
  });
  leftArmBuilt.pivot.position.set(-0.48, 1.43, 0);
  bodyGroup.add(leftArmBuilt.pivot);

  const rightArmBuilt = makeBlockyLimb({
    upperColor: shirtBlue,
    lowerColor: skinColor,
    cuffColor: vestNavy,
    shoeColor: skinColor,
    width: 0.21,
    length: 0.6,
    isLeg: false,
  });
  rightArmBuilt.pivot.position.set(0.48, 1.43, 0);
  bodyGroup.add(rightArmBuilt.pivot);

  const shadow = createShadowMesh(shared, 1.5, 1.5);
  root.add(shadow);

  return {
    root,
    bodyGroup,
    head,
    leftArm: leftArmBuilt.pivot,
    rightArm: rightArmBuilt.pivot,
    leftForearm: leftArmBuilt.lowerPivot,
    rightForearm: rightArmBuilt.lowerPivot,
    leftLeg: leftLegBuilt.pivot,
    rightLeg: rightLegBuilt.pivot,
    leftShin: leftLegBuilt.lowerPivot,
    rightShin: rightLegBuilt.lowerPivot,
    shadow,
  };
}

export function createCoffeeCup(shared: SharedModelAssets): THREE.Group {
  const g = new THREE.Group();

  const halo = new THREE.Mesh(shared.coffeeHaloGeo, shared.coffeeHaloMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = -0.34;
  g.add(halo);

  const cup = new THREE.Mesh(shared.coffeeCupGeo, shared.coffeeCupMat);
  g.add(cup);

  const lid = new THREE.Mesh(shared.coffeeLidGeo, shared.coffeeLidMat);
  lid.position.y = 0.33;
  g.add(lid);

  return g;
}

export function createPowerUpMesh(type: PowerUpType, shared?: SharedModelAssets): THREE.Group {
  const g = new THREE.Group();

  // Horizontal glowing cyan energy ring beneath floating power-up (matches reference pedestal ring)
  const glowRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.036, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee }),
  );
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.y = -0.62;
  g.add(glowRing);

  const glowHalo = new THREE.Mesh(
    new THREE.RingGeometry(0.5, 0.76, 28),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  glowHalo.rotation.x = -Math.PI / 2;
  glowHalo.position.y = -0.625;
  g.add(glowHalo);

  const cyanSparkMat = new THREE.MeshBasicMaterial({ color: 0x67e8f9 });
  const cyanArcMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.88,
  });

  // Helper for crisp tiny 4-point cyan sparkle stars
  const addSparkStar = (parent: THREE.Object3D, x: number, y: number, z: number, s: number) => {
    const star = new THREE.Group();
    star.position.set(x, y, z);
    const v = new THREE.Mesh(new THREE.OctahedronGeometry(s, 0), cyanSparkMat);
    v.scale.set(0.38, 1.35, 0.38);
    const h = new THREE.Mesh(new THREE.OctahedronGeometry(s, 0), cyanSparkMat);
    h.scale.set(1.35, 0.38, 0.38);
    star.add(v, h);
    parent.add(star);
  };

  if (type === 'magnet') {
    const magnetGroup = new THREE.Group();
    magnetGroup.rotation.z = -0.62; // Classic diagonal tilt matching reference
    magnetGroup.position.set(-0.08, -0.02, 0);
    g.add(magnetGroup);

    const redMat = new THREE.MeshLambertMaterial({ color: 0xef4444, flatShading: true });
    const blueMat = new THREE.MeshLambertMaterial({ color: 0x2563eb, flatShading: true });
    const silverMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0, flatShading: true });

    // Chunky faceted 3D U-shaped profile extruded cleanly (left = red, right = blue)
    const buildHalfArch = (side: -1 | 1, mat: THREE.MeshLambertMaterial) => {
      const shape = new THREE.Shape();
      const rOut = 0.44;
      const rIn = 0.21;
      const legH = 0.32;
      const segs = 5;

      // Start at bottom center seam
      shape.moveTo(0, -rOut);
      // Outer curve toward arm
      for (let i = 1; i <= segs; i++) {
        const a = -Math.PI / 2 + side * (Math.PI / 2) * (i / segs);
        shape.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
      }
      // Straight outer arm up
      shape.lineTo(side * rOut, legH);
      // Top outer-to-inner edge
      shape.lineTo(side * rIn, legH);
      // Straight inner arm down
      shape.lineTo(side * rIn, 0);
      // Inner curve back to bottom seam
      for (let i = segs - 1; i >= 0; i--) {
        const a = -Math.PI / 2 + side * (Math.PI / 2) * (i / segs);
        shape.lineTo(Math.cos(a) * rIn, Math.sin(a) * rIn);
      }
      shape.closePath();

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelThickness: 0.035,
        bevelSize: 0.028,
        bevelSegments: 1,
      });
      geo.translate(0, 0, -0.11);
      return new THREE.Mesh(geo, mat);
    };

    magnetGroup.add(buildHalfArch(-1, redMat));
    magnetGroup.add(buildHalfArch(1, blueMat));

    // Faceted blocky metallic silver pole caps on both open ends
    for (const sx of [-0.325, 0.325]) {
      const tip = new THREE.Mesh(
        new THREE.BoxGeometry(0.27, 0.16, 0.27),
        silverMat,
      );
      tip.position.set(sx, 0.4, 0);
      magnetGroup.add(tip);
    }

    // Subtle cyan energy wave arcs leaping off the magnet poles
    for (const [sx, sy, rz] of [
      [-0.3, 0.59, 0.25],
      [0.24, 0.56, -0.22],
      [-0.14, 0.64, 0.05],
    ] as const) {
      const arc = new THREE.Mesh(
        new THREE.TorusGeometry(0.095, 0.016, 5, 10, Math.PI * 0.72),
        cyanArcMat,
      );
      arc.position.set(sx, sy, 0.04);
      arc.rotation.z = rz;
      magnetGroup.add(arc);
    }

    addSparkStar(magnetGroup, -0.42, 0.72, 0.1, 0.065);
    addSparkStar(magnetGroup, 0.42, 0.64, 0.1, 0.052);

    // Two mini coffee cups pulled diagonally toward the magnet tips!
    if (shared) {
      const cupSpecs = [
        { x: 0.26, y: 0.56, z: 0.05, s: 0.46, rz: -0.58 },
        { x: 0.56, y: 0.22, z: 0.08, s: 0.36, rz: -0.68 },
      ];
      for (const spec of cupSpecs) {
        const miniCup = new THREE.Group();
        const cup = new THREE.Mesh(shared.coffeeCupGeo, shared.coffeeCupMat);
        const lid = new THREE.Mesh(shared.coffeeLidGeo, shared.coffeeLidMat);
        lid.position.y = 0.33;
        miniCup.add(cup, lid);
        miniCup.scale.setScalar(spec.s);
        miniCup.position.set(spec.x, spec.y, spec.z);
        miniCup.rotation.set(0.1, 0.4, spec.rz);
        g.add(miniCup);
      }
    }
  } else {
    // Heroic Low-Poly Faceted Silver & Glowing Crystal Blue Shield!
    const shieldGroup = new THREE.Group();
    shieldGroup.position.set(0, 0.02, 0);
    g.add(shieldGroup);

    const makeKiteShape = (scale: number) => {
      const s = new THREE.Shape();
      s.moveTo(0, 0.56 * scale);
      s.lineTo(0.45 * scale, 0.36 * scale);
      s.lineTo(0.39 * scale, -0.18 * scale);
      s.lineTo(0, -0.56 * scale);
      s.lineTo(-0.39 * scale, -0.18 * scale);
      s.lineTo(-0.45 * scale, 0.36 * scale);
      s.closePath();
      return s;
    };

    // 1. Thick beveled silver/metallic outer shield frame
    const outerGeo = new THREE.ExtrudeGeometry(makeKiteShape(1.0), {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.045,
      bevelSegments: 1,
    });
    outerGeo.translate(0, 0, -0.07);
    const silverFrame = new THREE.Mesh(
      outerGeo,
      new THREE.MeshLambertMaterial({ color: 0xdbe3ee, flatShading: true }),
    );
    shieldGroup.add(silverFrame);

    // 2. Glowing bright cyan inner rim line
    const rimGeo = new THREE.ExtrudeGeometry(makeKiteShape(0.84), {
      depth: 0.16,
      bevelEnabled: false,
    });
    rimGeo.translate(0, 0, -0.08);
    const cyanRim = new THREE.Mesh(
      rimGeo,
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    shieldGroup.add(cyanRim);

    // 3. Multi-faceted crystal blue diamond gem core (both front & back faces!)
    const ringPts: Array<[number, number]> = [
      [0, 0.43],
      [0.34, 0.27],
      [0.29, -0.13],
      [0, -0.43],
      [-0.29, -0.13],
      [-0.34, 0.27],
    ];
    const verts: number[] = [];
    const apexZ = 0.21;
    const edgeZ = 0.085;
    for (let i = 0; i < ringPts.length; i++) {
      const [x1, y1] = ringPts[i];
      const [x2, y2] = ringPts[(i + 1) % ringPts.length];
      // Front crystal facet triangle
      verts.push(0, 0.02, apexZ, x1, y1, edgeZ, x2, y2, edgeZ);
      // Back crystal facet triangle
      verts.push(0, 0.02, -apexZ, x2, y2, -edgeZ, x1, y1, -edgeZ);
    }
    const gemGeo = new THREE.BufferGeometry();
    gemGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    gemGeo.computeVertexNormals();
    const gemMesh = new THREE.Mesh(
      gemGeo,
      new THREE.MeshLambertMaterial({
        color: 0x0ea5e9,
        emissive: 0x0369a1,
        emissiveIntensity: 0.48,
        flatShading: true,
      }),
    );
    shieldGroup.add(gemMesh);

    // Crisp lighter-cyan upper core crystal highlight matching reference
    const hiPts: Array<[number, number]> = [
      [0, 0.28],
      [0.2, 0.17],
      [0.16, -0.07],
      [0, -0.25],
      [-0.16, -0.07],
      [-0.2, 0.17],
    ];
    const hiVerts: number[] = [];
    for (let i = 0; i < hiPts.length; i++) {
      const [x1, y1] = hiPts[i];
      const [x2, y2] = hiPts[(i + 1) % hiPts.length];
      hiVerts.push(0, 0.03, apexZ + 0.022, x1, y1, edgeZ + 0.032, x2, y2, edgeZ + 0.032);
      hiVerts.push(0, 0.03, -(apexZ + 0.022), x2, y2, -(edgeZ + 0.032), x1, y1, -(edgeZ + 0.032));
    }
    const hiGeo = new THREE.BufferGeometry();
    hiGeo.setAttribute('position', new THREE.Float32BufferAttribute(hiVerts, 3));
    hiGeo.computeVertexNormals();
    const hiMesh = new THREE.Mesh(
      hiGeo,
      new THREE.MeshBasicMaterial({
        color: 0x67e8f9,
        transparent: true,
        opacity: 0.42,
      }),
    );
    shieldGroup.add(hiMesh);

    // 4. Crisp 4-point cyan sparkle stars & energy wisps around the shield
    addSparkStar(shieldGroup, 0.56, 0.34, 0.08, 0.075);
    addSparkStar(shieldGroup, -0.58, 0.24, 0.08, 0.06);
    addSparkStar(shieldGroup, 0.46, -0.34, 0.08, 0.048);
    addSparkStar(shieldGroup, -0.44, -0.38, 0.08, 0.042);

    for (const side of [-1, 1] as const) {
      const wisp = new THREE.Mesh(
        new THREE.TorusGeometry(0.56, 0.018, 5, 12, Math.PI * 0.36),
        cyanArcMat,
      );
      wisp.position.set(0, -0.02, 0);
      wisp.rotation.z = side === 1 ? -0.35 : Math.PI - 0.85;
      shieldGroup.add(wisp);
    }
  }

  return g;
}

export function createPoliceCar(textures: ProceduralTextures, shared: SharedModelAssets): PoliceCarHandle {
  const g = new THREE.Group();

  const whiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
  const sideMat = new THREE.MeshLambertMaterial({ map: textures.policeSide });
  const hubMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });

  // Lower main sedan body with "משטרה" livery wrapped on both long faces
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(2.58, 0.54, 1.24),
    [whiteMat, whiteMat, whiteMat, shared.bumperMat, sideMat, sideMat],
  );
  chassis.position.y = 0.52;
  g.add(chassis);

  // Dark front & rear bumpers
  for (const bx of [-1.31, 1.31]) {
    const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 1.26), shared.bumperMat);
    bumper.position.set(bx, 0.34, 0);
    g.add(bumper);
  }

  // Glowing warm amber headlights (front +X side) & red taillights (-X side)
  for (const lz of [-0.42, 0.42]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.26), shared.headlightMat);
    hl.position.set(1.3, 0.58, lz);
    g.add(hl);

    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.15, 0.24), shared.taillightMat);
    tl.position.set(-1.3, 0.58, lz);
    g.add(tl);
  }

  // Sculpted cabin roof + recessed dark window band
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.38, 1.12), whiteMat);
  cabin.position.set(-0.08, 0.96, 0);
  g.add(cabin);

  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.28, 1.16), shared.glassMat);
  sideGlass.position.set(-0.08, 0.95, 0);
  g.add(sideGlass);

  const windshields = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.27, 0.96), shared.glassMat);
  windshields.position.set(-0.08, 0.95, 0);
  g.add(windshields);

  // Roof lightbar mounting base + flashing red/blue beacons
  const barBase = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.72), shared.bumperMat);
  barBase.position.set(-0.08, 1.18, 0);
  g.add(barBase);

  const redMat = new THREE.MeshBasicMaterial({ color: 0xff2a2a });
  const blueMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });

  const redLight = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.32), redMat);
  redLight.position.set(-0.08, 1.25, -0.17);
  g.add(redLight);

  const blueLight = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.32), blueMat);
  blueLight.position.set(-0.08, 1.25, 0.17);
  g.add(blueLight);

  // Wheels with silver hubcaps
  const hubGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.28, 8);
  for (const wx of [-0.82, 0.82]) {
    for (const wz of [-0.58, 0.58]) {
      const wheel = new THREE.Mesh(shared.wheelGeo, shared.wheelMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.scale.set(0.88, 0.85, 0.88);
      wheel.position.set(wx, 0.31, wz);
      g.add(wheel);

      const hub = new THREE.Mesh(hubGeo, hubMat);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(wx, 0.31, wz);
      g.add(hub);
    }
  }

  const shadow = createShadowMesh(shared, 2.95, 1.85);
  g.add(shadow);
  g.userData.height = POLICE_CAR_HEIGHT;

  return { root: g, redMat, blueMat };
}

export function createMovingCar(shared: SharedModelAssets, colorIndex: number): MovingCarHandle {
  const g = new THREE.Group();
  const bodyMat = shared.carColors[colorIndex % shared.carColors.length];
  const wheels: THREE.Mesh[] = [];

  const body = new THREE.Mesh(shared.carBodyGeo, bodyMat);
  body.position.y = 0.74;
  g.add(body);

  const cabin = new THREE.Mesh(shared.carCabinGeo, bodyMat);
  cabin.position.set(0, 1.44, -0.22);
  g.add(cabin);

  // Single merged window glass band (front + sides + rear!)
  const glassBand = new THREE.Mesh(shared.carSideGlassGeo, shared.glassMat);
  glassBand.position.set(0, 1.44, -0.22);
  g.add(glassBand);

  const frontBumper = new THREE.Mesh(shared.carBumperGeo, shared.bumperMat);
  frontBumper.position.set(0, 0.42, 2.15);
  g.add(frontBumper);

  for (const hx of [-0.68, 0.68]) {
    const hl = new THREE.Mesh(shared.carHeadlightGeo, shared.headlightMat);
    hl.position.set(hx, 0.78, 2.16);
    g.add(hl);
  }

  for (const wx of [-0.98, 0.98]) {
    for (const wz of [-1.32, 1.32]) {
      const wheel = new THREE.Mesh(shared.wheelGeo, shared.wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, 0.36, wz);
      g.add(wheel);
      wheels.push(wheel);
    }
  }

  const shadow = createShadowMesh(shared, 2.45, 4.9);
  g.add(shadow);
  g.userData.height = 1.95;

  return { root: g, wheels };
}

export function createHighGantryBarrier(shared: SharedModelAssets): THREE.Group {
  const g = new THREE.Group();

  for (const sx of [-1.22, 1.22]) {
    const post = new THREE.Mesh(shared.gantryPostGeo, shared.gantryPostMat);
    post.position.set(sx, 1.375, 0);
    g.add(post);

    const foot = new THREE.Mesh(shared.gantryFootGeo, shared.gantryFootMat);
    foot.position.set(sx, 0.11, 0);
    g.add(foot);
  }

  const beam = new THREE.Mesh(shared.gantryBeamGeo, shared.gantryBeamMat);
  beam.position.set(0, 1.84, 0);
  g.add(beam);

  const cap = new THREE.Mesh(shared.gantryCapGeo, shared.gantryPostMat);
  cap.position.set(0, 2.4, 0);
  g.add(cap);

  return g;
}

/**
 * Tall impassable concrete wall barrier — cannot jump over and cannot slide under!
 */
export function createWallBarrier(shared: SharedModelAssets): THREE.Group {
  const g = new THREE.Group();

  const wall = new THREE.Mesh(shared.wallGeo, [
    shared.wallSideMat,
    shared.wallSideMat,
    shared.wallCapMat,
    shared.wallCapMat,
    shared.wallFrontMat,
    shared.wallFrontMat,
  ]);
  wall.position.y = WALL_HEIGHT / 2;
  g.add(wall);

  const cap = new THREE.Mesh(shared.wallCapGeo, shared.wallCapMat);
  cap.position.y = WALL_HEIGHT + 0.08;
  g.add(cap);

  const shadow = createShadowMesh(shared, 2.85, 1.35);
  g.add(shadow);

  g.userData.height = WALL_HEIGHT;
  return g;
}

export function createPalmTree(): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshLambertMaterial({ color: 0x714b2d });
  const leafMat = new THREE.MeshLambertMaterial({ color: 0x2d6833, side: THREE.DoubleSide });
  const leafTipMat = new THREE.MeshLambertMaterial({ color: 0x3b7f3a, side: THREE.DoubleSide });

  // Tapered ringed sunset palm trunk
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.44, 6.4, 7), trunkMat);
  trunk.position.y = 3.2;
  g.add(trunk);

  // Full arched crown of 7 palm fronds
  const frondCount = 7;
  for (let i = 0; i < frondCount; i++) {
    const angle = (i / frondCount) * Math.PI * 2;
    const frondPivot = new THREE.Group();
    frondPivot.position.y = 6.25;
    frondPivot.rotation.y = angle;

    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.08, 1.75), leafMat);
    inner.position.set(0, 0.14, 0.82);
    inner.rotation.x = -0.18;
    frondPivot.add(inner);

    const outer = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.07, 1.65), leafTipMat);
    outer.position.set(0, -0.35, 2.22);
    outer.rotation.x = 0.56;
    frondPivot.add(outer);

    g.add(frondPivot);
  }

  return g;
}

/**
 * Authentic Tel Aviv apartment building with rooftop parapet & Israeli solar water heater (דוד שמש).
 */
export function createTelAvivBuilding(
  mat: THREE.MeshLambertMaterial,
  width: number,
  height: number,
  depth: number,
): THREE.Group {
  const g = new THREE.Group();
  const trimMat = new THREE.MeshLambertMaterial({ color: 0x9c7f63 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), mat);
  body.position.y = height / 2 - 0.1;
  g.add(body);

  // Rooftop parapet lip
  const roof = new THREE.Mesh(new THREE.BoxGeometry(width + 0.45, 0.55, depth + 0.45), trimMat);
  roof.position.y = height - 0.05;
  g.add(roof);

  // Iconic rooftop solar water heater (דוד שמש) silhouette
  const tankMat = new THREE.MeshLambertMaterial({ color: 0xe7e5e4 });
  const panelMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.7, 8), tankMat);
  tank.position.set(-width * 0.2, height + 0.95, 0);
  g.add(tank);

  const panel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.12, 1.4), panelMat);
  panel.position.set(width * 0.15, height + 0.8, 0);
  panel.rotation.z = -0.5;
  g.add(panel);

  return g;
}

/**
 * Distant twilight skyline tower silhouette framing the sunset horizon.
 */
export function createDistantSkylineTower(width: number, height: number, depth: number, colorHex: number): THREE.Mesh {
  const tower = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshBasicMaterial({ color: colorHex, transparent: true, opacity: 0.72 }),
  );
  tower.position.y = height / 2 - 0.5;
  return tower;
}

export function createOverheadSign(textures: ProceduralTextures, signIndex: number): THREE.Group {
  const g = new THREE.Group();
  const metalMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
  const span = ROAD_WIDTH + 1.8;

  for (const sx of [-span / 2, span / 2]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 7.6, 6), metalMat);
    pillar.position.set(sx, 3.8, 0);
    g.add(pillar);
  }

  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(span + 0.6, 0.42, 0.42), metalMat);
  crossbar.position.set(0, 7.2, 0);
  g.add(crossbar);

  const tex = textures.highwaySigns[signIndex % textures.highwaySigns.length];
  const signFace = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 2.3, 0.24),
    new THREE.MeshBasicMaterial({ map: tex }),
  );
  signFace.position.set(0, 7.35, 0.28);
  g.add(signFace);

  return g;
}

export function createStreetLamp(): THREE.Group {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 7.6, 6), poleMat);
  pole.position.y = 3.8;
  g.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 0.1), poleMat);
  arm.position.set(0.9, 7.5, 0);
  g.add(arm);

  const bulb = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.16, 0.3),
    new THREE.MeshBasicMaterial({ color: 0xffe49c }),
  );
  bulb.position.set(1.65, 7.42, 0);
  g.add(bulb);

  return g;
}
