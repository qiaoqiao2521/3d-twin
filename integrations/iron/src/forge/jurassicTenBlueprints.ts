import {finishStegosaurus} from './stegosaurusRoleBody';
import {makeSpinosaurus} from './spinosaurusBody';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {makeBrachiosaurusBody} from './brachiosaurusBody';
import { buildFuturistVelociraptorBlueprints } from './futuristVelociraptorSculpt';
import type { ForgeMaterialKey } from './forgeGeometriesAndMaterials';
import type { ForgeGeoKind, FullForgePartBlueprint } from './forgeAssembly514';
import type { BeastGaitFamily } from './beastLocomotion';
import { createCollector } from './forgeCharacters';
import type { JurassicTenCharacterId } from './jurassicTenProfiles';
import {
  buildVelociraptor2480Blueprints as buildVelociraptorRefined,
  buildAnkylosaurus2480Blueprints as buildAnkylosaurusRefined,
  buildPteranodon2480Blueprints as buildPteranodonRefined,
  buildDilophosaurus2480Blueprints as buildDilophosaurusRefined,
  buildParasaurolophus2480Blueprints as buildParasaurolophusRefined,
  buildAllosaurus2480Blueprints as buildAllosaurusRefined,
} from './jurassicSixRefinedBlueprints';

// ============================================================================
// 1. BRACHIOSAURUS (`j_brachiosaurus` — 12m Swan Neck <-> Kneeling Orbital Railgun Sniper)
// ============================================================================
export function buildBrachiosaurus2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'sauropod_quad';
  const frontPivotY = 2.28; // Authentic Brachiosaurus front-high / rear-low posture!
  const rearPivotY = 1.62;
  const legSpreadX = 0.86;
  const frontZ = 1.15;
  const rearZ = -1.12;

  // GROUP 1 (`windshield_matrix`, 360): `超长龙颈·轨道狙击炮`
  // 12m swan neck & high-domed nasal crest skull -> NEVER hidden! Folds straight onto right shoulder (`x=+0.96, y=4.52, z=-1.95..+3.30`) as an ultra-long railgun!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179; // 0 = base of neck -> 1 = high crest head / railgun muzzle!
    const isCapacitorCoil = idx % 6 === 0;
    const isMuzzleTip = idx === 179 && side > 0;

    // Alt: Unified cylindrical S-curve swan neck from [0, 2.18, 1.15] up to [0, 4.92, 2.68] + iconic Brachiosaurus high-domed nasal crest (`u > 0.88`)!
    const isSnoutHead = u > 0.88;
    const headLocalU = isSnoutHead ? (u - 0.88) / 0.12 : 0;
    const isNasalDome = isSnoutHead && headLocalU > 0.18 && headLocalU < 0.72 && idx % 2 === 0;
    const neckRad = isSnoutHead
      ? 0.15 * (1 - headLocalU * 0.35) + 0.05
      : 0.24 * (1 - u * 0.46) + 0.06;
    const cylAng = ((i % 6) / 6) * Math.PI * 2;
    const altX = isSnoutHead
      ? side * (0.06 + (1 - headLocalU) * 0.08)
      : Math.cos(cylAng) * neckRad;
    const altY =
      2.18 +
      u * 2.68 +
      (isNasalDome ? 0.24 * Math.sin(((headLocalU - 0.18) / 0.54) * Math.PI) : isSnoutHead ? 0.06 : 0);
    const altZ =
      1.15 +
      u * 1.32 +
      Math.sin(u * Math.PI * 1.15) * 0.26 +
      (isSnoutHead ? headLocalU * 0.44 : Math.sin(cylAng) * neckRad);

    // Mecha: 5.25-meter Twin-Rail Electromagnetic Orbital Sniper Cannon angled diagonally across right shoulder (`yaw = -0.31 rad`)!
    const railZ = -1.95 + u * 5.25;
    const railSpread = isCapacitorCoil ? 0.20 : 0.12 * (1 - u * 0.30) + 0.04;
    const railSpineX = 1.62 - u * 1.68; // Rear-right breech (+1.62) -> right shoulder (+0.95) -> front-center muzzle (-0.06)!
    const railSpineY = 4.18 + u * 0.56;
    const mechaX = railSpineX + side * railSpread;
    const mechaY = railSpineY + (idx % 2 === 0 ? 0.09 : -0.09) * (1 - u * 0.25);

    return {
      name: `BrachioNeckRail_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isMuzzleTip
        ? 'ionCannonBarrel'
        : isCapacitorCoil
          ? 'matrixTurbineRing'
          : isNasalDome
            ? 'helmetCrest'
            : u > 0.85
              ? 'chassisRailBeam'
              : idx % 2 === 0
                ? 'armorPlateTapered'
                : 'hydraulicOuterBarrel',
      matKey: isMuzzleTip || (isCapacitorCoil && u > 0.20)
        ? 'opticCyan'
        : idx % 3 === 0
          ? 'jungleAmber'
          : idx % 3 === 1
            ? 'dragonEmerald'
            : 'hydraulicBrass',
      baseScale: isCapacitorCoil ? [0.52, 0.52, 0.56] : [0.44, 0.42, 0.76],
      truckPos: [altX, altY, altZ],
      truckRot: [isSnoutHead ? 0.08 : -0.68 + u * 0.48, 0, 0],
      mechaPos: [mechaX, mechaY, railZ],
      mechaRot: [isCapacitorCoil ? Math.PI * 0.5 : -0.10, -0.31, 0],
      window: [0.26, 0.88],
      hingeArc: [0.32, 0.24, 0.18],
      spinRole: isMuzzleTip ? 'cannon_barrel' : i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: {
        gait,
        role: u > 0.88 ? 'head' : 'neck',
        side,
        limbIndex: 0,
        segU: u,
        pivot: [0, frontPivotY, frontZ],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `巨躯立堡·重胸甲`
  // Contoured elliptical sauropod barrel ribcage & withers hump -> Heavy artillery turret fortress torso + sealed turret ring (`y = 2.45..4.28m`)
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209;
    const isTurretRing = idx < 18;
    const ribBell = Math.sin(u * Math.PI); // Smooth barrel belly taper at pelvis & chest!
    const ringAng = ((idx % 8) / 8) * Math.PI;
    const slopeY = rearPivotY + u * (frontPivotY - rearPivotY) + Math.pow(u, 1.6) * 0.14;
    const barrelHalfW = 0.34 + ribBell * 0.54;
    const barrelHalfH = 0.28 + ribBell * 0.44;
    const altX = side * Math.sin(ringAng) * barrelHalfW;
    const altY = slopeY - 0.10 + Math.cos(ringAng) * barrelHalfH;
    const altZ = -1.14 + u * 2.38;

    const waistPinch = 0.78 + 0.22 * Math.sin(((idx % 9) / 8) * Math.PI);
    return {
      name: `BrachioFortressTorso_${i}`,
      isExteriorArmor: !isTurretRing && idx % 2 === 0,
      geoKind: idx === 0
        ? 'matrixCoreCrystal'
        : isTurretRing
          ? 'planetaryGear'
          : idx % 3 === 0
            ? 'armorPlatePauldron'
            : idx % 3 === 1
              ? 'armorPlateWide'
              : 'solidInnerHull',
      matKey: idx === 0
        ? 'opticCyan'
        : isTurretRing
          ? 'hydraulicBrass'
          : idx % 3 === 0
            ? 'jungleAmber'
            : idx % 3 === 1
              ? 'dragonEmerald'
              : 'darkGunmetal',
      baseScale: isTurretRing ? [0.52, 0.44, 0.52] : [0.66, 0.58, 0.64],
      truckPos: [altX, altY, altZ],
      truckRot: [-0.24, 0, side * (ringAng - Math.PI * 0.5) * 0.28],
      mechaPos: isTurretRing
        ? [
            Math.cos((i / 36) * Math.PI * 2) * 0.56,
            2.46,
            Math.sin((i / 36) * Math.PI * 2) * 0.48,
          ]
        : [
            side * (0.18 + (idx % 5) * 0.17) * waistPinch,
            2.52 + (idx % 9) * 0.20,
            -0.18 + (idx % 4) * 0.16,
          ],
      mechaRot: [isTurretRing ? 0 : 0.06, isTurretRing ? 0 : side * -0.14, 0],
      window: [0.22, 0.82],
      hingeArc: [side * 0.18, 0.16, 0.14],
      spinRole: idx === 1 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.95, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `前柱化臂·托炮架`
  // 3-segment articulated sauropod pillar forelegs (sloped scapula -> rear-flexed elbow -> columnar ulna -> 5-claw elephantine forefoot)
  // -> Sealed shoulder/elbow ball-servos + Both hands cradling & stabilizing the giant over-right-shoulder railgun!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const segU = (idx % 24) / 23;
    const uArm = idx / 239;
    const isForearm = uArm >= 0.48;
    const isJointServo = idx < 16 || (idx >= 112 && idx < 126);

    // 3-segment sauropod forelimb Z/Y articulation (no vertical stick legs!)
    let altLegX = side * legSpreadX + ((idx % 3) - 1) * 0.06;
    let altLegY: number;
    let altLegZ: number;
    let altRotX: number;
    if (segU < 0.42) {
      // Upper humerus sloping down and slightly backward to elbow
      const t = segU / 0.42;
      altLegY = frontPivotY * (1 - t) + 1.32 * t;
      altLegZ = frontZ + 0.14 * (1 - t) - 0.24 * t;
      altRotX = 0.34;
    } else if (segU < 0.84) {
      // Columnar radius/ulna angling forward from elbow to wrist pad
      const t = (segU - 0.42) / 0.42;
      altLegY = 1.32 * (1 - t) + 0.28 * t;
      altLegZ = frontZ - 0.24 * (1 - t) + 0.18 * t;
      altRotX = -0.36;
    } else {
      // Broad 5-clawed elephantine sauropod forefoot pad planted flush on ground
      const toeIdx = idx % 5;
      const toeAng = ((toeIdx - 2) / 2) * 0.55;
      altLegX = side * legSpreadX + Math.sin(toeAng) * 0.18;
      altLegY = 0.20;
      altLegZ = frontZ + 0.18 + Math.cos(toeAng) * 0.22;
      altRotX = Math.PI * 0.45;
    }

    // Right arm (`+1`) reaches forward under the barrel; Left arm (`-1`) reaches across chest to brace receiver!
    const mechaArmPos: [number, number, number] =
      side > 0
        ? [
            1.28 - uArm * 0.32 + ((idx % 3) - 1) * 0.07,
            4.38 - Math.sin(uArm * Math.PI) * 0.36 - uArm * 0.24,
            0.05 + uArm * 1.56,
          ]
        : [
            -1.14 + uArm * 1.68,
            4.34 - Math.sin(uArm * Math.PI) * 0.32 - uArm * 0.18,
            0.08 + uArm * 0.88,
          ];

    return {
      name: `BrachioCradleArm_${i}`,
      isExteriorArmor: !isJointServo && idx % 2 === 0,
      geoKind: isJointServo
        ? 'planetaryGear'
        : segU > 0.84
          ? 'clawToeSegment'
          : !isForearm
            ? 'armorPlatePauldron'
            : 'armorPlateShin',
      matKey: isJointServo
        ? 'hydraulicBrass'
        : segU > 0.84
          ? 'ivoryWhiteClearcoat'
          : idx % 3 === 0
            ? 'jungleAmber'
            : idx % 3 === 1
              ? 'hydraulicBrass'
              : 'darkGunmetal',
      baseScale: isJointServo ? [0.54, 0.54, 0.54] : [0.64, 0.60, 0.64],
      truckPos: [altLegX, altLegY, altLegZ],
      truckRot: [altRotX, 0, 0],
      mechaPos: mechaArmPos,
      mechaRot: [-0.85, side < 0 ? -0.68 : 0.12, side * 0.18],
      window: [0.24, 0.86],
      hingeArc: [side * 0.24, 0.18, 0.14],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU, pivot: [side * legSpreadX, frontPivotY, frontZ] },
      limbBinding: isForearm ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `龙尾抵地·止退犁`
  // Tapered counter-balancing sauropod tail -> Heavy diagonal ground-planted hydraulic recoil spade (`z = -0.55..-2.38, y = 2.28 -> 0.18`)!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const taper = 1.0 - u * 0.62;
    const tailSwayZ = -1.24 - u * 2.55;
    const tailCurveY = rearPivotY - 0.10 - u * 0.54 + Math.sin(u * Math.PI * 1.2) * 0.12;
    return {
      name: `BrachioRecoilSpade_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: u > 0.80 ? 'bumperBeam' : idx % 2 === 0 ? 'chassisRailBeam' : 'hydraulicOuterBarrel',
      matKey: u > 0.80 ? 'hazardStripeCoat' : idx % 3 === 0 ? 'dragonEmerald' : 'hydraulicBrass',
      baseScale: u > 0.80 ? [0.76, 0.48, 0.68] : [0.58 * taper + 0.22, 0.52 * taper + 0.22, 0.66],
      truckPos: [side * (0.34 * taper), tailCurveY, tailSwayZ],
      truckRot: [-0.16, 0, 0],
      mechaPos: [
        side * (0.28 + (u > 0.80 ? 0.36 : 0.12)),
        Math.max(0.18, 2.28 * (1 - u) + 0.18 * u),
        -0.52 - u * 1.88,
      ],
      mechaRot: [0.78, 0, 0],
      window: [0.20, 0.84],
      hingeArc: [side * 0.20, 0.16, -0.18],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, rearPivotY - 0.1, -1.24] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `后柱折膝·跪射姿`
  // 3-segment sauropod hindlegs (hip -> forward stifle knee -> rear hock -> 4-claw pes)
  // -> Sealed hip/knee ball-servos + Right knee planted on asphalt + Left leg forward lunge bow-stance!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.48;
    const isHipOrKneeServo = idx < 18 || (idx >= 134 && idx < 150);
    const tSeg = isShin ? (uLeg - 0.48) / 0.52 : uLeg / 0.48;

    // 3-segment sauropod hindleg Z/Y articulation (femur forward -> tibia backward -> pes forward!)
    let altX = side * legSpreadX + ((idx % 3) - 1) * 0.06;
    let altY: number;
    let altZ: number;
    let altRotX: number;
    if (uLeg < 0.42) {
      const t = uLeg / 0.42;
      altY = rearPivotY * (1 - t) + 1.04 * t;
      altZ = rearZ - 0.08 * (1 - t) + 0.26 * t; // Forward stifle knee!
      altRotX = -0.44;
    } else if (uLeg < 0.84) {
      const t = (uLeg - 0.42) / 0.42;
      altY = 1.04 * (1 - t) + 0.28 * t;
      altZ = rearZ + 0.26 * (1 - t) - 0.20 * t; // Rear hock!
      altRotX = 0.52;
    } else {
      const toeIdx = idx % 4;
      const toeAng = ((toeIdx - 1.5) / 1.5) * 0.48;
      altX = side * legSpreadX + Math.sin(toeAng) * 0.16;
      altY = 0.20;
      altZ = rearZ - 0.04 + Math.cos(toeAng) * 0.24;
      altRotX = Math.PI * 0.45;
    }

    let mx: number;
    let my: number;
    let mz: number;
    let mrx: number;
    if (side > 0) {
      // RIGHT LEG: Kneeling on asphalt!
      if (!isShin) {
        mx = 0.84 + ((idx % 3) - 1) * 0.08;
        my = 2.48 * (1 - tSeg) + 0.24 * tSeg;
        mz = -0.06 * (1 - tSeg) - 0.36 * tSeg;
        mrx = 0.15;
      } else {
        mx = 0.88 + ((idx % 3) - 1) * 0.08;
        my = 0.22 + (idx % 2) * 0.08;
        mz = -0.36 - tSeg * 1.08;
        mrx = Math.PI * 0.48;
      }
    } else {
      // LEFT LEG: Forward lunge bow-stance!
      if (!isShin) {
        mx = -0.84 + ((idx % 3) - 1) * 0.08;
        my = 2.48 * (1 - tSeg) + 1.76 * tSeg;
        mz = -0.06 + tSeg * 0.98;
        mrx = -0.92;
      } else {
        mx = -0.86 + ((idx % 3) - 1) * 0.08;
        my = Math.max(0.18, 1.76 * (1 - tSeg) + 0.18 * tSeg);
        mz = 0.92 + tSeg * 0.06;
        mrx = 0.05;
      }
    }

    return {
      name: isShin ? `ShinGreaveGuard_Brachio_${i}` : `BrachioKneelThigh_${i}`,
      isExteriorArmor: !isHipOrKneeServo && idx % 2 === 0,
      geoKind: isHipOrKneeServo
        ? 'planetaryGear'
        : uLeg > 0.88
          ? 'armorPlateBoot'
          : isShin
            ? 'armorPlateShin'
            : 'armorPlatePauldron',
      matKey: isHipOrKneeServo
        ? 'hydraulicBrass'
        : idx % 3 === 0
          ? 'jungleAmber'
          : idx % 3 === 1
            ? 'dragonEmerald'
            : 'darkGunmetal',
      baseScale: isHipOrKneeServo ? [0.56, 0.56, 0.56] : [0.68, 0.64, 0.68],
      truckPos: [altX, altY, altZ],
      truckRot: [altRotX, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [mrx, 0, 0],
      window: [0.16, 0.78],
      hingeArc: [side * 0.22, 0.16, -0.14],
      beastAnim: { gait, role: 'hindleg', side, limbIndex: 1, segU: uLeg, pivot: [side * legSpreadX, rearPivotY, rearZ] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `潜望测距盔·鹰眼`
  // Fire-control periscope sniper helm (`[-0.10, 4.76, +0.20]`) + drop-down right-eye cross-hair laser rangefinder (`BrachioRangefinder_*`)!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const idx = i; // 0..279
    const isRangefinder = idx < 64;
    const isPeriscope = idx >= 64 && idx < 112;
    const side = (idx % 2 === 0 ? -1 : 1) as -1 | 1;
    const u = (idx % 64) / 63;

    if (isRangefinder) {
      const ang = (idx / 64) * Math.PI * 2;
      return {
        name: `BrachioRangefinder_${i}`,
        isExteriorArmor: false,
        geoKind: idx % 4 === 0 ? 'ocularIrisRing' : 'chromeLouverBar',
        matKey: idx % 2 === 0 ? 'opticCyan' : 'hydraulicBrass',
        baseScale: [0.34, 0.34, 0.42],
        truckPos: [0, 1.95, 0.45],
        truckRot: [0, 0, 0],
        mechaPos: [0.14 + Math.cos(ang) * 0.16, 4.76 + Math.sin(ang) * 0.16, 0.56],
        mechaRot: [0, 0, ang],
        window: [0.58, 0.96],
        hingeArc: [0, -0.35, 0.22],
        limbBinding: 'head',
      };
    }

    if (isPeriscope) {
      const pU = (idx - 64) / 47;
      return {
        name: `BrachioPeriscopeMast_${i}`,
        isExteriorArmor: true,
        geoKind: pU > 0.75 ? 'opticVisorStrip' : 'hydraulicOuterBarrel',
        matKey: pU > 0.75 ? 'opticCyan' : 'brushedTitanium',
        baseScale: [0.36, 0.48, 0.38],
        truckPos: [0, 1.92, 0.38],
        truckRot: [0, 0, 0],
        mechaPos: [-0.34, 4.95 + pU * 0.62, 0.18 + (pU > 0.75 ? 0.18 : 0)],
        mechaRot: [0, 0, 0],
        window: [0.54, 0.94],
        hingeArc: [-0.18, 0.24, 0.12],
        limbBinding: 'head',
      };
    }

    return {
      name: `BrachioSniperHelm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx === 112 ? 'opticVisorStrip' : idx === 113 ? 'planetaryGear' : idx % 3 === 0 ? 'helmetDome' : 'battlemaskPlate',
      matKey: idx === 112 ? 'opticCyan' : idx === 113 ? 'hydraulicBrass' : idx % 3 === 0 ? 'jungleAmber' : 'brushedTitanium',
      baseScale: idx === 113 ? [0.50, 0.42, 0.50] : [0.46, 0.46, 0.48],
      truckPos: [side * 0.16, 1.90, 0.32 + u * 0.22],
      truckRot: [0, 0, 0],
      mechaPos: idx === 113
        ? [-0.10, 4.46, 0.18]
        : [-0.10 + side * (0.14 + (idx % 3) * 0.08), 4.62 + (idx % 4) * 0.11, 0.16 + (idx % 3) * 0.12],
      mechaRot: [0, 0, 0],
      window: [0.52, 0.95],
      hingeArc: [side * 0.14, 0.22, 0.14],
      limbBinding: 'head',
    };
  });

  return makeBrachiosaurusBody(col.finalize());
}

// ============================================================================
// 2. STEGOSAURUS (`j_stegosaurus` — 14 Dorsal Plates <-> Samurai Blade-Halo & Iaido Great-Tachi)
// ============================================================================
export function buildStegosaurus2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'sauropod_quad';
  const frontPivotY = 1.48;
  const rearPivotY = 1.84;
  const legSpreadX = 0.84;
  const frontZ = 1.08;
  const rearZ = -1.08;

  // GROUP 1 (`windshield_matrix`, 360): `低伏龙首·护心镜`
  // Sculpted low-slung parrot-beak Stegosaurus skull & gular scutes -> 360° Samurai Domaru lamellar cuirass & blazing chest mirror!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const isMirrorCore = idx < 26;
    const isBeakTip = idx >= 26 && idx < 64;
    const isGularScute = idx >= 64 && idx < 104;

    // Dino: Narrow elongated low-held Stegosaurus skull (`z = 1.28..2.68, y = 0.94..1.44`) + keratin beak + throat osteoderm scutes!
    let tx: number;
    let ty: number;
    let tz: number;
    let tRot: [number, number, number];
    if (isMirrorCore) {
      // Cranial roof, supraorbital brow ridges & amber eyes
      const cU = idx / 25;
      tx = side * (0.14 + (idx % 3) * 0.06);
      ty = 1.30 + (1 - cU) * 0.14;
      tz = 1.62 + cU * 0.56;
      tRot = [0.18, side * 0.10, 0];
    } else if (isBeakTip) {
      // Narrow toothless horny parrot-beak & cheek tooth-rows
      const bU = (idx - 26) / 37;
      const isLowerBeak = idx % 2 === 1;
      tx = side * (0.18 * (1 - bU * 0.62));
      ty = (isLowerBeak ? 1.04 : 1.20) - bU * 0.10;
      tz = 2.08 + bU * 0.60;
      tRot = [isLowerBeak ? 0.28 : 0.16, side * 0.08, 0];
    } else if (isGularScute) {
      // Iconic Stegosaurus ventral throat armor scutes (`喉部骨质鳞甲`) along low neck!
      const gU = (idx - 64) / 39;
      const ringAng = ((idx % 5) / 4) * Math.PI - Math.PI * 0.5;
      tx = side * (0.16 + Math.cos(ringAng) * 0.18);
      ty = 1.02 + (1 - gU) * 0.24 + Math.sin(ringAng) * 0.08;
      tz = 1.18 + gU * 0.88;
      tRot = [0.22, side * 0.14, side * -0.18];
    } else {
      // Cervical neck plates & shoulder-collar transition
      const nU = (idx - 104) / 75;
      const phi = ((idx % 6) / 6) * Math.PI;
      tx = side * (0.20 + Math.sin(phi) * 0.26 * (1 - nU * 0.35));
      ty = 1.26 + Math.cos(phi) * 0.22 + (1 - nU) * 0.24;
      tz = 1.05 + nU * 0.68;
      tRot = [0.20, side * 0.12, 0];
    }

    // Mecha: Full 360° Crimson-and-Brass Samurai `Domaru` Cuirass (`y = 2.94..4.18, x = ±0.88, z = -0.38..+0.54`) + Glowing `护心镜` Mirror!
    let mx: number;
    let my: number;
    let mz: number;
    let mRot: [number, number, number];
    if (isMirrorCore) {
      const mAng = (idx / 26) * Math.PI * 2;
      const mRad = idx < 6 ? 0.10 : 0.26 + (idx % 2) * 0.08;
      mx = side * Math.abs(Math.cos(mAng)) * mRad;
      my = 3.68 + Math.sin(mAng) * mRad;
      mz = 0.52 + (idx < 6 ? 0.06 : 0);
      mRot = [0.10, side * -0.08, mAng * 0.25];
    } else {
      const cIdx = idx - 26; // 0..153 -> 14 azimuthal columns x 11 lamellar tiers around 360° chest!
      const tier = Math.floor(cIdx / 14); // 0..10
      const colAz = cIdx % 14; // 0..13
      const az = (colAz / 13) * Math.PI; // 0 (front sternum) -> PI (dorsal backplate)
      const tierFrac = tier / 10;
      const rx = 0.62 + tierFrac * 0.26;
      const rz = 0.44 + Math.sin(tierFrac * Math.PI) * 0.06;
      mx = side * Math.sin(az) * rx + (colAz === 0 || colAz === 13 ? side * 0.12 : 0);
      my = 2.94 + tierFrac * 1.24;
      mz = Math.cos(az) * rz + 0.06;
      mRot = [0.12 * Math.cos(az), side * (-0.18 * Math.sin(az)), side * -0.06];
    }

    return {
      name: isMirrorCore ? `StegoSamuraiChestMirror_${i}` : `StegoLowSkullDomaru_${i}`,
      isExteriorArmor: !isMirrorCore && idx % 2 === 0,
      geoKind:
        i === 0
          ? 'matrixTurbineRing'
          : isMirrorCore
            ? idx < 6
              ? 'matrixCoreCrystal'
              : 'ocularIrisRing'
            : isBeakTip
              ? 'armorPlateTapered'
              : idx % 4 === 0
                ? 'armorPlatePauldron'
                : 'armorPlateWide',
      matKey: isMirrorCore
        ? idx === 0
          ? 'energonOrange'
          : idx < 8
            ? 'hydraulicBrass'
            : 'amberSolarTranslucent'
        : idx % 4 === 0
          ? 'hydraulicBrass'
          : idx % 3 === 0
            ? 'brushedTitanium'
            : 'crimsonClearcoat',
      baseScale: isMirrorCore ? [0.52, 0.52, 0.42] : [0.56, 0.46, 0.56],
      truckPos: [tx, ty, tz],
      truckRot: tRot,
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.22, 0.84],
      hingeArc: [side * 0.18, 0.18, 0.15],
      spinRole: i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, frontPivotY - 0.08, 1.15] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `菱形背板·浮游剑阵`
  // 14 Sculpted Diamond-Pentagonal Dorsal Plates (`14 * 30 = 420` parts!) -> 14 Floating Funnel-Swords in a 2.42m Cyber Halo!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const plateIdx = i % 14; // 0..13 -> 14 distinct giant pentagonal plates!
    const subIdx = Math.floor(i / 14); // 0..29 parts per floating sword-plate!
    const side = (plateIdx % 2 === 0 ? -1 : 1) as -1 | 1;
    const uSpine = plateIdx / 13;
    // 10 longitudinal tiers x 3 lateral facets per plate -> true wide diamond/pentagonal blade silhouette!
    const bladeTier = Math.floor(subIdx / 3); // 0..9
    const bladeCol = (subIdx % 3) - 1; // -1 (leading bevel), 0 (vascular spine), +1 (trailing bevel)
    const uBlade = bladeTier / 9; // 0 = base hilt -> 0.55 = widest pentagon flare -> 1.0 = sharp sword apex!
    const pentagonFlare = uBlade < 0.56 ? 0.35 + (uBlade / 0.56) * 0.65 : Math.max(0.14, 1.0 - ((uBlade - 0.56) / 0.44) * 0.86);

    // Alt: Twin staggered rows of giant pentagonal vascular radiator plates arching over Stegosaurus's curved spine!
    const archY = 1.86 + Math.sin(uSpine * Math.PI) * 0.82;
    const pScale = 0.68 + Math.sin(uSpine * Math.PI) * 0.52;
    const altPos: [number, number, number] = [
      side * (0.20 + Math.abs(bladeCol) * 0.03),
      archY + uBlade * 0.94 * pScale,
      1.26 - uSpine * 2.62 + bladeCol * 0.18 * pentagonFlare * pScale,
    ];

    // Mecha: 14 Floating Funnel-Swords arranged radially in a majestic circular halo (`[0, 4.18, -0.78]`, radius `1.22 -> 2.42m`)!
    const theta = (plateIdx / 14) * Math.PI * 2;
    const rad = 1.22 + uBlade * 1.20;
    const tangX = -Math.sin(theta);
    const tangY = Math.cos(theta);
    const bladeHalfW = 0.14 * pentagonFlare;
    const mechaPos: [number, number, number] = [
      Math.cos(theta) * rad + tangX * bladeCol * bladeHalfW,
      4.18 + Math.sin(theta) * rad + tangY * bladeCol * bladeHalfW,
      -0.78 - (bladeCol === 0 ? 0.03 : 0),
    ];

    const isHilt = bladeTier === 0;
    const isTip = bladeTier >= 8;
    return {
      name: `StegoHaloBlade_${plateIdx}_${subIdx}`,
      isExteriorArmor: true,
      geoKind: isHilt
        ? 'planetaryGear'
        : isTip
          ? 'pointedKneeSpire'
          : bladeCol === 0
            ? 'chassisRailBeam'
            : 'energonBlade',
      matKey: isHilt
        ? 'hydraulicBrass'
        : bladeCol !== 0 || isTip
          ? 'amberSolarTranslucent'
          : bladeTier % 2 === 0
            ? 'energonOrange'
            : 'crimsonClearcoat',
      baseScale: [
        Math.max(0.28, 0.36 * pentagonFlare + 0.14),
        Math.max(0.32, 0.64 * pScale),
        Math.max(0.28, 0.52 * pScale),
      ],
      truckPos: altPos,
      truckRot: [0.12, 0, side * -0.15],
      mechaPos,
      mechaRot: [0, 0, theta - Math.PI * 0.5],
      window: [0.24, 0.88],
      hingeArc: [Math.cos(theta) * 0.38, Math.sin(theta) * 0.38, -0.26],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: uSpine, pivot: [0, 1.72, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `脊槽导轨·光轮环`
  // Dorsal rail slots + 3-segment bowed forelegs -> Anchored Halo Emitter Ring + Sode Samurai Arms gripping left-hip Great-Tachi!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const isHaloRing = idx < 52;

    if (isHaloRing) {
      const isAnchorPylon = idx < 10; // Bridges dorsal backplate (`z=-0.34`) to halo ring (`z=-0.56`) with zero air-gap!
      const ang = ((i - 20) / 84) * Math.PI * 2;
      const pylonU = idx / 9;
      return {
        name: `StegoDorsalHaloRail_${i}`,
        isExteriorArmor: true,
        geoKind: isAnchorPylon
          ? idx % 2 === 0
            ? 'planetaryGear'
            : 'chassisRailBeam'
          : i % 4 === 0
            ? 'matrixTurbineRing'
            : 'chassisRailBeam',
        matKey: i % 3 === 0 ? 'energonOrange' : idx % 2 === 0 ? 'hydraulicBrass' : 'darkGunmetal',
        baseScale: isAnchorPylon ? [0.54, 0.48, 0.54] : [0.42, 0.42, 0.48],
        truckPos: [side * 0.24, 1.82 + Math.sin((idx / 51) * Math.PI) * 0.72, 1.22 - (idx / 51) * 2.52],
        truckRot: [0, 0, 0],
        mechaPos: isAnchorPylon
          ? [side * (0.24 + pylonU * 0.36), 3.72 + pylonU * 0.46, -0.32 - pylonU * 0.24]
          : [Math.cos(ang) * 1.14, 4.18 + Math.sin(ang) * 1.14, -0.56],
        mechaRot: isAnchorPylon ? [0.28, 0, side * -0.45] : [0, 0, ang],
        window: [0.28, 0.86],
        hingeArc: [side * 0.24, 0.20, -0.18],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: idx / 51, pivot: [0, 1.72, 0] },
        limbBinding: 'torso',
      };
    }

    // 3-Segment Bowed Stegosaur Forelegs (`role: 'foreleg'`) -> Samurai `Ō-sode` Shoulders & Two-Handed Left-Hip Iaido Arms!
    const armIdx = idx - 52; // 0..187
    const segU = (armIdx % 24) / 23;
    const uArm = armIdx / 187;
    const ringPhi = ((armIdx % 4) / 4) * Math.PI * 2;

    // 3-Segment Foreleg in Dino Mode: Shoulder `[±0.82, 1.48, +1.08]` -> Bowed Elbow `[±0.94, 0.90, +0.78]` -> Wrist `[±0.86, 0.38, +1.18]` -> 5-Toed Hoof `[±0.86, 0.20, +1.38]`!
    let fx: number;
    let fy: number;
    let fz: number;
    let fPitch: number;
    if (segU < 0.44) {
      const w = segU / 0.44;
      fx = side * (0.82 + w * 0.12) + Math.cos(ringPhi) * 0.12;
      fy = frontPivotY * (1 - w) + 0.90 * w;
      fz = frontZ * (1 - w) + 0.78 * w + Math.sin(ringPhi) * 0.12;
      fPitch = 0.48;
    } else if (segU < 0.82) {
      const w = (segU - 0.44) / 0.38;
      fx = side * (0.94 - w * 0.08) + Math.cos(ringPhi) * 0.10;
      fy = 0.90 * (1 - w) + 0.38 * w;
      fz = 0.78 * (1 - w) + 1.18 * w + Math.sin(ringPhi) * 0.10;
      fPitch = -0.62;
    } else {
      const w = (segU - 0.82) / 0.18;
      const toeSpread = ((armIdx % 5) - 2) * 0.08;
      fx = side * 0.86 + toeSpread;
      fy = Math.max(0.18, 0.38 * (1 - w) + 0.20 * w);
      fz = 1.18 + w * 0.22;
      fPitch = 0.15;
    }

    // Mecha: Sealed `planetaryGear` Shoulder Ball-Servos (`uArm < 0.12`) + Layered `Ō-sode` Shields (`0.12..0.38`) + Elbow Servos + Forearms reaching Left Hip!
    const isShoulderServo = uArm < 0.11;
    const isElbowServo = uArm >= 0.46 && uArm < 0.54;
    let armPos: [number, number, number];
    if (isShoulderServo) {
      armPos = [side * (0.86 + (armIdx % 2) * 0.14), 3.96 + ((armIdx % 3) - 1) * 0.06, 0.06];
    } else if (side < 0) {
      // Left arm reaches down to grip the left-hip Great-Tachi scabbard mouth (`[-0.94, 2.58, +0.36]`)
      armPos = [
        -1.08 + uArm * 0.14 + Math.cos(ringPhi) * 0.09,
        4.04 - uArm * 1.46,
        0.04 + uArm * 0.34 + Math.sin(ringPhi) * 0.08,
      ];
    } else {
      // Right arm crosses decisively in front of the Domaru cuirass to grip the left-hip Great-Tachi hilt (`[-0.84, 2.66, +0.48]`)!
      armPos = [
        1.08 - uArm * 1.92,
        4.04 - uArm * 1.38,
        0.10 + Math.sin(uArm * Math.PI) * 0.52 + uArm * 0.38,
      ];
    }

    return {
      name: `StegoSamuraiSodeArm_${i}`,
      isExteriorArmor: !isShoulderServo && !isElbowServo && armIdx % 2 === 0,
      geoKind:
        isShoulderServo || isElbowServo
          ? 'planetaryGear'
          : segU >= 0.84
            ? 'clawToeSegment'
            : uArm < 0.38
              ? 'armorPlatePauldron'
              : 'armorPlateShin',
      matKey:
        isShoulderServo || isElbowServo
          ? 'hydraulicBrass'
          : armIdx % 3 === 0
            ? 'crimsonClearcoat'
            : armIdx % 3 === 1
              ? 'hydraulicBrass'
              : 'brushedTitanium',
      baseScale: isShoulderServo || isElbowServo ? [0.58, 0.54, 0.58] : [0.60, 0.56, 0.58],
      truckPos: [fx, fy, fz],
      truckRot: [fPitch, 0, 0],
      mechaPos: armPos,
      mechaRot: [-0.48, side > 0 ? 0.78 : -0.18, side * 0.24],
      window: [0.26, 0.86],
      hingeArc: [side * 0.24, 0.18, 0.14],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU, pivot: [side * legSpreadX, frontPivotY, frontZ] },
      limbBinding: uArm >= 0.5 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `四刺龙尾·狼牙太刀`
  // 4-Spiked Thagomizer Tail -> Wolf-Fang Spiked Great-Tachi with Tsuba Guard held reverse-grip at left hip!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179; // 0 = hilt at left hip -> 1 = curved Ōdachi tip behind left flank!
    const isTsubaGuard = idx >= 20 && idx < 32;
    // 4 distinct paired long Thagomizer spikes (`u > 0.62`, 2 pairs x left/right = 4 iconic spikes!)
    const isThagomizerSpike = idx >= 116 && idx % 6 < 2;
    const tubePhi = ((idx % 4) / 4) * Math.PI * 2;
    const tailR = 0.28 * (1 - u * 0.65);

    return {
      name: `StegoGreatTachi_${i}`,
      isExteriorArmor: true,
      geoKind: isTsubaGuard
        ? 'ocularIrisRing'
        : isThagomizerSpike
          ? 'pointedKneeSpire'
          : u > 0.18
            ? 'energonBlade'
            : 'hydraulicOuterBarrel',
      matKey: isTsubaGuard
        ? 'hydraulicBrass'
        : isThagomizerSpike
          ? idx % 2 === 0
            ? 'mirrorChrome'
            : 'energonOrange'
          : u > 0.20
            ? idx % 3 === 0
              ? 'energonOrange'
              : 'mirrorChrome'
            : 'hydraulicBrass',
      baseScale: isTsubaGuard
        ? [0.54, 0.32, 0.54]
        : isThagomizerSpike
          ? [0.44, 1.04, 0.44]
          : [0.36, 0.68, 0.48],
      truckPos: [
        isThagomizerSpike ? side * 0.72 : side * (tailR + Math.abs(Math.cos(tubePhi)) * 0.08),
        rearPivotY - 0.10 - u * 0.40 + Math.sin(u * Math.PI) * 0.14 + (isThagomizerSpike ? 0.34 : Math.sin(tubePhi) * tailR * 0.6),
        -1.18 - u * 2.62,
      ],
      truckRot: [isThagomizerSpike ? -0.25 : 0.08, 0, isThagomizerSpike ? side * -0.96 : 0],
      mechaPos: [
        -0.86 - u * 1.88 + (isThagomizerSpike ? side * 0.22 : isTsubaGuard ? side * 0.14 : 0),
        2.64 + u * 0.96 + Math.sin(u * Math.PI) * 0.24 + (isThagomizerSpike ? 0.28 : 0),
        0.48 - u * 2.08,
      ],
      mechaRot: [-0.88, -0.82, 0.42],
      window: [0.24, 0.90],
      hingeArc: [-0.32, 0.22, -0.22],
      spinRole: i === 358 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, rearPivotY - 0.1, -1.18] },
      limbBinding: 'forearm_l',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `粗壮四足·武士胫甲`
  // Arched Stegosaur Barrel-Ribcage + Taller 3-Segment Hindlegs -> Sealed Samurai `Kusazuri` Waist-Skirt + Deep Iaido Half-Squat Greaves!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289

    // First 76 pairs (152 parts): Arched Stegosaur Barrel Ribcage (Dino) <-> 360° Sealed Samurai Obi Belt & 6-Panel Kusazuri Tasset Skirt (`y = 2.16..3.06m`)!
    if (idx < 76) {
      const wU = idx / 75;
      const az = ((idx % 12) / 11) * Math.PI; // 0 (front) -> PI (back)
      const isHipServo = idx < 12;
      // Dino arched barrel torso (`z = -1.06..+1.08, y = 1.12..2.06`)
      const bRx = 0.68 + Math.sin(wU * Math.PI) * 0.22;
      const bRy = 0.48 + Math.sin(wU * Math.PI) * 0.16;
      const tx = side * Math.sin(az) * bRx;
      const ty = 1.48 + Math.cos(az) * bRy + (1 - wU) * 0.16;
      const tz = rearZ + wU * (frontZ - rearZ);

      // Mecha sealed Obi waist + flaring Kusazuri tasset plates bridging Domaru (`y=2.94m`) & half-squat thighs (`y=2.32m`)!
      const tier = Math.floor(idx / 12); // 0..6
      const tierFrac = tier / 6; // 0 = lower Kusazuri skirt (`y=2.16m`), 1 = upper Obi waist seal (`y=3.06m`)
      const mRx = 0.78 - tierFrac * 0.16;
      const mRz = 0.48 - tierFrac * 0.08;
      const mx = isHipServo ? side * 0.64 : side * Math.sin(az) * mRx + (az < 0.25 || az > 2.88 ? side * 0.12 : 0);
      const my = isHipServo ? 2.34 + (idx % 3) * 0.10 : 2.16 + tierFrac * 0.90;
      const mz = isHipServo ? -0.02 : Math.cos(az) * mRz + 0.04;

      return {
        name: `StegoKusazuriThigh_${i}`,
        isExteriorArmor: !isHipServo,
        geoKind: isHipServo ? 'planetaryGear' : tier >= 5 ? 'bumperBeam' : 'armorPlateTapered',
        matKey: isHipServo ? 'hydraulicBrass' : idx % 3 === 0 ? 'crimsonClearcoat' : idx % 2 === 0 ? 'hydraulicBrass' : 'carbonStealth',
        baseScale: isHipServo ? [0.60, 0.56, 0.60] : [0.62, 0.52, 0.58],
        truckPos: [tx, Math.max(0.24, ty), tz],
        truckRot: [0.08, 0, 0],
        mechaPos: [mx, my, mz],
        mechaRot: [(1 - tierFrac) * 0.26 * Math.cos(az), side * -0.14, side * -(1 - tierFrac) * 0.22 * Math.sin(az)],
        window: [0.18, 0.80],
        hingeArc: [side * 0.20, 0.16, 0.12],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: wU, pivot: [0, 1.62, 0] },
        limbBinding: 'torso',
      };
    }

    // Remaining 214 pairs (428 parts): Taller 3-Segment Stegosaurus Hindlegs (`role: 'hindleg'`) -> Deep Iaido Half-Squat Samurai Legs!
    const legIdx = idx - 76; // 0..213
    const uLeg = legIdx / 213;
    const isShin = uLeg >= 0.46;
    const isKneeServo = uLeg >= 0.42 && uLeg < 0.50;
    const tSeg = isShin ? (uLeg - 0.46) / 0.54 : uLeg / 0.46;
    const tubePhi = ((legIdx % 4) / 4) * Math.PI * 2;

    // Dino 3-Segment Taller Hindleg: Hip `[±0.86, 1.84, -1.08]` -> Forward Stifle `[±0.94, 1.16, -0.70]` -> Rear Hock `[±0.88, 0.54, -1.32]` -> 3-Toed Pes `[±0.88, 0.20, -1.02]`!
    let hx: number;
    let hy: number;
    let hz: number;
    let hPitch: number;
    if (uLeg < 0.42) {
      const w = uLeg / 0.42;
      hx = side * (0.86 + w * 0.08) + Math.cos(tubePhi) * 0.13;
      hy = rearPivotY * (1 - w) + 1.16 * w;
      hz = rearZ * (1 - w) + -0.70 * w + Math.sin(tubePhi) * 0.13;
      hPitch = -0.52;
    } else if (uLeg < 0.80) {
      const w = (uLeg - 0.42) / 0.38;
      hx = side * (0.94 - w * 0.06) + Math.cos(tubePhi) * 0.11;
      hy = 1.16 * (1 - w) + 0.54 * w;
      hz = -0.70 * (1 - w) + -1.32 * w + Math.sin(tubePhi) * 0.11;
      hPitch = 0.72;
    } else {
      const w = (uLeg - 0.80) / 0.20;
      const toeOff = ((legIdx % 3) - 1) * 0.11;
      hx = side * 0.88 + toeOff;
      hy = Math.max(0.18, 0.54 * (1 - w) + 0.20 * w);
      hz = -1.32 * (1 - w) + -0.98 * w;
      hPitch = -0.45;
    }

    const mx = side * (isShin ? 0.94 - tSeg * 0.06 : 0.64 + tSeg * 0.30) + Math.cos(tubePhi) * 0.09;
    const my = isShin ? Math.max(0.18, 1.28 * (1 - tSeg) + 0.20 * tSeg) : 2.34 * (1 - tSeg) + 1.28 * tSeg;
    const mz = isShin
      ? 0.46 - tSeg * 0.34 + Math.sin(tubePhi) * 0.09
      : -0.02 + tSeg * 0.48 + (side < 0 ? 0.14 : -0.10);

    return {
      name: isShin ? `ShinGreaveGuard_Stego_${i}` : `StegoKusazuriThigh_${i}`,
      isExteriorArmor: !isKneeServo && legIdx % 2 === 0,
      geoKind: isKneeServo
        ? legIdx % 2 === 0
          ? 'planetaryGear'
          : 'pointedKneeSpire'
        : uLeg > 0.86
          ? 'armorPlateBoot'
          : isShin
            ? 'armorPlateShin'
            : 'armorPlatePauldron',
      matKey: isKneeServo
        ? 'hydraulicBrass'
        : legIdx % 3 === 0
          ? 'brushedTitanium'
          : legIdx % 3 === 1
            ? 'crimsonClearcoat'
            : 'hydraulicBrass',
      baseScale: uLeg > 0.86 ? [0.72, 0.52, 0.78] : [0.64, 0.60, 0.64],
      truckPos: [hx, hy, hz],
      truckRot: [hPitch, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [isShin ? 0.32 : -0.46, 0, side * 0.12],
      window: [0.16, 0.78],
      hingeArc: [side * 0.22, 0.16, -0.14],
      beastAnim: { gait, role: 'hindleg', side, limbIndex: 1, segU: uLeg, pivot: [side * legSpreadX, rearPivotY, rearZ] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `斗笠剑鬼盔·居合`
  // Sealed Neck Collar + Oni Menpō Sword-Demon Mask + Wide Conical Cyber Ronin Kasa Straw-Hat (`r = 0.88m`)!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const isKasaHat = i < 168;
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    if (isKasaHat) {
      const ringAng = (i / 168) * Math.PI * 2;
      const radFrac = ((i % 12) + 1) / 12;
      const rBrim = radFrac * 0.88;
      return {
        name: `StegoRoninKasaBrim_${i}`,
        isExteriorArmor: true,
        geoKind: radFrac < 0.2 ? 'helmetDome' : 'armorWingFin',
        matKey: radFrac > 0.82 ? 'amberSolarTranslucent' : i % 2 === 0 ? 'carbonStealth' : 'hydraulicBrass',
        baseScale: [0.46, 0.26, 0.54],
        truckPos: [side * 0.18, 1.56, 0.28 + radFrac * 0.24],
        truckRot: [0, 0, 0],
        mechaPos: [Math.cos(ringAng) * rBrim, 4.88 - radFrac * 0.30, 0.14 + Math.sin(ringAng) * rBrim],
        mechaRot: [0.28, -ringAng, 0],
        window: [0.54, 0.96],
        hingeArc: [Math.cos(ringAng) * 0.22, 0.28, Math.sin(ringAng) * 0.22],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.25, pivot: [0, 1.62, 0.28] },
        limbBinding: 'head',
      };
    }

    const hIdx = i - 168; // 0..111
    const isNeckSeal = hIdx < 20;
    const isOptic = hIdx >= 20 && hIdx < 28;
    const isOniFang = hIdx >= 28 && hIdx < 40;
    return {
      name: `StegoSwordDemonMask_${i}`,
      isExteriorArmor: !isNeckSeal && hIdx % 2 === 0,
      geoKind: isNeckSeal
        ? 'planetaryGear'
        : isOptic
          ? 'opticVisorStrip'
          : isOniFang
            ? 'clawToeSegment'
            : hIdx % 2 === 0
              ? 'helmetDome'
              : 'battlemaskPlate',
      matKey: isNeckSeal
        ? 'hydraulicBrass'
        : isOptic
          ? 'energonOrange'
          : isOniFang
            ? 'mirrorChrome'
            : hIdx % 2 === 0
              ? 'crimsonClearcoat'
              : 'carbonStealth',
      baseScale: isNeckSeal ? [0.52, 0.44, 0.52] : [0.44, 0.44, 0.46],
      truckPos: [side * 0.16, 1.48, 0.22],
      truckRot: [0, 0, 0],
      mechaPos: isNeckSeal
        ? [side * (0.12 + (hIdx % 3) * 0.06), 4.18 + (hIdx % 3) * 0.08, 0.10]
        : [
            side * (isOniFang ? 0.18 : 0.14 + (hIdx % 3) * 0.06),
            isOniFang ? 4.38 : 4.38 + (hIdx % 4) * 0.08,
            0.16 + (isOptic ? 0.24 : isOniFang ? 0.28 : 0.08),
          ],
      mechaRot: [0.16, 0, isOniFang ? side * -0.25 : 0],
      window: [0.52, 0.95],
      hingeArc: [side * 0.14, 0.20, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.25, pivot: [0, 1.62, 0.22] },
      limbBinding: isNeckSeal ? 'torso' : 'head',
    };
  });

  return finishStegosaurus(col.finalize());
}

// ============================================================================
// 3. TRICERATOPS (`j_triceratops` — 3-Horn Frill <-> 40° Spartan Tower-Shield & Spiral Drill-Lance)
// ============================================================================
export function buildTriceratops2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'sauropod_quad';
  const frontPivotY = 1.56;
  const rearPivotY = 1.72;
  const legSpreadX = 0.86;
  const frontZ = 1.08;
  const rearZ = -1.06;
  const spartanYaw = -0.68; // 40° side-bladed Spartan phalanx angle (left shoulder forward!)

  // GROUP 1 (`windshield_matrix`, 360): `巨型颈盾·左臂塔盾`
  // Scalloped ceratopsian skull frill with epoccipital rim spikes -> Detaches onto left forearm as a massive 3-spiked Spartan Tower Shield!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const colIdx = idx % 12; // 0..11 across shield width
    const rowIdx = Math.floor(idx / 12); // 0..14 along shield height (2.28m -> 4.82m)
    const uX = (colIdx / 11) * 2 - 1; // -1..+1
    const uY = rowIdx / 14; // 0..1
    const isTopThreeSpike = rowIdx === 14 && (colIdx === 1 || colIdx === 5 || colIdx === 10);
    const isEpoccipitalRim = rowIdx >= 12 && colIdx % 2 === 0;
    const angFrill = ((idx % 30) / 29) * Math.PI * 0.64;
    const frillRad = 0.84 + (rowIdx / 14) * 0.34;

    return {
      name: `TriceraTowerShield_${i}`,
      isExteriorArmor: true,
      geoKind: isTopThreeSpike || isEpoccipitalRim
        ? 'pointedKneeSpire'
        : rowIdx % 3 === 0
          ? 'armorPlatePauldron'
          : 'armorPlateWide',
      matKey: isTopThreeSpike || isEpoccipitalRim
        ? 'ivoryWhiteClearcoat'
        : rowIdx >= 10 || colIdx < 2 || colIdx > 9
          ? 'triPatinatedBronze'
          : rowIdx === 3 || rowIdx === 8
            ? 'brushedTitanium'
            : 'triTemperedBlue',
      baseScale: isTopThreeSpike
        ? [0.58, 1.05, 0.58]
        : isEpoccipitalRim
          ? [0.42, 0.64, 0.44]
          : [0.64, 0.56, 0.48],
      truckPos: [
        side * (0.16 + Math.sin(angFrill) * frillRad),
        1.72 + Math.cos(angFrill) * (frillRad * 0.88),
        1.38 - Math.cos(angFrill) * 0.32 + (rowIdx % 3) * 0.12,
      ],
      truckRot: [-0.38, side * 0.28, side * -angFrill * 0.48],
      mechaPos: [
        -0.44 + uX * 0.86 * (side < 0 ? 1 : 0.92),
        2.28 + uY * 2.52 + (isTopThreeSpike ? 0.34 : 0),
        0.98 - Math.abs(uX) * 0.18,
      ],
      mechaRot: [-0.08, -0.24, 0],
      window: [0.24, 0.88],
      hingeArc: [-0.34, 0.22, 0.24],
      spinRole: i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.82, pivot: [0, 1.62, 1.25] },
      limbBinding: 'forearm_l',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `厚重肩胛·冲锋胸铠`
  // Contoured barrel ceratopsian ribcage & muscular withers -> 40° side-turned Spartan phalanx juggernaut cuirass + sealed waist turret!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209;
    const isWaistServo = idx < 16;
    const ribBell = Math.sin(u * Math.PI);
    const ringAng = ((idx % 8) / 8) * Math.PI;
    const altX = side * Math.sin(ringAng) * (0.36 + ribBell * 0.56);
    const altY = 1.46 + Math.cos(ringAng) * (0.28 + ribBell * 0.44) + Math.sin(u * Math.PI) * 0.12;
    const altZ = -1.12 + u * 2.38;

    const waistPinch = 0.76 + 0.24 * Math.sin(((idx % 8) / 7) * Math.PI);
    const lx = side * (0.20 + (idx % 5) * 0.16) * waistPinch;
    const lz = -0.14 + (idx % 4) * 0.14;
    const rotX = lx * Math.cos(spartanYaw) + lz * Math.sin(spartanYaw);
    const rotZ = -lx * Math.sin(spartanYaw) + lz * Math.cos(spartanYaw);

    return {
      name: `TriceraPhalanxCuirass_${i}`,
      isExteriorArmor: !isWaistServo && idx % 2 === 0,
      geoKind: isWaistServo
        ? 'planetaryGear'
        : idx % 3 === 0
          ? 'armorPlatePauldron'
          : idx % 3 === 1
            ? 'armorPlateWide'
            : 'solidInnerHull',
      matKey: isWaistServo
        ? 'triPatinatedBronze'
        : idx % 3 === 0
          ? 'triTemperedBlue'
          : idx % 3 === 1
            ? 'brushedTitanium'
            : 'darkGunmetal',
      baseScale: isWaistServo ? [0.54, 0.44, 0.54] : [0.68, 0.58, 0.66],
      truckPos: [altX, altY, altZ],
      truckRot: [0, 0, side * (ringAng - Math.PI * 0.5) * 0.25],
      mechaPos: isWaistServo
        ? [
            Math.cos((i / 32) * Math.PI * 2) * 0.52,
            2.76,
            Math.sin((i / 32) * Math.PI * 2) * 0.44,
          ]
        : [rotX, 2.86 + (idx % 8) * 0.20, rotZ],
      mechaRot: [0.12, spartanYaw, 0],
      window: [0.22, 0.82],
      hingeArc: [side * 0.18, 0.16, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.55, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `双眉长角·螺旋钻枪`
  // Twin long brow horns -> High-RPM Siege Spiral Drill-Lance (`TriceraSpiralDrill_*`, 260 parts)
  // + 3-segment articulated ceratopsian forelegs -> 40°-angled Spartan arms with sealed shoulder/elbow ball-servos!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const isSpiralDrill = idx < 130;

    if (isSpiralDrill) {
      const uDrill = idx / 129; // 0 = rear grip `[+0.68, 3.86, +0.28]` -> 1 = piercing drill tip `+2.98m`!
      const helixAng = uDrill * Math.PI * 10 + (side > 0 ? 0 : Math.PI);
      const coneRad = 0.34 * (1 - uDrill * 0.86) + 0.03;
      return {
        name: `TriceraSpiralDrill_${i}`,
        isExteriorArmor: true,
        geoKind: uDrill > 0.85 ? 'pointedKneeSpire' : idx % 3 === 0 ? 'energonBlade' : 'clawToeSegment',
        matKey: uDrill > .88 ? 'ivoryWhiteClearcoat' : uDrill > .24 ? 'silverClearcoat' : idx % 3===0 ? 'triPatinatedBronze' : 'brushedTitanium',
        baseScale: [0.42 * (1 - uDrill * 0.35) + 0.22, 0.56, 0.52],
        truckPos: [
          side * (0.36 + uDrill * 0.14),
          1.90 + uDrill * 0.54 + Math.sin(uDrill * Math.PI) * 0.08,
          1.74 + uDrill * 1.24,
        ],
        truckRot: [1.22, side * 0.12, 0],
        mechaPos: [
          0.68 + Math.cos(helixAng) * coneRad,
          3.86 + Math.sin(helixAng) * coneRad,
          0.28 + uDrill * 2.70,
        ],
        mechaRot: [Math.PI * 0.5, 0, helixAng],
        window: [0.26, 0.90],
        hingeArc: [0.28, 0.22, 0.24],
        spinRole: i === 258 ? 'cannon_barrel' : i === 259 ? 'sword_blade' : undefined,
        beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.95, pivot: [0, 1.62, 1.25] },
        limbBinding: 'forearm_r',
      };
    }

    // 3-segment ceratopsian forelegs (scapula -> wide bowed elbow -> forearm -> 4-toed hoof) -> Spartan arms!
    const armIdx = idx - 130; // 0..109
    const uArm = armIdx / 109;
    const segU = (armIdx % 22) / 21;
    const isArmServo = armIdx < 12 || (armIdx >= 48 && armIdx < 58);

    let altX = side * legSpreadX;
    let altY: number;
    let altZ: number;
    let altRotX: number;
    if (segU < 0.44) {
      // Bowed ceratopsian humerus sloping down-back-outward to elbow
      const t = segU / 0.44;
      altX = side * (legSpreadX + 0.14 * t);
      altY = frontPivotY * (1 - t) + 0.94 * t;
      altZ = frontZ + 0.12 * (1 - t) - 0.22 * t;
      altRotX = 0.38;
    } else if (segU < 0.82) {
      // Forearm angling forward & inward from elbow to wrist
      const t = (segU - 0.44) / 0.38;
      altX = side * (legSpreadX + 0.14 * (1 - t));
      altY = 0.94 * (1 - t) + 0.26 * t;
      altZ = frontZ - 0.22 * (1 - t) + 0.16 * t;
      altRotX = -0.42;
    } else {
      // Broad 4-toed ceratopsian forefoot hoof
      const toeIdx = armIdx % 4;
      const toeAng = ((toeIdx - 1.5) / 1.5) * 0.48;
      altX = side * legSpreadX + Math.sin(toeAng) * 0.16;
      altY = 0.20;
      altZ = frontZ + 0.16 + Math.cos(toeAng) * 0.22;
      altRotX = Math.PI * 0.45;
    }

    return {
      name: segU > 0.82 ? `TriceraForeHoof_${i}` : `TriceraSpartanArm_${i}`,
      isExteriorArmor: !isArmServo && armIdx % 2 === 0,
      geoKind: isArmServo
        ? 'planetaryGear'
        : segU > 0.82
          ? 'clawToeSegment'
          : uArm < 0.45
            ? 'armorPlatePauldron'
            : 'armorPlateShin',
      matKey: isArmServo
        ? 'triPatinatedBronze'
        : segU > 0.82
          ? 'ivoryWhiteClearcoat'
          : armIdx % 2 === 0
            ? 'triTemperedBlue'
            : 'triPatinatedBronze',
      baseScale: isArmServo ? [0.52, 0.52, 0.52] : [0.64, 0.60, 0.64],
      truckPos: [altX, altY, altZ],
      truckRot: [altRotX, 0, 0],
      mechaPos:
        side < 0
          ? [-0.66 + uArm * 0.14, 4.42 - uArm * 0.74, 0.50 + uArm * 0.36]
          : [0.96 - uArm * 0.28, 4.36 - uArm * 0.50, -0.38 + uArm * 0.66],
      mechaRot: [-0.68, spartanYaw, side * 0.22],
      window: [0.24, 0.86],
      hingeArc: [side * 0.24, 0.18, 0.14],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU, pivot: [side * legSpreadX, frontPivotY, frontZ] },
      limbBinding: uArm >= 0.48 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `断尾化锤·后腰挂`
  // Stocky muscular ceratopsian tail -> Rear-waist counter-weight siege mace (`y = 2.78m, z = -0.64m`)!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 179;
    return {
      name: `TriceraWaistWarMace_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: u > 0.72 ? 'planetaryGear' : 'armorPlateTapered',
      matKey: u > 0.72 ? 'triPatinatedBronze' : 'triTemperedBlue',
      baseScale: u > 0.72 ? [0.66, 0.66, 0.66] : [0.54, 0.48, 0.58],
      truckPos: [side * (0.34 * (1 - u * 0.58)), rearPivotY - 0.14 - u * 0.44, -1.22 - u * 1.98],
      truckRot: [-0.14, 0, 0],
      mechaPos: [-0.55 + u * 1.15, 2.78 + Math.sin(u * Math.PI) * 0.14, -0.62 - side * 0.12],
      mechaRot: [0, 0, Math.PI * 0.5],
      window: [0.20, 0.84],
      hingeArc: [side * 0.22, 0.18, -0.18],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, rearPivotY - 0.12, -1.22] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `柱状四肢·重装战靴`
  // 3-segment ceratopsian hindlegs (pelvis -> forward stifle -> rear hock -> 4-toed hoof)
  // -> Sealed hip/knee ball-servos + Wide 40°-angled Spartan braced legs (`left forward`, `right braced back`)!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.48;
    const isLegServo = idx < 18 || (idx >= 134 && idx < 150);

    // 3-segment ceratopsian hindleg Z/Y articulation (no vertical stick legs!)
    let altX = side * legSpreadX + ((idx % 3) - 1) * 0.06;
    let altY: number;
    let altZ: number;
    let altRotX: number;
    if (uLeg < 0.42) {
      const t = uLeg / 0.42;
      altY = rearPivotY * (1 - t) + 1.06 * t;
      altZ = rearZ - 0.06 * (1 - t) + 0.26 * t; // Forward stifle!
      altRotX = -0.44;
    } else if (uLeg < 0.84) {
      const t = (uLeg - 0.42) / 0.42;
      altY = 1.06 * (1 - t) + 0.28 * t;
      altZ = rearZ + 0.26 * (1 - t) - 0.22 * t; // Rear hock!
      altRotX = 0.52;
    } else {
      const toeIdx = idx % 4;
      const toeAng = ((toeIdx - 1.5) / 1.5) * 0.48;
      altX = side * legSpreadX + Math.sin(toeAng) * 0.16;
      altY = 0.20;
      altZ = rearZ - 0.04 + Math.cos(toeAng) * 0.24;
      altRotX = Math.PI * 0.45;
    }

    const mx = side < 0 ? -0.72 + ((idx % 3) - 1) * 0.09 : 0.86 + ((idx % 3) - 1) * 0.09;
    const my = Math.max(0.18, 2.82 * (1 - uLeg) + 0.18 * uLeg);
    const mz = (side < 0 ? 0.52 : -0.56) * uLeg + ((idx % 3) - 1) * 0.09;

    return {
      name: isShin ? `ShinGreaveGuard_Tricera_${i}` : `TriceraPhalanxThigh_${i}`,
      isExteriorArmor: !isLegServo && idx % 2 === 0,
      geoKind: isLegServo
        ? 'planetaryGear'
        : uLeg > 0.86
          ? 'armorPlateBoot'
          : isShin
            ? 'armorPlateShin'
            : 'armorPlatePauldron',
      matKey: isLegServo
        ? 'triPatinatedBronze'
        : idx % 3 === 0
          ? 'triTemperedBlue'
          : idx % 3 === 1
            ? 'brushedTitanium'
            : 'darkGunmetal',
      baseScale: isLegServo ? [0.56, 0.56, 0.56] : [0.68, 0.64, 0.68],
      truckPos: [altX, altY, altZ],
      truckRot: [altRotX, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [side < 0 ? -0.18 : 0.22, spartanYaw * 0.6, 0],
      window: [0.16, 0.78],
      hingeArc: [side * 0.22, 0.16, -0.14],
      beastAnim: { gait, role: 'hindleg', side, limbIndex: 1, segU: uLeg, pivot: [side * legSpreadX, rearPivotY, rearZ] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `鼻角上翻·独角重盔`
  // Hooked ceratopsian parrot-beak rostrum (`z = 2.38..2.92m`) + nasal horn -> Tall Spartan Unicorn Corinthian Heavy Helm (`headY = 5.18m`)!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isUnicornHorn = i < 72;
    if (isUnicornHorn) {
      const u = i / 71;
      return {
        name: `TriceraUnicornHelmSpire_${i}`,
        isExteriorArmor: true,
        geoKind: 'pointedKneeSpire',
        matKey: u > .75 ? 'ivoryWhiteClearcoat' : u > .33 ? 'silverClearcoat' : 'triPatinatedBronze',
        baseScale: [0.46 * (1 - u * 0.4) + 0.22, 0.82, 0.48],
        truckPos: [side * 0.06 * (1 - u), 1.62 + u * 0.56, 2.48 + u * 0.28],
        truckRot: [0.35, 0, 0],
        mechaPos: [side * 0.05 * (1 - u), 5.26 + u * 0.78, 0.24 + u * 0.28],
        mechaRot: [0.28, spartanYaw * 0.5, 0],
        window: [0.42, 0.94],
        hingeArc: [0, 0.28, 0.18],
        beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.98, pivot: [0, 1.62, 1.25] },
        limbBinding: 'head',
      };
    }

    const hIdx = i - 72; // 0..207
    if(hIdx<4){
      const lens=hIdx<2;
      return {
        name:`TriceraCorinthianHelm_${i}`,
        isExteriorArmor:!lens,
        geoKind:lens?'opticVisorStrip':'armorPlateTapered',
        matKey:lens?'opticCyan':'darkGunmetal',
        baseScale:lens?[.71,.92,.68]:[.36,.32,.41],
        truckPos:[side*(lens?.415:.366),lens?1.75:1.72,lens?2.13:2.072],
        truckRot:[.09,side*.62,side*-.08],
        mechaPos:[side*(lens?.177:.166),lens?5.05:5.01,lens?.552:.465],
        mechaRot:[.062,spartanYaw*.26+side*.29,side*-.11],
        window:[.48,.95],hingeArc:[side*.14,.22,.14],
        beastAnim:{gait,role:'head',side,limbIndex:0,segU:.90,pivot:[0,1.62,1.25]},
        limbBinding:'head',
      };
    }
    const isParrotBeak = hIdx >= 140; // Sculpted downward-hooked ceratopsian rostral beak!
    const beakU = isParrotBeak ? (hIdx - 140) / 67 : 0;
    return {
      name: `TriceraCorinthianHelm_${i}`,
      isExteriorArmor: hIdx % 2 === 0,
      geoKind: hIdx < 4
        ? 'opticVisorStrip'
        : hIdx === 4
          ? 'planetaryGear'
          : isParrotBeak
            ? 'clawToeSegment'
            : hIdx % 3 === 0
              ? 'helmetCrest'
              : 'helmetDome',
      matKey: hIdx < 4
        ? 'opticCyan'
        : hIdx === 4
          ? 'triPatinatedBronze'
          : isParrotBeak
            ? 'ivoryWhiteClearcoat'
            : hIdx % 2 === 0
              ? 'triTemperedBlue'
              : 'triPatinatedBronze',
      baseScale: hIdx === 4 ? [0.50, 0.42, 0.50] : isParrotBeak ? [0.38 * (1 - beakU * 0.35) + 0.14, 0.46, 0.52] : [0.48, 0.50, 0.52],
      truckPos: isParrotBeak
        ? [side * 0.14 * (1 - beakU * 0.65), 1.56 - beakU * 0.32, 2.38 + beakU * 0.54]
        : [side * 0.22, 1.58 + ((hIdx % 3) - 1) * 0.08, 1.82 + (hIdx % 5) * 0.12],
      truckRot: [isParrotBeak ? 0.62 : 0, 0, 0],
      mechaPos: hIdx === 4
        ? [0, 4.76, 0.10]
        : [side * (0.14 + (hIdx % 3) * 0.07), 4.92 + (hIdx % 4) * 0.11, 0.12 + (hIdx < 4 ? 0.28 : 0.06)],
      mechaRot: [0.08, spartanYaw * 0.5, 0],
      window: [0.48, 0.95],
      hingeArc: [side * 0.14, 0.22, 0.14],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: isParrotBeak ? 0.99 : 0.90, pivot: [0, 1.62, 1.25] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 4. VELOCIRAPTOR (`j_velociraptor` — Sickle-Claw Hunter <-> 55° Crouch-Sprint Shinobi)
// ============================================================================
export function buildVelociraptor2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'theropod_biped';
  const headY = 2.36;
  const headZ = 1.56;
  const hipY = 1.72;
  const hipX = 0.68;

  // GROUP 1 (`windshield_matrix`, 360): `迅捷龙首·咬合胸甲`
  // Twitching raptor skull -> 55° forward-pitched nearly-horizontal assassin chestplate (`y = 2.45..3.48, z = -0.10..+0.96`)!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 179;
    const isJaw = idx < 42;
    return {
      name: `RaptorHeadChest_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: i === 0 ? 'matrixCoreCrystal' : idx % 3 === 0 ? 'armorPlateTapered' : 'armorPlateWide',
      matKey: i < 4 ? 'energonOrange' : idx % 3 === 0 ? 'dragonEmerald' : idx % 3 === 1 ? 'carbonStealth' : 'jungleAmber',
      baseScale: [0.50, 0.44, 0.60],
      truckPos: [
        side * (0.24 * (1 - u * 0.45)),
        headY - (isJaw ? 0.26 : 0.04) + (1 - u) * 0.16,
        headZ - 0.35 + u * 1.18,
      ],
      truckRot: [isJaw ? 0.22 : 0.06, side * 0.10, 0],
      mechaPos: [
        side * (0.16 + (idx % 4) * 0.13),
        2.52 + u * 0.96,
        -0.08 + u * 1.04,
      ],
      mechaRot: [0.96, side * -0.16, 0], // 55° forward shinobi pitch!
      window: [0.22, 0.84],
      hingeArc: [side * 0.18, 0.18, 0.15],
      spinRole: i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: isJaw ? 'jaw' : 'head', side, limbIndex: 0, segU: 0.78 + u * 0.22, pivot: [0, headY - 0.12, headZ - 0.3] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `平衡细尾·背挂手里剑`
  // Stiff balancing tail -> Giant 4-Point Cross Fuma Shuriken (`RaptorBackShuriken_*`) slung on inclined ninja back + lean waist!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const isShuriken = idx < 112;
    if (isShuriken) {
      const bladeArm = i % 4; // 4 cross blades!
      const uBlade = Math.floor(i / 4) / 55; // 0..1 outward to 1.48m!
      const ang = bladeArm * (Math.PI * 0.5) + Math.PI * 0.25;
      const rad = 0.22 + uBlade * 1.26;
      const uTail = idx / 111;
      return {
        name: `RaptorBackShuriken_${i}`,
        isExteriorArmor: true,
        geoKind: uBlade > 0.75 ? 'pointedKneeSpire' : 'energonBlade',
        matKey: uBlade > 0.72 ? 'opticCyan' : idx % 2 === 0 ? 'mirrorChrome' : 'carbonStealth',
        baseScale: [0.36, 0.56, 0.36],
        truckPos: [side * (0.24 * (1 - uTail * 0.72)), hipY - 0.04 - uTail * 0.32, -0.68 - uTail * 2.68],
        truckRot: [-0.08, 0, 0],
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
    return {
      name: `RaptorLeanWaist_${i}`,
      isExteriorArmor: bIdx % 2 === 0,
      geoKind: bIdx % 2 === 0 ? 'armorPlateTapered' : 'solidInnerHull',
      matKey: bIdx % 3 === 0 ? 'dragonEmerald' : 'carbonStealth',
      baseScale: [0.48, 0.44, 0.52],
      truckPos: [side * (0.24 + (bIdx % 3) * 0.12), hipY - 0.22 + (bIdx % 3) * 0.16, -0.62 + f * 1.78],
      truckRot: [-0.18, 0, 0],
      mechaPos: [side * (0.14 + (bIdx % 3) * 0.11), 2.34 + f * 0.52, -0.16 + f * 0.48],
      mechaRot: [0.96, 0, 0],
      window: [0.22, 0.80],
      hingeArc: [side * 0.16, 0.16, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: f, pivot: [0, hipY, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `羽状背棘·忍者飘带`
  // Feathered arms & dorsal spines -> Streaming cybernetic shinobi scarf ribbons (`RaptorNinjaScarf_*`) + swept-back assassin arms!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const isScarf = idx < 84;
    if (isScarf) {
      const uScarf = idx / 83;
      return {
        name: `RaptorNinjaScarf_${i}`,
        isExteriorArmor: true,
        geoKind: 'armorWingFin',
        matKey: uScarf > 0.78 ? 'opticCyan' : idx % 2 === 0 ? 'caliperRed' : 'dragonEmerald',
        baseScale: [0.42, 0.28, 0.68],
        truckPos: [side * 0.48, hipY - 0.18 - uScarf * 0.55, 0.92 + uScarf * 0.42],
        truckRot: [0.58, 0, side * 0.35],
        mechaPos: [
          side * (0.26 + uScarf * 0.64),
          3.68 + Math.sin(uScarf * Math.PI) * 0.28 - uScarf * 0.22,
          0.95 - uScarf * 2.95,
        ],
        mechaRot: [0.18, side * -0.18, side * 0.25],
        window: [0.26, 0.88],
        hingeArc: [side * 0.24, 0.22, -0.24],
        beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU: uScarf, pivot: [side * 0.46, hipY - 0.14, 0.92] },
        limbBinding: 'torso',
      };
    }

    const aIdx = idx - 84;
    const uArm = aIdx / 155;
    // Arms sweep backward from forward-leaning shoulders `[±0.84, 3.42, +0.84]` to reverse-grip wrists `[±1.12, 2.92, +0.08]`!
    return {
      name: `RaptorShinobiArm_${i}`,
      isExteriorArmor: aIdx % 2 === 0,
      geoKind: uArm < 0.42 ? 'armorPlatePauldron' : 'armorPlateShin',
      matKey: aIdx % 3 === 0 ? 'dragonEmerald' : 'carbonStealth',
      baseScale: [0.50, 0.48, 0.54],
      truckPos: [side * 0.48, hipY - 0.10 + (aIdx % 3) * 0.14, -0.25 + (aIdx % 6) * 0.18],
      truckRot: [-0.15, 0, 0],
      mechaPos: [
        side * (0.84 + uArm * 0.30),
        3.42 - uArm * 0.52,
        0.84 - uArm * 0.78,
      ],
      mechaRot: [0.68, 0, side * 0.26],
      window: [0.24, 0.86],
      hingeArc: [side * 0.24, 0.18, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.45, pivot: [0, hipY, 0] },
      limbBinding: uArm >= 0.48 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `镰刀后趾·反手双腕刃`
  // Curved 2nd-toe killing sickle claws -> Twin 2.2m Curved Reverse-Grip Ultrasonic Wrist-Scythes (`RaptorReverseBlade_*`) swept behind!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const uBlade = idx / 179;
    return {
      name: `RaptorReverseBlade_${i}`,
      isExteriorArmor: true,
      geoKind: uBlade > 0.78 ? 'pointedKneeSpire' : idx % 2 === 0 ? 'cybertronianEarFin' : 'energonBlade',
      matKey: uBlade > 0.68 || idx % 4 === 0 ? 'opticCyan' : 'mirrorChrome',
      baseScale: [0.38, 0.74, 0.58],
      truckPos: [
        side * (hipX - 0.14),
        0.22 + Math.sin(uBlade * Math.PI) * 0.36,
        0.12 + uBlade * 0.38,
      ],
      truckRot: [-0.72 + uBlade * 0.5, 0, 0],
      mechaPos: [
        side * (1.14 + uBlade * 0.36),
        2.90 + uBlade * 0.96 + Math.sin(uBlade * Math.PI) * 0.34,
        0.08 - uBlade * 1.92,
      ],
      mechaRot: [-1.18 - uBlade * 0.42, side * -0.18, side * 0.18],
      window: [0.22, 0.90],
      hingeArc: [side * 0.28, 0.20, -0.22],
      spinRole: i === 359 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'leg', side, limbIndex: 0, segU: 0.96, pivot: [side * hipX, hipY, -0.16] },
      limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `反曲弹簧腿·疾风靴`
  // Left leg deep forward lunge (`z = +0.94m`), Right leg kicked straight back (`z = -1.24m`)!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.46;
    const tSeg = isShin ? (uLeg - 0.46) / 0.54 : uLeg / 0.46;
    const yAlt = Math.max(0.20, hipY * (1 - uLeg) + 0.20 * uLeg);

    const mx = side * (0.56 + ((idx % 3) - 1) * 0.07);
    const my =
      side < 0
        ? isShin
          ? Math.max(0.18, 1.52 * (1 - tSeg) + 0.18 * tSeg)
          : 2.34 * (1 - tSeg) + 1.52 * tSeg
        : Math.max(0.20, 2.34 * (1 - uLeg) + 0.20 * uLeg);
    const mz =
      side < 0
        ? isShin
          ? 0.86 + tSeg * 0.08
          : -0.14 + tSeg * 1.00
        : -0.18 - uLeg * 1.08;

    return {
      name: isShin ? `ShinGreaveGuard_Raptor_${i}` : `RaptorSpringThigh_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uLeg > 0.88 ? 'clawToeSegment' : isShin ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: idx % 3 === 0 ? 'dragonEmerald' : idx % 3 === 1 ? 'jungleAmber' : 'carbonStealth',
      baseScale: [0.54, 0.58, 0.56],
      truckPos: [side * hipX, yAlt, -0.12 + Math.sin(uLeg * Math.PI) * 0.18],
      truckRot: [isShin ? 0.32 : -0.36, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [side < 0 ? (isShin ? 0.08 : -0.88) : 0.54, 0, 0],
      window: [0.16, 0.78],
      hingeArc: [side * 0.20, 0.16, -0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: 0, segU: uLeg, pivot: [side * hipX, hipY, -0.16] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `狭长猎杀目镜·潜行`
  // Sleek shinobi assassin visor helm jutting forward at `[0, 3.76, +1.38]` along the 55° sprint line!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isSlitVisor = i < 24;
    const isSweptEar = i >= 24 && i < 84;
    const u = (i % 60) / 59;
    return {
      name: isSlitVisor ? `RaptorShinobiSlitVisor_${i}` : `RaptorShinobiMask_${i}`,
      isExteriorArmor: !isSlitVisor,
      geoKind: isSlitVisor ? 'opticVisorStrip' : isSweptEar ? 'cybertronianEarFin' : 'battlemaskPlate',
      matKey: isSlitVisor ? 'energonOrange' : i % 2 === 0 ? 'carbonStealth' : 'dragonEmerald',
      baseScale: isSweptEar ? [0.36, 0.68, 0.52] : [0.44, 0.40, 0.48],
      truckPos: [side * 0.14, hipY, 0.25],
      truckRot: [0, 0, 0],
      mechaPos: isSweptEar
        ? [side * (0.24 + u * 0.26), 3.88 + u * 0.28, 1.28 - u * 0.56]
        : [side * (0.12 + (i % 3) * 0.06), 3.68 + (i % 3) * 0.09, 1.34 + (isSlitVisor ? 0.24 : (i % 3) * 0.08)],
      mechaRot: [0.58, 0, side * (isSweptEar ? 0.28 : 0)],
      window: [0.52, 0.96],
      hingeArc: [side * 0.14, 0.22, 0.18],
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 5. SPINOSAURUS (`j_spinosaurus` — Half-Moon Sail <-> Twin Reaper Fire-Wings & 6m Shoulder Halberd)
// ============================================================================
export function buildSpinosaurus2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'theropod_biped';
  const headY = 2.68;
  const headZ = 1.88;
  const hipY = 1.98;
  const hipX = 0.88;

  // Helper for the 6-Meter Diagonal Two-Handed Leviathan Halberd:
  // Sweeps cleanly across the front of the chest from lower-right rear paddle rudder `[+2.18, 2.58, +0.56]`
  // -> through right clawed hand `[+1.06, 3.38, +0.72]` -> through left clawed hand `[-0.86, 4.22, +0.84]`
  // -> to blazing spiral croc-jaw double-blade vanguard at upper-left `[-2.36, 5.48, +1.02]`!
  const evalHalberdAxis = (t01: number): [number, number, number] => [
    2.18 - t01 * 4.54,
    2.58 + t01 * 2.90,
    0.56 + t01 * 0.46,
  ];

  // GROUP 1 (`windshield_matrix`, 360): `鳄形长吻·战戟前锋`
  // Narrow crocodilian gharial snout with premaxillary rosette hook & 32 chrome teeth -> Front spiral double-blade vanguard of 6m Halberd!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const isTooth = idx >= 36 && idx < 68; // 64 interlocking conical piscivore teeth!
    const isNasalCrest = idx < 18;
    const isLowerJaw = !isNasalCrest && idx % 2 === 1 && u > 0.20;

    // Authentic Spinosaurus S-notched narrow crocodilian snout + terminal swollen rosette at `u > 0.78`!
    const rosetteFlare = u > 0.76 ? 1.0 + Math.sin(((u - 0.76) / 0.24) * Math.PI) * 0.45 : 1.0 - u * 0.42;
    const snoutNotchY = u > 0.62 && u < 0.80 ? 0.08 : 0;
    const tx = isNasalCrest
      ? side * 0.05
      : side * (0.24 * rosetteFlare + (isTooth ? -0.03 : 0));
    const ty = isNasalCrest
      ? headY + 0.22 + Math.sin((idx / 17) * Math.PI) * 0.24
      : headY + (isLowerJaw ? -0.28 : 0.06 + snoutNotchY) - u * 0.08 + (isTooth ? (isLowerJaw ? 0.10 : -0.10) : 0);
    const tz = isNasalCrest
      ? headZ - 0.15 + (idx / 17) * 0.65
      : headZ - 0.35 + u * 1.98;

    const hPos = evalHalberdAxis(0.52 + u * 0.48);
    const spiral = u * Math.PI * 6 + (side > 0 ? 0 : Math.PI);
    const prongSpread = u > 0.68 ? (u - 0.68) * 1.08 : 0.12;

    return {
      name: isLowerJaw ? `SpinoLowerJaw_${i}` : `SpinoJawVanguard_${i}`,
      isExteriorArmor: true,
      geoKind: isTooth
        ? 'clawToeSegment'
        : u > 0.76
          ? 'pointedKneeSpire'
          : idx % 3 === 0
            ? 'energonBlade'
            : 'armorPlateTapered',
      matKey: isTooth
        ? 'mirrorChrome'
        : u > 0.74
          ? idx % 2 === 0
            ? 'energonOrange'
            : 'opticCyan'
          : idx % 2 === 0
            ? 'oceanicCobalt'
            : 'crimsonClearcoat',
      baseScale: isTooth ? [0.26, 0.42, 0.28] : [0.42, 0.62, 0.56],
      truckPos: [tx, ty, tz],
      truckRot: [isTooth ? (isLowerJaw ? -0.25 : Math.PI - 0.25) : isLowerJaw ? 0.24 : 0.06, 0, 0],
      mechaPos: [
        hPos[0] + Math.cos(spiral) * prongSpread,
        hPos[1] + Math.sin(spiral) * prongSpread,
        hPos[2],
      ],
      mechaRot: [0.22, -0.14, 0.96 + spiral * 0.18],
      window: [0.24, 0.90],
      hingeArc: [0.32, 0.26, 0.20],
      spinRole: i === 359 ? 'sword_blade' : i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: isLowerJaw ? 'jaw' : 'head', side, limbIndex: 0, segU: 0.75 + u * 0.25, pivot: [0, headY - 0.12, headZ - 0.25] },
      limbBinding: 'forearm_r',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `半月棘帆·双肩死神火翼`
  // Neural-spine dorsal sail -> Twin colossal burning Grim-Reaper scythe wings anchored via shoulder hinges (`y up to 6.56m`)!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const isWingHinge = idx < 10;
    const uSpan = isWingHinge ? 0 : ((idx - 10) % 25) / 24; // 0 = shoulder root -> 1 = curved reaper scythe tip!
    const featherRow = isWingHinge ? 0 : Math.floor((idx - 10) / 25); // 0..7
    const rFrac = featherRow / 7;
    const sailH = Math.sin(uSpan * Math.PI) * 1.84 + 0.34;
    const isNeuralSpine = !isWingHinge && idx % 5 === 0;

    // Reaper Scythe Curve: arches high (`y = 4.58 -> 6.56m`) then hooks sharply downward at outer tip (`x = ±2.94m`)!
    const wingX = isWingHinge ? side * (0.46 + (idx % 3) * 0.12) : side * (0.50 + uSpan * 2.44);
    const wingY = isWingHinge
      ? 4.48 + (idx % 3) * 0.10
      : 4.62 + Math.sin(uSpan * Math.PI * 0.78) * 1.94 - rFrac * (0.20 + uSpan * 0.88);
    const wingZ = isWingHinge ? -0.36 : -0.42 - uSpan * 0.58 - rFrac * 0.10;

    return {
      name: `SpinoReaperFireWing_${i}`,
      isExteriorArmor: true,
      geoKind: isWingHinge
        ? 'planetaryGear'
        : isNeuralSpine || rFrac === 0
          ? 'chassisRailBeam'
          : uSpan > 0.82
            ? 'pointedKneeSpire'
            : 'armorWingFin',
      matKey: isWingHinge
        ? 'hydraulicBrass'
        : rFrac >= 0.65
          ? 'energonOrange'
          : rFrac >= 0.35 && rFrac < 0.50
            ? 'opticCyan'
            : idx % 2 === 0
              ? 'crimsonClearcoat'
              : 'oceanicCobalt',
      baseScale: isWingHinge ? [0.60, 0.56, 0.60] : [0.46, 0.86, 0.58],
      truckPos: [
        side * (isNeuralSpine ? 0.05 : 0.09),
        hipY + 0.36 + sailH * (0.20 + rFrac * 0.80),
        1.18 - uSpan * 2.52,
      ],
      truckRot: [-0.10, 0, 0],
      mechaPos: [wingX, wingY, wingZ],
      mechaRot: [0.22, side * -0.32, side * (-0.52 + uSpan * 0.95)],
      window: [0.22, 0.88],
      hingeArc: [side * 0.36, 0.28, -0.22],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: uSpan, pivot: [0, hipY, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `利爪前肢·倒刺护腕`
  // 3-Segment Hooked Piscivore Foreclaws -> Sealed Shoulder/Elbow Servos & Shark-Barb Gauntlets hoisting 6m Halberd!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const uArm = idx / 239;
    const segU = (idx % 24) / 23;
    const isShoulderServo = uArm < 0.10;
    const isElbowServo = uArm >= 0.44 && uArm < 0.52;
    const isHookedClaw = uArm >= 0.80;
    const clawDigit = ((idx % 3) - 1) * 0.11;

    // Dino 3-Segment Piscivore Forelimb (`role: 'foreleg'`): Shoulder `[±0.54, 1.88, +1.02]` -> Elbow `[±0.62, 1.38, +0.80]` -> Giant 3-Claw Hand `[±0.56, 0.72, +1.58]`!
    let fx: number;
    let fy: number;
    let fz: number;
    if (segU < 0.45) {
      const w = segU / 0.45;
      fx = side * (0.54 + w * 0.08);
      fy = 1.88 * (1 - w) + 1.38 * w;
      fz = 1.02 * (1 - w) + 0.80 * w;
    } else {
      const w = (segU - 0.45) / 0.55;
      fx = side * (0.62 - w * 0.06) + (segU > 0.75 ? clawDigit : 0);
      fy = 1.38 * (1 - w) + 0.72 * w;
      fz = 0.80 * (1 - w) + 1.58 * w;
    }

    // Both Barbed Arms are full-length muscular arms with 3-clawed hands gripping the diagonal 6m Halberd shaft!
    // Right arm (`side > 0`): Shoulder `[+1.10, 4.58, 0.04]` -> Elbow `[+1.46, 3.78, 0.28]` -> Clawed Hand `[+1.06, 3.38, 0.72]`
    // Left arm (`side < 0`):  Shoulder `[-1.10, 4.58, 0.04]` -> Elbow `[-1.38, 4.02, 0.34]` -> Clawed Hand `[-0.86, 4.22, 0.84]`
    let mechaPos: [number, number, number];
    if (isShoulderServo) {
      mechaPos = [side * (1.02 + (idx % 2) * 0.14), 4.58 + ((idx % 3) - 1) * 0.06, 0.04];
    } else if (side > 0) {
      if (uArm < 0.52) {
        const w = (uArm - 0.10) / 0.42;
        mechaPos = [1.14 + w * 0.32, 4.58 - w * 0.80, 0.04 + w * 0.24];
      } else {
        const w = (uArm - 0.52) / 0.48;
        mechaPos = [1.46 - w * 0.40 + (isHookedClaw ? clawDigit : 0), 3.78 - w * 0.40, 0.28 + w * 0.44];
      }
    } else {
      if (uArm < 0.52) {
        const w = (uArm - 0.10) / 0.42;
        mechaPos = [-1.14 - w * 0.24, 4.58 - w * 0.56, 0.04 + w * 0.30];
      } else {
        const w = (uArm - 0.52) / 0.48;
        mechaPos = [-1.38 + w * 0.52 + (isHookedClaw ? clawDigit : 0), 4.02 + w * 0.20, 0.34 + w * 0.50];
      }
    }

    return {
      name: `SpinoBarbedArm_${i}`,
      isExteriorArmor: !isShoulderServo && !isElbowServo && idx % 2 === 0,
      geoKind:
        isShoulderServo || isElbowServo
          ? 'planetaryGear'
          : isHookedClaw
            ? 'clawToeSegment'
            : idx % 5 === 0
              ? 'pointedKneeSpire'
              : uArm < 0.45
                ? 'armorPlatePauldron'
                : 'armorPlateShin',
      matKey:
        isShoulderServo || isElbowServo
          ? 'hydraulicBrass'
          : idx % 5 === 0
            ? 'energonOrange'
            : isHookedClaw
              ? 'mirrorChrome'
              : idx % 2 === 0
                ? 'oceanicCobalt'
                : 'hydraulicBrass',
      baseScale: isHookedClaw ? [0.42, 0.64, 0.54] : [0.60, 0.58, 0.60],
      truckPos: [fx, fy, fz],
      truckRot: [segU < 0.45 ? 0.42 : -0.68, 0, 0],
      mechaPos,
      mechaRot: [side > 0 ? -1.15 : -0.48, 0, side * 0.26],
      window: [0.24, 0.86],
      hingeArc: [side * 0.24, 0.18, 0.14],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU, pivot: [side * 0.54, 1.88, 1.02] },
      limbBinding: uArm >= 0.48 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `桨状扁尾·战戟长柄`
  // Tall laterally-compressed tadpole/newt-like aquatic paddle tail -> Rear shaft & rudder blade (`t = 0.0..0.52`) of 6m Halberd!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const hPos = evalHalberdAxis(u * 0.52);
    const isRearBlade = u < 0.24;
    // Vertically tall paddle-fin profile (`±0.56m` high in mid-tail!)
    const finEnv = Math.sin(u * Math.PI) * 0.54;
    const finRow = ((idx % 5) - 2) * 0.5; // -1..+1 vertical paddle fin rays!

    return {
      name: `SpinoPaddleShaft_${i}`,
      isExteriorArmor: true,
      geoKind: isRearBlade || Math.abs(finRow) > 0.6 ? 'armorWingFin' : 'hydraulicOuterBarrel',
      matKey: isRearBlade ? 'opticCyan' : idx % 3 === 0 ? 'energonOrange' : idx % 2 === 0 ? 'hydraulicBrass' : 'oceanicCobalt',
      baseScale: isRearBlade ? [0.46, 0.78, 0.62] : [0.36, 0.62, 0.38],
      truckPos: [
        side * (0.14 * (1 - u * 0.55)),
        Math.max(0.24, hipY - 0.06 - u * 0.34 + finRow * finEnv),
        -0.78 - u * 2.98,
      ],
      truckRot: [-0.08, 0, 0],
      mechaPos: [hPos[0], hPos[1] + side * (isRearBlade ? 0.22 : 0.05), hPos[2]],
      mechaRot: [0.16, -0.10, 0.96],
      window: [0.22, 0.88],
      hingeArc: [-0.28, 0.24, -0.20],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, hipY, -0.78] },
      limbBinding: 'forearm_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `两栖胸腔·水冷胸炉`
  // 360° Sealed Leviathan Water-Cooled Chest + Pelvic Waist Girdle (`y = 2.62..4.78m`) + 3-Segment Semi-Aquatic Theropod Hindlegs!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    if (idx < 106) {
      const f = idx / 105; // 0 = sealed pelvic girdle (`y=2.62m`), 1 = broad Leviathan upper chest (`y=4.78m`)
      const az = ((idx % 12) / 11) * Math.PI;
      const isReactorTube = idx === 60 || idx === 61;
      const isHipServo = idx < 12;
      const vFlare = 0.62 + f * 0.42;

      return {
        name: `SpinoWaterCooledChest_${i}`,
        isExteriorArmor: !isReactorTube && !isHipServo,
        geoKind: isHipServo
          ? 'planetaryGear'
          : isReactorTube
            ? 'opticVisorStrip'
            : f < 0.26
              ? 'armorPlateTapered'
              : 'armorPlateWide',
        matKey: isHipServo
          ? 'hydraulicBrass'
          : isReactorTube
            ? 'opticCyan'
            : idx % 3 === 0
              ? 'oceanicCobalt'
              : idx % 3 === 1
                ? 'crimsonClearcoat'
                : 'hydraulicBrass',
        baseScale: isHipServo ? [0.62, 0.56, 0.62] : isReactorTube ? [0.46, 0.28, 0.34] : [0.62, 0.56, 0.60],
        truckPos: [
          side * Math.sin(az) * (0.48 + Math.sin(f * Math.PI) * 0.20),
          Math.max(0.28, hipY - 0.12 + Math.cos(az) * 0.44 + f * 0.26),
          -0.72 + f * 1.92,
        ],
        truckRot: [-0.14, 0, 0],
        mechaPos: isHipServo
          ? [side * 0.68, 2.86 + (idx % 3) * 0.08, -0.02]
          : isReactorTube
            ? [side * 0.18, 4.02 + (idx - 60) * 0.18, 0.48]
            : [side * Math.sin(az) * vFlare + (az < 0.22 || az > 2.9 ? side * 0.14 : 0), 2.62 + f * 2.16, Math.cos(az) * 0.42 + 0.04],
        mechaRot: [0, side * -0.14 * Math.sin(az), isReactorTube ? side * -0.28 : 0],
        window: [0.20, 0.82],
        hingeArc: [side * 0.18, 0.16, 0.14],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: f, pivot: [0, hipY, 0] },
        limbBinding: 'torso',
      };
    }

    // 3-Segment Semi-Aquatic Theropod Hindlegs (`beastAnim.role = 'leg'`) -> Wide Tyrant Stance with Sealed Knee Servos!
    const legIdx = idx - 106; // 0..183
    const uLeg = legIdx / 183;
    const isShin = uLeg >= 0.48;
    const isKneeServo = uLeg >= 0.44 && uLeg < 0.52;
    const tubePhi = ((legIdx % 4) / 4) * Math.PI * 2;

    // Dino 3-Segment Theropod Hindleg: Hip `[±0.88, 1.98, -0.16]` -> Forward Knee `[±0.94, 1.26, +0.34]` -> Rear Hock `[±0.88, 0.60, -0.38]` -> Webbed 4-Toed Foot `[±0.88, 0.20, +0.18]`!
    let lx: number;
    let ly: number;
    let lz: number;
    let lPitch: number;
    if (uLeg < 0.42) {
      const w = uLeg / 0.42;
      lx = side * (hipX + w * 0.06) + Math.cos(tubePhi) * 0.13;
      ly = hipY * (1 - w) + 1.26 * w;
      lz = -0.16 * (1 - w) + 0.34 * w + Math.sin(tubePhi) * 0.13;
      lPitch = -0.56;
    } else if (uLeg < 0.80) {
      const w = (uLeg - 0.42) / 0.38;
      lx = side * (hipX + 0.06 - w * 0.06) + Math.cos(tubePhi) * 0.11;
      ly = 1.26 * (1 - w) + 0.60 * w;
      lz = 0.34 * (1 - w) + -0.38 * w + Math.sin(tubePhi) * 0.11;
      lPitch = 0.78;
    } else {
      const w = (uLeg - 0.80) / 0.20;
      const webToe = ((legIdx % 4) - 1.5) * 0.11;
      lx = side * hipX + webToe;
      ly = Math.max(0.18, 0.60 * (1 - w) + 0.20 * w);
      lz = -0.38 * (1 - w) + 0.18 * w;
      lPitch = -0.82;
    }

    return {
      name: isShin ? `ShinGreaveGuard_Spino_${i}` : `SpinoTyrantThigh_${i}`,
      isExteriorArmor: !isKneeServo && legIdx % 2 === 0,
      geoKind: isKneeServo
        ? legIdx % 2 === 0
          ? 'planetaryGear'
          : 'pointedKneeSpire'
        : uLeg > 0.86
          ? 'armorPlateBoot'
          : isShin
            ? 'armorPlateShin'
            : 'armorPlatePauldron',
      matKey: isKneeServo
        ? 'hydraulicBrass'
        : legIdx % 3 === 0
          ? 'oceanicCobalt'
          : legIdx % 3 === 1
            ? 'crimsonClearcoat'
            : 'darkGunmetal',
      baseScale: uLeg > 0.86 ? [0.74, 0.54, 0.80] : [0.66, 0.64, 0.66],
      truckPos: [lx, ly, lz],
      truckRot: [lPitch, 0, 0],
      mechaPos: [
        side * (0.68 + uLeg * 0.22) + Math.cos(tubePhi) * 0.09,
        Math.max(0.18, 2.94 * (1 - uLeg) + 0.20 * uLeg),
        (side < 0 ? 0.18 : -0.14) * uLeg + Math.sin(tubePhi) * 0.09 + (isKneeServo ? 0.14 : 0),
      ],
      mechaRot: [0, 0, side * -0.07],
      window: [0.16, 0.78],
      hingeArc: [side * 0.22, 0.16, -0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: 0, segU: uLeg, pivot: [side * hipX, hipY, -0.16] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `棘冠海皇头雕·狂暴`
  // Sealed Neck Actuator + Abyssal Leviathan Helm + Towering 5-Pronged Spined Sea-Emperor Crown (`headY = 5.68m`)!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isCrownSpine = i < 90;
    if (isCrownSpine) {
      const prong = (i % 5) - 2; // -2, -1, 0, +1, +2
      const u = Math.floor(i / 5) / 17;
      return {
        name: `SpinoEmperorCrownProng_${i}`,
        isExteriorArmor: true,
        geoKind: 'pointedKneeSpire',
        matKey: u > 0.65 ? 'energonOrange' : 'hydraulicBrass',
        baseScale: [0.40, 0.82, 0.44],
        truckPos: [side * 0.18, hipY + 0.18, 0.65 + u * 0.55],
        truckRot: [-0.22, 0, 0],
        mechaPos: [prong * 0.16 * (1 + u * 0.8), 5.62 + u * (0.86 - Math.abs(prong) * 0.14), 0.12 - u * 0.16],
        mechaRot: [-0.14, 0, prong * -0.26],
        window: [0.54, 0.96],
        hingeArc: [prong * 0.12, 0.28, 0.14],
        beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.35, pivot: [0, headY - 0.2, 1.1] },
        limbBinding: 'head',
      };
    }

    const hIdx = i - 90; // 0..189
    const isNeckSeal = hIdx < 24;
    const isOptic = hIdx >= 24 && hIdx < 32;
    return {
      name: `SpinoSeaEmperorHelm_${i}`,
      isExteriorArmor: !isNeckSeal && hIdx % 2 === 0,
      geoKind: isNeckSeal ? 'planetaryGear' : isOptic ? 'opticVisorStrip' : hIdx % 3 === 0 ? 'battlemaskPlate' : 'helmetDome',
      matKey: isNeckSeal
        ? 'hydraulicBrass'
        : isOptic
          ? 'energonOrange'
          : hIdx % 2 === 0
            ? 'oceanicCobalt'
            : 'crimsonClearcoat',
      baseScale: isNeckSeal ? [0.56, 0.46, 0.56] : [0.48, 0.50, 0.50],
      truckPos: [side * 0.22, hipY + 0.12, 0.85 + (hIdx % 5) * 0.14],
      truckRot: [-0.22, 0, 0],
      mechaPos: isNeckSeal
        ? [side * (0.14 + (hIdx % 3) * 0.08), 4.78 + (hIdx % 4) * 0.10, 0.06]
        : [side * (0.14 + (hIdx % 3) * 0.07), 5.18 + (hIdx % 5) * 0.10, 0.10 + (isOptic ? 0.26 : 0.06)],
      mechaRot: [0, 0, 0],
      window: [0.52, 0.95],
      hingeArc: [side * 0.14, 0.22, 0.14],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.45, pivot: [0, headY - 0.2, 1.1] },
      limbBinding: isNeckSeal ? 'torso' : 'head',
    };
  });

  return makeSpinosaurus(col.finalize());
}

// ============================================================================
// 6. ANKYLOSAURUS (`j_ankylosaurus` — 1:1 Dwarven Xuanwu Turtle-Tank & Ground Meteor Wrecking-Ball)
// ============================================================================
export function buildAnkylosaurus2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'sauropod_quad';
  const legSpreadX = 1.06;
  const pivotY = 1.24;

  // GROUP 1 (`windshield_matrix`, 360): `尾椎骨节·柔性铁链`
  // Caudal tail vertebrae & armored snout -> Heavy sagging iron catenary chain (`AnkyloFlexChain_*`) from hands `[+0.55, 2.28, +0.82]` to ground mace `[+1.86, 0.56, +0.92]`!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const isChain = idx < 110;
    if (isChain) {
      const u = idx / 109; // 0 = hands `[+0.38, 2.34, +0.78]` -> 1 = ground meteor ball `[+1.86, 0.56, +0.92]`
      const sag = Math.sin(u * Math.PI) * 0.42;
      return {
        name: `AnkyloFlexChain_${i}`,
        isExteriorArmor: false,
        geoKind: idx % 2 === 0 ? 'matrixTurbineRing' : 'planetaryGear',
        matKey: idx % 3 === 0 ? 'hydraulicBrass' : 'darkGunmetal',
        baseScale: [0.46, 0.46, 0.48],
        truckPos: [side * 0.22 * (1 - u * 0.4), 1.12 - u * 0.28, -1.12 - u * 1.65],
        truckRot: [0, 0, 0],
        mechaPos: [
          0.38 + u * 1.48 + side * 0.04,
          Math.max(0.24, 2.34 * (1 - u) + 0.58 * u - sag),
          0.78 + u * 0.14,
        ],
        mechaRot: [idx % 2 === 0 ? Math.PI * 0.5 : 0, u * 1.2, 0.65],
        window: [0.24, 0.88],
        hingeArc: [0.24, 0.18, 0.16],
        beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u * 0.72, pivot: [0, 1.15, -1.12] },
        limbBinding: 'forearm_r',
      };
    }

    const sIdx = idx - 110;
    const f = sIdx / 69;
    return {
      name: `AnkyloArmoredSnoutCollar_${i}`,
      isExteriorArmor: true,
      geoKind: 'armorPlateWide',
      matKey: sIdx % 2 === 0 ? 'jungleAmber' : 'copperActuator',
      baseScale: [0.62, 0.52, 0.62],
      truckPos: [side * (0.36 * (1 - f * 0.45)), 1.08 + (1 - f) * 0.22, 1.22 + f * 1.05],
      truckRot: [0.16, 0, 0],
      mechaPos: [side * (0.28 + (sIdx % 4) * 0.22), 2.95 + (sIdx % 3) * 0.16, 0.56],
      mechaRot: [0.18, 0, 0],
      window: [0.20, 0.84],
      hingeArc: [side * 0.18, 0.18, 0.16],
      spinRole: i === 220 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: f, pivot: [0, 1.18, 1.22] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `多边刺甲·玄武背壳`
  // Full polygonal spiked osteoderm tank shell -> Clamped whole over hunched 1:1 dwarven back & shoulders (`x = ±1.72m, y = 1.95..3.92m, z = -1.08..+0.28m`)!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const colU = (idx % 14) / 13; // 0 (spine) -> 1 (spiked perimeter rim!)
    const rowU = Math.floor(idx / 14) / 14; // 0 (bottom skirt) -> 1 (high hunched shoulder dome!)
    const isRimSpike = idx % 14 >= 11 || idx % 9 === 0;
    const domeZ = -1.08 + Math.sin(rowU * Math.PI) * 0.25 + (1 - colU) * 0.18;

    return {
      name: `AnkyloXuanwuShell_${i}`,
      isExteriorArmor: true,
      geoKind: isRimSpike ? 'pointedKneeSpire' : 'armorPlatePauldron',
      matKey: isRimSpike ? 'ivoryWhiteClearcoat' : idx % 3 === 0 ? 'jungleAmber' : idx % 3 === 1 ? 'copperActuator' : 'hydraulicBrass',
      baseScale: isRimSpike ? [0.58, 0.88, 0.58] : [0.74, 0.60, 0.72],
      truckPos: [
        side * (0.18 + colU * 1.08),
        1.28 + (1 - colU * colU) * 0.48 + (isRimSpike ? 0.16 : 0),
        -1.18 + rowU * 2.42,
      ],
      truckRot: [0, 0, side * -colU * 0.85],
      mechaPos: [
        side * (0.16 + colU * 1.48 * Math.sin(0.25 + rowU * 2.5)),
        1.82 + Math.sin(rowU * Math.PI * 0.86) * 1.72 * (1 - colU * colU * 0.46),
        domeZ + colU * 0.42,
      ],
      mechaRot: [0.34, side * 0.26, side * -colU * 0.96],
      window: [0.22, 0.86],
      hingeArc: [side * 0.26, 0.22, -0.18],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: rowU, pivot: [0, 1.24, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `坦克腹底·防爆胸板`
  // Tank belly & squat forelegs -> Ultra-broad 1:1 dwarven blast-chestplate (`x = ±1.45m, y = 1.85..3.25m`) + stocky arms gripping the chain!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const isChestSlab = idx < 110;
    const segU = (idx % 20) / 19;
    const yLeg = Math.max(0.18, pivotY * (1 - segU) + 0.18 * segU);

    if (isChestSlab) {
      return {
        name: `AnkyloBlastChestSlab_${i}`,
        isExteriorArmor: idx % 2 === 0,
        geoKind: idx % 4 === 0 ? 'bumperBeam' : 'armorPlateWide',
        matKey: idx % 5 === 0 ? 'hazardStripeCoat' : idx % 2 === 0 ? 'copperActuator' : 'darkGunmetal',
        baseScale: [0.76, 0.58, 0.66],
        truckPos: [side * (0.24 + (idx % 4) * 0.22), 0.78 + (idx % 2) * 0.14, -0.95 + (idx / 109) * 2.05],
        truckRot: [0, 0, 0],
        mechaPos: [side * (0.24 + (idx % 5) * 0.24), 1.88 + (idx % 6) * 0.22, 0.28 + (idx % 3) * 0.16],
        mechaRot: [0.22, 0, 0],
        window: [0.22, 0.82],
        hingeArc: [side * 0.20, 0.16, 0.14],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: idx / 109, pivot: [0, pivotY, 0] },
        limbBinding: 'torso',
      };
    }

    const uArm = (idx - 110) / 129;
    // Both stocky dwarven arms haul on the chain toward the right-front!
    const armPos: [number, number, number] =
      side < 0
        ? [-1.42 + uArm * 1.72, 3.08 - uArm * 0.72, 0.18 + uArm * 0.62]
        : [1.46 - uArm * 0.58, 3.08 - uArm * 0.84, 0.18 + uArm * 0.68];

    return {
      name: `AnkyloDwarvenArm_${i}`,
      isExteriorArmor: true,
      geoKind: uArm < 0.48 ? 'armorPlatePauldron' : 'armorPlateBoot',
      matKey: idx % 2 === 0 ? 'jungleAmber' : 'hydraulicBrass',
      baseScale: [0.72, 0.64, 0.70],
      truckPos: [side * legSpreadX, yLeg, 1.02 + ((idx % 3) - 1) * 0.08],
      truckRot: [0, 0, 0],
      mechaPos: armPos,
      mechaRot: [-0.65, side < 0 ? -0.58 : 0.24, side * 0.28],
      window: [0.26, 0.86],
      hingeArc: [side * 0.26, 0.18, 0.14],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU, pivot: [side * legSpreadX, pivotY, 1.02] },
      limbBinding: uArm >= 0.48 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `巨型尾锤·锁链流星锤`
  // Massive solid bone tail-club -> Colossal rotating spiked Meteor Wrecking-Ball smashed on the ground beside `[+1.86, 0.56, +0.92]`!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    // Fibonacci sphere distribution around `[+1.86, 0.56, +0.92]` (`radius = 0.52m`, spikes out to `0.78m`!)
    const golden = Math.PI * (3 - Math.sqrt(5));
    const ySph = 1 - (i / 359) * 2;
    const rPlanar = Math.sqrt(Math.max(0, 1 - ySph * ySph));
    const theta = golden * i;
    const isSpike = i % 5 === 0;
    const rad = isSpike ? 0.64 : 0.44;
    const dx = Math.cos(theta) * rPlanar * rad;
    const dy = ySph * rad;
    const dz = Math.sin(theta) * rPlanar * rad;

    return {
      name: `AnkyloMeteorMace_${i}`,
      isExteriorArmor: true,
      geoKind: isSpike ? 'pointedKneeSpire' : i % 3 === 0 ? 'planetaryGear' : 'armorPlatePauldron',
      matKey: isSpike ? 'energonOrange' : i % 2 === 0 ? 'copperActuator' : 'hydraulicBrass',
      baseScale: isSpike ? [0.54, 0.86, 0.54] : [0.68, 0.64, 0.68],
      truckPos: [side * (0.48 + Math.abs(dx) * 0.45), 0.72 + dy * 0.45, -2.85 + dz * 0.55],
      truckRot: [theta, ySph, 0],
      mechaPos: [1.86 + dx, Math.max(0.14, 0.56 + dy), 0.92 + dz],
      mechaRot: [dy * 1.8, theta, -dx * 1.8],
      window: [0.24, 0.92],
      hingeArc: [0.42, 0.28, 0.26],
      spinRole: i === 359 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: 0.95, pivot: [0, 1.15, -1.12] },
      limbBinding: 'forearm_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `矮壮四足·铆地重靴`
  // Squat, ultra-thick horse-stance riveted war-boots (`x = ±1.14m, y = 0.18..1.88m` — 1:1 dwarven proportions!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.46;
    const yAlt = Math.max(0.18, pivotY * (1 - uLeg) + 0.18 * uLeg);
    return {
      name: isShin ? `ShinGreaveGuard_Ankylo_${i}` : `AnkyloSquatPillar_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uLeg > 0.78 ? 'armorPlateBoot' : isShin ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: idx % 5 === 0 ? 'hazardStripeCoat' : idx % 2 === 0 ? 'jungleAmber' : 'darkGunmetal',
      baseScale: [0.78, 0.58, 0.78],
      truckPos: [side * legSpreadX, yAlt, -1.02 + ((idx % 3) - 1) * 0.09],
      truckRot: [0, 0, 0],
      mechaPos: [
        side * (0.96 + uLeg * 0.22 + ((idx % 3) - 1) * 0.11),
        Math.max(0.18, 1.88 * (1 - uLeg) + 0.18 * uLeg),
        ((idx % 3) - 1) * 0.12 + (uLeg > 0.8 ? 0.18 : 0),
      ],
      mechaRot: [0, 0, side * -0.14],
      window: [0.16, 0.78],
      hingeArc: [side * 0.22, 0.14, -0.12],
      beastAnim: { gait, role: 'hindleg', side, limbIndex: 1, segU: uLeg, pivot: [side * legSpreadX, pivotY, -1.02] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `防爆圆桶盔·霸体`
  // Recessed cylindrical blast-proof dwarven Juggernaut helmet nestled low inside turtle collar (`headY = 3.48m`)!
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
      truckPos: [0, 1.18, 0.25],
      truckRot: [0, 0, 0],
      mechaPos: isSlit
        ? [((i % 4) - 1.5) * 0.13, 3.64, 0.82]
        : [Math.cos(ang) * 0.46, 3.32 + tier * 0.125, 0.42 + Math.sin(ang) * 0.44],
      mechaRot: [0.12, -ang, 0],
      window: [0.48, 0.95],
      hingeArc: [0, 0.22, 0.16],
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 7. PTERANODON (`j_pteranodon` — 8.4m Wings <-> Airborne 75° Hover Sky-Archer & Single-Shoulder Cloak)
// ============================================================================
export function buildPteranodon2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'avian_flap';
  const bodyY = 2.22;

  // GROUP 1 (`windshield_matrix`, 360): `尖喙头冠·复合激光大弓`
  // Spear beak + rear crest unfold symmetrically -> 2.9m Compound Laser Greatbow (`[-1.18, y=2.68..5.58, z=+1.08]`) + taut cyan laser bowstring + nocked plasma arrow!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const isString = idx < 42;
    const isPlasmaArrow = idx >= 42 && idx < 84;
    const uLimb = (idx - 84) / 95; // 0 (center grip) -> 1 (upper/lower recurve tip!)

    if (isString) {
      // V-drawn blue energy bowstring from upper tip `[-1.18, 5.56, +0.92]` -> drawn right hand `[-0.18, 4.46, +0.18]` -> lower tip `[-1.18, 2.68, +1.18]`!
      const sU = idx / 41;
      const isUpperHalf = side > 0;
      const tipY = isUpperHalf ? 5.56 : 2.68;
      const tipZ = isUpperHalf ? 0.92 : 1.18;
      return {
        name: `PteraBowString_${i}`,
        isExteriorArmor: false,
        geoKind: 'chromeLouverBar',
        matKey: 'opticCyan',
        baseScale: [0.22, 0.36, 0.22],
        truckPos: [side * 0.06, bodyY + 0.26, 1.55 + sU * 1.35],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [
          -0.18 * (1 - sU) - 1.18 * sU,
          4.46 * (1 - sU) + tipY * sU,
          0.18 * (1 - sU) + tipZ * sU,
        ],
        mechaRot: [isUpperHalf ? -0.65 : 0.72, 0.68, 0],
        window: [0.34, 0.94],
        hingeArc: [-0.28, 0.22, 0.18],
        beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: sU, pivot: [0, bodyY + 0.24, 1.45] },
        limbBinding: 'forearm_l',
      };
    }

    if (isPlasmaArrow) {
      // Charged cyan-orange plasma arrow nocked from `[-0.18, 4.46, +0.18]` aimed obliquely down-forward through bow to `[-1.62, 3.88, +1.68]`!
      const aU = (idx - 42) / 41;
      return {
        name: `PteraPlasmaArrow_${i}`,
        isExteriorArmor: false,
        geoKind: aU > 0.82 ? 'pointedKneeSpire' : 'hydraulicInnerRod',
        matKey: aU > 0.78 ? 'energonOrange' : 'opticCyan',
        baseScale: aU > 0.82 ? [0.38, 0.68, 0.38] : [0.24, 0.48, 0.24],
        truckPos: [side * 0.07, bodyY + 0.38 + aU * 0.52, 1.38 - aU * 1.35],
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

    // Upper (`side > 0`) & Lower (`side < 0`) Symmetrical Compound Greatbow Limbs!
    const dirY = side > 0 ? 1 : -1;
    return {
      name: `PteraLaserBow_${i}`,
      isExteriorArmor: true,
      geoKind: uLimb > 0.78 ? 'pointedKneeSpire' : uLimb < 0.20 ? 'planetaryGear' : 'armorWingFin',
      matKey: uLimb > 0.75 ? 'hydraulicBrass' : idx % 2 === 0 ? 'crimsonClearcoat' : 'jungleAmber',
      baseScale: [0.38, 0.68, 0.48],
      truckPos:
        side > 0
          ? [0.06, bodyY + 0.24, 1.58 + uLimb * 1.58] // Long spear beak
          : [-0.06, bodyY + 0.42 + uLimb * 0.62, 1.36 - uLimb * 1.52], // Long rear balance crest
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

  // GROUP 2 (`grille_abdomen`, 420): `轻质龙骨·空战胸甲`
  // Slender hollow airframe keel -> 75° waist-twisted (`yaw = -1.22 rad`) levitating ranger torso (`y = 3.15..4.68m`)!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 209;
    const twistYaw = -0.35 - u * 0.88; // Progressive 75° archer waist twist!
    const lx = side * (0.14 + (idx % 4) * 0.11);
    const lz = -0.10 + (idx % 3) * 0.11;
    return {
      name: `PteraAirframeChest_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx === 0 ? 'matrixCoreCrystal' : idx % 2 === 0 ? 'armorPlateTapered' : 'solidInnerHull',
      matKey: idx === 0 ? 'opticCyan' : idx % 3 === 0 ? 'crimsonClearcoat' : idx % 3 === 1 ? 'jungleAmber' : 'brushedTitanium',
      baseScale: [0.50, 0.46, 0.50],
      truckPos: [side * (0.22 + (idx % 3) * 0.13), bodyY - 0.32 + (idx % 3) * 0.16, -0.75 + u * 1.82],
      truckRot: [-0.14, 0, 0],
      mechaPos: [
        lx * Math.cos(twistYaw) + lz * Math.sin(twistYaw),
        3.18 + u * 1.48,
        -lx * Math.sin(twistYaw) + lz * Math.cos(twistYaw),
      ],
      mechaRot: [0, twistYaw, 0],
      window: [0.22, 0.82],
      hingeArc: [side * 0.18, 0.16, 0.14],
      spinRole: idx === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, bodyY, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `超宽翼膜·单肩猎人披风`
  // 8.4m gliding wings -> Fold asymmetrically over the RIGHT/REAR shoulder as a dashing single-shoulder hunter cloak (`PteraHunterCloak_*`) + full-moon bow-drawing arms!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const isCloak = idx < 165;
    if (isCloak) {
      const spanIdx = idx % 33;
      const chordRow = Math.floor(idx / 33); // 0..4
      const uSpan = spanIdx / 32;
      const cloakFold = chordRow / 4;
      // Both wings sweep over the right/back shoulder (`x = +0.18..+2.05m, y = 4.82 -> 1.98m, z = -0.36..-1.32m`)!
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
          side * (0.50 + uSpan * 3.72),
          bodyY + 0.16 + Math.sin(uSpan * Math.PI * 0.74) * 0.68 - chordRow * 0.07,
          0.52 - uSpan * 0.88 - chordRow * 0.30,
        ],
        truckRot: [0.12, side * -0.18, side * 0.14],
        mechaPos: [cloakX, cloakY, cloakZ],
        mechaRot: [0.28, -0.35, -0.38 - cloakFold * 0.12],
        window: [0.24, 0.88],
        hingeArc: [side * 0.34, 0.26, -0.22],
        beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: uSpan, pivot: [side * 0.48, bodyY + 0.16, 0.45] },
        limbBinding: 'torso',
      };
    }

    const aIdx = idx - 165; // 0..74 -> Bow-holding outstretched Left Arm & String-drawing Right Arm!
    const uArm = aIdx / 74;
    return {
      name: `PteraArcherArm_${i}`,
      isExteriorArmor: aIdx % 2 === 0,
      geoKind: uArm < 0.42 ? 'armorPlatePauldron' : 'armorPlateShin',
      matKey: aIdx % 2 === 0 ? 'crimsonClearcoat' : 'hydraulicBrass',
      baseScale: [0.48, 0.48, 0.52],
      truckPos: [side * 0.48, bodyY - 0.30, 0.32 - (aIdx % 4) * 0.15],
      truckRot: [0.42, 0, 0],
      mechaPos:
        side < 0
          ? [-0.52 - uArm * 0.66, 4.46 - uArm * 0.32, 0.38 + uArm * 0.68] // Outstretched left bow arm!
          : [0.62 - uArm * 0.78, 4.52 - Math.sin(uArm * Math.PI) * 0.12 - uArm * 0.06, -0.44 + uArm * 0.62], // Bent right hand pulling bowstring to cheek!
      mechaRot: [side < 0 ? -1.18 : -0.45, -0.72, side * 0.22],
      window: [0.26, 0.86],
      hingeArc: [side * 0.22, 0.18, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.45, pivot: [0, bodyY, 0.2] },
      limbBinding: uArm >= 0.48 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `翼指骨节·浮游箭羽舱`
  // Wing-finger phalanges -> Floating laser arrow-quiver pods (`PteraFloatingQuiver_*`) hovering at `[+1.24, 4.98, -0.68]`!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const podSlot = idx % 6;
    const uPod = Math.floor(idx / 6) / 29;
    return {
      name: `PteraFloatingQuiver_${i}`,
      isExteriorArmor: true,
      geoKind: uPod > 0.78 ? 'opticVisorStrip' : 'hydraulicOuterBarrel',
      matKey: uPod > 0.78 ? 'opticCyan' : idx % 2 === 0 ? 'hydraulicBrass' : 'crimsonClearcoat',
      baseScale: [0.36, 0.52, 0.38],
      truckPos: [side * (1.85 + uPod * 1.85), bodyY + 0.28, 0.35 - uPod * 0.55],
      truckRot: [0, 0, side * 0.2],
      mechaPos: [
        0.95 + podSlot * 0.16,
        4.65 + uPod * 0.86 + (side > 0 ? 0.18 : 0),
        -0.58 - podSlot * 0.08,
      ],
      mechaRot: [0.58, -0.45, 0],
      window: [0.24, 0.88],
      hingeArc: [0.32, 0.26, -0.22],
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: 0.45 + uPod * 0.45, pivot: [side * 0.48, bodyY + 0.16, 0.45] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `抓握后爪·浮空钩足`
  // Grasping talons -> Airborne levitating raptor hook-feet (`minMechaY >= 1.52m` — strictly airborne!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.48;
    // Left leg slightly bent higher (`y = 3.22 -> 1.92m`), Right leg extended gracefully downward (`y = 3.22 -> 1.54m`)!
    const footY = side < 0 ? 1.92 : 1.54;
    const my = 3.22 * (1 - uLeg) + footY * uLeg;
    const mx = side * (0.42 + uLeg * 0.12) + ((idx % 3) - 1) * 0.06;
    const mz = (side < 0 ? 0.34 : -0.26) * uLeg + (side < 0 && !isShin ? 0.22 * Math.sin(uLeg * Math.PI * 2) : 0);

    return {
      name: isShin ? `ShinGreaveGuard_Ptera_${i}` : `PteraHoverThigh_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uLeg > 0.84 ? 'clawToeSegment' : isShin ? 'armorPlateShin' : 'armorPlateTapered',
      matKey: uLeg > 0.84 ? 'hydraulicBrass' : idx % 2 === 0 ? 'crimsonClearcoat' : 'carbonStealth',
      baseScale: [0.48, 0.54, 0.50],
      truckPos: [side * 0.44, bodyY - 0.52 - uLeg * 0.36, -0.45 - uLeg * 0.48],
      truckRot: [0.45, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [uLeg > 0.84 ? 0.65 : side < 0 ? -0.28 : 0.18, -0.68, 0],
      window: [0.18, 0.82],
      hingeArc: [side * 0.20, 0.18, -0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.65, pivot: [0, bodyY, -0.4] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `破风流线尖盔·锁敌`
  // Streamlined wind-splitting long-crest sniper helm turned left-forward along the bow's aim line (`headY = 5.14m`)!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isRearCrest = i < 96;
    const u = (i % 96) / 95;
    return {
      name: isRearCrest ? `PteraStreamlineCrest_${i}` : `PteraSkyArcherHelm_${i}`,
      isExteriorArmor: i >= 12,
      geoKind: i < 8 ? 'opticVisorStrip' : isRearCrest ? 'pointedKneeSpire' : 'helmetDome',
      matKey: i < 8 ? 'opticCyan' : i % 2 === 0 ? 'crimsonClearcoat' : 'hydraulicBrass',
      baseScale: isRearCrest ? [0.36, 0.72, 0.44] : [0.44, 0.46, 0.48],
      truckPos: [0, bodyY, 0.3],
      truckRot: [0, 0, 0],
      mechaPos: isRearCrest
        ? [0.12 + u * 0.68, 5.18 + u * 0.46, -0.08 - u * 0.65]
        : [side * 0.13, 4.92 + (i % 4) * 0.10, 0.08 + (i < 8 ? 0.24 : 0.04)],
      mechaRot: [0.16, -0.82, 0],
      window: [0.50, 0.96],
      hingeArc: [0.18, 0.24, 0.14],
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 8. DILOPHOSAURUS (`j_dilophosaurus` — Venom Neck Frills <-> Half-Masked Twin Iron Fans Trickster)
// ============================================================================
export function buildDilophosaurus2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'theropod_biped';
  const headY = 2.48;
  const headZ = 1.56;
  const hipY = 1.78;
  const hipX = 0.72;

  // GROUP 1 (`windshield_matrix`, 360): `折叠颈伞·双持奇门铁扇`
  // Left & Right colorful neck frills detach into both hands ->
  // Right Iron Fan (`DilophoIronFan_R_*`, 180 parts) held at `[+0.22, 4.76, +0.62]` HALF-MASKING THE FACE!
  // Left Iron Fan (`DilophoIronFan_L_*`, 180 parts) pointed obliquely forward at `[-1.28, 3.88, +0.98]`!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const isRightFan = i % 2 === 1;
    const side = (isRightFan ? 1 : -1) as -1 | 1;
    const fanIdx = Math.floor(i / 2); // 0..179 per fan!
    const ribIdx = fanIdx % 18; // 18 radial serrated steel fan ribs!
    const rSeg = Math.floor(fanIdx / 18) / 9; // 0 (fan rivet) -> 1 (serrated venom edge!)
    const fanTheta = -1.35 + (ribIdx / 17) * 2.70; // Wide 155° open semicircle!
    const altAng = -0.95 + (ribIdx / 17) * 2.05;
    const altRad = 0.22 + rSeg * 0.68;

    const mRad = 0.12 + rSeg * (isRightFan ? 0.56 : 0.68);
    const mechaPos: [number, number, number] = isRightFan
      ? [
          0.18 + Math.sin(fanTheta) * mRad,
          4.54 + Math.cos(fanTheta) * mRad * 0.72, // Tops out at y=4.94m right below glowing trickster eyes (y=5.06m)!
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
      matKey:
        rSeg > 0.78
          ? 'opticCyan'
          : ribIdx % 3 === 0
            ? 'dragonEmerald'
            : ribIdx % 2 === 0
              ? 'venomViolet'
              : 'mirrorChrome',
      baseScale: [0.34, 0.54, 0.34],
      truckPos: [side * (0.18 + Math.cos(altAng) * altRad), headY + Math.sin(altAng) * altRad, headZ - 0.16],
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

  // GROUP 2 (`grille_abdomen`, 420): `毒腺喉囊·荧光生化炉`
  // Venomous throat sac -> Glowing neon-emerald/cyan bio-plasma reactor chest & agile waist!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 209;
    const isBioCore = idx < 36;
    return {
      name: isBioCore ? `DilophoBioPlasmaCore_${i}` : `DilophoTricksterTorso_${i}`,
      isExteriorArmor: !isBioCore && idx % 2 === 0,
      geoKind: i === 0 ? 'matrixCoreCrystal' : isBioCore ? 'ocularIrisRing' : 'armorPlateTapered',
      matKey: isBioCore ? (idx % 2 === 0 ? 'opticCyan' : 'dragonEmerald') : idx % 2 === 0 ? 'venomViolet' : 'carbonStealth',
      baseScale: [0.52, 0.48, 0.52],
      truckPos: [side * (0.24 + (idx % 3) * 0.14), hipY - 0.22 + (idx % 4) * 0.16, -0.62 + u * 1.92],
      truckRot: [-0.18, 0, 0],
      mechaPos: isBioCore
        ? [side * 0.16, 4.02 + (idx % 4) * 0.08, 0.42]
        : [side * (0.14 + (idx % 4) * 0.13), 2.86 + u * 1.65, -0.10 + (idx % 3) * 0.12],
      mechaRot: [0.06, -0.26, 0],
      window: [0.22, 0.82],
      hingeArc: [side * 0.18, 0.16, 0.14],
      spinRole: i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, hipY, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `灵巧前爪·暗器袖箭`
  // Nimble foreclaws -> Hidden sleeve-dart gauntlets: Right arm bent up to face `[+0.24, 4.58, +0.56]`, Left arm extended forward-left `[-1.28, 3.88, +0.92]`!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uArm = idx / 239;
    const segU = (idx % 24) / 23;
    return {
      name: `DilophoSleeveDartArm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uArm > 0.78 && idx % 4 === 0 ? 'pointedKneeSpire' : uArm < 0.42 ? 'armorPlatePauldron' : 'armorPlateShin',
      matKey: uArm > 0.78 && idx % 4 === 0 ? 'opticCyan' : idx % 2 === 0 ? 'venomViolet' : 'dragonEmerald',
      baseScale: [0.50, 0.50, 0.52],
      truckPos: [side * 0.46, hipY - 0.14 - segU * 0.68, 0.92 + segU * 0.45],
      truckRot: [0.62, 0, 0],
      mechaPos:
        side > 0
          ? [0.98 * (1 - uArm) + 0.24 * uArm, 4.46 - Math.sin(uArm * Math.PI) * 0.42 + uArm * 0.12, 0.04 + uArm * 0.52]
          : [-0.98 - uArm * 0.30, 4.42 - uArm * 0.54, 0.08 + uArm * 0.84],
      mechaRot: [side > 0 ? -1.42 : -0.82, 0, side * 0.24],
      window: [0.24, 0.86],
      hingeArc: [side * 0.24, 0.18, 0.14],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU, pivot: [side * 0.46, hipY - 0.12, 0.92] },
      limbBinding: uArm >= 0.48 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `斑斓长尾·毒雾喷管`
  // Spotted long tail -> Twin curved S-shaped dorsal venom-mist exhaust pipes (`y = 2.85..4.68m, z = -0.38..-1.15m`)!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 179;
    return {
      name: `DilophoVenomMistPipe_${i}`,
      isExteriorArmor: true,
      geoKind: u > 0.84 ? 'smokestackMuzzleTip' : 'curvedExhaustElbow',
      matKey: u > 0.82 ? 'opticCyan' : idx % 3 === 0 ? 'dragonEmerald' : 'venomViolet',
      baseScale: [0.58, 0.58, 0.58],
      truckPos: [side * (0.28 * (1 - u * 0.65)), hipY - 0.06 - u * 0.42, -0.68 - u * 2.55],
      truckRot: [-0.12, 0, 0],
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

  // GROUP 5 (`chassis_legs_wings`, 580): `弹跳后肢·鬼步曲腿`
  // Agile side-angled half-crouched phantom-step trickster legs!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.46;
    const tSeg = isShin ? (uLeg - 0.46) / 0.54 : uLeg / 0.46;
    const yAlt = Math.max(0.18, hipY * (1 - uLeg) + 0.18 * uLeg);

    return {
      name: isShin ? `ShinGreaveGuard_Dilopho_${i}` : `DilophoPhantomThigh_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uLeg > 0.86 ? 'clawToeSegment' : isShin ? 'armorPlateShin' : 'armorPlateTapered',
      matKey: idx % 3 === 0 ? 'venomViolet' : idx % 3 === 1 ? 'dragonEmerald' : 'carbonStealth',
      baseScale: [0.54, 0.58, 0.54],
      truckPos: [side * hipX, yAlt, -0.14 + ((idx % 3) - 1) * 0.08],
      truckRot: [isShin ? 0.28 : -0.34, 0, 0],
      mechaPos: [
        side * (0.62 + Math.sin(uLeg * Math.PI) * 0.14),
        isShin ? Math.max(0.18, 1.48 * (1 - tSeg) + 0.18 * tSeg) : 2.82 * (1 - tSeg) + 1.48 * tSeg,
        (side < 0 ? 0.36 : -0.28) * uLeg + (isShin ? 0 : 0.24 * tSeg),
      ],
      mechaRot: [isShin ? 0.22 : -0.32, -0.26, 0],
      window: [0.16, 0.78],
      hingeArc: [side * 0.20, 0.16, -0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: 0, segU: uLeg, pivot: [side * hipX, hipY, -0.14] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `双月头冠·鬼面妖盔`
  // 16°-cocked (`rz = +0.28 rad`) Oni-Mask Trickster Helm (`headY = 5.06m`) crowned with prominent Twin Crescent Moon Crests!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isTwinMoonCrest = i < 120;
    const u = (i % 60) / 59;

    if (isTwinMoonCrest) {
      return {
        name: `DilophoTwinMoonCrest_${i}`,
        isExteriorArmor: true,
        geoKind: 'cybertronianEarFin',
        matKey: u > 0.68 ? 'opticCyan' : i % 3 === 0 ? 'hydraulicBrass' : 'dragonEmerald',
        baseScale: [0.44, 0.88, 0.78],
        truckPos: [side * 0.16, headY + 0.34 + Math.sin(u * Math.PI) * 0.32, headZ - 0.10 + u * 0.68],
        truckRot: [0.16, 0, side * -0.16],
        mechaPos: [
          side * (0.18 + u * 0.12) - 0.08,
          5.22 + Math.sin(u * Math.PI) * 0.56,
          0.02 + (u - 0.5) * 0.62,
        ],
        mechaRot: [0.12, -0.18, 0.28 + side * -0.18], // Cocked 16° head tilt!
        window: [0.36, 0.94],
        hingeArc: [side * 0.18, 0.24, 0.14],
        beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.95, pivot: [0, headY, headZ - 0.35] },
        limbBinding: 'head',
      };
    }

    const hIdx = i - 120;
    return {
      name: `DilophoOniTricksterMask_${i}`,
      isExteriorArmor: hIdx >= 8,
      geoKind: hIdx < 8 ? 'opticVisorStrip' : 'battlemaskPlate',
      matKey: hIdx < 8 ? 'opticCyan' : hIdx % 2 === 0 ? 'venomViolet' : 'ivoryWhiteClearcoat',
      baseScale: [0.44, 0.44, 0.46],
      truckPos: [side * 0.18, headY - 0.08, headZ + (hIdx % 4) * 0.16],
      truckRot: [0, 0, 0],
      mechaPos: [side * 0.15, 4.94 + (hIdx % 3) * 0.09, 0.18 + (hIdx < 8 ? 0.24 : 0.06)],
      mechaRot: [0.06, -0.18, 0.28], // Cocked 16° sly head tilt!
      window: [0.46, 0.95],
      hingeArc: [side * 0.14, 0.20, 0.14],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.90, pivot: [0, headY, headZ - 0.35] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 9. PARASAUROLOPHUS (`j_parasaurolophus` — Trombone Crest <-> Subwoofer Infrasonic Horn Artillerist)
// ============================================================================
export function buildParasaurolophus2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'theropod_biped';
  const headY = 2.74;
  const headZ = 1.54;
  const hipY = 1.92;
  const hipX = 0.80;

  // GROUP 1 (`windshield_matrix`, 360): `管状头冠·次声波号角炮`
  // Long curved tubular trombone crest -> Colossal Flared-Bell Subwoofer Infrasonic Horn Cannon cradled across chest (`z = -0.35..+1.92, bell radius = 0.62m`)!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const uHorn = idx / 179; // 0 = rear acoustic chamber `[-0.38, 3.32, -0.32]` -> 1 = huge flared megaphone bell `[0, 3.68, +1.92]`!
    const ringAng = ((i % 20) / 20) * Math.PI * 2;
    // Exponential horn flare (`r = 0.16 -> 0.64m` at mouth!)
    const hornRad = 0.15 + Math.pow(uHorn, 2.4) * 0.50;

    return {
      name: uHorn > 0.78 ? `ParasaurWoofer_${i}` : `ParasaurSonicHorn_${i}`,
      isExteriorArmor: uHorn <= 0.88,
      geoKind: uHorn > 0.88 ? 'matrixTurbineRing' : idx % 3 === 0 ? 'smokestackMuzzleTip' : 'hydraulicOuterBarrel',
      matKey: uHorn > 0.82 ? (idx % 2 === 0 ? 'opticCyan' : 'hydraulicBrass') : idx % 2 === 0 ? 'royalBlueClearcoat' : 'hydraulicBrass',
      baseScale: [0.42, 0.52, 0.46],
      truckPos: [
        side * 0.11 * (1 - uHorn * 0.45),
        headY + 0.24 + uHorn * 0.92,
        headZ + 0.22 - uHorn * 1.78,
      ],
      truckRot: [-1.08, 0, 0],
      mechaPos: [
        -0.38 * (1 - uHorn) + Math.cos(ringAng) * hornRad,
        3.32 + uHorn * 0.36 + Math.sin(ringAng) * hornRad,
        -0.32 + uHorn * 2.24,
      ],
      mechaRot: [Math.PI * 0.44, 0.16 * (1 - uHorn), ringAng],
      window: [0.24, 0.90],
      hingeArc: [side * 0.24, -0.22, 0.26],
      spinRole: i === 359 ? 'cannon_barrel' : i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.92, pivot: [0, headY, headZ - 0.35] },
      limbBinding: 'forearm_r',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `共鸣腔体·低音炮胸甲`
  // Acoustic chest cavity -> Leaned-back (`-12°` counterweight!) dual-woofer chestplate (`ParasaurWoofer_*`)!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 209;
    const isChestWoofer = idx < 48;
    const wAng = ((idx % 16) / 16) * Math.PI * 2;

    return {
      name: isChestWoofer ? `ParasaurWoofer_Chest_${i}` : `ParasaurAcousticTorso_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isChestWoofer ? 'ocularIrisRing' : 'armorPlateWide',
      matKey: isChestWoofer ? (idx % 2 === 0 ? 'opticCyan' : 'hydraulicBrass') : idx % 2 === 0 ? 'royalBlueClearcoat' : 'dragonEmerald',
      baseScale: [0.54, 0.52, 0.54],
      truckPos: [side * (0.28 + (idx % 3) * 0.15), hipY - 0.24 + (idx % 4) * 0.18, -0.65 + u * 1.92],
      truckRot: [-0.18, 0, 0],
      mechaPos: isChestWoofer
        ? [side * 0.38 + Math.cos(wAng) * 0.18, 4.38 + Math.sin(wAng) * 0.18, 0.28]
        : [side * (0.16 + (idx % 4) * 0.14), 2.96 + u * 1.72, 0.08 - u * 0.36], // -12° leaned-back balance!
      mechaRot: [-0.21, 0, 0],
      window: [0.22, 0.82],
      hingeArc: [side * 0.18, 0.16, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, hipY, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `扁平吻部·分音护肩`
  // Duck-bill snout & forelimbs -> Frequency-splitter pauldrons & two-handed subwoofer-cradling arms!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uArm = idx / 239;
    const segU = (idx % 24) / 23;
    return {
      name: `ParasaurSplitterArm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uArm < 0.38 ? 'armorPlatePauldron' : 'armorPlateShin',
      matKey: idx % 3 === 0 ? 'royalBlueClearcoat' : idx % 3 === 1 ? 'hydraulicBrass' : 'dragonEmerald',
      baseScale: [0.56, 0.54, 0.56],
      truckPos: [side * 0.48, hipY - 0.14 - segU * 0.75, 0.94 + segU * 0.48],
      truckRot: [0.58, 0, 0],
      mechaPos: [
        side * (1.12 - uArm * 0.68),
        4.48 - uArm * 1.12,
        -0.18 + uArm * (side < 0 ? 1.48 : 0.98),
      ],
      mechaRot: [-0.95, side * -0.38, side * 0.22],
      window: [0.24, 0.86],
      hingeArc: [side * 0.24, 0.18, 0.14],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU, pivot: [side * 0.48, hipY - 0.12, 0.94] },
      limbBinding: uArm >= 0.48 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `宽扁龙尾·声学稳定翼`
  // Broad flat ornithopod tail -> Twin rear tuning-fork acoustic stabilizer wings (`y = 2.65..4.85m, z = -0.58..-1.48m`)!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 179;
    return {
      name: `ParasaurTuningWing_${i}`,
      isExteriorArmor: true,
      geoKind: idx % 4 === 0 ? 'chromeLouverBar' : 'armorWingFin',
      matKey: u > 0.76 ? 'opticCyan' : idx % 2 === 0 ? 'dragonEmerald' : 'royalBlueClearcoat',
      baseScale: [0.46, 0.68, 0.62],
      truckPos: [side * (0.28 * (1 - u * 0.55)), hipY - 0.06 - u * 0.42, -0.68 - u * 2.62],
      truckRot: [-0.10, 0, 0],
      mechaPos: [side * (0.48 + u * 1.24), 3.65 + (idx % 2 === 0 ? 1 : -1) * u * 1.08, -0.56 - u * 0.88],
      mechaRot: [-0.22, side * -0.28, side * -0.45],
      window: [0.22, 0.86],
      hingeArc: [side * 0.28, 0.20, -0.18],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, hipY, -0.68] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `强健后腿·减震驻立腿`
  // Shock-absorbing wide front-back braced artillery legs!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.48;
    const yAlt = Math.max(0.18, hipY * (1 - uLeg) + 0.18 * uLeg);

    return {
      name: isShin ? `ShinGreaveGuard_Parasaur_${i}` : `ParasaurDamperThigh_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uLeg > 0.86 ? 'armorPlateBoot' : idx % 5 === 0 ? 'hydraulicOuterBarrel' : isShin ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: idx % 5 === 0 ? 'hydraulicBrass' : idx % 2 === 0 ? 'royalBlueClearcoat' : 'dragonEmerald',
      baseScale: [0.60, 0.62, 0.60],
      truckPos: [side * hipX, yAlt, -0.14 + ((idx % 3) - 1) * 0.09],
      truckRot: [isShin ? 0.26 : -0.32, 0, 0],
      mechaPos: [
        side * (0.72 + ((idx % 3) - 1) * 0.08),
        Math.max(0.18, 2.95 * (1 - uLeg) + 0.18 * uLeg),
        (side < 0 ? 0.42 : -0.46) * uLeg,
      ],
      mechaRot: [side < 0 ? -0.14 : 0.16, 0, 0],
      window: [0.16, 0.78],
      hingeArc: [side * 0.20, 0.16, -0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: 0, segU: uLeg, pivot: [side * hipX, hipY, -0.14] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `调音律动头盔·声呐`
  // Equalizer-visor sonar helm (`[-0.24m` leaned back at `headY = 5.26m`) + 3 concentric air-refraction sonic rings (`ParasaurSonicRing_*`) in front of horn muzzle!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const isSonicRing = i < 108;
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;

    if (isSonicRing) {
      const ringIdx = i % 3;
      const ang = (Math.floor(i / 3) / 36) * Math.PI * 2;
      const rRing = 0.48 + ringIdx * 0.22;
      return {
        name: `ParasaurSonicRing_${i}`,
        isExteriorArmor: false,
        geoKind: 'chromeLouverBar',
        matKey: 'opticCyan',
        baseScale: [0.24, 0.34, 0.24],
        truckPos: [Math.cos(ang) * 0.38, headY + 0.72 + ringIdx * 0.18, headZ - 0.65],
        truckRot: [0, 0, ang],
        mechaPos: [Math.cos(ang) * rRing, 3.68 + Math.sin(ang) * rRing, 2.05 + ringIdx * 0.45],
        mechaRot: [0, 0, ang],
        window: [0.36, 0.96],
        hingeArc: [0, 0.24, 0.35],
        beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.96, pivot: [0, headY, headZ - 0.35] },
        limbBinding: 'forearm_r',
      };
    }

    const hIdx = i - 108;
    return {
      name: `ParasaurSonarHelm_${i}`,
      isExteriorArmor: hIdx >= 10,
      geoKind: hIdx < 10 ? 'opticVisorStrip' : hIdx % 3 === 0 ? 'cybertronianEarFin' : 'helmetDome',
      matKey: hIdx < 10 ? 'opticCyan' : hIdx % 2 === 0 ? 'royalBlueClearcoat' : 'hydraulicBrass',
      baseScale: [0.46, 0.48, 0.48],
      truckPos: [side * 0.16, hipY, 0.2],
      truckRot: [0, 0, 0],
      mechaPos: [side * (0.14 + (hIdx % 3) * 0.06), 5.08 + (hIdx % 4) * 0.10, -0.26 + (hIdx < 10 ? 0.28 : 0.04)],
      mechaRot: [-0.14, 0, 0],
      window: [0.50, 0.95],
      hingeArc: [side * 0.14, 0.20, 0.14],
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 10. ALLOSAURUS (`j_allosaurus` — Hatchet Jaw <-> Beast-Face Devourer Chest & Crossed Chainsaw Axes)
// ============================================================================
export function buildAllosaurus2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'theropod_biped';
  const headY = 2.68;
  const headZ = 1.68;
  const hipY = 1.96;
  const hipX = 0.86;

  // GROUP 1 (`windshield_matrix`, 360): `怒张龙首·吞天兽面胸`
  // Entire roaring Allosaurus skull clamps dead-center onto chest (`[0, 3.98, +0.76]`) with wide-open upper & lower jaws (`AlloBeastChestJaw_*`)!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const isLowerJaw = idx % 2 === 1;
    const uSnout = idx / 179;
    const isTooth = idx % 7 === 0 && uSnout > 0.25;
    const isThroatFurnace = idx < 18;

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
      baseScale: isTooth ? [0.36, 0.62, 0.36] : [0.58, 0.48, 0.62],
      truckPos: [
        side * (0.32 * (1 - uSnout * 0.45)),
        headY + (isLowerJaw ? -0.32 : 0.14) - uSnout * 0.08,
        headZ - 0.35 + uSnout * 1.42,
      ],
      truckRot: [isLowerJaw ? 0.34 : -0.18, side * 0.12, 0],
      mechaPos: isThroatFurnace
        ? [side * 0.16, 3.96, 0.68]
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

  // GROUP 2 (`grille_abdomen`, 420): `背部排气管·狂化喷口`
  // Dorsal ridge & ribs -> 8 glowing orange-red Berserker dorsal supercharger exhaust stacks (`y = 4.45..5.65, z = -0.52`) + muscular forward-leaning abdomen!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const isExhaustStack = idx < 88;
    const u = idx / 209;

    if (isExhaustStack) {
      const pipeIdx = idx % 4; // 4 pipes per side = 8 berserker dorsal pipes!
      const uPipe = Math.floor(idx / 4) / 21;
      return {
        name: `AlloBerserkerExhaust_${i}`,
        isExteriorArmor: false,
        geoKind: uPipe > 0.80 ? 'smokestackMuzzleTip' : 'smokestackPipe',
        matKey: uPipe > 0.76 ? 'energonOrange' : idx % 2 === 0 ? 'heatBluedTitanium' : 'darkGunmetal',
        baseScale: [0.58, 0.48, 0.58],
        truckPos: [side * 0.12, hipY + 0.42 + uPipe * 0.26, 0.95 - (idx / 87) * 2.15],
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

    return {
      name: `AlloMuscularAbdomen_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx % 2 === 0 ? 'armorPlateWide' : 'corrugatedRadiatorCore',
      matKey: idx % 3 === 0 ? 'crimsonClearcoat' : idx % 3 === 1 ? 'brushedTitanium' : 'darkGunmetal',
      baseScale: [0.60, 0.54, 0.58],
      truckPos: [side * (0.28 + (idx % 3) * 0.16), hipY - 0.26 + (idx % 4) * 0.18, -0.68 + u * 1.88],
      truckRot: [-0.18, 0, 0],
      mechaPos: [side * (0.18 + (idx % 4) * 0.15), 2.75 + ((idx - 88) / 121) * 1.45, -0.08 + ((idx - 88) / 121) * 0.36],
      mechaRot: [0.32, 0, 0], // Forward-lunging berserker torso!
      window: [0.22, 0.80],
      hingeArc: [side * 0.18, 0.16, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, hipY, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `三指前爪·撕裂肩刺`
  // 3-fingered ripping claws -> Spiked berserker pauldrons & wide-flung X-slash arms (`[±1.24, 4.48, +0.25] -> [±1.68, 3.74, +0.76]`)!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uArm = idx / 239;
    const segU = (idx % 24) / 23;
    const isShoulderSpike = idx < 42 && idx % 3 === 0;
    return {
      name: isShoulderSpike ? `AlloRipClaw_${i}` : `AlloBerserkerArm_${i}`,
      isExteriorArmor: true,
      geoKind: isShoulderSpike ? 'pointedKneeSpire' : uArm < 0.45 ? 'armorPlatePauldron' : 'armorPlateShin',
      matKey: isShoulderSpike ? 'mirrorChrome' : idx % 2 === 0 ? 'crimsonClearcoat' : 'hydraulicBrass',
      baseScale: isShoulderSpike ? [0.54, 0.92, 0.54] : [0.62, 0.58, 0.62],
      truckPos: [side * 0.52, hipY - 0.14 - segU * 0.78, 0.96 + segU * 0.50],
      truckRot: [0.64, 0, 0],
      mechaPos: [
        side * (1.22 + uArm * 0.52 + (isShoulderSpike ? 0.24 : 0)),
        4.48 - uArm * 0.76 + (isShoulderSpike ? 0.38 : 0),
        0.24 + uArm * 0.54,
      ],
      mechaRot: [-0.62, side * 0.35, side * (isShoulderSpike ? -0.58 : 0.36)],
      window: [0.24, 0.86],
      hingeArc: [side * 0.26, 0.20, 0.14],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU, pivot: [side * 0.50, hipY - 0.12, 0.96] },
      limbBinding: uArm >= 0.48 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `背脊尾刃·双持链锯战斧`
  // Serrated tail & dorsal blades split into both hands -> Twin high-RPM spinning Chainsaw Battleaxes (`AlloChainsawAxe_*` + `AlloChainsawTooth_*`) swung wide!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179 per axe!
    const isAxeHead = idx >= 65;
    const isChainTooth = idx >= 120;
    const uShaft = idx / 64;
    const hAng = ((idx - 65) / 114) * Math.PI * 1.35 - Math.PI * 0.68;
    const uTail = idx / 179;

    // Crossed outward battleaxe slash: hafts angled diagonally outward-forward `[±1.68, 3.74, +0.76]` -> giant crescent chainsaw heads at `[±2.28, 4.18, +1.52]`!
    const axeCenterX = side * 2.26;
    const axeCenterY = 4.16;
    const axeCenterZ = 1.48;
    const headR = isChainTooth ? 0.74 : 0.52;

    const mechaPos: [number, number, number] = !isAxeHead
      ? [side * (1.48 + uShaft * 0.78), 3.42 + uShaft * 0.74, 0.42 + uShaft * 1.06]
      : [
          axeCenterX + side * Math.cos(hAng) * 0.28,
          axeCenterY + Math.sin(hAng) * headR,
          axeCenterZ + Math.cos(hAng) * headR,
        ];

    return {
      name: isChainTooth ? `AlloChainsawTooth_${i}` : `AlloChainsawAxe_${i}`,
      isExteriorArmor: true,
      geoKind: isChainTooth ? 'pointedKneeSpire' : isAxeHead ? 'armorWingFin' : 'hydraulicOuterBarrel',
      matKey: isChainTooth ? (idx % 2 === 0 ? 'energonOrange' : 'mirrorChrome') : isAxeHead ? 'crimsonClearcoat' : 'hydraulicBrass',
      baseScale: isChainTooth ? [0.36, 0.56, 0.36] : isAxeHead ? [0.42, 0.66, 0.64] : [0.38, 0.62, 0.38],
      truckPos: [side * (0.30 * (1 - uTail * 0.62)), hipY - 0.06 - uTail * 0.45, -0.72 - uTail * 2.72],
      truckRot: [-0.12, 0, 0],
      mechaPos,
      mechaRot: [0.68, side * 0.48, side * -0.52 + (isAxeHead ? hAng : 0)],
      window: [0.24, 0.92],
      hingeArc: [side * 0.36, 0.24, 0.22],
      spinRole: i === 358 ? 'sword_blade' : i === 359 ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: uTail, pivot: [0, hipY, -0.72] },
      limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `肌肉后肢·狂奔战腿`
  // Wide-striding (`x = ±0.96m`) forward-lunging Berserker predator legs!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.48;
    const yAlt = Math.max(0.18, hipY * (1 - uLeg) + 0.18 * uLeg);

    return {
      name: isShin ? `ShinGreaveGuard_Allo_${i}` : `AlloBerserkerThigh_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uLeg > 0.86 ? 'clawToeSegment' : isShin ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: idx % 3 === 0 ? 'crimsonClearcoat' : idx % 3 === 1 ? 'brushedTitanium' : 'darkGunmetal',
      baseScale: [0.66, 0.64, 0.66],
      truckPos: [side * hipX, yAlt, -0.14 + ((idx % 3) - 1) * 0.09],
      truckRot: [isShin ? 0.28 : -0.34, 0, 0],
      mechaPos: [
        side * (0.72 + uLeg * 0.28 + ((idx % 3) - 1) * 0.09),
        Math.max(0.18, 2.78 * (1 - uLeg) + 0.18 * uLeg),
        (side < 0 ? 0.46 : -0.38) * uLeg,
      ],
      mechaRot: [side < 0 ? -0.22 : 0.24, 0, side * -0.12],
      window: [0.16, 0.78],
      hingeArc: [side * 0.22, 0.16, -0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: 0, segU: uLeg, pivot: [side * hipX, hipY, -0.14] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `眼上双角·恶鬼角盔`
  // Pair of sharp crimson lacrimal brow horns -> Forward-pitched Crimson-Horned Oni Berserker Helm (`[0, 5.08, +0.44]`)!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isOniHorn = i < 96;
    const u = (i % 48) / 47;

    if (isOniHorn) {
      return {
        name: `AlloCrimsonOniHorn_${i}`,
        isExteriorArmor: true,
        geoKind: 'pointedKneeSpire',
        matKey: u > 0.68 ? 'crimsonOptic' : 'caliperRed',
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
    return {
      name: `AlloOniBerserkerHelm_${i}`,
      isExteriorArmor: hIdx >= 8,
      geoKind: hIdx < 8 ? 'opticVisorStrip' : 'battlemaskPlate',
      matKey: hIdx < 8 ? 'crimsonOptic' : hIdx % 2 === 0 ? 'crimsonClearcoat' : 'carbonStealth',
      baseScale: [0.48, 0.48, 0.50],
      truckPos: [side * 0.18, hipY, 0.25],
      truckRot: [0, 0, 0],
      mechaPos: [side * (0.15 + (hIdx % 3) * 0.06), 4.92 + (hIdx % 4) * 0.10, 0.38 + (hIdx < 8 ? 0.26 : 0.06)],
      mechaRot: [0.24, 0, 0],
      window: [0.48, 0.95],
      hingeArc: [side * 0.14, 0.22, 0.16],
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

export function buildJurassicTen2480Blueprints(id: JurassicTenCharacterId): FullForgePartBlueprint[] {
  switch (id) {
    case 'j_brachiosaurus':
      return buildBrachiosaurus2480Blueprints();
    case 'j_stegosaurus':
      return buildStegosaurus2480Blueprints();
    case 'j_triceratops':
      return buildTriceratops2480Blueprints();
    case 'j_velociraptor':
      return buildFuturistVelociraptorBlueprints();
    case 'j_spinosaurus':
      return buildSpinosaurus2480Blueprints();
    case 'j_ankylosaurus':
      return buildAnkylosaurusRefined();
    case 'j_pteranodon':
      return buildPteranodonRefined();
    case 'j_dilophosaurus':
      return buildDilophosaurusRefined();
    case 'j_parasaurolophus':
      return buildParasaurolophusRefined();
    case 'j_allosaurus':
      return buildAllosaurusRefined();
  }
}
