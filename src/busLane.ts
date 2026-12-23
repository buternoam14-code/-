import * as THREE from 'three';
import {
  BUS_LANE_ALLOWED as TRANSIT_BUS_LANE_ALLOWED,
  BUS_LANE_INDEX as TRANSIT_BUS_LANE_INDEX,
  pickTransitVehicle,
} from './transitSpawner';

/** אינדקס נתיב התחבורה הציבורית (3 = הנתיב הימני הרביעי מתוך 0,1,2,3) */
export const BUS_LANE_INDEX = TRANSIT_BUS_LANE_INDEX;

export type GameObstacleType =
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

/** המכשולים שמותרים בנתיב התחבורה (נת"צ) בלבד — ללא בור וללא קונוסים */
export const BUS_LANE_ALLOWED: readonly GameObstacleType[] = TRANSIT_BUS_LANE_ALLOWED;

/** המכשולים שמותרים בנתיבים הרגילים (0, 1, 2 — ללא אוטובוס, מיניבוס ומונית) */
export const REGULAR_LANE_ALLOWED: readonly GameObstacleType[] = [
  'car',
  'barrier',
  'wall',
  'cones',
  'pothole',
  'truck',
  'highGate',
];

/**
 * בודק אם מכשול מותר בנתיב:
 * - בנתיב הנת"צ (3): רק אוטובוס, מיניבוס ומונית.
 * - בשאר הנתיבים (0, 1, 2): הכל חוץ מאוטובוס, מיניבוס ומונית (כולל בור וקונוסים).
 */
export function canSpawnObstacleInLane(
  type: GameObstacleType,
  laneIndex: number,
): boolean {
  if (laneIndex === BUS_LANE_INDEX) {
    return BUS_LANE_ALLOWED.includes(type);
  }
  return type !== 'bus' && type !== 'minibus' && type !== 'taxi';
}

/** בוחר מכשול אקראי תקין לפי הנתיב */
export function pickObstacleForLane(laneIndex: number): GameObstacleType {
  if (laneIndex === BUS_LANE_INDEX) {
    // 40% אוטובוס, 35% מיניבוס, 25% מונית
    return pickTransitVehicle();
  }
  return REGULAR_LANE_ALLOWED[
    Math.floor(Math.random() * REGULAR_LANE_ALLOWED.length)
  ];
}

export interface PlayerCollisionState {
  x: number;
  y: number;
  z: number;
  isJumping: boolean;
  isSliding: boolean;
}

export interface BusCollider {
  x: number;
  z: number;
  halfWidth: number;
  halfLength: number;
}

/**
 * התנגשות מול האוטובוס בודקת אך ורק חפיפה ב-X וב-Z.
 * מתעלמת לחלוטין מ-Y, מקפיצה ומהחלקה — אי אפשר לקפוץ מעליו או להחליק מתחתיו.
 */
export function checkBusCollision(
  player: PlayerCollisionState,
  bus: BusCollider,
  playerHalfWidth = 0.42,
  playerHalfLength = 0.42,
): boolean {
  const overlapX =
    Math.abs(player.x - bus.x) < bus.halfWidth + playerHalfWidth;
  const overlapZ =
    Math.abs(player.z - bus.z) < bus.halfLength + playerHalfLength;
  return overlapX && overlapZ;
}

/** יוצר טקסטורה של סימון "נת״צ" צהוב חד וברור על האספלט */
export function createNatatzRoadDecalTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 132px "Heebo", "Rubik", "Arial", sans-serif';

  ctx.lineWidth = 10;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.28)';
  ctx.strokeText('נת"צ', canvas.width / 2, canvas.height / 2 + 6);

  ctx.fillStyle = '#facc15';
  ctx.fillText('נת"צ', canvas.width / 2, canvas.height / 2 + 4);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

interface ScrollingBusLaneData {
  marks: THREE.Object3D[];
  totalSpan: number;
  resetZ: number;
}

/**
 * יוצר סימוני נתיב תחבורה ציבורית (נת"צ) עם פסים צהובים ברורים משני הצדדים,
 * קווים מקווקווים לאורך שולי הנתיב וכיתובי "נת״צ" חוזרים הנעים עם הכביש.
 */
export function createBusLaneStrip(
  laneX: number,
  laneWidth = 2.65,
  length = 230,
): THREE.Group {
  const group = new THREE.Group();
  const centerZ = -82;
  const yellowMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // פס צהוב רציף בצד שמאל של הנת"צ (מפריד מ-3 הנתיבים הרגילים)
  const leftLine = new THREE.Mesh(
    new THREE.PlaneGeometry(0.18, length),
    yellowMat,
  );
  leftLine.rotation.x = -Math.PI / 2;
  leftLine.position.set(laneX - laneWidth / 2 - 0.04, 0.032, centerZ);
  leftLine.renderOrder = 1;
  group.add(leftLine);

  // פס צהוב רציף בצד ימין של הנת"צ
  const rightLine = new THREE.Mesh(
    new THREE.PlaneGeometry(0.18, length),
    yellowMat,
  );
  rightLine.rotation.x = -Math.PI / 2;
  rightLine.position.set(laneX + laneWidth / 2 + 0.04, 0.032, centerZ);
  rightLine.renderOrder = 1;
  group.add(rightLine);

  const scrollingMarks: THREE.Object3D[] = [];
  const resetZ = 24;
  const dashStep = 6;
  const dashCount = Math.ceil(length / dashStep);
  const totalSpan = dashCount * dashStep;
  const dashGeo = new THREE.PlaneGeometry(0.11, 2.4);

  // פסים צהובים מקווקווים פנימיים לאורך שולי הנתיב
  for (let i = 0; i < dashCount; i++) {
    const z = resetZ - i * dashStep;
    const row = new THREE.Group();
    row.position.set(0, 0, z);

    const dashL = new THREE.Mesh(dashGeo, yellowMat);
    dashL.rotation.x = -Math.PI / 2;
    dashL.position.set(laneX - laneWidth / 2 + 0.2, 0.033, 0);
    dashL.renderOrder = 1;
    row.add(dashL);

    const dashR = new THREE.Mesh(dashGeo, yellowMat);
    dashR.rotation.x = -Math.PI / 2;
    dashR.position.set(laneX + laneWidth / 2 - 0.2, 0.033, 0);
    dashR.renderOrder = 1;
    row.add(dashR);

    group.add(row);
    scrollingMarks.push(row);
  }

  // סימוני "נת״צ" צהובים חוזרים במרכז הנתיב
  const decalTex = createNatatzRoadDecalTexture();
  const decalMat = new THREE.MeshBasicMaterial({
    map: decalTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const decalGeo = new THREE.PlaneGeometry(laneWidth * 0.72, 1.7);
  const decalStep = 14;
  const decalCount = Math.ceil(totalSpan / decalStep);
  const decalTotalSpan = decalCount * decalStep;

  for (let i = 0; i < decalCount; i++) {
    const z = resetZ - i * decalStep - 2;
    const decal = new THREE.Mesh(decalGeo, decalMat);
    decal.rotation.x = -Math.PI / 2;
    decal.position.set(laneX, 0.035, z);
    decal.renderOrder = 2;
    group.add(decal);
    scrollingMarks.push(decal);
    decal.userData.busLaneSpan = decalTotalSpan;
  }

  group.userData.scrollingBusLane = {
    marks: scrollingMarks,
    totalSpan,
    resetZ,
  } satisfies ScrollingBusLaneData;

  return group;
}

/** מזיז את הפסים המקווקווים וכיתובי הנת"צ בהתאמה מלאה למהירות הכביש */
export function updateBusLaneStrip(
  strip: THREE.Group | undefined,
  speed: number,
  dt: number,
): void {
  if (!strip || speed <= 0) return;
  const data = strip.userData.scrollingBusLane as
    | ScrollingBusLaneData
    | undefined;
  if (!data) return;

  const dz = speed * dt;
  for (const mark of data.marks) {
    mark.position.z += dz;
    const span = (mark.userData.busLaneSpan as number | undefined) ?? data.totalSpan;
    if (mark.position.z > data.resetZ) {
      mark.position.z -= span;
    }
  }
}

export interface BusRoute {
  line: string;
  city: string;
}

/** קווי אוטובוס ישראליים אמיתיים המוצגים על שלט ה-LED של האוטובוס */
export const ISRAELI_BUS_ROUTES: readonly BusRoute[] = [
  { line: '480', city: 'ירושלים' },
  { line: '274', city: 'תל אביב' },
  { line: '910', city: 'חיפה' },
  { line: '370', city: 'באר שבע' },
  { line: '601', city: 'נתניה' },
  { line: '301', city: 'אשקלון' },
  { line: '249', city: 'פתח תקווה' },
  { line: '201', city: 'רחובות' },
  { line: '417', city: 'בית שמש' },
  { line: '826', city: 'נצרת' },
  { line: '111', city: 'מודיעין' },
  { line: '390', city: 'אילת' },
  { line: '501', city: 'רעננה' },
  { line: '312', city: 'אשדוד' },
  { line: '400', city: 'בני ברק' },
  { line: '172', city: 'חולון' },
  { line: '20', city: 'ראשון לציון' },
  { line: '532', city: 'הרצליה' },
  { line: '842', city: 'טבריה' },
  { line: '280', city: 'אלעד' },
];

let lastRouteIndex = -1;

/** בוחר קו ועיר אקראיים ומונע חזרה מיידית על אותו קו */
export function pickRandomBusRoute(): BusRoute {
  let idx = Math.floor(Math.random() * ISRAELI_BUS_ROUTES.length);
  if (idx === lastRouteIndex && ISRAELI_BUS_ROUTES.length > 1) {
    idx = (idx + 1 + Math.floor(Math.random() * (ISRAELI_BUS_ROUTES.length - 1))) % ISRAELI_BUS_ROUTES.length;
  }
  lastRouteIndex = idx;
  return ISRAELI_BUS_ROUTES[idx];
}

interface BusDestinationSignData {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
}

/** מצייר את מספר הקו ואת שם העיר על מטריצת ה-LED של האוטובוס */
function drawBusDestination(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  route: BusRoute,
): void {
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = '#111318';
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
  for (let y = 8; y < h; y += 12) {
    for (let x = 8; x < w; x += 12) {
      ctx.fillRect(x, y, 4, 4);
    }
  }

  const dividerX = 460;
  ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
  ctx.fillRect(dividerX, 16, 4, h - 32);

  // מספר הקו בצד ימין
  const lineCenterX = (dividerX + w - 10) / 2;
  ctx.save();
  ctx.direction = 'ltr';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 72px "Heebo", "Rubik", "Arial", sans-serif';
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 16;
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(route.line, lineCenterX, h / 2 + 4);
  ctx.shadowBlur = 5;
  ctx.fillStyle = '#fef08a';
  ctx.fillText(route.line, lineCenterX, h / 2 + 4);
  ctx.restore();

  // שם העיר בצד שמאל/מרכז עם התאמת גודל גופן לשמות ארוכים
  const cityMaxWidth = dividerX - 36;
  const cityCenterX = (14 + dividerX - 10) / 2;
  ctx.save();
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  let fontSize = 74;
  ctx.font = `900 ${fontSize}px "Heebo", "Rubik", "Arial", sans-serif`;
  while (fontSize > 42 && ctx.measureText(route.city).width > cityMaxWidth) {
    fontSize -= 4;
    ctx.font = `900 ${fontSize}px "Heebo", "Rubik", "Arial", sans-serif`;
  }
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(route.city, cityCenterX, h / 2 + 4);
  ctx.shadowBlur = 6;
  ctx.fillStyle = '#fef08a';
  ctx.fillText(route.city, cityCenterX, h / 2 + 4);
  ctx.restore();
}

function createBusDestinationSign(route: BusRoute): BusDestinationSignData {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  drawBusDestination(ctx, canvas, route);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return { canvas, ctx, texture };
}

/** מעדכן בזמן אמת את מספר הקו ושם העיר על שלט אוטובוס קיים */
export function updateBusDestinationSign(
  bus: THREE.Group,
  route: BusRoute = pickRandomBusRoute(),
): BusRoute {
  const data = bus.userData.destinationSign as
    | BusDestinationSignData
    | undefined;
  if (data) {
    drawBusDestination(data.ctx, data.canvas, route);
    data.texture.needsUpdate = true;
  }
  return route;
}

/** יוצר צל מגע רך מתחת לאוטובוס */
function createBusShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 18, 64, 64, 62);
  grad.addColorStop(0, 'rgba(5, 8, 15, 0.65)');
  grad.addColorStop(0.68, 'rgba(5, 8, 15, 0.35)');
  grad.addColorStop(1, 'rgba(5, 8, 15, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * יוצר מודל Low-Poly תלת־ממדי של אוטובוס ישראלי ירוק-לבן לפי גיליון המבטים:
 * קדימה, אחורה, למעלה (יחידת מיזוג + 4 פתחי אוורור בכל צד + פסי V לבנים),
 * צד ימין (2 דלתות מתקפלות + פס לבן אלכסוני), צד שמאל (רשת מנוע אחורית).
 * פונה ל-+Z (אל השחקן), מידות מותאמות לנתיב נת"צ (רוחב 2.36 × אורך 8.2 × גובה 3.12).
 */
export function createIsraeliBusMesh(): THREE.Group {
  const bus = new THREE.Group();

  const W = 2.36;
  const HW = W / 2; // 1.18
  const L = 8.08;
  const HL = L / 2; // 4.04

  const greenBodyMat = new THREE.MeshStandardMaterial({
    color: 0x42a47c,
    roughness: 0.48,
    metalness: 0.1,
    flatShading: true,
  });

  const greenDarkMat = new THREE.MeshStandardMaterial({
    color: 0x318463,
    roughness: 0.56,
    metalness: 0.12,
    flatShading: true,
  });

  const greenRoofMat = new THREE.MeshStandardMaterial({
    color: 0x4bb187,
    roughness: 0.46,
    metalness: 0.08,
    flatShading: true,
  });

  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xe7ecea,
    roughness: 0.44,
    metalness: 0.06,
    flatShading: true,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x1d2228,
    roughness: 0.72,
    metalness: 0.22,
    flatShading: true,
  });

  const charcoalMat = new THREE.MeshStandardMaterial({
    color: 0x2a3038,
    roughness: 0.78,
    metalness: 0.18,
    flatShading: true,
  });

  const seatMat = new THREE.MeshStandardMaterial({
    color: 0x434b56,
    roughness: 0.85,
    metalness: 0.06,
    flatShading: true,
  });

  const frontGlassMat = new THREE.MeshStandardMaterial({
    color: 0x263442,
    roughness: 0.16,
    metalness: 0.45,
    transparent: true,
    opacity: 0.52,
  });

  const sideGlassMat = new THREE.MeshStandardMaterial({
    color: 0x242e38,
    roughness: 0.22,
    metalness: 0.42,
    flatShading: true,
  });

  const destinationSign = createBusDestinationSign(pickRandomBusRoute());
  const ledMat = new THREE.MeshBasicMaterial({ map: destinationSign.texture });
  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfef3c7 });
  const indicatorMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
  const taillightRedMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const taillightOrangeMat = new THREE.MeshBasicMaterial({ color: 0xf97316 });
  const plateMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.35,
    metalness: 0.15,
  });
  const grillePanelMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5d1,
    roughness: 0.55,
    metalness: 0.2,
    flatShading: true,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1a1e24,
    roughness: 0.88,
    metalness: 0.06,
    flatShading: true,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x6b7280,
    roughness: 0.38,
    metalness: 0.52,
    flatShading: true,
  });

  // ------------------------------------------------------------------
  // 1. שלדה וחלק תחתון (ירקרק כהה + לבן)
  // ------------------------------------------------------------------
  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.06, 0.34, L - 0.12),
    darkTrimMat,
  );
  chassis.position.set(0, 0.5, 0);
  bus.add(chassis);

  // חצאית תחתונה ירוקה כהה
  const lowerSkirt = new THREE.Mesh(
    new THREE.BoxGeometry(W, 0.42, L - 0.06),
    greenDarkMat,
  );
  lowerSkirt.position.set(0, 0.64, 0);
  bus.add(lowerSkirt);

  // גוף מרכזי לבן (משתקף מקדימה, מאחורה ובשני הצדדים)
  const midWhiteBody = new THREE.Mesh(
    new THREE.BoxGeometry(W, 0.72, L - 0.02),
    whiteMat,
  );
  midWhiteBody.position.set(0, 1.15, 0);
  bus.add(midWhiteBody);

  // פס לבן אלכסוני דינמי בשני הצדדים (תואם במדויק לצד ימין ושמאל בהדמיה)
  for (const sx of [-HW - 0.005, HW + 0.005]) {
    const diagWhiteShape = new THREE.Shape();
    diagWhiteShape.moveTo(-3.95, 0.78);
    diagWhiteShape.lineTo(3.95, 0.78);
    diagWhiteShape.lineTo(3.95, 1.48);
    diagWhiteShape.lineTo(1.15, 1.38);
    diagWhiteShape.lineTo(-1.35, 1.48);
    diagWhiteShape.lineTo(-3.95, 1.44);
    diagWhiteShape.closePath();
    const diagGeo = new THREE.ShapeGeometry(diagWhiteShape);
    diagGeo.rotateY(sx < 0 ? -Math.PI / 2 : Math.PI / 2);
    const diagMesh = new THREE.Mesh(diagGeo, whiteMat);
    diagMesh.position.set(sx, 0, 0);
    bus.add(diagMesh);
  }

  // ליבת פנים כהה סגורה (מאחור לחלל הנהג)
  const interiorCore = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.24, 1.16, L - 1.05),
    charcoalMat,
  );
  interiorCore.position.set(0, 1.98, -0.45);
  bus.add(interiorCore);

  // ------------------------------------------------------------------
  // 2. גוף עליון, חגורת גג ירוקה ופסים לבנים (תואם למבט למעלה!)
  // ------------------------------------------------------------------
  const upperBand = new THREE.Mesh(
    new THREE.BoxGeometry(W, 0.96, L - 1.02),
    greenBodyMat,
  );
  upperBand.position.set(0, 1.96, -0.5);
  bus.add(upperBand);

  // עמודי A קדמיים ירוקים משני צידי השמשה
  for (const sx of [-HW + 0.08, HW - 0.08]) {
    const aPillar = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 1.18, 0.18),
      greenDarkMat,
    );
    aPillar.position.set(sx, 1.92, HL - 0.12);
    bus.add(aPillar);
  }

  // חגורת גג ירוקה עליונה מלאה עם שיפועים מצולעים Low-Poly
  const roofBase = new THREE.Mesh(
    new THREE.BoxGeometry(W, 0.34, L - 0.04),
    greenRoofMat,
  );
  roofBase.position.set(0, 2.66, 0);
  bus.add(roofBase);

  // כתר גג משופע (Low-Poly)
  const roofCrownShape = new THREE.Shape();
  roofCrownShape.moveTo(-HW, 0);
  roofCrownShape.lineTo(-HW + 0.18, 0.22);
  roofCrownShape.lineTo(0, 0.28);
  roofCrownShape.lineTo(HW - 0.18, 0.22);
  roofCrownShape.lineTo(HW, 0);
  roofCrownShape.closePath();
  const roofCrownGeo = new THREE.ExtrudeGeometry(roofCrownShape, {
    depth: L - 0.1,
    bevelEnabled: false,
  });
  roofCrownGeo.translate(0, 0, -(L - 0.1) / 2);
  const roofCrown = new THREE.Mesh(roofCrownGeo, greenRoofMat);
  roofCrown.position.set(0, 2.82, 0);
  bus.add(roofCrown);

  // שני פסי V/טרפז לבנים סימטריים באמצע הגג וגולשים אל דפנות הגג (תואם במדויק למבט למעלה, ימין ושמאל!)
  for (const side of [-1, 1]) {
    const topStripeShape = new THREE.Shape();
    topStripeShape.moveTo(-1.15, 0);
    topStripeShape.lineTo(1.15, 0);
    topStripeShape.lineTo(0.45, 0.62);
    topStripeShape.lineTo(-0.45, 0.62);
    topStripeShape.closePath();
    const topStripeGeo = new THREE.ExtrudeGeometry(topStripeShape, {
      depth: 0.035,
      bevelEnabled: false,
    });
    topStripeGeo.rotateX(Math.PI / 2);
    // side === -1 (שמאל -HW) -> מופנה פנימה לכיוון +X; side === +1 (ימין +HW) -> מופנה פנימה לכיוון -X
    topStripeGeo.rotateY(side === -1 ? Math.PI / 2 : -Math.PI / 2);
    const topStripe = new THREE.Mesh(topStripeGeo, whiteMat);
    topStripe.position.set(side * (HW - 0.02), 3.095, -0.05);
    topStripe.rotation.z = side === -1 ? 0.045 : -0.045;
    bus.add(topStripe);

    // פס לבן על דופן הגג משני הצדדים
    const sideRoofStripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.34, 2.3),
      whiteMat,
    );
    sideRoofStripe.position.set(side * (HW - 0.01), 2.66, -0.05);
    bus.add(sideRoofStripe);
  }

  // יחידת מזגן מרכזית בולטת על הגג עם 4 פתחי אוורור כהים בכל צד (תואם למבט למעלה!)
  const acBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 0.16, 2.15),
    greenRoofMat,
  );
  acBase.position.set(0, 3.12, -0.05);
  bus.add(acBase);

  const acTop = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 0.08, 1.82),
    greenBodyMat,
  );
  acTop.position.set(0, 3.22, -0.05);
  bus.add(acTop);

  // 4 פתחי אוורור כהים בכל צד של יחידת המזגן
  const louverGeo = new THREE.BoxGeometry(0.14, 0.05, 0.13);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const vent = new THREE.Mesh(louverGeo, darkTrimMat);
      vent.position.set(side * 0.44, 3.23, -0.68 + i * 0.22);
      bus.add(vent);
    }
  }

  // שני פתחי גג (Hatches) ירוקים קטנים מלפנים ומאחורי המזגן
  const hatchGeo = new THREE.BoxGeometry(0.58, 0.08, 0.56);
  for (const hz of [-2.02, 1.88]) {
    const hatch = new THREE.Mesh(hatchGeo, greenBodyMat);
    hatch.position.set(0, 3.09, hz);
    bus.add(hatch);
    const hatchInset = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.04, 0.4),
      greenRoofMat,
    );
    hatchInset.position.set(0, 3.14, hz);
    bus.add(hatchInset);
  }

  // ------------------------------------------------------------------
  // 3. חזית האוטובוס (+Z) — קדימה
  // ------------------------------------------------------------------
  // מצחייה ירוקה מעל השמשה הקדמית
  const frontHeader = new THREE.Mesh(
    new THREE.BoxGeometry(W, 0.52, 0.96),
    greenBodyMat,
  );
  frontHeader.position.set(0, 2.66, HL - 0.5);
  bus.add(frontHeader);

  // שלט LED כתום זוהר (מספר קו + יעד עיר)
  const signBezel = new THREE.Mesh(
    new THREE.BoxGeometry(1.94, 0.39, 0.14),
    darkTrimMat,
  );
  signBezel.position.set(0, 2.6, HL - 0.04);
  bus.add(signBezel);

  const signFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.82, 0.32),
    ledMat,
  );
  signFace.position.set(0, 2.6, HL + 0.04);
  bus.add(signFace);

  // תא נהג פנימי גלוי דרך השמשה הקדמית
  const dash = new THREE.Mesh(
    new THREE.BoxGeometry(W - 0.24, 0.26, 0.6),
    darkTrimMat,
  );
  dash.position.set(0, 1.44, HL - 0.42);
  bus.add(dash);

  const driverSeat = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.64, 0.22),
    seatMat,
  );
  driverSeat.position.set(0.56, 1.74, HL - 0.88);
  bus.add(driverSeat);

  const driverHeadrest = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.2, 0.14),
    seatMat,
  );
  driverHeadrest.position.set(0.56, 2.14, HL - 0.88);
  bus.add(driverHeadrest);

  const steeringWheel = new THREE.Mesh(
    new THREE.TorusGeometry(0.16, 0.028, 6, 12),
    darkTrimMat,
  );
  steeringWheel.position.set(0.56, 1.64, HL - 0.48);
  steeringWheel.rotation.x = Math.PI / 2.6;
  bus.add(steeringWheel);

  for (let row = 0; row < 3; row++) {
    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 0.58, 0.2),
      seatMat,
    );
    seat.position.set(-0.56, 1.74, HL - 1.38 - row * 0.68);
    bus.add(seat);
  }

  // שמשה קדמית גדולה וכהה-שקופה
  const windshield = new THREE.Mesh(
    new THREE.PlaneGeometry(W - 0.24, 1.04),
    frontGlassMat,
  );
  windshield.position.set(0, 1.9, HL - 0.01);
  bus.add(windshield);

  // מגבים (וישרים)
  for (const wx of [-0.42, 0.42]) {
    const wiper = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.038, 0.04),
      darkTrimMat,
    );
    wiper.position.set(wx, 1.44, HL + 0.03);
    wiper.rotation.z = wx < 0 ? 0.22 : -0.18;
    bus.add(wiper);
  }

  // פס ירוק מתחת לשמשה
  const noseGreenBand = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.01, 0.13, 0.1),
    greenBodyMat,
  );
  noseGreenBand.position.set(0, 1.32, HL - 0.02);
  bus.add(noseGreenBand);

  // פגוש קדמי כהה + לוחית רישוי
  const frontBumper = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.06, 0.34, 0.2),
    darkTrimMat,
  );
  frontBumper.position.set(0, 0.46, HL + 0.02);
  bus.add(frontBumper);

  const frontPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.15, 0.05),
    plateMat,
  );
  frontPlate.position.set(0, 0.47, HL + 0.12);
  bus.add(frontPlate);

  // פנסים קדמיים זוהרים + מאותתים כתומים
  for (const side of [-1, 1]) {
    const housing = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.23, 0.08),
      darkTrimMat,
    );
    housing.position.set(side * 0.82, 0.82, HL);
    bus.add(housing);

    const hl = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.15, 0.09),
      headlightMat,
    );
    hl.position.set(side * 0.72, 0.82, HL + 0.01);
    bus.add(hl);

    const turn = new THREE.Mesh(
      new THREE.BoxGeometry(0.16, 0.15, 0.09),
      indicatorMat,
    );
    turn.position.set(side * 0.98, 0.82, HL + 0.01);
    bus.add(turn);
  }

  // מראות צד בולטות
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.07, 0.08),
      darkTrimMat,
    );
    arm.position.set(side * (HW + 0.08), 2.26, HL - 0.16);
    bus.add(arm);

    const mirror = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 0.4, 0.2),
      darkTrimMat,
    );
    mirror.position.set(side * (HW + 0.19), 2.02, HL - 0.16);
    bus.add(mirror);
  }

  // ------------------------------------------------------------------
  // 4. חלק אחורי (-Z) — אחורה (תואם במדויק למבט אחורה!)
  // ------------------------------------------------------------------
  // גב אחורי לבן מלא
  const rearUpperWhite = new THREE.Mesh(
    new THREE.BoxGeometry(W, 1.48, 0.12),
    whiteMat,
  );
  rearUpperWhite.position.set(0, 1.84, -HL + 0.02);
  bus.add(rearUpperWhite);

  // חלון אחורי מתומן / קטום פינות במסגרת כהה
  const rearWinShape = new THREE.Shape();
  rearWinShape.moveTo(-0.88, 0.36);
  rearWinShape.lineTo(0.88, 0.36);
  rearWinShape.lineTo(0.88, -0.18);
  rearWinShape.lineTo(0.68, -0.38);
  rearWinShape.lineTo(-0.68, -0.38);
  rearWinShape.lineTo(-0.88, -0.18);
  rearWinShape.closePath();
  const rearWinFrameGeo = new THREE.ExtrudeGeometry(rearWinShape, {
    depth: 0.06,
    bevelEnabled: false,
  });
  rearWinFrameGeo.rotateY(Math.PI);
  const rearWinFrame = new THREE.Mesh(rearWinFrameGeo, darkTrimMat);
  rearWinFrame.position.set(0, 2.02, -HL - 0.01);
  bus.add(rearWinFrame);

  const rearWinGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.52, 0.56),
    sideGlassMat,
  );
  rearWinGlass.position.set(0, 1.98, -HL - 0.08);
  rearWinGlass.rotation.y = Math.PI;
  bus.add(rearWinGlass);

  // שתי נורות בלימה אדומות קטנות בחלק העליון של המסגרת האחורית
  for (const side of [-1, 1]) {
    const hiBrake = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.08, 0.05),
      taillightRedMat,
    );
    hiBrake.position.set(side * 0.72, 2.34, -HL - 0.07);
    bus.add(hiBrake);
  }

  // פנסים אחוריים אנכיים (כתום למעלה + אדום למטה)
  for (const side of [-1, 1]) {
    const tlOrange = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.14, 0.06),
      taillightOrangeMat,
    );
    tlOrange.position.set(side * 0.96, 0.92, -HL - 0.03);
    bus.add(tlOrange);

    const tlRed = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.16, 0.06),
      taillightRedMat,
    );
    tlRed.position.set(side * 0.96, 0.76, -HL - 0.03);
    bus.add(tlRed);
  }

  // פגוש אחורי כהה + לוחית רישוי
  const rearBumper = new THREE.Mesh(
    new THREE.BoxGeometry(W + 0.06, 0.34, 0.2),
    darkTrimMat,
  );
  rearBumper.position.set(0, 0.46, -HL - 0.02);
  bus.add(rearBumper);

  const rearPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.15, 0.05),
    plateMat,
  );
  rearPlate.position.set(0, 0.47, -HL - 0.12);
  bus.add(rearPlate);

  // ------------------------------------------------------------------
  // 5. צד ימין (-X במבט מלפנים, צד מדרכה — 2 דלתות מתקפלות!)
  // ------------------------------------------------------------------
  const rightSideWinBays: Array<[number, number]> = [
    [-2.75, 2.02], // מאחור
    [0.52, 2.2],   // באמצע-קדימה
  ];
  for (const [wz, wLen] of rightSideWinBays) {
    const win = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.88, wLen),
      sideGlassMat,
    );
    win.position.set(-HW, 1.98, wz);
    bus.add(win);

    // פס הפרדה אופקי דק (חלונות צד)
    const transom = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.05, wLen),
      darkTrimMat,
    );
    transom.position.set(-HW, 2.16, wz);
    bus.add(transom);
  }
  // עמודי חלונות אנכיים בצד ימין
  for (const mz of [-2.75, -0.1, 1.15]) {
    const mullion = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, 0.9, 0.08),
      darkTrimMat,
    );
    mullion.position.set(-HW, 1.98, mz);
    bus.add(mullion);
  }

  // 2 דלתות כניסה/יציאה כפולות ירוקות (אחת מקדימה, אחת במרכז)
  for (const dz of [-1.18, 2.68]) {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 1.94, 1.02),
      darkTrimMat,
    );
    frame.position.set(-HW, 1.38, dz);
    bus.add(frame);

    const doorPanel = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 1.82, 0.9),
      greenDarkMat,
    );
    doorPanel.position.set(-HW, 1.38, dz);
    bus.add(doorPanel);

    // שתי שמשות אנכיות לכל דלת מתקפלת
    for (const leafOff of [-0.21, 0.21]) {
      const leafGlass = new THREE.Mesh(
        new THREE.BoxGeometry(0.09, 1.1, 0.32),
        sideGlassMat,
      );
      leafGlass.position.set(-HW, 1.66, dz + leafOff);
      bus.add(leafGlass);
    }
  }

  // ------------------------------------------------------------------
  // 6. צד שמאל (+X במבט מלפנים, צד נהג — חלונות מלאים + רשת מנוע אחורית!)
  // ------------------------------------------------------------------
  const fullLeftWin = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.88, 7.1),
    sideGlassMat,
  );
  fullLeftWin.position.set(HW, 1.98, -0.15);
  bus.add(fullLeftWin);

  const leftTransom = new THREE.Mesh(
    new THREE.BoxGeometry(0.06, 0.05, 7.1),
    darkTrimMat,
  );
  leftTransom.position.set(HW, 2.16, -0.15);
  bus.add(leftTransom);

  for (const mz of [-2.55, -1.35, -0.15, 1.05, 2.25]) {
    const mullion = new THREE.Mesh(
      new THREE.BoxGeometry(0.065, 0.9, 0.08),
      darkTrimMat,
    );
    mullion.position.set(HW, 1.98, mz);
    bus.add(mullion);
  }

  // רשת אוורור מנוע אחורית בצד שמאל (מאחורי הגלגל האחורי, תואמת להדמיה!)
  const grilleBg = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 0.48, 0.82),
    grillePanelMat,
  );
  grilleBg.position.set(HW + 0.01, 0.72, -3.15);
  bus.add(grilleBg);

  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 0.032, 0.72),
      darkTrimMat,
    );
    slat.position.set(HW + 0.015, 0.56 + i * 0.065, -3.15);
    bus.add(slat);
  }

  // ------------------------------------------------------------------
  // 7. בתי גלגלים כהים ו-4 גלגלים יושבים מדויק על y = 0
  // ------------------------------------------------------------------
  const wheelGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.34, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.36, 8);
  rimGeo.rotateZ(Math.PI / 2);
  const hubGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.38, 6);
  hubGeo.rotateZ(Math.PI / 2);

  const wheelPivots: THREE.Group[] = [];
  for (const wx of [-HW + 0.08, HW - 0.08]) {
    for (const wz of [-2.05, 2.02]) {
      // בית גלגל כהה משופע
      const arch = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.62, 1.08),
        darkTrimMat,
      );
      arch.position.set(wx < 0 ? -HW + 0.03 : HW - 0.03, 0.58, wz);
      bus.add(arch);

      const pivot = new THREE.Group();
      pivot.position.set(wx, 0.45, wz);

      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      pivot.add(wheel);

      const rim = new THREE.Mesh(rimGeo, rimMat);
      pivot.add(rim);

      const hub = new THREE.Mesh(hubGeo, darkTrimMat);
      pivot.add(hub);

      bus.add(pivot);
      wheelPivots.push(pivot);
    }
  }
  bus.userData.wheels = wheelPivots;
  bus.userData.wheelRadius = 0.45;

  // צל מגע רך מתחת לאוטובוס
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.0, 9.0),
    new THREE.MeshBasicMaterial({
      map: createBusShadowTexture(),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.04;
  bus.add(shadow);

  bus.userData.destinationSign = destinationSign;
  return bus;
}
