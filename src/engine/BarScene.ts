import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { FLAVORS } from '../data/products';
import {
  BAR_ASPECT,
  createBackLabelTexture,
  createBarGeometry,
  createShadowTexture,
} from './barMesh';

export interface SceneAnchorState {
  activeFlavor: number; // 0..3
  heroPos: number; // continuous carousel position
  insideProgress: number; // 0 = hero, 0..1 = inside pinned
  shopDockProgress: number; // 0 = inside, 1 = docked in shop card
  shopVisible: number; // 1 while shop card is visible, fades out below shop
  flipRotY: number; // current animated Y rotation in Inside
  stormQ: number; // 0..1 storm intensity
  cardTiltX: number;
  cardTiltY: number;
  pokeX: number;
  pokeY: number;
  reducedMotion: boolean;
}

interface BarInstance {
  group: THREE.Group;
  frontMat: THREE.MeshPhysicalMaterial;
  backMat: THREE.MeshPhysicalMaterial;
  shadow: THREE.Mesh;
  slotOffset: number; // -3..+3 for arc slots
  flavorIdx: number;
}

const CAM_Z = 1400;

export class BarScene {
  private canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private frontTextures: THREE.Texture[] = [];
  private backTextures: THREE.CanvasTexture[] = [];
  private arcBars: BarInstance[] = [];
  private heroBar: BarInstance;
  private raycaster = new THREE.Raycaster();
  private pointer = new THREE.Vector2();
  private vw = window.innerWidth;
  private vh = window.innerHeight;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const isSoftware = /SwiftShader|llvmpipe|Software/i.test(
      navigator.userAgent
    );

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSoftware ? 1.5 : 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.96;

    this.scene = new THREE.Scene();

    const fov = 2 * Math.atan(this.vh / 2 / CAM_Z) * (180 / Math.PI);
    this.camera = new THREE.PerspectiveCamera(fov, this.vw / this.vh, 10, 5000);
    this.camera.position.set(0, 0, CAM_Z);

    // Subtle matte studio environment (eliminates harsh specular hotspots over typography)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    pmrem.dispose();

    // Soft, even studio lighting for crisp readability
    const ambient = new THREE.AmbientLight(0xffffff, 0.96);
    this.scene.add(ambient);

    const key = new THREE.DirectionalLight(0xfffaf4, 0.68);
    key.position.set(-540, 680, 1300);
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0xffffff, 0.32);
    rim.position.set(540, -240, 860);
    this.scene.add(rim);

    // Load front wrapper textures
    const loader = new THREE.TextureLoader();
    this.frontTextures = FLAVORS.map((f) => {
      const tex = loader.load(f.wrapperImg);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      return tex;
    });

    // Build procedural PT-BR back nutrition textures
    this.backTextures = FLAVORS.map((f) => createBackLabelTexture(f));

    // Re-render back textures once webfonts finish loading
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (this.disposed) return;
        this.backTextures.forEach((oldTex, i) => {
          const fresh = createBackLabelTexture(FLAVORS[i]);
          this.backTextures[i] = fresh;
          oldTex.dispose();
        });
        this.syncMaterials();
      });
    }

    // Shared pillow geometry & contact shadow
    const { frontGeo, backGeo } = createBarGeometry();
    const shadowGeo = new THREE.PlaneGeometry(1.45, 0.55);
    const shadowTex = createShadowTexture();

    const makeBar = (slotOffset: number): BarInstance => {
      const group = new THREE.Group();
      const frontMat = new THREE.MeshPhysicalMaterial({
        map: this.frontTextures[1],
        roughness: 0.72,
        metalness: 0.03,
        clearcoat: 0.1,
        clearcoatRoughness: 0.62,
        envMapIntensity: 0.2,
        transparent: true,
        opacity: 1,
      });
      const backMat = new THREE.MeshPhysicalMaterial({
        map: this.backTextures[1],
        roughness: 0.74,
        metalness: 0.02,
        clearcoat: 0.08,
        clearcoatRoughness: 0.65,
        envMapIntensity: 0.18,
        transparent: true,
        opacity: 1,
      });

      const frontMesh = new THREE.Mesh(frontGeo, frontMat);
      const backMesh = new THREE.Mesh(backGeo, backMat);
      group.add(frontMesh);
      group.add(backMesh);

      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      });
      const shadow = new THREE.Mesh(shadowGeo, shadowMat);
      shadow.position.set(0, -BAR_ASPECT * 0.56, -0.2);
      group.add(shadow);

      this.scene.add(group);
      return {
        group,
        frontMat,
        backMat,
        shadow,
        slotOffset,
        flavorIdx: 1,
      };
    };

    // 6 side bars (-3, -2, -1, +1, +2, +3) + 1 travelling hero bar (slot 0)
    [-3, -2, -1, 1, 2, 3].forEach((slot) => {
      this.arcBars.push(makeBar(slot));
    });
    this.heroBar = makeBar(0);

    this.resize();
  }

  private syncMaterials() {
    const updateOne = (b: BarInstance) => {
      b.frontMat.map = this.frontTextures[b.flavorIdx];
      b.backMat.map = this.backTextures[b.flavorIdx];
      b.frontMat.needsUpdate = true;
      b.backMat.needsUpdate = true;
    };
    this.arcBars.forEach(updateOne);
    updateOne(this.heroBar);
  }

  public resize() {
    this.vw = window.innerWidth;
    this.vh = window.innerHeight;
    this.renderer.setSize(this.vw, this.vh, false);
    this.camera.aspect = this.vw / this.vh;
    this.camera.fov = 2 * Math.atan(this.vh / 2 / CAM_Z) * (180 / Math.PI);
    this.camera.updateProjectionMatrix();
  }

  /**
   * Raycast pointer against the 7 hero arc bars. Returns clicked offset (-3..+3) or null.
   */
  public hitTestHero(clientX: number, clientY: number): number | null {
    this.pointer.x = (clientX / this.vw) * 2 - 1;
    this.pointer.y = -(clientY / this.vh) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);

    const targets: { mesh: THREE.Object3D; offset: number }[] = [
      { mesh: this.heroBar.group.children[0], offset: 0 },
      ...this.arcBars.map((b) => ({
        mesh: b.group.children[0],
        offset: b.slotOffset,
      })),
    ];
    const hits = this.raycaster.intersectObjects(
      targets.map((t) => t.mesh),
      false
    );
    if (!hits.length) return null;
    const matched = targets.find((t) => t.mesh === hits[0].object);
    return matched ? matched.offset : null;
  }

  /**
   * Convert a DOM element's viewport center into Three.js world coordinates at z=0.
   */
  private domRectToWorld(rect: DOMRect): { x: number; y: number; w: number; h: number } {
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    return {
      x: cx - this.vw / 2,
      y: -(cy - this.vh / 2),
      w: rect.width,
      h: rect.height,
    };
  }

  public render(
    timeSec: number,
    state: SceneAnchorState,
    anchors: {
      heroRect: DOMRect | null;
      insideRect: DOMRect | null;
      shopCardRect: DOMRect | null;
    }
  ) {
    if (this.disposed) return;

    const u = Math.min(this.vw / 1440, this.vh / 810);
    const isMobile = this.vw < 820;

    // Base hero center bar width matching frame #0054 (approx 186px at 1440x810)
    const heroBaseW = isMobile ? Math.min(this.vw * 0.34, 152) : 186 * u;
    const heroCenterX = 0;
    const heroCenterY = anchors.heroRect
      ? this.domRectToWorld(anchors.heroRect).y
      : 42 * u;

    // Arc layout math matching frame #0054.png: 7 bars fanned horizontally with convex curve
    const nearestIdx = Math.round(state.heroPos);
    const frac = state.heroPos - nearestIdx; // -0.5 .. +0.5

    // Fade side bars quickly as user scrolls from Hero into Inside
    const sideFade = Math.max(0, 1 - state.insideProgress * 2.4);

    const placeOnArc = (bar: BarInstance, relPos: number, isHeroSlot: boolean) => {
      const absR = Math.abs(relPos);
      const spacingX = isMobile ? heroBaseW * 1.15 : 194 * u;
      const x = heroCenterX + relPos * spacingX;
      // Graceful arch curve downward on outer bars
      const y = heroCenterY - absR * absR * (isMobile ? 12 : 13.5 * u);
      const z = -absR * 125;

      // Center bar pops larger than neighbors (matching #0054.png)
      const centerBoost = Math.exp(-absR * absR * 1.9);
      const scale = heroBaseW * (0.66 + 0.34 * centerBoost - absR * 0.045);

      // Gentle fan rotation around Z and slight inward perspective around Y
      const rotZ = -relPos * 0.072;
      const rotY = -relPos * 0.22;
      const idleBob = state.reducedMotion
        ? 0
        : Math.sin(timeSec * 1.9 + relPos * 1.15) * (isHeroSlot ? 5.5 * u : 3.5 * u);

      return { x, y: y + idleBob, z, scale, rotX: 0, rotY, rotZ };
    };

    // Update the 6 side bars
    for (const bar of this.arcBars) {
      const slotWorldIdx = nearestIdx + bar.slotOffset;
      const relPos = slotWorldIdx - state.heroPos;
      const flavorIdx = ((slotWorldIdx % FLAVORS.length) + FLAVORS.length) % FLAVORS.length;
      if (bar.flavorIdx !== flavorIdx) {
        bar.flavorIdx = flavorIdx;
        bar.frontMat.map = this.frontTextures[flavorIdx];
        bar.backMat.map = this.backTextures[flavorIdx];
        bar.frontMat.needsUpdate = true;
        bar.backMat.needsUpdate = true;
      }

      const p = placeOnArc(bar, relPos, false);
      const scrollLift = state.insideProgress * (this.vh * 0.65);
      bar.group.position.set(p.x, p.y + scrollLift, p.z - state.insideProgress * 260);
      bar.group.scale.setScalar(Math.max(0.001, p.scale));
      bar.group.rotation.set(p.rotX, p.rotY, p.rotZ);

      const opacity = sideFade * (Math.abs(relPos) > 3.6 ? 0 : 1);
      bar.frontMat.opacity = opacity;
      bar.backMat.opacity = opacity;
      (bar.shadow.material as THREE.MeshBasicMaterial).opacity = opacity * 0.65;
      bar.group.visible = opacity > 0.01;
    }

    // Travelling hero bar (slot 0 -> Anchor A -> Anchor B -> Anchor C)
    const activeFlavorIdx = ((nearestIdx % FLAVORS.length) + FLAVORS.length) % FLAVORS.length;
    if (this.heroBar.flavorIdx !== activeFlavorIdx) {
      this.heroBar.flavorIdx = activeFlavorIdx;
      this.heroBar.frontMat.map = this.frontTextures[activeFlavorIdx];
      this.heroBar.backMat.map = this.backTextures[activeFlavorIdx];
      this.heroBar.frontMat.needsUpdate = true;
      this.heroBar.backMat.needsUpdate = true;
    }

    // Anchor A: Hero arc center
    const anchorA = placeOnArc(this.heroBar, -frac, true);

    // Anchor B: Inside pinned center (larger, tilted -14 deg = -0.244 rad matching #0074.png)
    const insideWorld = anchors.insideRect
      ? this.domRectToWorld(anchors.insideRect)
      : { x: 40 * u, y: -12 * u, w: 258 * u, h: 526 * u };
    const insideScale = isMobile ? Math.min(this.vw * 0.46, 190) : 258 * u;
    const insideBob = state.reducedMotion ? 0 : Math.sin(timeSec * 1.7) * 6 * u;
    const stormSpin = state.stormQ * Math.PI * 4;
    const anchorB = {
      x: insideWorld.x,
      y: insideWorld.y + insideBob,
      z: 60,
      scale: insideScale,
      rotX: state.reducedMotion ? 0 : Math.sin(timeSec * 1.1) * 0.035,
      rotY: state.flipRotY + stormSpin,
      rotZ: -0.244, // -14 deg tilt matching reference #0074/#0090
    };

    // Anchor C: Active Shop card `.pk-bar-slot` (matches 456/520 = 0.877 scale of rendered 3D PNG sprites)
    const shopWorld = anchors.shopCardRect
      ? this.domRectToWorld(anchors.shopCardRect)
      : { x: 0, y: -600, w: 132 * u, h: 264 * u };
    const shopScale = Math.max(76, shopWorld.w * 0.877);
    const anchorC = {
      x: shopWorld.x,
      y: shopWorld.y,
      z: 24,
      scale: shopScale,
      rotX: state.cardTiltX,
      rotY: Math.round((anchorB.rotY) / (Math.PI * 2)) * (Math.PI * 2) + state.cardTiltY,
      rotZ: 0,
    };

    // Smooth blend A -> B -> C
    const tAB = smoothstep(0, 1, state.insideProgress);
    const tBC = smoothstep(0, 1, state.shopDockProgress);

    let bx = lerp(anchorA.x, anchorB.x, tAB);
    let by = lerp(anchorA.y, anchorB.y, tAB);
    let bz = lerp(anchorA.z, anchorB.z, tAB);
    let bs = lerp(anchorA.scale, anchorB.scale, tAB);
    let brx = lerp(anchorA.rotX, anchorB.rotX, tAB);
    let bry = lerp(anchorA.rotY, anchorB.rotY, tAB);
    let brz = lerp(anchorA.rotZ, anchorB.rotZ, tAB);

    if (tBC > 0.001) {
      bx = lerp(bx, anchorC.x, tBC);
      by = lerp(by, anchorC.y, tBC);
      bz = lerp(bz, anchorC.z, tBC);
      bs = lerp(bs, anchorC.scale, tBC);
      brx = lerp(brx, anchorC.rotX, tBC);
      bry = lerp(bry, anchorC.rotY, tBC);
      brz = lerp(brz, anchorC.rotZ, tBC);
    }

    this.heroBar.group.position.set(bx, by, bz);
    this.heroBar.group.scale.set(
      bs * state.pokeX,
      bs * state.pokeY,
      bs
    );
    this.heroBar.group.rotation.set(brx, bry, brz);

    // Hide hero bar cleanly when scrolled past Shop into Kit Builder
    const heroOpacity = Math.max(0, Math.min(1, state.shopVisible));
    this.heroBar.frontMat.opacity = heroOpacity;
    this.heroBar.backMat.opacity = heroOpacity;
    (this.heroBar.shadow.material as THREE.MeshBasicMaterial).opacity =
      heroOpacity * (1 - tAB * 0.55) * 0.72;
    this.heroBar.group.visible = heroOpacity > 0.01;

    this.renderer.render(this.scene, this.camera);
  }

  public dispose() {
    this.disposed = true;
    this.frontTextures.forEach((t) => t.dispose());
    this.backTextures.forEach((t) => t.dispose());
    this.renderer.dispose();
  }
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
