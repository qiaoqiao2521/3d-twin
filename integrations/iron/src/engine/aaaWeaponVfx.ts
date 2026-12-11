/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import {
  MUZZLE_FLASH_DEFAULT_DURATION_SEC,
  evaluateMuzzleFlashEnvelope,
} from './cybertronCombatEngine';

// ============================================================================
// CUSTOM GLSL SHADERS — AAA WEAPON, BEAM, SLASH & DETONATION SUITE
// ============================================================================

const GLSL_NOISE_CHUNK = /* glsl */ `
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  float vnoise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = hash21(i);
    float b = hash21(i + vec2(1.0, 0.0));
    float c = hash21(i + vec2(0.0, 1.0));
    float d = hash21(i + vec2(1.0, 1.0));
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
  }

  float fbm2(vec2 p) {
    float v = 0.0;
    v += 0.62 * vnoise(p);
    v += 0.38 * vnoise(p * 2.13 + vec2(3.7, 1.9));
    return v;
  }
`;

const HYPER_BEAM_CORE_VERT = /* glsl */ `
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

const HYPER_BEAM_CORE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uColorA;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  ${GLSL_NOISE_CHUNK}

  void main() {
    // View-aligned collimated core: brightest along centerline (dot -> 1), soft Fresnel feather at silhouette
    float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float centerHot = pow(clamp(ndv, 0.0, 1.0), 1.35);

    // Axial high-velocity plasma shock-pulses racing downrange along vUv.y
    float shockWave = 0.78 + 0.22 * sin(vUv.y * 34.0 - uTime * 42.0);
    float finePlasma = fbm2(vec2(vUv.x * 6.0, vUv.y * 12.0 - uTime * 18.0));

    float endFade = smoothstep(0.0, 0.05, vUv.y) * (1.0 - smoothstep(0.88, 1.0, vUv.y));

    vec3 whiteCore = vec3(0.96, 0.99, 1.0);
    vec3 col = mix(uColorA * 1.18, whiteCore * 1.42, smoothstep(0.28, 0.86, centerHot * shockWave));
    col += uColorA * finePlasma * 0.32;

    float alpha = clamp((0.35 + 0.65 * centerHot) * (0.72 + 0.28 * finePlasma) * endFade * uIntensity * 0.88, 0.0, 1.0);
    if (alpha < 0.008) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

const HYPER_BEAM_SHEATH_VERT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    // Subtle helical plasma ripple along beam sheath
    float ripple = sin(uv.y * 22.0 - uTime * 26.0 + uv.x * 6.28318) * 0.035;
    vec3 displaced = position + normal * ripple;
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const HYPER_BEAM_SHEATH_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  ${GLSL_NOISE_CHUNK}

  void main() {
    float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    // Fresnel rim sheath + turbulent scrolling FBM filaments
    float rim = pow(1.0 - clamp(ndv, 0.0, 1.0), 1.45);
    float body = pow(clamp(ndv, 0.0, 1.0), 0.75);

    vec2 flowUv = vec2(vUv.x * 5.0 + vUv.y * 1.8, vUv.y * 8.5 - uTime * 13.5);
    float n1 = fbm2(flowUv);
    float n2 = fbm2(vec2(vUv.x * 8.0 - vUv.y * 2.2, vUv.y * 14.0 - uTime * 21.0));
    float filaments = smoothstep(0.36, 0.86, n1 * 0.65 + n2 * 0.45);

    float endFade = smoothstep(0.0, 0.07, vUv.y) * (1.0 - smoothstep(0.84, 1.0, vUv.y));

    vec3 deepTint = uColorA * 0.55;
    vec3 col = mix(deepTint * 1.05, uColorA * 1.32, filaments);
    col = mix(col, uColorB * 1.28, smoothstep(0.72, 0.96, n2) * 0.38);

    float alpha = clamp((rim * 0.62 + body * (0.24 + filaments * 0.62)) * endFade * uIntensity * 0.78, 0.0, 1.0);
    if (alpha < 0.008) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

const HELIX_RIBBON_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HELIX_RIBBON_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying vec2 vUv;

  void main() {
    // vUv.x runs along the helical tube [0..1]
    float pulse = 0.55 + 0.45 * sin(vUv.x * 38.0 - uTime * 34.0);
    float endFade = smoothstep(0.0, 0.08, vUv.x) * (1.0 - smoothstep(0.85, 1.0, vUv.x));
    vec3 col = mix(uColorA * 1.35, uColorB * 2.15, pulse);
    float alpha = clamp(endFade * (0.58 + 0.42 * pulse) * uIntensity, 0.0, 1.0);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

const CHARGE_VORTEX_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uCharge;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    float pulse = sin(position.y * 18.0 + uTime * 32.0) * 0.04 * uCharge;
    vec3 pos = position * (1.0 + pulse);
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const CHARGE_VORTEX_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uCharge;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  ${GLSL_NOISE_CHUNK}

  void main() {
    float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float core = pow(clamp(ndv, 0.0, 1.0), 1.6);
    float fresnel = pow(1.0 - clamp(ndv, 0.0, 1.0), 2.1);

    // Imploding spiral plasma filaments sucked toward muzzle center
    vec2 swirlUv = vec2(vUv.x * 7.0 + uTime * 3.8, vUv.y * 7.0 + uTime * 6.5);
    float plasma = fbm2(swirlUv);

    vec3 outerArc = vec3(0.06, 0.72, 1.0);
    vec3 hotCore = vec3(0.88, 0.96, 1.0);
    vec3 amberSpark = vec3(1.0, 0.65, 0.18);

    vec3 col = mix(outerArc * 1.22, hotCore * 1.45, smoothstep(0.26, 0.86, core + uCharge * 0.22));
    col += amberSpark * smoothstep(0.66, 0.96, plasma) * uCharge * 0.65;

    float alpha = clamp((core * 0.74 + fresnel * 0.78 * plasma) * uCharge, 0.0, 0.88);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

const DETONATION_DOME_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying float vDisp;

  ${GLSL_NOISE_CHUNK}

  void main() {
    vUv = uv;
    float n = fbm2(uv * 6.5 + vec2(uTime * 3.2, -uTime * 4.6));
    vDisp = n;
    vec3 displaced = position + normal * (n - 0.35) * (0.28 + uProgress * 0.42);
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const DETONATION_DOME_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying float vDisp;

  ${GLSL_NOISE_CHUNK}

  void main() {
    // Dissolve / erode turbulent plasma dome as uProgress goes 0 -> 1
    float n = fbm2(vUv * 8.0 + vec2(0.0, -uTime * 5.2));
    float lifeMask = 1.0 - smoothstep(0.18, 0.98, uProgress);
    float erode = smoothstep(uProgress * 0.92, uProgress * 0.92 + 0.26, n * 0.75 + vDisp * 0.45);

    float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float rim = pow(1.0 - clamp(ndv, 0.0, 1.0), 1.65);

    vec3 brightAqua = vec3(0.52, 0.96, 1.0);
    vec3 cyanPlasma = vec3(0.06, 0.78, 1.0);
    vec3 cobaltRim = vec3(0.05, 0.28, 0.95);
    vec3 moltenEmber = vec3(1.0, 0.52, 0.10);

    // Preserve rich 3D FBM plasma cell contrast without clipping flat white under AdditiveBlending!
    float cellContrast = 0.55 + 0.75 * smoothstep(0.22, 0.82, n);
    vec3 col = mix(brightAqua * 1.38, cyanPlasma * 1.25, smoothstep(0.0, 0.36, uProgress)) * cellContrast;
    col = mix(col, cobaltRim * 1.35 + moltenEmber * (0.42 + rim * 1.35), smoothstep(0.28, 0.86, uProgress));

    float skirtFade = smoothstep(0.0, 0.14, vUv.y);
    float alpha = clamp(erode * lifeMask * (0.52 + rim * 0.48) * skirtFade, 0.0, 0.92);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

const CLEAVE_WAVE_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CLEAVE_WAVE_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uProgress;
  uniform vec3 uEdgeColor;
  uniform vec3 uCoreColor;
  varying vec2 vUv;

  ${GLSL_NOISE_CHUNK}

  void main() {
    // vUv.x = arc angle [-1..1 mapped 0..1], vUv.y = radial thickness [0 = inner trailing wake, 1 = razor leading edge]
    float arcTips = sin(clamp(vUv.x, 0.0, 1.0) * 3.14159265);
    float arcMask = pow(arcTips, 0.68);

    float flameNoise = fbm2(vec2(vUv.x * 9.0 - uTime * 8.0, vUv.y * 5.0 - uTime * 14.0));
    float leadingRazor = smoothstep(0.62, 0.98, vUv.y);
    float wakeBody = smoothstep(0.04 + uProgress * 0.42, 0.88, vUv.y + flameNoise * 0.28);

    vec3 whiteHot = vec3(1.0, 0.99, 0.92);
    vec3 col = mix(uEdgeColor * 1.55, uCoreColor * 1.95, smoothstep(0.20, 0.78, vUv.y));
    col = mix(col, whiteHot * 2.45, leadingRazor);

    float lifeFade = 1.0 - smoothstep(0.38, 1.0, uProgress);
    float alpha = clamp(arcMask * wakeBody * lifeFade * 0.98, 0.0, 1.0);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

// ============================================================================
// PROCEDURAL GEOMETRY BUILDERS (ZERO BoxGeometry!)
// ============================================================================

class BeamHelixCurve extends THREE.Curve<THREE.Vector3> {
  private readonly radiusStart: number;
  private readonly radiusEnd: number;
  private readonly length: number;
  private readonly turns: number;
  private readonly phaseOffset: number;

  constructor(
    radiusStart: number,
    radiusEnd: number,
    length: number,
    turns: number,
    phaseOffset: number
  ) {
    super();
    this.radiusStart = radiusStart;
    this.radiusEnd = radiusEnd;
    this.length = length;
    this.turns = turns;
    this.phaseOffset = phaseOffset;
  }

  override getPoint(t: number, optionalTarget = new THREE.Vector3()): THREE.Vector3 {
    const r = this.radiusStart + (this.radiusEnd - this.radiusStart) * t;
    const ang = t * Math.PI * 2 * this.turns + this.phaseOffset;
    return optionalTarget.set(Math.cos(ang) * r, Math.sin(ang) * r, t * this.length);
  }
}

/**
 * Builds a volumetric 3D crescent plasma slash wave geometry in the XY/XZ forward plane (+Z = forward travel).
 * uv.x in [0, 1] along the crescent span; uv.y in [0, 1] from inner wake to outer razor cutting edge.
 */
function createCrescentSlashGeometry(
  arcSpanRad = Math.PI * 0.82,
  innerRadius = 1.05,
  outerRadius = 2.05,
  arcSegments = 32
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  // 3 radial rings: 0 = inner wake (thin), 1 = mid plasma ridge (thickened Y), 2 = outer razor edge (sharp)
  const rings = 3;
  for (let i = 0; i <= arcSegments; i++) {
    const u = i / arcSegments; // 0..1
    const theta = (u - 0.5) * arcSpanRad;
    const tipTaper = Math.sin(u * Math.PI);

    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    const rInner = innerRadius + (outerRadius - innerRadius) * (1 - tipTaper) * 0.45;
    const rMid = rInner + (outerRadius - rInner) * 0.64;
    const rOuter = rInner + (outerRadius - rInner) * (0.72 + 0.28 * tipTaper);

    // Ring 0: inner trailing wake
    positions.push(sinT * rInner, 0, cosT * rInner - innerRadius);
    uvs.push(u, 0.0);

    // Ring 1: mid plasma spine (3D volumetric thickness!)
    positions.push(sinT * rMid, 0.055 * tipTaper, cosT * rMid - innerRadius);
    uvs.push(u, 0.62);

    // Ring 2: outer razor cutting edge
    positions.push(sinT * rOuter, 0, cosT * rOuter - innerRadius);
    uvs.push(u, 1.0);

    if (i < arcSegments) {
      const base = i * rings;
      const next = (i + 1) * rings;
      indices.push(base, base + 1, next, base + 1, next + 1, next);
      indices.push(base + 1, base + 2, next + 1, base + 2, next + 2, next + 1);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createScorchedCraterTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const cx = 128;
    const cy = 128;

    const g = ctx.createRadialGradient(cx, cy, 3, cx, cy, 118);
    g.addColorStop(0.0, 'rgba(240, 253, 255, 0.95)');
    g.addColorStop(0.2, 'rgba(34, 211, 238, 0.78)');
    g.addColorStop(0.48, 'rgba(249, 115, 22, 0.42)');
    g.addColorStop(0.78, 'rgba(14, 116, 144, 0.16)');
    g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);

    let seed = 424242;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    ctx.lineCap = 'round';
    for (let i = 0; i < 16; i++) {
      let ang = (i / 16) * Math.PI * 2 + (rand() - 0.5) * 0.2;
      let px = cx + Math.cos(ang) * 8;
      let py = cy + Math.sin(ang) * 8;
      for (let s = 1; s <= 5; s++) {
        ang += (rand() - 0.5) * 0.35;
        const rad = 12 + s * (16 + rand() * 5);
        const nx = cx + Math.cos(ang) * rad;
        const ny = cy + Math.sin(ang) * rad;
        const fade = 1 - s / 6;
        ctx.strokeStyle =
          i % 2 === 0
            ? `rgba(125, 249, 255, ${(0.85 * fade).toFixed(2)})`
            : `rgba(255, 168, 52, ${(0.75 * fade).toFixed(2)})`;
        ctx.lineWidth = 3.0 * fade + 0.7;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        px = nx;
        py = ny;
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

// ============================================================================
// SHARED AAA WEAPON & ENERGY VFX ENGINE
// ============================================================================

const RAIL_SLUG_POOL = 6;
const DETONATION_POOL = 4;
const CLEAVE_WAVE_POOL = 4;
const RICOCHET_SPARK_COUNT = 220;
const HYPER_BEAM_LENGTH = 10.6;

/**
 * Muzzle presentation budget.
 * - `full`    keeps the whole generic starburst (rail slug, legacy cannon).
 * - `focused` keeps only the forward lance plus a dim core, so a charged
 *   character shot reads as "tell -> travel -> contact" instead of a white blob.
 */
export type MuzzleFlashStyle = 'full' | 'focused';

export interface AaaWeaponVfxRig {
  /** Updates muzzle electromagnetic implosion vortex during heavy cannon windup */
  setChargeState: (
    active: boolean,
    charge01: number,
    muzzleWorld: THREE.Vector3,
    yawRad?: number,
    focused?: boolean
  ) => void;
  /** Fires a high-velocity helical ion rail-slug along exact 3D pitch/yaw trajectory (ground hit or sky flak airburst) */
  fireIonRailSlug: (
    muzzleWorld: THREE.Vector3,
    aimDirWorld?: THREE.Vector3,
    travelDist?: number,
    isAirburst?: boolean,
    characterCenterWorld?: THREE.Vector3
  ) => void;
  flashIonMuzzle: (origin: THREE.Vector3, axis: THREE.Vector3, style?: MuzzleFlashStyle) => void;
  /** Triggers an immediate multi-stage plasma detonation dome (or 3D sky flak sphere when worldY > 0.35) */
  triggerPlasmaDetonationAt: (worldX: number, worldY: number, worldZ: number, scaleMult?: number) => void;
  /** Injects real 3D concave crater bowl + buckled asphalt rim + molten magma cracks into subdivided highway PBR material */
  attachRoadCraterMaterial: (mat: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial) => void;
  /** Punches a real 3D concave depression + 18 tilted shattered asphalt slabs into the highway at (worldX, worldZ) */
  trigger3DCraterImpact: (
    worldX: number,
    worldZ: number,
    depthMeters?: number,
    radiusMeters?: number,
    holdSec?: number
  ) => void;
  /** Immediately resets any active 3D highway crater deformation */
  clear3DCrater: () => void;
  /** Immediately clears all active transient slugs, detonation domes, cleave waves, and sparks */
  clearAllTransientVfx: () => void;
  /** Drives the vertical supersonic plasma re-entry shock-cone during Orbital Sky-Fall Ground-Slam */
  setSkyFallMeteorState: (
    active: boolean,
    intensity01: number,
    heroWorldPos: THREE.Vector3
  ) => void;
  /** Renders a live 3D holographic cyan laser sight + tactical target reticle when aiming Heavy Ion Cannon */
  setCannonAimPreview: (
    visible: boolean,
    muzzleWorld: THREE.Vector3,
    targetWorld: THREE.Vector3,
    isAirburst: boolean
  ) => void;
  /** Spawns a 3D custom-GLSL molten plasma crescent cleave wave for Combo Hit 1, 2, or 3 */
  spawnMeleeCleaveWave: (
    comboStep: 1 | 2 | 3,
    originWorld: THREE.Vector3,
    yawRad?: number,
    edgeHex?: string,
    coreHex?: string
  ) => void;
  /** Drives the 5-layer Fresnel + FBM + Dual-Helix Hyper-Plasma Obliterator Beam + ground impact dome */
  setHyperBeamState: (
    active: boolean,
    intensity01: number,
    originWorld: THREE.Vector3,
    yawRad?: number,
    pitchRad?: number,
    primaryHex?: string,
    secondaryHex?: string,
    maxRange?: number,
    terminalBloom?: boolean
  ) => void;
  /** Advances all shaders, slugs, explosion domes, 3D crater recovery, and ricochet sparks */
  update: (realDt: number, elapsedSec: number, camera: THREE.Camera) => void;
  /** Audit snapshot for automated tests & Playwright inspection */
  getAuditSnapshot: () => {
    chargeActive: boolean;
    chargeLevel: number;
    activeRailSlugs: number;
    activeDetonations: number;
    activeCleaveWaves: number;
    hyperBeamActive: boolean;
    craterDepthMeters: number;
    craterRadiusMeters: number;
    aimPreviewVisible: boolean;
    totalShotsFired: number;
    totalWavesSpawned: number;
    muzzleFlashLight: {
      active: boolean;
      intensity: number;
      bounceIntensity: number;
      colorHex: string;
      flashCount: number;
      worldPos: [number, number, number];
    };
  };
  dispose: () => void;
}

export function createAaaWeaponVfxRig(opts: {
  scene: THREE.Scene;
  isSoftwareGl: boolean;
  maxAnisotropy?: number;
}): AaaWeaponVfxRig {
  const { scene, isSoftwareGl, maxAnisotropy = 4 } = opts;
  const root = new THREE.Group();
  root.name = 'AaaWeaponVfxRoot';
  scene.add(root);

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableTexs: THREE.Texture[] = [];

  // --------------------------------------------------------------------------
  // 1. MUZZLE CHARGE IMPLOSION VORTEX + 3 COUNTER-ROTATING ELECTRIC ARC TORI
  // --------------------------------------------------------------------------
  const chargeGroup = new THREE.Group();
  chargeGroup.visible = false;
  root.add(chargeGroup);

  const chargeSphereGeo = new THREE.SphereGeometry(0.28, 20, 16);
  disposableGeos.push(chargeSphereGeo);
  const chargeVortexMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uCharge: { value: 0 },
    },
    vertexShader: CHARGE_VORTEX_VERT,
    fragmentShader: CHARGE_VORTEX_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(chargeVortexMat);
  const chargeCoreMesh = new THREE.Mesh(chargeSphereGeo, chargeVortexMat);
  chargeGroup.add(chargeCoreMesh);

  const chargeArcRings: THREE.Mesh[] = [];
  const arcRingGeo = new THREE.TorusGeometry(0.42, 0.018, 8, 32);
  disposableGeos.push(arcRingGeo);
  const arcRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#48f2ff').multiplyScalar(1.9),
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  disposableMats.push(arcRingMat);
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(arcRingGeo, arcRingMat);
    chargeGroup.add(ring);
    chargeArcRings.push(ring);
  }

  const hexIrisGeo = new THREE.RingGeometry(0.32, 0.48, 6);
  disposableGeos.push(hexIrisGeo);
  const hexIrisMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffaa33').multiplyScalar(1.5),
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(hexIrisMat);
  const hexIrisMesh = new THREE.Mesh(hexIrisGeo, hexIrisMat);
  hexIrisMesh.position.z = 0.08;
  chargeGroup.add(hexIrisMesh);

  // Dynamic Muzzle Flash Light Source + Character Armor Bounce Fill Light + 3D Starburst Flare
  const muzzleLight = new THREE.PointLight('#22e6ff', 0, 16.5, 1.45);
  root.add(muzzleLight);

  const characterBounceLight = new THREE.PointLight('#9ef4ff', 0, 12.5, 1.4);
  root.add(characterBounceLight);

  const muzzleFlashGroup = new THREE.Group();
  muzzleFlashGroup.visible = false;
  root.add(muzzleFlashGroup);

  const muzzleFlareCoreGeo = new THREE.OctahedronGeometry(0.38, 1);
  const muzzleFlareSpikeGeo = new THREE.ConeGeometry(0.14, 1.45, 6);
  const muzzleFlareRingGeo = new THREE.TorusGeometry(0.48, 0.048, 8, 20);
  disposableGeos.push(muzzleFlareCoreGeo, muzzleFlareSpikeGeo, muzzleFlareRingGeo);

  const muzzleFlareCoreMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#e6fbff').multiplyScalar(1.9),
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const muzzleFlareSpikeMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#24e6ff').multiplyScalar(1.7),
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const muzzleFlareRingMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffb84d').multiplyScalar(1.55),
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(muzzleFlareCoreMat, muzzleFlareSpikeMat, muzzleFlareRingMat);

  const muzzleFlareCore = new THREE.Mesh(muzzleFlareCoreGeo, muzzleFlareCoreMat);
  const muzzleFlareRing = new THREE.Mesh(muzzleFlareRingGeo, muzzleFlareRingMat);
  muzzleFlashGroup.add(muzzleFlareCore, muzzleFlareRing);

  // The four radial spikes are the generic starburst. A focused shot keeps
  // only the forward lance, so the muzzle reads as a direction, not a flash.
  const muzzleRadialSpikePivots: THREE.Group[] = [];
  for (let s = 0; s < 4; s++) {
    const spikeA = new THREE.Mesh(muzzleFlareSpikeGeo, muzzleFlareSpikeMat);
    spikeA.position.y = 0.52;
    const pivot = new THREE.Group();
    pivot.rotation.z = (s * Math.PI) / 2 + Math.PI * 0.25;
    pivot.add(spikeA);
    muzzleFlashGroup.add(pivot);
    muzzleRadialSpikePivots.push(pivot);
  }
  const muzzleForwardSpike = new THREE.Mesh(muzzleFlareSpikeGeo, muzzleFlareSpikeMat);
  muzzleForwardSpike.rotation.x = Math.PI * 0.5;
  muzzleForwardSpike.position.z = 0.62;
  muzzleForwardSpike.scale.set(1.25, 1.4, 1.25);
  muzzleFlashGroup.add(muzzleForwardSpike);

  let muzzleFlashAgeSec = -1;
  let muzzleGain = 1;
  const muzzleFlashDurationSec = MUZZLE_FLASH_DEFAULT_DURATION_SEC;
  let muzzleFlashCount = 0;
  let lastMuzzleFlashColorHex = '#22e6ff';
  const muzzleFlashAnchorPos = new THREE.Vector3();
  const muzzleBounceAnchorPos = new THREE.Vector3();

  // --------------------------------------------------------------------------
  // 2. HELICAL HEAVY ION RAIL-SLUG POOL (6 Pooled Multi-Layer Projectiles)
  // --------------------------------------------------------------------------
  const slugCoreGeo = new THREE.CylinderGeometry(0.085, 0.14, 1.95, 14, 1, true);
  slugCoreGeo.rotateX(Math.PI * 0.5);
  disposableGeos.push(slugCoreGeo);

  const slugWakeGeo = new THREE.ConeGeometry(0.36, 2.85, 18, 1, true);
  slugWakeGeo.rotateX(-Math.PI * 0.5);
  slugWakeGeo.translate(0, 0, -0.85);
  disposableGeos.push(slugWakeGeo);

  const slugHelixGeo = new THREE.TubeGeometry(
    new BeamHelixCurve(0.16, 0.28, 2.35, 2.5, 0),
    36,
    0.026,
    6,
    false
  );
  slugHelixGeo.translate(0, 0, -1.45);
  disposableGeos.push(slugHelixGeo);

  const slugCoreMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 1.0 },
    },
    vertexShader: HYPER_BEAM_CORE_VERT,
    fragmentShader: HYPER_BEAM_CORE_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(slugCoreMat);

  const slugWakeMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0.95 },
    },
    vertexShader: HYPER_BEAM_SHEATH_VERT,
    fragmentShader: HYPER_BEAM_SHEATH_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(slugWakeMat);

  const slugHelixMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#aefbff').multiplyScalar(1.9),
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  disposableMats.push(slugHelixMat);

  interface RailSlugSlot {
    group: THREE.Group;
    helixMesh: THREE.Mesh;
    active: boolean;
    traveled: number;
    maxDist: number;
    isAirburst: boolean;
    vel: THREE.Vector3;
  }

  const railSlugs: RailSlugSlot[] = [];
  for (let i = 0; i < RAIL_SLUG_POOL; i++) {
    const grp = new THREE.Group();
    grp.visible = false;
    grp.add(new THREE.Mesh(slugCoreGeo, slugCoreMat));
    grp.add(new THREE.Mesh(slugWakeGeo, slugWakeMat));
    const hMesh = new THREE.Mesh(slugHelixGeo, slugHelixMat);
    grp.add(hMesh);
    root.add(grp);
    railSlugs.push({
      group: grp,
      helixMesh: hMesh,
      active: false,
      traveled: 0,
      maxDist: 11.5,
      isAirburst: false,
      vel: new THREE.Vector3(0, -0.18, 1),
    });
  }
  let slugCursor = 0;

  // --------------------------------------------------------------------------
  // 3. MULTI-STAGE TURBULENT PLASMA DETONATION DOMES + SKY FLAK SPHERES
  // --------------------------------------------------------------------------
  const domeGeo = new THREE.SphereGeometry(1.0, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.92);
  disposableGeos.push(domeGeo);

  const shockTorusGeo = new THREE.TorusGeometry(1.0, 0.048, 10, 44);
  shockTorusGeo.rotateX(Math.PI * 0.5);
  disposableGeos.push(shockTorusGeo);

  const craterTex = createScorchedCraterTexture(maxAnisotropy);
  disposableTexs.push(craterTex);
  const craterGeo = new THREE.CircleGeometry(2.45, 36);
  craterGeo.rotateX(-Math.PI * 0.5);
  disposableGeos.push(craterGeo);

  interface DetonationSlot {
    group: THREE.Group;
    domeMesh: THREE.Mesh;
    domeMat: THREE.ShaderMaterial;
    outerShock: THREE.Mesh;
    outerShockMat: THREE.MeshBasicMaterial;
    innerShock: THREE.Mesh;
    innerShockMat: THREE.MeshBasicMaterial;
    craterMesh: THREE.Mesh;
    craterMat: THREE.MeshBasicMaterial;
    active: boolean;
    age: number;
    duration: number;
    scaleMult: number;
  }

  const detonations: DetonationSlot[] = [];
  for (let i = 0; i < DETONATION_POOL; i++) {
    const grp = new THREE.Group();
    grp.visible = false;

    const dMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
      },
      vertexShader: DETONATION_DOME_VERT,
      fragmentShader: DETONATION_DOME_FRAG,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    disposableMats.push(dMat);
    const dMesh = new THREE.Mesh(domeGeo, dMat);
    grp.add(dMesh);

    const oMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#60f5ff').multiplyScalar(1.9),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    disposableMats.push(oMat);
    const oMesh = new THREE.Mesh(shockTorusGeo, oMat);
    oMesh.position.y = 0.05;
    grp.add(oMesh);

    const iMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffaa38').multiplyScalar(1.7),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    disposableMats.push(iMat);
    const iMesh = new THREE.Mesh(shockTorusGeo, iMat);
    iMesh.position.y = 0.08;
    grp.add(iMesh);

    const cMat = new THREE.MeshBasicMaterial({
      map: craterTex,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    disposableMats.push(cMat);
    const cMesh = new THREE.Mesh(craterGeo, cMat);
    cMesh.position.y = 0.026;
    grp.add(cMesh);

    root.add(grp);
    detonations.push({
      group: grp,
      domeMesh: dMesh,
      domeMat: dMat,
      outerShock: oMesh,
      outerShockMat: oMat,
      innerShock: iMesh,
      innerShockMat: iMat,
      craterMesh: cMesh,
      craterMat: cMat,
      active: false,
      age: 0,
      duration: 0.92,
      scaleMult: 1.0,
    });
  }
  let detonationCursor = 0;

  const detonationLight = new THREE.PointLight('#38f2ff', 0, 16.0, 1.5);
  root.add(detonationLight);

  // --------------------------------------------------------------------------
  // 4. AAA 3-HIT MOLTEN CRESCENT CLEAVE WAVES (Custom GLSL Curved Arc Mesh)
  // --------------------------------------------------------------------------
  const cleaveGeo = createCrescentSlashGeometry(Math.PI * 0.94, 1.45, 3.05, 36);
  disposableGeos.push(cleaveGeo);

  interface CleaveWaveSlot {
    mesh: THREE.Mesh;
    mat: THREE.ShaderMaterial;
    active: boolean;
    age: number;
    duration: number;
    vel: THREE.Vector3;
  }

  const cleaveWaves: CleaveWaveSlot[] = [];
  for (let i = 0; i < CLEAVE_WAVE_POOL; i++) {
    const cMat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uProgress: { value: 0 },
        uEdgeColor: { value: new THREE.Color('#ff3b08') },
        uCoreColor: { value: new THREE.Color('#ffb020') },
      },
      vertexShader: CLEAVE_WAVE_VERT,
      fragmentShader: CLEAVE_WAVE_FRAG,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    disposableMats.push(cMat);
    const mesh = new THREE.Mesh(cleaveGeo, cMat);
    mesh.visible = false;
    mesh.frustumCulled = false;
    root.add(mesh);
    cleaveWaves.push({
      mesh,
      mat: cMat,
      active: false,
      age: 0,
      duration: 0.44,
      vel: new THREE.Vector3(0, 0, 22),
    });
  }
  let cleaveCursor = 0;

  // --------------------------------------------------------------------------
  // 5. AAA 5-LAYER HYPER-PLASMA OBLITERATOR BEAM + DUAL HELIX + IMPACT DOME
  // --------------------------------------------------------------------------
  const hyperBeamGroup = new THREE.Group();
  hyperBeamGroup.visible = false;
  root.add(hyperBeamGroup);

  const hbCoreGeo = new THREE.CylinderGeometry(0.18, 0.30, HYPER_BEAM_LENGTH, 20, 1, true);
  hbCoreGeo.rotateX(Math.PI * 0.5);
  hbCoreGeo.translate(0, 0, HYPER_BEAM_LENGTH * 0.5);
  disposableGeos.push(hbCoreGeo);

  const hbCoreMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uColorA: { value: new THREE.Color('#14e5ff') },
    },
    vertexShader: HYPER_BEAM_CORE_VERT,
    fragmentShader: HYPER_BEAM_CORE_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(hbCoreMat);
  const hbCoreMesh = new THREE.Mesh(hbCoreGeo, hbCoreMat);
  hbCoreMesh.frustumCulled = false;
  hyperBeamGroup.add(hbCoreMesh);

  const hbSheathGeo = new THREE.CylinderGeometry(0.42, 0.82, HYPER_BEAM_LENGTH, 24, 1, true);
  hbSheathGeo.rotateX(Math.PI * 0.5);
  hbSheathGeo.translate(0, 0, HYPER_BEAM_LENGTH * 0.5);
  disposableGeos.push(hbSheathGeo);

  const hbSheathMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uColorA: { value: new THREE.Color('#1feaff') },
      uColorB: { value: new THREE.Color('#ffad38') },
    },
    vertexShader: HYPER_BEAM_SHEATH_VERT,
    fragmentShader: HYPER_BEAM_SHEATH_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(hbSheathMat);
  const hbSheathMesh = new THREE.Mesh(hbSheathGeo, hbSheathMat);
  hbSheathMesh.frustumCulled = false;
  hyperBeamGroup.add(hbSheathMesh);

  // A dark back-face shell behind the additive beam. Additive light cannot
  // out-shine a sunlit cloud sea, so the beam keeps a readable silhouette
  // (and its leading end keeps a readable edge) against bright skies.
  const hbOutlineGeo = new THREE.CylinderGeometry(0.54, 1.02, HYPER_BEAM_LENGTH, 24, 1, true);
  hbOutlineGeo.rotateX(Math.PI * 0.5);
  hbOutlineGeo.translate(0, 0, HYPER_BEAM_LENGTH * 0.5);
  disposableGeos.push(hbOutlineGeo);
  const hbOutlineMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#06202c'),
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    side: THREE.BackSide,
  });
  disposableMats.push(hbOutlineMat);
  const hbOutlineMesh = new THREE.Mesh(hbOutlineGeo, hbOutlineMat);
  hbOutlineMesh.frustumCulled = false;
  hbOutlineMesh.renderOrder = -1;
  hyperBeamGroup.add(hbOutlineMesh);

  const helixGeoA = new THREE.TubeGeometry(
    new BeamHelixCurve(0.34, 0.78, HYPER_BEAM_LENGTH * 0.97, 5.5, 0),
    88,
    0.056,
    8,
    false
  );
  disposableGeos.push(helixGeoA);
  const helixMatA = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uColorA: { value: new THREE.Color('#00d8ff') },
      uColorB: { value: new THREE.Color('#e6ffff') },
    },
    vertexShader: HELIX_RIBBON_VERT,
    fragmentShader: HELIX_RIBBON_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(helixMatA);
  const helixMeshA = new THREE.Mesh(helixGeoA, helixMatA);
  helixMeshA.frustumCulled = false;
  hyperBeamGroup.add(helixMeshA);

  const helixGeoB = new THREE.TubeGeometry(
    new BeamHelixCurve(0.38, 0.86, HYPER_BEAM_LENGTH * 0.97, 5.5, Math.PI),
    88,
    0.048,
    8,
    false
  );
  disposableGeos.push(helixGeoB);
  const helixMatB = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uColorA: { value: new THREE.Color('#ff881a') },
      uColorB: { value: new THREE.Color('#fff5cc') },
    },
    vertexShader: HELIX_RIBBON_VERT,
    fragmentShader: HELIX_RIBBON_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(helixMatB);
  const helixMeshB = new THREE.Mesh(helixGeoB, helixMatB);
  helixMeshB.frustumCulled = false;
  hyperBeamGroup.add(helixMeshB);

  const hbApertureRing = new THREE.Mesh(arcRingGeo, arcRingMat);
  hbApertureRing.scale.setScalar(1.85);
  hbApertureRing.frustumCulled = false;
  hyperBeamGroup.add(hbApertureRing);

  // Downrange terminal scorching dome where the Hyper-Beam meets the asphalt!
  const hbImpactGroup = new THREE.Group();
  hbImpactGroup.visible = false;
  root.add(hbImpactGroup);

  const hbImpactDomeMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uProgress: { value: 0.22 },
    },
    vertexShader: DETONATION_DOME_VERT,
    fragmentShader: DETONATION_DOME_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(hbImpactDomeMat);
  const hbImpactDome = new THREE.Mesh(domeGeo, hbImpactDomeMat);
  hbImpactGroup.add(hbImpactDome);

  const hbImpactRing = new THREE.Mesh(shockTorusGeo, arcRingMat);
  hbImpactRing.position.y = 0.05;
  hbImpactGroup.add(hbImpactRing);

  // The terminal dome is the beam's front end. Backed by a dark shell it
  // stays legible when it lands on a bright cloud deck.
  const hbImpactOutlineGeo = new THREE.SphereGeometry(1.0, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.92);
  disposableGeos.push(hbImpactOutlineGeo);
  const hbImpactOutlineMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#08222e'),
    transparent: true,
    opacity: 0.40,
    depthWrite: false,
    side: THREE.BackSide,
  });
  disposableMats.push(hbImpactOutlineMat);
  const hbImpactOutline = new THREE.Mesh(hbImpactOutlineGeo, hbImpactOutlineMat);
  hbImpactGroup.add(hbImpactOutline);

  // --------------------------------------------------------------------------
  // 6. POOLED VELOCITY-STRETCHED PLASMA RICOCHET SPARKS (Zero-GC InstancedMesh)
  // --------------------------------------------------------------------------
  const sparkGeo = new THREE.OctahedronGeometry(0.018, 0);
  disposableGeos.push(sparkGeo);
  const sparkMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#98f8ff').multiplyScalar(2.2),
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  disposableMats.push(sparkMat);
  const sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, RICOCHET_SPARK_COUNT);
  sparkMesh.frustumCulled = false;
  root.add(sparkMesh);

  const sparkPos = new Float32Array(RICOCHET_SPARK_COUNT * 3);
  const sparkVel = new Float32Array(RICOCHET_SPARK_COUNT * 3);
  const sparkLife = new Float32Array(RICOCHET_SPARK_COUNT);
  const zeroMat = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < RICOCHET_SPARK_COUNT; i++) {
    sparkMesh.setMatrixAt(i, zeroMat);
  }
  sparkMesh.instanceMatrix.needsUpdate = true;
  let sparkCursor = 0;

  let rng = 0x3a99c0de;
  const rand = () => {
    rng ^= rng << 13;
    rng ^= rng >>> 17;
    rng ^= rng << 5;
    return (rng >>> 0) / 4294967296;
  };

  const emitPlasmaSparks = (ox: number, oy: number, oz: number, count: number, speedScale = 1.0) => {
    const n = Math.min(RICOCHET_SPARK_COUNT, count);
    for (let k = 0; k < n; k++) {
      const idx = sparkCursor;
      sparkCursor = (sparkCursor + 1) % RICOCHET_SPARK_COUNT;
      const i3 = idx * 3;
      const ang = rand() * Math.PI * 2;
      const spd = (3.8 + rand() * 9.5) * speedScale;
      sparkPos[i3] = ox + (rand() - 0.5) * 0.35;
      sparkPos[i3 + 1] = Math.max(0.04, oy + (rand() - 0.5) * 0.25);
      sparkPos[i3 + 2] = oz + (rand() - 0.5) * 0.35;
      sparkVel[i3] = Math.cos(ang) * spd;
      sparkVel[i3 + 1] = (2.4 + rand() * 5.8) * speedScale;
      sparkVel[i3 + 2] = Math.sin(ang) * spd;
      sparkLife[idx] = 0.34 + rand() * 0.48;
    }
  };

  // Pre-allocated scratch math helpers (Zero GC in tick!)
  const dummyMat = new THREE.Matrix4();
  const dummyPos = new THREE.Vector3();
  const dummyQuat = new THREE.Quaternion();
  const dummyScale = new THREE.Vector3();
  const upVec = new THREE.Vector3(0, 1, 0);
  const velDir = new THREE.Vector3();
  const forwardDefault = new THREE.Vector3(0, -0.22, 1).normalize();
  const lookTargetScratch = new THREE.Vector3();
  const beamSparkAccum = { t: 0 };

  // --------------------------------------------------------------------------
  // 7. REAL 3D SUNKEN CRATER DEFORMATION + 18 SHATTERED ASPHALT RIM SLABS
  //    + SKY-FALL METEOR SHOCK-CONE + HOLOGRAPHIC CANNON AIM LASER/RETICLE
  // --------------------------------------------------------------------------
  const sharedCraterStateUniform = { value: new THREE.Vector4(0, 0, 0, 3.35) }; // (centerX, depthMeters, centerZ, radiusMeters)
  const sharedCraterGlowUniform = { value: 0.0 };
  let craterPeakDepth = 0;
  let craterRadius = 3.35;
  let craterHoldTimer = 0;
  let craterFadeDuration = 2.6;
  let craterCenterX = 0;
  let craterCenterZ = 0;

  const CRATER_RIM_SLAB_COUNT = 18;
  const slabShape = new THREE.Shape();
  slabShape.moveTo(-0.44, -0.26);
  slabShape.lineTo(0.38, -0.32);
  slabShape.lineTo(0.52, 0.06);
  slabShape.lineTo(0.24, 0.36);
  slabShape.lineTo(-0.34, 0.30);
  slabShape.lineTo(-0.52, -0.02);
  slabShape.closePath();
  const craterSlabGeo = new THREE.ExtrudeGeometry(slabShape, {
    depth: 0.19,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  craterSlabGeo.rotateX(-Math.PI * 0.5);
  disposableGeos.push(craterSlabGeo);

  const craterSlabMat = new THREE.MeshStandardMaterial({
    color: '#181e29',
    roughness: 0.78,
    metalness: 0.16,
    emissive: new THREE.Color('#ff540c'),
    emissiveIntensity: 0.38,
  });
  disposableMats.push(craterSlabMat);

  const craterSlabMesh = new THREE.InstancedMesh(
    craterSlabGeo,
    craterSlabMat,
    CRATER_RIM_SLAB_COUNT
  );
  craterSlabMesh.visible = false;
  craterSlabMesh.frustumCulled = false;
  root.add(craterSlabMesh);

  const updateCraterRimSlabs = (depthNow: number, glow01: number) => {
    if (depthNow <= 0.015) {
      craterSlabMesh.visible = false;
      return;
    }
    craterSlabMesh.visible = true;
    craterSlabMat.emissiveIntensity = 0.18 + glow01 * 0.75;
    const liftRatio = Math.min(1.2, depthNow / 0.75);
    for (let i = 0; i < CRATER_RIM_SLAB_COUNT; i++) {
      const ang = (i / CRATER_RIM_SLAB_COUNT) * Math.PI * 2 + (i % 3) * 0.08;
      const r = craterRadius * (0.88 + (i % 4) * 0.055);
      const sx = craterCenterX + Math.cos(ang) * r;
      const sz = craterCenterZ + Math.sin(ang) * r;
      const tiltOut = (0.42 + (i % 3) * 0.14) * Math.min(1.0, liftRatio);
      dummyPos.set(sx, Math.max(-0.08, 0.16 * liftRatio - 0.03), sz);
      dummyQuat.setFromEuler(
        scratchSlabEuler.set(-tiltOut, -ang + Math.PI * 0.5, (i % 2 === 0 ? 1 : -1) * 0.14, 'YXZ')
      );
      const sc = (0.72 + (i % 3) * 0.22) * (craterRadius / 3.35);
      dummyScale.set(sc * 1.15, Math.max(0.45, liftRatio), sc * 0.92);
      dummyMat.compose(dummyPos, dummyQuat, dummyScale);
      craterSlabMesh.setMatrixAt(i, dummyMat);
    }
    craterSlabMesh.instanceMatrix.needsUpdate = true;
  };
  const scratchSlabEuler = new THREE.Euler();

  const attachRoadCraterMaterial = (
    mat: THREE.MeshStandardMaterial | THREE.MeshPhysicalMaterial
  ) => {
    const prevKey = mat.customProgramCacheKey ? mat.customProgramCacheKey() : mat.uuid;
    mat.customProgramCacheKey = () => `road-3d-crater-v1-${prevKey}`;
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uCraterState = sharedCraterStateUniform;
      shader.uniforms.uCraterGlow = sharedCraterGlowUniform;

      shader.vertexShader =
        `
        uniform vec4 uCraterState;
        varying float vCraterBowl;
        varying float vCraterR;
        varying float vCraterAng;
        ` +
        shader.vertexShader
          .replace(
            '#include <beginnormal_vertex>',
            `
            #include <beginnormal_vertex>
            if (uCraterState.y > 0.002) {
              vec4 crWNorm = modelMatrix * vec4(position, 1.0);
              vec2 crDeltaXZ = crWNorm.xz - uCraterState.xz;
              float crDistN = length(crDeltaXZ);
              float crRN = crDistN / max(0.35, uCraterState.w);
              if (crRN < 1.25 && crDistN > 0.02) {
                float crSlope = clamp(1.0 - crRN, -0.25, 1.0) * min(1.0, uCraterState.y * 1.1);
                vec2 crDir = crDeltaXZ / crDistN;
                objectNormal = normalize(vec3(objectNormal.x + crDir.x * crSlope * 0.72, objectNormal.y - crDir.y * crSlope * 0.72, objectNormal.z));
              }
            }
            `
          )
          .replace(
            '#include <begin_vertex>',
            `
            #include <begin_vertex>
            vCraterBowl = 0.0;
            vCraterR = 2.0;
            vCraterAng = 0.0;
            if (uCraterState.y > 0.002) {
              vec4 crWorldPre = modelMatrix * vec4(transformed, 1.0);
              vec2 crVec = crWorldPre.xz - uCraterState.xz;
              float crDist = length(crVec);
              float crR = crDist / max(0.35, uCraterState.w);
              vCraterR = crR;
              vCraterAng = atan(crVec.y, crVec.x);
              if (crR < 1.42) {
                float crBowl = crR < 1.0 ? pow(max(0.0, 1.0 - crR * crR), 1.25) : 0.0;
                float crTerrace = 0.90 + 0.10 * sin(vCraterAng * 8.0 + crR * 7.0);
                float crLip = exp(-pow((crR - 1.04) / 0.16, 2.0)) * 0.34;
                // PlaneGeometry has rotation.x = -PI/2, so local +Z maps directly to world +Y!
                transformed.z += (-crBowl * crTerrace + crLip) * uCraterState.y;
                vCraterBowl = crBowl;
              }
            }
            `
          );

      shader.fragmentShader =
        `
        uniform float uCraterGlow;
        varying float vCraterBowl;
        varying float vCraterR;
        varying float vCraterAng;
        ` +
        shader.fragmentShader
          .replace(
            '#include <color_fragment>',
            `
            #include <color_fragment>
            if (vCraterBowl > 0.015) {
              diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.022, 0.026, 0.036), clamp(vCraterBowl * 1.35, 0.0, 0.94));
            }
            `
          )
          .replace(
            '#include <emissivemap_fragment>',
            `
            #include <emissivemap_fragment>
            if (vCraterBowl > 0.015 && uCraterGlow > 0.01) {
              float radialCrack = pow(max(0.0, abs(sin(vCraterAng * 7.0 + sin(vCraterR * 10.0) * 0.65))), 14.0);
              float ringCrack = exp(-pow((vCraterR - 0.46) / 0.055, 2.0)) + exp(-pow((vCraterR - 0.84) / 0.05, 2.0));
              float coreHeat = pow(vCraterBowl, 2.1) * 1.05;
              float crackSum = clamp(radialCrack * 1.45 + ringCrack * 0.82 + coreHeat, 0.0, 2.2) * uCraterGlow;
              vec3 fissureCol = mix(vec3(2.35, 0.56, 0.05), vec3(0.10, 1.90, 2.55), clamp(vCraterR * 0.88, 0.0, 1.0));
              totalEmissiveRadiance += fissureCol * crackSum;
            }
            `
          );
    };
    mat.needsUpdate = true;
  };

  const trigger3DCraterImpact = (
    worldX: number,
    worldZ: number,
    depthMeters = 0.88,
    radiusMeters = 3.35,
    holdSec = 5.5
  ) => {
    craterCenterX = worldX;
    craterCenterZ = worldZ;
    craterPeakDepth = Math.max(0.18, depthMeters);
    craterRadius = Math.max(1.2, radiusMeters);
    craterHoldTimer = Math.max(1.2, holdSec);
    craterFadeDuration = 2.6;
    sharedCraterStateUniform.value.set(worldX, craterPeakDepth, worldZ, craterRadius);
    sharedCraterGlowUniform.value = 1.0;
    updateCraterRimSlabs(craterPeakDepth, 1.0);
    emitPlasmaSparks(worldX, 0.14, worldZ, 36, 1.32);
  };

  const clear3DCrater = () => {
    craterPeakDepth = 0;
    craterHoldTimer = 0;
    sharedCraterStateUniform.value.y = 0;
    sharedCraterGlowUniform.value = 0;
    craterSlabMesh.visible = false;
  };

  const zeroScaleMat = new THREE.Matrix4().makeScale(0, 0, 0);
  const zeroOrigin = new THREE.Vector3();
  const clearAllTransientVfx = () => {
    clear3DCrater();
    currentChargeActive = false;
    currentChargeLevel = 0;
    chargeGroup.visible = false;
    muzzleLight.intensity = 0;
    characterBounceLight.intensity = 0;
    muzzleFlashGroup.visible = false;
    muzzleFlashAgeSec = -1;
    setHyperBeamState(false, 0, zeroOrigin, 0);
    meteorGroup.visible = false;
    detonationLight.intensity = 0;
    for (let i = 0; i < railSlugs.length; i++) {
      railSlugs[i].active = false;
      railSlugs[i].group.visible = false;
    }
    for (let i = 0; i < detonations.length; i++) {
      detonations[i].active = false;
      detonations[i].group.visible = false;
    }
    for (let i = 0; i < cleaveWaves.length; i++) {
      cleaveWaves[i].active = false;
      cleaveWaves[i].mesh.visible = false;
    }
    sparkLife.fill(0);
    for (let i = 0; i < sparkLife.length; i++) {
      sparkMesh.setMatrixAt(i, zeroScaleMat);
    }
    sparkMesh.instanceMatrix.needsUpdate = true;
  };

  // Vertical Orbital Sky-Fall Supersonic Plasma Shock-Cone
  const meteorGroup = new THREE.Group();
  meteorGroup.visible = false;
  root.add(meteorGroup);

  const meteorConeGeo = new THREE.ConeGeometry(2.15, 6.8, 24, 1, true);
  meteorConeGeo.translate(0, 1.8, 0);
  disposableGeos.push(meteorConeGeo);
  const meteorConeMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0 },
    },
    vertexShader: HYPER_BEAM_SHEATH_VERT,
    fragmentShader: HYPER_BEAM_SHEATH_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(meteorConeMat);
  const meteorConeMesh = new THREE.Mesh(meteorConeGeo, meteorConeMat);
  meteorGroup.add(meteorConeMesh);

  const meteorMachRing = new THREE.Mesh(shockTorusGeo, arcRingMat);
  meteorMachRing.scale.setScalar(1.85);
  meteorGroup.add(meteorMachRing);

  const setSkyFallMeteorState = (
    active: boolean,
    intensity01: number,
    heroWorldPos: THREE.Vector3
  ) => {
    const inten = Math.max(0, Math.min(1, intensity01));
    if (!active || inten <= 0.02) {
      meteorGroup.visible = false;
      return;
    }
    meteorGroup.visible = true;
    meteorGroup.position.copy(heroWorldPos);
    meteorConeMat.uniforms.uIntensity.value = inten;
    meteorConeMesh.scale.set(0.75 + inten * 0.45, 0.85 + inten * 0.55, 0.75 + inten * 0.45);
    meteorMachRing.position.y = 1.25;
    meteorMachRing.scale.setScalar(1.35 + inten * 0.95);
  };

  // Live 3D Holographic Cyan Cannon Aim Laser Sight + Tactical Reticle
  const aimGroup = new THREE.Group();
  aimGroup.visible = false;
  root.add(aimGroup);

  const aimLaserGeo = new THREE.CylinderGeometry(0.010, 0.017, 1.0, 8, 1, true);
  aimLaserGeo.rotateX(Math.PI * 0.5);
  aimLaserGeo.translate(0, 0, 0.5);
  disposableGeos.push(aimLaserGeo);
  const aimLaserMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#18d8ff'),
    transparent: true,
    opacity: 0.46,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(aimLaserMat);
  const aimLaserBeam = new THREE.Mesh(aimLaserGeo, aimLaserMat);
  aimLaserBeam.frustumCulled = false;
  aimGroup.add(aimLaserBeam);

  const aimReticleGroup = new THREE.Group();
  aimReticleGroup.visible = false;
  root.add(aimReticleGroup);

  const aimOuterRingGeo = new THREE.RingGeometry(0.46, 0.56, 32);
  const aimInnerHexGeo = new THREE.RingGeometry(0.16, 0.23, 6);
  disposableGeos.push(aimOuterRingGeo, aimInnerHexGeo);
  const aimReticleMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#38bdf8'),
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(aimReticleMat);
  const aimOuterRing = new THREE.Mesh(aimOuterRingGeo, aimReticleMat);
  const aimInnerHex = new THREE.Mesh(aimInnerHexGeo, aimReticleMat);
  aimReticleGroup.add(aimOuterRing, aimInnerHex);

  let aimPreviewVisible = false;
  const setCannonAimPreview = (
    visible: boolean,
    muzzleWorld: THREE.Vector3,
    targetWorld: THREE.Vector3,
    isAirburst: boolean
  ) => {
    aimPreviewVisible = visible;
    if (!visible) {
      aimGroup.visible = false;
      aimReticleGroup.visible = false;
      return;
    }
    const dist = muzzleWorld.distanceTo(targetWorld);
    if (dist < 0.25) {
      aimGroup.visible = false;
      aimReticleGroup.visible = false;
      return;
    }
    aimGroup.visible = true;
    aimGroup.position.copy(muzzleWorld);
    aimGroup.lookAt(targetWorld);
    aimLaserBeam.scale.set(1, 1, dist);

    aimReticleGroup.visible = true;
    aimReticleGroup.position.copy(targetWorld);
    if (isAirburst) {
      aimReticleGroup.lookAt(muzzleWorld);
      aimReticleMat.color.set('#ffaa38').multiplyScalar(1.85);
    } else {
      aimReticleGroup.position.y = Math.max(0.06, targetWorld.y + 0.06);
      aimReticleGroup.rotation.set(-Math.PI * 0.5, 0, 0);
      aimReticleMat.color.set('#42f5ff').multiplyScalar(1.85);
    }
  };

  let currentChargeActive = false;
  let currentChargeLevel = 0;
  let currentHyperBeamActive = false;
  let currentHyperBeamIntensity = 0;
  let totalShotsFired = 0;
  let totalWavesSpawned = 0;

  const triggerPlasmaDetonationAt = (
    worldX: number,
    worldY: number,
    worldZ: number,
    scaleMult = 1.0
  ) => {
    const slot = detonations[detonationCursor];
    detonationCursor = (detonationCursor + 1) % DETONATION_POOL;

    const isSkyBurst = worldY > 0.35;
    slot.active = true;
    slot.age = 0.001;
    slot.duration = 1.18;
    slot.scaleMult = scaleMult;
    slot.group.visible = true;
    slot.group.position.set(worldX, Math.max(0.0, worldY), worldZ);
    slot.craterMesh.visible = !isSkyBurst;
    slot.craterMesh.rotation.y = rand() * Math.PI * 2;
    slot.outerShock.rotation.x = isSkyBurst ? 0.42 : 0;
    slot.innerShock.rotation.z = isSkyBurst ? -0.55 : 0;

    if (!isSoftwareGl) {
      detonationLight.position.set(worldX, Math.max(0.8, worldY + 0.9), worldZ);
      detonationLight.intensity = Math.min(7.2, 6.2 * scaleMult);
    }

    emitPlasmaSparks(worldX, Math.max(0.08, worldY + 0.12), worldZ, 32, 1.15 * scaleMult);
  };

  const setChargeState = (
    active: boolean,
    charge01: number,
    muzzleWorld: THREE.Vector3,
    yawRad = 0,
    focused = false
  ) => {
    const c = Math.max(0, Math.min(1, charge01));
    currentChargeActive = active && c > 0.015;
    currentChargeLevel = currentChargeActive ? c : 0;

    if (!currentChargeActive) {
      chargeGroup.visible = false;
      if (muzzleFlashAgeSec < 0) {
        muzzleLight.intensity = Math.max(0, muzzleLight.intensity * 0.82);
        characterBounceLight.intensity = Math.max(0, characterBounceLight.intensity * 0.82);
      }
      return;
    }

    chargeGroup.visible = true;
    chargeGroup.position.copy(muzzleWorld);
    chargeGroup.rotation.set(0, yawRad, 0);

    // A focused charge contracts into the muzzle instead of blooming outward:
    // one converging tell, no competing arc rings and no white iris.
    const coreScale = focused ? 0.78 - c * 0.34 : 0.42 + c * 1.15;
    chargeCoreMesh.scale.setScalar(coreScale);
    chargeVortexMat.uniforms.uCharge.value = c;

    for (let i = 0; i < chargeArcRings.length; i++) {
      const ring = chargeArcRings[i];
      ring.visible = !focused;
      const contract = 1.45 - c * 0.62 + i * 0.18;
      ring.scale.setScalar(Math.max(0.3, contract));
    }
    hexIrisMesh.visible = !focused;
    hexIrisMesh.scale.setScalar(0.65 + c * 0.85);

    if (muzzleFlashAgeSec < 0) {
      muzzleLight.color.set('#22e6ff');
      muzzleLight.position.copy(muzzleWorld);
      muzzleLight.intensity = c * (focused ? 2 : 8.5);
      characterBounceLight.color.set('#38bdf8');
      characterBounceLight.position.set(muzzleWorld.x * 0.55, muzzleWorld.y + 0.15, muzzleWorld.z - 0.35);
      characterBounceLight.intensity = focused ? 0 : c * 4.2;
    }
  };

  const fireIonRailSlug = (
    muzzleWorld: THREE.Vector3,
    aimDirWorld?: THREE.Vector3,
    travelDist = 9.5,
    isAirburst?: boolean,
    characterCenterWorld?: THREE.Vector3
  ) => {
    totalShotsFired++;
    const slot = railSlugs[slugCursor];
    slugCursor = (slugCursor + 1) % RAIL_SLUG_POOL;

    if (aimDirWorld) {
      velDir.copy(aimDirWorld).normalize();
      const skyShot = isAirburst ?? velDir.y >= -0.05;
      slot.vel.copy(velDir).multiplyScalar(36.0);
      slot.maxDist = Math.max(3.5, Math.min(24.0, travelDist));
      slot.isAirburst = skyShot;
    } else {
      velDir.copy(forwardDefault);
      const targetZDist = Math.max(4.8, travelDist);
      const slopeY = -Math.max(0.22, (muzzleWorld.y - 0.06) / targetZDist);
      slot.vel.set(velDir.x, slopeY, velDir.z).normalize().multiplyScalar(34.0);
      slot.maxDist = Math.hypot(targetZDist, Math.max(0.5, muzzleWorld.y - 0.06));
      slot.isAirburst = false;
    }

    slot.active = true;
    slot.traveled = 0;
    slot.group.visible = true;
    slot.group.position.copy(muzzleWorld);
    lookTargetScratch.copy(muzzleWorld).add(slot.vel);
    slot.group.lookAt(lookTargetScratch);

    flashIonMuzzle(muzzleWorld, slot.vel, characterCenterWorld, 'full');
  };

  const flashIonMuzzle = (
    muzzleWorld: THREE.Vector3,
    axis: THREE.Vector3,
    characterCenterWorld: THREE.Vector3 | undefined,
    style: MuzzleFlashStyle
  ) => {
    const focused = style === 'focused';
    // Focused shots keep only the forward lance and a dim core. The white
    // starburst, the torus ring and the spark shower are the layers that used
    // to fight the blade trail and the contact cue for attention.
    muzzleGain = focused ? 0.18 : 1;
    muzzleFlareCore.visible = true;
    muzzleFlareRing.visible = !focused;
    for (const pivot of muzzleRadialSpikePivots) pivot.visible = !focused;
    muzzleForwardSpike.visible = true;
    lookTargetScratch.copy(muzzleWorld).add(axis);
    muzzleFlashAgeSec = 0.001;
    muzzleFlashCount++;
    muzzleFlashAnchorPos.copy(muzzleWorld);
    if (characterCenterWorld) {
      muzzleBounceAnchorPos
        .copy(muzzleWorld)
        .lerp(characterCenterWorld, 0.42);
      muzzleBounceAnchorPos.z += 0.55;
      muzzleBounceAnchorPos.y += 0.25;
    } else {
      muzzleBounceAnchorPos.set(muzzleWorld.x * 0.45, muzzleWorld.y + 0.2, muzzleWorld.z - 0.25);
    }

    const peakSample = evaluateMuzzleFlashEnvelope(muzzleFlashAgeSec, muzzleFlashDurationSec);
    muzzleLight.position.copy(muzzleFlashAnchorPos);
    muzzleLight.color.set(peakSample.colorHex);
    muzzleLight.intensity = peakSample.intensity * muzzleGain;
    characterBounceLight.position.copy(muzzleBounceAnchorPos);
    characterBounceLight.color.set(peakSample.bounceColorHex);
    characterBounceLight.intensity = focused ? 0 : peakSample.bounceIntensity;
    lastMuzzleFlashColorHex = peakSample.colorHex;

    muzzleFlashGroup.visible = true;
    muzzleFlashGroup.position.copy(muzzleWorld);
    muzzleFlashGroup.lookAt(lookTargetScratch);
    muzzleFlashGroup.scale.setScalar(Math.max(0.5, peakSample.flareScale));
    muzzleFlareCoreMat.opacity = focused ? 0.34 : 0.95;
    muzzleFlareSpikeMat.opacity = focused ? 0.72 : 0.9;
    muzzleFlareRingMat.opacity = 0.84;

    if (!focused) emitPlasmaSparks(muzzleWorld.x, muzzleWorld.y, muzzleWorld.z + 0.2, 24, 0.95);
  };

  const spawnMeleeCleaveWave = (
    comboStep: 1 | 2 | 3,
    originWorld: THREE.Vector3,
    yawRad = 0,
    edgeHex?: string,
    coreHex?: string
  ) => {
    totalWavesSpawned++;
    const slot = cleaveWaves[cleaveCursor];
    cleaveCursor = (cleaveCursor + 1) % CLEAVE_WAVE_POOL;

    slot.active = true;
    slot.age = 0.001;
    slot.duration = comboStep === 3 ? 0.76 : 0.64;
    slot.mesh.visible = true;
    slot.mesh.position.copy(originWorld);

    const rollAngle =
      comboStep === 1 ? -0.16 : comboStep === 2 ? 0.76 : Math.PI * 0.48;
    const pitchAngle = comboStep === 3 ? -0.12 : -0.38;
    slot.mesh.rotation.set(pitchAngle, yawRad, rollAngle, 'YXZ');
    slot.mesh.scale.setScalar(comboStep === 3 ? 1.36 : 1.12);

    if (edgeHex && coreHex) {
      slot.mat.uniforms.uEdgeColor.value.set(edgeHex);
      slot.mat.uniforms.uCoreColor.value.set(coreHex);
    } else if (comboStep === 3) {
      slot.mat.uniforms.uEdgeColor.value.set('#00b8ff');
      slot.mat.uniforms.uCoreColor.value.set('#ff9d1c');
    } else {
      slot.mat.uniforms.uEdgeColor.value.set('#ff3b08');
      slot.mat.uniforms.uCoreColor.value.set('#ffbe2e');
    }

    const speed = comboStep === 3 ? 15.5 : 13.5;
    slot.vel.set(Math.sin(yawRad) * speed, comboStep === 3 ? -1.4 : 0, Math.cos(yawRad) * speed);

    emitPlasmaSparks(originWorld.x, originWorld.y, originWorld.z + 0.45, 18, 0.85);
  };

  const setHyperBeamState = (
    active: boolean,
    intensity01: number,
    originWorld: THREE.Vector3,
    yawRad = 0,
    pitchRad = -0.22,
    primaryHex = '#1feaff',
    secondaryHex = '#ffad38',
    maxRange = HYPER_BEAM_LENGTH,
    terminalBloom = true
  ) => {
    const inten = Math.max(0, Math.min(1, intensity01));
    currentHyperBeamActive = active && inten > 0.015;
    currentHyperBeamIntensity = currentHyperBeamActive ? inten : 0;

    if (!currentHyperBeamActive) {
      hyperBeamGroup.visible = false;
      hbImpactGroup.visible = false;
      return;
    }

    hyperBeamGroup.visible = true;
    hyperBeamGroup.position.copy(originWorld);
    const downTilt = Math.abs(pitchRad);
    const cosP = Math.cos(downTilt);
    const sinP = Math.sin(downTilt);
    const hitDist = Math.min(
      Math.min(HYPER_BEAM_LENGTH,Math.max(.1,maxRange)),
      Math.max(6.8, (originWorld.y - 0.05) / Math.max(0.11, sinP))
    );
    hyperBeamGroup.rotation.set(downTilt, yawRad, 0, 'YXZ');
    const beamThickness = 0.38 + inten * 0.36;
    hyperBeamGroup.scale.set(beamThickness, beamThickness, hitDist / HYPER_BEAM_LENGTH);

    hbCoreMat.uniforms.uIntensity.value = inten;
    hbCoreMat.uniforms.uColorA.value.set(primaryHex);
    hbSheathMat.uniforms.uIntensity.value = inten;
    hbSheathMat.uniforms.uColorA.value.set(primaryHex);
    hbSheathMat.uniforms.uColorB.value.set(secondaryHex);
    helixMatA.uniforms.uIntensity.value = inten;
    helixMatA.uniforms.uColorA.value.set(primaryHex);
    helixMatB.uniforms.uIntensity.value = inten;
    helixMatB.uniforms.uColorA.value.set(secondaryHex);

    const hitX = originWorld.x + Math.sin(yawRad) * cosP * hitDist;
    const hitZ = originWorld.z + Math.cos(yawRad) * cosP * hitDist;

    hbImpactGroup.visible = true;
    hbImpactGroup.position.set(hitX, maxRange<HYPER_BEAM_LENGTH?Math.max(0,originWorld.y-sinP*hitDist):0, hitZ);
    // A beam that reached its limit without striking keeps a thin tip. The
    // terminal scorch dome is the hit climax, so it only blooms on a confirmed
    // contact.
    const bloom = terminalBloom ? 1 : 0.34;
    const domeScale = (0.92 + inten * 0.88) * (0.94 + 0.06 * Math.sin(performance.now() * 0.04)) * bloom;
    hbImpactDome.scale.set(domeScale, domeScale * 0.82, domeScale);
    hbImpactOutline.scale.set(domeScale * 1.10, domeScale * 0.90, domeScale * 1.10);
    hbImpactRing.scale.setScalar(domeScale * 1.75);

    muzzleLight.position.copy(originWorld);
    muzzleLight.intensity = Math.max(muzzleLight.intensity, inten * 5.8);
  };

  const update = (realDt: number, elapsedSec: number, _camera: THREE.Camera) => {
    void _camera;
    const dt = Math.min(0.28, Math.max(0.001, realDt));

    // Update global shader clocks
    chargeVortexMat.uniforms.uTime.value = elapsedSec;
    slugCoreMat.uniforms.uTime.value = elapsedSec;
    slugWakeMat.uniforms.uTime.value = elapsedSec;
    hbCoreMat.uniforms.uTime.value = elapsedSec;
    hbSheathMat.uniforms.uTime.value = elapsedSec;
    helixMatA.uniforms.uTime.value = elapsedSec;
    helixMatB.uniforms.uTime.value = elapsedSec;
    hbImpactDomeMat.uniforms.uTime.value = elapsedSec;
    meteorConeMat.uniforms.uTime.value = elapsedSec;

    if (meteorGroup.visible) {
      meteorConeMesh.rotation.y = elapsedSec * 14.0;
      meteorMachRing.rotation.z = -elapsedSec * 11.0;
    }

    if (aimReticleGroup.visible) {
      aimInnerHex.rotation.z = elapsedSec * 2.8;
      const pulse = 0.94 + Math.sin(elapsedSec * 7.5) * 0.08;
      aimOuterRing.scale.setScalar(pulse);
    }

    // Advance 3D Highway Crater hold & tectonic healing
    if (sharedCraterStateUniform.value.y > 0.002) {
      if (craterHoldTimer > 0) {
        craterHoldTimer = Math.max(0, craterHoldTimer - dt);
        sharedCraterGlowUniform.value = Math.max(
          0.42,
          0.78 + 0.22 * Math.sin(elapsedSec * 9.5)
        );
      } else {
        const fadeStep = (craterPeakDepth / Math.max(0.4, craterFadeDuration)) * dt;
        const nextDepth = Math.max(0, sharedCraterStateUniform.value.y - fadeStep);
        sharedCraterStateUniform.value.y = nextDepth;
        const ratio = craterPeakDepth > 0.01 ? nextDepth / craterPeakDepth : 0;
        sharedCraterGlowUniform.value = ratio * 0.65;
        updateCraterRimSlabs(nextDepth, sharedCraterGlowUniform.value);
      }
    }

    // Advance Dynamic Ion Cannon Muzzle Flash Light Envelope & 3D Starburst
    if (muzzleFlashAgeSec >= 0) {
      muzzleFlashAgeSec += dt;
      const sample = evaluateMuzzleFlashEnvelope(muzzleFlashAgeSec, muzzleFlashDurationSec);
      if (!sample.active) {
        muzzleFlashAgeSec = -1;
        muzzleFlashGroup.visible = false;
        if (!chargeGroup.visible && !currentHyperBeamActive) {
          muzzleLight.intensity = 0;
          characterBounceLight.intensity = 0;
        }
      } else {
        muzzleLight.position.copy(muzzleFlashAnchorPos);
        muzzleLight.color.set(sample.colorHex);
        muzzleLight.intensity = sample.intensity * muzzleGain;
        characterBounceLight.position.copy(muzzleBounceAnchorPos);
        characterBounceLight.color.set(sample.bounceColorHex);
        characterBounceLight.intensity = muzzleGain === 1 ? sample.bounceIntensity : 0;
        lastMuzzleFlashColorHex = sample.colorHex;

        muzzleFlashGroup.visible = true;
        muzzleFlashGroup.scale.setScalar(Math.max(0.08, sample.flareScale));
        muzzleFlareRing.rotation.z = elapsedSec * 16.0;
        muzzleFlareCoreMat.opacity = Math.max(0, (1 - sample.u01) * 0.96);
        muzzleFlareSpikeMat.opacity = Math.max(0, (1 - sample.u01) * 0.92);
        muzzleFlareRingMat.opacity = Math.max(0, (1 - sample.u01) * 0.85);
      }
    }

    // Spin muzzle charge containment rings
    if (chargeGroup.visible) {
      chargeArcRings[0].rotation.set(elapsedSec * 9.5, elapsedSec * 6.2, 0);
      chargeArcRings[1].rotation.set(-elapsedSec * 7.8, 0, elapsedSec * 11.4);
      chargeArcRings[2].rotation.set(0.6, -elapsedSec * 12.2, -elapsedSec * 8.1);
      hexIrisMesh.rotation.z = elapsedSec * 5.5;
    } else if (!currentHyperBeamActive && muzzleFlashAgeSec < 0) {
      muzzleLight.intensity = Math.max(0, muzzleLight.intensity - dt * 28.0);
      characterBounceLight.intensity = Math.max(0, characterBounceLight.intensity - dt * 20.0);
    }

    // Spin Hyper-Beam counter-rotating 3D helical energy tubes & emit ground sparks
    if (hyperBeamGroup.visible) {
      helixMeshA.rotation.z = elapsedSec * 10.5;
      helixMeshB.rotation.z = -elapsedSec * 13.8;
      hbApertureRing.rotation.z = -elapsedSec * 9.0;
      hbImpactDomeMat.uniforms.uProgress.value = 0.18 + 0.12 * Math.sin(elapsedSec * 24.0);

      beamSparkAccum.t += dt * 32.0 * currentHyperBeamIntensity;
      const cnt = Math.floor(beamSparkAccum.t);
      if (cnt > 0) {
        beamSparkAccum.t -= cnt;
        emitPlasmaSparks(hbImpactGroup.position.x, 0.12, hbImpactGroup.position.z, cnt, 0.85);
      }
    }

    // Advance Helical Heavy Ion Rail-Slugs along true 3D Pitch/Yaw trajectory!
    for (let i = 0; i < RAIL_SLUG_POOL; i++) {
      const s = railSlugs[i];
      if (!s.active) continue;
      const spd = s.vel.length() || 34.0;
      const remaining = Math.max(0, s.maxDist - s.traveled);
      const stepDist = Math.min(spd * dt, remaining);
      s.group.position.addScaledVector(s.vel, stepDist / spd);
      s.helixMesh.rotation.z += dt * 26.0;
      s.traveled += stepDist;

      const hitGround = !s.isAirburst && s.group.position.y <= 0.08;
      if (hitGround || s.traveled >= s.maxDist - 0.01) {
        s.active = false;
        s.group.visible = false;
        const detY = s.isAirburst ? Math.max(0.6, s.group.position.y) : 0.0;
        triggerPlasmaDetonationAt(s.group.position.x, detY, s.group.position.z, 1.32);
        if (!s.isAirburst && detY <= 0.15) {
          // Ground cannon shot dents a real -0.44m 3D crater into the highway!
          trigger3DCraterImpact(s.group.position.x, s.group.position.z, 0.44, 2.15, 3.2);
        }
      }
    }

    // Advance Multi-Stage Turbulent Plasma Detonation Domes & Sky Flak Spheres
    detonationLight.intensity = Math.max(0, detonationLight.intensity - dt * 24.0);
    for (let i = 0; i < DETONATION_POOL; i++) {
      const d = detonations[i];
      if (!d.active) continue;
      d.age += dt;
      const u = d.age / d.duration;
      if (u >= 1.0) {
        d.active = false;
        d.group.visible = false;
        continue;
      }

      const easeOut = 1 - Math.pow(1 - Math.min(1, u * 1.25), 2.4);
      const domeRadius = (0.55 + easeOut * 2.55) * d.scaleMult;
      d.domeMesh.scale.set(domeRadius, domeRadius * (0.88 + 0.22 * u), domeRadius);
      d.domeMat.uniforms.uTime.value = elapsedSec + i * 1.7;
      d.domeMat.uniforms.uProgress.value = u;

      const outerR = (0.65 + (1 - Math.pow(1 - u, 2.1)) * 5.8) * d.scaleMult;
      d.outerShock.scale.set(outerR, outerR, 1);
      d.outerShockMat.opacity = Math.max(0, (1 - u) * 0.88);

      const innerR = (0.45 + u * 3.4) * d.scaleMult;
      d.innerShock.scale.set(innerR, innerR, 1);
      d.innerShockMat.opacity = Math.max(0, Math.pow(1 - u, 1.5) * 0.78);

      if (d.craterMesh.visible) {
        d.craterMesh.scale.setScalar((0.55 + easeOut * 0.72) * d.scaleMult);
        d.craterMat.opacity = Math.pow(1 - u, 1.2) * 0.92;
      }
    }

    // Advance 3D Molten Crescent Cleave Waves
    for (let i = 0; i < CLEAVE_WAVE_POOL; i++) {
      const w = cleaveWaves[i];
      if (!w.active) continue;
      w.age += dt;
      const u = w.age / w.duration;
      if (u >= 1.0) {
        w.active = false;
        w.mesh.visible = false;
        continue;
      }
      w.mesh.position.addScaledVector(w.vel, dt);
      if (w.mesh.position.y < 0.25) w.mesh.position.y = 0.25;
      const grow = 1.0 + u * 0.55;
      w.mesh.scale.setScalar(grow);
      w.mat.uniforms.uTime.value = elapsedSec;
      w.mat.uniforms.uProgress.value = u;
    }

    // Advance Elastic Ground-Bouncing Ricochet Plasma Sparks
    let anySpark = false;
    for (let i = 0; i < RICOCHET_SPARK_COUNT; i++) {
      let life = sparkLife[i];
      if (life <= 0) continue;
      life -= dt;
      sparkLife[i] = life;
      anySpark = true;
      if (life <= 0) {
        sparkMesh.setMatrixAt(i, zeroMat);
        continue;
      }
      const i3 = i * 3;
      let vx = sparkVel[i3];
      let vy = sparkVel[i3 + 1] - 17.5 * dt;
      let vz = sparkVel[i3 + 2];
      let px = sparkPos[i3] + vx * dt;
      let py = sparkPos[i3 + 1] + vy * dt;
      const pz = sparkPos[i3 + 2] + vz * dt;
      if (py <= 0.018 && vy < 0) {
        py = 0.018;
        vy = -vy * 0.48;
        vx *= 0.8;
        vz *= 0.8;
      }
      sparkPos[i3] = px;
      sparkPos[i3 + 1] = py;
      sparkPos[i3 + 2] = pz;
      sparkVel[i3] = vx;
      sparkVel[i3 + 1] = vy;
      sparkVel[i3 + 2] = vz;

      const spd = Math.hypot(vx, vy, vz) || 1;
      velDir.set(vx / spd, vy / spd, vz / spd);
      dummyQuat.setFromUnitVectors(upVec, velDir);
      dummyPos.set(px, py, pz);
      dummyScale.set(0.65, Math.min(9.0, Math.max(1.4, spd * 1.55)), 0.65);
      dummyMat.compose(dummyPos, dummyQuat, dummyScale);
      sparkMesh.setMatrixAt(i, dummyMat);
    }
    if (anySpark) {
      sparkMesh.instanceMatrix.needsUpdate = true;
    }
  };

  return {
    setChargeState,
    fireIonRailSlug,
    flashIonMuzzle: (origin, axis, style) => flashIonMuzzle(origin, axis, undefined, style === 'focused' ? 'focused' : 'full'),
    triggerPlasmaDetonationAt,
    attachRoadCraterMaterial,
    trigger3DCraterImpact,
    clear3DCrater,
    clearAllTransientVfx,
    setSkyFallMeteorState,
    setCannonAimPreview,
    spawnMeleeCleaveWave,
    setHyperBeamState,
    update,
    getAuditSnapshot: () => ({
      chargeActive: currentChargeActive,
      chargeLevel: Number(currentChargeLevel.toFixed(3)),
      activeRailSlugs: railSlugs.filter((s) => s.active).length,
      activeDetonations: detonations.filter((d) => d.active).length,
      activeCleaveWaves: cleaveWaves.filter((w) => w.active).length,
      hyperBeamActive: currentHyperBeamActive,
      craterDepthMeters: Number(sharedCraterStateUniform.value.y.toFixed(3)),
      craterRadiusMeters: Number(sharedCraterStateUniform.value.w.toFixed(2)),
      aimPreviewVisible,
      totalShotsFired,
      totalWavesSpawned,
      muzzleFlashLight: {
        active: muzzleLight.intensity > 0.1,
        intensity: Number(muzzleLight.intensity.toFixed(2)),
        bounceIntensity: Number(characterBounceLight.intensity.toFixed(2)),
        colorHex: lastMuzzleFlashColorHex,
        flashCount: muzzleFlashCount,
        worldPos: [
          Number(muzzleLight.position.x.toFixed(2)),
          Number(muzzleLight.position.y.toFixed(2)),
          Number(muzzleLight.position.z.toFixed(2)),
        ],
      },
    }),
    dispose: () => {
      scene.remove(root);
      sparkMesh.dispose();
      craterSlabMesh.dispose();
      for (const g of disposableGeos) g.dispose();
      for (const m of disposableMats) m.dispose();
      for (const t of disposableTexs) t.dispose();
    },
  };
}

// ============================================================================
// PROCEDURAL HARD-SURFACE ARMAMENTS FOR DUAL-GLB MECHA ("glb也做", ZERO BoxGeometry!)
// ============================================================================

export interface ProceduralGlbArmamentsRig {
  root: THREE.Group;
  cannonPivot: THREE.Group;
  swordPivot: THREE.Group;
  getMuzzleWorld: (out: THREE.Vector3) => void;
  getSwordEndpointsWorld: (outRoot: THREE.Vector3, outTip: THREE.Vector3) => void;
  getChestCoreWorld: (outCore: THREE.Vector3) => void;
  updatePose: (opts: {
    visibleBlend01: number;
    elapsedSec: number;
    meleeState: {
      active: boolean;
      rightArmPitchRad: number;
      rightArmYawRad: number;
      rightArmRollRad: number;
      leftArmCounterRad: number;
    };
    cannonState: {
      active: boolean;
      chargeLevel: number;
      recoilKick: number;
      leftArmAimPitchRad: number;
      leftArmAimYawRad: number;
      barrelSpinBoost: number;
    };
    groundSlamStrike: number;
  }) => void;
  dispose: () => void;
}

export function createProceduralGlbArmaments(isSoftwareGl: boolean): ProceduralGlbArmamentsRig {
  const root = new THREE.Group();
  root.name = 'ProceduralGlbArmamentsRoot';
  root.visible = false;

  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  // Contrast-rich PBR hard-surface materials (zero BoxGeometry!)
  const darkGunmetal = new THREE.MeshPhysicalMaterial({
    color: '#1b222c',
    metalness: 0.92,
    roughness: 0.42,
    clearcoat: 0.25,
  });
  const brushedTitanium = new THREE.MeshPhysicalMaterial({
    color: '#8e9bae',
    metalness: 0.94,
    roughness: 0.22,
    clearcoat: 0.6,
  });
  const crimsonArmor = new THREE.MeshPhysicalMaterial({
    color: '#b81422',
    metalness: 0.72,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const royalBlueArmor = new THREE.MeshPhysicalMaterial({
    color: '#10357a',
    metalness: 0.76,
    roughness: 0.18,
    clearcoat: 1.0,
  });
  const plasmaCyanEmissive = new THREE.MeshStandardMaterial({
    color: '#38f2ff',
    emissive: new THREE.Color('#00d8ff'),
    emissiveIntensity: 2.2,
    roughness: 0.15,
  });
  const moltenBladeEmissive = new THREE.MeshStandardMaterial({
    color: '#ffb038',
    emissive: new THREE.Color('#ff5e08'),
    emissiveIntensity: 2.35,
    roughness: 0.16,
  });
  mats.push(
    darkGunmetal,
    brushedTitanium,
    crimsonArmor,
    royalBlueArmor,
    plasmaCyanEmissive,
    moltenBladeEmissive
  );

  // Beveled octagonal receiver profile via ExtrudeGeometry
  const octShape = new THREE.Shape();
  octShape.moveTo(-0.14, -0.18);
  octShape.lineTo(0.14, -0.18);
  octShape.lineTo(0.22, -0.08);
  octShape.lineTo(0.22, 0.10);
  octShape.lineTo(0.13, 0.20);
  octShape.lineTo(-0.13, 0.20);
  octShape.lineTo(-0.22, 0.10);
  octShape.lineTo(-0.22, -0.08);
  octShape.closePath();

  const receiverGeo = new THREE.ExtrudeGeometry(octShape, {
    depth: 0.96,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.028,
    bevelSegments: 2,
  });
  receiverGeo.translate(0, 0, -0.35);
  geos.push(receiverGeo);

  const shieldWingShape = new THREE.Shape();
  shieldWingShape.moveTo(0, -0.16);
  shieldWingShape.lineTo(0.08, -0.12);
  shieldWingShape.lineTo(0.09, 0.18);
  shieldWingShape.lineTo(0, 0.24);
  shieldWingShape.closePath();
  const shieldWingGeo = new THREE.ExtrudeGeometry(shieldWingShape, {
    depth: 0.72,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  shieldWingGeo.translate(0, 0, -0.22);
  geos.push(shieldWingGeo);

  const barrelTubeGeo = new THREE.CylinderGeometry(0.058, 0.068, 1.38, 12);
  barrelTubeGeo.rotateX(Math.PI * 0.5);
  barrelTubeGeo.translate(0, 0, 0.58);
  geos.push(barrelTubeGeo);

  const muzzleBrakeGeo = new THREE.CylinderGeometry(0.135, 0.105, 0.26, 8);
  muzzleBrakeGeo.rotateX(Math.PI * 0.5);
  muzzleBrakeGeo.translate(0, 0, 1.26);
  geos.push(muzzleBrakeGeo);

  const coilTorusGeo = new THREE.TorusGeometry(0.145, 0.026, 8, 24);
  geos.push(coilTorusGeo);

  // 1. LEFT SHOULDER/FOREARM HEAVY ION RAIL-CANNON ASSEMBLY (9 Distinct Parts!)
  const cannonPivot = new THREE.Group();
  cannonPivot.position.set(-0.92, 3.35, 0.18);
  root.add(cannonPivot);

  const cannonSlideGroup = new THREE.Group();
  cannonPivot.add(cannonSlideGroup);

  const receiverMesh = new THREE.Mesh(receiverGeo, darkGunmetal);
  receiverMesh.castShadow = !isSoftwareGl;
  cannonSlideGroup.add(receiverMesh);

  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(shieldWingGeo, crimsonArmor);
    wing.position.set(s * 0.20, 0.02, 0);
    wing.scale.x = s;
    cannonSlideGroup.add(wing);
  }

  // Tri-barrel rotary magnetic accelerator assembly
  const rotaryAssembly = new THREE.Group();
  cannonSlideGroup.add(rotaryAssembly);
  for (let b = 0; b < 3; b++) {
    const ang = (b / 3) * Math.PI * 2;
    const bMesh = new THREE.Mesh(barrelTubeGeo, brushedTitanium);
    bMesh.position.set(Math.cos(ang) * 0.075, Math.sin(ang) * 0.075, 0);
    rotaryAssembly.add(bMesh);
  }

  for (let c = 0; c < 3; c++) {
    const coil = new THREE.Mesh(coilTorusGeo, plasmaCyanEmissive);
    coil.position.z = 0.26 + c * 0.30;
    cannonSlideGroup.add(coil);
  }

  const brakeMesh = new THREE.Mesh(muzzleBrakeGeo, darkGunmetal);
  cannonSlideGroup.add(brakeMesh);

  const muzzleAnchor = new THREE.Object3D();
  muzzleAnchor.position.set(0, 0, 1.44);
  cannonSlideGroup.add(muzzleAnchor);

  // 2. RIGHT FOREARM TWIN-EDGE MOLTEN ENERGON WAR-BLADE ASSEMBLY (8 Distinct Parts!)
  const swordPivot = new THREE.Group();
  swordPivot.position.set(0.92, 3.32, 0.22);
  root.add(swordPivot);

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0);
  bladeShape.lineTo(0.11, 0.14);
  bladeShape.lineTo(0.14, 1.32);
  bladeShape.lineTo(0.02, 1.98);
  bladeShape.lineTo(-0.04, 1.55);
  bladeShape.lineTo(-0.04, 0.08);
  bladeShape.closePath();

  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.014,
    bevelSegments: 2,
  });
  bladeGeo.translate(0, 0.22, -0.018);
  // Orient blade forward-downward from forearm gauntlet
  bladeGeo.rotateX(Math.PI * 0.42);
  geos.push(bladeGeo);

  const gauntletMount = new THREE.Mesh(receiverGeo, royalBlueArmor);
  gauntletMount.scale.set(0.68, 0.65, 0.64);
  swordPivot.add(gauntletMount);

  for (const s of [-1, 1]) {
    const twinBlade = new THREE.Mesh(bladeGeo, moltenBladeEmissive);
    twinBlade.position.set(s * 0.055, -0.04, 0.26);
    swordPivot.add(twinBlade);
  }

  const hiltRing = new THREE.Mesh(coilTorusGeo, brushedTitanium);
  hiltRing.position.set(0, -0.02, 0.30);
  swordPivot.add(hiltRing);

  const bladeRootAnchor = new THREE.Object3D();
  bladeRootAnchor.position.set(0, -0.04, 0.35);
  swordPivot.add(bladeRootAnchor);

  const bladeTipAnchor = new THREE.Object3D();
  bladeTipAnchor.position.set(0, -0.52, 2.24);
  swordPivot.add(bladeTipAnchor);

  const chestCoreAnchor = new THREE.Object3D();
  chestCoreAnchor.position.set(0, 4.18, 0.36);
  root.add(chestCoreAnchor);

  let rotarySpin = 0;

  return {
    root,
    cannonPivot,
    swordPivot,
    getMuzzleWorld: (out: THREE.Vector3) => {
      root.updateMatrixWorld(true);
      muzzleAnchor.getWorldPosition(out);
    },
    getSwordEndpointsWorld: (outRoot: THREE.Vector3, outTip: THREE.Vector3) => {
      root.updateMatrixWorld(true);
      bladeRootAnchor.getWorldPosition(outRoot);
      bladeTipAnchor.getWorldPosition(outTip);
    },
    getChestCoreWorld: (outCore: THREE.Vector3) => {
      root.updateMatrixWorld(true);
      chestCoreAnchor.getWorldPosition(outCore);
    },
    updatePose: ({
      visibleBlend01,
      elapsedSec,
      meleeState,
      cannonState,
      groundSlamStrike,
    }) => {
      if (visibleBlend01 <= 0.01) {
        root.visible = false;
        return;
      }
      root.visible = true;
      root.scale.setScalar(0.35 + 0.65 * visibleBlend01);

      const idleFloat = Math.sin(elapsedSec * 2.2) * 0.025;

      // Left Heavy Ion Rail-Cannon Pose + Barrel Spin + Recoil Slide
      rotarySpin += 0.03 + cannonState.barrelSpinBoost * 0.025;
      rotaryAssembly.rotation.z = rotarySpin;
      cannonSlideGroup.position.z = -cannonState.recoilKick * 0.34;
      plasmaCyanEmissive.emissiveIntensity =
        1.8 + cannonState.chargeLevel * 3.2 + cannonState.recoilKick * 2.4;

      cannonPivot.position.set(-0.64, 3.16 + idleFloat, 0.28);
      cannonPivot.rotation.set(
        0.14 + cannonState.leftArmAimPitchRad * 0.45 - cannonState.recoilKick * 0.32,
        -0.12 + cannonState.leftArmAimYawRad * 0.55 + meleeState.leftArmCounterRad * 0.32,
        0
      );

      // Right-screen (+X) Twin-Edge Molten Energon War-Blade Pose (sweeping outward-forward cleanly!)
      moltenBladeEmissive.emissiveIntensity = meleeState.active ? 3.8 : 2.4;
      swordPivot.position.set(
        0.64 + (meleeState.active ? 0.08 : 0),
        3.12 + idleFloat - Math.max(0, groundSlamStrike) * 0.68,
        0.30 + (meleeState.active ? 0.42 : 0)
      );
      swordPivot.rotation.set(
        0.18 + meleeState.rightArmPitchRad * 0.72 + groundSlamStrike * 0.88,
        0.26 + meleeState.rightArmYawRad * 0.75,
        meleeState.rightArmRollRad * 0.68
      );
    },
    dispose: () => {
      for (const g of geos) g.dispose();
      for (const m of mats) m.dispose();
    },
  };
}
