import * as THREE from 'three';

export const BUS_LANE_INDEX = 3; // הנתיב הימני (נת"צ) מתוך 0,1,2,3
export const TAXI_JUMP_CLEAR_HEIGHT = 1.15; // גובה הקפיצה שמנקה את המונית בלי להיפסל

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
 * התנגשות למונית:
 * - אפשר *לקפוץ מעליה* (אם playerY >= TAXI_JUMP_CLEAR_HEIGHT -> אין פסילה!).
 * - אי אפשר להחליק מתחתיה.
 */
export function checkTaxiCollision(
  playerX: number,
  playerY: number,
  playerZ: number,
  taxi: { x: number; z: number; halfWidth: number; halfLength: number },
  playerHalfWidth = 0.42,
  playerHalfLength = 0.42,
): boolean {
  const overlapX = Math.abs(playerX - taxi.x) < playerHalfWidth + taxi.halfWidth;
  const overlapZ = Math.abs(playerZ - taxi.z) < playerHalfLength + taxi.halfLength;
  if (!overlapX || !overlapZ) return false;

  // אם השחקן קופץ מעל גובה המונית — עבר בהצלחה!
  if (playerY >= TAXI_JUMP_CLEAR_HEIGHT) return false;

  return true;
}

/** שלט גג צהוב זוהר "מונית" בסגנון ישראלי אותנטי */
function createTaxiSignTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 112;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, '#fef08a');
  grad.addColorStop(0.55, '#fde047');
  grad.addColorStop(1, '#facc15');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(202, 138, 4, 0.35)';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, canvas.width - 8, canvas.height - 8);

  ctx.save();
  ctx.direction = 'rtl';
  ctx.font = '900 72px "Heebo", "Rubik", "Arial", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1f2937';
  ctx.fillText('מונית', canvas.width / 2, canvas.height / 2 + 5);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** לוחית רישוי ישראלית צהובה עם פס כחול בצד שמאל */
function createPlateTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 36;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#facc15';
  ctx.fillRect(0, 0, 128, 36);
  ctx.fillStyle = '#2563eb';
  ctx.fillRect(0, 0, 18, 36);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3;
  ctx.strokeRect(1.5, 1.5, 125, 33);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** טקסטורת שמשה קדמית ואחורית עם עומק תא נוסעים, משענות ראש, הגה ומראה */
function createWindshieldTexture(isFront: boolean): THREE.CanvasTexture {
  const w = 512;
  const h = 224;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#446078');
  grad.addColorStop(0.55, '#59748c');
  grad.addColorStop(1, '#394f63');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // קווי תא נוסעים פנימי
  ctx.fillStyle = 'rgba(20, 28, 38, 0.35)';
  ctx.fillRect(72, 16, w - 144, h - 42);

  // שני משענות ראש קדמיות (נהג + נוסע)
  ctx.fillStyle = '#2b3440';
  ctx.fillRect(102, 74, 86, 86);
  ctx.fillRect(114, 48, 62, 34);
  ctx.fillRect(324, 74, 86, 86);
  ctx.fillRect(336, 48, 62, 34);

  // ספסל אחורי מוצלל
  ctx.fillStyle = '#36414f';
  ctx.fillRect(160, 120, 192, 54);

  if (isFront) {
    // דשבורד והגה
    ctx.fillStyle = '#1e2630';
    ctx.fillRect(0, 182, w, 42);
    ctx.strokeStyle = '#151b22';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(366, 178, 34, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();

    // מראה מרכזית
    ctx.fillStyle = '#18202a';
    ctx.fillRect(w / 2 - 4, 0, 8, 28);
    ctx.fillRect(w / 2 - 34, 24, 68, 20);
  }

  // ברק השתקפות אלכסוני רך
  const sheen = ctx.createLinearGradient(40, 0, 290, h);
  sheen.addColorStop(0, 'rgba(230, 244, 255, 0.22)');
  sheen.addColorStop(0.32, 'rgba(230, 244, 255, 0.04)');
  sheen.addColorStop(0.65, 'rgba(255, 255, 255, 0)');
  sheen.addColorStop(1, 'rgba(210, 230, 250, 0.12)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, w, h);

  // מסגרת גומי כהה
  ctx.strokeStyle = '#202730';
  ctx.lineWidth = 16;
  ctx.strokeRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** טקסטורת חלונות צד כהים עם קו עמוד B עדין */
function createSideWindowTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#3a5166');
  grad.addColorStop(0.5, '#4b6276');
  grad.addColorStop(1, '#2d3f4f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(22, 30, 40, 0.42)';
  ctx.fillRect(34, 48, 56, 70);
  ctx.fillRect(156, 48, 56, 70);

  ctx.strokeStyle = '#1e252d';
  ctx.lineWidth = 12;
  ctx.strokeRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** צל מגע רך מתחת למונית */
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
 * יוצר מודל Low-Poly תלת־ממדי של המונית הישראלית הלבנה (סדאן)
 * בהתאמה מלאה לכל המבטים בהדמיה:
 * - חזית: שמשה גלויה עם מושבים והגה, מגבים, גריל שחור עם סמל, פנסים זוהרים, פנסי ערפל ולוחית צהובה.
 * - גג: שלט טרפז צהוב זוהר "מונית" משני הצדדים על בסיס כהה.
 * - צדדים: חלונות סדאן כהים-כחלחלים, עמוד B לבן, ידיות שחורות ואיתות כתום קטן.
 * - אחורה: חלון אחורי, פנסים אדומים-לבנים/כתומים, לוחית צהובה ושני אגזוזים.
 * פונה ל-+Z (אל השחקן), גלגלים יושבים מדויק על y = 0.
 */
export function createTaxiMesh(): THREE.Group {
  const taxi = new THREE.Group();
  const W = 1.92;
  const HW = W / 2; // 0.96

  taxi.userData = {
    type: 'taxi' as ObstacleType,
    dodgeMode: 'jump', // אפשר לקפוץ מעליה!
    halfWidth: 1.0,
    halfLength: 2.18,
    height: 1.56,
  };

  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xf1f4f7,
    roughness: 0.42,
    metalness: 0.08,
    flatShading: true,
  });
  const whiteBrightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.38,
    metalness: 0.08,
    flatShading: true,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x242a32,
    roughness: 0.72,
    metalness: 0.2,
    flatShading: true,
  });
  const grilleBarMat = new THREE.MeshStandardMaterial({
    color: 0x3b424c,
    roughness: 0.52,
    metalness: 0.4,
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.25,
    metalness: 0.75,
  });
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfff3c7 });
  const headlightGlassMat = new THREE.MeshBasicMaterial({ color: 0xdbe2ea });
  const fogLightMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
  const tailRedMat = new THREE.MeshBasicMaterial({ color: 0xdc2626 });
  const tailAmberMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
  const tailWhiteMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const amberSideMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x171b21,
    roughness: 0.9,
    flatShading: true,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x8a939e,
    roughness: 0.35,
    metalness: 0.62,
    flatShading: true,
  });
  const plateMat = new THREE.MeshBasicMaterial({ map: createPlateTexture() });
  const signTex = createTaxiSignTexture();
  const signGlowMat = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  const signFaceMat = new THREE.MeshBasicMaterial({ map: signTex });
  const frontGlassMat = new THREE.MeshBasicMaterial({
    map: createWindshieldTexture(true),
  });
  const rearGlassMat = new THREE.MeshBasicMaterial({
    map: createWindshieldTexture(false),
  });
  const sideGlassMat = new THREE.MeshBasicMaterial({
    map: createSideWindowTexture(),
    side: THREE.DoubleSide,
  });

  // ------------------------------------------------------------------
  // 1. מרכב סדאן ראשי (ExtrudeGeometry לאורך ציר X)
  //    bevelSize = 0.05, bevelThickness = 0.06
  //    X חיצוני = ±(0.90 + 0.06) = ±0.96
  //    גג Y = 1.44 + 0.05 = 1.49
  //    אחורה Z = -2.14 - 0.05 = -2.19
  // ------------------------------------------------------------------
  const profile = new THREE.Shape();
  profile.moveTo(-2.1, 0.36);  // תחתית אחורית
  profile.lineTo(2.04, 0.36);  // תחתית קדמית
  profile.lineTo(2.16, 0.44);  // שפת פגוש קדמי
  profile.lineTo(2.14, 0.72);  // חזית פגוש קדמי
  profile.lineTo(2.02, 0.9);   // אף קדמי משופע (גריל + פנסים)
  profile.lineTo(1.06, 0.98);  // בסיס שמשה קדמית
  profile.lineTo(0.52, 1.44);  // ראש שמשה קדמית
  profile.lineTo(-0.68, 1.44); // גג אחורי
  profile.lineTo(-1.26, 0.98); // בסיס חלון אחורי
  profile.lineTo(-2.06, 0.9);  // קצה תא מטען
  profile.lineTo(-2.14, 0.68); // חזית אחורית
  profile.lineTo(-2.12, 0.4);  // פגוש אחורי תחתון
  profile.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(profile, {
    depth: W - 0.12, // 1.80 -> ±0.90 + bevel 0.06 = ±0.96
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 2,
  });
  bodyGeo.translate(0, 0, -(W - 0.12) / 2);
  bodyGeo.rotateY(-Math.PI / 2);
  const body = new THREE.Mesh(bodyGeo, whiteMat);
  taxi.add(body);

  // תבליט עדין במרכז מכסה המנוע
  const hoodCrease = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.03, 0.9), whiteBrightMat);
  hoodCrease.position.set(0, 0.995, 1.52);
  hoodCrease.rotation.x = 0.083;
  taxi.add(hoodCrease);

  // ------------------------------------------------------------------
  // 2. שלט גג צהוב זוהר בצורת טרפז "מונית" (על בסיס כהה, y = 1.49)
  // ------------------------------------------------------------------
  const signBase = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.055, 0.34), darkMat);
  signBase.position.set(0, 1.515, -0.06);
  taxi.add(signBase);

  // פרופיל טרפז מעט מעוגל-קצוות תואם במדויק לתמונה
  const trapShape = new THREE.Shape();
  trapShape.moveTo(-0.35, 0);
  trapShape.lineTo(0.35, 0);
  trapShape.lineTo(0.27, 0.24);
  trapShape.lineTo(-0.27, 0.24);
  trapShape.closePath();

  const trapGeo = new THREE.ExtrudeGeometry(trapShape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  trapGeo.translate(0, 0, -0.11);
  const signBody = new THREE.Mesh(trapGeo, signGlowMat);
  signBody.position.set(0, 1.54, -0.06);
  taxi.add(signBody);

  // כיתוב "מונית" זוהר מלפנים (+Z) ומאחור (-Z)
  const signFront = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.21), signFaceMat);
  signFront.position.set(0, 1.66, 0.082);
  taxi.add(signFront);

  const signBack = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.21), signFaceMat);
  signBack.position.set(0, 1.66, -0.202);
  signBack.rotation.y = Math.PI;
  taxi.add(signBack);

  // ------------------------------------------------------------------
  // 3. שמשה קדמית ואחורית — בולטות לגמרי על הנורמל החיצוני (ללא שקיעה!)
  // ------------------------------------------------------------------
  // שמשה קדמית: (1.06, 0.98) -> (0.52, 1.44) | mid (0.79, 1.21) | normal (y: 0.761, z: 0.648)
  // bevelSize = 0.05 + 0.032 = 0.082 -> (z = 0.843, y = 1.272)
  const frontWinAngle = -Math.atan2(0.54, 0.46); // -0.865 rad
  const frontWin = new THREE.Mesh(new THREE.PlaneGeometry(1.56, 0.64), frontGlassMat);
  frontWin.position.set(0, 1.272, 0.843);
  frontWin.rotation.x = frontWinAngle;
  taxi.add(frontWin);

  // מגבים שחורים בבסיס השמשה הקדמית
  for (const wx of [-0.32, 0.34]) {
    const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.028, 0.035), darkMat);
    wiper.position.set(wx, 1.07, 1.08);
    wiper.rotation.z = wx < 0 ? 0.1 : -0.1;
    taxi.add(wiper);
  }

  // שמשה אחורית: (-1.26, 0.98) -> (-0.68, 1.44) | mid (-0.97, 1.21) | normal (y: 0.783, z: -0.622)
  const rearWinPivot = new THREE.Group();
  rearWinPivot.position.set(0, 1.274, -1.022);
  rearWinPivot.rotation.y = Math.PI;
  const rearWin = new THREE.Mesh(new THREE.PlaneGeometry(1.54, 0.66), rearGlassMat);
  rearWin.rotation.x = -Math.atan2(0.58, 0.46); // -0.900 rad
  rearWinPivot.add(rearWin);
  taxi.add(rearWinPivot);

  // ------------------------------------------------------------------
  // 4. חזית המונית (+Z): גריל עם סמל, פנסים, פנסי ערפל ולוחית צהובה
  // ------------------------------------------------------------------
  const noseAngle = -Math.atan2(0.12, 0.18); // -0.588 rad
  // גריל טרפזי שחור בולט על האף המשופע (z=2.08 + bevel=0.05 -> 2.13)
  const grilleGroup = new THREE.Group();
  grilleGroup.position.set(0, 0.84, 2.155);
  grilleGroup.rotation.x = noseAngle;

  const grilleBacking = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.21, 0.06), darkMat);
  grilleGroup.add(grilleBacking);

  for (const gy of [-0.04, 0.04]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.025, 0.075), grilleBarMat);
    slat.position.set(0, gy, 0.01);
    grilleGroup.add(slat);
  }
  // סמל כרום קטן במרכז הגריל (כמו בהדמיה)
  const emblem = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.09, 0.085), chromeMat);
  emblem.position.set(0, 0.005, 0.015);
  grilleGroup.add(emblem);
  taxi.add(grilleGroup);

  // פנסים קדמיים זוהרים משני צידי הגריל
  for (const side of [-1, 1] as const) {
    const hlGroup = new THREE.Group();
    hlGroup.position.set(side * 0.67, 0.835, 2.14);
    hlGroup.rotation.set(noseAngle, side * 0.16, 0);

    const backing = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.19, 0.06), headlightGlassMat);
    hlGroup.add(backing);

    const core = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.072), headlightMat);
    core.position.x = -side * 0.04;
    hlGroup.add(core);
    taxi.add(hlGroup);
  }

  // פגוש קדמי מעוגל-חזית, פתח אוורור תחתון, שני פנסי ערפל ולוחית צהובה
  const frontIntake = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.11, 0.06), darkMat);
  frontIntake.position.set(0, 0.46, 2.19);
  taxi.add(frontIntake);

  for (const side of [-1, 1] as const) {
    const fogHousing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.05), darkMat);
    fogHousing.position.set(side * 0.64, 0.47, 2.185);
    taxi.add(fogHousing);

    const fog = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.06), fogLightMat);
    fog.position.set(side * 0.64, 0.47, 2.19);
    taxi.add(fog);
  }

  const plateF = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.15), plateMat);
  plateF.position.set(0, 0.6, 2.205);
  taxi.add(plateF);

  // מראות צד לבנות על זרועות דקות
  for (const side of [-1, 1] as const) {
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.07), darkMat);
    stalk.position.set(side * (HW + 0.04), 1.04, 0.72);
    taxi.add(stalk);

    const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.12), whiteBrightMat);
    mirror.position.set(side * (HW + 0.14), 1.06, 0.7);
    taxi.add(mirror);
  }

  // ------------------------------------------------------------------
  // 5. חלק אחורי (-Z, outer rear face at z = -2.19)
  // ------------------------------------------------------------------
  // פנסים אחוריים (אדום חיצוני + כתום/לבן פנימי כמו בהדמיה)
  for (const side of [-1, 1] as const) {
    const redPart = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.19, 0.06), tailRedMat);
    redPart.position.set(side * 0.74, 0.79, -2.185);
    taxi.add(redPart);

    const amberPart = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.1, 0.065), tailAmberMat);
    amberPart.position.set(side * 0.56, 0.82, -2.185);
    taxi.add(amberPart);

    const whitePart = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.08, 0.065), tailWhiteMat);
    whitePart.position.set(side * 0.56, 0.73, -2.185);
    taxi.add(whitePart);
  }

  // מסגרת שקועה ללוחית רישוי צהובה אחורית
  const rearRecess = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 0.04), darkMat);
  rearRecess.position.set(0, 0.73, -2.182);
  taxi.add(rearRecess);

  const plateR = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.15), plateMat);
  plateR.position.set(0, 0.73, -2.206);
  plateR.rotation.y = Math.PI;
  taxi.add(plateR);

  // דיפיוזר תחתון כהה + שני פתחי אגזוז כרום
  const rearValance = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.14, 0.06), darkMat);
  rearValance.position.set(0, 0.44, -2.17);
  taxi.add(rearValance);

  for (const side of [-1, 1] as const) {
    const exhaust = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.065, 0.08), chromeMat);
    exhaust.position.set(side * 0.52, 0.43, -2.195);
    taxi.add(exhaust);

    const hole = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.085), darkMat);
    hole.position.set(side * 0.52, 0.43, -2.198);
    taxi.add(hole);
  }

  // ------------------------------------------------------------------
  // 6. שני הצדדים (חלונות סדאן, עמוד B, ידיות שחורות, איתות כתום)
  // ------------------------------------------------------------------
  for (const side of [-1, 1] as const) {
    const sx = side * (HW + 0.01);

    // חלון דלת קדמית משופע (תואם לקו השמשה הקדמית)
    const frontSideShape = new THREE.Shape();
    frontSideShape.moveTo(0.02, 1.0);
    frontSideShape.lineTo(0.92, 1.0);
    frontSideShape.lineTo(0.46, 1.38);
    frontSideShape.lineTo(0.02, 1.38);
    frontSideShape.closePath();
    const fsg = new THREE.ExtrudeGeometry(frontSideShape, {
      depth: 0.028,
      bevelEnabled: false,
    });
    fsg.rotateY(-Math.PI / 2);
    const fsWin = new THREE.Mesh(fsg, sideGlassMat);
    fsWin.position.set(sx + (side === 1 ? 0.016 : 0.01), 0, 0);
    taxi.add(fsWin);

    // חלון דלת אחורית משופע (תואם לקו השמשה האחורית)
    const rearSideShape = new THREE.Shape();
    rearSideShape.moveTo(-1.12, 1.0);
    rearSideShape.lineTo(-0.1, 1.0);
    rearSideShape.lineTo(-0.1, 1.38);
    rearSideShape.lineTo(-0.66, 1.38);
    rearSideShape.closePath();
    const rsg = new THREE.ExtrudeGeometry(rearSideShape, {
      depth: 0.028,
      bevelEnabled: false,
    });
    rsg.rotateY(-Math.PI / 2);
    const rsWin = new THREE.Mesh(rsg, sideGlassMat);
    rsWin.position.set(sx + (side === 1 ? 0.016 : 0.01), 0, 0);
    taxi.add(rsWin);

    // 2 ידיות דלת שחורות אופקיות
    for (const hz of [-0.92, 0.04]) {
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.19), darkMat);
      handle.position.set(sx, 0.85, hz);
      taxi.add(handle);
    }

    // איתות כתום קטן על הכנף הקדמית
    const repeater = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.045, 0.11), amberSideMat);
    repeater.position.set(sx, 0.72, 1.02);
    taxi.add(repeater);

    // פס סף תחתון אפור כהה
    const rocker = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.075, 2.02), darkMat);
    rocker.position.set(sx, 0.37, 0.02);
    taxi.add(rocker);
  }

  // ------------------------------------------------------------------
  // 7. בתי גלגלים כהים ו-4 גלגלים יושבים מדויק על y = 0
  // ------------------------------------------------------------------
  const wheelGeo = new THREE.CylinderGeometry(0.33, 0.33, 0.25, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.27, 10);
  rimGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.29, 8);
  hubGeo.rotateZ(Math.PI / 2);

  const wheelPivots: THREE.Group[] = [];
  for (const wx of [-HW + 0.06, HW - 0.06]) {
    for (const wz of [-1.26, 1.3]) {
      const arch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.48, 0.82), darkMat);
      arch.position.set(wx < 0 ? -HW + 0.02 : HW - 0.02, 0.48, wz);
      taxi.add(arch);

      const pivot = new THREE.Group();
      pivot.position.set(wx, 0.33, wz);

      const w = new THREE.Mesh(wheelGeo, tireMat);
      pivot.add(w);

      const rim = new THREE.Mesh(rimGeo, rimMat);
      pivot.add(rim);

      const hub = new THREE.Mesh(hubGeo, darkMat);
      pivot.add(hub);

      taxi.add(pivot);
      wheelPivots.push(pivot);
    }
  }
  taxi.userData.wheels = wheelPivots;
  taxi.userData.wheelRadius = 0.33;

  // צל מגע רך מתחת למונית
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.45, 4.95),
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
  taxi.add(shadow);

  return taxi;
}
