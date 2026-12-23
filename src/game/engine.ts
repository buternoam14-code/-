import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { GameAudio } from './audio';
import {
  CharacterRig,
  createCoffeeCup,
  createDistantSkylineTower,
  createHighGantryBarrier,
  createOverheadSign,
  createPlayerCharacter,
  createPoliceCar,
  createPoliceOfficerChaser,
  createPowerUpMesh,
  createSharedAssets,
  createWallBarrier,
  PoliceCarHandle,
  SharedModelAssets,
} from './models';
import { createProceduralTextures, ProceduralTextures } from './textures';
import { CoffeeMagnet } from './coffeeMagnet';
import { SpeedController } from './speedController';
import {
  BIBI_SKIN_ID,
  BibiMilestoneController,
  getCoffeeValue,
  isBibiSkinUnlocked,
  isUnstoppableSkin,
} from '../bibiMilestone';
import { ObstacleKnockback } from '../obstacleKnockback';
import {
  GOLDEN_COFFEE_VALUE,
  GoldenCoffeeInstance,
  GoldenCoffeeSpawner,
  createGoldenCoffeeMesh,
  updateGoldenCoffee,
} from '../goldenCoffee';
import {
  GameSaveData,
  loadGameData,
  purchaseSkin,
  recordRunResult,
  saveGameData,
  selectSkin,
  toggleMute as toggleMuteSave,
} from './saveData';
import {
  ActivePowerUp,
  GamePhase,
  HudSnapshot,
  LANE_POSITIONS,
  PLAYER_BASE_Y,
  POLICE_CAR_HEIGHT,
  PowerUpType,
  ROAD_WIDTH,
  RUNNER_SKINS,
  SkinId,
  WALL_HEIGHT,
} from './types';

import {
  BUS_LANE_INDEX,
  canSpawnObstacleInLane,
  checkBusCollision,
  createIsraeliBusMesh,
  pickObstacleForLane,
  updateBusDestinationSign,
} from '../busLane';
import { AyalonEnvironment, SIDEWALK_HEIGHT } from '../ayalonEnvironment';
import { checkTransitVehicleCollision, createMinibusMesh } from '../minibus';
import { checkTaxiCollision, createTaxiMesh, TAXI_JUMP_CLEAR_HEIGHT } from '../taxi';
import {
  BUS_LANE_WAVE_SPAWN_CHANCE,
  BusLaneTrafficTimer,
  MIN_TRANSIT_GAP_Z,
  pickTransitVehicle,
  TRANSIT_DRIVE_SPEED,
} from '../transitSpawner';
import { AmbientLifeManager } from '../ambientLife';

import {
  checkObstacleHit,
  createConesObstacle,
  createConstructionTruckObstacle,
  createHighGateObstacle,
  createNewObstacleAssets,
  createPotholeObstacle,
  DodgeMode,
  NewObstacleAssets,
  OBSTACLE_RULES,
  ObstacleType,
  TruckHandle,
} from './obstacles';
import { CrashAnimator } from './crashAnimations';
import { GameEffects } from './gameEffects';

type ObstacleKind = 'police' | 'gantry' | 'wall' | 'cones' | 'pothole' | 'truck' | 'highGate' | 'bus' | 'minibus' | 'taxi';

function mapTypeToKind(type: ObstacleType): ObstacleKind {
  if (type === 'car') return 'police';
  if (type === 'barrier') return 'gantry';
  return type;
}

function mapKindToType(kind: ObstacleKind): ObstacleType {
  if (kind === 'police') return 'car';
  if (kind === 'gantry') return 'barrier';
  return kind;
}

interface PooledObstacle {
  active: boolean;
  kind: ObstacleKind;
  dodgeMode: DodgeMode;
  mesh: THREE.Group;
  policeHandle?: PoliceCarHandle;
  truckHandle?: TruckHandle;
  lane: number;
  z: number;
  halfW: number;
  halfD: number;
  height: number;
  clearHeight: number;
  clearanceBottom: number;
  hit: boolean;
}

interface PooledCoffee {
  active: boolean;
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
  phase: number;
}

interface PooledPowerUp {
  active: boolean;
  type: PowerUpType;
  mesh: THREE.Group;
  x: number;
  y: number;
  z: number;
}

interface PooledGoldenCoffee {
  active: boolean;
  instance: GoldenCoffeeInstance;
  x: number;
  z: number;
}

interface PooledParticle {
  active: boolean;
  mesh: THREE.Mesh;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

interface SceneryItem {
  mesh: THREE.Object3D;
  z: number;
}

const _camTarget = new THREE.Vector3();
const _camPos = new THREE.Vector3();

export class AyalonRunnerEngine {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private renderer: THREE.WebGLRenderer;
  private envMapTex: THREE.Texture | null = null;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private textures: ProceduralTextures;
  private shared: SharedModelAssets;
  private audio: GameAudio;
  private isSoftwareGl: boolean;

  private playerRig: CharacterRig;
  private soldierRig: CharacterRig;
  private ayalonEnv!: AyalonEnvironment;
  private ambientLife!: AmbientLifeManager;

  // Pre-allocated object pools (ZERO allocations during gameplay!)
  private policePool: PooledObstacle[] = [];
  private gantryPool: PooledObstacle[] = [];
  private wallPool: PooledObstacle[] = [];
  private conesPool: PooledObstacle[] = [];
  private potholePool: PooledObstacle[] = [];
  private truckPool: PooledObstacle[] = [];
  private highGatePool: PooledObstacle[] = [];
  private busPool: PooledObstacle[] = [];
  private minibusPool: PooledObstacle[] = [];
  private taxiPool: PooledObstacle[] = [];
  private allObstaclePools: PooledObstacle[][] = [];
  private newObstacleAssets!: NewObstacleAssets;
  private coffeePool: PooledCoffee[] = [];
  private goldenCoffeePool: PooledGoldenCoffee[] = [];
  private readonly goldenSpawner = new GoldenCoffeeSpawner();
  private readonly busLaneTimer = new BusLaneTrafficTimer();
  private powerUpPool: PooledPowerUp[] = [];
  private particlePool: PooledParticle[] = [];
  private particleGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  private particleMatCoffee = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  private particleMatDust = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });
  private particleMatShield = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  private scenery: SceneryItem[] = [];
  private spawnZ = -48;
  private waveCount = 0;
  private lastOpenLane: number | null = null;
  private lastWaveZ: number | null = null;
  private nextPowerUpTime = 15;

  // Game state (loaded once from unified localStorage save)
  private saveData: GameSaveData = loadGameData();
  private phase: GamePhase = 'title';
  private score = 0;
  private bestScore = this.saveData.highScore;
  private coffeesCollected = 0;
  private totalCoffees = this.saveData.coffee;
  private distance = 0;
  private runTime = 0;
  private speed = 19.5;
  private animTime = 0;
  private lastHudPush = 0;
  private caughtReason: 'crash' | 'caught' | null = null;
  private newRecord = false;
  private liveRecordShown = false;
  private webglError = false;

  // Player kinematics & input buffer
  private lane = 1;
  private playerX = 0;
  private playerY = PLAYER_BASE_Y;
  private playerVelY = 0;
  private isJumping = false;
  private isSliding = false;
  private slideTimer = 0;
  private jumpBufferTimer = 0;
  private stumbleTimer = 0;
  private invulnTimer = 0;
  private soldierGap = 4.5;
  private soldierX = 0;

  // Active power-ups & shop/skin progression
  private magnetTimer = 0;
  private readonly speedCtrl = new SpeedController({
    baseSpeed: 16,
    maxSpeed: 38,
    rampDistance: 900,
    baseObstacleGap: 14,
  });
  private runPhase = 0;
  private readonly coffeeMagnet = new CoffeeMagnet({ duration: 9, pullRadius: 12, collectRadius: 1.3, pullSpeed: 22 });
  private readonly bibiEvent = new BibiMilestoneController(3.5);
  private readonly knockback = new ObstacleKnockback();
  private readonly crashAnim = new CrashAnimator();
  private fx!: GameEffects;
  private shieldActive = false;
  private ownedSkins: SkinId[] = Array.from(
    new Set<SkinId>(
      isBibiSkinUnlocked() ? [...this.saveData.unlockedSkins, BIBI_SKIN_ID] : [...this.saveData.unlockedSkins],
    ),
  );
  private activeSkin: SkinId = this.saveData.selectedSkin;
  private starterShields = this.saveData.starterShields;
  private starterMagnets = this.saveData.starterMagnets;
  private magnetLevel = Math.min(3, Math.max(0, this.saveData.magnetLevel));

  // Live 3D skin showcase state
  private previewMode = false;
  private previewSkinId: SkinId = this.activeSkin;
  private previewPop = 0;
  private previewPedestal!: THREE.Mesh;
  private previewPedestalTex: THREE.CanvasTexture | null = null;
  private previewPoolVisibility: boolean[] = [];

  // Pure black silhouette materials for locked secret skins (hides identity completely)
  private readonly secretSilhouetteMat = new THREE.MeshStandardMaterial({
    color: 0x06080d,
    roughness: 0.9,
    metalness: 0.04,
  });
  private readonly secretTorsoFrontMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  private readonly secretTorsoBackMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  private readonly secretSignFaceMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  private readonly savedPlayerMats = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private isSecretSilhouetteApplied = false;

  // Crisp offscreen transparent portrait renderer (renders 1 skin per idle frame!)
  private onPortraitsUpdate?: (portraits: Partial<Record<SkinId, string>>) => void;
  private portraits: Partial<Record<SkinId, string>> = {};
  private portraitIndex = 0;
  private portraitScene: THREE.Scene;
  private portraitCam: THREE.PerspectiveCamera;
  private portraitRT: THREE.WebGLRenderTarget;
  private portraitCanvas: HTMLCanvasElement;
  private portraitCtx: CanvasRenderingContext2D;
  private portraitBuffer: Uint8Array;
  private portraitLinearToSrgb: Uint8Array;

  // Crisp offscreen transparent Game Over ("נתפסת!") arrest vignette renderer
  private onArrestImage?: (dataUrl: string | null) => void;
  private arrestCam: THREE.PerspectiveCamera;
  private arrestRT: THREE.WebGLRenderTarget;
  private arrestCanvas: HTMLCanvasElement;
  private arrestCtx: CanvasRenderingContext2D;
  private arrestBuffer: Uint8Array;
  private arrestPropsGroup: THREE.Group;
  private arrestCuffL: THREE.Mesh;
  private arrestCuffR: THREE.Mesh;
  private arrestChain: THREE.Mesh;
  private arrestSignFaceMat: THREE.MeshBasicMaterial;
  private arrestBrokenSignTex: THREE.CanvasTexture | null = null;
  private arrestShadowTex: THREE.CanvasTexture;

  private getMagnetDuration(): number {
    return 9 + this.magnetLevel * 3;
  }

  // Loop & lifecycle
  private frameId = 0;
  private lastFrameTime = 0;
  private disposed = false;
  private resizeObserver: ResizeObserver | null = null;

  private onSaveChange?: (data: GameSaveData) => void;

  constructor(
    container: HTMLElement,
    onHudUpdate: (snapshot: HudSnapshot) => void,
    onPortraitsUpdate?: (portraits: Partial<Record<SkinId, string>>) => void,
    onArrestImage?: (dataUrl: string | null) => void,
    onSaveChange?: (data: GameSaveData) => void,
  ) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.onPortraitsUpdate = onPortraitsUpdate;
    this.onArrestImage = onArrestImage;
    this.onSaveChange = onSaveChange;

    // Pre-build tiny isolated portrait stage (no second WebGL context needed!)
    const pW = 288;
    const pH = 348;
    this.portraitScene = new THREE.Scene();
    this.portraitScene.add(new THREE.HemisphereLight('#fff5e8', '#4c4680', 1.5));
    const pKey = new THREE.DirectionalLight('#fff8ed', 1.15);
    pKey.position.set(3, 5, 7);
    this.portraitScene.add(pKey);
    const pRim = new THREE.DirectionalLight('#c4b5fd', 0.65);
    pRim.position.set(-4, 4, -5);
    this.portraitScene.add(pRim);
    this.portraitCam = new THREE.PerspectiveCamera(34, pW / pH, 0.2, 20);
    this.portraitCam.position.set(-0.18, 1.48, 6.25);
    this.portraitCam.lookAt(-0.18, 1.32, 0);
    this.portraitRT = new THREE.WebGLRenderTarget(pW, pH, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: true,
    });
    this.portraitCanvas = document.createElement('canvas');
    this.portraitCanvas.width = pW;
    this.portraitCanvas.height = pH;
    this.portraitCtx = this.portraitCanvas.getContext('2d')!;
    this.portraitBuffer = new Uint8Array(pW * pH * 4);
    this.portraitLinearToSrgb = new Uint8Array(256);
    for (let i = 0; i < 256; i++) {
      const c = i / 255;
      const s = c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
      this.portraitLinearToSrgb[i] = Math.min(255, Math.max(0, Math.round(s * 255)));
    }

    // Offscreen transparent Game Over arrest stage (512x360)
    const aW = 512;
    const aH = 360;
    this.arrestCam = new THREE.PerspectiveCamera(34, aW / aH, 0.2, 20);
    this.arrestCam.position.set(-0.12, 1.38, 5.25);
    this.arrestCam.lookAt(-0.12, 1.02, 0);
    this.arrestRT = new THREE.WebGLRenderTarget(aW, aH, {
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      format: THREE.RGBAFormat,
      depthBuffer: true,
    });
    this.arrestCanvas = document.createElement('canvas');
    this.arrestCanvas.width = aW;
    this.arrestCanvas.height = aH;
    this.arrestCtx = this.arrestCanvas.getContext('2d')!;
    this.arrestBuffer = new Uint8Array(aW * aH * 4);

    // Pre-build silver handcuffs, broken sign & soft ground shadow props for the arrest vignette
    this.arrestPropsGroup = new THREE.Group();
    const cuffMat = new THREE.MeshLambertMaterial({ color: 0xf1f5f9, emissive: 0x475569 });
    const cuffGeo = new THREE.TorusGeometry(0.115, 0.032, 10, 22);
    this.arrestCuffL = new THREE.Mesh(cuffGeo, cuffMat);
    this.arrestCuffL.rotation.set(0.3, 0.25, 0);
    this.arrestCuffR = new THREE.Mesh(cuffGeo, cuffMat);
    this.arrestCuffR.rotation.set(-0.2, -0.25, 0);
    const chainGeo = new THREE.BoxGeometry(1, 0.045, 0.045);
    this.arrestChain = new THREE.Mesh(chainGeo, cuffMat);
    this.arrestPropsGroup.add(this.arrestCuffL, this.arrestCuffR, this.arrestChain);

    this.arrestSignFaceMat = new THREE.MeshBasicMaterial({
      transparent: true,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
    });
    const brokenSign = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.65), this.arrestSignFaceMat);
    brokenSign.position.set(-1.14, 0.38, 0.64);
    brokenSign.rotation.set(-0.18, 0.28, 0.46);

    // Subtle dark backing slab slightly offset behind the cracked face for thickness
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x92400e });
    const splinterWoodMat = new THREE.MeshLambertMaterial({ color: 0xd9a066 });
    const poleHalf1 = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.034, 0.64, 8), woodMat);
    poleHalf1.position.set(-0.88, 0.09, 0.72);
    poleHalf1.rotation.set(0.12, 0.18, 1.38);
    const snapTip1 = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.09, 6), splinterWoodMat);
    snapTip1.position.set(-0.56, 0.03, 0.78);
    snapTip1.rotation.set(0.12, 0.18, -1.76);

    const poleHalf2 = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.032, 0.44, 8), woodMat);
    poleHalf2.position.set(-0.26, 0.05, 0.86);
    poleHalf2.rotation.set(0.05, -0.25, 1.54);
    const snapTip2 = new THREE.Mesh(new THREE.ConeGeometry(0.029, 0.08, 6), splinterWoodMat);
    snapTip2.position.set(-0.48, 0.04, 0.81);
    snapTip2.rotation.set(0.05, -0.25, 1.54);

    // Fallen broken white & blue sign chips scattered beside the snapped pole
    const chipWhiteMat = new THREE.MeshLambertMaterial({ color: 0xf1f5f9 });
    const chipBlueMat = new THREE.MeshLambertMaterial({ color: 0x1e40af });
    const chip1 = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.075), chipWhiteMat);
    chip1.position.set(-0.62, 0.02, 0.96);
    chip1.rotation.set(0.08, 0.55, 0.06);
    const chip2 = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.026, 0.05), chipWhiteMat);
    chip2.position.set(-0.48, 0.02, 1.01);
    chip2.rotation.set(-0.1, -0.4, 0.08);
    const chip3 = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.025, 0.038), chipBlueMat);
    chip3.position.set(-0.74, 0.02, 1.03);
    chip3.rotation.set(0.05, 1.1, 0.03);

    this.arrestPropsGroup.add(brokenSign, poleHalf1, snapTip1, poleHalf2, snapTip2, chip1, chip2, chip3);

    const shCanvas = document.createElement('canvas');
    shCanvas.width = 256;
    shCanvas.height = 128;
    const shCtx = shCanvas.getContext('2d')!;
    const shGrad = shCtx.createRadialGradient(128, 64, 16, 128, 64, 120);
    shGrad.addColorStop(0, 'rgba(6, 10, 22, 0.62)');
    shGrad.addColorStop(0.55, 'rgba(6, 10, 22, 0.32)');
    shGrad.addColorStop(1, 'rgba(6, 10, 22, 0)');
    shCtx.fillStyle = shGrad;
    shCtx.fillRect(0, 0, 256, 128);
    this.arrestShadowTex = new THREE.CanvasTexture(shCanvas);
    const arrestShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 1.6),
      new THREE.MeshBasicMaterial({ map: this.arrestShadowTex, transparent: true, depthWrite: false }),
    );
    arrestShadow.rotation.x = -Math.PI / 2;
    arrestShadow.position.set(-0.18, 0.01, 0.25);
    this.arrestPropsGroup.add(arrestShadow);

    this.audio = new GameAudio(this.saveData.isMuted);

    this.scene = new THREE.Scene();
    this.fx = new GameEffects(this.scene);
    this.scene.background = new THREE.Color('#2b3058');
    this.scene.fog = new THREE.Fog('#eaad7f', 48, 178);

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);
    this.camera = new THREE.PerspectiveCamera(58, width / height, 0.25, 260);
    this.camera.position.set(0, 4.8, 8.6);

    // Initialize renderer once, detect software WebGL directly from its context
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      stencil: false,
    });
    this.isSoftwareGl = (() => {
      try {
        const gl = this.renderer.getContext();
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        return /SwiftShader|llvmpipe|softpipe/i.test(gpu);
      } catch {
        return false;
      }
    })();

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.06;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(width, height);
    container.appendChild(this.renderer.domElement);

    // Procedural studio environment reflection map for metals, glass, vehicles & golden coffee
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    this.envMapTex = envTarget.texture;
    this.scene.environment = this.envMapTex;
    this.scene.environmentIntensity = 0.55;
    roomEnv.dispose();
    pmremGenerator.dispose();

    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost, false);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored, false);

    const maxAniso = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 16);
    this.textures = createProceduralTextures(maxAniso);
    this.shared = createSharedAssets(this.textures);
    this.newObstacleAssets = createNewObstacleAssets(maxAniso);

    this.setupLighting();
    this.buildEnvironment();
    this.initPools();

    this.playerRig = createPlayerCharacter(this.textures, this.shared);
    this.secretTorsoFrontMat.map = this.textures.secretTorsoFront;
    this.secretTorsoBackMat.map = this.textures.secretTorsoBack;
    this.secretSignFaceMat.map = this.textures.secretSign;
    this.coffeeMagnet.attachTo(this.playerRig.root);
    this.applySkinVisuals(this.activeSkin);
    this.scene.add(this.playerRig.root);

    this.soldierRig = createPoliceOfficerChaser(this.textures, this.shared);
    this.soldierRig.root.position.set(0, 0, this.soldierGap);
    this.scene.add(this.soldierRig.root);

    // Glowing lavender floor spotlight pedestal shown beneath the runner in the Skins showcase
    const pedCanvas = document.createElement('canvas');
    pedCanvas.width = 256;
    pedCanvas.height = 256;
    const pedCtx = pedCanvas.getContext('2d')!;
    const pedGrad = pedCtx.createRadialGradient(128, 128, 12, 128, 128, 120);
    pedGrad.addColorStop(0, 'rgba(226, 222, 255, 0.85)');
    pedGrad.addColorStop(0.45, 'rgba(139, 124, 246, 0.42)');
    pedGrad.addColorStop(0.78, 'rgba(99, 102, 241, 0.14)');
    pedGrad.addColorStop(1, 'rgba(99, 102, 241, 0)');
    pedCtx.fillStyle = pedGrad;
    pedCtx.fillRect(0, 0, 256, 256);
    this.previewPedestalTex = new THREE.CanvasTexture(pedCanvas);
    this.previewPedestal = new THREE.Mesh(
      new THREE.PlaneGeometry(3.4, 3.4),
      new THREE.MeshBasicMaterial({
        map: this.previewPedestalTex,
        transparent: true,
        depthWrite: false,
      }),
    );
    this.previewPedestal.rotation.x = -Math.PI / 2;
    this.previewPedestal.position.set(0, 0.04, 0);
    this.previewPedestal.visible = false;
    this.scene.add(this.previewPedestal);

    this.applySceneQualityPass(maxAniso);
    this.seedInitialShowcase();
    this.applyResponsiveCamera(width, height, true);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    this.lastFrameTime = performance.now();
    this.pushHud(true);
    this.scheduleNextFrame();
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.webglError = true;
    this.pushHud(true);
  };

  private handleContextRestored = () => {
    this.webglError = false;
    this.pushHud(true);
  };

  private setupLighting(): void {
    // Soft cool-blue rim/fill from behind camera so runner's back, vehicles & police vest stay crisp.
    // Main warm sunset hemisphere + shadow-casting directional sun are provided inside AyalonEnvironment.
    const fill = new THREE.DirectionalLight('#bdd6ff', 0.78);
    fill.position.set(-12, 14, 22);
    this.scene.add(fill);
  }

  private applySceneQualityPass(maxAniso: number): void {
    const upgradedTextures = new Set<THREE.Texture>();
    const bumpTex = (tex: THREE.Texture | null | undefined) => {
      if (!tex || upgradedTextures.has(tex)) return;
      upgradedTextures.add(tex);
      if (tex.anisotropy < maxAniso) {
        tex.anisotropy = maxAniso;
        tex.needsUpdate = true;
      }
    };

    const castShadowSkip = new Set<THREE.Object3D>([
      this.previewPedestal,
      ...this.particlePool.map((p) => p.mesh),
    ]);

    this.scene.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh)) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      let hasLitMaterial = false;
      let isTranslucentOverlay = false;

      for (const mat of mats) {
        if (!mat) continue;
        if (mat instanceof THREE.MeshStandardMaterial || mat instanceof THREE.MeshLambertMaterial || mat instanceof THREE.MeshPhongMaterial) {
          hasLitMaterial = true;
          bumpTex(mat.map);
          bumpTex(mat.emissiveMap);
          if ('normalMap' in mat) bumpTex(mat.normalMap);
          if ('roughnessMap' in mat) bumpTex(mat.roughnessMap);
          if ('metalnessMap' in mat) bumpTex(mat.metalnessMap);
          if (mat.transparent && !mat.depthWrite) isTranslucentOverlay = true;
        } else if (mat instanceof THREE.MeshBasicMaterial) {
          bumpTex(mat.map);
          if (mat.transparent && !mat.depthWrite) isTranslucentOverlay = true;
        }
      }

      if (!hasLitMaterial || isTranslucentOverlay || castShadowSkip.has(obj)) return;

      const isFlatPlane = obj.geometry instanceof THREE.PlaneGeometry;
      if (isFlatPlane && Math.abs(obj.rotation.x + Math.PI / 2) < 0.1) {
        // Horizontal ground/road/sidewalk planes receive soft shadows without self-casting
        obj.receiveShadow = true;
        obj.castShadow = false;
      } else if (!isFlatPlane) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
  }

  private buildEnvironment(): void {
    // Glowing twilight-to-golden-sunset sky backdrop (unaffected by fog or ACES dimming!)
    const skyBackdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(380, 215),
      new THREE.MeshBasicMaterial({
        map: this.textures.sunsetSky,
        fog: false,
        depthWrite: false,
        toneMapped: false,
      }),
    );
    skyBackdrop.position.set(0, 62, -172);
    this.scene.add(skyBackdrop);

    // 4-lane Low-Poly Ayalon highway with yellow נת"צ lane, raised tiled sidewalks,
    // guardrails, street lamps, palms, bushes, trash bins, Israeli stilt buildings & clouds
    this.ayalonEnv = new AyalonEnvironment(this.scene);

    // Ambient Tel Aviv street cat on right sidewalk and flock of 8 pigeons above highway (purely visual)
    this.ambientLife = new AmbientLifeManager(this.scene, {
      rightSidewalkX: ROAD_WIDTH / 2 + 2.2,
      sidewalkY: SIDEWALK_HEIGHT,
      roadLength: 120,
    });

    // Distant twilight Tel Aviv skyline silhouettes framing the glowing sunset
    const skylineSpecs: Array<[number, number, number, number, number]> = [
      [-48, 38, 18, -148, 0x5c4363],
      [-28, 52, 16, -155, 0x6b4b6e],
      [-12, 34, 14, -158, 0x865d75],
      [16, 44, 16, -156, 0x7b536f],
      [34, 58, 18, -150, 0x593f5f],
      [54, 40, 18, -146, 0x523b5a],
    ];
    for (const [x, h, w, z, color] of skylineSpecs) {
      const tower = createDistantSkylineTower(w, h, 14, color);
      tower.position.set(x, h / 2 - 1, z);
      this.scene.add(tower);
    }

    for (let i = 0; i < 3; i++) {
      const sign = createOverheadSign(this.textures, i);
      sign.position.set(0, 0, -28 - i * 54);
      this.scene.add(sign);
      this.scenery.push({ mesh: sign, z: sign.position.z });
    }
  }

  private initPools(): void {
    // Pool stationary police cars (jump over!)
    for (let i = 0; i < 10; i++) {
      const ph = createPoliceCar(this.textures, this.shared);
      ph.root.visible = false;
      this.scene.add(ph.root);
      this.policePool.push({
        active: false,
        kind: 'police',
        dodgeMode: OBSTACLE_RULES.car,
        mesh: ph.root,
        policeHandle: ph,
        lane: 0,
        z: 999,
        halfW: 0.98,
        halfD: 0.62,
        height: POLICE_CAR_HEIGHT,
        clearHeight: POLICE_CAR_HEIGHT - 0.25,
        clearanceBottom: 0,
        hit: false,
      });
    }

    // Pool overhead "עבודות בכביש" gantries (slide under!)
    for (let i = 0; i < 10; i++) {
      const mesh = createHighGantryBarrier(this.shared);
      mesh.visible = false;
      this.scene.add(mesh);
      this.gantryPool.push({
        active: false,
        kind: 'gantry',
        dodgeMode: OBSTACLE_RULES.barrier,
        mesh,
        lane: 0,
        z: 999,
        halfW: 0.96,
        halfD: 0.36,
        height: 2.65,
        clearHeight: 0,
        clearanceBottom: 1.32,
        hit: false,
      });
    }

    // Pool tall impassable concrete walls (lane change only!)
    for (let i = 0; i < 8; i++) {
      const mesh = createWallBarrier(this.shared);
      mesh.visible = false;
      this.scene.add(mesh);
      this.wallPool.push({
        active: false,
        kind: 'wall',
        dodgeMode: OBSTACLE_RULES.wall,
        mesh,
        lane: 0,
        z: 999,
        halfW: 0.96,
        halfD: 0.42,
        height: WALL_HEIGHT,
        clearHeight: 0,
        clearanceBottom: 0,
        hit: false,
      });
    }

    // Pool staggered orange traffic cone clusters (jump over!)
    for (let i = 0; i < 10; i++) {
      const mesh = createConesObstacle(this.shared, this.newObstacleAssets);
      mesh.visible = false;
      this.scene.add(mesh);
      this.conesPool.push({
        active: false,
        kind: 'cones',
        dodgeMode: OBSTACLE_RULES.cones,
        mesh,
        lane: 0,
        z: 999,
        halfW: 0.94,
        halfD: 0.62,
        height: 0.82,
        clearHeight: 0.72,
        clearanceBottom: 0,
        hit: false,
      });
    }

    // Pool cracked asphalt potholes with warning cones (jump over!)
    for (let i = 0; i < 8; i++) {
      const mesh = createPotholeObstacle(this.newObstacleAssets);
      mesh.visible = false;
      this.scene.add(mesh);
      this.potholePool.push({
        active: false,
        kind: 'pothole',
        dodgeMode: OBSTACLE_RULES.pothole,
        mesh,
        lane: 0,
        z: 999,
        halfW: 0.92,
        halfD: 0.82,
        height: 0.52,
        clearHeight: 0.45,
        clearanceBottom: 0,
        hit: false,
      });
    }

    // Pool yellow construction dump trucks (lane change only!)
    for (let i = 0; i < 8; i++) {
      const th = createConstructionTruckObstacle(this.shared);
      th.root.visible = false;
      this.scene.add(th.root);
      this.truckPool.push({
        active: false,
        kind: 'truck',
        dodgeMode: OBSTACLE_RULES.truck,
        mesh: th.root,
        truckHandle: th,
        lane: 0,
        z: 999,
        halfW: 0.98,
        halfD: 2.05,
        height: 2.45,
        clearHeight: 0,
        clearanceBottom: 0,
        hit: false,
      });
    }

    // Pool red-and-white striped high barrier gates (slide under!)
    for (let i = 0; i < 8; i++) {
      const mesh = createHighGateObstacle(this.shared, this.newObstacleAssets);
      mesh.visible = false;
      this.scene.add(mesh);
      this.highGatePool.push({
        active: false,
        kind: 'highGate',
        dodgeMode: OBSTACLE_RULES.highGate,
        mesh,
        lane: 0,
        z: 999,
        halfW: 0.98,
        halfD: 0.34,
        height: 2.25,
        clearHeight: 0,
        clearanceBottom: 1.32,
        hit: false,
      });
    }

    // Pool Israeli green-and-white buses (נת"צ lane only — lane change only, cannot jump/slide!)
    for (let i = 0; i < 6; i++) {
      const mesh = createIsraeliBusMesh();
      mesh.visible = false;
      this.scene.add(mesh);
      this.busPool.push({
        active: false,
        kind: 'bus',
        dodgeMode: OBSTACLE_RULES.bus,
        mesh,
        lane: BUS_LANE_INDEX,
        z: 999,
        halfW: 1.18,
        halfD: 4.04,
        height: 3.22,
        clearHeight: 0,
        clearanceBottom: 0,
        hit: false,
      });
    }

    // Pool Israeli green-and-white minibuses (נת"צ lane only — lane change only, cannot jump/slide!)
    for (let i = 0; i < 6; i++) {
      const mesh = createMinibusMesh();
      mesh.visible = false;
      this.scene.add(mesh);
      this.minibusPool.push({
        active: false,
        kind: 'minibus',
        dodgeMode: OBSTACLE_RULES.minibus,
        mesh,
        lane: BUS_LANE_INDEX,
        z: 999,
        halfW: 1.08,
        halfD: 2.75,
        height: 2.65,
        clearHeight: 0,
        clearanceBottom: 0,
        hit: false,
      });
    }

    // Pool Israeli white sedan taxis (נת"צ lane only — jumpable over TAXI_JUMP_CLEAR_HEIGHT!)
    for (let i = 0; i < 8; i++) {
      const mesh = createTaxiMesh();
      mesh.visible = false;
      this.scene.add(mesh);
      this.taxiPool.push({
        active: false,
        kind: 'taxi',
        dodgeMode: OBSTACLE_RULES.taxi,
        mesh,
        lane: BUS_LANE_INDEX,
        z: 999,
        halfW: 1.0,
        halfD: 2.18,
        height: 1.56,
        clearHeight: TAXI_JUMP_CLEAR_HEIGHT,
        clearanceBottom: 0,
        hit: false,
      });
    }

    this.allObstaclePools = [
      this.policePool,
      this.gantryPool,
      this.wallPool,
      this.conesPool,
      this.potholePool,
      this.truckPool,
      this.highGatePool,
      this.busPool,
      this.minibusPool,
      this.taxiPool,
    ];

    // Pool coffee cups
    for (let i = 0; i < 52; i++) {
      const mesh = createCoffeeCup(this.shared);
      mesh.visible = false;
      this.scene.add(mesh);
      this.coffeePool.push({ active: false, mesh, x: 0, y: 1, z: 999, phase: i * 0.45 });
    }

    // Pool rare golden coffee cups
    for (let i = 0; i < 2; i++) {
      const instance = createGoldenCoffeeMesh();
      instance.group.visible = false;
      this.scene.add(instance.group);
      this.goldenCoffeePool.push({ active: false, instance, x: 0, z: 999 });
    }

    // Pool power-ups
    for (let i = 0; i < 4; i++) {
      const type: PowerUpType = i % 2 === 0 ? 'magnet' : 'shield';
      const mesh = createPowerUpMesh(type, this.shared);
      mesh.visible = false;
      this.scene.add(mesh);
      this.powerUpPool.push({ active: false, type, mesh, x: 0, y: 1.35, z: 999 });
    }

    // Pool burst particles
    for (let i = 0; i < 36; i++) {
      const mesh = new THREE.Mesh(this.particleGeo, this.particleMatCoffee);
      mesh.visible = false;
      this.scene.add(mesh);
      this.particlePool.push({ active: false, mesh, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.4 });
    }
  }

  private resetPools(): void {
    this.knockback.clear();
    for (const pool of this.allObstaclePools) {
      for (const o of pool) {
        o.active = false;
        o.mesh.visible = false;
        o.mesh.rotation.set(0, 0, 0);
      }
    }
    for (const c of this.coffeePool) {
      c.active = false;
      c.mesh.visible = false;
    }
    for (const g of this.goldenCoffeePool) {
      g.active = false;
      g.instance.group.visible = false;
    }
    for (const p of this.powerUpPool) {
      p.active = false;
      p.mesh.visible = false;
    }
    for (const pt of this.particlePool) {
      pt.active = false;
      pt.mesh.visible = false;
    }
  }

  private getPoolForKind(kind: ObstacleKind): PooledObstacle[] {
    switch (kind) {
      case 'police':
        return this.policePool;
      case 'gantry':
        return this.gantryPool;
      case 'wall':
        return this.wallPool;
      case 'cones':
        return this.conesPool;
      case 'pothole':
        return this.potholePool;
      case 'truck':
        return this.truckPool;
      case 'highGate':
        return this.highGatePool;
      case 'bus':
        return this.busPool;
      case 'minibus':
        return this.minibusPool;
      case 'taxi':
        return this.taxiPool;
    }
  }

  private activateObstacle(kind: ObstacleKind, lane: number, z: number): PooledObstacle | null {
    const pool = this.getPoolForKind(kind);
    const picked = pool.find((o) => !o.active);
    if (!picked) return null;
    picked.active = true;
    picked.dodgeMode = OBSTACLE_RULES[mapKindToType(kind)];
    picked.lane = lane;
    picked.z = z;
    picked.hit = false;
    picked.mesh.position.set(LANE_POSITIONS[lane], 0, z);
    picked.mesh.rotation.set(0, 0, 0);
    if (kind === 'bus') {
      updateBusDestinationSign(picked.mesh);
    }
    picked.mesh.visible = true;
    return picked;
  }

  private spawnCoffee(x: number, y: number, z: number): void {
    const c = this.coffeePool.find((item) => !item.active);
    if (!c) return;
    c.active = true;
    c.x = x;
    c.y = y;
    c.z = z;
    c.phase = z * 0.25;
    c.mesh.position.set(x, y, z);
    c.mesh.visible = true;
  }

  private spawnCoffeeLine(lane: number, y: number, startZ: number, count: number, spacing: number): void {
    const x = LANE_POSITIONS[lane];
    for (let i = 0; i < count; i++) {
      this.spawnCoffee(x, y, startZ - i * spacing);
    }
  }

  private randomPowerUpInterval(): number {
    return 15 + Math.random() * 15;
  }

  private spawnGoldenCoffee(lane: number, z: number): void {
    const slot = this.goldenCoffeePool.find((item) => !item.active);
    if (!slot) return;
    slot.active = true;
    slot.x = LANE_POSITIONS[lane];
    slot.z = z;
    slot.instance.baseY = 0.35;
    slot.instance.age = 0;
    slot.instance.group.position.set(slot.x, 0.35, z);
    slot.instance.group.visible = true;
  }

  private spawnPowerUp(lane: number, y: number, z: number): void {
    const desiredType: PowerUpType = Math.random() > 0.48 ? 'magnet' : 'shield';
    const p = this.powerUpPool.find((item) => !item.active && item.type === desiredType) || this.powerUpPool.find((item) => !item.active);
    if (!p) return;
    p.active = true;
    p.x = LANE_POSITIONS[lane];
    p.y = y;
    p.z = z;
    p.mesh.position.set(p.x, y, z);
    p.mesh.visible = true;
  }

  private spawnBurst(x: number, y: number, z: number, count: number, mat: THREE.MeshBasicMaterial): void {
    let spawned = 0;
    for (const pt of this.particlePool) {
      if (pt.active) continue;
      pt.active = true;
      pt.life = 0;
      pt.maxLife = 0.28 + Math.random() * 0.2;
      pt.vx = (Math.random() - 0.5) * 6.0;
      pt.vy = 2.2 + Math.random() * 4.5;
      pt.vz = (Math.random() - 0.5) * 4.5;
      pt.mesh.material = mat;
      pt.mesh.position.set(x, y, z);
      pt.mesh.scale.setScalar(0.85);
      pt.mesh.visible = true;
      spawned++;
      if (spawned >= count) break;
    }
  }

  private seedInitialShowcase(): void {
    this.resetPools();
    // 4-lane sunset showcase: 3 regular lanes (0, 1, 2) + yellow Natatz bus lane (3) on the right
    this.spawnCoffeeLine(1, 0.72, -8, 4, 2.5);
    this.spawnCoffee(LANE_POSITIONS[2], 0.72, -10.5);
    this.spawnCoffee(LANE_POSITIONS[BUS_LANE_INDEX], 0.72, -9.5);
    this.activateObstacle('police', 0, -18);
    this.activateObstacle('wall', 2, -32);
    this.activateObstacle('bus', BUS_LANE_INDEX, -19.5);
    this.spawnZ = -48;
  }

  private getMinSafeGap(_speed?: number): number {
    return this.speedCtrl.getObstacleGap();
  }

  private pickObstacleKindForLane(laneIndex: number): ObstacleKind {
    return mapTypeToKind(pickObstacleForLane(laneIndex));
  }

  /**
   * Single safety validator guaranteeing every wave has:
   * - At most 2 blocked lanes (at least 1 completely open lane)
   * - Speed-scaled safe spacing from the previous wave
   * - No impossible outer-to-outer zigzag (doubles safe gap when switching 0 <-> 2)
   */
  private validateWave(
    candidates: Array<{ lane: number; kind: ObstacleKind }>,
    preferredOpenLane: number,
    proposedZ: number,
  ): { blocked: Array<{ lane: number; kind: ObstacleKind }>; openLane: number; z: number } {
    const unique: Array<{ lane: number; kind: ObstacleKind }> = [];
    const seen = new Set<number>();
    for (const item of candidates) {
      if (item.lane < 0 || item.lane >= LANE_POSITIONS.length || seen.has(item.lane)) continue;
      if (!canSpawnObstacleInLane(mapKindToType(item.kind), item.lane)) continue;
      seen.add(item.lane);
      unique.push(item);
    }

    // Rule 1: Never block all 4 lanes — keep at most 3 obstacles and always leave >= 1 lane open.
    const blocked = unique.filter((item) => item.lane !== preferredOpenLane).slice(0, LANE_POSITIONS.length - 1);
    const blockedSet = new Set(blocked.map((item) => item.lane));
    let openLane = preferredOpenLane;
    if (blockedSet.has(openLane)) {
      const free = [0, 1, 2, 3].find((l) => !blockedSet.has(l));
      if (free !== undefined) {
        openLane = free;
      } else {
        const dropped = blocked.pop();
        openLane = dropped ? dropped.lane : 1;
      }
    }

    // Rule 2 & 3: Scale safe gap with current speed and widen it for multi-lane jumps across 4 lanes.
    let minGap = this.getMinSafeGap(this.speed);
    if (this.lastOpenLane !== null) {
      const laneJump = Math.abs(openLane - this.lastOpenLane);
      if (laneJump >= 3) {
        minGap *= 2.2;
      } else if (laneJump === 2) {
        minGap *= 1.65;
      }
    }

    const z = this.lastWaveZ === null ? proposedZ : Math.min(proposedZ, this.lastWaveZ - minGap);
    return { blocked, openLane, z };
  }

  private getMinActiveBusLaneZ(): number | null {
    let minZ: number | null = null;
    const pools = [this.busPool, this.minibusPool, this.taxiPool];
    for (const pool of pools) {
      for (const item of pool) {
        if (item.active && item.lane === BUS_LANE_INDEX) {
          if (minZ === null || item.z < minZ) {
            minZ = item.z;
          }
        }
      }
    }
    return minZ;
  }

  private canSpawnInBusLaneAt(z: number): boolean {
    const pools = [this.busPool, this.minibusPool, this.taxiPool];
    for (const pool of pools) {
      for (const item of pool) {
        if (item.active && item.lane === BUS_LANE_INDEX && Math.abs(item.z - z) < MIN_TRANSIT_GAP_Z) {
          return false;
        }
      }
    }
    return true;
  }

  private spawnWave(proposedZ: number): number {
    this.waveCount++;

    // Estimate the run timestamp when the player will reach this wave so even pre-spawned waves stay fair.
    const estimatedTime = this.runTime + Math.max(0, -proposedZ) / Math.max(this.speed, 1);

    // Rule 4: Calm first 5 seconds with 1 regular obstacle per wave, then up to 2 across regular lanes (0, 1, 2).
    let obstacleCount = 1;
    if (estimatedTime >= 5) {
      const progress = Math.min(1, (estimatedTime - 5) / 50);
      const r = Math.random();
      if (r < 0.35 + progress * 0.5) {
        obstacleCount = 2;
      }
    }

    // Keep at least one regular lane (0, 1, 2) open even while lane 3 (נת"צ) runs dense transit traffic.
    let candidateOpen = this.waveCount === 1 ? 1 : Math.floor(Math.random() * 3);
    if (
      this.waveCount > 1 &&
      this.lastOpenLane !== null &&
      this.lastOpenLane < 3 &&
      Math.abs(candidateOpen - this.lastOpenLane) >= 2 &&
      Math.random() < 0.45
    ) {
      candidateOpen = 1;
    }

    const otherRegularLanes = [0, 1, 2].filter((l) => l !== candidateOpen).sort(() => Math.random() - 0.5);
    const rawBlocked: Array<{ lane: number; kind: ObstacleKind }> = otherRegularLanes
      .slice(0, obstacleCount)
      .map((lane) => ({ lane, kind: this.pickObstacleKindForLane(lane) }));

    const { blocked, openLane, z } = this.validateWave(rawBlocked, candidateOpen, proposedZ);
    this.lastOpenLane = openLane;
    this.lastWaveZ = z;

    for (const item of blocked) {
      this.activateObstacle(item.kind, item.lane, z);
    }

    // Public transit lane (נת"צ, index 3): 95% wave chance, transit vehicles only (40/35/25), >= 16m gap.
    if (Math.random() < BUS_LANE_WAVE_SPAWN_CHANCE && this.canSpawnInBusLaneAt(z)) {
      this.activateObstacle(mapTypeToKind(pickTransitVehicle()), BUS_LANE_INDEX, z);
    }

    // Rule 5: Coffee rows always guide cleanly through the open lane, never straight into an obstacle.
    if (this.waveCount === 1 || Math.random() < 0.78) {
      this.spawnCoffeeLine(openLane, 0.95, z + 4.8, 5, 2.4);
    }

    const waveEta = this.runTime + Math.max(0, -z) / Math.max(this.speed, 1);
    if (waveEta >= this.nextPowerUpTime) {
      this.spawnPowerUp(openLane, 1.35, z - 8.5);
      this.nextPowerUpTime = waveEta + this.randomPowerUpInterval();
    }

    return z;
  }

  public start(): void {
    this.audio.unlock();
    this.audio.setMusicActive(true);
    this.resetPools();

    this.phase = 'playing';
    this.score = 0;
    this.coffeesCollected = 0;
    this.speedCtrl.reset();
    this.bibiEvent.resetRun();
    this.crashAnim.reset(this.playerRig, this.soldierRig);
    this.fx.clear();
    this.applySkinVisuals(this.activeSkin);
    this.runPhase = 0;
    this.distance = 0;
    this.runTime = 0;
    this.speed = this.speedCtrl.getSpeed();
    this.caughtReason = null;
    this.newRecord = false;
    this.liveRecordShown = false;

    this.lane = 1;
    this.playerX = LANE_POSITIONS[1];
    this.playerY = PLAYER_BASE_Y;
    this.playerVelY = 0;
    this.isJumping = false;
    this.isSliding = false;
    this.slideTimer = 0;
    this.jumpBufferTimer = 0;
    this.stumbleTimer = 0;
    this.invulnTimer = 0;
    this.soldierGap = 4.5;
    this.soldierX = LANE_POSITIONS[1];
    this.magnetTimer = this.starterMagnets > 0 ? this.getMagnetDuration() : 0;
    let consumedStarter = false;
    if (this.starterMagnets > 0) {
      this.starterMagnets--;
      consumedStarter = true;
    }
    this.shieldActive = this.starterShields > 0;
    if (this.starterShields > 0) {
      this.starterShields--;
      consumedStarter = true;
    }
    if (consumedStarter) {
      this.saveData = {
        ...this.saveData,
        starterMagnets: this.starterMagnets,
        starterShields: this.starterShields,
      };
      saveGameData(this.saveData);
      this.onSaveChange?.(this.saveData);
    }
    this.playerRig.shieldController?.setActive(this.shieldActive, true);
    if (this.playerRig.shieldAura) this.playerRig.shieldAura.visible = this.shieldActive;
    if (this.magnetTimer > 0) {
      this.coffeeMagnet.activate(this.magnetTimer);
    } else {
      this.coffeeMagnet.deactivate();
    }
    this.playerRig.root.visible = true;
    this.soldierRig.root.visible = true;
    this.onArrestImage?.(null);
    this.waveCount = 0;
    this.lastOpenLane = 1;
    this.lastWaveZ = null;
    this.nextPowerUpTime = this.randomPowerUpInterval();
    this.goldenSpawner.reset();
    this.busLaneTimer.reset();
    this.ambientLife.reset();

    // Seed calm, single-obstacle opening waves guided by coffee rows in the open lane.
    this.spawnZ = -24;
    while (this.spawnZ > -108) {
      this.spawnZ = this.spawnWave(this.spawnZ) - this.getMinSafeGap(this.speed);
    }

    this.audio.playWhistle(0.05, 0.22);
    this.pushHud(true);
  }

  public pause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.audio.setMusicActive(false);
      this.pushHud(true);
    }
  }

  public resume(): void {
    if (this.phase === 'paused') {
      this.phase = 'playing';
      this.lastFrameTime = performance.now();
      this.audio.setMusicActive(true);
      this.pushHud(true);
    }
  }

  public goHome(): void {
    this.phase = 'title';
    this.audio.setMusicActive(false);
    this.shieldActive = false;
    this.playerRig.shieldController?.setActive(false, true);
    if (this.playerRig.shieldAura) this.playerRig.shieldAura.visible = false;
    this.playerRig.root.visible = true;
    this.soldierRig.root.visible = true;
    this.onArrestImage?.(null);
    this.magnetTimer = 0;
    this.coffeeMagnet.deactivate();
    this.stumbleTimer = 0;
    this.crashAnim.reset(this.playerRig, this.soldierRig);
    this.fx.clear();
    this.busLaneTimer.reset();
    this.ambientLife.reset();
    this.applySkinVisuals(this.activeSkin);
    this.playerX = LANE_POSITIONS[1];
    this.playerY = PLAYER_BASE_Y;
    this.playerRig.root.position.set(LANE_POSITIONS[1], PLAYER_BASE_Y, 0);
    this.seedInitialShowcase();
    this.pushHud(true);
  }

  private restorePlayerMaterials(): void {
    if (!this.isSecretSilhouetteApplied) return;
    this.savedPlayerMats.forEach((origMat, mesh) => {
      mesh.material = origMat;
    });
    this.isSecretSilhouetteApplied = false;
  }

  private applySecretSilhouette(mats: NonNullable<typeof this.playerRig.skinMats>): void {
    if (this.savedPlayerMats.size === 0) {
      this.playerRig.bodyGroup.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          this.savedPlayerMats.set(child, child.material);
        }
      });
    }
    this.savedPlayerMats.forEach((origMat, mesh) => {
      if (origMat === mats.torsoFrontMat) {
        mesh.material = this.secretTorsoFrontMat;
      } else if (origMat === mats.torsoBackMat) {
        mesh.material = this.secretTorsoBackMat;
      } else if (Array.isArray(origMat) && origMat.includes(mats.signFaceMat)) {
        mesh.material = [
          this.secretSilhouetteMat,
          this.secretSilhouetteMat,
          this.secretSilhouetteMat,
          this.secretSilhouetteMat,
          this.secretSignFaceMat,
          this.secretSignFaceMat,
        ];
      } else {
        mesh.material = this.secretSilhouetteMat;
      }
    });
    this.isSecretSilhouetteApplied = true;
  }

  private applySkinVisuals(skinId: SkinId): void {
    const mats = this.playerRig?.skinMats;
    if (!mats) return;
    this.restorePlayerMaterials();

    const realDef = RUNNER_SKINS.find((s) => s.id === skinId) ?? RUNNER_SKINS[0];
    const isSecretLocked = Boolean(realDef.secret) && !this.ownedSkins.includes(realDef.id);
    if (isSecretLocked) {
      // Render a pure black mystery silhouette with zero recognizable hair/face/suit traits
      mats.torsoDecalsGroup.visible = true;
      mats.beltGroup.visible = false;
      mats.ninjaSashGroup.visible = false;
      mats.chefScarfGroup.visible = false;
      mats.armCuffMeshes.forEach((mesh) => (mesh.visible = false));
      mats.wristbandMeshes.forEach((mesh) => (mesh.visible = false));
      mats.backpackGroup.visible = false;
      mats.astroPackGroup.visible = false;
      mats.astroChestGroup.visible = false;
      mats.astroStripesMeshes.forEach((m) => (m.visible = false));
      mats.turquoiseStripesMeshes.forEach((m) => (m.visible = false));
      mats.beachSandalMeshes.forEach((m) => (m.visible = false));
      mats.capGroup.visible = false;
      mats.headbandGroup.visible = false;
      mats.headbandTailsGroup.visible = false;
      mats.sportyHairGroup.visible = false;
      mats.chefHatGroup.visible = false;
      mats.beachGlassesGroup.visible = false;
      mats.richGlassesGroup.visible = false;
      mats.ninjaMaskGroup.visible = false;
      mats.astronautHelmetGroup.visible = false;
      mats.bibiHairGroup.visible = false;
      mats.hairTuftsGroup.visible = false;
      mats.ponytailGroup.visible = false;
      this.applySecretSilhouette(mats);
      return;
    }

    const def = realDef;
    const isClassic = def.id === 'classic';
    const skinToneHex = 0xe8a276;

    if (isClassic) {
      mats.torso.map = this.textures.playerShirt;
      mats.torso.color.setHex(0xffffff);
      mats.torsoDecalsGroup.visible = false;
    } else {
      mats.torso.map = null;
      mats.torso.color.setHex(def.shirtHex);
      mats.torsoFrontMat.map = this.textures.skinTorsoFront[def.id] ?? this.textures.playerShirt;
      mats.torsoBackMat.map = this.textures.skinTorsoBack[def.id] ?? this.textures.playerShirt;
      mats.torsoFrontMat.needsUpdate = true;
      mats.torsoBackMat.needsUpdate = true;
      mats.torsoDecalsGroup.visible = true;
    }
    mats.torso.needsUpdate = true;

    mats.collar.color.setHex(def.collarHex);
    mats.pelvis.color.setHex(def.pantsHex);
    mats.belt.color.setHex(def.beltHex);

    // Belt visibility: classic, rich, turquoise show belt; chef/beach/sporty/astro/ninja have custom or clean waist
    mats.beltGroup.visible = isClassic || def.id === 'rich';
    mats.ninjaSashGroup.visible = def.id === 'ninja';
    mats.chefScarfGroup.visible = def.id === 'chef';

    // Upper arms / shoulders: sleeveless tank top on sporty shows bare skin arms; others match shirt/suit
    const sleeveUpperHex = def.id === 'sporty' ? skinToneHex : def.shirtHex;
    mats.sleeves.forEach((m, i) => {
      // Index 0 is torsoSolidMat (shoulder cap), indices 1 & 2 are arm upper sleeves
      m.color.setHex(i === 0 ? def.shirtHex : sleeveUpperHex);
    });

    // Full long sleeves for chef, turquoise, rich, ninja, astronaut & bibi; bare forearms for classic, beach & sporty
    const isLongSleeve =
      def.id === 'chef' ||
      def.id === 'turquoise' ||
      def.id === 'rich' ||
      def.id === 'ninja' ||
      def.id === 'astronaut' ||
      def.id === 'bibi';
    const lowerArmHex = isLongSleeve ? def.shirtHex : skinToneHex;
    mats.armLowers.forEach((m) => m.color.setHex(lowerArmHex));
    const handHex = def.id === 'astronaut' ? 0xf8fafc : skinToneHex;
    mats.handMats.forEach((m) => m.color.setHex(handHex));

    // Sleeve cuffs & wristbands tuned per character silhouette in turnaround sheets 1 & 2
    const cuffCfg: Record<SkinId, { show: boolean; hex: number }> = {
      classic: { show: true, hex: 0xffffff },
      sporty: { show: false, hex: 0xffffff },
      turquoise: { show: false, hex: 0xffffff },
      chef: { show: false, hex: 0xe2e8f0 },
      beach: { show: true, hex: 0x0ea5e9 },
      ninja: { show: false, hex: 0x7e22ce },
      rich: { show: false, hex: 0xeab308 },
      astronaut: { show: false, hex: 0xf97316 },
      bibi: { show: false, hex: 0xffffff },
    };
    const cc = cuffCfg[def.id];
    mats.armCuffMeshes.forEach((mesh) => (mesh.visible = cc.show));
    mats.armCuffs.forEach((m) => m.color.setHex(cc.hex));

    const showWristbands =
      isClassic ||
      def.id === 'sporty' ||
      def.id === 'ninja' ||
      def.id === 'astronaut' ||
      def.id === 'rich' ||
      def.id === 'turquoise' ||
      def.id === 'bibi';
    mats.wristbandMeshes.forEach((mesh) => (mesh.visible = showWristbands));
    const wristHex =
      def.id === 'sporty'
        ? 0xffffff
        : def.id === 'ninja'
          ? 0x9333ea
          : def.id === 'astronaut'
            ? 0x0284c7
            : def.id === 'rich'
              ? 0xeab308
              : def.id === 'turquoise'
                ? 0xf8fafc
                : def.id === 'bibi'
                  ? 0xf8fafc
                  : def.accentHex;
    mats.accents.forEach((m) => m.color.setHex(wristHex));

    // Upper & lower legs (shortLegs on sporty & beach shows bare skin calves)
    mats.legUppers.forEach((m) => m.color.setHex(def.pantsHex));
    const lowerLegColor = def.shortLegs ? skinToneHex : def.pantsHex;
    mats.legLowers.forEach((m) => m.color.setHex(lowerLegColor));

    // Shoes, soles, laces & ankle cuffs tuned per turnaround sheet
    const shoeMainHex = def.id === 'beach' ? skinToneHex : def.shoeHex;
    mats.shoes.forEach((m) => m.color.setHex(shoeMainHex));
    const soleHex =
      def.id === 'chef'
        ? 0x3b2210
        : def.id === 'beach'
          ? 0xd9a043
          : def.id === 'ninja'
            ? 0x6b21a8
            : def.id === 'rich'
              ? 0xf8fafc
              : def.id === 'astronaut'
                ? 0x0284c7
                : def.id === 'bibi'
                  ? 0x18181b
                  : 0xf8fafc;
    mats.shoeSoles.forEach((m) => m.color.setHex(soleHex));

    const laceHex =
      def.id === 'rich'
        ? 0xeab308
        : def.id === 'beach'
          ? 0xd97706
          : def.id === 'ninja'
            ? 0x9333ea
            : def.id === 'chef'
              ? 0x5c3a21
              : def.id === 'astronaut'
                ? 0xe2e8f0
                : 0xf8fafc;
    mats.shoeLacesMats.forEach((m) => m.color.setHex(laceHex));

    const ankleHex =
      def.id === 'sporty'
        ? 0xffffff
        : def.id === 'beach'
          ? skinToneHex
          : def.id === 'chef'
            ? 0x1e3a5f
            : def.id === 'ninja'
              ? 0x9333ea
              : def.id === 'rich'
                ? 0xeab308
                : def.id === 'astronaut'
                  ? 0x0284c7
                  : def.id === 'bibi'
                    ? 0x1e293b
                    : 0xf8fafc;
    mats.ankleCuffs.forEach((m) => m.color.setHex(ankleHex));

    // Cap & headband colors (solid yellow for turquoise, black+gold trim for rich, blue+white for classic)
    mats.cap.color.setHex(def.capHex);
    mats.capBrim.color.setHex(def.brimHex);
    mats.capButtonMat.color.setHex(isClassic ? 0xf8fafc : def.id === 'rich' ? 0xd4a017 : def.capHex);
    mats.capBackStrapMat.color.setHex(isClassic ? 0xf8fafc : def.id === 'rich' ? 0xd4a017 : 0x78350f);
    mats.headbandMat.color.setHex(def.capHex);

    // Swap face decal: fierce ninja eyes for ninja, mature smile for bibi, cheerful classic face for all others
    if (this.playerRig.faceMat) {
      const targetFace =
        def.id === 'ninja'
          ? this.textures.ninjaFaceFront
          : def.id === 'bibi'
            ? this.textures.bibiFaceFront
            : this.textures.playerFaceFront;
      this.playerRig.faceMat.map = targetFace;
      this.playerRig.faceMat.needsUpdate = true;
    }

    // Swap double-sided "רק ביבי" protest sign texture & matching 3D wooden/colored frame edge
    mats.signFaceMat.map = this.textures.skinSigns[def.id] ?? this.textures.sign;
    mats.signFaceMat.needsUpdate = true;
    mats.signEdgeMat.color.setHex(def.signTheme.edgeHex ?? 0x1e3a8a);

    // Distinct classic school backpack vs astronaut boxy white space pack & 3D chest module
    mats.backpackGroup.visible = isClassic;
    mats.astroPackGroup.visible = def.id === 'astronaut';
    mats.astroChestGroup.visible = def.id === 'astronaut';
    mats.astroStripesMeshes.forEach((m) => (m.visible = def.id === 'astronaut'));
    mats.turquoiseStripesMeshes.forEach((m) => (m.visible = def.id === 'turquoise'));
    mats.beachSandalMeshes.forEach((m) => (m.visible = def.id === 'beach'));

    // Toggle 3D headwear & face accessories (ponytail ONLY on classic!)
    mats.capGroup.visible = def.accessory === 'cap' || def.accessory === 'rich';
    mats.headbandGroup.visible = def.accessory === 'headband' || def.accessory === 'ninja';
    mats.headbandTailsGroup.visible = def.id === 'ninja';
    mats.sportyHairGroup.visible = def.id === 'sporty';
    mats.chefHatGroup.visible = def.accessory === 'chef';
    mats.beachGlassesGroup.visible = def.accessory === 'beach';
    mats.richGlassesGroup.visible = def.accessory === 'rich';
    mats.ninjaMaskGroup.visible = def.accessory === 'ninja';
    mats.astronautHelmetGroup.visible = def.accessory === 'astronaut';
    mats.bibiHairGroup.visible = def.accessory === 'bibi';
    mats.hairTuftsGroup.visible =
      def.accessory !== 'ninja' && def.accessory !== 'astronaut' && def.accessory !== 'bibi';
    mats.ponytailGroup.visible = isClassic;
  }

  public setSkinShowcase(active: boolean, skinId?: SkinId): void {
    if (this.previewMode === active) {
      if (active && skinId) this.setPreviewSkin(skinId);
      return;
    }
    this.previewMode = active;
    if (active) {
      this.previewSkinId = skinId ?? this.activeSkin;
      this.previewPop = 0.85;
      this.soldierRig.root.visible = false;
      this.previewPedestal.visible = true;
      // Temporarily hide road obstacles/coffees so the live sunset highway shines cleanly behind the hero
      this.previewPoolVisibility = [
        ...this.allObstaclePools.flatMap((pool) => pool.map((o) => o.mesh.visible)),
        ...this.coffeePool.map((c) => c.mesh.visible),
      ];
      this.allObstaclePools.forEach((pool) => pool.forEach((o) => (o.mesh.visible = false)));
      this.coffeePool.forEach((c) => (c.mesh.visible = false));
      this.applySkinVisuals(this.previewSkinId);
    } else {
      this.soldierRig.root.visible = true;
      this.previewPedestal.visible = false;
      this.playerRig.root.rotation.y = 0;
      this.playerRig.root.scale.setScalar(1);
      // Restore showcase visibility
      let idx = 0;
      this.allObstaclePools.forEach((pool) =>
        pool.forEach((o) => (o.mesh.visible = this.previewPoolVisibility[idx++] ?? false)),
      );
      this.coffeePool.forEach((c) => (c.mesh.visible = this.previewPoolVisibility[idx++] ?? false));
      this.applySkinVisuals(this.activeSkin);
    }
  }

  public setPreviewSkin(skinId: SkinId): void {
    this.previewSkinId = skinId;
    if (this.previewMode) {
      this.previewPop = 0.7;
      this.applySkinVisuals(skinId);
    }
  }

  private renderNextSkinPortrait(): void {
    if (this.portraitIndex >= RUNNER_SKINS.length) return;
    const skin = RUNNER_SKINS[this.portraitIndex++];
    const p = this.playerRig;

    // Save current rig transform & pose
    const prevParent = p.root.parent;
    const prevPos = p.root.position.clone();
    const prevRotY = p.root.rotation.y;
    const prevScale = p.root.scale.clone();
    const prevShadowVis = p.shadow.visible;
    const prevAuraVis = p.shieldAura?.visible ?? false;
    const prevMagVis = this.coffeeMagnet.group.visible;
    const prevBodyY = p.bodyGroup.position.y;
    const prevBodyRotX = p.bodyGroup.rotation.x;
    const prevBodyRotZ = p.bodyGroup.rotation.z;
    const prevLL = p.leftLeg.rotation.x;
    const prevRL = p.rightLeg.rotation.x;
    const prevLA = p.leftArm.rotation.x;
    const prevRAx = p.rightArm.rotation.x;
    const prevRAz = p.rightArm.rotation.z;
    const prevSPx = p.signPivot?.rotation.x ?? 0;
    const prevSPz = p.signPivot?.rotation.z ?? 0;

    // Stage heroic joyful front-facing pose holding the themed "רק ביבי" sign high to the left
    this.applySkinVisuals(skin.id);
    this.portraitScene.add(p.root);
    p.root.position.set(0, 0, 0);
    p.root.rotation.y = Math.PI + 0.12;
    p.root.scale.setScalar(1);
    p.shadow.visible = false;
    if (p.shieldAura) p.shieldAura.visible = false;
    this.coffeeMagnet.group.visible = false;
    p.bodyGroup.position.y = 0.08;
    p.bodyGroup.rotation.set(0.06, 0, 0);
    p.leftLeg.rotation.x = 0.42;
    p.rightLeg.rotation.x = -0.34;
    p.leftArm.rotation.x = -0.45;
    p.rightArm.rotation.x = -2.42;
    p.rightArm.rotation.z = -0.36;
    if (p.signPivot) {
      p.signPivot.rotation.x = 2.42;
      p.signPivot.rotation.z = 0.16;
    }

    const prevRT = this.renderer.getRenderTarget();
    const prevClearColor = this.renderer.getClearColor(new THREE.Color());
    const prevClearAlpha = this.renderer.getClearAlpha();

    this.renderer.setRenderTarget(this.portraitRT);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.clear(true, true, false);
    this.renderer.render(this.portraitScene, this.portraitCam);

    const pW = this.portraitCanvas.width;
    const pH = this.portraitCanvas.height;
    this.renderer.readRenderTargetPixels(this.portraitRT, 0, 0, pW, pH, this.portraitBuffer);

    this.renderer.setRenderTarget(prevRT);
    this.renderer.setClearColor(prevClearColor, prevClearAlpha);

    // Flip vertically and convert linear RGB -> sRGB so colors match the live scene identically
    const imgData = this.portraitCtx.createImageData(pW, pH);
    const dst = imgData.data;
    const src = this.portraitBuffer;
    const lut = this.portraitLinearToSrgb;
    for (let y = 0; y < pH; y++) {
      const srcRow = (pH - 1 - y) * pW * 4;
      const dstRow = y * pW * 4;
      for (let x = 0; x < pW * 4; x += 4) {
        const a = src[srcRow + x + 3];
        dst[dstRow + x] = lut[src[srcRow + x]];
        dst[dstRow + x + 1] = lut[src[srcRow + x + 1]];
        dst[dstRow + x + 2] = lut[src[srcRow + x + 2]];
        dst[dstRow + x + 3] = a;
      }
    }
    this.portraitCtx.putImageData(imgData, 0, 0);
    this.portraits[skin.id] = this.portraitCanvas.toDataURL('image/png');

    // Restore player rig back into main scene immediately
    if (prevParent) prevParent.add(p.root);
    else this.scene.add(p.root);
    p.root.position.copy(prevPos);
    p.root.rotation.y = prevRotY;
    p.root.scale.copy(prevScale);
    p.shadow.visible = prevShadowVis;
    if (p.shieldAura) p.shieldAura.visible = prevAuraVis;
    this.coffeeMagnet.group.visible = prevMagVis;
    p.bodyGroup.position.y = prevBodyY;
    p.bodyGroup.rotation.set(prevBodyRotX, 0, prevBodyRotZ);
    p.leftLeg.rotation.x = prevLL;
    p.rightLeg.rotation.x = prevRL;
    p.leftArm.rotation.x = prevLA;
    p.rightArm.rotation.x = prevRAx;
    p.rightArm.rotation.z = prevRAz;
    if (p.signPivot) {
      p.signPivot.rotation.x = prevSPx;
      p.signPivot.rotation.z = prevSPz;
    }
    this.applySkinVisuals(this.previewMode ? this.previewSkinId : this.activeSkin);

    this.onPortraitsUpdate?.({ ...this.portraits });
  }

  public selectOrBuySkin(skinId: SkinId): boolean {
    const def = RUNNER_SKINS.find((s) => s.id === skinId);
    if (!def) return false;
    if (!this.ownedSkins.includes(skinId)) {
      if (def.secret) return false;
      const res = purchaseSkin(skinId, def.cost);
      if (!res.ok) return false;
      this.saveData = res.data;
      this.totalCoffees = res.data.coffee;
      this.ownedSkins = [...res.data.unlockedSkins];
      this.activeSkin = res.data.selectedSkin;
      this.onSaveChange?.(this.saveData);
      this.audio.playPowerUp();
    } else {
      this.saveData = selectSkin(skinId);
      this.activeSkin = this.saveData.selectedSkin;
      this.onSaveChange?.(this.saveData);
      this.audio.playLaneSwitch();
    }
    this.applySkinVisuals(this.activeSkin);
    this.pushHud(true);
    return true;
  }

  public buyStarterShield(): boolean {
    const cost = 15;
    if (this.totalCoffees < cost) return false;
    this.totalCoffees -= cost;
    this.starterShields++;
    this.saveData = {
      ...this.saveData,
      coffee: this.totalCoffees,
      starterShields: this.starterShields,
    };
    saveGameData(this.saveData);
    this.onSaveChange?.(this.saveData);
    this.audio.playPowerUp();
    this.pushHud(true);
    return true;
  }

  public buyStarterMagnet(): boolean {
    const cost = 15;
    if (this.totalCoffees < cost) return false;
    this.totalCoffees -= cost;
    this.starterMagnets++;
    this.saveData = {
      ...this.saveData,
      coffee: this.totalCoffees,
      starterMagnets: this.starterMagnets,
    };
    saveGameData(this.saveData);
    this.onSaveChange?.(this.saveData);
    this.audio.playPowerUp();
    this.pushHud(true);
    return true;
  }

  public upgradeMagnet(): boolean {
    if (this.magnetLevel >= 3) return false;
    const costs = [20, 40, 60];
    const cost = costs[this.magnetLevel];
    if (this.totalCoffees < cost) return false;
    this.totalCoffees -= cost;
    this.magnetLevel++;
    this.saveData = {
      ...this.saveData,
      coffee: this.totalCoffees,
      magnetLevel: this.magnetLevel,
    };
    saveGameData(this.saveData);
    this.onSaveChange?.(this.saveData);
    this.audio.playPowerUp();
    this.pushHud(true);
    return true;
  }

  public addCoffee(amount: number): void {
    const clean = Number.isFinite(amount) ? Math.floor(amount) : 0;
    if (clean <= 0) return;
    this.totalCoffees = Math.min(100_000_000, this.totalCoffees + clean);
    this.saveData = {
      ...this.saveData,
      coffee: this.totalCoffees,
    };
    saveGameData(this.saveData);
    this.onSaveChange?.(this.saveData);
    this.audio.playPowerUp();
    this.pushHud(true);
  }

  public unlockAudio(): void {
    this.audio.unlock();
  }

  public playClick(): void {
    this.audio.unlock();
    this.audio.playClick();
  }

  private vibrate(ms = 40): void {
    if (this.audio.getMuted()) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(ms);
      }
    } catch {
      // ignore unsupported vibration APIs
    }
  }

  private triggerShake(intensity: number, duration = 0.18): void {
    this.fx.triggerShake(intensity, duration);
  }

  private checkNewRecord(): void {
    if (!this.liveRecordShown && this.bestScore > 0 && Math.floor(this.score) > this.bestScore) {
      this.liveRecordShown = true;
      this.newRecord = true;
      this.audio.playNewRecord();
      this.pushHud(true);
    }
  }

  public skipBibiEvent(): void {
    if (this.bibiEvent.skip()) {
      this.pushHud(true);
    }
  }

  public applyExternalSave(data: GameSaveData): void {
    this.saveData = data;
    this.bestScore = data.highScore;
    this.totalCoffees = data.coffee;
    this.ownedSkins = Array.from(
      new Set<SkinId>(isBibiSkinUnlocked() ? [...data.unlockedSkins, BIBI_SKIN_ID] : [...data.unlockedSkins]),
    );
    this.activeSkin = data.selectedSkin;
    this.starterShields = data.starterShields;
    this.starterMagnets = data.starterMagnets;
    this.magnetLevel = Math.min(3, Math.max(0, data.magnetLevel));
    this.audio.setMuted(data.isMuted);
    this.applySkinVisuals(this.activeSkin);
    this.pushHud(true);
  }

  public toggleMute(): void {
    this.saveData = toggleMuteSave();
    this.audio.setMuted(this.saveData.isMuted);
    this.onSaveChange?.(this.saveData);
    this.pushHud(true);
  }

  public moveLeft(): void {
    if (this.phase !== 'playing' || this.bibiEvent.isActive() || this.crashAnim.isPlaying()) return;
    if (this.lane > 0) {
      this.lane--;
      this.audio.playLaneSwitch();
    } else {
      this.triggerStumbleFeedback(0.08, false);
    }
  }

  public moveRight(): void {
    if (this.phase !== 'playing' || this.bibiEvent.isActive() || this.crashAnim.isPlaying()) return;
    if (this.lane < LANE_POSITIONS.length - 1) {
      this.lane++;
      this.audio.playLaneSwitch();
    } else {
      this.triggerStumbleFeedback(0.08, false);
    }
  }

  public jump(): void {
    if (this.phase !== 'playing' || this.bibiEvent.isActive() || this.crashAnim.isPlaying()) return;
    if (!this.isJumping && this.playerY <= PLAYER_BASE_Y + 0.16) {
      this.executeJump();
    } else {
      // Snappy jump buffering if tapped right before landing!
      this.jumpBufferTimer = 0.22;
    }
  }

  private executeJump(): void {
    this.isSliding = false;
    this.slideTimer = 0;
    this.isJumping = true;
    this.playerVelY = 13.6;
    this.jumpBufferTimer = 0;
    this.audio.playJump();
    this.fx.spawnDustPuff(this.playerRig.root.position, 5);
  }

  public slide(): void {
    if (this.phase !== 'playing' || this.bibiEvent.isActive() || this.crashAnim.isPlaying()) return;
    if (this.isJumping || this.playerY > PLAYER_BASE_Y + 0.2) {
      this.playerVelY = -30;
    }
    this.isSliding = true;
    this.slideTimer = 0.62;
    this.audio.playSlide();
    this.fx.spawnDustPuff(this.playerRig.root.position, 5);
  }

  private triggerStumbleFeedback(shake = 0.35, playSound = true): void {
    this.triggerShake(shake, playSound ? 0.18 : 0.1);
    if (playSound) {
      this.audio.playImpact();
      this.vibrate(40);
    }
  }

  private renderArrestScene(): void {
    const p = this.playerRig;
    const s = this.soldierRig;

    // Save current transforms, arm quaternions, face map & visibility
    const pParent = p.root.parent;
    const sParent = s.root.parent;
    const pPos = p.root.position.clone();
    const sPos = s.root.position.clone();
    const pRotY = p.root.rotation.y;
    const sRotY = s.root.rotation.y;
    const pScale = p.root.scale.clone();
    const sScale = s.root.scale.clone();
    const pShadowVis = p.shadow.visible;
    const sShadowVis = s.shadow.visible;
    const pAuraVis = p.shieldAura?.visible ?? false;
    const pMagVis = this.coffeeMagnet.group.visible;
    const pSignVis = p.signPivot?.visible ?? true;
    const pPrevFaceMap = p.faceMat?.map ?? null;
    const sLAQuat = s.leftArm.quaternion.clone();
    const sRAQuat = s.rightArm.quaternion.clone();
    const pLAQuat = p.leftArm.quaternion.clone();
    const pRAQuat = p.rightArm.quaternion.clone();

    // Build a visibly cracked, chipped & notched broken "רק ביבי" sign texture for the active skin
    const baseSignTex = this.textures.skinSigns[this.activeSkin] ?? this.textures.sign;
    const bsW = 512;
    const bsH = 320;
    const bsCanvas = document.createElement('canvas');
    bsCanvas.width = bsW;
    bsCanvas.height = bsH;
    const bs = bsCanvas.getContext('2d')!;
    if (baseSignTex.image) {
      bs.drawImage(baseSignTex.image as CanvasImageSource, 0, 0, bsW, bsH);
    }

    // Subtle worn scuff & crack shadow around the impact point
    const scuff = bs.createRadialGradient(212, 58, 12, 212, 72, 130);
    scuff.addColorStop(0, 'rgba(30, 24, 20, 0.34)');
    scuff.addColorStop(1, 'rgba(30, 24, 20, 0)');
    bs.fillStyle = scuff;
    bs.fillRect(0, 0, bsW, bsH);

    // Bold dark jagged crack lines radiating across the sign board
    bs.lineCap = 'round';
    bs.lineJoin = 'round';
    bs.strokeStyle = '#18181b';
    bs.lineWidth = 10;
    bs.beginPath();
    bs.moveTo(212, 66);
    bs.lineTo(192, 126);
    bs.lineTo(222, 174);
    bs.lineTo(186, 232);
    bs.lineTo(214, 320);
    bs.stroke();

    // Secondary diagonal crack splitting toward right & bottom-left
    bs.lineWidth = 6.5;
    bs.beginPath();
    bs.moveTo(194, 128);
    bs.lineTo(132, 162);
    bs.lineTo(88, 148);
    bs.moveTo(220, 174);
    bs.lineTo(286, 198);
    bs.lineTo(348, 256);
    bs.lineTo(396, 294);
    bs.stroke();

    // Thin white fracture highlight edge beside main crack
    bs.strokeStyle = 'rgba(255, 255, 255, 0.72)';
    bs.lineWidth = 3;
    bs.beginPath();
    bs.moveTo(218, 70);
    bs.lineTo(198, 126);
    bs.lineTo(228, 174);
    bs.lineTo(192, 232);
    bs.stroke();

    // Jagged bitten-out V-notch chunk missing along the top edge & corner chip
    bs.globalCompositeOperation = 'destination-out';
    bs.beginPath();
    bs.moveTo(156, 0);
    bs.lineTo(176, 48);
    bs.lineTo(202, 42);
    bs.lineTo(212, 82);
    bs.lineTo(234, 46);
    bs.lineTo(256, 54);
    bs.lineTo(276, 0);
    bs.closePath();
    bs.fill();
    // Small jagged missing chip on the top-right corner
    bs.beginPath();
    bs.moveTo(466, 0);
    bs.lineTo(512, 0);
    bs.lineTo(512, 54);
    bs.lineTo(486, 36);
    bs.lineTo(476, 22);
    bs.closePath();
    bs.fill();
    bs.globalCompositeOperation = 'source-over';

    // Crisp dark jagged edge lining along the missing top V-notch for cardboard thickness feel
    bs.strokeStyle = '#3f342b';
    bs.lineWidth = 8;
    bs.beginPath();
    bs.moveTo(156, 0);
    bs.lineTo(176, 48);
    bs.lineTo(202, 42);
    bs.lineTo(212, 82);
    bs.lineTo(234, 46);
    bs.lineTo(256, 54);
    bs.lineTo(276, 0);
    bs.stroke();

    this.arrestBrokenSignTex?.dispose();
    this.arrestBrokenSignTex = new THREE.CanvasTexture(bsCanvas);
    this.arrestBrokenSignTex.colorSpace = THREE.SRGBColorSpace;
    this.arrestSignFaceMat.map = this.arrestBrokenSignTex;
    this.arrestSignFaceMat.needsUpdate = true;
    this.applySkinVisuals(this.activeSkin);
    if (p.faceMat) {
      p.faceMat.map = this.activeSkin === 'ninja' ? this.textures.ninjaFaceFront : this.textures.playerShockedFront;
      p.faceMat.needsUpdate = true;
    }

    // Stage officer right next to the player grabbing & handcuffing their wrists in front
    this.portraitScene.add(this.arrestPropsGroup);
    this.portraitScene.add(s.root);
    this.portraitScene.add(p.root);

    s.root.visible = true;
    s.root.position.set(-0.56, 0, 0.02);
    s.root.rotation.y = Math.PI + 0.36;
    s.root.scale.setScalar(1);
    s.shadow.visible = false;
    s.bodyGroup.position.y = 0;
    s.bodyGroup.rotation.set(-0.03, 0, 0);
    s.leftLeg.rotation.x = 0.14;
    s.rightLeg.rotation.x = -0.12;

    p.root.visible = true;
    p.root.position.set(0.52, 0, 0.06);
    p.root.rotation.y = Math.PI - 0.34;
    p.root.scale.setScalar(1);
    p.shadow.visible = false;
    if (p.shieldAura) p.shieldAura.visible = false;
    this.coffeeMagnet.group.visible = false;
    if (p.signPivot) p.signPivot.visible = false;
    p.bodyGroup.position.y = -0.04;
    p.bodyGroup.rotation.set(0.05, 0, 0);
    p.leftLeg.rotation.x = -0.16;
    p.rightLeg.rotation.x = 0.2;

    // Reset 2-joint bends cleanly before aiming hands at handcuffs
    if (p.leftForearm) p.leftForearm.rotation.set(0, 0, 0);
    if (p.rightForearm) p.rightForearm.rotation.set(0, 0, 0);
    if (p.leftShin) p.leftShin.rotation.set(0, 0, 0);
    if (p.rightShin) p.rightShin.rotation.set(0, 0, 0);
    if (s.leftForearm) s.leftForearm.rotation.set(0, 0, 0);
    if (s.rightForearm) s.rightForearm.rotation.set(0, 0, 0);
    if (s.leftShin) s.leftShin.rotation.set(0, 0, 0);
    if (s.rightShin) s.rightShin.rotation.set(0, 0, 0);

    // Exact bone-aiming helper so all four arms ALWAYS swing naturally toward wrists & stance
    const downAxis = new THREE.Vector3(0, -1, 0);
    const aimArmAt = (arm: THREE.Group, targetWorld: THREE.Vector3) => {
      const parent = arm.parent;
      if (!parent) return;
      parent.updateMatrixWorld(true);
      const localTarget = parent.worldToLocal(targetWorld.clone());
      const dir = localTarget.sub(arm.position).normalize();
      arm.quaternion.setFromUnitVectors(downAxis, dir);
    };

    const playerRightWristTarget = new THREE.Vector3(0.06, 1.04, 0.44);
    const playerLeftWristTarget = new THREE.Vector3(0.32, 1.02, 0.46);
    const officerOuterHandTarget = new THREE.Vector3(-0.78, 0.88, 0.18);

    aimArmAt(p.rightArm, playerRightWristTarget);
    aimArmAt(p.leftArm, playerLeftWristTarget);
    aimArmAt(s.leftArm, playerRightWristTarget);
    aimArmAt(s.rightArm, officerOuterHandTarget);

    // Lock silver handcuffs & connecting chain directly onto the player's actual wrist positions
    p.root.updateMatrixWorld(true);
    const actualRightWrist = new THREE.Vector3(0, -0.5, 0);
    const actualLeftWrist = new THREE.Vector3(0, -0.5, 0);
    p.rightArm.localToWorld(actualRightWrist);
    p.leftArm.localToWorld(actualLeftWrist);

    this.arrestCuffL.position.copy(actualRightWrist);
    this.arrestCuffR.position.copy(actualLeftWrist);
    const mid = actualRightWrist.clone().add(actualLeftWrist).multiplyScalar(0.5);
    const span = Math.max(0.08, actualRightWrist.distanceTo(actualLeftWrist));
    this.arrestChain.position.copy(mid);
    this.arrestChain.scale.set(span, 1, 1);
    const dir = actualLeftWrist.clone().sub(actualRightWrist).normalize();
    this.arrestChain.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);

    const prevRT = this.renderer.getRenderTarget();
    const prevClearColor = this.renderer.getClearColor(new THREE.Color());
    const prevClearAlpha = this.renderer.getClearAlpha();

    this.renderer.setRenderTarget(this.arrestRT);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.clear(true, true, false);
    this.renderer.render(this.portraitScene, this.arrestCam);

    const aW = this.arrestCanvas.width;
    const aH = this.arrestCanvas.height;
    this.renderer.readRenderTargetPixels(this.arrestRT, 0, 0, aW, aH, this.arrestBuffer);

    this.renderer.setRenderTarget(prevRT);
    this.renderer.setClearColor(prevClearColor, prevClearAlpha);

    const imgData = this.arrestCtx.createImageData(aW, aH);
    const dst = imgData.data;
    const src = this.arrestBuffer;
    const lut = this.portraitLinearToSrgb;
    for (let y = 0; y < aH; y++) {
      const srcRow = (aH - 1 - y) * aW * 4;
      const dstRow = y * aW * 4;
      for (let x = 0; x < aW * 4; x += 4) {
        const a = src[srcRow + x + 3];
        dst[dstRow + x] = lut[src[srcRow + x]];
        dst[dstRow + x + 1] = lut[src[srcRow + x + 1]];
        dst[dstRow + x + 2] = lut[src[srcRow + x + 2]];
        dst[dstRow + x + 3] = a;
      }
    }
    this.arrestCtx.putImageData(imgData, 0, 0);
    this.onArrestImage?.(this.arrestCanvas.toDataURL('image/png'));

    // Restore props, face expression, quaternions & rigs back into main scene
    this.portraitScene.remove(this.arrestPropsGroup);
    if (sParent) sParent.add(s.root);
    else this.scene.add(s.root);
    if (pParent) pParent.add(p.root);
    else this.scene.add(p.root);

    s.root.position.copy(sPos);
    s.root.rotation.y = sRotY;
    s.root.scale.copy(sScale);
    s.shadow.visible = sShadowVis;
    s.leftArm.quaternion.copy(sLAQuat);
    s.rightArm.quaternion.copy(sRAQuat);

    p.root.position.copy(pPos);
    p.root.rotation.y = pRotY;
    p.root.scale.copy(pScale);
    p.shadow.visible = pShadowVis;
    if (p.shieldAura) p.shieldAura.visible = pAuraVis;
    this.coffeeMagnet.group.visible = pMagVis;
    if (p.signPivot) p.signPivot.visible = pSignVis;
    if (p.faceMat) {
      p.faceMat.map = pPrevFaceMap;
      p.faceMat.needsUpdate = true;
    }
    p.leftArm.quaternion.copy(pLAQuat);
    p.rightArm.quaternion.copy(pRAQuat);

    s.root.visible = false;
    p.root.visible = false;
  }

  private endGame(reason: 'crash' | 'caught'): void {
    if (isUnstoppableSkin(this.activeSkin)) return;
    this.phase = 'gameover';
    this.caughtReason = reason;
    this.soldierGap = 1.05;
    this.soldierX = this.playerX;
    this.audio.setMusicActive(false);
    this.audio.playGameOver();
    this.triggerShake(0.55, 0.18);

    const { data, isNewHighScore } = recordRunResult(Math.floor(this.score), this.coffeesCollected);
    this.saveData = data;
    this.bestScore = data.highScore;
    this.totalCoffees = data.coffee;
    this.newRecord = isNewHighScore;
    this.onSaveChange?.(this.saveData);
    this.renderArrestScene();
    this.pushHud(true);
  }

  private applyResponsiveCamera(width: number, height: number, snap = false): void {
    const aspect = width / Math.max(height, 1);
    this.camera.aspect = aspect;
    this.camera.fov = aspect < 0.65 ? 74 : aspect < 0.9 ? 66 : 56;
    this.camera.updateProjectionMatrix();
    if (snap) this.updateCamera(0.016, true);
  }

  private handleResize(): void {
    if (this.disposed) return;
    const width = Math.max(this.container.clientWidth, 1);
    const height = Math.max(this.container.clientHeight, 1);
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.applyResponsiveCamera(width, height, false);
  }

  private updateCharacters(dt: number, effectiveSpeed: number): void {
    const animMult =
      this.phase === 'playing'
        ? this.speedCtrl.getAnimMultiplier()
        : effectiveSpeed / 16;
    const freq = 10.6 * animMult;
    this.runPhase += dt * freq;
    const stride = this.runPhase;
    const p = this.playerRig;
    const isAir = this.playerY > PLAYER_BASE_Y + 0.12;

    if (this.phase === 'gameover') {
      p.bodyGroup.position.y = 0;
      p.bodyGroup.rotation.x = -0.15;
      p.bodyGroup.rotation.z = 0;
      p.leftLeg.rotation.x = 0.2;
      p.rightLeg.rotation.x = -0.2;
      p.leftArm.rotation.x = -2.2;
    } else if (this.bibiEvent.isActive()) {
      p.bodyGroup.position.y = 0;
      p.bodyGroup.rotation.set(0, 0, 0);
      p.leftLeg.rotation.x = 0;
      p.rightLeg.rotation.x = 0;
      p.leftArm.rotation.x = 0;
      if (p.leftForearm) p.leftForearm.rotation.x = -0.15;
      if (p.rightForearm) p.rightForearm.rotation.x = -0.15;
    } else if (this.isSliding) {
      p.bodyGroup.position.y = -0.44;
      p.bodyGroup.rotation.x = -0.58;
      p.bodyGroup.rotation.z = 0;
      p.leftLeg.rotation.x = -1.1;
      p.rightLeg.rotation.x = -0.7;
      p.leftArm.rotation.x = 0.9;
      if (p.signPivot) {
        p.rightArm.rotation.x = -1.35;
        p.signPivot.rotation.x = 1.9;
      }
    } else if (isAir) {
      p.bodyGroup.position.y = 0;
      p.bodyGroup.rotation.x = 0.18;
      p.leftLeg.rotation.x = 0.72;
      p.rightLeg.rotation.x = -0.55;
      p.leftArm.rotation.x = -0.75;
      if (p.signPivot) {
        p.rightArm.rotation.x = -2.5;
        p.signPivot.rotation.x = 2.3;
      }
    } else {
      p.bodyGroup.position.y = Math.abs(Math.sin(stride)) * 0.15;
      p.bodyGroup.rotation.x = 0.18 + Math.sin(stride * 2) * 0.03;
      p.bodyGroup.rotation.z = (LANE_POSITIONS[this.lane] - this.playerX) * -0.09;
      p.leftLeg.rotation.x = Math.sin(stride) * 0.88;
      p.rightLeg.rotation.x = -Math.sin(stride) * 0.88;
      if (p.leftShin) p.leftShin.rotation.x = Math.max(0, -Math.sin(stride)) * 0.55;
      if (p.rightShin) p.rightShin.rotation.x = Math.max(0, Math.sin(stride)) * 0.55;
      p.leftArm.rotation.x = -Math.sin(stride) * 0.82;
      if (p.leftForearm) p.leftForearm.rotation.x = -0.35 - Math.max(0, Math.sin(stride)) * 0.25;
      if (p.rightForearm) p.rightForearm.rotation.x = -0.15;
      if (p.signPivot) {
        p.rightArm.rotation.x = -2.35 + Math.sin(stride) * 0.14;
        p.rightArm.rotation.z = -0.18;
        p.signPivot.rotation.x = 2.35 - Math.sin(stride) * 0.1;
        p.signPivot.rotation.z = 0.1 + Math.sin(this.animTime * 5.2) * 0.07;
      }
    }

    if (this.previewMode) {
      // Heroic front-facing live showcase pose on the sunset highway!
      const bob = Math.sin(this.animTime * 4.2);
      p.bodyGroup.position.y = 0.06 + Math.abs(bob) * 0.08;
      p.bodyGroup.rotation.set(0.04, 0, 0);
      p.leftLeg.rotation.x = 0.36 + bob * 0.14;
      p.rightLeg.rotation.x = -0.28 - bob * 0.14;
      if (p.leftShin) p.leftShin.rotation.x = 0.12;
      if (p.rightShin) p.rightShin.rotation.x = 0.26;
      p.leftArm.rotation.x = -0.4 - bob * 0.14;
      if (p.leftForearm) p.leftForearm.rotation.x = -0.28;
      if (p.rightForearm) p.rightForearm.rotation.x = -0.1;
      if (p.signPivot) {
        p.rightArm.rotation.x = -2.42 + Math.sin(this.animTime * 3.0) * 0.06;
        p.rightArm.rotation.z = -0.26;
        p.signPivot.rotation.x = 2.46;
        p.signPivot.rotation.z = 0.16 + Math.sin(this.animTime * 2.8) * 0.05;
      }
      p.root.position.set(0, 0, 0);
      p.root.rotation.y = Math.PI + Math.sin(this.animTime * 0.9) * 0.18;
      if (this.previewPop > 0) {
        this.previewPop = Math.max(0, this.previewPop - dt * 4.5);
        const popScale = 1 + Math.sin(this.previewPop * Math.PI) * 0.11;
        p.root.scale.setScalar(popScale);
      } else {
        p.root.scale.setScalar(1);
      }
      if (p.shieldAura) p.shieldAura.visible = false;
      this.coffeeMagnet.group.visible = false;
      p.shadow.position.y = 0.03;
      p.shadow.scale.set(1.45, 1.45, 1);
      this.previewPedestal.scale.setScalar(1 + Math.sin(this.animTime * 2.4) * 0.04);
      return;
    }

    p.root.rotation.y = 0;
    p.root.scale.setScalar(1);
    p.root.position.set(this.playerX, this.playerY, 0);
    if (p.shieldController) {
      p.shieldController.update(dt, this.animTime, this.phase === 'gameover');
    } else if (p.shieldAura) {
      p.shieldAura.visible = this.shieldActive && this.phase !== 'gameover';
      if (p.shieldAura.visible) {
        const pulse = 1 + Math.sin(this.animTime * 4.5) * 0.035;
        p.shieldAura.scale.setScalar(pulse);
      }
    }
    this.coffeeMagnet.syncVisuals(dt, this.magnetTimer, this.phase === 'gameover');
    p.shadow.position.y = PLAYER_BASE_Y - this.playerY + 0.03;
    const shadowScale = Math.max(0.42, 1 - Math.max(0, this.playerY) * 0.14);
    p.shadow.scale.set(1.35 * shadowScale, 1.35 * shadowScale, 1);

    // Police officer chaser (runs continuously behind the player; slightly offset left on title screen)
    const s = this.soldierRig;
    const targetGap =
      this.phase === 'gameover'
        ? 1.05
        : this.phase === 'title'
          ? 2.85
          : this.stumbleTimer > 0
            ? 1.65
            : 4.4;
    const targetOfficerX = this.phase === 'title' ? -1.45 : this.playerX;
    this.soldierGap = THREE.MathUtils.damp(this.soldierGap, targetGap, 5, dt);
    this.soldierX = THREE.MathUtils.damp(this.soldierX, targetOfficerX, 7.2, dt);

    s.root.visible = !this.previewMode;
    s.root.rotation.x = 0;
    s.root.position.set(this.soldierX, 0, this.soldierGap);
    if (this.phase === 'gameover') {
      s.bodyGroup.position.y = 0;
      s.bodyGroup.rotation.x = 0.1;
      s.leftArm.rotation.x = -1.6;
      s.rightArm.rotation.x = -1.4;
      s.leftLeg.rotation.x = 0;
      s.rightLeg.rotation.x = 0;
    } else if (this.bibiEvent.isActive()) {
      s.bodyGroup.position.y = 0;
      s.bodyGroup.rotation.x = 0;
      s.leftArm.rotation.x = -1.35;
      s.rightArm.rotation.x = -1.35;
      s.leftLeg.rotation.x = 0;
      s.rightLeg.rotation.x = 0;
      if (s.leftShin) s.leftShin.rotation.x = 0;
      if (s.rightShin) s.rightShin.rotation.x = 0;
      if (s.leftForearm) s.leftForearm.rotation.x = -0.25;
      if (s.rightForearm) s.rightForearm.rotation.x = -0.25;
    } else {
      const sStride = stride + 0.9;
      s.bodyGroup.position.y = Math.abs(Math.sin(sStride)) * 0.14;
      s.bodyGroup.rotation.x = 0.24;
      s.leftLeg.rotation.x = Math.sin(sStride) * 0.9;
      s.rightLeg.rotation.x = -Math.sin(sStride) * 0.9;
      if (s.leftShin) s.leftShin.rotation.x = Math.max(0, -Math.sin(sStride)) * 0.52;
      if (s.rightShin) s.rightShin.rotation.x = Math.max(0, Math.sin(sStride)) * 0.52;
      s.leftArm.rotation.x = -Math.sin(sStride) * 0.84;
      s.rightArm.rotation.x = -0.62 + Math.sin(sStride) * 0.56;
      if (s.leftForearm) s.leftForearm.rotation.x = -0.35;
      if (s.rightForearm) s.rightForearm.rotation.x = -0.45;
    }
  }

  private updateCamera(dt: number, snap = false): void {
    const aspect = this.camera.aspect;
    const portraitPull = aspect < 0.65 ? 4.2 : aspect < 0.9 ? 2.6 : 1.0;

    if (this.previewMode) {
      const halfFovRad = THREE.MathUtils.degToRad(this.camera.fov * 0.5);
      const camDist = 3.25 / Math.tan(halfFovRad);
      _camPos.set(-0.14, 1.92, camDist);
      _camTarget.set(-0.14, 1.05, 0);
    } else if (this.phase === 'title') {
      const sway = Math.sin(this.animTime * 0.48) * 0.45;
      _camPos.set(sway, 4.35 + portraitPull * 0.35, 9.2 + portraitPull * 0.9);
      _camTarget.set(0.15, 2.25, -18);
    } else if (this.phase === 'gameover') {
      _camPos.set(0, 4.35 + portraitPull * 0.35, 9.2 + portraitPull * 0.9);
      _camTarget.set(0.15, 2.25, -18);
    } else {
      const shake = this.fx.getShakeOffset(dt);
      _camPos.set(
        this.playerX * 0.58 + shake.x,
        4.9 + this.playerY * 0.42 + portraitPull * 0.42 + shake.y,
        8.6 + portraitPull,
      );
      _camTarget.set(this.playerX * 0.45, 1.8 + this.playerY * 0.35, -10.5);
    }

    if (snap) {
      this.camera.position.copy(_camPos);
      this.camera.lookAt(_camTarget);
    } else {
      const k = this.phase === 'title' ? 2.5 : 9.0;
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _camPos.x, k, dt);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _camPos.y, k, dt);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _camPos.z, k, dt);
      this.camera.lookAt(_camTarget);
    }
  }

  private updatePoliceAndCars(dt: number, effectiveSpeed: number, isPlaying: boolean, playerBottom: number, playerTop: number): boolean {
    const flashOn = Math.floor(this.animTime * 8) % 2 === 0;
    const amberOn = Math.floor(this.animTime * 5) % 2 === 0;
    const playerState = {
      x: this.playerX,
      y: playerBottom,
      playerTop,
      isSliding: this.isSliding,
    };

    for (const pool of this.allObstaclePools) {
      for (const o of pool) {
        if (!o.active) continue;

        if (o.policeHandle) {
          o.policeHandle.redMat.color.setHex(flashOn ? 0xff2222 : 0x551111);
          o.policeHandle.blueMat.color.setHex(flashOn ? 0x112266 : 0x3b82f6);
        }
        if (o.truckHandle) {
          o.truckHandle.beaconLeftMat.color.setHex(amberOn ? 0xfef08a : 0xd97706);
          o.truckHandle.beaconRightMat.color.setHex(amberOn ? 0xd97706 : 0xfef08a);
        }
        if (!isPlaying) continue;

        const isTransitVehicle = o.kind === 'bus' || o.kind === 'minibus' || o.kind === 'taxi';
        const moveSpeed = isTransitVehicle ? effectiveSpeed + TRANSIT_DRIVE_SPEED : effectiveSpeed;
        o.z += moveSpeed * dt;
        o.mesh.position.z = o.z;

        if (isTransitVehicle && Array.isArray(o.mesh.userData.wheels)) {
          const radius = typeof o.mesh.userData.wheelRadius === 'number' ? o.mesh.userData.wheelRadius : 0.38;
          const spinDelta = (TRANSIT_DRIVE_SPEED * dt) / radius;
          for (const wheel of o.mesh.userData.wheels as THREE.Object3D[]) {
            wheel.rotation.x += spinDelta;
          }
        }

        if (o.z > 20) {
          o.active = false;
          o.mesh.visible = false;
          continue;
        }

        const laneX = LANE_POSITIONS[o.lane];
        if (o.kind === 'bus') {
          if (
            !o.hit &&
            checkBusCollision(
              {
                x: this.playerX,
                y: playerBottom,
                z: 0,
                isJumping: this.isJumping,
                isSliding: this.isSliding,
              },
              {
                x: laneX,
                z: o.z,
                halfWidth: o.halfW,
                halfLength: o.halfD,
              },
            )
          ) {
            if (this.handleObstacleHit(o, false)) return true;
          }
        } else if (o.kind === 'minibus') {
          if (
            !o.hit &&
            checkTransitVehicleCollision(this.playerX, 0, {
              x: laneX,
              z: o.z,
              halfWidth: o.halfW,
              halfLength: o.halfD,
            })
          ) {
            if (this.handleObstacleHit(o, false)) return true;
          }
        } else if (o.kind === 'taxi') {
          if (
            !o.hit &&
            checkTaxiCollision(this.playerX, playerBottom, 0, {
              x: laneX,
              z: o.z,
              halfWidth: o.halfW,
              halfLength: o.halfD,
            })
          ) {
            if (this.handleObstacleHit(o, Math.abs(this.playerX - laneX) > 0.72)) return true;
          }
        } else if (checkObstacleHit(o, laneX, playerState)) {
          const dx = Math.abs(this.playerX - laneX);
          if (this.handleObstacleHit(o, dx > 0.72)) return true;
        }
      }
    }

    return false;
  }

  private handleObstacleHit(o: PooledObstacle, isSideGraze: boolean): boolean {
    o.hit = true;
    if (isUnstoppableSkin(this.activeSkin)) {
      o.active = false;
      this.knockback.knockAside(o.mesh);
      this.triggerShake(0.15, 0.14);
      this.audio.playImpact();
      this.fx.spawnDustPuff(o.mesh.position, 8);
      return false;
    }
    if (this.invulnTimer > 0) return false;

    if (this.shieldActive) {
      this.shieldActive = false;
      this.playerRig.shieldController?.triggerBreak();
      this.stumbleTimer = 0;
      this.invulnTimer = 0.8;
      this.audio.playShieldBreak();
      this.vibrate(40);
      this.fx.spawnShieldShatter(this.playerRig.root.position, 14);
      o.active = false;
      o.mesh.visible = false;
      return false;
    }

    if (isSideGraze && this.stumbleTimer <= 0) {
      this.stumbleTimer = 6.0;
      this.invulnTimer = 0.75;
      this.triggerStumbleFeedback(0.38, true);
      this.fx.spawnDustPuff(this.playerRig.root.position, 6);
      return false;
    }

    if (!this.crashAnim.isPlaying()) {
      const reason: 'crash' | 'caught' = this.stumbleTimer > 0 ? 'caught' : 'crash';
      this.audio.playImpact();
      this.fx.spawnDustPuff(this.playerRig.root.position, 9);
      this.fx.spawnCrashStars(this.playerRig.root.position, 1.1);
      if (this.playerRig.faceMat && this.activeSkin !== 'ninja') {
        this.playerRig.faceMat.map = this.textures.playerShockedFront;
        this.playerRig.faceMat.needsUpdate = true;
      }
      this.crashAnim.play(mapKindToType(o.kind), this.playerRig, this.soldierRig, o.mesh.position, () => {
        this.endGame(reason);
      });
    }
    return true;
  }

  private stepSimulation(dt: number): void {
    if (this.phase === 'paused') return;
    this.animTime += dt;
    this.knockback.update(dt);
    this.fx.update(dt);
    const isPlaying = this.phase === 'playing';

    if (isPlaying) {
      if (this.crashAnim.isPlaying()) {
        this.crashAnim.update(dt, this.playerRig, this.soldierRig);
        this.updateCamera(dt, false);
        return;
      }

      const eventState = this.bibiEvent.update(dt, this.score, () => {
        if (!this.ownedSkins.includes(BIBI_SKIN_ID)) {
          this.ownedSkins = [...this.ownedSkins, BIBI_SKIN_ID];
          this.saveData = { ...this.saveData, unlockedSkins: [...this.ownedSkins] };
          saveGameData(this.saveData);
          this.onSaveChange?.(this.saveData);
          // Re-render portrait now that the secret skin is revealed
          const bibiIdx = RUNNER_SKINS.findIndex((s) => s.id === BIBI_SKIN_ID);
          if (bibiIdx >= 0) {
            delete this.portraits[BIBI_SKIN_ID];
            this.portraitIndex = Math.min(this.portraitIndex, bibiIdx);
          }
        }
      });
      if (eventState === 'start') {
        this.audio.playNewRecord();
        this.pushHud(true);
      } else if (eventState === 'end') {
        this.pushHud(true);
      }
      if (this.bibiEvent.isActive()) {
        this.updateCharacters(dt, 0);
        this.updateCamera(dt, false);
        return;
      }
    }

    const baseSpeed = isPlaying
      ? this.speedCtrl.update(dt)
      : this.phase === 'title' && !this.previewMode
        ? 10.5
        : 0;
    const effectiveSpeed = baseSpeed;

    this.ayalonEnv.update(dt, effectiveSpeed);
    this.ambientLife.update(dt, effectiveSpeed);

    for (const s of this.scenery) {
      s.z += effectiveSpeed * dt;
      if (s.z > 24) s.z -= 176;
      s.mesh.position.z = s.z;
    }

    if (isPlaying) {
      this.speed = baseSpeed;
      this.runTime += dt;
      const dDist = effectiveSpeed * dt;
      this.distance = this.speedCtrl.getDistance();
      this.score += dDist * 1.5;
      this.checkNewRecord();

      if (this.stumbleTimer > 0) this.stumbleTimer = Math.max(0, this.stumbleTimer - dt);
      if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      if (this.magnetTimer > 0) this.magnetTimer = Math.max(0, this.magnetTimer - dt);
      if (this.jumpBufferTimer > 0) this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);

      if (this.isSliding) {
        this.slideTimer -= dt;
        if (this.slideTimer <= 0) this.isSliding = false;
      }

      this.playerX = THREE.MathUtils.damp(this.playerX, LANE_POSITIONS[this.lane], 25, dt);

      if (this.isJumping || this.playerY > PLAYER_BASE_Y + 0.01) {
        this.playerVelY -= 44.0 * dt;
        this.playerY += this.playerVelY * dt;
        if (this.playerY <= PLAYER_BASE_Y) {
          this.playerY = PLAYER_BASE_Y;
          this.playerVelY = 0;
          this.isJumping = false;
          if (this.jumpBufferTimer > 0) this.executeJump();
        }
      }

      const playerBottom = this.playerY;
      const playerTop = this.playerY + (this.isSliding ? 0.92 : 1.9);

      if (this.updatePoliceAndCars(dt, effectiveSpeed, true, playerBottom, playerTop)) {
        return;
      }

      // Pooled coffee cups
      for (const c of this.coffeePool) {
        if (!c.active) continue;
        c.z += effectiveSpeed * dt;
        if (c.z > 10) {
          c.active = false;
          c.mesh.visible = false;
          continue;
        }
        if (this.magnetTimer > 0 && c.z > -14 && c.z < 3) {
          const tx = this.playerX;
          const ty = this.playerY + 1.0;
          const tz = 0;
          const dist = Math.hypot(tx - c.x, ty - c.y, tz - c.z);
          if (dist <= 12) {
            const step = Math.min(1, (22 * dt) / Math.max(dist, 0.001));
            c.x += (tx - c.x) * step;
            c.y += (ty - c.y) * step;
            c.z += (tz - c.z) * step;
          }
        }
        c.mesh.position.set(c.x, c.y + Math.sin(this.animTime * 4.5 + c.phase) * 0.14, c.z);
        c.mesh.rotation.y += dt * 2.6;

        const dx = c.x - this.playerX;
        const dy = c.y - (this.playerY + 0.95);
        const dz = c.z;
        if (dx * dx + dy * dy + dz * dz < 1.8) {
          c.active = false;
          c.mesh.visible = false;
          this.coffeesCollected += getCoffeeValue(this.activeSkin);
          this.score += 12;
          this.audio.playCoffee();
          this.checkNewRecord();
          this.fx.spawnCoffeeSparkle(c.mesh.position, 6);
          this.pushHud(true);
        }
      }

      // Rare Golden Coffee spawner & pool update (×5 coffee value, 30–45s rare cadence)
      if (this.goldenSpawner.shouldSpawn(dt)) {
        const lane = this.lastOpenLane ?? 1;
        const spawnAtZ = this.lastWaveZ !== null ? Math.min(-56, this.lastWaveZ - 5.5) : -60;
        this.spawnGoldenCoffee(lane, spawnAtZ);
      }

      for (const g of this.goldenCoffeePool) {
        if (!g.active) continue;
        g.z += effectiveSpeed * dt;
        if (g.z > 10) {
          g.active = false;
          g.instance.group.visible = false;
          continue;
        }
        if (this.magnetTimer > 0 && g.z > -16 && g.z < 3) {
          const tx = this.playerX;
          const ty = Math.max(0.2, this.playerY + 0.35);
          const tz = 0;
          const dist = Math.hypot(tx - g.x, ty - g.instance.baseY, tz - g.z);
          if (dist <= 13) {
            const step = Math.min(1, (22 * dt) / Math.max(dist, 0.001));
            g.x += (tx - g.x) * step;
            g.instance.baseY += (ty - g.instance.baseY) * step;
            g.z += (tz - g.z) * step;
          }
        }
        g.instance.group.position.x = g.x;
        g.instance.group.position.z = g.z;
        updateGoldenCoffee(g.instance, dt);

        const dx = g.x - this.playerX;
        const cupCenterY = g.instance.group.position.y + 0.65;
        const dy = cupCenterY - (this.playerY + 0.95);
        const dz = g.z;
        if (dx * dx + dy * dy + dz * dz < 2.25) {
          g.active = false;
          g.instance.group.visible = false;
          this.coffeesCollected += getCoffeeValue(this.activeSkin) * GOLDEN_COFFEE_VALUE;
          this.score += 12 * GOLDEN_COFFEE_VALUE;
          this.audio.playPowerUp();
          this.audio.playCoffee();
          this.checkNewRecord();
          this.spawnBurst(g.x, cupCenterY, g.z, 12, this.particleMatCoffee);
          this.fx.spawnCoffeeSparkle(g.instance.group.position, 16);
          this.pushHud(true);
        }
      }

      // Pooled power-ups
      for (const p of this.powerUpPool) {
        if (!p.active) continue;
        p.z += effectiveSpeed * dt;
        if (p.z > 10) {
          p.active = false;
          p.mesh.visible = false;
          continue;
        }
        p.mesh.position.set(p.x, p.y + Math.sin(this.animTime * 3.8) * 0.18, p.z);
        p.mesh.rotation.y += dt * 2.2;
        const dx = p.x - this.playerX;
        const dy = p.y - (this.playerY + 1.0);
        if (dx * dx + dy * dy + p.z * p.z < 2.2) {
          p.active = false;
          p.mesh.visible = false;
          this.audio.playPowerUp();
          this.spawnBurst(p.x, p.y, p.z, 8, this.particleMatShield);
          if (p.type === 'magnet') {
            this.magnetTimer = this.getMagnetDuration();
            this.coffeeMagnet.activate(this.magnetTimer);
          } else {
            this.shieldActive = true;
            this.playerRig.shieldController?.setActive(true);
          }
        }
      }

      if (this.lastWaveZ !== null) {
        this.lastWaveZ += effectiveSpeed * dt;
      }
      this.spawnZ += effectiveSpeed * dt;
      while (this.spawnZ > -92) {
        this.spawnZ = this.spawnWave(this.spawnZ) - this.getMinSafeGap(this.speed);
      }

      // Independent dense transit stream for lane 3 (נת"צ) without waiting for regular lane waves.
      const transitSpawnZ = -96;
      const minBusLaneZ = this.getMinActiveBusLaneZ();
      const busLaneGap = minBusLaneZ === null ? Infinity : minBusLaneZ - transitSpawnZ;
      if (this.busLaneTimer.shouldSpawn(dt, busLaneGap)) {
        this.activateObstacle(mapTypeToKind(pickTransitVehicle()), BUS_LANE_INDEX, transitSpawnZ);
      }
    } else if (this.phase === 'title') {
      // Keep flashing beacons alive on showcase screen!
      this.updatePoliceAndCars(dt, 0, false, 0, 1.9);
      for (const c of this.coffeePool) {
        if (!c.active) continue;
        c.mesh.rotation.y += dt * 2.2;
        c.mesh.position.y = c.y + Math.sin(this.animTime * 4 + c.phase) * 0.14;
      }
    }

    // Pooled burst particles
    for (const pt of this.particlePool) {
      if (!pt.active) continue;
      pt.life += dt;
      if (pt.life >= pt.maxLife) {
        pt.active = false;
        pt.mesh.visible = false;
        continue;
      }
      pt.vy -= 14 * dt;
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y += pt.vy * dt;
      pt.mesh.position.z += pt.vz * dt;
      pt.mesh.scale.setScalar(Math.max(0.05, 1 - pt.life / pt.maxLife));
    }

    this.updateCharacters(dt, Math.max(effectiveSpeed, 14));
    this.updateCamera(dt, false);

    const now = performance.now();
    if (now - this.lastHudPush > 130) {
      this.pushHud(false);
    }
  }

  private pushHud(force: boolean): void {
    const now = performance.now();
    if (!force && now - this.lastHudPush < 120) return;
    this.lastHudPush = now;

    const powerUps: ActivePowerUp[] = [];
    if (this.magnetTimer > 0) {
      powerUps.push({ type: 'magnet', remaining: this.magnetTimer, duration: this.getMagnetDuration() });
    }

    this.onHudUpdate({
      phase: this.phase,
      score: Math.floor(this.score),
      bestScore: this.bestScore,
      coffees: this.coffeesCollected,
      totalCoffees: this.totalCoffees,
      distance: Math.floor(this.distance),
      speedKmh: Math.round(this.speed * 2.4),
      multiplier: 1,
      stumbleActive: this.stumbleTimer > 0,
      shieldActive: this.shieldActive,
      powerUps,
      muted: this.audio.getMuted(),
      caughtReason: this.caughtReason,
      newRecord: this.newRecord,
      webglError: this.webglError,
      activeSkin: this.activeSkin,
      ownedSkins: this.ownedSkins,
      starterShields: this.starterShields,
      starterMagnets: this.starterMagnets,
      magnetLevel: this.magnetLevel,
      bibiEventActive: this.bibiEvent.isActive(),
    });
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (sync && state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private scheduleNextFrame(): void {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private tick = (): void => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.045, Math.max(0.001, (now - this.lastFrameTime) / 1000));
    this.lastFrameTime = now;

    this.stepSimulation(dt);
    if (this.phase === 'title' && this.portraitIndex < RUNNER_SKINS.length) {
      this.renderNextSkinPortrait();
    }
    this.renderer.render(this.scene, this.camera);
    this.scheduleNextFrame();
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.resizeObserver?.disconnect();
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.portraitRT.dispose();
    this.arrestRT.dispose();
    this.arrestShadowTex.dispose();
    this.arrestBrokenSignTex?.dispose();
    this.arrestSignFaceMat.dispose();
    this.previewPedestalTex?.dispose();
    this.previewPedestal?.geometry.dispose();
    if (this.previewPedestal?.material instanceof THREE.Material) {
      this.previewPedestal.material.dispose();
    }
    this.audio.dispose();
    this.shared.dispose();
    this.newObstacleAssets.dispose();
    this.textures.dispose();
    this.particleGeo.dispose();
    this.particleMatCoffee.dispose();
    this.particleMatDust.dispose();
    this.coffeeMagnet.dispose();
    this.fx.dispose();
    this.ayalonEnv.dispose(this.scene);
    this.ambientLife.dispose(this.scene);
    this.playerRig.shieldController?.dispose();
    this.particleMatShield.dispose();
    this.secretSilhouetteMat.dispose();
    this.secretTorsoFrontMat.dispose();
    this.secretTorsoBackMat.dispose();
    this.secretSignFaceMat.dispose();

    this.envMapTex?.dispose();
    this.envMapTex = null;
    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
