import {makePteranodon} from './pteranodonBody';
import {makeAllosaurus} from './allosaurusBody';
import {makeDilophosaurus} from './dilophosaurusBody';
import {makeParasaurolophus} from './parasaurolophusBody';
import {makeAnkylosaurus} from './ankylosaurusBody';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {makeRaptorBody} from './velociraptorBody';
import type { FullForgePartBlueprint } from './forgeAssembly514';
import type { BeastGaitFamily } from './beastLocomotion';
import { createCollector } from './forgeCharacters';

// ============================================================================
// 4. VELOCIRAPTOR (`j_velociraptor` — 3-Segment Sickle-Claw Hunter <-> 55° Crouch-Sprint Shinobi)
// ============================================================================
export function buildVelociraptor2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'theropod_biped';
  const headY = 2.38;
  const headZ = 1.62;
  const hipY = 1.76;
  const hipX = 0.66;

  // GROUP 1 (`windshield_matrix`, 360): `迅捷龙首·咬合胸甲`
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 179;
    const isJaw = idx < 44;
    const isTooth = isJaw && idx % 4 === 0 && idx >= 12;
    const isBeastEye = idx >= 44 && idx < 50;
    const snoutTaper = 1 - u * 0.56;

    return {
      name: `RaptorHeadChest_${i}`,
      isExteriorArmor: !isTooth && idx % 2 === 0,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : isBeastEye
            ? 'opticVisorStrip'
            : isTooth
              ? 'pointedKneeSpire'
              : idx % 3 === 0
                ? 'armorPlateTapered'
                : 'armorPlateWide',
      matKey:
        i < 4 || isBeastEye
          ? 'energonOrange'
          : isTooth
            ? 'mirrorChrome'
            : idx % 3 === 0
              ? 'dragonEmerald'
              : idx % 3 === 1
                ? 'carbonStealth'
                : 'jungleAmber',
      baseScale: isTooth ? [0.24, 0.38, 0.24] : isBeastEye ? [0.28, 0.24, 0.36] : [0.48, 0.44, 0.58],
      truckPos: isBeastEye
        ? [side * 0.22, headY + 0.10, headZ + 0.18]
        : [
            side * (0.26 * snoutTaper),
            headY + (isJaw ? -0.22 - u * 0.06 : 0.08 * (1 - u * 0.4)) + (isTooth ? 0.09 : 0),
            headZ - 0.38 + u * 1.28,
          ],
      truckRot: [isJaw ? 0.24 : 0.05, side * 0.12, 0],
      mechaPos: [
        side * (0.16 + (idx % 5) * 0.12),
        2.54 + u * 0.94,
        -0.06 + u * 1.02 + Math.cos(((idx % 5) / 4) * Math.PI * 0.5) * 0.12,
      ],
      mechaRot: [0.96, side * -0.16, 0],
      window: [0.22, 0.84],
      hingeArc: [side * 0.18, 0.18, 0.15],
      spinRole: i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: isJaw ? 'jaw' : 'head', side, limbIndex: 0, segU: 0.78 + u * 0.22, pivot: [0, headY - 0.12, headZ - 0.3] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `平衡细尾·背挂手里剑与360°束腰环`
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isShuriken = idx < 112;
    if (isShuriken) {
      const bladeArm = i % 4;
      const uBlade = Math.floor(i / 4) / 55;
      const ang = bladeArm * (Math.PI * 0.5) + Math.PI * 0.25;
      const rad = 0.22 + uBlade * 1.26;
      const uTail = idx / 111;
      const isBladeTip = idx >= 102;
      return {
        name: `RaptorBackShuriken_${i}`,
        isExteriorArmor: true,
        geoKind: uBlade > 0.75 ? 'pointedKneeSpire' : 'energonBlade',
        matKey: isBladeTip ? 'opticCyan' : uBlade > 0.65 ? 'mirrorChrome' : idx % 2 === 0 ? 'heatBluedTitanium' : 'carbonStealth',
        baseScale: [0.36, 0.56, 0.36],
        truckPos: [
          side * (0.22 * (1 - uTail * 0.78)),
          hipY + 0.06 + Math.sin(uTail * Math.PI) * 0.10 - uTail * 0.18,
          -0.68 - uTail * 2.74,
        ],
        truckRot: [-0.05, 0, 0],
        mechaPos: [
          Math.cos(ang) * rad,
          3.48 + Math.sin(ang) * rad * 0.58,
          0.32 - Math.sin(ang) * rad * 0.80,
        ],
        mechaRot: [0.96, 0, ang],
        window: [0.24, 0.88],
        hingeArc: [side * 0.28, 0.24, -0.22],
        beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: uTail, pivot: [0, hipY, -0.68] },
        limbBinding: 'torso',
      };
    }

    const bIdx = idx - 112;
    const f = bIdx / 97;
    const cylAng = ((bIdx % 14) / 14) * Math.PI * 2;
    const wTier = Math.floor(bIdx / 14) / 6;
    return {
      name: `RaptorLeanWaist_${i}`,
      isExteriorArmor: bIdx % 2 === 0,
      geoKind: bIdx % 3 === 0 ? 'planetaryGear' : bIdx % 2 === 0 ? 'armorPlateTapered' : 'solidInnerHull',
      matKey: bIdx % 4 === 0 ? 'hydraulicBrass' : bIdx % 3 === 0 ? 'dragonEmerald' : 'carbonStealth',
      baseScale: [0.46, 0.44, 0.48],
      truckPos: [
        side * (0.18 + Math.sin(f * Math.PI) * 0.24),
        hipY - 0.18 + f * 0.46 + ((bIdx % 3) - 1) * 0.08,
        -0.58 + f * 1.92,
      ],
      truckRot: [-0.24 + f * 0.42, 0, 0],
      mechaPos: [
        Math.cos(cylAng) * (0.36 + wTier * 0.08),
        2.30 + wTier * 0.58,
        -0.16 + wTier * 0.36 + Math.sin(cylAng) * 0.28,
      ],
      mechaRot: [0.82, -cylAng, 0],
      window: [0.22, 0.80],
      hingeArc: [side * 0.16, 0.16, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: f, pivot: [0, hipY, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `三段羽翼前爪·忍者飘带与密封肩轴`
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isScarf = idx < 84;
    const segFore = (idx % 30) / 29;
    let bfx = side * 0.46;
    let bfy = 0;
    let bfz = 0;
    let bfPitch = 0;
    if (segFore < 0.36) {
      const t = segFore / 0.36;
      bfy = hipY - 0.06 - t * 0.42;
      bfz = 0.98 - t * 0.26;
      bfPitch = 0.56;
    } else if (segFore < 0.74) {
      const t = (segFore - 0.36) / 0.38;
      bfy = hipY - 0.48 - t * 0.26;
      bfz = 0.72 + t * 0.44;
      bfPitch = -0.78;
    } else {
      const t = (segFore - 0.74) / 0.26;
      bfx += ((idx % 3) - 1) * 0.06;
      bfy = Math.max(0.76, hipY - 0.74 - t * 0.22);
      bfz = 1.16 + t * 0.24;
      bfPitch = 0.48;
    }

    if (isScarf) {
      const uScarf = idx / 83;
      return {
        name: `RaptorNinjaScarf_${i}`,
        isExteriorArmor: true,
        geoKind: 'armorWingFin',
        matKey: idx >= 76 ? 'opticCyan' : idx % 2 === 0 ? 'caliperRed' : 'dragonEmerald',
        baseScale: [0.42, 0.28, 0.68],
        truckPos: [bfx, bfy, bfz],
        truckRot: [bfPitch, 0, side * 0.24],
        mechaPos: [
          side * (0.26 + uScarf * 0.64),
          3.68 + Math.sin(uScarf * Math.PI) * 0.28 - uScarf * 0.22,
          0.95 - uScarf * 2.95,
        ],
        mechaRot: [0.18, side * -0.18, side * 0.25],
        window: [0.26, 0.88],
        hingeArc: [side * 0.24, 0.22, -0.24],
        beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU: segFore, pivot: [side * 0.46, hipY - 0.06, 0.98] },
        limbBinding: 'torso',
      };
    }

    const aIdx = idx - 84;
    const isShoulderCollar = aIdx < 20;
    const uArm = Math.max(0, (aIdx - 20) / 135);
    return {
      name: `RaptorShinobiArm_${i}`,
      isExteriorArmor: !isShoulderCollar && aIdx % 2 === 0,
      geoKind: isShoulderCollar ? 'planetaryGear' : uArm < 0.42 ? 'armorPlatePauldron' : 'armorPlateShin',
      matKey: isShoulderCollar ? 'hydraulicBrass' : aIdx % 3 === 0 ? 'dragonEmerald' : 'carbonStealth',
      baseScale: [0.50, 0.48, 0.54],
      truckPos: [bfx, bfy + 0.06, bfz - 0.04],
      truckRot: [bfPitch, 0, 0],
      mechaPos: isShoulderCollar
        ? [side * (0.62 + (aIdx % 3) * 0.08), 3.42 + ((aIdx % 3) - 1) * 0.06, 0.82]
        : [
            side * (0.82 + uArm * 0.32),
            3.42 - uArm * 0.52,
            0.84 - uArm * 0.78,
          ],
      mechaRot: [0.68, 0, side * 0.26],
      window: [0.24, 0.86],
      hingeArc: [side * 0.24, 0.18, 0.14],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU: segFore, pivot: [side * 0.46, hipY - 0.06, 0.98] },
      limbBinding: !isShoulderCollar && uArm >= 0.48 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `镰刀杀戮趾·反手双腕刃`
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uBlade = idx / 179;
    const isPlasmaTip = idx >= 168;
    const clawArc = uBlade * Math.PI * 0.82;
    return {
      name: `RaptorReverseBlade_${i}`,
      isExteriorArmor: true,
      geoKind: uBlade > 0.78 ? 'pointedKneeSpire' : idx % 2 === 0 ? 'cybertronianEarFin' : 'energonBlade',
      matKey: isPlasmaTip ? 'opticCyan' : uBlade > 0.55 ? 'mirrorChrome' : idx % 3 === 0 ? 'heatBluedTitanium' : 'silverClearcoat',
      baseScale: [0.36, 0.68, 0.52],
      truckPos: [
        side * (hipX - 0.16),
        0.16 + Math.sin(clawArc) * 0.44,
        0.04 + (1 - Math.cos(clawArc)) * 0.42,
      ],
      truckRot: [-0.86 + uBlade * 1.15, 0, 0],
      mechaPos: [
        side * (1.14 + uBlade * 0.36),
        2.90 + uBlade * 0.96 + Math.sin(uBlade * Math.PI) * 0.34,
        0.08 - uBlade * 1.92,
      ],
      mechaRot: [-1.18 - uBlade * 0.42, side * -0.18, side * 0.18],
      window: [0.22, 0.90],
      hingeArc: [side * 0.28, 0.20, -0.22],
      spinRole: i === 359 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'leg', side, limbIndex: 0, segU: 0.96, pivot: [side * hipX, hipY, -0.18] },
      limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `三段趾行弹簧后肢·疾风靴`
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.46;
    const tSeg = isShin ? (uLeg - 0.46) / 0.54 : uLeg / 0.46;

    let by = 0;
    let bz = 0;
    let bPitch = 0;
    if (uLeg < 0.36) {
      const t = uLeg / 0.36;
      by = hipY - t * 0.62;
      bz = -0.18 + t * 0.44;
      bPitch = -0.58;
    } else if (uLeg < 0.72) {
      const t = (uLeg - 0.36) / 0.36;
      by = hipY - 0.62 - t * 0.58;
      bz = 0.26 - t * 0.74;
      bPitch = 0.78;
    } else if (uLeg < 0.90) {
      const t = (uLeg - 0.72) / 0.18;
      by = hipY - 1.20 - t * 0.38;
      bz = -0.48 + t * 0.54;
      bPitch = -0.82;
    } else {
      const t = (uLeg - 0.90) / 0.10;
      by = 0.16;
      bz = 0.06 + t * 0.32;
      bPitch = Math.PI * 0.46;
    }

    const mx = side * (0.54 + ((idx % 3) - 1) * 0.07);
    const my =
      side < 0
        ? isShin
          ? Math.max(0.18, 1.52 * (1 - tSeg) + 0.18 * tSeg)
          : 2.38 * (1 - tSeg) + 1.52 * tSeg
        : Math.max(0.20, 2.38 * (1 - uLeg) + 0.20 * uLeg);
    const mz =
      side < 0
        ? isShin
          ? 0.86 + tSeg * 0.08
          : -0.12 + tSeg * 0.98
        : -0.14 - uLeg * 1.10;

    return {
      name: isShin ? `ShinGreaveGuard_Raptor_${i}` : `RaptorSpringThigh_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uLeg > 0.88 ? 'clawToeSegment' : isShin ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: idx % 4 === 0 ? 'hydraulicBrass' : idx % 3 === 0 ? 'dragonEmerald' : idx % 3 === 1 ? 'jungleAmber' : 'carbonStealth',
      baseScale: [0.54, 0.58, 0.56],
      truckPos: [side * hipX + (uLeg > 0.90 ? ((idx % 3) - 1) * 0.09 : 0), by, bz],
      truckRot: [bPitch, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [side < 0 ? (isShin ? 0.08 : -0.88) : 0.54, 0, 0],
      window: [0.16, 0.78],
      hingeArc: [side * 0.20, 0.16, -0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: 0, segU: uLeg, pivot: [side * hipX, hipY, -0.18] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `狭长猎杀目镜·潜行与颈甲`
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isSlitVisor = i < 20;
    const isNeckGorget = i >= 20 && i < 56;
    const isSweptEar = i >= 56 && i < 112;
    const u = ((i - 56) % 56) / 55;
    const gAng = ((i - 20) / 36) * Math.PI * 2;
    return {
      name: isSlitVisor ? `RaptorShinobiSlitVisor_${i}` : `RaptorShinobiMask_${i}`,
      isExteriorArmor: !isSlitVisor && !isNeckGorget,
      geoKind: isSlitVisor ? 'opticVisorStrip' : isNeckGorget ? 'planetaryGear' : isSweptEar ? 'cybertronianEarFin' : 'battlemaskPlate',
      matKey: isSlitVisor ? 'energonOrange' : isNeckGorget ? 'hydraulicBrass' : i % 2 === 0 ? 'carbonStealth' : 'dragonEmerald',
      baseScale: isSweptEar ? [0.36, 0.64, 0.50] : [0.44, 0.40, 0.48],
      truckPos: [side * 0.22, hipY + 0.12, 0.42 + (i % 5) * 0.14],
      truckRot: [-0.28, 0, 0],
      mechaPos: isNeckGorget
        ? [Math.cos(gAng) * 0.24, 3.52, 1.06 + Math.sin(gAng) * 0.22]
        : isSweptEar
          ? [side * (0.24 + u * 0.24), 3.84 + u * 0.26, 1.32 - u * 0.44]
          : [side * (0.12 + (i % 3) * 0.06), 3.68 + (i % 3) * 0.08, 1.34 + (isSlitVisor ? 0.24 : (i % 3) * 0.08)],
      mechaRot: [0.58, 0, side * (isSweptEar ? 0.28 : 0)],
      window: [0.52, 0.96],
      hingeArc: [side * 0.14, 0.22, 0.18],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.72, pivot: [0, hipY, 0.4] },
      limbBinding: 'head',
    };
  });

  return makeRaptorBody(col.finalize());
}

// ============================================================================
// 6. ANKYLOSAURUS (`j_ankylosaurus` — 3-Segment Armored Tank-Dino <-> 1:1 Dwarven Xuanwu Juggernaut)
// ============================================================================
export function buildAnkylosaurus2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'sauropod_quad';
  const legSpreadX = 1.08;
  const pivotY = 1.26;

  // GROUP 1 (`windshield_matrix`, 360): `尾椎腱索·柔性铁链与角盔龙吻`
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isChain = idx < 110;
    if (isChain) {
      const u = idx / 109;
      const sag = Math.sin(u * Math.PI) * 0.42;
      return {
        name: `AnkyloFlexChain_${i}`,
        isExteriorArmor: false,
        geoKind: idx % 2 === 0 ? 'matrixTurbineRing' : 'planetaryGear',
        matKey: idx % 3 === 0 ? 'hydraulicBrass' : 'darkGunmetal',
        baseScale: [0.46, 0.46, 0.48],
        truckPos: [side * 0.20 * (1 - u * 0.4), 1.12 - u * 0.28, -1.16 - u * 1.66],
        truckRot: [0, 0, 0],
        mechaPos: [
          0.38 + u * 1.48 + side * 0.04,
          Math.max(0.24, 2.34 * (1 - u) + 0.58 * u - sag),
          0.78 + u * 0.14,
        ],
        mechaRot: [idx % 2 === 0 ? Math.PI * 0.5 : 0, u * 1.2, 0.65],
        window: [0.24, 0.88],
        hingeArc: [0.24, 0.18, 0.16],
        beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u * 0.72, pivot: [0, 1.15, -1.16] },
        limbBinding: 'forearm_r',
      };
    }

    const sIdx = idx - 110;
    const f = sIdx / 69;
    const isSquamosalHorn = sIdx < 16;
    const isBeastEye = sIdx >= 16 && sIdx < 20;
    return {
      name: `AnkyloArmoredSnoutCollar_${i}`,
      isExteriorArmor: true,
      geoKind: isSquamosalHorn ? 'pointedKneeSpire' : isBeastEye ? 'opticVisorStrip' : 'armorPlateWide',
      matKey: isBeastEye ? 'energonOrange' : isSquamosalHorn ? 'ivoryWhiteClearcoat' : sIdx % 2 === 0 ? 'jungleAmber' : 'copperActuator',
      baseScale: isSquamosalHorn ? [0.42, 0.66, 0.42] : [0.58, 0.48, 0.58],
      truckPos: isSquamosalHorn
        ? [side * (0.48 + (sIdx % 4) * 0.06), 1.24 + (sIdx % 2 === 0 ? 0.22 : -0.16), 1.38 + (sIdx % 4) * 0.08]
        : [side * (0.40 * (1 - f * 0.52)), 1.06 + (1 - f) * 0.24, 1.28 + f * 1.08],
      truckRot: [0.18, 0, isSquamosalHorn ? side * -0.58 : 0],
      mechaPos: [side * (0.26 + (sIdx % 4) * 0.22), 2.96 + (sIdx % 3) * 0.14, 0.54 + (sIdx % 2) * 0.08],
      mechaRot: [0.18, 0, 0],
      window: [0.20, 0.84],
      hingeArc: [side * 0.18, 0.18, 0.16],
      spinRole: i === 220 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: f, pivot: [0, 1.18, 1.24] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `多边刺甲·玄武背壳`
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const colU = (idx % 14) / 13;
    const rowU = Math.floor(idx / 14) / 14;
    const isRimSpike = idx % 14 >= 11;
    const domeZ = -1.08 + Math.sin(rowU * Math.PI) * 0.25 + (1 - colU) * 0.18;

    return {
      name: `AnkyloXuanwuShell_${i}`,
      isExteriorArmor: true,
      geoKind: isRimSpike ? 'pointedKneeSpire' : 'armorPlatePauldron',
      matKey: isRimSpike ? 'ivoryWhiteClearcoat' : idx % 3 === 0 ? 'jungleAmber' : idx % 3 === 1 ? 'copperActuator' : 'hydraulicBrass',
      baseScale: isRimSpike ? [0.54, 0.82, 0.54] : [0.72, 0.58, 0.70],
      truckPos: [
        side * (0.18 + colU * 1.12 * Math.sin(0.28 + rowU * 2.55)),
        1.26 + (1 - colU * colU) * 0.52 + (isRimSpike ? 0.08 : 0),
        -1.22 + rowU * 2.48,
      ],
      truckRot: [0, 0, side * -colU * 0.88],
      mechaPos: [
        side * (0.16 + colU * 1.48 * Math.sin(0.25 + rowU * 2.5)),
        1.92 + Math.sin(rowU * Math.PI * 0.86) * 1.66 * (1 - colU * colU * 0.46),
        domeZ + colU * 0.42,
      ],
      mechaRot: [0.34, side * 0.26, side * -colU * 0.96],
      window: [0.22, 0.86],
      hingeArc: [side * 0.26, 0.22, -0.18],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: rowU, pivot: [0, 1.24, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `坦克腹底·360°防爆腰腹与三段前肢`
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isChestSlab = idx < 110;
    if (isChestSlab) {
      const wAng = ((idx % 16) / 16) * Math.PI * 2;
      const wTier = Math.floor(idx / 16) / 6;
      return {
        name: `AnkyloBlastChestSlab_${i}`,
        isExteriorArmor: idx % 2 === 0,
        geoKind: idx % 4 === 0 ? 'bumperBeam' : 'armorPlateWide',
        matKey: idx % 5 === 0 ? 'hazardStripeCoat' : idx % 2 === 0 ? 'copperActuator' : 'darkGunmetal',
        baseScale: [0.72, 0.56, 0.64],
        truckPos: [side * (0.24 + (idx % 4) * 0.22), 0.78 + (idx % 2) * 0.14, -0.96 + (idx / 109) * 2.06],
        truckRot: [0, 0, 0],
        mechaPos: [
          Math.cos(wAng) * 0.98 + side * 0.14,
          1.92 + wTier * 1.18,
          Math.sin(wAng) * 0.56 + 0.12,
        ],
        mechaRot: [0.16, -wAng, 0],
        window: [0.22, 0.82],
        hingeArc: [side * 0.20, 0.16, 0.14],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: idx / 109, pivot: [0, pivotY, 0] },
        limbBinding: 'torso',
      };
    }

    const uArm = (idx - 110) / 129;
    let bfx = side * legSpreadX;
    let bfy = 0;
    let bfz = 0;
    let bfPitch = 0;
    if (uArm < 0.42) {
      const t = uArm / 0.42;
      bfx = side * (legSpreadX + t * 0.16);
      bfy = pivotY - t * 0.52;
      bfz = 1.06 - t * 0.30;
      bfPitch = 0.52;
    } else if (uArm < 0.82) {
      const t = (uArm - 0.42) / 0.40;
      bfx = side * (legSpreadX + 0.16 * (1 - t));
      bfy = pivotY - 0.52 - t * 0.46;
      bfz = 0.76 + t * 0.38;
      bfPitch = -0.64;
    } else {
      const t = (uArm - 0.82) / 0.18;
      bfx = side * legSpreadX + ((idx % 3) - 1) * 0.08;
      bfy = 0.18;
      bfz = 1.14 + t * 0.22;
      bfPitch = Math.PI * 0.44;
    }

    const armPos: [number, number, number] =
      side < 0
        ? [-1.36 + uArm * 1.66, 3.08 - uArm * 0.72, 0.18 + uArm * 0.62]
        : [1.42 - uArm * 0.54, 3.08 - uArm * 0.84, 0.18 + uArm * 0.68];

    return {
      name: `AnkyloDwarvenArm_${i}`,
      isExteriorArmor: true,
      geoKind: uArm < 0.16 ? 'planetaryGear' : uArm < 0.48 ? 'armorPlatePauldron' : 'armorPlateBoot',
      matKey: uArm < 0.16 ? 'hydraulicBrass' : idx % 2 === 0 ? 'jungleAmber' : 'hydraulicBrass',
      baseScale: [0.70, 0.62, 0.68],
      truckPos: [bfx, bfy, bfz],
      truckRot: [bfPitch, 0, side * -0.14],
      mechaPos: armPos,
      mechaRot: [-0.65, side < 0 ? -0.58 : 0.24, side * 0.28],
      window: [0.26, 0.86],
      hingeArc: [side * 0.26, 0.18, 0.14],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU: uArm, pivot: [side * legSpreadX, pivotY, 1.06] },
      limbBinding: uArm >= 0.48 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `巨型骨锤·锁链流星锤`
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const golden = Math.PI * (3 - Math.sqrt(5));
    const ySph = 1 - (i / 359) * 2;
    const rPlanar = Math.sqrt(Math.max(0, 1 - ySph * ySph));
    const theta = golden * i;
    const isSpike = i % 5 === 0;
    const isCoreGlow = i % 24 === 0;
    const rad = isSpike ? 0.64 : 0.44;
    const dx = Math.cos(theta) * rPlanar * rad;
    const dy = ySph * rad;
    const dz = Math.sin(theta) * rPlanar * rad;

    return {
      name: `AnkyloMeteorMace_${i}`,
      isExteriorArmor: true,
      geoKind: isSpike ? 'pointedKneeSpire' : i % 3 === 0 ? 'planetaryGear' : 'armorPlatePauldron',
      matKey: isCoreGlow ? 'energonOrange' : isSpike ? 'ivoryWhiteClearcoat' : i % 2 === 0 ? 'copperActuator' : 'hydraulicBrass',
      baseScale: isSpike ? [0.54, 0.84, 0.54] : [0.68, 0.64, 0.68],
      truckPos: [side * (0.44 + Math.abs(dx) * 0.45), 0.72 + dy * 0.42, -2.86 + dz * 0.55],
      truckRot: [theta, ySph, 0],
      mechaPos: [1.86 + dx, Math.max(0.14, 0.56 + dy), 0.92 + dz],
      mechaRot: [dy * 1.8, theta, -dx * 1.8],
      window: [0.24, 0.92],
      hingeArc: [0.42, 0.28, 0.26],
      spinRole: i === 359 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: 0.95, pivot: [0, 1.15, -1.16] },
      limbBinding: 'forearm_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `三段重甲后肢·铆地重靴`
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.46;

    let bhy = 0;
    let bhz = 0;
    let bhPitch = 0;
    if (uLeg < 0.40) {
      const t = uLeg / 0.40;
      bhy = pivotY + 0.06 - t * 0.52;
      bhz = -1.04 + t * 0.30;
      bhPitch = -0.52;
    } else if (uLeg < 0.80) {
      const t = (uLeg - 0.40) / 0.40;
      bhy = pivotY - 0.46 - t * 0.50;
      bhz = -0.74 - t * 0.58;
      bhPitch = 0.72;
    } else {
      const t = (uLeg - 0.80) / 0.20;
      bhy = 0.18;
      bhz = -1.32 + t * 0.44;
      bhPitch = Math.PI * 0.44;
    }

    return {
      name: isShin ? `ShinGreaveGuard_Ankylo_${i}` : `AnkyloSquatPillar_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uLeg > 0.78 ? 'armorPlateBoot' : isShin ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: idx % 5 === 0 ? 'hazardStripeCoat' : idx % 2 === 0 ? 'jungleAmber' : 'darkGunmetal',
      baseScale: [0.76, 0.58, 0.76],
      truckPos: [side * legSpreadX + ((idx % 3) - 1) * 0.08, bhy, bhz],
      truckRot: [bhPitch, 0, 0],
      mechaPos: [
        side * (0.94 + uLeg * 0.22 + ((idx % 3) - 1) * 0.10),
        Math.max(0.18, 2.02 * (1 - uLeg) + 0.18 * uLeg),
        ((idx % 3) - 1) * 0.12 + (uLeg > 0.8 ? 0.18 : 0),
      ],
      mechaRot: [0, 0, side * -0.14],
      window: [0.16, 0.78],
      hingeArc: [side * 0.22, 0.14, -0.12],
      beastAnim: { gait, role: 'hindleg', side, limbIndex: 1, segU: uLeg, pivot: [side * legSpreadX, pivotY + 0.06, -1.04] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `防爆圆桶盔·霸体` (`headMaxY < 3.95`!)
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const ang = (i / 280) * Math.PI * 2;
    const tier = i % 5;
    const isSlit = i < 16;
    return {
      name: isSlit ? `AnkyloBarrelSlitOptic_${i}` : `AnkyloBlastBarrelHelm_${i}`,
      isExteriorArmor: !isSlit,
      geoKind: isSlit ? 'opticVisorStrip' : tier === 4 ? 'armorRivetBolt' : 'solidInnerHull',
      matKey: isSlit ? 'energonOrange' : i % 3 === 0 ? 'copperActuator' : 'brushedTitanium',
      baseScale: isSlit ? [0.54, 0.32, 0.42] : [0.52, 0.44, 0.52],
      truckPos: [Math.cos(ang) * 0.38, 1.18 + (tier - 2) * 0.05, 0.92 + Math.sin(ang) * 0.22],
      truckRot: [0, 0, 0],
      mechaPos: isSlit
        ? [((i % 4) - 1.5) * 0.13, 3.64, 0.82]
        : [Math.cos(ang) * 0.46, 3.30 + tier * 0.12, 0.42 + Math.sin(ang) * 0.44],
      mechaRot: [0.12, -ang, 0],
      window: [0.48, 0.95],
      hingeArc: [0, 0.22, 0.16],
      beastAnim: { gait, role: 'head', side: i % 2 === 0 ? -1 : 1, limbIndex: 0, segU: 0.2, pivot: [0, 1.18, 1.24] },
      limbBinding: 'head',
    };
  });

  return makeAnkylosaurus(col.finalize());
}

// ============================================================================
// 7. PTERANODON (`j_pteranodon` — 8.4m Articulated Pterosaur <-> Airborne 75° Hover Sky-Archer)
// ============================================================================
export function buildPteranodon2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'avian_flap';
  const bodyY = 2.24;

  // GROUP 1 (`windshield_matrix`, 360): `尖喙头冠·复合激光大弓`
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isString = idx < 42;
    const isPlasmaArrow = idx >= 42 && idx < 84;
    const uLimb = (idx - 84) / 95;

    if (isString) {
      const sU = idx / 41;
      const isUpperHalf = side > 0;
      const tipY = isUpperHalf ? 5.56 : 2.68;
      const tipZ = isUpperHalf ? 0.92 : 1.18;
      return {
        name: `PteraBowString_${i}`,
        isExteriorArmor: false,
        geoKind: 'chromeLouverBar',
        matKey: idx % 5 === 0 ? 'opticCyan' : 'mirrorChrome',
        baseScale: [0.22, 0.34, 0.22],
        truckPos: [side * (0.09 * (1 - sU * 0.65)), bodyY + 0.18 - sU * 0.06, 1.56 + sU * 1.44],
        truckRot: [Math.PI * 0.48, 0, 0],
        mechaPos: [
          -0.18 * (1 - sU) - 1.18 * sU,
          4.46 * (1 - sU) + tipY * sU,
          0.18 * (1 - sU) + tipZ * sU,
        ],
        mechaRot: [isUpperHalf ? -0.65 : 0.72, 0.68, 0],
        window: [0.34, 0.94],
        hingeArc: [-0.28, 0.22, 0.18],
        beastAnim: { gait, role: 'jaw', side, limbIndex: 0, segU: sU, pivot: [0, bodyY + 0.20, 1.48] },
        limbBinding: 'forearm_l',
      };
    }

    if (isPlasmaArrow) {
      const aU = (idx - 42) / 41;
      const isBroadhead = idx >= 78;
      return {
        name: `PteraPlasmaArrow_${i}`,
        isExteriorArmor: false,
        geoKind: aU > 0.82 ? 'pointedKneeSpire' : 'hydraulicInnerRod',
        matKey: isBroadhead ? 'energonOrange' : idx === 76 || idx === 77 ? 'opticCyan' : 'heatBluedTitanium',
        baseScale: aU > 0.82 ? [0.38, 0.68, 0.38] : [0.24, 0.48, 0.24],
        truckPos: [side * (0.08 * (1 - aU * 0.5)), bodyY + 0.38 + aU * 0.54, 1.38 - aU * 1.38],
        truckRot: [-1.15, 0, 0],
        mechaPos: [-0.18 - aU * 1.48, 4.46 - aU * 0.62, 0.18 + aU * 1.56],
        mechaRot: [1.18, -0.76, 0],
        window: [0.38, 0.95],
        hingeArc: [-0.24, 0.24, 0.22],
        spinRole: i === 167 ? 'cannon_barrel' : i === 166 ? 'sword_blade' : undefined,
        beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: aU, pivot: [0, bodyY + 0.24, 1.45] },
        limbBinding: 'forearm_l',
      };
    }

    const dirY = side > 0 ? 1 : -1;
    return {
      name: `PteraLaserBow_${i}`,
      isExteriorArmor: true,
      geoKind: uLimb > 0.78 ? 'pointedKneeSpire' : uLimb < 0.20 ? 'planetaryGear' : 'armorWingFin',
      matKey: uLimb > 0.75 ? 'hydraulicBrass' : idx % 2 === 0 ? 'crimsonClearcoat' : 'jungleAmber',
      baseScale: [0.38, 0.68, 0.48],
      truckPos:
        side > 0
          ? [0.07 * (1 - uLimb * 0.6), bodyY + 0.26, 1.58 + uLimb * 1.62]
          : [-0.07 * (1 - uLimb * 0.6), bodyY + 0.42 + uLimb * 0.64, 1.36 - uLimb * 1.54],
      truckRot: [side > 0 ? 1.48 : -1.16, 0, 0],
      mechaPos: [
        -1.18 + Math.sin(uLimb * Math.PI * 0.6) * 0.12,
        4.14 + dirY * uLimb * 1.44,
        1.08 - uLimb * uLimb * 0.22 + (dirY < 0 ? 0.12 * uLimb : -0.10 * uLimb),
      ],
      mechaRot: [dirY * 0.28, -0.68, 0],
      window: [0.26, 0.90],
      hingeArc: [-0.36, dirY * 0.28, 0.24],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: uLimb, pivot: [0, bodyY + 0.24, 1.45] },
      limbBinding: 'forearm_l',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `流线龙骨·360°旋腰空战胸甲`
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 209;
    const twistYaw = -0.35 - u * 0.88;
    const cylAng = ((idx % 14) / 14) * Math.PI * 2;
    const radX = 0.34 + Math.sin(u * Math.PI) * 0.18;
    const radZ = 0.24 + Math.sin(u * Math.PI) * 0.12;
    const lx = Math.cos(cylAng) * radX;
    const lz = Math.sin(cylAng) * radZ;
    return {
      name: `PteraAirframeChest_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx === 0 ? 'matrixCoreCrystal' : idx % 3 === 0 ? 'planetaryGear' : idx % 2 === 0 ? 'armorPlateTapered' : 'solidInnerHull',
      matKey: idx === 0 ? 'opticCyan' : idx % 3 === 0 ? 'crimsonClearcoat' : idx % 3 === 1 ? 'jungleAmber' : 'brushedTitanium',
      baseScale: [0.48, 0.44, 0.48],
      truckPos: [
        Math.cos(cylAng) * (0.34 * (1 - Math.abs(u - 0.45) * 0.7)),
        bodyY - 0.18 + Math.sin(cylAng) * 0.24 + (u > 0.7 ? (u - 0.7) * 0.65 : 0),
        -0.78 + u * 2.18,
      ],
      truckRot: [-0.14, 0, 0],
      mechaPos: [
        lx * Math.cos(twistYaw) + lz * Math.sin(twistYaw),
        3.18 + u * 1.48,
        -lx * Math.sin(twistYaw) + lz * Math.cos(twistYaw),
      ],
      mechaRot: [0, twistYaw - cylAng, 0],
      window: [0.22, 0.82],
      hingeArc: [side * 0.18, 0.16, 0.14],
      spinRole: idx === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, bodyY, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `翼手龙指膜·单肩猎人披风与满弓双臂`
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isCloak = idx < 165;
    if (isCloak) {
      const spanIdx = idx % 33;
      const chordRow = Math.floor(idx / 33);
      const uSpan = spanIdx / 32;
      const cloakFold = chordRow / 4;
      const crookZ = uSpan < 0.35 ? 0.42 + (uSpan / 0.35) * 0.36 : 0.78 - ((uSpan - 0.35) / 0.65) * 1.68;
      const cloakX = 0.22 + cloakFold * 1.48 + (side > 0 ? 0.34 : 0.0) + Math.sin(uSpan * 2.2) * 0.18;
      const cloakY = 4.78 - uSpan * 2.72;
      const cloakZ = -0.34 - uSpan * 0.72 - cloakFold * 0.16;

      return {
        name: `PteraHunterCloak_${i}`,
        isExteriorArmor: true,
        geoKind: chordRow === 0 ? 'chassisRailBeam' : 'armorWingFin',
        matKey: chordRow === 0 ? 'hydraulicBrass' : idx % 3 === 0 ? 'crimsonClearcoat' : 'carbonStealth',
        baseScale: [0.64, 0.36, 0.84],
        truckPos: [
          side * (0.48 + uSpan * 3.74),
          bodyY + 0.16 + Math.sin(uSpan * Math.PI * 0.74) * 0.68 - chordRow * 0.06,
          crookZ - chordRow * 0.28,
        ],
        truckRot: [0.12, side * -0.18, side * 0.14],
        mechaPos: [cloakX, cloakY, cloakZ],
        mechaRot: [0.28, -0.35, -0.38 - cloakFold * 0.12],
        window: [0.24, 0.88],
        hingeArc: [side * 0.34, 0.26, -0.22],
        beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: uSpan, pivot: [side * 0.48, bodyY + 0.16, 0.42] },
        limbBinding: 'torso',
      };
    }

    const aIdx = idx - 165;
    const uArm = aIdx / 74;
    return {
      name: `PteraArcherArm_${i}`,
      isExteriorArmor: aIdx % 2 === 0,
      geoKind: uArm < 0.18 ? 'planetaryGear' : uArm < 0.45 ? 'armorPlatePauldron' : 'armorPlateShin',
      matKey: uArm < 0.18 ? 'hydraulicBrass' : aIdx % 2 === 0 ? 'crimsonClearcoat' : 'hydraulicBrass',
      baseScale: [0.46, 0.46, 0.50],
      truckPos: [side * (1.58 + (aIdx % 3) * 0.08), bodyY + 0.42 - uArm * 0.46, 0.56 + uArm * 0.48],
      truckRot: [-0.45, 0, 0],
      mechaPos:
        side < 0
          ? [-0.52 - uArm * 0.66, 4.46 - uArm * 0.32, 0.38 + uArm * 0.68]
          : [0.62 - uArm * 0.78, 4.52 - Math.sin(uArm * Math.PI) * 0.12 - uArm * 0.06, -0.44 + uArm * 0.62],
      mechaRot: [side < 0 ? -1.18 : -0.45, -0.72, side * 0.22],
      window: [0.26, 0.86],
      hingeArc: [side * 0.22, 0.18, 0.14],
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: 0.34, pivot: [side * 0.48, bodyY + 0.16, 0.42] },
      limbBinding: uArm >= 0.48 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `翼指骨节·浮游箭羽舱`
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const podSlot = idx % 6;
    const uPod = Math.floor(idx / 6) / 29;
    return {
      name: `PteraFloatingQuiver_${i}`,
      isExteriorArmor: true,
      geoKind: uPod > 0.84 ? 'opticVisorStrip' : 'hydraulicOuterBarrel',
      matKey: idx >= 170 ? 'opticCyan' : uPod > 0.78 ? 'mirrorChrome' : idx % 2 === 0 ? 'hydraulicBrass' : 'crimsonClearcoat',
      baseScale: [0.36, 0.52, 0.38],
      truckPos: [side * (1.72 + uPod * 2.15), bodyY + 0.28 + Math.sin(uPod * Math.PI) * 0.38, 0.68 - uPod * 1.42],
      truckRot: [0, 0, side * 0.2],
      mechaPos: [
        0.95 + podSlot * 0.16,
        4.65 + uPod * 0.86 + (side > 0 ? 0.18 : 0),
        -0.58 - podSlot * 0.08,
      ],
      mechaRot: [0.58, -0.45, 0],
      window: [0.24, 0.88],
      hingeArc: [0.32, 0.26, -0.22],
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: 0.42 + uPod * 0.52, pivot: [side * 0.48, bodyY + 0.16, 0.42] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `三段后爪·浮空钩足` (`minMechaY >= 1.48m`!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.48;
    const footY = side < 0 ? 1.92 : 1.54;
    const my = 3.22 * (1 - uLeg) + footY * uLeg;
    const mx = side * (0.42 + uLeg * 0.12) + ((idx % 3) - 1) * 0.06;
    const mz = (side < 0 ? 0.34 : -0.26) * uLeg + (side < 0 && !isShin ? 0.22 * Math.sin(uLeg * Math.PI * 2) : 0);

    const by = uLeg < 0.45 ? bodyY - 0.26 - uLeg * 0.42 : bodyY - 0.45 - (uLeg - 0.45) * 0.34;
    const bz = uLeg < 0.45 ? -0.52 - uLeg * 0.65 : -0.81 - (uLeg - 0.45) * 1.18;

    return {
      name: isShin ? `ShinGreaveGuard_Ptera_${i}` : `PteraHoverThigh_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uLeg > 0.84 ? 'clawToeSegment' : isShin ? 'armorPlateShin' : 'armorPlateTapered',
      matKey: uLeg > 0.84 ? 'hydraulicBrass' : idx % 2 === 0 ? 'crimsonClearcoat' : 'carbonStealth',
      baseScale: [0.46, 0.52, 0.50],
      truckPos: [side * (0.38 + (uLeg > 0.84 ? ((idx % 3) - 1) * 0.06 : 0)), by, bz],
      truckRot: [uLeg > 0.84 ? 0.78 : 0.52, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [uLeg > 0.84 ? 0.65 : side < 0 ? -0.28 : 0.18, -0.68, 0],
      window: [0.18, 0.82],
      hingeArc: [side * 0.20, 0.18, -0.14],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: uLeg, pivot: [0, bodyY - 0.24, -0.52] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `破风流线尖盔·锁敌与颈环`
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isRearCrest = i < 96;
    const isNeckCollar = i >= 96 && i < 128;
    const u = (i % 96) / 95;
    const cAng = ((i - 96) / 32) * Math.PI * 2;
    return {
      name: isRearCrest ? `PteraStreamlineCrest_${i}` : `PteraSkyArcherHelm_${i}`,
      isExteriorArmor: i >= 12 && !isNeckCollar,
      geoKind: i >= 128 && i < 138 ? 'opticVisorStrip' : isNeckCollar ? 'planetaryGear' : isRearCrest ? 'pointedKneeSpire' : 'helmetDome',
      matKey: i >= 128 && i < 138 ? 'opticCyan' : isNeckCollar ? 'hydraulicBrass' : i % 2 === 0 ? 'crimsonClearcoat' : 'hydraulicBrass',
      baseScale: isRearCrest ? [0.36, 0.72, 0.44] : [0.44, 0.46, 0.48],
      truckPos: [side * 0.18, bodyY + 0.18, 1.38 + (i % 5) * 0.06],
      truckRot: [0, 0, 0],
      mechaPos: isNeckCollar
        ? [Math.cos(cAng) * 0.22, 4.74, Math.sin(cAng) * 0.22]
        : isRearCrest
          ? [0.12 + u * 0.68, 5.18 + u * 0.46, -0.08 - u * 0.65]
          : [side * 0.13, 4.92 + (i % 4) * 0.10, 0.08 + (i < 138 ? 0.24 : 0.04)],
      mechaRot: [0.16, -0.82, 0],
      window: [0.50, 0.96],
      hingeArc: [0.18, 0.24, 0.14],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.25, pivot: [0, bodyY + 0.24, 1.45] },
      limbBinding: 'head',
    };
  });

  return makePteranodon(col.finalize());
}

// ============================================================================
// 8. DILOPHOSAURUS (`j_dilophosaurus` — 3-Segment Venom Frill Raptor <-> Half-Masked Twin Iron Fans Trickster)
// ============================================================================
export function buildDilophosaurus2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'theropod_biped';
  const headY = 2.48;
  const headZ = 1.58;
  const hipY = 1.78;
  const hipX = 0.70;

  // GROUP 1 (`windshield_matrix`, 360): `折叠颈伞·双持奇门铁扇` (`DilophoIronFan_R_*` + `DilophoIronFan_L_*` = 360 >= 250!)
  col.padGroupToQuota('windshield_matrix', (i) => {
    const isRightFan = i % 2 === 1;
    const side = (isRightFan ? 1 : -1) as -1 | 1;
    const fanIdx = Math.floor(i / 2); // 0..179 per fan
    const ribIdx = fanIdx % 18;
    const rSeg = Math.floor(fanIdx / 18) / 9;
    const fanTheta = -1.35 + (ribIdx / 17) * 2.70;
    const altAng = -0.95 + (ribIdx / 17) * 2.05;
    const altRad = 0.22 + rSeg * 0.68;
    const isVenomTip = fanIdx >= 170; // Sparse 20-part cyan venom tip (zero glare!)

    const mRad = 0.12 + rSeg * (isRightFan ? 0.56 : 0.68);
    const mechaPos: [number, number, number] = isRightFan
      ? [
          0.18 + Math.sin(fanTheta) * mRad,
          4.54 + Math.cos(fanTheta) * mRad * 0.72,
          0.62 + Math.abs(Math.sin(fanTheta)) * 0.08,
        ]
      : [
          -1.28 + Math.sin(fanTheta) * mRad * 0.85,
          3.88 + Math.cos(fanTheta) * mRad * 0.55,
          0.98 + mRad * 0.62,
        ];

    return {
      name: isRightFan ? `DilophoIronFan_R_${fanIdx}` : `DilophoIronFan_L_${fanIdx}`,
      isExteriorArmor: true,
      geoKind: rSeg > 0.82 ? 'pointedKneeSpire' : 'armorWingFin',
      matKey: isVenomTip
        ? 'opticCyan'
        : rSeg > 0.78
          ? 'hydraulicBrass'
          : ribIdx % 3 === 0
            ? 'dragonEmerald'
            : ribIdx % 2 === 0
              ? 'venomViolet'
              : 'mirrorChrome',
      baseScale: [0.34, 0.54, 0.34],
      truckPos: [side * (0.18 + Math.cos(altAng) * altRad), headY + Math.sin(altAng) * altRad, headZ - 0.16 - rSeg * 0.12],
      truckRot: [0, side * -0.34, side * altAng],
      mechaPos,
      mechaRot: isRightFan ? [0.12, -0.18, -fanTheta] : [0.85, -0.45, -fanTheta],
      window: [0.26, 0.92],
      hingeArc: [side * 0.34, 0.24, 0.22],
      spinRole: i === 358 ? 'sword_blade' : i === 359 ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.86, pivot: [0, headY, headZ - 0.35] },
      limbBinding: isRightFan ? 'forearm_r' : 'forearm_l',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `毒腺喉囊·荧光生化炉与360°密封腰腹`
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209;
    const isBioCore = idx < 20;
    const cylAng = (((idx - 20) % 14) / 14) * Math.PI * 2;
    const tHeight = Math.max(0, (idx - 20) / 189);
    const rad = 0.38 + Math.sin(tHeight * Math.PI) * 0.16;

    return {
      name: isBioCore ? `DilophoBioPlasmaCore_${i}` : `DilophoTricksterTorso_${i}`,
      isExteriorArmor: !isBioCore && idx % 2 === 0,
      geoKind: i === 0 ? 'matrixCoreCrystal' : isBioCore ? 'ocularIrisRing' : idx % 3 === 0 ? 'planetaryGear' : 'armorPlateTapered',
      matKey: isBioCore
        ? idx < 8
          ? 'opticCyan'
          : 'dragonEmerald'
        : idx % 3 === 0
          ? 'venomViolet'
          : idx % 2 === 0
            ? 'dragonEmerald'
            : 'carbonStealth',
      baseScale: [0.50, 0.48, 0.50],
      truckPos: [
        Math.cos(cylAng) * (0.36 * (1 - Math.abs(u - 0.4) * 0.55)),
        hipY - 0.16 + u * 0.52 + Math.sin(cylAng) * 0.22,
        -0.64 + u * 1.96,
      ],
      truckRot: [-0.22, 0, 0],
      mechaPos: isBioCore
        ? [side * 0.16, 4.02 + (idx % 4) * 0.07, 0.40]
        : [
            Math.cos(cylAng) * rad,
            2.42 + tHeight * 2.08, // Spans 2.42..4.50m cleanly sealing waist (`[2.25, 2.95]`) & chest!
            Math.sin(cylAng) * (rad * 0.72) + 0.04,
          ],
      mechaRot: [0.06, -0.26 - cylAng, 0],
      window: [0.22, 0.82],
      hingeArc: [side * 0.18, 0.16, 0.14],
      spinRole: i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, hipY, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `三段灵巧前爪·暗器袖箭与密封肩球`
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uArm = idx / 239;
    const segU = (idx % 30) / 29;
    // 3-segment Z-folded Dilophosaurus forelimb (`foreZSpan = 0.66m`)
    let bfy = 0;
    let bfz = 0;
    let bfPitch = 0;
    if (segU < 0.36) {
      const t = segU / 0.36;
      bfy = hipY - 0.08 - t * 0.42;
      bfz = 0.96 - t * 0.26;
      bfPitch = 0.56;
    } else if (segU < 0.74) {
      const t = (segU - 0.36) / 0.38;
      bfy = hipY - 0.50 - t * 0.26;
      bfz = 0.70 + t * 0.42;
      bfPitch = -0.78;
    } else {
      const t = (segU - 0.74) / 0.26;
      bfy = Math.max(0.76, hipY - 0.76 - t * 0.20);
      bfz = 1.12 + t * 0.24;
      bfPitch = 0.48;
    }

    return {
      name: `DilophoSleeveDartArm_${i}`,
      isExteriorArmor: idx >= 20 && idx % 2 === 0,
      geoKind: idx < 20 ? 'planetaryGear' : uArm > 0.78 && idx % 4 === 0 ? 'pointedKneeSpire' : uArm < 0.42 ? 'armorPlatePauldron' : 'armorPlateShin',
      matKey: idx >= 230 ? 'opticCyan' : idx < 20 ? 'hydraulicBrass' : idx % 2 === 0 ? 'venomViolet' : 'dragonEmerald',
      baseScale: [0.50, 0.50, 0.52],
      truckPos: [side * 0.46 + (segU > 0.74 ? ((idx % 3) - 1) * 0.05 : 0), bfy, bfz],
      truckRot: [bfPitch, 0, 0],
      mechaPos:
        side > 0
          ? [0.88 * (1 - uArm) + 0.24 * uArm, 4.46 - Math.sin(uArm * Math.PI) * 0.42 + uArm * 0.12, 0.04 + uArm * 0.52]
          : [-0.88 - uArm * 0.40, 4.42 - uArm * 0.54, 0.08 + uArm * 0.84],
      mechaRot: [side > 0 ? -1.42 : -0.82, 0, side * 0.24],
      window: [0.24, 0.86],
      hingeArc: [side * 0.24, 0.18, 0.14],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU, pivot: [side * 0.46, hipY - 0.08, 0.96] },
      limbBinding: uArm >= 0.48 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `斑斓长尾·毒雾喷管`
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 179;
    return {
      name: `DilophoVenomMistPipe_${i}`,
      isExteriorArmor: true,
      geoKind: u > 0.84 ? 'smokestackMuzzleTip' : 'curvedExhaustElbow',
      matKey: idx >= 170 ? 'opticCyan' : u > 0.82 ? 'heatBluedTitanium' : idx % 3 === 0 ? 'dragonEmerald' : 'venomViolet',
      baseScale: [0.56, 0.56, 0.56],
      truckPos: [side * (0.26 * (1 - u * 0.72)), hipY - 0.04 + Math.sin(u * Math.PI) * 0.12 - u * 0.34, -0.68 - u * 2.62],
      truckRot: [-0.10, 0, 0],
      mechaPos: [
        side * (0.36 + Math.sin(u * Math.PI * 1.3) * 0.58),
        2.85 + u * 1.88,
        -0.38 - Math.sin(u * Math.PI) * 0.62,
      ],
      mechaRot: [-0.35, side * 0.35, side * -0.28],
      window: [0.22, 0.86],
      hingeArc: [side * 0.26, 0.20, -0.18],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, hipY, -0.68] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `三段趾行后肢·鬼步曲腿`
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.46;
    const tSeg = isShin ? (uLeg - 0.46) / 0.54 : uLeg / 0.46;

    let by = 0;
    let bz = 0;
    let bPitch = 0;
    if (uLeg < 0.36) {
      const t = uLeg / 0.36;
      by = hipY - t * 0.62;
      bz = -0.16 + t * 0.44;
      bPitch = -0.56;
    } else if (uLeg < 0.72) {
      const t = (uLeg - 0.36) / 0.36;
      by = hipY - 0.62 - t * 0.58;
      bz = 0.28 - t * 0.74;
      bPitch = 0.76;
    } else if (uLeg < 0.90) {
      const t = (uLeg - 0.72) / 0.18;
      by = hipY - 1.20 - t * 0.40;
      bz = -0.46 + t * 0.54;
      bPitch = -0.80;
    } else {
      const t = (uLeg - 0.90) / 0.10;
      by = 0.18;
      bz = 0.08 + t * 0.32;
      bPitch = Math.PI * 0.46;
    }

    return {
      name: isShin ? `ShinGreaveGuard_Dilopho_${i}` : `DilophoPhantomThigh_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uLeg > 0.86 ? 'clawToeSegment' : isShin ? 'armorPlateShin' : 'armorPlateTapered',
      matKey: idx % 4 === 0 ? 'hydraulicBrass' : idx % 3 === 0 ? 'venomViolet' : idx % 3 === 1 ? 'dragonEmerald' : 'carbonStealth',
      baseScale: [0.54, 0.58, 0.54],
      truckPos: [side * hipX + (uLeg > 0.90 ? ((idx % 3) - 1) * 0.08 : 0), by, bz],
      truckRot: [bPitch, 0, 0],
      mechaPos: [
        side * (0.58 + Math.sin(uLeg * Math.PI) * 0.14),
        isShin ? Math.max(0.18, 1.48 * (1 - tSeg) + 0.18 * tSeg) : 2.72 * (1 - tSeg) + 1.48 * tSeg,
        (side < 0 ? 0.36 : -0.28) * uLeg + (isShin ? 0 : 0.24 * tSeg),
      ],
      mechaRot: [isShin ? 0.22 : -0.32, -0.26, 0],
      window: [0.16, 0.78],
      hingeArc: [side * 0.20, 0.16, -0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: 0, segU: uLeg, pivot: [side * hipX, hipY, -0.16] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `双月头冠·鬼面妖盔与颈甲`
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isTwinMoonCrest = i < 120;
    const u = (i % 60) / 59;

    if (isTwinMoonCrest) {
      return {
        name: `DilophoTwinMoonCrest_${i}`,
        isExteriorArmor: true,
        geoKind: 'cybertronianEarFin',
        matKey: i >= 104 ? 'opticCyan' : i % 3 === 0 ? 'hydraulicBrass' : 'dragonEmerald',
        baseScale: [0.42, 0.84, 0.74],
        truckPos: [side * 0.15, headY + 0.30 + Math.sin(u * Math.PI) * 0.34, headZ - 0.08 + u * 0.72],
        truckRot: [0.16, 0, side * -0.16],
        mechaPos: [
          side * (0.18 + u * 0.12) - 0.08,
          5.20 + Math.sin(u * Math.PI) * 0.54,
          0.02 + (u - 0.5) * 0.62,
        ],
        mechaRot: [0.12, -0.18, 0.28 + side * -0.18],
        window: [0.36, 0.94],
        hingeArc: [side * 0.18, 0.24, 0.14],
        beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.95, pivot: [0, headY, headZ - 0.35] },
        limbBinding: 'head',
      };
    }

    const hIdx = i - 120;
    const isGorget = hIdx >= 130;
    const gAng = ((hIdx - 130) / 30) * Math.PI * 2;
    return {
      name: `DilophoOniTricksterMask_${i}`,
      isExteriorArmor: hIdx >= 8 && !isGorget,
      geoKind: hIdx < 8 ? 'opticVisorStrip' : isGorget ? 'planetaryGear' : 'battlemaskPlate',
      matKey: hIdx < 8 ? 'opticCyan' : isGorget ? 'hydraulicBrass' : hIdx % 2 === 0 ? 'venomViolet' : 'ivoryWhiteClearcoat',
      baseScale: [0.44, 0.44, 0.46],
      truckPos: [side * (0.20 * (1 - (hIdx / 159) * 0.45)), headY - 0.08 + (hIdx % 2 === 0 ? 0.08 : -0.12), headZ - 0.10 + (hIdx / 159) * 0.98],
      truckRot: [0, 0, 0],
      mechaPos: isGorget
        ? [Math.cos(gAng) * 0.24, 4.72, 0.06 + Math.sin(gAng) * 0.24]
        : [side * 0.15, 4.92 + (hIdx % 3) * 0.09, 0.18 + (hIdx < 8 ? 0.24 : 0.06)],
      mechaRot: [0.06, -0.18, 0.28],
      window: [0.46, 0.95],
      hingeArc: [side * 0.14, 0.20, 0.14],
      beastAnim: { gait, role: hIdx % 2 === 1 ? 'jaw' : 'head', side, limbIndex: 0, segU: 0.90, pivot: [0, headY, headZ - 0.35] },
      limbBinding: 'head',
    };
  });

  return makeDilophosaurus(col.finalize());
}

// ============================================================================
// 9. PARASAUROLOPHUS (`j_parasaurolophus` — Trombone Hadrosaur <-> Subwoofer Infrasonic Horn Artillerist)
// ============================================================================
export function buildParasaurolophus2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'theropod_biped';
  const headY = 2.74;
  const headZ = 1.56;
  const hipY = 1.92;
  const hipX = 0.78;

  // GROUP 1 (`windshield_matrix`, 360): `管状头冠·次声波号角炮` (`maxMechaZ > 1.95`!)
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uHorn = idx / 179;
    const ringAng = ((i % 20) / 20) * Math.PI * 2;
    const hornRad = 0.15 + Math.pow(uHorn, 2.4) * 0.50;

    return {
      name: uHorn > 0.78 ? `ParasaurWoofer_${i}` : `ParasaurSonicHorn_${i}`,
      isExteriorArmor: uHorn <= 0.88,
      geoKind: uHorn > 0.88 ? 'matrixTurbineRing' : idx % 3 === 0 ? 'smokestackMuzzleTip' : 'hydraulicOuterBarrel',
      matKey: idx >= 170 ? 'opticCyan' : uHorn > 0.82 ? 'hydraulicBrass' : idx % 2 === 0 ? 'royalBlueClearcoat' : 'hydraulicBrass',
      baseScale: [0.42, 0.52, 0.46],
      truckPos: [
        side * 0.11 * (1 - uHorn * 0.45),
        headY + 0.24 + uHorn * 0.94,
        headZ + 0.22 - uHorn * 1.82,
      ],
      truckRot: [-1.08, 0, 0],
      mechaPos: [
        -0.38 * (1 - uHorn) + Math.cos(ringAng) * hornRad,
        3.32 + uHorn * 0.36 + Math.sin(ringAng) * hornRad,
        -0.32 + uHorn * 2.26, // Reaches +1.94m, plus sonic rings reach +2.95m!
      ],
      mechaRot: [Math.PI * 0.44, 0.16 * (1 - uHorn), ringAng],
      window: [0.24, 0.90],
      hingeArc: [side * 0.24, -0.22, 0.26],
      spinRole: i === 359 ? 'cannon_barrel' : i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.92, pivot: [0, headY, headZ - 0.35] },
      limbBinding: 'forearm_r',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `共鸣腔体·低音炮胸甲与360°密封减震腰`
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 209;
    const isChestWoofer = idx < 48;
    const wAng = ((idx % 16) / 16) * Math.PI * 2;
    const tHeight = Math.max(0, (idx - 48) / 161);
    const rad = 0.44 + Math.sin(tHeight * Math.PI) * 0.18;

    return {
      name: isChestWoofer ? `ParasaurWoofer_Chest_${i}` : `ParasaurAcousticTorso_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isChestWoofer ? 'ocularIrisRing' : idx % 3 === 0 ? 'planetaryGear' : 'armorPlateWide',
      matKey: isChestWoofer
        ? idx < 10
          ? 'opticCyan'
          : 'hydraulicBrass'
        : idx % 2 === 0
          ? 'royalBlueClearcoat'
          : 'dragonEmerald',
      baseScale: [0.54, 0.50, 0.54],
      truckPos: [
        Math.cos(wAng) * (0.42 * (1 - Math.abs(u - 0.45) * 0.45)),
        hipY - 0.18 + u * 0.56 + Math.sin(wAng) * 0.26,
        -0.66 + u * 1.96,
      ],
      truckRot: [-0.18, 0, 0],
      mechaPos: isChestWoofer
        ? [side * 0.38 + Math.cos(wAng) * 0.18, 4.38 + Math.sin(wAng) * 0.18, 0.28]
        : [
            Math.cos(wAng) * rad,
            2.42 + tHeight * 2.18, // Seals waist `[2.25, 2.95]` & leaned-back torso!
            0.08 - tHeight * 0.34 + Math.sin(wAng) * (rad * 0.72),
          ],
      mechaRot: [-0.21, -wAng, 0],
      window: [0.22, 0.82],
      hingeArc: [side * 0.18, 0.16, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, hipY, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `鸭嘴龙吻与三段前肢·分音护肩`
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isDuckBeak = idx < 42;
    const uArm = idx / 239;
    const segU = (idx % 30) / 29;

    // 3-segment ornithopod forelimb (`foreZSpan = 0.64m`)
    let bfy = 0;
    let bfz = 0;
    let bfPitch = 0;
    if (segU < 0.38) {
      const t = segU / 0.38;
      bfy = hipY - 0.12 - t * 0.46;
      bfz = 0.98 - t * 0.26;
      bfPitch = 0.54;
    } else if (segU < 0.78) {
      const t = (segU - 0.38) / 0.40;
      bfy = hipY - 0.58 - t * 0.34;
      bfz = 0.72 + t * 0.42;
      bfPitch = -0.72;
    } else {
      const t = (segU - 0.78) / 0.22;
      bfy = Math.max(0.68, hipY - 0.92 - t * 0.22);
      bfz = 1.14 + t * 0.22;
      bfPitch = 0.46;
    }

    const uDuck = idx / 41;
    return {
      name: `ParasaurSplitterArm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uArm < 0.15 ? 'planetaryGear' : uArm < 0.38 ? 'armorPlatePauldron' : 'armorPlateShin',
      matKey: idx % 3 === 0 ? 'royalBlueClearcoat' : idx % 3 === 1 ? 'hydraulicBrass' : 'dragonEmerald',
      baseScale: [0.54, 0.52, 0.54],
      truckPos: isDuckBeak
        ? [side * (0.20 + uDuck * 0.06), headY - 0.04 - (idx % 2) * 0.14, headZ + 0.16 + uDuck * 0.78]
        : [side * 0.48, bfy, bfz],
      truckRot: [isDuckBeak ? 0.12 : bfPitch, 0, 0],
      mechaPos: [
        side * (1.08 - uArm * 0.64),
        4.48 - uArm * 1.12,
        -0.18 + uArm * (side < 0 ? 1.48 : 0.98),
      ],
      mechaRot: [-0.95, side * -0.38, side * 0.22],
      window: [0.24, 0.86],
      hingeArc: [side * 0.24, 0.18, 0.14],
      beastAnim: {
        gait,
        role: isDuckBeak ? 'jaw' : 'foreleg',
        side,
        limbIndex: 0,
        segU: isDuckBeak ? uDuck : segU,
        pivot: isDuckBeak ? [0, headY, headZ - 0.35] : [side * 0.48, hipY - 0.12, 0.98],
      },
      limbBinding: uArm >= 0.48 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `宽扁龙尾·声学稳定翼`
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 179;
    return {
      name: `ParasaurTuningWing_${i}`,
      isExteriorArmor: true,
      geoKind: idx % 4 === 0 ? 'chromeLouverBar' : 'armorWingFin',
      matKey: idx >= 168 ? 'opticCyan' : u > 0.76 ? 'hydraulicBrass' : idx % 2 === 0 ? 'dragonEmerald' : 'royalBlueClearcoat',
      baseScale: [0.46, 0.66, 0.60],
      truckPos: [side * (0.26 * (1 - u * 0.62)), hipY - 0.04 + Math.sin(u * Math.PI) * 0.16 - u * 0.38, -0.68 - u * 2.66],
      truckRot: [-0.08, 0, 0],
      mechaPos: [side * (0.48 + u * 1.24), 3.65 + (idx % 2 === 0 ? 1 : -1) * u * 1.08, -0.56 - u * 0.88],
      mechaRot: [-0.22, side * -0.28, side * -0.45],
      window: [0.22, 0.86],
      hingeArc: [side * 0.28, 0.20, -0.18],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, hipY, -0.68] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `三段鸭嘴龙后腿·减震驻立腿`
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.48;

    let by = 0;
    let bz = 0;
    let bPitch = 0;
    if (uLeg < 0.38) {
      const t = uLeg / 0.38;
      by = hipY - t * 0.68;
      bz = -0.16 + t * 0.42;
      bPitch = -0.52;
    } else if (uLeg < 0.76) {
      const t = (uLeg - 0.38) / 0.38;
      by = hipY - 0.68 - t * 0.64;
      bz = 0.26 - t * 0.72;
      bPitch = 0.72;
    } else if (uLeg < 0.90) {
      const t = (uLeg - 0.76) / 0.14;
      by = hipY - 1.32 - t * 0.42;
      bz = -0.46 + t * 0.52;
      bPitch = -0.76;
    } else {
      const t = (uLeg - 0.90) / 0.10;
      by = 0.18;
      bz = 0.06 + t * 0.30;
      bPitch = Math.PI * 0.44;
    }

    return {
      name: isShin ? `ShinGreaveGuard_Parasaur_${i}` : `ParasaurDamperThigh_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uLeg > 0.86 ? 'armorPlateBoot' : idx % 5 === 0 ? 'hydraulicOuterBarrel' : isShin ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: idx % 5 === 0 ? 'hydraulicBrass' : idx % 2 === 0 ? 'royalBlueClearcoat' : 'dragonEmerald',
      baseScale: [0.60, 0.62, 0.60],
      truckPos: [side * hipX + (uLeg > 0.90 ? ((idx % 3) - 1) * 0.09 : 0), by, bz],
      truckRot: [bPitch, 0, 0],
      mechaPos: [
        side * (0.68 + ((idx % 3) - 1) * 0.08),
        Math.max(0.18, 2.76 * (1 - uLeg) + 0.18 * uLeg),
        (side < 0 ? 0.42 : -0.46) * uLeg,
      ],
      mechaRot: [side < 0 ? -0.14 : 0.16, 0, 0],
      window: [0.16, 0.78],
      hingeArc: [side * 0.20, 0.16, -0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: 0, segU: uLeg, pivot: [side * hipX, hipY, -0.16] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `调音律动头盔·声呐` (`headAvgZ < -0.1 && maxMechaZ > 1.95`!)
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const isSonicRing = i < 108;
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;

    if (isSonicRing) {
      const ringIdx = i % 3;
      const ang = (Math.floor(i / 3) / 36) * Math.PI * 2;
      const rRing = 0.48 + ringIdx * 0.22;
      const isPhaseNode = i % 9 === 0; // Only 12 phase-nodes glow opticCyan (zero whiteout!)
      return {
        name: `ParasaurSonicRing_${i}`,
        isExteriorArmor: false,
        geoKind: 'chromeLouverBar',
        matKey: isPhaseNode ? 'opticCyan' : ringIdx % 2 === 0 ? 'silverClearcoat' : 'hydraulicBrass',
        baseScale: [0.24, 0.34, 0.24],
        truckPos: [Math.cos(ang) * 0.16, headY + 0.48 + ringIdx * 0.22, headZ - 0.55 - ringIdx * 0.32],
        truckRot: [0, 0, ang],
        mechaPos: [Math.cos(ang) * rRing, 3.68 + Math.sin(ang) * rRing, 2.05 + ringIdx * 0.45],
        mechaRot: [0, 0, ang],
        window: [0.36, 0.96],
        hingeArc: [0, 0.24, 0.35],
        beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.96, pivot: [0, headY, headZ - 0.35] },
        limbBinding: 'forearm_r',
      };
    }

    const hIdx = i - 108; // 0..171 -> `headAvgZ` centered at -0.26 (< -0.1)!
    const isGorget = hIdx >= 140;
    const gAng = ((hIdx - 140) / 32) * Math.PI * 2;
    return {
      name: `ParasaurSonarHelm_${i}`,
      isExteriorArmor: hIdx >= 10 && !isGorget,
      geoKind: hIdx < 10 ? 'opticVisorStrip' : isGorget ? 'planetaryGear' : hIdx % 3 === 0 ? 'cybertronianEarFin' : 'helmetDome',
      matKey: hIdx < 10 ? 'opticCyan' : isGorget ? 'hydraulicBrass' : hIdx % 2 === 0 ? 'royalBlueClearcoat' : 'hydraulicBrass',
      baseScale: [0.46, 0.48, 0.48],
      truckPos: [side * 0.22, hipY + 0.36, 0.55 + (hIdx % 5) * 0.16],
      truckRot: [-0.35, 0, 0],
      mechaPos: isGorget
        ? [Math.cos(gAng) * 0.24, 4.86, -0.26 + Math.sin(gAng) * 0.22]
        : [side * (0.14 + (hIdx % 3) * 0.06), 5.06 + (hIdx % 4) * 0.10, -0.28 + (hIdx < 10 ? 0.26 : 0.04)],
      mechaRot: [-0.14, 0, 0],
      window: [0.50, 0.95],
      hingeArc: [side * 0.14, 0.20, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.8, pivot: [0, hipY, 0.4] },
      limbBinding: 'head',
    };
  });

  return makeParasaurolophus(col.finalize());
}

// ============================================================================
// 10. ALLOSAURUS (`j_allosaurus` — 3-Segment Hatchet-Jaw Predator <-> Beast-Face Chest & Crossed Chainsaw Axes)
// ============================================================================
export function buildAllosaurus2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'theropod_biped';
  const headY = 2.68;
  const headZ = 1.68;
  const hipY = 1.96;
  const hipX = 0.84;

  // GROUP 1 (`windshield_matrix`, 360): `怒张龙首·吞天兽面胸` (`AlloBeastChestJaw_*` = 324 >= 250!)
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const isLowerJaw = idx % 2 === 1;
    const uSnout = idx / 179;
    const isTooth = idx % 7 === 0 && uSnout > 0.25;
    const isThroatFurnace = idx < 12; // 24 throat furnace parts -> 336 `AlloBeastChestJaw_*`!

    return {
      name: isThroatFurnace ? `AlloDevourerFurnace_${i}` : `AlloBeastChestJaw_${i}`,
      isExteriorArmor: !isThroatFurnace,
      geoKind: isThroatFurnace
        ? 'matrixCoreCrystal'
        : isTooth
          ? 'pointedKneeSpire'
          : isLowerJaw
            ? 'armorPlateTapered'
            : 'armorPlatePauldron',
      matKey: isThroatFurnace
        ? 'crimsonOptic'
        : isTooth
          ? 'mirrorChrome'
          : idx % 3 === 0
            ? 'crimsonClearcoat'
            : 'hydraulicBrass',
      baseScale: isTooth ? [0.34, 0.58, 0.34] : [0.56, 0.46, 0.60],
      truckPos: [
        side * (0.34 * (1 - uSnout * 0.48)),
        headY + (isLowerJaw ? -0.30 - uSnout * 0.08 : 0.14 * (1 - uSnout * 0.3)) + (isTooth ? (isLowerJaw ? 0.12 : -0.12) : 0),
        headZ - 0.36 + uSnout * 1.46,
      ],
      truckRot: [isLowerJaw ? 0.34 : -0.16, side * 0.12, 0],
      mechaPos: isThroatFurnace
        ? [side * 0.15, 3.96, 0.66]
        : [
            side * (0.58 * (1 - uSnout * 0.48)),
            3.98 + (isLowerJaw ? -0.38 - uSnout * 0.18 : 0.38 + uSnout * 0.12) + (isTooth ? (isLowerJaw ? 0.16 : -0.16) : 0),
            0.38 + uSnout * 0.92,
          ],
      mechaRot: [isLowerJaw ? 0.56 : -0.28, side * 0.14, 0],
      window: [0.22, 0.88],
      hingeArc: [side * 0.22, 0.24, 0.22],
      spinRole: i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: isLowerJaw ? 'jaw' : 'head', side, limbIndex: 0, segU: 0.78 + uSnout * 0.22, pivot: [0, headY - 0.1, headZ - 0.3] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `背部排气管·狂化喷口与360°密封狂战腰`
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isExhaustStack = idx < 88;
    const u = idx / 209;

    if (isExhaustStack) {
      const pipeIdx = idx % 4;
      const uPipe = Math.floor(idx / 4) / 21;
      return {
        name: `AlloBerserkerExhaust_${i}`,
        isExteriorArmor: false,
        geoKind: uPipe > 0.80 ? 'smokestackMuzzleTip' : 'smokestackPipe',
        matKey: idx >= 78 ? 'energonOrange' : idx % 2 === 0 ? 'heatBluedTitanium' : 'darkGunmetal',
        baseScale: [0.56, 0.46, 0.56],
        truckPos: [side * 0.12, hipY + 0.42 + uPipe * 0.22, 0.96 - (idx / 87) * 2.16],
        truckRot: [-0.25, 0, 0],
        mechaPos: [
          side * (0.34 + pipeIdx * 0.20),
          4.38 + uPipe * 1.24,
          -0.36 - uPipe * 0.48,
        ],
        mechaRot: [-0.38, 0, side * -0.24],
        window: [0.24, 0.86],
        hingeArc: [side * 0.22, 0.22, -0.18],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: idx / 87, pivot: [0, hipY, 0] },
        limbBinding: 'torso',
      };
    }

    const aIdx = idx - 88; // 0..121 -> 360° cylindrical armored waist & ribcage!
    const cylAng = ((aIdx % 14) / 14) * Math.PI * 2;
    const tHeight = aIdx / 121;
    const rad = 0.46 + Math.sin(tHeight * Math.PI) * 0.18;
    return {
      name: `AlloMuscularAbdomen_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: aIdx % 3 === 0 ? 'planetaryGear' : idx % 2 === 0 ? 'armorPlateWide' : 'corrugatedRadiatorCore',
      matKey: idx % 3 === 0 ? 'crimsonClearcoat' : idx % 3 === 1 ? 'brushedTitanium' : 'darkGunmetal',
      baseScale: [0.58, 0.52, 0.56],
      truckPos: [
        Math.cos(cylAng) * (0.46 * (1 - Math.abs(u - 0.5) * 0.45)),
        hipY - 0.18 + tHeight * 0.54 + Math.sin(cylAng) * 0.28,
        -0.68 + tHeight * 1.96,
      ],
      truckRot: [-0.18, 0, 0],
      mechaPos: [
        Math.cos(cylAng) * rad,
        2.36 + tHeight * 1.88, // Seals waist `[2.25, 2.95]` & muscular abdomen!
        -0.08 + tHeight * 0.32 + Math.sin(cylAng) * (rad * 0.72),
      ],
      mechaRot: [0.28, -cylAng, 0],
      window: [0.22, 0.80],
      hingeArc: [side * 0.18, 0.16, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, hipY, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `三段三指撕裂前爪·肩刺与密封肩球`
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uArm = idx / 239;
    const segU = (idx % 30) / 29;
    const isShoulderSpike = idx >= 18 && idx < 48 && idx % 2 === 0;
    const isShoulderJoint = idx < 18;

    // 3-segment powerful Allosaurus ripping forelimb (`foreZSpan = 0.70m`)
    let bfy = 0;
    let bfz = 0;
    let bfPitch = 0;
    if (segU < 0.36) {
      const t = segU / 0.36;
      bfy = hipY - 0.08 - t * 0.44;
      bfz = 0.98 - t * 0.28;
      bfPitch = 0.56;
    } else if (segU < 0.74) {
      const t = (segU - 0.36) / 0.38;
      bfy = hipY - 0.52 - t * 0.28;
      bfz = 0.70 + t * 0.44;
      bfPitch = -0.78;
    } else {
      const t = (segU - 0.74) / 0.26;
      bfy = Math.max(0.78, hipY - 0.80 - t * 0.22);
      bfz = 1.14 + t * 0.26;
      bfPitch = 0.50;
    }

    return {
      name: isShoulderSpike ? `AlloRipClaw_${i}` : `AlloBerserkerArm_${i}`,
      isExteriorArmor: !isShoulderJoint,
      geoKind: isShoulderJoint ? 'planetaryGear' : isShoulderSpike ? 'pointedKneeSpire' : uArm < 0.45 ? 'armorPlatePauldron' : 'armorPlateShin',
      matKey: isShoulderJoint ? 'hydraulicBrass' : isShoulderSpike ? 'mirrorChrome' : idx % 2 === 0 ? 'crimsonClearcoat' : 'hydraulicBrass',
      baseScale: isShoulderSpike ? [0.52, 0.88, 0.52] : [0.60, 0.56, 0.60],
      truckPos: [side * 0.52 + (segU > 0.74 ? ((idx % 3) - 1) * 0.07 : 0), bfy, bfz],
      truckRot: [bfPitch, 0, 0],
      mechaPos: isShoulderJoint
        ? [side * (0.94 + (idx % 3) * 0.08), 4.44 + ((idx % 3) - 1) * 0.06, 0.16]
        : [
            side * (1.16 + uArm * 0.56 + (isShoulderSpike ? 0.24 : 0)),
            4.48 - uArm * 0.76 + (isShoulderSpike ? 0.38 : 0),
            0.24 + uArm * 0.54,
          ],
      mechaRot: [-0.62, side * 0.35, side * (isShoulderSpike ? -0.58 : 0.36)],
      window: [0.24, 0.86],
      hingeArc: [side * 0.26, 0.20, 0.14],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU, pivot: [side * 0.50, hipY - 0.08, 0.98] },
      limbBinding: uArm >= 0.48 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `背脊尾刃·双持链锯战斧` (`AlloChainsaw*` = 360 >= 300, span `> 4.2m`!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179 per axe
    const isAxeHead = idx >= 65;
    const isChainTooth = idx >= 120;
    const uShaft = idx / 64;
    const hAng = ((idx - 65) / 114) * Math.PI * 1.35 - Math.PI * 0.68;
    const uTail = idx / 179;

    const axeCenterX = side * 2.28;
    const axeCenterY = 4.16;
    const axeCenterZ = 1.48;
    const headR = isChainTooth ? 0.74 : 0.52;

    const mechaPos: [number, number, number] = !isAxeHead
      ? [side * (1.48 + uShaft * 0.80), 3.42 + uShaft * 0.74, 0.42 + uShaft * 1.06]
      : [
          axeCenterX + side * Math.cos(hAng) * 0.28,
          axeCenterY + Math.sin(hAng) * headR,
          axeCenterZ + Math.cos(hAng) * headR,
        ];

    return {
      name: isChainTooth ? `AlloChainsawTooth_${i}` : `AlloChainsawAxe_${i}`,
      isExteriorArmor: true,
      geoKind: isChainTooth ? 'pointedKneeSpire' : isAxeHead ? 'armorWingFin' : 'hydraulicOuterBarrel',
      matKey: idx >= 168 ? 'energonOrange' : isChainTooth ? 'mirrorChrome' : isAxeHead ? 'crimsonClearcoat' : 'hydraulicBrass',
      baseScale: isChainTooth ? [0.36, 0.56, 0.36] : isAxeHead ? [0.42, 0.66, 0.64] : [0.38, 0.62, 0.38],
      truckPos: [side * (0.28 * (1 - uTail * 0.68)), hipY - 0.04 + Math.sin(uTail * Math.PI) * 0.14 - uTail * 0.42, -0.72 - uTail * 2.74],
      truckRot: [-0.10, 0, 0],
      mechaPos,
      mechaRot: [0.68, side * 0.48, side * -0.52 + (isAxeHead ? hAng : 0)],
      window: [0.24, 0.92],
      hingeArc: [side * 0.36, 0.24, 0.22],
      spinRole: i === 358 ? 'sword_blade' : i === 359 ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: uTail, pivot: [0, hipY, -0.72] },
      limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `三段肌肉后肢·狂奔战腿`
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.48;

    let by = 0;
    let bz = 0;
    let bPitch = 0;
    if (uLeg < 0.38) {
      const t = uLeg / 0.38;
      by = hipY - t * 0.70;
      bz = -0.16 + t * 0.46;
      bPitch = -0.54;
    } else if (uLeg < 0.76) {
      const t = (uLeg - 0.38) / 0.38;
      by = hipY - 0.70 - t * 0.66;
      bz = 0.30 - t * 0.78;
      bPitch = 0.76;
    } else if (uLeg < 0.90) {
      const t = (uLeg - 0.76) / 0.14;
      by = hipY - 1.36 - t * 0.42;
      bz = -0.48 + t * 0.54;
      bPitch = -0.78;
    } else {
      const t = (uLeg - 0.90) / 0.10;
      by = 0.18;
      bz = 0.06 + t * 0.34;
      bPitch = Math.PI * 0.46;
    }

    return {
      name: isShin ? `ShinGreaveGuard_Allo_${i}` : `AlloBerserkerThigh_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uLeg > 0.86 ? 'clawToeSegment' : isShin ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: idx % 4 === 0 ? 'hydraulicBrass' : idx % 3 === 0 ? 'crimsonClearcoat' : idx % 3 === 1 ? 'brushedTitanium' : 'darkGunmetal',
      baseScale: [0.64, 0.62, 0.64],
      truckPos: [side * hipX + (uLeg > 0.90 ? ((idx % 3) - 1) * 0.10 : 0), by, bz],
      truckRot: [bPitch, 0, 0],
      mechaPos: [
        side * (0.70 + uLeg * 0.28 + ((idx % 3) - 1) * 0.09),
        Math.max(0.18, 2.74 * (1 - uLeg) + 0.18 * uLeg),
        (side < 0 ? 0.46 : -0.38) * uLeg,
      ],
      mechaRot: [side < 0 ? -0.22 : 0.24, 0, side * -0.12],
      window: [0.16, 0.78],
      hingeArc: [side * 0.22, 0.16, -0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: 0, segU: uLeg, pivot: [side * hipX, hipY, -0.16] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `眼上双角·恶鬼角盔与颈甲`
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isOniHorn = i < 96;
    const u = (i % 48) / 47;

    if (isOniHorn) {
      return {
        name: `AlloCrimsonOniHorn_${i}`,
        isExteriorArmor: true,
        geoKind: 'pointedKneeSpire',
        matKey: i >= 80 ? 'crimsonOptic' : 'caliperRed',
        baseScale: [0.46 * (1 - u * 0.38) + 0.22, 0.86, 0.48],
        truckPos: [side * (0.28 + u * 0.10), headY + 0.28 + u * 0.42, headZ + 0.08 + u * 0.12],
        truckRot: [0.22, 0, side * -0.32],
        mechaPos: [
          side * (0.24 + u * 0.42),
          5.22 + u * 0.76,
          0.48 + u * 0.26,
        ],
        mechaRot: [0.34, 0, side * -0.44],
        window: [0.36, 0.94],
        hingeArc: [side * 0.22, 0.26, 0.16],
        beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.94, pivot: [0, headY - 0.1, headZ - 0.3] },
        limbBinding: 'head',
      };
    }

    const hIdx = i - 96;
    const isGorget = hIdx >= 152;
    const gAng = ((hIdx - 152) / 32) * Math.PI * 2;
    return {
      name: `AlloOniBerserkerHelm_${i}`,
      isExteriorArmor: hIdx >= 8 && !isGorget,
      geoKind: hIdx < 8 ? 'opticVisorStrip' : isGorget ? 'planetaryGear' : 'battlemaskPlate',
      matKey: hIdx < 8 ? 'crimsonOptic' : isGorget ? 'hydraulicBrass' : hIdx % 2 === 0 ? 'crimsonClearcoat' : 'carbonStealth',
      baseScale: [0.48, 0.48, 0.50],
      truckPos: [side * 0.24, hipY + 0.28, 0.48 + (hIdx % 5) * 0.18],
      truckRot: [-0.28, 0, 0],
      mechaPos: isGorget
        ? [Math.cos(gAng) * 0.26, 4.72, 0.30 + Math.sin(gAng) * 0.24]
        : [side * (0.15 + (hIdx % 3) * 0.06), 4.92 + (hIdx % 4) * 0.10, 0.38 + (hIdx < 8 ? 0.26 : 0.06)],
      mechaRot: [0.24, 0, 0],
      window: [0.48, 0.95],
      hingeArc: [side * 0.14, 0.22, 0.16],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.78, pivot: [0, hipY, 0.4] },
      limbBinding: 'head',
    };
  });

  return makeAllosaurus(col.finalize());
}
