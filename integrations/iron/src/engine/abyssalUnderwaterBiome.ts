/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Abyssal Garden & Pelagic Underwater Biome Engine (`src/engine/abyssalUnderwaterBiome.ts`)
 *
 * Inspired by procedural WebGPU/WebGL underwater gardens (e.g. Noniv/abyssal-garden),
 * automatically activating for all 12 Deep-Sea Marine Cybertronians (`b_whale`, `b_shark`,
 * `m_octopus`, `m_mantaray`, `m_crab`, `m_seahorse`, `m_anglerfish`, `m_jellyfish`,
 * `m_nautilus`, `m_orca`, `m_squid`, `m_eel`):
 *  1. Animated GLSL Snell's Window Ocean Water Surface Overhead (`y = 15.5m`) with sunlit turquoise refraction
 *  2. Dedicated Deep-Sea Pelagic Gradient Backdrop Texture (sunlit aqua top -> pelagic blue -> abyssal trench)
 *  3. Custom GLSL Seabed Garden & Trench Floor with Dual-Layer Animated Voronoi Caustics, Sand Ripples & Mineral Veins
 *  4. Iconic Procedural Set-Piece Landmarks flanking the swim channel:
 *     - Sunken Wooden Galleon Shipwreck (`SunkenGalleonWreck`): curved timber hull, ribs, snapped mast & warm lantern
 *     - Ancient Stone Whale-Fluke Monument (`WhaleFlukeMonument`): carved basalt twin tail flukes with bioluminescent runes
 *  5. Dense Swaying Giant Kelp Forest (serrated multi-leaf translucent fronds with golden-emerald subsurface glow)
 *  6. Lush Multi-Species Coral Garden: Basalt Reef Spires, Branching Staghorn Corals, Pulsing Sea Anemones & Hydrothermal Vents
 *  7. Living Pelagic Fauna: Synchronized Tail-Swishing Fish Schools, Pulsing Bioluminescent Jellyfish & Gliding Manta Silhouettes
 *  8. Volumetric Sunlight God-Ray Curtains + Golden-Cyan Bioluminescent Marine Snow & Rising Cavitation Bubbles
 */

import * as THREE from 'three';

const SEABED_CAUSTICS_VERT = /* glsl */ `
  uniform float uScrollZ;
  varying vec2 vWorldXZ;
  varying float vRidgeHeight;
  varying float vDistZ;

  void main() {
    vec3 pos = position;
    // PlaneGeometry is rotated -PI/2 around X -> local (x, y) maps to world (x, -z)
    float wx = pos.x;
    float wz = -pos.y + uScrollZ;

    // Keep central +/-6.2m trench channel flat for crisp footing; sculpt lush terraced canyon walls on flanks!
    float flank = smoothstep(6.2, 23.0, abs(wx));
    float canyonWave = sin(wz * 0.13 + wx * 0.22) * 0.5 + 0.5;
    float terraceStep = sin(wz * 0.31 - wx * 0.19) * 0.5 + 0.5;
    float subRipple = sin(wz * 0.68 - wx * 0.76) * 0.20;
    float h = flank * (1.55 + canyonWave * 3.85 + terraceStep * 1.45) + (1.0 - flank) * subRipple * 0.12;

    pos.z += h; // +local Z = +world Y after -PI/2 X rotation!
    vWorldXZ = vec2(wx, wz);
    vRidgeHeight = h;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vDistZ = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SEABED_CAUSTICS_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uFocusX;
  uniform vec4 uShaftX0;
  uniform vec4 uShaftX1;
  varying vec2 vWorldXZ;
  varying float vRidgeHeight;
  varying float vDistZ;

  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  // Cellular Voronoi water-surface refraction caustic pattern
  float causticLayer(vec2 uv, float t) {
    vec2 i = floor(uv);
    vec2 f = fract(uv);
    float minDist = 1.0;
    for (int y = -1; y <= 1; y++) {
      for (int x = -1; x <= 1; x++) {
        vec2 neighbor = vec2(float(x), float(y));
        float seed = hash21(i + neighbor);
        vec2 pt = 0.5 + 0.42 * sin(t * 1.45 + 6.2831 * vec2(seed, fract(seed * 17.3)));
        vec2 diff = neighbor + pt - f;
        minDist = min(minDist, length(diff));
      }
    }
    return pow(clamp(minDist, 0.0, 1.0), 2.15);
  }

  void main() {
    vec2 uvA = vWorldXZ * 0.27 + vec2(uTime * 0.14, -uTime * 0.09);
    vec2 uvB = vWorldXZ * 0.39 - vec2(uTime * 0.10, uTime * 0.16);

    float c1 = causticLayer(uvA, uTime);
    float c2 = causticLayer(uvB, uTime * 1.18);
    float causticNet = smoothstep(0.13, 0.70, (c1 + c2) * 0.84);

    // Fine seabed sand ripples + mossy reef terrace mottling (deep cinematic oceanic palette)
    float sandRipple = 0.5 + 0.5 * sin(vWorldXZ.y * 1.9 + sin(vWorldXZ.x * 0.65) * 1.4);
    float mossPatch = smoothstep(0.35, 0.85, sin(vWorldXZ.x * 0.42) * cos(vWorldXZ.y * 0.36) * 0.5 + 0.5);

    vec3 deepCoralSand = vec3(0.026, 0.095, 0.148);
    vec3 reefMoss = vec3(0.018, 0.105, 0.118);
    vec3 basaltWall = vec3(0.014, 0.046, 0.088);
    vec3 sandFloor = mix(deepCoralSand, reefMoss, mossPatch * 0.45) * (0.86 + 0.22 * sandRipple);
    vec3 baseFloor = mix(sandFloor, basaltWall, smoothstep(0.38, 3.1, vRidgeHeight));

    // Crisp sunlit aquamarine-gold caustics dancing softly across the ocean floor without harsh washout.
    // The net only burns where light actually lands: the god-ray curtains drop
    // into fixed columns, and the hero's own key light opens a pool that
    // follows the actor. Nothing else is allowed to sparkle.
    float shaftBand = 0.0;
    shaftBand = max(shaftBand, 1.0 - smoothstep(0.0, 2.9, abs(vWorldXZ.x - uShaftX0.x)));
    shaftBand = max(shaftBand, 1.0 - smoothstep(0.0, 2.9, abs(vWorldXZ.x - uShaftX0.y)));
    shaftBand = max(shaftBand, 1.0 - smoothstep(0.0, 2.9, abs(vWorldXZ.x - uShaftX0.z)));
    shaftBand = max(shaftBand, 1.0 - smoothstep(0.0, 2.9, abs(vWorldXZ.x - uShaftX0.w)));
    shaftBand = max(shaftBand, 1.0 - smoothstep(0.0, 2.9, abs(vWorldXZ.x - uShaftX1.x)));
    shaftBand = max(shaftBand, 1.0 - smoothstep(0.0, 2.9, abs(vWorldXZ.x - uShaftX1.y)));
    shaftBand = max(shaftBand, 1.0 - smoothstep(0.0, 2.9, abs(vWorldXZ.x - uShaftX1.z)));
    shaftBand = max(shaftBand, 1.0 - smoothstep(0.0, 2.9, abs(vWorldXZ.x - uShaftX1.w)));
    float focusPool = 1.0 - smoothstep(5.0, 21.0, abs(vWorldXZ.x - uFocusX));
    vec3 causticTint = mix(vec3(0.14, 0.72, 0.88), vec3(0.42, 0.90, 0.78), mossPatch * 0.40);
    vec3 causticGlow = causticTint * pow(causticNet, 1.35) * (0.10 + 0.56 * shaftBand + 0.34 * focusPool);

    // Subtle bioluminescent mineral veins along flanking abyssal canyon ridges
    float bioVein = smoothstep(0.84, 0.98, sin(vWorldXZ.x * 1.5 + vWorldXZ.y * 0.85 + uTime * 0.8)) * smoothstep(0.65, 2.8, vRidgeHeight);
    vec3 bioCol = mix(vec3(0.06, 0.86, 0.78), vec3(0.76, 0.72, 0.28), mossPatch * 0.35) * bioVein * 0.36;

    vec3 col = baseFloor + causticGlow + bioCol;

    // Deep atmospheric pelagic distance haze for authentic underwater depth!
    float fogFactor = 1.0 - exp(-0.023 * vDistZ);
    vec3 abyssFog = vec3(0.016, 0.115, 0.215);
    col = mix(col, abyssFog, clamp(fogFactor, 0.0, 1.0));

    gl_FragColor = vec4(col, 1.0);
  }
`;

// Overhead Snell's Window Ocean Water Surface (viewed from underwater looking upward!)
const WATER_CEILING_VERT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vUv = uv;
    vec3 pos = position;
    float wave =
      sin(pos.x * 0.24 + uTime * 1.35) * 0.42 +
      cos(pos.y * 0.28 - uTime * 1.15) * 0.36 +
      sin((pos.x + pos.y) * 0.18 + uTime * 1.8) * 0.24;
    pos.z += wave;
    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_CEILING_FRAG = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec2 centered = (vUv - 0.5) * 2.0;
    float r = length(centered);

    float rip1 = sin(vWorldPos.x * 0.42 + uTime * 1.6 + sin(vWorldPos.z * 0.35 - uTime)) * 0.5 + 0.5;
    float rip2 = cos(vWorldPos.z * 0.52 - uTime * 1.4 + cos(vWorldPos.x * 0.32 + uTime * 0.9)) * 0.5 + 0.5;
    float glint = pow(clamp(rip1 * rip2, 0.0, 1.0), 1.8);

    float snellWindow = 1.0 - smoothstep(0.12, 0.84, r);
    vec3 deepSurface = vec3(0.028, 0.23, 0.40);
    vec3 sunlitAqua = vec3(0.28, 0.90, 0.98);
    vec3 sunGlint = vec3(0.84, 1.0, 0.96);

    vec3 col = mix(deepSurface, sunlitAqua, snellWindow * (0.65 + 0.35 * rip1));
    col += sunGlint * glint * (0.30 + 0.68 * snellWindow);

    float edgeAlpha = (1.0 - smoothstep(0.68, 1.0, r)) * 0.84;
    gl_FragColor = vec4(col, edgeAlpha);
  }
`;

const GOD_RAY_VERT = /* glsl */ `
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

const GOD_RAY_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uPhaseOffset;
  uniform float uFade;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float edgeSoft = pow(clamp(ndv, 0.0, 1.0), 1.35);
    float horizSoft = sin(vUv.x * 3.14159265);
    float vertFade = smoothstep(0.0, 0.28, vUv.y) * (1.0 - smoothstep(0.82, 1.0, vUv.y));

    float shimmer = 0.62 + 0.38 * sin(vUv.x * 14.0 + uTime * 1.6 + uPhaseOffset);
    // uFade keeps a curtain from washing over the hero's close silhouette.
    float alpha = edgeSoft * horizSoft * vertFade * shimmer * 0.28 * uFade;
    if (alpha < 0.004) discard;

    vec3 rayCol = mix(vec3(0.12, 0.76, 0.94), vec3(0.58, 0.99, 0.96), vUv.y);
    gl_FragColor = vec4(rayCol, alpha);
  }
`;

function createUnderwaterBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  // Deep atmospheric ocean gradient: sunlit aqua surface -> rich pelagic sapphire -> deep abyssal trench
  grad.addColorStop(0.0, '#1687a4');
  grad.addColorStop(0.18, '#0c5c82');
  grad.addColorStop(0.42, '#05355c');
  grad.addColorStop(0.72, '#031d3b');
  grad.addColorStop(1.0, '#010d1e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 512);

  // Soft diagonal sunlit crepuscular water-surface shafts
  for (let i = 0; i < 8; i++) {
    const x = 8 + i * 16;
    const shaft = ctx.createLinearGradient(x, 0, x - 14, 380);
    shaft.addColorStop(0, 'rgba(130, 240, 245, 0.18)');
    shaft.addColorStop(0.55, 'rgba(72, 206, 232, 0.06)');
    shaft.addColorStop(1, 'rgba(72, 206, 232, 0.0)');
    ctx.fillStyle = shaft;
    ctx.fillRect(x, 0, 6, 380);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Composite procedural Sunken Wooden Galleon Shipwreck landmark (inspired by Noniv/abyssal-garden).
 * Pivoted at seabed bottom-center so it sits grounded on the left reef terrace.
 */
function buildSunkenGalleonWreck(
  disposableGeos: THREE.BufferGeometry[],
  disposableMats: THREE.Material[]
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'SunkenGalleonWreck';

  const timberMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2c444d'),
    emissive: new THREE.Color('#0c212b'),
    emissiveIntensity: 0.42,
    roughness: 0.86,
    metalness: 0.08,
  });
  const ribMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1d343d'),
    emissive: new THREE.Color('#091c26'),
    emissiveIntensity: 0.35,
    roughness: 0.78,
    metalness: 0.14,
  });
  const mossMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#16a388'),
    emissive: new THREE.Color('#10b981'),
    emissiveIntensity: 0.65,
    roughness: 0.42,
    metalness: 0.05,
  });
  const lanternMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#fbbf24'),
  });
  disposableMats.push(timberMat, ribMat, mossMat, lanternMat);

  // Split keel & broken hull body (composite hull planks + tilted stern quarterdeck)
  const hullGeo = new THREE.CylinderGeometry(1.75, 2.25, 11.2, 8, 1, false, 0, Math.PI);
  hullGeo.rotateZ(Math.PI * 0.5);
  hullGeo.rotateY(Math.PI * 0.5);
  hullGeo.scale(1.0, 0.78, 1.0);
  disposableGeos.push(hullGeo);
  const hullMesh = new THREE.Mesh(hullGeo, timberMat);
  hullMesh.position.set(0, 1.65, 0);
  hullMesh.rotation.set(0.08, 0, Math.PI + 0.22);
  group.add(hullMesh);

  // Exposed curved hull ribs arching up from the split wreck
  const ribGeo = new THREE.TorusGeometry(1.88, 0.13, 6, 12, Math.PI * 0.85);
  disposableGeos.push(ribGeo);
  for (let r = 0; r < 6; r++) {
    const rib = new THREE.Mesh(ribGeo, ribMat);
    rib.position.set(0, 1.85, -3.8 + r * 1.52);
    rib.rotation.set(0, 0, Math.PI * 1.08 + (r % 2) * 0.08);
    group.add(rib);
  }

  // Raised broken stern castle + warm sunken cabin lantern glow
  const sternGeo = new THREE.BoxGeometry(3.2, 2.4, 3.0);
  disposableGeos.push(sternGeo);
  const stern = new THREE.Mesh(sternGeo, timberMat);
  stern.position.set(0.15, 2.35, -4.2);
  stern.rotation.set(-0.14, 0.06, 0.18);
  group.add(stern);

  const lanternGeo = new THREE.OctahedronGeometry(0.32, 0);
  disposableGeos.push(lanternGeo);
  const lantern = new THREE.Mesh(lanternGeo, lanternMat);
  lantern.position.set(1.15, 2.95, -3.2);
  group.add(lantern);

  // Snapped main mast + tilted yardarm + crow's nest
  const mastGeo = new THREE.CylinderGeometry(0.14, 0.24, 9.6, 7);
  disposableGeos.push(mastGeo);
  const mast = new THREE.Mesh(mastGeo, ribMat);
  mast.position.set(0.25, 4.9, 0.4);
  mast.rotation.set(0.16, 0, -0.26);
  group.add(mast);

  const yardGeo = new THREE.CylinderGeometry(0.09, 0.11, 5.2, 6);
  yardGeo.rotateZ(Math.PI * 0.5);
  disposableGeos.push(yardGeo);
  const yard = new THREE.Mesh(yardGeo, ribMat);
  yard.position.set(1.1, 7.1, 0.75);
  yard.rotation.set(0.12, 0.35, -0.34);
  group.add(yard);

  const nestGeo = new THREE.CylinderGeometry(0.68, 0.46, 0.58, 8);
  disposableGeos.push(nestGeo);
  const nest = new THREE.Mesh(nestGeo, timberMat);
  nest.position.set(1.22, 7.85, 0.92);
  nest.rotation.set(0.14, 0, -0.24);
  group.add(nest);

  // Bioluminescent sea-moss & coral encrustation tufts clinging to hull ribs
  const mossGeo = new THREE.DodecahedronGeometry(0.46, 0);
  disposableGeos.push(mossGeo);
  const mossOffsets: [number, number, number, number][] = [
    [1.4, 2.1, -1.2, 1.15],
    [-1.2, 1.5, 1.8, 0.95],
    [0.9, 3.3, -3.8, 0.85],
    [1.35, 1.2, 3.2, 1.25],
  ];
  for (const [mx, my, mz, ms] of mossOffsets) {
    const tuft = new THREE.Mesh(mossGeo, mossMat);
    tuft.position.set(mx, my, mz);
    tuft.scale.set(ms, ms * 0.72, ms);
    group.add(tuft);
  }

  return group;
}

/**
 * Composite Ancient Stone Whale-Fluke Monument (inspired by Noniv/abyssal-garden).
 * Sculpted rising basalt twin tail flukes with bioluminescent cyan rune inlays.
 */
function buildWhaleFlukeMonument(
  disposableGeos: THREE.BufferGeometry[],
  disposableMats: THREE.Material[]
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'WhaleFlukeMonument';

  const stoneMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1c4e72'),
    emissive: new THREE.Color('#092c46'),
    emissiveIntensity: 0.48,
    roughness: 0.74,
    metalness: 0.18,
  });
  const runeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#22d3ee'),
    emissive: new THREE.Color('#38bdf8'),
    emissiveIntensity: 1.15,
    roughness: 0.25,
    metalness: 0.1,
  });
  disposableMats.push(stoneMat, runeMat);

  // Pedestal base rock
  const baseGeo = new THREE.CylinderGeometry(1.55, 2.75, 2.4, 8);
  baseGeo.translate(0, 1.2, 0);
  disposableGeos.push(baseGeo);
  group.add(new THREE.Mesh(baseGeo, stoneMat));

  // Tapered tail peduncle rising at a dramatic sweep angle
  const stalkGeo = new THREE.CylinderGeometry(0.68, 1.38, 6.2, 8);
  stalkGeo.translate(0, 3.1, 0);
  disposableGeos.push(stalkGeo);
  const stalk = new THREE.Mesh(stalkGeo, stoneMat);
  stalk.position.set(0, 1.6, 0);
  stalk.rotation.set(0.18, 0, -0.16);
  group.add(stalk);

  // Twin sweeping sculpted whale tail flukes (ExtrudeGeometry with bevels!)
  const flukeShape = new THREE.Shape();
  flukeShape.moveTo(0, 0);
  flukeShape.bezierCurveTo(1.4, 0.95, 3.2, 1.55, 4.45, 0.45);
  flukeShape.bezierCurveTo(3.4, -0.15, 2.0, -0.75, 0.45, -1.15);
  flukeShape.lineTo(0, -0.65);
  flukeShape.closePath();

  const flukeGeo = new THREE.ExtrudeGeometry(flukeShape, {
    depth: 0.52,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.14,
    bevelSegments: 2,
  });
  flukeGeo.translate(0, 0, -0.26);
  disposableGeos.push(flukeGeo);

  const rightFluke = new THREE.Mesh(flukeGeo, stoneMat);
  rightFluke.position.set(0.95, 7.25, 1.05);
  rightFluke.rotation.set(0.24, -0.22, -0.18);
  group.add(rightFluke);

  const leftFluke = new THREE.Mesh(flukeGeo, stoneMat);
  leftFluke.position.set(0.95, 7.25, 1.05);
  leftFluke.scale.set(-1, 1, 1);
  leftFluke.rotation.set(0.24, 0.22, 0.18);
  group.add(leftFluke);

  // Glowing carved cyan rune rings encircling the tail stock
  const runeRingGeo = new THREE.TorusGeometry(0.98, 0.065, 6, 18);
  runeRingGeo.rotateX(Math.PI * 0.5);
  disposableGeos.push(runeRingGeo);
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(runeRingGeo, runeMat);
    const s = 1.15 - i * 0.18;
    ring.position.set(0.25 + i * 0.22, 3.3 + i * 1.4, 0.25 + i * 0.24);
    ring.scale.setScalar(s);
    ring.rotation.set(0.18, 0, -0.16);
    group.add(ring);
  }

  return group;
}

export interface AbyssalUnderwaterBiomeRig {
  root: THREE.Group;
  setActive: (active: boolean) => void;
  isActive: () => boolean;
  getUnderwaterBackdropTexture: () => THREE.Texture;
  triggerCavitationBurst: (worldX: number, worldZ: number, count?: number) => void;
  update: (
    dt: number,
    elapsedSec: number,
    scrollSpeedMps: number,
    actorX: number,
    actorZ: number
  ) => void;
  getAuditSnapshot: () => {
    active: boolean;
    reefSpireCount: number;
    kelpCount: number;
    anemoneCount: number;
    jellyfishCount: number;
    mantaSilhouetteCount: number;
    fishCount: number;
    bubbleCount: number;
    godRayCount: number;
    hasWaterSurface: boolean;
    wreckPresent: boolean;
    whaleMonumentPresent: boolean;
  };
  dispose: () => void;
}

export function createAbyssalUnderwaterBiome(opts: {
  scene: THREE.Scene;
  isSoftwareGl: boolean;
}): AbyssalUnderwaterBiomeRig {
  const { scene, isSoftwareGl } = opts;
  const root = new THREE.Group();
  root.name = 'AbyssalUnderwaterBiomeRoot';
  root.visible = false;
  scene.add(root);

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const backdropTexture = createUnderwaterBackdropTexture();

  let seed = 0x9e3779b9;
  const nextRand = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };

  // 1. Animated GLSL Abyssal Garden Seabed Trench & Caustic Floor
  const seabedGeo = new THREE.PlaneGeometry(98, 168, isSoftwareGl ? 28 : 50, isSoftwareGl ? 36 : 64);
  disposableGeos.push(seabedGeo);
  const seabedMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uScrollZ: { value: 0 },
      // The lit pool follows the actor; the shaft columns are the god-ray
      // curtains' own landing positions.
      uFocusX: { value: 0 },
      uShaftX0: { value: new THREE.Vector4(-11.8, -8.6, -5.4, -2.2) },
      uShaftX1: { value: new THREE.Vector4(2.2, 5.4, 8.6, 11.8) },
    },
    vertexShader: SEABED_CAUSTICS_VERT,
    fragmentShader: SEABED_CAUSTICS_FRAG,
  });
  disposableMats.push(seabedMat);
  const seabedMesh = new THREE.Mesh(seabedGeo, seabedMat);
  seabedMesh.rotation.x = -Math.PI * 0.5;
  seabedMesh.position.y = 0.005;
  root.add(seabedMesh);

  // 2. Animated GLSL Snell's Window Ocean Water Surface Overhead
  const ceilingGeo = new THREE.PlaneGeometry(116, 126, isSoftwareGl ? 20 : 36, isSoftwareGl ? 20 : 36);
  disposableGeos.push(ceilingGeo);
  const ceilingMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: WATER_CEILING_VERT,
    fragmentShader: WATER_CEILING_FRAG,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(ceilingMat);
  const ceilingMesh = new THREE.Mesh(ceilingGeo, ceilingMat);
  ceilingMesh.rotation.x = Math.PI * 0.5;
  ceilingMesh.position.y = 15.2;
  root.add(ceilingMesh);

  // 3. Pelagic Sunlight God-Ray Curtains Descending from Ocean Surface
  const GOD_RAY_COUNT = isSoftwareGl ? 8 : 12;
  const godRayGeo = new THREE.PlaneGeometry(5.4, 27.0, 1, 1);
  disposableGeos.push(godRayGeo);
  const godRayMats: THREE.ShaderMaterial[] = [];
  const godRayMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < GOD_RAY_COUNT; i++) {
    const gMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uPhaseOffset: { value: i * 1.73 },
        uFade: { value: 1 },
      },
      vertexShader: GOD_RAY_VERT,
      fragmentShader: GOD_RAY_FRAG,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    disposableMats.push(gMat);
    godRayMats.push(gMat);

    const rayMesh = new THREE.Mesh(godRayGeo, gMat);
    const side = i % 2 === 0 ? -1 : 1;
    rayMesh.position.set(side * (2.2 + (i % 4) * 3.2), 12.2, -24.0 + i * 4.6);
    rayMesh.rotation.set(0.14, side * 0.28, -0.22);
    root.add(rayMesh);
    godRayMeshes.push(rayMesh);
  }

  // 4. Iconic Noniv/abyssal-garden Set-Piece Landmarks framing the distant ocean corridor cleanly!
  const sunkenWreck = buildSunkenGalleonWreck(disposableGeos, disposableMats);
  sunkenWreck.position.set(-14.8, 0.15, -20.5);
  sunkenWreck.rotation.y = 0.54;
  root.add(sunkenWreck);

  const whaleMonument = buildWhaleFlukeMonument(disposableGeos, disposableMats);
  whaleMonument.position.set(14.2, 0.1, -22.0);
  whaleMonument.rotation.y = -0.62;
  root.add(whaleMonument);

  // 5. Flanking Volcanic Basalt Reef Spires & Grounded Multi-Lobe Reef Coral Clusters
  const REEF_SPIRE_PAIRS = isSoftwareGl ? 14 : 22;
  const TOTAL_SPIRES = REEF_SPIRE_PAIRS * 2;
  const basaltSpireGeo = new THREE.CylinderGeometry(0.18, 1.48, 6.4, 7, 3, false);
  basaltSpireGeo.translate(0, 2.9, 0);
  const spirePos = basaltSpireGeo.attributes.position;
  for (let v = 0; v < spirePos.count; v++) {
    const vx = spirePos.getX(v);
    const vy = spirePos.getY(v);
    const vz = spirePos.getZ(v);
    const ang = Math.atan2(vz, vx);
    const crag = 0.78 + 0.32 * Math.sin(ang * 3.0 + vy * 0.85);
    spirePos.setXYZ(v, vx * crag, vy, vz * crag);
  }
  basaltSpireGeo.computeVertexNormals();
  disposableGeos.push(basaltSpireGeo);
  const basaltSpireMat = new THREE.MeshStandardMaterial({
    color: '#133d5e',
    emissive: new THREE.Color('#07233b'),
    emissiveIntensity: 0.42,
    roughness: 0.78,
    metalness: 0.16,
  });
  disposableMats.push(basaltSpireMat);
  const basaltSpires = new THREE.InstancedMesh(basaltSpireGeo, basaltSpireMat, TOTAL_SPIRES);
  basaltSpires.frustumCulled = false;
  root.add(basaltSpires);

  // Sculpted Organic Brain-Coral & Ruffled Reef Cushion Clusters (grounded firmly on outer reef ledges!)
  const ANEMONE_COUNT = isSoftwareGl ? 48 : 84;
  const anemoneGeo = new THREE.IcosahedronGeometry(0.58, 2);
  const aPos = anemoneGeo.attributes.position;
  for (let v = 0; v < aPos.count; v++) {
    const ax = aPos.getX(v);
    const ay = aPos.getY(v);
    const az = aPos.getZ(v);
    const ang = Math.atan2(az, ax);
    const ridge = 0.84 + 0.24 * Math.sin(ang * 6.0 + ay * 4.5) * Math.cos(ay * 3.8);
    // Flatten underside so coral domes sit flush on seabed rock with organic fluted lobes
    const domeY = ay < 0 ? ay * 0.28 : ay * 0.92;
    aPos.setXYZ(v, ax * 1.18 * ridge, domeY * ridge + 0.18, az * 1.18 * ridge);
  }
  anemoneGeo.computeVertexNormals();
  disposableGeos.push(anemoneGeo);

  const anemoneMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    emissive: new THREE.Color('#0e5a74'),
    emissiveIntensity: 0.38,
    roughness: 0.52,
    metalness: 0.04,
  });
  disposableMats.push(anemoneMat);
  const anemoneMesh = new THREE.InstancedMesh(anemoneGeo, anemoneMat, ANEMONE_COUNT);
  anemoneMesh.frustumCulled = false;
  root.add(anemoneMesh);

  const anemoneX = new Float32Array(ANEMONE_COUNT);
  const anemoneZ = new Float32Array(ANEMONE_COUNT);
  const anemoneScale = new Float32Array(ANEMONE_COUNT);
  const anemonePhase = new Float32Array(ANEMONE_COUNT);
  const coralPalette = [
    new THREE.Color('#14b8a6'), // deep teal reef brain coral
    new THREE.Color('#e11d48'), // crimson staghorn coral
    new THREE.Color('#10b981'), // emerald sea-moss cushion
    new THREE.Color('#d97706'), // amber sulfur-vent sponge
    new THREE.Color('#9333ea'), // abyssal orchid reef dome
  ];
  for (let i = 0; i < ANEMONE_COUNT; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    // Keep central +/-9.8m channel 100% unobstructed so hero silhouette is never cluttered!
    anemoneX[i] = side * (9.8 + nextRand() * 14.5);
    anemoneZ[i] = (nextRand() - 0.5) * 76.0;
    anemoneScale[i] = 0.65 + nextRand() * 1.35;
    anemonePhase[i] = nextRand() * Math.PI * 2;
    anemoneMesh.setColorAt(i, coralPalette[i % coralPalette.length]);
  }
  if (anemoneMesh.instanceColor) anemoneMesh.instanceColor.needsUpdate = true;

  // 6. Lush Swaying Giant Kelp Forest (Serrated Sunlit Golden-Emerald Fronds inspired by Abyssal Garden!)
  const KELP_COUNT = isSoftwareGl ? 96 : 168;
  const kelpGeo = new THREE.PlaneGeometry(0.56, 6.2, 2, 12);
  kelpGeo.translate(0, 3.1, 0);
  const kPos = kelpGeo.attributes.position;
  for (let v = 0; v < kPos.count; v++) {
    const kx = kPos.getX(v);
    const ky = kPos.getY(v);
    const u = ky / 6.2;
    const leafSerration = 0.75 + 0.38 * Math.abs(Math.sin(u * Math.PI * 6.0));
    const widthTaper = (Math.sin(Math.pow(u, 0.52) * Math.PI) * 1.18 + 0.10 * (1.0 - u)) * leafSerration;
    kPos.setXYZ(v, kx * widthTaper, ky, Math.sin(u * Math.PI * 3.5) * 0.24 * u);
  }
  kelpGeo.computeVertexNormals();
  disposableGeos.push(kelpGeo);

  const kelpMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      varying float vTintSeed;
      void main() {
        vUv = uv;
        vTintSeed = fract(sin(instanceMatrix[3][0] * 12.9898 + instanceMatrix[3][2] * 78.233) * 43758.5453);
        vec3 p = position;
        float bend = uv.y * uv.y;
        p.x += sin(uTime * 1.85 + uv.y * 4.8 + instanceMatrix[3][2] * 0.35) * 0.38 * bend;
        p.z += cos(uTime * 1.45 + uv.y * 4.0 + instanceMatrix[3][0] * 0.25) * 0.22 * bend;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      varying float vTintSeed;
      void main() {
        float leafMask = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
        float tipFade = smoothstep(1.0, 0.78, vUv.y);
        float rootFade = smoothstep(0.0, 0.14, vUv.y);
        vec3 rootCol = vec3(0.03, 0.26, 0.28);
        vec3 emeraldTip = vec3(0.14, 0.86, 0.72);
        vec3 sunlitGoldTip = vec3(0.58, 0.92, 0.44);
        vec3 tipCol = mix(emeraldTip, sunlitGoldTip, vTintSeed * 0.58);
        vec3 col = mix(rootCol, tipCol, pow(vUv.y, 0.70));
        // Glowing translucent kelp midrib + sunlit spore flecks
        float vein = exp(-pow((vUv.x - 0.5) * 10.0, 2.0)) * 0.32 * vUv.y;
        col += vec3(0.32, 0.98, 0.82) * vein;
        float alpha = leafMask * (0.32 + 0.58 * rootFade) * (0.38 + 0.62 * tipFade);
        if (alpha < 0.03) discard;
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(kelpMat);
  const kelpMesh = new THREE.InstancedMesh(kelpGeo, kelpMat, KELP_COUNT);
  kelpMesh.frustumCulled = false;
  root.add(kelpMesh);

  const kelpBaseX = new Float32Array(KELP_COUNT);
  const kelpBaseZ = new Float32Array(KELP_COUNT);
  const kelpScaleY = new Float32Array(KELP_COUNT);
  const kelpPhase = new Float32Array(KELP_COUNT);
  for (let i = 0; i < KELP_COUNT; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    // Keep central +/-8.0m corridor clear so dense kelp walls frame the ocean garden beautifully
    kelpBaseX[i] = side * (8.0 + nextRand() * 13.5);
    kelpBaseZ[i] = (nextRand() - 0.5) * 72.0;
    kelpScaleY[i] = 0.65 + nextRand() * 1.25;
    kelpPhase[i] = nextRand() * Math.PI * 2;
  }

  // 7. Ambient Living Pelagic Fauna:
  // 7A. Synchronized Tail-Swishing Reef Fish Schools (kept in mid/background ocean depth, never photobombing lens!)
  const FISH_COUNT = isSoftwareGl ? 42 : 76;
  const fishGeo = new THREE.ConeGeometry(0.075, 0.42, 6);
  fishGeo.rotateX(Math.PI * 0.5);
  fishGeo.scale(0.45, 0.85, 1.0);
  disposableGeos.push(fishGeo);
  const fishMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#38bdf8'),
    emissive: new THREE.Color('#0e7490'),
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.3,
    transparent: true,
    opacity: 0.72,
  });
  disposableMats.push(fishMat);
  const fishMesh = new THREE.InstancedMesh(fishGeo, fishMat, FISH_COUNT);
  fishMesh.frustumCulled = false;
  root.add(fishMesh);

  const fishOrbitR = new Float32Array(FISH_COUNT);
  const fishHeight = new Float32Array(FISH_COUNT);
  const fishAngle = new Float32Array(FISH_COUNT);
  const fishSpeed = new Float32Array(FISH_COUNT);
  const fishScale = new Float32Array(FISH_COUNT);
  const schoolColor = new THREE.Color();
  for (let i = 0; i < FISH_COUNT; i++) {
    // Cluster into 3 cohesive schools circling well back in the pelagic reef corridor!
    const school = i % 3;
    const baseR = school === 0 ? 11.5 : school === 1 ? 15.8 : 20.0;
    const baseH = school === 0 ? 3.4 : school === 1 ? 6.2 : 9.2;
    fishOrbitR[i] = baseR + (nextRand() - 0.5) * 3.2;
    fishHeight[i] = baseH + (nextRand() - 0.5) * 2.2;
    fishAngle[i] = (school * 2.1) + (nextRand() - 0.5) * 1.35;
    fishSpeed[i] = (0.22 + school * 0.06) * (school === 1 ? -1 : 1);
    fishScale[i] = 0.55 + nextRand() * 0.62;
    schoolColor.set(school === 0 ? '#38bdf8' : school === 1 ? '#fbbf24' : '#5eead4');
    fishMesh.setColorAt(i, schoolColor);
  }
  if (fishMesh.instanceColor) fishMesh.instanceColor.needsUpdate = true;

  // 7B. Pulsing Translucent Bioluminescent Jellyfish Drifters!
  const JELLY_COUNT = isSoftwareGl ? 6 : 10;
  const jellyBellGeo = new THREE.SphereGeometry(0.52, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.62);
  disposableGeos.push(jellyBellGeo);
  const jellyTentacleGeo = new THREE.CylinderGeometry(0.18, 0.04, 1.35, 6, 1, true);
  jellyTentacleGeo.translate(0, -0.68, 0);
  disposableGeos.push(jellyTentacleGeo);

  const jellyMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#c084fc'),
    transparent: true,
    opacity: 0.48,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const jellyCoreMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#67e8f9'),
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  disposableMats.push(jellyMat, jellyCoreMat);

  const jellyGroups: THREE.Group[] = [];
  const jellyBaseX = new Float32Array(JELLY_COUNT);
  const jellyBaseY = new Float32Array(JELLY_COUNT);
  const jellyBaseZ = new Float32Array(JELLY_COUNT);
  const jellyPhase = new Float32Array(JELLY_COUNT);
  for (let i = 0; i < JELLY_COUNT; i++) {
    const jg = new THREE.Group();
    const bell = new THREE.Mesh(jellyBellGeo, jellyMat);
    const skirt = new THREE.Mesh(jellyTentacleGeo, jellyCoreMat);
    jg.add(bell, skirt);
    const side = i % 2 === 0 ? -1 : 1;
    jellyBaseX[i] = side * (6.2 + nextRand() * 11.5);
    jellyBaseY[i] = 3.2 + nextRand() * 7.8;
    jellyBaseZ[i] = -26.0 + i * 5.4;
    jellyPhase[i] = nextRand() * Math.PI * 2;
    const sc = 0.68 + nextRand() * 0.65;
    jg.scale.setScalar(sc);
    root.add(jg);
    jellyGroups.push(jg);
  }

  // 7C. Gliding Ambient Manta Ray Silhouettes overhead beneath Snell's Window!
  const MANTA_COUNT = isSoftwareGl ? 3 : 5;
  const mantaGeo = new THREE.PlaneGeometry(3.4, 2.2, 8, 2);
  mantaGeo.rotateX(-Math.PI * 0.5);
  const mPos = mantaGeo.attributes.position;
  for (let v = 0; v < mPos.count; v++) {
    const mx = mPos.getX(v);
    const mz = mPos.getZ(v);
    const wingNorm = Math.abs(mx) / 1.7;
    // Sculpt graceful diamond-wing manta silhouette swept slightly aft
    const zScale = Math.max(0.14, 1.0 - wingNorm * 0.86);
    const sweepBack = wingNorm * 0.52;
    mPos.setXYZ(v, mx, 0, mz * zScale + sweepBack);
  }
  mantaGeo.computeVertexNormals();
  disposableGeos.push(mantaGeo);

  const mantaMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        vUv = uv;
        vec3 p = position;
        float wingDist = abs(p.x);
        p.y += sin(uTime * 2.2 - wingDist * 1.45) * 0.36 * wingDist;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vec2 c = (vUv - 0.5) * 2.0;
        float diamond = abs(c.x) * 0.85 + abs(c.y) * 0.95;
        float wingMask = 1.0 - smoothstep(0.62, 0.98, diamond);
        if (wingMask < 0.03) discard;
        // Authentic dark pelagic manta silhouette framed beneath sunlit Snell's window
        vec3 col = mix(vec3(0.02, 0.14, 0.25), vec3(0.10, 0.48, 0.66), smoothstep(0.35, 0.9, abs(c.x)));
        gl_FragColor = vec4(col, 0.58 * wingMask);
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(mantaMat);

  const mantaMeshes: THREE.Mesh[] = [];
  const mantaAngle = new Float32Array(MANTA_COUNT);
  const mantaRadius = new Float32Array(MANTA_COUNT);
  const mantaHeight = new Float32Array(MANTA_COUNT);
  for (let i = 0; i < MANTA_COUNT; i++) {
    const mm = new THREE.Mesh(mantaGeo, mantaMat);
    mantaAngle[i] = (i / MANTA_COUNT) * Math.PI * 2;
    mantaRadius[i] = 17.5 + i * 4.2;
    mantaHeight[i] = 11.4 + (i % 3) * 1.45;
    mm.scale.setScalar(0.78 + (i % 2) * 0.30);
    root.add(mm);
    mantaMeshes.push(mm);
  }

  // 8. Instanced Rising Cavitation Micro-Bubbles & Golden-Cyan Bioluminescent Marine Snow
  const BUBBLE_COUNT = isSoftwareGl ? 130 : 250;
  const bubbleGeo = new THREE.IcosahedronGeometry(0.038, 1);
  disposableGeos.push(bubbleGeo);
  const bubbleMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffffff'),
    transparent: true,
    opacity: 0.58,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  disposableMats.push(bubbleMat);
  const bubbleMesh = new THREE.InstancedMesh(bubbleGeo, bubbleMat, BUBBLE_COUNT);
  bubbleMesh.frustumCulled = false;
  root.add(bubbleMesh);

  const bubblePos = new Float32Array(BUBBLE_COUNT * 3);
  const bubbleSpeedY = new Float32Array(BUBBLE_COUNT);
  const bubbleRadius = new Float32Array(BUBBLE_COUNT);
  const bubblePhase = new Float32Array(BUBBLE_COUNT);
  const bubbleTint = new THREE.Color();

  for (let i = 0; i < BUBBLE_COUNT; i++) {
    const i3 = i * 3;
    bubblePos[i3] = (nextRand() - 0.5) * 30.0;
    bubblePos[i3 + 1] = nextRand() * 18.0;
    bubblePos[i3 + 2] = (nextRand() - 0.5) * 38.0;
    const isGoldenSpore = i % 4 === 0;
    bubbleSpeedY[i] = isGoldenSpore ? 0.32 + nextRand() * 0.55 : 1.05 + nextRand() * 2.25;
    bubbleRadius[i] = isGoldenSpore ? 0.48 + nextRand() * 0.72 : 0.55 + nextRand() * 1.15;
    bubblePhase[i] = nextRand() * Math.PI * 2;
    bubbleTint.set(isGoldenSpore ? '#fde68a' : i % 3 === 0 ? '#6ee7b7' : '#a5f3fc');
    bubbleMesh.setColorAt(i, bubbleTint);
  }
  if (bubbleMesh.instanceColor) bubbleMesh.instanceColor.needsUpdate = true;

  let burstCursor = 0;
  let reefScrollM = 0;
  let activeState = false;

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

  const triggerCavitationBurst = (worldX: number, worldZ: number, count = 28) => {
    if (!activeState) return;
    const n = Math.min(BUBBLE_COUNT, count);
    for (let k = 0; k < n; k++) {
      const idx = burstCursor;
      burstCursor = (burstCursor + 1) % BUBBLE_COUNT;
      const i3 = idx * 3;
      const ang = nextRand() * Math.PI * 2;
      const rad = 0.45 + nextRand() * 2.8;
      bubblePos[i3] = worldX + Math.cos(ang) * rad;
      bubblePos[i3 + 1] = 0.18 + nextRand() * 1.5;
      bubblePos[i3 + 2] = worldZ + Math.sin(ang) * rad;
      bubbleSpeedY[idx] = 2.6 + nextRand() * 3.6;
      bubbleRadius[idx] = 0.85 + nextRand() * 1.15;
    }
  };

  const update = (
    dt: number,
    elapsedSec: number,
    scrollSpeedMps: number,
    actorX: number,
    actorZ: number
  ) => {
    if (!activeState) return;

    reefScrollM = (reefScrollM + scrollSpeedMps * dt * 0.65) % 10000;
    seabedMat.uniforms.uTime.value = elapsedSec;
    seabedMat.uniforms.uScrollZ.value = reefScrollM;
    seabedMesh.position.z = actorZ;
    // The caustic pool tracks the hero's lit footprint.
    seabedMat.uniforms.uFocusX.value = actorX;

    ceilingMat.uniforms.uTime.value = elapsedSec;
    ceilingMesh.position.x = actorX;
    ceilingMesh.position.z = actorZ;
    kelpMat.uniforms.uTime.value = elapsedSec;
    mantaMat.uniforms.uTime.value = elapsedSec;

    for (let i = 0; i < godRayMats.length; i++) {
      godRayMats[i].uniforms.uTime.value = elapsedSec;
      godRayMeshes[i].position.z = actorZ - 24.0 + i * 4.6;
      // A curtain that hangs right on top of the actor is dimmed so the
      // close-combat silhouette stays readable inside the light.
      const lateral = Math.abs(godRayMeshes[i].position.x - actorX);
      godRayMats[i].uniforms.uFade.value = 0.30 + 0.70 * THREE.MathUtils.smoothstep(lateral, 2.5, 11.0);
    }

    // Scroll & smoothly wrap the Sunken Galleon Wreck and Stone Whale-Fluke Monument on FAR outer canyon flanks
    // so they frame the scene cinematically without ever overlapping the hero silhouette!
    const landmarkSpan = 96.0;
    let wreckZ = ((-23.5 - (reefScrollM * 0.52)) % landmarkSpan);
    if (wreckZ < -landmarkSpan * 0.58) wreckZ += landmarkSpan;
    if (wreckZ > landmarkSpan * 0.42) wreckZ -= landmarkSpan;
    sunkenWreck.position.set(-19.5, 0.15, actorZ + wreckZ);

    let whaleZ = ((-26.0 - (reefScrollM * 0.52)) % landmarkSpan);
    if (whaleZ < -landmarkSpan * 0.58) whaleZ += landmarkSpan;
    if (whaleZ > landmarkSpan * 0.42) whaleZ -= landmarkSpan;
    whaleMonument.position.set(18.8, 0.10, actorZ + whaleZ);

    // Update scrolling flanking volcanic basalt spires
    const spacing = 6.6;
    const span = REEF_SPIRE_PAIRS * spacing;
    let idx = 0;
    for (let p = 0; p < REEF_SPIRE_PAIRS; p++) {
      let z = p * spacing - (reefScrollM % spacing) - span * 0.48 + actorZ;
      if (z < actorZ - span * 0.5) z += span;
      for (const side of [-1, 1] as const) {
        const hash = Math.sin(p * 12.9898 + side * 4.1414) * 43758.5453;
        const frac = hash - Math.floor(hash);
        const xOff = side * (12.2 + frac * 7.8);
        const hScale = 0.68 + frac * 1.58;
        const wScale = 0.85 + (1 - frac) * 0.82;

        dummyPos.set(xOff, -0.25, z);
        dummyEuler.set((frac - 0.5) * 0.22, frac * Math.PI * 2, side * -0.14);
        dummyQuat.setFromEuler(dummyEuler);
        dummyScale.set(wScale, hScale, wScale);
        dummyMat.compose(dummyPos, dummyQuat, dummyScale);
        basaltSpires.setMatrixAt(idx, dummyMat);
        idx++;
      }
    }
    basaltSpires.instanceMatrix.needsUpdate = true;

    // Update pulsing coral & sea anemone garden clusters
    const anemoneSpan = 76.0;
    for (let i = 0; i < ANEMONE_COUNT; i++) {
      let az = anemoneZ[i] - (reefScrollM % anemoneSpan);
      if (az < -anemoneSpan * 0.5) az += anemoneSpan;
      if (az > anemoneSpan * 0.5) az -= anemoneSpan;
      const pulse = 1.0 + 0.12 * Math.sin(elapsedSec * 2.4 + anemonePhase[i]);
      const sway = Math.sin(elapsedSec * 1.9 + anemonePhase[i]) * 0.12;
      dummyPos.set(anemoneX[i], 0.05, actorZ + az);
      dummyEuler.set(sway, anemonePhase[i], sway * 0.8);
      dummyQuat.setFromEuler(dummyEuler);
      dummyScale.set(anemoneScale[i] * pulse, anemoneScale[i] * (2.0 - pulse), anemoneScale[i] * pulse);
      dummyMat.compose(dummyPos, dummyQuat, dummyScale);
      anemoneMesh.setMatrixAt(i, dummyMat);
    }
    anemoneMesh.instanceMatrix.needsUpdate = true;

    // Update lush swaying giant kelp forest
    const kelpSpan = 72.0;
    for (let i = 0; i < KELP_COUNT; i++) {
      let kz = kelpBaseZ[i] - (reefScrollM % kelpSpan);
      if (kz < -kelpSpan * 0.5) kz += kelpSpan;
      if (kz > kelpSpan * 0.5) kz -= kelpSpan;
      const swayZ = Math.sin(elapsedSec * 1.85 + kelpPhase[i]) * 0.24;
      const swayX =
        Math.cos(elapsedSec * 1.45 + kelpPhase[i]) * 0.16 -
        Math.min(0.32, Math.abs(scrollSpeedMps) * 0.015);
      dummyPos.set(kelpBaseX[i], 0.0, actorZ + kz);
      dummyEuler.set(swayX, kelpPhase[i], swayZ);
      dummyQuat.setFromEuler(dummyEuler);
      dummyScale.set(1.0, kelpScaleY[i], 1.0);
      dummyMat.compose(dummyPos, dummyQuat, dummyScale);
      kelpMesh.setMatrixAt(i, dummyMat);
    }
    kelpMesh.instanceMatrix.needsUpdate = true;

    // Update schooling reef fish (centered behind actor at z - 12 so schools frame depth and never clip camera lens!)
    for (let i = 0; i < FISH_COUNT; i++) {
      const ang = fishAngle[i] + elapsedSec * fishSpeed[i];
      const r = fishOrbitR[i];
      const fx = actorX + Math.cos(ang) * r;
      const fz = actorZ - 12.0 + Math.sin(ang) * (r * 0.72);
      const fy = fishHeight[i] + Math.sin(elapsedSec * 1.8 + i) * 0.55;
      const heading = ang + (fishSpeed[i] > 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
      dummyPos.set(fx, fy, fz);
      dummyEuler.set(0, -heading + Math.PI * 0.5, Math.sin(elapsedSec * 7.8 + i) * 0.18);
      dummyQuat.setFromEuler(dummyEuler);
      dummyScale.setScalar(fishScale[i]);
      dummyMat.compose(dummyPos, dummyQuat, dummyScale);
      fishMesh.setMatrixAt(i, dummyMat);
    }
    fishMesh.instanceMatrix.needsUpdate = true;

    // Update pulsing bioluminescent jellyfish drifters
    for (let i = 0; i < JELLY_COUNT; i++) {
      const jg = jellyGroups[i];
      const phase = elapsedSec * 1.65 + jellyPhase[i];
      const pulse = Math.sin(phase);
      const bobY = Math.sin(phase * 0.72) * 0.85;
      let jz = (jellyBaseZ[i] - (reefScrollM * 0.35)) % 56.0;
      if (jz < -28.0) jz += 56.0;
      if (jz > 28.0) jz -= 56.0;
      jg.position.set(
        jellyBaseX[i] + Math.sin(elapsedSec * 0.55 + i) * 0.65,
        jellyBaseY[i] + bobY,
        actorZ + jz
      );
      const baseS = 0.78 + (i % 3) * 0.22;
      jg.scale.set(baseS * (1.0 + pulse * 0.14), baseS * (1.0 - pulse * 0.16), baseS * (1.0 + pulse * 0.14));
      jg.rotation.z = Math.sin(phase * 0.5) * 0.12;
    }

    // Update gliding overhead manta ray silhouettes
    for (let i = 0; i < MANTA_COUNT; i++) {
      const ang = mantaAngle[i] + elapsedSec * (0.14 + (i % 2) * 0.05);
      const r = mantaRadius[i];
      const mm = mantaMeshes[i];
      mm.position.set(
        actorX + Math.cos(ang) * r,
        mantaHeight[i] + Math.sin(elapsedSec * 0.9 + i * 1.7) * 0.65,
        actorZ + Math.sin(ang) * r
      );
      mm.rotation.set(0.05, -ang, Math.sin(elapsedSec * 1.1 + i) * 0.14);
    }

    // Update rising cavitation bubbles & golden-green marine snow plankton
    for (let i = 0; i < BUBBLE_COUNT; i++) {
      const i3 = i * 3;
      let bx = bubblePos[i3];
      let by = bubblePos[i3 + 1] + bubbleSpeedY[i] * dt;
      let bz = bubblePos[i3 + 2] - scrollSpeedMps * 0.30 * dt;

      if (by > 19.5) {
        by = 0.12;
        bx = actorX + (nextRand() - 0.5) * 26.0;
        bz = actorZ + (nextRand() - 0.5) * 32.0;
        bubbleSpeedY[i] = i % 4 === 0 ? 0.32 + nextRand() * 0.55 : 1.05 + nextRand() * 2.25;
      }
      if (bz < actorZ - 19.0) bz += 38.0;
      if (bz > actorZ + 19.0) bz -= 38.0;

      bubblePos[i3] = bx;
      bubblePos[i3 + 1] = by;
      bubblePos[i3 + 2] = bz;

      const wobbleX = Math.sin(elapsedSec * 2.4 + bubblePhase[i]) * 0.22;
      const wobbleZ = Math.cos(elapsedSec * 2.1 + bubblePhase[i]) * 0.22;
      dummyPos.set(bx + wobbleX, by, bz + wobbleZ);
      const pulseScale = bubbleRadius[i] * (0.85 + 0.15 * Math.sin(elapsedSec * 5.0 + i));
      dummyScale.setScalar(pulseScale);
      dummyMat.compose(dummyPos, identityQuat, dummyScale);
      bubbleMesh.setMatrixAt(i, dummyMat);
    }
    bubbleMesh.instanceMatrix.needsUpdate = true;
  };

  return {
    root,
    setActive,
    isActive: () => activeState,
    getUnderwaterBackdropTexture: () => backdropTexture,
    triggerCavitationBurst,
    update,
    getAuditSnapshot: () => ({
      active: activeState,
      reefSpireCount: TOTAL_SPIRES,
      kelpCount: KELP_COUNT,
      anemoneCount: ANEMONE_COUNT,
      jellyfishCount: JELLY_COUNT,
      mantaSilhouetteCount: MANTA_COUNT,
      fishCount: FISH_COUNT,
      bubbleCount: BUBBLE_COUNT,
      godRayCount: GOD_RAY_COUNT,
      hasWaterSurface: true,
      wreckPresent: true,
      whaleMonumentPresent: true,
    }),
    dispose: () => {
      scene.remove(root);
      basaltSpires.dispose();
      anemoneMesh.dispose();
      kelpMesh.dispose();
      fishMesh.dispose();
      bubbleMesh.dispose();
      backdropTexture.dispose();
      for (const g of disposableGeos) g.dispose();
      for (const m of disposableMats) m.dispose();
    },
  };
}
