import { createForgeXrayPresentation, applyForgeXrayPresentation } from './forgeXrayPresentation';
import {foldRoo,rooContactPart,rooPad,rooPartKey,type RooV} from './kangarooRoleBody';
import {articulateRoo} from './kangarooImpulse';
import {animateTigerPart,tigerPad} from './tigerProwlActions';
import {foldTiger,tigerHookTip,type TigerPoint} from './tigerRoleBody';
import {foldPanda,pandaStaffIndex,type PandaPoint} from './pandaRoleBody';
import {animatePandaPart,pandaPad,pandaPawHardware} from './pandaForgeActions';
import {chimpSupportPart,type ChimpPoint} from './chimpForgeActions';
import {foldChimp} from './chimpRoleBody';
import {foldCroc} from './crocodileRoleBody';
import {foldStego} from './stegosaurusRoleBody';
import {foldMedusa} from './jellyfishRoleBody';
import {foldCrabRole} from './crabRoleBody';
import {CRAB_SHUTTER_PLATES} from './crabForgeActions';
import {foldOctopus,octNozzles,octArm} from './octopusBody';
import {foldZhu,zhBodyCluster,zhSole,ZHU_BLADE} from './zhuqueBody';
import {articulateZhu,makeZhuProbe,zhContact,zhScreen,type ZhuGeometry} from './zhuqueActions';
import {makePteraProbe,ptContact,ptAperture,ptCover,ptFoot,ptHull,type PteraGeometry} from './pteranodonActions';
import {foldPtera} from './pteranodonBody';
import {makeAlloProbe,alloContact,alloLatch,alloCover,alloFoot,alloHull,type AlloGeometry} from './allosaurusActions';
import {foldAllo} from './allosaurusBody';
import {makeDiloProbe,diloFoot,diloHull,diloTouch,diloScreen,type DiloGeometry} from './dilophosaurusActions';
import {foldDilo} from './dilophosaurusBody';
import {makeParaProbe,paraFoot,paraHull,paraTouch,paraDampSurface,paraAperture,type ParaGeometry} from './parasaurolophusActions';
import {foldParasaur} from './parasaurolophusBody';
import {makeAnkyloProbe,ankyloFoot,ankyloHull,ankyloTouch,ankyloProtects,type AnkyloGeometry} from './ankylosaurusActions';
import {foldAnkylo} from './ankylosaurusBody';
import {makeSpinoProbe,spinoFoot,spinoShell,spinoContact,type SpinoGeometry} from './spinosaurusActions';
import {foldSpino} from './spinosaurusBody';
import {raptorGeometry,raptorPartContact,raptorSupport,raptorLane,type RaptorGeometry} from './velociraptorActions';
import {sampleRaptorFold} from './velociraptorBody';
import {newBrachioGeometry,brachioFoot,brachioHullGroup,brachioMuzzle,brachioProbePart,type BrachioGeometry} from './brachiosaurusActions';
import {sampleBrachioFold} from './brachiosaurusBody';
import {SKY_BODY_LINKS,SKY_LINK_TEMPLATE_RADIUS,SKY_SOVEREIGN_PIVOTS} from './skyDragonBody';
import {createSkyProbeGeometry,skyProbePart,skyHullLane,type SkyProbeGeometry} from './skyDragonActions';
import {evaluateSkyDragonSovereignFoldInPlace} from './skyDragonFold';
import {silkBodyZone,silkPad,silkProbe,type SilkGeometry,type SilkPoint} from './spiderSilkStance';
import {grimGroup,grimPad,grimHullZone,type GrimGeometry,type GrimPoint} from './grimlockCommandStance';
import {devHullZone,devPad,devToolPart,type DevGeometry,type DevPoint} from './devastatorHydraulics';
import {superionGeometryPart,superionHullSection,type SuperionFlightGeometry,type SuperionPoint} from './superionVectorFlight';
import {beeBodyZone,beePad,beeProbe,type BeeHull,type BeePoint} from './bumblebeeScoutActions';
import {opProbePart,opSole,type OpPoint} from './optimusRoadActions';
import {bindOptimusSwordStow,sampleOptimusTransform,sampleSpiderTransform} from './heroTransformPaths';
import {crocPad,type CrocPoint} from './crocodileForgeActions';
import {dragonAnchor,type DragonPoint} from './dragonflyForgeActions';
import {isTriWeaponPart,triFixedJointOffset,triFootSlot,triSegmentNear} from './triceratopsForgeActions';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { readObjectWorld, type GrimlockInspectionSnapshot, type GrimlockInspectionPart } from './grimlockInspection';
import * as THREE from 'three';
import type { CrabSiegePincer, OctopusContactPath, StegoTailSpan } from '../engine/signatureTargeting';
import { applySignatureArticulationPart,type SignatureArticulation } from './signatureArticulation';
import {
  type CannonArticulatedFrameState,
  CANNON_DEFAULT_PITCH_DEG,
  CANNON_DEFAULT_YAW_DEG,
  CannonMechaConstraintSolver,
  FORGE_TARGET_PART_COUNT,
  HEROIC_A_STANCE,
  PartKinematicsSpec,
  SignatureGroupId,
  clamp01,
  computeHeavyCannonBlastKinematics,
  computeHeavyMeleeComboKinematics,
  evaluateCannonConstrainedPartPoseInPlace,
  evaluateConservedPartPoseInPlace,
  smoothstep,
} from './forgeKinematics';
import {
  ForgeGeometryKit,
  SCULPTED_FACE_UNIT,
  ForgeMaterialKey,
  createForgeGeometryKit,
  createForgeMaterialLibrary,
} from './forgeGeometriesAndMaterials';
import {
  type CybertronCharacterId,
  buildBumblebee2480Blueprints,
  buildGrimlock2480Blueprints,
  buildSkyDragon2480Blueprints,
  buildSpider2480Blueprints,
} from './forgeCharacters';
import { buildExpansionCharacter2480Blueprints } from './forgeJurassicAndBeasts';
import { evaluateBeastPartPose } from './beastLocomotion';
import {
  SUB_ASSEMBLY_14_META,
  type SolverKernelId,
  type SubAssembly14Id,
  classifySubAssembly14,
  computePartVonMisesStressMpa,
  evaluateCurlNoisePartPoseInPlace,
} from './caeAndPhysicsLab';
import type { SubAssemblyCentroidSample } from './scientificCaeOverlays';
import {
  type ClassicPartLiveScratch,
  applyClassicPartLiveDynamicsInPlace,
  getCharacterSignatureGroups,
} from './classicSevenProfiles';
import { applyJurassicPartLiveDynamicsInPlace } from './jurassicTenProfiles';
import { applyMammalPartLiveDynamicsInPlace } from './mammalSevenProfiles';
import { applyArthropodPartLiveDynamicsInPlace } from './arthropodAvianMarineProfiles';
import { applyIconicAnimalPartLiveDynamicsInPlace } from './iconicFourAnimalsBlueprints';
import { applyDeepSeaFivePartLiveDynamicsInPlace } from './deepSeaFiveBlueprints';
import { applyAbyssalPackPartLiveDynamicsInPlace } from './deepSeaAbyssalPack';
import { applyInsectFivePartLiveDynamicsInPlace } from './insectFiveBlueprints';
import { applyShanhaijingMythicPartLiveDynamicsInPlace } from './shanhaijingMythicProfiles';
import { applyVanguardLegendPartLiveDynamicsInPlace } from './vanguardLegendProfiles';
import { applyXenoAnomalyPartLiveDynamicsInPlace } from './xenoAnomalyProfiles';
import { applyEldritchCthulhuPartLiveDynamicsInPlace } from './eldritchCthulhuProfiles';
import { applyUnindexedParadoxPartLiveDynamicsInPlace } from './unindexedParadoxProfiles';
import { applyWildFivePartLiveDynamicsInPlace } from './wildFiveAnimalsBlueprints';
import { applyNightmareHorrorPartLiveDynamicsInPlace } from './nightmareHorrorBlueprints';
import {
  type AnomalyBehaviorMode,
  applyAnomalyBehaviorOverlayInPlace,
  isStaticAnomalyCharacter,
  shouldAnomalyBatchUseGhostMaterial,
} from './anomalyRegistry';
import {
  type PartTransformSmoothingTelemetry,
  createPartTransformSmoother,
} from './smoothTransformInterpolator';
import { applyMechaArchetypePartPoseInPlace } from './mechaLocomotionArchetypes';
import type { OptimusSakugaPose } from './optimusSakugaEngine';
import { buildForgeFaceDetailPlan, type ForgeFaceDetailEndpoint } from './forgeFaceDetails';
import {
  FlagshipDynamicsRuntime,
  applyHierarchicalPartPoseInPlace,
  applySubAssemblyHingeFoldingInPlace,
  isFlagshipCharacter,
} from './mechaDynamicsEngine';

export type ForgeGeoKind = keyof Omit<ForgeGeometryKit, 'dispose'>;

export interface FullForgePartBlueprint extends PartKinematicsSpec {
  geoKind: ForgeGeoKind;
  matKey: ForgeMaterialKey;
  baseScale: [number, number, number];
}

/**
 * Deterministically constructs all 2,480 movie-grade conserved mechanical part blueprints
 * mapping an authentic Flame-Livery Peterbilt 379 Semi-Truck (t = 0)
 * <-> ILM Bayverse 9m Heroic A-Stance Commander Mecha (t = 1).
 *
 * Exact Group Totals:
 * - Group 1 (windshield_matrix):      360 parts
 * - Group 2 (grille_abdomen):         420 parts
 * - Group 3 (smokestack_shoulders):   480 parts (240 x 2)
 * - Group 4 (six_wheels):             360 parts (60 x 6)
 * - Group 5 (chassis_legs_wings):     580 parts (290 x 2)
 * - Group 6 (commander_head_weapons): 280 parts (80 Head + 100 Sword + 100 Ion Blaster)
 * ------------------------------------------------
 * GRAND TOTAL:                       2480 parts (100% conserved)
 */
export function buildForge514Blueprints(): FullForgePartBlueprint[] {
  const list: FullForgePartBlueprint[] = [];

  const add = (spec: Omit<FullForgePartBlueprint, 'id'>) => {
    list.push({
      ...spec,
      id: list.length,
    });
  };

  // ============================================================================
  // GROUP 1: SPLIT EYEBROW VISORS, CHEST WINDOWS, AIR HORNS & MATRIX CORE (360 parts)
  // ============================================================================
  // 1A. Symmetrical Left/Right Chest Window, Split Eyebrow Sun-Visor, Air Horns & Collar Spires (12 * 2 = 24)
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';

    // Smoked sapphire bulletproof windshield -> V-angled heroic chest window
    add({
      name: `WindshieldPane_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: false,
      geoKind: 'windshieldPane',
      matKey: 'smokedGlass',
      baseScale: [1.04, 1.04, 1.0],
      truckPos: [side * 0.43, 1.85, 0.88],
      truckRot: [-0.28, 0, 0],
      mechaPos: [side * 0.49, 4.74, 0.50],
      mechaRot: [-HEROIC_A_STANCE.chestPitchRad, side * -0.24, side * 0.07],
      window: [0.20, 0.78],
      hingeArc: [side * 0.12, 0.16, 0.18],
      limbBinding: 'torso',
    });

    // Upper crimson-flame pectoral window frame
    add({
      name: `ChestFrameUpper_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'armorPlateWide',
      matKey: 'crimsonFlameCoat',
      baseScale: [1.04, 0.38, 0.95],
      truckPos: [side * 0.44, 2.09, 0.77],
      truckRot: [-0.22, 0, 0],
      mechaPos: [side * 0.52, 5.01, 0.46],
      mechaRot: [-0.08, side * -0.24, side * 0.11],
      window: [0.22, 0.80],
      hingeArc: [side * 0.14, 0.15, 0.16],
      limbBinding: 'torso',
    });

    // Lower sculpted crimson-flame chest pectoral ledge
    add({
      name: `ChestFrameLower_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'armorPlateWide',
      matKey: 'crimsonFlameCoat',
      baseScale: [1.10, 0.54, 1.18],
      truckPos: [side * 0.46, 1.56, 0.96],
      truckRot: [-0.12, 0, 0],
      mechaPos: [side * 0.53, 4.41, 0.48],
      mechaRot: [0.08, side * -0.24, side * -0.09],
      window: [0.20, 0.78],
      hingeArc: [side * 0.14, 0.12, 0.18],
      limbBinding: 'torso',
    });

    // Inner & outer lateral pectoral flame cheeks
    add({
      name: `ChestPectoralFlank_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'armorPlateTapered',
      matKey: 'crimsonFlameCoat',
      baseScale: [0.76, 0.86, 1.12],
      truckPos: [side * 0.89, 1.78, 0.74],
      truckRot: [0, side * 1.48, 0],
      mechaPos: [side * 0.88, 4.70, 0.32],
      mechaRot: [0, side * 0.62, side * 0.16],
      window: [0.24, 0.82],
      hingeArc: [side * 0.18, 0.14, 0.12],
      limbBinding: 'torso',
    });

    add({
      name: `ChestOuterFlameCheek_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'armorPlatePauldron',
      matKey: 'royalBlueFlameCoat',
      baseScale: [0.68, 0.72, 0.88],
      truckPos: [side * 0.92, 1.52, 0.62],
      truckRot: [0, side * 1.52, 0],
      mechaPos: [side * 0.94, 4.44, 0.22],
      mechaRot: [0.08, side * 0.78, side * -0.14],
      window: [0.24, 0.82],
      hingeArc: [side * 0.18, 0.14, 0.12],
      limbBinding: 'torso',
    });

    // Iconic Bayverse Split V-Angled Silver Chrome Sun-Visor Eyebrow Spoiler!
    add({
      name: `SplitChromeEyebrowVisor_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'eyebrowSpoiler',
      matKey: 'silverClearcoat',
      baseScale: [1.15, 1.05, 1.08],
      truckPos: [side * 0.42, 2.18, 0.80],
      truckRot: [0.16, 0, 0],
      mechaPos: [side * 0.54, 5.10, 0.49],
      mechaRot: [-0.16, side * -0.18, side * 0.16],
      window: [0.25, 0.82],
      hingeArc: [side * 0.14, 0.18, 0.14],
      limbBinding: 'torso',
    });

    // Chrome windshield wiper blade & articulated arm (2)
    add({
      name: `WindshieldWiperBlade_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'chromeLouverBar',
      matKey: 'mirrorChrome',
      baseScale: [0.85, 0.76, 0.85],
      truckPos: [side * 0.42, 1.66, 0.94],
      truckRot: [0, 0, Math.PI * 0.44],
      mechaPos: [side * 0.48, 4.52, 0.55],
      mechaRot: [0, side * -0.24, Math.PI * 0.46],
      window: [0.22, 0.80],
      hingeArc: [side * 0.10, 0.12, 0.16],
      limbBinding: 'torso',
    });

    add({
      name: `WindshieldWiperArm_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'chromeLouverBar',
      matKey: 'darkGunmetal',
      baseScale: [0.65, 0.48, 0.65],
      truckPos: [side * 0.32, 1.62, 0.95],
      truckRot: [0, 0, side * 0.45],
      mechaPos: [side * 0.36, 4.46, 0.56],
      mechaRot: [0, side * -0.24, side * 0.48],
      window: [0.22, 0.80],
      hingeArc: [side * 0.10, 0.12, 0.16],
      limbBinding: 'torso',
    });

    // Dual Roof Chrome Air Horn Trumpets -> Upper Trapezius Acoustic Pods (2)
    for (let ah = 0; ah < 2; ah++) {
      add({
        name: `RoofAirHornTrumpet_${sTag}_${ah}`,
        group: 'windshield_matrix',
        isExteriorArmor: true,
        geoKind: 'hydraulicInnerRod',
        matKey: 'mirrorChrome',
        baseScale: [1.35, 1.18, 1.35],
        truckPos: [side * (0.58 + ah * 0.12), 2.29, 0.34 - ah * 0.08],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [side * (0.64 + ah * 0.11), 5.26, -0.06 - ah * 0.08],
        mechaRot: [0.35, 0, side * -0.22],
        window: [0.26, 0.84],
        hingeArc: [side * 0.14, 0.18, 0.08],
        limbBinding: 'torso',
      });
    }

    // Vertical Pointed Cybertronian Collar / Clavicle Spires flanking the Commander Head! (2)
    for (let cs = 0; cs < 2; cs++) {
      add({
        name: `CollarClavicleSpire_${sTag}_${cs}`,
        group: 'windshield_matrix',
        isExteriorArmor: true,
        geoKind: 'pointedKneeSpire',
        matKey: cs === 0 ? 'royalBlueFlameCoat' : 'hydraulicBrass',
        baseScale: cs === 0 ? [0.76, 0.84, 0.78] : [0.54, 0.68, 0.65],
        truckPos: [side * (0.36 + cs * 0.16), 1.86, 0.36 - cs * 0.14],
        truckRot: [-Math.PI * 0.5, 0, 0],
        mechaPos: [side * (0.38 + cs * 0.18), 5.28 + cs * 0.06, 0.18 - cs * 0.10],
        mechaRot: [-0.14, side * -0.28, side * -0.18],
        window: [0.28, 0.86],
        hingeArc: [side * 0.10, 0.16, 0.08],
        limbBinding: 'torso',
      });
    }
  }

  // 1B. Center Windshield Mullion, Cab Crown & 5 Torpedo Roof Clearance Lights + Chrome Bases (12 parts)
  add({
    name: 'WindshieldCenterMullion',
    group: 'windshield_matrix',
    isExteriorArmor: true,
    geoKind: 'chromeLouverBar',
    matKey: 'mirrorChrome',
    baseScale: [1.45, 0.74, 1.3],
    truckPos: [0, 1.85, 0.90],
    truckRot: [-0.28, 0, 0],
    mechaPos: [0, 4.74, 0.55],
    mechaRot: [-0.06, 0, 0],
    window: [0.20, 0.78],
    hingeArc: [0, 0.16, 0.18],
    limbBinding: 'torso',
  });

  add({
    name: 'UpperCabHeaderCrown',
    group: 'windshield_matrix',
    isExteriorArmor: true,
    geoKind: 'armorPlateWide',
    matKey: 'crimsonClearcoat',
    baseScale: [1.18, 0.44, 0.92],
    truckPos: [0, 2.18, 0.48],
    truckRot: [-Math.PI * 0.48, 0, 0],
    mechaPos: [0, 5.14, 0.24],
    mechaRot: [0.28, 0, 0],
    window: [0.24, 0.82],
    hingeArc: [0, 0.18, 0.10],
    limbBinding: 'torso',
  });

  for (let i = 0; i < 5; i++) {
    const xOff = (i - 2) * 0.21;
    add({
      name: `CabTorpedoClearanceLight_${i}`,
      group: 'windshield_matrix',
      isExteriorArmor: false,
      geoKind: 'armorRivetBolt',
      matKey: 'headlightWarm',
      baseScale: [0.95, 1.15, 1.25],
      truckPos: [xOff, 2.27, 0.66],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: [xOff * 0.95, 5.16, 0.36],
      mechaRot: [Math.PI * 0.5, 0, 0],
      window: [0.26, 0.83],
      hingeArc: [0, 0.18, 0.12],
      limbBinding: 'torso',
    });

    add({
      name: `CabClearanceChromeBase_${i}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'armorRivetBolt',
      matKey: 'mirrorChrome',
      baseScale: [1.25, 0.85, 1.45],
      truckPos: [xOff, 2.26, 0.63],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: [xOff * 0.95, 5.15, 0.33],
      mechaRot: [Math.PI * 0.5, 0, 0],
      window: [0.26, 0.83],
      hingeArc: [0, 0.18, 0.12],
      limbBinding: 'torso',
    });
  }

  // 1C. Multi-Ring Counter-Rotating Matrix of Leadership Core Chamber (4 + 36 = 40 parts)
  // Stowed cleanly inside the lower engine firewall (y = 1.06, z = 0.62) in Truck Mode so zero glow bleeds through the smoked windshield!
  add({
    name: 'MatrixStarCoreCrystal',
    group: 'windshield_matrix',
    isExteriorArmor: false,
    geoKind: 'matrixCoreCrystal',
    matKey: 'matrixCoreCyan',
    baseScale: [1.12, 1.12, 1.12],
    truckPos: [0, 1.06, 0.62],
    truckRot: [0, 0, 0],
    mechaPos: [0, 4.70, 0.22],
    mechaRot: [0, 0, 0],
    window: [0.18, 0.76],
    hingeArc: [0, 0.10, 0.08],
    spinRole: 'matrix_ring_inner',
    limbBinding: 'torso',
  });

  add({
    name: 'MatrixOuterTurbineRing',
    group: 'windshield_matrix',
    isExteriorArmor: false,
    geoKind: 'matrixTurbineRing',
    matKey: 'mirrorChrome',
    baseScale: [1.32, 1.32, 1.15],
    truckPos: [0, 1.06, 0.62],
    truckRot: [0, 0, 0],
    mechaPos: [0, 4.70, 0.22],
    mechaRot: [0, 0, 0],
    window: [0.18, 0.76],
    hingeArc: [0, 0.10, 0.08],
    spinRole: 'matrix_ring_outer',
    limbBinding: 'torso',
  });

  add({
    name: 'MatrixMidFiligreeRing',
    group: 'windshield_matrix',
    isExteriorArmor: false,
    geoKind: 'matrixTurbineRing',
    matKey: 'hydraulicBrass',
    baseScale: [1.04, 1.04, 1.2],
    truckPos: [0, 1.06, 0.62],
    truckRot: [0.32, 0.28, 0],
    mechaPos: [0, 4.70, 0.22],
    mechaRot: [0.28, 0.24, 0],
    window: [0.18, 0.76],
    hingeArc: [0, 0.10, 0.08],
    spinRole: 'matrix_ring_inner',
    limbBinding: 'torso',
  });

  add({
    name: 'MatrixInnerGimbalRing',
    group: 'windshield_matrix',
    isExteriorArmor: false,
    geoKind: 'ocularIrisRing',
    matKey: 'copperActuator',
    baseScale: [2.8, 2.8, 1.8],
    truckPos: [0, 1.06, 0.64],
    truckRot: [-0.25, 0.35, 0],
    mechaPos: [0, 4.70, 0.25],
    mechaRot: [-0.24, 0.32, 0],
    window: [0.18, 0.76],
    hingeArc: [0, 0.10, 0.08],
    spinRole: 'matrix_ring_outer',
    limbBinding: 'torso',
  });

  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2;
    add({
      name: `MatrixTurbineFin_${i}`,
      group: 'windshield_matrix',
      isExteriorArmor: false,
      geoKind: 'chromeLouverBar',
      matKey: i % 3 === 0 ? 'opticCyan' : i % 2 === 0 ? 'mirrorChrome' : 'hydraulicBrass',
      baseScale: [0.72, 0.34, 0.85],
      truckPos: [Math.cos(ang) * 0.23, 1.06 + Math.sin(ang) * 0.23, 0.62],
      truckRot: [0, 0, ang + Math.PI * 0.5],
      mechaPos: [Math.cos(ang) * 0.30, 4.70 + Math.sin(ang) * 0.30, 0.23],
      mechaRot: [0, 0, ang + Math.PI * 0.5],
      window: [0.18, 0.76],
      hingeArc: [0, 0.10, 0.08],
      limbBinding: 'torso',
    });
  }

  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2 + 0.2;
    add({
      name: `MatrixChamberGear_${i}`,
      group: 'windshield_matrix',
      isExteriorArmor: false,
      geoKind: 'planetaryGear',
      matKey: i % 2 === 0 ? 'brushedTitanium' : 'hydraulicBrass',
      baseScale: [0.78, 0.78, 0.88],
      truckPos: [Math.cos(ang) * 0.34, 1.06 + Math.sin(ang) * 0.24, 0.52],
      truckRot: [0, 0, ang],
      mechaPos: [Math.cos(ang) * 0.44, 4.70 + Math.sin(ang) * 0.32, 0.14],
      mechaRot: [0, 0, ang],
      window: [0.18, 0.76],
      hingeArc: [0, 0.10, 0.06],
      spinRole: 'gear',
      limbBinding: 'torso',
    });
  }

  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    add({
      name: `MatrixEnergyConduitRod_${i}`,
      group: 'windshield_matrix',
      isExteriorArmor: false,
      geoKind: 'hydraulicInnerRod',
      matKey: i % 2 === 0 ? 'copperActuator' : 'silverClearcoat',
      baseScale: [0.62, 0.56, 0.62],
      truckPos: [Math.cos(ang) * 0.42, 1.06 + Math.sin(ang) * 0.26, 0.48],
      truckRot: [0.25, 0, ang],
      mechaPos: [Math.cos(ang) * 0.56, 4.70 + Math.sin(ang) * 0.36, 0.10],
      mechaRot: [0.22, 0, ang],
      window: [0.19, 0.77],
      hingeArc: [0, 0.10, 0.06],
      limbBinding: 'torso',
    });
  }

  // 1D. Internal Sternum Pistons, Ribcage Cross-Struts, Sleeper Cab Fairings & Bevel Rivets ((30 + 112) * 2 = 284 -> Total Group 1 = 24+12+40+284 = 360!)
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';

    // 12 Sternum Hydraulic Cylinders
    for (let i = 0; i < 12; i++) {
      add({
        name: `SternumHydraulicCylinder_${sTag}_${i}`,
        group: 'windshield_matrix',
        isExteriorArmor: false,
        geoKind: i % 2 === 0 ? 'hydraulicOuterBarrel' : 'hydraulicInnerRod',
        matKey: i % 3 === 0 ? 'hydraulicBrass' : i % 2 === 0 ? 'darkGunmetal' : 'mirrorChrome',
        baseScale: [0.68, 0.76, 0.68],
        truckPos: [side * (0.24 + (i % 3) * 0.18), 1.38 + Math.floor(i / 3) * 0.14, 0.18 - (i % 2) * 0.14],
        truckRot: [0.35, 0, side * 0.38],
        mechaPos: [side * (0.30 + (i % 3) * 0.22), 4.38 + Math.floor(i / 3) * 0.20, 0.06 - (i % 2) * 0.12],
        mechaRot: [0.24, 0, side * 0.44],
        window: [0.20, 0.78],
        hingeArc: [side * 0.08, 0.10, 0.06],
        limbBinding: 'torso',
      });
    }

    // 10 Ribcage Cross Struts
    for (let i = 0; i < 10; i++) {
      add({
        name: `RibcageCrossStrut_${sTag}_${i}`,
        group: 'windshield_matrix',
        isExteriorArmor: false,
        geoKind: 'chassisRailBeam',
        matKey: i % 2 === 0 ? 'darkGunmetal' : 'brushedTitanium',
        baseScale: [0.62, 0.62, 0.44],
        truckPos: [side * (0.48 + (i % 2) * 0.22), 1.32 + Math.floor(i / 2) * 0.16, -0.08 - (i % 3) * 0.16],
        truckRot: [0, side * 0.42, Math.PI * 0.38],
        mechaPos: [side * (0.44 + (i % 2) * 0.26), 4.32 + Math.floor(i / 2) * 0.19, -0.14 - (i % 2) * 0.12],
        mechaRot: [0, side * 0.48, Math.PI * 0.42],
        window: [0.20, 0.79],
        hingeArc: [side * 0.10, 0.12, 0.06],
        limbBinding: 'torso',
      });
    }

    // 8 Pectoral Cooling Louvers
    for (let i = 0; i < 8; i++) {
      add({
        name: `PectoralCoolingLouver_${sTag}_${i}`,
        group: 'windshield_matrix',
        isExteriorArmor: false,
        geoKind: 'chromeLouverBar',
        matKey: i % 2 === 0 ? 'silverClearcoat' : 'copperActuator',
        baseScale: [0.95, 0.52, 0.9],
        truckPos: [side * 0.76, 1.48 + i * 0.065, 0.48],
        truckRot: [0, side * 1.35, Math.PI * 0.5],
        mechaPos: [side * 0.78, 4.38 + i * 0.075, 0.34],
        mechaRot: [0, side * 0.58, Math.PI * 0.46],
        window: [0.22, 0.80],
        hingeArc: [side * 0.14, 0.12, 0.10],
        limbBinding: 'torso',
      });
    }

    // 24 Enclosed Peterbilt Sleeper Cab Roof & Side Fairing Tiles -> Dorsal Thoracic Spine Armor!
    for (let i = 0; i < 24; i++) {
      const row = Math.floor(i / 6); // 0..3
      const col = i % 6; // 0..5
      const isRoof = row === 3;
      add({
        name: `CabSleeperFairingTile_${sTag}_${i}`,
        group: 'windshield_matrix',
        isExteriorArmor: true,
        geoKind: col % 2 === 0 ? 'armorPlateWide' : 'armorPlateTapered',
        matKey: row < 2 ? 'royalBlueFlameCoat' : 'crimsonFlameCoat',
        baseScale: isRoof ? [0.72, 0.68, 0.85] : [0.68, 0.64, 0.82],
        truckPos: isRoof
          ? [side * (0.28 + (col % 3) * 0.24), 2.16, 0.12 - Math.floor(col / 3) * 0.46]
          : [side * 0.96, 1.12 + row * 0.34, 0.06 - col * 0.16],
        truckRot: isRoof ? [-Math.PI * 0.5, 0, 0] : [0, side * Math.PI * 0.5, 0],
        mechaPos: [
          side * (0.26 + (col % 3) * 0.22),
          4.24 + row * 0.24,
          -0.28 - (col % 2) * 0.10,
        ],
        mechaRot: [0.14, side * -0.34, side * 0.12],
        window: [0.22, 0.82],
        hingeArc: [side * 0.16, 0.14, -0.12],
        limbBinding: 'torso',
      });
    }

    // 24 Internal Chest Linkage Pins & Micro-Gears
    for (let i = 0; i < 24; i++) {
      add({
        name: `ChestInternalLinkagePin_${sTag}_${i}`,
        group: 'windshield_matrix',
        isExteriorArmor: false,
        geoKind: i % 4 === 0 ? 'planetaryGear' : 'ocularIrisRing',
        matKey: i % 3 === 0 ? 'hydraulicBrass' : i % 2 === 0 ? 'brushedTitanium' : 'copperActuator',
        baseScale: i % 4 === 0 ? [0.58, 0.58, 0.72] : [1.35, 1.35, 1.35],
        truckPos: [
          side * (0.18 + (i % 4) * 0.16),
          1.42 + Math.floor(i / 4) * 0.11,
          0.32 - (i % 3) * 0.12,
        ],
        truckRot: [0, (i % 2) * 0.6, 0],
        mechaPos: [
          side * (0.22 + (i % 4) * 0.18),
          4.42 + Math.floor(i / 4) * 0.12,
          0.16 - (i % 3) * 0.08,
        ],
        mechaRot: [0, side * -0.22, 0],
        window: [0.19, 0.78],
        hingeArc: [side * 0.08, 0.12, 0.08],
        spinRole: i % 4 === 0 ? 'gear' : undefined,
        limbBinding: 'torso',
      });
    }

    // 8 Solid Dark Titanium Chest & Ribcage Inner Hulls + 56 Precision Chrome Bevel Rivets (64 per side)
    for (let i = 0; i < 64; i++) {
      if (i < 8) {
        const isRibFlank = i >= 4;
        const hullIdx = i % 4;
        add({
          name: `ChestAndRibInnerHull_${sTag}_${i}`,
          group: 'windshield_matrix',
          isExteriorArmor: false,
          geoKind: 'solidInnerHull',
          matKey: i % 2 === 0 ? 'darkGunmetal' : 'brushedTitanium',
          baseScale: isRibFlank ? [0.92, 1.08, 1.05] : [1.14, 1.05, 1.08],
          truckPos: [
            side * (isRibFlank ? 0.56 : 0.28),
            1.28 + (hullIdx % 2) * 0.34,
            0.16 - Math.floor(hullIdx / 2) * 0.52,
          ],
          truckRot: [0, isRibFlank ? side * Math.PI * 0.5 : 0, 0],
          mechaPos: isRibFlank
            ? [side * 0.62, 4.30 + hullIdx * 0.22, 0.04 - (hullIdx % 2) * 0.18]
            : [side * 0.32, 4.36 + hullIdx * 0.22, -0.04 - (hullIdx % 2) * 0.16],
          mechaRot: [0.06, isRibFlank ? side * 1.32 : side * -0.12, 0],
          window: [0.70, 0.86],
          hingeArc: [side * 0.08, 0.12, 0.08],
          limbBinding: 'torso',
        });
        continue;
      }
      const band = i % 8;
      const tier = Math.floor(i / 8);
      add({
        name: `ChestArmorBevelRivet_${sTag}_${i}`,
        group: 'windshield_matrix',
        isExteriorArmor: true,
        geoKind: 'armorRivetBolt',
        matKey: i % 5 === 0 ? 'hydraulicBrass' : 'mirrorChrome',
        baseScale: [0.68, 0.68, 0.68],
        truckPos: [
          side * (0.18 + band * 0.095),
          1.10 + (tier % 4) * 0.10,
          tier < 4 ? 0.68 - band * 0.03 : 0.04 - (tier - 4) * 0.20,
        ],
        truckRot: [-Math.PI * 0.5, 0, 0],
        mechaPos: [
          side * (0.20 + band * 0.095),
          4.38 + tier * 0.10,
          tier < 5 ? 0.50 - band * 0.025 : -0.32,
        ],
        mechaRot: [Math.PI * 0.5, side * -0.22, 0],
        window: [0.21, 0.80],
        hingeArc: [side * 0.12, 0.14, 0.12],
        limbBinding: 'torso',
      });
    }
  }

  // ============================================================================
  // GROUP 2: 18-SLAT CHROME GRILLE, FLAME LONG HOOD, AIR CLEANERS & HYDRAULIC ABDOMEN (420 parts)
  // ============================================================================
  // 2A. 18-Slat Peterbilt Radiator Grille + Backing + Heavy Crown Bezel + Heroic Crest (26 parts)
  for (let i = 0; i < 18; i++) {
    const t = (i - 8.5) / 8.5; // [-1, +1]
    add({
      name: `ChromeGrilleSlat_${i}`,
      group: 'grille_abdomen',
      isExteriorArmor: false,
      geoKind: 'chromeLouverBar',
      matKey: 'mirrorChrome',
      baseScale: [0.76, 1.14, 1.05],
      truckPos: [t * 0.39, 1.04, 2.72],
      truckRot: [0, 0, 0],
      mechaPos: [t * 0.29, 3.88, 0.36],
      mechaRot: [Math.PI + 0.06, 0, 0],
      window: [0.12, 0.70],
      hingeArc: [0, 0.16, -0.24],
      limbBinding: 'torso',
    });
  }

  for (let r = 0; r < 2; r++) {
    add({
      name: `CorrugatedRadiatorBacking_${r}`,
      group: 'grille_abdomen',
      isExteriorArmor: false,
      geoKind: 'corrugatedRadiatorCore',
      matKey: r === 0 ? 'darkGunmetal' : 'brushedTitanium',
      baseScale: [1.22, 1.12, 0.75],
      truckPos: [0, 1.04, 2.64 - r * 0.08],
      truckRot: [0, 0, 0],
      mechaPos: [0, 3.88, 0.28 - r * 0.08],
      mechaRot: [0.06, 0, 0],
      window: [0.12, 0.70],
      hingeArc: [0, 0.16, -0.22],
      limbBinding: 'torso',
    });
  }

  for (let i = 0; i < 4; i++) {
    const isVert = i < 2;
    const s = i % 2 === 0 ? -1 : 1;
    add({
      name: `GrilleHeavyCrownBezel_${i}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'chromeLouverBar',
      matKey: 'mirrorChrome',
      baseScale: isVert ? [1.7, 1.24, 1.5] : [1.8, 1.32, 1.5],
      truckPos: isVert ? [s * 0.45, 1.04, 2.71] : [0, 1.04 + s * 0.41, 2.71],
      truckRot: [0, 0, isVert ? 0 : Math.PI * 0.5],
      mechaPos: isVert ? [s * 0.34, 3.88, 0.35] : [0, 3.88 + s * 0.32, 0.35],
      mechaRot: [0, 0, isVert ? 0 : Math.PI * 0.5],
      window: [0.12, 0.70],
      hingeArc: [0, 0.16, -0.22],
      limbBinding: 'torso',
    });
  }

  add({
    name: 'HeroicAutobotCrestShield',
    group: 'grille_abdomen',
    isExteriorArmor: true,
    geoKind: 'battlemaskPlate',
    matKey: 'crimsonClearcoat',
    baseScale: [0.56, 0.62, 0.65],
    truckPos: [0, 1.46, 2.74],
    truckRot: [0, 0, 0],
    mechaPos: [0, 4.22, 0.42],
    mechaRot: [0.08, 0, 0],
    window: [0.13, 0.71],
    hingeArc: [0, 0.16, -0.22],
    limbBinding: 'torso',
  });

  add({
    name: 'PeterbiltHoodOrnamentCrest',
    group: 'grille_abdomen',
    isExteriorArmor: true,
    geoKind: 'cybertronianEarFin',
    matKey: 'mirrorChrome',
    baseScale: [0.85, 0.72, 0.95],
    truckPos: [0, 1.58, 2.68],
    truckRot: [-Math.PI * 0.36, Math.PI * 0.5, 0],
    mechaPos: [0, 4.30, 0.44],
    mechaRot: [-0.22, Math.PI * 0.5, 0],
    window: [0.13, 0.71],
    hingeArc: [0, 0.18, -0.22],
    limbBinding: 'torso',
  });

  // 2B. Heavy Texas Chrome Bumper, Tow Hooks, Golden Pelvis Pods & Quad Projector Headlights (15 parts)
  add({
    name: 'FrontBumperCenterCore',
    group: 'grille_abdomen',
    isExteriorArmor: true,
    geoKind: 'bumperBeam',
    matKey: 'mirrorChrome',
    baseScale: [0.50, 0.98, 0.92],
    truckPos: [0, 0.42, 2.80],
    truckRot: [0, 0, 0],
    mechaPos: [0, 3.44, 0.38],
    mechaRot: [0.10, 0, 0],
    window: [0.14, 0.72],
    hingeArc: [0, 0.18, -0.26],
    limbBinding: 'torso',
  });

  add({
    name: 'CentralPelvisCodpieceCrest',
    group: 'grille_abdomen',
    isExteriorArmor: true,
    geoKind: 'pointedKneeSpire',
    matKey: 'crimsonFlameCoat',
    baseScale: [1.05, 0.92, 1.15],
    truckPos: [0, 0.42, 2.58],
    truckRot: [Math.PI, 0, 0],
    mechaPos: [0, 3.22, 0.38],
    mechaRot: [Math.PI + 0.12, 0, 0],
    window: [0.14, 0.72],
    hingeArc: [0, 0.16, -0.22],
    limbBinding: 'torso',
  });

  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';

    add({
      name: `FrontTowHook_${sTag}`,
      group: 'grille_abdomen',
      isExteriorArmor: false,
      geoKind: 'ocularIrisRing',
      matKey: 'darkGunmetal',
      baseScale: [1.45, 1.45, 1.6],
      truckPos: [side * 0.28, 0.38, 2.88],
      truckRot: [0, Math.PI * 0.5, 0],
      mechaPos: [side * 0.20, 3.32, 0.44],
      mechaRot: [0, Math.PI * 0.5, 0],
      window: [0.14, 0.72],
      hingeArc: [0, 0.18, -0.24],
      limbBinding: 'torso',
    });

    add({
      name: `BumperWingTasset_${sTag}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'armorPlateWide',
      matKey: 'mirrorChrome',
      baseScale: [0.76, 0.64, 1.12],
      truckPos: [side * 0.70, 0.42, 2.76],
      truckRot: [0, side * -0.16, 0],
      mechaPos: [side * 0.42, 3.30, 0.36],
      mechaRot: [0.24, side * -0.26, side * -0.28],
      window: [0.15, 0.74],
      hingeArc: [side * -0.10, 0.18, -0.24],
      limbBinding: 'torso',
    });

    // Iconic Bayverse Golden-Amber Pelvic Waist Pods!
    add({
      name: `GoldenPelvicPod_${sTag}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'armorPlateTapered',
      matKey: 'hydraulicBrass',
      baseScale: [0.58, 0.52, 1.18],
      truckPos: [side * 0.48, 0.46, 2.62],
      truckRot: [0, 0, 0],
      mechaPos: [side * 0.28, 3.38, 0.41],
      mechaRot: [0.14, side * -0.18, side * -0.14],
      window: [0.15, 0.73],
      hingeArc: [side * -0.06, 0.16, -0.22],
      limbBinding: 'torso',
    });

    // Recessed circular projector headlights inside chrome bezels (4 per side = 8)
    for (let h = 0; h < 2; h++) {
      add({
        name: `ProjectorHeadlightLens_${sTag}_${h}`,
        group: 'grille_abdomen',
        isExteriorArmor: false,
        geoKind: 'armorRivetBolt',
        matKey: 'headlightWarm',
        baseScale: [1.55, 0.9, 1.55],
        truckPos: [side * (0.65 + h * 0.15), 0.70, 2.74],
        truckRot: [Math.PI * 0.5, side * -0.12, 0],
        mechaPos: [side * (0.38 + h * 0.10), 3.48, 0.43],
        mechaRot: [Math.PI * 0.5, side * -0.22, 0],
        window: [0.15, 0.73],
        hingeArc: [side * -0.08, 0.18, -0.24],
        limbBinding: 'torso',
      });

      add({
        name: `ProjectorChromeBezel_${sTag}_${h}`,
        group: 'grille_abdomen',
        isExteriorArmor: true,
        geoKind: 'ocularIrisRing',
        matKey: 'mirrorChrome',
        baseScale: [1.15, 1.15, 1.35],
        truckPos: [side * (0.65 + h * 0.15), 0.70, 2.75],
        truckRot: [0, side * -0.12, 0],
        mechaPos: [side * (0.38 + h * 0.10), 3.48, 0.44],
        mechaRot: [0, side * -0.22, 0],
        window: [0.15, 0.73],
        hingeArc: [side * -0.08, 0.18, -0.24],
        limbBinding: 'torso',
      });
    }
  }

  // 2C. Flame-Painted Long-Nose Engine Hood + Chrome Vortex Side Air-Cleaner Canisters (18 * 2 = 36 parts)
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';

    // 12 Multi-Faceted Flame Long-Nose Hood Top & Vertical Side Cowls
    for (let seg = 0; seg < 12; seg++) {
      const isTopDeck = seg < 6;
      const idx = seg % 6;
      const zTruck = 1.08 + idx * 0.30;
      add({
        name: `FlameLongNoseHoodPlate_${sTag}_${seg}`,
        group: 'grille_abdomen',
        isExteriorArmor: true,
        geoKind: idx % 2 === 0 ? 'armorPlateWide' : 'armorPlateTapered',
        matKey: isTopDeck ? 'crimsonFlameCoat' : 'royalBlueFlameCoat',
        baseScale: isTopDeck ? [0.80, 0.72, 0.90] : [0.74, 0.66, 1.05],
        truckPos: isTopDeck
          ? [side * 0.24, 1.44 - idx * 0.018, zTruck]
          : [side * 0.50, 1.12, zTruck],
        truckRot: isTopDeck
          ? [-Math.PI * 0.5, 0, 0]
          : [0, side * Math.PI * 0.5, 0],
        mechaPos: [
          side * (0.40 + (idx % 3) * 0.11),
          3.64 + idx * 0.11 + (isTopDeck ? 0.16 : 0),
          0.22 - (idx % 3) * 0.16,
        ],
        mechaRot: [0.12, side * (isTopDeck ? 0.55 : 1.05), side * 0.18],
        window: [0.14 + idx * 0.015, 0.72 + idx * 0.015],
        hingeArc: [side * 0.12, 0.14, -0.20],
        limbBinding: 'torso',
      });
    }

    // 6 Chrome Side Vortex Air-Cleaner Canister + Cap + Curved Intake Elbow + 3 Straps
    for (let ac = 0; ac < 6; ac++) {
      add({
        name: `VortexAirCleanerAssembly_${sTag}_${ac}`,
        group: 'grille_abdomen',
        isExteriorArmor: ac === 0,
        geoKind:
          ac === 0
            ? 'airCleanerCanister'
            : ac === 1
              ? 'curvedExhaustElbow'
              : ac === 2
                ? 'smokestackMuzzleTip'
                : 'ocularIrisRing',
        matKey: ac === 1 ? 'brushedTitanium' : ac >= 3 ? 'darkGunmetal' : 'mirrorChrome',
        baseScale:
          ac === 0
            ? [1.05, 1.05, 1.05]
            : ac === 1
              ? [1.1, 1.1, 1.1]
              : ac === 2
                ? [2.1, 0.55, 2.1]
                : [3.6, 3.6, 1.4],
        truckPos: [
          side * 0.74,
          1.34 + (ac === 2 ? 0.34 : ac === 1 ? 0.24 : ac >= 3 ? (ac - 4) * 0.16 : 0),
          1.06 + (ac === 1 ? 0.14 : 0),
        ],
        truckRot: [ac >= 3 ? Math.PI * 0.5 : 0, side * -0.4, 0],
        mechaPos: [
          side * 0.66,
          4.06 + (ac === 2 ? 0.26 : (ac - 2) * 0.06),
          -0.18,
        ],
        mechaRot: [ac >= 3 ? Math.PI * 0.5 : 0.16, 0, side * 0.18],
        window: [0.16, 0.76],
        hingeArc: [side * 0.14, 0.14, -0.16],
        limbBinding: 'torso',
      });
    }
  }

  // 2D. Exposed Movie-Grade Abdominal Hydraulic Pistons, Spinal Flywheels, Intercostal Ribs & Tassets (80 parts)
  for (let i = 0; i < 24; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const tier = Math.floor(i / 2); // 0..11
    add({
      name: `ObliqueAbdomenPiston_${i}`,
      group: 'grille_abdomen',
      isExteriorArmor: false,
      geoKind: tier % 2 === 0 ? 'hydraulicOuterBarrel' : 'hydraulicInnerRod',
      matKey: tier % 3 === 0 ? 'copperActuator' : tier % 2 === 0 ? 'hydraulicBrass' : 'mirrorChrome',
      baseScale: [0.82, 0.88, 0.82],
      truckPos: [side * (0.28 + (tier % 2) * 0.12), 0.72 + (tier % 3) * 0.10, 1.32 + Math.floor(tier / 3) * 0.28],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: [
        side * (0.32 + (tier % 3) * 0.09),
        3.56 + Math.floor(tier / 2) * 0.12,
        0.24 - (tier % 3) * 0.12,
      ],
      mechaRot: [0.14, side * -0.22, side * -0.42],
      window: [0.16, 0.74],
      hingeArc: [side * 0.08, 0.12, -0.18],
      limbBinding: 'torso',
    });
  }

  for (let i = 0; i < 16; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const tier = Math.floor(i / 2);
    add({
      name: `SpinalVertebraGear_${i}`,
      group: 'grille_abdomen',
      isExteriorArmor: false,
      geoKind: 'planetaryGear',
      matKey: i % 3 === 0 ? 'hydraulicBrass' : i % 2 === 0 ? 'darkGunmetal' : 'brushedTitanium',
      baseScale: [0.88, 0.88, 0.96],
      truckPos: [side * 0.16, 0.70 + (tier % 2) * 0.14, 1.05 + tier * 0.20],
      truckRot: [0, Math.PI * 0.5, 0],
      mechaPos: [side * 0.16, 3.46 + tier * 0.12, -0.10],
      mechaRot: [0, Math.PI * 0.5, 0],
      window: [0.15, 0.72],
      hingeArc: [0, 0.12, -0.15],
      spinRole: 'gear',
      limbBinding: 'torso',
    });
  }

  for (let i = 0; i < 24; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const tier = Math.floor(i / 2);
    add({
      name: `AbdominalRadiatorRib_${i}`,
      group: 'grille_abdomen',
      isExteriorArmor: false,
      geoKind: 'chromeLouverBar',
      matKey: tier % 2 === 0 ? 'silverClearcoat' : 'brushedTitanium',
      baseScale: [1.05, 0.54, 0.95],
      truckPos: [side * 0.38, 0.96 + (tier % 3) * 0.10, 1.45 + Math.floor(tier / 3) * 0.25],
      truckRot: [0, 0, Math.PI * 0.5],
      mechaPos: [side * 0.42, 3.68 + tier * 0.055, 0.28 - (tier % 2) * 0.08],
      mechaRot: [0, side * 0.45, Math.PI * 0.42 * side],
      window: [0.15, 0.73],
      hingeArc: [side * 0.08, 0.12, -0.18],
      limbBinding: 'torso',
    });
  }

  for (let i = 0; i < 16; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const tier = Math.floor(i / 2); // 0..7
    add({
      name: `ArticulatedPelvisTassetPlate_${i}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: tier % 2 === 0 ? 'armorPlateTapered' : 'pointedKneeSpire',
      matKey: tier < 3 ? 'royalBlueClearcoat' : tier < 6 ? 'silverClearcoat' : 'crimsonClearcoat',
      baseScale: [0.62, 0.68, 0.92],
      truckPos: [side * 0.92, 0.66, 1.15 + tier * 0.16],
      truckRot: [0, side * Math.PI * 0.5, 0],
      mechaPos: [
        side * (0.48 + (tier % 2) * 0.14),
        3.28 - (tier % 2) * 0.10,
        0.24 - Math.floor(tier / 2) * 0.16,
      ],
      mechaRot: [0.16, side * (0.85 + (tier >> 1) * 0.35), side * -0.26],
      window: [0.16, 0.75],
      hingeArc: [side * 0.10, 0.14, -0.18],
      limbBinding: 'torso',
    });
  }

  // 2E. V12 Diesel Engine Block Heads, Waist Hydraulic Manifold Valves & Grille/Hood Hex Bolts ((16 + 25 + 90) * 2 = 262 -> Total Group 2 = 26+16+36+80+262 = 420!)
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';

    for (let v = 0; v < 16; v++) {
      add({
        name: `DieselV12CylinderHeadPart_${sTag}_${v}`,
        group: 'grille_abdomen',
        isExteriorArmor: false,
        geoKind: v < 6 ? 'corrugatedRadiatorCore' : 'curvedExhaustElbow',
        matKey: v % 3 === 0 ? 'copperActuator' : v % 2 === 0 ? 'darkGunmetal' : 'brushedTitanium',
        baseScale: v < 6 ? [0.58, 0.54, 0.68] : [0.85, 0.85, 0.85],
        truckPos: [side * 0.22, 0.88 + (v % 2) * 0.18, 1.18 + Math.floor(v / 2) * 0.16],
        truckRot: [0, 0, side * 0.36],
        mechaPos: [side * 0.24, 3.62 + Math.floor(v / 3) * 0.11, 0.04 - (v % 2) * 0.12],
        mechaRot: [0, 0, side * 0.38],
        window: [0.15, 0.73],
        hingeArc: [side * 0.06, 0.12, -0.16],
        limbBinding: 'torso',
      });
    }

    for (let m = 0; m < 25; m++) {
      add({
        name: `WaistHydraulicManifoldValve_${sTag}_${m}`,
        group: 'grille_abdomen',
        isExteriorArmor: false,
        geoKind: m % 3 === 0 ? 'ocularIrisRing' : 'armorRivetBolt',
        matKey: m % 3 === 0 ? 'hydraulicBrass' : m % 2 === 0 ? 'copperActuator' : 'mirrorChrome',
        baseScale: m % 3 === 0 ? [1.25, 1.25, 1.25] : [0.95, 1.25, 0.95],
        truckPos: [side * (0.16 + (m % 5) * 0.12), 0.56 + Math.floor(m / 5) * 0.09, 1.65 + (m % 4) * 0.22],
        truckRot: [0, Math.PI * 0.5, 0],
        mechaPos: [side * (0.18 + (m % 5) * 0.09), 3.36 + Math.floor(m / 5) * 0.14, 0.26 - (m % 3) * 0.12],
        mechaRot: [Math.PI * 0.5, 0, 0],
        window: [0.15, 0.73],
        hingeArc: [side * 0.06, 0.14, -0.18],
        limbBinding: 'torso',
      });
    }

    for (let b = 0; b < 90; b++) {
      if (b < 8) {
        const isPelvis = b >= 4;
        const subIdx = b % 4;
        add({
          name: isPelvis ? `PelvisInnerHull_${sTag}_${subIdx}` : `AbdomenInnerHull_${sTag}_${subIdx}`,
          group: 'grille_abdomen',
          isExteriorArmor: false,
          geoKind: 'solidInnerHull',
          matKey: b % 2 === 0 ? 'darkGunmetal' : 'brushedTitanium',
          baseScale: isPelvis ? [1.06, 0.92, 1.04] : [1.02, 0.98, 1.02],
          truckPos: isPelvis
            ? [side * 0.28, 0.72 + (subIdx % 2) * 0.18, 0.24 - Math.floor(subIdx / 2) * 0.34]
            : [side * 0.28, 0.96 + (subIdx % 2) * 0.22, 1.38 + Math.floor(subIdx / 2) * 0.44],
          truckRot: [0, 0, 0],
          mechaPos: isPelvis
            ? [side * (0.22 + (subIdx % 2) * 0.16), 3.08 + Math.floor(subIdx / 2) * 0.20, 0.02 - (subIdx % 2) * 0.12]
            : [side * (0.25 + (subIdx % 2) * 0.12), 3.62 + subIdx * 0.18, 0.02 - (subIdx % 2) * 0.12],
          mechaRot: [0.05, side * -0.10, 0],
          window: isPelvis ? [0.18, 0.42] : [0.68, 0.83],
          hingeArc: [side * 0.08, 0.12, -0.14],
          limbBinding: 'torso',
        });
        continue;
      }
      const col = b % 10;
      const row = Math.floor(b / 10); // 0..8
      add({
        name: `GrilleAndHoodBevelBolt_${sTag}_${b}`,
        group: 'grille_abdomen',
        isExteriorArmor: row >= 3,
        geoKind: 'armorRivetBolt',
        matKey: b % 4 === 0 ? 'hydraulicBrass' : 'silverClearcoat',
        baseScale: [0.65, 0.65, 0.65],
        truckPos:
          row < 3
            ? [side * (0.08 + col * 0.075), 0.42 + row * 0.34, 2.79]
            : [side * 0.49, 0.92 + (row - 3) * 0.095, 1.10 + col * 0.155],
        truckRot: [row < 3 ? Math.PI * 0.5 : 0, 0, row < 3 ? 0 : Math.PI * 0.5],
        mechaPos: [
          side * (0.12 + (col % 5) * 0.10),
          3.28 + row * 0.11,
          row < 4 ? 0.39 : 0.18 - (col % 3) * 0.14,
        ],
        mechaRot: [Math.PI * 0.5, 0, 0],
        window: [0.14, 0.73],
        hingeArc: [side * 0.08, 0.16, -0.20],
        limbBinding: 'torso',
      });
    }
  }

  // ============================================================================
  // GROUP 3: TWIN SMOKESTACKS, FLAME PAULDRONS & 5-FINGER ARTICULATED ARMS (480 parts = 240 * 2)
  // ============================================================================
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const armBind = side < 0 ? 'arm_l' : 'arm_r';
    const foreBind = side < 0 ? 'forearm_l' : 'forearm_r';

    // 3A. Twin-Stage Perforated Chrome Smokestack Assembly (18 parts)
    add({
      name: `SmokestackLowerPipe_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: false,
      geoKind: 'smokestackPipe',
      matKey: 'mirrorChrome',
      baseScale: [1.08, 0.72, 1.08],
      truckPos: [side * 1.04, 1.32, -0.24],
      truckRot: [0, 0, 0],
      mechaPos: [side * 1.44, 5.14, -0.18],
      mechaRot: [-0.08, 0, side * -HEROIC_A_STANCE.shoulderFlareRad],
      window: [0.24, 0.84],
      hingeArc: [side * 0.22, 0.18, 0.06],
      limbBinding: armBind,
    });

    add({
      name: `SmokestackUpperPipe_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: false,
      geoKind: 'smokestackPipe',
      matKey: 'mirrorChrome',
      baseScale: [0.96, 0.72, 0.96],
      truckPos: [side * 1.04, 2.12, -0.24],
      truckRot: [0, 0, 0],
      mechaPos: [side * 1.56, 5.76, -0.20],
      mechaRot: [-0.08, 0, side * -HEROIC_A_STANCE.shoulderFlareRad],
      window: [0.24, 0.84],
      hingeArc: [side * 0.22, 0.18, 0.06],
      limbBinding: armBind,
    });

    add({
      name: `SmokestackPerforatedShield_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: false,
      geoKind: 'smokestackShield',
      matKey: 'silverClearcoat',
      baseScale: [1.10, 1.08, 1.10],
      truckPos: [side * 1.04, 1.62, -0.24],
      truckRot: [0, side * 0.5, 0],
      mechaPos: [side * 1.48, 5.34, -0.18],
      mechaRot: [-0.08, side * 0.5, side * -HEROIC_A_STANCE.shoulderFlareRad],
      window: [0.24, 0.84],
      hingeArc: [side * 0.22, 0.18, 0.06],
      limbBinding: armBind,
    });

    add({
      name: `SmokestackSlashMuzzle_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: false,
      geoKind: 'smokestackMuzzleTip',
      matKey: 'mirrorChrome',
      baseScale: [1.08, 1.18, 1.08],
      truckPos: [side * 1.04, 2.68, -0.26],
      truckRot: [0, 0, 0],
      mechaPos: [side * 1.69, 6.28, -0.23],
      mechaRot: [-0.08, 0, side * -HEROIC_A_STANCE.shoulderFlareRad],
      window: [0.24, 0.84],
      hingeArc: [side * 0.22, 0.18, 0.06],
      limbBinding: armBind,
    });

    for (let el = 0; el < 2; el++) {
      add({
        name: `ExhaustCurvedManifoldElbow_${sTag}_${el}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: 'curvedExhaustElbow',
        matKey: el === 0 ? 'brushedTitanium' : 'copperActuator',
        baseScale: [1.25, 1.25, 1.25],
        truckPos: [side * (0.90 + el * 0.08), 0.78 + el * 0.16, -0.24],
        truckRot: [0, side * -Math.PI * 0.5, 0],
        mechaPos: [side * (1.32 + el * 0.08), 4.74 + el * 0.14, -0.18],
        mechaRot: [0, side * -Math.PI * 0.5, 0],
        window: [0.24, 0.84],
        hingeArc: [side * 0.20, 0.16, 0.06],
        limbBinding: armBind,
      });
    }

    for (let c = 0; c < 6; c++) {
      add({
        name: `SmokestackClampRing_${sTag}_${c}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: 'matrixTurbineRing',
        matKey: c % 2 === 0 ? 'darkGunmetal' : 'hydraulicBrass',
        baseScale: [0.46, 0.46, 0.82],
        truckPos: [side * 1.04, 1.06 + c * 0.26, -0.24],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [side * (1.39 + c * 0.042), 4.86 + c * 0.23, -0.18],
        mechaRot: [Math.PI * 0.5, side * HEROIC_A_STANCE.shoulderFlareRad, 0],
        window: [0.24, 0.84],
        hingeArc: [side * 0.20, 0.16, 0.06],
        limbBinding: armBind,
      });
    }

    for (let lv = 0; lv < 6; lv++) {
      const ang = ((lv - 2.5) / 3) * 0.9;
      add({
        name: `HeatShieldLouverStrip_${sTag}_${lv}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: 'chromeLouverBar',
        matKey: 'brushedTitanium',
        baseScale: [0.55, 1.18, 0.55],
        truckPos: [side * (1.04 + Math.cos(ang) * 0.095), 1.62, -0.24 + Math.sin(ang) * 0.095],
        truckRot: [0, 0, 0],
        mechaPos: [side * (1.48 + Math.cos(ang) * 0.095), 5.34, -0.18 + Math.sin(ang) * 0.095],
        mechaRot: [-0.08, 0, side * -HEROIC_A_STANCE.shoulderFlareRad],
        window: [0.24, 0.84],
        hingeArc: [side * 0.20, 0.16, 0.06],
        limbBinding: armBind,
      });
    }

    // 3B. Multi-Layered Flame-Painted Pauldron & Shoulder Universal Joint (28 parts)
    add({
      name: `HeroPauldronMainFlame_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'armorPlatePauldron',
      matKey: 'crimsonFlameCoat',
      baseScale: [1.32, 1.22, 1.26],
      truckPos: [side * 0.96, 0.96, 1.92],
      truckRot: [0, side * Math.PI * 0.5, 0],
      mechaPos: [side * 1.30, 5.06, 0.06],
      mechaRot: [0.06, side * 0.24, side * HEROIC_A_STANCE.shoulderFlareRad],
      window: [0.22, 0.82],
      hingeArc: [side * 0.24, 0.22, -0.18],
      limbBinding: armBind,
    });

    add({
      name: `HeroPauldronUpperCrest_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'armorPlateFender',
      matKey: 'royalBlueFlameCoat',
      baseScale: [1.08, 0.94, 1.12],
      truckPos: [side * 0.98, 0.76, 1.92],
      truckRot: [0, side * Math.PI * 0.5, 0],
      mechaPos: [side * 1.38, 5.30, 0.03],
      mechaRot: [0, side * 0.32, side * (HEROIC_A_STANCE.shoulderFlareRad + 0.14)],
      window: [0.23, 0.83],
      hingeArc: [side * 0.24, 0.22, -0.18],
      limbBinding: armBind,
    });

    add({
      name: `HeroPauldronOuterWing_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'eyebrowSpoiler',
      matKey: 'crimsonFlameCoat',
      baseScale: [1.18, 1.25, 1.15],
      truckPos: [side * 1.06, 0.62, 2.32],
      truckRot: [0, side * Math.PI * 0.5, 0],
      mechaPos: [side * 1.62, 5.18, 0.08],
      mechaRot: [0.12, side * 0.18, side * -0.34],
      window: [0.23, 0.83],
      hingeArc: [side * 0.24, 0.20, -0.20],
      limbBinding: armBind,
    });

    add({
      name: `HeroPauldronRearPlate_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'armorPlateTapered',
      matKey: 'royalBlueFlameCoat',
      baseScale: [0.88, 0.86, 0.95],
      truckPos: [side * 0.96, 0.84, 1.46],
      truckRot: [0, side * Math.PI * 0.5, 0],
      mechaPos: [side * 1.28, 4.98, -0.22],
      mechaRot: [-0.14, side * -0.32, side * 0.22],
      window: [0.23, 0.83],
      hingeArc: [side * 0.22, 0.20, -0.16],
      limbBinding: armBind,
    });

    for (let sp = 0; sp < 2; sp++) {
      add({
        name: `PauldronPointedSpire_${sTag}_${sp}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: true,
        geoKind: 'pointedKneeSpire',
        matKey: sp === 0 ? 'silverClearcoat' : 'hydraulicBrass',
        baseScale: [0.74, 0.82, 0.85],
        truckPos: [side * 0.94, 1.08, 2.22 - sp * 0.52],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [side * (1.24 + sp * 0.26), 5.44 - sp * 0.08, 0.10 - sp * 0.12],
        mechaRot: [0.06, side * 0.22, side * -0.24],
        window: [0.24, 0.84],
        hingeArc: [side * 0.22, 0.22, -0.18],
        limbBinding: armBind,
      });
    }

    for (let g = 0; g < 4; g++) {
      add({
        name: `ShoulderPlanetaryBallGear_${sTag}_${g}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: 'planetaryGear',
        matKey: g % 2 === 0 ? 'brushedTitanium' : 'hydraulicBrass',
        baseScale: [0.95, 0.95, 0.98],
        truckPos: [side * 0.78, 0.88 + (g % 2) * 0.14, 1.78 - g * 0.14],
        truckRot: [0, (g % 2) * Math.PI * 0.5, 0],
        mechaPos: [side * (1.10 + (g % 2) * 0.16), 4.88 - Math.floor(g / 2) * 0.14, 0.04],
        mechaRot: [0, (g % 2) * Math.PI * 0.5, 0],
        window: [0.22, 0.82],
        hingeArc: [side * 0.18, 0.18, -0.14],
        spinRole: 'gear',
        limbBinding: armBind,
      });
    }

    for (let da = 0; da < 6; da++) {
      add({
        name: `DeltoidHydraulicActuator_${sTag}_${da}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: da % 2 === 0 ? 'hydraulicOuterBarrel' : 'hydraulicInnerRod',
        matKey: da % 3 === 0 ? 'copperActuator' : da % 2 === 0 ? 'darkGunmetal' : 'mirrorChrome',
        baseScale: [0.76, 0.82, 0.76],
        truckPos: [side * 0.80, 0.82 + (da % 2) * 0.12, 1.48 - da * 0.10],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [side * (1.06 + (da % 3) * 0.12), 4.82 - (da % 2) * 0.16, 0.12 - Math.floor(da / 2) * 0.11],
        mechaRot: [0.12, 0, side * 0.42],
        window: [0.22, 0.82],
        hingeArc: [side * 0.18, 0.18, -0.14],
        limbBinding: armBind,
      });
    }

    for (let tb = 0; tb < 12; tb++) {
      add({
        name: `ShoulderTrussBracket_${sTag}_${tb}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: tb % 2 === 0 ? 'chromeLouverBar' : 'ocularIrisRing',
        matKey: tb % 2 === 0 ? 'darkGunmetal' : 'silverClearcoat',
        baseScale: tb % 2 === 0 ? [1.1, 0.52, 1.0] : [1.45, 1.45, 1.35],
        truckPos: [side * 0.84, 0.90 + (tb % 3) * 0.08, 1.95 - tb * 0.08],
        truckRot: [0, 0, (tb % 3) * 0.5],
        mechaPos: [side * (1.16 + (tb % 3) * 0.11), 4.96 - Math.floor(tb / 3) * 0.09, 0.10 - (tb % 2) * 0.18],
        mechaRot: [0, side * 0.3, (tb % 3) * 0.4],
        window: [0.22, 0.82],
        hingeArc: [side * 0.20, 0.18, -0.14],
        limbBinding: armBind,
      });
    }

    // 3C. Machined Upper-Arm Bicep Truss & Planetary Elbow Drum (34 parts)
    for (let b = 0; b < 4; b++) {
      add({
        name: `BicepArmorShell_${sTag}_${b}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: true,
        geoKind: b % 2 === 0 ? 'armorPlateTapered' : 'armorPlateWide',
        matKey: b === 0 ? 'crimsonFlameCoat' : b === 1 ? 'silverClearcoat' : 'royalBlueClearcoat',
        baseScale: [0.74, 0.78, 0.86],
        truckPos: [side * 0.74, 1.12 + (b % 2) * 0.12, 0.52 - b * 0.16],
        truckRot: [0, side * Math.PI * 0.5, 0],
        mechaPos: [
          side * (1.34 + (b === 0 ? 0.13 : b === 1 ? -0.10 : 0)),
          4.46 - (b >> 1) * 0.16,
          b === 2 ? 0.15 : b === 3 ? -0.14 : 0.02,
        ],
        mechaRot: [0.06, side * (b < 2 ? 1.35 : 0.18), side * 0.10],
        window: [0.24, 0.85],
        hingeArc: [side * 0.20, 0.16, 0.08],
        limbBinding: armBind,
      });
    }

    for (let b = 0; b < 4; b++) {
      add({
        name: `HumerusStructuralBeam_${sTag}_${b}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: 'chassisRailBeam',
        matKey: b % 2 === 0 ? 'darkGunmetal' : 'brushedTitanium',
        baseScale: [0.78, 0.78, 0.48],
        truckPos: [side * 0.68, 0.94, 0.40 - b * 0.18],
        truckRot: [0, 0, 0],
        mechaPos: [side * (1.30 + (b % 2) * 0.10), 4.44, (b >> 1) * 0.12 - 0.06],
        mechaRot: [Math.PI * 0.5, 0, side * 0.08],
        window: [0.24, 0.85],
        hingeArc: [side * 0.20, 0.16, 0.08],
        limbBinding: armBind,
      });
    }

    for (let p = 0; p < 6; p++) {
      add({
        name: `BicepTwinPiston_${sTag}_${p}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: p % 2 === 0 ? 'hydraulicOuterBarrel' : 'hydraulicInnerRod',
        matKey: p % 3 === 0 ? 'hydraulicBrass' : p % 2 === 0 ? 'copperActuator' : 'mirrorChrome',
        baseScale: [0.76, 0.86, 0.76],
        truckPos: [side * 0.72, 0.86, 0.35 - p * 0.11],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [side * (1.28 + (p % 2) * 0.16), 4.48 - (p % 2) * 0.18, 0.11 - Math.floor(p / 2) * 0.10],
        mechaRot: [0.06, 0, side * 0.08],
        window: [0.24, 0.85],
        hingeArc: [side * 0.20, 0.16, 0.08],
        limbBinding: armBind,
      });
    }

    for (let eg = 0; eg < 4; eg++) {
      add({
        name: `ElbowPlanetaryGearDrum_${sTag}_${eg}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: 'planetaryGear',
        matKey: eg % 2 === 0 ? 'brushedTitanium' : 'hydraulicBrass',
        baseScale: [0.92, 0.92, 0.95],
        truckPos: [side * 0.76, 0.78, -0.18 - eg * 0.09],
        truckRot: [0, Math.PI * 0.5, 0],
        mechaPos: [side * (1.32 + eg * 0.05), 4.10, 0.05],
        mechaRot: [0, Math.PI * 0.5, 0],
        window: [0.25, 0.86],
        hingeArc: [side * 0.20, 0.15, 0.10],
        spinRole: 'gear',
        limbBinding: armBind,
      });
    }

    for (let ec = 0; ec < 4; ec++) {
      add({
        name: `ElbowCaliperHinge_${sTag}_${ec}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: 'brakeCaliper',
        matKey: ec % 2 === 0 ? 'caliperRed' : 'darkGunmetal',
        baseScale: [0.88, 0.88, 0.88],
        truckPos: [side * 0.78, 0.74, -0.35 - ec * 0.08],
        truckRot: [0, 0, 0],
        mechaPos: [side * (1.34 + (ec % 2) * 0.12), 4.10, (ec >> 1) * 0.10 - 0.05],
        mechaRot: [ec * 0.8, 0, 0],
        window: [0.25, 0.86],
        hingeArc: [side * 0.20, 0.15, 0.10],
        limbBinding: armBind,
      });
    }

    for (let lp = 0; lp < 12; lp++) {
      add({
        name: `UpperArmLinkagePin_${sTag}_${lp}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: 'ocularIrisRing',
        matKey: lp % 2 === 0 ? 'silverClearcoat' : 'copperActuator',
        baseScale: [1.35, 1.35, 1.35],
        truckPos: [side * 0.72, 0.82 + (lp % 3) * 0.08, 0.22 - lp * 0.06],
        truckRot: [0, Math.PI * 0.5, 0],
        mechaPos: [side * (1.29 + (lp % 3) * 0.08), 4.16 + Math.floor(lp / 3) * 0.12, 0.06 - (lp % 2) * 0.10],
        mechaRot: [0, Math.PI * 0.5, 0],
        window: [0.24, 0.85],
        hingeArc: [side * 0.20, 0.15, 0.08],
        limbBinding: armBind,
      });
    }

    // 3D. Layered Royal-Blue Flame Forearm Gauntlet & Rotary Wrist (40 parts)
    // Right arm holds the 4m Energon Greatsword down at his side; Left arm bends across front waist with clenched fist!
    const isLeftWaistGuard = side < 0;
    for (let f = 0; f < 8; f++) {
      const fNorm = f / 7;
      add({
        name: `ForearmFlameArmorPlate_${sTag}_${f}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: true,
        geoKind: f < 4 ? 'armorPlateShin' : 'armorPlateTapered',
        matKey: f < 4 ? 'royalBlueFlameCoat' : f < 6 ? 'crimsonFlameCoat' : 'silverClearcoat',
        baseScale: f < 4 ? [0.74, 0.54, 0.90] : [0.68, 0.64, 0.82],
        truckPos: [side * 0.86, 0.58 + (f % 2) * 0.12, 0.42 - f * 0.11],
        truckRot: [-Math.PI * 0.5, 0, 0],
        mechaPos: isLeftWaistGuard
          ? [
              -1.32 + fNorm * 0.44,
              3.96 - fNorm * 0.42 + (f % 2 === 0 ? 0.05 : -0.05),
              0.14 + fNorm * 0.38,
            ]
          : [
              1.44 + (f % 2 === 0 ? 0.10 : -0.08),
              3.90 - fNorm * 0.34,
              0.12 + fNorm * 0.28 + (f % 3 === 0 ? 0.07 : -0.05),
            ],
        mechaRot: isLeftWaistGuard
          ? [-0.92, -0.58, -0.68]
          : [-HEROIC_A_STANCE.elbowBendRad, f % 2 === 0 ? 1.15 : -0.45, 0.08],
        window: [0.26, 0.88],
        hingeArc: [side * 0.22, 0.14, 0.12],
        limbBinding: foreBind,
      });
    }

    for (let fp = 0; fp < 6; fp++) {
      const fpU = (fp >> 1) / 2;
      add({
        name: `ForearmInnerPiston_${sTag}_${fp}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: fp % 2 === 0 ? 'hydraulicOuterBarrel' : 'hydraulicInnerRod',
        matKey: fp % 3 === 0 ? 'hydraulicBrass' : fp % 2 === 0 ? 'darkGunmetal' : 'mirrorChrome',
        baseScale: [0.72, 0.82, 0.72],
        truckPos: [side * 0.82, 0.56, 0.28 - fp * 0.10],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: isLeftWaistGuard
          ? [-1.26 + fpU * 0.34, 3.88 - fpU * 0.32, 0.20 + fpU * 0.26 + (fp % 2) * 0.06]
          : [
              1.40 + (fp % 2) * 0.10,
              3.82 - (fp >> 1) * 0.10,
              0.18 + (fp >> 1) * 0.09,
            ],
        mechaRot: isLeftWaistGuard
          ? [0.65, -0.55, -0.72]
          : [Math.PI * 0.5 - HEROIC_A_STANCE.elbowBendRad, 0, 0],
        window: [0.26, 0.88],
        hingeArc: [side * 0.22, 0.14, 0.12],
        limbBinding: foreBind,
      });
    }

    for (let wg = 0; wg < 4; wg++) {
      add({
        name: `WristRotaryRingGear_${sTag}_${wg}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: wg < 2 ? 'planetaryGear' : 'matrixTurbineRing',
        matKey: wg % 2 === 0 ? 'brushedTitanium' : 'hydraulicBrass',
        baseScale: wg < 2 ? [0.76, 0.76, 0.88] : [0.58, 0.58, 0.92],
        truckPos: [side * 0.82, 0.54, -0.35 - wg * 0.08],
        truckRot: [0, 0, 0],
        mechaPos: isLeftWaistGuard
          ? [-0.88 + wg * 0.03, 3.52 - wg * 0.02, 0.50 + wg * 0.02]
          : [1.46, 3.54 - wg * 0.03, 0.40 + wg * 0.02],
        mechaRot: isLeftWaistGuard
          ? [0.55, -0.62, -0.78]
          : [Math.PI * 0.5 - HEROIC_A_STANCE.elbowBendRad, 0, 0],
        window: [0.27, 0.89],
        hingeArc: [side * 0.22, 0.12, 0.14],
        spinRole: wg < 2 ? 'gear' : undefined,
        limbBinding: foreBind,
      });
    }

    for (let cf = 0; cf < 6; cf++) {
      const cfU = cf / 5;
      add({
        name: `GauntletCoolingFin_${sTag}_${cf}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: 'chromeLouverBar',
        matKey: 'silverClearcoat',
        baseScale: [0.85, 0.48, 0.85],
        truckPos: [side * 0.88, 0.62, 0.12 - cf * 0.08],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: isLeftWaistGuard
          ? [-1.30 + cfU * 0.36, 3.94 - cfU * 0.36, 0.24 + cfU * 0.28]
          : [1.54, 3.92 - cf * 0.055, 0.16 + cf * 0.04],
        mechaRot: isLeftWaistGuard
          ? [-0.85, -0.52, -0.65]
          : [-HEROIC_A_STANCE.elbowBendRad, 0.4, 0],
        window: [0.26, 0.88],
        hingeArc: [side * 0.22, 0.14, 0.12],
        limbBinding: foreBind,
      });
    }

    for (let fs = 0; fs < 16; fs++) {
      const fsTier = Math.floor(fs / 3) / 5;
      add({
        name: `ForearmSubStrut_${sTag}_${fs}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: fs % 2 === 0 ? 'clawToeSegment' : 'ocularIrisRing',
        matKey: fs % 3 === 0 ? 'copperActuator' : 'darkGunmetal',
        baseScale: fs % 2 === 0 ? [0.65, 0.65, 0.58] : [1.25, 1.25, 1.25],
        truckPos: [side * 0.80, 0.52 + (fs % 2) * 0.08, 0.25 - fs * 0.05],
        truckRot: [0, 0, 0],
        mechaPos: isLeftWaistGuard
          ? [
              -1.28 + fsTier * 0.38 + ((fs % 3) - 1) * 0.05,
              3.92 - fsTier * 0.36,
              0.16 + fsTier * 0.32,
            ]
          : [
              1.39 + (fs % 3) * 0.06,
              3.92 - Math.floor(fs / 3) * 0.07,
              0.14 + Math.floor(fs / 3) * 0.05,
            ],
        mechaRot: isLeftWaistGuard
          ? [-0.88, -0.55, -0.68]
          : [-HEROIC_A_STANCE.elbowBendRad, 0, 0],
        window: [0.26, 0.88],
        hingeArc: [side * 0.22, 0.14, 0.12],
        limbBinding: foreBind,
      });
    }

    // 3E. Full 5-Finger 3-Phalanx Articulated Mechanical Hand (30 parts: Palm + Guard + 5 Knuckles + 3 Thumb + 16 Fingers + 4 Tendons)
    // Left hand: Clenched iron fist guarding waist [-0.76, 3.46, 0.56]. Right hand: Gripping 4m Greatsword hilt [1.48, 3.44, 0.44].
    const palmX = isLeftWaistGuard ? -0.78 : 1.48;
    const palmY = isLeftWaistGuard ? 3.48 : 3.44;
    const palmZ = isLeftWaistGuard ? 0.56 : 0.44;
    add({
      name: `PalmChassisBlock_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: false,
      geoKind: 'armorPlateBoot',
      matKey: 'darkGunmetal',
      baseScale: [0.62, 0.72, 0.36],
      truckPos: [side * 0.82, 0.52, -0.68],
      truckRot: [0, 0, 0],
      mechaPos: [palmX, palmY, palmZ],
      mechaRot: isLeftWaistGuard
        ? [-0.42, 0.85, -0.78]
        : [-HEROIC_A_STANCE.elbowBendRad, -0.18, 0],
      window: [0.28, 0.90],
      hingeArc: [side * 0.22, 0.12, 0.14],
      limbBinding: foreBind,
    });

    add({
      name: `DorsalHandArmorGuard_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'armorPlateTapered',
      matKey: 'royalBlueFlameCoat',
      baseScale: [0.46, 0.44, 0.72],
      truckPos: [side * 0.84, 0.56, -0.68],
      truckRot: [0, side * Math.PI * 0.5, 0],
      mechaPos: isLeftWaistGuard ? [palmX - 0.04, palmY + 0.04, palmZ + 0.05] : [palmX + 0.05, palmY + 0.03, palmZ + 0.02],
      mechaRot: isLeftWaistGuard
        ? [-0.36, 0.92, -0.72]
        : [-HEROIC_A_STANCE.elbowBendRad, 1.25, 0],
      window: [0.28, 0.90],
      hingeArc: [side * 0.22, 0.12, 0.14],
      limbBinding: foreBind,
    });

    for (let kn = 0; kn < 5; kn++) {
      add({
        name: `MetacarpalKnuckleGear_${sTag}_${kn}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: 'ocularIrisRing',
        matKey: 'hydraulicBrass',
        baseScale: [0.85, 0.85, 1.1],
        truckPos: [side * 0.82, 0.50, -0.72 - kn * 0.03],
        truckRot: [0, Math.PI * 0.5, 0],
        mechaPos: isLeftWaistGuard
          ? [palmX + 0.06, palmY + 0.05 - kn * 0.032, palmZ + 0.06]
          : [palmX + 0.02, palmY + 0.05 - kn * 0.036, palmZ + 0.07],
        mechaRot: [0, Math.PI * 0.5, 0],
        window: [0.28, 0.90],
        hingeArc: [side * 0.22, 0.12, 0.14],
        limbBinding: foreBind,
      });
    }

    // Articulated 3-segment mechanical thumb
    for (let th = 0; th < 3; th++) {
      add({
        name: `ThumbPhalanx_${sTag}_${th}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: 'clawToeSegment',
        matKey: th === 2 ? 'silverClearcoat' : 'brushedTitanium',
        baseScale: [0.36, 0.36, 0.28],
        truckPos: [side * 0.80, 0.52, -0.74 - th * 0.04],
        truckRot: [0, 0, 0],
        mechaPos: isLeftWaistGuard
          ? [palmX + 0.04 + th * 0.025, palmY + 0.06 - th * 0.02, palmZ + 0.08]
          : [palmX - 0.06 - th * 0.02, palmY + 0.06 - th * 0.025, palmZ + 0.06 + th * 0.035],
        mechaRot: isLeftWaistGuard
          ? [0.65 + th * 0.45, 0.55, -0.65]
          : [-HEROIC_A_STANCE.elbowBendRad + th * 0.36, 0.35, 0],
        window: [0.28, 0.90],
        hingeArc: [side * 0.22, 0.12, 0.14],
        limbBinding: foreBind,
      });
    }

    // 4 Individually Segmented 4-Part Mechanical Fingers (Index, Middle, Ring, Pinky = 16 parts)
    for (let fg = 0; fg < 4; fg++) {
      for (let ph = 0; ph < 4; ph++) {
        const curl = isLeftWaistGuard ? 0.95 + ph * 0.48 : 0.45 + ph * 0.42;
        add({
          name: `FingerPhalanx_${sTag}_${fg}_${ph}`,
          group: 'smokestack_shoulders',
          isExteriorArmor: false,
          geoKind: 'clawToeSegment',
          matKey: ph === 3 ? 'silverClearcoat' : ph % 2 === 0 ? 'brushedTitanium' : 'darkGunmetal',
          baseScale: [0.32, 0.30, 0.26 - ph * 0.02],
          truckPos: [side * 0.82, 0.48 + fg * 0.02, -0.76 - ph * 0.04],
          truckRot: [0, 0, 0],
          mechaPos: isLeftWaistGuard
            ? [
                palmX + 0.08 - Math.cos(curl) * 0.045,
                palmY + 0.04 - fg * 0.034 - ph * 0.012,
                palmZ + 0.06 + Math.sin(curl) * 0.045,
              ]
            : [
                palmX + 0.03 - ph * 0.026,
                palmY + 0.04 - fg * 0.036 - ph * 0.016,
                palmZ + 0.08 + Math.sin(curl) * 0.065,
              ],
          mechaRot: isLeftWaistGuard
            ? [curl * 0.65, 0.85, -0.75]
            : [-HEROIC_A_STANCE.elbowBendRad + curl * 0.4, -curl * 0.65, 0],
          window: [0.28, 0.90],
          hingeArc: [side * 0.22, 0.12, 0.14],
          limbBinding: foreBind,
        });
      }
    }

    for (let wt = 0; wt < 4; wt++) {
      add({
        name: `WristTendonRod_${sTag}_${wt}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: 'hydraulicInnerRod',
        matKey: wt % 2 === 0 ? 'mirrorChrome' : 'copperActuator',
        baseScale: [0.48, 0.42, 0.48],
        truckPos: [side * 0.80, 0.52, -0.60 - wt * 0.03],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: isLeftWaistGuard
          ? [-0.90 + (wt % 2) * 0.05, 3.56 - (wt >> 1) * 0.04, 0.48]
          : [1.43 + (wt % 2) * 0.06, 3.54 - (wt >> 1) * 0.05, 0.40],
        mechaRot: isLeftWaistGuard
          ? [0.65, -0.58, -0.72]
          : [Math.PI * 0.5 - HEROIC_A_STANCE.elbowBendRad, 0, 0],
        window: [0.28, 0.90],
        hingeArc: [side * 0.22, 0.12, 0.14],
        limbBinding: foreBind,
      });
    }

    // 3F. 6 Solid Dark Titanium Shoulder/Bicep/Forearm Inner Hulls + 84 Precision Chrome Rivets (90 per side -> 480 total!)
    for (let rv = 0; rv < 90; rv++) {
      if (rv < 6) {
        const isForearmHull = rv >= 4;
        const isShoulderHull = rv < 2;
        add({
          name: `ArmCoreInnerHull_${sTag}_${rv}`,
          group: 'smokestack_shoulders',
          isExteriorArmor: false,
          geoKind: 'solidInnerHull',
          matKey: rv % 2 === 0 ? 'darkGunmetal' : 'brushedTitanium',
          baseScale: isShoulderHull
            ? [0.84, 0.86, 0.86]
            : isForearmHull
              ? [0.70, 0.96, 0.78]
              : [0.74, 0.98, 0.80],
          truckPos: [side * 0.58, 0.86 + (rv % 2) * 0.18, 1.62 - rv * 0.34],
          truckRot: [0, 0, 0],
          mechaPos: isShoulderHull
            ? [side * (1.06 + rv * 0.18), 4.86 - rv * 0.12, -0.02]
            : isForearmHull
              ? isLeftWaistGuard
                ? [-1.16 + (rv - 4) * 0.24, 3.74 - (rv - 4) * 0.18, 0.28 + (rv - 4) * 0.18]
                : [1.46, 3.66 - (rv - 4) * 0.24, 0.22 + (rv - 4) * 0.12]
              : [side * 1.36, 4.38 - (rv - 2) * 0.32, 0.02],
          mechaRot: isForearmHull
            ? isLeftWaistGuard
              ? [-0.88, -0.55, -0.68]
              : [-HEROIC_A_STANCE.elbowBendRad, 0, -0.12]
            : [0, 0, side * -0.12],
          window: [0.42, 0.67],
          hingeArc: [side * 0.18, 0.14, -0.04],
          limbBinding: isForearmHull ? foreBind : armBind,
        });
        continue;
      }
      const zone = rv < 36 ? 0 : rv < 60 ? 1 : 2; // 0: pauldron, 1: upper arm, 2: forearm
      const localIdx = zone === 0 ? rv : zone === 1 ? rv - 36 : rv - 60;
      const foreU = Math.floor(localIdx / 5) / 5;
      add({
        name: `ArmAndPauldronBevelRivet_${sTag}_${rv}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: true,
        geoKind: 'armorRivetBolt',
        matKey: rv % 4 === 0 ? 'hydraulicBrass' : 'mirrorChrome',
        baseScale: [0.64, 0.64, 0.64],
        truckPos:
          zone === 0
            ? [side * 1.02, 0.68 + (localIdx % 4) * 0.11, 2.30 - Math.floor(localIdx / 4) * 0.10]
            : [side * 0.88, 0.54 + (localIdx % 3) * 0.12, 0.45 - Math.floor(localIdx / 3) * 0.09],
        truckRot: [0, 0, Math.PI * 0.5],
        mechaPos:
          zone === 0
            ? [side * (1.22 + (localIdx % 6) * 0.07), 4.98 + Math.floor(localIdx / 6) * 0.08, 0.14 - (localIdx % 2) * 0.24]
            : zone === 1
              ? [side * 1.44, 4.18 + Math.floor(localIdx / 4) * 0.08, 0.12 - (localIdx % 4) * 0.07]
              : isLeftWaistGuard
                ? [-1.32 + foreU * 0.44, 3.92 - foreU * 0.38, 0.18 + foreU * 0.34 + ((localIdx % 5) - 2) * 0.03]
                : [1.52, 3.56 + Math.floor(localIdx / 5) * 0.07, 0.14 + (localIdx % 5) * 0.06],
        mechaRot: [zone === 2 ? -HEROIC_A_STANCE.elbowBendRad : 0, 0, Math.PI * 0.5],
        window: [0.24, 0.86],
        hingeArc: [side * 0.22, 0.16, -0.06],
        limbBinding: zone === 2 ? foreBind : armBind,
      });
    }
  }

  // ============================================================================
  // GROUP 4: 10-TIRE HEAVY PETERBILT WHEEL HUBS & VENTILATED DISC BRAKES (360 parts = 60 * 6)
  // ============================================================================
  const wheelConfigs: {
    label: string;
    isRearDual: boolean;
    side: -1 | 1;
    truckZ: number;
    mechaPos: [number, number, number];
    mechaRot: [number, number, number];
    win: [number, number];
    bind: PartKinematicsSpec['limbBinding'];
  }[] = [
    {
      label: 'FrontSteer_L',
      isRearDual: false,
      side: -1,
      truckZ: 1.92,
      mechaPos: [-0.64, 3.18, -0.18],
      mechaRot: [0.14, 0.42, -0.22],
      win: [0.34, 0.72],
      bind: 'torso',
    },
    {
      label: 'FrontSteer_R',
      isRearDual: false,
      side: 1,
      truckZ: 1.92,
      mechaPos: [0.64, 3.18, -0.18],
      mechaRot: [0.14, -0.42, 0.22],
      win: [0.34, 0.72],
      bind: 'torso',
    },
    {
      label: 'MidDrive_L',
      isRearDual: true,
      side: -1,
      truckZ: -1.36,
      mechaPos: [-0.68, 1.58, -0.12],
      mechaRot: [0.06, 0.34, HEROIC_A_STANCE.hipAbductionRad * 0.45],
      win: [0.21, 0.58],
      bind: 'shin_l',
    },
    {
      label: 'MidDrive_R',
      isRearDual: true,
      side: 1,
      truckZ: -1.36,
      mechaPos: [0.68, 1.58, -0.12],
      mechaRot: [0.06, -0.34, -HEROIC_A_STANCE.hipAbductionRad * 0.45],
      win: [0.21, 0.58],
      bind: 'shin_r',
    },
    {
      label: 'RearDrive_L',
      isRearDual: true,
      side: -1,
      truckZ: -2.42,
      mechaPos: [-0.72, 0.84, -0.14],
      mechaRot: [0.08, 0.38, HEROIC_A_STANCE.hipAbductionRad * 0.45],
      win: [0.24, 0.62],
      bind: 'shin_l',
    },
    {
      label: 'RearDrive_R',
      isRearDual: true,
      side: 1,
      truckZ: -2.42,
      mechaPos: [0.72, 0.84, -0.14],
      mechaRot: [0.08, -0.38, -HEROIC_A_STANCE.hipAbductionRad * 0.45],
      win: [0.24, 0.62],
      bind: 'shin_r',
    },
  ];

  for (const wc of wheelConfigs) {
    const wheelGroup: SignatureGroupId = wc.isRearDual ? 'chassis_legs_wings' : 'six_wheels';
    const wx = wc.side * (wc.isRearDual ? 1.06 : 1.00);
    const innerDualOffset = wc.isRearDual ? -wc.side * 0.29 : -wc.side * 0.04;
    const wy = 0.48; // Exact 0.48m radius => minY = 0.00m road contact!
    const wz = wc.truckZ;
    const [mx, my, mz] = wc.mechaPos;
    const innerMechaOffset = wc.isRearDual ? -wc.side * 0.20 : -wc.side * 0.03;

    // 1-2) Outer Tire + Inner Dual Tire (real 10-tire Peterbilt 6x4 tractor!)
    add({
      name: `${wc.label}_OuterTire`,
      group: wheelGroup,
      isExteriorArmor: false,
      geoKind: 'tireTreadRing',
      matKey: 'tireRubber',
      baseScale: [wc.isRearDual ? 0.96 : 1.12, 1.0, 1.0],
      truckPos: [wx, wy, wz],
      truckRot: [0, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: wc.mechaRot,
      window: wc.win,
      hingeArc: [wc.side * 0.16, 0.14, 0],
      spinRole: 'wheel',
      limbBinding: wc.bind,
    });

    add({
      name: `${wc.label}_InnerDualTire`,
      group: wheelGroup,
      isExteriorArmor: false,
      geoKind: wc.isRearDual ? 'tireTreadRing' : 'ocularIrisRing',
      matKey: wc.isRearDual ? 'tireRubber' : 'darkGunmetal',
      baseScale: wc.isRearDual ? [0.96, 1.0, 1.0] : [7.2, 7.2, 1.8],
      truckPos: [wx + innerDualOffset, wy, wz],
      truckRot: [0, wc.isRearDual ? 0 : Math.PI * 0.5, 0],
      mechaPos: [mx + innerMechaOffset, my, mz],
      mechaRot: wc.isRearDual ? wc.mechaRot : [0, Math.PI * 0.5, 0],
      window: wc.win,
      hingeArc: [wc.side * 0.16, 0.14, 0],
      spinRole: 'wheel',
      limbBinding: wc.bind,
    });

    // 3-4) Outer & Inner Stepped Alcoa Chrome Rims
    add({
      name: `${wc.label}_OuterAlcoaRim`,
      group: wheelGroup,
      isExteriorArmor: false,
      geoKind: 'wheelRimHub',
      matKey: 'mirrorChrome',
      baseScale: [1.0, 1.0, 1.0],
      truckPos: [wx, wy, wz],
      truckRot: [0, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: wc.mechaRot,
      window: wc.win,
      hingeArc: [wc.side * 0.16, 0.14, 0],
      spinRole: 'wheel',
      limbBinding: wc.bind,
    });

    add({
      name: `${wc.label}_InnerAlcoaRim`,
      group: wheelGroup,
      isExteriorArmor: false,
      geoKind: 'wheelRimHub',
      matKey: 'silverClearcoat',
      baseScale: [0.95, 0.95, 0.95],
      truckPos: [wx + innerDualOffset, wy, wz],
      truckRot: [0, Math.PI, 0],
      mechaPos: [mx + innerMechaOffset, my, mz],
      mechaRot: wc.mechaRot,
      window: wc.win,
      hingeArc: [wc.side * 0.16, 0.14, 0],
      spinRole: 'wheel',
      limbBinding: wc.bind,
    });

    // 5-10) Ventilated Cross-Drilled Brake Rotor + Crimson 6-Piston Caliper + Bridge + Planetary Gear + Spike Hubcap + Suspension Strut (6 parts)
    add({
      name: `${wc.label}_VentilatedBrakeRotor`,
      group: wheelGroup,
      isExteriorArmor: false,
      geoKind: 'ventilatedBrakeRotor',
      matKey: 'brushedTitanium',
      baseScale: [1.0, 1.0, 1.0],
      truckPos: [wx - wc.side * 0.06, wy, wz],
      truckRot: [0, 0, 0],
      mechaPos: [mx - wc.side * 0.05, my, mz],
      mechaRot: wc.mechaRot,
      window: wc.win,
      hingeArc: [wc.side * 0.16, 0.14, 0],
      spinRole: 'wheel',
      limbBinding: wc.bind,
    });

    add({
      name: `${wc.label}_CrimsonBrakeCaliper`,
      group: wheelGroup,
      isExteriorArmor: false,
      geoKind: 'brakeCaliper',
      matKey: 'caliperRed',
      baseScale: [1.08, 1.08, 1.08],
      truckPos: [wx - wc.side * 0.05, wy + 0.03, wz - 0.05],
      truckRot: [0, wc.side < 0 ? Math.PI : 0, 0],
      mechaPos: [mx - wc.side * 0.04, my + 0.03, mz - 0.04],
      mechaRot: wc.mechaRot,
      window: wc.win,
      hingeArc: [wc.side * 0.16, 0.14, 0],
      limbBinding: wc.bind,
    });

    add({
      name: `${wc.label}_CaliperKnuckleBridge`,
      group: wheelGroup,
      isExteriorArmor: false,
      geoKind: 'brakeCaliper',
      matKey: 'darkGunmetal',
      baseScale: [0.92, 0.92, 0.92],
      truckPos: [wx - wc.side * 0.07, wy - 0.03, wz + 0.05],
      truckRot: [Math.PI, wc.side < 0 ? Math.PI : 0, 0],
      mechaPos: [mx - wc.side * 0.06, my - 0.03, mz + 0.04],
      mechaRot: wc.mechaRot,
      window: wc.win,
      hingeArc: [wc.side * 0.16, 0.14, 0],
      limbBinding: wc.bind,
    });

    add({
      name: `${wc.label}_AxlePlanetaryGear`,
      group: wheelGroup,
      isExteriorArmor: false,
      geoKind: 'planetaryGear',
      matKey: 'hydraulicBrass',
      baseScale: [1.12, 1.12, 0.92],
      truckPos: [wx - wc.side * 0.14, wy, wz],
      truckRot: [0, Math.PI * 0.5, 0],
      mechaPos: [mx - wc.side * 0.12, my, mz],
      mechaRot: [0, Math.PI * 0.5, 0],
      window: wc.win,
      hingeArc: [wc.side * 0.14, 0.14, 0],
      spinRole: 'wheel',
      limbBinding: wc.bind,
    });

    add({
      name: `${wc.label}_PointedChromeHubCap`,
      group: wheelGroup,
      isExteriorArmor: false,
      geoKind: 'armorRivetBolt',
      matKey: 'mirrorChrome',
      baseScale: [2.2, 1.9, 2.2],
      truckPos: [wx + wc.side * 0.13, wy, wz],
      truckRot: [0, 0, -wc.side * Math.PI * 0.5],
      mechaPos: [mx + wc.side * 0.13, my, mz],
      mechaRot: [0, wc.mechaRot[1], -wc.side * Math.PI * 0.5],
      window: wc.win,
      hingeArc: [wc.side * 0.16, 0.14, 0],
      spinRole: 'wheel',
      limbBinding: wc.bind,
    });

    add({
      name: `${wc.label}_SuspensionKingpinStrut`,
      group: wheelGroup,
      isExteriorArmor: false,
      geoKind: 'hydraulicOuterBarrel',
      matKey: 'copperActuator',
      baseScale: [0.85, 0.72, 0.85],
      truckPos: [wx - wc.side * 0.22, wy + 0.14, wz],
      truckRot: [0, 0, wc.side * 0.18],
      mechaPos: [mx - wc.side * 0.16, my + 0.10, mz],
      mechaRot: [0, 0, wc.side * 0.18],
      window: wc.win,
      hingeArc: [wc.side * 0.14, 0.14, 0],
      limbBinding: wc.bind,
    });

    // 11-20) 10 Sculpted Alcoa Rim Spokes (10 parts)
    for (let sp = 0; sp < 10; sp++) {
      const spAng = (sp / 10) * Math.PI * 2;
      add({
        name: `${wc.label}_AlcoaSpoke_${sp}`,
        group: wheelGroup,
        isExteriorArmor: false,
        geoKind: 'wheelSpoke',
        matKey: sp % 2 === 0 ? 'mirrorChrome' : 'silverClearcoat',
        baseScale: [0.82, 0.96, 0.85],
        truckPos: [wx + wc.side * 0.08, wy, wz],
        truckRot: [spAng, 0, 0],
        mechaPos: [mx + wc.side * 0.08, my, mz],
        mechaRot: [spAng, wc.mechaRot[1], wc.mechaRot[2]],
        window: wc.win,
        hingeArc: [wc.side * 0.16, 0.14, 0],
        spinRole: 'wheel',
        limbBinding: wc.bind,
      });
    }

    // 21-30) 10 Outer Chrome Lug Nuts (10 parts)
    for (let lg = 0; lg < 10; lg++) {
      const lgAng = (lg / 10) * Math.PI * 2;
      add({
        name: `${wc.label}_OuterLug_${lg}`,
        group: wheelGroup,
        isExteriorArmor: false,
        geoKind: 'armorRivetBolt',
        matKey: 'mirrorChrome',
        baseScale: [0.72, 0.95, 0.72],
        truckPos: [wx + wc.side * 0.12, wy + Math.cos(lgAng) * 0.115, wz + Math.sin(lgAng) * 0.115],
        truckRot: [0, 0, Math.PI * 0.5],
        mechaPos: [mx + wc.side * 0.12, my + Math.cos(lgAng) * 0.115, mz + Math.sin(lgAng) * 0.115],
        mechaRot: [0, wc.mechaRot[1], Math.PI * 0.5],
        window: wc.win,
        hingeArc: [wc.side * 0.16, 0.14, 0],
        limbBinding: wc.bind,
      });
    }

    // 31-40) 10 Inner Rotor Bell Bolts (10 parts)
    for (let rb = 0; rb < 10; rb++) {
      const rbAng = (rb / 10) * Math.PI * 2 + 0.15;
      add({
        name: `${wc.label}_RotorBellBolt_${rb}`,
        group: wheelGroup,
        isExteriorArmor: false,
        geoKind: 'armorRivetBolt',
        matKey: 'hydraulicBrass',
        baseScale: [0.58, 0.75, 0.58],
        truckPos: [wx - wc.side * 0.04, wy + Math.cos(rbAng) * 0.14, wz + Math.sin(rbAng) * 0.14],
        truckRot: [0, 0, Math.PI * 0.5],
        mechaPos: [mx - wc.side * 0.03, my + Math.cos(rbAng) * 0.14, mz + Math.sin(rbAng) * 0.14],
        mechaRot: [0, wc.mechaRot[1], Math.PI * 0.5],
        window: wc.win,
        hingeArc: [wc.side * 0.16, 0.14, 0],
        limbBinding: wc.bind,
      });
    }

    // 41-60) 20 Raised Heavy-Duty Off-Road / Highway Shoulder Tread Lugs around Tire Perimeter (20 parts -> Total per wheel = 60!)
    for (let tr = 0; tr < 20; tr++) {
      const trAng = (tr / 20) * Math.PI * 2;
      add({
        name: `${wc.label}_TreadShoulderBlock_${tr}`,
        group: wheelGroup,
        isExteriorArmor: false,
        geoKind: 'clawToeSegment',
        matKey: 'tireRubber',
        baseScale: [0.65, 0.36, 0.92],
        truckPos: [wx, wy + Math.cos(trAng) * 0.455, wz + Math.sin(trAng) * 0.455],
        truckRot: [-trAng, Math.PI * 0.5, 0],
        mechaPos: [mx, my + Math.cos(trAng) * 0.455, mz + Math.sin(trAng) * 0.455],
        mechaRot: [-trAng, Math.PI * 0.5 + wc.mechaRot[1], 0],
        window: wc.win,
        hingeArc: [wc.side * 0.16, 0.14, 0],
        limbBinding: wc.bind,
      });
    }
  }

  // ============================================================================
  // GROUP 5: MECHANICAL TRUSS THIGHS, POINTED KNEES, FLAME CALVES, BOOTS, WINGS & FUEL TANKS (580 parts = 290 * 2)
  // ============================================================================
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const legBind = side < 0 ? 'leg_l' : 'leg_r';
    const shinBind = side < 0 ? 'shin_l' : 'shin_r';

    // 5A. Dense Multi-Piston Mechanical Truss Thigh (48 parts — machined steel, pistons, gears & faceted silver/blue plates!)
    for (let b = 0; b < 4; b++) {
      const u = b / 3;
      add({
        name: `FemurCChannelBeam_${sTag}_${b}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: false,
        geoKind: 'chassisRailBeam',
        matKey: b % 2 === 0 ? 'darkGunmetal' : 'brushedTitanium',
        baseScale: [0.92, 0.92, 0.96],
        truckPos: [side * (0.40 + (b % 2) * 0.12), 0.56, -0.45 - u * 1.45],
        truckRot: [0, 0, 0],
        mechaPos: [side * (0.46 + (b % 2) * 0.12), 2.52 + (b >> 1) * 0.42, (b % 2 === 0 ? 0.06 : -0.06)],
        mechaRot: [Math.PI * 0.5 - 0.05, 0, side * HEROIC_A_STANCE.hipAbductionRad],
        window: [0.06, 0.66],
        hingeArc: [side * 0.14, 0.16, 0.12],
        limbBinding: legBind,
      });
    }

    for (let p = 0; p < 8; p++) {
      const tier = p >> 1;
      add({
        name: `ThighHydraulicDamper_${sTag}_${p}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: false,
        geoKind: p % 2 === 0 ? 'hydraulicOuterBarrel' : 'hydraulicInnerRod',
        matKey: p % 3 === 0 ? 'hydraulicBrass' : p % 2 === 0 ? 'copperActuator' : 'mirrorChrome',
        baseScale: [0.95, 1.12, 0.95],
        truckPos: [side * (0.34 + (p % 2) * 0.18), 0.62, -0.60 - tier * 0.36],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [
          side * (0.42 + (tier % 2) * 0.20),
          2.28 + (p % 2) * 0.24 + (tier >> 1) * 0.42,
          tier < 2 ? 0.14 : -0.12,
        ],
        mechaRot: [-0.05, 0, side * HEROIC_A_STANCE.hipAbductionRad],
        window: [0.06, 0.66],
        hingeArc: [side * 0.14, 0.16, 0.12],
        limbBinding: legBind,
      });
    }

    for (let g = 0; g < 6; g++) {
      add({
        name: `FemoralPlanetaryJointGear_${sTag}_${g}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: false,
        geoKind: 'planetaryGear',
        matKey: g % 2 === 0 ? 'brushedTitanium' : 'hydraulicBrass',
        baseScale: [0.96, 0.96, 1.02],
        truckPos: [side * 0.48, 0.64, -0.50 - g * 0.28],
        truckRot: [0, Math.PI * 0.5, 0],
        mechaPos: [side * (0.44 + (g % 2) * 0.16), 2.16 + Math.floor(g / 2) * 0.48, 0.02],
        mechaRot: [0, Math.PI * 0.5, 0],
        window: [0.06, 0.66],
        hingeArc: [side * 0.14, 0.16, 0.12],
        spinRole: 'gear',
        limbBinding: legBind,
      });
    }

    for (let a = 0; a < 12; a++) {
      const tier = Math.floor(a / 3); // 0..3
      const face = a % 3; // 0: outer-front, 1: inner-front, 2: outer-flank
      const yPos = 2.24 + tier * 0.28;
      const xCenter = 0.60 - (tier / 3) * 0.14;
      add({
        name: `SculptedThighArmorPlate_${sTag}_${a}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: true,
        geoKind: face === 2 ? 'armorPlateWide' : 'eyebrowSpoiler',
        matKey: face === 0 ? 'silverClearcoat' : face === 1 ? 'brushedTitanium' : 'royalBlueFlameCoat',
        baseScale: face === 2 ? [0.64, 0.54, 0.85] : [0.56, 1.45, 0.95],
        truckPos: [side * 0.56, 0.68 + face * 0.08, -0.55 - tier * 0.36],
        truckRot: [0, side * Math.PI * 0.5, 0],
        mechaPos: [
          side * (xCenter + (face === 0 ? 0.09 : face === 1 ? -0.08 : 0.20)),
          yPos,
          face === 2 ? 0.02 : 0.18,
        ],
        mechaRot: [
          -0.06,
          side * (face === 0 ? -0.36 : face === 1 ? 0.32 : 1.42),
          side * HEROIC_A_STANCE.hipAbductionRad,
        ],
        window: [0.06, 0.66],
        hingeArc: [side * 0.14, 0.16, 0.12],
        limbBinding: legBind,
      });
    }

    for (let tr = 0; tr < 18; tr++) {
      add({
        name: `ThighTrussCrossLink_${sTag}_${tr}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: false,
        geoKind: tr % 3 === 0 ? 'ocularIrisRing' : 'chromeLouverBar',
        matKey: tr % 3 === 0 ? 'copperActuator' : tr % 2 === 0 ? 'silverClearcoat' : 'darkGunmetal',
        baseScale: tr % 3 === 0 ? [1.5, 1.5, 1.4] : [0.95, 0.46, 0.9],
        truckPos: [side * 0.44, 0.58 + (tr % 3) * 0.07, -0.48 - Math.floor(tr / 3) * 0.26],
        truckRot: [0, 0, 0.6],
        mechaPos: [
          side * (0.44 + (tr % 3) * 0.09),
          2.18 + Math.floor(tr / 3) * 0.19,
          0.19 - (tr % 2) * 0.32,
        ],
        mechaRot: [0, side * 0.22, side * ((tr % 2 === 0 ? 1 : -1) * 0.55)],
        window: [0.06, 0.66],
        hingeArc: [side * 0.14, 0.16, 0.12],
        limbBinding: legBind,
      });
    }

    // 5B. Pointed Cybertronian Kneecap Spire & Flared Flame-Blue Split Shin/Calf (64 parts)
    for (let kp = 0; kp < 4; kp++) {
      add({
        name: `PointedKneeGuardSpire_${sTag}_${kp}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: true,
        geoKind: 'pointedKneeSpire',
        matKey: kp === 0 ? 'hydraulicBrass' : kp === 1 ? 'crimsonFlameCoat' : 'royalBlueFlameCoat',
        baseScale: kp === 0 ? [1.05, 1.18, 1.15] : [0.78, 0.88, 0.92],
        truckPos: [side * 0.72, 0.76, -1.05 - kp * 0.14],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [
          side * (0.64 + (kp === 2 ? 0.16 : kp === 3 ? -0.14 : 0)),
          2.02 + (kp === 0 ? 0.12 : -0.04),
          kp === 0 ? 0.30 : kp === 1 ? 0.26 : 0.16,
        ],
        mechaRot: [0.14, side * (kp === 2 ? -0.52 : kp === 3 ? 0.52 : -0.12), 0],
        window: [0.05, 0.65],
        hingeArc: [side * 0.16, 0.14, 0.14],
        limbBinding: shinBind,
      });
    }

    for (let s = 0; s < 16; s++) {
      const tier = Math.floor(s / 4); // 0..3
      const sector = s % 4; // 0: outer-front split, 1: inner-front split, 2: outer wheel fender, 3: rear calf armor
      const shinY = 0.68 + tier * 0.34;
      const shinX = 0.78 - tier * 0.035;
      add({
        name: `FlameBlueCalfArmorShell_${sTag}_${s}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: true,
        geoKind: sector === 2 ? 'armorPlateFender' : sector === 3 ? 'armorPlatePauldron' : 'armorPlateShin',
        matKey: sector < 2 ? 'royalBlueFlameCoat' : sector === 2 ? 'crimsonFlameCoat' : 'royalBlueClearcoat',
        baseScale: sector < 2 ? [0.82, 0.78, 1.02] : [0.92, 0.82, 0.96],
        truckPos: [side * (0.74 + (sector % 2) * 0.18), 0.72 + (tier % 2) * 0.12, -1.20 - tier * 0.40],
        truckRot: [0, side * Math.PI * 0.5, 0],
        mechaPos: [
          side * (shinX + (sector === 0 ? 0.11 : sector === 1 ? -0.11 : sector === 2 ? 0.22 : 0)),
          shinY,
          sector < 2 ? 0.24 : sector === 2 ? 0.02 : -0.24,
        ],
        mechaRot: [
          HEROIC_A_STANCE.kneeFlexRad * (sector < 2 ? 0.7 : -0.4),
          side * (sector === 0 ? -0.38 : sector === 1 ? 0.34 : sector === 2 ? 1.45 : -Math.PI + 0.2),
          side * (HEROIC_A_STANCE.hipAbductionRad * 0.5),
        ],
        window: [0.05, 0.65],
        hingeArc: [side * 0.16, 0.12, 0.14],
        limbBinding: shinBind,
      });
    }

    for (let ap = 0; ap < 12; ap++) {
      const tier = ap >> 1;
      add({
        name: `InnerAnkleHydraulicPiston_${sTag}_${ap}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: false,
        geoKind: ap % 2 === 0 ? 'hydraulicOuterBarrel' : 'hydraulicInnerRod',
        matKey: ap % 3 === 0 ? 'hydraulicBrass' : ap % 2 === 0 ? 'copperActuator' : 'mirrorChrome',
        baseScale: [0.86, 0.96, 0.86],
        truckPos: [side * 0.62, 0.58, -1.35 - tier * 0.22],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [
          side * (0.74 + ((tier % 2) - 0.5) * 0.10),
          0.62 + tier * 0.22,
          0.18 - (ap % 2) * 0.24,
        ],
        mechaRot: [0.08, 0, side * 0.08],
        window: [0.05, 0.65],
        hingeArc: [side * 0.14, 0.12, 0.14],
        limbBinding: shinBind,
      });
    }

    for (let tf = 0; tf < 8; tf++) {
      add({
        name: `TibiaStructuralFrame_${sTag}_${tf}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: false,
        geoKind: 'chassisRailBeam',
        matKey: tf % 2 === 0 ? 'darkGunmetal' : 'brushedTitanium',
        baseScale: [0.85, 0.85, 0.68],
        truckPos: [side * 0.54, 0.52, -1.40 - tf * 0.16],
        truckRot: [0, 0, 0],
        mechaPos: [side * (0.72 + (tf % 2) * 0.08), 0.88 + Math.floor(tf / 2) * 0.28, (tf % 2 === 0 ? 0.06 : -0.08)],
        mechaRot: [Math.PI * 0.5 + 0.06, 0, 0],
        window: [0.05, 0.65],
        hingeArc: [side * 0.14, 0.12, 0.14],
        limbBinding: shinBind,
      });
    }

    for (let kg = 0; kg < 6; kg++) {
      add({
        name: `KneeAndAnkleGear_${sTag}_${kg}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: false,
        geoKind: 'planetaryGear',
        matKey: kg % 2 === 0 ? 'brushedTitanium' : 'hydraulicBrass',
        baseScale: [0.95, 0.95, 0.98],
        truckPos: [side * 0.66, 0.56, -1.25 - kg * 0.22],
        truckRot: [0, Math.PI * 0.5, 0],
        mechaPos: [side * 0.74, 0.56 + kg * 0.28, 0.04],
        mechaRot: [0, Math.PI * 0.5, 0],
        window: [0.05, 0.65],
        hingeArc: [side * 0.14, 0.12, 0.14],
        spinRole: 'gear',
        limbBinding: shinBind,
      });
    }

    for (let lv = 0; lv < 18; lv++) {
      add({
        name: `ShinVentLouverFin_${sTag}_${lv}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: false,
        geoKind: 'chromeLouverBar',
        matKey: lv % 3 === 0 ? 'hydraulicBrass' : 'silverClearcoat',
        baseScale: [0.95, 0.42, 0.9],
        truckPos: [side * 0.84, 0.64 + (lv % 3) * 0.08, -1.25 - Math.floor(lv / 3) * 0.24],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [side * 0.75, 0.66 + lv * 0.072, 0.27],
        mechaRot: [0.22, side * -HEROIC_A_STANCE.footTurnOutRad, Math.PI * 0.5],
        window: [0.05, 0.65],
        hingeArc: [side * 0.15, 0.12, 0.14],
        limbBinding: shinBind,
      });
    }

    // 5C. Multi-Toed Ground-Gripping Articulated Steel Foot (32 parts, minY = 0.00m!)
    const bootX = side * 0.78;
    const footYaw = side * -HEROIC_A_STANCE.footTurnOutRad;

    add({
      name: `MainFootChassisSole_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: false,
      geoKind: 'armorPlateBoot',
      matKey: 'darkGunmetal',
      baseScale: [1.14, 0.95, 1.18],
      truckPos: [side * 0.56, 0.44, -2.35],
      truckRot: [0, 0, 0],
      mechaPos: [bootX, 0.16, 0.08],
      mechaRot: [0, footYaw, 0],
      window: [0.04, 0.62],
      hingeArc: [side * 0.14, 0.08, 0.16],
      limbBinding: shinBind,
    });

    for (let toe = 0; toe < 3; toe++) {
      const toeSpread = (toe - 1) * 0.16;
      add({
        name: `ArticulatedFrontClawToe_${sTag}_${toe}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: true,
        geoKind: 'clawToeSegment',
        matKey: toe === 1 ? 'royalBlueFlameCoat' : 'silverClearcoat',
        baseScale: [0.95, 0.92, 1.25],
        truckPos: [side * 0.58, 0.42 + toe * 0.08, -2.55],
        truckRot: [0, 0, 0],
        mechaPos: [bootX + toeSpread, 0.11, 0.46],
        mechaRot: [0.18, footYaw + (toe - 1) * -0.12, 0],
        window: [0.04, 0.62],
        hingeArc: [side * 0.14, 0.08, 0.16],
        limbBinding: shinBind,
      });

      add({
        name: `ToeKnucklePiston_${sTag}_${toe}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: false,
        geoKind: 'hydraulicInnerRod',
        matKey: toe === 1 ? 'hydraulicBrass' : 'mirrorChrome',
        baseScale: [0.72, 0.52, 0.72],
        truckPos: [side * 0.54, 0.46, -2.48 - toe * 0.06],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [bootX + toeSpread * 0.85, 0.22, 0.34],
        mechaRot: [Math.PI * 0.36, footYaw, 0],
        window: [0.04, 0.62],
        hingeArc: [side * 0.14, 0.08, 0.16],
        limbBinding: shinBind,
      });
    }

    for (let hs = 0; hs < 2; hs++) {
      add({
        name: `RearHeelStabilizerSpur_${sTag}_${hs}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: true,
        geoKind: 'clawToeSegment',
        matKey: hs === 0 ? 'darkGunmetal' : 'crimsonClearcoat',
        baseScale: [0.92, 0.88, 1.15],
        truckPos: [side * 0.58, 0.40, -2.68 - hs * 0.08],
        truckRot: [0, 0, 0],
        mechaPos: [bootX + (hs === 0 ? -0.10 : 0.10), 0.12, -0.34],
        mechaRot: [-0.14, footYaw + Math.PI, 0],
        window: [0.04, 0.62],
        hingeArc: [side * 0.14, 0.08, 0.16],
        limbBinding: shinBind,
      });
    }

    for (let ia = 0; ia < 4; ia++) {
      add({
        name: `InstepRoyalBlueArmorArch_${sTag}_${ia}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: true,
        geoKind: ia < 2 ? 'armorPlateTapered' : 'pointedKneeSpire',
        matKey: ia % 2 === 0 ? 'royalBlueFlameCoat' : 'crimsonFlameCoat',
        baseScale: [0.68, 0.58, 0.88],
        truckPos: [side * 0.62, 0.50, -2.25 - ia * 0.12],
        truckRot: [0, side * Math.PI * 0.5, 0],
        mechaPos: [bootX + ((ia % 2) - 0.5) * 0.12, 0.30 + (ia >> 1) * 0.12, 0.24 - (ia >> 1) * 0.10],
        mechaRot: [0.48, footYaw, 0],
        window: [0.04, 0.62],
        hingeArc: [side * 0.14, 0.08, 0.16],
        limbBinding: shinBind,
      });
    }

    for (let ac = 0; ac < 4; ac++) {
      add({
        name: `AnkleTiltBallCuff_${sTag}_${ac}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: false,
        geoKind: ac < 2 ? 'matrixTurbineRing' : 'brakeCaliper',
        matKey: ac % 2 === 0 ? 'brushedTitanium' : 'copperActuator',
        baseScale: ac < 2 ? [0.78, 0.78, 1.05] : [0.92, 0.92, 0.92],
        truckPos: [side * 0.52, 0.48, -2.18 - ac * 0.08],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [bootX, 0.44 + (ac % 2) * 0.08, 0.04],
        mechaRot: [Math.PI * 0.5, 0, 0],
        window: [0.04, 0.62],
        hingeArc: [side * 0.14, 0.08, 0.16],
        limbBinding: shinBind,
      });
    }

    for (let bc = 0; bc < 15; bc++) {
      add({
        name: `BootCleatAndBolt_${sTag}_${bc}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: false,
        geoKind: 'armorRivetBolt',
        matKey: bc % 3 === 0 ? 'hydraulicBrass' : 'mirrorChrome',
        baseScale: [0.75, 0.75, 0.75],
        truckPos: [side * 0.58, 0.38 + (bc % 3) * 0.06, -2.15 - Math.floor(bc / 3) * 0.12],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [bootX + ((bc % 3) - 1) * 0.16, 0.16 + Math.floor(bc / 5) * 0.10, -0.24 + (bc % 5) * 0.16],
        mechaRot: [Math.PI * 0.5, footYaw, 0],
        window: [0.04, 0.62],
        hingeArc: [side * 0.14, 0.08, 0.16],
        limbBinding: shinBind,
      });
    }

    // 5D. Cab Doors, West-Coast Mirrors & Boarding Steps -> Dorsal Hip/Back Flanks paired with Front-Wheel Swing-Arm Assembly (`six_wheels`, 36 parts)
    for (let w = 0; w < 12; w++) {
      const tier = Math.floor(w / 3); // 0..3
      const feather = w % 3;
      add({
        name: `FlameCabDoorWingFeather_${sTag}_${w}`,
        group: 'six_wheels',
        isExteriorArmor: true,
        geoKind: feather === 0 ? 'armorWingFin' : feather === 1 ? 'eyebrowSpoiler' : 'armorPlateWide',
        matKey: w % 3 === 0 ? 'crimsonFlameCoat' : w % 3 === 1 ? 'royalBlueFlameCoat' : 'silverClearcoat',
        baseScale: feather === 0 ? [1.22, 1.18, 1.1] : [0.86, 0.92, 0.95],
        truckPos: [side * 0.98, 1.16 + feather * 0.28, 0.52 - tier * 0.32],
        truckRot: [0, side * Math.PI * 0.5, 0],
        mechaPos: [
          side * (0.52 + feather * 0.32 + tier * 0.08),
          4.26 + (3 - tier) * 0.28 + feather * 0.14,
          -0.46 - feather * 0.10,
        ],
        mechaRot: [
          -0.18 + tier * 0.08,
          side * -0.44,
          side * (-0.38 - feather * 0.18 - tier * 0.14),
        ],
        window: [0.22, 0.82],
        hingeArc: [side * 0.22, 0.16, -0.16],
        limbBinding: 'torso',
      });
    }

    for (let wm = 0; wm < 6; wm++) {
      add({
        name: `WestCoastMirrorAssembly_${sTag}_${wm}`,
        group: 'six_wheels',
        isExteriorArmor: wm === 0,
        geoKind: wm === 0 ? 'windshieldPane' : wm === 5 ? 'opticVisorStrip' : 'chromeLouverBar',
        matKey: wm === 5 ? 'headlightWarm' : 'mirrorChrome',
        baseScale: wm === 0 ? [0.26, 0.82, 1.4] : wm === 5 ? [0.35, 0.75, 0.8] : [0.58, 0.48, 0.58],
        truckPos: [
          side * (wm === 0 || wm === 5 ? 1.14 : 1.04),
          1.84 + (wm === 5 ? 0.20 : (wm % 2 === 0 ? 0.12 : -0.12)),
          0.74,
        ],
        truckRot: [0, side * (wm === 0 ? 1.42 : 0), wm > 0 && wm < 5 ? Math.PI * 0.42 : 0],
        mechaPos: [side * (0.74 + wm * 0.03), 5.22 + (wm === 5 ? 0.12 : 0), -0.36],
        mechaRot: [0.18, side * -0.35, 0],
        window: [0.22, 0.82],
        hingeArc: [side * 0.16, 0.14, -0.14],
        limbBinding: 'torso',
      });
    }

    for (let st = 0; st < 6; st++) {
      add({
        name: `CabChromeBoardingStep_${sTag}_${st}`,
        group: 'six_wheels',
        isExteriorArmor: false,
        geoKind: st < 2 ? 'sunVisor' : 'chromeLouverBar',
        matKey: st < 2 ? 'mirrorChrome' : 'brushedTitanium',
        baseScale: st < 2 ? [0.42, 0.75, 0.82] : [0.75, 0.45, 0.75],
        truckPos: [side * 1.02, 0.36 + (st % 2) * 0.20, 0.58 - (st >> 1) * 0.16],
        truckRot: [0, side * Math.PI * 0.5, 0],
        mechaPos: [side * 0.62, 3.16 + (st % 3) * 0.10, -0.26],
        mechaRot: [0.25, side * 0.4, 0],
        window: [0.28, 0.74],
        hingeArc: [side * 0.14, 0.16, -0.16],
        limbBinding: 'torso',
      });
    }

    for (let wh = 0; wh < 12; wh++) {
      add({
        name: `WingDeployHingeActuator_${sTag}_${wh}`,
        group: 'six_wheels',
        isExteriorArmor: false,
        geoKind: wh < 4 ? 'planetaryGear' : wh % 2 === 0 ? 'hydraulicOuterBarrel' : 'hydraulicInnerRod',
        matKey: wh % 3 === 0 ? 'hydraulicBrass' : wh % 2 === 0 ? 'darkGunmetal' : 'mirrorChrome',
        baseScale: [0.72, 0.72, 0.78],
        truckPos: [side * 0.88, 1.18 + (wh % 3) * 0.22, 0.32 - Math.floor(wh / 3) * 0.24],
        truckRot: [0, 0, 0],
        mechaPos: [side * (0.48 + (wh % 3) * 0.12), 3.22 + Math.floor(wh / 3) * 0.18, -0.28],
        mechaRot: [0, 0, side * -0.45],
        window: [0.28, 0.74],
        hingeArc: [side * 0.18, 0.16, -0.14],
        spinRole: wh < 4 ? 'gear' : undefined,
        limbBinding: 'torso',
      });
    }

    // 5E. Twin Mirror-Chrome Diesel Fuel Tanks & Catwalk (`six_wheels` 24 parts) + Rear Taillights (`chassis_legs_wings` 6 parts)
    for (let ft = 0; ft < 6; ft++) {
      add({
        name: `MirrorChromeDieselTank_${sTag}_${ft}`,
        group: 'six_wheels',
        isExteriorArmor: true,
        geoKind: ft < 4 ? 'airCleanerCanister' : 'smokestackMuzzleTip',
        matKey: 'mirrorChrome',
        baseScale: ft < 4 ? [1.65, 0.78, 1.65] : [2.8, 0.85, 2.8],
        truckPos: [side * 0.94, 0.56, 0.36 - ft * 0.24],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [side * 0.36, 4.92 - ft * 0.18, -0.58],
        mechaRot: [0.12, 0, side * -0.06],
        window: [0.20, 0.80],
        hingeArc: [side * 0.12, 0.18, -0.18],
        limbBinding: 'torso',
      });
    }

    for (let sc = 0; sc < 6; sc++) {
      add({
        name: `FuelTankChromeStrapClamp_${sTag}_${sc}`,
        group: 'six_wheels',
        isExteriorArmor: false,
        geoKind: 'matrixTurbineRing',
        matKey: sc % 2 === 0 ? 'darkGunmetal' : 'hydraulicBrass',
        baseScale: [1.18, 1.18, 1.05],
        truckPos: [side * 0.94, 0.56, 0.34 - sc * 0.22],
        truckRot: [0, 0, 0],
        mechaPos: [side * 0.36, 4.90 - sc * 0.17, -0.58],
        mechaRot: [Math.PI * 0.5 + 0.12, 0, 0],
        window: [0.20, 0.80],
        hingeArc: [side * 0.12, 0.18, -0.18],
        limbBinding: 'torso',
      });
    }

    for (let jn = 0; jn < 6; jn++) {
      add({
        name: `JetpackThrusterNozzleRing_${sTag}_${jn}`,
        group: 'six_wheels',
        isExteriorArmor: false,
        geoKind: jn < 2 ? 'smokestackMuzzleTip' : jn < 4 ? 'ocularIrisRing' : 'matrixCoreCrystal',
        matKey: jn < 2 ? 'darkGunmetal' : jn % 2 === 0 ? 'opticCyan' : 'energonOrange',
        baseScale: jn < 2 ? [2.6, 1.05, 2.6] : jn < 4 ? [3.4, 3.4, 1.8] : [0.85, 0.85, 0.85],
        truckPos: [side * 0.94, 0.56, -0.82 - (jn % 2) * 0.10],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [side * 0.36, 3.92 - (jn % 2) * 0.08, -0.60],
        mechaRot: [jn < 2 ? Math.PI + 0.12 : Math.PI * 0.5, 0, 0],
        window: [0.20, 0.80],
        hingeArc: [side * 0.12, 0.18, -0.18],
        limbBinding: 'torso',
      });
    }

    for (let cw = 0; cw < 6; cw++) {
      add({
        name: `RearChassisCatwalkPlate_${sTag}_${cw}`,
        group: 'six_wheels',
        isExteriorArmor: false,
        geoKind: 'corrugatedRadiatorCore',
        matKey: cw % 2 === 0 ? 'silverClearcoat' : 'brushedTitanium',
        baseScale: [0.76, 0.68, 0.55],
        truckPos: [side * 0.28, 0.78, -0.65 - cw * 0.36],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [side * 0.24, 3.54 + cw * 0.14, -0.34],
        mechaRot: [0.10, 0, 0],
        window: [0.16, 0.76],
        hingeArc: [0, 0.14, -0.14],
        limbBinding: 'torso',
      });
    }

    for (let tl = 0; tl < 6; tl++) {
      add({
        name: `RearTaillightAndMudflap_${sTag}_${tl}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: tl < 2,
        geoKind: tl < 2 ? 'armorPlateWide' : 'opticVisorStrip',
        matKey: tl < 2 ? 'darkGunmetal' : tl < 5 ? 'caliperRed' : 'headlightWarm',
        baseScale: tl < 2 ? [0.56, 0.72, 0.38] : [0.68, 0.85, 0.85],
        truckPos: [
          side * (tl < 2 ? 1.02 - tl * 0.18 : 0.56 + (tl - 2) * 0.14),
          tl < 2 ? 0.34 : 0.52,
          -2.84,
        ],
        truckRot: [0, 0, 0],
        mechaPos: [side * 0.78, 0.54 + tl * 0.08, -0.28],
        mechaRot: [0, footYaw, 0],
        window: [0.06, 0.66],
        hingeArc: [side * 0.14, 0.10, 0.12],
        limbBinding: shinBind,
      });
    }

    // 5F. 10 Solid Dark Titanium Thigh & Shin Core Inner Hulls (`chassis_legs_wings`)
    //   + 60 Pelvic Swing-Arm & Ventilated Disc-Brake Pods (`six_wheels` -> 360 exact!)
    //   + 10 Shin Structural Rivets (`chassis_legs_wings` -> 580 exact!)
    for (let rv = 0; rv < 80; rv++) {
      if (rv < 10) {
        const isThigh = rv < 5;
        const idx = rv % 5;
        const hullY = isThigh ? 2.12 + idx * 0.22 : 0.72 + idx * 0.28;
        const hullX = isThigh ? 0.66 - idx * 0.025 : 0.78 - idx * 0.02;
        add({
          name: `LegAndShinInnerHull_${sTag}_${rv}`,
          group: 'chassis_legs_wings',
          isExteriorArmor: false,
          geoKind: 'solidInnerHull',
          matKey: rv % 2 === 0 ? 'darkGunmetal' : 'brushedTitanium',
          baseScale: isThigh ? [0.82, 0.94, 0.92] : [0.88, 1.02, 0.96],
          truckPos: [side * 0.48, 0.62 + (rv % 2) * 0.14, -0.62 - rv * 0.21],
          truckRot: [Math.PI * 0.5, 0, 0],
          mechaPos: [side * hullX, hullY, 0.02],
          mechaRot: [
            isThigh ? -HEROIC_A_STANCE.kneeFlexRad * 0.4 : HEROIC_A_STANCE.kneeFlexRad * 0.5,
            side * -HEROIC_A_STANCE.footTurnOutRad * 0.5,
            side * (isThigh ? -HEROIC_A_STANCE.hipAbductionRad : 0),
          ],
          window: [0.18, 0.42],
          hingeArc: [side * 0.12, 0.10, 0.10],
          limbBinding: isThigh ? legBind : shinBind,
        });
        continue;
      }
      if (rv < 70) {
        const idx = rv - 10; // 0..59
        const isHipDisc = idx < 16;
        add({
          name: `HipSwingArmDiscBrakePod_${sTag}_${idx}`,
          group: 'six_wheels',
          isExteriorArmor: idx % 3 === 0,
          geoKind:
            idx < 6
              ? 'ventilatedBrakeRotor'
              : idx < 12
                ? 'brakeCaliper'
                : idx < 16
                  ? 'armorPlateFender'
                  : 'armorRivetBolt',
          matKey:
            idx < 6
              ? 'brushedTitanium'
              : idx < 12
                ? 'caliperRed'
                : idx < 16
                  ? 'royalBlueFlameCoat'
                  : idx % 3 === 0
                    ? 'hydraulicBrass'
                    : 'mirrorChrome',
          baseScale: isHipDisc ? [0.68, 0.68, 0.68] : [0.62, 0.62, 0.62],
          truckPos: [
            side * (0.76 + (idx % 3) * 0.08),
            0.48 + (idx % 4) * 0.08,
            1.88 - Math.floor(idx / 4) * 0.09,
          ],
          truckRot: [0, side * Math.PI * 0.5, 0],
          mechaPos: [
            side * (0.56 + (idx % 4) * 0.06),
            2.96 + Math.floor(idx / 10) * 0.08,
            -0.28 + (idx % 5) * 0.08,
          ],
          mechaRot: [0.14, side * 0.42, 0],
          window: [0.32, 0.72],
          hingeArc: [side * 0.16, 0.14, 0],
          limbBinding: 'torso',
        });
        continue;
      }
      const legU = (rv - 70) / 9;
      const rivetY = 0.64 + legU * 1.32;
      const rivetX = 0.76 - legU * 0.12;
      add({
        name: `LegAndWingStructuralRivet_${sTag}_${rv}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: rv % 2 === 0,
        geoKind: 'armorRivetBolt',
        matKey: rv % 4 === 0 ? 'hydraulicBrass' : 'mirrorChrome',
        baseScale: [0.62, 0.62, 0.62],
        truckPos: [side * 0.62, 0.54 + (rv % 2) * 0.08, -1.55 - legU * 1.05],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [side * rivetX, rivetY, rv % 2 === 0 ? 0.25 : -0.22],
        mechaRot: [Math.PI * 0.5, side * -0.16, 0],
        window: [0.06, 0.66],
        hingeArc: [side * 0.14, 0.12, 0.12],
        limbBinding: shinBind,
      });
    }
  }

  // ============================================================================
  // GROUP 6: 80-PART MOVIE HEAD SCULPT + 100-PART ENERGON SWORD + 100-PART ION BLASTER (280 parts)
  // ============================================================================
  // 6A. Movie-Accurate Bayverse Optimus Prime Head Sculpt (10 Center + 35 * 2 Symmetrical = 80 parts!)
  add({
    name: 'HelmetMainSapphireCrown',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'helmetDome',
    matKey: 'royalBlueClearcoat',
    baseScale: [0.92, 0.96, 0.86],
    truckPos: [0, 1.38, -0.14],
    truckRot: [0.42, 0, 0],
    mechaPos: [0, 5.76, 0.02],
    mechaRot: [0.04, -0.04, 0],
    window: [0.66, 0.97],
    hingeArc: [0, 0.08, 0.04],
    limbBinding: 'head',
  });

  add({
    name: 'HelmetRearOccipitalPlate',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'armorPlateTapered',
    matKey: 'royalBlueClearcoat',
    baseScale: [0.72, 0.76, 0.85],
    truckPos: [0, 1.38, -0.32],
    truckRot: [0.42, Math.PI, 0],
    mechaPos: [0, 5.68, -0.18],
    mechaRot: [-0.14, Math.PI - 0.04, 0],
    window: [0.66, 0.97],
    hingeArc: [0, 0.08, 0.04],
    limbBinding: 'head',
  });

  add({
    name: 'HelmetUpperForeheadPlate',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'pointedKneeSpire',
    matKey: 'royalBlueClearcoat',
    baseScale: [0.84, 0.66, 0.76],
    truckPos: [0, 1.50, 0.02],
    truckRot: [0.42, 0, 0],
    mechaPos: [0, 5.91, 0.22],
    mechaRot: [0.16, -0.04, 0],
    window: [0.66, 0.97],
    hingeArc: [0, 0.08, 0.04],
    limbBinding: 'head',
  });

  add({
    name: 'SilverCentralTallCrest',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'helmetCrest',
    matKey: 'silverClearcoat',
    baseScale: [1.15, 1.36, 1.12],
    truckPos: [0, 1.56, -0.12],
    truckRot: [0.42, 0, 0],
    mechaPos: [0, 6.03, 0.11],
    mechaRot: [0.06, -0.04, 0],
    window: [0.66, 0.97],
    hingeArc: [0, 0.08, 0.04],
    limbBinding: 'head',
  });

  add({
    name: 'ForeheadGlowingCyanSensor',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'opticVisorStrip',
    matKey: 'opticCyan',
    baseScale: [0.22, 1.45, 0.95],
    truckPos: [0, 1.52, 0.06],
    truckRot: [0.42, 0, 0],
    mechaPos: [0, 5.95, 0.29],
    mechaRot: [0.06, -0.04, 0],
    window: [0.68, 0.98],
    hingeArc: [0, 0.08, 0.04],
    limbBinding: 'head',
  });

  add({
    name: 'BattlemaskCenterShield',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'battlemaskPlate',
    matKey: 'silverClearcoat',
    baseScale: [0.96, 0.84, 0.90],
    truckPos: [0, 1.30, 0.05],
    truckRot: [0.42, 0, 0],
    mechaPos: [0, 5.51, 0.29],
    mechaRot: [-0.06, -0.04, 0],
    window: [0.66, 0.97],
    hingeArc: [0, 0.08, 0.04],
    limbBinding: 'head',
  });

  add({
    name: 'ChinGuardArmor',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'clawToeSegment',
    matKey: 'silverClearcoat',
    baseScale: [0.76, 0.62, 0.48],
    truckPos: [0, 1.22, 0.04],
    truckRot: [0.42, 0, 0],
    mechaPos: [0, 5.39, 0.28],
    mechaRot: [0.16, -0.04, 0],
    window: [0.66, 0.97],
    hingeArc: [0, 0.08, 0.04],
    limbBinding: 'head',
  });

  add({
    name: 'NeckCentralHydraulicColumn',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'hydraulicOuterBarrel',
    matKey: 'darkGunmetal',
    baseScale: [1.65, 0.72, 1.65],
    truckPos: [0, 1.24, -0.14],
    truckRot: [0.22, 0, 0],
    mechaPos: [0, 5.30, 0.04],
    mechaRot: [0, 0, 0],
    window: [0.64, 0.96],
    hingeArc: [0, 0.08, 0.04],
    limbBinding: 'head',
  });

  for (let nr = 0; nr < 2; nr++) {
    add({
      name: `NeckSpinalRing_${nr}`,
      group: 'commander_head_weapons',
      isExteriorArmor: false,
      geoKind: 'planetaryGear',
      matKey: nr === 0 ? 'hydraulicBrass' : 'brushedTitanium',
      baseScale: [0.85, 0.85, 0.85],
      truckPos: [0, 1.20 + nr * 0.08, -0.14],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: [0, 5.24 + nr * 0.09, 0.04],
      mechaRot: [Math.PI * 0.5, 0, 0],
      window: [0.64, 0.96],
      hingeArc: [0, 0.08, 0.04],
      spinRole: 'gear',
      limbBinding: 'head',
    });
  }

  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';

    // 2 Tall Swept-Back Cybertronian Ear Antennae Blades
    for (let ef = 0; ef < 2; ef++) {
      add({
        name: `SweptCybertronianEarFin_${sTag}_${ef}`,
        group: 'commander_head_weapons',
        isExteriorArmor: false,
        geoKind: 'cybertronianEarFin',
        matKey: ef === 0 ? 'royalBlueClearcoat' : 'silverClearcoat',
        baseScale: ef === 0 ? [1.26, 1.52, 1.12] : [0.82, 1.35, 1.15],
        truckPos: [side * 0.24, 1.48, -0.16],
        truckRot: [0.35, 0, 0],
        mechaPos: [side * (0.26 + ef * 0.018), 5.96 + ef * 0.05, 0.02 - ef * 0.03],
        mechaRot: [-0.22, side * -0.12, side * -0.08],
        window: [0.66, 0.97],
        hingeArc: [0, 0.08, 0.04],
        limbBinding: 'head',
      });
    }

    // 2 Temple Circular Ear Rotary Hubs
    for (let eh = 0; eh < 2; eh++) {
      add({
        name: `TempleCircularEarHub_${sTag}_${eh}`,
        group: 'commander_head_weapons',
        isExteriorArmor: false,
        geoKind: eh === 0 ? 'ocularIrisRing' : 'armorRivetBolt',
        matKey: eh === 0 ? 'silverClearcoat' : 'hydraulicBrass',
        baseScale: eh === 0 ? [1.55, 1.55, 1.55] : [1.4, 0.98, 1.4],
        truckPos: [side * 0.25, 1.40, -0.14],
        truckRot: [0, Math.PI * 0.5, 0],
        mechaPos: [side * (0.26 + eh * 0.02), 5.71, 0.06],
        mechaRot: [0, Math.PI * 0.5, Math.PI * 0.5],
        window: [0.66, 0.97],
        hingeArc: [0, 0.08, 0.04],
        limbBinding: 'head',
      });
    }

    // 2 Aggressive -15° Scowl Brow Plates cleanly ABOVE the glowing cyan optics!
    for (let br = 0; br < 2; br++) {
      add({
        name: `AggressiveScowlBrowPlate_${sTag}_${br}`,
        group: 'commander_head_weapons',
        isExteriorArmor: false,
        geoKind: 'chromeLouverBar',
        matKey: br === 0 ? 'silverClearcoat' : 'royalBlueClearcoat',
        baseScale: [1.15, 0.24, 1.15],
        truckPos: [side * 0.11, 1.44, 0.05],
        truckRot: [0, 0, Math.PI * 0.5],
        mechaPos: [side * (0.105 + br * 0.025), 5.79 + br * 0.025, 0.32],
        mechaRot: [-0.08, side * -0.18, Math.PI * 0.5 + side * -0.26],
        window: [0.66, 0.97],
        hingeArc: [0, 0.08, 0.04],
        limbBinding: 'head',
      });
    }

    // 3 Unoccluded Camera-Iris Cyan Optic Assembly (Socket + Silver Iris Ring + Bright Glowing Cyan Eye!)
    add({
      name: `OcularDarkSocket_${sTag}`,
      group: 'commander_head_weapons',
      isExteriorArmor: false,
      geoKind: 'armorRivetBolt',
      matKey: 'darkGunmetal',
      baseScale: [1.85, 0.72, 1.85],
      truckPos: [side * 0.105, 1.40, 0.04],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: [side * 0.105, 5.71, 0.26],
      mechaRot: [Math.PI * 0.5, side * -0.10, 0],
      window: [0.68, 0.98],
      hingeArc: [0, 0.08, 0.04],
      limbBinding: 'head',
    });

    add({
      name: `MetallicCameraIrisRing_${sTag}`,
      group: 'commander_head_weapons',
      isExteriorArmor: false,
      geoKind: 'ocularIrisRing',
      matKey: 'silverClearcoat',
      baseScale: [1.05, 1.05, 1.15],
      truckPos: [side * 0.105, 1.40, 0.05],
      truckRot: [0, 0, 0],
      mechaPos: [side * 0.105, 5.71, 0.29],
      mechaRot: [0, side * -0.10, 0],
      window: [0.68, 0.98],
      hingeArc: [0, 0.08, 0.04],
      limbBinding: 'head',
    });

    add({
      name: `GlowingCyanPupilLens_${sTag}`,
      group: 'commander_head_weapons',
      isExteriorArmor: false,
      geoKind: 'armorRivetBolt',
      matKey: 'opticCyan',
      baseScale: [1.45, 0.68, 1.45],
      truckPos: [side * 0.105, 1.40, 0.06],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: [side * 0.105, 5.71, 0.315],
      mechaRot: [Math.PI * 0.5, side * -0.10, 0],
      window: [0.68, 0.98],
      hingeArc: [0, 0.08, 0.04],
      limbBinding: 'head',
    });

    // 3 V-Split Battlemask Flank & Cheek Vents
    for (let mv = 0; mv < 3; mv++) {
      add({
        name: `BattlemaskCheekAndMouthVent_${sTag}_${mv}`,
        group: 'commander_head_weapons',
        isExteriorArmor: false,
        geoKind: mv === 0 ? 'eyebrowSpoiler' : 'chromeLouverBar',
        matKey: mv === 0 ? 'silverClearcoat' : 'darkGunmetal',
        baseScale: mv === 0 ? [0.30, 0.88, 0.65] : [0.52, 0.22, 0.55],
        truckPos: [side * 0.14, 1.30, 0.02],
        truckRot: [0.42, 0, 0],
        mechaPos: [side * (0.145 + mv * 0.025), 5.51 - mv * 0.022, 0.26 - mv * 0.02],
        mechaRot: [-0.04, side * -0.42, side * -0.20],
        window: [0.66, 0.97],
        hingeArc: [0, 0.08, 0.04],
        limbBinding: 'head',
      });
    }

    // 4 Layered Metallic Cheekbone Plates
    for (let cb = 0; cb < 4; cb++) {
      add({
        name: `CheekboneTitaniumPlate_${sTag}_${cb}`,
        group: 'commander_head_weapons',
        isExteriorArmor: false,
        geoKind: 'clawToeSegment',
        matKey: cb % 2 === 0 ? 'silverClearcoat' : 'copperActuator',
        baseScale: [0.34, 0.28, 0.32],
        truckPos: [side * 0.16, 1.34, -0.02],
        truckRot: [0.42, 0, 0],
        mechaPos: [side * (0.14 + cb * 0.028), 5.62 - (cb % 2) * 0.025, 0.25 - cb * 0.02],
        mechaRot: [0.06, side * -0.35, 0],
        window: [0.66, 0.97],
        hingeArc: [0, 0.08, 0.04],
        limbBinding: 'head',
      });
    }

    // 4 Curved Sapphire Helmet Side Crown Facets
    for (let hc = 0; hc < 4; hc++) {
      add({
        name: `HelmetSideCrownFacet_${sTag}_${hc}`,
        group: 'commander_head_weapons',
        isExteriorArmor: false,
        geoKind: 'armorPlateTapered',
        matKey: hc === 0 ? 'silverClearcoat' : 'royalBlueClearcoat',
        baseScale: [0.42, 0.48, 0.55],
        truckPos: [side * 0.21, 1.42, -0.08 - hc * 0.05],
        truckRot: [0, side * Math.PI * 0.5, 0],
        mechaPos: [side * 0.22, 5.75 + (hc % 2) * 0.08, 0.12 - hc * 0.06],
        mechaRot: [0.08, side * 1.28, side * 0.18],
        window: [0.66, 0.97],
        hingeArc: [0, 0.08, 0.04],
        limbBinding: 'head',
      });
    }

    // 5 Neck Collar Tendon Pistons & Guards
    for (let nc = 0; nc < 5; nc++) {
      add({
        name: `NeckCollarPistonAndCable_${sTag}_${nc}`,
        group: 'commander_head_weapons',
        isExteriorArmor: false,
        geoKind: nc < 3 ? 'hydraulicInnerRod' : 'clawToeSegment',
        matKey: nc === 0 ? 'mirrorChrome' : nc === 1 ? 'hydraulicBrass' : 'copperActuator',
        baseScale: nc < 3 ? [0.58, 0.54, 0.58] : [0.56, 0.48, 0.52],
        truckPos: [side * (0.10 + nc * 0.04), 1.24, -0.10],
        truckRot: [0.35, 0, 0],
        mechaPos: [side * (0.11 + nc * 0.045), 5.32 + (nc % 2) * 0.05, 0.10 - (nc % 3) * 0.06],
        mechaRot: [0.16, 0, side * 0.24],
        window: [0.65, 0.96],
        hingeArc: [0, 0.08, 0.04],
        limbBinding: nc < 3 ? 'head' : 'torso',
      });
    }

    // 10 Helmet Micro-Rivets
    for (let hr = 0; hr < 10; hr++) {
      add({
        name: `HelmetMicroRivet_${sTag}_${hr}`,
        group: 'commander_head_weapons',
        isExteriorArmor: false,
        geoKind: 'armorRivetBolt',
        matKey: 'mirrorChrome',
        baseScale: [0.38, 0.38, 0.38],
        truckPos: [side * 0.18, 1.36 + (hr % 3) * 0.05, -0.04 - Math.floor(hr / 3) * 0.05],
        truckRot: [0, 0, Math.PI * 0.5],
        mechaPos: [side * 0.23, 5.56 + Math.floor(hr / 2) * 0.06, 0.20 - (hr % 2) * 0.16],
        mechaRot: [0, 0, Math.PI * 0.5],
        window: [0.66, 0.97],
        hingeArc: [0, 0.08, 0.04],
        limbBinding: 'head',
      });
    }
  }

  // 6B + 6C. Heroic 4-Meter Twin-Edged Molten Energon Greatsword held obliquely at Right Side (199 parts)
  //        + 1 Compact Waist Gauntlet Plasma Emitter Anchor (200 parts total -> 280 Group 6 exact!)
  const swordPitch = Math.PI * 0.73; // ~131.4 deg from +Y => angled forward-downward within <3.85m radial bound
  const swordYaw = -0.06;
  const swordRoll = -0.28; // Rz(-0.28)*[0,1,0] => x = +0.276 OUTWARD (+X) clear of right leg!
  const swordBasisEuler = new THREE.Euler(swordPitch, swordYaw, swordRoll, 'XYZ');
  const swordUx = new THREE.Vector3(1, 0, 0).applyEuler(swordBasisEuler);
  const swordUy = new THREE.Vector3(0, 1, 0).applyEuler(swordBasisEuler);
  const swordUz = new THREE.Vector3(0, 0, 1).applyEuler(swordBasisEuler);
  const hiltX = 1.48;
  const hiltY = 3.44;
  const hiltZ = 0.44;
  // Spans ly = -0.52m (counterweight pommel) to ly = +3.48m (blazing molten tip) = exact 4.00m Greatsword!
  const swordPt = (lx: number, ly: number, lz = 0): [number, number, number] => [
    hiltX + swordUx.x * lx + swordUy.x * ly + swordUz.x * lz,
    hiltY + swordUx.y * lx + swordUy.y * ly + swordUz.y * lz,
    hiltZ + swordUx.z * lx + swordUy.z * ly + swordUz.z * lz,
  ];

  add({
    name: 'MoltenEnergonMainBlade',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'energonBlade',
    matKey: 'energonOrange',
    baseScale: [1.55, 2.35, 1.32],
    truckPos: [0.22, 0.62, -1.55],
    truckRot: [Math.PI * 0.5, 0, 0],
    mechaPos: swordPt(0, 1.58, 0),
    mechaRot: [swordPitch, swordYaw, swordRoll],
    window: [0.68, 0.96],
    hingeArc: [0.22, 0.12, 0.18],
    spinRole: 'sword_blade',
    limbBinding: 'forearm_r',
  });

  for (let pe = 0; pe < 2; pe++) {
    const edgeS = pe === 0 ? -1 : 1;
    add({
      name: `BladeBevelPlasmaEdge_${pe}`,
      group: 'commander_head_weapons',
      isExteriorArmor: false,
      geoKind: 'chromeLouverBar',
      matKey: 'energonOrange',
      baseScale: [0.48, 2.65, 0.52],
      truckPos: [0.22 + edgeS * 0.08, 0.62, -1.55],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: swordPt(edgeS * 0.115, 1.48, 0),
      mechaRot: [swordPitch, swordYaw, swordRoll],
      window: [0.68, 0.96],
      hingeArc: [0.22, 0.12, 0.18],
      limbBinding: 'forearm_r',
    });

    add({
      name: `TitaniumFullerSpine_${pe}`,
      group: 'commander_head_weapons',
      isExteriorArmor: false,
      geoKind: 'chromeLouverBar',
      matKey: pe === 0 ? 'darkGunmetal' : 'brushedTitanium',
      baseScale: [1.05, 2.25, 1.05],
      truckPos: [0.22, 0.64 + pe * 0.04, -1.42],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: swordPt(0, 0.85 + pe * 1.15, 0),
      mechaRot: [swordPitch, swordYaw, swordRoll],
      window: [0.68, 0.96],
      hingeArc: [0.22, 0.12, 0.18],
      limbBinding: 'forearm_r',
    });
  }

  for (let cg = 0; cg < 4; cg++) {
    const s = cg % 2 === 0 ? -1 : 1;
    add({
      name: `CybertronianCrossGuardWing_${cg}`,
      group: 'commander_head_weapons',
      isExteriorArmor: false,
      geoKind: 'pointedKneeSpire',
      matKey: cg < 2 ? 'silverClearcoat' : 'hydraulicBrass',
      baseScale: [0.58, 0.68, 0.62],
      truckPos: [0.22 + s * 0.10, 0.60, -0.88 - (cg >> 1) * 0.12],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: swordPt(s * 0.19, 0.16, (cg >> 1) * 0.04 - 0.02),
      mechaRot: [swordPitch, swordYaw, swordRoll + s * 0.85],
      window: [0.68, 0.96],
      hingeArc: [0.22, 0.12, 0.18],
      limbBinding: 'forearm_r',
    });

    add({
      name: `WristGauntletClamp_${cg}`,
      group: 'commander_head_weapons',
      isExteriorArmor: false,
      geoKind: 'brakeCaliper',
      matKey: cg % 2 === 0 ? 'darkGunmetal' : 'crimsonClearcoat',
      baseScale: [0.78, 0.78, 0.78],
      truckPos: [0.22, 0.58, -0.72 - cg * 0.08],
      truckRot: [0, 0, 0],
      mechaPos: swordPt(0, -0.42 + cg * 0.14, 0),
      mechaRot: [swordPitch, swordYaw, swordRoll],
      window: [0.68, 0.96],
      hingeArc: [0.22, 0.12, 0.18],
      limbBinding: 'forearm_r',
    });
  }

  for (let hg = 0; hg < 3; hg++) {
    add({
      name: `HiltPowerCoreGear_${hg}`,
      group: 'commander_head_weapons',
      isExteriorArmor: false,
      geoKind: hg === 0 ? 'matrixCoreCrystal' : 'planetaryGear',
      matKey: hg === 0 ? 'energonOrange' : 'hydraulicBrass',
      baseScale: hg === 0 ? [0.68, 0.68, 0.68] : [0.80, 0.80, 0.88],
      truckPos: [0.22, 0.60, -0.96 - hg * 0.08],
      truckRot: [0, Math.PI * 0.5, 0],
      mechaPos: swordPt(0, 0.10 - hg * 0.18, 0),
      mechaRot: [swordPitch, swordYaw, swordRoll],
      window: [0.68, 0.96],
      hingeArc: [0.22, 0.12, 0.18],
      spinRole: hg > 0 ? 'gear' : undefined,
      limbBinding: 'forearm_r',
    });
  }

  for (let cr = 0; cr < 14; cr++) {
    const along = 0.28 + (cr / 13) * 2.85;
    add({
      name: `BladeHeatConduitRib_${cr}`,
      group: 'commander_head_weapons',
      isExteriorArmor: false,
      geoKind: 'clawToeSegment',
      matKey: cr % 3 === 0 ? 'energonOrange' : 'copperActuator',
      baseScale: [0.48, 0.42, 0.44],
      truckPos: [0.22, 0.60, -1.05 - cr * 0.09],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: swordPt(0, along, 0),
      mechaRot: [swordPitch, swordYaw, swordRoll],
      window: [0.68, 0.96],
      hingeArc: [0.22, 0.12, 0.18],
      limbBinding: 'forearm_r',
    });
  }

  for (let st = 0; st < 70; st++) {
    const along = -0.35 + (st / 69) * 3.65;
    const flank = st % 2 === 0 ? -0.048 : 0.048;
    add({
      name: `SwordSpineMicroStud_${st}`,
      group: 'commander_head_weapons',
      isExteriorArmor: false,
      geoKind: 'armorRivetBolt',
      matKey: st % 4 === 0 ? 'energonOrange' : st % 2 === 0 ? 'hydraulicBrass' : 'silverClearcoat',
      baseScale: [0.48, 0.48, 0.48],
      truckPos: [0.22 + flank, 0.60, -0.85 - (st / 69) * 1.65],
      truckRot: [0, 0, Math.PI * 0.5],
      mechaPos: swordPt(flank, along, 0),
      mechaRot: [swordPitch, swordYaw, swordRoll],
      window: [0.68, 0.96],
      hingeArc: [0.22, 0.12, 0.18],
      limbBinding: 'forearm_r',
    });
  }

  // 6C. Extended 4m Twin-Edged Molten Blade Segments & Serrated Heat Fins (99 parts)
  //   + 1 Compact Guarded-Waist Gauntlet Emitter Anchor (`WaistPlasmaEmitterCore`, 100 parts total!)
  add({
    name: 'WaistPlasmaEmitterCore',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'matrixTurbineRing',
    matKey: 'opticCyan',
    baseScale: [0.36, 0.36, 0.65],
    truckPos: [0, 0.84, 2.86],
    truckRot: [0, 0, 0],
    mechaPos: [-0.82, 3.48, 0.62],
    mechaRot: [0, 0, 0],
    window: [0.34, 0.90],
    hingeArc: [-0.18, 0.14, 0.14],
    spinRole: 'cannon_barrel',
    limbBinding: 'forearm_l',
  });

  // Distal 4m Molten Greatsword Tip & Upper/Lower Twin-Blade Extension Core (9 parts)
  for (let mb = 0; mb < 9; mb++) {
    const along = 0.65 + (mb / 8) * 2.75; // Extends cleanly to ly = +3.40m (+0.52m pommel = 4.0m total!)
    const taper = 1.0 - (mb / 8) * 0.42;
    add({
      name: `ExtendedMoltenBladeTier_${mb}`,
      group: 'commander_head_weapons',
      isExteriorArmor: false,
      geoKind: mb === 8 ? 'pointedKneeSpire' : 'energonBlade',
      matKey: mb % 3 === 1 ? 'silverClearcoat' : 'energonOrange',
      baseScale: mb === 8 ? [0.62, 1.28, 0.56] : [1.28 * taper, 0.92, 0.96 * taper],
      truckPos: [-0.18, 0.66 + (mb % 2) * 0.08, -1.20 - mb * 0.14],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: swordPt(0, along, 0),
      mechaRot: [swordPitch, swordYaw, swordRoll],
      window: [0.68, 0.96],
      hingeArc: [0.22, 0.12, 0.18],
      limbBinding: 'forearm_r',
    });
  }

  // 40 Twin-Edged Molten Serrated Heat-Teeth lining both edges of the 4m Greatsword
  for (let sr = 0; sr < 40; sr++) {
    const sideEdge = sr % 2 === 0 ? -1 : 1;
    const tier = (sr >> 1) / 19;
    const along = 0.25 + tier * 2.95;
    const widthX = sideEdge * (0.145 * (1.0 - tier * 0.42));
    add({
      name: `GreatswordTwinSerrationFin_${sr}`,
      group: 'commander_head_weapons',
      isExteriorArmor: false,
      geoKind: sr % 4 < 2 ? 'armorWingFin' : 'chromeLouverBar',
      matKey: sr % 4 < 2 ? 'energonOrange' : 'brushedTitanium',
      baseScale: sr % 4 < 2 ? [0.32, 0.42, 0.36] : [0.36, 0.55, 0.36],
      truckPos: [-0.22 + sideEdge * 0.08, 0.64, -1.10 - tier * 1.35],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: swordPt(widthX, along, 0),
      mechaRot: [swordPitch, swordYaw, swordRoll],
      window: [0.68, 0.96],
      hingeArc: [0.22, 0.12, 0.18],
      limbBinding: 'forearm_r',
    });
  }

  // 50 Cybertronian Glyph Fuller Ribs & Pommel Counterweight Rings along the 4m Greatsword
  for (let cb = 0; cb < 50; cb++) {
    const isPommel = cb < 8;
    const along = isPommel ? -0.50 + (cb / 7) * 0.42 : 0.30 + ((cb - 8) / 41) * 2.95;
    const zFlank = (cb % 2 === 0 ? -1 : 1) * 0.036;
    add({
      name: `GreatswordFullerGlyphStud_${cb}`,
      group: 'commander_head_weapons',
      isExteriorArmor: false,
      geoKind: isPommel ? 'ocularIrisRing' : 'armorRivetBolt',
      matKey: cb % 3 === 0 ? 'energonOrange' : cb % 2 === 0 ? 'hydraulicBrass' : 'darkGunmetal',
      baseScale: isPommel ? [0.95, 0.95, 0.95] : [0.46, 0.46, 0.46],
      truckPos: [-0.14 + zFlank * 2, 0.72, -1.25 - (cb / 49) * 1.15],
      truckRot: [0, 0, Math.PI * 0.5],
      mechaPos: swordPt(0, along, isPommel ? 0 : zFlank),
      mechaRot: [swordPitch, swordYaw, swordRoll],
      window: [0.68, 0.96],
      hingeArc: [0.22, 0.12, 0.18],
      limbBinding: 'forearm_r',
    });
  }

  if (list.length !== FORGE_TARGET_PART_COUNT) {
    throw new Error(
      `Part conservation count mismatch: expected ${FORGE_TARGET_PART_COUNT}, got ${list.length}`
    );
  }

  // The sword is a full-size rigid stowed assembly, not a scaled-down replacement.
  for (const part of list) bindOptimusSwordStow(part);
  return list;
}

export const buildForge2480Blueprints = buildForge514Blueprints;

const CHARACTER_BLUEPRINT_CACHE = new Map<CybertronCharacterId, FullForgePartBlueprint[]>();

function optimusFinish({geoKind,matKey}: FullForgePartBlueprint): ForgeMaterialKey {
  if (geoKind==='hydraulicOuterBarrel') return 'opRam';
  if (geoKind==='hydraulicInnerRod') return 'opSteel';
  switch (matKey) {
    case 'tireRubber': return 'opRubber';
    case 'crimsonFlameCoat': return 'opRedFlame';
    case 'royalBlueFlameCoat': return 'opBlueFlame';
    case 'crimsonClearcoat': return 'opRed';
    case 'royalBlueClearcoat': return 'opBlue';
    case 'brushedTitanium': case 'mirrorChrome': case 'silverClearcoat': return 'opSteel';
    default: return matKey;
  }
}

export function getCharacterBlueprints(
  characterId: CybertronCharacterId
): FullForgePartBlueprint[] {
  const cached = CHARACTER_BLUEPRINT_CACHE.get(characterId);
  if (cached) {
    return cached;
  }

  let built: FullForgePartBlueprint[];
  switch (characterId) {
    case 'optimus':
      built = buildForge514Blueprints();
      break;
    case 'bumblebee':
      built = buildBumblebee2480Blueprints();
      break;
    case 'spider':
      built = buildSpider2480Blueprints();
      break;
    case 'grimlock':
      built = buildGrimlock2480Blueprints();
      break;
    case 'skydragon':
      built = buildSkyDragon2480Blueprints();
      break;
    default:
      built = buildExpansionCharacter2480Blueprints(characterId);
      break;
  }
  CHARACTER_BLUEPRINT_CACHE.set(characterId, built);
  return built;
}

export interface ForgeRigDynamicOverlay {
  wheelSpinRad: number;
  steerAngleRad: number;
  elapsedSec: number;
  walkPhaseRad: number;
  walkAmplitude: number;
  swordSlashPhase: number; // [0..1]
  cannonRecoil: number; // [0..1]
  meleeComboU?: number; // [0..1] AAA 3-hit full-body coiled cleave combo
  cannonBlastU?: number; // [0..1] AAA charged Heavy Ion Rail-Cannon brace & recoil
  cannonPitchDeg?: number; // [-25..+45] interactive Heavy Ion Cannon elevation
  cannonYawDeg?: number; // [-45..+45] interactive Heavy Ion Cannon azimuth
  groundSlamCrouch?: number; // [0..1]
  groundSlamStrike?: number; // [-0.55..1]
  groundSlamTorsoPitch?: number; // [0..0.95] deep 53-deg forward superhero landing lean
  groundSlamTorsoYaw?: number; // [-0.45..0.45] asymmetric right-fist forward twist
  groundSlamLeftSweep?: number; // [0..1] left stabilizer arm swept back-outward
  groundSlamKneeSplit?: number; // [0..1] wide asymmetric kneeling lunge split
  jetpackBoost?: number; // [0..1]
  matrixOverload?: number; // [0..1]
  solverKernel?: SolverKernelId; // 'se3_rigid' | 'curl_noise'
  dpDtAbs?: number; // |dp/dt| instantaneous transformation rate
  dt?: number; // frame timestep (seconds)
  jetSkatePitchRad?: number; // 18-deg forward thruster skate lean when mechaJetSkateCruise is enabled
  coatWingFlare?: number; // [0..1] Owl trenchcoat / Bat Gothic cloak / Crane sleeve combat wing-burst flare
  optimusSakuga?: OptimusSakugaPose | null; // Standalone Anime AG / Masami Obari Sakuga pose for Optimus Prime
  skillRightArmPitch?: number; // C² multi-jointed skill right arm pitch (rad)
  skillRightArmYaw?: number; // C² multi-jointed skill right arm yaw (rad)
  skillLeftArmPitch?: number; // C² multi-jointed skill left arm pitch (rad)
  skillLeftArmYaw?: number; // C² multi-jointed skill left arm yaw (rad)
  skillHeadCounterYaw?: number; // C² gaze counter-yaw (rad)
  skillSpearStrike01?: number; // [0..1] Spider 8-spear articulated strike
  skillTailWhip?: number; // [-0.6..+1.2] Scorpion 9-segment kinematic tail whip
  skillCrusherSnap01?: number; // [0..1] Scorpion rotating hydraulic crusher clamp
  signatureArticulation?: SignatureArticulation | null;
  bionicBeastPulse01?: number; // [0..1] Bionic beast gait hydraulic/electromagnetic surge pulse
}

export interface ForgeRaycastHitInfo {
  globalPartId: number;
  partName: string;
  subAsmCode: string;
  subAsmZhLabel: string;
  alloy: string;
  stressMpa: number;
}

export interface ForgeLiveMultibodyTelemetry {
  bboxMin: THREE.Vector3;
  bboxMax: THREE.Vector3;
  comX: number;
  comY: number;
  comZ: number;
  kineticEnergyKJ: number;
  angularMomentumKNms: number;
  peakStressMpa: number;
}

interface InstancedBatch {
  key: string;
  group: SignatureGroupId;
  isExteriorArmor: boolean;
  matKey: ForgeMaterialKey;
  mesh: THREE.InstancedMesh;
  parts: FullForgePartBlueprint[];
  stressAttr: THREE.InstancedBufferAttribute;
  subAsmIds: Uint8Array;
  prevPartPos: Float32Array;
}

export interface CybertronForgeRig {
  root: THREE.Group;
  totalPartCount: number;
  drawCallCount: number;
  setCharacter: (characterId: CybertronCharacterId) => void;
  getCharacter: () => CybertronCharacterId;
  setXRayGroup: (group: SignatureGroupId | null) => void;
  getXRayGroup: () => SignatureGroupId | null;
  setAnomalyBehaviorMode: (mode: AnomalyBehaviorMode, intensity?: number) => void;
  getAnomalyBehaviorMode: () => AnomalyBehaviorMode;
  setMaterialOptics: (clearcoatScale: number, clipPlane: THREE.Plane | null) => void;
  raycastPart: (raycaster: THREE.Raycaster) => ForgeRaycastHitInfo | null;
  setHoveredPart: (globalPartId: number | null) => void;
  /** Source blueprint ID, not the instance position inside a rendering batch. */
  readConservedPartFloor: () => number;
  readInspectionPart: (globalPartId: number, matrix: THREE.Matrix4) => {
    name: string; geometry: THREE.BufferGeometry; material: THREE.Material | THREE.Material[];
  } | null;
  triggerPartClickImpulse: (globalPartId: number) => void;
  getLiveTelemetry: () => ForgeLiveMultibodyTelemetry;
  getCannonPhysicsSnapshot: () => CannonArticulatedFrameState;
  getStegoBucklerSpan: ()=>[number,number,number][];
  getStegoLatticeAnchors: ()=>[number,number,number][];
  getStegoForgeAnchor: (which:'rail'|'mirror')=>[number,number,number]|null;
  getStegoTachiGrip: ()=>[number,number,number][];
  getStegoTachiPath: ()=>[number,number,number][];
  getStegoDrawVertices: (robot:boolean)=>[number,number,number][];
  getStegoHullProjection:(dirs:readonly [number,number,number][])=>[number,number,number][];
  getStegoFootOrigins: (group:'fore'|'hind') => [number,number,number][];
  getStegoTailSpans: () => StegoTailSpan[];
  getCrabRoleBounds:()=>[number,number,number][];
  getCrabRolePads:()=>number[];
  getCrabMorphFloor:()=>number;
  getCrabSiegePincers: () => CrabSiegePincer[];
  getCrabBeastTipVertices:()=>[number,number,number][];
  getCrabForgeAnchors: ()=>{key:string;point:[number,number,number]}[];
  getFalconForgeAnchors: ()=>{key:string;point:[number,number,number]}[];
  getFalconDockHeights: ()=>readonly [number,number,number];
  getRhinoGroundPads: ()=>readonly [number,number,number,number];
  getRhinoForgeAnchors: ()=>{key:string;point:[number,number,number]}[];
  getSharkForgeAnchors: ()=>{key:string;point:[number,number,number]}[];
  getSpiderSilkGeometry:()=>SilkGeometry;
  getSpiderSilkProjection:(d:readonly SilkPoint[])=>SilkPoint[];
  getGrimlockGeometry:()=>GrimGeometry;
  snapshotGrimlockInspection:()=>GrimlockInspectionSnapshot|null;
  snapshotSkyDragonInspection:()=>GrimlockInspectionSnapshot|null;
  getZhuqueGeometry:()=>ZhuGeometry;
  snapshotCrabInspection:()=>GrimlockInspectionSnapshot|null;
  snapshotJellyInspection:()=>GrimlockInspectionSnapshot|null;
  snapshotStegoInspection:()=>GrimlockInspectionSnapshot|null;
  snapshotOctopusInspection:()=>GrimlockInspectionSnapshot|null;
  snapshotZhuqueInspection:()=>GrimlockInspectionSnapshot|null;
  getPteranodonGeometry:()=>PteraGeometry;
  snapshotPteranodonInspection:()=>GrimlockInspectionSnapshot|null;
  getAllosaurusGeometry:()=>AlloGeometry;
  snapshotAllosaurusInspection:()=>GrimlockInspectionSnapshot|null;
  getDilophosaurusGeometry:()=>DiloGeometry;
  getParasaurolophusGeometry:()=>ParaGeometry;
  getAnkylosaurusGeometry:()=>AnkyloGeometry;
  getSpinosaurusGeometry:()=>SpinoGeometry;
  getVelociraptorGeometry:()=>RaptorGeometry;
  getBrachioGeometry:()=>BrachioGeometry;
  snapshotDilophosaurusInspection:()=>GrimlockInspectionSnapshot|null;
  snapshotParasaurolophusInspection:()=>GrimlockInspectionSnapshot|null;
  snapshotAnkylosaurusInspection:()=>GrimlockInspectionSnapshot|null;
  snapshotSpinosaurusInspection:()=>GrimlockInspectionSnapshot|null;
  snapshotVelociraptorInspection:()=>GrimlockInspectionSnapshot|null;
  snapshotBrachiosaurusInspection:()=>GrimlockInspectionSnapshot|null;
  getSkyDragonGeometry:()=>SkyProbeGeometry;
  getGrimlockProjection:(d:readonly GrimPoint[])=>GrimPoint[];
  getDevastatorGeometry:()=>DevGeometry;
  getDevastatorProjection:(d:readonly DevPoint[])=>DevPoint[];
  getSuperionFlightGeometry:()=>SuperionFlightGeometry;
  getSuperionProjection:(d:readonly SuperionPoint[])=>SuperionPoint[];
  getBeeGeometry:()=>{floor:number;pads:number[];vertices:BeePoint[];muzzle:{origin:BeePoint;axis:BeePoint}|null;body:BeeHull[]};
  getBeeProjection:(d:readonly BeePoint[])=>BeePoint[];
  getOptimusRoadGeometry:()=>{floor:number;pads:number[];vertices:OpPoint[];emitter:{origin:OpPoint;axis:OpPoint}|null};
  getOptimusRoadProjection:(d:readonly OpPoint[])=>OpPoint[];
  getRooGround:()=>{floor:number;pads:number[]};
  getRooSurface:()=>RooV[];
  getRooHull:()=>{min:RooV;max:RooV}[];
  getRooProjection:(d:readonly RooV[])=>RooV[];
  getTigerGround:()=>{floor:number;pads:number[]};
  getTigerClaws:()=>TigerPoint[];
  getTigerHull:()=>{min:TigerPoint;max:TigerPoint}[];
  getTigerProjection:(d:readonly TigerPoint[])=>TigerPoint[];
  getPandaGround:()=>{floor:number;pads:number[]};
  getPandaShapes:()=>{tip:PandaPoint[];seat:PandaPoint[];left:PandaPoint[];right:PandaPoint[]};
  getPandaPlayerHull:()=>{min:PandaPoint;max:PandaPoint}[];
  getPandaProjection:(directions:readonly PandaPoint[])=>PandaPoint[];
  getChimpHull:()=>{min:ChimpPoint;max:ChimpPoint}[];
  getChimpGround:()=>{floor:number;pads:number[]};
  getChimpPads:()=>{left:ChimpPoint[];right:ChimpPoint[];chest:ChimpPoint[]};
  getChimpProjection:(directions:readonly ChimpPoint[])=>ChimpPoint[];
  getCrocGround:()=>{floor:number;pads:number[]};
  getCrocFaces:()=>{upper:CrocPoint[];lower:CrocPoint[];mace:CrocPoint[];shoulder:CrocPoint[]};
  getCrocProjection:(d:readonly CrocPoint[])=>CrocPoint[];
  getDragonAnchors:()=>{key:string;point:DragonPoint}[];
  getDragonGeometry:()=>{floor:number;vertices:DragonPoint[]};
  getDragonProjection:(d:readonly DragonPoint[])=>DragonPoint[];
  getTriGround:()=>{floor:number;pads:number[]};
  getTriVertices:()=>{horn:[number,number,number][];plate:[number,number,number][];drill:[number,number,number][]};
  getTriProjection:(d:readonly [number,number,number][])=>[number,number,number][];
  getJellyContactVertices:()=>{leftLeft:[number,number,number][];rightRight:[number,number,number][];ring:[number,number,number][]};
  getJellyHullProjection:(d:readonly [number,number,number][])=>[number,number,number][];
  getChameleonAnchors: ()=>{name:string;point:[number,number,number]}[];
  getChameleonFeet: ()=>{floor:number;feet:number[]};
  getChameleonHullProjection: (d:readonly [number,number,number][])=>[number,number,number][];
  getChameleonTipVertices: ()=>[number,number,number][];
  getElephantForgeAnchors: ()=>{key:string;point:[number,number,number]}[];
  getElephantBladeContact: ()=>[number,number,number][];
  getElephantPads: ()=>{pads:number[];floor:number};
  getElephantSupportPoints: (directions:readonly [number,number,number][])=>[number,number,number][];
  getBatForgeAnchors: ()=>{key:string;point:[number,number,number]}[];
  getBatFloor: ()=>number;
  getBatSupportPoints: (directions:readonly [number,number,number][])=>[number,number,number][];
  getScorpionForgeAnchors: ()=>{key:string;point:[number,number,number]}[];
  getScorpionSupportPoints: (directions:readonly [number,number,number][])=>[number,number,number][];
  getScorpionGroundPads: ()=>{pads:readonly number[];floor:number};
  getSharkFloorY: ()=>number;
  getSharkSupportPoints: (directions:readonly [number,number,number][])=>[number,number,number][];
  getOctopusBodyBounds:()=>[number,number,number][];
  getOctopusBedFloor:()=>number;
  getOctopusContactPaths: (includeSupport?: boolean) => OctopusContactPath[];
  getOctopusForgeCups: ()=>{side:-1|1;point:[number,number,number]}[];
  getOctopusFlowSources: (kind:'sonar'|'gyre')=>[number,number,number][];
  getOctopusPressureNozzle: ()=>{origin:[number,number,number];axis:[number,number,number]}|null;
  getSubAssemblySamples: () => readonly SubAssemblyCentroidSample[];
  getSwordBladeEndpoints: (outRootWorld: THREE.Vector3, outTipWorld: THREE.Vector3) => void;
  getIonCannonMuzzleWorld: (outMuzzleWorld: THREE.Vector3) => void;
  getJetpackNozzlesWorld: (outLeftWorld: THREE.Vector3, outRightWorld: THREE.Vector3) => void;
  getMatrixCoreWorld: (outCoreWorld: THREE.Vector3) => void;
  getTransformSmoothingTelemetry: () => PartTransformSmoothingTelemetry;
  update: (progress: number, dyn: ForgeRigDynamicOverlay) => void;
  auditConservation: () => {
    characterId: CybertronCharacterId;
    totalParts: number;
    visibleParts: number;
    drawCalls: number;
    minScaleComponent: number;
    xrayGroup: SignatureGroupId | null;
  };
  dispose: () => void;
}

/**
 * Instantiates all 2,480 movie-grade conserved parts batched into GPU InstancedMesh groups
 * while updating every single one of the 2,480 parts' individual 4x4 matrix & FEA stress each frame!
 */
export function createCybertronForge514Rig(
  isSoftwareGl: boolean,
  maxAnisotropy = 4,
  initialCharacter: CybertronCharacterId = 'optimus',
  look: 'standard' | 'awakening' = 'standard',
): CybertronForgeRig {
  const geoKit = createForgeGeometryKit();
  const matLib = createForgeMaterialLibrary(maxAnisotropy, isSoftwareGl);
  // SkyDragon-exclusive PBR CMF material overrides (65% matte cool dark titanium + 25% brushed antique bronze-gold + 10% restrained jade-cyan)
  // Cloned lazily so none of the other 86 characters are affected.
  let skyDragonBaseMats: Record<ForgeMaterialKey, THREE.MeshPhysicalMaterial> | null = null;
  const skyDragonClonedMats: { mat: THREE.MeshPhysicalMaterial; baseClearcoat: number }[] = [];
  const getSkyDragonBaseMats = (): Record<ForgeMaterialKey, THREE.MeshPhysicalMaterial> => {
    if (skyDragonBaseMats) return skyDragonBaseMats;
    const tuned: Record<ForgeMaterialKey, THREE.MeshPhysicalMaterial> = { ...matLib.base };
    const cloneKey = (
      key: ForgeMaterialKey,
      configure: (m: THREE.MeshPhysicalMaterial, hadMap: boolean) => void
    ) => {
      const src = matLib.base[key];
      const copy = src.clone();
      configure(copy, Boolean(src.map));
      copy.needsUpdate = true;
      tuned[key] = copy;
      skyDragonClonedMats.push({ mat: copy, baseClearcoat: copy.clearcoat });
    };
    cloneKey('darkGunmetal', (m) => {
      // Remove dark oil albedoMap (#252e3c) & dark roughnessMap multiplier; tune deep obsidian-graphite
      // cool titanium specifically calibrated for PMREM RoomEnvironment + studio 3-point lighting.
      m.map = null;
      m.roughnessMap = null;
      m.bumpScale = 0.008;
      m.color.set('#2c333d');
      m.metalness = 0.56;
      m.roughness = 0.34;
      m.emissive.set('#090d14');
      m.emissiveIntensity = 0.08;
      m.clearcoat = 0.18;
      m.clearcoatRoughness = 0.32;
      m.envMapIntensity = 1.28;
    });
    cloneKey('hydraulicBrass', (m) => {
      m.map = null;
      m.roughnessMap = null;
      m.bumpScale = 0.008;
      m.color.set('#ba8f4a');
      m.metalness = 0.60;
      m.roughness = 0.30;
      m.clearcoat = 0.16;
      m.clearcoatRoughness = 0.28;
      m.envMapIntensity = 1.35;
    });
    cloneKey('copperActuator', (m) => {
      m.map = null;
      m.roughnessMap = null;
      m.bumpScale = 0.008;
      m.color.set('#8f6538');
      m.metalness = 0.60;
      m.roughness = 0.34;
      m.clearcoat = 0.14;
      m.clearcoatRoughness = 0.32;
      m.envMapIntensity = 1.28;
    });
    cloneKey('brushedTitanium', (m) => {
      // Honed cool silver-titanium steel for curved scimitar blades, whiskers & machined edges
      m.map = null;
      m.roughnessMap = null;
      m.bumpScale = 0.006;
      m.color.set('#b0bccd');
      m.metalness = 0.62;
      m.roughness = 0.24;
      m.clearcoat = 0.20;
      m.clearcoatRoughness = 0.24;
      m.envMapIntensity = 1.38;
    });
    cloneKey('opticCyan', (m) => {
      // Crisp jade-aquamarine energy (vivid chest core & armor seam vents, zero white blowout)
      m.color.set('#28e6d4');
      m.emissive.set('#14dec9');
      m.emissiveIntensity = 1.05;
      m.metalness = 0.10;
      m.roughness = 0.15;
    });
    cloneKey('matrixCoreCyan', (m) => {
      m.color.set('#28e6d4');
      m.emissive.set('#14e6d2');
      m.emissiveIntensity = 1.18;
      m.metalness = 0.08;
      m.roughness = 0.14;
    });
    skyDragonBaseMats = tuned;
    return tuned;
  };
  const getActiveBaseMats = (charId: CybertronCharacterId) =>
    charId === 'skydragon' ? getSkyDragonBaseMats() : matLib.base;
  const xrayPresentation = createForgeXrayPresentation(matLib.base);

  const root = new THREE.Group();
  root.name = 'CybertronForge2480Root';

  const batches: InstancedBatch[] = [];
  const inspectionParts = new Map<number, { batch: InstancedBatch; index: number }>();
  let activeCharacterId: CybertronCharacterId = initialCharacter;
  let activePartCount = FORGE_TARGET_PART_COUNT;
  let activeXRayGroup: SignatureGroupId | null = null;
  let activeAnomalyBehaviorMode: AnomalyBehaviorMode = 'signature_default';
  let activeAnomalyBehaviorIntensity = 1.0;
  let anomalyPhaseMaterialDirty = false;
  let hoveredGlobalPartId = -1;
  // Visual-only trim follows the live conserved anchor pose. Keeping it out of the 2,480
  // parts prevents changes to raycast IDs, Cannon constraints and CAE mass accounting.
  type LiveFaceTrim = {
    endpoint: ForgeFaceDetailEndpoint;
    group: THREE.Group;
    inverseRestRotation: THREE.Quaternion;
  };
  let altFaceTrim: LiveFaceTrim | null = null;
  let robotFaceTrim: LiveFaceTrim | null = null;
  const makeFaceTrim = (endpoint: ForgeFaceDetailEndpoint | null, mode: string): LiveFaceTrim | null => {
    if (!endpoint) return null;
    const group = new THREE.Group();
    group.name = `FaceDetail_${mode}`;
    group.visible = false;
    const inverseRestRotation = new THREE.Quaternion().setFromEuler(new THREE.Euler(...endpoint.anchorRotation)).invert();
    for (const piece of endpoint.pieces) {
      const mesh = new THREE.Mesh(geoKit[piece.geoKind], matLib.base[piece.matKey]);
      mesh.name = piece.name;
      mesh.position.set(piece.position[0] - endpoint.origin[0], piece.position[1] - endpoint.origin[1], piece.position[2] - endpoint.origin[2]);
      mesh.rotation.set(...piece.rotation);
      mesh.scale.set(...piece.scale);
      mesh.receiveShadow = !isSoftwareGl;
      group.add(mesh);
    }
    root.add(group);
    return { endpoint, group, inverseRestRotation };
  };
  const clearFaceTrim = () => {
    if (altFaceTrim) root.remove(altFaceTrim.group);
    if (robotFaceTrim) root.remove(robotFaceTrim.group);
    altFaceTrim = null;
    robotFaceTrim = null;
  };


  // Static Zero-GC scratchpads
  const octopusSamples=Array.from({length:8},()=>Array.from({length:4},()=>new THREE.Vector3()));
  const octopusContactTouched=new Uint8Array(32);
  const octopusWorldScratch=new THREE.Vector3();
  const octopusHullScratch=new THREE.Box3(),octopusHull=new THREE.Box3();
  const octopusPadRows=Array.from({length:8},()=>({low:new THREE.Vector3(0,Infinity,0)}));
  const octopusPointScratch=new THREE.Vector3();
  const getOctopusBedFloor=()=>{
    root.updateWorldMatrix(true,false);
    return octopusPadRows.reduce((y,p)=>Number.isFinite(p.low.y)?Math.min(y,octopusPointScratch.copy(p.low).applyMatrix4(root.matrixWorld).y):y,Infinity);
  };
  const getOctopusBodyBounds=()=>{
    if(octopusHull.isEmpty())return [];
    root.updateWorldMatrix(true,false);
    const out:[number,number,number][]=[];
    for(const x of [octopusHull.min.x,octopusHull.max.x])for(const y of [octopusHull.min.y,octopusHull.max.y])for(const z of [octopusHull.min.z,octopusHull.max.z])
      out.push(octopusPointScratch.set(x,y,z).applyMatrix4(root.matrixWorld).toArray());
    return out;
  };
  const getOctopusContactPaths=(includeSupport=false):OctopusContactPath[]=>{
    root.updateWorldMatrix(true,false);
    return octopusSamples.slice(0,includeSupport?8:4).flatMap((points,arm)=>
      points.every((_,index)=>octopusContactTouched[arm*4+index]) ? [{
        side:arm%4<2?-1 as const:1 as const,arm:arm<4?((arm>=2?4:0)+arm%2):((arm>=6?4:0)+2+arm%2),
        supportY:arm>=4?octopusPointScratch.copy(octopusPadRows[(arm>=6?4:0)+2+arm%2].low).applyMatrix4(root.matrixWorld).y:undefined,
        points:points.map(p=>octopusWorldScratch.copy(p).applyMatrix4(root.matrixWorld).toArray()),
      }] : []);
  };
  const octopusForgeAnchors=Array.from({length:12},()=>new THREE.Vector3());
  const octopusForgeTouched=new Uint8Array(12);
  const octopusAimScratch=new THREE.Vector3(),octopusNozzleForward=new THREE.Vector3(0,0,1);
  const getOctopusForgeCups=()=>{
    root.updateWorldMatrix(true,false);
    return octopusForgeAnchors.slice(0,6).flatMap((p,i)=>octopusForgeTouched[i]
      ? [{side:i%2===0?-1 as const:1 as const,point:octopusWorldScratch.copy(p).applyMatrix4(root.matrixWorld).toArray()}]:[]);
  };
  const getOctopusFlowSources=(kind:'sonar'|'gyre')=>{
    root.updateWorldMatrix(true,false);
    const begin=kind==='sonar'?8:10;
    return octopusForgeAnchors.slice(begin,begin+2).flatMap((p,i)=>octopusForgeTouched[begin+i]
      ? [octopusWorldScratch.copy(p).applyMatrix4(root.matrixWorld).toArray()]:[]);
  };
  const getOctopusPressureNozzle=()=>{
    if(!octopusForgeTouched[6])return null;
    root.updateWorldMatrix(true,false);
    const origin=octopusWorldScratch.copy(octopusForgeAnchors[6]).applyMatrix4(root.matrixWorld).toArray();
    const axis=octopusAimScratch.copy(octopusForgeAnchors[7]).applyMatrix4(root.matrixWorld).sub(octopusWorldScratch).normalize().toArray();
    return {origin,axis};
  };
  const triPoints={horn:[] as THREE.Vector3[],plate:[] as THREE.Vector3[],drill:[] as THREE.Vector3[]};
  const silkMat=new THREE.Matrix4(),silkTmp=new THREE.Vector3(),silkO=new THREE.Vector3(),silkA=new THREE.Vector3();
  const silkBoxes=Array.from({length:5},()=>new THREE.Box3());
  const silkPads=Array(8).fill(Infinity) as number[],silkGroups:SilkGeometry['groups']=[[],[],[]];
  let silkFloor=Infinity,silkMuzzle=false,silkForm:'beast'|'robot'='beast';
  const getSpiderSilkGeometry=():SilkGeometry=>({floor:silkFloor,pads:silkPads.slice(0,silkForm==='beast'?8:2),groups:silkGroups,
    body:silkBoxes.filter(b=>!b.isEmpty()).map(b=>({min:b.min.toArray(),max:b.max.toArray()})),
    muzzle:silkMuzzle?{origin:silkO.toArray(),axis:silkA.toArray()}:null});
  const grimMat=new THREE.Matrix4(),grimTmp=new THREE.Vector3(),grimO=new THREE.Vector3(),grimA=new THREE.Vector3();
  const grimBoxes=Array.from({length:5},()=>new THREE.Box3());
  const grimPads:[number,number]=[Infinity,Infinity],grimGroups:GrimGeometry['groups']=[[],[],[]];let grimFloor=Infinity,grimMuzzle=false;
  const zhuP:[number,number,number]=[0,0,0],zhuR:[number,number,number]=[0,0,0];
  const zhuProbe=makeZhuProbe(),zhuM=new THREE.Matrix4(),zhuV=new THREE.Vector3();
  const pteraProbe=makePteraProbe(),pteraM=new THREE.Matrix4(),pteraV=new THREE.Vector3();
  const alloProbe=makeAlloProbe(),alloM=new THREE.Matrix4(),alloV=new THREE.Vector3();
  const diloProbe=makeDiloProbe(),diloM=new THREE.Matrix4(),diloV=new THREE.Vector3();
  const paraProbe=makeParaProbe(),paraM=new THREE.Matrix4(),paraV=new THREE.Vector3();
  const ankyloProbe=makeAnkyloProbe(),ankyloM=new THREE.Matrix4(),ankyloV=new THREE.Vector3();
  const spinoProbe=makeSpinoProbe(),spinoMat=new THREE.Matrix4(),spinoVec=new THREE.Vector3();
  const raptorProbe=raptorGeometry(),raptorMatrix=new THREE.Matrix4(),raptorVertex=new THREE.Vector3();
  const brachioProbe=newBrachioGeometry(),brachioM=new THREE.Matrix4(),brachioA=new THREE.Vector3(),brachioB=new THREE.Vector3();
  const skyProbe=createSkyProbeGeometry(),skyProbeMatrix=new THREE.Matrix4(),skyProbeA=new THREE.Vector3(),skyProbeB=new THREE.Vector3();
  const getGrimlockGeometry=():GrimGeometry=>({body:grimBoxes.filter(b=>!b.isEmpty()).map(b=>({min:b.min.toArray(),max:b.max.toArray()})),floor:grimFloor,pads:[...grimPads],groups:grimGroups,
    muzzle:grimMuzzle?{origin:grimO.toArray(),axis:grimA.toArray()}:null});
  const devMatrix=new THREE.Matrix4(),devTemp=new THREE.Vector3(),devPts:DevPoint[]=[],devPads:[number,number]=[Infinity,Infinity];
  const devBoxes=Array.from({length:4},()=>new THREE.Box3());let devFloor=Infinity;
  const getDevastatorGeometry=()=>({floor:devFloor,pads:devPads.slice() as [number,number],partPoints:devPts,
    body:devBoxes.filter(b=>!b.isEmpty()).map(b=>({min:b.min.toArray(),max:b.max.toArray()}))});
  const superionMatrix=new THREE.Matrix4(),superionVertices:SuperionPoint[]=[];
  const superionBody=Array.from({length:5},()=>new THREE.Box3());
  const superionMuzzle=new THREE.Vector3(),superionBack=new THREE.Vector3(),superionTmp=new THREE.Vector3();
  let superionFloor=Infinity,superionCeiling=-Infinity,superionFires=false;
  const getSuperionFlightGeometry=()=>({floor:superionFloor,ceiling:superionCeiling,vertices:superionVertices,
    body:superionBody.filter(b=>!b.isEmpty()).map(b=>({min:b.min.toArray(),max:b.max.toArray()})),
    muzzle:superionFires?{origin:superionMuzzle.toArray(),axis:superionTmp.copy(superionMuzzle).sub(superionBack).normalize().toArray()}:null});
  const beeMatrix=new THREE.Matrix4(),beeWorld=new THREE.Vector3(),beePads=[Infinity,Infinity,Infinity,Infinity],beeMesh:THREE.Vector3[]=[];
  const beeBoxes=Array.from({length:4},()=>new THREE.Box3());
  const beeCenter=new THREE.Vector3(),beeNose=new THREE.Vector3(),beeTip=new THREE.Vector3();
  let beeFloor=Infinity,beeHasMuzzle=false;
  const getBeeGeometry=()=>{
    root.updateWorldMatrix(true,false);
    const muzzle=beeHasMuzzle?{origin:root.localToWorld(beeNose.clone()).toArray(),axis:beeTip.copy(root.localToWorld(beeNose.clone())).sub(root.localToWorld(beeCenter.clone())).normalize().toArray()}:null;
    return {floor:beeFloor,pads:beePads.slice(),vertices:beeMesh.map(v=>beeWorld.copy(v).applyMatrix4(root.matrixWorld).toArray()),
      muzzle,body:beeBoxes.map(b=>b.clone().applyMatrix4(root.matrixWorld)).filter(b=>!b.isEmpty()).map(b=>({min:b.min.toArray(),max:b.max.toArray()}))};
  };
  const opMatrix=new THREE.Matrix4(),opPads=[Infinity,Infinity,Infinity,Infinity,Infinity,Infinity],opVertices:THREE.Vector3[]=[];
  const opRing=new THREE.Vector3(),opNose=new THREE.Vector3(),opAxis=new THREE.Vector3();
  let opFloor=Infinity,opRingReady=false;
  const getOptimusRoadGeometry=()=>{
    root.updateWorldMatrix(true,false);
    const world=(p:THREE.Vector3)=>p.clone().applyMatrix4(root.matrixWorld);
    const emitter=opRingReady?{origin:world(opNose).toArray(),axis:opAxis.copy(world(opNose)).sub(world(opRing)).normalize().toArray()}:null;
    return {floor:opFloor,pads:opPads.slice(),vertices:opVertices.map(v=>world(v).toArray()),emitter};
  };
  const rooGroups=Array.from({length:8},()=>new THREE.Box3()),rooBounds=new THREE.Box3(),rooMatrix=new THREE.Matrix4();
  const rooFeet=[Infinity,Infinity,Infinity,Infinity,Infinity],rooSurface:THREE.Vector3[]=[];
  let rooFloor=Infinity;
  const getRooGround=()=>({floor:rooFloor,pads:rooFeet.slice()});
  const getRooSurface=()=>{root.updateWorldMatrix(true,false);return rooSurface.map(q=>q.clone().applyMatrix4(root.matrixWorld).toArray() as RooV);};
  const getRooHull=()=>{root.updateWorldMatrix(true,false);return rooGroups.filter(b=>!b.isEmpty()).map(b=>{
    const x=rooBounds.copy(b).applyMatrix4(root.matrixWorld);return {min:x.min.toArray() as RooV,max:x.max.toArray() as RooV};
  });};
  const tigerGroups=Array.from({length:10},()=>new THREE.Box3()),tigerBox=new THREE.Box3(),tigerMatrix=new THREE.Matrix4();
  const tigerFoot=[Infinity,Infinity,Infinity,Infinity],tigerClaws:THREE.Vector3[]=[];
  let tigerFloor=Infinity;
  const getTigerGround=()=>({floor:tigerFloor,pads:tigerFoot.slice()});
  const getTigerClaws=()=>{root.updateWorldMatrix(true,false);return tigerClaws.map(q=>q.clone().applyMatrix4(root.matrixWorld).toArray() as TigerPoint);};
  const getTigerHull=()=>{root.updateWorldMatrix(true,false);return tigerGroups.filter(v=>!v.isEmpty()).map(v=>{
    const b=tigerBox.copy(v).applyMatrix4(root.matrixWorld);return {min:b.min.toArray() as TigerPoint,max:b.max.toArray() as TigerPoint};
  });};
  const pandaGroups=Array.from({length:19},()=>new THREE.Box3()),pandaBox=new THREE.Box3(),pandaWorld=new THREE.Matrix4();
  const pandaPoints={tip:[] as THREE.Vector3[],seat:[] as THREE.Vector3[],left:[] as THREE.Vector3[],right:[] as THREE.Vector3[]};
  const pandaY=[Infinity,Infinity,Infinity,Infinity];
  let pandaFloor=Infinity;
  const getPandaGround=()=>({floor:pandaFloor,pads:pandaY.slice()});
  const getPandaShapes=()=>{
    root.updateWorldMatrix(true,false);
    const f=(x:readonly THREE.Vector3[])=>x.map(q=>q.clone().applyMatrix4(root.matrixWorld).toArray() as PandaPoint);
    return {tip:f(pandaPoints.tip),seat:f(pandaPoints.seat),left:f(pandaPoints.left),right:f(pandaPoints.right)};
  };
  const getPandaPlayerHull=()=>{
    root.updateWorldMatrix(true,false);
    return pandaGroups.filter(v=>!v.isEmpty()).map(v=>{const x=pandaBox.copy(v).applyMatrix4(root.matrixWorld);return {min:x.min.toArray() as PandaPoint,max:x.max.toArray() as PandaPoint};});
  };
  const chimpPoints={left:[] as THREE.Vector3[],right:[] as THREE.Vector3[],chest:[] as THREE.Vector3[]};
  const chimpBody=Array.from({length:7},()=>new THREE.Box3()),chimpExtent=new THREE.Box3();
  const getChimpHull=()=>{root.updateWorldMatrix(true,false);return chimpBody.filter(b=>!b.isEmpty()).map(b=>{const w=chimpExtent.copy(b).applyMatrix4(root.matrixWorld);return {min:w.min.toArray(),max:w.max.toArray()};});};
  const chimpPads=[Infinity,Infinity,Infinity,Infinity],chimpMatrix=new THREE.Matrix4();
  let chimpFloor=Infinity;
  const getChimpGround=()=>({floor:chimpFloor,pads:chimpPads.slice()});
  const getChimpPads=()=>{
    root.updateWorldMatrix(true,false);
    const world=(vs:THREE.Vector3[])=>vs.map(p=>octopusWorldScratch.copy(p).applyMatrix4(root.matrixWorld).toArray());
    return {left:world(chimpPoints.left),right:world(chimpPoints.right),chest:world(chimpPoints.chest)};
  };
  const crocPoints={upper:[] as THREE.Vector3[],lower:[] as THREE.Vector3[],mace:[] as THREE.Vector3[],shoulder:[] as THREE.Vector3[]};
  const crocMatrix=new THREE.Matrix4(),crocPads=[Infinity,Infinity,Infinity,Infinity];
  let crocFloor=Infinity;
  const getCrocGround=()=>({floor:crocFloor,pads:crocPads.slice()});
  const getCrocFaces=()=>{
    root.updateWorldMatrix(true,false);
    const world=(v:THREE.Vector3[])=>v.map(p=>octopusWorldScratch.copy(p).applyMatrix4(root.matrixWorld).toArray());
    return {upper:world(crocPoints.upper),lower:world(crocPoints.lower),mace:world(crocPoints.mace),shoulder:world(crocPoints.shoulder)};
  };
  const dragonAnchors=new Map<string,THREE.Vector3>(),dragonVertices:DragonPoint[]=[];
  let dragonFloor=Infinity;
  const dragonMatrix=new THREE.Matrix4();
  const getDragonAnchors=()=>{root.updateWorldMatrix(true,false);return [...dragonAnchors].map(([key,v])=>({key,point:root.localToWorld(v.clone()).toArray() as DragonPoint}));};
  const getDragonGeometry=()=>({floor:dragonFloor,vertices:dragonVertices});
  const triPads=[Infinity,Infinity,Infinity,Infinity],triMatrix=new THREE.Matrix4();let triFloor=Infinity;
  const getTriGround=()=>({floor:triFloor,pads:triPads.slice()});
  const getTriVertices=()=>{
    root.updateWorldMatrix(true,false);
    const world=(v:THREE.Vector3[])=>v.map(p=>octopusWorldScratch.copy(p).applyMatrix4(root.matrixWorld).toArray());
    return {horn:world(triPoints.horn),plate:world(triPoints.plate),drill:world(triPoints.drill)};
  };
  const jellyDwellVertices=new WeakMap<THREE.BufferGeometry,number[]>();
  const jellyDwellDirections=Array.from({length:27},(_,i)=>[(i%3)-1,(Math.floor(i/3)%3)-1,Math.floor(i/9)-1]).filter(d=>d.some(v=>v!==0));
  const jellyDwellExtrema=(g:THREE.BufferGeometry)=>{
    let indexes=jellyDwellVertices.get(g);if(indexes)return indexes;
    const a=g.getAttribute('position');
    const ownership=new Set<number>();
    for(const [dx,dy,dz] of jellyDwellDirections){
      let index=-1,max=-Infinity;
      for(let i=0;i<a.count;i++){
        const v=a.getX(i)*dx+a.getY(i)*dy+a.getZ(i)*dz;
        if(v>max){max=v;index=i;}
      }
      if(index>=0)ownership.add(index);
    }
    indexes=[...ownership];jellyDwellVertices.set(g,indexes);return indexes;
  };
  const jellyPoints={leftLeft:[] as THREE.Vector3[],rightRight:[] as THREE.Vector3[],ring:[] as THREE.Vector3[]};
  const getJellyContactVertices=()=>{
    root.updateWorldMatrix(true,false);
    const world=(v:THREE.Vector3[])=>v.map(p=>octopusWorldScratch.copy(p).applyMatrix4(root.matrixWorld).toArray());
    return {leftLeft:world(jellyPoints.leftLeft),rightRight:world(jellyPoints.rightRight),ring:world(jellyPoints.ring)};
  };
  const chameleonProbes=new Map<string,THREE.Vector3>();
  const chameleonVertices:THREE.Vector3[]=[];
  const chameleonFeet=[Infinity,Infinity,Infinity,Infinity];let chameleonFloor=Infinity;
  const chameleonProbe=new THREE.Matrix4();
  const getChameleonAnchors=()=>{
    root.updateWorldMatrix(true,false);
    return [...chameleonProbes].map(([name,v])=>({name,point:octopusWorldScratch.copy(v).applyMatrix4(root.matrixWorld).toArray()}));
  };
  const getChameleonTipVertices=()=>{
    root.updateWorldMatrix(true,false);
    return chameleonVertices.map(v=>octopusWorldScratch.copy(v).applyMatrix4(root.matrixWorld).toArray());
  };
  const getChameleonFeet=()=>({feet:chameleonFeet.slice(),floor:chameleonFloor});
  const elephantAnchors=new Map<string,THREE.Vector3>();
  const elephantPads=[Infinity,Infinity,Infinity,Infinity];let elephantFloor=Infinity;
  const elephantProbe=new THREE.Matrix4();
  const elephantBladeContact:THREE.Vector3[]=[];
  const getElephantBladeContact=()=>{
    root.updateWorldMatrix(true,false);
    return elephantBladeContact.map(v=>octopusWorldScratch.copy(v).applyMatrix4(root.matrixWorld).toArray());
  };
  const getElephantForgeAnchors=()=>{
    root.updateWorldMatrix(true,false);
    return [...elephantAnchors].map(([key,v])=>({key,point:octopusWorldScratch.copy(v).applyMatrix4(root.matrixWorld).toArray()}));
  };
  const getElephantPads=()=>({pads:elephantPads.slice(),floor:elephantFloor});
  const batAnchors=new Map<string,THREE.Vector3>();
  let batFloor=Infinity;
  const batProbe=new THREE.Matrix4();
  const getBatForgeAnchors=()=>{
    root.updateWorldMatrix(true,false);
    return [...batAnchors].map(([key,v])=>({key,point:octopusWorldScratch.copy(v).applyMatrix4(root.matrixWorld).toArray()}));
  };
  const getBatFloor=()=>batFloor;
  const scorpionAnchors=new Map<string,THREE.Vector3>();
  const scorpionPads=new Array<number>(8).fill(Infinity);
  let scorpionFloor=Infinity;
  const scorpionProbe=new THREE.Matrix4();
  const getScorpionForgeAnchors=()=>{
    root.updateWorldMatrix(true,false);
    return [...scorpionAnchors].map(([key,v])=>({key,point:octopusWorldScratch.copy(v).applyMatrix4(root.matrixWorld).toArray()}));
  };
  const getScorpionGroundPads=()=>({pads:scorpionPads.slice(),floor:scorpionFloor});
  const sharkAnchors=new Map<string,THREE.Vector3>(),sharkTouched=new Set<string>();
  let sharkFloorY=Infinity;
  const sharkWorldProbe=new THREE.Matrix4();
  const getSharkForgeAnchors=()=>{
    root.updateWorldMatrix(true,false);
    return [...sharkTouched].map(key=>({key,point:octopusWorldScratch.copy(sharkAnchors.get(key)!).applyMatrix4(root.matrixWorld).toArray()}));
  };
  const getSharkFloorY=()=>sharkFloorY;
  const getPartProjectionSupport=(directions:readonly [number,number,number][])=>{
    if(!directions.length)return [];
    root.updateWorldMatrix(true,false);
    const m=root.matrixWorld.elements;
    // Convert covectors to root-local once; each instance then selects its exact local AABB support corner.
    const local=directions.map(([x,y,z])=>[x*m[0]+y*m[1]+z*m[2],x*m[4]+y*m[5]+z*m[6],x*m[8]+y*m[9]+z*m[10]]);
    const best=Array(local.length).fill(-Infinity) as number[],out=local.map(()=>new THREE.Vector3());
    for(const batch of batches){
      const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
      const box=geo.boundingBox!,a=batch.mesh.instanceMatrix.array;
      for(let i=0;i<batch.mesh.count;i++){
        const j=i*16;
        for(let k=0;k<local.length;k++){
          const [x,y,z]=local[k];
          const u=x*a[j]+y*a[j+1]+z*a[j+2],v=x*a[j+4]+y*a[j+5]+z*a[j+6],w=x*a[j+8]+y*a[j+9]+z*a[j+10];
          const px=u<0?box.min.x:box.max.x,py=v<0?box.min.y:box.max.y,pz=w<0?box.min.z:box.max.z;
          const dot=u*px+v*py+w*pz+x*a[j+12]+y*a[j+13]+z*a[j+14];
          if(dot>best[k]){
            best[k]=dot;
            out[k].set(a[j]*px+a[j+4]*py+a[j+8]*pz+a[j+12],
              a[j+1]*px+a[j+5]*py+a[j+9]*pz+a[j+13],a[j+2]*px+a[j+6]*py+a[j+10]*pz+a[j+14]);
          }
        }
      }
    }
    return out.map(p=>p.applyMatrix4(root.matrixWorld).toArray());
  };
  const getSharkSupportPoints=(d:readonly [number,number,number][])=>activeCharacterId==='b_shark'?getPartProjectionSupport(d):[];
  const getSpiderSilkProjection=(d:readonly SilkPoint[])=>activeCharacterId==='spider'?getPartProjectionSupport(d):[];
  const getGrimlockProjection=(d:readonly GrimPoint[])=>activeCharacterId==='grimlock'?getPartProjectionSupport(d):[];
  const getDevastatorProjection=(d:readonly DevPoint[])=>activeCharacterId==='devastator'?getPartProjectionSupport(d):[];
  const getSuperionProjection=(d:readonly SuperionPoint[])=>activeCharacterId==='superion'?getPartProjectionSupport(d):[];
  const getBeeProjection=(d:readonly BeePoint[])=>activeCharacterId==='bumblebee'?getPartProjectionSupport(d):[];
  const getOptimusRoadProjection=(d:readonly OpPoint[])=>activeCharacterId==='optimus'?getPartProjectionSupport(d):[];
  const getRooProjection=(d:readonly RooV[])=>activeCharacterId==='b_kangaroo'?getPartProjectionSupport(d):[];
  const getTigerProjection=(d:readonly TigerPoint[])=>activeCharacterId==='b_tiger'?getPartProjectionSupport(d):[];
  const getPandaProjection=(d:readonly PandaPoint[])=>activeCharacterId==='b_panda'?getPartProjectionSupport(d):[];
  const getChimpProjection=(d:readonly ChimpPoint[])=>activeCharacterId==='b_chimp'?getPartProjectionSupport(d):[];
  const getCrocProjection=(d:readonly CrocPoint[])=>activeCharacterId==='b_crocodile'?getPartProjectionSupport(d):[];
  const getDragonProjection=(d:readonly DragonPoint[])=>activeCharacterId==='i_dragonfly'?getPartProjectionSupport(d):[];
  const getTriProjection=(d:readonly [number,number,number][])=>activeCharacterId==='j_triceratops'?getPartProjectionSupport(d):[];
  const getJellyHullProjection=(d:readonly [number,number,number][])=>activeCharacterId==='m_jellyfish'?getPartProjectionSupport(d):[];
  const getChameleonHullProjection=(d:readonly [number,number,number][])=>activeCharacterId==='b_chameleon'?getPartProjectionSupport(d):[];
  const getElephantSupportPoints=(d:readonly [number,number,number][])=>activeCharacterId==='b_elephant'?getPartProjectionSupport(d):[];
  const getBatSupportPoints=(d:readonly [number,number,number][])=>activeCharacterId==='b_bat'?getPartProjectionSupport(d):[];
  const getScorpionSupportPoints=(d:readonly [number,number,number][])=>activeCharacterId==='b_scorpion'?getPartProjectionSupport(d):[];
  const rhinoAnchors=new Map<string,THREE.Vector3>(),rhinoTouched=new Set<string>();
  const rhinoPads:[number,number,number,number]=[Infinity,Infinity,Infinity,Infinity];
  const rhinoWorldProbe=new THREE.Matrix4();
  const getRhinoForgeAnchors=()=>{
    root.updateWorldMatrix(true,false);
    return [...rhinoTouched].map(key=>({key,point:octopusWorldScratch.copy(rhinoAnchors.get(key)!).applyMatrix4(root.matrixWorld).toArray()}));
  };
  const getRhinoGroundPads=()=>[...rhinoPads] as const;
  const falconAnchors=new Map<string,THREE.Vector3>(),falconTouched=new Set<string>();
  const falconDockHeights:[number,number,number]=[Infinity,Infinity,Infinity];
  const falconWorldProbe=new THREE.Matrix4();
  const getFalconForgeAnchors=()=>{
    root.updateWorldMatrix(true,false);
    return [...falconTouched].map(key=>({key,point:octopusWorldScratch.copy(falconAnchors.get(key)!).applyMatrix4(root.matrixWorld).toArray()}));
  };
  const getFalconDockHeights=()=>[...falconDockHeights] as const;
  const crabForgeAnchors=new Map<string,THREE.Vector3>();
  const crabForgeActive=new Set<string>();
  const getCrabForgeAnchors=()=>{
    root.updateWorldMatrix(true,false);
    return [...crabForgeActive].flatMap(key=>{
      const point=crabForgeAnchors.get(key);
      return point?[{key,point:octopusWorldScratch.copy(point).applyMatrix4(root.matrixWorld).toArray()}]:[];
    });
  };
  const crabCameraBounds=Array.from({length:9},()=>new THREE.Box3());
  const crabBoxScratch=new THREE.Box3(),crabProbe=new THREE.Vector3(),crabMorphLow=new THREE.Vector3(0,Infinity,0);
  const crabPadPoints=Array.from({length:6},()=>new THREE.Vector3(0,Infinity,0));
  let crabSlots=6;
  const getCrabRolePads=()=>{
    root.updateWorldMatrix(true,false);
    return crabPadPoints.slice(0,crabSlots).map(v=>Number.isFinite(v.y)?crabProbe.copy(v).applyMatrix4(root.matrixWorld).y:Infinity);
  };
  const getCrabMorphFloor=()=>{
    root.updateWorldMatrix(true,false);
    return Number.isFinite(crabMorphLow.y)?crabProbe.copy(crabMorphLow).applyMatrix4(root.matrixWorld).y:Infinity;
  };
  const getCrabRoleBounds=()=>{
    root.updateWorldMatrix(true,false);
    const out:[number,number,number][]=[];
    for(const b of crabCameraBounds)if(!b.isEmpty()) {
      for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])
        out.push(crabProbe.set(x,y,z).applyMatrix4(root.matrixWorld).toArray());
    }
    return out;
  };
  const crabJawSamples=Array.from({length:4},()=>new THREE.Vector3());
  const crabJawTouched=new Uint8Array(4);
  let crabBeastTipActive=false;
  const crabTipMatrix=new THREE.Matrix4();
  const getCrabBeastTipVertices=()=>{
    const out:[number,number,number][]=[];
    if(activeCharacterId!=='m_crab'||!crabBeastTipActive)return out;
    root.updateWorldMatrix(true,false);
    for(const {batch,index} of inspectionParts.values()){
      const spec=batch.parts[index],name=spec.name;
      if(!name.startsWith('CrabSiegePincerJaw_R_')||Number(name.split('_').at(-1))<108)continue;
      const geom=batch.mesh.geometry,a=geom.getAttribute('position');
      batch.mesh.getMatrixAt(index,crabTipMatrix);crabTipMatrix.premultiply(root.matrixWorld);
      const seen=new Set<string>();
      for(let i=0;i<a.count;i++){
        crabProbe.fromBufferAttribute(a,i);
        const key=crabProbe.toArray().join(',');
        if(seen.has(key))continue;
        seen.add(key);
        out.push(crabProbe.applyMatrix4(crabTipMatrix).toArray());
      }
    }
    return out;
  };
  const getCrabSiegePincers=():CrabSiegePincer[]=>{
    root.updateWorldMatrix(true,false);
    const jaw=(i:number)=>octopusWorldScratch.copy(crabJawSamples[i]).applyMatrix4(root.matrixWorld).toArray();
    return [-1 as const,1 as const].flatMap((side,i)=>crabJawTouched[i*2]&&crabJawTouched[i*2+1]
      ? [{side,upper:jaw(i*2),lower:jaw(i*2+1)}] : []);
  };
  const stegoForgePoints=Array.from({length:13},()=>new THREE.Vector3());
  const stegoForgeTouched=new Uint8Array(13);
  const stegoPoint=(i:number):[number,number,number]|null=>{
    if(!stegoForgeTouched[i])return null;
    root.updateWorldMatrix(true,false);
    return octopusWorldScratch.copy(stegoForgePoints[i]).applyMatrix4(root.matrixWorld).toArray();
  };
  const getStegoForgeAnchor=(which:'rail'|'mirror')=>stegoPoint(which==='rail'?3:4);
  const getStegoBucklerSpan=()=>[8,9].flatMap(i=>{const p=stegoPoint(i);return p?[p]:[];});
  const getStegoLatticeAnchors=()=>[10,11,12].flatMap(i=>{const p=stegoPoint(i);return p?[p]:[];});
  const getStegoTachiGrip=()=>[5,6,7].flatMap(i=>{const p=stegoPoint(i);return p?[p]:[];});
  const getStegoTachiPath=()=>[0,1,2].flatMap(i=>{const p=stegoPoint(i);return p?[p]:[];});
  const stegoDrawMatrix=new THREE.Matrix4(),stegoDrawVertex=new THREE.Vector3();
  const getStegoHullProjection=(dirs:readonly [number,number,number][])=>activeCharacterId==='j_stegosaurus'?getPartProjectionSupport(dirs):[];
  const getStegoDrawVertices=(robot:boolean):[number,number,number][]=>{
    if(activeCharacterId!=='j_stegosaurus')return [];
    root.updateWorldMatrix(true,false);
    const points:[number,number,number][]=[];
    for(const {batch,index} of inspectionParts.values()){
      const spec=batch.parts[index];
      if(!spec.name.startsWith('StegoGreatTachi_'))continue;
      const id=Number(spec.name.split('_').at(-1));
      if(robot?(id<142||id%3!==1):!([312,313,348,349].includes(id)))continue;
      batch.mesh.getMatrixAt(index,stegoDrawMatrix);
      stegoDrawMatrix.premultiply(root.matrixWorld);
      const pos=batch.mesh.geometry.getAttribute('position'),seen=new Set<string>();
      for(let j=0;j<pos.count;j++){
        stegoDrawVertex.fromBufferAttribute(pos,j);
        const p=stegoDrawVertex.toArray().join(',');if(seen.has(p))continue;seen.add(p);
        points.push(stegoDrawVertex.applyMatrix4(stegoDrawMatrix).toArray());
      }
    }
    return points;
  };

  const FOOT_PARTS=8;
  const stegoFootMatrices=Array.from({length:4*FOOT_PARTS},()=>new THREE.Matrix4());
  const stegoFootGeometry:(THREE.BufferAttribute|THREE.InterleavedBufferAttribute|undefined)[]=Array(4*FOOT_PARTS);
  const stegoFootTouched=new Uint8Array(4);
  let stegoFootRobot=false;
  const stegoFootProbe=new THREE.Vector3(), stegoFootMat=new THREE.Matrix4();
  const stegoLoadBanks:Array<Array<{batch:typeof batches[number];i:number;u:number}>>=Array.from({length:4},()=>[]);
  const stegoLoadedMin=Array.from({length:4},()=>({y:Infinity,point:new THREE.Vector3()}));
  let stegoLoaded=false;
  const stegoInverse=new THREE.Matrix4(),stegoUp=new THREE.Vector3(),stegoWorld=new THREE.Vector3();

  const getStegoFootOrigins=(group:'fore'|'hind'):[number,number,number][]=>{
    root.updateWorldMatrix(true,false);
    const indices=stegoFootRobot?[group==='fore'?2:3]:group==='fore'?[0,1]:[2,3];
    return indices.flatMap(i=>{
      if(stegoLoaded&&Number.isFinite(stegoLoadedMin[i].y))return [stegoFootProbe.copy(stegoLoadedMin[i].point).applyMatrix4(root.matrixWorld).toArray()];
      let floor=Infinity,x=0,z=0;
      for(let part=0;part<stegoFootTouched[i];part++){
        const k=i*FOOT_PARTS+part,geometry=stegoFootGeometry[k];
        if(!geometry)continue;
        stegoFootMat.multiplyMatrices(root.matrixWorld,stegoFootMatrices[k]);
        for(let j=0;j<geometry.count;j++){
          stegoFootProbe.fromBufferAttribute(geometry,j).applyMatrix4(stegoFootMat);
          if(stegoFootProbe.y<floor){
            floor=stegoFootProbe.y;x=stegoFootProbe.x;z=stegoFootProbe.z;
          }
        }
      }
      return Number.isFinite(floor)?[[x,floor,z]]:[];
    });
  };
  const stegoBladeSpans=Array.from({length:4},()=>[new THREE.Vector3(),new THREE.Vector3()]);
  const stegoBladeTouched=new Uint8Array(4);
  const getStegoTailSpans=():StegoTailSpan[]=>{
    root.updateWorldMatrix(true,false);
    const world=(p:THREE.Vector3)=>octopusWorldScratch.copy(p).applyMatrix4(root.matrixWorld).toArray();
    return stegoBladeSpans.flatMap(([a,b],i)=>stegoBladeTouched[i]?[{a:world(a),b:world(b)}]:[]);
  };
  const signatureDelta={x:0,y:0,z:0,rx:0,ry:0,rz:0};
  const signatureEuler=new THREE.Euler(), signatureQuat=new THREE.Quaternion();
  const posePos: [number, number, number] = [0, 0, 0];
  const poseRot: [number, number, number] = [0, 0, 0];
  const scratchPos = new THREE.Vector3();
  const scratchEuler = new THREE.Euler();
  const scratchQuat = new THREE.Quaternion();
  const scratchScale = new THREE.Vector3();
  const scratchMat = new THREE.Matrix4();
  const armSwingEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  const armSwingQuat = new THREE.Quaternion();
  const leftArmSwingEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  const leftArmSwingQuat = new THREE.Quaternion();
  const waistTorsionEuler = new THREE.Euler(0, 0, 0, 'YXZ');
  const waistTorsionQuat = new THREE.Quaternion();
  const relPivotVec = new THREE.Vector3();
  const classicLiveScratch: ClassicPartLiveScratch = {
    pos: [0, 0, 0],
    rot: [0, 0, 0],
  };

  // Per-part click damped spring impulse & last computed stress MPa (dynamically resized — breaks fixed 2,480 cap!)
  let clickImpulseByGlobalId = new Float32Array(FORGE_TARGET_PART_COUNT + 32);
  let stressMpaByGlobalId = new Float32Array(FORGE_TARGET_PART_COUNT + 32);
  let hasPrevPositions = false;

  // Pre-allocated 14-subassembly CAE centroid & velocity trackers (Zero-GC)
  const subAsmSamples: SubAssemblyCentroidSample[] = SUB_ASSEMBLY_14_META.map(() => ({
    x: 0,
    y: 1.5,
    z: 0,
    vx: 0,
    vy: 0,
    vz: 0,
  }));
  const subAsmAccumPos = new Float32Array(14 * 3);
  const subAsmPrevPos = new Float32Array(14 * 3);
  const subAsmCounts = new Uint16Array(14);
  const raycastHitsScratch: THREE.Intersection[] = [];

  const liveTelemetry: ForgeLiveMultibodyTelemetry = {
    bboxMin: new THREE.Vector3(-1.5, 0, -2.6),
    bboxMax: new THREE.Vector3(1.5, 5.8, 2.6),
    comX: 0,
    comY: 2.2,
    comZ: 0,
    kineticEnergyKJ: 0,
    angularMomentumKNms: 0,
    peakStressMpa: 48,
  };

  // Live rig-local weapon/nozzle/core anchors for zero-drift VFX sampling
  const swordRootLocal = new THREE.Vector3(1.62, 3.35, 0.65);
  const swordTipLocal = new THREE.Vector3(1.72, 2.35, 2.15);
  const ionMuzzleLocal = new THREE.Vector3(-1.54, 3.82, 1.54);
  const jetNozzleLeftLocal = new THREE.Vector3(-0.58, 4.68, -0.68);
  const jetNozzleRightLocal = new THREE.Vector3(0.58, 4.68, -0.68);
  const matrixCoreLocal = new THREE.Vector3(0, 4.56, 0.28);

  // Stateful Hierarchical FK/IK & Second-Order Spring Dynamics Controller for 8 Flagship Characters
  // + Real Cannon.js (`cannon-es`) Multi-Body Constraint Solver (ConeTwist, Hinge, Lock) for all 32 Characters!
  let lastProgressForCannon = 0;
  let lastProgressForSmooth = 0;
  let partCapacity = FORGE_TARGET_PART_COUNT;
  let partSmoother = createPartTransformSmoother(partCapacity);
  const cannonConstraints = new CannonMechaConstraintSolver(initialCharacter);
  const flagshipDynamics = new FlagshipDynamicsRuntime();
  if (isFlagshipCharacter(initialCharacter)) {
    flagshipDynamics.resetForCharacter(initialCharacter);
  }

  const applyXRayMaterials = () => {
    applyForgeXrayPresentation(batches, activeXRayGroup, getActiveBaseMats(activeCharacterId), xrayPresentation);
  };

  type SkyRigSeat={mesh:THREE.InstancedMesh;row:number};
  const skyLinks:{def:typeof SKY_BODY_LINKS[number];first:SkyRigSeat;second:SkyRigSeat;a:SkyRigSeat;b:SkyRigSeat}[]=[];
  const skyBindMatrix=new THREE.Matrix4(),skyBindQuat=new THREE.Quaternion(),skyBindMiddle=new THREE.Vector3();
  const skyBindFrom=new THREE.Vector3(),skyBindTo=new THREE.Vector3(),skyBindAxis=new THREE.Vector3(),skyBindScale=new THREE.Vector3(),skyBindForward=new THREE.Vector3(0,0,1);
  const skyBindKnee=new THREE.Vector3(),skyBindPlane=new THREE.Vector3();
  const rebuildSkyLinks = () => {
    skyLinks.length = 0;
    if (activeCharacterId !== 'skydragon') return;
    const seats = new Map<string, SkyRigSeat>();
    for (const { mesh, parts } of batches) parts.forEach(({ name }, row) => seats.set(name, { mesh, row }));
    for (const def of SKY_BODY_LINKS) {
      const first = seats.get(def.slots[0]), second = seats.get(def.slots[1]), a = seats.get(def.from), b = seats.get(def.to);
      if (first && second && a && b) skyLinks.push({ def, first, second, a, b });
    }
  };

  const rebuildBatches = (charId: CybertronCharacterId) => {
    for (const old of batches) {
      root.remove(old.mesh);
      old.mesh.geometry.dispose();
      old.mesh.dispose();
    }
    batches.length = 0;
    inspectionParts.clear();
    activeCharacterId = charId;
    cannonConstraints.configureCharacter(charId, lastProgressForCannon);
    if (isFlagshipCharacter(charId)) {
      flagshipDynamics.resetForCharacter(charId);
    }
    hoveredGlobalPartId = -1;
    hasPrevPositions = false;
    const blueprints = getCharacterBlueprints(charId);
    activePartCount = blueprints.length;
    if (activePartCount > clickImpulseByGlobalId.length) {
      clickImpulseByGlobalId = new Float32Array(activePartCount + 32);
      stressMpaByGlobalId = new Float32Array(activePartCount + 32);
    }
    if (activePartCount !== partCapacity) {
      partCapacity = activePartCount;
      partSmoother = createPartTransformSmoother(partCapacity);
    } else {
      partSmoother.reset();
    }
    clickImpulseByGlobalId.fill(0);
    stressMpaByGlobalId.fill(0);
    clearFaceTrim();
    // Visorless Italian Futurist sculptures (#07 b_cheetah, #08 bumblebee, #09 superion, #10 sh_baihu, #11 j_velociraptor) must NEVER receive glowing opticCyan face/headlight trims!
    const faceDetailPlan =
      charId === 'b_cheetah' ||
      charId === 'bumblebee' ||
      charId === 'superion' ||
      charId === 'sh_baihu' ||
      charId === 'j_velociraptor'
        ? { alt: null, robot: null }
        : buildForgeFaceDetailPlan(charId, blueprints);
    altFaceTrim = makeFaceTrim(faceDetailPlan.alt, 'alt');
    robotFaceTrim = makeFaceTrim(faceDetailPlan.robot, 'robot');


    const bucketMap = new Map<
      string,
      {
        group: SignatureGroupId;
        isExteriorArmor: boolean;
        geoKind: ForgeGeoKind;
        matKey: ForgeMaterialKey;
        parts: FullForgePartBlueprint[];
      }
    >();

    for (const bp of blueprints) {
      // Select the finish at batching time; animation and inspection keep the original part identity.
      let matKey = charId==='optimus' ? optimusFinish(bp) : bp.matKey;
      if (charId==='optimus' && look==='awakening' &&
        (bp.limbBinding?.startsWith('leg') || bp.limbBinding?.startsWith('shin') || bp.group==='chassis_legs_wings' || bp.limbBinding?.startsWith('forearm'))) {
        if (matKey==='opRed') matKey='opBlue';
        if (matKey==='opRedFlame') matKey='opBlueFlame';
      }
      const key = `${bp.group}|${bp.isExteriorArmor ? 1 : 0}|${bp.geoKind}|${matKey}`;
      let bucket = bucketMap.get(key);
      if (!bucket) {
        bucket = {
          group: bp.group,
          isExteriorArmor: bp.isExteriorArmor,
          geoKind: bp.geoKind,
          matKey,
          parts: [],
        };
        bucketMap.set(key, bucket);
      }
      bucket.parts.push(bp);
    }

    for (const [key, b] of bucketMap.entries()) {
      // Clone geometry descriptor (~lightweight BufferAttribute refs) so each InstancedMesh owns its per-batch `aPartStress` InstancedBufferAttribute!
      const batchGeo = geoKit[b.geoKind].clone();
      const stressArr = new Float32Array(b.parts.length);
      stressArr.fill(24.0);
      const stressAttr = new THREE.InstancedBufferAttribute(stressArr, 1);
      stressAttr.setUsage(THREE.DynamicDrawUsage);
      batchGeo.setAttribute('aPartStress', stressAttr);

      const activeBaseMats = getActiveBaseMats(charId);
      const mat = activeBaseMats[b.matKey];
      const imesh = new THREE.InstancedMesh(batchGeo, mat, b.parts.length);
      imesh.name = `Batch_${charId}_${key}`;
      imesh.castShadow = !isSoftwareGl && b.geoKind !== 'armorRivetBolt';
      imesh.receiveShadow = !isSoftwareGl;
      imesh.frustumCulled = false;

      const subAsmIds = new Uint8Array(b.parts.length);
      const prevPartPos = new Float32Array(b.parts.length * 3);

      for (let idx = 0; idx < b.parts.length; idx++) {
        const bp = b.parts[idx];
        subAsmIds[idx] = classifySubAssembly14(bp);
        prevPartPos[idx * 3] = bp.truckPos[0];
        prevPartPos[idx * 3 + 1] = bp.truckPos[1];
        prevPartPos[idx * 3 + 2] = bp.truckPos[2];

        scratchPos.set(bp.truckPos[0], bp.truckPos[1], bp.truckPos[2]);
        scratchEuler.set(bp.truckRot[0], bp.truckRot[1], bp.truckRot[2]);
        scratchQuat.setFromEuler(scratchEuler);
        scratchScale.set(bp.baseScale[0], bp.baseScale[1], bp.baseScale[2]);
        scratchMat.compose(scratchPos, scratchQuat, scratchScale);
        scratchMat.toArray(imesh.instanceMatrix.array, idx * 16);
      }
      imesh.instanceMatrix.needsUpdate = true;

      root.add(imesh);
      batches.push({
        key,
        group: b.group,
        isExteriorArmor: b.isExteriorArmor,
        matKey: b.matKey,
        mesh: imesh,
        parts: b.parts,
        stressAttr,
        subAsmIds,
        prevPartPos,
      });
      const batch = batches[batches.length - 1];
      b.parts.forEach((part, index) => inspectionParts.set(part.id, { batch, index }));
    }

    applyXRayMaterials();
    rebuildSkyLinks();
  };

  rebuildBatches(initialCharacter);

  const setCharacter = (charId: CybertronCharacterId) => {
    if (charId === activeCharacterId && batches.length > 0) return;
    rebuildBatches(charId);
  };

  const setXRayGroup = (group: SignatureGroupId | null) => {
    activeXRayGroup = group;
    applyXRayMaterials();
    if (group) {
      if (altFaceTrim) altFaceTrim.group.visible = false;
      if (robotFaceTrim) robotFaceTrim.group.visible = false;
    }
  };

  const setAnomalyBehaviorMode = (mode: AnomalyBehaviorMode, intensity?: number) => {
    const prevMode = activeAnomalyBehaviorMode;
    activeAnomalyBehaviorMode = mode;
    if (typeof intensity === 'number' && Number.isFinite(intensity)) {
      activeAnomalyBehaviorIntensity = Math.max(0.2, Math.min(1.8, intensity));
    }
    if (prevMode === 'translucent_phase_shift' && mode !== 'translucent_phase_shift') {
      anomalyPhaseMaterialDirty = false;
      applyXRayMaterials();
    }
  };

  const setMaterialOptics = (clearcoatScale: number, clipPlane: THREE.Plane | null) => {
    matLib.setClearcoatScale(clearcoatScale);
    matLib.setClippingPlane(clipPlane);
    const skyClip = clipPlane ? [clipPlane] : null;
    for (const entry of skyDragonClonedMats) {
      entry.mat.clearcoat = entry.baseClearcoat * clearcoatScale;
      entry.mat.clippingPlanes = skyClip;
    }
    xrayPresentation.setClippingPlane(clipPlane);
  };

  const raycastPart = (raycaster: THREE.Raycaster): ForgeRaycastHitInfo | null => {
    root.updateMatrixWorld(true);
    let bestDist = Infinity;
    let bestPart: FullForgePartBlueprint | null = null;
    let bestSubAsmId = 0;

    for (let bIdx = 0; bIdx < batches.length; bIdx++) {
      const batch = batches[bIdx];
      if (!batch.mesh.visible) continue;
      raycastHitsScratch.length = 0;
      batch.mesh.raycast(raycaster, raycastHitsScratch);
      for (let h = 0; h < raycastHitsScratch.length; h++) {
        const hit = raycastHitsScratch[h];
        if (hit.instanceId !== undefined && hit.distance < bestDist) {
          const bp = batch.parts[hit.instanceId];
          if (bp) {
            bestDist = hit.distance;
            bestPart = bp;
            bestSubAsmId = batch.subAsmIds[hit.instanceId];
          }
        }
      }
    }

    if (!bestPart) return null;
    const meta = SUB_ASSEMBLY_14_META[bestSubAsmId] ?? SUB_ASSEMBLY_14_META[0];
    let resolvedLabel = meta.zhLabel;
    let resolvedCode = meta.code;
    if (activeCharacterId !== 'optimus') {
      const charGroups = getCharacterSignatureGroups(activeCharacterId);
      const grp = charGroups.find((g) => g.id === bestPart.group);
      if (grp) {
        resolvedLabel = grp.shortLabel;
        const codeMap: Record<SignatureGroupId, string> = {
          windshield_matrix: 'CoreArmor',
          grille_abdomen: 'PrimaryRig',
          smokestack_shoulders: 'WingArray',
          six_wheels: 'WaistDrive',
          chassis_legs_wings: 'LowerFrame',
          commander_head_weapons: 'CranialHelm',
        };
        resolvedCode = codeMap[bestPart.group] ?? meta.code;
      }
    }
    return {
      globalPartId: bestPart.id,
      partName: bestPart.name,
      subAsmCode: resolvedCode,
      subAsmZhLabel: resolvedLabel,
      alloy: meta.alloy,
      stressMpa: Math.round(stressMpaByGlobalId[bestPart.id] || 32),
    };
  };

  const setHoveredPart = (globalPartId: number | null) => {
    hoveredGlobalPartId = globalPartId === null ? -1 : globalPartId;
  };

  const triggerPartClickImpulse = (globalPartId: number) => {
    if (globalPartId >= 0 && globalPartId < clickImpulseByGlobalId.length) {
      clickImpulseByGlobalId[globalPartId] = 1.0;
    }
  };

  const getSwordBladeEndpoints = (outRootWorld: THREE.Vector3, outTipWorld: THREE.Vector3) => {
    root.updateMatrixWorld(true);
    outRootWorld.copy(swordRootLocal).applyMatrix4(root.matrixWorld);
    outTipWorld.copy(swordTipLocal).applyMatrix4(root.matrixWorld);
  };

  const getIonCannonMuzzleWorld = (outMuzzleWorld: THREE.Vector3) => {
    root.updateMatrixWorld(true);
    outMuzzleWorld.copy(ionMuzzleLocal).applyMatrix4(root.matrixWorld);
  };

  const getJetpackNozzlesWorld = (outLeftWorld: THREE.Vector3, outRightWorld: THREE.Vector3) => {
    root.updateMatrixWorld(true);
    outLeftWorld.copy(jetNozzleLeftLocal).applyMatrix4(root.matrixWorld);
    outRightWorld.copy(jetNozzleRightLocal).applyMatrix4(root.matrixWorld);
  };

  const getMatrixCoreWorld = (outCoreWorld: THREE.Vector3) => {
    root.updateMatrixWorld(true);
    outCoreWorld.copy(matrixCoreLocal).applyMatrix4(root.matrixWorld);
  };

  const update = (progress: number, dyn: ForgeRigDynamicOverlay) => {
    const p = clamp01(progress);
    const authoredHeroTransform=activeCharacterId==='optimus'||activeCharacterId==='spider';
    lastProgressForCannon = p;
    // Dynamic translucent phase-shift material swap for static non-humanoid anomalies
    if (
      !activeXRayGroup &&
      activeAnomalyBehaviorMode === 'translucent_phase_shift' &&
      isStaticAnomalyCharacter(activeCharacterId)
    ) {
      anomalyPhaseMaterialDirty = true;
      for (let bIdx = 0; bIdx < batches.length; bIdx++) {
        const batch = batches[bIdx];
        const useGhost = shouldAnomalyBatchUseGhostMaterial(
          activeCharacterId,
          activeAnomalyBehaviorMode,
          bIdx,
          batch.isExteriorArmor,
          dyn.elapsedSec
        );
        const targetMat = useGhost ? matLib.ghostAll[batch.matKey] : matLib.base[batch.matKey];
        if (batch.mesh.material !== targetMat) {
          batch.mesh.material = targetMat;
          batch.mesh.renderOrder = useGhost ? 1 : 0;
        }
      }
    } else if (anomalyPhaseMaterialDirty) {
      anomalyPhaseMaterialDirty = false;
      applyXRayMaterials();
    }
    const altDetailAmount = 1 - smoothstep(0.06, 0.20, p);
    const robotDetailAmount = smoothstep(0.82, 0.96, p);
    const activeFaceTrim = !activeXRayGroup
      ? (altDetailAmount > 0.001 ? altFaceTrim : robotDetailAmount > 0.001 ? robotFaceTrim : null)
      : null;
    if (altFaceTrim) altFaceTrim.group.visible = altFaceTrim === activeFaceTrim;
    if (robotFaceTrim) robotFaceTrim.group.visible = robotFaceTrim === activeFaceTrim;

    const mechaBlend = smoothstep(0.72, 0.98, p);
    const truckBlend = 1 - smoothstep(0.02, 0.24, p);
    const useCurlNoise = dyn.solverKernel === 'curl_noise';
    const dtSec = Math.max(0.001, dyn.dt ?? 0.016);
    const progressJump = Math.abs(p - lastProgressForSmooth);
    lastProgressForSmooth = p;
    const isTransformingFrame = p > 0.001 && p < 0.999;
    const snapSmoothFrame = !hasPrevPositions || progressJump > 0.45;
    partSmoother.beginFrame(dtSec, isTransformingFrame, dyn.dpDtAbs ?? 0);
    const cannonState = useCurlNoise || authoredHeroTransform
      ? cannonConstraints.state
      : cannonConstraints.step(activeCharacterId, p, dtSec, 0);
    const dpDtAbs = dyn.dpDtAbs ?? 0;
    const invDt = 1.0 / Math.max(0.004, dtSec);
    const impulseDecay = Math.exp(-5.8 * dtSec);

    const mc = computeHeavyMeleeComboKinematics(dyn.meleeComboU ?? 0);
    const nativeOptimus=(dyn.signatureArticulation?.kit==='skydragon'&&activeCharacterId==='skydragon')||(dyn.signatureArticulation?.kit==='spider'&&activeCharacterId==='spider')||(dyn.signatureArticulation?.kit==='grimlock'&&activeCharacterId==='grimlock')||(dyn.signatureArticulation?.kit==='devastator'&&activeCharacterId==='devastator')||(dyn.signatureArticulation?.kit==='superion'&&activeCharacterId==='superion')||(dyn.signatureArticulation?.kit==='optimus'&&activeCharacterId==='optimus')||(dyn.signatureArticulation?.kit==='bumblebee'&&activeCharacterId==='bumblebee');
    const cb = computeHeavyCannonBlastKinematics(
      nativeOptimus?0:dyn.cannonBlastU ?? 0,
      nativeOptimus?CANNON_DEFAULT_PITCH_DEG:dyn.cannonPitchDeg ?? CANNON_DEFAULT_PITCH_DEG,
      nativeOptimus?CANNON_DEFAULT_YAW_DEG:dyn.cannonYawDeg ?? CANNON_DEFAULT_YAW_DEG
    );

    const sak =
      activeCharacterId === 'optimus' && dyn.optimusSakuga?.active ? dyn.optimusSakuga : null;
    const skillRArmPitch = (dyn.skillRightArmPitch ?? 0) * mechaBlend;
    const skillRArmYaw = (dyn.skillRightArmYaw ?? 0) * mechaBlend;
    const skillLArmPitch = (dyn.skillLeftArmPitch ?? 0) * mechaBlend;
    const skillLArmYaw = (dyn.skillLeftArmYaw ?? 0) * mechaBlend;
    const skillHeadYaw = (dyn.skillHeadCounterYaw ?? 0) * mechaBlend;
    const bionicBeastPulse = (dyn.bionicBeastPulse01 ?? 0) * truckBlend;

    const slamCrouch =
      Math.max(
        dyn.groundSlamCrouch ?? 0,
        sak ? sak.pelvisDropY : 0,
        mc.crouchDepth * 0.92,
        cb.chargeLevel * 0.32 + cb.recoilKick * 0.42
      ) * mechaBlend;
    const slamStrike = (dyn.groundSlamStrike ?? 0) * mechaBlend;
    const slamTorsoPitch = (dyn.groundSlamTorsoPitch ?? 0) * mechaBlend;
    const slamTorsoYaw = (dyn.groundSlamTorsoYaw ?? 0) * mechaBlend;
    const slamLeftSweep = (dyn.groundSlamLeftSweep ?? 0) * mechaBlend;
    const slamKneeSplit = (dyn.groundSlamKneeSplit ?? 0) * mechaBlend;
    const jetSkatePitch = (dyn.jetSkatePitchRad ?? 0) * mechaBlend;
    const jetBoost =
      Math.max(
        dyn.jetpackBoost ?? 0,
        sak ? sak.lightWingsIntensity01 * 0.85 : 0,
        jetSkatePitch > 0.04 ? 0.65 : 0
      ) * mechaBlend;
    const matOverload = (dyn.matrixOverload ?? 0) * mechaBlend;

    // Non-classic flying beasts retain subtle hover; Classic-7 Superion & SkyDragon use bespoke live dynamics!
    const dragonHoverBob = 0;

    // Heroic Contrapposto Pose (`t=1`): 0.38Hz chest/shoulder micro-breathing + 3.5s head scan!
    const breatheWave038 = Math.sin(dyn.elapsedSec * (0.38 * Math.PI * 2));
    const breatheY = breatheWave038 * 0.032 * mechaBlend;
    const headScan35s = Math.sin(dyn.elapsedSec * ((Math.PI * 2) / 3.5)) * 0.085 * mechaBlend;
    const strideSin = Math.sin(dyn.walkPhaseRad) * dyn.walkAmplitude * mechaBlend;
    const strideCos = Math.cos(dyn.walkPhaseRad) * dyn.walkAmplitude * mechaBlend;

    const legacySlashActive = !mc.active && !sak && dyn.swordSlashPhase > 0;
    const slashEnv = legacySlashActive ? Math.sin(Math.PI * dyn.swordSlashPhase) : 0;
    const slashFigure8 = legacySlashActive
      ? Math.sin(Math.PI * 2.0 * dyn.swordSlashPhase)
      : 0;
    const coatFlareBoost01 = Math.min(
      1.0,
      Math.max(
        dyn.coatWingFlare ?? 0,
        jetBoost,
        matOverload,
        slashEnv * 0.75,
        mc.active || sak !== null ? 0.88 : 0
      )
    );
    const matrixSpinMult =
      1.0 +
      matOverload * 5.5 +
      cb.chargeLevel * 2.5 +
      (sak ? sak.chestWindowOpenRad * 6.5 : 0);
    const stuntIntensity = Math.min(
      1.0,
      slamCrouch * 1.1 +
        Math.abs(slamStrike) * 0.8 +
        slashEnv * 0.7 +
        (mc.active || sak !== null ? 0.9 : 0) +
        cb.recoilKick * 0.9 +
        jetBoost * 0.55 +
        matOverload * 0.75
    );

    // Full-body AAA waist torsion, Sakuga 3-axis counter-torsion, 18-deg thruster jet-skate lean & Sky-Slam lean!
    const waistYaw =
      ((sak ? sak.waistYawRad : mc.torsoYawRad) +
        cb.torsoYawRad +
        slamTorsoYaw +
        slashFigure8 * 0.28 * slashEnv +
        0.055) *
      mechaBlend;
    const waistPitch =
      ((sak ? sak.waistPitchRad : mc.torsoPitchRad) +
        cb.torsoPitchRad +
        slamTorsoPitch +
        jetSkatePitch) *
      mechaBlend;
    const waistRoll = (sak ? sak.waistRollRad : 0) * mechaBlend;
    const hasWaistTorsion =
      Math.abs(waistYaw) > 0.001 || Math.abs(waistPitch) > 0.001 || Math.abs(waistRoll) > 0.001;
    if (hasWaistTorsion) {
      waistTorsionEuler.set(waistPitch, waistYaw, waistRoll, 'YXZ');
      waistTorsionQuat.setFromEuler(waistTorsionEuler);
    }

    const combatLegSplitZ = (mc.strideSplitZ + (jetSkatePitch > 0.04 ? 0.24 : 0.06)) * mechaBlend;
    const effectiveCannonRecoil = Math.max(dyn.cannonRecoil, cb.recoilKick);

    // Precompute once-per-frame Hierarchical FK + 2-Bone Leg IK + Second-Order Springs for the 8 Flagship Characters!
    const curCharId = activeCharacterId;
    const flagshipFrame = !authoredHeroTransform && curCharId!=='spider' && curCharId!=='grimlock' && isFlagshipCharacter(curCharId)
      ? flagshipDynamics.stepFrame({
          charId: curCharId,
          progress: p,
          elapsedSec: dyn.elapsedSec,
          walkPhaseRad: dyn.walkPhaseRad,
          walkAmplitude: dyn.walkAmplitude,
          steerAngleRad: dyn.steerAngleRad,
          cannonRecoil: effectiveCannonRecoil,
          cannonPitchRad: cb.leftArmAimPitchRad * 0.72,
          cannonYawRad: cb.leftArmAimYawRad * 0.72,
          crouchDepth: slamCrouch + slamKneeSplit * 0.55,
          strikeDrive: slamStrike,
          torsoPitchTarget: waistPitch,
          torsoYawTarget: waistYaw - 0.055 * mechaBlend,
          headYawTarget: headScan35s + skillHeadYaw,
          armRPitchTarget:
            (mc.active ? mc.rightArmPitchRad * 0.72 : 0) +
            skillRArmPitch * 0.82 -
            slashEnv * 1.05 -
            Math.max(0, slamStrike) * 0.65 +
            Math.max(0, -slamStrike) * 0.85,
          armRYawTarget:
            (mc.active ? mc.rightArmYawRad * 0.68 : 0) +
            skillRArmYaw * 0.76 +
            slashFigure8 * 0.45 * slashEnv,
          armRRollTarget:
            (mc.active ? mc.rightArmRollRad * 0.42 : 0) - slashFigure8 * 0.45 * slashEnv,
          elbowRFlexTarget:
            (mc.active ? 0.36 : 0) + slashEnv * 0.38 + Math.abs(skillRArmPitch) * 0.28,
          armLPitchTarget: skillLArmPitch * 0.82 - slamLeftSweep * 0.75,
          armLYawTarget: skillLArmYaw * 0.76,
          armLRollTarget: slamLeftSweep * 0.32 + matOverload * 0.32,
          elbowLFlexTarget: Math.abs(skillLArmPitch) * 0.28,
          chestOpenTarget: matOverload * 0.62 + (sak ? sak.chestWindowOpenRad : 0),
          wingFlareTarget: coatFlareBoost01,
          skillSpearStrike01: dyn.skillSpearStrike01 ?? 0,
          skillTailWhip: dyn.skillTailWhip ?? 0,
          skillCrusherSnap01: dyn.skillCrusherSnap01 ?? 0,
        })
      : null;

    // Keep live VFX anchors synced with anatomical weapons on Flagship Characters!
    jetNozzleLeftLocal.set(-0.58 - jetBoost * 0.08, 4.68 - slamCrouch * 0.85, -0.68 - jetBoost * 0.12);
    jetNozzleRightLocal.set(0.58 + jetBoost * 0.08, 4.68 - slamCrouch * 0.85, -0.68 - jetBoost * 0.12);
    if (flagshipFrame && activeCharacterId === 'b_scorpion') {
      // Scorpion fires plasma beam & rail shots from its 9-segment OVERHEAD VENOM STINGER!
      const whip = flagshipDynamics.cmd.scorpionTailWhip;
      swordRootLocal.set(
        flagshipFrame.worldWristR[0],
        flagshipFrame.worldWristR[1],
        flagshipFrame.worldWristR[2]
      );
      swordTipLocal.set(
        flagshipFrame.worldWristR[0] - 0.16,
        flagshipFrame.worldWristR[1] - 0.18,
        flagshipFrame.worldWristR[2] + 1.05
      );
      ionMuzzleLocal.set(0, 5.66 - flagshipDynamics.cmd.pelvisDropY * 0.6, 1.18 + Math.max(0, whip) * 0.55);
      matrixCoreLocal.copy(ionMuzzleLocal);
    } else if (flagshipFrame && activeCharacterId === 'b_whale') {
      // Whale fires from Over-Shoulder Supercavitating Torpedo Pods & cleaves with Twin Depth-Charge Warhammers!
      swordRootLocal.set(
        flagshipFrame.worldWristR[0],
        flagshipFrame.worldWristR[1],
        flagshipFrame.worldWristR[2]
      );
      swordTipLocal.set(
        flagshipFrame.worldWristR[0],
        flagshipFrame.worldWristR[1] - 0.45,
        flagshipFrame.worldWristR[2] + 1.25
      );
      ionMuzzleLocal.set(-1.16, 5.18 - flagshipDynamics.cmd.pelvisDropY * 0.7, 0.78);
      matrixCoreLocal.set(0, 4.18 - flagshipDynamics.cmd.pelvisDropY * 0.7, 0.52);
    } else if (flagshipFrame && activeCharacterId === 'spider') {
      // Spider strikes with Twin Curved Chelicerae Venom Daggers!
      swordRootLocal.set(
        flagshipFrame.worldWristR[0],
        flagshipFrame.worldWristR[1],
        flagshipFrame.worldWristR[2]
      );
      swordTipLocal.set(
        flagshipFrame.worldWristR[0] - 0.18,
        flagshipFrame.worldWristR[1] - 0.32,
        flagshipFrame.worldWristR[2] + 0.98
      );
      ionMuzzleLocal.set(
        flagshipFrame.worldWristL[0],
        flagshipFrame.worldWristL[1],
        flagshipFrame.worldWristL[2] + 0.42
      );
      matrixCoreLocal.set(0, 4.12 - flagshipDynamics.cmd.pelvisDropY * 0.7, 0.36);
    } else if (flagshipFrame && activeCharacterId === 'bumblebee') {
      // Bumblebee strikes with Right Coaxial Plasma Stinger Blade & fires from Left Wrist Stinger Blaster!
      swordRootLocal.set(
        flagshipFrame.worldWristR[0],
        flagshipFrame.worldWristR[1],
        flagshipFrame.worldWristR[2]
      );
      swordTipLocal.set(
        flagshipFrame.worldWristR[0] - 0.12,
        flagshipFrame.worldWristR[1] - 0.14,
        flagshipFrame.worldWristR[2] + 0.96
      );
      ionMuzzleLocal.set(
        flagshipFrame.worldWristL[0],
        flagshipFrame.worldWristL[1],
        flagshipFrame.worldWristL[2] + 0.56
      );
      matrixCoreLocal.set(0, 4.02 - flagshipDynamics.cmd.pelvisDropY * 0.7, 0.42);
    } else if (flagshipFrame && activeCharacterId === 'grimlock') {
      // Grimlock fires magma plasma from Right-Arm T-Rex Skull Jaw & cleaves with Left-Arm Rotating Tail Pincer Sword!
      swordRootLocal.set(
        flagshipFrame.worldWristL[0],
        flagshipFrame.worldWristL[1],
        flagshipFrame.worldWristL[2]
      );
      swordTipLocal.set(
        flagshipFrame.worldWristL[0] + 0.14,
        flagshipFrame.worldWristL[1] - 0.18,
        flagshipFrame.worldWristL[2] + 1.15
      );
      ionMuzzleLocal.set(
        flagshipFrame.worldWristR[0],
        flagshipFrame.worldWristR[1] + 0.06,
        flagshipFrame.worldWristR[2] + 0.66
      );
      matrixCoreLocal.copy(ionMuzzleLocal);
    } else if (flagshipFrame && activeCharacterId === 'skydragon') {
      // 03 Species-Native Serpentine Dragon Sovereign: twin outward curved wind-hooks + centered chest pearl core cannon!
      const bobY = flagshipDynamics.cmd.dragonHoverBobY;
      swordRootLocal.set(
        flagshipFrame.worldWristR[0],
        flagshipFrame.worldWristR[1] + bobY,
        flagshipFrame.worldWristR[2]
      );
      swordTipLocal.set(
        flagshipFrame.worldWristR[0] + 0.74,
        flagshipFrame.worldWristR[1] + 1.44 + bobY,
        flagshipFrame.worldWristR[2] + 0.20
      );
      ionMuzzleLocal.set(
        SKY_SOVEREIGN_PIVOTS.chestPearl[0],
        SKY_SOVEREIGN_PIVOTS.chestPearl[1] + bobY,
        SKY_SOVEREIGN_PIVOTS.chestPearl[2] + 0.08
      );
      matrixCoreLocal.set(
        SKY_SOVEREIGN_PIVOTS.chestPearl[0],
        SKY_SOVEREIGN_PIVOTS.chestPearl[1] + bobY,
        SKY_SOVEREIGN_PIVOTS.chestPearl[2]
      );
    } else if (flagshipFrame && activeCharacterId === 'devastator') {
      // Devastator gouges with Right Excavator Ripper Bucket, fires Left Over-Shoulder Crane Siege Cannon & Chest Vortex Grinder!
      swordRootLocal.set(
        flagshipFrame.worldWristR[0],
        flagshipFrame.worldWristR[1],
        flagshipFrame.worldWristR[2]
      );
      swordTipLocal.set(
        flagshipFrame.worldWristR[0] - 0.12,
        flagshipFrame.worldWristR[1] - 0.55,
        flagshipFrame.worldWristR[2] + 0.88
      );
      ionMuzzleLocal.set(-1.06, 5.66 - flagshipDynamics.cmd.pelvisDropY * 0.7, 1.48);
      matrixCoreLocal.set(0, 4.24 - flagshipDynamics.cmd.pelvisDropY * 0.7, 0.62);
    } else {
      swordRootLocal.set(1.62, 3.35 - slamCrouch * 0.75, 0.65);
      swordTipLocal.set(1.72, 2.35 - slamCrouch * 0.75, 2.15);
      ionMuzzleLocal.set(-1.54, 3.82 - slamCrouch * 0.75, 1.54);
      matrixCoreLocal.set(
        Math.sin(waistYaw) * 0.28,
        4.56 - slamCrouch * 0.92 - slamKneeSplit * 0.55,
        Math.cos(waistYaw) * 0.28 + slamCrouch * 0.22 + waistPitch * 0.35
      );
    }

    const travelMeters = dyn.wheelSpinRad * 0.48;

    // Reset live CAE multibody accumulators
    let minX = Infinity;
    let minY = Infinity;
    let minZ = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    let maxZ = -Infinity;
    let totalMass = 0;
    let sumMassX = 0;
    let sumMassY = 0;
    let sumMassZ = 0;
    let sumKineticJ = 0;
    let angMomX = 0;
    let angMomY = 0;
    let angMomZ = 0;
    let peakStress = 12.0;

    octopusContactTouched.fill(0);octopusHull.makeEmpty();
    for(const p of octopusPadRows)p.low.set(0,Infinity,0);
    octopusForgeTouched.fill(0);
    crabJawTouched.fill(0);crabBeastTipActive=false;crabCameraBounds.forEach(b=>b.makeEmpty());crabMorphLow.set(0,Infinity,0);crabSlots=p>=.88?4:6;
    for(const v of crabPadPoints)v.set(0,Infinity,0);crabForgeActive.clear();falconTouched.clear();falconDockHeights.fill(Infinity);
    const falconAction=dyn.signatureArticulation?.kit==='cyber_falcon' ? dyn.signatureArticulation : null;
    const probeFalconFloor=!!falconAction&&((falconAction.deck??0)>.27||falconAction.probeGround);
    rhinoTouched.clear();rhinoPads.fill(Infinity);
    const rhinoAction=dyn.signatureArticulation?.kit==='b_rhino'?dyn.signatureArticulation:null;
    const inspectSilk=activeCharacterId==='spider',silkAction=dyn.signatureArticulation?.kit==='spider'?dyn.signatureArticulation:null;
    if(inspectSilk){
      silkFloor=Infinity;silkPads.fill(Infinity);silkGroups.forEach(g=>g.length=0);
      silkBoxes.forEach(b=>b.makeEmpty());silkMuzzle=false;if(silkAction)silkForm=silkAction.form;
    }
    const inspectGrim=activeCharacterId==='grimlock',grimAction=dyn.signatureArticulation?.kit==='grimlock'?dyn.signatureArticulation:null;
    if(inspectGrim){grimFloor=Infinity;grimPads.fill(Infinity);grimGroups.forEach(g=>g.length=0);grimBoxes.forEach(b=>b.makeEmpty());grimMuzzle=false;}
    const nativeCrab=activeCharacterId==='m_crab',nativeMedusa=activeCharacterId==='m_jellyfish',nativeStego=activeCharacterId==='j_stegosaurus';
    const nativeOct=activeCharacterId==='m_octopus';
    const nativeZhu=activeCharacterId==='sh_zhuque';
    const zhuAction=nativeZhu&&dyn.signatureArticulation?.kit==='sh_zhuque'?dyn.signatureArticulation:null;
    if(nativeZhu){
      matLib.base.zhuHaloAmber.emissiveIntensity=zhuAction?.glow??.10;
      zhuProbe.floor=Infinity;zhuProbe.pads.fill(Infinity);zhuProbe.lead=null;
      zhuProbe.contact.length=zhuProbe.screen.length=0;
      for(const b of zhuProbe.shell){b.min.fill(Infinity);b.max.fill(-Infinity);}
    }
    const nativePtera=activeCharacterId==='j_pteranodon';
    const pteraAction=nativePtera&&dyn.signatureArticulation?.kit==='j_pteranodon'?dyn.signatureArticulation:null;
    if(nativePtera){
      pteraProbe.floor=Infinity;pteraProbe.pads.fill(Infinity);pteraProbe.aperture.fill(null);
      pteraProbe.touch.length=pteraProbe.cover.length=0;
      for(const b of pteraProbe.shell){b.min.fill(Infinity);b.max.fill(-Infinity);}
    }
    const nativeAllo=activeCharacterId==='j_allosaurus';
    const alloAction=nativeAllo&&dyn.signatureArticulation?.kit==='j_allosaurus'?dyn.signatureArticulation:null;
    if(nativeAllo){
      alloProbe.floor=Infinity;alloProbe.pads.fill(Infinity);
      alloProbe.sweep.length=alloProbe.closure.length=alloProbe.cover.length=0;
      for(const b of alloProbe.shell){b.min.fill(Infinity);b.max.fill(-Infinity);}
    }
    const nativeDilo=activeCharacterId==='j_dilophosaurus';
    const diloAction=nativeDilo&&dyn.signatureArticulation?.kit==='j_dilophosaurus'?dyn.signatureArticulation:null;
    if(nativeDilo){
      diloProbe.floor=Infinity;diloProbe.pads.fill(Infinity);
      diloProbe.edge.length=diloProbe.jab.length=diloProbe.screen.length=0;
      for(const b of diloProbe.shell){b.min.fill(Infinity);b.max.fill(-Infinity);}
    }
    const nativePara=activeCharacterId==='j_parasaurolophus';
    const paraAction=nativePara&&dyn.signatureArticulation?.kit==='j_parasaurolophus'?dyn.signatureArticulation:null;
    if(nativePara){
      paraProbe.floor=Infinity;paraProbe.pads.fill(Infinity);
      paraProbe.nudge.length=paraProbe.sweep.length=paraProbe.front.length=paraProbe.back.length=paraProbe.damper.length=0;
      for(const b of paraProbe.shell){b.min.fill(Infinity);b.max.fill(-Infinity);}
    }
    const nativeAnkylo=activeCharacterId==='j_ankylosaurus',nativeSpino=activeCharacterId==='j_spinosaurus',nativeRaptor=activeCharacterId==='j_velociraptor';
    const ankyloAction=nativeAnkylo&&dyn.signatureArticulation?.kit==='j_ankylosaurus'?dyn.signatureArticulation:null;
    if(nativeAnkylo){
      ankyloProbe.floor=Infinity;ankyloProbe.pads.fill(Infinity);
      ankyloProbe.knob.length=ankyloProbe.nose.length=ankyloProbe.shoulderL.length=ankyloProbe.shoulderR.length=ankyloProbe.plate.length=0;
      for(const b of ankyloProbe.shell){b.min.fill(Infinity);b.max.fill(-Infinity);}
    }
    const spinoAction=nativeSpino&&dyn.signatureArticulation?.kit==='j_spinosaurus'?dyn.signatureArticulation:null;
    if(nativeSpino){
      spinoProbe.floor=Infinity;spinoProbe.pads.fill(Infinity);
      spinoProbe.mouth.length=spinoProbe.fluke.length=spinoProbe.clawL.length=spinoProbe.clawR.length=0;
      for(const h of spinoProbe.shell){h.min.fill(Infinity);h.max.fill(-Infinity);}
    }
    const raptorAction=nativeRaptor&&dyn.signatureArticulation?.kit==='j_velociraptor'?dyn.signatureArticulation:null;
    if(nativeRaptor){
      raptorProbe.floor=Infinity;raptorProbe.pads.fill(Infinity);raptorProbe.sickles.fill(Infinity);
      raptorProbe.edgeL.length=raptorProbe.edgeR.length=raptorProbe.face.length=raptorProbe.armL.length=raptorProbe.armR.length=0;
      for(const h of raptorProbe.shell){h.min.fill(Infinity);h.max.fill(-Infinity);}
    }
    const nativeBrachio=activeCharacterId==='j_brachiosaurus';
    const brachioAction=nativeBrachio&&dyn.signatureArticulation?.kit==='j_brachiosaurus'?dyn.signatureArticulation:null;
    if(nativeBrachio){
      brachioProbe.floor=Infinity;brachioProbe.pads.fill(Infinity);brachioProbe.muzzle=null;
      brachioProbe.head.length=brachioProbe.left.length=brachioProbe.right.length=0;
      for(const h of brachioProbe.hull){h.min.fill(Infinity);h.max.fill(-Infinity);}
    }
    const skyActor=dyn.signatureArticulation?.kit==='skydragon'&&activeCharacterId==='skydragon'?dyn.signatureArticulation:null;
    if(activeCharacterId==='skydragon'){
      skyProbe.mouth=null;Object.values(skyProbe.path).forEach(a=>a.length=0);
      for(const h of skyProbe.hull){h.min.fill(Infinity);h.max.fill(-Infinity);}
    }
    const inspectDev=activeCharacterId==='devastator',devAction=dyn.signatureArticulation?.kit==='devastator'?dyn.signatureArticulation:null;
    if(inspectDev){devFloor=Infinity;devPads.fill(Infinity);devPts.length=0;devBoxes.forEach(b=>b.makeEmpty());}
    const superionAction=dyn.signatureArticulation?.kit==='superion'?dyn.signatureArticulation:null;
    if(superionAction){superionFloor=Infinity;superionCeiling=-Infinity;superionVertices.length=0;superionFires=false;superionBody.forEach(b=>b.makeEmpty());}
    const beeAction=dyn.signatureArticulation?.kit==='bumblebee'?dyn.signatureArticulation:null;
    if(beeAction){beeFloor=Infinity;beePads.fill(Infinity);beeMesh.length=0;beeHasMuzzle=false;beeBoxes.forEach(b=>b.makeEmpty());}
    const opAction=dyn.signatureArticulation?.kit==='optimus'?dyn.signatureArticulation:null;
    if(opAction){opFloor=Infinity;opPads.fill(Infinity);opVertices.length=0;opRingReady=false;}
    const nativeRoo=activeCharacterId==='b_kangaroo',rooPose=nativeRoo&&dyn.signatureArticulation?.kit==='b_kangaroo'?dyn.signatureArticulation:null;
    if(nativeRoo){rooFloor=Infinity;rooFeet.fill(Infinity);rooSurface.length=0;rooGroups.forEach(b=>b.makeEmpty());}
    const nativeTiger=activeCharacterId==='b_tiger',tigerPose=nativeTiger&&dyn.signatureArticulation?.kit==='b_tiger'?dyn.signatureArticulation:null;
    if(nativeTiger){tigerFloor=Infinity;tigerFoot.fill(Infinity);tigerClaws.length=0;tigerGroups.forEach(b=>b.makeEmpty());}
    const nativePanda=activeCharacterId==='b_panda',pandaPose=nativePanda&&dyn.signatureArticulation?.kit==='b_panda'?dyn.signatureArticulation:null;
    if(nativePanda){pandaFloor=Infinity;pandaY.fill(Infinity);pandaGroups.forEach(b=>b.makeEmpty());pandaPoints.tip.length=pandaPoints.seat.length=pandaPoints.left.length=pandaPoints.right.length=0;}
    const nativeChimp=activeCharacterId==='b_chimp',chimpAction=nativeChimp&&dyn.signatureArticulation?.kit==='b_chimp'?dyn.signatureArticulation:null;
    if(nativeChimp){chimpFloor=Infinity;chimpPads.fill(Infinity);chimpBody.forEach(b=>b.makeEmpty());chimpPoints.left.length=chimpPoints.right.length=chimpPoints.chest.length=0;}
    const nativeCroc=activeCharacterId==='b_crocodile',crocAction=nativeCroc&&dyn.signatureArticulation?.kit==='b_crocodile'?dyn.signatureArticulation:null;
    if(nativeCroc){crocFloor=Infinity;crocPads.fill(Infinity);crocPoints.upper.length=crocPoints.lower.length=crocPoints.mace.length=crocPoints.shoulder.length=0;}
    const dragonAction=dyn.signatureArticulation?.kit==='i_dragonfly'?dyn.signatureArticulation:null;
    if(dragonAction){dragonAnchors.clear();dragonVertices.length=0;dragonFloor=Infinity;}
    const nativeTri=activeCharacterId==='j_triceratops';
    const triAction=nativeTri&&dyn.signatureArticulation?.kit==='j_triceratops'?dyn.signatureArticulation:null;
    if(nativeTri){triPoints.horn.length=triPoints.plate.length=triPoints.drill.length=0;triPads.fill(Infinity);triFloor=Infinity;}
    const jellyAction=dyn.signatureArticulation?.kit==='m_jellyfish'?dyn.signatureArticulation:null;
    if(nativeMedusa)jellyPoints.leftLeft.length=jellyPoints.rightRight.length=jellyPoints.ring.length=0;
    const chameleonAction=dyn.signatureArticulation?.kit==='b_chameleon'?dyn.signatureArticulation:null;
    chameleonProbes.clear();chameleonVertices.length=0;chameleonFeet.fill(Infinity);chameleonFloor=Infinity;
    const elephantAction=dyn.signatureArticulation?.kit==='b_elephant'?dyn.signatureArticulation:null;
    elephantAnchors.clear();elephantBladeContact.length=0;elephantPads.fill(Infinity);elephantFloor=Infinity;
    const batAction=dyn.signatureArticulation?.kit==='b_bat'?dyn.signatureArticulation:null;
    batAnchors.clear();batFloor=Infinity;
    const scorpionAction=dyn.signatureArticulation?.kit==='b_scorpion'?dyn.signatureArticulation:null;
    scorpionAnchors.clear();scorpionPads.fill(Infinity);scorpionFloor=Infinity;
    const sharkAction=dyn.signatureArticulation?.kit==='b_shark'?dyn.signatureArticulation:null;
    sharkTouched.clear();sharkFloorY=Infinity;
    if(nativeZhu||nativePtera||nativeAllo||nativeDilo||nativePara||nativeAnkylo||nativeSpino||nativeRaptor||nativeBrachio||skyActor||inspectSilk||inspectGrim||inspectDev||superionAction||beeAction||opAction||nativeRoo||nativeTiger||nativePanda||nativeChimp||nativeCroc||dragonAction||nativeTri||probeFalconFloor||rhinoAction||sharkAction||scorpionAction||batAction||elephantAction||chameleonAction)root.updateWorldMatrix(true,false);
    stegoBladeTouched.fill(0);
    stegoFootTouched.fill(0);
    stegoForgeTouched.fill(0);
    stegoFootRobot=p>=.88;
    const stegoCommand=dyn.signatureArticulation;
    stegoLoaded=nativeStego&&p<.25&&stegoCommand?.kit==='j_stegosaurus'&&
      (!('move' in stegoCommand)||stegoCommand.move==='buckler'||stegoCommand.move==='drop'||stegoCommand.move==='ground');
    if(stegoLoaded){
      root.updateWorldMatrix(true,false);
      stegoInverse.copy(root.matrixWorld).invert();
      stegoUp.set(0,1,0).applyMatrix4(stegoInverse).sub(stegoWorld.set(0,0,0).applyMatrix4(stegoInverse));
      stegoLoadedMin.forEach((s,i)=>{s.y=Infinity;stegoLoadBanks[i].length=0;});
    }

    subAsmAccumPos.fill(0);
    subAsmCounts.fill(0);

    for (let bIdx = 0; bIdx < batches.length; bIdx++) {
      const batch = batches[bIdx];
      const arr = batch.mesh.instanceMatrix.array;
      const stressArr = batch.stressAttr.array as Float32Array;
      const subAsmIds = batch.subAsmIds;
      const prevPosArr = batch.prevPartPos;
      const parts = batch.parts;

      for (let i = 0; i < parts.length; i++) {
        const spec = parts[i];
        const legacyMedusaFront=nativeMedusa&&spec.name.startsWith('MedusaStingerTentacle_')&&spec.beastAnim?.limbIndex===0;
        const legacyMedusaCuff=nativeMedusa&&spec.name.startsWith('MedusaOralWhipArm_');
        let localT = 0;
        if(activeCharacterId==='optimus'){localT=sampleOptimusTransform(spec,p,posePos,poseRot);}
        else if(activeCharacterId==='spider'){localT=sampleSpiderTransform(spec,p,posePos,poseRot);}
        else if(nativeRoo){localT=foldRoo(spec,p,posePos,poseRot);if(rooPose)articulateRoo(spec.name,rooPose,posePos,poseRot);}
        else if(nativeTiger){localT=foldTiger(spec,p,posePos,poseRot);if(tigerPose)animateTigerPart(spec,tigerPose,posePos,poseRot);}
        else if(nativePanda){localT=foldPanda(spec,p,posePos,poseRot);if(pandaPose)animatePandaPart(spec,pandaPose,p,posePos,poseRot);}
        else if(nativeChimp){localT=foldChimp(spec,p,posePos,poseRot);}
        else if(nativeCroc&&(p>0&&p<1||crocAction?.foldMix!==undefined)){localT=foldCroc(spec,p,posePos,poseRot);}
        else if(nativeStego){localT=foldStego(spec,p,posePos,poseRot);}
        else if(nativeMedusa){localT=foldMedusa(spec,p,posePos,poseRot);}
        else if(nativeCrab){localT=foldCrabRole(spec,p,posePos,poseRot);}
        else if(nativeOct){localT=foldOctopus(spec,p,posePos,poseRot);}
        else if(nativeZhu){localT=foldZhu(spec,p,posePos,poseRot);}
        else if(nativePtera){localT=foldPtera(spec,p,posePos,poseRot);}
        else if(nativeAllo){localT=foldAllo(spec,p,posePos,poseRot);}
        else if(nativeDilo){localT=foldDilo(spec,p,posePos,poseRot);}
        else if(nativePara){localT=foldParasaur(spec,p,posePos,poseRot);}
        else if(nativeAnkylo){localT=foldAnkylo(spec,p,posePos,poseRot);}
        else if(nativeSpino){localT=foldSpino(spec,p,posePos,poseRot);}
        else if(activeCharacterId==='j_brachiosaurus'){
          localT=sampleBrachioFold(spec,p,posePos,poseRot);
        } else if (activeCharacterId==='skydragon') {
          // 3-stage reversible serpentine sovereign fold (Stage 1: rise/coil spine -> Stage 2: split head/fan 6 wings/tassets -> Stage 3: draw twin curved blades)
          localT=evaluateSkyDragonSovereignFoldInPlace(spec,p,posePos,poseRot);
        } else if (
          activeCharacterId==='b_cheetah' ||
          activeCharacterId==='bumblebee' ||
          activeCharacterId==='superion' ||
          activeCharacterId==='sh_baihu' ||
          activeCharacterId==='j_velociraptor'
        ) {
          // Futurist liquid-metal sculptures (#07-#11): authored smooth reversible SE(3) fold without Cannon chassis explosion
          localT=evaluateConservedPartPoseInPlace(spec,p,posePos,poseRot).localT;
          if (p > 0 && p < 1) {
            const sMid = Math.sin(Math.PI * p);
            const midLift =
              activeCharacterId === 'b_cheetah' ? 0.24 :
              activeCharacterId === 'sh_baihu' ? 0.30 :
              activeCharacterId === 'j_velociraptor' ? 0.18 :
              activeCharacterId === 'bumblebee' ? 0.16 : 0.14;
            posePos[1] += midLift * sMid * sMid;
          }
        } else if(nativeRaptor){localT=sampleRaptorFold(spec,p,posePos,poseRot);} else if (useCurlNoise) {
          localT = evaluateCurlNoisePartPoseInPlace(spec, p, dyn.elapsedSec, posePos, poseRot);
        } else {
          localT = evaluateCannonConstrainedPartPoseInPlace(
            spec,
            p,
            cannonState,
            posePos,
            poseRot
          ).localT;
        }

        if(nativeTri&&p>.83&&p<1){
          // Generic transition pre-twists the right boot to a positive Z even at .9996,
          // then discontinuously substitutes the actual braced stance at p=1.
          // Seat the existing assembly gradually into its literal registered endpoint.
          const seat=THREE.MathUtils.smoothstep(p,.83,.991);
          for(const axis of [0,1,2] as const)posePos[axis]=THREE.MathUtils.lerp(posePos[axis],spec.mechaPos[axis],seat);
          scratchQuat.setFromEuler(scratchEuler.set(...poseRot,'XYZ'));
          signatureQuat.setFromEuler(signatureEuler.set(...spec.mechaRot,'XYZ'));
          scratchEuler.setFromQuaternion(scratchQuat.slerp(signatureQuat,seat),'XYZ');
          poseRot[0]=scratchEuler.x;poseRot[1]=scratchEuler.y;poseRot[2]=scratchEuler.z;
        }

        let px = posePos[0];
        let py = posePos[1] + dragonHoverBob;
        let pz = posePos[2];
        let rx = poseRot[0];
        let ry = poseRot[1];
        let rz = poseRot[2];

        // 1. Biomechanical Animal / Dinosaur Locomotion Engine (13 Zoological Gait Families + Mechatronic Pulse!)
        if (spec.beastAnim && truckBlend > 0.004 && !nativeRoo && !nativeTiger && !nativePanda && !nativeChimp && !nativeBrachio && !nativeRaptor && !nativeSpino && !nativeAnkylo && !nativePara && !nativeDilo && !nativeAllo && !nativePtera && !nativeZhu && !nativeOct && !nativeCrab && (!nativeStego||p<.25) && (!nativeMedusa||legacyMedusaFront&&p<.25)) {
          const own=dyn.signatureArticulation;
          const authoredCrab=activeCharacterId==='m_crab'&&own?.kit==='m_crab'&&'move' in own;
          const anchored=nativeCroc?1:triAction?triAction.foldMix??1:activeCharacterId==='skydragon'||((activeCharacterId==='b_cheetah'||activeCharacterId==='sh_baihu')&&Math.abs(travelMeters)<1e-3&&dyn.elapsedSec<1e-3)||inspectSilk||inspectGrim||authoredCrab||dragonAction||falconAction||rhinoAction||sharkAction||scorpionAction||batAction||elephantAction||chameleonAction?1:activeCharacterId==='j_stegosaurus'&&own?.kit==='j_stegosaurus'&&'move' in own&&
            (spec.beastAnim.role==='foreleg'||spec.beastAnim.role==='hindleg') ? own.control : 0;
          const bpPose = evaluateBeastPartPose(
            spec.beastAnim,
            px,
            py,
            pz,
            rx,
            ry,
            rz,
            dyn.elapsedSec,
            travelMeters,
            dyn.steerAngleRad,
            truckBlend*(1-anchored)*(legacyMedusaFront||nativeStego?1-THREE.MathUtils.smoothstep(p,0,.24):1)
          );
          px = bpPose.pos[0];
          py = bpPose.pos[1];
          pz = bpPose.pos[2];
          rx = bpPose.rot[0];
          ry = bpPose.rot[1];
          rz = bpPose.rot[2];

          if (bionicBeastPulse > 0.01 && !spec.isExteriorArmor) {
            // Smooth coherent low-frequency breathing harmonic (zero 15 rad/s random-ID twitching!)
            const phaseSeg = spec.beastAnim.segU * 2.2;
            const servoOsc = Math.sin(dyn.elapsedSec * 2.4 - phaseSeg) * bionicBeastPulse;
            py += servoOsc * 0.005;
            pz += bionicBeastPulse * 0.005;
          }
        }

        // 2. Mechanical Wheel / Turbine / Gear / Jaw / Barrel Spin Roles
        if (spec.spinRole === 'wheel') {
          rx += activeCharacterId === 'bumblebee' ? dyn.wheelSpinRad * truckBlend : dyn.wheelSpinRad;
          if (spec.truckPos[2] > 1.0 && truckBlend > 0.01) {
            ry += dyn.steerAngleRad * truckBlend;
          }
        } else if (spec.spinRole === 'dino_jaw' && !spec.beastAnim && truckBlend > 0.005) {
          const chomp = (0.25 + 0.75 * Math.abs(Math.sin(dyn.elapsedSec * 2.25))) * truckBlend;
          rx += chomp * 0.28;
          py -= chomp * 0.12;
        } else if (spec.spinRole === 'dino_tail' && !spec.beastAnim && truckBlend > 0.005) {
          const tailDist = Math.max(0, -spec.truckPos[2] - 0.8);
          const sway = Math.sin(dyn.elapsedSec * 3.1 - tailDist * 0.85) * 0.22 * truckBlend;
          px += sway * (0.18 + tailDist * 0.28);
          ry += sway * 0.48;
        } else if (spec.spinRole === 'matrix_ring_outer') {
          rz += dyn.elapsedSec * 1.45 * matrixSpinMult;
        } else if (spec.spinRole === 'matrix_ring_inner') {
          rz -= dyn.elapsedSec * 2.35 * matrixSpinMult;
          ry += Math.sin(dyn.elapsedSec * 1.8 * matrixSpinMult) * (0.18 + matOverload * 0.24);
        } else if (spec.spinRole === 'gear') {
          rz += (spec.id % 2 === 0 ? 1 : -1) * (p * 12.0 + dyn.elapsedSec * 1.6);
        } else if (spec.spinRole === 'cannon_barrel') {
          rz += dyn.elapsedSec * 2.2 * mechaBlend + cb.barrelSpinBoost * 0.45;
        }

        // 2B. Bespoke Classic-7 Live Alt & Mecha Micro-Dynamics (Zero-GC in-place!)
        classicLiveScratch.pos[0] = px;
        classicLiveScratch.pos[1] = py;
        classicLiveScratch.pos[2] = pz;
        classicLiveScratch.rot[0] = rx;
        classicLiveScratch.rot[1] = ry;
        classicLiveScratch.rot[2] = rz;
        if(!authoredHeroTransform&&!superionAction&&activeCharacterId!=='skydragon'&&activeCharacterId!=='bumblebee'&&activeCharacterId!=='superion'&&activeCharacterId!=='devastator'&&!inspectGrim&&!inspectSilk)applyClassicPartLiveDynamicsInPlace(
          activeCharacterId,
          spec,
          p,
          truckBlend,
          mechaBlend,
          dyn.elapsedSec,
          dyn.wheelSpinRad,
          dyn.steerAngleRad,
          classicLiveScratch
        );
        if(!nativeStego&&!nativeMedusa&&!nativeCrab&&!nativeOct&&!nativeZhu&&!nativePtera&&!nativeAllo&&!nativeDilo&&!nativePara&&!nativeAnkylo&&!nativeSpino&&!nativeBrachio&&!nativeRaptor)applyJurassicPartLiveDynamicsInPlace(
          activeCharacterId,
          spec,
          p,
          truckBlend,
          mechaBlend,
          dyn.elapsedSec,
          dyn.wheelSpinRad,
          dyn.steerAngleRad,
          classicLiveScratch
        );
        if(!nativeTiger&&!nativePanda&&!nativeChimp)applyMammalPartLiveDynamicsInPlace(
          activeCharacterId,
          spec,
          p,
          truckBlend,
          mechaBlend,
          dyn.elapsedSec,
          dyn.wheelSpinRad,
          dyn.steerAngleRad,
          classicLiveScratch
        );
        applyArthropodPartLiveDynamicsInPlace(
          activeCharacterId,
          spec,
          p,
          truckBlend,
          mechaBlend,
          dyn.elapsedSec,
          dyn.wheelSpinRad,
          dyn.steerAngleRad,
          coatFlareBoost01,
          classicLiveScratch
        );
        if(!sharkAction)applyIconicAnimalPartLiveDynamicsInPlace(
          activeCharacterId,
          spec,
          p,
          truckBlend,
          mechaBlend,
          dyn.elapsedSec,
          classicLiveScratch
        );
        applyDeepSeaFivePartLiveDynamicsInPlace(
          activeCharacterId,
          spec,
          p,
          truckBlend,
          mechaBlend,
          dyn.elapsedSec,
          classicLiveScratch
        );
        applyAbyssalPackPartLiveDynamicsInPlace(
          activeCharacterId,
          spec,
          p,
          truckBlend,
          mechaBlend,
          dyn.elapsedSec,
          classicLiveScratch
        );
        applyInsectFivePartLiveDynamicsInPlace(
          activeCharacterId,
          spec,
          p,
          truckBlend,
          mechaBlend,
          dyn.elapsedSec,
          classicLiveScratch
        );
        if(activeCharacterId!=='sh_baihu')applyShanhaijingMythicPartLiveDynamicsInPlace(
          activeCharacterId,
          spec,
          p,
          truckBlend,
          mechaBlend,
          dyn.elapsedSec,
          classicLiveScratch
        );
        applyVanguardLegendPartLiveDynamicsInPlace(
          activeCharacterId,
          spec,
          p,
          truckBlend,
          mechaBlend,
          dyn.elapsedSec,
          classicLiveScratch
        );
        applyXenoAnomalyPartLiveDynamicsInPlace(
          activeCharacterId,
          spec,
          p,
          truckBlend,
          mechaBlend,
          dyn.elapsedSec,
          classicLiveScratch
        );
        applyEldritchCthulhuPartLiveDynamicsInPlace(
          activeCharacterId,
          spec,
          p,
          truckBlend,
          mechaBlend,
          dyn.elapsedSec,
          classicLiveScratch
        );
        applyUnindexedParadoxPartLiveDynamicsInPlace(
          activeCharacterId,
          spec,
          p,
          truckBlend,
          mechaBlend,
          dyn.elapsedSec,
          classicLiveScratch
        );
        if(!nativeRoo&&activeCharacterId!=='b_cheetah')applyWildFivePartLiveDynamicsInPlace(
          activeCharacterId,
          spec,
          p,
          truckBlend,
          mechaBlend,
          dyn.elapsedSec,
          classicLiveScratch
        );
        applyNightmareHorrorPartLiveDynamicsInPlace(
          activeCharacterId,
          spec,
          p,
          truckBlend,
          mechaBlend,
          dyn.elapsedSec,
          classicLiveScratch
        );
        applyAnomalyBehaviorOverlayInPlace(
          activeCharacterId,
          activeAnomalyBehaviorMode,
          activeAnomalyBehaviorIntensity,
          spec.id,
          dyn.elapsedSec,
          classicLiveScratch
        );
        px = classicLiveScratch.pos[0];
        py = classicLiveScratch.pos[1];
        pz = classicLiveScratch.pos[2];
        rx = classicLiveScratch.rot[0];
        ry = classicLiveScratch.rot[1];
        rz = classicLiveScratch.rot[2];

        // 2C. Coherent Hinged Sub-Assembly Folding during Transformation + Hierarchical FK/IK & Spring Dynamics
        if (flagshipFrame !== null && isFlagshipCharacter(activeCharacterId) && !sak &&
            !(activeCharacterId==='skydragon'&&isTransformingFrame) &&
            !(activeCharacterId==='bumblebee'&&isTransformingFrame)) {
          classicLiveScratch.pos[0] = px;
          classicLiveScratch.pos[1] = py;
          classicLiveScratch.pos[2] = pz;
          classicLiveScratch.rot[0] = rx;
          classicLiveScratch.rot[1] = ry;
          classicLiveScratch.rot[2] = rz;
          if (!useCurlNoise && p > 0.002 && p < 0.998) {
            applySubAssemblyHingeFoldingInPlace(
              activeCharacterId,
              spec.group,
              spec.limbBinding,
              p,
              classicLiveScratch.pos,
              classicLiveScratch.rot
            );
          }
          applyHierarchicalPartPoseInPlace(
            activeCharacterId,
            spec.name,
            spec.limbBinding,
            mechaBlend,
            flagshipFrame,
            flagshipDynamics.cmd,
            classicLiveScratch.pos,
            classicLiveScratch.rot
          );
          px = classicLiveScratch.pos[0];
          py = classicLiveScratch.pos[1];
          pz = classicLiveScratch.pos[2];
          rx = classicLiveScratch.rot[0];
          ry = classicLiveScratch.rot[1];
          rz = classicLiveScratch.rot[2];
          scratchEuler.set(rx, ry, rz);
          scratchQuat.setFromEuler(scratchEuler);
        } else if (mechaBlend > 0.001 && activeCharacterId!=='superion' && activeCharacterId!=='sh_baihu' && !nativeBrachio && !nativeRaptor && !nativeSpino && !nativeAnkylo && !nativePara && !nativeDilo && !nativeAllo && !nativePtera && !nativeZhu && !nativeOct && !nativeCrab && !nativeStego && (!nativeMedusa||legacyMedusaCuff&&p>=.88)) {
          const bind = spec.limbBinding;
          const isUpperBody =
            bind === 'torso' ||
            bind === 'head' ||
            bind === 'arm_l' ||
            bind === 'forearm_l' ||
            bind === 'arm_r' ||
            bind === 'forearm_r';

          // Apply 9 distinct biomechanical Mecha locomotion archetypes (zero generic two-leg swing!)
          if (!sak) {
            classicLiveScratch.pos[0] = px;
            classicLiveScratch.pos[1] = py;
            classicLiveScratch.pos[2] = pz;
            classicLiveScratch.rot[0] = rx;
            classicLiveScratch.rot[1] = ry;
            classicLiveScratch.rot[2] = rz;
            applyMechaArchetypePartPoseInPlace(
              activeCharacterId,
              spec,
              dyn.elapsedSec,
              dyn.walkPhaseRad,
              dyn.walkAmplitude,
              dyn.steerAngleRad,
              mechaBlend*(legacyMedusaCuff?THREE.MathUtils.smoothstep(p,.88,1):1),
              classicLiveScratch
            );
            px = classicLiveScratch.pos[0];
            py = classicLiveScratch.pos[1];
            pz = classicLiveScratch.pos[2];
            rx = classicLiveScratch.rot[0];
            ry = classicLiveScratch.rot[1];
            rz = classicLiveScratch.rot[2];
          }

          if (bind === 'torso' || bind === 'head') {
            py +=
              (sak ? breatheY + Math.abs(strideSin) * 0.05 : 0) -
              slamCrouch * 0.92 -
              slamKneeSplit * 0.48;
            pz += slamCrouch * 0.18 + jetBoost * 0.18 + breatheWave038 * 0.012 * mechaBlend;
            rx += jetBoost * 0.14 - matOverload * 0.14;

            // Optimus Prime Physical Chest-Matrix Gullwing Door Hinge (`星核开胸`!)
            if (
              sak &&
              sak.chestWindowOpenRad > 0.004 &&
              (spec.name.startsWith('WindshieldPane_') ||
                spec.name.startsWith('ChestFrameUpper_') ||
                spec.name.startsWith('ChestFrameLower_') ||
                spec.name.startsWith('SplitChromeEyebrowVisor_') ||
                spec.name.startsWith('WindshieldWiper'))
            ) {
              const sideSign = px >= 0 ? 1 : -1;
              const hingeX = sideSign * 0.90;
              const hingeZ = 0.44;
              const theta = sideSign * sak.chestWindowOpenRad * mechaBlend;
              const cosT = Math.cos(theta);
              const sinT = Math.sin(theta);
              const dx = px - hingeX;
              const dz = pz - hingeZ;
              px = hingeX + dx * cosT + dz * sinT;
              pz = hingeZ - dx * sinT + dz * cosT;
              ry += theta;
            } else if (matOverload > 0.01 && spec.group === 'windshield_matrix' && spec.isExteriorArmor) {
              const sideSign = Math.sign(px) || 1;
              px += sideSign * 0.24 * matOverload;
              pz += 0.14 * matOverload;
              ry -= sideSign * 0.42 * matOverload;
            }
            if (
              (jetBoost > 0.01 || slamKneeSplit > 0.05) &&
              (spec.name.startsWith('FlameCabDoorWingFeather_') ||
                spec.name.startsWith('BeeWing') ||
                spec.name.startsWith('DragonWing') ||
                spec.name.startsWith('SpiderLeg'))
            ) {
              const flare = Math.max(jetBoost, slamKneeSplit * 0.85);
              const sideSign = Math.sign(px) || 1;
              px += sideSign * 0.26 * flare;
              py += 0.16 * flare;
              rz -= sideSign * 0.26 * flare;
            }
            if (bind === 'head') {
              if (sak) {
                ry += sak.headYawRad * mechaBlend;
                rx += sak.headPitchRad * mechaBlend;
                rz += sak.headRollRad * mechaBlend;
              } else {
                ry += headScan35s * 0.45 - waistYaw * 0.65 + skillHeadYaw;
                rx -= matOverload * 0.18 + waistPitch * 0.88;
              }
            }
          } else if (bind === 'arm_l' || bind === 'forearm_l') {
            const foreMult = bind === 'forearm_l' ? 1.0 : 0.52;
            py +=
              (sak ? breatheY * 1.35 : 0) -
              slamCrouch * 0.86 -
              slamKneeSplit * 0.45 +
              slamLeftSweep * (bind === 'forearm_l' ? 0.62 : 0.28) +
              jetBoost * 0.22 +
              matOverload * 0.28 -
              cb.leftArmAimPitchRad * 0.52 * foreMult * mechaBlend;
            px -=
              matOverload * (bind === 'forearm_l' ? 0.58 : 0.28) +
              slamLeftSweep * (bind === 'forearm_l' ? 0.72 : 0.36) -
              cb.leftArmAimYawRad * 0.75 * foreMult * mechaBlend +
              breatheWave038 * 0.014 * mechaBlend;
            pz +=
              (sak ? strideSin * 0.18 : 0) +
              jetBoost * 0.34 -
              matOverload * 0.22 -
              slamLeftSweep * (bind === 'forearm_l' ? 1.18 : 0.65) +
              cb.chargeLevel * 0.28 * foreMult * mechaBlend -
              effectiveCannonRecoil * 0.42 * foreMult +
              mc.leftArmCounterRad * 0.38 * foreMult * mechaBlend;
            rx +=
              cb.leftArmAimPitchRad * 0.88 * foreMult * mechaBlend +
              effectiveCannonRecoil * 0.32 * foreMult -
              slamLeftSweep * 0.92 * foreMult -
              jetBoost * 0.28 +
              matOverload * 0.22;
            ry +=
              cb.leftArmAimYawRad * 0.85 * foreMult * mechaBlend +
              mc.leftArmCounterRad * 0.35 * mechaBlend;
            rz += matOverload * 0.38 + slamLeftSweep * 0.38;
          } else if (bind === 'arm_r' || bind === 'forearm_r') {
            const crossX = slashFigure8 * (bind === 'forearm_r' ? -0.95 : -0.42) * slashEnv;
            const punchDown = Math.max(0, slamStrike);
            const skyCockUp = Math.max(0, -slamStrike);
            py +=
              (sak ? breatheY * 1.35 : 0) +
              slashEnv * 0.46 -
              slamCrouch * 0.95 -
              slamKneeSplit * 0.52 -
              punchDown * (bind === 'forearm_r' ? 1.68 : 0.86) +
              skyCockUp * (bind === 'forearm_r' ? 1.35 : 0.72) +
              matOverload * 0.28;
            px +=
              crossX -
              punchDown * (bind === 'forearm_r' ? 0.52 : 0.22) +
              matOverload * (bind === 'forearm_r' ? 0.58 : 0.28) +
              breatheWave038 * 0.014 * mechaBlend;
            pz -=
              (sak ? strideSin * 0.18 : 0) -
              slashEnv * 0.68 -
              punchDown * (bind === 'forearm_r' ? 0.48 : 0.24) +
              matOverload * 0.22;
            rx -=
              slashEnv * (bind === 'forearm_r' ? 1.32 : 0.72) +
              punchDown * (bind === 'forearm_r' ? 0.72 : 0.38) -
              skyCockUp * 0.95;
            rz -= slashFigure8 * 0.62 * slashEnv + matOverload * 0.38;
            ry += slashFigure8 * 0.52 * slashEnv;
          } else if (bind === 'leg_l' || bind === 'shin_l') {
            if (sak) {
              const isShin = bind === 'shin_l';
              pz +=
                sak.legLSplitZ * (isShin ? 1.0 : 0.62) * mechaBlend +
                (isShin ? Math.sin(sak.shinLKneeRad) * -0.42 * mechaBlend : 0);
              px -= 0.06 * mechaBlend;
              const tuckLift = Math.max(0, -sak.legLPitchRad) * (isShin ? 0.78 : 0.42) * mechaBlend;
              const crouchDrop = slamCrouch * (isShin ? 0.20 : 0.68);
              py = Math.max(0.0, py + tuckLift - crouchDrop);
              rx +=
                (sak.legLPitchRad + (isShin ? sak.shinLKneeRad : 0)) * mechaBlend;
              rz += sak.legLRollRad * (isShin ? 0.6 : 1.0) * mechaBlend;
              ry += sak.pelvisYawRad * 0.5 * mechaBlend;
            } else {
              pz +=
                -combatLegSplitZ * (bind === 'shin_l' ? 0.95 : 0.52) -
                jetBoost * (bind === 'shin_l' ? 0.34 : 0.16) -
                slamKneeSplit * (bind === 'shin_l' ? 1.08 : 0.62);
              px -= slamKneeSplit * 0.18;
              const crouchDrop =
                (bind === 'leg_l' ? slamCrouch * 0.68 : slamCrouch * 0.18) +
                slamKneeSplit * (bind === 'leg_l' ? 0.76 : 0.38);
              py = Math.max(0.0, py - crouchDrop);
              rx +=
                slamCrouch * (bind === 'leg_l' ? -0.35 : 0.32) +
                slamKneeSplit * (bind === 'leg_l' ? 0.48 : 0.92) +
                combatLegSplitZ * 0.32 +
                jetBoost * 0.22;
            }
          } else if (bind === 'leg_r' || bind === 'shin_r') {
            if (sak) {
              const isShin = bind === 'shin_r';
              pz +=
                sak.legRSplitZ * (isShin ? 1.0 : 0.62) * mechaBlend +
                (isShin ? Math.sin(sak.shinRKneeRad) * -0.42 * mechaBlend : 0);
              px += 0.06 * mechaBlend;
              const tuckLift = Math.max(0, -sak.legRPitchRad) * (isShin ? 0.72 : 0.38) * mechaBlend;
              const crouchDrop = slamCrouch * (isShin ? 0.16 : 0.62);
              py = Math.max(0.0, py + tuckLift - crouchDrop);
              rx +=
                (sak.legRPitchRad + (isShin ? sak.shinRKneeRad : 0)) * mechaBlend;
              rz += sak.legRRollRad * (isShin ? 0.6 : 1.0) * mechaBlend;
              ry += sak.pelvisYawRad * 0.5 * mechaBlend;
            } else {
              pz -=
                -combatLegSplitZ * (bind === 'shin_r' ? 1.05 : 0.58) +
                jetBoost * (bind === 'shin_r' ? 0.22 : 0.10) -
                slamKneeSplit * (bind === 'shin_r' ? 0.82 : 0.54);
              px += slamKneeSplit * 0.28;
              const crouchDrop =
                (bind === 'leg_r' ? slamCrouch * 0.62 : slamCrouch * 0.14) +
                slamKneeSplit * (bind === 'leg_r' ? 0.68 : 0.12);
              py = Math.max(0.0, py - crouchDrop);
              rx +=
                slamCrouch * (bind === 'leg_r' ? 0.32 : -0.24) -
                slamKneeSplit * (bind === 'leg_r' ? 0.74 : -0.14) -
                combatLegSplitZ * 0.34 +
                jetBoost * 0.16;
            }
          }

          scratchEuler.set(rx, ry, rz);
          scratchQuat.setFromEuler(scratchEuler);

          // Left-Shoulder 3-Axis Quaternion Swing (Optimus Sakuga OR 32-Char C² Skill Pose)
          if (bind === 'arm_l' || bind === 'forearm_l') {
            const isFore = bind === 'forearm_l';
            if (sak) {
              const shX = -1.18;
              const shY = 4.78 - slamCrouch * 0.92;
              const shZ = 0.06;
              const lPitch =
                (sak.leftArmPitchRad * (isFore ? 0.92 : 0.68) +
                  (isFore ? sak.leftForearmFlexRad : 0)) *
                mechaBlend;
              const lYaw = sak.leftArmYawRad * (isFore ? 0.88 : 0.62) * mechaBlend;
              const lRoll = sak.leftArmRollRad * (isFore ? 0.75 : 0.48) * mechaBlend;
              leftArmSwingEuler.set(lPitch, lYaw, lRoll, 'YXZ');
              leftArmSwingQuat.setFromEuler(leftArmSwingEuler);
              relPivotVec.set(px - shX, py - shY, pz - shZ).applyQuaternion(leftArmSwingQuat);
              px = shX + relPivotVec.x;
              py = shY + relPivotVec.y;
              pz = shZ + relPivotVec.z;
              scratchQuat.premultiply(leftArmSwingQuat);
            } else if (Math.abs(skillLArmPitch) + Math.abs(skillLArmYaw) > 0.005) {
              const shX = -1.15;
              const shY = 4.55 - slamCrouch * 0.85;
              const shZ = 0.06;
              const lPitch = skillLArmPitch * (isFore ? 0.9 : 0.62);
              const lYaw = skillLArmYaw * (isFore ? 0.85 : 0.56);
              leftArmSwingEuler.set(lPitch, lYaw, 0, 'YXZ');
              leftArmSwingQuat.setFromEuler(leftArmSwingEuler);
              relPivotVec.set(px - shX, py - shY, pz - shZ).applyQuaternion(leftArmSwingQuat);
              px = shX + relPivotVec.x;
              py = shY + relPivotVec.y;
              pz = shZ + relPivotVec.z;
              scratchQuat.premultiply(leftArmSwingQuat);
            }
          }

          // Right-Shoulder 3-Axis Quaternion Swing (Optimus Sakuga OR Heavy Melee OR 32-Char C² Skill Pose)
          if (bind === 'arm_r' || bind === 'forearm_r') {
            const isFore = bind === 'forearm_r';
            if (sak) {
              const shX = 1.18;
              const shY = 4.78 - slamCrouch * 0.92;
              const shZ = 0.06;
              const rPitch =
                (sak.rightArmPitchRad * (isFore ? 0.95 : 0.70) +
                  (isFore ? sak.rightForearmFlexRad : 0)) *
                mechaBlend;
              const rYaw = sak.rightArmYawRad * (isFore ? 0.90 : 0.64) * mechaBlend;
              const rRoll = sak.rightArmRollRad * (isFore ? 0.78 : 0.48) * mechaBlend;
              armSwingEuler.set(rPitch, rYaw, rRoll, 'YXZ');
              armSwingQuat.setFromEuler(armSwingEuler);
              relPivotVec.set(px - shX, py - shY, pz - shZ).applyQuaternion(armSwingQuat);
              px = shX + relPivotVec.x;
              py = shY + relPivotVec.y;
              pz = shZ + relPivotVec.z + 0.28 * (isFore ? 1.0 : 0.55) * mechaBlend;
              scratchQuat.premultiply(armSwingQuat);
            } else if (mc.active || Math.abs(skillRArmPitch) + Math.abs(skillRArmYaw) > 0.005) {
              const foreMult = isFore ? 1.0 : 0.62;
              const shX = 1.18;
              const shY = 4.78 - slamCrouch * 0.92;
              const shZ = 0.06;
              const armPitch =
                mc.rightArmPitchRad * (isFore ? 0.86 : 0.58) * mechaBlend +
                skillRArmPitch * (isFore ? 0.58 : 0.38);
              const armYaw =
                mc.rightArmYawRad * (isFore ? 0.82 : 0.54) * mechaBlend +
                skillRArmYaw * (isFore ? 0.55 : 0.36);
              const armRoll = mc.rightArmRollRad * (isFore ? 0.48 : 0.28) * mechaBlend;
              armSwingEuler.set(armPitch, armYaw, armRoll, 'YXZ');
              armSwingQuat.setFromEuler(armSwingEuler);
              relPivotVec.set(px - shX, py - shY, pz - shZ).applyQuaternion(armSwingQuat);
              px = shX + relPivotVec.x;
              py = shY + relPivotVec.y;
              pz = shZ + relPivotVec.z + (mc.active ? 0.34 * foreMult * mechaBlend : 0);
              scratchQuat.premultiply(armSwingQuat);
            }
          }

          if (isUpperBody && hasWaistTorsion) {
            const wyPivot = 3.15 - slamCrouch * 0.85 - slamKneeSplit * 0.55;
            relPivotVec.set(px, py - wyPivot, pz).applyQuaternion(waistTorsionQuat);
            px = relPivotVec.x;
            py = wyPivot + relPivotVec.y;
            pz = relPivotVec.z;
            scratchQuat.premultiply(waistTorsionQuat);
          }
        } else {
          scratchEuler.set(rx, ry, rz);
          scratchQuat.setFromEuler(scratchEuler);
        }

        if(nativeTri){
          const mech=THREE.MathUtils.smoothstep(p,.67,.92);
          const collar=triFixedJointOffset(spec,mech,p);
          if(collar){px+=collar[0];py+=collar[1];pz+=collar[2];}
        }

        // The two authored folds own their complete carrier pose. Generic live vibration,
        // Cannon/FK hinges, humanoid fallback motion and per-part lag must not compound it.
        // Native endpoint combat articulation is applied immediately after this base pose.
        if(authoredHeroTransform){
          px=posePos[0];py=posePos[1];pz=posePos[2];
          rx=poseRot[0];ry=poseRot[1];rz=poseRot[2];
          if(activeCharacterId==='optimus'&&p<=.000001&&spec.spinRole==='wheel'){
            rx+=dyn.wheelSpinRad;
            if(spec.name.includes('FrontSteer'))ry+=dyn.steerAngleRad;
          }
          scratchQuat.setFromEuler(scratchEuler.set(rx,ry,rz,'XYZ'));
        }
        const action=dyn.signatureArticulation;
        if(zhuAction&&(zhuAction.form==='robot'?p>=.88:p<.25)){
          zhuP[0]=px;zhuP[1]=py;zhuP[2]=pz;zhuR[0]=rx;zhuR[1]=ry;zhuR[2]=rz;
          articulateZhu(spec.name,zhuP,zhuR,zhuAction);[px,py,pz]=zhuP;
          scratchQuat.setFromEuler(scratchEuler.set(...zhuR));
        }
        if (action && action.kit!=='b_kangaroo' && action.kit!=='b_tiger' && action.kit!=='b_panda' && action.kit!=='sh_zhuque' && action.kit===activeCharacterId &&
            (!authoredHeroTransform||((action.kit==='optimus'||action.kit==='spider')&&(action.form==='robot'?p>=.999999:p<=.000001))) &&
            ((action.kit==='j_pteranodon'||action.kit==='j_allosaurus'||action.kit==='j_dilophosaurus'||action.kit==='j_parasaurolophus'||action.kit==='j_ankylosaurus'||action.kit==='j_spinosaurus'||action.kit==='j_velociraptor'||action.kit==='j_brachiosaurus'||action.kit==='skydragon'||action.kit==='spider'||action.kit==='grimlock'||action.kit==='devastator'||action.kit==='superion'||action.kit==='bumblebee'||action.kit==='optimus'||action.kit==='b_crocodile'||action.kit==='b_chimp'||action.kit==='i_dragonfly'||action.kit==='cyber_falcon'||action.kit==='b_rhino'||action.kit==='b_shark'||action.kit==='b_scorpion'||action.kit==='b_bat'||action.kit==='b_elephant'||action.kit==='b_chameleon'||action.kit==='m_jellyfish'||action.kit==='j_triceratops')?(action.form==='robot'?p>=.88:p<.25):
              action.kit==='m_crab'?(action.form==='vehicle'?p<.25:p>=.88):(action.kit==='j_stegosaurus'||action.kit==='m_octopus')&&'move' in action?(action.form==='robot'?p>=.88:p<.25):action.kit==='m_octopus'&&action.form==='robot'?p>=.88:p<.25) &&
            applySignatureArticulationPart(action,spec,px,py,pz,signatureDelta)) {
          const foldedStance=chimpAction?.foldMix??crocAction?.foldMix??triAction?.foldMix;
          if(foldedStance!==undefined){
            const w=foldedStance;
            px+=w*(signatureDelta.x-px);py+=w*(signatureDelta.y-py);pz+=w*(signatureDelta.z-pz);
            signatureEuler.set(w*signatureDelta.rx,w*signatureDelta.ry,w*signatureDelta.rz,'YXZ');
          }else{
            px=signatureDelta.x;py=signatureDelta.y;pz=signatureDelta.z;
            signatureEuler.set(signatureDelta.rx,signatureDelta.ry,signatureDelta.rz,'YXZ');
          }
          signatureQuat.setFromEuler(signatureEuler);
          scratchQuat.premultiply(signatureQuat);
        }

        // Interactive Raycast Click Damped Harmonic Spring Impulse!
        const imp = clickImpulseByGlobalId[spec.id];
        if (imp > 0.002 && !authoredHeroTransform) {
          const osc = Math.sin(dyn.elapsedSec * 44.0 + spec.id) * 0.095 * imp;
          const radOut = Math.hypot(px, pz) || 1;
          px += (px / radOut) * osc;
          py += osc * 0.45;
          pz += (pz / radOut) * osc + osc * 0.25;
          clickImpulseByGlobalId[spec.id] = imp * impulseDecay;
        }

        // Tricera foot chains may extend below the actor-local origin while the independently
        // measured world-space hull and soles remain above the arena floor.
        const minAllowedY =
          rooPose&&(rooPad(spec.name,rooPose.form)>=0||spec.name.startsWith('RooTripodTail_'))?-.63*(rooPose.fold??1):
          tigerPose&&tigerPad(spec,tigerPose.form)>=0?-.38:
          pandaPose&&pandaPad(spec,pandaPose.form)>=0?-.38:
          silkAction&&silkPad(spec,silkAction.form)>=0?-.66:
          grimAction&&grimPad(spec)>=0?-.59:
          beeAction?.form==='robot'&&beePad(spec,'robot')>=0?-.45:
          chimpAction&&chimpSupportPart(spec,chimpAction.form)>=0?-.76*(chimpAction.foldMix??1):
          crocAction&&crocPad(spec,crocAction.form)>=0?-.49:
          triAction&&triFootSlot(spec,triAction.form)>=0?-.63*(triAction.foldMix??1):
          slamKneeSplit > 0.25 && (spec.limbBinding === 'arm_r' || spec.limbBinding === 'forearm_r')
            ? -0.36 * slamKneeSplit
            : 0.0;
        if(!authoredHeroTransform)py = Math.max(minAllowedY, py);

        // Finite-difference part velocity & multibody kinetic / angular momentum / FEA stress
        const p3 = i * 3;
        let vx = 0;
        let vy = 0;
        let vz = 0;
        if (hasPrevPositions) {
          vx = (px - prevPosArr[p3]) * invDt;
          vy = (py - prevPosArr[p3 + 1]) * invDt;
          vz = (pz - prevPosArr[p3 + 2]) * invDt;
        }
        prevPosArr[p3] = px;
        prevPosArr[p3 + 1] = py;
        prevPosArr[p3 + 2] = pz;

        const faceVolumeFactor = (spec.geoKind.startsWith('sculpted')||spec.geoKind==='rooSoleRail'||spec.geoKind==='rooLeafFin') ? SCULPTED_FACE_UNIT ** 3 : 1;
        const volMass = spec.baseScale[0] * spec.baseScale[1] * spec.baseScale[2] * 38.0 * faceVolumeFactor; // kg per armored alloy unit
        totalMass += volMass;
        sumMassX += px * volMass;
        sumMassY += py * volMass;
        sumMassZ += pz * volMass;

        const speedSq = vx * vx + vy * vy + vz * vz;
        sumKineticJ += 0.5 * volMass * Math.min(speedSq, 900.0);

        // r x (m v) about ground origin
        angMomX += volMass * (py * vz - pz * vy);
        angMomY += volMass * (pz * vx - px * vz);
        angMomZ += volMass * (px * vy - py * vx);

        if (px - 0.25 < minX) minX = px - 0.25;
        if (py < minY) minY = py;
        if (pz - 0.25 < minZ) minZ = pz - 0.25;
        if (px + 0.25 > maxX) maxX = px + 0.25;
        if (py + 0.30 > maxY) maxY = py + 0.30;
        if (pz + 0.25 > maxZ) maxZ = pz + 0.25;

        const subId = subAsmIds[i];
        subAsmAccumPos[subId * 3] += px;
        subAsmAccumPos[subId * 3 + 1] += py;
        subAsmAccumPos[subId * 3 + 2] += pz;
        subAsmCounts[subId]++;

        const stressMpa = computePartVonMisesStressMpa(
          spec,
          subId as SubAssembly14Id,
          localT,
          p,
          dpDtAbs + stuntIntensity * 0.65,
          imp
        );
        const clampedStress = stressMpa > 850 ? 850 : stressMpa;
        stressMpaByGlobalId[spec.id] = clampedStress;
        if (clampedStress > peakStress) peakStress = clampedStress;

        // Negative sign encodes GPU raycast hover highlight with zero extra attributes!
        stressArr[i] = spec.id === hoveredGlobalPartId ? -clampedStress : clampedStress;

        scratchPos.set(px, py, pz);
        const rigidCrabSupport=action?.kit==='m_crab'&&'move' in action&&action.move==='pivot'&&
          ((p<.25&&spec.name.startsWith('CrabWalkingLeg_')&&(spec.beastAnim?.segU??0)>.82)||
           (p>=.88&&spec.name.startsWith('CrabFortressLeg_')&&Number(spec.name.slice(spec.name.lastIndexOf('_')+1))>=120));
        // The planted column system already interpolates swing. A second temporal filter causes
        // named soles to creep behind their world points even though their vertical plane is correct.
        const rigidElephantColumn=action?.kit==='b_elephant'&&spec.name.startsWith('ElephantPillarLeg_')&&
          (p<.25||p>=.88);
        // Per-part temporal Vector3 Lerp & shortest-arc Quaternion Slerp filter (zero-GC!)
        partSmoother.smoothPartPoseInPlace(
          spec.id,
          scratchPos,
          scratchQuat,
          snapSmoothFrame||authoredHeroTransform||activeCharacterId==='skydragon'||activeCharacterId==='b_cheetah'||activeCharacterId==='bumblebee'||activeCharacterId==='superion'||activeCharacterId==='sh_baihu'||nativeRoo||nativeTiger||nativePanda||nativeStego||nativeMedusa||nativeCrab||nativeOct||nativeZhu||nativePtera||nativeAllo||nativeDilo||nativePara||nativeAnkylo||nativeSpino||nativeRaptor||nativeBrachio||!!silkAction&&(silkPad(spec,silkAction.form)>=0||
            silkAction.form==='beast'&&spec.beastAnim?.role==='leg')||!!grimAction&&grimPad(spec)>=0||!!devAction&&devPad(spec,devAction.form)>=0||!!beeAction&&beePad(spec,beeAction.form)>=0||!!opAction&&opSole(spec,opAction.form)>=0||rigidCrabSupport||rigidElephantColumn||!!chimpAction&&chimpSupportPart(spec,chimpAction.form)>=0||!!crocAction&&crocPad(spec,crocAction.form)>=0||!!triAction&&(triAction.foldMix??1)>.86&&triFootSlot(spec,triAction.form)>=0||
            (!!chameleonAction&&(spec.name.startsWith('ChameleonClampLeg_')||
              p<.25&&spec.name.startsWith('ChameleonTongueWhip_'))),
          scratchPos,
          scratchQuat
        );
        const armShape=spec.beastAnim;
        // Present for neutral beast framing as well as for live cast collision.
        if (activeCharacterId==='m_octopus'&&armShape?.role==='tail' && (p<.25 ||
            p>=.88)) {
          const support=spec.group==='chassis_legs_wings';
          const segment=Math.round(armShape.segU*(support?144:104));
          const sample=segment===(support?53:44)?0 : segment===(support?89:63)?1
            : segment===(support?123:81)?2 : segment===(support?144:103)?3 : -1;
          const arm=(armShape.side>0?2:0)+armShape.limbIndex+(support?2:0);
          if(sample>=0&&(support?arm>=4&&arm<8:spec.group==='grille_abdomen'&&arm>=0&&arm<4)) {
            octopusSamples[arm][sample].copy(scratchPos);
            octopusContactTouched[arm*4+sample]=1;
          }
        }
        if((p>=.88||p<.25&&action?.kit==='m_crab'&&!('move' in action)&&action.form==='vehicle') && activeCharacterId==='m_crab' && armShape?.role==='pincer' && spec.group==='smokestack_shoulders') {
          // The actual upper and lower distal fingers, not the weapon mounts.
          const index=Math.round(armShape.segU*239)-96;
          if(index===134||index===135) {
            const sample=(armShape.side>0?2:0)+(index-134);
            crabJawSamples[sample].copy(scratchPos);
            crabJawTouched[sample]=1;
            if(p<.25&&action?.kit==='m_crab'&&!('move' in action)&&action.slot==='T')crabBeastTipActive=true;
          }
        }
        if (activeFaceTrim && spec.id === activeFaceTrim.endpoint.attachmentId) {
          const amount = activeFaceTrim === altFaceTrim ? altDetailAmount : robotDetailAmount;
          activeFaceTrim.group.position.copy(scratchPos);
          activeFaceTrim.group.quaternion.copy(scratchQuat).multiply(activeFaceTrim.inverseRestRotation);
          activeFaceTrim.group.scale.setScalar(amount);
        }
        // Main geometry keeps its registered dimensions through fold and combat.
        scratchScale.set(...spec.baseScale);
        const octopusNozzle=activeCharacterId==='m_octopus' && action?.kit==='m_octopus' && 'move' in action &&
          action.move==='pressure'&&p>=.88&&spec.name===octNozzles[0];
        if(octopusNozzle&&action.aim){
          const aim=action.aim;
          octopusAimScratch.set(Math.sin(aim[0])*Math.cos(aim[1]),Math.sin(aim[1]),Math.cos(aim[0])*Math.cos(aim[1]));
          const posed=signatureQuat.setFromUnitVectors(octopusNozzleForward,octopusAimScratch);
          scratchQuat.slerp(posed,Math.min(1,action.siphon*1.25));
        }
        const crabNozzle=activeCharacterId==='m_crab'&&action?.kit==='m_crab'&&'move' in action&&
          action.move==='pins'&&p>=.88&&spec.name==='CrabSiegePincerJaw_L_84'&&spec.spinRole==='cannon_barrel';
        if(crabNozzle&&action.aim){
          const aim=action.aim;
          octopusAimScratch.set(Math.sin(aim[0])*Math.cos(aim[1]),Math.sin(aim[1]),Math.cos(aim[0])*Math.cos(aim[1]));
          scratchQuat.slerp(signatureQuat.setFromUnitVectors(octopusNozzleForward,octopusAimScratch),Math.min(1,action.load*1.25));
        }
        if(chameleonAction?.form==='vehicle'&&p<.25&&spec.name.startsWith('ChameleonTongueWhip_')){
          const extension=chameleonAction.reach;
          const visibility=.14+.86*THREE.MathUtils.smoothstep(extension,0,.33);
          scratchScale.multiplyScalar(visibility);
        }
        scratchMat.compose(scratchPos, scratchQuat, scratchScale);
        if(nativeCrab){
          const g=batch.mesh.geometry;if(!g.boundingBox)g.computeBoundingBox();
          const side=spec.beastAnim?.side===-1?0:1,bank=spec.group==='smokestack_shoulders'?(spec.name.startsWith('CrabSiegePincerJaw_')?3:1)+side:
            spec.group==='grille_abdomen'?5+side:spec.group==='chassis_legs_wings'?7+side:0;
          crabCameraBounds[bank].union(crabBoxScratch.copy(g.boundingBox!).applyMatrix4(scratchMat));
          const vs=g.getAttribute('position');
          if(crabBoxScratch.min.y<crabMorphLow.y)for(let j=0;j<vs.count;j++){
            crabProbe.fromBufferAttribute(vs,j).applyMatrix4(scratchMat);
            if(crabProbe.y<crabMorphLow.y)crabMorphLow.copy(crabProbe);
          }
          if(crabBoxScratch.min.y<.70){
            const foot=p<.25?spec.name.match(/^CrabWalkingLeg_([LR])_([012])_(6[4-9])$/):p>=.88?spec.name.match(/^CrabFortressLeg_([LR])_([01])_(13[6-9]|14[0-4])$/):null;
            if(foot){
              const pt=crabPadPoints[(foot[1]==='L'?0:crabSlots/2)+Number(foot[2])],a=g.getAttribute('position');
              if(crabBoxScratch.min.y<pt.y)for(let j=0;j<a.count;j++){
                crabProbe.fromBufferAttribute(a,j).applyMatrix4(scratchMat);if(crabProbe.y<pt.y)pt.copy(crabProbe);
              }
            }
          }
        }
        if(nativeOct){
          const g=batch.mesh.geometry;
          if(!g.boundingBox)g.computeBoundingBox();
          octopusHull.union(octopusHullScratch.copy(g.boundingBox!).applyMatrix4(scratchMat));
          const arm=octArm(spec);
          if(arm>=0&&arm%4>=2&&(spec.beastAnim?.segU??0)>.72){
            const row=octopusPadRows[arm],attr=g.getAttribute('position');
            if(octopusHullScratch.min.y<row.low.y){
              for(let k=0;k<attr.count;k++){
                octopusPointScratch.fromBufferAttribute(attr,k).applyMatrix4(scratchMat);
                if(octopusPointScratch.y<row.low.y)row.low.copy(octopusPointScratch);
              }
            }
          }
        }
        if(activeCharacterId==='m_octopus'&&action?.kit==='m_octopus'&&'move' in action){
          if(action.move==='scrape'&&spec.name.startsWith('OctopusBioSuctionPod_')){
            const id=Number(spec.name.slice('OctopusBioSuctionPod_'.length));
            const slot=id===370||id===371?id-370:id===390||id===391?id-388:id===410||id===411?id-406:-1;
            if(slot>=0){octopusForgeAnchors[slot].set(0,0,.24).applyMatrix4(scratchMat);octopusForgeTouched[slot]=1;}
          }
          const flowSlot=action.move==='sonar'?(spec.name==='OctopusMantleShoulderFin_L_238'?8:spec.name==='OctopusMantleShoulderFin_R_239'?9:-1):
            action.move==='gyre'?(spec.name==='OctopusJetSiphon_330'?10:spec.name==='OctopusJetSiphon_331'?11:-1):-1;
          if(flowSlot>=0){octopusForgeAnchors[flowSlot].set(0,0,.20).applyMatrix4(scratchMat);octopusForgeTouched[flowSlot]=1;}
          if(octopusNozzle){
            octopusForgeAnchors[6].set(0,0,.062).applyMatrix4(scratchMat);
            octopusForgeAnchors[7].set(0,0,.60).applyMatrix4(scratchMat);
            octopusForgeTouched[6]=octopusForgeTouched[7]=1;
          }
        }
        if(inspectSilk){
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          const b=geo.boundingBox!,mat=silkMat.multiplyMatrices(root.matrixWorld,scratchMat),e=mat.elements;
          const lo=(f:number,a:number,b:number)=>f*(f>=0?a:b),hi=(f:number,a:number,b:number)=>f*(f<0?a:b);
          const min=e[13]+lo(e[1],b.min.x,b.max.x)+lo(e[5],b.min.y,b.max.y)+lo(e[9],b.min.z,b.max.z);
          const pad=silkAction?silkPad(spec,silkAction.form):-1,
           zone=silkAction?.probe?silkProbe(spec,silkAction.probe,silkAction.form,silkAction.side):-1;
          const hull=silkAction?silkBodyZone(spec,silkAction.form):-1;
          if(hull>=0){
            const box=silkBoxes[hull];
            for(const [k,axis] of ['x','y','z'].entries()){
              const w=axis as 'x'|'y'|'z';
              box.min[w]=Math.min(box.min[w],e[k+12]+lo(e[k],b.min.x,b.max.x)+lo(e[k+4],b.min.y,b.max.y)+lo(e[k+8],b.min.z,b.max.z));
              box.max[w]=Math.max(box.max[w],e[k+12]+hi(e[k],b.min.x,b.max.x)+hi(e[k+4],b.min.y,b.max.y)+hi(e[k+8],b.min.z,b.max.z));
            }
          }
          if(silkAction&&spec.name==='SpiderSpinneretSilkAnchorCore'){
            silkO.set(0,0,b.max.z).applyMatrix4(mat);silkA.set(0,0,b.min.z).applyMatrix4(mat);
            silkA.subVectors(silkO,silkA).normalize();silkMuzzle=true;
          }
          if(min<silkFloor||pad>=0&&min<silkPads[pad]||zone===0||zone===1||zone===2){
            const a=geo.getAttribute('position');
            for(let j=0;j<a.count;j++){
              const x=a.getX(j),y=a.getY(j),z=a.getZ(j),v=e[13]+e[1]*x+e[5]*y+e[9]*z;
              silkFloor=Math.min(silkFloor,v);if(pad>=0)silkPads[pad]=Math.min(silkPads[pad],v);
              if(zone===0||zone===1||zone===2)silkGroups[zone].push(silkTmp.set(x,y,z).applyMatrix4(mat).toArray());
            }
          }
        }
        if(nativeZhu){
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          const b=geo.boundingBox!,m=zhuM.multiplyMatrices(root.matrixWorld,scratchMat),e=m.elements;
          const lo=(k:number)=>e[k+12]+e[k]*(e[k]<0?b.max.x:b.min.x)+e[k+4]*(e[k+4]<0?b.max.y:b.min.y)+e[k+8]*(e[k+8]<0?b.max.z:b.min.z);
          const hi=(k:number)=>e[k+12]+e[k]*(e[k]<0?b.min.x:b.max.x)+e[k+4]*(e[k+4]<0?b.min.y:b.max.y)+e[k+8]*(e[k+8]<0?b.min.z:b.max.z);
          const pad=zhSole(spec.name),box=zhuProbe.shell[zhBodyCluster(spec)];
          const beat=!!zhuAction?.sample&&zhContact(spec,zhuAction),guard=!!zhuAction?.guard&&zhScreen(spec,zhuAction);
          if(spec.name===ZHU_BLADE)zhuProbe.lead=[e[12],e[13],e[14]];
          for(let k=0;k<3;k++){box.min[k]=Math.min(box.min[k],lo(k));box.max[k]=Math.max(box.max[k],hi(k));}
          const low=lo(1);
          if(beat||guard||low<zhuProbe.floor||pad>=0&&low<zhuProbe.pads[pad]){
            const a=geo.getAttribute('position');for(let v=0;v<a.count;v++){
              zhuV.fromBufferAttribute(a,v).applyMatrix4(m);zhuProbe.floor=Math.min(zhuProbe.floor,zhuV.y);
              if(pad>=0)zhuProbe.pads[pad]=Math.min(zhuProbe.pads[pad],zhuV.y);
              if(beat)zhuProbe.contact.push(zhuV.toArray());if(guard&&v%3===0)zhuProbe.screen.push(zhuV.toArray());
            }
          }
        }
        if(nativePtera){
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          const b=geo.boundingBox!,m=pteraM.multiplyMatrices(root.matrixWorld,scratchMat),e=m.elements;
          const lo=(k:number)=>e[k+12]+e[k]*(e[k]<0?b.max.x:b.min.x)+e[k+4]*(e[k+4]<0?b.max.y:b.min.y)+e[k+8]*(e[k+8]<0?b.max.z:b.min.z);
          const hi=(k:number)=>e[k+12]+e[k]*(e[k]<0?b.min.x:b.max.x)+e[k+4]*(e[k+4]<0?b.min.y:b.max.y)+e[k+8]*(e[k+8]<0?b.min.z:b.max.z);
          const pad=ptFoot(spec.name),box=pteraProbe.shell[ptHull(spec.name)];
          const band=pteraAction?.sample?ptContact(spec.name,pteraAction):null,armor=!!pteraAction?.guard&&ptCover(spec.name,pteraAction);
          const a=ptAperture(spec.name);
          if(a===0||a===1)pteraProbe.aperture[a]=[e[12],e[13],e[14]];
          for(let k=0;k<3;k++){box.min[k]=Math.min(box.min[k],lo(k));box.max[k]=Math.max(box.max[k],hi(k));}
          const low=lo(1);
          if(band||armor||low<pteraProbe.floor||pad>=0&&low<pteraProbe.pads[pad]){
            const a=geo.getAttribute('position');
            for(let i=0;i<a.count;i++){
              pteraV.fromBufferAttribute(a,i).applyMatrix4(m);
              pteraProbe.floor=Math.min(pteraProbe.floor,pteraV.y);
              if(pad>=0)pteraProbe.pads[pad]=Math.min(pteraProbe.pads[pad],pteraV.y);
              if(band)pteraProbe[band].push(pteraV.toArray());
              if(armor&&i%3===0)pteraProbe.cover.push(pteraV.toArray());
            }
          }
        }
        if(nativeAllo){
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          const b=geo.boundingBox!,m=alloM.multiplyMatrices(root.matrixWorld,scratchMat),e=m.elements;
          const lo=(k:number)=>e[k+12]+e[k]*(e[k]<0?b.max.x:b.min.x)+e[k+4]*(e[k+4]<0?b.max.y:b.min.y)+e[k+8]*(e[k+8]<0?b.max.z:b.min.z);
          const hi=(k:number)=>e[k+12]+e[k]*(e[k]<0?b.min.x:b.max.x)+e[k+4]*(e[k+4]<0?b.min.y:b.max.y)+e[k+8]*(e[k+8]<0?b.min.z:b.max.z);
          const pad=alloFoot(spec.name),box=alloProbe.shell[alloHull(spec.name)];
          const band=alloAction?.sample?alloContact(spec.name,alloAction):null,armor=!!alloAction?.guard&&alloCover(spec.name,alloAction);
          const latch=!!alloAction?.latch&&alloLatch(spec.name,alloAction);
          for(let k=0;k<3;k++){box.min[k]=Math.min(box.min[k],lo(k));box.max[k]=Math.max(box.max[k],hi(k));}
          const low=lo(1);
          if(band||armor||latch||low<alloProbe.floor||pad>=0&&low<alloProbe.pads[pad]){
            const a=geo.getAttribute('position');
            for(let i=0;i<a.count;i++){
              alloV.fromBufferAttribute(a,i).applyMatrix4(m);
              alloProbe.floor=Math.min(alloProbe.floor,alloV.y);
              if(pad>=0)alloProbe.pads[pad]=Math.min(alloProbe.pads[pad],alloV.y);
              if(band)alloProbe[band].push(alloV.toArray());
              if(latch)alloProbe.closure.push(alloV.toArray());
              if(armor&&i%3===0)alloProbe.cover.push(alloV.toArray());
            }
          }
        }
        if(nativeDilo){
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          const b=geo.boundingBox!,m=diloM.multiplyMatrices(root.matrixWorld,scratchMat),e=m.elements;
          const lo=(k:number)=>e[k+12]+e[k]*(e[k]<0?b.max.x:b.min.x)+e[k+4]*(e[k+4]<0?b.max.y:b.min.y)+e[k+8]*(e[k+8]<0?b.max.z:b.min.z);
          const hi=(k:number)=>e[k+12]+e[k]*(e[k]<0?b.min.x:b.max.x)+e[k+4]*(e[k+4]<0?b.min.y:b.max.y)+e[k+8]*(e[k+8]<0?b.min.z:b.max.z);
          const pad=diloFoot(spec.name),box=diloProbe.shell[diloHull(spec.name)];
          const band=diloAction?.sample?diloTouch(spec.name,diloAction):null,armor=!!diloAction?.guard&&diloScreen(spec.name,diloAction);
          for(let k=0;k<3;k++){box.min[k]=Math.min(box.min[k],lo(k));box.max[k]=Math.max(box.max[k],hi(k));}
          const low=lo(1);
          if(band||armor||low<diloProbe.floor||pad>=0&&low<diloProbe.pads[pad]){
            const a=geo.getAttribute('position');
            for(let i=0;i<a.count;i++){
              diloV.fromBufferAttribute(a,i).applyMatrix4(m);
              diloProbe.floor=Math.min(diloProbe.floor,diloV.y);
              if(pad>=0)diloProbe.pads[pad]=Math.min(diloProbe.pads[pad],diloV.y);
              if(band)diloProbe[band].push(diloV.toArray());
              if(armor&&i%3===0)diloProbe.screen.push(diloV.toArray());
            }
          }
        }
        if(nativePara){
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          const b=geo.boundingBox!,m=paraM.multiplyMatrices(root.matrixWorld,scratchMat),e=m.elements;
          const lo=(k:number)=>e[k+12]+e[k]*(e[k]<0?b.max.x:b.min.x)+e[k+4]*(e[k+4]<0?b.max.y:b.min.y)+e[k+8]*(e[k+8]<0?b.max.z:b.min.z);
          const hi=(k:number)=>e[k+12]+e[k]*(e[k]<0?b.min.x:b.max.x)+e[k+4]*(e[k+4]<0?b.min.y:b.max.y)+e[k+8]*(e[k+8]<0?b.min.z:b.max.z);
          const f=paraAction?.form??(p<.5?'beast':'robot'),pad=paraFoot(spec.name,f),box=paraProbe.shell[paraHull(spec.name)];
          const band=paraAction?.sample?paraTouch(spec.name,f,paraAction.side):null;
          const aperture=paraAperture(spec.name),damp=!!paraAction?.damp&&paraDampSurface(spec.name,f);
          for(let k=0;k<3;k++){box.min[k]=Math.min(box.min[k],lo(k));box.max[k]=Math.max(box.max[k],hi(k));}
          const low=lo(1);
          if(band||damp||aperture>=0||low<paraProbe.floor||pad>=0&&low<paraProbe.pads[pad]){
            const a=geo.getAttribute('position');
            for(let i=0;i<a.count;i++){
              paraV.fromBufferAttribute(a,i).applyMatrix4(m);
              paraProbe.floor=Math.min(paraProbe.floor,paraV.y);
              if(pad>=0)paraProbe.pads[pad]=Math.min(paraProbe.pads[pad],paraV.y);
              if(band)paraProbe[band].push(paraV.toArray());
              if(damp&&i%3===0)paraProbe.damper.push(paraV.toArray());
              if(aperture>=0&&i%3===0)(aperture===0?paraProbe.front:paraProbe.back).push(paraV.toArray());
            }
          }
        }
        if(nativeAnkylo){
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          const b=geo.boundingBox!,m=ankyloM.multiplyMatrices(root.matrixWorld,scratchMat),e=m.elements;
          const lo=(k:number)=>e[k+12]+e[k]*(e[k]<0?b.max.x:b.min.x)+e[k+4]*(e[k+4]<0?b.max.y:b.min.y)+e[k+8]*(e[k+8]<0?b.max.z:b.min.z);
          const hi=(k:number)=>e[k+12]+e[k]*(e[k]<0?b.min.x:b.max.x)+e[k+4]*(e[k+4]<0?b.min.y:b.max.y)+e[k+8]*(e[k+8]<0?b.min.z:b.max.z);
          const f=ankyloAction?.form??(p<.5?'beast':'robot'),pad=ankyloFoot(spec.name,f),box=ankyloProbe.shell[ankyloHull(spec.name)];
          const band=ankyloAction?.sample?ankyloTouch(spec.name,f):null,armor=!!ankyloAction?.guard&&ankyloProtects(spec.name,f);
          for(let k=0;k<3;k++){box.min[k]=Math.min(box.min[k],lo(k));box.max[k]=Math.max(box.max[k],hi(k));}
          const low=lo(1);
          if(band||armor||low<ankyloProbe.floor||pad>=0&&low<ankyloProbe.pads[pad]){
            const a=geo.getAttribute('position');
            for(let i=0;i<a.count;i++){
              ankyloV.fromBufferAttribute(a,i).applyMatrix4(m);
              ankyloProbe.floor=Math.min(ankyloProbe.floor,ankyloV.y);
              if(pad>=0)ankyloProbe.pads[pad]=Math.min(ankyloProbe.pads[pad],ankyloV.y);
              if(band)ankyloProbe[band].push(ankyloV.toArray());
              if(armor&&i%3===0)ankyloProbe.plate.push(ankyloV.toArray());
            }
          }
        }
        if(nativeSpino){
          const geo=batch.mesh.geometry;
          if(!geo.boundingBox)geo.computeBoundingBox();
          const b=geo.boundingBox!,m=spinoMat.multiplyMatrices(root.matrixWorld,scratchMat),e=m.elements;
          const lo=(k:number)=>e[k+12]+e[k]*(e[k]<0?b.max.x:b.min.x)+e[k+4]*(e[k+4]<0?b.max.y:b.min.y)+e[k+8]*(e[k+8]<0?b.max.z:b.min.z);
          const hi=(k:number)=>e[k+12]+e[k]*(e[k]<0?b.min.x:b.max.x)+e[k+4]*(e[k+4]<0?b.min.y:b.max.y)+e[k+8]*(e[k+8]<0?b.min.z:b.max.z);
          const h=spinoProbe.shell[spinoShell(spec.name)],pad=spinoFoot(spec.name),contact=spinoAction?.sample?spinoContact(spec.name):null;
          for(let a=0;a<3;a++){h.min[a]=Math.min(h.min[a],lo(a));h.max[a]=Math.max(h.max[a],hi(a));}
          const min=lo(1);
          if(contact||min<spinoProbe.floor||pad>=0&&min<spinoProbe.pads[pad]){
            const p=geo.getAttribute('position');
            for(let a=0;a<p.count;a++){
              spinoVec.fromBufferAttribute(p,a).applyMatrix4(m);
              spinoProbe.floor=Math.min(spinoProbe.floor,spinoVec.y);
              if(pad>=0)spinoProbe.pads[pad]=Math.min(spinoProbe.pads[pad],spinoVec.y);
              if(contact)spinoProbe[contact].push(spinoVec.toArray());
            }
          }
        }
        if(nativeRaptor){
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          const box=geo.boundingBox!,m=raptorMatrix.multiplyMatrices(root.matrixWorld,scratchMat),e=m.elements;
          const low=(k:number)=>e[k+12]+e[k]*(e[k]<0?box.max.x:box.min.x)+e[k+4]*(e[k+4]<0?box.max.y:box.min.y)+e[k+8]*(e[k+8]<0?box.max.z:box.min.z);
          const high=(k:number)=>e[k+12]+e[k]*(e[k]<0?box.min.x:box.max.x)+e[k+4]*(e[k+4]<0?box.min.y:box.max.y)+e[k+8]*(e[k+8]<0?box.min.z:box.max.z);
          const pad=raptorSupport(spec.name),h=raptorProbe.shell[raptorLane(spec.name)];
          for(let k=0;k<3;k++){h.min[k]=Math.min(h.min[k],low(k));h.max[k]=Math.max(h.max[k],high(k));}
          const zone=raptorAction?.sample?raptorPartContact(spec.name):null;
          const sickle=spec.name==='RaptorReverseBlade_260'?0:spec.name==='RaptorReverseBlade_261'?1:-1;
          if(zone||sickle>=0||low(1)<raptorProbe.floor||pad>=0&&low(1)<raptorProbe.pads[pad]){
            const ps=geo.getAttribute('position');
            for(let k=0;k<ps.count;k++){
              raptorVertex.fromBufferAttribute(ps,k).applyMatrix4(m);
              raptorProbe.floor=Math.min(raptorProbe.floor,raptorVertex.y);
              if(pad>=0)raptorProbe.pads[pad]=Math.min(raptorProbe.pads[pad],raptorVertex.y);
              if(sickle>=0)raptorProbe.sickles[sickle]=Math.min(raptorProbe.sickles[sickle],raptorVertex.y);
              if(zone)raptorProbe[zone].push(raptorVertex.toArray());
            }
          }
        }
        if(nativeBrachio){
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          const box=geo.boundingBox!,m=brachioM.multiplyMatrices(root.matrixWorld,scratchMat),e=m.elements;
          const low=(k:number)=> e[k+12]+e[k]*(e[k]<0?box.max.x:box.min.x)+e[k+4]*(e[k+4]<0?box.max.y:box.min.y)+e[k+8]*(e[k+8]<0?box.max.z:box.min.z);
          const high=(k:number)=>e[k+12]+e[k]*(e[k]<0?box.min.x:box.max.x)+e[k+4]*(e[k+4]<0?box.min.y:box.max.y)+e[k+8]*(e[k+8]<0?box.min.z:box.max.z);
          const form=brachioAction?.form??(p<.5?'beast':'robot'),pad=brachioFoot(spec.name,form),h=brachioProbe.hull[brachioHullGroup(spec.name)];
          for(let k=0;k<3;k++){h.min[k]=Math.min(h.min[k],low(k));h.max[k]=Math.max(h.max[k],high(k));}
          const zone=brachioAction?.sample?brachioProbePart(spec.name,form):null;
          if(brachioMuzzle(spec.name)){
            brachioA.set(0,.025,box.max.z).applyMatrix4(m);brachioB.set(0,.025,box.min.z).applyMatrix4(m);
            brachioProbe.muzzle={origin:brachioA.toArray(),axis:brachioB.subVectors(brachioA,brachioB).normalize().toArray()};
          }
          if(zone||low(1)<brachioProbe.floor||pad>=0&&low(1)<brachioProbe.pads[pad]){
            const ps=geo.getAttribute('position');
            for(let k=0;k<ps.count;k++){
              brachioB.fromBufferAttribute(ps,k).applyMatrix4(m);
              brachioProbe.floor=Math.min(brachioProbe.floor,brachioB.y);
              if(pad>=0)brachioProbe.pads[pad]=Math.min(brachioProbe.pads[pad],brachioB.y);
              if(zone)brachioProbe[zone].push(brachioB.toArray());
            }
          }
        }
        if(skyActor){
          const raw=skyProbePart(spec.name,skyActor.form);
          const key=raw==='mouth'||skyActor.sample!==false?raw:null;
          const lane=skyActor.collectHull===false?-1:skyHullLane(spec.name,skyActor.form);
          if(key||lane>=0){
            const mat=skyProbeMatrix.multiplyMatrices(root.matrixWorld,scratchMat),geo=batch.mesh.geometry;
            if(lane>=0){
              if(!geo.boundingBox)geo.computeBoundingBox();
              const b=geo.boundingBox!,e=mat.elements,box=skyProbe.hull[lane];
              for(let k=0;k<3;k++){
                const low=e[k+12]+e[k]*(e[k]<0?b.max.x:b.min.x)+e[k+4]*(e[k+4]<0?b.max.y:b.min.y)+e[k+8]*(e[k+8]<0?b.max.z:b.min.z);
                const high=e[k+12]+e[k]*(e[k]<0?b.min.x:b.max.x)+e[k+4]*(e[k+4]<0?b.min.y:b.max.y)+e[k+8]*(e[k+8]<0?b.min.z:b.max.z);
                box.min[k]=Math.min(box.min[k],low);box.max[k]=Math.max(box.max[k],high);
              }
            }
            if(key==='mouth'){
              if(!geo.boundingBox)geo.computeBoundingBox();
              const b=geo.boundingBox!;
              skyProbeA.set(0,0,b.max.z).applyMatrix4(mat);
              skyProbeB.set(0,0,b.min.z).applyMatrix4(mat);
              skyProbe.mouth={origin:skyProbeA.toArray(),axis:skyProbeB.subVectors(skyProbeA,skyProbeB).normalize().toArray()};
            }else if(key){
              const pos=geo.getAttribute('position');
              for(let j=0;j<pos.count;j++)skyProbe.path[key].push(skyProbeA.fromBufferAttribute(pos,j).applyMatrix4(mat).toArray());
            }
          }
        }
        if(inspectGrim){
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          const b=geo.boundingBox!,mat=grimMat.multiplyMatrices(root.matrixWorld,scratchMat),e=mat.elements;
          const bound=(f:number,lo:number,hi:number)=>f*(f>=0?lo:hi);
          const min=e[13]+bound(e[1],b.min.x,b.max.x)+bound(e[5],b.min.y,b.max.y)+bound(e[9],b.min.z,b.max.z);
          const pad=grimPad(spec),zone=grimAction?.probe?grimGroup(spec,grimAction.probe,grimAction.form):-1;
          const hull=grimAction?grimHullZone(spec,grimAction.form):-1;
          if(hull>=0){
            const box=grimBoxes[hull],hi=(f:number,lo:number,hi:number)=>f*(f<0?lo:hi);
            for(const [k,axis] of ['x','y','z'].entries()){
              const w=axis as 'x'|'y'|'z';
              box.min[w]=Math.min(box.min[w],e[k+12]+bound(e[k],b.min.x,b.max.x)+bound(e[k+4],b.min.y,b.max.y)+bound(e[k+8],b.min.z,b.max.z));
              box.max[w]=Math.max(box.max[w],e[k+12]+hi(e[k],b.min.x,b.max.x)+hi(e[k+4],b.min.y,b.max.y)+hi(e[k+8],b.min.z,b.max.z));
            }
          }
          if(!!grimAction&&spec.name==='RexSkullThroatPlasmaMuzzle'){
            // Use the actual visible axis: the muzzle template is longitudinal local Z.
            grimO.set(0,0,b.max.z).applyMatrix4(mat);
            grimA.set(0,0,b.min.z).applyMatrix4(mat);grimA.subVectors(grimO,grimA).normalize();grimMuzzle=true;
          }
          if(min<grimFloor||(pad===0||pad===1)&&min<grimPads[pad]||zone===0||zone===1||zone===2){
            const a=geo.getAttribute('position');
            for(let j=0;j<a.count;j++){
              const x=a.getX(j),y=a.getY(j),z=a.getZ(j),v=e[13]+e[1]*x+e[5]*y+e[9]*z;
              grimFloor=Math.min(grimFloor,v);if(pad===0||pad===1)grimPads[pad]=Math.min(grimPads[pad],v);
              if(zone===0||zone===1||zone===2)grimGroups[zone].push(grimTmp.set(x,y,z).applyMatrix4(mat).toArray());
            }
          }
        }
        if(inspectDev){
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          const b=geo.boundingBox!,m=devMatrix.multiplyMatrices(root.matrixWorld,scratchMat),e=m.elements;
          const min=(coef:number,min:number,max:number)=>coef*(coef>=0?min:max),max=(coef:number,min:number,max:number)=>coef*(coef>=0?max:min);
          const l=e[13]+min(e[1],b.min.x,b.max.x)+min(e[5],b.min.y,b.max.y)+min(e[9],b.min.z,b.max.z);
          const pad=devAction?devPad(spec,devAction.form):-1;
          const selected=devAction?.probe&&devToolPart(spec,devAction.probe),zone=devAction?devHullZone(spec,devAction.form):-1;
          if(zone>=0){
            const box=devBoxes[zone];
            for(const [k,axis] of ['x','y','z'].entries()){
              const w=axis as 'x'|'y'|'z';
              box.min[w]=Math.min(box.min[w],e[k+12]+min(e[k],b.min.x,b.max.x)+min(e[k+4],b.min.y,b.max.y)+min(e[k+8],b.min.z,b.max.z));
              box.max[w]=Math.max(box.max[w],e[k+12]+max(e[k],b.min.x,b.max.x)+max(e[k+4],b.min.y,b.max.y)+max(e[k+8],b.min.z,b.max.z));
            }
          }
          if(l<devFloor||(pad===0||pad===1)&&l<devPads[pad]||selected){
            const attr=geo.getAttribute('position');
            for(let j=0;j<attr.count;j++){
              const x=attr.getX(j),y=attr.getY(j),z=attr.getZ(j),wy=e[13]+e[1]*x+e[5]*y+e[9]*z;
              devFloor=Math.min(devFloor,wy);if(pad===0||pad===1)devPads[pad]=Math.min(devPads[pad],wy);
              if(selected)devPts.push(devTemp.set(x,y,z).applyMatrix4(m).toArray());
            }
          }
        }
        if(superionAction&&activeCharacterId==='superion'){
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          const b=geo.boundingBox!,m=superionMatrix.multiplyMatrices(root.matrixWorld,scratchMat),e=m.elements;
          const min=(coef:number,min:number,max:number)=>coef*(coef>=0?min:max);
          const max=(coef:number,min:number,max:number)=>coef*(coef>=0?max:min);
          const l=e[13]+min(e[1],b.min.x,b.max.x)+min(e[5],b.min.y,b.max.y)+min(e[9],b.min.z,b.max.z);
          const h=e[13]+max(e[1],b.min.x,b.max.x)+max(e[5],b.min.y,b.max.y)+max(e[9],b.min.z,b.max.z);
          const zone=superionHullSection(spec.name,spec.truckPos[0],superionAction.form);
          if(zone>=0){
            const box=superionBody[zone];
            for(const [k,ax] of ['x','y','z'].entries()){
              const w=ax as 'x'|'y'|'z';
              const mn=e[k+12]+min(e[k],b.min.x,b.max.x)+min(e[k+4],b.min.y,b.max.y)+min(e[k+8],b.min.z,b.max.z);
              const mx=e[k+12]+max(e[k],b.min.x,b.max.x)+max(e[k+4],b.min.y,b.max.y)+max(e[k+8],b.min.z,b.max.z);
              box.min[w]=Math.min(box.min[w],mn);box.max[w]=Math.max(box.max[w],mx);
            }
          }
          const selected=superionGeometryPart(spec.name,superionAction.form,superionAction.probe,superionAction.probeSide??-1);
          if(selected&&superionAction.probe==='pulse'){
            superionMuzzle.set(0,0,b.max.z).applyMatrix4(m);
            superionBack.set(0,0,b.min.z).applyMatrix4(m);superionFires=true;
          }else if(l<superionFloor||h>superionCeiling||selected){
            const attr=geo.getAttribute('position');
            for(let j=0;j<attr.count;j++){
              const x=attr.getX(j),y=attr.getY(j),z=attr.getZ(j),wy=e[13]+e[1]*x+e[5]*y+e[9]*z;
              superionFloor=Math.min(superionFloor,wy);superionCeiling=Math.max(superionCeiling,wy);
              if(selected)superionVertices.push(superionTmp.set(x,y,z).applyMatrix4(m).toArray());
            }
          }
        }
        if(beeAction&&activeCharacterId==='bumblebee'){
          const neutralBox=beeBodyZone(spec,beeAction.form),pad=beePad(spec,beeAction.form),geo=batch.mesh.geometry;
          if(!geo.boundingBox)geo.computeBoundingBox();
          const b=geo.boundingBox!,e=beeMatrix.multiplyMatrices(root.matrixWorld,scratchMat).elements;
          const low=e[13]+e[1]*(e[1]>0?b.min.x:b.max.x)+e[5]*(e[5]>0?b.min.y:b.max.y)+e[9]*(e[9]>0?b.min.z:b.max.z);
          let selected=beeProbe(spec,beeAction);
          if(selected&&beeAction.probe==='muzzle'){
            beeCenter.set(0,0,b.min.z).applyMatrix4(scratchMat);beeNose.set(0,0,b.max.z).applyMatrix4(scratchMat);
            beeHasMuzzle=true;selected=false;
          }
          if(selected&&beeAction.target){
            const ext=(j:number)=>Math.max(Math.abs(e[j]*b.min.x),Math.abs(e[j]*b.max.x))+
              Math.max(Math.abs(e[j+4]*b.min.y),Math.abs(e[j+4]*b.max.y))+Math.max(Math.abs(e[j+8]*b.min.z),Math.abs(e[j+8]*b.max.z))+.20;
            const d=[ext(0),ext(1),ext(2)];
            if(!beeAction.target.some(o=>[0,1,2].every(k=>Math.abs(o.point[k]-e[k+12])<=o.radius+d[k])))selected=false;
          }
          if(neutralBox>=0){
            // Real rendered part AABBs in rig-local space for narrow vulnerability bands; not a radius following the camera.
            const a=scratchMat.elements;
            for(const k of [0,1,2]){
              const name=['x','y','z'][k] as 'x'|'y'|'z',f=(co:number,v:'x'|'y'|'z')=>co*(co<0?b.max[v]:b.min[v]),g=(co:number,v:'x'|'y'|'z')=>co*(co<0?b.min[v]:b.max[v]);
              const lo=a[k+12]+f(a[k],'x')+f(a[k+4],'y')+f(a[k+8],'z');
              const hi=a[k+12]+g(a[k],'x')+g(a[k+4],'y')+g(a[k+8],'z');
              beeBoxes[neutralBox].min[name]=Math.min(beeBoxes[neutralBox].min[name],lo);
              beeBoxes[neutralBox].max[name]=Math.max(beeBoxes[neutralBox].max[name],hi);
            }
          }
          if(low<beeFloor||pad>=0&&low<beePads[pad]||selected){
            const attr=geo.getAttribute('position');
            for(let j=0;j<attr.count;j++){
              const x=attr.getX(j),y=attr.getY(j),z=attr.getZ(j),wy=e[13]+e[1]*x+e[5]*y+e[9]*z;
              beeFloor=Math.min(beeFloor,wy);
              if(pad>=0)beePads[pad]=Math.min(beePads[pad],wy);
              if(selected)beeMesh.push(new THREE.Vector3(x,y,z).applyMatrix4(scratchMat));
            }
          }
        }
        if(opAction&&activeCharacterId==='optimus'){
          const mode=opAction.probe,pad=opSole(spec,opAction.form),geo=batch.mesh.geometry;
          if(!geo.boundingBox)geo.computeBoundingBox();
          const b=geo.boundingBox!,e=opMatrix.multiplyMatrices(root.matrixWorld,scratchMat).elements;
          const low=e[13]+e[1]*(e[1]>0?b.min.x:b.max.x)+e[5]*(e[5]>0?b.min.y:b.max.y)+e[9]*(e[9]>0?b.min.z:b.max.z);
          let selected=mode!==undefined&&opProbePart(spec,opAction.form,mode);
          if(selected&&mode==='emitter'){
            opRing.set(0,0,0).applyMatrix4(scratchMat);opNose.set(0,0,b.max.z).applyMatrix4(scratchMat);
            opRingReady=true;selected=false;
          }
          if(selected&&(opAction.targets||opAction.shots)){
            const ext=(j:number)=>Math.max(Math.abs(e[j]*b.min.x),Math.abs(e[j]*b.max.x))+
              Math.max(Math.abs(e[j+4]*b.min.y),Math.abs(e[j+4]*b.max.y))+Math.max(Math.abs(e[j+8]*b.min.z),Math.abs(e[j+8]*b.max.z))+.30;
            const d=[ext(0),ext(1),ext(2)];
            if(opAction.targets&&!opAction.targets.some(o=>[0,1,2].every(k=>Math.abs(o.point[k]-e[k+12])<=o.radius+d[k])))selected=false;
            if(opAction.shots&&!opAction.shots.some(([a,b])=>[0,1,2].every(k=>Math.max(a[k],b[k])+d[k]>=e[k+12]&&Math.min(a[k],b[k])-d[k]<=e[k+12])))selected=false;
          }
          if(low<opFloor||pad>=0&&low<opPads[pad]||selected){
            const attr=geo.getAttribute('position');
            for(let j=0;j<attr.count;j++){
              const x=attr.getX(j),y=attr.getY(j),z=attr.getZ(j),wy=e[13]+e[1]*x+e[5]*y+e[9]*z;
              opFloor=Math.min(opFloor,wy);
              if(pad>=0)opPads[pad]=Math.min(opPads[pad],wy);
              if(selected)opVertices.push(new THREE.Vector3(x,y,z).applyMatrix4(scratchMat));
            }
          }
        }
        if(nativeRoo){
          const n=spec.name,part=rooPartKey(n),g=batch.mesh.geometry;
          const bank=part.leg?3+(part.side<0?0:1):part.arm?1+(part.side<0?0:1):part.tail?5+Math.min(2,Math.floor(part.k/120)):0;
          const f=rooPad(n,rooPose?.form??(p<.5?'vehicle':'robot'));
          const pick=!!rooPose?.probe&&rooContactPart(n,rooPose.probe,rooPose.probeSide??0);
          if(!g.boundingBox)g.computeBoundingBox();
          const box=g.boundingBox!,e=rooMatrix.multiplyMatrices(root.matrixWorld,scratchMat).elements;
          rooGroups[bank].union(rooBounds.copy(box).applyMatrix4(scratchMat));
          const low=e[13]+e[1]*(e[1]>0?box.min.x:box.max.x)+e[5]*(e[5]>0?box.min.y:box.max.y)+e[9]*(e[9]>0?box.min.z:box.max.z);
          if(low<rooFloor||(f>=0&&low<rooFeet[f])||pick){
            const a=g.getAttribute('position');
            for(let k=0;k<a.count;k++){
              const x=a.getX(k),y=a.getY(k),z=a.getZ(k),wy=e[13]+e[1]*x+e[5]*y+e[9]*z;
              rooFloor=Math.min(rooFloor,wy);if(f>=0)rooFeet[f]=Math.min(rooFeet[f],wy);
              if(pick)rooSurface.push(new THREE.Vector3(x,y,z).applyMatrix4(scratchMat));
            }
          }
        }
        if(nativeTiger){
          const name=spec.name,i=Number(name.slice(name.lastIndexOf('_')+1)),claw=name.startsWith('TigerClawGauntlet_');
          const group=name.startsWith('TigerHorseStanceLeg_')?4+i%2:claw?2+i%2:
            name.startsWith('TigerTailWhip_')?6+Math.min(2,Math.floor(i/120)):name.startsWith('TigerHeadFurnace_')||name.startsWith('TigerMartialGodHelm_')?0:1;
          const g=batch.mesh.geometry,f=tigerPad(spec,tigerPose?.form??(p<.5?'vehicle':'robot'));
          const pick=tigerPose?.probe==='tip'&&claw&&tigerHookTip(i)&&(i%2?1:-1)===tigerPose.checking;
          if(!g.boundingBox)g.computeBoundingBox();
          const box=g.boundingBox!,e=tigerMatrix.multiplyMatrices(root.matrixWorld,scratchMat).elements;
          tigerGroups[group].union(tigerBox.copy(box).applyMatrix4(scratchMat));
          const low=e[13]+e[1]*(e[1]>0?box.min.x:box.max.x)+e[5]*(e[5]>0?box.min.y:box.max.y)+e[9]*(e[9]>0?box.min.z:box.max.z);
          if(low<tigerFloor||(f>=0&&low<tigerFoot[f])||pick){
            const a=g.getAttribute('position');
            for(let j=0;j<a.count;j++){
              const x=a.getX(j),y=a.getY(j),z=a.getZ(j),wy=e[13]+e[1]*x+e[5]*y+e[9]*z;
              tigerFloor=Math.min(tigerFloor,wy);if(f>=0)tigerFoot[f]=Math.min(tigerFoot[f],wy);
              if(pick)tigerClaws.push(new THREE.Vector3(x,y,z).applyMatrix4(scratchMat));
            }
          }
        }
        if(nativePanda){
          const name=spec.name,id=Number(name.slice(name.lastIndexOf('_')+1)),rod=pandaStaffIndex(spec),arm=pandaPawHardware(spec);
          const group=name.startsWith('PandaMasterHelm_')||name.startsWith('PandaConicalDouliHat_')?0:
            name.startsWith('PandaTaiChiPalmArm_')?2+id%2:name.startsWith('PandaMonkStanceLeg_')?4+id%2:rod>=0?6+Math.floor(rod/20):1;
          const pad=pandaPad(spec,pandaPose?.form??(p<.5?'vehicle':'robot'),true),geo=batch.mesh.geometry;
          if(!geo.boundingBox)geo.computeBoundingBox();
          const box=geo.boundingBox!,e=pandaWorld.multiplyMatrices(root.matrixWorld,scratchMat).elements;
          // Two rigid shaft tips and actual grasping-pad hardware from current visible matrices.
          const pick=pandaPose?.probe==='strike'&&rod>=0&&(pandaPose.tip===-1?rod<20:rod>=240)?pandaPoints.tip:
            pandaPose?.probe&&rod>=0&&rod>=32&&rod<231&&rod%20%3===0?pandaPoints.seat:
            pandaPose?.probe&&arm>=0?(arm===0?pandaPoints.left:pandaPoints.right):null;
          pandaGroups[group].union(pandaBox.copy(box).applyMatrix4(scratchMat));
          const low=e[13]+e[1]*(e[1]>0?box.min.x:box.max.x)+e[5]*(e[5]>0?box.min.y:box.max.y)+e[9]*(e[9]>0?box.min.z:box.max.z);
          if(low<pandaFloor||(pad>=0&&low<pandaY[pad])||pick){
            const a=geo.getAttribute('position');
            for(let j=0;j<a.count;j++){
              const x=a.getX(j),y=a.getY(j),z=a.getZ(j),wy=e[13]+e[1]*x+e[5]*y+e[9]*z;
              pandaFloor=Math.min(pandaFloor,wy);if(pad>=0)pandaY[pad]=Math.min(pandaY[pad],wy);
              if(pick)pick.push(new THREE.Vector3(x,y,z).applyMatrix4(scratchMat));
            }
          }
        }
        if(nativeChimp){
          const name=spec.name,id=Number(name.slice(name.lastIndexOf('_')+1)),sel=chimpAction?.probe;
          const hand=(name.startsWith('ChimpKnuckleHammer_')&&id<230);
          const side=id%2===0?-1:1;
          const selected=sel==='loop'&&name.startsWith('ChimpThunderChestDrum_')&&(id>=12&&id<=19||id>=31&&id<=39)?chimpPoints.chest
            :sel&&hand&&(sel==='loop'||side===chimpAction?.checking)?side<0?chimpPoints.left:chimpPoints.right:null;
          const pad=chimpAction?chimpSupportPart(spec,chimpAction.form,true):-1,geo=batch.mesh.geometry;
          if(!geo.boundingBox)geo.computeBoundingBox();
          const b=geo.boundingBox!,e=chimpMatrix.multiplyMatrices(root.matrixWorld,scratchMat).elements;
          const group=name.startsWith('ChimpRoaringFangHelm_')?0:name.startsWith('ChimpJackFootLeg_')?4+id%2:
            name.startsWith('ChimpKnuckleHammer_')||name.startsWith('ChimpKnucklePiston_')||name.startsWith('ChimpMegaArm_')?2+id%2:
            name.startsWith('ChimpPelvic')?6:1;
          chimpBody[group].union(chimpExtent.copy(b).applyMatrix4(scratchMat));

          const low=e[13]+e[1]*(e[1]>0?b.min.x:b.max.x)+e[5]*(e[5]>0?b.min.y:b.max.y)+e[9]*(e[9]>0?b.min.z:b.max.z);
          if(low<chimpFloor||pad>=0&&low<chimpPads[pad]||selected){
            const attr=geo.getAttribute('position');
            for(let j=0;j<attr.count;j++){
              const x=attr.getX(j),y=attr.getY(j),z=attr.getZ(j),wy=e[13]+e[1]*x+e[5]*y+e[9]*z;
              chimpFloor=Math.min(chimpFloor,wy);if(pad>=0)chimpPads[pad]=Math.min(chimpPads[pad],wy);
              if(selected)selected.push(new THREE.Vector3(x,y,z).applyMatrix4(scratchMat));
            }
          }
        }
        if(nativeCroc){
          const name=spec.name,id=Number(name.slice(name.lastIndexOf('_')+1)),mode=crocAction?.probe;
          let selected=mode==='jaw'&&name.startsWith('CrocUpperJaw_')&&id>=89?crocPoints.upper:
            mode==='jaw'&&name.startsWith('CrocSnapJaw_')&&id>=229?crocPoints.lower:
            mode==='mace'&&name.startsWith('CrocRudderTail_')&&id>=233?crocPoints.mace:
            mode==='shoulder'&&name.startsWith('CrocSiegeShoulderL_')&&id>=302?crocPoints.shoulder:null;
          const pad=crocAction?crocPad(spec,crocAction.form,true):-1,geo=batch.mesh.geometry;
          if(!geo.boundingBox)geo.computeBoundingBox();
          const b=geo.boundingBox!,e=crocMatrix.multiplyMatrices(root.matrixWorld,scratchMat).elements;
          const low=e[13]+e[1]*(e[1]>0?b.min.x:b.max.x)+e[5]*(e[5]>0?b.min.y:b.max.y)+e[9]*(e[9]>0?b.min.z:b.max.z);
          if(selected&&crocAction&&(crocAction.targets||crocAction.shots)){
            const ext=(j:number)=>Math.max(Math.abs(e[j]*b.min.x),Math.abs(e[j]*b.max.x))+
              Math.max(Math.abs(e[j+4]*b.min.y),Math.abs(e[j+4]*b.max.y))+Math.max(Math.abs(e[j+8]*b.min.z),Math.abs(e[j+8]*b.max.z))+.28;
            const d=[ext(0),ext(1),ext(2)];
            if(crocAction.targets&&!crocAction.targets.some(o=>[0,1,2].every(k=>Math.abs(o.point[k]-e[k+12])<=o.radius+d[k])))selected=null;
            if(crocAction.shots&&!crocAction.shots.some(([a,b])=>[0,1,2].every(k=>Math.max(a[k],b[k])+d[k]>=e[k+12]&&Math.min(a[k],b[k])-d[k]<=e[k+12])))selected=null;
          }
          if(low<crocFloor||pad>=0&&low<crocPads[pad]||selected){
            const attr=geo.getAttribute('position');
            for(let j=0;j<attr.count;j++){
              const x=attr.getX(j),y=attr.getY(j),z=attr.getZ(j),wy=e[13]+e[1]*x+e[5]*y+e[9]*z;
              crocFloor=Math.min(crocFloor,wy);if(pad>=0)crocPads[pad]=Math.min(crocPads[pad],wy);
              if(selected)selected.push(new THREE.Vector3(x,y,z).applyMatrix4(scratchMat));
            }
          }
        }
        if(dragonAction&&activeCharacterId==='i_dragonfly'){
          const n=spec.name,i=Number(n.slice(n.lastIndexOf('_')+1)),mode=dragonAction.probe;
          if(dragonAnchor(n))dragonAnchors.set(n,new THREE.Vector3().setFromMatrixPosition(scratchMat));
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();const box=geo.boundingBox!;
          const m=dragonMatrix.multiplyMatrices(root.matrixWorld,scratchMat).elements;
          const low=m[13]+m[1]*(m[1]>0?box.min.x:box.max.x)+m[5]*(m[5]>0?box.min.y:box.max.y)+m[9]*(m[9]>0?box.min.z:box.max.z);
          let selected=mode==='basket'&&n.startsWith('DragonflyHoverWaist_')&&i>=290
            ||mode==='lance'&&n.startsWith('DragonflyNeedleTail_R_')&&i>=155
            ||mode==='vane'&&n.startsWith('DragonflyNeedleTail_L_')&&i>=82;
          if(selected&&(mode==='vane'&&dragonAction.shots||dragonAction.targets)){
            // Project the part's exact box and test each active bolt swept axis first; no phantom cross-vane surface.
            const ext=(j:number)=>Math.max(Math.abs(m[j]*box.min.x),Math.abs(m[j]*box.max.x))+
              Math.max(Math.abs(m[j+4]*box.min.y),Math.abs(m[j+4]*box.max.y))+
              Math.max(Math.abs(m[j+8]*box.min.z),Math.abs(m[j+8]*box.max.z))+.20;
            const ex=[ext(0),ext(1),ext(2)];
            if(mode==='vane'&&dragonAction.shots)
              selected=dragonAction.shots.some(([a,b])=>[0,1,2].every(k=>Math.max(a[k],b[k])+ex[k]>=m[k+12]&&Math.min(a[k],b[k])-ex[k]<=m[k+12]));
            else if(dragonAction.targets)
              selected=dragonAction.targets.some(({point,radius})=>[0,1,2].every(k=>Math.abs(point[k]-m[k+12])<=radius+ex[k]));
          }
          if(low<dragonFloor||selected){
            const attr=geo.getAttribute('position');
            for(let k=0;k<attr.count;k++){
              const a=attr.getX(k),b=attr.getY(k),c=attr.getZ(k),y=m[13]+m[1]*a+m[5]*b+m[9]*c;
              dragonFloor=Math.min(dragonFloor,y);
              if(selected)dragonVertices.push([m[12]+m[0]*a+m[4]*b+m[8]*c,y,m[14]+m[2]*a+m[6]*b+m[10]*c]);
            }
          }
        }
        if(nativeTri){
          const n=spec.name,i=Number(n.slice(n.lastIndexOf('_')+1)),r=triAction?.form==='robot';
          const geometry=batch.mesh.geometry;if(!geometry.boundingBox)geometry.computeBoundingBox();
          const box=geometry.boundingBox!,m=triMatrix.multiplyMatrices(root.matrixWorld,scratchMat).elements;
          const low=m[13]+m[1]*(m[1]>0?box.min.x:box.max.x)+m[5]*(m[5]>0?box.min.y:box.max.y)+m[9]*(m[9]>0?box.min.z:box.max.z);
          const pad=triAction?triFootSlot(spec,triAction.form,true):-1,attr=geometry.getAttribute('position');
          if(low<triFloor||pad>=0&&low<triPads[pad]){
            let y=Infinity;for(let k=0;k<attr.count;k++)y=Math.min(y,m[13]+m[1]*attr.getX(k)+m[5]*attr.getY(k)+m[9]*attr.getZ(k));
            triFloor=Math.min(triFloor,y);if(pad>=0)triPads[pad]=Math.min(triPads[pad],y);
          }
          if(triAction&&isTriWeaponPart(n)){
            const beat=triAction.probe!==undefined,brow=n.startsWith('TriceraSpiralDrill_'),
                nose=n.startsWith('TriceraUnicornHelmSpire_'),shield=n.startsWith('TriceraTowerShield_'),side=i%2===0?-1:1;
            const shieldCandidates=()=>{
              if(!triAction.defend)return false;
              if(!triAction.shots)return true; // Explicit diagnostics can request the full visible panel.
              const x=(box.min.x+box.max.x)*.5,y=(box.min.y+box.max.y)*.5,z=(box.min.z+box.max.z)*.5;
              const cX=m[12]+m[0]*x+m[4]*y+m[8]*z,cY=m[13]+m[1]*x+m[5]*y+m[9]*z,cZ=m[14]+m[2]*x+m[6]*y+m[10]*z;
              const radius=.14+.5*((box.max.x-box.min.x)*Math.hypot(m[0],m[1],m[2])+
                (box.max.y-box.min.y)*Math.hypot(m[4],m[5],m[6])+(box.max.z-box.min.z)*Math.hypot(m[8],m[9],m[10]));
              return triSegmentNear(cX,cY,cZ,radius,triAction.shots);
            };
            const target=beat&&!r&&(triAction.move==='pin'&&nose&&i>=53||triAction.move==='brow'&&brow&&i>=204&&side===triAction.side)?triPoints.horn:
              r&&shield&&(shieldCandidates()||beat&&triAction.move==='edge')?triPoints.plate:
              r&&beat&&brow&&i>=158&&(triAction.move==='borer'||triAction.move==='pass')?triPoints.drill:null;
            if(target)for(let k=0;k<attr.count;k++)target.push(new THREE.Vector3().fromBufferAttribute(attr,k).applyMatrix4(scratchMat));
          }
        }
        if(jellyAction&&activeCharacterId==='m_jellyfish'&&jellyAction.probe){
          const n=spec.name,t=spec.beastAnim,seg=Number(n.slice(n.lastIndexOf('_')+1));
          const live=jellyAction.form==='vehicle'&&p<.25||jellyAction.form==='robot'&&p>=.88;
          if(live&&t&&(jellyAction.move==='curtain'&&p<.25&&n.startsWith('MedusaStingerTentacle_')&&t.limbIndex===0&&seg>=56&&seg%2===0||
            (jellyAction.move==='brush'||jellyAction.move==='cradle'||jellyAction.move==='ladder'||jellyAction.move==='read'||jellyAction.move==='curtain')&&p>=.88&&n.startsWith('MedusaOralWhipArm_')&&seg>=71&&(seg-71)%3===0)){
            const g=batch.mesh.geometry,vertices=g.getAttribute('position'),to=t.side<0?jellyPoints.leftLeft:jellyPoints.rightRight;
            if(jellyAction.continuous||jellyAction.move==='read'){
              // Actual extremal vertices for continuous probing. Do not create an imaginary sheet between cuffs.
              for(const k of jellyDwellExtrema(g))to.push(new THREE.Vector3().fromBufferAttribute(vertices,k).applyMatrix4(scratchMat));
            }else for(let k=0;k<vertices.count;k++)to.push(new THREE.Vector3().fromBufferAttribute(vertices,k).applyMatrix4(scratchMat));
          }else if(live&&p<.25&&jellyAction.move==='read'&&n.startsWith('MedusaBioHaloRing_')&&(seg===0||seg===1||seg===106||seg===107||seg===214||seg===215)){
            jellyPoints.ring.push(new THREE.Vector3().setFromMatrixPosition(scratchMat));
          }
        }
        if(chameleonAction&&activeCharacterId==='b_chameleon'){
          const n=spec.name,k=Number(n.slice(n.lastIndexOf('_')+1)),r=chameleonAction.form==='robot';
          if(n.startsWith('ChameleonTurretEye_')&&(k===152||k===153)){
            chameleonProbes.set('eye'+k+'-near',new THREE.Vector3(0,0,.12).applyMatrix4(scratchMat));
            chameleonProbes.set('eye'+k+'-axis',new THREE.Vector3(0,0,.61).applyMatrix4(scratchMat));
          }
          const tongue=n.startsWith('ChameleonTongueWhip_'),shield=n.startsWith('ChameleonSpiralTail_');
          if(tongue&&([134,151,181,191,199].includes(k)||k>=168&&k<=173||k>=180&&k<=185||k>=192&&k<=197)||shield&&[0,21,42,63,84,100,120,140,160,180].includes(k)){
            chameleonProbes.set(n,new THREE.Vector3().setFromMatrixPosition(scratchMat));
          }
          const b=spec.beastAnim,leg=b?.limbIndex??0,feet=n.startsWith('ChameleonClampLeg_')&&(b?.segU??0)>=.62?(r?2+leg%2:leg):-1;
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          const box=geo.boundingBox!,e=chameleonProbe.multiplyMatrices(root.matrixWorld,scratchMat).elements;
          const low=e[13]+e[1]*(e[1]>0?box.min.x:box.max.x)+e[5]*(e[5]>0?box.min.y:box.max.y)+e[9]*(e[9]>0?box.min.z:box.max.z);
          if(low<chameleonFloor||feet>=0&&low<chameleonFeet[feet]){
            const attr=geo.getAttribute('position');let y=Infinity;
            for(let i=0;i<attr.count;i++)y=Math.min(y,e[13]+e[1]*attr.getX(i)+e[5]*attr.getY(i)+e[9]*attr.getZ(i));
            chameleonFloor=Math.min(chameleonFloor,y);
            if(feet>=0)chameleonFeet[feet]=Math.min(chameleonFeet[feet],y);
          }
          if(chameleonAction.sample&&tongue&&(r?k>=128&&k<=169:k>=174)){
            const attr=geo.getAttribute('position');
            for(let i=0;i<attr.count;i++)chameleonVertices.push(new THREE.Vector3().fromBufferAttribute(attr,i).applyMatrix4(scratchMat));
          }
        }
        if(elephantAction&&activeCharacterId==='b_elephant'){
          const name=spec.name,last=Number(name.slice(name.lastIndexOf('_')+1)),r=elephantAction.form==='robot';
          if((name.startsWith('ElephantTrunkSeg_')&&[0,3,6,9].includes(last)&&[0,11,14,16,18,19].includes(Number(name.split('_')[1])))||
            (name.startsWith('ElephantIvoryTusk_')&&[54,56,77,110,137,160,178].includes(last))||
            (name.startsWith('ElephantEarShield_')&&[0,13,112,125,196,209].includes(last))){
            elephantAnchors.set(name,new THREE.Vector3().setFromMatrixPosition(scratchMat));
          }
          const pad=spec.name.startsWith('ElephantPillarLeg_')&&
            (r?last>=265:(last%145)>=118)
              ? (r||last>=145?2:0)+(name.includes('_R_')?1:0):-1;
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          if(elephantAction.probeBlade&&r&&name.startsWith(elephantAction.side<0?'ElephantIvoryTusk_L_':'ElephantIvoryTusk_R_')&&last>=116){
            const source=geo.getAttribute('position');
            for(let k=0;k<source.count;k++)elephantBladeContact.push(new THREE.Vector3().fromBufferAttribute(source,k).applyMatrix4(scratchMat));
          }
          const bb=geo.boundingBox!,e=elephantProbe.multiplyMatrices(root.matrixWorld,scratchMat).elements;
          const lower=e[13]+e[1]*(e[1]>0?bb.min.x:bb.max.x)+e[5]*(e[5]>0?bb.min.y:bb.max.y)+e[9]*(e[9]>0?bb.min.z:bb.max.z);
          if(lower<elephantFloor||pad>=0&&lower<elephantPads[pad]){
            const attr=geo.getAttribute('position');let y=Infinity;
            for(let k=0;k<attr.count;k++)y=Math.min(y,e[13]+e[1]*attr.getX(k)+e[5]*attr.getY(k)+e[9]*attr.getZ(k));
            elephantFloor=Math.min(elephantFloor,y);
            if(pad>=0)elephantPads[pad]=Math.min(elephantPads[pad],y);
          }
        }
        if(batAction&&activeCharacterId==='b_bat'){
          const name=spec.name,i=Number(name.slice(name.lastIndexOf('_')+1));
          if((name.startsWith('BatGothicCloak_')&&[76,77,101,126,127,146,151,166,176,177,196,201,206,207,208].includes(i))||
            (name.startsWith('BatCountGauntlet_')&&[120,165,205,233,239].includes(i))||
            (name.startsWith('BatHoverTalonLeg_')&&[248,264,275,286,289].includes(i))||
            (name.startsWith('BatCrimsonRapier_')&&[84,170,232,301,349,359].includes(i))||
            (name.startsWith('BatUltrasonicOrb_')&&[18,22,26,30,38,46,58,78,98,118].includes(i))||
            (name.startsWith('BatRadarEarCrown_')&&[96,97,114,115,118,119].includes(i))){
            batAnchors.set(name,new THREE.Vector3().setFromMatrixPosition(scratchMat));
          }
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          const box=geo.boundingBox!,e=batProbe.multiplyMatrices(root.matrixWorld,scratchMat).elements;
          const lower=e[13]+e[1]*(e[1]>0?box.min.x:box.max.x)+e[5]*(e[5]>0?box.min.y:box.max.y)+e[9]*(e[9]>0?box.min.z:box.max.z);
          if(lower<batFloor){
            const attr=geo.getAttribute('position');
            for(let k=0;k<attr.count;k++)batFloor=Math.min(batFloor,e[13]+e[1]*attr.getX(k)+e[5]*attr.getY(k)+e[9]*attr.getZ(k));
          }
        }
        if(scorpionAction&&activeCharacterId==='b_scorpion'){
          const name=spec.name, i=Number(name.slice(name.lastIndexOf('_')+1)), a=spec.beastAnim;
          if((name.startsWith('ScorpPlasmaStinger_')&&[372,388,402,414,418].includes(i))||
            (name.startsWith('ScorpRotatingCrusherJaw_')&&[330,331,380,381,430,431,476,477].includes(i))||
            (name.startsWith('ScorpRibSpikeLeg_')&&[260,272,284,296,320,332,344,356].includes(i))||
            (name.startsWith('ScorpHeavyStanceLeg_')&&[48,49,54,55,58,59].includes(i))){
            scorpionAnchors.set(name,new THREE.Vector3().setFromMatrixPosition(scratchMat));
          }
          const pad=scorpionAction.form==='vehicle'&&name.startsWith('ScorpRibSpikeLeg_')&&a&&a.segU>=.9
            ? 2*a.limbIndex+(a.side>0?1:0)
            : scorpionAction.form==='robot'&&name.startsWith('ScorpHeavyStanceLeg_')&&i>=514?i%2:-1;
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          const box=geo.boundingBox!,e=scorpionProbe.multiplyMatrices(root.matrixWorld,scratchMat).elements;
          const lower=e[13]+e[1]*(e[1]>0?box.min.x:box.max.x)+e[5]*(e[5]>0?box.min.y:box.max.y)+e[9]*(e[9]>0?box.min.z:box.max.z);
          if(lower<scorpionFloor||pad>=0&&lower<scorpionPads[pad]){
            const attr=geo.getAttribute('position');let min=Infinity;
            for(let k=0;k<attr.count;k++)min=Math.min(min,e[13]+e[1]*attr.getX(k)+e[5]*attr.getY(k)+e[9]*attr.getZ(k));
            scorpionFloor=Math.min(scorpionFloor,min);
            if(pad>=0)scorpionPads[pad]=Math.min(scorpionPads[pad],min);
          }
        }
        if(sharkAction&&activeCharacterId==='b_shark'){
          const name=spec.name;
          if(/^SharkBiteJaw_(0|34|69|104|139)$/.test(name)||/^SharkUpperMaxilla_(140|174|209|244|279)$/.test(name)
            ||/^SharkSawCleaver_(80|152|232|304|356)$/.test(name)||/^SharkAbyssalGillHull_(58|59|82|83|106|107|130|131)$/.test(name)
            ||/^SharkCaudalFin_(4|100|174)$/.test(name)||/^SharkPectoralHydroWing_(42|43|90|91)$/.test(name)){
            const loc=sharkAnchors.get(name)??new THREE.Vector3();
            loc.copy(scratchPos);sharkAnchors.set(name,loc);sharkTouched.add(name);
          }
          const geo=batch.mesh.geometry;if(!geo.boundingBox)geo.computeBoundingBox();
          const box=geo.boundingBox!,e=sharkWorldProbe.multiplyMatrices(root.matrixWorld,scratchMat).elements;
          const lower=e[13]+e[1]*(e[1]<0?box.max.x:box.min.x)+e[5]*(e[5]<0?box.max.y:box.min.y)+e[9]*(e[9]<0?box.max.z:box.min.z);
          if(lower<sharkFloorY){
            const a=geo.getAttribute('position');
            for(let k=0;k<a.count;k++)sharkFloorY=Math.min(sharkFloorY,e[13]+e[1]*a.getX(k)+e[5]*a.getY(k)+e[9]*a.getZ(k));
          }
        }
        if(rhinoAction&&activeCharacterId==='b_rhino'){
          const name=spec.name,idx=Number(name.slice(name.lastIndexOf('_')+1));
          const fore=name.startsWith('RhinoSteamExhaustForeleg_'),hind=name.startsWith('RhinoSiegeAnchorLeg_');
          if(/^RhinoSpiralDrillHorn_(50|128|224|225|228|229)$/.test(name)
            ||/^RhinoVulcanBarrel_(72|73|270|271|276|277)$/.test(name)
            ||/^RhinoBlastPauldron_(64|65|192|193|368|369)$/.test(name)
            ||/^RhinoSteamExhaustForeleg_(320|321|358|359)$/.test(name)){
            const loc=rhinoAnchors.get(name)??new THREE.Vector3();
            loc.copy(scratchPos);rhinoAnchors.set(name,loc);rhinoTouched.add(name);
          }
          if((fore&&p<.25&&idx>=315)||(hind&&idx>=505)){
            const group=(fore?0:2)+(idx%2),geo=batch.mesh.geometry;
            if(!geo.boundingBox)geo.computeBoundingBox();
            const box=geo.boundingBox!,e=rhinoWorldProbe.multiplyMatrices(root.matrixWorld,scratchMat).elements;
            const lower=e[13]+e[1]*(e[1]<0?box.max.x:box.min.x)+e[5]*(e[5]<0?box.max.y:box.min.y)+e[9]*(e[9]<0?box.max.z:box.min.z);
            if(lower<rhinoPads[group]){
              const a=geo.getAttribute('position');
              for(let k=0;k<a.count;k++)rhinoPads[group]=Math.min(rhinoPads[group],e[13]+e[1]*a.getX(k)+e[5]*a.getY(k)+e[9]*a.getZ(k));
            }
          }
        }
        if(falconAction&&activeCharacterId==='cyber_falcon'){
          const name=spec.name;
          if(/^FalconXWingBlade_[0-3]_(64|84|104)$/.test(name)||/^FalconAirborneLeg_[LR]_(246|267|289)$/.test(name)
            ||/^FalconWristPlasmaBlade_[LR]_(56|120|179)$/.test(name)||/^FalconPeregrineHelm_(44|45|48|49)$/.test(name)){
            const center=falconAnchors.get(name)??new THREE.Vector3();
            center.copy(scratchPos);falconAnchors.set(name,center);falconTouched.add(name);
          }
          if(probeFalconFloor){
            const group=/^FalconAirborneLeg_[LR]_/.test(name)&&Number(name.slice(name.lastIndexOf('_')+1))>=240
              ? (name.includes('_L_')?0:1):2;
            const geom=batch.mesh.geometry;
            if(!geom.boundingBox)geom.computeBoundingBox();
            const box=geom.boundingBox!;
            const e=falconWorldProbe.multiplyMatrices(root.matrixWorld,scratchMat).elements;
            const lower=e[13]+e[1]*(e[1]<0?box.max.x:box.min.x)+e[5]*(e[5]<0?box.max.y:box.min.y)+e[9]*(e[9]<0?box.max.z:box.min.z);
            if(lower<falconDockHeights[group]){
              const a=geom.getAttribute('position');
              for(let j=0;j<a.count;j++){
                falconDockHeights[group]=Math.min(falconDockHeights[group],e[13]+e[1]*a.getX(j)+e[5]*a.getY(j)+e[9]*a.getZ(j));
              }
            }
          }
        }
        if(activeCharacterId==='m_crab'&&action?.kit==='m_crab'&&'move' in action){
          const name=spec.name;
          const support=p<.25?/^CrabWalkingLeg_[LR]_[012]_69$/:/^CrabFortressLeg_[LR]_[01]_144$/;
          const roleAnchor=(action.move==='lure'&&p>=.88&&/^CrabWalkingLeg_[LR]_0_69$/.test(name))||
            (action.move==='shutter'&&CRAB_SHUTTER_PLATES[action.form].some(k=>k===name))||
            (action.move==='breakwater'&&/^CrabSiegePincerJaw_[LR]_138$/.test(name));
          if(support.test(name)||name==='CrabCarapaceSpike_0'||/^CrabSiegePincerJaw_R_(110|126|138)$/.test(name)||crabNozzle||roleAnchor){
            const v=crabForgeAnchors.get(name)??new THREE.Vector3();
            v.set(0,0,name==='CrabSiegePincerJaw_L_84'?.68:0).applyMatrix4(scratchMat);
            crabForgeAnchors.set(name,v);crabForgeActive.add(name);
            if(crabNozzle){
              const label='CrabPinAxis',dir=crabForgeAnchors.get(label)??new THREE.Vector3();
              dir.set(0,0,1.38).applyMatrix4(scratchMat);
              crabForgeAnchors.set(label,dir);crabForgeActive.add(label);
            }
          }
        }
        if(stegoLoaded&&armShape&&(armShape.role==='foreleg'||armShape.role==='hindleg')){
          const k=(armShape.role==='hindleg'?2:0)+(armShape.side>0?1:0);
          stegoLoadBanks[k].push({batch,i,u:armShape.segU});
          if(armShape.segU>=.70){
            const geo=batch.mesh.geometry.getAttribute('position'),low=stegoLoadedMin[k];
            stegoFootMat.multiplyMatrices(root.matrixWorld,scratchMat);
            for(let h=0;h<geo.count;h++){
              stegoFootProbe.fromBufferAttribute(geo,h).applyMatrix4(stegoFootMat);
              if(stegoFootProbe.y<low.y){
                low.y=stegoFootProbe.y;
                low.point.copy(stegoFootProbe).applyMatrix4(stegoInverse);
              }
            }
          }
        }
        if(activeCharacterId==='j_stegosaurus' && (p<.25||p>=.88) && armShape) {
          const index=Math.floor(Number(spec.name.slice(spec.name.lastIndexOf('_')+1))/2);
          const group=armShape.role==='foreleg'&&p<.25&&armShape.segU>=.88&&((index-52)%24===23)
            ? 0:armShape.role==='hindleg'&&armShape.segU>=.90&&((index-76)%4===0)?2:-1;
          const foot=group<0?-1:group+(armShape.side>0?1:0);
          if(foot>=0&&stegoFootTouched[foot]<FOOT_PARTS){
            const k=foot*FOOT_PARTS+stegoFootTouched[foot]++;
            stegoFootMatrices[k].copy(scratchMat);
            stegoFootGeometry[k]=batch.mesh.geometry.getAttribute('position');
          }
        }
        if(activeCharacterId==='j_stegosaurus'&&(p<.25||p>=.88)){
          const name=spec.name;
          const slot=p>=.88?(name==='StegoGreatTachi_80'?0:name==='StegoGreatTachi_220'?1:
            name==='StegoGreatTachi_358'?2:name==='StegoHaloBlade_0_28'?3:
            name==='StegoSamuraiChestMirror_0'?4:name==='StegoGreatTachi_0'?5:
            name==='StegoSamuraiSodeArm_478'?6:name==='StegoSamuraiSodeArm_479'?7:
            name==='StegoSamuraiSodeArm_176'?8:name==='StegoSamuraiSodeArm_177'?9:
            name==='StegoHaloBlade_2_28'?10:name==='StegoHaloBlade_6_28'?11:name==='StegoHaloBlade_11_28'?12:-1)
            :(name==='StegoHaloBlade_0_22'?8:name==='StegoHaloBlade_1_22'?9:-1);
          if(slot>=0){
            stegoForgePoints[slot].set(0,0,slot===3||slot===4||slot===8||slot===9?.18:0).applyMatrix4(scratchMat);
            stegoForgeTouched[slot]=1;
          }
        }
        if(p<.25 && activeCharacterId==='j_stegosaurus' && armShape?.role==='tail' &&
            spec.geoKind==='pointedKneeSpire' && spec.group==='six_wheels') {
          const segment=Math.round(armShape.segU*179);
          if(segment===156||segment===174) {
            const blade=(segment===156?0:2)+(armShape.side>0?1:0);
            // Ends of the existing beveled spike mesh's local vertical spine.
            stegoBladeSpans[blade][0].set(0,-.28,0).applyMatrix4(scratchMat);
            stegoBladeSpans[blade][1].set(0,.37,0).applyMatrix4(scratchMat);
            stegoBladeTouched[blade]=1;
          }
        }
        scratchMat.toArray(arr, i * 16);

        if (spec.spinRole === 'sword_blade') {
          swordRootLocal.set(0, -0.78, 0).applyMatrix4(scratchMat);
          swordTipLocal.set(0, 0.92, 0).applyMatrix4(scratchMat);
        } else if (spec.spinRole === 'cannon_barrel') {
          ionMuzzleLocal.set(0, 0, 0.68).applyMatrix4(scratchMat);
        }
      }

      batch.mesh.instanceMatrix.needsUpdate = true;
      batch.stressAttr.needsUpdate = true;
    }

    if(stegoLoaded)for(let k=0;k<4;k++){
      const contact=stegoLoadedMin[k];
      const dy=Number.isFinite(contact.y)?Math.max(0,.025-contact.y):0;
      if(dy<=0)continue;
      contact.point.addScaledVector(stegoUp,dy);
      for(const {batch,i,u} of stegoLoadBanks[k]){
        const lift=dy*THREE.MathUtils.smoothstep(u,.15,.69),m=batch.mesh.instanceMatrix.array,off=i*16;
        m[off+12]+=stegoUp.x*lift;m[off+13]+=stegoUp.y*lift;m[off+14]+=stegoUp.z*lift;
      }
    }

    if(activeCharacterId==='skydragon'&&skyLinks.length){
      // Resolve metal rods from the *rendered* seat matrices after articulation,
      // not from pre-solver coordinates. Do not add any virtual hit surface.
      for(const joint of skyLinks){
        joint.a.mesh.getMatrixAt(joint.a.row,skyBindMatrix);
        skyBindFrom.setFromMatrixPosition(skyBindMatrix);
        joint.b.mesh.getMatrixAt(joint.b.row,skyBindMatrix);
        skyBindTo.setFromMatrixPosition(skyBindMatrix);
        skyBindAxis.subVectors(skyBindTo,skyBindFrom);
        const length=skyBindAxis.length();
        if(length<1e-5)skyBindAxis.set(0,0,1);else skyBindAxis.divideScalar(length);
        // A two-bar linkage opens/folds its real knee. Both shafts stay their
        // manufactured length; conservation is by instance identity AND size.
        skyBindPlane.fromArray(joint.def.bend).addScaledVector(skyBindAxis,-skyBindAxis.dot(skyBindPlane));
        if(skyBindPlane.lengthSq()<1e-5){
          skyBindPlane.set(1,0,0).addScaledVector(skyBindAxis,-skyBindAxis.x);
          if(skyBindPlane.lengthSq()<1e-5)skyBindPlane.set(0,0,1).addScaledVector(skyBindAxis,-skyBindAxis.z);
        }
        skyBindKnee.copy(skyBindFrom).lerp(skyBindTo,.5)
          .addScaledVector(skyBindPlane.normalize(),Math.sqrt(Math.max(0,joint.def.half**2-length**2*.25)));
        const radial=joint.def.rad/SKY_LINK_TEMPLATE_RADIUS;
        skyBindScale.set(radial,radial,joint.def.half+.072);
        for(let i=0;i<2;i++){
          const a=i===0?skyBindFrom:skyBindKnee,b=i===0?skyBindKnee:skyBindTo,seat=i===0?joint.first:joint.second;
          skyBindMiddle.copy(a).lerp(b,.5);
          skyBindQuat.setFromUnitVectors(skyBindForward,skyBindAxis.subVectors(b,a).normalize());
          skyBindMatrix.compose(skyBindMiddle,skyBindQuat,skyBindScale);
          seat.mesh.setMatrixAt(seat.row,skyBindMatrix);
          seat.mesh.instanceMatrix.needsUpdate=true;
        }
      }
    }

    // Finalize 14-subassembly centroids & velocities + live multibody telemetry
    for (let s = 0; s < 14; s++) {
      const cnt = subAsmCounts[s];
      const sample = subAsmSamples[s];
      if (cnt > 0) {
        const cx = subAsmAccumPos[s * 3] / cnt;
        const cy = subAsmAccumPos[s * 3 + 1] / cnt;
        const cz = subAsmAccumPos[s * 3 + 2] / cnt;
        if (hasPrevPositions) {
          sample.vx = (cx - subAsmPrevPos[s * 3]) * invDt;
          sample.vy = (cy - subAsmPrevPos[s * 3 + 1]) * invDt;
          sample.vz = (cz - subAsmPrevPos[s * 3 + 2]) * invDt;
        } else {
          sample.vx = 0;
          sample.vy = 0;
          sample.vz = 0;
        }
        sample.x = cx;
        sample.y = cy;
        sample.z = cz;
        subAsmPrevPos[s * 3] = cx;
        subAsmPrevPos[s * 3 + 1] = cy;
        subAsmPrevPos[s * 3 + 2] = cz;
      }
    }

    if (Number.isFinite(minX) && totalMass > 0) {
      liveTelemetry.bboxMin.set(minX, Math.max(0, minY), minZ);
      liveTelemetry.bboxMax.set(maxX, maxY, maxZ);
      liveTelemetry.comX = sumMassX / totalMass;
      liveTelemetry.comY = sumMassY / totalMass;
      liveTelemetry.comZ = sumMassZ / totalMass;
      liveTelemetry.kineticEnergyKJ = sumKineticJ * 0.001;
      liveTelemetry.angularMomentumKNms = Math.hypot(angMomX, angMomY, angMomZ) * 0.001;
      liveTelemetry.peakStressMpa = peakStress;
    }

    hasPrevPositions = true;
  };

  const snapshotRoleMeshes = (expected:'j_stegosaurus'|'m_jellyfish'|'m_crab'|'m_octopus'|'grimlock'|'skydragon'|'j_brachiosaurus'|'j_velociraptor'|'j_spinosaurus'|'j_ankylosaurus'|'j_parasaurolophus'|'j_dilophosaurus'|'j_allosaurus'|'j_pteranodon'|'sh_zhuque'): GrimlockInspectionSnapshot | null => {
    if (activeCharacterId !== expected) return null;
    const geometry = new Map<string, THREE.BufferGeometry>(), parts: GrimlockInspectionPart[] = [];
    const worldPart = new THREE.Matrix4();
    try {
      for (const batch of batches) {
        if (!batch.mesh.visible) continue;
        const world = readObjectWorld(batch.mesh);
        for (let row = 0; row < batch.parts.length; row++) {
          const spec = batch.parts[row], geo = spec.geoKind;
          if (!geometry.has(geo)) {
            // Copy the base buffers. Never return a view of the animated batch or its per-part shader state.
            geometry.set(geo, geoKit[geo].clone());
          }
          const rgb = getActiveBaseMats(activeCharacterId)[spec.matKey].color;
          batch.mesh.getMatrixAt(row, worldPart);
          worldPart.premultiply(world);
          parts.push({id:spec.id,name:spec.name,geometryKey:geo,materialKey:spec.matKey,
            color:[rgb.r,rgb.g,rgb.b],matrix:worldPart.toArray()});
        }
      }
    } catch (error) {
      for (const copy of geometry.values()) copy.dispose();
      throw error;
    }
    const dispose = () => { for (const copy of geometry.values()) copy.dispose(); geometry.clear(); };
    return { parts: parts.sort((a,b)=>a.id-b.id), geometry, dispose };
  };

  // Query the actual low point of the staged solid meshes, not the clamped HUD
  // bounds. Analytic AABB support prunes instances before the exact vertex scan.
  const floorMatrix = new THREE.Matrix4();
  const readConservedPartFloor = () => {
    root.updateWorldMatrix(true, true);
    let lowest = Infinity;
    for (const { mesh, parts } of batches) {
      const geometry = mesh.geometry;
      if (!geometry.boundingBox) geometry.computeBoundingBox();
      const box = geometry.boundingBox;
      const positions = geometry.getAttribute('position');
      if (!box || !positions) continue;
      for (let i = 0; i < parts.length; i++) {
        mesh.getMatrixAt(i, floorMatrix);
        floorMatrix.premultiply(mesh.matrixWorld);
        const e = floorMatrix.elements;
        const bound = e[13] + e[1] * (e[1] >= 0 ? box.min.x : box.max.x)
          + e[5] * (e[5] >= 0 ? box.min.y : box.max.y)
          + e[9] * (e[9] >= 0 ? box.min.z : box.max.z);
        if (bound >= lowest) continue;
        for (let j = 0; j < positions.count; j++) {
          const y = e[13] + e[1] * positions.getX(j) + e[5] * positions.getY(j) + e[9] * positions.getZ(j);
          if (y < lowest) lowest = y;
        }
      }
    }
    return lowest;
  };

  const auditConservation = () => {
    let totalParts = 0;
    let visibleParts = 0;
    let minScaleComponent = Infinity;

    for (const batch of batches) {
      const isBatchVisible = batch.mesh.visible;
      const arr = batch.mesh.instanceMatrix.array;
      for (let i = 0; i < batch.parts.length; i++) {
        totalParts++;
        const o = i * 16;
        const sx = Math.hypot(arr[o], arr[o + 1], arr[o + 2]);
        const sy = Math.hypot(arr[o + 4], arr[o + 5], arr[o + 6]);
        const sz = Math.hypot(arr[o + 8], arr[o + 9], arr[o + 10]);
        const localMin = Math.min(sx, sy, sz);
        if (localMin < minScaleComponent) minScaleComponent = localMin;
        if (isBatchVisible && localMin > 0.05) {
          visibleParts++;
        }
      }
    }

    return {
      characterId: activeCharacterId,
      totalParts,
      visibleParts,
      drawCalls: batches.length,
      minScaleComponent: Number(minScaleComponent.toFixed(3)),
      xrayGroup: activeXRayGroup,
    };
  };

  return {
    root,
    get totalPartCount() {
      return activePartCount;
    },
    get drawCallCount() {
      return batches.length;
    },
    setCharacter,
    getCharacter: () => activeCharacterId,
    setXRayGroup,
    getXRayGroup: () => activeXRayGroup,
    setAnomalyBehaviorMode,
    getAnomalyBehaviorMode: () => activeAnomalyBehaviorMode,
    setMaterialOptics,
    raycastPart,
    setHoveredPart,
    readConservedPartFloor,
    readInspectionPart: (globalPartId, matrix) => {
      const entry = inspectionParts.get(globalPartId);
      if (!entry) return null;
      entry.batch.mesh.getMatrixAt(entry.index, matrix);
      return {
        name: entry.batch.parts[entry.index].name,
        geometry: entry.batch.mesh.geometry, material: entry.batch.mesh.material,
      };
    },
    triggerPartClickImpulse,
    getLiveTelemetry: () => liveTelemetry,
    getCannonPhysicsSnapshot: () => cannonConstraints.state,
    getStegoBucklerSpan,
    getStegoLatticeAnchors,
    getStegoForgeAnchor,
    getStegoTachiGrip,
    getStegoTachiPath,getStegoDrawVertices,getStegoHullProjection,
    getStegoFootOrigins,
    getStegoTailSpans,
    getCrabRoleBounds,getCrabRolePads,getCrabMorphFloor,getCrabSiegePincers,getCrabBeastTipVertices,getCrabForgeAnchors,getFalconForgeAnchors,getFalconDockHeights,getRhinoForgeAnchors,getRhinoGroundPads,getSharkForgeAnchors,getSharkFloorY,getSharkSupportPoints,getScorpionForgeAnchors,getScorpionGroundPads,getScorpionSupportPoints,getBatForgeAnchors,getBatFloor,getBatSupportPoints,getElephantForgeAnchors,getElephantBladeContact,getElephantPads,getElephantSupportPoints,getSpiderSilkGeometry,getSpiderSilkProjection,getGrimlockGeometry,getGrimlockProjection,getDevastatorGeometry,getDevastatorProjection,getSuperionFlightGeometry,getSuperionProjection,getBeeGeometry,getBeeProjection,getOptimusRoadGeometry,getOptimusRoadProjection,getRooGround,getRooSurface,getRooHull,getRooProjection,getTigerGround,getTigerClaws,getTigerHull,getTigerProjection,getPandaGround,getPandaShapes,getPandaPlayerHull,getPandaProjection,getChimpHull,getChimpGround,getChimpPads,getChimpProjection,getCrocGround,getCrocFaces,getCrocProjection,getDragonAnchors,getDragonGeometry,getDragonProjection,getTriGround,getTriVertices,getTriProjection,getJellyContactVertices,getJellyHullProjection,getChameleonAnchors,getChameleonFeet,getChameleonHullProjection,getChameleonTipVertices,
    getOctopusContactPaths,getOctopusBodyBounds,getOctopusBedFloor,
    getOctopusForgeCups,getOctopusPressureNozzle,getOctopusFlowSources,
    snapshotGrimlockInspection:()=>snapshotRoleMeshes('grimlock'),
    snapshotSkyDragonInspection:()=>snapshotRoleMeshes('skydragon'),
    getSkyDragonGeometry:()=>skyProbe,
    getZhuqueGeometry:()=>zhuProbe,
    snapshotCrabInspection:()=>snapshotRoleMeshes('m_crab'),
    snapshotJellyInspection:()=>snapshotRoleMeshes('m_jellyfish'),
    snapshotStegoInspection:()=>snapshotRoleMeshes('j_stegosaurus'),
    snapshotOctopusInspection:()=>snapshotRoleMeshes('m_octopus'),
    snapshotZhuqueInspection:()=>snapshotRoleMeshes('sh_zhuque'),
    getPteranodonGeometry:()=>pteraProbe,
    snapshotPteranodonInspection:()=>snapshotRoleMeshes('j_pteranodon'),
    getAllosaurusGeometry:()=>alloProbe,
    snapshotAllosaurusInspection:()=>snapshotRoleMeshes('j_allosaurus'),
    getDilophosaurusGeometry:()=>diloProbe,
    getParasaurolophusGeometry:()=>paraProbe,
    getAnkylosaurusGeometry:()=>ankyloProbe,
    getSpinosaurusGeometry:()=>spinoProbe,
    getVelociraptorGeometry:()=>raptorProbe,
    getBrachioGeometry:()=>brachioProbe,
    snapshotDilophosaurusInspection:()=>snapshotRoleMeshes('j_dilophosaurus'),
    snapshotParasaurolophusInspection:()=>snapshotRoleMeshes('j_parasaurolophus'),
    snapshotAnkylosaurusInspection:()=>snapshotRoleMeshes('j_ankylosaurus'),
    snapshotSpinosaurusInspection:()=>snapshotRoleMeshes('j_spinosaurus'),
    snapshotVelociraptorInspection:()=>snapshotRoleMeshes('j_velociraptor'),
    snapshotBrachiosaurusInspection:()=>snapshotRoleMeshes('j_brachiosaurus'),
    getSubAssemblySamples: () => subAsmSamples,
    getSwordBladeEndpoints,
    getIonCannonMuzzleWorld,
    getJetpackNozzlesWorld,
    getMatrixCoreWorld,
    getTransformSmoothingTelemetry: () => partSmoother.getTelemetry(),
    update,
    auditConservation,
    dispose: () => {
      inspectionParts.clear();
      clearFaceTrim();
      for (const b of batches) {
        b.mesh.geometry.dispose();
        b.mesh.dispose();
      }
      geoKit.dispose();
      for (const entry of skyDragonClonedMats) entry.mat.dispose();
      skyDragonClonedMats.length = 0;
      skyDragonBaseMats = null;
      matLib.dispose();
      xrayPresentation.dispose();
    },
  };
}
