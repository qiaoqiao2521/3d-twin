import {finishCrabRole} from './crabRoleBody';
import {finishOctopusBody} from './octopusBody';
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

export type DeepSeaFiveId =
  | 'm_octopus'
  | 'm_mantaray'
  | 'm_crab'
  | 'm_seahorse'
  | 'm_anglerfish';

export const DEEP_SEA_FIVE_IDS: readonly DeepSeaFiveId[] = [
  'm_octopus',
  'm_mantaray',
  'm_crab',
  'm_seahorse',
  'm_anglerfish',
] as const;

export function isDeepSeaFiveCharacter(charId: CybertronCharacterId): charId is DeepSeaFiveId {
  return (
    charId === 'm_octopus' ||
    charId === 'm_mantaray' ||
    charId === 'm_crab' ||
    charId === 'm_seahorse' ||
    charId === 'm_anglerfish'
  );
}

// ============================================================================
// 1. 🐙 深渊触皇 · 巨型章鱼 (`m_octopus`) — 八臂喷流巨章 <-> 悬浮触须海皇
// ============================================================================
function buildOctopus2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'cephalopod_jet';

  // GROUP 1 (`windshield_matrix`, 360): 巨型球状头套·高压喷水囊 -> 悬浮海皇穹顶胸甲 + 生物荧光反应炉
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const ring = idx % 15;
    const ang = (ring / 15) * Math.PI * 2;
    const isSiphon = idx >= 156;

    // Beast: Bulbous streamlined octopus mantle sac tilted slightly back (z = -0.2..-2.4, y = 1.4..3.1)
    const rMantle = Math.sin(Math.pow(u, 0.72) * Math.PI) * 1.18 + 0.16;
    const bx = isSiphon ? side * 0.52 : side * Math.abs(Math.cos(ang)) * rMantle * 0.92;
    const by = isSiphon ? 1.45 - (idx - 156) * 0.02 : 2.15 + Math.sin(ang) * rMantle * 0.85 + u * 0.55;
    const bz = isSiphon ? -0.42 - (idx - 156) * 0.04 : 0.15 - u * 2.35;

    // Mecha: Sleek V-tapered bioluminescent Kraken Sovereign cuirass (narrow waist -> royal draped mantle shoulders!)
    const rowU = Math.max(0, Math.min(1, u));
    const yM = 3.04 + rowU * 1.78;
    const chestR = 0.22 + Math.pow(rowU, 0.85) * 0.44;
    const halfPhi = ((idx % 9) / 8) * Math.PI;
    const mx = i === 0 ? 0 : side * Math.max(0.05, Math.sin(halfPhi) * chestR);
    const mz = i === 0 ? 0.42 : Math.cos(halfPhi) * (chestR * 0.72) + (rowU > 0.65 ? 0.08 : 0);

    return {
      name: isSiphon ? `OctopusJetSiphon_${i}` : `OctopusMantlePlate_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : i === 2 || i === 6
            ? 'matrixTurbineRing'
            : isSiphon
              ? 'smokestackMuzzleTip'
              : idx % 3 === 0
                ? 'armorPlatePauldron'
                : 'armorPlateTapered',
      matKey:
        i === 0 || (idx % 12 === 0 && !isSiphon)
          ? 'matrixCoreCyan'
          : isSiphon
            ? 'heatBluedTitanium'
            : idx % 2 === 0
              ? 'venomViolet'
              : 'oceanicCobalt',
      baseScale: i === 0 ? [0.56, 0.56, 0.56] : [0.34, 0.32, 0.36],
      truckPos: [bx, by, bz],
      truckRot: [-0.28, side * 0.18, ang * 0.16],
      mechaPos: [mx, yM, mz],
      mechaRot: [-0.10, side * (halfPhi * 0.45 - 0.5), 0],
      window: [0.16, 0.78],
      hingeArc: [side * 0.22, 0.24, 0.16],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 6 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 2.0, 0.0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 前四主触腕·双持流体电磁触鞭 + 吸盘光阵
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const armPair = idx % 2; // 0 = front-upper tentacle, 1 = front-lower tentacle
    const segStep = Math.floor(idx / 2); // 0..104
    const segU = segStep / 104;
    const isSuctionPod = segStep % 5 === 2;

    // Beast: Sweeping forward/outward curling tentacles (z = +0.5 -> +3.1, arching gracefully!)
    const spreadAng = (armPair === 0 ? 0.36 : 0.82) * side;
    const reach = 0.45 + segU * 2.85;
    const curlWave = Math.sin(segU * Math.PI * 1.6 + armPair) * 0.38;
    const bx = side * (0.35 + Math.sin(Math.abs(spreadAng)) * reach) + Math.cos(segU * 5.0) * 0.18 * side;
    const by = Math.max(0.28, 1.38 - Math.sin(segU * Math.PI * 0.85) * 0.72 + curlWave * 0.35);
    const bz = 0.42 + Math.cos(spreadAng) * reach;

    // Mecha: Dual sweeping tentacle-whip battle arms & coiled forearm emitters!
    const mx = side * (0.86 + segU * 1.48 + Math.sin(segU * 4.2 + armPair) * 0.24);
    const my = 4.18 - segU * 1.25 + (armPair === 0 ? 0.24 : -0.26) + Math.cos(segU * 4.5) * 0.18;
    const mz = 0.18 + segU * 1.42;

    const isBladeAnchor = i === 1;
    const isCannonAnchor = i === 0;

    return {
      name: isSuctionPod ? `OctopusBioSuctionPod_${i}` : `OctopusWhipTentacle_${side < 0 ? 'L' : 'R'}_${armPair}_${segStep}`,
      isExteriorArmor: !isSuctionPod,
      geoKind: isBladeAnchor
        ? 'energonBlade'
        : isCannonAnchor
          ? 'ionCannonBarrel'
          : isSuctionPod
            ? 'ocularIrisRing'
            : segStep % 3 === 0
              ? 'planetaryGear'
              : 'armorPlateTapered',
      matKey: isBladeAnchor || isSuctionPod
        ? 'opticCyan'
        : isCannonAnchor
          ? 'brushedTitanium'
          : segStep % 2 === 0
            ? 'venomViolet'
            : 'hydraulicBrass',
      baseScale: isBladeAnchor || isCannonAnchor ? [0.92, 1.04, 0.92] : isSuctionPod ? [0.34, 0.34, 0.34] : [0.46 * (1.15 - segU * 0.48), 0.46 * (1.15 - segU * 0.48), 0.56],
      truckPos: [bx, by, bz],
      truckRot: [0.32 * segU, spreadAng, side * -0.24],
      mechaPos: [mx, my, mz],
      mechaRot: [0.42, side * 0.35, side * -0.45],
      window: [0.22, 0.88],
      hingeArc: [side * 0.32, 0.22, 0.26],
      spinRole: isBladeAnchor ? 'sword_blade' : isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: {
        gait,
        role: 'tail',
        side,
        limbIndex: armPair,
        limbsPerSide: 4,
        segU,
        pivot: [side * 0.38, 1.38, 0.42],
      },
      limbBinding: segU < 0.48 ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 侧翼喷流肩甲·双肩流体脉冲涡轮
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const finLayer = idx % 4;
    const segU = Math.floor(idx / 4) / 59;

    // Beast: Mantle lateral hydro-fins & flared muscular web collar joining all 8 arms
    const bx = side * (0.68 + Math.sin(segU * Math.PI) * 0.92);
    const by = 1.65 + (finLayer - 1.5) * 0.14 + Math.sin(segU * Math.PI) * 0.32;
    const bz = 0.25 - segU * 1.65;

    // Mecha: Sweeping royal abyssal mantle shoulder pauldrons & dorsal hydro-wings
    const mx = side * (0.78 + segU * 0.95);
    const my = 4.48 + Math.sin(segU * Math.PI * 0.8) * 0.62 - finLayer * 0.14;
    const mz = -0.18 - segU * 0.48;

    return {
      name: `OctopusMantleShoulderFin_${side < 0 ? 'L' : 'R'}_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: finLayer === 0 ? 'armorWingFin' : idx % 3 === 0 ? 'armorPlatePauldron' : 'hydraulicOuterBarrel',
      matKey: finLayer === 0 && segU > 0.72 ? 'matrixCoreCyan' : idx % 2 === 0 ? 'oceanicCobalt' : 'venomViolet',
      baseScale: [0.54, 0.48, 0.60],
      truckPos: [bx, by, bz],
      truckRot: [0.15, side * -0.42, side * 0.28],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.22, side * -0.32, side * 0.42],
      window: [0.20, 0.84],
      hingeArc: [side * 0.28, 0.28, -0.18],
      beastAnim: { gait, role: 'flipper', side, limbIndex: 0, segU, pivot: [side * 0.65, 1.70, 0.10] },
      limbBinding: side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 生物荧光吸盘环·深渊声呐护甲环 (Zero wheels!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const ringAng = (idx % 12) * ((Math.PI * 2) / 12);

    // Beast: Webbing skirt & luminous chromatophore mantle rings
    const bx = side * (0.45 + Math.sin(u * Math.PI) * 0.68);
    const by = 1.25 + Math.cos(ringAng) * 0.34;
    const bz = 0.65 - u * 1.45;

    // Mecha: Floating bioluminescent halo & waist thruster girdle
    const isHalo = idx < 72;
    const haloAng = (idx / 72) * Math.PI;
    const mx = isHalo ? side * Math.sin(haloAng) * 1.38 : side * (0.36 + (idx % 5) * 0.08);
    const my = isHalo ? 4.62 + Math.cos(haloAng) * 0.92 : 2.95 + ((idx % 4) - 1.5) * 0.12;
    const mz = isHalo ? -0.58 : -0.10 + Math.cos(ringAng) * 0.28;

    return {
      name: isHalo ? `OctopusAbyssalHaloNode_${i}` : `OctopusChromatophoreBelt_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isHalo ? 'matrixTurbineRing' : idx % 3 === 0 ? 'ocularIrisRing' : 'armorPlateTapered',
      matKey: idx % 3 === 0 ? 'opticCyan' : idx % 2 === 0 ? 'hydraulicBrass' : 'darkGunmetal',
      baseScale: [0.42, 0.42, 0.42],
      truckPos: [bx, by, bz],
      truckRot: [0, side * 0.3, ringAng * 0.2],
      mechaPos: [mx, my, mz],
      mechaRot: [0, side * 0.25, isHalo ? side * haloAng : 0],
      window: [0.28, 0.90],
      hingeArc: [side * 0.24, 0.22, -0.18],
      beastAnim: { gait, role: 'body', side, limbIndex: 1, segU: u, pivot: [0, 1.4, 0.0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 后四巨型触足·无腿悬浮触须王座 (4 sweeping tentacle pillars — zero human shoes!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const tentaclePair = idx % 2; // 0 = outer tentacle, 1 = rear-inner tentacle
    const segStep = Math.floor(idx / 2); // 0..144
    const segU = segStep / 144;
    const isSuction = segStep % 6 === 3;

    // Beast: 4 trailing/sweeping long tentacles streaming behind & outward!
    const spread = (tentaclePair === 0 ? 1.28 : 2.35) * side;
    const len = 0.55 + segU * 3.15;
    const bx = side * (0.42 + Math.sin(Math.abs(spread)) * len * 0.72) + Math.sin(segU * 5.2 + tentaclePair) * 0.22 * side;
    const by = Math.max(0.24, 1.32 - segU * 0.78 + Math.cos(segU * 4.5) * 0.22);
    const bz = 0.15 + Math.cos(spread) * len * 0.85 - segU * 0.65;

    // Mecha: 4 graceful hovering kraken tentacles descending from narrow waist (`y = 2.98 -> 0.32m`), spiraling outward into a royal abyssal throne!
    const swirl = segU * Math.PI * 1.65 + tentaclePair * 1.35;
    const flare = 0.28 + Math.pow(segU, 0.88) * (tentaclePair === 0 ? 1.38 : 0.92);
    const mx = side * (flare + Math.sin(swirl) * 0.24 * segU);
    const my = Math.max(0.30, 2.98 - segU * 2.62 + Math.sin(segU * Math.PI * 2.0) * 0.14 * segU);
    const mz = (tentaclePair === 0 ? 0.34 : -0.52) + Math.cos(swirl) * 0.46 * segU;

    return {
      name: `OctopusHoverTentacle_${side < 0 ? 'L' : 'R'}_${tentaclePair}_${segStep}`,
      isExteriorArmor: !isSuction,
      geoKind: isSuction ? 'ocularIrisRing' : segStep % 4 === 0 ? 'planetaryGear' : 'armorPlateShin',
      matKey: isSuction ? 'matrixCoreCyan' : segStep % 2 === 0 ? 'venomViolet' : 'oceanicCobalt',
      baseScale: isSuction
        ? [0.26, 0.26, 0.26]
        : [0.38 * (1.12 - segU * 0.45), 0.34 * (1.12 - segU * 0.45), 0.40],
      truckPos: [bx, by, bz],
      truckRot: [0.22, spread * 0.4, side * -0.25],
      mechaPos: [mx, my, mz],
      mechaRot: [0.42 * segU, side * 0.35, side * (0.34 - segU * 0.68)],
      window: [0.14, 0.82],
      hingeArc: [side * 0.22, -0.18, 0.18],
      beastAnim: {
        gait,
        role: 'tail',
        side,
        limbIndex: 2 + tentaclePair,
        limbsPerSide: 4,
        segU,
        pivot: [side * 0.42, 1.32, 0.15],
      },
      limbBinding: segU < 0.5 ? (side < 0 ? 'leg_l' : 'leg_r') : side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 章鱼巨瞳首领盔·海皇三叉脉冲冠
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const u = idx / 139;
    const isCrown = idx < 42;
    const isBeakCollar = idx >= 42 && idx < 92;

    // Anchor at i === 0 for forgeFaceDetails (`OctopusKrakenHelm_0`)
    if (i === 0) {
      return {
        name: 'OctopusKrakenHelm_0',
        isExteriorArmor: true,
        geoKind: 'helmetDome',
        matKey: 'venomViolet',
        baseScale: [1.08, 1.08, 1.08],
        truckPos: [0, 1.78, 0.62],
        truckRot: [0, 0, 0],
        mechaPos: [0, 5.18, 0.16],
        mechaRot: [0.05, 0, 0],
        window: [0.78, 0.98],
        hingeArc: [0, 0.24, 0.12],
        beastAnim: { gait, role: 'head', side: 0, limbIndex: 0, segU: 0.1, pivot: [0, 1.78, 0.3] },
        limbBinding: 'head',
      };
    }

    const bx = side * (0.18 + (idx % 5) * 0.10);
    const by = 1.68 + ((idx % 4) - 1.5) * 0.12;
    const bz = 0.52 + (isBeakCollar ? 0.18 : -u * 0.45);

    const mx = isCrown ? side * (0.12 + (idx / 42) * 0.42) : side * (0.10 + (idx % 4) * 0.06);
    const my = isCrown ? 5.36 + (idx / 42) * 0.56 : 5.02 + ((idx % 5) - 2) * 0.08;
    const mz = isCrown ? 0.14 - (idx / 42) * 0.28 : 0.18 + ((idx % 3) - 1) * 0.09;

    return {
      name: `OctopusKrakenHelm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isCrown ? 'cybertronianEarFin' : idx % 4 === 0 ? 'ocularIrisRing' : 'armorPlateTapered',
      matKey: isCrown && idx > 28 ? 'opticCyan' : idx % 3 === 0 ? 'hydraulicBrass' : 'venomViolet',
      baseScale: [0.44, 0.48, 0.44],
      truckPos: [bx, by, bz],
      truckRot: [0.1, side * 0.24, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isCrown ? [-0.35, side * 0.25, side * -0.35] : [0, side * -0.15, 0],
      window: [0.76, 0.98],
      hingeArc: [side * 0.14, 0.24, 0.10],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u * 0.3, pivot: [0, 1.78, 0.3] },
      limbBinding: 'head',
    };
  });

  return finishOctopusBody(col.finalize());
}

// ============================================================================
// 2. 🌊 沧穹魔鬼 · 巨型蝠鲼 (`m_mantaray`) — 7.6米菱形魔鬼鱼 <-> 沧穹水翼女武神
// ============================================================================
function buildMantaRay2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'manta_glide';

  // GROUP 1 (`windshield_matrix`, 360): 宽阔菱形鱼背·水动力胸甲
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179; // 0 = front gill/head, 1 = rear dorsal ridge
    const colIdx = idx % 6;
    const v = colIdx / 5;

    // Beast: Sleek flattened hydrodynamic manta ray central disc (y ~ 1.48..1.98, z = +1.75 -> -1.55)
    const widthAtU = Math.sin(Math.pow(u, 0.68) * Math.PI) * 1.12 + 0.16;
    const bx = side * v * widthAtU;
    const by = 1.62 + (1 - v * 0.6) * Math.sin(u * Math.PI) * 0.38;
    const bz = 1.72 - u * 3.25;

    // Mecha: Razor-V sculpted Valkyrie aqua-aerodynamic bodice (narrow corseted waist -> swept keel breastplate!)
    const hV = Math.max(0, Math.min(1, 1 - u));
    const halfW = 0.18 + Math.pow(hV, 0.92) * 0.46;
    const mx = i === 0 ? 0 : side * (0.04 + v * halfW);
    const my = 3.06 + hV * 1.76;
    const mz = i === 0 ? 0.38 : 0.30 - v * 0.42 + hV * 0.14;

    return {
      name: `MantaHydroHull_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : i === 2 || i === 6
            ? 'matrixTurbineRing'
            : idx % 3 === 0
              ? 'armorPlatePauldron'
              : 'armorPlateTapered',
      matKey:
        i === 0 || (v > 0.78 && idx % 4 === 0)
          ? 'opticCyan'
          : colIdx < 2
            ? 'ivoryWhiteClearcoat'
            : 'oceanicCobalt',
      baseScale: i === 0 ? [0.52, 0.52, 0.52] : [0.32, 0.28, 0.34],
      truckPos: [bx, by, bz],
      truckRot: [0.06, side * -0.18, side * -0.12],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.14, side * (0.34 * v - 0.1), 0],
      window: [0.18, 0.78],
      hingeArc: [side * 0.22, 0.20, 0.18],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 6 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.68, 0.0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 7.6米巨型菱形胸鳍翼 (Giant Sweeping Hydrofoil Manta Wings!)
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const spanStep = Math.floor(idx / 5); // 0..41
    const chordStep = idx % 5; // 0..4
    const segU = spanStep / 41; // 0 = shoulder root -> 1 = wingtip!
    const chordV = chordStep / 4; // 0 = leading edge -> 1 = trailing edge

    // Beast: Sweeping diamond manta pectoral fins spanning ±3.8m (7.6m total!)
    const chordLen = (1.0 - segU * 0.82) * 2.55;
    const zLead = 1.45 - segU * 1.35;
    const bx = side * (0.82 + segU * 2.98);
    const by = 1.66 + Math.sin(segU * Math.PI * 0.7) * 0.28 - chordV * 0.10;
    const bz = zLead - chordV * chordLen;

    // Mecha: Sweeping angel-hydrofoil dorsal wings spreading majestically behind Valkyrie!
    const mx = side * (0.64 + segU * 2.55);
    const my = 4.28 + Math.sin(segU * Math.PI * 0.85) * 1.18 - chordV * 0.72;
    const mz = -0.34 - segU * 0.58 - chordV * 0.22;

    return {
      name: `MantaPectoralWing_${side < 0 ? 'L' : 'R'}_${spanStep}_${chordStep}`,
      isExteriorArmor: true,
      geoKind: chordStep === 0 ? 'armorWingFin' : chordStep === 4 ? 'pointedKneeSpire' : 'armorPlateTapered',
      matKey:
        chordStep === 0 && segU > 0.35
          ? 'opticCyan'
          : chordStep >= 3
            ? 'ivoryWhiteClearcoat'
            : 'oceanicCobalt',
      baseScale: [0.68, 0.28, 0.72 * (1.05 - segU * 0.45)],
      truckPos: [bx, by, bz],
      truckRot: [0, side * -0.44, side * 0.06],
      mechaPos: [mx, my, mz],
      mechaRot: [0.18, side * -0.28, side * (0.48 - segU * 0.36)],
      window: [0.22, 0.86],
      hingeArc: [side * 0.38, 0.32, -0.24],
      beastAnim: {
        gait,
        role: 'wing',
        side,
        limbIndex: 0,
        segU,
        pivot: [side * 0.78, 1.66, 0.15],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 双头鳍角·水翼双臂 + 三叉水刃矛 & 离子流炮
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const isCephalicHorn = idx < 84;
    const isWeapon = idx >= 156;

    // Beast: Iconic forward-projecting Manta cephalic fins (scoop horns flanking wide mouth!) + ventral gill ribs
    const bx = isCephalicHorn
      ? side * (0.64 - (idx / 84) * 0.14)
      : side * (0.58 + u * 0.45);
    const by = isCephalicHorn ? 1.56 - (idx / 84) * 0.08 : 1.38 + (idx % 4) * 0.06;
    const bz = isCephalicHorn ? 1.72 + (idx / 84) * 0.96 : 0.85 - u * 1.45;

    // Mecha: Asymmetric Hydrofoil Valkyrie Jousting Pose!
    // Right arm thrusts a 2.9m Hydro-Trident Spear forward; Left arm sweeps outward mounting a wide Crescent Manta Shield!
    const isBladeAnchor = isWeapon && side === 1 && idx === 160;
    const isCannonAnchor = isWeapon && side === -1 && idx === 160;
    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    if (side === 1) {
      if (u < 0.35) {
        const t = u / 0.35;
        mx = 0.76 + t * 0.36;
        my = 4.46 - t * 0.68;
        mz = 0.04 + t * 0.34;
        mRot = [0.28, -0.15, -0.26];
      } else {
        const lU = (u - 0.35) / 0.65;
        const prong = idx % 3 === 0 && lU > 0.72 ? (idx % 2 === 0 ? 0.22 : -0.22) : 0;
        mx = 1.12 - lU * 0.14 + prong;
        my = 3.78 + lU * 0.22;
        mz = 0.38 + lU * 2.58;
        mRot = [Math.PI * 0.46, -0.04, 0];
      }
    } else {
      if (u < 0.40) {
        const t = u / 40 * 100;
        const clampedT = Math.min(1, t);
        mx = -0.76 - clampedT * 0.48;
        my = 4.44 - clampedT * 0.56;
        mz = -0.08 + clampedT * 0.22;
        mRot = [0.22, 0.28, 0.36];
      } else {
        const sU = (u - 0.40) / 0.60;
        const arc = (sU - 0.5) * Math.PI * 0.85;
        mx = -1.28 - Math.cos(arc) * 0.48;
        my = 3.88 + Math.sin(arc) * 0.72;
        mz = 0.16 + Math.cos(arc) * 0.42;
        mRot = [0.18, 0.62, 0.26];
      }
    }

    return {
      name: isCephalicHorn ? `MantaCephalicHorn_${side < 0 ? 'L' : 'R'}_${idx}` : `MantaValkyrieArm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isBladeAnchor
        ? 'energonBlade'
        : isCannonAnchor
          ? 'ionCannonBarrel'
          : isCephalicHorn
            ? 'armorWingFin'
            : 'armorPlatePauldron',
      matKey: isBladeAnchor
        ? 'matrixCoreCyan'
        : isCannonAnchor
          ? 'silverClearcoat'
          : isCephalicHorn && idx > 56
            ? 'opticCyan'
            : idx % 2 === 0
              ? 'oceanicCobalt'
              : 'ivoryWhiteClearcoat',
      baseScale: isBladeAnchor || isCannonAnchor ? [0.64, 0.96, 0.64] : [0.30, 0.30, 0.36],
      truckPos: [bx, by, bz],
      truckRot: [0, side * -0.16, side * 0.12],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.24, 0.88],
      hingeArc: [side * 0.24, 0.22, 0.20],
      spinRole: isBladeAnchor ? 'sword_blade' : isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: isCephalicHorn ? 'head' : 'flipper', side, limbIndex: 0, segU: u, pivot: [side * 0.62, 1.56, 1.4] },
      limbBinding: u < 0.5 ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 3.4米电浆毒刺鞭尾 -> 背部脉冲尾翼与浮游环
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const segU = idx / 179;

    // Beast: Long whip-like manta tail trailing behind (`z = -1.45 -> -4.85`)
    const bx = side * (0.08 * (1 - segU * 0.72));
    const by = 1.54 - segU * 0.18;
    const bz = -1.42 - segU * 3.40;

    // Mecha: Dual flowing dorsal ribbon fins & hip stabilizer hydrofoils
    const mx = side * (0.28 + Math.sin(segU * Math.PI) * 0.64);
    const my = 3.12 - segU * 1.42;
    const mz = -0.32 - segU * 1.25;

    return {
      name: `MantaWhipTail_${i}`,
      isExteriorArmor: true,
      geoKind: segU > 0.78 ? 'pointedKneeSpire' : idx % 3 === 0 ? 'hydraulicInnerRod' : 'armorWingFin',
      matKey: segU > 0.70 ? 'opticCyan' : idx % 2 === 0 ? 'oceanicCobalt' : 'darkGunmetal',
      baseScale: [0.34, 0.34, 0.62 * (1.1 - segU * 0.4)],
      truckPos: [bx, by, bz],
      truckRot: [0.04, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.42, side * -0.22, side * 0.16],
      window: [0.26, 0.90],
      hingeArc: [side * 0.18, 0.18, -0.26],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU, pivot: [0, 1.54, -1.42] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 腹鳃导流槽 -> 悬浮水翼修长双腿 (`y >= 0.45m` hover stance!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;
    const isShin = idx >= 145;

    // Beast: Ventral ivory-white underbelly & 5-slit gill plates
    const bx = side * (0.18 + (idx % 7) * 0.14);
    const by = 1.38 - Math.sin(u * Math.PI) * 0.12;
    const bz = 1.25 - u * 2.55;

    // Mecha: Asymmetric Buoyant Mermaid-Valkyrie Hover Legs (NO straight twin pipes!)
    // Left leg gracefully drawn forward-up at knee; Right leg sweeps sleekly downward-aft with flared hydrofoil ankle fins!
    const ring = ((idx % 6) / 6) * Math.PI * 2;
    let cx: number;
    let cy: number;
    let cz: number;
    let mRot: [number, number, number];
    if (side < 0) {
      if (!isShin) {
        const t = u / 0.5;
        cx = -0.34 - t * 0.16;
        cy = 3.06 - t * 0.92;
        cz = 0.04 + t * 0.68;
        mRot = [-0.62, 0.12, 0.12];
      } else {
        const t = (u - 0.5) / 0.5;
        cx = -0.50 + t * 0.08;
        cy = 2.14 - t * 1.18;
        cz = 0.72 - t * 0.84;
        mRot = [0.64, 0.10, 0.08];
      }
    } else {
      if (!isShin) {
        const t = u / 0.5;
        cx = 0.34 + t * 0.12;
        cy = 3.06 - t * 1.24;
        cz = -0.04 - t * 0.26;
        mRot = [0.22, -0.10, -0.08];
      } else {
        const t = (u - 0.5) / 0.5;
        cx = 0.46 + t * 0.18;
        cy = 1.82 - t * 1.32;
        cz = -0.30 - t * 0.48;
        mRot = [0.44, -0.14, -0.12];
      }
    }
    const legR = isShin ? 0.12 : 0.15;
    const isAnkleFin = isShin && u > 0.80;
    const mx = cx + Math.cos(ring) * legR + (isAnkleFin ? side * 0.24 : 0);
    const my = Math.max(0.42, cy);
    const mz = cz + Math.sin(ring) * legR - (isAnkleFin ? 0.22 : 0);

    return {
      name: `MantaHydrofoilLeg_${side < 0 ? 'L' : 'R'}_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isAnkleFin ? 'armorWingFin' : isShin ? 'armorPlateShin' : 'armorPlateTapered',
      matKey: idx % 5 === 0 ? 'opticCyan' : idx % 2 === 0 ? 'ivoryWhiteClearcoat' : 'oceanicCobalt',
      baseScale: isAnkleFin ? [0.28, 0.38, 0.42] : [0.28, 0.34, 0.30],
      truckPos: [bx, by, bz],
      truckRot: [0, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.16, 0.84],
      hingeArc: [side * 0.18, -0.14, 0.16],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.5, 0] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 蝠鲼头冠战盔
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isCrest = idx < 45;

    if (i === 0) {
      return {
        name: 'MantaValkyrieHelm_0',
        isExteriorArmor: true,
        geoKind: 'helmetDome',
        matKey: 'oceanicCobalt',
        baseScale: [1.04, 1.04, 1.04],
        truckPos: [0, 1.66, 1.68],
        truckRot: [0, 0, 0],
        mechaPos: [0, 5.14, 0.14],
        mechaRot: [0.04, 0, 0],
        window: [0.80, 0.98],
        hingeArc: [0, 0.22, 0.10],
        beastAnim: { gait, role: 'head', side: 0, limbIndex: 0, segU: 0, pivot: [0, 1.66, 1.2] },
        limbBinding: 'head',
      };
    }

    return {
      name: `MantaValkyrieHelm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isCrest ? 'armorWingFin' : idx % 3 === 0 ? 'cybertronianEarFin' : 'armorPlateTapered',
      matKey: isCrest && idx > 30 ? 'opticCyan' : idx % 2 === 0 ? 'ivoryWhiteClearcoat' : 'oceanicCobalt',
      baseScale: [0.42, 0.46, 0.44],
      truckPos: [side * (0.24 + (idx % 4) * 0.08), 1.64 + ((idx % 3) - 1) * 0.07, 1.52 + (idx % 4) * 0.08],
      truckRot: [0, side * -0.25, 0],
      mechaPos: [
        isCrest ? side * (0.14 + (idx / 45) * 0.44) : side * (0.08 + (idx % 4) * 0.055),
        isCrest ? 5.26 + (idx / 45) * 0.42 : 4.98 + ((idx % 5) - 2) * 0.07,
        isCrest ? 0.08 - (idx / 45) * 0.34 : 0.14 + ((idx % 3) - 1) * 0.08,
      ],
      mechaRot: isCrest ? [-0.32, side * -0.24, side * 0.44] : [0, 0, 0],
      window: [0.78, 0.98],
      hingeArc: [side * 0.14, 0.22, 0.10],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.1, pivot: [0, 1.66, 1.2] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 3. 🦀 霸海铁螯 · 深海帝王蟹 (`m_crab`) — 宽体刺甲巨蟹 <-> 攻城双巨螯重堡
// ============================================================================
function buildKingCrab2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'crustacean_scuttle';
  const legZ = [0.48, -0.18, -0.82];

  // GROUP 1 (`windshield_matrix`, 360): 棘刺宽体蟹壳 -> 重装堡垒穹顶胸甲
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const ang = ((idx % 12) / 12) * Math.PI * 2;
    const rShell = Math.sin(Math.pow(u, 0.72) * Math.PI) * 1.48 + 0.28;
    const isCarapaceSpike = idx % 9 === 0;

    // Beast: Broad spiny crimson king-crab domed carapace!
    const bx = side * Math.abs(Math.cos(ang)) * rShell;
    const by = 1.18 + Math.sin(Math.abs(ang * 0.5)) * 0.56 + (isCarapaceSpike ? 0.22 : 0);
    const bz = 0.92 - u * 2.08;

    // Mecha: Sculpted Domed Hexagonal Crustacean Siege-Walker Cuirass (tapered armored dome — ZERO flat red radiator wall!)
    const rowU = Math.max(0, Math.min(1, u)); // 0 = narrow hydraulic waist -> 1 = arched carapace collar
    const phi = ((idx % 10) / 9) * Math.PI; // 0 = front prow -> PI = rear shell
    const domeWidth = 0.26 + Math.sin(Math.pow(rowU, 0.72) * Math.PI * 0.85) * 0.72;
    const domeDepth = 0.28 + Math.sin(rowU * Math.PI * 0.9) * 0.46;
    const mx = i === 0 ? 0 : side * Math.max(0.05, Math.sin(phi) * domeWidth);
    const my = i === 0 ? 3.84 : 2.74 + rowU * 1.92 + (isCarapaceSpike ? 0.14 : 0);
    const mz = i === 0 ? 0.66 : Math.cos(phi) * domeDepth + (rowU > 0.5 ? 0.14 : 0);

    return {
      name: isCarapaceSpike ? `CrabCarapaceSpike_${i}` : `CrabCarapaceArmor_${i}`,
      isExteriorArmor: true,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : i === 2 || i === 8
            ? 'matrixTurbineRing'
            : isCarapaceSpike
              ? 'pointedKneeSpire'
              : idx % 3 === 0
                ? 'armorPlatePauldron'
                : 'armorPlateTapered',
      matKey:
        i === 0
          ? 'energonOrange'
          : isCarapaceSpike
            ? 'hydraulicBrass'
            : idx % 3 === 0
              ? 'darkGunmetal'
              : 'crimsonClearcoat',
      baseScale: i === 0 ? [0.58, 0.58, 0.58] : isCarapaceSpike ? [0.28, 0.48, 0.28] : [0.36, 0.30, 0.38],
      truckPos: [bx, by, bz],
      truckRot: [0.10, side * 0.20, side * -0.18],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.12 + rowU * 0.18, side * (phi * 0.55 - 0.55), side * -0.12],
      window: [0.16, 0.78],
      hingeArc: [side * 0.24, 0.22, 0.18],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 8 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.18, -0.10] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 非对称攻城巨螯 (Colossal Sculpted Curved Right Crusher Pincer + Left Serrated Pincer-Cannon!)
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const isClawJaw = idx >= 96;
    const jawSub = Math.max(0, idx - 96);
    const jawU = jawSub / 143;
    const isUpperFinger = jawSub % 2 === 0;
    const rightCrusherScale = side > 0 ? 1.32 : 0.96;

    // Beast: Forward curving massive crab chelipeds (`z = +0.75..+2.85`)
    const bx = side * (0.95 + Math.sin(u * Math.PI * 0.78) * 1.12) + (isClawJaw ? side * (isUpperFinger ? 0.12 : -0.16) : 0);
    const by = 0.98 + (isClawJaw ? (isUpperFinger ? 0.22 : -0.18) : 0.10);
    const bz = 0.75 + u * 2.05;

    // Mecha: Massive curved hydraulic King-Crab Crusher Claws (swept heavy upper arm -> huge bulbous curved dual-jaw pincer!)
    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    const clawRing = ((idx % 6) / 6) * Math.PI * 2;
    if (!isClawJaw) {
      const armU = idx / 95;
      mx = side * (0.92 + armU * 0.72) + Math.cos(clawRing) * 0.16;
      my = 4.38 - armU * 0.88 + Math.sin(clawRing) * 0.16;
      mz = 0.04 + armU * 0.68;
      mRot = [0.28, side * -0.28, side * -0.42];
    } else {
      // Sculpted curved bulbous claw palm + menacing wide-open serrated upper & lower crusher jaws!
      const bulge = Math.sin(jawU * Math.PI) * 0.42 * rightCrusherScale;
      const jawOpen = (isUpperFinger ? 1 : -1) * (0.14 + Math.sin(jawU * Math.PI * 0.82) * 0.44 * rightCrusherScale);
      const curveIn = Math.pow(jawU, 1.4) * 0.56 * side;
      mx = side * (1.64 + bulge * 0.48) - curveIn + Math.cos(clawRing) * (0.16 * (1 - jawU * 0.55) * rightCrusherScale);
      my = 3.52 + jawOpen + Math.sin(clawRing) * (0.14 * (1 - jawU * 0.55) * rightCrusherScale);
      mz = 0.72 + jawU * (side > 0 ? 1.72 : 1.45);
      mRot = [isUpperFinger ? -0.32 + jawU * 0.55 : 0.36 - jawU * 0.52, side * (-0.22 - jawU * 0.35), side * 0.18];
    }

    const isBladeAnchor = side === 1 && idx === 180;
    const isCannonAnchor = side === -1 && idx === 180;
    const isTooth = isClawJaw && jawSub % 7 === 0 && jawU > 0.32;

    return {
      name: isClawJaw ? `CrabSiegePincerJaw_${side < 0 ? 'L' : 'R'}_${jawSub}` : `CrabChelipedArm_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isBladeAnchor
        ? 'energonBlade'
        : isCannonAnchor
          ? 'ionCannonBarrel'
          : isTooth
            ? 'pointedKneeSpire'
            : isClawJaw
              ? 'clawToeSegment'
              : idx % 3 === 0
                ? 'planetaryGear'
                : 'armorPlatePauldron',
      matKey: isBladeAnchor
        ? 'energonOrange'
        : isCannonAnchor
          ? 'brushedTitanium'
          : isTooth
            ? 'ivoryWhiteClearcoat'
            : idx % 3 === 0
              ? 'hydraulicBrass'
              : 'crimsonClearcoat',
      baseScale: isBladeAnchor || isCannonAnchor
        ? [0.68, 0.92, 0.68]
        : isTooth
          ? [0.24, 0.38, 0.24]
          : [0.34 * rightCrusherScale, 0.30 * rightCrusherScale, 0.40],
      truckPos: [bx, by, bz],
      truckRot: [0.12, side * -0.35, 0],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.20, 0.86],
      hingeArc: [side * 0.28, 0.20, 0.24],
      spinRole: isBladeAnchor ? 'sword_blade' : isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: 'pincer', side, limbIndex: 0, segU: u, pivot: [side * 0.95, 0.98, 0.75] },
      limbBinding: !isClawJaw ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 六条节肢巨步足 -> 霸海武士扇形六刺背冠 (Radial Spiked Samurai Carapace Mantle!)
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const legPair = idx % 3;
    const segStep = Math.floor(idx / 3); // 0..69
    const segU = segStep / 69;

    // Beast: High-arched long king-crab spider legs splaying out to ±3.1m!
    const rOut = 0.85 + segU * 2.28;
    const archY = segU < 0.45 ? 1.02 + (segU / 0.45) * 0.82 : Math.max(0.12, 1.84 - ((segU - 0.45) / 0.55) * 1.72);
    const bx = side * rOut;
    const by = archY;
    const bz = legZ[legPair] - segU * (legPair - 1) * 0.65;

    // Mecha: Sweeping radial halo of 6 segmented curved crab-blade crests fanning majestically behind shoulders!
    const fanAng = 0.26 + legPair * 0.46; // 3 dramatic radial angles per side!
    const reach = 0.72 + segU * 1.82;
    const mx = side * (0.42 + Math.cos(fanAng) * reach);
    const my = 4.18 + Math.sin(fanAng) * reach + Math.sin(segU * Math.PI) * 0.26;
    const mz = -0.44 - segU * 0.52 - legPair * 0.10;

    return {
      name: `CrabWalkingLeg_${side < 0 ? 'L' : 'R'}_${legPair}_${segStep}`,
      isExteriorArmor: true,
      geoKind: segU > 0.76 ? 'pointedKneeSpire' : segStep % 5 === 0 ? 'planetaryGear' : 'armorPlateShin',
      matKey: segStep % 5 === 0 ? 'hydraulicBrass' : segStep % 2 === 0 ? 'crimsonClearcoat' : 'carbonStealth',
      baseScale: [0.28 * (1.1 - segU * 0.35), 0.34, 0.30],
      truckPos: [bx, by, bz],
      truckRot: [0, side * (0.28 - legPair * 0.28), side * (segU < 0.45 ? -0.58 : 0.85)],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.18, side * -0.28, side * (fanAng - 0.85)],
      window: [0.22, 0.88],
      hingeArc: [side * 0.30, 0.24, -0.22],
      beastAnim: {
        gait,
        role: 'leg',
        side,
        limbIndex: legPair,
        limbsPerSide: 3,
        segU,
        pivot: [side * 0.85, 1.02, legZ[legPair]],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 腹甲折板·四足重装装甲裙盆 (Zero wheels!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 179;
    const ang = ((idx % 12) / 11) * Math.PI;

    const bx = side * (0.22 + (idx % 5) * 0.16);
    const by = 0.72 + (idx % 3) * 0.08;
    const bz = 0.52 - u * 1.48;

    // Mecha: Sculpted flared quad-walker pelvis ring & armored tasset skirts (`y = 2.15..2.85m`)
    const skirtR = 0.54 + (1 - u) * 0.36;
    const mx = side * Math.max(0.08, Math.sin(ang) * skirtR);
    const my = 2.18 + u * 0.66;
    const mz = Math.cos(ang) * (skirtR * 0.82);

    return {
      name: `CrabVentralPlastron_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx % 4 === 0 ? 'hydraulicOuterBarrel' : 'armorPlateTapered',
      matKey: idx % 3 === 0 ? 'hydraulicBrass' : idx % 2 === 0 ? 'darkGunmetal' : 'crimsonClearcoat',
      baseScale: [0.34, 0.28, 0.34],
      truckPos: [bx, by, bz],
      truckRot: [0, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.22, side * (ang * 0.45 - 0.45), side * -0.18],
      window: [0.24, 0.84],
      hingeArc: [side * 0.18, 0.14, 0.16],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 0.9, -0.1] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 四足蜘蛛蟹攻城机械战腿 (QUAD-LEGGED CRUSTACEAN SIEGE-WALKER — ZERO straight human pillar legs!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const quadPair = idx % 2; // 0 = front-splayed siege leg, 1 = rear-braced siege leg!
    const segStep = Math.floor(idx / 2); // 0..144
    const segU = segStep / 144;
    const isShin = segU >= 0.44;
    const legPair = idx % 3;

    // Beast: Proximal crab coxa/merus underside reinforcement
    const bx = side * (0.72 + segU * 0.85);
    const by = Math.max(0.20, 0.92 - segU * 0.45);
    const bz = legZ[legPair];

    // Mecha: 4 dramatic high-arched, wide-splayed reverse-joint Spider-Crab Siege-Walker Legs!
    // Hip (`y = 2.38m`) arches UP-OUT to towering Armored Knee (`y = 2.74m, r = 1.25m`), then plunges to razor crab talons (`y = 0.16m, r = 1.62m`)!
    const zDir = quadPair === 0 ? 1 : -1;
    const ring = ((segStep % 5) / 5) * Math.PI * 2;
    let cx: number;
    let cy: number;
    let cz: number;
    let mRot: [number, number, number];
    if (!isShin) {
      const t = segU / 0.44;
      cx = side * (0.48 + t * 0.78);
      cy = 2.36 + Math.sin(t * Math.PI * 0.65) * 0.44;
      cz = zDir * (0.24 + t * 0.68);
      mRot = [zDir * 0.34, side * zDir * -0.45, side * -0.58];
    } else {
      const t = (segU - 0.44) / 0.56;
      cx = side * (1.26 + t * 0.36);
      cy = Math.max(0.16, 2.74 - Math.pow(t, 1.15) * 2.58);
      cz = zDir * (0.92 + t * 0.32);
      mRot = [zDir * -0.18, side * zDir * -0.35, side * 0.24];
    }
    const legRad = isShin ? 0.16 * (1.0 - (segU - 0.44) * 0.72) : 0.17;
    const mx = cx + Math.cos(ring) * legRad;
    const my = cy;
    const mz = cz + Math.sin(ring) * legRad;

    return {
      name: `CrabFortressLeg_${side < 0 ? 'L' : 'R'}_${quadPair}_${segStep}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: segU > 0.84 ? 'pointedKneeSpire' : isShin ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: segStep % 6 === 0 ? 'hydraulicBrass' : segStep % 2 === 0 ? 'crimsonClearcoat' : 'darkGunmetal',
      baseScale: segU > 0.84 ? [0.28, 0.46, 0.28] : [0.34, 0.36, 0.34],
      truckPos: [bx, by, bz],
      truckRot: [0, 0, side * 0.25],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.14, 0.82],
      hingeArc: [side * 0.20, -0.16, 0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: legPair, limbsPerSide: 3, segU: segU * 0.4, pivot: [side * 0.72, 0.92, legZ[legPair]] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 双柄复眼蟹盔·锯齿皇冠
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isStalk = idx < 36;

    if (i === 0) {
      return {
        name: 'CrabFortressHelm_0',
        isExteriorArmor: true,
        geoKind: 'helmetDome',
        matKey: 'crimsonClearcoat',
        baseScale: [1.10, 1.02, 1.08],
        truckPos: [0, 1.38, 1.04],
        truckRot: [0, 0, 0],
        mechaPos: [0, 4.96, 0.22],
        mechaRot: [0.06, 0, 0],
        window: [0.78, 0.98],
        hingeArc: [0, 0.22, 0.12],
        beastAnim: { gait, role: 'head', side: 0, limbIndex: 0, segU: 0, pivot: [0, 1.38, 0.7] },
        limbBinding: 'head',
      };
    }

    return {
      name: `CrabFortressHelm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isStalk ? 'pointedKneeSpire' : 'armorPlateTapered',
      matKey: isStalk && idx > 24 ? 'energonOrange' : idx % 3 === 0 ? 'hydraulicBrass' : 'crimsonClearcoat',
      baseScale: [0.46, 0.48, 0.46],
      truckPos: [side * (0.28 + (idx % 4) * 0.08), 1.44 + (isStalk ? (idx / 36) * 0.34 : 0), 1.02 + (idx % 3) * 0.06],
      truckRot: [0.18, side * 0.16, 0],
      mechaPos: [
        isStalk ? side * (0.18 + (idx / 36) * 0.34) : side * (0.12 + (idx % 4) * 0.06),
        isStalk ? 5.14 + (idx / 36) * 0.42 : 4.86 + ((idx % 4) - 1.5) * 0.08,
        0.22 + ((idx % 3) - 1) * 0.08,
      ],
      mechaRot: isStalk ? [-0.24, side * 0.2, side * -0.28] : [0, 0, 0],
      window: [0.76, 0.98],
      hingeArc: [side * 0.14, 0.20, 0.10],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.1, pivot: [0, 1.38, 0.7] },
      limbBinding: 'head',
    };
  });

  return finishCrabRole(col.finalize());
}

// ============================================================================
// 4. 🐉 龙宫海马 · 翠麟海龙 (`m_seahorse`) — 直立S颈海马 <-> 龙宫翠麟枪骑士
// ============================================================================
function buildSeahorse2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'seahorse_hover';

  // GROUP 1 (`windshield_matrix`, 360): 翠麟节甲躯干 (Upright bony armored rings of a seahorse!)
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179; // 0 = belly bottom, 1 = arched neck top
    const ringStep = idx % 10;
    const ang = (ringStep / 10) * Math.PI;

    // Beast: Iconic upright S-curved bulging seahorse belly & arched neck (`y = 1.6..4.15m`)
    const bellyR = Math.sin(Math.pow(u, 0.65) * Math.PI) * 0.62 + 0.18;
    const spineZ = Math.sin(u * Math.PI * 1.45) * 0.48;
    const bx = side * Math.sin(ang) * bellyR;
    const by = 1.62 + u * 2.52;
    const bz = spineZ + Math.cos(ang) * bellyR * 0.85;

    // Mecha: Regal jade-and-gold V-tapered Coral-Dragon Lancer cuirass (`y = 3.06..4.86m`)
    const hDrag = Math.max(0, Math.min(1, u));
    const rTorso = 0.20 + Math.pow(hDrag, 0.85) * 0.44;
    const mx = i === 0 ? 0 : side * Math.max(0.05, Math.sin(ang) * rTorso);
    const my = i === 0 ? 4.18 : 3.06 + hDrag * 1.80;
    const mz = i === 0 ? 0.40 : Math.cos(ang) * (rTorso * 0.74);

    return {
      name: `SeahorseBonyRing_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : i === 2 || i === 6
            ? 'matrixTurbineRing'
            : idx % 4 === 0
              ? 'pointedKneeSpire'
              : 'armorPlateTapered',
      matKey:
        i === 0
          ? 'matrixCoreCyan'
          : idx % 4 === 0
            ? 'hydraulicBrass'
            : idx % 2 === 0
              ? 'dragonEmerald'
              : 'oceanicCobalt',
      baseScale: i === 0 ? [0.52, 0.52, 0.52] : [0.32, 0.28, 0.34],
      truckPos: [bx, by, bz],
      truckRot: [Math.cos(u * Math.PI * 1.45) * 0.32, side * 0.20, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.08, side * (ang * 0.45 - 0.45), 0],
      window: [0.18, 0.80],
      hingeArc: [side * 0.20, 0.22, 0.14],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 6 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 2.5, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 高频扇动背鳍·海叶披风 (Fluttering Dorsal Fan-Fin & Leafy Seadragon Fronds!)
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209;
    const rayIdx = idx % 7;
    const segU = Math.floor(idx / 7) / 29;

    // Beast: Translucent emerald-gold dorsal propulsion fan-fin & leafy sea-dragon fronds trailing behind back!
    const bx = side * (0.12 + segU * 0.56 + (rayIdx - 3) * 0.04);
    const by = 2.05 + u * 1.55 + Math.sin(segU * Math.PI) * 0.22;
    const bz = -0.35 - segU * 1.38;

    // Mecha: Flowing jade-gold coral cape & twin dorsal hydro-fin wings!
    const mx = side * (0.38 + segU * 1.48);
    const my = 4.38 - u * 0.88 + Math.sin(segU * Math.PI * 0.8) * 0.65;
    const mz = -0.38 - segU * 0.65;

    return {
      name: `SeahorseLeafyDorsalFin_${i}`,
      isExteriorArmor: true,
      geoKind: segU > 0.72 ? 'armorWingFin' : idx % 3 === 0 ? 'pointedKneeSpire' : 'armorPlateTapered',
      matKey: segU > 0.65 ? 'matrixCoreCyan' : idx % 3 === 0 ? 'hydraulicBrass' : 'dragonEmerald',
      baseScale: [0.42, 0.52, 0.56],
      truckPos: [bx, by, bz],
      truckRot: [0.18, side * -0.25, side * 0.22],
      mechaPos: [mx, my, mz],
      mechaRot: [0.20, side * -0.32, side * 0.42],
      window: [0.22, 0.88],
      hingeArc: [side * 0.30, 0.24, -0.24],
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU, pivot: [0, 2.75, -0.32] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 胸鳍臂甲·龙宫螺旋长枪 & 珊瑚离子炮
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const isLancePart = idx >= 132;

    // Beast: High-frequency pectoral cheek fins flanking seahorse gill covers + ornate leafy body fronds
    const bx = side * (0.34 + u * 0.72);
    const by = 3.55 - u * 0.52 + Math.sin(u * Math.PI) * 0.18;
    const bz = 0.08 - u * 0.38;

    // Mecha: Regal dragoon arms wielding a 2.8m spiral coral lance (right) & hydro-lance cannon (left)
    const mx = side * (0.76 + (isLancePart ? 0.34 : u * 0.45));
    const my = 4.34 - (isLancePart ? 0.92 - ((idx - 132) / 107) * 0.45 : u * 0.95);
    const mz = 0.08 + (isLancePart ? 0.45 + ((idx - 132) / 107) * 2.15 : u * 0.62);

    const isBladeAnchor = side === 1 && idx === 168;
    const isCannonAnchor = side === -1 && idx === 168;

    return {
      name: isLancePart ? `SeahorseSpiralLance_${side < 0 ? 'L' : 'R'}_${idx}` : `SeahorseDragoonArm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isBladeAnchor
        ? 'energonBlade'
        : isCannonAnchor
          ? 'ionCannonBarrel'
          : isLancePart
            ? 'pointedKneeSpire'
            : 'armorPlatePauldron',
      matKey: isBladeAnchor
        ? 'matrixCoreCyan'
        : isCannonAnchor
          ? 'hydraulicBrass'
          : idx % 3 === 0
            ? 'hydraulicBrass'
            : 'dragonEmerald',
      baseScale: isBladeAnchor || isCannonAnchor ? [0.96, 1.18, 0.96] : [0.46, 0.50, 0.58],
      truckPos: [bx, by, bz],
      truckRot: [0, side * -0.35, side * 0.25],
      mechaPos: [mx, my, mz],
      mechaRot: isLancePart ? [Math.PI * 0.44, side * 0.06, 0] : [0.22, side * 0.18, side * -0.18],
      window: [0.24, 0.88],
      hingeArc: [side * 0.24, 0.22, 0.24],
      spinRole: isBladeAnchor ? 'sword_blade' : isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: 'flipper', side, limbIndex: 0, segU: u, pivot: [side * 0.34, 3.55, 0.08] },
      limbBinding: !isLancePart ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 盘旋卷曲海马尾 (Curled Prehensile Logarithmic Spiral Tail!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const segU = idx / 179;

    // Beast: Classic curled seahorse prehensile tail spiraling gracefully forward below belly (`y = 1.6 -> 0.42m`)
    const curlTheta = segU * Math.PI * 2.15;
    const curlRad = 0.62 * (1.0 - segU * 0.52);
    const bx = side * (0.14 * (1 - segU * 0.62));
    const by = 0.96 + Math.cos(curlTheta) * curlRad;
    const bz = -0.12 + Math.sin(curlTheta) * curlRad;

    // Mecha: Sweeping royal dragon waist-tail curving behind hovered greaves!
    const mx = side * (0.14 * (1 - segU * 0.5));
    const my = 2.86 - segU * 1.82 + Math.sin(segU * Math.PI * 1.5) * 0.26;
    const mz = -0.34 - segU * 1.48;

    return {
      name: `SeahorsePrehensileTail_${i}`,
      isExteriorArmor: true,
      geoKind: idx % 4 === 0 ? 'pointedKneeSpire' : 'armorPlateTapered',
      matKey: idx % 4 === 0 ? 'hydraulicBrass' : idx % 2 === 0 ? 'dragonEmerald' : 'oceanicCobalt',
      baseScale: [0.40 * (1.12 - segU * 0.45), 0.40 * (1.12 - segU * 0.45), 0.46],
      truckPos: [bx, Math.max(0.28, by), bz],
      truckRot: [curlTheta, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.45 * segU, 0, 0],
      window: [0.22, 0.88],
      hingeArc: [side * 0.16, 0.14, -0.22],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU, pivot: [0, 1.58, -0.10] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 翠麟悬浮骑兵腿 (Graceful Hovering Dragoon Greaves `y >= 0.48m`!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;
    const isShin = idx >= 145;

    // Beast: Armored ventral ridge keel plates & tail-root ring plates
    const bx = side * (0.14 + (idx % 4) * 0.08);
    const by = 1.65 + u * 1.42;
    const bz = 0.28 + Math.sin(u * Math.PI) * 0.28;

    // Mecha: LEGLESS Coiled Emerald-and-Gold Coral-Dragon Pedestal Tail (`y = 3.04 -> 0.26m`, sweeping graceful S-coil — ZERO straight human legs!)
    const isTassetSkirt = idx < 72;
    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    if (isTassetSkirt) {
      // Flared emerald-and-brass dragon-scale waist tasset petals
      const sU = idx / 71;
      const phi = ((idx % 9) / 8) * Math.PI;
      const rSkirt = 0.44 + sU * 0.54;
      mx = side * Math.max(0.06, Math.sin(phi) * rSkirt);
      my = 3.06 - sU * 0.72;
      mz = Math.cos(phi) * (rSkirt * 0.86);
      mRot = [0.24, side * (phi * 0.5 - 0.5), side * -0.22];
    } else {
      // Majestic sweeping S-coiled Seahorse Sea-Dragon Tail spiraling gracefully down to a curled floating pedestal!
      const tU = (idx - 72) / 217; // 0 = below pelvis -> 1 = curled floating tail-tip!
      const coilTheta = tU * Math.PI * 2.55;
      const coilR = 0.26 + Math.pow(tU, 0.75) * 0.88;
      const spineX = Math.sin(coilTheta) * coilR * 0.82;
      const spineY = Math.max(0.28, 2.68 - Math.pow(tU, 0.85) * 2.28 + Math.sin(tU * Math.PI * 2.0) * 0.16);
      const spineZ = Math.cos(coilTheta) * coilR * 0.82 - 0.14;
      const crossAng = ((idx % 6) / 6) * Math.PI * 2;
      const tubeR = (0.30 - tU * 0.18);
      mx = spineX + side * Math.abs(Math.cos(crossAng)) * tubeR;
      my = spineY + Math.sin(crossAng) * tubeR * 0.85;
      mz = spineZ + Math.sin(crossAng) * tubeR * 0.65;
      mRot = [0.28, coilTheta * 0.65, side * -0.18];
    }

    return {
      name: `SeahorseDragoonLeg_${side < 0 ? 'L' : 'R'}_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx > 240 ? 'armorWingFin' : idx % 5 === 0 ? 'pointedKneeSpire' : 'armorPlateTapered',
      matKey: idx % 5 === 0 ? 'matrixCoreCyan' : idx % 3 === 0 ? 'hydraulicBrass' : 'dragonEmerald',
      baseScale: isTassetSkirt ? [0.30, 0.34, 0.32] : [0.32, 0.30, 0.36],
      truckPos: [bx, by, bz],
      truckRot: [0, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.16, 0.84],
      hingeArc: [side * 0.16, -0.14, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u * 0.5, pivot: [0, 2.2, 0] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 长管海马吻与珊瑚皇冠战盔
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isSnout = idx < 54;
    const isCoronet = idx >= 54 && idx < 96;

    if (i === 0) {
      return {
        name: 'SeahorseDragoonHelm_0',
        isExteriorArmor: true,
        geoKind: 'helmetDome',
        matKey: 'dragonEmerald',
        baseScale: [1.04, 1.06, 1.04],
        truckPos: [0, 4.18, 0.44],
        truckRot: [0.18, 0, 0],
        mechaPos: [0, 5.20, 0.14],
        mechaRot: [0.04, 0, 0],
        window: [0.80, 0.98],
        hingeArc: [0, 0.22, 0.10],
        beastAnim: { gait, role: 'head', side: 0, limbIndex: 0, segU: 0, pivot: [0, 4.05, 0.2] },
        limbBinding: 'head',
      };
    }

    // Beast: Iconic tubular forward-extending seahorse snout (`z = +0.5 -> +1.55`) & star coronet crest!
    const snoutU = idx / 54;
    const bx = isSnout ? side * 0.10 * (1 - snoutU * 0.4) : side * (0.14 + (idx % 4) * 0.06);
    const by = isSnout ? 4.08 - snoutU * 0.18 : isCoronet ? 4.38 + ((idx - 54) / 42) * 0.46 : 4.18 + ((idx % 3) - 1) * 0.08;
    const bz = isSnout ? 0.56 + snoutU * 1.02 : 0.36 - (isCoronet ? ((idx - 54) / 42) * 0.28 : 0);

    return {
      name: isSnout ? `SeahorseTubularSnout_${i}` : `SeahorseDragoonHelm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isCoronet ? 'pointedKneeSpire' : isSnout ? 'hydraulicOuterBarrel' : 'cybertronianEarFin',
      matKey: isCoronet ? 'hydraulicBrass' : idx % 4 === 0 ? 'matrixCoreCyan' : 'dragonEmerald',
      baseScale: [0.40, 0.46, 0.44],
      truckPos: [bx, by, bz],
      truckRot: isSnout ? [Math.PI * 0.52, 0, 0] : [-0.25, side * 0.22, 0],
      mechaPos: [
        isCoronet ? side * (0.12 + ((idx - 54) / 42) * 0.38) : side * (0.09 + (idx % 4) * 0.05),
        isCoronet ? 5.36 + ((idx - 54) / 42) * 0.52 : 5.06 + ((idx % 5) - 2) * 0.07,
        0.14 + ((idx % 3) - 1) * 0.08,
      ],
      mechaRot: isCoronet ? [-0.36, side * 0.20, side * -0.30] : [0, 0, 0],
      window: [0.78, 0.98],
      hingeArc: [side * 0.14, 0.22, 0.10],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.15, pivot: [0, 4.05, 0.2] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 5. 🏮 幽渊灯魔 · 深海鮟鱇 (`m_anglerfish`) — 荧光诱饵巨颚鮟鱇 <-> 深渊提灯狂战士
// ============================================================================
function buildAnglerfish2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'angler_lurk';

  // GROUP 1 (`windshield_matrix`, 360): 幽渊球状巨颅躯干 -> 佝偻巨颚噬渊胸甲
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const ang = ((idx % 12) / 12) * Math.PI * 2;
    const rBody = Math.sin(Math.pow(u, 0.55) * Math.PI) * 1.24 + 0.22;

    // Beast: Bulbous deep-sea anglerfish head/body tapering rapidly toward tail!
    const bx = side * Math.abs(Math.cos(ang)) * rBody * 0.92;
    const by = 1.62 + Math.sin(ang) * rBody * 0.84;
    const bz = 1.48 - u * 2.85;

    // Mecha: Forward-hunched jagged Abyssal Predator Ribcage tapering sharply to narrow spine waist!
    const hA = Math.max(0, Math.min(1, u));
    const ribSlot = (idx % 6) / 5;
    const chestHalfW = 0.20 + Math.pow(hA, 0.82) * 0.68;
    const mx = i === 0 ? 0 : side * (0.04 + ribSlot * chestHalfW);
    const my = i === 0 ? 4.18 : 2.94 + hA * 1.78;
    const mz = i === 0 ? 0.62 : 0.22 + hA * 0.36 - ribSlot * 0.58;

    return {
      name: `AnglerAbyssalHull_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : i === 2 || i === 8
            ? 'matrixTurbineRing'
            : idx % 4 === 0
              ? 'pointedKneeSpire'
              : 'armorPlateTapered',
      matKey:
        i === 0 || idx % 14 === 0
          ? 'amberSolarTranslucent'
          : idx % 2 === 0
            ? 'carbonStealth'
            : 'oceanicCobalt',
      baseScale: i === 0 ? [0.56, 0.56, 0.56] : [0.34, 0.32, 0.36],
      truckPos: [bx, by, bz],
      truckRot: [0, side * 0.18, ang * 0.14],
      mechaPos: [mx, my, mz],
      mechaRot: [0.24, side * (ribSlot * 0.52 - 0.12), side * -0.14],
      window: [0.16, 0.78],
      hingeArc: [side * 0.22, 0.20, 0.18],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 8 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.62, 0.2] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 过顶荧光灯笼钓竿 (Bioluminescent Illicium Lure Rod & Glowing Esca Bulb!)
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209; // 0 = dorsal skull socket -> 1 = dangling bioluminescent esca lantern bulb!
    const isEscaLantern = idx >= 152;
    const lanternSub = idx - 152;

    // Beast: Dramatic sweeping curved angler rod arching high overhead and dangling glowing bulb right in front of jaws!
    const archTheta = u * Math.PI * 1.12;
    const rodY = 2.48 + Math.sin(archTheta) * 1.38 - (isEscaLantern ? 0.35 : 0);
    const rodZ = 0.78 + (1.0 - Math.cos(archTheta)) * 1.24;
    const lAng = (lanternSub % 10) * ((Math.PI * 2) / 10);
    const lPhi = (Math.floor(lanternSub / 10) / 6) * Math.PI;
    const bx = isEscaLantern ? side * Math.sin(lPhi) * Math.abs(Math.cos(lAng)) * 0.38 : side * 0.08;
    const by = isEscaLantern ? 2.42 + Math.cos(lPhi) * 0.42 : rodY;
    const bz = isEscaLantern ? 2.98 + Math.sin(lPhi) * Math.sin(lAng) * 0.38 : rodZ;

    // Mecha: Overhead abyssal beacon arc crowning the berserker + glowing lure lantern hovering ahead of visor!
    const mx = isEscaLantern ? side * Math.sin(lPhi) * Math.abs(Math.cos(lAng)) * 0.34 : side * 0.10;
    const my = isEscaLantern ? 5.62 + Math.cos(lPhi) * 0.36 : 4.55 + Math.sin(u * Math.PI * 0.92) * 1.68;
    const mz = isEscaLantern ? 1.28 + Math.sin(lPhi) * Math.sin(lAng) * 0.34 : -0.28 + u * 1.56;

    return {
      name: isEscaLantern ? `AnglerBiolumEscaBulb_${lanternSub}` : `AnglerLureRod_${i}`,
      isExteriorArmor: !isEscaLantern,
      geoKind: isEscaLantern
        ? lanternSub % 2 === 0
          ? 'matrixCoreCrystal'
          : 'ocularIrisRing'
        : idx % 3 === 0
          ? 'hydraulicInnerRod'
          : 'pointedKneeSpire',
      matKey: isEscaLantern
        ? lanternSub % 3 === 0
          ? 'opticCyan'
          : 'energonOrange'
        : idx % 2 === 0
          ? 'heatBluedTitanium'
          : 'darkGunmetal',
      baseScale: isEscaLantern ? [0.46, 0.46, 0.46] : [0.34, 0.48, 0.38],
      truckPos: [bx, by, bz],
      truckRot: [archTheta * 0.7, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [u * 1.6, 0, 0],
      window: [0.22, 0.90],
      hingeArc: [side * 0.14, 0.34, 0.24],
      beastAnim: { gait, role: 'stinger_tail', side, limbIndex: 0, segU: u, pivot: [0, 2.48, 0.78] },
      limbBinding: 'head',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 巨型獠牙下颚 -> 右臂吞渊颚锯 + 左臂高压水炮
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const isFang = idx >= 136;

    // Beast: Cavernous jutting underbite jaw lined with translucent needle fangs!
    const jawAng = ((idx % 12) / 11 - 0.5) * Math.PI * 0.85;
    const bx = side * (0.28 + Math.abs(Math.sin(jawAng)) * 0.94);
    const by = isFang ? 1.24 + (idx % 3) * 0.18 : 1.06 + (1 - u) * 0.28;
    const bz = 1.42 + Math.cos(jawAng) * 0.98 + (isFang ? 0.14 : 0);

    // Mecha: Savage hunched berserker arms with giant fang-jaw gauntlet & hydro-cannon!
    const mx = side * (0.98 + u * 0.68);
    const my = 4.08 - u * 1.18 + (isFang ? ((idx % 3) - 1) * 0.14 : 0);
    const mz = 0.16 + u * 1.38;

    const isBladeAnchor = side === 1 && idx === 180;
    const isCannonAnchor = side === -1 && idx === 180;

    return {
      name: isFang ? `AnglerNeedleFang_${side < 0 ? 'L' : 'R'}_${idx}` : `AnglerJawGauntlet_${i}`,
      isExteriorArmor: !isFang,
      geoKind: isBladeAnchor
        ? 'energonBlade'
        : isCannonAnchor
          ? 'ionCannonBarrel'
          : isFang
            ? 'pointedKneeSpire'
            : 'armorPlatePauldron',
      matKey: isBladeAnchor
        ? 'energonOrange'
        : isCannonAnchor
          ? 'brushedTitanium'
          : isFang
            ? 'ivoryWhiteClearcoat'
            : idx % 2 === 0
              ? 'carbonStealth'
              : 'heatBluedTitanium',
      baseScale: isBladeAnchor || isCannonAnchor ? [0.96, 1.10, 0.96] : isFang ? [0.34, 0.72, 0.34] : [0.58, 0.52, 0.60],
      truckPos: [bx, by, bz],
      truckRot: [isFang ? -0.35 : 0.24, side * 0.25, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.32, side * 0.20, side * -0.18],
      window: [0.20, 0.86],
      hingeArc: [side * 0.24, 0.20, 0.24],
      spinRole: isBladeAnchor ? 'sword_blade' : isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: 'jaw', side, limbIndex: 0, segU: u, pivot: [0, 1.28, 1.12] },
      limbBinding: u < 0.48 ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 宽扇尾鳍 & 侧胸鳍 -> 推进背翼 (Zero wheels!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const segU = idx / 179;
    const isPectoral = idx < 72;

    // Beast: Squat muscular pectoral fins + broad ragged caudal fin propelling through abyss
    const bx = isPectoral ? side * (1.02 + (idx / 72) * 0.88) : side * (0.14 + (idx % 5) * 0.08);
    const by = isPectoral ? 1.38 + ((idx % 4) - 1.5) * 0.14 : 1.58 + ((idx % 7) - 3) * 0.22 * (0.4 + segU);
    const bz = isPectoral ? 0.25 - (idx / 72) * 0.65 : -1.25 - segU * 1.95;

    // Mecha: Ragged dorsal thruster fins flanking spine
    const mx = side * (0.58 + segU * 0.92);
    const my = 3.55 + Math.sin(segU * Math.PI) * 0.88;
    const mz = -0.45 - segU * 0.58;

    return {
      name: isPectoral ? `AnglerPectoralFin_${i}` : `AnglerCaudalFin_${i}`,
      isExteriorArmor: true,
      geoKind: 'armorWingFin',
      matKey: idx % 4 === 0 ? 'opticCyan' : idx % 2 === 0 ? 'heatBluedTitanium' : 'carbonStealth',
      baseScale: [0.46, 0.58, 0.52],
      truckPos: [bx, by, bz],
      truckRot: [0, side * -0.22, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.16, side * -0.35, side * 0.34],
      window: [0.24, 0.88],
      hingeArc: [side * 0.24, 0.20, -0.20],
      beastAnim: {
        gait,
        role: isPectoral ? 'flipper' : 'tail',
        side,
        limbIndex: 0,
        segU,
        pivot: isPectoral ? [side * 1.0, 1.38, 0.25] : [0, 1.58, -1.25],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 深渊潜行逆曲战腿
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;
    const isShin = idx >= 145;

    // Beast: Heavy ventral ballast belly & fin spines
    const bx = side * (0.28 + (idx % 5) * 0.14);
    const by = 0.88 + Math.sin(u * Math.PI) * 0.22;
    const bz = 0.98 - u * 2.15;

    // Mecha: Deeply Crouched Digitigrade Abyssal-Predator Legs (forward muscular thigh -> reverse-angled shin -> wide webbed talons!)
    const ring = ((idx % 6) / 6) * Math.PI * 2;
    let cx: number;
    let cy: number;
    let cz: number;
    let mRot: [number, number, number];
    if (u < 0.40) {
      const t = u / 0.40;
      cx = side * (0.48 + t * 0.34);
      cy = 2.86 - t * 0.88;
      cz = 0.08 + t * 0.58;
      mRot = [-0.52, side * -0.14, side * -0.18];
    } else if (u < 0.80) {
      const t = (u - 0.40) / 0.40;
      cx = side * (0.82 + t * 0.20);
      cy = 1.98 - t * 1.24;
      cz = 0.66 - t * 1.18;
      mRot = [0.64, side * -0.10, side * 0.12];
    } else {
      const t = (u - 0.80) / 0.20;
      const toeSpread = ((idx % 3) - 1) * 0.22 * t;
      cx = side * (1.02 + t * 0.08) + toeSpread;
      cy = Math.max(0.18, 0.74 - t * 0.52);
      cz = -0.52 + t * 1.04;
      mRot = [-0.42, side * -0.08, 0];
    }
    const legR = u > 0.80 ? 0.12 : 0.18;
    const mx = cx + Math.cos(ring) * legR;
    const my = Math.max(0.18, cy);
    const mz = cz + Math.sin(ring) * legR;

    return {
      name: `AnglerAbyssalLeg_${side < 0 ? 'L' : 'R'}_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: u > 0.80 ? 'clawToeSegment' : isShin ? 'armorPlateShin' : 'armorPlateTapered',
      matKey: idx % 5 === 0 ? 'energonOrange' : idx % 2 === 0 ? 'carbonStealth' : 'oceanicCobalt',
      baseScale: [0.34, 0.36, 0.36],
      truckPos: [bx, by, bz],
      truckRot: [0, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.16, 0.84],
      hingeArc: [side * 0.18, -0.16, 0.16],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.3, 0] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 幽渊灯魔凶煞战盔
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isBrowSpine = idx < 40;

    if (i === 0) {
      return {
        name: 'AnglerLanternHelm_0',
        isExteriorArmor: true,
        geoKind: 'helmetDome',
        matKey: 'carbonStealth',
        baseScale: [1.08, 1.06, 1.08],
        truckPos: [0, 2.08, 1.62],
        truckRot: [0.10, 0, 0],
        mechaPos: [0, 5.02, 0.24],
        mechaRot: [0.12, 0, 0],
        window: [0.78, 0.98],
        hingeArc: [0, 0.22, 0.10],
        beastAnim: { gait, role: 'head', side: 0, limbIndex: 0, segU: 0, pivot: [0, 1.85, 1.1] },
        limbBinding: 'head',
      };
    }

    return {
      name: `AnglerLanternHelm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isBrowSpine ? 'pointedKneeSpire' : 'armorPlateTapered',
      matKey: isBrowSpine && idx > 24 ? 'energonOrange' : idx % 3 === 0 ? 'heatBluedTitanium' : 'carbonStealth',
      baseScale: [0.44, 0.48, 0.44],
      truckPos: [side * (0.34 + (idx % 4) * 0.09), 2.06 + ((idx % 3) - 1) * 0.08, 1.48 + (idx % 3) * 0.08],
      truckRot: [0.12, side * 0.22, 0],
      mechaPos: [
        isBrowSpine ? side * (0.16 + (idx / 40) * 0.36) : side * (0.10 + (idx % 4) * 0.055),
        isBrowSpine ? 5.18 + (idx / 40) * 0.38 : 4.92 + ((idx % 4) - 1.5) * 0.08,
        0.24 + ((idx % 3) - 1) * 0.08,
      ],
      mechaRot: isBrowSpine ? [-0.28, side * 0.22, side * -0.32] : [0, 0, 0],
      window: [0.76, 0.98],
      hingeArc: [side * 0.14, 0.20, 0.10],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.1, pivot: [0, 1.85, 1.1] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

export function buildDeepSeaFive2480Blueprints(id: DeepSeaFiveId): FullForgePartBlueprint[] {
  switch (id) {
    case 'm_octopus':
      return buildOctopus2480();
    case 'm_mantaray':
      return buildMantaRay2480();
    case 'm_crab':
      return buildKingCrab2480();
    case 'm_seahorse':
      return buildSeahorse2480();
    case 'm_anglerfish':
      return buildAnglerfish2480();
  }
}

// ============================================================================
// SIGNATURE X-RAY CONSERVATION GROUPS FOR ALL 5 NEW DEEP-SEA CHARACTERS
// ============================================================================
export const DEEP_SEA_FIVE_SIGNATURE_GROUPS: Record<DeepSeaFiveId, SignatureGroupMeta[]> = {
  m_octopus: [
    {
      id: 'windshield_matrix',
      shortLabel: '球状头套·喷流海皇胸甲',
      mappingTitle: '深海巨章高压喷水头套穹顶翻转扣合 → 悬浮海皇穹顶胸甲与荧光反应炉 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '前四触腕·流体电磁触鞭',
      mappingTitle: '密布荧光吸盘的前四条主触腕聚拢化臂 → 双持流体电磁触鞭与脉冲发射器 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '侧翼膜领·深渊涡轮肩甲',
      mappingTitle: '头套侧翼水动膜领上翻展开 → 宽阔皇家海渊涡轮肩甲 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '拟态荧光环·深海声呐光轮',
      mappingTitle: '体表生物荧光拟态环重组悬浮 → 背后深渊声呐脉冲光环与喷流腰带 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '后四巨触足·无腿悬浮王座',
      mappingTitle: '绝不长出人腿！后四条巨型触足向下卷曲托起机身，化作悬浮海皇触须王座 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '巨瞳海皇冠·三叉脉冲盔',
      mappingTitle: '深渊巨瞳头冠展开 → 悬浮海皇三叉脉冲战盔 (280件)',
    },
  ],
  m_mantaray: [
    {
      id: 'grille_abdomen',
      shortLabel: '7.6米菱翼·沧穹水翼巨翅',
      mappingTitle: '7.6米超宽菱形蝠鲼胸鳍折叠背负 → 沧穹女武神水翼天使巨翅 (420件)',
    },
    {
      id: 'windshield_matrix',
      shortLabel: '流线鱼背·水动力女武神胸甲',
      mappingTitle: '扁平流线型鱼背中央龙骨立起 → 象牙白与深海蓝交织的水动力胸甲 (360件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '双头鳍角·三叉水刃与流炮',
      mappingTitle: '标志性前伸头鳍滤食双角展开 → 右持三叉水刃矛与左载离子流炮战臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '3.4米毒刺鞭尾·背尾安定翼',
      mappingTitle: '修长电浆毒刺鞭尾纵劈双分 → 尾部水翼安定鳍与漂浮缎带 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '五鳃腹甲·悬浮水翼长腿',
      mappingTitle: '象牙白腹鳃导流槽下拉延展 → 离地悬浮姿态的流线水翼女武神双腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '沧穹翼冠·魔鬼鱼战盔',
      mappingTitle: '双侧翼冠耳鳍展开 → 沧穹水翼女武神战盔 (280件)',
    },
  ],
  m_crab: [
    {
      id: 'smokestack_shoulders',
      shortLabel: '非对称巨螯·攻城液压粉碎钳',
      mappingTitle: '右大左小的霸海帝王蟹双巨螯直接强化 → 双臂攻城级液压粉碎巨钳 (480件)',
    },
    {
      id: 'windshield_matrix',
      shortLabel: '棘刺宽蟹壳·重装堡垒胸甲',
      mappingTitle: '厚重赤红刺甲帝王蟹背壳翻转锁死 → 2.4米超宽攻城堡垒穹顶胸甲 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '六条节肢步足·背翼排刺盾',
      mappingTitle: '外展3.1米的六条蜘蛛蟹步足向上收束 → 双肩与背部厚重排刺盾甲阵列 (420件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '腹甲折板·重装裙甲炮台',
      mappingTitle: '坚固腹甲节板展开 → 堡垒腰际重装裙甲与深海气压平衡阀 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '重甲步基·低重心攻城巨腿',
      mappingTitle: '粗壮基节装甲下折撑地 → 稳如海底山岳的低重心宽跨步重装双腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '双柄复眼·铁螯皇冠战盔',
      mappingTitle: '高耸复眼眼柄与锯齿额棘聚合 → 霸海铁螯攻城统帅战盔 (280件)',
    },
  ],
  m_seahorse: [
    {
      id: 'windshield_matrix',
      shortLabel: '翠麟骨节环·龙宫轻骑胸甲',
      mappingTitle: '海马直立S形骨节环甲竖直锁合 → 翡翠与赤金交错的龙宫轻骑胸甲 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '高频扇背鳍·翠叶海龙披风',
      mappingTitle: '每秒高频扇动的透明扇状背鳍与叶海龙飘带展开 → 龙宫翠叶流体披风 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '胸鳍臂甲·珊瑚螺旋长枪',
      mappingTitle: '颊侧胸鳍化作臂甲并延展2.8米深海珊瑚螺旋骑士长枪与离子流炮 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '对数螺旋卷尾·龙宫尾翼',
      mappingTitle: '标志性向前卷曲的海马螺旋尾舒展后扬 → 悬浮龙宫骑士平衡龙尾 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '腹脊龙骨·悬浮龙骑长腿',
      mappingTitle: '翠麟腹脊龙骨分裂延展 → 优雅离地悬浮的龙宫枪骑兵修长护胫腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '长管海马吻·珊瑚皇冠战盔',
      mappingTitle: '经典长管海马吻部与星形头冠重构 → 龙宫翠麟皇冠骑士战盔 (280件)',
    },
  ],
  m_anglerfish: [
    {
      id: 'grille_abdomen',
      shortLabel: '荧光钓竿·过顶幽渊提灯',
      mappingTitle: '深海鮟鱇标志性弯曲钓竿与发光诱饵球升顶 → 悬垂头盔前方的幽渊提灯信标 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '巨型獠牙下颚·吞渊锯颚臂',
      mappingTitle: '布满半透明针状獠牙的深渊巨颚拆解双持 → 右臂吞渊獠牙巨颚拳与左臂深海流炮 (480件)',
    },
    {
      id: 'windshield_matrix',
      shortLabel: '幽渊球躯·发光鳃孔重胸甲',
      mappingTitle: '黑蓝深渊球状鱼体翻折压缩 → 散发琥珀微光的佝偻狂战士重胸甲 (360件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '宽扇尾胸鳍·深渊推进背翼',
      mappingTitle: '厚实胸鳍与裂锯尾鳍转移背部 → 深海暗流推进背翼阵列 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '深渊压载腹甲·逆曲猎食腿',
      mappingTitle: '高压压载腹甲纵劈下折 → 低伏暴走姿态的逆曲深渊狂战双腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '幽渊灯魔·棘刺凶煞战盔',
      mappingTitle: '深渊巨颅棘刺眉骨聚拢 → 幽渊灯魔凶煞狂战头盔 (280件)',
    },
  ],
};

// ============================================================================
// WHOLE-RIG TRANSFORMATION TRAJECTORY & LIVE DYNAMICS FOR THE 5 MARINE MECHAS
// ============================================================================
export function evaluateDeepSeaFiveWholeRigTrajectoryInPlace(
  charId: DeepSeaFiveId,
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
  out.pivotY = 1.85;
  out.vortexIntensity01 = env * 0.72;

  switch (charId) {
    case 'm_octopus': {
      // Hydro-jet spiral ascension: jets upward 1.28m while twisting 360° in a sleek fluid vortex!
      out.liftY = env2 * 1.28;
      out.yawRad = smoothstep(0.10, 0.90, c) * Math.PI * 2;
      out.pitchRad = -env * 0.18;
      break;
    }
    case 'm_mantaray': {
      // Graceful barrel-breach arc rising 1.55m above seabed before settling into Valkyrie hover!
      out.liftY = env2 * 1.55;
      out.pitchRad = Math.sin(c * Math.PI * 2) * 0.24 * env;
      out.rollRad = Math.sin(c * Math.PI * 2) * 0.18 * env;
      break;
    }
    case 'm_crab': {
      // Heavy seismic seabed crunch — braces low, then hydraulically jacks up into Siege Fortress!
      out.liftY = Math.max(0, env2 * 0.42 - Math.sin(c * Math.PI * 2) * 0.12 * env);
      out.pitchRad = env * 0.14;
      out.slamImpactWindow = c > 0.78 && c < 0.92;
      break;
    }
    case 'm_seahorse': {
      // Vertical corkscrew water-spout ascent rising 1.15m with regal lance flourish
      out.liftY = env2 * 1.15;
      out.rollRad = Math.sin(c * Math.PI * 2) * 0.14 * env;
      out.pitchRad = -env * 0.14;
      break;
    }
    case 'm_anglerfish': {
      // Abyssal ambush lunge: dips low, snaps jaws open upward, surges into hunched lantern berserker!
      out.liftY = env2 * 0.78;
      out.forwardSurgeZ = Math.sin(c * Math.PI) * 0.45 * env;
      out.pitchRad = Math.sin(c * Math.PI * 2) * 0.22 * env;
      break;
    }
  }
  return out;
}

export function applyDeepSeaFivePartLiveDynamicsInPlace(
  charId: CybertronCharacterId,
  spec: PartKinematicsSpec,
  p: number,
  _truckBlend: number,
  mechaBlend: number,
  elapsedSec: number,
  out: ClassicPartLiveScratch
): void {
  if (!isDeepSeaFiveCharacter(charId)) return;

  const mechaWeight = smoothstep(0.62, 0.96, p) * Math.max(mechaBlend, 0.001);
  if (mechaWeight <= 0.001) return;

  switch (charId) {
    case 'm_octopus': {
      // Hovering tentacle pillars & whip arms ripple continuously in underwater current!
      if (spec.name.startsWith('OctopusHoverTentacle_') || spec.name.startsWith('OctopusWhipTentacle_')) {
        const segU = spec.beastAnim?.segU ?? 0.5;
        const side = spec.beastAnim?.side ?? 1;
        const phase = elapsedSec * 2.8 - segU * 3.8 + side * 0.8;
        out.pos[0] += Math.sin(phase) * 0.16 * segU * mechaWeight;
        out.pos[2] += Math.cos(phase * 0.85) * 0.14 * segU * mechaWeight;
        out.rot[2] += Math.sin(phase) * 0.18 * segU * mechaWeight;
      } else if (spec.name.startsWith('OctopusAbyssalHaloNode_')) {
        const orbit = Math.sin(elapsedSec * 2.2 + spec.id * 0.1) * 0.08 * mechaWeight;
        out.pos[1] += orbit;
        out.rot[2] += elapsedSec * 0.4 * mechaWeight;
      }
      break;
    }
    case 'm_mantaray': {
      // Sweeping dorsal hydrofoil wings undulate with graceful manta wave in Mecha Mode!
      if (spec.name.startsWith('MantaPectoralWing_')) {
        const segU = spec.beastAnim?.segU ?? 0.5;
        const side = spec.beastAnim?.side ?? 1;
        const wave = Math.sin(elapsedSec * 2.6 - segU * 2.4) * 0.28 * segU * mechaWeight;
        out.pos[1] += wave * 0.45;
        out.pos[2] += Math.cos(elapsedSec * 2.6 - segU * 2.4) * 0.16 * segU * mechaWeight;
        out.rot[2] += side * wave * 0.55;
      }
      break;
    }
    case 'm_crab': {
      // Hydraulic mega-claws rhythmically clack & breathe with menacing pressure surges!
      if (spec.name.startsWith('CrabSiegePincerJaw_')) {
        const side = spec.beastAnim?.side ?? 1;
        const clack = Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * 3.1 + (side > 0 ? 0 : 1.6)), 3.0) * mechaWeight;
        out.pos[1] += (spec.id % 2 === 0 ? 1 : -1) * clack * 0.09;
        out.rot[0] += (spec.id % 2 === 0 ? -1 : 1) * clack * 0.18;
      }
      break;
    }
    case 'm_seahorse': {
      // High-frequency fluttering emerald dorsal cape fins & gently curling tail!
      if (spec.name.startsWith('SeahorseLeafyDorsalFin_')) {
        const segU = spec.beastAnim?.segU ?? 0.5;
        const side = spec.beastAnim?.side ?? 1;
        const flutter = Math.sin(elapsedSec * 9.5 - segU * 4.2) * 0.12 * segU * mechaWeight;
        out.pos[0] += side * flutter;
        out.rot[1] += side * flutter * 1.4;
      }
      break;
    }
    case 'm_anglerfish': {
      // Overhead bioluminescent esca lantern bobs & sways like a hypnotic abyssal pendulum!
      if (spec.name.startsWith('AnglerBiolumEscaBulb_') || spec.name.startsWith('AnglerLureRod_')) {
        const segU = spec.beastAnim?.segU ?? 0.8;
        const sway = Math.sin(elapsedSec * 2.4) * 0.22 * segU * segU * mechaWeight;
        const bob = Math.cos(elapsedSec * 3.2) * 0.10 * segU * mechaWeight;
        out.pos[0] += sway;
        out.pos[1] += bob;
        out.rot[2] += sway * 0.45;
      }
      break;
    }
  }
}

export function formatDeepSeaFiveTransformPhaseReadout(
  charId: CybertronCharacterId,
  p: number
): string | null {
  if (!isDeepSeaFiveCharacter(charId)) return null;
  const pct = Math.round(clamp01(p) * 100);
  const labelMap: Record<DeepSeaFiveId, [string, string, string]> = {
    m_octopus: ['深渊巨章 · 八腕喷流巡航', '触腕旋涡升空重构', '深渊触皇 · 悬浮触须王座'],
    m_mantaray: ['沧穹魔鬼 · 7.6米滑翔态', '水翼破浪跃升重构', '沧穹女武神 · 水翼浮空态'],
    m_crab: ['霸海帝王蟹 · 侧行巨螯态', '攻城蟹甲液压立起', '霸海铁螯 · 重装双钳堡垒'],
    m_seahorse: ['龙宫翠麟海马 · 竖游悬停态', '螺旋龙尾水柱升腾', '龙宫海龙 · 翠麟悬浮枪骑'],
    m_anglerfish: ['幽渊灯魔鮟鱇 · 提灯伏击态', '幽渊巨颚噬浪重构', '幽渊灯魔 · 提灯狂战态'],
  };
  const [altText, midText, mechaText] = labelMap[charId];
  if (p <= 0.04) return `${altText} · 0%`;
  if (p >= 0.96) return `${mechaText} · 100%`;
  return `${midText} · ${pct}%`;
}
