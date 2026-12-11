/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import type { FullForgePartBlueprint, ForgeGeoKind } from './forgeAssembly514';
import type { CybertronCharacterId } from './forgeCharacters';
import { SCULPTED_FACE_UNIT, type ForgeMaterialKey } from './forgeGeometriesAndMaterials';

type Vec = [number, number, number];
type AnimalFace = 'ceratops' | 'lizard' | 'raptor' | 'predator' | 'cat' | 'canid' | 'panda' | 'rodent' |
  'rhino' | 'mammoth' | 'arachnid' | 'mandible' | 'cobra' | 'bat' | 'owl' | 'raptorBird' |
  'wader' | 'peafowl' | 'whale' | 'shark';
type FaceSpec = {
  robot: string;
  alt: string;
  face: AnimalFace | 'truck' | 'muscleCar' | 'aircraft' | 'dozer' | 'xeno_core';
  eye?: ForgeMaterialKey;
  // One datum per character, keyed to the stable name of the actual rest-position part.
  // Offsets tune the eye placement where the source datum is a snout/crown rather than an eye.
  altOffset?: Vec;
  robotOffset?: Vec;
  width?: number;
};
const SPECS = {
  optimus: { robot: 'GlowingCyanPupilLens_L', alt: 'ProjectorHeadlightLens_L_0', face: 'truck', eye: 'opticCyan' },
  bumblebee: { robot: 'BeeHoneycombVisor_26', alt: 'BeeHaloHeadlight_L', face: 'muscleCar', eye: 'opticCyan' },
  superion: { robot: 'SuperionFlightVisor_0', alt: 'SuperionSupersonicRadome_326', face: 'aircraft', eye: 'energonOrange' },
  devastator: { robot: 'DevastatorCrimsonVisor_48', alt: 'DevastatorDozerBlade_L_0', face: 'dozer', eye: 'crimsonOptic' },
  grimlock: { robot: 'GrimlockCrimsonTyrantVisor', alt: 'RexUpperSkullCannon_Eye_L', face: 'predator', width: 0.95, eye: 'crimsonOptic' },
  j_stegosaurus: { robot: 'StegoSwordDemonMask_188', alt: 'StegoSamuraiChestMirror_50', face: 'lizard', width: 0.46, eye: 'energonOrange' },
  j_triceratops: { robot: 'TriceraCorinthianHelm_72', alt: 'TriceraCorinthianHelm_74', face: 'ceratops', width: 0.52 },
  b_sabertooth: { robot: 'SaberRoninHelm_0', alt: 'SaberTwinBlade_108', face: 'cat', width: 0.44, altOffset: [-0.016, 0.20, -0.12] },
  b_wolfdog: { robot: 'WolfSpecOpsHelm_0', alt: 'WolfK9ShoulderHead_4', face: 'canid', width: 0.31 },
  b_rhino: { robot: 'RhinoIronBucketHelm_278', alt: 'RhinoIronBucketHelm_278', face: 'rhino', width: 0.70, eye: 'energonOrange' },
  b_rabbit: { robot: 'RabbitStrikerHelm_60', alt: 'RabbitStrikerHelm_68', face: 'rodent', width: 0.42, eye: 'crimsonOptic' },
  b_lion: { robot: 'LionSovereignCrownHelm_0', alt: 'LionChestHeadSculpt_288', face: 'cat', width: 0.94, eye: 'energonOrange' },
  b_elephant: { robot: 'ElephantJuggernautHelm_0', alt: 'ElephantJuggernautHelm_0', face: 'mammoth', width: 0.43 },
  b_scorpion: { robot: 'ScorpCompoundEyeHelm_34', alt: 'ScorpCompoundEyeHelm_32', face: 'arachnid', width: 0.50, eye: 'crimsonOptic' },
  b_centipede: { robot: 'CentiAsuraHelm_168', alt: 'CentiAsuraHelm_168', face: 'mandible', width: 0.29, eye: 'energonOrange' },
  b_cobra: { robot: 'CobraPharaohCrownHelm_36', alt: 'CobraPharaohCrownHelm_40', face: 'cobra', width: 0.42, eye: 'energonOrange' },
  b_bat: { robot: 'BatRadarEarCrown_0', alt: 'BatRadarEarCrown_0', face: 'bat', width: 0.32, eye: 'crimsonOptic' },
  b_owl: { robot: 'OwlRotatingHead_0', alt: 'OwlRotatingHead_152', face: 'owl', width: 0.56, eye: 'energonOrange' },
  cyber_falcon: { robot: 'FalconPeregrineHelm_44', alt: 'FalconPeregrineHelm_44', face: 'raptorBird', width: 0.47 },
  b_crane: { robot: 'CraneImmortalHelm_32', alt: 'CraneImmortalHelm_32', face: 'wader', width: 0.23 },
  b_whale: { robot: 'WhaleDivingBellHelm_198', alt: 'WhaleSonarSearchlight_6', face: 'whale', width: 0.6 },
  b_shark: { robot: 'SharkAbyssalHelm_0', alt: 'SharkAbyssalHelm_6', face: 'shark', width: 1.10, eye: 'energonOrange' },
  b_peacock: { robot: 'PeacockCrownAigretteHelm_0', alt: 'PeacockCrownAigretteHelm_0', face: 'peafowl', width: 0.19, altOffset: [0, 0.045, 0.02] },
  m_mantaray: { robot: 'MantaValkyrieHelm_0', alt: 'MantaValkyrieHelm_0', face: 'shark', width: 0.72, eye: 'opticCyan' },
  m_seahorse: { robot: 'SeahorseDragoonHelm_0', alt: 'SeahorseDragoonHelm_0', face: 'lizard', width: 0.36, eye: 'matrixCoreCyan' },
  m_anglerfish: { robot: 'AnglerLanternHelm_0', alt: 'AnglerLanternHelm_0', face: 'shark', width: 0.68, eye: 'energonOrange' },
  m_jellyfish: { robot: 'MedusaOracleHelm_0', alt: 'MedusaOracleHelm_0', face: 'whale', width: 0.56, eye: 'opticCyan' },
  m_nautilus: { robot: 'NautilusCenturionHelm_0', alt: 'NautilusCenturionHelm_0', face: 'whale', width: 0.60, eye: 'energonOrange' },
  m_orca: { robot: 'OrcaLeviathanHelm_0', alt: 'OrcaLeviathanHelm_0', face: 'whale', width: 0.72, eye: 'opticCyan' },
  m_squid: { robot: 'KrakenSquidHelm_0', alt: 'KrakenSquidHelm_0', face: 'shark', width: 0.64, eye: 'crimsonOptic' },
  m_eel: { robot: 'VoltaicEelHelm_0', alt: 'VoltaicEelHelm_0', face: 'shark', width: 0.54, eye: 'opticCyan' },
  i_mantis: { robot: 'MantisBladeHelm_0', alt: 'MantisBladeHelm_0', face: 'mandible', width: 0.44, eye: 'opticCyan' },
  i_beetle: { robot: 'HerculesBeetleHelm_0', alt: 'HerculesBeetleHelm_0', face: 'mandible', width: 0.52, eye: 'energonOrange' },
  i_dragonfly: { robot: 'MachDragonflyHelm_0', alt: 'MachDragonflyHelm_0', face: 'mandible', width: 0.50, eye: 'opticCyan' },
  i_hornet: { robot: 'HornetStingerHelm_0', alt: 'HornetStingerHelm_0', face: 'mandible', width: 0.48, eye: 'energonOrange' },
  i_butterfly: { robot: 'MorphoButterflyHelm_0', alt: 'MorphoButterflyHelm_0', face: 'mandible', width: 0.42, eye: 'opticCyan' },
  sh_xuanwu: { robot: 'XuanwuAegisHelm_0', alt: 'XuanwuAegisHelm_0', face: 'lizard', width: 0.56, eye: 'matrixCoreCyan' },
  sh_qinglong: { robot: 'QinglongDragonHelm_0', alt: 'QinglongDragonHelm_0', face: 'lizard', width: 0.48, eye: 'opticCyan' },
  sh_baihu: { robot: 'BaihuTigerHelm_0', alt: 'BaihuTigerHelm_0', face: 'cat', width: 0.48, eye: 'opticCyan' },
  sh_yamata: { robot: 'YamataOrochiHelm_0', alt: 'YamataOrochiHelm_0', face: 'cobra', width: 0.50, eye: 'crimsonOptic' },
  v_anubis: { robot: 'AnubisJackalHelm_0', alt: 'AnubisJackalHelm_0', face: 'canid', width: 0.44, eye: 'matrixCoreCyan' },
  v_valkyrie: { robot: 'ValkyrieSeraphHelm_0', alt: 'ValkyrieSeraphHelm_0', face: 'raptorBird', width: 0.42, eye: 'opticCyan' },
  v_locomotive: { robot: 'LocomotiveBoilerHelm_0', alt: 'LocomotiveBoilerHelm_0', face: 'truck', width: 0.52, eye: 'energonOrange' },
  v_samurai: { robot: 'SamuraiOniHelm_0', alt: 'SamuraiOniHelm_0', face: 'cat', width: 0.48, eye: 'crimsonOptic' },
  v_cerberus: { robot: 'CerberusHellHelm_0', alt: 'CerberusHellHelm_0', face: 'predator', width: 0.54, eye: 'energonOrange' },
  x_bullton: { robot: 'BulltonSingularityEye_0', alt: 'BulltonSingularityEye_0', face: 'xeno_core', width: 0.52, eye: 'opticCyan' },
  x_prismax: { robot: 'PrismaxApertureEye_0', alt: 'PrismaxApertureEye_0', face: 'xeno_core', width: 0.50, eye: 'matrixCoreCyan' },
  x_if_chimera: { robot: 'IfHarmonicEye_0', alt: 'IfHarmonicEye_0', face: 'xeno_core', width: 0.48, eye: 'opticCyan' },
  x_mycelium: { robot: 'MyceliumCalyxEye_0', alt: 'MyceliumCalyxEye_0', face: 'xeno_core', width: 0.48, eye: 'opticCyan' },
  x_mobius: { robot: 'MobiusSingularityEye_0', alt: 'MobiusSingularityEye_0', face: 'xeno_core', width: 0.52, eye: 'matrixCoreCyan' },
  x_gatanozoa: { robot: 'GatanozoaInvertedEye_0', alt: 'GatanozoaInvertedEye_0', face: 'xeno_core', width: 0.54, eye: 'crimsonOptic' },
  c_cthulhu: { robot: 'CthulhuEldritchEye_0', alt: 'CthulhuEldritchEye_0', face: 'xeno_core', width: 0.52, eye: 'crimsonOptic' },
  c_yog_sothoth: { robot: 'YogOmniscientEye_0', alt: 'YogOmniscientEye_0', face: 'xeno_core', width: 0.54, eye: 'opticCyan' },
  c_hastur: { robot: 'HasturMaskVoidEye_0', alt: 'HasturMaskVoidEye_0', face: 'xeno_core', width: 0.48, eye: 'energonOrange' },
  c_azathoth: { robot: 'AzathothNuclearEye_0', alt: 'AzathothNuclearEye_0', face: 'xeno_core', width: 0.56, eye: 'crimsonOptic' },
  c_nyarlathotep: { robot: 'NyarChestEye_0', alt: 'NyarChestEye_0', face: 'xeno_core', width: 0.50, eye: 'crimsonOptic' },
  p_insideout: { robot: 'InsideOutVoidAnchor_0', alt: 'InsideOutVoidAnchor_0', face: 'xeno_core', width: 0.52, eye: 'opticCyan' },
  p_escher_stair: { robot: 'EscherPlumbCore_0', alt: 'EscherPlumbCore_0', face: 'xeno_core', width: 0.52, eye: 'opticCyan' },
  p_chronos_echo: { robot: 'ChronosZeroAnchor_0', alt: 'ChronosZeroAnchor_0', face: 'xeno_core', width: 0.52, eye: 'opticCyan' },
  p_liquid_chime: { robot: 'LiquidChimeNode_0', alt: 'LiquidChimeNode_0', face: 'xeno_core', width: 0.52, eye: 'opticCyan' },
  p_paper_tesseract: { robot: 'PaperSeamCore_0', alt: 'PaperSeamCore_0', face: 'xeno_core', width: 0.52, eye: 'crimsonOptic' },
  b_cheetah: { robot: 'CheetahSpeedHelm_0', alt: 'CheetahSpeedHelm_0', face: 'cat', width: 0.44, eye: 'opticCyan' },
  b_crocodile: { robot: 'CrocDreadHelm_0', alt: 'CrocDreadHelm_0', face: 'predator', width: 0.52, eye: 'energonOrange' },
  b_stag: { robot: 'StagAntlerCrownHelm_0', alt: 'StagAntlerCrownHelm_0', face: 'canid', width: 0.42, eye: 'opticCyan' },
  b_kangaroo: { robot: 'RooStrikerHelm_0', alt: 'RooStrikerHelm_0', face: 'rodent', width: 0.44, eye: 'opticCyan' },
  b_chameleon: { robot: 'ChameleonTurretHelm_0', alt: 'ChameleonTurretHelm_0', face: 'lizard', width: 0.46, eye: 'opticCyan' },
  h_spider_bridge: { robot: 'SpiderBridgeSkull_0', alt: 'SpiderBridgeSkull_0', face: 'xeno_core', width: 0.46, eye: 'crimsonOptic' },
  h_ribcage_maw: { robot: 'RibMawSkull_0', alt: 'RibMawSkull_0', face: 'xeno_core', width: 0.50, eye: 'crimsonOptic' },
  h_thousand_stare: { robot: 'ThousandMaskCore_0', alt: 'ThousandMaskCore_0', face: 'xeno_core', width: 0.56, eye: 'crimsonOptic' },
  h_puppet_marionette: { robot: 'MarionetteDollSkull_0', alt: 'MarionetteDollSkull_0', face: 'xeno_core', width: 0.44, eye: 'crimsonOptic' },
  h_grave_centipede: { robot: 'GraveCentipedeSkull_0', alt: 'GraveCentipedeSkull_0', face: 'xeno_core', width: 0.50, eye: 'crimsonOptic' },
} satisfies Record<Exclude<CybertronCharacterId, 'b_tiger' | 'b_panda' | 'b_chimp' | 'spider' | 'skydragon' | 'j_brachiosaurus' | 'j_velociraptor' | 'j_spinosaurus' | 'j_ankylosaurus' | 'j_parasaurolophus' | 'j_dilophosaurus' | 'j_allosaurus' | 'j_pteranodon' | 'sh_zhuque' | 'm_octopus' | 'm_crab'>, FaceSpec>;

export interface ForgeFaceDetailPiece {
  name: string;
  geoKind: ForgeGeoKind;
  matKey: ForgeMaterialKey;
  position: Vec;
  rotation: Vec;
  scale: Vec;
}
export interface ForgeFaceDetailEndpoint {
  attachmentId: number;
  origin: Vec;
  anchorRotation: Vec;
  center: Vec;
  pieces: ForgeFaceDetailPiece[];
}
export interface ForgeFaceDetailPlan {
  alt: ForgeFaceDetailEndpoint | null;
  robot: ForgeFaceDetailEndpoint | null;
}
const ZERO: Vec = [0, 0, 0];
const ROUND: ForgeGeoKind = 'sculptedRoundInsert';
const ELLIPSOID: ForgeGeoKind = 'sculptedHeadShell';
const PLATE: ForgeGeoKind = 'sculptedFacePlate';
const SLOT: ForgeGeoKind = 'sculptedSlotInsert';

function endpoint(anchor: FullForgePartBlueprint, mode: 'alt' | 'robot', offset: Vec = ZERO): ForgeFaceDetailEndpoint {
  const origin = mode === 'alt' ? anchor.truckPos : anchor.mechaPos;
  const anchorRotation = mode === 'alt' ? anchor.truckRot : anchor.mechaRot;
  return { attachmentId: anchor.id, origin, anchorRotation,
    center: [offset[0], origin[1] + offset[1], origin[2] + offset[2]], pieces: [] };
}

function add(end: ForgeFaceDetailEndpoint, name: string, geoKind: ForgeGeoKind, matKey: ForgeMaterialKey,
  pos: Vec, dims: Vec, rotation: Vec = ZERO): void {
  end.pieces.push({
    name, geoKind, matKey,
    position: [end.center[0] + pos[0], end.center[1] + pos[1], end.center[2] + pos[2]],
    rotation,
    scale: [dims[0] / SCULPTED_FACE_UNIT, dims[1] / SCULPTED_FACE_UNIT, dims[2] / SCULPTED_FACE_UNIT],
  });
}

function robotFace(end: ForgeFaceDetailEndpoint, id: CybertronCharacterId, aim: number, eye: ForgeMaterialKey): void {
  const feline = ['b_lion', 'b_tiger', 'b_sabertooth', 'b_wolfdog'].includes(id);
  const scanner = ['superion', 'cyber_falcon', 'b_crane', 'j_brachiosaurus', 'b_whale'].includes(id);
  const heavy = ['devastator', 'grimlock', 'b_rhino', 'b_elephant', 'j_ankylosaurus'].includes(id);
  const edge = heavy ? 'darkGunmetal' : 'silverClearcoat';
  const w = Math.max(0.095, Math.min(0.235, Math.abs(aim)));
  for (const sign of [-1, 1]) {
    const suffix = sign < 0 ? 'L' : 'R';
    const slope = sign * (feline ? 0.23 : scanner ? 0.02 : 0.10);
    const d: Vec = [w * sign, 0, 0.022];
    if (id !== 'optimus') {
      add(end, 'OpticWell' + suffix, heavy ? PLATE : SLOT, 'carbonStealth', d,
        [w * 1.32, scanner ? 0.083 : 0.09, 0.078], [0, -sign * 0.15, slope]);
      add(end, 'OpticLens' + suffix, scanner ? ROUND : SLOT, eye, [d[0], 0.002, 0.069],
        [w * (scanner ? 0.66 : 0.91), scanner ? 0.047 : 0.031, 0.022], [0, -sign * 0.13, slope]);
    }
    add(end, 'BrowLip' + suffix, SLOT, edge, [d[0], 0.067, 0.040], [w * 1.20, 0.026, 0.07], [0, -sign * 0.11, slope]);
    add(end, 'CheekVent' + suffix, SLOT, 'carbonStealth', [sign * w * 1.34, -0.11, 0.037],
      [w * 0.54, 0.035, 0.052], [0, sign * 0.14, -slope * 1.45]);
  }
  if (id === 'optimus') {
    add(end, 'MaskSpine', PLATE, 'silverClearcoat', [0, -0.21, 0.012], [0.072, 0.17, 0.075], [0.22, 0, 0]);
  } else if (heavy) {
    add(end, 'BlastMaskCenter', PLATE, edge, [0, -0.14, 0.024], [w * 1.45, 0.13, 0.12], [0.12, 0, 0]);
    add(end, 'BlastMaskBreather', SLOT, 'carbonStealth', [0, -0.157, 0.089], [w * 1.03, 0.027, 0.026]);
  } else {
    add(end, scanner ? 'RecessedCommSlot' : 'SplitMaskLip', SLOT, edge, [0, -0.125, 0.035], [w * 1.25, scanner ? 0.045 : 0.028, 0.055]);
  }
}

function transport(end: ForgeFaceDetailEndpoint, kind: 'truck' | 'muscleCar' | 'aircraft' | 'dozer'): void {
  if (kind === 'aircraft') {
    // Radome has instrument seams and a top-facing sensor hood rather than paired face eyes.
    for (const x of [-1, 1]) {
      add(end, x < 0 ? 'RadomeRailPort' : 'RadomeRailStarboard', SLOT, 'darkGunmetal',
        [x * 0.065, 0.033, -0.115], [0.032, 0.038, 0.33], [0.14, x * 0.04, 0]);
    }
    add(end, 'RadomeTopSensorHood', PLATE, 'silverClearcoat', [0, 0.057, -0.122], [0.14, 0.043, 0.23], [0.14, 0, 0]);
    add(end, 'RadomeSensorWindow', SLOT, 'carbonStealth', [0, 0.071, -0.051], [0.096, 0.028, 0.10], [0.14, 0, 0]);
    return;
  }
  const truck = kind === 'truck';
  const dozer = kind === 'dozer';
  const x = truck ? 0.73 : dozer ? 0.88 : 0.8;
  const y = dozer ? 0.025 : 0;
  for (const sign of [-1, 1]) {
    const s = sign < 0 ? 'L' : 'R';
    if (truck) {
      for (const k of [-1, 1]) {
        add(end, 'HeadlightRetainingRing' + s + k, ROUND, 'mirrorChrome',
          [sign * (x + k * 0.075), y, 0.013], [0.143, 0.141, 0.057]);
        add(end, 'WarmProjector' + s + k, ROUND, 'headlightWarm',
          [sign * (x + k * 0.075), y, 0.042], [0.104, 0.101, 0.040]);
      }
    } else {
      add(end, 'LampHousing' + s, PLATE, dozer ? 'constructionGreen' : 'carbonStealth',
        [sign * x, y, 0.014], [dozer ? 0.29 : 0.31, dozer ? 0.19 : 0.16, 0.115]);
      add(end, 'LampInset' + s, SLOT, 'darkGunmetal',
        [sign * x, y, 0.070], [0.24, 0.115, 0.036]);
      for (const k of [-1, 1]) {
        add(end, 'Projector' + s + k, dozer ? SLOT : ROUND, 'headlightWarm',
          [sign * x + k * 0.060, y, 0.093], [dozer ? 0.078 : 0.091, dozer ? 0.060 : 0.084, 0.025]);
      }
    }
    add(end, dozer ? 'ImpactGuard' + s : 'MarkerLamp' + s, SLOT,
      dozer ? 'hazardStripeCoat' : 'hydraulicBrass',
      [sign * (x + (dozer ? 0.22 : 0.17)), y + (dozer ? 0.015 : 0.01), 0.045],
      [dozer ? 0.14 : 0.049, dozer ? 0.15 : 0.067, 0.055], [0, -sign * 0.18, 0]);
  }
  if (dozer) {
    add(end, 'BladeLipCenter', SLOT, 'darkGunmetal', [0, -0.069, 0.070], [0.84, 0.105, 0.085]);
  } else {
    // Low-profile central horizontal grille details respect the stock radiator silhouette.
    const panelY = truck ? 0.27 : -0.070;
    for (const sign of [-1, 1]) {
      add(end, 'RadiatorFrame' + sign, SLOT, truck ? 'mirrorChrome' : 'carbonStealth',
        [0, panelY + sign * (truck ? 0.115 : 0.065), 0.053], [truck ? 0.80 : 0.78, 0.028, 0.031]);
    }
  }
}

function beastFace(end: ForgeFaceDetailEndpoint, style: AnimalFace, width: number, eye: ForgeMaterialKey): void {
  const wide = Math.max(0.18, width);
  const w = wide / 2;
  const bird = ['owl', 'raptorBird', 'wader', 'peafowl'].includes(style);
  const insect = style === 'arachnid' || style === 'mandible';
  const ocean = style === 'whale' || style === 'shark';
  const muzzle = ['cat', 'canid', 'panda', 'rodent', 'bat'].includes(style);
  const round = bird || insect || style === 'panda' || ocean;
  const bezel = style === 'owl' ? 'hydraulicBrass' : style === 'panda' ? 'carbonStealth' : 'darkGunmetal';
  const size = style === 'owl' ? 0.48 : style === 'panda' ? 0.43 : 0.38;
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const yaw = s * (ocean ? 0.93 : bird && style !== 'owl' ? 0.34 : 0.22);
    const z = style === 'raptor' ? 0.055 : 0.025;
    const eX = w * s;
    add(end, 'EyeBezel' + side, round ? ROUND : PLATE, bezel, [eX, 0, z],
      [wide * size, wide * (round ? size : 0.22), 0.083], [0, yaw, s * (round ? 0 : 0.20)]);
    add(end, 'EyeInset' + side, round ? ROUND : SLOT, eye, [eX + s * Math.sin(yaw * s) * 0.035, 0, z + 0.041],
      [wide * size * 0.65, wide * (round ? size * 0.58 : 0.106), 0.031], [0, yaw, s * (round ? 0 : 0.19)]);
    if (insect) {
      add(end, 'LateralCompoundEye' + side, ROUND, eye, [eX + s * wide * 0.18, -wide * 0.085, z - 0.019],
        [wide * 0.116, wide * 0.112, 0.041], [0, yaw + s * 0.23, 0]);
      add(end, 'MandibleHinge' + side, ROUND, 'hydraulicBrass', [eX, -wide * 0.36, z - 0.038], [wide * 0.19, wide * 0.19, 0.065], [0, yaw, 0]);
    } else if (ocean) {
      for (let i = 0; i < (style === 'shark' ? 3 : 1); i++) {
        add(end, 'LateralIntake' + side + i, SLOT, 'carbonStealth', [eX + s * (0.017 + i * 0.012), -wide * 0.22, -0.16 - i * 0.079],
          [0.054, wide * 0.20, 0.030], [0, s * 1.45, s * 0.14]);
      }
    } else if (!bird) {
      add(end, 'BrowAndCheek' + side, SLOT, style === 'ceratops' ? 'hydraulicBrass' : 'silverClearcoat',
        [eX, wide * 0.21, z + 0.014], [wide * (style === 'cat' ? 0.42 : 0.34), Math.max(0.018, wide * 0.073), 0.066], [0, yaw, s * 0.26]);
    }
  }
  if (bird) {
    const length = style === 'wader' ? 0.22 : style === 'owl' ? 0.15 : 0.12;
    add(end, 'BeakNaresPlate', SLOT, 'hydraulicBrass', [0, -wide * 0.25, 0.06], [wide * 0.37, Math.max(0.047, wide * 0.20), length], [style === 'raptorBird' ? 0.44 : 0.19, 0, 0]);
  } else if (muzzle) {
    add(end, 'NoseCap', ELLIPSOID, 'carbonStealth', [0, -wide * 0.37, style === 'canid' ? 0.17 : 0.105], [wide * 0.32, wide * 0.22, wide * 0.33]);
    if (style === 'cat' || style === 'panda') {
      for (const s of [-1, 1]) {
        add(end, 'MuzzlePad' + s, ELLIPSOID, style === 'panda' ? 'silverClearcoat' : 'darkGunmetal',
          [s * wide * 0.14, -wide * 0.51, 0.093], [wide * 0.27, wide * 0.21, wide * 0.28]);
      }
    }
  }
}

/** Endpoint trim is attached to conserved moving parts, not inserted into their physics budgets. */
export function buildForgeFaceDetailPlan(id: CybertronCharacterId, parts: FullForgePartBlueprint[]): ForgeFaceDetailPlan {
  // These roles have true animated head geometry; overlays would double the eyes.
  if (id === 'b_kangaroo' || id === 'b_tiger' || id === 'b_panda' || id === 'b_chimp' || id === 'spider' || id === 'grimlock' || id === 'skydragon' || id === 'j_brachiosaurus' || id === 'j_velociraptor' || id === 'j_spinosaurus' || id === 'j_ankylosaurus' || id === 'j_parasaurolophus' || id === 'j_dilophosaurus' || id === 'j_allosaurus' || id === 'j_pteranodon' || id === 'j_stegosaurus' || id === 'j_triceratops' || id === 'b_crocodile' || (id === 'sh_zhuque' || id === 'm_octopus' || id === 'm_crab' || id === 'm_jellyfish')) return { alt: null, robot: null };
  const spec: FaceSpec = SPECS[id];
  const robotAnchor = parts.find(p => p.name === spec.robot);
  const altAnchor = parts.find(p => p.name === spec.alt);
  const robot = robotAnchor ? endpoint(robotAnchor, 'robot', spec.robotOffset) : null;
  const alt = altAnchor ? endpoint(altAnchor, 'alt', spec.altOffset) : null;
  const eye = spec.eye ?? 'opticCyan';
  if (robot && robotAnchor) {
    if (spec.face === 'xeno_core') {
      // Strictly non-humanoid radial crystalline singularity aperture (ZERO humanoid cheeks/brow/mouth!)
      const r = (spec.width ?? 0.50) * 0.42;
      add(robot, 'XenoSingularityIris', ROUND, eye, [0, 0, 0.06], [r * 0.65, r * 0.65, 0.05]);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        add(
          robot,
          `XenoAperturePetal_${i}`,
          SLOT,
          i % 2 === 0 ? 'hydraulicBrass' : 'heatBluedTitanium',
          [Math.cos(a) * r, Math.sin(a) * r, 0.04],
          [r * 0.55, r * 0.16, 0.05],
          [0, 0, a]
        );
      }
    } else {
      robotFace(robot, id, robotAnchor.mechaPos[0], eye);
      // These sloped/offset head shells have integral lower trims already. Avoid placing isolated
      // cosmetic vents below those overhangs; the layered optic wells and brow lips remain.
      if (id === 'b_rabbit') {
        robot.pieces = robot.pieces.filter(p => !/CheekVent|SplitMaskLip/.test(p.name));
      }
    }
  }
  if (alt) {
    if (spec.face === 'xeno_core') {
      const r = (spec.width ?? 0.50) * 0.36;
      add(alt, 'XenoAltCoreNode', ROUND, eye, [0, 0, 0.05], [r * 0.62, r * 0.62, 0.05]);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
        add(
          alt,
          `XenoAltSensorFin_${i}`,
          SLOT,
          i % 2 === 0 ? 'mirrorChrome' : 'hydraulicBrass',
          [Math.cos(a) * r, Math.sin(a) * r, 0.03],
          [r * 0.52, r * 0.14, 0.04],
          [0, 0, a]
        );
      }
    } else if (spec.face === 'truck' || spec.face === 'muscleCar' || spec.face === 'aircraft' || spec.face === 'dozer') transport(alt, spec.face);
    else {
      beastFace(alt, spec.face, spec.width ?? 0.36, eye);
      // These face accents sit on the actual sculpted muzzle in the base model; double layering
      // a generic nose here would make it float off the surface.
      if (id === 'b_rabbit') {
        alt.pieces = alt.pieces.filter(p => !/NoseCap|MuzzlePad/.test(p.name));
      }
    }
  }
  return { alt, robot };
}

