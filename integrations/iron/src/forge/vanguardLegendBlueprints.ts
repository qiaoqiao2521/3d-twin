/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type ForgeMaterialKey } from './forgeGeometriesAndMaterials';
import { type BeastAnimMeta, type BeastGaitFamily } from './beastLocomotion';
import { type FullForgePartBlueprint } from './forgeAssembly514';
import { createCollector } from './forgeCharacters';

export type VanguardLegendId =
  | 'v_anubis'
  | 'v_valkyrie'
  | 'v_locomotive'
  | 'v_samurai'
  | 'v_cerberus';

export const VANGUARD_LEGEND_IDS: readonly VanguardLegendId[] = [
  'v_anubis',
  'v_valkyrie',
  'v_locomotive',
  'v_samurai',
  'v_cerberus',
] as const;

export function isVanguardLegendCharacter(charId: string): charId is VanguardLegendId {
  return (
    charId === 'v_anubis' ||
    charId === 'v_valkyrie' ||
    charId === 'v_locomotive' ||
    charId === 'v_samurai' ||
    charId === 'v_cerberus'
  );
}

interface VanguardPalette {
  primary: ForgeMaterialKey;
  secondary: ForgeMaterialKey;
  armorAccent: ForgeMaterialKey;
  frame: ForgeMaterialKey;
  titanium: ForgeMaterialKey;
  optic: ForgeMaterialKey;
  core: ForgeMaterialKey;
  bladeCore: ForgeMaterialKey;
  helmPrefix: string;
  gait: BeastGaitFamily;
}

const VANGUARD_PALETTES: Record<VanguardLegendId, VanguardPalette> = {
  v_anubis: {
    primary: 'carbonStealth',
    secondary: 'oceanicCobalt',
    armorAccent: 'hydraulicBrass',
    frame: 'darkGunmetal',
    titanium: 'hydraulicBrass',
    optic: 'matrixCoreCyan',
    core: 'matrixCoreCyan',
    bladeCore: 'energonOrange',
    helmPrefix: 'AnubisJackalHelm',
    gait: 'feline_prowl',
  },
  v_valkyrie: {
    primary: 'ivoryWhiteClearcoat',
    secondary: 'hydraulicBrass',
    armorAccent: 'crimsonFlameCoat',
    frame: 'brushedTitanium',
    titanium: 'silverClearcoat',
    optic: 'opticCyan',
    core: 'opticCyan',
    bladeCore: 'opticCyan',
    helmPrefix: 'ValkyrieSeraphHelm',
    gait: 'avian_flap',
  },
  v_locomotive: {
    primary: 'hydraulicBrass',
    secondary: 'crimsonClearcoat',
    armorAccent: 'darkGunmetal',
    frame: 'carbonStealth',
    titanium: 'brushedTitanium',
    optic: 'energonOrange',
    core: 'energonOrange',
    bladeCore: 'energonOrange',
    helmPrefix: 'LocomotiveBoilerHelm',
    gait: 'sauropod_quad',
  },
  v_samurai: {
    primary: 'crimsonClearcoat',
    secondary: 'carbonStealth',
    armorAccent: 'hydraulicBrass',
    frame: 'darkGunmetal',
    titanium: 'silverClearcoat',
    optic: 'crimsonOptic',
    core: 'energonOrange',
    bladeCore: 'crimsonOptic',
    helmPrefix: 'SamuraiOniHelm',
    gait: 'feline_prowl',
  },
  v_cerberus: {
    primary: 'carbonStealth',
    secondary: 'crimsonFlameCoat',
    armorAccent: 'darkGunmetal',
    frame: 'darkGunmetal',
    titanium: 'brushedTitanium',
    optic: 'energonOrange',
    core: 'crimsonOptic',
    bladeCore: 'energonOrange',
    helmPrefix: 'CerberusHellHelm',
    gait: 'feline_prowl',
  },
};

type Vec3 = [number, number, number];

interface AltPoseSample {
  pos: Vec3;
  rot: Vec3;
  beastAnim?: BeastAnimMeta;
}

// ============================================================================
// 5 RADICALLY DISTINCT ALT-MODES (p = 0) — 100% ANIMATED, ZERO HOMOGENIZATION
// ============================================================================

function evalVanguardAltChest(id: VanguardLegendId, side: -1 | 1, u: number, v: number): AltPoseSample {
  const gait = VANGUARD_PALETTES[id].gait;
  switch (id) {
    case 'v_anubis': {
      // Sleek Regal Obsidian-Gold Solar Jackal Sphinx Ribcage & Nemes Pharaoh Mane
      const z = 0.05 + u * 1.48;
      const arch = Math.sin(u * Math.PI) * 0.24;
      const maneFlare = u > 0.68 ? (u - 0.68) * 1.35 : 0;
      return {
        pos: [
          side * (0.14 + v * (0.44 + maneFlare)),
          1.22 + (1 - v) * 0.34 + arch + maneFlare * 0.36,
          z,
        ],
        rot: [-0.14, side * 0.16, side * (0.12 + maneFlare * 0.35)],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.35, 0.2] },
      };
    }
    case 'v_valkyrie': {
      // Celestial Six-Winged Seraphic Starfighter Nose & Sleek Ivory-Gold Fuselage
      const z = -0.20 + u * 2.55;
      const taper = 1 - u * 0.68;
      return {
        pos: [
          side * (0.08 + v * 0.56 * taper),
          1.92 + (1 - v) * 0.26 + Math.sin(u * Math.PI) * 0.14,
          z,
        ],
        rot: [-0.10, side * -0.18 * taper, side * 0.14],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 2.0, 0.2] },
      };
    }
    case 'v_locomotive': {
      // Massive Victorian Cylindrical Copper Steam Boiler Barrel + Sealed Smokebox Door + Cowcatcher Prow!
      const isCowcatcher = u > 0.84;
      if (isCowcatcher) {
        const cu = (u - 0.84) / 0.16;
        return {
          pos: [side * (0.08 + v * (0.92 - cu * 0.52)), 0.32 + (1 - v) * 0.62 * (1 - cu * 0.45), 2.38 + cu * 0.96],
          rot: [0.48, side * -0.42, 0],
        };
      }
      // Seal the front circular boiler smokebox face (u in 0.74..0.84) so boiler is solid, not hollow!
      if (u > 0.74) {
        const du = (u - 0.74) / 0.10;
        const rad = du * 0.72;
        const theta = v * Math.PI;
        return {
          pos: [side * Math.sin(theta) * rad, 1.46 + Math.cos(theta) * rad, 2.38 + (1 - du) * 0.14],
          rot: [0, 0, side * -theta],
        };
      }
      const theta = v * Math.PI;
      const boilerR = 0.78;
      const z = -0.35 + (u / 0.74) * 2.72;
      return {
        pos: [side * Math.sin(theta) * boilerR, 1.46 + Math.cos(theta) * boilerR, z],
        rot: [0, 0, side * -theta],
      };
    }
    case 'v_samurai': {
      // Armored Sengoku Crimson War-Steed (赤备战马) Barding Chest & High Arched Neck
      const z = 0.10 + u * 1.56;
      const neckRise = u > 0.62 ? (u - 0.62) * 1.85 : 0;
      return {
        pos: [
          side * (0.14 + v * (0.48 - neckRise * 0.14)),
          1.36 + (1 - v) * 0.34 + neckRise,
          z,
        ],
        rot: [-0.26 * (u > 0.62 ? 1.8 : 0.6), side * 0.12, side * 0.14],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.45, 0.1] },
      };
    }
    case 'v_cerberus': {
      // Broad Muscular Molten-Ribbed Three-Headed Hellhound Torso & Spiked Collar
      const z = 0.05 + u * 1.54;
      const rib = Math.sin(u * Math.PI * 5.0) * 0.04;
      return {
        pos: [side * (0.18 + v * 0.64 + rib), 1.18 + (1 - v) * 0.36 + Math.sin(u * Math.PI) * 0.18, z],
        rot: [0.08, side * 0.14, side * 0.22],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.25, 0.1] },
      };
    }
  }
}

function evalVanguardAltSpine(id: VanguardLegendId, side: -1 | 1, u: number, v: number): AltPoseSample {
  const gait = VANGUARD_PALETTES[id].gait;
  switch (id) {
    case 'v_anubis': {
      // Lean Jackal Haunches & Long Regal Gold-Tipped Tail
      const z = -0.10 - u * 2.48;
      const tailRise = u > 0.52 ? Math.sin((u - 0.52) * Math.PI * 1.6) * 0.44 : 0;
      return {
        pos: [
          side * (0.06 + v * 0.38 * (1 - u * 0.72)),
          1.16 + tailRise - u * 0.16 + (1 - v) * 0.24,
          z,
        ],
        rot: [0.14, side * 0.10, 0],
        beastAnim: {
          gait,
          role: u > 0.45 ? 'tail' : 'body',
          side,
          limbIndex: 0,
          segU: u,
          pivot: [0, 1.18, -0.5],
        },
      };
    }
    case 'v_valkyrie': {
      // Swept Celestial Tail Stabilizer & Twin Astral Thruster Plumes
      const z = -0.25 - u * 2.65;
      return {
        pos: [
          side * (0.14 + v * 0.52 * (1 - u * 0.45)),
          1.84 + u * 0.48 + (1 - v) * 0.18,
          z,
        ],
        rot: [0.22, side * -0.16, side * -0.14],
        beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, 1.9, -0.4] },
      };
    }
    case 'v_locomotive': {
      // Victorian Engineer Cab + Glowing Coal Tender Box at Rear
      const isCab = u < 0.48;
      const z = -0.45 - u * 2.65;
      return {
        pos: [
          side * (0.18 + v * (isCab ? 0.96 : 0.86)),
          isCab ? 1.18 + (1 - v) * 1.38 : 0.92 + (1 - v) * 0.96,
          z,
        ],
        rot: [0, 0, 0],
      };
    }
    case 'v_samurai': {
      // War-Steed Saddle Armor + Flowing Crimson Sashimono Horse-Tail Plume
      const z = -0.05 - u * 2.52;
      const tailSweep = u > 0.56 ? Math.sin((u - 0.56) * Math.PI * 1.4) * 0.36 : 0;
      return {
        pos: [
          side * (0.10 + v * 0.48 * (1 - u * 0.65)),
          1.34 - (u > 0.56 ? (u - 0.56) * 0.58 : 0) + tailSweep + (1 - v) * 0.24,
          z,
        ],
        rot: [u > 0.56 ? -0.35 : 0.04, side * 0.08, 0],
        beastAnim: {
          gait,
          role: u > 0.52 ? 'tail' : 'body',
          side,
          limbIndex: 0,
          segU: u,
          pivot: [0, 1.32, -0.5],
        },
      };
    }
    case 'v_cerberus': {
      // Molten Spiked Hellhound Spine & Whipping Barbed Magma Tail
      const z = -0.08 - u * 2.75;
      const whipX = u > 0.48 ? Math.sin((u - 0.48) * Math.PI * 2.4) * 0.44 * side : 0;
      const whipY = u > 0.48 ? Math.sin((u - 0.48) * Math.PI * 1.5) * 0.58 : 0;
      return {
        pos: [
          side * (0.10 + v * 0.44 * (1 - u * 0.72)) + whipX,
          1.12 + whipY + (1 - v) * 0.26,
          z,
        ],
        rot: [0.16, side * 0.14, 0],
        beastAnim: {
          gait,
          role: u > 0.42 ? 'tail' : 'body',
          side,
          limbIndex: 0,
          segU: u,
          pivot: [0, 1.15, -0.5],
        },
      };
    }
  }
}

function evalVanguardAltForelimb(id: VanguardLegendId, side: -1 | 1, u: number, v: number): AltPoseSample {
  const gait = VANGUARD_PALETTES[id].gait;
  switch (id) {
    case 'v_anubis': {
      const y = 1.34 - u * 1.24;
      const z = 1.18 + Math.sin(u * Math.PI) * 0.28 + (u > 0.78 ? (u - 0.78) * 1.0 : 0);
      return {
        pos: [side * (0.64 + v * 0.18), Math.max(0.08, y), z],
        rot: [0.22 - u * 0.35, 0, 0],
        beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU: u, pivot: [side * 0.64, 1.32, 1.18] },
      };
    }
    case 'v_valkyrie': {
      // Inner Forward Canard Seraphic Wings
      const span = side * (0.56 + u * 2.15);
      const y = 2.02 + Math.sin(u * Math.PI * 0.75) * 0.52 - v * 0.14;
      const z = 1.05 - u * 0.68 - v * 0.24;
      return {
        pos: [span, y, z],
        rot: [0.06, side * -0.28, side * (0.20 - u * 0.26)],
        beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: u, pivot: [side * 0.44, 2.02, 0.9] },
      };
    }
    case 'v_locomotive': {
      // Sleek Tapered Cylindrical Victorian Smokestack Funnel (front) + Rounded Brass Steam Dome (mid) + Side Steam Cylinders!
      if (u < 0.24) {
        const su = u / 0.24;
        const ang = v * Math.PI;
        const flare = 0.22 + (su > 0.72 ? (su - 0.72) * 0.52 : su * 0.06);
        return {
          pos: [side * Math.sin(ang) * flare, 2.22 + su * 1.12, 1.82 + Math.cos(ang) * flare],
          rot: [0, side * ang, 0],
        };
      }
      if (u < 0.44) {
        const du = (u - 0.24) / 0.20;
        const ang = v * Math.PI;
        const domeR = 0.32 * Math.sin((1 - du * 0.65) * Math.PI * 0.5);
        return {
          pos: [side * Math.sin(ang) * domeR, 2.22 + du * 0.56, 0.56 + Math.cos(ang) * domeR],
          rot: [0, side * ang, 0],
        };
      }
      const cu = (u - 0.44) / 0.56;
      return {
        pos: [side * (0.98 + v * 0.22), 0.72 + (1 - v) * 0.36, 1.85 - cu * 1.45],
        rot: [Math.PI * 0.5, 0, 0],
      };
    }
    case 'v_samurai': {
      // Armored War-Steed Forelegs with Hoof Guards
      const y = 1.38 - u * 1.28;
      const z = 1.12 + Math.sin(u * Math.PI) * 0.30;
      return {
        pos: [side * (0.58 + v * 0.18), Math.max(0.08, y), z],
        rot: [0.24 - u * 0.42, 0, 0],
        beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU: u, pivot: [side * 0.58, 1.36, 1.12] },
      };
    }
    case 'v_cerberus': {
      // Flanking Left & Right Hellhound Heads (#2 & #3) + Heavy Muscular Fore-Claws!
      if (u < 0.46) {
        const hu = u / 0.46;
        const neckX = side * (0.62 + hu * 0.48);
        const neckY = 1.48 + hu * 0.62 + (1 - v) * 0.20;
        const neckZ = 1.42 + hu * 0.96;
        return {
          pos: [neckX, neckY, neckZ],
          rot: [-0.18 + hu * 0.22, side * 0.24, 0],
          beastAnim: { gait, role: 'head', side, limbIndex: side < 0 ? 1 : 2, segU: hu, pivot: [side * 0.58, 1.42, 1.35] },
        };
      }
      const lu = (u - 0.46) / 0.54;
      return {
        pos: [side * (0.78 + v * 0.22), Math.max(0.08, 1.28 - lu * 1.18), 1.16 + Math.sin(lu * Math.PI) * 0.24],
        rot: [0.22 - lu * 0.36, 0, 0],
        beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU: lu, pivot: [side * 0.78, 1.25, 1.16] },
      };
    }
  }
}

function evalVanguardAltHindlimb(id: VanguardLegendId, side: -1 | 1, u: number, v: number): AltPoseSample {
  const gait = VANGUARD_PALETTES[id].gait;
  switch (id) {
    case 'v_anubis': {
      const y = 1.28 - u * 1.18;
      const z = -1.16 - Math.sin(u * Math.PI) * 0.34;
      return {
        pos: [side * (0.64 + v * 0.18), Math.max(0.08, y), z],
        rot: [-0.28 + u * 0.42, 0, 0],
        beastAnim: { gait, role: 'hindleg', side, limbIndex: 1, segU: u, pivot: [side * 0.64, 1.26, -1.16] },
      };
    }
    case 'v_valkyrie': {
      // Lower Swept Celestial Thruster Pods & Astral Landing Skis
      const z = -0.35 - u * 1.95;
      return {
        pos: [side * (0.58 + v * 0.30), 1.56 - u * 0.24 + (1 - v) * 0.18, z],
        rot: [-0.14, side * -0.14, 0],
        beastAnim: { gait, role: 'body', side, limbIndex: 1, segU: u, pivot: [side * 0.58, 1.6, -0.6] },
      };
    }
    case 'v_locomotive': {
      // Heavy Steel Locomotive Chassis Underframe Beams & Side Coupling Rods
      const z = 1.95 - u * 4.55;
      return {
        pos: [side * (0.86 + v * 0.20), 0.56 + (1 - v) * 0.34, z],
        rot: [0, 0, 0],
      };
    }
    case 'v_samurai': {
      const y = 1.34 - u * 1.24;
      const z = -1.18 - Math.sin(u * Math.PI) * 0.36;
      return {
        pos: [side * (0.60 + v * 0.20), Math.max(0.08, y), z],
        rot: [-0.30 + u * 0.46, 0, 0],
        beastAnim: { gait, role: 'hindleg', side, limbIndex: 1, segU: u, pivot: [side * 0.60, 1.32, -1.18] },
      };
    }
    case 'v_cerberus': {
      const y = 1.24 - u * 1.14;
      const z = -1.18 - Math.sin(u * Math.PI) * 0.36;
      return {
        pos: [side * (0.76 + v * 0.22), Math.max(0.08, y), z],
        rot: [-0.32 + u * 0.44, 0, 0],
        beastAnim: { gait, role: 'hindleg', side, limbIndex: 1, segU: u, pivot: [side * 0.76, 1.22, -1.18] },
      };
    }
  }
}

function evalVanguardAltHeadAnchor(id: VanguardLegendId): Vec3 {
  switch (id) {
    case 'v_anubis':
      return [0, 1.88, 2.02];
    case 'v_valkyrie':
      return [0, 2.15, 2.38];
    case 'v_locomotive':
      return [0, 1.68, 2.48];
    case 'v_samurai':
      return [0, 2.18, 2.04];
    case 'v_cerberus':
      return [0, 1.62, 2.28];
  }
}

function evalVanguardAltCoreAnchor(
  id: VanguardLegendId,
  u: number,
  side: -1 | 1,
  altHead: Vec3
): AltPoseSample {
  const gait = VANGUARD_PALETTES[id].gait;
  if (id === 'v_locomotive') {
    return {
      pos: [side * (0.14 + u * 0.32), 1.48 + Math.sin(u * Math.PI) * 0.32, 1.55 - u * 2.85],
      rot: [0, 0, 0],
    };
  }
  const z = altHead[2] - 0.55 - u * 2.25;
  const yBase = id === 'v_valkyrie' ? 1.92 : id === 'v_samurai' ? 1.38 : 1.24;
  return {
    pos: [side * (0.12 + u * 0.24), yBase + Math.sin(u * Math.PI) * 0.20, z],
    rot: [0, 0, 0],
    beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, yBase, 0] },
  };
}

// ============================================================================
// BUILDER: 5 RADICALLY DISTINCT 2,480-PART VANGUARD LEGENDS (ZERO HOMOGENIZATION)
// ============================================================================

export function buildVanguardLegend2480(charId: VanguardLegendId): FullForgePartBlueprint[] {
  const pal = VANGUARD_PALETTES[charId];
  const col = createCollector();
  const altHead = evalVanguardAltHeadAnchor(charId);
  const isWheelVehicle = charId === 'v_locomotive';

  // ==========================================================================
  // GROUP 1: windshield_matrix (360) — RADICALLY BESPOKE CHEST SILHOUETTES + CORE
  // ==========================================================================
  const coreAnchor = evalVanguardAltCoreAnchor(charId, 0.25, 1, altHead);
  col.add({
    name: `${pal.helmPrefix}_MatrixCore`,
    group: 'windshield_matrix',
    isExteriorArmor: false,
    geoKind: 'matrixCoreCrystal',
    matKey: pal.core,
    baseScale: [0.46, 0.46, 0.46],
    truckPos: coreAnchor.pos,
    truckRot: [0, 0, 0],
    mechaPos: [0, charId === 'v_locomotive' ? 4.38 : 4.46, charId === 'v_locomotive' ? 0.86 : 0.48],
    mechaRot: [0, 0, 0],
    window: [0.32, 0.74],
    hingeArc: [0, 0.22, 0.34],
    beastAnim: coreAnchor.beastAnim,
    limbBinding: 'torso',
  });

  for (let i = 0; i < 3; i++) {
    const ra = evalVanguardAltCoreAnchor(charId, 0.3 + i * 0.12, i % 2 === 0 ? -1 : 1, altHead);
    col.add({
      name: `${pal.helmPrefix}_MatrixRing_${i}`,
      group: 'windshield_matrix',
      isExteriorArmor: false,
      geoKind: 'matrixTurbineRing',
      matKey: i === 0 ? pal.armorAccent : pal.titanium,
      baseScale: [0.58 + i * 0.14, 0.58 + i * 0.14, 0.26],
      truckPos: ra.pos,
      truckRot: [0, 0, i * 0.6],
      mechaPos: [0, charId === 'v_locomotive' ? 4.38 : 4.46, charId === 'v_locomotive' ? 0.88 : 0.50],
      mechaRot: [0, 0, i * 0.8],
      window: [0.34, 0.78],
      hingeArc: [0, 0.24, 0.36],
      spinRole: i === 0 ? 'matrix_ring_outer' : 'matrix_ring_inner',
      beastAnim: ra.beastAnim,
      limbBinding: 'torso',
    });
  }

  col.padGroupToQuota('windshield_matrix', (idx, needed) => {
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
    const halfIdx = Math.floor(idx / 2);
    const halfTotal = Math.max(1, Math.ceil(needed / 2));
    const u = halfIdx / Math.max(1, halfTotal - 1);
    const colIdx = halfIdx % 8;
    const rowIdx = Math.floor(halfIdx / 8);
    const rows = Math.max(1, Math.ceil(halfTotal / 8));
    const v = colIdx / 7;
    const w = rowIdx / Math.max(1, rows - 1);

    const alt = evalVanguardAltChest(charId, side, u, v);

    let mx: number;
    let my: number;
    let mz: number;
    let mRot: Vec3;
    let matKey: ForgeMaterialKey;
    let geoKind: FullForgePartBlueprint['geoKind'];
    let baseScale: Vec3;

    if (charId === 'v_anubis') {
      // Broad Ornate Egyptian Golden Pectoral Collar (Usekh) + Sleek Obsidian Pharaoh Breastplate!
      const isCollar = w > 0.64;
      const collarArc = v * Math.PI * 0.52;
      mx = isCollar
        ? side * (0.14 + Math.sin(collarArc) * 1.18)
        : side * (0.16 + v * 0.72 * (0.78 + w * 0.28));
      my = isCollar
        ? 4.78 + (w - 0.64) * 1.18 - Math.sin(collarArc) * 0.34
        : 3.74 + w * 1.24;
      mz = isCollar
        ? 0.44 + Math.cos(collarArc) * 0.32
        : 0.42 + Math.sin((1 - v) * Math.PI * 0.5) * 0.28;
      mRot = isCollar ? [-0.22, side * 0.30, side * -0.42] : [0.06, side * 0.24, side * -0.14];
      matKey = isCollar
        ? colIdx % 2 === 0
          ? 'hydraulicBrass'
          : 'oceanicCobalt'
        : rowIdx % 4 === 0
          ? 'hydraulicBrass'
          : 'carbonStealth';
      geoKind = isCollar ? 'armorPlateTapered' : 'armorPlateWide';
      baseScale = isCollar ? [0.46, 0.28, 0.32] : [0.44, 0.30, 0.32];
    } else if (charId === 'v_valkyrie') {
      // Sculpted Pearl-Ivory & Rose-Gold Angelic Corset Cuirass with Flared Winged Breast-Crest!
      const waistTaper = 0.62 + w * 0.52;
      const vSweep = v * 0.44;
      mx = side * (0.10 + v * 0.78 * waistTaper);
      my = 3.78 + w * 1.28 + vSweep * 0.48;
      mz = 0.42 + (1 - v) * 0.34 * Math.sin(w * Math.PI * 0.85);
      mRot = [-0.14, side * (0.34 - v * 0.14), side * 0.32];
      matKey = w > 0.78 || colIdx === 0 ? 'hydraulicBrass' : rowIdx % 5 === 0 ? 'crimsonFlameCoat' : 'ivoryWhiteClearcoat';
      geoKind = v > 0.7 ? 'armorWingFin' : 'armorPlateTapered';
      baseScale = [0.42, 0.28, 0.30];
    } else if (charId === 'v_locomotive') {
      // Ultra-Broad Cylindrical Copper Steam-Boiler Drum Chest with Glowing Firebox Grate!
      const drumAng = (v - 0.12) * Math.PI * 0.62;
      const drumR = 0.86;
      mx = side * (0.16 + Math.sin(Math.max(0, drumAng)) * drumR * 1.22);
      my = 3.72 + w * 1.44;
      mz = 0.42 + Math.cos(Math.max(0, drumAng)) * 0.54;
      const isRivetBand = rowIdx % 5 === 0;
      const isFurnaceSlot = w > 0.28 && w < 0.62 && colIdx <= 1 && rowIdx % 3 === 0;
      mRot = [0, side * drumAng * 0.65, 0];
      matKey = isFurnaceSlot
        ? 'energonOrange'
        : isRivetBand
          ? 'darkGunmetal'
          : colIdx % 3 === 0
            ? 'crimsonClearcoat'
            : 'hydraulicBrass';
      geoKind = isRivetBand ? 'armorPlatePauldron' : 'armorPlateWide';
      baseScale = [0.54, 0.38, 0.46];
    } else if (charId === 'v_samurai') {
      // Authentic Layered Lacquered Crimson O-Yoroi (大铠) Chest Armor with Golden Braided Lacing!
      const tierStep = Math.floor(w * 6) / 6;
      mx = side * (0.12 + v * 0.96 * (0.84 + tierStep * 0.20));
      my = 3.74 + w * 1.36;
      mz = 0.42 + (1 - v) * 0.30 + (rowIdx % 2) * 0.05;
      mRot = [-0.12, side * 0.22, 0];
      matKey = rowIdx % 3 === 0 ? 'hydraulicBrass' : colIdx % 4 === 0 ? 'carbonStealth' : 'crimsonClearcoat';
      geoKind = 'armorPlateWide';
      baseScale = [0.48, 0.26, 0.34];
    } else {
      // v_cerberus: Brutal Volcanic Magma-Ribbed Berserker Chest + Spiked Iron Collar!
      const isCollar = w > 0.78;
      const ribOut = Math.sin(w * Math.PI * 4.5) * 0.14;
      mx = side * (0.16 + v * 1.04 + ribOut);
      my = 3.74 + w * 1.42 + (isCollar ? v * 0.34 : 0);
      mz = 0.44 + (1 - v) * 0.34 + ribOut * 0.6;
      mRot = [isCollar ? -0.34 : 0.10, side * 0.28, side * (isCollar ? 0.36 : -0.18)];
      matKey = colIdx === 1 && rowIdx % 4 === 0
        ? 'energonOrange'
        : rowIdx % 2 === 0
          ? 'carbonStealth'
          : 'crimsonFlameCoat';
      geoKind = isCollar ? 'armorWingFin' : 'armorPlateTapered';
      baseScale = [0.50, 0.32, 0.38];
    }

    return {
      name: `${pal.helmPrefix}_Chest_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale,
      truckPos: alt.pos,
      truckRot: alt.rot,
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.32 + (idx % 6) * 0.03, 0.78 + (idx % 5) * 0.03],
      hingeArc: [side * 0.26, 0.22, 0.26],
      beastAnim: alt.beastAnim,
      limbBinding: 'torso',
    };
  });

  // ==========================================================================
  // GROUP 2: grille_abdomen (420) — BESPOKE WAIST / SKIRT / BELT / TENDERS
  // ==========================================================================
  col.padGroupToQuota('grille_abdomen', (idx, needed) => {
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
    const halfIdx = Math.floor(idx / 2);
    const halfTotal = Math.max(1, Math.ceil(needed / 2));
    const u = halfIdx / Math.max(1, halfTotal - 1);
    const colIdx = halfIdx % 7;
    const rowIdx = Math.floor(halfIdx / 7);
    const rows = Math.max(1, Math.ceil(halfTotal / 7));
    const v = colIdx / 6;
    const w = rowIdx / Math.max(1, rows - 1);

    const alt = evalVanguardAltSpine(charId, side, u, v);
    const isSkirt = w < 0.42;

    let mx: number;
    let my: number;
    let mz: number;
    let mRot: Vec3;
    let matKey: ForgeMaterialKey;

    if (charId === 'v_anubis') {
      // Pharaoh Shendyt Pleated Gold-Lapis Kilt & Long Center Hieroglyphic Loincloth!
      const isLoin = colIdx === 0 && isSkirt;
      mx = isLoin ? side * 0.14 : side * (0.14 + v * (isSkirt ? 0.78 : 0.46));
      my = isLoin ? 1.85 + w * 2.55 : isSkirt ? 2.48 + w * 1.48 : 3.06 + (w - 0.42) * 1.24;
      mz = isLoin ? 0.56 : 0.26 + (1 - v) * 0.24;
      mRot = [isSkirt ? -0.14 : 0, side * 0.14, side * (isSkirt ? 0.18 : 0)];
      matKey = isLoin || rowIdx % 3 === 0 ? 'hydraulicBrass' : colIdx % 2 === 0 ? 'oceanicCobalt' : 'carbonStealth';
    } else if (charId === 'v_valkyrie') {
      // High-Slit Flowing Angelic Tail-Coat Tassets & Hourglass Waist!
      mx = side * (0.10 + v * (isSkirt ? 0.88 : 0.36));
      my = isSkirt ? 2.15 + w * 2.15 : 3.12 + (w - 0.42) * 1.18;
      mz = isSkirt ? -0.05 + (1 - v) * 0.42 - (1 - w) * 0.24 : 0.26;
      mRot = [isSkirt ? 0.18 : 0, side * 0.22, side * (isSkirt ? 0.34 : 0)];
      matKey = colIdx % 3 === 0 ? 'hydraulicBrass' : 'ivoryWhiteClearcoat';
    } else if (charId === 'v_locomotive') {
      // Thick Heavy Brass Boiler-Belt & Pressure-Pipe Waist Pistons!
      mx = side * (0.20 + v * 0.84);
      my = 2.66 + w * 1.12;
      mz = 0.28 + (1 - v) * 0.36;
      mRot = [0, side * 0.12, 0];
      matKey = rowIdx % 3 === 0 ? 'darkGunmetal' : colIdx % 2 === 0 ? 'hydraulicBrass' : 'crimsonClearcoat';
    } else if (charId === 'v_samurai') {
      // Iconic Wide Flared Kusazuri (草摺) Four-Panel Samurai Waist Skirt!
      mx = side * (0.16 + v * (isSkirt ? 1.06 : 0.56));
      my = isSkirt ? 2.38 + w * 1.66 : 3.10 + (w - 0.42) * 1.18;
      mz = isSkirt ? 0.34 + (1 - v) * 0.24 + (1 - w) * 0.18 : 0.30;
      mRot = [isSkirt ? -0.26 : 0, side * 0.16, side * (isSkirt ? 0.30 : 0)];
      matKey = rowIdx % 2 === 0 ? 'crimsonClearcoat' : colIdx % 3 === 0 ? 'hydraulicBrass' : 'carbonStealth';
    } else {
      // v_cerberus: Heavy Chained Iron Hell-Belt & Jagged Fang Tassets!
      mx = side * (0.16 + v * (isSkirt ? 0.94 : 0.58));
      my = isSkirt ? 2.46 + w * 1.48 : 3.08 + (w - 0.42) * 1.18;
      mz = 0.32 + (1 - v) * 0.28;
      mRot = [isSkirt ? -0.18 : 0, side * 0.18, side * (isSkirt ? 0.24 : 0)];
      matKey = rowIdx % 4 === 0 ? 'brushedTitanium' : colIdx % 2 === 0 ? 'carbonStealth' : 'crimsonFlameCoat';
    }

    return {
      name: `${pal.helmPrefix}_Waist_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: true,
      geoKind: isSkirt ? 'armorPlateTapered' : 'armorPlateWide',
      matKey,
      baseScale: charId === 'v_locomotive' ? [0.46, 0.32, 0.40] : [0.38, 0.26, 0.30],
      truckPos: alt.pos,
      truckRot: alt.rot,
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.36 + (idx % 6) * 0.03, 0.80 + (idx % 5) * 0.03],
      hingeArc: [side * 0.18, 0.16, -0.18],
      beastAnim: alt.beastAnim,
      limbBinding: 'torso',
    };
  });

  // ==========================================================================
  // GROUP 3: smokestack_shoulders (480) — ICONIC BESPOKE PAULDRONS + ARMS
  // ==========================================================================
  col.padGroupToQuota('smokestack_shoulders', (idx, needed) => {
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
    const halfIdx = Math.floor(idx / 2);
    const halfTotal = Math.max(1, Math.ceil(needed / 2));
    const u = halfIdx / Math.max(1, halfTotal - 1);
    const v = (halfIdx % 6) / 5;
    const alt = evalVanguardAltForelimb(charId, side, u, v);

    // First 96 parts per side: SIGNATURE PAULDRONS (wildly different silhouettes per character!)
    if (halfIdx < 96) {
      const pu = halfIdx / 95;
      const pv = (halfIdx % 8) / 7;
      let mx: number;
      let my: number;
      let mz: number;
      let mRot: Vec3;
      let matKey: ForgeMaterialKey;
      let geoKind: FullForgePartBlueprint['geoKind'] = 'armorPlatePauldron';
      let baseScale: Vec3 = [0.48, 0.34, 0.44];
      let name = `${pal.helmPrefix}_Shoulder_${side < 0 ? 'L' : 'R'}_${idx}`;

      if (charId === 'v_anubis') {
        // Sweeping Gold-Lapis Pharaoh Wing-Pauldrons with Upward Pyramid Spires!
        mx = side * (1.28 + pu * 0.72);
        my = 4.92 + Math.sin(pu * Math.PI) * 0.56 + pv * 0.42;
        mz = -0.12 + pv * 0.42;
        mRot = [0.10, side * 0.26, side * (0.42 - pu * 0.36)];
        matKey = halfIdx % 3 === 0 ? 'hydraulicBrass' : halfIdx % 3 === 1 ? 'oceanicCobalt' : 'carbonStealth';
        geoKind = pv > 0.7 ? 'armorWingFin' : 'armorPlateTapered';
      } else if (charId === 'v_valkyrie') {
        // Sleek Layered Feathered Valkyrie Wing-Epaulets!
        mx = side * (1.16 + pu * 0.76);
        my = 4.96 + Math.sin(pu * Math.PI * 0.85) * 0.46 + pv * 0.32;
        mz = -0.14 + pv * 0.34;
        mRot = [0.12, side * -0.24, side * (0.52 - pu * 0.48)];
        matKey = pv > 0.72 ? 'hydraulicBrass' : 'ivoryWhiteClearcoat';
        geoKind = 'armorWingFin';
        baseScale = [0.46, 0.26, 0.42];
      } else if (charId === 'v_locomotive') {
        // Twin Towering Brass Smokestack Chimneys rising high above Massive Domed Boiler Pauldrons!
        const isChimney = halfIdx < 38;
        if (isChimney) {
          const cu = halfIdx / 37;
          const ang = (halfIdx % 6) * (Math.PI / 3);
          const flare = cu > 0.82 ? 1.38 : 1.0;
          mx = side * 1.48 + Math.cos(ang) * 0.22 * flare;
          my = 5.45 + cu * 1.48;
          mz = -0.22 + Math.sin(ang) * 0.22 * flare;
          mRot = [0, ang, 0];
          matKey = cu > 0.82 ? 'hydraulicBrass' : 'darkGunmetal';
          geoKind = 'smokestackPipe';
          baseScale = [0.34, 0.36, 0.34];
          name = `LocomotiveChimney_${side < 0 ? 'L' : 'R'}_${idx}`;
        } else {
          const du = (halfIdx - 38) / 57;
          mx = side * (1.34 + du * 0.88);
          my = 4.84 + Math.sin(du * Math.PI) * 0.64;
          mz = -0.28 + pv * 0.64;
          mRot = [0, side * 0.14, side * -0.24];
          matKey = halfIdx % 3 === 0 ? 'crimsonClearcoat' : 'hydraulicBrass';
          baseScale = [0.58, 0.42, 0.56];
        }
      } else if (charId === 'v_samurai') {
        // Iconic Massive Rectangular Hanging Sengoku O-Sode (大袖) Samurai Shoulder Shields!
        const sodeRow = Math.floor(pu * 6) / 6;
        mx = side * (1.42 + pv * 0.48 + (1 - sodeRow) * 0.18);
        my = 4.18 + sodeRow * 1.24;
        mz = -0.34 + pv * 0.72;
        mRot = [0, side * 0.10, side * -0.22];
        matKey = halfIdx % 3 === 0 ? 'hydraulicBrass' : halfIdx % 4 === 0 ? 'carbonStealth' : 'crimsonClearcoat';
        geoKind = 'armorPlateWide';
        baseScale = [0.46, 0.28, 0.52];
      } else {
        // v_cerberus: TWO COLOSSAL ROARING HELLHOUND SKULL PAULDRONS (Heads #2 & #3)!
        const skullU = pu;
        const isJaw = halfIdx >= 70;
        const isEar = halfIdx >= 56 && halfIdx < 70;
        const isEye = halfIdx === 52 || halfIdx === 53;
        if (isEar) {
          const eu = (halfIdx - 56) / 13;
          mx = side * (1.58 + eu * 0.32);
          my = 5.56 + eu * 0.78;
          mz = -0.05 - eu * 0.22;
          mRot = [-0.36, side * 0.22, side * -0.28];
          matKey = 'crimsonFlameCoat';
          geoKind = 'armorWingFin';
        } else if (isJaw) {
          const ju = (halfIdx - 70) / 25;
          mx = side * (1.46 + (ju % 0.5) * 0.48);
          my = 4.68 - ju * 0.14;
          mz = 0.18 + ju * 0.82;
          mRot = [0.28, side * 0.18, 0];
          matKey = ju > 0.7 ? 'energonOrange' : 'carbonStealth';
          geoKind = 'armorPlateTapered';
        } else {
          mx = side * (1.42 + Math.sin(skullU * Math.PI) * 0.58);
          my = 5.08 + Math.cos(skullU * Math.PI * 0.9) * 0.36;
          mz = 0.08 + pv * 0.88;
          mRot = [0.06, side * 0.22, side * -0.14];
          matKey = isEye ? 'energonOrange' : halfIdx % 3 === 0 ? 'crimsonFlameCoat' : 'carbonStealth';
          geoKind = 'armorPlatePauldron';
          baseScale = [0.54, 0.38, 0.56];
        }
        name = `CerberusShoulderHead_${side < 0 ? 'L' : 'R'}_${idx}`;
      }

      return {
        name,
        isExteriorArmor: true,
        geoKind,
        matKey,
        baseScale,
        truckPos: alt.pos,
        truckRot: alt.rot,
        mechaPos: [mx, my, mz],
        mechaRot: mRot,
        window: [0.38 + (idx % 5) * 0.03, 0.82 + (idx % 4) * 0.03],
        hingeArc: [side * 0.32, 0.28, 0.20],
        beastAnim: alt.beastAnim,
        limbBinding: side < 0 ? 'arm_l' : 'arm_r',
      };
    }

    // Remaining 144 parts per side: Sculpted Upper Arm + Forearm + Left Arm Signature Gear!
    const armU = (halfIdx - 96) / 143;
    const isFore = armU > 0.48;
    const ringAng = (halfIdx % 8) * (Math.PI / 4);
    const armR = charId === 'v_locomotive' ? 0.28 : charId === 'v_valkyrie' ? 0.16 : 0.21;
    const armX = side * (charId === 'v_locomotive' ? 1.54 : 1.38) + Math.cos(ringAng) * armR;
    const armY = 4.86 - armU * 1.58;
    const armZ = 0.04 + (isFore ? (armU - 0.48) * 0.72 : 0) + Math.sin(ringAng) * armR;

    // Signature left-arm shield/gauntlet/steam-cannon accents
    const isLeftGadget = side < 0 && isFore && halfIdx % 4 === 0;
    const gadgetOffX = isLeftGadget ? (charId === 'v_locomotive' ? -0.24 : -0.18) : 0;
    const gadgetOffZ = isLeftGadget ? 0.24 : 0;

    return {
      name: `${pal.helmPrefix}_Arm_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: isFore || halfIdx % 2 === 0,
      geoKind: isLeftGadget ? 'armorPlateTapered' : isFore ? 'armorPlateWide' : 'hydraulicOuterBarrel',
      matKey: isLeftGadget ? pal.armorAccent : halfIdx % 3 === 0 ? pal.secondary : pal.primary,
      baseScale: charId === 'v_locomotive' ? [0.42, 0.34, 0.42] : [0.34, 0.30, 0.34],
      truckPos: alt.pos,
      truckRot: alt.rot,
      mechaPos: [armX + gadgetOffX, armY, armZ + gadgetOffZ],
      mechaRot: [isFore ? -0.32 : 0.08, side * 0.12, 0],
      window: [0.42 + (idx % 5) * 0.03, 0.86 + (idx % 4) * 0.03],
      hingeArc: [side * 0.28, 0.18, 0.22],
      beastAnim: alt.beastAnim,
      limbBinding: side < 0 ? (isFore ? 'forearm_l' : 'arm_l') : isFore ? 'forearm_r' : 'arm_r',
    };
  });

  // ==========================================================================
  // GROUP 4: six_wheels (360) — ICONIC DORSAL TOTEMS (OR LOCOMOTIVE WHEELS/FLYWHEELS!)
  // ==========================================================================
  col.padGroupToQuota('six_wheels', (idx, needed) => {
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
    const halfIdx = Math.floor(idx / 2);
    const halfTotal = Math.max(1, Math.ceil(needed / 2));
    const u = halfIdx / Math.max(1, halfTotal - 1);
    const v = (halfIdx % 6) / 5;

    if (charId === 'v_anubis') {
      // ALT-MODE: Floating Golden Solar Sun-Disk Halo behind Jackal Head!
      // MECHA-MODE: Colossal Floating Golden ANKH (生命之符) + Twin Jackal Solar Rings!
      const isAnkhLoop = halfIdx < 92;
      const isAnkhCross = halfIdx >= 92 && halfIdx < 138;
      const haloTheta = u * Math.PI;
      const altPos: Vec3 = [
        side * Math.sin(haloTheta) * 1.12,
        2.35 + Math.cos(haloTheta) * 0.92,
        1.15 - v * 0.18,
      ];

      let mx: number;
      let my: number;
      let mz: number;
      if (isAnkhLoop) {
        const lt = (halfIdx / 91) * Math.PI;
        mx = side * Math.sin(lt) * 0.82;
        my = 6.45 + Math.cos(lt) * 1.04;
        mz = -0.62;
      } else if (isAnkhCross) {
        const ct = (halfIdx - 92) / 45;
        mx = side * (0.14 + ct * 1.62);
        my = 5.38 + (v - 0.5) * 0.20;
        mz = -0.62;
      } else {
        const st = (halfIdx - 138) / Math.max(1, halfTotal - 139);
        mx = side * (0.06 + v * 0.16);
        my = 3.55 + st * 1.85;
        mz = -0.62;
      }
      return {
        name: `AnubisAnkhHalo_${side < 0 ? 'L' : 'R'}_${idx}`,
        isExteriorArmor: true,
        geoKind: isAnkhLoop ? 'armorPlateTapered' : 'armorPlateWide',
        matKey: halfIdx % 6 === 0 ? 'oceanicCobalt' : 'hydraulicBrass',
        baseScale: [0.36, 0.30, 0.26],
        truckPos: altPos,
        truckRot: [0, 0, side * -haloTheta],
        mechaPos: [mx, my, mz],
        mechaRot: [0, 0, isAnkhLoop ? side * -((halfIdx / 91) * Math.PI) : 0],
        window: [0.42, 0.92],
        hingeArc: [side * 0.24, 0.34, -0.26],
        beastAnim: { gait: pal.gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 2.3, 1.1] },
        limbBinding: 'torso',
      };
    }

    if (charId === 'v_valkyrie') {
      // ALT-MODE: 6 Sweeping Celestial Seraph Wings + 3 Orbiting Golden Astrolabe Rings!
      // MECHA-MODE: 6 Asymmetrical Fanned Seraphic Wings + Triple Interlocking Astrolabe Clockwork Rings!
      const isAstrolabe = halfIdx < 60;
      if (isAstrolabe) {
        const ringIdx = halfIdx % 3;
        const ru = Math.floor(halfIdx / 3) / 19;
        const theta = ru * Math.PI;
        const rAlt = 1.25 + ringIdx * 0.42;
        const rMecha = 1.22 + ringIdx * 0.46;
        return {
          name: `ValkyrieAstrolabeRing_${ringIdx}_${side < 0 ? 'L' : 'R'}_${idx}`,
          isExteriorArmor: true,
          geoKind: 'armorPlateTapered',
          matKey: ringIdx === 1 && halfIdx % 4 === 0 ? 'opticCyan' : 'hydraulicBrass',
          baseScale: [0.34, 0.24, 0.24],
          truckPos: [
            side * Math.sin(theta) * rAlt,
            2.02 + Math.cos(theta) * rAlt * 0.85,
            0.35 - ringIdx * 0.45,
          ],
          truckRot: [ringIdx * 0.35, 0, side * -theta],
          mechaPos: [
            side * Math.sin(theta) * rMecha,
            5.15 + Math.cos(theta) * rMecha,
            -0.68 - ringIdx * 0.12,
          ],
          mechaRot: [ringIdx * 0.28, ringIdx * 0.22 * side, side * -theta],
          window: [0.40, 0.94],
          hingeArc: [side * 0.30, 0.28, -0.24],
          beastAnim: { gait: pal.gait, role: 'wing', side, limbIndex: ringIdx, segU: ru, pivot: [0, 2.02, 0.1] },
          limbBinding: 'torso',
        };
      }
      // 3 Tiers per side = 6 Iconic Seraph Wings!
      const wIdx = halfIdx - 60;
      const tier = wIdx % 3; // 0 = Upper Grand Wing, 1 = Mid Wing, 2 = Lower Swept Wing
      const wu = Math.floor(wIdx / 3) / 39;
      const altSpan = side * (0.68 + wu * (2.95 - tier * 0.32));
      const altY = 2.08 + Math.sin(wu * Math.PI * 0.72) * (1.15 - tier * 0.28) - tier * 0.26;
      const altZ = 0.20 - wu * 1.15 - tier * 0.56;

      const mechaSpan = side * (0.58 + wu * (2.68 - tier * 0.34));
      const mechaY = 5.45 - tier * 0.82 + Math.sin(wu * Math.PI * 0.76) * (1.65 - tier * 0.36);
      const mechaZ = -0.56 - wu * 0.52 - tier * 0.14;
      return {
        name: `ValkyrieSeraphWing_${tier}_${side < 0 ? 'L' : 'R'}_${idx}`,
        isExteriorArmor: true,
        geoKind: wu > 0.62 ? 'armorWingFin' : 'armorPlateTapered',
        matKey: wu > 0.86 && wIdx % 9 === 0 ? 'opticCyan' : tier === 1 ? 'hydraulicBrass' : 'ivoryWhiteClearcoat',
        baseScale: [0.58, 0.28, 0.72],
        truckPos: [altSpan, altY, altZ],
        truckRot: [0.08, side * (-0.30 - wu * 0.20), side * (0.34 - tier * 0.22 - wu * 0.42)],
        mechaPos: [mechaSpan, mechaY, mechaZ],
        mechaRot: [0.14, side * -0.38, side * (0.56 - tier * 0.34 - wu * 0.22)],
        window: [0.42, 0.94],
        hingeArc: [side * 0.34, 0.30, -0.22],
        beastAnim: { gait: pal.gait, role: 'wing', side, limbIndex: tier, segU: wu, pivot: [side * 0.42, 2.08, 0.1] },
        limbBinding: 'torso',
      };
    }

    if (charId === 'v_locomotive') {
      // ALT-MODE: 6 Massive Coupled Brass Steam Locomotive Driving Wheels (spinRole: 'wheel')!
      // MECHA-MODE: Twin Colossal Spinning Brass Clockwork Flywheel Turbines on the Back!
      const axleIdx = halfIdx % 3;
      const spokeIdx = Math.floor(halfIdx / 3);
      const wheelZ = axleIdx === 0 ? 1.48 : axleIdx === 1 ? 0.02 : -1.52;
      const wheelR = axleIdx === 2 ? 0.56 : 0.66;
      const ang = (spokeIdx / 60) * Math.PI * 2;
      const altPos: Vec3 = [
        side * (1.16 + (spokeIdx % 2) * 0.12),
        wheelR + Math.sin(ang) * (wheelR * 0.72),
        wheelZ + Math.cos(ang) * (wheelR * 0.72),
      ];
      // Mecha back: twin huge counter-rotating brass flywheels at x = ±1.18, y = 4.68, z = -0.82!
      const flyR = 0.88 + (axleIdx === 0 ? 0.28 : 0);
      const mx = side * 1.18 + Math.cos(ang) * flyR;
      const my = 4.72 + Math.sin(ang) * flyR;
      const mz = -0.82 - axleIdx * 0.14;
      return {
        name: `LocomotiveWheelFlywheel_${axleIdx}_${side < 0 ? 'L' : 'R'}_${idx}`,
        isExteriorArmor: true,
        geoKind: spokeIdx % 3 === 0 ? 'tireTreadRing' : 'armorPlateTapered',
        matKey: spokeIdx % 4 === 0 ? 'crimsonClearcoat' : spokeIdx % 2 === 0 ? 'hydraulicBrass' : 'darkGunmetal',
        baseScale: [0.34, 0.36, 0.36],
        truckPos: altPos,
        truckRot: [ang, 0, Math.PI * 0.5],
        mechaPos: [mx, my, mz],
        mechaRot: [0, 0, ang],
        window: [0.38, 0.88],
        hingeArc: [side * 0.28, 0.24, -0.32],
        spinRole: 'wheel',
        limbBinding: 'torso',
      };
    }

    if (charId === 'v_samurai') {
      // ALT-MODE: Twin Flowing Crimson War-Steed Saddle Pennants!
      // MECHA-MODE: Iconic Towering Twin Crossed SASHIMONO WAR-BANNERS (靠背双战旗) rising to y = 7.45m!
      const isPole = halfIdx < 36;
      if (isPole) {
        const pu = halfIdx / 35;
        return {
          name: `SamuraiBannerPole_${side < 0 ? 'L' : 'R'}_${idx}`,
          isExteriorArmor: true,
          geoKind: 'hydraulicOuterBarrel',
          matKey: 'hydraulicBrass',
          baseScale: [0.24, 0.34, 0.24],
          truckPos: [side * (0.64 + pu * 0.36), 1.72 + pu * 0.92, -0.35 - pu * 1.15],
          truckRot: [-0.62, 0, side * -0.22],
          mechaPos: [side * (0.58 + pu * 0.96), 4.45 + pu * 2.95, -0.62 - pu * 0.28],
          mechaRot: [-0.14, 0, side * -0.30],
          window: [0.40, 0.92],
          hingeArc: [side * 0.28, 0.32, -0.24],
          beastAnim: { gait: pal.gait, role: 'tail', side, limbIndex: 0, segU: pu, pivot: [side * 0.6, 1.7, -0.3] },
          limbBinding: 'torso',
        };
      }
      const bIdx = halfIdx - 36;
      const bu = Math.floor(bIdx / 6) / 23;
      const bv = (bIdx % 6) / 5;
      const isMonCrest = bu > 0.35 && bu < 0.65 && bv > 0.25 && bv < 0.75;
      return {
        name: `SamuraiWarBanner_${side < 0 ? 'L' : 'R'}_${idx}`,
        isExteriorArmor: true,
        geoKind: 'armorPlateWide',
        matKey: isMonCrest ? 'hydraulicBrass' : bv > 0.85 ? 'carbonStealth' : 'crimsonClearcoat',
        baseScale: [0.36, 0.30, 0.24],
        truckPos: [
          side * (0.72 + bu * 0.42 + bv * 0.22),
          1.78 + bu * 0.78 - bv * 0.36,
          -0.65 - bu * 1.35 - bv * 0.42,
        ],
        truckRot: [-0.45, side * -0.25, side * -0.22],
        mechaPos: [
          side * (0.86 + bu * 0.76 + bv * 0.62),
          5.35 + bu * 2.05 - bv * 0.24,
          -0.70 - bu * 0.22 - bv * 0.16,
        ],
        mechaRot: [-0.10, side * -0.24, side * -0.28],
        window: [0.42, 0.94],
        hingeArc: [side * 0.34, 0.32, -0.24],
        beastAnim: { gait: pal.gait, role: 'tail', side, limbIndex: 0, segU: bu, pivot: [side * 0.7, 1.8, -0.6] },
        limbBinding: 'torso',
      };
    }

    // v_cerberus: Heavy Spiked Infernal Shackles & Jagged Magma Dorsal Spines rising behind shoulders!
    const isChain = halfIdx < 96;
    const cu = isChain ? halfIdx / 95 : (halfIdx - 96) / Math.max(1, halfTotal - 97);
    const wave = Math.sin(cu * Math.PI * 3.0) * 0.22;
    return {
      name: isChain
        ? `CerberusInfernalChain_${side < 0 ? 'L' : 'R'}_${idx}`
        : `CerberusMagmaSpine_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: true,
      geoKind: isChain ? 'matrixTurbineRing' : 'armorWingFin',
      matKey: isChain
        ? halfIdx % 3 === 0
          ? 'brushedTitanium'
          : 'darkGunmetal'
        : cu > 0.78 && halfIdx % 5 === 0
          ? 'energonOrange'
          : 'crimsonFlameCoat',
      baseScale: isChain ? [0.34, 0.34, 0.24] : [0.44, 0.34, 0.56],
      truckPos: [
        side * (0.48 + cu * 0.42 + wave),
        1.52 + Math.sin(cu * Math.PI) * 0.44,
        1.25 - cu * 2.75,
      ],
      truckRot: [0.22, side * 0.28, side * -0.32],
      mechaPos: isChain
        ? [side * (0.76 + cu * 1.15 + wave), 5.65 - cu * 2.15, -0.58 - Math.sin(cu * Math.PI) * 0.48]
        : [side * (0.46 + cu * 1.24), 4.85 + cu * 1.98, -0.62 - cu * 0.36],
      mechaRot: isChain ? [cu * 1.6, side * 0.4, 0] : [-0.28, side * -0.32, side * (0.44 - cu * 0.22)],
      window: [0.40, 0.92],
      hingeArc: [side * 0.32, 0.28, -0.26],
      beastAnim: { gait: pal.gait, role: 'body', side, limbIndex: 0, segU: cu, pivot: [0, 1.5, 0] },
      limbBinding: 'torso',
    };
  });

  // ==========================================================================
  // GROUP 5: chassis_legs_wings (580) — GROUNDED HEROIC LEGS (OPTIMUS ALIGNED!)
  // ==========================================================================
  col.padGroupToQuota('chassis_legs_wings', (idx, needed) => {
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
    const halfIdx = Math.floor(idx / 2);
    const halfTotal = Math.max(1, Math.ceil(needed / 2));
    const u = halfIdx / Math.max(1, halfTotal - 1);
    const v = (halfIdx % 6) / 5;
    const alt = evalVanguardAltHindlimb(charId, side, u, v);

    const legStanceX =
      charId === 'v_locomotive'
        ? 1.06
        : charId === 'v_valkyrie'
          ? 0.68
          : charId === 'v_cerberus'
            ? 0.88
            : 0.80;
    const legBulk =
      charId === 'v_locomotive'
        ? 1.34
        : charId === 'v_valkyrie'
          ? 0.76
          : charId === 'v_cerberus'
            ? 1.14
            : 0.96;

    // 290 parts per leg: 110 thigh + 125 shin/greave + 55 grounded foot (y = 0.11..0.34)
    if (halfIdx < 110) {
      const tu = halfIdx / 109;
      const ang = (halfIdx % 8) * (Math.PI / 4);
      const r = 0.28 * legBulk;
      return {
        name: `${pal.helmPrefix}_Thigh_${side < 0 ? 'L' : 'R'}_${idx}`,
        isExteriorArmor: halfIdx % 2 === 0,
        geoKind: 'armorPlateWide',
        matKey: halfIdx % 3 === 0 ? pal.frame : pal.primary,
        baseScale: [0.36 * legBulk, 0.34, 0.36 * legBulk],
        truckPos: alt.pos,
        truckRot: alt.rot,
        mechaPos: [
          side * (legStanceX * 0.88) + Math.cos(ang) * r,
          2.84 - tu * 1.18,
          0.06 + Math.sin(ang) * r,
        ],
        mechaRot: [0, side * 0.10, side * -0.05],
        window: [0.16 + (idx % 5) * 0.03, 0.58 + (idx % 4) * 0.03],
        hingeArc: [side * 0.18, -0.14, 0.16],
        beastAnim: alt.beastAnim,
        limbBinding: side < 0 ? 'leg_l' : 'leg_r',
      };
    }

    if (halfIdx < 235) {
      const su = (halfIdx - 110) / 124;
      const ang = (halfIdx % 8) * (Math.PI / 4);
      const r = (0.30 + su * 0.07) * legBulk;
      const isKneeGuard = su < 0.22 && halfIdx % 3 === 0;
      const isValkyrieAnkleWing = charId === 'v_valkyrie' && su > 0.65 && halfIdx % 3 === 0;
      return {
        name: `${pal.helmPrefix}_Shin_${side < 0 ? 'L' : 'R'}_${idx}`,
        isExteriorArmor: true,
        geoKind: isValkyrieAnkleWing ? 'armorWingFin' : isKneeGuard ? 'armorPlatePauldron' : 'armorPlateTapered',
        matKey: isKneeGuard || isValkyrieAnkleWing ? pal.armorAccent : halfIdx % 3 === 0 ? pal.secondary : pal.primary,
        baseScale: isValkyrieAnkleWing ? [0.46, 0.26, 0.54] : [0.38 * legBulk, 0.34, 0.38 * legBulk],
        truckPos: alt.pos,
        truckRot: alt.rot,
        mechaPos: [
          side * legStanceX + Math.cos(ang) * r + (isValkyrieAnkleWing ? side * 0.22 : 0),
          1.62 - su * 1.24,
          (isKneeGuard ? 0.38 : 0.04) + Math.sin(ang) * r + (isValkyrieAnkleWing ? -0.26 : 0),
        ],
        mechaRot: [isKneeGuard ? -0.22 : 0, side * 0.14, isValkyrieAnkleWing ? side * 0.42 : 0],
        window: [0.18 + (idx % 5) * 0.03, 0.62 + (idx % 4) * 0.03],
        hingeArc: [side * 0.20, -0.16, 0.18],
        beastAnim: alt.beastAnim,
        limbBinding: side < 0 ? 'shin_l' : 'shin_r',
      };
    }

    // Grounded Foot (y = 0.11..0.34 — strictly aligned with Optimus Prime!)
    const fu = (halfIdx - 235) / Math.max(1, halfTotal - 236);
    const footRow = halfIdx % 5;
    return {
      name: `${pal.helmPrefix}_Foot_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: true,
      geoKind: 'armorPlateWide',
      matKey: footRow === 0 ? pal.armorAccent : pal.frame,
      baseScale: [0.44 * legBulk, 0.24, 0.48],
      truckPos: alt.pos,
      truckRot: alt.rot,
      mechaPos: [
        side * (legStanceX * 1.04 + (footRow - 2) * 0.09),
        0.11 + (1 - fu) * 0.20,
        -0.12 + fu * 0.88,
      ],
      mechaRot: [0, side * 0.16, 0],
      window: [0.14 + (idx % 4) * 0.03, 0.56 + (idx % 4) * 0.03],
      hingeArc: [side * 0.14, -0.18, 0.20],
      beastAnim: alt.beastAnim,
      limbBinding: side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // ==========================================================================
  // GROUP 6: commander_head_weapons (280) — ICONIC HEADS (y=5.76) + BESPOKE WEAPONS
  // ==========================================================================
  // 80 parts: Iconic Head & Crown (`*Helm_0` anchored strictly at [0, 5.76, 0.18]!)
  for (let h = 0; h < 80; h++) {
    const side: -1 | 1 = h % 2 === 0 ? -1 : 1;
    const hu = h / 79;
    let mx: number;
    let my: number;
    let mz: number;
    let mRot: Vec3 = [0, 0, 0];
    let matKey: ForgeMaterialKey = pal.primary;
    let geoKind: FullForgePartBlueprint['geoKind'] = 'armorPlateTapered';
    let baseScale: Vec3 = [0.28, 0.26, 0.28];

    if (h === 0) {
      mx = 0;
      my = 5.76;
      mz = 0.18;
      matKey = pal.primary;
      baseScale = [0.36, 0.36, 0.36];
    } else if (h <= 4) {
      mx = side * 0.13;
      my = 5.79;
      mz = 0.36;
      matKey = pal.optic;
      baseScale = [0.22, 0.22, 0.22];
    } else if (h < 38) {
      const ang = ((h - 5) / 33) * Math.PI * 2;
      mx = Math.cos(ang) * 0.25;
      my = 5.62 + ((h - 5) % 4) * 0.11;
      mz = 0.14 + Math.sin(ang) * 0.25;
      matKey = h % 4 === 0 ? pal.armorAccent : pal.primary;
    } else {
      // 42 parts: UNMISTAKABLE SIGNATURE CROWN / EARS / HORNS / CREST!
      const cu = (h - 38) / 41;
      if (charId === 'v_anubis') {
        // Towering Twin Pointed Jackal Ears + Striped Nemes Pharaoh Headdress Flaps!
        const isEar = h < 62;
        if (isEar) {
          const eu = (h - 38) / 23;
          mx = side * (0.20 + eu * 0.14);
          my = 6.04 + eu * 1.18;
          mz = 0.08 - eu * 0.08;
          mRot = [-0.08, 0, side * -0.10];
          matKey = h % 3 === 0 ? 'hydraulicBrass' : 'carbonStealth';
          geoKind = 'armorWingFin';
        } else {
          const nu = (h - 62) / 17;
          mx = side * (0.34 + nu * 0.42);
          my = 5.92 - nu * 0.68;
          mz = 0.12 - nu * 0.14;
          mRot = [0, side * 0.18, side * -0.34];
          matKey = h % 2 === 0 ? 'hydraulicBrass' : 'oceanicCobalt';
        }
      } else if (charId === 'v_valkyrie') {
        // Radiant Angelic Golden Wing-Crown + Halo Diadem!
        mx = side * (0.24 + cu * 0.72);
        my = 5.98 + cu * 0.76;
        mz = 0.10 - cu * 0.36;
        mRot = [-0.20, side * -0.28, side * -0.38];
        matKey = h % 2 === 0 ? 'hydraulicBrass' : 'ivoryWhiteClearcoat';
        geoKind = 'armorWingFin';
      } else if (charId === 'v_locomotive') {
        // Heavy Brass Diver/Engineer Dome Helm with Front Headlamp Crest & Steam Pressure Vents!
        const ang = cu * Math.PI;
        mx = side * Math.sin(ang) * 0.38;
        my = 6.02 + Math.cos(ang) * 0.34;
        mz = 0.16 + Math.sin(ang) * 0.22;
        matKey = h === 40 || h === 41 ? 'energonOrange' : h % 2 === 0 ? 'hydraulicBrass' : 'darkGunmetal';
        geoKind = 'armorPlatePauldron';
      } else if (charId === 'v_samurai') {
        // Massive Sweeping Golden Crescent Kuwa-gata (黄金大月牙兜) Kabuto Horns + Neck Shikoro!
        const isCrescent = h < 64;
        if (isCrescent) {
          const ku = (h - 38) / 25;
          mx = side * (0.14 + ku * 1.18);
          my = 6.08 + Math.pow(ku, 1.35) * 1.14;
          mz = 0.34 - ku * 0.14;
          mRot = [0, side * 0.14, side * (-0.52 + ku * 0.36)];
          matKey = 'hydraulicBrass';
          geoKind = 'armorWingFin';
          baseScale = [0.34, 0.24, 0.24];
        } else {
          const su = (h - 64) / 15;
          mx = side * (0.36 + su * 0.34);
          my = 5.76 - su * 0.32;
          mz = -0.02 - su * 0.24;
          matKey = 'crimsonClearcoat';
        }
      } else {
        // v_cerberus: Jagged Volcanic Hellhound Alpha Horns & Snarling Fang Crest!
        mx = side * (0.20 + cu * 0.56);
        my = 6.02 + cu * 0.72;
        mz = 0.16 - cu * 0.42;
        mRot = [-0.42, side * 0.24, side * -0.26];
        matKey = h % 3 === 0 ? 'crimsonFlameCoat' : 'carbonStealth';
        geoKind = 'armorWingFin';
      }
    }

    let altHeadPos: Vec3;
    let altHeadRot: Vec3 = [0, 0, 0];
    if (charId === 'v_anubis') {
      // Sleek Egyptian Jackal Head: narrow pointed forward muzzle + glowing eyes + two cleanly separated tall pointed ears!
      if (h === 0) {
        altHeadPos = [0, 1.96, 2.12];
      } else if (h <= 4) {
        altHeadPos = [side * 0.20, 2.04, 2.26];
      } else if (h < 38) {
        // Tapered forward Jackal snout & cranium
        const su = (h - 5) / 32;
        const snoutTaper = 1 - su * 0.68;
        altHeadPos = [
          side * (0.04 + ((h % 3) * 0.085) * snoutTaper),
          1.98 - su * 0.14 + ((h % 2) * 0.10 - 0.04) * snoutTaper,
          1.96 + su * 0.96,
        ];
        altHeadRot = [0.16 * su, side * -0.14, 0];
      } else if (h < 64) {
        // Two RAZOR-DISTINCT tall pointed Jackal ears with clean empty air gap in the center!
        const eu = (h - 38) / 25;
        altHeadPos = [
          side * (0.24 + eu * 0.08),
          2.14 + eu * 1.06,
          1.92 - eu * 0.14,
        ];
        altHeadRot = [-0.12, 0, side * -0.10];
      } else {
        // Swept Nemes Pharaoh cheek-flaps flaring smoothly back along neck
        const nu = (h - 64) / 15;
        altHeadPos = [
          side * (0.30 + nu * 0.36),
          1.96 - nu * 0.44,
          1.96 - nu * 0.48,
        ];
        altHeadRot = [0.18, side * 0.26, side * -0.34];
      }
    } else if (charId === 'v_locomotive') {
      // Circular Brass Bullseye Headlamp & Smokebox Star-Plate on front of cylindrical boiler!
      const theta = hu * Math.PI * 2;
      const r = h <= 4 ? 0.12 : h < 38 ? 0.28 : 0.44;
      altHeadPos = [Math.cos(theta) * r, 1.62 + Math.sin(theta) * r, 2.48 + (h <= 4 ? 0.10 : 0.02)];
    } else if (charId === 'v_samurai') {
      // Sleek Armored Sengoku War-Horse Head sloping forward into muzzle + Golden Crescent Chanfron Horn!
      if (h < 38) {
        const su = h / 37;
        const taper = 1 - su * 0.58;
        altHeadPos = [
          side * (0.04 + ((h % 3) * 0.09) * taper),
          2.32 - su * 0.52 + ((h % 2) * 0.08),
          1.84 + su * 0.98,
        ];
        altHeadRot = [0.46, side * -0.12, 0];
      } else if (h < 62) {
        // Golden sweeping Crescent Horn rising cleanly from Horse brow
        const ku = (h - 38) / 23;
        altHeadPos = [side * (0.10 + ku * 0.52), 2.38 + ku * 0.62, 2.02 + ku * 0.14];
        altHeadRot = [-0.22, side * 0.18, side * -0.38];
      } else {
        // Swept-back armored horse ears
        const eu = (h - 62) / 17;
        altHeadPos = [side * (0.20 + eu * 0.06), 2.38 + eu * 0.44, 1.82 - eu * 0.22];
        altHeadRot = [-0.36, 0, side * -0.12];
      }
    } else if (charId === 'v_cerberus') {
      // Snarling Center Alpha Hellhound Head projecting forward with swept-back volcanic horns!
      if (h < 42) {
        const su = h / 41;
        const taper = 1 - su * 0.54;
        altHeadPos = [
          side * (0.06 + ((h % 3) * 0.10) * taper),
          1.66 - su * 0.16 + ((h % 2) * 0.12 - 0.05),
          2.02 + su * 0.94,
        ];
        altHeadRot = [0.14 * su, side * -0.12, 0];
      } else {
        const hu2 = (h - 42) / 37;
        altHeadPos = [side * (0.22 + hu2 * 0.24), 1.84 + hu2 * 0.54, 2.02 - hu2 * 0.36];
        altHeadRot = [-0.40, side * 0.20, side * -0.22];
      }
    } else {
      // v_valkyrie: Sleek pointed Celestial Pegasus Starfighter Nose Cone!
      const su = hu;
      const taper = 1 - su * 0.72;
      altHeadPos = [
        side * (0.04 + ((h % 3) * 0.08) * taper),
        2.12 + ((h % 2) * 0.08 - 0.04) * taper,
        2.18 + su * 0.96,
      ];
      altHeadRot = [-0.08, side * -0.14, 0];
    }

    col.add({
      name: `${pal.helmPrefix}_${h}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale,
      truckPos: altHeadPos,
      truckRot: altHeadRot,
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.70 + (h % 5) * 0.03, 0.96],
      hingeArc: [0, 0.32, 0.22],
      beastAnim: isWheelVehicle
        ? undefined
        : {
            gait: pal.gait,
            role: h >= 38 && charId === 'v_anubis' ? 'ear' : 'head',
            side,
            limbIndex: 0,
            segU: hu,
            pivot: altHead,
          },
      limbBinding: 'head',
    });
  }

  // Left-arm Ion / Steam / Astral Cannon Emitter (aligned at [-0.82, 3.48, 0.62])
  const ionAlt = evalVanguardAltCoreAnchor(charId, 0.18, -1, altHead);
  col.add({
    name: `${pal.helmPrefix}_LeftIonEmitter`,
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'ionCannonBarrel',
    matKey: pal.titanium,
    baseScale: [0.34, 0.34, 0.88],
    truckPos: ionAlt.pos,
    truckRot: [0, 0, 0],
    mechaPos: [-0.82, 3.48, 0.62],
    mechaRot: [0, 0, 0],
    window: [0.68, 0.96],
    hingeArc: [-0.26, 0.14, 0.34],
    spinRole: 'cannon_barrel',
    beastAnim: ionAlt.beastAnim,
    limbBinding: 'forearm_l',
  });

  // Right-hand Signature Weapon Core (hilt anchored at [1.48, 3.44, 0.44])
  const bladeCoreAlt = evalVanguardAltCoreAnchor(charId, 0.35, 1, altHead);
  col.add({
    name: `${pal.helmPrefix}_WeaponCore`,
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'armorWingFin',
    matKey: pal.bladeCore,
    baseScale: [0.24, 1.42, 0.32],
    truckPos: bladeCoreAlt.pos,
    truckRot: [0, 0, 0],
    mechaPos: [1.48, 3.44, 0.44],
    mechaRot: [-0.26, 0.10, 0.06],
    window: [0.66, 0.98],
    hingeArc: [0.32, 0.18, 0.36],
    spinRole: 'sword_blade',
    beastAnim: bladeCoreAlt.beastAnim,
    limbBinding: 'forearm_r',
  });

  // Remaining 198 parts: 5 RADICALLY DISTINCT SIGNATURE WEAPONS!
  col.padGroupToQuota('commander_head_weapons', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const side: -1 | 1 = idx % 2 === 0 ? -1 : 1;
    const altWep = evalVanguardAltCoreAnchor(charId, u, side, altHead);

    let mx = 1.48;
    let my = 3.44;
    let mz = 0.44;
    let mRot: Vec3 = [-0.26, 0.10, 0.06];
    let geoKind: FullForgePartBlueprint['geoKind'] = 'armorPlateTapered';
    let matKey: ForgeMaterialKey = pal.titanium;
    let baseScale: Vec3 = [0.24, 0.30, 0.34];

    if (charId === 'v_anubis') {
      // Golden Was-Scepter / Ankh Halberd (长柄冥界安卡权杖长戟)
      if (u < 0.62) {
        const su = u / 0.62;
        mx = 1.48;
        my = 1.65 + su * 3.85;
        mz = 0.54 + su * 0.24;
        geoKind = 'hydraulicOuterBarrel';
        matKey = idx % 3 === 0 ? 'carbonStealth' : 'hydraulicBrass';
      } else if (u < 0.84) {
        const bu = (u - 0.62) / 0.22;
        mx = 1.48 + side * Math.sin(bu * Math.PI) * 0.54;
        my = 5.45 + bu * 0.92;
        mz = 0.78 + Math.sin(bu * Math.PI) * 0.42;
        geoKind = 'armorWingFin';
        matKey = bu > 0.75 ? 'matrixCoreCyan' : 'hydraulicBrass';
        baseScale = [0.30, 0.36, 0.48];
      } else {
        const au = (u - 0.84) / 0.16;
        const theta = au * Math.PI * 2;
        mx = 1.48 + Math.cos(theta) * 0.28;
        my = 6.52 + Math.sin(theta) * 0.36;
        mz = 0.82;
        matKey = 'hydraulicBrass';
      }
    } else if (charId === 'v_valkyrie') {
      // Towering Spiral Lance of Longinus (星环螺旋圣枪)
      const spiralR = Math.max(0.04, (1 - u) * 0.30);
      const spiralAng = u * Math.PI * 6.0;
      mx = 1.48 + Math.cos(spiralAng) * spiralR;
      my = 2.45 + u * 4.25;
      mz = 0.48 + u * 1.15 + Math.sin(spiralAng) * spiralR;
      mRot = [-0.24, 0.08, spiralAng * 0.2];
      geoKind = u > 0.72 ? 'armorWingFin' : 'armorPlateTapered';
      matKey = u > 0.84 ? 'opticCyan' : idx % 3 === 0 ? 'hydraulicBrass' : 'ivoryWhiteClearcoat';
      baseScale = [0.24, 0.34, 0.30];
    } else if (charId === 'v_locomotive') {
      // Colossal Brass Pile-Driver Steam Piston Hammer (赤铜蒸汽打桩巨锤)
      if (u < 0.44) {
        const hu = u / 0.44;
        mx = 1.54;
        my = 2.05 + hu * 2.85;
        mz = 0.56 + hu * 0.44;
        geoKind = 'hydraulicOuterBarrel';
        matKey = 'darkGunmetal';
        baseScale = [0.28, 0.34, 0.28];
      } else {
        // Massive Cylindrical Brass Steam-Hammer Head!
        const cu = (u - 0.44) / 0.56;
        const ring = (idx % 8) * (Math.PI / 4);
        const hr = 0.54;
        mx = 1.54 + Math.cos(ring) * hr;
        my = 4.95 + Math.sin(ring) * hr;
        mz = 0.32 + cu * 1.62;
        mRot = [Math.PI * 0.5, 0, ring];
        geoKind = cu > 0.86 || cu < 0.14 ? 'armorPlatePauldron' : 'armorPlateWide';
        matKey = cu > 0.88 && idx % 6 === 0 ? 'energonOrange' : idx % 3 === 0 ? 'crimsonClearcoat' : 'hydraulicBrass';
        baseScale = [0.46, 0.42, 0.46];
      }
    } else if (charId === 'v_samurai') {
      // Razor-Curved 4.4m Odachi Great-Katana (绯红妖刀·村正太刀)
      const curve = Math.pow(u, 2.0) * 0.62;
      mx = 1.48 - curve * 0.22;
      my = 3.24 - u * 1.45 + curve * 0.48;
      mz = 0.46 + u * 3.45;
      mRot = [-0.46 + u * 0.16, 0.08, 0.04];
      geoKind = u < 0.16 ? 'hydraulicOuterBarrel' : 'armorWingFin';
      matKey = u < 0.16 ? 'hydraulicBrass' : u > 0.82 && idx % 5 === 0 ? 'crimsonOptic' : idx % 3 === 0 ? 'crimsonClearcoat' : 'silverClearcoat';
      baseScale = u < 0.16 ? [0.24, 0.24, 0.28] : [0.22, 0.28, 0.44];
    } else {
      // v_cerberus: Jagged Twin-Pronged Molten Hellfire Greatsword (炼狱三首双刃大剑)
      const fork = u > 0.55 ? side * (0.14 + (u - 0.55) * 0.58) : side * 0.10;
      const saw = Math.sin(u * Math.PI * 10) * 0.08;
      mx = 1.48 + fork + saw;
      my = 3.38 - u * 1.68;
      mz = 0.48 + u * 2.85;
      mRot = [-0.52, 0.08, side * 0.14];
      geoKind = 'armorWingFin';
      matKey = u > 0.72 && idx % 5 === 0 ? 'energonOrange' : idx % 2 === 0 ? 'carbonStealth' : 'crimsonFlameCoat';
      baseScale = [0.28, 0.34, 0.48];
    }

    return {
      name: `${pal.helmPrefix}_Weapon_${idx}`,
      isExteriorArmor: true,
      geoKind,
      matKey,
      baseScale,
      truckPos: altWep.pos,
      truckRot: altWep.rot,
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.68 + (idx % 5) * 0.03, 0.98],
      hingeArc: [0.28, 0.18, 0.34],
      beastAnim: altWep.beastAnim,
      limbBinding: 'forearm_r',
    };
  });

  return col.finalize();
}
