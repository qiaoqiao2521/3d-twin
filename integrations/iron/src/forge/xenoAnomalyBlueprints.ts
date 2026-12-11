/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type ForgeMaterialKey } from './forgeGeometriesAndMaterials';
import { type BeastAnimMeta, type BeastGaitFamily } from './beastLocomotion';
import { type FullForgePartBlueprint } from './forgeAssembly514';
import { createCollector } from './forgeCharacters';

export type XenoAnomalyId =
  | 'x_bullton'
  | 'x_prismax'
  | 'x_if_chimera'
  | 'x_mycelium'
  | 'x_mobius'
  | 'x_gatanozoa';

export const XENO_ANOMALY_IDS: readonly XenoAnomalyId[] = [
  'x_bullton',
  'x_prismax',
  'x_if_chimera',
  'x_mycelium',
  'x_mobius',
  'x_gatanozoa',
] as const;

export function isXenoAnomalyCharacter(charId: string): charId is XenoAnomalyId {
  return (
    charId === 'x_bullton' ||
    charId === 'x_prismax' ||
    charId === 'x_if_chimera' ||
    charId === 'x_mycelium' ||
    charId === 'x_mobius' ||
    charId === 'x_gatanozoa'
  );
}

type Vec3 = [number, number, number];
type GeoKind = FullForgePartBlueprint['geoKind'];

/**
 * Deterministic Fibonacci sphere point for organic/crystalline radial distributions
 * with zero clumping and mathematically rich silhouette density.
 */
function fibSphere(idx: number, total: number): Vec3 {
  const n = Math.max(1, total);
  const y = 1 - ((idx + 0.5) / n) * 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const phi = idx * 2.399963229728653; // Golden angle
  return [Math.cos(phi) * r, y, Math.sin(phi) * r];
}

/**
 * Computes a point on the surface of a regular octahedron (`|x| + |y| + |z| = 1`)
 * by projecting a Fibonacci sphere direction onto the L1 unit diamond.
 */
function octahedronSurface(idx: number, total: number): { dir: Vec3; pos: Vec3; rot: Vec3 } {
  const [dx, dy, dz] = fibSphere(idx, total);
  const l1 = Math.max(1e-5, Math.abs(dx) + Math.abs(dy) + Math.abs(dz));
  const px = dx / l1;
  const py = dy / l1;
  const pz = dz / l1;
  const sx = px >= 0 ? 1 : -1;
  const sy = py >= 0 ? 1 : -1;
  const sz = pz >= 0 ? 1 : -1;
  return {
    dir: [dx, dy, dz],
    pos: [px, py, pz],
    rot: [sy * sz * 0.62, Math.atan2(sx, sz), -sx * sy * 0.62],
  };
}

/**
 * Evaluates a point on a true single-sided twisted Möbius strip in 3D space.
 */
function mobiusPoint(uAngle: number, vStrip: number, majorR: number, halfWidth: number): { pos: Vec3; rot: Vec3 } {
  const halfU = uAngle * 0.5;
  const r = majorR + vStrip * halfWidth * Math.cos(halfU);
  const x = r * Math.cos(uAngle);
  const z = r * Math.sin(uAngle);
  const y = vStrip * halfWidth * Math.sin(halfU);
  return {
    pos: [x, y, z],
    rot: [halfU, -uAngle, 0],
  };
}

function makeAnim(
  gait: BeastGaitFamily,
  role: BeastAnimMeta['role'],
  side: -1 | 0 | 1,
  limbIndex: number,
  segU: number,
  pivot: Vec3
): BeastAnimMeta {
  return { gait, role, side, limbIndex, segU, pivot };
}

// ============================================================================
// 1. x_bullton — 四维奇点 · 布鲁顿体 (Ultraman 4D Surreal Meteoroid -> 4D Tesseract Organ)
// ============================================================================
function buildBullton2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'medusa_pulse';

  // 12 edges of a unit cube for the 4D Tesseract outer & inner hyper-frames
  const CUBE_EDGES: readonly [Vec3, Vec3][] = [
    [[-1, -1, -1], [1, -1, -1]],
    [[-1, 1, -1], [1, 1, -1]],
    [[-1, -1, 1], [1, -1, 1]],
    [[-1, 1, 1], [1, 1, 1]],
    [[-1, -1, -1], [-1, 1, -1]],
    [[1, -1, -1], [1, 1, -1]],
    [[-1, -1, 1], [-1, 1, 1]],
    [[1, -1, 1], [1, 1, 1]],
    [[-1, -1, -1], [-1, -1, 1]],
    [[1, -1, -1], [1, -1, 1]],
    [[-1, 1, -1], [-1, 1, 1]],
    [[1, 1, -1], [1, 1, 1]],
  ];

  // 8 corner diagonals connecting inner cube to outer cube (4D hypercube projection!)
  const CORNERS: readonly Vec3[] = [
    [-1, -1, -1], [1, -1, -1], [-1, 1, -1], [1, 1, -1],
    [-1, -1, 1], [1, -1, 1], [-1, 1, 1], [1, 1, 1],
  ];

  // 18 radial wave-trumpet directions (6 axial + 12 edge-midpoints)
  const TRUMPET_DIRS: Vec3[] = [
    [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1],
    [0.707, 0.707, 0], [-0.707, 0.707, 0], [0.707, -0.707, 0], [-0.707, -0.707, 0],
    [0.707, 0, 0.707], [-0.707, 0, 0.707], [0.707, 0, -0.707], [-0.707, 0, -0.707],
    [0, 0.707, 0.707], [0, -0.707, 0.707], [0, 0.707, -0.707], [0, -0.707, -0.707],
  ];

  // GROUP 1: windshield_matrix (360) — Dual Polarity Dimensional Cores + Inner Cube & 4D Struts
  col.padGroupToQuota('windshield_matrix', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
    // Alt-Mode: Dual opposing red/blue polarity cores embedded inside asymmetrical lumpy meteorite
    const [fx, fy, fz] = fibSphere(idx, needed);
    const lump = 1.0 + 0.24 * Math.sin(fx * 5.2 + fy * 3.8) + 0.16 * Math.cos(fz * 6.4);
    const isRedHalf = fx >= 0;
    const altPos: Vec3 = [fx * 1.48 * lump, 2.55 + fy * 1.32 * lump, fz * 1.44 * lump];

    // Form 2: Inner Tesseract Cube (180 parts) + 8 4D Corner Hyper-Struts (160 parts) + Singularity Core (20 parts)
    let mPos: Vec3;
    let mRot: Vec3;
    let geoKind: GeoKind = 'armorPlateTapered';
    let matKey: ForgeMaterialKey = isRedHalf ? 'crimsonFlameCoat' : 'royalBlueFlameCoat';
    let scale: Vec3 = [0.34, 0.28, 0.34];
    let name = `Bullton4DInner_${idx}`;

    if (idx < 20) {
      const [cx, cy, cz] = fibSphere(idx, 20);
      const r = idx === 0 ? 0 : 0.42;
      mPos = [cx * r, 3.85 + cy * r, cz * r];
      mRot = [cx * 1.2, cy * 1.2, cz * 1.2];
      geoKind = idx < 4 ? 'matrixCoreCrystal' : 'matrixTurbineRing';
      matKey = idx < 6 ? (idx % 2 === 0 ? 'opticCyan' : 'energonOrange') : 'hydraulicBrass';
      scale = idx === 0 ? [0.62, 0.62, 0.62] : [0.38, 0.38, 0.26];
      name = `BulltonSingularityCore_${idx}`;
    } else if (idx < 200) {
      const k = idx - 20;
      const edgeIdx = k % 12;
      const t = Math.floor(k / 12) / 14;
      const [a, b] = CUBE_EDGES[edgeIdx];
      const R = 1.18;
      mPos = [
        (a[0] + (b[0] - a[0]) * t) * R,
        3.85 + (a[1] + (b[1] - a[1]) * t) * R,
        (a[2] + (b[2] - a[2]) * t) * R,
      ];
      mRot = [edgeIdx * 0.4, t * Math.PI, 0.3];
      geoKind = 'chassisRailBeam';
      matKey = k % 3 === 0 ? 'hydraulicBrass' : isRedHalf ? 'crimsonFlameCoat' : 'royalBlueFlameCoat';
      scale = [0.28, 0.26, 0.36];
    } else {
      const k = idx - 200;
      const cIdx = k % 8;
      const t = Math.floor(k / 8) / 19;
      const c = CORNERS[cIdx];
      const R = 1.18 + t * 1.38;
      mPos = [c[0] * R, 3.85 + c[1] * R, c[2] * R];
      mRot = [c[1] * 0.78, Math.atan2(c[0], c[2]), c[0] * -0.55];
      geoKind = 'hydraulicOuterBarrel';
      matKey = k % 2 === 0 ? 'heatBluedTitanium' : 'hydraulicBrass';
      scale = [0.24, 0.32, 0.24];
      name = `Bullton4DStrut_${cIdx}_${idx}`;
    }

    return {
      name,
      isExteriorArmor: idx >= 20,
      geoKind,
      matKey,
      baseScale: scale,
      truckPos: altPos,
      truckRot: [fx * 1.4, fy * 1.6, fz * 1.2],
      mechaPos: mPos,
      mechaRot: mRot,
      window: [0.15 + (idx % 7) * 0.04, 0.72 + (idx % 5) * 0.04],
      hingeArc: [side * 0.32, 0.28, -0.24],
      beastAnim: makeAnim(gait, 'body', side, idx % 6, u, [0, 2.55, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 2: grille_abdomen (420) — Outer 4D Tesseract Cage (2.56m half-span = 5.12m colossal hyper-cube!)
  col.padGroupToQuota('grille_abdomen', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
    // Alt-Mode: 16 recessed circular honeycomb Bullton crater rims distributed across the meteoroid
    const craterIdx = idx % 16;
    const ringStep = Math.floor(idx / 16) / Math.max(1, Math.floor(needed / 16));
    const [cx, cy, cz] = fibSphere(craterIdx, 16);
    const ang = ringStep * Math.PI * 2;
    const tx = -cz;
    const tz = cx;
    const tLen = Math.hypot(tx, tz) || 1;
    const ux = tx / tLen;
    const uz = tz / tLen;
    const vx = -cy * uz;
    const vy = cx * uz - cz * ux;
    const vz = cy * ux;
    const cr = 0.34;
    const altPos: Vec3 = [
      cx * 1.66 + (ux * Math.cos(ang) + vx * Math.sin(ang)) * cr,
      2.55 + cy * 1.46 + vy * Math.sin(ang) * cr,
      cz * 1.62 + (uz * Math.cos(ang) + vz * Math.sin(ang)) * cr,
    ];

    // Form 2: Massive Outer 4D Tesseract Frame with chamfered gold-cobalt-crimson beams & corner nodes
    const edgeIdx = idx % 12;
    const t = Math.floor(idx / 12) / 34;
    const [a, b] = CUBE_EDGES[edgeIdx];
    const R = 2.48;
    const jitter = ((idx % 3) - 1) * 0.14;
    const mPos: Vec3 = [
      (a[0] + (b[0] - a[0]) * t) * R + (a[0] === b[0] ? 0 : 0),
      3.85 + (a[1] + (b[1] - a[1]) * t) * R + jitter * 0.4,
      (a[2] + (b[2] - a[2]) * t) * R + jitter * 0.4,
    ];
    const isRed = mPos[0] >= 0;

    return {
      name: `BulltonOuterTesseract_${edgeIdx}_${idx}`,
      isExteriorArmor: true,
      geoKind: idx % 5 === 0 ? 'armorPlatePauldron' : 'armorPlateWide',
      matKey: idx % 4 === 0 ? 'hydraulicBrass' : isRed ? 'crimsonFlameCoat' : 'royalBlueFlameCoat',
      baseScale: [0.40, 0.30, 0.38],
      truckPos: altPos,
      truckRot: [cy * 1.2, Math.atan2(cx, cz), ang * 0.3],
      mechaPos: mPos,
      mechaRot: [edgeIdx * 0.3, Math.atan2(mPos[0], mPos[2]), 0.25],
      window: [0.22 + (idx % 6) * 0.04, 0.80 + (idx % 4) * 0.04],
      hingeArc: [side * 0.42, 0.34, 0.26],
      beastAnim: makeAnim(gait, 'body', side, craterIdx % 4, u, [0, 2.55, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 3: smokestack_shoulders (480) — 18 Telescoping Surreal Parabolic Wave-Antenna Trumpets!
  col.padGroupToQuota('smokestack_shoulders', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const trumpetIdx = idx % 18;
    const localIdx = Math.floor(idx / 18);
    const localCount = Math.max(1, Math.floor(needed / 18));
    const tu = localIdx / Math.max(1, localCount - 1);
    const dir = TRUMPET_DIRS[trumpetIdx];
    const side: -1 | 1 = dir[0] < 0 ? -1 : 1;

    // Alt-Mode: Retracted deep inside the meteoroid's 18 acoustic wells (peeking tips only!)
    const altR = 1.28 + tu * 0.56;
    const altPos: Vec3 = [dir[0] * altR, 2.55 + dir[1] * altR * 0.92, dir[2] * altR];

    // Form 2: Telescoped FAR outward (up to 4.1m radial span!) flaring into trumpet bells!
    const mR = 1.48 + tu * 2.48;
    const bellFlare = tu > 0.72 ? (tu - 0.72) * 1.25 : 0;
    const ringAng = (localIdx % 6) * (Math.PI / 3);
    const perpX = Math.abs(dir[1]) < 0.9 ? -dir[2] : 1;
    const perpZ = Math.abs(dir[1]) < 0.9 ? dir[0] : 0;
    const pLen = Math.hypot(perpX, perpZ) || 1;
    const bx = perpX / pLen;
    const bz = perpZ / pLen;
    const cx = dir[1] * bz;
    const cy = dir[2] * bx - dir[0] * bz;
    const cz = -dir[1] * bx;
    const spread = 0.08 + bellFlare;

    const mPos: Vec3 = [
      dir[0] * mR + (bx * Math.cos(ringAng) + cx * Math.sin(ringAng)) * spread,
      Math.max(0.55, 3.85 + dir[1] * mR + cy * Math.sin(ringAng) * spread),
      dir[2] * mR + (bz * Math.cos(ringAng) + cz * Math.sin(ringAng)) * spread,
    ];
    const isTipGlow = tu > 0.92 && trumpetIdx < 12;

    return {
      name: `BulltonWaveTrumpet_${trumpetIdx}_${idx}`,
      isExteriorArmor: true,
      geoKind: tu > 0.72 ? 'armorWingFin' : 'smokestackPipe',
      matKey: isTipGlow
        ? trumpetIdx % 2 === 0
          ? 'opticCyan'
          : 'energonOrange'
        : tu > 0.72
          ? 'hydraulicBrass'
          : trumpetIdx % 2 === 0
            ? 'crimsonFlameCoat'
            : 'royalBlueFlameCoat',
      baseScale: tu > 0.72 ? [0.34, 0.24, 0.34] : [0.22, 0.30, 0.22],
      truckPos: altPos,
      truckRot: [dir[1] * 1.2, Math.atan2(dir[0], dir[2]), 0],
      mechaPos: mPos,
      mechaRot: [dir[1] * 1.4, Math.atan2(dir[0], dir[2]), ringAng * 0.25],
      window: [0.28 + (trumpetIdx % 6) * 0.04, 0.86 + (trumpetIdx % 4) * 0.03],
      hingeArc: [dir[0] * 0.36, dir[1] * 0.36, dir[2] * 0.36],
      beastAnim: makeAnim(gait, 'wing', side, trumpetIdx % 6, tu, [0, 2.55, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 4: six_wheels (360) — 3 Tilted Counter-Rotating Gravitational Distortion Rings!
  col.padGroupToQuota('six_wheels', (idx, needed) => {
    const ringId = idx % 3;
    const localIdx = Math.floor(idx / 3);
    const localTotal = Math.max(1, Math.floor(needed / 3));
    const theta = (localIdx / localTotal) * Math.PI * 2;
    const side: -1 | 1 = Math.cos(theta) < 0 ? -1 : 1;

    // Alt-Mode: Tilted asteroid dust ring circling the floating meteorite
    const altR = 2.35 + ringId * 0.32;
    const altTilt = (ringId - 1) * 0.34;
    const altPos: Vec3 = [
      Math.cos(theta) * altR,
      2.55 + Math.sin(theta) * altR * Math.sin(altTilt),
      Math.sin(theta) * altR * Math.cos(altTilt),
    ];

    // Form 2: 3 Massive Orthogonal 4D Space-Time Distortion Rings slicing through the Tesseract!
    const mR = 2.95 + ringId * 0.42;
    let mx: number;
    let my: number;
    let mz: number;
    if (ringId === 0) {
      mx = Math.cos(theta) * mR;
      my = 3.85 + Math.sin(theta) * mR * 0.55;
      mz = Math.sin(theta) * mR * 0.84;
    } else if (ringId === 1) {
      mx = Math.cos(theta) * mR * 0.82;
      my = 3.85 + Math.sin(theta) * mR;
      mz = Math.cos(theta) * mR * 0.57;
    } else {
      mx = Math.cos(theta) * mR * 0.65;
      my = 3.85 - Math.sin(theta) * mR * 0.78;
      mz = Math.sin(theta) * mR * 0.62 - Math.cos(theta) * mR * 0.58;
    }

    return {
      name: `BulltonDistortionRing_${ringId}_${idx}`,
      isExteriorArmor: true,
      geoKind: localIdx % 4 === 0 ? 'matrixTurbineRing' : 'armorPlateTapered',
      matKey: ringId === 0 ? 'hydraulicBrass' : ringId === 1 ? 'royalBlueFlameCoat' : 'crimsonFlameCoat',
      baseScale: [0.36, 0.24, 0.32],
      truckPos: altPos,
      truckRot: [altTilt, theta, 0],
      mechaPos: [mx, Math.max(0.55, my), mz],
      mechaRot: [ringId * 0.9, theta, theta * 0.5],
      window: [0.30 + ringId * 0.06, 0.92],
      hingeArc: [side * 0.35, 0.28, -0.30],
      beastAnim: makeAnim(gait, 'wing', side, ringId, localIdx / localTotal, [0, 2.55, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 5: chassis_legs_wings (580) — Floating Non-Euclidean Shard-Swarm & Anti-Gravity Pedestal Prisms
  col.padGroupToQuota('chassis_legs_wings', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const [fx, fy, fz] = fibSphere(idx, needed);
    const side: -1 | 1 = fx < 0 ? -1 : 1;

    // Alt-Mode: Craggy dark metallic-crimson meteoroid outer crust
    const crustR = 1.72 + 0.26 * Math.sin(fx * 7 + fz * 5);
    const altPos: Vec3 = [fx * crustR, Math.max(0.55, 2.55 + fy * crustR * 0.88), fz * crustR];

    // Form 2: 8 Floating Corner Shard-Clusters orbiting outside the 4D cube + Lower Anti-Gravity Stabilizer Anchor Prisms
    const cluster = idx % 8;
    const c = CORNERS[cluster];
    const sub = Math.floor(idx / 8) / Math.max(1, Math.floor(needed / 8));
    const subAng = sub * Math.PI * 4;
    const isLowerPedestal = idx >= 460;
    let mPos: Vec3;
    if (isLowerPedestal) {
      const pu = (idx - 460) / 119;
      const pAng = pu * Math.PI * 2;
      const pR = 0.72 + (idx % 3) * 0.58;
      mPos = [Math.cos(pAng) * pR, 0.42 + (idx % 4) * 0.24, Math.sin(pAng) * pR];
    } else {
      mPos = [
        c[0] * (2.68 + sub * 0.62) + Math.cos(subAng) * 0.34,
        Math.max(0.65, 3.85 + c[1] * (2.25 + sub * 0.48) + Math.sin(subAng) * 0.28),
        c[2] * (2.68 + sub * 0.62) + Math.sin(subAng) * 0.34,
      ];
    }

    return {
      name: isLowerPedestal ? `BulltonGravityAnchor_${idx}` : `Bullton4DShard_${cluster}_${idx}`,
      isExteriorArmor: true,
      geoKind: idx % 3 === 0 ? 'pointedKneeSpire' : 'armorPlateWide',
      matKey: idx % 5 === 0 ? 'heatBluedTitanium' : cluster % 2 === 0 ? 'crimsonFlameCoat' : 'oceanicCobalt',
      baseScale: [0.34, 0.28, 0.34],
      truckPos: altPos,
      truckRot: [fx * 2.1, fy * 1.9, fz * 1.7],
      mechaPos: mPos,
      mechaRot: [subAng * 0.4, Math.atan2(mPos[0], mPos[2]), c[0] * 0.42],
      window: [0.18 + (cluster % 4) * 0.05, 0.88],
      hingeArc: [c[0] * 0.4, c[1] * 0.3, c[2] * 0.4],
      beastAnim: makeAnim(gait, 'body', side, cluster % 4, u, [0, 2.55, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Central Dimensional Singularity Eye (`BulltonSingularityEye_0`) + Floating Polarity Satellites
  for (let h = 0; h < 280; h++) {
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;
    const hu = h / 279;
    const theta = hu * Math.PI * 2;

    // Anchor part #0 right at the glowing central singularity eye!
    const altPos: Vec3 =
      h === 0
        ? [0, 2.55, 1.82]
        : [
            Math.cos(theta * 3) * (1.58 + (h % 4) * 0.14),
            2.55 + Math.sin(theta * 5) * 0.85,
            Math.sin(theta * 3) * (1.58 + (h % 4) * 0.14),
          ];

    let mPos: Vec3;
    let mRot: Vec3 = [0, 0, 0];
    let geoKind: GeoKind = 'armorPlateTapered';
    let matKey: ForgeMaterialKey = h % 2 === 0 ? 'crimsonFlameCoat' : 'royalBlueFlameCoat';
    let scale: Vec3 = [0.30, 0.26, 0.32];

    if (h === 0) {
      mPos = [0, 3.85, 1.55];
      geoKind = 'ocularIrisRing';
      matKey = 'opticCyan';
      scale = [0.56, 0.56, 0.56];
    } else if (h < 120) {
      // Twin opposing Red & Blue Polarity Resonance Orbs hovering left & right inside the 4D cube
      const orbSide = h % 2 === 0 ? -1 : 1;
      const [ox, oy, oz] = fibSphere(Math.floor(h / 2), 60);
      const r = 0.62;
      mPos = [orbSide * 1.42 + ox * r, 3.85 + oy * r, oz * r];
      mRot = [ox * 1.2, oy * 1.2, oz * 1.2];
      geoKind = h % 6 === 0 ? 'planetaryGear' : 'armorPlatePauldron';
      matKey = orbSide < 0 ? 'royalBlueFlameCoat' : 'crimsonFlameCoat';
      scale = [0.28, 0.28, 0.28];
    } else {
      // Forward Reality-Warp Lens Cones projecting from the front face of the 4D cube!
      const lu = (h - 120) / 159;
      const ring = (h % 12) * (Math.PI / 6);
      const lensR = 0.45 + lu * 1.15;
      mPos = [Math.cos(ring) * lensR, 3.85 + Math.sin(ring) * lensR, 1.45 + lu * 1.75];
      mRot = [0, 0, ring];
      geoKind = lu > 0.78 ? 'armorWingFin' : 'hydraulicOuterBarrel';
      matKey = h === 124 || h === 125 ? 'energonOrange' : h % 3 === 0 ? 'hydraulicBrass' : 'heatBluedTitanium';
      scale = [0.26, 0.24, 0.36];
    }

    col.add({
      name: h === 0 ? 'BulltonSingularityEye_0' : `BulltonWarpLens_${h}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale: scale,
      truckPos: altPos,
      truckRot: [theta * 0.4, theta, 0],
      mechaPos: mPos,
      mechaRot: mRot,
      window: [0.38 + (h % 5) * 0.04, 0.96],
      hingeArc: [side * 0.28, 0.22, 0.36],
      beastAnim: makeAnim(gait, 'head', side, 0, hu, [0, 2.55, 0]),
      limbBinding: 'torso',
    });
  }

  return col.finalize();
}

// ============================================================================
// 2. x_prismax — 💎 棱镜使徒 · 雷米尔圣晶 (Mirror Octahedron -> 8-Petal Origami Particle Lotus)
// ============================================================================
function buildPrismax2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'medusa_pulse';

  // 8 Octant directions for the 8 peeling origami crystal petals!
  const OCTANTS: readonly Vec3[] = [
    [1, 1, 1], [-1, 1, 1], [1, -1, 1], [-1, -1, 1],
    [1, 1, -1], [-1, 1, -1], [1, -1, -1], [-1, -1, -1],
  ];

  // GROUP 1: windshield_matrix (360) — Triple-Helix Hyper-Accelerator Core exposed when the Octahedron splits!
  col.padGroupToQuota('windshield_matrix', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const strand = idx % 3;
    const su = Math.floor(idx / 3) / Math.max(1, Math.floor(needed / 3));
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;

    // Alt-Mode: Tightly compressed crystalline equatorial prism core inside the Octahedron
    const oct = octahedronSurface(idx, needed);
    const altPos: Vec3 = [oct.pos[0] * 1.45, 3.45 + oct.pos[1] * 1.65, oct.pos[2] * 1.45];

    // Form 2: Spinning Triple-Helix Accelerator Core suspended in the center of the blooming Lotus!
    const helixAng = su * Math.PI * 6 + strand * ((Math.PI * 2) / 3);
    const helixR = 0.56 + Math.sin(su * Math.PI) * 0.52;
    const mPos: Vec3 = [
      Math.cos(helixAng) * helixR,
      3.95 + Math.sin(helixAng) * helixR,
      -1.55 + su * 3.15,
    ];
    const isCoreGlow = idx < 18;

    return {
      name: `PrismaxHelixCore_${strand}_${idx}`,
      isExteriorArmor: false,
      geoKind: isCoreGlow ? 'matrixCoreCrystal' : idx % 4 === 0 ? 'matrixTurbineRing' : 'armorWingFin',
      matKey: isCoreGlow ? 'matrixCoreCyan' : strand === 0 ? 'mirrorChrome' : strand === 1 ? 'royalBlueClearcoat' : 'heatBluedTitanium',
      baseScale: isCoreGlow ? [0.42, 0.42, 0.42] : [0.28, 0.24, 0.38],
      truckPos: altPos,
      truckRot: oct.rot,
      mechaPos: mPos,
      mechaRot: [helixAng * 0.5, 0, helixAng],
      window: [0.20 + strand * 0.05, 0.78 + strand * 0.04],
      hingeArc: [side * 0.24, 0.24, 0.34],
      beastAnim: makeAnim(gait, 'body', side, strand, u, [0, 3.45, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (420), GROUP 3 (480), GROUP 5 (580) -> The 8 MASSIVE Geometric Octahedron Faces
  // that peel open outward into an 8.8m-wide Fractal Origami Star-Lotus!
  const addOctaPetalGroup = (
    group: 'grille_abdomen' | 'smokestack_shoulders' | 'chassis_legs_wings',
    octantOffset: number,
    layerR: number
  ) => {
    col.padGroupToQuota(group, (idx, needed) => {
      const octIdx = (idx + octantOffset) % 8;
      const oct = OCTANTS[octIdx];
      const localIdx = Math.floor(idx / 8);
      const localCount = Math.max(1, Math.floor(needed / 8));
      // Barycentric coordinates (a, b, c) covering one triangular face of the Octahedron!
      const rows = Math.max(4, Math.ceil(Math.sqrt(localCount * 2)));
      const row = Math.min(rows - 1, Math.floor((Math.sqrt(1 + 8 * localIdx) - 1) / 2));
      const colInRow = localIdx - (row * (row + 1)) / 2;
      const a = 1 - (row + 0.5) / rows;
      const b = (colInRow + 0.33) / rows;
      const c = Math.max(0.02, 1 - a - b);
      const sum = a + b + c;
      const ba = a / sum;
      const bb = b / sum;
      const bc = c / sum;

      // Alt-Mode: Pristine razor-sharp 5.6m Double-Pyramid Mirror Octahedron!
      const altR = 2.65 * layerR;
      const altPos: Vec3 = [
        oct[0] * ba * altR,
        3.45 + oct[1] * bb * altR * 1.15,
        oct[2] * bc * altR,
      ];

      // Form 2: Each triangular face PEELS OPEN outward & backward into an 8-Petal Origami Star-Flower!
      const petalSpan = 1.65 + (1 - bc) * 2.85;
      const radialLen = Math.hypot(oct[0], oct[1]) || 1;
      const rx = oct[0] / radialLen;
      const ry = oct[1] / radialLen;
      const bloomX = rx * (1.25 + ba * 2.95) + oct[0] * (bb * 0.85);
      const bloomY = 3.95 + ry * (1.15 + bb * 2.85) + oct[1] * (ba * 0.65);
      const bloomZ = (oct[2] > 0 ? 0.55 : -1.25) - (ba + bb) * 0.72 + bc * 1.15;
      const isSeamRib = ba < 0.14 || bb < 0.14 || bc < 0.14;
      const side: -1 | 1 = oct[0] < 0 ? -1 : 1;

      return {
        name: `PrismaxPetal_${octIdx}_${idx}`,
        isExteriorArmor: true,
        geoKind: isSeamRib ? 'chassisRailBeam' : localIdx % 3 === 0 ? 'armorPlateTapered' : 'armorPlateWide',
        matKey: isSeamRib
          ? 'mirrorChrome'
          : localIdx % 5 === 0
            ? 'insectGossamerWing'
            : localIdx % 2 === 0
              ? 'royalBlueClearcoat'
              : 'oceanicCobalt',
        baseScale: isSeamRib ? [0.28, 0.24, 0.36] : [0.40, 0.22, 0.38],
        truckPos: altPos,
        truckRot: [oct[1] * oct[2] * 0.62, Math.atan2(oct[0], oct[2]), -oct[0] * oct[1] * 0.62],
        mechaPos: [bloomX * (petalSpan / 3.4), Math.max(0.55, bloomY), bloomZ],
        mechaRot: [oct[1] * -0.42, Math.atan2(rx, 0.6) * 0.5, Math.atan2(ry, rx)],
        window: [0.16 + octIdx * 0.04, 0.74 + (octIdx % 4) * 0.05],
        hingeArc: [rx * 0.55, ry * 0.55, -0.32],
        beastAnim: makeAnim(gait, 'wing', side, octIdx % 4, ba, [0, 3.45, 0]),
        limbBinding: 'torso',
      };
    });
  };

  addOctaPetalGroup('grille_abdomen', 0, 1.0);
  addOctaPetalGroup('smokestack_shoulders', 2, 0.96);
  addOctaPetalGroup('chassis_legs_wings', 4, 1.02);

  // GROUP 4: six_wheels (360) — 8 Floating Geometric Satellite Shield-Blades orbiting around the Star-Lotus!
  col.padGroupToQuota('six_wheels', (idx, needed) => {
    const satIdx = idx % 8;
    const localIdx = Math.floor(idx / 8);
    const localCount = Math.max(1, Math.floor(needed / 8));
    const su = localIdx / Math.max(1, localCount - 1);
    const ang = (satIdx / 8) * Math.PI * 2;
    const side: -1 | 1 = Math.cos(ang) < 0 ? -1 : 1;

    // Alt-Mode: 4 tight floating satellite diamond pylons orbiting the equator of the Octahedron
    const altAng = ((satIdx % 4) / 4) * Math.PI * 2 + Math.PI * 0.25;
    const altPos: Vec3 = [
      Math.cos(altAng) * (3.15 + (su - 0.5) * 0.35),
      3.45 + (su - 0.5) * 1.15,
      Math.sin(altAng) * (3.15 + (su - 0.5) * 0.35),
    ];

    // Form 2: 8 Levitating Diamond Rail-Shields arranged in a giant celestial halo ring (R = 4.1m)!
    const haloR = 3.95;
    const bladeZ = (su - 0.5) * 1.45;
    const mPos: Vec3 = [
      Math.cos(ang) * haloR,
      Math.max(0.60, 3.95 + Math.sin(ang) * 3.15),
      -0.35 + bladeZ,
    ];

    return {
      name: `PrismaxSatellite_${satIdx}_${idx}`,
      isExteriorArmor: true,
      geoKind: su < 0.25 || su > 0.75 ? 'pointedKneeSpire' : 'armorWingFin',
      matKey: localIdx % 4 === 0 ? 'silverClearcoat' : localIdx % 2 === 0 ? 'heatBluedTitanium' : 'royalBlueFlameCoat',
      baseScale: [0.30, 0.24, 0.42],
      truckPos: altPos,
      truckRot: [0, -altAng, 0],
      mechaPos: mPos,
      mechaRot: [0, 0, ang + Math.PI * 0.5],
      window: [0.28 + (satIdx % 4) * 0.05, 0.90],
      hingeArc: [Math.cos(ang) * 0.45, Math.sin(ang) * 0.45, 0.22],
      beastAnim: makeAnim(gait, 'wing', side, satIdx % 4, su, [0, 3.45, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Forward Hexagonal Crystalline Particle-Beam Focusing Tunnel!
  for (let h = 0; h < 280; h++) {
    const hu = h / 279;
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;
    const hexSide = h % 6;
    const ringTier = Math.floor(h / 6);
    const tierU = ringTier / 46;
    const hexAng = (hexSide / 6) * Math.PI * 2 + tierU * 0.35;

    // Alt-Mode: Recessed cleanly at the front apex of the Octahedron
    const altPos: Vec3 =
      h === 0
        ? [0, 3.45, 2.68]
        : [Math.cos(hexAng) * (0.28 + tierU * 0.52), 3.45 + Math.sin(hexAng) * (0.28 + tierU * 0.52), 1.85 + (1 - tierU) * 0.78];

    // Form 2: Telescoping 3.6m Hexagonal Crystalline Rail-Focusing Aperture extending forward!
    const rad = h === 0 ? 0 : 0.48 + Math.sin(tierU * Math.PI) * 0.68;
    const mPos: Vec3 =
      h === 0
        ? [0, 3.95, 2.35]
        : [Math.cos(hexAng) * rad, 3.95 + Math.sin(hexAng) * rad, 0.95 + tierU * 2.85];

    col.add({
      name: h === 0 ? 'PrismaxApertureEye_0' : `PrismaxFocusTunnel_${hexSide}_${h}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind: h === 0 ? 'ocularIrisRing' : h % 5 === 0 ? 'matrixTurbineRing' : 'energonBlade',
      matKey: h < 12 ? 'opticCyan' : h % 3 === 0 ? 'mirrorChrome' : 'royalBlueClearcoat',
      baseScale: h === 0 ? [0.58, 0.58, 0.58] : [0.24, 0.24, 0.42],
      truckPos: altPos,
      truckRot: [0, 0, hexAng],
      mechaPos: mPos,
      mechaRot: [0, 0, hexAng],
      window: [0.42 + (hexSide % 3) * 0.05, 0.98],
      hingeArc: [Math.cos(hexAng) * 0.30, Math.sin(hexAng) * 0.30, 0.48],
      beastAnim: makeAnim(gait, 'head', side, 0, hu, [0, 3.45, 0]),
      limbBinding: 'torso',
    });
  }

  return col.finalize();
}

// ============================================================================
// 3. x_if_chimera — 🎻 无限拟态 · 艾芙圣器 (Porcelain Paradox Egg -> 7.8m Cathedral Pipe-Organ & Harp Crown)
// ============================================================================
function buildIfChimera2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'medusa_pulse';

  // Helper: ovoid porcelain egg surface for Form 1
  const eggPoint = (idx: number, total: number, rScale: number): Vec3 => {
    const [fx, fy, fz] = fibSphere(idx, total);
    const taper = fy > 0 ? 1 - fy * 0.24 : 1 + fy * 0.12;
    return [fx * 1.48 * taper * rScale, 2.85 + fy * 2.05 * rScale, fz * 1.48 * taper * rScale];
  };

  // GROUP 1: windshield_matrix (360) — Levitating Central Harmonic Resonance Shrine & Acoustic Crystal Core
  col.padGroupToQuota('windshield_matrix', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
    const altPos = eggPoint(idx, needed, 0.72);

    // Form 2: Concentric Golden-Ivory Acoustic Cathedral Rose-Window Arch at center (y = 3.6m)
    const ring = idx % 4;
    const t = Math.floor(idx / 4) / Math.max(1, Math.floor(needed / 4));
    const ang = t * Math.PI * 2;
    const R = idx < 12 ? 0.32 : 0.65 + ring * 0.36;
    const mPos: Vec3 = [
      Math.cos(ang) * R,
      3.55 + Math.sin(ang) * R * 1.15,
      0.15 + Math.sin(ang * 6) * 0.16,
    ];

    return {
      name: `IfHarmonicRose_${ring}_${idx}`,
      isExteriorArmor: idx >= 16,
      geoKind: idx < 12 ? 'matrixCoreCrystal' : idx % 3 === 0 ? 'matrixTurbineRing' : 'armorPlateTapered',
      matKey: idx < 10 ? 'opticCyan' : idx % 2 === 0 ? 'hydraulicBrass' : 'nautilusNacrePearl',
      baseScale: idx < 12 ? [0.44, 0.44, 0.44] : [0.30, 0.24, 0.28],
      truckPos: altPos,
      truckRot: [0, ang, 0],
      mechaPos: mPos,
      mechaRot: [0, 0, ang],
      window: [0.16 + ring * 0.05, 0.78],
      hingeArc: [side * 0.28, 0.26, 0.24],
      beastAnim: makeAnim(gait, 'body', side, ring, u, [0, 2.85, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (420) & GROUP 3 (480) — 24 Towering Graduated Cathedral Golden-Ivory Organ Pipes (flaring to y = 7.7m!)
  const addOrganPipeGroup = (
    group: 'grille_abdomen' | 'smokestack_shoulders',
    pipeStart: number,
    pipeCount: number
  ) => {
    col.padGroupToQuota(group, (idx, needed) => {
      const localPipe = idx % pipeCount;
      const pipeId = pipeStart + localPipe; // 0..23
      const seg = Math.floor(idx / pipeCount);
      const segCount = Math.max(1, Math.floor(needed / pipeCount));
      const su = seg / Math.max(1, segCount - 1);
      const side: -1 | 1 = pipeId % 2 === 0 ? -1 : 1;
      const rank = Math.floor(pipeId / 2); // 0..11 from center outward!
      const rankU = rank / 11;

      const altPos = eggPoint(idx, needed, 1.0);

      // Cathedral Organ V-Wing Fan: outer pipes soar dramatically higher (up to y = 7.75m), inner pipes frame the rose window!
      const px = side * (0.42 + rankU * 3.15);
      const pipeBaseY = 1.65 + rankU * 0.72;
      const pipeHeight = 2.45 + Math.pow(rankU, 0.85) * 3.15 + Math.sin(rankU * Math.PI * 2) * 0.45;
      const py = pipeBaseY + su * pipeHeight;
      const pz = -0.35 - Math.sin(rankU * Math.PI * 0.85) * 0.82;

      return {
        name: `IfOrganPipe_${pipeId}_${idx}`,
        isExteriorArmor: true,
        geoKind: su > 0.88 ? 'smokestackMuzzleTip' : 'smokestackPipe',
        matKey:
          su > 0.88
            ? 'hydraulicBrass'
            : rank % 3 === 0
              ? 'hydraulicBrass'
              : rank % 2 === 0
                ? 'ivoryWhiteClearcoat'
                : 'nautilusNacrePearl',
        baseScale: [0.24 + rankU * 0.08, 0.34, 0.24 + rankU * 0.08],
        truckPos: altPos,
        truckRot: [altPos[2] * 0.4, Math.atan2(altPos[0], altPos[2]), 0],
        mechaPos: [px, py, pz],
        mechaRot: [0.06, side * -0.18 * rankU, side * -0.10 * rankU],
        window: [0.20 + (rank % 6) * 0.04, 0.86 + (rank % 3) * 0.03],
        hingeArc: [side * 0.42, 0.48, -0.22],
        beastAnim: makeAnim(gait, 'wing', side, rank % 4, su, [0, 2.85, 0]),
        limbBinding: 'torso',
      };
    });
  };
  addOrganPipeGroup('grille_abdomen', 0, 12);
  addOrganPipeGroup('smokestack_shoulders', 12, 12);

  // GROUP 4: six_wheels (360) — 6 Floating Spherical Harmonic Bell-Resonators + Acoustic Tuning-Fork Rings!
  col.padGroupToQuota('six_wheels', (idx, needed) => {
    const bellId = idx % 6;
    const localIdx = Math.floor(idx / 6);
    const localCount = Math.max(1, Math.floor(needed / 6));
    const [bx, by, bz] = fibSphere(localIdx, localCount);
    const ang = (bellId / 6) * Math.PI * 2;
    const side: -1 | 1 = Math.cos(ang) < 0 ? -1 : 1;

    // Alt-Mode: Floating Golden Tuning-Fork Crescent Halo circling the Porcelain Egg
    const altR = 2.18;
    const altPos: Vec3 = [
      Math.cos(ang + (localIdx / localCount) * 0.45) * altR,
      2.85 + Math.sin(ang * 2) * 0.65 + by * 0.22,
      Math.sin(ang + (localIdx / localCount) * 0.45) * altR,
    ];

    // Form 2: 6 Floating Translucent Amber-Gold Spherical Acoustic Bell Orbs orbiting the base & mid-wings!
    const orbitR = 2.65 + (bellId % 2) * 0.85;
    const bellR = 0.42;
    const mPos: Vec3 = [
      Math.cos(ang) * orbitR + bx * bellR,
      1.65 + (bellId % 3) * 0.85 + by * bellR,
      0.45 + Math.sin(ang) * orbitR * 0.68 + bz * bellR,
    ];

    return {
      name: `IfBellResonator_${bellId}_${idx}`,
      isExteriorArmor: true,
      geoKind: localIdx % 5 === 0 ? 'ocularIrisRing' : 'armorPlatePauldron',
      matKey: localIdx % 4 === 0 ? 'amberSolarTranslucent' : localIdx % 2 === 0 ? 'hydraulicBrass' : 'ivoryWhiteClearcoat',
      baseScale: [0.26, 0.26, 0.26],
      truckPos: altPos,
      truckRot: [0, -ang, 0],
      mechaPos: mPos,
      mechaRot: [bx, by, bz],
      window: [0.28 + bellId * 0.04, 0.92],
      hingeArc: [Math.cos(ang) * 0.35, -0.25, Math.sin(ang) * 0.35],
      beastAnim: makeAnim(gait, 'wing', side, bellId % 4, localIdx / localCount, [0, 2.85, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 5: chassis_legs_wings (580) — Sweeping Golden Celestial Harp-Bow Arch + Cracked Floating Porcelain Shell-Petals!
  col.padGroupToQuota('chassis_legs_wings', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
    const altPos = eggPoint(idx, needed, 1.04);

    let mPos: Vec3;
    let mRot: Vec3;
    let geoKind: GeoKind = 'armorPlateWide';
    let matKey: ForgeMaterialKey = 'ivoryWhiteClearcoat';
    let scale: Vec3 = [0.36, 0.24, 0.34];

    if (idx < 260) {
      // Sweeping Asymmetrical Golden Celestial Harp-Bow curving from lower left over the crown to upper right!
      const hu = idx / 259;
      const bowAng = -Math.PI * 0.72 + hu * Math.PI * 1.48;
      const bowR = 3.45 + Math.sin(hu * Math.PI * 2) * 0.28;
      mPos = [
        Math.sin(bowAng) * bowR,
        4.15 + Math.cos(bowAng) * bowR * 0.96,
        0.24 + Math.sin(hu * Math.PI) * 0.58,
      ];
      mRot = [0.12, 0, -bowAng];
      geoKind = idx % 4 === 0 ? 'armorWingFin' : 'chassisRailBeam';
      matKey = idx % 3 === 0 ? 'mirrorChrome' : 'hydraulicBrass';
      scale = [0.32, 0.26, 0.36];
    } else {
      // 4 Cracked Porcelain-Ivory Eggshell Pedestal Petals blooming open underneath like a floating chalice!
      const k = idx - 260;
      const petal = k % 4;
      const pu = Math.floor(k / 4) / 79;
      const pAng = (petal / 4) * Math.PI * 2 + Math.PI * 0.25;
      const rad = 0.65 + pu * 2.15;
      const cupY = 0.62 + Math.pow(pu, 1.35) * 1.95;
      mPos = [Math.cos(pAng) * rad, cupY, Math.sin(pAng) * rad];
      mRot = [Math.sin(pAng) * 0.55, -pAng, -Math.cos(pAng) * 0.55];
      geoKind = 'armorPlateFender';
      matKey = k % 3 === 0 ? 'nautilusNacrePearl' : 'ivoryWhiteClearcoat';
      scale = [0.42, 0.24, 0.38];
    }

    return {
      name: idx < 260 ? `IfHarpBow_${idx}` : `IfPorcelainChalice_${idx}`,
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale: scale,
      truckPos: altPos,
      truckRot: [0, u * Math.PI * 2, 0],
      mechaPos: mPos,
      mechaRot: mRot,
      window: [0.18 + (idx % 6) * 0.04, 0.88],
      hingeArc: [side * 0.38, 0.32, 0.22],
      beastAnim: makeAnim(gait, 'body', side, idx % 4, u, [0, 2.85, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Acoustic Core Eye (`IfHarmonicEye_0`) + Tensioned Golden Harp Strings & Tuning Spires!
  for (let h = 0; h < 280; h++) {
    const hu = h / 279;
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;
    const altPos: Vec3 = h === 0 ? [0, 2.85, 1.56] : eggPoint(h, 280, 0.92);

    let mPos: Vec3;
    let mRot: Vec3 = [0, 0, 0];
    let geoKind: GeoKind = 'hydraulicInnerRod';
    let matKey: ForgeMaterialKey = 'hydraulicBrass';
    let scale: Vec3 = [0.14, 0.34, 0.14];

    if (h === 0) {
      mPos = [0, 3.55, 0.62];
      geoKind = 'ocularIrisRing';
      matKey = 'opticCyan';
      scale = [0.54, 0.54, 0.54];
    } else {
      // 14 luminous golden harp strings spanning vertically inside the great harp-bow!
      const stringId = h % 14;
      const su = Math.floor(h / 14) / 19;
      const sx = -2.45 + (stringId / 13) * 4.90;
      const maxH = Math.sqrt(Math.max(0.2, 3.3 * 3.3 - sx * sx));
      mPos = [sx, 4.15 - maxH * 0.65 + su * (maxH * 1.45), 0.34];
      geoKind = h % 7 === 0 ? 'armorRivetBolt' : 'hydraulicInnerRod';
      matKey = h < 16 ? 'energonOrange' : stringId % 2 === 0 ? 'hydraulicBrass' : 'silverClearcoat';
      scale = [0.12, 0.32, 0.12];
    }

    col.add({
      name: h === 0 ? 'IfHarmonicEye_0' : `IfHarpString_${h}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale: scale,
      truckPos: altPos,
      truckRot: [0, 0, 0],
      mechaPos: mPos,
      mechaRot: mRot,
      window: [0.36 + (h % 5) * 0.05, 0.96],
      hingeArc: [side * 0.24, 0.30, 0.28],
      beastAnim: makeAnim(gait, 'head', side, 0, hu, [0, 2.85, 0]),
      limbBinding: 'torso',
    });
  }

  return col.finalize();
}

// ============================================================================
// 4. x_mycelium — 🍄 逆重力菌伞 · 深空水母树 (Cosmic Spore-Pod -> Upside-Down Sky-Rooted Bioluminescent Citadel)
// ============================================================================
function buildMycelium2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'medusa_pulse';

  // GROUP 1: windshield_matrix (360) — Translucent Upper Canopy Dome & Bioluminescent Spore Heart!
  col.padGroupToQuota('windshield_matrix', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;

    // Alt-Mode: Streamlined drifting pinecone-like spore capsule (horizontal comet nose at +Z)
    const zAlt = 2.45 - u * 4.25;
    const podR = Math.sin(u * Math.PI) * 1.18 + 0.14;
    const altAng = idx * 2.39996;
    const altPos: Vec3 = [Math.cos(altAng) * podR, 2.35 + Math.sin(altAng) * podR * 0.78, zAlt];

    // Form 2: Colossal 5.6m-wide Inverted Bioluminescent Mushroom/Jellyfish Umbrella Dome hovering at y = 4.6..5.8m!
    const ringCount = 12;
    const ring = idx % ringCount;
    const ru = (ring + 0.5) / ringCount;
    const theta = (Math.floor(idx / ringCount) / Math.max(1, Math.floor(needed / ringCount))) * Math.PI * 2;
    const domeR = ru * 2.88;
    const domeY = 5.42 - Math.pow(ru, 1.65) * 1.24 + Math.sin(theta * 8) * 0.14 * ru;
    const mPos: Vec3 = [Math.cos(theta) * domeR, domeY, Math.sin(theta) * domeR];

    return {
      name: `MyceliumCanopy_${ring}_${idx}`,
      isExteriorArmor: true,
      geoKind: ring > 9 ? 'armorWingFin' : 'armorPlateFender',
      matKey:
        idx < 14
          ? 'opticCyan'
          : ring % 3 === 0
            ? 'biolumGelatinousBell'
            : ring % 2 === 0
              ? 'abyssalIridescentChitin'
              : 'venomViolet',
      baseScale: [0.42, 0.22, 0.42],
      truckPos: altPos,
      truckRot: [0.3, altAng, 0],
      mechaPos: mPos,
      mechaRot: [Math.sin(theta) * 0.35 * ru, -theta, -Math.cos(theta) * 0.35 * ru],
      window: [0.16 + (ring % 5) * 0.05, 0.78 + (ring % 3) * 0.04],
      hingeArc: [Math.cos(theta) * 0.42, 0.46, Math.sin(theta) * 0.42],
      beastAnim: makeAnim(gait, 'body', side, ring % 4, u, [0, 2.35, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 2: grille_abdomen (420) — Underside Spiral Glowing Mushroom Gill-Curtains!
  col.padGroupToQuota('grille_abdomen', (idx, needed) => {
    const gillIdx = idx % 18;
    const seg = Math.floor(idx / 18);
    const segCount = Math.max(1, Math.floor(needed / 18));
    const su = seg / Math.max(1, segCount - 1);
    const theta = (gillIdx / 18) * Math.PI * 2 + su * 0.45;
    const side: -1 | 1 = Math.cos(theta) < 0 ? -1 : 1;

    // Alt-Mode: Inner spiral ribs of the drifting spore-pod
    const altPos: Vec3 = [
      Math.cos(theta) * (0.28 + su * 0.78),
      2.35 + Math.sin(theta) * (0.28 + su * 0.65),
      1.85 - su * 3.65,
    ];

    // Form 2: Delicate cascading radial gill-lamellae beneath the umbrella dome (y = 3.7..5.1m)
    const r = 0.38 + su * 2.35;
    const gillY = 5.05 - Math.sin(su * Math.PI) * 0.96 - su * 0.32;
    const mPos: Vec3 = [Math.cos(theta) * r, gillY, Math.sin(theta) * r];

    return {
      name: `MyceliumGill_${gillIdx}_${idx}`,
      isExteriorArmor: false,
      geoKind: 'armorWingFin',
      matKey: seg % 4 === 0 ? 'amberSolarTranslucent' : gillIdx % 2 === 0 ? 'biolumGelatinousBell' : 'dragonEmerald',
      baseScale: [0.24, 0.38, 0.32],
      truckPos: altPos,
      truckRot: [0, theta, 0],
      mechaPos: mPos,
      mechaRot: [0.22, -theta, 0],
      window: [0.24 + (gillIdx % 5) * 0.04, 0.84],
      hingeArc: [Math.cos(theta) * 0.28, 0.24, Math.sin(theta) * 0.28],
      beastAnim: makeAnim(gait, 'body', side, gillIdx % 4, su, [0, 2.35, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 3: smokestack_shoulders (480) — COUNTER-INTUITIVE SKY-ROOTS GROWING UPWARD INTO HEAVEN (y = 5.3..7.85m)!
  col.padGroupToQuota('smokestack_shoulders', (idx, needed) => {
    const rootId = idx % 10;
    const seg = Math.floor(idx / 10);
    const segCount = Math.max(1, Math.floor(needed / 10));
    const ru = seg / Math.max(1, segCount - 1);
    const baseAng = (rootId / 10) * Math.PI * 2;
    const side: -1 | 1 = Math.cos(baseAng) < 0 ? -1 : 1;

    // Alt-Mode: 10 undulating trailing cosmic comet filaments streaming behind the spore-pod (-Z)
    const altWave = Math.sin(ru * Math.PI * 2.5 + rootId) * 0.26;
    const altPos: Vec3 = [
      Math.cos(baseAng) * (0.42 + ru * 0.62) + altWave,
      2.35 + Math.sin(baseAng) * (0.42 + ru * 0.52),
      -1.35 - ru * 3.15,
    ];

    // Form 2: Branching Inverted Tree-Roots shooting UPWARD out of the top of the mushroom dome toward starlight!
    const fork = ru > 0.52 ? (idx % 2 === 0 ? -1 : 1) * (ru - 0.52) * 1.15 : 0;
    const sway = Math.sin(ru * Math.PI * 2.2 + rootId) * 0.24;
    const rOut = 0.22 + Math.pow(ru, 1.15) * 2.25;
    const mPos: Vec3 = [
      Math.cos(baseAng + fork * 0.35) * rOut + sway,
      5.25 + ru * 2.55,
      Math.sin(baseAng + fork * 0.35) * rOut - sway * 0.5,
    ];

    return {
      name: `MyceliumSkyRoot_${rootId}_${idx}`,
      isExteriorArmor: true,
      geoKind: ru > 0.78 ? 'pointedKneeSpire' : 'hydraulicOuterBarrel',
      matKey: ru > 0.85 && rootId < 6 ? 'opticCyan' : rootId % 2 === 0 ? 'silverClearcoat' : 'nautilusNacrePearl',
      baseScale: [0.22 * (1.2 - ru * 0.5), 0.32, 0.22 * (1.2 - ru * 0.5)],
      truckPos: altPos,
      truckRot: [0.2, baseAng, 0],
      mechaPos: mPos,
      mechaRot: [Math.sin(baseAng) * -0.45, -baseAng, Math.cos(baseAng) * 0.45],
      window: [0.26 + (rootId % 5) * 0.04, 0.90],
      hingeArc: [Math.cos(baseAng) * 0.35, 0.55, Math.sin(baseAng) * 0.35],
      beastAnim: makeAnim(gait, 'tail', side, rootId % 4, ru, [0, 2.35, -1.2]),
      limbBinding: 'torso',
    };
  });

  // GROUP 4: six_wheels (360) — 8 Hanging Glowing Amber-Cyan Spore-Lantern Fruits suspended beneath the dome!
  col.padGroupToQuota('six_wheels', (idx, needed) => {
    const lanternId = idx % 8;
    const localIdx = Math.floor(idx / 8);
    const localCount = Math.max(1, Math.floor(needed / 8));
    const [bx, by, bz] = fibSphere(localIdx, localCount);
    const ang = (lanternId / 8) * Math.PI * 2 + 0.2;
    const side: -1 | 1 = Math.cos(ang) < 0 ? -1 : 1;

    // Alt-Mode: Glowing spore-pearls drifting in a spiral wake around the pod
    const altPos: Vec3 = [
      Math.cos(ang) * 1.48 + bx * 0.18,
      2.35 + Math.sin(ang) * 1.15 + by * 0.18,
      0.85 - (lanternId / 8) * 3.15 + bz * 0.18,
    ];

    // Form 2: 8 Glowing Bioluminescent Pod-Lanterns hanging at varied counter-gravity heights (y = 1.1..3.1m)
    const hangR = 1.65 + (lanternId % 2) * 0.85;
    const hangY = 1.15 + (lanternId % 3) * 0.72;
    const r = 0.36;
    const mPos: Vec3 = [
      Math.cos(ang) * hangR + bx * r,
      hangY + by * r * 1.25,
      Math.sin(ang) * hangR + bz * r,
    ];

    return {
      name: `MyceliumLantern_${lanternId}_${idx}`,
      isExteriorArmor: true,
      geoKind: localIdx < 2 ? 'matrixCoreCrystal' : 'armorPlatePauldron',
      matKey: localIdx === 0 ? 'energonOrange' : localIdx % 3 === 0 ? 'amberSolarTranslucent' : 'biolumGelatinousBell',
      baseScale: [0.24, 0.28, 0.24],
      truckPos: altPos,
      truckRot: [bx, by, bz],
      mechaPos: mPos,
      mechaRot: [bx, by, bz],
      window: [0.34 + (lanternId % 4) * 0.04, 0.94],
      hingeArc: [Math.cos(ang) * 0.30, -0.36, Math.sin(ang) * 0.30],
      beastAnim: makeAnim(gait, 'tail', side, lanternId % 4, localIdx / localCount, [0, 2.35, -0.5]),
      limbBinding: 'torso',
    };
  });

  // GROUP 5: chassis_legs_wings (580) — 8 Undulating Downward-Hanging Anti-Gravity Vine-Tendrils & Spiral Fronds!
  col.padGroupToQuota('chassis_legs_wings', (idx, needed) => {
    const tendrilId = idx % 8;
    const seg = Math.floor(idx / 8);
    const segCount = Math.max(1, Math.floor(needed / 8));
    const su = seg / Math.max(1, segCount - 1);
    const ang = (tendrilId / 8) * Math.PI * 2;
    const side: -1 | 1 = Math.cos(ang) < 0 ? -1 : 1;

    // Alt-Mode: Swept outer translucent ribbon fins streaming along the drifting spore-pod
    const altPos: Vec3 = [
      Math.cos(ang + su * 0.5) * (0.88 + Math.sin(su * Math.PI) * 0.65),
      2.35 + Math.sin(ang + su * 0.5) * (0.72 + Math.sin(su * Math.PI) * 0.45),
      1.65 - su * 4.45,
    ];

    // Form 2: 8 Graceful Spiral Vine-Tendrils cascading DOWN from the canopy (y = 4.6 -> 0.48m), curling upward at tips!
    const spiralAng = ang + su * 1.45;
    const r = 1.25 + Math.sin(su * Math.PI * 1.6) * 0.68 + (su > 0.78 ? (su - 0.78) * 1.65 : 0);
    const mPos: Vec3 = [
      Math.cos(spiralAng) * r,
      4.58 - su * 4.08 + (su > 0.85 ? (su - 0.85) * 1.45 : 0),
      Math.sin(spiralAng) * r,
    ];

    return {
      name: `MyceliumTendril_${tendrilId}_${idx}`,
      isExteriorArmor: true,
      geoKind: seg % 4 === 0 ? 'armorWingFin' : 'clawToeSegment',
      matKey: seg % 5 === 0 ? 'dragonEmerald' : tendrilId % 2 === 0 ? 'abyssalIridescentChitin' : 'venomViolet',
      baseScale: [0.28 * (1.15 - su * 0.45), 0.30, 0.32 * (1.15 - su * 0.45)],
      truckPos: altPos,
      truckRot: [0.2, ang, 0],
      mechaPos: mPos,
      mechaRot: [0.35 * Math.sin(su * Math.PI), -spiralAng, 0.25],
      window: [0.20 + (tendrilId % 4) * 0.05, 0.88],
      hingeArc: [Math.cos(ang) * 0.38, -0.40, Math.sin(ang) * 0.38],
      beastAnim: makeAnim(gait, 'tail', side, tendrilId % 4, su, [0, 2.35, -0.4]),
      limbBinding: 'torso',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Central Inverted Bioluminescent Core-Calyx (`MyceliumCalyxEye_0`) + Floating Spore-Rings
  for (let h = 0; h < 280; h++) {
    const hu = h / 279;
    const theta = hu * Math.PI * 2;
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;

    const altPos: Vec3 =
      h === 0
        ? [0, 2.35, 2.52]
        : [Math.cos(theta * 4) * 0.55, 2.35 + Math.sin(theta * 4) * 0.45, 2.15 - hu * 1.35];

    let mPos: Vec3;
    if (h === 0) {
      mPos = [0, 3.65, 0.52];
    } else {
      const r = 0.28 + Math.sin(hu * Math.PI) * 0.62;
      mPos = [Math.cos(theta * 6) * r, 2.55 + hu * 2.15, Math.sin(theta * 6) * r];
    }

    col.add({
      name: h === 0 ? 'MyceliumCalyxEye_0' : `MyceliumSporeStalk_${h}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind: h === 0 ? 'ocularIrisRing' : h % 4 === 0 ? 'matrixTurbineRing' : 'armorPlateTapered',
      matKey: h < 10 ? 'opticCyan' : h % 3 === 0 ? 'amberSolarTranslucent' : 'biolumGelatinousBell',
      baseScale: h === 0 ? [0.54, 0.54, 0.54] : [0.24, 0.28, 0.24],
      truckPos: altPos,
      truckRot: [0, theta, 0],
      mechaPos: mPos,
      mechaRot: [0.15, -theta * 6, 0],
      window: [0.36 + (h % 5) * 0.04, 0.96],
      hingeArc: [side * 0.24, 0.28, 0.22],
      beastAnim: makeAnim(gait, 'head', side, 0, hu, [0, 2.35, 1.2]),
      limbBinding: 'torso',
    });
  }

  return col.finalize();
}

// ============================================================================
// 5. x_mobius — ♾️ 莫比乌斯环兽 · 克莱因引擎 (Twisted Möbius Ribbon -> Triple-Gimbal Dyson Singularity Engine)
// ============================================================================
function buildMobius2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'medusa_pulse';

  // GROUP 1: windshield_matrix (360) — Captured Miniature Star / Black-Hole Accretion Singularity at [0, 3.85, 0]!
  col.padGroupToQuota('windshield_matrix', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;

    // Alt-Mode: Central magnetic singularity core humming inside the figure-8 Möbius crossover!
    const [fx, fy, fz] = fibSphere(idx, needed);
    const altPos: Vec3 = [fx * 0.72, 1.95 + fy * 0.48, fz * 0.72];

    // Form 2: Captured Star Core (inner blazing sphere) + Flat Swirling Relativistic Accretion Disk!
    let mPos: Vec3;
    let mRot: Vec3;
    let geoKind: GeoKind;
    let matKey: ForgeMaterialKey;
    let scale: Vec3;
    if (idx < 120) {
      const [sx, sy, sz] = fibSphere(idx, 120);
      const r = idx === 0 ? 0 : 0.68;
      mPos = [sx * r, 3.85 + sy * r, sz * r];
      mRot = [sx * 1.4, sy * 1.4, sz * 1.4];
      geoKind = idx < 12 ? 'matrixCoreCrystal' : 'armorPlatePauldron';
      matKey = idx < 16 ? 'energonOrange' : idx % 2 === 0 ? 'crimsonFlameCoat' : 'hydraulicBrass';
      scale = idx === 0 ? [0.64, 0.64, 0.64] : [0.28, 0.28, 0.28];
    } else {
      const du = (idx - 120) / 239;
      const dAng = du * Math.PI * 14;
      const dR = 0.88 + du * 0.86;
      mPos = [Math.cos(dAng) * dR, 3.85 + Math.sin(dAng * 2) * 0.14, Math.sin(dAng) * dR];
      mRot = [0.2, -dAng, 0];
      geoKind = 'armorWingFin';
      matKey = idx % 6 === 0 ? 'matrixCoreCyan' : idx % 2 === 0 ? 'heatBluedTitanium' : 'carbonStealth';
      scale = [0.28, 0.18, 0.34];
    }

    return {
      name: `MobiusStarCore_${idx}`,
      isExteriorArmor: idx >= 120,
      geoKind,
      matKey,
      baseScale: scale,
      truckPos: altPos,
      truckRot: [fx, fy, fz],
      mechaPos: mPos,
      mechaRot: mRot,
      window: [0.14 + (idx % 6) * 0.04, 0.74],
      hingeArc: [side * 0.22, 0.32, 0.22],
      beastAnim: makeAnim(gait, 'body', side, idx % 4, u, [0, 1.95, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (420) & GROUP 3 (480) — Outer Vertical Twisted Möbius Mega-Ring (R = 3.25m, towering to y = 7.4m!)
  const addOuterMobiusGroup = (group: 'grille_abdomen' | 'smokestack_shoulders', phaseOff: number) => {
    col.padGroupToQuota(group, (idx, needed) => {
      const trackRow = idx % 5;
      const vStrip = (trackRow / 4) * 2 - 1; // -1..+1 across Möbius ribbon width
      const seg = Math.floor(idx / 5);
      const segCount = Math.max(1, Math.floor(needed / 5));
      const uAngle = (seg / segCount) * Math.PI * 2 + phaseOff;
      const side: -1 | 1 = Math.cos(uAngle) < 0 ? -1 : 1;

      // Alt-Mode: Sleek Horizontal Skimming Figure-8 Infinity Möbius Ribbon (6.4m long!)
      const figX = Math.sin(uAngle) * 1.85 + vStrip * 0.42 * Math.cos(uAngle * 0.5);
      const figZ = Math.sin(uAngle * 2) * 1.45 + Math.cos(uAngle) * 2.15;
      const figY = 1.95 + vStrip * 0.44 * Math.sin(uAngle * 0.5);
      const altPos: Vec3 = [figX, Math.max(0.65, figY), figZ];

      // Form 2: Towering Vertical Twisted Möbius Mega-Ring (R = 3.22m in X-Y plane with 180° topological twist!)
      const mob = mobiusPoint(uAngle, vStrip, 3.22, 0.52);
      const mPos: Vec3 = [mob.pos[0], Math.max(0.55, 3.85 + mob.pos[2]), mob.pos[1]];
      const isEdgeRail = trackRow === 0 || trackRow === 4;

      return {
        name: `MobiusOuterLoop_${trackRow}_${idx}`,
        isExteriorArmor: true,
        geoKind: isEdgeRail ? 'chassisRailBeam' : seg % 4 === 0 ? 'armorPlatePauldron' : 'armorPlateWide',
        matKey: isEdgeRail
          ? 'hydraulicBrass'
          : seg % 6 === 0
            ? 'crimsonFlameCoat'
            : seg % 2 === 0
              ? 'carbonStealth'
              : 'heatBluedTitanium',
        baseScale: isEdgeRail ? [0.30, 0.24, 0.36] : [0.38, 0.24, 0.36],
        truckPos: altPos,
        truckRot: [uAngle * 0.5, -uAngle, 0],
        mechaPos: mPos,
        mechaRot: [Math.PI * 0.5 + mob.rot[0], 0, uAngle],
        window: [0.18 + trackRow * 0.04, 0.82 + (trackRow % 3) * 0.04],
        hingeArc: [Math.cos(uAngle) * 0.42, Math.sin(uAngle) * 0.42, 0.24],
        beastAnim: makeAnim(gait, 'wing', side, trackRow % 4, seg / segCount, [0, 1.95, 0]),
        limbBinding: 'torso',
      };
    });
  };
  addOuterMobiusGroup('grille_abdomen', 0);
  addOuterMobiusGroup('smokestack_shoulders', Math.PI / 90);

  // GROUP 4: six_wheels (360) — Middle Orthogonal Gyroscopic Dyson Brass Ring (R = 2.38m)
  col.padGroupToQuota('six_wheels', (idx, needed) => {
    const lane = idx % 3;
    const seg = Math.floor(idx / 3);
    const segCount = Math.max(1, Math.floor(needed / 3));
    const theta = (seg / segCount) * Math.PI * 2;
    const side: -1 | 1 = Math.cos(theta) < 0 ? -1 : 1;

    // Alt-Mode: Inner floating magnetic drive-chevrons hovering above the figure-8 ribbon
    const altPos: Vec3 = [
      Math.cos(theta) * (1.28 + lane * 0.16),
      2.32 + Math.sin(theta * 2) * 0.24,
      Math.sin(theta) * (2.45 + lane * 0.14),
    ];

    // Form 2: Tilted 45° Orthogonal Brass Dyson Gimbal Ring (R = 2.38m)
    const R = 2.38 + (lane - 1) * 0.14;
    const mx = Math.cos(theta) * R * 0.72;
    const my = 3.85 + Math.sin(theta) * R;
    const mz = Math.cos(theta) * R * 0.70;

    return {
      name: `MobiusGimbalMid_${lane}_${idx}`,
      isExteriorArmor: true,
      geoKind: seg % 5 === 0 ? 'planetaryGear' : 'armorPlateTapered',
      matKey: lane === 1 ? 'mirrorChrome' : seg % 3 === 0 ? 'hydraulicBrass' : 'crimsonFlameCoat',
      baseScale: [0.34, 0.24, 0.34],
      truckPos: altPos,
      truckRot: [0, -theta, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.78, theta, 0.78],
      window: [0.26 + lane * 0.05, 0.90],
      hingeArc: [side * 0.36, 0.32, -0.32],
      beastAnim: makeAnim(gait, 'wing', side, lane, seg / segCount, [0, 1.95, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 5: chassis_legs_wings (580) — Inner Counter-Rotating Plasma Gimbal Ring (R = 1.62m) + 12 Detached Floating Gravity Pylons!
  col.padGroupToQuota('chassis_legs_wings', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;

    // Alt-Mode: Lower magnetic-levitation rail fins beneath the figure-8 ribbon
    const altAng = u * Math.PI * 2;
    const altPos: Vec3 = [
      Math.sin(altAng) * 2.25,
      1.32 + Math.cos(altAng * 2) * 0.26,
      Math.cos(altAng) * 2.85,
    ];

    if (idx < 280) {
      // Inner Counter-Rotating Gimbal Ring tilted opposite (-45°)
      const theta = (idx / 280) * Math.PI * 2;
      const R = 1.62;
      return {
        name: `MobiusGimbalInner_${idx}`,
        isExteriorArmor: true,
        geoKind: idx % 4 === 0 ? 'matrixTurbineRing' : 'armorPlateTapered',
        matKey: idx % 3 === 0 ? 'heatBluedTitanium' : 'hydraulicBrass',
        baseScale: [0.30, 0.22, 0.30],
        truckPos: altPos,
        truckRot: [0, -altAng, 0],
        mechaPos: [Math.cos(theta) * R * 0.72, 3.85 + Math.sin(theta) * R, -Math.cos(theta) * R * 0.70],
        mechaRot: [-0.78, theta, -0.78],
        window: [0.22, 0.86],
        hingeArc: [side * 0.32, 0.26, 0.32],
        beastAnim: makeAnim(gait, 'body', side, idx % 4, u, [0, 1.95, 0]),
        limbBinding: 'torso',
      };
    }

    // 12 Detached Radial Gravity-Pylon Blades hovering WITHOUT touching the rings (R = 3.85..4.55m)!
    const k = idx - 280;
    const pylonId = k % 12;
    const pu = Math.floor(k / 12) / 24;
    const pAng = (pylonId / 12) * Math.PI * 2;
    const rad = 3.72 + pu * 0.88;
    const mPos: Vec3 = [
      Math.cos(pAng) * rad,
      Math.max(0.55, 3.85 + Math.sin(pAng) * rad * 0.86),
      Math.sin(pAng * 3) * 0.78,
    ];

    return {
      name: `MobiusGravityPylon_${pylonId}_${idx}`,
      isExteriorArmor: true,
      geoKind: pu > 0.75 ? 'pointedKneeSpire' : 'armorWingFin',
      matKey: pylonId % 3 === 0 ? 'crimsonFlameCoat' : pylonId % 2 === 0 ? 'carbonStealth' : 'brushedTitanium',
      baseScale: [0.28, 0.24, 0.38],
      truckPos: altPos,
      truckRot: [0, -altAng, 0],
      mechaPos: mPos,
      mechaRot: [0, 0, pAng - Math.PI * 0.5],
      window: [0.30 + (pylonId % 4) * 0.04, 0.94],
      hingeArc: [Math.cos(pAng) * 0.46, Math.sin(pAng) * 0.46, 0.20],
      beastAnim: makeAnim(gait, 'wing', side, pylonId % 4, pu, [0, 1.95, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Singularity Aperture Eye (`MobiusSingularityEye_0`) + Twin Polar Relativistic Jets!
  for (let h = 0; h < 280; h++) {
    const hu = h / 279;
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;
    const altPos: Vec3 =
      h === 0
        ? [0, 1.95, 2.95]
        : [side * (0.28 + hu * 0.65), 1.95 + Math.sin(hu * Math.PI * 4) * 0.28, 2.55 - hu * 5.10];

    let mPos: Vec3;
    let mRot: Vec3 = [0, 0, 0];
    let geoKind: GeoKind = 'energonBlade';
    let matKey: ForgeMaterialKey = h % 3 === 0 ? 'hydraulicBrass' : 'mirrorChrome';
    let scale: Vec3 = [0.24, 0.26, 0.36];

    if (h === 0) {
      mPos = [0, 3.85, 0.85];
      geoKind = 'ocularIrisRing';
      matKey = 'matrixCoreCyan';
      scale = [0.58, 0.58, 0.58];
    } else {
      // Forward & Rear Relativistic Polar Cones projecting along the Z-axis out of the captured star!
      const dirZ = h % 2 === 0 ? 1 : -1;
      const ju = Math.floor(h / 2) / 139;
      const ring = (h % 10) * (Math.PI / 5);
      const r = 0.22 + ju * 0.82;
      mPos = [Math.cos(ring) * r, 3.85 + Math.sin(ring) * r, dirZ * (0.95 + ju * 2.35)];
      mRot = [0, 0, ring];
      matKey = h < 14 ? 'opticCyan' : h % 3 === 0 ? 'crimsonFlameCoat' : 'heatBluedTitanium';
    }

    col.add({
      name: h === 0 ? 'MobiusSingularityEye_0' : `MobiusPolarJet_${h}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale: scale,
      truckPos: altPos,
      truckRot: [0, 0, 0],
      mechaPos: mPos,
      mechaRot: mRot,
      window: [0.38 + (h % 5) * 0.04, 0.98],
      hingeArc: [side * 0.24, 0.24, 0.42],
      beastAnim: makeAnim(gait, 'head', side, 0, hu, [0, 1.95, 0]),
      limbBinding: 'torso',
    });
  }

  return col.finalize();
}

// ============================================================================
// 6. x_gatanozoa — 🐚 邪神螺穹 · 加坦杰厄古神 (Spiral Ammonite Fortress -> Upright Shell + 8 Tentacles + Inverted-Head Sovereign)
// ============================================================================
function buildGatanozoa2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'crustacean_scuttle';

  /**
   * True logarithmic spiral ammonite shell parametric point (coiling 2.4 full turns!).
   */
  const evalAmmoniteShell = (u: number, vAng: number, upright: boolean): { pos: Vec3; rot: Vec3 } => {
    const theta = u * Math.PI * 4.2; // 2.1 tight logarithmic spiral whorls (0..13.19 rad)
    const majorR = 0.24 * Math.exp(0.165 * theta); // Bounded logarithmic growth: 0.24m -> 2.12m!
    const tubeR = majorR * 0.44;
    const ribBump = 1.0 + 0.09 * Math.sin(theta * 14);
    const rLocal = majorR + Math.cos(vAng) * tubeR * ribBump;
    const sx = Math.sin(vAng) * tubeR * 1.12 * ribBump;
    const sy = Math.sin(theta) * rLocal;
    const sz = Math.cos(theta) * rLocal;

    if (!upright) {
      // Alt-Mode: Low creeping colossal spiral ammonite fortress shell (y = 0.55..3.8m)
      return {
        pos: [sx * 1.08, Math.max(0.55, 2.05 + sy * 0.88), -0.35 + sz * 0.96],
        rot: [theta, 0, Math.sin(vAng) * 0.5],
      };
    }
    // Form 2: Towering Upright Throne-Shell rising dramatically behind & above the eldritch body (y = 2.0..7.2m)!
    return {
      pos: [sx * 1.18, Math.max(1.55, 4.45 + sy * 1.05), -0.85 + sz * 0.98],
      rot: [theta - 0.45, 0, Math.sin(vAng) * 0.5],
    };
  };

  // GROUP 1 (360) & GROUP 2 (420) — Colossal Ancient Bronze-Nacre Logarithmic Spiral Ammonite Shell!
  const addShellGroup = (group: 'windshield_matrix' | 'grille_abdomen', phaseIdx: number) => {
    col.padGroupToQuota(group, (idx, needed) => {
      const ringSteps = 12;
      const vIdx = idx % ringSteps;
      const uIdx = Math.floor(idx / ringSteps);
      const uTotal = Math.max(1, Math.floor(needed / ringSteps));
      const u = (uIdx + phaseIdx * 0.5) / uTotal;
      const vAng = (vIdx / ringSteps) * Math.PI * 2;
      const side: -1 | 1 = Math.sin(vAng) < 0 ? -1 : 1;

      const alt = evalAmmoniteShell(u, vAng, false);
      const awakened = evalAmmoniteShell(u, vAng, true);
      const isVolcanicSeam = uIdx % 7 === 0 && vIdx === 0 && u > 0.55;

      return {
        name: `GatanozoaShell_${phaseIdx}_${idx}`,
        isExteriorArmor: true,
        geoKind: uIdx % 4 === 0 ? 'armorPlatePauldron' : 'armorPlateFender',
        matKey: isVolcanicSeam
          ? 'energonOrange'
          : uIdx % 3 === 0
            ? 'hydraulicBrass'
            : uIdx % 2 === 0
              ? 'darkGunmetal'
              : 'nautilusNacrePearl',
        baseScale: [0.34 + u * 0.28, 0.28 + u * 0.16, 0.34 + u * 0.24],
        truckPos: alt.pos,
        truckRot: alt.rot,
        mechaPos: awakened.pos,
        mechaRot: awakened.rot,
        window: [0.14 + (uIdx % 6) * 0.04, 0.78 + (uIdx % 4) * 0.04],
        hingeArc: [side * 0.26, 0.42, -0.32],
        beastAnim: makeAnim(gait, 'body', side, phaseIdx, u, [0, 2.05, -0.35]),
        limbBinding: 'torso',
      };
    });
  };
  addShellGroup('windshield_matrix', 0);
  addShellGroup('grille_abdomen', 1);

  // GROUP 3: smokestack_shoulders (480) — Twin Colossal Forward-Reaching Armored Crab-Scythe Pincer Booms!
  col.padGroupToQuota('smokestack_shoulders', (idx, needed) => {
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
    const halfIdx = Math.floor(idx / 2);
    const halfTotal = Math.max(1, Math.ceil(needed / 2));
    const u = halfIdx / Math.max(1, halfTotal - 1);
    const ringAng = (halfIdx % 8) * (Math.PI / 4);

    // Alt-Mode: Tucked armored forward crab-guard bulwarks cradling the front of the spiral shell
    const altPos: Vec3 = [
      side * (1.28 + Math.sin(u * Math.PI) * 0.45),
      0.72 + (1 - u) * 0.65 + Math.sin(ringAng) * 0.16,
      0.95 + u * 1.48,
    ];

    // Form 2: Two GIGANTIC 4.2m Articulated Eldritch Crab-Scythe Pincer Booms sweeping wide and forward!
    const isClawFork = u > 0.72;
    const isInnerBlade = isClawFork && halfIdx % 2 === 0;
    const boomR = 0.28 * (1.15 - u * 0.42);
    const px =
      side * (1.42 + Math.sin(u * Math.PI * 0.82) * 1.85 - (isClawFork ? (isInnerBlade ? 0.48 : -0.18) : 0)) +
      Math.cos(ringAng) * boomR;
    const py = 1.95 + Math.sin(u * Math.PI) * 1.12 + Math.sin(ringAng) * boomR;
    const pz = 0.55 + u * 3.25 + (isInnerBlade ? -0.18 : 0);

    return {
      name: `GatanozoaPincerBoom_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: true,
      geoKind: isClawFork ? 'armorWingFin' : halfIdx % 3 === 0 ? 'armorPlatePauldron' : 'armorPlateTapered',
      matKey: isClawFork && u > 0.88 ? 'crimsonFlameCoat' : halfIdx % 3 === 0 ? 'hydraulicBrass' : 'abyssalIridescentChitin',
      baseScale: isClawFork ? [0.42, 0.28, 0.52] : [0.38, 0.34, 0.42],
      truckPos: altPos,
      truckRot: [0.18, side * -0.35, 0],
      mechaPos: [px, py, pz],
      mechaRot: [0.14 - u * 0.32, side * (0.45 - u * 0.65), side * -0.18],
      window: [0.22 + (halfIdx % 5) * 0.04, 0.86],
      hingeArc: [side * 0.48, 0.28, 0.44],
      beastAnim: makeAnim(gait, 'pincer', side, 0, u, [side * 1.25, 1.35, 0.85]),
      limbBinding: 'torso',
    };
  });

  // GROUP 4 (360) & GROUP 5 (580) — 8 Massive Writhing Barbed Abyssal Tentacles + 6 Creeping Shell Spurs!
  const addTentacleGroup = (group: 'six_wheels' | 'chassis_legs_wings', tentacleStart: number, count: number) => {
    col.padGroupToQuota(group, (idx, needed) => {
      const localT = idx % count;
      const tentId = tentacleStart + localT; // 0..7
      const side: -1 | 1 = tentId % 2 === 0 ? -1 : 1;
      const pair = Math.floor(tentId / 2); // 0..3
      const seg = Math.floor(idx / count);
      const segCount = Math.max(1, Math.floor(needed / count));
      const su = seg / Math.max(1, segCount - 1);

      // Alt-Mode: 6 heavy creeping shell-spurs grounded cleanly at y = 0.14..1.1m supporting the spiral fortress!
      const altSpread = 1.15 + su * 1.25;
      const altZ = 1.25 - pair * 0.92;
      const altY = Math.max(0.14, 1.18 - su * 1.02 + Math.sin(su * Math.PI) * 0.34);
      const altPos: Vec3 = [side * altSpread, altY, altZ];

      // Form 2: 8 Colossal Barbed Abyssal Tentacles fanning wide (7.8m span!), coiling upward & outward!
      const fanAng = side * (0.45 + pair * 0.52);
      const reach = 1.12 + su * 3.45;
      const whipWave = Math.sin(su * Math.PI * 2.4 + pair) * 0.48;
      const lift = su < 0.35 ? 1.65 - su * 2.25 : 0.86 + Math.pow((su - 0.35) / 0.65, 1.45) * 3.15;
      const mPos: Vec3 = [
        Math.sin(fanAng) * reach + whipWave * 0.45,
        Math.max(0.22, lift),
        0.45 + Math.cos(fanAng) * reach * 0.68 - pair * 0.58,
      ];

      return {
        name: `GatanozoaTentacle_${tentId}_${idx}`,
        isExteriorArmor: true,
        geoKind: seg % 5 === 0 ? 'pointedKneeSpire' : 'clawToeSegment',
        matKey: seg % 4 === 0 ? 'crimsonFlameCoat' : seg % 2 === 0 ? 'darkGunmetal' : 'abyssalIridescentChitin',
        baseScale: [0.34 * (1.2 - su * 0.55), 0.30 * (1.2 - su * 0.55), 0.40 * (1.2 - su * 0.55)],
        truckPos: altPos,
        truckRot: [0, side * (pair - 1.5) * 0.32, side * (su < 0.4 ? 0.35 : -0.65)],
        mechaPos: mPos,
        mechaRot: [0.45 * Math.cos(su * Math.PI * 2), fanAng, side * 0.32],
        window: [0.20 + pair * 0.05, 0.90],
        hingeArc: [side * 0.44, 0.32, 0.24],
        beastAnim: makeAnim(gait, 'leg', side, pair, su, [side * 1.12, 1.18, altZ]),
        limbBinding: 'torso',
      };
    });
  };
  addTentacleGroup('six_wheels', 0, 4);
  addTentacleGroup('chassis_legs_wings', 4, 4);

  // GROUP 6: commander_head_weapons (280) — EERIE UPSIDE-DOWN INVERTED ELDRITCH HEAD hanging beneath the shell arch (`y = 2.2m`)!
  for (let h = 0; h < 280; h++) {
    const hu = h / 279;
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;

    // Alt-Mode: Recessed deep under the dark frontal aperture of the spiral ammonite shell
    const altPos: Vec3 =
      h === 0
        ? [0, 1.24, 1.85]
        : [side * (0.14 + (h % 6) * 0.12), 1.12 + ((h % 4) - 1.5) * 0.14, 1.35 + hu * 0.68];

    let mPos: Vec3;
    let mRot: Vec3 = [0, 0, Math.PI]; // UPSIDE-DOWN INVERTED HEAD (iconic Gatanothor hallmark!)
    let geoKind: GeoKind = 'armorPlateTapered';
    let matKey: ForgeMaterialKey = h % 3 === 0 ? 'hydraulicBrass' : 'darkGunmetal';
    let scale: Vec3 = [0.32, 0.26, 0.34];

    if (h === 0) {
      // Inverted cyclopean/eldritch ocular focal center hanging beneath the giant shell arch!
      mPos = [0, 2.38, 1.72];
      geoKind = 'ocularIrisRing';
      matKey = 'crimsonOptic';
      scale = [0.54, 0.54, 0.54];
    } else if (h <= 12) {
      // Glowing crimson-amber eldritch eyes mounted on the LOWER (inverted) brow!
      const eyePair = Math.floor((h - 1) / 2);
      mPos = [side * (0.28 + eyePair * 0.12), 2.18 + (eyePair % 2) * 0.14, 1.68 - eyePair * 0.06];
      geoKind = 'matrixCoreCrystal';
      matKey = h <= 6 ? 'crimsonOptic' : 'energonOrange';
      scale = [0.22, 0.20, 0.22];
    } else if (h < 150) {
      // Broad armored upside-down triangular cranium & dorsal ridge hanging from the underside of the shell
      const cu = (h - 13) / 136;
      const row = Math.floor(cu * 9) / 9;
      const colSpan = (h % 8) / 7;
      mPos = [
        side * (0.08 + colSpan * (0.96 - row * 0.42)),
        2.78 - row * 0.96,
        1.05 + (1 - colSpan) * 0.72 + row * 0.22,
      ];
      mRot = [0.24, side * 0.22, Math.PI + side * 0.18];
      geoKind = 'armorPlatePauldron';
      matKey = h % 4 === 0 ? 'crimsonFlameCoat' : h % 3 === 0 ? 'hydraulicBrass' : 'darkGunmetal';
      scale = [0.36, 0.28, 0.36];
    } else {
      // Vertical inverted mandible fangs & upper jaw-crest curving UPWARD from the inverted mouth!
      const mu = (h - 150) / 129;
      const fangId = h % 6;
      const fu = Math.floor((h - 150) / 6) / 21;
      mPos = [
        side * (0.20 + (fangId % 3) * 0.24 + fu * 0.12),
        2.58 + fu * 0.68,
        1.52 + Math.sin(fu * Math.PI) * 0.48 + mu * 0.15,
      ];
      mRot = [-0.45, side * 0.16, Math.PI];
      geoKind = 'pointedKneeSpire';
      matKey = fu > 0.7 ? 'nautilusNacrePearl' : 'hydraulicBrass';
      scale = [0.24, 0.32, 0.28];
    }

    col.add({
      name: h === 0 ? 'GatanozoaInvertedEye_0' : `GatanozoaEldritchHead_${h}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale: scale,
      truckPos: altPos,
      truckRot: [0, 0, Math.PI],
      mechaPos: mPos,
      mechaRot: mRot,
      window: [0.38 + (h % 5) * 0.04, 0.96],
      hingeArc: [side * 0.22, -0.34, 0.38],
      beastAnim: makeAnim(gait, 'head', side, 0, hu, [0, 1.24, 1.55]),
      limbBinding: 'torso',
    });
  }

  return col.finalize();
}

export function buildXenoAnomaly2480(charId: XenoAnomalyId): FullForgePartBlueprint[] {
  switch (charId) {
    case 'x_bullton':
      return buildBullton2480();
    case 'x_prismax':
      return buildPrismax2480();
    case 'x_if_chimera':
      return buildIfChimera2480();
    case 'x_mycelium':
      return buildMycelium2480();
    case 'x_mobius':
      return buildMobius2480();
    case 'x_gatanozoa':
      return buildGatanozoa2480();
  }
}
