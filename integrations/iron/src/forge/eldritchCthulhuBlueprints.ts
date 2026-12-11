/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type ForgeMaterialKey } from './forgeGeometriesAndMaterials';
import { type BeastAnimMeta, type BeastGaitFamily } from './beastLocomotion';
import { type FullForgePartBlueprint } from './forgeAssembly514';
import { createCollector } from './forgeCharacters';

export type EldritchCthulhuId =
  | 'c_cthulhu'
  | 'c_yog_sothoth'
  | 'c_hastur'
  | 'c_azathoth'
  | 'c_nyarlathotep';

export const ELDRITCH_CTHULHU_IDS: readonly EldritchCthulhuId[] = [
  'c_cthulhu',
  'c_yog_sothoth',
  'c_hastur',
  'c_azathoth',
  'c_nyarlathotep',
] as const;

export function isEldritchCthulhuCharacter(charId: string): charId is EldritchCthulhuId {
  return (
    charId === 'c_cthulhu' ||
    charId === 'c_yog_sothoth' ||
    charId === 'c_hastur' ||
    charId === 'c_azathoth' ||
    charId === 'c_nyarlathotep'
  );
}

type Vec3 = [number, number, number];
type GeoKind = FullForgePartBlueprint['geoKind'];

function fibSphere(idx: number, total: number): Vec3 {
  const n = Math.max(1, total);
  const y = 1 - ((idx + 0.5) / n) * 2;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const phi = idx * 2.399963229728653;
  return [Math.cos(phi) * r, y, Math.sin(phi) * r];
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
// 1. c_cthulhu — 🐙 拉莱耶之主 · 克苏鲁圣像
// Form 1: Tilted Non-Euclidean Sunken R'lyeh Jade-Basalt Monolith wrapped in dormant tentacles
// Form 2: Colossal Winged Cephalopod Leviathan (8.2m ragged bat-dragon wings + bulbous squid dome + 12 beard tentacles + coiled abyssal lower body, ZERO human legs!)
// ============================================================================
function buildCthulhu2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'medusa_pulse';

  // GROUP 1: windshield_matrix (360) — Bulbous Ridged Octopus Cranium & Sunken R'lyeh Crown Rune Ring
  col.padGroupToQuota('windshield_matrix', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;

    // Form 1: Tall tilted cyclopean R'lyeh jade-basalt monolith upper obelisk (y = 1.75..4.60m, cleanly framed!)
    const face = idx % 4;
    const fu = Math.floor(idx / 4) / Math.max(1, Math.floor(needed / 4));
    const taper = 1.0 - fu * 0.42;
    const fAng = (face / 4) * Math.PI * 2 + Math.PI * 0.25;
    const slabR = 0.96 * taper;
    const altPos: Vec3 = [
      Math.cos(fAng) * slabR + fu * 0.28,
      1.75 + fu * 2.85,
      Math.sin(fAng) * slabR - fu * 0.18,
    ];

    // Form 2: Massive Bulbous Ribbed Cephalopod Head-Mantle Dome (y = 4.65..6.85m) + Solid R'lyeh Halo Crown
    let mPos: Vec3;
    let mRot: Vec3;
    let geoKind: GeoKind = 'armorPlatePauldron';
    let matKey: ForgeMaterialKey = idx % 3 === 0 ? 'dragonEmerald' : idx % 2 === 0 ? 'abyssalIridescentChitin' : 'darkGunmetal';
    let scale: Vec3 = [0.42, 0.34, 0.42];

    if (idx < 280) {
      const [fx, fy, fz] = fibSphere(idx, 280);
      const ridge = 1.0 + 0.14 * Math.sin(Math.atan2(fx, fz) * 10);
      const domeStretchY = fy > 0 ? 1.38 : 0.85;
      mPos = [
        fx * 1.18 * ridge,
        5.42 + fy * 1.15 * domeStretchY,
        0.15 + fz * 1.36 * ridge - Math.max(0, fy) * 0.42,
      ];
      mRot = [fy * 0.9, Math.atan2(fx, fz), fx * -0.45];
      geoKind = idx % 5 === 0 ? 'armorPlateFender' : 'armorPlatePauldron';
      matKey = idx % 7 === 0 ? 'hydraulicBrass' : idx % 2 === 0 ? 'dragonEmerald' : 'abyssalIridescentChitin';
    } else {
      // Sunken R'lyeh non-Euclidean solid rune-stone crown arch behind the octopus cranium!
      const ku = (idx - 280) / 79;
      const ang = ku * Math.PI * 2;
      const r = 1.72 + Math.sin(ang * 5) * 0.14;
      mPos = [Math.cos(ang) * r, 5.75 + Math.sin(ang) * 1.15, -0.78 + Math.cos(ang * 3) * 0.22];
      mRot = [0.25, 0, ang + Math.PI * 0.5];
      geoKind = 'armorPlateTapered';
      matKey = idx % 4 === 0 ? 'opticCyan' : 'hydraulicBrass';
      scale = [0.42, 0.32, 0.36];
    }

    return {
      name: idx < 280 ? `CthulhuMantleDome_${idx}` : `CthulhuRlyehCrown_${idx}`,
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale: scale,
      truckPos: altPos,
      truckRot: [0.12, fAng, -0.10],
      mechaPos: mPos,
      mechaRot: mRot,
      window: [0.14 + (idx % 6) * 0.04, 0.78 + (idx % 4) * 0.04],
      hingeArc: [side * 0.32, 0.42, 0.24],
      beastAnim: makeAnim(gait, 'head', side, idx % 4, u, [0, 3.2, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 2: grille_abdomen (420) — Ribbed Abyssal Leviathan Torso-Shell & Coiled Sea-Serpent Lower Mass (ZERO human legs!)
  col.padGroupToQuota('grille_abdomen', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;

    // Form 1: Lower terraced sunken altar pedestal of the R'lyeh monolith (y = 0.35..1.85m)
    const tier = idx % 6;
    const tu = Math.floor(idx / 6) / Math.max(1, Math.floor(needed / 6));
    const tAng = tu * Math.PI * 2;
    const tR = 1.88 - tier * 0.17 + Math.sin(tAng * 4) * 0.18;
    const altPos: Vec3 = [Math.cos(tAng) * tR, 0.35 + tier * 0.26, Math.sin(tAng) * tR];

    // Form 2: Bloated armored abyssal sea-god torso tapering into a thick, cohesive coiled leviathan tail-coil!
    let mPos: Vec3;
    let mRot: Vec3;
    let geoKind: GeoKind = 'armorPlateWide';
    let matKey: ForgeMaterialKey = idx % 3 === 0 ? 'darkGunmetal' : idx % 2 === 0 ? 'dragonEmerald' : 'oceanicCobalt';
    let scale: Vec3 = [0.46, 0.36, 0.46];

    if (idx < 210) {
      // Bloated eldritch ribcage core (y = 2.4..4.7m)
      const [fx, fy, fz] = fibSphere(idx, 210);
      mPos = [fx * 1.44, 3.55 + fy * 1.22, -0.14 + fz * 1.12];
      mRot = [fy * 0.5, Math.atan2(fx, fz), 0];
      geoKind = idx % 4 === 0 ? 'hydraulicOuterBarrel' : 'armorPlateWide';
    } else {
      // Thick, densely armored coiled abyssal sea-serpent base (ZERO scattered tiny specks!)
      const cu = (idx - 210) / 209;
      const coilAng = cu * Math.PI * 2.85;
      const coilR = 0.46 + (1 - cu) * 1.08;
      const ringAng = (idx % 6) * (Math.PI / 3);
      const tubeR = 0.22 + (1 - cu) * 0.16;
      mPos = [
        Math.cos(coilAng) * coilR + Math.cos(ringAng) * tubeR,
        0.62 + cu * 2.15 + Math.sin(ringAng) * tubeR * 0.55,
        -0.20 + Math.sin(coilAng) * coilR * 0.85 + Math.sin(ringAng) * tubeR,
      ];
      mRot = [0.22, -coilAng, ringAng * 0.35];
      geoKind = idx % 3 === 0 ? 'hydraulicOuterBarrel' : 'armorPlatePauldron';
      matKey = idx % 5 === 0 ? 'hydraulicBrass' : idx % 2 === 0 ? 'dragonEmerald' : 'abyssalIridescentChitin';
      scale = [0.64, 0.46, 0.64];
    }

    return {
      name: idx < 210 ? `CthulhuTorsoBulk_${idx}` : `CthulhuLeviathanCoil_${idx}`,
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale: scale,
      truckPos: altPos,
      truckRot: [0, -tAng, 0],
      mechaPos: mPos,
      mechaRot: mRot,
      window: [0.18 + (idx % 5) * 0.04, 0.84],
      hingeArc: [side * 0.36, 0.24, -0.28],
      beastAnim: makeAnim(gait, 'body', side, idx % 4, u, [0, 2.2, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (480) & GROUP 5 (580) — 2 COLOSSAL Tattered Leathery Bat-Dragon Wings (8.2m span!) + Bone Wing-Spurs
  const addBatWingGroup = (
    group: 'smokestack_shoulders' | 'chassis_legs_wings',
    isMembraneLayer: boolean
  ) => {
    col.padGroupToQuota(group, (idx, needed) => {
      const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
      const halfIdx = Math.floor(idx / 2);
      const halfCount = Math.max(1, Math.ceil(needed / 2));
      const rib = halfIdx % 6; // 6 splayed bat-wing bone fingers per wing!
      const seg = Math.floor(halfIdx / 6);
      const segCount = Math.max(1, Math.floor(halfCount / 6));
      const su = seg / Math.max(1, segCount - 1);

      // Form 1: Folded stone gargoyle-basalt buttress slabs hugging the R'lyeh obelisk sides (y = 0.85..4.10m)
      const altPos: Vec3 = [
        side * (1.06 + (rib / 5) * 0.52 + (isMembraneLayer ? 0.16 : 0)),
        0.85 + su * 3.10 + (rib - 2.5) * 0.10,
        -0.38 - (rib / 5) * 0.55,
      ];

      // Form 2: Massive Sweeping 8.2m Tattered Bat-Dragon Wings (x = ±0.9..±4.15m, y = 2.0..7.1m!)
      const ribAng = -0.62 + (rib / 5) * 1.48; // Fan from lower-outer to soaring upper-tip
      const reach = 0.85 + su * (3.35 - Math.abs(rib - 3.5) * 0.32);
      const archLift = Math.sin(su * Math.PI * 0.78) * 1.15;
      const wx = side * (0.72 + Math.cos(ribAng * 0.55) * reach);
      const wy = Math.max(1.25, 4.15 + Math.sin(ribAng) * reach * 0.92 + archLift);
      const wz = -0.95 - su * 1.25 + Math.sin(su * Math.PI) * 0.45 - (isMembraneLayer ? 0.14 : 0);
      const isBoneRib = !isMembraneLayer && seg % 2 === 0;

      return {
        name: `CthulhuBatWing_${side < 0 ? 'L' : 'R'}_${rib}_${idx}`,
        isExteriorArmor: true,
        geoKind: isBoneRib
          ? su > 0.82
            ? 'pointedKneeSpire'
            : 'chassisRailBeam'
          : 'armorWingFin',
        matKey: isBoneRib
          ? 'hydraulicBrass'
          : su > 0.84 && rib >= 3
            ? 'crimsonFlameCoat'
            : isMembraneLayer
              ? 'abyssalIridescentChitin'
              : 'dragonEmerald',
        baseScale: isBoneRib ? [0.24, 0.24, 0.42] : [0.46, 0.18, 0.44],
        truckPos: altPos,
        truckRot: [0, side * 0.3, side * -0.15],
        mechaPos: [wx, wy, wz],
        mechaRot: [0.22 - rib * 0.08, side * (-0.38 - su * 0.25), side * ribAng * 0.45],
        window: [0.20 + rib * 0.04, 0.88 + (rib % 3) * 0.03],
        hingeArc: [side * 0.65, 0.55, -0.45],
        beastAnim: makeAnim(gait, 'wing', side, rib % 4, su, [side * 0.75, 4.15, -0.85]),
        limbBinding: 'torso',
      };
    });
  };
  addBatWingGroup('smokestack_shoulders', false);
  addBatWingGroup('chassis_legs_wings', true);

  // GROUP 4: six_wheels (360) — 12 Writhing Facial Octopus Beard-Tentacles + Twin Abyssal Grasp-Tendrils!
  col.padGroupToQuota('six_wheels', (idx, needed) => {
    const tentId = idx % 12;
    const seg = Math.floor(idx / 12);
    const segCount = Math.max(1, Math.floor(needed / 12));
    const su = seg / Math.max(1, segCount - 1);
    const spreadU = (tentId / 11) * 2 - 1; // -1..+1 across lower face!
    const side: -1 | 1 = spreadU < 0 ? -1 : 1;

    // Form 1: Dormant stony tentacles coiling tightly around the R'lyeh monolith shaft (zero loose floaters!)
    const wrapAng = su * Math.PI * 3.2 + (tentId / 12) * Math.PI * 2;
    const altPos: Vec3 = [
      Math.cos(wrapAng) * (1.02 + (tentId % 3) * 0.08),
      0.68 + su * 2.85,
      Math.sin(wrapAng) * (1.02 + (tentId % 3) * 0.08),
    ];

    // Form 2: Iconic Thick 12-Tentacle Cthulhu Face Beard cascading boldly forward & whipping outward in 3D!
    const curlX = spreadU * (0.72 + su * 1.42) + Math.sin(su * Math.PI * 2.2 + tentId) * 0.24;
    const dropY = 4.72 - su * (2.55 + (tentId % 3) * 0.35) + (su > 0.78 ? (su - 0.78) * 1.1 : 0);
    const reachZ = 1.38 + Math.sin(su * Math.PI * 0.85) * 1.25 + (Math.abs(spreadU) < 0.35 ? 0.38 : 0);
    const taperB = 1.22 - su * 0.44;

    return {
      name: `CthulhuFaceTentacle_${tentId}_${idx}`,
      isExteriorArmor: true,
      geoKind: su > 0.86 ? 'pointedKneeSpire' : seg % 2 === 0 ? 'hydraulicOuterBarrel' : 'armorPlateTapered',
      matKey: seg % 5 === 0 ? 'hydraulicBrass' : tentId % 3 === 0 ? 'venomViolet' : 'dragonEmerald',
      baseScale: [0.42 * taperB, 0.38 * taperB, 0.48 * taperB],
      truckPos: altPos,
      truckRot: [0, -wrapAng, 0.25],
      mechaPos: [curlX, Math.max(0.85, dropY), reachZ],
      mechaRot: [0.65 - su * 0.9, spreadU * 0.55, Math.sin(su * Math.PI * 2) * 0.3],
      window: [0.24 + (tentId % 6) * 0.04, 0.94],
      hingeArc: [spreadU * 0.42, -0.32, 0.46],
      beastAnim: makeAnim(gait, 'tail', side, tentId % 4, su, [0, 4.72, 1.32]),
      limbBinding: 'torso',
    };
  });

  // GROUP 6: commander_head_weapons (280) — 6 Asymmetric Glowing Eldritch Spider-Eyes (`CthulhuEldritchEye_0`) + Deep-Sea Siphon Horns!
  for (let h = 0; h < 280; h++) {
    const hu = h / 279;
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;

    const altPos: Vec3 =
      h === 0
        ? [0, 3.35, 1.05]
        : [
            Math.cos(hu * Math.PI * 6) * (0.42 + (h % 4) * 0.12),
            2.15 + hu * 2.05,
            0.72 + Math.sin(hu * Math.PI * 6) * 0.22,
          ];

    let mPos: Vec3;
    let mRot: Vec3 = [0, 0, 0];
    let geoKind: GeoKind = 'armorPlateTapered';
    let matKey: ForgeMaterialKey = h % 3 === 0 ? 'hydraulicBrass' : 'dragonEmerald';
    let scale: Vec3 = [0.32, 0.28, 0.34];

    if (h === 0) {
      mPos = [0, 5.22, 1.62];
      geoKind = 'ocularIrisRing';
      matKey = 'crimsonOptic';
      scale = [0.62, 0.62, 0.62];
    } else if (h <= 18) {
      // 6 bold asymmetrical glowing crimson/amber eldritch eyes clustered proudly across the octopus brow!
      const eyeIdx = (h - 1) % 6;
      const eSide = eyeIdx % 2 === 0 ? -1 : 1;
      const tier = Math.floor(eyeIdx / 2);
      mPos = [
        eSide * (0.36 + tier * 0.28),
        5.08 + tier * 0.26 + (eSide > 0 ? 0.06 : -0.04),
        1.54 - tier * 0.14,
      ];
      geoKind = 'matrixCoreCrystal';
      matKey = eyeIdx < 4 ? 'crimsonOptic' : 'energonOrange';
      scale = [0.34 - tier * 0.03, 0.28, 0.34];
    } else {
      // Sweeping ribbed cephalopod brow-crests & twin sunken altar claws protruding forward
      const cu = (h - 19) / 260;
      const archAng = (cu - 0.5) * Math.PI * 1.4;
      mPos = [
        Math.sin(archAng) * (1.25 + (h % 3) * 0.18),
        5.12 + Math.cos(archAng) * 0.72 + (h % 5) * 0.08,
        0.58 + Math.cos(archAng) * 0.78,
      ];
      mRot = [0.2, archAng, 0];
      geoKind = h % 5 === 0 ? 'pointedKneeSpire' : 'armorPlateTapered';
      matKey = h % 4 === 0 ? 'hydraulicBrass' : h % 2 === 0 ? 'abyssalIridescentChitin' : 'darkGunmetal';
    }

    col.add({
      name: h === 0 ? 'CthulhuEldritchEye_0' : `CthulhuEldritchBrow_${h}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale: scale,
      truckPos: altPos,
      truckRot: [0, 0, 0],
      mechaPos: mPos,
      mechaRot: mRot,
      window: [0.36 + (h % 5) * 0.04, 0.96],
      hingeArc: [side * 0.28, 0.26, 0.36],
      beastAnim: makeAnim(gait, 'head', side, 0, hu, [0, 3.2, 0]),
      limbBinding: 'torso',
    });
  }

  return col.finalize();
}

// ============================================================================
// 2. c_yog_sothoth — 👁️ 万物归一 · 犹格索托斯
// Form 1: Ancient Arcane Silver-Key Gate Archway framing a swirling iridescent bubble portal
// Form 2: 13 Conjoined Pulsating Iridescent Cosmic Spheres (each an all-seeing eldritch eye!) bound by tilted golden astrolabe rings & void filaments
// ============================================================================
function buildYogSothoth2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'medusa_pulse';

  // 13 Asymmetrical Conjoined Cosmic Globes (center + 12 clustered dimensional bubbles, all strictly <= 7.2m span!)
  const GLOBES: readonly { c: Vec3; r: number; mat: ForgeMaterialKey }[] = [
    { c: [0.0, 3.95, 0.0], r: 1.32, mat: 'venomViolet' },
    { c: [-1.85, 4.95, 0.35], r: 0.92, mat: 'biolumGelatinousBell' },
    { c: [1.92, 4.78, -0.25], r: 0.96, mat: 'nautilusNacrePearl' },
    { c: [-2.45, 2.85, -0.45], r: 0.84, mat: 'abyssalIridescentChitin' },
    { c: [2.38, 2.95, 0.55], r: 0.88, mat: 'venomViolet' },
    { c: [0.25, 5.92, -0.35], r: 0.86, mat: 'biolumGelatinousBell' },
    { c: [-0.35, 1.92, 0.42], r: 0.78, mat: 'nautilusNacrePearl' },
    { c: [-3.12, 4.15, 0.15], r: 0.68, mat: 'amberSolarTranslucent' },
    { c: [3.15, 4.25, -0.15], r: 0.72, mat: 'biolumGelatinousBell' },
    { c: [-1.25, 6.22, 0.45], r: 0.62, mat: 'venomViolet' },
    { c: [1.38, 6.15, 0.38], r: 0.64, mat: 'amberSolarTranslucent' },
    { c: [-1.52, 1.65, -0.58], r: 0.62, mat: 'abyssalIridescentChitin' },
    { c: [1.62, 1.72, -0.48], r: 0.66, mat: 'nautilusNacrePearl' },
  ];

  // Helper: Form 1 Silver-Key Gate Archway point (cleanly framed y = 0.35..4.75m, zero top clipping!)
  const gateArchPoint = (idx: number, total: number, ringOffset: number): Vec3 => {
    const u = idx / Math.max(1, total - 1);
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
    if (u < 0.65) {
      const pu = u / 0.65;
      return [side * (1.58 + ringOffset * 0.22), 0.35 + pu * 2.95, (ringOffset - 0.5) * 0.42];
    }
    const au = (u - 0.65) / 0.35;
    const ang = au * Math.PI;
    const R = 1.58 + ringOffset * 0.22;
    return [Math.cos(ang) * R, 3.30 + Math.sin(ang) * R * 0.86, (ringOffset - 0.5) * 0.42];
  };

  // GROUP 1: windshield_matrix (360) — Central Colossal Mother-Globe (#0) + Staring Golden-Cyan Iris Rings
  col.padGroupToQuota('windshield_matrix', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
    const [fx, fy, fz] = fibSphere(idx, needed);

    // Form 1: Shimmering vortex membrane centered cleanly inside the Silver-Key Gate!
    const vortexAng = u * Math.PI * 10;
    const vortexR = 0.22 + u * 1.24;
    const altPos: Vec3 = [Math.cos(vortexAng) * vortexR, 2.45 + Math.sin(vortexAng) * vortexR * 1.15, Math.sin(u * Math.PI * 4) * 0.26];

    const g0 = GLOBES[0];
    const mPos: Vec3 = [g0.c[0] + fx * g0.r, g0.c[1] + fy * g0.r, g0.c[2] + fz * g0.r];
    const isIrisCore = fz > 0.86 && idx < 90;

    return {
      name: `YogGlobe_0_${idx}`,
      isExteriorArmor: true,
      geoKind: isIrisCore ? 'ocularIrisRing' : idx % 4 === 0 ? 'armorPlatePauldron' : 'armorPlateFender',
      matKey: isIrisCore
        ? idx % 2 === 0
          ? 'energonOrange'
          : 'opticCyan'
        : idx % 3 === 0
          ? 'biolumGelatinousBell'
          : 'venomViolet',
      baseScale: isIrisCore ? [0.34, 0.34, 0.22] : [0.38, 0.32, 0.34],
      truckPos: altPos,
      truckRot: [0, 0, vortexAng],
      mechaPos: mPos,
      mechaRot: [fy * 1.2, Math.atan2(fx, fz), 0],
      window: [0.14 + (idx % 6) * 0.04, 0.78],
      hingeArc: [side * 0.34, 0.32, 0.24],
      beastAnim: makeAnim(gait, 'body', side, 0, u, [0, 3.25, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (420), GROUP 3 (480), GROUP 5 (580) — 12 Clustered Iridescent Cosmic Globes (#1..#12), each with its own staring pupil!
  const addGlobeCluster = (
    group: 'grille_abdomen' | 'smokestack_shoulders' | 'chassis_legs_wings',
    globeStart: number,
    globeCount: number
  ) => {
    col.padGroupToQuota(group, (idx, needed) => {
      const localG = idx % globeCount;
      const gIdx = globeStart + localG; // 1..12
      const globe = GLOBES[gIdx];
      const ptIdx = Math.floor(idx / globeCount);
      const ptTotal = Math.max(1, Math.floor(needed / globeCount));
      const [fx, fy, fz] = fibSphere(ptIdx, ptTotal);
      const side: -1 | 1 = globe.c[0] < 0 ? -1 : 1;

      const altPos = gateArchPoint(idx, needed, (gIdx % 3) - 1);
      const mPos: Vec3 = [
        globe.c[0] + fx * globe.r,
        globe.c[1] + fy * globe.r,
        globe.c[2] + fz * globe.r,
      ];
      const isPupil = fz > 0.88 && ptIdx < 8;

      return {
        name: `YogGlobe_${gIdx}_${idx}`,
        isExteriorArmor: true,
        geoKind: isPupil ? 'matrixCoreCrystal' : ptIdx % 4 === 0 ? 'ocularIrisRing' : 'armorPlatePauldron',
        matKey: isPupil
          ? gIdx % 2 === 0
            ? 'opticCyan'
            : 'energonOrange'
          : ptIdx % 5 === 0
            ? 'hydraulicBrass'
            : globe.mat,
        baseScale: isPupil ? [0.28, 0.28, 0.22] : [0.34 * globe.r, 0.30 * globe.r, 0.34 * globe.r],
        truckPos: altPos,
        truckRot: [0, 0, (gIdx % 4) * 0.4],
        mechaPos: mPos,
        mechaRot: [fy * 1.2, Math.atan2(fx, fz), 0],
        window: [0.18 + (gIdx % 6) * 0.04, 0.86 + (gIdx % 3) * 0.03],
        hingeArc: [globe.c[0] * 0.16, (globe.c[1] - 3.95) * 0.16, 0.25],
        beastAnim: makeAnim(gait, 'wing', side, gIdx % 4, ptIdx / ptTotal, [0, 3.25, 0]),
        limbBinding: 'torso',
      };
    });
  };
  addGlobeCluster('grille_abdomen', 1, 4);
  addGlobeCluster('smokestack_shoulders', 5, 4);
  addGlobeCluster('chassis_legs_wings', 9, 4);

  // GROUP 4: six_wheels (360) — 3 Giant Tilted Golden-Brass Arcane Astrolabe Rings threading through all 13 Globes!
  col.padGroupToQuota('six_wheels', (idx, needed) => {
    const ringId = idx % 3;
    const seg = Math.floor(idx / 3);
    const segCount = Math.max(1, Math.floor(needed / 3));
    const theta = (seg / segCount) * Math.PI * 2;
    const side: -1 | 1 = Math.cos(theta) < 0 ? -1 : 1;

    // Form 1: Concentric golden keyhole glyphs hovering cleanly inside the Silver-Key Arch
    const altR = 0.62 + ringId * 0.36;
    const altPos: Vec3 = [Math.cos(theta) * altR, 2.45 + Math.sin(theta) * altR, 0.35 + (ringId - 1) * 0.16];

    // Form 2: 3 Huge Tilted Celestial Astrolabe Rings (R = 3.2..3.85m) binding the 13 cosmic spheres!
    const R = 3.15 + ringId * 0.34;
    let mx: number;
    let my: number;
    let mz: number;
    if (ringId === 0) {
      mx = Math.cos(theta) * R;
      my = 3.95 + Math.sin(theta) * R * 0.85;
      mz = Math.sin(theta) * R * 0.52;
    } else if (ringId === 1) {
      mx = Math.cos(theta) * R * 0.78;
      my = 3.95 + Math.sin(theta) * R * 0.92;
      mz = -Math.cos(theta) * R * 0.62;
    } else {
      mx = Math.cos(theta) * R;
      my = 3.95 + Math.sin(theta * 2) * 0.75;
      mz = Math.sin(theta) * R * 0.82;
    }

    return {
      name: `YogAstrolabeRing_${ringId}_${idx}`,
      isExteriorArmor: true,
      geoKind: seg % 5 === 0 ? 'planetaryGear' : 'chassisRailBeam',
      matKey: seg % 4 === 0 ? 'mirrorChrome' : 'hydraulicBrass',
      baseScale: [0.30, 0.22, 0.34],
      truckPos: altPos,
      truckRot: [0, 0, theta],
      mechaPos: [mx, Math.max(0.60, my), mz],
      mechaRot: [ringId * 0.7, theta, theta * 0.4],
      window: [0.28 + ringId * 0.06, 0.92],
      hingeArc: [side * 0.38, 0.30, 0.25],
      beastAnim: makeAnim(gait, 'wing', side, ringId, seg / segCount, [0, 3.25, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 6: commander_head_weapons (280) — All-Seeing Central Omniscient Eye (`YogOmniscientEye_0`) + Inter-Globe Void Synapses!
  for (let h = 0; h < 280; h++) {
    const hu = h / 279;
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;
    const altPos: Vec3 =
      h === 0
        ? [0, 2.45, 0.72]
        : [Math.cos(hu * Math.PI * 8) * 0.58, 0.95 + hu * 3.15, 0.35];

    let mPos: Vec3;
    let mRot: Vec3 = [0, 0, 0];
    let geoKind: GeoKind = 'hydraulicInnerRod';
    let matKey: ForgeMaterialKey = h % 2 === 0 ? 'venomViolet' : 'hydraulicBrass';
    let scale: Vec3 = [0.18, 0.30, 0.18];

    if (h === 0) {
      mPos = [0, 3.95, 1.42];
      geoKind = 'ocularIrisRing';
      matKey = 'opticCyan';
      scale = [0.62, 0.62, 0.62];
    } else {
      // Glowing spacetime synapse bridges linking center Globe #0 to each of the 12 daughter Globes!
      const targetGlobe = GLOBES[1 + ((h - 1) % 12)];
      const su = Math.floor((h - 1) / 12) / 22;
      mPos = [
        targetGlobe.c[0] * su + Math.sin(su * Math.PI * 3 + h) * 0.14,
        3.95 + (targetGlobe.c[1] - 3.95) * su,
        targetGlobe.c[2] * su + Math.cos(su * Math.PI * 3 + h) * 0.14,
      ];
      mRot = [su * 1.4, Math.atan2(targetGlobe.c[0], targetGlobe.c[2] || 0.1), 0];
      geoKind = h % 6 === 0 ? 'matrixTurbineRing' : 'armorWingFin';
      matKey = h < 12 ? 'energonOrange' : h % 3 === 0 ? 'biolumGelatinousBell' : 'venomViolet';
      scale = [0.22, 0.22, 0.34];
    }

    col.add({
      name: h === 0 ? 'YogOmniscientEye_0' : `YogVoidSynapse_${h}`,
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
      hingeArc: [side * 0.26, 0.26, 0.36],
      beastAnim: makeAnim(gait, 'head', side, 0, hu, [0, 3.25, 0]),
      limbBinding: 'torso',
    });
  }

  return col.finalize();
}

// ============================================================================
// 3. c_hastur — 👑 黄衣之王 · 哈斯塔圣帷
// Form 1: Floating Twisted Golden Yellow-Sign Relic & Carcosa Pedestal
// Form 2: Towering 7.4m Faceless Apparition (Hollow Obsidian Hood + 9-Spire Golden Crown + 14 Billowing Tattered Yellow-Gold Silk Robe Ribbons + Giant Rotating Yellow-Sign Halo!)
// ============================================================================
function buildHastur2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'medusa_pulse';

  // Helper: 3-Armed Twisted Yellow Sign Parametric Curve (iconic Carcosa triskelion!)
  const yellowSignPoint = (armIdx: number, t: number, scaleR: number, centerY: number, zOff: number): Vec3 => {
    const baseAng = (armIdx / 3) * Math.PI * 2 + Math.PI * 0.5;
    const spiral = baseAng + t * 2.35;
    const rad = 0.32 + Math.pow(t, 0.85) * scaleR;
    return [
      Math.cos(spiral) * rad,
      centerY + Math.sin(spiral) * rad,
      zOff + Math.sin(t * Math.PI * 2) * 0.16,
    ];
  };

  // GROUP 1: windshield_matrix (360) — Hollow Faceless Obsidian Void-Hood & 9-Spire Carcosa Royal Crown (y = 4.9..7.4m)
  col.padGroupToQuota('windshield_matrix', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;

    // Form 1: Golden floating Carcosa reliquary core cleanly centered above the Yellow Sign pedestal
    const [fx, fy, fz] = fibSphere(idx, needed);
    const altPos: Vec3 = [fx * 0.85, 2.45 + fy * 0.88, fz * 0.85];

    let mPos: Vec3;
    let mRot: Vec3;
    let geoKind: GeoKind = 'armorPlateTapered';
    let matKey: ForgeMaterialKey = 'hydraulicBrass';
    let scale: Vec3 = [0.30, 0.30, 0.30];

    if (idx < 190) {
      // Deep Hollow Faceless Cowl/Hood arching over an eerie black void (NO FACE!)
      const hu = idx / 189;
      const arch = (hu - 0.5) * Math.PI * 1.42;
      const depth = ((idx % 7) / 6) * 1.15;
      mPos = [
        Math.sin(arch) * (0.92 + depth * 0.18),
        5.55 + Math.cos(arch) * 0.88 - depth * 0.12,
        -0.55 + depth,
      ];
      mRot = [0.15, arch * 0.35, -arch];
      geoKind = 'armorPlateFender';
      matKey = idx % 4 === 0 ? 'hydraulicBrass' : idx % 3 === 0 ? 'amberSolarTranslucent' : 'carbonStealth';
      scale = [0.36, 0.24, 0.38];
    } else {
      // 9 Jagged Twisted Golden Crown Spires soaring to y = 7.45m!
      const k = idx - 190;
      const spire = k % 9;
      const su = Math.floor(k / 9) / 18;
      const ang = (spire / 9) * Math.PI * 2;
      const rad = 0.78 + su * 0.42;
      const spireH = spire % 2 === 0 ? 1.55 : 1.05;
      mPos = [Math.cos(ang) * rad, 5.95 + su * spireH, Math.sin(ang) * rad - 0.12];
      mRot = [Math.sin(ang) * -0.25, -ang, Math.cos(ang) * 0.25];
      geoKind = su > 0.65 ? 'pointedKneeSpire' : 'armorWingFin';
      matKey = su > 0.85 && spire < 5 ? 'energonOrange' : 'hydraulicBrass';
      scale = [0.22 * (1.2 - su * 0.5), 0.34, 0.22 * (1.2 - su * 0.5)];
    }

    return {
      name: idx < 190 ? `HasturVoidHood_${idx}` : `HasturCarcosaCrown_${idx}`,
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale: scale,
      truckPos: altPos,
      truckRot: [fx, fy, fz],
      mechaPos: mPos,
      mechaRot: mRot,
      window: [0.16 + (idx % 6) * 0.04, 0.80],
      hingeArc: [side * 0.30, 0.45, 0.22],
      beastAnim: makeAnim(gait, 'head', side, idx % 4, u, [0, 3.15, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (420), GROUP 3 (480), GROUP 5 (580) — 14 Sweeping, Billowing, Tattered Yellow-Gold Silk Robe Ribbons!
  const addTatteredRobeGroup = (
    group: 'grille_abdomen' | 'smokestack_shoulders' | 'chassis_legs_wings',
    ribbonStart: number,
    ribbonCount: number
  ) => {
    col.padGroupToQuota(group, (idx, needed) => {
      const localR = idx % ribbonCount;
      const ribbonId = ribbonStart + localR; // 0..13
      const seg = Math.floor(idx / ribbonCount);
      const segCount = Math.max(1, Math.floor(needed / ribbonCount));
      const su = seg / Math.max(1, segCount - 1);
      const baseAng = (ribbonId / 14) * Math.PI * 2;
      const side: -1 | 1 = Math.cos(baseAng) < 0 ? -1 : 1;

      // Form 1: Draped golden Carcosa throne-pedestal & folded yellow banners beneath the floating relic
      const altR = 0.58 + su * 1.62;
      const altPos: Vec3 = [
        Math.cos(baseAng + su * 0.6) * altR,
        0.38 + (1 - su) * 1.72,
        Math.sin(baseAng + su * 0.6) * altR,
      ];

      // Form 2: 14 Dramatic Swirling Tattered Golden-Yellow Silk Robes spiraling down & billowing outward!
      const swirlAng = baseAng + su * 1.15 + Math.sin(su * Math.PI * 2 + ribbonId) * 0.25;
      const bellR = 0.68 + Math.pow(su, 1.15) * (2.65 + (ribbonId % 3) * 0.42);
      const waveOut = Math.sin(su * Math.PI * 2.5 + ribbonId * 0.8) * 0.34;
      const py = 5.25 - su * 4.65 + (su > 0.80 ? Math.sin(ribbonId * 2.1) * 0.42 : 0);
      const mPos: Vec3 = [
        Math.cos(swirlAng) * (bellR + waveOut),
        Math.max(0.42, py),
        Math.sin(swirlAng) * (bellR * 0.78 + waveOut),
      ];
      const isTatteredEdge = su > 0.78;

      return {
        name: `HasturYellowRobe_${ribbonId}_${idx}`,
        isExteriorArmor: true,
        geoKind: isTatteredEdge ? 'armorWingFin' : seg % 3 === 0 ? 'armorPlateFender' : 'armorPlateWide',
        matKey:
          seg % 6 === 0
            ? 'amberSolarTranslucent'
            : ribbonId % 4 === 0 && su > 0.55
              ? 'carbonStealth'
              : seg % 2 === 0
                ? 'hydraulicBrass'
                : 'nautilusNacrePearl',
        baseScale: isTatteredEdge ? [0.34, 0.18, 0.48] : [0.44, 0.22, 0.42],
        truckPos: altPos,
        truckRot: [0.3, -baseAng, 0],
        mechaPos: mPos,
        mechaRot: [0.38 * Math.sin(su * Math.PI), -swirlAng, side * (0.22 + su * 0.35)],
        window: [0.18 + (ribbonId % 5) * 0.04, 0.88 + (ribbonId % 3) * 0.03],
        hingeArc: [Math.cos(baseAng) * 0.48, -0.32, Math.sin(baseAng) * 0.48],
        beastAnim: makeAnim(gait, 'wing', side, ribbonId % 4, su, [0, 5.2, 0]),
        limbBinding: 'torso',
      };
    });
  };
  addTatteredRobeGroup('grille_abdomen', 0, 4);
  addTatteredRobeGroup('smokestack_shoulders', 4, 5);
  addTatteredRobeGroup('chassis_legs_wings', 9, 5);

  // GROUP 4: six_wheels (360) — Colossal Glowing 3-Armed Yellow Sign Halo rotating ominously behind Hastur!
  col.padGroupToQuota('six_wheels', (idx, needed) => {
    const arm = idx % 3;
    const seg = Math.floor(idx / 3);
    const segCount = Math.max(1, Math.floor(needed / 3));
    const su = seg / Math.max(1, segCount - 1);
    const side: -1 | 1 = arm === 1 ? -1 : 1;

    // Form 1: Compact glowing Yellow Sign hovering vertically & cleanly framed (max y <= 4.45m!)
    const altPos = yellowSignPoint(arm, su, 1.62, 2.45, 0.88);

    // Form 2: Monumental 6.6m-wide Rotating Yellow Sign Sigil Halo floating behind the King in Yellow!
    const mPos = yellowSignPoint(arm, su, 3.25, 4.45, -1.55);

    return {
      name: `HasturYellowSign_${arm}_${idx}`,
      isExteriorArmor: true,
      geoKind: seg % 4 === 0 ? 'armorWingFin' : 'chassisRailBeam',
      matKey: seg < 6 ? 'energonOrange' : seg % 3 === 0 ? 'amberSolarTranslucent' : 'hydraulicBrass',
      baseScale: [0.34, 0.24, 0.26],
      truckPos: altPos,
      truckRot: [0, 0, (arm / 3) * Math.PI * 2 + su * 2.2],
      mechaPos: mPos,
      mechaRot: [0, 0, (arm / 3) * Math.PI * 2 + su * 2.2],
      window: [0.28 + arm * 0.06, 0.94],
      hingeArc: [side * 0.42, 0.36, -0.45],
      beastAnim: makeAnim(gait, 'wing', side, arm, su, [0, 2.45, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Pale Mask-Void Eye (`HasturMaskVoidEye_0`) + 6 Shadowy Pale-Gold Tentacles emerging from the robes!
  for (let h = 0; h < 280; h++) {
    const hu = h / 279;
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;
    const altPos: Vec3 = h === 0 ? [0, 2.45, 0.96] : [side * (0.42 + hu * 0.72), 1.65 + hu * 1.45, 0.62];

    let mPos: Vec3;
    let mRot: Vec3 = [0, 0, 0];
    let geoKind: GeoKind = 'clawToeSegment';
    let matKey: ForgeMaterialKey = h % 3 === 0 ? 'ivoryWhiteClearcoat' : 'carbonStealth';
    let scale: Vec3 = [0.24, 0.24, 0.32];

    if (h === 0) {
      // Eerie pale-cyan staring void-sigil deep inside the faceless hood!
      mPos = [0, 5.42, 0.38];
      geoKind = 'ocularIrisRing';
      matKey = 'opticCyan';
      scale = [0.48, 0.48, 0.48];
    } else {
      // 6 eerie slender skeletal-shadow tentacles reaching outward through the billowing yellow robes!
      const tId = (h - 1) % 6;
      const tSide = tId % 2 === 0 ? -1 : 1;
      const tier = Math.floor(tId / 2);
      const su = Math.floor((h - 1) / 6) / 45;
      const reach = 0.72 + su * 2.85;
      mPos = [
        tSide * reach,
        3.25 + (tier - 1) * 0.92 + Math.sin(su * Math.PI * 2.2 + tId) * 0.42,
        0.45 + Math.sin(su * Math.PI) * 1.45,
      ];
      mRot = [0.3, tSide * 0.65, tSide * (tier - 1) * 0.32];
      geoKind = su > 0.82 ? 'pointedKneeSpire' : 'clawToeSegment';
      matKey = su > 0.85 ? 'hydraulicBrass' : tId % 2 === 0 ? 'carbonStealth' : 'darkGunmetal';
      scale = [0.22 * (1.2 - su * 0.5), 0.22 * (1.2 - su * 0.5), 0.32];
    }

    col.add({
      name: h === 0 ? 'HasturMaskVoidEye_0' : `HasturShadowTendril_${h}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale: scale,
      truckPos: altPos,
      truckRot: [0, 0, 0],
      mechaPos: mPos,
      mechaRot: mRot,
      window: [0.36 + (h % 5) * 0.04, 0.96],
      hingeArc: [side * 0.32, 0.22, 0.42],
      beastAnim: makeAnim(gait, 'head', side, 0, hu, [0, 3.15, 0]),
      limbBinding: 'torso',
    });
  }

  return col.finalize();
}

// ============================================================================
// 4. c_azathoth — 🌌 盲目痴愚 · 阿撒托斯核
// Form 1: Compressed Dark Void Singularity Cocoon crackling with crimson accretion fissures
// Form 2: Amorphous Boiling Nuclear Chaos Core + 4 Jagged Tooth-Lined Radial Maws + 16 Thrashing Plasma Tendrils + 6 Orbiting Outer-God Flutist Drones!
// ============================================================================
function buildAzathoth2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'medusa_pulse';

  const MAW_DIRS: readonly Vec3[] = [
    [0, 0.15, 1],
    [0.95, 0.22, 0.25],
    [-0.95, 0.22, 0.25],
    [0, 0.92, -0.32],
  ];

  // GROUP 1: windshield_matrix (360) — Boiling Asymmetrical Nuclear Chaos Heart (y = 2.6..5.3m)
  col.padGroupToQuota('windshield_matrix', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const [fx, fy, fz] = fibSphere(idx, needed);
    const side: -1 | 1 = fx < 0 ? -1 : 1;

    // Form 1: Dense dark obsidian-crimson gravity egg hovering at y = 2.8m
    const altR = 1.48 + 0.16 * Math.sin(fx * 6 + fy * 6);
    const altPos: Vec3 = [fx * altR, 2.85 + fy * altR, fz * altR];

    // Form 2: Asymmetrical boiling multi-lobed nuclear tumor core
    const lobe = 1.0 + 0.34 * Math.sin(fx * 4.5 + fz * 3.8) + 0.22 * Math.cos(fy * 5.2 - fx * 3.1);
    const r = 1.45 * lobe;
    const mPos: Vec3 = [fx * r, 3.85 + fy * r * 0.96, fz * r];
    const isNuclearFissure = idx < 22;

    return {
      name: `AzathothChaosCore_${idx}`,
      isExteriorArmor: true,
      geoKind: isNuclearFissure ? 'matrixCoreCrystal' : idx % 3 === 0 ? 'armorPlatePauldron' : 'armorPlateFender',
      matKey: isNuclearFissure
        ? idx % 2 === 0
          ? 'energonOrange'
          : 'crimsonOptic'
        : idx % 4 === 0
          ? 'crimsonFlameCoat'
          : idx % 3 === 0
            ? 'venomViolet'
            : 'carbonStealth',
      baseScale: [0.40, 0.34, 0.40],
      truckPos: altPos,
      truckRot: [fx * 1.6, fy * 1.6, fz * 1.6],
      mechaPos: mPos,
      mechaRot: [fx * 2.2, fy * 1.9, fz * 2.1],
      window: [0.14 + (idx % 6) * 0.04, 0.78],
      hingeArc: [fx * 0.4, fy * 0.4, fz * 0.4],
      beastAnim: makeAnim(gait, 'body', side, idx % 4, u, [0, 2.85, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 2: grille_abdomen (420) — 4 Gaping Jagged Bone-Toothed Cosmic Maws erupting around the core!
  col.padGroupToQuota('grille_abdomen', (idx, needed) => {
    const mawId = idx % 4;
    const local = Math.floor(idx / 4);
    const localCount = Math.max(1, Math.floor(needed / 4));
    const lu = local / Math.max(1, localCount - 1);
    const dir = MAW_DIRS[mawId];
    const side: -1 | 1 = dir[0] < 0 ? -1 : 1;

    // Form 1: Sealed crimson-fissure plates clamping the void cocoon
    const [fx, fy, fz] = fibSphere(idx, needed);
    const altPos: Vec3 = [fx * 1.72, 2.85 + fy * 1.72, fz * 1.72];

    // Form 2: Circular gaping jagged tooth-ring facing along MAW_DIRS[mawId]!
    const isFang = local % 3 === 0;
    const ringAng = lu * Math.PI * 2;
    const px = Math.abs(dir[1]) < 0.85 ? -dir[2] : 1;
    const pz = Math.abs(dir[1]) < 0.85 ? dir[0] : 0;
    const pLen = Math.hypot(px, pz) || 1;
    const ux = px / pLen;
    const uz = pz / pLen;
    const vx = -dir[1] * uz;
    const vy = dir[2] * ux - dir[0] * uz;
    const vz = dir[1] * ux;
    const mawR = isFang ? 0.68 : 0.92;
    const depth = isFang ? 1.78 : 1.54;
    const mPos: Vec3 = [
      dir[0] * depth + (ux * Math.cos(ringAng) + vx * Math.sin(ringAng)) * mawR,
      3.85 + dir[1] * depth + vy * Math.sin(ringAng) * mawR,
      dir[2] * depth + (uz * Math.cos(ringAng) + vz * Math.sin(ringAng)) * mawR,
    ];

    return {
      name: `AzathothMaw_${mawId}_${idx}`,
      isExteriorArmor: true,
      geoKind: isFang ? 'pointedKneeSpire' : 'armorPlateTapered',
      matKey: isFang ? 'ivoryWhiteClearcoat' : local % 2 === 0 ? 'crimsonFlameCoat' : 'darkGunmetal',
      baseScale: isFang ? [0.22, 0.36, 0.22] : [0.36, 0.26, 0.34],
      truckPos: altPos,
      truckRot: [fx, fy, fz],
      mechaPos: mPos,
      mechaRot: [dir[1] * 1.1, Math.atan2(dir[0], dir[2]), ringAng],
      window: [0.22 + mawId * 0.05, 0.86],
      hingeArc: [dir[0] * 0.42, dir[1] * 0.42, dir[2] * 0.42],
      beastAnim: makeAnim(gait, 'body', side, mawId, lu, [0, 2.85, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (480) & GROUP 5 (580) — 16 Chaotic Writhing Obsidian-Crimson Plasma Tendrils thrashing in all 3D directions (8.0m span!)
  const addChaosTendrils = (
    group: 'smokestack_shoulders' | 'chassis_legs_wings',
    tStart: number,
    tCount: number
  ) => {
    col.padGroupToQuota(group, (idx, needed) => {
      const localT = idx % tCount;
      const tendrilId = tStart + localT; // 0..15
      const seg = Math.floor(idx / tCount);
      const segCount = Math.max(1, Math.floor(needed / tCount));
      const su = seg / Math.max(1, segCount - 1);
      const [dx, dy, dz] = fibSphere(tendrilId, 16);
      const side: -1 | 1 = dx < 0 ? -1 : 1;

      // Form 1: Tightly coiled swirling black-hole accretion halo rings orbiting the dormant cocoon
      const altAng = su * Math.PI * 2 + (tendrilId / 16) * Math.PI * 2;
      const altR = 2.05 + (tendrilId % 3) * 0.28;
      const altPos: Vec3 = [
        Math.cos(altAng) * altR,
        2.85 + Math.sin(altAng * 2 + tendrilId) * 0.52,
        Math.sin(altAng) * altR,
      ];

      // Form 2: Wild multi-axis whipping cosmic tendrils erupting radially up to 3.9m from core!
      const r = 1.35 + su * 2.65;
      const whip = Math.sin(su * Math.PI * 2.8 + tendrilId * 1.1) * 0.58 * su;
      const mPos: Vec3 = [
        dx * r + Math.cos(tendrilId) * whip,
        Math.max(0.55, 3.85 + dy * r * 0.88 + Math.sin(su * Math.PI * 3 + tendrilId) * 0.42 * su),
        dz * r - Math.sin(tendrilId) * whip,
      ];

      return {
        name: `AzathothTendril_${tendrilId}_${idx}`,
        isExteriorArmor: true,
        geoKind: su > 0.80 ? 'pointedKneeSpire' : seg % 4 === 0 ? 'armorWingFin' : 'clawToeSegment',
        matKey:
          su > 0.85 && tendrilId < 8
            ? 'crimsonFlameCoat'
            : seg % 4 === 0
              ? 'venomViolet'
              : seg % 2 === 0
                ? 'carbonStealth'
                : 'darkGunmetal',
        baseScale: [0.30 * (1.25 - su * 0.55), 0.26 * (1.25 - su * 0.55), 0.36 * (1.25 - su * 0.55)],
        truckPos: altPos,
        truckRot: [0, -altAng, 0],
        mechaPos: mPos,
        mechaRot: [dy * 1.2 + whip, Math.atan2(dx, dz), whip],
        window: [0.20 + (tendrilId % 6) * 0.04, 0.90],
        hingeArc: [dx * 0.55, dy * 0.45, dz * 0.55],
        beastAnim: makeAnim(gait, 'tail', side, tendrilId % 4, su, [0, 2.85, 0]),
        limbBinding: 'torso',
      };
    });
  };
  addChaosTendrils('smokestack_shoulders', 0, 8);
  addChaosTendrils('chassis_legs_wings', 8, 8);

  // GROUP 4: six_wheels (360) — 6 Detached Orbiting Amorphous Outer-God Flutist Drones piping mad melodies around Azathoth!
  col.padGroupToQuota('six_wheels', (idx, needed) => {
    const flutistId = idx % 6;
    const local = Math.floor(idx / 6);
    const localCount = Math.max(1, Math.floor(needed / 6));
    const lu = local / Math.max(1, localCount - 1);
    const ang = (flutistId / 6) * Math.PI * 2;
    const side: -1 | 1 = Math.cos(ang) < 0 ? -1 : 1;

    // Form 1: 6 Silent Bone-Flute Pylons hovering upright around the dormant void cocoon
    const altPos: Vec3 = [
      Math.cos(ang) * 2.65,
      1.65 + lu * 2.45,
      Math.sin(ang) * 2.65,
    ];

    // Form 2: 6 Orbiting Hooded Eldritch Flutists (orb-body + long golden cosmic pipe pointing toward Azathoth!)
    const orbitR = 3.55;
    const fx0 = Math.cos(ang) * orbitR;
    const fy0 = 3.85 + Math.sin(ang * 2) * 1.45;
    const fz0 = Math.sin(ang) * orbitR * 0.72;
    const isFlutePipe = local >= Math.floor(localCount * 0.6);
    let mPos: Vec3;
    if (isFlutePipe) {
      const pu = (local - Math.floor(localCount * 0.6)) / Math.max(1, localCount - Math.floor(localCount * 0.6));
      // Flute pipe extending inward toward Azathoth's nuclear heart!
      mPos = [fx0 * (1 - pu * 0.28), fy0 - pu * 0.15, fz0 * (1 - pu * 0.28)];
    } else {
      const [bx, by, bz] = fibSphere(local, Math.floor(localCount * 0.6));
      mPos = [fx0 + bx * 0.42, fy0 + by * 0.56, fz0 + bz * 0.42];
    }

    return {
      name: `AzathothFlutist_${flutistId}_${idx}`,
      isExteriorArmor: true,
      geoKind: isFlutePipe ? 'smokestackPipe' : 'armorPlatePauldron',
      matKey: isFlutePipe ? 'hydraulicBrass' : flutistId % 2 === 0 ? 'nautilusNacrePearl' : 'venomViolet',
      baseScale: isFlutePipe ? [0.16, 0.34, 0.16] : [0.24, 0.28, 0.24],
      truckPos: altPos,
      truckRot: [0, -ang, 0],
      mechaPos: mPos,
      mechaRot: [0.3, -ang + Math.PI * 0.5, 0.2],
      window: [0.30 + flutistId * 0.04, 0.94],
      hingeArc: [Math.cos(ang) * 0.4, 0.28, Math.sin(ang) * 0.4],
      beastAnim: makeAnim(gait, 'wing', side, flutistId % 4, lu, [0, 2.85, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Blind Idiot Singularity Core (`AzathothNuclearEye_0`) + Radial Nuclear Flare Spikes!
  for (let h = 0; h < 280; h++) {
    const hu = h / 279;
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;
    const [fx, fy, fz] = fibSphere(h, 280);
    const altPos: Vec3 = h === 0 ? [0, 2.85, 1.68] : [fx * 1.56, 2.85 + fy * 1.56, fz * 1.56];

    let mPos: Vec3;
    let geoKind: GeoKind = 'energonBlade';
    let matKey: ForgeMaterialKey = h % 3 === 0 ? 'crimsonFlameCoat' : 'hydraulicBrass';
    let scale: Vec3 = [0.22, 0.22, 0.38];

    if (h === 0) {
      mPos = [0, 3.85, 1.82];
      geoKind = 'ocularIrisRing';
      matKey = 'crimsonOptic';
      scale = [0.60, 0.60, 0.60];
    } else {
      const spikeId = h % 14;
      const su = Math.floor(h / 14) / 19;
      const [sx, sy, sz] = fibSphere(spikeId, 14);
      const r = 1.25 + su * 1.75;
      mPos = [sx * r, 3.85 + sy * r, sz * r];
      matKey = h < 12 ? 'energonOrange' : spikeId % 2 === 0 ? 'crimsonFlameCoat' : 'venomViolet';
      scale = [0.20, 0.20, 0.34];
    }

    col.add({
      name: h === 0 ? 'AzathothNuclearEye_0' : `AzathothFlareSpike_${h}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale: scale,
      truckPos: altPos,
      truckRot: [fx, fy, fz],
      mechaPos: mPos,
      mechaRot: [fy * 1.2, Math.atan2(fx, fz), 0],
      window: [0.38 + (h % 5) * 0.04, 0.98],
      hingeArc: [side * 0.30, 0.30, 0.30],
      beastAnim: makeAnim(gait, 'head', side, 0, hu, [0, 2.85, 0]),
      limbBinding: 'torso',
    });
  }

  return col.finalize();
}

// ============================================================================
// 5. c_nyarlathotep — 🩸 血舌伏行 · 奈亚拉托提普
// Form 1: Floating Black Pharaoh Obsidian-Gold Pyramid Sarcophagus crackling with crimson fissures
// Form 2: Iconic Headless Bloody-Tongue Avatar (Colossal 4.2m Glistening Crimson Whip-Tongue erupting from headless torso + 3 Asymmetric Spindly Tripod Stilt-Legs + 4 Golden-Obsidian Flank Blade-Tendrils!)
// ============================================================================
function buildNyarlathotep2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'crustacean_scuttle';

  // GROUP 1 (360) & GROUP 2 (420) — COLOSSAL 4.2m HEADLESS BLOODY TONGUE erupting upward & whipping overhead (y = 3.8..7.55m)!
  const addBloodyTongueGroup = (
    group: 'windshield_matrix' | 'grille_abdomen',
    isSpinalRidge: boolean
  ) => {
    col.padGroupToQuota(group, (idx, needed) => {
      const ringPts = 10;
      const ringIdx = idx % ringPts;
      const seg = Math.floor(idx / ringPts);
      const segCount = Math.max(1, Math.floor(needed / ringPts));
      const su = seg / Math.max(1, segCount - 1);
      const ringAng = (ringIdx / ringPts) * Math.PI * 2;
      const side: -1 | 1 = Math.cos(ringAng) < 0 ? -1 : 1;

      // Form 1: Sleek Black Pharaoh Obsidian Pyramid-Sarcophagus Upper Spire (y = 2.6..6.2m)
      const pyrFace = idx % 4;
      const pAng = (pyrFace / 4) * Math.PI * 2 + Math.PI * 0.25;
      const pyrR = (1.0 - su * 0.85) * (isSpinalRidge ? 1.25 : 1.05);
      const altPos: Vec3 = [
        Math.cos(pAng) * pyrR + Math.sin(ringAng) * 0.14,
        2.45 + su * 3.65,
        Math.sin(pAng) * pyrR,
      ];

      // Form 2: Iconic Towering Headless Bloody-Tongue Tentacle arching HIGH overhead (y = 3.7..7.55m) and curving forward like a roaring crimson whip!
      const archY = 3.72 + Math.sin(su * Math.PI * 0.82) * 3.75;
      const archZ = -0.35 - Math.sin(su * Math.PI * 0.55) * 1.15 + Math.pow(su, 1.8) * 3.35;
      const archX = Math.sin(su * Math.PI * 1.85) * 0.62;
      const tongueR = (0.58 - su * 0.38) * (isSpinalRidge ? 1.12 : 0.92);
      const mPos: Vec3 = [
        archX + Math.cos(ringAng) * tongueR,
        archY + Math.sin(ringAng) * tongueR * 0.72,
        archZ + Math.sin(ringAng) * tongueR * 0.72,
      ];
      const isBloodBarb = isSpinalRidge && ringIdx === 0 && seg % 2 === 0;

      return {
        name: `NyarBloodyTongue_${isSpinalRidge ? 'R' : 'C'}_${idx}`,
        isExteriorArmor: true,
        geoKind: isBloodBarb ? 'pointedKneeSpire' : seg % 3 === 0 ? 'armorPlatePauldron' : 'clawToeSegment',
        matKey: isBloodBarb
          ? 'hydraulicBrass'
          : seg % 5 === 0
            ? 'venomViolet'
            : 'crimsonFlameCoat',
        baseScale: isBloodBarb ? [0.24, 0.42, 0.24] : [0.38 * (1.15 - su * 0.45), 0.30, 0.38 * (1.15 - su * 0.45)],
        truckPos: altPos,
        truckRot: [0, pAng, 0],
        mechaPos: mPos,
        mechaRot: [su * 1.8 - 0.5, 0, ringAng * 0.35],
        window: [0.14 + (seg % 6) * 0.04, 0.82 + (seg % 4) * 0.04],
        hingeArc: [side * 0.30, 0.55, 0.42],
        beastAnim: makeAnim(gait, 'head', side, 0, su, [0, 3.7, -0.35]),
        limbBinding: 'torso',
      };
    });
  };
  addBloodyTongueGroup('windshield_matrix', false);
  addBloodyTongueGroup('grille_abdomen', true);

  // GROUP 3: smokestack_shoulders (480) — Ribbed Obsidian Carapace & 4 Jagged Golden-Obsidian Blade-Tendrils fanning from the headless shoulders!
  col.padGroupToQuota('smokestack_shoulders', (idx, needed) => {
    const bladeId = idx % 4;
    const seg = Math.floor(idx / 4);
    const segCount = Math.max(1, Math.floor(needed / 4));
    const su = seg / Math.max(1, segCount - 1);
    const side: -1 | 1 = bladeId % 2 === 0 ? -1 : 1;
    const tier = Math.floor(bladeId / 2); // 0 = upper scythes, 1 = lower hooks

    // Form 1: Engraved gold-trim Pharaoh sarcophagus wing-flanges
    const altPos: Vec3 = [
      side * (1.12 + su * 0.48),
      1.15 + su * 2.85 + tier * 0.35,
      (tier === 0 ? 0.55 : -0.55),
    ];

    // Form 2: 4 Jagged Swept Obsidian-Gold Scythe-Tendrils arching dramatically outward (7.2m span!)
    const reach = 0.88 + su * 2.75;
    const archY = 3.55 + (tier === 0 ? 1.15 : -0.45) * Math.sin(su * Math.PI * 0.85) + (tier === 0 ? su * 0.65 : -su * 0.55);
    const mPos: Vec3 = [
      side * reach,
      Math.max(1.25, archY),
      0.25 + Math.sin(su * Math.PI) * (tier === 0 ? 1.25 : 0.75) - tier * 0.55,
    ];

    return {
      name: `NyarBladeTendril_${bladeId}_${idx}`,
      isExteriorArmor: true,
      geoKind: su > 0.72 ? 'energonBlade' : seg % 3 === 0 ? 'armorWingFin' : 'armorPlateTapered',
      matKey: su > 0.78 ? 'hydraulicBrass' : seg % 4 === 0 ? 'crimsonFlameCoat' : 'carbonStealth',
      baseScale: [0.34, 0.24, 0.44],
      truckPos: altPos,
      truckRot: [0, side * 0.35, 0],
      mechaPos: mPos,
      mechaRot: [0.22, side * (0.45 - su * 0.55), side * (tier === 0 ? 0.42 : -0.32)],
      window: [0.22 + bladeId * 0.05, 0.88],
      hingeArc: [side * 0.52, 0.36, 0.32],
      beastAnim: makeAnim(gait, 'pincer', side, tier, su, [side * 0.9, 3.55, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 4 (360) & GROUP 5 (580) — 3 ASYMMETRIC SPINDLY TRIPOD STILT-LEGS (120° radial tripod — ZERO bipedal human legs!)
  const addTripodStilts = (
    group: 'six_wheels' | 'chassis_legs_wings',
    isArmorPlating: boolean
  ) => {
    col.padGroupToQuota(group, (idx, needed) => {
      const legId = idx % 3; // 3-legged tripod radial symmetry (0°, 120°, 240°)!
      const seg = Math.floor(idx / 3);
      const segCount = Math.max(1, Math.floor(needed / 3));
      const su = seg / Math.max(1, segCount - 1);
      const legAng = (legId / 3) * Math.PI * 2 + Math.PI / 6;
      const side: -1 | 1 = Math.cos(legAng) < 0 ? -1 : 1;

      // Form 1: Floating obsidian base dais beneath the Pharaoh sarcophagus (y = 0.35..2.4m)
      const altR = 1.48 - su * 0.42;
      const altPos: Vec3 = [
        Math.cos(legAng + su * 0.5) * altR,
        0.42 + su * 1.95,
        Math.sin(legAng + su * 0.5) * altR,
      ];

      // Form 2: 3 Spindly Reverse-Jointed Eldritch Tripod Stilts (hip at y=3.65m -> high knee peak at y=4.15m -> razor needle tip at y=0.22m!)
      let r: number;
      let y: number;
      if (su < 0.35) {
        const u1 = su / 0.35;
        r = 0.72 + u1 * 1.48;
        y = 3.55 + Math.sin(u1 * Math.PI * 0.5) * 0.65;
      } else {
        const u2 = (su - 0.35) / 0.65;
        r = 2.20 + u2 * 0.95;
        y = 4.20 - Math.pow(u2, 1.15) * 3.96;
      }
      const jitter = isArmorPlating ? 0.14 : -0.06;
      const mPos: Vec3 = [
        Math.cos(legAng) * (r + jitter),
        Math.max(0.22, y),
        Math.sin(legAng) * (r + jitter),
      ];

      return {
        name: `NyarTripodLeg_${legId}_${idx}`,
        isExteriorArmor: true,
        geoKind: su > 0.78 ? 'pointedKneeSpire' : isArmorPlating ? 'armorPlateTapered' : 'hydraulicOuterBarrel',
        matKey: seg % 5 === 0 ? 'hydraulicBrass' : seg % 4 === 0 ? 'crimsonFlameCoat' : 'carbonStealth',
        baseScale: [0.30 * (1.2 - su * 0.5), 0.32, 0.30 * (1.2 - su * 0.5)],
        truckPos: altPos,
        truckRot: [0, -legAng, 0],
        mechaPos: mPos,
        mechaRot: [Math.sin(legAng) * 0.45, -legAng, Math.cos(legAng) * -0.45],
        window: [0.20 + legId * 0.06, 0.90],
        hingeArc: [Math.cos(legAng) * 0.45, -0.35, Math.sin(legAng) * 0.45],
        beastAnim: makeAnim(gait, 'leg', side, legId, su, [Math.cos(legAng) * 0.8, 3.55, Math.sin(legAng) * 0.8]),
        limbBinding: 'torso',
      };
    });
  };
  addTripodStilts('six_wheels', false);
  addTripodStilts('chassis_legs_wings', true);

  // GROUP 6: commander_head_weapons (280) — Split Chest-Ribcage Arcane Eye (`NyarChestEye_0`) + Pharaoh Gold Collar Rings!
  for (let h = 0; h < 280; h++) {
    const hu = h / 279;
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;
    const altPos: Vec3 = h === 0 ? [0, 3.45, 1.08] : [side * (0.28 + (h % 5) * 0.14), 2.55 + hu * 2.15, 0.88];

    let mPos: Vec3;
    let mRot: Vec3 = [0, 0, 0];
    let geoKind: GeoKind = 'armorPlateTapered';
    let matKey: ForgeMaterialKey = h % 3 === 0 ? 'hydraulicBrass' : 'darkGunmetal';
    let scale: Vec3 = [0.28, 0.24, 0.30];

    if (h === 0) {
      // Single blazing crimson-gold arcane eye staring out from the split headless chest-maw!
      mPos = [0, 3.42, 0.92];
      geoKind = 'ocularIrisRing';
      matKey = 'crimsonOptic';
      scale = [0.58, 0.58, 0.58];
    } else if (h < 140) {
      // Split obsidian-gold Pharaoh ribcage flanking the chest eye
      const rib = h % 7;
      const ru = Math.floor(h / 7) / 19;
      mPos = [
        side * (0.35 + Math.sin(ru * Math.PI) * 0.72),
        2.45 + (rib / 6) * 1.55,
        0.18 + Math.cos(ru * Math.PI * 0.5) * 0.78,
      ];
      mRot = [0.15, side * 0.45, side * -0.22];
      geoKind = 'chassisRailBeam';
      matKey = rib % 2 === 0 ? 'hydraulicBrass' : 'carbonStealth';
      scale = [0.24, 0.20, 0.34];
    } else {
      // Floating shattered golden Egyptian cartouche halo around the base of the Bloody Tongue!
      const ku = (h - 140) / 139;
      const ang = ku * Math.PI * 2;
      const r = 1.42 + (h % 3) * 0.14;
      mPos = [Math.cos(ang) * r, 3.92 + Math.sin(ang * 2) * 0.22, Math.sin(ang) * r];
      mRot = [0.3, -ang, 0];
      geoKind = h % 5 === 0 ? 'matrixTurbineRing' : 'armorWingFin';
      matKey = h < 152 ? 'energonOrange' : h % 2 === 0 ? 'hydraulicBrass' : 'crimsonFlameCoat';
      scale = [0.26, 0.22, 0.28];
    }

    col.add({
      name: h === 0 ? 'NyarChestEye_0' : `NyarPharaohRib_${h}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale: scale,
      truckPos: altPos,
      truckRot: [0, 0, 0],
      mechaPos: mPos,
      mechaRot: mRot,
      window: [0.36 + (h % 5) * 0.04, 0.96],
      hingeArc: [side * 0.26, 0.24, 0.36],
      beastAnim: makeAnim(gait, 'head', side, 0, hu, [0, 3.45, 0]),
      limbBinding: 'torso',
    });
  }

  return col.finalize();
}

export function buildEldritchCthulhu2480(charId: EldritchCthulhuId): FullForgePartBlueprint[] {
  switch (charId) {
    case 'c_cthulhu':
      return buildCthulhu2480();
    case 'c_yog_sothoth':
      return buildYogSothoth2480();
    case 'c_hastur':
      return buildHastur2480();
    case 'c_azathoth':
      return buildAzathoth2480();
    case 'c_nyarlathotep':
      return buildNyarlathotep2480();
  }
}
