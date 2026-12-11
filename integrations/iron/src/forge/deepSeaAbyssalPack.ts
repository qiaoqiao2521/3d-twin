import {finishMedusa} from './jellyfishRoleBody';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ForgeGeoKind, FullForgePartBlueprint } from './forgeAssembly514';
import type { ForgeMaterialKey } from './forgeGeometriesAndMaterials';
import type { BeastGaitFamily } from './beastLocomotion';
import { createCollector, type CybertronCharacterId } from './forgeCharacters';
import {
  type PartKinematicsSpec,
  type SignatureGroupMeta,
  clamp01,
  smoothstep,
} from './forgeKinematics';
import type {
  ClassicPartLiveScratch,
  ClassicWholeRigTrajectoryState,
} from './classicSevenProfiles';

export type AbyssalPackFiveId =
  | 'm_jellyfish'
  | 'm_nautilus'
  | 'm_orca'
  | 'm_squid'
  | 'm_eel';

export const ABYSSAL_PACK_FIVE_IDS: readonly AbyssalPackFiveId[] = [
  'm_jellyfish',
  'm_nautilus',
  'm_orca',
  'm_squid',
  'm_eel',
] as const;

export function isAbyssalPackFiveCharacter(
  charId: CybertronCharacterId
): charId is AbyssalPackFiveId {
  return (
    charId === 'm_jellyfish' ||
    charId === 'm_nautilus' ||
    charId === 'm_orca' ||
    charId === 'm_squid' ||
    charId === 'm_eel'
  );
}

// ============================================================================
// 1. 🪼 深渊水母 · Abyssal-Medusa (`m_jellyfish`)
//    Bioluminescent Translucent Umbrella Bell ⟷ Legless Floating Hydro-Oracle
// ============================================================================
function buildJellyfish2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'medusa_pulse';

  // GROUP 1 (`windshield_matrix`, 360): 透明荧光水母伞盖 -> 悬浮海渊神谕罩袍穹顶与光脉核心
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const ringStep = Math.floor(idx / 12); // 0..14 (apex -> bell rim)
    const sectorStep = idx % 12; // 0..11 around semicircle
    const u = ringStep / 14; // 0 = crown apex, 1 = flared scalloped bell rim
    const theta = (sectorStep / 11) * Math.PI; // 0 (front) -> PI (back)

    // Beast: Translucent pulsing jellyfish bell dome (`r = 0.14 -> 1.68m`, `y = 4.18 -> 2.68m`)
    const scallop = 1.0 + Math.sin(theta * 8.0) * 0.08 * u;
    const rBell = (0.14 + Math.sin(u * Math.PI * 0.56) * 1.54) * scallop;
    const bx = side * Math.max(0.05, Math.sin(theta) * rBell);
    const by = 4.18 - Math.pow(u, 1.55) * 1.48;
    const bz = Math.cos(theta) * rBell;

    // Mecha: Sweeping glowing bioluminescent oracle cowl/mantle arching behind chest & slender core torso
    const isCowl = idx < 110;
    const cowlU = isCowl ? idx / 109 : (idx - 110) / 69;
    const cowlAng = cowlU * Math.PI;
    const mx = isCowl
      ? side * (0.48 + Math.sin(cowlAng) * 1.18)
      : side * (0.08 + Math.sin(((idx % 8) / 7) * Math.PI) * (0.28 + Math.sin(cowlU * Math.PI) * 0.18));
    const my = isCowl
      ? 4.25 + Math.cos(cowlAng * 0.85) * 1.22
      : 3.16 + cowlU * 1.58;
    const mz = isCowl
      ? -0.34 - Math.sin(cowlAng) * 0.52
      : Math.cos(((idx % 8) / 7) * Math.PI) * 0.30;

    return {
      name: isCowl ? `MedusaBellPetal_${i}` : `MedusaCoreTorso_${i}`,
      isExteriorArmor: true,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : i === 2 || i === 6
            ? 'matrixTurbineRing'
            : u > 0.72 || isCowl
              ? 'armorWingFin'
              : 'armorPlatePauldron',
      matKey:
        i === 0
          ? 'matrixCoreCyan'
          : ringStep % 4 === 0
            ? 'abyssalIridescentChitin'
            : 'biolumGelatinousBell',
      baseScale: i === 0 ? [0.64, 0.64, 0.64] : [0.54, 0.36, 0.58],
      truckPos: [bx, by, bz],
      truckRot: [Math.cos(theta) * u * 0.72, side * (theta - Math.PI * 0.5) * 0.35, side * -u * 0.72],
      mechaPos: [mx, my, mz],
      mechaRot: isCowl ? [-0.22, side * -0.38, side * (0.48 - cowlU * 0.85)] : [0, side * 0.18, 0],
      window: [0.16, 0.82],
      hingeArc: [side * 0.34, 0.28, -0.22],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 6 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: sectorStep, segU: u, pivot: [0, 3.45, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 中心发光生殖腺与四条褶边口腕 -> 双持流光水母光鞭战臂
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const armPair = idx % 2; // 0 = inner frilled oral arm, 1 = outer stinging whip arm
    const segStep = Math.floor(idx / 2); // 0..104
    const segU = segStep / 104;

    // Beast: 4 lush frilled bioluminescent oral arms hanging from center beneath bell (`y = 3.15 -> 0.58m`)
    const spiral = segU * Math.PI * 2.8 + armPair * 1.5;
    const bx = side * (0.20 + armPair * 0.22 + Math.sin(spiral) * (0.14 + segU * 0.24));
    const by = Math.max(0.45, 3.15 - segU * 2.58);
    const bz = (armPair === 0 ? 0.18 : -0.18) + Math.cos(spiral) * (0.14 + segU * 0.26);

    // Mecha: Flowing translucent sleeve-arms + twin long bioluminescent plasma lash whips!
    const isBladeAnchor = i === 1;
    const isCannonAnchor = i === 0;
    const mx = side * (0.78 + segU * 1.52 + Math.sin(segU * 4.5 + armPair) * 0.20);
    const my = 4.22 - segU * 1.38 + (armPair === 0 ? 0.18 : -0.20);
    const mz = 0.12 + segU * 1.48;

    return {
      name: `MedusaOralWhipArm_${side < 0 ? 'L' : 'R'}_${armPair}_${segStep}`,
      isExteriorArmor: segStep % 2 === 0,
      geoKind: isBladeAnchor
        ? 'energonBlade'
        : isCannonAnchor
          ? 'ionCannonBarrel'
          : segStep % 4 === 0
            ? 'armorWingFin'
            : 'armorPlateTapered',
      matKey: isBladeAnchor
        ? 'opticCyan'
        : isCannonAnchor
          ? 'heatBluedTitanium'
          : segStep % 3 === 0
            ? 'biolumGelatinousBell'
            : 'abyssalIridescentChitin',
      baseScale:
        isBladeAnchor || isCannonAnchor
          ? [0.88, 1.08, 0.88]
          : [0.44 * (1.12 - segU * 0.48), 0.42, 0.52 * (1.12 - segU * 0.45)],
      truckPos: [bx, by, bz],
      truckRot: [0.22 * segU, side * 0.25, side * Math.sin(spiral) * 0.32],
      mechaPos: [mx, my, mz],
      mechaRot: [0.38, side * 0.30, side * -0.40],
      window: [0.22, 0.88],
      hingeArc: [side * 0.36, 0.20, 0.28],
      spinRole: isBladeAnchor ? 'sword_blade' : isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: {
        gait,
        role: 'tail',
        side,
        limbIndex: armPair,
        limbsPerSide: 4,
        segU,
        pivot: [side * 0.24, 3.12, 0],
      },
      limbBinding: segU < 0.46 ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 伞缘褶皱光翼裙边 -> 双肩半透明莲瓣光翼肩甲
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const petalIdx = idx % 4;
    const segU = Math.floor(idx / 4) / 59;
    const rimAng = segU * Math.PI;

    // Beast: Scalloped pulsing lappets & radial canal ribs around the outer bell rim (`r ~ 1.62m`, `y ~ 2.65m`)
    const bx = side * (0.28 + Math.sin(rimAng) * (1.34 + petalIdx * 0.08));
    const by = 2.86 - petalIdx * 0.14 + Math.sin(rimAng * 4.0) * 0.10;
    const bz = Math.cos(rimAng) * (1.42 + petalIdx * 0.06);

    // Mecha: Sweeping lotus-petal jellyfish shoulder mantle & floating hydro-wings!
    const mx = side * (0.76 + segU * 1.15);
    const my = 4.46 + Math.sin(segU * Math.PI * 0.85) * 0.66 - petalIdx * 0.15;
    const mz = -0.14 - segU * 0.56;

    return {
      name: `MedusaBellRimPetal_${side < 0 ? 'L' : 'R'}_${i}`,
      isExteriorArmor: true,
      geoKind: petalIdx === 0 ? 'armorWingFin' : idx % 3 === 0 ? 'armorPlatePauldron' : 'armorPlateTapered',
      matKey:
        petalIdx === 3 && idx % 6 === 0
          ? 'opticCyan'
          : idx % 2 === 0
            ? 'biolumGelatinousBell'
            : 'abyssalIridescentChitin',
      baseScale: [0.50, 0.36, 0.56],
      truckPos: [bx, by, bz],
      truckRot: [0.18, side * (rimAng - 1.57) * 0.45, side * -0.45],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.20, side * -0.28, side * 0.48],
      window: [0.18, 0.86],
      hingeArc: [side * 0.32, 0.32, -0.22],
      beastAnim: { gait, role: 'body', side, limbIndex: petalIdx, segU: 0.85, pivot: [0, 3.45, 0] },
      limbBinding: side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 伞底神经光环与深渊浮光节点 -> 背后悬浮双层神经光轮 (Zero wheels!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const ringAng = u * Math.PI;
    const isHalo = idx < 108;

    // Beast: Internal bioluminescent radial nerve ring & floating gonad lantern rings under the bell dome
    const bx = side * Math.max(0.08, Math.sin(ringAng) * (0.65 + (idx % 3) * 0.24));
    const by = 3.12 + Math.cos((idx % 6) * 1.0) * 0.22;
    const bz = Math.cos(ringAng) * (0.65 + (idx % 3) * 0.24);

    // Mecha: Ethereal floating dual-ring bioluminescent jellyfish halo behind head/shoulders + waist girdle
    const haloU = isHalo ? idx / 107 : (idx - 108) / 71;
    const hAng = haloU * Math.PI;
    const mx = isHalo
      ? side * Math.sin(hAng) * (1.28 + (idx % 2) * 0.34)
      : side * (0.34 + (idx % 4) * 0.08);
    const my = isHalo ? 4.82 + Math.cos(hAng) * 1.04 : 3.04 + ((idx % 4) - 1.5) * 0.10;
    const mz = isHalo ? -0.62 - (idx % 2) * 0.16 : -0.08 + Math.cos(ringAng) * 0.28;

    return {
      name: isHalo ? `MedusaBioHaloRing_${i}` : `MedusaWaistGirdle_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isHalo ? 'matrixTurbineRing' : 'ocularIrisRing',
      matKey: idx % 5 === 0 ? 'opticCyan' : idx % 2 === 0 ? 'biolumGelatinousBell' : 'heatBluedTitanium',
      baseScale: [0.40, 0.40, 0.40],
      truckPos: [bx, by, bz],
      truckRot: [0, side * ringAng * 0.3, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0, side * 0.2, isHalo ? side * hAng : 0],
      window: [0.26, 0.92],
      hingeArc: [side * 0.26, 0.24, -0.22],
      beastAnim: { gait, role: 'body', side, limbIndex: 1, segU: 0.45, pivot: [0, 3.45, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 八条长垂水母刺丝触手 -> 无腿悬浮水母裙摆触丝柱 (Zero human shoes!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const strandIdx = idx % 4; // 4 strands per side = 8 long trailing bell-margin tentacles!
    const segStep = Math.floor(idx / 4); // 0..72
    const segU = segStep / 72;

    // Beast: 8 trailing gossamer stinging filaments hanging from bell rim (`y = 2.72 -> 0.34m`)
    const strandAng = ((strandIdx + 0.5) / 4) * Math.PI;
    const rimR = 1.38;
    const sway = Math.sin(segU * Math.PI * 2.2 + strandIdx) * 0.26 * segU;
    const bx = side * (Math.sin(strandAng) * rimR * (1.0 - segU * 0.24)) + sway * side;
    const by = Math.max(0.32, 2.72 - segU * 2.38);
    const bz = Math.cos(strandAng) * rimR * (1.0 - segU * 0.22) - segU * 0.65;

    // Mecha: Flowing zero-leg floating bioluminescent jellyfish gown/tentacle skirt (`y = 3.04 -> 0.44m`)!
    const skirtR = 0.38 + segU * (strandIdx < 2 ? 0.92 : 0.66);
    const skirtPhi = ((strandIdx + 0.4) / 4) * Math.PI;
    const mx = side * Math.max(0.10, Math.sin(skirtPhi) * skirtR) + Math.sin(segU * 4.2 + strandIdx) * 0.14 * side;
    const my = Math.max(0.42, 3.04 - segU * 2.58);
    const mz = Math.cos(skirtPhi) * skirtR * 0.78 + Math.cos(segU * 4.2 + strandIdx) * 0.16 * segU;

    return {
      name: `MedusaStingerTentacle_${side < 0 ? 'L' : 'R'}_${strandIdx}_${segStep}`,
      isExteriorArmor: segStep % 2 === 0,
      geoKind: segStep % 5 === 0 ? 'ocularIrisRing' : segStep % 3 === 0 ? 'armorWingFin' : 'armorPlateShin',
      matKey:
        segStep % 8 === 0
          ? 'opticCyan'
          : segStep % 2 === 0
            ? 'biolumGelatinousBell'
            : 'abyssalIridescentChitin',
      baseScale: [0.42 * (1.14 - segU * 0.46), 0.44, 0.46 * (1.12 - segU * 0.44)],
      truckPos: [bx, by, bz],
      truckRot: [0.24 * segU, side * strandAng * 0.25, side * -0.18],
      mechaPos: [mx, my, mz],
      mechaRot: [0.28 * segU, side * 0.24, side * (0.22 - segU * 0.42)],
      window: [0.14, 0.84],
      hingeArc: [side * 0.24, -0.22, 0.16],
      beastAnim: {
        gait,
        role: 'tail',
        side,
        limbIndex: strandIdx,
        limbsPerSide: 4,
        segU,
        pivot: [side * Math.sin(strandAng) * rimR, 2.72, Math.cos(strandAng) * rimR],
      },
      limbBinding: segU < 0.5 ? (side < 0 ? 'leg_l' : 'leg_r') : side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 透明神谕面纱战盔·水母冠冕
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const u = idx / 139;
    const isCrest = idx < 48;

    if (i === 0) {
      return {
        name: 'MedusaOracleHelm_0',
        isExteriorArmor: true,
        geoKind: 'helmetDome',
        matKey: 'abyssalIridescentChitin',
        baseScale: [1.04, 1.06, 1.04],
        truckPos: [0, 3.36, 0.48],
        truckRot: [0, 0, 0],
        mechaPos: [0, 5.16, 0.14],
        mechaRot: [0.04, 0, 0],
        window: [0.76, 0.98],
        hingeArc: [0, 0.26, 0.14],
        beastAnim: { gait, role: 'head', side: 0, limbIndex: 0, segU: 0.1, pivot: [0, 3.45, 0] },
        limbBinding: 'head',
      };
    }

    const bx = side * (0.14 + (idx % 5) * 0.11);
    const by = 3.24 + ((idx % 4) - 1.5) * 0.14;
    const bz = 0.44 - u * 0.56;

    const mx = isCrest ? side * (0.10 + (idx / 48) * 0.48) : side * (0.10 + (idx % 4) * 0.06);
    const my = isCrest ? 5.34 + (idx / 48) * 0.62 : 5.04 + ((idx % 5) - 2) * 0.08;
    const mz = isCrest ? 0.10 - (idx / 48) * 0.34 : 0.16 + ((idx % 3) - 1) * 0.08;

    return {
      name: `MedusaOracleHelm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isCrest ? 'cybertronianEarFin' : idx % 3 === 0 ? 'armorWingFin' : 'armorPlateTapered',
      matKey: isCrest && idx > 34 ? 'opticCyan' : idx % 2 === 0 ? 'biolumGelatinousBell' : 'abyssalIridescentChitin',
      baseScale: [0.42, 0.46, 0.42],
      truckPos: [bx, by, bz],
      truckRot: [0.08, side * 0.22, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isCrest ? [-0.32, side * 0.22, side * -0.38] : [0, side * -0.14, 0],
      window: [0.74, 0.98],
      hingeArc: [side * 0.16, 0.22, 0.12],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u * 0.25, pivot: [0, 3.45, 0] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 2. 🐚 螺旋鹦鹉螺 · Nautilus-Prime (`m_nautilus`)
//    Logarithmic Chambered Nacre Spiral Shell ⟷ Twin-Spiral-Shell Hydro-Centurion
// ============================================================================
function buildNautilus2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'nautilus_jet';

  // Mathematical logarithmic spiral helper: r(theta) = 0.18 * exp(0.195 * theta)
  const evalNautilusSpiral = (u: number) => {
    const theta = u * Math.PI * 4.35; // >2 full spiral turns!
    const r = 0.18 * Math.exp(0.182 * theta); // 0.18m -> ~2.18m outer whorl
    const tubeR = 0.10 + r * 0.46; // cross-sectional chamber radius grows proportionally
    // Sagittal YZ spiral plane centered at (y = 1.92, z = -0.25)
    const cy = 1.92 + Math.sin(theta) * r * 0.72;
    const cz = -0.28 + Math.cos(theta) * r * 0.76;
    return { theta, r, tubeR, cy, cz };
  };

  // GROUP 1 (`windshield_matrix`, 360): 鹦鹉螺对数螺旋外主壳 -> 百夫长双螺壳护肩胸甲与珍珠母胸盾
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179; // 0 = umbilicus center -> 1 = outer living chamber aperture
    const sp = evalNautilusSpiral(u);
    const crossAng = ((idx % 10) / 9) * Math.PI; // 0 (dorsal crest) -> PI (inner suture)
    const halfWidth = sp.tubeR * 0.74;

    const bx = side * Math.max(0.06, Math.sin(crossAng) * halfWidth);
    const by = Math.max(0.32, sp.cy + Math.cos(crossAng) * sp.tubeR * 0.56);
    const bz = sp.cz + Math.cos(crossAng) * sp.tubeR * 0.34;

    // Mecha: Sculpted V-tapered Centurion pearl-nacre breastplate + brass Fibonacci ribs (`y = 3.06..4.84m`)
    const phi = ((idx % 9) / 8) * Math.PI;
    const taper = 0.68 + u * 0.46;
    const rChest = (0.28 + Math.sin(u * Math.PI) * 0.42) * taper;
    const mx = side * Math.max(0.08, Math.sin(phi) * rChest);
    const my = 3.06 + u * 1.78;
    const mz = Math.cos(phi) * (rChest * 0.78);

    return {
      name: `NautilusSpiralWhorl_${i}`,
      isExteriorArmor: true,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : i === 2 || i === 6
            ? 'matrixTurbineRing'
            : idx % 5 === 0
              ? 'armorPlatePauldron'
              : 'armorPlateTapered',
      matKey:
        i === 0
          ? 'matrixCoreCyan'
          : idx % 5 === 0
            ? 'hydraulicBrass'
            : 'nautilusNacrePearl',
      baseScale: i === 0 ? [0.56, 0.56, 0.56] : [0.36 + u * 0.10, 0.34 + u * 0.08, 0.40 + u * 0.08],
      truckPos: [bx, by, bz],
      truckRot: [sp.theta * 0.35, side * 0.16, side * (crossAng - 1.57) * 0.35],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.06, side * (phi * 0.45 - 0.5), 0],
      window: [0.16, 0.80],
      hingeArc: [side * 0.34, 0.22, 0.18],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 6 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.92, -0.28] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 壳口90条触丝冠与肉质漏斗 -> 右手螺旋钻枪 + 左手压载水流炮
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const cirriIdx = idx % 6; // 6 bundled cirri clusters per side = 12 visible sweeping feelers!
    const segStep = Math.floor(idx / 6); // 0..34
    const segU = segStep / 34;

    // Beast: Dense crown of forward-reaching sensory cirri tentacles fanning out of the shell aperture (`z = +1.05..+3.15m`)
    const fanAng = ((cirriIdx / 5) - 0.5) * 1.15;
    const ySpread = ((cirriIdx % 3) - 1) * 0.32;
    const bx = side * (0.24 + Math.abs(fanAng) * 0.55 + segU * (0.45 + Math.sin(segU * 4.5 + cirriIdx) * 0.18));
    const by = Math.max(0.42, 1.38 + ySpread * (0.5 + segU * 0.8) - segU * 0.24);
    const bz = 1.08 + segU * 2.08;

    // Mecha: Heavy hydro-centurion forearms + right Nautilus Spiral Drill-Lance & left Hydro-Ballast Cannon!
    const isWeaponPart = segStep >= 18;
    const wU = isWeaponPart ? (segStep - 18) / 16 : segStep / 17;
    const isBladeAnchor = side === 1 && idx === 162;
    const isCannonAnchor = side === -1 && idx === 162;

    const mx = side * (0.94 + (isWeaponPart ? 0.22 : wU * 0.30));
    const my = isWeaponPart ? 3.52 - wU * 0.38 : 4.22 - wU * 0.74;
    const mz = isWeaponPart ? 0.35 + wU * 1.92 : 0.10 + wU * 0.42;

    return {
      name: isWeaponPart
        ? `NautilusSpiralWeapon_${side < 0 ? 'L' : 'R'}_${idx}`
        : `NautilusCirriArm_${side < 0 ? 'L' : 'R'}_${cirriIdx}_${segStep}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isBladeAnchor
        ? 'energonBlade'
        : isCannonAnchor
          ? 'ionCannonBarrel'
          : isWeaponPart
            ? 'pointedKneeSpire'
            : 'hydraulicInnerRod',
      matKey: isBladeAnchor
        ? 'opticCyan'
        : isCannonAnchor
          ? 'hydraulicBrass'
          : idx % 3 === 0
            ? 'hydraulicBrass'
            : 'abyssalIridescentChitin',
      baseScale: isBladeAnchor || isCannonAnchor ? [0.64, 0.88, 0.64] : [0.36, 0.38, 0.54],
      truckPos: isBladeAnchor || isCannonAnchor ? [side * 0.26, 1.52, 1.28] : [bx, by, bz],
      truckRot:
        isBladeAnchor || isCannonAnchor
          ? [Math.PI * 0.5, side * 0.08, 0]
          : [0.18 * segU, side * (0.28 + fanAng * 0.4), 0],
      mechaPos: [mx, my, mz],
      mechaRot: isWeaponPart ? [Math.PI * 0.44, side * 0.08, 0] : [0.24, side * 0.18, side * -0.18],
      window: [0.22, 0.88],
      hingeArc: [side * 0.26, 0.18, 0.26],
      spinRole: isBladeAnchor ? 'sword_blade' : isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: {
        gait,
        role: 'tail',
        side,
        limbIndex: cirriIdx,
        limbsPerSide: 6,
        segU,
        pivot: [side * 0.28, 1.38, 1.05],
      },
      limbBinding: !isWeaponPart ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 对称双侧鹦鹉螺气室盾壳 -> 双肩巨型金色鹦鹉螺涡轮盾甲!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const sp = evalNautilusSpiral(0.18 + u * 0.82);

    // Beast: Thick armored outer lateral shell flanks & golden chamber septa ribs!
    const bx = side * (sp.tubeR * 0.78 + (idx % 3) * 0.06);
    const by = Math.max(0.38, sp.cy);
    const bz = sp.cz;

    // Mecha: Twin iconic spiral-nautilus shoulder shields mounted on left & right shoulders (`x = ±1.32m`, `y = 4.65m`)!
    const shTheta = u * Math.PI * 3.6;
    const shR = 0.14 + Math.exp(0.175 * shTheta) * 0.14;
    const mx = side * (1.18 + (idx % 3) * 0.10 + Math.cos(shTheta) * 0.12);
    const my = 4.58 + Math.sin(shTheta) * shR * 0.82;
    const mz = -0.14 + Math.cos(shTheta) * shR * 0.86;

    return {
      name: `NautilusShoulderShellShield_${side < 0 ? 'L' : 'R'}_${i}`,
      isExteriorArmor: true,
      geoKind: idx % 5 === 0 ? 'planetaryGear' : idx % 2 === 0 ? 'armorPlatePauldron' : 'armorPlateTapered',
      matKey: idx % 4 === 0 ? 'hydraulicBrass' : 'nautilusNacrePearl',
      baseScale: [0.46 + u * 0.18, 0.46 + u * 0.18, 0.48 + u * 0.16],
      truckPos: [bx, by, bz],
      truckRot: [sp.theta * 0.32, side * 0.18, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [shTheta * 0.35, side * -0.22, side * 0.24],
      window: [0.20, 0.86],
      hingeArc: [side * 0.56, 0.30, -0.18],
      beastAnim: { gait, role: 'body', side, limbIndex: 1, segU: u, pivot: [0, 1.92, -0.28] },
      limbBinding: side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 气室隔壁浮力泵与高压喷水漏斗 -> 背后双涡轮浮力推进器 (Zero wheels!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const ringAng = (idx % 12) * ((Math.PI * 2) / 12);

    // Beast: Internal gas-chamber buoyancy siphuncle tube & ventral hyponome jet funnel
    const bx = side * (0.14 + Math.cos(ringAng) * 0.24);
    const by = 1.24 + Math.sin(ringAng) * 0.22 + u * 0.85;
    const bz = -0.35 + u * 1.45;

    // Mecha: Twin dorsal brass-and-cyan hydro-ballast turbine packs + waist belt
    const isPack = idx < 116;
    const mx = isPack ? side * (0.56 + Math.cos(ringAng) * 0.22) : side * (0.36 + (idx % 4) * 0.08);
    const my = isPack ? 3.85 + (idx / 116) * 1.15 : 2.98 + ((idx % 3) - 1) * 0.10;
    const mz = isPack ? -0.58 + Math.sin(ringAng) * 0.20 : 0.02 + Math.cos(ringAng) * 0.26;

    return {
      name: isPack ? `NautilusBallastTurbine_${i}` : `NautilusHydroWaist_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx % 4 === 0 ? 'matrixTurbineRing' : 'hydraulicOuterBarrel',
      matKey: idx % 6 === 0 ? 'opticCyan' : idx % 2 === 0 ? 'hydraulicBrass' : 'darkGunmetal',
      baseScale: [0.42, 0.44, 0.46],
      truckPos: [bx, by, bz],
      truckRot: [0.15, 0, ringAng * 0.2],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.22, side * 0.12, 0],
      window: [0.24, 0.90],
      hingeArc: [side * 0.28, 0.18, -0.26],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.92, -0.28] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 气室承压底座 -> 百夫长重装水动涡轮护胫腿
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;
    const isShin = idx >= 145;
    const sp = evalNautilusSpiral(0.35 + u * 0.65);

    // Beast: Lower ventral chambered keel & weighted ballast shell base
    const bx = side * (0.24 + (idx % 4) * 0.12);
    const by = Math.max(0.34, sp.cy - sp.tubeR * 0.42);
    const bz = sp.cz + 0.12;

    // Mecha: Wide 4-Strut Armored Nautilus Hover-Bastion Pedestal (flared brass skirt + 4 splayed hydro-anchor legs, ZERO vertical pipes!)
    const isSkirtRing = idx < 84;
    const strutPair = idx % 2; // 0 = front-diagonal bastion strut, 1 = rear-diagonal stabilizer strut
    const strutU = isSkirtRing ? idx / 83 : (idx - 84) / 205;
    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    if (isSkirtRing) {
      const skirtAng = ((idx % 14) / 13) * Math.PI;
      const skirtR = 0.58 + strutU * 0.66;
      mx = side * Math.max(0.10, Math.sin(skirtAng) * skirtR);
      my = 2.98 - strutU * 0.72;
      mz = Math.cos(skirtAng) * (skirtR * 0.88);
      mRot = [0.24, side * (skirtAng * 0.45 - 0.35), side * -0.28];
    } else {
      // 4 wide-splayed articulated brass-and-nacre fortress anchor struts arching outward to |x| = 1.54m!
      const kneeArch = Math.sin(strutU * Math.PI) * 0.48;
      const zSign = strutPair === 0 ? 1 : -1;
      const ringA = ((idx % 5) / 5) * Math.PI * 2;
      const tubeR = 0.14 * (1.15 - strutU * 0.45);
      mx = side * (0.58 + strutU * 0.96 + kneeArch * 0.34) + Math.cos(ringA) * tubeR;
      my = Math.max(0.20, 2.52 - Math.pow(strutU, 1.15) * 2.30 + kneeArch * 0.38);
      mz = zSign * (0.28 + strutU * 0.86) + Math.sin(ringA) * tubeR;
      mRot = [zSign * (strutU < 0.48 ? -0.35 : 0.42), side * zSign * 0.42, side * (strutU < 0.48 ? -0.52 : 0.34)];
    }

    return {
      name: isSkirtRing
        ? `NautilusBastionSkirt_${side < 0 ? 'L' : 'R'}_${i}`
        : `NautilusAnchorStrut_${side < 0 ? 'L' : 'R'}_${strutPair}_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind:
        isSkirtRing
          ? 'armorPlatePauldron'
          : strutU > 0.84
            ? 'clawToeSegment'
            : strutU > 0.40 && strutU < 0.56
              ? 'planetaryGear'
              : 'armorPlateShin',
      matKey:
        idx % 4 === 0
          ? 'hydraulicBrass'
          : isSkirtRing || idx % 2 === 0
            ? 'nautilusNacrePearl'
            : 'abyssalIridescentChitin',
      baseScale: isSkirtRing ? [0.36, 0.34, 0.40] : [0.34, 0.36, 0.38],
      truckPos: [bx, by, bz],
      truckRot: [0.22, side * 0.15, 0],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.14, 0.84],
      hingeArc: [side * 0.24, -0.18, 0.16],
      beastAnim: { gait, role: 'body', side, limbIndex: 2, segU: u, pivot: [0, 1.92, -0.28] },
      limbBinding: isSkirtRing
        ? 'torso'
        : isShin
          ? side < 0
            ? 'shin_l'
            : 'shin_r'
          : side < 0
            ? 'leg_l'
            : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 鹦鹉螺壳盖兜帽 -> 罗马百夫长螺羽冠战盔
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isPlume = idx < 46;

    if (i === 0) {
      return {
        name: 'NautilusCenturionHelm_0',
        isExteriorArmor: true,
        geoKind: 'helmetDome',
        matKey: 'nautilusNacrePearl',
        baseScale: [1.08, 1.06, 1.08],
        truckPos: [0, 1.92, 1.12],
        truckRot: [0, 0, 0],
        mechaPos: [0, 5.14, 0.16],
        mechaRot: [0.04, 0, 0],
        window: [0.76, 0.98],
        hingeArc: [0, 0.24, 0.14],
        beastAnim: { gait, role: 'head', side: 0, limbIndex: 0, segU: 0, pivot: [0, 1.92, -0.28] },
        limbBinding: 'head',
      };
    }

    const bx = side * (0.20 + (idx % 4) * 0.10);
    const by = 1.98 + ((idx % 4) - 1.5) * 0.12;
    const bz = 1.04 - (idx / 139) * 0.42;

    const mx = isPlume ? side * 0.05 : side * (0.12 + (idx % 4) * 0.06);
    const my = isPlume ? 5.42 + Math.sin((idx / 46) * Math.PI) * 0.46 : 5.04 + ((idx % 4) - 1.5) * 0.08;
    const mz = isPlume ? 0.34 - (idx / 46) * 0.72 : 0.18 + ((idx % 3) - 1) * 0.08;

    return {
      name: `NautilusCenturionHelm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isPlume ? 'helmetCrest' : 'armorPlateTapered',
      matKey: isPlume ? 'hydraulicBrass' : idx % 3 === 0 ? 'abyssalIridescentChitin' : 'nautilusNacrePearl',
      baseScale: [0.44, 0.48, 0.44],
      truckPos: [bx, by, bz],
      truckRot: [0.12, side * 0.18, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isPlume ? [-0.25 + (idx / 46) * 0.55, 0, 0] : [0, 0, 0],
      window: [0.74, 0.98],
      hingeArc: [side * 0.14, 0.22, 0.12],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.1, pivot: [0, 1.92, -0.28] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 3. 🐋 深海虎鲸 · Leviathan-Orca (`m_orca`)
//    High-Contrast Obsidian & Ivory Killer Whale ⟷ Dual-Fin Hydro-Blade Commander
// ============================================================================
function buildOrca2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'orca_breach';

  // GROUP 1 (`windshield_matrix`, 360): 黑白分明流线鲸躯·白眉眼斑 -> 虎鲸破浪统帅胸甲
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179; // 0 = blunt rounded melon nose (+2.85) -> 1 = muscular tail peduncle (-2.25)
    const ringStep = idx % 12;
    const ang = (ringStep / 11) * Math.PI; // 0 = dorsal obsidian top -> PI = ivory white ventral belly!

    // Beast: Sleek hydrodynamic orca fuselage (`length = 5.1m`, plus flukes = 6.8m)
    const rBody = Math.sin(Math.pow(u, 0.62) * Math.PI) * 0.98 + 0.14;
    const bx = side * Math.sin(ang) * rBody * 0.88;
    const by = 1.88 + Math.cos(ang) * rBody * 0.84;
    const bz = 2.82 - u * 5.05;

    // Iconic Orca tuxedo markings: white belly (ang > 2.05), white eye-patch (u in 0.14..0.28, upper flank), white saddle patch!
    const isEyePatch = u > 0.12 && u < 0.28 && ringStep >= 3 && ringStep <= 5;
    const isBellyWhite = ringStep >= 8 || (u > 0.56 && u < 0.72 && ringStep >= 6);
    const isSaddlePatch = u > 0.46 && u < 0.58 && ringStep <= 3;

    // Mecha: Athletic V-tapered obsidian-and-ivory hydro-commander chest (`y = 3.04..4.88m`, sharp hydrodynamic waist!)
    const phi = ((idx % 9) / 8) * Math.PI;
    const vTaper = 0.62 + (1 - u) * 0.56;
    const rChest = (0.28 + Math.sin(u * Math.PI) * 0.44) * vTaper;
    const mx = side * Math.max(0.08, Math.sin(phi) * rChest);
    const my = 3.04 + (1 - u) * 1.84;
    const mz = Math.cos(phi) * (rChest * 0.78) + (1 - u) * 0.10;

    return {
      name: `OrcaTuxedoHull_${i}`,
      isExteriorArmor: true,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : i === 2 || i === 6
            ? 'matrixTurbineRing'
            : idx % 3 === 0
              ? 'armorPlatePauldron'
              : 'armorPlateTapered',
      matKey:
        i === 0
          ? 'matrixCoreCyan'
          : isEyePatch || isBellyWhite
            ? 'ivoryWhiteClearcoat'
            : isSaddlePatch
              ? 'silverClearcoat'
              : 'orcaHydroCarbon',
      baseScale: i === 0 ? [0.56, 0.56, 0.56] : [0.38, 0.34, 0.44],
      truckPos: [bx, by, bz],
      truckRot: [0, side * 0.12, side * (ang - 1.57) * 0.25],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.08, side * (phi * 0.45 - 0.5), 0],
      window: [0.16, 0.80],
      hingeArc: [side * 0.24, 0.24, 0.18],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 6 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.88, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 1.55米标志性镰刀背鳍 -> 右手持巨型虎鲸破浪镰刃 + 左腕水动炮
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const isDorsalFin = idx < 130;

    let bx: number;
    let by: number;
    let bz: number;
    let segU: number;

    if (isDorsalFin) {
      // Iconic towering 1.55m male killer-whale dorsal fin (`y = 2.66..4.22m`, swept back sharply!)
      segU = idx / 129;
      const chord = (1.0 - segU * 0.78) * 1.15;
      const chordOff = (((idx % 5) / 4) - 0.5) * chord;
      bx = side * (0.04 + (1.0 - segU) * 0.10);
      by = 2.66 + segU * 1.58;
      bz = 0.25 - segU * 0.68 + chordOff;
    } else {
      // Sleek lower jaw & hydro-intake chin plates
      segU = (idx - 130) / 79;
      bx = side * (0.14 + Math.sin(segU * Math.PI) * 0.44);
      by = 1.46 - Math.sin(segU * Math.PI) * 0.18;
      bz = 2.75 - segU * 1.45;
    }

    // Mecha: Sweeping commander battle arms — Right forearm locks the towering Dorsal Scythe Hydro-Blade, Left mounts Hydro-Rail Cannon!
    const isBladeAnchor = side === 1 && idx === 64;
    const isCannonAnchor = side === -1 && idx === 64;
    const mx = side * (0.86 + (isDorsalFin ? 0.34 : segU * 0.38));
    const my = isDorsalFin ? 3.55 - segU * 0.42 : 4.30 - segU * 0.78;
    const mz = isDorsalFin ? 0.28 + segU * 2.18 : 0.12 + segU * 0.48;

    return {
      name: isDorsalFin ? `OrcaScytheDorsalFin_${side < 0 ? 'L' : 'R'}_${idx}` : `OrcaLowerJawPlate_${i}`,
      isExteriorArmor: true,
      geoKind: isBladeAnchor
        ? 'energonBlade'
        : isCannonAnchor
          ? 'ionCannonBarrel'
          : isDorsalFin
            ? 'armorWingFin'
            : 'armorPlateTapered',
      matKey: isBladeAnchor
        ? 'opticCyan'
        : isCannonAnchor
          ? 'brushedTitanium'
          : isDorsalFin
            ? segU > 0.76
              ? 'opticCyan'
              : 'orcaHydroCarbon'
            : 'ivoryWhiteClearcoat',
      baseScale: isBladeAnchor || isCannonAnchor ? [0.68, 0.96, 0.68] : [0.44, 0.56, 0.60],
      truckPos: [bx, by, bz],
      truckRot: isDorsalFin ? [-0.32, 0, 0] : [0.08, side * 0.18, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isDorsalFin ? [Math.PI * 0.42, side * 0.08, side * -0.10] : [0.22, side * 0.16, side * -0.16],
      window: [0.22, 0.88],
      hingeArc: [side * 0.32, 0.34, 0.24],
      spinRole: isBladeAnchor ? 'sword_blade' : isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: {
        gait,
        role: isDorsalFin ? 'body' : 'jaw',
        side,
        limbIndex: 0,
        segU,
        pivot: [0, 1.88, 0.1],
      },
      limbBinding: isDorsalFin ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 宽大桨状胸鳍 -> 双肩虎鲸水翼背翅与重装肩甲
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const spanStep = Math.floor(idx / 5); // 0..47
    const chordStep = idx % 5; // 0..4
    const segU = spanStep / 47;
    const chordV = chordStep / 4;

    // Beast: Broad rounded paddle-shaped orca pectoral flippers (`span ±2.35m`)
    const paddleWidth = Math.sin(Math.pow(segU, 0.72) * Math.PI) * 1.05 + 0.18;
    const bx = side * (0.72 + segU * 1.65);
    const by = 1.46 - segU * 0.38;
    const bz = 1.38 - segU * 0.65 - (chordV - 0.5) * paddleWidth;

    // Mecha: Sweeping angular black-and-white hydrofoil shoulder wings & commander pauldrons!
    const mx = side * (0.84 + segU * 1.68);
    const my = 4.44 + Math.sin(segU * Math.PI * 0.82) * 0.92 - chordV * 0.14;
    const mz = -0.32 - segU * 0.78;

    return {
      name: `OrcaPaddleFlipper_${side < 0 ? 'L' : 'R'}_${i}`,
      isExteriorArmor: true,
      geoKind: chordStep === 0 ? 'armorWingFin' : 'armorPlatePauldron',
      matKey: chordStep === 4 ? 'ivoryWhiteClearcoat' : segU > 0.85 ? 'opticCyan' : 'orcaHydroCarbon',
      baseScale: [0.54, 0.34, 0.62],
      truckPos: [bx, by, bz],
      truckRot: [0.12, side * -0.35, side * -0.26],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.22, side * -0.30, side * 0.44],
      window: [0.20, 0.86],
      hingeArc: [side * 0.36, 0.30, -0.24],
      beastAnim: { gait, role: 'flipper', side, limbIndex: 0, segU, pivot: [side * 0.72, 1.46, 1.25] },
      limbBinding: side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 强健尾柄与水平尾叶 -> 背后破浪水动推进尾翼 (Zero wheels!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const isFluke = idx >= 72;
    const flukeU = isFluke ? (idx - 72) / 107 : idx / 71;

    // Beast: Muscular tail stock (`z = -2.1..-3.3m`) fanning into 2.8m wide crescent horizontal tail flukes!
    const bx = isFluke ? side * (0.14 + flukeU * 1.42) : side * (0.34 * (1.0 - flukeU * 0.55));
    const by = 1.76 + (isFluke ? ((idx % 3) - 1) * 0.06 : Math.cos((idx % 6) * 1.0) * 0.32 * (1 - flukeU * 0.4));
    const bz = isFluke ? -3.12 - flukeU * 0.85 : -2.05 - flukeU * 1.15;

    // Mecha: Sweeping lower-back hydrofoil stabilizers & waist thruster skirts!
    const mx = isFluke ? side * (0.38 + flukeU * 1.26) : side * (0.38 + (idx % 4) * 0.09);
    const my = isFluke ? 3.12 - flukeU * 0.58 : 2.98 + ((idx % 4) - 1.5) * 0.12;
    const mz = isFluke ? -0.44 - flukeU * 0.76 : -0.14 + ((idx % 3) - 1) * 0.16;

    return {
      name: isFluke ? `OrcaTailFluke_${side < 0 ? 'L' : 'R'}_${idx}` : `OrcaTailStock_${i}`,
      isExteriorArmor: true,
      geoKind: isFluke ? 'armorWingFin' : 'armorPlateTapered',
      matKey: isFluke && idx % 3 === 0 ? 'ivoryWhiteClearcoat' : 'orcaHydroCarbon',
      baseScale: isFluke ? [0.56, 0.28, 0.62] : [0.48, 0.46, 0.56],
      truckPos: [bx, by, bz],
      truckRot: [0, side * (isFluke ? -0.45 : 0), 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.22, side * -0.35, side * -0.28],
      window: [0.22, 0.88],
      hingeArc: [side * 0.28, 0.22, -0.30],
      beastAnim: { gait, role: isFluke ? 'fluke' : 'tail', side, limbIndex: 0, segU: isFluke ? 0.5 + flukeU * 0.5 : flukeU * 0.5, pivot: [0, 1.76, -2.0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 象牙白腹鳍龙骨 -> 虎鲸破浪浮空推进战腿
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;
    const isShin = idx >= 145;

    // Beast: Streamlined ivory ventral keel & internal muscular rib framework
    const bx = side * (0.20 + (idx % 4) * 0.13);
    const by = 1.24 + Math.sin(u * Math.PI) * 0.34;
    const bz = 1.85 - u * 3.85;

    // Mecha: Asymmetric Breaching Apex-Orca Hydro-Skimmer Stance!
    // Right leg lunges boldly forward with wide hydro-ski blade (`z = +0.18..+0.88m`);
    // Left leg sweeps dynamically aft & banked (`z = -0.14..-0.92m`) with flared calf hydrofoil fin!
    const ringAng = ((idx % 6) / 6) * Math.PI * 2;
    const tubeR = 0.16 * (1.12 - u * 0.32);
    const isFootFin = u > 0.84;
    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    if (side > 0) {
      // Forward breaching lunge leg (right)
      const kneeForward = Math.sin(u * Math.PI) * 0.44;
      mx = 0.50 + u * 0.28 + Math.cos(ringAng) * tubeR;
      my = Math.max(0.24, 3.04 - u * 2.74);
      mz = 0.12 + kneeForward + (isFootFin ? (u - 0.84) * 2.6 : u * 0.46) + Math.sin(ringAng) * tubeR;
      mRot = [u < 0.48 ? -0.34 : 0.28, 0.14, 0.10];
    } else {
      // Swept-back hydro-skimmer trailing leg (left)
      const bankLift = Math.pow(u, 1.2) * 0.42;
      mx = -0.52 - u * 0.36 + Math.cos(ringAng) * tubeR;
      my = Math.max(0.56, 3.04 - u * 2.34 + bankLift * 0.32);
      mz = -0.12 - u * 0.86 + Math.sin(u * Math.PI) * 0.26 + Math.sin(ringAng) * tubeR;
      mRot = [u < 0.48 ? 0.38 : 0.62, -0.22, -0.18];
    }

    return {
      name: `OrcaHydroLeg_${side < 0 ? 'L' : 'R'}_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isFootFin ? 'armorWingFin' : isShin ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: isFootFin ? 'opticCyan' : isShin && idx % 3 === 0 ? 'ivoryWhiteClearcoat' : idx % 5 === 0 ? 'brushedTitanium' : 'orcaHydroCarbon',
      baseScale: isFootFin ? [0.46, 0.26, 0.56] : [0.36, 0.38, 0.42],
      truckPos: [bx, by, bz],
      truckRot: [0, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.14, 0.84],
      hingeArc: [side * 0.24, -0.18, 0.18],
      beastAnim: { gait, role: 'body', side, limbIndex: 1, segU: u, pivot: [0, 1.88, 0] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 虎鲸破浪战盔·冰蓝双翼冠
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isFinCrown = idx < 42;

    if (i === 0) {
      return {
        name: 'OrcaLeviathanHelm_0',
        isExteriorArmor: true,
        geoKind: 'helmetDome',
        matKey: 'orcaHydroCarbon',
        baseScale: [1.08, 1.06, 1.12],
        truckPos: [0, 1.98, 2.38],
        truckRot: [0, 0, 0],
        mechaPos: [0, 5.18, 0.16],
        mechaRot: [0.05, 0, 0],
        window: [0.76, 0.98],
        hingeArc: [0, 0.24, 0.14],
        beastAnim: { gait, role: 'head', side: 0, limbIndex: 0, segU: 0, pivot: [0, 1.88, 1.2] },
        limbBinding: 'head',
      };
    }

    const bx = side * (0.24 + (idx % 4) * 0.10);
    const by = 1.96 + ((idx % 4) - 1.5) * 0.12;
    const bz = 2.48 - (idx / 139) * 0.72;

    const mx = isFinCrown ? side * (0.14 + (idx / 42) * 0.38) : side * (0.12 + (idx % 4) * 0.06);
    const my = isFinCrown ? 5.34 + (idx / 42) * 0.56 : 5.06 + ((idx % 4) - 1.5) * 0.08;
    const mz = isFinCrown ? 0.12 - (idx / 42) * 0.32 : 0.18 + ((idx % 3) - 1) * 0.08;

    return {
      name: `OrcaLeviathanHelm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isFinCrown ? 'cybertronianEarFin' : 'armorPlateTapered',
      matKey: isFinCrown && idx > 28 ? 'opticCyan' : idx % 3 === 0 ? 'ivoryWhiteClearcoat' : 'orcaHydroCarbon',
      baseScale: [0.44, 0.48, 0.44],
      truckPos: [bx, by, bz],
      truckRot: [0.08, side * 0.16, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isFinCrown ? [-0.34, side * 0.22, side * -0.34] : [0, 0, 0],
      window: [0.74, 0.98],
      hingeArc: [side * 0.14, 0.22, 0.12],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.08, pivot: [0, 1.88, 1.2] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 4. 🦑 深渊大王乌贼 · Kraken-Squid (`m_squid`)
//    7.4m Torpedo-Mantle Giant Squid ⟷ Twin-Harpoon Abyssal Kraken Lancer
// ============================================================================
function buildGiantSquid2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'squid_torpedo';

  // GROUP 1 (`windshield_matrix`, 360): 鱼雷流线大王乌贼胴体 -> 深渊枪骑流线重胸甲与喷流反应炉
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179; // 0 = collar opening (+0.45) -> 1 = pointed torpedo tail apex (-3.35)
    const ringStep = idx % 12;
    const ang = (ringStep / 11) * Math.PI;

    // Beast: Long torpedo-shaped muscular Architeuthis mantle (`length 3.8m`, tapers to needle tail!)
    const rMantle = Math.sin(Math.pow(1.0 - u, 0.72) * Math.PI * 0.85 + 0.15) * 0.76 + 0.08;
    const bx = side * Math.sin(ang) * rMantle;
    const by = 1.92 + Math.cos(ang) * rMantle * 0.88;
    const bz = 0.45 - u * 3.80;

    // Mecha: Sleek needle-tapered crimson-and-iridescent Kraken Lancer cuirass (`y = 3.06..4.88m`)
    const phi = ((idx % 9) / 8) * Math.PI;
    const vTaper = 0.64 + (1 - u) * 0.50;
    const rChest = (0.26 + Math.sin(u * Math.PI) * 0.36) * vTaper;
    const mx = side * Math.max(0.08, Math.sin(phi) * rChest);
    const my = 3.06 + (1 - u) * 1.82;
    const mz = Math.cos(phi) * (rChest * 0.76);

    return {
      name: `KrakenTorpedoMantle_${i}`,
      isExteriorArmor: true,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : i === 2 || i === 6
            ? 'matrixTurbineRing'
            : idx % 4 === 0
              ? 'armorPlatePauldron'
              : 'armorPlateTapered',
      matKey:
        i === 0
          ? 'matrixCoreCyan'
          : idx % 5 === 0
            ? 'crimsonClearcoat'
            : idx % 2 === 0
              ? 'abyssalIridescentChitin'
              : 'biolumGelatinousBell',
      baseScale: i === 0 ? [0.54, 0.54, 0.54] : [0.36, 0.34, 0.42],
      truckPos: [bx, by, bz],
      truckRot: [0, side * 0.12, side * (ang - 1.57) * 0.25],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.08, side * (phi * 0.44 - 0.48), 0],
      window: [0.16, 0.80],
      hingeArc: [side * 0.24, 0.22, 0.20],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 6 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.92, -0.8] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 两条3.6米超长捕食触腕锤 -> 双持深渊鱼叉长枪与穿甲离子炮!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const segU = idx / 209;
    const isClubTip = segU > 0.72;

    // Beast: Two ultra-long 3.6m feeding tentacles extending far forward (`z = +0.55 -> +4.15m`) with flared barbed club tips!
    const clubFlare = isClubTip ? Math.sin(((segU - 0.72) / 0.28) * Math.PI) * 0.34 : 0;
    const bx = side * (0.42 + Math.sin(segU * Math.PI * 1.4) * 0.32 + ((idx % 3) - 1) * clubFlare * 0.45);
    const by = 1.78 + Math.cos(segU * Math.PI * 1.8) * 0.22 + ((idx % 2) - 0.5) * clubFlare;
    const bz = 0.58 + segU * 3.55;

    // Mecha: Twin Kraken Harpoon-Lances locked to forearms (`z = +0.18..+2.85m`)!
    const isBladeAnchor = side === 1 && idx === 168;
    const isCannonAnchor = side === -1 && idx === 168;
    const isArmBase = segU < 0.36;
    const wU = isArmBase ? segU / 0.36 : (segU - 0.36) / 0.64;
    const mx = side * (0.86 + (isArmBase ? wU * 0.32 : 0.34));
    const my = isArmBase ? 4.30 - wU * 0.78 : 3.52 - wU * 0.36;
    const mz = isArmBase ? 0.12 + wU * 0.36 : 0.44 + wU * 2.38;

    return {
      name: isClubTip
        ? `KrakenHarpoonClub_${side < 0 ? 'L' : 'R'}_${idx}`
        : `KrakenFeedingTentacle_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: true,
      geoKind: isBladeAnchor
        ? 'energonBlade'
        : isCannonAnchor
          ? 'ionCannonBarrel'
          : isClubTip
            ? 'pointedKneeSpire'
            : idx % 4 === 0
              ? 'ocularIrisRing'
              : 'armorPlateTapered',
      matKey: isBladeAnchor
        ? 'opticCyan'
        : isCannonAnchor
          ? 'heatBluedTitanium'
          : isClubTip
            ? 'crimsonClearcoat'
            : idx % 3 === 0
              ? 'biolumGelatinousBell'
              : 'abyssalIridescentChitin',
      baseScale:
        isBladeAnchor || isCannonAnchor
          ? [0.64, 0.92, 0.64]
          : isClubTip
            ? [0.56, 0.48, 0.72]
            : [0.40, 0.40, 0.58],
      truckPos: isBladeAnchor || isCannonAnchor ? [side * 0.34, 1.78, 2.35] : [bx, by, bz],
      truckRot:
        isBladeAnchor || isCannonAnchor
          ? [Math.PI * 0.5, side * 0.06, 0]
          : [0.06, side * 0.14, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isArmBase ? [0.22, side * 0.16, side * -0.18] : [Math.PI * 0.45, side * 0.06, 0],
      window: [0.22, 0.88],
      hingeArc: [side * 0.32, 0.18, 0.28],
      spinRole: isBladeAnchor ? 'sword_blade' : isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: {
        gait,
        role: 'pincer',
        side,
        limbIndex: 0,
        limbsPerSide: 1,
        segU,
        pivot: [side * 0.36, 1.78, 0.58],
      },
      limbBinding: isArmBase ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 菱形箭尾安定翼 -> 双肩与背部破浪菱形箭翼阵列
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const spanStep = Math.floor(idx / 4); // 0..59
    const chordStep = idx % 4; // 0..3
    const segU = spanStep / 59; // 0 = mantle spine -> 1 = diamond fin tip
    const chordV = chordStep / 3;

    // Beast: Signature giant-squid diamond arrowhead fins at the rear of the torpedo mantle (`z = -1.6..-3.5m`, `span ±1.82m`)!
    const diamondChord = Math.sin(Math.pow(segU, 0.65) * Math.PI) * 1.68 + 0.16;
    const bx = side * (0.28 + segU * 1.56);
    const by = 1.94 + Math.sin(segU * Math.PI) * 0.12 - (chordV - 0.5) * 0.08;
    const bz = -2.55 - segU * 0.42 + (chordV - 0.5) * diamondChord;

    // Mecha: Razor-sharp swept crimson-and-teal Kraken shoulder fins & twin arrowhead back wings!
    const mx = side * (0.82 + segU * 1.72);
    const my = 4.46 + Math.sin(segU * Math.PI * 0.85) * 0.94 - chordV * 0.18;
    const mz = -0.34 - segU * 0.86;

    return {
      name: `KrakenArrowheadFin_${side < 0 ? 'L' : 'R'}_${i}`,
      isExteriorArmor: true,
      geoKind: chordStep === 0 ? 'armorWingFin' : 'armorPlatePauldron',
      matKey:
        chordStep === 0 && segU > 0.65
          ? 'opticCyan'
          : idx % 3 === 0
            ? 'crimsonClearcoat'
            : 'biolumGelatinousBell',
      baseScale: [0.54, 0.30, 0.60],
      truckPos: [bx, by, bz],
      truckRot: [0.06, side * -0.42, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.24, side * -0.34, side * 0.46],
      window: [0.20, 0.86],
      hingeArc: [side * 0.40, 0.28, -0.28],
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU, pivot: [side * 0.28, 1.94, -2.55] },
      limbBinding: side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 高压喷流漏斗与发光器官带 -> 背后鱼雷喷流推进器 (Zero wheels!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const ringAng = (idx % 12) * ((Math.PI * 2) / 12);

    // Beast: Ventral jet-propulsion siphon nozzle & luminous photophore strips along mantle flanks
    const bx = side * (0.36 + Math.sin(u * Math.PI) * 0.42);
    const by = 1.48 + Math.cos(ringAng) * 0.20;
    const bz = 0.55 - u * 2.85;

    // Mecha: Twin dorsal torpedo-jet booster pods & waist skirt thrusters
    const isPod = idx < 110;
    const mx = isPod ? side * (0.52 + Math.cos(ringAng) * 0.18) : side * (0.36 + (idx % 4) * 0.08);
    const my = isPod ? 3.72 + (idx / 110) * 1.24 : 2.98 + ((idx % 4) - 1.5) * 0.10;
    const mz = isPod ? -0.58 + Math.sin(ringAng) * 0.18 : -0.10 + Math.cos(ringAng) * 0.24;

    return {
      name: isPod ? `KrakenJetBooster_${i}` : `KrakenPhotophoreBelt_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx % 4 === 0 ? 'matrixTurbineRing' : 'smokestackMuzzleTip',
      matKey: idx % 6 === 0 ? 'opticCyan' : idx % 2 === 0 ? 'heatBluedTitanium' : 'darkGunmetal',
      baseScale: [0.42, 0.44, 0.46],
      truckPos: [bx, by, bz],
      truckRot: [0, side * 0.18, ringAng * 0.2],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.26, side * 0.12, 0],
      window: [0.24, 0.90],
      hingeArc: [side * 0.26, 0.20, -0.26],
      beastAnim: { gait, role: 'body', side, limbIndex: 1, segU: u, pivot: [0, 1.92, -0.8] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 八条流线猎杀腕 -> 悬浮深渊猎手推进护胫与漂浮腕带
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const armIdx = idx % 4; // 4 hunting arms per side = 8 streamlined arms!
    const segStep = Math.floor(idx / 4); // 0..72
    const segU = segStep / 72;
    const isShin = segU >= 0.48;

    // Beast: 8 sleek forward-pointing hunting arms bundled in a hydrodynamic cone (`z = +0.55 -> +2.95m`)
    const coneAng = ((armIdx / 3) - 0.5) * 1.45;
    const bx = side * (0.20 + (0.36 + Math.abs(coneAng) * 0.24) * (1.0 - segU * 0.48));
    const by = 1.76 + Math.sin(coneAng) * 0.42 * (1.0 - segU * 0.38);
    const bz = 0.55 + segU * 2.42;

    // Mecha: Legless 8-Tendril Hovering Kraken Abyssal Wraith Skirt!
    // 4 braided sinuous tentacles per side spiraling radially downward & outward from pelvis (ZERO vertical legs!)
    const baseAzim = ((armIdx / 3) * 0.86 + 0.08) * Math.PI; // fans from front-flank -> side -> rear-flank!
    const spiralTwist = segU * 1.45 * side;
    const flareR = 0.34 + Math.pow(segU, 0.85) * (1.16 + (armIdx % 2) * 0.26) + Math.sin(segU * Math.PI * 2.2 + armIdx) * 0.22;
    const mx = side * (0.14 + Math.sin(baseAzim) * flareR) + Math.cos(spiralTwist) * 0.16 * segU * side;
    const my = Math.max(0.28, 3.08 - Math.pow(segU, 0.94) * 2.74 + Math.sin(segU * Math.PI * 1.6 + armIdx) * 0.14);
    const mz = Math.cos(baseAzim) * flareR * 0.92 + Math.sin(segU * Math.PI * 2.0 + armIdx) * 0.26;
    const isTipFin = segU > 0.78;

    return {
      name: `KrakenWraithTentacle_${side < 0 ? 'L' : 'R'}_${armIdx}_${segStep}`,
      isExteriorArmor: segStep % 2 === 0,
      geoKind: isTipFin ? 'pointedKneeSpire' : segStep % 6 === 0 ? 'ocularIrisRing' : 'armorPlateTapered',
      matKey:
        isTipFin
          ? 'opticCyan'
          : armIdx === 3
            ? 'biolumGelatinousBell'
            : segStep % 4 === 0
              ? 'crimsonClearcoat'
              : 'abyssalIridescentChitin',
      baseScale: [
        Math.max(0.22, 0.38 * (1.08 - segU * 0.45)),
        Math.max(0.22, 0.38 * (1.08 - segU * 0.42)),
        Math.max(0.24, 0.44 * (1.08 - segU * 0.35)),
      ],
      truckPos: [bx, by, bz],
      truckRot: [0.12 * segU, side * 0.14, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.35 * Math.cos(baseAzim), side * (baseAzim - 1.2), side * (0.28 + segU * 0.36)],
      window: [0.14, 0.84],
      hingeArc: [side * 0.24, -0.18, 0.18],
      beastAnim: {
        gait,
        role: 'tail',
        side,
        limbIndex: armIdx,
        limbsPerSide: 4,
        segU,
        pivot: [side * 0.32, 1.76, 0.55],
      },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 巨瞳乌贼首领盔·深渊三叉矛冠
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isCrest = idx < 44;

    if (i === 0) {
      return {
        name: 'KrakenSquidHelm_0',
        isExteriorArmor: true,
        geoKind: 'helmetDome',
        matKey: 'abyssalIridescentChitin',
        baseScale: [1.08, 1.06, 1.08],
        truckPos: [0, 1.88, 0.62],
        truckRot: [0, 0, 0],
        mechaPos: [0, 5.18, 0.16],
        mechaRot: [0.05, 0, 0],
        window: [0.76, 0.98],
        hingeArc: [0, 0.24, 0.14],
        beastAnim: { gait, role: 'head', side: 0, limbIndex: 0, segU: 0, pivot: [0, 1.92, 0.4] },
        limbBinding: 'head',
      };
    }

    const bx = side * (0.24 + (idx % 4) * 0.09);
    const by = 1.88 + ((idx % 4) - 1.5) * 0.12;
    const bz = 0.66 - (idx / 139) * 0.44;

    const mx = isCrest ? side * (0.12 + (idx / 44) * 0.44) : side * (0.10 + (idx % 4) * 0.06);
    const my = isCrest ? 5.34 + (idx / 44) * 0.58 : 5.04 + ((idx % 4) - 1.5) * 0.08;
    const mz = isCrest ? 0.14 - (idx / 44) * 0.34 : 0.18 + ((idx % 3) - 1) * 0.08;

    return {
      name: `KrakenSquidHelm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isCrest ? 'cybertronianEarFin' : 'armorPlateTapered',
      matKey: isCrest && idx > 30 ? 'crimsonOptic' : idx % 3 === 0 ? 'crimsonClearcoat' : 'abyssalIridescentChitin',
      baseScale: [0.44, 0.48, 0.44],
      truckPos: [bx, by, bz],
      truckRot: [0.08, side * 0.20, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isCrest ? [-0.36, side * 0.24, side * -0.36] : [0, 0, 0],
      window: [0.74, 0.98],
      hingeArc: [side * 0.14, 0.22, 0.12],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.08, pivot: [0, 1.92, 0.4] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 5. ⚡ 深海电鳗皇 · Voltaic-Eel (`m_eel`)
//    7.2m Sinuous Voltaic Abyssal Eel ⟷ Legless Coiled Electric Sea-Serpent Warden
// ============================================================================
function buildVoltaicEel2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'eel_voltaic';

  // Sinuous resting S-curve for the 7.2m abyssal electric eel (`z = +2.85 -> -4.35m`)
  const evalEelSpine = (segU: number) => {
    const z = 2.82 - segU * 7.12;
    const x = Math.sin(segU * Math.PI * 2.15) * (0.24 + segU * 0.56);
    const y = 1.62 + Math.cos(segU * Math.PI * 1.4) * 0.18 - segU * 0.22;
    const r = Math.sin(Math.pow(1.0 - segU, 0.55) * Math.PI * 0.85 + 0.12) * 0.48 + 0.10;
    return { x, y, z, r };
  };

  // GROUP 1 (`windshield_matrix`, 360): 前躯电鳗高压放电胸体 -> 电鳗蛇皇高压蓄电胸甲
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179; // 0..1 along anterior 42% of eel body
    const sp = evalEelSpine(u * 0.42);
    const ringStep = idx % 10;
    const ang = (ringStep / 9) * Math.PI;

    const bx = sp.x + side * Math.sin(ang) * sp.r;
    const by = Math.max(0.42, sp.y + Math.cos(ang) * sp.r * 0.92);
    const bz = sp.z;

    // Mecha: Sleek high-voltage serpent-lord armored chest (`y = 3.06..4.86m`)
    const phi = ((idx % 9) / 8) * Math.PI;
    const rChest = 0.34 + Math.sin(u * Math.PI) * 0.36;
    const mx = side * Math.max(0.08, Math.sin(phi) * rChest);
    const my = 3.06 + (1 - u) * 1.80;
    const mz = Math.cos(phi) * (rChest * 0.80);

    return {
      name: `VoltaicEelForebody_${i}`,
      isExteriorArmor: true,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : i === 2 || i === 6
            ? 'matrixTurbineRing'
            : idx % 4 === 0
              ? 'armorPlatePauldron'
              : 'armorPlateTapered',
      matKey:
        i === 0
          ? 'matrixCoreCyan'
          : ringStep === 5 && idx % 4 === 0
            ? 'opticCyan'
            : idx % 2 === 0
              ? 'abyssalIridescentChitin'
              : 'orcaHydroCarbon',
      baseScale: i === 0 ? [0.66, 0.66, 0.66] : [0.48, 0.44, 0.54],
      truckPos: [bx, by, bz],
      truckRot: [0, Math.cos(u * 0.42 * Math.PI * 2.15) * 0.25, side * (ang - 1.57) * 0.22],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.06, side * (phi * 0.45 - 0.5), 0],
      window: [0.16, 0.80],
      hingeArc: [side * 0.24, 0.22, 0.16],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 6 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'spine_seg', side, limbIndex: 0, segU: u * 0.42, pivot: [0, 1.62, 1.2] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 贯通全脊透明荧光背鳍丝带 -> 背后雷电背鳍光冠阵列!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const segU = idx / 209;
    const sp = evalEelSpine(0.05 + segU * 0.92);
    const isAnalFin = idx % 3 === 0;

    // Beast: Continuous translucent electric ribbon crest fin running 6.5m along the entire eel back & underside!
    const finH = (0.36 + Math.sin(segU * Math.PI) * 0.34) * (isAnalFin ? -0.78 : 1.0);
    const bx = sp.x + side * 0.05;
    const by = Math.max(0.28, sp.y + (isAnalFin ? -sp.r * 0.85 : sp.r * 0.92) + finH);
    const bz = sp.z;

    // Mecha: Dramatic jagged translucent lightning-fin dorsal halo flaring radially behind shoulders!
    const haloAng = segU * Math.PI;
    const mx = side * (0.44 + Math.sin(haloAng) * 1.48);
    const my = 4.38 + Math.cos(haloAng * 0.85) * 1.18;
    const mz = -0.44 - Math.sin(haloAng) * 0.48;

    return {
      name: `VoltaicEelRibbonFin_${i}`,
      isExteriorArmor: true,
      geoKind: idx % 4 === 0 ? 'pointedKneeSpire' : 'armorWingFin',
      matKey: idx % 7 === 0 ? 'opticCyan' : 'biolumGelatinousBell',
      baseScale: [0.34, 0.56, 0.50],
      truckPos: [bx, by, bz],
      truckRot: [0, 0, side * (isAnalFin ? -0.18 : 0.14)],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.24, side * -0.28, side * (0.52 - segU * 0.92)],
      window: [0.22, 0.88],
      hingeArc: [side * 0.36, 0.28, -0.24],
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: 0.05 + segU * 0.92, pivot: [0, 1.62, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 鳃侧放电电极鳍 -> 雷电双臂·三叉电弧戟与高压线圈炮
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const sp = evalEelSpine(0.08 + u * 0.30);
    const isWeapon = idx >= 126;
    const wU = isWeapon ? (idx - 126) / 113 : idx / 125;

    // Beast: Flared pectoral gill-fin electrocyte condensers flanking the eel neck!
    const bx = sp.x + side * (sp.r + 0.14 + Math.sin(u * Math.PI) * 0.52);
    const by = sp.y + ((idx % 4) - 1.5) * 0.10;
    const bz = sp.z;

    // Mecha: Sleek voltaic arms wielding right Voltaic Arc-Trident Blade & left Tesla Coil Rail-Cannon!
    const isBladeAnchor = side === 1 && idx === 176;
    const isCannonAnchor = side === -1 && idx === 176;
    const mx = side * (0.86 + (isWeapon ? 0.30 : wU * 0.34));
    const my = isWeapon ? 3.52 - wU * 0.36 : 4.34 - wU * 0.80;
    const mz = isWeapon ? 0.38 + wU * 2.18 : 0.10 + wU * 0.42;

    return {
      name: isWeapon ? `VoltaicEelWeapon_${side < 0 ? 'L' : 'R'}_${idx}` : `VoltaicEelArm_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isBladeAnchor
        ? 'energonBlade'
        : isCannonAnchor
          ? 'ionCannonBarrel'
          : isWeapon
            ? 'pointedKneeSpire'
            : 'armorPlatePauldron',
      matKey: isBladeAnchor
        ? 'opticCyan'
        : isCannonAnchor
          ? 'heatBluedTitanium'
          : idx % 4 === 0
            ? 'hydraulicBrass'
            : 'abyssalIridescentChitin',
      baseScale: isBladeAnchor || isCannonAnchor ? [0.62, 0.88, 0.62] : [0.46, 0.48, 0.56],
      truckPos: isBladeAnchor || isCannonAnchor ? [sp.x + side * 0.26, sp.y, sp.z] : [bx, by, bz],
      truckRot:
        isBladeAnchor || isCannonAnchor
          ? [Math.PI * 0.5, side * 0.08, 0]
          : [0, side * -0.32, side * 0.24],
      mechaPos: [mx, my, mz],
      mechaRot: isWeapon ? [Math.PI * 0.44, side * 0.08, 0] : [0.22, side * 0.18, side * -0.18],
      window: [0.22, 0.88],
      hingeArc: [side * 0.30, 0.22, 0.24],
      spinRole: isBladeAnchor ? 'sword_blade' : isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: 'spine_seg', side, limbIndex: 1, segU: 0.08 + u * 0.30, pivot: [0, 1.62, 1.6] },
      limbBinding: !isWeapon ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 侧线高压发电器官环 -> 蛇皇特斯拉线圈环带 (Zero wheels!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const segU = 0.12 + (idx / 179) * 0.82;
    const sp = evalEelSpine(segU);

    // Beast: Glowing lateral electrocyte discharge rings spaced rhythmically down both eel flanks!
    const bx = sp.x + side * (sp.r + 0.04);
    const by = sp.y;
    const bz = sp.z;

    // Mecha: Floating concentric Tesla electrocyte rings around waist & coiled tail stem!
    const ringIdx = idx % 6;
    const ringPhi = (Math.floor(idx / 6) / 29) * Math.PI;
    const rCoil = 0.46 + ringIdx * 0.10;
    const mx = side * Math.sin(ringPhi) * rCoil;
    const my = 3.16 - ringIdx * 0.38;
    const mz = Math.cos(ringPhi) * rCoil * 0.88;

    return {
      name: `VoltaicElectrocyteNode_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx % 3 === 0 ? 'matrixTurbineRing' : 'ocularIrisRing',
      matKey: idx % 5 === 0 ? 'opticCyan' : idx % 2 === 0 ? 'heatBluedTitanium' : 'hydraulicBrass',
      baseScale: [0.38, 0.38, 0.40],
      truckPos: [bx, by, bz],
      truckRot: [0, side * 0.25, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.12, side * ringPhi * 0.3, 0],
      window: [0.24, 0.90],
      hingeArc: [side * 0.26, 0.20, -0.22],
      beastAnim: { gait, role: 'spine_seg', side, limbIndex: 2, segU, pivot: [0, 1.62, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 4.5米后段电鳗巨尾 -> 无腿双层盘旋深渊电蛇尾座 (Zero human shoes!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289; // 0 = mid-body -> 1 = whip tail tip
    const segU = 0.40 + u * 0.60;
    const sp = evalEelSpine(segU);
    const ringAng = ((idx % 8) / 7) * Math.PI;

    // Beast: Long powerful muscular posterior eel body & whip tail (`z = 0.0 -> -4.3m`)
    const bx = sp.x + side * Math.sin(ringAng) * sp.r;
    const by = Math.max(0.28, sp.y + Math.cos(ringAng) * sp.r * 0.90);
    const bz = sp.z;

    // Mecha: Iconic LEGLESS two-tier coiled electric sea-serpent pedestal (`y = 2.98 -> 0.28m`)!
    const coilTheta = u * Math.PI * 3.45; // 1.72 dramatic horizontal coils!
    const coilR = 0.32 + Math.pow(u, 0.82) * 1.18;
    const tubeR = 0.34 * (1.08 - u * 0.56);
    const mx = Math.sin(coilTheta) * coilR + side * Math.cos(ringAng) * tubeR * 0.55;
    const my = Math.max(0.28, 2.98 - u * 2.66 + Math.sin(ringAng) * tubeR * 0.48);
    const mz = Math.cos(coilTheta) * coilR - 0.12 + Math.sin(ringAng) * tubeR * 0.35;

    return {
      name: `VoltaicSerpentCoil_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx % 5 === 0 ? 'armorWingFin' : idx % 3 === 0 ? 'armorPlatePauldron' : 'armorPlateShin',
      matKey:
        idx % 9 === 0
          ? 'biolumGelatinousBell'
          : idx % 2 === 0
            ? 'abyssalIridescentChitin'
            : 'orcaHydroCarbon',
      baseScale: [0.50 * (1.12 - u * 0.42), 0.46 * (1.12 - u * 0.40), 0.54],
      truckPos: [bx, by, bz],
      truckRot: [0, Math.cos(segU * Math.PI * 2.15) * 0.32, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.16, coilTheta, 0],
      window: [0.14, 0.84],
      hingeArc: [side * 0.28, -0.22, 0.22],
      beastAnim: { gait, role: 'spine_seg', side, limbIndex: 3, segU, pivot: [0, 1.52, -1.2] },
      limbBinding: u < 0.5 ? (side < 0 ? 'leg_l' : 'leg_r') : side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 双颚电鳗凶颅 -> 深海雷蛇皇冠战盔
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isLowerJaw = idx >= 44 && idx < 96;
    const isHorn = idx < 44;

    if (i === 0) {
      return {
        name: 'VoltaicEelHelm_0',
        isExteriorArmor: true,
        geoKind: 'helmetDome',
        matKey: 'abyssalIridescentChitin',
        baseScale: [1.06, 1.04, 1.12],
        truckPos: [0, 1.82, 2.74],
        truckRot: [0, 0, 0],
        mechaPos: [0, 5.18, 0.16],
        mechaRot: [0.05, 0, 0],
        window: [0.76, 0.98],
        hingeArc: [0, 0.24, 0.14],
        beastAnim: { gait, role: 'head', side: 0, limbIndex: 0, segU: 0, pivot: [0, 1.72, 2.3] },
        limbBinding: 'head',
      };
    }

    const bx = side * (0.18 + (idx % 4) * 0.08);
    const by = isLowerJaw ? 1.48 - ((idx - 44) / 52) * 0.14 : 1.86 + ((idx % 4) - 1.5) * 0.10;
    const bz = isLowerJaw ? 2.86 - ((idx - 44) / 52) * 0.65 : 2.78 - (idx / 139) * 0.62;

    const mx = isHorn ? side * (0.14 + (idx / 44) * 0.44) : side * (0.10 + (idx % 4) * 0.06);
    const my = isHorn ? 5.34 + (idx / 44) * 0.60 : 5.04 + ((idx % 4) - 1.5) * 0.08;
    const mz = isHorn ? 0.14 - (idx / 44) * 0.34 : 0.18 + ((idx % 3) - 1) * 0.08;

    return {
      name: isLowerJaw ? `VoltaicEelJaw_${i}` : `VoltaicEelHelm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isHorn ? 'cybertronianEarFin' : isLowerJaw ? 'pointedKneeSpire' : 'armorPlateTapered',
      matKey: isHorn && idx > 30 ? 'opticCyan' : idx % 3 === 0 ? 'hydraulicBrass' : 'abyssalIridescentChitin',
      baseScale: [0.42, 0.46, 0.44],
      truckPos: [bx, by, bz],
      truckRot: [isLowerJaw ? 0.16 : 0.06, side * 0.18, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isHorn ? [-0.34, side * 0.22, side * -0.38] : [0, 0, 0],
      window: [0.74, 0.98],
      hingeArc: [side * 0.14, 0.22, 0.12],
      beastAnim: {
        gait,
        role: isLowerJaw ? 'jaw' : 'head',
        side,
        limbIndex: 0,
        segU: 0.04,
        pivot: [0, 1.72, 2.3],
      },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

export function buildAbyssalPackFive2480Blueprints(
  id: AbyssalPackFiveId
): FullForgePartBlueprint[] {
  switch (id) {
    case 'm_jellyfish':
      return finishMedusa(buildJellyfish2480());
    case 'm_nautilus':
      return buildNautilus2480();
    case 'm_orca':
      return buildOrca2480();
    case 'm_squid':
      return buildGiantSquid2480();
    case 'm_eel':
      return buildVoltaicEel2480();
  }
}

// ============================================================================
// SIGNATURE X-RAY CONSERVATION GROUPS FOR ALL 5 NEW ABYSSAL CHARACTERS
// ============================================================================
export const ABYSSAL_PACK_FIVE_SIGNATURE_GROUPS: Record<
  AbyssalPackFiveId,
  SignatureGroupMeta[]
> = {
  m_jellyfish: [
    {
      id: 'windshield_matrix',
      shortLabel: '半透荧光伞盖·神谕罩袍',
      mappingTitle: '脉动半透明荧光水母伞盖绽放翻转 → 悬浮海渊神谕穹顶罩袍与生物光核 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '四褶口腕·流光光鞭双臂',
      mappingTitle: '中心四条波浪褶边发光口腕聚拢延展 → 飘逸水母广袖与双持流光刺丝光鞭 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '伞缘波瓣·莲华荧光肩翼',
      mappingTitle: '外缘褶皱波瓣与放射管棱上扬展开 → 双肩半透明莲瓣光翼肩甲 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '神经光环·悬浮双层圣轮',
      mappingTitle: '伞底生物荧光神经环升腾重组 → 背后双层悬浮荧光圣轮与光脉冲腰带 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '八条长垂刺丝·无腿光裙',
      mappingTitle: '零人腿结构！八条长垂荧光刺丝触手织就离地悬浮水母裙摆触丝柱 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '水母神谕盔·海渊光冠',
      mappingTitle: '伞顶中枢神经冠聚拢 → 透明神谕面纱战盔与荧光双耳翼 (280件)',
    },
  ],
  m_nautilus: [
    {
      id: 'windshield_matrix',
      shortLabel: '对数螺旋主壳·珍珠胸盾',
      mappingTitle: '数学对数螺旋鹦鹉螺虎斑珍珠母主壳折合 → 百夫长珍珠母装甲胸甲与核心炉 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '九十触丝冠·螺旋钻枪炮',
      mappingTitle: '壳口密集感应触丝冠旋拧收束 → 右手赤金螺旋钻枪与左手压载水流炮 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '双侧螺壳气室·巨型双肩盾',
      mappingTitle: '鹦鹉螺两侧完整对数螺壳左右纵劈外展 → 双肩标志性巨型螺旋壳涡轮盾甲 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '浮力气室管·水动压载背舱',
      mappingTitle: '精密气压隔室与喷水漏斗重组 → 背后双联黄铜水动压载涡轮推进舱 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '承压螺底·百夫长护胫腿',
      mappingTitle: '厚重海底抗压螺壳底舱下折展开 → 稳固重装百夫长珍珠母护胫战腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '螺口兜帽·罗马螺羽战盔',
      mappingTitle: '坚硬保护性壳口兜帽塑形 → 黄金纵贯羽冠罗马百夫长战盔 (280件)',
    },
  ],
  m_orca: [
    {
      id: 'windshield_matrix',
      shortLabel: '黑白鲸躯·破浪统帅胸甲',
      mappingTitle: '湿润黑曜石背脊与象牙白眼斑腹甲锁合 → 倒三角虎鲸黑白礼服统帅胸甲 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '1.55米镰刀背鳍·破浪巨刃',
      mappingTitle: '标志性1.55米高耸镰刀背鳍滑移武装 → 右臂巨型虎鲸破浪镰刃与左腕流炮 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '宽大桨状胸鳍·水翼双翅',
      mappingTitle: '流线桨状黑白胸鳍后掠展开 → 双肩与背部破浪水翼双翅 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '新月水平尾叶·尾翼安定鳍',
      mappingTitle: '强健尾柄与2.8米新月水平尾叶收束 → 腰后破浪水动安定尾翼 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '象牙白腹龙骨·推进战腿',
      mappingTitle: '流线象牙白腹脊纵劈延伸 → 虎鲸黑白涂装浮空水动推进战腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '虎鲸首领盔·冰蓝翼冠',
      mappingTitle: '流线虎鲸圆吻与声呐额隆重构 → 冰蓝双翼冠深海掠食统帅战盔 (280件)',
    },
  ],
  m_squid: [
    {
      id: 'windshield_matrix',
      shortLabel: '鱼雷流线胴体·枪骑胸甲',
      mappingTitle: '3.8米流线鱼雷大王乌贼胴体竖立锁紧 → 虹彩深海甲壳枪骑重胸甲 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '3.6米捕食触腕锤·双鱼叉枪',
      mappingTitle: '两条3.6米超长倒钩捕食触腕锤前刺合锁 → 双持深渊鱼叉长枪与穿甲离子炮 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '菱形箭尾翼·双肩破浪箭翅',
      mappingTitle: '尾部标志性菱形箭头安定鳍前移展开 → 双肩破浪菱形箭翼与赤红背羽 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '喷流漏斗·鱼雷推进背舱',
      mappingTitle: '高压喷水漏斗与侧线发光器官聚拢 → 背后双管深渊鱼雷喷流推进舱 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '八条猎杀腕·悬浮猎手长腿',
      mappingTitle: '八条流线捕猎腕编织成型 → 附带漂浮腕带的深渊悬浮枪骑护胫战腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '巨瞳乌贼盔·赤红三叉冠',
      mappingTitle: '深渊巨瞳头冠与锐利喙部重组 → 赤红瞳光深渊大王乌贼战盔 (280件)',
    },
  ],
  m_eel: [
    {
      id: 'windshield_matrix',
      shortLabel: '前躯电鳗体·高压蓄电胸甲',
      mappingTitle: '流线高压放电前躯直立锁合 → 虹彩黑金深海电鳗皇高压蓄电胸甲 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '6.5米荧光背鳍·雷电背冠',
      mappingTitle: '贯通全脊的半透明荧光丝带背鳍扇形绽放 → 背后锯齿雷电荧光神冠阵列 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '鳃侧电极鳍·三叉电弧戟',
      mappingTitle: '颈侧高压电极胸鳍展开化臂 → 右持三叉电弧戟与左载特斯拉线圈炮 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '侧线发电器官·特斯拉光环',
      mappingTitle: '体侧高压发电器官环悬浮重组 → 环绕腰尾的同心特斯拉电磁光环带 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '4.5米电鳗巨尾·无腿盘蛇座',
      mappingTitle: '零人腿结构！4.5米强健电鳗尾盘旋成双层深海雷蛇王座托起机身 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '双咽颚鳗颅·雷蛇皇冠盔',
      mappingTitle: '凶悍双咽颚海鳗巨颅与闪电耳翼聚拢 → 深海电鳗皇雷电王冠战盔 (280件)',
    },
  ],
};

// ============================================================================
// SPECIALIZED AQUATIC TRANSFORMATION TRAJECTORIES (C²-SMOOTH AT p=0 & p=1!)
// ============================================================================
export function evaluateAbyssalPackWholeRigTrajectoryInPlace(
  charId: AbyssalPackFiveId,
  p: number,
  out: ClassicWholeRigTrajectoryState
): ClassicWholeRigTrajectoryState {
  const c = clamp01(p);
  out.active = false;
  out.pivotY = 0;
  out.pivotZ = 0;
  out.liftY = 0;
  out.lateralShiftX = 0;
  out.forwardSurgeZ = 0;
  out.pitchRad = 0;
  out.rollRad = 0;
  out.yawRad = 0;
  out.slamImpactWindow = false;
  out.vortexIntensity01 = 0;

  if (c <= 0.002 || c >= 0.998) return out;

  const env = Math.sin(c * Math.PI);
  const env2 = env * env;
  out.active = true;
  out.pivotY = 2.05;
  out.vortexIntensity01 = env * 0.86;

  switch (charId) {
    case 'm_jellyfish': {
      // Medusa Bell Pulse Inversion & 360° Ethereal Bloom:
      // Two rhythmic buoyant jellyfish contractions lifting 1.48m while spinning gracefully 360°!
      const pulseBeat = 1.0 + Math.sin(c * Math.PI * 4.0) * 0.18;
      out.liftY = env2 * 1.48 * pulseBeat;
      out.yawRad = smoothstep(0.08, 0.92, c) * Math.PI * 2;
      out.pitchRad = -env * 0.14;
      out.rollRad = Math.sin(c * Math.PI * 2.0) * 0.12 * env;
      break;
    }
    case 'm_nautilus': {
      // Chambered Shell Hydrostatic Ballast Roll:
      // Rocks back like a surfacing submarine releasing ballast, rises 1.08m with gentle corkscrew sway!
      out.liftY = env2 * 1.08;
      out.forwardSurgeZ = -Math.sin(c * Math.PI * 2.0) * 0.36 * env;
      out.pitchRad = -Math.sin(c * Math.PI) * 0.38 * env;
      out.rollRad = Math.sin(c * Math.PI * 2.0) * 0.18 * env;
      out.slamImpactWindow = c > 0.80 && c < 0.93;
      break;
    }
    case 'm_orca': {
      // Apex Killer-Whale Ocean Breach Arc:
      // Dips subtly to build momentum, then breaches explosively +1.82m upward with an acrobatic pitch & bank!
      const dip = c < 0.25 ? -Math.sin((c / 0.25) * Math.PI) * 0.18 : 0;
      out.liftY = Math.max(0, env2 * 1.82 + dip);
      out.forwardSurgeZ = Math.sin(c * Math.PI) * 0.72 * env;
      out.pitchRad = Math.sin(c * Math.PI * 2.0) * 0.36 * env;
      out.rollRad = Math.sin(c * Math.PI * 2.0) * 0.34 * env;
      out.slamImpactWindow = c > 0.82 && c < 0.94;
      break;
    }
    case 'm_squid': {
      // Giant Squid Torpedo Jet Barrel-Roll:
      // Surges forward 0.92m in a sleek hydrodynamic 360° barrel roll while rising 1.32m into Lancer hover!
      out.liftY = env2 * 1.32;
      out.forwardSurgeZ = Math.sin(c * Math.PI) * 0.92 * env;
      out.rollRad = smoothstep(0.12, 0.88, c) * Math.PI * 2;
      out.pitchRad = -env * 0.20;
      break;
    }
    case 'm_eel': {
      // Voltaic Hydro-Coil Vortex Rise:
      // Coils tight & spirals 360° upward (+1.26m) like an electric sea-serpent erupting from an abyssal trench!
      out.liftY = env2 * 1.26;
      out.yawRad = smoothstep(0.06, 0.94, c) * Math.PI * 2;
      out.lateralShiftX = Math.sin(c * Math.PI * 3.0) * 0.28 * env;
      out.pitchRad = -env * 0.16;
      break;
    }
  }
  return out;
}

// ============================================================================
// PER-PART SPECIALIZED AQUATIC MID-TRANSFORM SWIRL + CONTINUOUS LIVE DYNAMICS
// ============================================================================
export function applyAbyssalPackPartLiveDynamicsInPlace(
  charId: CybertronCharacterId,
  spec: PartKinematicsSpec,
  p: number,
  _truckBlend: number,
  mechaBlend: number,
  elapsedSec: number,
  out: ClassicPartLiveScratch
): void {
  if (!isAbyssalPackFiveCharacter(charId)) return;

  // 1. Mid-transformation aquatic fluid swirl & radial bloom (strictly zero at p=0 & p=1!)
  const midEnv = Math.sin(clamp01(p) * Math.PI);
  const midEnv2 = midEnv * midEnv;
  if (midEnv2 > 0.002) {
    const side = spec.beastAnim?.side ?? (spec.id % 2 === 0 ? -1 : 1);
    const segU = spec.beastAnim?.segU ?? 0.5;
    if (charId === 'm_jellyfish') {
      // Umbrella petals & stingers bloom radially outward in a buoyant jellyfish vortex!
      const radialAngle = p * Math.PI * 2.5 + spec.id * 0.06;
      out.pos[0] += side * midEnv2 * 0.36 * (0.4 + segU * 0.6);
      out.pos[1] += Math.sin(radialAngle) * 0.14 * midEnv2;
      out.pos[2] += Math.cos(radialAngle) * 0.18 * midEnv2;
    } else if (charId === 'm_nautilus') {
      // Twin spiral shoulder shell halves hinge dramatically outward on hydraulic spiral arms!
      if (spec.name.startsWith('NautilusShoulderShellShield_')) {
        out.pos[0] += side * midEnv2 * 0.58;
        out.rot[2] += side * midEnv2 * 0.42;
      }
    } else if (charId === 'm_orca') {
      // Dorsal scythe fin & flippers sweep wide like hydrofoils parting water during the ocean breach!
      if (spec.name.startsWith('OrcaScytheDorsalFin_') || spec.name.startsWith('OrcaPaddleFlipper_')) {
        out.pos[0] += side * midEnv2 * 0.34;
        out.pos[1] += midEnv2 * 0.24;
      }
    } else if (charId === 'm_squid') {
      // Arrowhead fins & feeding tentacles spiral in a torpedo slipstream cone!
      if (spec.name.startsWith('KrakenFeedingTentacle_') || spec.name.startsWith('KrakenHarpoonClub_')) {
        const spiral = p * Math.PI * 3.0 - segU * 2.5;
        out.pos[0] += Math.sin(spiral) * 0.26 * midEnv2 * segU;
        out.pos[1] += Math.cos(spiral) * 0.22 * midEnv2 * segU;
      }
    } else if (charId === 'm_eel') {
      // Electric coil segments & electrocyte rings flare in a helical voltaic surge!
      const helix = p * Math.PI * 4.0 - segU * 4.2;
      out.pos[0] += Math.sin(helix) * 0.24 * midEnv2;
      out.pos[2] += Math.cos(helix) * 0.24 * midEnv2;
    }
  }

  // 2. Continuous Mecha-Mode Underwater Secondary Life Dynamics
  const mechaWeight = smoothstep(0.60, 0.96, p) * Math.max(mechaBlend, 0.001);
  if (mechaWeight <= 0.001) return;

  switch (charId) {
    case 'm_jellyfish': {
      // Floating jellyfish skirt tentacles, oral whips, and bioluminescent halo pulse continuously!
      if (
        spec.name.startsWith('MedusaStingerTentacle_') ||
        spec.name.startsWith('MedusaOralWhipArm_')
      ) {
        const segU = spec.beastAnim?.segU ?? 0.5;
        const side = spec.beastAnim?.side ?? 1;
        const phase = elapsedSec * 2.6 - segU * 4.0 + side * 0.7;
        out.pos[0] += Math.sin(phase) * 0.16 * segU * mechaWeight;
        out.pos[2] += Math.cos(phase * 0.85) * 0.15 * segU * mechaWeight;
        out.rot[2] += Math.sin(phase) * 0.20 * segU * mechaWeight;
      } else if (spec.name.startsWith('MedusaBellPetal_') || spec.name.startsWith('MedusaBellRimPetal_')) {
        const pulse = Math.sin(elapsedSec * 2.4) * 0.09 * mechaWeight;
        const side = spec.beastAnim?.side ?? 1;
        out.pos[0] += side * pulse;
        out.pos[1] += Math.cos(elapsedSec * 2.4) * 0.06 * mechaWeight;
      } else if (spec.name.startsWith('MedusaBioHaloRing_')) {
        out.pos[1] += Math.sin(elapsedSec * 2.0 + spec.id * 0.08) * 0.08 * mechaWeight;
        out.rot[2] += elapsedSec * 0.35 * mechaWeight;
      }
      break;
    }
    case 'm_nautilus': {
      // Twin spiral nautilus shoulder shields subtly rock & hydro-ballast turbines spin!
      if (spec.name.startsWith('NautilusShoulderShellShield_')) {
        const side = spec.beastAnim?.side ?? 1;
        const breathe = Math.sin(elapsedSec * 1.9 + side * 0.4) * 0.07 * mechaWeight;
        out.pos[0] += side * breathe;
        out.rot[0] += breathe * 0.85;
      } else if (spec.name.startsWith('NautilusBallastTurbine_')) {
        out.rot[2] += elapsedSec * 2.4 * mechaWeight;
      }
      break;
    }
    case 'm_orca': {
      // Sweeping black-and-white hydrofoil wings & tail stabilizers gently bank with ocean swell!
      if (spec.name.startsWith('OrcaPaddleFlipper_') || spec.name.startsWith('OrcaTailFluke_')) {
        const segU = spec.beastAnim?.segU ?? 0.5;
        const side = spec.beastAnim?.side ?? 1;
        const swell = Math.sin(elapsedSec * 2.4 - segU * 1.8) * 0.18 * segU * mechaWeight;
        out.pos[1] += swell * 0.35;
        out.rot[2] += side * swell * 0.55;
      }
      break;
    }
    case 'm_squid': {
      // Arrowhead shoulder fins undulate & calf tentacle streamers flow in underwater current!
      if (spec.name.startsWith('KrakenArrowheadFin_')) {
        const segU = spec.beastAnim?.segU ?? 0.5;
        const side = spec.beastAnim?.side ?? 1;
        const wave = Math.sin(elapsedSec * 3.4 - segU * 2.6) * 0.22 * segU * mechaWeight;
        out.pos[1] += wave * 0.38;
        out.rot[2] += side * wave * 0.65;
      } else if (spec.name.startsWith('KrakenCalfStreamer_')) {
        const segU = spec.beastAnim?.segU ?? 0.5;
        const wave = Math.sin(elapsedSec * 3.2 - segU * 3.8) * 0.18 * segU * mechaWeight;
        out.pos[0] += wave;
        out.pos[2] += Math.cos(elapsedSec * 3.2 - segU * 3.8) * 0.12 * segU * mechaWeight;
      }
      break;
    }
    case 'm_eel': {
      // Coiled sea-serpent pedestal undulates & dorsal lightning-fin halo ripples continuously!
      if (spec.name.startsWith('VoltaicSerpentCoil_')) {
        const segU = spec.beastAnim?.segU ?? 0.5;
        const slither = Math.sin(elapsedSec * 3.0 - segU * 5.2) * 0.16 * mechaWeight;
        out.pos[0] += slither;
        out.pos[2] += Math.cos(elapsedSec * 3.0 - segU * 5.2) * 0.12 * mechaWeight;
      } else if (spec.name.startsWith('VoltaicEelRibbonFin_')) {
        const segU = spec.beastAnim?.segU ?? 0.5;
        const side = spec.beastAnim?.side ?? 1;
        const crackle = Math.sin(elapsedSec * 7.5 - segU * 6.0) * 0.10 * mechaWeight;
        out.pos[0] += side * crackle;
        out.rot[1] += side * crackle * 1.4;
      } else if (spec.name.startsWith('VoltaicElectrocyteNode_')) {
        out.rot[1] += elapsedSec * 1.2 * mechaWeight;
      }
      break;
    }
  }
}

export function formatAbyssalPackTransformPhaseReadout(
  charId: CybertronCharacterId,
  p: number
): string | null {
  if (!isAbyssalPackFiveCharacter(charId)) return null;
  const pct = Math.round(clamp01(p) * 100);
  const labelMap: Record<AbyssalPackFiveId, [string, string, string]> = {
    m_jellyfish: ['深渊水母 · 伞盖脉动悬浮态', '荧光伞瓣360°绽放重构', '深渊神谕 · 无腿悬浮光裙态'],
    m_nautilus: ['螺旋鹦鹉螺 · 气室喷流态', '对数螺壳双分压载升腾', '鹦鹉螺百夫长 · 双螺盾态'],
    m_orca: ['深海虎鲸 · 破浪掠食态', '虎鲸跃水破浪翻转重构', '深海虎鲸 · 镰刀背鳍统帅态'],
    m_squid: ['大王乌贼 · 鱼雷喷流巡航', '鱼雷喷流360°滚筒重构', '深渊枪骑 · 双持鱼叉长枪态'],
    m_eel: ['深海电鳗皇 · 高压蜿蜒潜航', '雷蛇盘旋电弧旋涡升腾', '深海电鳗皇 · 无腿盘蛇王座'],
  };
  const [altText, midText, mechaText] = labelMap[charId];
  if (p <= 0.04) return `${altText} · 0%`;
  if (p >= 0.96) return `${mechaText} · 100%`;
  return `${midText} · ${pct}%`;
}
