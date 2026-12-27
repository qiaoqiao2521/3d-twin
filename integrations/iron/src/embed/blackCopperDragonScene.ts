import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type DragonPresetId = 'r09' | 'closeup' | 'temple' | 'overview';

export interface DragonSceneHandle {
  setPreset: (id: DragonPresetId) => void;
  setWindPaused: (paused: boolean) => void;
  setTempleVisible: (visible: boolean) => void;
  capture: () => Promise<Blob | null>;
  dispose: () => void;
}

const PRESETS: Record<DragonPresetId, { pos: [number, number, number]; target: [number, number, number]; fov: number }> = {
  // Cinematic 3/4 hero silhouette matching Studio R01/R09 poise with full dragon head, mane, scales, claws & tail
  r09: { pos: [0.68, 0.24, 0.88], target: [-0.46, 0.34, -0.02], fov: 44 },
  closeup: { pos: [0.16, 0.56, 0.42], target: [-0.52, 0.52, -0.14], fov: 36 },
  temple: { pos: [0.02, 0.14, 0.04], target: [-0.56, 0.62, -0.48], fov: 46 },
  overview: { pos: [1.18, 0.62, 1.48], target: [-0.42, 0.26, 0.02], fov: 44 },
};

function makeMistTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(256, 256, 20, 256, 256, 240);
  grad.addColorStop(0, 'rgba(155, 195, 215, 0.34)');
  grad.addColorStop(0.45, 'rgba(95, 138, 162, 0.16)');
  grad.addColorStop(1, 'rgba(10, 20, 28, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function makeSkyTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#040910');
  grad.addColorStop(0.38, '#0b1924');
  grad.addColorStop(0.68, '#17313d');
  grad.addColorStop(0.88, '#10222b');
  grad.addColorStop(1, '#060c12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export async function createBlackCopperDragonScene(
  container: HTMLElement,
  onProgress?: (label: string) => void
): Promise<DragonSceneHandle> {
  const w = Math.max(320, container.clientWidth || 1280);
  const h = Math.max(240, container.clientHeight || 720);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(w, h);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const skyTex = makeSkyTexture();
  scene.background = skyTex;
  scene.fog = new THREE.FogExp2('#0d1d26', 0.14);

  // Subtle studio environment reflection for black-copper metallic scales
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.52;

  const camera = new THREE.PerspectiveCamera(44, w / h, 0.03, 60);
  camera.position.set(...PRESETS.r09.pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.target.set(...PRESETS.r09.target);
  controls.minDistance = 0.15;
  controls.maxDistance = 8.0;
  controls.update();

  // R09 lighting rig: cold silver-cyan moonlight rim + warm amber temple bounce + soft slate fill
  const hemi = new THREE.HemisphereLight('#7db3cc', '#2c180e', 0.85);
  scene.add(hemi);

  const moonRim = new THREE.DirectionalLight('#bfe4ff', 4.6);
  moonRim.position.set(-2.4, 3.2, -2.0);
  scene.add(moonRim);

  const keyFront = new THREE.DirectionalLight('#e3edf5', 2.1);
  keyFront.position.set(1.6, 1.4, 1.8);
  scene.add(keyFront);

  const amberBounce = new THREE.PointLight('#ff8f3a', 6.5, 4.5, 1.4);
  amberBounce.position.set(-0.22, -0.05, -0.45);
  scene.add(amberBounce);

  const eyeWarmth = new THREE.PointLight('#ffaa44', 1.4, 1.6, 2.0);
  eyeWarmth.position.set(-0.44, 0.48, -0.20);
  scene.add(eyeWarmth);

  // Glowing moon + soft halo along the valley sightline
  const moonGroup = new THREE.Group();
  const moonGeo = new THREE.SphereGeometry(0.11, 24, 24);
  const moonMat = new THREE.MeshBasicMaterial({ color: '#fff3d4', fog: false });
  const moon = new THREE.Mesh(moonGeo, moonMat);
  moon.position.set(-1.65, 1.08, -2.35);
  moonGroup.add(moon);
  const mistTex = makeMistTexture();
  const haloMat = new THREE.SpriteMaterial({ map: mistTex, color: '#ffcb80', transparent: true, opacity: 0.62, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(1.15, 1.15, 1);
  halo.position.copy(moon.position);
  moonGroup.add(halo);
  scene.add(moonGroup);

  // Swirling layered valley mist billboards
  const mistPlanes: { sprite: THREE.Sprite; baseX: number; baseY: number; speed: number; phase: number }[] = [];
  for (let i = 0; i < 8; i++) {
    const sm = new THREE.SpriteMaterial({
      map: mistTex,
      color: i % 2 === 0 ? '#7fa9bc' : '#4e6f82',
      transparent: true,
      opacity: 0.14 + (i % 3) * 0.05,
      depthWrite: false,
    });
    const sp = new THREE.Sprite(sm);
    const bx = -1.6 + (i % 4) * 0.78;
    const by = -0.15 + Math.floor(i / 4) * 0.55;
    sp.position.set(bx, by, -0.9 - (i % 3) * 0.65);
    sp.scale.set(2.4 + (i % 3) * 0.9, 1.1 + (i % 2) * 0.45, 1);
    scene.add(sp);
    mistPlanes.push({ sprite: sp, baseX: bx, baseY: by, speed: 0.18 + (i % 3) * 0.08, phase: i * 1.1 });
  }

  // Load real exported blackcopperdragon.glb & bcd_temple.glb (NO 2,480-part limit!)
  const loader = new GLTFLoader();
  onProgress?.('正在加载黑铜银鬃龙 PBR 模型…');
  const dragonGltf = await loader.loadAsync('/iron/models/blackcopperdragon.glb');
  const dragonRoot = dragonGltf.scene;
  const maneMeshes: THREE.Object3D[] = [];
  dragonRoot.traverse((obj) => {
    // Guard against mixed r170/r187 GLTFLoader Mesh prototypes when Vite prebundles root three
    if (typeof (obj as THREE.Object3D & { intersectsFrustum?: unknown }).intersectsFrustum !== 'function') {
      obj.frustumCulled = false;
    }
    if ((obj as THREE.Mesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats) {
        if (m instanceof THREE.MeshStandardMaterial) {
          if (m.name.includes('BCD_NativePBR')) {
            m.metalness = Math.max(m.metalness, 0.58);
            m.roughness = Math.min(m.roughness, 0.52);
            m.envMapIntensity = 0.95;
          } else if (m.name.includes('SilverMane')) {
            m.color.set('#dce5f0');
            m.emissive.set('#26384d');
            m.emissiveIntensity = 0.25;
            m.roughness = 0.46;
            maneMeshes.push(obj);
          } else if (m.name.includes('AmberEye')) {
            m.emissive.set('#ff8f22');
            m.emissiveIntensity = 3.2;
          } else if (m.name.includes('MoonPearl')) {
            m.emissive.set('#ffd996');
            m.emissiveIntensity = 2.8;
          }
          m.needsUpdate = true;
        }
      }
    }
  });
  scene.add(dragonRoot);

  onProgress?.('正在加载天门寺悬崖与风幡…');
  const templeGroup = new THREE.Group();
  try {
    const templeGltf = await loader.loadAsync('/iron/models/bcd_temple.glb');
    templeGltf.scene.traverse((obj) => {
      if (typeof (obj as THREE.Object3D & { intersectsFrustum?: unknown }).intersectsFrustum !== 'function') {
        obj.frustumCulled = false;
      }
      // Hide un-applied distant mountain strips that cut across the dragon body in the exported frame
      if (/0[1234]|山海|断峡|云路|苍壁/.test(obj.name)) {
        obj.visible = false;
        return;
      }
      if ((obj as THREE.Mesh).isMesh && (obj as THREE.Mesh).material instanceof THREE.MeshStandardMaterial) {
        const mat = (obj as THREE.Mesh).material as THREE.MeshStandardMaterial;
        if (mat.name.includes('WindBanner')) {
          mat.emissive.set('#55140d');
          mat.emissiveIntensity = 0.55;
        } else if (mat.name.includes('TempleWood')) {
          mat.emissive.set('#6b3b10');
          mat.emissiveIntensity = 0.85;
        }
      }
    });
    // Seat cliffside temple cleanly in the far lower-left valley vista so dragon reads as colossal
    templeGltf.scene.position.set(-0.65, -0.35, -0.95);
    templeGltf.scene.scale.setScalar(0.9);
    templeGroup.add(templeGltf.scene);
  } catch (err) {
    console.warn('[BCD] temple scene skipped:', err);
  }
  templeGroup.visible = false;
  scene.add(templeGroup);

  // Subtle camera lerp on preset change
  let activeTween: { fromPos: THREE.Vector3; toPos: THREE.Vector3; fromTgt: THREE.Vector3; toTgt: THREE.Vector3; toFov: number; fromFov: number; t: number } | null = null;
  let windPaused = false;
  let disposed = false;
  let raf = 0;
  let tPrev = performance.now();
  let elapsed = 0;
  const maneBaseRot = maneMeshes.map((o) => o.rotation.clone());

  const tick = (now: number) => {
    if (disposed) return;
    const dt = Math.min(0.05, Math.max(0.001, (now - tPrev) / 1000));
    tPrev = now;
    if (!windPaused) elapsed += dt;

    // Gentle living hover & wind-sway on mane/whiskers & valley mist
    dragonRoot.position.y = Math.sin(elapsed * 0.95) * 0.014;
    dragonRoot.rotation.z = Math.sin(elapsed * 0.55) * 0.008;
    for (let i = 0; i < maneMeshes.length; i++) {
      const m = maneMeshes[i];
      const base = maneBaseRot[i];
      m.rotation.z = base.z + Math.sin(elapsed * 2.1 + i * 0.7) * 0.012;
      m.rotation.x = base.x + Math.cos(elapsed * 1.6 + i * 0.9) * 0.008;
    }
    for (const mp of mistPlanes) {
      mp.sprite.position.x = mp.baseX + Math.sin(elapsed * mp.speed + mp.phase) * 0.35;
      mp.sprite.position.y = mp.baseY + Math.cos(elapsed * mp.speed * 0.7 + mp.phase) * 0.06;
    }

    if (activeTween) {
      activeTween.t = Math.min(1, activeTween.t + dt * 2.0);
      const u = activeTween.t * activeTween.t * (3 - 2 * activeTween.t);
      camera.position.lerpVectors(activeTween.fromPos, activeTween.toPos, u);
      controls.target.lerpVectors(activeTween.fromTgt, activeTween.toTgt, u);
      camera.fov = THREE.MathUtils.lerp(activeTween.fromFov, activeTween.toFov, u);
      camera.updateProjectionMatrix();
      if (activeTween.t >= 1) activeTween = null;
    }

    controls.update();
    renderer.render(scene, camera);
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  const onResize = () => {
    if (disposed) return;
    const nw = Math.max(320, container.clientWidth || 1280);
    const nh = Math.max(240, container.clientHeight || 720);
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
    renderer.setSize(nw, nh);
  };
  window.addEventListener('resize', onResize);

  return {
    setPreset: (id) => {
      const p = PRESETS[id];
      activeTween = {
        fromPos: camera.position.clone(),
        toPos: new THREE.Vector3(...p.pos),
        fromTgt: controls.target.clone(),
        toTgt: new THREE.Vector3(...p.target),
        fromFov: camera.fov,
        toFov: p.fov,
        t: 0,
      };
    },
    setWindPaused: (paused) => { windPaused = paused; },
    setTempleVisible: (visible) => { templeGroup.visible = visible; },
    capture: async () => {
      renderer.render(scene, camera);
      return new Promise<Blob | null>((resolve) => renderer.domElement.toBlob(resolve, 'image/png'));
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      controls.dispose();
      skyTex.dispose();
      mistTex.dispose();
      envTex.dispose();
      pmrem.dispose();
      moonGeo.dispose();
      moonMat.dispose();
      haloMat.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          const ms = Array.isArray(obj.material) ? obj.material : [obj.material];
          ms.forEach((m) => m?.dispose());
        }
      });
      renderer.dispose();
    },
  };
}
