import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildAvatar, type AvatarRig } from './avatarBuilder';
import { applyAvatarAnimation } from './animations';
import type {
  ActiveAnimationState,
  AvatarAppearance,
  DJBoothState,
  PlayerState,
} from '../shared/types';

export type CameraPreset = 'geral' | 'pista' | 'palco' | 'avatar';

export interface LabelProjection {
  id: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface ScreenWallRect {
  left: number;
  top: number;
  width: number;
  height: number;
  visible: boolean;
}

export interface SeatTarget {
  id: string;
  label: string;
  x: number;
  z: number;
  rotY: number;
  animationId: string;
}

export interface ClubSceneCallbacks {
  onFloorClick: (x: number, z: number) => void;
  onBoothClick: (boothIndex: 0 | 1 | 2) => void;
  onPlayerClick: (userId: string) => void;
  onSelfAvatarClick?: () => void;
  onSeatClick: (seat: SeatTarget) => void;
  onPoolTableClick?: (tableIndex: 0 | 1) => void;
  onAutoStand: () => void;
  onLocalMoveTick: (x: number, z: number, targetX: number, targetZ: number, rotY: number) => void;
  onFrameProjections: (labels: LabelProjection[], wallRect: ScreenWallRect) => void;
}

interface ScenePlayer {
  id: string;
  rig: AvatarRig;
  appearanceKey: string;
  isVip: boolean;
  isAdmin: boolean;
  x: number;
  z: number;
  targetX: number;
  targetZ: number;
  rotY: number;
  animation: ActiveAnimationState;
  hitBox: THREE.Mesh;
}

const _vec3 = new THREE.Vector3();
const _camGoalPos = new THREE.Vector3();
const _camGoalTarget = new THREE.Vector3();

function createDanceFloorTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0e1018';
  ctx.fillRect(0, 0, 512, 512);
  const cols = 12;
  const size = 512 / cols;
  for (let r = 0; r < cols; r++) {
    for (let c = 0; c < cols; c++) {
      const dist = Math.hypot(c - (cols - 1) / 2, r - (cols - 1) / 2);
      const bright = Math.max(0.1, 0.38 - dist * 0.04);
      const isGold = (r + c) % 2 === 0;
      ctx.fillStyle = isGold
        ? `rgba(229, 169, 60, ${bright})`
        : `rgba(74, 96, 148, ${bright * 0.9})`;
      ctx.fillRect(c * size + 2.5, r * size + 2.5, size - 5, size - 5);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(c * size + 2.5, r * size + 2.5, size - 5, size - 5);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createWallScreenCanvas(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { canvas, ctx, tex };
}

function createBoothScreenCanvas(): {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
} {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return { canvas, ctx, tex };
}

function createTextBadgeCanvas(title: string, subtitle: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = 'rgba(11, 13, 20, 0.88)';
  ctx.strokeStyle = 'rgba(229, 169, 60, 0.72)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(12, 12, 488, 104, 22);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f4c158';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(title, 256, 62);
  ctx.fillStyle = '#d4d8e3';
  ctx.font = '22px sans-serif';
  ctx.fillText(subtitle, 256, 96);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class ClubSceneController {
  private container: HTMLElement;
  private callbacks: ClubSceneCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private isSoftwareGl: boolean;
  private frameId = 0;
  private disposed = false;
  private clock = new THREE.Clock();

  private players = new Map<string, ScenePlayer>();
  private localUserId: string | null = null;
  private previewOverrideAnim: ActiveAnimationState | null = null;
  private booths: DJBoothState[] = [];
  private activeBoothIndex: 0 | 1 | 2 = 1;

  private raycaster = new THREE.Raycaster();
  private mouse = new THREE.Vector2();
  private walkFloor!: THREE.Mesh;
  private boothHitBoxes: THREE.Mesh[] = [];
  private seatHitBoxes: THREE.Mesh[] = [];
  private poolHitBoxes: THREE.Mesh[] = [];
  private targetRing!: THREE.Mesh;

  private wallScreen!: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture };
  private wallMesh!: THREE.Mesh;
  private boothScreens: { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D; tex: THREE.CanvasTexture }[] = [];
  private boothTrimMats: THREE.MeshStandardMaterial[] = [];

  private floorMat!: THREE.MeshStandardMaterial;
  private beams: THREE.Mesh[] = [];
  private discoBall!: THREE.Mesh;

  private cameraTransitionActive = false;
  private currentPreset: CameraPreset = 'geral';
  private pointerDownPos = { x: 0, y: 0 };
  private keys: Record<string, boolean> = {};
  private lastMoveEmitAt = 0;
  private lastCanvasRedraw = 0;

  private wallCornersLocal = [
    new THREE.Vector3(-10.5, 4.05, 0.2),
    new THREE.Vector3(10.5, 4.05, 0.2),
    new THREE.Vector3(-10.5, -4.05, 0.2),
    new THREE.Vector3(10.5, -4.05, 0.2),
  ];

  constructor(container: HTMLElement, callbacks: ClubSceneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#090a10');
    this.scene.fog = new THREE.FogExp2('#090a10', 0.0092);

    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.28;
    pmrem.dispose();

    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 190);
    this.camera.position.set(0, 12.6, 28.5);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.482;
    this.controls.minPolarAngle = 0.18;
    this.controls.minDistance = 2.0;
    this.controls.maxDistance = 52.0;
    this.controls.target.set(0, 2.2, -5.0);
    this.controls.addEventListener('start', () => {
      this.cameraTransitionActive = false;
    });

    this.buildLighting();
    this.buildClubArchitecture();
    this.buildStageAndBooths();
    this.buildLoungesAndBar();
    this.buildPoolTables();
    this.bindEvents();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.startLoop();
  }

  private buildLighting() {
    const hemi = new THREE.HemisphereLight('#697eb3', '#2a201a', 0.98);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight('#ffecd2', 1.45);
    key.position.set(16, 28, 22);
    key.castShadow = !this.isSoftwareGl;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 85;
    const d = 38;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.03;
    this.scene.add(key);

    const rim = new THREE.DirectionalLight('#7ea0e8', 0.8);
    rim.position.set(-14, 18, -24);
    this.scene.add(rim);

    // Warm gold stage glow & expansive dance floor accents
    const stageLight = new THREE.PointLight('#e8b24d', 46, 52, 1.3);
    stageLight.position.set(0, 7.5, -15.5);
    this.scene.add(stageLight);

    const floorLight = new THREE.PointLight('#5274cc', 36, 46, 1.35);
    floorLight.position.set(0, 10.5, 1.0);
    this.scene.add(floorLight);

    const floorLeft = new THREE.PointLight('#e5a93c', 22, 34, 1.4);
    floorLeft.position.set(-14, 8.5, 2.5);
    this.scene.add(floorLeft);

    const floorRight = new THREE.PointLight('#e5a93c', 22, 34, 1.4);
    floorRight.position.set(14, 8.5, 2.5);
    this.scene.add(floorRight);

    const barLight = new THREE.PointLight('#d99b38', 22, 28, 1.4);
    barLight.position.set(0, 5.2, 21);
    this.scene.add(barLight);
  }

  private buildClubArchitecture() {
    // Grand basalt mega-club floor (76 x 58m — spacious for 100+ dancers)
    const floorBase = new THREE.Mesh(
      new THREE.PlaneGeometry(76, 58),
      new THREE.MeshStandardMaterial({
        color: '#12131c',
        roughness: 0.36,
        metalness: 0.25,
      })
    );
    floorBase.position.set(0, 0, 2.0);
    floorBase.rotation.x = -Math.PI / 2;
    floorBase.receiveShadow = true;
    this.scene.add(floorBase);
    this.walkFloor = floorBase;

    // Massive illuminated LED dance floor (36 x 26m = 936 m² — easily fits 100+ people!)
    const dfTex = createDanceFloorTexture();
    dfTex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    this.floorMat = new THREE.MeshStandardMaterial({
      map: dfTex,
      emissiveMap: dfTex,
      emissive: new THREE.Color('#ffffff'),
      emissiveIntensity: 0.88,
      roughness: 0.16,
      metalness: 0.35,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const danceFloor = new THREE.Mesh(new THREE.BoxGeometry(36, 0.06, 26), this.floorMat);
    danceFloor.position.set(0, 0.03, 1.0);
    danceFloor.receiveShadow = true;
    this.scene.add(danceFloor);

    // Brass dance floor trim frame
    const trimMat = new THREE.MeshStandardMaterial({
      color: '#d49d3b',
      roughness: 0.24,
      metalness: 0.88,
    });
    for (const [w, d, x, z] of [
      [36.4, 0.22, 0, -12.11],
      [36.4, 0.22, 0, 14.11],
      [0.22, 26.4, -18.11, 1.0],
      [0.22, 26.4, 18.11, 1.0],
    ]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, d), trimMat);
      strip.position.set(x, 0.045, z);
      this.scene.add(strip);
    }

    // Target click marker ring
    this.targetRing = new THREE.Mesh(
      new THREE.RingGeometry(0.32, 0.42, 28),
      new THREE.MeshBasicMaterial({
        color: '#e8b24d',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      })
    );
    this.targetRing.rotation.x = -Math.PI / 2;
    this.targetRing.position.y = 0.08;
    this.scene.add(this.targetRing);

    // Perimeter walls — NO front (+Z) wall so camera view of avatars is NEVER blocked!
    const wallMat = new THREE.MeshStandardMaterial({
      color: '#141620',
      roughness: 0.82,
      metalness: 0.12,
    });
    const wallSpecs: [number, number, number, number, number, number][] = [
      [76, 15, 0.8, 0, 7.5, -26.6], // back stage wall behind DJ video screen
      [0.8, 15, 58, -37.6, 7.5, 2.0], // far left wall
      [0.8, 15, 58, 37.6, 7.5, 2.0],  // far right wall
    ];
    for (const [w, h, d, x, y, z] of wallSpecs) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallMat);
      m.position.set(x, y, z);
      this.scene.add(m);
    }

    // Subtle low illuminated edge curb along the open front (+Z) side (height 0.25m — never obstructs view)
    const frontCurb = new THREE.Mesh(new THREE.BoxGeometry(76, 0.22, 0.45), trimMat);
    frontCurb.position.set(0, 0.11, 30.8);
    this.scene.add(frontCurb);

    // Ceiling dark deck
    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(76, 58),
      new THREE.MeshStandardMaterial({ color: '#090a0f', roughness: 0.9 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 15, 2.0);
    this.scene.add(ceiling);

    // Architectural brass columns along side walls
    const pillarMat = new THREE.MeshStandardMaterial({
      color: '#1a1c28',
      roughness: 0.52,
      metalness: 0.4,
    });
    const sconceMat = new THREE.MeshStandardMaterial({
      color: '#ffd996',
      emissive: '#e5a93c',
      emissiveIntensity: 1.6,
      roughness: 0.2,
    });
    for (const side of [-1, 1]) {
      for (const z of [-16, -6, 4, 14, 24]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(1.0, 15, 1.0), pillarMat);
        col.position.set(side * 36.8, 7.5, z);
        this.scene.add(col);
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 7.0, 0.16), sconceMat);
        strip.position.set(side * 36.2, 5.2, z);
        this.scene.add(strip);
      }

      // Elevated VIP mezzanine walkway pushed far out to sides
      const mezz = new THREE.Mesh(new THREE.BoxGeometry(6.0, 0.48, 38), pillarMat);
      mezz.position.set(side * 34.0, 5.2, 2.0);
      this.scene.add(mezz);
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 1.05, 38),
        new THREE.MeshStandardMaterial({
          color: '#b8cde8',
          transparent: true,
          opacity: 0.22,
          roughness: 0.08,
          metalness: 0.2,
        })
      );
      rail.position.set(side * 31.0, 5.95, 2.0);
      this.scene.add(rail);
      const handrail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.08, 38), trimMat);
      handrail.position.set(side * 31.0, 6.5, 2.0);
      this.scene.add(handrail);
    }

    // Overhead steel trusses spanning the mega dance floor
    const trussMat = new THREE.MeshStandardMaterial({
      color: '#2c303e',
      roughness: 0.42,
      metalness: 0.8,
    });
    for (const z of [-10, 1, 12]) {
      const truss = new THREE.Mesh(new THREE.BoxGeometry(44, 0.48, 0.48), trussMat);
      truss.position.set(0, 13.0, z);
      this.scene.add(truss);
    }

    // Central giant disco mirrorball
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), trussMat);
    rod.position.set(0, 13.8, 1.0);
    this.scene.add(rod);
    this.discoBall = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.18, 2),
      new THREE.MeshStandardMaterial({
        color: '#e8ecf5',
        metalness: 0.96,
        roughness: 0.08,
        flatShading: true,
      })
    );
    this.discoBall.position.set(0, 12.1, 1.0);
    this.scene.add(this.discoBall);

    // Moving-head concert beams (8 sweeping translucent cones across the 36m floor)
    const beamColors = ['#e5a93c', '#7fa6f0', '#e88b5a', '#e5a93c', '#82a2ed', '#d9a441', '#e88b5a', '#7fa6f0'];
    const beamX = [-17, -12, -7, -2.5, 2.5, 7, 12, 17];
    beamX.forEach((bx, idx) => {
      const coneGeo = new THREE.ConeGeometry(3.1, 15.0, 18, 1, true);
      coneGeo.translate(0, -7.5, 0);
      const coneMat = new THREE.MeshBasicMaterial({
        color: beamColors[idx],
        transparent: true,
        opacity: 0.05,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      const cone = new THREE.Mesh(coneGeo, coneMat);
      cone.position.set(bx, 12.9, idx % 2 === 0 ? -10 : 1);
      this.scene.add(cone);
      this.beams.push(cone);
    });
  }

  private buildStageAndBooths() {
    const stageMat = new THREE.MeshStandardMaterial({
      color: '#11121a',
      roughness: 0.25,
      metalness: 0.4,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#e0a943',
      roughness: 0.22,
      metalness: 0.88,
    });

    // Main wide stage behind massive 36x26m dance floor
    const stage = new THREE.Mesh(new THREE.BoxGeometry(36, 0.85, 8.2), stageMat);
    stage.position.set(0, 0.425, -18.5);
    stage.receiveShadow = true;
    this.scene.add(stage);

    const stageTrim = new THREE.Mesh(new THREE.BoxGeometry(36.2, 0.09, 0.16), brassMat);
    stageTrim.position.set(0, 0.85, -14.42);
    this.scene.add(stageTrim);

    // Side speaker stacks
    const spkMat = new THREE.MeshStandardMaterial({ color: '#0e1017', roughness: 0.72, metalness: 0.18 });
    const coneMat = new THREE.MeshStandardMaterial({ color: '#1b1f2c', roughness: 0.45, metalness: 0.42 });
    for (const side of [-1, 1]) {
      const stack = new THREE.Mesh(new THREE.BoxGeometry(2.4, 6.2, 2.0), spkMat);
      stack.position.set(side * 19.2, 3.1, -17.6);
      this.scene.add(stack);
      for (const wy of [1.2, 2.9, 4.7]) {
        const woofer = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.16, 18), coneMat);
        woofer.rotation.x = Math.PI / 2;
        woofer.position.set(side * 19.2, wy, -16.58);
        this.scene.add(woofer);
      }
    }

    // 3 DJ BOOTHS (Left, Center, Right)
    const boothXs = [-10.5, 0, 10.5];
    const boothBodyMat = new THREE.MeshStandardMaterial({
      color: '#191c28',
      roughness: 0.35,
      metalness: 0.5,
    });
    const deckMat = new THREE.MeshStandardMaterial({
      color: '#0e0f15',
      roughness: 0.25,
      metalness: 0.65,
    });

    boothXs.forEach((bx, idx) => {
      const group = new THREE.Group();
      group.position.set(bx, 0.85, -16.6);
      this.scene.add(group);

      // Desk body
      const body = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.3, 1.6), boothBodyMat);
      body.position.y = 0.65;
      body.castShadow = true;
      group.add(body);

      // Top highlight border
      const activeTrimMat = new THREE.MeshStandardMaterial({
        color: idx === 1 ? '#f0b84c' : '#586075',
        emissive: idx === 1 ? '#d9982c' : '#000000',
        emissiveIntensity: idx === 1 ? 0.9 : 0,
        roughness: 0.25,
        metalness: 0.75,
      });
      this.boothTrimMats.push(activeTrimMat);
      const topTrim = new THREE.Mesh(new THREE.BoxGeometry(4.92, 0.08, 1.7), activeTrimMat);
      topTrim.position.y = 1.31;
      group.add(topTrim);

      // Front DJ screen (waveform + booth number)
      const sc = createBoothScreenCanvas();
      this.boothScreens.push(sc);
      const frontScreen = new THREE.Mesh(
        new THREE.PlaneGeometry(4.2, 1.02),
        new THREE.MeshBasicMaterial({ map: sc.tex })
      );
      frontScreen.position.set(0, 0.68, 0.82);
      group.add(frontScreen);

      // Dual CDJ turntables & mixer
      for (const tx of [-1.35, 1.35]) {
        const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.4, 0.08, 22), deckMat);
        platter.position.set(tx, 1.39, 0.0);
        group.add(platter);
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.3, 0.015, 6, 24),
          activeTrimMat
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.set(tx, 1.435, 0.0);
        group.add(ring);
      }
      const mixer = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.1, 0.76), deckMat);
      mixer.position.set(0, 1.39, 0);
      group.add(mixer);

      // DJ click proxy box
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(5.0, 2.3, 2.0),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.set(bx, 1.85, -16.6);
      hit.userData = { boothIndex: idx as 0 | 1 | 2 };
      this.scene.add(hit);
      this.boothHitBoxes.push(hit);
    });

    // GIANT LED VIDEO CLIP SCREEN behind the 3 DJ booths
    const wallFrame = new THREE.Mesh(
      new THREE.BoxGeometry(22.2, 9.0, 0.55),
      new THREE.MeshStandardMaterial({ color: '#101218', roughness: 0.4, metalness: 0.65 })
    );
    wallFrame.position.set(0, 7.2, -22.2);
    this.scene.add(wallFrame);

    const goldBorder = new THREE.Mesh(new THREE.BoxGeometry(22.5, 0.14, 0.62), brassMat);
    goldBorder.position.set(0, 11.75, -22.2);
    this.scene.add(goldBorder);
    const goldBorderBot = goldBorder.clone();
    goldBorderBot.position.y = 2.65;
    this.scene.add(goldBorderBot);

    this.wallScreen = createWallScreenCanvas();
    this.wallMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(21.0, 8.1),
      new THREE.MeshBasicMaterial({ map: this.wallScreen.tex })
    );
    this.wallMesh.position.set(0, 7.2, -21.88);
    this.scene.add(this.wallMesh);
  }

  private buildLoungesAndBar() {
    const sofaMat = new THREE.MeshStandardMaterial({ color: '#241c2c', roughness: 0.52, metalness: 0.08 });
    const cushionMat = new THREE.MeshStandardMaterial({ color: '#33263d', roughness: 0.62, metalness: 0.06 });
    const tableMat = new THREE.MeshStandardMaterial({ color: '#181a24', roughness: 0.18, metalness: 0.55 });
    const brassMat = new THREE.MeshStandardMaterial({ color: '#d9a441', roughness: 0.25, metalness: 0.85 });
    const chairVelvetMat = new THREE.MeshStandardMaterial({ color: '#2b1e30', roughness: 0.48, metalness: 0.1 });
    const lampMat = new THREE.MeshStandardMaterial({
      color: '#ffdf9e',
      emissive: '#e5a93c',
      emissiveIntensity: 1.4,
    });
    const glassBottleMat = new THREE.MeshStandardMaterial({
      color: '#34d399',
      emissive: '#065f46',
      emissiveIntensity: 0.35,
      roughness: 0.12,
      metalness: 0.3,
    });

    const addSeatHitBox = (seat: SeatTarget, w: number, h: number, d: number, y: number) => {
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.set(seat.x, y, seat.z);
      hit.userData = { seat };
      this.scene.add(hit);
      this.seatHitBoxes.push(hit);
    };

    const buildLoungeChair = (x: number, z: number, rotY: number, seatId: string, label: string) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      this.scene.add(g);

      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 0.42, 12), brassMat);
      base.position.y = 0.21;
      g.add(base);

      const seatMesh = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.14, 0.62), chairVelvetMat);
      seatMesh.position.y = 0.46;
      seatMesh.castShadow = true;
      g.add(seatMesh);

      const backMesh = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.48, 0.12), chairVelvetMat);
      backMesh.position.set(0, 0.72, -0.27);
      backMesh.castShadow = true;
      g.add(backMesh);

      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.04, 0.14), brassMat);
      trim.position.set(0, 0.96, -0.27);
      g.add(trim);

      addSeatHitBox(
        { id: seatId, label, x, z, rotY, animationId: 'simple_sentar_cadeira' },
        0.92,
        1.1,
        0.92,
        0.55
      );
    };

    const buildBarStool = (x: number, z: number, rotY: number, seatId: string, label: string) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      this.scene.add(g);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.22, 0.66, 12), brassMat);
      leg.position.y = 0.33;
      g.add(leg);
      const footrest = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.015, 6, 16), brassMat);
      footrest.position.y = 0.26;
      footrest.rotation.x = Math.PI / 2;
      g.add(footrest);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.1, 16), chairVelvetMat);
      top.position.y = 0.68;
      top.castShadow = true;
      g.add(top);

      addSeatHitBox(
        { id: seatId, label, x, z, rotY, animationId: 'simple_sentar_banqueta' },
        0.72,
        0.95,
        0.72,
        0.5
      );
    };

    // 1. Dance-floor-side cocktail tables & clickable chairs (RIGHT NEXT TO THE LED FLOOR!)
    for (const side of [-1, 1]) {
      const faceDanceRot = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      for (const z of [-8.5, -2.0, 4.5, 11.0]) {
        const tx = side * 20.6;
        const tStem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.26, 0.88, 12), brassMat);
        tStem.position.set(tx, 0.44, z);
        this.scene.add(tStem);
        const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.07, 18), tableMat);
        tTop.position.set(tx, 0.89, z);
        this.scene.add(tTop);
        const tRim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.02, 6, 22), brassMat);
        tRim.position.set(tx, 0.91, z);
        tRim.rotation.x = Math.PI / 2;
        this.scene.add(tRim);
        const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.16, 10), lampMat);
        candle.position.set(tx, 0.99, z);
        this.scene.add(candle);

        // Two clickable chairs flanking each cocktail table facing toward the dance floor/table
        buildLoungeChair(
          tx - side * 0.95,
          z - 0.88,
          side < 0 ? 0.55 : -0.55,
          `chair_${side}_${z}_a`,
          'Sentar na cadeira'
        );
        buildLoungeChair(
          tx - side * 0.95,
          z + 0.88,
          side < 0 ? Math.PI - 0.55 : -Math.PI + 0.55,
          `chair_${side}_${z}_b`,
          'Sentar na cadeira'
        );
      }

      // 2. Left & Right VIP lounge booths (clickable sofas to sit/relax!)
      for (const z of [-6, 3, 12]) {
        const sx = side * 28.4;
        const sofa = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.52, 4.8), sofaMat);
        sofa.position.set(sx, 0.26, z);
        sofa.castShadow = true;
        this.scene.add(sofa);
        const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.14, 4.5), cushionMat);
        cushion.position.set(sx - side * 0.08, 0.54, z);
        this.scene.add(cushion);
        const back = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.25, 4.8), sofaMat);
        back.position.set(side * 29.1, 0.625, z);
        this.scene.add(back);

        // Two clickable seats per VIP sofa
        addSeatHitBox(
          {
            id: `sofa_${side}_${z}_a`,
            label: 'Sentar no sofá VIP',
            x: sx - side * 0.35,
            z: z - 1.15,
            rotY: faceDanceRot,
            animationId: 'simple_sentar_relax',
          },
          1.4,
          1.0,
          1.9,
          0.55
        );
        addSeatHitBox(
          {
            id: `sofa_${side}_${z}_b`,
            label: 'Sentar no sofá VIP',
            x: sx - side * 0.35,
            z: z + 1.15,
            rotY: faceDanceRot,
            animationId: 'simple_sentar_relax',
          },
          1.4,
          1.0,
          1.9,
          0.55
        );

        const table = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.58, 0.55, 18), tableMat);
        table.position.set(side * 25.6, 0.275, z);
        this.scene.add(table);
        const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.24, 12), lampMat);
        lamp.position.set(side * 25.6, 0.66, z);
        this.scene.add(lamp);
      }

      // Velvet stanchion posts cleanly framing the dance floor wings
      for (const z of [-10, -4, 2, 8, 13.5]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.95, 10), brassMat);
        post.position.set(side * 23.0, 0.475, z);
        this.scene.add(post);
      }
    }

    // 3. Front-edge dance floor lounge zone (low height — open sightlines!)
    for (const bx of [-13.5, -9.5, -5.5, 5.5, 9.5, 13.5]) {
      buildLoungeChair(bx, 16.4, Math.PI, `front_chair_${bx}`, 'Sentar perto da pista');
    }
    // Two central low lounge rugs + clickable lie-down loungers at front edge
    for (const cx of [-2.4, 2.4]) {
      const rug = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.08, 1.35), cushionMat);
      rug.position.set(cx, 0.04, 17.6);
      this.scene.add(rug);
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.16, 0.95), brassMat);
      pillow.position.set(cx - 0.82, 0.12, 17.6);
      this.scene.add(pillow);
      addSeatHitBox(
        {
          id: `lounge_lie_${cx}`,
          label: 'Deitar no lounge',
          x: cx,
          z: 17.6,
          rotY: Math.PI / 2,
          animationId: 'simple_deitar_costas',
        },
        2.4,
        0.5,
        1.4,
        0.25
      );
    }

    // 4. Low open island bar positioned on the left & right wings with clickable stools + bottles
    for (const side of [-1, 1]) {
      const barCounter = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 1.05, 12.6),
        new THREE.MeshStandardMaterial({ color: '#181a24', roughness: 0.22, metalness: 0.4 })
      );
      barCounter.position.set(side * 32.2, 0.525, 2.5);
      barCounter.castShadow = true;
      this.scene.add(barCounter);
      const barTop = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.1, 12.9), brassMat);
      barTop.position.set(side * 32.2, 1.08, 2.5);
      this.scene.add(barTop);

      // Decorative glowing cocktail bottles & glasses on top of the bar (very low!)
      for (let i = -4; i <= 4; i++) {
        const bottle = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.28, 10), glassBottleMat);
        bottle.position.set(side * 32.45, 1.26, 2.5 + i * 1.15);
        this.scene.add(bottle);
      }

      // Clickable bar stools facing the bar counter
      for (let i = -2; i <= 2; i++) {
        const sz = 2.5 + i * 2.25;
        buildBarStool(
          side * 30.45,
          sz,
          side < 0 ? -Math.PI / 2 : Math.PI / 2,
          `bar_stool_${side}_${i}`,
          'Sentar na banqueta do bar'
        );
      }
    }

    // 5. Compact front-side open mini bar behind the lounge chairs (z = 21.8, height 1.05m — zero obstruction!)
    const frontBar = new THREE.Mesh(
      new THREE.BoxGeometry(10.5, 1.02, 1.4),
      new THREE.MeshStandardMaterial({ color: '#181a24', roughness: 0.24, metalness: 0.42 })
    );
    frontBar.position.set(0, 0.51, 22.0);
    this.scene.add(frontBar);
    const frontBarTop = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.1, 1.65), brassMat);
    frontBarTop.position.set(0, 1.05, 22.0);
    this.scene.add(frontBarTop);
    for (let i = -2; i <= 2; i++) {
      buildBarStool(i * 2.0, 20.6, 0, `front_stool_${i}`, 'Sentar no bar da pista');
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.26, 10), lampMat);
      glass.position.set(i * 2.0 + 0.5, 1.22, 22.0);
      this.scene.add(glass);
    }
  }

  private buildPoolTables() {
    const woodMat = new THREE.MeshStandardMaterial({
      color: '#3f2216',
      roughness: 0.34,
      metalness: 0.14,
    });
    const feltMat = new THREE.MeshStandardMaterial({
      color: '#0e6b43',
      roughness: 0.9,
      metalness: 0.04,
    });
    const cushionMat = new THREE.MeshStandardMaterial({
      color: '#0b5636',
      roughness: 0.88,
      metalness: 0.04,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: '#d9a441',
      roughness: 0.22,
      metalness: 0.88,
    });
    const pocketMat = new THREE.MeshStandardMaterial({
      color: '#0b0b0f',
      roughness: 0.9,
      metalness: 0.05,
    });
    const cueWoodMat = new THREE.MeshStandardMaterial({
      color: '#c9975c',
      roughness: 0.42,
      metalness: 0.08,
    });
    const ballColors = [
      '#f4c524', '#1f5fd6', '#dc2b2b', '#6e2db8', '#f26a1b',
      '#178349', '#7a1f24', '#15151a', '#f4c524', '#1f5fd6',
      '#dc2b2b', '#6e2db8', '#f26a1b', '#178349', '#7a1f24',
    ];

    const tablePositions: { x: number; z: number; idx: 0 | 1 }[] = [
      { x: 18.0, z: 16.6, idx: 0 },
      { x: -18.0, z: 16.6, idx: 1 },
    ];

    for (const tp of tablePositions) {
      const group = new THREE.Group();
      group.position.set(tp.x, 0, tp.z);

      // Subtle golden floor ring inviting players to click
      const ringGeo = new THREE.RingGeometry(2.65, 2.82, 48);
      ringGeo.rotateX(-Math.PI / 2);
      const ring = new THREE.Mesh(
        ringGeo,
        new THREE.MeshBasicMaterial({
          color: '#e5a93c',
          transparent: true,
          opacity: 0.28,
          side: THREE.DoubleSide,
        })
      );
      ring.position.y = 0.03;
      group.add(ring);

      // 4 sculpted legs
      for (const lx of [-1.7, 1.7]) {
        for (const lz of [-0.9, 0.9]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.24), woodMat);
          leg.position.set(lx, 0.39, lz);
          leg.castShadow = true;
          group.add(leg);
          const foot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.28), brassMat);
          foot.position.set(lx, 0.04, lz);
          group.add(foot);
        }
      }

      // Main wooden cabinet body
      const body = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.22, 2.3), woodMat);
      body.position.y = 0.82;
      body.castShadow = true;
      body.receiveShadow = true;
      group.add(body);

      // Emerald tournament felt surface
      const felt = new THREE.Mesh(new THREE.BoxGeometry(3.64, 0.06, 1.84), feltMat);
      felt.position.y = 0.94;
      felt.receiveShadow = true;
      group.add(felt);

      // Cushions & wood outer rails
      const railConfigs: [number, number, number, number][] = [
        [0, -1.03, 4.14, 0.24],
        [0, 1.03, 4.14, 0.24],
        [-1.95, 0, 0.24, 2.02],
        [1.95, 0, 0.24, 2.02],
      ];
      for (const [rx, rz, rw, rd] of railConfigs) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.12, rd), woodMat);
        rail.position.set(rx, 0.98, rz);
        rail.castShadow = true;
        group.add(rail);
      }
      const cushionConfigs: [number, number, number, number][] = [
        [0, -0.9, 3.55, 0.08],
        [0, 0.9, 3.55, 0.08],
        [-1.81, 0, 0.08, 1.72],
        [1.81, 0, 0.08, 1.72],
      ];
      for (const [cx, cz, cw, cd] of cushionConfigs) {
        const c = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.07, cd), cushionMat);
        c.position.set(cx, 0.98, cz);
        group.add(c);
      }

      // Brass corner plates & diamond sights
      for (const cx of [-1.96, 1.96]) {
        for (const cz of [-1.04, 1.04]) {
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.13, 14), brassMat);
          cap.position.set(cx, 0.985, cz);
          group.add(cap);
        }
      }

      // 6 pockets (corners + middle sides)
      const pocketPts: [number, number][] = [
        [-1.78, -0.88], [0, -0.93], [1.78, -0.88],
        [-1.78, 0.88], [0, 0.93], [1.78, 0.88],
      ];
      for (const [px, pz] of pocketPts) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.11, 0.09, 14), pocketMat);
        p.position.set(px, 0.955, pz);
        group.add(p);
      }

      // Shiny white cue ball
      const cueBall = new THREE.Mesh(
        new THREE.SphereGeometry(0.056, 12, 10),
        new THREE.MeshStandardMaterial({ color: '#f7f7f2', roughness: 0.12, metalness: 0.08 })
      );
      cueBall.position.set(-0.92, 1.025, 0);
      group.add(cueBall);

      // Triangle rack of 15 shiny balls
      let bi = 0;
      for (let row = 0; row < 5; row++) {
        const bx = 0.72 + row * 0.103;
        const startZ = -row * 0.058;
        for (let col = 0; col <= row; col++) {
          const bm = new THREE.Mesh(
            new THREE.SphereGeometry(0.055, 10, 8),
            new THREE.MeshStandardMaterial({
              color: ballColors[bi % ballColors.length],
              roughness: 0.16,
              metalness: 0.1,
            })
          );
          bm.position.set(bx, 1.025, startZ + col * 0.116);
          group.add(bm);
          bi++;
        }
      }

      // Two resting cues along the table edge
      const cue1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.022, 1.6, 8), cueWoodMat);
      cue1.rotation.z = Math.PI / 2;
      cue1.rotation.y = 0.12;
      cue1.position.set(-0.5, 1.06, 1.03);
      group.add(cue1);

      // Small floating overhead pendant light bar (clean high clearance so sightlines stay open)
      const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.14, 0.42),
        new THREE.MeshStandardMaterial({
          color: '#1b1d24',
          emissive: '#e8b95c',
          emissiveIntensity: 0.65,
          roughness: 0.3,
          metalness: 0.6,
        })
      );
      lamp.position.set(0, 3.05, 0);
      group.add(lamp);
      const poolLabelTex = createTextBadgeCanvas(`SINUCA ${tp.idx + 1} · 8 BALL`, 'Clique para jogar');
      const labelMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2.35, 0.56),
        new THREE.MeshBasicMaterial({ map: poolLabelTex, transparent: true, side: THREE.DoubleSide })
      );
      labelMesh.position.set(0, 3.45, 0);
      group.add(labelMesh);

      // Clickable invisible hitbox wrapping the pool table
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(4.6, 2.2, 2.8),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.set(0, 1.1, 0);
      hit.userData = { tableIndex: tp.idx, standX: tp.x, standZ: tp.z - 2.35 };
      group.add(hit);
      this.poolHitBoxes.push(hit);

      this.scene.add(group);
    }
  }

  private drawScreens(timeSec: number) {
    // Redraw canvases ~10fps max to stay buttery even on software WebGL
    if (timeSec - this.lastCanvasRedraw < 0.11) return;
    this.lastCanvasRedraw = timeSec;

    // 1. Giant Wall Screen
    const active = this.booths[this.activeBoothIndex];
    const wCtx = this.wallScreen.ctx;
    const W = 1024;
    const H = 512;
    const bgGrad = wCtx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#0f1220');
    bgGrad.addColorStop(0.5, '#1b1628');
    bgGrad.addColorStop(1, '#101424');
    wCtx.fillStyle = bgGrad;
    wCtx.fillRect(0, 0, W, H);

    // Animated equalizer bars
    const barCount = 48;
    const barW = (W - 96) / barCount;
    for (let i = 0; i < barCount; i++) {
      const amp = active?.track
        ? 0.25 + Math.abs(Math.sin(timeSec * 4.5 + i * 0.45) * Math.cos(timeSec * 2.1 + i * 0.15)) * 0.72
        : 0.1 + Math.abs(Math.sin(timeSec * 1.6 + i * 0.3)) * 0.2;
      const bh = amp * 260;
      const g = wCtx.createLinearGradient(0, H - 30 - bh, 0, H - 30);
      g.addColorStop(0, '#f2c15d');
      g.addColorStop(1, 'rgba(98, 124, 196, 0.35)');
      wCtx.fillStyle = g;
      wCtx.fillRect(48 + i * barW, H - 30 - bh, barW - 5, bh);
    }

    wCtx.textAlign = 'center';
    if (active?.track) {
      wCtx.fillStyle = '#e5a93c';
      wCtx.font = 'bold 26px sans-serif';
      wCtx.fillText(`CABINE ${this.activeBoothIndex + 1} · TOCANDO AGORA`, W / 2, 125);
      wCtx.fillStyle = '#f8f8fa';
      wCtx.font = 'bold 52px sans-serif';
      wCtx.fillText(active.track.title.slice(0, 34), W / 2, 200);
      wCtx.fillStyle = '#c9cdd8';
      wCtx.font = '32px sans-serif';
      wCtx.fillText(`${active.track.artist} · DJ ${active.djName || 'Clube'}`, W / 2, 255);
      // Progress bar
      const elapsed = Math.max(0, (Date.now() - active.startedAt) / 1000);
      const frac = Math.min(1, elapsed / Math.max(1, active.track.durationSec));
      wCtx.fillStyle = 'rgba(255,255,255,0.18)';
      wCtx.fillRect(160, 300, W - 320, 8);
      wCtx.fillStyle = '#e5a93c';
      wCtx.fillRect(160, 300, (W - 320) * frac, 8);
    } else {
      wCtx.fillStyle = '#e5a93c';
      wCtx.font = 'bold 30px sans-serif';
      wCtx.fillText('CLUBE NOITE · PALCO PRINCIPAL', W / 2, 165);
      wCtx.fillStyle = '#f4f4f6';
      wCtx.font = 'bold 58px sans-serif';
      wCtx.fillText('Escolha uma música na Cabine DJ', W / 2, 238);
      wCtx.fillStyle = '#a6adc0';
      wCtx.font = '26px sans-serif';
      wCtx.fillText('Clique em qualquer uma das 3 cabines abaixo para tocar o clipe aqui', W / 2, 290);
    }
    this.wallScreen.tex.needsUpdate = true;

    // 2. Three DJ Booth Front Screens
    this.boothScreens.forEach((sc, idx) => {
      const b = this.booths[idx];
      const ctx = sc.ctx;
      const isFocused = idx === this.activeBoothIndex;
      ctx.fillStyle = isFocused ? '#1c1812' : '#0f121d';
      ctx.fillRect(0, 0, 512, 256);

      for (let i = 0; i < 24; i++) {
        const h = b?.track
          ? 24 + Math.abs(Math.sin(timeSec * 6.0 + i * 0.6 + idx)) * 120
          : 12 + Math.abs(Math.sin(timeSec * 2 + i * 0.4 + idx)) * 32;
        ctx.fillStyle = isFocused ? '#e5a93c' : '#5874ad';
        ctx.fillRect(20 + i * 20, 236 - h, 14, h);
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = isFocused ? '#f5c35b' : '#b8c3d9';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(`CABINE ${idx + 1}`, 256, 68);
      ctx.fillStyle = '#f4f4f5';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText(b?.track ? b.track.title.slice(0, 24) : 'Livre · Clique para DJ', 256, 118);
      ctx.fillStyle = '#a8aebf';
      ctx.font = '20px sans-serif';
      ctx.fillText(b?.track ? b.track.artist.slice(0, 26) : 'Toque qualquer cantor', 256, 154);

      sc.tex.needsUpdate = true;

      // Highlight trim
      const trim = this.boothTrimMats[idx];
      if (trim) {
        trim.color.set(isFocused ? '#f0b84c' : '#596176');
        trim.emissive.set(isFocused ? '#d9982c' : '#000000');
        trim.emissiveIntensity = isFocused ? 0.95 : 0;
      }
    });
  }

  private bindEvents() {
    window.addEventListener('resize', this.onResize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.addEventListener('pointerup', this.onPointerUp);
    this.renderer.domElement.addEventListener('pointermove', this.onPointerMove);
    this.renderer.domElement.addEventListener('webglcontextlost', this.onContextLost);
  }

  private onContextLost = (e: Event) => {
    e.preventDefault();
  };

  private onResize = () => {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private onKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    this.keys[e.code] = true;
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private onPointerDown = (e: PointerEvent) => {
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  private onPointerMove = (e: PointerEvent) => {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const playerBoxes: THREE.Mesh[] = [];
    for (const p of this.players.values()) playerBoxes.push(p.hitBox);
    const hits = this.raycaster.intersectObjects(
      [...this.seatHitBoxes, ...this.boothHitBoxes, ...this.poolHitBoxes, ...playerBoxes],
      false
    );
    this.renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default';
  };

  private onPointerUp = (e: PointerEvent) => {
    const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (dist > 6) return; // drag orbit, not click

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.mouse, this.camera);

    // 1. Check DJ booth clicks
    const boothHits = this.raycaster.intersectObjects(this.boothHitBoxes, false);
    if (boothHits.length > 0) {
      const idx = boothHits[0].object.userData.boothIndex as 0 | 1 | 2;
      this.callbacks.onBoothClick(idx);
      return;
    }

    // 1b. Check 8 Ball Pool table clicks
    const poolHits = this.raycaster.intersectObjects(this.poolHitBoxes, false);
    if (poolHits.length > 0) {
      const tableIndex = poolHits[0].object.userData.tableIndex as 0 | 1;
      const sx = poolHits[0].object.userData.standX as number;
      const sz = poolHits[0].object.userData.standZ as number;
      const local = this.getLocalPlayer();
      if (local) {
        local.targetX = sx;
        local.targetZ = sz;
        this.callbacks.onLocalMoveTick(local.x, local.z, sx, sz, Math.atan2(sz - local.z, sx - local.x));
      }
      this.targetRing.position.set(sx, 0.08, sz);
      (this.targetRing.material as THREE.MeshBasicMaterial).opacity = 0.85;
      this.callbacks.onPoolTableClick?.(tableIndex);
      return;
    }

    // 2. Check clickable chairs, bar stools, VIP sofas & lounge loungers
    const seatHits = this.raycaster.intersectObjects(this.seatHitBoxes, false);
    if (seatHits.length > 0) {
      const seat = seatHits[0].object.userData.seat as SeatTarget;
      const local = this.getLocalPlayer();
      if (local) {
        local.x = seat.x;
        local.z = seat.z;
        local.targetX = seat.x;
        local.targetZ = seat.z;
        local.rotY = seat.rotY;
        local.animation = { id: seat.animationId, kind: 'simples', startedAt: Date.now() };
      }
      this.targetRing.position.set(seat.x, 0.08, seat.z);
      (this.targetRing.material as THREE.MeshBasicMaterial).opacity = 0.8;
      this.callbacks.onSeatClick(seat);
      return;
    }

    // 3. Check player clicks (self -> open emoji picker; other -> select for duo)
    const hitBoxes: THREE.Mesh[] = [];
    for (const p of this.players.values()) {
      hitBoxes.push(p.hitBox);
    }
    const pHits = this.raycaster.intersectObjects(hitBoxes, false);
    if (pHits.length > 0) {
      const uid = pHits[0].object.userData.userId as string;
      if (uid === this.localUserId) {
        this.callbacks.onSelfAvatarClick?.();
      } else {
        this.callbacks.onPlayerClick(uid);
      }
      return;
    }

    // 4. Check floor walk click (massive open dance floor + wings)
    const fHits = this.raycaster.intersectObject(this.walkFloor, false);
    if (fHits.length > 0) {
      const pt = fHits[0].point;
      const tx = THREE.MathUtils.clamp(pt.x, -30.5, 30.5);
      const tz = THREE.MathUtils.clamp(pt.z, -12.6, 26.5);
      this.targetRing.position.set(tx, 0.08, tz);
      (this.targetRing.material as THREE.MeshBasicMaterial).opacity = 0.85;
      const local = this.getLocalPlayer();
      if (local) {
        if (
          local.animation.id.startsWith('simple_sentar_') ||
          local.animation.id.startsWith('simple_deitar_')
        ) {
          local.animation = { id: 'idle', kind: 'idle', startedAt: Date.now() };
          this.callbacks.onAutoStand();
        }
        local.targetX = tx;
        local.targetZ = tz;
        const dx = tx - local.x;
        const dz = tz - local.z;
        const rotY = Math.hypot(dx, dz) > 0.01 ? Math.atan2(dx, dz) : local.rotY;
        this.callbacks.onLocalMoveTick(local.x, local.z, tx, tz, rotY);
      } else {
        this.callbacks.onFloorClick(tx, tz);
      }
    }
  };

  public setLocalUserId(id: string | null) {
    this.localUserId = id;
  }

  public setBooths(booths: DJBoothState[], activeBoothIndex: 0 | 1 | 2) {
    this.booths = booths;
    this.activeBoothIndex = activeBoothIndex;
    this.lastCanvasRedraw = -10;
  }

  public setCameraPreset(preset: CameraPreset) {
    this.currentPreset = preset;
    this.cameraTransitionActive = true;
  }

  public setPreviewOverrideAnimation(anim: ActiveAnimationState | null) {
    this.previewOverrideAnim = anim;
  }

  public syncPlayers(list: PlayerState[]) {
    const alive = new Set<string>();
    for (const p of list) {
      alive.add(p.id);
      this.upsertPlayer(p);
    }
    for (const [id] of this.players) {
      if (!alive.has(id)) this.removePlayer(id);
    }
  }

  public upsertPlayer(p: PlayerState) {
    const key = JSON.stringify(p.avatar) + (p.isVip ? 'V' : '') + (p.isAdmin ? 'A' : '');
    const existing = this.players.get(p.id);
    if (existing) {
      existing.targetX = p.targetX;
      existing.targetZ = p.targetZ;
      existing.rotY = p.rotY;
      existing.animation = p.animation;
      if (Math.hypot(existing.x - p.x, existing.z - p.z) > 2.5) {
        existing.x = p.x;
        existing.z = p.z;
        existing.rig.root.position.set(p.x, 0, p.z);
      }
      if (existing.appearanceKey !== key) {
        this.scene.remove(existing.rig.root);
        existing.rig.dispose();
        const rig = buildAvatar(p.avatar, { isVip: p.isVip, isAdmin: p.isAdmin });
        rig.root.position.set(existing.x, 0, existing.z);
        rig.root.rotation.y = existing.rotY;
        this.scene.add(rig.root);
        existing.rig = rig;
        existing.appearanceKey = key;
        existing.isVip = p.isVip;
        existing.isAdmin = p.isAdmin;
      }
      return;
    }

    const rig = buildAvatar(p.avatar, { isVip: p.isVip, isAdmin: p.isAdmin });
    rig.root.position.set(p.x, 0, p.z);
    rig.root.rotation.y = p.rotY;
    this.scene.add(rig.root);

    const hitBox = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.45, 1.9, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitBox.position.set(p.x, 0.95, p.z);
    hitBox.userData = { userId: p.id };
    this.scene.add(hitBox);

    this.players.set(p.id, {
      id: p.id,
      rig,
      appearanceKey: key,
      isVip: p.isVip,
      isAdmin: p.isAdmin,
      x: p.x,
      z: p.z,
      targetX: p.targetX,
      targetZ: p.targetZ,
      rotY: p.rotY,
      animation: p.animation,
      hitBox,
    });
  }

  public updatePlayerMove(id: string, targetX: number, targetZ: number, x: number, z: number, rotY: number) {
    const p = this.players.get(id);
    if (!p) return;
    p.targetX = targetX;
    p.targetZ = targetZ;
    p.rotY = rotY;
    if (Math.hypot(p.x - x, p.z - z) > 2.2) {
      p.x = x;
      p.z = z;
    }
  }

  public updatePlayerAvatar(id: string, avatar: AvatarAppearance, isVip: boolean) {
    const p = this.players.get(id);
    if (!p) return;
    const key = JSON.stringify(avatar) + (isVip ? 'V' : '') + (p.isAdmin ? 'A' : '');
    if (p.appearanceKey === key) return;
    this.scene.remove(p.rig.root);
    p.rig.dispose();
    const rig = buildAvatar(avatar, { isVip, isAdmin: p.isAdmin });
    rig.root.position.set(p.x, 0, p.z);
    rig.root.rotation.y = p.rotY;
    this.scene.add(rig.root);
    p.rig = rig;
    p.appearanceKey = key;
    p.isVip = isVip;
  }

  public updatePlayerAnimation(id: string, anim: ActiveAnimationState) {
    const p = this.players.get(id);
    if (!p) return;
    p.animation = anim;
  }

  public removePlayer(id: string) {
    const p = this.players.get(id);
    if (!p) return;
    this.scene.remove(p.rig.root);
    this.scene.remove(p.hitBox);
    p.rig.dispose();
    p.hitBox.geometry.dispose();
    (p.hitBox.material as THREE.Material).dispose();
    this.players.delete(id);
  }

  private getLocalPlayer(): ScenePlayer | undefined {
    return this.localUserId ? this.players.get(this.localUserId) : undefined;
  }

  private stepSimulation(dt: number, elapsed: number) {
    // Handle WASD keyboard movement for local player
    const local = this.getLocalPlayer();
    if (local) {
      let mx = 0;
      let mz = 0;
      if (this.keys['KeyW'] || this.keys['ArrowUp']) mz -= 1;
      if (this.keys['KeyS'] || this.keys['ArrowDown']) mz += 1;
      if (this.keys['KeyA'] || this.keys['ArrowLeft']) mx -= 1;
      if (this.keys['KeyD'] || this.keys['ArrowRight']) mx += 1;
      if (mx !== 0 || mz !== 0) {
        if (
          local.animation.id.startsWith('simple_sentar_') ||
          local.animation.id.startsWith('simple_deitar_')
        ) {
          local.animation = { id: 'idle', kind: 'idle', startedAt: Date.now() };
          this.callbacks.onAutoStand();
        }
        const len = Math.hypot(mx, mz);
        const speed = 4.6;
        const nx = THREE.MathUtils.clamp(local.x + (mx / len) * speed * dt, -30.5, 30.5);
        const nz = THREE.MathUtils.clamp(local.z + (mz / len) * speed * dt, -12.6, 26.5);
        local.targetX = nx;
        local.targetZ = nz;
        local.x = nx;
        local.z = nz;
        local.rotY = Math.atan2(mx, mz);
        const now = performance.now();
        if (now - this.lastMoveEmitAt > 120) {
          this.lastMoveEmitAt = now;
          this.callbacks.onLocalMoveTick(local.x, local.z, local.targetX, local.targetZ, local.rotY);
        }
      }
    }

    // Fade floor target ring
    const ringMat = this.targetRing.material as THREE.MeshBasicMaterial;
    if (ringMat.opacity > 0.01) {
      ringMat.opacity = Math.max(0, ringMat.opacity - dt * 0.9);
      const s = 1 + (1 - ringMat.opacity) * 0.5;
      this.targetRing.scale.set(s, s, 1);
    }

    // Animate players
    for (const p of this.players.values()) {
      const dx = p.targetX - p.x;
      const dz = p.targetZ - p.z;
      const dist = Math.hypot(dx, dz);
      const isWalking = dist > 0.08;
      if (isWalking) {
        const step = Math.min(dist, 4.2 * dt);
        p.x += (dx / dist) * step;
        p.z += (dz / dist) * step;
        p.rotY = Math.atan2(dx, dz);
      }
      p.rig.root.position.set(p.x, 0, p.z);
      p.rig.root.rotation.y = THREE.MathUtils.damp(
        p.rig.root.rotation.y,
        p.rotY,
        12,
        dt
      );
      p.hitBox.position.set(p.x, 0.95, p.z);

      const anim =
        p.id === this.localUserId && this.previewOverrideAnim
          ? this.previewOverrideAnim
          : p.animation;
      applyAvatarAnimation(p.rig, anim, elapsed, isWalking);
    }

    // Club atmosphere animations
    this.discoBall.rotation.y = elapsed * 0.25;
    this.floorMat.emissiveIntensity = 0.72 + Math.sin(elapsed * 4.2) * 0.22;
    this.beams.forEach((cone, idx) => {
      cone.rotation.z = Math.sin(elapsed * 0.65 + idx * 1.1) * 0.42;
      cone.rotation.x = Math.cos(elapsed * 0.45 + idx * 0.9) * 0.35;
    });

    // Camera preset smooth transitions
    if (this.cameraTransitionActive) {
      if (this.currentPreset === 'geral') {
        _camGoalPos.set(0, 12.6, 28.5);
        _camGoalTarget.set(0, 2.2, -5.0);
      } else if (this.currentPreset === 'pista') {
        _camGoalPos.set(16.5, 7.2, 18.5);
        _camGoalTarget.set(0, 1.4, 0.5);
      } else if (this.currentPreset === 'palco') {
        _camGoalPos.set(0, 6.2, -0.5);
        _camGoalTarget.set(0, 5.2, -20.5);
      } else if (this.currentPreset === 'avatar' && local) {
        const frontX = local.x + Math.sin(local.rotY) * 3.1;
        const frontZ = local.z + Math.cos(local.rotY) * 3.1;
        _camGoalPos.set(frontX, 1.65, frontZ);
        _camGoalTarget.set(local.x, 1.25, local.z);
      }
      this.camera.position.lerp(_camGoalPos, 1 - Math.exp(-5.0 * dt));
      this.controls.target.lerp(_camGoalTarget, 1 - Math.exp(-5.0 * dt));
      if (this.camera.position.distanceTo(_camGoalPos) < 0.06) {
        this.cameraTransitionActive = false;
      }
    }

    this.drawScreens(elapsed);
  }

  private projectOverlays() {
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    const labels: LabelProjection[] = [];

    for (const p of this.players.values()) {
      p.rig.nameAnchor.getWorldPosition(_vec3);
      _vec3.project(this.camera);
      const visible = _vec3.z > -1 && _vec3.z < 1 && Math.abs(_vec3.x) < 1.1 && Math.abs(_vec3.y) < 1.1;
      labels.push({
        id: p.id,
        x: (_vec3.x * 0.5 + 0.5) * w,
        y: (-_vec3.y * 0.5 + 0.5) * h,
        visible,
      });
    }

    // Giant LED video screen quad projection
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    let allInFront = true;
    for (const c of this.wallCornersLocal) {
      _vec3.copy(c).applyMatrix4(this.wallMesh.matrixWorld);
      _vec3.project(this.camera);
      if (_vec3.z <= -1 || _vec3.z >= 1) allInFront = false;
      const sx = (_vec3.x * 0.5 + 0.5) * w;
      const sy = (-_vec3.y * 0.5 + 0.5) * h;
      minX = Math.min(minX, sx);
      maxX = Math.max(maxX, sx);
      minY = Math.min(minY, sy);
      maxY = Math.max(maxY, sy);
    }
    const wallW = maxX - minX;
    const wallH = maxY - minY;
    const wallRect: ScreenWallRect = {
      left: minX,
      top: minY,
      width: Math.max(0, wallW),
      height: Math.max(0, wallH),
      visible: allInFront && wallW > 140 && wallH > 70 && maxX > 0 && minX < w && maxY > 0 && minY < h,
    };

    this.callbacks.onFrameProjections(labels, wallRect);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (status === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private startLoop() {
    const tick = () => {
      if (this.disposed) return;
      const dt = Math.min(this.clock.getDelta(), 0.1);
      const elapsed = this.clock.getElapsedTime();
      this.stepSimulation(dt, elapsed);
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
      this.projectOverlays();

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };
    tick();
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    window.removeEventListener('resize', this.onResize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown);
    this.renderer.domElement.removeEventListener('pointerup', this.onPointerUp);
    this.renderer.domElement.removeEventListener('pointermove', this.onPointerMove);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.onContextLost);
    for (const id of Array.from(this.players.keys())) {
      this.removePlayer(id);
    }
    this.controls.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
