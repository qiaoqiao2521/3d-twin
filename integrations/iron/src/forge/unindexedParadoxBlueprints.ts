/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type ForgeMaterialKey } from './forgeGeometriesAndMaterials';
import { type BeastAnimMeta, type BeastGaitFamily } from './beastLocomotion';
import { type FullForgePartBlueprint } from './forgeAssembly514';
import { createCollector } from './forgeCharacters';

export type UnindexedParadoxId =
  | 'p_insideout'
  | 'p_escher_stair'
  | 'p_chronos_echo'
  | 'p_liquid_chime'
  | 'p_paper_tesseract';

export const UNINDEXED_PARADOX_IDS: readonly UnindexedParadoxId[] = [
  'p_insideout',
  'p_escher_stair',
  'p_chronos_echo',
  'p_liquid_chime',
  'p_paper_tesseract',
] as const;

export function isUnindexedParadoxCharacter(charId: string): charId is UnindexedParadoxId {
  return (
    charId === 'p_insideout' ||
    charId === 'p_escher_stair' ||
    charId === 'p_chronos_echo' ||
    charId === 'p_liquid_chime' ||
    charId === 'p_paper_tesseract'
  );
}

type Vec3 = [number, number, number];
type GeoKind = FullForgePartBlueprint['geoKind'];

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
// 1. p_insideout — 🪞 零号档案·内翻空腔 (Negative-Space Phase-Sliced Cast)
// Form 1: Clamped 18-Layer Obsidian-Ivory Geological Prism Monolith with a vertical glowing cyan faultline
// Form 2: MRI-Like Sheared Negative-Space Hollow Creature — 18 disconnected floating architectural slice-slabs
//         sheared out of phase, carving an unmistakable luminous empty-volume cavity in mid-air!
// ============================================================================
function buildInsideOut2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'medusa_pulse';

  // Helper: 18 horizontal CT-scan slice-slabs with a hollow carved creature-shaped void in the center!
  const addSliceRingGroup = (
    group: 'windshield_matrix' | 'grille_abdomen' | 'smokestack_shoulders' | 'chassis_legs_wings',
    sliceStart: number,
    sliceCount: number
  ) => {
    col.padGroupToQuota(group, (idx, needed) => {
      const localS = idx % sliceCount;
      const sliceId = sliceStart + localS; // 0..17
      const seg = Math.floor(idx / sliceCount);
      const segCount = Math.max(1, Math.floor(needed / sliceCount));
      const su = seg / Math.max(1, segCount - 1);
      const theta = su * Math.PI * 2;
      const side: -1 | 1 = Math.cos(theta) < 0 ? -1 : 1;
      const heightU = sliceId / 17; // 0 (bottom) .. 1 (top)

      // Form 1: Tightly clamped 18-layer cantilevered obsidian-ivory rectangular prism (y = 0.40..4.35m)
      const sqCos = Math.sign(Math.cos(theta)) * Math.pow(Math.abs(Math.cos(theta)), 0.45);
      const sqSin = Math.sign(Math.sin(theta)) * Math.pow(Math.abs(Math.sin(theta)), 0.45);
      const altPos: Vec3 = [
        sqCos * (1.35 + (sliceId % 2 === 0 ? 0.08 : -0.05)),
        0.45 + heightU * 3.85,
        sqSin * 1.15,
      ];

      // Form 2: Sheared floating MRI-slice negative-space mold!
      // Outer shell is a thick jagged collar surrounding an EMPTY hollow cutout silhouette that shifts left/right per slice!
      const shearX = Math.sin(heightU * Math.PI * 2.5) * 1.15 + (sliceId % 2 === 0 ? 0.42 : -0.42);
      const shearZ = Math.cos(heightU * Math.PI * 2.0) * 0.55;
      const cavityProfile = 1.05 + Math.sin(heightU * Math.PI) * 1.15 + Math.cos(heightU * Math.PI * 3) * 0.35;
      // Carve an open front window (-0.42..+0.42 rad) so viewers literally look INTO the hollow negative-space interior!
      const arcAng = Math.PI * 0.16 + su * (Math.PI * 1.68);
      const radialLayer = seg % 2 === 0 ? 1.0 : 1.32;
      const mx = shearX + Math.sin(arcAng) * cavityProfile * radialLayer;
      const my = 0.65 + heightU * 5.85;
      const mz = shearZ - Math.cos(arcAng) * cavityProfile * 0.78 * radialLayer;

      const isCutEdge = su < 0.07 || su > 0.93;
      return {
        name: `InsideOutSlice_${sliceId}_${idx}`,
        isExteriorArmor: true,
        geoKind: isCutEdge ? 'chassisRailBeam' : seg % 3 === 0 ? 'armorPlateWide' : 'armorPlateFender',
        matKey: isCutEdge
          ? 'opticCyan'
          : sliceId % 3 === 0
            ? 'ivoryWhiteClearcoat'
            : sliceId % 2 === 0
              ? 'carbonStealth'
              : 'darkGunmetal',
        baseScale: isCutEdge ? [0.28, 0.24, 0.42] : [0.56, 0.22, 0.46],
        truckPos: altPos,
        truckRot: [0, theta, 0],
        mechaPos: [mx, my, mz],
        mechaRot: [0, arcAng, (sliceId % 2 === 0 ? 1 : -1) * 0.08],
        window: [0.14 + (sliceId % 6) * 0.04, 0.80 + (sliceId % 4) * 0.04],
        hingeArc: [shearX * 0.35, (heightU - 0.5) * 0.45, 0.22],
        beastAnim: makeAnim(gait, 'body', side, sliceId % 4, heightU, [0, 3.2, 0]),
        limbBinding: 'torso',
      };
    });
  };
  addSliceRingGroup('windshield_matrix', 0, 4);
  addSliceRingGroup('grille_abdomen', 4, 5);
  addSliceRingGroup('smokestack_shoulders', 9, 4);
  addSliceRingGroup('chassis_legs_wings', 13, 5);

  // GROUP 4: six_wheels (360) — Disconnected Floating Brass Caliper-Frames & Spatial Measurement Brackets hovering OUTSIDE the slices!
  col.padGroupToQuota('six_wheels', (idx, needed) => {
    const pillar = idx % 6;
    const seg = Math.floor(idx / 6);
    const segCount = Math.max(1, Math.floor(needed / 6));
    const su = seg / Math.max(1, segCount - 1);
    const pAng = (pillar / 6) * Math.PI * 2 + Math.PI / 6;
    const side: -1 | 1 = Math.cos(pAng) < 0 ? -1 : 1;

    // Form 1: Clamped bronze binding straps holding the 18 monolith slabs shut
    const altPos: Vec3 = [
      Math.cos(pAng) * 1.56,
      0.55 + su * 3.65,
      Math.sin(pAng) * 1.32,
    ];

    // Form 2: 6 Cantilevered floating measurement calipers & disconnected negative-space edge-markers orbiting at r = 3.2..3.9m!
    const rad = 2.95 + Math.sin(su * Math.PI * 2 + pillar) * 0.72;
    const my = 0.85 + su * 5.65;
    const mx = Math.cos(pAng + su * 0.35) * rad;
    const mz = Math.sin(pAng + su * 0.35) * rad * 0.72;

    return {
      name: `InsideOutCaliper_${pillar}_${idx}`,
      isExteriorArmor: true,
      geoKind: seg % 5 === 0 ? 'pointedKneeSpire' : 'chassisRailBeam',
      matKey: seg % 4 === 0 ? 'mirrorChrome' : 'hydraulicBrass',
      baseScale: [0.24, 0.34, 0.24],
      truckPos: altPos,
      truckRot: [0, -pAng, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.18 * Math.sin(su * Math.PI), -pAng, side * 0.32],
      window: [0.24 + pillar * 0.05, 0.90],
      hingeArc: [side * 0.52, 0.24, 0.28],
      beastAnim: makeAnim(gait, 'wing', side, pillar % 4, su, [0, 3.2, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Suspended Disconnected Negative-Space Amber-Cyan Void Spine floating INSIDE the hollow air!
  for (let h = 0; h < 280; h++) {
    const hu = h / 279;
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;

    // Form 1: Razor-thin glowing vertical cyan faultline peeking from the monolith front seam
    const altPos: Vec3 =
      h === 0
        ? [0, 2.45, 1.24]
        : [Math.sin(hu * Math.PI * 4) * 0.14, 0.65 + hu * 3.55, 1.18];

    let mPos: Vec3;
    let mRot: Vec3 = [0, 0, 0];
    let geoKind: GeoKind = 'ocularIrisRing';
    let matKey: ForgeMaterialKey = h % 2 === 0 ? 'opticCyan' : 'energonOrange';
    let scale: Vec3 = [0.26, 0.22, 0.26];

    if (h === 0) {
      mPos = [0, 3.85, 0.35];
      geoKind = 'ocularIrisRing';
      matKey = 'opticCyan';
      scale = [0.58, 0.58, 0.58];
    } else {
      // 9 floating disconnected glowing phantom-rings suspended in the empty center cavity (touching NOTHING!)
      const ringIdx = (h - 1) % 9;
      const segU = Math.floor((h - 1) / 9) / 30;
      const rAng = segU * Math.PI * 2;
      const ringY = 1.15 + (ringIdx / 8) * 4.95;
      const ringShiftX = -Math.sin((ringIdx / 8) * Math.PI * 2.5) * 0.65;
      const ringR = 0.42 + Math.sin((ringIdx / 8) * Math.PI) * 0.52;
      mPos = [
        ringShiftX + Math.cos(rAng) * ringR,
        ringY + Math.sin(rAng * 2) * 0.12,
        0.15 + Math.sin(rAng) * ringR * 0.65,
      ];
      mRot = [0.45, rAng, 0.25];
      geoKind = h % 4 === 0 ? 'matrixCoreCrystal' : 'armorWingFin';
      matKey = ringIdx % 2 === 0 ? 'opticCyan' : 'energonOrange';
      scale = [0.24, 0.20, 0.28];
    }

    col.add({
      name: h === 0 ? 'InsideOutVoidAnchor_0' : `InsideOutPhantomCore_${h}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale: scale,
      truckPos: altPos,
      truckRot: [0, 0, 0],
      mechaPos: mPos,
      mechaRot: mRot,
      window: [0.34 + (h % 5) * 0.04, 0.96],
      hingeArc: [side * 0.22, 0.28, 0.32],
      beastAnim: makeAnim(gait, 'head', side, 0, hu, [0, 3.2, 0]),
      limbBinding: 'torso',
    });
  }

  return col.finalize();
}

// ============================================================================
// 2. p_escher_stair — 🪜 零号档案·重力折梯 (4-Gravity Impossible Penrose Staircase Organism)
// Form 1: Tilted Flat Hovering Architectural Blueprint Diamond etched with folded stair-treads
// Form 2: Monumental 3D Closed Penrose/Escher Impossible Stairway Loop with 4 orthogonal flights
//         (walking on floor, left wall, ceiling, right wall) + 24 multi-gravity counter-swinging brass pendulums!
// ============================================================================
function buildEscherStair2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'medusa_pulse';

  // Helper: 4 orthogonal impossible staircase flights forming a closed 3D Penrose spatial paradox loop!
  // Flight 0: Bottom-Front rising Right -> Flight 1: Right-Side climbing Up-Back ->
  // Flight 2: Top-Back crossing Left (UPSIDE-DOWN steps!) -> Flight 3: Left-Side descending Down-Front!
  const addStairFlight = (
    group: 'windshield_matrix' | 'grille_abdomen' | 'smokestack_shoulders' | 'chassis_legs_wings',
    flightId: 0 | 1 | 2 | 3
  ) => {
    col.padGroupToQuota(group, (idx, needed) => {
      const stepsInFlight = 22;
      const stepIdx = idx % stepsInFlight;
      const layer = Math.floor(idx / stepsInFlight);
      const layerCount = Math.max(1, Math.floor(needed / stepsInFlight));
      const lu = layer / Math.max(1, layerCount - 1); // across step width (-1..+1)
      const su = stepIdx / (stepsInFlight - 1); // along flight (0..1)
      const side: -1 | 1 = lu < 0.5 ? -1 : 1;
      const wOff = (lu - 0.5) * 1.15;

      // Form 1: Flat hovering isometric diamond drafting-plate (y = 0.55..4.45m, z ~ 0)
      const fAng = (flightId / 4) * Math.PI * 2 + Math.PI * 0.25;
      const r1 = 0.45 + su * 1.75;
      const altPos: Vec3 = [
        Math.cos(fAng) * r1 - Math.sin(fAng) * wOff * 0.55,
        2.45 + Math.sin(fAng) * r1 + Math.cos(fAng) * wOff * 0.55,
        (lu - 0.5) * 0.28 + (flightId % 2 === 0 ? 0.08 : -0.08),
      ];

      // Form 2: Monumental 5.8m x 5.8m 3D Closed Penrose Stairway Loop centered at (0, 3.65, 0)
      const L = 2.45;
      let mx = 0;
      let my = 3.65;
      let mz = 0;
      let mRot: Vec3 = [0, 0, 0];
      // Sawtooth stair-step kick along each flight!
      const stepRiser = (stepIdx % 2 === 0 ? 0.14 : -0.06);

      if (flightId === 0) {
        // Bottom flight climbing from left-front (-L, 1.25, +L*0.6) to right-front (+L, 2.55, +L*0.35)
        mx = -L + su * (2 * L);
        my = 1.25 + su * 1.35 + stepRiser;
        mz = 1.45 - su * 0.55 + wOff;
        mRot = [0, 0, 0.25];
      } else if (flightId === 1) {
        // Right vertical wall-flight (GRAVITY POINTS RIGHT!) climbing from (2.55, 2.35, 0.85) to (2.15, 6.05, -1.25)
        mx = 2.45 - su * 0.35 + stepRiser;
        my = 2.25 + su * 3.85;
        mz = 0.85 - su * 2.15 + wOff;
        mRot = [0, 0, Math.PI * 0.5];
      } else if (flightId === 2) {
        // Ceiling inverted flight (UPSIDE-DOWN GRAVITY!) crossing from (+L, 6.05, -1.25) to (-L, 5.15, -0.55)
        mx = L - su * (2 * L);
        my = 6.05 - su * 0.95 - stepRiser;
        mz = -1.25 + su * 0.70 + wOff;
        mRot = [Math.PI, 0, -0.18];
      } else {
        // Left vertical wall-flight (GRAVITY POINTS LEFT!) descending from (-2.45, 5.25, -0.55) back to (-2.45, 1.35, 1.45)
        mx = -2.45 + su * 0.25 - stepRiser;
        my = 5.25 - su * 3.90;
        mz = -0.55 + su * 2.0 + wOff;
        mRot = [0, 0, -Math.PI * 0.5];
      }

      const isBalustrade = layer === 0 || layer === layerCount - 1;
      return {
        name: `EscherFlight_${flightId}_${stepIdx}_${idx}`,
        isExteriorArmor: true,
        geoKind: isBalustrade ? 'chassisRailBeam' : 'armorPlateWide',
        matKey: isBalustrade
          ? 'hydraulicBrass'
          : stepIdx % 2 === 0
            ? 'ivoryWhiteClearcoat'
            : flightId % 2 === 0
              ? 'oceanicCobalt'
              : 'darkGunmetal',
        baseScale: isBalustrade ? [0.24, 0.36, 0.24] : [0.46, 0.22, 0.42],
        truckPos: altPos,
        truckRot: [0, 0, fAng],
        mechaPos: [mx, my, mz],
        mechaRot: mRot,
        window: [0.16 + flightId * 0.08, 0.84 + (stepIdx % 4) * 0.03],
        hingeArc: [Math.cos(fAng) * 0.42, Math.sin(fAng) * 0.42, 0.25],
        beastAnim: makeAnim(gait, 'wing', side, flightId, su, [0, 3.65, 0]),
        limbBinding: 'torso',
      };
    });
  };
  addStairFlight('windshield_matrix', 0);
  addStairFlight('grille_abdomen', 1);
  addStairFlight('smokestack_shoulders', 2);
  addStairFlight('chassis_legs_wings', 3);

  // GROUP 4: six_wheels (360) — 24 Multi-Gravity Brass Pendulums pointing UP, DOWN, LEFT, and RIGHT simultaneously!
  col.padGroupToQuota('six_wheels', (idx, needed) => {
    const pendId = idx % 24;
    const axis = pendId % 4; // 0: down, 1: right, 2: up (anti-gravity!), 3: left
    const seg = Math.floor(idx / 24);
    const segCount = Math.max(1, Math.floor(needed / 24));
    const su = seg / Math.max(1, segCount - 1);
    const slotU = (Math.floor(pendId / 4) + 0.5) / 6;
    const side: -1 | 1 = pendId % 2 === 0 ? -1 : 1;

    // Form 1: Etched radial compass ticks around the flat diamond blueprint
    const cAng = (pendId / 24) * Math.PI * 2;
    const altPos: Vec3 = [
      Math.cos(cAng) * (1.25 + su * 0.85),
      2.45 + Math.sin(cAng) * (1.25 + su * 0.85),
      0.26,
    ];

    // Form 2: Pendulums hanging from each of the 4 flights along 4 MUTUALLY CONTRADICTORY gravity vectors!
    let anchor: Vec3;
    let dir: Vec3;
    if (axis === 0) {
      anchor = [-1.8 + slotU * 3.6, 1.85, 1.05];
      dir = [0, -1.15, 0]; // Normal gravity down
    } else if (axis === 1) {
      anchor = [2.25, 2.45 + slotU * 3.2, -0.15];
      dir = [1.25, 0, 0]; // Sideways gravity RIGHT!
    } else if (axis === 2) {
      anchor = [-1.8 + slotU * 3.6, 5.75, -0.85];
      dir = [0, 1.12, 0]; // Inverted gravity UPWARD!
    } else {
      anchor = [-2.25, 2.25 + slotU * 3.2, 0.35];
      dir = [-1.25, 0, 0]; // Sideways gravity LEFT!
    }

    const isBob = seg >= segCount - 3;
    const mPos: Vec3 = [
      anchor[0] + dir[0] * su,
      Math.max(0.45, Math.min(6.95, anchor[1] + dir[1] * su)),
      anchor[2] + dir[2] * su,
    ];

    return {
      name: `EscherPendulum_${axis}_${pendId}_${idx}`,
      isExteriorArmor: true,
      geoKind: isBob ? 'planetaryGear' : 'hydraulicInnerRod',
      matKey: isBob
        ? axis % 2 === 0
          ? 'amberSolarTranslucent'
          : 'mirrorChrome'
        : 'hydraulicBrass',
      baseScale: isBob ? [0.34, 0.34, 0.24] : [0.18, 0.26, 0.18],
      truckPos: altPos,
      truckRot: [0, 0, cAng],
      mechaPos: mPos,
      mechaRot: [0, 0, axis * Math.PI * 0.5],
      window: [0.26 + axis * 0.05, 0.94],
      hingeArc: [dir[0] * 0.35, dir[1] * 0.35, 0.25],
      beastAnim: makeAnim(gait, 'tail', side, axis, su, anchor),
      limbBinding: 'torso',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Hovering Inverted Brass Plumb-Bob Core (`EscherPlumbCore_0`) + Floating Escher Arch Bridges!
  for (let h = 0; h < 280; h++) {
    const hu = h / 279;
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;
    const altPos: Vec3 =
      h === 0
        ? [0, 2.45, 0.45]
        : [Math.cos(hu * Math.PI * 6) * 0.65, 2.45 + Math.sin(hu * Math.PI * 6) * 0.65, 0.32];

    let mPos: Vec3;
    let mRot: Vec3 = [0, 0, 0];
    let geoKind: GeoKind = 'armorPlateTapered';
    let matKey: ForgeMaterialKey = h % 3 === 0 ? 'opticCyan' : 'hydraulicBrass';
    let scale: Vec3 = [0.28, 0.26, 0.28];

    if (h === 0) {
      mPos = [0, 3.65, 0.15];
      geoKind = 'ocularIrisRing';
      matKey = 'opticCyan';
      scale = [0.62, 0.62, 0.62];
    } else {
      // 3 impossible diagonal Möbius handrails piercing cleanly across the empty center of the stairwell!
      const rail = (h - 1) % 3;
      const ru = Math.floor((h - 1) / 3) / 92;
      const t = ru * 2 - 1; // -1..+1
      if (rail === 0) {
        mPos = [t * 2.15, 3.65 + t * 1.45, Math.sin(ru * Math.PI) * 0.85];
        mRot = [0.3, 0.4, 0.62];
      } else if (rail === 1) {
        mPos = [-t * 2.15, 3.65 + t * 1.45, -Math.sin(ru * Math.PI) * 0.85];
        mRot = [-0.3, -0.4, -0.62];
      } else {
        const ang = ru * Math.PI * 2;
        mPos = [Math.cos(ang) * 1.15, 3.65 + Math.sin(ang) * 1.15, Math.sin(ang * 2) * 0.48];
        mRot = [0, 0, ang];
      }
      geoKind = h % 5 === 0 ? 'pointedKneeSpire' : 'chassisRailBeam';
      matKey = rail === 2 ? 'opticCyan' : h % 2 === 0 ? 'hydraulicBrass' : 'ivoryWhiteClearcoat';
      scale = [0.24, 0.22, 0.34];
    }

    col.add({
      name: h === 0 ? 'EscherPlumbCore_0' : `EscherBridgeRail_${h}`,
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
      hingeArc: [side * 0.28, 0.28, 0.24],
      beastAnim: makeAnim(gait, 'head', side, 0, hu, [0, 3.65, 0]),
      limbBinding: 'torso',
    });
  }

  return col.finalize();
}

// ============================================================================
// 3. p_chronos_echo — ⏳ 零号档案·五重时滞体 (5 Overlapping Past/Present/Future Echoes)
// Form 1: Collapsed Zero-Second Vertical Sundial / Chronometer Blade (all 5 epochs stacked flat at t=0)
// Form 2: 5 Progressive Temporal Afterimages (t-2s Emerald -> t-1s Teal -> t=0 Chrome/Cyan -> t+1s Amber -> t+2s Crimson)
//         frozen mid-lunge along a twisted 7.4m 3D space-time helix, wired by taut golden causality strings!
// ============================================================================
function buildChronosEcho2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'medusa_pulse';

  const EPOCHS: readonly {
    c: Vec3;
    scaleR: number;
    matA: ForgeMaterialKey;
    matB: ForgeMaterialKey;
    tilt: number;
  }[] = [
    { c: [-2.85, 1.95, -0.95], scaleR: 0.92, matA: 'dragonEmerald', matB: 'darkGunmetal', tilt: -0.55 },
    { c: [-1.45, 3.05, -0.35], scaleR: 1.08, matA: 'oceanicCobalt', matB: 'biolumGelatinousBell', tilt: -0.28 },
    { c: [0.0, 4.05, 0.25], scaleR: 1.32, matA: 'mirrorChrome', matB: 'ivoryWhiteClearcoat', tilt: 0.0 },
    { c: [1.48, 4.95, -0.25], scaleR: 1.12, matA: 'hydraulicBrass', matB: 'amberSolarTranslucent', tilt: 0.28 },
    { c: [2.85, 5.75, -0.85], scaleR: 0.98, matA: 'crimsonFlameCoat', matB: 'venomViolet', tilt: 0.55 },
  ];

  // Helper: Each epoch is a sharp, non-humanoid faceted 5-petal star-crystal shard bloom (NOT a sphere or torso!)
  const addEpochGroup = (
    group: 'windshield_matrix' | 'grille_abdomen' | 'smokestack_shoulders' | 'chassis_legs_wings',
    epochList: readonly number[]
  ) => {
    col.padGroupToQuota(group, (idx, needed) => {
      const eLocal = idx % epochList.length;
      const epochId = epochList[eLocal]; // 0..4
      const ep = EPOCHS[epochId];
      const pt = Math.floor(idx / epochList.length);
      const ptTotal = Math.max(1, Math.floor(needed / epochList.length));
      const petal = pt % 6;
      const seg = Math.floor(pt / 6);
      const segCount = Math.max(1, Math.floor(ptTotal / 6));
      const su = seg / Math.max(1, segCount - 1);
      const side: -1 | 1 = ep.c[0] < 0 ? -1 : 1;

      // Form 1: All 5 time-slices collapsed tightly onto a vertical spinning sundial disc (y = 0.55..4.45m)
      const discAng = (pt / ptTotal) * Math.PI * 2 + epochId * 0.45;
      const discR = 0.35 + (epochId + 1) * 0.32;
      const altPos: Vec3 = [
        Math.cos(discAng) * discR,
        2.45 + Math.sin(discAng) * discR,
        (epochId - 2) * 0.14,
      ];

      // Form 2: 6-Blade Twisted Polyhedral Time-Shard Bloom at this epoch's 3D space-time coordinate!
      const pAng = (petal / 6) * Math.PI * 2 + epochId * 0.38;
      const bladeR = (0.28 + su * 1.12) * ep.scaleR;
      const twist = su * 0.65 + ep.tilt;
      const mx = ep.c[0] + Math.cos(pAng + twist) * bladeR * 0.85;
      const my = ep.c[1] + Math.sin(pAng + twist) * bladeR;
      const mz = ep.c[2] + Math.sin(su * Math.PI + petal) * 0.58 * ep.scaleR;

      return {
        name: `ChronosEpoch_${epochId}_${petal}_${idx}`,
        isExteriorArmor: true,
        geoKind: su > 0.78 ? 'pointedKneeSpire' : seg % 2 === 0 ? 'armorWingFin' : 'armorPlateTapered',
        matKey: seg % 3 === 0 ? ep.matB : ep.matA,
        baseScale: [0.36 * (1.15 - su * 0.35), 0.24, 0.42 * (1.15 - su * 0.35)],
        truckPos: altPos,
        truckRot: [0, 0, discAng],
        mechaPos: [mx, Math.max(0.55, Math.min(6.95, my)), mz],
        mechaRot: [ep.tilt, pAng, pAng + twist],
        window: [0.14 + epochId * 0.07, 0.78 + epochId * 0.04],
        hingeArc: [ep.c[0] * 0.22, (ep.c[1] - 3.8) * 0.22, 0.28],
        beastAnim: makeAnim(gait, 'wing', side, epochId % 4, su, ep.c),
        limbBinding: 'torso',
      };
    });
  };
  addEpochGroup('windshield_matrix', [0]);
  addEpochGroup('grille_abdomen', [1, 2]);
  addEpochGroup('smokestack_shoulders', [2, 3]);
  addEpochGroup('chassis_legs_wings', [3, 4]);

  // GROUP 4: six_wheels (360) — 6 Sweeping Golden Causality Ribbons & 3 Fractured Chronometer Arcs linking Past -> Future!
  col.padGroupToQuota('six_wheels', (idx, needed) => {
    const strand = idx % 6;
    const seg = Math.floor(idx / 6);
    const segCount = Math.max(1, Math.floor(needed / 6));
    const su = seg / Math.max(1, segCount - 1); // 0 (past) .. 1 (future)
    const side: -1 | 1 = su < 0.5 ? -1 : 1;

    // Form 1: Tall sharp vertical sundial gnomon spire slicing through the collapsed disc
    const altPos: Vec3 = [
      (strand - 2.5) * 0.14,
      0.45 + su * 4.05,
      0.32 + Math.sin(su * Math.PI) * 0.55,
    ];

    // Form 2: Taut sweeping sinusoidal causality ribbons threading from Epoch 0 (-2.85, 1.95) to Epoch 4 (+2.85, 5.75)!
    const sAng = (strand / 6) * Math.PI * 2 + su * Math.PI * 3.0;
    const envR = 0.55 + Math.sin(su * Math.PI) * 1.15;
    const mx = -3.1 + su * 6.2 + Math.cos(sAng) * envR * 0.32;
    const my = 1.75 + su * 4.2 + Math.sin(sAng) * envR * 0.78;
    const mz = -0.85 + Math.sin(su * Math.PI) * 1.15 + Math.cos(sAng) * envR * 0.65;

    return {
      name: `ChronosCausality_${strand}_${idx}`,
      isExteriorArmor: true,
      geoKind: seg % 5 === 0 ? 'planetaryGear' : 'chassisRailBeam',
      matKey: seg % 6 === 0 ? 'opticCyan' : seg % 2 === 0 ? 'hydraulicBrass' : 'amberSolarTranslucent',
      baseScale: [0.24, 0.22, 0.36],
      truckPos: altPos,
      truckRot: [0, 0, 0],
      mechaPos: [mx, Math.max(0.55, Math.min(6.95, my)), mz],
      mechaRot: [0.2, sAng * 0.5, 0.55],
      window: [0.24 + (strand % 5) * 0.05, 0.92],
      hingeArc: [side * 0.45, 0.25, 0.32],
      beastAnim: makeAnim(gait, 'tail', side, strand % 4, su, [0, 3.85, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Present-Zero Anchor (`ChronosZeroAnchor_0`) + 3 Broken Eccentric Dial-Rings!
  for (let h = 0; h < 280; h++) {
    const hu = h / 279;
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;
    const altPos: Vec3 =
      h === 0
        ? [0, 2.45, 0.85]
        : [Math.cos(hu * Math.PI * 2) * 1.85, 2.45 + Math.sin(hu * Math.PI * 2) * 1.85, 0.24];

    let mPos: Vec3;
    let mRot: Vec3 = [0, 0, 0];
    let geoKind: GeoKind = 'armorPlateTapered';
    let matKey: ForgeMaterialKey = h % 3 === 0 ? 'mirrorChrome' : 'hydraulicBrass';
    let scale: Vec3 = [0.28, 0.24, 0.30];

    if (h === 0) {
      mPos = [0, 4.05, 1.38];
      geoKind = 'ocularIrisRing';
      matKey = 'opticCyan';
      scale = [0.58, 0.58, 0.58];
    } else {
      // 3 broken, eccentric floating clockwork crescent arcs tilted across the timeline!
      const arcId = (h - 1) % 3;
      const au = Math.floor((h - 1) / 3) / 92;
      const ang = (arcId * 2.1) + au * Math.PI * 1.38;
      const R = 2.05 + arcId * 0.58;
      mPos = [
        Math.cos(ang) * R,
        3.85 + Math.sin(ang) * R * 0.86,
        (arcId - 1) * 0.72 + Math.cos(ang * 2) * 0.35,
      ];
      mRot = [arcId * 0.45, ang * 0.3, ang + Math.PI * 0.5];
      geoKind = h % 6 === 0 ? 'pointedKneeSpire' : 'armorWingFin';
      matKey = arcId === 0 ? 'dragonEmerald' : arcId === 1 ? 'opticCyan' : 'crimsonFlameCoat';
      scale = [0.28, 0.22, 0.36];
    }

    col.add({
      name: h === 0 ? 'ChronosZeroAnchor_0' : `ChronosBrokenDial_${h}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale: scale,
      truckPos: altPos,
      truckRot: [0, 0, hu * Math.PI * 2],
      mechaPos: mPos,
      mechaRot: mRot,
      window: [0.36 + (h % 5) * 0.04, 0.96],
      hingeArc: [side * 0.32, 0.24, 0.35],
      beastAnim: makeAnim(gait, 'head', side, 0, hu, [0, 3.85, 0]),
      limbBinding: 'torso',
    });
  }

  return col.finalize();
}

// ============================================================================
// 4. p_liquid_chime — 🎐 零号档案·反重力液铃 (Hollow 3D Chladni Acoustic Wave Lattice)
// Form 1: Inverted U-Shaped Obsidian-Chrome Tuning-Fork Monolith cradling a hovering chrome sphere
// Form 2: ZERO central body! 3 giant hyperbolic-paraboloid Chladni standing-wave saddle shells
//         + 24 hovering crescent tuning-bells + upward-falling anti-gravity mercury droplets!
// ============================================================================
function buildLiquidChime2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'medusa_pulse';

  // Helper: 3 giant concentric 3D Chladni hyperbolic-paraboloid saddle wave-shells (hollow center!)
  const addWaveShell = (
    group: 'windshield_matrix' | 'grille_abdomen' | 'smokestack_shoulders' | 'chassis_legs_wings',
    shellIdx: 0 | 1 | 2 | 3
  ) => {
    col.padGroupToQuota(group, (idx, needed) => {
      const rings = 10;
      const rIdx = idx % rings;
      const seg = Math.floor(idx / rings);
      const segCount = Math.max(1, Math.floor(needed / rings));
      const ru = rIdx / (rings - 1); // 0..1 radial band
      const theta = (seg / segCount) * Math.PI * 2;
      const side: -1 | 1 = Math.cos(theta) < 0 ? -1 : 1;

      // Form 1: Sleek inverted-U obsidian-chrome acoustic tuning-fork anvil (y = 0.45..4.35m)
      let altPos: Vec3;
      const u = idx / Math.max(1, needed - 1);
      if (shellIdx === 0 || shellIdx === 1) {
        // Left & right thick vertical tuning-fork tines
        const tineSide = shellIdx === 0 ? -1 : 1;
        altPos = [
          tineSide * (1.15 + Math.cos(theta) * 0.28),
          1.45 + u * 2.90,
          Math.sin(theta) * 0.34,
        ];
      } else if (shellIdx === 2) {
        // Lower curved U-bridge joining both tines
        const archAng = Math.PI + u * Math.PI;
        altPos = [
          Math.cos(archAng) * 1.15,
          1.45 + Math.sin(archAng) * 0.95,
          Math.sin(theta) * 0.34,
        ];
      } else {
        // Suspended central liquid-mercury droplet core floating inside the tuning fork gap!
        const phi = u * Math.PI;
        altPos = [
          Math.sin(phi) * Math.cos(theta) * 0.68,
          2.65 + Math.cos(phi) * 0.82,
          Math.sin(phi) * Math.sin(theta) * 0.68,
        ];
      }

      // Form 2: True 3D Chladni Standing-Wave Saddle Shells stacked vertically with EMPTY space between them!
      // y(r, theta) = baseY + A * cos(n * theta) * (0.4 + 0.6 * r)
      const shellBaseY = [1.45, 2.85, 4.45, 5.85][shellIdx];
      const waveMode = [2, 3, 2, 3][shellIdx];
      const innerR = shellIdx === 1 || shellIdx === 2 ? 1.25 : 0.72; // Hollow open core!
      const outerR = [2.45, 3.45, 3.65, 2.65][shellIdx];
      const R = innerR + ru * (outerR - innerR);
      const saddleWave = Math.cos(theta * waveMode + shellIdx * 0.8) * (0.38 + ru * 0.55);
      const mx = Math.cos(theta) * R;
      const my = Math.max(0.55, Math.min(6.90, shellBaseY + saddleWave));
      const mz = Math.sin(theta) * R * 0.82;

      return {
        name: `ChimeWaveShell_${shellIdx}_${rIdx}_${idx}`,
        isExteriorArmor: true,
        geoKind: rIdx === rings - 1 ? 'armorWingFin' : seg % 3 === 0 ? 'armorPlatePauldron' : 'armorPlateFender',
        matKey:
          rIdx === rings - 1
            ? 'mirrorChrome'
            : shellIdx % 2 === 0
              ? seg % 2 === 0
                ? 'nautilusNacrePearl'
                : 'biolumGelatinousBell'
              : seg % 2 === 0
                ? 'oceanicCobalt'
                : 'dragonEmerald',
        baseScale: [0.46, 0.20, 0.44],
        truckPos: altPos,
        truckRot: [0, theta, 0],
        mechaPos: [mx, my, mz],
        mechaRot: [Math.sin(theta * waveMode) * 0.42, -theta, Math.cos(theta * waveMode) * 0.35],
        window: [0.14 + shellIdx * 0.08, 0.80 + shellIdx * 0.04],
        hingeArc: [Math.cos(theta) * 0.45, (shellIdx - 1.5) * 0.35, Math.sin(theta) * 0.35],
        beastAnim: makeAnim(gait, 'wing', side, shellIdx, ru, [0, 3.55, 0]),
        limbBinding: 'torso',
      };
    });
  };
  addWaveShell('windshield_matrix', 0);
  addWaveShell('grille_abdomen', 1);
  addWaveShell('smokestack_shoulders', 2);
  addWaveShell('chassis_legs_wings', 3);

  // GROUP 4: six_wheels (360) — 18 Oversized Hovering Crescent Tuning-Bells orbiting the outer perimeter!
  col.padGroupToQuota('six_wheels', (idx, needed) => {
    const bellId = idx % 18;
    const seg = Math.floor(idx / 18);
    const segCount = Math.max(1, Math.floor(needed / 18));
    const su = seg / Math.max(1, segCount - 1);
    const bAng = (bellId / 18) * Math.PI * 2;
    const side: -1 | 1 = Math.cos(bAng) < 0 ? -1 : 1;

    // Form 1: Concentric acoustic resonance rings around the tuning fork stem
    const altPos: Vec3 = [
      Math.cos(bAng) * (0.45 + su * 1.15),
      0.55 + (bellId % 3) * 0.28,
      Math.sin(bAng) * (0.45 + su * 1.15),
    ];

    // Form 2: 18 Sculpted C-Shaped Crescent Bells hovering freely in 3 tiers around the standing waves!
    const tier = bellId % 3;
    const orbitR = 3.15 + (tier === 1 ? 0.65 : 0.15);
    const centerY = 1.65 + tier * 1.95;
    const crescentAng = (su - 0.5) * Math.PI * 1.35;
    const cRad = 0.52;
    const cx = Math.cos(bAng) * orbitR;
    const cz = Math.sin(bAng) * orbitR * 0.82;
    const mx = cx + Math.cos(bAng) * Math.cos(crescentAng) * cRad;
    const my = centerY + Math.sin(crescentAng) * cRad;
    const mz = cz + Math.sin(bAng) * Math.cos(crescentAng) * cRad * 0.82;

    return {
      name: `ChimeCrescentBell_${bellId}_${idx}`,
      isExteriorArmor: true,
      geoKind: seg === 0 || seg === segCount - 1 ? 'pointedKneeSpire' : 'armorPlateTapered',
      matKey: tier === 1 ? 'mirrorChrome' : tier === 0 ? 'hydraulicBrass' : 'nautilusNacrePearl',
      baseScale: [0.30, 0.26, 0.30],
      truckPos: altPos,
      truckRot: [0, -bAng, 0],
      mechaPos: [mx, Math.max(0.55, Math.min(6.95, my)), mz],
      mechaRot: [0, -bAng, crescentAng],
      window: [0.24 + tier * 0.06, 0.92],
      hingeArc: [side * 0.52, 0.28, 0.28],
      beastAnim: makeAnim(gait, 'wing', side, tier, su, [0, 3.55, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Acoustic Focal Node (`LiquidChimeNode_0`) + 12 Upward-Falling Anti-Gravity Mercury Droplets!
  for (let h = 0; h < 280; h++) {
    const hu = h / 279;
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;
    const altPos: Vec3 =
      h === 0
        ? [0, 2.65, 0.78]
        : [Math.cos(hu * Math.PI * 8) * 0.42, 1.55 + hu * 2.45, Math.sin(hu * Math.PI * 8) * 0.42];

    let mPos: Vec3;
    let mRot: Vec3 = [0, 0, 0];
    let geoKind: GeoKind = 'matrixCoreCrystal';
    let matKey: ForgeMaterialKey = h % 2 === 0 ? 'mirrorChrome' : 'opticCyan';
    let scale: Vec3 = [0.28, 0.34, 0.28];

    if (h === 0) {
      mPos = [0, 3.65, 0.25];
      geoKind = 'ocularIrisRing';
      matKey = 'opticCyan';
      scale = [0.58, 0.58, 0.58];
    } else {
      // 12 upside-down teardrop columns of liquid chrome falling UPWARD through the hollow wave-center!
      const dropId = (h - 1) % 12;
      const dAng = (dropId / 12) * Math.PI * 2;
      const du = Math.floor((h - 1) / 12) / 22;
      const dR = 0.45 + (dropId % 3) * 0.38;
      mPos = [
        Math.cos(dAng) * dR,
        0.95 + du * 5.65,
        Math.sin(dAng) * dR,
      ];
      mRot = [Math.PI, dAng, 0]; // Inverted teardrops pointing UP!
      geoKind = du > 0.75 ? 'armorPlatePauldron' : 'pointedKneeSpire';
      matKey = dropId % 3 === 0 ? 'opticCyan' : dropId % 2 === 0 ? 'mirrorChrome' : 'biolumGelatinousBell';
      scale = [0.22 + du * 0.14, 0.34, 0.22 + du * 0.14];
    }

    col.add({
      name: h === 0 ? 'LiquidChimeNode_0' : `ChimeUpwardDrop_${h}`,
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
      hingeArc: [side * 0.24, 0.36, 0.24],
      beastAnim: makeAnim(gait, 'head', side, 0, hu, [0, 3.55, 0]),
      limbBinding: 'torso',
    });
  }

  return col.finalize();
}

// ============================================================================
// 5. p_paper_tesseract — 📐 零号档案·剪纸错维体 (Self-Intersecting Cross-Cap Hyper-Origami)
// Form 1: Tilted Razor-Sharp Stacked Origami Card-Deck balanced impossibly on one sharp corner tip!
// Form 2: Self-Intersecting 12-Fan Crimson/Ivory/Obsidian Cross-Cap Hyper-Origami Blossom passing cleanly
//         through itself along two 90° stitched seams + 8 detached hovering compass-needle vertices!
// ============================================================================
function buildPaperTesseract2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'medusa_pulse';

  // Helper: 12 sharp accordion-pleated Cross-Cap hyper-origami fans intersecting at impossible 90° topological seams!
  const addOrigamiFanGroup = (
    group: 'windshield_matrix' | 'grille_abdomen' | 'smokestack_shoulders' | 'chassis_legs_wings',
    fanStart: number,
    fanCount: number
  ) => {
    col.padGroupToQuota(group, (idx, needed) => {
      const localF = idx % fanCount;
      const fanId = fanStart + localF; // 0..11
      const seg = Math.floor(idx / fanCount);
      const segCount = Math.max(1, Math.floor(needed / fanCount));
      const rib = seg % 5;
      const rStep = Math.floor(seg / 5);
      const rSteps = Math.max(1, Math.floor(segCount / 5));
      const ru = rStep / Math.max(1, rSteps - 1); // 0 (center pinch) .. 1 (razor edge)
      const fu = rib / 4; // 0..1 across accordion fan width
      const side: -1 | 1 = fanId % 2 === 0 ? -1 : 1;

      // Form 1: Gravity-defying tilted diamond deck of 12 razor-sharp stacked origami cards balanced on 1 corner (y = 0.45..4.40m)!
      const cardOffset = (fanId - 5.5) * 0.16;
      const lx = (fu - 0.5) * 2.15;
      const ly = (ru - 0.5) * 2.15;
      // Rotate 45° so it balances impossibly on its sharp bottom corner!
      const altPos: Vec3 = [
        (lx - ly) * 0.707,
        2.42 + (lx + ly) * 0.707,
        cardOffset,
      ];

      // Form 2: Mathematical Pinched Cross-Cap / Self-Intersecting Origami Blossom!
      // Alternating fans occupy orthogonal XY / YZ / XZ topological planes that pierce right through each other!
      const planeMode = fanId % 3; // 0: XY fan, 1: YZ self-intersecting fan, 2: 45° twisted Cross-Cap fan
      const sectorAng = (Math.floor(fanId / 3) / 4) * Math.PI * 2 + (fu - 0.5) * 1.05;
      const accordionZig = (rib % 2 === 0 ? 1 : -1) * (0.14 + ru * 0.24);
      const R = 0.35 + ru * 3.15;
      let mx: number;
      let my: number;
      let mz: number;
      let mRot: Vec3;

      if (planeMode === 0) {
        mx = Math.cos(sectorAng) * R;
        my = 3.75 + Math.sin(sectorAng) * R * 0.92;
        mz = accordionZig + Math.sin(sectorAng * 2) * 0.55 * ru;
        mRot = [accordionZig * 1.4, 0, sectorAng];
      } else if (planeMode === 1) {
        mx = accordionZig + Math.cos(sectorAng * 2) * 0.55 * ru;
        my = 3.75 + Math.sin(sectorAng) * R * 0.92;
        mz = Math.cos(sectorAng) * R * 0.85;
        mRot = [sectorAng, Math.PI * 0.5, accordionZig * 1.4];
      } else {
        // Cross-cap twisted saddle fan!
        const cx = Math.cos(sectorAng) * R * 0.88;
        const cy = Math.sin(sectorAng) * R * 0.86;
        mx = cx * 0.78 - cy * 0.32;
        my = 3.75 + cy * 0.88;
        mz = cx * 0.58 + accordionZig;
        mRot = [0.65, sectorAng * 0.5, sectorAng];
      }

      const isEdgeFold = rStep >= rSteps - 2;
      return {
        name: `PaperOrigamiFan_${fanId}_${rib}_${idx}`,
        isExteriorArmor: true,
        geoKind: isEdgeFold ? 'armorWingFin' : 'armorPlateWide',
        matKey:
          isEdgeFold
            ? 'hydraulicBrass'
            : planeMode === 0
              ? 'crimsonFlameCoat'
              : planeMode === 1
                ? 'ivoryWhiteClearcoat'
                : 'carbonStealth',
        baseScale: isEdgeFold ? [0.42, 0.18, 0.52] : [0.54, 0.18, 0.46],
        truckPos: altPos,
        truckRot: [0, 0, Math.PI * 0.25],
        mechaPos: [mx, Math.max(0.50, Math.min(6.95, my)), mz],
        mechaRot: mRot,
        window: [0.14 + (fanId % 6) * 0.04, 0.82 + (fanId % 3) * 0.04],
        hingeArc: [Math.cos(sectorAng) * 0.52, Math.sin(sectorAng) * 0.42, 0.32],
        beastAnim: makeAnim(gait, 'wing', side, fanId % 4, ru, [0, 3.75, 0]),
        limbBinding: 'torso',
      };
    });
  };
  addOrigamiFanGroup('windshield_matrix', 0, 3);
  addOrigamiFanGroup('grille_abdomen', 3, 3);
  addOrigamiFanGroup('smokestack_shoulders', 6, 3);
  addOrigamiFanGroup('chassis_legs_wings', 9, 3);

  // GROUP 4: six_wheels (360) — 8 Detached Floating Compass-Needle Hyper-Vertices hovering outside the origami!
  col.padGroupToQuota('six_wheels', (idx, needed) => {
    const vId = idx % 8;
    const seg = Math.floor(idx / 8);
    const segCount = Math.max(1, Math.floor(needed / 8));
    const su = seg / Math.max(1, segCount - 1);
    const sx: -1 | 1 = (vId & 1) ? 1 : -1;
    const sy: -1 | 1 = (vId & 2) ? 1 : -1;
    const sz: -1 | 1 = (vId & 4) ? 1 : -1;

    // Form 1: Sharp brass corner clasps framing the 4 tilted edges of the balanced diamond card-deck
    const cAng = (vId / 8) * Math.PI * 2;
    const altPos: Vec3 = [
      Math.cos(cAng) * (1.72 + su * 0.35),
      2.42 + Math.sin(cAng) * (1.72 + su * 0.35),
      (sz) * 0.55,
    ];

    // Form 2: 8 Detached Floating Bi-Pyramidal Compass-Needles aligned to the 8 corners of an invisible 4D tesseract!
    const dist = 2.65 + (su - 0.5) * 1.15;
    const mx = sx * dist * 0.96;
    const my = Math.max(0.65, Math.min(6.85, 3.75 + sy * dist * 0.82));
    const mz = sz * dist * 0.68;

    return {
      name: `PaperVertexNeedle_${vId}_${idx}`,
      isExteriorArmor: true,
      geoKind: seg < 5 || seg > segCount - 6 ? 'pointedKneeSpire' : 'armorPlateTapered',
      matKey: seg % 3 === 0 ? 'crimsonFlameCoat' : seg % 2 === 0 ? 'hydraulicBrass' : 'ivoryWhiteClearcoat',
      baseScale: [0.28 * (1.15 - Math.abs(su - 0.5)), 0.28 * (1.15 - Math.abs(su - 0.5)), 0.42],
      truckPos: altPos,
      truckRot: [0, 0, cAng],
      mechaPos: [mx, my, mz],
      mechaRot: [sy * 0.65, sx * 0.75, sx * sy * 0.78],
      window: [0.26 + (vId % 4) * 0.05, 0.94],
      hingeArc: [sx * 0.55, sy * 0.45, sz * 0.45],
      beastAnim: makeAnim(gait, 'wing', sx, vId % 4, su, [0, 3.75, 0]),
      limbBinding: 'torso',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Stitched Self-Intersection Seam Core (`PaperSeamCore_0`) + Glowing Cross-Cap Stitch Lines!
  for (let h = 0; h < 280; h++) {
    const hu = h / 279;
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;
    const altPos: Vec3 =
      h === 0
        ? [0, 2.42, 1.05]
        : [(hu - 0.5) * 2.45, 2.42, 0.96];

    let mPos: Vec3;
    let mRot: Vec3 = [0, 0, 0];
    let geoKind: GeoKind = 'chassisRailBeam';
    let matKey: ForgeMaterialKey = h % 2 === 0 ? 'hydraulicBrass' : 'crimsonOptic';
    let scale: Vec3 = [0.24, 0.24, 0.34];

    if (h === 0) {
      mPos = [0, 3.75, 0.32];
      geoKind = 'ocularIrisRing';
      matKey = 'crimsonOptic';
      scale = [0.60, 0.60, 0.60];
    } else {
      // Glowing cross-stitch topological seams tracing where the 3 orthogonal origami planes slice through each other!
      const axis = (h - 1) % 3;
      const au = Math.floor((h - 1) / 3) / 92;
      const span = (au - 0.5) * 5.8;
      if (axis === 0) {
        mPos = [span, 3.75, Math.sin(au * Math.PI * 6) * 0.14];
        mRot = [0, 0, Math.PI * 0.5];
      } else if (axis === 1) {
        mPos = [Math.sin(au * Math.PI * 6) * 0.14, Math.max(0.75, Math.min(6.75, 3.75 + span)), 0];
        mRot = [0, 0, 0];
      } else {
        mPos = [0, 3.75 + Math.sin(au * Math.PI * 6) * 0.14, span * 0.72];
        mRot = [Math.PI * 0.5, 0, 0];
      }
      geoKind = h % 4 === 0 ? 'matrixCoreCrystal' : 'chassisRailBeam';
      matKey = h % 5 === 0 ? 'crimsonOptic' : 'hydraulicBrass';
      scale = [0.22, 0.22, 0.32];
    }

    col.add({
      name: h === 0 ? 'PaperSeamCore_0' : `PaperCrossSeam_${h}`,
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
      hingeArc: [side * 0.25, 0.25, 0.25],
      beastAnim: makeAnim(gait, 'head', side, 0, hu, [0, 3.75, 0]),
      limbBinding: 'torso',
    });
  }

  return col.finalize();
}

export function buildUnindexedParadox2480(charId: UnindexedParadoxId): FullForgePartBlueprint[] {
  switch (charId) {
    case 'p_insideout':
      return buildInsideOut2480();
    case 'p_escher_stair':
      return buildEscherStair2480();
    case 'p_chronos_echo':
      return buildChronosEcho2480();
    case 'p_liquid_chime':
      return buildLiquidChime2480();
    case 'p_paper_tesseract':
      return buildPaperTesseract2480();
  }
}
