/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Anime Sakuga & Character-Bespoke 3D Shader Construct VFX Engine (`src/engine/skillConstructVfx.ts`)
 *
 * Replaces all low-grade placeholder primitives (6-sided cylinder stickmen, 5-sided cones,
 * wireframe icosahedron balls, and misplaced Tai-Chi diagrams on Whale) with high-contrast,
 * cel-stepped Anime Sakuga (`动画演出质感`) custom GLSL shaders & bespoke 3D constructs:
 *
 *  - `optimus_sakuga`: Sculpted V-Frame Cybertronian Afterimage Clones + 6 Feathered Light Wings
 *                      + 8.5m Sovereign Dawn Greatsword + Swept Curved X-Slash Ribbons + Molten Chasm
 *  - `spider_laser_web`: 3D Tensioned Crimson-Violet Laser-Silk Web Arena + 8 Swept Arachnid Spear Arcs
 *  - `whale_abyssal_maelstrom`: Colossal 3D Spiralling GLSL Hydro-Vortex Maelstrom Wall + Breaching
 *                               Tsunami Shock-Rings + Orbiting Supercavitating Bubble Torus
 *  - `scorpion_venom_lance`: Collimated Violet-Gold Venom Plasma Rail-Lance + Helical Lightning Coil
 *                            firing from Overhead Stinger + Hydraulic X-Shear Arcs + Faceted Basalt Slabs
 *  - Upgraded cel-stepped shader constructs for `afterimage_blitz`, `flying_sword_formation`,
 *    `tectonic_spike_eruption`, `vortex_whip_dome`, `taichi_bagua_domain`, `apex_spectral_claw`,
 *    and `mach_piercer_lance`.
 *
 * Strictly Zero-GC inside `syncFrame()` and clamped against lens whiteout (`depthWrite: false`).
 */

import * as THREE from 'three';
import type { SkillConstructMode } from '../forge/characterSignatureSkills';
import type { OptimusSakugaPose } from '../forge/optimusSakugaEngine';

// ============================================================================
// 1. ANIME SAKUGA CEL-STEPPED GLSL SHADERS
// ============================================================================

const SAKUGA_NOISE_GLSL = /* glsl */ `
  float hash21(vec2 p) {
    p = fract(p * vec2(127.1, 311.7));
    p += dot(p, p + 41.23);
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
`;

const SAKUGA_SILHOUETTE_VERT = /* glsl */ `
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying float vLocalY;

  void main() {
    vLocalY = position.y;
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const SAKUGA_SILHOUETTE_FRAG = /* glsl */ `
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform float uAlpha;
  uniform float uTime;
  varying vec3 vNormalView;
  varying vec3 vViewDir;
  varying float vLocalY;

  void main() {
    if (uAlpha <= 0.005) discard;
    float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float rim = pow(1.0 - clamp(ndv, 0.0, 1.0), 1.45);
    // Crisp anime cel-stepped rim outline + kinetic speed-streak bands!
    float celRim = smoothstep(0.32, 0.48, rim) * 0.65 + smoothstep(0.68, 0.82, rim) * 0.45;
    float streak = smoothstep(0.25, 0.85, 0.5 + 0.5 * sin(vLocalY * 22.0 - uTime * 34.0));
    vec3 col = mix(uPrimaryColor * 0.95, uSecondaryColor * 1.65, smoothstep(0.45, 0.85, rim));
    col = mix(col, vec3(1.0, 0.98, 0.95), smoothstep(0.76, 0.94, rim) * 0.55);
    float a = clamp((0.12 + 0.84 * celRim) * (0.78 + 0.22 * streak) * uAlpha, 0.0, 0.82);
    gl_FragColor = vec4(col, a);
  }
`;

const SAKUGA_SLASH_RIBBON_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/**
 * Hand-drawn Studio Trigger / Ufotable style swept slash arc shader:
 * Razor-white outer leading edge -> vivid primary cel band -> jagged noise-eroded secondary flame wake!
 */
const SAKUGA_SLASH_RIBBON_FRAG = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;

  ${SAKUGA_NOISE_GLSL}

  void main() {
    if (uOpacity <= 0.005) discard;

    // vUv.x = [0..1] along arc sweep; vUv.y = [0..1] inner wake -> outer razor edge
    float arcEnv = sin(clamp(vUv.x, 0.0, 1.0) * 3.14159265);
    float headBoost = smoothstep(0.15, 0.88, vUv.x) * (1.0 - smoothstep(0.92, 1.0, vUv.x));

    float jaggedNoise = vnoise(vec2(vUv.x * 18.0 - uTime * 28.0, vUv.y * 7.0));
    float flameTeeth = smoothstep(0.18 + (1.0 - arcEnv) * 0.35, 0.58, vUv.y + (jaggedNoise - 0.5) * 0.34);

    // Quantized anime cel bands
    float razorEdge = smoothstep(0.80, 0.93, vUv.y) * (1.0 - smoothstep(0.96, 1.0, vUv.y));
    float midBand = smoothstep(0.46, 0.56, vUv.y + jaggedNoise * 0.14);

    vec3 col = mix(uColorB * 1.45, uColorA * 1.55, midBand);
    col = mix(col, vec3(1.0, 0.99, 0.94), razorEdge * 0.88 + headBoost * razorEdge * 0.25);

    float alpha = clamp((flameTeeth * 0.78 + razorEdge * 0.95) * pow(arcEnv, 0.55) * uOpacity, 0.0, 0.90);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

const ENERGY_CONSTRUCT_VERT = /* glsl */ `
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

const ENERGY_CONSTRUCT_FRAG = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  ${SAKUGA_NOISE_GLSL}

  void main() {
    if (uOpacity <= 0.005) discard;
    float ndv = abs(dot(normalize(vNormalView), normalize(vViewDir)));
    float rim = pow(1.0 - clamp(ndv, 0.0, 1.0), 1.35);
    float core = pow(clamp(ndv, 0.0, 1.0), 1.55);

    float n = vnoise(vec2(vUv.x * 10.0, vUv.y * 14.0 - uTime * 22.0));
    float celFlow = smoothstep(0.32, 0.68, n);
    float tipBlend = smoothstep(0.08, 0.52, vUv.y);

    vec3 baseHue = mix(uColorB * 1.38, uColorA * 1.52, tipBlend);
    vec3 col = mix(baseHue, vec3(1.0, 0.98, 0.92), smoothstep(0.55, 0.88, core) * 0.58 + celFlow * 0.18);
    float a = clamp((0.28 + 0.72 * max(rim * 0.95, core)) * (0.82 + 0.18 * celFlow) * uOpacity, 0.0, 0.88);
    gl_FragColor = vec4(col, a);
  }
`;

const HYDRO_MAELSTROM_VERT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    // Spiralling tsunami wave displacement along vortex wall!
    float spiral = sin(uv.x * 18.8495 + uv.y * 8.0 - uTime * 14.0) * 0.16 * uv.y;
    vec3 displaced = position + normal * spiral;
    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vNormalView = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const HYDRO_MAELSTROM_FRAG = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vNormalView;
  varying vec3 vViewDir;

  ${SAKUGA_NOISE_GLSL}

  void main() {
    if (uOpacity <= 0.005) discard;
    // Spiralling anime water currents + white sea-foam crests!
    vec2 swirlUv = vec2(vUv.x * 8.0 + vUv.y * 2.6 - uTime * 3.4, vUv.y * 6.0 - uTime * 4.8);
    float w1 = vnoise(swirlUv);
    float w2 = vnoise(swirlUv * 2.1 + vec2(4.2, -uTime * 2.2));
    float current = w1 * 0.62 + w2 * 0.38;

    float foamBand = smoothstep(0.66, 0.80, current + smoothstep(0.65, 0.98, vUv.y) * 0.28);
    float midWater = smoothstep(0.34, 0.56, current);
    float vertMask = smoothstep(0.0, 0.14, vUv.y) * (1.0 - smoothstep(0.78, 1.0, vUv.y));

    vec3 deepOcean = uColorB * 0.68;
    vec3 aquaCrest = uColorA * 1.38;
    vec3 seaFoam = vec3(0.90, 0.99, 1.0) * 1.28;

    vec3 col = mix(deepOcean, aquaCrest, midWater);
    col = mix(col, seaFoam, foamBand);

    float alpha = clamp((0.22 + midWater * 0.42 + foamBand * 0.48) * vertMask * uOpacity, 0.0, 0.84);
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(col, alpha);
  }
`;

// ============================================================================
// 2. HIGH-CRAFT PROCEDURAL SAKUGA GEOMETRY BUILDERS (ZERO STICKMEN / CONES!)
// ============================================================================

/**
 * Builds a swept 3D curved crescent slash ribbon (inner wake radius -> outer razor radius)
 * for authentic Studio Trigger / Obari sword, spear, and shear arcs!
 */
function createCurvedSakugaSlashRibbonGeometry(
  innerRadius = 2.1,
  outerRadius = 3.55,
  arcAngleRad = Math.PI * 1.18,
  segments = 36
): THREE.BufferGeometry {
  const positions = new Float32Array((segments + 1) * 2 * 3);
  const uvs = new Float32Array((segments + 1) * 2 * 2);
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const theta = (u - 0.5) * arcAngleRad;
    // Taper ribbon width smoothly to zero at tail & tip so it forms a crescent blade!
    const widthEnv = Math.pow(Math.sin(u * Math.PI), 0.65);
    const rMid = (innerRadius + outerRadius) * 0.5;
    const halfSpan = (outerRadius - innerRadius) * 0.5 * widthEnv;
    const rIn = rMid - halfSpan;
    const rOut = rMid + halfSpan;

    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    const vIdx = i * 6;
    positions[vIdx] = sinT * rIn;
    positions[vIdx + 1] = 0;
    positions[vIdx + 2] = cosT * rIn;

    positions[vIdx + 3] = sinT * rOut;
    positions[vIdx + 4] = 0;
    positions[vIdx + 5] = cosT * rOut;

    const uvIdx = i * 4;
    uvs[uvIdx] = u;
    uvs[uvIdx + 1] = 0;
    uvs[uvIdx + 2] = u;
    uvs[uvIdx + 3] = 1;

    if (i < segments) {
      const b = i * 2;
      indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createTaperedSwordBladeGeometry(length = 2.6, width = 0.26): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(width, length * 0.10);
  shape.lineTo(width * 1.18, length * 0.16);
  shape.lineTo(width * 0.72, length * 0.76);
  shape.lineTo(0, length);
  shape.lineTo(-width * 0.72, length * 0.76);
  shape.lineTo(-width * 1.18, length * 0.16);
  shape.lineTo(-width, length * 0.10);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.028,
    bevelSize: 0.028,
    bevelSegments: 2,
    curveSegments: 4,
  });
  geo.translate(0, 0, -0.03);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Faceted asymmetric jagged tectonic crystal / basalt obelisk (replaces smooth 5-sided traffic cones!)
 */
function createJaggedTectonicObeliskGeometry(height = 3.4, radius = 0.44): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(radius * 0.015, radius, height, 6, 4, false);
  geo.translate(0, height * 0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const hFrac = vy / height;
    const ang = Math.atan2(vz, vx);
    // Razor-sharp crystalline facets & dramatic forward-raked shear!
    const facetScale = (0.72 + 0.38 * Math.sin(ang * 3.0 + hFrac * 4.5)) * (1.0 - hFrac * 0.25);
    pos.setXYZ(i, vx * facetScale, vy, vz * facetScale + hFrac * hFrac * 0.58);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Flared funnel cylinder for Whale's 3D Abyssal Hydro-Vortex Maelstrom!
 */
function createHydroMaelstromFunnelGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const segs = 18;
  for (let i = 0; i <= segs; i++) {
    const v = i / segs;
    const r = 1.65 + Math.pow(v, 1.35) * 3.25 + Math.sin(v * Math.PI) * 0.35;
    pts.push(new THREE.Vector2(r, v * 5.6));
  }
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.computeVertexNormals();
  return geo;
}

function createCrystalObeliskShardGeometry(height = 3.1, baseWidth = 0.34): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(baseWidth, height * 0.08);
  shape.lineTo(baseWidth * 0.82, height * 0.66);
  shape.lineTo(0, height);
  shape.lineTo(-baseWidth * 0.74, height * 0.60);
  shape.lineTo(-baseWidth * 0.92, height * 0.10);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: baseWidth * 0.75,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 2,
    curveSegments: 2,
  });
  geo.translate(0, 0, -baseWidth * 0.375);
  geo.computeVertexNormals();
  return geo;
}

function createCurvedPredatorClawGeometry(radius = 3.2, arcRad = Math.PI * 0.68): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const segs = 22;
  for (let i = 0; i <= segs; i++) {
    const u = i / segs;
    const ang = (u - 0.5) * arcRad;
    pts.push(new THREE.Vector3(0, Math.sin(ang) * radius, Math.cos(ang) * radius - radius * 0.55));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, 26, 0.14, 6, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const ringIdx = Math.floor(i / 7);
    const u = Math.min(1, ringIdx / 26);
    const taper = Math.sin(u * Math.PI);
    const ang = (u - 0.5) * arcRad;
    const cy = Math.sin(ang) * radius;
    const cz = Math.cos(ang) * radius - radius * 0.55;
    pos.setXYZ(
      i,
      pos.getX(i) * (0.10 + 0.90 * taper),
      cy + (pos.getY(i) - cy) * (0.10 + 0.90 * taper),
      cz + (pos.getZ(i) - cz) * (0.10 + 0.90 * taper)
    );
  }
  geo.computeVertexNormals();
  return geo;
}

function createBaguaSigilTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const cx = 256;
    const cy = 256;
    ctx.clearRect(0, 0, 512, 512);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, 236, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 208, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      const a0 = (i / 8) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a0);
      for (let bar = 0; bar < 3; bar++) {
        const rBar = 166 + bar * 11;
        const broken = ((i >> bar) & 1) === 1;
        ctx.lineWidth = 5;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
        if (!broken) {
          ctx.beginPath();
          ctx.moveTo(-24, -rBar);
          ctx.lineTo(24, -rBar);
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.moveTo(-24, -rBar);
          ctx.lineTo(-5, -rBar);
          ctx.moveTo(5, -rBar);
          ctx.lineTo(24, -rBar);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, 128, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy - 64, 64, -Math.PI * 0.5, Math.PI * 0.5, false);
    ctx.arc(cx, cy + 64, 64, -Math.PI * 0.5, Math.PI * 0.5, true);
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(cx, cy - 64, 14, 0, Math.PI * 2);
    ctx.arc(cx, cy + 64, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

interface GhostSilhouetteRig {
  group: THREE.Group;
  mat: THREE.ShaderMaterial;
  rightArmPivot: THREE.Group;
}

/**
 * Builds an angular, heroic V-frame Cybertronian Mecha Afterimage Silhouette
 * (sculpted V-chest, narrow waist, crested helm, flared winged pauldrons, tapered greaves & blade)
 * — ZERO CylinderGeometry stickman limbs!
 */
function buildHeroicMechaSilhouetteGhost(
  armorPlateGeo: THREE.BufferGeometry,
  bladeGeo: THREE.BufferGeometry
): GhostSilhouetteRig {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uPrimaryColor: { value: new THREE.Color('#00d8ff') },
      uSecondaryColor: { value: new THREE.Color('#ff8811') },
      uAlpha: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: SAKUGA_SILHOUETTE_VERT,
    fragmentShader: SAKUGA_SILHOUETTE_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const group = new THREE.Group();
  group.visible = false;

  // Sculpted V-Chest + Tapered Waist + Crested Head
  const vChest = new THREE.Mesh(armorPlateGeo, mat);
  vChest.position.set(0, 4.42, 0.10);
  vChest.scale.set(1.62, 1.05, 0.92);
  group.add(vChest);

  const narrowWaist = new THREE.Mesh(armorPlateGeo, mat);
  narrowWaist.position.set(0, 3.45, 0.04);
  narrowWaist.scale.set(0.88, 0.85, 0.72);
  group.add(narrowWaist);

  const helm = new THREE.Mesh(armorPlateGeo, mat);
  helm.position.set(0, 5.42, 0.14);
  helm.scale.set(0.56, 0.64, 0.62);
  group.add(helm);

  const crest = new THREE.Mesh(bladeGeo, mat);
  crest.position.set(0, 5.65, 0.02);
  crest.rotation.set(-0.35, 0, 0);
  crest.scale.set(0.32, 0.34, 0.45);
  group.add(crest);

  // Flared Shoulder Pauldrons & Dorsal Wing Silhouettes
  for (const s of [-1, 1] as const) {
    const pauldron = new THREE.Mesh(bladeGeo, mat);
    pauldron.position.set(s * 1.18, 4.78, 0.05);
    pauldron.rotation.set(0.12, 0, s * -1.08);
    pauldron.scale.set(0.85, 0.56, 0.95);
    group.add(pauldron);

    const dorsalFin = new THREE.Mesh(bladeGeo, mat);
    dorsalFin.position.set(s * 0.52, 4.65, -0.36);
    dorsalFin.rotation.set(-0.28, s * -0.35, s * -0.68);
    dorsalFin.scale.set(0.72, 0.82, 0.65);
    group.add(dorsalFin);

    const thigh = new THREE.Mesh(armorPlateGeo, mat);
    thigh.position.set(s * 0.58, 2.28, s < 0 ? 0.16 : -0.16);
    thigh.rotation.set(s < 0 ? -0.18 : 0.20, 0, s * -0.08);
    thigh.scale.set(0.56, 1.25, 0.64);
    group.add(thigh);

    const greave = new THREE.Mesh(bladeGeo, mat);
    greave.position.set(s * 0.68, 0.22, s < 0 ? 0.26 : -0.24);
    greave.rotation.set(s < 0 ? 0.14 : -0.12, 0, s * -0.05);
    greave.scale.set(0.95, 0.68, 1.25);
    group.add(greave);
  }

  const armL = new THREE.Mesh(armorPlateGeo, mat);
  armL.position.set(-1.34, 4.02, 0.28);
  armL.rotation.set(-0.52, 0.26, 0.24);
  armL.scale.set(0.48, 1.38, 0.54);
  group.add(armL);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(1.24, 4.68, 0.12);
  group.add(rightArmPivot);

  const armR = new THREE.Mesh(armorPlateGeo, mat);
  armR.position.set(0.18, -0.62, 0.26);
  armR.scale.set(0.48, 1.38, 0.54);
  rightArmPivot.add(armR);

  const ghostSword = new THREE.Mesh(bladeGeo, mat);
  ghostSword.position.set(0.24, -1.05, 0.48);
  ghostSword.rotation.set(Math.PI * 0.42, 0, -0.18);
  ghostSword.scale.set(1.15, 1.42, 1.15);
  rightArmPivot.add(ghostSword);

  return { group, mat, rightArmPivot };
}

export interface SkillConstructFrameInput {
  active: boolean;
  mode: SkillConstructMode;
  u01: number;
  actorX: number;
  actorY: number;
  actorZ: number;
  actorYawRad: number;
  primaryHex: string;
  secondaryHex: string;
  swordRootWorld: THREE.Vector3;
  swordTipWorld: THREE.Vector3;
  matrixCoreWorld: THREE.Vector3;
  muzzleWorld: THREE.Vector3;
  optimusSakuga: OptimusSakugaPose | null;
}

type WebVolume = Pick<import('./cybertronCombatEngine').SpiderCombatWeb, 'x'|'y'|'z'|'yaw'|'halfWidth'|'halfDepth'|'born'|'end'>;

export interface SkillConstructVfxRig {
  syncControlWeb: (web: WebVolume | null, clock: number, reduced: boolean) => void;
  syncFrame: (input: SkillConstructFrameInput, elapsedSec: number) => void;
  getAuditSnapshot: () => {
    activeConstructMode: SkillConstructMode | null;
    visibleAfterimages: number;
    lightWingsActive: boolean;
    sovereignSwordActive: boolean;
    flyingSwordsActive: number;
    tectonicSpikesActive: number;
    domainActive: boolean;
    siegeCataclysmActive: boolean;
    /** Layer budget of the re-cut duo skills. */
    spiderSpearLances: number;
    spiderSpearArcs: number;
    spiderGroundAnchorVisible: boolean;
    spiderExpandingRings: number;
    controlWebVisible: boolean;
    controlWebScale: number[];
    controlWebStrandReach: number;
  };
  dispose: () => void;
}

export function createSkillConstructVfxRig(opts: {
  scene: THREE.Scene;
  maxAnisotropy?: number;
}): SkillConstructVfxRig {
  const { scene, maxAnisotropy = 4 } = opts;
  const root = new THREE.Group();
  root.name = 'SkillConstructVfxRoot';
  scene.add(root);

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const disposableTexs: THREE.Texture[] = [];

  // The control net is drawn as one cage around the exact gameplay volume:
  // the footprint and the boundary are live the instant the net lands, and
  // only the interior strands pay out afterwards.
  const webMat = new THREE.LineBasicMaterial({color:'#c5a1e9', transparent:true, depthWrite:false});
  const webFrame = new THREE.Group();
  const webLines = (vertices: number[]) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    disposableGeos.push(geo);
    const lines = new THREE.LineSegments(geo, webMat);
    webFrame.add(lines);
    return lines;
  };
  const perimeter: number[] = [];
  for (const side of [-1,1]) {
    perimeter.push(side,0,-1, side,0,1, -1,0,side, 1,0,side);
    for (const end of [-1,1]) perimeter.push(side,0,end, side,1,end);
    perimeter.push(side,1,-1, side,1,1);
  }
  webLines(perimeter);
  // A flat ground grid keeps the footprint readable as a net instead of a box.
  const floorGrid: number[] = [];
  for (let i = -2; i <= 2; i++) {
    const t = i / 2;
    floorGrid.push(-1,0,t, 1,0,t, t,0,-1, t,0,1);
  }
  webLines(floorGrid);
  const threads = webLines([-1,1,-1, 1,0,1, 1,1,-1, -1,0,1, -1,0,-1, 1,1,1, 1,0,-1, -1,1,1]);
  disposableMats.push(webMat);
  webFrame.visible = false;
  root.add(webFrame);

  const colorAScratch = new THREE.Color();
  const colorBScratch = new THREE.Color();
  const dirScratch = new THREE.Vector3();
  const upVec = new THREE.Vector3(0, 1, 0);

  // Sculpted angular mecha & sakuga geometries
  const beveledArmorBlockGeo = new THREE.OctahedronGeometry(0.62, 1);
  beveledArmorBlockGeo.scale(0.95, 1.0, 0.78);
  const swordBladeGeo = createTaperedSwordBladeGeometry(2.65, 0.26);
  const sakugaSlashRibbonGeo = createCurvedSakugaSlashRibbonGeometry(1.95, 3.65, Math.PI * 1.24, 40);
  const obeliskSpikeGeo = createJaggedTectonicObeliskGeometry(3.45, 0.52);
  const clawArcGeo = createCurvedPredatorClawGeometry(3.15, Math.PI * 0.72);
  const machConeGeo = new THREE.ConeGeometry(2.35, 3.8, 28, 1, true);
  machConeGeo.rotateX(-Math.PI * 0.5);
  const hydroFunnelGeo = createHydroMaelstromFunnelGeometry();
  const laserThreadGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.0, 6);
  const crystalObeliskGeo = createCrystalObeliskShardGeometry(3.15, 0.34);
  const hexGateTorusGeo = new THREE.TorusGeometry(1.65, 0.075, 6, 8);
  const monolithCollarGeo = new THREE.TorusGeometry(0.54, 0.08, 6, 7);
  monolithCollarGeo.rotateX(Math.PI * 0.5);
  const skyPillarOuterGeo = new THREE.CylinderGeometry(0.92, 1.38, 10.5, 8, 1, true);
  skyPillarOuterGeo.translate(0, 5.25, 0);
  const skyPillarInnerGeo = new THREE.CylinderGeometry(0.36, 0.54, 11.2, 6, 1, true);
  skyPillarInnerGeo.translate(0, 5.6, 0);

  disposableGeos.push(
    beveledArmorBlockGeo,
    crystalObeliskGeo,
    hexGateTorusGeo,
    monolithCollarGeo,
    skyPillarOuterGeo,
    skyPillarInnerGeo,
    swordBladeGeo,
    sakugaSlashRibbonGeo,
    obeliskSpikeGeo,
    clawArcGeo,
    machConeGeo,
    hydroFunnelGeo,
    laserThreadGeo
  );

  const makeEnergyMat = () => {
    const m = new THREE.ShaderMaterial({
      uniforms: {
        uColorA: { value: new THREE.Color('#00d8ff') },
        uColorB: { value: new THREE.Color('#ffb703') },
        uOpacity: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: ENERGY_CONSTRUCT_VERT,
      fragmentShader: ENERGY_CONSTRUCT_FRAG,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    disposableMats.push(m);
    return m;
  };

  const makeSakugaRibbonMat = () => {
    const m = new THREE.ShaderMaterial({
      uniforms: {
        uColorA: { value: new THREE.Color('#00d8ff') },
        uColorB: { value: new THREE.Color('#ff8811') },
        uOpacity: { value: 0 },
        uTime: { value: 0 },
      },
      vertexShader: SAKUGA_SLASH_RIBBON_VERT,
      fragmentShader: SAKUGA_SLASH_RIBBON_FRAG,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    disposableMats.push(m);
    return m;
  };

  // --------------------------------------------------------------------------
  // 1. 4 POOLED HEROIC MECHA AFTERIMAGE SILHOUETTE CLONES (`残影分身`)
  // --------------------------------------------------------------------------
  const afterimagePool: GhostSilhouetteRig[] = [];
  for (let i = 0; i < 4; i++) {
    const g = buildHeroicMechaSilhouetteGhost(beveledArmorBlockGeo, swordBladeGeo);
    disposableMats.push(g.mat);
    root.add(g.group);
    afterimagePool.push(g);
  }

  // --------------------------------------------------------------------------
  // 2. OPTIMUS SAKUGA SUITE: 6 FEATHERED LIGHT WINGS + 8.5M DAWN SWORD + SWEPT X-SLASH RIBBONS + CHASM
  // --------------------------------------------------------------------------
  const lightWingsGroup = new THREE.Group();
  lightWingsGroup.visible = false;
  root.add(lightWingsGroup);
  const wingConstructMat = makeEnergyMat();

  for (const side of [-1, 1] as const) {
    for (let tier = 0; tier < 3; tier++) {
      const feather = new THREE.Mesh(swordBladeGeo, wingConstructMat);
      const spanScale = 1.68 - tier * 0.24;
      feather.scale.set(1.28, spanScale, 1.0);
      feather.position.set(side * (0.62 + tier * 0.20), 0.38 - tier * 0.28, -0.40);
      feather.rotation.set(-0.22, side * -0.30, side * (-0.70 - tier * 0.36));
      lightWingsGroup.add(feather);
    }
  }
  const haloRingGeo = new THREE.RingGeometry(0.46, 0.70, 32);
  disposableGeos.push(haloRingGeo);
  const matrixHaloMesh = new THREE.Mesh(haloRingGeo, wingConstructMat);
  matrixHaloMesh.position.set(0, 0.12, 0.65);
  lightWingsGroup.add(matrixHaloMesh);

  // 8.5m Sovereign Dawn Energon Greatsword Construct (`破晓神剑`)
  const sovereignSwordGroup = new THREE.Group();
  sovereignSwordGroup.visible = false;
  root.add(sovereignSwordGroup);
  const sovereignSwordMat = makeEnergyMat();

  const sovCoreBlade = new THREE.Mesh(swordBladeGeo, sovereignSwordMat);
  sovCoreBlade.scale.set(1.04, 2.85, 0.95);
  sovereignSwordGroup.add(sovCoreBlade);

  for (const s of [-1, 1] as const) {
    const guardWing = new THREE.Mesh(swordBladeGeo, sovereignSwordMat);
    guardWing.position.set(s * 0.22, 0.28, 0);
    guardWing.rotation.z = s * -1.18;
    guardWing.scale.set(0.55, 0.48, 0.85);
    sovereignSwordGroup.add(guardWing);
  }

  // Swept Curved Sakuga Dimensional X-Slash Ribbons (`次元十字裂斩`)
  const xRiftGroup = new THREE.Group();
  xRiftGroup.visible = false;
  root.add(xRiftGroup);
  const xRiftRibbonMat = makeSakugaRibbonMat();
  const xRiftSlashArms: THREE.Mesh[] = [];
  for (const tilt of [-0.74, 0.74]) {
    const ribbon = new THREE.Mesh(sakugaSlashRibbonGeo, xRiftRibbonMat);
    ribbon.rotation.set(Math.PI * 0.5, 0, tilt);
    xRiftGroup.add(ribbon);
    xRiftSlashArms.push(ribbon);
  }

  const chasmPlaneGeo = new THREE.PlaneGeometry(1.45, 19.0);
  chasmPlaneGeo.rotateX(-Math.PI * 0.5);
  disposableGeos.push(chasmPlaneGeo);
  const chasmMat = makeEnergyMat();
  chasmMat.polygonOffset = true;
  chasmMat.polygonOffsetFactor = -2;
  chasmMat.polygonOffsetUnits = -2;
  const dawnChasmMesh = new THREE.Mesh(chasmPlaneGeo, chasmMat);
  dawnChasmMesh.visible = false;
  root.add(dawnChasmMesh);

  // --------------------------------------------------------------------------
  // 3. SPIDER BESPOKE CONSTRUCT (`spider_laser_web` — 3D 绯紫激光蛛丝杀阵 + 八蛛矛残弧)
  // --------------------------------------------------------------------------
  const spiderWebGroup = new THREE.Group();
  spiderWebGroup.visible = false;
  root.add(spiderWebGroup);
  const spiderSilkMat = makeEnergyMat();
  const spiderSlashMat = makeSakugaRibbonMat();

  // Eight spear lances + one ground anchor. The rig really carries eight
  // dorsal spears in four mirrored pairs, so the construct is rebuilt around
  // those eight directions instead of a generic ring of rods. The three
  // concentric expanding octagons are gone: they added motion without
  // telling the player anything the spear fan does not already say.
  const SPIDER_SPEAR_PAIR_THETA = [0.94, 0.38, -0.18, -0.76] as const;
  const SPIDER_SPEAR_COUNT = 8;
  const spiderSpearLances: THREE.Mesh[] = [];
  const spiderLanceRoot: THREE.Vector3[] = [];
  const spiderLanceDir: THREE.Vector3[] = [];
  for (let i = 0; i < SPIDER_SPEAR_COUNT; i++) {
    const pair = i >> 1;
    const side = i % 2 === 0 ? -1 : 1;
    const theta = SPIDER_SPEAR_PAIR_THETA[pair];
    // Same hub, elbow radius and fan angle the spider rig actually uses.
    const root = new THREE.Vector3(side * 0.20, 4.16, -0.30 - pair * 0.035);
    const dir = new THREE.Vector3(side * Math.cos(theta), Math.sin(theta), 0).normalize();
    const lance = new THREE.Mesh(laserThreadGeo, spiderSilkMat);
    const length = 1.92;
    lance.scale.set(2.6, length, 2.6);
    lance.position.copy(root).addScaledVector(dir, length * 0.5);
    lance.rotation.set(0, 0, Math.atan2(-dir.x, dir.y));
    spiderWebGroup.add(lance);
    spiderSpearLances.push(lance);
    spiderLanceRoot.push(root);
    spiderLanceDir.push(dir);
  }

  // A single flat ground anchor marks where the fan lands. It never expands
  // and never rotates, so it stays a static reference instead of noise.
  // The three concentric expanding octagons that used to sit here are gone:
  // they were generic motion that told the player nothing.
  const SPIDER_EXPANDING_RING_COUNT = 0;
  const octagonRingGeo = new THREE.RingGeometry(1.0, 1.035, 8);
  octagonRingGeo.rotateX(-Math.PI * 0.5);
  disposableGeos.push(octagonRingGeo);
  const spiderGroundAnchor = new THREE.Mesh(octagonRingGeo, spiderSilkMat);
  spiderGroundAnchor.position.set(0, 0.035, 1.2);
  spiderWebGroup.add(spiderGroundAnchor);

  // One swept crescent per spear: the eight trails the fan actually cuts.
  const spiderSpearArcs: THREE.Mesh[] = [];
  for (let s = 0; s < SPIDER_SPEAR_COUNT; s++) {
    const arc = new THREE.Mesh(sakugaSlashRibbonGeo, spiderSlashMat);
    spiderWebGroup.add(arc);
    spiderSpearArcs.push(arc);
  }

  // --------------------------------------------------------------------------
  // 4. WHALE BESPOKE CONSTRUCT (`whale_abyssal_maelstrom` — 深渊海啸龙卷水幕 + 高压空泡环)
  // --------------------------------------------------------------------------
  const whaleMaelstromGroup = new THREE.Group();
  whaleMaelstromGroup.visible = false;
  root.add(whaleMaelstromGroup);

  const hydroMaelstromMat = new THREE.ShaderMaterial({
    uniforms: {
      uColorA: { value: new THREE.Color('#38f2ff') },
      uColorB: { value: new THREE.Color('#0284c7') },
      uOpacity: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: HYDRO_MAELSTROM_VERT,
    fragmentShader: HYDRO_MAELSTROM_FRAG,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(hydroMaelstromMat);

  const maelstromOuterFunnel = new THREE.Mesh(hydroFunnelGeo, hydroMaelstromMat);
  const maelstromInnerFunnel = new THREE.Mesh(hydroFunnelGeo, hydroMaelstromMat);
  maelstromInnerFunnel.scale.set(0.66, 0.82, 0.66);
  whaleMaelstromGroup.add(maelstromOuterFunnel, maelstromInnerFunnel);

  const tsunamiSlashMat = makeSakugaRibbonMat();
  const tsunamiCrescents: THREE.Mesh[] = [];
  for (let w = 0; w < 3; w++) {
    const wave = new THREE.Mesh(sakugaSlashRibbonGeo, tsunamiSlashMat);
    whaleMaelstromGroup.add(wave);
    tsunamiCrescents.push(wave);
  }

  // 28 Orbiting Supercavitating Pressure Bubbles
  const cavBubbleGeo = new THREE.IcosahedronGeometry(0.055, 1);
  disposableGeos.push(cavBubbleGeo);
  const cavBubbles: THREE.Mesh[] = [];
  for (let b = 0; b < 28; b++) {
    const bm = new THREE.Mesh(cavBubbleGeo, wingConstructMat);
    whaleMaelstromGroup.add(bm);
    cavBubbles.push(bm);
  }

  // --------------------------------------------------------------------------
  // 5. SCORPION BESPOKE CONSTRUCT (`scorpion_venom_lance` — 过顶毒尾紫电贯杀枪 + 液压双钳剪弧 + 裂地玄武岩柱)
  // --------------------------------------------------------------------------
  const scorpionVenomGroup = new THREE.Group();
  scorpionVenomGroup.visible = false;
  root.add(scorpionVenomGroup);
  const scorpionLanceMat = makeEnergyMat();
  const scorpionShearMat = makeSakugaRibbonMat();

  // Stinger Collimated Rail-Lance Shaft + Helical Coil
  const stingerLanceGroup = new THREE.Group();
  scorpionVenomGroup.add(stingerLanceGroup);
  const lanceBeamGeo = new THREE.CylinderGeometry(0.11, 0.24, 14.5, 16, 1, true);
  lanceBeamGeo.rotateX(Math.PI * 0.5);
  lanceBeamGeo.translate(0, 0, 7.25);
  disposableGeos.push(lanceBeamGeo);
  const stingerCoreBeam = new THREE.Mesh(lanceBeamGeo, scorpionLanceMat);
  stingerLanceGroup.add(stingerCoreBeam);

  // Helical plasma coil around the stinger beam
  const helixPts: THREE.Vector3[] = [];
  for (let k = 0; k <= 48; k++) {
    const f = k / 48;
    const a = f * Math.PI * 10;
    const r = 0.28 + f * 0.22;
    helixPts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, f * 13.8));
  }
  const stingerHelixGeo = new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(helixPts),
    64,
    0.042,
    6,
    false
  );
  disposableGeos.push(stingerHelixGeo);
  const stingerHelixMesh = new THREE.Mesh(stingerHelixGeo, scorpionLanceMat);
  stingerLanceGroup.add(stingerHelixMesh);

  // Twin Hydraulic Shear Pincer Scissor Slash Ribbons
  const pincerShearL = new THREE.Mesh(sakugaSlashRibbonGeo, scorpionShearMat);
  const pincerShearR = new THREE.Mesh(sakugaSlashRibbonGeo, scorpionShearMat);
  scorpionVenomGroup.add(pincerShearL, pincerShearR);

  // --------------------------------------------------------------------------
  // 6. SHARED UPGRADED ROSTER CONSTRUCTS (Flying Swords, Faceted Tectonic Obelisks, Blade Cyclone, Bagua, Claw, Mach)
  // --------------------------------------------------------------------------
  const FLYING_SWORD_COUNT = 12;
  const flyingSwordGroup = new THREE.Group();
  flyingSwordGroup.visible = false;
  root.add(flyingSwordGroup);
  const flyingSwordMat = makeEnergyMat();
  const flyingSwords: THREE.Mesh[] = [];
  for (let i = 0; i < FLYING_SWORD_COUNT; i++) {
    const m = new THREE.Mesh(swordBladeGeo, flyingSwordMat);
    m.scale.set(1.08, 1.15, 1.08);
    flyingSwordGroup.add(m);
    flyingSwords.push(m);
  }

  const SPIKE_COUNT = 9;
  const spikeGroup = new THREE.Group();
  spikeGroup.visible = false;
  root.add(spikeGroup);
  const spikeMat = makeEnergyMat();
  const spikeMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < SPIKE_COUNT; i++) {
    const sMesh = new THREE.Mesh(obeliskSpikeGeo, spikeMat);
    spikeGroup.add(sMesh);
    spikeMeshes.push(sMesh);
  }

  // Upgraded Vortex Blade Cyclone (swept curved sakuga blade ribbons — ZERO wireframe icosahedron ball!)
  const vortexGroup = new THREE.Group();
  vortexGroup.visible = false;
  root.add(vortexGroup);
  const vortexRibbonMat = makeSakugaRibbonMat();
  const vortexRibbons: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const rMesh = new THREE.Mesh(sakugaSlashRibbonGeo, vortexRibbonMat);
    vortexGroup.add(rMesh);
    vortexRibbons.push(rMesh);
  }

  // Tai-Chi / Sonic Sacred Domain (strictly for martial / dragon / sonic characters — NEVER Whale!)
  const domainGroup = new THREE.Group();
  domainGroup.visible = false;
  root.add(domainGroup);
  const baguaTex = createBaguaSigilTexture(maxAnisotropy);
  disposableTexs.push(baguaTex);
  const baguaPlaneGeo = new THREE.PlaneGeometry(9.2, 9.2);
  baguaPlaneGeo.rotateX(-Math.PI * 0.5);
  disposableGeos.push(baguaPlaneGeo);
  const baguaMat = new THREE.MeshBasicMaterial({
    map: baguaTex,
    color: 0x34d399,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  disposableMats.push(baguaMat);
  const baguaDisc = new THREE.Mesh(baguaPlaneGeo, baguaMat);
  baguaDisc.position.y = 0.04;
  domainGroup.add(baguaDisc);

  const torusGeo = new THREE.TorusGeometry(2.65, 0.055, 8, 40);
  disposableGeos.push(torusGeo);
  const domainHarmonicMat = makeEnergyMat();
  const domainHarmonicRings: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const hr = new THREE.Mesh(torusGeo, domainHarmonicMat);
    hr.rotation.x = Math.PI * 0.5;
    domainGroup.add(hr);
    domainHarmonicRings.push(hr);
  }

  const spectralClawGroup = new THREE.Group();
  spectralClawGroup.visible = false;
  root.add(spectralClawGroup);
  const clawMat = makeEnergyMat();
  for (let c = -1; c <= 1; c++) {
    const claw = new THREE.Mesh(clawArcGeo, clawMat);
    claw.position.set(c * 0.88, 0, Math.abs(c) * -0.22);
    claw.rotation.set(0.28, c * -0.14, c * 0.24);
    spectralClawGroup.add(claw);
  }

  const machLanceGroup = new THREE.Group();
  machLanceGroup.visible = false;
  root.add(machLanceGroup);
  const machMat = makeEnergyMat();
  const machCone1 = new THREE.Mesh(machConeGeo, machMat);
  const machCone2 = new THREE.Mesh(machConeGeo, machMat);
  machCone2.position.z = 2.2;
  machCone2.scale.setScalar(0.72);
  const skyLanceShaft = new THREE.Mesh(swordBladeGeo, machMat);
  skyLanceShaft.rotation.x = Math.PI * 0.5;
  skyLanceShaft.scale.set(1.4, 4.2, 1.4);
  skyLanceShaft.position.z = -1.2;
  machLanceGroup.add(machCone1, machCone2, skyLanceShaft);

  // Hexagonal Honeycomb Energy Shields for Bumblebee (`bumblebee_hornet_blitz`)
  const hexRingGeo = new THREE.RingGeometry(0.55, 0.92, 6);
  disposableGeos.push(hexRingGeo);
  const hornetHexGroup = new THREE.Group();
  hornetHexGroup.visible = false;
  root.add(hornetHexGroup);
  const hornetHexMat = makeEnergyMat();
  const hornetHexCells: THREE.Mesh[] = [];
  const hexOffsets: [number, number, number][] = [
    [0, 0, 0],
    [-0.95, 0.56, -0.12],
    [0.95, 0.56, -0.12],
    [-0.95, -0.56, -0.12],
    [0.95, -0.56, -0.12],
  ];
  for (let h = 0; h < hexOffsets.length; h++) {
    const hm = new THREE.Mesh(hexRingGeo, hornetHexMat);
    hm.position.set(hexOffsets[h][0], hexOffsets[h][1], hexOffsets[h][2]);
    hornetHexGroup.add(hm);
    hornetHexCells.push(hm);
  }

  // Orbital Siege Cataclysm (`orbital_siege_cataclysm` — 过肩巨炮三重校准环 + 毁天光柱轰击)
  const buildCompositeMonolithCluster = (mat: THREE.Material): THREE.Group => {
    const grp = new THREE.Group();
    const mainShard = new THREE.Mesh(crystalObeliskGeo, mat);
    mainShard.rotation.set(0.08, 0.25, -0.05);
    grp.add(mainShard);
    for (let k = 0; k < 3; k++) {
      const ang = (k / 3) * Math.PI * 2 + 0.42;
      const subShard = new THREE.Mesh(crystalObeliskGeo, mat);
      const sScale = 0.52 + (k % 2) * 0.14;
      subShard.scale.set(sScale, sScale * 0.78, sScale);
      subShard.position.set(Math.cos(ang) * 0.32, 0.02, Math.sin(ang) * 0.32);
      subShard.rotation.set(Math.sin(ang) * 0.34, ang, -Math.cos(ang) * 0.34);
      grp.add(subShard);
    }
    const baseCollar = new THREE.Mesh(monolithCollarGeo, mat);
    baseCollar.position.y = 0.08;
    grp.add(baseCollar);
    return grp;
  };

  const siegeCataclysmGroup = new THREE.Group();
  siegeCataclysmGroup.visible = false;
  root.add(siegeCataclysmGroup);
  const siegeMat = makeEnergyMat();

  const siegeMuzzleRig = new THREE.Group();
  siegeCataclysmGroup.add(siegeMuzzleRig);
  const siegeMuzzleRings: THREE.Mesh[] = [];
  for (let r = 0; r < 3; r++) {
    const mRing = new THREE.Mesh(hexGateTorusGeo, siegeMat);
    mRing.position.z = 0.28 + r * 0.58;
    mRing.scale.setScalar(0.68 - r * 0.13);
    siegeMuzzleRig.add(mRing);
    siegeMuzzleRings.push(mRing);
  }
  for (let p = 0; p < 4; p++) {
    const a = (p * Math.PI) / 2 + Math.PI * 0.25;
    const prong = new THREE.Mesh(swordBladeGeo, siegeMat);
    prong.position.set(Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0.15);
    prong.rotation.set(Math.PI * 0.44, 0, a - Math.PI * 0.5);
    prong.scale.set(0.42, 0.62, 0.42);
    siegeMuzzleRig.add(prong);
  }

  const siegeImpactZone = new THREE.Group();
  siegeCataclysmGroup.add(siegeImpactZone);
  const skyPillarOuter = new THREE.Mesh(skyPillarOuterGeo, siegeMat);
  const skyPillarInner = new THREE.Mesh(skyPillarInnerGeo, siegeMat);
  siegeImpactZone.add(skyPillarOuter, skyPillarInner);

  const siegeSigilMat = baguaMat.clone();
  disposableMats.push(siegeSigilMat);
  const siegeTargetDisc = new THREE.Mesh(baguaPlaneGeo, siegeSigilMat);
  siegeTargetDisc.position.y = 0.042;
  siegeImpactZone.add(siegeTargetDisc);

  const siegeShockRings: THREE.Mesh[] = [];
  for (let sr = 0; sr < 2; sr++) {
    const ringM = new THREE.Mesh(torusGeo, siegeMat);
    ringM.rotation.x = Math.PI * 0.5;
    siegeImpactZone.add(ringM);
    siegeShockRings.push(ringM);
  }

  const siegeMonoliths: THREE.Group[] = [];
  for (let m = 0; m < 6; m++) {
    const mono = buildCompositeMonolithCluster(siegeMat);
    const ang = (m / 6) * Math.PI * 2 + 0.26;
    mono.position.set(Math.cos(ang) * 2.45, 0, Math.sin(ang) * 2.45);
    mono.rotation.set(Math.sin(ang) * 0.32, -ang + Math.PI * 0.5, -Math.cos(ang) * 0.32);
    siegeImpactZone.add(mono);
    siegeMonoliths.push(mono);
  }

  // Audit counters
  let auditMode: SkillConstructMode | null = null;
  let auditAfterimages = 0;
  let auditFlyingSwords = 0;
  let auditSpikes = 0;
  let auditDomainLikeActive = false;

  const hideAll = () => {
    for (let i = 0; i < afterimagePool.length; i++) afterimagePool[i].group.visible = false;
    lightWingsGroup.visible = false;
    sovereignSwordGroup.visible = false;
    xRiftGroup.visible = false;
    dawnChasmMesh.visible = false;
    spiderWebGroup.visible = false;
    whaleMaelstromGroup.visible = false;
    scorpionVenomGroup.visible = false;
    hornetHexGroup.visible = false;
    flyingSwordGroup.visible = false;
    spikeGroup.visible = false;
    vortexGroup.visible = false;
    domainGroup.visible = false;
    spectralClawGroup.visible = false;
    machLanceGroup.visible = false;
    siegeCataclysmGroup.visible = false;
    auditMode = null;
    auditAfterimages = 0;
    auditFlyingSwords = 0;
    auditSpikes = 0;
    auditDomainLikeActive = false;
  };

  const syncFrame = (input: SkillConstructFrameInput, elapsedSec: number) => {
    if (!input.active) {
      hideAll();
      return;
    }

    hideAll();
    auditMode = input.mode;
    const u = THREE.MathUtils.clamp(input.u01, 0, 1);
    const env = Math.sin(Math.PI * u);

    colorAScratch.set(input.primaryHex);
    colorBScratch.set(input.secondaryHex);

    const cosYaw = Math.cos(input.actorYawRad);
    const sinYaw = Math.sin(input.actorYawRad);

    // ------------------------------------------------------------------------
    // MODE 1: OPTIMUS PRIME ANIME AG / MASAMI OBARI SAKUGA SUITE
    // ------------------------------------------------------------------------
    if (input.mode === 'optimus_sakuga' && input.optimusSakuga && input.optimusSakuga.active) {
      const sak = input.optimusSakuga;

      for (let i = 0; i < 4; i++) {
        const gData = sak.afterimages[i];
        const gRig = afterimagePool[i];
        if (gData.active && gData.alpha > 0.02 && sak.lightWingsIntensity01 <= 0.08) {
          gRig.group.visible = true;
          const wx = input.actorX + gData.offset[0] * cosYaw + gData.offset[2] * sinYaw;
          const wy = gData.offset[1];
          const wz = input.actorZ - gData.offset[0] * sinYaw + gData.offset[2] * cosYaw;
          gRig.group.position.set(wx, wy, wz);
          gRig.group.rotation.set(gData.pitchRad, input.actorYawRad + gData.yawRad, 0);
          gRig.rightArmPivot.rotation.set(
            -1.4 + gData.slashPhase01 * 2.2,
            0.8 - gData.slashPhase01 * 1.8,
            0.4
          );
          gRig.mat.uniforms.uPrimaryColor.value.copy(colorAScratch);
          gRig.mat.uniforms.uSecondaryColor.value.copy(colorBScratch);
          gRig.mat.uniforms.uAlpha.value = gData.alpha;
          gRig.mat.uniforms.uTime.value = elapsedSec;
          auditAfterimages++;
        }
      }

      if (sak.lightWingsIntensity01 > 0.02) {
        lightWingsGroup.visible = true;
        lightWingsGroup.position.copy(input.matrixCoreWorld);
        lightWingsGroup.rotation.set(0, input.actorYawRad, 0);
        lightWingsGroup.scale.setScalar(0.68 + 0.56 * sak.lightWingsIntensity01);
        matrixHaloMesh.rotation.z = elapsedSec * 4.5;
        wingConstructMat.uniforms.uColorA.value.copy(colorAScratch);
        wingConstructMat.uniforms.uColorB.value.copy(colorBScratch);
        wingConstructMat.uniforms.uOpacity.value = 0.80 * sak.lightWingsIntensity01;
        wingConstructMat.uniforms.uTime.value = elapsedSec;
      }

      if (sak.sovereignSwordIntensity01 > 0.02) {
        sovereignSwordGroup.visible = true;
        sovereignSwordGroup.position.copy(input.swordRootWorld);
        dirScratch.subVectors(input.swordTipWorld, input.swordRootWorld);
        if (dirScratch.lengthSq() > 1e-4) {
          dirScratch.normalize();
          sovereignSwordGroup.quaternion.setFromUnitVectors(upVec, dirScratch);
        }
        const bladeGrow = 0.58 + 0.50 * sak.sovereignSwordIntensity01;
        sovereignSwordGroup.scale.set(
          bladeGrow,
          bladeGrow * (0.74 + sak.swordLengthScale * 0.22),
          bladeGrow
        );
        sovereignSwordMat.uniforms.uColorA.value.copy(colorBScratch);
        sovereignSwordMat.uniforms.uColorB.value.copy(colorAScratch);
        sovereignSwordMat.uniforms.uOpacity.value = 0.88 * sak.sovereignSwordIntensity01;
        sovereignSwordMat.uniforms.uTime.value = elapsedSec;
      }

      if (sak.dimensionalXRiftProgress01 > 0.01) {
        const pRift = sak.dimensionalXRiftProgress01;
        xRiftGroup.visible = true;
        xRiftGroup.position.set(
          input.actorX + sinYaw * 5.0,
          2.85,
          input.actorZ + cosYaw * 5.0
        );
        xRiftGroup.rotation.set(0, input.actorYawRad, 0);
        xRiftGroup.scale.setScalar(0.75 + pRift * 0.85);
        xRiftSlashArms[0].rotation.set(Math.PI * 0.52, pRift * 1.4, -0.74);
        xRiftSlashArms[1].rotation.set(Math.PI * 0.48, -pRift * 1.4, 0.74);
        xRiftRibbonMat.uniforms.uColorA.value.copy(colorAScratch);
        xRiftRibbonMat.uniforms.uColorB.value.copy(colorBScratch);
        xRiftRibbonMat.uniforms.uOpacity.value = Math.sin(Math.PI * pRift) * 0.88;
        xRiftRibbonMat.uniforms.uTime.value = elapsedSec;
      }

      if (sak.groundChasmProgress01 > 0.01) {
        const pChasm = sak.groundChasmProgress01;
        dawnChasmMesh.visible = true;
        const chasmLen = 0.25 + 0.75 * Math.min(1, pChasm * 2.4);
        dawnChasmMesh.position.set(
          input.actorX + sinYaw * (2.2 + 7.5 * chasmLen),
          0.035,
          input.actorZ + cosYaw * (2.2 + 7.5 * chasmLen)
        );
        dawnChasmMesh.rotation.y = input.actorYawRad;
        dawnChasmMesh.scale.set(0.65 + 0.65 * Math.sin(Math.PI * pChasm), 1, chasmLen);
        chasmMat.uniforms.uColorA.value.copy(colorBScratch);
        chasmMat.uniforms.uColorB.value.copy(colorAScratch);
        chasmMat.uniforms.uOpacity.value = (1 - Math.max(0, (pChasm - 0.55) / 0.45)) * 0.85;
        chasmMat.uniforms.uTime.value = elapsedSec;
      }
      return;
    }

    // ------------------------------------------------------------------------
    // MODE 2: SPIDER BESPOKE 3D LASER-SILK WEB ARENA & 8-SPEAR SLASH ARCS
    // ------------------------------------------------------------------------
    if (input.mode === 'spider_laser_web') {
      spiderWebGroup.visible = true;
      auditDomainLikeActive = true;
      spiderWebGroup.position.set(input.actorX, 0, input.actorZ);
      spiderWebGroup.rotation.y = input.actorYawRad;

      const webBuild = THREE.MathUtils.smoothstep(u, 0.04, 0.34);
      const webFade = 1 - THREE.MathUtils.smoothstep(u, 0.80, 1.0);
      const webEnv = webBuild * webFade;

      spiderSilkMat.uniforms.uColorA.value.copy(colorAScratch);
      spiderSilkMat.uniforms.uColorB.value.copy(colorBScratch);
      spiderSilkMat.uniforms.uOpacity.value = webEnv * 0.76;
      spiderSilkMat.uniforms.uTime.value = elapsedSec;

      // The eight lances open with the fan and hold until the stab resolves.
      const fanOpen = THREE.MathUtils.smoothstep(u, 0.06, 0.40) * (1 - THREE.MathUtils.smoothstep(u, 0.86, 1.0));
      for (let i = 0; i < spiderSpearLances.length; i++) {
        const lance = spiderSpearLances[i];
        const dir = spiderLanceDir[i];
        const root = spiderLanceRoot[i];
        const length = 1.92 * (0.34 + 0.66 * fanOpen);
        lance.scale.set(2.6 * (0.4 + 0.6 * fanOpen), length, 2.6 * (0.4 + 0.6 * fanOpen));
        lance.position.copy(root).addScaledVector(dir, length * 0.5);
      }
      // The ground anchor is a reference, not an effect: fixed size, no spin.
      spiderGroundAnchor.scale.setScalar(2.15 + 0.10 * fanOpen);

      spiderSlashMat.uniforms.uColorA.value.copy(colorBScratch);
      spiderSlashMat.uniforms.uColorB.value.copy(colorAScratch);
      spiderSlashMat.uniforms.uOpacity.value = env * 0.88;
      spiderSlashMat.uniforms.uTime.value = elapsedSec;

      for (let s = 0; s < spiderSpearArcs.length; s++) {
        const arc = spiderSpearArcs[s];
        const dir = spiderLanceDir[s];
        const root = spiderLanceRoot[s];
        const side = s % 2 === 0 ? -1 : 1;
        arc.position.copy(root).addScaledVector(dir, 1.05);
        arc.rotation.set(-Math.atan2(dir.y, Math.abs(dir.x)) * side, 0, 0);
        arc.scale.setScalar((0.52 + 0.12 * s) * (0.42 + 0.58 * env));
      }
      return;
    }

    // ------------------------------------------------------------------------
    // MODE 3: WHALE BESPOKE 3D ABYSSAL HYDRO-VORTEX MAELSTROM & TSUNAMI SHOCK-WALLS
    // ------------------------------------------------------------------------
    if (input.mode === 'whale_abyssal_maelstrom') {
      whaleMaelstromGroup.visible = true;
      auditDomainLikeActive = true;
      whaleMaelstromGroup.position.set(
        input.actorX + sinYaw * 1.35,
        0.02,
        input.actorZ + cosYaw * 1.35
      );

      const surge = Math.sin(Math.PI * Math.pow(u, 0.72));
      maelstromOuterFunnel.rotation.y = elapsedSec * 3.8;
      maelstromInnerFunnel.rotation.y = -elapsedSec * 5.2;
      const fScaleXZ = 0.55 + surge * 0.92;
      const fScaleY = 0.42 + surge * 0.95;
      maelstromOuterFunnel.scale.set(fScaleXZ, fScaleY, fScaleXZ);
      maelstromInnerFunnel.scale.set(fScaleXZ * 0.66, fScaleY * 1.12, fScaleXZ * 0.66);

      hydroMaelstromMat.uniforms.uColorA.value.copy(colorBScratch);
      hydroMaelstromMat.uniforms.uColorB.value.copy(colorAScratch);
      hydroMaelstromMat.uniforms.uOpacity.value = env * 0.84;
      hydroMaelstromMat.uniforms.uTime.value = elapsedSec;

      tsunamiSlashMat.uniforms.uColorA.value.set('#ccfaff');
      tsunamiSlashMat.uniforms.uColorB.value.copy(colorAScratch);
      tsunamiSlashMat.uniforms.uOpacity.value = env * 0.86;
      tsunamiSlashMat.uniforms.uTime.value = elapsedSec;

      for (let w = 0; w < tsunamiCrescents.length; w++) {
        const wave = tsunamiCrescents[w];
        const waveProgress = (u * 1.9 + w * 0.32) % 1.0;
        wave.position.set(0, 0.25 + waveProgress * 2.8, 0);
        wave.rotation.set(0.18 * (w - 1), elapsedSec * 5.5 + w * 2.1, 0);
        wave.scale.setScalar(0.72 + waveProgress * 1.35);
      }

      wingConstructMat.uniforms.uColorA.value.set('#e0faff');
      wingConstructMat.uniforms.uColorB.value.copy(colorBScratch);
      wingConstructMat.uniforms.uOpacity.value = env * 0.78;
      wingConstructMat.uniforms.uTime.value = elapsedSec;

      for (let b = 0; b < cavBubbles.length; b++) {
        const bm = cavBubbles[b];
        const frac = b / cavBubbles.length;
        const ang = frac * Math.PI * 2 + elapsedSec * 4.6;
        const yRise = ((u * 2.4 + frac) % 1.0) * 5.2;
        const rOrbit = (1.8 + yRise * 0.52) * fScaleXZ;
        bm.position.set(Math.cos(ang) * rOrbit, yRise, Math.sin(ang) * rOrbit);
        bm.scale.setScalar(0.65 + (b % 4) * 0.35);
      }
      return;
    }

    // ------------------------------------------------------------------------
    // MODE 4: SCORPION BESPOKE OVERHEAD STINGER RAIL-LANCE + HYDRAULIC SHEAR ARCS + BASALT OBELISKS
    // ------------------------------------------------------------------------
    if (input.mode === 'scorpion_venom_lance') {
      scorpionVenomGroup.visible = true;
      scorpionVenomGroup.position.set(input.actorX, 0, input.actorZ);
      scorpionVenomGroup.rotation.y = input.actorYawRad;

      // 4A. Twin Hydraulic Shear Scissor Slash Arcs in front of pincers!
      const shearEnv = Math.sin(Math.PI * THREE.MathUtils.clamp((u - 0.12) / 0.72, 0, 1));
      scorpionShearMat.uniforms.uColorA.value.copy(colorAScratch);
      scorpionShearMat.uniforms.uColorB.value.copy(colorBScratch);
      scorpionShearMat.uniforms.uOpacity.value = shearEnv * 0.88;
      scorpionShearMat.uniforms.uTime.value = elapsedSec;

      pincerShearL.visible = shearEnv > 0.02;
      pincerShearR.visible = shearEnv > 0.02;
      pincerShearL.position.set(-0.35, 2.35, 2.15);
      pincerShearR.position.set(0.35, 2.35, 2.15);
      pincerShearL.rotation.set(0.18, -0.6 + shearEnv * 1.6, 0.38);
      pincerShearR.rotation.set(0.18, 0.6 - shearEnv * 1.6, -0.38);
      pincerShearL.scale.setScalar(0.88 + shearEnv * 0.35);
      pincerShearR.scale.setScalar(0.88 + shearEnv * 0.35);

      // 4B. Overhead Stinger Collimated Venom Plasma Rail-Lance aiming diagonally downrange!
      const lanceEnv =
        THREE.MathUtils.smoothstep(u, 0.20, 0.34) * (1 - THREE.MathUtils.smoothstep(u, 0.82, 0.96));
      stingerLanceGroup.visible = lanceEnv > 0.02;
      if (stingerLanceGroup.visible) {
        stingerLanceGroup.position.set(0, 5.38 + input.actorY * 0.5, 1.42);
        stingerLanceGroup.rotation.set(0.38, 0, 0);
        stingerHelixMesh.rotation.z = elapsedSec * 14.0;
        const pulse = 0.88 + 0.22 * Math.sin(elapsedSec * 42.0);
        stingerCoreBeam.scale.set(lanceEnv * pulse, lanceEnv * pulse, 1.0);
        scorpionLanceMat.uniforms.uColorA.value.copy(colorAScratch);
        scorpionLanceMat.uniforms.uColorB.value.copy(colorBScratch);
        scorpionLanceMat.uniforms.uOpacity.value = lanceEnv * 0.90;
        scorpionLanceMat.uniforms.uTime.value = elapsedSec;
      }

      // 4C. Faceted Jagged Basalt-Venom Obelisks erupting in a V-corridor flanking the rail-lance!
      spikeGroup.visible = true;
      spikeGroup.position.set(input.actorX, 0, input.actorZ);
      spikeGroup.rotation.y = input.actorYawRad;
      spikeMat.uniforms.uColorA.value.copy(colorAScratch);
      spikeMat.uniforms.uColorB.value.copy(colorBScratch);
      spikeMat.uniforms.uOpacity.value = Math.min(0.84, env * 1.15);
      spikeMat.uniforms.uTime.value = elapsedSec;

      for (let i = 0; i < SPIKE_COUNT; i++) {
        const sMesh = spikeMeshes[i];
        const trig = 0.22 + i * 0.045;
        const rise = THREE.MathUtils.smoothstep(u, trig, trig + 0.09);
        const sink = THREE.MathUtils.smoothstep(u, 0.84, 0.99);
        const h = rise * (1 - sink);
        sMesh.visible = h > 0.02;
        if (sMesh.visible) {
          const flankSign = i % 2 === 0 ? -1 : 1;
          const zDist = 3.2 + i * 1.15;
          const latSpread = flankSign * (0.95 + i * 0.24);
          sMesh.position.set(latSpread, -0.35 + h * 0.35, zDist);
          sMesh.rotation.set(0.36 + (i % 2) * 0.10, flankSign * 0.35, flankSign * -0.28);
          sMesh.scale.set(0.68 + i * 0.04, (0.64 + (i / SPIKE_COUNT) * 0.86) * h, 0.68 + i * 0.04);
          auditSpikes++;
        }
      }
      return;
    }

    // ------------------------------------------------------------------------
    // MODE 4B: BUMBLEBEE BESPOKE HORNET BOXER BLITZ (`bumblebee_hornet_blitz`)
    // Z-Step Golden-Cyan Boxer Afterimages + Hexagonal Honeycomb Energy Barrier + Plasma Stinger Arcs
    // ------------------------------------------------------------------------
    if (input.mode === 'bumblebee_hornet_blitz') {
      auditDomainLikeActive = true;
      const ghostEnv = Math.sin(Math.PI * THREE.MathUtils.clamp((u - 0.06) / 0.86, 0, 1));
      if (ghostEnv > 0.02) {
        for (let i = 0; i < 4; i++) {
          const gRig = afterimagePool[i];
          gRig.group.visible = true;
          const lagDist = (i + 1) * 0.98;
          const weaveX = Math.sin((u - i * 0.07) * Math.PI * 3.6) * 1.12;
          gRig.group.position.set(
            input.actorX + weaveX * cosYaw - sinYaw * lagDist,
            Math.max(0, input.actorY * (0.88 - i * 0.16)),
            input.actorZ - weaveX * sinYaw - cosYaw * lagDist
          );
          gRig.group.rotation.set(0.28, input.actorYawRad - weaveX * 0.14, -weaveX * 0.18);
          gRig.rightArmPivot.rotation.set(-1.45 + i * 0.52, -0.45 + i * 0.32, 0.28);
          gRig.mat.uniforms.uPrimaryColor.value.copy(colorAScratch);
          gRig.mat.uniforms.uSecondaryColor.value.copy(colorBScratch);
          gRig.mat.uniforms.uAlpha.value = ghostEnv * (0.72 - i * 0.14);
          gRig.mat.uniforms.uTime.value = elapsedSec;
          auditAfterimages++;
        }
      }

      // 5-Cell Hexagonal Honeycomb Energy Shield Barrier in front of Bumblebee
      hornetHexGroup.visible = true;
      hornetHexGroup.position.set(
        input.actorX + sinYaw * 2.15,
        2.55 + input.actorY * 0.65,
        input.actorZ + cosYaw * 2.15
      );
      hornetHexGroup.rotation.set(0, input.actorYawRad, 0);
      hornetHexGroup.scale.setScalar(0.68 + 0.52 * env);
      for (let h = 0; h < hornetHexCells.length; h++) {
        hornetHexCells[h].rotation.z = elapsedSec * (h % 2 === 0 ? 2.6 : -2.6);
      }
      hornetHexMat.uniforms.uColorA.value.copy(colorAScratch);
      hornetHexMat.uniforms.uColorB.value.copy(colorBScratch);
      hornetHexMat.uniforms.uOpacity.value = env * 0.80;
      hornetHexMat.uniforms.uTime.value = elapsedSec;

      // Swept Golden-Cyan Stinger Uppercut X-Slash Ribbons
      if (u > 0.18 && u < 0.92) {
        const pR = (u - 0.18) / 0.74;
        xRiftGroup.visible = true;
        xRiftGroup.position.set(
          input.actorX + sinYaw * 3.4,
          2.35 + input.actorY * 0.62,
          input.actorZ + cosYaw * 3.4
        );
        xRiftGroup.rotation.set(-0.24, input.actorYawRad, 0);
        xRiftGroup.scale.setScalar(0.68 + pR * 0.62);
        xRiftSlashArms[0].rotation.set(Math.PI * 0.42, pR * 1.65, -0.82);
        xRiftSlashArms[1].rotation.set(Math.PI * 0.58, -pR * 1.65, 0.82);
        xRiftRibbonMat.uniforms.uColorA.value.copy(colorAScratch);
        xRiftRibbonMat.uniforms.uColorB.value.copy(colorBScratch);
        xRiftRibbonMat.uniforms.uOpacity.value = Math.sin(Math.PI * pR) * 0.88;
        xRiftRibbonMat.uniforms.uTime.value = elapsedSec;
      }
      return;
    }

    // ------------------------------------------------------------------------
    // MODE 4C: GRIMLOCK BESPOKE MAGMA TYRANT (`grimlock_magma_tyrant`)
    // Right-Arm T-Rex Jaw Collimated Magma Hyper-Lance + Blazing Spectral Fang-Claw + 9 Volcanic Obelisks
    // ------------------------------------------------------------------------
    if (input.mode === 'grimlock_magma_tyrant') {
      auditDomainLikeActive = true;
      // 1. Giant Blazing Spectral T-Rex Fang-Claw Cleave Arcs
      const clawU = THREE.MathUtils.clamp((u - 0.08) / 0.78, 0, 1);
      if (clawU > 0.01 && clawU < 0.99) {
        spectralClawGroup.visible = true;
        const fwd = 2.2 + clawU * 4.2;
        spectralClawGroup.position.set(
          input.actorX + sinYaw * fwd,
          2.65 + input.actorY * 0.4 - clawU * 0.65,
          input.actorZ + cosYaw * fwd
        );
        spectralClawGroup.rotation.set(0.32 + clawU * 0.52, input.actorYawRad, -0.22);
        spectralClawGroup.scale.setScalar(0.88 + Math.sin(Math.PI * clawU) * 0.62);
        clawMat.uniforms.uColorA.value.copy(colorAScratch);
        clawMat.uniforms.uColorB.value.copy(colorBScratch);
        clawMat.uniforms.uOpacity.value = Math.sin(Math.PI * clawU) * 0.86;
        clawMat.uniforms.uTime.value = elapsedSec;
      }

      // 2. Right-Arm T-Rex Skull Jaw Collimated Magma Plasma Lance + Helical Flame Coil
      const roarEnv =
        THREE.MathUtils.smoothstep(u, 0.22, 0.36) * (1 - THREE.MathUtils.smoothstep(u, 0.82, 0.96));
      if (roarEnv > 0.02) {
        scorpionVenomGroup.visible = true;
        pincerShearL.visible = false;
        pincerShearR.visible = false;
        scorpionVenomGroup.position.set(0, 0, 0);
        scorpionVenomGroup.rotation.set(0, 0, 0);
        stingerLanceGroup.visible = true;
        stingerLanceGroup.position.copy(input.matrixCoreWorld);
        stingerLanceGroup.rotation.set(0.14, input.actorYawRad, 0);
        stingerHelixMesh.rotation.z = -elapsedSec * 16.0;
        const pulse = 0.92 + 0.24 * Math.sin(elapsedSec * 38.0);
        stingerCoreBeam.scale.set(roarEnv * pulse * 1.18, roarEnv * pulse * 1.18, 1.0);
        scorpionLanceMat.uniforms.uColorA.value.copy(colorBScratch);
        scorpionLanceMat.uniforms.uColorB.value.copy(colorAScratch);
        scorpionLanceMat.uniforms.uOpacity.value = roarEnv * 0.88;
        scorpionLanceMat.uniforms.uTime.value = elapsedSec;
      }

      // 3. 9 Erupting Volcanic Basalt Obelisks along the magma roar corridor
      spikeGroup.visible = true;
      spikeGroup.position.set(input.actorX, 0, input.actorZ);
      spikeGroup.rotation.y = input.actorYawRad;
      spikeMat.uniforms.uColorA.value.copy(colorBScratch);
      spikeMat.uniforms.uColorB.value.copy(colorAScratch);
      spikeMat.uniforms.uOpacity.value = Math.min(0.86, env * 1.18);
      spikeMat.uniforms.uTime.value = elapsedSec;

      for (let i = 0; i < SPIKE_COUNT; i++) {
        const sMesh = spikeMeshes[i];
        const trig = 0.18 + i * 0.05;
        const rise = THREE.MathUtils.smoothstep(u, trig, trig + 0.09);
        const sink = THREE.MathUtils.smoothstep(u, 0.84, 0.99);
        const h = rise * (1 - sink);
        sMesh.visible = h > 0.02;
        if (sMesh.visible) {
          const flankSign = i % 2 === 0 ? -1 : 1;
          const zDist = 2.6 + i * 1.18;
          const latSpread = flankSign * (0.85 + i * 0.22);
          sMesh.position.set(latSpread, -0.35 + h * 0.35, zDist);
          sMesh.rotation.set(0.32 + (i % 2) * 0.12, flankSign * 0.28, flankSign * -0.24);
          sMesh.scale.set(0.76 + i * 0.05, (0.72 + (i / SPIKE_COUNT) * 0.92) * h, 0.76 + i * 0.05);
          auditSpikes++;
        }
      }
      return;
    }

    // ------------------------------------------------------------------------
    // MODE 4D: SKYDRAGON BESPOKE CELESTIAL TEMPEST (`skydragon_celestial_tempest`)
    // Sacred Azure-Gold Tai-Chi Thunder Domain + 12 Orbiting Celestial Halberd-Blades + Coiled Dragon Breath Lance
    // ------------------------------------------------------------------------
    if (input.mode === 'skydragon_celestial_tempest') {
      auditDomainLikeActive = true;
      // 1. Floating Celestial Tai-Chi Thunder Sigil & Ascending Harmonic Rings
      domainGroup.visible = true;
      domainGroup.position.set(input.actorX, 0, input.actorZ + 0.85);
      baguaDisc.rotation.z = elapsedSec * 1.65;
      const dScale = 0.55 + 0.72 * Math.sin(Math.PI * Math.pow(u, 0.65));
      baguaDisc.scale.setScalar(dScale);
      baguaMat.color.copy(colorAScratch);
      baguaMat.opacity = env * 0.78;

      domainHarmonicMat.uniforms.uColorA.value.copy(colorAScratch);
      domainHarmonicMat.uniforms.uColorB.value.copy(colorBScratch);
      domainHarmonicMat.uniforms.uOpacity.value = env * 0.72;
      domainHarmonicMat.uniforms.uTime.value = elapsedSec;
      for (let i = 0; i < domainHarmonicRings.length; i++) {
        const hr = domainHarmonicRings[i];
        const waveU = (u * 2.4 + i * 0.33) % 1.0;
        hr.position.y = 1.15 + waveU * 4.4;
        hr.scale.setScalar(0.75 + waveU * 0.95);
      }

      // 2. 12 Telekinetic Celestial Thunder Halberd-Blades orbiting & diving downrange!
      flyingSwordGroup.visible = true;
      flyingSwordGroup.position.set(input.actorX, 0, input.actorZ);
      flyingSwordGroup.rotation.y = input.actorYawRad;
      flyingSwordMat.uniforms.uColorA.value.copy(colorBScratch);
      flyingSwordMat.uniforms.uColorB.value.copy(colorAScratch);
      flyingSwordMat.uniforms.uOpacity.value = Math.min(0.86, env * 1.15);
      flyingSwordMat.uniforms.uTime.value = elapsedSec;

      for (let i = 0; i < FLYING_SWORD_COUNT; i++) {
        const m = flyingSwords[i];
        const ringFrac = i / FLYING_SWORD_COUNT;
        const orbitAng = ringFrac * Math.PI * 2 + elapsedSec * 4.2;
        const launchT = THREE.MathUtils.smoothstep(u, 0.44 + ringFrac * 0.18, 0.78 + ringFrac * 0.14);
        const haloX = Math.cos(orbitAng) * 2.95;
        const haloY = 3.85 + input.actorY * 0.68 + Math.sin(orbitAng) * 1.45;
        const haloZ = -0.25;
        const targetX = (ringFrac - 0.5) * 6.4;
        const targetY = 0.35;
        const targetZ = 4.2 + (i % 4) * 1.55;

        m.position.set(
          THREE.MathUtils.lerp(haloX, targetX, launchT),
          THREE.MathUtils.lerp(haloY, targetY, launchT),
          THREE.MathUtils.lerp(haloZ, targetZ, launchT)
        );
        m.rotation.set(
          THREE.MathUtils.lerp(0.18, Math.PI * 0.78, launchT),
          (ringFrac - 0.5) * 0.35,
          THREE.MathUtils.lerp(orbitAng - Math.PI * 0.5, 0, launchT)
        );
        auditFlyingSwords++;
      }

      // 3. Right-Shoulder Coiled Dragon Head Lightning Breath Lance
      const breathEnv =
        THREE.MathUtils.smoothstep(u, 0.24, 0.38) * (1 - THREE.MathUtils.smoothstep(u, 0.80, 0.94));
      if (breathEnv > 0.02) {
        scorpionVenomGroup.visible = true;
        pincerShearL.visible = false;
        pincerShearR.visible = false;
        scorpionVenomGroup.position.set(0, 0, 0);
        scorpionVenomGroup.rotation.set(0, 0, 0);
        stingerLanceGroup.visible = true;
        stingerLanceGroup.position.set(
          input.actorX + cosYaw * 0.92 + sinYaw * 0.65,
          4.95 + input.actorY * 0.72,
          input.actorZ - sinYaw * 0.92 + cosYaw * 0.65
        );
        stingerLanceGroup.rotation.set(0.30, input.actorYawRad, 0);
        stingerHelixMesh.rotation.z = elapsedSec * 18.0;
        stingerCoreBeam.scale.set(breathEnv * 0.96, breathEnv * 0.96, 1.0);
        scorpionLanceMat.uniforms.uColorA.value.copy(colorAScratch);
        scorpionLanceMat.uniforms.uColorB.value.copy(colorBScratch);
        scorpionLanceMat.uniforms.uOpacity.value = breathEnv * 0.86;
        scorpionLanceMat.uniforms.uTime.value = elapsedSec;
      }
      return;
    }

    // ------------------------------------------------------------------------
    // MODE 4E: DEVASTATOR BESPOKE VORTEX GRINDER & SIEGE CANNON (`devastator_vortex_grinder`)
    // Chest Bulldozer Vortex Suction Cyclone + Over-Shoulder Crane Siege Beam + 9 Tectonic Slag Obelisks
    // ------------------------------------------------------------------------
    if (input.mode === 'devastator_vortex_grinder') {
      auditDomainLikeActive = true;
      // 1. Swirling Purple-Lime Chest Vortex Grinder Suction Cyclone (compact chest-framed funnel!)
      vortexGroup.visible = true;
      vortexGroup.position.set(
        input.actorX + sinYaw * 1.65,
        2.65 + input.actorY * 0.45,
        input.actorZ + cosYaw * 1.65
      );
      vortexRibbonMat.uniforms.uColorA.value.copy(colorAScratch);
      vortexRibbonMat.uniforms.uColorB.value.copy(colorBScratch);
      vortexRibbonMat.uniforms.uOpacity.value = env * 0.62;
      vortexRibbonMat.uniforms.uTime.value = elapsedSec;
      for (let i = 0; i < vortexRibbons.length; i++) {
        const rMesh = vortexRibbons[i];
        const dir = i % 2 === 0 ? 1 : -1;
        rMesh.position.y = (i - 2) * 0.36;
        rMesh.rotation.set(
          0.38 + Math.sin(elapsedSec * 6.0 + i) * 0.18,
          elapsedSec * 9.2 * dir + i * 1.25,
          i * 0.22 * dir
        );
        rMesh.scale.setScalar((0.26 + i * 0.065) * (0.45 + 0.55 * env));
      }

      // 2. Over-Shoulder Truss Crane Siege Rail-Cannon Beam (anchored directly at live 3D Crane Muzzle!)
      const siegeEnv =
        THREE.MathUtils.smoothstep(u, 0.24, 0.36) * (1 - THREE.MathUtils.smoothstep(u, 0.82, 0.95));
      if (siegeEnv > 0.02) {
        scorpionVenomGroup.visible = true;
        pincerShearL.visible = false;
        pincerShearR.visible = false;
        scorpionVenomGroup.position.set(0, 0, 0);
        scorpionVenomGroup.rotation.set(0, 0, 0);
        stingerLanceGroup.visible = true;
        if (input.muzzleWorld.lengthSq() > 0.01) {
          stingerLanceGroup.position.copy(input.muzzleWorld);
        } else {
          stingerLanceGroup.position.set(
            input.actorX + cosYaw * 0.96 + sinYaw * 2.15,
            5.76 + input.actorY * 0.55,
            input.actorZ - sinYaw * 0.96 + cosYaw * 2.15
          );
        }
        stingerLanceGroup.rotation.set(0.28, input.actorYawRad, 0);
        stingerHelixMesh.rotation.z = -elapsedSec * 15.0;
        const pulse = 0.92 + 0.22 * Math.sin(elapsedSec * 40.0);
        stingerCoreBeam.scale.set(siegeEnv * pulse * 1.22, siegeEnv * pulse * 1.22, 1.0);
        scorpionLanceMat.uniforms.uColorA.value.copy(colorAScratch);
        scorpionLanceMat.uniforms.uColorB.value.copy(colorBScratch);
        scorpionLanceMat.uniforms.uOpacity.value = siegeEnv * 0.88;
        scorpionLanceMat.uniforms.uTime.value = elapsedSec;
      }

      // 3. 9 Heavy-Industry Tectonic Slag Obelisks torn up by the Excavator Ripper & Siege Impact
      spikeGroup.visible = true;
      spikeGroup.position.set(input.actorX, 0, input.actorZ);
      spikeGroup.rotation.y = input.actorYawRad;
      spikeMat.uniforms.uColorA.value.copy(colorBScratch);
      spikeMat.uniforms.uColorB.value.copy(colorAScratch);
      spikeMat.uniforms.uOpacity.value = Math.min(0.86, env * 1.2);
      spikeMat.uniforms.uTime.value = elapsedSec;
      for (let i = 0; i < SPIKE_COUNT; i++) {
        const sMesh = spikeMeshes[i];
        const trig = 0.16 + i * 0.048;
        const rise = THREE.MathUtils.smoothstep(u, trig, trig + 0.09);
        const sink = THREE.MathUtils.smoothstep(u, 0.84, 0.99);
        const h = rise * (1 - sink);
        sMesh.visible = h > 0.02;
        if (sMesh.visible) {
          const zDist = 2.15 + i * 1.12;
          const latSpread = ((i % 3) - 1) * (0.72 + i * 0.16);
          sMesh.position.set(latSpread, -0.35 + h * 0.35, zDist);
          sMesh.rotation.set(0.32 + (i % 2) * 0.10, i * 0.65, ((i % 3) - 1) * -0.22);
          sMesh.scale.set(0.82 + i * 0.05, (0.76 + (i / SPIKE_COUNT) * 0.94) * h, 0.82 + i * 0.05);
          auditSpikes++;
        }
      }
      return;
    }

    // ------------------------------------------------------------------------
    // MODE 5: PHANTOM AFTERIMAGE BLITZ (`afterimage_blitz`)
    // ------------------------------------------------------------------------
    if (input.mode === 'afterimage_blitz') {
      const ghostEnv = Math.sin(Math.PI * THREE.MathUtils.clamp((u - 0.12) / 0.76, 0, 1));
      if (ghostEnv > 0.03) {
        for (let i = 0; i < 3; i++) {
          const gRig = afterimagePool[i];
          gRig.group.visible = true;
          const lagDist = (i + 1) * 1.15;
          const zigX = Math.sin((u - i * 0.08) * Math.PI * 3.0) * 0.95;
          gRig.group.position.set(
            input.actorX + zigX * cosYaw - sinYaw * lagDist,
            Math.max(0, input.actorY * (0.85 - i * 0.18)),
            input.actorZ - zigX * sinYaw - cosYaw * lagDist
          );
          gRig.group.rotation.set(0.24, input.actorYawRad, -zigX * 0.15);
          gRig.rightArmPivot.rotation.set(-1.2 + i * 0.65, 0.7 - i * 0.55, 0.35);
          gRig.mat.uniforms.uPrimaryColor.value.copy(colorAScratch);
          gRig.mat.uniforms.uSecondaryColor.value.copy(colorBScratch);
          gRig.mat.uniforms.uAlpha.value = ghostEnv * (0.64 - i * 0.16);
          gRig.mat.uniforms.uTime.value = elapsedSec;
          auditAfterimages++;
        }
      }
      if (u > 0.30 && u < 0.88) {
        const pR = (u - 0.30) / 0.58;
        xRiftGroup.visible = true;
        xRiftGroup.position.set(
          input.actorX + sinYaw * 3.6,
          2.45 + input.actorY * 0.5,
          input.actorZ + cosYaw * 3.6
        );
        xRiftGroup.rotation.set(0, input.actorYawRad, 0);
        xRiftGroup.scale.setScalar(0.62 + pR * 0.58);
        xRiftSlashArms[0].rotation.set(Math.PI * 0.52, pR * 1.3, -0.74);
        xRiftSlashArms[1].rotation.set(Math.PI * 0.48, -pR * 1.3, 0.74);
        xRiftRibbonMat.uniforms.uColorA.value.copy(colorAScratch);
        xRiftRibbonMat.uniforms.uColorB.value.copy(colorBScratch);
        xRiftRibbonMat.uniforms.uOpacity.value = Math.sin(Math.PI * pR) * 0.82;
        xRiftRibbonMat.uniforms.uTime.value = elapsedSec;
      }
      return;
    }

    // ------------------------------------------------------------------------
    // MODE 6: 12 TELEKINETIC FLYING SWORD FORMATION (`flying_sword_formation`)
    // ------------------------------------------------------------------------
    if (input.mode === 'flying_sword_formation') {
      flyingSwordGroup.visible = true;
      flyingSwordGroup.position.set(input.actorX, 0, input.actorZ);
      flyingSwordGroup.rotation.y = input.actorYawRad;
      flyingSwordMat.uniforms.uColorA.value.copy(colorAScratch);
      flyingSwordMat.uniforms.uColorB.value.copy(colorBScratch);
      flyingSwordMat.uniforms.uOpacity.value = Math.min(0.85, env * 1.15);
      flyingSwordMat.uniforms.uTime.value = elapsedSec;

      for (let i = 0; i < FLYING_SWORD_COUNT; i++) {
        const m = flyingSwords[i];
        const ringFrac = i / FLYING_SWORD_COUNT;
        const orbitAng = ringFrac * Math.PI * 2 + elapsedSec * 3.8;
        const launchT = THREE.MathUtils.smoothstep(u, 0.52 + ringFrac * 0.16, 0.80 + ringFrac * 0.14);
        const haloX = Math.cos(orbitAng) * 2.55;
        const haloY = 2.45 + input.actorY * 0.62 + Math.sin(orbitAng) * 1.35;
        const haloZ = -0.35;

        const targetX = (ringFrac - 0.5) * 5.8;
        const targetY = 0.25;
        const targetZ = 3.8 + (i % 4) * 1.45;

        m.position.set(
          THREE.MathUtils.lerp(haloX, targetX, launchT),
          THREE.MathUtils.lerp(haloY, targetY, launchT),
          THREE.MathUtils.lerp(haloZ, targetZ, launchT)
        );
        m.rotation.set(
          THREE.MathUtils.lerp(0.18, Math.PI * 0.76, launchT),
          (ringFrac - 0.5) * 0.32,
          THREE.MathUtils.lerp(orbitAng - Math.PI * 0.5, 0, launchT)
        );
        auditFlyingSwords++;
      }
      return;
    }

    // ------------------------------------------------------------------------
    // MODE 7: 9 FACETED TECTONIC OBELISK ERUPTIONS (`tectonic_spike_eruption`)
    // ------------------------------------------------------------------------
    if (input.mode === 'tectonic_spike_eruption') {
      spikeGroup.visible = true;
      spikeGroup.position.set(input.actorX, 0, input.actorZ);
      spikeGroup.rotation.y = input.actorYawRad;
      spikeMat.uniforms.uColorA.value.copy(colorAScratch);
      spikeMat.uniforms.uColorB.value.copy(colorBScratch);
      spikeMat.uniforms.uOpacity.value = Math.min(0.86, env * 1.2);
      spikeMat.uniforms.uTime.value = elapsedSec;

      for (let i = 0; i < SPIKE_COUNT; i++) {
        const sMesh = spikeMeshes[i];
        const trig = 0.24 + i * 0.048;
        const rise = THREE.MathUtils.smoothstep(u, trig, trig + 0.10);
        const sink = THREE.MathUtils.smoothstep(u, 0.84, 0.99);
        const h = rise * (1 - sink);
        sMesh.visible = h > 0.02;
        if (sMesh.visible) {
          const zDist = 1.75 + i * 1.05;
          const latSpread = ((i % 3) - 1) * (0.55 + i * 0.12);
          const heightScale = (0.72 + (i / SPIKE_COUNT) * 0.88) * h;
          sMesh.position.set(latSpread, -0.35 + h * 0.35, zDist);
          sMesh.rotation.set(0.28 + (i % 2) * 0.10, i * 0.7, ((i % 3) - 1) * -0.18);
          sMesh.scale.set(0.75 + i * 0.05, heightScale, 0.75 + i * 0.05);
          auditSpikes++;
        }
      }
      return;
    }

    // ------------------------------------------------------------------------
    // MODE 8: 360° SAKUGA WHIP/BLADE CYCLONE (`vortex_whip_dome`)
    // ------------------------------------------------------------------------
    if (input.mode === 'vortex_whip_dome') {
      vortexGroup.visible = true;
      auditDomainLikeActive = true;
      vortexGroup.position.set(input.actorX, 0.2 + input.actorY * 0.6, input.actorZ);
      vortexRibbonMat.uniforms.uColorA.value.copy(colorAScratch);
      vortexRibbonMat.uniforms.uColorB.value.copy(colorBScratch);
      vortexRibbonMat.uniforms.uOpacity.value = env * 0.86;
      vortexRibbonMat.uniforms.uTime.value = elapsedSec;

      for (let i = 0; i < vortexRibbons.length; i++) {
        const rMesh = vortexRibbons[i];
        const dir = i % 2 === 0 ? 1 : -1;
        rMesh.position.y = 0.95 + i * 0.88;
        rMesh.rotation.set(
          Math.sin(elapsedSec * 5.0 + i) * 0.38,
          elapsedSec * 7.8 * dir + i * 1.2,
          i * 0.24 * dir
        );
        rMesh.scale.setScalar((0.72 + i * 0.18) * (0.45 + 0.70 * env));
      }
      return;
    }

    // ------------------------------------------------------------------------
    // MODE 9: SACRED TAI-CHI BAGUA / SONIC HARMONIC FIELD (`taichi_bagua_domain`)
    // ------------------------------------------------------------------------
    if (input.mode === 'taichi_bagua_domain') {
      domainGroup.visible = true;
      auditDomainLikeActive = true;
      domainGroup.position.set(input.actorX, 0, input.actorZ + 0.85);
      baguaDisc.rotation.z = elapsedSec * 1.35;
      const dScale = 0.45 + 0.72 * Math.sin(Math.PI * Math.pow(u, 0.65));
      baguaDisc.scale.setScalar(dScale);
      baguaMat.color.copy(colorAScratch);
      baguaMat.opacity = env * 0.76;

      domainHarmonicMat.uniforms.uColorA.value.copy(colorAScratch);
      domainHarmonicMat.uniforms.uColorB.value.copy(colorBScratch);
      domainHarmonicMat.uniforms.uOpacity.value = env * 0.68;
      domainHarmonicMat.uniforms.uTime.value = elapsedSec;

      for (let i = 0; i < domainHarmonicRings.length; i++) {
        const hr = domainHarmonicRings[i];
        const waveU = (u * 2.2 + i * 0.33) % 1.0;
        hr.position.y = 0.25 + waveU * 4.2;
        hr.scale.setScalar(0.65 + waveU * 0.95);
      }
      return;
    }

    // ------------------------------------------------------------------------
    // MODE 10: APEX PREDATOR GIANT SPECTRAL CLAW REND (`apex_spectral_claw`)
    // ------------------------------------------------------------------------
    if (input.mode === 'apex_spectral_claw') {
      const clawU = THREE.MathUtils.clamp((u - 0.18) / 0.68, 0, 1);
      if (clawU > 0.01 && clawU < 0.99) {
        spectralClawGroup.visible = true;
        const fwd = 2.4 + clawU * 4.6;
        spectralClawGroup.position.set(
          input.actorX + sinYaw * fwd,
          2.65 + input.actorY * 0.4 - clawU * 0.85,
          input.actorZ + cosYaw * fwd
        );
        spectralClawGroup.rotation.set(0.35 + clawU * 0.55, input.actorYawRad, -0.28);
        spectralClawGroup.scale.setScalar(0.75 + Math.sin(Math.PI * clawU) * 0.55);
        clawMat.uniforms.uColorA.value.copy(colorAScratch);
        clawMat.uniforms.uColorB.value.copy(colorBScratch);
        clawMat.uniforms.uOpacity.value = Math.sin(Math.PI * clawU) * 0.85;
        clawMat.uniforms.uTime.value = elapsedSec;
      }
      return;
    }

    // ------------------------------------------------------------------------
    // MODE 11: SUPERSONIC MACH VAPOR CONES & SKY LANCE (`mach_piercer_lance`)
    // ------------------------------------------------------------------------
    if (input.mode === 'mach_piercer_lance') {
      const lanceU = THREE.MathUtils.clamp((u - 0.16) / 0.72, 0, 1);
      if (lanceU > 0.01 && lanceU < 0.99) {
        machLanceGroup.visible = true;
        const zTravel = 1.8 + lanceU * 6.8;
        machLanceGroup.position.set(
          input.actorX + sinYaw * zTravel,
          Math.max(1.2, 2.8 + input.actorY * 0.65 - lanceU * 1.15),
          input.actorZ + cosYaw * zTravel
        );
        machLanceGroup.rotation.set(0.16, input.actorYawRad, elapsedSec * 9.5);
        machLanceGroup.scale.setScalar(0.68 + Math.sin(Math.PI * lanceU) * 0.45);
        machMat.uniforms.uColorA.value.copy(colorAScratch);
        machMat.uniforms.uColorB.value.copy(colorBScratch);
        machMat.uniforms.uOpacity.value = Math.sin(Math.PI * lanceU) * 0.82;
        machMat.uniforms.uTime.value = elapsedSec;
      }
      return;
    }

    // ------------------------------------------------------------------------
    // MODE 12: ORBITAL SIEGE CATACLYSM (`orbital_siege_cataclysm` — 武器炮口三重校准环 + 远端天罚巨柱)
    // ------------------------------------------------------------------------
    if (input.mode === 'orbital_siege_cataclysm') {
      siegeCataclysmGroup.visible = true;
      siegeMat.uniforms.uColorA.value.copy(colorAScratch);
      siegeMat.uniforms.uColorB.value.copy(colorBScratch);
      siegeMat.uniforms.uOpacity.value = Math.min(0.84, env * 1.12);
      siegeMat.uniforms.uTime.value = elapsedSec;

      const lockGrow = THREE.MathUtils.smoothstep(u, 0.04, 0.24) * (1 - THREE.MathUtils.smoothstep(u, 0.86, 0.99));
      siegeMuzzleRig.visible = lockGrow > 0.02;
      if (siegeMuzzleRig.visible) {
        siegeMuzzleRig.position.copy(input.muzzleWorld);
        siegeMuzzleRig.rotation.set(0.20, input.actorYawRad, 0, 'YXZ');
        siegeMuzzleRig.scale.setScalar(0.55 + lockGrow * 0.62);
        for (let r = 0; r < siegeMuzzleRings.length; r++) {
          siegeMuzzleRings[r].rotation.z = elapsedSec * (r % 2 === 0 ? 5.6 : -6.8) + r * 0.8;
        }
      }

      const strikeU = THREE.MathUtils.smoothstep(u, 0.22, 0.36) * (1 - THREE.MathUtils.smoothstep(u, 0.84, 0.98));
      siegeImpactZone.visible = strikeU > 0.015;
      if (siegeImpactZone.visible) {
        const downrangeDist = 9.6;
        siegeImpactZone.position.set(
          input.actorX + sinYaw * downrangeDist,
          0,
          input.actorZ + cosYaw * downrangeDist
        );
        siegeImpactZone.rotation.y = input.actorYawRad;

        const pillarPulse = 0.86 + 0.14 * Math.sin(elapsedSec * 24.0);
        skyPillarOuter.scale.set(strikeU * pillarPulse, 0.35 + strikeU * 0.85, strikeU * pillarPulse);
        skyPillarOuter.rotation.y = elapsedSec * 4.5;
        skyPillarInner.scale.set(strikeU, 0.4 + strikeU * 0.85, strikeU);
        skyPillarInner.rotation.y = -elapsedSec * 7.2;

        siegeTargetDisc.rotation.z = -elapsedSec * 1.85;
        siegeTargetDisc.scale.setScalar(0.45 + strikeU * 0.72);
        siegeSigilMat.color.copy(colorAScratch);
        siegeSigilMat.opacity = strikeU * 0.74;

        for (let sr = 0; sr < siegeShockRings.length; sr++) {
          const waveP = ((u * 2.6 + sr * 0.5) % 1.0);
          siegeShockRings[sr].position.y = 0.12 + waveP * 1.4;
          siegeShockRings[sr].scale.setScalar(0.65 + waveP * 1.45);
        }

        const monoRise = THREE.MathUtils.smoothstep(u, 0.30, 0.46) * (1 - THREE.MathUtils.smoothstep(u, 0.85, 0.99));
        for (let m = 0; m < siegeMonoliths.length; m++) {
          const mono = siegeMonoliths[m];
          mono.visible = monoRise > 0.02;
          if (mono.visible) {
            mono.scale.set(0.72, (0.65 + (m % 3) * 0.22) * monoRise, 0.72);
            auditSpikes++;
          }
        }
      }
    }
  };

  return {
    syncFrame,
    syncControlWeb(web, clock, reduced) {
      webFrame.visible = !!web && clock >= web.born && clock < web.end;
      if (!web || !webFrame.visible) return;
      webFrame.position.set(web.x, web.y + .03, web.z);
      webFrame.rotation.y = web.yaw;
      webFrame.scale.set(web.halfWidth, 6.77, web.halfDepth);
      const reach = reduced ? 1 : Math.min(1, (clock-web.born)/.20);
      threads.scale.z = reach;
      threads.position.z = reach - 1;
      webMat.opacity = .48 * Math.min(1, (web.end-clock)*3);
    },
    getAuditSnapshot: () => ({
      activeConstructMode: auditMode,
      visibleAfterimages: auditAfterimages,
      lightWingsActive: lightWingsGroup.visible,
      sovereignSwordActive: sovereignSwordGroup.visible,
      flyingSwordsActive: auditFlyingSwords,
      tectonicSpikesActive: auditSpikes,
      domainActive: auditDomainLikeActive || domainGroup.visible,
      siegeCataclysmActive: siegeCataclysmGroup.visible,
      // Layer budget of the two re-cut duo skills. The generic expanding rings
      // and the ten-rod cage are gone; what is left has to be countable.
      spiderSpearLances: spiderSpearLances.length,
      spiderSpearArcs: spiderSpearArcs.length,
      spiderGroundAnchorVisible: spiderGroundAnchor.visible,
      spiderExpandingRings: SPIDER_EXPANDING_RING_COUNT,
      controlWebVisible: webFrame.visible,
      controlWebScale: webFrame.scale.toArray(),
      controlWebStrandReach: threads.scale.z,
    }),
    dispose: () => {
      scene.remove(root);
      for (const g of disposableGeos) g.dispose();
      for (const m of disposableMats) m.dispose();
      for (const t of disposableTexs) t.dispose();
    },
  };
}
