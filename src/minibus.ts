import * as THREE from 'three';

export const BUS_LANE_INDEX = 3; // הנתיב הימני (נת"צ) מתוך 0,1,2,3

export type ObstacleType =
  | 'car'
  | 'barrier'
  | 'wall'
  | 'cones'
  | 'pothole'
  | 'truck'
  | 'highGate'
  | 'bus'
  | 'minibus'
  | 'taxi';

/** מכשולים שמותרים בנתיב התחבורה (נת"צ) — רכבי תחבורה בלבד */
export const BUS_LANE_ALLOWED: readonly ObstacleType[] = [
  'bus',
  'minibus',
  'taxi',
];

/** מכשולים שמותרים בנתיבים הרגילים (0, 1, 2 — ללא אוטובוס, מיניבוס ומונית) */
export const REGULAR_LANE_ALLOWED: readonly ObstacleType[] = [
  'car',
  'barrier',
  'wall',
  'cones',
  'pothole',
  'truck',
  'highGate',
];

/** בודק אם מכשול מותר בנתיב */
export function canSpawnInLane(type: ObstacleType, laneIndex: number): boolean {
  if (laneIndex === BUS_LANE_INDEX) {
    return BUS_LANE_ALLOWED.includes(type);
  }
  return type !== 'bus' && type !== 'minibus' && type !== 'taxi';
}

/**
 * התנגשות קשיחה לרכבי נת"צ (אוטובוס + מיניבוס):
 * מתעלם לגמרי מקפיצה (y / isJumping) והחלקה (isSliding) —
 * אי אפשר לעבור מעליו או מתחתיו!
 */
export function checkTransitVehicleCollision(
  playerX: number,
  playerZ: number,
  vehicle: { x: number; z: number; halfWidth: number; halfLength: number },
  playerHalfWidth = 0.42,
  playerHalfLength = 0.42,
): boolean {
  const overlapX = Math.abs(playerX - vehicle.x) < playerHalfWidth + vehicle.halfWidth;
  const overlapZ = Math.abs(playerZ - vehicle.z) < playerHalfLength + vehicle.halfLength;
  return overlapX && overlapZ;
}

/** שלט LED כתום-זהב "תל אביב" בסגנון מטריצת נקודות */
function createLedSignTexture(text = 'תל אביב'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#111419';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
  for (let y = 10; y < canvas.height; y += 12) {
    for (let x = 10; x < canvas.width; x += 12) {
      ctx.fillRect(x, y, 4, 4);
    }
  }

  ctx.save();
  ctx.direction = 'rtl';
  ctx.font = '900 86px "Heebo", "Rubik", "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 4);
  ctx.shadowBlur = 5;
  ctx.fillStyle = '#fef08a';
  ctx.fillText(text, canvas.width / 2, canvas.height / 2 + 4);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** טקסטורת שמשה קדמית שקופה-כהה עם צללית פנים, מושבים, משענות והגה כמו בהדמיה */
function createWindshieldTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 288;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // רקע תא נהג כהה-עמוק
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#1f2833');
  bg.addColorStop(0.55, '#2b3540');
  bg.addColorStop(1, '#1a2129');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // קיר תא פנימי ואור רך רחוק
  ctx.fillStyle = 'rgba(130, 145, 160, 0.14)';
  ctx.fillRect(92, 42, 328, 130);

  // עמודי צד פנימיים בתא הנוסעים
  ctx.fillStyle = '#182028';
  ctx.fillRect(76, 0, 26, h);
  ctx.fillRect(w - 102, 0, 26, h);

  // שורה אחורית של מושבים (צלליות)
  ctx.fillStyle = '#3c4550';
  for (const sx of [128, 224, 320]) {
    ctx.fillRect(sx, 118, 62, 100);
    ctx.fillRect(sx + 10, 92, 42, 30);
  }

  // מושב נהג (שמאל במבט קדמי -> ימין של הרכב) ונוסע קדמי
  ctx.fillStyle = '#48525e';
  // נוסע
  ctx.fillRect(102, 138, 86, 130);
  ctx.fillRect(118, 102, 54, 42);
  // נהג
  ctx.fillRect(324, 138, 86, 130);
  ctx.fillRect(340, 102, 54, 42);

  // לוח מחוונים (דשבורד)
  ctx.fillStyle = '#222830';
  ctx.fillRect(0, 232, w, 56);
  ctx.fillStyle = '#323a44';
  ctx.fillRect(24, 224, w - 48, 14);

  // הגה מול הנהג
  ctx.strokeStyle = '#151a20';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(366, 226, 36, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();

  // מראה מרכזית פנימית בחלק העליון
  ctx.fillStyle = '#15191f';
  ctx.fillRect(w / 2 - 4, 0, 8, 36);
  ctx.fillRect(w / 2 - 34, 32, 68, 20);

  // ברק השתקפות אלכסוני עדין על הזכוכית
  const sheen = ctx.createLinearGradient(40, 0, 320, h);
  sheen.addColorStop(0, 'rgba(200, 225, 245, 0.16)');
  sheen.addColorStop(0.28, 'rgba(200, 225, 245, 0.04)');
  sheen.addColorStop(0.6, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(1, 'rgba(180, 205, 230, 0.08)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  // מסגרת גומי כהה סביב השמשה
  ctx.strokeStyle = '#171c22';
  ctx.lineWidth = 18;
  ctx.strokeRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** טקסטורת חלונות צד כהים-שקופים עם קווי מושבים עדינים וברק זכוכית */
function createSideWindowTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#2a3542');
  bg.addColorStop(0.55, '#394552');
  bg.addColorStop(1, '#232c36');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // משענות מושבים חיוורות בתוך המיניבוס
  ctx.fillStyle = 'rgba(110, 120, 130, 0.35)';
  ctx.fillRect(36, 78, 42, 72);
  ctx.fillRect(46, 58, 22, 24);
  ctx.fillRect(156, 78, 42, 72);
  ctx.fillRect(166, 58, 22, 24);

  // קו השתקפות שמיים רך
  const sheen = ctx.createLinearGradient(0, 0, w, h);
  sheen.addColorStop(0, 'rgba(215, 232, 248, 0.14)');
  sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(1, 'rgba(180, 200, 220, 0.08)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  // מסגרת גומי כהה סביב החלון
  ctx.strokeStyle = '#181e24';
  ctx.lineWidth = 14;
  ctx.strokeRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** צל מגע רך מתחת למיניבוס */
function createShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 16, 64, 64, 62);
  grad.addColorStop(0, 'rgba(5, 8, 15, 0.62)');
  grad.addColorStop(0.68, 'rgba(5, 8, 15, 0.3)');
  grad.addColorStop(1, 'rgba(5, 8, 15, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * יוצר מודל Low-Poly תלת־ממדי של המיניבוס הישראלי (ספרינטר ירוק-לבן)
 * תואם במדויק לכל 5 המבטים בהדמיה:
 * - חזית: שמשה קדמית גלויה עם מושבים והגה, שלט LED "תל אביב", גריל ספרינטר עם 2 פסים, פנסים גדולים זוהרים, פגוש כהה + לוחית לבנה.
 * - למעלה: צורת X לבנה רציפה + יחידת מזגן משופעת עם 2 מאווררים עגולים.
 * - צדדים: חלונות כהים-שקופים עם עומק פנים + פסי אלכסון לבנים תחתונים ועליונים + פסי סימון כתומים.
 * - אחורה: דלתות כפולות, חלונות אחוריים גלויים, פנסים אנכיים אדומים-לבנים ולוחית צהובה.
 * פונה ל-+Z (אל השחקן), גלגלים יושבים מדויק על y = 0.
 */
export function createMinibusMesh(): THREE.Group {
  const mini = new THREE.Group();
  const W = 2.16;
  const HW = W / 2; // 1.08

  mini.userData = {
    type: 'minibus' as ObstacleType,
    dodgeMode: 'lane', // חייב לעבור נתיב — אי אפשר לקפוץ או להחליק
    halfWidth: HW,
    halfLength: 2.75,
    height: 2.65,
  };

  const greenMat = new THREE.MeshStandardMaterial({
    color: 0x3ea67d,
    roughness: 0.48,
    metalness: 0.08,
    flatShading: true,
  });
  const greenDarkMat = new THREE.MeshStandardMaterial({
    color: 0x2f8764,
    roughness: 0.56,
    metalness: 0.1,
    flatShading: true,
  });
  const greenRoofMat = new THREE.MeshStandardMaterial({
    color: 0x49b489,
    roughness: 0.46,
    metalness: 0.08,
    flatShading: true,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf4f7f6,
    roughness: 0.42,
    metalness: 0.04,
    flatShading: true,
  });
  const sideWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf4f7f6,
    roughness: 0.42,
    metalness: 0.04,
    flatShading: true,
    side: THREE.DoubleSide,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1e232a,
    roughness: 0.72,
    metalness: 0.22,
    flatShading: true,
  });
  const bumperMat = new THREE.MeshStandardMaterial({
    color: 0x2b313a,
    roughness: 0.78,
    metalness: 0.18,
    flatShading: true,
  });
  const windshieldMat = new THREE.MeshBasicMaterial({
    map: createWindshieldTexture(),
  });
  const sideWindowMat = new THREE.MeshBasicMaterial({
    map: createSideWindowTexture(),
    side: THREE.DoubleSide,
  });
  const glassRearMat = new THREE.MeshBasicMaterial({
    map: createSideWindowTexture(),
  });
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
  const headlightRimMat = new THREE.MeshBasicMaterial({ color: 0xdbe2e8 });
  const tailRedMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  const tailWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const amberMarkerMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const plateWhiteMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.35,
  });
  const plateBlueBandMat = new THREE.MeshBasicMaterial({ color: 0x1d4ed8 });
  const plateYellowMat = new THREE.MeshBasicMaterial({ color: 0xeab308 });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x181c22,
    roughness: 0.9,
    flatShading: true,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x626a75,
    roughness: 0.4,
    metalness: 0.52,
    flatShading: true,
  });

  // ------------------------------------------------------------------
  // 1. מרכב ראשי בפרופיל ספרינטר (ExtrudeGeometry לאורך ציר X)
  //    bevelSize = 0.06, bevelThickness = 0.07
  //    גבולות חיצוניים לאחר ה-bevel:
  //    X = ±(1.01 + 0.07) = ±1.08
  //    Top roof Y = 2.46 + 0.06 = 2.52
  //    Rear wall Z = -2.68 - 0.06 = -2.74
  // ------------------------------------------------------------------
  const profile = new THREE.Shape();
  profile.moveTo(-2.62, 0.44);
  profile.lineTo(2.48, 0.44);
  profile.lineTo(2.72, 0.54);
  profile.lineTo(2.74, 0.94);  // קצה פגוש קדמי
  profile.lineTo(2.56, 1.24);  // אף קדמי משופע (פנסים + גריל)
  profile.lineTo(1.88, 1.40);  // בסיס שמשה / מכסה מנוע
  profile.lineTo(1.18, 2.34);  // ראש שמשה קדמית
  profile.lineTo(0.86, 2.46);  // חזית הגג
  profile.lineTo(-2.4, 2.46);  // גג אחורי
  profile.lineTo(-2.62, 2.28); // שיפוע אחורי עליון
  profile.lineTo(-2.68, 0.56); // דופן אחורית
  profile.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(profile, {
    depth: W - 0.14, // 2.02 -> ±1.01 + bevelThickness 0.07 = ±1.08
    bevelEnabled: true,
    bevelThickness: 0.07,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  bodyGeo.translate(0, 0, -(W - 0.14) / 2);
  bodyGeo.rotateY(-Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, greenMat);
  mini.add(body);

  // ------------------------------------------------------------------
  // 2. גג + צורת X לבנה רציפה וחדה + יחידת מזגן משופעת דו-מאווררית
  //    (משטח הגג החיצוני נמצא ב-y = 2.52)
  // ------------------------------------------------------------------
  // פלטת X לבנה רציפה המורכבת משני משולשים נוגעים במדויק במרכז (x=0)
  for (const side of [-1, 1] as const) {
    const xTri = new THREE.Shape();
    xTri.moveTo(-0.98, 0);
    xTri.lineTo(0.98, 0);
    xTri.lineTo(0, 1.1); // חפיפה קלה של 0.02 במרכז כדי לבטל כל רווח!
    xTri.closePath();

    const triGeo = new THREE.ExtrudeGeometry(xTri, {
      depth: 0.032,
      bevelEnabled: false,
    });
    triGeo.rotateX(Math.PI / 2);
    triGeo.rotateY(side === -1 ? Math.PI / 2 : -Math.PI / 2);
    const triMesh = new THREE.Mesh(triGeo, whiteMat);
    triMesh.position.set(side * HW, 2.555, -0.2);
    mini.add(triMesh);
  }

  // פס גג לבן אחורי
  const rearRoofWhite = new THREE.Mesh(new THREE.BoxGeometry(W - 0.04, 0.045, 0.28), whiteMat);
  rearRoofWhite.position.set(0, 2.515, -2.38);
  mini.add(rearRoofWhite);

  // יחידת מזגן משופעת חלקה על החלק האחורי של הגג עם 2 מאווררים עגולים
  const acShape = new THREE.Shape();
  acShape.moveTo(-0.58, 0);
  acShape.lineTo(0.58, 0);
  acShape.lineTo(0.46, 0.22);
  acShape.lineTo(-0.46, 0.22);
  acShape.closePath();
  const acGeo = new THREE.ExtrudeGeometry(acShape, {
    depth: 1.24,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  acGeo.translate(0, 0, -0.62);
  acGeo.rotateY(-Math.PI / 2);
  const acPod = new THREE.Mesh(acGeo, greenRoofMat);
  acPod.position.set(0, 2.52, -1.56);
  mini.add(acPod);

  const fanRingGeo = new THREE.CylinderGeometry(0.22, 0.24, 0.035, 16);
  const fanCoreGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.05, 10);
  const fanBladeGeo = new THREE.BoxGeometry(0.34, 0.045, 0.05);
  for (const fx of [-0.32, 0.32]) {
    const ring = new THREE.Mesh(fanRingGeo, darkMat);
    ring.position.set(fx, 2.775, -1.68);
    mini.add(ring);

    const core = new THREE.Mesh(fanCoreGeo, bumperMat);
    core.position.set(fx, 2.78, -1.68);
    mini.add(core);

    const bladeA = new THREE.Mesh(fanBladeGeo, bumperMat);
    bladeA.position.set(fx, 2.776, -1.68);
    bladeA.rotation.y = 0.5;
    mini.add(bladeA);

    const bladeB = new THREE.Mesh(fanBladeGeo, bumperMat);
    bladeB.position.set(fx, 2.776, -1.68);
    bladeB.rotation.y = 0.5 + Math.PI / 2;
    mini.add(bladeB);
  }

  for (const vx of [-0.3, 0.3]) {
    const vent = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.035, 0.14), darkMat);
    vent.position.set(vx, 2.775, -1.2);
    mini.add(vent);
  }

  // ------------------------------------------------------------------
  // 3. חזית המיניבוס (+Z) — חיצונית לחלוטין על גבי הנורמל (ללא חדירה!)
  // ------------------------------------------------------------------
  // בית שלט LED ירוק משופע בראש המצח הקדמי
  const signPodShape = new THREE.Shape();
  signPodShape.moveTo(-0.34, 0);
  signPodShape.lineTo(0.28, 0);
  signPodShape.lineTo(0.28, 0.36);
  signPodShape.lineTo(-0.24, 0.42);
  signPodShape.closePath();
  const signPodGeo = new THREE.ExtrudeGeometry(signPodShape, {
    depth: 1.38,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  signPodGeo.translate(0, 0, -0.69);
  signPodGeo.rotateY(-Math.PI / 2);
  const signPod = new THREE.Mesh(signPodGeo, greenDarkMat);
  signPod.position.set(0, 2.34, 1.06);
  mini.add(signPod);

  const signBezel = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.28, 0.06), darkMat);
  signBezel.position.set(0, 2.52, 1.385);
  mini.add(signBezel);

  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 0.23),
    new THREE.MeshBasicMaterial({ map: createLedSignTexture('תל אביב') }),
  );
  signFace.position.set(0, 2.52, 1.42);
  mini.add(signFace);

  // שמשה קדמית ממוקמת במדויק על גבי הנורמל החיצוני של השיפוע (מבלי להיבלע!)
  // שיפוע: (1.88, 1.40) -> (1.18, 2.34) | midpoint (1.53, 1.87) | normal (y: 0.597, z: 0.802)
  // bevelSize = 0.06 + מרווח בטיחות 0.042 = 0.102 -> (z = 1.612, y = 1.931)
  const windshieldAngle = -Math.atan2(0.7, 0.94); // -0.640 rad
  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.08), windshieldMat);
  windshield.position.set(0, 1.931, 1.612);
  windshield.rotation.x = windshieldAngle;
  mini.add(windshield);

  // מסגרת גומי תחתונה מעובה + שני מגבים שחורים מונחים מעל השמשה
  const cowlStrip = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.07, 0.1), darkMat);
  cowlStrip.position.set(0, 1.48, 1.91);
  cowlStrip.rotation.x = 0.24;
  mini.add(cowlStrip);

  for (const wx of [-0.42, 0.36]) {
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.035, 0.04), darkMat);
    wiper.position.set(wx, 1.54, 1.92);
    wiper.rotation.z = wx < 0 ? 0.12 : -0.1;
    mini.add(wiper);
  }

  // שני פתחי אוורור שחורים על מכסה המנוע (normal=(0.974, 0.229), bevel=0.06)
  for (const hx of [-0.46, 0.46]) {
    const hoodVent = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.18), darkMat);
    hoodVent.position.set(hx, 1.435, 2.09);
    hoodVent.rotation.x = 0.23;
    mini.add(hoodVent);
  }

  // גריל ספרינטר שחור רחב עם 2 פסים אופקיים — בולט במדויק על האף המשופע!
  // שיפוע אף: (2.74, 0.94) -> (2.56, 1.24) | midpoint (2.65, 1.09) | normal (y: 0.514, z: 0.857)
  // bevelSize = 0.06 + מרווח 0.025 = 0.085 -> (z = 2.723, y = 1.134), angle = -0.54 rad
  const noseAngle = -Math.atan2(0.18, 0.3); // -0.540 rad
  const grilleGroup = new THREE.Group();
  grilleGroup.position.set(0, 1.10, 2.745);
  grilleGroup.rotation.x = noseAngle;

  const grilleBacking = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.30, 0.07), darkMat);
  grilleGroup.add(grilleBacking);

  for (const gy of [-0.05, 0.055]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.036, 0.095), bumperMat);
    slat.position.set(0, gy, 0.015);
    grilleGroup.add(slat);
  }
  mini.add(grilleGroup);

  // פנסים קדמיים גדולים ומעוגלים משני צידי הגריל — בולטים וזוהרים לחלוטין!
  const hlOuterShape = new THREE.Shape();
  hlOuterShape.moveTo(-0.22, -0.09);
  hlOuterShape.lineTo(0.18, -0.11);
  hlOuterShape.lineTo(0.24, 0.07);
  hlOuterShape.lineTo(-0.14, 0.12);
  hlOuterShape.closePath();

  const hlInnerGeo = new THREE.ExtrudeGeometry(hlOuterShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 1,
  });

  for (const side of [-1, 1] as const) {
    const hlGroup = new THREE.Group();
    hlGroup.position.set(side * 0.76, 1.13, 2.725);
    hlGroup.rotation.set(noseAngle, side * 0.24, 0);

    const frame = new THREE.Mesh(hlInnerGeo, headlightRimMat);
    frame.scale.x = side;
    hlGroup.add(frame);

    const glow = new THREE.Mesh(hlInnerGeo, headlightMat);
    glow.scale.set(side * 0.84, 0.82, 0.85);
    glow.position.z = 0.025;
    hlGroup.add(glow);

    mini.add(hlGroup);
  }

  // פגוש קדמי כהה רחב ועוטף + פתח אוורור תחתון + לוחית לבנה עם פס כחול ישראלי
  const frontBumper = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, 0.38, 0.34), bumperMat);
  frontBumper.position.set(0, 0.58, 2.68);
  mini.add(frontBumper);

  const lowerIntake = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.12, 0.06), darkMat);
  lowerIntake.position.set(0, 0.72, 2.84);
  mini.add(lowerIntake);

  const frontPlate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.135, 0.05), plateWhiteMat);
  frontPlate.position.set(0, 0.54, 2.86);
  mini.add(frontPlate);

  const plateBlue = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.136, 0.055), plateBlueBandMat);
  plateBlue.position.set(-0.24, 0.54, 2.865);
  mini.add(plateBlue);

  // מראות צד בולטות
  for (const side of [-1, 1] as const) {
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.08), darkMat);
    stalk.position.set(side * (HW + 0.06), 1.66, 1.42);
    mini.add(stalk);

    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.36, 0.18), darkMat);
    mirror.position.set(side * (HW + 0.17), 1.72, 1.42);
    mini.add(mirror);
  }

  // ------------------------------------------------------------------
  // 4. חלק אחורי (-Z) — חיצוני לחלוטין על גבי z = -2.74!
  // ------------------------------------------------------------------
  for (const side of [-1, 1] as const) {
    const cornerWhite = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.08, 0.12), whiteMat);
    cornerWhite.position.set(side * (HW - 0.06), 1.88, -2.71);
    mini.add(cornerWhite);
  }

  // קו הפרדה אנכי בין 2 דלתות אחוריות + ידית פתיחה שחורה
  const rearSeam = new THREE.Mesh(new THREE.BoxGeometry(0.032, 1.82, 0.04), darkMat);
  rearSeam.position.set(0, 1.46, -2.745);
  mini.add(rearSeam);

  const rearHandle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.055, 0.06), darkMat);
  rearHandle.position.set(0.18, 1.18, -2.76);
  mini.add(rearHandle);

  // שני חלונות אחוריים כהים-שקופים בולטים על גבי הדלתות
  for (const rx of [-0.46, 0.46]) {
    const rearGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.74, 0.76), glassRearMat);
    rearGlass.position.set(rx, 1.78, -2.752);
    rearGlass.rotation.y = Math.PI;
    mini.add(rearGlass);
  }

  // פנס בלימה שלישי עליון
  const hiBrake = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.075, 0.05), tailRedMat);
  hiBrake.position.set(0, 2.38, -2.68);
  mini.add(hiBrake);

  // פנסים אחוריים אנכיים (אדום + פסי רוורס לבנים כמו בהדמיה)
  for (const side of [-1, 1] as const) {
    const housing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.68, 0.08), darkMat);
    housing.position.set(side * (HW - 0.14), 1.18, -2.72);
    mini.add(housing);

    const topRed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.24, 0.095), tailRedMat);
    topRed.position.set(side * (HW - 0.14), 1.37, -2.735);
    mini.add(topRed);

    const midWhite = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.095), tailWhiteMat);
    midWhite.position.set(side * (HW - 0.14), 1.17, -2.735);
    mini.add(midWhite);

    const botRed = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.095), tailRedMat);
    botRed.position.set(side * (HW - 0.14), 0.99, -2.735);
    mini.add(botRed);
  }

  // פגוש אחורי כהה + לוחית רישוי צהובה ישראלית
  const rearBumper = new THREE.Mesh(new THREE.BoxGeometry(W + 0.06, 0.3, 0.22), bumperMat);
  rearBumper.position.set(0, 0.56, -2.7);
  mini.add(rearBumper);

  const rearPlate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.05), plateYellowMat);
  rearPlate.position.set(-0.48, 0.88, -2.76);
  mini.add(rearPlate);

  // ------------------------------------------------------------------
  // 5. שני הצדדים (צד ימין וצד שמאל — פסי אלכסון לבנים + חלונות שקופים-כהים)
  // ------------------------------------------------------------------
  for (const side of [-1, 1] as const) {
    const sx = side * (HW + 0.01);

    // פס חיפוי כהה תחתון לאורך הדופן + 2 פנסי סימון כתומים קטנים
    const lowerStrip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 5.26), bumperMat);
    lowerStrip.position.set(sx, 0.62, -0.02);
    mini.add(lowerStrip);

    for (const mz of [-2.28, 0.42]) {
      const marker = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.075, 0.16), amberMarkerMat);
      marker.position.set(sx, 0.62, mz);
      mini.add(marker);
    }

    // דוגמת פסי X / W לבנים דינמית המחוברת ישירות ל-X שעל הגג!
    const whiteRearWing = new THREE.Shape();
    whiteRearWing.moveTo(-2.16, 0.74);
    whiteRearWing.lineTo(-0.56, 0.74);
    whiteRearWing.lineTo(-1.06, 1.32);
    whiteRearWing.lineTo(-1.82, 1.32);
    whiteRearWing.closePath();

    const whiteMidWing = new THREE.Shape();
    whiteMidWing.moveTo(-0.18, 0.74);
    whiteMidWing.lineTo(1.22, 0.74);
    whiteMidWing.lineTo(1.06, 1.34);
    whiteMidWing.lineTo(-0.36, 1.26);
    whiteMidWing.closePath();

    // פס אלכסוני לבן עליון מעל החלונות המתחבר חלק אל בסיס ה-X בגג (z = -1.18..+0.78)
    const whiteRoofBand = new THREE.Shape();
    whiteRoofBand.moveTo(-1.18, 2.08);
    whiteRoofBand.lineTo(-0.78, 2.52);
    whiteRoofBand.lineTo(0.78, 2.52);
    whiteRoofBand.lineTo(0.56, 2.08);
    whiteRoofBand.closePath();

    const whiteSkirt = new THREE.Shape();
    whiteSkirt.moveTo(-0.48, 0.45);
    whiteSkirt.lineTo(0.76, 0.45);
    whiteSkirt.lineTo(0.62, 0.53);
    whiteSkirt.lineTo(-0.34, 0.53);
    whiteSkirt.closePath();

    for (const s of [whiteRearWing, whiteMidWing, whiteRoofBand, whiteSkirt]) {
      const sg = new THREE.ShapeGeometry(s);
      sg.rotateY(-Math.PI / 2);
      const sm = new THREE.Mesh(sg, sideWhiteMat);
      sm.position.set(sx + side * 0.005, 0, 0);
      mini.add(sm);
    }

    // 3 חלונות נוסעים צדדיים גדולים עם טקסטורת עומק ומושבים
    const winCenters = [-1.85, -0.62, 0.62];
    for (const wz of winCenters) {
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.7), sideWindowMat);
      glass.position.set(sx + side * 0.012, 1.72, wz);
      glass.rotation.y = side === -1 ? -Math.PI / 2 : Math.PI / 2;
      mini.add(glass);
    }

    // חלון דלת נהג/נוסע קדמי משופע (פרופיל ספרינטר)
    const cabWinShape = new THREE.Shape();
    cabWinShape.moveTo(1.22, 1.38);
    cabWinShape.lineTo(1.9, 1.38);
    cabWinShape.lineTo(1.48, 2.02);
    cabWinShape.lineTo(1.22, 2.02);
    cabWinShape.closePath();
    const cabWinGeo = new THREE.ExtrudeGeometry(cabWinShape, {
      depth: 0.03,
      bevelEnabled: false,
    });
    cabWinGeo.rotateY(-Math.PI / 2);
    const cabWin = new THREE.Mesh(cabWinGeo, darkMat);
    cabWin.position.set(sx + (side === 1 ? 0.018 : 0.012), 0, 0);
    mini.add(cabWin);

    // ידית דלת הזזה (בצד ימין = צד מדרכה)
    if (side === -1) {
      const doorHandle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.22), darkMat);
      doorHandle.position.set(sx - 0.01, 1.24, 0.84);
      mini.add(doorHandle);

      const slideSeam = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.54, 0.03), darkMat);
      slideSeam.position.set(sx, 1.26, 1.06);
      mini.add(slideSeam);
    }
  }

  // ------------------------------------------------------------------
  // 6. בתי גלגלים כהים ו-4 גלגלים יושבים מדויק על y = 0
  // ------------------------------------------------------------------
  const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.3, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.32, 10);
  rimGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.34, 8);
  hubGeo.rotateZ(Math.PI / 2);

  const wheelPivots: THREE.Group[] = [];
  for (const wx of [-HW + 0.08, HW - 0.08]) {
    for (const wz of [-1.52, 1.72]) {
      const arch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.56, 0.92), darkMat);
      arch.position.set(wx < 0 ? -HW + 0.03 : HW - 0.03, 0.54, wz);
      mini.add(arch);

      const pivot = new THREE.Group();
      pivot.position.set(wx, 0.38, wz);

      const w = new THREE.Mesh(wheelGeo, tireMat);
      pivot.add(w);

      const rim = new THREE.Mesh(rimGeo, rimMat);
      pivot.add(rim);

      const hub = new THREE.Mesh(hubGeo, darkMat);
      pivot.add(hub);

      mini.add(pivot);
      wheelPivots.push(pivot);
    }
  }
  mini.userData.wheels = wheelPivots;
  mini.userData.wheelRadius = 0.38;

  // צל מגע רך מתחת למיניבוס
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 6.2),
    new THREE.MeshBasicMaterial({
      map: createShadowTexture(),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.04;
  mini.add(shadow);

  return mini;
}
