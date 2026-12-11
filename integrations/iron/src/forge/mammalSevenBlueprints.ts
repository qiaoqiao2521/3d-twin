import {mountTigerPart} from './tigerRoleBody';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ForgeMaterialKey } from './forgeGeometriesAndMaterials';
import type { ForgeGeoKind, FullForgePartBlueprint } from './forgeAssembly514';
import type { BeastGaitFamily } from './beastLocomotion';
import { createCollector } from './forgeCharacters';
import { smoothstep } from './forgeKinematics';
import type { MammalSevenCharacterId } from './mammalSevenProfiles';
import {
  buildChimp2480Blueprints as buildChimpRefined,
  buildRhino2480Blueprints as buildRhinoRefined,
  buildPanda2480Blueprints as buildPandaRefined,
  buildRabbit2480Blueprints as buildRabbitRefined,
} from './mammalFourRefinedBlueprints';

// ============================================================================
// 1. SABERTOOTH TIGER (`b_sabertooth` — Silent Saber-Fanged Prowler <-> Twin-Saber Ronin `二天一流`)
// ============================================================================
export function buildSabertooth2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'feline_prowl';
  const shoulderY = 1.18; // Low-shoulder silent stalking crouch!
  const hipY = 1.32;
  const frontZ = 1.06;
  const rearZ = -1.04;
  const legSpreadX = 0.64;

  // GROUP 1 (`windshield_matrix`, 360): `猛虎额纹·白虎护心胸`
  // Sculpted predatory Smilodon skull (alert feline ears, forehead stop, broad whisker muzzle & lower chin) -> White-Tiger Heart-Guard Chestplate!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const isCore = idx < 10;
    const isFelineEar = idx >= 10 && idx < 24;
    const isBrowStripe = idx >= 24 && idx < 52;
    const isLowerChin = idx >= 52 && idx < 84;

    // Authentic predatory Smilodon skull (`z = 1.24..2.18m`):
    // Pointed ears `[±0.24, 1.66, 1.34]`, wide zygomatic arches `[±0.34]`, forehead stop -> deep broad saber muzzle `[±0.24, 1.36, 2.14]`!
    let altX = 0;
    let altY = 0;
    let altZ = 0;
    if (isCore) {
      altX = side * 0.16;
      altY = shoulderY + 0.28;
      altZ = 1.72;
    } else if (isFelineEar) {
      const eU = (idx - 10) / 13;
      altX = side * (0.22 + eU * 0.08);
      altY = shoulderY + 0.34 + eU * 0.24;
      altZ = 1.34 - eU * 0.10;
    } else if (isLowerChin) {
      const cU = (idx - 52) / 31;
      altX = side * (0.20 * (1 - cU * 0.35));
      altY = shoulderY - 0.02 - cU * 0.06;
      altZ = 1.44 + cU * 0.62;
    } else {
      const snoutW = 0.32 * (1 - u * 0.30) + 0.06;
      const foreheadStop = u < 0.45 ? 0.20 : 0.08;
      altX = side * snoutW * ((idx % 3 === 0 ? 0.38 : 0.96));
      altY = shoulderY + 0.14 + foreheadStop - u * 0.08;
      altZ = 1.28 + u * 0.88;
    }

    // Angled 30° side-on Ronin chest (`yaw = -0.46 rad`), contoured 3D White-Tiger pectoral cuirass
    const chestPhi = ((idx % 8) / 7) * Math.PI;
    const rChest = isCore ? 0.16 : 0.46 + (idx % 4) * 0.06;
    const baseChestX = side * Math.max(0.08, Math.sin(chestPhi) * rChest);
    const baseChestZ = isCore ? 0.40 : Math.cos(chestPhi) * (rChest * 0.62) + 0.06;
    const yaw = -0.46;
    const cy = Math.cos(yaw);
    const sy = Math.sin(yaw);
    const mechaX = baseChestX * cy + baseChestZ * sy;
    const mechaZ = -baseChestX * sy + baseChestZ * cy;
    const mechaY = isCore ? 4.08 + (idx % 3) * 0.06 : 3.62 + (idx % 9) * 0.11;

    return {
      name: `SaberWhiteTigerChest_${i}`,
      isExteriorArmor: !isCore,
      geoKind: isCore
        ? 'matrixCoreCrystal'
        : isFelineEar
          ? 'cybertronianEarFin'
          : isBrowStripe
            ? 'eyebrowSpoiler'
            : idx % 3 === 0
              ? 'armorPlateTapered'
              : idx % 3 === 1
                ? 'battlemaskPlate'
                : 'armorPlateWide',
      matKey: isCore
        ? 'opticCyan'
        : isBrowStripe
          ? 'carbonStealth'
          : idx % 3 === 0
            ? 'ivoryWhiteClearcoat'
            : idx % 3 === 1
              ? 'hydraulicBrass'
              : 'silverClearcoat',
      baseScale: isCore ? [0.56, 0.56, 0.56] : isFelineEar ? [0.36, 0.52, 0.40] : [0.50, 0.46, 0.56],
      truckPos: [altX, altY, altZ],
      truckRot: [isFelineEar ? -0.35 : 0.14, side * 0.12, 0],
      mechaPos: [mechaX, mechaY, mechaZ],
      mechaRot: [0.06, yaw + side * -0.18, side * 0.08],
      window: [0.22, 0.82],
      hingeArc: [side * 0.18, 0.22, -0.18],
      spinRole: i === 0 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: isLowerChin ? 'jaw' : 'head', side, limbIndex: 0, segU: u, pivot: [0, shoulderY + 0.16, 1.24] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `柔韧虎脊·多节收腰`
  // Contoured feline deep ribcage & tucked abdominal waist -> Multi-segmented tapered samurai lamellar waist!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209;
    const spineArch = Math.sin(u * Math.PI) * 0.16;
    // Deep feline chest (`u > 0.55`) & sleek tucked hunting belly (`u < 0.45`)!
    const hoopAng = ((idx % 8) / 7) * Math.PI;
    const felineRadius = u > 0.52 ? 0.46 : 0.30 + u * 0.30;
    const altX = side * Math.sin(hoopAng) * felineRadius;
    const altY = hipY * (1 - u) + shoulderY * u + spineArch + Math.cos(hoopAng) * (felineRadius * 0.85);
    const altZ = rearZ + u * (frontZ - rearZ);

    const tier = idx % 10;
    const waistPhi = ((idx % 7) / 6) * Math.PI;
    const rWaist = 0.28 + Math.abs(tier - 3.5) * 0.045;
    const lx = side * Math.max(0.08, Math.sin(waistPhi) * rWaist);
    const lz = Math.cos(waistPhi) * (rWaist * 0.72);
    const yaw = -0.46;
    const mx = lx * Math.cos(yaw) + lz * Math.sin(yaw);
    const mz = -lx * Math.sin(yaw) + lz * Math.cos(yaw);

    return {
      name: `SaberSuppleSpineWaist_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx % 4 === 0 ? 'planetaryGear' : idx % 2 === 0 ? 'armorPlateTapered' : 'hydraulicOuterBarrel',
      matKey: idx % 4 === 0 ? 'hydraulicBrass' : idx % 3 === 0 ? 'jungleAmber' : idx % 3 === 1 ? 'ivoryWhiteClearcoat' : 'darkGunmetal',
      baseScale: [0.48, 0.44, 0.52],
      truckPos: [altX, altY, altZ],
      truckRot: [0.08 * (u - 0.5), 0, 0],
      mechaPos: [mx, 2.68 + tier * 0.105, mz],
      mechaRot: [0.05, yaw, side * 0.12],
      window: [0.18, 0.78],
      hingeArc: [side * 0.14, 0.18, 0.12],
      spinRole: idx % 16 === 0 ? 'gear' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.24, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `前肢利爪·虎贲肩甲`
  // 3-segment stalking feline forelegs (sloped scapula -> rear elbow -> carpal wrist -> retractable-claw paw) -> Sealed shoulder/elbow ball-servos & Ronin Twin-Saber Arms!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const segU = (idx % 24) / 23;
    const uArm = idx / 239;
    const isForearm = uArm >= 0.46;
    const isClaw = segU > 0.82;
    const isJointBall = uArm < 0.08 || Math.abs(uArm - 0.46) < 0.05 || Math.abs(segU - 0.42) < 0.06;
    const cylA = (idx % 6) * ((Math.PI * 2) / 6);

    // 3-Segment Stalking Feline Foreleg: Shoulder [±0.58, 1.18, 1.06] -> Rear Elbow [±0.64, 0.72, 0.80] -> Wrist & Clawed Paw [±0.64, 0.18, 1.16]
    let tx = 0;
    let ty = 0;
    let tz = 0;
    if (segU < 0.42) {
      const t = segU / 0.42;
      tx = side * (0.58 + t * 0.06) + Math.cos(cylA) * 0.12;
      ty = shoulderY * (1 - t) + 0.72 * t;
      tz = frontZ - t * 0.26 + Math.sin(cylA) * 0.12;
    } else if (segU <= 0.82) {
      const t = (segU - 0.42) / 0.40;
      tx = side * 0.64 + Math.cos(cylA) * 0.10;
      ty = 0.72 * (1 - t) + 0.24 * t;
      tz = 0.80 + t * 0.32 + Math.sin(cylA) * 0.10;
    } else {
      const clawIdx = (idx % 4) - 1.5;
      tx = side * 0.64 + clawIdx * 0.055;
      ty = 0.18;
      tz = 1.22 + (1.5 - Math.abs(clawIdx)) * 0.04;
    }

    const mechaPos: [number, number, number] =
      side > 0
        ? [
            0.84 + uArm * 0.36 + Math.cos(cylA) * 0.08,
            4.34 - uArm * 1.16,
            -0.18 + uArm * 0.58 + Math.sin(cylA) * 0.08,
          ]
        : [
            -0.84 + (isForearm ? (uArm - 0.46) * 0.48 : 0) + Math.cos(cylA) * 0.08,
            4.32 - uArm * 0.48,
            0.22 + uArm * 0.52 + Math.sin(cylA) * 0.08,
          ];

    return {
      name: `SaberClawPauldronArm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isClaw
        ? 'clawToeSegment'
        : isJointBall
          ? 'planetaryGear'
          : uArm < 0.22
            ? 'armorPlatePauldron'
            : !isForearm
              ? 'armorPlateTapered'
              : 'armorPlateShin',
      matKey: isClaw
        ? 'mirrorChrome'
        : isJointBall || idx % 3 === 2
          ? 'hydraulicBrass'
          : idx % 3 === 0
            ? 'ivoryWhiteClearcoat'
            : 'jungleAmber',
      baseScale: isJointBall ? [0.44, 0.44, 0.44] : uArm < 0.22 ? [0.64, 0.58, 0.62] : [0.46, 0.50, 0.48],
      truckPos: [tx, ty, tz],
      truckRot: [isClaw ? Math.PI * 0.44 : segU < 0.42 ? 0.36 : -0.32, 0, 0],
      mechaPos,
      mechaRot: side > 0 ? [0.38, -0.35, -0.26] : [-0.72, 0.62, 0.28],
      window: [0.24, 0.84],
      hingeArc: [side * 0.24, 0.20, 0.14],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU, pivot: [side * legSpreadX, shoulderY, frontZ] },
      limbBinding: isForearm ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `铁鞭虎尾·腰后刀鞘`
  // Sleek sabertooth tail -> Twin crossed magnetic Daisho scabbards slung diagonally behind Ronin waist!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const altY = Math.max(0.34, hipY - 0.04 - u * 0.32 + Math.sin(u * Math.PI * 1.4) * 0.16);
    const altZ = rearZ - 0.16 - u * 1.86;

    const scabLen = side > 0 ? 1.55 : 1.05;
    const mx = -0.35 + side * 0.18 - u * scabLen * 0.65;
    const my = 2.96 - u * scabLen * 0.72;
    const mz = -0.34 - u * scabLen * 0.68;

    return {
      name: `SaberWhipScabbard_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: u > 0.88 ? 'pointedKneeSpire' : idx % 2 === 0 ? 'chassisRailBeam' : 'chromeLouverBar',
      matKey: idx % 4 === 0 ? 'opticCyan' : idx % 2 === 0 ? 'carbonStealth' : 'hydraulicBrass',
      baseScale: [0.42, 0.38, 0.64],
      truckPos: [side * 0.08 * (1 - u * 0.5), altY, altZ],
      truckRot: [0.18, 0, 0],
      mechaPos: [mx, Math.max(0.45, my), mz],
      mechaRot: [0.64, -0.52, side * 0.24],
      window: [0.20, 0.82],
      hingeArc: [side * 0.18, 0.18, -0.22],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, hipY - 0.06, rearZ] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `爆发后腿·反曲蓄力腿`
  // 3-segment pouncing feline digitigrade hindlegs (hip -> forward stifle -> rear hock -> hind paw) -> Sealed Ronin reverse-jointed combat legs!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.48;
    const tSeg = isShin ? (uLeg - 0.48) / 0.52 : uLeg / 0.48;
    const isJointBall = uLeg < 0.06 || Math.abs(uLeg - 0.48) < 0.05 || Math.abs(uLeg - 0.76) < 0.04;
    const cylA = (idx % 6) * ((Math.PI * 2) / 6);

    // 3-Segment Feline Hindleg in Beast Mode: Hip [±0.64, 1.32, -1.04] -> Forward Stifle [±0.68, 0.86, -0.74] -> Rear Hock [±0.68, 0.50, -1.36] -> Paw [±0.68, 0.18, -0.96]
    let tx = 0;
    let ty = 0;
    let tz = 0;
    if (uLeg < 0.42) {
      const t = uLeg / 0.42;
      tx = side * (0.64 + t * 0.04) + Math.cos(cylA) * 0.14;
      ty = hipY * (1 - t) + 0.86 * t;
      tz = rearZ + t * 0.30 + Math.sin(cylA) * 0.14;
    } else if (uLeg < 0.76) {
      const t = (uLeg - 0.42) / 0.34;
      tx = side * 0.68 + Math.cos(cylA) * 0.11;
      ty = 0.86 * (1 - t) + 0.50 * t;
      tz = -0.74 - t * 0.62 + Math.sin(cylA) * 0.11;
    } else {
      const t = (uLeg - 0.76) / 0.24;
      tx = side * 0.68 + Math.cos(cylA) * 0.09;
      ty = 0.50 * (1 - t) + 0.18 * t;
      tz = -1.36 + t * 0.42;
    }

    const hipX = side < 0 ? -0.44 : 0.44;
    const hipZ = side < 0 ? 0.18 : -0.16;
    const footX = side < 0 ? -0.76 : 0.74;
    const footZ = side < 0 ? 0.58 : -0.48;
    const hockZOffset = !isShin ? Math.sin(tSeg * Math.PI) * 0.24 : -Math.sin(tSeg * Math.PI) * 0.22;

    const mx = hipX * (1 - uLeg) + footX * uLeg + Math.cos(cylA) * 0.11;
    const my = Math.max(0.18, 2.74 * (1 - uLeg) + 0.18 * uLeg);
    const mz = hipZ * (1 - uLeg) + footZ * uLeg + hockZOffset + Math.sin(cylA) * 0.10;

    return {
      name: `SaberReversePounceLeg_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uLeg > 0.88
        ? 'armorPlateBoot'
        : isJointBall
          ? 'planetaryGear'
          : !isShin
            ? idx % 2 === 0
              ? 'armorPlateTapered'
              : 'hydraulicOuterBarrel'
            : idx % 2 === 0
              ? 'armorPlateShin'
              : 'pointedKneeSpire',
      matKey: isJointBall ? 'hydraulicBrass' : idx % 3 === 0 ? 'ivoryWhiteClearcoat' : idx % 3 === 1 ? 'jungleAmber' : 'darkGunmetal',
      baseScale: uLeg > 0.88 ? [0.62, 0.44, 0.70] : isJointBall ? [0.46, 0.46, 0.46] : [0.52, 0.54, 0.54],
      truckPos: [tx, ty, tz],
      truckRot: [uLeg < 0.42 ? -0.42 : uLeg < 0.76 ? 0.62 : -0.48, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [!isShin ? -0.28 : 0.24, -0.38, side * -0.08],
      window: [0.18, 0.78],
      hingeArc: [side * 0.16, 0.18, 0.12],
      beastAnim: { gait, role: 'hindleg', side, limbIndex: 0, segU: uLeg, pivot: [side * (legSpreadX + 0.04), hipY, rearZ] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `双长剑齿·二天一流弯刀`
  // 80 parts Cold Ronin Samurai Helm + 200 parts Asymmetric Twin Curved Plasma Saber-Tusk Scimitars (Right Daito minY < 1.95, Left Shoto maxZ > 0.95)!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    if (i < 80) {
      const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
      const hIdx = Math.floor(i / 2); // 0..39
      const isVisor = hIdx < 6;
      const isCrest = hIdx >= 6 && hIdx < 16;
      const isNeckCollar = hIdx >= 32;
      return {
        name: `SaberRoninHelm_${i}`,
        isExteriorArmor: !isVisor,
        geoKind: isVisor
          ? 'opticVisorStrip'
          : isNeckCollar
            ? 'planetaryGear'
            : isCrest
              ? 'cybertronianEarFin'
              : hIdx % 2 === 0
                ? 'helmetDome'
                : 'battlemaskPlate',
        matKey: isVisor ? 'opticCyan' : isCrest || isNeckCollar ? 'hydraulicBrass' : hIdx % 2 === 0 ? 'ivoryWhiteClearcoat' : 'carbonStealth',
        baseScale: isCrest ? [0.46, 0.68, 0.56] : [0.46, 0.44, 0.48],
        truckPos: [side * 0.14, shoulderY + 0.18, 1.48 + (hIdx % 4) * 0.06],
        truckRot: [0, 0, 0],
        mechaPos: [
          side * (isVisor ? 0.10 : isCrest ? 0.24 : 0.14),
          isNeckCollar ? 4.46 + (hIdx - 32) * 0.04 : 4.68 + (isCrest ? 0.34 : (hIdx % 5) * 0.08),
          isVisor ? 0.24 : 0.06 + ((hIdx % 3) - 1) * 0.08,
        ],
        mechaRot: [0.06, -0.32, isCrest ? side * -0.34 : 0],
        window: [0.64, 0.94],
        hingeArc: [0, 0.22, 0.12],
        limbBinding: 'head',
      };
    }

    const bladeIdx = i - 80; // 0..199
    const isRightLong = i % 2 === 1;
    const side = (isRightLong ? 1 : -1) as -1 | 1;
    const u = Math.floor(bladeIdx / 2) / 99; // 0 (hilt/root) -> 1 (curved saber tip)
    const curveArc = Math.sin(u * Math.PI) * (isRightLong ? 0.40 : 0.24);
    const isTsubaGuard = u >= 0.11 && u <= 0.15;

    const altSaberX = side * (0.24 + curveArc * 0.06);
    const altSaberY = 1.46 - u * 0.78;
    const altSaberZ = 1.98 + u * 0.24 + Math.sin(u * Math.PI) * 0.16;

    const mechaPos: [number, number, number] = isRightLong
      ? [
          1.20 + u * 1.06 + curveArc * 0.22,
          3.18 - u * 2.76 + curveArc * 0.18,
          0.40 + u * 1.24 + curveArc * 0.30,
        ]
      : [
          -0.72 + u * 1.44,
          3.86 + u * 0.24 + curveArc * 0.24,
          0.74 + u * 0.28 + curveArc * 0.26,
        ];

    const isPlasmaEdge = bladeIdx % 3 !== 0 && u > 0.15;

    return {
      name: `SaberTwinBlade_${i}`,
      isExteriorArmor: true,
      geoKind: isTsubaGuard
        ? 'ocularIrisRing'
        : u < 0.14
          ? 'hydraulicOuterBarrel'
          : isPlasmaEdge
            ? 'energonBlade'
            : 'clawToeSegment',
      matKey: u <= 0.15 ? 'hydraulicBrass' : isPlasmaEdge ? 'opticCyan' : 'mirrorChrome',
      baseScale: isTsubaGuard
        ? [0.42, 0.42, 0.32]
        : isRightLong
          ? [0.34, 0.68 * (1 - u * 0.28) + 0.24, 0.44]
          : [0.32, 0.52 * (1 - u * 0.25) + 0.24, 0.40],
      truckPos: [altSaberX, altSaberY, altSaberZ],
      truckRot: [Math.PI * 0.88 - u * 0.42, 0, side * 0.08],
      mechaPos,
      mechaRot: isRightLong
        ? [2.18 - u * 0.36, -0.42, -0.52]
        : [0.18, 0.22, -Math.PI * 0.46 + u * 0.28],
      window: [0.36, 0.90],
      hingeArc: [side * 0.36, 0.42, 0.28],
      spinRole: isRightLong && bladeIdx === 199 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, shoulderY + 0.16, 1.24] },
      limbBinding: isRightLong ? 'forearm_r' : 'forearm_l',
    };
  });

  return col.finalize();
}

// ============================================================================
// 2. BENGAL MARTIAL TIGER (`b_tiger` — King of Beasts <-> Bajiquan Golden-Flame Tiger-Claw Master `沉腰立马步`)
// ============================================================================
export function buildTiger2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'feline_prowl';
  const shoulderY = 1.44;
  const hipY = 1.42;
  const frontZ = 1.14;
  const rearZ = -1.08;
  const legSpreadX = 0.72;

  // GROUP 1 (`windshield_matrix`, 360): `斑斓虎首·王字胸口炉心`
  // Sculpted 3D Roaring Bengal Tiger Head (ears, flared white cheek ruffs, chrome fangs & blazing `王` forehead/chest furnace)!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;

    // First 48 parts sculpt the unmistakable 4-stroke glowing Golden `王` Emblem on Tiger forehead (Alt) & Chest Core (Mecha)!
    const isWangStroke = i < 48;
    const isTigerEar = !isWangStroke && idx < 40;
    const isCheekRuff = !isWangStroke && idx >= 40 && idx < 76;
    const isTigerFang = !isWangStroke && idx >= 76 && idx < 96;
    const isRoarJaw = !isWangStroke && idx >= 96 && idx < 136;

    let wangX = 0;
    let wangY = 0;
    if (isWangStroke) {
      if (i < 12) {
        wangX = (i / 11 - 0.5) * 0.64;
        wangY = 0.26;
      } else if (i < 24) {
        wangX = ((i - 12) / 11 - 0.5) * 0.50;
        wangY = 0.02;
      } else if (i < 36) {
        wangX = ((i - 24) / 11 - 0.5) * 0.72;
        wangY = -0.24;
      } else {
        wangX = 0;
        wangY = ((i - 36) / 11 - 0.5) * 0.52;
      }
    }

    let altX: number;
    let altY: number;
    let altZ: number;
    let mechaX: number;
    let mechaY: number;
    let mechaZ: number;

    if (isWangStroke) {
      altX = wangX * 0.52;
      altY = shoulderY + 0.44 + wangY * 0.34;
      altZ = 1.92 - wangY * 0.22;
      mechaX = wangX;
      mechaY = 3.88 + wangY;
      mechaZ = 0.90;
    } else if (isTigerEar) {
      // Rounded black-and-white-spotted Tiger Ears perched atop skull!
      const eU = (idx - 24) / 15;
      const eAng = eU * Math.PI;
      altX = side * (0.34 + Math.sin(eAng) * 0.12);
      altY = shoulderY + 0.48 + Math.sin(eAng) * 0.18;
      altZ = 1.56 + Math.cos(eAng) * 0.08;
      mechaX = side * (0.48 + Math.sin(eAng) * 0.14);
      mechaY = 4.18 + Math.sin(eAng) * 0.16;
      mechaZ = 0.56 + Math.cos(eAng) * 0.08;
    } else if (isCheekRuff) {
      // Iconic flared ivory-white Bengal Tiger cheek-ruff side-whiskers (`虎腮白毛`)!
      const rU = (idx - 40) / 35;
      const fanAng = (rU - 0.5) * 1.15;
      altX = side * (0.38 + Math.cos(fanAng) * 0.24);
      altY = shoulderY + 0.08 + Math.sin(fanAng) * 0.28;
      altZ = 1.66 + (idx % 3) * 0.08;
      mechaX = side * (0.52 + Math.cos(fanAng) * 0.28);
      mechaY = 3.70 + Math.sin(fanAng) * 0.34;
      mechaZ = 0.58 + (idx % 3) * 0.08;
    } else if (isTigerFang) {
      // 4 Giant Curved Chrome Canine Fangs + incisor row in roaring tiger jaws!
      const fSub = idx - 76; // 0..19
      const isUpperFang = fSub % 2 === 0;
      const fU = Math.floor(fSub / 2) / 9;
      altX = side * (0.20 - fU * 0.04);
      altY = shoulderY + (isUpperFang ? 0.06 - fU * 0.20 : -0.26 + fU * 0.16);
      altZ = 2.18 + (1 - fU) * 0.14;
      mechaX = side * (0.26 - fU * 0.05);
      mechaY = 3.56 + (isUpperFang ? 0.08 - fU * 0.22 : -0.28 + fU * 0.18);
      mechaZ = 0.84 + (1 - fU) * 0.12;
    } else if (isRoarJaw) {
      // Sculpted roaring muzzle bridge, slanted amber tiger optics & lower mandible!
      const jU = (idx - 96) / 39;
      const isLower = idx % 2 === 1;
      altX = side * (0.26 * (1 - jU * 0.32));
      altY = shoulderY + (isLower ? -0.24 - jU * 0.06 : 0.18 - jU * 0.08);
      altZ = 1.72 + jU * 0.58;
      mechaX = side * (0.34 * (1 - jU * 0.28));
      mechaY = 3.58 + (isLower ? -0.26 : 0.18 - jU * 0.06);
      mechaZ = 0.62 + jU * 0.30;
    } else {
      // 360° Chest Breastplate Backing sealing the Tiger Skull onto the ribcage (`y = 3.16..4.26, z = 0.18..0.58`)!
      const bIdx = idx - 136; // 0..43
      const bU = bIdx / 43;
      altX = side * (0.30 + (bIdx % 4) * 0.10);
      altY = shoulderY + 0.04 + ((bIdx % 4) - 1.5) * 0.12;
      altZ = 1.22 + bU * 0.52;
      mechaX = side * (0.24 + (bIdx % 5) * 0.16);
      mechaY = 3.16 + bU * 1.10;
      mechaZ = 0.20 + (bIdx % 3) * 0.16;
    }

    return {
      name: `TigerHeadFurnace_${i}`,
      isExteriorArmor: !isWangStroke || i >= 36,
      geoKind: isWangStroke
        ? 'chromeLouverBar'
        : idx === 24
          ? 'matrixCoreCrystal'
          : isCheekRuff
            ? 'armorWingFin'
            : isTigerFang
              ? 'clawToeSegment'
              : isTigerEar
                ? 'armorPlateTapered'
                : idx % 3 === 0
                  ? 'armorPlatePauldron'
                  : 'armorPlateWide',
      matKey: isWangStroke
        ? 'energonOrange'
        : idx === 96 || idx === 97
          ? 'opticCyan'
          : isTigerFang
            ? 'mirrorChrome'
            : isCheekRuff
              ? 'ivoryWhiteClearcoat'
              : isTigerEar
                ? idx % 2 === 0
                  ? 'carbonStealth'
                  : 'ivoryWhiteClearcoat'
                : isRoarJaw && idx % 2 === 0
                  ? 'carbonStealth'
                  : idx % 4 === 0
                    ? 'tigerStripeCoat'
                    : idx % 4 === 1
                      ? 'hydraulicBrass'
                      : 'carbonStealth',
      baseScale: isWangStroke
        ? [0.42, 0.30, 0.38]
        : isTigerFang
          ? [0.28, 0.48, 0.30]
          : isCheekRuff
            ? [0.46, 0.54, 0.48]
            : [0.58, 0.54, 0.60],
      truckPos: [altX, altY, altZ],
      truckRot: [isWangStroke ? -0.55 : isTigerFang ? 0.25 : 0.12, 0, isWangStroke && i < 36 ? Math.PI * 0.5 : isCheekRuff ? side * -0.45 : 0],
      mechaPos: [mechaX, mechaY, isWangStroke ? mechaZ + 0.10 : idx === 96 || idx === 97 ? 0.90 : mechaZ],
      mechaRot: [0.06, side * -0.14, isWangStroke && i < 36 ? Math.PI * 0.5 : isCheekRuff ? side * -0.42 : 0],
      window: [0.20, 0.82],
      hingeArc: [side * 0.16, 0.22, -0.18],
      spinRole: i === 48 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, shoulderY + 0.1, 1.28] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `虎背熊腰·液压背肌群`
  // Contoured elliptical feline ribcage & tucked waist -> Full 360° `虎背熊腰` V-taper + Sealed Golden Martial Champion Belt & Hip Servos!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209;
    const az = ((idx % 14) / 13) * Math.PI; // 0 (front abs/belt) -> PI (broad hydraulic latissimus back!)
    const tier = Math.floor(idx / 14); // 0..14 (`y = 2.18 -> 4.34m`!)
    const tierFrac = tier / 14;
    const isHipServo = idx < 14;
    const isMartialBelt = tier >= 1 && tier <= 4;

    // Beast: Deep barrel chest (`z = +0.85, rX = 0.58, rY = 0.48`) tapering smoothly to athletic tucked feline waist (`z = -0.75, rX = 0.40, rY = 0.34`)!
    const chestProfile = 0.72 + 0.28 * smoothstep(-0.6, 0.7, u * 2 - 1);
    const bRx = 0.56 * chestProfile;
    const bRy = 0.46 * chestProfile;
    const bx = side * Math.sin(az) * bRx;
    const by = Math.max(0.58, 1.32 + Math.cos(az) * bRy + (u - 0.5) * 0.12);
    const bz = rearZ + u * (frontZ - rearZ);

    // Mecha: Sealed Pelvic Apron (`y=2.18m`) -> Golden `虎贲` Martial Belt (`y=2.42..2.92m`) -> Massive V-Flare `虎背熊腰` Lats (`y=3.0..4.34m, width ±1.18m`)!
    const latWidth = tier <= 4 ? 0.68 - (4 - tier) * 0.03 : 0.66 + ((tier - 4) / 10) * 0.52;
    const depthZ = tier <= 4 ? 0.44 : 0.40 + ((tier - 4) / 10) * 0.08;
    const mx = isHipServo
      ? side * 0.62
      : side * Math.sin(az) * latWidth + (az < 0.22 || az > 2.92 ? side * 0.12 : 0);
    const my = isHipServo ? 2.46 + (idx % 3) * 0.08 : 2.18 + tierFrac * 2.16;
    const mz = isHipServo ? -0.02 : Math.cos(az) * depthZ - 0.04;

    return {
      name: `TigerLatissimusTorso_${i}`,
      isExteriorArmor: !isHipServo && idx % 2 === 0,
      geoKind: isHipServo
        ? 'planetaryGear'
        : isMartialBelt
          ? 'bumperBeam'
          : idx % 3 === 0
            ? 'armorPlatePauldron'
            : idx % 3 === 1
              ? 'hydraulicOuterBarrel'
              : 'armorPlateWide',
      matKey: isHipServo || isMartialBelt
        ? 'hydraulicBrass'
        : idx % 3 === 0
          ? 'tigerStripeCoat'
          : idx % 3 === 1
            ? 'carbonStealth'
            : 'darkGunmetal',
      baseScale: isHipServo ? [0.62, 0.56, 0.62] : [0.66, 0.54, 0.62],
      truckPos: [bx, by, bz],
      truckRot: [0, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.06 * Math.cos(az), side * 0.16 * Math.sin(az), side * -0.10],
      window: [0.18, 0.78],
      hingeArc: [side * 0.18, 0.16, 0.12],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.38, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `硕大前掌·金焰虎爪巨拳`
  // 3-Segment Stalking Feline Digitigrade Forelegs -> Sealed Shoulder/Elbow Servos + Enlarged 5-Finger Golden-Flame Tiger-Claw Gauntlets!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const segU = (idx % 24) / 23;
    const uArm = idx / 239;
    const isShoulderServo = idx < 18;
    const isElbowServo = idx >= 76 && idx < 90;
    const isClawFinger = idx >= 170; // 70 parts per hand = 5 huge articulated golden-flame tiger claws!
    const fingerIdx = (idx - 170) % 5; // 0..4 five splayed tiger claws!
    const fingerSpread = (fingerIdx - 2) * 0.15;
    const isForearm = uArm >= 0.42;
    const tubePhi = ((idx % 4) / 4) * Math.PI * 2;

    // Beast 3-Segment Stalking Feline Foreleg: Shoulder `[±0.70, 1.44, +1.14]` -> Rear Elbow `[±0.76, 0.88, +0.82]` -> Wrist `[±0.72, 0.38, +1.22]` -> Padded 5-Claw Paw `[±0.72, 0.20, +1.48]`!
    let altX: number;
    let altY: number;
    let altZ: number;
    let altPitch: number;
    if (segU < 0.44) {
      const w = segU / 0.44;
      altX = side * (0.70 + w * 0.06) + Math.cos(tubePhi) * 0.11;
      altY = shoulderY * (1 - w) + 0.88 * w;
      altZ = frontZ * (1 - w) + 0.82 * w + Math.sin(tubePhi) * 0.11;
      altPitch = 0.52;
    } else if (segU < 0.80) {
      const w = (segU - 0.44) / 0.36;
      altX = side * (0.76 - w * 0.04) + Math.cos(tubePhi) * 0.09;
      altY = 0.88 * (1 - w) + 0.38 * w;
      altZ = 0.82 * (1 - w) + 1.22 * w + Math.sin(tubePhi) * 0.09;
      altPitch = -0.68;
    } else {
      const w = (segU - 0.80) / 0.20;
      const pawSpread = ((idx % 5) - 2) * 0.07;
      altX = side * 0.72 + pawSpread;
      altY = Math.max(0.18, 0.38 * (1 - w) + 0.20 * w);
      altZ = 1.22 + w * 0.26;
      altPitch = Math.PI * 0.42;
    }

    let mx: number;
    let my: number;
    let mz: number;
    let mrx: number;
    let mry: number;
    if (isShoulderServo) {
      mx = side * (1.06 + (idx % 2) * 0.16);
      my = 4.18 + ((idx % 3) - 1) * 0.06;
      mz = 0.04;
      mrx = 0;
      mry = 0;
    } else if (side < 0) {
      // LEFT TIGER-CLAW GAUNTLET: Thrust forward in open grappling Tiger-Claw strike!
      if (!isClawFinger) {
        const tA = (idx - 18) / 151;
        mx = -1.28 + tA * 0.34 + Math.cos(tubePhi) * 0.09;
        my = 4.18 - tA * 0.48;
        mz = 0.05 + tA * 1.42 + Math.sin(tubePhi) * 0.08;
        mrx = -1.18;
        mry = 0.18;
      } else {
        const fU = Math.floor((idx - 170) / 5) / 13;
        mx = -0.94 + fingerSpread * (1 + fU * 0.45);
        my = 3.70 + (fingerIdx === 2 ? 0.14 : 0.04) - fU * 0.28;
        mz = 1.48 + fU * 0.56;
        mrx = -0.85 + fU * 0.95;
        mry = fingerSpread * 0.55;
      }
    } else {
      // RIGHT TIGER-CLAW GAUNTLET: Coiled tight at right waist/ribs (`抱拳蓄力于腰侧`)!
      if (!isClawFinger) {
        const tA = (idx - 18) / 151;
        mx = 1.32 + Math.sin(tA * Math.PI) * 0.18 - tA * 0.08 + Math.cos(tubePhi) * 0.08;
        my = 4.18 - tA * 1.12;
        mz = -0.04 - Math.sin(tA * Math.PI) * 0.32 + tA * 0.32;
        mrx = -0.62;
        mry = -0.24;
      } else {
        const fU = Math.floor((idx - 170) / 5) / 13;
        mx = 1.28 + fingerSpread * 0.85;
        my = 3.06 - fU * 0.18;
        mz = 0.28 + fU * 0.48;
        mrx = -0.55 + fU * 0.85;
        mry = -0.18;
      }
    }

    return {
      name: `TigerClawGauntlet_${i}`,
      isExteriorArmor: !isShoulderServo && !isElbowServo,
      geoKind:
        isShoulderServo || isElbowServo
          ? 'planetaryGear'
          : isClawFinger
            ? idx % 2 === 0
              ? 'clawToeSegment'
              : 'energonBlade'
            : uArm < 0.26
              ? 'armorPlatePauldron'
              : 'armorPlateWide',
      matKey:
        isShoulderServo || isElbowServo
          ? 'hydraulicBrass'
          : isClawFinger
            ? idx % 2 === 0
              ? 'energonOrange'
              : 'amberSolarTranslucent'
            : idx % 3 === 0
              ? 'tigerStripeCoat'
              : idx % 3 === 1
                ? 'hydraulicBrass'
                : 'ivoryWhiteClearcoat',
      baseScale: isClawFinger ? [0.42, 0.52, 0.56] : [0.66, 0.60, 0.64],
      truckPos: [altX, altY, altZ],
      truckRot: [altPitch, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [mrx, mry, side * 0.16],
      window: [0.24, 0.86],
      hingeArc: [side * 0.26, 0.22, 0.18],
      spinRole: side < 0 && i === 478 ? 'cannon_barrel' : side > 0 && i === 479 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU, pivot: [side * legSpreadX, shoulderY, frontZ] },
      limbBinding: isForearm ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `钢鞭虎尾·格斗平衡索`
  // Black-and-gold ringed cylindrical steel-whip tiger tail -> Sweeping martial counterbalance cable behind the low Horse Stance!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const sWave = Math.sin(u * Math.PI * 1.6) * 0.38;
    const tubeAng = ((idx % 4) / 4) * Math.PI * 2;
    const rTail = 0.12 * (1 - u * 0.45);
    const thick = Math.max(0.26, 0.42 * (1 - u * 0.32));

    return {
      name: `TigerTailWhip_${i}`,
      isExteriorArmor: true,
      geoKind: idx % 3 === 0 ? 'matrixTurbineRing' : 'hydraulicOuterBarrel',
      matKey: idx % 2 === 0 ? 'tigerStripeCoat' : 'carbonStealth',
      baseScale: [thick, thick, 0.52],
      truckPos: [
        sWave * 0.25 + side * Math.abs(Math.cos(tubeAng)) * rTail,
        Math.max(0.34, hipY - 0.08 - u * 0.26 + Math.sin(u * Math.PI * 1.5) * 0.24 + Math.sin(tubeAng) * rTail),
        rearZ - 0.18 - u * 2.18,
      ],
      truckRot: [0.22, 0, 0],
      mechaPos: [
        sWave + side * Math.abs(Math.cos(tubeAng)) * rTail,
        2.44 - u * 0.34 + Math.sin(u * Math.PI * 1.4) * 0.42 + Math.sin(tubeAng) * rTail,
        -0.42 - u * 2.06,
      ],
      mechaRot: [0.35, sWave * 0.4, 0],
      window: [0.20, 0.82],
      hingeArc: [side * 0.16, 0.18, -0.22],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, hipY - 0.06, rearZ] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `蹬山后腿·四平马步靴`
  // 3-Segment Crouched Feline Digitigrade Hindlegs -> Ultra-Wide Sunk Four-Level Horse Stance (`四平大马步`: `bootSpanX > 2.9m`)!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.48;
    const isKneeServo = uLeg >= 0.44 && uLeg < 0.52;
    const tSeg = isShin ? (uLeg - 0.48) / 0.52 : uLeg / 0.48;
    const tubePhi = ((idx % 4) / 4) * Math.PI * 2;

    // Beast 3-Segment Crouched Feline Digitigrade Hindleg: Hip `[±0.76, 1.42, -1.08]` -> Forward Stifle `[±0.82, 0.92, -0.68]` -> Rear Hock `[±0.78, 0.54, -1.32]` -> Paw `[±0.78, 0.20, -0.96]`!
    let altX: number;
    let altY: number;
    let altZ: number;
    let altPitch: number;
    if (uLeg < 0.42) {
      const w = uLeg / 0.42;
      altX = side * (0.76 + w * 0.06) + Math.cos(tubePhi) * 0.12;
      altY = hipY * (1 - w) + 0.92 * w;
      altZ = rearZ * (1 - w) + -0.68 * w + Math.sin(tubePhi) * 0.12;
      altPitch = -0.64;
    } else if (uLeg < 0.78) {
      const w = (uLeg - 0.42) / 0.36;
      altX = side * (0.82 - w * 0.04) + Math.cos(tubePhi) * 0.10;
      altY = 0.92 * (1 - w) + 0.54 * w;
      altZ = -0.68 * (1 - w) + -1.32 * w + Math.sin(tubePhi) * 0.10;
      altPitch = 0.92;
    } else {
      const w = (uLeg - 0.78) / 0.22;
      const pawSpread = ((idx % 4) - 1.5) * 0.08;
      altX = side * 0.78 + pawSpread;
      altY = Math.max(0.18, 0.54 * (1 - w) + 0.20 * w);
      altZ = -1.32 * (1 - w) + -0.96 * w;
      altPitch = -0.78;
    }

    // Authentic Bajiquan Four-Level Horse Stance (`四平大马步`):
    // Hip `[±0.62, 2.48, -0.02]` -> Wide thigh out to Knee `[±1.38, 1.44, +0.26]` -> Vertical pillar shin down to Boot `[±1.46, 0.20, +0.22]`!
    const mx = !isShin
      ? side * (0.62 + tSeg * 0.76) + Math.cos(tubePhi) * 0.09
      : side * (1.38 + tSeg * 0.08) + Math.cos(tubePhi) * 0.10;
    const my = !isShin
      ? 2.48 * (1 - tSeg) + 1.44 * tSeg
      : Math.max(0.18, 1.44 * (1 - tSeg) + 0.20 * tSeg);
    const mz = !isShin
      ? -0.02 + tSeg * 0.28 + Math.sin(tubePhi) * 0.09
      : 0.26 - tSeg * 0.04 + Math.sin(tubePhi) * 0.09;

    return {
      name: `TigerHorseStanceLeg_${i}`,
      isExteriorArmor: !isKneeServo && idx % 2 === 0,
      geoKind: isKneeServo
        ? idx % 2 === 0
          ? 'planetaryGear'
          : 'pointedKneeSpire'
        : uLeg > 0.86
          ? 'armorPlateBoot'
          : !isShin
            ? 'armorPlateWide'
            : 'armorPlateShin',
      matKey: isKneeServo
        ? 'hydraulicBrass'
        : idx % 3 === 0
          ? 'tigerStripeCoat'
          : idx % 3 === 1
            ? 'hydraulicBrass'
            : 'ivoryWhiteClearcoat',
      baseScale: uLeg > 0.86 ? [0.76, 0.52, 0.82] : [0.68, 0.64, 0.68],
      truckPos: [altX, altY, altZ],
      truckRot: [altPitch, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [!isShin ? -0.24 : 0.04, side * 0.22, !isShin ? side * -0.64 : 0],
      window: [0.16, 0.78],
      hingeArc: [side * 0.22, 0.18, 0.12],
      beastAnim: { gait, role: 'hindleg', side, limbIndex: 0, segU: uLeg, pivot: [side * (legSpreadX + 0.04), hipY, rearZ] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `黑金条纹·重装武神铠`
  // Sealed Neck Actuator + Tiger-Crested Martial God War-Helm (`y = 4.46..5.10`) + Black-Gold Striped Shoulder-Mantle & Hip Tassets!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isHelm = i < 120;
    if (isHelm) {
      const hIdx = Math.floor(i / 2); // 0..59
      const isNeckSeal = hIdx < 8;
      const isOptic = hIdx >= 8 && hIdx < 12;
      const isWingHorn = hIdx >= 12 && hIdx < 28;
      const isCenterBlade = hIdx >= 28 && hIdx < 34;
      const hornU = isWingHorn ? (hIdx - 12) / 15 : 0;
      const domePhi = (((hIdx - 34) % 8) / 7) * Math.PI;
      const domeTier = Math.floor(Math.max(0, hIdx - 34) / 8) / 3;
      return {
        name: `TigerMartialGodHelm_${i}`,
        isExteriorArmor: !isOptic && !isNeckSeal,
        geoKind: isNeckSeal
          ? 'planetaryGear'
          : isOptic
            ? 'opticVisorStrip'
            : isWingHorn
              ? 'pointedKneeSpire'
              : isCenterBlade
                ? 'cybertronianEarFin'
                : hIdx % 3 === 0
                  ? 'battlemaskPlate'
                  : 'helmetDome',
        matKey: isNeckSeal
          ? 'hydraulicBrass'
          : isOptic
            ? 'opticCyan'
            : isWingHorn || isCenterBlade
              ? hornU > 0.72
                ? 'energonOrange'
                : 'hydraulicBrass'
              : hIdx % 2 === 0
                ? 'carbonStealth'
                : 'tigerStripeCoat',
        baseScale: isNeckSeal
          ? [0.54, 0.44, 0.54]
          : isWingHorn
            ? [0.38, 0.78, 0.46]
            : isCenterBlade
              ? [0.30, 0.64, 0.52]
              : [0.50, 0.48, 0.52],
        truckPos: [side * 0.22, shoulderY + 0.12, 0.82 + (hIdx % 4) * 0.08],
        truckRot: [0, 0, 0],
        mechaPos: isNeckSeal
          ? [side * (0.12 + (hIdx % 2) * 0.06), 4.30 + (hIdx % 3) * 0.07, 0.06]
          : isOptic
            ? [side * (0.11 + (hIdx - 8) * 0.05), 4.68 + (hIdx - 8) * 0.03, 0.34]
            : isWingHorn
              ? [side * (0.20 + hornU * 0.48), 4.78 + hornU * 0.54, 0.14 - hornU * 0.24]
              : isCenterBlade
                ? [side * 0.03, 4.90 + ((hIdx - 28) / 5) * 0.34, 0.20 - ((hIdx - 28) / 5) * 0.10]
                : [
                    side * Math.sin(domePhi) * 0.22,
                    4.52 + domeTier * 0.34,
                    Math.cos(domePhi) * 0.22 + 0.08,
                  ],
        mechaRot: [
          isWingHorn ? -0.28 : 0.06,
          0,
          isOptic ? side * -0.24 : isWingHorn ? side * -0.68 : 0,
        ],
        window: [0.60, 0.94],
        hingeArc: [0, 0.22, 0.12],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.85, pivot: [0, 1.38, 0.82] },
        limbBinding: isNeckSeal ? 'torso' : 'head',
      };
    }

    // Heavy Black-Gold Striped Martial God Shoulder Mantle & Waist Tassets (160 parts)
    const mIdx = idx - 60; // 0..79
    const isTasset = mIdx >= 44;
    return {
      name: `TigerMartialMantle_${i}`,
      isExteriorArmor: true,
      geoKind: isTasset ? 'armorPlateTapered' : 'armorPlatePauldron',
      matKey: mIdx % 2 === 0 ? 'tigerStripeCoat' : 'hydraulicBrass',
      baseScale: [0.70, 0.58, 0.68],
      truckPos: [side * (0.48 + (mIdx % 3) * 0.10), shoulderY + 0.04 - (mIdx % 3) * 0.08, 0.58 - (mIdx % 6) * 0.22],
      truckRot: [0, side * 0.35, 0],
      mechaPos: isTasset
        ? [side * (0.58 + (mIdx % 4) * 0.22), 2.38 - (mIdx % 3) * 0.16, 0.36 - (mIdx % 3) * 0.28]
        : [side * (1.20 + (mIdx % 4) * 0.15), 4.28 + (mIdx % 3) * 0.14, -0.08 + ((mIdx % 3) - 1) * 0.16],
      mechaRot: [isTasset ? 0.28 : -0.10, side * 0.25, side * -0.32],
      window: [0.28, 0.88],
      hingeArc: [side * 0.24, 0.20, 0.12],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.65, pivot: [0, 1.38, 0.4] },
      limbBinding: isTasset ? 'torso' : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  return col.finalize().map(mountTigerPart);
}

// ============================================================================
// 3. SILVERBACK CHIMPANZEE / KONG (`b_chimp` — Knuckle-Walker <-> Inverted-Proportion Kong Knuckle-Buster)
// ============================================================================
export function buildChimp2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'primate_knuckle';
  const frontShoulderY = 1.82; // Proud sloped silverback posture!
  const rearHipY = 1.18;

  // GROUP 1 (`windshield_matrix`, 360): `捶胸厚膛·雷鸣反应鼓`
  // Broad chest-pounding gorilla barrel chest -> High-voltage Thunder-Drum Reactor Pectorals (`y = 2.45..3.95, width ±1.28m`)!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const isDrumRing = idx < 36;
    const drumAng = (idx / 36) * Math.PI * 2;

    return {
      name: `ChimpThunderDrumChest_${i}`,
      isExteriorArmor: idx >= 18,
      geoKind: idx === 0
        ? 'matrixCoreCrystal'
        : isDrumRing
          ? 'matrixTurbineRing'
          : idx % 2 === 0
            ? 'armorPlateWide'
            : 'corrugatedRadiatorCore',
      matKey: idx < 12
        ? 'energonOrange'
        : isDrumRing
          ? 'copperActuator'
          : idx % 3 === 0
            ? 'carbonStealth'
            : idx % 3 === 1
              ? 'brushedTitanium'
              : 'silverClearcoat',
      baseScale: isDrumRing ? [0.58, 0.58, 0.54] : [0.72, 0.64, 0.70],
      truckPos: [
        side * (0.24 + (idx % 5) * 0.15),
        1.32 + (idx % 5) * 0.13,
        0.48 + ((idx % 4) - 1.5) * 0.18,
      ],
      truckRot: [0.38, 0, 0],
      mechaPos: isDrumRing
        ? [side * (0.48 + Math.cos(drumAng) * 0.24), 3.36 + Math.sin(drumAng) * 0.24, 0.64]
        : [side * (0.24 + (idx % 6) * 0.18), 2.52 + (idx % 8) * 0.19, 0.34 + (idx % 3) * 0.14],
      mechaRot: [0.16, side * -0.14, 0],
      window: [0.20, 0.80],
      hingeArc: [side * 0.18, 0.18, 0.16],
      spinRole: i === 0 ? 'matrix_ring_outer' : i === 1 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.75, pivot: [0, 1.55, 0.45] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `银背装甲·重型肩驼峰`
  // Silverback dorsal saddle -> Towering Silverback Shoulder Humps (`y = 3.85..4.78m`, taller than the head!) & wide Kong torso!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209;
    const isShoulderHump = idx >= 110;

    return {
      name: `ChimpSilverbackHump_${i}`,
      isExteriorArmor: true,
      geoKind: isShoulderHump ? 'armorPlatePauldron' : idx % 2 === 0 ? 'armorPlateWide' : 'solidInnerHull',
      matKey: isShoulderHump || idx % 2 === 0 ? 'silverClearcoat' : idx % 3 === 0 ? 'brushedTitanium' : 'carbonStealth',
      baseScale: isShoulderHump ? [0.78, 0.72, 0.78] : [0.70, 0.62, 0.68],
      truckPos: [
        side * (0.26 + (idx % 5) * 0.16),
        rearHipY + 0.24 + u * 0.68,
        -0.95 + u * 1.85,
      ],
      truckRot: [-0.34, 0, 0],
      mechaPos: isShoulderHump
        ? [
            side * (0.62 + ((idx - 110) % 5) * 0.24),
            3.98 + Math.floor(((idx - 110) % 15) / 5) * 0.34,
            -0.18 + ((idx % 3) - 1) * 0.22,
          ]
        : [
            side * (0.28 + (idx % 5) * 0.20),
            1.96 + (idx % 9) * 0.22,
            -0.38 + (idx % 3) * 0.18,
          ],
      mechaRot: [0.18, side * 0.22, side * -0.18],
      window: [0.20, 0.82],
      hingeArc: [side * 0.22, 0.24, -0.18],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.50, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `撑地巨臂·过膝攻城重拳`
  // RADICALLY INVERTED KONG PROPORTIONS: Two oil-drum-thick hydraulic mega-arms (`x = ±1.76m`) hanging ALL THE WAY DOWN
  // BELOW THE CALVES to `y = 0.52m`!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const uArm = idx / 239; // 0 (giant shoulder `[±1.68, 4.18, 0]`) -> 0.45 (elbow `[±1.94, 2.52, +0.18]`) -> 1.0 (colossal siege fist `[±1.66, 0.56, +0.74]`)!
    const isForearm = uArm >= 0.44;
    const isGiantFist = uArm >= 0.72;
    const cylAng = ((idx % 8) / 8) * Math.PI * 2;
    const drumRadius = isGiantFist ? 0.48 : isForearm ? 0.36 : 0.32;

    const spineX = side * (1.68 + Math.sin(uArm * Math.PI) * 0.28 - uArm * 0.04);
    const spineY = 4.18 - uArm * 3.62; // Reaches down to y = 0.56m (well below the knees/calves at y = 1.15m)!
    const spineZ = 0.02 + uArm * 0.72;

    const altY = Math.max(0.20, frontShoulderY * (1 - uArm) + 0.22 * uArm);

    return {
      name: `ChimpMegaArm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isGiantFist
        ? idx % 2 === 0
          ? 'armorPlateBoot'
          : 'corrugatedRadiatorCore'
        : idx % 3 === 0
          ? 'airCleanerCanister'
          : idx % 3 === 1
            ? 'armorPlatePauldron'
            : 'hydraulicOuterBarrel',
      matKey: isGiantFist
        ? idx % 3 === 0
          ? 'hazardStripeCoat'
          : 'darkGunmetal'
        : idx % 3 === 0
          ? 'silverClearcoat'
          : idx % 3 === 1
            ? 'carbonStealth'
            : 'copperActuator',
      baseScale: isGiantFist ? [0.82, 0.78, 0.86] : [0.74, 0.70, 0.74],
      truckPos: [
        side * 1.06 + Math.cos(cylAng) * 0.22,
        altY,
        1.04 + Math.sin(cylAng) * 0.22,
      ],
      truckRot: [0.12, 0, side * -0.08],
      mechaPos: [
        spineX + Math.cos(cylAng) * drumRadius,
        Math.max(0.32, spineY + (isGiantFist ? Math.sin(cylAng) * 0.26 : 0)),
        spineZ + Math.sin(cylAng) * drumRadius,
      ],
      mechaRot: [0.22, 0, side * -0.10],
      window: [0.24, 0.88],
      hingeArc: [side * 0.30, 0.24, 0.18],
      spinRole: isGiantFist && idx === 239 ? (side < 0 ? 'cannon_barrel' : 'sword_blade') : undefined,
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU: uArm, pivot: [side * 1.06, frontShoulderY, 1.04] },
      limbBinding: isForearm ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `指节液压·震荡冲锤`
  // Knuckle-walking shock pistons -> 6-Cylinder Energon Knuckle Impact Hammers crowning both monstrous 3x-head-sized fists (`y = 0.38..1.24m`)!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const knuckleIdx = idx % 5; // 5 colossal hydraulic fingers/knuckle-rams per mega-fist!
    const layer = Math.floor(idx / 5) / 35; // 0..1
    const kSpread = (knuckleIdx - 2) * 0.19;

    return {
      name: `ChimpKnuckleHammer_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: layer > 0.72
        ? 'hydraulicInnerRod'
        : idx % 2 === 0
          ? 'hydraulicOuterBarrel'
          : 'brakeCaliper',
      matKey: layer > 0.78
        ? 'energonOrange'
        : idx % 3 === 0
          ? 'copperActuator'
          : idx % 3 === 1
            ? 'hydraulicBrass'
            : 'brushedTitanium',
      baseScale: [0.62, 0.64, 0.68],
      truckPos: [
        side * (1.06 + kSpread * 0.55),
        0.24 + layer * 0.58,
        1.14 + (layer > 0.7 ? 0.16 : 0),
      ],
      truckRot: [Math.PI * 0.46, 0, 0],
      mechaPos: [
        side * 1.66 + kSpread,
        0.38 + layer * 0.86,
        0.92 + (1 - Math.abs(knuckleIdx - 2) * 0.12) * 0.32,
      ],
      mechaRot: [Math.PI * 0.42, 0, 0],
      window: [0.26, 0.90],
      hingeArc: [side * 0.24, 0.22, 0.20],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU: 0.92, pivot: [side * 1.06, frontShoulderY, 1.04] },
      limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `抓地短腿·千斤顶战足`
  // Stocky primate hindlegs -> Short, thick half-squatting hydraulic Jack-Stand Legs (`hipY = 1.92m` — half the length of the mega-arms!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.48;
    const altY = Math.max(0.18, rearHipY * (1 - uLeg) + 0.18 * uLeg);

    // Wide half-squatting stocky legs: Hip `[±0.72, 1.94, -0.18]` -> Bowed knee `[±1.16, 1.08, +0.16]` -> Gripping opposable-toe Jack-Foot `[±1.12, 0.20, -0.04]`!
    const tSeg = isShin ? (uLeg - 0.48) / 0.52 : uLeg / 0.48;
    const mx = !isShin
      ? side * (0.72 + tSeg * 0.44) + ((idx % 3) - 1) * 0.10
      : side * (1.16 - tSeg * 0.04) + ((idx % 3) - 1) * 0.11;
    const my = !isShin
      ? 1.94 * (1 - tSeg) + 1.08 * tSeg
      : Math.max(0.18, 1.08 * (1 - tSeg) + 0.20 * tSeg);
    const mz = !isShin ? -0.18 + tSeg * 0.34 : 0.16 - tSeg * 0.20 + (uLeg > 0.85 ? 0.22 : 0);

    return {
      name: `ChimpJackStandShortLeg_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uLeg > 0.84
        ? 'clawToeSegment'
        : !isShin
          ? 'armorPlateWide'
          : 'hydraulicOuterBarrel',
      matKey: idx % 3 === 0 ? 'carbonStealth' : idx % 3 === 1 ? 'brushedTitanium' : 'hydraulicBrass',
      baseScale: uLeg > 0.84 ? [0.76, 0.48, 0.82] : [0.72, 0.58, 0.72],
      truckPos: [side * 0.76 + ((idx % 3) - 1) * 0.08, altY, -0.98 + ((idx % 3) - 1) * 0.08],
      truckRot: [uLeg > 0.84 ? Math.PI * 0.45 : 0.22, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [uLeg > 0.84 ? Math.PI * 0.45 : !isShin ? -0.36 : 0.18, side * 0.18, !isShin ? side * -0.38 : 0],
      window: [0.16, 0.76],
      hingeArc: [side * 0.18, 0.16, 0.10],
      beastAnim: { gait, role: 'hindleg', side, limbIndex: 0, segU: uLeg, pivot: [side * 0.76, rearHipY, -0.98] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `咆哮猿首·獠牙战盔`
  // Ferocious fanged Kong war-head (`y = 3.88..4.52m`, tucked low & menacingly forward between the towering `4.78m` silverback shoulder humps!)
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isOptic = idx < 10;
    const isTusk = idx >= 10 && idx < 28;
    const isSagittalCrest = idx >= 28 && idx < 56;

    return {
      name: `ChimpRoaringFangHelm_${i}`,
      isExteriorArmor: !isOptic,
      geoKind: isOptic
        ? 'opticVisorStrip'
        : isTusk
          ? 'clawToeSegment'
          : isSagittalCrest
            ? 'helmetCrest'
            : 'battlemaskPlate',
      matKey: isOptic
        ? 'energonOrange'
        : isTusk
          ? 'ivoryWhiteClearcoat'
          : isSagittalCrest
            ? 'silverClearcoat'
            : idx % 2 === 0
              ? 'carbonStealth'
              : 'darkGunmetal',
      baseScale: isTusk ? [0.36, 0.48, 0.42] : [0.54, 0.50, 0.56],
      truckPos: [
        side * (isTusk ? 0.18 : 0.22),
        frontShoulderY + 0.12 + (isSagittalCrest ? 0.28 : (idx % 5) * 0.07),
        1.34 + (isTusk ? 0.36 : (idx % 4) * 0.09),
      ],
      truckRot: [isTusk ? -0.45 : 0.14, 0, 0],
      mechaPos: [
        side * (isOptic ? 0.12 : isTusk ? 0.19 : 0.24),
        3.92 + (isSagittalCrest ? 0.46 : isTusk ? 0.04 : (idx % 6) * 0.08),
        0.54 + (isOptic ? 0.26 : isTusk ? 0.30 : ((idx % 3) - 1) * 0.10),
      ],
      mechaRot: [isTusk ? -0.52 : 0.12, 0, 0],
      window: [0.45, 0.92],
      hingeArc: [0, 0.22, 0.16],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.6, pivot: [0, frontShoulderY + 0.1, 1.25] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 4. TACTICAL K9 WOLFDOG (`b_wolfdog` — 3-Segment Digitigrade Cyber-Wolf <-> Spec-Ops Kneeling CQB Commando)
// ============================================================================
export function buildWolfdog2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'canine_trot';
  const shoulderY = 1.30;
  const hipY = 1.28;
  const frontZ = 1.04;
  const rearZ = -0.96;
  const legSpreadX = 0.48;

  // GROUP 1 (`windshield_matrix`, 360): `战术犬首·左肩激光索敌`
  // Tapered angular Cyber-Wolf skull, dual-spectrum rangefinder eyes & articulated chrome fangs
  // -> Mounts cohesively onto LEFT SHOULDER (`[-0.96..-0.58, 4.02..4.42, +0.12..+0.82]`) + CQB tactical plate-carrier chest!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const isK9HeadPart = idx < 95; // 190 parts -> Intact Cyber-Wolf Head on Left Shoulder (`x < -0.55`)!
    const isLaserEye = idx < 10;
    const isFangJaw = idx >= 10 && idx < 32;

    // Beast: Authentic stepped Cyber-Wolf skull (`z = 1.22..1.58, y = 1.54..1.74`) -> Forehead stop -> Compact wedge lupine muzzle (`z = 1.58..2.02, y = 1.40..1.54`) + Articulated fang jaw!
    const uHead = isK9HeadPart ? idx / 94 : (idx - 95) / 84;
    const isMuzzleBridge = isK9HeadPart && !isLaserEye && !isFangJaw && uHead > 0.45;
    const snoutW = isK9HeadPart ? 0.25 * (1 - uHead * 0.58) + 0.04 : 0.22 + (1 - uHead) * 0.12;
    const altX = side * (isLaserEye ? 0.14 : isFangJaw ? snoutW * 0.76 : snoutW);
    const altY = isK9HeadPart
      ? isFangJaw
        ? shoulderY + 0.04 - ((idx - 10) / 21) * 0.06
        : isLaserEye
          ? shoulderY + 0.34
          : isMuzzleBridge
            ? shoulderY + 0.20 - (uHead - 0.45) * 0.14 // distinct canine forehead stop!
            : shoulderY + 0.40 - uHead * 0.14
      : shoulderY + 0.08 + uHead * 0.24 + ((idx % 3) - 1) * 0.07;
    const altZ = isK9HeadPart
      ? isLaserEye
        ? 1.54 + (idx % 3) * 0.04
        : isFangJaw
          ? 1.52 + ((idx - 10) / 21) * 0.46
          : 1.24 + uHead * 0.78
      : 0.86 + uHead * 0.46;

    // Mecha: Left-shoulder K9 Laser Designator Skull (`x = -0.98..-0.58` strictly `< -0.55`, sealed flush against left upper torso!)
    // + Sculpted multi-plate CQB Tactical Plate-Carrier Chest (`x = -0.56..+0.56, y = 2.98..4.08`)!
    const pCol = (idx - 95) % 5;
    const pRow = Math.floor((idx - 95) / 5) % 9;
    const isBackCarrier = idx >= 145;
    const mechaPos: [number, number, number] = isK9HeadPart
      ? [
          -0.84 + side * (isLaserEye ? 0.11 : snoutW * 0.82), // max X <= -0.62 < -0.55!
          4.06 + (isFangJaw ? 0.04 : isLaserEye ? 0.24 : 0.28 - uHead * 0.16),
          0.12 + uHead * 0.62,
        ]
      : [
          side * (0.12 + pCol * 0.105),
          3.02 + pRow * 0.12,
          isBackCarrier ? -0.24 - (idx % 2) * 0.06 : 0.28 + (pCol < 2 ? 0.08 : 0.02),
        ];

    return {
      name: isK9HeadPart ? `WolfK9ShoulderHead_${i}` : `WolfPlateCarrier_${i}`,
      isExteriorArmor: !isLaserEye,
      geoKind: isLaserEye
        ? 'opticVisorStrip'
        : isFangJaw
          ? idx % 2 === 0
            ? 'clawToeSegment'
            : 'bumperBeam'
          : isK9HeadPart
            ? idx % 2 === 0
              ? 'armorPlateTapered'
              : 'eyebrowSpoiler'
            : idx === 96
              ? 'matrixCoreCrystal'
              : 'armorPlateWide',
      matKey: isLaserEye
        ? side < 0
          ? 'crimsonOptic'
          : 'opticCyan'
        : isFangJaw && idx % 2 === 0
          ? 'brushedTitanium'
          : idx % 3 === 0
            ? 'silverClearcoat'
            : idx % 3 === 1
              ? 'royalBlueClearcoat'
              : 'carbonStealth',
      baseScale: isFangJaw ? [0.24, 0.28, 0.34] : isK9HeadPart ? [0.38, 0.34, 0.46] : [0.50, 0.44, 0.50],
      truckPos: [altX, altY, altZ],
      truckRot: isK9HeadPart
        ? isFangJaw && idx % 2 === 0
          ? [Math.PI * 0.88, 0, 0]
          : [-Math.PI * 0.5 + 0.22, side * 0.14, 0]
        : [-Math.PI * 0.5 + 0.32, side * 0.16, 0],
      mechaPos,
      mechaRot: isK9HeadPart
        ? [-Math.PI * 0.5 + 0.12, 0.06, 0]
        : isBackCarrier
          ? [0.06, Math.PI, 0]
          : [0.08, side * 0.14, 0],
      window: [0.22, 0.84],
      hingeArc: [-0.28, 0.22, 0.16],
      spinRole: i === 192 ? 'matrix_ring_inner' : i === 194 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: isK9HeadPart ? 'head' : 'neck', side, limbIndex: 0, segU: u, pivot: [0, shoulderY + 0.14, 1.18] },
      limbBinding: isK9HeadPart ? 'arm_l' : 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `背载武器站·六联导弹巢`
  // Dorsal K9 weapon saddle -> Splits onto RIGHT SHOULDER (`[+0.64..+1.26, 4.18..4.56, -0.14..+0.34]`, strictly `x > 0.55`) as 6-Cell Red-Warhead Pod
  // + Anatomical Cyber-Wolf Deep Thoracic Ribcage & Tucked Abdominal Loin -> Sealed Spec-Ops Waist & Hip Pelvis!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209;
    const isMissilePod = idx < 96; // 192 parts -> Right-Shoulder 6-Cell Micro-Missile Pod (`x > 0.55`)!
    const cellIdx = idx % 6; // 3x2 cell grid
    const cellCol = (cellIdx % 3) - 1; // -1, 0, +1
    const cellRow = Math.floor(cellIdx / 3); // 0..1
    const isRedWarhead = isMissilePod && idx < 18;

    // Anatomical lupine torso curve: deep muscular chest at front (`z > 0`), sleek tucked greyhound/wolf waist at rear (`z < 0`)!
    const bodyU = (idx - 96) / 113; // 0 (rear loin) -> 1 (deep front chest)
    const chestDepth = 0.16 + Math.pow(Math.max(0, bodyU), 1.2) * 0.22;
    const torsoHalfW = 0.20 + Math.sin(Math.max(0, bodyU) * Math.PI * 0.85) * 0.18;
    const ribAng = ((idx % 6) / 5) * Math.PI;
    const bodyAltX = side * Math.sin(ribAng) * torsoHalfW;
    const bodyAltY = 1.24 + Math.cos(ribAng) * chestDepth + (1 - Math.max(0, bodyU)) * 0.08;
    const bodyAltZ = rearZ + Math.max(0, bodyU) * (frontZ - rearZ + 0.16);

    const isHipSocket = !isMissilePod && idx < 116;

    return {
      name: isMissilePod ? `WolfSixCellMissilePod_${i}` : `WolfTacticalTorso_${i}`,
      isExteriorArmor: !isHipSocket,
      geoKind: isRedWarhead
        ? 'pointedKneeSpire'
        : isMissilePod
          ? idx % 2 === 0
            ? 'corrugatedRadiatorCore'
            : 'hydraulicOuterBarrel'
          : isHipSocket
            ? 'planetaryGear'
            : 'armorPlateWide',
      matKey: isRedWarhead
        ? 'caliperRed'
        : isMissilePod
          ? idx % 2 === 0
            ? 'carbonStealth'
            : 'brushedTitanium'
          : isHipSocket
            ? 'darkGunmetal'
            : idx % 3 === 0
              ? 'royalBlueClearcoat'
              : 'silverClearcoat',
      baseScale: isRedWarhead
        ? [0.28, 0.36, 0.28]
        : isMissilePod
          ? [0.44, 0.42, 0.54]
          : isHipSocket
            ? [0.62, 0.62, 0.62]
            : [0.48, 0.42, 0.48],
      truckPos: isMissilePod
        ? [cellCol * 0.20 + side * 0.05, shoulderY + 0.28 + cellRow * 0.13, -0.18 + (idx / 95) * 0.82]
        : [bodyAltX, Math.max(0.18, bodyAltY), bodyAltZ],
      truckRot: isRedWarhead ? [Math.PI * 0.5, 0, 0] : [0, side * Math.PI * 0.5, 0],
      mechaPos: isMissilePod
        ? [
            0.96 + cellCol * 0.15, // min X = 0.96 - 0.15 = +0.81 > +0.55!
            4.18 + cellRow * 0.19 + (isRedWarhead ? 0.03 : 0),
            -0.10 + (isRedWarhead ? 0.36 : ((idx % 4) - 1.5) * 0.11),
          ]
        : isHipSocket
          ? [side * 0.52, 2.22 + (idx % 2) * 0.08, ((idx % 3) - 1) * 0.08]
          : [side * (0.14 + (idx % 4) * 0.11), 2.24 + (idx % 8) * 0.11, 0.20 - (idx % 3) * 0.16],
      mechaRot: isRedWarhead
        ? [Math.PI * 0.5, 0, 0]
        : isHipSocket
          ? [0, Math.PI * 0.5, 0]
          : [0.06, side * 0.14, 0],
      window: [0.22, 0.86],
      hingeArc: [0.26, 0.22, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.24, 0] },
      limbBinding: isMissilePod ? 'arm_r' : 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `敏捷前肢·CQB据枪双臂`
  // True 3-Segment Digitigrade Canine Forelegs (Scapula/Humerus -> Elbow Servo -> Angled Carpus -> 4-Clawed Paw)
  // -> Sealed Shoulder Sockets + Spec-Ops CQB Rifle-Aiming Dual Arms!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const uArm = idx / 239;
    const isShoulderOrElbowJoint = idx < 18 || (idx >= 104 && idx < 120);
    const isPawClaw = uArm > 0.86;
    const isForearm = uArm >= 0.46;

    // 3-Segment Canine Foreleg Kinematics (`uArm = 0..1`):
    // 0..0.44: Sloped Humerus `[±0.46, 1.30, +1.08] -> Elbow [±0.49, 0.82, +0.80]`
    // 0.44..0.86: Forward-angled Radius/Carpus `Elbow -> Wrist [±0.47, 0.32, +1.06]`
    // 0.86..1.0: 4-Clawed Digitigrade Paw `[±0.47, 0.16, +1.20]`!
    let altX: number;
    let altY: number;
    let altZ: number;
    let altPitch: number;
    if (uArm < 0.44) {
      const t = uArm / 0.44;
      altX = side * (legSpreadX + t * 0.03) + ((idx % 3) - 1) * 0.04;
      altY = shoulderY * (1 - t) + 0.82 * t;
      altZ = frontZ + 0.04 - t * 0.28;
      altPitch = 0.52;
    } else if (!isPawClaw) {
      const t = (uArm - 0.44) / 0.42;
      altX = side * (legSpreadX + 0.03 - t * 0.02) + ((idx % 3) - 1) * 0.035;
      altY = 0.82 * (1 - t) + 0.30 * t;
      altZ = frontZ - 0.24 + t * 0.28;
      altPitch = -0.48;
    } else {
      const toe = (idx % 4) - 1.5;
      altX = side * legSpreadX + toe * 0.055;
      altY = 0.16;
      altZ = frontZ + 0.14;
      altPitch = 0.18;
    }

    // Mecha: Sealed Shoulder Socket (`[±0.62, 3.92, 0.06]`) bridging flush to chest, then CQB two-handed cheek-weld grip!
    const mechaPos: [number, number, number] =
      idx < 18
        ? [side * (0.58 + (idx % 3) * 0.07), 3.90 + ((idx % 3) - 1) * 0.06, 0.08]
        : side > 0
          ? [
              0.74 - uArm * 0.36 + ((idx % 3) - 1) * 0.05,
              3.88 - Math.sin(uArm * Math.PI) * 0.32 - uArm * 0.22,
              0.08 + uArm * 0.56,
            ]
          : [
              -0.74 + uArm * 0.84,
              3.86 - Math.sin(uArm * Math.PI) * 0.30 - uArm * 0.26,
              0.10 + uArm * 1.22,
            ];

    return {
      name: `WolfCqbAimArm_${i}`,
      isExteriorArmor: !isShoulderOrElbowJoint,
      geoKind: isShoulderOrElbowJoint
        ? 'planetaryGear'
        : isPawClaw
          ? 'clawToeSegment'
          : !isForearm
            ? 'armorPlatePauldron'
            : 'armorPlateShin',
      matKey: isShoulderOrElbowJoint
        ? 'darkGunmetal'
        : isPawClaw
          ? 'brushedTitanium'
          : idx % 3 === 0
            ? 'silverClearcoat'
            : idx % 3 === 1
              ? 'royalBlueClearcoat'
              : 'carbonStealth',
      baseScale: isShoulderOrElbowJoint ? [0.56, 0.56, 0.56] : isPawClaw ? [0.30, 0.26, 0.38] : [0.46, 0.46, 0.48],
      truckPos: [altX, altY, altZ],
      truckRot: isShoulderOrElbowJoint ? [0, Math.PI * 0.5, 0] : [altPitch, side * Math.PI * 0.5, 0],
      mechaPos,
      mechaRot: isShoulderOrElbowJoint ? [0, Math.PI * 0.5, 0] : [-1.06, side < 0 ? -0.58 : 0.22, side * 0.16],
      window: [0.24, 0.84],
      hingeArc: [side * 0.22, 0.18, 0.16],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU: uArm, pivot: [side * legSpreadX, shoulderY, frontZ] },
      limbBinding: isForearm ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `摇摆犬尾·加密通讯天线`
  // Swept Cyber-Wolf Brush Tail -> Tall dorsal Spec-Ops Encrypted Whip Antenna (`[+0.34, 3.74..5.48, -0.44]`) + tactical mag-pouches!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const isAntenna = idx >= 70;
    const antU = (idx - 70) / 109;

    // Graceful S-swept wolf tail tapering toward glowing cyan tip
    const tailPlume = Math.sin(u * Math.PI) * 0.14;
    const tailY = hipY - 0.04 - Math.sin(u * Math.PI * 0.65) * 0.22 + u * 0.38;
    const tailZ = rearZ - 0.14 - u * 1.24;

    return {
      name: isAntenna ? `WolfCommsWhip_${i}` : `WolfMagPouch_${i}`,
      isExteriorArmor: true,
      geoKind: isAntenna ? 'hydraulicInnerRod' : idx % 2 === 0 ? 'corrugatedRadiatorCore' : 'armorWingFin',
      matKey: isAntenna && antU > 0.86 ? 'opticCyan' : idx % 3 === 0 ? 'silverClearcoat' : idx % 2 === 0 ? 'carbonStealth' : 'brushedTitanium',
      baseScale: isAntenna ? [0.24, 0.46, 0.24] : [0.40, 0.38, 0.44],
      truckPos: [side * (0.04 + tailPlume), Math.max(0.24, tailY), tailZ],
      truckRot: [-0.62 + u * 0.35, side * 0.18, 0],
      mechaPos: isAntenna
        ? [0.34 + side * 0.03, 3.74 + antU * 1.74, -0.44 - antU * 0.18]
        : [side * (0.38 + (idx % 3) * 0.09), 2.34 + (idx % 4) * 0.11, 0.26 - (idx % 2) * 0.46],
      mechaRot: [isAntenna ? -0.12 : 0, 0, 0],
      window: [0.22, 0.84],
      hingeArc: [side * 0.16, 0.20, -0.18],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, hipY, rearZ - 0.08] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `疾驰后肢·战术滑轮靴`
  // Beast: True 3-Segment Digitigrade Canine Hindlegs (Muscular Thigh -> Stifle Knee -> Reverse Elevated Hock Piston -> Clawed Hind Paw)!
  // Mecha: Left-Knee Kneeling on ground (`minLeftKneeY = 0.22 < 0.35`) + Right-Leg Forward CQB Lunge Brace!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.48;
    const tSeg = isShin ? (uLeg - 0.48) / 0.52 : uLeg / 0.48;
    const isKneeOrHockServo = (idx >= 104 && idx < 118) || (idx >= 202 && idx < 214);
    const isAchillesPiston = uLeg >= 0.42 && uLeg <= 0.72 && idx % 4 === 0;
    const isPawClaw = uLeg > 0.88;

    // 3-Segment Digitigrade Canine Hindleg (`uLeg = 0..1`):
    // 0..0.38: Muscular Femur/Thigh `[±0.52, 1.28, -0.92] -> Stifle Knee [±0.54, 0.86, -0.58]`
    // 0.38..0.72: Reverse Tibia `Stifle Knee -> Elevated Reverse Hock [±0.54, 0.54, -1.22]`
    // 0.72..1.0: Metatarsus & 4-Clawed Paw `Hock -> Planted Paw [±0.52, 0.16, -0.94]`!
    let altX: number;
    let altY: number;
    let altZ: number;
    let altPitch: number;
    if (uLeg < 0.38) {
      const t = uLeg / 0.38;
      altX = side * (legSpreadX + 0.04 + (1 - t) * 0.04) + ((idx % 3) - 1) * 0.045;
      altY = hipY * (1 - t) + 0.86 * t;
      altZ = rearZ + 0.04 + t * 0.34;
      altPitch = -0.68;
    } else if (uLeg < 0.72) {
      const t = (uLeg - 0.38) / 0.34;
      altX = side * (legSpreadX + 0.05) + ((idx % 3) - 1) * 0.035;
      altY = 0.86 * (1 - t) + 0.54 * t + (isAchillesPiston ? 0.10 : 0);
      altZ = rearZ + 0.38 - t * 0.64;
      altPitch = 0.92;
    } else if (!isPawClaw) {
      const t = (uLeg - 0.72) / 0.16;
      altX = side * (legSpreadX + 0.04);
      altY = 0.54 * (1 - t) + 0.22 * t;
      altZ = rearZ - 0.26 + t * 0.24;
      altPitch = -0.58;
    } else {
      const toe = (idx % 4) - 1.5;
      altX = side * (legSpreadX + 0.04) + toe * 0.055;
      altY = 0.16;
      altZ = rearZ + 0.06;
      altPitch = 0.16;
    }

    let mx: number;
    let my: number;
    let mz: number;
    let mrx: number;
    if (side < 0) {
      // LEFT LEG: Kneeling firmly on ground (`shin_l` reaches `y = 0.22 < 0.35`)!
      if (!isShin) {
        mx = -0.52 + ((idx % 3) - 1) * 0.05;
        my = 2.22 * (1 - tSeg) + 0.24 * tSeg;
        mz = -0.04 + tSeg * 0.18;
        mrx = -0.10;
      } else {
        mx = -0.56 + ((idx % 3) - 1) * 0.05;
        my = 0.22 + (idx % 2) * 0.06;
        mz = 0.14 - tSeg * 1.10;
        mrx = Math.PI * 0.48;
      }
    } else {
      // RIGHT LEG: Forward bent-knee CQB lunge brace!
      if (!isShin) {
        mx = 0.56 + ((idx % 3) - 1) * 0.05;
        my = 2.22 * (1 - tSeg) + 1.48 * tSeg;
        mz = 0.02 + tSeg * 0.86;
        mrx = -0.88;
      } else {
        mx = 0.62 + ((idx % 3) - 1) * 0.05;
        my = Math.max(0.18, 1.48 * (1 - tSeg) + 0.20 * tSeg);
        mz = 0.88 + tSeg * 0.08;
        mrx = 0.06;
      }
    }

    return {
      name: `WolfBionicSpecOpsLeg_${i}`,
      isExteriorArmor: !isKneeOrHockServo && !isAchillesPiston,
      geoKind: isKneeOrHockServo
        ? 'planetaryGear'
        : isAchillesPiston
          ? 'hydraulicInnerRod'
          : isPawClaw
            ? 'clawToeSegment'
            : !isShin
              ? 'armorPlatePauldron'
              : 'armorPlateShin',
      matKey: isKneeOrHockServo
        ? 'darkGunmetal'
        : isAchillesPiston
          ? 'hydraulicBrass'
          : isPawClaw
            ? 'opticCyan'
            : idx % 3 === 0
              ? 'silverClearcoat'
              : idx % 3 === 1
                ? 'royalBlueClearcoat'
                : 'carbonStealth',
      baseScale: isKneeOrHockServo
        ? [0.56, 0.56, 0.56]
        : isAchillesPiston
          ? [0.32, 0.48, 0.32]
          : isPawClaw
            ? [0.32, 0.28, 0.42]
            : [0.50, 0.50, 0.54],
      truckPos: [altX, altY, altZ],
      truckRot: isKneeOrHockServo ? [0, Math.PI * 0.5, 0] : [altPitch, side * Math.PI * 0.5, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isKneeOrHockServo ? [0, Math.PI * 0.5, 0] : [mrx, side * 0.14, 0],
      window: [0.18, 0.80],
      hingeArc: [side * 0.18, 0.18, 0.12],
      spinRole: undefined,
      beastAnim: { gait, role: 'hindleg', side, limbIndex: 0, segU: uLeg, pivot: [side * (legSpreadX + 0.04), hipY, rearZ] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `竖立犬耳·高频雷达天线`
  // 90 parts Quad-NVG Spec-Ops Helmet + Rotating 360° Pointed Radar Ears (`WolfRadarEar_*`) + 190 parts CQB Pulse Assault Rifle!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    if (i < 90) {
      const hIdx = Math.floor(i / 2); // 0..44
      const isNvg = hIdx < 8;
      const isRadarEar = hIdx >= 8 && hIdx < 24;
      const earU = (hIdx - 8) / 15;
      return {
        name: isRadarEar ? `WolfRadarEar_${i}` : `WolfSpecOpsHelm_${i}`,
        isExteriorArmor: !isNvg,
        geoKind: isNvg ? 'ocularIrisRing' : isRadarEar ? 'cybertronianEarFin' : 'helmetDome',
        matKey: isNvg ? 'opticCyan' : isRadarEar ? 'silverClearcoat' : 'carbonStealth',
        baseScale: isRadarEar ? [0.34, 0.64, 0.42] : [0.46, 0.44, 0.48],
        truckPos: isRadarEar
          ? [side * (0.16 + earU * 0.06), shoulderY + 0.42 + earU * 0.44, 1.40 - earU * 0.08]
          : [side * 0.12, shoulderY + 0.22, 1.38],
        truckRot: [isRadarEar ? -0.14 : 0, 0, isRadarEar ? side * -0.10 : 0],
        mechaPos: [
          side * (isNvg ? 0.11 : isRadarEar ? 0.24 : 0.16),
          4.24 + (isRadarEar ? 0.28 + earU * 0.44 : (hIdx % 4) * 0.07),
          isNvg ? 0.34 : 0.08,
        ],
        mechaRot: [0, 0, isRadarEar ? side * -0.14 : 0],
        window: [0.52, 0.92],
        hingeArc: [0, 0.20, 0.12],
        beastAnim: isRadarEar
          ? { gait, role: 'head', side, limbIndex: 0, segU: 0.3, pivot: [0, shoulderY + 0.14, 1.18] }
          : undefined,
        limbBinding: 'head',
      };
    }

    // 190 parts: Modular CQB Pulse Assault Rifle aimed straight forward from right shoulder!
    const rIdx = i - 90; // 0..189
    const u = rIdx / 189;
    const isScope = rIdx % 9 === 0 && u > 0.22 && u < 0.62;
    const isMuzzle = rIdx === 189;

    return {
      name: `WolfCqbPulseRifle_${i}`,
      isExteriorArmor: true,
      geoKind: isMuzzle
        ? 'ionCannonBarrel'
        : isScope
          ? 'ocularIrisRing'
          : u > 0.68
            ? 'hydraulicInnerRod'
            : rIdx % 2 === 0
              ? 'chassisRailBeam'
              : 'corrugatedRadiatorCore',
      matKey:
        isMuzzle || (u > 0.45 && rIdx % 5 === 0)
          ? 'opticCyan'
          : rIdx % 2 === 0
            ? 'carbonStealth'
            : 'brushedTitanium',
      baseScale: isMuzzle ? [0.42, 0.42, 0.56] : [0.32, 0.34, 0.52],
      truckPos: [side * 0.12, shoulderY + 0.22, -0.42 + u * 1.42],
      truckRot: [0, 0, 0],
      mechaPos: [
        0.34 - u * 0.30 + side * 0.04,
        3.60 + (isScope ? 0.16 : ((rIdx % 3) - 1) * 0.04),
        0.28 + u * 2.28,
      ],
      mechaRot: [isMuzzle ? 0 : u > 0.68 ? Math.PI * 0.5 : 0, -0.13, 0],
      window: [0.34, 0.90],
      hingeArc: [0.22, 0.28, 0.18],
      spinRole: isMuzzle ? 'cannon_barrel' : rIdx === 188 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.24, 0] },
      limbBinding: 'forearm_r',
    };
  });

  return col.finalize();
}

// ============================================================================
// 5. HEAVY SIEGE RHINO (`b_rhino` — Spiral-Horn Juggernaut <-> Rhinox Twin-Vulcan Gatling Fortress)
// ============================================================================
export function buildRhino2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'sauropod_quad';
  const shoulderY = 1.56;
  const hipY = 1.52;
  const frontZ = 1.12;
  const rearZ = -1.10;
  const legSpreadX = 0.88;

  // GROUP 1 (`windshield_matrix`, 360): `攻城犀角·胸口旋转钻头`
  // Armored Rhino Skull + Huge Spinning Spiral Siege Drill Horn (`RhinoSpiralDrillHorn_*`) -> Locks dead-center on chest (`y=4.18, z=+1.12..+2.36`)!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const isDrillHorn = idx < 95; // 190 parts form the colossal multi-fluted spiral siege drill horn!
    const uHorn = idx / 94; // 0 (horn base) -> 1 (razor drill tip)
    const spiralAng = uHorn * Math.PI * 8 + (side < 0 ? 0 : Math.PI);
    const hornRad = (1 - uHorn * 0.86) * 0.30 + 0.03;

    const altPos: [number, number, number] = isDrillHorn
      ? [
          Math.cos(spiralAng) * hornRad,
          1.46 + Math.sin(spiralAng) * hornRad + uHorn * 0.22,
          1.96 + uHorn * 1.24,
        ]
      : [side * (0.20 + (idx % 4) * 0.13), 1.38 + (idx % 4) * 0.14, 1.28 + ((idx - 95) / 84) * 0.68];

    const mechaPos: [number, number, number] = isDrillHorn
      ? [
          Math.cos(spiralAng) * hornRad,
          4.18 + Math.sin(spiralAng) * hornRad,
          1.08 + uHorn * 1.32,
        ]
      : [
          side * (0.22 + (idx % 5) * 0.16),
          3.62 + (idx % 6) * 0.16,
          0.42 + (1 - (idx % 3) * 0.18) * 0.52,
        ];

    return {
      name: isDrillHorn ? `RhinoSpiralDrillHorn_${i}` : `RhinoChestSkull_${i}`,
      isExteriorArmor: true,
      geoKind: isDrillHorn
        ? uHorn > 0.86
          ? 'pointedKneeSpire'
          : idx % 2 === 0
            ? 'clawToeSegment'
            : 'planetaryGear'
        : idx === 96
          ? 'matrixCoreCrystal'
          : 'armorPlatePauldron',
      matKey: isDrillHorn
        ? idx % 4 === 0
          ? 'energonOrange'
          : idx % 2 === 0
            ? 'hazardStripeCoat'
            : 'mirrorChrome'
        : idx % 3 === 0
          ? 'brushedTitanium'
          : idx % 3 === 1
            ? 'copperActuator'
            : 'darkGunmetal',
      baseScale: isDrillHorn
        ? [0.46 * (1 - uHorn * 0.45) + 0.22, 0.46 * (1 - uHorn * 0.45) + 0.22, 0.52]
        : [0.64, 0.58, 0.66],
      truckPos: altPos,
      truckRot: [isDrillHorn ? Math.PI * 0.45 : 0.18, 0, isDrillHorn ? spiralAng : 0],
      mechaPos,
      mechaRot: [isDrillHorn ? Math.PI * 0.5 : 0.08, 0, isDrillHorn ? spiralAng : 0],
      window: [0.22, 0.84],
      hingeArc: [side * 0.18, 0.24, 0.18],
      spinRole: i === 192 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: isDrillHorn ? uHorn : 0.4, pivot: [0, 1.48, 1.24] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `防弹背鞍·重装防爆巨肩`
  // Overlapping multi-ton ballistic dorsal saddle -> Ultra-wide Mobile Bunker Blast-Shield Pauldrons (`x = ±1.78m`) & fortress abdomen!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209;
    const isBlastShoulder = idx >= 115;

    return {
      name: isBlastShoulder ? `RhinoBlastPauldron_${i}` : `RhinoFortressBelly_${i}`,
      isExteriorArmor: true,
      geoKind: isBlastShoulder ? 'armorPlatePauldron' : idx % 2 === 0 ? 'armorPlateWide' : 'bumperBeam',
      matKey: idx % 4 === 0 ? 'hazardStripeCoat' : idx % 2 === 0 ? 'brushedTitanium' : 'darkGunmetal',
      baseScale: isBlastShoulder ? [0.78, 0.68, 0.78] : [0.72, 0.60, 0.70],
      truckPos: [
        side * (0.34 + (idx % 5) * 0.16),
        shoulderY + 0.12 - (idx % 4) * 0.14,
        rearZ + u * (frontZ - rearZ),
      ],
      truckRot: [0, 0, side * -0.18],
      mechaPos: isBlastShoulder
        ? [
            side * (1.18 + ((idx - 115) % 4) * 0.18),
            4.34 + Math.floor(((idx - 115) % 12) / 4) * 0.24,
            -0.08 + ((idx % 3) - 1) * 0.22,
          ]
        : [
            side * (0.28 + (idx % 5) * 0.18),
            2.46 + (idx % 8) * 0.16,
            -0.28 + (idx % 3) * 0.20,
          ],
      mechaRot: [0.06, side * 0.20, side * -0.22],
      window: [0.20, 0.82],
      hingeArc: [side * 0.24, 0.20, 0.12],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.50, 0] },
      limbBinding: isBlastShoulder ? (side < 0 ? 'arm_l' : 'arm_r') : 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `重叠侧甲·双持火神加特林`
  // Left & right overlapping ballistic flank armor slabs -> Unlatch and roll into TWO colossal 6-Barrel Vulcan Gatling Cannons
  // held horizontally at BOTH hip/waist sides (`x = ±1.46m, y = 2.96m, z = -0.20..+2.52m`) + Underslung Undersupport Arms!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const isGatlingBarrel = idx >= 72; // 168 parts per side = Giant 6-Barrel Rotating Vulcan Gatling Cannon!

    if (!isGatlingBarrel) {
      // Heavy Hydraulic Arms reaching down from shoulders `[±1.36, 4.18, 0]` to grip the top carry-handles of the waist Gatlings `[±1.46, 3.22, +0.58]`!
      const uArm = idx / 71;
      const isFore = uArm >= 0.48;
      return {
        name: `RhinoGatlingGripArm_${i}`,
        isExteriorArmor: idx % 2 === 0,
        geoKind: !isFore ? 'armorPlateWide' : 'hydraulicOuterBarrel',
        matKey: idx % 2 === 0 ? 'brushedTitanium' : 'copperActuator',
        baseScale: [0.66, 0.62, 0.66],
        truckPos: [side * 0.96, shoulderY - 0.15 - uArm * 0.55, 0.65 - uArm * 1.25],
        truckRot: [0, side * Math.PI * 0.5, 0],
        mechaPos: [
          side * (1.36 + uArm * 0.10),
          4.18 - uArm * 0.98,
          -0.06 + uArm * 0.68,
        ],
        mechaRot: [-0.56, 0, side * -0.12],
        window: [0.24, 0.84],
        hingeArc: [side * 0.24, 0.18, 0.12],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: uArm, pivot: [0, 1.50, 0] },
        limbBinding: isFore ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
      };
    }

    // 6-Barrel Rotating Vulcan Gatling Cannon (`RhinoVulcanBarrel_*`) centered at `[side * 1.46, 2.96, z = -0.22..+2.52]`!
    const gIdx = idx - 72; // 0..167
    const barrelSlot = gIdx % 6; // 6 barrels in a tight circular cluster!
    const bAng = (barrelSlot / 6) * Math.PI * 2;
    const uGun = Math.floor(gIdx / 6) / 27; // 0 (drum receiver) -> 1 (flash-suppressor muzzle clamp)
    const isClampRing = gIdx % 18 === 0;
    const rad = uGun < 0.25 ? 0.28 : 0.19;

    return {
      name: `RhinoVulcanBarrel_${i}`,
      isExteriorArmor: true,
      geoKind: isClampRing
        ? 'matrixTurbineRing'
        : uGun < 0.25
          ? 'airCleanerCanister'
          : uGun > 0.90
            ? 'ionCannonBarrel'
            : 'smokestackPipe',
      matKey: uGun > 0.90
        ? 'energonOrange'
        : isClampRing
          ? 'hazardStripeCoat'
          : barrelSlot % 2 === 0
            ? 'mirrorChrome'
            : 'darkGunmetal',
      baseScale: isClampRing ? [0.58, 0.58, 0.52] : uGun < 0.25 ? [0.64, 0.56, 0.64] : [0.38, 0.42, 0.38],
      // In Alt-Mode: Heavy overlapping ballistic side-skirt armor slabs flanking the rhino's ribs!
      truckPos: [
        side * (1.02 + (barrelSlot % 2) * 0.08),
        0.78 + (barrelSlot % 3) * 0.28,
        -0.92 + uGun * 1.95,
      ],
      truckRot: [0, side * Math.PI * 0.5, 0],
      mechaPos: [
        side * 1.46 + Math.cos(bAng) * rad,
        2.96 + Math.sin(bAng) * rad,
        -0.22 + uGun * 2.74,
      ],
      mechaRot: [isClampRing ? 0 : Math.PI * 0.5, 0, bAng],
      window: [0.28, 0.90],
      hingeArc: [side * 0.34, 0.24, 0.22],
      spinRole: idx === 239 ? (side < 0 ? 'cannon_barrel' : 'sword_blade') : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: uGun, pivot: [0, 1.50, 0] },
      limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `喷气鼻腔·胸前排烟管`
  // Steam-venting rhino nostrils & rear tail -> Twin Smoking Chest Exhaust Stacks (`[±0.78, 4.55..5.48, -0.32]`) + Dual Flexible Ammo Feed Belts!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const isStack = idx < 60;
    const u = isStack ? idx / 59 : (idx - 60) / 119;

    // Flexible ammo belt curves from dorsal ammo-pack `[side*0.65, 3.85, -0.58]` down into waist Gatling breech `[side*1.42, 2.96, -0.15]`!
    const beltX = side * (0.65 + u * 0.77 + Math.sin(u * Math.PI) * 0.22);
    const beltY = 3.85 - u * 0.89 - Math.sin(u * Math.PI) * 0.32;
    const beltZ = -0.58 + u * 0.44;

    return {
      name: isStack ? `RhinoSteamExhaust_${i}` : `RhinoAmmoFeedBelt_${i}`,
      isExteriorArmor: true,
      geoKind: isStack
        ? u > 0.85
          ? 'smokestackMuzzleTip'
          : 'smokestackPipe'
        : 'chromeLouverBar',
      matKey: isStack ? 'heatBluedTitanium' : idx % 2 === 0 ? 'hydraulicBrass' : 'copperActuator',
      baseScale: isStack ? [0.58, 0.44, 0.58] : [0.46, 0.28, 0.42],
      truckPos: isStack
        ? [side * 0.32, 1.48 + u * 0.28, 1.86]
        : [side * 0.14, hipY - 0.12 - u * 0.42, rearZ - 0.16 - u * 0.92],
      truckRot: [0.35, 0, 0],
      mechaPos: isStack ? [side * 0.78, 4.46 + u * 0.96, -0.34] : [beltX, beltY, beltZ],
      mechaRot: isStack ? [-0.14, 0, side * -0.14] : [0.32, 0, side * 0.58],
      window: [0.22, 0.84],
      hingeArc: [side * 0.20, 0.22, -0.16],
      beastAnim: { gait, role: isStack ? 'head' : 'tail', side, limbIndex: 0, segU: u, pivot: [0, 1.48, isStack ? 1.24 : rearZ] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `沉重四蹄·驻锄铆地重靴`
  // 4 heavy rhino legs (Alt: 290 foreleg + 290 hindleg!) -> Staggered Siege Fortress Boots (`x = ±1.12m`) with deployed ground-riveting anchor spades!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const isAltFore = idx < 145;
    const altSegU = (idx % 145) / 144;
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.46;
    const isAnchorSpade = uLeg > 0.86;

    const altZ = isAltFore ? frontZ : rearZ;
    const altPivY = isAltFore ? shoulderY : hipY;
    const altY = Math.max(0.18, altPivY * (1 - altSegU) + 0.18 * altSegU);

    const staggerZ = side < 0 ? 0.28 : -0.24;
    const mx = side * (0.78 + uLeg * 0.36) + (isAnchorSpade ? side * 0.18 : ((idx % 3) - 1) * 0.10);
    const my = Math.max(0.18, 2.48 * (1 - uLeg) + 0.20 * uLeg);
    const mz = staggerZ + (isAnchorSpade ? ((idx % 2 === 0 ? 1 : -1) * 0.42) : ((idx % 3) - 1) * 0.12);

    return {
      name: `RhinoAnchorSiegeBoot_${i}`,
      isExteriorArmor: true,
      geoKind: isAnchorSpade
        ? 'clawToeSegment'
        : !isShin
          ? 'armorPlateWide'
          : 'armorPlateBoot',
      matKey: isAnchorSpade
        ? 'hazardStripeCoat'
        : idx % 3 === 0
          ? 'brushedTitanium'
          : idx % 3 === 1
            ? 'darkGunmetal'
            : 'copperActuator',
      baseScale: isAnchorSpade ? [0.68, 0.46, 0.76] : [0.76, 0.64, 0.76],
      truckPos: [side * legSpreadX + ((idx % 3) - 1) * 0.08, altY, altZ + ((idx % 3) - 1) * 0.08],
      truckRot: [altSegU > 0.85 ? Math.PI * 0.42 : 0, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [isAnchorSpade ? Math.PI * 0.44 : 0, side * 0.12, side * -0.10],
      window: [0.16, 0.78],
      hingeArc: [side * 0.20, 0.16, 0.12],
      beastAnim: {
        gait,
        role: isAltFore ? 'foreleg' : 'hindleg',
        side,
        limbIndex: 0,
        segU: altSegU,
        pivot: [side * legSpreadX, altPivY, altZ],
      },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `铁桶重盔·火控热像仪`
  // Heavy blast-proof Iron-Bucket Juggernaut Helmet (`y = 4.68..5.28m`) + Lowered Wide-Angle Thermal Fire-Control Visor!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isThermalVisor = idx < 22;
    const cylAng = ((idx % 12) / 12) * Math.PI * 2;

    return {
      name: `RhinoIronBucketHelm_${i}`,
      isExteriorArmor: !isThermalVisor,
      geoKind: isThermalVisor
        ? 'opticVisorStrip'
        : idx % 3 === 0
          ? 'airCleanerCanister'
          : 'battlemaskPlate',
      matKey: isThermalVisor
        ? 'energonOrange'
        : idx % 4 === 0
          ? 'hazardStripeCoat'
          : idx % 2 === 0
            ? 'brushedTitanium'
            : 'darkGunmetal',
      baseScale: isThermalVisor ? [0.58, 0.36, 0.44] : [0.56, 0.52, 0.56],
      truckPos: [side * 0.26, shoulderY + 0.14, 0.65 + (idx % 4) * 0.08],
      truckRot: [0, 0, 0],
      mechaPos: isThermalVisor
        ? [side * (0.08 + (idx % 4) * 0.06), 4.94, 0.36]
        : [Math.cos(cylAng) * 0.28, 4.72 + Math.floor(idx / 24) * 0.10, 0.06 + Math.sin(cylAng) * 0.28],
      mechaRot: [0, isThermalVisor ? 0 : cylAng, 0],
      window: [0.58, 0.94],
      hingeArc: [0, 0.22, 0.12],
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 6. IRON ARMOR PANDA (`b_panda` — Emerald-Bamboo Panda <-> Tai-Chi Grandmaster `功夫宗师`)
// ============================================================================
export function buildPanda2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'ursine_waddle';
  const shoulderY = 1.46;
  const hipY = 1.44;
  const frontZ = 0.96;
  const rearZ = -0.96;
  const legSpreadX = 0.78;

  // GROUP 1 (`windshield_matrix`, 360): `黑白圆腹·太极阴阳烘炉`
  // Round black-and-white panda torso -> PRESERVED intact in mecha mode as the iconic generous Round General's Belly (`将军肚`)
  // centered at `[0, 3.24, +0.26]` (`radius ~ 0.96m`) with an S-curve Yin-Yang black/white porcelain split!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    // Fibonacci sphere distribution for an unmistakably plump, round General's Belly!
    const k = i + 0.5;
    const phi = Math.acos(1 - (2 * k) / 360);
    const theta = Math.PI * (1 + Math.sqrt(5)) * k;
    const sx = Math.sin(phi) * Math.cos(theta);
    const sy = Math.cos(phi);
    const sz = Math.sin(phi) * Math.sin(theta);

    // Classic Tai-Chi S-curve Yin-Yang color partition on the round belly!
    const sLine = Math.sin(sy * Math.PI) * 0.34;
    const isWhiteHalf = sx > sLine;
    const isYinYangEye = Math.hypot(sx - 0.32, sy - 0.35) < 0.18 || Math.hypot(sx + 0.32, sy + 0.35) < 0.18;

    return {
      name: `PandaRoundBellyFurnace_${i}`,
      isExteriorArmor: i > 8,
      geoKind: i === 0 ? 'matrixCoreCrystal' : i < 8 ? 'matrixTurbineRing' : 'helmetDome',
      matKey: i === 0
        ? 'opticCyan'
        : isYinYangEye
          ? isWhiteHalf
            ? 'carbonStealth'
            : 'ivoryWhiteClearcoat'
          : isWhiteHalf
            ? 'ivoryWhiteClearcoat'
            : 'carbonStealth',
      baseScale: [0.64, 0.58, 0.64],
      truckPos: [sx * 0.88, 1.38 + sy * 0.68, sz * 0.96],
      truckRot: [0, theta, 0],
      mechaPos: [sx * 0.96, 3.28 + sy * 0.86, 0.22 + sz * 0.88],
      mechaRot: [0, theta, 0],
      window: [0.20, 0.82],
      hingeArc: [side * 0.16, 0.18, 0.14],
      spinRole: i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: (sz + 1) * 0.5, pivot: [0, 1.38, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `团身滚轴·莲花开甲机构`
  // Spherical iron-ball rolling petals -> Bloom outward like an 8-petal Chinese lotus skirt-tasset & golden collar ring!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const petalIdx = i % 8; // 8 blooming lotus armor petals around the waist & shoulders!
    const pAng = (petalIdx / 8) * Math.PI * 2 + 0.38;
    const isCollarPetal = idx >= 135;
    const pU = isCollarPetal ? (idx - 135) / 74 : idx / 134;

    return {
      name: `PandaLotusPetal_${i}`,
      isExteriorArmor: true,
      geoKind: pU > 0.78 ? 'armorPlateTapered' : 'armorPlatePauldron',
      matKey: i % 5 === 0 ? 'hydraulicBrass' : petalIdx % 2 === 0 ? 'ivoryWhiteClearcoat' : 'carbonStealth',
      baseScale: [0.64, 0.54, 0.64],
      truckPos: [
        Math.cos(pAng) * (0.76 + pU * 0.12),
        1.38 + (isCollarPetal ? 0.42 : -0.32) * pU,
        Math.sin(pAng) * (0.98 + pU * 0.15),
      ],
      truckRot: [0, -pAng, 0],
      mechaPos: isCollarPetal
        ? [Math.cos(pAng) * (0.72 + pU * 0.48), 4.18 + pU * 0.16, 0.12 + Math.sin(pAng) * (0.64 + pU * 0.36)]
        : [Math.cos(pAng) * (0.86 + pU * 0.46), 2.46 - pU * 0.48, 0.16 + Math.sin(pAng) * (0.82 + pU * 0.42)],
      mechaRot: [isCollarPetal ? -0.24 : 0.46, -pAng + Math.PI * 0.5, 0],
      window: [0.34, 0.90],
      hingeArc: [Math.cos(pAng) * 0.32, 0.24, Math.sin(pAng) * 0.32],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: pU, pivot: [0, 1.38, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `圆厚熊掌·太极推山气功掌`
  // Round black panda paws ->
  // Left Arm (`-1`): Raised to rest the Emerald Plasma Bamboo Staff across the left shoulder (`[-0.98, 4.12, -0.05] -> [-0.74, 4.46, +0.18]`)!
  // Right Arm (`+1`): Pushes forward in Tai-Chi Mountain-Pushing Palm (`[+0.68, 3.68, +1.08]`) + Levitating Counter-Rotating Black/White Yin-Yang Qi Sphere (`PandaYinYangOrb_*` at `[+0.68, 3.68, +1.58]`)!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const segU = (idx % 24) / 23;
    const isYinYangOrb = side > 0 && idx >= 160; // 80 parts form the levitating Black-and-White Tai-Chi Qi Sphere!

    if (isYinYangOrb) {
      const oIdx = idx - 160; // 0..79
      const k = oIdx + 0.5;
      const phi = Math.acos(1 - (2 * k) / 80);
      const theta = Math.PI * (1 + Math.sqrt(5)) * k;
      const rOrb = 0.34;
      const ox = Math.sin(phi) * Math.cos(theta) * rOrb;
      const oy = Math.cos(phi) * rOrb;
      const oz = Math.sin(phi) * Math.sin(theta) * rOrb;
      const isWhiteQi = ox > Math.sin((oy / rOrb) * Math.PI) * 0.11;

      return {
        name: `PandaYinYangOrb_${i}`,
        isExteriorArmor: false,
        geoKind: oIdx % 6 === 0 ? 'matrixTurbineRing' : 'helmetDome',
        matKey: oIdx % 7 === 0 ? 'opticCyan' : isWhiteQi ? 'ivoryWhiteClearcoat' : 'carbonStealth',
        baseScale: [0.32, 0.32, 0.32],
        truckPos: [0.42 + ox * 0.4, 0.86 + oy * 0.4, frontZ + 0.35 + oz * 0.4],
        truckRot: [0, theta, 0],
        mechaPos: [0.68 + ox, 3.68 + oy, 1.58 + oz],
        mechaRot: [phi, theta, 0],
        window: [0.48, 0.94],
        hingeArc: [0.28, 0.32, 0.36],
        spinRole: oIdx === 79 ? 'cannon_barrel' : undefined,
        beastAnim: { gait, role: 'foreleg', side: 1, limbIndex: 0, segU: 0.9, pivot: [legSpreadX, shoulderY, frontZ] },
        limbBinding: 'forearm_r',
      };
    }

    const uArm = side > 0 ? idx / 159 : idx / 239;
    const isForearm = uArm >= 0.46;
    const altY = Math.max(0.18, shoulderY * (1 - segU) + 0.18 * segU);

    const mechaPos: [number, number, number] =
      side < 0
        ? [
            // Left arm hooks up to shoulder-carry the bamboo staff!
            -1.08 + uArm * 0.34 + ((idx % 3) - 1) * 0.08,
            3.96 + Math.sin(uArm * Math.PI) * 0.48 + uArm * 0.46,
            0.04 + uArm * 0.24,
          ]
        : [
            // Right arm pushes open Tai-Chi palm forward toward `[+0.68, 3.68, +1.08]`!
            1.08 - uArm * 0.40 + ((idx % 3) - 1) * 0.08,
            3.96 - uArm * 0.28,
            0.08 + uArm * 1.02,
          ];

    return {
      name: `PandaTaiChiArm_${i}`,
      isExteriorArmor: true,
      geoKind: uArm > 0.84 ? 'armorPlateBoot' : 'helmetDome',
      matKey: idx % 7 === 0 ? 'hydraulicBrass' : 'carbonStealth', // Authentic Panda black shoulders & arms!
      baseScale: [0.66, 0.62, 0.66],
      truckPos: [side * legSpreadX + ((idx % 3) - 1) * 0.08, altY, frontZ + ((idx % 3) - 1) * 0.08],
      truckRot: [0, 0, 0],
      mechaPos,
      mechaRot: side < 0 ? [-2.15, 0.28, 0.24] : [-1.35, -0.18, 0],
      window: [0.24, 0.86],
      hingeArc: [side * 0.24, 0.22, 0.18],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU, pivot: [side * legSpreadX, shoulderY, frontZ] },
      limbBinding: isForearm ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `翠绿竹筒·等离子齐眉棍`
  // Glowing Emerald Mechanical Bamboo Stalk held in panda's mouth/paws -> Extends into a 3.1-meter Emerald Plasma Eyebrow-Height Bamboo Staff (`PandaBambooStaff_*`)
  // resting diagonally back across the LEFT SHOULDER (`[+0.12, 4.02, +0.76] -> [-0.82, 4.52, +0.06] -> [-1.86, 5.24, -1.48]`)!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179; // 0 (front tip near left hand) -> 1 (rear glowing bamboo tip behind left shoulder)
    const isBambooNodeRing = idx % 22 === 0;
    const isBambooLeaf = u > 0.82 && idx % 4 === 0;
    const cylAng = ((i % 6) / 6) * Math.PI * 2;
    const rTube = isBambooNodeRing ? 0.13 : 0.085;

    // Alt: Glowing emerald bamboo stalk held diagonally across front chest/jaws (`x = -0.85..+0.95, y = 1.18..1.68, z = 1.68`)
    const altX = -0.88 + u * 1.84;
    const altY = 1.18 + u * 0.46 + Math.sin(cylAng) * rTube;
    const altZ = 1.72 + Math.cos(cylAng) * rTube;

    // Mecha: Resting diagonally back over Left Shoulder!
    const staffX = 0.12 - u * 1.98 + (isBambooLeaf ? side * 0.24 : Math.cos(cylAng) * rTube);
    const staffY = 4.02 + u * 1.22 + (isBambooLeaf ? 0.18 : Math.sin(cylAng) * rTube);
    const staffZ = 0.76 - u * 2.24;

    return {
      name: `PandaBambooStaff_${i}`,
      isExteriorArmor: true,
      geoKind: isBambooLeaf
        ? 'energonBlade'
        : isBambooNodeRing
          ? 'matrixTurbineRing'
          : 'smokestackPipe',
      matKey: isBambooNodeRing
        ? 'hydraulicBrass'
        : isBambooLeaf || idx % 5 === 0
          ? 'opticCyan'
          : 'dragonEmerald',
      baseScale: isBambooLeaf ? [0.28, 0.44, 0.32] : isBambooNodeRing ? [0.38, 0.38, 0.34] : [0.38, 0.34, 0.38],
      truckPos: [altX, altY, altZ],
      truckRot: [0, 0, Math.PI * 0.42],
      mechaPos: [staffX, staffY, staffZ],
      mechaRot: [0.92, 0.62, isBambooLeaf ? side * 0.65 : 0],
      window: [0.28, 0.88],
      hingeArc: [-0.28, 0.32, -0.24],
      spinRole: i === 359 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, 1.48, 1.32] },
      limbBinding: 'forearm_l',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `敦实后肢·千斤坠武僧靴`
  // Right leg (`+1`): Grounded `千斤坠` micro-squat (`[+0.78, 2.38, -0.10] -> [+0.84, 0.20, -0.16]`)!
  // Left leg (`-1`): Classic Tai-Chi `虚步` Empty-Stance Toe-Touch (`[-0.58, 2.38, +0.06] -> knee [-0.66, 1.28, +0.62] -> toe lightly touching asphalt at [-0.64, 0.22, +0.92]`)!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const uLeg = idx / 289;
    const isShin = uLeg >= 0.48;
    const tSeg = isShin ? (uLeg - 0.48) / 0.52 : uLeg / 0.48;
    const altY = Math.max(0.18, hipY * (1 - uLeg) + 0.18 * uLeg);
    const isMonkWrap = isShin && idx % 4 === 0;

    let mx: number;
    let my: number;
    let mz: number;
    let mrx: number;
    if (side > 0) {
      // RIGHT LEG: Solid `千斤坠` root leg!
      mx = 0.80 + ((idx % 3) - 1) * 0.09;
      my = Math.max(0.18, 2.38 * (1 - uLeg) + 0.20 * uLeg);
      mz = -0.10 - Math.sin(uLeg * Math.PI) * 0.08 + ((idx % 3) - 1) * 0.09;
      mrx = !isShin ? -0.16 : 0.12;
    } else {
      // LEFT LEG: Poised forward `虚步` (heel slightly raised, ball of foot touching at z=+0.92)!
      mx = -0.62 + ((idx % 3) - 1) * 0.09;
      my = !isShin
        ? 2.38 * (1 - tSeg) + 1.28 * tSeg
        : Math.max(0.20, 1.28 * (1 - tSeg) + 0.24 * tSeg);
      mz = !isShin ? 0.06 + tSeg * 0.56 : 0.62 + tSeg * 0.30;
      mrx = !isShin ? -0.52 : uLeg > 0.86 ? 0.42 : -0.26;
    }

    return {
      name: `PandaMonkBootLeg_${i}`,
      isExteriorArmor: true,
      geoKind: uLeg > 0.86 ? 'armorPlateBoot' : isMonkWrap ? 'matrixTurbineRing' : 'helmetDome',
      matKey: isMonkWrap ? 'ivoryWhiteClearcoat' : idx % 8 === 0 ? 'hydraulicBrass' : 'carbonStealth',
      baseScale: uLeg > 0.86 ? [0.72, 0.48, 0.78] : [0.68, 0.60, 0.68],
      truckPos: [side * legSpreadX + ((idx % 3) - 1) * 0.08, altY, rearZ + ((idx % 3) - 1) * 0.08],
      truckRot: [0, side * -0.16, 0], // Cute pigeon-toed `内八字` waddle in Alt-mode!
      mechaPos: [mx, my, mz],
      mechaRot: [mrx, side < 0 ? 0.12 : -0.16, 0],
      window: [0.18, 0.80],
      hingeArc: [side * 0.18, 0.16, 0.12],
      beastAnim: { gait, role: 'hindleg', side, limbIndex: 0, segU: uLeg, pivot: [side * legSpreadX, hipY, rearZ] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `黑眼圈面甲·国风宗师斗笠`
  // Round White Panda Head + Black-Eye-Patch Optic Visor + Round Black Ears + Wide Chinese Grandmaster Conical Bamboo Hat (`斗笠`, `radius = 0.88m` at `y = 5.06..5.34m`)!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isConicalHat = idx >= 52; // 176 parts weave a gorgeous wide-brimmed Chinese Grandmaster `斗笠`!

    if (!isConicalHat) {
      const isEyePatch = idx < 14;
      const isRoundEar = idx >= 14 && idx < 28;
      return {
        name: `PandaEyePatchHead_${i}`,
        isExteriorArmor: true,
        geoKind: isEyePatch ? 'ocularIrisRing' : 'helmetDome',
        matKey: isEyePatch
          ? idx < 4
            ? 'opticCyan'
            : 'carbonStealth'
          : isRoundEar
            ? 'carbonStealth'
            : 'ivoryWhiteClearcoat',
        baseScale: isRoundEar ? [0.42, 0.42, 0.34] : [0.54, 0.50, 0.54],
        truckPos: [
          side * (isEyePatch ? 0.18 : isRoundEar ? 0.38 : 0.22),
          1.52 + (isRoundEar ? 0.42 : (idx % 4) * 0.08),
          1.36 + (isEyePatch ? 0.36 : 0.12),
        ],
        truckRot: [0, 0, isEyePatch ? side * -0.25 : 0],
        mechaPos: [
          side * (isEyePatch ? 0.16 : isRoundEar ? 0.34 : 0.20),
          4.64 + (isRoundEar ? 0.30 : (idx % 4) * 0.07),
          0.14 + (isEyePatch ? 0.28 : 0),
        ],
        mechaRot: [0, 0, isEyePatch ? side * -0.25 : 0],
        window: [0.46, 0.92],
        hingeArc: [0, 0.20, 0.14],
        beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.5, pivot: [0, 1.48, 1.32] },
        limbBinding: 'head',
      };
    }

    // Wide Conical Bamboo Grandmaster Hat (`斗笠`: apex `[0, 5.38, 0.12]` sloping out to wide rim `radius = 0.88m` at `y = 5.02m`)!
    const cIdx = idx - 52; // 0..87
    const ringT = (cIdx % 8) / 7; // 0 (apex) -> 1 (wide rim)
    const spokeAng = ((Math.floor(cIdx / 8) * 2 + (side < 0 ? 0 : 1)) / 22) * Math.PI * 2;
    const rad = 0.08 + ringT * 0.82;

    return {
      name: `PandaConicalDouliHat_${i}`,
      isExteriorArmor: true,
      geoKind: ringT > 0.82 ? 'chromeLouverBar' : 'armorPlateTapered',
      matKey: ringT > 0.82 ? 'hydraulicBrass' : cIdx % 3 === 0 ? 'dragonEmerald' : cIdx % 2 === 0 ? 'jungleAmber' : 'carbonStealth',
      baseScale: [0.44, 0.26, 0.48],
      truckPos: [Math.cos(spokeAng) * rad * 0.55, 1.88 - ringT * 0.14, 0.42 + Math.sin(spokeAng) * rad * 0.55],
      truckRot: [0.32, -spokeAng, 0],
      mechaPos: [
        Math.cos(spokeAng) * rad,
        5.36 - ringT * 0.34,
        0.12 + Math.sin(spokeAng) * rad,
      ],
      mechaRot: [0.38, -spokeAng + Math.PI * 0.5, 0],
      window: [0.54, 0.94],
      hingeArc: [0, 0.26, 0.14],
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 7. HYPER-HOP STRIKER RABBIT (`b_rabbit` — Long-Ear Bounder <-> 1.8m V-Scissor Ear & Single-Toe Kick Striker)
// ============================================================================
export function buildRabbit2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'lagomorph_bound';
  const chestY = 1.12;
  const haunchY = 1.38;

  // GROUP 1 (`windshield_matrix`, 360): `机敏兔首·流线疾风胸甲`
  // Alert streamlined rabbit head -> Compact, cropped high-mobility Aero-Striker Chestplate (`y = 3.56..4.36m` — short compact upper torso!)
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;

    return {
      name: `RabbitAeroChest_${i}`,
      isExteriorArmor: idx > 6,
      geoKind: idx === 0
        ? 'matrixCoreCrystal'
        : idx % 3 === 0
          ? 'armorPlateTapered'
          : idx % 3 === 1
            ? 'eyebrowSpoiler'
            : 'windshieldPane',
      matKey: idx < 4
        ? 'crimsonOptic'
        : idx % 4 === 0
          ? 'caliperRed'
          : idx % 2 === 0
            ? 'ivoryWhiteClearcoat'
            : 'silverClearcoat',
      baseScale: [0.46, 0.42, 0.52],
      truckPos: [side * (0.10 + (idx % 4) * 0.07) * (1 - u * 0.35), chestY + 0.22 + (idx % 4) * 0.06, 0.96 + u * 0.78],
      truckRot: [0.12, 0, 0],
      mechaPos: [
        side * (0.12 + (idx % 5) * 0.10),
        3.62 + (idx % 7) * 0.10,
        0.18 + (1 - (idx % 4) * 0.15) * 0.26,
      ],
      mechaRot: [-0.08, side * -0.18, side * 0.10],
      window: [0.22, 0.84],
      hingeArc: [side * 0.16, 0.20, -0.16],
      spinRole: i === 0 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, chestY + 0.20, 0.94] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `弹跳陀螺仪·单足飞踢姿`
  // High-agility gyroscopic pelvis & upper hip-actuators supporting the chambered right-leg flying kick (`y = 3.12..3.64m`)!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209;
    const isGyroRing = idx < 40;
    const gAng = (idx / 40) * Math.PI * 2;

    return {
      name: `RabbitGyroHipCore_${i}`,
      isExteriorArmor: !isGyroRing,
      geoKind: isGyroRing ? 'matrixTurbineRing' : idx % 2 === 0 ? 'armorPlateTapered' : 'planetaryGear',
      matKey: isGyroRing
        ? idx % 2 === 0
          ? 'opticCyan'
          : 'caliperRed'
        : idx % 3 === 0
          ? 'ivoryWhiteClearcoat'
          : 'silverClearcoat',
      baseScale: [0.46, 0.42, 0.48],
      truckPos: [side * (0.18 + (idx % 4) * 0.11), chestY - 0.08 + u * 0.32 + (idx % 3) * 0.09, -0.78 + u * 1.65],
      truckRot: [-0.18, 0, 0],
      mechaPos: isGyroRing
        ? [Math.cos(gAng) * 0.42, 3.38 + Math.sin(gAng) * 0.18, 0.06]
        : [side * (0.14 + (idx % 4) * 0.11), 3.16 + (idx % 5) * 0.10, -0.12 + (idx % 3) * 0.12],
      mechaRot: [0.10, 0, 0.14], // Slight dynamic hip tilt into the chambered flying kick!
      window: [0.18, 0.80],
      hingeArc: [side * 0.16, 0.18, 0.12],
      spinRole: idx % 20 === 0 ? 'gear' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.24, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `轻巧前爪·高频脉冲拳套`
  // Delicate tucked rabbit forepaws -> Compact High-Frequency Pulse Gauntlets tucked cleanly at chest guard (`[±0.76, 3.78, +0.58]`)!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const segU = (idx % 24) / 23;
    const uArm = idx / 239;
    const isForearm = uArm >= 0.46;
    const altY = Math.max(0.20, (chestY - 0.05) * (1 - segU) + 0.22 * segU);

    return {
      name: `RabbitPulseGauntlet_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: uArm > 0.78 ? 'ocularIrisRing' : !isForearm ? 'armorPlatePauldron' : 'armorPlateShin',
      matKey: uArm > 0.82 ? 'opticCyan' : idx % 3 === 0 ? 'ivoryWhiteClearcoat' : idx % 3 === 1 ? 'caliperRed' : 'silverClearcoat',
      baseScale: [0.44, 0.44, 0.46],
      truckPos: [side * 0.42 + ((idx % 3) - 1) * 0.05, altY, 0.78 + ((idx % 3) - 1) * 0.05],
      truckRot: [0.25, 0, 0],
      mechaPos: [
        side * (0.78 - uArm * 0.10) + ((idx % 3) - 1) * 0.05,
        4.18 - Math.sin(uArm * Math.PI) * 0.44 + uArm * 0.04,
        0.04 + uArm * 0.64,
      ],
      mechaRot: [-1.18, side * -0.24, side * 0.18],
      window: [0.24, 0.84],
      hingeArc: [side * 0.20, 0.18, 0.14],
      spinRole: side < 0 && idx === 239 ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU, pivot: [side * 0.42, chestY - 0.05, 0.78] },
      limbBinding: isForearm ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `绒球短尾·背部喷射推进包`
  // Fluffy white mechanical puff-tail -> Spherical Multi-Nozzle Dorsal Blue-Ion Jet Booster Pack (`[0, 3.88, -0.58]`)!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const k = i + 0.5;
    const phi = Math.acos(1 - (2 * k) / 360);
    const theta = Math.PI * (1 + Math.sqrt(5)) * k;
    const sx = Math.sin(phi) * Math.cos(theta);
    const sy = Math.cos(phi);
    const sz = Math.sin(phi) * Math.sin(theta);
    const isNozzle = sz < -0.55;

    return {
      name: `RabbitPuffBoosterPack_${i}`,
      isExteriorArmor: !isNozzle,
      geoKind: isNozzle ? 'smokestackMuzzleTip' : 'helmetDome',
      matKey: isNozzle ? 'opticCyan' : i % 6 === 0 ? 'caliperRed' : 'ivoryWhiteClearcoat',
      baseScale: isNozzle ? [0.44, 0.48, 0.44] : [0.42, 0.42, 0.42],
      truckPos: [sx * 0.34, haunchY + 0.18 + sy * 0.34, -1.24 + sz * 0.34],
      truckRot: [0, theta, 0],
      mechaPos: [sx * 0.48, 3.88 + sy * 0.46, -0.56 + sz * 0.46],
      mechaRot: [isNozzle ? -Math.PI * 0.55 : 0, theta, 0],
      window: [0.22, 0.86],
      hingeArc: [side * 0.18, 0.24, -0.22],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: 0.6, pivot: [0, haunchY + 0.12, -1.08] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `强健后腿·三级液压弹簧靴`
  // WILDLY EXAGGERATED 3-STAGE REVERSE-JOINTED HYDRAULIC SPRING-BOW LONG LEGS (`y = 3.36m -> 0.18m`, 68% of body height!):
  // - LEFT LEG (`-1`): 3-stage reverse-jointed spring bow extending all the way down to a SINGLE TOE-TIP lightly touching ground (`[-0.38, 0.18, +0.14]`)!
  // - RIGHT LEG (`+1`): Cocked HIGH in the air in a chambered Flying-Kick poise (`hip [+0.48, 3.36, +0.08] -> raised knee [+0.98, 3.16, +0.96] -> reverse spring-bow shin poised forward at [+0.84, 2.34, +1.76]`)!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const uLeg = idx / 289; // 0 -> 1 across 3 articulated hydraulic spring stages!
    const isShin = uLeg >= 0.38;
    const isSpringBow = uLeg >= 0.52 && idx % 2 === 1;

    // Alt-Mode: Powerful coiled Z-folded rabbit hindlegs (`haunch [±0.62, 1.38, -0.82] -> long foot pad [±0.62, 0.20, -0.45]`)
    const altY = Math.max(0.18, haunchY * (1 - uLeg) + 0.18 * uLeg);
    const altZ = -0.82 + (uLeg > 0.72 ? (uLeg - 0.72) * 2.2 : -Math.sin(uLeg * Math.PI) * 0.28);

    let mx: number;
    let my: number;
    let mz: number;
    let mrx: number;
    if (side < 0) {
      // LEFT LEG: 3-Stage Reverse-Jointed Spring-Bow Leg standing on single toe-tip!
      if (uLeg < 0.36) {
        // Stage 1: Muscular thigh (`[-0.44, 3.32, 0] -> [-0.52, 2.24, +0.34]`)
        const t = uLeg / 0.36;
        mx = -0.44 - t * 0.08 + ((idx % 3) - 1) * 0.08;
        my = 3.32 - t * 1.08;
        mz = t * 0.34;
        mrx = -0.32;
      } else if (uLeg < 0.70) {
        // Stage 2: Reverse-hock hydraulic spring strut (`[-0.52, 2.24, +0.34] -> [-0.46, 1.16, -0.34]`)
        const t = (uLeg - 0.36) / 0.34;
        mx = -0.52 + t * 0.06 + ((idx % 3) - 1) * 0.07;
        my = 2.24 - t * 1.08;
        mz = 0.34 - t * 0.68 + (isSpringBow ? -0.22 : 0);
        mrx = 0.56;
      } else {
        // Stage 3: Curved carbon-titanium Kangaroo/Rabbit Jumping Bow-Blade down to toe-tip (`[-0.38, 0.18, +0.16]`)!
        const t = (uLeg - 0.70) / 0.30;
        mx = -0.46 + t * 0.08;
        my = Math.max(0.18, 1.16 * (1 - t) + 0.18 * t);
        mz = -0.34 + t * 0.50 + Math.sin(t * Math.PI) * (isSpringBow ? -0.24 : 0.12);
        mrx = -0.44;
      }
    } else {
      // RIGHT LEG: High-Chambered Flying-Kick Pose (`单足飞踢蓄力姿`)!
      if (uLeg < 0.40) {
        // Stage 1: High cocked thigh (`[+0.46, 3.36, +0.06] -> raised knee [+0.96, 3.18, +0.94]`)
        const t = uLeg / 0.40;
        mx = 0.46 + t * 0.50 + ((idx % 3) - 1) * 0.08;
        my = 3.36 - t * 0.18;
        mz = 0.06 + t * 0.88;
        mrx = -1.36;
      } else if (uLeg < 0.72) {
        // Stage 2: Reverse-jointed spring shin (`[+0.96, 3.18, +0.94] -> [+0.90, 2.48, +0.58]`)
        const t = (uLeg - 0.40) / 0.32;
        mx = 0.96 - t * 0.06 + ((idx % 3) - 1) * 0.07;
        my = 3.18 - t * 0.70;
        mz = 0.94 - t * 0.36;
        mrx = 0.48;
      } else {
        // Stage 3: Extended striker bow-blade aimed forward (`[+0.90, 2.48, +0.58] -> [+0.78, 2.26, +1.76]`)!
        const t = (uLeg - 0.72) / 0.28;
        mx = 0.90 - t * 0.12;
        my = 2.48 - t * 0.22;
        mz = 0.58 + t * 1.18;
        mrx = -1.38;
      }
    }

    return {
      name: `RabbitSpringBowLeg_${i}`,
      isExteriorArmor: !isSpringBow,
      geoKind: isSpringBow
        ? 'curvedExhaustElbow'
        : uLeg > 0.82
          ? 'energonBlade'
          : !isShin
            ? 'armorPlateWide'
            : 'armorPlateShin',
      matKey: uLeg > 0.88
        ? 'crimsonOptic'
        : isSpringBow
          ? 'hydraulicBrass'
          : idx % 3 === 0
            ? 'ivoryWhiteClearcoat'
            : idx % 3 === 1
              ? 'caliperRed'
              : 'silverClearcoat',
      baseScale: uLeg < 0.38 ? [0.66, 0.64, 0.66] : [0.54, 0.64, 0.58],
      truckPos: [side * 0.62 + ((idx % 3) - 1) * 0.07, altY, altZ],
      truckRot: [uLeg > 0.72 ? Math.PI * 0.46 : -0.34, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [mrx, side * 0.18, side > 0 ? -0.28 : 0.05],
      window: [0.16, 0.84],
      hingeArc: [side * 0.24, 0.24, 0.16],
      beastAnim: { gait, role: 'hindleg', side, limbIndex: 0, segU: uLeg, pivot: [side * 0.62, haunchY, -0.82] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `超长兔耳·V字剪刀浮游刃`
  // 70 parts Striker Visor Head (`y = 4.44..4.82m`) + 210 parts Ultra-Long `1.8m` V-Shaped Rabbit-Ear Scissor Laser Funnel-Blades (`RabbitScissorEar_*`, `y = 4.78 -> 6.32m`)!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    if (i < 70) {
      const hIdx = Math.floor(i / 2); // 0..34
      const isVisor = hIdx < 8;
      return {
        name: `RabbitStrikerHelm_${i}`,
        isExteriorArmor: !isVisor,
        geoKind: isVisor ? 'opticVisorStrip' : 'helmetDome',
        matKey: isVisor ? 'crimsonOptic' : hIdx % 2 === 0 ? 'ivoryWhiteClearcoat' : 'caliperRed',
        baseScale: [0.46, 0.44, 0.48],
        truckPos: [side * 0.12, chestY + 0.28, 1.18],
        truckRot: [0, 0, 0],
        mechaPos: [side * (isVisor ? 0.10 : 0.16), 4.52 + (hIdx % 4) * 0.06, isVisor ? 0.26 : 0.08],
        mechaRot: [0, 0, 0],
        window: [0.48, 0.90],
        hingeArc: [0, 0.20, 0.12],
        limbBinding: 'head',
      };
    }

    // 210 parts: Two colossal 1.8m V-Shaped Scissor Laser Rabbit Ears (`y = 4.78 -> 6.32m`, split into inner & outer scissor-funnel blades per ear)!
    const eIdx = Math.floor((i - 70) / 2); // 0..104 per ear
    const uEar = eIdx / 104; // 0 (ear root atop head) -> 1 (1.8m high V-tip!)
    const scissorHalf = eIdx % 2 === 0 ? -1 : 1; // Split scissor-blade gap inside each rabbit ear!
    const scissorGapZ = scissorHalf * (0.04 + uEar * 0.18);

    // Alt-Mode: Ultra-long alert mechanical rabbit ears rising from `[±0.16, 1.56, 1.18]` up to `[±0.42, 2.92, 0.62]`!
    const altEarX = side * (0.16 + uEar * 0.28);
    const altEarY = chestY + 0.44 + uEar * 1.36;
    const altEarZ = 1.18 - uEar * 0.56 + scissorGapZ * 0.5;

    // Mecha-Mode: Dramatic 1.8m V-shaped Rabbit-Ear Scissor Funnel-Blades (`x: ±0.16 -> ±1.12, y: 4.78 -> 6.32`)!
    const mechaEarX = side * (0.16 + uEar * 0.96);
    const mechaEarY = 4.78 + uEar * 1.54;
    const mechaEarZ = 0.06 - uEar * 0.22 + scissorGapZ;

    return {
      name: `RabbitScissorEar_${i}`,
      isExteriorArmor: true,
      geoKind: scissorHalf > 0 ? 'energonBlade' : 'armorWingFin',
      matKey: scissorHalf > 0
        ? eIdx % 4 === 0
          ? 'opticCyan'
          : 'crimsonOptic'
        : eIdx % 3 === 0
          ? 'caliperRed'
          : 'ivoryWhiteClearcoat',
      baseScale: [0.34, 0.58 * (1 - uEar * 0.28) + 0.24, 0.42],
      truckPos: [altEarX, altEarY, altEarZ],
      truckRot: [-0.36, 0, side * -0.22],
      mechaPos: [mechaEarX, mechaEarY, mechaEarZ],
      mechaRot: [-0.14 + scissorHalf * 0.10, 0, side * -0.54],
      window: [0.36, 0.94],
      hingeArc: [side * 0.28, 0.26, -0.18],
      spinRole: side > 0 && eIdx === 104 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: uEar, pivot: [0, chestY + 0.20, 0.94] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

export function buildMammalSeven2480Blueprints(
  id: MammalSevenCharacterId
): FullForgePartBlueprint[] {
  switch (id) {
    case 'b_sabertooth':
      return buildSabertooth2480Blueprints();
    case 'b_tiger':
      return buildTiger2480Blueprints();
    case 'b_chimp':
      return buildChimpRefined();
    case 'b_wolfdog':
      return buildWolfdog2480Blueprints();
    case 'b_rhino':
      return buildRhinoRefined();
    case 'b_panda':
      return buildPandaRefined();
    case 'b_rabbit':
      return buildRabbitRefined();
  }
}
