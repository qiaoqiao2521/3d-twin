/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ForgeMaterialKey } from './forgeGeometriesAndMaterials';
import type { ForgeGeoKind, FullForgePartBlueprint } from './forgeAssembly514';
import type { BeastGaitFamily } from './beastLocomotion';
import { createCollector } from './forgeCharacters';

export type RemainingRefinedBeastId = 'b_centipede' | 'b_bat' | 'b_owl' | 'cyber_falcon';

// ============================================================================
// 1. BUMBLEBEE (`bumblebee` — Camaro Widebody Z28/SS Coupe <-> Hornet Scout Boxer)
// ============================================================================
export function buildRefinedBumblebee2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const beeHeadY = 4.68;

  // GROUP 1 (`windshield_matrix`, 360): `车头折胸·蜂核`
  // Sculpted Camaro split V-hood, dual carbon racing stripes, halo headlights & fastback greenhouse -> Angled split Camaro chest plates + recessed Hornet Spark Core
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    col.add({
      name: `WindshieldPane_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: false,
      geoKind: 'windshieldPane',
      matKey: 'smokedGlass',
      baseScale: [1.02, 0.78, 1.04],
      truckPos: [side * 0.44, 0.96, 0.48],
      truckRot: [-1.04, 0, 0],
      mechaPos: [side * 0.35, 3.90, 0.46],
      mechaRot: [-0.28, side * -0.26, side * 0.18],
      window: [0.22, 0.78],
      hingeArc: [side * 0.14, 0.16, 0.14],
      limbBinding: 'torso',
    });

    col.add({
      name: `BeeHaloHeadlight_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: false,
      geoKind: 'ocularIrisRing',
      matKey: 'headlightWarm',
      baseScale: [1.45, 1.45, 1.15],
      truckPos: [side * 0.80, 0.50, 2.38],
      truckRot: [0, side * 0.16, 0],
      mechaPos: [side * 0.60, 3.74, 0.58],
      mechaRot: [0.16, side * -0.28, 0],
      window: [0.24, 0.82],
      hingeArc: [side * 0.16, 0.14, 0.16],
      limbBinding: 'torso',
    });
  }

  col.add({
    name: 'HornetPulseSparkCore',
    group: 'windshield_matrix',
    isExteriorArmor: false,
    geoKind: 'matrixCoreCrystal',
    matKey: 'matrixCoreCyan',
    baseScale: [0.92, 0.92, 0.92],
    truckPos: [0, 0.48, 0.54],
    truckRot: [0, 0, 0],
    mechaPos: [0, 3.82, 0.36],
    mechaRot: [0, 0, 0],
    window: [0.32, 0.82],
    hingeArc: [0, 0.14, 0.10],
    spinRole: 'matrix_ring_outer',
    limbBinding: 'torso',
  });

  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..177
    const isHoodChest = idx < 96;
    if (isHoodChest) {
      const row = Math.floor(idx / 8); // 0..11 along nose -> cowl
      const cIdx = idx % 8; // 0..7 centerline -> fender crest
      const u = row / 11;
      const v = cIdx / 7;
      const isRacingStripe = cIdx >= 2 && cIdx <= 3 && row >= 2;
      const isSplitGrille = row <= 1 && cIdx <= 5;
      const geoKind: ForgeGeoKind = isSplitGrille
        ? 'corrugatedRadiatorCore'
        : cIdx % 2 === 0
          ? 'armorPlateWide'
          : 'armorPlateTapered';
      const matKey: ForgeMaterialKey =
        isSplitGrille || isRacingStripe
          ? 'carbonStealth'
          : row % 5 === 0
            ? 'hydraulicBrass'
            : 'bumblebeeYellow';
      return {
        name: `BeeCamaroHoodChest_${i}`,
        isExteriorArmor: !isSplitGrille,
        geoKind,
        matKey,
        baseScale: [0.46, 0.28, 0.48],
        truckPos: [
          side * (0.12 + v * 0.86),
          isSplitGrille ? 0.36 + u * 0.18 : 0.62 + u * 0.26 - v * 0.05,
          2.44 - u * 1.56 - v * 0.12,
        ],
        truckRot: [0.12 - u * 0.06, side * 0.05, side * -0.07],
        mechaPos: [
          side * (0.16 + v * 0.62),
          3.54 + (1 - u) * 0.66 - v * 0.10,
          0.42 + (1 - v) * 0.22 - Math.abs(u - 0.5) * 0.08,
        ],
        mechaRot: [-0.24 + u * 0.14, side * -0.32, side * 0.22],
        window: [0.18, 0.80],
        hingeArc: [side * 0.18, 0.16, 0.16],
        limbBinding: 'torso',
      };
    }

    // Fastback roofline, C-pillars & dorsal spine turbine core (remaining 82 per side)
    const rIdx = idx - 96; // 0..81
    const u = rIdx / 81;
    const isRoofPanel = rIdx < 44;
    return {
      name: `BeeFastbackSpineCore_${i}`,
      isExteriorArmor: isRoofPanel,
      geoKind: isRoofPanel
        ? rIdx % 4 === 0
          ? 'windshieldPane'
          : 'armorPlateWide'
        : rIdx % 3 === 0
          ? 'planetaryGear'
          : 'solidInnerHull',
      matKey: isRoofPanel
        ? rIdx % 4 === 0
          ? 'smokedGlass'
          : rIdx % 5 === 1
            ? 'carbonStealth'
            : 'bumblebeeYellow'
        : rIdx % 4 === 0
          ? 'hydraulicBrass'
          : 'darkGunmetal',
      baseScale: isRoofPanel ? [0.50, 0.26, 0.48] : [0.40, 0.38, 0.42],
      truckPos: [
        side * (0.18 + (rIdx % 4) * 0.20),
        isRoofPanel ? 1.06 - Math.pow(u - 0.35, 2) * 0.38 : 0.48 + (rIdx % 3) * 0.09,
        0.42 - u * 2.18,
      ],
      truckRot: [isRoofPanel ? 0.18 * (u - 0.3) : 0, 0, 0],
      mechaPos: [
        side * (0.18 + (rIdx % 4) * 0.14),
        3.38 + u * 0.92,
        -0.36 + (rIdx % 3) * 0.12,
      ],
      mechaRot: [0.10, side * 0.22, 0],
      window: [0.20, 0.80],
      hingeArc: [side * 0.14, 0.14, -0.14],
      spinRole: !isRoofPanel && rIdx % 10 === 0 ? 'gear' : undefined,
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `车门斜展·蜂翼`
  // Frameless widebody Camaro doors + gill intakes (`BeeDoorWing_*`) -> 45° Hornet Door-Wings + Sealed 360° Wasp-Waist Girdle
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    if (idx < 105) {
      const f = idx / 104;
      const row = idx % 5;
      const sTag = side < 0 ? 'L' : 'R';
      const isWindow = row === 4;
      const isGillVent = f > 0.68 && row >= 1 && row <= 2;
      return {
        name: `BeeDoorWing_${sTag}_${idx}`,
        isExteriorArmor: true,
        geoKind: isWindow ? 'windshieldPane' : isGillVent ? 'chromeLouverBar' : idx % 2 === 0 ? 'armorWingFin' : 'armorPlateWide',
        matKey: isWindow ? 'smokedGlass' : isGillVent ? 'carbonStealth' : row === 0 ? 'hydraulicBrass' : 'bumblebeeYellow',
        baseScale: [0.54, 0.44, 0.46],
        truckPos: [
          side * (1.04 + (row === 2 ? 0.04 : 0)),
          0.44 + row * 0.13,
          0.84 - f * 1.54,
        ],
        truckRot: [0, side * Math.PI * 0.5, 0],
        mechaPos: [
          side * (0.40 + f * 1.34),
          3.98 + f * 1.32 + (row - 2) * 0.08,
          -0.44 - f * 0.30,
        ],
        mechaRot: [0.22, side * -0.32, side * -0.785],
        window: [0.16, 0.88],
        hingeArc: [side * 0.30, 0.22, -0.18],
        limbBinding: 'torso',
      };
    }

    // Sealed 360° Hornet Wasp-Waist Hydraulic Piston & Splitter Belt (`y = 2.52..3.46`)
    const abIdx = idx - 105; // 0..104
    const isSplitter = abIdx < 36;
    const ang = (abIdx % 12) * ((Math.PI * 2) / 12);
    const tierU = abIdx / 104;
    return {
      name: isSplitter ? `BeeAeroFrontSplitter_${i}` : `BeeSealedWaspWaist_${i}`,
      isExteriorArmor: isSplitter || abIdx % 3 === 0,
      geoKind: isSplitter
        ? 'bumperBeam'
        : abIdx % 3 === 0
          ? 'planetaryGear'
          : abIdx % 2 === 0
            ? 'hydraulicOuterBarrel'
            : 'armorPlateTapered',
      matKey: isSplitter
        ? abIdx % 3 === 0
          ? 'bumblebeeYellow'
          : 'carbonStealth'
        : abIdx % 4 === 0
          ? 'hydraulicBrass'
          : abIdx % 3 === 0
            ? 'bumblebeeYellow'
            : 'darkGunmetal',
      baseScale: isSplitter ? [0.50, 0.26, 0.42] : [0.38, 0.36, 0.38],
      truckPos: isSplitter
        ? [side * ((abIdx % 9) * 0.12), 0.24 + (abIdx % 2) * 0.06, 2.42 + (abIdx % 2) * 0.08]
        : [side * (0.18 + (abIdx % 4) * 0.16), 0.38 + (abIdx % 3) * 0.08, -1.08 + tierU * 1.95],
      truckRot: [0, 0, 0],
      mechaPos: [
        side * (0.14 + Math.abs(Math.cos(ang)) * 0.42),
        2.54 + tierU * 0.92,
        Math.sin(ang) * 0.36,
      ],
      mechaRot: [0.08, side * 0.18, 0],
      window: [0.24, 0.78],
      hingeArc: [side * 0.12, 0.14, 0.12],
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `前轮贴肩·拳套`
  // Wide Front GT Sport Wheels (`spinRole: 'wheel'`) + Sculpted Boxer Pauldrons, Biceps & Orthodox High-Guard Gloves
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sBind = side < 0 ? 'arm_l' : 'arm_r';
    const fBind = side < 0 ? 'forearm_l' : 'forearm_r';
    const idx = Math.floor(i / 2); // 0..239

    if (idx < 64) {
      const ang = (idx / 16) * Math.PI * 2;
      return {
        name: `BeeFrontShoulderWheel_${side < 0 ? 'L' : 'R'}_${idx}`,
        isExteriorArmor: false,
        geoKind:
          idx < 10
            ? 'tireTreadRing'
            : idx < 20
              ? 'wheelRimHub'
              : idx < 30
                ? 'ventilatedBrakeRotor'
                : idx < 40
                  ? 'brakeCaliper'
                  : 'wheelSpoke',
        matKey:
          idx < 10
            ? 'tireRubber'
            : idx < 20
              ? 'carbonStealth'
              : idx < 30
                ? 'silverClearcoat'
                : idx < 40
                  ? 'caliperRed'
                  : 'hydraulicBrass',
        baseScale: idx < 10 ? [0.88, 0.88, 0.96] : [0.72, 0.72, 0.72],
        truckPos: [side * 1.02 + ((idx % 3) - 1) * 0.025, 0.42, 1.54],
        truckRot: [idx >= 40 ? ang : 0, 0, 0],
        mechaPos: [side * 0.98 + ((idx % 3) - 1) * 0.02, 4.08, -0.16],
        mechaRot: [idx >= 40 ? ang : 0, side * 0.42, 0],
        window: [0.22, 0.76],
        hingeArc: [side * 0.22, 0.16, 0],
        spinRole: idx < 30 || idx >= 40 ? 'wheel' : undefined,
        steerRole: 'front_steer',
        limbBinding: sBind,
      };
    }

    const armIdx = idx - 64; // 0..175
    const isExhaust = armIdx < 16;
    const isPauldronOrUpper = armIdx < 76;
    const isBoxingGlove = armIdx >= 122;

    const gloveCenter: [number, number, number] =
      side < 0 ? [-0.38, 4.24, 0.88] : [0.34, 4.18, 0.66];
    const elbowPos: [number, number, number] =
      side < 0 ? [-0.82, 3.46, 0.44] : [0.78, 3.42, 0.34];
    const shoulderPos: [number, number, number] = [side * 0.88, 4.04, 0.02];

    let mx = 0;
    let my = 0;
    let mz = 0;
    if (isPauldronOrUpper) {
      const u = armIdx / 75;
      const ringAng = (armIdx % 8) * (Math.PI * 0.25);
      mx = shoulderPos[0] + (elbowPos[0] - shoulderPos[0]) * u + Math.cos(ringAng) * 0.12;
      my = shoulderPos[1] + (elbowPos[1] - shoulderPos[1]) * u + (u < 0.35 ? 0.14 : 0);
      mz = shoulderPos[2] + (elbowPos[2] - shoulderPos[2]) * u + Math.sin(ringAng) * 0.12;
    } else if (!isBoxingGlove) {
      const u = (armIdx - 76) / 45;
      const ringAng = (armIdx % 8) * (Math.PI * 0.25);
      mx = elbowPos[0] + (gloveCenter[0] - elbowPos[0]) * u + Math.cos(ringAng) * 0.10;
      my = elbowPos[1] + (gloveCenter[1] - elbowPos[1]) * u + Math.sin(ringAng) * 0.08;
      mz = elbowPos[2] + (gloveCenter[2] - elbowPos[2]) * u;
    } else {
      const gIdx = armIdx - 122; // 0..53
      const theta = (gIdx / 12) * Math.PI * 2;
      const rGlove = 0.15 + (gIdx % 3) * 0.045;
      mx = gloveCenter[0] + Math.cos(theta) * rGlove;
      my = gloveCenter[1] + Math.sin(theta) * rGlove;
      mz = gloveCenter[2] + ((gIdx % 4) - 1.5) * 0.065;
    }

    return {
      name: isExhaust
        ? `BeeQuadNitroExhaust_${i}`
        : isBoxingGlove
          ? `BeeBoxerGuardGlove_${side < 0 ? 'L' : 'R'}_${armIdx}`
          : `BeeBoxerArmGuard_${i}`,
      isExteriorArmor: isBoxingGlove || armIdx % 2 === 0,
      geoKind: isExhaust
        ? 'smokestackMuzzleTip'
        : isBoxingGlove
          ? armIdx % 3 === 0
            ? 'armorPlatePauldron'
            : 'clawToeSegment'
          : armIdx < 36
            ? 'armorPlatePauldron'
            : armIdx % 2 === 0
              ? 'armorPlateFender'
              : 'hydraulicOuterBarrel',
      matKey: isExhaust
        ? 'heatBluedTitanium'
        : isBoxingGlove
          ? armIdx % 4 === 0
            ? 'carbonStealth'
            : 'bumblebeeYellow'
          : armIdx % 3 === 0
            ? 'bumblebeeYellow'
            : armIdx % 5 === 0
              ? 'hydraulicBrass'
              : 'darkGunmetal',
      baseScale: isBoxingGlove ? [0.52, 0.50, 0.54] : [0.48, 0.46, 0.50],
      truckPos: isExhaust
        ? [side * (0.46 + (armIdx % 2) * 0.18), 0.28, -2.40]
        : [
            side * (0.94 + (armIdx % 2) * 0.10),
            0.48 + (armIdx % 4) * 0.09,
            1.02 + ((armIdx % 10) - 4.5) * 0.22,
          ],
      truckRot: [isExhaust ? Math.PI * 0.5 : 0, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isPauldronOrUpper ? [0.40, 0, side * 0.18] : [-1.16, side * -0.36, side * 0.24],
      window: [0.28, 0.86],
      hingeArc: [side * 0.22, 0.18, 0.16],
      limbBinding: isPauldronOrUpper ? sBind : fBind,
    };
  });

  // GROUP 4 (`six_wheels`, 360): `尾翼裂刃·护胫`
  // Active GT Rear Wing (`BeeActiveSpoiler_*`) + Taillights + Right-Forearm Retractable Hornet Stinger Blade (`sword_blade`)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const isWristStingerBlade = idx < 24 && side > 0; // 24-segment articulated Hornet Stinger Blade on right forearm!
    const isSpoilerWing = idx >= 24 && idx < 116;
    const shinBaseZ = side < 0 ? 0.30 : -0.08;

    if (isWristStingerBlade) {
      const bu = idx / 23;
      return {
        name: idx === 0 ? 'BeePlasmaStingerBlade_R_Core' : `BeeWristStingerBlade_${idx}`,
        isExteriorArmor: false,
        geoKind: 'energonBlade',
        matKey: idx >= 20 ? 'energonOrange' : idx % 2 === 0 ? 'bumblebeeYellow' : 'mirrorChrome',
        baseScale: [0.34, 0.42 + (1 - bu) * 0.22, 0.36],
        truckPos: [0.56, 0.72, 1.10 - bu * 2.10], // stowed inside right sill, not below four rolling tyres
        truckRot: [0, 0, 0],
        mechaPos: [0.38, 4.18 - bu * 0.08, 0.82 + bu * 1.18],
        mechaRot: [Math.PI * 0.48, 0, 0],
        window: [0.30, 0.90],
        hingeArc: [0.22, 0.18, 0.18],
        spinRole: 'sword_blade',
        limbBinding: 'forearm_r',
      };
    }

    const u = (idx % 92) / 91;
    const isTaillight = !isSpoilerWing && idx >= 156;
    return {
      name: isSpoilerWing ? `BeeActiveSpoiler_${side < 0 ? 'L' : 'R'}_${idx}` : `BeeDiffuserShinArmor_${i}`,
      isExteriorArmor: true,
      geoKind: isTaillight
        ? 'opticVisorStrip'
        : isSpoilerWing
          ? idx % 3 === 0
            ? 'armorWingFin'
            : 'eyebrowSpoiler'
          : 'armorPlateShin',
      matKey: isTaillight
        ? 'caliperRed'
        : idx % 4 === 0
          ? 'bumblebeeYellow'
          : idx % 5 === 0
            ? 'hydraulicBrass'
            : 'carbonStealth',
      baseScale: [0.54, 0.34, 0.52],
      truckPos: isSpoilerWing
        ? [side * (0.10 + u * 0.92), 0.92 + (idx % 2) * 0.08, -2.26 - (idx % 3) * 0.05]
        : isTaillight
          ? [side * (0.56 + (idx % 3) * 0.14), 0.68, -2.38]
          : [side * (0.20 + (idx % 6) * 0.14), 0.30 + (idx % 3) * 0.08, -2.30],
      truckRot: [isSpoilerWing ? -0.12 : 0.14, 0, 0],
      mechaPos: [
        side * (0.58 + ((idx % 3) - 1) * 0.09),
        0.54 + (idx / 179) * 1.02,
        shinBaseZ + 0.18 + ((idx % 2) - 0.5) * 0.10,
      ],
      mechaRot: [-0.22, side * -0.18, side * 0.14],
      window: [0.22, 0.82],
      hingeArc: [side * 0.20, 0.16, -0.14],
      limbBinding: side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `后轮收踝·滑轮`
  // Rear Wide GT Sport Wheels (`spinRole: 'wheel'`) -> Ankle Roller-Spurs + Sculpted Boxer Thighs, Knee Shields & Split-Toe Boots
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const footZ = side < 0 ? 0.32 : -0.16;
    const kneeZ = side < 0 ? 0.46 : 0.08;

    if (idx < 64) {
      const ang = (idx / 16) * Math.PI * 2;
      return {
        name: `BeeRearAnkleRollerWheel_${side < 0 ? 'L' : 'R'}_${idx}`,
        isExteriorArmor: false,
        geoKind:
          idx < 10
            ? 'tireTreadRing'
            : idx < 20
              ? 'wheelRimHub'
              : idx < 30
                ? 'ventilatedBrakeRotor'
                : idx < 40
                  ? 'brakeCaliper'
                  : 'wheelSpoke',
        matKey:
          idx < 10
            ? 'tireRubber'
            : idx < 20
              ? 'carbonStealth'
              : idx < 30
                ? 'silverClearcoat'
                : idx < 40
                  ? 'caliperRed'
                  : 'hydraulicBrass',
        baseScale: idx < 10 ? [0.90, 0.90, 0.98] : [0.74, 0.74, 0.74],
        truckPos: [side * 1.04 + ((idx % 3) - 1) * 0.025, 0.44, -1.52],
        truckRot: [idx >= 40 ? ang : 0, 0, 0],
        mechaPos: [side * 0.70, 0.44, footZ - 0.16],
        mechaRot: [idx >= 40 ? ang : 0, 0, 0],
        window: [0.20, 0.76],
        hingeArc: [side * 0.20, 0.14, -0.10],
        spinRole: idx < 30 || idx >= 40 ? 'wheel' : undefined,
        limbBinding: side < 0 ? 'shin_l' : 'shin_r',
      };
    }

    const legIdx = idx - 64; // 0..225
    const isShin = legIdx >= 96;
    const isFoot = legIdx >= 184;
    const bind = isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r';

    const ringAng = (legIdx % 8) * (Math.PI * 0.25);
    let lx = 0;
    let ly = 0;
    let lz = 0;
    if (isFoot) {
      const fIdx = legIdx - 184;
      const toeSide = fIdx % 2 === 0 ? -1 : 1;
      lx = side * 0.58 + toeSide * 0.09;
      ly = 0.18 + (fIdx % 3) * 0.06;
      lz = footZ + ((fIdx % 4) - 1.2) * 0.12;
    } else if (isShin) {
      const u = (legIdx - 96) / 87;
      lx = side * 0.56 + Math.cos(ringAng) * 0.13;
      ly = 0.38 + u * 1.12;
      lz = footZ + (kneeZ - footZ) * u + Math.sin(ringAng) * 0.13;
    } else {
      const u = legIdx / 95;
      lx = side * (0.56 - u * 0.08) + Math.cos(ringAng) * 0.15;
      ly = 1.50 + u * 1.02;
      lz = kneeZ * (1 - u) + Math.sin(ringAng) * 0.15;
    }

    return {
      name: isFoot
        ? `BeeBoxerFootworkBoot_${i}`
        : isShin
          ? `BeeSpringShinFrame_${i}`
          : `BeeSculptedThigh_${i}`,
      isExteriorArmor: legIdx % 2 === 0,
      geoKind: isFoot
        ? 'armorPlateBoot'
        : isShin
          ? legIdx % 5 === 0
            ? 'pointedKneeSpire'
            : 'armorPlateShin'
          : legIdx % 3 === 0
            ? 'armorPlateFender'
            : 'solidInnerHull',
      matKey:
        legIdx % 3 === 0
          ? 'bumblebeeYellow'
          : legIdx % 4 === 0
            ? 'hydraulicBrass'
            : legIdx % 2 === 0
              ? 'carbonStealth'
              : 'darkGunmetal',
      baseScale: isFoot ? [0.64, 0.42, 0.72] : [0.46, 0.48, 0.48],
      truckPos: [
        side * (0.44 + (legIdx % 4) * 0.15),
        0.34 + (legIdx % 4) * 0.10,
        -2.06 + (legIdx % 12) * 0.16,
      ],
      truckRot: [0, 0, 0],
      mechaPos: [lx, ly, lz],
      mechaRot: [isFoot ? 0 : isShin ? 0.24 : -0.32, side * -0.10, 0],
      window: [0.16, 0.78],
      hingeArc: [side * 0.16, 0.14, -0.14],
      limbBinding: bind,
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `蜂瞳面罩·手炮`
  // Knightverse Round Hornet Helmet + Anti-Whiteout Hexagonal `BeeHoneycombVisor_*` + Twin Antennae + Stinger Plasma Hand-Cannon
  col.add({
    name: 'BeeRoundHelmetDome',
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'helmetDome',
    matKey: 'bumblebeeYellow',
    baseScale: [1.04, 1.0, 1.04],
    truckPos: [0, 0.52, 0.18],
    truckRot: [0, 0, 0],
    mechaPos: [0, beeHeadY, 0.18],
    mechaRot: [0.06, 0, 0],
    window: [0.84, 0.98],
    hingeArc: [0, 0.20, 0.08],
    limbBinding: 'head',
  });

  for (let v = 0; v < 56; v++) {
    const side = v % 2 === 0 ? -1 : 1;
    const row = Math.floor(v / 8);
    const colIdx = Math.floor((v % 8) / 2);
    const isOcularIris = row === 3 && colIdx === 1; // Pinpoint cyan Hornet eyes (anti-whiteout!)
    col.add({
      name: `BeeHoneycombVisor_${v}`,
      group: 'commander_head_weapons',
      isExteriorArmor: !isOcularIris,
      geoKind: isOcularIris ? 'ocularIrisRing' : v % 2 === 0 ? 'battlemaskPlate' : 'armorPlateTapered',
      matKey: isOcularIris ? 'opticCyan' : v % 2 === 0 ? 'bumblebeeYellow' : 'carbonStealth',
      baseScale: [0.40, 0.34, 0.36],
      truckPos: [side * (0.06 + colIdx * 0.06), 0.54 + row * 0.03, 0.24],
      truckRot: [0, 0, 0],
      mechaPos: [
        side * (0.04 + colIdx * 0.055),
        beeHeadY - 0.14 + row * 0.048,
        0.38 - colIdx * 0.02,
      ],
      mechaRot: [0.04, side * -0.14, 0],
      window: [0.86, 1.0],
      hingeArc: [0, 0.22, 0.10],
      limbBinding: 'head',
    });
  }

  for (const side of [-1, 1] as const) {
    for (let a = 0; a < 10; a++) {
      const u = a / 9;
      col.add({
        name: `BeeHornetAntenna_${side < 0 ? 'L' : 'R'}_${a}`,
        group: 'commander_head_weapons',
        isExteriorArmor: true,
        geoKind: a >= 7 ? 'pointedKneeSpire' : 'cybertronianEarFin',
        matKey: a === 9 ? 'opticCyan' : a % 3 === 0 ? 'hydraulicBrass' : 'bumblebeeYellow',
        baseScale: [0.50, 0.62, 0.50],
        truckPos: [side * (0.16 + u * 0.12), 0.58, 0.15 - u * 0.18],
        truckRot: [-0.35, 0, 0],
        mechaPos: [side * (0.16 + u * 0.18), beeHeadY + 0.18 + u * 0.34, 0.16 - u * 0.18],
        mechaRot: [-0.28, side * 0.22, side * -0.26],
        window: [0.85, 0.99],
        hingeArc: [side * 0.12, 0.18, 0.08],
        limbBinding: 'head',
      });
    }
  }

  col.add({
    name: 'BeeWristStingerHandCannon',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'ionCannonBarrel',
    matKey: 'brushedTitanium',
    baseScale: [0.88, 0.88, 0.96],
    truckPos: [-0.34, 0.44, -0.25],
    truckRot: [0, 0, 0],
    mechaPos: [-0.42, 4.24, 1.02],
    mechaRot: [0.12, -0.05, 0],
    window: [0.74, 0.96],
    hingeArc: [-0.18, 0.16, 0.20],
    spinRole: 'cannon_barrel',
    limbBinding: 'forearm_l',
  });

  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const isNeck = i < 64;
    const radAng = (i / 10) * Math.PI * 2;
    return {
      name: isNeck ? `BeeHelmetCollar_${i}` : i === 64 ? 'BeePlasmaStingerBlade_L_Core' : `BeeStingerBlasterSub_${i}`,
      isExteriorArmor: i % 3 === 0,
      geoKind: isNeck
        ? i % 2 === 0
          ? 'planetaryGear'
          : 'hydraulicOuterBarrel'
        : i % 4 === 0
          ? 'matrixTurbineRing'
          : 'smokestackMuzzleTip',
      matKey:
        !isNeck && i >= 196
          ? 'opticCyan'
          : i % 3 === 0
            ? 'bumblebeeYellow'
            : i % 4 === 0
              ? 'hydraulicBrass'
              : 'darkGunmetal',
      baseScale: [0.38, 0.38, 0.42],
      truckPos: [-0.28 + Math.cos(radAng) * 0.18, 0.46 + (i % 4) * 0.04, -0.35 + (i % 10) * 0.08],
      truckRot: [0, 0, radAng],
      mechaPos: isNeck
        ? [side * (0.10 + (i % 3) * 0.05), beeHeadY - 0.18 + (i % 4) * 0.06, 0.12 + Math.sin(radAng) * 0.12]
        : [-0.42 + Math.cos(radAng) * 0.12, 4.24 + Math.sin(radAng) * 0.12, 0.78 + ((i % 8) / 7) * 0.38],
      mechaRot: [0.12, 0, radAng],
      window: [0.76, 0.96],
      hingeArc: [-0.14, 0.14, 0.14],
      spinRole: !isNeck && i % 10 === 0 ? 'cannon_barrel' : undefined,
      limbBinding: isNeck ? 'head' : 'forearm_l',
    };
  });

  return col.finalize();
}

// ============================================================================
// 2. GIANT CENTIPEDE (`b_centipede` — Armored Scolopendra <-> 6-Arm Asura Shura)
// ============================================================================
function buildRefinedCentipede2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'myriapod_wave';

  // GROUP 1 (`windshield_matrix`, 360): 240 `CentiSSpine_*` (`|mechaPos[0]| <= 0.28` <= 0.32!) + 120 Sealed Sternum Core
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    if (i < 240) {
      const seg = Math.floor(i / 12); // 20 tergite segments along body!
      const sub = i % 12;
      const u = seg / 19;
      const col01 = Math.floor(sub / 2) / 5;
      const sWaveX = Math.sin(u * Math.PI * 2.2) * 0.42;

      return {
        name: `CentiSSpine_${seg}_${sub}`,
        isExteriorArmor: true,
        geoKind: sub < 6 ? 'armorPlateWide' : 'armorPlateTapered',
        matKey:
          seg % 3 === 0
            ? 'crimsonClearcoat'
            : sub % 4 === 0
              ? 'hydraulicBrass'
              : 'carbonStealth',
        baseScale: [0.34, 0.26, 0.38],
        truckPos: [
          sWaveX + side * col01 * 0.46 * (1 - u * 0.20),
          0.68 + Math.sin(u * Math.PI) * 0.16 + (1 - col01) * 0.12,
          3.15 - u * 6.35,
        ],
        truckRot: [0.05, Math.cos(u * Math.PI * 2.2) * 0.26, -side * col01 * 0.20],
        // STRICT INVARIANT: |mechaPos[0]| <= 0.26 <= 0.32!
        mechaPos: [
          side * col01 * 0.26,
          2.52 + (1 - u) * 2.38,
          (sub < 6 ? 0.34 : -0.32) + Math.sin(u * Math.PI * 2.0) * 0.08,
        ],
        mechaRot: [sub < 6 ? -0.14 : 0.22, side * 0.16, 0],
        window: [0.18, 0.82],
        hingeArc: [side * 0.14, 0.18, 0.12],
        beastAnim: { gait, role: 'spine_seg', side, limbIndex: seg % 12, limbsPerSide: 12, segU: u, pivot: [sWaveX, 0.68, 3.15 - u * 6.35] },
        limbBinding: 'torso',
      };
    }

    const rIdx = i - 240; // 0..119
    const u = rIdx / 119;
    const sWaveX = Math.sin(u * Math.PI * 2.2) * 0.42;
    return {
      name: `CentiVentralRibCore_${rIdx}`,
      isExteriorArmor: false,
      geoKind: rIdx === 0 ? 'matrixCoreCrystal' : rIdx % 2 === 0 ? 'hydraulicOuterBarrel' : 'planetaryGear',
      matKey: rIdx < 4 ? 'energonOrange' : rIdx % 4 === 0 ? 'hydraulicBrass' : 'darkGunmetal',
      baseScale: [0.32, 0.30, 0.34],
      truckPos: [sWaveX + side * 0.28, 0.46, 3.05 - u * 6.10],
      truckRot: [0, 0, 0],
      mechaPos: [side * (0.32 + (rIdx % 3) * 0.10), 2.66 + u * 2.04, rIdx % 2 === 0 ? 0.22 : -0.20],
      mechaRot: [0, side * 0.24, 0],
      window: [0.16, 0.78],
      hingeArc: [side * 0.12, 0.14, 0.10],
      spinRole: rIdx === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'spine_seg', side, limbIndex: Math.floor(u * 11), limbsPerSide: 12, segU: u, pivot: [sWaveX, 0.46, 3.05 - u * 6.10] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): Ventral Sternite Plates & Spiracles -> Sealed Asura Wasp-Corset & Hip Tassets
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209;
    const sWaveX = Math.sin(u * Math.PI * 2.2) * 0.42;
    const ang = (idx % 14) * ((Math.PI * 2) / 14);
    return {
      name: `CentiSterniteCorset_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx % 3 === 0 ? 'armorPlatePauldron' : idx % 2 === 0 ? 'armorPlateTapered' : 'solidInnerHull',
      matKey: idx % 4 === 0 ? 'crimsonClearcoat' : idx % 5 === 0 ? 'hydraulicBrass' : 'carbonStealth',
      baseScale: [0.36, 0.28, 0.38],
      truckPos: [sWaveX + side * (0.34 + (idx % 3) * 0.08), 0.54, 2.95 - u * 5.95],
      truckRot: [0, 0, -side * 0.22],
      mechaPos: [
        side * (0.28 + Math.abs(Math.cos(ang)) * 0.44),
        2.36 + u * 1.16,
        Math.sin(ang) * 0.36,
      ],
      mechaRot: [0.12, side * 0.28, -side * 0.16],
      window: [0.20, 0.84],
      hingeArc: [side * 0.18, 0.16, 0.12],
      beastAnim: { gait, role: 'spine_seg', side, limbIndex: Math.floor(u * 11), limbsPerSide: 12, segU: u, pivot: [sWaveX, 0.54, 2.95 - u * 5.95] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 420 `CentiAsuraArm_*` (`_T0_`, `_T1_`, `_T2_`) + 60 Dorsal Scapular Sockets
  // Beast: 12 Pairs of 3-Segment Biological Myriapod Walking Legs (Coxa -> Femur -> Tarsal Claw, zero wheels!)
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    if (i < 420) {
      const sideLocal = Math.floor(i / 2); // 0..209
      const tier = Math.floor(sideLocal / 70); // 0, 1, 2
      const inTier = sideLocal % 70; // 0..69
      const legInTier = inTier % 4; // 4 legs per tier = 12 pairs of biological myriapod legs!
      const pairIdx = tier * 4 + legInTier; // 0..11
      const uBody = pairIdx / 11;
      const segU = Math.floor(inTier / 4) / 17; // 0 (coxa socket) -> 1 (tarsal claw tip)

      const sWaveX = Math.sin(uBody * Math.PI * 2.2) * 0.42;
      const zSocket = 2.76 - uBody * 5.52;
      const coxaX = sWaveX + side * 0.44;
      // 3-segment biological arch: coxa rises slightly, femur extends out, tarsus curves sharply down to ground (`y = 0.18`)
      const rSpan = 0.12 + segU * 0.82;
      const legY = segU < 0.42 ? 0.56 + segU * 0.24 : Math.max(0.18, 0.66 - (segU - 0.42) * 0.84);

      const tierAngle = tier === 0 ? 0.60 : tier === 1 ? 0.14 : -0.32;
      const armLen = 0.52 + segU * 1.56;
      const mx = side * (0.56 + Math.cos(tierAngle) * armLen);
      const my = 4.18 + (1 - tier) * 0.34 + Math.sin(tierAngle) * armLen;
      const mz = -0.36 + segU * 0.54 - tier * 0.10;

      const armBind = side < 0 ? (segU > 0.5 ? 'forearm_l' : 'arm_l') : segU > 0.5 ? 'forearm_r' : 'arm_r';
      return {
        name: `CentiAsuraArm_${sTag}_T${tier}_${inTier}`,
        isExteriorArmor: segU > 0.35,
        geoKind: segU > 0.76 ? 'pointedKneeSpire' : inTier % 2 === 0 ? 'armorPlateShin' : 'hydraulicOuterBarrel',
        matKey: segU > 0.76 ? 'hydraulicBrass' : inTier % 3 === 0 ? 'crimsonClearcoat' : 'darkGunmetal',
        baseScale: [0.28, 0.32, 0.36],
        truckPos: [coxaX + side * rSpan, legY, zSocket - segU * 0.14],
        truckRot: [0, side * 0.18, -side * (segU > 0.5 ? 0.88 : 0.26)],
        mechaPos: [mx, my, mz],
        mechaRot: [-0.28 * segU, side * 0.32, -side * tierAngle],
        window: [0.24, 0.88],
        hingeArc: [side * 0.26, 0.22, -0.16],
        beastAnim: { gait, role: 'leg', side, limbIndex: pairIdx, limbsPerSide: 12, segU, pivot: [coxaX, 0.56, zSocket] },
        limbBinding: armBind,
      };
    }

    const sIdx = i - 420; // 0..59
    const u = sIdx / 59;
    return {
      name: `CentiAsuraScapulaSocket_${sIdx}`,
      isExteriorArmor: false,
      geoKind: sIdx % 2 === 0 ? 'planetaryGear' : 'solidInnerHull',
      matKey: sIdx % 3 === 0 ? 'hydraulicBrass' : 'darkGunmetal',
      baseScale: [0.34, 0.32, 0.34],
      truckPos: [side * 0.42, 0.62, 2.65 - u * 5.20],
      truckRot: [0, 0, 0],
      mechaPos: [side * 0.54, 3.82 + (sIdx % 3) * 0.34, -0.38],
      mechaRot: [0, side * 0.30, 0],
      window: [0.22, 0.80],
      hingeArc: [side * 0.16, 0.16, -0.12],
      beastAnim: { gait, role: 'spine_seg', side, limbIndex: Math.floor(u * 11), limbsPerSide: 12, segU: u, pivot: [0, 0.62, 2.65 - u * 5.20] },
      limbBinding: 'torso',
    };
  });

  // GROUP 4 (`six_wheels`, 360): Posterior Tergites & Terminal Pincer Cerci -> Reverse-Jointed Chitin Mecha Legs (zero wheels!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const isFoot = idx >= 148;
    const isUpper = idx < 78;
    const ringAng = (idx % 8) * (Math.PI * 0.25);

    const mx = side * 0.74 + (isFoot ? ((idx % 3) - 1) * 0.10 : Math.cos(ringAng) * 0.22);
    const my = isFoot ? 0.18 + (idx % 2) * 0.06 : 2.50 - u * 2.22;
    const mz = isFoot ? 0.24 + ((idx % 3) * 0.12) : Math.sin(u * Math.PI * 1.4) * 0.22 + Math.sin(ringAng) * 0.20;

    return {
      name: `CentiDigitigradeLeg_${sTag}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isFoot ? 'armorPlateBoot' : idx % 3 === 0 ? 'armorPlateShin' : 'hydraulicOuterBarrel',
      matKey: idx % 3 === 0 ? 'crimsonClearcoat' : idx % 4 === 0 ? 'hydraulicBrass' : 'carbonStealth',
      baseScale: isFoot ? [0.54, 0.36, 0.62] : [0.40, 0.44, 0.42],
      truckPos: [
        side * (0.22 + u * 0.48 - (u > 0.75 ? (u - 0.75) * 0.85 : 0)),
        0.52 + Math.sin(u * Math.PI) * 0.18,
        -2.92 - u * 1.48,
      ],
      truckRot: [0.10, -side * 0.28, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [isFoot ? 0.08 : isUpper ? 0.22 : -0.24, 0, 0],
      window: [0.20, 0.82],
      hingeArc: [side * 0.18, 0.16, -0.14],
      beastAnim: { gait, role: 'tail', side, limbIndex: 11, limbsPerSide: 12, segU: u, pivot: [0, 0.56, -2.92] },
      limbBinding: isUpper ? (side < 0 ? 'leg_l' : 'leg_r') : side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `CentiElectroWhip_*` (Dual 9-Section Electro-Spine Whips, `mechaPos[1] >= 0.42` >= 0.14!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..289 per whip!
    const u = idx / 289;
    const sec = Math.floor(u * 9);
    const isSparkNode = idx % 18 === 0; // Anti-whiteout pinpoint cyan spark nodes!

    return {
      name: `CentiElectroWhip_${sTag}_S${sec}_${idx}`,
      isExteriorArmor: false,
      geoKind: idx % 3 === 0 ? 'pointedKneeSpire' : 'planetaryGear',
      matKey: isSparkNode
        ? 'opticCyan'
        : sec % 2 === 0
          ? 'crimsonClearcoat'
          : idx % 4 === 0
            ? 'hydraulicBrass'
            : 'darkGunmetal',
      baseScale: [0.28, 0.30, 0.36],
      // Beast: Sweeping segmented anterior sensory antennae (`z = 3.45 .. 5.15`)
      truckPos: [
        side * (0.26 + u * 0.88 + Math.sin(u * Math.PI * 1.4) * 0.18),
        0.74 + u * 0.36,
        3.45 + u * 1.68,
      ],
      truckRot: [-0.18, side * 0.34, 0],
      // Mecha: Coiling 3D S-arc barbed electro-whips (`y >= 0.54` >= 0.14 strictly!)
      mechaPos: [
        side * (1.14 + Math.sin(u * Math.PI * 1.35) * 0.92),
        3.12 - u * 2.38 + Math.sin(u * Math.PI * 2.0) * 0.24,
        0.68 + u * 1.95,
      ],
      mechaRot: [0.42 - u * 0.65, side * 0.32, -side * 0.24],
      window: [0.30, 0.92],
      hingeArc: [side * 0.24, 0.20, 0.18],
      spinRole: idx === 0 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'pincer', side, limbIndex: 0, segU: u, pivot: [side * 0.26, 0.74, 3.45] },
      limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): Flat Cephalic Shield, Forcipules & Ocelli -> Asura Oni-Myriapod War Helm
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const u = idx / 139;
    const isForcipuleJaw = idx < 36;
    const isHorn = idx >= 96;
    const isEye = idx >= 84 && idx < 90;

    return {
      name: `CentiAsuraHelm_${i}`,
      isExteriorArmor: !isEye,
      geoKind: isHorn
        ? 'cybertronianEarFin'
        : isForcipuleJaw
          ? 'pointedKneeSpire'
          : isEye
            ? 'opticVisorStrip'
            : 'helmetDome',
      matKey: isEye
        ? 'energonOrange'
        : isHorn || isForcipuleJaw
          ? 'hydraulicBrass'
          : idx % 2 === 0
            ? 'crimsonClearcoat'
            : 'carbonStealth',
      baseScale: [0.32, 0.34, 0.36],
      truckPos: isForcipuleJaw
        ? [side * (0.48 + Math.sin((idx / 35) * Math.PI) * 0.34), 0.56, 3.25 + (idx / 35) * 0.86]
        : [side * (0.14 + (idx % 6) * 0.06), 0.76 + (isHorn ? 0.16 : 0), 3.22 + (1 - u) * 0.36],
      truckRot: [0, side * (isForcipuleJaw ? -0.38 : 0.16), 0],
      mechaPos: [
        side * (isHorn ? 0.22 + (u - 0.68) * 0.92 : 0.12 + Math.sin(u * Math.PI) * 0.24),
        isHorn ? 5.26 + (u - 0.68) * 1.28 : 4.86 + u * 0.52,
        isEye ? 0.38 : 0.10 + Math.cos(u * Math.PI) * 0.24,
      ],
      mechaRot: [isHorn ? -0.34 : 0, side * 0.24, -side * (isHorn ? 0.38 : 0.08)],
      window: [0.55, 0.98],
      hingeArc: [side * 0.16, 0.22, 0.12],
      beastAnim: { gait, role: isForcipuleJaw ? 'jaw' : 'head', side, limbIndex: 0, segU: u, pivot: [0, 0.72, 3.18] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 3. VAMPIRE BAT (`b_bat` — Chiropteran Radar-Wing <-> Hovering Gothic Count)
//    STRICT INVARIANT: EVERY SINGLE PART has `mechaPos[1] >= 0.74` (`>= 0.58`)!
// ============================================================================
function buildRefinedBat2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'avian_flap';

  // GROUP 1 (`windshield_matrix`, 360): Acoustic Ribbed Sternum Keel <-> Aristocratic Gothic Cuirass (`mechaPos[1] >= 3.08`)
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const row = Math.floor(idx / 12); // 0..14
    const cIdx = idx % 12;
    const u = row / 14;
    const v = cIdx / 11;

    return {
      name: `BatAcousticRibCuirass_${i}`,
      isExteriorArmor: cIdx < 9,
      geoKind: i === 0 ? 'matrixCoreCrystal' : cIdx % 3 === 0 ? 'chromeLouverBar' : 'armorPlateWide',
      matKey:
        i < 4
          ? 'crimsonOptic'
          : row % 3 === 0 && cIdx < 4
            ? 'decepticonPurple'
            : cIdx === 0
              ? 'crimsonClearcoat'
              : 'carbonStealth',
      baseScale: [0.36, 0.30, 0.38],
      truckPos: [
        side * (0.12 + v * 0.52) * (1 - Math.abs(u - 0.35) * 0.35),
        2.08 + Math.sin(u * Math.PI) * 0.38 + (1 - v) * 0.16,
        0.96 - u * 1.92,
      ],
      truckRot: [0.16, side * 0.14, -side * 0.16],
      mechaPos: [
        side * (0.14 + v * 0.60) * (u < 0.3 ? 0.66 : 1.0),
        3.10 + u * 1.74,
        (cIdx < 7 ? 0.44 : -0.34) * (1 - v * 0.32),
      ],
      mechaRot: [-0.14, side * 0.26, -side * 0.16],
      window: [0.18, 0.82],
      hingeArc: [side * 0.16, 0.18, 0.14],
      spinRole: i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 2.25, 0.10] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `BatGothicCloak_*` — 5-Digit Chiropteran Wing Membrane -> High-Collar Gothic Mantle (`y >= 1.38`)
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..209
    const digit = idx % 5; // 0 = thumb claw, 1..4 = elongated chiropteran wing fingers!
    const seg = Math.floor(idx / 5); // 0..41
    const u = seg / 41;

    const fingerSweepZ = digit === 0 ? 0.65 : 0.45 - (digit - 1) * 0.56;
    const spanX = digit === 0 ? 0.82 + u * 0.36 : 0.58 + u * (3.35 - digit * 0.28);
    const camberY = 2.38 + Math.sin(u * Math.PI) * 0.44 - digit * 0.07 * u;

    const cloakAngle = (digit / 4) * 1.15 + 0.16;
    const mx = side * (0.48 + Math.sin(cloakAngle) * (0.44 + u * 0.90));
    const my = 5.06 - u * 3.55 + (digit === 0 ? 0.22 : 0); // min ~ 1.51 >= 0.58!
    const mz = -0.38 - Math.cos(cloakAngle) * (0.28 + u * 0.44);

    const isBoneStrut = seg % 3 === 0;
    return {
      name: `BatGothicCloak_${sTag}_D${digit}_${idx}`,
      isExteriorArmor: true,
      geoKind: digit === 0 ? 'pointedKneeSpire' : isBoneStrut ? 'chassisRailBeam' : 'armorWingFin',
      matKey:
        digit === 0
          ? 'silverClearcoat'
          : isBoneStrut
            ? 'darkGunmetal'
            : seg % 4 === 0
              ? 'crimsonClearcoat'
              : 'decepticonPurple',
      baseScale: [0.36, 0.28, 0.46],
      truckPos: [side * spanX, camberY, 0.42 + fingerSweepZ * u],
      truckRot: [0.12, -side * fingerSweepZ * 0.24, -side * 0.16],
      mechaPos: [mx, my, mz],
      mechaRot: [0.22, -side * 0.42, -side * 0.28],
      window: [0.20, 0.88],
      hingeArc: [side * 0.32, 0.24, -0.20],
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: u, pivot: [side * 0.54, 2.38, 0.42] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): Wing-Wrist Sonar Struts -> Clawed Count Arms (`mechaPos[1] >= 3.12`)
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const ringAng = (idx % 8) * (Math.PI * 0.25);
    const isFore = idx >= 116;

    // Right arm cradles the Ultrasonic Orb at `[1.08, 4.16, 1.12]`; left arm wields Crimson Rapier
    const mx =
      side > 0
        ? 1.14 - u * 0.08 + Math.cos(ringAng) * 0.16
        : -1.16 - u * 0.10 + Math.cos(ringAng) * 0.16;
    const my =
      side > 0
        ? 4.64 - u * 0.52 + Math.sin(ringAng) * 0.14
        : 4.60 - u * 1.16 + Math.sin(ringAng) * 0.14;
    const mz = side > 0 ? 0.12 + u * 0.96 : 0.08 + u * 0.64;

    return {
      name: `BatCountGauntlet_${sTag}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: u > 0.84 ? 'pointedKneeSpire' : idx % 3 === 0 ? 'armorPlatePauldron' : 'hydraulicOuterBarrel',
      matKey: u > 0.84 ? 'crimsonClearcoat' : idx % 3 === 0 ? 'decepticonPurple' : 'darkGunmetal',
      baseScale: [0.34, 0.34, 0.38],
      truckPos: [side * (0.56 + u * 1.45), 2.42 + (1 - u) * 0.16, 0.56 - u * 0.22],
      truckRot: [0, side * 0.22, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [side > 0 ? -1.04 : -0.56, 0, 0],
      window: [0.26, 0.86],
      hingeArc: [side * 0.22, 0.18, 0.14],
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: u * 0.55, pivot: [side * 0.54, 2.38, 0.42] },
      limbBinding: isFore ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): Left-Hand Crimson Acoustic Blood-Rapier & Waist Sash (`mechaPos[1] >= 2.25`)
  col.padGroupToQuota('six_wheels', (i) => {
    const u = i / 359;
    const isGuard = i < 84;
    const gAng = (i / 84) * Math.PI * 2;
    return {
      name: `BatCrimsonRapier_${i}`,
      isExteriorArmor: isGuard,
      geoKind: isGuard ? 'matrixTurbineRing' : 'energonBlade',
      matKey: isGuard
        ? i % 2 === 0
          ? 'hydraulicBrass'
          : 'decepticonPurple'
        : i >= 348
          ? 'crimsonOptic'
          : 'crimsonClearcoat',
      baseScale: [0.28, 0.34, 0.40],
      truckPos: [(i % 2 === 0 ? -1 : 1) * 0.22, 2.12, 0.22 - u * 1.72],
      truckRot: [0, 0, 0],
      mechaPos: [
        -1.26 + (isGuard ? Math.cos(gAng) * 0.20 : 0),
        3.40 - u * 0.42 + (isGuard ? Math.sin(gAng) * 0.20 : 0),
        0.74 + (isGuard ? 0.06 : u * 1.82),
      ],
      mechaRot: [Math.PI * 0.44, 0, 0],
      window: [0.32, 0.92],
      hingeArc: [-0.20, 0.18, 0.16],
      spinRole: i === 84 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'body', side: 0, limbIndex: 0, segU: u, pivot: [0, 2.12, 0.10] },
      limbBinding: 'forearm_l',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): Inverted Talon Hind Claws -> Hovering Gothic Count Legs (`mechaPos[1] >= 0.78` >= 0.58!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;
    const ringAng = (idx % 8) * (Math.PI * 0.25);
    const isUpper = idx < 136;

    return {
      name: `BatHoverTalonLeg_${sTag}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: u > 0.84 ? 'pointedKneeSpire' : idx % 3 === 0 ? 'armorPlateShin' : 'hydraulicOuterBarrel',
      matKey: u > 0.84 ? 'silverClearcoat' : idx % 4 === 0 ? 'decepticonPurple' : 'carbonStealth',
      baseScale: [0.34, 0.38, 0.38],
      truckPos: [side * (0.36 + Math.sin(u * Math.PI) * 0.22), 2.02 - u * 0.36, -0.94 - u * 1.16],
      truckRot: [0.42, 0, 0],
      // Hovering cleanly above ground: min Y = 3.06 - 2.24 = 0.82 >= 0.58 strictly!
      mechaPos: [
        side * 0.64 + Math.cos(ringAng) * 0.18,
        3.06 - u * 2.24,
        -0.08 - Math.sin(u * Math.PI) * 0.22 + (u > 0.84 ? 0.22 : 0) + Math.sin(ringAng) * 0.18,
      ],
      mechaRot: [u > 0.84 ? 0.56 : 0.16, 0, 0],
      window: [0.22, 0.84],
      hingeArc: [side * 0.18, 0.16, -0.14],
      beastAnim: { gait, role: 'hindleg', side, limbIndex: 0, segU: u, pivot: [side * 0.36, 2.02, -0.94] },
      limbBinding: isUpper ? (side < 0 ? 'leg_l' : 'leg_r') : side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280):
  // - 160 `BatUltrasonicOrb_*` centered around `[1.08, 4.16, 1.48]` (`mechaPos[1] >= 3.68`)
  // - 120 Giant Ribbed Radar Pinnae Ears & Horseshoe Leaf-Nose Sonar (`mechaPos[1] >= 5.02`)
  col.padGroupToQuota('commander_head_weapons', (i) => {
    if (i < 160) {
      const ring = i % 4;
      const idx = Math.floor(i / 4); // 0..39
      const ang = (idx / 40) * Math.PI * 2;
      const r = ring === 3 ? 0.14 : 0.26 + ring * 0.11;
      const ox = ring === 0 ? Math.cos(ang) * r : ring === 1 ? Math.cos(ang) * r * 0.72 : Math.sin(ang) * r * 0.35;
      const oy = ring === 0 ? Math.sin(ang) * r : ring === 1 ? Math.cos(ang + 1.1) * r * 0.72 : Math.cos(ang) * r;
      const oz = ring === 0 ? Math.sin(ang * 2) * 0.08 : Math.sin(ang) * r;
      const isSpark = ring === 3 && idx % 6 === 0;
      return {
        name: `BatUltrasonicOrb_${i}`,
        isExteriorArmor: false,
        geoKind: ring === 3 ? 'matrixCoreCrystal' : 'matrixTurbineRing',
        matKey: isSpark ? 'opticCyan' : ring === 0 ? 'crimsonClearcoat' : ring === 1 ? 'decepticonPurple' : 'silverClearcoat',
        baseScale: [0.28, 0.28, 0.28],
        truckPos: [ox * 0.80, 2.28 + oy * 0.60, 0.35 + oz * 0.80],
        truckRot: [ang, ring * 0.8, 0],
        mechaPos: [1.08 + ox, 4.16 + oy, 1.48 + oz],
        mechaRot: [ang, ring * 0.9, 0],
        window: [0.35, 0.96],
        hingeArc: [0.22, 0.18, 0.22],
        spinRole: i === 0 ? 'cannon_barrel' : undefined,
        beastAnim: { gait, role: 'body', side: 0, limbIndex: 0, segU: 0.2, pivot: [0, 2.28, 0.35] },
        limbBinding: 'forearm_r',
      };
    }

    const hIdx = i - 160; // 0..119
    const side = (hIdx % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(hIdx / 2); // 0..59
    const isRadarEar = idx >= 24;
    const earU = (idx - 24) / 35;
    const isEye = idx < 4;

    return {
      name: `BatRadarEarCrown_${hIdx}`,
      isExteriorArmor: !isEye,
      geoKind: isRadarEar ? 'cybertronianEarFin' : isEye ? 'opticVisorStrip' : 'helmetDome',
      matKey: isEye ? 'crimsonOptic' : isRadarEar && idx % 2 === 0 ? 'decepticonPurple' : 'carbonStealth',
      baseScale: [0.34, 0.42, 0.34],
      truckPos: [
        side * (isRadarEar ? 0.22 + earU * 0.46 : 0.14 + (idx % 4) * 0.05),
        isRadarEar ? 2.58 + earU * 0.86 : 2.38 + (idx % 4) * 0.06,
        isRadarEar ? 1.18 - earU * 0.26 : 1.38 + (idx < 10 ? 0.18 : 0),
      ],
      truckRot: [0.16, side * 0.24, -side * (isRadarEar ? 0.28 : 0)],
      mechaPos: [
        side * (isRadarEar ? 0.18 + earU * 0.42 : 0.12 + (idx % 4) * 0.04),
        isRadarEar ? 5.36 + earU * 0.84 : 5.04 + (idx / 24) * 0.34,
        isRadarEar ? 0.06 - earU * 0.22 : 0.16 + (isEye ? 0.22 : 0),
      ],
      mechaRot: [-0.14, side * 0.22, -side * (isRadarEar ? 0.24 : 0)],
      window: [0.58, 0.98],
      hingeArc: [side * 0.16, 0.22, 0.12],
      beastAnim: { gait, role: isRadarEar ? 'ear' : 'head', side, limbIndex: 0, segU: isRadarEar ? earU : 0.5, pivot: [0, 2.38, 1.24] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 4. STEALTH OWL (`b_owl` — Silent Nocturnal Raptor <-> 360°-Head Feather-Funnel Shinobi)
// ============================================================================
function buildRefinedOwl2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'avian_flap';

  // GROUP 1 (`windshield_matrix`, 360): Ivory-Titanium & Stealth-Carbon Plumage Breastplate
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const row = Math.floor(idx / 12); // 0..14
    const cIdx = idx % 12;
    const u = row / 14;
    const v = cIdx / 11;

    return {
      name: `OwlPlumageCuirass_${i}`,
      isExteriorArmor: cIdx < 9,
      geoKind: i === 0 ? 'matrixCoreCrystal' : row % 2 === 0 ? 'armorPlateWide' : 'armorPlateTapered',
      matKey:
        i < 4
          ? 'energonOrange'
          : (row + cIdx) % 4 === 0
            ? 'ivoryWhiteClearcoat'
            : cIdx === 2 && row % 3 === 0
              ? 'hydraulicBrass'
              : 'carbonStealth',
      baseScale: [0.36, 0.34, 0.38],
      truckPos: [
        side * (0.12 + v * 0.58) * Math.sin(0.25 + u * 2.4),
        0.92 + (1 - u) * 1.28,
        0.86 - u * 1.40 + (1 - v) * 0.22,
      ],
      truckRot: [0.32, side * 0.18, -side * 0.14],
      mechaPos: [
        side * (0.14 + v * 0.60) * (u > 0.72 ? 0.68 : 1.0),
        4.68 - u * 1.94,
        (cIdx < 7 ? 0.42 : -0.34) * (1 - v * 0.32),
      ],
      mechaRot: [-0.14, side * 0.24, -side * 0.12],
      window: [0.18, 0.80],
      hingeArc: [side * 0.16, 0.16, 0.14],
      spinRole: i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.56, 0.22] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): Sealed Corset Waist & Twin Silent Crescent Moon-Blades
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..209
    if (idx < 130) {
      const u = idx / 129;
      const arc = (u - 0.5) * Math.PI * 0.85;
      return {
        name: `OwlCrescentMoonBlade_${sTag}_${idx}`,
        isExteriorArmor: false,
        geoKind: 'energonBlade',
        matKey: idx === 129 ? 'opticCyan' : idx % 3 === 0 ? 'hydraulicBrass' : 'silverClearcoat',
        baseScale: [0.26, 0.32, 0.34],
        truckPos: [side * (0.36 + u * 0.35), 1.32, -0.35 - u * 0.65],
        truckRot: [0, 0, 0],
        mechaPos: [side * 1.24, 3.12 + Math.sin(arc) * 0.68, 0.76 + Math.cos(arc) * 0.68],
        mechaRot: [arc, 0, 0],
        window: [0.30, 0.90],
        hingeArc: [side * 0.22, 0.18, 0.16],
        spinRole: idx === 0 ? 'sword_blade' : undefined,
        beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, 1.32, -0.35] },
        limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
      };
    }

    const wIdx = idx - 130; // 0..79
    const u = wIdx / 79;
    const ang = (wIdx % 12) * ((Math.PI * 2) / 12);
    return {
      name: `OwlStealthWaistSash_${i}`,
      isExteriorArmor: wIdx % 2 === 0,
      geoKind: wIdx % 2 === 0 ? 'armorPlateTapered' : 'planetaryGear',
      matKey: wIdx % 3 === 0 ? 'ivoryWhiteClearcoat' : wIdx % 4 === 0 ? 'hydraulicBrass' : 'darkGunmetal',
      baseScale: [0.34, 0.30, 0.34],
      truckPos: [side * (0.28 + Math.abs(Math.cos(ang)) * 0.24), 1.12 + u * 0.38, -0.18 - u * 0.45],
      truckRot: [0, 0, 0],
      mechaPos: [side * (0.22 + Math.abs(Math.cos(ang)) * 0.36), 2.48 + u * 0.68, Math.sin(ang) * 0.32],
      mechaRot: [0, side * 0.22, 0],
      window: [0.22, 0.80],
      hingeArc: [side * 0.14, 0.14, -0.12],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.25, -0.25] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `OwlCloakWing_L_*` (240) + `OwlCloakWing_R_*` (240)
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..239
    const layer = Math.floor(idx / 40); // 0..5
    const feather = idx % 40;
    const u = feather / 39;
    const v = layer / 5;

    const wrapAng = 0.35 + u * 1.25;
    return {
      name: `OwlCloakWing_${sTag}_${idx}`,
      isExteriorArmor: true,
      geoKind: layer === 0 ? 'chromeLouverBar' : 'armorWingFin',
      matKey:
        layer === 0
          ? 'hydraulicBrass'
          : (feather + layer) % 3 === 0
            ? 'ivoryWhiteClearcoat'
            : 'carbonStealth',
      baseScale: [0.34, 0.28, 0.44],
      truckPos: [side * (0.56 + u * 2.95), 1.92 + Math.sin(u * Math.PI) * 0.38 - v * 0.24, 0.52 - v * 0.86 - u * 0.48],
      truckRot: [0.12, -side * 0.22, -side * 0.14],
      mechaPos: [
        side * (0.58 + Math.sin(wrapAng) * (0.52 + v * 0.28)),
        4.78 - v * 0.52 - u * 2.15,
        -0.22 - Math.cos(wrapAng) * 0.56,
      ],
      mechaRot: [0.18, -side * wrapAng * 0.55, -side * 0.24],
      window: [0.22, 0.88],
      hingeArc: [side * 0.30, 0.22, -0.18],
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: u, pivot: [side * 0.54, 1.92, 0.48] },
      limbBinding: 'torso',
    };
  });

  // GROUP 4 (`six_wheels`, 360): Alula Carpal Struts -> Stealth Assassin Arms & Wrist Bracers
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const ringAng = (idx % 8) * (Math.PI * 0.25);
    const isFore = idx >= 88;
    return {
      name: `OwlShinobiArm_${sTag}_${idx}`,
      isExteriorArmor: idx % 3 === 0,
      geoKind: idx % 3 === 0 ? 'armorPlatePauldron' : 'hydraulicOuterBarrel',
      matKey: idx % 4 === 0 ? 'ivoryWhiteClearcoat' : idx % 5 === 0 ? 'hydraulicBrass' : 'carbonStealth',
      baseScale: [0.34, 0.34, 0.36],
      truckPos: [side * (0.58 + u * 0.85), 1.85 - u * 0.22, 0.48 - u * 0.24],
      truckRot: [0, side * 0.18, 0],
      mechaPos: [
        side * (1.14 + Math.cos(ringAng) * 0.16),
        4.38 - u * 1.32 + Math.sin(ringAng) * 0.14,
        0.10 + (isFore ? (u - 0.48) * 0.96 : 0),
      ],
      mechaRot: [isFore ? -0.68 : -0.16, -side * 0.14, 0],
      window: [0.26, 0.86],
      hingeArc: [side * 0.20, 0.18, 0.14],
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: u * 0.45, pivot: [side * 0.54, 1.92, 0.48] },
      limbBinding: isFore ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580):
  // - 240 `OwlFloatingFeatherDart_*` (`>= 120`! 12 floating feather-funnels x 20 parts, anti-whiteout!)
  // - 340 Zygodactyl Raptorial Talons -> Stealth Shinobi Digitigrade Greaves (zero wheels!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    if (i < 240) {
      const d = Math.floor(i / 20); // 0..11
      const k = i % 20;
      const ku = k / 19;
      const haloAng = -Math.PI * 0.12 + (d / 11) * (Math.PI * 1.24);
      const rHalo = 1.92 + (d % 2) * 0.22;
      const cx = Math.cos(haloAng) * rHalo;
      const cy = 3.88 + Math.sin(haloAng) * 1.48;
      const cz = -0.68 - Math.sin(haloAng) * 0.18;

      return {
        name: `OwlFloatingFeatherDart_${d}_${k}`,
        isExteriorArmor: false,
        geoKind: k < 5 ? 'planetaryGear' : 'armorWingFin',
        // Anti-whiteout: ONLY 12 tiny pinpoint cyan tips across 240 parts!
        matKey: k === 19 ? 'opticCyan' : k < 5 ? 'hydraulicBrass' : k % 2 === 0 ? 'ivoryWhiteClearcoat' : 'brushedTitanium',
        baseScale: [0.24, 0.34, 0.26],
        truckPos: [((d - 5.5) / 5.5) * (0.42 + ku * 0.45), 0.95 - ku * 0.26, -0.68 - ku * 1.12],
        truckRot: [-0.22, ((d - 5.5) / 5.5) * 0.28, 0],
        mechaPos: [cx + Math.cos(haloAng) * (ku - 0.5) * 0.58, cy + Math.sin(haloAng) * (ku - 0.5) * 0.58, cz],
        mechaRot: [0, 0, haloAng - Math.PI * 0.5],
        window: [0.32, 0.94],
        hingeArc: [0, 0.26, -0.22],
        beastAnim: { gait, role: 'tail', side: 0, limbIndex: 0, segU: ku, pivot: [0, 0.95, -0.68] },
        limbBinding: 'torso',
      };
    }

    const lIdx = i - 240; // 0..339
    const side = (lIdx % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(lIdx / 2); // 0..169
    const u = idx / 169;
    const isTalon = idx >= 136;
    const talonDir = idx % 2 === 0 ? 1 : -1;
    const ringAng = (idx % 8) * (Math.PI * 0.25);

    return {
      name: `OwlRaptorTalonLeg_${sTag}_${idx}`,
      isExteriorArmor: idx % 3 === 0,
      geoKind: isTalon ? 'clawToeSegment' : idx % 3 === 0 ? 'armorPlateShin' : 'hydraulicOuterBarrel',
      matKey: isTalon ? 'hydraulicBrass' : idx % 4 === 0 ? 'ivoryWhiteClearcoat' : 'darkGunmetal',
      baseScale: [0.34, 0.36, 0.38],
      truckPos: [
        side * (0.46 + (isTalon ? ((idx % 4) - 1.5) * 0.08 : Math.cos(ringAng) * 0.14)),
        isTalon ? 0.18 : 1.08 - u * 0.82,
        isTalon ? 0.16 + talonDir * 0.26 : 0.12 + Math.sin(ringAng) * 0.14,
      ],
      truckRot: [isTalon ? talonDir * 0.22 : 0.16, 0, 0],
      mechaPos: [
        side * 0.68 + (isTalon ? ((idx % 3) - 1) * 0.10 : Math.cos(ringAng) * 0.20),
        isTalon ? 0.18 + (idx % 2) * 0.05 : 2.62 - u * 2.34,
        isTalon ? 0.24 + talonDir * 0.26 : Math.sin(ringAng) * 0.20,
      ],
      mechaRot: [isTalon ? 0.12 : -0.14, 0, 0],
      window: [0.20, 0.82],
      hingeArc: [side * 0.16, 0.16, -0.12],
      beastAnim: { gait, role: 'leg', side, limbIndex: 0, segU: u, pivot: [side * 0.46, 1.08, 0.12] },
      limbBinding: idx < 78 ? (side < 0 ? 'leg_l' : 'leg_r') : side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `OwlRotatingHead_*`
  // Pivots cleanly around `[0, 2.38, 1.12]` in beast mode and `[0, 5.08, 0.12]` in mecha mode!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isPlumicornTuft = idx >= 104;
    const isEyeRing = idx >= 76 && idx < 104;
    const isBeak = idx < 14;
    const ang = (idx / 76) * Math.PI * 2;
    const discR = 0.14 + (idx % 6) * 0.055;

    let dx = side * Math.abs(Math.cos(ang)) * discR;
    let dy = Math.sin(ang) * discR;
    let dz = 0.18 - discR * 0.22;
    if (isBeak) {
      dx = side * 0.04;
      dy = -0.06 - (idx / 14) * 0.12;
      dz = 0.32 + (1 - idx / 14) * 0.10;
    } else if (isEyeRing) {
      const eAng = ((idx - 76) / 28) * Math.PI * 2;
      dx = side * (0.16 + Math.cos(eAng) * 0.09);
      dy = 0.04 + Math.sin(eAng) * 0.09;
      dz = 0.28;
    } else if (isPlumicornTuft) {
      const tu = (idx - 104) / 35;
      dx = side * (0.20 + tu * 0.36);
      dy = 0.24 + tu * 0.42;
      dz = 0.12 - tu * 0.24;
    }

    const isEyeIris = isEyeRing && idx < 80; // Only 8 pinpoint amber iris rings!
    return {
      name: `OwlRotatingHead_${i}`,
      isExteriorArmor: !isEyeIris,
      geoKind: isPlumicornTuft ? 'cybertronianEarFin' : isBeak ? 'pointedKneeSpire' : isEyeIris ? 'ocularIrisRing' : 'armorPlateWide',
      matKey: isEyeIris ? 'energonOrange' : isBeak || isPlumicornTuft ? 'hydraulicBrass' : idx % 2 === 0 ? 'ivoryWhiteClearcoat' : 'carbonStealth',
      baseScale: [0.30, 0.30, 0.32],
      truckPos: [dx * 1.15, 2.38 + dy * 1.15, 1.12 + dz * 1.15],
      truckRot: [0, side * 0.14, -side * (isPlumicornTuft ? 0.36 : 0)],
      mechaPos: [dx, 5.08 + dy, 0.12 + dz],
      mechaRot: [0, side * 0.14, -side * (isPlumicornTuft ? 0.36 : 0)],
      window: [0.60, 0.99],
      hingeArc: [side * 0.14, 0.20, 0.10],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.5, pivot: [0, 2.38, 1.12] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 5. CYBER FALCON (`cyber_falcon` — Peregrine Raptor <-> Airborne X-Wing Interceptor)
//    STRICT INVARIANT: EVERY SINGLE PART has `mechaPos[1] >= 1.74` (`>= 1.55`)!
// ============================================================================
function buildRefinedCyberFalcon2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'avian_flap';

  // GROUP 1 (`windshield_matrix`, 360): Supersonic Peregrine Teardrop Fuselage <-> Sealed Interceptor Chest (`y >= 3.40`)
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const row = Math.floor(idx / 12); // 0..14
    const cIdx = idx % 12;
    const u = row / 14;
    const v = cIdx / 11;
    const profile = Math.sin(0.2 + u * 2.65);

    return {
      name: `FalconInterceptorFuselage_${i}`,
      isExteriorArmor: cIdx < 9,
      geoKind: i === 0 ? 'matrixCoreCrystal' : cIdx < 3 && row < 5 ? 'windshieldPane' : 'armorPlateWide',
      matKey:
        i < 4
          ? 'opticCyan'
          : cIdx < 3 && row < 5
            ? 'smokedGlass'
            : (row + cIdx) % 4 === 0
              ? 'royalBlueClearcoat'
              : cIdx % 3 === 0
                ? 'ivoryWhiteClearcoat'
                : 'brushedTitanium',
      baseScale: [0.36, 0.32, 0.42],
      truckPos: [side * (0.10 + v * 0.54) * profile, 2.55 + Math.cos((v - 0.5) * Math.PI) * 0.28 * profile, 1.95 - u * 3.85],
      truckRot: [0.06, side * 0.12, -side * 0.18],
      mechaPos: [
        side * (0.14 + v * 0.64) * (u > 0.7 ? 0.66 : 1.0),
        5.36 - u * 1.88,
        (cIdx < 7 ? 0.46 : -0.36) * (1 - v * 0.34),
      ],
      mechaRot: [-0.16, side * 0.26, -side * 0.14],
      window: [0.18, 0.80],
      hingeArc: [side * 0.16, 0.18, 0.14],
      spinRole: i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 2.65, 0.20] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): V-Fanned Tail Rectrices & Sealed Interceptor Waist/Arms (`y >= 3.20`)
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..209
    if (idx < 140) {
      const u = idx / 139;
      const ringAng = (idx % 8) * (Math.PI * 0.25);
      const isFore = idx >= 68;
      return {
        name: `FalconVectorArm_${sTag}_${idx}`,
        isExteriorArmor: idx % 3 === 0,
        geoKind: idx % 3 === 0 ? 'armorPlatePauldron' : 'hydraulicOuterBarrel',
        matKey: idx % 4 === 0 ? 'royalBlueClearcoat' : idx % 5 === 0 ? 'crimsonClearcoat' : 'brushedTitanium',
        baseScale: [0.34, 0.34, 0.38],
        truckPos: [side * (0.50 + u * 0.44), 2.68, 0.95 - u * 1.15],
        truckRot: [0, side * 0.16, 0],
        mechaPos: [
          side * (1.20 + Math.cos(ringAng) * 0.16),
          5.08 - u * 1.34 + Math.sin(ringAng) * 0.14,
          0.08 + (isFore ? (u - 0.48) * 1.04 : 0),
        ],
        mechaRot: [isFore ? -0.74 : -0.18, -side * 0.16, 0],
        window: [0.24, 0.86],
        hingeArc: [side * 0.20, 0.18, 0.14],
        beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: u * 0.4, pivot: [side * 0.54, 2.72, 0.65] },
        limbBinding: isFore ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
      };
    }

    const wIdx = idx - 140; // 0..69
    const u = wIdx / 69;
    const ang = (wIdx % 10) * ((Math.PI * 2) / 10);
    return {
      name: `FalconTailWaistCore_${i}`,
      isExteriorArmor: wIdx % 2 === 0,
      geoKind: wIdx % 2 === 0 ? 'armorWingFin' : 'planetaryGear',
      matKey: wIdx % 3 === 0 ? 'ivoryWhiteClearcoat' : 'darkGunmetal',
      baseScale: [0.34, 0.30, 0.38],
      truckPos: [side * (0.14 + u * 0.68), 2.60 - u * 0.14, -1.65 - u * 1.45],
      truckRot: [-0.08, side * 0.24, 0],
      mechaPos: [side * (0.20 + Math.abs(Math.cos(ang)) * 0.36), 3.24 + u * 0.54, Math.sin(ang) * 0.32],
      mechaRot: [0, side * 0.22, 0],
      window: [0.20, 0.82],
      hingeArc: [side * 0.16, 0.16, -0.14],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, 2.62, -1.60] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `FalconXWingBlade_*` — Swept Peregrine Wings -> 4 Dorsal X-Wing Blades (`y >= 2.95`)
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    if (i < 420) {
      const wingIdx = i % 4;
      const side = (wingIdx % 2 === 0 ? -1 : 1) as -1 | 1;
      const isUpper = wingIdx < 2;
      const seg = Math.floor(i / 4); // 0..104
      const u = seg / 104;
      const xAngle = isUpper ? 0.56 : -0.34;
      const span = 0.42 + u * 2.15;

      return {
        name: `FalconXWingBlade_${wingIdx}_${seg}`,
        isExteriorArmor: true,
        geoKind: seg % 3 === 0 ? 'armorPlateTapered' : 'armorWingFin',
        matKey: seg === 104 ? 'opticCyan' : seg % 4 === 0 ? 'crimsonClearcoat' : seg % 2 === 0 ? 'royalBlueClearcoat' : 'ivoryWhiteClearcoat',
        baseScale: [0.34, 0.28, 0.46],
        truckPos: [
          isUpper ? side * (0.58 + u * 3.45) : side * (0.48 + u * 2.15),
          isUpper ? 2.76 + Math.sin(u * Math.PI * 0.8) * 0.34 : 2.66 - u * 0.16,
          isUpper ? 0.65 - u * 1.85 : 0.15 - u * 1.45,
        ],
        truckRot: [0.08, -side * (isUpper ? 0.42 : 0.28), -side * 0.12],
        mechaPos: [
          side * (0.38 + Math.cos(xAngle) * span),
          4.48 + Math.sin(xAngle) * span, // min ~ 3.60 >= 1.55!
          -0.56 - u * 0.34,
        ],
        mechaRot: [0.18, -side * 0.28, -side * xAngle],
        window: [0.22, 0.88],
        hingeArc: [side * 0.32, 0.24, -0.18],
        beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: u, pivot: [side * 0.54, 2.72, 0.65] },
        limbBinding: 'torso',
      };
    }

    const h = i - 420; // 0..59
    const ang = (h / 60) * Math.PI * 2;
    return {
      name: `FalconXWingBlade_Hub_${h}`,
      isExteriorArmor: false,
      geoKind: h % 2 === 0 ? 'smokestackMuzzleTip' : 'planetaryGear',
      matKey: h >= 54 ? 'energonOrange' : 'darkGunmetal',
      baseScale: [0.32, 0.32, 0.34],
      truckPos: [Math.cos(ang) * 0.28, 2.68 + Math.sin(ang) * 0.18, -1.65],
      truckRot: [Math.PI * 0.5, 0, ang],
      mechaPos: [Math.cos(ang) * 0.34, 4.48 + Math.sin(ang) * 0.28, -0.58],
      mechaRot: [Math.PI * 0.5, 0, ang],
      window: [0.24, 0.84],
      hingeArc: [0, 0.20, -0.18],
      beastAnim: { gait, role: 'body', side: 0, limbIndex: 0, segU: 0.8, pivot: [0, 2.68, -1.65] },
      limbBinding: 'torso',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `FalconWristPlasmaBlade_*` — Twin Forearm Aero-Shear Tonfa Blades (`y >= 3.45`, anti-whiteout!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const isHousing = idx < 56;
    const isPinpointEdge = !isHousing && idx >= 170; // Anti-whiteout!

    return {
      name: `FalconWristPlasmaBlade_${sTag}_${idx}`,
      isExteriorArmor: isHousing,
      geoKind: isHousing ? 'armorPlateFender' : 'energonBlade',
      matKey: isPinpointEdge ? 'opticCyan' : isHousing ? 'royalBlueClearcoat' : idx % 2 === 0 ? 'ivoryWhiteClearcoat' : 'mirrorChrome',
      baseScale: [0.28, 0.34, 0.42],
      truckPos: [side * (1.15 + u * 2.35), 2.78 + u * 0.16, 0.82 - u * 1.28],
      truckRot: [0, -side * 0.38, 0],
      mechaPos: [side * 1.32, 3.86 - u * 0.28, 0.42 + u * 1.72],
      mechaRot: [Math.PI * 0.45, 0, 0],
      window: [0.30, 0.92],
      hingeArc: [side * 0.22, 0.18, 0.16],
      spinRole: idx === 0 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: 0.35 + u * 0.65, pivot: [side * 0.54, 2.72, 0.65] },
      limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): Tucked Raptor Talons -> Airborne Interceptor Legs (`mechaPos[1] >= 1.76` >= 1.55!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;
    const ringAng = (idx % 8) * (Math.PI * 0.25);
    const isTalon = idx >= 240;

    return {
      name: `FalconAirborneLeg_${sTag}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isTalon ? 'clawToeSegment' : idx % 3 === 0 ? 'armorPlateShin' : 'hydraulicOuterBarrel',
      matKey: isTalon ? 'hydraulicBrass' : idx % 4 === 0 ? 'royalBlueClearcoat' : idx % 5 === 0 ? 'ivoryWhiteClearcoat' : 'brushedTitanium',
      baseScale: [0.34, 0.38, 0.38],
      truckPos: [side * (0.34 + Math.cos(ringAng) * 0.12), 2.38 - u * 0.32, -0.45 - u * 0.95],
      truckRot: [0.46, 0, 0],
      // Airborne levitating legs: min Y = 3.42 - 1.64 = 1.78 >= 1.55 strictly!
      mechaPos: [
        side * 0.66 + Math.cos(ringAng) * (isTalon ? 0.12 : 0.20),
        3.42 - u * 1.64,
        -0.06 - Math.sin(u * Math.PI) * 0.24 + (isTalon ? 0.22 : 0) + Math.sin(ringAng) * 0.18,
      ],
      mechaRot: [isTalon ? 0.52 : 0.18, 0, 0],
      window: [0.22, 0.84],
      hingeArc: [side * 0.18, 0.16, -0.14],
      beastAnim: { gait, role: 'hindleg', side, limbIndex: 0, segU: u, pivot: [side * 0.34, 2.38, -0.45] },
      limbBinding: idx < 136 ? (side < 0 ? 'leg_l' : 'leg_r') : side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): Hooked Peregrine Raptor Beak <-> Swept Interceptor Crest Helm (`y >= 5.52`)
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const u = idx / 139;
    const isBeak = idx < 22;
    const isCrest = idx >= 98;
    const isVisor = idx >= 22 && idx < 26;

    return {
      name: `FalconPeregrineHelm_${i}`,
      isExteriorArmor: !isVisor,
      geoKind: isBeak ? 'pointedKneeSpire' : isCrest ? 'helmetCrest' : isVisor ? 'opticVisorStrip' : 'helmetDome',
      matKey: isVisor ? 'opticCyan' : isBeak ? 'hydraulicBrass' : isCrest ? 'crimsonClearcoat' : idx % 2 === 0 ? 'royalBlueClearcoat' : 'ivoryWhiteClearcoat',
      baseScale: [0.32, 0.34, 0.36],
      truckPos: [
        side * (isBeak ? 0.05 * (1 - idx / 22) : 0.14 + Math.sin(u * Math.PI) * 0.20),
        isBeak ? 2.66 - (idx / 22) * 0.14 : 2.76 + (isCrest ? 0.16 : u * 0.14),
        isBeak ? 2.38 + (idx / 22) * 0.38 : 2.02 + (1 - u) * 0.34,
      ],
      truckRot: [isBeak ? 0.32 : 0, side * 0.16, 0],
      mechaPos: [
        side * (isCrest ? 0.08 + (u - 0.7) * 0.38 : 0.12 + Math.sin(u * Math.PI) * 0.22),
        isCrest ? 5.92 + (u - 0.7) * 1.12 : 5.54 + u * 0.42,
        isVisor ? 0.38 : 0.10 + Math.cos(u * Math.PI) * 0.24,
      ],
      mechaRot: [isCrest ? -0.34 : 0, side * 0.22, 0],
      window: [0.60, 0.99],
      hingeArc: [side * 0.14, 0.20, 0.10],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, 2.72, 2.02] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

export function buildRemainingRefined2480(id: RemainingRefinedBeastId): FullForgePartBlueprint[] {
  switch (id) {
    case 'b_centipede':
      return buildRefinedCentipede2480();
    case 'b_bat':
      return buildRefinedBat2480();
    case 'b_owl':
      return buildRefinedOwl2480();
    case 'cyber_falcon':
      return buildRefinedCyberFalcon2480();
  }
}
