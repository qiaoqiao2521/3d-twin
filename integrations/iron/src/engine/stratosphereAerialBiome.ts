/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * High-Altitude Stratosphere & Cloud-Sea Aerial Biome Engine (`src/engine/stratosphereAerialBiome.ts`)
 *
 * Automatically activates for all 11 Winged / Flying Cybertronians (`superion`, `skydragon`,
 * `j_pteranodon`, `b_bat`, `b_owl`, `cyber_falcon`, `b_crane`, `b_peacock`, `i_dragonfly`,
 * `i_hornet`, `i_butterfly`), transitioning the entire viewport from the night highway into a
 * luminous high-altitude aerial stratosphere 4,500m above a rolling sea of clouds:
 *  1. Panoramic Golden-Azure Stratosphere Sky Gradient Backdrop with radiant solar corona
 *  2. Custom GLSL Rolling Sea-of-Clouds Deck (`y = -8.5m`) with FBM cumulus billows,
 *     sunlit ivory crests, cerulean trough shadows, and silver-lining Mie scattering
 *  3. 88 Zero-GC Instanced Volumetric Cumulus Cloud Banks flanking & drifting beneath the flight lane
 *  4. Distant Sunlit Snow-Capped Alpine Peaks piercing through the outer cloud deck for altitude scale
 *  5. Warm Diagonal Solar Light Shafts (God Rays) streaming across the stratosphere
 *  6. 160 High-Altitude Supersonic Slipstream Wind-Shear Ribbons & Cirrus Ice-Crystal Motes
 *  7. Reactive Slipstream Vortex Bursts triggered by wing downstrokes & sonic boosts
 */

import * as THREE from 'three';
import type { CybertronCharacterId } from '../forge/forgeCharacters';

export type AerialAtmosphereTheme =
  | 'supersonic_stratosphere'
  | 'midnight_eclipse_canyon'
  | 'celestial_golden_clouds';

export function getAerialAtmosphereTheme(charId: CybertronCharacterId): AerialAtmosphereTheme {
  if (charId === 'b_bat' || charId === 'b_owl') {
    return 'midnight_eclipse_canyon';
  }
  if (
    charId === 'skydragon' ||
    charId === 'b_crane' ||
    charId === 'b_peacock' ||
    charId === 'i_butterfly'
  ) {
    return 'celestial_golden_clouds';
  }
  return 'supersonic_stratosphere';
}

const CLOUD_SEA_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uScrollZ;
  varying vec2 vWorldXZ;
  varying float vCloudHeight;
  varying float vDistZ;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float amp = 0.52;
    for (int i = 0; i < 4; i++) {
      v += amp * vnoise(p);
      p = p * 2.04 + vec2(17.1, 31.7);
      amp *= 0.5;
    }
    return v;
  }

  void main() {
    vec3 pos = position;
    // PlaneGeometry rotated -PI/2 around X: local (x, y) -> world (x, -z)
    float wx = pos.x;
    float wz = -pos.y + uScrollZ;

    vec2 cloudUv = vec2(wx * 0.055 + uTime * 0.018, wz * 0.055);
    float billows = fbm(cloudUv);
    float puffs = fbm(cloudUv * 2.35 - vec2(uTime * 0.03, 0.0));

    // Gently bowl upward along far horizon flanks to create an endless aerial valley of clouds
    float flankRise = smoothstep(14.0, 62.0, abs(wx)) * 3.8;
    float h = (billows * 3.6 + puffs * 1.45 - 2.1) + flankRise;

    pos.z += h; // +local Z = +world Y after -PI/2 X rotation
    vWorldXZ = vec2(wx, wz);
    vCloudHeight = clamp((billows * 0.72 + puffs * 0.28), 0.0, 1.0);

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vDistZ = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CLOUD_SEA_FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeepShadow;
  uniform vec3 uCloudBody;
  uniform vec3 uSunlitCrest;
  uniform vec3 uRimEdge;
  uniform vec3 uHorizonMist;
  varying vec2 vWorldXZ;
  varying float vCloudHeight;
  varying float vDistZ;

  void main() {
    float fineWisp = 0.5 + 0.5 * sin(vWorldXZ.x * 0.32 + sin(vWorldXZ.y * 0.24) * 1.6 + uTime * 0.35);
    float crestMask = smoothstep(0.32, 0.86, vCloudHeight + fineWisp * 0.14);
    float silverRim = smoothstep(0.64, 0.94, vCloudHeight + fineWisp * 0.18);

    vec3 col = mix(uDeepShadow, uCloudBody, smoothstep(0.14, 0.58, vCloudHeight));
    col = mix(col, uSunlitCrest, crestMask * 0.88);
    col = mix(col, uRimEdge, silverRim * 0.42);

    // Seamless blend into radiant horizon mist so the cloud sea stretches to infinity
    float distFade = 1.0 - exp(-0.0115 * max(0.0, vDistZ - 14.0));
    col = mix(col, uHorizonMist, clamp(distFade, 0.0, 0.96));

    gl_FragColor = vec4(col, 1.0);
  }
`;

const SOLAR_SHAFT_VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SOLAR_SHAFT_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  uniform vec3 uRayLow;
  uniform vec3 uRayHigh;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float edgeSoft = pow(clamp(ndv, 0.0, 1.0), 1.45);
    float horizSoft = sin(vUv.x * 3.14159265);
    float vertFade = smoothstep(0.0, 0.28, vUv.y) * (1.0 - smoothstep(0.78, 1.0, vUv.y));
    float pulse = 0.72 + 0.28 * sin(vUv.x * 8.0 + uTime * 0.9 + uPhase);

    float alpha = edgeSoft * horizSoft * vertFade * pulse * 0.18;
    if (alpha < 0.004) discard;

    vec3 rayCol = mix(uRayLow, uRayHigh, vUv.y);
    gl_FragColor = vec4(rayCol, alpha);
  }
`;

function createAerialBackdropTexture(theme: AerialAtmosphereTheme): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const skyGrad = ctx.createLinearGradient(0, 0, 0, 512);

  if (theme === 'midnight_eclipse_canyon') {
    // Deep nocturnal indigo-violet eclipse sky with eerie crimson-silver horizon glow
    skyGrad.addColorStop(0.0, '#040514');
    skyGrad.addColorStop(0.24, '#0c1030');
    skyGrad.addColorStop(0.48, '#1c184d');
    skyGrad.addColorStop(0.68, '#36266b');
    skyGrad.addColorStop(0.80, '#5a3a7e');
    skyGrad.addColorStop(0.90, '#2a2252');
    skyGrad.addColorStop(1.0, '#13122c');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 256, 512);

    // Crisp nocturnal starfield in upper sky
    for (let i = 0; i < 64; i++) {
      const sx = ((i * 97 + 19) % 248) + 4;
      const sy = ((i * 53 + 11) % 270) + 6;
      const r = i % 5 === 0 ? 1.6 : 0.9;
      ctx.fillStyle = i % 7 === 0 ? 'rgba(216, 180, 254, 0.85)' : 'rgba(241, 245, 255, 0.72)';
      ctx.fillRect(sx, sy, r, r);
    }

    // Giant luminous Harvest Eclipse Moon halo in upper-right sky
    const moonGlow = ctx.createRadialGradient(186, 152, 6, 186, 152, 138);
    moonGlow.addColorStop(0.0, 'rgba(248, 244, 255, 0.94)');
    moonGlow.addColorStop(0.16, 'rgba(196, 181, 253, 0.56)');
    moonGlow.addColorStop(0.42, 'rgba(139, 92, 246, 0.22)');
    moonGlow.addColorStop(1.0, 'rgba(139, 92, 246, 0.0)');
    ctx.fillStyle = moonGlow;
    ctx.fillRect(0, 0, 256, 380);
  } else if (theme === 'celestial_golden_clouds') {
    // Radiant rose-amber sunset celestial pavilion sky above golden backlit clouds
    skyGrad.addColorStop(0.0, '#1e1646');
    skyGrad.addColorStop(0.22, '#4a2468');
    skyGrad.addColorStop(0.44, '#9d3d68');
    skyGrad.addColorStop(0.62, '#e4715d');
    skyGrad.addColorStop(0.75, '#fbb16c');
    skyGrad.addColorStop(0.84, '#ffe5b0');
    skyGrad.addColorStop(0.93, '#e89d7c');
    skyGrad.addColorStop(1.0, '#965c7a');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 256, 512);

    // Radiant golden-peach celestial solar corona
    const sunGlow = ctx.createRadialGradient(184, 178, 6, 184, 178, 152);
    sunGlow.addColorStop(0.0, 'rgba(255, 250, 224, 0.95)');
    sunGlow.addColorStop(0.16, 'rgba(255, 214, 138, 0.65)');
    sunGlow.addColorStop(0.45, 'rgba(251, 146, 108, 0.26)');
    sunGlow.addColorStop(1.0, 'rgba(251, 146, 108, 0.0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, 256, 410);

    // Luminous rose-gold cirrus ribbons across sky
    for (let i = 0; i < 14; i++) {
      const y = 66 + i * 23 + (i % 3) * 6;
      const x = (i * 47) % 200;
      const w = 68 + (i % 4) * 30;
      const wisp = ctx.createLinearGradient(x, y, x + w, y);
      wisp.addColorStop(0.0, 'rgba(255, 230, 180, 0.0)');
      wisp.addColorStop(0.45, 'rgba(255, 226, 172, 0.28)');
      wisp.addColorStop(1.0, 'rgba(255, 230, 180, 0.0)');
      ctx.fillStyle = wisp;
      ctx.fillRect(x, y, w, 3 + (i % 2) * 2);
    }
  } else {
    // High-altitude zenith cobalt -> bright cerulean -> luminous cloud-horizon mist -> sunlit golden-blue lower band
    skyGrad.addColorStop(0.0, '#092356');
    skyGrad.addColorStop(0.22, '#134894');
    skyGrad.addColorStop(0.46, '#2e82ce');
    skyGrad.addColorStop(0.64, '#7ac1f2');
    skyGrad.addColorStop(0.75, '#d6ecff');
    skyGrad.addColorStop(0.83, '#ffe4be');
    skyGrad.addColorStop(0.92, '#b8daf4');
    skyGrad.addColorStop(1.0, '#72a3ce');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, 256, 512);

    // Radiant off-center upper-right solar halo & golden-hour atmospheric scatter
    const sunGlow = ctx.createRadialGradient(188, 168, 4, 188, 168, 145);
    sunGlow.addColorStop(0.0, 'rgba(255, 252, 238, 0.92)');
    sunGlow.addColorStop(0.14, 'rgba(255, 236, 188, 0.56)');
    sunGlow.addColorStop(0.42, 'rgba(255, 210, 150, 0.18)');
    sunGlow.addColorStop(1.0, 'rgba(255, 210, 150, 0.0)');
    ctx.fillStyle = sunGlow;
    ctx.fillRect(0, 0, 256, 400);

    // Delicate high-altitude cirrus cloud wisps painted across upper sky
    for (let i = 0; i < 12; i++) {
      const y = 70 + i * 24 + (i % 3) * 7;
      const x = (i * 53) % 210;
      const w = 64 + (i % 4) * 32;
      const wisp = ctx.createLinearGradient(x, y, x + w, y);
      wisp.addColorStop(0.0, 'rgba(255, 255, 255, 0.0)');
      wisp.addColorStop(0.45, 'rgba(255, 252, 244, 0.22)');
      wisp.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');
      ctx.fillStyle = wisp;
      ctx.fillRect(x, y, w, 3 + (i % 2) * 2);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

interface AerialPalette {
  deepShadow: string;
  cloudBody: string;
  sunlitCrest: string;
  rimEdge: string;
  horizonMist: string;
  sunCore: string;
  sunHalo: string;
  sunHaloOpacity: number;
  sunScale: number;
  cloudBankColor: string;
  cloudBankEmissive: string;
  peakColor: string;
  peakEmissive: string;
  rayLow: string;
  rayHigh: string;
  streakColor: string;
  streakOpacity: number;
}

const AERIAL_PALETTES: Record<AerialAtmosphereTheme, AerialPalette> = {
  supersonic_stratosphere: {
    deepShadow: '#527db8',
    cloudBody: '#c2dcf5',
    sunlitCrest: '#fff7e8',
    rimEdge: '#ffdda8',
    horizonMist: '#a3d1f7',
    sunCore: '#fffbeb',
    sunHalo: '#fde68a',
    sunHaloOpacity: 0.28,
    sunScale: 1.0,
    cloudBankColor: '#f4f9ff',
    cloudBankEmissive: '#5a8ec2',
    peakColor: '#ffffff',
    peakEmissive: '#3b6491',
    rayLow: '#c7e8ff',
    rayHigh: '#ffe0a3',
    streakColor: '#e0f4ff',
    streakOpacity: 0.46,
  },
  midnight_eclipse_canyon: {
    deepShadow: '#151230',
    cloudBody: '#2b2459',
    sunlitCrest: '#7a6cb0',
    rimEdge: '#c4b5fd',
    horizonMist: '#3c2e6b',
    sunCore: '#f5f0ff',
    sunHalo: '#a78bfa',
    sunHaloOpacity: 0.44,
    sunScale: 1.55,
    cloudBankColor: '#6d5ea8',
    cloudBankEmissive: '#2e1d5e',
    peakColor: '#8d82ba',
    peakEmissive: '#1e1645',
    rayLow: '#8b5cf6',
    rayHigh: '#e9d5ff',
    streakColor: '#d8b4fe',
    streakOpacity: 0.52,
  },
  celestial_golden_clouds: {
    deepShadow: '#733e63',
    cloudBody: '#d9847c',
    sunlitCrest: '#ffebd0',
    rimEdge: '#ffd27d',
    horizonMist: '#f5b789',
    sunCore: '#fff8db',
    sunHalo: '#fb923c',
    sunHaloOpacity: 0.40,
    sunScale: 1.28,
    cloudBankColor: '#ffe4cc',
    cloudBankEmissive: '#c46b5e',
    peakColor: '#f7c8ad',
    peakEmissive: '#7c3f58',
    rayLow: '#f9a8d4',
    rayHigh: '#fde68a',
    streakColor: '#fde68a',
    streakOpacity: 0.56,
  },
};

export interface StratosphereAerialBiomeRig {
  root: THREE.Group;
  setActive: (active: boolean) => void;
  setTheme: (theme: AerialAtmosphereTheme) => void;
  getTheme: () => AerialAtmosphereTheme;
  isActive: () => boolean;
  setFlightBoostIntensity: (boost01: number) => void;
  triggerFlightModeEntryBurst: (worldX: number, worldY: number, worldZ: number) => void;
  getSkyBackdropTexture: () => THREE.Texture;
  triggerSlipstreamBurst: (worldX: number, worldY: number, worldZ: number, count?: number) => void;
  update: (
    dt: number,
    elapsedSec: number,
    flightSpeedMps: number,
    actorX: number,
    actorY: number,
    actorZ: number
  ) => void;
  getAuditSnapshot: () => {
    active: boolean;
    theme: AerialAtmosphereTheme;
    cloudBankCount: number;
    cloudClippingWispCount: number;
    machTrailCount: number;
    alpinePeakCount: number;
    windStreakCount: number;
    solarShaftCount: number;
    hasCloudSeaFloor: boolean;
  };
  dispose: () => void;
}

function createCloudWispTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 256);

  // Layer 7 soft overlapping cumulus puffs for organic feathery cloud-clipping wisps
  const lobes: [number, number, number, number][] = [
    [128, 132, 92, 0.34],
    [82, 138, 66, 0.28],
    [176, 136, 68, 0.28],
    [110, 102, 60, 0.30],
    [152, 106, 58, 0.26],
    [128, 152, 74, 0.22],
    [128, 120, 48, 0.24],
  ];
  for (const [lx, ly, lr, alpha] of lobes) {
    const g = ctx.createRadialGradient(lx, ly, lr * 0.08, lx, ly, lr);
    g.addColorStop(0.0, `rgba(255, 255, 255, ${alpha})`);
    g.addColorStop(0.55, `rgba(240, 248, 255, ${alpha * 0.55})`);
    g.addColorStop(1.0, 'rgba(230, 244, 255, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(lx, ly, lr, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createStratosphereAerialBiome(opts: {
  scene: THREE.Scene;
  isSoftwareGl: boolean;
}): StratosphereAerialBiomeRig {
  const { scene, isSoftwareGl } = opts;
  const root = new THREE.Group();
  root.name = 'StratosphereAerialBiomeRoot';
  root.visible = false;
  scene.add(root);

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];

  // Pre-bake all 3 distinct panoramic sky backdrops once (zero runtime allocation!)
  const backdropTextures: Record<AerialAtmosphereTheme, THREE.CanvasTexture> = {
    supersonic_stratosphere: createAerialBackdropTexture('supersonic_stratosphere'),
    midnight_eclipse_canyon: createAerialBackdropTexture('midnight_eclipse_canyon'),
    celestial_golden_clouds: createAerialBackdropTexture('celestial_golden_clouds'),
  };
  let currentTheme: AerialAtmosphereTheme = 'supersonic_stratosphere';

  let seed = 0x51a7b3d1;
  const nextRand = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };

  // 1. Custom GLSL Rolling Sea of Clouds Deck far below the flight altitude (y = -8.2m)
  const initPal = AERIAL_PALETTES.supersonic_stratosphere;
  const cloudSeaGeo = new THREE.PlaneGeometry(
    180,
    220,
    isSoftwareGl ? 32 : 56,
    isSoftwareGl ? 36 : 64
  );
  disposableGeos.push(cloudSeaGeo);
  const cloudSeaMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uScrollZ: { value: 0 },
      uDeepShadow: { value: new THREE.Color(initPal.deepShadow) },
      uCloudBody: { value: new THREE.Color(initPal.cloudBody) },
      uSunlitCrest: { value: new THREE.Color(initPal.sunlitCrest) },
      uRimEdge: { value: new THREE.Color(initPal.rimEdge) },
      uHorizonMist: { value: new THREE.Color(initPal.horizonMist) },
    },
    vertexShader: CLOUD_SEA_VERT,
    fragmentShader: CLOUD_SEA_FRAG,
  });
  disposableMats.push(cloudSeaMat);
  const cloudSeaMesh = new THREE.Mesh(cloudSeaGeo, cloudSeaMat);
  cloudSeaMesh.rotation.x = -Math.PI * 0.5;
  cloudSeaMesh.position.y = -8.2;
  root.add(cloudSeaMesh);

  // 2. Glowing Celestial Orb (Stratosphere Sun / Harvest Eclipse Moon / Celestial Sunset Sun)
  const sunGroup = new THREE.Group();
  const sunCoreGeo = new THREE.CircleGeometry(4.4, 24);
  const sunHaloGeo = new THREE.CircleGeometry(13.5, 28);
  disposableGeos.push(sunCoreGeo, sunHaloGeo);
  const sunCoreMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(initPal.sunCore),
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    fog: false,
  });
  const sunHaloMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(initPal.sunHalo),
    transparent: true,
    opacity: initPal.sunHaloOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false,
  });
  disposableMats.push(sunCoreMat, sunHaloMat);
  const sunCore = new THREE.Mesh(sunCoreGeo, sunCoreMat);
  const sunHalo = new THREE.Mesh(sunHaloGeo, sunHaloMat);
  sunHalo.position.z = -0.15;
  sunGroup.add(sunCore, sunHalo);
  sunGroup.position.set(34, 29, -68);
  sunGroup.lookAt(0, 4, 0);
  root.add(sunGroup);

  // 3. Sculpted Volumetric Cumulus Cloud Banks
  const CLOUD_BANK_COUNT = isSoftwareGl ? 56 : 92;
  const puffGeo = new THREE.IcosahedronGeometry(1.0, 2);
  const pPos = puffGeo.attributes.position;
  for (let v = 0; v < pPos.count; v++) {
    const px = pPos.getX(v);
    const py = pPos.getY(v);
    const pz = pPos.getZ(v);
    const billow = 0.86 + 0.18 * Math.sin(px * 3.2 + py * 2.4) * Math.cos(pz * 2.9);
    const flatBottom = py < 0 ? py * 0.52 : py * 0.78;
    pPos.setXYZ(v, px * 1.48 * billow, flatBottom * billow, pz * 1.12 * billow);
  }
  puffGeo.computeVertexNormals();
  disposableGeos.push(puffGeo);

  const cloudBankMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initPal.cloudBankColor),
    emissive: new THREE.Color(initPal.cloudBankEmissive),
    emissiveIntensity: 0.24,
    roughness: 0.92,
    metalness: 0.0,
    transparent: true,
    opacity: 0.90,
  });
  disposableMats.push(cloudBankMat);
  const cloudBanks = new THREE.InstancedMesh(puffGeo, cloudBankMat, CLOUD_BANK_COUNT);
  cloudBanks.frustumCulled = false;
  root.add(cloudBanks);

  const cloudX = new Float32Array(CLOUD_BANK_COUNT);
  const cloudY = new Float32Array(CLOUD_BANK_COUNT);
  const cloudZ = new Float32Array(CLOUD_BANK_COUNT);
  const cloudSX = new Float32Array(CLOUD_BANK_COUNT);
  const cloudSY = new Float32Array(CLOUD_BANK_COUNT);
  const cloudSZ = new Float32Array(CLOUD_BANK_COUNT);
  const cloudYaw = new Float32Array(CLOUD_BANK_COUNT);
  const cloudLayerSpeed = new Float32Array(CLOUD_BANK_COUNT);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < CLOUD_BANK_COUNT; i++) {
    const isLowerDeck = i < Math.floor(CLOUD_BANK_COUNT * 0.52);
    const isUpperCirrus = !isLowerDeck && i >= Math.floor(CLOUD_BANK_COUNT * 0.82);
    const side = i % 2 === 0 ? -1 : 1;

    if (isLowerDeck) {
      cloudX[i] = (nextRand() - 0.5) * 86.0;
      cloudY[i] = -7.4 + nextRand() * 4.4;
      cloudSX[i] = 3.4 + nextRand() * 5.8;
      cloudSY[i] = 1.6 + nextRand() * 2.4;
      cloudSZ[i] = 3.2 + nextRand() * 5.2;
      cloudLayerSpeed[i] = 0.72 + nextRand() * 0.35;
      tmpColor.setRGB(0.95 + nextRand() * 0.05, 0.96 + nextRand() * 0.04, 0.99);
    } else if (isUpperCirrus) {
      cloudX[i] = (nextRand() - 0.5) * 92.0;
      cloudY[i] = 11.8 + nextRand() * 9.5;
      cloudSX[i] = 4.6 + nextRand() * 6.4;
      cloudSY[i] = 0.55 + nextRand() * 0.75;
      cloudSZ[i] = 2.6 + nextRand() * 4.2;
      cloudLayerSpeed[i] = 0.45 + nextRand() * 0.25;
      tmpColor.setRGB(1.0, 0.95 + nextRand() * 0.04, 0.88 + nextRand() * 0.08);
    } else {
      cloudX[i] = side * (11.2 + nextRand() * 26.0);
      cloudY[i] = -2.2 + nextRand() * 10.5;
      cloudSX[i] = 2.6 + nextRand() * 4.6;
      cloudSY[i] = 1.4 + nextRand() * 2.6;
      cloudSZ[i] = 2.8 + nextRand() * 4.8;
      cloudLayerSpeed[i] = 0.95 + nextRand() * 0.45;
      tmpColor.setRGB(0.92 + nextRand() * 0.08, 0.95 + nextRand() * 0.05, 1.0);
    }

    cloudZ[i] = (nextRand() - 0.5) * 140.0;
    cloudYaw[i] = nextRand() * Math.PI * 2;
    cloudBanks.setColorAt(i, tmpColor);
  }
  if (cloudBanks.instanceColor) cloudBanks.instanceColor.needsUpdate = true;

  // 4. Distant Craggy Alpine / Canyon Mountain Ridges piercing the outer Cloud Sea
  const ALPINE_PEAK_COUNT = isSoftwareGl ? 10 : 16;
  const peakGeo = new THREE.ConeGeometry(13.5, 16.8, 22, 10);
  peakGeo.translate(0, 8.4, 0);
  const pkPos = peakGeo.attributes.position;
  const pkColors = new Float32Array(pkPos.count * 3);
  const baseCol = new THREE.Color('#6c96c4');
  const rockCol = new THREE.Color('#476484');
  const snowCol = new THREE.Color('#f4f9ff');
  const vColTmp = new THREE.Color();
  for (let v = 0; v < pkPos.count; v++) {
    const px = pkPos.getX(v);
    const py = pkPos.getY(v);
    const pz = pkPos.getZ(v);
    const h01 = Math.max(0, Math.min(1, py / 16.8));
    const ang = Math.atan2(pz, px);
    const ridge1 = Math.sin(ang * 3.0 + 0.6) * 0.24 + Math.cos(ang * 5.0 - h01 * 2.4) * 0.16;
    const ridge2 = Math.sin(ang * 9.0 + h01 * 4.5) * 0.08 + Math.cos(ang * 2.0) * 0.14;
    const radialScale = Math.max(0.45, 0.92 + (ridge1 + ridge2) * (1.0 - h01 * 0.35));
    const shoulderY = py + Math.sin(ang * 3.0 + 0.6) * (1.0 - Math.abs(h01 - 0.55) * 1.8) * 1.15 * h01;
    pkPos.setXYZ(v, px * radialScale, Math.max(0, shoulderY), pz * radialScale);

    const snowThreshold = 0.54 + Math.sin(ang * 5.0) * 0.09 + Math.cos(ang * 3.0) * 0.07;
    const snowMix = Math.max(0, Math.min(1, (h01 - snowThreshold) / 0.22));
    const mistMix = Math.max(0, Math.min(1, 1.0 - h01 / 0.34));
    vColTmp.copy(rockCol).lerp(snowCol, snowMix * snowMix * (3.0 - 2.0 * snowMix));
    vColTmp.lerp(baseCol, mistMix * 0.78);
    pkColors[v * 3] = vColTmp.r;
    pkColors[v * 3 + 1] = vColTmp.g;
    pkColors[v * 3 + 2] = vColTmp.b;
  }
  peakGeo.setAttribute('color', new THREE.BufferAttribute(pkColors, 3));
  peakGeo.computeVertexNormals();
  disposableGeos.push(peakGeo);

  const peakMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initPal.peakColor),
    vertexColors: true,
    emissive: new THREE.Color(initPal.peakEmissive),
    emissiveIntensity: 0.24,
    roughness: 0.86,
    metalness: 0.03,
  });
  disposableMats.push(peakMat);
  const alpinePeaks = new THREE.InstancedMesh(peakGeo, peakMat, ALPINE_PEAK_COUNT);
  alpinePeaks.frustumCulled = false;
  root.add(alpinePeaks);

  const peakX = new Float32Array(ALPINE_PEAK_COUNT);
  const peakZ = new Float32Array(ALPINE_PEAK_COUNT);
  const peakScale = new Float32Array(ALPINE_PEAK_COUNT);
  const peakYaw = new Float32Array(ALPINE_PEAK_COUNT);
  for (let i = 0; i < ALPINE_PEAK_COUNT; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    peakX[i] = side * (42.0 + nextRand() * 34.0);
    peakZ[i] = (nextRand() - 0.5) * 165.0;
    peakScale[i] = 0.72 + nextRand() * 0.78;
    peakYaw[i] = nextRand() * Math.PI * 2;
  }

  // 5. Diagonal Atmospheric Light Shafts (Solar God Rays / Silver Moonlight Beams / Sunset Rays)
  const SOLAR_SHAFT_COUNT = isSoftwareGl ? 5 : 8;
  const shaftGeo = new THREE.PlaneGeometry(6.8, 36.0, 1, 1);
  disposableGeos.push(shaftGeo);
  const shaftMats: THREE.ShaderMaterial[] = [];
  const shaftMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < SOLAR_SHAFT_COUNT; i++) {
    const sMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPhase: { value: i * 1.42 },
        uRayLow: { value: new THREE.Color(initPal.rayLow) },
        uRayHigh: { value: new THREE.Color(initPal.rayHigh) },
      },
      vertexShader: SOLAR_SHAFT_VERT,
      fragmentShader: SOLAR_SHAFT_FRAG,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    disposableMats.push(sMat);
    shaftMats.push(sMat);

    const mesh = new THREE.Mesh(shaftGeo, sMat);
    const side = i % 2 === 0 ? -1 : 1;
    mesh.position.set(side * (6.5 + (i % 4) * 5.2), 11.0, -34.0 + i * 8.2);
    mesh.rotation.set(0.12, side * 0.22, -0.34);
    root.add(mesh);
    shaftMeshes.push(mesh);
  }

  // 6. 160 High-Altitude Slipstream Streaks / Nocturnal Mist Motes / Celestial Qi Ribbons
  const WIND_STREAK_COUNT = isSoftwareGl ? 96 : 160;
  const streakGeo = new THREE.CylinderGeometry(0.018, 0.008, 1.0, 4, 1);
  streakGeo.rotateX(Math.PI * 0.5);
  disposableGeos.push(streakGeo);
  const streakMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(initPal.streakColor),
    transparent: true,
    opacity: initPal.streakOpacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  disposableMats.push(streakMat);
  const windStreaks = new THREE.InstancedMesh(streakGeo, streakMat, WIND_STREAK_COUNT);
  windStreaks.frustumCulled = false;
  root.add(windStreaks);

  const streakPos = new Float32Array(WIND_STREAK_COUNT * 3);
  const streakSpeed = new Float32Array(WIND_STREAK_COUNT);
  const streakLen = new Float32Array(WIND_STREAK_COUNT);

  for (let i = 0; i < WIND_STREAK_COUNT; i++) {
    const i3 = i * 3;
    const rad = 2.6 + nextRand() * 19.0;
    const ang = nextRand() * Math.PI * 2;
    streakPos[i3] = Math.cos(ang) * rad;
    streakPos[i3 + 1] = -2.0 + nextRand() * 14.0;
    streakPos[i3 + 2] = (nextRand() - 0.5) * 64.0;
    streakSpeed[i] = 16.0 + nextRand() * 24.0;
    streakLen[i] = 1.4 + nextRand() * 3.8;
  }

  // 7. Flight Mode Cloud-Clipping Volumetric Wisps (rushing past & through flight corridor + camera!)
  const CLOUD_CLIPPING_COUNT = isSoftwareGl ? 18 : 28;
  const wispTex = createCloudWispTexture();
  const wispGeo = new THREE.PlaneGeometry(1.0, 1.0);
  disposableGeos.push(wispGeo);
  const wispMat = new THREE.MeshBasicMaterial({
    map: wispTex,
    color: new THREE.Color(initPal.cloudBankColor),
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(wispMat);
  const cloudClippingWisps = new THREE.InstancedMesh(wispGeo, wispMat, CLOUD_CLIPPING_COUNT);
  cloudClippingWisps.frustumCulled = false;
  root.add(cloudClippingWisps);

  const wispX = new Float32Array(CLOUD_CLIPPING_COUNT);
  const wispY = new Float32Array(CLOUD_CLIPPING_COUNT);
  const wispZ = new Float32Array(CLOUD_CLIPPING_COUNT);
  const wispScaleX = new Float32Array(CLOUD_CLIPPING_COUNT);
  const wispScaleY = new Float32Array(CLOUD_CLIPPING_COUNT);
  const wispRoll = new Float32Array(CLOUD_CLIPPING_COUNT);
  const wispSpeed = new Float32Array(CLOUD_CLIPPING_COUNT);
  for (let i = 0; i < CLOUD_CLIPPING_COUNT; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    // Place wisps right along the flight channel & flanking near-camera space for visceral cloud-clipping!
    const isCenterClip = i % 3 === 0;
    wispX[i] = isCenterClip
      ? (nextRand() - 0.5) * 7.2
      : side * (3.2 + nextRand() * 9.5);
    wispY[i] = -0.6 + nextRand() * 9.2;
    wispZ[i] = (nextRand() - 0.5) * 68.0;
    wispScaleX[i] = 5.4 + nextRand() * 7.2;
    wispScaleY[i] = 2.8 + nextRand() * 3.8;
    wispRoll[i] = (nextRand() - 0.5) * 0.55;
    wispSpeed[i] = 22.0 + nextRand() * 24.0;
  }

  // 8. High-Velocity Motion-Blur Supersonic Ribbon Trails (Mach-tunnel streaks that stretch during Flight Mode!)
  const MACH_TRAIL_COUNT = isSoftwareGl ? 36 : 64;
  const machTrailGeo = new THREE.PlaneGeometry(0.11, 1.0, 1, 1);
  machTrailGeo.rotateX(Math.PI * 0.5);
  disposableGeos.push(machTrailGeo);
  const machTrailMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#c8f4ff'),
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(machTrailMat);
  const machTrails = new THREE.InstancedMesh(machTrailGeo, machTrailMat, MACH_TRAIL_COUNT);
  machTrails.frustumCulled = false;
  root.add(machTrails);

  const machPos = new Float32Array(MACH_TRAIL_COUNT * 3);
  const machSpeed = new Float32Array(MACH_TRAIL_COUNT);
  const machLen = new Float32Array(MACH_TRAIL_COUNT);
  const machRoll = new Float32Array(MACH_TRAIL_COUNT);
  for (let i = 0; i < MACH_TRAIL_COUNT; i++) {
    const i3 = i * 3;
    const rad = 1.85 + nextRand() * 10.5;
    const ang = nextRand() * Math.PI * 2;
    machPos[i3] = Math.cos(ang) * rad;
    machPos[i3 + 1] = 0.2 + nextRand() * 8.2;
    machPos[i3 + 2] = (nextRand() - 0.5) * 52.0;
    machSpeed[i] = 36.0 + nextRand() * 34.0;
    machLen[i] = 3.2 + nextRand() * 5.8;
    machRoll[i] = ang;
  }

  let activeState = false;
  let skyScrollM = 0;
  let burstCursor = 0;
  let flightBoostIntensity = 0;

  const dummyMat = new THREE.Matrix4();
  const dummyPos = new THREE.Vector3();
  const dummyQuat = new THREE.Quaternion();
  const dummyEuler = new THREE.Euler();
  const dummyScale = new THREE.Vector3();
  const identityQuat = new THREE.Quaternion();

  const setActive = (next: boolean) => {
    if (activeState === next) return;
    activeState = next;
    root.visible = next;
  };

  const setTheme = (theme: AerialAtmosphereTheme) => {
    if (currentTheme === theme) return;
    currentTheme = theme;
    const pal = AERIAL_PALETTES[theme];

    (cloudSeaMat.uniforms.uDeepShadow.value as THREE.Color).set(pal.deepShadow);
    (cloudSeaMat.uniforms.uCloudBody.value as THREE.Color).set(pal.cloudBody);
    (cloudSeaMat.uniforms.uSunlitCrest.value as THREE.Color).set(pal.sunlitCrest);
    (cloudSeaMat.uniforms.uRimEdge.value as THREE.Color).set(pal.rimEdge);
    (cloudSeaMat.uniforms.uHorizonMist.value as THREE.Color).set(pal.horizonMist);

    sunCoreMat.color.set(pal.sunCore);
    sunHaloMat.color.set(pal.sunHalo);
    sunHaloMat.opacity = pal.sunHaloOpacity;
    sunGroup.scale.setScalar(pal.sunScale);

    cloudBankMat.color.set(pal.cloudBankColor);
    cloudBankMat.emissive.set(pal.cloudBankEmissive);
    peakMat.color.set(pal.peakColor);
    peakMat.emissive.set(pal.peakEmissive);

    for (let i = 0; i < shaftMats.length; i++) {
      (shaftMats[i].uniforms.uRayLow.value as THREE.Color).set(pal.rayLow);
      (shaftMats[i].uniforms.uRayHigh.value as THREE.Color).set(pal.rayHigh);
    }

    streakMat.color.set(pal.streakColor);
    streakMat.opacity = pal.streakOpacity;
    wispMat.color.set(pal.cloudBankColor);
    machTrailMat.color.set(pal.streakColor);
  };

  const setFlightBoostIntensity = (boost01: number) => {
    flightBoostIntensity = Math.max(0, Math.min(1, Number.isFinite(boost01) ? boost01 : 0));
  };

  const triggerFlightModeEntryBurst = (worldX: number, worldY: number, worldZ: number) => {
    if (!activeState) return;
    flightBoostIntensity = 1.0;
    triggerSlipstreamBurst(worldX, worldY, worldZ, Math.min(WIND_STREAK_COUNT, 48));
    // Spawn dense cloud-clipping wisps directly ahead of the mecha so it punches straight through a cloud bank!
    for (let i = 0; i < CLOUD_CLIPPING_COUNT; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      wispX[i] = i < 10 ? worldX + (nextRand() - 0.5) * 6.0 : worldX + side * (2.6 + nextRand() * 8.5);
      wispY[i] = Math.max(-0.5, worldY - 1.4 + nextRand() * 6.8);
      wispZ[i] = worldZ + 4.0 + i * 2.1;
    }
    for (let i = 0; i < MACH_TRAIL_COUNT; i++) {
      const i3 = i * 3;
      const rad = 1.8 + nextRand() * 7.8;
      const ang = nextRand() * Math.PI * 2;
      machPos[i3] = worldX + Math.cos(ang) * rad;
      machPos[i3 + 1] = Math.max(-0.2, worldY + Math.sin(ang) * rad * 0.65);
      machPos[i3 + 2] = worldZ + 2.0 + nextRand() * 36.0;
    }
  };

  const triggerSlipstreamBurst = (
    worldX: number,
    worldY: number,
    worldZ: number,
    count = 20
  ) => {
    if (!activeState) return;
    const n = Math.min(WIND_STREAK_COUNT, count);
    for (let k = 0; k < n; k++) {
      const idx = burstCursor;
      burstCursor = (burstCursor + 1) % WIND_STREAK_COUNT;
      const i3 = idx * 3;
      const ang = nextRand() * Math.PI * 2;
      const r = 1.4 + nextRand() * 4.2;
      streakPos[i3] = worldX + Math.cos(ang) * r;
      streakPos[i3 + 1] = Math.max(-1.0, worldY + (nextRand() - 0.5) * 2.8);
      streakPos[i3 + 2] = worldZ + 2.0 + nextRand() * 8.0;
      streakSpeed[idx] = 28.0 + nextRand() * 26.0;
      streakLen[idx] = 2.6 + nextRand() * 4.2;
    }
  };

  const update = (
    dt: number,
    elapsedSec: number,
    flightSpeedMps: number,
    actorX: number,
    actorY: number,
    actorZ: number
  ) => {
    if (!activeState) return;

    const themeSpeedMult =
      currentTheme === 'celestial_golden_clouds'
        ? 0.62
        : currentTheme === 'midnight_eclipse_canyon'
          ? 0.80
          : 1.0;
    const effectiveAirspeed = Math.max(8.5, Math.abs(flightSpeedMps) * 1.15 + 8.5) * themeSpeedMult;
    skyScrollM = (skyScrollM + effectiveAirspeed * dt) % 10000;

    cloudSeaMat.uniforms.uTime.value = elapsedSec;
    cloudSeaMat.uniforms.uScrollZ.value = skyScrollM * 0.72;
    // Lateral parallax. The nearer a layer sits, the more it slides when the
    // hero crosses the lane, so the deck, the banks and the far horizon read
    // as three different distances instead of one painted wall.
    cloudSeaMesh.position.x = actorX * 0.34;
    cloudSeaMesh.position.z = actorZ;

    sunGroup.position.set(actorX + 34, 29, actorZ - 68);

    for (let i = 0; i < shaftMats.length; i++) {
      shaftMats[i].uniforms.uTime.value = elapsedSec;
      shaftMeshes[i].position.z = actorZ - 34.0 + i * 8.2;
      shaftMeshes[i].position.x = actorX * 0.18 + (i % 2 === 0 ? -1 : 1) * (6.5 + (i % 4) * 5.2);
    }

    const cloudSpan = 140.0;
    for (let i = 0; i < CLOUD_BANK_COUNT; i++) {
      let cz = cloudZ[i] - ((skyScrollM * cloudLayerSpeed[i]) % cloudSpan);
      if (cz < -cloudSpan * 0.5) cz += cloudSpan;
      if (cz > cloudSpan * 0.5) cz -= cloudSpan;
      const bobY = Math.sin(elapsedSec * 0.55 + i * 0.7) * 0.28;
      dummyPos.set(cloudX[i] + actorX * 0.26, cloudY[i] + bobY, actorZ + cz);
      dummyEuler.set(0, cloudYaw[i], 0);
      dummyQuat.setFromEuler(dummyEuler);
      dummyScale.set(cloudSX[i], cloudSY[i], cloudSZ[i]);
      dummyMat.compose(dummyPos, dummyQuat, dummyScale);
      cloudBanks.setMatrixAt(i, dummyMat);
    }
    cloudBanks.instanceMatrix.needsUpdate = true;

    const peakSpan = 160.0;
    for (let i = 0; i < ALPINE_PEAK_COUNT; i++) {
      let pz = peakZ[i] - ((skyScrollM * 0.34) % peakSpan);
      if (pz < -peakSpan * 0.5) pz += peakSpan;
      if (pz > peakSpan * 0.5) pz -= peakSpan;
      // The far horizon barely moves; it only has to stay behind the banks.
      dummyPos.set(peakX[i] + actorX * 0.10, -14.8, actorZ + pz);
      dummyEuler.set(0, peakYaw[i], 0);
      dummyQuat.setFromEuler(dummyEuler);
      dummyScale.set(peakScale[i] * 1.32, peakScale[i] * 0.92, peakScale[i] * 1.24);
      dummyMat.compose(dummyPos, dummyQuat, dummyScale);
      alpinePeaks.setMatrixAt(i, dummyMat);
    }
    alpinePeaks.instanceMatrix.needsUpdate = true;

    const speedBoost = 0.72 + Math.min(2.4, effectiveAirspeed / 16.0);
    for (let i = 0; i < WIND_STREAK_COUNT; i++) {
      const i3 = i * 3;
      let sx = streakPos[i3];
      let sy = streakPos[i3 + 1];
      let sz = streakPos[i3 + 2] - streakSpeed[i] * speedBoost * dt;

      if (sz < actorZ - 26.0) {
        sz = actorZ + 32.0 + nextRand() * 14.0;
        const rad = 2.6 + nextRand() * 19.0;
        const ang = nextRand() * Math.PI * 2;
        sx = actorX + Math.cos(ang) * rad;
        sy = Math.max(-2.2, actorY + (nextRand() - 0.42) * 12.0);
      }

      streakPos[i3] = sx;
      streakPos[i3 + 1] = sy;
      streakPos[i3 + 2] = sz;

      dummyPos.set(sx, sy, sz);
      dummyScale.set(1.0, 1.0, streakLen[i] * speedBoost);
      dummyMat.compose(dummyPos, identityQuat, dummyScale);
      windStreaks.setMatrixAt(i, dummyMat);
    }
    windStreaks.instanceMatrix.needsUpdate = true;

    // 7. Update Cloud-Clipping Volumetric Wisps rushing past & enveloping the mecha!
    const boostMult = 1.0 + flightBoostIntensity * 1.45;
    wispMat.opacity = 0.24 + flightBoostIntensity * 0.34;
    for (let i = 0; i < CLOUD_CLIPPING_COUNT; i++) {
      let wz = wispZ[i] - wispSpeed[i] * boostMult * dt;
      if (wz < actorZ - 20.0) {
        wz = actorZ + 38.0 + nextRand() * 14.0;
        const side = i % 2 === 0 ? -1 : 1;
        const isCenterClip = i % 3 === 0;
        wispX[i] = isCenterClip
          ? actorX + (nextRand() - 0.5) * 6.8
          : actorX + side * (2.8 + nextRand() * 9.2);
        wispY[i] = Math.max(-0.8, actorY - 1.5 + nextRand() * 7.6);
      }
      wispZ[i] = wz;
      // Scale up slightly as wisps rush past the actor/camera for dramatic cloud-clipping sensation
      const distFactor = Math.max(0.4, Math.min(1.45, 1.25 - Math.abs(wz - actorZ) * 0.018));
      dummyPos.set(
        wispX[i] + Math.sin(elapsedSec * 0.8 + i) * 0.35,
        wispY[i] + Math.cos(elapsedSec * 0.65 + i * 0.7) * 0.25,
        wz
      );
      dummyEuler.set(0, 0, wispRoll[i] + elapsedSec * 0.08 * (i % 2 === 0 ? 1 : -1));
      dummyQuat.setFromEuler(dummyEuler);
      dummyScale.set(
        wispScaleX[i] * distFactor * (1.0 + flightBoostIntensity * 0.25),
        wispScaleY[i] * distFactor,
        1.0
      );
      dummyMat.compose(dummyPos, dummyQuat, dummyScale);
      cloudClippingWisps.setMatrixAt(i, dummyMat);
    }
    cloudClippingWisps.instanceMatrix.needsUpdate = true;

    // 8. Update High-Velocity Motion-Blur Ribbon Trails (elongating Mach speed-tunnel streaks!)
    const machStretch = 0.85 + flightBoostIntensity * 1.95 + Math.min(1.1, effectiveAirspeed / 28.0);
    machTrailMat.opacity = 0.16 + flightBoostIntensity * 0.58;
    for (let i = 0; i < MACH_TRAIL_COUNT; i++) {
      const i3 = i * 3;
      let mx = machPos[i3];
      let my = machPos[i3 + 1];
      let mz = machPos[i3 + 2] - machSpeed[i] * boostMult * dt;
      if (mz < actorZ - 22.0) {
        mz = actorZ + 28.0 + nextRand() * 14.0;
        const rad = 1.9 + nextRand() * 10.2;
        const ang = nextRand() * Math.PI * 2;
        mx = actorX + Math.cos(ang) * rad;
        my = Math.max(-0.4, actorY + Math.sin(ang) * rad * 0.68);
        machRoll[i] = ang;
      }
      machPos[i3] = mx;
      machPos[i3 + 1] = my;
      machPos[i3 + 2] = mz;

      dummyPos.set(mx, my, mz);
      dummyEuler.set(0, 0, machRoll[i]);
      dummyQuat.setFromEuler(dummyEuler);
      dummyScale.set(
        0.75 + flightBoostIntensity * 1.15,
        1.0,
        machLen[i] * machStretch
      );
      dummyMat.compose(dummyPos, dummyQuat, dummyScale);
      machTrails.setMatrixAt(i, dummyMat);
    }
    machTrails.instanceMatrix.needsUpdate = true;
  };

  return {
    root,
    setActive,
    setTheme,
    getTheme: () => currentTheme,
    isActive: () => activeState,
    setFlightBoostIntensity,
    triggerFlightModeEntryBurst,
    getSkyBackdropTexture: () => backdropTextures[currentTheme],
    triggerSlipstreamBurst,
    update,
    getAuditSnapshot: () => ({
      active: activeState,
      theme: currentTheme,
      cloudBankCount: CLOUD_BANK_COUNT,
      cloudClippingWispCount: CLOUD_CLIPPING_COUNT,
      machTrailCount: MACH_TRAIL_COUNT,
      alpinePeakCount: ALPINE_PEAK_COUNT,
      windStreakCount: WIND_STREAK_COUNT,
      solarShaftCount: SOLAR_SHAFT_COUNT,
      hasCloudSeaFloor: true,
    }),
    dispose: () => {
      scene.remove(root);
      cloudBanks.dispose();
      cloudClippingWisps.dispose();
      machTrails.dispose();
      alpinePeaks.dispose();
      windStreaks.dispose();
      wispTex.dispose();
      backdropTextures.supersonic_stratosphere.dispose();
      backdropTextures.midnight_eclipse_canyon.dispose();
      backdropTextures.celestial_golden_clouds.dispose();
      for (const g of disposableGeos) g.dispose();
      for (const m of disposableMats) m.dispose();
    },
  };
}
