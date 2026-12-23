import * as THREE from 'three';

export const LANE_WIDTH = 3.2;
export const TOTAL_LANES = 4; // 0, 1, 2 רגילים | 3 = נת"צ (ימני)
export const ROAD_WIDTH = LANE_WIDTH * TOTAL_LANES; // 12.8
export const CHUNK_LENGTH = 26;
export const CHUNK_COUNT = 7; // מכסה רצף מלא מאחורי המצלמה ועד האופק
export const SIDEWALK_HEIGHT = 0.35;

/** מרכז ה-X של כל נתיב (0 = הכי שמאלי, 3 = הכי ימני / נת"צ) */
export function getLaneCenterX(laneIndex: number): number {
  return -ROAD_WIDTH / 2 + LANE_WIDTH / 2 + laneIndex * LANE_WIDTH;
}

/** טקסטורת כיתוב "נת"צ" צהוב וחד על האספלט */
function createNatatzTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 148px "Heebo", "Rubik", "Arial", sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(20, 20, 24, 0.32)';
  ctx.strokeText('נת"צ', canvas.width / 2, canvas.height / 2 + 8);
  ctx.fillStyle = '#facc15';
  ctx.fillText('נת"צ', canvas.width / 2, canvas.height / 2 + 4);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** טקסטורת אספלט 512x512 עשירה ועדינה המתאימה לאור שקיעה */
function createAsphaltTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#454146';
  ctx.fillRect(0, 0, 512, 512);

  // פסי שחיקת צמיגים עדינים לכל רוחב 4 הנתיבים
  for (let lane = 0; lane < 4; lane++) {
    const center = (lane + 0.5) * 128;
    for (const offset of [-26, 26]) {
      const trackGrad = ctx.createLinearGradient(center + offset - 18, 0, center + offset + 18, 0);
      trackGrad.addColorStop(0, 'rgba(20, 18, 22, 0)');
      trackGrad.addColorStop(0.5, 'rgba(22, 20, 25, 0.22)');
      trackGrad.addColorStop(1, 'rgba(20, 18, 22, 0)');
      ctx.fillStyle = trackGrad;
      ctx.fillRect(center + offset - 18, 0, 36, 512);
    }
  }

  // וריאציות אורך עדינות של אספלט ושכבת שמן/חיכוך
  for (let i = 0; i < 64; i++) {
    const x = (i * 53) % 512;
    const w = 12 + (i % 4) * 6;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(28, 26, 30, 0.12)' : 'rgba(98, 92, 96, 0.08)';
    ctx.fillRect(x, 0, w, 512);
  }

  // גרעון אספלט מיקרו-חד
  for (let i = 0; i < 4200; i++) {
    const x = (i * 197 + 13) % 512;
    const y = (i * 119 + 29) % 512;
    const size = i % 7 === 0 ? 3 : 2;
    const bright =
      i % 4 === 0
        ? 'rgba(146, 138, 132, 0.14)'
        : i % 3 === 0
          ? 'rgba(112, 106, 104, 0.11)'
          : 'rgba(18, 16, 20, 0.18)';
    ctx.fillStyle = bright;
    ctx.fillRect(x, y, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/** טקסטורת מדרכה מרוצפת 512x512 עם פוגות ושינויי גוון טבעיים */
function createSidewalkTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#cbbba5';
  ctx.fillRect(0, 0, 512, 512);

  // גוון מעט שונה והבלטה עדינה לכל אריח
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const shade = ((row * 3 + col * 5) % 4) * 4 - 4;
      ctx.fillStyle = `rgba(${204 + shade}, ${188 + shade}, ${164 + shade}, 0.52)`;
      ctx.fillRect(col * 128 + 4, row * 128 + 4, 120, 120);
      ctx.fillStyle = 'rgba(255, 248, 232, 0.18)';
      ctx.fillRect(col * 128 + 4, row * 128 + 4, 120, 4);
      ctx.fillRect(col * 128 + 4, row * 128 + 4, 4, 120);
      ctx.fillStyle = 'rgba(92, 78, 62, 0.18)';
      ctx.fillRect(col * 128 + 4, row * 128 + 120, 120, 4);
      ctx.fillRect(col * 128 + 120, row * 128 + 4, 4, 120);
    }
  }

  // נקודות אבן זעירות למראה ריאליסטי
  for (let i = 0; i < 1600; i++) {
    const x = (i * 173 + 7) % 512;
    const y = (i * 131 + 19) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(90, 76, 60, 0.1)' : 'rgba(255, 248, 236, 0.1)';
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.strokeStyle = 'rgba(96, 82, 66, 0.42)';
  ctx.lineWidth = 4;
  for (let i = 0; i <= 512; i += 128) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 6);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

interface EnvMaterials {
  asphalt: THREE.MeshStandardMaterial;
  whiteLine: THREE.MeshBasicMaterial;
  yellowLine: THREE.MeshBasicMaterial;
  natatzDecal: THREE.MeshBasicMaterial;
  sidewalk: THREE.MeshStandardMaterial;
  curb: THREE.MeshStandardMaterial;
  soil: THREE.MeshStandardMaterial;
  guardRail: THREE.MeshStandardMaterial;
  guardPost: THREE.MeshStandardMaterial;
  lampPole: THREE.MeshStandardMaterial;
  lampGlow: THREE.MeshBasicMaterial;
  palmTrunk: THREE.MeshStandardMaterial;
  palmLeaf: THREE.MeshStandardMaterial;
  bushLight: THREE.MeshStandardMaterial;
  bushDark: THREE.MeshStandardMaterial;
  binBody: THREE.MeshStandardMaterial;
  binTrim: THREE.MeshStandardMaterial;
  buildingWalls: THREE.MeshStandardMaterial[];
  fenceWall: THREE.MeshStandardMaterial;
  fenceMetal: THREE.MeshStandardMaterial;
  shutter: THREE.MeshStandardMaterial;
  windowFrame: THREE.MeshStandardMaterial;
  windowLit: THREE.MeshBasicMaterial;
  windowDark: THREE.MeshStandardMaterial;
  acUnit: THREE.MeshStandardMaterial;
  acFan: THREE.MeshStandardMaterial;
  boiler: THREE.MeshStandardMaterial;
  solarPanel: THREE.MeshStandardMaterial;
  cloud: THREE.MeshStandardMaterial;
  groundVoid: THREE.MeshStandardMaterial;
}

/** בונה עץ דקל Low-Poly */
function createPalmTree(mats: EnvMaterials): THREE.Group {
  const palm = new THREE.Group();

  // ערוגת אדמה מוגבהת קטנה סביב בסיס הדקל
  const planterBorder = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 1.45), mats.curb);
  planterBorder.position.set(0, 0.07, 0);
  palm.add(planterBorder);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.16, 1.22), mats.soil);
  soil.position.set(0, 0.07, 0);
  palm.add(soil);

  // גזע מחולק למקטעים מעוקלים בעדינות
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24 - i * 0.016, 0.29 - i * 0.016, 0.96, 6),
      mats.palmTrunk,
    );
    seg.position.set(Math.sin(i * 0.26) * 0.18, 0.5 + i * 0.88, 0);
    seg.rotation.z = -0.045 * i;
    palm.add(seg);
  }

  // כתר עלי דקל שמוטים (7 עלים מצולעים)
  const crown = new THREE.Group();
  crown.position.set(0.22, 5.6, 0);
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const frondPivot = new THREE.Group();
    frondPivot.rotation.y = angle;

    const inner = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 1.35), mats.palmLeaf);
    inner.position.set(0, 0.05, 0.65);
    inner.rotation.x = -0.18;
    frondPivot.add(inner);

    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 1.15), mats.palmLeaf);
    tip.position.set(0, -0.32, 1.72);
    tip.rotation.x = 0.52;
    frondPivot.add(tip);

    crown.add(frondPivot);
  }

  // קוקוסים/ליבת דקל קטנה
  const crownCore = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), mats.palmTrunk);
  crownCore.position.y = -0.12;
  crown.add(crownCore);

  palm.add(crown);
  return palm;
}

/** בונה שיח עגול Low-Poly */
function createBush(mats: EnvMaterials, radius = 0.72, dark = false): THREE.Mesh {
  const bush = new THREE.Mesh(
    new THREE.DodecahedronGeometry(radius, 0),
    dark ? mats.bushDark : mats.bushLight,
  );
  bush.scale.set(1.08, 0.86, 1.05);
  bush.position.y = radius * 0.65;
  return bush;
}

/** בונה פח אשפה רחוב אפור-מתכתי Low-Poly */
function createTrashBin(mats: EnvMaterials): THREE.Group {
  const bin = new THREE.Group();

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.96, 0.58), mats.binBody);
  body.position.y = 0.48;
  bin.add(body);

  const frontPanel = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.56, 0.62), mats.binTrim);
  frontPanel.position.set(0, 0.42, 0);
  bin.add(frontPanel);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.24, 0.62), mats.binTrim);
  hood.position.y = 1.06;
  bin.add(hood);

  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.66), mats.windowFrame);
  slot.position.set(0, 0.94, 0);
  bin.add(slot);

  return bin;
}

/** בונה עמוד תאורת רחוב עם ראש תאורה חם מעל הכביש */
function createStreetLamp(mats: EnvMaterials, side: -1 | 1): THREE.Group {
  const lamp = new THREE.Group();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.45, 6), mats.lampPole);
  base.position.y = 0.72;
  lamp.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.13, 6.2, 6), mats.lampPole);
  pole.position.y = 4.25;
  lamp.add(pole);

  // זרוע מופנית פנימה לכיוון הכביש
  const arm = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.13, 0.16), mats.lampPole);
  arm.position.set(-side * 1.05, 7.22, 0);
  arm.rotation.z = side * 0.08;
  lamp.add(arm);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 0.44), mats.lampPole);
  head.position.set(-side * 1.98, 7.12, 0);
  lamp.add(head);

  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.06, 0.34), mats.lampGlow);
  bulb.position.set(-side * 1.98, 7.03, 0);
  lamp.add(bulb);

  return lamp;
}

/** בונה בניין מגורים ישראלי Low-Poly עם קומת עמודים, מרפסות, תריסים, מזגנים ודוד שמש */
function createIsraeliBuilding(
  mats: EnvMaterials,
  side: -1 | 1,
  variant: number,
): THREE.Group {
  const b = new THREE.Group();
  const wallMat = mats.buildingWalls[Math.abs(variant) % mats.buildingWalls.length];
  const floors = 2 + (Math.abs(variant) % 2); // 2 או 3 קומות מגורים מעל קומת העמודים
  const floorH = 3.2;
  const stiltH = 2.65;
  const width = 9.2;
  const depth = 13.4;
  const bodyH = floors * floorH;

  // קומת עמודים פתוחה (מאפיין תל-אביבי קלאסי)
  const colPositions: Array<[number, number]> = [
    [-width / 2 + 0.5, -depth / 2 + 0.6],
    [width / 2 - 0.5, -depth / 2 + 0.6],
    [-width / 2 + 0.5, 0],
    [width / 2 - 0.5, 0],
    [-width / 2 + 0.5, depth / 2 - 0.6],
    [width / 2 - 0.5, depth / 2 - 0.6],
  ];
  for (const [cx, cz] of colPositions) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.56, stiltH, 0.56), wallMat);
    pillar.position.set(cx, stiltH / 2, cz);
    b.add(pillar);
  }

  // לובי שקוע כהה מתחת לבניין
  const lobby = new THREE.Mesh(
    new THREE.BoxGeometry(width - 2.6, stiltH, depth - 3.6),
    mats.fenceWall,
  );
  lobby.position.set(side * 0.4, stiltH / 2, 0);
  b.add(lobby);

  // גוף הבניין הראשי
  const body = new THREE.Mesh(new THREE.BoxGeometry(width, bodyH, depth), wallMat);
  body.position.set(0, stiltH + bodyH / 2, 0);
  b.add(body);

  // מסגרת גג (מעקה בטון נמוך)
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(width + 0.45, 0.46, depth + 0.45), wallMat);
  parapet.position.set(0, stiltH + bodyH + 0.23, 0);
  b.add(parapet);

  // חזית הפונה לכביש (side = -1 -> פונה ל-+X; side = +1 -> פונה ל--X)
  const faceX = -side * (width / 2);
  const outDir = -side;

  for (let f = 0; f < floors; f++) {
    const fy = stiltH + f * floorH + 1.45;

    // שתי מרפסות ישראליות בכל קומה
    for (const bz of [-3.35, 2.35]) {
      const balSlab = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.26, 3.6), wallMat);
      balSlab.position.set(faceX + outDir * 0.65, fy - 1.26, bz);
      b.add(balSlab);

      const balWall = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 3.6), wallMat);
      balWall.position.set(faceX + outDir * 1.28, fy - 0.86, bz);
      b.add(balWall);

      // מעקה ברזל דק מעל חצי קיר המרפסת
      const railTop = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 3.55), mats.fenceMetal);
      railTop.position.set(faceX + outDir * 1.28, fy - 0.14, bz);
      b.add(railTop);
      for (let bar = -1.5; bar <= 1.5; bar += 0.5) {
        const picket = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.44, 0.06), mats.fenceMetal);
        picket.position.set(faceX + outDir * 1.28, fy - 0.36, bz + bar);
        b.add(picket);
      }

      // תריסי שלבים לבנים וויטרינה מוארת או כהה
      const isLit = (f + Math.round(bz) + variant) % 2 === 0;
      const winGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 1.95, 1.6),
        isLit ? mats.windowLit : mats.windowDark,
      );
      winGlass.position.set(faceX + outDir * 0.04, fy - 0.18, bz - 0.55);
      b.add(winGlass);

      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.98, 1.25), mats.shutter);
      shutter.position.set(faceX + outDir * 0.06, fy - 0.18, bz + 0.88);
      b.add(shutter);

      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.08, 3.0), mats.windowFrame);
      frame.position.set(faceX + outDir * 0.01, fy - 0.18, bz + 0.08);
      b.add(frame);
    }

    // חלון צדדי מואר על הקיר הקדמי הפונה לשחקן (+Z)
    const frontLit = (f + variant) % 3 !== 0;
    const fWinFrame = new THREE.Mesh(new THREE.BoxGeometry(1.72, 1.48, 0.12), mats.windowFrame);
    fWinFrame.position.set(outDir * 1.2, fy, depth / 2 + 0.03);
    b.add(fWinFrame);

    const fWin = new THREE.Mesh(
      new THREE.BoxGeometry(1.48, 1.24, 0.16),
      frontLit ? mats.windowLit : mats.windowDark,
    );
    fWin.position.set(outDir * 1.2, fy, depth / 2 + 0.05);
    b.add(fWin);

    // יחידת מזגן חיצונית עם מאוורר כהה
    const ac = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.92), mats.acUnit);
    ac.position.set(faceX + outDir * 0.25, fy - 0.62, -0.5 + (f % 2) * 5.8);
    b.add(ac);

    const acFan = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.36), mats.acFan);
    acFan.position.set(faceX + outDir * 0.46, fy - 0.62, -0.68 + (f % 2) * 5.8);
    b.add(acFan);
  }

  // חדר מדרגות על הגג
  const roofY = stiltH + bodyH + 0.46;
  const stairwell = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.25, 4.4), wallMat);
  stairwell.position.set(-outDir * 1.2, roofY + 1.12, -1.6);
  b.add(stairwell);

  const roofDoor = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.68, 0.88), mats.windowFrame);
  roofDoor.position.set(outDir * 0.72, roofY + 0.86, -1.4);
  b.add(roofDoor);

  // דוד שמש + קולט שמש נוטה בזווית
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 1.48, 8), mats.boiler);
  boiler.position.set(outDir * 1.65, roofY + 1.28, 3.0);
  b.add(boiler);

  const boilerLeg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.65, 0.72), mats.fenceMetal);
  boilerLeg.position.set(outDir * 1.65, roofY + 0.32, 3.0);
  b.add(boilerLeg);

  const panel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 2.4), mats.solarPanel);
  panel.position.set(outDir * 1.65, roofY + 0.92, 0.95);
  panel.rotation.x = 0.48;
  b.add(panel);

  const panelStand = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.72, 0.14), mats.fenceMetal);
  panelStand.position.set(outDir * 1.65, roofY + 0.36, 1.75);
  b.add(panelStand);

  return b;
}

/** בונה ענן Low-Poly חם בשמי השקיעה */
function createCloud(mats: EnvMaterials): THREE.Group {
  const c = new THREE.Group();
  const puffs: Array<[number, number, number, number]> = [
    [0, 0.55, 0, 1.65],
    [-1.45, 0.12, 0.2, 1.25],
    [1.48, 0.15, -0.1, 1.22],
    [-2.55, -0.15, -0.1, 0.9],
    [2.52, -0.15, 0.1, 0.85],
  ];
  for (const [px, py, pz, pr] of puffs) {
    const p = new THREE.Mesh(new THREE.DodecahedronGeometry(pr, 0), mats.cloud);
    p.position.set(px, py, pz);
    p.scale.set(1.22, 0.56, 0.88);
    c.add(p);
  }
  return c;
}

export class AyalonEnvironment {
  public readonly group = new THREE.Group();
  private readonly chunks: THREE.Group[] = [];
  private readonly clouds: THREE.Group[] = [];
  private readonly textures: THREE.Texture[] = [];
  private readonly materials: THREE.Material[] = [];

  constructor(scene: THREE.Scene) {
    this.group.name = 'ayalon_environment';

    const natatzTex = createNatatzTexture();
    const asphaltTex = createAsphaltTexture();
    const sidewalkTex = createSidewalkTexture();
    this.textures.push(natatzTex, asphaltTex, sidewalkTex);

    const mats: EnvMaterials = {
      asphalt: new THREE.MeshStandardMaterial({
        map: asphaltTex,
        roughness: 0.78,
        metalness: 0.08,
      }),
      whiteLine: new THREE.MeshBasicMaterial({
        color: 0xf1f5f9,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
      yellowLine: new THREE.MeshBasicMaterial({
        color: 0xfacc15,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
      natatzDecal: new THREE.MeshBasicMaterial({
        map: natatzTex,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      }),
      sidewalk: new THREE.MeshStandardMaterial({
        map: sidewalkTex,
        roughness: 0.84,
        metalness: 0.04,
      }),
      curb: new THREE.MeshStandardMaterial({
        color: 0xa69b8d,
        roughness: 0.84,
        flatShading: true,
      }),
      soil: new THREE.MeshStandardMaterial({
        color: 0x6b4e37,
        roughness: 0.96,
        flatShading: true,
      }),
      guardRail: new THREE.MeshStandardMaterial({
        color: 0xc8d0da,
        roughness: 0.3,
        metalness: 0.72,
        flatShading: true,
      }),
      guardPost: new THREE.MeshStandardMaterial({
        color: 0x6b7280,
        roughness: 0.48,
        metalness: 0.52,
      }),
      lampPole: new THREE.MeshStandardMaterial({
        color: 0x808995,
        roughness: 0.42,
        metalness: 0.55,
        flatShading: true,
      }),
      lampGlow: new THREE.MeshBasicMaterial({ color: 0xffe4a8, toneMapped: false }),
      palmTrunk: new THREE.MeshStandardMaterial({
        color: 0x8d6346,
        roughness: 0.92,
        flatShading: true,
      }),
      palmLeaf: new THREE.MeshStandardMaterial({
        color: 0x4f7f3e,
        roughness: 0.78,
        flatShading: true,
      }),
      bushLight: new THREE.MeshStandardMaterial({
        color: 0x5c8c3d,
        roughness: 0.86,
        flatShading: true,
      }),
      bushDark: new THREE.MeshStandardMaterial({
        color: 0x497532,
        roughness: 0.88,
        flatShading: true,
      }),
      binBody: new THREE.MeshStandardMaterial({
        color: 0x9ca3af,
        roughness: 0.55,
        metalness: 0.3,
        flatShading: true,
      }),
      binTrim: new THREE.MeshStandardMaterial({
        color: 0x4b5563,
        roughness: 0.65,
        metalness: 0.35,
        flatShading: true,
      }),
      buildingWalls: [
        new THREE.MeshStandardMaterial({ color: 0xd8c3a5, roughness: 0.9, flatShading: true }),
        new THREE.MeshStandardMaterial({ color: 0xceba9f, roughness: 0.92, flatShading: true }),
        new THREE.MeshStandardMaterial({ color: 0xe0ceb4, roughness: 0.88, flatShading: true }),
      ],
      fenceWall: new THREE.MeshStandardMaterial({
        color: 0xc2b097,
        roughness: 0.9,
        flatShading: true,
      }),
      fenceMetal: new THREE.MeshStandardMaterial({
        color: 0x5b626c,
        roughness: 0.52,
        metalness: 0.45,
      }),
      shutter: new THREE.MeshStandardMaterial({
        color: 0xf1ece3,
        roughness: 0.75,
        flatShading: true,
      }),
      windowFrame: new THREE.MeshStandardMaterial({
        color: 0x4b5563,
        roughness: 0.6,
      }),
      windowLit: new THREE.MeshBasicMaterial({ color: 0xffd788, toneMapped: false }),
      windowDark: new THREE.MeshStandardMaterial({
        color: 0x3b495c,
        roughness: 0.14,
        metalness: 0.68,
      }),
      acUnit: new THREE.MeshStandardMaterial({
        color: 0xebe6de,
        roughness: 0.6,
        flatShading: true,
      }),
      acFan: new THREE.MeshStandardMaterial({
        color: 0x262c34,
        roughness: 0.78,
      }),
      boiler: new THREE.MeshStandardMaterial({
        color: 0xede7df,
        roughness: 0.46,
        metalness: 0.22,
        flatShading: true,
      }),
      solarPanel: new THREE.MeshStandardMaterial({
        color: 0x253852,
        roughness: 0.14,
        metalness: 0.8,
      }),
      cloud: new THREE.MeshStandardMaterial({
        color: 0xf5d6bc,
        emissive: 0x8f5b4d,
        emissiveIntensity: 0.26,
        roughness: 0.92,
        flatShading: true,
      }),
      groundVoid: new THREE.MeshStandardMaterial({
        color: 0x6f5b52,
        roughness: 0.96,
      }),
    };

    this.materials.push(
      mats.asphalt,
      mats.whiteLine,
      mats.yellowLine,
      mats.natatzDecal,
      mats.sidewalk,
      mats.curb,
      mats.soil,
      mats.guardRail,
      mats.guardPost,
      mats.lampPole,
      mats.lampGlow,
      mats.palmTrunk,
      mats.palmLeaf,
      mats.bushLight,
      mats.bushDark,
      mats.binBody,
      mats.binTrim,
      ...mats.buildingWalls,
      mats.fenceWall,
      mats.fenceMetal,
      mats.shutter,
      mats.windowFrame,
      mats.windowLit,
      mats.windowDark,
      mats.acUnit,
      mats.acFan,
      mats.boiler,
      mats.solarPanel,
      mats.cloud,
      mats.groundVoid,
    );

    // תאורת שקיעה חמה-קרה רכה הצמודה ל-group כדי ש-dispose ינקה אותה
    const hemi = new THREE.HemisphereLight(0xffe0b5, 0x2f3a52, 1.05);
    this.group.add(hemi);

    const sun = new THREE.DirectionalLight(0xffcb8c, 1.75);
    sun.position.set(16, 22, -28);
    sun.target.position.set(0, 0, -14);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -16;
    sun.shadow.camera.right = 16;
    sun.shadow.camera.top = 28;
    sun.shadow.camera.bottom = -22;
    sun.shadow.camera.near = 1;
    sun.shadow.camera.far = 95;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    sun.shadow.radius = 3;
    this.group.add(sun);
    this.group.add(sun.target);

    // קרקע בסיס רחבה מתחת לכביש ולבניינים שלא ייראה רווח ריק
    const baseGround = new THREE.Mesh(
      new THREE.PlaneGeometry(240, 260),
      mats.groundVoid,
    );
    baseGround.rotation.x = -Math.PI / 2;
    baseGround.position.set(0, -0.06, -68);
    this.group.add(baseGround);

    // בניית מקטעי הכביש והבניינים (4 נתיבים + מדרכות + דקלים + פח + תאורה)
    for (let i = 0; i < CHUNK_COUNT; i++) {
      const chunk = this.buildChunk(i, mats);
      chunk.position.z = CHUNK_LENGTH - i * CHUNK_LENGTH;
      this.chunks.push(chunk);
      this.group.add(chunk);
    }

    // ענני Low-Poly בשמי השקיעה משני צידי הכביש
    const cloudConfigs: Array<[number, number, number, number]> = [
      [-18, 22, -62, 1.45],
      [20, 24, -84, 1.65],
      [-24, 20, -110, 1.85],
      [16, 18.5, -126, 1.35],
    ];
    for (const [cx, cy, cz, scale] of cloudConfigs) {
      const cloud = createCloud(mats);
      cloud.position.set(cx, cy, cz);
      cloud.scale.setScalar(scale);
      this.clouds.push(cloud);
      this.group.add(cloud);
    }

    scene.add(this.group);
  }

  private buildChunk(index: number, mats: EnvMaterials): THREE.Group {
    const chunk = new THREE.Group();

    // 1. משטח אספלט ראשי (4 נתיבים: רוחב 12.8)
    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(ROAD_WIDTH, CHUNK_LENGTH),
      mats.asphalt,
    );
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0;
    chunk.add(road);

    // 2. קווים לבנים מקווקווים בין הנתיבים הרגילים (0|1 ו-1|2)
    for (const divX of [-LANE_WIDTH, 0]) {
      for (let z = -CHUNK_LENGTH / 2 + 2.5; z < CHUNK_LENGTH / 2; z += 5.2) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 2.35), mats.whiteLine);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(divX, 0.018, z);
        dash.renderOrder = 1;
        chunk.add(dash);
      }
    }

    // קו לבן רציף בצד שמאל של הכביש
    const leftWhiteEdge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.16, CHUNK_LENGTH),
      mats.whiteLine,
    );
    leftWhiteEdge.rotation.x = -Math.PI / 2;
    leftWhiteEdge.position.set(-ROAD_WIDTH / 2 + 0.16, 0.018, 0);
    leftWhiteEdge.renderOrder = 1;
    chunk.add(leftWhiteEdge);

    // 3. סימוני נתיב תחבורה ציבורית (נת"צ = נתיב 3, הימני ביותר)
    const busLaneLeftX = ROAD_WIDTH / 2 - LANE_WIDTH; // +3.2
    const busLaneCenterX = getLaneCenterX(3); // +4.8

    // פס צהוב רציף מפריד בצד שמאל של הנת"צ
    const yellowLeft = new THREE.Mesh(
      new THREE.PlaneGeometry(0.2, CHUNK_LENGTH),
      mats.yellowLine,
    );
    yellowLeft.rotation.x = -Math.PI / 2;
    yellowLeft.position.set(busLaneLeftX, 0.02, 0);
    yellowLeft.renderOrder = 1;
    chunk.add(yellowLeft);

    // פס צהוב מקווקו פנימי בצד שמאל של הנת"צ (תואם להדמיות!)
    for (let z = -CHUNK_LENGTH / 2 + 2.2; z < CHUNK_LENGTH / 2; z += 4.35) {
      const yDash = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 1.9), mats.yellowLine);
      yDash.rotation.x = -Math.PI / 2;
      yDash.position.set(busLaneLeftX + 0.28, 0.021, z);
      yDash.renderOrder = 1;
      chunk.add(yDash);
    }

    // פס צהוב רציף בצד ימין של הנת"צ
    const yellowRight = new THREE.Mesh(
      new THREE.PlaneGeometry(0.2, CHUNK_LENGTH),
      mats.yellowLine,
    );
    yellowRight.rotation.x = -Math.PI / 2;
    yellowRight.position.set(ROAD_WIDTH / 2 - 0.16, 0.02, 0);
    yellowRight.renderOrder = 1;
    chunk.add(yellowRight);

    // שני כיתובי "נת"צ" צהובים בכל מקטע
    for (const dz of [-6.5, 6.5]) {
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(2.35, 1.2), mats.natatzDecal);
      decal.rotation.x = -Math.PI / 2;
      decal.position.set(busLaneCenterX + 0.08, 0.025, dz);
      decal.renderOrder = 2;
      chunk.add(decal);
    }

    // 4. שני צידי הרחוב: מדרכה, גדר בטיחות, פנסי רחוב, דקלים, שיחים, פח ובניינים
    for (const side of [-1, 1] as const) {
      const roadEdge = side * (ROAD_WIDTH / 2);

      // אבן שפה + מדרכה מרוצפת מוגבהת (משטח עליון ב-y = SIDEWALK_HEIGHT = 0.35)
      const curb = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, SIDEWALK_HEIGHT + 0.04, CHUNK_LENGTH),
        mats.curb,
      );
      curb.position.set(roadEdge + side * 0.16, (SIDEWALK_HEIGHT + 0.04) / 2, 0);
      chunk.add(curb);

      const walk = new THREE.Mesh(
        new THREE.BoxGeometry(5.6, SIDEWALK_HEIGHT, CHUNK_LENGTH),
        mats.sidewalk,
      );
      walk.position.set(roadEdge + side * 3.05, SIDEWALK_HEIGHT / 2, 0);
      chunk.add(walk);

      // מעקה בטיחות מתכתי דו-פסי (W-beam)
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.28, CHUNK_LENGTH),
        mats.guardRail,
      );
      rail.position.set(roadEdge + side * 0.22, 0.86, 0);
      chunk.add(rail);

      const railGroove = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.07, CHUNK_LENGTH),
        mats.guardPost,
      );
      railGroove.position.set(roadEdge + side * 0.22, 0.86, 0);
      chunk.add(railGroove);

      for (let z = -CHUNK_LENGTH / 2 + 2; z < CHUNK_LENGTH / 2; z += 4.2) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.62, 0.13), mats.guardPost);
        post.position.set(roadEdge + side * 0.26, 0.56, z);
        chunk.add(post);
      }

      // עמוד תאורת רחוב
      const lamp = createStreetLamp(mats, side);
      lamp.position.set(roadEdge + side * 1.15, SIDEWALK_HEIGHT, 2.2);
      chunk.add(lamp);

      // עץ דקל
      const palm = createPalmTree(mats);
      palm.position.set(roadEdge + side * 2.55, SIDEWALK_HEIGHT, -4.6);
      chunk.add(palm);

      // זוג שיחי Low-Poly ירוקים לאורך המעקה
      const bush1 = createBush(mats, 0.72, false);
      bush1.position.set(roadEdge + side * 1.18, SIDEWALK_HEIGHT + 0.42, 7.6);
      chunk.add(bush1);

      const bush2 = createBush(mats, 0.58, true);
      bush2.position.set(roadEdge + side * 1.48, SIDEWALK_HEIGHT + 0.34, 8.9);
      chunk.add(bush2);

      // פח אשפה עירוני צמוד לגדר החצר
      if ((index + (side > 0 ? 1 : 0)) % 2 === 0) {
        const bin = createTrashBin(mats);
        bin.position.set(roadEdge + side * 4.88, SIDEWALK_HEIGHT, 4.4);
        bin.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        chunk.add(bin);
      }

      // חומת גדר חצר נמוכה עם מקטע סורגים מתכתי
      const fenceWallA = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 1.08, 12.2),
        mats.fenceWall,
      );
      fenceWallA.position.set(roadEdge + side * 5.62, SIDEWALK_HEIGHT + 0.54, -5.8);
      chunk.add(fenceWallA);

      const fenceWallB = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 1.08, 5.2),
        mats.fenceWall,
      );
      fenceWallB.position.set(roadEdge + side * 5.62, SIDEWALK_HEIGHT + 0.54, 9.6);
      chunk.add(fenceWallB);

      // פתח חצר עם סורג מתכת בין שני קטעי החומה
      const ironBase = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.32, 6.2),
        mats.fenceWall,
      );
      ironBase.position.set(roadEdge + side * 5.62, SIDEWALK_HEIGHT + 0.16, 3.6);
      chunk.add(ironBase);

      const ironTop = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 0.08, 6.0),
        mats.fenceMetal,
      );
      ironTop.position.set(roadEdge + side * 5.62, SIDEWALK_HEIGHT + 1.02, 3.6);
      chunk.add(ironTop);

      for (let gz = 0.9; gz <= 6.3; gz += 0.6) {
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(0.06, 0.72, 0.06),
          mats.fenceMetal,
        );
        bar.position.set(roadEdge + side * 5.62, SIDEWALK_HEIGHT + 0.66, gz);
        chunk.add(bar);
      }

      // בניין מגורים ישראלי Low-Poly בכל מקטע
      const building = createIsraeliBuilding(mats, side, index + (side === 1 ? 1 : 0));
      building.position.set(roadEdge + side * 11.4, SIDEWALK_HEIGHT, -1.2);
      chunk.add(building);

      // בניין נוסף רחוק יותר מאחור ליצירת עומק שכונה
      const backBlock = new THREE.Mesh(
        new THREE.BoxGeometry(8.5, 11.5 + (index % 3) * 3.5, 12.2),
        mats.buildingWalls[(index + 1) % mats.buildingWalls.length],
      );
      backBlock.position.set(
        roadEdge + side * 23.0,
        SIDEWALK_HEIGHT + (11.5 + (index % 3) * 3.5) / 2,
        2.5,
      );
      chunk.add(backBlock);
    }

    return chunk;
  }

  /** עדכון תנועת הכביש, הבניינים והעננים בכל פריים */
  update(dt: number, speed: number): void {
    if (speed <= 0) return;

    const dz = speed * dt;
    let minZ = Infinity;
    for (const c of this.chunks) {
      c.position.z += dz;
      if (c.position.z < minZ) minZ = c.position.z;
    }

    for (const c of this.chunks) {
      if (c.position.z > CHUNK_LENGTH * 1.35) {
        c.position.z = minZ - CHUNK_LENGTH;
        minZ = c.position.z;
      }
    }

    // תנועת עננים איטית ועדינה בשמיים
    for (const cloud of this.clouds) {
      cloud.position.x += dt * 0.45;
      if (cloud.position.x > 36) cloud.position.x = -36;
    }
  }

  dispose(scene: THREE.Scene): void {
    scene.remove(this.group);

    const geometries = new Set<THREE.BufferGeometry>();
    this.group.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.geometry) {
        geometries.add(obj.geometry);
      }
    });
    for (const geo of geometries) {
      geo.dispose();
    }
    for (const mat of this.materials) {
      mat.dispose();
    }
    for (const tex of this.textures) {
      tex.dispose();
    }
  }
}
