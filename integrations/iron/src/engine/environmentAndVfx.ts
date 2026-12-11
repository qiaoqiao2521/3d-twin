/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { clamp, clamp01, computeVortexCoreIntensity } from './transformiumMath';

/**
 * Bakes a high-contrast dark industrial lightbox HDR environment map via PMREMGenerator:
 * - Abyssal dark chamber `#03060c`
 * - Dual razor-sharp overhead cool-white softbox strips `#d8eeff` for surgical metallic bevel speculars
 * - Deep ocean-blue horizon `#071324` + warm sodium-amber `#ff6a00` highway rim reflection
 */
export function bakeIndustrialHdrEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color('#03060c');

  // Outer dark enclosure dome
  const domeGeo = new THREE.SphereGeometry(28, 32, 16);
  const domeMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#02050b'),
    side: THREE.BackSide,
  });
  envScene.add(new THREE.Mesh(domeGeo, domeMat));

  // Two razor-sharp overhead cool-white studio lightbox strips (#d8eeff) calibrated below bloom whiteout
  const stripGeo = new THREE.PlaneGeometry(1.85, 24);
  const stripMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#d8eeff').multiplyScalar(1.35),
    side: THREE.DoubleSide,
  });
  const stripL = new THREE.Mesh(stripGeo, stripMat);
  stripL.position.set(-4.6, 13.5, 0);
  stripL.rotation.x = Math.PI * 0.5;
  stripL.rotation.y = 0.14;
  envScene.add(stripL);

  const stripR = new THREE.Mesh(stripGeo, stripMat);
  stripR.position.set(4.6, 13.5, 0);
  stripR.rotation.x = Math.PI * 0.5;
  stripR.rotation.y = -0.14;
  envScene.add(stripR);

  // Deep sea-blue horizon band (#071324)
  const blueRingGeo = new THREE.CylinderGeometry(24, 24, 4.8, 36, 1, true);
  const blueRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#071324').multiplyScalar(0.65),
    side: THREE.BackSide,
  });
  const blueRing = new THREE.Mesh(blueRingGeo, blueRingMat);
  blueRing.position.y = 1.6;
  envScene.add(blueRing);

  // Warm sodium-amber horizon glow strip (#ff6a00) on key side
  const amberArcGeo = new THREE.CylinderGeometry(22, 22, 1.5, 24, 1, true, -0.4, Math.PI * 0.85);
  const amberArcMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ff6a00').multiplyScalar(1.15),
    side: THREE.BackSide,
  });
  const amberArc = new THREE.Mesh(amberArcGeo, amberArcMat);
  amberArc.position.y = 1.0;
  envScene.add(amberArc);

  // Subtle cold cyan rim strip on back-left
  const cyanArcGeo = new THREE.CylinderGeometry(22, 22, 1.6, 24, 1, true, Math.PI * 0.9, Math.PI * 0.6);
  const cyanArcMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#00d2ff').multiplyScalar(0.95),
    side: THREE.BackSide,
  });
  const cyanArc = new THREE.Mesh(cyanArcGeo, cyanArcMat);
  cyanArc.position.y = 2.8;
  envScene.add(cyanArc);

  const envRT = pmrem.fromScene(envScene, 0.025);

  domeGeo.dispose();
  domeMat.dispose();
  stripGeo.dispose();
  stripMat.dispose();
  blueRingGeo.dispose();
  blueRingMat.dispose();
  amberArcGeo.dispose();
  amberArcMat.dispose();
  cyanArcGeo.dispose();
  cyanArcMat.dispose();
  pmrem.dispose();

  return envRT.texture;
}

/**
 * Generates procedural Wet Asphalt Aggregate Normal + Puddle Roughness + Albedo/Alpha textures:
 * - Obsidian puddle zones: roughness = 0.04, low alpha over real-time planar Reflector
 * - Dry coarse asphalt zones: roughness = 0.72, crisp stone aggregate micro-bump normal
 */
function createWetAsphaltMaps(maxAnisotropy: number): {
  albedoAlphaMap: THREE.DataTexture;
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
  dispose: () => void;
} {
  const size = 256;
  const count = size * size;
  const albedoAlpha = new Uint8Array(count * 4);
  const normalData = new Uint8Array(count * 4);
  const roughData = new Uint8Array(count * 4);
  const heightField = new Float32Array(count);
  const puddleField = new Float32Array(count);

  // Tileable hash for seamless wrapping on X & Y
  const hashTile = (ix: number, iy: number, period: number, seed: number): number => {
    const wx = ((ix % period) + period) % period;
    const wy = ((iy % period) + period) % period;
    let n = (wx * 374761393 + wy * 668265263 + seed * 1442695041) | 0;
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  };

  const valueNoiseTile = (u: number, v: number, freq: number, seed: number): number => {
    const x = u * freq;
    const y = v * freq;
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx);
    const sy = fy * fy * (3 - 2 * fy);
    const a = hashTile(ix, iy, freq, seed);
    const b = hashTile(ix + 1, iy, freq, seed);
    const c = hashTile(ix, iy + 1, freq, seed);
    const d = hashTile(ix + 1, iy + 1, freq, seed);
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const idx = y * size + x;

      // Multi-octave organic rain puddle mask
      const nLow =
        valueNoiseTile(u, v, 4, 11) * 0.56 +
        valueNoiseTile(u, v, 8, 29) * 0.29 +
        valueNoiseTile(u, v, 16, 53) * 0.15;

      // Puddle coverage ~42% with wet transition fringes
      const puddle = clamp01((nLow - 0.46) / 0.18);
      const puddleSmooth = puddle * puddle * (3 - 2 * puddle);
      puddleField[idx] = puddleSmooth;

      // Fine asphalt stone aggregate suppressed inside deep obsidian puddles
      const grain =
        hashTile(x, y, size, 97) * 0.62 + valueNoiseTile(u, v, 64, 131) * 0.38;
      heightField[idx] = grain * (1 - puddleSmooth * 0.94);

      // Exact specification: puddle roughness = 0.04, dry asphalt roughness = 0.72
      const roughVal = 0.72 * (1 - puddleSmooth) + 0.04 * puddleSmooth;
      const roughByte = Math.round(clamp01(roughVal) * 255);
      const o4 = idx * 4;
      roughData[o4] = roughByte;
      roughData[o4 + 1] = roughByte;
      roughData[o4 + 2] = roughByte;
      roughData[o4 + 3] = 255;

      // Dark obsidian wet basalt base color; low alpha inside puddles reveals live planar Reflector
      const baseTone = Math.round((4 + grain * 7) * (1 - puddleSmooth * 0.55));
      const alphaByte = Math.round((0.98 * (1 - puddleSmooth) + 0.18 * puddleSmooth) * 255);
      albedoAlpha[o4] = baseTone;
      albedoAlpha[o4 + 1] = Math.min(255, baseTone + 1);
      albedoAlpha[o4 + 2] = Math.min(255, baseTone + 3);
      albedoAlpha[o4 + 3] = alphaByte;
    }
  }

  // Sobel normal generation from heightField
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;
      const idx = y * size + x;
      const puddle = puddleField[idx];
      const strength = 2.2 * (1 - puddle * 0.92);

      const dX = (heightField[y * size + xp] - heightField[y * size + xm]) * strength;
      const dY = (heightField[yp * size + x] - heightField[ym * size + x]) * strength;
      const invLen = 1 / Math.hypot(dX, dY, 1);

      const o4 = idx * 4;
      normalData[o4] = Math.round((-dX * invLen * 0.5 + 0.5) * 255);
      normalData[o4 + 1] = Math.round((-dY * invLen * 0.5 + 0.5) * 255);
      normalData[o4 + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      normalData[o4 + 3] = 255;
    }
  }

  const setupTiling = (tex: THREE.DataTexture, isSrgb: boolean) => {
    tex.colorSpace = isSrgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(16, 36);
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = true;
    tex.anisotropy = maxAnisotropy;
    tex.needsUpdate = true;
  };

  const albedoAlphaMap = new THREE.DataTexture(albedoAlpha, size, size, THREE.RGBAFormat);
  const normalMap = new THREE.DataTexture(normalData, size, size, THREE.RGBAFormat);
  const roughnessMap = new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat);

  setupTiling(albedoAlphaMap, true);
  setupTiling(normalMap, false);
  setupTiling(roughnessMap, false);

  return {
    albedoAlphaMap,
    normalMap,
    roughnessMap,
    dispose: () => {
      albedoAlphaMap.dispose();
      normalMap.dispose();
      roughnessMap.dispose();
    },
  };
}

const SPARK_COUNT = 420; // >83% reduction from 2,500 — zero screen-blocking fireworks!
const LIGHTNING_FILAMENTS = 6; // Tight internal core arcs hugging main spine
const LIGHTNING_SEGS_PER_ARC = 6;

export interface EnvironmentAndVfxRig {
  vortexLight: THREE.PointLight;
  roadMat: THREE.MeshPhysicalMaterial;
  setCraterSubsurfaceMode: (craterActive: boolean) => void;
  setMorphPerformanceMode: (isMorphing: boolean) => void;
  update: (params: {
    dt: number;
    elapsedSec: number;
    progress: number;
    progressVelocity: number;
    forceLandingSparks: boolean;
  }) => void;
  triggerSparkBurst: (originY: number, count: number, upwardBoost: number) => void;
  clearSparks: () => void;
  dispose: () => void;
}

export function createEnvironmentAndVfxRig(params: {
  scene: THREE.Scene;
  renderer: THREE.WebGLRenderer;
  isSoftwareGl: boolean;
}): EnvironmentAndVfxRig {
  const { scene, renderer, isSoftwareGl } = params;

  // 1. Visual Art Bible Background & Abyssal Exponential Night Fog
  scene.background = new THREE.Color('#03060c');
  scene.fog = new THREE.FogExp2('#050a14', 0.022);

  const envTexture = bakeIndustrialHdrEnvironment(renderer);
  scene.environment = envTexture;

  // 2. Bayhem "Teal & Orange" Three-Point Drama Rig + Vortex Core PointLight
  const hemiFill = new THREE.HemisphereLight('#183254', '#1a0e06', 0.85);
  scene.add(hemiFill);

  // Cold Cyan Rim Light: [-9, 7, -11], #00d2ff, intensity 7.5
  const cyanRimLight = new THREE.DirectionalLight('#00d2ff', 7.5);
  cyanRimLight.position.set(-9, 7, -11);
  if (!isSoftwareGl) {
    cyanRimLight.castShadow = true;
    cyanRimLight.shadow.mapSize.set(1024, 1024);
    cyanRimLight.shadow.camera.near = 1;
    cyanRimLight.shadow.camera.far = 32;
    cyanRimLight.shadow.camera.left = -6.5;
    cyanRimLight.shadow.camera.right = 6.5;
    cyanRimLight.shadow.camera.top = 7.5;
    cyanRimLight.shadow.camera.bottom = -2.5;
    cyanRimLight.shadow.bias = -0.0005;
    cyanRimLight.shadow.normalBias = 0.02;
  }
  scene.add(cyanRimLight);

  // Warm Sodium Highway Key/Bounce Light: [8, 2.2, 6], #ff7b1a, intensity 4.2
  const sodiumKeyLight = new THREE.DirectionalLight('#ff7b1a', 4.2);
  sodiumKeyLight.position.set(8, 2.2, 6);
  scene.add(sodiumKeyLight);

  // Vortex Core PointLight: (0, 2.5, 0), #8a2be2, intensity = sin(pi * uProgress) * 18.0
  const vortexLight = new THREE.PointLight('#8a2be2', 0, 24, 1.45);
  vortexLight.position.set(0, 2.5, 0);
  scene.add(vortexLight);

  // 3. Wet Rain-Night Asphalt Highway + Real-Time Planar Puddle Reflector (hardware GPU)
  const roadWidth = 34;
  const roadLength = 150;
  let reflectorGeo: THREE.PlaneGeometry | null = null;
  let reflector: Reflector | null = null;
  if (!isSoftwareGl) {
    reflectorGeo = new THREE.PlaneGeometry(roadWidth, roadLength);
    reflector = new Reflector(reflectorGeo, {
      clipBias: 0.003,
      textureWidth: 512,
      textureHeight: 512,
      color: 0x2c3646,
    });
    reflector.rotation.x = -Math.PI * 0.5;
    reflector.position.y = -0.004;
    scene.add(reflector);
  }

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const asphaltMaps = createWetAsphaltMaps(maxAniso);

  const roadGeo = new THREE.PlaneGeometry(roadWidth, roadLength, 72, 160);
  const roadMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b0f17,
    map: asphaltMaps.albedoAlphaMap,
    normalMap: asphaltMaps.normalMap,
    normalScale: new THREE.Vector2(0.75, 0.75),
    roughnessMap: asphaltMaps.roughnessMap,
    roughness: 1.0,
    metalness: 0.02,
    specularIntensity: 0.14, // Prevents grazing cyan directional whiteout on 0.72 coarse asphalt!
    envMapIntensity: isSoftwareGl ? 0.16 : 0.14,
    transparent: !isSoftwareGl,
    depthWrite: true,
  });
  const roadMesh = new THREE.Mesh(roadGeo, roadMat);
  roadMesh.rotation.x = -Math.PI * 0.5;
  roadMesh.position.y = 0.0;
  roadMesh.receiveShadow = !isSoftwareGl;
  scene.add(roadMesh);

  // Soft contact grounding shadow disc beneath hero vehicle/mecha (offset y = 0.014)
  const contactCanvas = document.createElement('canvas');
  contactCanvas.width = 128;
  contactCanvas.height = 128;
  const cCtx = contactCanvas.getContext('2d');
  if (cCtx) {
    const grad = cCtx.createRadialGradient(64, 64, 6, 64, 64, 62);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.82)');
    grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.42)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(0, 0, 128, 128);
  }
  const contactTex = new THREE.CanvasTexture(contactCanvas);
  const contactGeo = new THREE.PlaneGeometry(4.6, 6.2);
  const contactMat = new THREE.MeshBasicMaterial({
    map: contactTex,
    transparent: true,
    depthWrite: false,
    opacity: 0.65,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const contactDisc = new THREE.Mesh(contactGeo, contactMat);
  contactDisc.rotation.x = -Math.PI * 0.5;
  contactDisc.position.y = 0.015;
  scene.add(contactDisc);

  // Outer dark abyssal ground shoulders lowered below -1.55m so -0.88m 3D craters are never sliced!
  const shoulderGeo = new THREE.PlaneGeometry(180, roadLength);
  const shoulderMat = new THREE.MeshBasicMaterial({ color: '#03060c' });
  const shoulderMesh = new THREE.Mesh(shoulderGeo, shoulderMat);
  shoulderMesh.rotation.x = -Math.PI * 0.5;
  shoulderMesh.position.y = -1.55;
  scene.add(shoulderMesh);

  let craterSubsurfaceActive = false;
  let morphPerfActive = false;

  const setCraterSubsurfaceMode = (craterActive: boolean) => {
    craterSubsurfaceActive = craterActive;
    contactDisc.visible = !craterActive;
    if (reflector) {
      reflector.position.y = craterActive ? -1.35 : -0.004;
      reflector.visible = !morphPerfActive && !craterActive;
    }
  };

  const setMorphPerformanceMode = (isMorphing: boolean) => {
    if (morphPerfActive === isMorphing) return;
    morphPerfActive = isMorphing;
    // Skip full second-pass planar Reflector draw during active 24k-shard magnetic-storm morph
    // to eliminate 2x GPU vertex/fragment stutter while keeping wet specular sheen crisp!
    if (reflector) {
      reflector.visible = !isMorphing && !craterSubsurfaceActive;
    }
  };

  // 120 km/h Ground-Skimming Warm-Orange Sodium Motion Light Streaks & Distant Marker Glints
  const streakCount = 32;
  const streakGeo = new THREE.PlaneGeometry(0.06, 4.2);
  const streakMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ff7b1a').multiplyScalar(1.15),
    transparent: true,
    opacity: 0.62,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const streakMesh = new THREE.InstancedMesh(streakGeo, streakMat, streakCount);
  streakMesh.frustumCulled = false;
  scene.add(streakMesh);

  // Distant low-profile highway barrier amber reflector glints on outer shoulders
  const beaconCount = 24;
  const beaconGeo = new THREE.PlaneGeometry(0.11, 2.4);
  const beaconMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ff6a00').multiplyScalar(0.95),
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const beaconMesh = new THREE.InstancedMesh(beaconGeo, beaconMat, beaconCount);
  beaconMesh.frustumCulled = false;
  scene.add(beaconMesh);

  // Low-lying rain mist ribbons skimming at 120 km/h along asphalt flanks
  const mistCount = 26;
  const mistGeo = new THREE.PlaneGeometry(2.6, 8.5);
  const mistMat = new THREE.MeshBasicMaterial({
    color: '#1b2d48',
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const mistMesh = new THREE.InstancedMesh(mistGeo, mistMat, mistCount);
  mistMesh.frustumCulled = false;
  scene.add(mistMesh);

  const streakZ = new Float32Array(streakCount);
  for (let i = 0; i < streakCount; i++) {
    streakZ[i] = -70 + (i / streakCount) * 140;
  }
  const beaconZ = new Float32Array(beaconCount);
  for (let i = 0; i < beaconCount; i++) {
    beaconZ[i] = -72 + (i / beaconCount) * 144;
  }
  const mistZ = new Float32Array(mistCount);
  for (let i = 0; i < mistCount; i++) {
    mistZ[i] = -65 + (i / mistCount) * 130;
  }

  // 4. 36 Branching High-Voltage Lightning Filaments (Zero-GC Preallocated LineSegments)
  // Each filament has 7 main segments + 2 forked branch segments = 9 segments (18 vertices)
  const segsPerFilament = LIGHTNING_SEGS_PER_ARC + 2;
  const totalLightningVerts = LIGHTNING_FILAMENTS * segsPerFilament * 2;
  const lightningPositions = new Float32Array(totalLightningVerts * 3);
  const lightningColors = new Float32Array(totalLightningVerts * 3);

  const lightningGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(lightningPositions, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  const colAttr = new THREE.BufferAttribute(lightningColors, 3);
  colAttr.setUsage(THREE.DynamicDrawUsage);
  lightningGeo.setAttribute('position', posAttr);
  lightningGeo.setAttribute('color', colAttr);

  const lightningMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const lightningLines = new THREE.LineSegments(lightningGeo, lightningMat);
  lightningLines.frustumCulled = false;
  lightningLines.visible = false;
  scene.add(lightningLines);

  // 5. 420 Precision Localized Mechanical Friction & Latch Sparks (cut >83% vs legacy fireworks!)
  const sparkGeo = new THREE.OctahedronGeometry(0.0075, 0);
  const sparkMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffbe58').multiplyScalar(1.65),
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  const sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, SPARK_COUNT);
  sparkMesh.frustumCulled = false;
  sparkMesh.instanceColor = new THREE.InstancedBufferAttribute(
    new Float32Array(SPARK_COUNT * 3),
    3
  );
  scene.add(sparkMesh);

  const sparkPos = new Float32Array(SPARK_COUNT * 3);
  const sparkVel = new Float32Array(SPARK_COUNT * 3);
  const sparkLife = new Float32Array(SPARK_COUNT);
  const sparkMaxLife = new Float32Array(SPARK_COUNT);
  let sparkCursor = 0;

  const zeroMat = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < SPARK_COUNT; i++) {
    sparkMesh.setMatrixAt(i, zeroMat);
  }
  sparkMesh.instanceMatrix.needsUpdate = true;

  // 6. Localized Electromagnetic Ground Shockwave Torus on Mecha Lock-In Touchdown (y = 0.045)
  const emShockGeo = new THREE.TorusGeometry(1.0, 0.048, 12, 48);
  emShockGeo.rotateX(Math.PI * 0.5);
  const emShockMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#7ce8ff').multiplyScalar(1.65),
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const emShockMesh = new THREE.Mesh(emShockGeo, emShockMat);
  emShockMesh.position.y = 0.045;
  emShockMesh.visible = false;
  scene.add(emShockMesh);
  let emShockTimer = -1;
  const EM_SHOCK_DURATION = 0.85;

  let rng = 0x27d4eb2d;
  const rand = () => {
    rng ^= rng << 13;
    rng ^= rng >>> 17;
    rng ^= rng << 5;
    return (rng >>> 0) / 4294967296;
  };

  const emitLocalizedLatchSparks = (
    ox: number,
    oy: number,
    oz: number,
    count: number,
    upwardBoost: number
  ) => {
    const emitN = Math.min(SPARK_COUNT, Math.max(1, count));
    for (let k = 0; k < emitN; k++) {
      const idx = sparkCursor;
      sparkCursor = (sparkCursor + 1) % SPARK_COUNT;
      const i3 = idx * 3;

      const angle = rand() * Math.PI * 2;
      // Tight <= 0.11m local seam/latch origin (never a wide 1.5m cylinder!)
      const localJitter = rand() * 0.11;
      sparkPos[i3] = ox + Math.cos(angle) * localJitter;
      sparkPos[i3 + 1] = Math.max(0.04, oy + (rand() - 0.5) * 0.12);
      sparkPos[i3 + 2] = oz + Math.sin(angle) * localJitter;

      const speed = 1.6 + rand() * 3.8;
      sparkVel[i3] = Math.cos(angle) * speed;
      sparkVel[i3 + 1] = rand() * 2.1 + upwardBoost * 0.55;
      sparkVel[i3 + 2] = Math.sin(angle) * speed - 0.6;

      const maxL = 0.24 + rand() * 0.34;
      sparkMaxLife[idx] = maxL;
      sparkLife[idx] = maxL;
    }
  };

  const triggerSparkBurst = (originY: number, count: number, upwardBoost: number) => {
    // Scale any external burst request down by >82% and anchor tightly to bilateral latch seams
    const scaledCount = Math.max(2, Math.round(count * 0.16));
    const half = Math.max(1, Math.floor(scaledCount * 0.5));
    emitLocalizedLatchSparks(-0.34, originY, 0.12, half, upwardBoost);
    emitLocalizedLatchSparks(0.34, originY, 0.12, scaledCount - half, upwardBoost);
  };

  const clearSparks = () => {
    for (let i = 0; i < SPARK_COUNT; i++) {
      sparkLife[i] = 0;
      sparkMesh.setMatrixAt(i, zeroMat);
    }
    sparkMesh.instanceMatrix.needsUpdate = true;
    emShockTimer = -1;
    emShockMesh.visible = false;
  };

  // Pre-allocated math helpers for zero GC inside tick
  const dummyMat = new THREE.Matrix4();
  const dummyPos = new THREE.Vector3();
  const dummyQuat = new THREE.Quaternion();
  const dummyScale = new THREE.Vector3();
  const upAxis = new THREE.Vector3(0, 1, 0);
  const velDir = new THREE.Vector3();
  const sparkCol = new THREE.Color();
  const mistRotQuat = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI * 0.5, 0, 0));
  const torusTiltAxis = new THREE.Vector3(1.0, 0.0, -0.36).normalize();
  const torusTiltQuat = new THREE.Quaternion().setFromAxisAngle(torusTiltAxis, 1.16);
  const arcVecA = new THREE.Vector3();
  const arcVecB = new THREE.Vector3();

  let prevProgress = 0;
  let scrollU = 0;

  return {
    vortexLight,
    roadMat,
    setCraterSubsurfaceMode,
    setMorphPerformanceMode,
    triggerSparkBurst,
    clearSparks,
    update: ({ dt, elapsedSec, progress, progressVelocity, forceLandingSparks }) => {
      const clampedDt = clamp(dt, 0.001, 0.06);
      const p = clamp01(progress);

      // 1. Vortex Core PointLight dynamic breathing: sin(pi * uProgress) * 18.0
      const baseVortex = computeVortexCoreIntensity(p);
      const arcFlicker = baseVortex > 0.2 ? 0.88 + 0.24 * Math.sin(elapsedSec * 67.0) : 1.0;
      vortexLight.intensity = baseVortex * arcFlicker;
      vortexLight.position.set(
        Math.sin(elapsedSec * 4.5) * 0.18,
        2.5 + Math.cos(elapsedSec * 3.7) * 0.12,
        Math.cos(elapsedSec * 4.1) * 0.18
      );

      // Scale contact shadow from wide supercar footprint to compact mecha boot stance
      const footWidth = 1.0 - p * 0.22;
      const footLen = 1.0 - p * 0.35;
      const airborneDip = 1.0 - Math.sin(Math.PI * p) * 0.52;
      contactDisc.scale.set(footWidth, footLen, 1);
      contactMat.opacity = 0.58 * airborneDip;

      // 2. 120 km/h (33.33 m/s) Wet Highway Speed Scroll (brakes smoothly to 0 as Mecha lands)
      const cruiseFactor = 1.0 - clamp01((p - 0.35) / 0.52);
      const speedMps = 33.33 * (0.08 + 0.92 * cruiseFactor);
      scrollU = (scrollU + speedMps * clampedDt * 0.24) % 1000;

      asphaltMaps.albedoAlphaMap.offset.y = scrollU;
      asphaltMaps.normalMap.offset.y = scrollU;
      asphaltMaps.roughnessMap.offset.y = scrollU;

      // Update ground-flush streaking roadside sodium reflections & shoulder glints
      for (let i = 0; i < streakCount; i++) {
        let z = streakZ[i] - speedMps * clampedDt * 1.15;
        if (z < -70) z += 140;
        streakZ[i] = z;
        const side = i % 2 === 0 ? -1 : 1;
        dummyPos.set(side * 5.6, 0.022, z);
        dummyScale.set(1, 0.35 + cruiseFactor * 1.15, 1);
        dummyMat.compose(dummyPos, mistRotQuat, dummyScale);
        streakMesh.setMatrixAt(i, dummyMat);
      }
      streakMesh.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < beaconCount; i++) {
        let z = beaconZ[i] - speedMps * clampedDt;
        if (z < -72) z += 144;
        beaconZ[i] = z;
        const side = i % 2 === 0 ? -1 : 1;
        dummyPos.set(side * 10.4, 0.55, z);
        dummyScale.set(1, 0.4 + cruiseFactor * 0.9, 1);
        dummyMat.compose(dummyPos, mistRotQuat, dummyScale);
        beaconMesh.setMatrixAt(i, dummyMat);
      }
      beaconMesh.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < mistCount; i++) {
        let z = mistZ[i] - speedMps * clampedDt * 0.85;
        if (z < -65) z += 130;
        mistZ[i] = z;
        const lane = ((i % 5) - 2) * 2.6;
        dummyPos.set(lane, 0.03 + (i % 3) * 0.012, z);
        dummyScale.set(1, 0.5 + cruiseFactor * 0.8, 1);
        dummyMat.compose(dummyPos, mistRotQuat, dummyScale);
        mistMesh.setMatrixAt(i, dummyMat);
      }
      mistMesh.instanceMatrix.needsUpdate = true;

      // 3. Update 6 Subtle Internal Core Arcs hugging central spine (zero wide cage clutter)
      const stormStrength = Math.sin(Math.PI * p);
      if (stormStrength > 0.12) {
        lightningLines.visible = true;
        let vOut = 0;
        for (let f = 0; f < LIGHTNING_FILAMENTS; f++) {
          const baseAng = (f / LIGHTNING_FILAMENTS) * Math.PI * 2 + elapsedSec * 2.6;
          const spineR = 0.36 + (rand() - 0.5) * 0.22;
          arcVecA
            .set(Math.cos(baseAng) * spineR, (rand() - 0.5) * 0.32, Math.sin(baseAng) * spineR)
            .applyQuaternion(torusTiltQuat);
          const ax = arcVecA.x;
          const ay = Math.max(0.35, 2.2 + arcVecA.y);
          const az = arcVecA.z;

          const bodyAng = baseAng + (rand() - 0.5) * 0.65;
          const bodyR = 0.26 + rand() * 0.38;
          const bx = Math.cos(bodyAng) * bodyR;
          const by = 0.45 + rand() * (1.25 + p * 2.8);
          const bz = Math.sin(bodyAng) * bodyR;
          void arcVecB;

          let prevX = ax;
          let prevY = ay;
          let prevZ = az;
          let forkOriginX = ax;
          let forkOriginY = ay;
          let forkOriginZ = az;

          const flicker = rand() > 0.16 ? stormStrength * (1.2 + rand() * 1.4) : 0.0;

          for (let s = 1; s <= LIGHTNING_SEGS_PER_ARC; s++) {
            const u = s / LIGHTNING_SEGS_PER_ARC;
            const jitter = Math.sin(Math.PI * u) * 0.24;
            const nx = ax + (bx - ax) * u + (rand() - 0.5) * jitter * 2;
            const ny = Math.max(0.05, ay + (by - ay) * u + (rand() - 0.5) * jitter * 2);
            const nz = az + (bz - az) * u + (rand() - 0.5) * jitter * 2;

            if (s === 3) {
              forkOriginX = nx;
              forkOriginY = ny;
              forkOriginZ = nz;
            }

            const i6 = vOut * 6;
            lightningPositions[i6] = prevX;
            lightningPositions[i6 + 1] = prevY;
            lightningPositions[i6 + 2] = prevZ;
            lightningPositions[i6 + 3] = nx;
            lightningPositions[i6 + 4] = ny;
            lightningPositions[i6 + 5] = nz;

            // Ionized electric violet-blue (#9d4edd -> #7ce8ff) HDR > 0.88 for Bloom
            const cR = 0.58 * flicker;
            const cG = 0.46 * flicker;
            const cB = 1.45 * flicker;
            lightningColors[i6] = cR;
            lightningColors[i6 + 1] = cG;
            lightningColors[i6 + 2] = cB;
            lightningColors[i6 + 3] = cR * 1.15;
            lightningColors[i6 + 4] = cG * 1.35;
            lightningColors[i6 + 5] = cB;

            prevX = nx;
            prevY = ny;
            prevZ = nz;
            vOut++;
          }

          // Two forked secondary branches splitting off segment 3
          let fx = forkOriginX + (rand() - 0.5) * 0.42;
          let fy = Math.max(0.06, forkOriginY + (rand() - 0.5) * 0.42);
          let fz = forkOriginZ + (rand() - 0.5) * 0.42;
          let i6 = vOut * 6;
          lightningPositions[i6] = forkOriginX;
          lightningPositions[i6 + 1] = forkOriginY;
          lightningPositions[i6 + 2] = forkOriginZ;
          lightningPositions[i6 + 3] = fx;
          lightningPositions[i6 + 4] = fy;
          lightningPositions[i6 + 5] = fz;
          lightningColors[i6] = 0.45 * flicker;
          lightningColors[i6 + 1] = 0.65 * flicker;
          lightningColors[i6 + 2] = 1.35 * flicker;
          lightningColors[i6 + 3] = 0.25 * flicker;
          lightningColors[i6 + 4] = 0.45 * flicker;
          lightningColors[i6 + 5] = 0.95 * flicker;
          vOut++;

          const fx2 = fx + (rand() - 0.5) * 0.34;
          const fy2 = Math.max(0.04, fy - rand() * 0.36);
          const fz2 = fz + (rand() - 0.5) * 0.34;
          i6 = vOut * 6;
          lightningPositions[i6] = fx;
          lightningPositions[i6 + 1] = fy;
          lightningPositions[i6 + 2] = fz;
          lightningPositions[i6 + 3] = fx2;
          lightningPositions[i6 + 4] = fy2;
          lightningPositions[i6 + 5] = fz2;
          lightningColors[i6] = 0.25 * flicker;
          lightningColors[i6 + 1] = 0.45 * flicker;
          lightningColors[i6 + 2] = 0.95 * flicker;
          lightningColors[i6 + 3] = 0.05 * flicker;
          lightningColors[i6 + 4] = 0.12 * flicker;
          lightningColors[i6 + 5] = 0.35 * flicker;
          vOut++;
        }
        posAttr.needsUpdate = true;
        colAttr.needsUpdate = true;
      } else {
        lightningLines.visible = false;
      }

      // 4. Emit Localized Mechanical Friction & Latch Lock Sparks ONLY (>85% cut vs legacy fireworks!)
      const dP = Math.abs(p - prevProgress);
      const isMoving = dP > 0.0022 || Math.abs(progressVelocity) > 0.08;
      if (isMoving && p > 0.025 && p < 0.992) {
        if (p < 0.36) {
          // Vehicle hinge/wavefront friction seam (nose -> tail)
          const seamZ = 2.1 - (p / 0.35) * 4.2;
          const sideSign = rand() < 0.5 ? -1 : 1;
          emitLocalizedLatchSparks(sideSign * 0.68, 0.58 + p * 0.9, seamZ, 2, 0.9);
        } else if (p < 0.65) {
          // High-speed spinal gear & hinge friction along central skeleton
          if (rand() < 0.55) {
            const sideSign = rand() < 0.5 ? -1 : 1;
            emitLocalizedLatchSparks(sideSign * 0.28, 1.55 + (p - 0.36) * 3.4, 0.06, 2, 1.0);
          }
        } else {
          // Discrete anatomical armor latch lock-in seams (ankles -> knees -> chest/shoulders -> collar)
          const lockU = clamp01((p - 0.65) / 0.34);
          const sideSign = rand() < 0.5 ? -1 : 1;
          const latchX =
            lockU < 0.35
              ? sideSign * 0.30
              : lockU < 0.68
                ? sideSign * 0.26
                : lockU < 0.90
                  ? sideSign * 0.48
                  : 0.0;
          const latchY = 0.42 + lockU * 4.85;
          const latchZ = lockU > 0.65 ? 0.18 : 0.08;
          emitLocalizedLatchSparks(latchX, latchY, latchZ, 4, 1.15);
        }
      }
      if (forceLandingSparks || (prevProgress < 0.965 && p >= 0.965)) {
        emitLocalizedLatchSparks(-0.28, 0.08, 0.08, 9, 1.5);
        emitLocalizedLatchSparks(0.28, 0.08, 0.08, 9, 1.5);
        emShockTimer = 0.001;
        emShockMesh.visible = true;
      }
      prevProgress = p;

      if (emShockTimer >= 0) {
        emShockTimer += clampedDt;
        const uSw = emShockTimer / EM_SHOCK_DURATION;
        if (uSw >= 1.0) {
          emShockTimer = -1;
          emShockMesh.visible = false;
        } else {
          const ease = 1 - Math.pow(1 - uSw, 2.2);
          emShockMesh.scale.set(0.55 + ease * 6.8, 0.55 + ease * 6.8, 1.0);
          emShockMat.opacity = (1 - uSw) * 0.72;
        }
      }

      let activeAny = false;
      for (let i = 0; i < SPARK_COUNT; i++) {
        let life = sparkLife[i];
        if (life <= 0) continue;
        life -= clampedDt;
        sparkLife[i] = life;
        activeAny = true;

        if (life <= 0) {
          sparkMesh.setMatrixAt(i, zeroMat);
          continue;
        }

        const i3 = i * 3;
        let vx = sparkVel[i3];
        let vy = sparkVel[i3 + 1] - 15.8 * clampedDt; // Gravity
        let vz = sparkVel[i3 + 2];

        // Air drag
        const drag = Math.max(0, 1 - 1.35 * clampedDt);
        vx *= drag;
        vz *= drag;

        let px = sparkPos[i3] + vx * clampedDt;
        let py = sparkPos[i3 + 1] + vy * clampedDt;
        let pz = sparkPos[i3 + 2] + vz * clampedDt;

        // True elastic bounce off y = 0 wet asphalt road!
        if (py <= 0.012 && vy < 0) {
          py = 0.012;
          vy = -vy * (0.44 + (i % 5) * 0.045);
          vx = vx * 0.78 + (rand() - 0.5) * 1.35;
          vz = vz * 0.78 + (rand() - 0.5) * 1.35;
        }

        sparkPos[i3] = px;
        sparkPos[i3 + 1] = py;
        sparkPos[i3 + 2] = pz;
        sparkVel[i3] = vx;
        sparkVel[i3 + 1] = vy;
        sparkVel[i3 + 2] = vz;

        const speed = Math.hypot(vx, vy, vz);
        if (speed > 1e-4) {
          velDir.set(vx / speed, vy / speed, vz / speed);
          dummyQuat.setFromUnitVectors(upAxis, velDir);
        } else {
          dummyQuat.identity();
        }

        const lifeRatio = clamp01(life / (sparkMaxLife[i] || 0.35));
        const stretchY = clamp(speed * 1.35, 1.1, 5.8) * (0.45 + 0.55 * lifeRatio);
        const thick = 0.50 + 0.42 * lifeRatio;
        dummyPos.set(px, py, pz);
        dummyScale.set(thick, stretchY, thick);
        dummyMat.compose(dummyPos, dummyQuat, dummyScale);
        sparkMesh.setMatrixAt(i, dummyMat);

        // Hot 3200K white-gold -> cooling orange-amber
        sparkCol.setRGB(
          1.35 * lifeRatio + 0.35,
          0.88 * lifeRatio * lifeRatio + 0.12,
          0.32 * Math.pow(lifeRatio, 3)
        );
        sparkMesh.setColorAt(i, sparkCol);
      }

      if (activeAny) {
        sparkMesh.instanceMatrix.needsUpdate = true;
        if (sparkMesh.instanceColor) sparkMesh.instanceColor.needsUpdate = true;
      }
    },
    dispose: () => {
      envTexture.dispose();
      asphaltMaps.dispose();
      reflector?.getRenderTarget().dispose();
      reflectorGeo?.dispose();
      roadGeo.dispose();
      roadMat.dispose();
      contactTex.dispose();
      contactGeo.dispose();
      contactMat.dispose();
      shoulderGeo.dispose();
      shoulderMat.dispose();
      streakGeo.dispose();
      streakMat.dispose();
      beaconGeo.dispose();
      beaconMat.dispose();
      mistGeo.dispose();
      mistMat.dispose();
      lightningGeo.dispose();
      lightningMat.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
      emShockGeo.dispose();
      emShockMat.dispose();
    },
  };
}
