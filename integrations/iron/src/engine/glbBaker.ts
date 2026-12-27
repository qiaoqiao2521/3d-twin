/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import {
  SHARD_COUNT,
  SHARD_TEX_HEIGHT,
  SHARD_TEX_WIDTH,
  TARGET_MECHA_HEIGHT,
  TARGET_VEHICLE_LENGTH,
  VORONOI_CLUSTER_COUNT,
  assignVoronoiMechanicalCluster,
  buildTriangleAreaCdf,
  clamp,
  clamp01,
  computeWavefrontScalarField,
  sampleCdfIndex,
} from './transformiumMath';

import {
  type CybertronCharacterId,
  FORGE_CHARACTER_ROSTER,
  buildProceduralCharacterSceneForGlb,
} from '../forge/forgeCharacters';
import { getCharacterBlueprints } from '../forge/forgeAssembly514';

export interface GlbPresetOption {
  id: string;
  slot: 'A' | 'B';
  label: string;
  subtitle: string;
  urls: string[];
  yawOffset: number;
  proceduralCharId?: CybertronCharacterId;
}

export const FORM_A_PRESETS: GlbPresetOption[] = [
  {
    id: 'blackcopperdragon_glb',
    slot: 'A',
    label: '🐉 黑铜银鬃龙 · R09 (真实 GLB)',
    subtitle: '原生 8.2万面黑铜 PBR + 银鬃 · 无 2,480 件限制',
    urls: [`${import.meta.env.BASE_URL}iron/models/blackcopperdragon.glb`],
    yawOffset: Math.PI * 0.25,
  },
  {
    id: 'ferrari',
    slot: 'A',
    label: 'Solar GT Supercar (程序化超跑)',
    subtitle: '2,480件 零外链高精硬表面超跑',
    urls: [],
    yawOffset: 0,
    proceduralCharId: 'bumblebee',
  },
  ...FORGE_CHARACTER_ROSTER.filter((ch) => ch.id !== 'optimus').map((ch) => ({
    id: `${ch.id}_alt`,
    slot: 'A' as const,
    label: `${ch.shortLabel} · ${ch.altLabel}`,
    subtitle: `2,480件 · ${ch.gaitLabel}`,
    urls: [],
    yawOffset: 0,
    proceduralCharId: ch.id,
  })),
  {
    id: 'milktruck',
    slot: 'A',
    label: 'Peterbilt 379 重装卡车 (程序化)',
    subtitle: '2,480件 零外链烈焰长头重卡',
    urls: [],
    yawOffset: 0,
    proceduralCharId: 'optimus',
  },
];

export const FORM_B_PRESETS: GlbPresetOption[] = [
  {
    id: 'xbot_prime',
    slot: 'B',
    label: 'Optimus 统帅机甲 (程序化)',
    subtitle: '2,480件 零外链清漆钛合金统帅',
    urls: [],
    yawOffset: 0,
    proceduralCharId: 'optimus',
  },
  ...FORGE_CHARACTER_ROSTER.filter((ch) => ch.id !== 'optimus').map((ch) => ({
    id: `${ch.id}_mecha`,
    slot: 'B' as const,
    label: `${ch.shortLabel} · ${ch.mechaLabel}`,
    subtitle: `2,480件 守恒机甲态`,
    urls: [],
    yawOffset: 0,
    proceduralCharId: ch.id,
  })),
  {
    id: 'vanguard_soldier',
    slot: 'B',
    label: 'Superion 大无畏统帅 (程序化)',
    subtitle: '2,480件 零外链空天合体机甲',
    urls: [],
    yawOffset: 0,
    proceduralCharId: 'superion',
  },
];

export interface WavefrontUniformPack {
  uTfProgress: { value: number };
  uTfBoundsMin: { value: THREE.Vector3 };
  uTfBoundsInvSize: { value: THREE.Vector3 };
  uTfCharSpan: { value: number };
  uTfIsFormB: { value: number };
}

export interface CalibratedGlbAsset {
  root: THREE.Group;
  mixer: THREE.AnimationMixer | null;
  wheelNodes: THREE.Object3D[];
  boundsMin: THREE.Vector3;
  boundsMax: THREE.Vector3;
  boundsSize: THREE.Vector3;
  uniforms: WavefrontUniformPack;
  meshCount: number;
  triangleCount: number;
  sourceLabel: string;
  dispose: () => void;
}

export interface BakedShardTextures {
  tPosA: THREE.DataTexture;
  tNormA: THREE.DataTexture;
  tColorA: THREE.DataTexture;
  tPosB: THREE.DataTexture;
  tNormB: THREE.DataTexture;
  tColorB: THREE.DataTexture;
  dispose: () => void;
}

let sharedGltfLoader: GLTFLoader | null = null;

function getGltfLoader(): GLTFLoader {
  if (!sharedGltfLoader) {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath(`${import.meta.env.BASE_URL}iron/draco/gltf/`);
    dracoLoader.preload();

    const loader = new GLTFLoader();
    loader.setCrossOrigin('anonymous');
    loader.setDRACOLoader(dracoLoader);
    sharedGltfLoader = loader;
  }
  return sharedGltfLoader;
}

export async function loadPresetOrProceduralGltf(
  preset: GlbPresetOption,
  onStatus?: (msg: string) => void
): Promise<{ gltf: GLTF; resolvedUrl: string }> {
  if (preset.proceduralCharId) {
    onStatus?.(`正在锻造 ${preset.label}...`);
    const bps = getCharacterBlueprints(preset.proceduralCharId);
    const { scene, animations } = buildProceduralCharacterSceneForGlb(
      bps,
      preset.slot === 'A' ? 'alt' : 'mecha',
      preset.proceduralCharId
    );
    const syntheticGltf = {
      scene,
      scenes: [scene],
      animations,
      cameras: [],
      asset: {},
      parser: {} as GLTF['parser'],
      userData: {},
    } as unknown as GLTF;
    return { gltf: syntheticGltf, resolvedUrl: `procedural://${preset.id}` };
  }
  return loadGlbWithFallback(preset.urls, onStatus);
}

export async function loadGlbWithFallback(
  urls: string[],
  onStatus?: (msg: string) => void
): Promise<{ gltf: GLTF; resolvedUrl: string }> {
  const loader = getGltfLoader();
  let lastError: unknown = null;

  for (let i = 0; i < urls.length; i++) {
    const url = urls[i];
    try {
      onStatus?.(`正在通过 GLTFLoader 加载资产 (${i + 1}/${urls.length})...`);
      const gltf = await new Promise<GLTF>((resolve, reject) => {
        loader.load(url, resolve, undefined, reject);
      });
      return { gltf, resolvedUrl: url };
    } catch (err) {
      lastError = err;
    }
  }

  throw new Error(
    `GLB 加载失败: ${lastError instanceof Error ? lastError.message : String(lastError)}`
  );
}

export async function loadGlbFromLocalFile(file: File): Promise<GLTF> {
  const buffer = await file.arrayBuffer();
  const loader = getGltfLoader();
  return new Promise<GLTF>((resolve, reject) => {
    loader.parse(buffer, '', resolve, reject);
  });
}

// Shared GLSL 3D Simplex Noise injected into native `.glb` PBR shaders via `onBeforeCompile`
export const GLSL_SIMPLEX_NOISE_3D = /* glsl */ `
vec3 tfMod289_3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 tfMod289_4(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 tfPermute(vec4 x) { return tfMod289_4(((x * 34.0) + 1.0) * x); }
vec4 tfTaylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float tfSnoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = tfMod289_3(i);
  vec4 p = tfPermute(tfPermute(tfPermute(
      i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = tfTaylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`;

interface ArmorLiveryConfig {
  enabled: boolean;
  localMin: THREE.Vector3;
  localInvSize: THREE.Vector3;
}

function evaluateCyberKnightRestLivery(
  lx: number,
  ly: number,
  lz: number,
  outRgb: [number, number, number]
): boolean {
  const ax = Math.abs(lx - 0.5);

  // Glowing cyan electronic eyes on head rest-pose coordinates
  if (ly >= 0.914 && ly <= 0.94 && ax >= 0.008 && ax <= 0.039 && lz >= 0.66) {
    outRgb[0] = 0.02;
    outRgb[1] = 0.78;
    outRgb[2] = 0.98;
    return true;
  }

  // Head helmet & brushed silver faceplate
  if (ly > 0.875) {
    if (ly <= 0.916 && ax <= 0.046 && lz >= 0.6) {
      // Brushed silver battlemask faceplate
      outRgb[0] = 0.58;
      outRgb[1] = 0.64;
      outRgb[2] = 0.72;
    } else {
      // Royal sapphire blue commander helmet
      outRgb[0] = 0.012;
      outRgb[1] = 0.058;
      outRgb[2] = 0.28;
    }
    return false;
  }

  // Chest & shoulder pauldrons: Flame Crimson Clearcoat
  if (ly >= 0.65 && ly <= 0.858 && ax < 0.235) {
    outRgb[0] = 0.56;
    outRgb[1] = 0.012;
    outRgb[2] = 0.028;
    return false;
  }

  // Forearm gauntlets & lower shin greaves: Royal Sapphire Blue Clearcoat
  if ((ly >= 0.65 && ly <= 0.86 && ax > 0.3) || (ly >= 0.035 && ly <= 0.275)) {
    outRgb[0] = 0.012;
    outRgb[1] = 0.058;
    outRgb[2] = 0.28;
    return false;
  }

  // Outer hip / thigh flame accent plates
  if (ly >= 0.42 && ly <= 0.52 && ax > 0.065) {
    outRgb[0] = 0.48;
    outRgb[1] = 0.012;
    outRgb[2] = 0.024;
    return false;
  }

  // Primary chassis: Dark Chrome Titanium (#1f2837 linear)
  outRgb[0] = 0.016;
  outRgb[1] = 0.024;
  outRgb[2] = 0.042;
  return false;
}

function injectPlanckWavefrontShader(
  mat: THREE.MeshPhysicalMaterial,
  uniforms: WavefrontUniformPack,
  slotKey: string,
  livery?: ArmorLiveryConfig
): void {
  const liveryTag = livery?.enabled ? 'livery1' : 'livery0';
  mat.customProgramCacheKey = () => `tf-planck-wavefront-v2-${slotKey}-${liveryTag}-${mat.uuid}`;
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTfProgress = uniforms.uTfProgress;
    shader.uniforms.uTfBoundsMin = uniforms.uTfBoundsMin;
    shader.uniforms.uTfBoundsInvSize = uniforms.uTfBoundsInvSize;
    shader.uniforms.uTfCharSpan = uniforms.uTfCharSpan;
    shader.uniforms.uTfIsFormB = uniforms.uTfIsFormB;
    shader.uniforms.uTfArmorLivery = { value: livery?.enabled ? 1.0 : 0.0 };
    shader.uniforms.uTfLocalMin = {
      value: livery ? livery.localMin.clone() : new THREE.Vector3(-1, 0, -1),
    };
    shader.uniforms.uTfLocalInvSize = {
      value: livery ? livery.localInvSize.clone() : new THREE.Vector3(0.5, 0.5, 0.5),
    };

    shader.vertexShader =
      `varying vec3 vTfWorldPos;\nvarying vec3 vTfRestPos;\n` +
      shader.vertexShader
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>\nvTfRestPos = position;`
        )
        .replace(
          '#include <project_vertex>',
          `vTfWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#include <project_vertex>`
        );

    shader.fragmentShader =
      `
      uniform float uTfProgress;
      uniform vec3 uTfBoundsMin;
      uniform vec3 uTfBoundsInvSize;
      uniform float uTfCharSpan;
      uniform float uTfIsFormB;
      uniform float uTfArmorLivery;
      uniform vec3 uTfLocalMin;
      uniform vec3 uTfLocalInvSize;
      varying vec3 vTfWorldPos;
      varying vec3 vTfRestPos;
      ${GLSL_SIMPLEX_NOISE_3D}
      ` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
          #include <color_fragment>
          float tfIsCyberEye = 0.0;
          if (uTfArmorLivery > 0.5) {
            vec3 tfLoc = clamp((vTfRestPos - uTfLocalMin) * uTfLocalInvSize, 0.0, 1.0);
            float tfAx = abs(tfLoc.x - 0.5);
            if (tfLoc.y >= 0.914 && tfLoc.y <= 0.940 && tfAx >= 0.008 && tfAx <= 0.039 && tfLoc.z >= 0.66) {
              diffuseColor.rgb = vec3(0.02, 0.80, 1.0);
              tfIsCyberEye = 1.0;
            } else if (tfLoc.y > 0.875) {
              if (tfLoc.y <= 0.916 && tfAx <= 0.046 && tfLoc.z >= 0.60) {
                // Brushed silver battlemask faceplate
                diffuseColor.rgb = vec3(0.58, 0.64, 0.72);
              } else {
                // Royal sapphire blue commander helmet
                diffuseColor.rgb = vec3(0.012, 0.058, 0.28);
              }
            } else if (tfLoc.y >= 0.65 && tfLoc.y <= 0.858 && tfAx < 0.235) {
              // Chest & shoulder pauldrons: Flame Crimson Clearcoat
              diffuseColor.rgb = vec3(0.56, 0.012, 0.028);
            } else if ((tfLoc.y >= 0.65 && tfLoc.y <= 0.86 && tfAx > 0.30) || (tfLoc.y >= 0.035 && tfLoc.y <= 0.275)) {
              // Forearm gauntlets & lower shin greaves: Royal Sapphire Blue Clearcoat
              diffuseColor.rgb = vec3(0.012, 0.058, 0.28);
            } else if (tfLoc.y >= 0.42 && tfLoc.y <= 0.52 && tfAx > 0.065) {
              // Outer hip / thigh flame accent plates
              diffuseColor.rgb = vec3(0.48, 0.012, 0.024);
            } else {
              // Dark Chrome Titanium Master Armor
              diffuseColor.rgb = vec3(0.016, 0.024, 0.042);
            }
          }
          `
        )
        .replace(
          '#include <emissivemap_fragment>',
          `
          #include <emissivemap_fragment>
          if (tfIsCyberEye > 0.5) {
            totalEmissiveRadiance += vec3(0.0, 1.95, 2.55);
          }
          {
            float tfNY = clamp((vTfWorldPos.y - uTfBoundsMin.y) * uTfBoundsInvSize.y, 0.0, 1.0);
            float tfNZ = clamp((vTfWorldPos.z - uTfBoundsMin.z) * uTfBoundsInvSize.z, 0.0, 1.0);

            if (uTfIsFormB < 0.5) {
              // Form A (Vehicle): progressive nose (+Z) -> tail (-Z) 3D noise peel across [0.00, 0.35]
              if (uTfProgress > 0.356) {
                discard;
              }
              if (uTfProgress > 0.0004) {
                float tfField = tfNZ * 0.88 + tfNY * 0.12 + tfSnoise(vTfWorldPos * 2.2) * 0.09;
                float cutThreshold = mix(1.14, -0.14, clamp(uTfProgress / 0.35, 0.0, 1.0));
                if (tfField > cutThreshold) {
                  discard;
                }
                float distMeters = (cutThreshold - tfField) * uTfCharSpan;
                if (distMeters < 0.11) {
                  float edgeHeat = 1.0 - smoothstep(0.0, 0.11, distMeters);
                  // Ionized violet #9d4edd -> incandescent white-gold #fff3b0 plasma cut
                  vec3 violetPlasma = vec3(0.48, 0.11, 0.88);
                  vec3 goldCore = vec3(1.0, 0.92, 0.50);
                  vec3 plasmaCol = mix(violetPlasma, goldCore, smoothstep(0.30, 0.95, edgeHeat));
                  totalEmissiveRadiance += plasmaCol * (edgeHeat * edgeHeat * 2.45 + edgeHeat * 0.80);
                }
              }
            } else {
              // Form B (Mecha): progressive feet (minY) -> head (maxY) 3D noise lock-in across [0.65, 1.00]
              if (uTfProgress < 0.646) {
                discard;
              }
              if (uTfProgress < 0.998) {
                float tfField = tfNY * 0.93 + tfNZ * 0.07 + tfSnoise(vTfWorldPos * 2.2) * 0.08;
                float lockThreshold = mix(-0.14, 1.14, clamp((uTfProgress - 0.65) / 0.35, 0.0, 1.0));
                if (tfField > lockThreshold) {
                  discard;
                }
                float distMeters = (lockThreshold - tfField) * uTfCharSpan;
                if (distMeters < 0.11) {
                  float edgeHeat = 1.0 - smoothstep(0.0, 0.11, distMeters);
                  vec3 violetPlasma = vec3(0.48, 0.11, 0.88);
                  vec3 goldCore = vec3(1.0, 0.92, 0.50);
                  vec3 plasmaCol = mix(violetPlasma, goldCore, smoothstep(0.30, 0.95, edgeHeat));
                  totalEmissiveRadiance += plasmaCol * (edgeHeat * edgeHeat * 2.45 + edgeHeat * 0.80);
                }
              }
            }
          }
          `
        )
        .replace(
          '#include <opaque_fragment>',
          `
          // Soft-knee specular rolloff on non-emissive outgoingLight (including clearcoatSpecularDirect!)
          // keeps clearcoat & metal highlights razor-sharp strictly below the 0.88 bloom threshold,
          // while preserving full HDR (> 2.5) on 3000K plasma cuts and emissive optics!
          vec3 tfSurfaceLight = max(vec3(0.0), outgoingLight - totalEmissiveRadiance);
          tfSurfaceLight = tfSurfaceLight / (vec3(1.0) + tfSurfaceLight * 1.48);
          outgoingLight = tfSurfaceLight + totalEmissiveRadiance;
          #include <opaque_fragment>
          `
        );
  };
}

/**
 * Computes exact posed world-space bounding box across both regular Mesh and SkinnedMesh vertices.
 */
export function computePosedWorldBounds(root: THREE.Object3D): THREE.Box3 {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3();
  const v = new THREE.Vector3();

  root.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    const pos = mesh.geometry?.getAttribute('position');
    if (!pos || pos.count === 0) return;

    const skinned = (mesh as THREE.SkinnedMesh).isSkinnedMesh
      ? (mesh as THREE.SkinnedMesh)
      : null;

    // Sample up to ~2,400 vertices per mesh for sub-millimeter precision in < 1ms
    const stride = Math.max(1, Math.floor(pos.count / 2400));
    for (let i = 0; i < pos.count; i += stride) {
      if (skinned) {
        skinned.getVertexPosition(i, v);
      } else {
        v.fromBufferAttribute(pos, i);
      }
      v.applyMatrix4(mesh.matrixWorld);
      if (Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z)) {
        box.expandByPoint(v);
      }
    }
    // Always include last vertex
    const last = pos.count - 1;
    if (skinned) skinned.getVertexPosition(last, v);
    else v.fromBufferAttribute(pos, last);
    v.applyMatrix4(mesh.matrixWorld);
    if (Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.z)) {
      box.expandByPoint(v);
    }
  });

  if (box.isEmpty()) {
    box.set(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 2, 1));
  }
  return box;
}

/**
 * Attaches sculpted glowing cyan electronic eye lenses onto Mixamo eye bones (`mixamorigLeftEye` / `RightEye`)
 * when calibrating an untextured humanoid SkinnedMesh (`Xbot.glb`) so electronic optics track skeletal head motion.
 */
function attachCyberKnightOpticsIfPresent(model: THREE.Object3D): void {
  let leftEyeBone: THREE.Object3D | null = null;
  let rightEyeBone: THREE.Object3D | null = null;
  let hasBetaSurface = false;

  model.traverse((obj) => {
    if (/^mixamorig:?LeftEye$/i.test(obj.name)) leftEyeBone = obj;
    if (/^mixamorig:?RightEye$/i.test(obj.name)) rightEyeBone = obj;
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      const mat = Array.isArray(m.material) ? m.material[0] : m.material;
      if (/beta_highlimbs|beta_joints/i.test(`${mat?.name || ''} ${m.name || ''}`)) {
        hasBetaSurface = true;
      }
    }
  });

  if (!hasBetaSurface || (!leftEyeBone && !rightEyeBone)) return;

  const makeEyeMesh = (name: string, tiltSign: number): THREE.Mesh => {
    // Bone local units in Xbot Armature are centimeters (Armature scale = 0.01)
    const eyeShape = new THREE.Shape();
    eyeShape.moveTo(-1.35, -0.32);
    eyeShape.lineTo(1.35, -0.18);
    eyeShape.lineTo(1.15, 0.44);
    eyeShape.lineTo(-1.18, 0.36);
    eyeShape.closePath();

    const eyeGeo = new THREE.ExtrudeGeometry(eyeShape, {
      depth: 0.72,
      bevelEnabled: true,
      bevelThickness: 0.16,
      bevelSize: 0.14,
      bevelSegments: 2,
    });
    eyeGeo.center();

    const eyeMat = new THREE.MeshStandardMaterial({
      name: 'CyberOpticEye_MAT',
      color: new THREE.Color('#00e5ff'),
      emissive: new THREE.Color('#00d8ff'),
      emissiveIntensity: 2.1,
      metalness: 0.92,
      roughness: 0.16,
    });

    const mesh = new THREE.Mesh(eyeGeo, eyeMat);
    mesh.name = name;
    mesh.position.set(0, 0.18, 1.05);
    mesh.rotation.set(0, tiltSign * 0.16, -tiltSign * 0.11);
    return mesh;
  };

  if (leftEyeBone && !(leftEyeBone as THREE.Object3D).getObjectByName('CyberOpticEye_L')) {
    (leftEyeBone as THREE.Object3D).add(makeEyeMesh('CyberOpticEye_L', 1));
  }
  if (rightEyeBone && !(rightEyeBone as THREE.Object3D).getObjectByName('CyberOpticEye_R')) {
    (rightEyeBone as THREE.Object3D).add(makeEyeMesh('CyberOpticEye_R', -1));
  }
}

/**
 * Performs Industrial Spatial & Clearcoat Material Calibration on any loaded `.glb`:
 * - Grounds `minY = 0`, centers `centerX = 0, centerZ = 0`
 * - Scales Form A (Vehicle) to length `5.2m`, Form B (Mecha) to height `5.8m`
 * - Upgrades untextured humanoid `SkinnedMesh` (`Xbot.glb`) to Dark Chrome Titanium Master Armor
 *   (`metalness: 0.92, roughness: 0.22`) + Chest/Shoulder Flame Red & Royal Blue Clearcoat + Glowing Cyan Eyes
 * - Injects synchronized Planck blackbody plasma wavefront shader (`onBeforeCompile`)
 */
export function calibrateGlbModel(params: {
  gltf: GLTF;
  slot: 'A' | 'B';
  yawOffset: number;
  isSoftwareGl: boolean;
  sourceLabel: string;
}): CalibratedGlbAsset {
  const { gltf, slot, yawOffset, isSoftwareGl, sourceLabel } = params;
  const outerRoot = new THREE.Group();
  outerRoot.name = `CalibratedForm_${slot}`;

  const model = gltf.scene;
  outerRoot.add(model);

  if (slot === 'B') {
    attachCyberKnightOpticsIfPresent(model);
  }

  // 1. Initialize skeletal / wheel AnimationMixer first so posed bounds are exact
  let mixer: THREE.AnimationMixer | null = null;
  if (gltf.animations && gltf.animations.length > 0) {
    mixer = new THREE.AnimationMixer(model);
    const preferred =
      slot === 'B'
        ? gltf.animations.find((c) => /^idle$/i.test(c.name)) ||
          gltf.animations.find((c) => /idle|stand/i.test(c.name)) ||
          gltf.animations[0]
        : gltf.animations.find((c) => /wheel|drive|run/i.test(c.name)) || null;

    if (preferred) {
      const action = mixer.clipAction(preferred);
      action.play();
      mixer.update(0.02);
    }
  }

  // 2. Initial orientation check (auto-align vehicle horizontal axis to highway Z if sideways)
  model.rotation.set(0, yawOffset, 0);
  const rawBox = computePosedWorldBounds(outerRoot);
  const rawSize = rawBox.getSize(new THREE.Vector3());

  if (slot === 'A' && rawSize.x > rawSize.z * 1.18) {
    model.rotation.y += Math.PI * 0.5;
  }

  // Re-measure after orientation alignment
  const orientedBox = computePosedWorldBounds(outerRoot);
  const orientedSize = orientedBox.getSize(new THREE.Vector3());

  // 3. Uniform industrial scale: Vehicle length = 5.2m, Mecha height = 5.8m
  const currentSpan =
    slot === 'A'
      ? Math.max(orientedSize.z, orientedSize.x, 0.01)
      : Math.max(orientedSize.y, 0.01);
  const targetSpan = slot === 'A' ? TARGET_VEHICLE_LENGTH : TARGET_MECHA_HEIGHT;
  const scaleFactor = targetSpan / currentSpan;
  model.scale.multiplyScalar(scaleFactor);

  // 4. Recompute scaled world bounds and force centerX = 0, centerZ = 0, minY = 0
  const scaledBox = computePosedWorldBounds(outerRoot);
  const scaledCenter = scaledBox.getCenter(new THREE.Vector3());
  model.position.x -= scaledCenter.x;
  model.position.z -= scaledCenter.z;
  model.position.y -= scaledBox.min.y;

  const finalBox = computePosedWorldBounds(outerRoot);
  const finalSize = finalBox.getSize(new THREE.Vector3());

  const uniforms: WavefrontUniformPack = {
    uTfProgress: { value: 0 },
    uTfBoundsMin: { value: finalBox.min.clone() },
    uTfBoundsInvSize: {
      value: new THREE.Vector3(
        1 / Math.max(0.05, finalSize.x),
        1 / Math.max(0.05, finalSize.y),
        1 / Math.max(0.05, finalSize.z)
      ),
    },
    uTfCharSpan: {
      value: slot === 'A' ? Math.max(3.2, finalSize.z * 0.78) : Math.max(3.6, finalSize.y * 0.72),
    },
    uTfIsFormB: { value: slot === 'B' ? 1.0 : 0.0 },
  };

  // 5. Collect spinning wheel nodes & upgrade materials to Clearcoat MeshPhysicalMaterial
  const wheelNodes: THREE.Object3D[] = [];
  const createdMaterials: THREE.Material[] = [];
  const upgradedMap = new Map<string, THREE.MeshPhysicalMaterial>();

  let meshCount = 0;
  let triangleCount = 0;

  model.traverse((obj) => {
    if (
      slot === 'A' &&
      /^wheel_(fl|fr|rl|rr)$/i.test(obj.name) &&
      !wheelNodes.includes(obj)
    ) {
      wheelNodes.push(obj);
    }

    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    meshCount++;
    mesh.castShadow = !isSoftwareGl;
    mesh.receiveShadow = !isSoftwareGl;
    mesh.frustumCulled = false;

    const geo = mesh.geometry;
    if (geo) {
      const idxCount = geo.index ? geo.index.count : geo.getAttribute('position')?.count || 0;
      triangleCount += Math.floor(idxCount / 3);
    }

    const isSkinned = Boolean((mesh as THREE.SkinnedMesh).isSkinnedMesh);

    const upgradeSingle = (srcMat: THREE.Material): THREE.MeshPhysicalMaterial => {
      const std = srcMat as THREE.MeshStandardMaterial;
      const matName = `${srcMat.name || ''} ${mesh.name || ''}`.toLowerCase();
      const isCyberOptic = /cyberopticeye/i.test(matName);
      const isXbotJoints = slot === 'B' && isSkinned && !std.map && /beta_joints/i.test(matName);
      const isXbotArmorSurface =
        slot === 'B' && isSkinned && !std.map && !isXbotJoints && !isCyberOptic;

      let liveryConfig: ArmorLiveryConfig | undefined;
      if (isXbotArmorSurface && geo) {
        geo.computeBoundingBox();
        const lb = geo.boundingBox || new THREE.Box3(new THREE.Vector3(-1, 0, -0.2), new THREE.Vector3(1, 1.8, 0.2));
        const lSize = lb.getSize(new THREE.Vector3());
        liveryConfig = {
          enabled: true,
          localMin: lb.min.clone(),
          localInvSize: new THREE.Vector3(
            1 / Math.max(1e-4, lSize.x),
            1 / Math.max(1e-4, lSize.y),
            1 / Math.max(1e-4, lSize.z)
          ),
        };
      }

      const cacheKey = `${srcMat.uuid}:${isXbotArmorSurface ? mesh.uuid : isXbotJoints ? 'joints' : isCyberOptic ? 'optic' : 'base'}`;
      const cached = upgradedMap.get(cacheKey);
      if (cached) return cached;

      const isTireRubber = /tire|rubber|carpet|leather/i.test(matName);
      const isGlass =
        Boolean(std.transparent && (std.opacity ?? 1) < 0.92) || /glass|window/i.test(matName);
      const isLightOrOptic =
        isCyberOptic ||
        /taillight_glass|turn_signal_led|visor/i.test(matName) ||
        /^leds$/i.test(mesh.name || '');

      const baseColor = std.color ? std.color.clone() : new THREE.Color(0x9aa4b2);
      if (/body_color/i.test(matName)) {
        baseColor.set('#b80a20');
      } else if (isXbotJoints) {
        // Deep gunmetal titanium skeletal frame
        baseColor.set('#141c28');
      } else if (isXbotArmorSurface) {
        // Dark chrome titanium master armor base
        baseColor.set('#1f2837');
      }

      const targetMetalness = isXbotArmorSurface || isXbotJoints
        ? 0.92
        : isTireRubber
          ? 0.08
          : isGlass
            ? 0.12
            : clamp(std.metalness ?? (slot === 'B' ? 0.78 : 0.46), 0.28, 0.92);

      const targetRoughness = isXbotArmorSurface
        ? 0.22
        : isXbotJoints
          ? 0.24
          : isTireRubber
            ? 0.78
            : isGlass
              ? 0.08
              : clamp(std.roughness ?? 0.24, 0.12, 0.42);

      const phys = new THREE.MeshPhysicalMaterial({
        name: srcMat.name,
        color: std.map ? new THREE.Color(0xffffff).multiply(baseColor) : baseColor,
        map: std.map || null,
        normalMap: std.normalMap || null,
        normalScale: std.normalScale ? std.normalScale.clone() : new THREE.Vector2(1, 1),
        roughnessMap: std.roughnessMap || null,
        metalnessMap: std.metalnessMap || null,
        aoMap: std.aoMap || null,
        emissiveMap: std.emissiveMap || null,
        emissive: std.emissive ? std.emissive.clone() : new THREE.Color(0x000000),
        emissiveIntensity: std.emissiveIntensity ?? 1.0,
        vertexColors: Boolean(std.vertexColors),
        transparent: isGlass ? true : Boolean(std.transparent),
        opacity: isGlass ? Math.max(0.38, std.opacity ?? 0.52) : (std.opacity ?? 1.0),
        side: THREE.DoubleSide,
        metalness: targetMetalness,
        roughness: targetRoughness,
        envMapIntensity: isTireRubber ? 0.55 : isGlass ? 0.95 : isXbotArmorSurface ? 1.95 : 1.8,
        clearcoat: isTireRubber ? 0.05 : isXbotJoints ? 0.65 : 0.94,
        clearcoatRoughness: isTireRubber ? 0.45 : isXbotArmorSurface ? 0.06 : 0.08,
      });

      if (liveryConfig) {
        phys.userData.tfArmorLivery = liveryConfig;
      }

      if (isGlass) {
        phys.depthWrite = false;
      }

      if (isLightOrOptic) {
        if (/taillight|red|turn/i.test(matName)) {
          phys.emissive.set('#ff2a18');
          phys.emissiveIntensity = 1.65;
        } else {
          phys.emissive.set('#00e5ff');
          phys.emissiveIntensity = isCyberOptic ? 2.15 : 1.55;
        }
      }

      injectPlanckWavefrontShader(phys, uniforms, slot, liveryConfig);
      upgradedMap.set(cacheKey, phys);
      createdMaterials.push(phys);
      return phys;
    };

    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map(upgradeSingle);
    } else if (mesh.material) {
      mesh.material = upgradeSingle(mesh.material);
    }
  });

  return {
    root: outerRoot,
    mixer,
    wheelNodes,
    boundsMin: finalBox.min.clone(),
    boundsMax: finalBox.max.clone(),
    boundsSize: finalSize.clone(),
    uniforms,
    meshCount,
    triangleCount,
    sourceLabel,
    dispose: () => {
      if (mixer) mixer.stopAllAction();
      for (const m of createdMaterials) m.dispose();
      model.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry?.dispose();
        }
      });
    },
  };
}

interface TexturePixelCache {
  width: number;
  height: number;
  data: Uint8ClampedArray;
  flipY: boolean;
}

function srgbByteToLinear(byte: number): number {
  const c = byte / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function extractTexturePixels(tex: THREE.Texture | null | undefined): TexturePixelCache | null {
  if (!tex || !tex.image) return null;
  const img = tex.image as HTMLImageElement | HTMLCanvasElement | ImageBitmap;
  const rawW = (img as { width?: number }).width || 0;
  const rawH = (img as { height?: number }).height || 0;
  if (rawW <= 0 || rawH <= 0) return null;

  const w = Math.min(256, rawW);
  const h = Math.min(256, rawH);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(img as CanvasImageSource, 0, 0, w, h);
    const imageData = ctx.getImageData(0, 0, w, h);
    return {
      width: w,
      height: h,
      data: imageData.data,
      flipY: Boolean(tex.flipY),
    };
  } catch {
    return null;
  }
}

function sampleTextureLinearRgb(
  cache: TexturePixelCache,
  u: number,
  v: number,
  out: [number, number, number]
): void {
  let uu = u - Math.floor(u);
  let vv = v - Math.floor(v);
  if (uu < 0) uu += 1;
  if (vv < 0) vv += 1;
  if (cache.flipY) vv = 1 - vv;

  const px = Math.min(cache.width - 1, Math.max(0, Math.floor(uu * cache.width)));
  const py = Math.min(cache.height - 1, Math.max(0, Math.floor(vv * cache.height)));
  const idx = (py * cache.width + px) * 4;
  out[0] = srgbByteToLinear(cache.data[idx]);
  out[1] = srgbByteToLinear(cache.data[idx + 1]);
  out[2] = srgbByteToLinear(cache.data[idx + 2]);
}

interface SingleModelSamples {
  posField: Float32Array; // 4 * SHARD_COUNT: px, py, pz, field
  normMetal: Float32Array; // 4 * SHARD_COUNT: nx, ny, nz, metalness
  colorSeed: Float32Array; // 4 * SHARD_COUNT: r, g, b, seed
}

/**
 * Area-weighted CDF surface sampler + Offscreen UV Texture RGB reader +
 * Cylindrical Spiral Spatial Sort (`sortKey = floor(normalizedY * 50) * 100 + atan2(z, x)`).
 */
function sampleCalibratedModel48k(asset: CalibratedGlbAsset): SingleModelSamples {
  asset.root.updateMatrixWorld(true);
  const isFormB = asset.uniforms.uTfIsFormB.value > 0.5;

  // Collect world-posed triangles across all sub-meshes
  const triVerts: number[] = []; // 9 floats per tri
  const triRestNormCoords: number[] = []; // 9 floats per tri (normalized rest [0,1]^3 when livery enabled, else -1)
  const triNorms: number[] = []; // 9 floats per tri
  const triUvs: number[] = []; // 6 floats per tri
  const triMatIdx: number[] = [];
  const areasList: number[] = [];

  interface MatBakeRecord {
    r: number;
    g: number;
    b: number;
    metalness: number;
    texCache: TexturePixelCache | null;
    livery: ArmorLiveryConfig | null;
  }
  const matRecords: MatBakeRecord[] = [];
  const matCacheMap = new Map<THREE.Material, number>();
  const texCacheMap = new Map<THREE.Texture, TexturePixelCache | null>();

  const getMatRecordIdx = (mat: THREE.Material | undefined): number => {
    if (!mat) {
      matRecords.push({ r: 0.45, g: 0.48, b: 0.54, metalness: 0.7, texCache: null, livery: null });
      return matRecords.length - 1;
    }
    const existing = matCacheMap.get(mat);
    if (existing !== undefined) return existing;

    const std = mat as THREE.MeshPhysicalMaterial;
    const col = std.color || new THREE.Color(0.6, 0.64, 0.7);
    let texCache: TexturePixelCache | null = null;
    if (std.map) {
      if (texCacheMap.has(std.map)) {
        texCache = texCacheMap.get(std.map) || null;
      } else {
        texCache = extractTexturePixels(std.map);
        texCacheMap.set(std.map, texCache);
      }
    }
    const livery = (std.userData?.tfArmorLivery as ArmorLiveryConfig | undefined) || null;
    const idx = matRecords.length;
    matRecords.push({
      r: col.r,
      g: col.g,
      b: col.b,
      metalness: std.metalness ?? 0.7,
      texCache,
      livery,
    });
    matCacheMap.set(mat, idx);
    return idx;
  };

  const pA = new THREE.Vector3();
  const pB = new THREE.Vector3();
  const pC = new THREE.Vector3();
  const rA = new THREE.Vector3();
  const rB = new THREE.Vector3();
  const rC = new THREE.Vector3();
  const nA = new THREE.Vector3();
  const nB = new THREE.Vector3();
  const nC = new THREE.Vector3();
  const edge1 = new THREE.Vector3();
  const edge2 = new THREE.Vector3();
  const faceCross = new THREE.Vector3();
  const normalMat = new THREE.Matrix3();

  asset.root.traverse((obj) => {
    if (!(obj as THREE.Mesh).isMesh) return;
    const mesh = obj as THREE.Mesh;
    const geo = mesh.geometry;
    const posAttr = geo?.getAttribute('position');
    if (!posAttr || posAttr.count < 3) return;

    const normAttr = geo.getAttribute('normal');
    const uvAttr = geo.getAttribute('uv');
    const indexAttr = geo.index;
    const skinned = (mesh as THREE.SkinnedMesh).isSkinnedMesh
      ? (mesh as THREE.SkinnedMesh)
      : null;

    normalMat.getNormalMatrix(mesh.matrixWorld);

    const groups =
      geo.groups && geo.groups.length > 0
        ? geo.groups
        : [
            {
              start: 0,
              count: indexAttr ? indexAttr.count : posAttr.count,
              materialIndex: 0,
            },
          ];

    for (const grp of groups) {
      const mat = Array.isArray(mesh.material)
        ? mesh.material[grp.materialIndex || 0]
        : mesh.material;
      const matRecIdx = getMatRecordIdx(mat);
      const livery = matRecords[matRecIdx]?.livery || null;

      const end = grp.start + grp.count;
      for (let k = grp.start; k + 2 < end; k += 3) {
        const i0 = indexAttr ? indexAttr.getX(k) : k;
        const i1 = indexAttr ? indexAttr.getX(k + 1) : k + 1;
        const i2 = indexAttr ? indexAttr.getX(k + 2) : k + 2;

        rA.fromBufferAttribute(posAttr, i0);
        rB.fromBufferAttribute(posAttr, i1);
        rC.fromBufferAttribute(posAttr, i2);

        if (skinned) {
          skinned.getVertexPosition(i0, pA);
          skinned.getVertexPosition(i1, pB);
          skinned.getVertexPosition(i2, pC);
        } else {
          pA.copy(rA);
          pB.copy(rB);
          pC.copy(rC);
        }
        pA.applyMatrix4(mesh.matrixWorld);
        pB.applyMatrix4(mesh.matrixWorld);
        pC.applyMatrix4(mesh.matrixWorld);

        edge1.subVectors(pB, pA);
        edge2.subVectors(pC, pA);
        faceCross.crossVectors(edge1, edge2);
        const area = 0.5 * faceCross.length();
        if (!(area > 1e-9)) continue;

        if (normAttr && !skinned) {
          nA.fromBufferAttribute(normAttr, i0).applyMatrix3(normalMat).normalize();
          nB.fromBufferAttribute(normAttr, i1).applyMatrix3(normalMat).normalize();
          nC.fromBufferAttribute(normAttr, i2).applyMatrix3(normalMat).normalize();
        } else {
          faceCross.normalize();
          nA.copy(faceCross);
          nB.copy(faceCross);
          nC.copy(faceCross);
        }

        triVerts.push(pA.x, pA.y, pA.z, pB.x, pB.y, pB.z, pC.x, pC.y, pC.z);
        if (livery) {
          triRestNormCoords.push(
            clamp01((rA.x - livery.localMin.x) * livery.localInvSize.x),
            clamp01((rA.y - livery.localMin.y) * livery.localInvSize.y),
            clamp01((rA.z - livery.localMin.z) * livery.localInvSize.z),
            clamp01((rB.x - livery.localMin.x) * livery.localInvSize.x),
            clamp01((rB.y - livery.localMin.y) * livery.localInvSize.y),
            clamp01((rB.z - livery.localMin.z) * livery.localInvSize.z),
            clamp01((rC.x - livery.localMin.x) * livery.localInvSize.x),
            clamp01((rC.y - livery.localMin.y) * livery.localInvSize.y),
            clamp01((rC.z - livery.localMin.z) * livery.localInvSize.z)
          );
        } else {
          triRestNormCoords.push(-1, -1, -1, -1, -1, -1, -1, -1, -1);
        }
        triNorms.push(nA.x, nA.y, nA.z, nB.x, nB.y, nB.z, nC.x, nC.y, nC.z);

        if (uvAttr) {
          triUvs.push(
            uvAttr.getX(i0),
            uvAttr.getY(i0),
            uvAttr.getX(i1),
            uvAttr.getY(i1),
            uvAttr.getX(i2),
            uvAttr.getY(i2)
          );
        } else {
          triUvs.push(0, 0, 0, 0, 0, 0);
        }

        triMatIdx.push(matRecIdx);
        areasList.push(area);
      }
    }
  });

  const areas = new Float64Array(areasList);
  const { cdf, totalArea } = buildTriangleAreaCdf(areas);

  const rawPos = new Float32Array(SHARD_COUNT * 4);
  const rawNorm = new Float32Array(SHARD_COUNT * 4);
  const rawCol = new Float32Array(SHARD_COUNT * 4);
  const sortKeys = new Float64Array(SHARD_COUNT);
  const order = new Int32Array(SHARD_COUNT);

  const minX = asset.boundsMin.x;
  const width = Math.max(0.05, asset.boundsSize.x);
  const minY = asset.boundsMin.y;
  const height = Math.max(0.05, asset.boundsSize.y);
  const minZ = asset.boundsMin.z;
  const depth = Math.max(0.05, asset.boundsSize.z);
  const texRgb: [number, number, number] = [1, 1, 1];
  const liveryRgb: [number, number, number] = [0.02, 0.03, 0.05];

  // Deterministic pseudo-random generator for reproducible crisp distribution
  let rng = 0x5f3759df;
  const nextRand = () => {
    rng ^= rng << 13;
    rng ^= rng >>> 17;
    rng ^= rng << 5;
    return (rng >>> 0) / 4294967296;
  };

  for (let s = 0; s < SHARD_COUNT; s++) {
    // Stratified uniform draw in [0, 1] for zero clumping across small trim & large body panels
    const uStrat = (s + nextRand()) / SHARD_COUNT;
    const tIdx = sampleCdfIndex(cdf, totalArea, uStrat);

    // Uniform barycentric coordinates (Osada sqrt trick)
    const r1 = Math.sqrt(nextRand());
    const r2 = nextRand();
    const wA = 1 - r1;
    const wB = r1 * (1 - r2);
    const wC = r1 * r2;

    const vOff = tIdx * 9;
    const px = triVerts[vOff] * wA + triVerts[vOff + 3] * wB + triVerts[vOff + 6] * wC;
    const py = triVerts[vOff + 1] * wA + triVerts[vOff + 4] * wB + triVerts[vOff + 7] * wC;
    const pz = triVerts[vOff + 2] * wA + triVerts[vOff + 5] * wB + triVerts[vOff + 8] * wC;

    let nx = triNorms[vOff] * wA + triNorms[vOff + 3] * wB + triNorms[vOff + 6] * wC;
    let ny = triNorms[vOff] * wA + triNorms[vOff + 4] * wB + triNorms[vOff + 7] * wC;
    let nz = triNorms[vOff + 2] * wA + triNorms[vOff + 5] * wB + triNorms[vOff + 8] * wC;
    const nLen = Math.hypot(nx, ny, nz) || 1;
    nx /= nLen;
    ny /= nLen;
    nz /= nLen;

    // Ensure outward orientation bias away from model spine (0, py, 0) for interior double-sided faces
    const outDot = nx * px + nz * pz;
    if (outDot < -0.15) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }

    const matRec = matRecords[triMatIdx[tIdx]] || {
      r: 0.5,
      g: 0.5,
      b: 0.55,
      metalness: 0.7,
      texCache: null,
      livery: null,
    };

    let cr = matRec.r;
    let cg = matRec.g;
    let cb = matRec.b;
    if (matRec.livery && triRestNormCoords[vOff] >= 0) {
      const lx =
        triRestNormCoords[vOff] * wA +
        triRestNormCoords[vOff + 3] * wB +
        triRestNormCoords[vOff + 6] * wC;
      const ly =
        triRestNormCoords[vOff + 1] * wA +
        triRestNormCoords[vOff + 4] * wB +
        triRestNormCoords[vOff + 7] * wC;
      const lz =
        triRestNormCoords[vOff + 2] * wA +
        triRestNormCoords[vOff + 5] * wB +
        triRestNormCoords[vOff + 8] * wC;
      evaluateCyberKnightRestLivery(lx, ly, lz, liveryRgb);
      cr = liveryRgb[0];
      cg = liveryRgb[1];
      cb = liveryRgb[2];
    } else if (matRec.texCache) {
      const uvOff = tIdx * 6;
      const u = triUvs[uvOff] * wA + triUvs[uvOff + 2] * wB + triUvs[uvOff + 4] * wC;
      const v = triUvs[uvOff + 1] * wA + triUvs[uvOff + 3] * wB + triUvs[uvOff + 5] * wC;
      sampleTextureLinearRgb(matRec.texCache, u, v, texRgb);
      cr *= texRgb[0];
      cg *= texRgb[1];
      cb *= texRgb[2];
    }

    const field = computeWavefrontScalarField(px, py, pz, minY, height, minZ, depth, isFormB);
    const o4 = s * 4;
    rawPos[o4] = px;
    rawPos[o4 + 1] = py;
    rawPos[o4 + 2] = pz;
    rawPos[o4 + 3] = field;

    rawNorm[o4] = nx;
    rawNorm[o4 + 1] = ny;
    rawNorm[o4 + 2] = nz;
    rawNorm[o4 + 3] = matRec.metalness;

    const bx = clamp01((px - minX) / width);
    const by = clamp01((py - minY) / height);
    const bz = clamp01((pz - minZ) / depth);
    const voronoi = assignVoronoiMechanicalCluster(bx, by, bz, nx, ny, nz, isFormB);
    const subJitter = clamp(nextRand(), 0.04, 0.96);

    rawCol[o4] = clamp01(cr);
    rawCol[o4 + 1] = clamp01(cg);
    rawCol[o4 + 2] = clamp01(cb);
    rawCol[o4 + 3] = (voronoi.clusterId + subJitter) / VORONOI_CLUSTER_COUNT;

    sortKeys[s] = voronoi.sortKey;
    order[s] = s;
  }

  // Fast O(N) bucketized spatial sort (eliminates 48k JS comparator GC/hitch during hot-swap baking)
  const BUCKET_COUNT = 2048;
  let minKey = Infinity;
  let maxKey = -Infinity;
  for (let i = 0; i < SHARD_COUNT; i++) {
    const k = sortKeys[i];
    if (k < minKey) minKey = k;
    if (k > maxKey) maxKey = k;
  }
  const keySpan = Math.max(1e-6, maxKey - minKey);
  const keyScale = (BUCKET_COUNT - 1) / keySpan;
  const counts = new Int32Array(BUCKET_COUNT);
  const buckets = new Uint16Array(SHARD_COUNT);
  for (let i = 0; i < SHARD_COUNT; i++) {
    const b = Math.min(BUCKET_COUNT - 1, Math.max(0, ((sortKeys[i] - minKey) * keyScale) | 0));
    buckets[i] = b;
    counts[b]++;
  }
  const offsets = new Int32Array(BUCKET_COUNT);
  let acc = 0;
  for (let b = 0; b < BUCKET_COUNT; b++) {
    offsets[b] = acc;
    acc += counts[b];
  }
  const writePtr = new Int32Array(offsets);
  for (let i = 0; i < SHARD_COUNT; i++) {
    const b = buckets[i];
    order[writePtr[b]++] = i;
  }
  // Exact insertion sort inside tiny buckets (~23 items each) for strict deterministic ordering
  for (let b = 0; b < BUCKET_COUNT; b++) {
    const start = offsets[b];
    const end = start + counts[b];
    for (let i = start + 1; i < end; i++) {
      const idx = order[i];
      const key = sortKeys[idx];
      let j = i - 1;
      while (j >= start && sortKeys[order[j]] > key) {
        order[j + 1] = order[j];
        j--;
      }
      order[j + 1] = idx;
    }
  }

  const posField = new Float32Array(SHARD_COUNT * 4);
  const normMetal = new Float32Array(SHARD_COUNT * 4);
  const colorSeed = new Float32Array(SHARD_COUNT * 4);

  for (let dst = 0; dst < SHARD_COUNT; dst++) {
    const src4 = order[dst] * 4;
    const dst4 = dst * 4;
    posField[dst4] = rawPos[src4];
    posField[dst4 + 1] = rawPos[src4 + 1];
    posField[dst4 + 2] = rawPos[src4 + 2];
    posField[dst4 + 3] = rawPos[src4 + 3];

    normMetal[dst4] = rawNorm[src4];
    normMetal[dst4 + 1] = rawNorm[src4 + 1];
    normMetal[dst4 + 2] = rawNorm[src4 + 2];
    normMetal[dst4 + 3] = rawNorm[src4 + 3];

    colorSeed[dst4] = rawCol[src4];
    colorSeed[dst4 + 1] = rawCol[src4 + 1];
    colorSeed[dst4 + 2] = rawCol[src4 + 2];
    colorSeed[dst4 + 3] = rawCol[src4 + 3];
  }

  return { posField, normMetal, colorSeed };
}

function makeFloatDataTexture(data: Float32Array): THREE.DataTexture {
  const tex = new THREE.DataTexture(
    data,
    SHARD_TEX_WIDTH,
    SHARD_TEX_HEIGHT,
    THREE.RGBAFormat,
    THREE.FloatType
  );
  tex.colorSpace = THREE.NoColorSpace;
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

export function bakeOptimalTransportPair48k(
  formA: CalibratedGlbAsset,
  formB: CalibratedGlbAsset
): BakedShardTextures {
  const samplesA = sampleCalibratedModel48k(formA);
  const samplesB = sampleCalibratedModel48k(formB);

  const tPosA = makeFloatDataTexture(samplesA.posField);
  const tNormA = makeFloatDataTexture(samplesA.normMetal);
  const tColorA = makeFloatDataTexture(samplesA.colorSeed);

  const tPosB = makeFloatDataTexture(samplesB.posField);
  const tNormB = makeFloatDataTexture(samplesB.normMetal);
  const tColorB = makeFloatDataTexture(samplesB.colorSeed);

  return {
    tPosA,
    tNormA,
    tColorA,
    tPosB,
    tNormB,
    tColorB,
    dispose: () => {
      tPosA.dispose();
      tNormA.dispose();
      tColorA.dispose();
      tPosB.dispose();
      tNormB.dispose();
      tColorB.dispose();
    },
  };
}
