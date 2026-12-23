import * as THREE from 'three';
import { RUNNER_SKINS, SignTheme, SkinId } from './types';

function finalizeColorTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export interface ProceduralTextures {
  road: THREE.CanvasTexture;
  sunsetSky: THREE.CanvasTexture;
  sign: THREE.CanvasTexture;
  skinSigns: Record<SkinId, THREE.CanvasTexture>;
  secretSign: THREE.CanvasTexture;
  secretTorsoFront: THREE.CanvasTexture;
  secretTorsoBack: THREE.CanvasTexture;
  skinTorsoFront: Record<SkinId, THREE.CanvasTexture>;
  skinTorsoBack: Record<SkinId, THREE.CanvasTexture>;
  astroVisor: THREE.CanvasTexture;
  ninjaFaceFront: THREE.CanvasTexture;
  bibiFaceFront: THREE.CanvasTexture;
  barrierStripes: THREE.CanvasTexture;
  gantryStripes: THREE.CanvasTexture;
  highwaySigns: THREE.CanvasTexture[];
  coffeeCupFull: THREE.CanvasTexture;
  policeSide: THREE.CanvasTexture;
  playerFace: THREE.CanvasTexture;
  playerShockedFace: THREE.CanvasTexture;
  playerFaceFront: THREE.CanvasTexture;
  playerShockedFront: THREE.CanvasTexture;
  playerShirt: THREE.CanvasTexture;
  policeFace: THREE.CanvasTexture;
  policeFaceFront: THREE.CanvasTexture;
  policeUniform: THREE.CanvasTexture;
  policeVestFront: THREE.CanvasTexture;
  policeVestBack: THREE.CanvasTexture;
  wallFront: THREE.CanvasTexture;
  buildingLight: THREE.CanvasTexture;
  buildingWarm: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function buildSignCanvas(theme: SignTheme): HTMLCanvasElement {
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 320;
  const sctx = signCanvas.getContext('2d')!;

  sctx.fillStyle = theme.bg;
  sctx.fillRect(0, 0, 512, 320);

  if (theme.isBeach) {
    // Sunny blue sky + fluffy clouds + golden sun + curved sandy beach dune!
    const sky = sctx.createLinearGradient(0, 0, 0, 210);
    sky.addColorStop(0, '#0284c7');
    sky.addColorStop(0.55, '#38bdf8');
    sky.addColorStop(1, '#e0f2fe');
    sctx.fillStyle = sky;
    sctx.fillRect(0, 0, 512, 215);

    // Fluffy white clouds
    sctx.fillStyle = 'rgba(255,255,255,0.88)';
    for (const [cx, cy, rx, ry] of [
      [110, 82, 54, 22],
      [148, 76, 36, 18],
      [310, 62, 42, 16],
    ] as const) {
      sctx.beginPath();
      sctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      sctx.fill();
    }

    // Golden sun peeking top-right
    sctx.fillStyle = '#facc15';
    sctx.beginPath();
    sctx.arc(444, 62, 44, 0, Math.PI * 2);
    sctx.fill();
    sctx.fillStyle = '#fef08a';
    sctx.beginPath();
    sctx.arc(444, 62, 30, 0, Math.PI * 2);
    sctx.fill();

    // Warm golden curved sand dune at bottom
    const sand = sctx.createLinearGradient(0, 185, 0, 320);
    sand.addColorStop(0, '#fde68a');
    sand.addColorStop(0.45, '#e6b86a');
    sand.addColorStop(1, '#c48f47');
    sctx.fillStyle = sand;
    sctx.beginPath();
    sctx.moveTo(0, 205);
    sctx.quadraticCurveTo(155, 165, 310, 205);
    sctx.quadraticCurveTo(430, 232, 512, 198);
    sctx.lineTo(512, 320);
    sctx.lineTo(0, 320);
    sctx.closePath();
    sctx.fill();

    // Subtle wooden/amber trim frame
    sctx.strokeStyle = 'rgba(255,255,255,0.55)';
    sctx.lineWidth = 6;
    sctx.strokeRect(12, 12, 488, 296);
  } else if (theme.isMetallic) {
    // Glowing cosmic blue gradient for astronaut sign matching turnaround sheet 2
    const metal = sctx.createLinearGradient(0, 0, 512, 320);
    metal.addColorStop(0, '#0f2d6b');
    metal.addColorStop(0.45, '#0284c7');
    metal.addColorStop(0.85, '#38bdf8');
    metal.addColorStop(1, '#1e3a8a');
    sctx.fillStyle = metal;
    sctx.fillRect(0, 0, 512, 320);

    // Glossy diagonal light streaks
    sctx.fillStyle = 'rgba(224, 242, 254, 0.25)';
    sctx.beginPath();
    sctx.moveTo(58, 0);
    sctx.lineTo(188, 0);
    sctx.lineTo(82, 320);
    sctx.lineTo(0, 320);
    sctx.closePath();
    sctx.fill();

    // Crisp double cyan-glow border
    sctx.strokeStyle = '#bae6fd';
    sctx.lineWidth = 14;
    sctx.strokeRect(16, 16, 480, 288);
    sctx.strokeStyle = '#38bdf8';
    sctx.lineWidth = 5;
    sctx.strokeRect(36, 36, 440, 248);
  } else if (!theme.noBorder) {
    // Crisp clean double-bordered sign matching turnaround sheets
    sctx.strokeStyle = theme.border;
    sctx.lineWidth = 18;
    sctx.strokeRect(18, 18, 476, 284);
    sctx.lineWidth = 6;
    sctx.strokeRect(42, 42, 428, 236);
  }

  sctx.direction = 'rtl';
  sctx.textAlign = 'center';
  sctx.textBaseline = 'middle';
  sctx.fillStyle = theme.text;
  sctx.font = 'bold 122px "Rubik", "Heebo", "Arial", sans-serif';
  if (theme.isMetallic) {
    sctx.shadowColor = 'rgba(224, 242, 254, 0.72)';
    sctx.shadowBlur = 14;
  } else if (theme.isBeach) {
    sctx.shadowColor = 'rgba(255, 255, 255, 0.48)';
    sctx.shadowBlur = 6;
  }
  sctx.fillText('רק ביבי', 256, 166);
  sctx.shadowBlur = 0;

  return signCanvas;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  const created: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    created.push(t);
    return t;
  };

  // 1. Multi-lane Israeli Highway Asphalt Texture (rich dusk sunset tone)
  const roadCanvas = document.createElement('canvas');
  roadCanvas.width = 512;
  roadCanvas.height = 512;
  const rctx = roadCanvas.getContext('2d')!;
  rctx.fillStyle = '#2d323e';
  rctx.fillRect(0, 0, 512, 512);

  // Subtle shoulder concrete bands
  rctx.fillStyle = '#404654';
  rctx.fillRect(0, 0, 34, 512);
  rctx.fillRect(478, 0, 34, 512);

  // Fine asphalt speckle grain
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const shade = 36 + Math.floor(Math.random() * 28);
    rctx.fillStyle = `rgb(${shade},${shade + 3},${shade + 9})`;
    rctx.fillRect(x, y, 2, 2);
  }

  // Subtle darker tire-track shading in each of the 4 lanes (3 regular + 1 rightmost נת"צ)
  const laneCenters = [94, 202, 310, 418];
  rctx.fillStyle = 'rgba(14, 17, 25, 0.28)';
  for (const cx of laneCenters) {
    rctx.fillRect(cx - 26, 0, 14, 512);
    rctx.fillRect(cx + 12, 0, 14, 512);
  }

  // Subtle warm sunset reflection streak down center highway
  const roadGlow = rctx.createLinearGradient(148, 0, 364, 0);
  roadGlow.addColorStop(0, 'rgba(255, 190, 110, 0)');
  roadGlow.addColorStop(0.5, 'rgba(255, 190, 110, 0.08)');
  roadGlow.addColorStop(1, 'rgba(255, 190, 110, 0)');
  rctx.fillStyle = roadGlow;
  rctx.fillRect(148, 0, 216, 512);

  // Israeli Highway Yellow Solid Shoulder Lines
  rctx.fillStyle = '#facc15';
  rctx.fillRect(34, 0, 12, 512);
  rctx.fillRect(466, 0, 12, 512);

  // Crisp White Dashed Lane Dividers separating the 3 regular lanes (0|1 at 148, 1|2 at 256)
  // Lane 2|3 boundary at 364 is strictly bright yellow from createBusLaneStrip!
  rctx.fillStyle = '#f1f5f9';
  const dividers = [148, 256];
  for (const dx of dividers) {
    for (let y = 24; y < 512; y += 128) {
      rctx.fillRect(dx - 5, y, 10, 72);
    }
  }

  const road = track(finalizeColorTexture(roadCanvas, maxAnisotropy, 1, 10));

  // 1b. Rich Twilight-to-Golden-Sunset Sky Backdrop Texture
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 512;
  skyCanvas.height = 512;
  const sk = skyCanvas.getContext('2d')!;
  const skyGrad = sk.createLinearGradient(0, 0, 0, 512);
  skyGrad.addColorStop(0.0, '#141d3c');
  skyGrad.addColorStop(0.22, '#2d325e');
  skyGrad.addColorStop(0.42, '#694976');
  skyGrad.addColorStop(0.58, '#c06a6c');
  skyGrad.addColorStop(0.72, '#f09356');
  skyGrad.addColorStop(0.84, '#fcd074');
  skyGrad.addColorStop(0.95, '#ffefc0');
  skyGrad.addColorStop(1.0, '#f5c07d');
  sk.fillStyle = skyGrad;
  sk.fillRect(0, 0, 512, 512);

  // Warm radiant sun halo right above the highway vanishing point
  const sunGlow = sk.createRadialGradient(256, 398, 12, 256, 398, 195);
  sunGlow.addColorStop(0.0, 'rgba(255, 252, 230, 0.96)');
  sunGlow.addColorStop(0.22, 'rgba(255, 224, 130, 0.72)');
  sunGlow.addColorStop(0.55, 'rgba(249, 148, 84, 0.30)');
  sunGlow.addColorStop(1.0, 'rgba(249, 148, 84, 0)');
  sk.fillStyle = sunGlow;
  sk.fillRect(0, 170, 512, 342);

  // Stylized layered sunset clouds (soft mauve/peach wisps)
  const drawCloud = (cx: number, cy: number, rx: number, ry: number, color: string) => {
    sk.fillStyle = color;
    sk.beginPath();
    sk.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    sk.fill();
    sk.beginPath();
    sk.ellipse(cx - rx * 0.48, cy + ry * 0.25, rx * 0.62, ry * 0.65, 0, 0, Math.PI * 2);
    sk.fill();
    sk.beginPath();
    sk.ellipse(cx + rx * 0.52, cy + ry * 0.2, rx * 0.56, ry * 0.6, 0, 0, Math.PI * 2);
    sk.fill();
  };
  drawCloud(105, 198, 72, 18, 'rgba(130, 82, 118, 0.48)');
  drawCloud(412, 214, 86, 20, 'rgba(155, 92, 120, 0.44)');
  drawCloud(180, 268, 66, 14, 'rgba(244, 146, 108, 0.42)');
  drawCloud(365, 290, 78, 15, 'rgba(250, 162, 106, 0.42)');
  drawCloud(82, 315, 58, 12, 'rgba(255, 196, 124, 0.42)');
  drawCloud(438, 326, 64, 11, 'rgba(255, 198, 126, 0.38)');
  const sunsetSky = track(finalizeColorTexture(skyCanvas, maxAnisotropy));

  // 2. Protest Sign Texture ("רק ביבי") - bold, crisp, unmistakable cardboard sign!
  const signCanvas = document.createElement('canvas');
  signCanvas.width = 512;
  signCanvas.height = 320;
  const sctx = signCanvas.getContext('2d')!;

  // White/cream sturdy poster board with subtle cardboard edge warmth
  sctx.fillStyle = '#f4ead5';
  sctx.fillRect(0, 0, 512, 320);

  // Slight corrugated paper grain lines
  sctx.strokeStyle = 'rgba(180, 155, 118, 0.18)';
  sctx.lineWidth = 2;
  for (let y = 6; y < 320; y += 8) {
    sctx.beginPath();
    sctx.moveTo(0, y);
    sctx.lineTo(512, y);
    sctx.stroke();
  }

  // Crisp white inner placard with blue stripes (Israeli civic aesthetic)
  sctx.fillStyle = '#ffffff';
  sctx.fillRect(14, 14, 484, 292);
  sctx.fillStyle = '#0d47a1';
  sctx.fillRect(14, 26, 484, 28);
  sctx.fillRect(14, 266, 484, 28);

  // Thin crisp frame border
  sctx.strokeStyle = '#1e3a8a';
  sctx.lineWidth = 6;
  sctx.strokeRect(14, 14, 484, 292);

  // Bold Hebrew text: "רק ביבי"
  sctx.direction = 'rtl';
  sctx.textAlign = 'center';
  sctx.textBaseline = 'middle';
  sctx.fillStyle = '#0b2f78';
  sctx.font = '900 132px "Rubik", "Heebo", "Arial", sans-serif';
  sctx.fillText('רק ביבי', 256, 166);

  // Subtle marker sheen line / tape strips on corners
  sctx.fillStyle = 'rgba(255, 240, 190, 0.72)';
  sctx.save();
  sctx.translate(38, 30);
  sctx.rotate(-0.4);
  sctx.fillRect(-26, -9, 52, 18);
  sctx.restore();
  sctx.save();
  sctx.translate(474, 30);
  sctx.rotate(0.4);
  sctx.fillRect(-26, -9, 52, 18);
  sctx.restore();

  const sign = track(finalizeColorTexture(signCanvas, maxAnisotropy));

  // 3. Orange & White Road Barrier Stripes
  const bCanvas = document.createElement('canvas');
  bCanvas.width = 256;
  bCanvas.height = 128;
  const bctx = bCanvas.getContext('2d')!;
  bctx.fillStyle = '#f8fafc';
  bctx.fillRect(0, 0, 256, 128);
  bctx.fillStyle = '#ea580c';
  for (let x = -128; x < 384; x += 64) {
    bctx.beginPath();
    bctx.moveTo(x, 0);
    bctx.lineTo(x + 32, 0);
    bctx.lineTo(x + 96, 128);
    bctx.lineTo(x + 64, 128);
    bctx.closePath();
    bctx.fill();
  }
  const barrierStripes = track(finalizeColorTexture(bCanvas, maxAnisotropy));

  // 4. Yellow & Black Overhead Gantry Warning Stripes
  const gCanvas = document.createElement('canvas');
  gCanvas.width = 512;
  gCanvas.height = 128;
  const gctx = gCanvas.getContext('2d')!;
  gctx.fillStyle = '#facc15';
  gctx.fillRect(0, 0, 512, 128);
  gctx.fillStyle = '#18181b';
  for (let x = -128; x < 640; x += 64) {
    gctx.beginPath();
    gctx.moveTo(x, 0);
    gctx.lineTo(x + 30, 0);
    gctx.lineTo(x + 94, 128);
    gctx.lineTo(x + 64, 128);
    gctx.closePath();
    gctx.fill();
  }
  gctx.fillStyle = '#18181b';
  gctx.fillRect(108, 22, 296, 84);
  gctx.fillStyle = '#facc15';
  gctx.direction = 'rtl';
  gctx.textAlign = 'center';
  gctx.textBaseline = 'middle';
  gctx.font = '900 44px "Rubik", "Heebo", sans-serif';
  gctx.fillText('עבודות בכביש', 256, 66);
  const gantryStripes = track(finalizeColorTexture(gCanvas, maxAnisotropy));

  // 5. Overhead Green Israeli Highway Gantry Signs
  const makeHighwaySign = (topText: string, subText: string, arrow: string) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 192;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, 512, 192);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, 492, 172);
    ctx.fillStyle = '#ffffff';
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '800 58px "Rubik", "Heebo", sans-serif';
    ctx.fillText(topText, 275, 76);
    ctx.font = '600 32px "Heebo", sans-serif';
    ctx.fillStyle = '#dbeafe';
    ctx.fillText(subText, 275, 134);
    ctx.font = '900 68px sans-serif';
    ctx.fillStyle = '#fde047';
    ctx.fillText(arrow, 82, 96);
    return track(finalizeColorTexture(c, maxAnisotropy));
  };

  const highwaySigns = [
    makeHighwaySign('תל אביב', 'איילון צפון · 20', '↑'),
    makeHighwaySign('ירושלים', 'כביש 1 · יציאה', '↗'),
    makeHighwaySign('עזריאלי', 'השלום · 500 מ׳', '↑'),
  ];

  // 6. Combined Coffee Cup + Sleeve Texture (1 draw call per cup!)
  const cCanvas = document.createElement('canvas');
  cCanvas.width = 256;
  cCanvas.height = 192;
  const cctx = cCanvas.getContext('2d')!;
  cctx.fillStyle = '#fefce8';
  cctx.fillRect(0, 0, 256, 192);
  // Kraft cardboard sleeve band in the center
  cctx.fillStyle = '#b47b44';
  cctx.fillRect(0, 48, 256, 96);
  cctx.fillStyle = '#925e2e';
  for (let x = 0; x < 256; x += 16) {
    cctx.fillRect(x, 48, 4, 96);
  }
  cctx.fillStyle = '#3b2314';
  cctx.beginPath();
  cctx.arc(128, 96, 34, 0, Math.PI * 2);
  cctx.fill();
  cctx.fillStyle = '#fef3c7';
  cctx.direction = 'rtl';
  cctx.textAlign = 'center';
  cctx.textBaseline = 'middle';
  cctx.font = '800 30px "Rubik", "Heebo", sans-serif';
  cctx.fillText('קפה', 128, 97);
  const coffeeCupFull = track(finalizeColorTexture(cCanvas, maxAnisotropy));

  // 6b. High-Detail Stylized Player Face Texture (wraps smoothly around head, face centered at u = 0.5)
  const pfCanvas = document.createElement('canvas');
  pfCanvas.width = 512;
  pfCanvas.height = 256;
  const pf = pfCanvas.getContext('2d')!;
  // Soft vertical skin tone gradient for rounded 3D warmth
  const pSkinGrad = pf.createLinearGradient(0, 0, 0, 256);
  pSkinGrad.addColorStop(0, '#eab287');
  pSkinGrad.addColorStop(0.35, '#f6ca9f');
  pSkinGrad.addColorStop(0.78, '#efc094');
  pSkinGrad.addColorStop(1, '#d99e72');
  pf.fillStyle = pSkinGrad;
  pf.fillRect(0, 0, 512, 256);

  // Subtle soft cheek blush matching turnaround sheet
  const cheekL = pf.createRadialGradient(206, 146, 3, 206, 146, 22);
  cheekL.addColorStop(0, 'rgba(232, 118, 108, 0.18)');
  cheekL.addColorStop(1, 'rgba(232, 118, 108, 0)');
  pf.fillStyle = cheekL;
  pf.fillRect(178, 118, 56, 56);
  const cheekR = pf.createRadialGradient(306, 146, 3, 306, 146, 22);
  cheekR.addColorStop(0, 'rgba(232, 118, 108, 0.18)');
  cheekR.addColorStop(1, 'rgba(232, 118, 108, 0)');
  pf.fillStyle = cheekR;
  pf.fillRect(278, 118, 56, 56);

  // Soft dark-brown hair wrapping back/sides/nape with strand highlights
  pf.fillStyle = '#241710';
  pf.fillRect(0, 0, 512, 66);
  pf.beginPath();
  pf.moveTo(0, 62);
  pf.lineTo(148, 62);
  pf.lineTo(142, 134);
  pf.quadraticCurveTo(108, 178, 0, 184);
  pf.closePath();
  pf.fill();
  pf.beginPath();
  pf.moveTo(512, 62);
  pf.lineTo(364, 62);
  pf.lineTo(370, 134);
  pf.quadraticCurveTo(404, 178, 512, 184);
  pf.closePath();
  pf.fill();
  // Subtle hair strand sheen at back
  pf.strokeStyle = 'rgba(110, 74, 48, 0.35)';
  pf.lineWidth = 4;
  for (let hx = 12; hx < 130; hx += 18) {
    pf.beginPath();
    pf.moveTo(hx, 64);
    pf.quadraticCurveTo(hx + 6, 118, hx - 4, 168);
    pf.stroke();
    pf.beginPath();
    pf.moveTo(512 - hx, 64);
    pf.quadraticCurveTo(506 - hx, 118, 516 - hx, 168);
    pf.stroke();
  }
  // Tapered sideburns framing ears
  pf.fillStyle = '#2c1d14';
  pf.beginPath();
  pf.moveTo(154, 66);
  pf.lineTo(170, 66);
  pf.lineTo(168, 134);
  pf.lineTo(157, 128);
  pf.closePath();
  pf.fill();
  pf.beginPath();
  pf.moveTo(358, 66);
  pf.lineTo(342, 66);
  pf.lineTo(344, 134);
  pf.lineTo(355, 128);
  pf.closePath();
  pf.fill();

  // Clean-shaven cheerful chin matching turnaround sheet

  // Expressive sculpted eyebrows
  pf.strokeStyle = '#261811';
  pf.lineWidth = 8;
  pf.lineCap = 'round';
  pf.beginPath();
  pf.moveTo(202, 95);
  pf.quadraticCurveTo(224, 82, 245, 91);
  pf.moveTo(267, 91);
  pf.quadraticCurveTo(288, 82, 310, 95);
  pf.stroke();

  // High-detail glossy cartoon eyes with iris gradient & double catchlights
  for (const ex of [224, 288]) {
    // Soft upper eyelid crease shadow
    pf.strokeStyle = 'rgba(138, 84, 52, 0.45)';
    pf.lineWidth = 3;
    pf.beginPath();
    pf.arc(ex, 114, 18, Math.PI * 1.15, Math.PI * 1.85);
    pf.stroke();

    // Sclera
    pf.fillStyle = '#ffffff';
    pf.beginPath();
    pf.ellipse(ex, 118, 15.5, 16, 0, 0, Math.PI * 2);
    pf.fill();

    // Subtle top shadow inside eyeball
    pf.fillStyle = 'rgba(15, 23, 42, 0.08)';
    pf.beginPath();
    pf.ellipse(ex, 108, 14, 6, 0, 0, Math.PI * 2);
    pf.fill();

    // Warm hazel-brown iris gradient
    const iris = pf.createRadialGradient(ex, 119, 1, ex, 119, 9.5);
    iris.addColorStop(0, '#6d4423');
    iris.addColorStop(0.65, '#472a14');
    iris.addColorStop(1, '#1e1209');
    pf.fillStyle = iris;
    pf.beginPath();
    pf.arc(ex, 119, 9.2, 0, Math.PI * 2);
    pf.fill();

    // Crisp pupil
    pf.fillStyle = '#09090b';
    pf.beginPath();
    pf.arc(ex, 119, 4.8, 0, Math.PI * 2);
    pf.fill();

    // Upper lash line
    pf.strokeStyle = '#18100b';
    pf.lineWidth = 4;
    pf.beginPath();
    pf.ellipse(ex, 117, 16, 15.5, 0, Math.PI * 1.1, Math.PI * 1.9);
    pf.stroke();

    // Double glossy catchlights
    pf.fillStyle = '#ffffff';
    pf.beginPath();
    pf.arc(ex - 4, 114, 3.6, 0, Math.PI * 2);
    pf.arc(ex + 3.8, 123, 1.8, 0, Math.PI * 2);
    pf.fill();
  }

  // Snapshot base eyes/cheeks before drawing smile to build worried/shocked arrest expression
  const psfCanvas = document.createElement('canvas');
  psfCanvas.width = pfCanvas.width;
  psfCanvas.height = pfCanvas.height;
  const psf = psfCanvas.getContext('2d')!;
  psf.drawImage(pfCanvas, 0, 0);

  // Soft worried raised inner eyebrows over the existing eyes on psf
  psf.fillStyle = '#f4c49a';
  psf.fillRect(190, 74, 132, 27);
  psf.strokeStyle = '#261811';
  psf.lineWidth = 8;
  psf.lineCap = 'round';
  psf.beginPath();
  psf.moveTo(202, 95);
  psf.quadraticCurveTo(222, 90, 244, 79);
  psf.moveTo(268, 79);
  psf.quadraticCurveTo(290, 90, 310, 95);
  psf.stroke();

  // Worried open "D" shocked mouth with bright upper teeth & dark interior
  psf.fillStyle = '#5c1414';
  psf.beginPath();
  psf.roundRect(234, 152, 44, 24, [14, 14, 8, 8]);
  psf.fill();
  psf.fillStyle = '#ffffff';
  psf.beginPath();
  psf.rect(240, 154, 32, 6);
  psf.fill();
  psf.fillStyle = '#ef4444';
  psf.beginPath();
  psf.ellipse(256, 171, 10, 4.5, 0, 0, Math.PI * 2);
  psf.fill();
  psf.strokeStyle = '#8b422a';
  psf.lineWidth = 2.6;
  psf.beginPath();
  psf.roundRect(234, 152, 44, 24, [14, 14, 8, 8]);
  psf.stroke();
  const playerShockedFace = track(finalizeColorTexture(psfCanvas, maxAnisotropy));

  // Energetic broad smile with bright teeth & lip line
  pf.fillStyle = '#7f1d1d';
  pf.beginPath();
  pf.arc(256, 154, 24, 0.12, Math.PI - 0.12);
  pf.closePath();
  pf.fill();
  // Tongue hint
  pf.fillStyle = '#ef4444';
  pf.beginPath();
  pf.ellipse(256, 170, 11, 6, 0, 0, Math.PI * 2);
  pf.fill();
  // Crisp white upper teeth
  pf.fillStyle = '#ffffff';
  pf.beginPath();
  pf.rect(236, 155, 40, 8.5);
  pf.fill();
  // Outer smile rim
  pf.strokeStyle = '#8b422a';
  pf.lineWidth = 2.6;
  pf.beginPath();
  pf.arc(256, 154, 24, 0.12, Math.PI - 0.12);
  pf.stroke();
  const playerFace = track(finalizeColorTexture(pfCanvas, maxAnisotropy));

  // 6b2. Crisp Blocky Player Shirt Texture (#1d4ed8 blue with bold horizontal white stripe)
  const psCanvas = document.createElement('canvas');
  psCanvas.width = 512;
  psCanvas.height = 256;
  const ps = psCanvas.getContext('2d')!;
  ps.fillStyle = '#1d4ed8';
  ps.fillRect(0, 0, 512, 256);
  // Crisp horizontal white chest stripe matching turnaround sheet
  ps.fillStyle = '#e0eeff';
  ps.fillRect(0, 88, 512, 6);
  ps.fillRect(0, 152, 512, 6);
  ps.fillStyle = '#ffffff';
  ps.fillRect(0, 94, 512, 58);
  // Clean darker hem & neckline trim
  ps.fillStyle = '#172554';
  ps.fillRect(0, 0, 512, 16);
  ps.fillRect(0, 240, 512, 16);
  const playerShirt = track(finalizeColorTexture(psCanvas, maxAnisotropy));

  // 6b3. Transparent vinyl-toy face decals matching the exact cute stylized faces in turnaround sheets 1 & 2!
  const makePlayerFrontFace = (shocked: boolean) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.clearRect(0, 0, 256, 256);

    // Subtle soft warm cheek blush
    for (const cx of [48, 208]) {
      const ch = ctx.createRadialGradient(cx, 152, 4, cx, 152, 34);
      ch.addColorStop(0, 'rgba(224, 98, 88, 0.32)');
      ch.addColorStop(1, 'rgba(224, 98, 88, 0)');
      ctx.fillStyle = ch;
      ctx.fillRect(cx - 38, 114, 76, 76);
    }

    // Thick expressive dark-brown eyebrows matching turnaround sheets
    ctx.strokeStyle = '#331d12';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (shocked) {
      ctx.moveTo(48, 82);
      ctx.quadraticCurveTo(76, 70, 102, 58);
      ctx.moveTo(208, 82);
      ctx.quadraticCurveTo(180, 70, 154, 58);
    } else {
      ctx.moveTo(48, 76);
      ctx.quadraticCurveTo(76, 58, 102, 72);
      ctx.moveTo(154, 72);
      ctx.quadraticCurveTo(180, 58, 208, 76);
    }
    ctx.stroke();

    // Bold cute dark oval eyes (Pixar/vinyl-toy style from turnaround sheets — NO tiny googly white dots!)
    for (const ex of [76, 180]) {
      if (shocked) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ex, 114, 24, 27, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1f120b';
        ctx.beginPath();
        ctx.ellipse(ex, 116, 13, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 4, 108, 5.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#1b110c';
        ctx.beginPath();
        ctx.ellipse(ex, 114, 17, 25, 0, 0, Math.PI * 2);
        ctx.fill();
        // Glossy specular eye catchlights
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 5, 104, 5.5, 0, Math.PI * 2);
        ctx.arc(ex + 4, 121, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (shocked) {
      // Shocked open "O/D" mouth
      ctx.fillStyle = '#5c1414';
      ctx.beginPath();
      ctx.roundRect(96, 174, 64, 44, [20, 20, 18, 18]);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(108, 178, 40, 10);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.ellipse(128, 206, 16, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Wide joyful cartoon open smile matching turnaround sheets 1 & 2
      ctx.fillStyle = '#6d1c1c';
      ctx.beginPath();
      ctx.arc(128, 168, 40, 0.14, Math.PI - 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f2555a';
      ctx.beginPath();
      ctx.ellipse(128, 198, 20, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(96, 172, 64, 10);
    }
    return track(finalizeColorTexture(c, maxAnisotropy));
  };
  const playerFaceFront = makePlayerFrontFace(false);
  const playerShockedFront = makePlayerFrontFace(true);

  // 6c2. Razor-sharp Flat Front Face Decal for Blocky Low-Poly Police Officer
  const pf2 = document.createElement('canvas');
  pf2.width = 256;
  pf2.height = 256;
  const octx = pf2.getContext('2d')!;
  octx.fillStyle = '#eeb98c';
  octx.fillRect(0, 0, 256, 256);

  // Comical thick angry dark-brown slanted eyebrows
  octx.strokeStyle = '#24150d';
  octx.lineWidth = 18;
  octx.lineCap = 'round';
  octx.beginPath();
  octx.moveTo(42, 66);
  octx.lineTo(114, 92);
  octx.moveTo(214, 66);
  octx.lineTo(142, 92);
  octx.stroke();

  // Intense focused eyes framed tightly under angry brows
  for (const ex of [82, 174]) {
    octx.fillStyle = '#ffffff';
    octx.beginPath();
    octx.ellipse(ex, 114, 21, 18, 0, 0, Math.PI * 2);
    octx.fill();
    octx.fillStyle = '#18100a';
    octx.beginPath();
    octx.arc(ex, 115, 12, 0, Math.PI * 2);
    octx.fill();
    octx.fillStyle = '#ffffff';
    octx.beginPath();
    octx.arc(ex - 4, 110, 4, 0, Math.PI * 2);
    octx.fill();
  }

  // Thick sculpted brown mustache matching turnaround sheet
  octx.fillStyle = '#331e12';
  octx.beginPath();
  octx.ellipse(104, 172, 38, 18, -0.18, 0, Math.PI * 2);
  octx.ellipse(152, 172, 38, 18, 0.18, 0, Math.PI * 2);
  octx.fill();
  octx.fillRect(88, 162, 80, 18);

  // Stern frown line under mustache
  octx.strokeStyle = '#5a2614';
  octx.lineWidth = 7;
  octx.lineCap = 'round';
  octx.beginPath();
  octx.moveTo(100, 208);
  octx.quadraticCurveTo(128, 198, 156, 208);
  octx.stroke();
  const policeFaceFront = track(finalizeColorTexture(pf2, maxAnisotropy));

  // 6d2. Razor-sharp Tactical Vest Front & Back Panels ("משטרה" on yellow stripe!)
  const vfCanvas = document.createElement('canvas');
  vfCanvas.width = 256;
  vfCanvas.height = 256;
  const vf = vfCanvas.getContext('2d')!;
  vf.fillStyle = '#0f172a';
  vf.fillRect(0, 0, 256, 256);
  // Subtle tactical chest seams & horizontal MOLLE straps
  vf.fillStyle = '#1b2640';
  vf.fillRect(22, 38, 86, 60);
  vf.fillRect(148, 38, 86, 60);
  vf.strokeStyle = '#2c3b5e';
  vf.lineWidth = 4;
  vf.strokeRect(22, 38, 86, 60);
  vf.strokeRect(148, 38, 86, 60);
  // Center dark zip placket & buttons
  vf.fillStyle = '#090e1c';
  vf.fillRect(120, 0, 16, 176);
  vf.fillStyle = '#cbd5e1';
  for (const by of [32, 74, 116]) {
    vf.beginPath();
    vf.arc(128, by, 5, 0, Math.PI * 2);
    vf.fill();
  }
  // Bold yellow reflective stripe band with sharp black/navy "משטרה" text (front!)
  vf.fillStyle = '#facc15';
  vf.fillRect(0, 146, 256, 56);
  vf.fillStyle = '#fef08a';
  vf.fillRect(0, 150, 256, 8);
  vf.direction = 'rtl';
  vf.textAlign = 'center';
  vf.textBaseline = 'middle';
  vf.fillStyle = '#0f172a';
  vf.font = '900 44px "Rubik", "Heebo", sans-serif';
  vf.fillText('משטרה', 128, 176);
  // Subtle dark navy hem below stripe
  vf.fillStyle = '#0f172a';
  vf.fillRect(0, 202, 256, 54);
  const policeVestFront = track(finalizeColorTexture(vfCanvas, maxAnisotropy));

  const vbCanvas = document.createElement('canvas');
  vbCanvas.width = 256;
  vbCanvas.height = 256;
  const vb = vbCanvas.getContext('2d')!;
  vb.fillStyle = '#0f172a';
  vb.fillRect(0, 0, 256, 256);
  // Subtle back tactical seam frame
  vb.strokeStyle = '#1e2c4d';
  vb.lineWidth = 6;
  vb.strokeRect(18, 20, 220, 206);
  // Crisp yellow stripe band + bold "משטרה" text (back!)
  vb.fillStyle = '#facc15';
  vb.fillRect(0, 92, 256, 72);
  vb.fillStyle = '#fef08a';
  vb.fillRect(0, 96, 256, 8);
  vb.direction = 'rtl';
  vb.textAlign = 'center';
  vb.textBaseline = 'middle';
  vb.fillStyle = '#0f172a';
  vb.font = '900 54px "Rubik", "Heebo", sans-serif';
  vb.fillText('משטרה', 128, 130);
  const policeVestBack = track(finalizeColorTexture(vbCanvas, maxAnisotropy));

  // 6c. High-Detail Expressive Israeli Police Officer Face Texture (matching reference stern look)
  const cfCanvas = document.createElement('canvas');
  cfCanvas.width = 512;
  cfCanvas.height = 256;
  const cf = cfCanvas.getContext('2d')!;
  const cSkinGrad = cf.createLinearGradient(0, 0, 0, 256);
  cSkinGrad.addColorStop(0, '#e3ac81');
  cSkinGrad.addColorStop(0.4, '#f2c499');
  cSkinGrad.addColorStop(0.78, '#eab689');
  cSkinGrad.addColorStop(1, '#ce9468');
  cf.fillStyle = cSkinGrad;
  cf.fillRect(0, 0, 512, 256);

  // Neatly faded dark brown hair around back/sides
  cf.fillStyle = '#2a1c14';
  cf.fillRect(0, 0, 512, 70);
  cf.beginPath();
  cf.moveTo(0, 68);
  cf.lineTo(148, 68);
  cf.lineTo(144, 132);
  cf.quadraticCurveTo(106, 166, 0, 172);
  cf.closePath();
  cf.fill();
  cf.beginPath();
  cf.moveTo(512, 68);
  cf.lineTo(364, 68);
  cf.lineTo(368, 132);
  cf.quadraticCurveTo(406, 166, 512, 172);
  cf.closePath();
  cf.fill();
  // Clean sideburns
  cf.fillRect(154, 68, 15, 58);
  cf.fillRect(343, 68, 15, 58);

  // Subtle warm cheek contour
  const oCheekL = cf.createRadialGradient(204, 146, 4, 204, 146, 24);
  oCheekL.addColorStop(0, 'rgba(205, 92, 72, 0.22)');
  oCheekL.addColorStop(1, 'rgba(205, 92, 72, 0)');
  cf.fillStyle = oCheekL;
  cf.fillRect(174, 116, 60, 60);
  const oCheekR = cf.createRadialGradient(308, 146, 4, 308, 146, 24);
  oCheekR.addColorStop(0, 'rgba(205, 92, 72, 0.22)');
  oCheekR.addColorStop(1, 'rgba(205, 92, 72, 0)');
  cf.fillStyle = oCheekR;
  cf.fillRect(278, 116, 60, 60);

  // Bold stern angled dark eyebrows positioned cleanly below the cap visor
  cf.strokeStyle = '#140d0a';
  cf.lineWidth = 15;
  cf.lineCap = 'round';
  cf.beginPath();
  cf.moveTo(192, 98);
  cf.lineTo(246, 114);
  cf.moveTo(320, 98);
  cf.lineTo(266, 114);
  cf.stroke();

  // Determined crisp dark eyes cleanly framed under stern brows
  for (const ex of [224, 288]) {
    cf.fillStyle = '#ffffff';
    cf.beginPath();
    cf.ellipse(ex, 128, 13.5, 11, 0, 0, Math.PI * 2);
    cf.fill();
    cf.fillStyle = '#140e0a';
    cf.beginPath();
    cf.arc(ex, 128, 7.6, 0, Math.PI * 2);
    cf.fill();
    cf.fillStyle = '#ffffff';
    cf.beginPath();
    cf.arc(ex - 2.6, 125, 2.6, 0, Math.PI * 2);
    cf.fill();
  }

  // Thick wide dark mustache matching turnaround sheet
  cf.fillStyle = '#1b110c';
  cf.beginPath();
  cf.ellipse(238, 159, 27, 12, -0.12, 0, Math.PI * 2);
  cf.ellipse(274, 159, 27, 12, 0.12, 0, Math.PI * 2);
  cf.fill();
  cf.fillRect(228, 154, 56, 12);

  // Firm serious mouth under mustache
  cf.strokeStyle = '#5c2817';
  cf.lineWidth = 4.5;
  cf.lineCap = 'round';
  cf.beginPath();
  cf.moveTo(239, 181);
  cf.quadraticCurveTo(256, 177, 273, 181);
  cf.stroke();
  const policeFace = track(finalizeColorTexture(cfCanvas, maxAnisotropy));

  // 6d. High-Detail 360° Israeli Police Uniform Texture (front u=0.5, back u=0/1 seam cleanly aligned!)
  const puCanvas = document.createElement('canvas');
  puCanvas.width = 512;
  puCanvas.height = 256;
  const pu = puCanvas.getContext('2d')!;
  // Bright sky-blue collared police shirt base gradient matching turnaround sheet
  const shirtGrad = pu.createLinearGradient(0, 0, 0, 256);
  shirtGrad.addColorStop(0, '#469bff');
  shirtGrad.addColorStop(0.55, '#3282e3');
  shirtGrad.addColorStop(1, '#266bc2');
  pu.fillStyle = shirtGrad;
  pu.fillRect(0, 0, 512, 256);

  // Clean dark navy tactical vest overlay (front & back panels, sky-blue shirt peeks below!)
  pu.fillStyle = '#162240';
  pu.fillRect(0, 26, 94, 192);     // Back left half (seam x=0)
  pu.fillRect(418, 26, 94, 192);   // Back right half (seam x=512)
  pu.fillRect(164, 26, 184, 192);  // Front panel (center x=256)

  // Narrow crisp sky-blue collared V-neck shirt opening on upper front center
  pu.fillStyle = '#469bff';
  pu.beginPath();
  pu.moveTo(236, 0);
  pu.lineTo(276, 0);
  pu.lineTo(256, 48);
  pu.closePath();
  pu.fill();
  pu.fillStyle = '#2466ba';
  pu.beginPath();
  pu.moveTo(232, 0);
  pu.lineTo(256, 44);
  pu.lineTo(238, 46);
  pu.closePath();
  pu.fill();
  pu.beginPath();
  pu.moveTo(280, 0);
  pu.lineTo(256, 44);
  pu.lineTo(274, 46);
  pu.closePath();
  pu.fill();

  // Dark navy center seam / zip & tiny silver shirt buttons
  pu.fillStyle = '#0c1529';
  pu.fillRect(250, 56, 12, 162);
  pu.fillStyle = '#cbd5e1';
  for (const by of [38, 78, 114]) {
    pu.beginPath();
    pu.arc(256, by, 3.6, 0, Math.PI * 2);
    pu.fill();
  }

  // Front vest chest pocket flaps & tactical ribbed lines
  pu.fillStyle = '#1f2f54';
  pu.fillRect(180, 74, 56, 48);
  pu.fillRect(276, 74, 56, 48);
  pu.strokeStyle = '#0e172c';
  pu.lineWidth = 2.5;
  pu.strokeRect(180, 74, 56, 48);
  pu.strokeRect(276, 74, 56, 48);

  // Subtle side vest straps
  pu.fillStyle = '#0c1529';
  pu.fillRect(94, 126, 70, 16);
  pu.fillRect(348, 126, 70, 16);
  pu.fillRect(94, 158, 70, 16);
  pu.fillRect(348, 158, 70, 16);

  // Yellow reflective safety stripe across the bottom of the front vest (matching turnaround sheet!)
  pu.fillStyle = '#facc15';
  pu.fillRect(164, 194, 184, 15);
  pu.fillStyle = '#fef08a';
  pu.fillRect(164, 198, 184, 5);

  // Bold yellow Hebrew "משטרה" on FRONT vest (above yellow stripe)
  pu.fillStyle = '#facc15';
  pu.direction = 'rtl';
  pu.textAlign = 'center';
  pu.textBaseline = 'middle';
  pu.font = '900 32px "Rubik", "Heebo", sans-serif';
  pu.fillText('משטרה', 256, 162);

  // Bold yellow Hebrew "משטרה" on BACK vest (center upper back, iconic during chase!)
  pu.fillStyle = '#facc15';
  pu.font = '900 44px "Rubik", "Heebo", sans-serif';
  pu.fillText('משטרה', 0, 114);
  pu.fillText('משטרה', 512, 114);
  const policeUniform = track(finalizeColorTexture(puCanvas, maxAnisotropy));

  // 7. Israeli Police Car Side Livery Texture ("משטרה")
  const pCanvas = document.createElement('canvas');
  pCanvas.width = 512;
  pCanvas.height = 160;
  const pctx = pCanvas.getContext('2d')!;
  pctx.fillStyle = '#f8fafc';
  pctx.fillRect(0, 0, 512, 160);
  // Iconic blue police side stripe
  pctx.fillStyle = '#1d4ed8';
  pctx.fillRect(0, 62, 512, 56);
  // Crisp yellow safety accent band underneath
  pctx.fillStyle = '#facc15';
  pctx.fillRect(0, 118, 512, 14);
  // Dark lower skirt
  pctx.fillStyle = '#0f172a';
  pctx.fillRect(0, 138, 512, 22);
  // Bold Hebrew text: "משטרה"
  pctx.direction = 'rtl';
  pctx.textAlign = 'center';
  pctx.textBaseline = 'middle';
  pctx.fillStyle = '#ffffff';
  pctx.font = '900 54px "Rubik", "Heebo", "Arial", sans-serif';
  pctx.fillText('משטרה', 256, 92);
  // Side badge diamonds
  pctx.fillStyle = '#38bdf8';
  for (const dx of [88, 424]) {
    pctx.beginPath();
    pctx.arc(dx, 90, 20, 0, Math.PI * 2);
    pctx.fill();
    pctx.fillStyle = '#ffffff';
    pctx.beginPath();
    pctx.arc(dx, 90, 10, 0, Math.PI * 2);
    pctx.fill();
    pctx.fillStyle = '#38bdf8';
  }
  const policeSide = track(finalizeColorTexture(pCanvas, maxAnisotropy));

  // 7b. Impassable Concrete Road Wall Texture (bold red/white stripes + solid panels + "חסום")
  const wCanvas = document.createElement('canvas');
  wCanvas.width = 256;
  wCanvas.height = 384;
  const wctx = wCanvas.getContext('2d')!;
  wctx.fillStyle = '#94a3b8';
  wctx.fillRect(0, 0, 256, 384);
  // Subtle concrete panel shading & seams
  for (let y = 52; y < 330; y += 68) {
    wctx.fillStyle = '#64748b';
    wctx.fillRect(0, y, 256, 5);
    wctx.fillStyle = '#cbd5e1';
    wctx.fillRect(0, y + 5, 256, 3);
  }
  wctx.fillStyle = '#64748b';
  wctx.fillRect(126, 52, 4, 278);
  // Subtle concrete speckle noise
  for (let i = 0; i < 900; i++) {
    const x = Math.random() * 256;
    const y = 52 + Math.random() * 278;
    wctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.14)';
    wctx.fillRect(x, y, 3, 3);
  }
  // Red & white hazard bands at top and bottom so wall reads immediately
  const drawHazardBand = (topY: number, bandH: number) => {
    wctx.fillStyle = '#f8fafc';
    wctx.fillRect(0, topY, 256, bandH);
    wctx.fillStyle = '#dc2626';
    for (let x = -bandH; x < 320; x += 48) {
      wctx.beginPath();
      wctx.moveTo(x, topY);
      wctx.lineTo(x + 24, topY);
      wctx.lineTo(x + 24 + bandH * 0.7, topY + bandH);
      wctx.lineTo(x + bandH * 0.7, topY + bandH);
      wctx.closePath();
      wctx.fill();
    }
  };
  drawHazardBand(0, 52);
  drawHazardBand(332, 52);
  // Bold red/white "No Entry" style emblem in the center of the wall
  wctx.fillStyle = '#dc2626';
  wctx.beginPath();
  wctx.arc(128, 192, 54, 0, Math.PI * 2);
  wctx.fill();
  wctx.strokeStyle = '#ffffff';
  wctx.lineWidth = 8;
  wctx.stroke();
  wctx.fillStyle = '#ffffff';
  wctx.fillRect(92, 180, 72, 24);
  const wallFront = track(finalizeColorTexture(wCanvas, maxAnisotropy));

  // 8. Authentic Tel Aviv Apartment Facade Textures (warm stucco, lit sunset windows, balconies & AC units)
  const makeBuildingTex = (wallTop: string, wallBot: string, trim: string) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 512;
    const ctx = c.getContext('2d')!;
    const bg = ctx.createLinearGradient(0, 0, 0, 512);
    bg.addColorStop(0, wallTop);
    bg.addColorStop(1, wallBot);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 256, 512);

    // Subtle horizontal cornice & plaster shading
    ctx.fillStyle = trim;
    ctx.fillRect(0, 0, 256, 14);
    for (let row = 0; row < 6; row++) {
      const y = 34 + row * 78;
      // Floor slab ledge
      ctx.fillStyle = trim;
      ctx.fillRect(8, y + 44, 240, 8);
      ctx.fillStyle = 'rgba(28, 22, 18, 0.22)';
      ctx.fillRect(8, y + 52, 240, 5);

      for (let col = 0; col < 3; col++) {
        const x = 18 + col * 78;
        const litRoll = Math.random();
        // Window recess frame
        ctx.fillStyle = '#3b332e';
        ctx.fillRect(x, y, 60, 42);
        // Glowing warm apartment interior or reflective dusk glass
        if (litRoll > 0.56) {
          const wGrad = ctx.createLinearGradient(x, y, x, y + 42);
          wGrad.addColorStop(0, '#ffe896');
          wGrad.addColorStop(1, '#f59e0b');
          ctx.fillStyle = wGrad;
        } else {
          ctx.fillStyle = '#524f63';
        }
        ctx.fillRect(x + 4, y + 4, 52, 34);
        // Mullion crossbars
        ctx.fillStyle = '#332d29';
        ctx.fillRect(x + 28, y + 4, 4, 34);
        ctx.fillRect(x + 4, y + 20, 52, 3);

        // Occasional balcony railing & AC unit on facade
        if ((row + col) % 2 === 0) {
          ctx.fillStyle = 'rgba(51, 45, 41, 0.8)';
          ctx.fillRect(x - 4, y + 28, 68, 3);
          for (let rx = x; rx <= x + 60; rx += 10) {
            ctx.fillRect(rx, y + 28, 2, 16);
          }
        } else {
          // Small Israeli AC compressor box under window
          ctx.fillStyle = '#d6d3d1';
          ctx.fillRect(x + 6, y + 52, 22, 14);
          ctx.fillStyle = '#57534e';
          ctx.beginPath();
          ctx.arc(x + 14, y + 59, 4.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    return track(finalizeColorTexture(c, maxAnisotropy));
  };

  const buildingLight = makeBuildingTex('#f0d8b8', '#c8a684', '#a88462');
  const buildingWarm = makeBuildingTex('#dfc3a8', '#b08b72', '#8f6c56');

  // 9. Soft Radial Contact Shadow Texture
  const shCanvas = document.createElement('canvas');
  shCanvas.width = 128;
  shCanvas.height = 128;
  const sh = shCanvas.getContext('2d')!;
  const grad = sh.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(10, 14, 22, 0.58)');
  grad.addColorStop(0.55, 'rgba(10, 14, 22, 0.25)');
  grad.addColorStop(1, 'rgba(10, 14, 22, 0)');
  sh.fillStyle = grad;
  sh.fillRect(0, 0, 128, 128);
  const contactShadow = track(finalizeColorTexture(shCanvas, maxAnisotropy));

  const skinSigns = {} as Record<SkinId, THREE.CanvasTexture>;
  for (const skin of RUNNER_SKINS) {
    skinSigns[skin.id] =
      skin.id === 'classic'
        ? sign
        : track(finalizeColorTexture(buildSignCanvas(skin.signTheme), maxAnisotropy));
  }

  // Crisp flat front & back torso CanvasTextures for all 7 additional skins!
  const makeTorsoCanvas = (draw: (ctx: CanvasRenderingContext2D) => void) => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext('2d')!;
    draw(ctx);
    return track(finalizeColorTexture(c, maxAnisotropy));
  };

  // Helper to paint vivid Hawaiian palm trees & tropical yellow fronds on Beach shirt matching Sheet 1
  const drawHawaiianPrint = (ctx: CanvasRenderingContext2D, isFront: boolean) => {
    ctx.fillStyle = '#14b8a6';
    ctx.fillRect(0, 0, 256, 256);

    const drawPalm = (px: number, py: number, s: number) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(s, s);
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(0, 28);
      ctx.quadraticCurveTo(6, 4, 2, -14);
      ctx.stroke();
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      for (const ang of [-2.4, -1.6, -0.7, 0.1, 0.9]) {
        ctx.beginPath();
        ctx.moveTo(2, -14);
        ctx.quadraticCurveTo(
          2 + Math.cos(ang) * 16,
          -18 + Math.sin(ang) * 10,
          2 + Math.cos(ang) * 28,
          -6 + Math.sin(ang) * 20,
        );
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawPineapple = (px: number, py: number, s: number) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(s, s);
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.ellipse(0, 6, 11, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(-2, 4, 5, 9, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#16a34a';
      ctx.beginPath();
      ctx.moveTo(-6, -8);
      ctx.lineTo(0, -24);
      ctx.lineTo(6, -8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    drawPalm(42, 68, 0.9);
    drawPalm(208, 128, 1.0);
    drawPalm(64, 200, 0.85);
    drawPineapple(194, 52, 0.9);
    drawPineapple(48, 146, 0.85);
    drawPineapple(182, 212, 0.95);
    if (!isFront) {
      drawPalm(128, 118, 1.15);
      drawPineapple(124, 48, 0.8);
      drawPineapple(124, 198, 0.85);
    }

    if (isFront) {
      // Open white undershirt center panel & crisp shirt edges
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(92, 0, 72, 256);
      ctx.fillStyle = '#0d9488';
      ctx.fillRect(84, 0, 10, 256);
      ctx.fillRect(162, 0, 10, 256);
      // Warm skin V-neck chest peek
      ctx.fillStyle = '#e8a276';
      ctx.beginPath();
      ctx.moveTo(96, 0);
      ctx.lineTo(160, 0);
      ctx.lineTo(128, 42);
      ctx.closePath();
      ctx.fill();
      // Shirt collar wings
      ctx.fillStyle = '#0f766e';
      ctx.beginPath();
      ctx.moveTo(62, 0);
      ctx.lineTo(100, 0);
      ctx.lineTo(86, 40);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(194, 0);
      ctx.lineTo(156, 0);
      ctx.lineTo(170, 40);
      ctx.closePath();
      ctx.fill();
    }
  };

  const skinTorsoFront: Record<SkinId, THREE.CanvasTexture> = {
    classic: playerShirt,
    sporty: makeTorsoCanvas((ctx) => {
      // Red athletic tank top with crisp white collar & armhole piping
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 0, 256, 256);
      // Bare skin shoulders/neck scoop
      ctx.fillStyle = '#e8a276';
      ctx.beginPath();
      ctx.ellipse(128, 0, 62, 48, 0, 0, Math.PI);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 44, 34, 68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(256, 44, 34, 68, 0, 0, Math.PI * 2);
      ctx.fill();
      // Crisp white athletic trim
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.ellipse(128, 0, 64, 52, 0, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 44, 36, 70, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(256, 44, 36, 70, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Small crisp white athletic badge on left chest matching Sheet 1
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(168, 78, 34, 14);
      // Subtle red bottom hem
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(0, 240, 256, 16);
    }),
    turquoise: makeTorsoCanvas((ctx) => {
      ctx.fillStyle = '#0ea5a0';
      ctx.fillRect(0, 0, 256, 256);
      // Center dark-teal zipper line + thin silver highlight
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(122, 0, 12, 256);
      ctx.fillStyle = '#e6fffa';
      ctx.fillRect(126, 0, 4, 256);
      // Subtle slanted pocket seams
      ctx.strokeStyle = '#0f766e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(42, 168);
      ctx.lineTo(88, 198);
      ctx.moveTo(214, 168);
      ctx.lineTo(168, 198);
      ctx.stroke();
      // Bottom ribbed hem
      ctx.fillStyle = '#0d9488';
      ctx.fillRect(0, 232, 256, 24);
      // Crisp white side piping along outer edges
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 10, 224);
      ctx.fillRect(246, 0, 10, 224);
    }),
    chef: makeTorsoCanvas((ctx) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 256, 256);
      // Subtle lapel seam line
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(96, 18);
      ctx.lineTo(96, 256);
      ctx.moveTo(160, 18);
      ctx.lineTo(160, 256);
      ctx.stroke();
      // Two neat columns of dark buttons matching turnaround sheet 1
      ctx.fillStyle = '#1e293b';
      for (const by of [86, 134, 182]) {
        ctx.beginPath();
        ctx.arc(96, by, 8.5, 0, Math.PI * 2);
        ctx.arc(160, by, 8.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }),
    beach: makeTorsoCanvas((ctx) => drawHawaiianPrint(ctx, true)),
    ninja: makeTorsoCanvas((ctx) => {
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(0, 0, 256, 256);
      // Subtle fabric shading panel
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 198, 256, 58);
      // Diagonal purple ninja gi wrap lapels!
      ctx.strokeStyle = '#7e22ce';
      ctx.lineWidth = 28;
      ctx.beginPath();
      ctx.moveTo(48, 0);
      ctx.lineTo(186, 210);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(208, 0);
      ctx.lineTo(118, 122);
      ctx.stroke();
      // Crisp bright purple edge piping
      ctx.strokeStyle = '#a855f7';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(36, 0);
      ctx.lineTo(174, 210);
      ctx.stroke();
    }),
    rich: makeTorsoCanvas((ctx) => {
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, 256, 256);
      // Sleek matte sheen panels
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(22, 18, 86, 196);
      ctx.fillRect(148, 18, 86, 196);
      // Gleaming golden zipper placket down center
      ctx.fillStyle = '#eab308';
      ctx.fillRect(120, 0, 16, 256);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(125, 0, 4, 256);
      // Small golden chest crest emblem
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(182, 74, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(182, 74, 6, 0, Math.PI * 2);
      ctx.fill();
      // Golden striped collar & hem trim
      ctx.fillStyle = '#eab308';
      ctx.fillRect(0, 0, 256, 14);
      ctx.fillRect(0, 226, 256, 14);
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 240, 256, 16);
    }),
    astronaut: makeTorsoCanvas((ctx) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 256, 256);
      // Subtle grey suit panel seams
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 4;
      ctx.strokeRect(18, 14, 220, 226);
      // Crisp orange collar & waist harness bands
      ctx.fillStyle = '#f97316';
      ctx.fillRect(0, 0, 256, 16);
      ctx.fillRect(0, 220, 256, 18);
      // Classic astronaut chest control box matching turnaround sheet 2
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(72, 58, 112, 92);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 4;
      ctx.strokeRect(72, 58, 112, 92);
      // Vertical indicator bars & buttons
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(88, 74, 34, 60);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(138, 76, 30, 18);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(138, 102, 14, 14);
      ctx.fillStyle = '#0ea5e9';
      ctx.fillRect(156, 102, 14, 14);
      ctx.fillStyle = '#334155';
      ctx.fillRect(138, 122, 30, 10);
      // Grey shoulder strap lines
      ctx.fillStyle = '#475569';
      ctx.fillRect(34, 0, 20, 220);
      ctx.fillRect(202, 0, 20, 220);
    }),
    bibi: makeTorsoCanvas((ctx) => {
      // Tailored dark navy-charcoal suit jacket (#1E293B)
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 256, 256);
      // Subtle jacket side shading panels
      ctx.fillStyle = '#162033';
      ctx.fillRect(0, 0, 24, 256);
      ctx.fillRect(232, 0, 24, 256);
      // Crisp white dress shirt V-neck opening
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(86, 0);
      ctx.lineTo(170, 0);
      ctx.lineTo(128, 128);
      ctx.closePath();
      ctx.fill();
      // Royal blue necktie (#2563EB) with knot & subtle highlight
      ctx.fillStyle = '#1d4ed8';
      ctx.beginPath();
      ctx.moveTo(116, 0);
      ctx.lineTo(140, 0);
      ctx.lineTo(136, 24);
      ctx.lineTo(120, 24);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.moveTo(120, 24);
      ctx.lineTo(136, 24);
      ctx.lineTo(142, 108);
      ctx.lineTo(128, 130);
      ctx.lineTo(114, 108);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#60a5fa';
      ctx.fillRect(126, 28, 3, 76);
      // Tailored suit lapels flanking shirt V
      ctx.fillStyle = '#283548';
      ctx.beginPath();
      ctx.moveTo(58, 0);
      ctx.lineTo(90, 0);
      ctx.lineTo(128, 132);
      ctx.lineTo(106, 132);
      ctx.lineTo(66, 60);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(198, 0);
      ctx.lineTo(166, 0);
      ctx.lineTo(128, 132);
      ctx.lineTo(150, 132);
      ctx.lineTo(190, 60);
      ctx.closePath();
      ctx.fill();
      // Center jacket closure line & buttons
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 128);
      ctx.lineTo(128, 256);
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(118, 152, 6, 0, Math.PI * 2);
      ctx.arc(118, 194, 6, 0, Math.PI * 2);
      ctx.fill();
      // Pocket flaps & white pocket square accent
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(36, 178, 52, 6);
      ctx.fillRect(168, 178, 52, 6);
      ctx.fillStyle = '#283548';
      ctx.fillRect(36, 184, 52, 14);
      ctx.fillRect(168, 184, 52, 14);
    }),
  };

  const skinTorsoBack: Record<SkinId, THREE.CanvasTexture> = {
    classic: playerShirt,
    sporty: makeTorsoCanvas((ctx) => {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = '#e8a276';
      ctx.beginPath();
      ctx.ellipse(128, 0, 56, 40, 0, 0, Math.PI);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(0, 44, 34, 68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(256, 44, 34, 68, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.ellipse(128, 0, 58, 42, 0, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 44, 36, 70, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(256, 44, 36, 70, 0, 0, Math.PI * 2);
      ctx.stroke();
    }),
    turquoise: makeTorsoCanvas((ctx) => {
      ctx.fillStyle = '#0ea5a0';
      ctx.fillRect(0, 0, 256, 256);
      // Clean white shoulder & side piping matching turnaround sheet 1 back view
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 22, 256, 9);
      ctx.fillRect(0, 22, 10, 202);
      ctx.fillRect(246, 22, 10, 202);
      ctx.fillStyle = '#0d9488';
      ctx.fillRect(0, 232, 256, 24);
    }),
    chef: makeTorsoCanvas((ctx) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, 240, 256, 16);
    }),
    beach: makeTorsoCanvas((ctx) => drawHawaiianPrint(ctx, false)),
    ninja: makeTorsoCanvas((ctx) => {
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(0, 0, 256, 256);
      // Diagonal strap across back
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 22;
      ctx.beginPath();
      ctx.moveTo(212, 0);
      ctx.lineTo(44, 240);
      ctx.stroke();
      ctx.strokeStyle = '#7e22ce';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 230);
      ctx.lineTo(256, 230);
      ctx.stroke();
    }),
    rich: makeTorsoCanvas((ctx) => {
      ctx.fillStyle = '#111318';
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(0, 0, 256, 12);
      ctx.fillRect(0, 224, 256, 14);
      ctx.fillStyle = '#1c1f29';
      ctx.fillRect(28, 30, 200, 178);
    }),
    astronaut: makeTorsoCanvas((ctx) => {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 4;
      ctx.strokeRect(18, 16, 220, 222);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, 0, 256, 14);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, 220, 256, 16);
    }),
    bibi: makeTorsoCanvas((ctx) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, 0, 256, 256);
      // Clean tailored jacket back center seam & lower vent
      ctx.fillStyle = '#162033';
      ctx.fillRect(0, 0, 22, 256);
      ctx.fillRect(234, 0, 22, 256);
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(128, 16);
      ctx.lineTo(128, 256);
      ctx.stroke();
      ctx.fillStyle = '#283548';
      ctx.fillRect(18, 10, 220, 14);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(24, 244, 208, 12);
    }),
  };

  // Glossy curved cyan-to-deep-blue Astronaut Visor gradient matching turnaround sheet 2
  const avCanvas = document.createElement('canvas');
  avCanvas.width = 256;
  avCanvas.height = 192;
  const av = avCanvas.getContext('2d')!;
  const vg = av.createRadialGradient(110, 72, 12, 128, 96, 140);
  vg.addColorStop(0, '#67e8f9');
  vg.addColorStop(0.38, '#06b6d4');
  vg.addColorStop(0.75, '#0369a1');
  vg.addColorStop(1, '#0c2d5c');
  av.fillStyle = vg;
  av.fillRect(0, 0, 256, 192);
  // Crisp glossy curved white specular highlight
  av.fillStyle = 'rgba(255,255,255,0.62)';
  av.beginPath();
  av.ellipse(88, 56, 46, 18, -0.35, 0, Math.PI * 2);
  av.fill();
  av.fillStyle = 'rgba(255,255,255,0.35)';
  av.beginPath();
  av.ellipse(152, 134, 24, 9, -0.2, 0, Math.PI * 2);
  av.fill();
  const astroVisor = track(finalizeColorTexture(avCanvas, maxAnisotropy));

  // Intense Ninja eyes peeking out of the dark hood slit matching turnaround sheet 2 (transparent background!)
  const nfCanvas = document.createElement('canvas');
  nfCanvas.width = 256;
  nfCanvas.height = 256;
  const nf = nfCanvas.getContext('2d')!;
  nf.clearRect(0, 0, 256, 256);
  // Warm peach skin horizontal eye band
  nf.fillStyle = '#e8a276';
  nf.beginPath();
  nf.roundRect(10, 74, 236, 84, 26);
  nf.fill();
  // Fierce dark angled brows
  nf.strokeStyle = '#18100c';
  nf.lineWidth = 16;
  nf.lineCap = 'round';
  nf.beginPath();
  nf.moveTo(38, 86);
  nf.lineTo(114, 110);
  nf.moveTo(218, 86);
  nf.lineTo(142, 110);
  nf.stroke();
  // Focused sharp dark eyes matching turnaround sheet 2
  for (const ex of [78, 178]) {
    nf.fillStyle = '#18100c';
    nf.beginPath();
    nf.ellipse(ex, 122, 16, 17, 0, 0, Math.PI * 2);
    nf.fill();
    nf.fillStyle = '#ffffff';
    nf.beginPath();
    nf.arc(ex - 4, 117, 4.2, 0, Math.PI * 2);
    nf.fill();
  }
  const ninjaFaceFront = track(finalizeColorTexture(nfCanvas, maxAnisotropy));

  // Confident mature smiling face for secret Bibi skin (transparent canvas edges!)
  const bfCanvas = document.createElement('canvas');
  bfCanvas.width = 256;
  bfCanvas.height = 256;
  const bf = bfCanvas.getContext('2d')!;
  bf.clearRect(0, 0, 256, 256);
  bf.strokeStyle = 'rgba(120, 68, 42, 0.28)';
  bf.lineWidth = 3;
  bf.beginPath();
  bf.moveTo(76, 48);
  bf.quadraticCurveTo(128, 42, 180, 48);
  bf.moveTo(86, 62);
  bf.quadraticCurveTo(128, 57, 170, 62);
  bf.stroke();
  bf.strokeStyle = '#3b2f2f';
  bf.lineWidth = 14;
  bf.lineCap = 'round';
  bf.beginPath();
  bf.moveTo(46, 86);
  bf.quadraticCurveTo(78, 70, 108, 86);
  bf.moveTo(148, 86);
  bf.quadraticCurveTo(178, 70, 210, 86);
  bf.stroke();
  for (const ex of [78, 178]) {
    bf.fillStyle = '#1b110c';
    bf.beginPath();
    bf.ellipse(ex, 116, 15, 20, 0, 0, Math.PI * 2);
    bf.fill();
    bf.fillStyle = '#ffffff';
    bf.beginPath();
    bf.arc(ex - 4, 108, 4.5, 0, Math.PI * 2);
    bf.fill();
  }
  bf.strokeStyle = 'rgba(120, 68, 42, 0.34)';
  bf.lineWidth = 4;
  bf.beginPath();
  bf.moveTo(82, 158);
  bf.quadraticCurveTo(64, 180, 72, 200);
  bf.moveTo(174, 158);
  bf.quadraticCurveTo(192, 180, 184, 200);
  bf.stroke();
  bf.strokeStyle = '#7c3f2c';
  bf.lineWidth = 9;
  bf.lineCap = 'round';
  bf.beginPath();
  bf.moveTo(82, 186);
  bf.quadraticCurveTo(128, 216, 174, 186);
  bf.stroke();
  const bibiFaceFront = track(finalizeColorTexture(bfCanvas, maxAnisotropy));

  // Sleek pure-black secret silhouette sign & torso textures labeled "סודי"
  const secretSignCanvas = document.createElement('canvas');
  secretSignCanvas.width = 512;
  secretSignCanvas.height = 320;
  const ssg = secretSignCanvas.getContext('2d')!;
  ssg.fillStyle = '#07090f';
  ssg.fillRect(0, 0, 512, 320);
  ssg.strokeStyle = 'rgba(255,255,255,0.22)';
  ssg.lineWidth = 10;
  ssg.strokeRect(18, 18, 476, 284);
  ssg.strokeStyle = 'rgba(250,204,21,0.35)';
  ssg.lineWidth = 3;
  ssg.strokeRect(32, 32, 448, 256);
  ssg.direction = 'rtl';
  ssg.font = '900 132px "Heebo", "Rubik", system-ui, sans-serif';
  ssg.textAlign = 'center';
  ssg.textBaseline = 'middle';
  ssg.fillStyle = '#f8fafc';
  ssg.shadowColor = 'rgba(255,255,255,0.28)';
  ssg.shadowBlur = 18;
  ssg.fillText('סודי', 256, 166);
  const secretSign = track(finalizeColorTexture(secretSignCanvas, maxAnisotropy));

  const drawSecretTorso = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = '#06080d';
    ctx.fillRect(0, 0, 256, 256);
    ctx.direction = 'rtl';
    ctx.font = '900 80px "Heebo", "Rubik", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#f8fafc';
    ctx.shadowColor = 'rgba(255,255,255,0.22)';
    ctx.shadowBlur = 10;
    ctx.fillText('סודי', 128, 128);
  };
  const secretTorsoFront = makeTorsoCanvas(drawSecretTorso);
  const secretTorsoBack = makeTorsoCanvas(drawSecretTorso);

  return {
    road,
    sunsetSky,
    sign,
    skinSigns,
    secretSign,
    secretTorsoFront,
    secretTorsoBack,
    skinTorsoFront,
    skinTorsoBack,
    astroVisor,
    ninjaFaceFront,
    bibiFaceFront,
    barrierStripes,
    gantryStripes,
    highwaySigns,
    coffeeCupFull,
    policeSide,
    playerFace,
    playerShockedFace,
    playerFaceFront,
    playerShockedFront,
    playerShirt,
    policeFace,
    policeFaceFront,
    policeUniform,
    policeVestFront,
    policeVestBack,
    wallFront,
    buildingLight,
    buildingWarm,
    contactShadow,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}
