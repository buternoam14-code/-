import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ProceduralTextures } from './textures';
import { POLICE_CAR_HEIGHT, PowerUpType, ROAD_WIDTH, WALL_HEIGHT } from './types';
import { ShieldBubbleController } from './shieldEffect';

export interface CharacterSkinMats {
  torso: THREE.MeshLambertMaterial;
  torsoFrontMat: THREE.MeshLambertMaterial;
  torsoBackMat: THREE.MeshLambertMaterial;
  torsoDecalsGroup: THREE.Group;
  collar: THREE.MeshLambertMaterial;
  pelvis: THREE.MeshLambertMaterial;
  belt: THREE.MeshLambertMaterial;
  beltGroup: THREE.Group;
  sleeves: THREE.MeshLambertMaterial[];
  armCuffs: THREE.MeshLambertMaterial[];
  armCuffMeshes: THREE.Mesh[];
  wristbandMeshes: THREE.Mesh[];
  legUppers: THREE.MeshLambertMaterial[];
  legLowers: THREE.MeshLambertMaterial[];
  cap: THREE.MeshLambertMaterial;
  capBrim: THREE.MeshLambertMaterial;
  capTopTrim: THREE.MeshLambertMaterial;
  headbandMat: THREE.MeshLambertMaterial;
  headbandTailsGroup: THREE.Group;
  shoes: THREE.MeshLambertMaterial[];
  shoeSoles: THREE.MeshLambertMaterial[];
  ankleCuffs: THREE.MeshLambertMaterial[];
  accents: THREE.MeshLambertMaterial[];
  signFaceMat: THREE.MeshBasicMaterial;
  backpackGroup: THREE.Group;
  astroPackGroup: THREE.Group;
  chefScarfGroup: THREE.Group;
  ninjaSashGroup: THREE.Group;
  capGroup: THREE.Group;
  hairTuftsGroup: THREE.Group;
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
  faceMat?: THREE.MeshLambertMaterial;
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
  const upperMat = new THREE.MeshLambertMaterial({ color: upperColor });
  const lowerMat = new THREE.MeshLambertMaterial({ color: lowerColor });
  pivot.userData.upperMat = upperMat;
  pivot.userData.lowerMat = lowerMat;

  const halfLen = length * 0.5;
  const r = width * 0.24;

  // Upper segment (shoulder->elbow or hip->knee)
  const upper = new THREE.Mesh(
    new RoundedBoxGeometry(width, halfLen + 0.04, width * 0.96, 2, r),
    upperMat,
  );
  upper.position.y = -halfLen * 0.48;
  pivot.add(upper);

  if (cuffColor !== undefined) {
    const cuffMat = new THREE.MeshLambertMaterial({ color: cuffColor });
    const cuff = new THREE.Mesh(
      new RoundedBoxGeometry(width * 1.07, 0.065, width * 1.03, 2, width * 0.1),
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
    new RoundedBoxGeometry(width * 0.88, halfLen + 0.02, width * 0.86, 2, width * 0.22),
    lowerMat,
  );
  lower.position.y = -halfLen * 0.46;
  lowerPivot.add(lower);

  if (isLeg) {
    // Ankle cuff / boot collar
    const ankleCuffMat = new THREE.MeshLambertMaterial({ color: isBoot ? shoeColor : shoeAccentColor });
    const ankleCuff = new THREE.Mesh(
      new RoundedBoxGeometry(width * 0.98, 0.068, width * 0.96, 2, width * 0.12),
      ankleCuffMat,
    );
    ankleCuff.position.y = -halfLen * 0.82;
    lowerPivot.add(ankleCuff);
    pivot.userData.ankleCuffMat = ankleCuffMat;

    const shoeMat = new THREE.MeshLambertMaterial({ color: shoeColor });
    pivot.userData.shoeMat = shoeMat;

    // Crisp blocky sneaker / boot
    const bootH = isBoot ? 0.17 : 0.145;
    const shoe = new THREE.Mesh(
      new RoundedBoxGeometry(width * 1.12, bootH, width * 1.62, 2, width * 0.18),
      shoeMat,
    );
    shoe.position.set(0, -halfLen - 0.01, -width * 0.26);
    lowerPivot.add(shoe);

    // Crisp white sole (or custom skin sole / dark tread on officer boots)
    const soleMat = new THREE.MeshLambertMaterial({ color: soleColor });
    const sole = new THREE.Mesh(
      new RoundedBoxGeometry(width * 1.18, 0.055, width * 1.68, 2, width * 0.08),
      soleMat,
    );
    sole.position.set(0, -halfLen - bootH * 0.48, -width * 0.26);
    lowerPivot.add(sole);
    pivot.userData.soleMat = soleMat;

    if (!isBoot) {
      // Crisp white sneaker laces/toe cap bar
      const stripeMat = new THREE.MeshLambertMaterial({ color: shoeAccentColor });
      const laces = new THREE.Mesh(
        new RoundedBoxGeometry(width * 0.62, 0.045, width * 0.56, 1, 0.015),
        stripeMat,
      );
      laces.position.set(0, -halfLen + bootH * 0.34, -width * 0.54);
      laces.rotation.x = 0.28;
      lowerPivot.add(laces);
      pivot.userData.lacesMat = stripeMat;
    }
  } else {
    if (wristbandColor !== undefined) {
      const bandMat = new THREE.MeshLambertMaterial({ color: wristbandColor });
      pivot.userData.bandMat = bandMat;
      const band = new THREE.Mesh(
        new RoundedBoxGeometry(width * 0.96, 0.072, width * 0.94, 2, width * 0.12),
        bandMat,
      );
      band.position.y = -halfLen * 0.72;
      lowerPivot.add(band);
      pivot.userData.bandMesh = band;
    }

    // Crisp blocky cartoon hand + thumb
    const hand = new THREE.Mesh(
      new RoundedBoxGeometry(width * 0.88, width * 0.9, width * 0.8, 2, width * 0.22),
      lowerMat,
    );
    hand.position.y = -halfLen * 0.98;
    lowerPivot.add(hand);

    const thumb = new THREE.Mesh(
      new RoundedBoxGeometry(width * 0.34, width * 0.48, width * 0.34, 1, width * 0.1),
      lowerMat,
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
): THREE.MeshLambertMaterial {
  const skinMat = new THREE.MeshLambertMaterial({ color: skinHex });
  const earInnerMat = new THREE.MeshLambertMaterial({ color: 0xd99672 });

  const neck = new THREE.Mesh(
    new RoundedBoxGeometry(w * 0.44, 0.15, d * 0.42, 2, 0.04),
    skinMat,
  );
  neck.position.y = 0.01;
  headGroup.add(neck);

  const headBox = new THREE.Mesh(
    new RoundedBoxGeometry(w, h, d, 2, 0.09),
    skinMat,
  );
  headBox.position.y = h * 0.52;
  headGroup.add(headBox);

  // Razor-sharp flat front face panel facing -Z (zero UV wrapping distortion!)
  const faceMat = new THREE.MeshLambertMaterial({ map: frontFaceTex });
  const facePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.78, h * 0.78),
    faceMat,
  );
  facePlane.position.set(0, h * 0.52, -(d * 0.5 + 0.004));
  facePlane.rotation.y = Math.PI;
  headGroup.add(facePlane);

  // Soft blocky side ears
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(
      new RoundedBoxGeometry(0.065, 0.12, 0.095, 2, 0.024),
      skinMat,
    );
    ear.position.set(sx * (w * 0.52), h * 0.5, 0.01);
    headGroup.add(ear);

    const inner = new THREE.Mesh(
      new RoundedBoxGeometry(0.025, 0.065, 0.05, 1, 0.01),
      earInnerMat,
    );
    inner.position.set(sx * (w * 0.55), h * 0.5, 0.005);
    headGroup.add(inner);
  }

  // Cute sculpted nose facing -Z
  const nose = new THREE.Mesh(
    new RoundedBoxGeometry(0.085, 0.078, 0.07, 2, 0.028),
    skinMat,
  );
  nose.position.set(0, h * 0.45, -(d * 0.5 + 0.025));
  headGroup.add(nose);

  return faceMat;
}

export function createPlayerCharacter(textures: ProceduralTextures, shared: SharedModelAssets): CharacterRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const skinColor = 0xf3c299;
  const shirtBlue = 0x1d4ed8;
  const shirtNavy = 0x172554;
  const pantsDark = 0x1e293b;
  const shoeRed = 0xdc2626;
  const bandCyan = 0x38bdf8;
  const hairBrown = 0x4f301b;

  // 1. Torso group — clean Blocky Low-Poly RoundedBoxGeometry with crisp blue/white stripe ONLY on front & back
  const torsoMat = new THREE.MeshLambertMaterial({ map: textures.playerShirt });
  const torsoSolidMat = new THREE.MeshLambertMaterial({ color: shirtBlue });
  const torso = new THREE.Mesh(
    new RoundedBoxGeometry(0.68, 0.68, 0.4, 2, 0.065),
    torsoMat,
  );
  torso.position.y = 1.13;
  // Clean solid blue shoulder cap so top of shoulders stays completely crisp
  const shoulderTrim = new THREE.Mesh(
    new RoundedBoxGeometry(0.7, 0.14, 0.41, 2, 0.055),
    torsoSolidMat,
  );
  shoulderTrim.position.y = 1.43;
  bodyGroup.add(torso, shoulderTrim);

  // Razor-sharp flat front & back torso graphic decal planes for all 7 additional skins!
  const torsoDecalsGroup = new THREE.Group();
  torsoDecalsGroup.visible = false;
  bodyGroup.add(torsoDecalsGroup);

  const torsoFrontMat = new THREE.MeshLambertMaterial({ map: textures.skinTorsoFront.sporty });
  const torsoFrontPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.6), torsoFrontMat);
  torsoFrontPlane.position.set(0, 1.13, -0.205);
  torsoFrontPlane.rotation.y = Math.PI;
  torsoDecalsGroup.add(torsoFrontPlane);

  const torsoBackMat = new THREE.MeshLambertMaterial({ map: textures.skinTorsoBack.sporty });
  const torsoBackPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.6), torsoBackMat);
  torsoBackPlane.position.set(0, 1.13, 0.205);
  torsoDecalsGroup.add(torsoBackPlane);

  // Neat shirt collar ring
  const collarMat = new THREE.MeshLambertMaterial({ color: shirtNavy });
  const collar = new THREE.Mesh(
    new RoundedBoxGeometry(0.28, 0.06, 0.24, 2, 0.025),
    collarMat,
  );
  collar.position.y = 1.5;
  bodyGroup.add(collar);

  // Pelvis / hips in dark blue (#1e293b)
  const pelvisMat = new THREE.MeshLambertMaterial({ color: pantsDark });
  const pelvis = new THREE.Mesh(
    new RoundedBoxGeometry(0.64, 0.26, 0.38, 2, 0.055),
    pelvisMat,
  );
  pelvis.position.y = 0.72;
  bodyGroup.add(pelvis);

  // Warm brown belt + crisp white/silver buckle (grouped so outfits like chef/beach/astro can hide it)
  const beltGroup = new THREE.Group();
  bodyGroup.add(beltGroup);
  const beltMat = new THREE.MeshLambertMaterial({ color: 0x6f4528 });
  const belt = new THREE.Mesh(
    new RoundedBoxGeometry(0.69, 0.09, 0.425, 2, 0.028),
    beltMat,
  );
  belt.position.y = 0.855;
  beltGroup.add(belt);

  const beltBuckle = new THREE.Mesh(
    new RoundedBoxGeometry(0.14, 0.095, 0.055, 1, 0.015),
    new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }),
  );
  beltBuckle.position.set(0, 0.855, -0.215);
  beltGroup.add(beltBuckle);

  // Chef bright red tied neckerchief scarf + hanging tails on front chest
  const chefScarfGroup = new THREE.Group();
  chefScarfGroup.visible = false;
  bodyGroup.add(chefScarfGroup);
  const chefRedMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.048, 8, 16), chefRedMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.set(0, 1.505, 0);
  chefScarfGroup.add(scarfRing);
  const scarfKnotCenter = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 6), chefRedMat);
  scarfKnotCenter.position.set(0, 1.46, -0.205);
  chefScarfGroup.add(scarfKnotCenter);
  for (const [sx, rz] of [[-0.055, 0.28], [0.055, -0.28]] as const) {
    const tail = new THREE.Mesh(new RoundedBoxGeometry(0.075, 0.22, 0.045, 1, 0.016), chefRedMat);
    tail.position.set(sx, 1.35, -0.22);
    tail.rotation.z = rz;
    tail.rotation.x = -0.14;
    chefScarfGroup.add(tail);
  }

  // Ninja purple waist sash with hanging tied tails
  const ninjaSashGroup = new THREE.Group();
  ninjaSashGroup.visible = false;
  bodyGroup.add(ninjaSashGroup);
  const ninjaPurpleMat = new THREE.MeshLambertMaterial({ color: 0x7e22ce });
  const sashBand = new THREE.Mesh(new RoundedBoxGeometry(0.7, 0.1, 0.43, 2, 0.03), ninjaPurpleMat);
  sashBand.position.y = 0.855;
  ninjaSashGroup.add(sashBand);
  const sashKnot = new THREE.Mesh(new RoundedBoxGeometry(0.12, 0.12, 0.08, 1, 0.02), ninjaPurpleMat);
  sashKnot.position.set(-0.08, 0.855, -0.225);
  ninjaSashGroup.add(sashKnot);
  for (const [sx, rz, len] of [[-0.14, 0.22, 0.26], [-0.03, -0.18, 0.21]] as const) {
    const tail = new THREE.Mesh(new RoundedBoxGeometry(0.07, len, 0.035, 1, 0.012), ninjaPurpleMat);
    tail.position.set(sx, 0.72, -0.232);
    tail.rotation.z = rz;
    ninjaSashGroup.add(tail);
  }

  // 2. Dark charcoal/black Backpack Group with straps clearly visible on front chest!
  const backpackGroup = new THREE.Group();
  bodyGroup.add(backpackGroup);

  const packMat = new THREE.MeshLambertMaterial({ color: 0x1e232c });
  const packDarkMat = new THREE.MeshLambertMaterial({ color: 0x14171e });
  const strapMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
  const pinMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });

  const packMain = new THREE.Mesh(
    new RoundedBoxGeometry(0.46, 0.48, 0.22, 2, 0.065),
    packMat,
  );
  packMain.position.set(0, 1.15, 0.27);
  backpackGroup.add(packMain);

  const packPocket = new THREE.Mesh(
    new RoundedBoxGeometry(0.36, 0.23, 0.08, 2, 0.032),
    packDarkMat,
  );
  packPocket.position.set(0, 1.05, 0.385);
  backpackGroup.add(packPocket);

  const packZip = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.025, 0.02),
    new THREE.MeshLambertMaterial({ color: 0x475569 }),
  );
  packZip.position.set(0, 1.14, 0.425);
  backpackGroup.add(packZip);

  // Top handle loop
  const packHandle = new THREE.Mesh(
    new RoundedBoxGeometry(0.14, 0.05, 0.05, 1, 0.015),
    packDarkMat,
  );
  packHandle.position.set(0, 1.42, 0.24);
  backpackGroup.add(packHandle);

  // Dark straps curving cleanly over shoulders & down front chest
  for (const sx of [-0.2, 0.2]) {
    const frontStrap = new THREE.Mesh(
      new RoundedBoxGeometry(0.085, 0.56, 0.055, 1, 0.016),
      strapMat,
    );
    frontStrap.position.set(sx, 1.18, -0.215);
    backpackGroup.add(frontStrap);

    const topStrap = new THREE.Mesh(
      new RoundedBoxGeometry(0.088, 0.06, 0.46, 1, 0.018),
      strapMat,
    );
    topStrap.position.set(sx, 1.485, 0.02);
    backpackGroup.add(topStrap);

    const pin = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.038, 0.02), pinMat);
    pin.position.set(sx, 1.32, -0.245);
    backpackGroup.add(pin);
  }

  // 2b. Astronaut white boxy life-support space backpack matching turnaround sheet 2
  const astroPackGroup = new THREE.Group();
  astroPackGroup.visible = false;
  bodyGroup.add(astroPackGroup);
  const apWhiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
  const apGreyMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });
  const apBlueMat = new THREE.MeshLambertMaterial({ color: 0x0284c7 });
  const apOrangeMat = new THREE.MeshLambertMaterial({ color: 0xf97316 });

  const apMain = new THREE.Mesh(new RoundedBoxGeometry(0.5, 0.56, 0.25, 2, 0.06), apWhiteMat);
  apMain.position.set(0, 1.2, 0.3);
  astroPackGroup.add(apMain);

  const apVentL = new THREE.Mesh(new RoundedBoxGeometry(0.16, 0.08, 0.06, 1, 0.015), apBlueMat);
  apVentL.position.set(0, 1.38, 0.43);
  astroPackGroup.add(apVentL);

  const apVentMid = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.16, 0.05, 1, 0.015), apGreyMat);
  apVentMid.position.set(0, 1.16, 0.43);
  astroPackGroup.add(apVentMid);

  const apDot = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.02), apOrangeMat);
  apDot.position.set(-0.08, 1.16, 0.46);
  astroPackGroup.add(apDot);

  for (const sx of [-0.27, 0.27]) {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.42, 8), apGreyMat);
    tank.position.set(sx, 1.16, 0.28);
    astroPackGroup.add(tank);
  }

  // 3. Head Group with crisp flat face panel + smooth hair + ponytail + blue/white cap
  const head = new THREE.Group();
  head.position.set(0, 1.54, 0);
  bodyGroup.add(head);
  const faceMat = addBlockyHead(head, textures.playerFaceFront, skinColor, 0.46, 0.44, 0.43);

  // Hair wrapping sides & nape + centered round brown ponytail peeking under back of cap
  const hairTuftsGroup = new THREE.Group();
  head.add(hairTuftsGroup);
  const hairMat = new THREE.MeshLambertMaterial({ color: hairBrown });
  const tieMat = new THREE.MeshLambertMaterial({ color: 0x1e1410 });

  const hairBack = new THREE.Mesh(
    new RoundedBoxGeometry(0.49, 0.28, 0.2, 2, 0.065),
    hairMat,
  );
  hairBack.position.set(0, 0.22, 0.145);
  hairTuftsGroup.add(hairBack);

  for (const sx of [-0.23, 0.23]) {
    const sideburn = new THREE.Mesh(
      new RoundedBoxGeometry(0.055, 0.17, 0.14, 1, 0.018),
      hairMat,
    );
    sideburn.position.set(sx, 0.26, -0.02);
    hairTuftsGroup.add(sideburn);
  }

  const hairTie = new THREE.Mesh(
    new THREE.TorusGeometry(0.065, 0.022, 6, 12),
    tieMat,
  );
  hairTie.position.set(0, 0.2, 0.255);
  hairTuftsGroup.add(hairTie);

  const ponytail = new THREE.Mesh(
    new THREE.SphereGeometry(0.095, 12, 10),
    hairMat,
  );
  ponytail.position.set(0, 0.185, 0.305);
  ponytail.scale.set(0.95, 1.12, 0.92);
  hairTuftsGroup.add(ponytail);

  // Silver-gray swept-back blocky low-poly hair for secret Bibi skin
  const bibiHairGroup = new THREE.Group();
  bibiHairGroup.visible = false;
  head.add(bibiHairGroup);
  const bibiSilverMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });
  const bibiSilverLightMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
  const bibiSilverShadeMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });

  const bhTop = new THREE.Mesh(
    new RoundedBoxGeometry(0.51, 0.16, 0.49, 2, 0.055),
    bibiSilverLightMat,
  );
  bhTop.position.set(0, 0.455, 0.025);
  bibiHairGroup.add(bhTop);

  // Side-swept front wave parting across forehead
  const bhFrontWave = new THREE.Mesh(
    new RoundedBoxGeometry(0.46, 0.11, 0.2, 2, 0.045),
    bibiSilverMat,
  );
  bhFrontWave.position.set(0.02, 0.47, -0.145);
  bhFrontWave.rotation.set(-0.18, 0, -0.06);
  bibiHairGroup.add(bhFrontWave);

  // Full sculpted silver-gray back head coverage
  const bhBack = new THREE.Mesh(
    new RoundedBoxGeometry(0.5, 0.36, 0.22, 2, 0.06),
    bibiSilverMat,
  );
  bhBack.position.set(0, 0.26, 0.145);
  bibiHairGroup.add(bhBack);

  const bhNape = new THREE.Mesh(
    new RoundedBoxGeometry(0.44, 0.14, 0.14, 1, 0.03),
    bibiSilverShadeMat,
  );
  bhNape.position.set(0, 0.08, 0.18);
  bibiHairGroup.add(bhNape);

  // Clean silver temples & sideburns framing cheeks
  for (const sx of [-0.24, 0.24]) {
    const side = new THREE.Mesh(
      new RoundedBoxGeometry(0.075, 0.28, 0.3, 1, 0.025),
      bibiSilverMat,
    );
    side.position.set(sx, 0.3, 0.02);
    bibiHairGroup.add(side);
    const burn = new THREE.Mesh(
      new RoundedBoxGeometry(0.065, 0.16, 0.12, 1, 0.018),
      bibiSilverShadeMat,
    );
    burn.position.set(sx, 0.21, -0.04);
    bibiHairGroup.add(burn);
  }

  // 1. Classic blue cap (#1d4ed8) with crisp white-trimmed forward visor & white button
  const capGroup = new THREE.Group();
  head.add(capGroup);

  const capBlueMat = new THREE.MeshLambertMaterial({ color: 0x1d4ed8 });
  const capWhiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc, side: THREE.DoubleSide });

  const capCrown = new THREE.Mesh(
    new RoundedBoxGeometry(0.5, 0.22, 0.49, 2, 0.09),
    capBlueMat,
  );
  capCrown.position.set(0, 0.425, 0.01);
  capCrown.rotation.x = -0.05;
  capGroup.add(capCrown);

  const capButton = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), capWhiteMat);
  capButton.position.set(0, 0.545, 0.015);
  capGroup.add(capButton);

  // Clean white back adjustment strap above ponytail
  const capBackStrap = new THREE.Mesh(
    new RoundedBoxGeometry(0.16, 0.05, 0.04, 1, 0.012),
    capWhiteMat,
  );
  capBackStrap.position.set(0, 0.345, 0.25);
  capGroup.add(capBackStrap);

  // Forward-projecting blocky-soft visor sitting cleanly above eyebrows (-Z)
  const capBrim = new THREE.Mesh(
    new RoundedBoxGeometry(0.45, 0.048, 0.28, 2, 0.02),
    capBlueMat,
  );
  capBrim.position.set(0, 0.352, -0.25);
  capBrim.rotation.x = 0.08;
  capGroup.add(capBrim);

  const capWhiteTrim = new THREE.Mesh(
    new RoundedBoxGeometry(0.46, 0.032, 0.29, 2, 0.014),
    capWhiteMat,
  );
  capWhiteTrim.position.set(0, 0.33, -0.255);
  capWhiteTrim.rotation.x = 0.08;
  capGroup.add(capWhiteTrim);

  // 2. Athletic / Ninja headband with optional trailing ribbons
  const headbandGroup = new THREE.Group();
  headbandGroup.visible = false;
  head.add(headbandGroup);
  const headbandMat = new THREE.MeshLambertMaterial({ color: 0xdc2626 });
  const hbRing = new THREE.Mesh(
    new RoundedBoxGeometry(0.5, 0.085, 0.47, 2, 0.03),
    headbandMat,
  );
  hbRing.position.set(0, 0.34, 0);
  headbandGroup.add(hbRing);

  // Sporty messy/spiky dark-brown hair crest peaking above red headband
  const sportyHairGroup = new THREE.Group();
  sportyHairGroup.visible = false;
  head.add(sportyHairGroup);
  const spHairMat = new THREE.MeshLambertMaterial({ color: 0x3b2314 });
  const spBase = new THREE.Mesh(new RoundedBoxGeometry(0.47, 0.16, 0.44, 2, 0.06), spHairMat);
  spBase.position.set(0, 0.425, 0.015);
  sportyHairGroup.add(spBase);
  for (const [sx, sy, sz, rx, rz] of [
    [-0.14, 0.51, -0.05, 0.35, 0.3],
    [0.0, 0.53, -0.08, 0.42, 0.0],
    [0.14, 0.51, -0.04, 0.32, -0.28],
    [-0.08, 0.5, 0.1, -0.35, 0.2],
    [0.08, 0.5, 0.1, -0.35, -0.2],
  ] as const) {
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.18, 6), spHairMat);
    spike.position.set(sx, sy, sz);
    spike.rotation.set(rx, 0, rz);
    sportyHairGroup.add(spike);
  }

  // Ninja headband knot + TWO long flowing purple ribbon tails draping behind head!
  const headbandTailsGroup = new THREE.Group();
  headbandGroup.add(headbandTailsGroup);
  const hbKnot = new THREE.Mesh(new RoundedBoxGeometry(0.11, 0.09, 0.07, 1, 0.02), headbandMat);
  hbKnot.position.set(0, 0.33, 0.26);
  headbandTailsGroup.add(hbKnot);
  for (const [sx, rz] of [[-0.07, 0.34], [0.07, -0.34]] as const) {
    const tail = new THREE.Mesh(new RoundedBoxGeometry(0.065, 0.32, 0.03, 1, 0.012), headbandMat);
    tail.position.set(sx, 0.19, 0.28);
    tail.rotation.x = 0.28;
    tail.rotation.z = rz;
    headbandTailsGroup.add(tail);
  }
  const sideTail = new THREE.Mesh(new RoundedBoxGeometry(0.24, 0.065, 0.03, 1, 0.012), headbandMat);
  sideTail.position.set(-0.32, 0.36, 0.06);
  sideTail.rotation.z = 0.26;
  sideTail.rotation.y = 0.3;
  headbandTailsGroup.add(sideTail);

  // 3. Tall puffy pleated white Chef hat (toque) matching turnaround sheet 1
  const chefHatGroup = new THREE.Group();
  chefHatGroup.visible = false;
  head.add(chefHatGroup);
  const chefWhiteMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
  const chefShadeMat = new THREE.MeshLambertMaterial({ color: 0xe2e8f0 });
  const chefBand = new THREE.Mesh(
    new RoundedBoxGeometry(0.49, 0.18, 0.47, 2, 0.04),
    chefShadeMat,
  );
  chefBand.position.set(0, 0.45, 0);
  chefHatGroup.add(chefBand);
  for (const [px, py, pz, r] of [
    [0, 0.65, 0, 0.22],
    [-0.16, 0.62, 0.02, 0.155],
    [0.16, 0.62, 0.02, 0.155],
    [0, 0.62, -0.13, 0.15],
    [0, 0.62, 0.13, 0.15],
    [-0.11, 0.68, -0.09, 0.13],
    [0.11, 0.68, -0.09, 0.13],
  ] as const) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), chefWhiteMat);
    puff.position.set(px, py, pz);
    chefHatGroup.add(puff);
  }

  // 4. Beach brown hair + golden-framed sunglasses resting cleanly on forehead!
  const beachGlassesGroup = new THREE.Group();
  beachGlassesGroup.visible = false;
  head.add(beachGlassesGroup);
  const goldFrameMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const darkLensMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
  const beachHair = new THREE.Mesh(
    new RoundedBoxGeometry(0.48, 0.18, 0.46, 2, 0.07),
    hairMat,
  );
  beachHair.position.set(0, 0.41, 0.01);
  beachGlassesGroup.add(beachHair);
  const beachBridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.028, 0.04), goldFrameMat);
  beachBridge.position.set(0, 0.42, -0.232);
  beachGlassesGroup.add(beachBridge);
  for (const sx of [-0.1, 0.1]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.095, 0.045), goldFrameMat);
    frame.position.set(sx, 0.42, -0.23);
    beachGlassesGroup.add(frame);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.115, 0.068, 0.05), darkLensMat);
    lens.position.set(sx, 0.42, -0.235);
    beachGlassesGroup.add(lens);
  }

  // 5. Rich dark sleek sunglasses worn over eyes with thin gold bridge & rim accents
  const richGlassesGroup = new THREE.Group();
  richGlassesGroup.visible = false;
  head.add(richGlassesGroup);
  const richGoldMat = new THREE.MeshBasicMaterial({ color: 0xeab308 });
  for (const sx of [-0.095, 0.095]) {
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.112, 0.036), richGoldMat);
    rim.position.set(sx, 0.255, -0.228);
    richGlassesGroup.add(rim);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.092, 0.046), darkLensMat);
    lens.position.set(sx, 0.255, -0.234);
    richGlassesGroup.add(lens);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.026, 0.038), richGoldMat);
  bridge.position.set(0, 0.268, -0.238);
  richGlassesGroup.add(bridge);

  // 6. Ninja full dark cloth hood & lower mask (leaving focused eye slit clear!)
  const ninjaMaskGroup = new THREE.Group();
  ninjaMaskGroup.visible = false;
  head.add(ninjaMaskGroup);
  const ninjaClothMat = new THREE.MeshLambertMaterial({ color: 0x18181b });
  const ninjaHood = new THREE.Mesh(
    new RoundedBoxGeometry(0.49, 0.21, 0.47, 2, 0.085),
    ninjaClothMat,
  );
  ninjaHood.position.set(0, 0.415, 0.005);
  ninjaMaskGroup.add(ninjaHood);
  const ninjaBack = new THREE.Mesh(
    new RoundedBoxGeometry(0.48, 0.34, 0.24, 2, 0.06),
    ninjaClothMat,
  );
  ninjaBack.position.set(0, 0.21, 0.12);
  ninjaMaskGroup.add(ninjaBack);
  const ninjaMask = new THREE.Mesh(
    new RoundedBoxGeometry(0.48, 0.18, 0.45, 2, 0.05),
    ninjaClothMat,
  );
  ninjaMask.position.set(0, 0.11, -0.005);
  ninjaMaskGroup.add(ninjaMask);

  // 7. Astronaut smooth round white helmet, glossy curved cyan-to-blue visor & ear pods!
  const astronautHelmetGroup = new THREE.Group();
  astronautHelmetGroup.visible = false;
  head.add(astronautHelmetGroup);
  const astroShellMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
  const astroShell = new THREE.Mesh(
    new RoundedBoxGeometry(0.58, 0.56, 0.56, 4, 0.22),
    astroShellMat,
  );
  astroShell.position.set(0, 0.25, 0.01);
  astronautHelmetGroup.add(astroShell);

  const astroVisorFrame = new THREE.Mesh(
    new RoundedBoxGeometry(0.46, 0.35, 0.08, 3, 0.09),
    new THREE.MeshLambertMaterial({ color: 0xcbd5e1 }),
  );
  astroVisorFrame.position.set(0, 0.26, -0.245);
  astronautHelmetGroup.add(astroVisorFrame);

  const astroVisor = new THREE.Mesh(
    new RoundedBoxGeometry(0.41, 0.3, 0.085, 3, 0.085),
    new THREE.MeshBasicMaterial({ map: textures.astroVisor }),
  );
  astroVisor.position.set(0, 0.26, -0.268);
  astronautHelmetGroup.add(astroVisor);

  for (const sx of [-0.305, 0.305]) {
    const pod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 0.075, 10),
      new THREE.MeshLambertMaterial({ color: 0xe2e8f0 }),
    );
    pod.rotation.z = Math.PI / 2;
    pod.position.set(sx, 0.25, 0.01);
    astronautHelmetGroup.add(pod);
  }

  const astroRing = new THREE.Mesh(
    new RoundedBoxGeometry(0.48, 0.078, 0.48, 2, 0.03),
    new THREE.MeshLambertMaterial({ color: 0xf97316 }),
  );
  astroRing.position.set(0, 0.0, 0);
  astronautHelmetGroup.add(astroRing);

  // 4. Articulated 2-joint legs (thigh + shin pivot) & red sneakers (#dc2626) with white soles
  const leftLegBuilt = makeBlockyLimb({
    upperColor: pantsDark,
    lowerColor: pantsDark,
    shoeColor: shoeRed,
    shoeAccentColor: 0xf8fafc,
    soleColor: 0xf8fafc,
    width: 0.23,
    length: 0.66,
    isLeg: true,
  });
  leftLegBuilt.pivot.position.set(-0.18, 0.67, 0);
  bodyGroup.add(leftLegBuilt.pivot);

  const rightLegBuilt = makeBlockyLimb({
    upperColor: pantsDark,
    lowerColor: pantsDark,
    shoeColor: shoeRed,
    shoeAccentColor: 0xf8fafc,
    soleColor: 0xf8fafc,
    width: 0.23,
    length: 0.66,
    isLeg: true,
  });
  rightLegBuilt.pivot.position.set(0.18, 0.67, 0);
  bodyGroup.add(rightLegBuilt.pivot);

  // 5. Articulated 2-joint arms (upper + forearm pivot) with white sleeve stripe & sky-blue wristbands (#38bdf8)
  const leftArmBuilt = makeBlockyLimb({
    upperColor: shirtBlue,
    lowerColor: skinColor,
    cuffColor: 0xffffff,
    shoeColor: skinColor,
    wristbandColor: bandCyan,
    width: 0.195,
    length: 0.56,
    isLeg: false,
  });
  leftArmBuilt.pivot.position.set(-0.445, 1.38, 0);
  bodyGroup.add(leftArmBuilt.pivot);

  const rightArmBuilt = makeBlockyLimb({
    upperColor: shirtBlue,
    lowerColor: skinColor,
    cuffColor: 0xffffff,
    shoeColor: skinColor,
    wristbandColor: bandCyan,
    width: 0.195,
    length: 0.56,
    isLeg: false,
  });
  rightArmBuilt.pivot.position.set(0.445, 1.38, 0);
  bodyGroup.add(rightArmBuilt.pivot);

  // 6. Raised "רק ביבי" protest sign on right hand (upright sharp CanvasTexture on BOTH front & back!)
  const signPivot = new THREE.Group();
  signPivot.position.set(0.06, -0.25, -0.02);
  rightArmBuilt.lowerPivot.add(signPivot);

  const pole = new THREE.Mesh(
    new RoundedBoxGeometry(0.055, 1.18, 0.055, 1, 0.014),
    new THREE.MeshLambertMaterial({ color: 0x8b5a2b }),
  );
  pole.position.set(0, 0.42, 0);
  signPivot.add(pole);

  const edgeMat = new THREE.MeshLambertMaterial({ color: 0x1e3a8a });
  const signFaceMat = new THREE.MeshBasicMaterial({ map: textures.sign });
  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(1.26, 0.78, 0.055),
    [edgeMat, edgeMat, edgeMat, edgeMat, signFaceMat, signFaceMat],
  );
  signBoard.position.set(-0.06, 0.96, 0);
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
    armCuffs: [leftArmBuilt.pivot.userData.cuffMat, rightArmBuilt.pivot.userData.cuffMat].filter(Boolean),
    armCuffMeshes: [leftArmBuilt.pivot.userData.cuffMesh, rightArmBuilt.pivot.userData.cuffMesh].filter(Boolean),
    wristbandMeshes: [leftArmBuilt.pivot.userData.bandMesh, rightArmBuilt.pivot.userData.bandMesh].filter(Boolean),
    legUppers: [leftLegBuilt.pivot.userData.upperMat, rightLegBuilt.pivot.userData.upperMat].filter(Boolean),
    legLowers: [leftLegBuilt.pivot.userData.lowerMat, rightLegBuilt.pivot.userData.lowerMat].filter(Boolean),
    cap: capBlueMat,
    capBrim: capWhiteMat,
    capTopTrim: capBlueMat,
    headbandMat,
    headbandTailsGroup,
    shoes: [leftLegBuilt.pivot.userData.shoeMat, rightLegBuilt.pivot.userData.shoeMat].filter(Boolean),
    shoeSoles: [leftLegBuilt.pivot.userData.soleMat, rightLegBuilt.pivot.userData.soleMat].filter(Boolean),
    ankleCuffs: [leftLegBuilt.pivot.userData.ankleCuffMat, rightLegBuilt.pivot.userData.ankleCuffMat].filter(Boolean),
    accents: [leftArmBuilt.pivot.userData.bandMat, rightArmBuilt.pivot.userData.bandMat].filter(Boolean),
    signFaceMat,
    backpackGroup,
    astroPackGroup,
    chefScarfGroup,
    ninjaSashGroup,
    capGroup,
    hairTuftsGroup,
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
