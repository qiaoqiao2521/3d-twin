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

export type InsectFiveId =
  | 'i_mantis'
  | 'i_beetle'
  | 'i_dragonfly'
  | 'i_hornet'
  | 'i_butterfly';

export const INSECT_FIVE_IDS: readonly InsectFiveId[] = [
  'i_mantis',
  'i_beetle',
  'i_dragonfly',
  'i_hornet',
  'i_butterfly',
] as const;

export function isInsectFiveCharacter(
  charId: CybertronCharacterId
): charId is InsectFiveId {
  return (
    charId === 'i_mantis' ||
    charId === 'i_beetle' ||
    charId === 'i_dragonfly' ||
    charId === 'i_hornet' ||
    charId === 'i_butterfly'
  );
}

// ============================================================================
// 1. 🪲 翠刃螳螂 · Mantis-Blade (`i_mantis`)
//    Emerald Praying Mantis with Raptorial Scythes ⟷ Dual-Scythe Emerald Assassin
// ============================================================================
function buildMantis2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'mantis_stalk';

  // GROUP 1 (`windshield_matrix`, 360): 翠绿长颈前胸与羽叶鞘腹 -> 疾风螳螂刺客倒三角胸甲
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179; // 0 = high front prothorax neck -> 1 = tapered rear leaf abdomen
    const ringStep = idx % 10;
    const ang = (ringStep / 9) * Math.PI;

    // Beast: Signature praying mantis upright angled prothorax + broadened leaf-shaped rear abdomen!
    const isProthorax = u < 0.42;
    const proU = isProthorax ? u / 0.42 : (u - 0.42) / 0.58;
    const rBody = isProthorax
      ? 0.22 + Math.sin(proU * Math.PI) * 0.14
      : 0.28 + Math.sin(Math.pow(proU, 0.72) * Math.PI) * 0.58;
    const bx = side * Math.max(0.05, Math.sin(ang) * rBody * (isProthorax ? 0.72 : 1.08));
    const by = isProthorax
      ? 2.75 - proU * 1.38 + Math.cos(ang) * rBody * 0.65
      : 1.36 + Math.sin(proU * Math.PI) * 0.22 + Math.cos(ang) * rBody * 0.54;
    const bz = isProthorax
      ? 1.65 - proU * 1.42
      : 0.23 - proU * 2.55;

    // Mecha: Razor-lean ninja V-taper emerald breastplate (`y = 3.12..4.86m`)
    const phi = ((idx % 9) / 8) * Math.PI;
    const rChest = 0.24 + Math.sin(u * Math.PI) * 0.36;
    const mx = side * Math.max(0.06, Math.sin(phi) * rChest);
    const my = 3.12 + (1 - u) * 1.74;
    const mz = Math.cos(phi) * (rChest * 0.76);

    return {
      name: `MantisEmeraldTorso_${i}`,
      isExteriorArmor: true,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : i === 2 || i === 6
            ? 'matrixTurbineRing'
            : idx % 3 === 0
              ? 'armorPlateTapered'
              : 'armorPlatePauldron',
      matKey:
        i === 0
          ? 'matrixCoreCyan'
          : idx % 5 === 0
            ? 'hydraulicBrass'
            : idx % 2 === 0
              ? 'insectEmeraldIridescent'
              : 'constructionGreen',
      baseScale: i === 0 ? [0.62, 0.62, 0.62] : [0.50, 0.44, 0.56],
      truckPos: [bx, by, bz],
      truckRot: [isProthorax ? -0.58 : 0.10, side * 0.14, side * (ang - 1.57) * 0.22],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.06, side * (phi * 0.4 - 0.45), 0],
      window: [0.16, 0.80],
      hingeArc: [side * 0.22, 0.24, 0.16],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 6 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.48, 0.2] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 锯齿捕食镰刀前肢 -> 双臂翡翠斩镰战刃与腕部离子炮
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const segU = idx / 209;

    // Beast: Iconic praying mantis Z-folded serrated raptorial scythes poised in front of thorax!
    let bx: number;
    let by: number;
    let bz: number;
    if (segU < 0.35) {
      // Coxa + Femur sweeping down and forward
      const t = segU / 0.35;
      bx = side * (0.28 + t * 0.42);
      by = 2.48 - t * 0.92;
      bz = 1.42 + t * 0.72;
    } else if (segU < 0.68) {
      // Rising serrated femur-tibia elbow crest
      const t = (segU - 0.35) / 0.33;
      bx = side * (0.70 - t * 0.14);
      by = 1.56 + t * 0.74;
      bz = 2.14 + t * 0.56;
    } else {
      // Hooked razor-sharp mantis scythe blade curving downward!
      const t = (segU - 0.68) / 0.32;
      bx = side * (0.56 - t * 0.16);
      by = 2.30 - t * 1.24;
      bz = 2.70 - t * 0.28;
    }

    // Mecha: Athletic assassin arms ending in sweeping twin Emerald Raptorial Scythes!
    const isBladeAnchor = side === 1 && idx === 168;
    const isCannonAnchor = side === -1 && idx === 168;
    const isScytheEdge = segU > 0.64;
    const mx = side * (0.76 + segU * 0.64 + (isScytheEdge ? (segU - 0.64) * 0.32 : 0));
    const my = 4.46 - segU * 1.48 - (isScytheEdge ? Math.sin((segU - 0.64) * 4.5) * 0.18 : 0);
    const mz = 0.08 + segU * 1.68;

    return {
      name: `MantisRaptorialScythe_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: true,
      geoKind: isBladeAnchor
        ? 'energonBlade'
        : isCannonAnchor
          ? 'ionCannonBarrel'
          : isScytheEdge
            ? 'armorWingFin'
            : segU < 0.15
              ? 'planetaryGear'
              : 'armorPlateTapered',
      matKey: isBladeAnchor
        ? 'opticCyan'
        : isCannonAnchor
          ? 'brushedTitanium'
          : isScytheEdge
            ? idx % 4 === 0
              ? 'hydraulicBrass'
              : 'insectEmeraldIridescent'
            : idx % 3 === 0
              ? 'carbonStealth'
              : 'constructionGreen',
      baseScale: isBladeAnchor || isCannonAnchor ? [0.60, 0.86, 0.60] : [0.42, 0.46, 0.58],
      truckPos: [bx, by, bz],
      // Tucked horizontally/angled along scythe in Alt-Mode so zero vertical rod sticks out!
      truckRot: [isBladeAnchor || isCannonAnchor ? Math.PI * 0.5 : 0.48, side * 0.22, side * -0.18],
      mechaPos: [mx, my, mz],
      mechaRot: [0.35, side * -0.14, side * -0.22],
      window: [0.22, 0.88],
      hingeArc: [side * 0.42, 0.26, 0.28],
      isBladeAnchor,
      isCannonAnchor,
      beastAnim: { gait, role: 'pincer', side, limbIndex: 0, segU, pivot: [side * 0.28, 2.48, 1.42] },
      limbBinding: side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 叶脉覆翅鞘 -> 双肩翡翠羽叶披风与轻甲肩盾
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const rib = (idx % 8) / 7;

    // Beast: Folded leaf-mimic emerald wing sheaths tapering along dorsal abdomen
    const bx = side * (0.20 + Math.sin(u * Math.PI) * (0.58 + rib * 0.28));
    const by = 1.62 + Math.sin(u * Math.PI) * 0.34 - rib * 0.14;
    const bz = 0.28 - u * 2.52;

    // Mecha: Sweeping ninja shoulder leaf-pauldrons & twin pointed emerald cape-wings behind back!
    const isShoulder = idx < 72;
    const sU = isShoulder ? idx / 71 : (idx - 72) / 167;
    const mx = isShoulder
      ? side * (0.68 + sU * 0.46)
      : side * (0.34 + sU * 1.48);
    const my = isShoulder
      ? 4.62 - sU * 0.42
      : 4.55 + Math.sin(sU * Math.PI * 0.85) * 0.65 - rib * 0.62;
    const mz = isShoulder
      ? 0.04 + (rib - 0.5) * 0.36
      : -0.34 - sU * 0.72;

    return {
      name: isShoulder ? `MantisShoulderLeaf_${side < 0 ? 'L' : 'R'}_${idx}` : `MantisLeafCloakWing_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: true,
      geoKind: isShoulder ? 'armorPlatePauldron' : 'armorWingFin',
      matKey: idx % 4 === 0 ? 'insectGossamerWing' : idx % 3 === 0 ? 'hydraulicBrass' : 'insectEmeraldIridescent',
      baseScale: [0.46, 0.32, 0.62],
      truckPos: [bx, by, bz],
      truckRot: [0.08, side * -0.18, side * -0.24],
      mechaPos: [mx, my, mz],
      mechaRot: isShoulder ? [0, side * 0.18, side * -0.26] : [0.22, side * -0.34, side * 0.42],
      window: [0.26, 0.86],
      hingeArc: [side * 0.36, 0.28, -0.28],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.5, 0.15] },
      limbBinding: isShoulder ? (side < 0 ? 'arm_l' : 'arm_r') : 'torso',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 四条修长三脚架步足前股 -> 刺客窄腰腹与护裙铠
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const legPair = idx % 2; // 0 = mid pair, 1 = hind pair
    const segU = Math.floor(idx / 2) / 89;
    const hipZ = legPair === 0 ? -0.18 : -1.18;

    // Beast: Long angular emerald walking legs arching outward then descending to ground
    const kneeOut = Math.sin(segU * Math.PI * 0.75) * 1.48;
    const bx = side * (0.42 + kneeOut + segU * 0.62);
    const by = Math.max(0.14, 1.38 + Math.sin(segU * Math.PI) * 0.42 - segU * 1.24);
    const bz = hipZ + (legPair === 0 ? 0.35 : -0.78) * segU;

    // Mecha: Slender armored wasp-waist + twin samurai hip tassets (`y = 2.38..3.32m`)
    const phi = ((idx % 8) / 7) * Math.PI;
    const mx = side * (0.14 + Math.sin(phi) * (0.28 + (1 - segU) * 0.16));
    const my = 2.42 + segU * 0.88;
    const mz = Math.cos(phi) * 0.28;

    return {
      name: `MantisStalkWaist_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx % 3 === 0 ? 'hydraulicInnerRod' : 'armorPlateTapered',
      matKey: idx % 4 === 0 ? 'hydraulicBrass' : idx % 2 === 0 ? 'carbonStealth' : 'insectEmeraldIridescent',
      baseScale: [0.36, 0.42, 0.38],
      truckPos: [bx, by, bz],
      truckRot: [0.18, side * 0.24, side * -0.45],
      mechaPos: [mx, my, mz],
      mechaRot: [0, side * 0.2, 0],
      window: [0.30, 0.88],
      hingeArc: [side * 0.26, 0.18, 0.12],
      beastAnim: { gait, role: 'leg', side, limbIndex: legPair, limbsPerSide: 2, segU, pivot: [side * 0.42, 1.32, hipZ] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 四步足胫跗与腹腔骨架 -> 疾风忍者修长战腿与刀锋战靴
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289; // 0 = hip -> 1 = shin/foot
    const legPair = idx % 2;
    const hipZ = legPair === 0 ? -0.18 : -1.18;

    const bx = side * (0.36 + u * 1.65);
    const by = Math.max(0.12, 1.32 + Math.sin(u * Math.PI) * 0.48 - u * 1.18);
    const bz = hipZ + (legPair === 0 ? 0.42 : -0.86) * u;

    // Mecha: Sleek tapered ninja warrior legs (`y = 0.08..2.65m`, stance X = +/-0.62m)
    const ring = ((idx % 10) / 9) * Math.PI * 2;
    const legR = u < 0.45 ? 0.24 : u < 0.88 ? 0.20 : 0.28;
    const mx = side * 0.62 + Math.cos(ring) * legR;
    const my = Math.max(0.08, 2.65 - u * 2.55);
    const mz = Math.sin(ring) * legR + (u > 0.88 ? 0.22 : 0);

    return {
      name: `MantisShinobiLeg_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: u > 0.86 ? 'armorPlateBoot' : u > 0.42 ? 'armorPlateShin' : 'pointedKneeSpire',
      matKey: idx % 5 === 0 ? 'hydraulicBrass' : idx % 3 === 0 ? 'darkGunmetal' : 'insectEmeraldIridescent',
      baseScale: [0.42, 0.48, 0.44],
      truckPos: [bx, by, bz],
      truckRot: [0.16, side * 0.25, side * -0.52],
      mechaPos: [mx, my, mz],
      mechaRot: [0, side * 0.08, 0],
      window: [0.34, 0.92],
      hingeArc: [side * 0.22, 0.16, -0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: legPair, limbsPerSide: 2, segU: u, pivot: [side * 0.42, 1.32, hipZ] },
      limbBinding: side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 倒三角立体复眼螳螂首与长触须 -> 翠刃刺客头盔与金角冠
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isAntenna = idx >= 92;
    const u = isAntenna ? (idx - 92) / 47 : idx / 91;

    // Beast: Signature inverted-triangle praying mantis head + bulging lateral compound eyes + twin whip antennae!
    const bx = isAntenna
      ? side * (0.14 + u * 0.42)
      : side * (0.06 + (1 - u) * 0.36);
    const by = isAntenna
      ? 3.02 + u * 0.78
      : 2.96 - u * 0.38;
    const bz = isAntenna
      ? 1.88 + u * 0.85
      : 1.84 + Math.sin(u * Math.PI) * 0.22;

    // Mecha: Sharp Mantis-Crest Assassin Helm (`y = 5.02..5.58m`)
    const mx = isAntenna ? side * (0.12 + u * 0.38) : side * (0.06 + (idx % 4) * 0.055);
    const my = isAntenna ? 5.36 + u * 0.56 : 5.06 + ((idx % 4) - 1.5) * 0.08;
    const mz = isAntenna ? 0.12 - u * 0.44 : 0.14 + ((idx % 3) - 1) * 0.08;

    return {
      name: `MantisBladeHelm_${i}`,
      isExteriorArmor: true,
      geoKind: isAntenna ? 'cybertronianEarFin' : idx === 0 ? 'helmetDome' : 'helmetCrest',
      matKey: isAntenna ? 'hydraulicBrass' : idx % 3 === 0 ? 'carbonStealth' : 'insectEmeraldIridescent',
      baseScale: isAntenna ? [0.28, 0.52, 0.28] : [0.40, 0.42, 0.40],
      truckPos: [bx, by, bz],
      truckRot: isAntenna ? [-0.45, side * 0.24, side * -0.22] : [0.16, side * 0.18, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isAntenna ? [-0.42, side * 0.18, side * -0.28] : [0, 0, 0],
      window: [0.70, 0.98],
      hingeArc: [side * 0.14, 0.24, 0.14],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, 2.75, 1.65] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 2. 🪲 独角仙皇 · Hercules-Beetle (`i_beetle`)
//    Colossal Golden-Horn Hercules Beetle ⟷ Shogun Horn-Vanguard Tank
// ============================================================================
function buildBeetle2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'beetle_siege';

  // GROUP 1 (`windshield_matrix`, 360): 宽厚前胸背板穹顶 -> 独角将军重装胸堡
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const ring = (idx % 12) / 11;
    const ang = ring * Math.PI;

    // Beast: Heavy armored pronotum shield & under-chassis dome (`y = 0.85..2.32m`, `z = +1.35..-1.65m`)
    const rShell = 0.54 + Math.sin(Math.pow(u, 0.65) * Math.PI) * 0.92;
    const bx = side * Math.max(0.06, Math.sin(ang) * rShell * 0.96);
    const by = 1.24 + Math.cos(ang) * rShell * 0.68;
    const bz = 1.30 - u * 2.95;

    // Mecha: Broad heavily plated Shogun Fortress Chest (`y = 3.02..4.92m`)
    const phi = ((idx % 9) / 8) * Math.PI;
    const rChest = 0.44 + Math.sin(u * Math.PI) * 0.52;
    const mx = side * Math.max(0.08, Math.sin(phi) * rChest);
    const my = 3.02 + (1 - u) * 1.90;
    const mz = Math.cos(phi) * (rChest * 0.84);

    return {
      name: `BeetleFortressTorso_${i}`,
      isExteriorArmor: true,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : i === 2 || i === 6
            ? 'matrixTurbineRing'
            : idx % 3 === 0
              ? 'armorPlateWide'
              : 'armorPlatePauldron',
      matKey:
        i === 0
          ? 'matrixCoreCyan'
          : idx % 4 === 0
            ? 'hydraulicBrass'
            : idx % 3 === 0
              ? 'darkGunmetal'
              : 'insectEmeraldIridescent',
      baseScale: i === 0 ? [0.70, 0.70, 0.70] : [0.62, 0.52, 0.64],
      truckPos: [bx, by, bz],
      truckRot: [0.06, side * 0.14, side * (ang - 1.57) * 0.25],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.06, side * (phi * 0.42 - 0.45), 0],
      window: [0.16, 0.80],
      hingeArc: [side * 0.22, 0.24, 0.18],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 6 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.35, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 2.4米黄金巨型独角仙双角 -> 右手黄金破城角剑 + 左手重炮战臂
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const isUpperHorn = idx < 130;
    const segU = isUpperHorn ? idx / 129 : (idx - 130) / 79;

    // Beast: Iconic giant Hercules Beetle twin pincer horns curving forward + upward!
    let bx: number;
    let by: number;
    let bz: number;
    if (isUpperHorn) {
      // Colossal 2.4m sweeping golden upper thoracic horn with curved tip!
      bx = side * (0.06 + (1 - segU) * 0.18 + (segU > 0.85 ? (segU - 0.85) * 0.65 : 0));
      by = 1.98 + Math.sin(segU * Math.PI * 0.78) * 0.82 - Math.pow(segU, 2.2) * 0.28;
      bz = 1.15 + segU * 2.42;
    } else {
      // Shorter counter-curved lower cephalic pincer horn!
      bx = side * (0.05 + (1 - segU) * 0.14);
      by = 1.16 + Math.pow(segU, 1.6) * 0.72;
      bz = 1.35 + segU * 1.72;
    }

    // Mecha: Mighty Shogun vanguard arms — Right mounts Golden Horn-Breaker Blade, Left mounts Siege Ion Cannon!
    const isBladeAnchor = side === 1 && idx === 96;
    const isCannonAnchor = side === -1 && idx === 96;
    const mx = side * (1.02 + segU * 0.42);
    const my = 4.38 - segU * 1.48;
    const mz = 0.10 + segU * 1.56;

    return {
      name: `BeetleHerculesHornArm_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: true,
      geoKind: isBladeAnchor
        ? 'energonBlade'
        : isCannonAnchor
          ? 'ionCannonBarrel'
          : isUpperHorn
            ? 'armorPlateTapered'
            : 'bumperBeam',
      matKey: isBladeAnchor
        ? 'energonOrange'
        : isCannonAnchor
          ? 'brushedTitanium'
          : isUpperHorn
            ? idx % 4 === 0
              ? 'amberSolarTranslucent'
              : 'hydraulicBrass'
            : 'darkGunmetal',
      baseScale: isBladeAnchor || isCannonAnchor ? [0.64, 0.90, 0.64] : [0.46 * (1.1 - segU * 0.45), 0.46, 0.56],
      truckPos: [bx, by, bz],
      truckRot: [isBladeAnchor || isCannonAnchor ? Math.PI * 0.5 : -0.22 + segU * 0.45, side * 0.1, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.32, side * -0.14, 0],
      window: [0.22, 0.86],
      hingeArc: [side * 0.34, 0.32, 0.26],
      isBladeAnchor,
      isCannonAnchor,
      beastAnim: { gait, role: 'pincer', side, limbIndex: 0, segU, pivot: [0, 1.55, 1.15] },
      limbBinding: side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 对开琉璃绿金甲虫鞘翅 -> 将军双肩重型穹顶甲盾
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = Math.floor(idx / 12) / 19; // 0 = front wing-hinge -> 1 = rounded beetle tail
    const v = (idx % 12) / 11; // 0 = center seam -> 1 = lower lateral edge
    const domeAng = v * Math.PI * 0.58;

    // Beast: Glossy domed twin split Hercules beetle elytra carapace!
    const widthEnv = Math.sin(Math.pow(u, 0.68) * Math.PI) * 1.16 + 0.16;
    const bx = side * (0.07 + Math.sin(domeAng) * widthEnv);
    const by = 1.38 + Math.cos(domeAng) * (0.76 * Math.sin(Math.pow(u, 0.62) * Math.PI) + 0.24);
    const bz = 0.38 - u * 2.75;

    // Mecha: Colossal split-elytra Shogun Fortress Pauldron Shields flanking both shoulders (`x = +/-1.18..1.98m`)!
    const mx = side * (1.06 + Math.sin(domeAng) * 0.88);
    const my = 4.92 - u * 1.55 + Math.cos(domeAng) * 0.28;
    const mz = -0.18 + Math.cos(u * Math.PI) * 0.54;

    return {
      name: `BeetleElytraShield_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: true,
      geoKind: v > 0.78 ? 'armorPlateFender' : 'armorPlatePauldron',
      matKey: v > 0.82 ? 'hydraulicBrass' : idx % 5 === 0 ? 'amberSolarTranslucent' : 'insectEmeraldIridescent',
      baseScale: [0.56, 0.42, 0.62],
      truckPos: [bx, by, bz],
      truckRot: [0.14 * (u - 0.4), side * 0.10, side * -domeAng * 0.72],
      mechaPos: [mx, my, mz],
      mechaRot: [0.12, side * -0.26, side * (-0.34 - v * 0.35)],
      window: [0.24, 0.88],
      hingeArc: [side * 0.55, 0.36, -0.22],
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: u, pivot: [side * 0.38, 1.85, 0.35] },
      limbBinding: side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 六条带刺铁钳甲虫步足股节 -> 重装腰腹与甲裙铠
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const legPair = idx % 3; // 0, 1, 2 (6 stout insect legs!)
    const segU = Math.floor(idx / 3) / 59;
    const legZ = 0.72 - legPair * 1.02;

    const bx = side * (0.78 + segU * 1.24);
    const by = Math.max(0.14, 1.05 + Math.sin(segU * Math.PI) * 0.32 - segU * 0.90);
    const bz = legZ + (legPair === 0 ? 0.45 : legPair === 2 ? -0.52 : 0) * segU;

    // Mecha: Heavy Shogun waist armor & hip skirts (`y = 2.38..3.18m`)
    const phi = ((idx % 8) / 7) * Math.PI;
    const mx = side * (0.20 + Math.sin(phi) * 0.56);
    const my = 2.40 + segU * 0.78;
    const mz = Math.cos(phi) * 0.46;

    return {
      name: `BeetleShogunWaist_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx % 3 === 0 ? 'armorPlateWide' : 'chassisRailBeam',
      matKey: idx % 4 === 0 ? 'hydraulicBrass' : 'darkGunmetal',
      baseScale: [0.46, 0.44, 0.46],
      truckPos: [bx, by, bz],
      truckRot: [0.16, side * 0.2, side * -0.45],
      mechaPos: [mx, my, mz],
      mechaRot: [0, side * 0.22, 0],
      window: [0.30, 0.88],
      hingeArc: [side * 0.24, 0.16, 0.12],
      beastAnim: { gait, role: 'leg', side, limbIndex: legPair, limbsPerSide: 3, segU, pivot: [side * 0.78, 1.02, legZ] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 甲虫六足胫棘与底盘重梁 -> 泰坦重装战腿与攻城铁靴
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;
    const legPair = idx % 3;
    const legZ = 0.72 - legPair * 1.02;

    const bx = side * (0.72 + u * 1.38);
    const by = Math.max(0.12, 0.98 + Math.sin(u * Math.PI) * 0.34 - u * 0.86);
    const bz = legZ + (legPair === 0 ? 0.50 : legPair === 2 ? -0.58 : 0) * u;

    // Mecha: Massive armored Shogun greave pillars (`y = 0.08..2.66m`, stance X = +/-0.76m)
    const ring = ((idx % 10) / 9) * Math.PI * 2;
    const legR = u < 0.45 ? 0.38 : u < 0.85 ? 0.34 : 0.46;
    const mx = side * 0.76 + Math.cos(ring) * legR;
    const my = Math.max(0.08, 2.66 - u * 2.58);
    const mz = Math.sin(ring) * legR + (u > 0.84 ? 0.26 : 0);

    return {
      name: `BeetleTankLeg_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: u > 0.82 ? 'armorPlateBoot' : u > 0.40 ? 'armorPlateShin' : 'armorPlateFender',
      matKey: idx % 5 === 0 ? 'hydraulicBrass' : idx % 2 === 0 ? 'insectEmeraldIridescent' : 'darkGunmetal',
      baseScale: [0.54, 0.54, 0.54],
      truckPos: [bx, by, bz],
      truckRot: [0.12, side * 0.2, side * -0.50],
      mechaPos: [mx, my, mz],
      mechaRot: [0, side * 0.08, 0],
      window: [0.34, 0.92],
      hingeArc: [side * 0.20, 0.16, -0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: legPair, limbsPerSide: 3, segU: u, pivot: [side * 0.78, 1.02, legZ] },
      limbBinding: side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 甲虫重甲头颅 -> 独角仙皇黄金独角武士兜
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isCrestHorn = idx >= 76;
    const u = isCrestHorn ? (idx - 76) / 63 : idx / 75;

    const bx = side * (0.10 + (idx % 4) * 0.08);
    const by = 1.28 + ((idx % 4) - 1.5) * 0.10;
    const bz = 1.38 + (idx / 139) * 0.36;

    // Mecha: Iconic Kabuto Shogun Helmet crowned with a soaring golden Hercules rhinoceros V-horn!
    const mx = isCrestHorn ? side * (0.04 + u * 0.38) : side * (0.08 + (idx % 4) * 0.07);
    const my = isCrestHorn ? 5.38 + u * 0.72 : 5.04 + ((idx % 4) - 1.5) * 0.09;
    const mz = isCrestHorn ? 0.24 + u * 0.32 : 0.16 + ((idx % 3) - 1) * 0.09;

    return {
      name: `HerculesBeetleHelm_${i}`,
      isExteriorArmor: true,
      geoKind: isCrestHorn ? 'helmetCrest' : idx === 0 ? 'helmetDome' : 'armorPlateTapered',
      matKey: isCrestHorn ? 'hydraulicBrass' : idx % 3 === 0 ? 'darkGunmetal' : 'insectEmeraldIridescent',
      baseScale: isCrestHorn ? [0.40, 0.56, 0.42] : [0.46, 0.46, 0.46],
      truckPos: [bx, by, bz],
      truckRot: [0.12, side * 0.14, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isCrestHorn ? [0.22, side * 0.16, side * -0.32] : [0, 0, 0],
      window: [0.72, 0.98],
      hingeArc: [side * 0.14, 0.24, 0.14],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, 1.55, 1.15] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 3. 🪰 苍翼蜻蜓 · Mach-Dragonfly (`i_dragonfly`) — Stratosphere Sky Flyer!
//    6.8m Four-Winged Supersonic Giant Dragonfly ⟷ Razor-V Reverse-Joint Jet-Valkyrie Lancer
// ============================================================================
function buildDragonfly2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'dragonfly_hover';

  // GROUP 1 (`windshield_matrix`, 360): 苍蓝金属流线胸舱 -> 倒三角尖锐超音速战机V型胸甲与双背进气道
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const ring = (idx % 12) / 11;
    const ang = ring * Math.PI;

    // Beast: Compact muscular dragonfly thorax suspended mid-air (`y = 2.45m`, `z = +1.35..+0.05m`)
    const rThorax = 0.26 + Math.sin(u * Math.PI) * 0.42;
    const bx = side * Math.max(0.05, Math.sin(ang) * rThorax * 0.85);
    const by = 2.48 + Math.cos(ang) * rThorax * 0.88;
    const bz = 1.38 - u * 1.48;

    // Mecha: Sharp angular fighter-jet V-tapered fuselage chest (broad razor shoulders +/-0.94m -> ultra-narrow waist +/-0.20m!)
    const isShoulderIntake = idx < 42;
    const isDorsalSpine = idx >= 142;
    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    let scale: [number, number, number];

    if (i === 0) {
      // Radiant exposed cobalt-cyan turbine core centered on prow chest
      mx = 0;
      my = 4.38;
      mz = 0.46;
      mRot = [0.22, 0, 0];
      scale = [0.56, 0.56, 0.56];
    } else if (isShoulderIntake) {
      // Swept forward supersonic jet intake shoulder blades (`x = +/-0.52..0.98m`)
      const sU = idx / 41;
      mx = side * (0.42 + sU * 0.56);
      my = 4.68 + Math.sin(sU * Math.PI * 0.7) * 0.24 - sU * 0.14;
      mz = 0.28 - sU * 0.48 + ((idx % 3) - 1) * 0.09;
      mRot = [-0.26, side * -0.32, side * (0.34 - sU * 0.22)];
      scale = [0.36, 0.28, 0.46];
    } else if (isDorsalSpine) {
      // Twin swept dorsal jet-turbine afterburner nacelles on upper back
      const dU = (idx - 142) / 37;
      mx = side * (0.18 + (idx % 3) * 0.11);
      my = 4.72 - dU * 1.18;
      mz = -0.32 - Math.sin(dU * Math.PI) * 0.28;
      mRot = [-0.24, side * 0.14, 0];
      scale = [0.30, 0.36, 0.44];
    } else {
      // Razor V-tapered jet fuselage chest (`h = 0` at slim waist -> `h = 1` at broad angled prow!)
      const cIdx = idx - 42;
      const h = 1.0 - Math.floor(cIdx / 5) / 19; // 1 = top chest, 0 = slim waist
      const wSlot = (cIdx % 5) / 4; // 0 = center keel prow -> 1 = sharp side rib
      const halfSpan = 0.18 + Math.pow(h, 0.85) * 0.52;
      mx = side * (0.04 + wSlot * halfSpan);
      my = 3.24 + h * 1.56;
      // Forward angular jet nose-keel ridge at center, swept back at ribs
      mz = (0.44 - wSlot * 0.58) * (0.48 + 0.52 * h) + (wSlot > 0.7 ? -0.14 : 0);
      mRot = [0.16 - h * 0.12, side * (0.58 * wSlot - 0.12), side * -0.18 * h];
      scale = [0.34, 0.34, 0.38];
    }

    return {
      name: `DragonflyThorax_${i}`,
      isExteriorArmor: true,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : i === 2 || i === 6
            ? 'matrixTurbineRing'
            : isShoulderIntake
              ? 'armorWingFin'
              : isDorsalSpine
                ? 'pointedKneeSpire'
                : 'armorPlateTapered',
      matKey:
        i === 0
          ? 'matrixCoreCyan'
          : isShoulderIntake && idx % 3 === 0
            ? 'silverClearcoat'
            : idx % 4 === 0
              ? 'insectEmeraldIridescent'
              : idx % 2 === 0
                ? 'royalBlueClearcoat'
                : 'oceanicCobalt',
      baseScale: scale,
      truckPos: [bx, by, bz],
      truckRot: [-0.14, side * 0.14, side * (ang - 1.57) * 0.22],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.16, 0.80],
      hingeArc: [side * 0.20, 0.24, 0.16],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 6 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 2.48, 0.65] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 3.8米十节苍蓝长针尾腹 -> 非对称女武神右臂3.4米超音速骑枪 + 左臂菱形雷达翼盾炮
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const segU = idx / 209;
    const ring = (idx % 6) / 5;
    const ang = ring * Math.PI;

    // Beast: Signature 3.8m needle-slender 10-segment sapphire-emerald dragonfly tail (`z = 0.0 -> -3.8m`)!
    const segPulse = 1.0 + Math.sin(segU * Math.PI * 10.0) * 0.14;
    const rTail = (0.24 - segU * 0.10) * segPulse;
    const bx = side * Math.max(0.04, Math.sin(ang) * rTail);
    const by = 2.42 - segU * 0.28 + Math.cos(ang) * rTail;
    const bz = -0.06 - segU * 3.74;

    // Mecha: Dramatic ASYMMETRIC Jousting Valkyrie Arms!
    // Right arm (`side === 1`): Bent elbow gripping a colossal 3.4m forward Sapphire Needle-Lance!
    // Left arm (`side === -1`): Swept combat-guard forearm mounting a wide Diamond Aegis Radar-Vane Shield + Rail-Blaster!
    const isBladeAnchor = side === 1 && idx === 196;
    const isCannonAnchor = side === -1 && idx === 182;

    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    let scale: [number, number, number];
    let limbBind: 'arm_l' | 'arm_r' | 'forearm_l' | 'forearm_r';

    if (side === 1) {
      if (segU < 0.28) {
        // Right upper arm angled out-down to poised jousting elbow
        const t = segU / 0.28;
        const rOff = (idx % 4) - 1.5;
        mx = 0.88 + t * 0.26 + Math.cos(rOff * 1.4) * 0.09;
        my = 4.54 - t * 0.72;
        mz = 0.04 + t * 0.22 + Math.sin(rOff * 1.4) * 0.09;
        mRot = [0.22, -0.18, -0.26];
        scale = [0.28, 0.30, 0.32];
        limbBind = 'arm_r';
      } else {
        // Colossal forward 3.4m Supersonic Needle-Lance + forearm guard (`z = +0.26 -> +3.46m`)!
        const lU = (segU - 0.28) / 0.72;
        const lanceR = (1.0 - lU * 0.78) * 0.16;
        const isGuard = lU > 0.12 && lU < 0.24;
        const lAng = ((idx % 6) / 6) * Math.PI * 2;
        mx = 1.12 - lU * 0.16 + Math.cos(lAng) * (isGuard ? 0.34 : lanceR);
        my = 3.82 + lU * 0.18 + Math.sin(lAng) * (isGuard ? 0.30 : lanceR);
        mz = 0.26 + lU * 3.18;
        mRot = [Math.PI * 0.48, -0.05, 0];
        scale = isBladeAnchor ? [0.54, 0.96, 0.54] : isGuard ? [0.34, 0.32, 0.42] : [0.26, 0.44, 0.28];
        limbBind = 'forearm_r';
      }
    } else {
      if (segU < 0.36) {
        // Left arm angled back-out in high-speed aerial counter-balance stance
        const t = segU / 0.36;
        mx = -0.88 - t * 0.34;
        my = 4.52 - t * 0.84;
        mz = -0.06 + t * 0.24;
        mRot = [0.28, 0.24, 0.32];
        scale = [0.28, 0.30, 0.32];
        limbBind = 'arm_l';
      } else {
        // Diamond Aegis Radar-Vane Wing Shield & underslung rail-blaster on left forearm!
        const sU = (segU - 0.36) / 0.64; // 0..1 across diamond shield surface
        const sRow = ((idx % 7) / 6) - 0.5; // -0.5..+0.5 width
        const diamondW = 0.14 + Math.sin(sU * Math.PI) * 0.64;
        mx = -1.24 - Math.sin(sU * Math.PI) * 0.14 + sRow * 0.16;
        my = 3.68 + sRow * diamondW * 1.55;
        mz = -0.26 + sU * 1.62;
        mRot = [0.06, 0.34, 0.18];
        scale = isCannonAnchor ? [0.52, 0.82, 0.52] : [0.26, 0.36, 0.42];
        limbBind = 'forearm_l';
      }
    }

    return {
      name: `DragonflyNeedleTail_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: true,
      geoKind: isBladeAnchor
        ? 'energonBlade'
        : isCannonAnchor
          ? 'ionCannonBarrel'
          : side === 1 && segU >= 0.28
            ? 'pointedKneeSpire'
            : side === -1 && segU >= 0.36
              ? 'armorWingFin'
              : 'armorPlateTapered',
      matKey: isBladeAnchor
        ? 'opticCyan'
        : isCannonAnchor
          ? 'silverClearcoat'
          : side === 1 && segU > 0.78
            ? 'opticCyan'
            : side === -1 && segU > 0.36 && idx % 4 === 0
              ? 'silverClearcoat'
              : Math.floor(segU * 10) % 2 === 0
                ? 'royalBlueClearcoat'
                : 'insectEmeraldIridescent',
      baseScale: scale,
      truckPos: [bx, by, bz],
      truckRot: [isBladeAnchor || isCannonAnchor ? Math.PI * 0.5 : 0.05, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.22, 0.88],
      hingeArc: [side * 0.36, 0.26, 0.34],
      isBladeAnchor,
      isCannonAnchor,
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU, pivot: [0, 2.42, -0.06] },
      limbBinding: limbBind,
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 四片6.8米脉络半透纱翼 -> 背部锐角四翼X阵超音速推进翼
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const wingPair = idx % 2; // 0 = Forewing (+0.92z), 1 = Hindwing (+0.32z)
    const segStep = Math.floor(idx / 2); // 0..119
    const spanU = Math.floor(segStep / 4) / 29; // 0 = root -> 1 = 3.4m wingtip!
    const chordV = ((segStep % 4) / 3) - 0.5; // -0.5..+0.5 across wing chord

    const rootZ = wingPair === 0 ? 0.92 : 0.32;
    const chordWidth = (0.36 + Math.sin(Math.pow(spanU, 0.65) * Math.PI) * 0.44) * (wingPair === 1 ? 1.18 : 1.0);
    // Beast: Wide 6.8m four-wing dragonfly gossamer span!
    const bx = side * (0.28 + spanU * 3.16);
    const by = 2.74 + (wingPair === 0 ? 0.14 : -0.04) + Math.sin(spanU * Math.PI * 0.65) * 0.16;
    const bz = rootZ + (wingPair === 0 ? 0.26 : -0.34) * spanU + chordV * chordWidth;

    // Mecha: Razor swept-back Four-Wing X-Foil Interceptor Array with crisp dihedral!
    const xAngle = wingPair === 0 ? 0.48 : -0.36;
    const rWing = 0.28 + spanU * (wingPair === 0 ? 3.05 : 2.55);
    const mx = side * (0.30 + Math.cos(xAngle) * rWing);
    const my = 4.44 + Math.sin(xAngle) * rWing + chordV * 0.22;
    const mz = -0.36 - spanU * (wingPair === 0 ? 0.92 : 0.68) - wingPair * 0.14;

    return {
      name: `DragonflyGossamerWing_${side < 0 ? 'L' : 'R'}_${wingPair}_${segStep}`,
      isExteriorArmor: true,
      geoKind: chordV > 0.25 ? 'chassisRailBeam' : 'armorWingFin',
      matKey: chordV > 0.25 ? 'silverClearcoat' : 'insectGossamerWing',
      baseScale: [0.54, 0.24, 0.48],
      truckPos: [bx, by, bz],
      truckRot: [0, side * (wingPair === 0 ? -0.10 : 0.14), 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.14, side * -0.32, side * xAngle],
      window: [0.24, 0.88],
      hingeArc: [side * 0.48, 0.34, -0.30],
      beastAnim: { gait, role: 'wing', side, limbIndex: wingPair, segU: spanU, pivot: [side * 0.28, 2.74, rootZ] },
      limbBinding: 'torso',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 悬停收束捕猎六足 -> 蜂腰核心 + 双侧超音速尾翼稳定舵与矢量喷口
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const legPair = idx % 3;
    const segU = Math.floor(idx / 3) / 59;

    // Beast: Tucked predatory basket legs hanging cleanly under dragonfly thorax
    const bx = side * (0.24 + Math.sin(segU * Math.PI) * 0.26);
    const by = 2.18 - segU * 0.72;
    const bz = 1.18 - legPair * 0.34 + segU * 0.32;

    // Mecha: Ultra-slim mechanical waist (first 40%) + twin swept hip fighter-jet stabilizer tailplanes (60%)!
    const isHipTailplane = idx >= 72;
    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    let scale: [number, number, number];

    if (!isHipTailplane) {
      const wU = idx / 71;
      const phi = ((idx % 6) / 5) * Math.PI;
      mx = side * (0.06 + Math.sin(phi) * 0.17);
      my = 2.66 + wU * 0.66;
      mz = Math.cos(phi) * 0.19;
      mRot = [0, side * 0.22, 0];
      scale = [0.26, 0.30, 0.26];
    } else {
      // Swept-back horizontal Valkyrie hip stabilizer fins & thruster pods (`x = +/-0.32..1.28m, z = -0.10..-1.35m`)!
      const tU = (idx - 72) / 107;
      const row = ((idx % 4) / 3) - 0.5;
      mx = side * (0.28 + tU * 1.02);
      my = 2.86 - tU * 0.44 + row * 0.12;
      mz = -0.14 - tU * 1.24 + row * 0.18;
      mRot = [0.22, side * -0.46, side * -0.28];
      scale = [0.36, 0.24, 0.44];
    }

    return {
      name: `DragonflyHoverWaist_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isHipTailplane ? 'armorWingFin' : idx % 3 === 0 ? 'hydraulicInnerRod' : 'armorPlateTapered',
      matKey: isHipTailplane
        ? idx % 4 === 0
          ? 'silverClearcoat'
          : 'royalBlueClearcoat'
        : 'darkGunmetal',
      baseScale: scale,
      truckPos: [bx, by, bz],
      truckRot: [0.35, side * 0.18, side * -0.22],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.28, 0.88],
      hingeArc: [side * 0.22, 0.18, 0.12],
      beastAnim: { gait, role: 'body', side, limbIndex: legPair, segU, pivot: [0, 2.48, 0.65] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 胸腹气动内骨与尾节稳定翼 -> 逆关节鸟足/女武神高机动喷射战腿 (绝非两根直筒管!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;

    const bx = side * (0.14 + Math.sin(u * Math.PI) * 0.22);
    const by = 2.34 - Math.sin(u * Math.PI) * 0.20;
    const bz = 0.85 - u * 3.35;

    // Mecha: Crisp DIGITIGRADE REVERSE-JOINT JET-VALKYRIE LEGS in wide aerodynamic A-stance!
    // Segment A (`u < 0.38`): Forward-swept sleek thigh (`z: 0.0 -> +0.48m, x: +/-0.32 -> +/-0.74m`)
    // Segment B (`0.38..0.78`): Backward-angled reverse-joint calf + rear jet thruster vane (`z: +0.48 -> -0.44m`)
    // Segment C (`0.78..1.0`): Forward-pointed hovering talon-spur sabaton (`z: -0.44 -> +0.42m, y >= 0.22m`)
    const ring = ((idx % 8) / 8) * Math.PI * 2;
    let cx: number;
    let cy: number;
    let cz: number;
    let rLeg: number;
    let mRot: [number, number, number];
    let limbBind: 'leg_l' | 'leg_r' | 'shin_l' | 'shin_r';

    if (u < 0.38) {
      const t = u / 0.38;
      cx = side * (0.30 + t * 0.44);
      cy = 2.86 - t * 0.86;
      cz = 0.02 + t * 0.48;
      rLeg = 0.17 - t * 0.03;
      mRot = [-0.46, side * 0.14, side * -0.18];
      limbBind = side < 0 ? 'leg_l' : 'leg_r';
    } else if (u < 0.78) {
      const t = (u - 0.38) / 0.40;
      cx = side * (0.74 + t * 0.18);
      cy = 2.00 - t * 1.14;
      cz = 0.50 - t * 0.94;
      rLeg = 0.15 + Math.sin(t * Math.PI) * 0.05;
      mRot = [0.62, side * 0.08, side * -0.08];
      limbBind = side < 0 ? 'shin_l' : 'shin_r';
    } else {
      const t = (u - 0.78) / 0.22;
      cx = side * (0.92 - t * 0.06);
      cy = 0.86 - t * 0.58;
      cz = -0.44 + t * 0.86;
      rLeg = 0.13 * (1.0 - t * 0.35);
      mRot = [-0.52, side * 0.08, 0];
      limbBind = side < 0 ? 'shin_l' : 'shin_r';
    }

    const mx = cx + Math.cos(ring) * rLeg;
    const my = Math.max(0.22, cy);
    const mz = cz + Math.sin(ring) * rLeg;

    return {
      name: `DragonflyAeroLeg_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: u > 0.78 ? 'pointedKneeSpire' : u > 0.38 ? 'armorPlateShin' : 'armorPlateTapered',
      matKey:
        u > 0.76 && idx % 3 === 0
          ? 'opticCyan'
          : idx % 5 === 0
            ? 'silverClearcoat'
            : idx % 3 === 0
              ? 'insectEmeraldIridescent'
              : 'royalBlueClearcoat',
      baseScale: [0.28, 0.36, 0.30],
      truckPos: [bx, by, bz],
      truckRot: [0, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.34, 0.92],
      hingeArc: [side * 0.20, 0.16, -0.14],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, 2.42, -0.06] },
      limbBinding: limbBind,
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 360°球形复眼苍蓝头舱 -> 苍翼王牌飞行员尖锐流线头盔
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const u = idx / 139;
    const ang = ((idx % 10) / 9) * Math.PI;

    // Beast: Bulbous wrap-around compound-eye dragonfly helmet dome (`z = +1.72m`)
    const rEye = 0.20 + Math.sin(u * Math.PI) * 0.28;
    const bx = side * (0.10 + Math.sin(ang) * rEye);
    const by = 2.58 + Math.cos(ang) * rEye * 0.92;
    const bz = 1.68 + Math.sin(u * Math.PI) * 0.26;

    // Mecha: Swept Fighter-Ace Valkyrie Helmet with twin backwards-raked silver Pitot V-fins (`y = 5.04..5.78m`)
    const isFin = idx >= 90;
    const fU = isFin ? (idx - 90) / 49 : u;
    const mx = isFin ? side * (0.15 + fU * 0.30) : side * (0.04 + (idx % 4) * 0.052);
    const my = isFin ? 5.26 + fU * 0.44 : 5.08 + ((idx % 4) - 1.5) * 0.075;
    const mz = isFin ? 0.14 - fU * 0.56 : 0.22 + ((idx % 3) - 1) * 0.08;

    return {
      name: `MachDragonflyHelm_${i}`,
      isExteriorArmor: true,
      geoKind: isFin ? 'cybertronianEarFin' : idx === 0 ? 'helmetDome' : 'helmetCrest',
      matKey: isFin ? 'silverClearcoat' : idx % 3 === 0 ? 'insectEmeraldIridescent' : 'royalBlueClearcoat',
      baseScale: isFin ? [0.24, 0.44, 0.26] : [0.36, 0.38, 0.38],
      truckPos: [bx, by, bz],
      truckRot: [0.10, side * 0.2, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isFin ? [-0.52, side * 0.20, side * -0.26] : [0, 0, 0],
      window: [0.70, 0.98],
      hingeArc: [side * 0.14, 0.24, 0.14],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, 2.48, 1.38] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 4. 🐝 雷霆虎头蜂 · Hornet-Stinger (`i_hornet`) — Stratosphere Sky Flyer!
//    Black-and-Amber Giant Asian Hornet ⟷ Hunched Spiked Assassin with Arched Wasp-Tail & Dual Piledriver Stingers
// ============================================================================
function buildHornet2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'hornet_buzz';

  // GROUP 1 (`windshield_matrix`, 360): 蜂胸黑金装甲壳 -> 前倾俯冲虎头蜂猎手重肩甲与蜂刺背脊
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const ring = (idx % 12) / 11;
    const ang = ring * Math.PI;

    // Beast: Muscular arched hornet thorax (`y = 2.45m`, `z = +1.35..-0.25m`)
    const rThorax = 0.28 + Math.sin(u * Math.PI) * 0.48;
    const bx = side * Math.max(0.05, Math.sin(ang) * rThorax * 0.88);
    const by = 2.48 + Math.cos(ang) * rThorax * 0.92;
    const bz = 1.32 - u * 1.56;

    // Mecha: Forward-hunched triangular Hornet Assassin cuirass + colossal spiked horn-pauldrons (`x = +/-0.88..1.42m`)!
    const isHornPauldron = idx < 64;
    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    let scale: [number, number, number];

    if (i === 0) {
      mx = 0;
      my = 4.24;
      mz = 0.56;
      mRot = [0.28, 0, 0];
      scale = [0.58, 0.58, 0.58];
    } else if (isHornPauldron) {
      // Dramatic flared black-and-amber spiked shoulder horn pauldrons towering above shoulders!
      const pU = idx / 63;
      const tier = ((idx % 4) / 3) - 0.5;
      mx = side * (0.68 + pU * 0.74);
      my = 4.38 + Math.sin(pU * Math.PI * 0.85) * 0.68 + tier * 0.16;
      mz = 0.24 - pU * 0.34 + tier * 0.22;
      mRot = [0.22, side * -0.28, side * (0.58 - pU * 0.32)];
      scale = [0.38, 0.34, 0.42];
    } else {
      // Forward-hunched wasp-predator triangular ribcage tapering sharply to narrow petiole waist!
      const cIdx = idx - 64;
      const h = Math.max(0, Math.min(1, 1.0 - Math.floor(cIdx / 5) / 23)); // 1 = hunched upper chest -> 0 = slim waist
      const wSlot = (cIdx % 5) / 4;
      const chestHalfW = 0.16 + Math.pow(h, 0.9) * 0.54;
      mx = side * (0.04 + wSlot * chestHalfW);
      my = 3.06 + h * 1.62;
      // Forward predatory hunch (`+0.34m` forward lean at chest!)
      mz = 0.18 + h * 0.32 - wSlot * 0.54;
      mRot = [0.28, side * (0.50 * wSlot - 0.14), side * -0.14];
      scale = [0.36, 0.34, 0.38];
    }

    return {
      name: `HornetStrikerChest_${i}`,
      isExteriorArmor: true,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : i === 2 || i === 6
            ? 'matrixTurbineRing'
            : isHornPauldron
              ? 'pointedKneeSpire'
              : idx % 3 === 0
                ? 'armorPlatePauldron'
                : 'armorPlateTapered',
      matKey:
        i === 0
          ? 'energonOrange'
          : isHornPauldron && idx % 2 === 0
            ? 'bumblebeeYellow'
            : idx % 4 === 0
              ? 'bumblebeeYellow'
              : idx % 3 === 0
                ? 'hazardStripeCoat'
                : 'carbonStealth',
      baseScale: scale,
      truckPos: [bx, by, bz],
      truckRot: [-0.10, side * 0.14, side * (ang - 1.57) * 0.22],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.16, 0.80],
      hingeArc: [side * 0.22, 0.24, 0.16],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 6 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 2.48, 0.5] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 黑黄条纹弯弧蜂腹与毒针 -> 机甲背后弯弧毒尾腹甲(40%) + 双腕反握毒刺打桩臂(60%)!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const segU = idx / 209;
    const ring = (idx % 10) / 9;
    const ang = ring * Math.PI;

    // Beast: Signature pinched wasp-waist expanding into curved black-and-amber striped abdomen + needle stinger!
    const isStinger = segU > 0.84;
    const abdR = isStinger
      ? Math.max(0.05, (1.0 - (segU - 0.84) / 0.16) * 0.18)
      : 0.12 + Math.sin(Math.pow(segU / 0.84, 0.72) * Math.PI) * 0.76;
    const curveDrop = Math.pow(segU, 1.85) * 1.18;
    const bx = side * Math.max(0.03, Math.sin(ang) * abdR * 0.92);
    const by = 2.34 - curveDrop + Math.cos(ang) * abdR * 0.88;
    const bz = -0.34 - segU * 2.55;

    // Bold 6-band alternating yellow-amber & carbon hornet abdomen stripes!
    const stripeBand = Math.floor(segU * 11) % 2 === 0;

    // Mecha:
    //  - First 84/210 per side (`idx < 84`): Iconic ARCHED STRIPED HORNET ABDOMEN-TAIL extending out behind lower back (`z = -0.25..-2.35m`) with glowing orange venom stinger tip!
    //  - Remaining 126/210 per side (`idx >= 84`): Flexed wide-elbow assassin arms converging into DUAL TWIN STINGER PILEDRIVER GAUNTLETS!
    const isMechaTail = idx < 84;
    const isBladeAnchor = side === 1 && idx === 196;
    const isCannonAnchor = side === -1 && idx === 196;

    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    let scale: [number, number, number];
    let limbBind: 'torso' | 'arm_l' | 'arm_r' | 'forearm_l' | 'forearm_r';

    if (isMechaTail) {
      const tU = idx / 83;
      const tAng = ((idx % 8) / 7) * Math.PI;
      const isTailBarb = tU > 0.80;
      const tailR = isTailBarb
        ? Math.max(0.04, (1.0 - (tU - 0.80) / 0.20) * 0.16)
        : 0.14 + Math.sin(Math.pow(tU / 0.80, 0.78) * Math.PI) * 0.42;
      // Arches gracefully UP out of lower back then curls downward like a threatening wasp abdomen!
      const archY = 2.86 + Math.sin(tU * Math.PI * 0.95) * 0.78 - Math.pow(tU, 2.2) * 0.62;
      mx = side * Math.max(0.03, Math.sin(tAng) * tailR * 0.88);
      my = archY + Math.cos(tAng) * tailR * 0.85;
      mz = -0.26 - tU * 2.15;
      mRot = [0.45 * tU - 0.25, side * 0.10, 0];
      scale = isTailBarb ? [0.28, 0.48, 0.28] : [0.34, 0.34, 0.38];
      limbBind = 'torso';
    } else {
      const aU = (idx - 84) / 125; // 0 = shoulder -> 0.42 = flared elbow -> 1.0 = converging stinger piledriver tip!
      if (aU < 0.42) {
        const t = aU / 0.42;
        const rAng = ((idx % 5) / 5) * Math.PI * 2;
        mx = side * (1.02 + t * 0.36) + Math.cos(rAng) * 0.11;
        my = 4.34 - t * 0.82;
        mz = 0.12 - t * 0.18 + Math.sin(rAng) * 0.11;
        mRot = [0.32, side * -0.22, side * -0.44];
        scale = [0.30, 0.32, 0.32];
        limbBind = side < 0 ? 'arm_l' : 'arm_r';
      } else {
        // Converging inward-angled Twin Hornet Stinger Piledriver Gauntlets!
        const t = (aU - 0.42) / 0.58;
        const rAng = ((idx % 6) / 6) * Math.PI * 2;
        const gR = (1.0 - t * 0.68) * 0.18;
        mx = side * (1.38 - t * 0.58) + Math.cos(rAng) * gR;
        my = 3.52 - t * 0.38 + Math.sin(rAng) * gR;
        mz = -0.06 + t * 1.92;
        mRot = [Math.PI * 0.44, side * -0.28, side * 0.12];
        scale = isBladeAnchor || isCannonAnchor ? [0.54, 0.88, 0.54] : [0.30, 0.42, 0.32];
        limbBind = side < 0 ? 'forearm_l' : 'forearm_r';
      }
    }

    const mechaTailStripe = Math.floor((idx / 83) * 7) % 2 === 0;
    const isTailBarbNow = isMechaTail && idx > 67;

    return {
      name: isStinger
        ? `HornetVenomStinger_${side < 0 ? 'L' : 'R'}_${idx}`
        : isMechaTail
          ? `HornetTailAbdomen_${side < 0 ? 'L' : 'R'}_${idx}`
          : `HornetStripedAbdomen_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: true,
      geoKind: isBladeAnchor
        ? 'energonBlade'
        : isCannonAnchor
          ? 'ionCannonBarrel'
          : isStinger || isTailBarbNow || (!isMechaTail && idx > 165)
            ? 'pointedKneeSpire'
            : 'armorPlateTapered',
      matKey: isBladeAnchor || isTailBarbNow
        ? 'energonOrange'
        : isCannonAnchor
          ? 'brushedTitanium'
          : isStinger
            ? 'hydraulicBrass'
            : (isMechaTail ? mechaTailStripe : stripeBand)
              ? 'bumblebeeYellow'
              : 'carbonStealth',
      baseScale: scale,
      truckPos: [bx, by, bz],
      truckRot: [isBladeAnchor || isCannonAnchor ? Math.PI * 0.5 : 0.42 * segU, side * 0.12, 0],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.22, 0.88],
      hingeArc: [side * 0.40, 0.28, 0.30],
      isBladeAnchor,
      isCannonAnchor,
      beastAnim: { gait, role: 'stinger_tail', side, limbIndex: 0, segU, pivot: [0, 2.34, -0.34] },
      limbBinding: limbBind,
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 四片高频振翅琥珀纱翼 -> 高上反V字锐利蜂翼推进阵 (高耸V角，区别于蜻蜓X翼!)
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const wingPair = idx % 2; // 0 = forewing, 1 = smaller hindwing
    const segStep = Math.floor(idx / 2);
    const spanU = Math.floor(segStep / 4) / 29;
    const chordV = ((segStep % 4) / 3) - 0.5;

    const wingLen = wingPair === 0 ? 2.68 : 1.92;
    const rootZ = wingPair === 0 ? 0.78 : 0.34;
    const bx = side * (0.34 + spanU * wingLen);
    const by = 2.74 + spanU * 0.42 + (wingPair === 0 ? 0.12 : -0.06);
    const bz = rootZ - spanU * 1.15 + chordV * (0.48 * Math.sin(Math.pow(spanU, 0.7) * Math.PI) + 0.16);

    // Mecha: Steep upward-swept V-angle predator hornet wings (+52° / +14°), narrow and fierce!
    const sweepAng = wingPair === 0 ? 0.92 : 0.24;
    const rWing = 0.32 + spanU * (wingPair === 0 ? 2.62 : 1.78);
    const mx = side * (0.38 + Math.cos(sweepAng) * rWing);
    const my = 4.46 + Math.sin(sweepAng) * rWing;
    const mz = -0.34 - spanU * 0.92 - wingPair * 0.16;

    return {
      name: `HornetBuzzWing_${side < 0 ? 'L' : 'R'}_${wingPair}_${segStep}`,
      isExteriorArmor: true,
      geoKind: chordV > 0.25 ? 'chassisRailBeam' : 'armorWingFin',
      matKey: chordV > 0.25 ? 'hydraulicBrass' : idx % 4 === 0 ? 'amberSolarTranslucent' : 'insectGossamerWing',
      baseScale: [0.46, 0.24, 0.44],
      truckPos: [bx, by, bz],
      truckRot: [0.12, side * 0.36, side * 0.16],
      mechaPos: [mx, my, mz],
      mechaRot: [0.22, side * -0.34, side * sweepAng],
      window: [0.24, 0.88],
      hingeArc: [side * 0.44, 0.30, -0.28],
      beastAnim: { gait, role: 'wing', side, limbIndex: wingPair, segU: spanU, pivot: [side * 0.34, 2.74, rootZ] },
      limbBinding: 'torso',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 蜂腰连接节与悬停六足 -> 极细机械蜂腰 + 警示条纹侧翼裙甲
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const legPair = idx % 3;
    const segU = Math.floor(idx / 3) / 59;

    const bx = side * (0.32 + Math.sin(segU * Math.PI) * 0.42);
    const by = 2.12 - segU * 0.96;
    const bz = 0.92 - legPair * 0.56 - segU * 0.24;

    // Mecha: Pinched hornet petiole waist (`±0.16m`) + flared black-amber side armor tassets!
    const isTasset = idx >= 90;
    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    if (!isTasset) {
      const wU = idx / 89;
      const phi = ((idx % 6) / 5) * Math.PI;
      mx = side * (0.05 + Math.sin(phi) * 0.16);
      my = 2.54 + wU * 0.66;
      mz = 0.08 + Math.cos(phi) * 0.17;
      mRot = [0.12, side * 0.18, 0];
    } else {
      const tU = (idx - 90) / 89;
      const tier = ((idx % 4) / 3) - 0.5;
      mx = side * (0.34 + tU * 0.44);
      my = 2.86 - tU * 0.68;
      mz = 0.14 + tier * 0.38 - tU * 0.16;
      mRot = [0.14, side * 0.26, side * -0.34];
    }

    return {
      name: `HornetWaistArmor_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isTasset ? 'armorPlatePauldron' : idx % 3 === 0 ? 'hydraulicInnerRod' : 'armorPlateTapered',
      matKey: isTasset ? (idx % 3 === 0 ? 'bumblebeeYellow' : 'carbonStealth') : 'darkGunmetal',
      baseScale: [0.30, 0.34, 0.32],
      truckPos: [bx, by, bz],
      truckRot: [0.28, side * 0.2, side * -0.26],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.28, 0.88],
      hingeArc: [side * 0.22, 0.16, 0.12],
      beastAnim: { gait, role: 'body', side, limbIndex: legPair, segU, pivot: [0, 2.48, 0.5] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 悬停后足与内骨架 -> 深蹲猛禽狩猎屈膝战腿 + 三趾尖爪战靴
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;
    const legPair = idx % 3;

    const bx = side * (0.34 + u * 0.52);
    const by = 2.02 - u * 1.18;
    const bz = 0.78 - legPair * 0.58 - u * 0.42;

    // Mecha: Deeply crouched wide-stance muscular Hornet Raptor Legs (bent knees thrust forward `z=+0.66m`, flared clawed boots!)
    const ring = ((idx % 8) / 8) * Math.PI * 2;
    let cx: number;
    let cy: number;
    let cz: number;
    let legR: number;
    let mRot: [number, number, number];
    let limbBind: 'leg_l' | 'leg_r' | 'shin_l' | 'shin_r';

    if (u < 0.40) {
      // Wide crouched muscular thigh thrusting forward-out
      const t = u / 0.40;
      cx = side * (0.36 + t * 0.48);
      cy = 2.66 - t * 0.78;
      cz = 0.04 + t * 0.62;
      legR = 0.22 - t * 0.03;
      mRot = [-0.58, side * 0.18, side * -0.22];
      limbBind = side < 0 ? 'leg_l' : 'leg_r';
    } else if (u < 0.82) {
      // Striped armored bent calf sweeping back-down
      const t = (u - 0.40) / 0.42;
      cx = side * (0.84 + t * 0.14);
      cy = 1.88 - t * 1.38;
      cz = 0.66 - t * 0.86;
      legR = 0.19 - t * 0.04;
      mRot = [0.46, side * 0.06, 0];
      limbBind = side < 0 ? 'shin_l' : 'shin_r';
    } else {
      // Flared triple-talon predator combat boot gripping forward (`y >= 0.18m`)
      const t = (u - 0.82) / 0.18;
      const toeSpread = ((idx % 3) - 1) * 0.24;
      cx = side * 0.98 + toeSpread;
      cy = Math.max(0.18, 0.50 - t * 0.30);
      cz = -0.20 + t * 0.68;
      legR = 0.12;
      mRot = [-0.24, side * 0.08 + toeSpread * 0.6, 0];
      limbBind = side < 0 ? 'shin_l' : 'shin_r';
    }

    const mx = cx + Math.cos(ring) * legR;
    const my = Math.max(0.18, cy);
    const mz = cz + Math.sin(ring) * legR;

    return {
      name: `HornetHoverLeg_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: u > 0.82 ? 'pointedKneeSpire' : u > 0.36 && u < 0.46 ? 'armorPlatePauldron' : 'armorPlateShin',
      matKey: Math.floor(u * 8) % 2 === 0 ? 'bumblebeeYellow' : 'carbonStealth',
      baseScale: [0.34, 0.38, 0.36],
      truckPos: [bx, by, bz],
      truckRot: [0.24, side * 0.18, side * -0.24],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.34, 0.92],
      hingeArc: [side * 0.20, 0.16, -0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: legPair, segU: u, pivot: [0, 2.48, 0.5] },
      limbBinding: limbBind,
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 虎头蜂大颚复眼蜂首 -> 前倾猎手虎头蜂双角头盔
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isAnt = idx >= 86;
    const u = isAnt ? (idx - 86) / 53 : idx / 85;

    const bx = isAnt ? side * (0.14 + u * 0.32) : side * (0.08 + (idx % 4) * 0.08);
    const by = isAnt ? 2.74 + u * 0.42 : 2.36 + ((idx % 4) - 1.5) * 0.12;
    const bz = isAnt ? 1.66 + u * 0.56 : 1.58 + (idx / 139) * 0.24;

    // Forward-tucked aggressive wasp head (`z = +0.34m`) + forward-swept horn-antennae!
    const mx = isAnt ? side * (0.12 + u * 0.42) : side * (0.05 + (idx % 4) * 0.056);
    const my = isAnt ? 5.22 + Math.sin(u * Math.PI * 0.72) * 0.48 : 4.98 + ((idx % 4) - 1.5) * 0.075;
    const mz = isAnt ? 0.34 + u * 0.44 : 0.34 + ((idx % 3) - 1) * 0.08;

    return {
      name: `HornetStingerHelm_${i}`,
      isExteriorArmor: true,
      geoKind: isAnt ? 'cybertronianEarFin' : idx === 0 ? 'helmetDome' : 'helmetCrest',
      matKey: isAnt ? 'bumblebeeYellow' : idx % 3 === 0 ? 'carbonStealth' : 'hazardStripeCoat',
      baseScale: isAnt ? [0.26, 0.44, 0.26] : [0.38, 0.40, 0.38],
      truckPos: [bx, by, bz],
      truckRot: isAnt ? [0.22, side * 0.24, side * -0.22] : [0.16, side * 0.16, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isAnt ? [0.28, side * 0.24, side * -0.28] : [0.12, 0, 0],
      window: [0.70, 0.98],
      hingeArc: [side * 0.14, 0.24, 0.14],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, 2.48, 1.32] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 5. 🦋 幻彩闪蝶 · Morpho-Phantom (`i_butterfly`) — Celestial Golden-Clouds Flyer!
//    6.6m Iridescent Blue-Morpho Giant Butterfly ⟷ Floating Celestial Empress in Multi-Tiered Luminous Battle-Gown!
// ============================================================================
function buildButterfly2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'butterfly_flutter';

  // GROUP 1 (`windshield_matrix`, 360): 蓝紫金蝶躯 -> 幻彩蝶皇纤细束腰紧身胸甲与光环披肩
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const ring = (idx % 10) / 9;
    const ang = ring * Math.PI;

    // Beast: Slender dark-sapphire & gold butterfly thorax-abdomen suspended cleanly between giant wings
    const rBody = 0.16 + Math.sin(u * Math.PI) * 0.24;
    const bx = side * Math.max(0.04, Math.sin(ang) * rBody);
    const by = 2.52 + Math.cos(ang) * rBody * 0.92;
    const bz = 1.18 - u * 2.56;

    // Mecha: Ultra-refined sculpted Empress Hourglass Corset Bodice + floating royal halo-collar drape!
    const isHaloDrape = idx >= 126;
    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    let scale: [number, number, number];

    if (i === 0) {
      mx = 0;
      my = 4.32;
      mz = 0.34;
      mRot = [0, 0, 0];
      scale = [0.54, 0.54, 0.54];
    } else if (isHaloDrape) {
      // Floating celestial ribbon-halo arching gracefully behind the Empress's shoulders & neck!
      const hU = (idx - 126) / 53;
      const haloAng = -0.35 + hU * 1.95;
      mx = side * (0.28 + Math.sin(haloAng) * 0.86);
      my = 4.62 + Math.cos(haloAng) * 0.92;
      mz = -0.22 - Math.sin(hU * Math.PI) * 0.26;
      mRot = [0.10, side * -0.24, side * (haloAng - 0.8)];
      scale = [0.28, 0.26, 0.34];
    } else {
      // Sculpted hourglass corset (`r = 0.16m` narrow waist -> `0.36m` bust -> `0.48m` slender shoulders!)
      const h = 1.0 - Math.floor(idx / 6) / 20;
      const phi = ((idx % 6) / 5) * Math.PI;
      const hourglass = 0.16 + Math.pow(h, 1.2) * 0.26 + (h < 0.25 ? (0.25 - h) * 0.35 : 0);
      mx = side * Math.max(0.04, Math.sin(phi) * hourglass);
      my = 3.24 + h * 1.54;
      mz = Math.cos(phi) * (hourglass * 0.72);
      mRot = [-0.04, side * (phi * 0.45 - 0.35), 0];
      scale = [0.28, 0.28, 0.32];
    }

    return {
      name: `MorphoRoyalTorso_${i}`,
      isExteriorArmor: true,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : i === 2 || i === 6
            ? 'matrixTurbineRing'
            : isHaloDrape
              ? 'armorWingFin'
              : 'armorPlateTapered',
      matKey:
        i === 0
          ? 'matrixCoreCyan'
          : isHaloDrape
            ? idx % 2 === 0
              ? 'hydraulicBrass'
              : 'insectGossamerWing'
            : idx % 4 === 0
              ? 'hydraulicBrass'
              : idx % 3 === 0
                ? 'decepticonPurple'
                : 'royalBlueClearcoat',
      baseScale: scale,
      truckPos: [bx, by, bz],
      truckRot: [0, side * 0.12, side * (ang - 1.57) * 0.2],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.16, 0.80],
      hingeArc: [side * 0.22, 0.24, 0.16],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 6 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 2.52, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 闪蝶前缘翅脉金纹 -> 非对称天女散花双臂(右臂高举星扇刃 + 左臂广袖光绸星杖)
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const spanU = idx / 209;

    // Beast: Sweeping golden-sapphire leading-edge forewing costa arch (`x = +/-0.24..3.32m`)!
    const bx = side * (0.24 + spanU * 3.08);
    const by = 2.66 + Math.sin(spanU * Math.PI * 0.72) * 0.48;
    const bz = 0.76 + Math.sin(spanU * Math.PI * 0.85) * 1.12;

    // Mecha: Ethereal Asymmetric Celestial Dance-Caster Arms!
    // Right arm (`side === 1`): Raised gracefully outward-upward fanning open a glowing Crescent Morpho Star-Fan!
    // Left arm (`side === -1`): Swept wide & gracefully downward trailing luminous silk-ribbon energy sleeves!
    const isBladeAnchor = side === 1 && idx === 182;
    const isCannonAnchor = side === -1 && idx === 182;

    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    let scale: [number, number, number];
    let limbBind: 'arm_l' | 'arm_r' | 'forearm_l' | 'forearm_r';

    if (side === 1) {
      if (spanU < 0.45) {
        const t = spanU / 0.45;
        mx = 0.48 + t * 0.94;
        my = 4.46 + Math.sin(t * Math.PI * 0.75) * 0.36;
        mz = 0.08 + t * 0.56;
        mRot = [-0.22, -0.32, 0.46];
        scale = [0.26, 0.26, 0.30];
        limbBind = 'arm_r';
      } else {
        // Luminous Crescent Morpho Star-Fan opening gracefully from raised right hand!
        const fU = (spanU - 0.45) / 0.55;
        const fanAng = -0.55 + ((idx % 9) / 8) * 1.85;
        const fanR = 0.18 + fU * 0.96;
        mx = 1.42 + Math.cos(fanAng) * fanR * 0.75;
        my = 4.72 + Math.sin(fanAng) * fanR * 0.92;
        mz = 0.64 + Math.cos(fanAng * 0.5) * 0.32;
        mRot = [0.12, -0.42, fanAng];
        scale = isBladeAnchor ? [0.52, 0.84, 0.52] : [0.34, 0.24, 0.38];
        limbBind = 'forearm_r';
      }
    } else {
      if (spanU < 0.48) {
        const t = spanU / 0.48;
        mx = -0.48 - t * 0.98;
        my = 4.42 - t * 0.68;
        mz = 0.06 + t * 0.54;
        mRot = [0.26, 0.28, -0.34];
        scale = [0.26, 0.26, 0.30];
        limbBind = 'arm_l';
      } else {
        // Flowing celestial ribbon-sleeve & starlight caster wand streaming gracefully behind-below left wrist!
        const sU = (spanU - 0.48) / 0.52;
        mx = -1.46 - Math.sin(sU * Math.PI) * 0.42 + sU * 0.18;
        my = 3.74 - sU * 1.24 + Math.sin(sU * Math.PI * 2.0) * 0.18;
        mz = 0.60 - sU * 1.12;
        mRot = [0.34, 0.26, -0.52 + sU * 0.4];
        scale = isCannonAnchor ? [0.52, 0.84, 0.52] : [0.32, 0.24, 0.40];
        limbBind = 'forearm_l';
      }
    }

    return {
      name: `MorphoWingFanArm_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: true,
      geoKind: isBladeAnchor
        ? 'energonBlade'
        : isCannonAnchor
          ? 'ionCannonBarrel'
          : 'armorWingFin',
      matKey: isBladeAnchor
        ? 'opticCyan'
        : isCannonAnchor
          ? 'hydraulicBrass'
          : spanU > 0.62 && idx % 3 === 0
            ? 'insectGossamerWing'
            : spanU > 0.72
              ? 'hydraulicBrass'
              : idx % 3 === 0
                ? 'decepticonPurple'
                : 'royalBlueClearcoat',
      baseScale: scale,
      truckPos: [bx, by, bz],
      truckRot: [isBladeAnchor || isCannonAnchor ? Math.PI * 0.5 : 0.08, side * -0.32, side * 0.18],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.22, 0.88],
      hingeArc: [side * 0.42, 0.30, 0.28],
      isBladeAnchor,
      isCannonAnchor,
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: spanU, pivot: [side * 0.24, 2.62, 0.38] },
      limbBinding: limbBind,
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 6.6米四瓣幻彩蓝闪蝶巨翼 -> 背部漫天琉璃蝶翼曼陀罗光环披风
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const isHindLobe = idx >= 140;
    const subIdx = isHindLobe ? idx - 140 : idx;
    const subTotal = isHindLobe ? 100 : 140;
    const radialStep = Math.floor(subIdx / 8) / Math.max(1, Math.floor(subTotal / 8) - 1); // 0 = root -> 1 = scalloped outer margin!
    const fanStep = (subIdx % 8) / 7; // 0..1 angular spread across lobe

    // Beast: Colossal four-lobed Blue-Morpho giant butterfly wings (`span = 6.6m`, scalloped iridescent border!)
    const lobeAng = isHindLobe
      ? -0.22 - fanStep * 1.15 // Lower teardrop hindwing lobe sweeping back!
      : 0.92 - fanStep * 1.08; // Massive upper forewing lobe sweeping wide!
    const lobeMaxR = (isHindLobe ? 2.28 : 3.22) * (0.78 + 0.22 * Math.sin(fanStep * Math.PI));
    const rDist = 0.22 + radialStep * lobeMaxR;
    const bx = side * (0.20 + Math.cos(lobeAng) * rDist);
    const by = 2.62 + Math.sin(radialStep * Math.PI * 0.6) * 0.32 + (isHindLobe ? -0.10 : 0.14);
    const bz = 0.28 + Math.sin(lobeAng) * rDist;

    // Mecha: Radiant glowing 4-lobe celestial stained-glass butterfly mandala opening dramatically behind the Empress!
    const mAng = isHindLobe ? -0.32 - fanStep * 0.84 : 1.04 - fanStep * 0.92;
    const mR = 0.28 + radialStep * (isHindLobe ? 2.38 : 3.16);
    const mx = side * (0.26 + Math.cos(mAng) * mR);
    const my = 4.24 + Math.sin(mAng) * mR;
    const mz = -0.34 - radialStep * 0.52 - (isHindLobe ? 0.18 : 0);

    const isWingBorder = radialStep > 0.84;
    const isWingEyespot = Math.abs(radialStep - 0.68) < 0.12 && Math.abs(fanStep - 0.5) < 0.18;

    return {
      name: `MorphoMandalaWing_${side < 0 ? 'L' : 'R'}_${isHindLobe ? 'H' : 'F'}_${subIdx}`,
      isExteriorArmor: true,
      geoKind: isWingEyespot ? 'ocularIrisRing' : 'armorWingFin',
      matKey: isWingEyespot
        ? 'hydraulicBrass'
        : isWingBorder
          ? 'carbonStealth'
          : subIdx % 3 === 0
            ? 'insectGossamerWing'
            : isHindLobe
              ? 'decepticonPurple'
              : 'royalBlueClearcoat',
      baseScale: isWingEyespot ? [0.46, 0.34, 0.46] : [0.58, 0.26, 0.58],
      truckPos: [bx, by, bz],
      truckRot: [0.06, side * (lobeAng * 0.3), side * 0.12],
      mechaPos: [mx, my, mz],
      mechaRot: [0.16, side * -0.24, side * mAng],
      window: [0.24, 0.88],
      hingeArc: [side * 0.54, 0.36, -0.32],
      beastAnim: { gait, role: 'wing', side, limbIndex: isHindLobe ? 1 : 0, segU: radialStep, pivot: [side * 0.22, 2.62, 0.28] },
      limbBinding: 'torso',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 蝶翼根部鳞粉裙带 -> 巨幅盛放三层琉璃花瓣战裙 (彻底打破直筒双腿模板!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179; // 0 = scalloped lower hem (y=1.18m) -> 1 = slender royal waist (y=3.26m)
    const petalSlot = idx % 10;
    const phi = (petalSlot / 9) * Math.PI; // 0 = front -> PI = back train

    // Beast: Sculpted trailing hindwing swallowtail streamers & lower thorax scales
    const bx = side * (0.22 + u * 0.68);
    const by = 2.38 - u * 0.24;
    const bz = -0.45 - u * 1.98;

    // Mecha: Billowing multi-tiered celestial Empress Battle-Gown flaring gracefully from 0.20m waist to 1.42m lotus-petal hem!
    // Open front slit (`phi < 0.22`) reveals floating ballet cyber-greaves; long flowing bustle train sweeps back (`phi > 0.7`)!
    const petalWave = 1.0 + Math.sin(petalSlot * 1.9) * 0.16;
    const flare = Math.pow(1.0 - u, 1.15);
    const backTrainBoost = phi > Math.PI * 0.6 ? 1.28 : 1.0;
    const rSkirt = (0.20 + flare * 1.18) * petalWave * backTrainBoost;
    const mx = side * Math.max(0.10, Math.sin(phi) * rSkirt);
    const my = 1.22 + u * 2.04 - (phi > Math.PI * 0.65 ? (1.0 - u) * 0.36 : 0);
    const mz = Math.cos(phi) * (rSkirt * 0.86) - (1.0 - u) * 0.18;

    return {
      name: `MorphoPetalSkirt_${i}`,
      isExteriorArmor: true,
      geoKind: idx % 3 === 0 ? 'armorWingFin' : 'armorPlateTapered',
      matKey:
        u < 0.16
          ? 'hydraulicBrass'
          : idx % 4 === 0
            ? 'insectGossamerWing'
            : idx % 2 === 0
              ? 'decepticonPurple'
              : 'royalBlueClearcoat',
      baseScale: [0.42, 0.30, 0.46],
      truckPos: [bx, by, bz],
      truckRot: [0.06, side * 0.14, 0],
      mechaPos: [mx, Math.max(0.68, my), mz],
      mechaRot: [0.24 * flare, side * (phi * 0.45 - 0.38), side * -0.42 * flare],
      window: [0.28, 0.88],
      hingeArc: [side * 0.26, 0.18, 0.14],
      beastAnim: { gait, role: 'wing', side, limbIndex: 1, segU: u, pivot: [side * 0.22, 2.52, -0.35] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 收束细足与尾翼流苏 -> 优雅不对称凌空芭蕾纤足 + 绕身漂浮琉璃裙带!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;

    const bx = side * (0.16 + Math.sin(u * Math.PI) * 0.26);
    const by = 2.34 - Math.sin(u * Math.PI) * 0.42;
    const bz = 0.88 - u * 2.65;

    // Mecha:
    //  - First 190/290 per side: Slender ASYMMETRIC FLOATING BALLET LEGS (Left knee gently bent forward in mid-air poise; Right leg gracefully trailing downward-back!)
    //  - Last 100/290 per side: Orbiting luminous swallowtail energy-ribbons spiraling beneath the gown!
    const isRibbonTrail = idx >= 190;
    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    let scale: [number, number, number];
    let limbBind: 'torso' | 'leg_l' | 'leg_r' | 'shin_l' | 'shin_r';

    if (isRibbonTrail) {
      const rU = (idx - 190) / 99;
      const spiralAng = rU * Math.PI * 2.1 + (side < 0 ? 0.4 : Math.PI + 0.4);
      const spiralR = 0.72 + Math.sin(rU * Math.PI) * 0.86;
      mx = Math.cos(spiralAng) * spiralR;
      my = 2.68 - rU * 2.12;
      mz = Math.sin(spiralAng) * spiralR - 0.18;
      mRot = [0.24, spiralAng, side * 0.36];
      scale = [0.28, 0.24, 0.42];
      limbBind = 'torso';
    } else {
      const lU = idx / 189;
      const ring = ((idx % 6) / 6) * Math.PI * 2;
      const legR = 0.14 * (1.0 - lU * 0.36);

      if (side < 0) {
        // Left floating ballet leg: delicately bent knee lifted slightly forward (`z = 0 -> +0.52 -> +0.04m`, `y >= 0.62m`)!
        if (lU < 0.46) {
          const t = lU / 0.46;
          mx = -0.28 - t * 0.18 + Math.cos(ring) * legR;
          my = 2.66 - t * 0.94;
          mz = 0.04 + t * 0.48 + Math.sin(ring) * legR;
          mRot = [-0.48, 0.12, 0.10];
          limbBind = 'leg_l';
        } else {
          const t = (lU - 0.46) / 0.54;
          mx = -0.46 + t * 0.14 + Math.cos(ring) * legR;
          my = 1.72 - t * 1.06;
          mz = 0.52 - t * 0.46 + Math.sin(ring) * legR;
          mRot = [0.44, 0.08, -0.06];
          limbBind = 'shin_l';
        }
      } else {
        // Right floating ballet leg: extended gracefully downward-and-back with pointed crystal toe (`y >= 0.34m`)!
        const t = lU;
        mx = 0.26 + Math.sin(t * Math.PI) * 0.14 + Math.cos(ring) * legR;
        my = 2.66 - t * 2.28;
        mz = -0.02 - t * 0.56 + Math.sin(t * Math.PI) * 0.12 + Math.sin(ring) * legR;
        mRot = [0.26, -0.10, -0.06];
        limbBind = t < 0.46 ? 'leg_r' : 'shin_r';
      }
      scale = [0.26, 0.34, 0.28];
    }

    return {
      name: isRibbonTrail
        ? `MorphoCelestialRibbon_${side < 0 ? 'L' : 'R'}_${idx}`
        : `MorphoEmpressLeg_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isRibbonTrail
        ? 'armorWingFin'
        : idx > 164
          ? 'pointedKneeSpire'
          : idx > 84
            ? 'armorPlateShin'
            : 'armorPlateTapered',
      matKey: isRibbonTrail
        ? idx % 3 === 0
          ? 'hydraulicBrass'
          : 'insectGossamerWing'
        : idx % 5 === 0
          ? 'hydraulicBrass'
          : idx % 3 === 0
            ? 'ivoryWhiteClearcoat'
            : 'royalBlueClearcoat',
      baseScale: scale,
      truckPos: [bx, by, bz],
      truckRot: [0, 0, 0],
      mechaPos: [mx, Math.max(0.32, my), mz],
      mechaRot: mRot,
      window: [0.34, 0.92],
      hingeArc: [side * 0.20, 0.16, -0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 2.52, 0] },
      limbBinding: limbBind,
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 卷曲金丝触须与蝶首 -> 闪蝶女皇金须皇冠头盔
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isAntenna = idx >= 84;
    const u = isAntenna ? (idx - 84) / 55 : idx / 83;

    // Beast: Delicate butterfly head + graceful twin curved golden club-antennae!
    const bx = isAntenna ? side * (0.10 + u * 0.56) : side * (0.06 + (idx % 4) * 0.055);
    const by = isAntenna ? 2.66 + Math.sin(u * Math.PI * 0.72) * 0.62 : 2.56 + ((idx % 4) - 1.5) * 0.08;
    const bz = isAntenna ? 1.28 + u * 0.96 : 1.24 + (idx / 139) * 0.18;

    // Mecha: Regal Morpho Empress Diadem Helmet with twin arched golden antennae-plumes (`y = 5.02..6.04m`)
    const mx = isAntenna ? side * (0.12 + u * 0.58) : side * (0.05 + (idx % 4) * 0.052);
    const my = isAntenna ? 5.36 + Math.sin(u * Math.PI * 0.75) * 0.66 : 5.06 + ((idx % 4) - 1.5) * 0.075;
    const mz = isAntenna ? 0.10 - u * 0.38 : 0.14 + ((idx % 3) - 1) * 0.075;

    return {
      name: `MorphoButterflyHelm_${i}`,
      isExteriorArmor: true,
      geoKind: isAntenna ? 'cybertronianEarFin' : idx === 0 ? 'helmetDome' : 'helmetCrest',
      matKey: isAntenna ? 'hydraulicBrass' : idx % 3 === 0 ? 'decepticonPurple' : 'royalBlueClearcoat',
      baseScale: isAntenna ? [0.26, 0.46, 0.26] : [0.36, 0.38, 0.36],
      truckPos: [bx, by, bz],
      truckRot: isAntenna ? [-0.36, side * 0.28, side * -0.30] : [0.08, side * 0.14, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isAntenna ? [-0.32, side * 0.22, side * -0.34] : [0, 0, 0],
      window: [0.70, 0.98],
      hingeArc: [side * 0.14, 0.24, 0.14],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, 2.52, 1.18] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

export function buildInsectFive2480Blueprints(
  charId: InsectFiveId
): FullForgePartBlueprint[] {
  switch (charId) {
    case 'i_mantis':
      return buildMantis2480();
    case 'i_beetle':
      return buildBeetle2480();
    case 'i_dragonfly':
      return buildDragonfly2480();
    case 'i_hornet':
      return buildHornet2480();
    case 'i_butterfly':
      return buildButterfly2480();
  }
}

export const INSECT_FIVE_SIGNATURE_GROUPS: Record<InsectFiveId, SignatureGroupMeta[]> = {
  i_mantis: [
    { id: 'windshield_matrix', shortLabel: '翠绿前胸·腹甲', mappingTitle: '倒三角前胸与叶状尾腹 → 翡翠忍者倒三角胸甲与星核 (360件)' },
    { id: 'grille_abdomen', shortLabel: '锯齿捕食·双镰', mappingTitle: '折叠锯齿捕食前肢 → 双臂翠刃斩镰与腕部离子炮 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '叶脉覆翅·披风', mappingTitle: '拟叶脉覆翅鞘展开 → 翡翠叶披风与轻甲肩盾 (480件)' },
    { id: 'six_wheels', shortLabel: '三脚步足·腰甲', mappingTitle: '修长三脚潜行股节收束 → 忍者窄腰与武士护裙 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '步足胫跗·战腿', mappingTitle: '螳螂细长步足胫节立起 → 疾风刺客修长战腿 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '三角复眼·触冠', mappingTitle: '3D立体复眼三角螳首 → 翠刃刺客双触角头盔 (280件)' },
  ],
  i_beetle: [
    { id: 'windshield_matrix', shortLabel: '前胸背板·胸堡', mappingTitle: '重装独角仙穹顶胸甲 → 独角将军重型胸堡与星核 (360件)' },
    { id: 'grille_abdomen', shortLabel: '黄金巨角·双臂', mappingTitle: '2.4米黄金双钳独角拆分 → 破城角剑与重炮战臂 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '琉璃鞘翅·肩盾', mappingTitle: '对开绿金穹顶鞘翅外翻 → 双肩重型穹顶甲盾 (480件)' },
    { id: 'six_wheels', shortLabel: '六足棘股·腰铠', mappingTitle: '六条液压棘刺步足合拢 → 重装武士腰腹裙铠 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '攻城足胫·战柱', mappingTitle: '抓地重甲步足底盘立起 → 泰坦重装战腿铁靴 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '独角重兜·武冠', mappingTitle: '甲虫重甲头颅升起 → 独角仙皇黄金武士兜 (280件)' },
  ],
  i_dragonfly: [
    { id: 'windshield_matrix', shortLabel: '苍蓝胸舱·核心', mappingTitle: '高空流线蜻蜓胸舱 → 拦截女武神蓝金胸甲 (360件)' },
    { id: 'grille_abdomen', shortLabel: '十节针尾·骑枪', mappingTitle: '3.8米十节苍蓝长尾折展 → 超音速针枪与腕轨炮 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '四瓣纱翼·X阵', mappingTitle: '6.8米四片脉络透明纱翼 → 背部四翼X阵推进翼 (480件)' },
    { id: 'six_wheels', shortLabel: '悬停六足·腰喷', mappingTitle: '捕猎收束悬停六足 → 窄腰核心与气动喷口 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '尾节内骨·航腿', mappingTitle: '气动尾节稳定骨架 → 浮空拦截修长战腿 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '球形复眼·航盔', mappingTitle: '360°球形复眼蜻蜓头 → 苍翼王牌飞行员盔 (280件)' },
  ],
  i_hornet: [
    { id: 'windshield_matrix', shortLabel: '黑金蜂胸·核心', mappingTitle: '强壮虎头蜂胸甲舱 → 雷霆蜂王黑黄胸甲 (360件)' },
    { id: 'grille_abdomen', shortLabel: '黄黑蜂腹·毒枪', mappingTitle: '黑黄条纹弯腹与毒针 → 毒刺长枪与离子炮臂 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '高频振翼·推进', mappingTitle: '四片高频琥珀透明翼 → 双肩后掠蜂翼推进器 (480件)' },
    { id: 'six_wheels', shortLabel: '蜂腰连节·裙甲', mappingTitle: '细蜂腰与悬停六足 → 黑黄警示窄腰裙甲 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '悬停后足·突腿', mappingTitle: '突击悬停后足骨架 → 浮空突击黑金战腿 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '毒颚蜂首·角盔', mappingTitle: '虎头蜂复眼大颚头 → 雷霆蜂王双触角盔 (280件)' },
  ],
  i_butterfly: [
    { id: 'windshield_matrix', shortLabel: '蓝紫蝶躯·星核', mappingTitle: '纤细蓝金闪蝶身躯 → 幻彩蝶皇高贵胸甲 (360件)' },
    { id: 'grille_abdomen', shortLabel: '前缘金脉·蝶扇', mappingTitle: '闪蝶前缘翅脉金弧 → 双持蝶刃折扇与光炮 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '6.6米闪蝶巨翼', mappingTitle: '四瓣幻彩蓝闪蝶巨翼 → 背部琉璃曼陀罗翼披 (480件)' },
    { id: 'six_wheels', shortLabel: '燕尾鳞带·花裙', mappingTitle: '后翅尾带与鳞粉甲片 → 花瓣流光窄腰战裙 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '收束细足·凌腿', mappingTitle: '悬飞收束纤细蝶足 → 凌空漫步纤细战腿 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '金丝卷须·皇冠', mappingTitle: '卷曲金丝球杆双触须 → 闪蝶女皇金须皇冠盔 (280件)' },
  ],
};

// ============================================================================
// SPECIALIZED INSECT TRANSFORMATION TRAJECTORIES (C²-SMOOTH AT p=0 & p=1!)
// ============================================================================
export function evaluateInsectFiveWholeRigTrajectoryInPlace(
  charId: InsectFiveId,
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
  out.pivotY = 2.0;
  out.vortexIntensity01 = env * 0.88;

  switch (charId) {
    case 'i_mantis': {
      // Ambush Ninja Vault & Razor 360° Scythe Slash Spin!
      out.liftY = env2 * 1.62;
      out.forwardSurgeZ = Math.sin(c * Math.PI) * 0.78 * env;
      out.yawRad = smoothstep(0.08, 0.92, c) * Math.PI * 2;
      out.pitchRad = Math.sin(c * Math.PI * 2.0) * 0.24 * env;
      out.slamImpactWindow = c > 0.82 && c < 0.94;
      break;
    }
    case 'i_beetle': {
      // Heavy Shogun Horn-Uppercut Launch + Seismic Tank Stomp!
      out.liftY = env2 * 1.12;
      out.pitchRad = -Math.sin(c * Math.PI) * 0.34 * env;
      out.rollRad = Math.sin(c * Math.PI * 2.0) * 0.14 * env;
      out.slamImpactWindow = c > 0.80 && c < 0.93;
      break;
    }
    case 'i_dragonfly': {
      // High-Altitude Supersonic Dart & 360° Aileron Barrel Roll!
      out.liftY = env2 * 1.78;
      out.forwardSurgeZ = Math.sin(c * Math.PI) * 1.05 * env;
      out.rollRad = smoothstep(0.10, 0.90, c) * Math.PI * 2;
      out.pitchRad = -env * 0.22;
      break;
    }
    case 'i_hornet': {
      // Aggressive Aerial Dive-Sting Snap-Turn & Hover Surge!
      out.liftY = env2 * 1.54;
      out.lateralShiftX = Math.sin(c * Math.PI * 3.0) * 0.36 * env;
      out.forwardSurgeZ = Math.sin(c * Math.PI) * 0.84 * env;
      out.pitchRad = Math.sin(c * Math.PI * 2.0) * 0.32 * env;
      out.rollRad = Math.sin(c * Math.PI * 2.0) * 0.38 * env;
      break;
    }
    case 'i_butterfly': {
      // Ethereal Morpho Spiral Ascension & Mandala Wing Bloom!
      out.liftY = env2 * 1.92;
      out.yawRad = smoothstep(0.06, 0.94, c) * Math.PI * 2;
      out.pitchRad = -env * 0.16;
      out.rollRad = Math.sin(c * Math.PI * 2.0) * 0.18 * env;
      break;
    }
  }
  return out;
}

// ============================================================================
// PER-PART MID-TRANSFORM INSECT WING/ELYTRA BLOOM + CONTINUOUS MECHA LIFE
// ============================================================================
export function applyInsectFivePartLiveDynamicsInPlace(
  charId: CybertronCharacterId,
  spec: PartKinematicsSpec,
  p: number,
  _truckBlend: number,
  mechaBlend: number,
  elapsedSec: number,
  out: ClassicPartLiveScratch
): void {
  if (!isInsectFiveCharacter(charId)) return;

  const midEnv = Math.sin(clamp01(p) * Math.PI);
  const midEnv2 = midEnv * midEnv;
  if (midEnv2 > 0.002) {
    const side = spec.beastAnim?.side ?? (spec.id % 2 === 0 ? -1 : 1);
    const segU = spec.beastAnim?.segU ?? 0.5;
    if (charId === 'i_beetle' && spec.name.startsWith('BeetleElytraShield_')) {
      // Split golden-emerald elytra shells swing wide open on dorsal hinges during transform!
      out.pos[0] += side * midEnv2 * 0.72;
      out.pos[1] += midEnv2 * 0.36;
      out.rot[2] += side * midEnv2 * 0.62;
    } else if (
      (charId === 'i_dragonfly' && spec.name.startsWith('DragonflyGossamerWing_')) ||
      (charId === 'i_hornet' && spec.name.startsWith('HornetBuzzWing_')) ||
      (charId === 'i_butterfly' && spec.name.startsWith('MorphoMandalaWing_'))
    ) {
      // Giant gossamer wings sweep dramatically backward & open like a flowering turbine!
      out.pos[0] += side * midEnv2 * 0.44 * (0.3 + segU * 0.7);
      out.pos[1] += midEnv2 * 0.28 * segU;
      out.rot[2] += side * midEnv2 * 0.45 * segU;
    } else if (charId === 'i_mantis' && spec.name.startsWith('MantisRaptorialScythe_')) {
      out.pos[0] += side * midEnv2 * 0.36 * segU;
      out.pos[2] += midEnv2 * 0.32 * segU;
    }
  }

  const mechaWeight = smoothstep(0.60, 0.96, p) * Math.max(mechaBlend, 0.001);
  if (mechaWeight <= 0.001) return;

  switch (charId) {
    case 'i_mantis': {
      if (spec.name.startsWith('MantisLeafCloakWing_')) {
        const side = spec.beastAnim?.side ?? 1;
        const breeze = Math.sin(elapsedSec * 2.6 + side * 0.5) * 0.08 * mechaWeight;
        out.rot[2] += side * breeze;
        out.pos[1] += breeze * 0.28;
      }
      break;
    }
    case 'i_beetle': {
      if (spec.name.startsWith('BeetleElytraShield_')) {
        const side = spec.beastAnim?.side ?? 1;
        const vent = (0.5 + 0.5 * Math.sin(elapsedSec * 2.0)) * 0.07 * mechaWeight;
        out.pos[0] += side * vent;
        out.rot[2] += side * vent * 0.8;
      }
      break;
    }
    case 'i_dragonfly': {
      if (spec.name.startsWith('DragonflyGossamerWing_')) {
        const side = spec.beastAnim?.side ?? 1;
        const segU = spec.beastAnim?.segU ?? 0.5;
        const pair = spec.beastAnim?.limbIndex ?? 0;
        const buzz = Math.sin(elapsedSec * 14.0 + pair * Math.PI * 0.85) * 0.14 * segU * mechaWeight;
        out.pos[2] += buzz * 0.65;
        out.rot[1] += side * buzz * 1.4;
      }
      break;
    }
    case 'i_hornet': {
      if (spec.name.startsWith('HornetBuzzWing_')) {
        const side = spec.beastAnim?.side ?? 1;
        const segU = spec.beastAnim?.segU ?? 0.5;
        const buzz = Math.sin(elapsedSec * 19.0) * 0.16 * segU * mechaWeight;
        out.pos[2] += buzz * 0.55;
        out.rot[1] += side * buzz * 1.6;
      }
      break;
    }
    case 'i_butterfly': {
      if (spec.name.startsWith('MorphoMandalaWing_')) {
        const side = spec.beastAnim?.side ?? 1;
        const segU = spec.beastAnim?.segU ?? 0.5;
        const pair = spec.beastAnim?.limbIndex ?? 0;
        const flutter = Math.sin(elapsedSec * 3.1 - segU * 0.85 - pair * 0.25) * 0.24 * segU * mechaWeight;
        out.pos[2] -= Math.abs(flutter) * 0.45;
        out.rot[1] += side * flutter * 1.15;
      }
      break;
    }
  }
}

export function formatInsectFiveTransformPhaseReadout(
  charId: CybertronCharacterId,
  p: number
): string | null {
  if (!isInsectFiveCharacter(charId)) return null;
  const pct = Math.round(clamp01(p) * 100);
  const labelMap: Record<InsectFiveId, [string, string, string]> = {
    i_mantis: ['翠刃螳螂 · 拟叶潜行伏击态', '斩镰旋身360°瞬影重构', '翠刃刺客 · 双持捕食镰刃态'],
    i_beetle: ['独角仙皇 · 黄金巨角重甲态', '绿金鞘翅双开破城升腾', '独角将军 · 双鞘肩盾重堡态'],
    i_dragonfly: ['苍翼蜻蜓 · 四翼高空悬停态', '超音速四翼滚筒重构', '苍翼女武神 · 四翼X阵拦截态'],
    i_hornet: ['雷霆虎头蜂 · 高频振翅毒刺态', '雷霆俯冲蜂翼折展重构', '雷霆蜂王 · 浮空毒刺枪骑态'],
    i_butterfly: ['幻彩闪蝶 · 6.6米蓝闪蝶翼态', '幻彩蝶翼螺旋绽放升腾', '幻彩蝶皇 · 琉璃曼陀罗翼态'],
  };
  const [altText, midText, mechaText] = labelMap[charId];
  if (p <= 0.04) return `${altText} · 0%`;
  if (p >= 0.96) return `${mechaText} · 100%`;
  return `${midText} · ${pct}%`;
}
