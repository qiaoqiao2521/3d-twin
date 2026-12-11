/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ForgeMaterialKey } from './forgeGeometriesAndMaterials';
import type { ForgeGeoKind, FullForgePartBlueprint } from './forgeAssembly514';
import type { BeastGaitFamily } from './beastLocomotion';
import {
  type CybertronCharacterId,
  appendCharacterHeadAndWeapons280,
  createCollector,
} from './forgeCharacters';
import { buildJurassicTen2480Blueprints } from './jurassicTenBlueprints';
import { buildMammalSeven2480Blueprints } from './mammalSevenBlueprints';
import { buildArthropodAvianMarine2480Blueprints } from './arthropodAvianMarineBlueprints';
import { buildIconicFourAnimal2480Blueprints } from './iconicFourAnimalsBlueprints';
import { buildDeepSeaFive2480Blueprints } from './deepSeaFiveBlueprints';
import { buildAbyssalPackFive2480Blueprints } from './deepSeaAbyssalPack';
import { buildInsectFive2480Blueprints } from './insectFiveBlueprints';
import { buildShanhaijingMythic2480Blueprints } from './shanhaijingMythicBlueprints';
import { buildVanguardLegend2480 } from './vanguardLegendBlueprints';
import { buildXenoAnomaly2480 } from './xenoAnomalyBlueprints';
import { buildEldritchCthulhu2480 } from './eldritchCthulhuBlueprints';
import { buildUnindexedParadox2480 } from './unindexedParadoxBlueprints';
import { buildWildFiveAnimal2480Blueprints } from './wildFiveAnimalsBlueprints';
import { buildNightmareHorror2480Blueprints } from './nightmareHorrorBlueprints';

export type ExpansionBeastId = Exclude<
  CybertronCharacterId,
  'optimus' | 'bumblebee' | 'spider' | 'grimlock' | 'skydragon'
>;

interface MechaPalette {
  primary: ForgeMaterialKey;
  secondary: ForgeMaterialKey;
  accent: ForgeMaterialKey;
  optic: ForgeMaterialKey;
  blade: ForgeMaterialKey;
  hornStyle: 'hornet' | 'spider' | 'rex_crown' | 'dragon_horns';
}

// (Jurassic-10 dinosaurs and Mammal-7 beasts now each have 100% independent bespoke 2,480-part blueprints in ./jurassicTenBlueprints.ts and ./mammalSevenBlueprints.ts)

// ============================================================================
// ARCHETYPE 5: GIANT VENOM SCORPION (`b_scorpion`, `arachnid_tetrapod` + Pincers + Stinger)
// ============================================================================
function buildScorpion2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'arachnid_tetrapod';
  const legZ = [0.78, 0.24, -0.30, -0.84];
  const legYaw = [0.42, 0.14, -0.16, -0.46];

  const evalScorpLeg = (side: -1 | 1, pair: number, segU: number) => {
    const zBase = legZ[pair];
    const yaw = legYaw[pair];
    const rOut = 0.56 + segU * 1.72;
    const yH = segU < 0.45 ? 0.76 + Math.sin((segU / 0.45) * Math.PI * 0.5) * 0.72 : Math.max(0.12, 1.48 - ((segU - 0.45) / 0.55) * 1.36);
    return {
      pos: [side * rOut * Math.cos(yaw * 0.35), yH, zBase + rOut * Math.sin(yaw)] as [number, number, number],
      rot: [0, side * yaw, side * (segU < 0.45 ? 0.55 : -0.95)] as [number, number, number],
      pivot: [side * 0.54, 0.76, zBase] as [number, number, number],
    };
  };

  // GROUP 1 (`windshield_matrix`, 360): Twin Massive Forward Crushing Chelae Pincers & Prosoma Head!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    if (idx < 110) {
      const u = idx / 109; // 0 (pedipalp shoulder) -> 1 (giant split pincer claw!)
      const isInnerFinger = u > 0.66 && idx % 2 === 0;
      const xP = side * (0.58 + Math.sin(u * Math.PI * 0.75) * 0.72 - (u > 0.66 ? (isInnerFinger ? 0.22 : -0.08) : 0));
      const yP = 0.88 + Math.sin(u * Math.PI) * 0.28;
      const zP = 0.92 + u * 1.76;
      return {
        name: `ScorpionCrushingPincer_${i}`,
        isExteriorArmor: true,
        geoKind: u > 0.66 ? 'clawToeSegment' : 'armorPlatePauldron',
        matKey: u > 0.75 ? 'hydraulicBrass' : idx % 2 === 0 ? 'jungleAmber' : 'carbonStealth',
        baseScale: u > 0.58 ? [0.76, 0.62, 0.88] : [0.58, 0.54, 0.64],
        truckPos: [xP, yP, zP],
        truckRot: [0, side * (u > 0.66 ? -0.35 : 0.22), 0],
        mechaPos: [side * (1.28 + (idx % 3) * 0.12), 3.38 + (idx % 5) * 0.14, 0.28 + (u > 0.65 ? 0.28 : 0)],
        mechaRot: [-0.35, 0, side * 0.22],
        window: [0.24, 0.86],
        hingeArc: [side * 0.24, 0.20, 0.16],
        beastAnim: { gait, role: 'pincer', side, limbIndex: 0, segU: u, pivot: [side * 0.56, 0.86, 0.92] },
        limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
      };
    }
    return {
      name: `ScorpionProsomaHead_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx === 110 ? 'opticVisorStrip' : 'armorPlateWide',
      matKey: idx === 110 ? 'energonOrange' : idx % 2 === 0 ? 'hydraulicBrass' : 'carbonStealth',
      baseScale: [0.58, 0.46, 0.58],
      truckPos: [side * (0.24 + (idx % 3) * 0.16), 0.82 + (idx % 3) * 0.12, 0.45 + ((idx % 5) - 2) * 0.16],
      truckRot: [0.12, 0, 0],
      mechaPos: [side * (0.24 + (idx % 4) * 0.15), 4.35 + (idx % 5) * 0.14, 0.18],
      mechaRot: [-0.08, side * -0.18, 0],
      window: [0.20, 0.84],
      hingeArc: [side * 0.18, 0.18, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.2, pivot: [0, 0.82, 0.45] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): Segmented Mesosoma Carapace + 9-Segment Overhead Curved Venom Stinger Tail!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    if (idx < 96) {
      // Iconic Overhead C-Curved Scorpion Stinger Tail arching from z=-1.2 up to y=2.86m and curling forward!
      const u = idx / 95;
      const archAngle = u * Math.PI * 1.18;
      const zTail = -1.18 - Math.sin(archAngle * 0.78) * 1.15 + (u > 0.65 ? (u - 0.65) * 1.85 : 0);
      const yTail = 0.96 + (1 - Math.cos(archAngle)) * 0.98;
      const isBarb = u > 0.88;
      return {
        name: `ScorpionVenomStingerTail_${i}`,
        isExteriorArmor: true,
        geoKind: isBarb ? 'pointedKneeSpire' : 'armorPlatePauldron',
        matKey: isBarb ? 'energonOrange' : idx % 2 === 0 ? 'hydraulicBrass' : 'carbonStealth',
        baseScale: isBarb ? [0.58, 1.05, 0.64] : [0.54 * (1 - u * 0.35) + 0.22, 0.52, 0.58],
        truckPos: [side * (isBarb ? 0.04 : 0.18 * (1 - u * 0.5)), yTail, zTail],
        truckRot: [archAngle - 0.6, 0, 0],
        mechaPos: [side * (0.28 + u * 0.35), 4.65 + u * 0.95, -0.58 + u * 0.45],
        mechaRot: [0.45, 0, 0],
        window: [0.22, 0.86],
        hingeArc: [side * 0.2, 0.24, -0.16],
        beastAnim: { gait, role: 'stinger_tail', side, limbIndex: 0, segU: u, pivot: [0, 0.96, -1.18] },
        limbBinding: 'torso',
      };
    }
    const u = (idx - 96) / 113;
    return {
      name: `ScorpionCarapacePlate_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: 'armorPlateWide',
      matKey: idx % 3 === 0 ? 'hydraulicBrass' : 'carbonStealth',
      baseScale: [0.64, 0.44, 0.56],
      truckPos: [side * (0.26 + (idx % 3) * 0.16), 0.78 + (idx % 3) * 0.14, 0.35 - u * 1.55],
      truckRot: [0, 0, 0],
      mechaPos: [side * (0.16 + (idx % 5) * 0.14), 2.95 + (idx % 8) * 0.15, -0.15 + (idx % 4) * 0.14],
      mechaRot: [0.06, side * -0.14, 0],
      window: [0.22, 0.80],
      hingeArc: [side * 0.18, 0.16, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 0.82, -0.4] },
      limbBinding: 'torso',
    };
  });

  // GROUPS 3, 4, 5: 8 Articulated Scorpion Legs (`arachnid_tetrapod` around exact coxa sockets!)
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const pair = idx % 2;
    const segU = ((idx >> 1) % 30) / 29;
    const sp = evalScorpLeg(side, pair, segU);
    return {
      name: `FlameCabDoorWingFeather_ScorpLegF_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: segU > 0.78 ? 'pointedKneeSpire' : 'armorWingFin',
      matKey: idx % 2 === 0 ? 'hydraulicBrass' : 'carbonStealth',
      baseScale: [0.48, 0.58, 0.48],
      truckPos: sp.pos,
      truckRot: sp.rot,
      mechaPos: [side * (0.98 + (idx % 4) * 0.14), 4.48 + (idx % 4) * 0.12, -0.12 + (idx % 3) * 0.10],
      mechaRot: [0, 0, side * 0.22],
      window: [0.24, 0.86],
      hingeArc: [side * 0.24, 0.20, -0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: pair, limbsPerSide: 4, segU, pivot: sp.pivot },
      limbBinding: side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const segU = (idx % 30) / 29;
    const sp = evalScorpLeg(side, 2, segU);
    return {
      name: `ScorpLegMid_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: segU > 0.78 ? 'pointedKneeSpire' : 'hydraulicOuterBarrel',
      matKey: idx % 2 === 0 ? 'jungleAmber' : 'darkGunmetal',
      baseScale: [0.48, 0.58, 0.48],
      truckPos: sp.pos,
      truckRot: sp.rot,
      mechaPos: [side * (0.62 + segU * 1.45), 3.95 + segU * 0.55, -0.58],
      mechaRot: [0.12, side * -0.28, side * -0.82],
      window: [0.22, 0.84],
      hingeArc: [side * 0.22, 0.18, -0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: 2, limbsPerSide: 4, segU, pivot: sp.pivot },
      limbBinding: 'torso',
    };
  });

  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isRearLeg = idx < 96;
    const segU = (idx % 32) / 31;
    const sp = evalScorpLeg(side, 3, segU);
    const isShin = idx >= 150;
    return {
      name: isShin ? `ShinGreaveGuard_Scorp_${i}` : `ScorpRearArmor_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isShin ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: idx % 3 === 0 ? 'hydraulicBrass' : 'carbonStealth',
      baseScale: [0.54, 0.60, 0.54],
      truckPos: isRearLeg ? sp.pos : [side * (0.28 + (idx % 3) * 0.14), 0.68, -0.95 + (idx % 6) * 0.22],
      truckRot: isRearLeg ? sp.rot : [0, 0, 0],
      mechaPos: isShin
        ? [side * 0.68, 0.38 + ((idx - 150) / 140) * 1.52, 0.02]
        : [side * 0.60, 1.98 + (idx / 150) * 1.08, 0.04],
      mechaRot: [0, 0, 0],
      window: [0.16, 0.80],
      hingeArc: [side * 0.20, 0.16, -0.14],
      beastAnim: isRearLeg
        ? { gait, role: 'leg', side, limbIndex: 3, limbsPerSide: 4, segU, pivot: sp.pivot }
        : { gait, role: 'body', side, limbIndex: 0, segU: 0.6, pivot: [0, 0.78, -0.5] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  appendCharacterHeadAndWeapons280(col, {
    headY: 5.5,
    altHidePos: [0, 0.78, 0.35],
    helmMat: 'carbonStealth',
    accentMat: 'hydraulicBrass',
    opticMat: 'energonOrange',
    bladeMat: 'energonOrange',
    hornStyle: 'spider',
    shoulderX: 1.14,
    armY: 4.48,
  });

  return col.finalize();
}

// ============================================================================
// ARCHETYPE 6: 24-LEGGED ARMORED CENTIPEDE (`b_centipede`, `myriapod_wave`)
// ============================================================================
function buildCentipede2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'myriapod_wave';
  const numPairs = 12; // 12 pairs = 24 jointed metachronal legs along 5.4m crimson-obsidian body!

  const evalCentiLeg = (side: -1 | 1, pairIdx: number, segU: number) => {
    const pairFrac = pairIdx / (numPairs - 1);
    const zSeg = 2.15 - pairFrac * 4.65;
    const rOut = 0.44 + segU * 0.96;
    const yH = segU < 0.45 ? 0.56 + segU * 0.38 : Math.max(0.10, 0.73 - ((segU - 0.45) / 0.55) * 0.62);
    return {
      pos: [side * rOut, yH, zSeg] as [number, number, number],
      rot: [0, 0, side * (segU < 0.45 ? 0.35 : -0.88)] as [number, number, number],
      pivot: [side * 0.42, 0.56, zSeg] as [number, number, number],
      pairFrac,
    };
  };

  // GROUP 1 (`windshield_matrix`, 360): Head Shield, Sweeping Antennae & Venom Forcipules!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isAntenna = idx < 48;
    const u = (idx % 48) / 47;
    return {
      name: isAntenna ? `CentipedeSensoryAntenna_${i}` : `CentipedeHeadPlate_${i}`,
      isExteriorArmor: true,
      geoKind: isAntenna ? 'pointedKneeSpire' : 'armorPlatePauldron',
      matKey: isAntenna ? (u > 0.75 ? 'crimsonOptic' : 'hydraulicBrass') : 'crimsonClearcoat',
      baseScale: isAntenna ? [0.36, 0.68, 0.36] : [0.56, 0.44, 0.56],
      truckPos: isAntenna
        ? [side * (0.24 + u * 0.58), 0.68 + Math.sin(u * Math.PI) * 0.36, 2.55 + u * 0.95]
        : [side * (0.28 + (idx % 3) * 0.12), 0.64 + (idx % 2) * 0.12, 2.25 + (idx % 4) * 0.12],
      truckRot: [isAntenna ? 0.65 : 0.1, side * 0.25, 0],
      mechaPos: [side * (0.24 + (idx % 5) * 0.15), 4.32 + (idx % 6) * 0.14, 0.14],
      mechaRot: [-0.08, side * -0.18, 0],
      window: [0.20, 0.84],
      hingeArc: [side * 0.18, 0.18, 0.14],
      beastAnim: { gait, role: isAntenna ? 'pincer' : 'spine_seg', side, limbIndex: 0, limbsPerSide: numPairs, segU: isAntenna ? u : 0.0, pivot: [0, 0.64, 2.45] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 14 Articulated Crimson-Obsidian Tergite Dorsal Shields + Rear Cerci!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209; // 0 (head z=+2.2) -> 1 (tail cerci z=-2.95)
    return {
      name: `CentipedeTergiteShield_${i}`,
      isExteriorArmor: true,
      geoKind: u > 0.92 ? 'pointedKneeSpire' : idx % 2 === 0 ? 'armorPlateWide' : 'armorPlateTapered',
      matKey: u > 0.92 ? 'hydraulicBrass' : idx % 3 === 0 ? 'crimsonClearcoat' : 'carbonStealth',
      baseScale: [0.62, 0.42, 0.58],
      truckPos: [side * (u > 0.92 ? 0.36 : 0.26), 0.62 + (idx % 2) * 0.08, 2.22 - u * 5.15],
      truckRot: [0, 0, 0],
      mechaPos: [side * (0.16 + (idx % 5) * 0.14), 2.96 + (idx % 8) * 0.15, -0.15 + (idx % 4) * 0.14],
      mechaRot: [0.06, side * -0.14, 0],
      window: [0.22, 0.80],
      hingeArc: [side * 0.18, 0.16, 0.14],
      beastAnim: { gait, role: 'spine_seg', side, limbIndex: Math.floor(u * 11), limbsPerSide: numPairs, segU: u, pivot: [0, 0.62, 2.22 - u * 5.15] },
      limbBinding: 'torso',
    };
  });

  // GROUPS 3, 4, 5: 12 Pairs (24 Jointed Yellow-Brass Legs) in Traveling Metachronal Wave!
  const makeLegSpec = (groupRole: 'arm' | 'wing' | 'leg', i: number) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const basePair = groupRole === 'arm' ? idx % 4 : groupRole === 'wing' ? 4 + (idx % 4) : 8 + (idx % 4);
    const segU = (Math.floor(idx / 4) % 20) / 19;
    const cl = evalCentiLeg(side, basePair, segU);
    const isShin = groupRole === 'leg' && idx >= 140;
    return {
      name: groupRole === 'wing' ? `FlameCabDoorWingFeather_Centi_${i}` : isShin ? `ShinGreaveGuard_Centi_${i}` : `CentiMetachronalLeg_${i}`,
      isExteriorArmor: true,
      geoKind: (segU > 0.72 ? 'pointedKneeSpire' : 'hydraulicOuterBarrel') as ForgeGeoKind,
      matKey: (segU > 0.78 ? 'crimsonOptic' : idx % 2 === 0 ? 'hydraulicBrass' : 'crimsonClearcoat') as ForgeMaterialKey,
      baseScale: [0.42, 0.56, 0.42] as [number, number, number],
      truckPos: cl.pos,
      truckRot: cl.rot,
      mechaPos: (groupRole === 'arm'
        ? [side * (1.12 + (idx % 3) * 0.12), 3.85 + (idx % 6) * 0.16, 0.08]
        : groupRole === 'wing'
          ? [side * (0.58 + segU * 1.48), 4.25 + segU * 0.85, -0.56]
          : isShin
            ? [side * 0.68, 0.38 + ((idx - 140) / 150) * 1.52, 0.02]
            : [side * 0.60, 1.98 + (idx / 140) * 1.08, 0.04]) as [number, number, number],
      mechaRot: [0, 0, side * (groupRole === 'wing' ? -0.65 : 0.12)] as [number, number, number],
      window: [0.20, 0.84] as [number, number],
      hingeArc: [side * 0.22, 0.18, -0.14] as [number, number, number],
      beastAnim: { gait, role: 'leg' as const, side, limbIndex: basePair, limbsPerSide: numPairs, segU, pivot: cl.pivot },
      limbBinding: (groupRole === 'arm'
        ? side < 0 ? 'arm_l' : 'arm_r'
        : groupRole === 'wing'
          ? 'torso'
          : isShin
            ? side < 0 ? 'shin_l' : 'shin_r'
            : side < 0 ? 'leg_l' : 'leg_r') as FullForgePartBlueprint['limbBinding'],
    };
  };

  col.padGroupToQuota('smokestack_shoulders', (i) => makeLegSpec('arm', i));
  col.padGroupToQuota('six_wheels', (i) => makeLegSpec('wing', i));
  col.padGroupToQuota('chassis_legs_wings', (i) => makeLegSpec('leg', i));

  appendCharacterHeadAndWeapons280(col, {
    headY: 5.52,
    altHidePos: [0, 0.58, 1.2],
    helmMat: 'crimsonClearcoat',
    accentMat: 'hydraulicBrass',
    opticMat: 'crimsonOptic',
    bladeMat: 'crimsonOptic',
    hornStyle: 'spider',
    shoulderX: 1.14,
    armY: 4.5,
  });

  return col.finalize();
}

// ============================================================================
// ARCHETYPE 7: 30-SEGMENT FLARED KING COBRA (`b_cobra`, `serpentine_slither`)
// ============================================================================
function buildCobra2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'serpentine_slither';

  // Spine curve at t=0: Rear-poised raised strike head (y=2.38m, z=1.95m) descending to 5.8m slithering body (y=0.34m, z=-3.35m)!
  const evalCobraSpine = (segU: number): { y: number; z: number; rad: number; pitch: number } => {
    if (segU < 0.24) {
      const t = segU / 0.24; // Head (0) -> Throat base (0.24)
      return {
        y: 2.38 - Math.pow(t, 1.3) * 1.98,
        z: 1.95 - t * 0.72,
        rad: 0.34 + Math.sin(t * Math.PI) * 0.12,
        pitch: -1.12 * (1 - t * 0.6),
      };
    }
    const t = (segU - 0.24) / 0.76;
    return {
      y: Math.max(0.28, 0.40 * (1 - t * 0.45)),
      z: 1.23 - t * 4.58,
      rad: 0.42 * (1 - t * 0.68) + 0.10,
      pitch: 0,
    };
  };

  // GROUP 1 (`windshield_matrix`, 360): Raised King Cobra Skull, Venom Fangs, Forked Tongue & Wide Flared Spectacle Hood!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isFangOrJaw = idx < 28;
    const isHood = idx >= 28 && idx < 125;
    const u = (idx % 60) / 59;

    if (isFangOrJaw) {
      return {
        name: `CobraVenomFangJaw_${i}`,
        isExteriorArmor: true,
        geoKind: idx < 8 ? 'pointedKneeSpire' : 'armorPlateTapered',
        matKey: idx < 4 ? 'mirrorChrome' : idx < 8 ? 'crimsonOptic' : 'hydraulicBrass',
        baseScale: [0.38, 0.58, 0.44],
        truckPos: [side * (idx < 8 ? 0.16 : 0.24 * (1 - u * 0.4)), 2.18 - (idx < 8 ? 0.22 : 0), 2.18 + u * 0.42],
        truckRot: [idx < 8 ? Math.PI - 0.2 : 0.22, 0, 0],
        mechaPos: [side * (0.48 + (idx % 4) * 0.12), 4.72, 0.46],
        mechaRot: [-0.15, side * -0.22, 0],
        window: [0.22, 0.84],
        hingeArc: [side * 0.18, 0.18, 0.16],
        beastAnim: { gait, role: 'jaw', side, limbIndex: 0, segU: 0.02, pivot: [0, 2.25, 2.0] },
        limbBinding: 'torso',
      };
    }

    if (isHood) {
      const hU = (idx - 28) / 96; // Pharaoh Gold & Obsidian Wedge-Banded Cobra Hood + Glowing Cyan Throat Channels!
      const isCentralThroat = idx % 3 === 0;
      const hoodWidth = isCentralThroat ? 0.14 : 0.30 + Math.sin(hU * Math.PI) * 0.68;
      const pharaohBand = Math.floor(hU * 10) % 2 === 0;
      return {
        name: isCentralThroat ? `CobraVentralThroatBand_${i}` : `CobraFlaredSpectacleHood_${i}`,
        isExteriorArmor: true,
        geoKind: isCentralThroat ? 'chromeLouverBar' : 'armorWingFin',
        matKey: isCentralThroat
          ? pharaohBand
            ? 'hydraulicBrass'
            : 'carbonStealth'
          : idx % 6 === 0
            ? 'opticCyan'
            : pharaohBand
              ? 'hydraulicBrass'
              : 'carbonStealth',
        baseScale: isCentralThroat ? [0.68, 0.54, 0.58] : [0.72, 0.60, 0.48],
        truckPos: [
          side * hoodWidth,
          2.26 - hU * 1.48,
          (isCentralThroat ? 1.88 : 1.78) - hU * 0.45,
        ],
        truckRot: isCentralThroat ? [-0.24, 0, 0] : [-0.88, side * 0.24, side * -0.22],
        mechaPos: [side * (0.64 + hU * 0.92), 4.68 + Math.sin(hU * Math.PI) * 0.55, -0.34],
        mechaRot: [0.16, side * -0.28, side * -0.45],
        window: [0.22, 0.86],
        hingeArc: [side * 0.24, 0.20, 0.14],
        beastAnim: { gait, role: 'spine_seg', side, limbIndex: 0, segU: 0.04 + hU * 0.16, pivot: [0, 2.1, 1.75] },
        limbBinding: 'torso',
      };
    }

    return {
      name: `CobraCrownSkull_${i}`,
      isExteriorArmor: true,
      geoKind: idx === 125 ? 'opticVisorStrip' : 'armorPlateWide',
      matKey: idx === 125 ? 'opticCyan' : 'dragonEmerald',
      baseScale: [0.56, 0.46, 0.60],
      truckPos: [side * 0.24, 2.42, 1.92 + u * 0.52],
      truckRot: [0.08, 0, 0],
      mechaPos: [side * (0.24 + (idx % 4) * 0.14), 4.35 + (idx % 5) * 0.12, 0.22],
      mechaRot: [-0.08, side * -0.18, 0],
      window: [0.20, 0.84],
      hingeArc: [side * 0.18, 0.18, 0.14],
      beastAnim: { gait, role: 'spine_seg', side, limbIndex: 0, segU: 0.0, pivot: [0, 2.38, 1.95] },
      limbBinding: 'torso',
    };
  });

  // GROUPS 2, 3, 4, 5: 30-Segment Undulating Emerald-Gold & Carbon Serpent Body (`segU: 0.18 -> 1.0`)!
  const makeSerpentSeg = (uStart: number, uEnd: number, mechaTarget: 'torso' | 'arm' | 'shin' | 'leg', i: number, totalHalf: number) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const f = idx / Math.max(1, totalHalf - 1);
    const segU = uStart + f * (uEnd - uStart);
    const sp = evalCobraSpine(segU);
    const ang = ((idx * 5) % 8) * (Math.PI / 4);
    const isVentralScale = Math.sin(ang) < -0.35;

    return {
      name: mechaTarget === 'shin' ? `ShinGreaveGuard_Cobra_${i}` : `CobraVertebraScale_${mechaTarget}_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: (segU > 0.92 ? 'pointedKneeSpire' : isVentralScale ? 'chromeLouverBar' : 'armorPlatePauldron') as ForgeGeoKind,
      matKey: (isVentralScale ? 'hydraulicBrass' : idx % 3 === 0 ? 'dragonEmerald' : 'carbonStealth') as ForgeMaterialKey,
      baseScale: [0.58 * (sp.rad / 0.36) + 0.22, 0.48, 0.58] as [number, number, number],
      truckPos: [
        side * Math.abs(Math.cos(ang)) * sp.rad,
        Math.max(0.16, sp.y + Math.sin(ang) * sp.rad * 0.72),
        sp.z,
      ] as [number, number, number],
      truckRot: [sp.pitch, 0, side * 0.18] as [number, number, number],
      mechaPos: (mechaTarget === 'torso'
        ? [side * (0.16 + (idx % 5) * 0.14), 2.98 + (idx % 8) * 0.15, -0.14 + (idx % 4) * 0.14]
        : mechaTarget === 'arm'
          ? [side * (1.14 + (idx % 3) * 0.12), 3.65 + (idx % 7) * 0.16, 0.08]
          : mechaTarget === 'shin'
            ? [side * 0.68, 0.38 + f * 1.52, 0.02]
            : [side * 0.60, 1.98 + f * 1.10, 0.04]) as [number, number, number],
      mechaRot: [0, 0, 0] as [number, number, number],
      window: [0.20, 0.84] as [number, number],
      hingeArc: [side * 0.22, 0.18, -0.14] as [number, number, number],
      beastAnim: {
        gait,
        role: 'spine_seg' as const,
        side,
        limbIndex: Math.floor(segU * 30),
        segU,
        pivot: [0, sp.y, sp.z] as [number, number, number],
      },
      limbBinding: (mechaTarget === 'torso'
        ? 'torso'
        : mechaTarget === 'arm'
          ? side < 0 ? 'arm_l' : 'arm_r'
          : mechaTarget === 'shin'
            ? side < 0 ? 'shin_l' : 'shin_r'
            : side < 0 ? 'leg_l' : 'leg_r') as FullForgePartBlueprint['limbBinding'],
    };
  };

  col.padGroupToQuota('grille_abdomen', (i) => makeSerpentSeg(0.18, 0.42, 'torso', i, 210));
  col.padGroupToQuota('smokestack_shoulders', (i) => makeSerpentSeg(0.42, 0.66, 'arm', i, 240));
  col.padGroupToQuota('six_wheels', (i) => makeSerpentSeg(0.66, 0.84, 'shin', i, 180));
  col.padGroupToQuota('chassis_legs_wings', (i) => makeSerpentSeg(0.84, 1.0, 'leg', i, 290));

  appendCharacterHeadAndWeapons280(col, {
    headY: 5.56,
    altHidePos: [0, 0.48, 0.55],
    helmMat: 'dragonEmerald',
    accentMat: 'hydraulicBrass',
    opticMat: 'opticCyan',
    bladeMat: 'opticCyan',
    hornStyle: 'dragon_horns',
    shoulderX: 1.14,
    armY: 4.52,
  });

  return col.finalize();
}

// ============================================================================
// ARCHETYPE 8: WINGED FLYERS (`j_pteranodon`, `b_bat`, `b_owl`), CRANE (`b_crane`), WHALE (`b_whale`)
// ============================================================================
function buildWingedFlyer2480(variant: 'pteranodon' | 'bat' | 'owl', palette: MechaPalette): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'avian_flap';
  const bodyY = 2.15;

  // GROUP 1 (`windshield_matrix`, 360): Pteranodon Spear Beak + Back Crest / Bat Giant Radar Ears / Owl Facial Disc!
  for (const side of [-1, 1] as const) {
    if (variant === 'pteranodon') {
      for (let c = 0; c < 14; c++) {
        const u = c / 13;
        col.add({
          name: `PteranodonSpearBeakAndCrest_${side < 0 ? 'L' : 'R'}_${c}`,
          group: 'windshield_matrix',
          isExteriorArmor: true,
          geoKind: 'pointedKneeSpire',
          matKey: c < 7 ? 'hydraulicBrass' : palette.primary,
          baseScale: [0.42, 0.92, 0.48],
          truckPos:
            c < 7
              ? [side * 0.08 * (1 - u), bodyY + 0.25, 1.65 + (c / 6) * 1.48] // Forward spear beak
              : [side * 0.08, bodyY + 0.42 + ((c - 7) / 6) * 0.58, 1.35 - ((c - 7) / 6) * 1.42], // Swept cranial crest
          truckRot: [c < 7 ? 1.48 : -1.15, 0, 0],
          mechaPos: [side * (0.64 + u * 0.42), 4.88 + u * 0.36, 0.34],
          mechaRot: [0, side * -0.25, side * 0.35],
          window: [0.22, 0.84],
          hingeArc: [side * 0.2, 0.18, 0.14],
          beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, bodyY + 0.25, 1.45] },
          limbBinding: 'torso',
        });
      }
    } else if (variant === 'bat') {
      // Giant Ribbed Sonic-Radar Bat Ears!
      for (let e = 0; e < 12; e++) {
        const u = e / 11;
        col.add({
          name: `BatSonicRadarEar_${side < 0 ? 'L' : 'R'}_${e}`,
          group: 'windshield_matrix',
          isExteriorArmor: true,
          geoKind: 'armorWingFin',
          matKey: e % 3 === 0 ? 'crimsonOptic' : 'venomViolet',
          baseScale: [0.54, 0.86, 0.48],
          truckPos: [side * (0.28 + u * 0.28), bodyY + 0.38 + u * 0.96, 1.38 - u * 0.14],
          truckRot: [0.16, side * 0.28, side * -0.22],
          mechaPos: [side * (0.68 + u * 0.38), 4.92 + u * 0.42, 0.28],
          mechaRot: [0, side * -0.24, side * 0.35],
          window: [0.22, 0.86],
          hingeArc: [side * 0.2, 0.2, 0.14],
          beastAnim: { gait, role: 'ear', side, limbIndex: 0, segU: u, pivot: [side * 0.26, bodyY + 0.35, 1.38] },
          limbBinding: 'torso',
        });
      }
    } else {
      // Owl Round Concave Facial Radar Disc + Huge Binocular Gold Eyes + Ear Tufts!
      for (let d = 0; d < 14; d++) {
        const ang = (d / 13) * Math.PI;
        col.add({
          name: `OwlFacialRadarDisc_${side < 0 ? 'L' : 'R'}_${d}`,
          group: 'windshield_matrix',
          isExteriorArmor: true,
          geoKind: d === 0 || d === 1 ? 'cybertronianEarFin' : 'armorPlateTapered',
          matKey: d < 2 ? 'hydraulicBrass' : 'ivoryWhiteClearcoat',
          baseScale: [0.48, 0.56, 0.42],
          truckPos: [side * (0.14 + Math.sin(ang) * 0.48), bodyY + 0.28 + Math.cos(ang) * 0.48, 1.56],
          truckRot: [0, side * -0.22, side * ang * 0.4],
          mechaPos: [side * (0.48 + (d / 13) * 0.45), 4.78, 0.48],
          mechaRot: [-0.1, side * -0.22, 0],
          window: [0.22, 0.84],
          hingeArc: [side * 0.18, 0.18, 0.14],
          beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.9, pivot: [0, bodyY + 0.25, 1.35] },
          limbBinding: 'torso',
        });
      }
      col.add({
        name: `OwlBinocularGoldEye_${side < 0 ? 'L' : 'R'}`,
        group: 'windshield_matrix',
        isExteriorArmor: false,
        geoKind: 'matrixTurbineRing',
        matKey: 'energonOrange',
        baseScale: [0.85, 0.85, 0.85],
        truckPos: [side * 0.26, bodyY + 0.32, 1.66],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [side * 0.46, 4.78, 0.55],
        mechaRot: [Math.PI * 0.5, 0, 0],
        window: [0.22, 0.84],
        hingeArc: [side * 0.16, 0.16, 0.14],
        beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.95, pivot: [0, bodyY + 0.25, 1.35] },
        limbBinding: 'torso',
      });
    }
  }

  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    return {
      name: `FlyerHeadChest_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: 'armorPlateWide',
      matKey: idx % 2 === 0 ? palette.primary : palette.secondary,
      baseScale: [0.54, 0.48, 0.56],
      truckPos: [side * (0.24 + (idx % 3) * 0.12), bodyY + (idx % 3) * 0.14, 0.85 + (idx % 5) * 0.16],
      truckRot: [0, 0, 0],
      mechaPos: [side * (0.22 + (idx % 5) * 0.15), 4.28 + (idx % 6) * 0.14, 0.12],
      mechaRot: [-0.08, side * -0.18, 0],
      window: [0.20, 0.84],
      hingeArc: [side * 0.18, 0.18, 0.14],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.5, pivot: [0, bodyY, 1.0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): Aerodynamic Ribcage & Breast Keel
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 209;
    return {
      name: `FlyerBreastKeel_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx % 2 === 0 ? 'armorPlateTapered' : 'solidInnerHull',
      matKey: idx % 3 === 0 ? palette.primary : idx % 3 === 1 ? palette.accent : 'darkGunmetal',
      baseScale: [0.56, 0.48, 0.56],
      truckPos: [side * (0.22 + (idx % 3) * 0.14), bodyY - 0.35 + (idx % 4) * 0.16, -0.75 + u * 1.75],
      truckRot: [-0.15, 0, 0],
      mechaPos: [side * (0.15 + (idx % 5) * 0.14), 2.98 + (idx % 8) * 0.15, -0.14 + (idx % 4) * 0.14],
      mechaRot: [0.06, side * -0.14, 0],
      window: [0.22, 0.80],
      hingeArc: [side * 0.18, 0.16, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, bodyY, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 8.2m Flapping Wings (`role: 'wing'`, 2-joint shoulder+wrist wave!)
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    if (idx < 150) {
      const spanIdx = idx % 30;
      const chordRow = Math.floor(idx / 30); // 0..4
      const uSpan = spanIdx / 29;
      const xW = side * (0.54 + uSpan * 3.58);
      const yW = bodyY + 0.15 + Math.sin(uSpan * Math.PI * 0.72) * 0.65 - chordRow * 0.08;
      const zW = 0.52 - uSpan * (variant === 'pteranodon' ? 0.85 : 0.45) - chordRow * 0.32;
      return {
        name: `FlameCabDoorWingFeather_${variant}_${i}`,
        isExteriorArmor: true,
        geoKind: chordRow === 0 ? 'chassisRailBeam' : 'armorWingFin',
        matKey: chordRow === 0 ? palette.accent : chordRow % 2 === 1 ? palette.primary : palette.secondary,
        baseScale: [0.66, 0.36, 0.86],
        truckPos: [xW, yW, zW],
        truckRot: [0.14 + chordRow * 0.06, side * -0.18, side * 0.14],
        mechaPos: [side * (0.58 + uSpan * 2.15), 4.18 + Math.sin(uSpan * Math.PI * 0.75) * 1.82 - chordRow * 0.24, -0.58],
        mechaRot: [0.20, side * -0.28, side * -0.44],
        window: [0.22, 0.88],
        hingeArc: [side * 0.30, 0.24, -0.18],
        beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: uSpan, pivot: [side * 0.52, bodyY + 0.15, 0.45] },
        limbBinding: 'torso',
      };
    }
    const armIdx = idx - 150;
    const isForearm = armIdx >= 45;
    return {
      name: `FlyerKnightArm_${i}`,
      isExteriorArmor: armIdx % 2 === 0,
      geoKind: !isForearm ? 'armorPlatePauldron' : 'armorPlateShin',
      matKey: armIdx % 2 === 0 ? palette.primary : 'darkGunmetal',
      baseScale: [0.56, 0.56, 0.56],
      truckPos: [side * 0.52, bodyY - 0.35, 0.35 - (armIdx % 4) * 0.18],
      truckRot: [0.45, 0, 0],
      mechaPos: !isForearm
        ? [side * (1.12 + (armIdx % 3) * 0.12), 4.52 + (armIdx % 4) * 0.10, 0.0]
        : [side * (1.34 + (armIdx % 3) * 0.10), 3.42 + (armIdx % 5) * 0.12, 0.18],
      mechaRot: [0, 0, side * 0.22],
      window: [0.26, 0.86],
      hingeArc: [side * 0.22, 0.18, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.4, pivot: [0, bodyY, 0.2] },
      limbBinding: isForearm ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360) & GROUP 5 (`chassis_legs_wings`, 580): Raptorial Aerial Talons & Tail Fan
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    return {
      name: `FlyerRaptorTalon_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx % 2 === 0 ? 'clawToeSegment' : 'pointedKneeSpire',
      matKey: palette.accent,
      baseScale: [0.56, 0.56, 0.68],
      truckPos: [side * 0.54, bodyY - 0.88 + (idx % 3) * 0.14, -0.35 + (idx % 3) * 0.14],
      truckRot: [0.65, 0, 0],
      mechaPos: [side * 0.72 + ((idx % 3) - 1) * 0.14, 0.20, 0.28],
      mechaRot: [Math.PI * 0.44, 0, 0],
      window: [0.20, 0.78],
      hingeArc: [side * 0.20, 0.16, 0.12],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.7, pivot: [0, bodyY, -0.35] },
      limbBinding: side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    if (idx < 70) {
      const u = idx / 69;
      return {
        name: `FlyerTailFan_${i}`,
        isExteriorArmor: true,
        geoKind: 'armorWingFin',
        matKey: palette.primary,
        baseScale: [0.58, 0.36, 0.72],
        truckPos: [side * (0.18 + u * (variant === 'owl' ? 0.62 : 0.22)), bodyY - 0.15 - u * 0.22, -0.78 - u * 1.15],
        truckRot: [0.12, side * 0.22, 0],
        mechaPos: [side * (0.48 + u * 0.55), 2.85 - u * 1.25, -0.44],
        mechaRot: [0.22, side * -0.25, side * -0.28],
        window: [0.20, 0.84],
        hingeArc: [side * 0.22, 0.18, -0.18],
        beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, bodyY - 0.15, -0.78] },
        limbBinding: 'torso',
      };
    }
    const legIdx = idx - 70;
    const isShin = legIdx >= 105;
    return {
      name: isShin ? `ShinGreaveGuard_Flyer_${i}` : `FlyerThigh_${i}`,
      isExteriorArmor: legIdx % 2 === 0,
      geoKind: isShin ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: legIdx % 2 === 0 ? palette.primary : 'darkGunmetal',
      baseScale: [0.60, 0.62, 0.60],
      truckPos: [side * 0.46, bodyY - 0.55 + (legIdx % 3) * 0.14, -0.45 + (legIdx % 5) * 0.14],
      truckRot: [0.35, 0, 0],
      mechaPos: isShin
        ? [side * 0.68, 0.42 + ((legIdx - 105) / 115) * 1.48, 0.0]
        : [side * 0.58, 1.96 + (legIdx / 105) * 1.08, 0.02],
      mechaRot: [0, 0, 0],
      window: [0.18, 0.80],
      hingeArc: [side * 0.20, 0.16, -0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.6, pivot: [0, bodyY, -0.3] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  appendCharacterHeadAndWeapons280(col, {
    headY: 5.52,
    altHidePos: [0, bodyY - 0.1, 0.3],
    helmMat: palette.primary,
    accentMat: palette.accent,
    opticMat: palette.optic,
    bladeMat: palette.blade,
    hornStyle: palette.hornStyle,
    shoulderX: 1.14,
    armY: 4.52,
  });

  return col.finalize();
}

function buildCrane2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'crane_wade';
  const hipY = 1.92;
  const hipX = 0.44;

  // GROUP 1 (`windshield_matrix`, 360): Red-Crowned Head (`caliperRed`), Spear Beak & Graceful S-Curved Neck!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 179; // 0 (base of neck y=2.1) -> 1 (spear beak tip z=2.25)
    const isBeak = u > 0.86;
    const isRedCrown = u > 0.76 && u <= 0.86;
    const isBlackThroat = u > 0.32 && u <= 0.68;
    const yNeck = isBeak ? 3.42 : 2.08 + u * 1.48;
    const zNeck = isBeak ? 1.38 + ((u - 0.86) / 0.14) * 0.88 : 0.65 + Math.sin(u * Math.PI * 1.4) * 0.32 + u * 0.58;

    return {
      name: isRedCrown ? `CraneCrimsonCrown_${i}` : `CraneGracefulSNeck_${i}`,
      isExteriorArmor: true,
      geoKind: isBeak ? 'pointedKneeSpire' : 'armorPlateTapered',
      matKey: isRedCrown ? 'caliperRed' : isBeak ? 'hydraulicBrass' : isBlackThroat ? 'carbonStealth' : 'ivoryWhiteClearcoat',
      baseScale: isBeak ? [0.32, 0.78, 0.32] : [0.38, 0.46, 0.42],
      truckPos: [side * (isBeak ? 0.04 : 0.14), yNeck, zNeck],
      truckRot: [isBeak ? 1.52 : -0.22, 0, 0],
      mechaPos: [side * (0.22 + (idx % 5) * 0.14), 4.32 + (idx % 6) * 0.14, 0.14],
      mechaRot: [-0.08, side * -0.18, 0],
      window: [0.20, 0.84],
      hingeArc: [side * 0.18, 0.18, 0.14],
      beastAnim: { gait, role: u > 0.75 ? 'head' : 'neck', side, limbIndex: 0, segU: u, pivot: [0, 2.08, 0.65] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): Porcelain-White Teardrop Crane Body + Black Bustle Tail Plumes!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 209;
    const isBlackBustle = u < 0.26;
    return {
      name: `CranePlumageBody_${i}`,
      isExteriorArmor: true,
      geoKind: isBlackBustle ? 'armorWingFin' : 'armorPlateWide',
      matKey: isBlackBustle ? 'carbonStealth' : 'ivoryWhiteClearcoat',
      baseScale: [0.54, 0.48, 0.58],
      truckPos: [side * (0.22 + Math.sin(u * Math.PI) * 0.28), hipY - 0.05 + Math.sin(u * Math.PI) * 0.38, -1.08 + u * 1.88],
      truckRot: [-0.18, 0, 0],
      mechaPos: [side * (0.15 + (idx % 5) * 0.14), 2.98 + (idx % 8) * 0.15, -0.14 + (idx % 4) * 0.14],
      mechaRot: [0.06, side * -0.14, 0],
      window: [0.22, 0.80],
      hingeArc: [side * 0.18, 0.16, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, hipY, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): Folded White & Black-Tipped Crane Wings <-> Graceful Sword-Immortal Wings & Arms!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = (idx % 40) / 39;
    const isWing = idx < 130;
    return {
      name: isWing ? `FlameCabDoorWingFeather_Crane_${i}` : `CraneImmortalArm_${i}`,
      isExteriorArmor: true,
      geoKind: 'armorWingFin',
      matKey: u > 0.72 ? 'carbonStealth' : 'ivoryWhiteClearcoat',
      baseScale: [0.58, 0.42, 0.76],
      truckPos: [side * (0.48 + u * 0.36), hipY + 0.24 - u * 0.32, 0.55 - u * 1.48],
      truckRot: [0.18, side * -0.18, side * 0.22],
      mechaPos: isWing
        ? [side * (0.58 + u * 1.98), 4.25 + Math.sin(u * Math.PI * 0.75) * 1.65, -0.56]
        : [side * (1.12 + (idx % 3) * 0.10), 3.65 + (idx % 6) * 0.16, 0.12],
      mechaRot: [0.18, side * -0.25, side * -0.35],
      window: [0.22, 0.88],
      hingeArc: [side * 0.28, 0.22, -0.16],
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: u, pivot: [side * 0.46, hipY + 0.24, 0.55] },
      limbBinding: isWing ? 'torso' : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360) & GROUP 5 (`chassis_legs_wings`, 580): Slender 1.92m Aristocratic Stilt Legs!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const toe = (idx % 3) - 1;
    return {
      name: `CraneSlenderTalon_${i}`,
      isExteriorArmor: true,
      geoKind: 'clawToeSegment',
      matKey: 'darkGunmetal',
      baseScale: [0.42, 0.36, 0.78],
      truckPos: [side * hipX + toe * 0.12, 0.12, -0.05 + (idx % 3) * 0.14],
      truckRot: [Math.PI * 0.46, toe * 0.22, 0],
      mechaPos: [side * 0.66 + toe * 0.14, 0.18, 0.28],
      mechaRot: [Math.PI * 0.46, toe * 0.18, 0],
      window: [0.18, 0.76],
      hingeArc: [side * 0.18, 0.14, 0.12],
      beastAnim: { gait, role: 'leg', side, limbIndex: 0, segU: 0.98, pivot: [side * hipX, hipY, -0.08] },
      limbBinding: side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const segU = idx / 289;
    const isShin = idx >= 135;
    const isUpperPlumage = segU < 0.38; // Feathered thigh plumage in Crane mode -> Armored white-crimson greaves in Mecha mode!
    return {
      name: isShin ? `ShinGreaveGuard_Crane_${i}` : `CraneStiltLeg_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isUpperPlumage ? (isShin ? 'armorPlateShin' : 'armorPlatePauldron') : 'hydraulicOuterBarrel',
      matKey: isUpperPlumage
        ? idx % 4 === 0
          ? 'caliperRed'
          : 'ivoryWhiteClearcoat'
        : idx % 3 === 0
          ? 'hydraulicBrass'
          : 'brushedTitanium',
      baseScale: isUpperPlumage ? [0.54, 0.56, 0.54] : [0.42, 0.62, 0.42],
      truckPos: isUpperPlumage
        ? [side * hipX, hipY - segU * 1.25, -0.08 + ((idx % 3) - 1) * 0.08]
        : [side * hipX, Math.max(0.16, hipY * (1 - segU) + 0.16 * segU), -0.08],
      truckRot: [0, 0, 0],
      mechaPos: isShin
        ? [
            side * (0.68 + ((idx % 3) - 1) * 0.11),
            0.38 + ((idx - 135) / 155) * 1.54,
            ((idx % 3) - 1) * 0.11,
          ]
        : [
            side * (0.60 + ((idx % 3) - 1) * 0.11),
            2.0 + (idx / 135) * 1.10,
            0.03 + ((idx % 3) - 1) * 0.11,
          ],
      mechaRot: [0, 0, 0],
      window: [0.16, 0.78],
      hingeArc: [side * 0.18, 0.16, -0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: 0, segU, pivot: [side * hipX, hipY, -0.08] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  appendCharacterHeadAndWeapons280(col, {
    headY: 5.58,
    altHidePos: [0, hipY, 0.1],
    helmMat: 'ivoryWhiteClearcoat',
    accentMat: 'caliperRed',
    opticMat: 'opticCyan',
    bladeMat: 'opticCyan',
    hornStyle: 'hornet',
    shoulderX: 1.10,
    armY: 4.54,
  });

  return col.finalize();
}

function buildWhale2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'cetacean_swim';
  const hullY = 1.68;

  // GROUP 1 (`windshield_matrix`, 360): Cavernous Oceanic-Cobalt Whale Rostrum & Silver Ventral Baleen Pleats!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 179;
    const isLowerPleat = idx % 2 === 1;
    const profileW = Math.sin(Math.pow(1 - u * 0.75, 0.8) * Math.PI * 0.5) * 1.18;
    return {
      name: isLowerPleat ? `WhaleVentralBaleenPleat_${i}` : `WhaleCraniumRostrum_${i}`,
      isExteriorArmor: true,
      geoKind: isLowerPleat ? 'chromeLouverBar' : 'armorPlateWide',
      matKey: i < 2 ? 'opticCyan' : isLowerPleat ? 'ivoryWhiteClearcoat' : 'oceanicCobalt',
      baseScale: [0.68, 0.54, 0.72],
      truckPos: [side * profileW * 0.85, hullY + (isLowerPleat ? -0.46 : 0.36) * (1 - u * 0.4), 0.75 + u * 2.15],
      truckRot: [isLowerPleat ? 0.14 : -0.12, side * 0.18, 0],
      mechaPos: [side * (0.24 + (idx % 5) * 0.16), 4.32 + (idx % 6) * 0.14, 0.16],
      mechaRot: [-0.08, side * -0.18, 0],
      window: [0.20, 0.84],
      hingeArc: [side * 0.20, 0.18, 0.16],
      beastAnim: { gait, role: isLowerPleat ? 'jaw' : 'head', side, limbIndex: 0, segU: u, pivot: [0, hullY, 0.85] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): Colossal Hydrodynamic Torso & Swept Dorsal Fin!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 209;
    const isDorsalFin = idx < 18;
    return {
      name: isDorsalFin ? `WhaleDorsalFin_${i}` : `WhaleAbyssalHull_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isDorsalFin ? 'armorWingFin' : 'armorPlatePauldron',
      matKey: isDorsalFin ? 'opticCyan' : idx % 3 === 0 ? 'oceanicCobalt' : idx % 3 === 1 ? 'silverClearcoat' : 'darkGunmetal',
      baseScale: isDorsalFin ? [0.46, 0.92, 0.84] : [0.74, 0.64, 0.74],
      truckPos: isDorsalFin
        ? [side * 0.06, hullY + 0.78 + (idx / 17) * 0.48, -0.78 - (idx / 17) * 0.35]
        : [side * (0.35 + Math.sin(u * Math.PI) * 0.78), hullY - 0.38 + (idx % 4) * 0.24, -1.15 + u * 2.05],
      truckRot: [isDorsalFin ? -0.45 : 0, 0, 0],
      mechaPos: [side * (0.16 + (idx % 5) * 0.15), 2.98 + (idx % 8) * 0.15, -0.16 + (idx % 4) * 0.15],
      mechaRot: [0.06, side * -0.14, 0],
      window: [0.22, 0.80],
      hingeArc: [side * 0.18, 0.16, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, hullY, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 2.9m Sweeping Humpback Pectoral Flippers (`role: 'flipper'`)!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = (idx % 40) / 39;
    const isForearm = idx >= 115;
    return {
      name: !isForearm ? `FrontFenderPauldron_Whale_${i}` : `ForearmCowlPanel_Whale_${i}`,
      isExteriorArmor: true,
      geoKind: 'armorWingFin',
      matKey: u > 0.75 ? 'ivoryWhiteClearcoat' : 'oceanicCobalt',
      baseScale: [0.74, 0.38, 0.82],
      truckPos: [side * (0.88 + u * 2.15), hullY - 0.28 - u * 0.38, 0.55 - u * 0.85],
      truckRot: [0.16, side * -0.32, side * -0.18],
      mechaPos: !isForearm
        ? [side * (1.22 + (idx % 4) * 0.13), 4.62 + (idx % 5) * 0.12, -0.08]
        : [side * (1.44 + (idx % 3) * 0.11), 3.45 + (idx % 6) * 0.13, 0.18],
      mechaRot: [isForearm ? -0.35 : 0, 0, side * 0.24],
      window: [0.26, 0.86],
      hingeArc: [side * 0.28, 0.20, 0.14],
      beastAnim: { gait, role: 'flipper', side, limbIndex: 0, segU: u, pivot: [side * 0.86, hullY - 0.26, 0.55] },
      limbBinding: isForearm ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360) & GROUP 5 (`chassis_legs_wings`, 580): Muscular Peduncle & 3.2m Wide Horizontal Tail Flukes (`role: 'fluke'`)!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 179; // Wide Horizontal Tail Flukes at z = -2.85..-3.55m!
    return {
      name: `FlameCabDoorWingFeather_WhaleFluke_${i}`,
      isExteriorArmor: true,
      geoKind: 'armorWingFin',
      matKey: u > 0.72 ? 'opticCyan' : 'oceanicCobalt',
      baseScale: [0.76, 0.36, 0.82],
      truckPos: [side * (0.18 + u * 1.52), hullY - 0.08, -2.68 - u * 0.85],
      truckRot: [0, side * -0.38, 0],
      mechaPos: [side * (0.62 + u * 1.58), 4.48 + u * 0.85, -0.58],
      mechaRot: [0.20, side * -0.28, side * -0.45],
      window: [0.22, 0.86],
      hingeArc: [side * 0.28, 0.22, -0.18],
      beastAnim: { gait, role: 'fluke', side, limbIndex: 0, segU: 0.72 + u * 0.28, pivot: [0, hullY, -1.15] },
      limbBinding: 'torso',
    };
  });

  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 289; // Peduncle from z = -1.15 -> -2.75m
    const taper = 1.0 - u * 0.65;
    const isShin = idx >= 140;
    return {
      name: isShin ? `ShinGreaveGuard_Whale_${i}` : `WhalePeduncle_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isShin ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: idx % 3 === 0 ? 'oceanicCobalt' : idx % 3 === 1 ? 'silverClearcoat' : 'darkGunmetal',
      baseScale: [0.68 * taper + 0.22, 0.64 * taper + 0.22, 0.68],
      truckPos: [side * (0.68 * taper), hullY - 0.12 + ((idx % 3) - 1) * 0.14 * taper, -1.15 - u * 1.62],
      truckRot: [0, 0, 0],
      mechaPos: isShin
        ? [side * 0.76, 0.38 + ((idx - 140) / 150) * 1.56, 0.02]
        : [side * 0.68, 2.02 + (idx / 140) * 1.12, 0.04],
      mechaRot: [0, 0, 0],
      window: [0.16, 0.80],
      hingeArc: [side * 0.22, 0.16, -0.14],
      beastAnim: { gait, role: 'fluke', side, limbIndex: 0, segU: u * 0.72, pivot: [0, hullY, -1.15] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  appendCharacterHeadAndWeapons280(col, {
    headY: 5.64,
    altHidePos: [0, hullY, 0.25],
    helmMat: 'oceanicCobalt',
    accentMat: 'silverClearcoat',
    opticMat: 'opticCyan',
    bladeMat: 'opticCyan',
    hornStyle: 'dragon_horns',
    shoulderX: 1.24,
    armY: 4.6,
  });

  return col.finalize();
}

// ============================================================================
// ARCHETYPE 9: AEROBOT COMBINER SUPERION (`superion` — Variable-Sweep Supersonic Jet <-> 1.5m Levitating Arms-Crossed Aerial Commander)
// ============================================================================
export function buildSuperion2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const cruiseAltY = 1.68;

  // GROUP 1 (`windshield_matrix`, 360): `机首折胸·座舱`
  // Needle supersonic radome cone + golden/amber fighter bubble canopy + forward canards -> Aerobot Commander V-taper chest & Matrix core!
  for (const side of [-1, 1] as const) {
    // Multi-pane golden-amber & smoked fighter canopy (`z = +0.95..+2.05m`) -> Sculpted golden chest pectoral windows!
    for (let p = 0; p < 6; p++) {
      const u = p / 5;
      col.add({
        name: `SuperionFighterCanopy_${side < 0 ? 'L' : 'R'}_${p}`,
        group: 'windshield_matrix',
        isExteriorArmor: false,
        geoKind: 'windshieldPane',
        matKey: p < 4 ? 'amberSolarTranslucent' : 'smokedGlass',
        baseScale: [0.58 - u * 0.14, 0.54, 0.72],
        truckPos: [side * (0.14 - u * 0.04), cruiseAltY + 0.30 - u * 0.08, 1.02 + u * 0.96],
        truckRot: [-1.08 + u * 0.14, side * 0.08, 0],
        mechaPos: [side * (0.28 + (p % 3) * 0.14), 4.52 + Math.floor(p / 3) * 0.20, 0.44 - (p % 2) * 0.04],
        mechaRot: [-0.14, side * -0.22, side * 0.14],
        window: [0.42, 0.86],
        hingeArc: [side * 0.18, 0.24, 0.18],
        limbBinding: 'torso',
      });
    }

    // Forward supersonic delta canards (10 per side) -> Upper pectoral collar crests!
    for (let c = 0; c < 10; c++) {
      const u = c / 9;
      col.add({
        name: `SuperionForwardCanard_${side < 0 ? 'L' : 'R'}_${c}`,
        group: 'windshield_matrix',
        isExteriorArmor: true,
        geoKind: 'armorWingFin',
        matKey: c >= 7 ? 'crimsonClearcoat' : c === 4 ? 'hydraulicBrass' : 'ivoryWhiteClearcoat',
        baseScale: [0.54, 0.26, 0.62],
        truckPos: [side * (0.36 + u * 0.88), cruiseAltY + 0.04, 1.82 - u * 0.48],
        truckRot: [0, side * -0.48, 0],
        mechaPos: [side * (0.42 + u * 0.52), 4.92 + u * 0.22, 0.34 - u * 0.08],
        mechaRot: [0.10, side * -0.24, side * 0.32],
        window: [0.40, 0.86],
        hingeArc: [side * 0.22, 0.20, 0.14],
        limbBinding: 'torso',
      });
    }
  }

  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..163
    const u = idx / 163; // Needle supersonic radome cone (`z = +1.18m` to `+3.48m`)!
    const isMatrixCore = idx < 12;
    const isPitotNeedle = u > 0.88;
    const coneRadius = Math.max(0.04, Math.pow(1 - u, 0.82) * 0.44);
    const ringAng = ((idx % 8) / 8) * Math.PI;
    const tx = side * Math.sin(ringAng) * coneRadius;
    const ty = cruiseAltY + Math.cos(ringAng) * coneRadius * 0.78;
    const tz = 1.18 + u * 2.30;

    // Folds backward cleanly into sculpted crimson/ivory V-taper Aerobot sternum & dorsal thoracic frame (`y = 4.18..5.16m`)
    const row = idx % 8;
    const colIdx = Math.floor(idx / 8) % 5;
    const isBackSternum = idx >= 112;
    return {
      name: isMatrixCore ? `SuperionMatrixCore_${i}` : `SuperionSupersonicRadome_${i}`,
      isExteriorArmor: !isMatrixCore,
      geoKind: isMatrixCore
        ? idx < 2
          ? 'matrixCoreCrystal'
          : 'matrixTurbineRing'
        : isPitotNeedle
          ? 'pointedKneeSpire'
          : idx % 3 === 0
            ? 'armorPlateTapered'
            : 'armorPlateWide',
      matKey: isMatrixCore
        ? idx < 4
          ? 'matrixCoreCyan'
          : 'hydraulicBrass'
        : isPitotNeedle
          ? 'hydraulicBrass'
          : idx % 4 === 0
            ? 'crimsonClearcoat'
            : idx % 7 === 0
              ? 'darkGunmetal'
              : 'ivoryWhiteClearcoat',
      baseScale: isMatrixCore
        ? [0.56, 0.56, 0.52]
        : [0.46 * (1 - u * 0.35) + 0.22, 0.36, 0.58],
      truckPos: [tx, ty, tz],
      truckRot: isPitotNeedle ? [Math.PI * 0.5, 0, 0] : [-Math.PI * 0.5 + ringAng * 0.55, side * 0.14, 0],
      mechaPos: isMatrixCore
        ? [side * 0.08 * (idx % 2), 4.62, 0.28 + (idx % 3) * 0.05]
        : isBackSternum
          ? [side * (0.18 + colIdx * 0.14), 4.24 + row * 0.12, -0.26 - (idx % 2) * 0.08]
          : [side * (0.14 + colIdx * 0.16), 4.20 + row * 0.12, 0.34 - colIdx * 0.04],
      mechaRot: isBackSternum ? [0.08, Math.PI + side * 0.18, 0] : [-0.08, side * 0.20, side * -0.08],
      window: [0.42, 0.88],
      hingeArc: [side * 0.18, 0.24, -0.18],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 4 ? 'matrix_ring_inner' : undefined,
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `进气道立肩·导弹出舱`
  // Twin rectangular supersonic intakes stand vertically on BOTH shoulders (`x = ±1.06m, y = 4.98..5.78m`) exposing multi-cell red-warhead missiles + tapered waist/pelvis!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209;
    const isShoulderMissilePod = idx < 112; // 224 parts -> Towering Twin Shoulder Intake Missile Pods!

    if (isShoulderMissilePod) {
      const isRedWarhead = idx < 24; // 12 red-tipped air-to-air warheads per shoulder (3x4 array)!
      const cellIdx = idx % 12;
      const cellCol = (cellIdx % 3) - 1; // -1, 0, +1
      const cellRow = Math.floor(cellIdx / 3); // 0..3
      const podDepthU = Math.floor(idx / 12) / 9;

      return {
        name: isRedWarhead ? `SuperionShoulderMissileWarhead_${i}` : `SuperionShoulderIntakePod_${i}`,
        isExteriorArmor: true,
        geoKind: isRedWarhead
          ? 'pointedKneeSpire'
          : idx % 3 === 0
            ? 'chromeLouverBar'
            : idx % 2 === 0
              ? 'armorPlatePauldron'
              : 'corrugatedRadiatorCore',
        matKey: isRedWarhead
          ? 'caliperRed'
          : idx % 4 === 0
            ? 'crimsonClearcoat'
            : idx % 3 === 0
              ? 'brushedTitanium'
              : 'ivoryWhiteClearcoat',
        baseScale: isRedWarhead ? [0.28, 0.38, 0.28] : [0.50, 0.44, 0.56],
        truckPos: [
          side * (0.64 + cellCol * 0.09),
          cruiseAltY - 0.14 + (cellRow - 1.5) * 0.08,
          0.35 + (1 - podDepthU) * 1.12 + (isRedWarhead ? 0.12 : 0),
        ],
        truckRot: [isRedWarhead ? Math.PI * 0.5 : 0, 0, 0],
        mechaPos: [
          side * (1.06 + cellCol * 0.12),
          5.06 + cellRow * 0.16 - (isRedWarhead && cellRow === 3 ? 0.075 : 0),
          0.14 - podDepthU * 0.42 + (isRedWarhead ? 0.14 : 0),
        ],
        mechaRot: isRedWarhead ? [Math.PI * 0.46, side * 0.08, 0] : [-0.08, side * 0.16, 0],
        window: [0.38, 0.86],
        hingeArc: [side * 0.24, 0.26, 0.16],
        limbBinding: 'torso',
      };
    }

    // Remaining 196 parts: Sculpted crimson-silver Wasp-Waist Abdomen & Hip Pelvis Collar (`y = 3.46..4.26m`)!
    const abIdx = idx - 112; // 0..97
    const abU = abIdx / 97;
    if (abIdx >= 80 && abIdx < 85) {
      const k = abIdx - 80;
      // Twin full-length aft booms carry stabilizers/nozzles, cross braces hold
      // the under-wing escort pods and local gear bays to the central structure.
      const boom = k === 0;
      const crossbar = k === 1 || k === 2;
      const keel = k === 4;
      return {
        name: `SuperionAbdomenSpine_${boom ? 'AftBoom' : crossbar ? 'PodPylon' : keel ? 'TailKeelMount' : 'GearBay'}_${i}`,
        isExteriorArmor: true,
        geoKind: 'solidInnerHull',
        matKey: boom ? 'ivoryWhiteClearcoat' : k === 1 ? 'crimsonClearcoat' : 'brushedTitanium',
        baseScale: boom ? [0.74, 0.80, 4.76] : crossbar ? [1.96, 0.54, 1.04] : keel ? [.54,.69,1.65] : [0.64, 0.68, 1.34],
        // Repurpose one existing bay panel per side as an inspectable, fixed
        // root bracket matching the real boom and tail; no new floating auxiliaries.
        truckPos: [side * (boom ? 0.48 : crossbar ? 1.01 : keel ? .49 : .48), cruiseAltY + (keel ? .11 : boom ? -.03 : crossbar ? -.24 : -.27),
          boom ? -1.35 : keel ? -1.63 : k === 1 ? -0.10 : -0.62],
        truckRot: [0, 0, 0],
        mechaPos: [side * (crossbar ? 0.53 : 0.41), 3.78 + (k % 3) * 0.15, -0.12 - 0.12 * (k === 0 ? 1 : 0)],
        mechaRot: boom ? [Math.PI * 0.5, 0, 0] : [0, 0, 0],
        window: [0.34, 0.82],
        hingeArc: [side * 0.14, 0.18, 0.12],
        limbBinding: 'torso',
      };
    }
    const isHipJoint = abIdx < 16;
    const waistW = 0.16 + Math.abs(abU - 0.45) * 0.28;
    return {
      name: isHipJoint ? `SuperionSealedHipSocket_${i}` : `SuperionAbdomenSpine_${i}`,
      isExteriorArmor: !isHipJoint && abIdx % 2 === 0,
      geoKind: isHipJoint ? 'planetaryGear' : abIdx % 3 === 0 ? 'chromeLouverBar' : 'armorPlateTapered',
      matKey: isHipJoint
        ? 'darkGunmetal'
        : abIdx % 3 === 0
          ? 'crimsonClearcoat'
          : abIdx % 4 === 0
            ? 'hydraulicBrass'
            : 'silverClearcoat',
      baseScale: isHipJoint ? [0.68, 0.68, 0.68] : [0.48, 0.40, 0.48],
      truckPos: [side * (0.26 + (abIdx % 3) * 0.14), cruiseAltY - 0.08 + ((abIdx % 3) - 1) * 0.12, -1.35 + u * 2.45],
      truckRot: [-Math.PI * 0.5, 0, 0],
      mechaPos: isHipJoint
        ? [side * 0.48, 3.56 + (abIdx % 2) * 0.08, ((abIdx % 3) - 1) * 0.08]
        : [side * (waistW + (abIdx % 3) * 0.08), 3.52 + abU * 0.74, 0.22 - (abIdx % 3) * 0.16],
      mechaRot: isHipJoint ? [0, Math.PI * 0.5, 0] : [0.06, side * 0.18, 0],
      window: [0.34, 0.82],
      hingeArc: [side * 0.14, 0.18, 0.12],
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `主翼逆展·飞翼`
  // Variable-sweep delta main wings (`SuperionSweepWing_*`, pivoting at `[±0.68, y, 0.45]` in jet mode -> Inverted-V Royal Wing Halo behind back!)
  // + Sealed Shoulder Ball-Sockets & Commander Arms Crossed Powerfully Over Chest (`arm_l`/`forearm_l` & `arm_r`/`forearm_r`)!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239

    if (idx < 140) {
      // 280 parts: Variable-Sweep Supersonic Delta Wings (`SuperionSweepWing_*`)!
      const spanIdx = idx % 28;
      const chordRow = Math.floor(idx / 28); // 0..4
      const uSpan = spanIdx / 27;
      const xWing = side * (0.68 + uSpan * 2.96);
      const zLead = 0.56 - uSpan * 1.88;
      const zChord = zLead - chordRow * (0.40 * (1 - uSpan * 0.58));

      // Inverted-V Majestic Aerobot Wing Mantle behind shoulders (`x = ±0.58..±3.15m`, sweeping high then angled sharply)!
      const archY = uSpan < 0.55 ? 4.72 + (uSpan / 0.55) * 1.48 : 6.20 - ((uSpan - 0.55) / 0.45) * 1.95;
      return {
        name: `SuperionSweepWing_${i}`,
        isExteriorArmor: true,
        geoKind: uSpan > 0.90 ? 'pointedKneeSpire' : chordRow === 0 ? 'armorPlateTapered' : 'armorWingFin',
        matKey:
          uSpan > 0.90
            ? 'opticCyan'
            : chordRow === 0
              ? 'crimsonClearcoat'
              : chordRow === 4
                ? 'hydraulicBrass'
                : 'ivoryWhiteClearcoat',
        baseScale: [0.68, 0.28, 0.80],
        truckPos: [xWing, cruiseAltY + 0.04 - uSpan * 0.06, zChord],
        truckRot: [chordRow === 0 ? -Math.PI * 0.5 : 0, side * -0.48, side * -0.03],
        mechaPos: [
          side * (0.58 + uSpan * 2.48),
          archY - chordRow * 0.16,
          -0.46 - chordRow * 0.06 - uSpan * 0.24,
        ],
        mechaRot: [0.16, side * -0.24, side * (uSpan < 0.55 ? -0.52 : 0.44)],
        window: [0.40, 0.90],
        hingeArc: [side * 0.32, 0.26, -0.22],
        limbBinding: 'torso',
      };
    }

    // 200 parts: Sealed Shoulder Drums + Escort-Jet Arms CROSSED OVER CHEST (`抱胸浮空统领姿`)!
    const armIdx = idx - 140; // 0..99
    const uArm = armIdx / 99;
    const isShoulderSocket = armIdx < 14;
    const isForearm = armIdx >= 48;

    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    if (isShoulderSocket) {
      // Sealed titanium shoulder socket bridging torso (`±0.72`) to upper arm (`±0.98`)!
      mx = side * (0.78 + (armIdx % 3) * 0.09);
      my = 4.78 + ((armIdx % 3) - 1) * 0.07;
      mz = 0.08 + ((armIdx % 2) - 0.5) * 0.08;
      mRot = [0, Math.PI * 0.5, 0];
    } else if (!isForearm) {
      // Upper arm angles downward & forward from shoulder (`[±0.96, 4.76, 0.08]`) to forward elbow (`[±0.82, 4.18, 0.58]`)!
      const t = (armIdx - 14) / 33;
      mx = side * (0.96 - t * 0.14) + ((armIdx % 3) - 1) * 0.06;
      my = 4.76 - t * 0.58;
      mz = 0.08 + t * 0.50;
      mRot = [-0.72, side * 0.22, side * 0.18];
    } else {
      // Forearms CROSS horizontally across chest! Right forearm (`+1`) crosses upper-front (`z = 0.72, y = 4.30`), Left (`-1`) tucks just beneath (`z = 0.60, y = 4.14`)!
      const t = (armIdx - 48) / 51;
      mx = side * (0.82 - t * 1.24); // crosses past centerline `x = 0` to `∓0.42`!
      my = (side > 0 ? 4.18 + t * 0.14 : 4.16 - t * 0.04) + ((armIdx % 2) - 0.5) * 0.06;
      mz = side > 0 ? 0.58 + Math.sin(t * Math.PI) * 0.18 : 0.54 + Math.sin(t * Math.PI) * 0.10;
      mRot = [0.12, side * -1.18, side * 1.42];
    }

    return {
      name: isShoulderSocket
        ? `SuperionShoulderBallSocket_${i}`
        : !isForearm
          ? `SuperionEscortJetUpperArm_${i}`
          : `SuperionCrossedForearm_${i}`,
      isExteriorArmor: !isShoulderSocket && armIdx % 2 === 0,
      geoKind: isShoulderSocket
        ? 'planetaryGear'
        : !isForearm
          ? 'armorPlatePauldron'
          : armIdx > 88
            ? 'clawToeSegment'
            : 'armorPlateShin',
      matKey: isShoulderSocket
        ? 'darkGunmetal'
        : armIdx % 4 === 0
          ? 'crimsonClearcoat'
          : armIdx % 3 === 0
            ? 'royalBlueClearcoat'
            : 'ivoryWhiteClearcoat',
      baseScale: isShoulderSocket ? [0.64, 0.64, 0.64] : [0.48, 0.46, 0.52],
      truckPos: [side * 1.56 + ((armIdx % 3) - 1) * 0.08, cruiseAltY - 0.28, -0.82 + uArm * 1.88],
      truckRot: [-Math.PI * 0.5, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.38, 0.88],
      hingeArc: [side * 0.24, 0.22, 0.18],
      limbBinding: isForearm ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `垂尾化刃·双剑`
  // Twin canted vertical tail stabilizers + retracted landing gear hubs -> Dorsal sub-wings & twin forearm supersonic aero-blades!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const isLandingHub = idx < 24;
    const isForearmBlade = idx >= 24 && idx < 112;

    if (isLandingHub) {
      return {
        name: `SuperionRetractedGearHub_${i}`,
        isExteriorArmor: false,
        geoKind: idx % 2 === 0 ? 'wheelRimHub' : 'ventilatedBrakeRotor',
        matKey: idx % 2 === 0 ? 'darkGunmetal' : 'brushedTitanium',
        baseScale: [0.46, 0.46, 0.46],
        truckPos: [side * 0.48, cruiseAltY - 0.44, -0.65 + (idx % 4) * 0.56],
        truckRot: [0, 0, 0],
        mechaPos: [side * 0.46, 3.66 + (idx % 3) * 0.08, -0.26],
        mechaRot: [0, Math.PI * 0.5, 0],
        window: [0.18, 0.72],
        hingeArc: [side * 0.16, 0.18, -0.14],
        spinRole: idx % 4 === 0 ? 'wheel' : undefined,
        limbBinding: 'torso',
      };
    }

    if (isForearmBlade) {
      // Twin Supersonic Tail-Fin Forearm Swords (`双腕超音速空战剑刃`) flaring outward past crossed elbows!
      const bIdx = idx - 24; // 0..87
      const uBlade = bIdx / 87;
      const isPrimaryBlade = i === 120 || i === 121;
      // The fixed tail keel has a scarf joint into the true aft boom. The opening
      // sweep panel can no longer be its only visible mount.
      const seat = Math.pow(Math.max(0,1-bIdx / 21), 1.7);
      return {
        name: `SuperionAeroTailBlade_${i}`,
        isExteriorArmor: true,
        geoKind: isPrimaryBlade ? 'energonBlade' : uBlade > 0.78 ? 'pointedKneeSpire' : 'armorWingFin',
        matKey: uBlade > 0.55 || isPrimaryBlade ? 'opticCyan' : bIdx % 3 === 0 ? 'crimsonClearcoat' : 'ivoryWhiteClearcoat',
        baseScale: isPrimaryBlade ? [0.52, 0.78, 0.52] : [0.38, 0.56, 0.64],
        truckPos: [side * (0.56 + uBlade * 0.36 - 0.095 * seat), cruiseAltY + 0.22 + uBlade * 1.04 - .24 * seat, -1.42 - uBlade * 0.84 + .02 * seat],
        truckRot: [-0.30, 0, side * -0.30],
        mechaPos: [
          side * (0.86 + uBlade * 1.08),
          4.16 - uBlade * 0.34,
          0.56 - uBlade * 0.22,
        ],
        mechaRot: [0.22, side * 0.32, side * -1.16],
        window: [0.32, 0.90],
        hingeArc: [side * 0.28, 0.24, 0.16],
        spinRole: isPrimaryBlade ? 'sword_blade' : undefined,
        limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
      };
    }

    // Dorsal Inverted-V Sub-Wings (`背部倒V副翼`)
    const wIdx = idx - 112; // 0..67
    const uSub = wIdx / 67;
    return {
      name: `SuperionDorsalSubWing_${i}`,
      isExteriorArmor: true,
      geoKind: 'armorWingFin',
      matKey: uSub > 0.75 ? 'crimsonClearcoat' : 'silverClearcoat',
      baseScale: [0.50, 0.34, 0.66],
      truckPos: [side * (1.85 + uSub * 0.75), cruiseAltY + 0.18 + uSub * 0.45, -1.52 - uSub * 0.52],
      truckRot: [-0.24, 0, side * -0.24],
      mechaPos: [side * (0.44 + uSub * 1.32), 4.02 - uSub * 0.92, -0.58 - uSub * 0.14],
      mechaRot: [0.20, side * -0.22, side * 0.58],
      // This panel leaves with the main wing, not before it. Both share one
      // hinge trajectory, retaining the dorsal mounting through the morph.
      window: [0.40, 0.90],
      hingeArc: [side * 0.32, 0.26, -0.22],
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `尾喷化靴·浮空`
  // Contracting vector afterburners (`SuperionVectorNozzle_*`) + escort fighter pods -> 1.5m+ Airborne Hovering Legs!
  // MANDATORY POSE: Strictly `y >= 1.52m` off ground! Left leg (`-1`) flexed raised knee (`knee [-0.56, 3.14, +0.58] -> boot [-0.48, 2.04, +0.16]`);
  // Right leg (`+1`) long & extended downward (`hip [+0.48, 3.56, 0.02] -> knee [+0.53, 2.62, +0.05] -> vector boot [+0.56, 1.56, -0.06]`)!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const isVectorNozzle = idx >= 210; // 160 parts: Contracting Vector Afterburner Thruster Boots (`SuperionVectorNozzle_*`)!
    const isKneeDrum = idx >= 92 && idx < 108;
    const isShin = idx >= 108;

    if (isVectorNozzle) {
      const nIdx = idx - 210; // 0..79
      const ringAng = ((nIdx % 16) / 16) * Math.PI * 2;
      const ringTier = Math.floor(nIdx / 16); // 0..4
      const rNoz = 0.24 - ringTier * 0.022;
      const bootCx = side < 0 ? -0.48 : 0.56;
      const bootCy = side < 0 ? 2.04 + ringTier * 0.07 : 1.56 + ringTier * 0.07; // Strictly >= 1.56m airborne!
      const bootCz = side < 0 ? 0.16 : -0.06;

      return {
        name: `SuperionVectorNozzle_${i}`,
        isExteriorArmor: true,
        geoKind: ringTier === 0 ? 'matrixTurbineRing' : nIdx % 2 === 0 ? 'smokestackMuzzleTip' : 'matrixTurbineRing',
        matKey: ringTier <= 1 ? 'opticCyan' : ringTier === 2 ? 'energonOrange' : 'heatBluedTitanium',
        baseScale: [0.54, 0.48, 0.54],
        truckPos: [
          side * 0.48 + Math.cos(ringAng) * rNoz,
          cruiseAltY + Math.sin(ringAng) * rNoz,
          -2.02 - ringTier * 0.11,
        ],
        truckRot: [Math.PI * 0.5, 0, ringAng],
        mechaPos: [
          bootCx + Math.cos(ringAng) * (rNoz * 0.85),
          bootCy,
          bootCz + Math.sin(ringAng) * (rNoz * 0.85),
        ],
        mechaRot: [side < 0 ? 0.26 : 0.08, ringAng, 0],
        window: [0.18, 0.80],
        hingeArc: [side * 0.20, 0.18, -0.16],
        limbBinding: side < 0 ? 'shin_l' : 'shin_r',
      };
    }

    // Thighs (`0..91`), Sealed Knee Drums (`92..107`), and Sculpted Shins (`108..209`)
    let mx: number;
    let my: number;
    let mz: number;
    let mPitch: number;
    if (side < 0) {
      // LEFT LEG: Poised Raised-Knee Levitation (`hip [-0.48, 3.56, 0.04] -> knee [-0.56, 3.14, +0.58] -> boot [-0.48, 2.18, +0.18]`)
      if (idx < 92) {
        const t = idx / 91;
        mx = -0.48 - t * 0.08 + ((idx % 3) - 1) * 0.07;
        my = 3.56 - t * 0.42;
        mz = 0.04 + t * 0.54;
        mPitch = -0.88;
      } else if (isKneeDrum) {
        mx = -0.56 + ((idx % 2) - 0.5) * 0.08;
        my = 3.14;
        mz = 0.58;
        mPitch = 0;
      } else {
        const t = (idx - 108) / 101;
        mx = -0.56 + t * 0.08 + ((idx % 3) - 1) * 0.07;
        my = 3.14 - t * 0.96; // bottoms at y = 2.18m!
        mz = 0.58 - t * 0.40;
        mPitch = 0.38;
      }
    } else {
      // RIGHT LEG: Long Regal Extended Hover Leg (`hip [+0.48, 3.56, 0.02] -> knee [+0.53, 2.62, +0.05] -> boot [+0.56, 1.70, -0.05]`)
      if (idx < 92) {
        const t = idx / 91;
        mx = 0.48 + t * 0.05 + ((idx % 3) - 1) * 0.07;
        my = 3.56 - t * 0.94;
        mz = 0.02 + t * 0.03;
        mPitch = -0.05;
      } else if (isKneeDrum) {
        mx = 0.53 + ((idx % 2) - 0.5) * 0.08;
        my = 2.62;
        mz = 0.05;
        mPitch = 0;
      } else {
        const t = (idx - 108) / 101;
        mx = 0.53 + t * 0.03 + ((idx % 3) - 1) * 0.07;
        my = 2.62 - t * 0.92; // bottoms at y = 1.70m!
        mz = 0.05 - t * 0.10;
        mPitch = 0.10;
      }
    }

    const uPod = idx / 209;
    return {
      name: isKneeDrum ? `SuperionSealedKnee_${i}` : isShin ? `SuperionHoverShin_${i}` : `SuperionHoverThigh_${i}`,
      isExteriorArmor: !isKneeDrum && idx % 2 === 0,
      geoKind: isKneeDrum
        ? 'planetaryGear'
        : isShin
          ? idx % 4 === 0
            ? 'pointedKneeSpire'
            : 'armorPlateShin'
          : 'armorPlatePauldron',
      matKey: isKneeDrum
        ? 'darkGunmetal'
        : idx % 4 === 0
          ? 'royalBlueClearcoat'
          : idx % 3 === 0
            ? 'crimsonClearcoat'
            : 'ivoryWhiteClearcoat',
      baseScale: isKneeDrum ? [0.64, 0.64, 0.64] : [0.54, 0.56, 0.56],
      truckPos: [side * 2.18 + ((idx % 3) - 1) * 0.08, cruiseAltY - 0.24, -1.78 + uPod * 2.05],
      truckRot: [-Math.PI * 0.5, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isKneeDrum ? [0, Math.PI * 0.5, 0] : [mPitch, side * 0.12, 0],
      window: [0.18, 0.80],
      hingeArc: [side * 0.24, 0.20, -0.16],
      limbBinding: isShin || isKneeDrum ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `飞行目镜·机炮`
  // High-altitude Aerobot Commander Flight-Goggle Helmet (`y = 5.56m`) + Ventral Multi-Barrel Rotary Gatling Gun Pod!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    if (i < 130) {
      const hIdx = Math.floor(i / 2); // 0..64
      const isFlightVisor = hIdx < 14;
      const isAeroAntenna = hIdx >= 14 && hIdx < 32;
      const isMaskPlate = hIdx >= 32 && hIdx < 46;
      const antU = (hIdx - 14) / 17;
      if (hIdx >= 61 && hIdx <= 64) {
        const k = hIdx - 61;
        return {
          name: `SuperionCommanderHelm_NeckSeat_${i}`,
          isExteriorArmor: true,
          geoKind: 'solidInnerHull',
          matKey: k === 2 ? 'crimsonClearcoat' : 'darkGunmetal',
          baseScale: k < 2 ? [0.79, 0.98, 1.08] : [0.70, 0.48, 1.03],
          truckPos: [side * (0.13 + k * 0.024), cruiseAltY + 0.025, 0.55 - k * 0.16],
          truckRot: [0, 0, 0],
          mechaPos: [side * (k < 2 ? 0.12 : 0.17), 5.16 + k * 0.13, k % 2 === 0 ? 0.13 : 0.21],
          mechaRot: [0, 0, 0],
          window: [0.44, 0.94],
          hingeArc: [0, 0.24, 0.14],
          limbBinding: 'head',
        };
      }

      return {
        name: isFlightVisor
          ? `SuperionFlightVisor_${i}`
          : isAeroAntenna
            ? `SuperionAeroAntenna_${i}`
            : `SuperionCommanderHelm_${i}`,
        isExteriorArmor: !isFlightVisor,
        geoKind: isFlightVisor
          ? 'opticVisorStrip'
          : isAeroAntenna
            ? 'cybertronianEarFin'
            : isMaskPlate
              ? 'battlemaskPlate'
              : 'helmetDome',
        matKey: isFlightVisor
          ? hIdx < 8
            ? 'energonOrange'
            : 'opticCyan'
          : isAeroAntenna
            ? 'hydraulicBrass'
            : isMaskPlate
              ? 'silverClearcoat'
              : 'crimsonClearcoat',
        baseScale: isAeroAntenna ? [0.36, 0.68, 0.44] : isFlightVisor ? [0.56, 0.42, 0.48] : [0.50, 0.50, 0.52],
        truckPos: [side * 0.14, cruiseAltY + 0.08, 0.65 - (hIdx % 5) * 0.08],
        truckRot: [0, 0, 0],
        mechaPos: isAeroAntenna
          ? [side * (0.24 + antU * 0.18), 5.58 + antU * 0.48, 0.04 - antU * 0.18]
          : [
              side * (isFlightVisor ? 0.10 : isMaskPlate ? 0.09 : 0.16),
              isMaskPlate ? 5.44 : isFlightVisor ? 5.58 : 5.62 + ((hIdx % 3) - 1) * 0.06,
              isFlightVisor ? 0.34 : isMaskPlate ? 0.32 : 0.08,
            ],
        mechaRot: [isAeroAntenna ? -0.24 : 0, 0, isAeroAntenna ? side * -0.28 : 0],
        window: [0.52, 0.94],
        hingeArc: [0, 0.24, 0.14],
        limbBinding: 'head',
      };
    }

    // 150 parts: Ventral Multi-Barrel Rotary Gatling Gun Pod -> Underslung Right-Forearm / Hip Aero-Vulcan Pod!
    const gIdx = i - 130; // 0..149
    const barrelRing = ((gIdx % 6) / 6) * Math.PI * 2;
    const uPod = gIdx / 149;
    const isCannonMuzzle = i === 279;

    return {
      name: `SuperionRotaryGatlingPod_${i}`,
      isExteriorArmor: true,
      geoKind: isCannonMuzzle
        ? 'ionCannonBarrel'
        : uPod > 0.42
          ? 'hydraulicInnerRod'
          : 'armorPlateTapered',
      matKey: isCannonMuzzle ? 'opticCyan' : gIdx % 3 === 0 ? 'darkGunmetal' : 'brushedTitanium',
      baseScale: isCannonMuzzle ? [0.48, 0.48, 0.68] : [0.28, 0.44, 0.48],
      truckPos: [
        Math.cos(barrelRing) * 0.11,
        cruiseAltY - 0.46 + Math.sin(barrelRing) * 0.11,
        0.55 + uPod * 1.48,
      ],
      truckRot: [isCannonMuzzle ? 0 : Math.PI * 0.5, 0, 0],
      mechaPos: [
        0.92 + Math.cos(barrelRing) * 0.09,
        3.92 + Math.sin(barrelRing) * 0.09,
        0.48 + uPod * 1.18,
      ],
      mechaRot: [isCannonMuzzle ? 0 : Math.PI * 0.5, 0, 0],
      window: [0.36, 0.90],
      hingeArc: [0.24, 0.22, 0.18],
      spinRole: isCannonMuzzle ? 'cannon_barrel' : undefined,
      limbBinding: 'forearm_r',
    };
  });

  return col.finalize();
}

// ============================================================================
// ARCHETYPE 10: CONSTRUCTICON COMBINER DEVASTATOR (`devastator` — Tracked Heavy Rig <-> 1.8x-Wide Hunched Juggernaut Titan)
// ============================================================================
export function buildDevastator2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();

  // GROUP 1 (`windshield_matrix`, 360): `推土铲扣胸·重甲`
  // Black-yellow hazard curved bulldozer blade + purple Constructicon wing-crest -> Locks across V-tapered 1.8x-wide forward-hunched Juggernaut chest!
  for (const side of [-1, 1] as const) {
    // Iconic Decepticon Purple Constructicon Wing-Shield flaring aggressively (`x = -1.76..+1.76m`) across upper chest!
    for (let w = 0; w < 16; w++) {
      const u = w / 15;
      col.add({
        name: `DevastatorPurpleChestShield_${side < 0 ? 'L' : 'R'}_${w}`,
        group: 'windshield_matrix',
        isExteriorArmor: true,
        geoKind: w % 2 === 0 ? 'armorWingFin' : 'armorPlateWide',
        matKey: w % 5 === 0 ? 'hazardStripeCoat' : 'decepticonPurple',
        baseScale: [0.76, 0.54, 0.58],
        truckPos: [side * (0.34 + u * 0.82), 1.44 + (w % 2) * 0.10, 0.92 - u * 0.36],
        truckRot: [-Math.PI * 0.5, 0, side * -0.10],
        mechaPos: [side * (0.20 + u * 1.54), 4.46 + u * 0.52, 0.82 - u * 0.18],
        mechaRot: [0.22, side * 0.24, side * 0.34],
        window: [0.44, 0.88],
        hingeArc: [side * 0.22, 0.22, 0.18],
        limbBinding: 'torso',
      });
    }

    // Curved Front Heavy Bulldozer Blade with diagonal Black-Yellow Hazard Stripes (`z = +2.42m` -> Angled V-Tapered Chest Armor)!
    for (let b = 0; b < 20; b++) {
      const colB = b % 10;
      const rowB = Math.floor(b / 10);
      const u = colB / 9;
      const vTaper = 0.82 + rowB * 0.22;
      col.add({
        name: `DevastatorDozerBlade_${side < 0 ? 'L' : 'R'}_${b}`,
        group: 'windshield_matrix',
        isExteriorArmor: true,
        geoKind: rowB === 0 && colB % 2 === 0 ? 'clawToeSegment' : 'bumperBeam',
        matKey: (colB + rowB) % 2 === 0 ? 'hazardStripeCoat' : 'constructionGreen',
        baseScale: [0.70, 0.52, 0.58],
        truckPos: [side * (0.16 + u * 1.18), 0.34 + rowB * 0.48, 2.38 + (rowB === 0 ? 0.18 : 0.04)],
        truckRot: [rowB === 0 ? 0.36 : -0.14, 0, 0],
        mechaPos: [side * (0.18 + u * 1.32 * vTaper), 3.82 + rowB * 0.44, 0.86 - u * 0.22],
        mechaRot: [0.26, side * 0.24, side * 0.08],
        window: [0.40, 0.86],
        hingeArc: [side * 0.20, 0.24, 0.20],
        limbBinding: 'torso',
      });
    }
  }

  // 36 parts: Central Chest Vortex Grinder Turbine (`DevastatorVortexGrinder_*` mounted proudly in front of Bulldozer Chest!)
  for (let g = 0; g < 36; g++) {
    const ang = (g / 18) * Math.PI * 2;
    const isOuterBlade = g < 18;
    const rad = isOuterBlade ? 0.46 : 0.24;
    col.add({
      name: `DevastatorVortexGrinder_${g}`,
      group: 'windshield_matrix',
      isExteriorArmor: isOuterBlade,
      geoKind: isOuterBlade ? 'clawToeSegment' : g % 2 === 0 ? 'matrixTurbineRing' : 'planetaryGear',
      matKey: g === 18 ? 'crimsonOptic' : g % 3 === 0 ? 'hazardStripeCoat' : 'decepticonPurple',
      baseScale: isOuterBlade ? [0.36, 0.32, 0.56] : [0.54, 0.54, 0.42],
      truckPos: [Math.cos(ang) * 0.34, 1.05 + Math.sin(ang) * 0.24, 1.72],
      truckRot: [0, 0, ang],
      mechaPos: [Math.cos(ang) * rad, 4.18 + Math.sin(ang) * rad, isOuterBlade ? 1.02 : 0.96],
      mechaRot: [0.22, 0, ang + 0.45],
      window: [0.48, 0.88],
      hingeArc: [0, 0.20, 0.22],
      spinRole: g === 0 ? 'matrix_ring_outer' : g === 18 ? 'matrix_ring_inner' : undefined,
      limbBinding: 'torso',
    });
  }

  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..125
    const isCabGlass = idx < 18;
    const isHunchedBackHull = idx >= 84;
    const dozerLink=idx===82,cabMount=idx===80,beaconSaddle=idx===81;
    const colIdx = idx % 6;
    const rowIdx = Math.floor(idx / 6) % 6;
    // V-tapered waist-to-pectoral flare (`0.68` at waist -> `1.22` at chest shoulders!)
    const chestTaper = 0.68 + (rowIdx / 5) * 0.54;

    return {
      name: isCabGlass ? `ConstructiconCabGlass_${i}` : dozerLink ? `DevastatorDozerClevis_${i}` : cabMount ? `DevastatorCabMullion_${i}` : beaconSaddle ? `DevastatorBeaconSaddle_${i}` : `DevastatorTitanChestHull_${i}`,
      isExteriorArmor: !isCabGlass && idx % 2 === 0,
      geoKind: dozerLink||cabMount||beaconSaddle ? 'solidInnerHull' : isCabGlass ? 'windshieldPane' : idx % 3 === 0 ? 'armorPlatePauldron' : 'armorPlateWide',
      matKey: isCabGlass
        ? 'smokedGlass'
        : idx % 5 === 0
          ? 'hazardStripeCoat'
          : idx % 3 === 0
            ? 'decepticonPurple'
            : 'constructionGreen',
      baseScale: dozerLink ? [.66,1.30,1.94] : cabMount?[.53,.78,1.24]:beaconSaddle?[.68,.67,.88]:[0.68, 0.56, 0.64],
      truckPos: dozerLink ? [side*.61,.67,2.03] : cabMount?[side*.44,1.59,1.43]:beaconSaddle?[side*.12,1.76,.82]:[
        side * (0.28 + (idx % 4) * 0.26),
        isCabGlass ? 1.76 : 1.08 + (idx % 4) * 0.18,
        0.48 + (idx % 8) * 0.22,
      ],
      truckRot: dozerLink||cabMount||beaconSaddle ? [0,0,0] : isCabGlass ? [-0.35, 0, 0] : [-Math.PI * 0.5, 0, 0],
      mechaPos: isHunchedBackHull
        ? [side * (0.22 + colIdx * 0.20 * chestTaper), 3.64 + rowIdx * 0.24, -0.44 - (idx % 2) * 0.12]
        : [side * (0.18 + colIdx * 0.22 * chestTaper), 3.58 + rowIdx * 0.24, 0.48 - colIdx * 0.04],
      mechaRot: isHunchedBackHull ? [0.28, Math.PI, 0] : [0.22, side * 0.20, side * 0.08],
      window: [0.42, 0.86],
      hingeArc: [side * 0.20, 0.20, 0.16],
      spinRole: undefined,
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `履带立柱·巨腿`
  // Ultra-wide steel caterpillar tracks + purple drive sprockets -> Fold into colossal wide-stance splayed tracked stone-pillar lower legs (`x = ±1.22m`)!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const isSprocket = idx < 48;
    const isKneePillarCap = idx >= 48 && idx < 80;
    const trackIdx = idx - 80; // 0..129
    const trackU = (trackIdx % 65) / 64;
    const isUpperRun = trackIdx >= 65;

    // Wide A-stance colossal tracked lower-leg pillars (`x = ±1.08m` at knee flaring to `±1.28m` at ground, `y = 0.20..2.18m`)!
    const pillarY = isSprocket
      ? 0.44 + (idx % 4) * 0.52
      : isKneePillarCap
        ? 1.98 + ((idx - 48) % 3) * 0.12
        : 0.20 + trackU * 1.88;
    const splayX = 1.28 - (pillarY / 2.18) * 0.20;
    const pillarZ = isSprocket
      ? -0.18 + ((idx % 3) - 1) * 0.24
      : isKneePillarCap
        ? 0.38
        : isUpperRun
          ? 0.34
          : -0.34;

    return {
      name: isSprocket
        ? `DevastatorDriveSprocket_${i}`
        : isKneePillarCap
          ? `DevastatorPillarKnee_${i}`
          : `DevastatorCaterpillarTrackLink_${i}`,
      isExteriorArmor: !isSprocket,
      geoKind: isSprocket ? 'wheelRimHub' : isKneePillarCap ? 'armorPlateBoot' : 'bumperBeam',
      matKey: isSprocket
        ? idx % 2 === 0
          ? 'decepticonPurple'
          : 'hydraulicBrass'
        : isKneePillarCap
          ? idx % 3 === 0
            ? 'hazardStripeCoat'
            : 'constructionGreen'
          : 'tireRubber',
      baseScale: isSprocket ? [0.84, 0.84, 0.88] : isKneePillarCap ? [0.88, 0.62, 0.84] : [0.76, 0.36, 0.58],
      truckPos: isSprocket
        ? [side * 1.28, 0.50, -1.96 + (idx % 4) * 1.30]
        : isKneePillarCap
          ? [side * 1.18, 0.72, -1.55 + ((idx - 48) / 31) * 3.10]
          : [side * 1.30, isUpperRun ? 0.88 : 0.18, -2.18 + trackU * 4.28],
      truckRot: [0, 0, 0],
      mechaPos: [
        side * (splayX + (isSprocket ? (idx % 2 === 0 ? 0.28 : -0.28) : ((idx % 3) - 1) * 0.14)),
        pillarY,
        pillarZ,
      ],
      mechaRot: isSprocket ? [0, 0, side * -0.08] : [isUpperRun || isKneePillarCap ? 0 : Math.PI, 0, side * -0.08],
      window: [0.16, 0.76],
      hingeArc: [side * 0.24, 0.18, -0.14],
      spinRole: isSprocket ? 'wheel' : undefined,
      limbBinding: side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `挖斗化爪·右臂`
  // Right-side articulated hydraulic excavator boom (`DevExcavatorArm_*`, pivoting at `[0.72, 1.45, 0.15]`) + serrated shovel bucket
  // -> Bowed Gorilla/Excavator Right Arm (`shoulder [+1.55..+2.05, 4.72] -> outer hydraulic elbow [+2.58, 2.82, +0.05] -> wrist [+2.36, 1.08, +0.78]`)
  // ending in a HUGE WIDE-OPEN 4-Jaw Serrated Excavator Crusher Claw (`DevBucketClaw_*`, `y = 0.38..1.04m`) clearly framed outside the leg!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const u = i / 479;
    const isShoulderMount = i < 96;
    const isUpperBoom = i >= 96 && i < 248;
    const isLowerStick = i >= 248 && i < 384;
    const isBucketClaw = i >= 384; // 96 parts: Wide-Open 4-Jaw Serrated Excavator Crusher Claw (`DevBucketClaw_*`)!

    // Alt-mode: Arched hydraulic excavator boom mounted on right deck (`x = +0.58..+0.92, y = 1.45..2.85, z = -0.35..+2.25`)
    const boomArchY = 1.45 + Math.sin(u * Math.PI * 0.88) * 1.42 - (isBucketClaw ? 0.55 : 0);
    const boomZ = -0.25 + u * 2.52;
    const boomX = 0.72 + ((i % 3) - 1) * 0.14;

    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    if (isShoulderMount) {
      const t = i / 95;
      mx = 1.42 + t * 0.68;
      my = 4.64 + Math.sin(t * Math.PI) * 0.52;
      mz = 0.14 + ((i % 3) - 1) * 0.18;
      mRot = [0.14, Math.PI * 0.5, -0.28];
    } else if (isUpperBoom) {
      // Bows boldly outward from `[+2.06, 4.64, +0.12]` to heavy hydraulic elbow `[+2.58, 2.82, +0.06]`!
      const t = (i - 96) / 151;
      const isPiston = i % 4 === 0;
      mx = 2.06 + t * 0.52 + (isPiston ? -0.18 : ((i % 3) - 1) * 0.11);
      my = 4.64 - t * 1.82;
      mz = 0.12 - t * 0.06 + (isPiston ? 0.22 : 0);
      mRot = [-0.08, Math.PI * 0.5, -0.28];
    } else if (isLowerStick) {
      // Angles forward-inward from elbow `[+2.58, 2.82, +0.06]` to crusher wrist `[+2.36, 1.06, +0.78]`!
      const t = (i - 248) / 135;
      const isPiston = i % 4 === 0;
      mx = 2.58 - t * 0.22 + (isPiston ? -0.16 : ((i % 3) - 1) * 0.11);
      my = 2.82 - t * 1.76;
      mz = 0.06 + t * 0.72 + (isPiston ? 0.18 : 0);
      mRot = [-0.38, Math.PI * 0.5, 0.14];
    } else {
      // Wide-Open 4-Jaw Serrated Excavator Crusher Claw (`[+1.94..+2.78, 0.38..1.06, +0.58..+1.34]`)!
      const clawIdx = i - 384; // 0..95
      const jaw = clawIdx % 4; // 0..2 = 3 massive upper serrated shovel teeth, 3 = opposing hydraulic thumb jaw!
      const t = Math.floor(clawIdx / 4) / 23;
      if (jaw < 3) {
        const spreadX = (jaw - 1) * 0.30;
        mx = 2.38 + spreadX * (0.55 + t * 0.65);
        my = 1.06 - t * 0.68; // scrapes menacingly at `y = 0.38m` well clear of the leg!
        mz = 0.82 + Math.sin(t * Math.PI * 0.75) * 0.52;
        mRot = [0.68 + t * 0.55, (jaw - 1) * 0.22, (jaw - 1) * -0.18];
      } else {
        // Opposing lower hydraulic thumb claw clamping forward!
        mx = 2.22 - t * 0.14;
        my = 0.96 - t * 0.52;
        mz = 0.64 - t * 0.16;
        mRot = [-0.72 - t * 0.35, 0, 0.22];
      }
    }

    const isPrimaryBlade = i === 470;
    return {
      name: isBucketClaw ? ((i - 384) % 4 === 3 ? `DevRipperClaw_${i}` : `DevBucketClaw_${i}`) : `DevExcavatorArm_${i}`,
      isExteriorArmor: i % 2 === 0 || isBucketClaw,
      geoKind: isBucketClaw
        ? isPrimaryBlade
          ? 'energonBlade'
          : 'clawToeSegment'
        : i % 4 === 0
          ? 'hydraulicOuterBarrel'
          : i % 4 === 1
            ? 'hydraulicInnerRod'
            : isShoulderMount
              ? 'armorPlatePauldron'
              : 'armorPlateShin',
      matKey: isBucketClaw
        ? clawIdxColor(i)
        : i % 6 === 0
          ? 'hazardStripeCoat'
          : i % 4 === 0
            ? 'hydraulicBrass'
            : i % 3 === 0
              ? 'decepticonPurple'
              : 'constructionGreen',
      baseScale: isBucketClaw ? [0.68, 0.62, 0.82] : [0.68, 0.60, 0.68],
      truckPos: [boomX, Math.max(0.28, boomArchY), boomZ],
      truckRot: [u * 0.82 - 0.32, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.34, 0.88],
      hingeArc: [0.34, 0.24, 0.18],
      spinRole: isPrimaryBlade ? 'sword_blade' : undefined,
      limbBinding: isShoulderMount || isUpperBoom ? 'arm_r' : 'forearm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `吊臂折炮·过肩`
  // Heavy lattice crane boom (`DevCraneBoom_*`, pivoting at `[-0.72, 1.52, -0.25]`) -> Locks high over shoulder (`[+0.96, 5.36..5.92, -0.55..+2.35]`) as Over-Shoulder Heavy Siege Rail-Cannon!
  col.padGroupToQuota('six_wheels', (i) => {
    const u = i / 359;
    const isCannonMuzzle = i === 359;
    const isTurretBase = i < 72;
    const railSide = i % 2 === 0 ? -1 : 1;
    const railVert = Math.floor(i / 2) % 2 === 0 ? -1 : 1;

    // Alt-mode: Heavy lattice crane boom extending forward-upward from `[-0.72, 1.52, -0.25]`
    const craneX = -0.72 + railSide * 0.16;
    const craneY = 1.52 + u * 1.18 + railVert * 0.12;
    const craneZ = -0.25 + u * 2.45;

    // Mecha-mode: Crowned high over right-dorsal shoulder pylon (`x = +0.96, y = 5.36 -> 5.88m`) balancing the raised left mixer warhammer!
    const cannonX = 0.96 + (isCannonMuzzle ? 0 : railSide * 0.16);
    const cannonY = isTurretBase
      ? 4.92 + (i / 71) * 0.48
      : 5.38 + u * 0.46 + (isCannonMuzzle ? 0 : railVert * 0.14);
    const cannonZ = isTurretBase ? -0.34 + ((i % 4) - 1.5) * 0.16 : -0.58 + u * 2.88;

    return {
      name: isCannonMuzzle ? 'DevCraneSiegeCannonBarrel' : `DevCraneBoom_${i}`,
      isExteriorArmor: true,
      geoKind: isCannonMuzzle
        ? 'ionCannonBarrel'
        : isTurretBase
          ? 'armorPlatePauldron'
          : i % 4 === 0
            ? 'chassisRailBeam'
            : i % 3 === 0
              ? 'corrugatedRadiatorCore'
              : 'bumperBeam',
      matKey:
        isCannonMuzzle || (u > 0.50 && i % 5 === 0)
          ? 'crimsonOptic'
          : i % 5 === 0
            ? 'hazardStripeCoat'
            : i % 3 === 0
              ? 'decepticonPurple'
              : 'constructionGreen',
      baseScale: isCannonMuzzle ? [0.72, 0.72, 0.92] : [0.52, 0.44, 0.64],
      truckPos: [craneX, craneY, craneZ],
      truckRot: [-0.42, 0, 0],
      mechaPos: [cannonX, cannonY, cannonZ],
      mechaRot: [-0.16, 0, 0],
      window: [0.36, 0.90],
      hingeArc: [0.26, 0.28, 0.18],
      spinRole: isCannonMuzzle ? 'cannon_barrel' : undefined,
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `滚筒化锤·左腕`
  // Raised Left Arm (`arm_l`/`forearm_l`) wielding the continuously spinning Mixmaster Concrete-Mixer Drum Warhammer (`DevMixerDrum_*` centered at `[-1.92, 4.58, 0.72]`)
  // + Long Haul V-tapered dump-truck pelvis & splayed deep-squat thighs (`x = ±1.06m, y = 2.02..3.48m`)!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const isMixerDrum = i < 180; // 180 parts: Spinning Concrete-Mixer Drum Warhammer (`DevMixerDrum_*` around `[-1.92, 4.58, 0.72]`)!
    const isLeftArm = i >= 180 && i < 310; // 130 parts: Muscular Raised Left Shoulder & Forearm lifting the Drum Warhammer high!

    if (isMixerDrum) {
      const ringAng = ((i % 18) / 18) * Math.PI * 2;
      const tier = Math.floor(i / 18); // 0..9 along drum Z-axis (`z = 0.18..1.26`, centered at `0.72`)!
      const uDrum = tier / 9;
      const rDrum = 0.24 + Math.sin(uDrum * Math.PI) * 0.26;

      return {
        name: `DevMixerDrum_${i}`,
        isExteriorArmor: true,
        geoKind: tier === 0 || tier === 9 ? 'planetaryGear' : i % 3 === 0 ? 'bumperBeam' : 'armorPlateTapered',
        matKey:
          (i + tier) % 5 === 0
            ? 'hazardStripeCoat'
            : tier % 2 === 0
              ? 'decepticonPurple'
              : 'constructionGreen',
        baseScale: [0.54, 0.48, 0.56],
        truckPos: [
          -0.62 + Math.cos(ringAng) * (rDrum * 0.88),
          1.34 + Math.sin(ringAng) * (rDrum * 0.88),
          -2.18 + uDrum * 1.48,
        ],
        truckRot: [0, 0, ringAng],
        mechaPos: [
          -1.92 + Math.cos(ringAng) * rDrum,
          4.58 + Math.sin(ringAng) * rDrum,
          0.18 + uDrum * 1.08, // exact center `[-1.92, 4.58, 0.72]` matches classicSevenProfiles.ts!
        ],
        mechaRot: [0, 0, ringAng],
        window: [0.34, 0.88],
        hingeArc: [-0.36, 0.28, 0.20],
        limbBinding: 'forearm_l',
      };
    }

    if (isLeftArm) {
      const aIdx = i - 180; // 0..129
      const uArm = aIdx / 129;
      const isForearm = uArm >= 0.48;
      // Muscular bowed left shoulder (`[-1.48, 4.68, 0.14]`) -> lowered elbow (`[-2.14, 3.88, 0.26]`) -> raised warhammer wrist (`[-1.92, 4.58, 0.68]`)!
      const mx = !isForearm
        ? -1.48 - (uArm / 0.48) * 0.66 + ((aIdx % 3) - 1) * 0.09
        : -2.14 + ((uArm - 0.48) / 0.52) * 0.22 + ((aIdx % 3) - 1) * 0.08;
      const my = !isForearm
        ? 4.68 - (uArm / 0.48) * 0.80
        : 3.88 + ((uArm - 0.48) / 0.52) * 0.70;
      const mz = !isForearm
        ? 0.14 + (uArm / 0.48) * 0.14
        : 0.28 + ((uArm - 0.48) / 0.52) * 0.40;

      return {
        name: !isForearm ? `DevastatorLeftShoulder_${i}` : `DevastatorLeftHammerArm_${i}`,
        isExteriorArmor: aIdx % 2 === 0,
        geoKind: aIdx < 18 ? 'planetaryGear' : !isForearm ? 'armorPlatePauldron' : 'armorPlateShin',
        matKey: aIdx % 4 === 0 ? 'decepticonPurple' : aIdx % 5 === 0 ? 'hazardStripeCoat' : 'constructionGreen',
        baseScale: [0.68, 0.60, 0.66],
        truckPos: [-0.66 + ((aIdx % 3) - 1) * 0.14, 0.88 + (aIdx % 3) * 0.16, -0.85 + uArm * 1.45],
        truckRot: [-Math.PI * 0.5, 0, 0],
        mechaPos: [mx, my, mz],
        mechaRot: [isForearm ? -0.98 : 0.34, -Math.PI * 0.5, isForearm ? -0.22 : 0.32],
        window: [0.34, 0.86],
        hingeArc: [-0.30, 0.24, 0.18],
        limbBinding: isForearm ? 'forearm_l' : 'arm_l',
      };
    }

    // Remaining 270 parts: Sculpted V-Tapered Pelvis Codpiece (`x = ±0.88m, y = 2.98..3.58m`) + Splayed Deep-Squat Thighs (`x = ±0.78 -> ±1.12m, y = 2.02..3.16m`)!
    const pIdx = i - 310; // 0..269
    const side = (pIdx % 2 === 0 ? -1 : 1) as -1 | 1;
    const halfIdx = Math.floor(pIdx / 2); // 0..134
    const isPelvisGirdle = halfIdx < 55;
    const tThigh = (halfIdx - 55) / 79;

    return {
      name: isPelvisGirdle ? `LongHaulPelvisGirdle_${i}` : `DevastatorSquatThigh_${i}`,
      isExteriorArmor: halfIdx % 2 === 0,
      geoKind: halfIdx % 6 === 0 ? 'planetaryGear' : isPelvisGirdle ? 'armorPlateTapered' : 'armorPlatePauldron',
      matKey:
        halfIdx % 5 === 0
          ? 'hazardStripeCoat'
          : halfIdx % 3 === 0
            ? 'decepticonPurple'
            : 'constructionGreen',
      baseScale: [0.72, 0.62, 0.68],
      truckPos: [side * (0.42 + (halfIdx % 3) * 0.24), 0.76 + (halfIdx % 3) * 0.22, -2.25 + (halfIdx / 134) * 2.55],
      truckRot: [-Math.PI * 0.5, 0, 0],
      mechaPos: isPelvisGirdle
        ? [side * (0.16 + (halfIdx % 4) * 0.18), 3.06 + (halfIdx % 4) * 0.14, -0.14 + (halfIdx % 3) * 0.20]
        : [side * (0.78 + tThigh * 0.34), 3.14 - tThigh * 1.10, -0.02 + tThigh * 0.26],
      mechaRot: isPelvisGirdle ? [0.16, side * 0.18, 0] : [-0.26, side * 0.18, side * -0.24],
      window: [0.20, 0.80],
      hingeArc: [side * 0.22, 0.18, -0.12],
      limbBinding: isPelvisGirdle ? 'torso' : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `红目重工盔·震地`
  // Rooftop spinning yellow engineering beacon (`DevAmberBeacon_*` at `x = 0`) + Prominent Forward-Hunched Crimson-Visor Constructicon Helmet (`[0, 5.18, +0.86]`) & Armored Cowl!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    if (i < 48) {
      // Rooftop Rotating Amber Caution Beacon (`DevAmberBeacon_*` centered at `x = 0` so Y-rotation spins cleanly in place!)
      const bU = i / 47;
      return {
        name: i < 24 ? `DevAmberBeacon_${i}` : `DevastatorStrobeBeacon_${i}`,
        isExteriorArmor: false,
        geoKind: i % 3 === 0 ? 'matrixCoreCrystal' : 'ocularIrisRing',
        matKey: i % 2 === 0 ? 'energonOrange' : 'amberSolarTranslucent',
        baseScale: [0.48, 0.44, 0.48],
        truckPos: [0, 1.87 + (i % 3) * 0.08, 0.82],
        truckRot: [Math.PI * 0.5, bU * Math.PI * 2, 0],
        mechaPos: [0, 5.74 + (i % 3) * 0.06, 0.62],
        mechaRot: [Math.PI * 0.5, bU * Math.PI * 2, 0],
        window: [0.48, 0.94],
        hingeArc: [0, 0.26, 0.14],
        limbBinding: 'head',
      };
    }

    if (i < 188) {
      // 140 parts: Prominent Juggernaut Constructicon Helmet (`[0, 5.18, +0.86]`) with Blazing Wide Crimson Visor & Silver Roaring Jaw-Guard!
      const hIdx = Math.floor((i - 48) / 2); // 0..69
      const isCrimsonVisor = hIdx < 20;
      const isJawGuard = hIdx >= 20 && hIdx < 38;
      const isHelmCrest = hIdx >= 56;
      return {
        name: isCrimsonVisor ? `DevastatorCrimsonVisor_${i}` : `DevastatorHeavyHelm_${i}`,
        isExteriorArmor: !isCrimsonVisor,
        geoKind: isCrimsonVisor
          ? 'opticVisorStrip'
          : isJawGuard
            ? 'battlemaskPlate'
            : isHelmCrest
              ? 'helmetCrest'
              : 'helmetDome',
        matKey: isCrimsonVisor
          ? 'crimsonOptic'
          : isJawGuard
            ? 'silverClearcoat'
            : hIdx % 4 === 0
              ? 'constructionGreen'
              : 'decepticonPurple',
        baseScale: isCrimsonVisor ? [0.78, 0.50, 0.56] : [0.64, 0.62, 0.64],
        truckPos: [side * 0.18, 1.48, 0.72 - (hIdx % 4) * 0.08],
        truckRot: [0, 0, 0],
        mechaPos: [
          side * (isCrimsonVisor ? 0.22 : isJawGuard ? 0.22 : isHelmCrest ? 0.12 : 0.30),
          isJawGuard ? 5.14 : isCrimsonVisor ? 5.36 : isHelmCrest ? 5.64 : 5.42 + ((hIdx % 3) - 1) * 0.09,
          isCrimsonVisor ? .979 : isJawGuard ? 1.08 : 0.84,
        ],
        mechaRot: [0.16, 0, 0],
        window: [0.50, 0.94],
        hingeArc: [0, 0.22, 0.18],
        limbBinding: 'head',
      };
    }

    // Remaining 92 parts: Dorsal Heavy Hydraulic Neck Hood & Seismic Conduit Cables framing the helmet!
    const cIdx = i - 188; // 0..91
    const uCable = cIdx / 91;
    return {
      name: `DevastatorSeismicCoreCollar_${i}`,
      isExteriorArmor: cIdx % 2 === 0,
      geoKind: cIdx % 3 === 0 ? 'armorPlatePauldron' : 'hydraulicOuterBarrel',
      matKey: cIdx % 5 === 0 ? 'crimsonOptic' : cIdx % 2 === 0 ? 'decepticonPurple' : 'hydraulicBrass',
      baseScale: [0.58, 0.54, 0.58],
      truckPos: [side * (0.28 + (cIdx % 3) * 0.14), 1.32, -0.35 + uCable * 0.95],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: [side * (0.42 + (cIdx % 4) * 0.16), 4.86 + Math.sin(uCable * Math.PI) * 0.44, 0.34 - uCable * 0.62],
      mechaRot: [0.28, 0, side * 0.24],
      window: [0.42, 0.90],
      hingeArc: [side * 0.18, 0.20, 0.12],
      limbBinding: 'torso',
    };
  });

  return col.finalize();
}

function clawIdxColor(i: number): 'hydraulicBrass' | 'darkGunmetal' | 'hazardStripeCoat' {
  if (i % 4 === 0) return 'hazardStripeCoat';
  return i % 2 === 0 ? 'hydraulicBrass' : 'darkGunmetal';
}

// ============================================================================
// MASTER DISPATCHER FOR ALL 27 EXPANSION COMBINERS, JURASSIC & BIONIC CHARACTERS
// ============================================================================
export function buildExpansionCharacter2480Blueprints(id: ExpansionBeastId): FullForgePartBlueprint[] {
  switch (id) {
    // --- ICONIC COMBINERS ---
    case 'superion':
      return buildSuperion2480Blueprints();
    case 'devastator':
      return buildDevastator2480Blueprints();

    // --- 10 BESPOKE JURASSIC DINOSAURS (Zero Shared Humanoid Template!) ---
    case 'j_brachiosaurus':
    case 'j_stegosaurus':
    case 'j_triceratops':
    case 'j_velociraptor':
    case 'j_spinosaurus':
    case 'j_ankylosaurus':
    case 'j_pteranodon':
    case 'j_dilophosaurus':
    case 'j_parasaurolophus':
    case 'j_allosaurus':
      return buildJurassicTen2480Blueprints(id);

    // --- 7 BESPOKE MAMMAL LEGION CHARACTERS (Zero Shared Humanoid Template!) ---
    case 'b_sabertooth':
    case 'b_tiger':
    case 'b_chimp':
    case 'b_wolfdog':
    case 'b_rhino':
    case 'b_panda':
    case 'b_rabbit':
      return buildMammalSeven2480Blueprints(id);

    // --- 8 BESPOKE ANTI-HUMANOID ARTHROPOD / AVIAN / MARINE CHARACTERS ---
    case 'b_scorpion':
    case 'b_centipede':
    case 'b_cobra':
    case 'b_bat':
    case 'b_owl':
    case 'cyber_falcon':
    case 'b_crane':
    case 'b_whale':
      return buildArthropodAvianMarine2480Blueprints(id);

    // --- 4 ICONIC REPRESENTATIVE ANIMALS (Lion, Mammoth Elephant, Megalodon Shark, Peacock) ---
    case 'b_lion':
    case 'b_elephant':
    case 'b_shark':
    case 'b_peacock':
      return buildIconicFourAnimal2480Blueprints(id);

    // --- 5 NEW DEEP-SEA MARINE CHARACTERS (Octopus, Manta Ray, King Crab, Seahorse, Anglerfish) ---
    case 'm_octopus':
    case 'm_mantaray':
    case 'm_crab':
    case 'm_seahorse':
    case 'm_anglerfish':
      return buildDeepSeaFive2480Blueprints(id);

    // --- 5 ABYSSAL PACK DEEP-SEA CHARACTERS (Jellyfish, Nautilus, Orca, Giant Squid, Voltaic Eel) ---
    case 'm_jellyfish':
    case 'm_nautilus':
    case 'm_orca':
    case 'm_squid':
    case 'm_eel':
      return buildAbyssalPackFive2480Blueprints(id);

    // --- 5 DISTINCTIVE INSECT CYBERTRONIANS (Mantis, Hercules Beetle, Dragonfly, Hornet, Morpho Butterfly) ---
    case 'i_mantis':
    case 'i_beetle':
    case 'i_dragonfly':
    case 'i_hornet':
    case 'i_butterfly':
      return buildInsectFive2480Blueprints(id);

    // --- 5 SHANHAIJING MYTHIC GOD-BEASTS (Strictly Optimus-Prime Aligned!) ---
    case 'sh_zhuque':
    case 'sh_xuanwu':
    case 'sh_qinglong':
    case 'sh_baihu':
    case 'sh_yamata':
      return buildShanhaijingMythic2480Blueprints(id);

    // --- 5 VANGUARD LEGENDS (Anubis, Chrono-Valkyrie, Steam Locomotive, Oni-Samurai, Cerberus) ---
    case 'v_anubis':
    case 'v_valkyrie':
    case 'v_locomotive':
    case 'v_samurai':
    case 'v_cerberus':
      return buildVanguardLegend2480(id);

    // --- 6 STRICTLY NON-HUMANOID XENO ANOMALIES / SURREAL ULTRAMAN KAIJU / ALIEN TECH ---
    case 'x_bullton':
    case 'x_prismax':
    case 'x_if_chimera':
    case 'x_mycelium':
    case 'x_mobius':
    case 'x_gatanozoa':
      return buildXenoAnomaly2480(id);

    // --- 5 STRICTLY NON-HUMANOID CTHULHU MYTHOS ELDRITCH HORRORS ---
    case 'c_cthulhu':
    case 'c_yog_sothoth':
    case 'c_hastur':
    case 'c_azathoth':
    case 'c_nyarlathotep':
      return buildEldritchCthulhu2480(id);

    // --- 5 ZERO-INDEX COUNTER-INTUITIVE PARADOX ANOMALIES ---
    case 'p_insideout':
    case 'p_escher_stair':
    case 'p_chronos_echo':
    case 'p_liquid_chime':
    case 'p_paper_tesseract':
      return buildUnindexedParadox2480(id);

    // --- 5 WILD BIONIC ANIMALS (Blitz-Cheetah, Dread-Croc, Frost-Stag, Striker-Roo, Mirage-Chameleon) ---
    case 'b_cheetah':
    case 'b_crocodile':
    case 'b_stag':
    case 'b_kangaroo':
    case 'b_chameleon':
      return buildWildFiveAnimal2480Blueprints(id);

    // --- 5 NIGHTMARE HORROR ENTITIES (Spider-Bridge, Ribcage-Maw, Thousand-Stare, Marionette, Grave-Centipede) ---
    case 'h_spider_bridge':
    case 'h_ribcage_maw':
    case 'h_thousand_stare':
    case 'h_puppet_marionette':
    case 'h_grave_centipede':
      return buildNightmareHorror2480Blueprints(id);
  }
}
