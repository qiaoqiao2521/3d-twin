/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import {
  FLOW_MODE_INDEX,
  FlowFieldMode,
  SHARD_COUNT,
  SHARD_TEX_HEIGHT,
  SHARD_TEX_WIDTH,
  VORONOI_CLUSTER_COUNT,
  createFacetedShardGeometry,
} from './transformiumMath';
import { BakedShardTextures, GLSL_SIMPLEX_NOISE_3D } from './glbBaker';

export interface TransformiumSwarmController {
  mesh: THREE.InstancedMesh;
  setTextures: (baked: BakedShardTextures) => void;
  setAdaptivePerformanceFactor: (factor01: number) => void;
  update: (progress: number, elapsedSec: number, flowMode: FlowFieldMode) => void;
  dispose: () => void;
}

const SHARD_VERTEX_SHADER = /* glsl */ `
precision highp float;

attribute vec2 aShardUv;
attribute vec3 aTumbleAxis;

uniform sampler2D uPosA;
uniform sampler2D uNormA;
uniform sampler2D uColorA;
uniform sampler2D uPosB;
uniform sampler2D uNormB;
uniform sampler2D uColorB;

uniform float uProgress;
uniform float uTime;
uniform float uFlowMode;
uniform float uSoftwareFast;
uniform float uScaleBoost;

varying vec3 vWorldNormal;
varying vec3 vWorldPos;
varying vec3 vAlbedo;
varying float vChromeMix;
varying float vPlasmaHeat;
varying float vMetalness;

${GLSL_SIMPLEX_NOISE_3D}

// Rodrigues 3D rotation matrix around unit axis k by angle theta
mat3 rodriguesRotation(vec3 k, float theta) {
  float c = cos(theta);
  float s = sin(theta);
  float omc = 1.0 - c;
  return mat3(
    c + k.x * k.x * omc,       k.x * k.y * omc - k.z * s, k.x * k.z * omc + k.y * s,
    k.y * k.x * omc + k.z * s, c + k.y * k.y * omc,       k.y * k.z * omc - k.x * s,
    k.z * k.x * omc - k.y * s, k.z * k.y * omc + k.x * s, c + k.z * k.z * omc
  );
}

// Orthonormal basis mapping local +Z onto surface normal N
mat3 basisFromNormal(vec3 n) {
  vec3 zAxis = normalize(n);
  vec3 upRef = abs(zAxis.y) < 0.94 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 xAxis = normalize(cross(upRef, zAxis));
  vec3 yAxis = cross(zAxis, xAxis);
  return mat3(xAxis, yAxis, zAxis);
}

float easeOutCubic(float x) {
  float inv = 1.0 - clamp(x, 0.0, 1.0);
  return 1.0 - inv * inv * inv;
}

float easeInOutCubic(float x) {
  float c = clamp(x, 0.0, 1.0);
  return c < 0.5 ? 4.0 * c * c * c : 1.0 - pow(-2.0 * c + 2.0, 3.0) * 0.5;
}

void main() {
  if (uProgress <= 0.0004 || uProgress >= 0.9985) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  vec4 dataPosA = texture2D(uPosA, aShardUv);
  vec4 dataPosB = texture2D(uPosB, aShardUv);
  vec4 dataColA = texture2D(uColorA, aShardUv);

  float fieldA = dataPosA.w;
  float fieldB = dataPosB.w;
  float packedA = dataColA.w;

  // Decode Voronoi Mechanical Cluster ID [0 .. 95] + intra-cluster sub-plate hash [0 .. 1]
  float clusterCount = ${VORONOI_CLUSTER_COUNT.toFixed(1)};
  float clusterId = floor(packedA * clusterCount);
  float subPlate = fract(packedA * clusterCount);
  float clusterHash = fract(sin(clusterId * 12.9898 + 78.233) * 43758.5453);
  float clusterSign = mod(clusterId, 2.0) < 0.5 ? -1.0 : 1.0;

  // Synchronize exact detachment & lock-in timestamps with the native .glb wavefront discard,
  // with cohesive per-cluster batch grouping so each Voronoi armor slice moves as a structured batch!
  float baseDelayA = clamp((1.14 - fieldA) / 1.28, 0.0, 1.0) * 0.344;
  float baseArriveB = 0.654 + clamp((fieldB + 0.14) / 1.28, 0.0, 1.0) * 0.336;
  float batchStagger = (clusterHash - 0.5) * 0.022;
  float delayA = clamp(baseDelayA + batchStagger * 0.45, 0.002, 0.348);
  float arriveB = clamp(baseArriveB + batchStagger * 0.45, 0.652, 0.994);

  // Seamless handoff visibility scale synchronized with the 0.11m plasma peel/weld seam
  float emergeA = smoothstep(delayA - 0.024, delayA + 0.002, uProgress);
  float handoffB = 1.0 - smoothstep(arriveB + 0.003, arriveB + 0.026, uProgress);
  float activeScale = emergeA * handoffB;

  // Early-out vertex discard BEFORE secondary texture fetches & Rodrigues math!
  if (activeScale < 0.002) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    return;
  }

  vec4 dataNormA = texture2D(uNormA, aShardUv);
  vec4 dataNormB = texture2D(uNormB, aShardUv);
  vec4 dataColB = texture2D(uColorB, aShardUv);

  vec3 posA = dataPosA.xyz;
  vec3 normA = normalize(dataNormA.xyz);
  vec3 posB = dataPosB.xyz;
  vec3 normB = normalize(dataNormB.xyz);
  float packedB = dataColB.w;

  float duration = max(0.26, arriveB - delayA);
  float t = clamp((uProgress - delayA) / duration, 0.0, 1.0);

  // ---- IRREGULAR ANISOTROPIC MECHANICAL ARMOR SLICES (ZERO EQUAL-SIZED PIXEL CUBES!) ----
  // Assign non-uniform mechanical slice proportions in local (tangentWidth X, axialLength Y, plateDepth Z)
  float sliceProfile = mod(clusterId + floor(subPlate * 3.0), 4.0);
  vec3 anisoDims;
  if (sliceProfile < 0.5) {
    // Elongated structural chassis rib / louver slat
    anisoDims = vec3(1.12, 4.35, 2.25);
  } else if (sliceProfile < 1.5) {
    // Broad curved fairing / chest armor slab
    anisoDims = vec3(3.55, 2.55, 2.05);
  } else if (sliceProfile < 2.5) {
    // Wide beveled fender / pauldron strip
    anisoDims = vec3(4.15, 1.28, 2.35);
  } else {
    // Stepped trapezoid mechanical gusset
    anisoDims = vec3(2.35, 3.25, 2.45);
  }
  vec3 plateScale = anisoDims * (activeScale * (0.82 + 0.42 * subPlate) * uScaleBoost);

  // ---- MULTI-BATCH HINGED AXIAL KINEMATICS ALONG MAIN SKELETON ----
  // Stage 1 (t: 0.00 -> 0.20): Outward hinged unlatch off Form A along surface normal
  float kOpen = easeOutCubic(clamp(t / 0.20, 0.0, 1.0));
  vec3 pUnlatch = posA + normA * (0.18 * kOpen);

  // Stage 2 (t: 0.20 -> 0.76): Structured Axial Mechanical Linkage along Main Spine
  // Clusters follow tight hinged swing arcs hugging the central skeleton rather than loose cloud scatter!
  vec3 spineCore = mix(posA, posB, easeInOutCubic(t));
  float sideBias = sign(posB.x + posA.x * 0.5 + clusterSign * 0.05);
  vec3 linkagePos;

  if (uFlowMode < 0.5) {
    // Mode 0: Tight Axial Mechanical Cluster Swing & Spine Fold
    float clusterArc = sin(3.14159265 * t);
    float batchSwingAngle = clusterArc * clusterSign * (0.28 + 0.22 * clusterHash);
    mat3 spineYaw = rodriguesRotation(vec3(0.0, 1.0, 0.0), batchSwingAngle);
    vec3 radialBracket = normalize(vec3(sideBias * (0.48 + 0.28 * clusterHash), 0.14, normB.z * 0.55 + 0.15));
    linkagePos = spineYaw * spineCore + radialBracket * (0.20 * clusterArc);
    linkagePos.y = max(0.18, linkagePos.y + 0.16 * clusterArc * (0.35 + clusterHash));
  } else if (uFlowMode < 1.5) {
    // Mode 1: Counter-Rotating Twin Axial Rib Strands hugging central spine
    float strandPhase = step(0.5, clusterHash) * 3.14159265;
    float hNorm = clamp(mix(posA.y / 2.2, posB.y / 5.8, t), 0.04, 0.98);
    float ribAngle = hNorm * 4.8 + strandPhase + sin(t * 3.14159265) * 1.65;
    float ribRadius = 0.68 + 0.26 * clusterHash;
    linkagePos = vec3(
       mix(spineCore.x, cos(ribAngle) * ribRadius, sin(3.14159265 * t)),
      0.38 + hNorm * 5.05,
      mix(spineCore.z, sin(ribAngle) * ribRadius, sin(3.14159265 * t))
    );
  } else {
    // Mode 2: Stratified Voronoi Hinge-Expand & Sequential Clamp
    vec3 outDir = normalize(mix(normA, normB, t) + vec3(sideBias * 0.35, 0.12, 0.0));
    float strataStep = floor(clamp(posB.y / 5.8, 0.0, 0.99) * 8.0) / 8.0;
    float expandDist = (0.36 + 0.26 * sin(strataStep * 12.0 + clusterHash * 6.28)) * sin(3.14159265 * t);
    linkagePos = spineCore + outDir * expandDist;
    linkagePos.y = max(0.16, linkagePos.y);
  }

  // Stage 3 (t: 0.76 -> 1.00): Damped Spring Mechanical Latch Bite onto Form B!
  float intoLinkage = smoothstep(0.06, 0.28, t);
  float outToLatch = smoothstep(0.66, 0.88, t);

  float slamWindow = smoothstep(0.76, 0.89, t) * (1.0 - smoothstep(0.985, 1.0, t));
  float dampedSnap = exp(-24.0 * max(0.0, t - 0.88)) * sin((t - 0.88) * 64.0);
  float mechOvershoot = slamWindow * dampedSnap * 0.065;
  vec3 pTargetB = posB + normB * mechOvershoot;

  vec3 worldCenter = mix(pUnlatch, linkagePos, intoLinkage);
  worldCenter = mix(worldCenter, pTargetB, outToLatch);

  float airborne = sin(3.14159265 * t);
  worldCenter.y = max(mix(0.0, 0.04, airborne), worldCenter.y);

  // ---- HINGE-PIVOT CLUSTER ROTATION (NO CHAOTIC 20 RAD/S RANDOM CONFETTI SPIN!) ----
  vec3 blendedNormal = normalize(mix(normA, normB, smoothstep(0.20, 0.84, t)));
  mat3 surfaceBasis = basisFromNormal(blendedNormal);

  // Coherent tangent-edge hinge axis per Voronoi cluster (horizontal hood/chest hinge vs vertical door/wing hinge)
  vec3 localHingeAxis = normalize(
    mod(clusterId, 2.0) < 0.5
      ? vec3(1.0, 0.18 * clusterSign, 0.0)
      : vec3(0.18 * clusterSign, 1.0, 0.0)
  );
  // Articulated 3-stage hinge flip: opens ~62 deg -> folds 180 deg -> damped spring latch settle to 0!
  float openBell = smoothstep(0.02, 0.22, t) * (1.0 - smoothstep(0.76, 0.94, t));
  float foldFlip = smoothstep(0.22, 0.78, t) * 3.14159265 * 2.0 * clusterSign;
  float latchVib = slamWindow * dampedSnap * 0.28 * clusterSign;
  float hingeAngle = openBell * (1.08 * clusterSign) + foldFlip + latchVib;

  mat3 localHingeRot = rodriguesRotation(localHingeAxis, hingeAngle);

  // Rotate around the armor plate's physical edge hinge pin (hingePinLocal) rather than its centroid!
  vec3 localScaled = position * plateScale;
  vec3 hingePinLocal = vec3(0.0, -0.026 * plateScale.y * clusterSign, -0.005 * plateScale.z);
  vec3 hingedLocalPos = hingePinLocal + localHingeRot * (localScaled - hingePinLocal);

  // Keep aTumbleAxis referenced at zero weight so attribute layout stays valid without random spin
  vec3 attrGuard = aTumbleAxis * 0.0;
  mat3 finalRot = surfaceBasis * localHingeRot;
  vec3 worldPos = worldCenter + surfaceBasis * hingedLocalPos + attrGuard;

  vWorldPos = worldPos;
  vWorldNormal = normalize(finalRot * normal);

  // ---- DARK TITANIUM / CHROME INNER-FRAME CONTRAST & LOCAL SEAM HEAT ----
  vChromeMix = pow(clamp(sin(3.14159265 * t), 0.0, 1.0), 0.9) * 0.36;
  vAlbedo = mix(dataColA.rgb, dataColB.rgb, smoothstep(0.32, 0.74, t));
  vMetalness = mix(
    mix(dataNormA.w, dataNormB.w, smoothstep(0.32, 0.74, t)),
    0.92,
    vChromeMix
  );
  // Subtle packedB micro-tint variation between adjacent Voronoi clusters
  vAlbedo *= 0.94 + 0.14 * fract(packedB * clusterCount);

  float launchHeat = (1.0 - smoothstep(0.0, 0.045, t)) * step(0.0005, t);
  float slamHeat = smoothstep(0.89, 0.93, t) * (1.0 - smoothstep(0.94, 0.992, t));
  vPlasmaHeat = max(launchHeat * 0.75, slamHeat * 0.65);

  gl_Position = projectionMatrix * viewMatrix * vec4(worldPos, 1.0);
}
`;

const SHARD_FRAGMENT_SHADER = /* glsl */ `
precision highp float;

uniform vec3 uVortexCenter;
uniform float uVortexIntensity;
uniform float uFogDensity;
uniform vec3 uFogColor;

varying vec3 vWorldNormal;
varying vec3 vWorldPos;
varying vec3 vAlbedo;
varying float vChromeMix;
varying float vPlasmaHeat;
varying float vMetalness;

void main() {
  vec3 dpx = dFdx(vWorldPos);
  vec3 dpy = dFdy(vWorldPos);
  vec3 faceN = cross(dpx, dpy);
  float faceLen = length(faceN);
  vec3 N = faceLen > 1e-10 ? normalize(mix(vWorldNormal, faceN / faceLen, 0.68)) : normalize(vWorldNormal);

  vec3 V = normalize(cameraPosition - vWorldPos);
  // Backside of hinged armor slices reads as Dark Oiled Gunmetal inner frame!
  float isBackFace = dot(vWorldNormal, V) < 0.0 ? 1.0 : 0.0;
  if (dot(N, V) < 0.0) N = -N;
  float NdotV = max(dot(N, V), 0.001);

  vec3 darkGunmetalInner = vec3(0.014, 0.018, 0.025);
  vec3 outerArmorBase = mix(vAlbedo, vec3(0.022, 0.030, 0.044), vChromeMix * 0.65);
  vec3 baseColor = mix(outerArmorBase, darkGunmetalInner, isBackFace * 0.85);

  float roughness = mix(mix(0.16, 0.08, vChromeMix), 0.48, isBackFace);
  float metalness = mix(vMetalness, 0.90, isBackFace);
  vec3 F0 = mix(vec3(0.05), max(baseColor, vec3(0.52, 0.56, 0.64)), metalness);

  float fresnelFactor = pow(1.0 - NdotV, 3.4);
  vec3 coldChromeRim = mix(vec3(0.28, 0.16, 0.78), vec3(0.0, 0.78, 0.98), 0.58);
  vec3 F = F0 + (max(vec3(1.0 - roughness), F0) - F0) * fresnelFactor;

  vec3 R = reflect(-V, N);
  float strip1 = smoothstep(0.76, 0.96, R.y) * (1.0 - smoothstep(0.14, 0.34, abs(R.x - 0.36)));
  float strip2 = smoothstep(0.76, 0.96, R.y) * (1.0 - smoothstep(0.14, 0.34, abs(R.x + 0.36)));
  vec3 envLight = vec3(0.847, 0.933, 1.0) * (strip1 + strip2) * (1.35 - isBackFace * 0.65);
  float horizonBand = exp(-abs(R.y + 0.04) * 5.5);
  envLight += vec3(0.01, 0.035, 0.09) * (0.55 + 0.45 * (1.0 - abs(R.y)));
  envLight += vec3(1.0, 0.32, 0.02) * horizonBand * smoothstep(-0.2, 0.85, R.x) * 0.48;

  vec3 L_rim = normalize(vec3(-9.0, 7.0, -11.0));
  vec3 H_rim = normalize(V + L_rim);
  float specPow = mix(mix(48.0, 160.0, vChromeMix), 22.0, isBackFace);
  float specRim = pow(max(dot(N, H_rim), 0.0), specPow);
  float diffRim = max(dot(N, L_rim), 0.0);
  vec3 cyanCol = vec3(0.0, 0.824, 1.0);

  vec3 L_key = normalize(vec3(8.0, 2.2, 6.0));
  vec3 H_key = normalize(V + L_key);
  float specKey = pow(max(dot(N, H_key), 0.0), specPow * 0.85);
  float diffKey = max(dot(N, L_key), 0.0);
  vec3 sodiumCol = vec3(1.0, 0.42, 0.05);

  vec3 toVortex = uVortexCenter - vWorldPos;
  float vDist = max(0.55, length(toVortex));
  vec3 L_vor = toVortex / vDist;
  vec3 H_vor = normalize(V + L_vor);
  float attenVor = uVortexIntensity / (1.0 + vDist * vDist * 1.15);
  float specVor = pow(max(dot(N, H_vor), 0.0), 48.0);
  float diffVor = max(dot(N, L_vor), 0.0);
  vec3 violetVorCol = vec3(0.50, 0.14, 0.90);

  vec3 diffuse = baseColor * (1.0 - metalness * 0.78) * (
    cyanCol * diffRim * 0.58 +
    sodiumCol * diffKey * 0.52 +
    violetVorCol * diffVor * attenVor * 0.06 +
    vec3(0.06, 0.09, 0.15)
  );

  float specDamp = 1.0 - isBackFace * 0.62;
  vec3 specular = (
    envLight * F * 0.88 +
    cyanCol * specRim * 0.98 +
    sodiumCol * specKey * 0.78 +
    violetVorCol * specVor * attenVor * 0.06 +
    coldChromeRim * fresnelFactor * vChromeMix * 0.35
  ) * specDamp;

  vec3 color = diffuse + min(specular, vec3(1.22));

  if (vPlasmaHeat > 0.001) {
    vec3 plasma = mix(vec3(0.48, 0.14, 0.86), vec3(1.0, 0.88, 0.44), vPlasmaHeat);
    color += plasma * (vPlasmaHeat * 0.85);
  }

  float camDist = length(cameraPosition - vWorldPos);
  float fogFactor = 1.0 - exp(-uFogDensity * uFogDensity * camDist * camDist);
  color = mix(color, uFogColor, clamp(fogFactor, 0.0, 1.0));

  gl_FragColor = vec4(color, 1.0);
}
`;

export function createTransformiumSwarm(
  baked: BakedShardTextures,
  isSoftwareGl = false
): TransformiumSwarmController {
  const shardGeo = createFacetedShardGeometry();
  const activeCount = isSoftwareGl ? 3600 : 24000;
  const baseScaleBoost = isSoftwareGl ? 1.78 : 1.32;
  const stride = Math.max(1, Math.floor(SHARD_COUNT / activeCount));

  const shardUvs = new Float32Array(activeCount * 2);
  const tumbleAxes = new Float32Array(activeCount * 3);

  let rng = 0x9e3779b9;
  const nextRand = () => {
    rng ^= rng << 13;
    rng ^= rng >>> 17;
    rng ^= rng << 5;
    return (rng >>> 0) / 4294967296;
  };

  for (let i = 0; i < activeCount; i++) {
    const texIdx = Math.min(SHARD_COUNT - 1, i * stride);
    const col = texIdx % SHARD_TEX_WIDTH;
    const row = Math.floor(texIdx / SHARD_TEX_WIDTH);
    shardUvs[i * 2] = (col + 0.5) / SHARD_TEX_WIDTH;
    shardUvs[i * 2 + 1] = (row + 0.5) / SHARD_TEX_HEIGHT;

    const z = nextRand() * 2 - 1;
    const theta = nextRand() * Math.PI * 2;
    const r = Math.sqrt(Math.max(0, 1 - z * z));
    tumbleAxes[i * 3] = r * Math.cos(theta);
    tumbleAxes[i * 3 + 1] = r * Math.sin(theta);
    tumbleAxes[i * 3 + 2] = z;
  }

  shardGeo.setAttribute('aShardUv', new THREE.InstancedBufferAttribute(shardUvs, 2));
  shardGeo.setAttribute('aTumbleAxis', new THREE.InstancedBufferAttribute(tumbleAxes, 3));

  const uniforms = {
    uPosA: { value: baked.tPosA },
    uNormA: { value: baked.tNormA },
    uColorA: { value: baked.tColorA },
    uPosB: { value: baked.tPosB },
    uNormB: { value: baked.tNormB },
    uColorB: { value: baked.tColorB },
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uFlowMode: { value: 0 },
    uSoftwareFast: { value: isSoftwareGl ? 1.0 : 0.0 },
    uScaleBoost: { value: baseScaleBoost },
    uVortexCenter: { value: new THREE.Vector3(0, 2.5, 0) },
    uVortexIntensity: { value: 0 },
    uFogDensity: { value: 0.022 },
    uFogColor: { value: new THREE.Color('#050a14') },
  };

  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: SHARD_VERTEX_SHADER,
    fragmentShader: SHARD_FRAGMENT_SHADER,
    side: THREE.FrontSide,
    depthTest: true,
    depthWrite: true,
  });

  const mesh = new THREE.InstancedMesh(shardGeo, material, activeCount);
  mesh.name = 'Transformium48kSwarm';
  mesh.frustumCulled = false;
  mesh.visible = false;

  const id = new THREE.Matrix4();
  for (let i = 0; i < activeCount; i++) {
    mesh.setMatrixAt(i, id);
  }
  mesh.instanceMatrix.needsUpdate = true;

  return {
    mesh,
    setTextures: (nextBaked: BakedShardTextures) => {
      uniforms.uPosA.value = nextBaked.tPosA;
      uniforms.uNormA.value = nextBaked.tNormA;
      uniforms.uColorA.value = nextBaked.tColorA;
      uniforms.uPosB.value = nextBaked.tPosB;
      uniforms.uNormB.value = nextBaked.tNormB;
      uniforms.uColorB.value = nextBaked.tColorB;
    },
    setAdaptivePerformanceFactor: (factor01: number) => {
      if (isSoftwareGl) return;
      const clamped = Math.max(0.5, Math.min(1.0, factor01));
      mesh.count = Math.max(12000, Math.round(activeCount * clamped));
      uniforms.uScaleBoost.value = baseScaleBoost * (1.0 + (1.0 - clamped) * 0.34);
    },
    update: (progress: number, elapsedSec: number, flowMode: FlowFieldMode) => {
      const isSwarmVisible = progress > 0.0004 && progress < 0.9985;
      mesh.visible = isSwarmVisible;
      uniforms.uProgress.value = progress;
      uniforms.uTime.value = elapsedSec;
      uniforms.uFlowMode.value = FLOW_MODE_INDEX[flowMode];
      uniforms.uVortexIntensity.value = isSwarmVisible
        ? Math.sin(Math.PI * Math.max(0, Math.min(1, progress))) * 12.0
        : 0;
    },
    dispose: () => {
      shardGeo.dispose();
      material.dispose();
    },
  };
}
