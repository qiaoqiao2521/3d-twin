import { pandaMountBlueprint } from './pandaRoleBody';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { SCULPTED_FACE_UNIT, type ForgeMaterialKey } from './forgeGeometriesAndMaterials';
import type { ForgeGeoKind, FullForgePartBlueprint } from './forgeAssembly514';
import type { BeastGaitFamily } from './beastLocomotion';
import { createCollector } from './forgeCharacters';

function sampleLimb3(
  u: number,
  p0: [number, number, number],
  p1: [number, number, number],
  p2: [number, number, number],
  p3: [number, number, number]
): { pos: [number, number, number]; pitch: number } {
  let a: [number, number, number];
  let b: [number, number, number];
  let t: number;
  if (u < 0.38) {
    a = p0;
    b = p1;
    t = u / 0.38;
  } else if (u < 0.74) {
    a = p1;
    b = p2;
    t = (u - 0.38) / 0.36;
  } else {
    a = p2;
    b = p3;
    t = (u - 0.74) / 0.26;
  }
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  return {
    pos: [a[0] + dx * t, a[1] + dy * t, a[2] + dz * t],
    pitch: Math.atan2(dz, -dy + 1e-5),
  };
}

// ============================================================================
// 1. MECHANIZED SILVERBACK GORILLA (`b_chimp` — Knuckle-Walking Silverback Ape <-> Inverted Kong Siege Brawler)
// ============================================================================
type ChimpFaceVec = [number, number, number];
type ChimpFacePiece = {
  label: string;
  geo: ForgeGeoKind;
  mat: ForgeMaterialKey;
  dimensions: ChimpFaceVec;
  offset: ChimpFaceVec;
  robotOffset?: ChimpFaceVec;
  rot?: ChimpFaceVec;
  jaw?: boolean;
};

function buildChimpFacePieces(): ChimpFacePiece[] {
  const pieces: ChimpFacePiece[] = [
    { label: 'NeckRoot', geo: 'sculptedHeadShell', mat: 'darkGunmetal',
      dimensions: [.69,.50,.79], offset: [0,-.23,-.25], robotOffset: [0,-.27,-.26] },
    { label: 'Cranium', geo: 'sculptedHeadShell', mat: 'darkGunmetal',
      dimensions: [.89,.79,.77], offset: [0,.075,-.095] },
    { label: 'Forehead', geo: 'sculptedFacePlate', mat: 'darkGunmetal',
      dimensions: [.61,.31,.30], offset: [0,.21,.17], robotOffset: [0,.17,.16], rot: [-.31,0,0] },
    { label: 'Midface', geo: 'sculptedHeadShell', mat: 'gorillaGraphite',
      dimensions: [.66,.43,.36], offset: [0,-.055,.25], robotOffset: [0,-.08,.22] },
    { label: 'Bridge', geo: 'sculptedFacePlate', mat: 'darkGunmetal',
      dimensions: [.23,.18,.19], offset: [0,-.015,.46], rot: [-.19,0,0] },
    { label: 'NosePad', geo: 'sculptedFacePlate', mat: 'carbonStealth',
      dimensions: [.338,.13,.16], offset: [0,-.099,.488], robotOffset: [0,-.13,.38] },
    { label: 'Muzzle', geo: 'sculptedHeadShell', mat: 'gorillaGraphite',
      dimensions: [.59,.255,.39], offset: [0,-.186,.345], robotOffset: [0,-.193,.29] },
    { label: 'MouthInset', geo: 'sculptedSlotInsert', mat: 'carbonStealth',
      dimensions: [.457,.029,.095], offset: [0,-.234,.53], robotOffset: [0,-.249,.447] },
    { label: 'Mandible', geo: 'sculptedFacePlate', mat: 'darkGunmetal',
      dimensions: [.55,.19,.36], offset: [0,-.302,.343], robotOffset: [0,-.32,.268], jaw: true },
    { label: 'ChinGuard', geo: 'sculptedHeadShell', mat: 'gorillaGraphite',
      dimensions: [.334,.105,.133], offset: [0,-.347,.472], jaw: true },
  ];
  for (const side of [-1, 1] as const) {
    const tag = side < 0 ? 'L' : 'R';
    pieces.push(
      { label: 'Brow' + tag, geo: 'sculptedFacePlate', mat: 'gorillaGraphite',
        dimensions: [.318,.117,.21], offset: [.183*side,.115,.356], robotOffset: [.152*side,.094,.37], rot: [0,-side*.14,side*.17] },
      { label: 'Socket' + tag, geo: 'sculptedRoundInsert', mat: 'carbonStealth',
        dimensions: [.22,.142,.075], offset: [.203*side,.034,.403], robotOffset: [.155*side,.022,.445] },
      { label: 'AmberLens' + tag, geo: 'sculptedHeadShell', mat: 'energonOrange',
        dimensions: [.117,.059,.04], offset: [.205*side,.036,.449], robotOffset: [.154*side,.024,.488] },
      { label: 'Cheek' + tag, geo: 'sculptedFacePlate', mat: 'gorillaGraphite',
        dimensions: [.218,.217,.174], offset: [.289*side,-.075,.274], robotOffset: [.263*side,-.090,.307], rot: [0,side*.26,-side*.21] },
      { label: 'Ear' + tag, geo: 'sculptedRoundInsert', mat: 'darkGunmetal',
        dimensions: [.15,.17,.146], offset: [.405*side,-.025,-.048], rot: [0, side * 0.42, 0] },
      { label: 'EarInset' + tag, geo: 'sculptedRoundInsert', mat: 'carbonStealth',
        dimensions: [.087,.10,.038], offset: [.443*side,-.023,.006], rot: [0, side * 0.42, 0] },
      { label: 'Nostril' + tag, geo: 'sculptedRoundInsert', mat: 'darkGunmetal',
        dimensions: [.078,.037,.032], offset: [.092*side,-.106,.574], robotOffset: [.092*side,-.138,.46], rot: [0, 0, side * 0.17] },
      { label: 'Fang' + tag, geo: 'sculptedSlotInsert', mat: 'brushedTitanium',
        dimensions: [.032,.036,.04], offset: [.18*side,-.258,.50], robotOffset: [.185*side,-.271,.43], rot: [0.09, 0, side * 0.10], jaw: true },
    );
  }
  return pieces;
}

export function buildChimp2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'primate_knuckle';
  const facePieces = buildChimpFacePieces();

  // GROUP 1 (`windshield_matrix`, 360): `捶胸厚膛·雷鸣反应鼓`
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    if (idx >= 94 && idx < 98) {
      // The paired thoracic cross-members meet on the centerline, and carry both
      // shoulder saddles. These are existing conserved chest slots, not extra meshes.
      const k = idx - 94;
      const isLower = k >= 2;
      return {
        name: `ChimpThunderChestDrum_InnerBridge_${i}`,
        isExteriorArmor: false,
        geoKind: 'solidInnerHull',
        matKey: k % 2 === 0 ? 'darkGunmetal' : 'brushedTitanium',
        baseScale: isLower ? [1.18,1.23,1.33] : [1.53,1.15,1.48],
        truckPos: [side * 0.30, isLower ? 1.13 : 1.49, isLower ? -0.38 : 0.53],
        truckRot: [0.08, 0, 0],
        mechaPos: [side * (isLower ? 0.22 : 0.43), isLower ? 2.78 + (k%2)*.22 : 3.74+k*.24,
          isLower ? -0.28 : -0.08],
        mechaRot: [0, 0, 0],
        window: [0.16, 0.78],
        hingeArc: [0, 0.32, 0.24],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0, pivot: [0, 1.38, 0.36] },
        limbBinding: 'torso',
      };
    }
    if (idx < 110) {
      const u = idx / 110;
      const ring = idx % 10;
      const ang = (ring / 10) * Math.PI * 2;
      const rad = 0.52 + Math.sin(u * Math.PI) * 0.16;
      const matKey: ForgeMaterialKey =
        idx >= 102
          ? 'energonOrange'
          : idx % 3 === 0
            ? 'silverClearcoat'
            : idx % 2 === 0
              ? 'darkGunmetal'
              : 'carbonStealth';
      const geoKind: ForgeGeoKind =
        idx >= 102 ? 'matrixCoreCrystal' : idx % 4 === 0 ? 'planetaryGear' : 'armorPlateWide';
      return {
        name: `ChimpThunderChestDrum_${i}`,
        isExteriorArmor: idx < 102,
        geoKind,
        matKey,
        baseScale: [0.34, 0.30, 0.36],
        truckPos: [
          side * (0.20 + Math.abs(Math.cos(ang)) * rad * 0.72),
          Math.max(0.32, 1.38 + Math.sin(ang) * rad * 0.68 - u * 0.18),
          0.92 - u * 1.18,
        ],
        truckRot: [0.24, 0, side * 0.14],
        mechaPos: [
          side * (0.22 + Math.abs(Math.cos(ang)) * 0.68),
          3.48 + Math.sin(ang) * 0.44,
          0.32 + Math.sin(ang) * 0.34,
        ],
        mechaRot: [0.08, side * 0.14, 0],
        window: [0.16, 0.78],
        hingeArc: [0, 0.32, 0.24],
        spinRole: i === 0 ? 'matrix_ring_inner' : undefined,
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.38, 0.36] },
        limbBinding: 'torso',
      };
    }
    // Sealed 360° Kong waist & pelvic hydraulic cylinder girdle (`y = 2.34..2.90`)
    const wIdx = idx - 110; // 0..69
    const uW = wIdx / 70;
    const ang = (wIdx % 14) * ((Math.PI * 2) / 14);
    return {
      name: `ChimpPelvicGirdle_${i}`,
      isExteriorArmor: wIdx % 2 === 0,
      geoKind: wIdx % 2 === 0 ? 'planetaryGear' : 'armorPlateTapered',
      matKey: wIdx%5===0?'gorillaSaddleSteel':wIdx%2===0?'gorillaGraphite':'darkGunmetal',
      baseScale: [0.32, 0.28, 0.32],
      truckPos: [
        side * (0.18 + Math.abs(Math.cos(ang)) * 0.44),
        Math.max(0.32, 1.14 + Math.sin(ang) * 0.32),
        -0.36 - uW * 0.68,
      ],
      truckRot: [0.18, 0, 0],
      mechaPos: [
        side * (0.16 + Math.abs(Math.cos(ang)) * 0.46),
        2.34 + uW * 0.56,
        Math.sin(ang) * 0.36,
      ],
      mechaRot: [0, ang * 0.25, 0],
      window: [0.18, 0.80],
      hingeArc: [0, 0.26, 0.18],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.65 + uW * 0.35, pivot: [0, 1.14, -0.58] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `指节液压·震荡冲锤`
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 210;
    const limb = sampleLimb3(
      0.38 + u * 0.52,
      [side * 0.72, 1.56, 0.78],
      [side * 0.82, 1.02, 0.44],
      [side * 0.78, 0.52, 0.96],
      [side * 0.74, 0.22, 1.24]
    );
    const ring = idx % 7;
    const ang = (ring / 7) * Math.PI * 2;
    const matKey: ForgeMaterialKey =
      idx >= 202
        ? 'energonOrange'
        : idx % 3 === 0
          ? 'hydraulicBrass'
          : idx % 2 === 0
            ? 'darkGunmetal'
            : 'carbonStealth';
    const geoKind: ForgeGeoKind =
      idx % 3 === 0 ? 'hydraulicOuterBarrel' : idx % 2 === 0 ? 'hydraulicInnerRod' : 'armorPlateShin';
    return {
      name: `ChimpKnucklePiston_${i}`,
      isExteriorArmor: idx % 2 === 1,
      geoKind,
      matKey,
      baseScale: [0.30, 0.34, 0.30],
      truckPos: [
        limb.pos[0] + Math.cos(ang) * 0.20,
        Math.max(.31+.218*Math.max(0,(u-.72)/.28),limb.pos[1]+.14*u**4),
        limb.pos[2] + Math.sin(ang) * 0.20,
      ],
      truckRot: [limb.pitch, 0, side * 0.10],
      mechaPos: [
        side * (1.28 + Math.cos(ang) * 0.26),
        2.45 - u * 1.48,
        0.24 + Math.sin(ang) * 0.26 + u * 0.18,
      ],
      mechaRot: [-0.18, 0, side * -0.12],
      window: [0.22, 0.86],
      hingeArc: [side * 0.32, 0.28, 0.18],
      beastAnim: {
        gait,
        role: 'foreleg',
        side,
        limbIndex: side < 0 ? 0 : 1,
        segU: 0.4 + u * 0.55,
        pivot: [side * 0.72, 1.56, 0.78],
      },
      limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `撑地巨臂·过膝攻城重拳` (`minKongArmY < 0.78`)
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const limb = sampleLimb3(
      u,
      [side * 0.72, 1.58, 0.78],
      [side * 0.84, 1.04, 0.42],
      [side * 0.78, 0.50, 0.98],
      [side * 0.74, 0.20, 1.28]
    );
    const ring = idx % 8;
    const ang = (ring / 8) * Math.PI * 2;
    const rad = u < 0.42 ? 0.28 : 0.34;
    const mechaArmY = 3.92 - u * 3.44; // reaches 0.48m (< 0.78m!)
    const matKey: ForgeMaterialKey =
      idx%7===0
        ? 'gorillaSaddleSteel'
        : idx % 3 === 0
          ? 'darkGunmetal'
          : idx % 2 === 0
            ? 'carbonStealth'
            : 'hydraulicBrass';
    return {
      name: `ChimpMegaArm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx % 3 === 0 ? 'armorPlatePauldron' : 'hydraulicOuterBarrel',
      matKey,
      baseScale: [0.34, 0.36, 0.34],
      truckPos: [
        limb.pos[0] + Math.cos(ang) * rad,
        Math.max(.31+.148*Math.max(0,(u-.72)/.28),limb.pos[1]+.14*u**4),
        limb.pos[2] + Math.sin(ang) * rad,
      ],
      truckRot: [limb.pitch, 0, side * 0.12],
      mechaPos: [
        side * (1.22 + u * 0.22 + Math.cos(ang) * rad),
        mechaArmY,
        0.16 + u * 0.26 + Math.sin(ang) * rad,
      ],
      mechaRot: [-0.14 - u * 0.12, 0, side * -0.10],
      window: [0.20, 0.88],
      hingeArc: [side * 0.36, 0.30, 0.18],
      beastAnim: {
        gait,
        role: 'foreleg',
        side,
        limbIndex: side < 0 ? 0 : 1,
        segU: u,
        pivot: [side * 0.72, 1.58, 0.78],
      },
      limbBinding: u < 0.45 ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `银背装甲·重型肩驼峰` (Zero wheels! `maxShoulderHumpY > maxHelmY + 0.12`)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    if (idx < 4) {
      const k = idx;
      // Load path from upper arm through the empty bay into the rising pauldron.
      // The outer silver silhouette stays unchanged.
      return {
        name: `ChimpSilverbackHump_ShoulderSaddle_${i}`,
        isExteriorArmor: true,
        geoKind: 'solidInnerHull',
        matKey: k === 1 ? 'brushedTitanium' : 'darkGunmetal',
        baseScale: k === 0 ? [1.26, 0.81, 1.25] : [0.94, 1.04, 1.19],
        truckPos: [side * (0.47 + k * 0.072), 1.53 + (k % 2) * 0.15, 0.58 - k * 0.12],
        truckRot: [0.16, 0, side * 0.09],
        mechaPos: [side * (k===0?.82:1.10), 3.86+k*.25, k<2?.16:.02],
        mechaRot: [0, 0, side * -0.13],
        window: [0.22, 0.86],
        hingeArc: [side * 0.28, 0.38, -0.20],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.56, 0.12] },
        limbBinding: side < 0 ? 'arm_l' : 'arm_r',
      };
    }
    const ring = idx % 9;
    const ang = (ring / 9) * Math.PI;
    const matKey: ForgeMaterialKey =
      ring>=2&&ring<=7?'gorillaSaddleSteel':idx%2===0?'gorillaGraphite':'darkGunmetal';
    return {
      name: `ChimpSilverbackHump_${i}`,
      isExteriorArmor: true,
      geoKind: idx % 3 === 0 ? 'armorPlatePauldron' : 'armorPlateWide',
      matKey,
      baseScale: [0.36, 0.32, 0.38],
      truckPos: [
        side * (0.24 + Math.cos(ang) * 0.42),
        Math.max(0.45, 1.62 + Math.sin(ang) * 0.38 - u * 0.34),
        0.64 - u * 1.35,
      ],
      truckRot: [0.22, 0, side * 0.18],
      mechaPos: [
        side * (0.62 + u * 0.68),
        4.26 + Math.sin(u * Math.PI) * 0.82, // peaks at 5.08m (> 4.42 + 0.12!)
        -0.12 - Math.cos(ang) * 0.28,
      ],
      mechaRot: [-0.16, side * 0.18, side * 0.22],
      window: [0.22, 0.86],
      hingeArc: [side * 0.28, 0.38, -0.20],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.56, 0.12] },
      limbBinding: side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `抓地短腿·千斤顶战足`
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;
    const limb = sampleLimb3(
      u,
      [side * 0.58, 1.12, -0.82],
      [side * 0.64, 0.72, -0.36],
      [side * 0.62, 0.40, -1.04],
      [side * 0.60, 0.18, -0.62]
    );
    const ring = idx % 8;
    const ang = (ring / 8) * Math.PI * 2;
    const rad = u > 0.80 ? 0.30 : 0.24;
    const mechaLegY = 2.48 - u * 2.30;
    // Seat the outer hydraulic strip inside the adjacent shin mounts, rather
    // than letting its hardware form a separate hairline strip beside the leg.
    const hydraulicSeat = ring === 7 && u <= 0.82 ? 0.046 : 0;
    return {
      name: `ChimpJackFootLeg_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: u > 0.82 ? 'armorPlateBoot' : idx % 2 === 0 ? 'armorPlateShin' : 'hydraulicOuterBarrel',
      matKey: idx % 3 === 0 ? 'darkGunmetal' : idx % 2 === 0 ? 'carbonStealth' : 'silverClearcoat',
      baseScale: [0.32, 0.30, 0.34],
      truckPos: [
        limb.pos[0] + Math.cos(ang) * rad,
        Math.max(0.16, limb.pos[1]),
        limb.pos[2] + Math.sin(ang) * rad,
      ],
      truckRot: [limb.pitch, 0, 0],
      mechaPos: [
        side * (0.72 + u * 0.24 + Math.cos(ang) * rad - hydraulicSeat),
        mechaLegY,
        (u > 0.82 ? 0.22 : 0.0) + Math.sin(ang) * rad + hydraulicSeat * 0.62,
      ],
      mechaRot: [u < 0.45 ? -0.18 : 0.12, 0, side * 0.08],
      window: [0.18, 0.84],
      hingeArc: [side * 0.18, -0.28, 0.20],
      beastAnim: {
        gait,
        role: 'hindleg',
        side,
        limbIndex: side < 0 ? 2 : 3,
        segU: u,
        pivot: [side * 0.58, 1.12, -0.82],
      },
      limbBinding: u < 0.48 ? (side < 0 ? 'leg_l' : 'leg_r') : side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `咆哮猿首·獠牙战盔` + `ChimpKnuckleHammer_`
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    if (i < facePieces.length) {
      const piece = facePieces[i];
      const [x, y, z] = piece.offset;
      const [mx, my, mz] = piece.robotOffset ?? piece.offset;
      return {
        name: `ChimpRoaringFangHelm_${piece.label}`,
        isExteriorArmor: piece.mat !== 'energonOrange',
        geoKind: piece.geo,
        matKey: piece.mat,
        baseScale: [piece.dimensions[0] / SCULPTED_FACE_UNIT,
          piece.dimensions[1] / SCULPTED_FACE_UNIT, piece.dimensions[2] / SCULPTED_FACE_UNIT],
        truckPos: [x, 2.015 + y, 1.475 + z],
        truckRot: piece.rot ?? [0, 0, 0],
        mechaPos: [mx, 4.28 + my, .66 + mz],
        mechaRot: piece.rot ?? [0, 0, 0],
        window: [0.28, 0.90],
        hingeArc: [0, 0.26, 0.18],
        beastAnim: { gait, role: piece.jaw ? 'jaw' : 'head', side: x < 0 ? -1 : 1,
          limbIndex: 0, segU: 0, pivot: [0, 1.81, 1.15] },
        limbBinding: 'head',
      };
    }
    if (idx < 75) {
      // Fold the old duplicate visor leaves behind the sculpt instead of stacking them across its eyes.
      const u = (i - facePieces.length) / (150 - facePieces.length - 1);
      const bevel = (idx % 6) / 5;
      return {
        name: `ChimpRoaringFangHelm_${i}`,
        isExteriorArmor: true,
        geoKind: 'battlemaskPlate',
        matKey: idx % 5 === 0 ? 'silverClearcoat' : 'carbonStealth',
        baseScale: [0.28, 0.26, 0.32],
        truckPos: [side * (0.14 + bevel * 0.12), 1.74 + u * 0.31, 1.10 + bevel * 0.12],
        truckRot: [0.16, 0, side * 0.14],
        mechaPos: [side * (0.14 + bevel * 0.11), 4.06 + u * 0.36, 0.12 + bevel * 0.13],
        mechaRot: [0.08, 0, side * 0.14],
        window: [0.28, 0.90],
        hingeArc: [0, 0.26, 0.18],
        beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, 1.81, 1.15] },
        limbBinding: 'head',
      };
    }
    const kIdx = idx - 75; // 0..64
    const uK = kIdx / 65;
    const ang = (kIdx % 8) * ((Math.PI * 2) / 8);
    if(kIdx<40){
      const digit=Math.floor(kIdx/10),seg=kIdx%10,t=seg/9,loaded=digit===1||digit===2;
      const across=(digit-1.5)*.102;
      const y=.263-.138*Math.sin(t*Math.PI*.68)-.112*t+(loaded?-.046*t*t:.058*t);
      return {
        name:`ChimpKnuckleHammer_${i}`,isExteriorArmor:true,geoKind:'sculptedHeadShell',
        matKey:t>.52&&loaded?'gorillaSaddleSteel':digit===0?'darkGunmetal':'gorillaGraphite',
        baseScale:[.112/SCULPTED_FACE_UNIT,.108/SCULPTED_FACE_UNIT,.141/SCULPTED_FACE_UNIT],
        truckPos:[side*(.75+across),y,1.224+t*.27],
        truckRot:[.28+t*.55,0,side*(digit-1.5)*.05],
        mechaPos:[side*(1.46+across),.57-t*.19+.035*Math.sin(t*Math.PI),.43+t*.27],
        mechaRot:[.27+t*.48,0,side*(digit-1.5)*.06],
        window:[.26,.90],hingeArc:[side*.22,-.15,.12],
        beastAnim:{gait,role:'foreleg',side,limbIndex:side<0?0:1,segU:.84+t*.16,pivot:[side*.72,1.58,.78]},
        limbBinding:side<0?'forearm_l':'forearm_r',
      };
    }
    return {
      name: `ChimpKnuckleHammer_${i}`,
      isExteriorArmor: true,
      geoKind: kIdx % 3 === 0 ? 'clawToeSegment' : 'airCleanerCanister',
      matKey: kIdx >= 60 ? 'energonOrange' : kIdx % 2 === 0 ? 'hydraulicBrass' : 'darkGunmetal',
      baseScale: [0.32, 0.30, 0.34],
      truckPos: [
        side * 0.74 + Math.cos(ang) * 0.22,
        Math.max(0.18, 0.26 + uK * 0.24),
        1.24 + Math.sin(ang) * 0.22,
      ],
      truckRot: [0, 0, 0],
      mechaPos: [
        side * 1.44 + Math.cos(ang) * 0.26,
        0.44 + uK * 0.38,
        0.42 + Math.sin(ang) * 0.26,
      ],
      mechaRot: [0, 0, side * -0.12],
      window: [0.26, 0.90],
      hingeArc: [side * 0.30, -0.24, 0.22],
      beastAnim: {
        gait,
        role: 'foreleg',
        side,
        limbIndex: side < 0 ? 0 : 1,
        segU: 0.94,
        pivot: [side * 0.72, 1.58, 0.78],
      },
      limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  return col.finalize();
}

// ============================================================================
// 2. ARMORED RHINOCEROS (`b_rhino` — Charging Armored Pachyderm <-> Rhinox Dual-Vulcan Fortress)
// ============================================================================
export function buildRhino2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'sauropod_quad';

  // GROUP 1 (`windshield_matrix`, 360): `攻城犀角·胸口旋转钻头` (`maxDrillZ > 1.85`)
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    if (idx < 115) {
      const u = idx / 114;
      const spiral = idx * 0.58;
      const rad = (1 - u * 0.82) * 0.42 + 0.06;
      const matKey: ForgeMaterialKey =
        idx >= 108
          ? 'energonOrange'
          : idx % 3 === 0
            ? 'hydraulicBrass'
            : idx % 2 === 0
              ? 'mirrorChrome'
              : 'darkGunmetal';
      return {
        name: `RhinoSpiralDrillHorn_${i}`,
        isExteriorArmor: idx < 108,
        geoKind: u > 0.72 ? 'pointedKneeSpire' : 'armorPlateTapered',
        matKey,
        baseScale: [0.28, 0.30, 0.34],
        truckPos: [
          Math.cos(spiral) * rad * 0.55,
          Math.max(0.65, 1.24 + u * 0.72),
          1.78 + u * 0.86,
        ],
        truckRot: [0.72, spiral * 0.2, 0],
        mechaPos: [
          Math.cos(spiral) * rad,
          3.48 + Math.sin(spiral) * rad,
          0.62 + u * 1.64, // max z = 2.26m (> 1.85m!)
        ],
        mechaRot: [Math.PI * 0.5, 0, spiral],
        window: [0.20, 0.88],
        hingeArc: [0, 0.34, 0.32],
        spinRole: idx % 4 === 0 ? 'gear' : undefined,
        beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.7 + u * 0.3, pivot: [0, 1.32, 1.35] },
        limbBinding: 'torso',
      };
    }
    const wIdx = idx - 115; // 0..64
    const uW = wIdx / 65;
    const ang = (wIdx % 13) * ((Math.PI * 2) / 13);
    return {
      name: `RhinoFortressWaist_${i}`,
      isExteriorArmor: wIdx % 2 === 0,
      geoKind: wIdx % 2 === 0 ? 'planetaryGear' : 'armorPlateWide',
      matKey: wIdx % 3 === 0 ? 'hydraulicBrass' : wIdx % 2 === 0 ? 'dragonEmerald' : 'darkGunmetal',
      baseScale: [0.34, 0.28, 0.34],
      truckPos: [
        side * (0.22 + Math.abs(Math.cos(ang)) * 0.58),
        Math.max(0.42, 1.26 + Math.sin(ang) * 0.38),
        -0.18 - uW * 0.76,
      ],
      truckRot: [0, 0, 0],
      mechaPos: [
        side * (0.18 + Math.abs(Math.cos(ang)) * 0.52),
        2.32 + uW * 0.56,
        Math.sin(ang) * 0.42,
      ],
      mechaRot: [0, ang * 0.25, 0],
      window: [0.18, 0.80],
      hingeArc: [0, 0.26, 0.18],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.5 + uW * 0.4, pivot: [0, 1.26, -0.45] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `重叠侧甲·双持火神加特林` (`RhinoVulcanBarrel_` >= 100 at `|x| > 1.25`)
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    if (idx < 140) {
      const bIdx = idx % 6;
      const uB = Math.floor(idx / 6) / 24;
      const bAng = (bIdx / 6) * Math.PI * 2;
      const matKey: ForgeMaterialKey =
        idx >= 134 ? 'energonOrange' : bIdx % 2 === 0 ? 'hydraulicBrass' : 'darkGunmetal';
      return {
        name: `RhinoVulcanBarrel_${i}`,
        isExteriorArmor: false,
        geoKind: 'ionCannonBarrel',
        matKey,
        baseScale: [0.24, 0.40, 0.24],
        truckPos: [
          side * (0.76 + Math.sin(uB * Math.PI) * 0.18),
          Math.max(0.55, 1.28 + Math.cos(bAng) * 0.32),
          0.62 - uB * 1.48,
        ],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [
          side * 1.48 + Math.cos(bAng) * 0.22,
          2.68 + Math.sin(bAng) * 0.22,
          0.32 + uB * 1.26,
        ],
        mechaRot: [Math.PI * 0.5, 0, 0],
        window: [0.24, 0.90],
        hingeArc: [side * 0.38, 0.28, 0.24],
        spinRole: 'cannon_barrel',
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: uB, pivot: [0, 1.28, 0] },
        limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
      };
    }
    const aIdx = idx - 140; // 0..69
    const uA = aIdx / 70;
    return {
      name: `RhinoGatlingHousing_${i}`,
      isExteriorArmor: true,
      geoKind: 'armorPlateWide',
      matKey: aIdx % 2 === 0 ? 'dragonEmerald' : 'carbonStealth',
      baseScale: [0.34, 0.30, 0.36],
      truckPos: [
        side * 0.72,
        Math.max(0.55, 1.44 - uA * 0.36),
        0.54 - uA * 1.24,
      ],
      truckRot: [0, 0, side * 0.16],
      mechaPos: [
        side * 1.38,
        2.96 - uA * 0.44,
        -0.08 + uA * 0.52,
      ],
      mechaRot: [-0.18, 0, side * -0.14],
      window: [0.22, 0.86],
      hingeArc: [side * 0.32, 0.26, -0.16],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: uA, pivot: [0, 1.35, 0] },
      limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `防弹背鞍·重装防爆巨肩`
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const ring = idx % 8;
    const ang = (ring / 8) * Math.PI;
    return {
      name: `RhinoBlastPauldron_${i}`,
      isExteriorArmor: true,
      geoKind: idx % 4 === 0 ? 'armorPlatePauldron' : 'armorPlateWide',
      matKey: idx % 3 === 0 ? 'dragonEmerald' : idx % 2 === 0 ? 'hydraulicBrass' : 'darkGunmetal',
      baseScale: [0.36, 0.32, 0.38],
      truckPos: [
        side * (0.26 + Math.cos(ang) * 0.54),
        Math.max(0.65, 1.66 + Math.sin(ang) * 0.34 - u * 0.22),
        0.78 - u * 1.62,
      ],
      truckRot: [0.08, 0, side * 0.20],
      mechaPos: [
        side * (0.86 + u * 0.64),
        3.92 + Math.sin(ang) * 0.44 - u * 0.28,
        -0.08 + Math.cos(ang) * 0.34,
      ],
      mechaRot: [-0.08, side * 0.16, side * 0.24],
      window: [0.20, 0.86],
      hingeArc: [side * 0.34, 0.32, -0.18],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.58, 0] },
      limbBinding: side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `喷气鼻腔·胸前排烟管` (Zero wheels! 3-segment pachyderm forelegs in Beast)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const limb = sampleLimb3(
      u,
      [side * 0.68, 1.24, 0.92],
      [side * 0.72, 0.82, 0.62],
      [side * 0.70, 0.46, 1.08],
      [side * 0.68, 0.18, 1.26]
    );
    const ring = idx % 6;
    const ang = (ring / 6) * Math.PI * 2;
    return {
      name: `RhinoSteamExhaustForeleg_${i}`,
      isExteriorArmor: idx < 172,
      geoKind: idx % 2 === 0 ? 'smokestackPipe' : 'armorPlateShin',
      matKey:
        idx >= 172
          ? 'energonOrange'
          : idx % 3 === 0
            ? 'hydraulicBrass'
            : idx % 2 === 0
              ? 'darkGunmetal'
              : 'carbonStealth',
      baseScale: [0.30, 0.32, 0.30],
      truckPos: [
        limb.pos[0] + Math.cos(ang) * 0.24,
        Math.max(0.16, limb.pos[1]),
        limb.pos[2] + Math.sin(ang) * 0.24,
      ],
      truckRot: [limb.pitch, 0, 0],
      mechaPos: [
        side * (0.48 + Math.cos(ang) * 0.22),
        3.22 + u * 0.88,
        0.38 + Math.sin(ang) * 0.22,
      ],
      mechaRot: [0.16, 0, side * 0.10],
      window: [0.20, 0.84],
      hingeArc: [side * 0.24, 0.30, 0.18],
      beastAnim: {
        gait,
        role: 'foreleg',
        side,
        limbIndex: side < 0 ? 0 : 1,
        segU: u,
        pivot: [side * 0.68, 1.24, 0.92],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `沉重四蹄·驻锄铆地重靴`
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;
    const limb = sampleLimb3(
      u,
      [side * 0.68, 1.28, -0.88],
      [side * 0.72, 0.84, -0.44],
      [side * 0.70, 0.46, -1.12],
      [side * 0.68, 0.18, -0.78]
    );
    const ring = idx % 8;
    const ang = (ring / 8) * Math.PI * 2;
    const rad = u > 0.78 ? 0.34 : 0.28;
    const mechaLegY = 2.52 - u * 2.34;
    return {
      name: `RhinoSiegeAnchorLeg_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: u > 0.80 ? 'armorPlateBoot' : idx % 2 === 0 ? 'hydraulicOuterBarrel' : 'armorPlateShin',
      matKey: idx % 3 === 0 ? 'dragonEmerald' : idx % 2 === 0 ? 'darkGunmetal' : 'hydraulicBrass',
      baseScale: [0.34, 0.32, 0.36],
      truckPos: [
        limb.pos[0] + Math.cos(ang) * rad,
        Math.max(0.16, limb.pos[1]),
        limb.pos[2] + Math.sin(ang) * rad,
      ],
      truckRot: [limb.pitch, 0, 0],
      mechaPos: [
        side * (0.68 + u * 0.18 + Math.cos(ang) * rad),
        mechaLegY,
        (u > 0.80 ? 0.24 : 0.0) + Math.sin(ang) * rad,
      ],
      mechaRot: [0, 0, 0],
      window: [0.18, 0.84],
      hingeArc: [side * 0.18, -0.26, 0.18],
      beastAnim: {
        gait,
        role: 'hindleg',
        side,
        limbIndex: side < 0 ? 2 : 3,
        segU: u,
        pivot: [side * 0.68, 1.28, -0.88],
      },
      limbBinding: u < 0.48 ? (side < 0 ? 'leg_l' : 'leg_r') : side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `铁桶重盔·火控热像仪`
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const u = idx / 139;
    const isOptic = idx >= 132;
    return {
      name: `RhinoIronBucketHelm_${i}`,
      isExteriorArmor: !isOptic,
      geoKind: isOptic ? 'opticVisorStrip' : idx % 4 === 0 ? 'helmetDome' : 'battlemaskPlate',
      matKey: isOptic
        ? 'energonOrange'
        : idx % 3 === 0
          ? 'dragonEmerald'
          : idx % 2 === 0
            ? 'hydraulicBrass'
            : 'darkGunmetal',
      baseScale: [0.30, 0.28, 0.32],
      truckPos: [
        side * (0.18 + (1 - u * 0.45) * 0.30),
        Math.max(0.75, 1.54 - u * 0.28),
        1.18 + u * 0.72,
      ],
      truckRot: [0.18, 0, 0],
      mechaPos: [
        side * (0.14 + (1 - u * 0.4) * 0.22),
        4.42 + Math.sin(u * Math.PI) * 0.38,
        0.16 + u * 0.28,
      ],
      mechaRot: [0, 0, 0],
      window: [0.28, 0.90],
      hingeArc: [0, 0.32, 0.18],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, 1.48, 1.12] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 3. GIANT PANDA GRANDMASTER (`b_panda` — Plantigrade Ursine Panda <-> Tai-Chi Douli Martial Master)
// ============================================================================
export function buildPanda2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'ursine_waddle';

  // GROUP 1 (`windshield_matrix`, 360): `黑白圆腹·太极阴阳烘炉` (Calibrated `ivoryWhiteClearcoat` + `carbonStealth` — zero whiteout!)
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const ring = idx % 12;
    const ang = (ring / 12) * Math.PI * 2;
    const rad = 0.56 + Math.sin(u * Math.PI) * 0.20;
    const sCurve = Math.sin(u * Math.PI * 2) * 0.22;
    const isYang = side * Math.cos(ang * 0.5) + sCurve >= 0;
    const matKey: ForgeMaterialKey =
      idx >= 174
        ? 'opticCyan'
        : isYang
          ? 'ivoryWhiteClearcoat'
          : idx % 3 === 0
            ? 'hydraulicBrass'
            : 'carbonStealth';
    return {
      name: `PandaTaiChiBelly_${i}`,
      isExteriorArmor: idx < 174,
      geoKind: idx >= 174 ? 'matrixCoreCrystal' : idx % 3 === 0 ? 'planetaryGear' : 'armorPlateWide',
      matKey,
      baseScale: [0.36, 0.32, 0.36],
      truckPos: [
        side * (0.20 + Math.abs(Math.cos(ang)) * rad * 0.78),
        Math.max(0.40, 1.28 + Math.sin(ang) * rad * 0.65),
        0.66 - u * 1.44,
      ],
      truckRot: [0.06, 0, side * 0.12],
      mechaPos: [
        side * Math.abs(Math.sin(ang)) * (0.58 + Math.sin(u * Math.PI) * 0.24),
        2.32 + u * 1.94, // Spans 2.32..4.26 and seals x = 0 sternum!
        Math.cos(ang) * (0.44 + Math.sin(u * Math.PI) * 0.22),
      ],
      mechaRot: [0, ang * 0.25, 0],
      window: [0.16, 0.80],
      hingeArc: [0, 0.28, 0.20],
      spinRole: i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.28, 0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `翠绿竹筒·等离子齐眉棍` + `PandaYinYangOrb_`
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    if (idx < 130) {
      const uS = idx / 129;
      const ring = idx % 6;
      const ang = (ring / 6) * Math.PI * 2;
      const isNode = idx % 18 === 0;
      const matKey: ForgeMaterialKey =
        idx >= 124 ? 'opticCyan' : isNode ? 'hydraulicBrass' : 'dragonEmerald';
      return {
        name: `PandaBambooStaff_${i}`,
        isExteriorArmor: idx < 124,
        geoKind: isNode ? 'matrixTurbineRing' : 'smokestackPipe',
        matKey,
        baseScale: isNode ? [0.28, 0.24, 0.28] : [0.24, 0.34, 0.24],
        truckPos: [
          side * 0.56 + Math.cos(ang) * 0.10,
          Math.max(0.65, 1.66 + Math.sin(ang) * 0.10),
          0.86 - uS * 1.76,
        ],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [
          -1.28 + uS * 0.52 + Math.cos(ang) * 0.08,
          2.24 + uS * 2.48,
          -1.36 + uS * 2.54, // min z = -1.36 (< -0.95!)
        ],
        mechaRot: [0.68, 0.22, -0.24],
        window: [0.24, 0.90],
        hingeArc: [-0.36, 0.34, -0.28],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: uS, pivot: [0, 1.56, 0] },
        limbBinding: 'forearm_l',
      };
    }
    const oIdx = idx - 130; // 0..79 -> 160 parts (>= 40!)
    const uO = oIdx / 79;
    const phi = Math.acos(1 - 2 * uO);
    const theta = oIdx * 2.39996;
    const r = 0.34;
    const matKey: ForgeMaterialKey =
      oIdx >= 74
        ? 'opticCyan'
        : side > 0
          ? 'ivoryWhiteClearcoat'
          : oIdx % 3 === 0
            ? 'hydraulicBrass'
            : 'carbonStealth';
    return {
      name: `PandaYinYangOrb_${i}`,
      isExteriorArmor: oIdx < 74,
      geoKind: oIdx % 3 === 0 ? 'planetaryGear' : 'armorPlateTapered',
      matKey,
      baseScale: [0.24, 0.24, 0.24],
      truckPos: [
        Math.sin(phi) * Math.cos(theta) * 0.28,
        Math.max(0.62, 1.38 + Math.cos(phi) * 0.28),
        0.88 + Math.sin(phi) * Math.sin(theta) * 0.28,
      ],
      truckRot: [phi, theta, 0],
      mechaPos: [
        0.96 + Math.sin(phi) * Math.cos(theta) * r,
        3.28 + Math.cos(phi) * r,
        1.52 + Math.sin(phi) * Math.sin(theta) * r, // max z = 1.86 (> 1.35!)
      ],
      mechaRot: [phi, theta, 0],
      window: [0.28, 0.92],
      hingeArc: [0.32, 0.30, 0.36],
      spinRole: oIdx % 5 === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.2, pivot: [0, 1.38, 0.88] },
      limbBinding: 'forearm_r',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `圆厚熊掌·太极推山气功掌`
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const limb = sampleLimb3(
      u,
      [side * 0.64, 1.24, 0.78],
      [side * 0.70, 0.82, 0.48],
      [side * 0.68, 0.44, 0.98],
      [side * 0.62, 0.18, 1.20]
    );
    const ring = idx % 8;
    const ang = (ring / 8) * Math.PI * 2;
    const rad = 0.28;
    const mechaX = side < 0 ? -1.08 - u * 0.18 : 0.94 + u * 0.12;
    const mechaY = side < 0 ? 3.84 - u * 0.92 : 3.84 - u * 0.62;
    const mechaZ = side < 0 ? 0.08 + u * 0.44 : 0.16 + u * 0.96;
    return {
      name: `PandaTaiChiPalmArm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx % 3 === 0 ? 'armorPlatePauldron' : 'hydraulicOuterBarrel',
      matKey: idx % 4 === 0 ? 'hydraulicBrass' : idx % 2 === 0 ? 'carbonStealth' : 'darkGunmetal',
      baseScale: [0.32, 0.30, 0.32],
      truckPos: [
        limb.pos[0] + Math.cos(ang) * rad,
        Math.max(0.16, limb.pos[1]),
        limb.pos[2] + Math.sin(ang) * rad,
      ],
      truckRot: [limb.pitch, side * -0.14, 0],
      mechaPos: [
        mechaX + Math.cos(ang) * rad,
        mechaY,
        mechaZ + Math.sin(ang) * rad,
      ],
      mechaRot: [side > 0 ? -0.68 : -0.32, 0, side * -0.14],
      window: [0.20, 0.86],
      hingeArc: [side * 0.34, 0.28, 0.22],
      beastAnim: {
        gait,
        role: 'foreleg',
        side,
        limbIndex: side < 0 ? 0 : 1,
        segU: u,
        pivot: [side * 0.64, 1.24, 0.78],
      },
      limbBinding: u < 0.45 ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `团身滚轴·莲花开甲机构`
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const petal = idx % 9;
    const ang = (petal / 9) * Math.PI;
    return {
      name: `PandaLotusMantle_${i}`,
      isExteriorArmor: true,
      geoKind: 'armorPlateTapered',
      matKey: idx % 4 === 0 ? 'hydraulicBrass' : idx % 3 === 0 ? 'ivoryWhiteClearcoat' : 'carbonStealth',
      baseScale: [0.34, 0.28, 0.36],
      truckPos: [
        side * (0.24 + Math.cos(ang) * 0.48),
        Math.max(0.45, 1.54 + Math.sin(ang) * 0.28 - u * 0.24),
        0.78 - u * 0.96,
      ],
      truckRot: [0.12, 0, side * 0.18],
      mechaPos: [
        side * (0.42 + u * 0.68),
        3.88 - u * 1.12,
        -0.36 - Math.sin(ang) * 0.28,
      ],
      mechaRot: [0.22, side * 0.24, side * 0.18],
      window: [0.22, 0.86],
      hingeArc: [side * 0.28, 0.26, -0.24],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u * 0.5, pivot: [0, 1.48, 0.42] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `敦实后肢·千斤坠武僧靴`
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;
    const limb = sampleLimb3(
      u,
      [side * 0.62, 1.22, -0.78],
      [side * 0.68, 0.80, -0.38],
      [side * 0.66, 0.42, -1.02],
      [side * 0.60, 0.18, -0.68]
    );
    const ring = idx % 8;
    const ang = (ring / 8) * Math.PI * 2;
    const rad = u > 0.78 ? 0.32 : 0.28;
    const mechaLegY = 2.48 - u * 2.30;
    return {
      name: `PandaMonkStanceLeg_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: u > 0.82 ? 'armorPlateBoot' : idx % 2 === 0 ? 'armorPlateShin' : 'hydraulicOuterBarrel',
      matKey: u < 0.35 ? 'ivoryWhiteClearcoat' : idx % 3 === 0 ? 'hydraulicBrass' : 'carbonStealth',
      baseScale: [0.34, 0.30, 0.34],
      truckPos: [
        limb.pos[0] + Math.cos(ang) * rad,
        Math.max(0.16, limb.pos[1]),
        limb.pos[2] + Math.sin(ang) * rad,
      ],
      truckRot: [limb.pitch, 0, 0],
      mechaPos: [
        side * (0.64 + u * 0.18 + Math.cos(ang) * rad),
        mechaLegY,
        (u > 0.82 ? 0.20 : 0.0) + Math.sin(ang) * rad,
      ],
      mechaRot: [0, 0, 0],
      window: [0.18, 0.84],
      hingeArc: [side * 0.18, -0.26, 0.18],
      beastAnim: {
        gait,
        role: 'hindleg',
        side,
        limbIndex: side < 0 ? 2 : 3,
        segU: u,
        pivot: [side * 0.62, 1.22, -0.78],
      },
      limbBinding: u < 0.48 ? (side < 0 ? 'leg_l' : 'leg_r') : side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `黑眼圈面甲·国风宗师斗笠` (`PandaConicalDouliHat_` X-span > 1.65)
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    if (idx < 65) {
      const u = idx / 64;
      const isEar = idx < 16;
      const isEyePatch = idx >= 45 && idx < 58;
      const isOptic = idx >= 60;
      return {
        name: `PandaMasterHelm_${i}`,
        isExteriorArmor: !isOptic,
        geoKind: isOptic ? 'opticVisorStrip' : isEar ? 'planetaryGear' : 'battlemaskPlate',
        matKey: isOptic ? 'opticCyan' : isEar || isEyePatch ? 'carbonStealth' : 'ivoryWhiteClearcoat',
        baseScale: [0.28, 0.26, 0.28],
        truckPos: isEar
          ? [side * 0.36, 1.82 + (idx % 4) * 0.04, 1.18]
          : [
              side * (0.14 + Math.sin(u * Math.PI) * 0.24),
              Math.max(0.82, 1.48 - u * 0.22),
              1.18 + u * 0.48,
            ],
        truckRot: [0.12, 0, 0],
        mechaPos: isEar
          ? [side * 0.34, 4.68, 0.12]
          : [
              side * Math.abs(Math.sin(u * Math.PI * 2)) * 0.28,
              4.14 + (1 - u) * 0.62, // Seals neck 4.14 up to hat base 4.76!
              0.10 + Math.cos(u * Math.PI) * 0.22,
            ],
        mechaRot: [0, 0, 0],
        window: [0.28, 0.90],
        hingeArc: [0, 0.28, 0.18],
        beastAnim: { gait, role: isEar ? 'ear' : 'head', side, limbIndex: 0, segU: u, pivot: [0, 1.48, 1.12] },
        limbBinding: 'head',
      };
    }
    const hIdx = idx - 65; // 0..74
    const uH = hIdx / 74;
    const ang = (hIdx % 15) * ((Math.PI * 2) / 15);
    const rad = 0.16 + uH * 0.92; // width = 2.16m (> 1.65m!)
    return {
      name: `PandaConicalDouliHat_${i}`,
      isExteriorArmor: true,
      geoKind: 'armorPlateTapered',
      matKey: hIdx % 4 === 0 ? 'hydraulicBrass' : hIdx % 2 === 0 ? 'dragonEmerald' : 'darkGunmetal',
      baseScale: [0.30, 0.24, 0.32],
      truckPos: [
        side * (0.22 + uH * 0.36),
        Math.max(0.75, 1.68 - uH * 0.18),
        0.48 - uH * 0.56,
      ],
      truckRot: [0.14, 0, side * 0.22],
      mechaPos: [
        side * Math.abs(Math.cos(ang)) * rad,
        5.04 - uH * 0.34,
        Math.sin(ang) * rad,
      ],
      mechaRot: [0, ang, side * -0.28],
      window: [0.30, 0.92],
      hingeArc: [0, 0.38, -0.18],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.15, pivot: [0, 1.56, 0.36] },
      limbBinding: 'head',
    };
  });

  return col.finalize().map(pandaMountBlueprint);
}

// ============================================================================
// 4. CYBER RABBIT (`b_rabbit` — Z-Coiled Bounding Lagomorph <-> V-Scissor Funnel Flying-Kick Striker)
// ============================================================================
export function buildRabbit2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'lagomorph_bound';

  // GROUP 1 (`windshield_matrix`, 360): `机敏兔首·流线疾风胸甲`
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const ring = idx % 10;
    const ang = (ring / 10) * Math.PI * 2;
    const matKey: ForgeMaterialKey =
      idx >= 174
        ? 'crimsonOptic'
        : idx % 4 === 0
          ? 'caliperRed'
          : idx % 3 === 0
            ? 'silverClearcoat'
            : 'ivoryWhiteClearcoat';
    return {
      name: `RabbitAeroChest_${i}`,
      isExteriorArmor: idx < 174,
      geoKind: idx >= 174 ? 'matrixCoreCrystal' : idx % 3 === 0 ? 'armorPlateTapered' : 'armorPlateWide',
      matKey,
      baseScale: [0.30, 0.28, 0.34],
      truckPos: [
        side * (0.14 + Math.abs(Math.cos(ang)) * 0.34),
        Math.max(0.45, 1.12 + Math.sin(ang) * 0.28 + (1 - u) * 0.24),
        1.18 - u * 1.16,
      ],
      truckRot: [0.18, 0, side * 0.12],
      mechaPos: [
        side * Math.abs(Math.sin(ang)) * 0.52,
        3.06 + u * 1.32, // Spans 3.06..4.38 and seals x = 0 centerline!
        Math.cos(ang) * 0.36,
      ],
      mechaRot: [0.08, side * 0.14, 0],
      window: [0.18, 0.82],
      hingeArc: [0, 0.30, 0.22],
      beastAnim: { gait, role: u < 0.3 ? 'head' : 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.24, 0.86] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `弹跳陀螺仪·单足飞踢姿` (Sealed 360° gyro waist `y = 2.30..2.94`)
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209;
    const ring = idx % 14;
    const ang = (ring / 14) * Math.PI * 2;
    const matKey: ForgeMaterialKey =
      idx >= 204
        ? 'opticCyan'
        : idx % 3 === 0
          ? 'caliperRed'
          : idx % 2 === 0
            ? 'ivoryWhiteClearcoat'
            : 'darkGunmetal';
    return {
      name: `RabbitGyroHipCore_${i}`,
      isExteriorArmor: idx < 204,
      geoKind: idx % 2 === 0 ? 'planetaryGear' : 'armorPlateTapered',
      matKey,
      baseScale: [0.30, 0.26, 0.30],
      truckPos: [
        side * (0.16 + Math.abs(Math.cos(ang)) * 0.38),
        Math.max(0.42, 1.18 + Math.sin(ang) * 0.30),
        -0.02 - u * 0.86,
      ],
      truckRot: [0.12, 0, 0],
      mechaPos: [
        side * Math.abs(Math.sin(ang)) * 0.44,
        2.30 + u * 0.78, // Seals 2.30..3.08 across x = 0!
        Math.cos(ang) * 0.36,
      ],
      mechaRot: [0, ang * 0.25, 0.08],
      window: [0.16, 0.80],
      hingeArc: [0, 0.26, 0.18],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.45 + u * 0.45, pivot: [0, 1.18, -0.45] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `轻巧前爪·高频脉冲拳套`
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const limb = sampleLimb3(
      u,
      [side * 0.42, 1.06, 0.68],
      [side * 0.46, 0.72, 0.42],
      [side * 0.44, 0.42, 0.88],
      [side * 0.40, 0.18, 1.14]
    );
    const ring = idx % 8;
    const ang = (ring / 8) * Math.PI * 2;
    const rad = 0.22;
    return {
      name: `RabbitPulseGauntlet_${i}`,
      isExteriorArmor: idx < 232,
      geoKind: idx % 3 === 0 ? 'armorPlatePauldron' : 'hydraulicOuterBarrel',
      matKey:
        idx >= 232
          ? 'opticCyan'
          : idx % 4 === 0
            ? 'caliperRed'
            : idx % 2 === 0
              ? 'ivoryWhiteClearcoat'
              : 'darkGunmetal',
      baseScale: [0.28, 0.28, 0.28],
      truckPos: [
        limb.pos[0] + Math.cos(ang) * rad,
        Math.max(0.16, limb.pos[1]),
        limb.pos[2] + Math.sin(ang) * rad,
      ],
      truckRot: [limb.pitch, 0, 0],
      mechaPos: [
        side * (0.86 + u * 0.32) + Math.cos(ang) * rad,
        3.86 - u * 1.12,
        0.18 + u * 0.56 + Math.sin(ang) * rad,
      ],
      mechaRot: [-0.42, 0, side * -0.18],
      window: [0.22, 0.86],
      hingeArc: [side * 0.34, 0.28, 0.22],
      beastAnim: {
        gait,
        role: 'foreleg',
        side,
        limbIndex: side < 0 ? 0 : 1,
        segU: u,
        pivot: [side * 0.42, 1.06, 0.68],
      },
      limbBinding: u < 0.45 ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `绒球短尾·背部喷射推进包`
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const phi = Math.acos(1 - 2 * u);
    const theta = idx * 2.39996;
    const matKey: ForgeMaterialKey =
      idx >= 172
        ? 'opticCyan'
        : idx % 4 === 0
          ? 'caliperRed'
          : idx % 2 === 0
            ? 'ivoryWhiteClearcoat'
            : 'silverClearcoat';
    return {
      name: `RabbitPuffThruster_${i}`,
      isExteriorArmor: idx < 172,
      geoKind: idx >= 150 ? 'smokestackMuzzleTip' : 'armorPlateWide',
      matKey,
      baseScale: [0.28, 0.26, 0.30],
      truckPos: [
        Math.sin(phi) * Math.cos(theta) * 0.34,
        Math.max(0.75, 1.38 + Math.cos(phi) * 0.32),
        -1.18 + Math.sin(phi) * Math.sin(theta) * 0.34,
      ],
      truckRot: [phi * 0.4, theta, 0],
      mechaPos: [
        side * (0.28 + Math.abs(Math.cos(theta)) * 0.42),
        3.46 + Math.cos(phi) * 0.48,
        -0.46 - Math.abs(Math.sin(theta)) * 0.38,
      ],
      mechaRot: [-0.34, side * 0.22, 0],
      window: [0.24, 0.88],
      hingeArc: [side * 0.24, 0.34, -0.28],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, 1.34, -0.96] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): `强健后腿·三级液压弹簧靴` (`shin_r` `minRightKickY > 1.95`)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;
    const limb = sampleLimb3(
      u,
      [side * 0.54, 1.26, -0.64],
      [side * 0.60, 0.82, -0.12],
      [side * 0.58, 0.40, -0.98],
      [side * 0.54, 0.18, -0.32]
    );
    const ring = idx % 8;
    const ang = (ring / 8) * Math.PI * 2;
    const rad = 0.24;
    const mechaX = side < 0 ? -0.38 - u * 0.14 : 0.54 + u * 0.58;
    const mechaY = side < 0 ? 2.46 - u * 2.28 : 2.84 - u * 0.62; // shin_r min Y = 2.22 (> 1.95!)
    const mechaZ = side < 0 ? -0.06 + u * 0.14 : 0.24 + u * 0.78;
    return {
      name: `RabbitSpringBowLeg_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx % 3 === 0 ? 'hydraulicInnerRod' : idx % 2 === 0 ? 'armorPlateShin' : 'armorPlateBoot',
      matKey: idx % 4 === 0 ? 'caliperRed' : idx % 3 === 0 ? 'darkGunmetal' : 'ivoryWhiteClearcoat',
      baseScale: [0.30, 0.32, 0.30],
      truckPos: [
        limb.pos[0] + Math.cos(ang) * rad,
        Math.max(0.16, limb.pos[1]),
        limb.pos[2] + Math.sin(ang) * rad,
      ],
      truckRot: [limb.pitch, 0, 0],
      mechaPos: [
        mechaX + Math.cos(ang) * rad,
        mechaY,
        mechaZ + Math.sin(ang) * rad,
      ],
      mechaRot: [side > 0 ? -0.78 : 0.08, 0, side > 0 ? -0.28 : 0.04],
      window: [0.18, 0.86],
      hingeArc: [side * 0.24, -0.28, 0.24],
      beastAnim: {
        gait,
        role: 'hindleg',
        side,
        limbIndex: side < 0 ? 2 : 3,
        segU: u,
        pivot: [side * 0.54, 1.26, -0.64],
      },
      limbBinding: u < 0.48 ? (side < 0 ? 'leg_l' : 'leg_r') : side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `超长兔耳·V字剪刀浮游刃` (`maxEarY > 6.15`, de-glared!)
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    if (idx < 35) {
      const u = idx / 34;
      const isOptic = idx >= 30;
      return {
        name: `RabbitStrikerHelm_${i}`,
        isExteriorArmor: !isOptic,
        geoKind: isOptic ? 'opticVisorStrip' : 'battlemaskPlate',
        matKey: isOptic ? 'crimsonOptic' : idx % 3 === 0 ? 'caliperRed' : 'ivoryWhiteClearcoat',
        baseScale: [0.26, 0.24, 0.28],
        truckPos: [
          side * (0.12 + (1 - u * 0.4) * 0.16),
          Math.max(0.95, 1.54 - u * 0.18),
          1.22 + u * 0.38,
        ],
        truckRot: [0.14, 0, 0],
        mechaPos: [
          side * Math.abs(Math.sin(u * Math.PI * 2)) * 0.24,
          4.18 + (1 - u) * 0.58, // Seals neck 4.18 up to V-scissor ear base 4.76!
          0.08 + Math.cos(u * Math.PI) * 0.22,
        ],
        mechaRot: [0, 0, 0],
        window: [0.26, 0.90],
        hingeArc: [0, 0.28, 0.16],
        beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, 1.48, 1.14] },
        limbBinding: 'head',
      };
    }
    const eIdx = idx - 35; // 0..104
    const uE = eIdx / 104;
    const scissorHalf = eIdx % 2 === 0 ? -1 : 1;
    const isTipGlow = eIdx >= 99; // Only 12 pinpoint blade-tip emitters!
    const matKey: ForgeMaterialKey = isTipGlow
      ? side > 0
        ? 'crimsonOptic'
        : 'opticCyan'
      : eIdx % 4 === 0
        ? 'caliperRed'
        : eIdx % 3 === 0
          ? 'mirrorChrome'
          : 'ivoryWhiteClearcoat';
    return {
      name: `RabbitScissorEar_${i}`,
      isExteriorArmor: !isTipGlow,
      geoKind: eIdx > 70 ? 'energonBlade' : 'cybertronianEarFin',
      matKey,
      baseScale: [0.24, 0.34, 0.26],
      truckPos: [
        side * (0.18 + uE * 0.24),
        Math.max(1.10, 1.66 + uE * 1.18),
        1.08 - uE * 0.94 + scissorHalf * 0.06,
      ],
      truckRot: [-0.52, 0, side * -0.18],
      mechaPos: [
        side * (0.24 + uE * 0.92),
        4.68 + uE * 1.78, // peaks at 6.46m (> 6.15m!)
        0.04 - uE * 0.22 + scissorHalf * 0.08,
      ],
      mechaRot: [-0.14 + scissorHalf * 0.08, 0, side * -0.46],
      window: [0.34, 0.94],
      hingeArc: [side * 0.28, 0.28, -0.18],
      spinRole: side > 0 && eIdx === 104 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'ear', side, limbIndex: 0, segU: uE, pivot: [0, 1.56, 1.08] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}
