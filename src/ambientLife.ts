import * as THREE from 'three';

export interface AmbientLifeOptions {
  /** מיקום X של המדרכה הימנית שעליה יושב חתול הרחוב */
  rightSidewalkX?: number;
  /** גובה משטח המדרכה (כדי שהחתול ישב בדיוק מעל המדרכה) */
  sidewalkY?: number;
  /** אורך קטע הכביש להופעת הדמויות באופק */
  roadLength?: number;
}

/** יוצר מודל Low-Poly חמוד של חתול רחוב ישראלי ג'ינג'י-לבן יושב על המדרכה */
export function createStreetCat(): THREE.Group {
  const cat = new THREE.Group();

  const gingerMat = new THREE.MeshStandardMaterial({
    color: 0xd98236,
    roughness: 0.72,
    metalness: 0.04,
    flatShading: true,
  });

  const gingerDarkMat = new THREE.MeshStandardMaterial({
    color: 0xb56422,
    roughness: 0.76,
    metalness: 0.04,
    flatShading: true,
  });

  const creamMat = new THREE.MeshStandardMaterial({
    color: 0xf4e8d4,
    roughness: 0.75,
    metalness: 0.02,
    flatShading: true,
  });

  const pinkMat = new THREE.MeshStandardMaterial({
    color: 0xe89ca2,
    roughness: 0.65,
    metalness: 0.02,
    flatShading: true,
  });

  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x1e242b,
    roughness: 0.25,
    metalness: 0.2,
  });

  const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  // גוף יושב (מצולע Low-Poly)
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.26, 0.48, 7),
    gingerMat,
  );
  body.position.set(0, 0.26, 0);
  cat.add(body);

  // חזה ובטן לבנים-קרם
  const chest = new THREE.Mesh(
    new THREE.SphereGeometry(0.17, 6, 5),
    creamMat,
  );
  chest.scale.set(0.9, 1.15, 0.65);
  chest.position.set(0, 0.3, 0.14);
  cat.add(chest);

  // פס גב ג'ינג'י כהה מעודן
  const backStripe = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.26, 0.08),
    gingerDarkMat,
  );
  backStripe.position.set(0, 0.3, -0.18);
  cat.add(backStripe);

  // ירכיים אחוריות מקופלות
  for (const sx of [-0.18, 0.18]) {
    const haunch = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 6, 5),
      gingerMat,
    );
    haunch.scale.set(0.85, 0.85, 1.1);
    haunch.position.set(sx, 0.14, -0.06);
    cat.add(haunch);
  }

  // רגליים קדמיות וכפות לבנות יושבות על y = 0
  for (const sx of [-0.09, 0.09]) {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.055, 0.05, 0.24, 6),
      creamMat,
    );
    leg.position.set(sx, 0.12, 0.16);
    cat.add(leg);

    const paw = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.05, 0.12),
      creamMat,
    );
    paw.position.set(sx, 0.025, 0.19);
    cat.add(paw);
  }

  // ראש עגול-מצולע פונה אל הכביש
  const head = new THREE.Group();
  head.position.set(0, 0.62, 0.08);
  cat.add(head);

  const skull = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.21, 0),
    gingerMat,
  );
  skull.scale.set(1.08, 0.94, 1.0);
  head.add(skull);

  // פנים תחתונות לבנות-קרם (לחיים וסנטר)
  const muzzle = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 6, 5),
    creamMat,
  );
  muzzle.scale.set(1.15, 0.72, 0.75);
  muzzle.position.set(0, -0.05, 0.13);
  head.add(muzzle);

  // אוזניים מחודדות עם פנים ורדרד
  for (const side of [-1, 1]) {
    const ear = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, 0.16, 4),
      gingerMat,
    );
    ear.position.set(side * 0.14, 0.18, 0.0);
    ear.rotation.z = side * -0.25;
    ear.rotation.y = Math.PI / 4;
    head.add(ear);

    const innerEar = new THREE.Mesh(
      new THREE.ConeGeometry(0.048, 0.1, 4),
      pinkMat,
    );
    innerEar.position.set(side * 0.135, 0.165, 0.04);
    innerEar.rotation.z = side * -0.25;
    innerEar.rotation.y = Math.PI / 4;
    head.add(innerEar);

    // עיניים כהות עם נקודת ברק קטנה
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.036, 6, 5), eyeMat);
    eye.position.set(side * 0.082, 0.03, 0.175);
    head.add(eye);

    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.013, 5, 4), glintMat);
    glint.position.set(side * 0.072, 0.045, 0.205);
    head.add(glint);
  }

  // אף ורוד קטן
  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.028, 0.032, 3),
    pinkMat,
  );
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, -0.02, 0.215);
  head.add(nose);

  // זנב מעוקל המונח ב-userData.tail כדי שינוע בעדינות בכל פריים
  const tailPivot = new THREE.Mesh(
    new THREE.CylinderGeometry(0.042, 0.055, 0.42, 6),
    gingerMat,
  );
  tailPivot.geometry.translate(0, 0.2, 0);
  tailPivot.position.set(0.16, 0.12, -0.2);
  tailPivot.rotation.set(-0.6, 0.2, -0.35);

  const tailTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.046, 5, 4),
    creamMat,
  );
  tailTip.position.set(0, 0.41, 0);
  tailPivot.add(tailTip);
  cat.add(tailPivot);

  cat.userData.tail = tailPivot;
  cat.scale.setScalar(1.22);

  return cat;
}

/** יוצר מודל Low-Poly של יונת רחוב אפורה עם קצות כנפיים כהים */
export function createPigeon(): THREE.Group {
  const pigeon = new THREE.Group();

  const bodyGreyMat = new THREE.MeshStandardMaterial({
    color: 0x8e9aa8,
    roughness: 0.72,
    metalness: 0.05,
    flatShading: true,
  });

  const wingLightMat = new THREE.MeshStandardMaterial({
    color: 0xaab4c0,
    roughness: 0.7,
    metalness: 0.04,
    flatShading: true,
  });

  const darkFeatherMat = new THREE.MeshStandardMaterial({
    color: 0x3b4450,
    roughness: 0.78,
    metalness: 0.06,
    flatShading: true,
  });

  const neckSheenMat = new THREE.MeshStandardMaterial({
    color: 0x5c7c76,
    roughness: 0.45,
    metalness: 0.28,
    flatShading: true,
  });

  const beakMat = new THREE.MeshStandardMaterial({
    color: 0x262b33,
    roughness: 0.6,
  });

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });

  // גוף מעוגל-מצולע מוטה קלות קדימה
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.22, 6, 5),
    bodyGreyMat,
  );
  body.scale.set(0.85, 0.78, 1.38);
  pigeon.add(body);

  // צוואר מבריק עדין וראש
  const neck = new THREE.Mesh(
    new THREE.CylinderGeometry(0.095, 0.125, 0.14, 6),
    neckSheenMat,
  );
  neck.position.set(0, 0.12, 0.22);
  neck.rotation.x = 0.28;
  pigeon.add(neck);

  const head = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.11, 0),
    bodyGreyMat,
  );
  head.position.set(0, 0.21, 0.29);
  pigeon.add(head);

  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.1, 4), beakMat);
  beak.rotation.x = Math.PI / 2;
  beak.position.set(0, 0.195, 0.41);
  pigeon.add(beak);

  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 4, 4), eyeMat);
    eye.position.set(side * 0.088, 0.225, 0.33);
    pigeon.add(eye);
  }

  // זנב פרוס עם פס כהה
  const tail = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.03, 0.28),
    darkFeatherMat,
  );
  tail.position.set(0, 0.01, -0.34);
  tail.rotation.x = -0.08;
  pigeon.add(tail);

  // כנפיים מתנפנפות על צירים (leftPivot / rightPivot)
  const leftPivot = new THREE.Group();
  leftPivot.position.set(-0.14, 0.06, 0.02);
  const leftInner = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.032, 0.24),
    wingLightMat,
  );
  leftInner.position.set(-0.21, 0, -0.02);
  const leftTip = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.026, 0.19),
    darkFeatherMat,
  );
  leftTip.position.set(-0.52, 0.01, -0.06);
  leftTip.rotation.y = 0.22;
  leftPivot.add(leftInner, leftTip);
  pigeon.add(leftPivot);

  const rightPivot = new THREE.Group();
  rightPivot.position.set(0.14, 0.06, 0.02);
  const rightInner = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.032, 0.24),
    wingLightMat,
  );
  rightInner.position.set(0.21, 0, -0.02);
  const rightTip = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.026, 0.19),
    darkFeatherMat,
  );
  rightTip.position.set(0.52, 0.01, -0.06);
  rightTip.rotation.y = -0.22;
  rightPivot.add(rightInner, rightTip);
  pigeon.add(rightPivot);

  pigeon.userData.leftPivot = leftPivot;
  pigeon.userData.rightPivot = rightPivot;
  pigeon.scale.setScalar(1.08);

  return pigeon;
}

type ActiveAmbientEvent = 'none' | 'cat' | 'pigeons';

export class AmbientLifeManager {
  public readonly group = new THREE.Group();
  private readonly cat: THREE.Group;
  private readonly flock = new THREE.Group();
  private readonly pigeons: { mesh: THREE.Group; phase: number; baseY: number }[] = [];
  private readonly rightSidewalkX: number;
  private readonly sidewalkY: number;
  private readonly roadLength: number;

  private elapsed = 0;
  private activeEvent: ActiveAmbientEvent = 'none';
  private nextEventCooldown = 14 + Math.random() * 14; // הופעה ראשונה אחרי 14-28 שנ'

  constructor(scene: THREE.Scene, options: AmbientLifeOptions = {}) {
    this.rightSidewalkX = options.rightSidewalkX ?? 8.2;
    this.sidewalkY = options.sidewalkY ?? 0.21;
    this.roadLength = options.roadLength ?? 120;

    // חתול רחוב על המדרכה הימנית (מתחיל מוסתר)
    this.cat = createStreetCat();
    this.cat.position.set(this.rightSidewalkX, this.sidewalkY, -this.roadLength);
    this.cat.rotation.y = -0.45;
    this.cat.visible = false;
    this.group.add(this.cat);

    // להקה של 8 יונים מעל אמצע הכביש (מתחילה מוסתרת)
    const offsets: [number, number, number][] = [
      [0, 4.6, 0],
      [-1.4, 4.9, -1.1],
      [1.3, 4.8, -0.9],
      [-2.5, 4.4, -2.2],
      [2.4, 4.5, -2.0],
      [-0.7, 5.2, -2.6],
      [0.9, 5.1, -2.8],
      [0.1, 4.3, -3.5],
    ];
    offsets.forEach(([ox, oy, oz], i) => {
      const p = createPigeon();
      p.position.set(ox, oy, oz);
      p.rotation.y = Math.PI * 0.08;
      this.flock.add(p);
      this.pigeons.push({ mesh: p, phase: i * 0.85, baseY: oy });
    });
    this.flock.position.set(0, 0, -this.roadLength);
    this.flock.visible = false;
    this.group.add(this.flock);

    scene.add(this.group);
  }

  private randomCooldown(): number {
    return 18 + Math.random() * 17; // הפסקה של 18-35 שניות בין אירוע לאירוע
  }

  /** עדכון בכל פריים (ללא בדיקת פסילה) */
  update(dt: number, roadSpeed: number): void {
    this.elapsed += dt;

    // אם אין אירוע פעיל — סופרים לאחור עד האירוע הבא
    if (this.activeEvent === 'none') {
      this.nextEventCooldown -= dt;
      if (this.nextEventCooldown <= 0) {
        if (Math.random() < 0.5) {
          this.activeEvent = 'cat';
          this.cat.position.z = -this.roadLength - 10;
          this.cat.visible = true;
          this.flock.visible = false;
        } else {
          this.activeEvent = 'pigeons';
          this.flock.position.set(0, 0, -this.roadLength - 15);
          this.flock.visible = true;
          this.cat.visible = false;
        }
      }
      return;
    }

    // רק החתול פעיל
    if (this.activeEvent === 'cat') {
      this.cat.position.z += roadSpeed * dt;
      const tail = this.cat.userData.tail as THREE.Mesh;
      tail.rotation.z = Math.sin(this.elapsed * 5.2) * 0.35;

      if (this.cat.position.z > 14) {
        this.cat.visible = false;
        this.activeEvent = 'none';
        this.nextEventCooldown = this.randomCooldown();
      }
      return;
    }

    // רק להקת היונים פעילה
    if (this.activeEvent === 'pigeons') {
      this.flock.position.z += roadSpeed * 0.82 * dt;
      this.flock.position.x = Math.sin(this.elapsed * 0.7) * 1.4;

      for (const p of this.pigeons) {
        const flap = Math.sin(this.elapsed * 11 + p.phase) * 0.75;
        p.mesh.userData.leftPivot.rotation.z = flap;
        p.mesh.userData.rightPivot.rotation.z = -flap;
        p.mesh.position.y = p.baseY + Math.sin(this.elapsed * 2.5 + p.phase) * 0.22;
      }

      if (this.flock.position.z > 18) {
        this.flock.visible = false;
        this.activeEvent = 'none';
        this.nextEventCooldown = this.randomCooldown();
      }
    }
  }

  reset(): void {
    this.activeEvent = 'none';
    this.cat.visible = false;
    this.flock.visible = false;
    this.nextEventCooldown = 14 + Math.random() * 14;
  }

  dispose(scene: THREE.Scene): void {
    scene.remove(this.group);
  }
}
