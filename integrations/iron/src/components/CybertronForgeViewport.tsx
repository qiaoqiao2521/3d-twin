import {newRooDrive,stepRooDrive,rooDrivePose,rooNeutral,rooCarry,rooGate,rooGround,rooReady,rooSeatSupported,rooSpace,sampleRoo,rooAdvanceFrame,rooRMove,ROO_BINDINGS,ROO_TEXT,ROO_TIMES,type RooMove,type RooPose,type RooSeat} from '../forge/kangarooImpulse';
import type {RooForm,RooSide,RooV} from '../forge/kangarooRoleBody';
import {rooStrike,rooSpend} from '../engine/cybertronCombatEngine';
import {rooPortrait,rooPortraitAxes} from '../engine/kangarooPortrait';
import {rooFinishStage,rooContactWitness,ROO_CONTACT_STYLE} from '../engine/kangarooFinishStage';
import {sampleTiger,stepTigerDrive,tigerFoldCarry,tigerGroundGate,tigerNewDrive,tigerRest,tigerSpace,tigerSupported,tigerTick,tigerTurn,tigerWalking,tigerWindow,solveTigerFloor,TIGER_ACTION,TIGER_DEMO,TIGER_DUR,TIGER_KEYS,type TigerImpulse,type TigerMove,type TigerPose} from '../forge/tigerProwlActions';
import type {TigerForm,TigerPoint,TigerSide} from '../forge/tigerRoleBody';
import {tigerResolve,spendTigerCross} from '../engine/cybertronCombatEngine';
import {tigerCamera,tigerCameraAxes} from '../engine/tigerContactCamera';
import {advancePanda,pandaBlock,pandaFoldPose,pandaGroundFix,pandaHoldPose,pandaLoadedSeat,pandaNewStride,pandaRest,pandaTravel,pandaTurn,pandaWalk,samplePanda,stepPandaStride,PANDA_DEMO,PANDA_KEYS,PANDA_LENGTH,PANDA_NAMES,type PandaGrip,type PandaMove,type PandaPose,type PandaSide} from '../forge/pandaForgeActions';
import type {PandaForm,PandaPoint} from '../forge/pandaRoleBody';
import {pandaGripContact,pandaResolve,pandaSpend} from '../engine/cybertronCombatEngine';
import {pandaCamera,pandaCameraAxes} from '../engine/pandaPortrait';
import {advanceChimp,chimpCanReturn,chimpCorrection,chimpFoldStance,chimpGate,chimpRest,chimpTravel,chimpWalk,
 newChimpStride,sampleChimp,stepChimpStride,CHIMP_DEMO,CHIMP_LABEL,CHIMP_TIME,type ChimpForm,type ChimpLoad,type ChimpMove,type ChimpPoint,type ChimpPose} from '../forge/chimpForgeActions';
import {closeChimpChain,resolveChimpStroke,spendChimpChain} from '../engine/cybertronCombatEngine';
import {chimpPortrait,chimpPortraitAxes} from '../engine/chimpPortrait';
import {crocFoldClearance} from '../forge/crocodileRoleBody';
import {activeZhuMap,ZHU_MOVES,beginZhuStroke,stampZhuStroke,canZhuSweep,cancelZhuReturn,gateZhu,poseZhu,restZhu,setZhuFlight,stepZhu,tickZhu,zhuInBeat,zhuMatchForm,type ZhuForm,type ZhuMove,type ZhuSide} from '../forge/zhuqueActions';
import {placeZhu,zhuBeat,zhuScreen,type ZhuCast} from '../engine/zhuqueMatch';
import {zhuPortrait,type ZhuCue} from '../forge/zhuqueCamera';
import {PTERA_KEYS,PTERA_MOVES,canPteraGlide,gatePtera,posePtera,restPtera,setPteraFlight,stepPtera,tickPtera,type PteraForm,type PteraMove,type PteraSide} from '../forge/pteranodonActions';
import {pteraBeat,pteraCover,placePtera,stepPteraPulse,type PteraCast,type PteraImpact,type PteraPulse} from '../engine/pteranodonMatch';
import {pteraPortrait,type PteraCue} from '../forge/pteranodonCamera';
import {ALLO_KEYS,ALLO_MOVES,driveAllo,gateAllo,idleAllo,poseAllo,restAllo,tickAllo,type AlloCarry,type AlloForm,type AlloMove,type AlloSide} from '../forge/allosaurusActions';
import {finishAlloBeat,placeAllo,coverAlloBolt,liveAlloCatch,type AlloCast} from '../engine/allosaurusMatch';
import {alloPortrait,type AlloCue} from '../forge/allosaurusCamera';
import {DILO_KEYS,DILO_MOVES,diloBranch,driveDilo,gateDilo,idleDilo,poseDilo,restDilo,tickDilo,type DiloCarry,type DiloForm,type DiloMove,type DiloSide} from '../forge/dilophosaurusActions';
import {finishDiloBeat,placeDilo,screenDiloBolt,type DiloCast} from '../engine/dilophosaurusMatch';
import {diloPortrait,type DiloCue} from '../forge/dilophosaurusCamera';
import {PARA_KEYS,PARA_MOVES,drivePara,gatePara,idlePara,posePara,restPara,tickPara,type ParaForm,type ParaMove,type ParaRegister,type ParaTune} from '../forge/parasaurolophusActions';
import {finishParaBeat,marchParaWave,paraWaveRadius,placePara,type ParaCast,type ParaWave} from '../engine/parasaurolophusMatch';
import {paraPortrait,type ParaCue} from '../forge/parasaurolophusCamera';
import {ANKYLO_KEYS,ANKYLO_MOVES,bleedAnkylo,driveAnkylo,emptyAnkyloPressure,gateAnkylo,idleAnkylo,poseAnkylo,restAnkylo,tickAnkylo,type AnkyloForm,type AnkyloMove,type AnkyloSide} from '../forge/ankylosaurusActions';
import {absorbAnkyloBolt,finishAnkyloBeat,placeAnkylo,type AnkyloCast} from '../engine/ankylosaurusMatch';
import {ankyloPortrait,type AnkyloCue} from '../forge/ankylosaurusCamera';
import {SPINO_KEYS,SPINO_MOVES,driveSpino,gateSpino,idleSpino,poseSpino,restSpino,tickSpino,validSpino,type SpinoForm,type SpinoMoor,type SpinoMove,type SpinoSide} from '../forge/spinosaurusActions';
import {finishSpinoBeat,placeSpino,type SpinoCast} from '../engine/spinosaurusMatch';
import {spinoPortrait,type SpinoCue} from '../forge/spinosaurusCamera';
import {RAPTOR_INPUT,RAPTOR_MOVES,driveRaptor,gateRaptor,restRaptor,sampleRaptorIdle,sampleRaptorMove,tickRaptor,validRaptorMark,type RaptorForm,type RaptorMark,type RaptorMove,type RaptorSide} from '../forge/velociraptorActions';
import {placeRaptor,resolveRaptorBeat,type RaptorCast} from '../engine/velociraptorMatch';
import {sampleRaptorCut,type RaptorCue} from '../forge/velociraptorCamera';
import {sampleBrachioPortrait,type BrachioPortrait} from '../forge/brachiosaurusCamera';
import {BRACHIO_KEYS,BRACHIO_MOVES,advanceBrachioMove,brachioMoveGate,newBrachioDrive,sampleBrachioIdle,sampleBrachioMove,stepBrachioDrive,validBrachioLock,type BrachioForm,type BrachioMove} from '../forge/brachiosaurusActions';
import {settleBrachioGeometry,resolveBrachioBeat,type BrachioSight,type BrachioAction} from '../engine/brachiosaurusMatch';
import {sampleSkyContactCamera,type SkyConfirmedContact} from '../forge/skyDragonCamera';
import {advanceSkyAction,restrictSkyContact,sampleSkyAction,sampleSkyIdle,skyMoveGate,skyBodyBeatBand,stepSkyPilot,SKY_MOVES,type SkyForm,type SkyMove,type SkySide,type SkyPoint,type SkyProbe} from '../forge/skyDragonActions';
type cSkyBands=[Exclude<SkyProbe,'mouth'>,Exclude<SkyProbe,'mouth'>,Exclude<SkyProbe,'mouth'>];
import {advanceSkyMouthPulse,launchSkyMouthPulse,resolveSkyBodyContact,type SkyMouthPulse} from '../engine/cybertronCombatEngine';
import {advanceSilk,newSilkDrive,plantSilk,sampleSilkWalk,sampleSpiderSilk,settleSilk,silkGate,silkWorld,stepSilkDrive,suppressSilkRepeat,SILK_MOVES,
 type SilkForm,type SilkHull,type SilkMove,type SilkPlants,type SilkPoint,type SilkSide} from '../forge/spiderSilkStance';
import {getLockedDrone,placeSpiderCombatWeb,stepSpiderCombatWeb,makeSilkBolt,stepSilkBolt,resolveSpiderStrike,resolveOptimusStrike,type SpiderCombatWeb,type DuoCombatActor} from '../engine/cybertronCombatEngine';
import {duoContactWeight,duoFocusLineAlpha,duoHitstopSeconds,duoImpactFrameSeconds,stepDuoContactEnvelope,type DuoContactKind} from '../engine/duoCombatVfx';
import {spiderSilkCameraDirections,sampleSpiderSilkCamera} from '../engine/spiderSilkCamera';
import {advanceGrim,canGrimWithdraw,carryGrimPosture,grimGate,grimGround,grimWorld,newGrimDrive,plantGrim,sampleGrimDrive,sampleGrimlockCommand,stepGrimDrive,suppressGrimRepeat,GRIM_ACTIONS,type GrimForm,type GrimHull,type GrimMove,type GrimPlant,type GrimPoint,type GrimPose,type GrimSide} from '../forge/grimlockCommandStance';
import {advanceGrimBreath,launchGrimBreath,resolveGrimChallenge,resolveGrimMesh,type GrimBreath} from '../engine/cybertronCombatEngine';
import {grimlockCameraDirections,sampleGrimlockCamera} from '../engine/grimlockCommandCamera';
import {advanceDev,devGate,devGround,devWorld,earnDevPressure,newDevDrive,plantDev,sampleDevDrive,sampleDevastatorHydraulics,spendDevPressure,stepDevDrive,stepDevPressure,devTransportFloor,suppressDevRepeat,DEV_LABEL,DEV_TUNE,type DevForm,type DevFrame,type DevHull,type DevMove,type DevPlant,type DevPoint,type DevSide} from '../forge/devastatorHydraulics';
import {resolveDevastatorTool,spendDevastatorRoller} from '../engine/cybertronCombatEngine';
import {devastatorToolDirections,sampleDevastatorToolCamera} from '../engine/devastatorToolCamera';
import {sampleSuperionCamera,superionCameraDirections} from '../engine/superionVectorCamera';
import {advanceSuperion,newSuperionDrive,sampleSuperionCruise,sampleSuperionVector,stepSuperionDrive,superionBranch,superionGate,superionLeadSpeed,superionWorld,suppressSuperionRepeat,SUPERION_LABEL,SUPERION_TIMES,type SuperionForm,type SuperionFrame,type SuperionHull,type SuperionMove,type SuperionPoint,type SuperionSide} from '../forge/superionVectorFlight';
import {advanceSuperionPulse,clearSuperionEffects,launchSuperionPulse,resolveSuperionVector,spendSuperionVector,tapSuperionCanard,type SuperionPulse} from '../engine/cybertronCombatEngine';
import {advanceBee,beeAim,beeGate,beeGround,beeWorld,newBeeDrive,plantBee,sampleBeeDrive,sampleBumblebee,stepBeeDrive,suppressBeeRepeat,BEE_DEMO,BEE_LABEL,BEE_TIMES,type BeeForm,type BeeHull,type BeeMove,type BeePlant,type BeePoint,type BeePose,type BeeSide} from '../forge/bumblebeeScoutActions';
import {beeMitts,clearBeeLift,emitBeeNeedle,spendBeeRise,updateBeeNeedle,type BeeShot} from '../engine/cybertronCombatEngine';
import {beeScoutCameraDirections,sampleBeeScoutCamera} from '../engine/bumblebeeScoutCamera';
import {advanceOp,blendOpPose,newOpDrive,opCanBranch,opDriveTurn,opGate,opPacketTrim,opTransformPath,plantOp,sampleOpDrive,sampleOptimusRoad,solveOpFloor,stepOpDrive,suppressOpRepeat,OP_LABEL,OP_TIME,type OpFeet,type OpForm,type OpMove,type OpPoint,type OpPose} from '../forge/optimusRoadActions';
import {makeOptimusPacket,spendDuoFinisher,stepOptimusPacket,type OptimusPacket} from '../engine/cybertronCombatEngine';
import {optimusRoadCameraDirections,sampleOptimusRoadCamera} from '../engine/optimusRoadCamera';
import {advanceCroc,crocBranch,crocFoldStance,crocGate,crocLockedPitch,crocPath,crocWindow,newCrocStride,plantCroc,sampleCroc,sampleCrocStride,solveCrocGround,stepCrocStride,CROC_DEMO,CROC_DURATION,CROC_LABEL,type CrocForm,type CrocMove,type CrocPlants,type CrocPoint,type CrocPose} from '../forge/crocodileForgeActions';
import {crocCameraDirections,sampleCrocCamera} from '../engine/crocodilePocketCamera';
import {catchCrocShoulder,crocNativeGrip,recheckCrocGrip,releaseCrocGrip,resolveCrocNative,spendCrocVise,trackCrocTraffic} from '../engine/cybertronCombatEngine';
import {advanceDragon,dragonBranch,dragonGate,dragonPath,dragonVaneRebound,dragonWindow,DRAGON_REBOUND_PHASE,newDragonDrift,sampleDragon,sampleDragonDrift,stepDragonDrift,DRAGON_DEMO,DRAGON_DURATION,DRAGON_LABEL,type DragonForm,type DragonMove,type DragonPoint,type DragonPose} from '../forge/dragonflyForgeActions';
import {dragonCameraDirections,sampleDragonCamera} from '../engine/dragonflyInterceptCamera';
import {readDragonCrossing,resolveDragonContact,resolveDragonVane,spendDragonLock,trackDragonFlights} from '../engine/cybertronCombatEngine';
import {advanceTri,braceTri,plantTri,restTri,sampleTri,sampleTriMarch,solveTriGround,stepTriMarch,triFoldClearance,triFoldStance,triGate,triHoldWindow,triLocal,triShieldSegments,TRI_DEMO,TRI_DURATION,TRI_LABEL,type TriForm,type TriMove,type TriPlants,type TriPoint,type TriPose} from '../forge/triceratopsForgeActions';
import {catchTriPlate,resolveTriContact,spendTriPass} from '../engine/cybertronCombatEngine';
import {sampleTriGateCamera,triGateDirections} from '../engine/triceratopsGateCamera';
import {advanceJelly,advanceJellyDwell,jellyDuration,jellyReady,jellySleeveWindow,type JellyDwell,blendJellyPose,coastJelly,jellyCanBranch,jellyGate,jellyLocal,jellyReadWindow,jellyWaterCorrection,newJellyDrift,sampleJelly,sampleJellyDrift,stepJellyDrift,JELLY_DEMO,JELLY_DURATION,JELLY_LABEL,type JellyForm,type JellyMove,type JellyPoint,type JellyPose} from '../forge/jellyfishForgeActions';
import {brushJellyBolt,jellyCuffHullContacts,readJellyCurrent,resolveJellyDepth,spendJellyLadder} from '../engine/cybertronCombatEngine';
import {jellyShotDirections,sampleJellyCurtainCamera} from '../engine/jellyfishCurtainCamera';
import {sampleChameleon,advanceChameleon,canBranchChameleon,branchChameleonPose,gateChameleon,chameleonLocal,
  stepChameleonWalk,sidleChameleon,restChameleon,sampleChameleonWalk,chameleonFeet,solveChameleonFeet,chameleonAnchors,
  launchChameleonNeedle,advanceChameleonNeedle,chameleonMirrorStage,chameleonPinAim,shapeChameleonPin,steerChameleonNeedleAim,CHAMELEON_LABEL,CHAMELEON_DURATION,CHAMELEON_DEMO,
  type ChameleonForm,type ChameleonMove,type ChameleonPoint,type ChameleonPose,type ChameleonFeet,type ChameleonNeedle} from '../forge/chameleonForgeActions';
import {readChameleonTelegraph,resolveChameleonTongue,resolveChameleonSnub,resolveChameleonPin,chameleonVisorPoint,
  spendChameleonSplit,redirectChameleonBolts} from '../engine/cybertronCombatEngine';
import {sampleChameleonTongueCamera,chameleonShotDirections} from '../engine/chameleonTongueCamera';
import {advanceElephantMove,gateElephantMove,sampleElephantFrame,sampleElephantMarch,stepElephantMarch,initialElephantMarch,
  shiftElephantMarch,elephantWorldTravel,elephantHeading,elephantAnchorPaths,solveElephantSupport,plantElephantPillars,ELEPHANT_NAME,ELEPHANT_DURATION,ELEPHANT_SHOWCASE,
  type ElephantForm,type ElephantMove,type ElephantPoint,type ElephantPose,type ElephantPlantState} from '../forge/elephantForgeActions';
import {resolveElephantContact,resolveElephantPanels,spendElephantDoors} from '../engine/cybertronCombatEngine';
import {sampleElephantGateCamera,elephantGateDirections} from '../engine/elephantGateCamera';
import {sampleBatMembraneCamera,batMembraneSupport} from '../engine/batMembraneCamera';
import {advanceBatMove,gateBatMove,sampleBatFrame,sampleBatBrake,sampleBatDrift,stepBatDrift,initialBatDrift,holdBatGlide,planBatCast,
  batWorldTravel,batHeading,batPaths,BAT_HOVER,BAT_NAME,BAT_DURATION,BAT_SHOWCASE,type BatMove,type BatForm,type BatPoint,type BatDrift} from '../forge/batForgeActions';
import {resolveBatContact,sampleBatEarApproach,blockBatWindup,spendBatCurtain} from '../engine/cybertronCombatEngine';
import {sampleScorpionGroundCamera,scorpionSupportDirections} from '../engine/scorpionGroundCamera';
import {sampleScorpionFrame,advanceScorpionMove,gateScorpionMove,SCORPION_NAME,SCORPION_DURATION,SCORPION_SHOWCASE,
  initialScorpionGait,stepScorpionGait,sampleScorpionGait,swapScorpionDiagonal,scorpionGroundSupport,refineScorpionPads,planScorpionCast,scorpionWorldTravel,scorpionActionHeading,
  type ScorpionMove,type ScorpionForm,type ScorpionPoint} from '../forge/scorpionForgeActions';
import {resolveScorpionContact,blockScorpionRoof,spendScorpionRebound,scanScorpionGround} from '../engine/cybertronCombatEngine';
import {sampleSharkWaterCamera,sharkWaterSupportDirections} from '../engine/sharkWaterCamera';
import {resolveSharkAperture,resolveSharkSawTwist,spendSharkWeirCharge,slowSharkWeirBolts,type SharkPoint} from '../engine/cybertronCombatEngine';
import {advanceSharkMove,sampleSharkMove,sampleSharkSwim,initialSharkSwim,markSharkTrim,pumpSharkTail,stepSharkSwim,
  sharkHeading,sharkWorldTravel,sharkActionHeading,selectSharkTrack,sharkCastTrack,gateSharkMove,limitSharkDiveHeight,
  SHARK_LABEL,SHARK_DURATION,SHARK_SHOWCASE,type SharkMove,type SharkForm} from '../forge/sharkForgeActions';
import {sampleRhinoGroundCamera} from '../engine/rhinoGroundCamera';
import {resolveRhinoContact,resolveRhinoRotorPacket,resolveRhinoPlateLoad,spendRhinoSiegeCharge,type RhinoPoint} from '../engine/cybertronCombatEngine';
import {advanceRhinoMove,sampleRhinoMove,sampleRhinoMarch,initialRhinoDrive,brakeRhinoDrive,stepRhinoDrive,
  rhinoHeading,rhinoWorldTravel,rhinoGate,planRhinoShuntTurn,rhinoShuntHeading,rhinoLoadSupport,rhinoBarrelAim,rhinoHeatAction,rhinoHot,readRhinoPointers,setRhinoPointerHold,RHINO_MOVE_NAME,RHINO_MOVE_DURATION,RHINO_SHOWCASE,INITIAL_RHINO_PADS,solveRhinoGround,
  type RhinoPads,type RhinoPose,type RhinoForm,type RhinoMove,type RhinoPointerHolds} from '../forge/rhinoForgeActions';
import {sampleFalconContactCamera} from '../engine/falconContactCamera';
import {resolveFalconPhysicalStrike,resolveFalconOpticSurvey,resolveFalconWingWake,resolveFalconWristIntercept} from '../engine/cybertronCombatEngine';
import {pushCrabWithPalm,resolveCrabPinImpact,spendCrabBreakwaterCharge,resolveCrabBreakwater,type CrabDefensiveGeometry} from '../engine/cybertronCombatEngine';
import {resolveOctopusCupScrape,resolveOctopusPressureCone,OCTOPUS_PRESSURE_RANGE,octopusPressureRadius,octopusSonarCell,resolveOctopusSonar,octopusGyreCell,spendOctopusGyreCharge,bendOctopusGyreBolts,OCTOPUS_GYRE_RADIUS} from '../engine/cybertronCombatEngine';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MutableRefObject, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { bakeIndustrialHdrEnvironment } from '../engine/environmentAndVfx';
import { TransformiumAudioSynth } from '../engine/audioSynth';
import {
  DEFAULT_HORROR_AUDIO_CONFIG,
  type HorrorAudioModulatorConfig,
  type HorrorAudioTelemetry,
} from '../engine/horrorAudioModulator';
import { createAaaWeaponVfxRig } from '../engine/aaaWeaponVfx';
import {
  type CombatHudSnapshot,
  type CombatPartId,
  buildCombatHudSnapshot,
  computeLockOnAimSolution,
  createCombatArenaState,
  cycleLockedTarget,
  resetCombatArena,
  clearSignatureCombat,
  signatureFollowUpReady,
  signatureUsesImmediateR,
  stepRegionalSignatureModes,
  dilophosaurusEndpoints,
  previewSignatureCombat,
  resolvePlayerCannonShot,
  resolvePlayerMeleeSlash,
  resolvePlayerRadialBlast,
  resolveStegoGroundContact,resolveStegoDraw,
  resolveStegoTachi,
  resolveStegoPacket,
  takeStegoMirrorBolt,
  absorbStegoBucklerBolt,
  projectStegoLattice,
  resolveStegoLattice,
  spendStegoLatticeCharge,
  resolveSignatureCombat,
  setTargetFocusPart,
  stepCombatArena,
  triggerCombatGuard,
  triggerCombatOverdriveBurst,
} from '../engine/cybertronCombatEngine';
import { advanceOctopusContactPhase,octopusBattleDuration,isBodySignatureKit,sampleSignatureArticulation,type SignatureArticulation } from '../forge/signatureArticulation';
import { advanceCrabCast,sampleCrabArticulation,crabBattleDuration,type CrabBeat } from '../forge/crabSiegeArticulation';
import { sampleCrabSiegeCamera } from '../engine/crabSiegeCamera';
import { advanceStegoCast,sampleStegoArticulation,type StegoBeat } from '../forge/stegoTailArticulation';
import { sampleStegoSweepCamera } from '../engine/stegoSweepCamera';
import { advanceStegoForgeMove,sampleStegoForgeMove,initialStegoFlight,stepStegoFlight,boostStegoFlight,sampleStegoSustainFlight,stegoForgeMoveGate,stegoGroundingCorrection,stegoGripSupported,STEGO_SEAT_WINDOW,initialStegoGround,stegoGroundStride,sampleStegoGround,STEGO_FORGE_ACTION_NAME,STEGO_FORGE_DURATION,type StegoForgeMove,type StegoForgeForm } from '../forge/stegoForgeActions';
import {OCT_PRESSURE_MOUNT} from '../forge/octopusBody';
import {advanceOctopusForgeMove,chooseOctopusSlipSide,restOctopusBed,stepOctopusBed,sampleOctopusBed,initialOctopusSwim,pulseOctopusSwim,stepOctopusSwim,sampleOctopusSwim,octopusMoveGate,sampleOctopusForgeMove,sampleOctopusCinematic,OCTOPUS_FORGE_NAME,type OctopusForgeMove,type OctopusForm} from '../forge/octopusForgeActions';
import {CRAB_SHUTTER_PLATES,advanceCrabForgeMove,sampleCrabForgeMove,sampleCrabCinematic,initialCrabTraverse,stepCrabTraverse,sampleCrabTraverse,lockCrabTraverse,crabForgeMoveGate,CRAB_FORGE_NAME,type CrabForgeMove,type CrabForm} from '../forge/crabForgeActions';
import {falconWorldTravel,stepFalconHeading,advanceFalconDemo,advanceFalconMove,sampleFalconForgeMove,sampleFalconCruise,falconMoveGate,boostFalconCruise,stepFalconCruise,solveFalconDock,readFalconAxes,type FalconDirection,type FalconDirections,initialFalconCruise,FALCON_MOVE_NAME,type FalconForm,type FalconForgeMove} from '../forge/falconForgeActions';
import { isForgeRosterKeyTarget } from './forgeRosterKeys';
import { sampleNonHumanoidFinisherCamera, type FinisherCameraInput } from '../engine/nonHumanoidFinisherCamera';
import { sampleOctopusContactCamera, blendOctopusCameraPose, type OctopusCameraSubjects } from '../engine/octopusContactCamera';
import { canStegoBattleArticulate, canCrabBattleArticulate, canOctopusBattleArticulate, BEAST_COMBAT_CENTER, HORNET_BOOST_SECONDS, stepInsectBattleFlight, CRAB_SHIELD_CHARGE, PTERA_ARROW_GATES, PTERA_ARROW_SLOPE, SKY_COIL_X, SKY_COIL_Z, SKY_COIL_BAND, ALLO_CROSS_ARM, ALLO_CROSS_SLOPE, DILO_LINK_LIMIT, SPINO_TRENCH_START, stepCraneBattleLift, ANKYLO_ECHO_INNER, BRACHIO_MUZZLE_LIFT, PARASAUR_BANDS, RAPTOR_RAKE_SLOPE, RAPTOR_MIN_STEP, BUTTERFLY_PETALS, mantaFinX, CHEETAH_MAX_DASH, FALCON_CROSS_SLOPE, STAG_PRISM_SLOPE, centipedePath, saberShearLanes, getSignatureRule, signatureKitFor, type SignatureActor, type SignatureKit, type SignatureSlot } from '../engine/signatureTargeting';
import { createCybertronCombatRig } from '../engine/cybertronCombatRig';
import {
  type SkillConstructFrameInput,
  createSkillConstructVfxRig,
} from '../engine/skillConstructVfx';
import { createAbyssalUnderwaterBiome } from '../engine/abyssalUnderwaterBiome';
import {
  type AerialAtmosphereTheme,
  createStratosphereAerialBiome,
  getAerialAtmosphereTheme,
} from '../engine/stratosphereAerialBiome';
import {
  createAeroWingPhysicsState,
  createHydroWaterPhysicsState,
  getAerialWingSpec,
  isAerialWingCharacter,
  isMarineAbyssalCharacter,
  stepAeroWingPhysicsInPlace,
  stepHydroWaterPhysicsInPlace,
} from '../engine/aeroHydroPhysics';
import { createAeroHydroInteractionVfxRig } from '../engine/aeroHydroInteractionVfx';
import { FORGE_GLOBAL_SHADER_UNIFORMS } from '../forge/forgeGeometriesAndMaterials';
import {
  DEFAULT_ENGINEERING_LAB_STATE,
  EngineeringLabState,
  JointClusterGearRatioTelemetry,
  MultibodyTelemetryRingBuffer,
  OPTICAL_PRESET_TABLE,
  SafeCameraFramingResult,
  SafeViewportMargins,
  TransformationMotionBlurInput,
  computeJointClusterGearRatioTelemetry,
  computeSafeViewportCameraFraming,
  computeTransformationMotionBlurInPlace,
  createDefaultGearRatioTelemetry,
  createTransformationMotionBlurOutput,
  stepRoadPhysicsCoupling,
} from '../forge/caeAndPhysicsLab';
import {
  type TacticalJointScannerDomController,
  TacticalJointScannerOverlay,
} from './TacticalJointScannerOverlay';
import { createScientificCaeRig } from '../forge/scientificCaeOverlays';
import {
  createSmoothTransformProgressState,
  startSmoothAutoTransform,
  stepSmoothTransformProgress,
  syncSmoothTransformProgress,
} from '../forge/smoothTransformInterpolator';
import {
  BLOCKBUSTER_SHOWCASE_DURATION_SEC,
  CANNON_DEFAULT_PITCH_DEG,
  CANNON_DEFAULT_YAW_DEG,
  CANNON_PITCH_MAX_DEG,
  CANNON_PITCH_MIN_DEG,
  CANNON_YAW_MAX_DEG,
  CANNON_YAW_MIN_DEG,
  DynamicActionTrigger,
  FORGE_STANDARD_TRANSFORM_DURATION_SEC,
  FORGE_TARGET_PART_COUNT,
  ForgeCameraPresetId,
  GROUND_SLAM_DURATION_SEC,
  HEAVY_CANNON_BLAST_DURATION_SEC,
  HEAVY_MELEE_COMBO_DURATION_SEC,
  SignatureGroupId,
  clamp,
  clamp01,
  computeCannonAimSolution,
  computeGroundSlamKinematics,
  computeHeavyCannonBlastKinematics,
  computeHeavyMeleeComboKinematics,
  computeJumpFlipKinematics,
  evaluateBlockbusterShowcase,
  evaluateForgeCameraShot,
  evaluateSkySlamCameraShot,
  reduceXRayOnDynamicAction,
  smoothstep,
} from '../forge/forgeKinematics';
import { createCybertronForge514Rig } from '../forge/forgeAssembly514';
import {
  type CybertronCharacterId,
  FORGE_CHARACTER_ROSTER,
} from '../forge/forgeCharacters';
import {
  type AnomalyBehaviorMode,
  isStaticAnomalyCharacter,
} from '../forge/anomalyRegistry';
import {
  type ClassicWholeRigTrajectoryState,
  DEFAULT_CLASSIC_TRAJECTORY_STATE,
  evaluateClassicWholeRigTrajectoryInPlace,
  formatClassicTransformPhaseReadout,
} from '../forge/classicSevenProfiles';
import {
  evaluateJurassicWholeRigTrajectoryInPlace,
  formatJurassicTransformPhaseReadout,
  isJurassicTenCharacter,
} from '../forge/jurassicTenProfiles';
import {
  evaluateMammalWholeRigTrajectoryInPlace,
  formatMammalTransformPhaseReadout,
  isMammalSevenCharacter,
} from '../forge/mammalSevenProfiles';
import {
  evaluateArthropodWholeRigTrajectoryInPlace,
  formatArthropodTransformPhaseReadout,
  isArthropodAvianMarineCharacter,
} from '../forge/arthropodAvianMarineProfiles';
import {
  evaluateIconicAnimalWholeRigTrajectoryInPlace,
  formatIconicAnimalTransformPhaseReadout,
  isIconicFourAnimalCharacter,
} from '../forge/iconicFourAnimalsBlueprints';
import {
  evaluateWildFiveWholeRigTrajectoryInPlace,
  formatWildFiveTransformPhaseReadout,
  isWildFiveAnimalCharacter,
} from '../forge/wildFiveAnimalsBlueprints';
import {
  evaluateNightmareHorrorWholeRigTrajectoryInPlace,
  formatNightmareHorrorTransformPhaseReadout,
  isNightmareHorrorCharacter,
} from '../forge/nightmareHorrorBlueprints';
import {
  evaluateDeepSeaFiveWholeRigTrajectoryInPlace,
  formatDeepSeaFiveTransformPhaseReadout,
  isDeepSeaFiveCharacter,
} from '../forge/deepSeaFiveBlueprints';
import {
  evaluateAbyssalPackWholeRigTrajectoryInPlace,
  formatAbyssalPackTransformPhaseReadout,
  isAbyssalPackFiveCharacter,
} from '../forge/deepSeaAbyssalPack';
import {
  evaluateInsectFiveWholeRigTrajectoryInPlace,
  formatInsectFiveTransformPhaseReadout,
  isInsectFiveCharacter,
} from '../forge/insectFiveBlueprints';
import {
  createMechaWholeRigMotionSample,
  evaluateMechaWholeRigMotionInPlace,
} from '../forge/mechaLocomotionArchetypes';
import {
  type CharacterSkillKind,
  type EvaluatedSkillKinematics,
  type LockedCombatCameraShot,
  type SingleSkillSpec,
  type SkillBeamOriginKind,
  type SkillConstructMode,
  evaluateCharacterSkillKinematicsInPlace,
  evaluateLockedCombatCameraShotInPlace,
  getCharacterSkillLoadout,
  resolveSkillConstructMode,
} from '../forge/characterSignatureSkills';
import {
  createEmptyOptimusSakugaPose,
  evaluateOptimusSakugaPoseInPlace,
} from '../forge/optimusSakugaEngine';
import {
  type BeastTechLocomotionPulse,
  evaluateBeastTechLocomotionPulseInPlace,
  isTrueVehicleCharacter,
} from '../forge/beastLocomotion';

import { createForgePartInspector } from '../embed/forgePartInspection';
import { createPaleoAppearanceController } from '../paleo/paleoAppearance';
import { loadPaleoAssetCreature } from '../../shared/paleo/assetCreature';

export type ForgeCameraPreset = ForgeCameraPresetId;

export interface ForgeTelemetryRefs {
  scrubberInput: HTMLInputElement | null;
  progressReadout: HTMLElement | null;
  speedReadout: HTMLElement | null;
  phaseReadout: HTMLElement | null;
  gearRatioValueEl?: HTMLElement | null;
  gearStressDispEl?: HTMLElement | null;
  gearRegimeEl?: HTMLElement | null;
  gearStressBarEl?: HTMLElement | null;
  gearSunSvgEl?: SVGGElement | null;
  gearPlanetSvgEl?: SVGGElement | null;
}

export type InspectRenderMode = 'normal' | 'clay' | 'silhouette';

export interface CybertronForgeHandle {
  selectInspectionPart: (sourcePartId: number | null) => void;
  isolateInspectionPart: (sourcePartId: number) => void;
  resetInspection: () => void;
  setInspectRenderMode: (mode: InspectRenderMode) => void;
  getInspectionState: () => {
    characterId: CybertronCharacterId; progress: number; cameraPreset: ForgeCameraPreset;
    selectedPartId: number | null; isolatedPartId: number | null;
  };
  scrubTo: (p: number) => void;
  setCharacter: (charId: CybertronCharacterId) => void;
  setCannonAim: (pitchDeg: number, yawDeg: number) => void;
  setCameraLockTarget: (locked: boolean) => void;
  setFlightMode: (enabled: boolean) => void;
  setFlightSkyTheme: (theme: AerialAtmosphereTheme | null) => void;
  triggerFlightBoost: () => void;
  holdFalconDirection: (dir:FalconDirection,down:boolean) => void;
  holdRhinoDirection: (dir:FalconDirection,down:boolean,pointer:number) => void;
  holdSpiderSilkDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdRaptorDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdBrachiosaurusDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdSkyDragonDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdGrimlockDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdDevastatorDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdSuperionDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdBeeDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdOptimusDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdRooDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdTigerDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdPandaDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdChimpDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdCrocDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdDragonDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdTriDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdStegoDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdJellyDirection:(dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdChameleonDirection: (dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdElephantDirection: (dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdBatDirection: (dir:FalconDirection,down:boolean,pointer:number)=>void;
  holdSharkDirection: (dir:FalconDirection,down:boolean,pointer:number) => void;
  setCombatMode: (enabled: boolean) => void;
  cycleCombatTarget: () => void;
  selectCombatTargetPart: (partId: CombatPartId) => void;
  fireLockedIonCannon: () => void;
  triggerCombatGuard: () => void;
  triggerCombatOverdrive: () => void;
  resetCombatEncounter: () => void;
  triggerTransform: () => void;
  replayOpeningIntro: () => void;
  triggerJumpFlip: () => void;
  triggerSwordSlash: () => void;
  triggerIonCannon: () => void;
  triggerGroundSlam: () => void;
  triggerJetpackBarrage: () => void;
  triggerMatrixOverload: () => void;
  triggerTacticalSkill: () => void;
  triggerUltimateSkill: () => void;
  triggerBlockbusterShowcase: () => void;
  setCameraPreset: (preset: ForgeCameraPreset) => void;
  toggleXRayGroup: (group: SignatureGroupId | null) => void;
  setAnomalyBehaviorMode: (mode: AnomalyBehaviorMode, intensity?: number) => void;
  getAnomalyBehaviorMode: () => AnomalyBehaviorMode;
  unlockHorrorAudio: () => void;
  triggerHorrorAudioPreview: (charIdOverride?: CybertronCharacterId) => void;
  getHorrorAudioTelemetry: () => HorrorAudioTelemetry;
  setMuted: (muted: boolean) => void;
}

interface CybertronForgeViewportProps {
  paleoAppearance?: boolean;
  onPaleoAppearanceActive?: (active: boolean) => void;
  onReady?: (handle: CybertronForgeHandle) => void;
  characterId?: CybertronCharacterId;
  cannonPitchDeg?: number;
  cannonYawDeg?: number;
  speedMultiplier: number;
  xrayGroup: SignatureGroupId | null;
  activeCameraPreset?: ForgeCameraPreset;
  cameraLockTarget?: boolean;
  flightMode?: boolean;
  flightSkyTheme?: AerialAtmosphereTheme | null;
  combatMode?: boolean;
  tacticalScannerEnabled?: boolean;
  hudHidden?: boolean;
  labState?: EngineeringLabState;
  labOpen?: boolean;
  telemetryBufferRef?: MutableRefObject<MultibodyTelemetryRingBuffer>;
  probeTooltipRef?: MutableRefObject<HTMLDivElement | null>;
  onChangeCharacter?: (charId: CybertronCharacterId) => void;
  onChangeCannonAim?: (pitchDeg: number, yawDeg: number) => void;
  onChangeXRayGroup: (group: SignatureGroupId | null) => void;
  onChangeCameraPreset?: (preset: ForgeCameraPreset) => void;
  onChangeCameraLockTarget?: (locked: boolean) => void;
  onChangeFlightMode?: (enabled: boolean) => void;
  onChangeCombatMode?: (enabled: boolean) => void;
  onCombatHudSnapshot?: (snapshot: CombatHudSnapshot) => void;
  onShowcaseStateChange?: (active: boolean) => void;
  onIntroStateChange?: (active: boolean) => void;
  onTransformationLocked?: (characterName: string) => void;
  telemetryRefs: MutableRefObject<ForgeTelemetryRefs>;
  forgeHandleRef: MutableRefObject<CybertronForgeHandle | null>;
}

const PRESET_ORDER: ForgeCameraPreset[] = [
  'hero_low',
  'highway_chase',
  'bullet_time_orbit',
  'battlemask_closeup',
  'matrix_closeup',
  'over_shoulder_combat',
  'rear_wings',
];

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function shouldSkipOpeningIntro(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1' || params.get('view') === 'paleo' || ['inspect','paleo'].includes(params.get('ironView') || '');
}

function formatFiveWavePhaseLabel(
  p: number,
  introSprintActive: boolean,
  charId: CybertronCharacterId
): string {
  const meta =
    FORGE_CHARACTER_ROSTER.find((c) => c.id === charId) ?? FORGE_CHARACTER_ROSTER[0];
  if (introSprintActive) {
    return `开场运镜 · ${meta.shortLabel} (${meta.altLabel}) 伴随地面流光疾驰入画`;
  }
  const bespokeReadout =
    formatInsectFiveTransformPhaseReadout(charId, p) ??
    formatAbyssalPackTransformPhaseReadout(charId, p) ??
    formatDeepSeaFiveTransformPhaseReadout(charId, p) ??
    formatIconicAnimalTransformPhaseReadout(charId, p) ??
    formatWildFiveTransformPhaseReadout(charId, p) ??
    formatNightmareHorrorTransformPhaseReadout(charId, p) ??
    formatArthropodTransformPhaseReadout(charId, p) ??
    formatJurassicTransformPhaseReadout(charId, p) ??
    formatMammalTransformPhaseReadout(charId, p) ??
    formatClassicTransformPhaseReadout(charId, p);
  if (bespokeReadout) {
    return bespokeReadout;
  }
  if (p <= 0.005) {
    return `${meta.altLabel} · 2,480 件倒角硬表面装甲实心守恒`;
  }
  if (p < 0.20) {
    return 'Phase 1 (解锁与展开) · 外甲沿铰链轴弹开 · 露暗黑枪铁机械内构';
  }
  if (p < 0.48) {
    return 'Phase 2A (主干折弯拔高) · 底盘主轴加速立起与 180° 腰部回转';
  }
  if (p < 0.74) {
    return 'Phase 2B (多级时序联动) · 肢体翻转重组与悬挂摆臂内收';
  }
  if (p < 0.995) {
    return 'Phase 3 (装甲咬合微震) · 外甲向内扣死 · 高频阻尼弹簧撞击锁定';
  }
  return `${meta.mechaLabel} · 2,480 件清漆外甲与枪铁内构咬合锁定`;
}

function createDarkHighwayTextures(maxAnisotropy: number): {
  colorMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
} {
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = 256;
  colorCanvas.height = 512;
  const ctx = colorCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = 256;
  roughCanvas.height = 512;
  const rCtx = roughCanvas.getContext('2d');

  if (ctx && rCtx) {
    ctx.fillStyle = '#050811';
    ctx.fillRect(0, 0, 256, 512);

    rCtx.fillStyle = 'rgb(224, 224, 224)';
    rCtx.fillRect(0, 0, 256, 512);

    const drawWetTrack = (cx: number, w: number) => {
      const cg = ctx.createLinearGradient(cx - w, 0, cx + w, 0);
      cg.addColorStop(0, 'rgba(3, 5, 10, 0)');
      cg.addColorStop(0.5, 'rgba(2, 4, 8, 0.55)');
      cg.addColorStop(1, 'rgba(3, 5, 10, 0)');
      ctx.fillStyle = cg;
      ctx.fillRect(cx - w, 0, w * 2, 512);

      const rg = rCtx.createLinearGradient(cx - w, 0, cx + w, 0);
      rg.addColorStop(0, 'rgba(224, 224, 224, 0)');
      rg.addColorStop(0.5, 'rgb(96, 96, 96)');
      rg.addColorStop(1, 'rgba(224, 224, 224, 0)');
      rCtx.fillStyle = rg;
      rCtx.fillRect(cx - w, 0, w * 2, 512);
    };
    drawWetTrack(92, 22);
    drawWetTrack(164, 22);

    let seed = 1337;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    for (let i = 0; i < 5600; i++) {
      const x = Math.floor(rand() * 256);
      const y = Math.floor(rand() * 512);
      const v = 8 + Math.floor(rand() * 12);
      ctx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 5})`;
      ctx.fillRect(x, y, 2, 2);

      const rv = 175 + Math.floor(rand() * 65);
      rCtx.fillStyle = `rgb(${rv}, ${rv}, ${rv})`;
      rCtx.fillRect(x, y, 2, 2);
    }

    ctx.fillStyle = 'rgba(217, 119, 6, 0.68)';
    ctx.fillRect(12, 0, 4, 512);
    ctx.fillRect(240, 0, 4, 512);

    ctx.fillStyle = 'rgba(186, 201, 220, 0.42)';
    for (let y = 24; y < 512; y += 128) {
      ctx.fillRect(126, y, 4, 58);
    }
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.RepeatWrapping;
  colorMap.repeat.set(1.4, 18);
  colorMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(1.4, 18);
  roughnessMap.anisotropy = maxAnisotropy;

  return { colorMap, roughnessMap };
}

function createSoftSteamTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
    g.addColorStop(0, 'rgba(220, 240, 255, 0.55)');
    g.addColorStop(0.45, 'rgba(180, 215, 245, 0.24)');
    g.addColorStop(1, 'rgba(140, 180, 220, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Procedural radial tectonic molten asphalt fissure texture for Superhero Ground-Slam impact.
 */
function createMoltenFissureTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const cx = 128;
    const cy = 128;

    // Soft molten core glow
    const coreGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, 98);
    coreGrad.addColorStop(0, 'rgba(255, 244, 196, 0.88)');
    coreGrad.addColorStop(0.22, 'rgba(255, 142, 28, 0.62)');
    coreGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0.22)');
    coreGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = coreGrad;
    ctx.fillRect(0, 0, 256, 256);

    // 14 jagged tectonic crack branches
    let seed = 90210;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const rays = 14;
    for (let r = 0; r < rays; r++) {
      let ang = (r / rays) * Math.PI * 2 + (rand() - 0.5) * 0.22;
      let px = cx + Math.cos(ang) * 8;
      let py = cy + Math.sin(ang) * 8;
      const segs = 6;
      for (let s = 1; s <= segs; s++) {
        const rad = 10 + (s / segs) * (88 + rand() * 24);
        ang += (rand() - 0.5) * 0.34;
        const nx = cx + Math.cos(ang) * rad;
        const ny = cy + Math.sin(ang) * rad;
        const fade = 1 - s / (segs + 1);

        ctx.strokeStyle = `rgba(255, ${Math.round(135 + fade * 105)}, ${Math.round(35 + fade * 90)}, ${(0.85 * fade).toFixed(2)})`;
        ctx.lineWidth = 3.4 * fade + 0.8;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(nx, ny);
        ctx.stroke();

        if (s === 3 && rand() > 0.35) {
          const bAng = ang + (rand() > 0.5 ? 0.48 : -0.48);
          const bx = nx + Math.cos(bAng) * 26;
          const by = ny + Math.sin(bAng) * 26;
          ctx.strokeStyle = 'rgba(56, 224, 255, 0.45)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(nx, ny);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
        px = nx;
        py = ny;
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Procedural horizontal anamorphic cinema lens-flare streak (Michael Bay / J.J. Abrams cobalt-cyan).
 */
function createAnamorphicStreakTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 64);
    const hGrad = ctx.createLinearGradient(0, 32, 256, 32);
    hGrad.addColorStop(0.0, 'rgba(0, 180, 255, 0.0)');
    hGrad.addColorStop(0.25, 'rgba(32, 195, 255, 0.28)');
    hGrad.addColorStop(0.5, 'rgba(235, 252, 255, 0.95)');
    hGrad.addColorStop(0.75, 'rgba(32, 195, 255, 0.28)');
    hGrad.addColorStop(1.0, 'rgba(0, 180, 255, 0.0)');
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, 26, 256, 12);

    const core = ctx.createRadialGradient(128, 32, 1, 128, 32, 30);
    core.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    core.addColorStop(0.4, 'rgba(56, 220, 255, 0.45)');
    core.addColorStop(1, 'rgba(0, 140, 255, 0.0)');
    ctx.fillStyle = core;
    ctx.fillRect(92, 2, 72, 60);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const FORGE_SPARK_COUNT = 600;
const STEAM_PUFF_COUNT = 56;
const ROAD_STREAK_COUNT = 28;
const PLASMA_BOLT_POOL = 8;
const MUZZLE_RING_POOL = 8;
const HIGHWAY_BOLLARD_PAIRS = 14;
const SWORD_TRAIL_SAMPLES = 26;

const SWORD_RIBBON_VERTEX_SHADER = /* glsl */ `
  varying vec2 vTrailUv;
  void main() {
    vTrailUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SWORD_RIBBON_FRAGMENT_SHADER = /* glsl */ `
  uniform float uTrailOpacity;
  varying vec2 vTrailUv;
  void main() {
    // vTrailUv.x = normalized trail age [0 = live blade edge, 1 = oldest tail]
    // vTrailUv.y = blade span [0 = hilt root (transparent!), 1 = cutting tip (incandescent orange-white!)]
    float ageFade = pow(clamp(1.0 - vTrailUv.x, 0.0, 1.0), 1.55);
    float bladeSpan = smoothstep(0.05, 0.96, vTrailUv.y);
    float tipHotspot = smoothstep(0.56, 1.0, vTrailUv.y);
    float leadingHotspot = smoothstep(0.35, 0.0, vTrailUv.x);

    vec3 deepFlame = vec3(0.95, 0.24, 0.02);
    vec3 moltenAmber = vec3(1.0, 0.58, 0.10);
    vec3 whiteCore = vec3(1.0, 0.95, 0.84);

    vec3 col = mix(deepFlame, moltenAmber, bladeSpan);
    col = mix(col, whiteCore * 1.65, tipHotspot * (0.45 + 0.55 * leadingHotspot));

    float alpha = ageFade * bladeSpan * uTrailOpacity;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(col * alpha * 1.45, alpha);
  }
`;

const IMAX_ANAMORPHIC_SHADER = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uAnamorphicStreak: { value: 0.55 },
    uTime: { value: 0.0 },
    uMotionBlurStrength: { value: 0.0 },
    uMotionBlurRadialWeight: { value: 0.72 },
    uMotionBlurDir: { value: new THREE.Vector2(0, 0) },
    uMotionBlurCenter: { value: new THREE.Vector2(0.5, 0.5) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uAnamorphicStreak;
    uniform float uTime;
    uniform float uMotionBlurStrength;
    uniform float uMotionBlurRadialWeight;
    uniform vec2 uMotionBlurDir;
    uniform vec2 uMotionBlurCenter;
    varying vec2 vUv;

    void main() {
      vec2 centered = vUv - 0.5;
      float r2 = dot(centered, centered);

      // Subtle peripheral radial chromatic aberration (< 0.0016 UV shift at extreme edges)
      vec2 caShift = centered * (0.0014 * r2);
      float rCh = texture2D(tDiffuse, clamp(vUv + caShift, 0.001, 0.999)).r;
      float gCh = texture2D(tDiffuse, vUv).g;
      float bCh = texture2D(tDiffuse, clamp(vUv - caShift, 0.001, 0.999)).b;
      vec3 col = vec3(rCh, gCh, bCh);

      // Velocity-driven transformation & flight motion blur (8-tap radial + directional shutter kernel)
      if (uMotionBlurStrength > 0.008) {
        vec2 toCenter = vUv - uMotionBlurCenter;
        float distFromActor = length(toCenter);
        // Protect core hero silhouette clarity while accelerating peripheral kinetic streaks
        float radialMask = smoothstep(0.06, 0.44, distFromActor);
        vec2 radialStep = toCenter * (0.036 * uMotionBlurStrength * radialMask);
        vec2 dirStep = uMotionBlurDir * (0.024 * uMotionBlurStrength);
        vec2 blurStep = mix(dirStep, radialStep + dirStep * 0.45, uMotionBlurRadialWeight);

        vec3 accum = col * 0.28;
        float weightSum = 0.28;
        for (int s = 1; s <= 7; s++) {
          float t = float(s) / 7.0;
          float w = (1.0 - t * 0.62) * 0.145;
          vec2 sampleUv = clamp(vUv - blurStep * t, 0.001, 0.999);
          accum += texture2D(tDiffuse, sampleUv).rgb * w;
          weightSum += w;
        }
        vec3 blurred = accum / max(weightSum, 0.001);
        // Subtle cyan-amber speed fringe along outer shutter smear
        float fringeMask = uMotionBlurStrength * radialMask * 0.12;
        blurred.r = mix(blurred.r, texture2D(tDiffuse, clamp(vUv - blurStep * 0.85, 0.001, 0.999)).r, fringeMask);
        blurred.b = mix(blurred.b, texture2D(tDiffuse, clamp(vUv + blurStep * 0.45, 0.001, 0.999)).b, fringeMask);
        col = mix(col, blurred, clamp(uMotionBlurStrength * 0.92, 0.0, 0.88));
      }

      // Smooth micro-stepped horizontal cyan anamorphic flare from extreme HDR highlights (ZERO discrete ghost copies!)
      if (uAnamorphicStreak > 0.01) {
        vec3 streakAccum = vec3(0.0);
        for (int i = 1; i <= 8; i++) {
          float fi = float(i);
          float dx = fi * 0.0022;
          float w = exp(-fi * 0.42);
          vec3 sL = texture2D(tDiffuse, vec2(clamp(vUv.x - dx, 0.001, 0.999), vUv.y)).rgb;
          vec3 sR = texture2D(tDiffuse, vec2(clamp(vUv.x + dx, 0.001, 0.999), vUv.y)).rgb;
          float lumL = max(0.0, dot(sL, vec3(0.2126, 0.7152, 0.0722)) - 1.85);
          float lumR = max(0.0, dot(sR, vec3(0.2126, 0.7152, 0.0722)) - 1.85);
          streakAccum += vec3(0.16, 0.78, 1.0) * (lumL + lumR) * w;
        }
        col += streakAccum * uAnamorphicStreak * 0.18;
      }

      // Gentle optical vignette + ultra-fine silver-halide film grain
      float vig = 1.0 - smoothstep(0.24, 0.78, r2);
      col *= mix(0.86, 1.0, vig);
      float grain = fract(sin(dot(vUv * vec2(1280.0, 720.0) + uTime * 13.7, vec2(12.9898, 78.233))) * 43758.5453);
      col += (grain - 0.5) * 0.006;

      gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
    }
  `,
};

const SAKUGA_SPEED_LINE_POLYGONS: ReadonlyArray<string> = (() => {
  const pts: string[] = [];
  const count = 44;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const spread = 0.009 + (i % 3) * 0.0045;
    const innerR = 360 + (i % 5) * 26;
    const outerR = 760;
    const x0 = 500 + Math.cos(a) * innerR;
    const y0 = 500 + Math.sin(a) * innerR;
    const x1 = 500 + Math.cos(a - spread) * outerR;
    const y1 = 500 + Math.sin(a - spread) * outerR;
    const x2 = 500 + Math.cos(a + spread) * outerR;
    const y2 = 500 + Math.sin(a + spread) * outerR;
    pts.push(`${x0.toFixed(1)},${y0.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`);
  }
  return pts;
})();

export function CybertronForgeViewport({
  paleoAppearance = false,
  onPaleoAppearanceActive,
  onReady,
  characterId = 'optimus',
  cannonPitchDeg = CANNON_DEFAULT_PITCH_DEG,
  cannonYawDeg = CANNON_DEFAULT_YAW_DEG,
  speedMultiplier,
  xrayGroup,
  activeCameraPreset,
  cameraLockTarget: cameraLockTargetProp = true,
  flightMode: flightModeProp = false,
  flightSkyTheme: flightSkyThemeProp = null,
  combatMode: combatModeProp = false,
  tacticalScannerEnabled = true,
  hudHidden = false,
  labState = DEFAULT_ENGINEERING_LAB_STATE,
  labOpen = false,
  telemetryBufferRef,
  probeTooltipRef,
  onChangeCharacter,
  onChangeCannonAim,
  onChangeXRayGroup,
  onChangeCameraPreset,
  onChangeCameraLockTarget,
  onChangeFlightMode,
  onChangeCombatMode,
  onCombatHudSnapshot,
  onShowcaseStateChange,
  onIntroStateChange,
  onTransformationLocked,
  telemetryRefs,
  forgeHandleRef,
}: CybertronForgeViewportProps) {
  const paleoAppearanceRef = useRef(paleoAppearance);
  paleoAppearanceRef.current = paleoAppearance;
  const onPaleoAppearanceActiveRef = useRef(onPaleoAppearanceActive);
  onPaleoAppearanceActiveRef.current = onPaleoAppearanceActive;
  const scannerEnabledRef = useRef(tacticalScannerEnabled);
  scannerEnabledRef.current = tacticalScannerEnabled;
  const [cameraLockTarget, setCameraLockTargetState] = useState<boolean>(cameraLockTargetProp);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onReadyRef = useRef(onReady);
  onReadyRef.current = onReady;
  const sakugaSpeedLinesRef = useRef<SVGSVGElement | null>(null);
  const sakugaImpactFlashRef = useRef<HTMLDivElement | null>(null);
  const scannerCtrlRef = useRef<TacticalJointScannerDomController | null>(null);
  const fallbackTelemetryBufRef = useRef<MultibodyTelemetryRingBuffer>(
    new MultibodyTelemetryRingBuffer()
  );
  const characterIdRef = useRef<CybertronCharacterId>(characterId);
  const cannonPitchRef = useRef<number>(cannonPitchDeg);
  const cannonYawRef = useRef<number>(cannonYawDeg);
  const cameraLockTargetRef = useRef<boolean>(cameraLockTarget);
  const flightModeRef = useRef<boolean>(flightModeProp);
  const flightSkyThemeRef = useRef<AerialAtmosphereTheme | null>(flightSkyThemeProp);
  const combatModeRef = useRef<boolean>(combatModeProp);
  const speedMultRef = useRef(speedMultiplier);
  const xrayGroupRef = useRef(xrayGroup);
  const labStateRef = useRef<EngineeringLabState>(labState);
  const labOpenRef = useRef<boolean>(labOpen);
  const telemetryBufPropRef = useRef(telemetryBufferRef);
  const probeTooltipPropRef = useRef(probeTooltipRef);
  const onChangeCharacterRef = useRef(onChangeCharacter);
  const onChangeCannonAimRef = useRef(onChangeCannonAim);
  const onChangeXRayRef = useRef(onChangeXRayGroup);
  const onChangeCamPresetRef = useRef(onChangeCameraPreset);
  const onChangeCamLockRef = useRef(onChangeCameraLockTarget);
  const onChangeFlightModeRef = useRef(onChangeFlightMode);
  const onChangeCombatModeRef = useRef(onChangeCombatMode);
  const onCombatHudSnapshotRef = useRef(onCombatHudSnapshot);
  const onShowcaseChangeRef = useRef(onShowcaseStateChange);
  const onIntroChangeRef = useRef(onIntroStateChange);
  const onTransformLockedRef = useRef(onTransformationLocked);

  cameraLockTargetRef.current = cameraLockTarget;
  flightModeRef.current = flightModeProp;
  flightSkyThemeRef.current = flightSkyThemeProp;
  combatModeRef.current = combatModeProp;
  speedMultRef.current = speedMultiplier;
  xrayGroupRef.current = xrayGroup;
  labStateRef.current = labState;
  labOpenRef.current = labOpen;
  telemetryBufPropRef.current = telemetryBufferRef;
  probeTooltipPropRef.current = probeTooltipRef;
  onChangeCharacterRef.current = onChangeCharacter;
  onChangeCannonAimRef.current = onChangeCannonAim;
  onChangeXRayRef.current = onChangeXRayGroup;
  onChangeCamPresetRef.current = onChangeCameraPreset;
  onChangeCamLockRef.current = onChangeCameraLockTarget;
  onChangeFlightModeRef.current = onChangeFlightMode;
  onChangeCombatModeRef.current = onChangeCombatMode;
  onCombatHudSnapshotRef.current = onCombatHudSnapshot;
  onShowcaseChangeRef.current = onShowcaseStateChange;
  onIntroChangeRef.current = onIntroStateChange;
  onTransformLockedRef.current = onTransformationLocked;

  useEffect(() => {
    setCameraLockTargetState(cameraLockTargetProp);
    cameraLockTargetRef.current = cameraLockTargetProp;
    if (mountRef.current) mountRef.current.dataset.cameraLock = cameraLockTargetProp ? 'true' : 'false';
    forgeHandleRef.current?.setCameraLockTarget(cameraLockTargetProp);
  }, [cameraLockTargetProp, forgeHandleRef]);

  useEffect(() => {
    flightModeRef.current = flightModeProp;
    if (mountRef.current) mountRef.current.dataset.flightMode = flightModeProp ? 'true' : 'false';
    forgeHandleRef.current?.setFlightMode(flightModeProp);
  }, [flightModeProp, forgeHandleRef]);

  useEffect(() => {
    flightSkyThemeRef.current = flightSkyThemeProp;
    forgeHandleRef.current?.setFlightSkyTheme(flightSkyThemeProp);
  }, [flightSkyThemeProp, forgeHandleRef]);

  useEffect(() => {
    combatModeRef.current = combatModeProp;
    if (mountRef.current) mountRef.current.dataset.combatMode = combatModeProp ? 'true' : 'false';
    forgeHandleRef.current?.setCombatMode(combatModeProp);
  }, [combatModeProp, forgeHandleRef]);

  useEffect(() => {
    characterIdRef.current = characterId;
  }, [characterId]);

  useEffect(() => {
    cannonPitchRef.current = cannonPitchDeg;
    cannonYawRef.current = cannonYawDeg;
  }, [cannonPitchDeg, cannonYawDeg]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // 1. ILM Dark Studio Renderer & ACES Filmic Color Pipeline
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      stencil: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const scene = new THREE.Scene();
    // A graduated steel-blue cyclorama separates the silhouette from the void.
    const backdropCanvas = document.createElement('canvas');
    backdropCanvas.width = 512;
    backdropCanvas.height = 512;
    const backdropContext = backdropCanvas.getContext('2d')!;
    const backdropGradient = backdropContext.createRadialGradient(256, 290, 12, 256, 270, 350);
    backdropGradient.addColorStop(0, '#263d50');
    backdropGradient.addColorStop(0.45, '#101e2c');
    backdropGradient.addColorStop(1, '#03060d');
    backdropContext.fillStyle = backdropGradient;
    backdropContext.fillRect(0, 0, 512, 512);
    const backdropTexture = new THREE.CanvasTexture(backdropCanvas);
    backdropTexture.colorSpace = THREE.SRGBColorSpace;
    scene.background = backdropTexture;
    scene.fog = new THREE.FogExp2('#03060d', 0.019);

    const envTexture = bakeIndustrialHdrEnvironment(renderer);
    scene.environment = envTexture;
    scene.environmentIntensity = 1.05;

    // 2. Low-Angle Wide Heroic Camera (42° FOV default; dynamically modulated 32°~50° per preset!)
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.12, 180);
    camera.position.set(3.55, 1.16, 6.45);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.25, 0.15);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 2.0;
    controls.maxDistance = 18.5;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.minPolarAngle = 0.14;
    controls.update();

    let userOrbiting = false;
    let manualOrbitStartDistance = 0;
    let introActive = !shouldSkipOpeningIntro();
    let introElapsed = 0.0;
    let introBrakeSparksFired = false;
    let introLandingBurstFired = false;
    const INTRO_SPRINT_SEC = 1.30;
    const INTRO_BRAKE_SEC = 2.25;
    const INTRO_ASCEND_SEC = 4.30;
    const INTRO_TOTAL_SEC = 5.20;

    let showcaseActive = false;
    let showcaseElapsed = 0.0;
    let lastShowcaseSalvoIdx = -1;
    let showcaseShockwaveFiredCut2 = false;
    let showcaseShockwaveFiredCut3 = false;

    const setIntroActive = (next: boolean) => {
      if (introActive !== next) {
        introActive = next;
      }
      container.dataset.intro = next ? 'true' : 'false';
      onIntroChangeRef.current?.(next);
    };
    container.dataset.intro = introActive ? 'true' : 'false';
    onIntroChangeRef.current?.(introActive);

    const setShowcaseActive = (next: boolean) => {
      if (showcaseActive !== next) {
        showcaseActive = next;
        container.dataset.showcase = next ? 'true' : 'false';
        onShowcaseChangeRef.current?.(next);
      }
    };

    controls.addEventListener('start', () => {
      if(!userOrbiting)manualOrbitStartDistance=camera.position.distanceTo(controls.target);
      userOrbiting = true;
      if (introActive) {
        setIntroActive(false);
      }
      if (showcaseActive) {
        setShowcaseActive(false);
      }
    });

    // 3. IMAX Selective HDR Bloom (threshold = 1.12, strength = 0.48) + Anamorphic Cyan Composite Pass
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    let imaxOpticsPass: ShaderPass | null = null;
    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(width, height),
        labStateRef.current.bloomStrength,
        0.48,
        labStateRef.current.bloomThreshold
      );
      composer.addPass(bloomPass);
      imaxOpticsPass = new ShaderPass(IMAX_ANAMORPHIC_SHADER);
      imaxOpticsPass.uniforms.uAnamorphicStreak.value = labStateRef.current.anamorphicStreak;
      composer.addPass(imaxOpticsPass);
      composer.addPass(new OutputPass());
    }

    // 4. Michael Bay ILM Hero-Focused Lighting Rig
    const hemiLight = new THREE.HemisphereLight('#8094ad', '#17151a', 1.08);
    scene.add(hemiLight);

    const heroKeyLight = new THREE.DirectionalLight('#e4f0ff', 1.98);
    heroKeyLight.position.set(-4.5, 11.5, 6.8);
    if (!isSoftwareGl) {
      heroKeyLight.castShadow = true;
      heroKeyLight.shadow.mapSize.set(2048, 2048);
      heroKeyLight.shadow.camera.near = 1;
      heroKeyLight.shadow.camera.far = 36;
      heroKeyLight.shadow.camera.left = -6.5;
      heroKeyLight.shadow.camera.right = 6.5;
      heroKeyLight.shadow.camera.top = 11.5;
      heroKeyLight.shadow.camera.bottom = -1.5;
      heroKeyLight.shadow.bias = -0.0005;
      heroKeyLight.shadow.normalBias = 0.02;
    }
    scene.add(heroKeyLight);
    scene.add(heroKeyLight.target);

    const cyanRimSpot = new THREE.SpotLight('#00d8ff', 235, 30, Math.PI * 0.22, 0.72, 1.5);
    cyanRimSpot.position.set(-8.2, 7.6, -7.2);
    cyanRimSpot.target.position.set(0, 3.6, 0);
    scene.add(cyanRimSpot);
    scene.add(cyanRimSpot.target);

    const warmAmberSpot = new THREE.SpotLight('#ff7b1a', 185, 30, Math.PI * 0.30, 0.68, 1.45);
    warmAmberSpot.position.set(8.4, 3.5, 6.8);
    warmAmberSpot.target.position.set(0, 2.5, 0.2);
    scene.add(warmAmberSpot);
    scene.add(warmAmberSpot.target);

    const frontFillSpot = new THREE.SpotLight('#ffdcb8', 88, 24, Math.PI * 0.36, 0.78, 1.45);
    frontFillSpot.position.set(1.8, 3.4, 8.8);
    frontFillSpot.target.position.set(0, 3.1, 0.3);
    scene.add(frontFillSpot);
    scene.add(frontFillSpot.target);

    const truckHeadlightBeam = new THREE.SpotLight('#fff0c8', 68, 32, Math.PI * 0.22, 0.65, 1.45);
    truckHeadlightBeam.position.set(0, 0.88, 2.8);
    truckHeadlightBeam.target.position.set(0, 0.0, 14.0);
    scene.add(truckHeadlightBeam);
    scene.add(truckHeadlightBeam.target);

    const matrixCoreLight = new THREE.PointLight('#00d8ff', 0, 8.5, 1.5);
    scene.add(matrixCoreLight);

    const commanderOpticLight = new THREE.PointLight('#00e5ff', 0, 3.6, 1.8);
    scene.add(commanderOpticLight);

    const rooContactArcGeometry=new THREE.RingGeometry(ROO_CONTACT_STYLE.inner,ROO_CONTACT_STYLE.outer,ROO_CONTACT_STYLE.segments,1,ROO_CONTACT_STYLE.start,ROO_CONTACT_STYLE.sweep);
    const rooContactArcMaterial=new THREE.MeshBasicMaterial({
      color:ROO_CONTACT_STYLE.color,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,
      side:THREE.DoubleSide,toneMapped:false,
    });
    const rooContactArc=new THREE.Mesh(rooContactArcGeometry,rooContactArcMaterial);
    rooContactArc.visible=false;
    scene.add(rooContactArc);


    // 5. Subdivided Wet Obsidian Night Highway (72x160 grid for real -0.88m 3D crater deformation!)
    const { colorMap: roadTex, roughnessMap: roadRoughTex } =
      createDarkHighwayTextures(maxAnisotropy);
    const roadGeo = new THREE.PlaneGeometry(22, 160, 72, 160);
    const roadMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: roadTex,
      roughnessMap: roadRoughTex,
      roughness: 0.96,
      metalness: 0.06,
      envMapIntensity: 0.22,
    });
    const roadMesh = new THREE.Mesh(roadGeo, roadMat);
    roadMesh.rotation.x = -Math.PI * 0.5;
    roadMesh.position.y = 0.0;
    roadMesh.receiveShadow = !isSoftwareGl;
    scene.add(roadMesh);

    const groundVoidGeo = new THREE.PlaneGeometry(180, 160);
    const groundVoidMat = new THREE.MeshBasicMaterial({ color: '#03060d' });
    const groundVoid = new THREE.Mesh(groundVoidGeo, groundVoidMat);
    groundVoid.rotation.x = -Math.PI * 0.5;
    // Lowered below -1.55m so the -0.88m sunken 3D highway crater bowl is never sliced!
    groundVoid.position.y = -1.55;
    scene.add(groundVoid);

    // Dead-Still Obsidian Containment Chamber for Static Non-Humanoid Anomalies (Zero Highway / Zero Speed Lines!)
    const anomalyStillChamber = new THREE.Group();
    anomalyStillChamber.visible = false;
    const stillDaisGeo = new THREE.CircleGeometry(14.5, 64);
    stillDaisGeo.rotateX(-Math.PI * 0.5);
    const stillDaisMat = new THREE.MeshStandardMaterial({
      color: '#060a13',
      roughness: 0.72,
      metalness: 0.28,
      envMapIntensity: 0.35,
    });
    const stillDaisMesh = new THREE.Mesh(stillDaisGeo, stillDaisMat);
    stillDaisMesh.position.y = 0.002;
    stillDaisMesh.receiveShadow = !isSoftwareGl;
    anomalyStillChamber.add(stillDaisMesh);

    const stillInnerRingGeo = new THREE.RingGeometry(3.48, 3.56, 72);
    stillInnerRingGeo.rotateX(-Math.PI * 0.5);
    const stillRingMat = new THREE.MeshBasicMaterial({
      color: '#10b981',
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
    });
    const stillInnerRing = new THREE.Mesh(stillInnerRingGeo, stillRingMat);
    stillInnerRing.position.y = 0.008;
    anomalyStillChamber.add(stillInnerRing);

    const stillOuterRingGeo = new THREE.RingGeometry(6.72, 6.79, 84);
    stillOuterRingGeo.rotateX(-Math.PI * 0.5);
    const stillOuterRingMat = new THREE.MeshBasicMaterial({
      color: '#38bdf8',
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });
    const stillOuterRing = new THREE.Mesh(stillOuterRingGeo, stillOuterRingMat);
    stillOuterRing.position.y = 0.007;
    anomalyStillChamber.add(stillOuterRing);

    const stillCrossGeo = new THREE.PlaneGeometry(0.055, 13.6);
    stillCrossGeo.rotateX(-Math.PI * 0.5);
    const stillCrossMat = new THREE.MeshBasicMaterial({
      color: '#475569',
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const stillCrossNS = new THREE.Mesh(stillCrossGeo, stillCrossMat);
    stillCrossNS.position.y = 0.006;
    const stillCrossEW = new THREE.Mesh(stillCrossGeo, stillCrossMat);
    stillCrossEW.rotation.y = Math.PI * 0.5;
    stillCrossEW.position.y = 0.006;
    anomalyStillChamber.add(stillCrossNS, stillCrossEW);
    scene.add(anomalyStillChamber);

    const streakGeo = new THREE.PlaneGeometry(0.06, 4.8);
    streakGeo.rotateX(-Math.PI * 0.5);
    const streakMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#38bdf8'),
      transparent: true,
      // The road streaks are a speed reference, not a highlight. A brighter
      // streak competes with the hero's rim light and the blade trail.
      opacity: 0.20,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const roadStreaksMesh = new THREE.InstancedMesh(streakGeo, streakMat, ROAD_STREAK_COUNT);
    roadStreaksMesh.frustumCulled = false;
    scene.add(roadStreaksMesh);

    const bollardPostGeo = new RoundedBoxGeometry(0.12, 0.78, 0.14, 2, 0.022);
    bollardPostGeo.translate(0, 0.39, 0);
    const bollardPostMat = new THREE.MeshStandardMaterial({
      color: '#1b2434',
      metalness: 0.82,
      roughness: 0.38,
    });
    const bollardPosts = new THREE.InstancedMesh(
      bollardPostGeo,
      bollardPostMat,
      HIGHWAY_BOLLARD_PAIRS * 2
    );
    bollardPosts.frustumCulled = false;
    scene.add(bollardPosts);

    const bollardCapGeo = new RoundedBoxGeometry(0.05, 0.14, 0.12, 2, 0.014);
    bollardCapGeo.translate(0, 0.62, 0);
    const bollardCapMat = new THREE.MeshStandardMaterial({
      color: '#ff9d2e',
      emissive: new THREE.Color('#ff8800'),
      // Dimmest marker on the road: the bollards mark the lane, they do not
      // out-shine the hero.
      emissiveIntensity: 0.85,
      roughness: 0.2,
    });
    const bollardCaps = new THREE.InstancedMesh(
      bollardCapGeo,
      bollardCapMat,
      HIGHWAY_BOLLARD_PAIRS * 2
    );
    bollardCaps.frustumCulled = false;
    scene.add(bollardCaps);

    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d');
    if (sCtx) {
      const g = sCtx.createRadialGradient(64, 64, 8, 64, 64, 62);
      g.addColorStop(0, 'rgba(0, 0, 0, 0.84)');
      g.addColorStop(0.6, 'rgba(0, 0, 0, 0.40)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0.0)');
      sCtx.fillStyle = g;
      sCtx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.PlaneGeometry(4.4, 6.8);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.68,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI * 0.5;
    contactShadow.position.y = 0.015;
    scene.add(contactShadow);

    // 5B. Abyssal Garden Underwater Biome (12 Marine Characters) & Stratosphere Sky Biome (11 Flyers!)
    const abyssalBiome = createAbyssalUnderwaterBiome({
      scene,
      isSoftwareGl,
    });
    const stratosphereBiome = createStratosphereAerialBiome({
      scene,
      isSoftwareGl,
    });
    const aeroHydroVfx = createAeroHydroInteractionVfxRig({
      scene,
      isSoftwareGl,
    });
    const webLane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({color: '#a855f7', transparent: true, opacity: .16, depthWrite: false,
        side: THREE.DoubleSide}));
    webLane.visible = false;
    scene.add(webLane);
    const makeFinisherGuide = (geometry: THREE.BufferGeometry, color: number) => {
      const mesh = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
        color, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide,
      }));
      mesh.visible = false;
      scene.add(mesh);
      return mesh;
    };
    const crossRule = getSignatureRule('cyber_falcon', 'T');
    const falconGuides = [-1, 1].map(side => {
      // Edges exactly match the engine's lateral cross-cut test in actor coordinates.
      const face = new THREE.BufferGeometry();
      const {range, width} = crossRule;
      const spread = side * range * .5 * FALCON_CROSS_SLOPE;
      const verts = new Float32Array([
        -spread - width,0,0, -spread + width,0,0, spread - width,0,range,
        spread - width,0,range, -spread + width,0,0, spread + width,0,range,
      ]);
      face.setAttribute('position', new THREE.BufferAttribute(verts, 3));
      return makeFinisherGuide(face, 0x67e8f9);
    });
    const rabbitRule = getSignatureRule('b_rabbit', 'T');
    const rabbitGuide = makeFinisherGuide(new THREE.CircleGeometry(rabbitRule.width, 48)
      .rotateX(-Math.PI / 2).translate(0, 0, rabbitRule.range), 0xf472b6);
    const stagRule = getSignatureRule('b_stag', 'T');
    const stagGuides = [-1, 0, 1].map(lane => {
      const {range, width} = stagRule;
      const end = lane * range * STAG_PRISM_SLOPE;
      const face = new THREE.BufferGeometry();
      face.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
        -width,0,0, width,0,0, end-width,0,range,
        end-width,0,range, width,0,0, end+width,0,range,
      ]), 3));
      return makeFinisherGuide(face, 0x7dd3fc);
    });
    const saberRule = getSignatureRule('b_sabertooth', 'T');
    const saberGuides = ([-1, 1] as const).flatMap(lead => saberShearLanes(saberRule.range, lead).map(lane => ({
      lead,
      mesh: makeFinisherGuide(new THREE.PlaneGeometry(saberRule.width * 2, lane.max - lane.min)
        .rotateX(-Math.PI / 2).translate(lane.x, 0, (lane.min + lane.max) * .5), 0x99f6e4),
    })));
    const centiRule = getSignatureRule('b_centipede', 'T');
    const centiVerts: number[] = [];
    for (let k=0; k<36; k++) {
      const a=k*centiRule.range/36, b=(k+1)*centiRule.range/36;
      const xa=centipedePath(a), xb=centipedePath(b), w=centiRule.width;
      centiVerts.push(xa-w,0,a, xa+w,0,a, xb-w,0,b, xb-w,0,b, xa+w,0,a, xb+w,0,b);
    }
    const centiGeo = new THREE.BufferGeometry();
    centiGeo.setAttribute('position', new THREE.Float32BufferAttribute(centiVerts,3));
    const centiGuide = makeFinisherGuide(centiGeo, 0xfb7185);
    const craneRule = getSignatureRule('b_crane', 'T');
    const craneGuide = makeFinisherGuide(new THREE.RingGeometry(craneRule.width-.2, craneRule.width, 48)
      .rotateX(-Math.PI / 2), 0x5eead4);
    const peacockBanks = [-1,0,1].map(bank => ({
      bank,
      guide: makeFinisherGuide(new THREE.RingGeometry(1.8,getSignatureRule('b_peacock','T').range,32,1,
        (bank - 2)*Math.PI/3,Math.PI/3).rotateX(-Math.PI/2), 0x34d399),
    }));
    const butterflyGuides = BUTTERFLY_PETALS.map(([x,z]) => makeFinisherGuide(
      new THREE.CircleGeometry(getSignatureRule('i_butterfly','T').width,32)
        .rotateX(-Math.PI/2).translate(x,0,z),0xa78bfa));
    const ankyloGuide = makeFinisherGuide(new THREE.RingGeometry(ANKYLO_ECHO_INNER,
      getSignatureRule('j_ankylosaurus','T').width,48).rotateX(-Math.PI/2),0xf59e0b);
    const mantaRule = getSignatureRule('m_mantaray','T');
    const mantaGuides = [-1,1].map(side => {
      const face=new THREE.BufferGeometry();
      const a=mantaFinX(1)*side, b=mantaFinX(mantaRule.range)*side, w=mantaRule.width, z=mantaRule.range;
      face.setAttribute('position',new THREE.Float32BufferAttribute([
        a-w,0,1,a+w,0,1,b-w,0,z,b-w,0,z,a+w,0,1,b+w,0,z,
      ],3));
      return makeFinisherGuide(face,0x22d3ee);
    });
    const raptorRule=getSignatureRule('j_velociraptor','T');
    const raptorStepGuide=makeFinisherGuide(new THREE.RingGeometry(RAPTOR_MIN_STEP-.18,RAPTOR_MIN_STEP,36).rotateX(-Math.PI/2),0x34d399);
    const raptorGuides=[-1,1].map(sign=>{
      const geo=new THREE.BufferGeometry(), w=raptorRule.width, z=raptorRule.range;
      const x0=sign*RAPTOR_RAKE_SLOPE, x1=sign*z*RAPTOR_RAKE_SLOPE;
      geo.setAttribute('position',new THREE.Float32BufferAttribute([
        x0-w,0,1,x0+w,0,1,x1-w,0,z,x1-w,0,z,x0+w,0,1,x1+w,0,z,
      ],3));
      return {sign,mesh:makeFinisherGuide(geo,0x6ee7b7)};
    });
    const paraBasisZ=new THREE.Vector3(0,0,1),paraAxisScratch=new THREE.Vector3();
    const paraWaveRims=Array.from({length:3},()=>{
      const mesh=new THREE.Mesh(new THREE.TorusGeometry(1,.017,6,48),
        new THREE.MeshBasicMaterial({color:0x7bd0df,depthWrite:false,transparent:true,opacity:.45}));
      mesh.visible=false;scene.add(mesh);return mesh;
    });
    const hornAngle=Math.acos(getSignatureRule('j_parasaurolophus','T').minDot);
    const parasaurGuides=PARASAUR_BANDS.map(([inner,outer])=>makeFinisherGuide(
      new THREE.RingGeometry(inner,outer,48,1,-Math.PI*.5-hornAngle,hornAngle*2).rotateX(-Math.PI/2),0x22d3ee));
    const brachioRule=getSignatureRule('j_brachiosaurus','T');
    const brachioBeam=makeFinisherGuide(new THREE.CylinderGeometry(brachioRule.width,brachioRule.width,1,16,1,true),0xa3e635);
    const brachioDir=new THREE.Vector3(), upAxis=new THREE.Vector3(0,1,0);
    const spinoRule=getSignatureRule('j_spinosaurus','T');
    const spinoLane=makeFinisherGuide(new THREE.PlaneGeometry(spinoRule.width*2,spinoRule.range-SPINO_TRENCH_START)
      .rotateX(-Math.PI/2).translate(0,0,(spinoRule.range+SPINO_TRENCH_START)*.5),0x38bdf8);
    const alloRule=getSignatureRule('j_allosaurus','T');
    const alloGuides=[-1,1].map(sign=>{
      const geo=new THREE.BufferGeometry(), z=ALLO_CROSS_ARM, w=alloRule.width, x=z*sign*ALLO_CROSS_SLOPE;
      geo.setAttribute('position',new THREE.Float32BufferAttribute([
        -x-w,0,-z,-x+w,0,-z,x-w,0,z,x-w,0,z,-x+w,0,-z,x+w,0,z,
      ],3));
      return makeFinisherGuide(geo,0xfb7185);
    });
    const diloRule=getSignatureRule('j_dilophosaurus','T');
    const diloLink=makeFinisherGuide(new THREE.CylinderGeometry(diloRule.width,diloRule.width,1,16,1,true),0xc084fc);
    const diloAxis=new THREE.Vector3();
    const pteraRule = getSignatureRule('j_pteranodon','T');
    const pteraGates = PTERA_ARROW_GATES.map(([near,far])=>{
      const geo = new THREE.BoxGeometry(2*pteraRule.width,2*pteraRule.maxHeight,far-near);
      geo.translate(0,0,(near+far)*.5);
      const points = geo.attributes.position;
      for (let i=0;i<points.count;i++) points.setY(i,points.getY(i)+points.getZ(i)*PTERA_ARROW_SLOPE);
      geo.computeBoundingSphere();
      return makeFinisherGuide(geo,0xfb7185);
    });
    const skyArcs = [0,1,2].map(i=>makeFinisherGuide(
      new THREE.RingGeometry(SKY_COIL_BAND[0],SKY_COIL_BAND[1],36,1,
        Math.PI-i*2*Math.PI/3-2*Math.PI/3,2*Math.PI/3).rotateX(-Math.PI/2).scale(SKY_COIL_X,1,SKY_COIL_Z),
      [0x2dd4bf,0x67e8f9,0xfbbf24][i]));

    const octMarkers=[0,1].map(()=>makeFinisherGuide(new THREE.RingGeometry(.34,.85,28).rotateX(-Math.PI/2),0xa855f7));
    const octopusPressureRing=new THREE.Mesh(new THREE.RingGeometry(.79,1,34),
      new THREE.MeshBasicMaterial({color:0xafeaff,transparent:true,opacity:0,side:THREE.DoubleSide,depthWrite:false}));
    octopusPressureRing.visible=false;scene.add(octopusPressureRing);
    const octopusPipeOrigin=new THREE.Vector3(),octopusPipeDirection=new THREE.Vector3(),octopusPipeForward=new THREE.Vector3(0,0,1);
    let octopusPressureLife=0;
    const octopusGyreGuide=new THREE.Group();
    const octopusGyreBands=[0,1].map(i=>new THREE.Mesh(
      new THREE.RingGeometry(OCTOPUS_GYRE_RADIUS*.72,OCTOPUS_GYRE_RADIUS,30,1,i*Math.PI,Math.PI*.75).rotateX(-Math.PI/2),
      new THREE.MeshBasicMaterial({color:0x60d6eb,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false})));
    octopusGyreBands.forEach((band,i)=>{band.position.y=i===0?-.48:.48;octopusGyreGuide.add(band);});
    octopusGyreGuide.visible=false;scene.add(octopusGyreGuide);
    const octopusSonarWire=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',
        new THREE.Float32BufferAttribute(new Float32Array(24),3)),
      new THREE.LineBasicMaterial({color:0x75e3fa,transparent:true,opacity:0}));
    octopusSonarWire.visible=false;octopusSonarWire.frustumCulled=false;scene.add(octopusSonarWire);
    let octopusSonarLife=0;
    const crabPinMeshes=[0,1].map(i=>new THREE.Mesh(new THREE.CylinderGeometry(.08,.15,.45,7),
      new THREE.MeshBasicMaterial({color:i===0?0xfed395:0xe98050})));
    for(const m of crabPinMeshes){m.visible=false;scene.add(m);}
    const crabShotUp=new THREE.Vector3(0,1,0);
    const crabPins:[null|{pos:THREE.Vector3;dir:THREE.Vector3;life:number},null|{pos:THREE.Vector3;dir:THREE.Vector3;life:number}]=[null,null];
    const crabNativeGuide=new THREE.LineSegments(
      new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(18),3)),
      new THREE.LineBasicMaterial({color:0xf0c37b,transparent:true,opacity:.56}));
    crabNativeGuide.visible=false;crabNativeGuide.frustumCulled=false;scene.add(crabNativeGuide);
    // Real stable landing surface within the entire Falcon bounded movement volume.
    // Box top is exactly Y=0 and the deck never follows the player.
    const falconDeck=new THREE.Mesh(new THREE.BoxGeometry(29,.22,31),
      new THREE.MeshStandardMaterial({color:0x263644,roughness:.77,metalness:.40}));
    falconDeck.position.set(0,-.11,2);falconDeck.visible=false;falconDeck.receiveShadow=!isSoftwareGl;scene.add(falconDeck);
    const deckPaint=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([
      -10,.007,-10,10,.007,-10,10,.007,-10,10,.007,14,10,.007,14,-10,.007,14,-10,.007,14,-10,.007,-10,
      -2,.007,-1,2,.007,-1,-2,.007,1,2,.007,1,0,.007,-2,0,.007,2
    ],3)),new THREE.LineBasicMaterial({color:0x9fbfd2,transparent:true,opacity:.74}));
    deckPaint.visible=false;scene.add(deckPaint);
    const falconOptics=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',
      new THREE.Float32BufferAttribute(new Float32Array(12),3)),new THREE.LineBasicMaterial({color:0x9beeff,transparent:true,opacity:.72,depthWrite:false}));
    falconOptics.visible=false;falconOptics.frustumCulled=false;scene.add(falconOptics);
    const sharkWeirGuide=new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position',
      new THREE.Float32BufferAttribute(new Float32Array(36),3)),new THREE.LineBasicMaterial({color:0x87e2dc,transparent:true,opacity:.39,depthWrite:false}));
    sharkWeirGuide.frustumCulled=false;sharkWeirGuide.visible=false;scene.add(sharkWeirGuide);
    const rhinoGlowMeshes=Array.from({length:4},()=>new THREE.Mesh(new THREE.IcosahedronGeometry(.088,0),
      new THREE.MeshBasicMaterial({color:0xf2ad62})));
    for(const mesh of rhinoGlowMeshes){mesh.visible=false;scene.add(mesh);}
    const stegoPacketMesh=new THREE.Mesh(new THREE.IcosahedronGeometry(.15,0),
      new THREE.MeshBasicMaterial({color:0xffbd80}));
    stegoPacketMesh.visible=false;
    scene.add(stegoPacketMesh);
    const stegoLatticePositions=new THREE.Float32BufferAttribute(new Float32Array(18),3);
    const stegoLatticeGeometry=new THREE.BufferGeometry().setAttribute('position',stegoLatticePositions);
    const stegoLatticeGuide=new THREE.LineSegments(stegoLatticeGeometry,
      new THREE.LineBasicMaterial({color:0xe3be7d,transparent:true,opacity:.5}));
    stegoLatticeGuide.visible=false;stegoLatticeGuide.frustumCulled=false;
    scene.add(stegoLatticeGuide);
    const allFinisherGuides = [...falconGuides, rabbitGuide, ...stagGuides,
      ...saberGuides.map(g => g.mesh), centiGuide, ...mantaGuides];

    const combatState = createCombatArenaState();
    const combatRig = createCybertronCombatRig({
      scene,
      isSoftwareGl,
    });
    const pteraPulseGeometry=new THREE.SphereGeometry(.058,8,6);
    const pteraPulseMaterial=new THREE.MeshBasicMaterial({color:0xe8aa72});
    const pteraPulseLights=Array.from({length:3},()=>{const p=new THREE.Mesh(pteraPulseGeometry,pteraPulseMaterial);p.visible=false;scene.add(p);return p;});
    const characterCenterScratch = new THREE.Vector3();
    let lastCombatHudSig = '',superionStatus:string|undefined,devStatus:string|undefined,grimStatus:string|undefined,silkStatus:string|undefined;
    let opGuardVisible=false,crocGuardVisible=false,dragonGuardVisible=false,stegoGuardVisible=false,octopusSlipVisible=false,crabShutterVisible=false,falconBrakeVisible=false,rhinoBootVisible=false,sharkKeelVisible=false,scorpionRoofVisible=false;
    let zhuStatus='折翼 · L 展翼';
    let pteraStatus='跑道 · L 起滑';
    let alloStatus='静口 · R 合口';
    let diloStatus='收扇 · R 亮扇';
    let paraStatus='开瓣短应 · R 听管';
    let ankyloStatus='承架空载 · R 蓄压';
    const emitCombatHudIfChanged = (force = false) => {
      const summary=buildCombatHudSnapshot(combatState);
      const raw=characterIdRef.current==='sh_zhuque'?{...summary,signatureStatus:zhuStatus}:characterIdRef.current==='j_pteranodon'?{...summary,signatureStatus:pteraStatus}:characterIdRef.current==='j_allosaurus'?{...summary,signatureStatus:alloStatus}:characterIdRef.current==='j_dilophosaurus'?{...summary,signatureStatus:diloStatus}:characterIdRef.current==='j_parasaurolophus'?{...summary,signatureStatus:paraStatus}:characterIdRef.current==='j_ankylosaurus'?{...summary,signatureStatus:ankyloStatus}:characterIdRef.current==='spider'?{...summary,signatureStatus:silkStatus}:characterIdRef.current==='grimlock'?{...summary,signatureStatus:grimStatus}:characterIdRef.current==='superion'?{...summary,signatureStatus:superionStatus}:characterIdRef.current==='devastator'?{...summary,signatureStatus:devStatus}:summary;
      const snap=(opGuardVisible||crocGuardVisible||dragonGuardVisible||stegoGuardVisible||octopusSlipVisible||crabShutterVisible||falconBrakeVisible||rhinoBootVisible||sharkKeelVisible||scorpionRoofVisible)?{...raw,guardActive:true}:raw;
      const partsSig = snap.lockedTargetParts
        .map((p) => `${p.partId}:${p.integrityPct}:${p.noiseStage}`)
        .join(',');
      const sig = `${snap.active}|${snap.wave}|${snap.aliveCount}|${snap.score}|${snap.kills}|${snap.combo}|${snap.comboRank}|${snap.overdrivePct}|${snap.guardActive}|${snap.parryCount}|${snap.playerShield}|${snap.perfectDodges}|${snap.lockedTargetName}|${snap.lockedTargetHpPct}|${snap.lockedTargetShieldPct}|${snap.targetFocusPart}|${partsSig}|${snap.waveBannerText}|${snap.signatureStatus}|${snap.lastCalloutText}`;
      if (force || sig !== lastCombatHudSig) {
        lastCombatHudSig = sig;
        onCombatHudSnapshotRef.current?.(snap);
      }
    };
    const aeroPhysState = createAeroWingPhysicsState();
    const hydroPhysState = createHydroWaterPhysicsState();
    const mechaWholeMotion = createMechaWholeRigMotionSample();
    const aeroHydroUpdateParams = {
      dt: 0.016,
      elapsedSec: 0,
      actorX: 0,
      actorY: 0,
      actorZ: 0,
      actorYawRad: 0,
      forwardSpeedMps: 0,
      aeroColorHex: '#38bdf8',
      aero: aeroPhysState,
      hydro: hydroPhysState,
    };
    const warmSpotDefaultColor = new THREE.Color('#ff7b1a');
    const warmSpotAbyssalColor = new THREE.Color('#0ea5e9');
    const warmSpotStratosphereColor = new THREE.Color('#ffcf7a');
    const warmSpotMidnightColor = new THREE.Color('#a78bfa');
    const warmSpotCelestialColor = new THREE.Color('#fb923c');
    const keyLightAbyssalTint = new THREE.Color('#aef0ff');
    const keyLightStratosphereTint = new THREE.Color('#fff4dc');

    let flightModeSurge01 = flightModeRef.current ? 0.58 : 0.0;
    let flightModeAltitudeBlend = flightModeRef.current ? 1.0 : 0.0;
    let prevFlightModeFlag = flightModeRef.current;

    const syncBiomeForCharacter = (charId: CybertronCharacterId) => {
      const forcedFlight = flightModeRef.current;
      const isMarine = (!forcedFlight||charId==='m_octopus'||charId==='m_crab'||charId==='b_shark'||charId==='m_jellyfish') && isMarineAbyssalCharacter(charId);
      // Stego L is low local flight over the same ground, not a teleport to the generic sky scene.
      const isAerial = (forcedFlight && charId!=='j_stegosaurus'&&charId!=='m_octopus'&&charId!=='m_crab'&&charId!=='b_rhino'&&charId!=='b_shark'&&charId!=='b_scorpion'&&charId!=='b_elephant'&&charId!=='b_chameleon'&&charId!=='m_jellyfish'&&charId!=='j_triceratops'&&charId!=='b_crocodile'&&charId!=='b_kangaroo'&&charId!=='b_tiger'&&charId!=='b_panda'&&charId!=='b_chimp'&&charId!=='optimus'&&charId!=='bumblebee'&&charId!=='devastator'&&charId!=='grimlock'&&charId!=='spider') || isAerialWingCharacter(charId);
      const isStaticAnomaly = !forcedFlight && !isMarine && !isAerial && isStaticAnomalyCharacter(charId);
      const aerialTheme = isAerial
        ? (forcedFlight||charId==='i_dragonfly') && charId!=='b_bat' && flightSkyThemeRef.current
          ? flightSkyThemeRef.current
          : getAerialAtmosphereTheme(charId)
        : 'supersonic_stratosphere';
      const targetBiomeTag = isMarine
        ? 'abyssal_trench'
        : isAerial
          ? aerialTheme === 'midnight_eclipse_canyon'
            ? 'midnight_sky'
            : aerialTheme === 'celestial_golden_clouds'
              ? 'celestial_sky'
              : 'stratosphere_sky'
          : isStaticAnomaly
            ? 'anomaly_still_chamber'
            : 'night_highway';
      container.dataset.flightMode = forcedFlight ? 'true' : 'false';
      if (
        abyssalBiome.isActive() === isMarine &&
        stratosphereBiome.isActive() === isAerial &&
        (!isAerial || stratosphereBiome.getTheme() === aerialTheme) &&
        container.dataset.biome === targetBiomeTag
      ) {
        return;
      }
      abyssalBiome.setActive(isMarine);
      stratosphereBiome.setActive(isAerial);
      if (isAerial) {
        stratosphereBiome.setTheme(aerialTheme);
      }
      // Distance falloff per biome. The open highway sells speed with a tight
      // falloff; the trench has to keep the hero's close-combat silhouette, so
      // its spots reach much further before they die.
      const setSpotFalloff=(
        rimDecay:number,rimRange:number,
        warmDecay:number,warmRange:number,
        frontDecay:number,frontRange:number
      )=>{
        cyanRimSpot.decay=rimDecay;cyanRimSpot.distance=rimRange;
        warmAmberSpot.decay=warmDecay;warmAmberSpot.distance=warmRange;
        frontFillSpot.decay=frontDecay;frontFillSpot.distance=frontRange;
      };
      container.dataset.biome = targetBiomeTag;
      const showHighway = !isMarine && !isAerial && !isStaticAnomaly;
      roadMesh.visible = showHighway;
      roadStreaksMesh.visible = showHighway;
      bollardPosts.visible = showHighway;
      bollardCaps.visible = showHighway;
      anomalyStillChamber.visible = isStaticAnomaly;
      // Hide groundVoid in Stratosphere Sky so the rolling sea of clouds at y=-8.2m is fully visible!
      groundVoid.visible = !isAerial;

      if (isMarine) {
        scene.background = abyssalBiome.getUnderwaterBackdropTexture();
        groundVoidMat.color.set('#03182b');
        scene.backgroundIntensity = 1.18;
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.set('#052847');
          // Thin enough that the 6-20m melee band keeps its contrast.
          scene.fog.density = 0.0124;
        }
        hemiLight.color.set('#4ad8ff');
        hemiLight.groundColor.set('#041c33');
        // Less flat fill, more shape on the hero's armor. The ambient band is
        // kept narrow across all four biomes so the paint, bare steel, rubber
        // and dark joint zones keep the same material identity everywhere.
        hemiLight.intensity = 1.34;
        setSpotFalloff(1.10,42,1.10,38,1.05,34);
        warmAmberSpot.color.copy(warmSpotAbyssalColor);
      } else if (isAerial) {
        scene.background = stratosphereBiome.getSkyBackdropTexture();
        if (aerialTheme === 'midnight_eclipse_canyon') {
          scene.backgroundIntensity = 1.08;
          if (scene.fog instanceof THREE.FogExp2) {
            scene.fog.color.set('#281f4d');
            scene.fog.density = 0.0105;
          }
          hemiLight.color.set('#b8a4ff');
          hemiLight.groundColor.set('#231942');
          hemiLight.intensity = 1.28;
          setSpotFalloff(1.30,34,1.28,32,1.22,28);
          warmAmberSpot.color.copy(warmSpotMidnightColor);
        } else if (aerialTheme === 'celestial_golden_clouds') {
          scene.backgroundIntensity = 1.06;
          if (scene.fog instanceof THREE.FogExp2) {
            scene.fog.color.set('#e8a384');
            scene.fog.density = 0.0086;
          }
          hemiLight.color.set('#ffe4c4');
          hemiLight.groundColor.set('#8f4d63');
          hemiLight.intensity = 1.34;
          setSpotFalloff(1.30,34,1.28,32,1.22,28);
          warmAmberSpot.color.copy(warmSpotCelestialColor);
        } else {
          scene.backgroundIntensity = 1.04;
          if (scene.fog instanceof THREE.FogExp2) {
            scene.fog.color.set('#9ecbf2');
            scene.fog.density = 0.0088;
          }
          hemiLight.color.set('#d8f0ff');
          hemiLight.groundColor.set('#6894c0');
          hemiLight.intensity = 1.36;
          setSpotFalloff(1.30,34,1.28,32,1.22,28);
          warmAmberSpot.color.copy(warmSpotStratosphereColor);
        }
      } else if (isStaticAnomaly) {
        // Dead-still museum obsidian containment void: zero highway lines, high sculptural contrast!
        scene.background = backdropTexture;
        groundVoidMat.color.set('#02050c');
        scene.backgroundIntensity = 0.92;
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.set('#030712');
          scene.fog.density = 0.0155;
        }
        hemiLight.color.set('#94b4cf');
        hemiLight.groundColor.set('#0c1322');
        hemiLight.intensity = 1.18;
        setSpotFalloff(1.45,30,1.40,30,1.40,26);
        warmAmberSpot.color.copy(warmSpotDefaultColor);
      } else {
        scene.background = backdropTexture;
        groundVoidMat.color.set('#03060d');
        scene.backgroundIntensity = 1.0;
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.set('#03060d');
          scene.fog.density = 0.019;
        }
        hemiLight.color.set('#8094ad');
        hemiLight.groundColor.set('#17151a');
        hemiLight.intensity = 1.08;
        setSpotFalloff(1.50,30,1.45,30,1.45,24);
        warmAmberSpot.color.copy(warmSpotDefaultColor);
      }
    };
    syncBiomeForCharacter(characterIdRef.current);

    // 6. Instantiate the 2,480-Part Conserved Character Rig inside a True Geometric-Center Flip Pivot!
    const actorAnchor = new THREE.Group();
    scene.add(actorAnchor);

    const flipPivotGroup = new THREE.Group();
    actorAnchor.add(flipPivotGroup);

    const forgeRig = createCybertronForge514Rig(
      isSoftwareGl,
      maxAnisotropy,
      characterIdRef.current
    );
    flipPivotGroup.add(forgeRig.root);
    const paleoAppearanceController = createPaleoAppearanceController(
      actorAnchor, forgeRig.root, undefined, species => loadPaleoAssetCreature(species, renderer),
    );
    let lastPaleoAppearanceActive = false;
    const partInspector = createForgePartInspector(scene, forgeRig);

    const rigTrajScratch: ClassicWholeRigTrajectoryState = {
      ...DEFAULT_CLASSIC_TRAJECTORY_STATE,
    };
    let trajSlamImpactLatched = false;
    let jurassicVfxPulseAccum = 0;
    let mammalVfxPulseAccum = 0;
    let arthropodVfxPulseAccum = 0;
    let hudMarginSampleCountdown = 0;
    let cachedTopHudRatio = 0.21;
    let cachedBottomHudRatio = 0.21;

    const refreshLiveHudMargins = () => {
      const canvasEl = renderer.domElement;
      const canvasRect = canvasEl.getBoundingClientRect();
      const ch = Math.max(1, canvasRect.height || container.clientHeight || window.innerHeight || 720);
      const topLeftEl = document.querySelector('[data-forge-top-hud="left"]');
      const topRightEl = document.querySelector('[data-forge-top-hud="right"]');
      const bottomDockEl = document.querySelector('[data-forge-bottom-hud="dock"]');
      let maxTopBottomPx = 0;
      if (topLeftEl?.getClientRects().length) {
        maxTopBottomPx = Math.max(
          maxTopBottomPx,
          topLeftEl.getBoundingClientRect().bottom - canvasRect.top
        );
      }
      if (topRightEl?.getClientRects().length) {
        maxTopBottomPx = Math.max(
          maxTopBottomPx,
          topRightEl.getBoundingClientRect().bottom - canvasRect.top
        );
      }
      cachedTopHudRatio = maxTopBottomPx > 12 ? clamp(maxTopBottomPx / ch, .08, .36) : 0;
      cachedBottomHudRatio = 0;
      if (bottomDockEl?.getClientRects().length) {
        const dockHeightPx = canvasRect.bottom - bottomDockEl.getBoundingClientRect().top;
        if (dockHeightPx > 12) {
          cachedBottomHudRatio = clamp(dockHeightPx / ch, 0.10, 0.32);
        }
      }
    };

    // 6B. Scientific CAE & Multiphysics Overlay Rig (CFD Streamlines, CAD Grid/Cage, 14 Velocity Glyphs, Tesla Arcs)
    const caeRig = createScientificCaeRig();
    scene.add(caeRig.root);

    // =========================================================================
    // 7. AAA CUSTOM-GLSL WEAPON, 3D CRATER, METEOR, CLEAVE & HYPER-BEAM VFX SUITE
    // =========================================================================
    const aaaVfx = createAaaWeaponVfxRig({
      scene,
      isSoftwareGl,
      maxAnisotropy,
    });
    aaaVfx.attachRoadCraterMaterial(roadMat);

    // 7.0B 3D Procedural Skill Construct & Optimus Anime AG Sakuga VFX Engine (Zero-GC Pooled!)
    const skillConstructVfx = createSkillConstructVfxRig({
      scene,
      maxAnisotropy,
    });

    // 7A. Ion Cannon Plasma Bolts + Muzzle / Ground Shock-Rings
    const boltGeo = new THREE.CylinderGeometry(0.055, 0.085, 1.45, 10);
    boltGeo.rotateX(Math.PI * 0.5);
    const boltMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#40e8ff').multiplyScalar(2.4),
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const boltMeshes: THREE.Mesh[] = [];
    const boltLife = new Float32Array(PLASMA_BOLT_POOL);
    const boltVelZ = new Float32Array(PLASMA_BOLT_POOL);
    for (let i = 0; i < PLASMA_BOLT_POOL; i++) {
      const bm = new THREE.Mesh(boltGeo, boltMat);
      bm.visible = false;
      scene.add(bm);
      boltMeshes.push(bm);
    }
    let boltCursor = 0;

    // Expanding plasma shock-rings (spawned at live cannon muzzle AND downrange road impacts)
    const muzzleRingGeo = new THREE.TorusGeometry(0.24, 0.022, 8, 28);
    const muzzleRingMats: THREE.MeshBasicMaterial[] = [];
    const muzzleRingMeshes: THREE.Mesh[] = [];
    const muzzleRingLife = new Float32Array(MUZZLE_RING_POOL);
    const muzzleRingMaxLife = new Float32Array(MUZZLE_RING_POOL);
    const muzzleRingIsGround = new Uint8Array(MUZZLE_RING_POOL);
    for (let i = 0; i < MUZZLE_RING_POOL; i++) {
      const rm = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#38f2ff').multiplyScalar(1.9),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(muzzleRingGeo, rm);
      mesh.visible = false;
      scene.add(mesh);
      muzzleRingMats.push(rm);
      muzzleRingMeshes.push(mesh);
    }
    let muzzleRingCursor = 0;

    const spawnShockRing = (x: number, y: number, z: number, onGround: boolean) => {
      const idx = muzzleRingCursor;
      muzzleRingCursor = (muzzleRingCursor + 1) % MUZZLE_RING_POOL;
      const mesh = muzzleRingMeshes[idx];
      mesh.visible = true;
      mesh.position.set(x, onGround ? 0.03 : y, z);
      mesh.rotation.set(onGround ? Math.PI * 0.5 : 0, 0, 0);
      mesh.scale.setScalar(onGround ? 0.8 : 0.45);
      const dur = onGround ? 0.46 : 0.30;
      muzzleRingLife[idx] = dur;
      muzzleRingMaxLife[idx] = dur;
      muzzleRingIsGround[idx] = onGround ? 1 : 0;
    };

    // 7B. Live-Sampled Energon Sword Ribbon Trail (Figure-8 Cross-Slash capable!)
    const swordTrailPositions = new Float32Array(SWORD_TRAIL_SAMPLES * 2 * 3);
    const swordTrailUvs = new Float32Array(SWORD_TRAIL_SAMPLES * 2 * 2);
    const swordTrailIndices: number[] = [];
    for (let i = 0; i < SWORD_TRAIL_SAMPLES; i++) {
      const u = i / (SWORD_TRAIL_SAMPLES - 1);
      swordTrailUvs[i * 4] = u;
      swordTrailUvs[i * 4 + 1] = 0.0;
      swordTrailUvs[i * 4 + 2] = u;
      swordTrailUvs[i * 4 + 3] = 1.0;
      if (i < SWORD_TRAIL_SAMPLES - 1) {
        const b = i * 2;
        swordTrailIndices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const swordTrailGeo = new THREE.BufferGeometry();
    const swordTrailPosAttr = new THREE.BufferAttribute(swordTrailPositions, 3);
    swordTrailPosAttr.setUsage(THREE.DynamicDrawUsage);
    swordTrailGeo.setAttribute('position', swordTrailPosAttr);
    swordTrailGeo.setAttribute('uv', new THREE.BufferAttribute(swordTrailUvs, 2));
    swordTrailGeo.setIndex(swordTrailIndices);

    const swordTrailMat = new THREE.ShaderMaterial({
      uniforms: {
        uTrailOpacity: { value: 0.0 },
      },
      vertexShader: SWORD_RIBBON_VERTEX_SHADER,
      fragmentShader: SWORD_RIBBON_FRAGMENT_SHADER,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const swordTrailMesh = new THREE.Mesh(swordTrailGeo, swordTrailMat);
    swordTrailMesh.frustumCulled = false;
    swordTrailMesh.visible = false;
    scene.add(swordTrailMesh);

    const trailRootHistory: THREE.Vector3[] = Array.from(
      { length: SWORD_TRAIL_SAMPLES },
      () => new THREE.Vector3()
    );
    const trailTipHistory: THREE.Vector3[] = Array.from(
      { length: SWORD_TRAIL_SAMPLES },
      () => new THREE.Vector3()
    );
    const curBladeRoot = new THREE.Vector3();
    const curBladeTip = new THREE.Vector3();
    let trailPrimed = false;

    // 7C. Wave-1 Pressurized Steam Vents & High-Speed Smokestack Diesel Plumes
    const steamTex = createSoftSteamTexture();
    const steamGeo = new THREE.PlaneGeometry(0.65, 0.65);
    const steamMat = new THREE.MeshBasicMaterial({
      map: steamTex,
      color: new THREE.Color('#dceeff'),
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const steamMesh = new THREE.InstancedMesh(steamGeo, steamMat, STEAM_PUFF_COUNT);
    steamMesh.frustumCulled = false;
    scene.add(steamMesh);

    const steamPos = new Float32Array(STEAM_PUFF_COUNT * 3);
    const steamVel = new Float32Array(STEAM_PUFF_COUNT * 3);
    const steamLife = new Float32Array(STEAM_PUFF_COUNT);
    const steamMaxLife = new Float32Array(STEAM_PUFF_COUNT);
    const zeroMat = new THREE.Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < STEAM_PUFF_COUNT; i++) {
      steamMesh.setMatrixAt(i, zeroMat);
    }
    steamMesh.instanceMatrix.needsUpdate = true;
    let steamCursor = 0;
    let steamSpawnAccum = 0;
    let exhaustSpawnAccum = 0;

    // 7D. 600 Velocity-Stretched Golden Sparks with y = 0 Elastic Bounce
    const sparkGeo = new THREE.OctahedronGeometry(0.014, 0);
    const sparkMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffbe55').multiplyScalar(2.4),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sparkMesh = new THREE.InstancedMesh(sparkGeo, sparkMat, FORGE_SPARK_COUNT);
    sparkMesh.frustumCulled = false;
    scene.add(sparkMesh);

    const sparkPos = new Float32Array(FORGE_SPARK_COUNT * 3);
    const sparkVel = new Float32Array(FORGE_SPARK_COUNT * 3);
    const sparkLife = new Float32Array(FORGE_SPARK_COUNT);
    for (let i = 0; i < FORGE_SPARK_COUNT; i++) {
      sparkMesh.setMatrixAt(i, zeroMat);
    }
    sparkMesh.instanceMatrix.needsUpdate = true;
    let sparkCursor = 0;

    // 7E. Supersonic Ground Shockwave Torus + Molten Tectonic Asphalt Fissure Decal
    const shockwaveTorusGeo = new THREE.TorusGeometry(1.0, 0.055, 12, 48);
    shockwaveTorusGeo.rotateX(Math.PI * 0.5);
    const shockwaveTorusMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#5ceeff').multiplyScalar(1.85),
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const shockwaveTorusMesh = new THREE.Mesh(shockwaveTorusGeo, shockwaveTorusMat);
    shockwaveTorusMesh.visible = false;
    shockwaveTorusMesh.position.y = 0.05;
    scene.add(shockwaveTorusMesh);

    const fissureTex = createMoltenFissureTexture(maxAnisotropy);
    const fissureGeo = new THREE.CircleGeometry(3.35, 40);
    fissureGeo.rotateX(-Math.PI * 0.5);
    const fissureMat = new THREE.MeshBasicMaterial({
      map: fissureTex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const fissureDecalMesh = new THREE.Mesh(fissureGeo, fissureMat);
    fissureDecalMesh.visible = false;
    fissureDecalMesh.position.y = 0.022;
    scene.add(fissureDecalMesh);

    let groundShockwaveTimer = -1;
    const GROUND_SHOCKWAVE_DUR = 0.88;
    let fissureGlowTimer = -1;
    const FISSURE_GLOW_DUR = 1.45;

    // 7F. Twin Dorsal Jetpack Mach-Diamond Afterburner Plume Cones (blast backward -Z & downward -Y)
    const jetOuterConeGeo = new THREE.ConeGeometry(0.19, 1.85, 16, 1, true);
    jetOuterConeGeo.translate(0, -0.925, 0);
    jetOuterConeGeo.rotateX(Math.PI * 0.34);
    const jetOuterConeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ff7b1a').multiplyScalar(1.8),
      transparent: true,
      opacity: 0.58,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const jetInnerConeGeo = new THREE.ConeGeometry(0.095, 1.15, 14, 1, true);
    jetInnerConeGeo.translate(0, -0.575, 0);
    jetInnerConeGeo.rotateX(Math.PI * 0.34);
    const jetInnerConeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#80f5ff').multiplyScalar(2.2),
      transparent: true,
      opacity: 0.82,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const buildJetPlumeGroup = () => {
      const grp = new THREE.Group();
      grp.add(new THREE.Mesh(jetOuterConeGeo, jetOuterConeMat));
      grp.add(new THREE.Mesh(jetInnerConeGeo, jetInnerConeMat));
      grp.visible = false;
      scene.add(grp);
      return grp;
    };
    const jetPlumeL = buildJetPlumeGroup();
    const jetPlumeR = buildJetPlumeGroup();

    // 7G. Collimated Matrix of Leadership Energy Beam + Anamorphic Cinema Lens-Flare
    const matrixCoreBeamGeo = new THREE.CylinderGeometry(0.09, 0.22, 15.5, 18, 1, true);
    matrixCoreBeamGeo.rotateX(Math.PI * 0.5);
    matrixCoreBeamGeo.translate(0, 0, 7.75);
    const matrixCoreBeamMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ccfaff').multiplyScalar(1.65),
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const matrixSheathBeamGeo = new THREE.CylinderGeometry(0.22, 0.54, 15.5, 22, 1, true);
    matrixSheathBeamGeo.rotateX(Math.PI * 0.5);
    matrixSheathBeamGeo.translate(0, 0, 7.75);
    const matrixSheathBeamMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#00c8ff').multiplyScalar(1.25),
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const matrixBeamGroup = new THREE.Group();
    matrixBeamGroup.add(new THREE.Mesh(matrixCoreBeamGeo, matrixCoreBeamMat));
    matrixBeamGroup.add(new THREE.Mesh(matrixSheathBeamGeo, matrixSheathBeamMat));
    matrixBeamGroup.visible = false;
    scene.add(matrixBeamGroup);

    const anamorphicTex = createAnamorphicStreakTexture();
    const anamorphicGeo = new THREE.PlaneGeometry(4.8, 0.42);
    const anamorphicMat = new THREE.MeshBasicMaterial({
      map: anamorphicTex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
    });
    const anamorphicMesh = new THREE.Mesh(anamorphicGeo, anamorphicMat);
    anamorphicMesh.visible = false;
    anamorphicMesh.renderOrder = 12;
    scene.add(anamorphicMesh);

    let rng = 0x514c0de;
    const rand = () => {
      rng ^= rng << 13;
      rng ^= rng >>> 17;
      rng ^= rng << 5;
      return (rng >>> 0) / 4294967296;
    };

    const emitSparks = (ox: number, oy: number, oz: number, count: number, boostY = 2.6) => {
      const n = Math.min(FORGE_SPARK_COUNT, count);
      for (let k = 0; k < n; k++) {
        const idx = sparkCursor;
        sparkCursor = (sparkCursor + 1) % FORGE_SPARK_COUNT;
        const i3 = idx * 3;
        const ang = rand() * Math.PI * 2;
        const spd = 2.8 + rand() * 7.5;
        sparkPos[i3] = ox + (rand() - 0.5) * 0.42;
        sparkPos[i3 + 1] = Math.max(0.04, oy + (rand() - 0.5) * 0.32);
        sparkPos[i3 + 2] = oz + (rand() - 0.5) * 0.42;
        sparkVel[i3] = Math.cos(ang) * spd;
        sparkVel[i3 + 1] = rand() * 3.8 + boostY;
        sparkVel[i3 + 2] = Math.sin(ang) * spd;
        sparkLife[idx] = 0.36 + rand() * 0.52;
      }
    };

    const emitSteamVentBurst = (baseX: number, baseZ: number, count: number) => {
      for (let k = 0; k < count; k++) {
        const idx = steamCursor;
        steamCursor = (steamCursor + 1) % STEAM_PUFF_COUNT;
        const i3 = idx * 3;
        const sideSign = k % 2 === 0 ? -1 : 1;
        steamPos[i3] = baseX + sideSign * (0.65 + rand() * 0.45);
        steamPos[i3 + 1] = 0.55 + rand() * 1.15;
        steamPos[i3 + 2] = baseZ + (rand() - 0.45) * 3.8;
        steamVel[i3] = sideSign * (1.8 + rand() * 2.4);
        steamVel[i3 + 1] = 0.9 + rand() * 1.6;
        steamVel[i3 + 2] = (rand() - 0.5) * 1.4;
        const dur = 0.48 + rand() * 0.35;
        steamLife[idx] = dur;
        steamMaxLife[idx] = dur;
      }
    };

    const emitSmokestackDieselPuff = (baseX: number, baseZ: number) => {
      for (const sideSign of [-1, 1]) {
        const idx = steamCursor;
        steamCursor = (steamCursor + 1) % STEAM_PUFF_COUNT;
        const i3 = idx * 3;
        steamPos[i3] = baseX + sideSign * 1.04 + (rand() - 0.5) * 0.08;
        steamPos[i3 + 1] = 2.74 + rand() * 0.12;
        steamPos[i3 + 2] = baseZ - 0.28;
        steamVel[i3] = sideSign * (0.18 + rand() * 0.25);
        steamVel[i3 + 1] = 2.2 + rand() * 1.4;
        steamVel[i3 + 2] = -3.2 - rand() * 2.0;
        const dur = 0.36 + rand() * 0.24;
        steamLife[idx] = dur;
        steamMaxLife[idx] = dur;
      }
    };

    const triggerGroundShockwaveBurst = (epicenterX: number, epicenterZ: number, withFissure: boolean) => {
      groundShockwaveTimer = 0.001;
      shockwaveTorusMesh.position.set(epicenterX, 0.05, epicenterZ);
      shockwaveTorusMesh.visible = true;
      if (withFissure) {
        fissureGlowTimer = 0.001;
        fissureDecalMesh.position.set(epicenterX, 0.022, epicenterZ);
        fissureDecalMesh.rotation.y = rand() * Math.PI * 2;
        fissureDecalMesh.visible = true;
      }
      emitSparks(epicenterX - 0.65, 0.08, epicenterZ + 0.2, 24, 2.8);
      emitSparks(epicenterX + 0.65, 0.08, epicenterZ + 0.2, 24, 2.8);
    };

    const zeroParticleMat = new THREE.Matrix4().makeScale(0, 0, 0);
    const clearViewportParticlesAndWaves = () => {
      sparkLife.fill(0);
      for (let i = 0; i < sparkLife.length; i++) {
        sparkMesh.setMatrixAt(i, zeroParticleMat);
      }
      sparkMesh.instanceMatrix.needsUpdate = true;

      steamLife.fill(0);
      for (let i = 0; i < steamLife.length; i++) {
        steamMesh.setMatrixAt(i, zeroParticleMat);
      }
      steamMesh.instanceMatrix.needsUpdate = true;

      groundShockwaveTimer = -1;
      shockwaveTorusMesh.visible = false;
      fissureGlowTimer = -1;
      fissureDecalMesh.visible = false;
      swordTrailMesh.visible = false;
      swordTrailMat.uniforms.uTrailOpacity.value = 0;
      trailPrimed = false;
      sakugaImpactTimer = 0;
      lastSakugaSpeedAlpha = 0;
      lastSakugaImpactAlpha = 0;
      if (sakugaSpeedLinesRef.current) sakugaSpeedLinesRef.current.style.opacity = '0';
      if (sakugaImpactFlashRef.current) sakugaImpactFlashRef.current.style.opacity = '0';
    };

    const audio = new TransformiumAudioSynth();
    const horrorAudioConfigScratch: HorrorAudioModulatorConfig = {
      ...DEFAULT_HORROR_AUDIO_CONFIG,
    };

    // Simulation state
    let progress = 0.0;
    let prevProgress = 0.0;
    let targetProgress: number | null = null;
    const smoothProgressState = createSmoothTransformProgressState(0.0);
    let cameraPreset: ForgeCameraPreset = activeCameraPreset || 'hero_low';
    let elapsedSec = 0.0;
    let roadScroll = 0.0;
    let bollardScrollM = 0.0;
    let streakScrollM = 0.0;
    let wheelSpinRad = 0.0;
    let steerAngleRad = 0.0;
    let actorLaneX = 0.0;
    let truckSprintZ = introActive ? -24.5 : 0.0;
    let actorYaw = 0.0;
    let driveSpeedMps = introActive ? 26.5 : 18.0;
    let walkPhaseRad = 0.0;
    let walkAmplitude = 0.0;

    // Stunt & Combat timers
    let jumpTimer = -1;
    const JUMP_DURATION = 1.62;

    let groundSlamTimer = -1;
    const GROUND_SLAM_DURATION = GROUND_SLAM_DURATION_SEC;
    let groundSlamLaunchFired = false;
    let groundSlamImpactFired = false;
    let aimPreviewHoldTimer = 0.0;

    let jetpackBarrageTimer = -1;
    const JETPACK_BARRAGE_DURATION = 2.05;
    let lastJetpackSalvoIdx = -1;

    let matrixOverloadTimer = -1;
    const MATRIX_OVERLOAD_DURATION = 2.10;

    let swordSlashPhase = 0.0;
    let swordActive = false;
    let swordTrailFade = 0.0;
    let cannonRecoil = 0.0;
    let opticGlintTimer = 0.0;

    // AAA 3-Hit Coiled Melee Combo, Charged Heavy Ion Rail-Cannon & Sim-Level Hitstop!
    let meleeComboTimer = -1;
    let meleeComboWaveMask = 0;
    let lastMeleeSoundStep = 0;
    let meleeFinisherShockFired = false;

    let cannonBlastTimer = -1;
    let cannonSlugFiredInCycle = false;

    let hitstopTimer = 0.0;
    const hitstopConsumed = new Set<string>();

    // 32-Character Unique Tactical (`R`) & Ultimate (`T`) Signature Skill Runtime State
    let charSkillTimer = -1;
    let activeSkillKind: CharacterSkillKind | null = null;
    let activeSkillSpec: SingleSkillSpec | null = null;
    let charSkillWaveMask = 0;
    let lastCharSkillProjIdx = -1;
    let charSkillClimaxFired = false;
    const evalSkillScratch: EvaluatedSkillKinematics = {
      active: false,
      liftY: 0,
      surgeZ: 0,
      lateralX: 0,
      crouchDepth: 0,
      strikeDrive: 0,
      torsoPitchRad: 0,
      torsoYawRad: 0,
      leftArmSweep: 0,
      kneeSplit: 0,
      meleeComboU: 0,
      jetpackBoost: 0,
      beamIntensity: 0,
      coatWingFlare: 0,
      fovKickDeg: 0,
      spearStrike01: 0,
      tailWhip: 0,
      crusherSnap01: 0,
      climaxWindow: false,
    };
    let sakugaImpactTimer = 0.0;
    let lastSakugaSpeedAlpha = -1;
    let lastSakugaImpactAlpha = -1;
    const lockedCamScratch: LockedCombatCameraShot = {
      pos: [0, 3.5, 9.5],
      target: [0, 2.6, 0],
      fov: 44,
      rollRad: 0,
    };
    const lockedComWorldScratch = new THREE.Vector3(0, 2.6, 0);
    let lastCameraShakeMagnitude = 0.0;

    // Optimus Prime Standalone Anime AG / Obari Sakuga Pose & Bionic Beast Locomotion Scratchpads
    const optimusSakugaScratch = createEmptyOptimusSakugaPose();
    const beastPulseScratch: BeastTechLocomotionPulse = {
      speedSurgeMult: 1.0,
      bionicPulse01: 0.0,
      footfallTrigger: false,
      footfallSide: 0,
    };
    let beastFootfallCooldown = 0.0;

    let pendingActionAfterTransform:
      | 'sword'
      | 'cannon'
      | 'ground_slam'
      | 'jetpack_barrage'
      | 'matrix_overload'
      | 'tactical_skill'
      | 'ultimate_skill'
      | null = null;
    let cameraTrauma = 0.0;
    let battlemaskLatchSoundFired = false;

    const muzzleWorldScratch = new THREE.Vector3();
    const aimTargetScratch = new THREE.Vector3();
    const meteorHeroScratch = new THREE.Vector3();
    const cleaveOriginScratch = new THREE.Vector3();
    const nozzleWorldL = new THREE.Vector3();
    const nozzleWorldR = new THREE.Vector3();
    const matrixWorldScratch = new THREE.Vector3();
    const skillBeamOriginScratch = new THREE.Vector3();
    const camForwardScratch = new THREE.Vector3(0, 0, -1);
    const constructInputScratch: SkillConstructFrameInput = {
      active: false,
      mode: 'optimus_sakuga',
      u01: 0,
      actorX: 0,
      actorY: 0,
      actorZ: 0,
      actorYawRad: 0,
      primaryHex: '#00d8ff',
      secondaryHex: '#ff8811',
      swordRootWorld: curBladeRoot,
      swordTipWorld: curBladeTip,
      matrixCoreWorld: matrixWorldScratch,
      muzzleWorld: skillBeamOriginScratch,
      optimusSakuga: null,
    };

    const abortScriptedModesIfNeeded = () => {
      if (introActive) {
        setIntroActive(false);
        truckSprintZ = 0.0;
      }
      if (showcaseActive) {
        setShowcaseActive(false);
        truckSprintZ = 0.0;
      }
    };

    const cancelXRayOnAction = (trigger: DynamicActionTrigger) => {
      const next = reduceXRayOnDynamicAction({ xrayGroup: xrayGroupRef.current }, trigger);
      if (next.xrayGroup !== xrayGroupRef.current) {
        xrayGroupRef.current = next.xrayGroup;
        forgeRig.setXRayGroup(next.xrayGroup);
        onChangeXRayRef.current(next.xrayGroup);
      }
    };

    const adjustCannonAimByDelta = (dPitch: number, dYaw: number) => {
      const nextPitch = clamp(
        Math.round(cannonPitchRef.current + dPitch),
        CANNON_PITCH_MIN_DEG,
        CANNON_PITCH_MAX_DEG
      );
      const nextYaw = clamp(
        Math.round(cannonYawRef.current + dYaw),
        CANNON_YAW_MIN_DEG,
        CANNON_YAW_MAX_DEG
      );
      cannonPitchRef.current = nextPitch;
      cannonYawRef.current = nextYaw;
      aimPreviewHoldTimer = 3.2;
      onChangeCannonAimRef.current?.(nextPitch, nextYaw);
    };

    const heldKeys = new Set<string>();
    let batPreferredSide:-1|1=-1;
    let falconTouch:FalconDirections={},rhinoTouch:RhinoPointerHolds={},sharkTouch:RhinoPointerHolds={},scorpionTouch:RhinoPointerHolds={},batTouch:RhinoPointerHolds={},elephantTouch:RhinoPointerHolds={},chameleonTouch:RhinoPointerHolds={};
    let chameleonSide:-1|1=-1,jellySide:-1|1=-1,jellyTouch:RhinoPointerHolds={},triTouch:RhinoPointerHolds={},triSide:-1|1=-1;
    let elephantSide:-1|1=-1;
    const clearFalconTouch=()=>{falconTouch={};};
    let zhuTouch:RhinoPointerHolds={},octopusTouch:RhinoPointerHolds={},crabTouch:RhinoPointerHolds={};
    let pteraTouch:RhinoPointerHolds={};
    let alloTouch:RhinoPointerHolds={};
    let diloTouch:RhinoPointerHolds={};
    let paraTouch:RhinoPointerHolds={};
    let ankyloTouch:RhinoPointerHolds={};
    let spinoTouch:RhinoPointerHolds={};
    let raptorTouch:RhinoPointerHolds={};
    let brachioTouch:RhinoPointerHolds={};
    let skyTouch:RhinoPointerHolds={};
    let silkTouch:RhinoPointerHolds={},silkSide:SilkSide=-1;
    let grimTouch:RhinoPointerHolds={},grimSide:GrimSide=-1;
    let devTouch:RhinoPointerHolds={},devSide:DevSide=-1;
    let suTouch:RhinoPointerHolds={},suSide:SuperionSide=-1;
    let beeTouch:RhinoPointerHolds={},beeSelected:BeeSide=-1;
    let opTouch:RhinoPointerHolds={},opSide:-1|1=-1;
    let rooTouch:RhinoPointerHolds={},rooSide:RooSide=-1;
    let tigerTouch:RhinoPointerHolds={},tigerSide:TigerSide=-1;
    let pandaTouch:RhinoPointerHolds={},pandaSide:PandaSide=-1;
    let chimpTouch:RhinoPointerHolds={},chimpSide:-1|1=-1;
    let crocTouch:RhinoPointerHolds={},crocSide:-1|1=-1;
    let dragonTouch:RhinoPointerHolds={},dragonSide:-1|1=-1;
    let stegoTouch:RhinoPointerHolds={},stegoLead:-1|1=-1;
    const loseFalconInput=()=>{clearFalconTouch();stegoTouch={};octopusTouch={};crabTouch={};zhuTouch={};pteraTouch={};alloTouch={};diloTouch={};paraTouch={};ankyloTouch={};spinoTouch={};raptorTouch={};brachioTouch={};skyTouch={};silkTouch={};grimTouch={};suTouch={};devTouch={};rhinoTouch={};sharkTouch={};scorpionTouch={};batTouch={};elephantTouch={};chameleonTouch={};jellyTouch={};triTouch={};dragonTouch={};rooTouch={};tigerTouch={};pandaTouch={};chimpTouch={};crocTouch={};opTouch={};beeTouch={};if(characterIdRef.current==='b_kangaroo'||characterIdRef.current==='b_tiger'||characterIdRef.current==='b_panda'||characterIdRef.current==='m_crab'||characterIdRef.current==='m_octopus'||characterIdRef.current==='sh_zhuque'||characterIdRef.current==='j_pteranodon'||characterIdRef.current==='j_allosaurus'||characterIdRef.current==='j_dilophosaurus'||characterIdRef.current==='j_parasaurolophus'||characterIdRef.current==='j_ankylosaurus'||characterIdRef.current==='j_spinosaurus'||characterIdRef.current==='j_velociraptor'||characterIdRef.current==='j_brachiosaurus'||characterIdRef.current==='skydragon'||characterIdRef.current==='spider'||characterIdRef.current==='grimlock'||characterIdRef.current==='bumblebee'||characterIdRef.current==='optimus'||characterIdRef.current==='b_chimp'||characterIdRef.current==='b_crocodile'||characterIdRef.current==='i_dragonfly'||characterIdRef.current==='cyber_falcon'||characterIdRef.current==='b_rhino'||characterIdRef.current==='b_shark'||characterIdRef.current==='b_scorpion'||characterIdRef.current==='b_bat'||characterIdRef.current==='b_elephant'||characterIdRef.current==='b_chameleon'||characterIdRef.current==='m_jellyfish'||characterIdRef.current==='j_triceratops')heldKeys.clear();};
    window.addEventListener('blur',loseFalconInput);
    const onKeyDown = (e: KeyboardEvent) => {
      if (isForgeRosterKeyTarget(e.target)) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
      heldKeys.add(e.code);
      if(characterIdRef.current==='b_kangaroo'){
        const move=ROO_BINDINGS[e.code];
        if(move){e.preventDefault();if(!e.repeat)startRoo(move);return;}
        if(e.code==='KeyQ'||e.code==='KeyC'||e.code==='KeyL'){
          e.preventDefault();
          if(!e.repeat){if(e.code==='KeyQ')swapRoo();else if(e.code==='KeyC')showRoo();else setRooDrive(!flightModeRef.current);}
          return;
        }
        if(!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))chooseRooSide(e.code==='KeyD'||e.code==='ArrowRight'?1:-1);
      }
      if(characterIdRef.current==='b_tiger'){
        const move=TIGER_KEYS[e.code];
        if(move){e.preventDefault();if(!e.repeat)startTiger(move);return;}
        if(e.code==='KeyQ'||e.code==='KeyC'||e.code==='KeyL'){
          e.preventDefault();
          if(!e.repeat){if(e.code==='KeyQ')switchTigerLead();else if(e.code==='KeyC')showTiger();else setTigerRoute(!flightModeRef.current);}
          return;
        }
        if(!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))chooseTigerLead(e.code==='KeyD'||e.code==='ArrowRight'?1:-1);
      }
      if(characterIdRef.current==='b_panda'){
        const move=PANDA_KEYS[e.code];
        if(move){e.preventDefault();if(!e.repeat)startPanda(move);return;}
        if(['KeyL','KeyQ','KeyC'].includes(e.code)){
          e.preventDefault();
          if(!e.repeat){if(e.code==='KeyL')pandaMarchToggle(!flightModeRef.current);else if(e.code==='KeyQ')pandaChangeHand();else pandaShow();}
          return;
        }
        if(!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))pandaSelectSide(e.code==='KeyD'||e.code==='ArrowRight'?1:-1);
      }
      if(characterIdRef.current==='sh_zhuque'){
        const move=activeZhuMap[e.code];
        if(move){e.preventDefault();if(!e.repeat)startZhu(move);return;}
        if(e.code==='KeyL'){e.preventDefault();if(!e.repeat)localZhuFlight(zhuDrive.wing==='ground',true);return;}
        if(['BracketLeft','BracketRight','Semicolon','Quote'].includes(e.code)||(e.code==='KeyQ'||e.code==='KeyC')&&e.repeat){e.preventDefault();return;}
        if(!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))zhuSide=e.code==='KeyD'||e.code==='ArrowRight'?1:-1;
      }
      if(characterIdRef.current==='j_pteranodon'){
        const move=PTERA_KEYS[e.code];
        if(move){e.preventDefault();if(!e.repeat)startPtera(move);return;}
        if(e.code==='KeyL'){e.preventDefault();if(!e.repeat)localPteraFlight(pteraDrive.mode==='ground',true);return;}
        if(e.code==='KeyR'){e.preventDefault();if(!e.repeat)togglePteraSpan();return;}
        if(['BracketLeft','BracketRight','Semicolon','Quote'].includes(e.code)){e.preventDefault();return;}
        if((e.code==='KeyQ'||e.code==='KeyC')&&e.repeat){e.preventDefault();return;}
        if(!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))pteraSide=e.code==='KeyD'||e.code==='ArrowRight'?1:-1;
      }
      if(characterIdRef.current==='j_allosaurus'){
        const move=ALLO_KEYS[e.code];
        if(move){e.preventDefault();if(!e.repeat)startAllo(move);return;}
        if(e.code==='KeyL'){e.preventDefault();if(!e.repeat)showPilotHint('异特龙没有飞行；用脚步调靠近角');return;}
        if(['BracketLeft','BracketRight','Semicolon','Quote'].includes(e.code)){e.preventDefault();return;}
        if((e.code==='KeyQ'||e.code==='KeyC')&&e.repeat){e.preventDefault();return;}
        if(!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))alloSide=e.code==='KeyD'||e.code==='ArrowRight'?1:-1;
      }
      if(characterIdRef.current==='j_dilophosaurus'){
        const move=DILO_KEYS[e.code];
        if(move){e.preventDefault();if(!e.repeat)startDilo(move);return;}
        if((e.code==='KeyQ'||e.code==='KeyC')&&e.repeat){e.preventDefault();return;}
        if(!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))diloSide=e.code==='KeyD'||e.code==='ArrowRight'?1:-1;
      }
      if(characterIdRef.current==='j_parasaurolophus'){
        const move=PARA_KEYS[e.code];
        if(move){e.preventDefault();if(!e.repeat)startPara(move);return;}
        if((e.code==='KeyQ'||e.code==='KeyC')&&e.repeat){e.preventDefault();return;}
        if(!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))paraSide=e.code==='KeyD'||e.code==='ArrowRight'?1:-1;
      }
      if(characterIdRef.current==='j_ankylosaurus'){
        const move=ANKYLO_KEYS[e.code];
        if(move){e.preventDefault();if(!e.repeat)startAnkylo(move);return;}
        if(e.code==='KeyQ'&&e.repeat){e.preventDefault();return;}
        if(!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code)){
          ankyloSide=e.code==='KeyD'||e.code==='ArrowRight'?1:-1;
        }
      }
      if(characterIdRef.current==='j_spinosaurus'){
        const move=SPINO_KEYS[e.code];
        if(move){e.preventDefault();if(!e.repeat)startSpino(move);return;}
        if(e.code==='KeyQ'&&e.repeat){e.preventDefault();return;}
        if(!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code)){
          spinoSide=e.code==='KeyD'||e.code==='ArrowRight'?1:-1;
        }
      }
      if(characterIdRef.current==='j_velociraptor'){
        const key=RAPTOR_INPUT[e.code];
        if(key){e.preventDefault();if(!e.repeat)startRaptor(key);return;}
        if(e.code==='KeyQ'&&e.repeat){e.preventDefault();return;}
        if(!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))raptorSide=e.code==='KeyD'||e.code==='ArrowRight'?1:-1;
      }
      if(characterIdRef.current==='j_brachiosaurus'){
        const move=BRACHIO_KEYS[e.code];
        if(move){e.preventDefault();if(!e.repeat)startBrachio(move);return;}
        if(e.code==='KeyQ'&&e.repeat){e.preventDefault();return;}
        if(!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))brachioSide=e.code==='KeyD'||e.code==='ArrowRight'?1:-1;
      }
      if(characterIdRef.current==='optimus'&&!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))
        opSide=e.code==='KeyD'||e.code==='ArrowRight'?1:-1;
      if(characterIdRef.current==='skydragon'){
        if(e.repeat&&/^Key[RTFXVJGQC]$/.test(e.code)){e.preventDefault();return;}
        if(!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))
          skySide=e.code==='KeyD'||e.code==='ArrowRight'?1:-1;
      }
      if(suppressSilkRepeat(characterIdRef.current,e.code,e.repeat)||suppressGrimRepeat(characterIdRef.current,e.code,e.repeat)||suppressDevRepeat(characterIdRef.current,e.code,e.repeat)||suppressSuperionRepeat(characterIdRef.current,e.code,e.repeat)){e.preventDefault();return;}
      if(characterIdRef.current==='spider'&&!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))
        silkSide=e.code==='KeyD'||e.code==='ArrowRight'?1:-1;
      if(characterIdRef.current==='grimlock'&&!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))
        grimSide=e.code==='KeyD'||e.code==='ArrowRight'?1:-1;
      if(characterIdRef.current==='devastator'&&!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))
        devSide=e.code==='KeyD'||e.code==='ArrowRight'?1:-1;
      if(characterIdRef.current==='superion'&&!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))
        suSide=e.code==='KeyD'||e.code==='ArrowRight'?1:-1;
      if(characterIdRef.current==='bumblebee'&&!e.repeat&&['KeyA','ArrowLeft','KeyD','ArrowRight'].includes(e.code))
        beeSelected=e.code==='KeyD'||e.code==='ArrowRight'?1:-1;
      if(suppressBeeRepeat(characterIdRef.current,e.code,e.repeat)||suppressOpRepeat(characterIdRef.current,e.code,e.repeat)){e.preventDefault();return;}
      if(characterIdRef.current==='b_chimp'&&!e.repeat&&(e.code==='KeyA'||e.code==='KeyD'))chimpSide=e.code==='KeyD'?1:-1;
      if(characterIdRef.current==='b_crocodile'&&!e.repeat&&(e.code==='KeyA'||e.code==='KeyD'))crocSide=e.code==='KeyD'?1:-1;
      if(characterIdRef.current==='i_dragonfly'&&!e.repeat&&(e.code==='KeyA'||e.code==='KeyD'))dragonSide=e.code==='KeyD'?1:-1;
      if(characterIdRef.current==='j_triceratops'&&!e.repeat&&(e.code==='KeyA'||e.code==='KeyD'))triSide=e.code==='KeyD'?1:-1;
      if(characterIdRef.current==='j_stegosaurus'&&!e.repeat&&(e.code==='KeyA'||e.code==='KeyD'))stegoLead=e.code==='KeyD'?1:-1;
      if(characterIdRef.current==='m_jellyfish'&&!e.repeat&&(e.code==='KeyA'||e.code==='KeyD'))jellySide=e.code==='KeyD'?1:-1;
      if(characterIdRef.current==='b_chameleon'&&!e.repeat&&(e.code==='KeyA'||e.code==='KeyD'))chameleonSide=e.code==='KeyD'?1:-1;
      if(characterIdRef.current==='b_elephant'&&!e.repeat&&(e.code==='KeyA'||e.code==='KeyD'))elephantSide=e.code==='KeyD'?1:-1;
      if(characterIdRef.current==='b_bat'&&!e.repeat&&(e.code==='KeyA'||e.code==='KeyD'))
        batPreferredSide=e.code==='KeyD'?1:-1;
      if ((characterIdRef.current==='j_stegosaurus'||characterIdRef.current==='m_octopus'||characterIdRef.current==='m_crab'||characterIdRef.current==='cyber_falcon'||characterIdRef.current==='b_rhino'||characterIdRef.current==='b_shark'||characterIdRef.current==='b_scorpion'||characterIdRef.current==='b_bat'||characterIdRef.current==='b_elephant'||characterIdRef.current==='b_chameleon'||characterIdRef.current==='m_jellyfish'||characterIdRef.current==='j_triceratops'||characterIdRef.current==='i_dragonfly'||characterIdRef.current==='b_chimp'||characterIdRef.current==='b_crocodile') && e.repeat &&
          (['KeyJ','KeyG','KeyV','KeyX','KeyF','KeyQ'].includes(e.code)||((characterIdRef.current==='cyber_falcon'||characterIdRef.current==='b_rhino'||characterIdRef.current==='b_shark'||characterIdRef.current==='b_scorpion'||characterIdRef.current==='b_bat'||characterIdRef.current==='b_elephant'||characterIdRef.current==='b_chameleon'||characterIdRef.current==='m_jellyfish'||characterIdRef.current==='j_triceratops'||characterIdRef.current==='i_dragonfly'||characterIdRef.current==='b_chimp'||characterIdRef.current==='b_crocodile')&&(e.code==='KeyR'||e.code==='KeyT'||e.code==='KeyC')))) return;

      if (e.code === 'KeyJ') {
        e.preventDefault();
        forgeHandleRef.current?.triggerJumpFlip();
      } else if (e.code === 'KeyX') {
        e.preventDefault();
        forgeHandleRef.current?.triggerSwordSlash();
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        forgeHandleRef.current?.triggerIonCannon();
      } else if (e.code === 'KeyG') {
        e.preventDefault();
        forgeHandleRef.current?.triggerGroundSlam();
      } else if (e.code === 'KeyV') {
        e.preventDefault();
        forgeHandleRef.current?.triggerJetpackBarrage();
      } else if (e.code === 'KeyQ') {
        e.preventDefault();
        forgeHandleRef.current?.triggerMatrixOverload();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        forgeHandleRef.current?.triggerTacticalSkill();
      } else if (e.code === 'KeyT') {
        e.preventDefault();
        forgeHandleRef.current?.triggerUltimateSkill();
      } else if (e.code === 'KeyC') {
        e.preventDefault();
        forgeHandleRef.current?.triggerBlockbusterShowcase();
      } else if (e.code === 'BracketLeft') {
        e.preventDefault();
        adjustCannonAimByDelta(-6, 0);
      } else if (e.code === 'BracketRight') {
        e.preventDefault();
        adjustCannonAimByDelta(6, 0);
      } else if (e.code === 'Semicolon') {
        e.preventDefault();
        adjustCannonAimByDelta(0, 8);
      } else if (e.code === 'Quote') {
        e.preventDefault();
        adjustCannonAimByDelta(0, -8);
      } else if (e.code >= 'Digit1' && e.code <= 'Digit7') {
        const idx = Number(e.code.slice(5)) - 1;
        const preset = PRESET_ORDER[idx];
        if (preset) {
          e.preventDefault();
          forgeHandleRef.current?.setCameraPreset(preset);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      heldKeys.delete(e.code);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    // GPU InstancedMesh Raycast CAD Probe (Hover Inspection & Click Harmonic Impulse)
    const probeRaycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownClientX = 0;
    let pointerDownClientY = 0;
    let lastProbeHoverMs = 0;
    let lastHoveredPartId: number | null = null;

    const hideProbeTooltip = () => {
      if (lastHoveredPartId !== null) {
        lastHoveredPartId = null;
        forgeRig.setHoveredPart(null);
      }
      const tip = probeTooltipPropRef.current?.current;
      if (tip && !tip.classList.contains('hidden')) {
        tip.classList.add('hidden');
      }
    };

    const onCanvasPointerMove = (ev: PointerEvent) => {
      if (paleoAppearanceController.active || !labStateRef.current.raycastProbeEnabled || ev.buttons !== 0) {
        hideProbeTooltip();
        return;
      }
      const nowMs = performance.now();
      if (nowMs - lastProbeHoverMs < (isSoftwareGl ? 140 : 48)) return;
      lastProbeHoverMs = nowMs;

      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 1 || rect.height <= 1) return;
      pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      probeRaycaster.setFromCamera(pointerNdc, camera);
      const hit = forgeRig.raycastPart(probeRaycaster);
      const tip = probeTooltipPropRef.current?.current;
      if (!hit) {
        hideProbeTooltip();
        return;
      }
      if (lastHoveredPartId !== hit.globalPartId) {
        lastHoveredPartId = hit.globalPartId;
        forgeRig.setHoveredPart(hit.globalPartId);
      }
      if (tip) {
        tip.classList.remove('hidden');
        const tx = Math.min(window.innerWidth - 260, ev.clientX + 16);
        const ty = Math.min(window.innerHeight - 92, Math.max(12, ev.clientY + 14));
        tip.style.transform = `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0)`;
        tip.innerHTML = `<div class="font-mono-num text-amber-300 font-semibold">#${String(hit.globalPartId).padStart(4, '0')} · ${hit.partName}</div><div class="text-sky-300">${hit.subAsmZhLabel} (${hit.subAsmCode})</div><div class="text-slate-300">${hit.alloy} · 等效应力 <span class="font-mono-num text-rose-300 font-semibold">${hit.stressMpa} MPa</span></div>`;
      }
    };

    const onCanvasPointerDown = (ev: PointerEvent) => {
      pointerDownClientX = ev.clientX;
      pointerDownClientY = ev.clientY;
    };

    const onCanvasPointerUp = (ev: PointerEvent) => {
      if (paleoAppearanceController.active || !labStateRef.current.raycastProbeEnabled || ev.button !== 0) return;
      if (Math.hypot(ev.clientX - pointerDownClientX, ev.clientY - pointerDownClientY) > 5) {
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 1 || rect.height <= 1) return;
      pointerNdc.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      probeRaycaster.setFromCamera(pointerNdc, camera);
      const hit = forgeRig.raycastPart(probeRaycaster);
      if (hit) {
        audio.unlock();
        audio.triggerTitaniumProbePing();
        forgeRig.triggerPartClickImpulse(hit.globalPartId);
        cameraTrauma = Math.max(cameraTrauma, 0.22);
        emitSparks(actorLaneX, 2.4, truckSprintZ + 0.3, 14, 1.8);
      }
    };

    renderer.domElement.addEventListener('pointermove', onCanvasPointerMove);
    renderer.domElement.addEventListener('pointerleave', hideProbeTooltip);
    renderer.domElement.addEventListener('pointerdown', onCanvasPointerDown);
    renderer.domElement.addEventListener('pointerup', onCanvasPointerUp);

    const fireInstantRailSlugSalvoNow = (applyArenaDamage = true) => {
      audio.unlock();
      audio.triggerPlasmaCannonBlast();
      cannonRecoil = 1.0;
      cameraTrauma = Math.max(cameraTrauma, 0.48);

      forgeRig.getIonCannonMuzzleWorld(muzzleWorldScratch);
      const aimSol = computeCannonAimSolution(
        muzzleWorldScratch.x,
        muzzleWorldScratch.y,
        muzzleWorldScratch.z,
        actorYaw,
        cannonPitchRef.current,
        cannonYawRef.current
      );
      velDir.set(aimSol.dirWorld[0], aimSol.dirWorld[1], aimSol.dirWorld[2]).normalize();
      characterCenterScratch.set(actorLaneX, 2.65, truckSprintZ);
      aaaVfx.fireIonRailSlug(
        muzzleWorldScratch,
        velDir,
        aimSol.travelDist,
        aimSol.isAirburst,
        characterCenterScratch
      );
      if (combatState.active && applyArenaDamage) {
        const salvoHit = resolvePlayerCannonShot(
          combatState,
          [muzzleWorldScratch.x, muzzleWorldScratch.y, muzzleWorldScratch.z],
          [velDir.x, velDir.y, velDir.z],
          52,
          combatState.targetFocusPart
        );
        if (salvoHit.impactPoint) {
          aaaVfx.triggerPlasmaDetonationAt(
            salvoHit.impactPoint[0],
            salvoHit.impactPoint[1],
            salvoHit.impactPoint[2],
            salvoHit.killCount > 0 ? 1.15 : 0.68
          );
          emitSparks(
            salvoHit.impactPoint[0],
            salvoHit.impactPoint[1],
            salvoHit.impactPoint[2],
            salvoHit.killCount > 0 ? 32 : 16,
            2.4
          );
          if (salvoHit.killCount > 0) audio.triggerHeavyImpact(1.2);
          emitCombatHudIfChanged();
        }
      }
      spawnShockRing(muzzleWorldScratch.x, muzzleWorldScratch.y, muzzleWorldScratch.z + 0.15, false);
      emitSparks(muzzleWorldScratch.x, muzzleWorldScratch.y, muzzleWorldScratch.z, 22, 1.6);
    };

    const startChargedIonCannonNow = () => {
      audio.unlock();
      audio.triggerCannonCharge(0.36);
      userOrbiting = false;
      cannonBlastTimer = 0.001;
      cannonSlugFiredInCycle = false;
      aimPreviewHoldTimer = 2.6;
      hitstopConsumed.delete('cb');
    };

    const startSwordSlashNow = () => {
      audio.unlock();
      userOrbiting = false;
      meleeComboTimer = 0.001;
      meleeComboWaveMask = 0;
      lastMeleeSoundStep = 0;
      meleeFinisherShockFired = false;
      hitstopConsumed.delete('m1');
      hitstopConsumed.delete('m2');
      hitstopConsumed.delete('m3');
      swordActive = true;
      swordSlashPhase = 0.001;
      swordTrailFade = 1.0;
      trailPrimed = false;
      cameraTrauma = Math.max(cameraTrauma, 0.34);
    };

    const startGroundSlamNow = () => {
      audio.unlock();
      audio.triggerJetpackBoost(1.55);
      userOrbiting = false;
      meleeComboTimer = -1;
      cannonBlastTimer = -1;
      aaaVfx.setChargeState(false, 0, muzzleWorldScratch, actorYaw);
      aaaVfx.setHyperBeamState(false, 0, matrixWorldScratch, actorYaw);
      aaaVfx.clear3DCrater();
      jetpackBarrageTimer = -1;
      matrixOverloadTimer = -1;
      jetPlumeL.visible = false;
      jetPlumeR.visible = false;
      matrixBeamGroup.visible = false;
      groundSlamTimer = 0.001;
      groundSlamLaunchFired = false;
      groundSlamImpactFired = false;
    };

    const startJetpackBarrageNow = () => {
      audio.unlock();
      audio.triggerJetpackBoost(1.85);
      userOrbiting = false;
      meleeComboTimer = -1;
      cannonBlastTimer = -1;
      aaaVfx.setChargeState(false, 0, muzzleWorldScratch, actorYaw);
      aaaVfx.setHyperBeamState(false, 0, matrixWorldScratch, actorYaw);
      groundSlamTimer = -1;
      matrixOverloadTimer = -1;
      matrixBeamGroup.visible = false;
      jetpackBarrageTimer = 0.001;
      lastJetpackSalvoIdx = -1;
    };

    const startMatrixOverloadNow = () => {
      audio.unlock();
      audio.triggerMatrixResonance();
      userOrbiting = false;
      meleeComboTimer = -1;
      groundSlamTimer = -1;
      jetpackBarrageTimer = -1;
      jetPlumeL.visible = false;
      jetPlumeR.visible = false;
      matrixOverloadTimer = 0.08;
      forgeRig.getMatrixCoreWorld(matrixWorldScratch);
      aaaVfx.setHyperBeamState(true, 0.72, matrixWorldScratch, actorYaw - 0.08, -0.48);
      cameraTrauma = Math.max(cameraTrauma, 0.38);
    };

    let finisherCameraWeight = 0;
    let finisherCameraKit: SignatureKit | null = null;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // ---------------------------------------------------------------------------
    // Duo contact channel (Optimus / Spider).
    // Every confirmed hit — sword beat, ion packet, silk bolt, web capture —
    // reports through this one gate. Hitstop, the anime focus lines, the impact
    // frame and the contact sparks are all driven from here, so a whiffed
    // attack can never play the hit climax.
    // ---------------------------------------------------------------------------
    let duoContact01 = 0;
    const confirmDuoContact = (worldX: number, worldY: number, worldZ: number, kind: DuoContactKind) => {
      const weight = duoContactWeight(kind);
      duoContact01 = 1;
      // The contact sparks are a physical action and stay; the frame flash,
      // the hitstop and the camera kick are motion and follow the setting.
      emitSparks(worldX, worldY, worldZ, Math.round(12 * weight), 2.1);
      if (reducedMotion.matches) return;
      sakugaImpactTimer = Math.max(sakugaImpactTimer, duoImpactFrameSeconds(weight));
      if (labStateRef.current.hitstopEnabled) {
        hitstopTimer = Math.max(hitstopTimer, duoHitstopSeconds(weight, true));
      }
      if (!userOrbiting) cameraTrauma = Math.max(cameraTrauma, 0.26 * weight);
    };
    const pilotKit = () => signatureKitFor(characterIdRef.current);
    let signatureCast: { kit: SignatureKit; slot: SignatureSlot; actor: SignatureActor; saberLead?: -1 | 1; peacockBanks?: number[]; regionOrigin?: Pick<SignatureActor, 'x'|'z'|'yaw'> & {y?:number}; crabCenter?:boolean; raptorSign?: number; railFrame?: {start: [number,number,number]; delta: [number,number,number]}; cameraTarget?: FinisherCameraInput['target']; octopusSubjects?: OctopusCameraSubjects; octopusTargetIds?: readonly number[]; crabBeatMask?:number; crabHitIds?:Set<number>; crabHitPoints?:[number,number,number][]; crabHitPhase?:number; stegoBeatMask?:number; stegoHitIds?:Set<number>; stegoHitPoints?:[number,number,number][];stegoHitPhase?:number } | null = null;
    let octopusBattleCastActive = false;
    let crabBattleCastActive = false;
    let stegoBattleCastActive = false;
    let stegoTailCombatAtCast = false;
    let signatureFlankUntil = 0;
    let signatureChargeUntil = 0;
    let signatureLift = 0;
    let stegoFlight=initialStegoFlight();
    let octopusSwim=initialOctopusSwim(),octopusTravelZ=0,octopusBed=restOctopusBed();
    let crabTraverse=initialCrabTraverse(),crabTravelZ=0,crabYawHome=0;
    let sharkSwim=initialSharkSwim(),sharkTravelZ=0,sharkDemo:SharkMove[]=[];
    let sharkHit:SharkPoint|undefined;
    let rhinoDrive=initialRhinoDrive(),rhinoTravelZ=0,rhinoHeat=0;
    let rhinoPads:RhinoPads=INITIAL_RHINO_PADS;
    let rhinoDemo:RhinoMove[]=[];
    let rhinoHits:RhinoPoint[]=[];
    const rhinoShots:Array<{pos:THREE.Vector3;velocity:THREE.Vector3;life:number;side:-1|1}|null>=[null,null,null,null];
    let falconCruise=initialFalconCruise(),falconTravelZ=0,falconDockHeight=-1.4;
    let falconBias:[number,number]=[0,0],falconLandingContact=false;
    let falconHits:[number,number,number][]=[];
    let falconMark:{id:number;until:number}|null=null;
    let falconDemoStage:0|1|2|3=0;
    let craneBattleLift = 0;
    let insectBattleFlight = {lift:0,boost:0};
    const pilotActor = (): SignatureActor => {
      const kit = pilotKit();
      const form = progress < 0.25 ? 'vehicle' : 'robot';
      // Real locomotion height, not the authored squash or attack pose of these two flyers.
      const insect = combatState.active && form==='vehicle' && kit==='i_hornet';
      const y = kit==='sh_zhuque'?zhuDrive.height+(form==='vehicle'?1.73:2.2):kit==='skydragon'?skyLift+(form==='vehicle'?1.65:2.2):kit==='superion'?suY+(form==='vehicle'?1.73:4.0):insect ? BEAST_COMBAT_CENTER+insectBattleFlight.lift : signatureLift + (form === 'vehicle' ? 1.65 : 2.2);
      return { x: actorLaneX, y, z: truckSprintZ, yaw: actorYaw, speed: kit==='b_kangaroo'?Math.abs(rooDrive.net):kit==='m_crab'?Math.abs(crabTraverse.speed)+.65*crabTraverse.load:kit==='m_octopus'?Math.hypot(octopusBed.strafe,octopusBed.drift):kit==='sh_zhuque'?Math.abs(zhuDrive.push):kit==='j_pteranodon'?Math.abs(pteraDrive.advance):kit==='j_allosaurus'?Math.abs(alloDrive.speed):kit==='j_dilophosaurus'?Math.abs(diloDrive.speed):kit==='j_parasaurolophus'?Math.abs(paraDrive.speed):kit==='j_ankylosaurus'?Math.abs(ankyloDrive.speed):kit==='j_spinosaurus'?Math.abs(spinoDrive.v):kit==='j_velociraptor'?Math.abs(raptorDrive.v):kit==='j_brachiosaurus'?Math.abs(brachioDrive.speed):kit==='spider'?Math.abs(silkDrive.speed):kit==='grimlock'?Math.abs(grimDrive.v):kit==='devastator'?Math.abs(devDrive.speed):kit==='superion'?suDrive.v:kit==='b_tiger'?Math.abs(tigerDrive.net):kit==='b_panda'?Math.abs(pandaStride.speed):kit==='b_chimp'?Math.abs(chimpMarch.v):kit==='b_crocodile'?Math.abs(crocStride.speed):kit==='i_dragonfly'?Math.hypot(dragonDrift.v,dragonDrift.side):kit==='j_triceratops'?Math.abs(triMarch.speed):kit==='m_jellyfish'?Math.abs(jellyDrift.speed):kit==='b_chameleon'?Math.hypot(chameleonWalk.forward,chameleonWalk.side):kit==='b_elephant'?elephantMarch.speed:kit==='b_bat'?batDrift.speed:kit==='b_scorpion'?scorpionGait.speed:kit==='b_shark'?sharkSwim.speed:kit==='b_rhino'?rhinoDrive.speed:kit === 'm_mantaray' ? hydroPhysState.fluidSpeedMps : (kit === 'b_cheetah' || kit === 'i_beetle' || kit === 'i_hornet') ? Math.max(0, driveSpeedMps) : Math.abs(driveSpeedMps), form,
        transforming: ((kit==='b_kangaroo'||kit==='b_tiger'||kit==='b_panda'||kit==='b_chimp'||kit==='b_crocodile'||kit==='i_dragonfly'||kit==='m_octopus'||kit==='m_crab'||kit==='j_stegosaurus'||kit==='cyber_falcon'||kit==='b_rhino'||kit==='b_shark'||kit==='b_scorpion'||kit==='b_bat'||kit==='b_elephant'||kit==='b_chameleon'||kit==='m_jellyfish'||kit==='j_triceratops')&&targetProgress!==null) || (progress >= .25 && progress < .88),
        flight: kit==='b_kangaroo'?false:kit==='sh_zhuque'?zhuDrive.wing!=='ground':kit==='j_pteranodon'?pteraDrive.mode!=='ground':kit!=='j_allosaurus'&&kit!=='j_dilophosaurus'&&kit!=='j_parasaurolophus'&&kit!=='j_ankylosaurus'&&kit!=='j_spinosaurus'&&kit!=='j_velociraptor'&&kit!=='j_brachiosaurus'&&kit!=='spider'&&kit!=='grimlock'&&kit!=='devastator'&&kit!=='bumblebee'&&kit!=='optimus'&&kit!=='b_crocodile'&&kit!=='b_tiger'&&kit!=='b_panda'&&kit!=='b_chimp'&&kit!=='b_scorpion'&&kit!=='b_elephant'&&kit!=='b_chameleon'&&kit!=='j_triceratops'&&(flightModeRef.current || (kit==='m_octopus'&&octopusSwim.lift>.08) || (kit==='j_stegosaurus'&&(jumpTimer>=0||stegoFlight.lift>.12))), swim: abyssalBiome.isActive() && hydroPhysState.active, altitude: kit==='superion'?suY:y,
        charge: signatureChargeUntil > elapsedSec ? 1 : 0,
        flankReady: signatureFlankUntil > elapsedSec,
        octopusLead:kit==='m_octopus'?(combatState.signatureTactics.octPull?.lead??octopusBed.side):undefined,
        followUpReady: kit==='b_kangaroo'?rooReady(rooSeat,form,rooSide,elapsedSec,actorLaneX,rooZ,actorYaw):kit==='sh_zhuque'?canZhuSweep(zhuDrive):kit==='b_tiger'?tigerWindow(tigerLoad,form,tigerSide,elapsedSec,actorLaneX,tigerZ,actorYaw):kit==='b_panda'?pandaLoadedSeat(pandaGrip,form,pandaSide,elapsedSec,actorLaneX,pandaZ,actorYaw):kit==='b_chimp'?chimpCanReturn(chimpLoad,form,chimpSide,elapsedSec,actorLaneX,chimpZ,actorYaw):kit ? signatureFollowUpReady(combatState, kit) : false };
    };
    const showPilotHint = (message: string, accent = '#fbbf24') => {
      combatState.lastCalloutText = message;
      combatState.lastCalloutAccent = accent;
      combatState.lastCalloutTimerSec = 2.35;
      emitCombatHudIfChanged(true);
    };

    let zhuDrive=restZhu(),zhuSide:ZhuSide=-1,zhuY=0;
    let zhuCast:ZhuCast|null=null,zhuCue:ZhuCue|null=null,zhuDemo:ZhuMove[]=[];
    function clearZhu(all=false){
      zhuCast=null;zhuCue=null;zhuDemo=[];zhuDrive=cancelZhuReturn(zhuDrive);
      if(all){zhuDrive=restZhu();zhuY=0;zhuSide=-1;zhuTouch={};zhuStatus='折翼 · L 展翼';}
    }
    function localZhuFlight(open:boolean,sync=false){
      if(characterIdRef.current!=='sh_zhuque')return;
      if(targetProgress!==null||introActive||showcaseActive){if(sync)showPilotHint('造型回位后再开翼');else onChangeFlightModeRef.current?.(zhuDrive.wing==='hover');return;}
      const old=zhuDrive.wing;zhuDrive=setZhuFlight(zhuDrive,open);
      flightModeRef.current=prevFlightModeFlag=false; container.dataset.flightMode='false';
      if(old!==zhuDrive.wing){if(!open)clearZhu();if(sync)onChangeFlightModeRef.current?.(open);}
    }
    function startZhu(move:ZhuMove){
      if(characterIdRef.current!=='sh_zhuque')return false;
      const phaseLocked=targetProgress!==null||showcaseActive||introActive||(progress>=.25&&progress<.88);
      const form:ZhuForm=progress<.25?'beast':'robot';
      const why=phaseLocked?'翎轴还在变形':gateZhu(move,zhuDrive,zhuSide,!!zhuCast,combatState.overdrive01,combatState.active);
      if(why){showPilotHint(why,'#ef8749');return true;}
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;charSkillTimer=-1;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      if(move==='stroke')zhuDrive=beginZhuStroke(zhuDrive,zhuSide);
      if(move==='sweep'||move==='crown'||move==='screen'||move==='gather')zhuDrive=cancelZhuReturn(zhuDrive);
      if(move==='screen'||move==='gather')zhuCue=null;
      if(move==='crown')combatState.overdrive01=0;
      zhuCast={move,form,side:zhuSide,battle:combatState.active,time:0,beat:0,screenUsed:false,hit:new Set()};
      showPilotHint(ZHU_MOVES[move].label,'#ef8749');return true;
    }
    let pteraDrive=restPtera(),pteraSide:PteraSide=-1,pteraY=0;
    let pteraCast:PteraCast|null=null,pteraCue:PteraCue|null=null,pteraShots:PteraPulse[]=[],pteraDemo:PteraMove[]=[];
    function clearPtera(all=false){
      pteraCast=null;pteraCue=null;pteraShots=[];pteraDemo=[];pteraStatus='跑道 · L 起滑';
      if(all){pteraDrive=restPtera();pteraY=0;pteraSide=-1;pteraTouch={};}
    }
    function localPteraFlight(enabled:boolean,sync=false){
      if(characterIdRef.current!=='j_pteranodon')return;
      const old=pteraDrive.mode;
      pteraDrive=setPteraFlight(pteraDrive,enabled);
      // Preserve the local ground arena; resident sky/jet post effects cannot drive this glider.
      flightModeRef.current=prevFlightModeFlag=false;container.dataset.flightMode='false';
      if(old!==pteraDrive.mode){
        if(!enabled){pteraCast=null;pteraCue=null;}
        if(sync)onChangeFlightModeRef.current?.(enabled);
      }
    }
    let pteraSpanPulse = 1;
    function togglePteraSpan(){
      pteraSpanPulse = 0;
      pteraDrive={...pteraDrive,wide:!pteraDrive.wide};
      showPilotHint(pteraDrive.wide?'翼面扩展：减沉降、保航程':'翼面收窄：换更紧姿态，沉降加快','#d39676');
    }
    function startPtera(move:PteraMove){
      if(characterIdRef.current!=='j_pteranodon')return false;
      const form:PteraForm=progress<.25?'beast':'robot',trans=targetProgress!==null||introActive||showcaseActive||(progress>=.25&&progress<.88);
      const why=gatePtera(move,pteraDrive,combatState.active,combatState.overdrive01,trans);
      if(why||(pteraCast&&move!=='cover')){showPilotHint(why??'等当前翼面或弓架归位');return true;}
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;charSkillTimer=-1;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      if(move==='cover')pteraCue=null;
      if(move==='finale')combatState.overdrive01=0;
      pteraCast={move,form,side:pteraSide,battle:combatState.active,time:0,beat:0,guardUsed:false,hit:new Set()};
      showPilotHint(PTERA_MOVES[move].label,'#d39676');return true;
    }
    let alloDrive=restAllo(),alloSide:AlloSide=-1,alloHigh=false,alloY=0;
    let alloGround:ReturnType<typeof placeAllo>=null;
    let alloCast:AlloCast|null=null,alloCue:AlloCue|null=null,alloDemo:AlloMove[]=[];
    const clearAllo=(all=false)=>{
      alloGround=null;alloCast=null;alloCue=null;alloDemo=[];alloStatus='静口 · R 合口';
      if(all){alloDrive=restAllo();alloSide=-1;alloHigh=false;alloY=0;alloTouch={};}
    };
    const startAllo=(input:AlloMove|'answer')=>{
      if(characterIdRef.current!=='j_allosaurus')return false;
      const form:AlloForm=progress<.25?'beast':'robot',trans=targetProgress!==null||introActive||showcaseActive||(progress>=.25&&progress<.88);
      let side=alloSide,move:AlloMove,carry:AlloCarry|null=null;
      if(input==='answer'){
        const prior=alloCast;
        if(!prior||!liveAlloCatch(prior,forgeRig.getAllosaurusGeometry(),alloGround,combatState,elapsedSec)){
          showPilotHint('T 需要合口本帧实际贴壳；对手跑了就重新走位');return true;
        }
        move='counter';side=prior.side;
        carry=poseAllo('catch',form,prior.side,prior.high,prior.time/ALLO_MOVES.catch.duration,prior.carry,reducedMotion.matches).pose;
      }else{
        move=input;
        const prior=alloCast;
        if(move==='cover'&&prior)
          carry=poseAllo(prior.move,form,prior.side,prior.high,prior.time/ALLO_MOVES[prior.move].duration,prior.carry,reducedMotion.matches).pose;
      }
      const blocked=gateAllo(move,trans,combatState.active,alloDrive.speed,combatState.overdrive01);
      if(blocked||(alloCast&&input!=='answer'&&input!=='cover')){showPilotHint(blocked??'先等颚部／腕架回位');return true;}
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;charSkillTimer=-1;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      if(move==='cover')alloCue=null;
      if(move==='finish')combatState.overdrive01=0;
      alloCast={move,form,side,high:alloHigh,time:0,beat:0,origin:{...alloDrive},combat:combatState.active,carry,hit:new Set(),coverUsed:false};
      showPilotHint(ALLO_MOVES[move].label,'#ca805d');return true;
    };
    let diloDrive=restDilo(),diloSide:DiloSide=-1,diloHigh=false,diloY=0;
    let diloCast:DiloCast|null=null,diloCue:DiloCue|null=null,diloDemo:DiloMove[]=[];
    const clearDilo=(all=false)=>{
      diloCast=null;diloCue=null;diloDemo=[];diloStatus='收扇 · R 亮扇';
      if(all){diloDrive=restDilo();diloSide=-1;diloHigh=false;diloY=0;diloTouch={};}
    };
    const startDilo=(input:DiloMove|'answer')=>{
      if(characterIdRef.current!=='j_dilophosaurus')return false;
      const form:DiloForm=progress<.25?'beast':'robot',trans=targetProgress!==null||introActive||showcaseActive||(progress>=.25&&progress<.88);
      let side=diloSide,move:DiloMove,carry:DiloCarry|null=null;
      if(input==='answer'){
        const prior=diloCast,choice=prior?.move==='veil'?diloBranch(prior.time):null;
        if(!prior||!choice){showPilotHint('T 要在 R 亮扇中的早拍或后拍按下');return true;}
        move=choice;side=move==='snap'?prior.side:prior.side===1?-1:1;
        carry=poseDilo('veil',form,prior.side,prior.high,prior.time/DILO_MOVES.veil.duration).pose;
      }else move=input;
      const blocked=gateDilo(move,trans,combatState.active,diloDrive.speed,combatState.overdrive01);
      if(blocked||(diloCast&&input!=='answer'&&input!=='screen')){showPilotHint(blocked??'先等扇轴回位');return true;}
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;charSkillTimer=-1;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      if(move==='screen')diloCue=null;
      if(move==='finale')combatState.overdrive01=0;
      diloCast={move,form,side,high:diloHigh,time:0,beat:0,origin:{...diloDrive},combat:combatState.active,carry,hit:new Set(),screenUsed:false};
      showPilotHint(DILO_MOVES[move].label,'#c996aa');return true;
    };
    let paraDrive=restPara(),paraReg:ParaRegister='open',paraSide=-1,paraY=0;
    let paraTune:ParaTune|null=null,paraCast:ParaCast|null=null,paraCue:ParaCue|null=null,paraDemo:ParaMove[]=[],paraWaves:ParaWave[]=[],paraImpact:{wave:ParaWave;at:number}[]=[];
    const clearPara=(all=false)=>{
      paraTune=null;paraCast=null;paraCue=null;paraDemo=[];paraWaves=[];paraImpact=[];paraStatus='开瓣短应 · R 听管';
      if(all){paraDrive=restPara();paraReg='open';paraSide=-1;paraY=0;paraTouch={};}
    };
    const startPara=(move:ParaMove)=>{
      if(characterIdRef.current!=='j_parasaurolophus')return false;
      const form:ParaForm=progress<.25?'beast':'robot',trans=targetProgress!==null||introActive||showcaseActive||(progress>=.25&&progress<.88);
      const blocked=gatePara(move,trans,combatState.active,paraReg,paraTune,elapsedSec,paraDrive.speed,combatState.overdrive01);
      if(blocked||(paraCast&&move!=='muffle')){showPilotHint(blocked??'先等冠管回稳再操作');return true;}
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;charSkillTimer=-1;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      if(move==='muffle'){paraTune=null;paraWaves=[];paraImpact=[];paraCue=null;}
      if(move==='open'||move==='focus'||move==='listen'||move==='call'||move==='counterpoint')paraTune=null;
      if(move==='counterpoint')combatState.overdrive01=0;
      paraCast={move,form,register:paraReg,side:paraSide,time:0,beat:0,origin:{...paraDrive},combat:combatState.active,hit:new Set()};
      showPilotHint(PARA_MOVES[move].label,'#77b1c2');return true;
    };
    let ankyloDrive=restAnkylo(),ankyloSide:AnkyloSide=-1,ankyloLow=true,ankyloY=0,ankyloPressure=emptyAnkyloPressure();
    let ankyloCast:AnkyloCast|null=null,ankyloCue:AnkyloCue|null=null,ankyloDemo:AnkyloMove[]=[];
    const clearAnkylo=(all=false)=>{
      ankyloCast=null;ankyloCue=null;ankyloDemo=[];ankyloPressure=emptyAnkyloPressure();ankyloStatus='承架空载 · R 蓄压';
      if(all){ankyloDrive=restAnkylo();ankyloSide=-1;ankyloLow=true;ankyloY=0;ankyloTouch={};}
    };
    const startAnkylo=(move:AnkyloMove)=>{
      if(characterIdRef.current!=='j_ankylosaurus')return false;
      const form:AnkyloForm=progress<.25?'beast':'robot';
      const blocked=gateAnkylo(move,targetProgress!==null||introActive||showcaseActive||progress>=.25&&progress<.88,
        combatState.active,ankyloDrive.speed,ankyloPressure,combatState.overdrive01);
      if(blocked||ankyloCast){showPilotHint(blocked??'等承架回稳再操作');return true;}
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;charSkillTimer=-1;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;ankyloCue=null;
      const charge=ankyloPressure.value;
      if(move==='ram'||move==='double')ankyloPressure={...ankyloPressure,value:0};
      if(move==='double')combatState.overdrive01=0;
      ankyloCast={move,form,side:ankyloSide,low:ankyloLow,t:0,beat:0,origin:{...ankyloDrive},combat:combatState.active,charge,hit:new Set()};
      showPilotHint(ANKYLO_MOVES[move].title,'#b2b7a4');return true;
    };
    let spinoDrive=restSpino(),spinoSide:SpinoSide=-1,spinoShoal=true,spinoY=0;
    let spinoMark:SpinoMoor|null=null,spinoCast:SpinoCast|null=null,spinoCue:SpinoCue|null=null,spinoDemo:SpinoMove[]=[];
    const clearSpino=(all=false)=>{
      spinoCast=null;spinoMark=null;spinoCue=null;spinoDemo=[];
      if(all){spinoDrive=restSpino();spinoSide=-1;spinoShoal=true;spinoY=0;spinoTouch={};}
    };
    const startSpino=(move:SpinoMove)=>{
      if(characterIdRef.current!=='j_spinosaurus')return false;
      const form:SpinoForm=progress<.25?'beast':'robot';
      const moored=validSpino(spinoMark,form,spinoSide,spinoShoal,spinoDrive,elapsedSec);
      const blocked=gateSpino(move,targetProgress!==null||introActive||showcaseActive||progress>=.25&&progress<.88,
        combatState.active,spinoDrive.v,moored,combatState.overdrive01);
      if(blocked||spinoCast){showPilotHint(blocked??'等当前一闸落定');return true;}
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;charSkillTimer=-1;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;spinoCue=null;
      if(move==='flood')combatState.overdrive01=0;
      spinoCast={move,form,side:spinoSide,shoal:spinoShoal,t:0,beat:0,origin:{...spinoDrive},combat:combatState.active,moored,hit:new Set()};
      if(move==='ebb'||move==='flood')spinoMark=null;
      showPilotHint(SPINO_MOVES[move].name,'#80bad8');return true;
    };
    let raptorDrive=restRaptor(),raptorSide:RaptorSide=-1,raptorFront=true,raptorY=0;
    let raptorMark:RaptorMark|null=null,raptorCue:RaptorCue|null=null,raptorCast:RaptorCast|null=null,raptorDemo:RaptorMove[]=[];
    const clearRaptor=(all=false)=>{
      raptorCast=null;raptorMark=null;raptorCue=null;raptorDemo=[];
      if(all){raptorDrive=restRaptor();raptorSide=-1;raptorFront=true;raptorY=0;raptorTouch={};}
    };
    const startRaptor=(move:RaptorMove)=>{
      if(characterIdRef.current!=='j_velociraptor')return false;
      const form:RaptorForm=progress<.25?'beast':'robot';
      const marked=validRaptorMark(raptorMark,form,raptorSide,raptorFront,raptorDrive,elapsedSec);
      const hint=gateRaptor(move,targetProgress!==null||introActive||showcaseActive||progress>=.25&&progress<.88,combatState.active,raptorDrive.v,marked,combatState.overdrive01);
      if(hint||raptorCast){showPilotHint(hint??'等迅猛龙当前一拍落定');return true;}
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;charSkillTimer=-1;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;raptorCue=null;
      if(move==='exchange')combatState.overdrive01=0;
      raptorCast={move,form,side:raptorSide,front:raptorFront,t:0,beat:0,combat:combatState.active,origin:{...raptorDrive},hit:new Set(),marked};
      if(move==='slice'||move==='exchange')raptorMark=null;
      showPilotHint(RAPTOR_MOVES[move].name,'#95b4a0');return true;
    };
    let brachioDrive=newBrachioDrive(),brachioSide:-1|1=1,brachioHigh=true,brachioY=0;
    let brachioLock:BrachioSight|null=null,brachioPortrait:BrachioPortrait|null=null;
    let brachioAction:BrachioAction|null=null;
    let brachioDemo:BrachioMove[]=[];
    const brachioLineGeo=new THREE.BufferGeometry(),brachioLineAttr=new THREE.Float32BufferAttribute(new Float32Array(6),3);
    brachioLineGeo.setAttribute('position',brachioLineAttr);
    const brachioLineMat=new THREE.LineBasicMaterial({color:'#b4dacb',opacity:.66,transparent:true});
    const brachioLine=new THREE.Line(brachioLineGeo,brachioLineMat);brachioLine.frustumCulled=false;brachioLine.visible=false;scene.add(brachioLine);
    let brachioLineUntil=0;
    const clearBrachio=(reset=false)=>{
      brachioAction=null;brachioLock=null;brachioPortrait=null;brachioDemo=[];brachioLineUntil=0;brachioLine.visible=false;
      if(reset){brachioDrive=newBrachioDrive();brachioHigh=true;brachioSide=1;brachioY=0;brachioTouch={};}
    };
    const startBrachio=(move:BrachioMove)=>{
      if(characterIdRef.current!=='j_brachiosaurus')return false;
      const form:BrachioForm=progress<.25?'beast':'robot';
      const hint=brachioMoveGate(move,targetProgress!==null||introActive||showcaseActive||progress>=.25&&progress<.88,combatState.active,
        brachioDrive.speed,validBrachioLock(brachioLock,form,brachioHigh,brachioDrive,elapsedSec),combatState.overdrive01);
      if(hint||brachioAction){showPilotHint(hint??'等腕龙完成当前换重');return true;}
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;charSkillTimer=-1;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      const solution=move==='press'||move==='indexed'?brachioLock:null;
      if(move==='indexed')combatState.overdrive01=0;
      brachioPortrait=null;
      brachioAction={move,form,high:brachioHigh,side:brachioSide,t:0,i:0,combat:combatState.active,
        x:brachioDrive.x,z:brachioDrive.z,yaw:brachioDrive.yaw,
        aim:solution?.aim??THREE.MathUtils.degToRad(cannonYawRef.current),
        pitch:solution?.pitch??-THREE.MathUtils.degToRad(cannonPitchRef.current),hit:new Set()};
      showPilotHint(BRACHIO_MOVES[move].label,'#d5bb83');return true;
    };
    let skyAction:{move:SkyMove;form:SkyForm;side:SkySide;t:number;beat:number;combat:boolean;x:number;z:number;yaw:number;aim:number;pitch:number;distance:number;hit:Set<number>}|null=null;
    let skyTrace:{form:SkyForm;points:SkyPoint[];until:number;x:number;y:number;z:number}|null=null;
    let skyCameraCue:SkyConfirmedContact|null=null;
    let skyPulse:SkyMouthPulse|null=null,skySide:SkySide=1,skyDemo:SkyMove[]=[],skyZ=0,skyLift=0,skyFlightLevel=1.42,skySpeed=0;
    const skyTrailGeometry=new THREE.BufferGeometry(),skyTrailAttr=new THREE.BufferAttribute(new Float32Array(9),3);
    skyTrailGeometry.setAttribute('position',skyTrailAttr);
    const skyTrailMat=new THREE.LineBasicMaterial({color:'#f0bb73',transparent:true,opacity:.65});
    const skyTrail=new THREE.Line(skyTrailGeometry,skyTrailMat);skyTrail.visible=false;skyTrail.frustumCulled=false;scene.add(skyTrail);
    const skyPulseMesh=new THREE.Mesh(new THREE.SphereGeometry(.075,9,6),new THREE.MeshBasicMaterial({color:'#f2cd8f'}));
    skyPulseMesh.visible=false;scene.add(skyPulseMesh);
    const clearSky=()=>{skyAction=null;skyTrace=null;skyPulse=null;skyCameraCue=null;skyDemo=[];skyTrail.visible=false;skyPulseMesh.visible=false;};
    const startSky=(move:SkyMove)=>{
      if(characterIdRef.current!=='skydragon')return false;
      const a=pilotActor(),form:SkyForm=a.form==='vehicle'?'beast':'robot';
      const liveTrace=!!skyTrace&&skyTrace.form===form&&skyTrace.until>=elapsedSec&&
        Math.hypot(a.x-skyTrace.x,a.z-skyTrace.z)<6.8&&Math.abs(a.y-skyTrace.y)<2.7;
      const hint=skyMoveGate(move,form,!!a.transforming||targetProgress!==null,combatState.active,!!a.flight,a.altitude??a.y,liveTrace,combatState.overdrive01);
      if(hint||skyAction){showPilotHint(hint??'等飞天巨龙当前动作结束');return true;}
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;charSkillTimer=-1;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      if(move==='converge')combatState.overdrive01=0;
      skyCameraCue=null;
      skyAction={move,form,side:skySide,t:0,beat:0,combat:combatState.active,x:a.x,z:a.z,yaw:a.yaw,aim:THREE.MathUtils.degToRad(cannonYawRef.current),pitch:-THREE.MathUtils.degToRad(cannonPitchRef.current),distance:0,hit:new Set()};
      showPilotHint(SKY_MOVES[move].name,'#efb674');return true;
    };
    let triAction:{move:TriMove;form:TriForm;combat:boolean;clock:number;index:number;side:-1|1;
      yaw:number;x:number;z:number;entry:number;track:number;target?:number;covered?:number;primed?:number}|null=null;
    let triMarch=restTri(),triZ=0,triY=0,triBias:number[]=[],triPlants:TriPlants|null=null,triDemo:TriMove[]=[];
    let triDeparture:{pose:TriPose;pitch:number;roll:number}|undefined,triLastStance:typeof triDeparture;
    let silkDrive=newSilkDrive(),silkY=0,silkZ=0,silkLevel=0,silkPlants:SilkPlants|null=null,silkBias:number[]=[],silkDemo:SilkMove[]=[];
    let silkCast:{move:SilkMove;form:SilkForm;time:number;i:number;side:SilkSide;combat:boolean;first?:SilkPoint;grip?:SilkPoint[];
      from:{x:number;z:number;yaw:number};aim:number;pitch:number;speed:number;level:number}|null=null;
    let silkWire:SpiderCombatWeb|null=null,silkShot:OptimusPacket|null=null,silkReadyAt=0,silkHit:{id:number;center:SilkPoint;radius:number}|undefined;
    // The visible projectile is a directed lance, not a pale ball: the shot
    // has to read as travelling energy between the muzzle and the contact.
    const silkCueGeo=new THREE.CylinderGeometry(.030,.052,1.05,7,1,true);
    silkCueGeo.rotateX(Math.PI*.5);
    const silkCueMat=new THREE.MeshBasicMaterial({color:'#d8b4ff',transparent:true,opacity:.92,
      blending:THREE.AdditiveBlending,depthWrite:false});
    const silkSpark=new THREE.Mesh(silkCueGeo,silkCueMat);scene.add(silkSpark);silkSpark.visible=false;
    const setSilkWalk=(enabled:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=enabled;flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
      if(!enabled)silkTouch={};
      syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(enabled);
    };
    /**
     * One authored Spider combat beat.
     * The R net plants its footprint, the F bolt travels as a silk lance, and
     * every real hit reports through the shared contact gate, so a whiffed
     * swing never plays the hit climax.
     */
    const resolveSpiderDuoBeat=(
      c:NonNullable<typeof silkCast>,
      body:DuoCombatActor,
      dy:number,
      muzzle:{origin:SilkPoint}|undefined
    )=>{
      if(c.move==='weave'&&c.i===2){
        silkWire=placeSpiderCombatWeb(body,elapsedSec,c.level===0);
        showPilotHint(c.combat?'蛛网展开 · 网内敌机减速，进入时受伤':'演出预览 · 蛛网范围','#deb4ff');
        return;
      }
      if(c.move==='stake'){
        if(!muzzle)return;
        const origin:SilkPoint=[muzzle.origin[0],muzzle.origin[1]+dy,muzzle.origin[2]];
        silkShot=makeSilkBolt(origin,duoShotAxis(origin,body.yaw+c.aim,-c.pitch));
        audio.triggerPlasmaCannonBlast();
        return;
      }
      if(c.move!=='nip'&&c.move!=='rake'&&c.move!=='feel'&&c.move!=='flatten')return;
      const ids=c.combat?resolveSpiderStrike(combatState,c.move,body,c.i-1):[];
      const hit=combatState.drones.find(d=>ids.includes(d.id));
      if(!hit)return;
      silkHit={id:hit.id,center:[hit.x,hit.y,hit.z],radius:hit.radius};
      audio.triggerHeavyImpact(c.move==='nip'?.7:.32);
      // The last eight-spear beat is the climax; earlier beats are ordinary
      // contact. Both come from the same hit-bound gate.
      confirmDuoContact(hit.x,hit.y,hit.z,c.move==='nip'&&c.i===3?'spider_finisher':'spider_attack');
    };
    const clearSilk=(reset=false,keepLane=false,preserveCooldown=false)=>{
      silkCast=null;silkHit=undefined;
      if(!reset)return;
      if(characterIdRef.current==='spider')pendingActionAfterTransform=null;
      silkWire=null;silkShot=null;if(!preserveCooldown)silkReadyAt=0;
      skillConstructVfx.syncControlWeb(null,0,false);silkSpark.visible=false;silkStatus=undefined;silkDrive=newSilkDrive();
      silkPlants=null;silkBias=[];silkDemo=[];silkTouch={};silkSide=-1;
      if(!keepLane){silkLevel=0;silkY=silkZ=0;if(characterIdRef.current==='spider'){
        actorYaw=0;if(flightModeRef.current)setSilkWalk(false);
      }}
    };
    const startSilk=(move:SilkMove,demo=false)=>{
      if(characterIdRef.current!=='spider')return false;
      if(move==='loop')move='nip'; // O and T own one finisher and one energy payment.
      if(combatState.active&&combatState.duoTrial?.result){showPilotHint('试炼已结束；点击重置，或 K 退出战斗预览');return true;}
      const a=pilotActor(),form:SilkForm=a.form==='robot'?'robot':'beast',c=silkCast;
      let gate=silkGate(move,form,targetProgress===null&&(progress<=.000001||progress>=.999999)&&
        !stratosphereBiome.isActive()&&!abyssalBiome.isActive(),combatState.active,combatState.overdrive01,silkDrive.speed,flightModeRef.current);
      if(combatState.active&&move==='nip'&&combatState.overdrive01<100)gate='终结技需要 100 能量；用 X、F、R 命中蓄能';
      if(combatState.active&&move==='weave'&&elapsedSec<silkReadyAt)gate=`蛛网冷却 ${Math.ceil(silkReadyAt-elapsedSec)} 秒`;
      if(gate||c||(!demo&&silkDemo.length)){
        showPilotHint(gate??'先让已抬起的足或钩爪收住','#deb4ff');return true;
      }
      if(move==='nip'&&combatState.active)spendDuoFinisher(combatState);
      if(move==='weave'&&combatState.active)silkReadyAt=elapsedSec+5;
      audio.unlock();abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=charSkillTimer=-1;
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,a.yaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,a.yaw);
      silkHit=undefined;silkCast={move,form,time:0,i:0,side:silkSide,combat:combatState.active,level:silkLevel,speed:silkDrive.speed,
        from:{x:a.x,z:silkZ,yaw:a.yaw},aim:THREE.MathUtils.clamp(THREE.MathUtils.degToRad(cannonYawRef.current),-.40,.40),
        pitch:THREE.MathUtils.clamp(-THREE.MathUtils.degToRad(cannonPitchRef.current),-.35,.35)};
      if(move==='nest'&&combatState.active)triggerCombatGuard(combatState);
      showPilotHint(`${combatState.active?'':'演出预览 · '}${SILK_MOVES[move].label}`,'#deb4ff');emitCombatHudIfChanged(true);return true;
    };
    let grimDrive=newGrimDrive(),grimY=0,grimZ=0,grimPlants:GrimPlant|null=null,grimBias:[number,number]=[0,0],grimDemo:GrimMove[]=[];
    let grimCast:{move:GrimMove;form:GrimForm;time:number;fired:boolean;side:GrimSide;combat:boolean;cue?:number;contact?:boolean;
      from:{x:number;z:number;yaw:number};aim:number;pitch:number;pose?:GrimPose;inherit?:GrimPose}|null=null;
    let grimHit:{id:number;center:GrimPoint;radius:number}|undefined,grimBreath:GrimBreath|null=null;
    const grimPulseGeo=new THREE.SphereGeometry(.095,8,6),grimPulseMat=new THREE.MeshBasicMaterial({color:'#ffac56'});
    const grimPulseMesh=new THREE.Mesh(grimPulseGeo,grimPulseMat);scene.add(grimPulseMesh);grimPulseMesh.visible=false;
    const setGrimMarch=(enabled:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=enabled;flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
      if(!enabled)grimTouch={};
      syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(enabled);
    };
    const clearGrim=(reset=false,keepLane=false)=>{
      grimCast=null;grimHit=undefined;
      if(!reset)return;
      grimBreath=null;grimPulseMesh.visible=false;grimStatus=undefined;grimDrive=newGrimDrive();
      grimPlants=null;grimBias=[0,0];grimDemo=[];grimTouch={};grimSide=-1;
      if(!keepLane){grimY=grimZ=0;if(characterIdRef.current==='grimlock'){
        actorYaw=0;if(flightModeRef.current)setGrimMarch(false);
      }}
    };
    const startGrim=(move:GrimMove,demo=false)=>{
      if(characterIdRef.current!=='grimlock')return false;
      const a=pilotActor(),form:GrimForm=a.form==='robot'?'robot':'beast',
        prior=grimCast,u=prior?prior.time/GRIM_ACTIONS[prior.move].duration:0,
        branch=move==='withdraw'&&prior&&canGrimWithdraw(prior.move,u,prior.cue!==undefined);
      const gate=grimGate(move,form,targetProgress===null&&!(progress>=.25&&progress<.88)&&
        !stratosphereBiome.isActive()&&!abyssalBiome.isActive(),combatState.active,combatState.overdrive01,grimDrive.v);
      if((gate&&!demo)||(prior&&!branch)||(!demo&&grimDemo.length)){
        showPilotHint(gate??'钢锁正在把重心交还双足','#ffae62');return true;
      }
      if(move==='pincer')combatState.overdrive01=0;
      audio.unlock();abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=charSkillTimer=-1;
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,a.yaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,a.yaw);
      grimHit=undefined;grimCast={move,form,time:0,fired:false,side:grimSide,combat:combatState.active,inherit:branch?prior.pose:undefined,
        from:{x:a.x,z:grimZ,yaw:a.yaw},aim:THREE.MathUtils.clamp(THREE.MathUtils.degToRad(cannonYawRef.current),-.54,.54),
        pitch:THREE.MathUtils.clamp(-THREE.MathUtils.degToRad(cannonPitchRef.current),-.47,.47)};
      showPilotHint(GRIM_ACTIONS[move].label,'#ffae62');return true;
    };
    let devDrive=newDevDrive(),devPressure=0,devLink=0,devY=0,devZ=0,devPlants:DevPlant|null=null,devBias:[number,number]=[0,0],devDemo:DevMove[]=[];
    let devCast:{move:DevMove;form:DevForm;time:number;i:number;side:DevSide;link:number;base:{x:number;z:number;yaw:number};
      pressure:number;combat:boolean;aim:number;pitch:number;left:number;right:number}|null=null;
    let devHit:{id:number;center:DevPoint;radius:number}|undefined;
    const setDevTransmission=(enable:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=enable;flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
      if(!enable)devTouch={};
      syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(enable);
    };
    const clearDevastator=(reset=false,keepLane=false)=>{
      devCast=null;devHit=undefined;
      if(!reset)return;
      devStatus=undefined;devPlants=null;devBias=[0,0];devDemo=[];devTouch={};devSide=-1;devLink=0;devPressure=0;devDrive=newDevDrive();
      if(!keepLane){devZ=devY=0;if(characterIdRef.current==='devastator'){actorYaw=0;if(flightModeRef.current)setDevTransmission(false);}}
    };
    const startDevastator=(move:DevMove,demo=false)=>{
      if(characterIdRef.current!=='devastator')return false;
      const a=pilotActor(),axis=readFalconAxes(heldKeys,readRhinoPointers(devTouch),true);
      const side=axis.turn===0?devSide:axis.turn>0?-1:1;
      const speed=Math.max(Math.abs(devDrive.speed),Math.abs(devDrive.turnSpeed)*1.28);
      const gate=devGate(move,a.form,!abyssalBiome.isActive()&&!stratosphereBiome.isActive(),targetProgress===null&&!(progress>=.25&&progress<.88),
        combatState.active,flightModeRef.current,speed,combatState.overdrive01);
      if((gate&&!demo)||devCast||(!demo&&devDemo.length)){showPilotHint(gate??'先让当前实斗/底座收势','#adf974');return true;}
      if(move==='roller'&&!spendDevastatorRoller(combatState)){showPilotHint('满蓄能后才能压滚筒');return true;}
      audio.unlock();abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=charSkillTimer=-1;
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,a.yaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,a.yaw);
      devHit=undefined;devCast={move,form:a.form,time:0,i:0,side,link:devLink,pressure:devPressure,combat:combatState.active,
        base:{x:a.x,z:devZ,yaw:a.yaw},left:devDrive.left,right:devDrive.right,
        aim:THREE.MathUtils.clamp(THREE.MathUtils.degToRad(cannonYawRef.current),-.58,.58),
        pitch:THREE.MathUtils.clamp(-THREE.MathUtils.degToRad(cannonPitchRef.current),-.43,.43)};
      devPressure=spendDevPressure(move,devPressure);
      showPilotHint(DEV_LABEL[move],'#adf974');return true;
    };
    let suDrive=newSuperionDrive(),suZ=0,suY=0,suTrim=0,suCurrentV=0,suDemo:SuperionMove[]=[];
    let suCast:{move:SuperionMove;form:SuperionForm;time:number;i:number;side:SuperionSide;trim:number;base:{x:number;y:number;z:number;yaw:number};speed:number;combat:boolean;aim:number;aimPitch:number;pose?:SuperionFrame;inherit?:SuperionFrame;tapped?:boolean}|null=null;
    let suPacket:SuperionPulse|null=null,suHit:{id:number;point:SuperionPoint;radius:number}|undefined;
    const suPacketGeometry=new THREE.SphereGeometry(.060,8,6),suPacketMaterial=new THREE.MeshBasicMaterial({color:0xbef2ff});
    const suBullet=new THREE.Mesh(suPacketGeometry,suPacketMaterial);scene.add(suBullet);suBullet.visible=false;
    const setSuperionCruise=(enable:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=enable;flightModeSurge01=0;if(!enable)suTouch={};
      stratosphereBiome.setFlightBoostIntensity(0);
      syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(enable);
    };
    const clearSuperion=(reset=false,keepLane=false)=>{
      suCast=null;suHit=undefined;
      if(!reset)return;
      superionStatus=undefined;clearSuperionEffects(combatState);suPacket=null;suBullet.visible=false;suDemo=[];suTouch={};suSide=-1;suTrim=0;suCurrentV=0;suDrive=newSuperionDrive(keepLane?suY:0);
      if(!keepLane){suZ=suY=0;if(characterIdRef.current==='superion'){actorYaw=0;if(flightModeRef.current)setSuperionCruise(false);}}
    };
    const startSuperion=(move:SuperionMove,demo=false)=>{
      if(characterIdRef.current!=='superion')return false;
      const a=pilotActor(),prior=suCast;
      const branch=prior?superionBranch(prior.move,prior.time/SUPERION_TIMES[prior.move].duration,move):false;
      const axes=readFalconAxes(heldKeys,readRhinoPointers(suTouch),true);
      const side=axes.turn===0?suSide:axes.turn>0?-1:1;
      const speed=branch?Math.min(Math.max(0,suCurrentV),superionLeadSpeed(prior!.speed,prior!.time/SUPERION_TIMES.lead.duration)):
        Math.min(suDrive.v,Math.max(0,suCurrentV));
      const gate=superionGate(move,a.form,stratosphereBiome.isActive()&&!abyssalBiome.isActive(),targetProgress===null&&!(progress>=.25&&progress<.88),
        flightModeRef.current||demo,combatState.active,speed,suY,combatState.overdrive01,axes.forward);
      if((gate&&!demo)||(prior&&!branch)||(!demo&&suDemo.length)){showPilotHint(gate??'等机翼收势或并机取舍亮起','#86e9ff');return true;}
      if(move==='pincer'&&!spendSuperionVector(combatState)){showPilotHint('充满交会能量后再投进实翼控空');return true;}
      audio.unlock();abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=charSkillTimer=-1;
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,a.yaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,a.yaw);
      suHit=undefined;suCast={move,form:a.form,time:0,i:0,side,trim:suTrim,speed,combat:combatState.active,
        base:{x:a.x,y:suY,z:suZ,yaw:a.yaw},aim:THREE.MathUtils.clamp(THREE.MathUtils.degToRad(cannonYawRef.current),-.44,.44),aimPitch:THREE.MathUtils.clamp(-THREE.MathUtils.degToRad(cannonPitchRef.current),-.40,.40),inherit:prior?.pose};
      showPilotHint(SUPERION_LABEL[move],'#86e9ff');return true;
    };
    let beeDriver=newBeeDrive(),beeFeet:BeePlant|null=null,beeLaneZ=0,beeY=0,beeRoll=0,beeBias=[0,0],beeDemo:BeeMove[]=[];
    let beeLead:BeeSide=-1,beeTrim=0,beeAttack:{move:BeeMove;form:BeeForm;time:number;i:number;side:BeeSide;lead:BeeSide;combat:boolean;
      entry:number;grip:number;aim:{pitch:number;yaw:number};x:number;z:number;yaw:number;rebound?:boolean}|null=null;
    let beeShot:BeeShot|null=null,beeImpact:{id:number;point:BeePoint;radius:number}|undefined;
    let beeCamMemo:{key:string;at:number;points:BeePoint[]}|undefined;
    const beeGunGeometry=new THREE.SphereGeometry(.054,8,6),beeGunMaterial=new THREE.MeshBasicMaterial({color:'#f9ff9c'});
    const beeGun=new THREE.Mesh(beeGunGeometry,beeGunMaterial);scene.add(beeGun);beeGun.visible=false;
    const setBeeGroundRoute=(enabled:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=enabled;flightModeSurge01=0;
      if(!enabled)beeTouch={};
      syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(enabled);
    };
    const clearBee=(reset=false,keepLane=false)=>{
      beeAttack=null;beeImpact=undefined;beeCamMemo=undefined;
      if(!reset)return;
      clearBeeLift(combatState);beeShot=null;beeGun.visible=false;beeDemo=[];beeFeet=null;beeDriver=newBeeDrive();
      beeBias=[0,0];beeTouch={};beeSelected=beeLead=-1;beeTrim=0;
      if(!keepLane){beeLaneZ=beeY=beeRoll=0;if(characterIdRef.current==='bumblebee'){actorYaw=0;if(flightModeRef.current)setBeeGroundRoute(false);}}
    };
    const startBee=(move:BeeMove,demo=false)=>{
      if(characterIdRef.current!=='bumblebee')return false;
      const a=pilotActor(),gate=beeGate(move,a.form,!stratosphereBiome.isActive()&&!abyssalBiome.isActive(),
        !!a.transforming||targetProgress!==null,combatState.active,beeDriver.speed);
      if(gate||beeAttack||!demo&&beeDemo.length){showPilotHint(gate??'完成当前换脚或收拳后再出手','#ffe27a');return true;}
      if(move==='rise'&&!spendBeeRise(combatState)){showPilotHint('起身上勾需要满格：近身接触或短针实耗盾才能蓄能');return true;}
      const axes=readFalconAxes(heldKeys,readRhinoPointers(beeTouch),true),side=axes.turn===0?beeSelected:axes.turn>0?-1:1;
      audio.unlock();abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=charSkillTimer=-1;
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,a.yaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,a.yaw);
      beeAttack={move,form:a.form,time:0,i:0,side,lead:beeLead,combat:combatState.active,entry:beeDriver.speed,aim:beeAim(cannonPitchRef.current,cannonYawRef.current),
        grip:beeTrim,x:a.x,z:beeLaneZ,yaw:a.yaw};
      if(move!=='spoiler')beeDriver={...newBeeDrive(),phase:beeDriver.phase};
      beeImpact=undefined;showPilotHint(BEE_LABEL[move],'#ffe27a');return true;
    };
    let opDrive=newOpDrive(),opFeet:OpFeet|null=null,opZ=0,opY=0,opWheel=0,opBias=[0,0],opDemo:OpMove[]=[];
    let opAction:{move:OpMove;form:OpForm;elapsed:number;beatIndex:number;entry:number;side:-1|1;combat:boolean;
      x:number;z:number;yaw:number;covered?:number;coveredAgain?:number;windowAnnounced?:boolean;inherit?:OpPose;pose?:OpPose;track:number;pitch:number}|null=null;
    let opPacket:OptimusPacket|null=null,opReadyAt=0,opHit:{id:number;point:OpPoint;radius:number}|undefined;
    // The matrix finisher's terminal scorch dome only blooms when the strike connected.
    let opFinisherConnected=false;
    let opFrameCache:{key:string;until:number;points:OpPoint[]}|null=null;
    // Ion packet lance. The bolt is a directed streak, not a white sphere:
    // tell (muzzle) -> travel (this) -> contact (engine verdict).
    const opPulseGeometry=new THREE.CylinderGeometry(.052,.086,1.55,8,1,true);
    opPulseGeometry.rotateX(Math.PI*.5);
    const opPulseMat=new THREE.MeshBasicMaterial({color:'#7fe9ff',transparent:true,opacity:.94,
      blending:THREE.AdditiveBlending,depthWrite:false});
    const opPulse=new THREE.Mesh(opPulseGeometry,opPulseMat);opPulse.visible=false;scene.add(opPulse);
    const setOpRoute=(enabled:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=enabled;flightModeSurge01=0;
      if(!enabled)opTouch={};
      syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(enabled);
    };
    const clearOp=(reset=false,keepLane=false,preserveCooldown=false)=>{
      opAction=null;opHit=undefined;opFinisherConnected=false;opGuardVisible=false;
      if(!reset)return;
      if(characterIdRef.current==='optimus')pendingActionAfterTransform=null;
      opPacket=null;if(!preserveCooldown)opReadyAt=0;opPulse.visible=false;opDemo=[];opFrameCache=null;opFeet=null;opDrive=newOpDrive();opBias=[0,0];opTouch={};opSide=-1;
      if(!keepLane){opZ=opY=opWheel=0;if(characterIdRef.current==='optimus'){actorYaw=0;if(flightModeRef.current)setOpRoute(false);}}
    };
    const duoShotAxis=(origin:OpPoint,yaw:number,pitch:number,mountedAxis?:OpPoint):OpPoint=>{
      const locked=combatState.active?getLockedDrone(combatState):null;
      const manual=Math.abs(cannonYawRef.current-CANNON_DEFAULT_YAW_DEG)>.5||Math.abs(cannonPitchRef.current-CANNON_DEFAULT_PITCH_DEG)>.5;
      if(locked&&!manual){
        const dx=locked.x-origin[0],dy=locked.y-origin[1],dz=locked.z-origin[2],distance=Math.hypot(dx,dy,dz);
        const forward=dx*Math.sin(yaw)+dz*Math.cos(yaw),lateral=dx*Math.cos(yaw)-dz*Math.sin(yaw);
        if(distance>0&&distance<24&&forward>0&&Math.abs(lateral)<forward*1.4)return [dx/distance,dy/distance,dz/distance];
      }
      if(mountedAxis)return mountedAxis;
      return [Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
    };
    /**
     * One authored Optimus combat beat.
     * Tell (charge) -> travel (packet lance / sword wave) -> contact (engine
     * verdict). A whiffed beat never reaches the contact gate, so the hit
     * climax, the hitstop and the anime focus lines stay off.
     */
    const resolveOptimusDuoBeat=(
      c:NonNullable<typeof opAction>,
      form:OpForm,
      body:DuoCombatActor,
      beatIndex:number
    )=>{
      if(c.move==='packet'){
        const g=forgeRig.getOptimusRoadGeometry();
        if(!g.emitter)return;
        const origin=g.emitter.origin;
        const axis=duoShotAxis(origin,body.yaw+c.track,c.pitch,g.emitter.axis);
        opPacket=makeOptimusPacket(origin,axis);
        if(!opPacket)return;
        audio.triggerPlasmaCannonBlast();
        aaaVfx.flashIonMuzzle(muzzleWorldScratch.fromArray(origin),skillBeamOriginScratch.fromArray(axis),'focused');
        opPulse.position.fromArray(origin);
        opPulse.lookAt(skillBeamOriginScratch.add(muzzleWorldScratch));
        opPulse.scale.set(1,1,1);
        return;
      }
      if(c.move!=='backhand'&&c.move!=='screen'&&c.move!=='clearance'&&c.move!=='settle'&&c.move!=='carry')return;
      const ids=c.combat?resolveOptimusStrike(combatState,c.move,body,beatIndex-1):[];
      const hit=combatState.drones.find(d=>ids.includes(d.id));
      if(hit){
        opHit={id:hit.id,point:[hit.x,hit.y,hit.z],radius:hit.radius};
        if(c.move==='clearance')opFinisherConnected=true;
        audio.triggerHeavyImpact(c.move==='clearance'?1.15:.5);
        confirmDuoContact(hit.x,hit.y,hit.z,
          c.move==='clearance'?'optimus_finisher':c.move==='screen'?'optimus_tactic':'optimus_attack');
      }
      if(form==='robot'&&(c.move==='backhand'||c.move==='screen'||c.move==='clearance')){
        forgeRig.getSwordBladeEndpoints(curBladeRoot,curBladeTip);
        cleaveOriginScratch.copy(curBladeRoot).lerp(curBladeTip,.52);
        aaaVfx.spawnMeleeCleaveWave(((beatIndex-1)%3+1) as 1|2|3,cleaveOriginScratch,actorYaw,'#00e5ff','#ff9911');
      }
    };
    const startOp=(move:OpMove,demo=false)=>{
      if(characterIdRef.current!=='optimus')return false;
      if(move==='relay')move='clearance';
      if(combatState.active&&combatState.duoTrial?.result){showPilotHint('试炼已结束；点击重置，或 K 退出战斗预览');return true;}
      const a=pilotActor(),prior=opAction;
      const gate=opGate(move,a.form,!stratosphereBiome.isActive()&&!abyssalBiome.isActive(),
        !!a.transforming||targetProgress!==null||progress>.000001&&progress<.999999,combatState.active,opDrive.speed);
      const branch=!!prior&&prior.combat===combatState.active&&opCanBranch(prior.move,prior.elapsed/OP_TIME[prior.move],move,a.form);
      if(gate||prior&&!branch||!demo&&opDemo.length){
        showPilotHint(gate??'等待本次攻击收势');return true;
      }
      if(move==='clearance'&&combatState.active&&combatState.overdrive01<100){showPilotHint('矩阵终结需要 100 能量；用剑、炮和 R 命中蓄能');return true;}
      if(move==='screen'&&combatState.active&&elapsedSec<opReadyAt){showPilotHint(`破甲横扫冷却 ${Math.ceil(opReadyAt-elapsedSec)} 秒`);return true;}
      if(move==='clearance'&&a.form==='vehicle'){
        audio.unlock();abortScriptedModesIfNeeded();setIntroActive(false);clearOp(false);opDrive=newOpDrive();
        targetProgress=1;pendingActionAfterTransform='ultimate_skill';return true;
      }
      if(move==='clearance'&&combatState.active)spendDuoFinisher(combatState);
      if(move==='screen'&&combatState.active)opReadyAt=elapsedSec+5;
      const axes=readFalconAxes(heldKeys,readRhinoPointers(opTouch),true),side=axes.turn!==0?(axes.turn>0?-1:1):opSide;
      const trim=opPacketTrim(cannonPitchRef.current,cannonYawRef.current);
      const track=move==='packet'?trim.yaw:0,pitch=move==='packet'?trim.pitch:0;
      audio.unlock();abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=charSkillTimer=-1;
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      opAction={move,form:a.form,elapsed:0,beatIndex:0,side,entry:opDrive.speed,combat:combatState.active,
        x:a.x,z:opZ,yaw:a.yaw,track,pitch,inherit:branch?prior.pose:undefined};
      opDrive=newOpDrive();opHit=undefined;opFinisherConnected=false;
      if(move==='shelter'&&combatState.active)triggerCombatGuard(combatState);
      showPilotHint(`${combatState.active?'':'演出预览 · '}${OP_LABEL[move]}`,'#ffd19a');emitCombatHudIfChanged(true);return true;
    };
    let rooDrive=newRooDrive('vehicle'),rooZ=0,rooY=0,rooBias=[0,0,0,0,0],rooWasFold=false;
    let rooSupport=[true,true,false,false,false];
    let rooLast:RooPose|undefined,rooFoldPose:RooPose|undefined,rooSeat:RooSeat|undefined;
    let rooCarryTilt=[0,0],rooDemo:RooMove[]=[];
    let rooHit:{id:number;point:RooV;witness?:RooV;radius:number;phase:number}|undefined;
    let rooRecoverAt=-1,rooRecoveredHit=false;
    let rooCast:{move:RooMove;form:RooForm;side:RooSide;clock:number;i:number;x:number;z:number;yaw:number;v:number;from?:RooPose;live:boolean;seen:Set<number>}|null=null;
    const clearRoo=(reset=false)=>{
      rooCast=null;rooHit=undefined;rooContactArc.visible=false;
      if(reset){
        rooRecoverAt=-1;rooRecoveredHit=false;
        rooZ=rooY=0;rooBias=[0,0,0,0,0];rooWasFold=false;rooSupport=[true,true,false,false,false];rooLast=rooFoldPose=undefined;
        rooSeat=undefined;rooDemo=[];rooSide=-1;rooDrive=newRooDrive('vehicle');rooTouch={};
      }
    };
    const chooseRooSide=(side:RooSide)=>{
      if(!rooCast&&side!==rooSide){rooSide=side;rooSeat=undefined;}
    };
    const swapRoo=()=>{
      if(characterIdRef.current!=='b_kangaroo')return false;
      if(!rooCast&&targetProgress===null){chooseRooSide(-rooSide as RooSide);showPilotHint(rooSide<0?'左跟领位':'右跟领位','#ee6958');}
      else showPilotHint('先回收实足，再换领位','#ee6958');
      return true;
    };
    const setRooDrive=(on:boolean)=>{
      if(rooCast||targetProgress!==null||rooDemo.length){
        flightModeRef.current=prevFlightModeFlag;onChangeFlightModeRef.current?.(prevFlightModeFlag);return;
      }
      flightModeRef.current=prevFlightModeFlag=on;rooSeat=undefined;flightModeSurge01=0;
      if(!on)rooTouch={};
      container.dataset.flightMode=String(on);
      stratosphereBiome.setFlightBoostIntensity(0);syncBiomeForCharacter(characterIdRef.current);
      onChangeFlightModeRef.current?.(on);
      showPilotHint(on?'贴地换步：慢时前掌／尾架，快时双足齐跳':'收余势并归地','#ee6958');
    };
    const startRoo=(requested:RooMove,demo=false)=>{
      if(characterIdRef.current!=='b_kangaroo')return false;
      const a=pilotActor(),ready=rooReady(rooSeat,a.form,rooSide,elapsedSec,a.x,rooZ,a.yaw);
      const move=requested==='compress'?rooRMove(combatState.active,ready):requested;
      const stable=(rooLast?.rootLift??0)<.075&&(move!=='compress'&&move!=='release'||rooSupport[0]&&rooSupport[1]);
      const why=rooGate(move,stable&&!stratosphereBiome.isActive()&&!abyssalBiome.isActive(),a.transforming||targetProgress!==null,
        combatState.active,ready,rooDrive.net,combatState.overdrive01);
      if(why||rooCast||!demo&&(introActive||rooDemo.length)||showcaseActive){
        showPilotHint(why??'等待真实落地回收','#ee6958');return true;
      }
      if(move==='tandem'&&!rooSpend(combatState))return true;
      audio.unlock();abortScriptedModesIfNeeded();cancelXRayOnAction('transform');
      pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=charSkillTimer=-1;
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      rooCast={move,form:a.form,side:rooSide,clock:0,i:0,x:a.x,z:rooZ,yaw:a.yaw,v:rooDrive.net,from:rooLast,live:combatState.active,seen:new Set()};
      rooDrive=newRooDrive(a.form);rooSeat=undefined;rooHit=undefined;rooRecoverAt=-1;rooRecoveredHit=false;
      showPilotHint(ROO_TEXT[move],'#ee6958');return true;
    };
    const showRoo=()=>{
      if(characterIdRef.current!=='b_kangaroo')return false;
      if(rooCast||Math.abs(rooDrive.net)>.16||targetProgress!==null||combatState.active||flightModeRef.current){
        showPilotHint('关闭地行与演练，落稳再重播当下三态','#ee6958');return true;
      }
      setIntroActive(false);rooDemo=['gather','sidestep'];startRoo('lift',true);return true;
    };

    let tigerDrive=tigerNewDrive(),tigerBias=[0,0,0,0],tigerZ=0,tigerY=0,tigerHigh=false;
    let tigerLoad:TigerImpulse|undefined,tigerLast:TigerPose|undefined,tigerCarry:TigerPose|undefined,tigerWasFold=false;
    let tigerCarryAngle=[0,0],tigerDemo:TigerMove[]=[],tigerHit:{id:number;point:TigerPoint;radius:number;phase:number}|undefined;
    let tigerCast:{move:TigerMove;form:TigerForm;x:number;z:number;yaw:number;clock:number;i:number;entry:number;side:TigerSide;
      from?:TigerPose;combat:boolean;seen:Set<number>}|null=null;
    const clearTiger=(reset=false)=>{
      tigerCast=null;tigerHit=undefined;
      if(reset){tigerDrive=tigerNewDrive();tigerZ=tigerY=0;tigerHigh=false;tigerSide=-1;tigerBias=[0,0,0,0];
        tigerLoad=tigerLast=tigerCarry=undefined;tigerWasFold=false;tigerDemo=[];tigerTouch={};}
    };
    const chooseTigerLead=(s:TigerSide)=>{
      if(tigerCast||tigerDemo.length||s===tigerSide)return;
      tigerSide=s;tigerLoad=undefined;
    };
    const switchTigerLead=()=>{
      if(characterIdRef.current!=='b_tiger')return false;
      if(tigerCast||targetProgress!==null||tigerDemo.length)showPilotHint('爪位未收，等落足再换领侧','#f4a45e');
      else{chooseTigerLead(-tigerSide as TigerSide);showPilotHint(tigerSide<0?'下次左肩领爪':'下次右肩领爪','#f4a45e');}
      return true;
    };
    const setTigerRoute=(on:boolean)=>{
      if(tigerCast||targetProgress!==null||tigerDemo.length){
        flightModeRef.current=prevFlightModeFlag;container.dataset.flightMode=String(prevFlightModeFlag);
        onChangeFlightModeRef.current?.(prevFlightModeFlag);showPilotHint('等前掌与肩座复位','#f4a45e');return;
      }
      tigerLoad=undefined;flightModeRef.current=prevFlightModeFlag=on;flightModeSurge01=0;
      if(!on)tigerTouch={};
      stratosphereBiome.setFlightBoostIntensity(0);container.dataset.flightMode=String(on);
      syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(on);
      showPilotHint(on?'贴地潜步 · 用 W 建立前步':'收步，不离地','#f4a45e');
    };
    const startTiger=(move:TigerMove,demo=false)=>{
      if(characterIdRef.current!=='b_tiger')return false;
      const a=pilotActor(),prep=tigerWindow(tigerLoad,a.form,tigerSide,elapsedSec,a.x,tigerZ,a.yaw);
      const why=tigerGroundGate(move,!stratosphereBiome.isActive()&&!abyssalBiome.isActive(),a.transforming||targetProgress!==null,combatState.active,
        prep,tigerDrive.net,combatState.overdrive01);
      if(why||tigerCast||!demo&&(tigerDemo.length||introActive)||showcaseActive){
        showPilotHint(why??'虎爪上一式尚未落足','#f4a45e');return true;
      }
      if(move==='cross'&&!spendTigerCross(combatState))return true;
      audio.unlock();abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=charSkillTimer=-1;
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      if(move==='rise')tigerHigh=true;else if(move==='lower')tigerHigh=false;
      const entry=move==='pounce'&&tigerLoad?tigerLoad.entry:tigerDrive.net;
      tigerCast={move,form:a.form,x:a.x,z:tigerZ,yaw:a.yaw,clock:0,i:0,entry,side:tigerSide,
        from:tigerLast?.form===a.form?tigerLast:undefined,combat:combatState.active,seen:new Set()};
      tigerLoad=undefined;tigerDrive=tigerNewDrive();tigerHit=undefined;
      showPilotHint(TIGER_ACTION[move],'#f4a45e');return true;
    };
    const showTiger=()=>{
      if(characterIdRef.current!=='b_tiger')return false;
      if(combatState.active||flightModeRef.current||targetProgress!==null||tigerCast||Math.abs(tigerDrive.net)>.20){
        showPilotHint('先退出演练、关闭潜步并停稳','#f4a45e');return true;
      }
      setIntroActive(false);tigerDemo=TIGER_DEMO.slice(1);startTiger(TIGER_DEMO[0],true);return true;
    };
    let pandaStride=pandaNewStride(),pandaGrip:PandaGrip|undefined,pandaZ=0,pandaY=0,pandaHold=0,pandaHeldSide:PandaSide=-1;
    let pandaBias=[0,0,0,0],pandaLast:PandaPose|undefined,pandaCarry:PandaPose|undefined,pandaWasFold=false,pandaCarryAngles=[0,0];
    let pandaDemo:PandaMove[]=[],pandaHigh=false,pandaConfirm:{id:number;point:PandaPoint;radius:number;phase:number}|undefined;
    let pandaAction:{form:PandaForm;move:PandaMove;clock:number;beat:number;side:PandaSide;x:number;z:number;yaw:number;entry:number;combat:boolean;grasp:number;seen:Set<number>}|null=null;
    const clearPanda=(reset=false)=>{
      pandaAction=null;pandaConfirm=undefined;
      if(reset){pandaGrip=undefined;pandaHold=pandaY=pandaZ=0;pandaStride=pandaNewStride();pandaBias=[0,0,0,0];
        pandaLast=pandaCarry=undefined;pandaWasFold=false;pandaDemo=[];pandaHigh=false;pandaSide=pandaHeldSide=-1;pandaTouch={};}
    };
    const pandaSelectSide=(next:PandaSide)=>{
      if(pandaAction||pandaDemo.length||pandaSide===next)return;
      pandaSide=next;pandaGrip=undefined;
    };
    const pandaChangeHand=()=>{
      if(characterIdRef.current!=='b_panda')return false;
      if(pandaAction||targetProgress!==null||pandaDemo.length)showPilotHint('等当前竹杆落座，再换另一手','#58cfac');
      else{pandaSelectSide(pandaSide<0?1:-1);showPilotHint(pandaSide<0?'下一式由左掌领竹':'下一式由右掌领竹','#58cfac');}
      return true;
    };
    const pandaMarchToggle=(enabled:boolean)=>{
      if(pandaAction||targetProgress!==null||pandaDemo.length){
        flightModeRef.current=prevFlightModeFlag;container.dataset.flightMode=String(prevFlightModeFlag);
        onChangeFlightModeRef.current?.(prevFlightModeFlag);showPilotHint('当前竹杆未收稳','#58cfac');return;
      }
      pandaGrip=undefined;
      flightModeRef.current=prevFlightModeFlag=enabled;flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
      if(!enabled)pandaTouch={};
      container.dataset.flightMode=String(enabled);syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(enabled);
      showPilotHint(enabled?'贴地熊步 · W/S 进退、A/D 转向':'收稳熊步 · 不升空','#58cfac');
    };
    const startPanda=(move:PandaMove,demo=false)=>{
      if(characterIdRef.current!=='b_panda')return false;
      const a=pilotActor(),ready=pandaLoadedSeat(pandaGrip,a.form,pandaSide,elapsedSec,a.x,pandaZ,a.yaw);
      const gate=pandaBlock(move,!stratosphereBiome.isActive()&&!abyssalBiome.isActive(),a.transforming||targetProgress!==null,
        combatState.active,ready,pandaStride.speed,combatState.overdrive01);
      if(gate||pandaAction||!demo&&(pandaDemo.length||introActive)||showcaseActive){
        showPilotHint(gate??'上一式未落稳','#58cfac');return true;
      }
      if(pandaHold>.07&&pandaHeldSide!==pandaSide){
        showPilotHint('先放稳旧掌，下一式才由新侧领竹','#58cfac');return true;
      }
      if(move==='exchange'&&!pandaSpend(combatState)){showPilotHint('蓄能未满','#58cfac');return true;}
      audio.unlock();abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=charSkillTimer=-1;
      activeSkillSpec=null;activeSkillKind=null;signatureCast=null;swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      if(move==='curl')pandaHigh=true;else if(move==='release')pandaHigh=false;
      pandaAction={move,form:a.form,clock:0,beat:0,side:pandaSide,x:a.x,z:pandaZ,yaw:a.yaw,
        entry:pandaStride.speed,combat:combatState.active,grasp:pandaHold,seen:new Set()};
      pandaHold=0;pandaGrip=undefined;pandaStride=pandaNewStride();pandaConfirm=undefined;
      showPilotHint(PANDA_NAMES[move],'#58cfac');return true;
    };
    const pandaShow=()=>{
      if(characterIdRef.current!=='b_panda')return false;
      if(combatState.active||targetProgress!==null||pandaAction||flightModeRef.current||Math.abs(pandaStride.speed)>.22){
        showPilotHint('退出演练并停稳，再看同形三式','#58cfac');return true;
      }
      setIntroActive(false);pandaDemo=PANDA_DEMO.slice(1);startPanda(PANDA_DEMO[0],true);return true;
    };
    let chimpMarch=newChimpStride(),chimpLoad:ChimpLoad|undefined,chimpZ=0,chimpY=0,chimpBias=[0,0,0,0],chimpDemo:ChimpMove[]=[];
    let chimpLast:ChimpPose|undefined,chimpCarry:ChimpPose|undefined,chimpWasFolding=false,chimpCarryAngle:[number,number]=[0,0];
    let chimpHit:{id:number;point:ChimpPoint;radius:number;phase:number}|undefined;
    let chimpAction:{form:ChimpForm;move:ChimpMove;clock:number;i:number;side:-1|1;x:number;z:number;yaw:number;entry:number;
      combat:boolean;seen:Set<number>}|null=null;
    const setChimpMarch=(on:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=on;flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
      chimpLoad=undefined;
      if(!on)chimpTouch={};
      container.dataset.flightMode=String(on);syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(on);
    };
    const clearChimp=(reset=false)=>{
      chimpAction=null;chimpHit=undefined;
      if(reset){
        chimpLoad=undefined;chimpTouch={};chimpDemo=[];chimpMarch=newChimpStride();chimpBias=[0,0,0,0];
        chimpY=chimpZ=0;chimpSide=-1;chimpLast=chimpCarry=undefined;chimpWasFolding=false;
      }
    };
    const startChimp=(move:ChimpMove,demo=false)=>{
      if(characterIdRef.current!=='b_chimp')return false;
      const a=pilotActor(),now=elapsedSec,axes=readFalconAxes(heldKeys,readRhinoPointers(chimpTouch),true);
      const side=axes.turn<0?-1:axes.turn>0?1:chimpSide;
      const ready=chimpCanReturn(chimpLoad,a.form,side,now,a.x,chimpZ,a.yaw);
      const gate=chimpGate(move,!stratosphereBiome.isActive()&&!abyssalBiome.isActive(),
        a.transforming||targetProgress!==null,combatState.active,ready,chimpMarch.v);
      if(gate||chimpAction||(!demo&&chimpDemo.length)||charSkillTimer>=0){
        showPilotHint(gate??'等银背当前换承结束','#d1c4a8');return true;
      }
      if(move==='double'&&!spendChimpChain(combatState)){showPilotHint('两肩换承需要满额；实体点压或回拳回收蓄能','#d1c4a8');return true;}
      audio.unlock();abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      chimpAction={move,form:a.form,clock:0,i:0,side,x:a.x,z:chimpZ,yaw:a.yaw,entry:chimpMarch.v,combat:combatState.active,seen:new Set()};
      chimpLoad=undefined;chimpMarch=newChimpStride();chimpHit=undefined;showPilotHint(CHIMP_LABEL[move],'#d1c4a8');return true;
    };
    let crocLastPose:CrocPose|undefined,crocCarryPose:CrocPose|undefined,crocCarryPitch=0,crocCarryRoll=0,crocWasFolding=false;
    let crocStride=newCrocStride(),crocZ=0,crocY=0,crocClock=0,crocProbeAt=0,crocBias=[0,0,0,0],crocPlants:CrocPlants|null=null,crocDemo:CrocMove[]=[];
    let crocAction:{form:CrocForm;move:CrocMove;clock:number;i:number;side:-1|1;x:number;z:number;yaw:number;entry:number;combat:boolean;
      track:number;pitchBias:number;first?:number;only?:number;vane?:number;vaneAt?:number;pose?:CrocPose;inherit?:CrocPose}|null=null;
    let crocHit:{id:number;point:CrocPoint;radius:number;phase:number}|undefined;
    const setCrocMarch=(enabled:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=enabled;flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
      if(!enabled)crocTouch={};
      if(enabled)releaseCrocGrip(combatState);
      container.dataset.flightMode=enabled?'true':'false';syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(enabled);
    };
    const clearCroc=(reset=false,keep=false)=>{
      crocAction=null;crocHit=undefined;crocGuardVisible=false;
      if(reset){
        trackCrocTraffic(combatState,0,true);crocPlants=null;crocBias=[0,0,0,0];crocDemo=[];crocStride=newCrocStride();crocTouch={};crocSide=-1;crocLastPose=crocCarryPose=undefined;crocWasFolding=false;crocY=0;crocProbeAt=0;
        if(!keep){crocZ=0;if(characterIdRef.current==='b_crocodile'){actorYaw=0;if(flightModeRef.current)setCrocMarch(false);}}
      }
    };
    const startCroc=(move:CrocMove,locked=false,demo=false)=>{
      if(characterIdRef.current!=='b_crocodile')return false;
      const a=pilotActor(),prior=crocAction,held=!!crocNativeGrip(combatState,crocClock);
      const branch=!!prior&&prior.combat===combatState.active&&crocBranch(prior.move,move,held,prior.vane!==undefined);
      const gate=crocGate(move,a.form,!stratosphereBiome.isActive()&&!abyssalBiome.isActive(),!!a.transforming||targetProgress!==null,combatState.active,held,crocStride.speed);
      if(gate||prior&&!branch||!demo&&crocDemo.length||charSkillTimer>=0){
        showPilotHint(gate??'角度和支撑未复位；真咬到可接 T/V，左肩吃载可接 F');return true;
      }
      const target=locked?combatState.drones.find(d=>d.alive&&d.id===combatState.lockedTargetId):undefined;
      if(locked&&!target){showPilotHint('先锁定靶位或用普通 F 自选落点');return true;}
      if(move==='vise'&&!spendCrocVise(combatState)){showPilotHint('交钳锁巷需满格；可用实际拖摔、右颚楔击充能');return true;}
      const axes=readFalconAxes(heldKeys,readRhinoPointers(crocTouch),true),side=axes.turn>0?1:axes.turn<0?-1:crocSide;
      const diff=target?Math.atan2(target.x-a.x,target.z-a.z)-a.yaw:0;
      const bearing=clamp(target?Math.atan2(Math.sin(diff),Math.cos(diff)):(move==='gauntlet'?cannonYawRef.current*Math.PI/180:0),-.73,.73);
      const aim=target?crocLockedPitch(crocY,target.y,Math.hypot(target.x-a.x,target.z-a.z)):
        move==='gauntlet'?clamp((CANNON_DEFAULT_PITCH_DEG-cannonPitchRef.current)*Math.PI/180,-.43,.28):0;
      if(held&&move!=='press')releaseCrocGrip(combatState,move==='sidle');
      audio.unlock();abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      crocAction={move,form:a.form,clock:0,i:0,side,x:a.x,z:crocZ,yaw:a.yaw,entry:crocStride.speed,combat:combatState.active,
        track:bearing,pitchBias:aim,only:target?.id,inherit:branch?prior.pose:undefined};
      crocStride=newCrocStride();crocHit=undefined;showPilotHint(CROC_LABEL[move],'#88ebc3');return true;
    };
    let dragonDrift=newDragonDrift(),dragonTravel=0,dragonDemo:DragonMove[]=[],dragonBrakeHeld=false;
    let dragonAction:{form:DragonForm;move:DragonMove;clock:number;i:number;side:-1|1;x:number;z:number;y:number;yaw:number;
      entry:number;lateral:number;combat:boolean;mode:boolean;track:number;aimPitch:number;push?:{at:number;dx:number;dz:number};pose?:DragonPose;branch?:DragonPose;sighted?:{side:-1|1;at:number};seen:Set<number>;only?:number;first?:number;touch?:number}|null=null;
    let dragonHit:{id:number;point:DragonPoint;radius:number}|undefined;
    const setDragonCruise=(enabled:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=enabled;flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
      if(!enabled)dragonTouch={};
      container.dataset.flightMode=enabled?'true':'false';syncBiomeForCharacter(characterIdRef.current);
      onChangeFlightModeRef.current?.(enabled);
    };
    const clearDragon=(reset=false,keep=false)=>{
      dragonAction=null;dragonHit=undefined;dragonGuardVisible=false;
      if(reset){
        dragonDemo=[];dragonTouch={};dragonSide=-1;dragonBrakeHeld=false;
        if(keep){dragonDrift={...newDragonDrift(),height:dragonDrift.height};}
        else{dragonDrift=newDragonDrift();dragonTravel=0;}
        trackDragonFlights(combatState,0,true);
      }
    };
    const startDragon=(move:DragonMove,locked=false,demo=false)=>{
      if(characterIdRef.current!=='i_dragonfly')return false;
      const a=pilotActor(),prior=dragonAction;
      const branch=!!prior&&prior.combat===combatState.active&&dragonBranch(prior.move,prior.seen.size,move);
      const ownSpeed=Math.hypot(dragonDrift.v,dragonDrift.side);
      const gate=dragonGate(move,a.form,stratosphereBiome.isActive(),!!a.transforming||targetProgress!==null,combatState.active,ownSpeed);
      if(gate||prior&&!branch||!demo&&dragonDemo.length||charSkillTimer>=0){
        showPilotHint(gate??'待四翼归位；复眼读出过线目标后可立即接 V/T');return true;
      }
      const target=locked?combatState.drones.find(d=>d.alive&&d.id===combatState.lockedTargetId):undefined;
      if(locked&&!target){showPilotHint('锁定针请先标记活目标；普通 F 可自由瞄准');return true;}
      if(ownSpeed>1.05&&!(move==='brake'||move==='arrest'||move==='shift'||move==='read'||move==='basket')){
        showPilotHint('先卸掉来速：松方向，或 G / B 刹停后再瞄准');return true;
      }
      if(move==='lock'&&!spendDragonLock(combatState)){showPilotHint('渐深卡针需要满格；先实际迎截或贴针');return true;}
      const held=readFalconAxes(heldKeys,readRhinoPointers(dragonTouch),true).turn,side=held>0?1:held<0?-1:dragonSide;
      const diff=target?Math.atan2(target.x-a.x,target.z-a.z)-a.yaw:0;
      const track=clamp(target?Math.atan2(Math.sin(diff),Math.cos(diff)):(move==='lance'?cannonYawRef.current*Math.PI/180:0),-.93,.93);
      const aimPitch=target?clamp(Math.atan2((dragonDrift.height+4.0)-target.y,Math.hypot(target.x-a.x,target.z-a.z)),-.29,.37):
        move==='lance'?clamp((CANNON_DEFAULT_PITCH_DEG-cannonPitchRef.current)*Math.PI/180,-.30,.36):0;
      audio.unlock();abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      dragonAction={form:a.form,move,clock:0,i:0,side,x:a.x,z:dragonTravel,y:dragonDrift.height,yaw:a.yaw,
        entry:branch?0:dragonDrift.v,lateral:branch?0:dragonDrift.side,combat:combatState.active,mode:flightModeRef.current,track,aimPitch,
        branch:branch?prior.pose:undefined,seen:new Set(),only:target?.id};
      if(move==='arrest')dragonBrakeHeld=true;
      dragonHit=undefined;showPilotHint(DRAGON_LABEL[move],'#7de8fb');return true;
    };
    let triHit:{id:number;point:TriPoint;radius:number;phase:number}|undefined;
    const setTriMarch=(enabled:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=enabled;flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
      if(!enabled)triTouch={};
      container.dataset.flightMode=enabled?'true':'false';syncBiomeForCharacter(characterIdRef.current);
      onChangeFlightModeRef.current?.(enabled);
    };
    const clearTri=(reset=false,keepPosition=false)=>{
      triAction=null;triHit=undefined;
      if(reset){triDemo=[];triMarch=restTri();triTouch={};triSide=-1;triY=0;triBias=[];triPlants=null;triDeparture=undefined;triLastStance=undefined;
        if(!keepPosition){triZ=0;if(characterIdRef.current==='j_triceratops'){actorYaw=0;if(flightModeRef.current)setTriMarch(false);}}
      }
    };
    const startTri=(move:TriMove,locked=false,demo=false)=>{
      if(characterIdRef.current!=='j_triceratops')return false;
      const a=pilotActor(),hint=triGate(move,a.form,!abyssalBiome.isActive()&&!stratosphereBiome.isActive(),!!a.transforming||targetProgress!==null,combatState.active);
      if(hint||triAction||charSkillTimer>=0||!demo&&triDemo.length){
        showPilotHint(hint??'待角盾与支持足归位');return true;
      }
      if(move!=='sink'&&Math.abs(triMarch.speed)>.53){
        showPilotHint('先松开前后，或用 G/B 收住来速，再占窄门');return true;
      }
      const target=locked?combatState.drones.find(d=>d.alive&&d.id===combatState.lockedTargetId):undefined;
      if(locked&&!target){showPilotHint('先锁定仍在场的靶位，或使用不锁定的 F');return true;}
      if(move==='pass'&&!spendTriPass(combatState)){showPilotHint('承盾交钻需要满格，再用实盾接住一弹');return true;}
      const input=readFalconAxes(heldKeys,readRhinoPointers(triTouch),true).turn,side=input>0?1:input<0?-1:triSide;
      const targetYaw=target?Math.atan2(target.x-a.x,target.z-a.z):actorYaw,track=clamp(Math.atan2(Math.sin(targetYaw-actorYaw),Math.cos(targetYaw-actorYaw)),-.66,.66);
      audio.unlock();abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      triAction={move,form:a.form,combat:combatState.active,clock:0,index:0,side,yaw:actorYaw,x:a.x,z:triZ,entry:triMarch.speed,
        target:target?.id,track};
      triMarch=restTri();triHit=undefined;showPilotHint(TRI_LABEL[move],'#81d9ff');return true;
    };
    let jellyAction:{move:JellyMove;form:JellyForm;combat:boolean;clock:number;beats:number;side:-1|1;
      yaw:number;x:number;z:number;speed:number;lock?:number;track:number;branch?:JellyPose;seen:Set<number>;dwell:JellyDwell|null;linked:boolean}|null=null;
    let jellyDrift=newJellyDrift(),jellyZ=0,jellyOffset=.69,jellyHit:{id:number;point:JellyPoint;radius:number;phase:number}|undefined;
    let jellyDemo:JellyMove[]=[];
    const setJellyCruise=(enabled:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=enabled;flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
      if(!enabled)jellyTouch={};
      container.dataset.flightMode=enabled?'true':'false';syncBiomeForCharacter(characterIdRef.current);
      onChangeFlightModeRef.current?.(enabled);
    };
    const clearJelly=(reset=false,keepPosition=false)=>{
      jellyAction=null;jellyHit=undefined;
      if(reset){jellyDemo=[];jellyDrift=newJellyDrift();jellyOffset=.69;jellyTouch={};jellySide=-1;
        if(!keepPosition){jellyZ=0;if(characterIdRef.current==='m_jellyfish'){actorYaw=0;if(flightModeRef.current)setJellyCruise(false);}}
      }
    };
    const startJelly=(move:JellyMove,lock=false,demo=false)=>{
      if(characterIdRef.current!=='m_jellyfish')return false;
      const a=pilotActor(),prior=jellyAction,readTarget=prior?.form==='robot'&&prior.move==='read'&&prior.combat===combatState.active?jellyReady(prior.dwell):undefined;
      const branch=!!prior&&prior.combat===combatState.active&&(a.form==='robot'
        ?prior.move==='read'&&move==='curtain'&&readTarget!==undefined:jellyCanBranch(prior.move,prior.seen.size,move)),
        hint=jellyGate(move,a.form,abyssalBiome.isActive(),!!a.transforming||targetProgress!==null,combatState.active);
      if(hint||prior&&!branch||charSkillTimer>=0||!demo&&jellyDemo.length||a.form==='robot'&&move==='curtain'&&!branch){
        showPilotHint(hint??(a.form==='robot'&&move==='curtain'?'确认同一来敌连续贴袖 0.65s，再于读流还没结束时按 T':'等伞缘归位；腹环读到来弹可立即接 V 或 T'));return true;
      }
      const target=lock?combatState.drones.find(d=>d.alive&&d.id===combatState.lockedTargetId):undefined;
      if(lock&&!target){showPilotHint('先锁定仍在水中的靶位；也可直接按 F');return true;}
      if(move==='ladder'&&!spendJellyLadder(combatState)){showPilotHint('双阶送返需要满蓄能。真实裁流或双袖压层可积攒');return true;}
      const oldPose=branch&&prior?sampleJelly(prior.move,prior.clock/jellyDuration(prior.move,prior.form),prior.form,prior.side,reducedMotion.matches,prior.speed).articulation:
        sampleJellyDrift(jellyDrift,a.form,jellySide,0,reducedMotion.matches).articulation;
      const turn=readFalconAxes(heldKeys,readRhinoPointers(jellyTouch),true).turn,side=branch&&a.form==='robot'&&prior?prior.side:turn>0?1:turn<0?-1:jellySide;
      const track=target?clamp(Math.atan2(Math.sin(Math.atan2(target.x-a.x,target.z-a.z)-actorYaw),Math.cos(Math.atan2(target.x-a.x,target.z-a.z)-actorYaw)),-.66,.66):0;
      audio.unlock();abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      jellyAction={move,form:a.form,combat:combatState.active,clock:0,beats:0,side,yaw:actorYaw,x:a.x,z:jellyZ,
        speed:jellyDrift.speed,track,lock:readTarget??target?.id,branch:oldPose,seen:new Set(),dwell:null,linked:a.form==='robot'&&move==='curtain'&&readTarget!==undefined};
      jellyDrift={...jellyDrift,speed:0,coast:0,planned:0};jellyHit=undefined;showPilotHint(move==='read'?(a.form==='robot'?'前袖读流':'腹环读弹'):move==='curtain'&&a.form==='robot'?'交袖裁流':JELLY_LABEL[move],'#7be7f7');return true;
    };
    let chameleonAction:{move:ChameleonMove;form:ChameleonForm;combat:boolean;clock:number;shown:boolean;side:-1|1;
      yaw:number;x:number;z:number;lock?:number;pitch:number;az:number;seen:Set<number>;mirrorStages:Set<number>;branch?:ChameleonPose}|null=null;
    let chameleonWalk=restChameleon(),chameleonZ=0,chameleonY=0,chameleonBias:number[]=[],chameleonPlants:ChameleonFeet|null=null;
    let chameleonDemo:ChameleonMove[]=[],chameleonHit:{id:number;point:ChameleonPoint;radius:number}|undefined;
    let chameleonNeedle:ChameleonNeedle|null=null;
    const chameleonNeedleGeometry=new THREE.SphereGeometry(.062,8,6),chameleonNeedleMat=new THREE.MeshBasicMaterial({color:'#5ff7cb'});
    const chameleonNeedleMesh=new THREE.Mesh(chameleonNeedleGeometry,chameleonNeedleMat);
    chameleonNeedleMesh.visible=false;scene.add(chameleonNeedleMesh);
    const setChameleonCrawl=(value:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=value;flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
      if(!value)chameleonTouch={};
      container.dataset.flightMode=value?'true':'false';syncBiomeForCharacter(characterIdRef.current);
      onChangeFlightModeRef.current?.(value);
    };
    const clearChameleonAction=(reset=false,keepGround=false)=>{
      chameleonAction=null;chameleonHit=undefined;
      if(reset){
        chameleonNeedle=null;chameleonNeedleMesh.visible=false;chameleonWalk=restChameleon();
        if(!keepGround)chameleonZ=0;
        chameleonY=0;chameleonBias=[];chameleonPlants=null;chameleonDemo=[];chameleonTouch={};chameleonSide=-1;
        if(characterIdRef.current==='b_chameleon'&&!keepGround){actorYaw=0;if(flightModeRef.current)setChameleonCrawl(false);}
      }
    };
    const startChameleonAction=(move:ChameleonMove,locked=false,demo=false)=>{
      if(characterIdRef.current!=='b_chameleon')return false;
      const actor=pilotActor(),hint=gateChameleon(move,actor.form,!!actor.transforming||targetProgress!==null),
        old=chameleonAction,canBranch=!!old&&old.combat===combatState.active&&canBranchChameleon(old.move,old.shown,move);
      if(hint||old&&!canBranch||charSkillTimer>=0||(!demo&&chameleonDemo.length)){
        showPilotHint(hint??'先等张开的机构复位；窥势提示后可以直接接 T 或 V');return true;
      }
      if(move!=='slip'&&move!=='lower'&&Math.hypot(chameleonWalk.forward,chameleonWalk.side)>.82){
        showPilotHint('先松开行进，让对指足稳定后再瞄准');return true;
      }
      if(move==='prism'&&!combatState.active){showPilotHint('偏镜需要演练中现有来弹');return true;}
      if(move==='split'&&!spendChameleonSplit(combatState)){showPilotHint('双镜折角需要演练并蓄能满格');return true;}
      const target=locked&&combatState.active?combatState.drones.find(d=>d.alive&&d.id===combatState.lockedTargetId):undefined;
      if(locked&&combatState.active&&!target){showPilotHint('先锁定仍在场的靶位');return true;}
      const axes=readFalconAxes(heldKeys,readRhinoPointers(chameleonTouch),true),side=axes.turn>0?1:axes.turn<0?-1:chameleonSide;
      const aim=chameleonPinAim({x:actor.x,y:chameleonY,z:actor.z,yaw:actorYaw},target?chameleonVisorPoint(target,elapsedSec):undefined,
        THREE.MathUtils.degToRad(cannonYawRef.current),THREE.MathUtils.degToRad(CANNON_DEFAULT_PITCH_DEG-cannonPitchRef.current));
      const branch=canBranch&&old?sampleChameleon(old.move,old.clock/CHAMELEON_DURATION[old.move],old.form,old.side,reducedMotion.matches).articulation:undefined;
      audio.unlock();abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      chameleonAction={move,form:actor.form,combat:combatState.active,clock:0,shown:false,side,yaw:actorYaw,x:actor.x,z:chameleonZ,
        ...aim,lock:target?.id,seen:new Set(),mirrorStages:new Set(),branch};
      chameleonWalk=restChameleon();chameleonHit=undefined;showPilotHint(CHAMELEON_LABEL[move],'#65e8c7');return true;
    };
    let elephantAction:{move:ElephantMove;form:ElephantForm;combat:boolean;clock:number;shown:boolean;side:-1|1;
      yaw:number;track:number;x:number;z:number;entry:number;lock?:number;used:Set<number>;received:Set<number>}|null=null;
    let elephantMarch=initialElephantMarch(),elephantTravelZ=0,elephantFloor=0,elephantBias:number[]=[];
    let elephantDemo:ElephantMove[]=[],elephantHit:{id:number;point:ElephantPoint;radius:number}|undefined,elephantPlant:ElephantPlantState|null=null;
    const setElephantMarch=(value:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=value;flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
      if(!value)elephantTouch={};
      container.dataset.flightMode=value?'true':'false';syncBiomeForCharacter(characterIdRef.current);
      onChangeFlightModeRef.current?.(value);
    };
    const clearElephantAction=(reset=false,keepGround=false)=>{
      elephantAction=null;elephantHit=undefined;
      if(reset){
        elephantMarch=initialElephantMarch();if(!keepGround)elephantTravelZ=0;elephantFloor=0;elephantBias=[];elephantDemo=[];elephantTouch={};elephantPlant=null;elephantSide=-1;
        if(characterIdRef.current==='b_elephant'&&!keepGround){actorYaw=0;if(flightModeRef.current)setElephantMarch(false);}
      }
    };
    const startElephantAction=(move:ElephantMove,locked=false,demo=false)=>{
      if(characterIdRef.current!=='b_elephant')return false;
      const actor=pilotActor(),hint=gateElephantMove(move,actor.form,!!actor.transforming||targetProgress!==null);
      if(hint||elephantAction||charSkillTimer>=0||(!demo&&elephantDemo.length)){
        showPilotHint(hint??'先让机械柱和武器归位');return true;
      }
      if(move!=='settle'&&Math.abs(elephantMarch.speed)>.95){
        showPilotHint('先松行进或用 G 收住重心，再架起武器');return true;
      }
      if(move==='shield'&&!combatState.active){showPilotHint('偏盾挡线需开启演练');return true;}
      if(move==='close'&&!spendElephantDoors(combatState)){showPilotHint('双盾楔门需演练蓄能满格');return true;}
      const track=locked&&combatState.active?combatState.drones.find(d=>d.alive&&d.id===combatState.lockedTargetId):undefined;
      if(locked&&combatState.active&&!track){showPilotHint('先锁定近处仍在场的靶位');return true;}
      const axes=readFalconAxes(heldKeys,readRhinoPointers(elephantTouch),true);
      const side=axes.turn>0?1:axes.turn<0?-1:elephantSide;
      const toward=track?Math.atan2(track.x-actor.x,track.z-actor.z):actorYaw;
      const difference=Math.atan2(Math.sin(toward-actorYaw),Math.cos(toward-actorYaw));
      audio.unlock();abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      elephantAction={move,form:actor.form,combat:combatState.active,clock:0,shown:false,side,
        yaw:actorYaw,track:track?clamp(difference,-.38,.38):0,x:actor.x,z:elephantTravelZ,entry:elephantMarch.speed,
        lock:track?.id,used:new Set(),received:new Set()};
      elephantMarch=initialElephantMarch();elephantHit=undefined;showPilotHint(ELEPHANT_NAME[move],'#8edbf8');return true;
    };
    let batAction:{move:BatMove;form:BatForm;combat:boolean;clock:number;shown:boolean;side:-1|1;
      yaw:number;track:number;travelTrack:number;x:number;z:number;height:number;lock?:number;brake?:BatDrift;brakeTurn?:number}|null=null;
    let batDrift=initialBatDrift(),batTravelZ=0,batDemo:BatMove[]=[],batHit:BatPoint|undefined;
    const setBatFlight=(value:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=value;flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
      if(!value)batTouch={};
      container.dataset.flightMode=value?'true':'false';
      syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(value);
    };
    const clearBatAction=(reset=false)=>{
      batAction=null;batHit=undefined;
      if(reset){
        batDrift=initialBatDrift();batTravelZ=0;batDemo=[];batTouch={};batPreferredSide=-1;
        if(characterIdRef.current==='b_bat'){actorYaw=0;if(flightModeRef.current)setBatFlight(false);}
      }
    };
    const startBatAction=(move:BatMove,locked=false,demo=false)=>{
      if(characterIdRef.current!=='b_bat')return false;
      const actor=pilotActor(),hint=gateBatMove(move,actor.form,!!actor.transforming||targetProgress!==null);
      if(hint||batAction||charSkillTimer>=0||(!demo&&batDemo.length)){
        showPilotHint(hint??'等待披膜回位');return true;
      }
      if(move==='cocoon'&&!spendBatCurtain(combatState)){showPilotHint('合幕断续需要演练且蓄能满格');return true;}
      const axes=readFalconAxes(heldKeys,readRhinoPointers(batTouch),true),side=axes.turn>0?1:axes.turn<0?-1:batPreferredSide;
      const aim=planBatCast(actor,combatState.active?combatState.drones:[],move,side,locked?combatState.lockedTargetId:undefined,
        move==='orb'?cannonYawRef.current*Math.PI/180:0);
      if(locked&&combatState.active&&aim.lock===undefined){showPilotHint('先锁定仍在场的近距离目标');return true;}
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      batAction={move,form:actor.form,combat:combatState.active,clock:0,shown:false,side,yaw:actorYaw,track:aim.track,travelTrack:aim.travelTrack,
        x:actor.x,z:batTravelZ,height:move==='hang'?batDrift.height:Math.max(BAT_HOVER[actor.form],batDrift.height),lock:aim.lock,
        brake:move==='hang'?{...batDrift}:undefined,brakeTurn:move==='hang'&&flightModeRef.current?axes.turn:0};
      batDrift={...batDrift,speed:0,glide:0,glideMix:0};batHit=undefined;showPilotHint(BAT_NAME[move],'#e5b5f7');return true;
    };
    let scorpionAction:{move:ScorpionMove;form:ScorpionForm;combat:boolean;clock:number;shown:boolean;
      yaw:number;track:number;side:-1|1;x:number;z:number;lock?:number;seen:Set<number>}|null=null;
    let scorpionGait=initialScorpionGait(),scorpionTravelZ=0,scorpionDemo:ScorpionMove[]=[];
    let scorpionHit:ScorpionPoint|undefined,scorpionLastFloor=0,scorpionBias:number[]=[];
    const setScorpionCrawl=(value:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=value;flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
      if(!value)scorpionTouch={};
      container.dataset.flightMode='false';
      syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(value);
    };
    const clearScorpionAction=(reset=false)=>{
      scorpionAction=null;scorpionHit=undefined;
      if(scorpionRoofVisible){scorpionRoofVisible=false;emitCombatHudIfChanged(true);}
      if(reset){
        scorpionGait=initialScorpionGait();scorpionTravelZ=0;scorpionLastFloor=0;scorpionDemo=[];scorpionBias=[];scorpionTouch={};
        if(characterIdRef.current==='b_scorpion'){actorYaw=0;if(flightModeRef.current)setScorpionCrawl(false);}
      }
    };
    const startScorpionAction=(move:ScorpionMove,locked=false,demo=false)=>{
      if(characterIdRef.current!=='b_scorpion')return false;
      const actor=pilotActor(),hint=gateScorpionMove(move,actor.form,!!actor.transforming||targetProgress!==null);
      if(hint||scorpionAction||charSkillTimer>=0||(!demo&&scorpionDemo.length)){
        showPilotHint(hint??'等蝎形收回当前动作');return true;
      }
      if(move==='rebound'&&!spendScorpionRebound(combatState)){showPilotHint('尾架回弹需要演练且蓄能 100%');return true;}
      if(move==='roof'&&!combatState.active){showPilotHint('双螯檐护仅在演练中');return true;}
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      const turn=readFalconAxes(heldKeys,readRhinoPointers(scorpionTouch),true).turn,side=turn>0?1:-1;
      const {track,wanted}=planScorpionCast(actor,combatState.active?combatState.drones:[],move,side,
        locked?combatState.lockedTargetId:undefined,cannonYawRef.current*Math.PI/180);
      if(locked&&combatState.active&&wanted===undefined){showPilotHint('请锁定附近仍在场的目标');return true;}
      scorpionAction={move,form:actor.form,combat:combatState.active,clock:0,shown:false,
        yaw:actorYaw,track,side,x:actor.x,z:scorpionTravelZ,lock:locked?wanted:undefined,seen:new Set()};
      scorpionGait={...scorpionGait,speed:0,fold:0};scorpionHit=undefined;
      if(move==='roof'){scorpionRoofVisible=true;emitCombatHudIfChanged(true);}
      showPilotHint(SCORPION_NAME[move],'#eeb66b');return true;
    };
    let sharkAction:{move:SharkMove;form:SharkForm;combat:boolean;clock:number;mask:number;side:-1|1;yaw:number;
      x:number;z:number;seen:Set<number>;lock:boolean;track:number;depth:number}|null=null;
    const setSharkSwimFlag=(value:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=value;flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
      if(!value)sharkTouch={};
      container.dataset.flightMode=value?'true':'false';
      syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(value);
    };
    const clearSharkAction=(reset=false)=>{
      sharkAction=null;sharkHit=undefined;
      if(sharkKeelVisible){sharkKeelVisible=false;emitCombatHudIfChanged(true);}
      if(reset){
        sharkSwim=initialSharkSwim();sharkTouch={};sharkTravelZ=0;sharkDemo=[];
        if(characterIdRef.current==='b_shark'){
          actorYaw=0;if(flightModeRef.current)setSharkSwimFlag(false);
          combatState.signatureTactics.sharkTrace=null;combatState.signatureTactics.sharkTwist.clear();combatState.signatureTactics.sharkClampedDepth.clear();
        }
      }
    };
    const startSharkAction=(move:SharkMove,lock=false,demo=false)=>{
      if(characterIdRef.current!=='b_shark')return false;
      const actor=pilotActor(),mark=combatState.signatureTactics.sharkTrace;
      const quarry=mark?.sec&&combatState.drones.find(d=>d.alive&&d.id===mark.id);
      const hint=gateSharkMove(move,actor.form,abyssalBiome.isActive(),!!actor.transforming,!!quarry);
      if(hint||sharkAction||charSkillTimer>=0||(!demo&&sharkDemo.length)){
        showPilotHint(hint??'等巨鲨收回当前动作');return true;
      }
      if(move==='weir'&&!spendSharkWeirCharge(combatState)){showPilotHint('逆流闸需演练中满蓄能');return true;}
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');
      pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      const turn=readFalconAxes(heldKeys,readRhinoPointers(sharkTouch),true).turn,side=turn>0?1:-1;
      const active=combatState.active;
      const targets=active?combatState.drones.filter(d=>d.alive&&Math.hypot(d.x-actor.x,d.z-actor.z)<9):[];
      const nearest=targets.sort((a,b)=>{
        const ref=actor.form==='robot'?4.45:2.72;
        const score=(d:typeof a)=>Math.hypot(d.x-actor.x,d.z-actor.z)+Math.abs(d.y-ref)*1.46;
        return score(a)-score(b);
      })[0];
      const wanted=move==='scissor'?(quarry||null):move==='bite'?nearest??null:
        move==='saw'?nearest??null:move==='gauntlet'&&lock?targets.find(d=>d.id===combatState.lockedTargetId)??null:null;
      const track=sharkCastTrack(actor,wanted,move);
      sharkAction={move,form:actor.form,combat:active,clock:0,mask:0,side,yaw:actor.yaw,
        x:actor.x,z:sharkTravelZ,seen:new Set(),lock,track,depth:sharkSwim.depth};
      sharkSwim={...sharkSwim,speed:move==='crossfin'?0:sharkSwim.speed*.41,thrust:0};
      if(move==='keel'){sharkKeelVisible=true;emitCombatHudIfChanged(true);}
      showPilotHint(SHARK_LABEL[move],'#78e7e8');return true;
    };
    let rhinoAction:{move:RhinoMove;form:RhinoForm;combat:boolean;clock:number;mask:number;side:-1|1;yaw:number;
      x:number;z:number;ids:Set<number>;locked:boolean;steer:number}|null=null;
    const setRhinoMarchFlag=(value:boolean)=>{
      flightModeRef.current=prevFlightModeFlag=value;flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
      if(!value)rhinoTouch={};
      container.dataset.flightMode=value?'true':'false';
      syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(value);
    };
    const clearRhinoAction=(reset=false)=>{
      rhinoAction=null;rhinoHits=[];
      if(rhinoBootVisible){rhinoBootVisible=false;emitCombatHudIfChanged(true);}
      if(reset){rhinoDrive=initialRhinoDrive();rhinoTouch={};rhinoTravelZ=0;rhinoPads=INITIAL_RHINO_PADS;rhinoHeat=0;rhinoDemo=[];
        rhinoShots.fill(null);for(const node of rhinoGlowMeshes)node.visible=false;
        if(characterIdRef.current==='b_rhino'){actorYaw=0;if(flightModeRef.current)setRhinoMarchFlag(false);}
      }
    };
    const startRhinoAction=(move:RhinoMove,locked=false,demo=false)=>{
      if(characterIdRef.current!=='b_rhino')return false;
      const actor=pilotActor();
      const hint=rhinoGate(move,actor.form,!!actor.transforming,rhinoDrive.speed);
      if(hint||rhinoAction||charSkillTimer>=0||(!demo&&rhinoDemo.length)){
        showPilotHint(hint??'等犀牛当前动作收势');return true;
      }
      if(move==='drive'){
        const d=rhinoWorldTravel(actor.yaw,0,3.1),dist=Math.hypot(
          clamp(actor.x+d.x,-5.2,5.2)-actor.x,clamp(rhinoTravelZ+d.z,-8,14)-rhinoTravelZ);
        if(dist<2.5){showPilotHint('冲锋需要留出地面前路，转向或退回再试');return true;}
      }
      if(move==='vulcan'&&rhinoHot(rhinoHeat)){showPilotHint('双筒触及热限，Q 打开排气甲');return true;}
      if(move==='siege'&&!spendRhinoSiegeCharge(combatState)){
        showPilotHint('驻靴胸钻只在演练满蓄能时开启');return true;
      }
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');
      pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      const turn=readFalconAxes(heldKeys,readRhinoPointers(rhinoTouch),true).turn,side=turn>0?1:-1;
      const steer=move==='shunt'&&combatState.active?planRhinoShuntTurn(actor,side,combatState.drones):0;
      rhinoAction={move,form:actor.form,combat:combatState.active,clock:0,mask:0,side,yaw:actor.yaw,
        x:actor.x,z:rhinoTravelZ,ids:new Set(),locked,steer};
      rhinoDrive={...rhinoDrive,speed:0,brake:0};
      if(move==='outrigger'){rhinoBootVisible=true;emitCombatHudIfChanged(true);}
      showPilotHint(RHINO_MOVE_NAME[move],'#d9bb80');return true;
    };
    let falconAction:{move:FalconForgeMove;form:FalconForm;combat:boolean;clock:number;mask:number;
      priorZ:number;priorX:number;yaw:number;side:-1|1;hit:Set<number>;initialHeight:number;locked:boolean;opticId?:number}|null=null;
    const setFalconFlightFlag=(value:boolean)=>{
      if(!value)clearFalconTouch();
      flightModeRef.current=value;prevFlightModeFlag=value;
      container.dataset.flightMode=value?'true':'false';
      flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
      syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(value);
    };
    const clearFalconAction=(reset=false)=>{
      falconAction=null;falconHits=[];
      if(falconBrakeVisible){falconBrakeVisible=false;emitCombatHudIfChanged(true);}
      if(reset){clearFalconTouch();falconMark=null;falconDemoStage=0;}
      if(reset){falconCruise=initialFalconCruise();falconTravelZ=0;falconDockHeight=-1.4;
        falconBias=[0,0];falconLandingContact=false;
        if(characterIdRef.current==='cyber_falcon'){actorYaw=0;if(flightModeRef.current)setFalconFlightFlag(false);}
      }
    };
    const startFalconAction=(move:FalconForgeMove,locked=false,ownDemo=false)=>{
      if(characterIdRef.current!=='cyber_falcon')return false;
      const actor=pilotActor();
      const gate=falconMoveGate(move,flightModeRef.current,!!actor.transforming,actor.form);
      if(gate||falconAction||charSkillTimer>=0||(!ownDemo&&falconDemoStage!==0)){showPilotHint(gate??'猎鹰当前动作未结束');onChangeFlightModeRef.current?.(flightModeRef.current);return true;}
      if(move==='wake'&&(!combatState.active||combatState.overdrive01<100||!falconMark||falconMark.until<elapsedSec||
        !combatState.drones.some(d=>d.alive&&d.id===falconMark?.id))){
        showPilotHint('需要满蓄能和未过期的 F 双目测绘');return true;
      }
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');
      if(move==='wake')combatState.overdrive01=0;
      if(move==='brake'){falconCruise={...falconCruise,speed:0,boost:0};falconBrakeVisible=true;}
      pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);
      aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      const choosingSide=readFalconAxes(heldKeys,falconTouch,true).turn;
      falconAction={move,form:actor.form,combat:combatState.active,clock:0,mask:0,priorZ:0,priorX:0,
        yaw:actor.yaw,side:choosingSide>0?1:-1,hit:new Set(),initialHeight:falconCruise.height,locked};
      falconHits=[];falconLandingContact=false;showPilotHint(FALCON_MOVE_NAME[move],'#b1e9f6');return true;
    };
    let crabForgeAction:{move:CrabForgeMove;form:CrabForm;combat:boolean;clock:number;yaw:number;side:-1|1;locked:boolean;mask:number;travel:number;primed:Set<number>;blocked:Set<number>;defense:CrabDefensiveGeometry}|null=null;
    const clearCrabForgeAction=(reset=false)=>{
      crabForgeAction=null;crabNativeGuide.visible=false;
      if(crabShutterVisible){crabShutterVisible=false;emitCombatHudIfChanged(true);}
      for(const stage of [0,1] as const){crabPins[stage]=null;crabPinMeshes[stage].visible=false;}
      if(reset){crabTraverse=initialCrabTraverse();crabTravelZ=0;crabYawHome=0;crabTouch={};}
    };
    const startCrabForgeAction=(move:CrabForgeMove,locked=false)=>{
      if(characterIdRef.current!=='m_crab')return false;
      const actor=pilotActor();
      const hint=crabForgeMoveGate(abyssalBiome.isActive(),!!actor.transforming,flightModeRef.current||crabTraverse.load>.08,move,actor.form);
      if(hint||crabForgeAction||charSkillTimer>=0){showPilotHint(hint??'等帝王蟹当前动作结束');return true;}
      if(move==='breakwater'&&!spendCrabBreakwaterCharge(combatState)){showPilotHint('多足拒马需要满格蓄能');return true;}
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');
      pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);
      aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      const sideInput=readFalconAxes(heldKeys,readRhinoPointers(crabTouch),true).turn;
      crabForgeAction={move,form:actor.form,combat:combatState.active,clock:0,yaw:actor.yaw,side:sideInput>0?-1:1,locked,mask:0,travel:0,primed:new Set(),blocked:new Set(),defense:{}};
      showPilotHint(CRAB_FORGE_NAME[move],'#fbcf91');return true;
    };
    let octopusForgeAction:{move:OctopusForgeMove;form:OctopusForm;combat:boolean;clock:number;travel:number;lateral:number;side:-1|1;yaw:number;locked:boolean;resolved:boolean;touched:Set<number>}|null=null;
    const clearOctopusForgeAction=(reset=false)=>{
      octopusForgeAction=null;octopusPressureLife=octopusSonarLife=0;
      octopusPressureRing.visible=octopusSonarWire.visible=octopusGyreGuide.visible=false;
      if(octopusSlipVisible){octopusSlipVisible=false;emitCombatHudIfChanged(true);}
      if(reset){octopusSwim=initialOctopusSwim();octopusTravelZ=0;octopusBed=restOctopusBed();octopusTouch={};}
    };
    const startOctopusForgeAction=(move:OctopusForgeMove,locked=false)=>{
      if(characterIdRef.current!=='m_octopus')return false;
      const actor=pilotActor();
      const hint=octopusMoveGate(abyssalBiome.isActive(),!!actor.transforming,flightModeRef.current||octopusSwim.lift>.08,move,actor.form);
      if(hint||octopusForgeAction||charSkillTimer>=0){showPilotHint(hint??'等章鱼当前动作结束');return true;}
      if((move==='jet'&&octopusTravelZ>=13.95)||(move==='purge'&&octopusTravelZ<=-10.95)){
        showPilotHint('已到排水位移边界，先换方向');return true;
      }
      if(move==='gyre'&&!spendOctopusGyreCharge(combatState)){showPilotHint('双虹吸转流需要满格蓄能 (100%)');return true;}
      abortScriptedModesIfNeeded();cancelXRayOnAction('transform');
      pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);
      aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      octopusForgeAction={move,form:actor.form,combat:combatState.active,clock:0,travel:0,lateral:0,side:chooseOctopusSlipSide(actor.x,actor.z,combatState.bolts),yaw:actor.yaw,locked,resolved:false,touched:new Set()};
      showPilotHint(OCTOPUS_FORGE_NAME[move],'#82e7ef');
      return true;
    };
    let stegoForgeAction:{move:StegoForgeMove;form:StegoForgeForm;combat:boolean;clock:number;mask:number;
      priorTravel:number; yaw:number; guardSide:-1|1; locked:boolean; hits:Set<number>;seated?:boolean;contact?:{phase:number;point:[number,number,number]}}|null=null;
    let stegoTravelZ=0,stegoWalkSpeed=0,stegoGround=initialStegoGround();
    let stegoDemo:StegoForgeMove[]=[],stegoDemoActive=false;
    let stegoPacket:{head:THREE.Vector3;direction:THREE.Vector3;life:number;reflected:boolean}|null=null;
    const spawnStegoPacket=(origin:[number,number,number],dir:THREE.Vector3,reflected:boolean)=>{
      if(dir.lengthSq()<.001)return;
      stegoPacket={head:new THREE.Vector3().fromArray(origin),direction:dir.clone().normalize(),life:.56,reflected};
      stegoPacketMesh.material.color.setHex(reflected?0x8df5d3:0xffbd80);
      stegoPacketMesh.position.fromArray(origin);stegoPacketMesh.visible=true;
    };
    const clearStegoForgeAction=(resetTravel=false,keepPosition=false)=>{
      if(stegoForgeAction?.move==='lattice')for(const id of stegoForgeAction.hits){
        const effect=combatState.signatureControl.get(id);
        if(effect?.kind==='web'&&effect.sec<=.24)combatState.signatureControl.delete(id);
      }
      stegoForgeAction=null;
      stegoPacket=null;
      stegoPacketMesh.visible=false;
      stegoLatticeGuide.visible=false;
      if(stegoGuardVisible){stegoGuardVisible=false;emitCombatHudIfChanged(true);}
      if(resetTravel && characterIdRef.current==='j_stegosaurus'){
        pendingActionAfterTransform=null;
        if(!keepPosition)stegoTravelZ=0;
        stegoWalkSpeed=0;stegoGround=initialStegoGround();stegoTouch={};stegoLead=-1;stegoFlight=initialStegoFlight();stegoDemo=[];stegoDemoActive=false;
      }
    };
    const startStegoForgeAction=(move:StegoForgeMove,locked=false)=>{
      if(characterIdRef.current!=='j_stegosaurus')return false;
      const actor=pilotActor();
      const gate=stegoForgeMoveGate(move,actor.form,!!actor.flight,!!actor.transforming);
      const prior=stegoForgeAction;
      const branch=move==='draw'&&prior?.move==='sheathe'&&prior.seated===true&&prior.combat===combatState.active;
      if(gate||prior&&!branch||charSkillTimer>=0||move==='draw'&&!branch) {
        showPilotHint(gate??(move==='draw'?'先按 R 抱鞘，确认两足接地、双手入位后趁收势前按 T':'等当前动作收势'));
        return true;
      }
      if(move==='lattice'&&!spendStegoLatticeCharge(combatState)) {
        showPilotHint('骨板三锁需要满格蓄能 (100%)');
        return true;
      }
      abortScriptedModesIfNeeded();
      cancelXRayOnAction('transform');
      audio.unlock();
      pendingActionAfterTransform=null;
      jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
      swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;
      aaaVfx.setChargeState(false,0,muzzleWorldScratch,actorYaw);
      aaaVfx.setHyperBeamState(false,0,matrixWorldScratch,actorYaw);
      const threat=move==='buckler' ? combatState.bolts.find(b=>b.active&&
        b.vx*Math.sin(actor.yaw)+b.vz*Math.cos(actor.yaw)<-1&&Math.hypot(b.x-actor.x,b.z-actor.z)<8)
        ?? combatState.drones.find(d=>d.alive&&d.id===combatState.lockedTargetId) : null;
      const threatSide=threat ? (threat.x-actor.x)*Math.cos(actor.yaw)-(threat.z-actor.z)*Math.sin(actor.yaw) : -1;
      stegoForgeAction={move,form:actor.form,combat:combatState.active,clock:0,mask:0,
        priorTravel:0,yaw:actor.yaw,guardSide:move==='draw'&&prior?prior.guardSide:move==='sheathe'?stegoLead:threatSide>0?1:-1,locked,hits:new Set()};
      showPilotHint(STEGO_FORGE_ACTION_NAME[move],'#fb923c');
      return true;
    };

    const startCharacterSkillNow = (kind: CharacterSkillKind) => {
      if(characterIdRef.current==='j_stegosaurus'&&pilotActor().form==='robot'){startStegoForgeAction(kind==='tactical'?'sheathe':'draw');return;}
      if(stegoForgeAction){showPilotHint('等当前剑龙动作收势');return;}
      if(characterIdRef.current==='spider'){startSilk(kind==='tactical'?'weave':'nip');return;}
      if(characterIdRef.current==='sh_zhuque'){startZhu(kind==='tactical'?'stroke':'sweep');return;}
      if(characterIdRef.current==='j_pteranodon'){if(kind==='tactical')togglePteraSpan();else startPtera('pass');return;}
      if(startAllo(kind==='tactical'?'catch':'answer'))return;
      if(startDilo(kind==='tactical'?'veil':'answer'))return;
      if(startPara(kind==='tactical'?'listen':'call'))return;
      if(startAnkylo(kind==='tactical'?'plant':'ram'))return;
      if(startSpino(kind==='tactical'?'moor':'ebb'))return;
      if(startRaptor(kind==='tactical'?'register':'slice'))return;
      if(startBrachio(kind==='tactical'?'survey':'press'))return;
      if(startSky(kind==='tactical'?'survey':'return'))return;
      if(characterIdRef.current==='grimlock'){startGrim(kind==='tactical'?'challenge':'crush');return;}
      if(characterIdRef.current==='devastator'){startDevastator(kind==='tactical'?'pump':'press');return;}
      if(characterIdRef.current==='superion'){startSuperion(kind==='tactical'?'lead':'pass');return;}
      if(characterIdRef.current==='bumblebee'){startBee(kind==='tactical'?'switch':'cross');return;}
      if(characterIdRef.current==='optimus'){startOp(kind==='tactical'?'screen':'clearance');return;}
      if(startRoo(kind==='tactical'?'compress':'release'))return;
      if(startTiger(kind==='tactical'?'compress':'pounce'))return;
      if(startPanda(kind==='tactical'?'seat':'return'))return;
      if(characterIdRef.current==='b_chimp'){startChimp(kind==='tactical'?'frame':'return');return;}
      if(characterIdRef.current==='b_crocodile'){startCroc(kind==='tactical'?'snare':'press');return;}
      if(characterIdRef.current==='i_dragonfly'){startDragon(kind==='tactical'?'read':'basket');return;}
      if(characterIdRef.current==='j_triceratops'){startTri(kind==='tactical'?'pin':'brow');return;}
      if(characterIdRef.current==='m_jellyfish'){
        startJelly(kind==='tactical'?'read':'curtain');return;
      }
      if(characterIdRef.current==='m_octopus'&&!combatState.active){showPilotHint('海底演练中使用 R / T；静态三姿请按 C');return;}
      if(characterIdRef.current==='m_crab'&&!combatState.active){showPilotHint('低位蟹钳 R / T 需要海底演练；静态三姿请按 C');return;}
      if(octopusForgeAction){showPilotHint('等当前章鱼动作结束');return;}
      if(crabForgeAction){showPilotHint('等当前帝王蟹动作结束');return;}
      const kit = (combatState.active||characterIdRef.current==='j_stegosaurus') ? pilotKit() : null;
      const slot = kind === 'tactical' ? 'R' : 'T';
      if (kit) {
        if (charSkillTimer >= 0) { showPilotHint('动作未收招，等当前技能结束'); return; }
        if (progress >= 0.25 && progress < 0.88) { showPilotHint('变形完成后再出招'); return; }
        const actor = pilotActor();
        if(kit==='m_octopus'&&slot==='R')actor.octopusLead=octopusBed.side;
        const selection = previewSignatureCombat(combatState, kit, slot, actor);
        const blocked = selection.gateHint;
        if (blocked) { showPilotHint(blocked); return; }
        if (signatureUsesImmediateR(kit, slot)) {
          signatureCast = null;
          const result = resolveSignatureCombat(combatState, kit, slot, actor);
          emitCombatHudIfChanged(true);
          if (!result.accepted) return;
          if (result.sidestepX !== null) actorLaneX = result.sidestepX;
          // Defensive/utility moves take effect on the input frame. Do not lunge during a guard.
          audio.unlock();
          if (kit === 'b_chimp') audio.triggerHeavyImpact(.55);
          else if (kit === 'b_owl') audio.triggerTitaniumProbePing();
          else audio.triggerMatrixResonance();
          if (kit !== 'b_owl' && kit !== 'b_peacock') spawnShockRing(actor.x, Math.max(.12, actor.y - 1.8), actor.z, false);
          return;
        }
        const focus = slot === 'T' && kit !== 'm_octopus' && kit!=='m_crab'&&kit!=='j_stegosaurus' && sampleNonHumanoidFinisherCamera(kit, 0, actor)
          ? selection.targets[0] : undefined;
        const tactics = combatState.signatureTactics;
        const framingActor = slot !== 'T' ? actor : kit === 'b_stag' ? tactics.stagAnchor?.actor ?? actor
          : kit === 'b_centipede' ? tactics.centipedeAnchor?.actor ?? actor : actor;
        const regionOrigin = slot !== 'T' ? undefined
          : kit === 'j_pteranodon' ? tactics.pteraRail?.actor
          : kit === 'skydragon' ? tactics.skyCoil ?? undefined
          : kit === 'j_spinosaurus' ? tactics.spinoOrigin?.actor
          : kit === 'j_allosaurus' ? tactics.alloPoint ?? undefined
          : kit === 'j_velociraptor' && tactics.raptorPlant ? {...actor,yaw:tactics.raptorPlant.actor.yaw}
          : kit === 'j_parasaurolophus' ? tactics.parasaurTune?.actor
          : kit === 'i_butterfly' ? tactics.butterflySeed?.actor
          : kit === 'j_ankylosaurus' && tactics.ankyloPoint ? {...tactics.ankyloPoint,yaw:actor.yaw}
          : kit === 'm_mantaray' && tactics.mantaWake ? {...actor,yaw:tactics.mantaWake.yaw} : undefined;
        const plant=tactics.raptorPlant?.actor;
        const raptorSign=kit === 'j_velociraptor' && slot === 'T' && plant
          ? -Math.sign((actor.x-plant.x)*Math.cos(plant.yaw)-(actor.z-plant.z)*Math.sin(plant.yaw)) : undefined;
        const rail=kit === 'j_brachiosaurus' && slot === 'T' ? tactics.brachioRail : null;
        const railFrame=rail ? {
          start: [rail.actor.x,rail.actor.y+BRACHIO_MUZZLE_LIFT,rail.actor.z] as [number,number,number],
          delta: [rail.target.x-rail.actor.x,rail.target.y-rail.actor.y-BRACHIO_MUZZLE_LIFT,rail.target.z-rail.actor.z] as [number,number,number],
        } : undefined;
        const pair = kit === 'j_dilophosaurus' && slot === 'T' ? dilophosaurusEndpoints(combatState) : null;
        const pairMid = pair ? {x:(pair.a.x+pair.b.x)*.5,y:(pair.a.y+pair.b.y)*.5,z:(pair.a.z+pair.b.z)*.5} : null;
        const wind = kit === 'j_pteranodon' && slot === 'T' ? tactics.pteraRail?.actor : null;
        const windFocus = wind ? {x:wind.x+Math.sin(wind.yaw)*14,y:wind.y+14*PTERA_ARROW_SLOPE,z:wind.z+Math.cos(wind.yaw)*14} : null;
        const coil = kit === 'skydragon' && slot === 'T' ? tactics.skyCoil : null;
        const coilFocus = coil ? {x:coil.x,y:.1,z:coil.z} : null;
        const shotTarget = windFocus ?? coilFocus ?? rail?.target ?? pairMid ?? (kit === 'b_crane' && slot === 'T' ? tactics.craneAnchor : focus);
        signatureCast = {kit, slot, actor: framingActor, regionOrigin, crabCenter:(tactics.crabCharge?.absorbed??0)>=CRAB_SHIELD_CHARGE, raptorSign, railFrame, saberLead: tactics.saberLead?.side,
          peacockBanks: kit === 'b_peacock' ? Array.from(tactics.peacockFan?.charged ?? []) : undefined,
          stegoBeatMask:kit==='j_stegosaurus'?0:undefined,
          stegoHitIds:kit==='j_stegosaurus'?new Set():undefined,
          stegoHitPoints:kit==='j_stegosaurus'?[]:undefined,
          crabBeatMask:kit==='m_crab'?0:undefined,
          crabHitIds:kit==='m_crab'?new Set():undefined,
          crabHitPoints:kit==='m_crab'?[]:undefined,
          octopusSubjects:kit==='m_octopus'&&slot==='T'?{status:'pending',points:[]}:undefined,
          octopusTargetIds:kit==='m_octopus'&&slot==='T'?selection.targets.map(d=>d.id):undefined,
          cameraTarget: shotTarget ? {x: shotTarget.x, y: shotTarget.y, z: shotTarget.z} : undefined};
        showPilotHint((kit==='m_crab'&&actor.form==='vehicle'?(slot==='R'?'左剪开门':'重螯换手'):getSignatureRule(kit, slot).name) + ' · 准备中', '#a5b4fc');
      } else {
        signatureCast = null;
      }
      audio.unlock();
      const octopusBattle = kit==='m_octopus';
      const crabBattle=kit==='m_crab';
      octopusBattleCastActive=octopusBattle;
      crabBattleCastActive=crabBattle;
      stegoBattleCastActive=kit==='j_stegosaurus';
      stegoTailCombatAtCast=combatState.active;
      const bodyBattle=octopusBattle||crabBattle||stegoBattleCastActive;
      const dedicatedCamera = slot === 'T' && kit && (bodyBattle
        || !!sampleNonHumanoidFinisherCamera(kit, 0, signatureCast!.actor));
      if (!dedicatedCamera && !bodyBattle) userOrbiting = false;
      const loadout = getCharacterSkillLoadout(characterIdRef.current);
      const authored = kind === 'tactical' ? loadout.tactical : loadout.ultimate;
      const spec=octopusBattle&&signatureCast?{...authored,durationSec:octopusBattleDuration(signatureCast.actor.form,slot)}:crabBattle&&signatureCast?{...authored,durationSec:crabBattleDuration(signatureCast.actor.form,slot,authored.durationSec)}:authored;
      activeSkillKind = kind;
      activeSkillSpec = spec;
      charSkillTimer = 0.001;
      charSkillWaveMask = 0;
      lastCharSkillProjIdx = -1;
      charSkillClimaxFired = false;

      // Cancel conflicting standard combat timers cleanly
      meleeComboTimer = -1;
      cannonBlastTimer = -1;
      groundSlamTimer = -1;
      jetpackBarrageTimer = -1;
      matrixOverloadTimer = -1;
      aaaVfx.setChargeState(false, 0, muzzleWorldScratch, actorYaw);
      aaaVfx.setHyperBeamState(false, 0, matrixWorldScratch, actorYaw);
      if (bodyBattle) {
        // Retire the showcase weapon/camera startup for this Battle Drill cast.
        swordActive=false;
        swordSlashPhase=0;
        swordTrailFade=0;
        trailPrimed=false;
        return;
      }
      if (spec.craterDepthM > 0.05) {
        aaaVfx.clear3DCrater();
      }

      if (spec.slashWaveCount > 0) {
        swordActive = true;
        swordSlashPhase = 0.01;
        swordTrailFade = 1.0;
        trailPrimed = false;
        audio.triggerHeavyMeleeStrike(kind === 'ultimate' ? 3 : 1);
      } else if (spec.beamIntensity > 0.05) {
        audio.triggerMatrixResonance();
      } else if (spec.apexLiftY > 2.2) {
        audio.triggerJetpackBoost(1.45);
      } else {
        audio.triggerCannonCharge(0.32);
      }
      if (!cameraLockTargetRef.current && !dedicatedCamera) {
        cameraTrauma = Math.max(cameraTrauma, kind === 'ultimate' ? 0.45 : 0.28);
      }
    };

    const stopRoleCruiseForCinematic=()=>{
      if((characterIdRef.current!=='j_stegosaurus'&&characterIdRef.current!=='m_octopus'&&characterIdRef.current!=='m_crab')||!flightModeRef.current)return;
      flightModeRef.current=false;prevFlightModeFlag=false;flightModeSurge01=0;
      syncBiomeForCharacter(characterIdRef.current);
      onChangeFlightModeRef.current?.(false);
    };
    const startOpeningIntroNow = () => {
      clearStegoForgeAction(true);
      clearOctopusForgeAction(true);clearCrabForgeAction(true);clearFalconAction(true);clearRhinoAction(true);clearSharkAction(true);clearScorpionAction(true);clearBatAction(true);clearElephantAction(true);clearChameleonAction(true);clearJelly(true);clearTri(true);clearDragon(true);clearTiger(true);clearPanda(true);clearChimp(true);clearCroc(true);clearOp(true);clearBee(true);clearSuperion(true);clearDevastator(true);clearGrim(true);clearSilk(true);
      stopRoleCruiseForCinematic();
      audio.unlock();
      setShowcaseActive(false);
      cancelXRayOnAction('transform');
      userOrbiting = false;
      cameraPreset = 'hero_low';
      onChangeCamPresetRef.current?.('hero_low');
      setIntroActive(true);
      introElapsed = 0.0;
      introBrakeSparksFired = false;
      introLandingBurstFired = false;
      targetProgress = null;
      jumpTimer = -1;
      meleeComboTimer = -1;
      cannonBlastTimer = -1;
      charSkillTimer = -1;
      activeSkillSpec = null;
      activeSkillKind = null;
      hitstopTimer = 0;
      aaaVfx.setChargeState(false, 0, muzzleWorldScratch, 0);
      aaaVfx.setHyperBeamState(false, 0, matrixWorldScratch, 0);
      groundSlamTimer = -1;
      jetpackBarrageTimer = -1;
      matrixOverloadTimer = -1;
      progress = 0.0;
      prevProgress = 0.0;
      actorLaneX = 0.0;
      truckSprintZ = -28.0;
      driveSpeedMps = 31.0;
      battlemaskLatchSoundFired = false;
    };

    const startBlockbusterShowcaseNow = () => {
      if((characterIdRef.current==='m_octopus'||characterIdRef.current==='m_crab')&&(combatState.active||targetProgress!==null)){
        showPilotHint('结束演练或变形后，再播放深海展示');return;
      }
      clearStegoForgeAction(true);
      clearOctopusForgeAction(true);clearCrabForgeAction(true);clearFalconAction(true);clearRhinoAction(true);clearSharkAction(true);clearScorpionAction(true);clearBatAction(true);clearElephantAction(true);clearChameleonAction(true);clearJelly(true);clearTri(true);clearDragon(true);clearTiger(true);clearPanda(true);clearChimp(true);clearCroc(true);clearOp(true);clearBee(true);clearSuperion(true);clearDevastator(true);clearGrim(true);clearSilk(true);
      stopRoleCruiseForCinematic();
      audio.unlock();
      setIntroActive(false);
      cancelXRayOnAction('cinema_showcase');
      userOrbiting = false;
      targetProgress = null;
      jumpTimer = -1;
      meleeComboTimer = -1;
      cannonBlastTimer = -1;
      charSkillTimer = -1;
      activeSkillSpec = null;
      activeSkillKind = null;
      hitstopTimer = 0;
      meleeComboWaveMask = 0;
      lastMeleeSoundStep = 0;
      aaaVfx.setChargeState(false, 0, muzzleWorldScratch, 0);
      aaaVfx.setHyperBeamState(false, 0, matrixWorldScratch, 0);
      groundSlamTimer = -1;
      jetpackBarrageTimer = -1;
      matrixOverloadTimer = -1;
      swordActive = false;
      swordSlashPhase = 0;
      trailPrimed = false;
      actorLaneX = 0;
      actorYaw = 0;
      showcaseElapsed = 0.0;
      lastShowcaseSalvoIdx = -1;
      showcaseShockwaveFiredCut2 = false;
      showcaseShockwaveFiredCut3 = false;
      battlemaskLatchSoundFired = false;
      setShowcaseActive(true);
    };

    const gearRatioTelemetryState: JointClusterGearRatioTelemetry =
      createDefaultGearRatioTelemetry(speedMultRef.current);

    const syncDomTelemetry = (
      showcaseLabelOverride: string | null = null,
      ringBufForGear?: MultibodyTelemetryRingBuffer,
      frameDt = 1 / 60
    ) => {
      const refs = telemetryRefs.current;
      if (refs.scrubberInput && document.activeElement !== refs.scrubberInput) {
        const nextVal = progress.toFixed(3);
        if (refs.scrubberInput.value !== nextVal) {
          const tracker = (
            refs.scrubberInput as HTMLInputElement & {
              _valueTracker?: { setValue: (v: string) => void };
            }
          )._valueTracker;
          refs.scrubberInput.value = nextVal;
          tracker?.setValue(nextVal);
        }
      }
      if (refs.progressReadout) {
        refs.progressReadout.textContent = progress.toFixed(3);
      }
      if (refs.speedReadout) {
        const kmh = Math.round(Math.abs(driveSpeedMps) * 3.6);
        refs.speedReadout.textContent = `${kmh} KM/H`;
      }
      if (refs.phaseReadout) {
        refs.phaseReadout.textContent =
          showcaseLabelOverride ??
          formatFiveWavePhaseLabel(
            progress,
            introActive && introElapsed < INTRO_SPRINT_SEC,
            forgeRig.getCharacter()
          );
      }
      if (ringBufForGear) {
        computeJointClusterGearRatioTelemetry(
          ringBufForGear,
          speedMultRef.current,
          gearRatioTelemetryState.sunGearDeg,
          frameDt,
          gearRatioTelemetryState
        );
        if (refs.gearRatioValueEl) {
          refs.gearRatioValueEl.textContent = `${gearRatioTelemetryState.effectiveGearRatio.toFixed(2)}:1`;
        }
        if (refs.gearStressDispEl) {
          refs.gearStressDispEl.textContent = `${gearRatioTelemetryState.stressDisplacementRatio.toFixed(2)}x`;
        }
        if (refs.gearRegimeEl) {
          refs.gearRegimeEl.textContent = gearRatioTelemetryState.regimeLabel;
        }
        if (refs.gearStressBarEl) {
          const barRatio = clamp(gearRatioTelemetryState.stressDisplacementRatio / 4.2, 0.08, 1.0);
          refs.gearStressBarEl.style.transform = `scaleX(${barRatio.toFixed(3)})`;
        }
        if (refs.gearSunSvgEl) {
          refs.gearSunSvgEl.setAttribute(
            'transform',
            `rotate(${gearRatioTelemetryState.sunGearDeg.toFixed(1)} 8 9)`
          );
        }
        if (refs.gearPlanetSvgEl) {
          refs.gearPlanetSvgEl.setAttribute(
            'transform',
            `rotate(${gearRatioTelemetryState.planetGearDeg.toFixed(1)} 19 9)`
          );
        }
      }
      container.dataset.progress = progress.toFixed(3);
      container.dataset.cameraPreset = cameraPreset;
      container.dataset.character = forgeRig.getCharacter();
    };

    let inspectRenderMode: InspectRenderMode = 'normal';
    const inspectClayMat = new THREE.MeshStandardMaterial({
      color: 0x4b5360,
      roughness: 0.84,
      metalness: 0.06,
      envMapIntensity: 0.28,
    });
    const inspectSilMat = new THREE.MeshBasicMaterial({ color: 0x0b0e14 });
    const inspectClayBg = new THREE.Color('#1b2029');
    const inspectSilBg = new THREE.Color('#e5e7eb');
    const renderActiveFrame = () => {
      if (inspectRenderMode === 'normal') {
        if (composer) composer.render();
        else renderer.render(scene, camera);
        return;
      }
      const keep = new Set<THREE.Object3D>();
      let cur: THREE.Object3D | null = forgeRig.root;
      while (cur && cur !== scene) {
        keep.add(cur);
        cur = cur.parent;
      }
      const savedVis: [THREE.Object3D, boolean][] = [];
      const hideSiblings = (node: THREE.Object3D) => {
        for (const child of node.children) {
          if (child === forgeRig.root) continue;
          if (keep.has(child)) {
            hideSiblings(child);
            continue;
          }
          if ((child as THREE.Light).isLight) continue;
          savedVis.push([child, child.visible]);
          child.visible = false;
        }
      };
      hideSiblings(scene);
      const prevBg = scene.background;
      const prevFog = scene.fog;
      const prevOv = scene.overrideMaterial;
      const prevBgInt = scene.backgroundIntensity;
      scene.background = inspectRenderMode === 'clay' ? inspectClayBg : inspectSilBg;
      scene.backgroundIntensity = 1.0;
      scene.fog = null;
      scene.overrideMaterial = inspectRenderMode === 'clay' ? inspectClayMat : inspectSilMat;
      try {
        renderer.render(scene, camera);
      } finally {
        scene.overrideMaterial = prevOv;
        scene.fog = prevFog;
        scene.background = prevBg;
        scene.backgroundIntensity = prevBgInt;
        for (const [obj, vis] of savedVis) obj.visible = vis;
      }
    };

    forgeHandleRef.current = {
      selectInspectionPart: (id) => partInspector.select(id),
      isolateInspectionPart: (id) => partInspector.isolate(id),
      resetInspection: () => partInspector.reset(),
      setInspectRenderMode: (mode) => {
        inspectRenderMode = mode;
        container.dataset.inspectMode = mode;
      },
      getInspectionState: () => ({
        characterId: forgeRig.getCharacter(), progress, cameraPreset, ...partInspector.snapshot(),
      }),
      scrubTo: (nextP: number) => {
        clearStegoForgeAction(true);
        clearOctopusForgeAction(true);clearCrabForgeAction(true);clearFalconAction(true);clearRhinoAction(true);clearSharkAction(true);clearScorpionAction(true);clearBatAction(true);clearElephantAction(true);clearChameleonAction(true);clearJelly(true);clearTri(true);clearDragon(true);clearTiger(true);clearPanda(true);clearChimp(true);clearCroc(true);clearOp(true);clearBee(true);clearSuperion(true);clearDevastator(true);clearGrim(true);clearSilk(true);
        audio.unlock();
        abortScriptedModesIfNeeded();
        cancelXRayOnAction('scrub');
        targetProgress = null;
        jumpTimer = -1;
        meleeComboTimer = -1;
        cannonBlastTimer = -1;
        charSkillTimer = -1;
        activeSkillSpec = null;
        activeSkillKind = null;
        hitstopTimer = 0;
        swordActive = false;
        swordSlashPhase = 0;
        aaaVfx.clearAllTransientVfx();
        clearViewportParticlesAndWaves();
        optimusSakugaScratch.active = false;
        optimusSakugaScratch.chestWindowOpenRad = 0;
        constructInputScratch.active = false;
        constructInputScratch.optimusSakuga = null;
        skillConstructVfx.syncFrame(constructInputScratch, elapsedSec);
        groundSlamTimer = -1;
        jetpackBarrageTimer = -1;
        matrixOverloadTimer = -1;
        jetPlumeL.visible = false;
        jetPlumeR.visible = false;
        matrixBeamGroup.visible = false;
        const wasBelowLock = progress < 0.96;
        progress = clamp01(nextP);
        prevProgress = progress;
        truckSprintZ = 0.0;
        if (progress >= 0.85 && !labStateRef.current.mechaJetSkateCruise) {
          driveSpeedMps = 0.0;
        } else if (progress < 0.12) {
          const cm =
            FORGE_CHARACTER_ROSTER.find((c) => c.id === characterIdRef.current) ??
            FORGE_CHARACTER_ROSTER[0];
          driveSpeedMps = cm.altCruiseSpeedMps;
        }
        if (wasBelowLock && progress >= 0.985 && !phase3LockToastFired) {
          phase3LockToastFired = true;
          const cm =
            FORGE_CHARACTER_ROSTER.find((c) => c.id === characterIdRef.current) ??
            FORGE_CHARACTER_ROSTER[0];
          onTransformLockedRef.current?.(cm.name);
        } else if (progress < 0.85) {
          phase3LockToastFired = false;
        }
        if (progress > 0.01 && progress < 0.18) {
          emitSteamVentBurst(actorLaneX, 0, 4);
        }
        actorAnchor.position.set(actorLaneX, 0, truckSprintZ);
        flipPivotGroup.position.set(0, 0, 0);
        flipPivotGroup.rotation.set(0, 0, 0);
        forgeRig.root.position.set(0, 0, 0);
        forgeRig.update(progress, {
          wheelSpinRad,
          steerAngleRad,
          elapsedSec,
          walkPhaseRad,
          walkAmplitude,
          swordSlashPhase,
          cannonRecoil,
          cannonPitchDeg: cannonPitchRef.current,
          cannonYawDeg: cannonYawRef.current,
        });
        if (progress > 0.002 && progress < 0.998) {
          const curChar = characterIdRef.current;
          if (isInsectFiveCharacter(curChar)) {
            evaluateInsectFiveWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isAbyssalPackFiveCharacter(curChar)) {
            evaluateAbyssalPackWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isDeepSeaFiveCharacter(curChar)) {
            evaluateDeepSeaFiveWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isIconicFourAnimalCharacter(curChar)) {
            evaluateIconicAnimalWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (curChar!=='b_kangaroo'&&isWildFiveAnimalCharacter(curChar)) {
            evaluateWildFiveWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isNightmareHorrorCharacter(curChar)) {
            evaluateNightmareHorrorWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isArthropodAvianMarineCharacter(curChar)) {
            evaluateArthropodWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isJurassicTenCharacter(curChar)) {
            evaluateJurassicWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (curChar!=='b_tiger'&&curChar!=='b_panda'&&curChar!=='b_chimp'&&isMammalSevenCharacter(curChar)) {
            evaluateMammalWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else {
            evaluateClassicWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          }
          if (rigTrajScratch.active) {
            flipPivotGroup.position.set(
              rigTrajScratch.lateralShiftX,
              rigTrajScratch.liftY + rigTrajScratch.pivotY,
              rigTrajScratch.pivotZ + rigTrajScratch.forwardSurgeZ
            );
            flipPivotGroup.rotation.set(
              rigTrajScratch.pitchRad,
              rigTrajScratch.yawRad,
              rigTrajScratch.rollRad
            );
            forgeRig.root.position.set(0, -rigTrajScratch.pivotY, -rigTrajScratch.pivotZ);
          }
        }
        if (!userOrbiting) {
          refreshLiveHudMargins();
          const shot = evaluateForgeCameraShot(
            cameraPreset,
            progress,
            elapsedSec,
            actorLaneX,
            truckSprintZ,
            0
          );
          const isCloseup =
            cameraPreset === 'battlemask_closeup' || cameraPreset === 'matrix_closeup';
          let sPullZ = 0;
          let sLiftY = 0;
          let sShiftX = 0;
          if (labStateRef.current.safeViewportAutoFit && !isCloseup) {
            const liveT = forgeRig.getLiveTelemetry();
            const cW = Math.max(800, renderer.domElement.clientWidth || width);
            safeMarginsScratch.topRatio = cachedTopHudRatio;
            safeMarginsScratch.bottomRatio = cachedBottomHudRatio;
            safeMarginsScratch.rightRatio = labOpenRef.current ? 346 / cW : 0.0;
            computeSafeViewportCameraFraming(
              liveT.bboxMin.y,
              liveT.bboxMax.y,
              Math.max(1.2, liveT.bboxMax.x - liveT.bboxMin.x),
              Math.max(1.2, liveT.bboxMax.z - liveT.bboxMin.z),
              shot.fov,
              camera.aspect,
              safeMarginsScratch,
              safeCamOutScratch
            );
            sPullZ = safeCamOutScratch.extraPullbackDist;
            sLiftY = safeCamOutScratch.targetLiftY;
            sShiftX = safeCamOutScratch.targetShiftX;
          }
          const isStaticAlt = isStaticAnomalyCharacter(characterIdRef.current) && !isCloseup;
          const altBlendSnap = 1.0 - smoothstep(0.0, 0.55, progress);
          const staticPullZ = isStaticAlt ? 3.2 * altBlendSnap + 0.65 : 0;
          const staticLiftY = isStaticAlt ? 1.15 * altBlendSnap : 0;
          const vDx = shot.pos[0] - shot.target[0];
          const vDy = shot.pos[1] - shot.target[1];
          const vDz = shot.pos[2] - shot.target[2];
          const vLen = Math.hypot(vDx, vDy, vDz) || 1;
          const pScale = (vLen + sPullZ + staticPullZ) / vLen;
          controls.target.set(
            shot.target[0] + sShiftX,
            shot.target[1] + sLiftY + staticLiftY,
            shot.target[2]
          );
          camera.position.set(
            shot.target[0] + sShiftX + vDx * pScale,
            Math.max(0.34, shot.target[1] + sLiftY + staticLiftY + vDy * pScale),
            shot.target[2] + vDz * pScale
          );
          if (Math.abs(camera.fov - shot.fov) > 0.05) {
            camera.fov = shot.fov;
            camera.updateProjectionMatrix();
          }
          controls.update();
        }
        syncDomTelemetry(null);
        if (!isSoftwareGl) {
          renderedCharacterId = forgeRig.getCharacter();
          renderedFrameCount++;
          renderActiveFrame();
        }
      },
      setCharacter: (charId: CybertronCharacterId) => {
        partInspector.reset();
        if(charId==='sh_zhuque'||characterIdRef.current==='sh_zhuque'){
          clearZhu(true);heldKeys.clear();actorLaneX=truckSprintZ=actorYaw=0;driveSpeedMps=flightModeSurge01=0;
          flightModeRef.current=prevFlightModeFlag=false;container.dataset.flightMode='false';onChangeFlightModeRef.current?.(false);
          flipPivotGroup.position.set(0,0,0);flipPivotGroup.rotation.set(0,0,0);
        }
        if(charId==='j_pteranodon'||characterIdRef.current==='j_pteranodon'){
          clearPtera(true);heldKeys.clear();actorLaneX=truckSprintZ=actorYaw=0;driveSpeedMps=flightModeSurge01=0;
          flightModeRef.current=prevFlightModeFlag=false;container.dataset.flightMode='false';onChangeFlightModeRef.current?.(false);
        }
        if(charId==='j_allosaurus'||characterIdRef.current==='j_allosaurus'){
          clearAllo(true);heldKeys.clear();actorLaneX=truckSprintZ=actorYaw=0;driveSpeedMps=flightModeSurge01=0;
          flightModeRef.current=prevFlightModeFlag=false;container.dataset.flightMode='false';onChangeFlightModeRef.current?.(false);
        }
        if(charId==='j_dilophosaurus'||characterIdRef.current==='j_dilophosaurus'){
          clearDilo(true);heldKeys.clear();actorLaneX=truckSprintZ=actorYaw=0;driveSpeedMps=flightModeSurge01=0;
          flightModeRef.current=prevFlightModeFlag=false;container.dataset.flightMode='false';onChangeFlightModeRef.current?.(false);
        }
        if(charId==='j_parasaurolophus'||characterIdRef.current==='j_parasaurolophus'){
          clearPara(true);heldKeys.clear();actorLaneX=truckSprintZ=actorYaw=0;driveSpeedMps=flightModeSurge01=0;
          flightModeRef.current=prevFlightModeFlag=false;flightModeSurge01=0;container.dataset.flightMode='false';onChangeFlightModeRef.current?.(false);
        }
        if(charId==='j_ankylosaurus'||characterIdRef.current==='j_ankylosaurus'){
          clearAnkylo(true);heldKeys.clear();actorLaneX=truckSprintZ=actorYaw=0;driveSpeedMps=flightModeSurge01=0;
          pendingActionAfterTransform=null;flightModeRef.current=prevFlightModeFlag=false;
          container.dataset.flightMode='false';onChangeFlightModeRef.current?.(false);combatState.guardTimerSec=0;
          flipPivotGroup.position.set(0,0,0);flipPivotGroup.rotation.set(0,0,0);
        }
        if(charId==='j_spinosaurus'||characterIdRef.current==='j_spinosaurus'){
          clearSpino(true);heldKeys.clear();actorLaneX=truckSprintZ=actorYaw=0;driveSpeedMps=flightModeSurge01=0;
          pendingActionAfterTransform=null;flightModeRef.current=prevFlightModeFlag=false;
          container.dataset.flightMode='false';onChangeFlightModeRef.current?.(false);combatState.guardTimerSec=0;
          flipPivotGroup.position.set(0,0,0);flipPivotGroup.rotation.set(0,0,0);
        }
        if(charId==='j_velociraptor'||characterIdRef.current==='j_velociraptor'){
          clearRaptor(true);heldKeys.clear();actorLaneX=truckSprintZ=actorYaw=0;driveSpeedMps=flightModeSurge01=0;
          pendingActionAfterTransform=null;flightModeRef.current=prevFlightModeFlag=false;
          container.dataset.flightMode='false';onChangeFlightModeRef.current?.(false);combatState.guardTimerSec=0;
          flipPivotGroup.position.set(0,0,0);flipPivotGroup.rotation.set(0,0,0);
        }
        if(charId==='j_brachiosaurus'||characterIdRef.current==='j_brachiosaurus'){
          clearBrachio(true);heldKeys.clear();actorLaneX=truckSprintZ=actorYaw=0;
          driveSpeedMps=flightModeSurge01=0;pendingActionAfterTransform=null;
          flightModeRef.current=prevFlightModeFlag=false;container.dataset.flightMode='false';onChangeFlightModeRef.current?.(false);
          combatState.guardTimerSec=0;flipPivotGroup.position.set(0,0,0);flipPivotGroup.rotation.set(0,0,0);
        }
        if(charId==='j_stegosaurus'||characterIdRef.current==='j_stegosaurus'||charId==='b_rhino'||characterIdRef.current==='b_rhino'||charId==='b_shark'||characterIdRef.current==='b_shark'||charId==='b_scorpion'||characterIdRef.current==='b_scorpion'||charId==='b_bat'||characterIdRef.current==='b_bat'||charId==='b_elephant'||characterIdRef.current==='b_elephant'||characterIdRef.current==='b_chameleon'||charId==='m_jellyfish'||characterIdRef.current==='m_jellyfish'||charId==='j_triceratops'||characterIdRef.current==='j_triceratops'||charId==='i_dragonfly'||characterIdRef.current==='i_dragonfly'||(charId==='b_crocodile'||charId==='b_chimp')||characterIdRef.current==='b_chimp'||characterIdRef.current==='b_crocodile'||charId==='optimus'||characterIdRef.current==='optimus'||charId==='bumblebee'||characterIdRef.current==='bumblebee')pendingActionAfterTransform=null;
        clearStegoForgeAction(true);
        clearOctopusForgeAction(true);clearCrabForgeAction(true);clearFalconAction(true);clearRhinoAction(true);clearSharkAction(true);clearScorpionAction(true);clearBatAction(true);clearElephantAction(true);clearChameleonAction(true);clearJelly(true);clearTri(true);clearDragon(true);clearTiger(true);clearPanda(true);clearChimp(true);clearCroc(true);clearOp(true);clearBee(true);clearSuperion(true);clearDevastator(true);clearGrim(true);clearSilk(true);
        clearSignatureCombat(combatState);
        craneBattleLift=0;
        insectBattleFlight={lift:0,boost:0};
        signatureCast = null;
        signatureFlankUntil = signatureChargeUntil = 0;
        audio.unlock();
        abortScriptedModesIfNeeded();
        const changed = characterIdRef.current !== charId;
        if(changed&&combatState.active&&(combatState.duoTrial||charId==='optimus'||charId==='spider')){
          resetCombatArena(combatState,0,0,false,false,charId==='optimus'||charId==='spider'?charId:undefined);
          emitCombatHudIfChanged(true);
        }
        if(changed&&(charId==='b_kangaroo'||characterIdRef.current==='b_kangaroo'||charId==='b_tiger'||characterIdRef.current==='b_tiger'||charId==='b_panda'||characterIdRef.current==='b_panda'||charId==='spider'||characterIdRef.current==='spider'||charId==='grimlock'||characterIdRef.current==='grimlock'||characterIdRef.current==='m_octopus'||charId==='m_octopus'||characterIdRef.current==='m_crab'||charId==='m_crab'||charId==='cyber_falcon'||charId==='b_rhino'||charId==='b_shark'||charId==='b_scorpion'||charId==='b_bat'||charId==='b_elephant'||charId==='b_chameleon'||charId==='m_jellyfish'||characterIdRef.current==='m_jellyfish'||charId==='j_triceratops'||characterIdRef.current==='j_triceratops'||charId==='i_dragonfly'||characterIdRef.current==='i_dragonfly'||(charId==='b_crocodile'||charId==='b_chimp')||characterIdRef.current==='b_chimp'||characterIdRef.current==='b_crocodile'||charId==='optimus'||characterIdRef.current==='optimus'||charId==='bumblebee'||characterIdRef.current==='bumblebee'||charId==='superion'||characterIdRef.current==='superion'||charId==='devastator'||characterIdRef.current==='devastator')&&flightModeRef.current) {
          flightModeRef.current=false;prevFlightModeFlag=false;
          container.dataset.flightMode='false';onChangeFlightModeRef.current?.(false);
        }
        if(changed&&(charId==='b_kangaroo'||characterIdRef.current==='b_kangaroo'||charId==='b_tiger'||characterIdRef.current==='b_tiger'||charId==='b_panda'||characterIdRef.current==='b_panda')){
          heldKeys.clear();actorLaneX=truckSprintZ=actorYaw=0;driveSpeedMps=flightModeSurge01=0;
          combatState.guardTimerSec=0;flipPivotGroup.position.set(0,0,0);flipPivotGroup.rotation.set(0,0,0);
        }
        if(changed&&(charId==='b_kangaroo'||characterIdRef.current==='b_kangaroo'))clearRoo(true);
        const opChanged=changed&&(charId==='b_kangaroo'||characterIdRef.current==='b_kangaroo'||charId==='b_tiger'||characterIdRef.current==='b_tiger'||charId==='b_panda'||characterIdRef.current==='b_panda'||charId==='spider'||characterIdRef.current==='spider'||charId==='grimlock'||characterIdRef.current==='grimlock'||charId==='optimus'||characterIdRef.current==='optimus'||charId==='bumblebee'||characterIdRef.current==='bumblebee'||charId==='superion'||characterIdRef.current==='superion'||charId==='devastator'||characterIdRef.current==='devastator');
        if(opChanged){heldKeys.clear();actorLaneX=truckSprintZ=actorYaw=wheelSpinRad=0;driveSpeedMps=0;
          jumpTimer=meleeComboTimer=cannonBlastTimer=groundSlamTimer=jetpackBarrageTimer=matrixOverloadTimer=-1;
          swordActive=false;swordSlashPhase=0;swordTrailFade=0;trailPrimed=false;flightModeSurge01=0;
        }
        characterIdRef.current = charId;
        if(charId==='b_kangaroo'||charId==='b_tiger'||charId==='b_panda'||charId==='spider'||charId==='grimlock'||charId==='b_rhino'||charId==='b_shark'||charId==='b_scorpion'||charId==='b_bat'||charId==='b_elephant'||charId==='b_chameleon'||charId==='m_jellyfish'||charId==='j_triceratops'||charId==='i_dragonfly'||(charId==='b_crocodile'||charId==='b_chimp')||charId==='optimus'||charId==='bumblebee'||charId==='superion'||charId==='devastator')combatState.guardTimerSec=0;
        if(charId==='j_stegosaurus'&&flightModeRef.current&&(progress<.88||targetProgress!==null)){
          flightModeRef.current=false;prevFlightModeFlag=false;
          container.dataset.flightMode='false';
          onChangeFlightModeRef.current?.(false);
        }
        syncBiomeForCharacter(charId);
        if (isStaticAnomalyCharacter(charId) && !flightModeRef.current) {
          driveSpeedMps = 0.0;
          actorLaneX = 0.0;
          actorYaw = 0.0;
          truckSprintZ = 0.0;
        }
        aeroHydroVfx.resetTrails();
        forgeRig.setCharacter(charId);
        aaaVfx.clearAllTransientVfx();
        clearViewportParticlesAndWaves();
        groundSlamTimer = -1;
        charSkillTimer = -1;
        activeSkillSpec = null;
        activeSkillKind = null;
        optimusSakugaScratch.active = false;
        optimusSakugaScratch.chestWindowOpenRad = 0;
        constructInputScratch.active = false;
        constructInputScratch.optimusSakuga = null;
        skillConstructVfx.syncFrame(constructInputScratch, elapsedSec);
        forgeRig.update(progress, {
          wheelSpinRad,
          steerAngleRad,
          elapsedSec,
          walkPhaseRad,
          walkAmplitude,
          swordSlashPhase,
          cannonRecoil,
          cannonPitchDeg: cannonPitchRef.current,
          cannonYawDeg: cannonYawRef.current,
        });
        if (!userOrbiting) {
          refreshLiveHudMargins();
          const staticCamTime =
            isStaticAnomalyCharacter(charId) && !flightModeRef.current && cameraPreset !== 'bullet_time_orbit'
              ? 0
              : elapsedSec;
          const shot = evaluateForgeCameraShot(
            cameraPreset,
            progress,
            staticCamTime,
            actorLaneX,
            truckSprintZ,
            0
          );
          const isCloseup =
            cameraPreset === 'battlemask_closeup' || cameraPreset === 'matrix_closeup';
          let sPullZ = 0;
          let sLiftY = 0;
          let sShiftX = 0;
          if (labStateRef.current.safeViewportAutoFit && !isCloseup) {
            const liveT = forgeRig.getLiveTelemetry();
            const cW = Math.max(800, renderer.domElement.clientWidth || width);
            safeMarginsScratch.topRatio = cachedTopHudRatio;
            safeMarginsScratch.bottomRatio = cachedBottomHudRatio;
            safeMarginsScratch.rightRatio = labOpenRef.current ? 346 / cW : 0.0;
            computeSafeViewportCameraFraming(
              liveT.bboxMin.y,
              liveT.bboxMax.y,
              Math.max(1.2, liveT.bboxMax.x - liveT.bboxMin.x),
              Math.max(1.2, liveT.bboxMax.z - liveT.bboxMin.z),
              shot.fov,
              camera.aspect,
              safeMarginsScratch,
              safeCamOutScratch
            );
            sPullZ = safeCamOutScratch.extraPullbackDist;
            sLiftY = safeCamOutScratch.targetLiftY;
            sShiftX = safeCamOutScratch.targetShiftX;
          }
          const isStaticAlt = isStaticAnomalyCharacter(charId) && !isCloseup;
          const altBlendSnap = 1.0 - smoothstep(0.0, 0.55, progress);
          const staticPullZ = isStaticAlt ? 3.2 * altBlendSnap + 0.65 : 0;
          const staticLiftY = isStaticAlt ? 1.15 * altBlendSnap : 0;
          const vDx = shot.pos[0] - shot.target[0];
          const vDy = shot.pos[1] - shot.target[1];
          const vDz = shot.pos[2] - shot.target[2];
          const vLen = Math.hypot(vDx, vDy, vDz) || 1;
          const pScale = (vLen + sPullZ + staticPullZ) / vLen;
          controls.target.set(
            shot.target[0] + sShiftX,
            shot.target[1] + sLiftY + staticLiftY,
            shot.target[2]
          );
          camera.position.set(
            shot.target[0] + sShiftX + vDx * pScale,
            Math.max(0.34, shot.target[1] + sLiftY + staticLiftY + vDy * pScale),
            shot.target[2] + vDz * pScale
          );
          controls.update();
        }
        if (abyssalBiome.isActive()) {
          abyssalBiome.triggerCavitationBurst(actorLaneX, truckSprintZ, 24);
          abyssalBiome.update(0.016, elapsedSec, driveSpeedMps, actorLaneX, truckSprintZ);
        } else if (stratosphereBiome.isActive()) {
          stratosphereBiome.triggerSlipstreamBurst(actorLaneX, 2.4, truckSprintZ, 20);
          stratosphereBiome.update(0.016, elapsedSec, driveSpeedMps, actorLaneX, 2.4, truckSprintZ);
        } else {
          emitSparks(actorLaneX, 0.25, 0.2, 10, 1.4);
        }
        if (changed) {
          onChangeCharacterRef.current?.(charId);
        }
        {
          const labNow = labStateRef.current;
          horrorAudioConfigScratch.enabled = labNow.horrorAudioEnabled;
          horrorAudioConfigScratch.modeOverride = labNow.horrorAudioMode;
          horrorAudioConfigScratch.masterGain = labNow.horrorAudioGain;
          horrorAudioConfigScratch.modDepth = labNow.horrorAudioModDepth;
          horrorAudioConfigScratch.distortion = labNow.horrorAudioDistortion;
          audio.updateHorrorModulator(
            charId,
            elapsedSec,
            progress,
            labNow.anomalyBehaviorMode,
            labNow.anomalyBehaviorIntensity,
            horrorAudioConfigScratch
          );
        }
        syncDomTelemetry(null);
        if (!isSoftwareGl) {
          renderedCharacterId = forgeRig.getCharacter();
          renderedFrameCount++;
          renderActiveFrame();
        }
      },
      setCannonAim: (pitchDeg: number, yawDeg: number) => {
        const clampedPitch = clamp(pitchDeg, CANNON_PITCH_MIN_DEG, CANNON_PITCH_MAX_DEG);
        const clampedYaw = clamp(yawDeg, CANNON_YAW_MIN_DEG, CANNON_YAW_MAX_DEG);
        const changed =
          Math.abs(cannonPitchRef.current - clampedPitch) > 0.01 ||
          Math.abs(cannonYawRef.current - clampedYaw) > 0.01;
        cannonPitchRef.current = clampedPitch;
        cannonYawRef.current = clampedYaw;
        aimPreviewHoldTimer = 3.5;
        if (changed) {
          onChangeCannonAimRef.current?.(clampedPitch, clampedYaw);
        }
      },
      setCameraLockTarget: (locked: boolean) => {
        const wasLocked = cameraLockTargetRef.current;
        cameraLockTargetRef.current = locked;
        setCameraLockTargetState(locked);
        container.dataset.cameraLock = locked ? 'true' : 'false';
        if (locked) {
          userOrbiting = false;
          cameraTrauma = 0;
        }
        if (wasLocked !== locked) {
          onChangeCamLockRef.current?.(locked);
        }
      },
      setFlightMode: (enabled: boolean) => {
        if(characterIdRef.current==='sh_zhuque'){localZhuFlight(enabled);return;}
        if(characterIdRef.current==='j_pteranodon'){localPteraFlight(enabled);return;}
        if(characterIdRef.current==='j_allosaurus'){
          flightModeRef.current=prevFlightModeFlag=false;flightModeSurge01=0;container.dataset.flightMode='false';
          syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(false);
          if(enabled)showPilotHint('异特龙没有飞行；用脚步调靠近角');return;
        }
        if(characterIdRef.current==='j_dilophosaurus'){
          flightModeRef.current=prevFlightModeFlag=false;flightModeSurge01=0;container.dataset.flightMode='false';
          syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(false);
          if(enabled)showPilotHint('双冠龙没有飞行；用趾足换位');return;
        }
        if(characterIdRef.current==='j_parasaurolophus'){
          flightModeRef.current=prevFlightModeFlag=false;flightModeSurge01=0;container.dataset.flightMode='false';syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(false);if(enabled)showPilotHint('副栉龙只有地面承力；用 W/S 行走、A/D 调向');return;
        }
        if(characterIdRef.current==='j_ankylosaurus'){
          flightModeRef.current=prevFlightModeFlag=false;flightModeSurge01=0;container.dataset.flightMode='false';
          syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(false);
          if(enabled)showPilotHint('甲龙的承架只在地面起作用');return;
        }
        if(characterIdRef.current==='j_spinosaurus'){
          flightModeRef.current=prevFlightModeFlag=false;flightModeSurge01=0;container.dataset.flightMode='false';
          syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(false);
          if(enabled)showPilotHint('只演练地面铰链，不进入飞行或潜泳');
          return;
        }
        if(characterIdRef.current==='j_velociraptor'||characterIdRef.current==='j_brachiosaurus'){
          flightModeRef.current=prevFlightModeFlag=false;flightModeSurge01=0;container.dataset.flightMode='false';
          syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(false);
          if(enabled)showPilotHint(characterIdRef.current==='j_velociraptor'?'迅猛龙只走地面；W/S 前后、A/D 换向':'腕龙只在地面作战；W/S 柱步，J/G 调姿');
          return;
        }
        if(characterIdRef.current==='spider'){
          setSilkWalk(false);showPilotHint('W/S 直接八足行走，A/D 转向；无需开关','#deb4ff');return;
        }
        if(characterIdRef.current==='grimlock'){
          if(grimCast||targetProgress!==null){
            flightModeRef.current=prevFlightModeFlag;container.dataset.flightMode=String(prevFlightModeFlag);
            showPilotHint('等现有重心动作收住，再打开或关闭地面重踏','#ffae62');
            onChangeFlightModeRef.current?.(prevFlightModeFlag);return;
          }
          setGrimMarch(enabled);showPilotHint(enabled?'地面重踏 · 按前后或 W/S，左右调向':'收脚 · 钢锁不会升空','#ffae62');return;
        }
        if(characterIdRef.current==='devastator'){
          if(devCast||targetProgress!==null){
            flightModeRef.current=prevFlightModeFlag;container.dataset.flightMode=String(prevFlightModeFlag);
            showPilotHint('等工作臂收住，再接合地面传动');onChangeFlightModeRef.current?.(prevFlightModeFlag);return;
          }
          setDevTransmission(enabled);showPilotHint(enabled?'接入地面传动：前后 / W S，差动转向 / A D':'切断推进，履带惯性消散','#adf974');return;
        }
        if(characterIdRef.current==='superion'){
          if(suCast||targetProgress!==null){
            // React reflects the requested value to the ref before calling the
            // handle. Compare to the last accepted mode, not that request.
            flightModeRef.current=prevFlightModeFlag;container.dataset.flightMode=String(prevFlightModeFlag);
            showPilotHint('等待并机复位后切换巡航');onChangeFlightModeRef.current?.(prevFlightModeFlag);return;
          }
          setSuperionCruise(enabled);showPilotHint(enabled?'打开巡航：按住前进/W 或后退/S，再转向':'关闭巡航：回到低姿悬停，不强制触地','#86e9ff');return;
        }
        if(characterIdRef.current==='bumblebee'){
          if(beeAttack||targetProgress!==null){showPilotHint('先等脚步或轮胎收势');onChangeFlightModeRef.current?.(flightModeRef.current);return;}
          setBeeGroundRoute(enabled);showPilotHint(enabled?'地面控速：前后/W S，转向/A D':'取消推进，按实际刹车率慢下','#ffe27a');return;
        }
        if(characterIdRef.current==='optimus'){
          setOpRoute(false);showPilotHint('W/S 直接行进，A/D 转向；车轮或双足随形态响应','#ffd19a');return;
        }
        if(characterIdRef.current==='b_kangaroo'){setRooDrive(enabled);return;}
        if(characterIdRef.current==='b_tiger'){setTigerRoute(enabled);return;}
        if(characterIdRef.current==='b_panda'){pandaMarchToggle(enabled);return;}
        if(characterIdRef.current==='b_chimp'){
          if(chimpAction||targetProgress!==null){
            flightModeRef.current=prevFlightModeFlag;container.dataset.flightMode=String(prevFlightModeFlag);
            onChangeFlightModeRef.current?.(prevFlightModeFlag);showPilotHint('先等承臂收住，再接合地面换承');return;
          }
          setChimpMarch(enabled);showPilotHint(enabled?'指节换承 · 前后行走，左右转向':'收势 · 不升空','#d1c4a8');return;
        }
        if(characterIdRef.current==='b_crocodile'){
          if(crocAction||targetProgress!==null){showPilotHint('等重身放稳再打开低行');onChangeFlightModeRef.current?.(flightModeRef.current);return;}
          setCrocMarch(enabled);showPilotHint(enabled?'低行：前后选距，左右转巷':'退回低伏，保留短程惯性','#88ebc3');return;
        }
        if(characterIdRef.current==='i_dragonfly'){
          if(dragonAction||targetProgress!==null){showPilotHint('等四翼复位后再切主动巡航');onChangeFlightModeRef.current?.(flightModeRef.current);return;}
          setDragonCruise(enabled);showPilotHint(enabled?'前后给速／左右调线':'保留来速，缓慢回到四翼悬停','#7de8fb');return;
        }
        if(characterIdRef.current==='j_triceratops'){
          if(enabled&&(abyssalBiome.isActive()||stratosphereBiome.isActive()||triAction||targetProgress!==null)){
            showPilotHint('等脚与盾复位后开放地面列阵');onChangeFlightModeRef.current?.(flightModeRef.current);return;
          }
          setTriMarch(enabled);showPilotHint(enabled?'列阵移步 · 前后缩进，左右找门':'收回列阵，保持地面','#81d9ff');return;
        }
        if(characterIdRef.current==='m_jellyfish'){
          if(enabled&&(!abyssalBiome.isActive()||jellyAction||targetProgress!==null)){
            showPilotHint('开放脉游前先留在深海并合拢当前机构');onChangeFlightModeRef.current?.(flightModeRef.current);return;
          }
          setJellyCruise(enabled);showPilotHint(enabled?'开放伞脉巡游 · 有节律地进退':'停止主动收水，保留阻尼后的漂移','#7be7f7');return;
        }
        if(characterIdRef.current==='b_chameleon'){
          if(chameleonAction||targetProgress!==null){showPilotHint('等待对指足和机构归位');onChangeFlightModeRef.current?.(flightModeRef.current);return;}
          setChameleonCrawl(enabled);showPilotHint(enabled?'开放低走 · 前后选线，左右改变身体面对':'重新收足伏停','#65e8c7');return;
        }
        if(characterIdRef.current==='b_elephant'){
          if(elephantAction||targetProgress!==null){showPilotHint('机械柱还没归位');onChangeFlightModeRef.current?.(flightModeRef.current);return;}
          setElephantMarch(enabled);showPilotHint(enabled?'开放地面柱步 · 前进和后退调整自己的阵线':'收回主动柱步，原地恢复支撑','#8edbf8');return;
        }
        if(characterIdRef.current==='b_bat'){
          if(batAction||targetProgress!==null){showPilotHint('请等膜翼复位');onChangeFlightModeRef.current?.(flightModeRef.current);return;}
          setBatFlight(enabled);showPilotHint(enabled?'原位浮空仍在，开放正反向膜翼飞行':'恢复原位悬停，不会落地','#e5b5f7');return;
        }
        if(characterIdRef.current==='b_scorpion'){
          if(scorpionAction||targetProgress!==null){showPilotHint('先等地面动作或变形结束');onChangeFlightModeRef.current?.(flightModeRef.current);return;}
          setScorpionCrawl(enabled);showPilotHint(enabled?'地面交替步态 · W/S 推进，A/D 转体':'交替步态关闭，足端复位','#eeb66b');return;
        }
        if(characterIdRef.current==='b_shark'){
          if(sharkAction||targetProgress!==null||!abyssalBiome.isActive()){
            showPilotHint('等巨鲨动作结束并保持深海');onChangeFlightModeRef.current?.(flightModeRef.current);return;
          }
          setSharkSwimFlag(enabled);showPilotHint(enabled?'尾鳍推进 · 保持水下，前进／W，转向／A D':'松开尾鳍推进，滑行回中性');
          return;
        }
        if(characterIdRef.current==='b_rhino'){
          if(rhinoAction||targetProgress!==null){showPilotHint('等当前犀牛动作或变形完成');onChangeFlightModeRef.current?.(flightModeRef.current);return;}
          setRhinoMarchFlag(enabled);showPilotHint(enabled?'步履推进 · 按住前进／W，兽形可触发 T':'退出步履，逐步停止');
          return;
        }
        if(characterIdRef.current==='cyber_falcon'){
          if(enabled!==flightModeRef.current)startFalconAction(enabled?'launch':'recover');
          return;
        }
        if(characterIdRef.current==='m_crab'){
          const blocked=enabled&&(!abyssalBiome.isActive()||targetProgress!==null||crabForgeAction!==null||charSkillTimer>=0);
          if(blocked){onChangeFlightModeRef.current?.(flightModeRef.current);showPilotHint('请等帝王蟹当前动作收势');return;}
          if(enabled!==prevFlightModeFlag){
            crabTraverse.lock=0;
            flightModeRef.current=enabled;prevFlightModeFlag=enabled;
            container.dataset.flightMode=enabled?'true':'false';
            flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
            syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(enabled);
            showPilotHint(enabled?'底栖横移 · W/S 横走，A/D 转向':'底栖横移已退出');
          }
          return;
        }

        if(characterIdRef.current==='m_octopus'){
          const blocked=enabled&&(!abyssalBiome.isActive()||targetProgress!==null||octopusForgeAction!==null||charSkillTimer>=0);
          if(blocked){onChangeFlightModeRef.current?.(flightModeRef.current);showPilotHint('深海中完成当前动作后再巡游');return;}
          if(enabled!==prevFlightModeFlag){
            octopusSwim.pulse=0;
            flightModeRef.current=enabled;prevFlightModeFlag=enabled;
            container.dataset.flightMode=enabled?'true':'false';
            flightModeSurge01=0;stratosphereBiome.setFlightBoostIntensity(0);
            syncBiomeForCharacter(characterIdRef.current);onChangeFlightModeRef.current?.(enabled);
            showPilotHint(enabled?'虹吸深海巡游 · W 前进 / S 后退':'平稳回到中性浮力');
          }
          return;
        }

        if(characterIdRef.current==='j_stegosaurus'){
          if(enabled&&(progress<.88||targetProgress!==null||jumpTimer>=0||stegoForgeAction!==null)){
            flightModeRef.current=false;prevFlightModeFlag=false;
            container.dataset.flightMode='false';
            onChangeFlightModeRef.current?.(false);
            showPilotHint('先以人形站稳、等当前动作结束，再进入巡航');
            return;
          }
          if(enabled!==prevFlightModeFlag){
            clearStegoForgeAction();
            flightModeRef.current=enabled;prevFlightModeFlag=enabled;
            container.dataset.flightMode=enabled?'true':'false';
            flightModeSurge01=0;
            stratosphereBiome.setFlightBoostIntensity(0);
            syncBiomeForCharacter(characterIdRef.current);
            onChangeFlightModeRef.current?.(enabled);
            showPilotHint(enabled?'骨板展开 · 进入巡航':'收板降落 · 落地后可变形');
          }
          return;
        }

        if(enabled!==flightModeRef.current)clearStegoForgeAction();
        const wasEnabled = prevFlightModeFlag;
        flightModeRef.current = enabled;
        prevFlightModeFlag = enabled;
        container.dataset.flightMode = enabled ? 'true' : 'false';
        syncBiomeForCharacter(characterIdRef.current);
        if (enabled && !wasEnabled) {
          flightModeSurge01 = 1.0;
          stratosphereBiome.setFlightBoostIntensity(1.0);
          stratosphereBiome.triggerFlightModeEntryBurst(actorLaneX, 2.8, truckSprintZ);
          audio.unlock();
          audio.triggerJetpackBoost(1.25);
          if (!cameraLockTargetRef.current) {
            cameraTrauma = Math.max(cameraTrauma, 0.36);
          }
          stratosphereBiome.update(0.016, elapsedSec, 72.0, actorLaneX, 2.8, truckSprintZ);
        } else if (!enabled) {
          flightModeSurge01 = 0.0;
          insectBattleFlight.boost=0;
          stratosphereBiome.setFlightBoostIntensity(0.0);
        }
        if (enabled !== wasEnabled) {
          onChangeFlightModeRef.current?.(enabled);
        }
      },
      setFlightSkyTheme: (theme: AerialAtmosphereTheme | null) => {
        const prevTheme = flightSkyThemeRef.current;
        flightSkyThemeRef.current = theme;
        syncBiomeForCharacter(characterIdRef.current);
        if (flightModeRef.current && characterIdRef.current!=='j_stegosaurus'&&characterIdRef.current!=='m_octopus'&&characterIdRef.current!=='m_crab'&&characterIdRef.current!=='cyber_falcon'&&characterIdRef.current!=='b_rhino'&&characterIdRef.current!=='b_shark'&&characterIdRef.current!=='b_scorpion'&&characterIdRef.current!=='b_bat'&&characterIdRef.current!=='b_elephant'&&characterIdRef.current!=='b_chameleon'&&characterIdRef.current!=='m_jellyfish'&&characterIdRef.current!=='j_triceratops'&&characterIdRef.current!=='i_dragonfly'&&characterIdRef.current!=='b_crocodile'&&characterIdRef.current!=='b_kangaroo'&&characterIdRef.current!=='b_tiger'&&characterIdRef.current!=='b_panda' && theme && theme !== prevTheme) {
          flightModeSurge01 = Math.max(flightModeSurge01, 0.92);
          stratosphereBiome.setFlightBoostIntensity(flightModeSurge01);
          stratosphereBiome.triggerFlightModeEntryBurst(actorLaneX, 2.8, truckSprintZ);
          stratosphereBiome.update(0.016, elapsedSec, 76.0, actorLaneX, 2.8, truckSprintZ);
        }
      },
      holdFalconDirection:(dir,down)=>{
        if(!down){delete falconTouch[dir];return;}
        if(characterIdRef.current==='cyber_falcon'&&flightModeRef.current)falconTouch[dir]=true;
      },
      holdRhinoDirection:(dir,down,pointer)=>{
        if(!down||characterIdRef.current==='b_rhino'&&flightModeRef.current)
          setRhinoPointerHold(rhinoTouch,dir,pointer,down);
      },
      holdSpiderSilkDirection:(dir,down,pointer)=>{
        if(down&&characterIdRef.current!=='spider')return;
        if(down&&(dir==='left'||dir==='right'))silkSide=dir==='right'?1:-1;
        setRhinoPointerHold(silkTouch,dir,pointer,down);
      },
      holdRaptorDirection:(dir,down,pointer)=>{
        if(characterIdRef.current==='m_octopus'){setRhinoPointerHold(octopusTouch,dir,pointer,down);return;}
        if(characterIdRef.current==='m_crab'){setRhinoPointerHold(crabTouch,dir,pointer,down);return;}
        if(characterIdRef.current==='sh_zhuque'){
          if(down&&(dir==='left'||dir==='right'))zhuSide=dir==='right'?1:-1;
          setRhinoPointerHold(zhuTouch,dir,pointer,down);return;
        }
        if(characterIdRef.current==='j_pteranodon'){
          if(down&&(dir==='left'||dir==='right'))pteraSide=dir==='right'?1:-1;
          setRhinoPointerHold(pteraTouch,dir,pointer,down);return;
        }
        if(characterIdRef.current==='j_allosaurus'){
          if(down&&(dir==='left'||dir==='right'))alloSide=dir==='right'?1:-1;
          setRhinoPointerHold(alloTouch,dir,pointer,down);return;
        }
        if(characterIdRef.current==='j_dilophosaurus'){
          if(down&&(dir==='left'||dir==='right'))diloSide=dir==='right'?1:-1;
          setRhinoPointerHold(diloTouch,dir,pointer,down);return;
        }
        if(characterIdRef.current==='j_parasaurolophus'){
          if(down&&(dir==='left'||dir==='right'))paraSide=dir==='right'?1:-1;
          setRhinoPointerHold(paraTouch,dir,pointer,down);return;
        }
        if(characterIdRef.current==='j_ankylosaurus'){
          if(down&&(dir==='left'||dir==='right'))ankyloSide=dir==='right'?1:-1;
          setRhinoPointerHold(ankyloTouch,dir,pointer,down);return;
        }
        if(characterIdRef.current==='j_spinosaurus'){
          if(down&&(dir==='left'||dir==='right'))spinoSide=dir==='right'?1:-1;
          setRhinoPointerHold(spinoTouch,dir,pointer,down);return;
        }
        if(down&&characterIdRef.current!=='j_velociraptor')return;
        if(down&&(dir==='left'||dir==='right'))raptorSide=dir==='right'?1:-1;
        setRhinoPointerHold(raptorTouch,dir,pointer,down);
      },
      holdBrachiosaurusDirection:(dir,down,pointer)=>{
        if(down&&characterIdRef.current!=='j_brachiosaurus')return;
        if(down&&(dir==='left'||dir==='right'))brachioSide=dir==='right'?1:-1;
        setRhinoPointerHold(brachioTouch,dir,pointer,down);
      },
      holdSkyDragonDirection:(dir,down,pointer)=>{
        if(down&&characterIdRef.current!=='skydragon')return;
        if(down&&(dir==='left'||dir==='right'))skySide=dir==='right'?1:-1;
        setRhinoPointerHold(skyTouch,dir,pointer,down);
      },
      holdGrimlockDirection:(dir,down,pointer)=>{
        if(down&&characterIdRef.current!=='grimlock')return;
        if(down&&(dir==='left'||dir==='right'))grimSide=dir==='right'?1:-1;
        if(!down||flightModeRef.current)setRhinoPointerHold(grimTouch,dir,pointer,down);
      },
      holdDevastatorDirection:(dir,down,pointer)=>{
        if(down&&characterIdRef.current!=='devastator')return;
        if(down&&(dir==='left'||dir==='right'))devSide=dir==='right'?1:-1;
        if(!down||flightModeRef.current)setRhinoPointerHold(devTouch,dir,pointer,down);
      },
      holdSuperionDirection:(dir,down,pointer)=>{
        if(down&&characterIdRef.current!=='superion')return;
        if(down&&(dir==='left'||dir==='right'))suSide=dir==='right'?1:-1;
        if(!down||flightModeRef.current)setRhinoPointerHold(suTouch,dir,pointer,down);
      },
      holdBeeDirection:(dir,down,pointer)=>{
        if(down&&characterIdRef.current!=='bumblebee')return;
        if(down&&(dir==='left'||dir==='right'))beeSelected=dir==='right'?1:-1;
        if(!down||flightModeRef.current)setRhinoPointerHold(beeTouch,dir,pointer,down);
      },
      holdOptimusDirection:(dir,down,pointer)=>{
        if(down&&characterIdRef.current!=='optimus')return;
        if(down&&(dir==='left'||dir==='right'))opSide=dir==='right'?1:-1;
        setRhinoPointerHold(opTouch,dir,pointer,down);
      },
      holdRooDirection:(dir,down,pointer)=>{
        if(down&&characterIdRef.current!=='b_kangaroo')return;
        if(!down||flightModeRef.current)setRhinoPointerHold(rooTouch,dir,pointer,down);
        if(down&&(dir==='left'||dir==='right'))chooseRooSide(dir==='left'?-1:1);
      },
      holdTigerDirection:(dir,down,pointer)=>{
        if(down&&characterIdRef.current!=='b_tiger')return;
        if(down&&(dir==='left'||dir==='right'))chooseTigerLead(dir==='right'?1:-1);
        if(!down||flightModeRef.current)setRhinoPointerHold(tigerTouch,dir,pointer,down);
      },
      holdPandaDirection:(dir,down,pointer)=>{
        if(down&&characterIdRef.current!=='b_panda')return;
        if(down&&(dir==='left'||dir==='right'))pandaSelectSide(dir==='right'?1:-1);
        if(!down||flightModeRef.current)setRhinoPointerHold(pandaTouch,dir,pointer,down);
      },
      holdChimpDirection:(dir,down,pointer)=>{
        if(down&&characterIdRef.current!=='b_chimp')return;
        if(down&&(dir==='left'||dir==='right'))chimpSide=dir==='right'?1:-1;
        if(!down||flightModeRef.current)setRhinoPointerHold(chimpTouch,dir,pointer,down);
      },
      holdCrocDirection:(dir,down,pointer)=>{
        if(characterIdRef.current!=='b_crocodile'&&down)return;
        if(down&&(dir==='left'||dir==='right'))crocSide=dir==='right'?1:-1;
        if(!down||flightModeRef.current)setRhinoPointerHold(crocTouch,dir,pointer,down);
      },
      holdDragonDirection:(dir,down,pointer)=>{
        if(characterIdRef.current!=='i_dragonfly'&&down)return;
        if(down&&(dir==='left'||dir==='right'))dragonSide=dir==='right'?1:-1;
        if(!down||flightModeRef.current)setRhinoPointerHold(dragonTouch,dir,pointer,down);
      },
      holdTriDirection:(dir,down,pointer)=>{
        if(characterIdRef.current!=='j_triceratops'&&down)return;
        if(down&&(dir==='left'||dir==='right'))triSide=dir==='right'?1:-1;
        if(!down||flightModeRef.current)setRhinoPointerHold(triTouch,dir,pointer,down);
      },
      holdStegoDirection:(dir,down,pointer)=>{
        if(characterIdRef.current!=='j_stegosaurus'&&down)return;
        if(down&&(dir==='left'||dir==='right'))stegoLead=dir==='right'?1:-1;
        setRhinoPointerHold(stegoTouch,dir,pointer,down);
      },
      holdJellyDirection:(dir,down,pointer)=>{
        if(characterIdRef.current!=='m_jellyfish'&&down)return;
        if(down&&(dir==='left'||dir==='right'))jellySide=dir==='right'?1:-1;
        if(!down||flightModeRef.current)setRhinoPointerHold(jellyTouch,dir,pointer,down);
      },
      holdChameleonDirection:(dir,down,pointer)=>{
        if(characterIdRef.current!=='b_chameleon'&&down)return;
        if(down&&(dir==='left'||dir==='right'))chameleonSide=dir==='right'?1:-1;
        if(!down||flightModeRef.current)setRhinoPointerHold(chameleonTouch,dir,pointer,down);
      },
      holdElephantDirection:(dir,down,pointer)=>{
        if(characterIdRef.current!=='b_elephant'&&down)return;
        if(down&&(dir==='left'||dir==='right'))elephantSide=dir==='right'?1:-1;
        if(!down||flightModeRef.current)setRhinoPointerHold(elephantTouch,dir,pointer,down);
      },
      holdBatDirection:(dir,down,pointer)=>{
        if(characterIdRef.current!=='b_bat'&&down)return;
        if(down&&(dir==='left'||dir==='right'))batPreferredSide=dir==='right'?1:-1;
        if(!down||flightModeRef.current||dir==='left'||dir==='right')
          setRhinoPointerHold(batTouch,dir,pointer,down);
      },
      holdSharkDirection:(dir,down,pointer)=>{
        if(!down||characterIdRef.current==='b_shark'&&flightModeRef.current)
          setRhinoPointerHold(sharkTouch,dir,pointer,down);
        if(!down||characterIdRef.current==='b_scorpion'&&flightModeRef.current)
          setRhinoPointerHold(scorpionTouch,dir,pointer,down);
      },
      triggerFlightBoost: () => {
        if(startRoo('brake'))return;
        if(startTiger('brake'))return;
        if(startPanda('brake'))return;
        if(startZhu('gather'))return;
        if(startPtera('flare'))return;
        if(startAllo('retract'))return;
        if(startDilo('backstep'))return;
        if(startPara('backbeat'))return;
        if(startAnkylo('withdraw'))return;
        if(startSpino('recede'))return;
        if(startRaptor('retreat'))return;
        if(startBrachio('back'))return;
        if(startSky('slip'))return;
        if(startSilk('brake'))return;
        if(startGrim('backoff'))return;
        if(startDevastator('pivot'))return;
        if(startSuperion('surge'))return;
        if(characterIdRef.current==='bumblebee'){
          if(!flightModeRef.current){showPilotHint('先开地面动力 L，用 W 建立来速');return;}
          startBee('nitro');return;
        }
        if(characterIdRef.current==='optimus'){
          if(!flightModeRef.current){showPilotHint('先开启地面领路 L，再建立来速');return;}
          startOp('carry');return;
        }
        if(characterIdRef.current==='b_crocodile'){
          if(!flightModeRef.current||Math.abs(crocStride.speed)<.42){showPilotHint('B 只在已有低行来速时楔停');return;}
          startCroc('brace');return;
        }
        if(characterIdRef.current==='i_dragonfly'){
          if(dragonAction||targetProgress!==null||Math.hypot(dragonDrift.v,dragonDrift.side)<.40){
            showPilotHint('有实际来速才能反相急刹；松开推进后恢复');return;
          }
          startDragon('arrest');return;
        }
        if(characterIdRef.current==='j_triceratops'){
          if(!triAction&&targetProgress===null){
            const q=braceTri(triMarch,flightModeRef.current);
            showPilotHint(q===triMarch?'先列阵建立真实来速':'已压住窄门，地面制动、没有加速','#81d9ff');triMarch=q;
          }return;
        }
        if(characterIdRef.current==='m_jellyfish'){
          if(!jellyAction&&targetProgress===null){
            const axes=readFalconAxes(heldKeys,readRhinoPointers(jellyTouch),true);
            const q=coastJelly(jellyDrift,flightModeRef.current,axes.forward);
            showPilotHint(q===jellyDrift?'先脉游、再松开前后键，来速可延长松伞漂行':'已松伞延长漂行，只保留原有来速','#7be7f7');jellyDrift=q;
          }return;
        }
        if(characterIdRef.current==='b_chameleon'){
          if(!chameleonAction&&targetProgress===null){
            const next=sidleChameleon(chameleonWalk,flightModeRef.current,chameleonSide);
            showPilotHint(next===chameleonWalk?'先用 L 和前进带起来速，再约定侧行':'保持前后键 · 短时转为选侧低走，朝向不变','#65e8c7');
            chameleonWalk=next;
          }return;
        }
        if(characterIdRef.current==='b_elephant'){
          if(!elephantAction&&targetProgress===null){
            const next=shiftElephantMarch(elephantMarch,flightModeRef.current);
            showPilotHint(next===elephantMarch?'先用 L 建立柱步来速':'转入短程贴地接近，步幅收紧、不加速','#8edbf8');
            elephantMarch=next;
          }return;
        }
        if(characterIdRef.current==='b_bat'){
          if(!batAction&&targetProgress===null){
            const {forward}=readFalconAxes(heldKeys,readRhinoPointers(batTouch),true),next=holdBatGlide(batDrift,flightModeRef.current,forward);
            showPilotHint(next!==batDrift?'抻开膜翼 · 不再拍翼，沿来速下滑':'先飞行，松开前进后立刻点滑翔','#e5b5f7');
            batDrift=next;
          }
          return;
        }
        if(characterIdRef.current==='b_scorpion'){
          if(!scorpionAction&&targetProgress===null){const next=swapScorpionDiagonal(scorpionGait,flightModeRef.current);
            if(next!==scorpionGait){scorpionGait=next;showPilotHint('收侧甲 · 行进中交换两组对角足','#eeb66b');}}
          return;
        }
        if(characterIdRef.current==='b_shark'){
          if(sharkAction)return;
          const {forward}=readFalconAxes(heldKeys,readRhinoPointers(sharkTouch),true);
          const next=pumpSharkTail(sharkSwim,flightModeRef.current,forward);
          showPilotHint(next!==sharkSwim?'尾桨加压 · 两段尾摆带动实际推进':'先在水下巡游，保持前进并建立速度');
          sharkSwim=next;return;
        }
        if(characterIdRef.current==='b_rhino'){
          const next=brakeRhinoDrive(rhinoDrive);
          if(!rhinoAction&&flightModeRef.current&&next!==rhinoDrive){rhinoDrive=next;showPilotHint('拖闸制动 · 收低双侧甲');}
          else showPilotHint('B 仅在步履推进时减速');
          return;
        }
        if(characterIdRef.current==='cyber_falcon'){
          if(falconAction)return;
          const {forward}=readFalconAxes(heldKeys,falconTouch,true);
          const next=boostFalconCruise(falconCruise,flightModeRef.current,forward);
          if(next!==falconCruise)showPilotHint('收尾翼加速 · 持续有限');else if(forward<=0)showPilotHint('保持巡航，先按住前进 / W');
          falconCruise=next;return;
        }
        if(characterIdRef.current==='m_crab'){
          const next=lockCrabTraverse(crabTraverse,flightModeRef.current&&abyssalBiome.isActive()&&charSkillTimer<0);
          showPilotHint(next!==crabTraverse?'收甲铰锁 · 停止横移':'横移中才可铰锁制动');
          crabTraverse=next;return;
        }

        if(characterIdRef.current==='m_octopus'){
          const throttle=Number(heldKeys.has('KeyW')||heldKeys.has('ArrowUp'))-Number(heldKeys.has('KeyS')||heldKeys.has('ArrowDown'));
          const next=pulseOctopusSwim(octopusSwim,flightModeRef.current&&abyssalBiome.isActive()&&charSkillTimer<0,throttle);
          if(next!==octopusSwim)showPilotHint('虹吸垂直排水 · 巡游上浮脉冲');
          else if(throttle!==0)showPilotHint('先松开前后键，再用浮力脉冲');
          octopusSwim=next;
          return;
        }

        if(characterIdRef.current==='j_stegosaurus'){
          if(stegoTravelZ>=11.96){
            showPilotHint('已到巡航边界，按 S 后退后再加速');
            return;
          }
          const next=boostStegoFlight(stegoFlight,flightModeRef.current&&progress>=.88);
          if(next!==stegoFlight)showPilotHint('扫掠骨板 · 加速滑翔');
          stegoFlight=next;
          return;
        }

        if (!flightModeRef.current && !stratosphereBiome.isActive()) return;
        if (combatState.active&&flightModeRef.current&&progress<.25&&pilotKit()==='i_hornet')
          insectBattleFlight.boost=HORNET_BOOST_SECONDS;
        flightModeSurge01 = 1.0;
        stratosphereBiome.setFlightBoostIntensity(1.0);
        stratosphereBiome.triggerFlightModeEntryBurst(actorLaneX, 2.8, truckSprintZ);
        audio.unlock();
        audio.triggerJetpackBoost(1.38);
        if (!cameraLockTargetRef.current) {
          cameraTrauma = Math.max(cameraTrauma, 0.38);
        }
        stratosphereBiome.update(0.016, elapsedSec, 86.0, actorLaneX, 2.8, truckSprintZ);
      },
      setCombatMode: (enabled: boolean) => {
        if(enabled!==combatState.active){
          if(characterIdRef.current==='b_kangaroo'){clearRoo();rooSeat=undefined;rooDemo=[];}
          if(characterIdRef.current==='b_tiger'){clearTiger();tigerLoad=undefined;tigerDemo=[];}
          if(characterIdRef.current==='b_panda'){clearPanda();pandaGrip=undefined;pandaDemo=[];}
          clearSky();clearBrachio();clearRaptor();clearSpino();clearAnkylo();clearPara();clearDilo();clearAllo();clearPtera();clearZhu();
          clearStegoForgeAction(true,true);clearOctopusForgeAction(true);clearCrabForgeAction(true);clearFalconAction(true);clearRhinoAction(true);clearSharkAction(true);clearScorpionAction(true);clearBatAction(true);clearElephantAction(true,true);clearChameleonAction(true,true);clearJelly(true,true);clearTri(true,true);clearDragon(true,true);clearChimp(true);clearCroc(true,true);clearOp(true,true);clearBee(true,true);clearSuperion(true,true);clearDevastator(true,true);clearGrim(true,true);clearSilk(true,true);
          if(characterIdRef.current==='m_octopus'||characterIdRef.current==='m_crab'){stopRoleCruiseForCinematic();truckSprintZ=0;}
        }
        signatureCast = null;
        signatureFlankUntil = signatureChargeUntil = 0;
        const wasActive = combatState.active;
        combatModeRef.current = enabled;
        container.dataset.combatMode = enabled ? 'true' : 'false';
        if (enabled && !wasActive) {
          abortScriptedModesIfNeeded();
          progress = characterIdRef.current==='sh_zhuque'?zhuMatchForm(progress):(characterIdRef.current==='j_pteranodon'||characterIdRef.current==='j_allosaurus'||characterIdRef.current==='j_dilophosaurus'||characterIdRef.current==='j_parasaurolophus'||characterIdRef.current==='j_ankylosaurus'||characterIdRef.current==='j_spinosaurus'||characterIdRef.current==='j_velociraptor'||characterIdRef.current==='j_brachiosaurus'||characterIdRef.current==='skydragon'||characterIdRef.current==='m_octopus'||characterIdRef.current==='m_crab'||characterIdRef.current==='b_scorpion'||characterIdRef.current==='b_bat'||characterIdRef.current==='b_elephant'||characterIdRef.current==='b_chameleon'||characterIdRef.current==='m_jellyfish'||characterIdRef.current==='j_triceratops'||characterIdRef.current==='i_dragonfly'||characterIdRef.current==='b_chimp'||characterIdRef.current==='b_crocodile'||characterIdRef.current==='optimus'||characterIdRef.current==='bumblebee'||characterIdRef.current==='superion'||characterIdRef.current==='devastator'||characterIdRef.current==='grimlock'||characterIdRef.current==='spider')&&progress<.5?0:1.0;
          targetProgress = null;
          resetCombatArena(
            combatState,
            actorLaneX,
            truckSprintZ,
            stratosphereBiome.isActive(),
            pilotKit()==='j_stegosaurus',
            characterIdRef.current==='optimus'||characterIdRef.current==='spider'?characterIdRef.current:undefined
          );
          combatRig.syncFromState(combatState, elapsedSec, actorLaneX, 0, truckSprintZ);
          audio.unlock();
          audio.triggerTitaniumProbePing();
          emitCombatHudIfChanged(true);
        } else if (!enabled && wasActive) {
          combatState.active = false;
          combatState.drones = [];
          combatState.bolts = [];
          combatState.explosions = [];
          combatRig.syncFromState(combatState, elapsedSec, actorLaneX, 0, truckSprintZ);
          emitCombatHudIfChanged(true);
        }
        if (enabled !== wasActive) {
          onChangeCombatModeRef.current?.(enabled);
        }
      },
      cycleCombatTarget: () => {
        if (!combatState.active) return;
        cycleLockedTarget(combatState);
        audio.unlock();
        audio.triggerTitaniumProbePing();
        emitCombatHudIfChanged(true);
      },
      selectCombatTargetPart: (partId: CombatPartId) => {
        setTargetFocusPart(combatState, partId);
        audio.unlock();
        audio.triggerTitaniumProbePing();
        emitCombatHudIfChanged(true);
      },
      fireLockedIonCannon: () => {
        if(startZhu('peck'))return;
        if(startPtera('peck'))return;
        if(startAllo('jab'))return;
        if(startDilo('jab'))return;
        if(startPara('nudge'))return;
        if(startAnkylo('brace'))return;
        if(startSpino('snap'))return;
        if(startRaptor('low'))return;
        if(startBrachio('bump'))return;
        if(startSky('breath'))return;
        if(startSilk('stake'))return;
        if(startGrim('breath'))return;
        if(startDevastator('lever'))return;
        if(startSuperion('pulse'))return;
        if(startBee('shot'))return;
        if(startOp('packet'))return;
        if(startRoo('push'))return;
        if(startTiger('tap'))return;
        if(startPanda('touch'))return;
        if(startChimp('pulse'))return;
        if(startCroc('gauntlet',true))return;
        if(startDragon('lance',true))return;
        if(startTri('borer',true))return;
        if(startJelly('cradle',true))return;
        if(startChameleonAction('pin',true))return;
        if(startElephantAction('catch',true))return;
        if(startBatAction('orb',true))return;
        if(startScorpionAction('needleLock',true))return;
        if(startSharkAction('gauntlet',true))return;
        if(startRhinoAction('vulcan',true))return;
        if(startFalconAction('survey',true))return;
        if(startCrabForgeAction('pins',true))return;
        if(startOctopusForgeAction('pressure',true))return;
        if(startStegoForgeAction('rail',true))return;
        if (!combatState.active) {
          forgeHandleRef.current?.triggerIonCannon();
          return;
        }
        abortScriptedModesIfNeeded();
        if (progress < 0.85) {
          progress = 1.0;
          targetProgress = null;
        }
        forgeRig.getIonCannonMuzzleWorld(muzzleWorldScratch);
        const lockAim = computeLockOnAimSolution(
          combatState,
          [muzzleWorldScratch.x, muzzleWorldScratch.y, muzzleWorldScratch.z],
          actorYaw,
          CANNON_PITCH_MIN_DEG,
          CANNON_PITCH_MAX_DEG,
          CANNON_YAW_MIN_DEG,
          CANNON_YAW_MAX_DEG
        );
        if (lockAim) {
          cannonPitchRef.current = lockAim.pitchDeg;
          cannonYawRef.current = lockAim.yawDeg;
          onChangeCannonAimRef.current?.(lockAim.pitchDeg, lockAim.yawDeg);
        }
        startChargedIonCannonNow();
      },
      triggerCombatGuard: () => {
        if(startSilk('nest')||startOp('shelter'))return;
        if(startRoo('guard'))return;
        if(startTiger('cover'))return;
        if(startPanda('tuck'))return;
        if(startZhu('screen'))return;
        if(startPtera('cover'))return;
        if(startAllo('cover'))return;
        if(startDilo('screen'))return;
        if(startPara('muffle'))return;
        if(startAnkylo('cover'))return;
        if(startSpino('fold'))return;
        if(startRaptor('tuck'))return;
        if(startBrachio('brace'))return;
        if(startSky('fold'))return;
        if (!combatState.active) return;
        if(startGrim('tuck'))return;
        if(startDevastator('ballast'))return;
        if(startSuperion('reserve'))return;
        if(startBee('duck'))return;
        if(startChimp('tuck'))return;
        if(startCroc('shoulder'))return;
        if(startDragon('guard'))return;
        if(startTri('plate'))return;
        if(startJelly('retrieve'))return;
        if(startChameleonAction('prism'))return;
        if(startElephantAction('shield'))return;
        if(startBatAction('tuck'))return;
        if(startScorpionAction('roof'))return;
        if(startSharkAction('keel'))return;
        if(startRhinoAction('outrigger'))return;
        if(startFalconAction('brake'))return;
        if(startCrabForgeAction('shutter'))return;
        if(startOctopusForgeAction('slip'))return;
        if(startStegoForgeAction('buckler'))return;
        triggerCombatGuard(combatState);
        audio.unlock();
        audio.triggerTitaniumProbePing();
        emitCombatHudIfChanged(true);
      },
      triggerCombatOverdrive: () => {
        if(startZhu('crown'))return;
        if(startPtera('finale'))return;
        if(startAllo('finish'))return;
        if(startDilo('finale'))return;
        if(startPara('counterpoint'))return;
        if(startAnkylo('double'))return;
        if(startSpino('flood'))return;
        if(startRaptor('exchange'))return;
        if(startBrachio('indexed'))return;
        if(startSky('converge'))return;
        if(startSilk('nip'))return;
        if(startGrim('pincer'))return;
        if(startDevastator('roller'))return;
        if(startSuperion('pincer'))return;
        if(startBee('rise'))return;
        if(startOp('clearance'))return;
        if(startRoo('tandem'))return;
        if(startTiger('cross'))return;
        if(startPanda('exchange'))return;
        if(startChimp('double'))return;
        if(startCroc('vise'))return;
        if(startDragon('lock'))return;
        if(startTri('pass'))return;
        if(startJelly('ladder'))return;
        if(startChameleonAction('split'))return;
        if(startElephantAction('close'))return;
        if(startBatAction('cocoon'))return;
        if(startScorpionAction('rebound'))return;
        if(startSharkAction('weir'))return;
        if(startRhinoAction('siege'))return;
        if(startFalconAction('wake'))return;
        if(characterIdRef.current==='m_crab'){
          if(combatState.active)startCrabForgeAction('breakwater');
          return;
        }
        if(characterIdRef.current==='m_octopus'){
          if(combatState.active)startOctopusForgeAction('gyre');
          return;
        }
        if(combatState.active&&startStegoForgeAction('lattice'))return;
        if (!combatState.active) {
          forgeHandleRef.current?.triggerUltimateSkill();
          return;
        }
        const liftY = stratosphereBiome.isActive() ? 1.6 : 0;
        const res = triggerCombatOverdriveBurst(combatState, [
          actorLaneX,
          liftY + 2.5,
          truckSprintZ,
        ]);
        if (res.fired) {
          aaaVfx.triggerPlasmaDetonationAt(actorLaneX, liftY + 1.4, truckSprintZ + 2.8, 1.55);
          audio.unlock();
          audio.triggerHeavyImpact(1.45);
          if (!cameraLockTargetRef.current) {
            cameraTrauma = Math.max(cameraTrauma, 0.72);
          }
          forgeHandleRef.current?.triggerUltimateSkill();
          combatRig.syncFromState(combatState, elapsedSec, actorLaneX, liftY, truckSprintZ, camera);
          emitCombatHudIfChanged(true);
        }
      },
      resetCombatEncounter: () => {
        clearAnkylo();
        clearPara();
        clearDilo();clearAllo();clearPtera();clearZhu();
        clearSpino();
        clearRaptor();
        clearBrachio();
        clearStegoForgeAction(true,true);
        clearOctopusForgeAction(true);clearCrabForgeAction(true);clearFalconAction(true);clearRhinoAction(true);clearSharkAction(true);clearScorpionAction(true);clearBatAction(true);clearElephantAction(true,true);clearChameleonAction(true,true);clearJelly(true,true);clearTri(true,true);clearDragon(true,true);clearChimp(true);clearCroc(true,true);clearOp(true,true);clearBee(true,true);clearSuperion(true,true);clearDevastator(true,true);clearGrim(true,true);clearSilk(true,true);
        signatureCast = null;
        signatureFlankUntil = signatureChargeUntil = 0;
        if (!combatState.active) return;
        resetCombatArena(
          combatState,
          actorLaneX,
          truckSprintZ,
          stratosphereBiome.isActive(),
          pilotKit()==='j_stegosaurus',
          characterIdRef.current==='optimus'||characterIdRef.current==='spider'?characterIdRef.current:undefined
        );
        combatRig.syncFromState(combatState, elapsedSec, actorLaneX, 0, truckSprintZ);
        emitCombatHudIfChanged(true);
      },
      triggerTransform: () => {
        if((characterIdRef.current==='optimus'||characterIdRef.current==='spider')&&targetProgress!==null){
          targetProgress=targetProgress===1?0:1;pendingActionAfterTransform=null;
          showPilotHint('变形反向 · 保持当前总成位置');return;
        }
        if(characterIdRef.current==='sh_zhuque'){
          if(zhuCast||zhuDrive.wing==='settle'||targetProgress!==null){showPilotHint('收翎稳定后再换形');return;}
          clearZhu();
        }
        if(characterIdRef.current==='j_pteranodon'){
          if(pteraDrive.mode==='launch'||pteraDrive.mode==='land'||pteraCast||targetProgress!==null){showPilotHint('离开起落过渡并收住动作后换形');return;}
          clearPtera();
        }
        if(characterIdRef.current==='j_allosaurus'){
          if(alloCast||Math.abs(alloDrive.speed)>.32||targetProgress!==null){showPilotHint('先收口稳住双脚，再换形');return;}
          clearAllo();
        }
        if(characterIdRef.current==='j_dilophosaurus'){
          if(diloCast||Math.abs(diloDrive.speed)>.32||targetProgress!==null){showPilotHint('先把趾足踏稳再换形');return;}
          clearDilo();
        }
        if(characterIdRef.current==='j_parasaurolophus'){
          if(paraCast||Math.abs(paraDrive.speed)>.27||targetProgress!==null){showPilotHint('先把四足或双靴放稳再换形');return;}
          clearPara();
        }
        if(characterIdRef.current==='j_ankylosaurus'){
          if(ankyloCast||Math.abs(ankyloDrive.speed)>.25||targetProgress!==null){showPilotHint('先放稳支承，再切换承架');return;}
          clearAnkylo();
        }
        if(characterIdRef.current==='j_spinosaurus'){
          if(spinoCast||Math.abs(spinoDrive.v)>.29||targetProgress!==null){showPilotHint('等双鞋落定再折架');return;}
          clearSpino();
        }
        if(characterIdRef.current==='j_velociraptor'){
          if(raptorCast||Math.abs(raptorDrive.v)>.32||targetProgress!==null){
            showPilotHint('先停住两趾，再变形');return;
          }
          clearRaptor();
        }
        if(characterIdRef.current==='j_brachiosaurus'){
          if(brachioAction||Math.abs(brachioDrive.speed)>.22||targetProgress!==null){
            showPilotHint('先停步落锄，再切换腕龙形态');return;
          }
          clearBrachio();
        }
        if(characterIdRef.current==='spider'){
          if(silkCast||targetProgress!==null){
            showPilotHint('攻击收势后可变形','#deb4ff');return;
          }
          clearSilk(true,true,true);setSilkWalk(false);
        }
        if(characterIdRef.current==='grimlock'){
          if(grimCast||flightModeRef.current||Math.abs(grimDrive.v)>.22||Math.abs(grimDrive.r)>.22||targetProgress!==null){
            showPilotHint('先关地面重踏并站稳，再切换钢锁形态','#ffae62');return;
          }
          clearGrim(true,true);
        }
        if(characterIdRef.current==='devastator'){
          if(devCast||flightModeRef.current||Math.abs(devDrive.speed)>.20||Math.abs(devDrive.turnSpeed)>.20||targetProgress!==null){
            showPilotHint('关掉传动，工作臂和支撑都停稳再变形');return;
          }
          clearDevastator(true,true);
        }
        if(characterIdRef.current==='superion'){
          if(suCast||flightModeRef.current||suY>.25||Math.abs(suDrive.v)>.24||targetProgress!==null){
            showPilotHint('先撤出巡航并回到近地悬停，再切换并机结构');return;
          }
          clearSuperion(true,true);
        }
        if(characterIdRef.current==='bumblebee'){
          if(flightModeRef.current||targetProgress!==null||beeAttack||Math.abs(beeDriver.speed)>.26||Math.abs(beeDriver.lateral)>.20){
            showPilotHint('先关动力，等车轮/支撑脚平稳再变形');return;
          }
          clearBee(true,true);
        }
        if(characterIdRef.current==='optimus'){
          if(targetProgress!==null||opAction){
            showPilotHint('攻击收势后可变形');return;
          }
          clearOp(true,true,true);setOpRoute(false);
        }
        if(characterIdRef.current==='b_kangaroo'){
          if(flightModeRef.current||targetProgress!==null||rooCast||Math.abs(rooDrive.net)>.19||(rooLast?.rootLift??0)>.064){
            showPilotHint('关闭袋鼠步态、等双足真实落定后才变形','#ee6958');return;
          }
          rooSeat=undefined;rooTouch={};
        }
        if(characterIdRef.current==='b_tiger'){
          if(flightModeRef.current||targetProgress!==null||tigerCast||Math.abs(tigerDrive.net)>.23){
            showPilotHint('关潜步、放下虎爪再变形','#f4a45e');return;
          }
          tigerLoad=undefined;tigerTouch={};
        }
        if(characterIdRef.current==='b_panda'){
          if(flightModeRef.current||targetProgress!==null||pandaAction||Math.abs(pandaStride.speed)>.23){
            showPilotHint('停步，把竹杆收稳再变形','#58cfac');return;
          }
          pandaGrip=undefined;pandaTouch={};
        }
        if(characterIdRef.current==='b_chimp'){
          if(flightModeRef.current||targetProgress!==null||chimpAction||Math.abs(chimpMarch.v)>.23){
            showPilotHint('关换承、等四肢停稳再变形','#d1c4a8');return;
          }
          chimpLoad=undefined;chimpBias=[0,0,0,0];chimpTouch={};
        }
        if(characterIdRef.current==='b_crocodile'&&(flightModeRef.current||targetProgress!==null||!!crocAction||!!crocNativeGrip(combatState,crocClock)||Math.abs(crocStride.speed)>.24)){
          showPilotHint('关低行、松颚，并等脚稳后再变形');return;
        }
        if(characterIdRef.current==='b_crocodile'){
          trackCrocTraffic(combatState,0,true);crocPlants=null;crocBias=[0,0,0,0];crocProbeAt=0;crocTouch={};
        }

        if(characterIdRef.current==='i_dragonfly'&&(flightModeRef.current||targetProgress!==null||!!dragonAction||Math.hypot(dragonDrift.v,dragonDrift.side)>.28)){
          showPilotHint('停止主动给速，等四翼稳定悬停再变形');return;
        }
        if(characterIdRef.current==='j_triceratops'&&(flightModeRef.current||triAction||Math.abs(triMarch.speed)>.23)){
          showPilotHint('退出列阵，等支撑足与角盾静止，再切形态');return;
        }
        if(characterIdRef.current==='m_jellyfish'&&(flightModeRef.current||jellyAction||Math.abs(jellyDrift.speed)>.26)){
          showPilotHint('关闭脉游并等裙丝回稳，再切换悬浮形态');return;
        }
        if(characterIdRef.current==='b_chameleon'&&(flightModeRef.current||chameleonAction||Math.hypot(chameleonWalk.forward,chameleonWalk.side)>.28)){
          showPilotHint('停止低走并等当前动作结束再切变色龙形态');return;
        }
        if(characterIdRef.current==='b_elephant'&&(flightModeRef.current||elephantAction||Math.abs(elephantMarch.speed)>.3)){
          showPilotHint('先停住柱步并等当前架势收回再变形');return;
        }
        if(characterIdRef.current==='b_bat'&&(flightModeRef.current||batAction||Math.abs(batDrift.speed)>.37)){
          showPilotHint('先退出飞行控速并悬停，再切形态');return;
        }
        if(characterIdRef.current==='b_scorpion'&&(flightModeRef.current||scorpionAction||Math.abs(scorpionGait.speed)>.18)){
          showPilotHint('先退出交替步态并停稳，再切换形态');return;
        }
        if(characterIdRef.current==='b_shark'&&(flightModeRef.current||sharkAction||Math.abs(sharkSwim.speed)>.27)){
          showPilotHint('停止尾鳍推进并滑定，再切换形态');return;
        }
        if(characterIdRef.current==='b_rhino'&&(flightModeRef.current||rhinoAction||Math.abs(rhinoDrive.speed)>.15)){
          showPilotHint('退出步履并停稳，再转换犀牛形态');return;
        }
        if(characterIdRef.current==='cyber_falcon'&&(flightModeRef.current||falconAction)){
          showPilotHint('先落台，再转换猎鹰形态');return;
        }
        if(characterIdRef.current==='m_crab'&&(flightModeRef.current||crabTraverse.load>.08)){
          showPilotHint('退出横移并解开铰锁后再变形');return;
        }
        clearCrabForgeAction();

        if(characterIdRef.current==='m_octopus'&&(flightModeRef.current||octopusSwim.lift>.08)){
          showPilotHint('先退出深海巡游并稳定浮力，再切换章鱼形态');return;
        }
        clearOctopusForgeAction();

        if(characterIdRef.current==='j_stegosaurus'&&(flightModeRef.current||stegoFlight.lift>.12)){
          showPilotHint('退出巡航并落地后，再切换剑龙形态');
          return;
        }
        clearStegoForgeAction();
        audio.unlock();
        abortScriptedModesIfNeeded();
        cancelXRayOnAction('transform');
        aaaVfx.clear3DCrater();
        userOrbiting = false;
        battlemaskLatchSoundFired = false;
        targetProgress = progress < 0.5 ? 1 : 0;
        if (targetProgress === 1 && progress < 0.18 && characterIdRef.current!=='m_jellyfish'&&characterIdRef.current!=='j_triceratops'&&characterIdRef.current!=='i_dragonfly'&&characterIdRef.current!=='b_crocodile'&&characterIdRef.current!=='b_chimp'&&characterIdRef.current!=='b_panda'&&characterIdRef.current!=='b_tiger') {
          emitSteamVentBurst(actorLaneX, 0, 18);
        }
      },
      replayOpeningIntro: () => {
        if(characterIdRef.current==='skydragon'){forgeHandleRef.current?.triggerBlockbusterShowcase();return;}
        if(characterIdRef.current==='spider'||characterIdRef.current==='grimlock'||characterIdRef.current==='devastator'){forgeHandleRef.current?.triggerBlockbusterShowcase();return;}
        if(characterIdRef.current==='superion'){forgeHandleRef.current?.triggerBlockbusterShowcase();return;}
        if(characterIdRef.current==='m_jellyfish'||characterIdRef.current==='j_triceratops'||characterIdRef.current==='i_dragonfly'||characterIdRef.current==='b_chimp'||characterIdRef.current==='b_crocodile'||characterIdRef.current==='optimus'||characterIdRef.current==='bumblebee'){
          forgeHandleRef.current?.triggerBlockbusterShowcase();return;
        }
        aaaVfx.clear3DCrater();
        startOpeningIntroNow();
      },
      triggerJumpFlip: () => {
        if(startZhu('raise'))return;
        if(startPtera('raise'))return;
        if(startAllo('raise'))return;
        if(startDilo('lift'))return;
        if(startPara('open'))return;
        if(startAnkylo('raise'))return;
        if(startSpino('shoal'))return;
        if(startRaptor('up'))return;
        if(startBrachio('high'))return;
        if(startSky('raise'))return;
        if(startSilk('feel'))return;
        if(startGrim('rear'))return;
        if(startDevastator('hoist'))return;
        if(startSuperion('rise'))return;
        if(startBee('probe'))return;
        if(startOp('enter'))return;
        if(startRoo('lift'))return;
        if(startTiger('rise'))return;
        if(startPanda('curl'))return;
        if(startChimp('gather'))return;
        if(startCroc('rise'))return;
        if(startDragon('lift'))return;
        if(startTri('set'))return;
        if(startJelly('contract'))return;
        if(startChameleonAction('place'))return;
        if(startElephantAction('lever'))return;
        if(startBatAction('rise'))return;
        if(startScorpionAction('tripod'))return;
        if(startSharkAction('stoop'))return;
        if(startRhinoAction('rear'))return;
        if(startFalconAction('launch'))return;
        if(startCrabForgeAction('jack'))return;
        if(startOctopusForgeAction('buoy'))return;
        if(startStegoForgeAction('vault'))return;
        audio.unlock();
        abortScriptedModesIfNeeded();
        cancelXRayOnAction('jump_flip');
        userOrbiting = false;
        jumpTimer = 0.0;
        targetProgress = progress < 0.5 ? 1 : 0;
        audio.triggerJetpackBoost(1.2);
        emitSparks(actorLaneX, 0.15, 0, 26, 2.6);
      },
      triggerSwordSlash: () => {
        if(startZhu('heel'))return;
        if(startPtera('edge'))return;
        if(startAllo('cross'))return;
        if(startDilo('slash'))return;
        if(startPara('ruffle'))return;
        if(startAnkylo('chisel'))return;
        if(startSpino('shear'))return;
        if(startRaptor('cross'))return;
        if(startBrachio('step'))return;
        if(startSky('lash'))return;
        if(startSilk('rake'))return;
        if(startGrim('counterweight'))return;
        if(startDevastator('chisel'))return;
        if(startSuperion('skid'))return;
        if(startBee('jab'))return;
        if(startOp('backhand'))return;
        if(startRoo('catch'))return;
        if(startTiger('slash'))return;
        if(startPanda('guide'))return;
        if(startChimp('slide'))return;
        if(startCroc('mace'))return;
        if(startDragon('vane'))return;
        if(startTri('edge'))return;
        if(startJelly('brush'))return;
        if(startChameleonAction('snub'))return;
        if(startElephantAction('hook'))return;
        if(startBatAction('rapier'))return;
        if(startScorpionAction('ratchet'))return;
        if(startSharkAction('saw'))return;
        if(startRhinoAction('shunt'))return;
        if(startFalconAction('feather'))return;
        if(startCrabForgeAction('sweep'))return;
        if(startOctopusForgeAction('scrape'))return;
        if(startStegoForgeAction('tachi'))return;
        abortScriptedModesIfNeeded();
        cancelXRayOnAction('sword_slash');
        userOrbiting = false;
        if (progress < 0.88) {
          targetProgress = 1;
          pendingActionAfterTransform = 'sword';
        } else {
          startSwordSlashNow();
        }
      },
      triggerIonCannon: () => {
        if(startZhu('peck'))return;
        if(startPtera('peck'))return;
        if(startAllo('jab'))return;
        if(startDilo('jab'))return;
        if(startPara('nudge'))return;
        if(startAnkylo('brace'))return;
        if(startSpino('snap'))return;
        if(startRaptor('low'))return;
        if(startBrachio('bump'))return;
        if(startSky('breath'))return;
        if(startSilk('stake'))return;
        if(startGrim('breath'))return;
        if(startDevastator('lever'))return;
        if(startSuperion('pulse'))return;
        if(startBee('shot'))return;
        if(startOp('packet'))return;
        if(startRoo('push'))return;
        if(startTiger('tap'))return;
        if(startPanda('touch'))return;
        if(startChimp('pulse'))return;
        if(startCroc('gauntlet'))return;
        if(startDragon('lance'))return;
        if(startTri('borer'))return;
        if(startJelly('cradle'))return;
        if(startChameleonAction('pin',combatState.active&&combatState.lockedTargetId!==null))return;
        if(startElephantAction('catch'))return;
        if(startBatAction('orb'))return;
        if(startScorpionAction('needleLock'))return;
        if(startSharkAction('gauntlet'))return;
        if(startRhinoAction('vulcan'))return;
        if(startFalconAction('survey'))return;
        if(startCrabForgeAction('pins'))return;
        if(startOctopusForgeAction('pressure'))return;
        if(startStegoForgeAction('rail'))return;
        abortScriptedModesIfNeeded();
        cancelXRayOnAction('cannon_fire');
        userOrbiting = false;
        if (progress < 0.88) {
          targetProgress = 1;
          pendingActionAfterTransform = 'cannon';
        } else {
          startChargedIonCannonNow();
        }
      },
      triggerGroundSlam: () => {
        if(startZhu('lower'))return;
        if(startPtera('lower'))return;
        if(startAllo('lower'))return;
        if(startDilo('drop'))return;
        if(startPara('focus'))return;
        if(startAnkylo('lower'))return;
        if(startSpino('deep'))return;
        if(startRaptor('down'))return;
        if(startBrachio('low'))return;
        if(startSky('lower'))return;
        if(startSilk('flatten'))return;
        if(startGrim('settle'))return;
        if(startDevastator('bleed'))return;
        if(startSuperion('brake'))return;
        if(startBee('heel'))return;
        if(startOp('settle'))return;
        if(startRoo('gather'))return;
        if(startTiger('lower'))return;
        if(startPanda('release'))return;
        if(startChimp('settle'))return;
        if(startCroc('set'))return;
        if(startDragon('brake'))return;
        if(startTri('sink'))return;
        if(startJelly('settle'))return;
        if(startChameleonAction('lower'))return;
        if(startElephantAction('settle'))return;
        if(startBatAction('hang'))return;
        if(startScorpionAction('sill'))return;
        if(startSharkAction('crossfin'))return;
        if(startRhinoAction('rack'))return;
        if(startFalconAction('recover'))return;
        if(startCrabForgeAction('seabed'))return;
        if(startOctopusForgeAction('purge'))return;
        if(startStegoForgeAction('drop'))return;
        abortScriptedModesIfNeeded();
        cancelXRayOnAction('ground_slam');
        userOrbiting = false;
        if (progress < 0.88) {
          targetProgress = 1;
          pendingActionAfterTransform = 'ground_slam';
        } else {
          startGroundSlamNow();
        }
      },
      triggerJetpackBarrage: () => {
        if(startZhu('wheel'))return;
        if(startPtera('slip'))return;
        if(startAllo('turnout'))return;
        if(startDilo('sidestep'))return;
        if(startPara('crossover'))return;
        if(startAnkylo('sidle'))return;
        if(startSpino('ferry'))return;
        if(startRaptor('tuck'))return;
        if(startBrachio('brace'))return;
        if(startSky('slip'))return;
        if(startSilk('change'))return;
        if(startGrim('withdraw'))return;
        if(startDevastator('reposition'))return;
        if(startSuperion('peel'))return;
        if(startBee('exit'))return;
        if(startOp('peel'))return;
        if(startRoo('sidestep'))return;
        if(startTiger('weave'))return;
        if(startPanda('yield'))return;
        if(startChimp('slip'))return;
        if(startCroc('sidle'))return;
        if(startDragon('shift'))return;
        if(startTri('sideGate'))return;
        if(startJelly('jink'))return;
        if(startChameleonAction('slip'))return;
        if(startElephantAction('sidestep'))return;
        if(startBatAction('slip'))return;
        if(startScorpionAction('sidestep'))return;
        if(startSharkAction('crescent'))return;
        if(startRhinoAction('shoulder'))return;
        if(startFalconAction('bank'))return;
        if(startCrabForgeAction('pivot'))return;
        if(startOctopusForgeAction('jet'))return;
        if(startStegoForgeAction('glide'))return;
        abortScriptedModesIfNeeded();
        cancelXRayOnAction('jetpack_barrage');
        userOrbiting = false;
        if (progress < 0.88) {
          targetProgress = 1;
          pendingActionAfterTransform = 'jetpack_barrage';
        } else {
          startJetpackBarrageNow();
        }
      },
      triggerMatrixOverload: () => {
        if(characterIdRef.current==='sh_zhuque'){
          if(zhuCast||targetProgress!==null){showPilotHint('收住正在动作的翼轴后再换领侧');return;}
          zhuSide=zhuSide===1?-1:1;showPilotHint(zhuSide>0?'下次右翎':'下次左翎','#ef8749');return;
        }
        if(characterIdRef.current==='j_pteranodon'){
          if(pteraCast||targetProgress!==null){showPilotHint('先等这次姿态回位');return;}
          pteraSide=pteraSide===1?-1:1;showPilotHint(pteraSide<0?'下次选左翼缘':'下次选右翼缘');return;
        }
        if(characterIdRef.current==='j_allosaurus'){
          if(alloCast||targetProgress!==null){showPilotHint('本次扣口已定侧，等卸载再换');return;}
          alloSide=alloSide===1?-1:1;showPilotHint(alloSide<0?'下次用左扣件':'下次用右前缘');return;
        }
        if(characterIdRef.current==='j_dilophosaurus'){
          if(diloCast||targetProgress!==null){showPilotHint('本次亮扇已定侧，等收扇再换');return;}
          diloSide=diloSide===1?-1:1;showPilotHint(diloSide<0?'下次左侧亮扇':'下次右侧亮扇');return;
        }
        if(characterIdRef.current==='j_parasaurolophus'){
          if(paraCast||targetProgress!==null){showPilotHint('先等冠管回稳再换前肢领步');return;}
          paraSide=-paraSide;showPilotHint(paraSide<0?'左前肢领步':'右前肢领步');return;
        }
        if(characterIdRef.current==='j_ankylosaurus'){
          if(ankyloCast||targetProgress!==null){showPilotHint('等这一承面回稳再换向');return;}
          ankyloSide=ankyloSide===1?-1:1;showPilotHint(ankyloSide<0?'下一次把受力面换向左侧':'下一次把受力面换向右侧');return;
        }
        if(characterIdRef.current==='j_spinosaurus'){
          if(spinoCast||targetProgress!==null){showPilotHint('先落定再换岸');return;}
          spinoSide=spinoSide===1?-1:1;spinoMark=null;startSpino('fold');return;
        }
        if(characterIdRef.current==='j_velociraptor'){
          if(raptorCast||targetProgress!==null){showPilotHint('等当前一拍落定再切领足');return;}
          raptorSide=raptorSide===1?-1:1;raptorMark=null;startRaptor('tuck');return;
        }
        if(characterIdRef.current==='j_brachiosaurus'){
          if(brachioAction||targetProgress!==null){showPilotHint('等腕龙落足后再换高低位');return;}
          startBrachio(brachioHigh?'low':'high');return;
        }
        if(characterIdRef.current==='skydragon'){
          if(skyAction)showPilotHint('等飞天巨龙当前动作结束');
          else{skySide=skySide===1?-1:1;startSky('settle');}
          return;
        }
        if(startSilk('level'))return;
        if(startGrim('lead'))return;
        if(startDevastator('linkage'))return;
        if(startSuperion('trim'))return;
        if(startBee('spoiler'))return;
        if(startOp('shunt'))return;
        if(swapRoo())return;
        if(switchTigerLead())return;
        if(pandaChangeHand())return;
        if(startChimp('pivot'))return;
        if(startCroc('pivot'))return;
        if(startDragon('hinge'))return;
        if(startTri('angle'))return;
        if(startJelly('trim'))return;
        if(startChameleonAction('pivot'))return;
        if(startElephantAction('withdraw'))return;
        if(startBatAction('earFold'))return;
        if(startScorpionAction('ventFan'))return;
        if(startSharkAction('trim'))return;
        if(startRhinoAction('vent'))return;
        if(startFalconAction('thermal'))return;
        if(startCrabForgeAction('lure'))return;
        if(startOctopusForgeAction('sonar'))return;
        if(startStegoForgeAction('mirror'))return;
        abortScriptedModesIfNeeded();
        cancelXRayOnAction('matrix_overload');
        userOrbiting = false;
        if (progress < 0.88) {
          targetProgress = 1;
          pendingActionAfterTransform = 'matrix_overload';
        } else {
          startMatrixOverloadNow();
        }
      },
      triggerTacticalSkill: () => {
        if(characterIdRef.current==='sh_zhuque'){startZhu('stroke');return;}
        if(characterIdRef.current==='j_pteranodon'){togglePteraSpan();return;}
        if(startAllo('catch'))return;
        if(startDilo('veil'))return;
        if(startPara('listen'))return;
        if(startAnkylo('plant'))return;
        if(startSpino('moor'))return;
        if(startRaptor('register'))return;
        if(startBrachio('survey'))return;
        if(startSky('survey'))return;
        if(startSilk('weave'))return;
        if(startGrim('challenge'))return;
        if(startDevastator('pump'))return;
        if(startSuperion('lead'))return;
        if(startBee('switch'))return;
        if(startOp('screen'))return;
        if(startRoo('compress'))return;
        if(startTiger('compress'))return;
        if(startPanda('seat'))return;
        if(startChimp('frame'))return;
        if(startCroc('snare'))return;
        if(startDragon('read'))return;
        if(startTri('pin'))return;
        if(startJelly('read'))return;
        if(startChameleonAction('watch'))return;
        if(startElephantAction('trunk'))return;
        if(startBatAction('hook'))return;
        if(startScorpionAction('probe'))return;
        if(startSharkAction('bite'))return;
        if(startRhinoAction('hook'))return;
        if(startFalconAction('rake'))return;
        abortScriptedModesIfNeeded();
        cancelXRayOnAction('sword_slash');
        if ((combatState.active && pilotKit()) || characterIdRef.current==='j_stegosaurus') {
          startCharacterSkillNow('tactical');
        } else if (progress < 0.88) {
          userOrbiting = false;
          targetProgress = 1;
          pendingActionAfterTransform = 'tactical_skill';
        } else {
          startCharacterSkillNow('tactical');
        }
      },
      triggerUltimateSkill: () => {
        if(startZhu('sweep'))return;
        if(startPtera('pass'))return;
        if(startAllo('answer'))return;
        if(startDilo('answer'))return;
        if(startPara('call'))return;
        if(startAnkylo('ram'))return;
        if(startSpino('ebb'))return;
        if(startRaptor('slice'))return;
        if(startBrachio('press'))return;
        if(startSky('return'))return;
        if(startSilk('nip'))return;
        if(startGrim('crush'))return;
        if(startDevastator('press'))return;
        if(startSuperion('pass'))return;
        if(startBee('cross'))return;
        if(startOp('clearance'))return;
        if(startRoo('release'))return;
        if(startTiger('pounce'))return;
        if(startPanda('return'))return;
        if(startChimp('return'))return;
        if(startCroc('press'))return;
        if(startDragon('basket'))return;
        if(startTri('brow'))return;
        if(startJelly('curtain'))return;
        if(startChameleonAction('tongue'))return;
        if(startElephantAction('gate'))return;
        if(startBatAction('membrane'))return;
        if(startScorpionAction('dropPin'))return;
        if(startSharkAction('scissor'))return;
        if(startRhinoAction('drive'))return;
        if(startFalconAction('shear'))return;
        abortScriptedModesIfNeeded();
        cancelXRayOnAction('matrix_overload');
        if ((combatState.active && pilotKit()) || characterIdRef.current==='j_stegosaurus') {
          startCharacterSkillNow('ultimate');
        } else if (progress < 0.88) {
          userOrbiting = false;
          targetProgress = 1;
          pendingActionAfterTransform = 'ultimate_skill';
        } else {
          startCharacterSkillNow('ultimate');
        }
      },
      triggerBlockbusterShowcase: () => {
        if(characterIdRef.current==='j_stegosaurus'){
          const actor=pilotActor();
          if(combatState.active||actor.flight||actor.transforming||stegoForgeAction||stegoBattleCastActive||Math.abs(stegoWalkSpeed)>.23){
            showPilotHint('退出演练、落地并停稳，只看当前形态的实体三姿');return;
          }
          const seq:StegoForgeMove[]=actor.form==='robot'?['sheathe','tachi','mirror']:['vault','drop','buckler'];
          setIntroActive(false);stegoDemo=seq.slice(1);stegoDemoActive=true;startStegoForgeAction(seq[0]);return;
        }
        if(characterIdRef.current==='sh_zhuque'){
          if(zhuCast||combatState.active||targetProgress!==null||zhuDrive.wing!=='ground'||Math.abs(zhuDrive.push)>.24){showPilotHint('落足停步、退出演练后再看开翎');return;}
          setIntroActive(false);zhuDemo=['lower','screen'];startZhu('raise');return;
        }
        if(characterIdRef.current==='j_pteranodon'){
          if(pteraCast||combatState.active||targetProgress!==null||pteraDrive.mode!=='ground'||Math.abs(pteraDrive.speed)>.24){
            showPilotHint('降落停步并退出演练，再看翼／弓三姿');return;}
          setIntroActive(false);pteraDemo=['lower','cover'];startPtera('raise');return;
        }
        if(characterIdRef.current==='j_allosaurus'){
          if(alloCast||combatState.active||targetProgress!==null||Math.abs(alloDrive.speed)>.25){showPilotHint('停步并退出演练，才可看口架三姿');return;}
          setIntroActive(false);alloDemo=['lower','catch'];startAllo('raise');return;
        }
        if(characterIdRef.current==='j_dilophosaurus'){
          if(diloCast||combatState.active||targetProgress!==null||Math.abs(diloDrive.speed)>.25){showPilotHint('停步并退出演练，才可看折扇三姿');return;}
          setIntroActive(false);diloDemo=['drop','veil'];startDilo('lift');return;
        }
        if(characterIdRef.current==='j_parasaurolophus'){
          if(paraCast||combatState.active||targetProgress!==null||Math.abs(paraDrive.speed)>.25){showPilotHint('停步并退出演练，再看冠管三姿');return;}
          setIntroActive(false);paraDemo=['focus','muffle'];startPara('open');return;
        }
        if(characterIdRef.current==='j_ankylosaurus'){
          if(ankyloCast||combatState.active||targetProgress!==null||Math.abs(ankyloDrive.speed)>.25){showPilotHint('停步并退出演练，再看承架三姿');return;}
          setIntroActive(false);ankyloDemo=['lower','cover'];startAnkylo('raise');return;
        }
        if(characterIdRef.current==='j_spinosaurus'){
          if(spinoCast||combatState.active||targetProgress!==null||Math.abs(spinoDrive.v)>.25){showPilotHint('停步、退出演练，再看帆铰三姿');return;}
          setIntroActive(false);spinoDemo=['deep','fold'];startSpino('shoal');return;
        }
        if(characterIdRef.current==='j_velociraptor'){
          if(raptorCast||combatState.active||targetProgress!==null||Math.abs(raptorDrive.v)>.25){
            showPilotHint('先停步，退出演练后再看三姿');return;
          }
          setIntroActive(false);raptorDemo=['down','tuck'];startRaptor('up');return;
        }
        if(characterIdRef.current==='j_brachiosaurus'){
          if(brachioAction||combatState.active||targetProgress!==null||Math.abs(brachioDrive.speed)>.25){
            showPilotHint('先停步并退出演练，三段只展示实件');return;
          }
          setIntroActive(false);brachioDemo=['low','brace'];startBrachio('high');return;
        }
        if(characterIdRef.current==='skydragon'){
          if(combatState.active||skyAction||targetProgress!==null){showPilotHint('退出演练并完成变形后再看三段机构');return;}
          setIntroActive(false);skyDemo=['settle','lower'];startSky('raise');return;
        }
        if(characterIdRef.current==='spider'){
          if(combatState.active||silkCast||targetProgress!==null||progress>.000001&&progress<.999999){
            showPilotHint('退出战斗并完成变形后，可看完整技能演出','#deb4ff');return;
          }
          setIntroActive(false);silkDrive=newSilkDrive();silkDemo=['stake','weave','nip'];startSilk('rake',true);return;
        }
        if(characterIdRef.current==='grimlock'){
          if(combatState.active||flightModeRef.current||grimCast||targetProgress!==null||Math.abs(grimDrive.v)>.19){
            showPilotHint('退出演练和重踏、两足落稳后，只展当前形态','#ffae62');return;
          }
          setIntroActive(false);grimDemo=['lead','settle'];startGrim('rear',true);return;
        }
        if(characterIdRef.current==='devastator'){
          if(combatState.active||flightModeRef.current||devCast||targetProgress!==null||Math.abs(devDrive.speed)>.18){
            showPilotHint('退出传动和演练，只演示当前形态的施工机构');return;
          }
          setIntroActive(false);devDemo=['linkage','bleed'];startDevastator('hoist',true);return;
        }
        if(characterIdRef.current==='superion'){
          if(combatState.active||flightModeRef.current||suCast||targetProgress!==null||Math.abs(suDrive.v)>.24){
            showPilotHint('退出巡航和演练，等稳定后只展示当前形态');return;
          }
          setIntroActive(false);suDemo=['trim','brake'];startSuperion('rise',true);return;
        }
        if(characterIdRef.current==='bumblebee'){
          if(combatState.active||targetProgress!==null||beeAttack||flightModeRef.current||Math.abs(beeDriver.speed)>.22){
            showPilotHint('退出演练并停稳，只播当前形态的试探、换步和离线');return;
          }
          setIntroActive(false);const seq=BEE_DEMO[pilotActor().form];beeDemo=seq.slice(1);startBee(seq[0],true);return;
        }
        if(characterIdRef.current==='optimus'){
          if(combatState.active||targetProgress!==null||opAction||progress>.000001&&progress<.999999){
            showPilotHint('退出战斗并完成变形后，可看完整技能演出');return;
          }
          setIntroActive(false);opDrive=newOpDrive();opDemo=['packet','screen','clearance'];startOp('backhand',true);return;
        }
        if(showRoo())return;
        if(showTiger())return;
        if(pandaShow())return;
        if(characterIdRef.current==='b_chimp'){
          if(combatState.active||targetProgress!==null||chimpAction||flightModeRef.current||Math.abs(chimpMarch.v)>.23){
            showPilotHint('退出演练并停稳，只展示当前形态','#d1c4a8');return;
          }
          setIntroActive(false);chimpDemo=CHIMP_DEMO.slice(1);startChimp(CHIMP_DEMO[0],true);return;
        }
        if(characterIdRef.current==='b_crocodile'){
          if(combatState.active||targetProgress!==null||crocAction||flightModeRef.current||Math.abs(crocStride.speed)>.24){
            showPilotHint('退出演练和低行，保持同形后展示三段');return;
          }
          setIntroActive(false);crocDemo=CROC_DEMO.slice(1);startCroc(CROC_DEMO[0],false,true);return;
        }
        if(characterIdRef.current==='i_dragonfly'){
          if(combatState.active||targetProgress!==null||dragonAction||flightModeRef.current||Math.hypot(dragonDrift.v,dragonDrift.side)>.27){
            showPilotHint('退出演练和主动飞行，停稳后展示四翼三段');return;
          }
          setIntroActive(false);dragonDemo=DRAGON_DEMO.slice(1);startDragon(DRAGON_DEMO[0],false,true);return;
        }
        if(characterIdRef.current==='j_triceratops'){
          if(combatState.active||targetProgress!==null||triAction||flightModeRef.current||Math.abs(triMarch.speed)>.25){
            showPilotHint('退出演练并停步，再展示同形三段');return;
          }
          setIntroActive(false);triDemo=TRI_DEMO.slice(1);startTri(TRI_DEMO[0],false,true);return;
        }
        if(characterIdRef.current==='m_jellyfish'){
          if(combatState.active||targetProgress!==null||jellyAction||flightModeRef.current||Math.abs(jellyDrift.speed)>.25){
            showPilotHint('退出演练、关脉游并漂稳后播放水母三段');return;
          }
          setIntroActive(false);jellyDemo=JELLY_DEMO.slice(1);startJelly(JELLY_DEMO[0],false,true);return;
        }
        if(characterIdRef.current==='b_chameleon'){
          if(combatState.active||targetProgress!==null||chameleonAction||flightModeRef.current||Math.hypot(chameleonWalk.forward,chameleonWalk.side)>.28){
            showPilotHint('退出演练并停住低走，再播放同形三段');return;
          }
          setIntroActive(false);chameleonDemo=CHAMELEON_DEMO.slice(1);startChameleonAction(CHAMELEON_DEMO[0],false,true);return;
        }
        if(characterIdRef.current==='b_elephant'){
          if(combatState.active||targetProgress!==null||elephantAction||flightModeRef.current||Math.abs(elephantMarch.speed)>.45){
            showPilotHint('结束演练并停稳，再展示冰震巨柱三段原生动作');return;
          }
          setIntroActive(false);elephantDemo=ELEPHANT_SHOWCASE.slice(1);startElephantAction(ELEPHANT_SHOWCASE[0],false,true);return;
        }
        if(characterIdRef.current==='b_bat'){
          if(combatState.active||targetProgress!==null||batAction||flightModeRef.current||Math.abs(batDrift.speed)>.37){
            showPilotHint('退出演练并悬停，再展示巨蝠三个原生片段');return;
          }
          setIntroActive(false);batDemo=BAT_SHOWCASE.slice(1);startBatAction(BAT_SHOWCASE[0],false,true);return;
        }
        if(characterIdRef.current==='b_scorpion'){
          if(combatState.active||targetProgress!==null||scorpionAction||flightModeRef.current||Math.abs(scorpionGait.speed)>.2){
            showPilotHint('先在地面停步并退出演练，再播放蝎形三段');return;
          }
          setIntroActive(false);scorpionDemo=SCORPION_SHOWCASE.slice(1);startScorpionAction(SCORPION_SHOWCASE[0],false,true);return;
        }
        if(characterIdRef.current==='b_shark'){
          if(combatState.active||flightModeRef.current||targetProgress!==null||sharkAction||Math.abs(sharkSwim.speed)>.27){
            showPilotHint('结束演练并滑定，再播放巨鲨三段演示');return;
          }
          setIntroActive(false);sharkDemo=SHARK_SHOWCASE.slice(1);startSharkAction(SHARK_SHOWCASE[0],false,true);return;
        }
        if(characterIdRef.current==='b_rhino'){
          if(combatState.active||flightModeRef.current||targetProgress!==null||rhinoAction){
            showPilotHint('停止步履、结束演练后再展示犀牛动作');return;
          }
          setIntroActive(false);rhinoDemo=RHINO_SHOWCASE.slice(1);startRhinoAction(RHINO_SHOWCASE[0],false,true);return;
        }
        if(characterIdRef.current==='cyber_falcon'){
          if(combatState.active||flightModeRef.current||targetProgress!==null||falconAction){showPilotHint('结束演练并落台，再播放猎鹰飞行三段');return;}
          setIntroActive(false);
          const demo=advanceFalconDemo(0);falconDemoStage=demo.stage;if(demo.move)startFalconAction(demo.move,false,true);
          return;
        }
        startBlockbusterShowcaseNow();
      },
      setCameraPreset: (preset: ForgeCameraPreset) => {
        audio.unlock();
        abortScriptedModesIfNeeded();
        cameraPreset = preset;
        userOrbiting = false;
        const shot = evaluateForgeCameraShot(
          cameraPreset,
          progress,
          elapsedSec,
          actorLaneX,
          truckSprintZ,
          0
        );
        controls.target.set(shot.target[0], shot.target[1], shot.target[2]);
        camera.position.set(shot.pos[0], Math.max(0.34, shot.pos[1]), shot.pos[2]);
        camera.fov = shot.fov;
        camera.up.set(Math.sin(shot.rollRad), Math.cos(shot.rollRad), 0).normalize();
        camera.updateProjectionMatrix();
        controls.update();
        camera.getWorldDirection(camForwardScratch);
        const liveT = forgeRig.getLiveTelemetry();
        audio.updateSpatialPose(
          0.016,
          [camera.position.x, camera.position.y, camera.position.z],
          [camForwardScratch.x, camForwardScratch.y, camForwardScratch.z],
          [camera.up.x, camera.up.y, camera.up.z],
          [actorLaneX + liveT.comX, liveT.comY, truckSprintZ + liveT.comZ],
          progress,
          0
        );
        container.dataset.cameraPreset = cameraPreset;
        onChangeCamPresetRef.current?.(preset);
      },
      toggleXRayGroup: (group: SignatureGroupId | null) => {
        abortScriptedModesIfNeeded();
        xrayGroupRef.current = group;
        forgeRig.setXRayGroup(group);
        onChangeXRayRef.current(group);
        // The running animation loop draws this cached material switch next frame.
        // Never synchronously run the entire postprocessing pipeline in a HUD click.
      },
      setAnomalyBehaviorMode: (mode: AnomalyBehaviorMode, intensity?: number) => {
        const nextIntensity =
          typeof intensity === 'number' && Number.isFinite(intensity)
            ? intensity
            : labStateRef.current.anomalyBehaviorIntensity;
        labStateRef.current = {
          ...labStateRef.current,
          anomalyBehaviorMode: mode,
          anomalyBehaviorIntensity: nextIntensity,
        };
        forgeRig.setAnomalyBehaviorMode(mode, nextIntensity);
        container.dataset.anomalyBehavior = mode;
        forgeRig.update(progress, {
          wheelSpinRad,
          steerAngleRad,
          elapsedSec,
          walkPhaseRad,
          walkAmplitude,
          swordSlashPhase,
          cannonRecoil,
          cannonPitchDeg: cannonPitchRef.current,
          cannonYawDeg: cannonYawRef.current,
        });
        if (!isSoftwareGl) {
          renderActiveFrame();
        }
      },
      getAnomalyBehaviorMode: () => forgeRig.getAnomalyBehaviorMode(),
      unlockHorrorAudio: () => {
        audio.unlock();
      },
      triggerHorrorAudioPreview: (charIdOverride?: CybertronCharacterId) => {
        const targetChar = charIdOverride ?? characterIdRef.current;
        const labNow = labStateRef.current;
        horrorAudioConfigScratch.enabled = true;
        horrorAudioConfigScratch.modeOverride = labNow.horrorAudioMode;
        horrorAudioConfigScratch.masterGain = labNow.horrorAudioGain;
        horrorAudioConfigScratch.modDepth = labNow.horrorAudioModDepth;
        horrorAudioConfigScratch.distortion = labNow.horrorAudioDistortion;
        audio.triggerHorrorAuditionBurst(targetChar, horrorAudioConfigScratch);
        audio.updateHorrorModulator(
          targetChar,
          elapsedSec,
          progress,
          labNow.anomalyBehaviorMode,
          labNow.anomalyBehaviorIntensity,
          horrorAudioConfigScratch
        );
      },
      getHorrorAudioTelemetry: () => audio.getHorrorAudioTelemetry(),
      setMuted: (muted: boolean) => {
        audio.setMuted(muted);
      },
    };

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    container.dataset.state = 'ready';
    container.dataset.engineMode = 'cybertron_forge';
    container.dataset.showcase = 'false';
    container.dataset.cameraLock = cameraLockTargetRef.current ? 'true' : 'false';
    container.dataset.anomalyBehavior = labStateRef.current.anomalyBehaviorMode;

    let lastJumpMinWorldY = 0.0;
    let optimusMorphGrounding: { rawFloorY: number; liftY: number; floorY: number } | null = null;
    let maxObservedJumpApex = 0.0;
    let maxObservedSlamApex = 0.0;
    let renderedFrameCount = 0;
    let renderedCharacterId: CybertronCharacterId = characterIdRef.current;

    const keyLightColorScratch = new THREE.Color('#fff3de');
    const roadCouplingOut = {
      roadSpeedMps: driveSpeedMps,
      wheelOmegaRadPerSec: 0,
      brakingIntensity01: 0,
      jetSkatePitchRad: 0,
    };
    const safeMarginsScratch: SafeViewportMargins = {
      topRatio: 0.17,
      bottomRatio: 0.22,
      rightRatio: 0.0,
    };
    const safeCamOutScratch: SafeCameraFramingResult = {
      extraPullbackDist: 0,
      targetLiftY: 0,
      targetShiftX: 0,
    };
    let brakeHissCooldown = 0.0;
    let phase1HitstopFired = false;
    let phase2HitstopFired = false;
    let phase3LockToastFired = false;

    const auditProjTopScratch = new THREE.Vector3();
    const auditProjBotScratch = new THREE.Vector3();

    // Zero-GC Velocity-Driven Motion Blur Solver Scratch State
    const motionBlurInputScratch: TransformationMotionBlurInput = {
      motionBlurSetting: labStateRef.current.motionBlur,
      transformRatePerSec: 0,
      cameraAngularSpeedRadPerSec: 0,
      forwardSpeedMps: 0,
      actionBurst01: 0,
      bulletTimeActive: false,
    };
    const motionBlurOutScratch = createTransformationMotionBlurOutput();
    const prevMotionCamPos = new THREE.Vector3().copy(camera.position);
    const motionActorScreenScratch = new THREE.Vector3();
    const motionPrevCamOffsetScratch = new THREE.Vector3();
    const motionCurCamOffsetScratch = new THREE.Vector3();
    let smoothedMotionBlurStrength = 0.0;
    let smoothedBlurDirX = 0.0;
    let smoothedBlurDirY = 0.0;

    (window as unknown as { __CYBERTRON_FORGE_AUDIT__?: () => unknown }).__CYBERTRON_FORGE_AUDIT__ =
      () => {
        refreshLiveHudMargins();
        const liveT = forgeRig.getLiveTelemetry();
        camera.updateMatrixWorld();
        auditProjTopScratch.set(actorLaneX, liveT.bboxMax.y, truckSprintZ).project(camera);
        auditProjBotScratch.set(actorLaneX, liveT.bboxMin.y, truckSprintZ).project(camera);
        const mechaTopScreenRatio = Number(((1.0 - auditProjTopScratch.y) * 0.5).toFixed(4));
        const mechaBottomScreenRatio = Number(((1.0 - auditProjBotScratch.y) * 0.5).toFixed(4));
        return {
          engine: 'cybertron_forge_2480',
          targetPartCount: FORGE_TARGET_PART_COUNT,
          standardDurationSec: FORGE_STANDARD_TRANSFORM_DURATION_SEC,
          renderedFrameCount,
          renderedCharacterId,
          paleoAppearance: {
            requested: paleoAppearanceRef.current,
            active: paleoAppearanceController.active,
            assetId: paleoAppearanceController.assetId,
          },
          introActive,
          showcaseActive,
          cameraPreset,
          cameraLockTarget: cameraLockTargetRef.current,
          cameraShakeMagnitude: Number(lastCameraShakeMagnitude.toFixed(5)),
          cameraShakeActive: lastCameraShakeMagnitude > 0.0001,
          lockedComWorld: [
            Number(lockedComWorldScratch.x.toFixed(3)),
            Number(lockedComWorldScratch.y.toFixed(3)),
            Number(lockedComWorldScratch.z.toFixed(3)),
          ],
          activeSkillId: activeSkillSpec?.id ?? null,
          activeSkillKind,
          activeSkillName: activeSkillSpec?.name ?? null,
          finisherCamera: {kit: finisherCameraKit, weight: Number(finisherCameraWeight.toFixed(4)), position: camera.position.toArray()},
          cameraFov: Number(camera.fov.toFixed(2)),
          cameraY: Number(camera.position.y.toFixed(3)),
          toneMappingExposure: Number(renderer.toneMappingExposure.toFixed(3)),
          cannonPitchDeg: cannonPitchRef.current,
          cannonYawDeg: cannonYawRef.current,
          ...forgeRig.auditConservation(),
          progress: Number(progress.toFixed(4)),
          transformSmoothing: forgeRig.getTransformSmoothingTelemetry(),
          roadSpeedMps: Number(driveSpeedMps.toFixed(3)),
          caeMode: labStateRef.current.caeMode,
          solverKernel: labStateRef.current.solverKernel,
          screenFraming: {
            topHudRatio: Number(cachedTopHudRatio.toFixed(4)),
            bottomHudRatio: Number(cachedBottomHudRatio.toFixed(4)),
            mechaTopScreenRatio,
            mechaBottomScreenRatio,
            bboxMinY: Number(liveT.bboxMin.y.toFixed(3)),
            bboxMaxY: Number(liveT.bboxMax.y.toFixed(3)),
          },
          liveTelemetry: {
            comX: Number(liveT.comX.toFixed(3)),
            comY: Number(liveT.comY.toFixed(3)),
            comZ: Number(liveT.comZ.toFixed(3)),
            kineticEnergyKJ: Number(liveT.kineticEnergyKJ.toFixed(2)),
            peakStressMpa: Math.round(liveT.peakStressMpa),
          },
          jumpMinWorldY: Number(lastJumpMinWorldY.toFixed(3)),
          optimusMorphGrounding,
          maxObservedJumpApex: Number(maxObservedJumpApex.toFixed(3)),
          maxObservedSlamApex: Number(maxObservedSlamApex.toFixed(3)),
          hitstopActive: hitstopTimer > 0.001,
          isTrueVehicle: isTrueVehicleCharacter(characterIdRef.current),
          optimusChestOpenRad: Number(optimusSakugaScratch.chestWindowOpenRad.toFixed(3)),
          cannonPhysics: forgeRig.getCannonPhysicsSnapshot(),
          skillConstruct: skillConstructVfx.getAuditSnapshot(),
          underwaterBiome: abyssalBiome.getAuditSnapshot(),
          aerialBiome: stratosphereBiome.getAuditSnapshot(),
          flightMode: flightModeRef.current,
          flightSkyTheme: flightSkyThemeRef.current,
          flightModeSurge01: Number(flightModeSurge01.toFixed(3)),
          motionBlur: {
            setting: Number(labStateRef.current.motionBlur.toFixed(3)),
            effectiveStrength01: Number(smoothedMotionBlurStrength.toFixed(4)),
            radialWeight01: Number(motionBlurOutScratch.radialWeight01.toFixed(4)),
            shutterAngleDeg: motionBlurOutScratch.shutterAngleDeg,
          },
          aaaVfx: aaaVfx.getAuditSnapshot(),
          combatArena: buildCombatHudSnapshot(combatState),
          spatialAudio: audio.getSpatialTelemetry(),
          tacticalScanner: scannerCtrlRef.current?.getAuditSnapshot() ?? null,
          gearRatioTelemetry: { ...gearRatioTelemetryState },
          bloom: bloomPass
            ? {
                threshold: bloomPass.threshold,
                strength: bloomPass.strength,
                radius: bloomPass.radius,
              }
            : { threshold: 1.12, strength: 0.48, radius: 0.48 },
          scrubTo: (p: number) => forgeHandleRef.current?.scrubTo(p),
          scrubSkillProgress: (kind: CharacterSkillKind, u01: number) => {
            // These actors preview via C on their native clock. Seeding charSkillTimer would arm a second cast.
            if(characterIdRef.current==='optimus'||characterIdRef.current==='spider')return;
            if(characterIdRef.current==='b_kangaroo'||characterIdRef.current==='b_tiger')return; // native takes current physical support; the legacy fake-flight timeline cannot preview it.
            signatureCast = null;
            signatureFlankUntil = signatureChargeUntil = 0;
            abortScriptedModesIfNeeded();
            aaaVfx.clearAllTransientVfx();
            clearViewportParticlesAndWaves();
            progress = 1.0;
            targetProgress = null;
            forgeRig.setCharacter(characterIdRef.current);
            const loadout = getCharacterSkillLoadout(characterIdRef.current);
            const sp = kind === 'ultimate' ? loadout.ultimate : loadout.tactical;
            activeSkillKind = kind;
            activeSkillSpec = sp;
            charSkillWaveMask = 0;
            lastCharSkillProjIdx = -1;
            charSkillClimaxFired = false;
            charSkillTimer = clamp01(u01) * sp.durationSec;
          },
          setCharacter: (c: CybertronCharacterId) => forgeHandleRef.current?.setCharacter(c),
          setCannonAim: (pitchDeg: number, yawDeg: number) =>
            forgeHandleRef.current?.setCannonAim(pitchDeg, yawDeg),
          setCameraLockTarget: (locked: boolean) =>
            forgeHandleRef.current?.setCameraLockTarget(locked),
          setCameraPreset: (preset: ForgeCameraPreset) =>
            forgeHandleRef.current?.setCameraPreset(preset),
          setFlightSkyTheme: (theme: AerialAtmosphereTheme | null) =>
            forgeHandleRef.current?.setFlightSkyTheme(theme),
          triggerFlightBoost: () => forgeHandleRef.current?.triggerFlightBoost(),
          holdFalconDirection:(dir:FalconDirection,down:boolean)=>forgeHandleRef.current?.holdFalconDirection(dir,down),
          holdRhinoDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdRhinoDirection(dir,down,pointer),
          holdSpiderSilkDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdSpiderSilkDirection(dir,down,pointer),
          holdRaptorDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdRaptorDirection(dir,down,pointer),
          holdBrachiosaurusDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdBrachiosaurusDirection(dir,down,pointer),
          holdSkyDragonDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdSkyDragonDirection(dir,down,pointer),
          holdGrimlockDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdGrimlockDirection(dir,down,pointer),
          holdDevastatorDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdDevastatorDirection(dir,down,pointer),
          holdSuperionDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdSuperionDirection(dir,down,pointer),
          holdBeeDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdBeeDirection(dir,down,pointer),
          holdOptimusDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdOptimusDirection(dir,down,pointer),
          holdRooDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdRooDirection(dir,down,pointer),
          holdTigerDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdTigerDirection(dir,down,pointer),
          holdPandaDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdPandaDirection(dir,down,pointer),
          holdChimpDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdChimpDirection(dir,down,pointer),
          holdCrocDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdCrocDirection(dir,down,pointer),
          holdDragonDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdDragonDirection(dir,down,pointer),
          holdTriDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdTriDirection(dir,down,pointer),
          holdStegoDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdStegoDirection(dir,down,pointer),
          holdJellyDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdJellyDirection(dir,down,pointer),
          holdChameleonDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdChameleonDirection(dir,down,pointer),
          holdElephantDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdElephantDirection(dir,down,pointer),
          holdBatDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdBatDirection(dir,down,pointer),
          holdSharkDirection:(dir:FalconDirection,down:boolean,pointer:number)=>forgeHandleRef.current?.holdSharkDirection(dir,down,pointer),
          setCombatMode: (enabled: boolean) => forgeHandleRef.current?.setCombatMode(enabled),
          cycleCombatTarget: () => forgeHandleRef.current?.cycleCombatTarget(),
          fireLockedIonCannon: () => forgeHandleRef.current?.fireLockedIonCannon(),
          triggerCombatGuard: () => forgeHandleRef.current?.triggerCombatGuard(),
          triggerCombatOverdrive: () => forgeHandleRef.current?.triggerCombatOverdrive(),
          resetCombatEncounter: () => forgeHandleRef.current?.resetCombatEncounter(),
          triggerTransform: () => forgeHandleRef.current?.triggerTransform(),
          triggerSwordSlash: () => forgeHandleRef.current?.triggerSwordSlash(),
          triggerIonCannon: () => forgeHandleRef.current?.triggerIonCannon(),
          triggerGroundSlam: () => forgeHandleRef.current?.triggerGroundSlam(),
          triggerJetpackBarrage: () => forgeHandleRef.current?.triggerJetpackBarrage(),
          triggerMatrixOverload: () => forgeHandleRef.current?.triggerMatrixOverload(),
          triggerTacticalSkill: () => forgeHandleRef.current?.triggerTacticalSkill(),
          triggerUltimateSkill: () => forgeHandleRef.current?.triggerUltimateSkill(),
          triggerBlockbusterShowcase: () => forgeHandleRef.current?.triggerBlockbusterShowcase(),
          toggleXRayGroup: (g: SignatureGroupId | null) =>
            forgeHandleRef.current?.toggleXRayGroup(g),
        };
      };

    const auditWindow = window as unknown as { __CYBERTRON_FORGE_AUDIT__?: () => unknown };
    const ownedAudit = auditWindow.__CYBERTRON_FORGE_AUDIT__;

    const onResize = () => {
      if (!container || disposed) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
      refreshLiveHudMargins();
      partInspector.update();
      renderActiveFrame();
    };
    window.addEventListener('resize', onResize);
    // The roster changes the allocated stage without necessarily resizing the window.
    const stageResizeObserver = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(onResize);
    stageResizeObserver?.observe(container);

    const dummyMat = new THREE.Matrix4();
    const dummyPos = new THREE.Vector3();
    const dummyQuat = new THREE.Quaternion();
    const dummyScale = new THREE.Vector3();
    const identityQuat = new THREE.Quaternion();
    const unitScale = new THREE.Vector3(1, 1, 1);
    const upVec = new THREE.Vector3(0, 1, 0);
    const velDir = new THREE.Vector3();
    const camQuatScratch = new THREE.Quaternion();

    const updateHighwayBollardsAndStreaks = () => {
      const spacing = 8.5;
      const span = HIGHWAY_BOLLARD_PAIRS * spacing;
      let idx = 0;
      for (let i = 0; i < HIGHWAY_BOLLARD_PAIRS; i++) {
        let z = i * spacing - (bollardScrollM % spacing) - span * 0.45;
        if (z < -span * 0.5) z += span;
        for (const side of [-1, 1]) {
          dummyPos.set(side * 9.65, 0, z);
          dummyMat.compose(dummyPos, identityQuat, unitScale);
          bollardPosts.setMatrixAt(idx, dummyMat);
          dummyPos.set(side * 9.57, 0, z);
          dummyMat.compose(dummyPos, identityQuat, unitScale);
          bollardCaps.setMatrixAt(idx, dummyMat);
          idx++;
        }
      }
      bollardPosts.instanceMatrix.needsUpdate = true;
      bollardCaps.instanceMatrix.needsUpdate = true;

      const streakSpan = 84.0;
      const speedFactor = clamp01(Math.abs(driveSpeedMps) / 24.0);
      streakMat.opacity = (introActive || showcaseActive ? 0.52 : 0.24) * speedFactor;
      for (let s = 0; s < ROAD_STREAK_COUNT; s++) {
        const laneSide = s % 2 === 0 ? -1 : 1;
        const laneTrack = (s % 7) * 1.15 + 1.4;
        let sz =
          (((s * 6.3 - streakScrollM) % streakSpan) + streakSpan) % streakSpan -
          streakSpan * 0.55;
        if (sz > streakSpan * 0.45) sz -= streakSpan;
        dummyPos.set(laneSide * laneTrack, 0.018, sz);
        dummyScale.set(1.0, 1.0, 0.55 + speedFactor * 1.35);
        dummyMat.compose(dummyPos, identityQuat, dummyScale);
        roadStreaksMesh.setMatrixAt(s, dummyMat);
      }
      roadStreaksMesh.instanceMatrix.needsUpdate = true;
    };

    let disposed = false;
    let rafId = 0;
    let timerId = 0;
    let lastMs = performance.now();

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (st === gl.UNSIGNALED) {
          timerId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timerId = window.setTimeout(cb, 85);
        }
      };
      timerId = window.setTimeout(poll, 5);
    };

    const stepRooFrame=(dt:number,fwd:number,turn:number)=>{
      if(stratosphereBiome.isActive()||abyssalBiome.isActive()||introActive||showcaseActive)return;
      const a=pilotActor(),c=rooCast,old=rooZ;
      let pose:RooPose|null=null,fold=false,beat=-1,done=false;
      if(rooSeat&&(fwd<0||!rooReady(rooSeat,a.form,rooSide,Math.max(elapsedSec,rooSeat.ready),a.x,rooZ,a.yaw)))rooSeat=undefined;
      if(a.transforming||targetProgress!==null){
        if(!rooWasFold){rooFoldPose=rooLast;rooCarryTilt=[flipPivotGroup.rotation.x,flipPivotGroup.rotation.z];}
        if(c)clearRoo();
        rooSeat=undefined;rooBias=[0,0,0,0,0];fold=true;
        const p=rooCarry(progress,rooFoldPose),w=p?.fold??0;
        pose=p??null;flipPivotGroup.rotation.set(rooCarryTilt[0]*w,0,rooCarryTilt[1]*w);
      }else if(c&&c.form===a.form&&c.live===combatState.active){
        const k=rooAdvanceFrame(c.clock,dt,c.move,c.i,c.live);c.clock=k.clock;c.i=k.index;done=k.done;
        const v=sampleRoo(c.move,k.u,c.form,c.side,c.v,c.from),d=rooSpace(c.yaw,v.x,v.z);
        actorLaneX=clamp(c.x+d.x,-5.2,5.2);rooZ=clamp(c.z+d.z,-9,14);actorYaw=c.yaw+v.yaw;
        pose=v.p;pose.bias=rooBias;
        if(k.contact>=0){
          beat=k.contact;
          if(c.move!=='compress'){
            const feet=c.move==='release'||c.move==='tandem';
            pose.probe=feet?'feet':'hands';
            pose.probeSide=feet&&c.form==='vehicle'?0:c.move==='tandem'&&beat===1?-c.side as RooSide:c.side;
          }
        }
        flipPivotGroup.rotation.set(v.pitch,0,v.roll);
      }else{
        if(c)clearRoo();
        const on=flightModeRef.current;
        if(on)actorYaw-=turn*dt*(a.form==='vehicle'?1.20:.92);
        rooDrive=stepRooDrive(rooDrive,on?fwd:0,dt,a.form,actorYaw,{x:actorLaneX,z:rooZ});
        const d=rooSpace(actorYaw,0,rooDrive.d);
        actorLaneX=clamp(actorLaneX+d.x,-5.2,5.2);rooZ=clamp(rooZ+d.z,-9,14);
        pose=rooDrivePose(rooDrive,a.form,rooSide);pose.bias=rooBias;
        flipPivotGroup.rotation.set(0,0,0);
      }
      rooWasFold=fold;if(!fold&&pose)rooLast=pose;
      flipPivotGroup.position.y=rooY;truckSprintZ=rooZ;
      return {pose,fold,beat,done,v:(rooZ-old)/Math.max(.001,dt)};
    };
    const settleRooFrame=(dt:number,pose:RooPose|null,fold:boolean,beat:number,done:boolean)=>{
      const p=pose??rooNeutral(progress<.5?'vehicle':'robot',rooSide),g=forgeRig.getRooGround(),v=rooGround(g.floor,g.pads,p,dt);
      rooY=flipPivotGroup.position.y+=v.dy;signatureLift=rooY;
      if(fold)return;
      rooBias=v.bias;rooSupport=v.loaded;
      const c=rooCast;
      if(c?.live&&beat>=0){
        if(c.move==='compress'){
          if(rooSeatSupported(c.form,v.loaded)){
            const ready=elapsedSec+ROO_TIMES.compress*(1-.67);
            rooSeat={form:c.form,side:c.side,ready,expires:ready+.98,x:actorLaneX,z:rooZ,yaw:actorYaw};
            showPilotHint(c.form==='vehicle'?'双足与实尾落底；结束后再按 R 终结（T 兼容）':'双靴已落底；结束后再按 R 终结（T 兼容）','#ee6958');audio.triggerTitaniumProbePing();
          }else showPilotHint('真实承点不足，本次没有储存弹簧反力','#ee6958');
        }else if(c.move==='release'||c.move==='push'||c.move==='catch'||c.move==='tandem'){
          const side=c.move==='tandem'&&beat===1?-c.side as RooSide:c.side;
          const surface=forgeRig.getRooSurface();
          const hit=rooStrike(combatState,c.move,c.form,side,v.loaded,p.rootLift,surface,elapsedSec,actorYaw,c.seen);
          if(hit){c.seen.add(hit.id);
            if(c.move==='release')rooHit={...hit,phase:c.clock/ROO_TIMES.release,witness:rooContactWitness(surface,hit.point)};
            audio.triggerHeavyImpact(c.move==='release'?.42:.23);}
        }
        emitCombatHudIfChanged(true);
      }
      if(c&&done){
        if(c.live&&c.move==='release'){rooRecoverAt=elapsedSec;rooRecoveredHit=!!rooHit;}
        clearRoo();const next=rooDemo.shift();if(next)startRoo(next,true);
      }
    };
    const renderRooStage=(enabled:boolean)=>{
      rooContactArc.visible=false;
      if(!enabled||!combatState.active||targetProgress!==null||introActive||showcaseActive)return;
      const c=rooCast;
      const m=c?.live&&(c.move==='compress'||c.move==='release')?c.move:
        rooRecoverAt>=0&&elapsedSec-rooRecoverAt<.34?'recover':null;
      if(!m)return;
      const u=c&&m!=='recover'?c.clock/ROO_TIMES[m]:(elapsedSec-rooRecoverAt)/.34;
      const f=rooFinishStage(m,u,rooHit?.phase,reducedMotion.matches);
      // Same venue spotlights with values reset by the baseline per-frame lighting above.
      warmAmberSpot.intensity+=f.amber;
      cyanRimSpot.intensity+=f.cyan;
      const w=warmAmberSpot.target.position,h=cyanRimSpot.target.position;
      w.y+=(rooY+f.focusY-w.y)*f.aim;w.z+=(rooZ+f.focusZ-w.z)*f.aim;
      h.y+=(rooY+f.focusY+f.leadY-h.y)*f.aim;h.z+=(rooZ-h.z)*f.aim;
      const spot=rooHit?.witness;
      if(!spot||f.contact<=0)return;
      matrixCoreLight.intensity+=ROO_CONTACT_STYLE.pointBoost*f.contact;
      const lp=matrixCoreLight.position;
      lp.x+=(spot[0]-lp.x)*f.contact;lp.y+=(spot[1]+.08-lp.y)*f.contact;lp.z+=(spot[2]-lp.z)*f.contact;
      // A short visual stand-off keeps the surface witness readable without changing the contact query.
      rooContactArc.position.set(spot[0],spot[1]+ROO_CONTACT_STYLE.standOff,spot[2]);
      rooContactArc.rotation.set(ROO_CONTACT_STYLE.pitch,actorYaw,ROO_CONTACT_STYLE.roll);
      rooContactArc.scale.setScalar(f.arc);
      rooContactArcMaterial.opacity=ROO_CONTACT_STYLE.opacity*f.contact;
      rooContactArc.visible=true;
    };
    const chooseRooShot=()=>{
      if(cameraPreset!=='hero_low'||userOrbiting||introActive||showcaseActive)return null;
      const attack=rooCast?.live?rooCast:undefined;
      const c=attack?.move==='release'?attack:undefined;
      const load=attack?.move==='compress'?attack.clock/ROO_TIMES.compress:undefined;
      const recover=combatState.active&&targetProgress===null&&rooRecoveredHit&&rooRecoverAt>=0&&elapsedSec-rooRecoverAt<.34?
         (elapsedSec-rooRecoverAt)/.34:undefined;
      const a={form:c?.form??(progress<.50?'vehicle':'robot') as RooForm,yaw:actorYaw,aspect:camera.aspect,
        side:c?.side??rooSide,phase:c?c.clock/ROO_TIMES.release:undefined,confirmed:c?rooHit?.phase:undefined,
        load,recover,reduced:reducedMotion.matches};
      const target=c&&rooHit?combatState.drones.find(d=>d.alive&&d.id===rooHit?.id):undefined;
      return rooPortrait({...a,points:forgeRig.getRooProjection(rooPortraitAxes(a)),
        impact:target?[target.x,target.y,target.z]:c?rooHit?.point:undefined,radius:c?rooHit?.radius:undefined});
    };
    const stepTigerFrame=(dt:number,fwd:number,turn:number)=>{
      if(stratosphereBiome.isActive()||abyssalBiome.isActive()||introActive||showcaseActive)return;
      const a=pilotActor(),c=tigerCast,old=tigerZ;
      let pose:TigerPose|null=null,fold=false,beat=-1,done=false;
      if(tigerLoad&&(fwd<0||!tigerWindow(tigerLoad,a.form,tigerSide,Math.max(elapsedSec,tigerLoad.readyAt),a.x,tigerZ,a.yaw)))tigerLoad=undefined;
      if(a.transforming||targetProgress!==null){
        if(!tigerWasFold){tigerCarry=tigerLast;tigerCarryAngle=[flipPivotGroup.rotation.x,flipPivotGroup.rotation.z];}
        if(c)clearTiger();
        tigerLoad=undefined;tigerBias=[0,0,0,0];fold=true;
        const p=tigerFoldCarry(progress,tigerSide,tigerCarry),w=p&&p.form===tigerCarry?.form?p.fold??0:0;
        pose=p??null;flipPivotGroup.rotation.set(tigerCarryAngle[0]*w,0,tigerCarryAngle[1]*w);
      }else if(c&&c.form===a.form&&c.combat===combatState.active){
        const q=tigerTick(c.clock,dt,c.move,c.i);c.clock=q.clock;done=q.done;
        const v=sampleTiger(c.move,q.u,c.form,c.side,c.entry,tigerHigh,c.from),d=tigerSpace(c.yaw,v.x,v.z);
        actorLaneX=clamp(c.x+d.x,-5.2,5.2);tigerZ=clamp(c.z+d.z,-9,14);actorYaw=c.yaw+v.yaw;
        pose=v.pose;pose.bias=tigerBias;
        if(q.beat&&c.combat){
          beat=c.i++;pose.probe=c.move==='compress'?'plant':'tip';
          pose.checking=c.move==='cross'&&beat===1?-c.side as TigerSide:c.side;
        }
        flipPivotGroup.rotation.set(v.pitch,0,v.roll);
      }else{
        if(c)clearTiger();
        const on=flightModeRef.current;
        if(on)actorYaw=tigerTurn(actorYaw,turn,dt,a.form);
        tigerDrive=stepTigerDrive(tigerDrive,on?fwd:0,dt,a.form,actorYaw,{x:actorLaneX,z:tigerZ});
        const f=tigerSpace(actorYaw,0,tigerDrive.ds);
        actorLaneX=clamp(actorLaneX+f.x,-5.2,5.2);tigerZ=clamp(tigerZ+f.z,-9,14);
        pose=tigerWalking(tigerDrive,a.form,tigerSide);pose.bias=tigerBias;
        flipPivotGroup.rotation.set(0,0,0);
      }
      tigerWasFold=fold;if(!fold&&pose)tigerLast=pose;
      flipPivotGroup.position.y=tigerY;truckSprintZ=tigerZ;
      return {pose,fold,beat,done,v:(tigerZ-old)/Math.max(.001,dt)};
    };
    const settleTigerFrame=(dt:number,pose:TigerPose|null,fold:boolean,beat:number,done:boolean)=>{
      const p=pose??tigerRest(progress<.5?'vehicle':'robot',tigerSide),g=forgeRig.getTigerGround(),v=solveTigerFloor(g.floor,g.pads,p,dt);
      tigerY=flipPivotGroup.position.y+=v.dy;signatureLift=tigerY;
      if(fold)return;
      tigerBias=v.bias;
      const c=tigerCast;
      if(c?.combat&&beat>=0&&p.checking!==undefined){
        if(c.move==='compress'){
          if(tigerSupported(c.form,c.side,v.loaded)){
            const readyAt=elapsedSec+TIGER_DUR.compress*(1-.71);
            tigerLoad={form:c.form,side:c.side,readyAt,until:readyAt+1.14,fromX:actorLaneX,fromZ:tigerZ,yaw:actorYaw,entry:c.entry};
            showPilotHint('已由真实承点接住前步；等收足后短窗口接 T','#f4a45e');audio.triggerTitaniumProbePing();
          }else showPilotHint('承掌或足未落稳，本次移重未建立','#f4a45e');
        }else if(c.move==='pounce'||c.move==='tap'||c.move==='slash'||c.move==='cross'){
          const hit=tigerResolve(combatState,c.move,c.form,p.checking,v.loaded,forgeRig.getTigerClaws(),elapsedSec,actorYaw,c.seen);
          if(hit){
            c.seen.add(hit.id);if(c.move==='pounce')tigerHit={...hit,phase:c.clock/TIGER_DUR.pounce};
            audio.triggerHeavyImpact(c.move==='pounce'?.42:.26);
          }
        }
        emitCombatHudIfChanged(true);
      }
      if(c&&done){
        clearTiger();const next=tigerDemo.shift();if(next)startTiger(next,true);
      }
    };
    const chooseTigerShot=()=>{
      if(cameraPreset!=='hero_low'||userOrbiting||introActive||showcaseActive)return null;
      const c=tigerHit&&tigerCast?.move==='pounce'?tigerCast:undefined;
      const a={form:c?.form??(progress<.50?'vehicle':'robot') as TigerForm,yaw:actorYaw,aspect:camera.aspect,
        side:c?.side??tigerSide,phase:c?c.clock/TIGER_DUR.pounce:undefined,confirmed:c?tigerHit?.phase:undefined,reduced:reducedMotion.matches};
      const target=c?combatState.drones.find(d=>d.alive&&d.id===tigerHit?.id):undefined;
      return tigerCamera({...a,points:forgeRig.getTigerProjection(tigerCameraAxes(a)),
        impact:target?[target.x,target.y,target.z]:c?tigerHit?.point:undefined,radius:c?tigerHit?.radius:undefined});
    };
    const stepPandaFrame=(simDt:number,fwd:number,turn:number)=>{
      if(stratosphereBiome.isActive()||abyssalBiome.isActive()||introActive||showcaseActive)return;
      let pandaBeat=-1,pandaFolding=false,pandaDone=false,pose:PandaPose|null=null;
      const a=pilotActor(),c=pandaAction,old=pandaZ;
      if(pandaGrip&&!pandaLoadedSeat(pandaGrip,a.form,pandaSide,elapsedSec,a.x,pandaZ,a.yaw))pandaGrip=undefined;
      if(a.transforming||targetProgress!==null){
        if(!pandaWasFold){pandaCarry=pandaLast;pandaCarryAngles=[flipPivotGroup.rotation.x,flipPivotGroup.rotation.z];}
        if(c)clearPanda();pandaGrip=undefined;pandaBias=[0,0,0,0];pandaHold=0;pandaFolding=true;
        const p=pandaFoldPose(progress,pandaSide,pandaCarry),w=p&&p.form===pandaCarry?.form?p.foldMix??0:0;
        pose=p??null;
        flipPivotGroup.position.y=pandaY;
        flipPivotGroup.rotation.set(pandaCarryAngles[0]*w,0,pandaCarryAngles[1]*w);
      }else if(c&&c.form===a.form&&c.combat===combatState.active){
        const q=advancePanda(c.clock,simDt,c.move,c.beat);c.clock=q.clock;pandaDone=q.done;
        const shot=samplePanda(c.move,q.u,c.form,c.side,c.entry,c.grasp,pandaHigh),p=shot.pose;
        const h=pandaTravel(c.yaw,shot.x,shot.z);
        actorLaneX=clamp(c.x+h.x,-5.2,5.2);pandaZ=clamp(c.z+h.z,-9,14);actorYaw=c.yaw+shot.yaw;
        p.bias=pandaBias;
        if(q.beat&&c.combat){
          pandaBeat=c.beat++;p.probe=c.move==='seat'?'seat':'strike';p.tip=c.move==='exchange'&&pandaBeat===1?-1:1;
        }
        pose=p;
        flipPivotGroup.position.y=pandaY;
        flipPivotGroup.rotation.set(shot.pitch,0,shot.roll);
      }else{
        if(c)clearPanda();
        const on=flightModeRef.current,drive=stepPandaStride(pandaStride,on?fwd:0,simDt,a.form);pandaStride=drive;
        if(on)actorYaw=pandaTurn(actorYaw,turn,simDt,a.form);
        const v=pandaTravel(actorYaw,0,drive.delta);
        actorLaneX=clamp(actorLaneX+v.x,-5.2,5.2);pandaZ=clamp(pandaZ+v.z,-9,14);
        const goal=pandaGrip?1:0;
        pandaHold=goal+(pandaHold-goal)*Math.exp(-simDt*15);
        if(pandaHold<.0001)pandaHold=0;
        const p=pandaHold?pandaHoldPose(a.form,pandaHeldSide,pandaHold,pandaHigh):pandaWalk(drive,a.form,pandaSide);
        p.bias=pandaBias;pose=p;
        flipPivotGroup.position.y=pandaY;flipPivotGroup.rotation.set(0,0,0);
      }
      pandaWasFold=pandaFolding;
      if(!pandaFolding&&pose)pandaLast=pose;
      truckSprintZ=pandaZ;
      return {pose,beat:pandaBeat,folding:pandaFolding,done:pandaDone,drive:(pandaZ-old)/Math.max(.001,simDt)};
    };
    const settlePandaFrame=(simDt:number,pose:PandaPose|null,pandaBeat:number,pandaFolding:boolean,pandaDone:boolean)=>{
      const p=pose??pandaRest(progress<.5?'vehicle':'robot',pandaSide);
      const g=forgeRig.getPandaGround(),f=pandaGroundFix(g.floor,g.pads,p,simDt);
      pandaY=flipPivotGroup.position.y+=f.dy;signatureLift=pandaY;
      if(!pandaFolding){
        pandaBias=f.next;
        const c=pandaAction;
        if(c?.combat&&pandaBeat>=0&&p.probe){
          const shapes=forgeRig.getPandaShapes(),bank=c.move==='exchange'&&pandaBeat===1?-c.side as PandaSide:c.side;
          if(c.move==='seat'){
            if(pandaGripContact(c.form,bank,f.loaded,shapes)){
              pandaGrip={form:c.form,side:bank,until:elapsedSec+2.30,supportX:actorLaneX,supportZ:pandaZ,supportYaw:actorYaw};
              pandaHeldSide=bank;showPilotHint('实掌接竹 · 趁杆未脱手按 T','#58cfac');audio.triggerTitaniumProbePing();
            }else showPilotHint('手掌没扣住实体杆，或承点不稳','#58cfac');
          }else if(c.move==='return'||c.move==='guide'||c.move==='touch'||c.move==='exchange'){
            const hit=pandaGripContact(c.form,bank,f.loaded,shapes,true)
              ?pandaResolve(combatState,c.move,c.form,bank,f.loaded,shapes.tip,elapsedSec,c.seen):null;
            if(hit){
              c.seen.add(hit.id);if(c.move==='return')pandaConfirm={...hit,phase:c.clock/PANDA_LENGTH.return};
              audio.triggerHeavyImpact(c.move==='return'?.38:.26);
            }
          }
          emitCombatHudIfChanged(true);
        }
        if(c&&pandaDone){
          if(c.move==='seat'){pandaHold=1;pandaHeldSide=c.side;}
          clearPanda();
          const next=pandaDemo.shift();if(next)startPanda(next,true);
        }
      }
    };
    const choosePandaShot=()=>{
      if(cameraPreset!=='hero_low'||userOrbiting||introActive||showcaseActive)return null;
      const c=pandaConfirm&&pandaAction?.move==='return'?pandaAction:undefined;
      const a={form:c?.form??(progress<.50?'vehicle':'robot') as PandaForm,yaw:actorYaw,aspect:camera.aspect,
        side:c?.side??pandaSide,phase:c?c.clock/PANDA_LENGTH.return:undefined,confirmed:c?pandaConfirm?.phase:undefined,reduced:reducedMotion.matches};
      const d=c?combatState.drones.find(t=>t.alive&&t.id===pandaConfirm?.id):undefined;
      return pandaCamera({...a,points:forgeRig.getPandaProjection(pandaCameraAxes(a)),
        impact:d?[d.x,d.y,d.z]:c?pandaConfirm?.point:undefined,radius:c?pandaConfirm?.radius:undefined});
    };
    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const rawMs = now - lastMs;
      const dt = clamp(rawMs / 1000, 0.004, isSoftwareGl ? 0.42 : 0.075);
      lastMs = now;

      const lab = labStateRef.current;
      const bulletScale = lab.bulletTimeHold ? 0.10 : 1.0;

      // Sync IMAX Optics, Shader Uniforms, Anomaly Behavior & Audio Mix (Zero-GC)
      syncBiomeForCharacter(characterIdRef.current);
      forgeRig.setAnomalyBehaviorMode(lab.anomalyBehaviorMode, lab.anomalyBehaviorIntensity);
      if (container.dataset.anomalyBehavior !== lab.anomalyBehaviorMode) {
        container.dataset.anomalyBehavior = lab.anomalyBehaviorMode;
      }
      const optPreset = OPTICAL_PRESET_TABLE[lab.opticalPreset];
      renderer.toneMappingExposure = lab.exposure;
      keyLightColorScratch.set(optPreset.keyLightTempHex);
      if (abyssalBiome.isActive()) {
        keyLightColorScratch.lerp(keyLightAbyssalTint, 0.62);
      } else if (stratosphereBiome.isActive()) {
        keyLightColorScratch.lerp(keyLightStratosphereTint, 0.58);
      }
      heroKeyLight.color.copy(keyLightColorScratch);
      cyanRimSpot.intensity = optPreset.rimCyanIntensity * 48.0;
      warmAmberSpot.intensity = optPreset.underglowIntensity * 82.0;
      if (bloomPass) {
        bloomPass.strength = lab.bloomStrength;
        bloomPass.threshold = lab.bloomThreshold;
      }
      if (imaxOpticsPass) {
        imaxOpticsPass.uniforms.uAnamorphicStreak.value = lab.anamorphicStreak;
        imaxOpticsPass.uniforms.uTime.value = elapsedSec;
      }
      // Highway surface calibration. The road is the speed reference and the
      // backdrop of every sword swing, so its specular band must stay wide and
      // dim: a tight wet highlight would slice the blade trail in half.
      roadMat.roughness = lab.wetRoadReflection ? 0.46 : 0.95;
      roadMat.metalness = lab.wetRoadReflection ? 0.14 : 0.03;
      roadMat.envMapIntensity = lab.wetRoadReflection ? 0.55 : 0.10;

      FORGE_GLOBAL_SHADER_UNIFORMS.uTime.value = elapsedSec;
      FORGE_GLOBAL_SHADER_UNIFORMS.uEdgeWear.value = lab.edgeWear;
      FORGE_GLOBAL_SHADER_UNIFORMS.uFeaMode.value = lab.caeMode === 'fea_stress' ? 1.0 : 0.0;
      FORGE_GLOBAL_SHADER_UNIFORMS.uFeaColormap.value =
        lab.feaColormap === 'turbo' ? 0.0 : lab.feaColormap === 'inferno' ? 1.0 : 2.0;

      audio.setLabAudioMix(lab.servoWhineGain, lab.subBassGain);

      // Sim-Level Hitstop Freeze (`40~60ms` 卡肉顿帧) + 0.10x Bullet-Time Dilation
      hitstopTimer = Math.max(0, hitstopTimer - dt);
      const simDt = (lab.hitstopEnabled && hitstopTimer > 0.001 ? 0.0 : dt) * bulletScale;
      elapsedSec += simDt > 0 ? simDt : dt * 0.25;
      prevProgress = progress;
      brakeHissCooldown = Math.max(0, brakeHissCooldown - dt);
      beastFootfallCooldown = Math.max(0, beastFootfallCooldown - dt);

      // Dynamic overlay parameters for this frame
      let frameSlamCrouch = 0;
      let frameSlamStrike = 0;
      let frameSlamTorsoPitch = 0;
      let frameSlamTorsoYaw = 0;
      let frameSlamLeftSweep = 0;
      let frameSlamKneeSplit = 0;
      let frameMeteorGlow = 0;
      let frameJetpackBoost = 0;
      let frameMatrixOverload = 0;
      let frameCoatWingFlare = 0;
      let frameMeleeComboU = 0;
      let frameCannonBlastU = 0;
      let frameCombatSlideZ = 0;
      let frameSkillLateralX = 0;
      let frameCombatFovKick = 0;
      let frameSkillRArmPitch = 0;
      let frameSkillRArmYaw = 0;
      let frameSkillLArmPitch = 0;
      let frameSkillLArmYaw = 0;
      let frameSkillHeadYaw = 0;
      let frameSkillSpearStrike01 = 0;
      let frameSkillTailWhip = 0;
      let frameSkillCrusherSnap01 = 0;
      let frameRigPitchRad = 0;
      let frameRigYawRad = 0;
      let frameRigRollRad = 0;
      let frameConstructActive = false;
      let frameConstructMode: SkillConstructMode = 'optimus_sakuga';
      let frameConstructU = 0;
      let frameConstructPrimHex = '#00d8ff';
      let frameConstructSecHex = '#ff8811';
      optimusSakugaScratch.active = false;
      optimusSakugaScratch.chestWindowOpenRad = 0;

      // Sample the visual loadout on the accepted body's clock. These effects never
      // start another cast, move the actor or resolve a second damage event.
      let bodyConstruct = false;
      let bodyImpact = false;
      const sampleBodyVfx = (kind: CharacterSkillKind, u: number, impact = false) => {
        const id = characterIdRef.current;
        const spec = getCharacterSkillLoadout(id)[kind];
        frameConstructActive = bodyConstruct = true;
        frameConstructMode = resolveSkillConstructMode(id, spec);
        frameConstructU = u;
        frameConstructPrimHex = spec.primaryHex;
        frameConstructSecHex = spec.secondaryHex;
        bodyImpact = impact;
        if (id.startsWith('j_') && id !== 'j_brachiosaurus' && spec.beamIntensity > 0) {
          evaluateCharacterSkillKinematicsInPlace(spec, u, evalSkillScratch);
          frameSkillBeamIntensity = evalSkillScratch.beamIntensity;
          frameSkillBeamOrigin = spec.beamOrigin ?? 'weapon_muzzle';
          frameSkillBeamPitchRad = spec.beamPitchRad ?? 0;
          frameBeamPrimaryHex = spec.primaryHex;
          frameBeamSecondaryHex = spec.secondaryHex;
        }
      };
      beastPulseScratch.speedSurgeMult = 1.0;
      beastPulseScratch.bionicPulse01 = 0.0;
      beastPulseScratch.footfallTrigger = false;
      let extraHoverLiftY = 0,crabCenterShift=0;
      let crabForgeBeat:number|null=null,falconBeat:number|null=null;
      let falconDeckWeight=0;
      let activeSlamU = -1;
      let frameSkillBeamIntensity = 0;
      let frameBodySignature: SignatureArticulation | null = null;
      let rhinoBeat:number|null=null,sharkBeat:number|null=null;
      let sharkOwnPose=false,scorpionOwnPose=false,scorpionBeat=false,batOwnPose=false,batBeat=false,elephantPose:ElephantPose|null=null,elephantBeat=false,elephantAnchored:boolean[]=[],chameleonPose:ChameleonPose|null=null,chameleonBeat=false,chameleonAnchored:boolean[]=[];
      let rhinoPose:RhinoPose|null=null,jellyPose:JellyPose|null=null,jellyBeat:number|null=null,jellySenseDt=0,triPose:TriPose|null=null,triBeat:number|null=null,triLoaded:boolean[]=[];
      let triFolding=false;
      let octopusImpact: SignatureSlot | null=null;
      let octopusForgeBeat:'scrape'|'pressure'|'sonar'|null=null;
      let stegoGroundBeat:'fore'|'hind'|'blade'|'launch'|'draw-oblique'|'draw-axial'|null=null;
      let stegoImpact:{slot:SignatureSlot;beat:StegoBeat}|null=null;
      let crabImpact: {slot:SignatureSlot;beat:CrabBeat} | null=null;
      let frameSkillBeamOrigin: SkillBeamOriginKind = 'weapon_muzzle';
      let frameSkillBeamPitchRad = -0.22;
      let frameBeamPrimaryHex: string | undefined;
      let frameBeamSecondaryHex: string | undefined;
      let showcaseCutLabel: string | null = null;
      let showcaseCameraShot: ReturnType<typeof evaluateForgeCameraShot> | null = null;

      aimPreviewHoldTimer = Math.max(0, aimPreviewHoldTimer - dt);

      // Sync prop-driven character selection if changed externally
      if (forgeRig.getCharacter() !== characterIdRef.current) {
        forgeRig.setCharacter(characterIdRef.current);
      }

      // 1. Handle WASD / Arrow Driving & Mecha Stride Input
      // A Siege cast plants the support feet. Held drive input stays held and
      // resumes after recovery; it does not move the physical contact frame.
      const crabPlanted=crabBattleCastActive && combatState.active && signatureCast?.kit==='m_crab' &&
        canCrabBattleArticulate(pilotActor());
      const nativeStego=characterIdRef.current==='j_stegosaurus';
      const stegoPlanted=stegoBattleCastActive && signatureCast?.kit==='j_stegosaurus' &&
        canStegoBattleArticulate(pilotActor());
      const movingStego=stegoForgeAction!==null && stegoForgeAction.move!=='lattice' && characterIdRef.current==='j_stegosaurus';
      const nativeOct=characterIdRef.current==='m_octopus',movingOctopus=nativeOct&&octopusForgeAction!==null;
      const nativeCrab=characterIdRef.current==='m_crab', movingCrab=nativeCrab&&crabForgeAction!==null;
      const crawlingCrab=nativeCrab&&flightModeRef.current;
      const nativeFalcon=characterIdRef.current==='cyber_falcon',movingFalcon=nativeFalcon&&falconAction!==null;
      const nativeRhino=characterIdRef.current==='b_rhino',movingRhino=nativeRhino&&rhinoAction!==null;
      const nativeSilk=characterIdRef.current==='spider';if(!nativeSilk)silkStatus=undefined;
      const nativeSky=characterIdRef.current==='skydragon';
      const nativeZhu=characterIdRef.current==='sh_zhuque';
      const nativePtera=characterIdRef.current==='j_pteranodon';
      const nativeAllo=characterIdRef.current==='j_allosaurus';
      const nativeDilo=characterIdRef.current==='j_dilophosaurus';
      const nativePara=characterIdRef.current==='j_parasaurolophus';
      const nativeAnkylo=characterIdRef.current==='j_ankylosaurus';
      const nativeSpino=characterIdRef.current==='j_spinosaurus';
      const nativeRaptor=characterIdRef.current==='j_velociraptor';
      const nativeBrachio=characterIdRef.current==='j_brachiosaurus';
      const nativeGrim=characterIdRef.current==='grimlock';if(!nativeGrim)grimStatus=undefined;
      const nativeDev=characterIdRef.current==='devastator';if(!nativeDev)devStatus=undefined;
      const nativeSuperion=characterIdRef.current==='superion';
      if(!nativeSuperion)superionStatus=undefined;
      const nativeBee=characterIdRef.current==='bumblebee',nativeOp=characterIdRef.current==='optimus',nativeCroc=characterIdRef.current==='b_crocodile',nativeChimp=characterIdRef.current==='b_chimp',nativePanda=characterIdRef.current==='b_panda',nativeTiger=characterIdRef.current==='b_tiger';
      const nativeRoo=characterIdRef.current==='b_kangaroo';
      const groundedMammal=nativeChimp||nativePanda||nativeTiger||nativeRoo;
      const nativeDragon=characterIdRef.current==='i_dragonfly';
      const nativeBat=characterIdRef.current==='b_bat',nativeElephant=characterIdRef.current==='b_elephant',nativeChameleon=characterIdRef.current==='b_chameleon',nativeJelly=characterIdRef.current==='m_jellyfish',nativeTri=characterIdRef.current==='j_triceratops';
      const nativeScorpion=characterIdRef.current==='b_scorpion';
      const nativeShark=characterIdRef.current==='b_shark',movingShark=nativeShark&&sharkAction!==null;
      const axes=readFalconAxes(heldKeys,nativeStego?readRhinoPointers(stegoTouch):nativeCrab?readRhinoPointers(crabTouch):nativeOct?readRhinoPointers(octopusTouch):nativeSilk?readRhinoPointers(silkTouch):nativeGrim?readRhinoPointers(grimTouch):nativeDev?readRhinoPointers(devTouch):nativeSuperion?readRhinoPointers(suTouch):nativeBee?readRhinoPointers(beeTouch):nativeOp?readRhinoPointers(opTouch):nativeRoo?readRhinoPointers(rooTouch):nativeTiger?readRhinoPointers(tigerTouch):nativePanda?readRhinoPointers(pandaTouch):nativeChimp?readRhinoPointers(chimpTouch):nativeCroc?readRhinoPointers(crocTouch):nativeDragon?readRhinoPointers(dragonTouch):nativeTri?readRhinoPointers(triTouch):nativeJelly?readRhinoPointers(jellyTouch):nativeChameleon?readRhinoPointers(chameleonTouch):nativeElephant?readRhinoPointers(elephantTouch):nativeBat?readRhinoPointers(batTouch):nativeScorpion?readRhinoPointers(scorpionTouch):nativeShark?readRhinoPointers(sharkTouch):nativeRhino?readRhinoPointers(rhinoTouch):falconTouch,
        nativeStego||nativeCrab||nativeOct||nativeSilk||nativeOp||(nativeGrim||nativeDev||nativeSuperion||nativeBee||groundedMammal||nativeCroc||nativeDragon||nativeRhino||nativeFalcon||nativeShark||nativeScorpion||nativeBat||nativeElephant||nativeChameleon||nativeJelly||nativeTri)&&flightModeRef.current);
      if(nativeStego&&stegoDemoActive&&(axes.forward!==0||axes.turn!==0)){
        stegoDemo=[];stegoDemoActive=false;clearStegoForgeAction();
      }
      const fwd = crabPlanted||stegoPlanted||movingStego||movingOctopus||movingCrab||movingFalcon||movingRhino||movingShark ? 0 : axes.forward;
      const turn = crabPlanted||stegoPlanted||movingStego||movingOctopus||movingCrab||movingFalcon||movingRhino||movingShark ? 0 : axes.turn;

      if (fwd !== 0 || turn !== 0) {
        abortScriptedModesIfNeeded();
        cancelXRayOnAction('drive');
      }

      // 2A. 9.8s 5-Cut Blockbuster Director Showcase (`🎬 大片连招秀`)
      if(showcaseActive&&characterIdRef.current==='m_crab'){
        showcaseElapsed+=simDt;
        const shot=sampleCrabCinematic(showcaseElapsed,progress<.25?'vehicle':'robot',reducedMotion.matches);
        frameBodySignature=shot.articulation;crabCenterShift=shot.shift;
        showcaseCutLabel='底栖展示 · '+CRAB_FORGE_NAME[shot.move];
        driveSpeedMps=0;actorLaneX=truckSprintZ=0;actorYaw=shot.yaw;
        forgeRig.root.position.set(0,0,0);
        flipPivotGroup.position.set(0,0,0);flipPivotGroup.rotation.set(0,0,0);
        if(shot.done){setShowcaseActive(false);actorYaw=0;}
      }else if(showcaseActive&&characterIdRef.current==='m_octopus'){
        showcaseElapsed+=simDt;
        const shot=sampleOctopusCinematic(showcaseElapsed,progress<.25?'vehicle':'robot',reducedMotion.matches);
        frameBodySignature=shot.articulation;
        showcaseCutLabel='深海展示 · '+OCTOPUS_FORGE_NAME[shot.move];
        driveSpeedMps=0;actorLaneX=0;actorYaw=0;truckSprintZ=shot.travel;
        extraHoverLiftY=Math.max(0,shot.lift);
        forgeRig.root.position.set(0,0,0);
        flipPivotGroup.position.set(0,extraHoverLiftY,0);
        flipPivotGroup.rotation.set(shot.pitch,0,0);
        if(shot.done){setShowcaseActive(false);truckSprintZ=0;}
      }else if (showcaseActive) {
        showcaseElapsed += simDt;
        const sc = evaluateBlockbusterShowcase(showcaseElapsed);
        showcaseCutLabel = sc.cutLabel;
        showcaseCameraShot = sc.camera;
        progress = sc.progress;
        truckSprintZ = sc.truckSprintZ;
        driveSpeedMps = sc.driveSpeedMps;
        actorLaneX = 0;
        actorYaw = 0;

        if (sc.groundSlamU > 0) {
          const gs = computeGroundSlamKinematics(sc.groundSlamU);
          extraHoverLiftY += gs.liftY;
          if (gs.liftY > maxObservedSlamApex) maxObservedSlamApex = gs.liftY;
          frameSlamCrouch = gs.crouchDepth;
          frameSlamStrike = gs.strikeDrive;
          frameSlamTorsoPitch = gs.torsoPitchRad;
          frameSlamTorsoYaw = gs.torsoYawRad;
          frameSlamLeftSweep = gs.leftArmSweep;
          frameSlamKneeSplit = gs.kneeLungeSplit;
          frameMeteorGlow = gs.meteorGlow01;
        }
        frameJetpackBoost = Math.max(frameJetpackBoost, sc.jetpackBoost);
        extraHoverLiftY += sc.jetpackHoverY;
        frameMatrixOverload = sc.matrixOverload;

        if (sc.swordSlashPhase > 0) {
          if (!swordActive) {
            trailPrimed = false;
            meleeComboWaveMask = 0;
            lastMeleeSoundStep = 0;
          }
          swordActive = true;
          swordSlashPhase = sc.swordSlashPhase;
          frameMeleeComboU = sc.swordSlashPhase;
          swordTrailFade = 1.0;

          const scMc = computeHeavyMeleeComboKinematics(frameMeleeComboU);
          frameCombatSlideZ += scMc.forwardLungeZ;
          extraHoverLiftY += scMc.hopLiftY;
          if (scMc.comboStep !== 0 && scMc.comboStep !== lastMeleeSoundStep) {
            lastMeleeSoundStep = scMc.comboStep;
            audio.triggerHeavyMeleeStrike(scMc.comboStep);
          }
          if (scMc.spawnSlashWaveId !== 0) {
            const wBit = 1 << scMc.spawnSlashWaveId;
            if ((meleeComboWaveMask & wBit) === 0) {
              meleeComboWaveMask |= wBit;
              forgeRig.getSwordBladeEndpoints(curBladeRoot, curBladeTip);
              cleaveOriginScratch.lerpVectors(curBladeRoot, curBladeTip, 0.55);
              aaaVfx.spawnMeleeCleaveWave(scMc.spawnSlashWaveId, cleaveOriginScratch, actorYaw);
              cameraTrauma = Math.max(cameraTrauma, 0.52);
            }
          }
        } else if (sc.cutIndex !== 4) {
          swordActive = false;
          swordSlashPhase = 0;
        }

        if (sc.fireCannonIndex >= 0 && sc.fireCannonIndex !== lastShowcaseSalvoIdx) {
          lastShowcaseSalvoIdx = sc.fireCannonIndex;
          fireInstantRailSlugSalvoNow();
        }

        if (sc.cutIndex === 2 && sc.triggerShockwaveImpact && !showcaseShockwaveFiredCut2) {
          showcaseShockwaveFiredCut2 = true;
          cameraTrauma = Math.max(cameraTrauma, 0.62);
          audio.triggerHeavyImpact(1.2);
          triggerGroundShockwaveBurst(0, 0, false);
        }
        if (sc.cutIndex === 3 && sc.triggerShockwaveImpact && !showcaseShockwaveFiredCut3) {
          showcaseShockwaveFiredCut3 = true;
          cameraTrauma = Math.max(cameraTrauma, 0.92);
          audio.triggerHeavyImpact(1.45);
          triggerGroundShockwaveBurst(0, 0.85, false);
          aaaVfx.trigger3DCraterImpact(0, 0.92, 0.88, 3.35, 4.5);
          aaaVfx.triggerPlasmaDetonationAt(0, 0.0, 0.92, 1.05);
        }
        if (sc.cutIndex === 5 && sc.matrixOverload > 0.05 && sc.matrixOverload < 0.25) {
          opticGlintTimer = Math.max(opticGlintTimer, 0.45);
        }

        // Aerial flip pivot for Showcase Cut 2
        if (sc.jumpU >= 0) {
          const jf = computeJumpFlipKinematics(sc.jumpU, progress);
          extraHoverLiftY += jf.liftY;
          lastJumpMinWorldY = jf.minWorldY;
          if (jf.liftY > maxObservedJumpApex) maxObservedJumpApex = jf.liftY;
          flipPivotGroup.position.set(0, jf.worldPivotY, jf.pivotZ);
          flipPivotGroup.rotation.set(jf.pitchRad, 0, 0);
          forgeRig.root.position.set(0, -jf.pivotY, -jf.pivotZ);
        } else {
          flipPivotGroup.position.set(0, extraHoverLiftY, 0);
          flipPivotGroup.rotation.set(0, 0, 0);
          forgeRig.root.position.set(0, 0, 0);
        }

        if (showcaseElapsed >= BLOCKBUSTER_SHOWCASE_DURATION_SEC) {
          setShowcaseActive(false);
          progress = 1.0;
          swordActive = false;
          swordSlashPhase = 0;
        }
      } else if (introActive) {
        // 2B. 4-Cut IMAX Blockbuster Opening Intro Sequence (`5.20s` Cybertronian Awakening!)
        introElapsed += dt;
        const curMeta =
          FORGE_CHARACTER_ROSTER.find((c) => c.id === characterIdRef.current) ??
          FORGE_CHARACTER_ROSTER[0];
        if (introElapsed < INTRO_SPRINT_SEC) {
          // Cut 1 [0.00..1.30s]: Ultra-low asphalt speed-streak sprint toward camera
          const u1 = clamp01(introElapsed / INTRO_SPRINT_SEC);
          const ease1 = 1 - Math.pow(1 - u1, 2.2);
          truckSprintZ = -28.0 + ease1 * 21.5; // -28.0m -> -6.5m
          progress = 0.0;
          driveSpeedMps = 31.0 - ease1 * 4.0;
          showcaseCutLabel = `🎬 IMAX 开场 Cut 1/4 · 暗夜贴地极速冲刺 · ${curMeta.shortLabel} 破雾入画`;
        } else if (introElapsed < INTRO_BRAKE_SEC) {
          // Cut 2 [1.30..2.25s]: Whip-pan power-brake sparks + Wave-1 pressurized steam unlock
          const u2 = clamp01((introElapsed - INTRO_SPRINT_SEC) / (INTRO_BRAKE_SEC - INTRO_SPRINT_SEC));
          const ease2 = 1 - Math.pow(1 - u2, 2.6);
          truckSprintZ = -6.5 * (1 - ease2);
          progress = smoothstep(0.18, 1.0, u2) * 0.24;
          driveSpeedMps = 27.0 * (1 - ease2 * 0.72);
          showcaseCutLabel = `🎬 IMAX 开场 Cut 2/4 · 急刹擦地火花雨 · 高压蒸汽外甲弹开解锁`;
          if (!introBrakeSparksFired) {
            introBrakeSparksFired = true;
            audio.triggerBrakeHiss(0.95);
            emitSteamVentBurst(0, truckSprintZ, 16);
            emitSparks(-0.92, 0.1, truckSprintZ + 0.6, 28, 2.2);
            emitSparks(0.92, 0.1, truckSprintZ + 0.6, 28, 2.2);
          }
        } else if (introElapsed < INTRO_ASCEND_SEC) {
          // Cut 3 [2.25..4.30s]: 360° ascending orbital bullet-time transformation
          const u3 = clamp01((introElapsed - INTRO_BRAKE_SEC) / (INTRO_ASCEND_SEC - INTRO_BRAKE_SEC));
          truckSprintZ = 0.0;
          progress = 0.24 + u3 * 0.72;
          driveSpeedMps = THREE.MathUtils.damp(driveSpeedMps, 1.2 * (1 - u3), 4.5, dt);
          showcaseCutLabel = `🎬 IMAX 开场 Cut 3/4 · 360° 子弹时间环绕重组 · 2,480 件纳米模块咬合`;
          const curChar = characterIdRef.current;
          if (isInsectFiveCharacter(curChar)) {
            evaluateInsectFiveWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isAbyssalPackFiveCharacter(curChar)) {
            evaluateAbyssalPackWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isDeepSeaFiveCharacter(curChar)) {
            evaluateDeepSeaFiveWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isIconicFourAnimalCharacter(curChar)) {
            evaluateIconicAnimalWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (curChar!=='b_kangaroo'&&isWildFiveAnimalCharacter(curChar)) {
            evaluateWildFiveWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isNightmareHorrorCharacter(curChar)) {
            evaluateNightmareHorrorWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isArthropodAvianMarineCharacter(curChar)) {
            evaluateArthropodWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isJurassicTenCharacter(curChar)) {
            evaluateJurassicWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (curChar!=='b_tiger'&&curChar!=='b_panda'&&curChar!=='b_chimp'&&isMammalSevenCharacter(curChar)) {
            evaluateMammalWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else {
            evaluateClassicWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          }
          if (rigTrajScratch.active) {
            extraHoverLiftY += rigTrajScratch.liftY;
            flipPivotGroup.position.set(
              rigTrajScratch.lateralShiftX,
              extraHoverLiftY + rigTrajScratch.pivotY,
              rigTrajScratch.pivotZ + rigTrajScratch.forwardSurgeZ
            );
            flipPivotGroup.rotation.set(
              rigTrajScratch.pitchRad,
              rigTrajScratch.yawRad,
              rigTrajScratch.rollRad
            );
            forgeRig.root.position.set(0, -rigTrajScratch.pivotY, -rigTrajScratch.pivotZ);
          } else {
            flipPivotGroup.position.set(0, extraHoverLiftY, 0);
            flipPivotGroup.rotation.set(0, 0, 0);
            forgeRig.root.position.set(0, 0, 0);
          }
        } else {
          // Cut 4 [4.30..5.20s]: Heroic landing shockwave + battlemask snap + cobalt optic flare!
          const u4 = clamp01((introElapsed - INTRO_ASCEND_SEC) / (INTRO_TOTAL_SEC - INTRO_ASCEND_SEC));
          truckSprintZ = 0.0;
          progress = 0.96 + smoothstep(0.0, 0.45, u4) * 0.04;
          driveSpeedMps = THREE.MathUtils.damp(driveSpeedMps, 0.0, 8.0, dt);
          frameCoatWingFlare = Math.sin(Math.PI * u4) * 0.65;
          showcaseCutLabel = `🎬 IMAX 开场 Cut 4/4 · 【${curMeta.name}】震地觉醒 · 电子瞳孔点亮定格`;
          if (!introLandingBurstFired) {
            introLandingBurstFired = true;
            opticGlintTimer = 0.78;
            audio.triggerHeavyImpact(1.25);
            triggerGroundShockwaveBurst(0, 0, true);
          }
          flipPivotGroup.position.set(0, 0, 0);
          flipPivotGroup.rotation.set(0, 0, 0);
          forgeRig.root.position.set(0, 0, 0);

          if (introElapsed >= INTRO_TOTAL_SEC) {
            progress = 1.0;
            setIntroActive(false);
          }
        }
        if (introElapsed < INTRO_BRAKE_SEC) {
          flipPivotGroup.position.set(0, 0, 0);
          flipPivotGroup.rotation.set(0, 0, 0);
          forgeRig.root.position.set(0, 0, 0);
        }
      } else {
        // 2C. Interactive Sandbox Mode (World Road Physics Coupling, Walking, Auto-Transform & Stunts)
        if(!movingStego&&!movingOctopus&&!movingCrab&&!movingFalcon&&!movingRhino&&!movingShark)
          truckSprintZ = THREE.MathUtils.damp(truckSprintZ,characterIdRef.current==='j_stegosaurus'?stegoTravelZ:
            characterIdRef.current==='m_octopus'?octopusTravelZ:nativeCrab?crabTravelZ:nativeFalcon?falconTravelZ:nativeRhino?rhinoTravelZ:nativeShark?sharkTravelZ:nativeScorpion?scorpionTravelZ:nativeBat?batTravelZ:nativeElephant?elephantTravelZ:nativeChameleon?chameleonZ:nativeJelly?jellyZ:nativeTri?triZ:nativeDragon?dragonTravel:nativeRoo?rooZ:nativeTiger?tigerZ:nativePanda?pandaZ:nativeChimp?chimpZ:nativeCroc?crocZ:nativeOp?opZ:nativeBee?beeLaneZ:nativeSuperion?suZ:nativeDev?devZ:nativeGrim?grimZ:nativeSilk?silkZ:nativeZhu?zhuDrive.z:nativePtera?pteraDrive.z:nativeAllo?alloDrive.z:nativeDilo?diloDrive.z:nativePara?paraDrive.z:nativeAnkylo?ankyloDrive.z:nativeSpino?spinoDrive.z:nativeRaptor?raptorDrive.z:nativeBrachio?brachioDrive.z:nativeSky?skyZ:0,8,dt);

        const charMeta =
          FORGE_CHARACTER_ROSTER.find((c) => c.id === characterIdRef.current) ??
          FORGE_CHARACTER_ROSTER[0];
        const isStaticStillMode =
          isStaticAnomalyCharacter(characterIdRef.current) && !flightModeRef.current;
        if (isStaticStillMode||nativeOct||nativeZhu||nativePtera||nativeAllo||nativeDilo||nativePara||nativeAnkylo||nativeSpino||nativeRaptor||nativeBrachio||nativeSky||nativeBat||nativeElephant||nativeChameleon||nativeJelly||(nativeTri||nativeDragon||groundedMammal||nativeCroc||nativeOp||nativeBee||nativeSuperion||nativeDev||nativeGrim||nativeSilk)) {
          driveSpeedMps = 0.0;
          roadCouplingOut.roadSpeedMps = 0.0;
          roadCouplingOut.wheelOmegaRadPerSec = 0.0;
          roadCouplingOut.brakingIntensity01 = 0.0;
          roadCouplingOut.jetSkatePitchRad = 0.0;
        } else {
          stepRoadPhysicsCoupling(
            {
              progress,
              currentRoadSpeedMps: driveSpeedMps,
              altCruiseSpeedMps: combatState.active && progress<.25 && flightModeRef.current &&
                pilotKit()==='i_dragonfly' ? 0 : charMeta.altCruiseSpeedMps,
              fwdInput: fwd,
              mechaWalkSpeedMps: 6.5,
              mechaJetSkateCruise: lab.mechaJetSkateCruise,
              jetpackBarrageActive: jetpackBarrageTimer >= 0,
              dt: Math.max(0.004, simDt > 0 ? simDt : dt * bulletScale),
            },
            roadCouplingOut
          );
          driveSpeedMps = roadCouplingOut.roadSpeedMps;
        }

        const curIsTrueVehicle = isTrueVehicleCharacter(characterIdRef.current);
        if (
          roadCouplingOut.brakingIntensity01 > 0.24 &&
          lab.vfxIntensity > 0.1 &&
          (curIsTrueVehicle || progress > 0.8)
        ) {
          emitSparks(actorLaneX - 0.88, 0.08, 0.45, Math.ceil(4 * lab.vfxIntensity), 1.3);
          emitSparks(actorLaneX + 0.88, 0.08, 0.45, Math.ceil(4 * lab.vfxIntensity), 1.3);
          if (brakeHissCooldown <= 0) {
            brakeHissCooldown = 0.55;
            audio.triggerBrakeHiss(roadCouplingOut.brakingIntensity01);
            emitSteamVentBurst(actorLaneX, 0.15, 4);
          }
        }

        if (progress < 0.25) {
          steerAngleRad = THREE.MathUtils.damp(steerAngleRad, turn * 0.42, 8.0, dt);
          if(!nativeStego&&!nativeOct&&!nativeZhu&&!nativePtera&&!nativeAllo&&!nativeDilo&&!nativePara&&!nativeAnkylo&&!nativeSpino&&!nativeRaptor&&!nativeBrachio&&!nativeSky&&!crawlingCrab&&!nativeFalcon&&!nativeRhino&&!nativeShark&&!nativeScorpion&&!nativeBat&&!nativeElephant&&!nativeChameleon&&!nativeJelly&&!nativeTri&&!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk)actorLaneX = clamp(actorLaneX - turn * 5.2 * simDt, -5.2, 5.2);
          if(!nativeStego&&!nativeOct&&!nativeZhu&&!nativePtera&&!nativeAllo&&!nativeDilo&&!nativePara&&!nativeAnkylo&&!nativeSpino&&!nativeRaptor&&!nativeBrachio&&!nativeSky&&!stegoPlanted&&!movingStego&&!movingCrab&&!nativeFalcon&&!nativeRhino&&!nativeShark&&!nativeScorpion&&!nativeBat&&!nativeElephant&&!nativeChameleon&&!nativeJelly&&!nativeTri&&!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk)actorYaw = THREE.MathUtils.damp(actorYaw, (nativeCrab?crabYawHome:0)+turn * 0.14, 6.0, dt);
          walkAmplitude = THREE.MathUtils.damp(walkAmplitude, 0, 6.0, dt);
          if (!curIsTrueVehicle&&!nativeJelly&&!nativeTri&&!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk) {
            evaluateBeastTechLocomotionPulseInPlace(
              characterIdRef.current,
              wheelSpinRad * 0.48,
              elapsedSec,
              driveSpeedMps,
              beastPulseScratch
            );
            if (
              beastPulseScratch.footfallTrigger &&
              beastFootfallCooldown <= 0 &&
              lab.vfxIntensity > 0.1
            ) {
              beastFootfallCooldown = 0.26;
              const pawX = actorLaneX + beastPulseScratch.footfallSide * 0.62;
              if (abyssalBiome.isActive()) {
                abyssalBiome.triggerCavitationBurst(pawX, truckSprintZ + 0.2, 8);
              } else {
                spawnShockRing(pawX, 0.03, truckSprintZ + 0.35, true);
                emitSparks(
                  pawX,
                  0.05,
                  truckSprintZ + 0.35,
                  Math.max(2, Math.ceil(5 * lab.vfxIntensity)),
                  1.05
                );
              }
            }
          }
        } else if (progress > 0.82) {
          const isWalking = !nativeStego&&!nativeOct&&!nativeZhu&&!nativePtera&&!nativeAllo&&!nativeDilo&&!nativePara&&!nativeAnkylo&&!nativeSpino&&!nativeRaptor&&!nativeBrachio&&!nativeSky&&!nativeJelly&&!nativeTri&&!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk&&(fwd !== 0 || turn !== 0) && !lab.mechaJetSkateCruise;
          steerAngleRad = THREE.MathUtils.damp(steerAngleRad, turn * 0.48, 8.0, dt);
          if(!nativeStego&&!nativeOct&&!nativeZhu&&!nativePtera&&!nativeAllo&&!nativeDilo&&!nativePara&&!nativeAnkylo&&!nativeSpino&&!nativeRaptor&&!nativeBrachio&&!nativeSky&&!crawlingCrab&&!nativeFalcon&&!nativeRhino&&!nativeShark&&!nativeScorpion&&!nativeBat&&!nativeElephant&&!nativeChameleon&&!nativeJelly&&!nativeTri&&!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk)actorLaneX = clamp(actorLaneX - turn * (abyssalBiome.isActive() ? 4.2 : 3.4) * simDt, -5.2, 5.2);
          if(!nativeStego&&!nativeOct&&!nativeZhu&&!nativePtera&&!nativeAllo&&!nativeDilo&&!nativePara&&!nativeAnkylo&&!nativeSpino&&!nativeRaptor&&!nativeBrachio&&!nativeSky&&!crabPlanted&&!movingStego&&!movingCrab&&!nativeFalcon&&!nativeRhino&&!nativeShark&&!nativeScorpion&&!nativeBat&&!nativeElephant&&!nativeChameleon&&!nativeJelly&&!nativeTri&&!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk)actorYaw = THREE.MathUtils.damp(actorYaw, (nativeCrab?crabYawHome:0)+turn * 0.32, 5.0, dt);
          walkAmplitude = THREE.MathUtils.damp(walkAmplitude, isWalking ? 1.0 : 0.0, 7.0, dt);
          evaluateMechaWholeRigMotionInPlace(
            characterIdRef.current,
            elapsedSec,
            walkPhaseRad,
            walkAmplitude,
            fwd,
            turn,
            clamp01((progress - 0.72) / 0.28),
            mechaWholeMotion
          );
          if (lab.mechaJetSkateCruise && characterIdRef.current!=='m_octopus'&&characterIdRef.current!=='m_crab'&&!nativeFalcon&&!nativeRhino&&!nativeShark&&!nativeScorpion&&!nativeBat&&!nativeElephant&&!nativeChameleon&&!nativeJelly&&!nativeTri&&!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk && (characterIdRef.current!=='j_stegosaurus' ||
              (!movingStego&&!flightModeRef.current&&stegoFlight.lift<=.12))) {
            frameJetpackBoost = Math.max(frameJetpackBoost, 0.72);
          }
          if (isWalking) {
            const prevSin = Math.sin(walkPhaseRad);
            walkPhaseRad += simDt * 6.4 * mechaWholeMotion.cadenceMult * (fwd < 0 ? -1 : 1);
            const nextSin = Math.sin(walkPhaseRad);
            if ((prevSin < 0 && nextSin >= 0) || (prevSin > 0 && nextSin <= 0)) {
              if (abyssalBiome.isActive()) {
                abyssalBiome.triggerCavitationBurst(
                  actorLaneX + (nextSin >= 0 ? -0.65 : 0.65),
                  0.0,
                  10
                );
              } else if (mechaWholeMotion.emitsGroundFootsteps) {
                cameraTrauma = Math.max(cameraTrauma, 0.16);
                emitSparks(
                  actorLaneX + (nextSin >= 0 ? -0.78 : 0.78),
                  0.06,
                  0.1,
                  Math.ceil(10 * lab.vfxIntensity),
                  1.35
                );
              }
            }
          }
        } else {
          steerAngleRad = THREE.MathUtils.damp(steerAngleRad, 0, 8.0, dt);
          if(!nativeOct&&!nativeZhu&&!nativePtera&&!nativeAllo&&!nativeDilo&&!nativePara&&!nativeAnkylo&&!nativeSpino&&!nativeRaptor&&!nativeBrachio&&!nativeSky&&!nativeJelly&&!nativeTri&&!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk)actorYaw = THREE.MathUtils.damp(actorYaw, 0, 6.0, dt);
        }

        if (targetProgress !== null) {
          const baseDuration =
            jumpTimer >= 0 ? JUMP_DURATION : FORGE_STANDARD_TRANSFORM_DURATION_SEC;
          if (smoothProgressState.autoTarget !== targetProgress) {
            syncSmoothTransformProgress(smoothProgressState, progress);
            startSmoothAutoTransform(smoothProgressState, targetProgress);
          }
          const smoothStep = stepSmoothTransformProgress(
            smoothProgressState,
            simDt,
            baseDuration,
            speedMultRef.current
          );
          progress = smoothStep.progress;
          if (smoothStep.arrivedAtAutoTarget) {
            progress = targetProgress;
            targetProgress = null;
            if(!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk){
              cameraTrauma = Math.max(cameraTrauma, 0.52);
              audio.triggerHeavyImpact(1.15);
              if (progress > 0.95) {
                triggerGroundShockwaveBurst(actorLaneX, 0, false);
              } else {
                emitSparks(actorLaneX - 0.76, 0.08, 0.12, 16, 2.0);
                emitSparks(actorLaneX + 0.76, 0.08, 0.12, 16, 2.0);
              }
            }

            const pending = pendingActionAfterTransform;
            pendingActionAfterTransform = null;
            if (pending === 'sword') startSwordSlashNow();
            else if (pending === 'cannon') startChargedIonCannonNow();
            else if (pending === 'ground_slam') startGroundSlamNow();
            else if (pending === 'jetpack_barrage') startJetpackBarrageNow();
            else if (pending === 'matrix_overload') startMatrixOverloadNow();
            else if (pending === 'tactical_skill') startCharacterSkillNow('tactical');
            else if (pending === 'ultimate_skill') {
              if(characterIdRef.current==='optimus')startOp('clearance',opDemo.length>0);
              else startCharacterSkillNow('ultimate');
            }
          }
        } else {
          syncSmoothTransformProgress(smoothProgressState, progress);
        }

        // Advance Interactive AAA 3-Hit Coiled Heavy Melee Combo (`KeyX`)
        if (meleeComboTimer >= 0) {
          meleeComboTimer += simDt;
          const uMelee = meleeComboTimer / HEAVY_MELEE_COMBO_DURATION_SEC;
          if (uMelee >= 1.0) {
            meleeComboTimer = -1;
            swordActive = false;
            swordSlashPhase = 0;
          } else if (characterIdRef.current === 'optimus') {
            // Optimus Prime Standalone Anime AG 3-Cut Sakuga Greatsword Dance!
            evaluateOptimusSakugaPoseInPlace('melee_sakuga_3cut', uMelee, optimusSakugaScratch);
            swordActive = true;
            swordSlashPhase = uMelee;
            frameSkillLateralX += optimusSakugaScratch.lateralX;
            extraHoverLiftY += optimusSakugaScratch.liftY;
            frameCombatSlideZ += optimusSakugaScratch.surgeZ;
            frameRigPitchRad += optimusSakugaScratch.rigPitchRad;
            frameRigYawRad += optimusSakugaScratch.rigYawRad;
            frameRigRollRad += optimusSakugaScratch.rigRollRad;
            frameCombatFovKick += optimusSakugaScratch.fovKickDeg;
            opticGlintTimer = Math.max(opticGlintTimer, optimusSakugaScratch.opticCrossGlint01 * 0.4);
            frameConstructActive = true;
            frameConstructMode = 'optimus_sakuga';
            frameConstructU = uMelee;
            frameConstructPrimHex = '#00e5ff';
            frameConstructSecHex = '#ff9911';

            const step = optimusSakugaScratch.slashWaveTriggerId;
            if (step !== 0) {
              const wBit = 1 << step;
              if ((meleeComboWaveMask & wBit) === 0) {
                meleeComboWaveMask |= wBit;
                audio.triggerHeavyMeleeStrike(step);
                if (lab.hitstopEnabled) {
                  hitstopTimer = Math.max(hitstopTimer, step === 3 ? 0.058 : 0.042);
                }
                forgeRig.getSwordBladeEndpoints(curBladeRoot, curBladeTip);
                cleaveOriginScratch.lerpVectors(curBladeRoot, curBladeTip, 0.55);
                aaaVfx.spawnMeleeCleaveWave(
                  step,
                  cleaveOriginScratch,
                  actorYaw,
                  '#00e5ff',
                  '#ffb703'
                );
                if (!cameraLockTargetRef.current) {
                  cameraTrauma = Math.max(cameraTrauma, step === 3 ? 0.72 : 0.45);
                }
                emitSparks(cleaveOriginScratch.x, cleaveOriginScratch.y, cleaveOriginScratch.z, 24, 2.2);
              }
            }
            if (optimusSakugaScratch.climaxImpactWindow && !meleeFinisherShockFired) {
              meleeFinisherShockFired = true;
              audio.triggerHeavyImpact(1.35);
              triggerGroundShockwaveBurst(
                actorLaneX + frameSkillLateralX,
                truckSprintZ + frameCombatSlideZ + 1.8,
                true
              );
            }
          } else {
            frameMeleeComboU = uMelee;
            swordActive = true;
            swordSlashPhase = uMelee;
            const mc = computeHeavyMeleeComboKinematics(uMelee);
            frameCombatSlideZ += mc.forwardLungeZ;
            extraHoverLiftY += mc.hopLiftY;
            frameCombatFovKick += mc.fovKickDeg;

            if (mc.comboStep !== 0 && mc.comboStep !== lastMeleeSoundStep) {
              lastMeleeSoundStep = mc.comboStep;
              audio.triggerHeavyMeleeStrike(mc.comboStep);
            }

            const hsKey = `m${mc.comboStep}`;
            if (mc.inHitstop && !hitstopConsumed.has(hsKey)) {
              hitstopConsumed.add(hsKey);
              hitstopTimer = mc.comboStep === 3 ? 0.062 : 0.048;
            }

            if (mc.spawnSlashWaveId !== 0) {
              const wBit = 1 << mc.spawnSlashWaveId;
              if ((meleeComboWaveMask & wBit) === 0) {
                meleeComboWaveMask |= wBit;
                forgeRig.getSwordBladeEndpoints(curBladeRoot, curBladeTip);
                cleaveOriginScratch.lerpVectors(curBladeRoot, curBladeTip, 0.55);
                aaaVfx.spawnMeleeCleaveWave(mc.spawnSlashWaveId, cleaveOriginScratch, actorYaw);
                cameraTrauma = Math.max(cameraTrauma, mc.spawnSlashWaveId === 3 ? 0.82 : 0.52);
                emitSparks(cleaveOriginScratch.x, cleaveOriginScratch.y, cleaveOriginScratch.z, 26, 2.2);
                if (combatState.active) {
                  const slashRes = resolvePlayerMeleeSlash(
                    combatState,
                    [cleaveOriginScratch.x, cleaveOriginScratch.y, cleaveOriginScratch.z],
                    actorYaw,
                    mc.spawnSlashWaveId
                  );
                  if (slashRes.impactPoint) {
                    aaaVfx.triggerPlasmaDetonationAt(
                      slashRes.impactPoint[0],
                      slashRes.impactPoint[1],
                      slashRes.impactPoint[2],
                      slashRes.killCount > 0 ? 1.15 : 0.72
                    );
                    emitSparks(
                      slashRes.impactPoint[0],
                      slashRes.impactPoint[1],
                      slashRes.impactPoint[2],
                      slashRes.killCount > 0 ? 34 : 18,
                      2.4
                    );
                    audio.triggerHeavyImpact(slashRes.killCount > 0 ? 1.35 : 0.95);
                    emitCombatHudIfChanged();
                  }
                }
              }
            }

            if (mc.triggerFinisherShockwave && !meleeFinisherShockFired) {
              meleeFinisherShockFired = true;
              audio.triggerHeavyImpact(1.4);
              triggerGroundShockwaveBurst(
                actorLaneX + Math.sin(actorYaw) * 2.1,
                truckSprintZ + mc.forwardLungeZ + Math.cos(actorYaw) * 2.1,
                true
              );
            }
          }
        }

        // Advance Interactive AAA Charged Heavy Ion Rail-Cannon (`KeyF`, Angle-Adjustable!)
        if (cannonBlastTimer >= 0) {
          cannonBlastTimer += simDt;
          const uCannon = cannonBlastTimer / HEAVY_CANNON_BLAST_DURATION_SEC;
          if (uCannon >= 1.0) {
            cannonBlastTimer = -1;
            aaaVfx.setChargeState(false, 0, muzzleWorldScratch, actorYaw);
          } else {
            frameCannonBlastU = uCannon;
            const cb = computeHeavyCannonBlastKinematics(
              uCannon,
              cannonPitchRef.current,
              cannonYawRef.current
            );
            frameCombatSlideZ += cb.chassisSlideZ;
            frameCombatFovKick += cb.fovKickDeg;

            forgeRig.getIonCannonMuzzleWorld(muzzleWorldScratch);
            const aimYawWorld = actorYaw + (cannonYawRef.current * Math.PI) / 180;
            aaaVfx.setChargeState(
              cb.chargeLevel > 0.015,
              cb.chargeLevel,
              muzzleWorldScratch,
              aimYawWorld
            );

            if (cb.inHitstop && !hitstopConsumed.has('cb')) {
              hitstopConsumed.add('cb');
              hitstopTimer = 0.055;
            }

            if (cb.shouldFireSlug && !cannonSlugFiredInCycle) {
              cannonSlugFiredInCycle = true;
              cannonRecoil = 1.0;
              cameraTrauma = Math.max(cameraTrauma, 0.76);
              audio.triggerPlasmaCannonBlast();
              if (
                combatState.active &&
                Math.abs(cannonPitchRef.current - CANNON_DEFAULT_PITCH_DEG) < 0.5 &&
                Math.abs(cannonYawRef.current - CANNON_DEFAULT_YAW_DEG) < 0.5
              ) {
                const autoLock = computeLockOnAimSolution(
                  combatState,
                  [muzzleWorldScratch.x, muzzleWorldScratch.y, muzzleWorldScratch.z],
                  actorYaw,
                  CANNON_PITCH_MIN_DEG,
                  CANNON_PITCH_MAX_DEG,
                  CANNON_YAW_MIN_DEG,
                  CANNON_YAW_MAX_DEG
                );
                if (autoLock) {
                  cannonPitchRef.current = autoLock.pitchDeg;
                  cannonYawRef.current = autoLock.yawDeg;
                  onChangeCannonAimRef.current?.(autoLock.pitchDeg, autoLock.yawDeg);
                }
              }
              const aimSol = computeCannonAimSolution(
                muzzleWorldScratch.x,
                muzzleWorldScratch.y,
                muzzleWorldScratch.z,
                actorYaw,
                cannonPitchRef.current,
                cannonYawRef.current
              );
              velDir.set(aimSol.dirWorld[0], aimSol.dirWorld[1], aimSol.dirWorld[2]).normalize();
              characterCenterScratch.set(
                actorLaneX,
                extraHoverLiftY + 2.65,
                truckSprintZ + frameCombatSlideZ
              );
              aaaVfx.fireIonRailSlug(
                muzzleWorldScratch,
                velDir,
                aimSol.travelDist,
                aimSol.isAirburst,
                characterCenterScratch
              );
              if (combatState.active) {
                const shotRes = resolvePlayerCannonShot(
                  combatState,
                  [muzzleWorldScratch.x, muzzleWorldScratch.y, muzzleWorldScratch.z],
                  [velDir.x, velDir.y, velDir.z],
                  88,
                  combatState.targetFocusPart
                );
                if (shotRes.impactPoint) {
                  aaaVfx.triggerPlasmaDetonationAt(
                    shotRes.impactPoint[0],
                    shotRes.impactPoint[1],
                    shotRes.impactPoint[2],
                    shotRes.killCount > 0 ? 1.32 : 0.84
                  );
                  emitSparks(
                    shotRes.impactPoint[0],
                    shotRes.impactPoint[1],
                    shotRes.impactPoint[2],
                    shotRes.killCount > 0 ? 40 : 22,
                    2.6
                  );
                  if (shotRes.killCount > 0) audio.triggerHeavyImpact(1.38);
                  emitCombatHudIfChanged();
                }
              }
              spawnShockRing(
                muzzleWorldScratch.x,
                muzzleWorldScratch.y,
                muzzleWorldScratch.z + 0.16,
                false
              );
              emitSparks(muzzleWorldScratch.x, muzzleWorldScratch.y, muzzleWorldScratch.z, 28, 2.0);
            }
          }
        } else {
          aaaVfx.setChargeState(false, 0, muzzleWorldScratch, actorYaw);
        }

        // Advance Interactive Orbital Sky-Fall Ground-Slam (`KeyG` — +16.2m Rocket Launch -> Meteor Plunge -> 3D Crater!)
        if (groundSlamTimer >= 0) {
          groundSlamTimer += simDt;
          const uSlam = groundSlamTimer / GROUND_SLAM_DURATION;
          if (uSlam >= 1.0) {
            groundSlamTimer = -1;
          } else {
            activeSlamU = uSlam;
            const gs = computeGroundSlamKinematics(uSlam);
            extraHoverLiftY += gs.liftY;
            if (gs.liftY > maxObservedSlamApex) maxObservedSlamApex = gs.liftY;
            frameSlamCrouch = gs.crouchDepth;
            frameSlamStrike = gs.strikeDrive;
            frameSlamTorsoPitch = gs.torsoPitchRad;
            frameSlamTorsoYaw = gs.torsoYawRad;
            frameSlamLeftSweep = gs.leftArmSweep;
            frameSlamKneeSplit = gs.kneeLungeSplit;
            frameMeteorGlow = gs.meteorGlow01;
            frameCombatFovKick += gs.fovKickDeg;
            frameJetpackBoost = Math.max(frameJetpackBoost, uSlam < 0.44 ? 1.0 : 0);

            if (gs.isLaunchWindow && !groundSlamLaunchFired) {
              groundSlamLaunchFired = true;
              cameraTrauma = Math.max(cameraTrauma, 0.48);
              spawnShockRing(actorLaneX, 0.06, truckSprintZ, true);
              emitSparks(actorLaneX, 0.14, truckSprintZ, 34, 4.2);
            }

            if (gs.isImpactWindow && !groundSlamImpactFired) {
              groundSlamImpactFired = true;
              hitstopTimer = 0.068;
              cameraTrauma = Math.max(cameraTrauma, 0.96);
              audio.triggerHeavyImpact(1.5);
              const craterX = actorLaneX + Math.sin(actorYaw) * 0.85;
              const craterZ = truckSprintZ + Math.cos(actorYaw) * 0.92;
              triggerGroundShockwaveBurst(craterX, craterZ, false);
              aaaVfx.trigger3DCraterImpact(craterX, craterZ, 0.88, 3.35, 6.2);
              aaaVfx.triggerPlasmaDetonationAt(craterX, 0.0, craterZ, 1.08);
              if (combatState.active) {
                const slamRes = resolvePlayerRadialBlast(
                  combatState,
                  [craterX, 2.5, craterZ + 7.0],
                  18.0,
                  105,
                  '陨落砸地冲击',
                  5
                );
                if (slamRes.impactPoint) {
                  emitSparks(slamRes.impactPoint[0], slamRes.impactPoint[1], slamRes.impactPoint[2], 32, 2.6);
                  emitCombatHudIfChanged();
                }
              }
            }
          }
        }

        // Advance Interactive DOTM Jetpack Hover Salvo (`KeyV`)
        if (jetpackBarrageTimer >= 0) {
          jetpackBarrageTimer += simDt;
          const uJet = jetpackBarrageTimer / JETPACK_BARRAGE_DURATION;
          if (uJet >= 1.0) {
            jetpackBarrageTimer = -1;
          } else {
            const bell = Math.sin(Math.PI * uJet);
            frameJetpackBoost = Math.max(frameJetpackBoost, bell);
            extraHoverLiftY += 2.35 * Math.pow(bell, 0.78);
            const salvoIdx = uJet > 0.14 && uJet < 0.82 ? Math.floor(((uJet - 0.14) / 0.68) * 4) : -1;
            if (salvoIdx >= 0 && salvoIdx !== lastJetpackSalvoIdx) {
              lastJetpackSalvoIdx = salvoIdx;
              fireInstantRailSlugSalvoNow();
            }
          }
        }

        // Advance Interactive Matrix Overload Beam (`KeyQ`)
        if (matrixOverloadTimer >= 0) {
          matrixOverloadTimer += simDt;
          const uMat = matrixOverloadTimer / MATRIX_OVERLOAD_DURATION;
          if (uMat >= 1.0) {
            matrixOverloadTimer = -1;
          } else {
            frameMatrixOverload =
              smoothstep(0.0, 0.12, uMat) * (1.0 - smoothstep(0.84, 1.0, uMat));
          }
        }

        // Advance 32-Character Bespoke Tactical (`KeyR`) & Ultimate (`KeyT`) Signature Skills!
        if (octopusBattleCastActive && (!combatState.active || signatureCast?.kit!=='m_octopus' ||
            pilotKit()!=='m_octopus' || !canOctopusBattleArticulate(pilotActor()))) {
          // Do not fall into the showcase branch when an in-flight Battle Drill
          // cast is invalidated by the arena, transform, biome or character.
          octopusBattleCastActive=false;
          charSkillTimer=-1;
          activeSkillSpec=null;
          activeSkillKind=null;
          if(signatureCast?.kit==='m_octopus') signatureCast=null;
        }
        if(crabBattleCastActive && (!combatState.active || signatureCast?.kit!=='m_crab' ||
            pilotKit()!=='m_crab' || !canCrabBattleArticulate(pilotActor()))) {
          crabBattleCastActive=false;
          charSkillTimer=-1;
          activeSkillSpec=null;
          activeSkillKind=null;
          if(signatureCast?.kit==='m_crab')signatureCast=null;
        }
        if(stegoBattleCastActive && (stegoTailCombatAtCast!==combatState.active || signatureCast?.kit!=='j_stegosaurus' ||
            pilotKit()!=='j_stegosaurus' || !canStegoBattleArticulate(pilotActor()))) {
          stegoBattleCastActive=false;
          charSkillTimer=-1;
          activeSkillSpec=null;
          activeSkillKind=null;
          if(signatureCast?.kit==='j_stegosaurus')signatureCast=null;
        }
        if (charSkillTimer >= 0 && activeSkillSpec !== null) {
          const duration=Math.max(.4,activeSkillSpec.durationSec);
          const octopusBeat=octopusBattleCastActive && signatureCast?.kit==='m_octopus'
            ? advanceOctopusContactPhase(charSkillTimer,simDt,duration,signatureCast.slot,charSkillClimaxFired)
            : null;
          const crabBeat=crabBattleCastActive && signatureCast?.kit==='m_crab'
            ? advanceCrabCast(charSkillTimer,simDt,duration,signatureCast.slot,!!signatureCast.crabCenter,signatureCast.crabBeatMask??0)
            : null;
          const stegoBeat=stegoBattleCastActive && signatureCast?.kit==='j_stegosaurus'
            ? advanceStegoCast(charSkillTimer,simDt,duration,signatureCast.slot,signatureCast.stegoBeatMask??0)
            : null;
          const uSkill=octopusBeat?.phase ?? crabBeat?.phase ?? stegoBeat?.phase ?? (charSkillTimer+simDt)/duration;
          charSkillTimer=octopusBeat?.elapsedSec ?? crabBeat?.elapsedSec ?? stegoBeat?.elapsedSec ?? charSkillTimer+simDt;
          if (uSkill >= 1.0) {
            octopusBattleCastActive=false;
            crabBattleCastActive=false;
            stegoBattleCastActive=false;
            charSkillTimer = -1;
            swordActive = false;
            swordSlashPhase = 0;
            activeSkillSpec = null;
            activeSkillKind = null;
            signatureCast = null;
          } else if (characterIdRef.current === 'optimus') {
            // Standalone Optimus Prime Anime AG / Masami Obari Sakuga Choreography (`大张一刀闪` / `破晓神剑裁决`)!
            const sp = activeSkillSpec;
            const moveId =
              activeSkillKind === 'ultimate' ? 'ultimate_matrix_dawn' : 'tactical_obari_blitz';
            evaluateOptimusSakugaPoseInPlace(moveId, uSkill, optimusSakugaScratch);
            showcaseCutLabel = `${activeSkillKind === 'ultimate' ? '💥 终结奥义' : '✨ 专属战技'} · 【${sp.name}】 — ${sp.subtitle}`;

            extraHoverLiftY += optimusSakugaScratch.liftY;
            frameCombatSlideZ += optimusSakugaScratch.surgeZ;
            frameSkillLateralX += optimusSakugaScratch.lateralX;
            frameRigPitchRad += optimusSakugaScratch.rigPitchRad;
            frameRigYawRad += optimusSakugaScratch.rigYawRad;
            frameRigRollRad += optimusSakugaScratch.rigRollRad;
            frameCoatWingFlare = Math.max(frameCoatWingFlare, sp.coatWingFlare);
            frameCombatFovKick += optimusSakugaScratch.fovKickDeg;
            opticGlintTimer = Math.max(
              opticGlintTimer,
              optimusSakugaScratch.opticCrossGlint01 * 0.52
            );
            swordActive = true;
            swordSlashPhase = uSkill;

            frameConstructActive = true;
            frameConstructMode = 'optimus_sakuga';
            frameConstructU = uSkill;
            frameConstructPrimHex = sp.primaryHex;
            frameConstructSecHex = sp.secondaryHex;

            const trigId = optimusSakugaScratch.slashWaveTriggerId;
            if (trigId !== 0) {
              const bit = 1 << trigId;
              if ((charSkillWaveMask & bit) === 0) {
                charSkillWaveMask |= bit;
                forgeRig.getSwordBladeEndpoints(curBladeRoot, curBladeTip);
                cleaveOriginScratch.lerpVectors(curBladeRoot, curBladeTip, 0.55);
                aaaVfx.spawnMeleeCleaveWave(
                  trigId,
                  cleaveOriginScratch,
                  actorYaw,
                  sp.primaryHex,
                  sp.secondaryHex
                );
                audio.triggerHeavyMeleeStrike(trigId);
                emitSparks(
                  cleaveOriginScratch.x,
                  cleaveOriginScratch.y,
                  cleaveOriginScratch.z,
                  24,
                  2.3
                );
              }
            }

            if (optimusSakugaScratch.climaxImpactWindow && !charSkillClimaxFired) {
              if (combatState.active && signatureCast?.kit === 'optimus') {
                const strike = resolveSignatureCombat(combatState, 'optimus', signatureCast.slot, pilotActor());
                if (strike.impact) aaaVfx.triggerPlasmaDetonationAt(...strike.impact, .9);
                emitCombatHudIfChanged(true);
              }
              charSkillClimaxFired = true;
              sakugaImpactTimer = 0.075;
              if (lab.hitstopEnabled) {
                hitstopTimer = Math.max(
                  hitstopTimer,
                  activeSkillKind === 'ultimate' ? 0.068 : 0.048
                );
              }
              if (!cameraLockTargetRef.current) {
                cameraTrauma = Math.max(
                  cameraTrauma,
                  activeSkillKind === 'ultimate' ? 0.78 : 0.46
                );
              }
              const epiX = actorLaneX + frameSkillLateralX;
              const epiZ = truckSprintZ + frameCombatSlideZ + 1.35;
              if (sp.craterDepthM > 0.06) {
                audio.triggerHeavyImpact(1.45);
                triggerGroundShockwaveBurst(epiX, epiZ, true);
                aaaVfx.trigger3DCraterImpact(epiX, epiZ, sp.craterDepthM, 3.45, 5.4);
              } else {
                audio.triggerHeavyMeleeStrike(3);
                spawnShockRing(epiX, 1.35, epiZ, false);
              }
            }
          } else {
            const sp = activeSkillSpec;
            evaluateCharacterSkillKinematicsInPlace(sp, uSkill, evalSkillScratch);
            const bodyCast=signatureCast && (combatState.active||signatureCast.kit==='j_stegosaurus') && isBodySignatureKit(signatureCast.kit)
              ? signatureCast : null;
            if (bodyCast && isBodySignatureKit(bodyCast.kit)) {
              showcaseCutLabel=bodyCast.kit==='m_crab'&&bodyCast.actor.form==='vehicle'?(bodyCast.slot==='R'?'左剪开门':'重螯换手'):getSignatureRule(bodyCast.kit,bodyCast.slot).name;
              if (bodyCast.kit==='m_crab') {
                if(canCrabBattleArticulate(pilotActor())) {
                  frameBodySignature=sampleCrabArticulation(bodyCast.slot,uSkill,bodyCast.crabCenter,reducedMotion.matches,bodyCast.actor.form);
                  if(crabBeat?.beat) {
                    bodyCast.crabBeatMask=(bodyCast.crabBeatMask??0)|crabBeat.bit;
                    crabImpact={slot:bodyCast.slot,beat:crabBeat.beat};
                  }
                }
               } else if(bodyCast.kit==='j_stegosaurus') {
                 sampleBodyVfx(activeSkillKind!, uSkill, !!stegoBeat?.beat);
                if(canStegoBattleArticulate(pilotActor())){
                  frameBodySignature=sampleStegoArticulation(bodyCast.slot,uSkill,reducedMotion.matches);
                  if(stegoBeat?.beat) {
                    bodyCast.stegoBeatMask=(bodyCast.stegoBeatMask??0)|stegoBeat.bit;
                    stegoImpact={slot:bodyCast.slot,beat:stegoBeat.beat};
                  }
                }
              } else if(canOctopusBattleArticulate(pilotActor()))
                frameBodySignature=sampleSignatureArticulation(bodyCast.kit,bodyCast.slot,uSkill,reducedMotion.matches,bodyCast.actor.form,bodyCast.actor.octopusLead);
            } else {
              showcaseCutLabel = `${activeSkillKind === 'ultimate' ? '💥 终结奥义' : '✨ 专属战技'} · 【${sp.name}】 — ${sp.subtitle}`;
              extraHoverLiftY += evalSkillScratch.liftY;
              frameCombatSlideZ += evalSkillScratch.surgeZ;
              frameSkillLateralX += evalSkillScratch.lateralX;
              frameSlamCrouch = Math.max(frameSlamCrouch, evalSkillScratch.crouchDepth);
              frameSlamStrike += evalSkillScratch.strikeDrive;
              frameSlamTorsoPitch += evalSkillScratch.torsoPitchRad;
              frameSlamTorsoYaw += evalSkillScratch.torsoYawRad;
              frameSlamLeftSweep = Math.max(frameSlamLeftSweep, evalSkillScratch.leftArmSweep);
              frameSlamKneeSplit = Math.max(frameSlamKneeSplit, evalSkillScratch.kneeSplit);
              frameJetpackBoost = Math.max(frameJetpackBoost, evalSkillScratch.jetpackBoost);
              frameCoatWingFlare = Math.max(frameCoatWingFlare, evalSkillScratch.coatWingFlare);
              frameCombatFovKick += evalSkillScratch.fovKickDeg;
              frameSkillRArmPitch = evalSkillScratch.rightArmPitchRad ?? 0;
              frameSkillRArmYaw = evalSkillScratch.rightArmYawRad ?? 0;
              frameSkillLArmPitch = evalSkillScratch.leftArmPitchRad ?? 0;
              frameSkillLArmYaw = evalSkillScratch.leftArmYawRad ?? 0;
              frameSkillHeadYaw = evalSkillScratch.headCounterYawRad ?? 0;
              frameSkillSpearStrike01 = evalSkillScratch.spearStrike01 ?? 0;
              frameSkillTailWhip = evalSkillScratch.tailWhip ?? 0;
              if (signatureCast?.kit === 'b_crocodile' && signatureCast.slot === 'T') {
                const r = smoothstep(.25, .83, uSkill);
                const prey = signatureCast.cameraTarget;
                const side = prey && prey.x < actorLaneX ? -1 : 1;
                frameRigRollRad += side * Math.PI * 2 * r;
                extraHoverLiftY += Math.sin(Math.PI * r) * .8;
              }
              if (signatureCast?.kit === 'b_shark' && signatureCast.slot === 'T' && signatureCast.cameraTarget) {
                const prey = signatureCast.cameraTarget;
                const turnAngle = Math.atan2(prey.x - actorLaneX, prey.z - truckSprintZ) - actorYaw;
                const arc = Math.atan2(Math.sin(turnAngle), Math.cos(turnAngle));
                frameRigYawRad += arc * smoothstep(.12, .54, uSkill) * (1 - smoothstep(.75, .99, uSkill));
              }
              if (signatureCast?.kit === 'b_owl' && signatureCast.slot === 'T' && signatureCast.cameraTarget) {
                const prey = signatureCast.cameraTarget;
                const view = Math.atan2(prey.x - actorLaneX, prey.z - truckSprintZ) - actorYaw;
                const a = Math.atan2(Math.sin(view),Math.cos(view));
                const focus = smoothstep(.1,.38,uSkill)*(1-smoothstep(.72,.98,uSkill));
                frameSkillHeadYaw += a * .74 * focus;
                frameRigYawRad += a * .26 * focus;
              }
              frameSkillCrusherSnap01 = evalSkillScratch.crusherSnap01 ?? 0;

              frameConstructActive = true;
              frameConstructMode = resolveSkillConstructMode(characterIdRef.current, sp);
              frameConstructU = uSkill;
              frameConstructPrimHex = sp.primaryHex;
              frameConstructSecHex = sp.secondaryHex;

              if (evalSkillScratch.meleeComboU > 0.001) {
                frameMeleeComboU = evalSkillScratch.meleeComboU;
                swordActive = true;
                swordSlashPhase = evalSkillScratch.meleeComboU;
              }

              if (sp.slashWaveCount > 0) {
                for (let w = 1; w <= sp.slashWaveCount; w++) {
                  const trigU = 0.20 + (w - 1) * (0.50 / Math.max(1, sp.slashWaveCount));
                  const bit = 1 << w;
                  if (uSkill >= trigU && (charSkillWaveMask & bit) === 0) {
                    charSkillWaveMask |= bit;
                    forgeRig.getSwordBladeEndpoints(curBladeRoot, curBladeTip);
                    cleaveOriginScratch.lerpVectors(curBladeRoot, curBladeTip, 0.55);
                    aaaVfx.spawnMeleeCleaveWave(
                      (w === 3 ? 3 : w === 2 ? 2 : 1) as 1 | 2 | 3,
                      cleaveOriginScratch,
                      actorYaw,
                      sp.primaryHex,
                      sp.secondaryHex
                    );
                    audio.triggerHeavyMeleeStrike((w === 3 ? 3 : w === 2 ? 2 : 1) as 1 | 2 | 3);
                    emitSparks(
                      cleaveOriginScratch.x,
                      cleaveOriginScratch.y,
                      cleaveOriginScratch.z,
                      20,
                      2.0
                    );
                  }
                }
              }

              const fixedFlightGuides=signatureCast?.slot === 'T' &&
                (signatureCast.kit==='j_pteranodon'||signatureCast.kit==='skydragon'||signatureCast.kit==='sh_zhuque');
              if (fixedFlightGuides) frameConstructActive=false;
              const isDiloLink = signatureCast?.kit === 'j_dilophosaurus' && signatureCast.slot === 'T';
              const isLockedBrachioRail = signatureCast?.kit === 'j_brachiosaurus' && signatureCast.slot === 'T';
              if (!isLockedBrachioRail && sp.projectileCount > 0 && uSkill > 0.22 && uSkill < 0.84) {
                const pIdx = Math.floor(((uSkill - 0.22) / 0.62) * sp.projectileCount);
                if (pIdx >= 0 && pIdx < sp.projectileCount && pIdx !== lastCharSkillProjIdx) {
                  lastCharSkillProjIdx = pIdx;
                  fireInstantRailSlugSalvoNow(!combatState.active || !pilotKit());
                }
              }

              const usesBespokeBeamConstruct =
                frameConstructMode === 'scorpion_venom_lance' ||
                frameConstructMode === 'whale_abyssal_maelstrom' ||
                frameConstructMode === 'spider_laser_web' ||
                frameConstructMode === 'grimlock_magma_tyrant' ||
                frameConstructMode === 'skydragon_celestial_tempest' ||
                frameConstructMode === 'devastator_vortex_grinder';
              if (evalSkillScratch.beamIntensity > 0.015 && !usesBespokeBeamConstruct && !isLockedBrachioRail && !isDiloLink && !fixedFlightGuides) {
                frameSkillBeamIntensity = Math.max(
                  frameSkillBeamIntensity,
                  evalSkillScratch.beamIntensity
                );
                frameSkillBeamOrigin = sp.beamOrigin ?? 'weapon_muzzle';
                frameSkillBeamPitchRad = sp.beamPitchRad ?? -0.22;
                frameBeamPrimaryHex = sp.primaryHex;
                frameBeamSecondaryHex = sp.secondaryHex;
              }

            } // Shared stunts and effects are only for the un-reworked/showcase casts.

            if ((bodyCast ? bodyCast.kit==='m_octopus'&&octopusBeat?.reachedContact : evalSkillScratch.climaxWindow) &&
                !charSkillClimaxFired) {
              charSkillClimaxFired = true;
              if (!bodyCast) sakugaImpactTimer = 0.075;
              if (lab.hitstopEnabled && (!bodyCast || !reducedMotion.matches)) {
                hitstopTimer = Math.max(hitstopTimer, activeSkillKind === 'ultimate' ? 0.056 : 0.042);
              }
              const hasDedicatedCamera = signatureCast?.slot === 'T' &&
                !!sampleNonHumanoidFinisherCamera(signatureCast.kit, 0, signatureCast.actor);
              if (!bodyCast && !cameraLockTargetRef.current && !hasDedicatedCamera) {
                cameraTrauma = Math.max(cameraTrauma, activeSkillKind === 'ultimate' ? 0.72 : 0.44);
              }
              const epiX = actorLaneX + frameSkillLateralX + Math.sin(actorYaw) * 0.95;
              const epiZ = truckSprintZ + frameCombatSlideZ + Math.cos(actorYaw) * 1.05;
              if (bodyCast) {
                // No shared crater, jet, shock ring, beam or energy blade for articulated actions.
              } else if (abyssalBiome.isActive()) {
                audio.triggerHeavyImpact(1.38);
                abyssalBiome.triggerCavitationBurst(epiX, epiZ, 42);
                spawnShockRing(epiX, Math.max(0.25, extraHoverLiftY + 0.8), epiZ, true);
              } else if (sp.craterDepthM > 0.06) {
                audio.triggerHeavyImpact(1.38);
                triggerGroundShockwaveBurst(epiX, epiZ, true);
                aaaVfx.trigger3DCraterImpact(epiX, epiZ, sp.craterDepthM, 3.15, 5.2);
                aaaVfx.triggerPlasmaDetonationAt(epiX, 0.0, epiZ, 0.92);
              } else {
                spawnShockRing(epiX, Math.max(0.08, extraHoverLiftY + 1.2), epiZ, sp.apexLiftY < 0.8);
              }
              if (bodyCast) {
                if (frameBodySignature) octopusImpact=bodyCast.slot;
              } else if (combatState.active && signatureCast && signatureCast.kit === pilotKit()) {
                const {kit, slot, actor: started} = signatureCast;
                const actor = pilotActor();
                // Brace and fire along the committed line. Moving while braced cancels the shot.
                const committed = kit === 'devastator'
                  ? { ...actor, x: started.x, z: started.z, yaw: started.yaw,
                      speed: Math.max(actor.speed, Math.hypot(actor.x - started.x, actor.z - started.z) * 5) }
                  : (kit === 'b_cheetah' || (kit === 'i_beetle' && slot === 'R')) ? { ...actor, yaw: started.yaw, speed: started.speed }
                  : kit === 'superion' ? { ...started, flight: actor.flight }
                  : (kit === 'i_hornet' || kit === 'i_dragonfly') ? { ...actor, yaw: started.yaw }
                  : (kit === 'm_mantaray' || kit === 'j_velociraptor') && slot === 'T' ? { ...actor, x:started.x, z:started.z }
                  : slot === 'T' && (kit === 'cyber_falcon' || kit === 'b_rabbit' || kit === 'b_sabertooth' || kit === 'b_owl')
                  ? { ...started, form: actor.form, flight: actor.flight }
                  : actor;
                const result = resolveSignatureCombat(combatState, kit, slot, committed);
                if (result.accepted) {
                  if (result.kind === 'flank') {
                    const nearest = combatState.drones.filter(d=>d.alive)
                      .sort((a,b)=> Math.abs(a.x-actor.x)-Math.abs(b.x-actor.x))[0];
                    const side = nearest && nearest.x > actor.x ? -1 : 1;
                    let destination = clamp(actorLaneX + side * 3.1, -5.2, 5.2);
                    if (Math.abs(destination - actorLaneX) < 1.5) destination = clamp(actorLaneX - side * 3.1, -5.2, 5.2);
                    actorLaneX = destination;
                    signatureFlankUntil = elapsedSec + 9;
                  }
                  if ((result.kind === 'ram' || result.kind === 'stampede') && result.impact) {
                    const move = Math.min(result.kind === 'stampede' ? 5.0 : 3.4, Math.max(0, Math.hypot(result.impact[0] - actor.x, result.impact[2] - actor.z) - 2));
                    actorLaneX = clamp(actorLaneX + Math.sin(actor.yaw) * move, -5.2, 5.2);
                    truckSprintZ += Math.cos(actor.yaw) * move;
                  }
                  if (result.kind === 'cheetahIntercept' && result.impact) {
                    const dx = result.impact[0] - actor.x, dz = result.impact[2] - actor.z;
                    const sin = Math.sin(committed.yaw), cos = Math.cos(committed.yaw);
                    const forward = dx * sin + dz * cos;
                    const laneLimit = sin > .0001 ? (5.2 - actorLaneX) / sin
                      : sin < -.0001 ? (-5.2 - actorLaneX) / sin : Infinity;
                    const travel = Math.max(0, Math.min(CHEETAH_MAX_DASH, forward - 2.1, laneLimit));
                    actorLaneX = clamp(actorLaneX + sin * travel, -5.2, 5.2);
                    truckSprintZ += cos * travel;
                  }
                  if (result.kind === 'strike') signatureFlankUntil = 0;
                  if (result.kind === 'charge') signatureChargeUntil = elapsedSec + 8;
                  if (result.kind === 'beam') signatureChargeUntil = 0;
                  if (result.impact) aaaVfx.triggerPlasmaDetonationAt(...result.impact, 0.75);
                  for (const branch of result.branchImpacts) aaaVfx.triggerPlasmaDetonationAt(...branch, 0.42);
                }
                emitCombatHudIfChanged(true);
              } else if (combatState.active && !pilotKit()) {
                const skillRes = resolvePlayerRadialBlast(
                  combatState,
                  [epiX, 3.2, epiZ + 8.0],
                  22.0,
                  activeSkillKind === 'ultimate' ? 145 : 85,
                  activeSkillKind === 'ultimate' ? '终极觉醒裁决' : '专属战技突袭',
                  5
                );
                if (skillRes.impactPoint) {
                  aaaVfx.triggerPlasmaDetonationAt(
                    skillRes.impactPoint[0],
                    skillRes.impactPoint[1],
                    skillRes.impactPoint[2],
                    activeSkillKind === 'ultimate' ? 1.45 : 0.95
                  );
                  emitCombatHudIfChanged();
                }
              }
            }
          }
        }

        // Geometric-Center Parabolic Jump-Flip (`KeyJ`, apex >= +5.88m, minWorldY >= 0.0!)
        if (jumpTimer >= 0) {
          jumpTimer += dt * Math.max(0.25, speedMultRef.current);
          const u = jumpTimer / JUMP_DURATION;
          if (u >= 1.0) {
            jumpTimer = -1;
            flipPivotGroup.position.set(0, 0, 0);
            flipPivotGroup.rotation.set(0, 0, 0);
            forgeRig.root.position.set(0, 0, 0);
            lastJumpMinWorldY = 0.0;
            cameraTrauma = Math.max(cameraTrauma, 0.68);
            audio.triggerHeavyImpact(1.3);
            triggerGroundShockwaveBurst(actorLaneX, truckSprintZ, false);
          } else {
            const jf = computeJumpFlipKinematics(u, progress);
            extraHoverLiftY += jf.liftY;
            frameJetpackBoost = Math.max(frameJetpackBoost, Math.sin(Math.PI * u) * 0.6);
            lastJumpMinWorldY = jf.minWorldY;
            if (jf.liftY > maxObservedJumpApex) maxObservedJumpApex = jf.liftY;

            flipPivotGroup.position.set(0, jf.worldPivotY, jf.pivotZ);
            flipPivotGroup.rotation.set(jf.pitchRad, 0, 0);
            forgeRig.root.position.set(0, -jf.pivotY, -jf.pivotZ);
          }
        } else if (groundSlamTimer < 0 && charSkillTimer < 0 && progress > 0.002 && progress < 0.998) {
          const curChar = characterIdRef.current;
          if (isInsectFiveCharacter(curChar)) {
            evaluateInsectFiveWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isAbyssalPackFiveCharacter(curChar)) {
            evaluateAbyssalPackWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isDeepSeaFiveCharacter(curChar)) {
            evaluateDeepSeaFiveWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isIconicFourAnimalCharacter(curChar)) {
            evaluateIconicAnimalWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (curChar!=='b_kangaroo'&&isWildFiveAnimalCharacter(curChar)) {
            evaluateWildFiveWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isNightmareHorrorCharacter(curChar)) {
            evaluateNightmareHorrorWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isArthropodAvianMarineCharacter(curChar)) {
            evaluateArthropodWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (isJurassicTenCharacter(curChar)) {
            evaluateJurassicWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else if (curChar!=='b_tiger'&&curChar!=='b_panda'&&curChar!=='b_chimp'&&isMammalSevenCharacter(curChar)) {
            evaluateMammalWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          } else {
            evaluateClassicWholeRigTrajectoryInPlace(curChar, progress, rigTrajScratch);
          }
          if (rigTrajScratch.active) {
            extraHoverLiftY += rigTrajScratch.liftY;
            flipPivotGroup.position.set(
              rigTrajScratch.lateralShiftX,
              extraHoverLiftY + rigTrajScratch.pivotY,
              rigTrajScratch.pivotZ + rigTrajScratch.forwardSurgeZ
            );
            flipPivotGroup.rotation.set(
              rigTrajScratch.pitchRad,
              rigTrajScratch.yawRad,
              rigTrajScratch.rollRad
            );
            forgeRig.root.position.set(0, -rigTrajScratch.pivotY, -rigTrajScratch.pivotZ);
            if (abyssalBiome.isActive() && rigTrajScratch.vortexIntensity01 > 0.35 && Math.random() < dt * 16) {
              abyssalBiome.triggerCavitationBurst(actorLaneX, truckSprintZ, 3);
            }
            if (rigTrajScratch.slamImpactWindow && !trajSlamImpactLatched) {
              trajSlamImpactLatched = true;
              cameraTrauma = Math.max(cameraTrauma, 0.56);
              audio.triggerHeavyImpact(1.05);
              triggerGroundShockwaveBurst(actorLaneX, truckSprintZ, false);
              if (abyssalBiome.isActive()) {
                abyssalBiome.triggerCavitationBurst(actorLaneX, truckSprintZ, 12);
              }
            } else if (!rigTrajScratch.slamImpactWindow) {
              trajSlamImpactLatched = false;
            }
          } else {
            trajSlamImpactLatched = false;
            flipPivotGroup.position.set(frameSkillLateralX, extraHoverLiftY, 0);
            flipPivotGroup.rotation.set(frameRigPitchRad, frameRigYawRad, frameRigRollRad);
            forgeRig.root.position.set(0, 0, 0);
          }
        } else {
          trajSlamImpactLatched = false;
          // Couple archetype hover/hop/banking + aerodynamic wing lift + underwater buoyancy into whole-rig pose!
          const curChar = characterIdRef.current;
          const mechaWeightNow = clamp01((progress - 0.72) / 0.28);
          if (!nativeJelly&&!nativeTri&&!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk&&mechaWeightNow > 0.002 && groundSlamTimer < 0 && charSkillTimer < 0) {
            evaluateMechaWholeRigMotionInPlace(
              curChar,
              elapsedSec,
              walkPhaseRad,
              walkAmplitude,
              fwd,
              turn,
              mechaWeightNow,
              mechaWholeMotion
            );
            extraHoverLiftY += mechaWholeMotion.liftY;
            frameRigPitchRad += mechaWholeMotion.pitchRad;
            frameRigRollRad += mechaWholeMotion.rollRad;
            frameRigYawRad += mechaWholeMotion.yawSwayRad;
          }
          // Explicit Flight Mode altitude suspension, aerodynamic climb pitch & banking!
          if (flightModeRef.current && characterIdRef.current!=='j_stegosaurus'&&characterIdRef.current!=='m_octopus'&&characterIdRef.current!=='m_crab'&&!nativeFalcon&&!nativeRhino&&!nativeShark&&!nativeScorpion&&!nativeBat&&!nativeElephant&&!nativeChameleon&&!nativeJelly&&!nativeTri&&!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk) {
            flightModeAltitudeBlend = THREE.MathUtils.damp(flightModeAltitudeBlend, 1.0, 4.2, dt);
            flightModeSurge01 = THREE.MathUtils.damp(flightModeSurge01, 0.58, 1.35, dt);
            // Crane Battle Drill uses the same ordinary Flight toggle, with a
            // taller combat hover maintained through the rest of the frame.
            if (!(combatState.active && progress < .25 && (characterIdRef.current==='b_crane' ||
              characterIdRef.current==='i_dragonfly' || characterIdRef.current==='i_hornet')))
              extraHoverLiftY +=
              (1.18 + Math.sin(elapsedSec * 2.4) * 0.16 + flightModeSurge01 * 0.45) *
              flightModeAltitudeBlend;
            frameRigPitchRad += (0.09 + flightModeSurge01 * 0.08) * flightModeAltitudeBlend;
            frameRigRollRad +=
              (-turn * 0.16 + Math.sin(elapsedSec * 1.4) * 0.045) * flightModeAltitudeBlend;
          } else {
            flightModeAltitudeBlend = THREE.MathUtils.damp(flightModeAltitudeBlend, 0.0, 5.5, dt);
            flightModeSurge01 = THREE.MathUtils.damp(flightModeSurge01, 0.0, 4.5, dt);
          }
          if (aeroPhysState.active && groundSlamTimer < 0 && charSkillTimer < 0) {
            extraHoverLiftY += aeroPhysState.liftSurgeY * (0.4 + 0.6 * (1 - mechaWeightNow));
          }
          if (hydroPhysState.active && groundSlamTimer < 0 && charSkillTimer < 0 && !nativeJelly&&!(nativeCrab&&(crawlingCrab||movingCrab))) {
            extraHoverLiftY += hydroPhysState.buoyancyY;
            frameRigPitchRad += hydroPhysState.hydroPitchRad * (1 - mechaWeightNow * 0.45);
            frameRigRollRad += hydroPhysState.hydroRollRad * (1 - mechaWeightNow * 0.35);
          }
          flipPivotGroup.position.set(frameSkillLateralX, Math.max(-0.22, extraHoverLiftY), 0);
          flipPivotGroup.rotation.set(frameRigPitchRad, frameRigYawRad, frameRigRollRad);
          forgeRig.root.position.set(0, 0, 0);
        }
      }

      // Trigger Wave-1 (0.00~0.18) Pressurized Steam Vents whenever exterior armor unlocks!
      if (!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk&&progress > 0.008 && progress < 0.185 && Math.abs(progress - prevProgress) > 0.0002) {
        steamSpawnAccum += dt * 42.0;
        const burstCount = Math.floor(steamSpawnAccum);
        if (burstCount > 0) {
          steamSpawnAccum -= burstCount;
          emitSteamVentBurst(actorLaneX, truckSprintZ, burstCount);
        }
      }

      // Twin Smokestack Diesel Heat Plumes during high-speed semi-truck cruise (Optimus only)!
      if (
        characterIdRef.current === 'optimus' &&
        progress < 0.08 &&
        Math.abs(driveSpeedMps) > 14.0
      ) {
        exhaustSpawnAccum += dt * (Math.abs(driveSpeedMps) * 0.55);
        while (exhaustSpawnAccum >= 1.0) {
          exhaustSpawnAccum -= 1.0;
          emitSmokestackDieselPuff(actorLaneX, truckSprintZ);
        }
      }

      // Bespoke Jurassic-10 Paleontological & Mecha Class Live Particle / Shock-Ring VFX (Zero-GC!)
      if (isJurassicTenCharacter(characterIdRef.current) && lab.vfxIntensity > 0.08) {
        const jChar = characterIdRef.current;
        jurassicVfxPulseAccum += dt;
        // 1. Triceratops: front hooves pawing floor & venting white steam puffs in dino mode!
        if (jChar === 'j_triceratops' && !nativeTri && progress < 0.16 && jurassicVfxPulseAccum >= 0.42) {
          jurassicVfxPulseAccum = 0;
          emitSteamVentBurst(actorLaneX, truckSprintZ + 0.85, 3);
        }
        // 2. Spinosaurus: massive white water-vapor steam eruption as dorsal sail splits into twin fire wings!
        else if (
          jChar === 'j_spinosaurus' &&
          progress > 0.24 &&
          progress < 0.74 &&
          Math.abs(progress - prevProgress) > 0.0002 &&
          jurassicVfxPulseAccum >= 0.12
        ) {
          jurassicVfxPulseAccum = 0;
          emitSteamVentBurst(actorLaneX, truckSprintZ - 0.15, 4);
        }
        // 3. Ankylosaurus: heavy spinning meteor bone-mace continuously grinding sparks on asphalt!
        else if (jChar === 'j_ankylosaurus' && !nativeAnkylo && progress > 0.84 && jurassicVfxPulseAccum >= 0.09) {
          jurassicVfxPulseAccum = 0;
          emitSparks(
            actorLaneX + 1.86,
            0.14,
            truckSprintZ + 0.92,
            Math.max(2, Math.ceil(4 * lab.vfxIntensity)),
            0.95
          );
        }
        // 4. Dilophosaurus: periodic venomous plasma shock-ring spit from throat sac in dino mode!
        else if (jChar === 'j_dilophosaurus' && !nativeDilo && progress < 0.22 && jurassicVfxPulseAccum >= 0.85) {
          jurassicVfxPulseAccum = 0;
          spawnShockRing(actorLaneX, 2.38, truckSprintZ + 2.05, false);
        }
        // 5. Parasaurolophus: concentric infrasonic air-refraction rings from cranial crest / horn cannon!
        else if (jChar === 'j_parasaurolophus' && !nativePara && jurassicVfxPulseAccum >= 0.55) {
          if (progress < 0.22) {
            jurassicVfxPulseAccum = 0;
            spawnShockRing(actorLaneX, 3.05, truckSprintZ + 1.15, false);
          } else if (progress > 0.84) {
            jurassicVfxPulseAccum = 0;
            spawnShockRing(actorLaneX, 3.68, truckSprintZ + 2.18, false);
          }
        }
      }

      // Bespoke Mammal-7 Zoological & Martial/Tactical Class Live Particle / Shock-Ring VFX (Zero-GC!)
      if (!groundedMammal && isMammalSevenCharacter(characterIdRef.current) && lab.vfxIntensity > 0.08) {
        const mChar = characterIdRef.current;
        mammalVfxPulseAccum += dt;
        // Chimpanzee: chest drums / hydraulic sparks in legacy profiles.
        if (mChar === 'b_chimp' && mammalVfxPulseAccum >= 0.42) {
          mammalVfxPulseAccum = 0;
          const sparkY = progress < 0.35 ? 2.15 : 0.72;
          emitSparks(
            actorLaneX + (progress < 0.35 ? 0 : 1.72),
            sparkY,
            truckSprintZ + 0.52,
            Math.max(3, Math.ceil(5 * lab.vfxIntensity)),
            1.15
          );
        }
        // 3. Wolfdog: tactical power-slide knee sparks on asphalt during transformation!
        else if (
          mChar === 'b_wolfdog' &&
          progress > 0.10 &&
          progress < 0.55 &&
          Math.abs(progress - prevProgress) > 0.0002 &&
          mammalVfxPulseAccum >= 0.08
        ) {
          mammalVfxPulseAccum = 0;
          emitSparks(actorLaneX - 0.62, 0.14, truckSprintZ + 0.35, 5, 1.1);
        }
        // 4. Heavy Rhino: pressurized white nostril steam puffs in rhino charge & chest stacks in Rhinox fortress mode!
        else if (mChar === 'b_rhino' && mammalVfxPulseAccum >= 0.44) {
          mammalVfxPulseAccum = 0;
          emitSteamVentBurst(actorLaneX, truckSprintZ + (progress < 0.45 ? 2.25 : 0.65), 3);
        }
        // 5. Tai-Chi Panda: serene concentric Qi ripple around levitating right-palm Yin-Yang sphere!
        else if (mChar === 'b_panda' && progress > 0.84 && mammalVfxPulseAccum >= 0.78) {
          mammalVfxPulseAccum = 0;
          spawnShockRing(actorLaneX + 0.68, 3.68, truckSprintZ + 1.58, false);
        }
      }

      // Bespoke Arthropod / Avian / Marine-8 Anti-Humanoid Live Particle & Sonar VFX (Zero-GC!)
      if (isArthropodAvianMarineCharacter(characterIdRef.current) && lab.vfxIntensity > 0.08) {
        const aChar = characterIdRef.current;
        arthropodVfxPulseAccum += dt;
        // Centipede: floor-sweeping 9-section electro-whip tip sparks.
        if (aChar === 'b_centipede' && progress > 0.84 && arthropodVfxPulseAccum >= 0.42) {
          arthropodVfxPulseAccum = 0;
          emitSparks(actorLaneX + 1.95, 0.14, truckSprintZ + 1.05, 4, 1.0);
        }
        // 4. Deep-Sea Whale: cavitation bubble burst in whale swim & sonar ring in diving-bell dreadnought mode!
        else if (aChar === 'b_whale' && arthropodVfxPulseAccum >= 0.72) {
          arthropodVfxPulseAccum = 0;
          abyssalBiome.triggerCavitationBurst(actorLaneX, truckSprintZ + 0.9, 12);
          if (progress > 0.84) {
            spawnShockRing(actorLaneX, 4.45, truckSprintZ + 1.35, false);
          }
        }
      }

      // Phase 1 (0.16), Phase 2 (0.52) & Phase 3 (0.94/0.985) Mechanical Hitstop + Safe Lock Toast!
      if (!phase1HitstopFired && prevProgress < 0.16 && progress >= 0.16) {
        phase1HitstopFired = true;
        if (lab.hitstopEnabled && !introActive) hitstopTimer = Math.max(hitstopTimer, 0.038);
      } else if (progress < 0.08) {
        phase1HitstopFired = false;
      }

      if (!phase2HitstopFired && prevProgress < 0.52 && progress >= 0.52) {
        phase2HitstopFired = true;
        if (lab.hitstopEnabled && !introActive) hitstopTimer = Math.max(hitstopTimer, 0.042);
      } else if (progress < 0.36) {
        phase2HitstopFired = false;
      }

      // Trigger Phase-3 localized latch sparks & optic anamorphic flare on battlemask snap!
      if (prevProgress < 0.84 && progress >= 0.84) {
        emitSparks(actorLaneX - 0.72, 1.35, truckSprintZ + 0.18, 9, 1.2);
        emitSparks(actorLaneX + 0.72, 1.35, truckSprintZ + 0.18, 9, 1.2);
      }
      if (prevProgress < 0.90 && progress >= 0.90) {
        audio.triggerHeavyImpact(0.55);
        emitSparks(actorLaneX - 1.24, 4.92, truckSprintZ + 0.12, 10, 1.3);
        emitSparks(actorLaneX + 1.24, 4.92, truckSprintZ + 0.12, 10, 1.3);
        emitSparks(actorLaneX, 4.35, truckSprintZ + 0.42, 12, 1.4);
      }
      if (!battlemaskLatchSoundFired && prevProgress < 0.95 && progress >= 0.95) {
        battlemaskLatchSoundFired = true;
        opticGlintTimer = 0.65;
        if (lab.hitstopEnabled) hitstopTimer = Math.max(hitstopTimer, 0.045);
        audio.triggerHeavyImpact(0.85);
        emitSparks(actorLaneX, 5.55, truckSprintZ + 0.28, 10, 1.1);
      } else if (progress < 0.82) {
        battlemaskLatchSoundFired = false;
      }

      if (!phase3LockToastFired && prevProgress < 0.985 && progress >= 0.985) {
        phase3LockToastFired = true;
        const charMeta =
          FORGE_CHARACTER_ROSTER.find((c) => c.id === characterIdRef.current) ??
          FORGE_CHARACTER_ROSTER[0];
        onTransformLockedRef.current?.(charMeta.name);
      } else if (progress < 0.85) {
        phase3LockToastFired = false;
      }
      opticGlintTimer = Math.max(0, opticGlintTimer - dt);

      const roadStepDt = dt * bulletScale;
      const curCharNow = characterIdRef.current;
      const actionBoostNow = clamp01(
        frameJetpackBoost +
          (charSkillTimer >= 0 ? 0.65 : 0) +
          (meleeComboTimer >= 0 ? 0.45 : 0) +
          (walkAmplitude * 0.4)
      );
      stepAeroWingPhysicsInPlace(
        curCharNow,
        roadStepDt,
        progress,
        driveSpeedMps,
        frameRigRollRad + steerAngleRad * 0.6,
        Math.max(0, extraHoverLiftY),
        actionBoostNow,
        aeroPhysState
      );
      stepHydroWaterPhysicsInPlace(
        curCharNow,
        roadStepDt,
        elapsedSec,
        progress,
        driveSpeedMps,
        steerAngleRad,
        Math.max(0, extraHoverLiftY),
        actionBoostNow,
        hydroPhysState
      );
      let effectiveRoadSpeedMps = hydroPhysState.active
        ? hydroPhysState.fluidSpeedMps * beastPulseScratch.speedSurgeMult
        : driveSpeedMps * beastPulseScratch.speedSurgeMult;
      const craneBattleBeast = combatState.active && characterIdRef.current === 'b_crane' && progress < .25 &&
        !introActive && !showcaseActive;
      craneBattleLift=stepCraneBattleLift(craneBattleLift,craneBattleBeast && flightModeRef.current,dt);
      if (craneBattleLift > .001 && characterIdRef.current === 'b_crane') {
        extraHoverLiftY += craneBattleLift;
        flipPivotGroup.position.y += craneBattleLift;
      }
      const current=characterIdRef.current;
      if (current==='i_hornet') {
        const live=combatState.active&&progress<.25&&flightModeRef.current&&!introActive&&!showcaseActive;
        insectBattleFlight=stepInsectBattleFlight(insectBattleFlight,current,live,dt);
        if (insectBattleFlight.lift>.001) {
          extraHoverLiftY+=insectBattleFlight.lift;
          flipPivotGroup.position.y+=insectBattleFlight.lift;
        }
      }
      let silkBody:SilkHull[]|undefined,silkBeat=false,silkLoad:boolean[]=[];
      if(nativeSilk&&!abyssalBiome.isActive()&&!stratosphereBiome.isActive()&&!introActive&&!showcaseActive){
        const a=pilotActor(),f:SilkForm=a.form==='robot'?'robot':'beast',c=silkCast,x0=actorLaneX,z0=silkZ;
        const bounds=(x:number,z:number,yaw:number)=>({x:THREE.MathUtils.clamp(x,-6.1,6.1),z:THREE.MathUtils.clamp(z,-12.5,17),yaw});
        if(targetProgress!==null||progress>.000001&&progress<.999999){
          if(c)clearSilk();silkPlants=null;silkBias=[];
        }else if(c&&c.combat===combatState.active&&c.form===f){
          const step=advanceSilk(c.move,c.time,simDt,c.i);c.time=step.t;silkBeat=step.beat;if(step.beat)c.i++;
          // The persistent R cage is the control volume; the eight-spear construct belongs to T.
          if (c.move === 'nip') sampleBodyVfx('ultimate', step.u);
          const at=(u:number)=>{
            const p=sampleSpiderSilk(c.move,u,c.form,c.side,c.level,reducedMotion.matches,c.speed,c.aim,c.pitch);
            const w=silkWorld(c.from.yaw,p.x,p.z);
            return {...bounds(c.from.x+w.x,c.from.z+w.z,c.from.yaw+p.yaw),pose:p.pose};
          };
          const here=at(step.u);actorLaneX=here.x;silkZ=here.z;actorYaw=here.yaw;
          const support=plantSilk(here.pose,silkPlants,here,()=>at(Math.min(1,step.u+.16)));
          silkPlants=support.state;silkLoad=support.loaded;
          if(silkBias.length===here.pose.bias.length)here.pose.bias=silkBias;
          if(step.beat||c.move==='stake')here.pose.probe=c.move;frameBodySignature=here.pose;
          if(step.done){
            if(c.move==='level')silkLevel=1-c.level;
            silkDrive={...newSilkDrive(),phase:silkDrive.phase};clearSilk();
            const next=silkDemo.shift();if(next)startSilk(next,true);
          }
        }else{
          if(c)clearSilk();
          silkDrive=stepSilkDrive(silkDrive,simDt,f,true,fwd,-turn);
          actorYaw+=silkDrive.yaw;const w=silkWorld(actorYaw,0,silkDrive.z),here=bounds(actorLaneX+w.x,silkZ+w.z,actorYaw);
          actorLaneX=here.x;silkZ=here.z;const pose=sampleSilkWalk(silkDrive,f,silkSide,silkLevel),
           ahead=silkWorld(actorYaw,0,silkDrive.speed*.14),support=plantSilk(pose,silkPlants,here,
             ()=>bounds(here.x+ahead.x,here.z+ahead.z,actorYaw+silkDrive.turn*.115));
          silkPlants=support.state;silkLoad=support.loaded;
          if(silkBias.length===pose.bias.length)pose.bias=silkBias;frameBodySignature=pose;
        }
        const ds=(actorLaneX-x0)*Math.sin(actorYaw)+(silkZ-z0)*Math.cos(actorYaw);
        effectiveRoadSpeedMps=driveSpeedMps=ds/Math.max(.001,simDt);
        extraHoverLiftY=flipPivotGroup.position.y=silkY;flipPivotGroup.rotation.set(0,0,0);truckSprintZ=silkZ;
        if(silkWire&&elapsedSec>=silkWire.end)silkWire=null;
        silkStatus=`${silkLevel?'纵深蛛网':'宽幅蛛网'} · ${silkWire?'网域生效中':'R 布网'} · T 终结 ${Math.round(combatState.overdrive01)}/100`;
      }
      let zhuStrike=false,zhuEnded=false,zhuPoseFrame:ReturnType<typeof poseZhu>|null=null;
      if(nativeZhu&&!introActive&&!showcaseActive){
        const form:ZhuForm=progress<.50?'beast':'robot',changing=targetProgress!==null||(progress>=.25&&progress<.88);
        if(zhuCast&&(changing||zhuCast.form!==form||zhuCast.battle!==combatState.active))clearZhu();
        const a=zhuCast,t=a&&tickZhu(a.move,a.time,simDt,a.beat);
        if(a&&t){a.time=t.now;zhuStrike=t.beat;zhuEnded=t.done;}
        const args=readFalconAxes(heldKeys,readRhinoPointers(zhuTouch),true),was=zhuDrive.wing;
        zhuDrive=stepZhu(zhuDrive,form,changing?0:args.forward,changing?0:args.turn,simDt,a&&t?{m:a.move,u:t.u,side:a.side}:undefined);
        if(was!=='ground'&&zhuDrive.wing==='ground')onChangeFlightModeRef.current?.(false);
        if(!changing){
          zhuPoseFrame=poseZhu(form,zhuDrive,a?.side??zhuSide,a?.move,t?.u,reducedMotion.matches);
          zhuPoseFrame.sample=zhuStrike;frameBodySignature=zhuPoseFrame;
        }
        actorLaneX=zhuDrive.x;truckSprintZ=zhuDrive.z;actorYaw=zhuDrive.yaw;effectiveRoadSpeedMps=zhuDrive.push;
        extraHoverLiftY=zhuY;flipPivotGroup.position.set(0,zhuY,0);flipPivotGroup.rotation.set(0,0,0);forgeRig.root.position.set(0,0,0);
      }
      let pteraStrike=false,pteraPoseFrame:ReturnType<typeof posePtera>|null=null;
      if(nativePtera&&!introActive&&!showcaseActive){
        const form:PteraForm=progress<.50?'beast':'robot';
        const changing=targetProgress!==null||(progress>=.25&&progress<.88);
        if((changing||pteraCast?.form!==form||pteraCast.battle!==combatState.active)&&pteraCast)clearPtera();
        const a=pteraCast,t=a&&tickPtera(a.move,a.time,simDt,a.beat);
        if(a&&t){a.time=t.time;pteraStrike=t.beat;}
        if (!changing && a && t && (a.move === 'pass' || a.move === 'finale' || a.move === 'edge'))
          sampleBodyVfx(a.move === 'edge' ? 'tactical' : 'ultimate', t.u, t.beat);
        else if (!changing && pteraSpanPulse < 1) sampleBodyVfx('tactical', pteraSpanPulse);
        pteraSpanPulse = Math.min(1, pteraSpanPulse + simDt / .8);
        const args=readFalconAxes(heldKeys,readRhinoPointers(pteraTouch),true);
        const was=pteraDrive.mode;
        pteraDrive=stepPtera(pteraDrive,form,changing?0:args.forward,changing?0:args.turn,simDt,a&&t?{m:a.move,u:t.u,side:a.side}:undefined);
        if(was!=='ground'&&pteraDrive.mode==='ground')onChangeFlightModeRef.current?.(false);
        if(!changing){
          pteraPoseFrame=posePtera(form,pteraDrive,a?.side??pteraSide,a?.move,t?.u,reducedMotion.matches);
          pteraPoseFrame.sample=pteraStrike;frameBodySignature=pteraPoseFrame;
        }
        if(a&&t?.done){
          if(a.move==='raise'||a.move==='lower')pteraDrive={...pteraDrive,trim:a.move==='raise'?-.11:.10};
          pteraCast=null;const next=pteraDemo.shift();if(next)startPtera(next);
        }
        actorLaneX=pteraDrive.x;truckSprintZ=pteraDrive.z;actorYaw=pteraDrive.yaw;effectiveRoadSpeedMps=pteraDrive.advance;
        extraHoverLiftY=pteraY;flipPivotGroup.position.set(0,pteraY,0);flipPivotGroup.rotation.set(0,0,0);forgeRig.root.position.set(0,0,0);
      }
      let alloBeat=false;
      if(nativeAllo&&!introActive&&!showcaseActive){
        const form:AlloForm=progress<.25?'beast':'robot';
        if(targetProgress!==null||(progress>=.25&&progress<.88)){
          if(alloCast||alloCue)clearAllo();alloDrive={...alloDrive,speed:0};
        }else{
          if(alloCast&&(alloCast.form!==form||alloCast.combat!==combatState.active))clearAllo();
          if(alloCast){
            const a=alloCast,t=tickAllo(a.move,a.time,simDt,a.beat);a.time=t.time;alloBeat=t.beat;
            if (a.move === 'catch' || a.move === 'counter' || a.move === 'cross' || a.move === 'finish')
              sampleBodyVfx(a.move === 'finish' || a.move === 'counter' ? 'ultimate' : 'tactical', t.u, t.beat);
            const q=poseAllo(a.move,form,a.side,a.high,t.u,a.carry,reducedMotion.matches);q.pose.sample=alloBeat;
            frameBodySignature=q.pose;
            const c=Math.cos(a.origin.yaw),h=Math.sin(a.origin.yaw);
            alloDrive={...a.origin,x:clamp(a.origin.x+c*q.x+h*q.z,-6.6,6.6),z:clamp(a.origin.z+c*q.z-h*q.x,-13,18),
              speed:0,travel:a.origin.travel+Math.hypot(q.x,q.z)*Math.sign(q.z)};
            if(t.done){
              if(a.move==='raise'||a.move==='lower')alloHigh=a.move==='raise';
              alloCast=null;const next=alloDemo.shift();if(next)startAllo(next);
            }
          }else{
            const a=readFalconAxes(heldKeys,readRhinoPointers(alloTouch),true);
            alloDrive=driveAllo(alloDrive,form,a.forward,a.turn,simDt);
            frameBodySignature=idleAllo(form,alloSide,alloHigh,alloDrive);
          }
        }
        actorLaneX=alloDrive.x;truckSprintZ=alloDrive.z;actorYaw=alloDrive.yaw;effectiveRoadSpeedMps=alloDrive.speed;
        extraHoverLiftY=alloY;flipPivotGroup.position.set(0,alloY,0);flipPivotGroup.rotation.set(0,0,0);forgeRig.root.position.set(0,0,0);
      }
      let diloBeat=false;
      if(nativeDilo&&!introActive&&!showcaseActive){
        const form:DiloForm=progress<.25?'beast':'robot';
        if(targetProgress!==null||(progress>=.25&&progress<.88)){
          if(diloCast||diloCue)clearDilo();diloDrive={...diloDrive,speed:0};
        }else{
          if(diloCast&&(diloCast.form!==form||diloCast.combat!==combatState.active))clearDilo();
          if(diloCast){
            const a=diloCast,t=tickDilo(a.move,a.time,simDt,a.beat);a.time=t.t;diloBeat=t.beat;
            if (a.move === 'veil' || a.move === 'snap' || a.move === 'cross' || a.move === 'finale')
              sampleBodyVfx(a.move === 'veil' ? 'tactical' : 'ultimate', t.u, t.beat);
            const q=poseDilo(a.move,form,a.side,a.high,t.u,a.carry,reducedMotion.matches);q.pose.sample=diloBeat;
            frameBodySignature=q.pose;
            const c=Math.cos(a.origin.yaw),h=Math.sin(a.origin.yaw);
            diloDrive={...a.origin,x:clamp(a.origin.x+c*q.x+h*q.z,-6.6,6.6),z:clamp(a.origin.z+c*q.z-h*q.x,-13,18),
              speed:0,travel:a.origin.travel+Math.hypot(q.x,q.z)*Math.sign(q.z)};
            if(t.done){
              if(a.move==='lift'||a.move==='drop')diloHigh=a.move==='lift';
              diloCast=null;const next=diloDemo.shift();if(next)startDilo(next);
            }
          }else{
            const a=readFalconAxes(heldKeys,readRhinoPointers(diloTouch),true);
            diloDrive=driveDilo(diloDrive,form,a.forward,a.turn,simDt);
            frameBodySignature=idleDilo(form,diloSide,diloHigh,diloDrive);
          }
        }
        actorLaneX=diloDrive.x;truckSprintZ=diloDrive.z;actorYaw=diloDrive.yaw;effectiveRoadSpeedMps=diloDrive.speed;
        extraHoverLiftY=diloY;flipPivotGroup.position.set(0,diloY,0);flipPivotGroup.rotation.set(0,0,0);forgeRig.root.position.set(0,0,0);
      }
      let paraBeat=false;
      if(nativePara&&!introActive&&!showcaseActive){
        const form:ParaForm=progress<.25?'beast':'robot';
        if(targetProgress!==null||(progress>=.25&&progress<.88)){
          if(paraCast||paraTune||paraWaves.length)clearPara();paraDrive={...paraDrive,speed:0};
        }else{
          if(paraCast&&(paraCast.form!==form||paraCast.combat!==combatState.active))clearPara();
          if(paraTune&&elapsedSec>paraTune.closeAt)paraTune=null;
          if(paraCast){
            const a=paraCast,t=tickPara(a.move,a.time,simDt,a.beat);a.time=t.t;paraBeat=t.beat;
            if (a.move === 'listen' || a.move === 'call' || a.move === 'counterpoint')
              sampleBodyVfx(a.move === 'listen' ? 'tactical' : 'ultimate', t.u, t.beat);
            const r=posePara(a.move,form,a.side,a.register,t.u,reducedMotion.matches);r.pose.sample=paraBeat;
            frameBodySignature=r.pose;
            const cs=Math.cos(a.origin.yaw),sn=Math.sin(a.origin.yaw);
            paraDrive={...a.origin,x:clamp(a.origin.x+cs*r.x+sn*r.z,-6.6,6.6),
              z:clamp(a.origin.z+cs*r.z-sn*r.x,-13,18),speed:0,walk:a.origin.walk+Math.hypot(r.x,r.z)*Math.sign(r.z)};
            if(t.done){
              if(a.move==='open'||a.move==='focus')paraReg=a.move;
              paraCast=null;const next=paraDemo.shift();if(next)startPara(next);
            }
          }else{
            const a=readFalconAxes(heldKeys,readRhinoPointers(paraTouch),true);
            paraDrive=drivePara(paraDrive,form,a.forward,a.turn,simDt);
            frameBodySignature=idlePara(form,paraReg,paraSide,paraDrive);
          }
        }
        actorLaneX=paraDrive.x;truckSprintZ=paraDrive.z;actorYaw=paraDrive.yaw;effectiveRoadSpeedMps=paraDrive.speed;
        extraHoverLiftY=paraY;flipPivotGroup.position.set(0,paraY,0);flipPivotGroup.rotation.set(0,0,0);forgeRig.root.position.set(0,0,0);
      }
      let ankyloBeat=false;
      if(nativeAnkylo&&!introActive&&!showcaseActive){
        const form:AnkyloForm=progress<.25?'beast':'robot';
        if(targetProgress!==null||(progress>=.25&&progress<.88)){
          if(ankyloCast||ankyloPressure.value>0)clearAnkylo();ankyloDrive={...ankyloDrive,speed:0};
        }else{
          if(ankyloCast&&(ankyloCast.form!==form||ankyloCast.combat!==combatState.active))clearAnkylo();
          if(ankyloCast){
            const a=ankyloCast,t=tickAnkylo(a.move,a.t,simDt,a.beat);a.t=t.t;ankyloBeat=t.beat;
            if (a.move === 'plant' || a.move === 'ram' || a.move === 'double')
              sampleBodyVfx(a.move === 'plant' ? 'tactical' : 'ultimate', t.u, t.beat);
            const f=poseAnkylo(a.move,form,a.side,a.low,t.u,a.charge,reducedMotion.matches);f.pose.sample=ankyloBeat;
            frameBodySignature=f.pose;
            const cs=Math.cos(a.origin.yaw),sn=Math.sin(a.origin.yaw);
            const previous=ankyloDrive;
            ankyloDrive={...a.origin,x:clamp(a.origin.x+cs*f.x+sn*f.z,-6.6,6.6),
              z:clamp(a.origin.z+cs*f.z-sn*f.x,-13,18),speed:0,
              distance:a.origin.distance+Math.hypot(f.x,f.z)*Math.sign(f.z)};
            ankyloPressure=bleedAnkylo(ankyloPressure,simDt,Math.hypot(ankyloDrive.x-previous.x,ankyloDrive.z-previous.z)/Math.max(.001,simDt),0);
            if(t.done){
              if(a.move==='lower'||a.move==='raise')ankyloLow=a.move==='lower';
              ankyloCast=null;const next=ankyloDemo.shift();if(next)startAnkylo(next);
            }
          }else{
            const a=readFalconAxes(heldKeys,readRhinoPointers(ankyloTouch),true);
            ankyloDrive=driveAnkylo(ankyloDrive,form,a.forward,a.turn,simDt);
            ankyloPressure=bleedAnkylo(ankyloPressure,simDt,ankyloDrive.speed,a.turn);
            frameBodySignature=idleAnkylo(form,ankyloSide,ankyloLow,ankyloDrive,ankyloPressure.value);
          }
        }
        actorLaneX=ankyloDrive.x;truckSprintZ=ankyloDrive.z;actorYaw=ankyloDrive.yaw;effectiveRoadSpeedMps=ankyloDrive.speed;
        extraHoverLiftY=ankyloY;flipPivotGroup.position.set(0,ankyloY,0);flipPivotGroup.rotation.set(0,0,0);forgeRig.root.position.set(0,0,0);
      }
      let spinoBeat=false;
      if(nativeSpino&&!introActive&&!showcaseActive){
        const form:SpinoForm=progress<.25?'beast':'robot';
        if(targetProgress!==null||(progress>=.25&&progress<.88)){
          if(spinoCast||spinoMark)clearSpino();spinoDrive={...spinoDrive,v:0};
        }else{
          if(spinoCast&&(spinoCast.form!==form||spinoCast.combat!==combatState.active))clearSpino();
          if(spinoMark&&!validSpino(spinoMark,form,spinoSide,spinoShoal,spinoDrive,elapsedSec))spinoMark=null;
          if(spinoCast){
            const a=spinoCast,t=tickSpino(a.move,a.t,simDt,a.beat);a.t=t.t;spinoBeat=t.beat;
            if (a.move === 'moor' || a.move === 'ebb' || a.move === 'flood')
              sampleBodyVfx(a.move === 'moor' ? 'tactical' : 'ultimate', t.u, t.beat);
            const f=poseSpino(a.move,form,a.side,a.shoal,t.u,reducedMotion.matches);f.pose.sample=spinoBeat;
            frameBodySignature=f.pose;
            const c=Math.cos(a.origin.yaw),sn=Math.sin(a.origin.yaw);
            spinoDrive={...a.origin,x:clamp(a.origin.x+c*f.x+sn*f.z,-6.6,6.6),
              z:clamp(a.origin.z+c*f.z-sn*f.x,-13,18),v:0,arc:a.origin.arc+Math.hypot(f.x,f.z)*Math.sign(f.z)};
            if(t.last){
              if(a.move==='shoal'||a.move==='deep'){spinoShoal=a.move==='shoal';spinoMark=null;}
              spinoCast=null;const next=spinoDemo.shift();if(next)startSpino(next);
            }
          }else{
            const ax=readFalconAxes(heldKeys,readRhinoPointers(spinoTouch),true);
            spinoDrive=driveSpino(spinoDrive,form,ax.forward,ax.turn,simDt);
            frameBodySignature=idleSpino(form,spinoSide,spinoShoal,spinoDrive);
          }
        }
        actorLaneX=spinoDrive.x;truckSprintZ=spinoDrive.z;actorYaw=spinoDrive.yaw;effectiveRoadSpeedMps=spinoDrive.v;
        extraHoverLiftY=spinoY;flipPivotGroup.position.set(0,spinoY,0);flipPivotGroup.rotation.set(0,0,0);forgeRig.root.position.set(0,0,0);
      }
      let raptorBeat=false;
      if(nativeRaptor&&!introActive&&!showcaseActive){
        const form:RaptorForm=progress<.25?'beast':'robot';
        if(targetProgress!==null||(progress>=.25&&progress<.88)){
          if(raptorCast||raptorMark)clearRaptor();raptorDrive={...raptorDrive,v:0};
        }else{
          if(raptorCast&&(raptorCast.form!==form||raptorCast.combat!==combatState.active))clearRaptor();
          if(raptorMark&&!validRaptorMark(raptorMark,form,raptorSide,raptorFront,raptorDrive,elapsedSec))raptorMark=null;
          if(raptorCast){
            const a=raptorCast,t=tickRaptor(a.move,a.t,simDt,a.beat);a.t=t.t;raptorBeat=t.beat;
            if (a.move === 'register' || a.move === 'slice' || a.move === 'exchange')
              sampleBodyVfx(a.move === 'register' ? 'tactical' : 'ultimate', t.u, t.beat);
            const f=sampleRaptorMove(a.move,form,a.side,a.front,t.u,reducedMotion.matches);f.pose.sample=raptorBeat;
            frameBodySignature=f.pose;
            raptorDrive={...a.origin,
              x:clamp(a.origin.x+Math.cos(a.origin.yaw)*f.x+Math.sin(a.origin.yaw)*f.z,-6.6,6.6),
              z:clamp(a.origin.z+Math.cos(a.origin.yaw)*f.z-Math.sin(a.origin.yaw)*f.x,-13,18),
              v:0,distance:a.origin.distance+f.z};
            if(t.done){
              if(a.move==='up'||a.move==='down'){
                raptorFront=a.move==='up';raptorMark=null;
              }
              raptorCast=null;const next=raptorDemo.shift();if(next)startRaptor(next);
            }
          }else {
            const ax=readFalconAxes(heldKeys,readRhinoPointers(raptorTouch),true);
            raptorDrive=driveRaptor(raptorDrive,form,ax.forward,ax.turn,simDt);
            frameBodySignature=sampleRaptorIdle(form,raptorSide,raptorFront,raptorDrive);
          }
        }
        actorLaneX=raptorDrive.x;truckSprintZ=raptorDrive.z;actorYaw=raptorDrive.yaw;effectiveRoadSpeedMps=raptorDrive.v;
        extraHoverLiftY=raptorY;flipPivotGroup.position.set(0,raptorY,0);flipPivotGroup.rotation.set(0,0,0);forgeRig.root.position.set(0,0,0);
      }
      let brachioBeat=false;
      if(nativeBrachio&&!introActive&&!showcaseActive){
        const form:BrachioForm=progress<.25?'beast':'robot';
        const turning=targetProgress!==null||(progress>=.25&&progress<.88);
        if(turning){
          if(brachioAction||brachioLock)clearBrachio();
          brachioDrive={...brachioDrive,speed:0};
        }else{
          const c=brachioAction;
          if(c&&(c.form!==form||c.combat!==combatState.active))clearBrachio();
          if(brachioLock&&!validBrachioLock(brachioLock,form,brachioHigh,brachioDrive,elapsedSec))brachioLock=null;
          if(brachioAction){
            const a=brachioAction,next=advanceBrachioMove(a.move,a.t,simDt,a.i);
            a.t=next.t;brachioBeat=next.beat;
            if (a.move === 'survey' || a.move === 'press' || a.move === 'indexed')
              sampleBodyVfx(a.move === 'survey' ? 'tactical' : 'ultimate', next.u, next.beat);
            const f=sampleBrachioMove(a.move,form,a.side,a.high,next.u,a.aim,a.pitch,reducedMotion.matches);
            f.pose.sample=brachioBeat;
            frameBodySignature=f.pose;
            brachioDrive={...brachioDrive,speed:0,
              x:clamp(a.x+Math.sin(a.yaw)*f.travel,-6.6,6.6),z:clamp(a.z+Math.cos(a.yaw)*f.travel,-13,18)};
            if(next.done){
              if(a.move==='high'||a.move==='low'){
                brachioHigh=a.move==='high';brachioLock=null;
              }
              brachioAction=null;
              const following=brachioDemo.shift();if(following)startBrachio(following);
            }
          }else{
            const axes=readFalconAxes(heldKeys,readRhinoPointers(brachioTouch),true);
            brachioDrive=stepBrachioDrive(brachioDrive,form,axes.forward,axes.turn,simDt);
            frameBodySignature=sampleBrachioIdle(form,brachioHigh,brachioSide,brachioDrive);
          }
        }
        actorLaneX=brachioDrive.x;truckSprintZ=brachioDrive.z;actorYaw=brachioDrive.yaw;effectiveRoadSpeedMps=brachioDrive.speed;
        extraHoverLiftY=brachioY;
        flipPivotGroup.position.set(0,brachioY,0);flipPivotGroup.rotation.set(0,0,0);forgeRig.root.position.set(0,0,0);
      }else if(!nativeBrachio&&(brachioAction||brachioLock||brachioDrive.speed!==0||brachioLine.visible))clearBrachio(true);
      let skyBeat=false;
      if(!nativeSky||introActive||showcaseActive||targetProgress!==null||(progress>=.25&&progress<.88)){
        if(!nativeSky){skyZ=skyLift=skySpeed=0;skyFlightLevel=1.42;skyTouch={};}
        if(skyAction||skyTrace||skyPulse)clearSky();
      }else{
        const a=pilotActor(),form:SkyForm=a.form==='vehicle'?'beast':'robot',c=skyAction;
        const dtSky=Math.min(.12,simDt),skyAxes=readFalconAxes(heldKeys,readRhinoPointers(skyTouch),true);
        if(c?.move!=='slip'){
          const next=stepSkyPilot({x:actorLaneX,z:skyZ,yaw:actorYaw,speed:skySpeed},skyAxes.forward*(c?.combat?.86:c?.move?0:1),c?.move?0:skyAxes.turn,dtSky,form,!!a.flight);
          actorLaneX=next.x;actorYaw=next.yaw;skyZ=next.z;skySpeed=next.speed;
        }else skySpeed=0;
        skyLift=THREE.MathUtils.damp(skyLift,a.flight?skyFlightLevel:0,4.4,dtSky);
        truckSprintZ=skyZ;effectiveRoadSpeedMps=skySpeed;
        extraHoverLiftY=skyLift;
        flipPivotGroup.position.set(0,skyLift,0);
        flipPivotGroup.rotation.set(0,0,0);
        forgeRig.root.position.set(0,0,0);
        if(skyTrace&&(skyTrace.form!==form||elapsedSec>=skyTrace.until||!combatState.active||(form==='beast'&&!a.flight)))skyTrace=null;
        if(c&&(c.form!==form||c.combat!==combatState.active||(form==='beast'&&!a.flight&&(c.move==='return'||c.move==='survey'||c.move==='converge'))))clearSky();
        const live=skyAction;
        if(live){
          const v=advanceSkyAction(live.move,live.t,simDt,live.beat);live.t=v.t;skyBeat=v.beat;
          const pose=sampleSkyAction(live.move,form,live.side,v.u,reducedMotion.matches,live.aim,live.pitch);
          pose.pose.sample=skyBeat;pose.pose.collectHull=combatState.active;
          frameBodySignature=pose.pose;
          if(live.move==='slip'){
            const x=live.x+Math.cos(live.yaw)*pose.sideShift+Math.sin(live.yaw)*pose.retreat;
            const z=live.z-Math.sin(live.yaw)*pose.sideShift+Math.cos(live.yaw)*pose.retreat;
            actorLaneX=THREE.MathUtils.clamp(x,-6.6,6.6);skyZ=truckSprintZ=THREE.MathUtils.clamp(z,-13,18);
          }
          if(form==='robot'&&pose.approach!==live.distance){
            const delta=pose.approach-live.distance;live.distance=pose.approach;
            actorLaneX=clamp(actorLaneX+Math.sin(live.yaw)*delta,-6.6,6.6);
            skyZ=truckSprintZ=clamp(skyZ+Math.cos(live.yaw)*delta,-13,18);
          }
          if(v.done){
            if(a.flight&&live.combat&&(live.move==='raise'||live.move==='lower'))
              skyFlightLevel=THREE.MathUtils.clamp(skyFlightLevel+(live.move==='raise'?.63:-.63),.36,3.72);
            skyAction=null;const next=skyDemo.shift();if(next)startSky(next);
          }
        }else frameBodySignature={...sampleSkyIdle(form,skySide,elapsedSec,!!a.flight,reducedMotion.matches),
          sample:false,collectHull:combatState.active};
      }
      let grimBody:GrimHull[]|undefined,grimFrameDy=0,grimBeat=false,grimLoaded:[boolean,boolean]=[false,false];
      if(nativeGrim&&!abyssalBiome.isActive()&&!stratosphereBiome.isActive()&&!introActive&&!showcaseActive){
        const a=pilotActor(),form:GrimForm=a.form==='robot'?'robot':'beast',c=grimCast,x0=actorLaneX,z0=grimZ;
        const bound=(x:number,z:number,yaw:number)=>({x:THREE.MathUtils.clamp(x,-6.6,6.6),z:THREE.MathUtils.clamp(z,-13,18),yaw});
        if(targetProgress!==null||progress>=.25&&progress<.88){
          if(c)clearGrim();grimPlants=null;grimBias=[0,0];
        }else if(c&&c.combat===combatState.active&&form===c.form){
          const tick=advanceGrim(c.move,c.time,simDt,c.fired);
          c.time=tick.t;grimBeat=tick.beat;if(tick.beat)c.fired=true;
          if (c.move === 'challenge' || c.move === 'breath' || c.move === 'counterweight' || c.move === 'crush' || c.move === 'pincer')
            sampleBodyVfx(c.move === 'crush' || c.move === 'pincer' ? 'ultimate' : 'tactical', tick.u, tick.beat);
          const at=(u:number)=>{
            const f=sampleGrimlockCommand(c.move,u,c.form,c.side,reducedMotion.matches,c.aim,c.pitch);
            const w=grimWorld(c.from.yaw,f.x,f.z);
            if(c.inherit)carryGrimPosture(f.pose,c.inherit,u);
            const turnU=THREE.MathUtils.smoothstep(u,.66,.98),extra=c.move==='counterweight'&&c.contact?c.side*.59*turnU:0;
            const pace=(c.move==='counterweight'&&c.contact?Math.sin(Math.PI*turnU):0)*.10;
            return {...bound(c.from.x+w.x,c.from.z+w.z,c.from.yaw+f.yaw+extra),pose:f.pose,laterStep:pace};
          };
          const here=at(tick.u);actorLaneX=here.x;grimZ=here.z;actorYaw=here.yaw;
          if(here.laterStep>0)here.pose.lift[c.side<0?1:0]=here.laterStep;
          const support=plantGrim(here.pose,grimPlants,here,()=>at(Math.min(1,tick.u+.18)));
          grimPlants=support.state;grimLoaded=support.loaded;here.pose.bias=grimBias;
          if(tick.beat&&c.combat)here.pose.probe=c.move;
          frameBodySignature=here.pose;c.pose=here.pose;
          if(tick.done){
            if(c.move==='lead')grimSide=c.side===1?-1:1;
            grimDrive={...newGrimDrive(),phase:grimDrive.phase};clearGrim();
            const next=grimDemo.shift();if(next)startGrim(next,true);
          }
        }else{
          if(c)clearGrim();
          grimDrive=stepGrimDrive(grimDrive,simDt,form,flightModeRef.current,fwd,-turn);
          actorYaw+=grimDrive.yaw;const v=grimWorld(actorYaw,0,grimDrive.z),here=bound(actorLaneX+v.x,grimZ+v.z,actorYaw);
          actorLaneX=here.x;grimZ=here.z;
          const p=sampleGrimDrive(grimDrive,form,grimSide),d=grimWorld(actorYaw,0,grimDrive.v*.115);
          const support=plantGrim(p,grimPlants,here,()=>bound(here.x+d.x,here.z+d.z,actorYaw+.11*grimDrive.r));
          grimPlants=support.state;grimLoaded=support.loaded;p.bias=grimBias;
          frameBodySignature=p;
        }
        const ds=(actorLaneX-x0)*Math.sin(actorYaw)+(grimZ-z0)*Math.cos(actorYaw);
        effectiveRoadSpeedMps=driveSpeedMps=ds/Math.max(.001,simDt);
        extraHoverLiftY=flipPivotGroup.position.y=grimY;flipPivotGroup.rotation.set(0,0,0);truckSprintZ=grimZ;
        grimStatus=grimCast?.cue!==undefined?'前方已接受叫阵 · V 可横撤，不会免伤':
          (form==='beast'?'钢锁暴龙 · 真颚与尾重':'钢锁统领 · 右颚喷口与左尾钳')+' · '+(grimSide<0?'左领足':'右领足');
      }
      let devBeat=false,devLoads:[boolean,boolean]=[false,false],devBody:DevHull[]|undefined;
      if(nativeDev&&!abyssalBiome.isActive()&&!stratosphereBiome.isActive()&&!introActive&&!showcaseActive){
        const a=pilotActor(),c=devCast,lastX=actorLaneX,lastZ=devZ,lastYaw=actorYaw;
        const within=(x:number,z:number,yaw:number)=>({x:THREE.MathUtils.clamp(x,-5.7,5.7),z:THREE.MathUtils.clamp(z,-13,19),yaw});
        if(c?.move==='pump'&&flightModeRef.current&&fwd!==0){clearDevastator();showPilotHint('履带接入 · 蓄压中止','#adf974');}
        if(targetProgress!==null||progress>=.25&&progress<.88){
          if(c)clearDevastator();devPlants=null;devBias=[0,0];
        }else if(c&&c===devCast&&c.combat===combatState.active&&c.form===a.form){
          const step=advanceDev(c.move,c.time,simDt,c.i);c.time=step.t;devBeat=step.beat;if(step.beat)c.i++;
          const frameAt=(u:number)=>{
            const f=sampleDevastatorHydraulics(c.move,u,c.form,c.side,c.pressure,c.link,reducedMotion.matches,c.aim,c.pitch);
            const w=devWorld(c.base.yaw,f.x,f.z);
            return {...within(c.base.x+w.x,c.base.z+w.z,c.base.yaw+f.yaw),pose:f.pose};
          };
          const here=frameAt(step.u);actorLaneX=here.x;devZ=here.z;actorYaw=here.yaw;
          const support=plantDev(here.pose,devPlants,here,()=>frameAt(Math.min(1,step.u+.15)));
          devPlants=support.state;devLoads=support.loaded;here.pose.bias=devBias;
          const travel=(actorLaneX-c.base.x)*Math.sin(c.base.yaw)+(devZ-c.base.z)*Math.cos(c.base.yaw),delta=actorYaw-c.base.yaw;
          here.pose.track=[c.left+travel+delta*1.28,c.right+travel-delta*1.28];
          if(step.beat&&['press','chisel','lever','roller'].includes(c.move)&&c.combat){
            here.pose.probe=c.move as 'press'|'chisel'|'lever'|'roller';here.pose.probeSide=c.side;
          }
          frameBodySignature=here.pose;
          if(step.done){
            if(c.move==='linkage'){devLink=1-c.link;showPilotHint(devLink?'短臂高位 · 垂直余量大、推程缩短':'长臂低位 · 蓄压换来更远推程','#adf974');}
            devDrive={...newDevDrive(),phase:devDrive.phase,left:here.pose.track[0],right:here.pose.track[1]};
            clearDevastator();const next=devDemo.shift();if(next)startDevastator(next,true);
          }
        }else{
          if(c)clearDevastator();
          devDrive=stepDevDrive(devDrive,simDt,a.form,flightModeRef.current,fwd,-turn);
          devPressure=stepDevPressure(devPressure,simDt,devDrive.speed,devDrive.turnSpeed);
          actorYaw+=devDrive.turn;const off=devWorld(actorYaw,0,devDrive.forward),here=within(actorLaneX+off.x,devZ+off.z,actorYaw);
          actorLaneX=here.x;devZ=here.z;const p=sampleDevDrive(devDrive,a.form,devLink);
          const k=devWorld(actorYaw,0,.10*devDrive.speed);
          const support=plantDev(p,devPlants,here,()=>within(here.x+k.x,here.z+k.z,here.yaw+.1*devDrive.turnSpeed));
          devPlants=support.state;devLoads=support.loaded;p.bias=devBias;frameBodySignature=p;
        }
        const ds=(actorLaneX-lastX)*Math.sin(actorYaw)+(devZ-lastZ)*Math.cos(actorYaw);
        effectiveRoadSpeedMps=driveSpeedMps=ds/Math.max(.001,simDt);
        wheelSpinRad=nativeDev?devDrive.left/.42:wheelSpinRad;
        extraHoverLiftY=flipPivotGroup.position.y=devY;flipPivotGroup.rotation.set(0,0,0);truckSprintZ=devZ;
        devStatus=`${devLink?'短臂高位':'长臂低位'} · 工压 ${Math.round(devPressure*20)*5}% · ${Math.abs(actorYaw-lastYaw)>.01?'底座转动中':'可用实体工具'}`;
      }
      let suBeat=false,suBody:SuperionHull[]|undefined;
      if(nativeSuperion&&!abyssalBiome.isActive()&&!introActive&&!showcaseActive){
        const a=pilotActor(),c=suCast,lastX=actorLaneX,lastZ=suZ;
        let frame:SuperionFrame|null=null;
        const sample=(v:number,l:number)=>sampleSuperionCruise(a.form,suTrim,v,l,-turn,reducedMotion.matches);
        if(targetProgress!==null||(progress>=.25&&progress<.88)){
          if(c)clearSuperion();
        }else if(c&&c.combat===combatState.active&&c.form===a.form){
          const n=advanceSuperion(c.move,c.time,simDt,c.i);c.time=n.t;suBeat=n.beat;if(n.beat)c.i++;
          frame=sampleSuperionVector(c.move,n.u,c.form,c.side,c.speed,c.trim,reducedMotion.matches,c.aim,c.aimPitch);
          if(c.inherit&&n.u<.22){
            const q=1-THREE.MathUtils.smoothstep(n.u,0,.22),from=c.inherit;
            frame.pitch=THREE.MathUtils.lerp(frame.pitch,from.pitch,q);frame.roll=THREE.MathUtils.lerp(frame.roll,from.roll,q);
            for(const k of ['sweepL','sweepR','cantL','cantR','vector','nozzle','canard','arm','armYaw','brace','pods'] as const)
              frame.pose[k]=THREE.MathUtils.lerp(frame.pose[k],from.pose[k],q);
          }
          c.pose=frame;
          const d=superionWorld(c.base.yaw,frame.x,frame.z);
          actorLaneX=THREE.MathUtils.clamp(c.base.x+d.x,-6.0,6.0);suZ=THREE.MathUtils.clamp(c.base.z+d.z,-9.0,23);
          actorYaw=c.base.yaw+frame.yaw;suY=THREE.MathUtils.clamp(c.base.y+frame.y,0,7.1);
          if(n.beat&&c.move==='lead')showPilotHint('翼面已收稳 · T 压高过线 / V 侧升脱线','#86e9ff');
          if(c.combat&&(n.beat&&['pass','pincer','pulse'].includes(c.move)||c.move==='skid'&&!c.tapped&&n.u>=.39&&n.u<=.67)){
            frame.pose.probe=c.move as 'pass'|'pincer'|'skid'|'pulse';frame.pose.probeSide=c.side;
          }
          if(n.done){
            if(c.move==='brake')setSuperionCruise(false);
            if(c.move==='trim')suTrim=1-suTrim;
            const retain=c.move==='surge'?Math.min(12.4,c.speed+4.2):
              ['brake','reserve'].includes(c.move)?0:c.move==='peel'?c.speed*.18:c.move==='pass'?c.speed*.40:c.speed*.67;
            suDrive={...newSuperionDrive(suY),v:retain};
            clearSuperion();const next=suDemo.shift();if(next)startSuperion(next,true);
          }
        }else{
          if(c)clearSuperion();
          suDrive=stepSuperionDrive({...suDrive,y:suY},simDt,flightModeRef.current,fwd,-turn,suTrim);
          actorYaw+=suDrive.rotate;const d=superionWorld(actorYaw,0,suDrive.forward);
          actorLaneX=THREE.MathUtils.clamp(actorLaneX+d.x,-6.0,6.0);suZ=THREE.MathUtils.clamp(suZ+d.z,-9.0,23);
          suY=suDrive.y;frame=sample(suDrive.v,suDrive.u);
        }
        if(frame){frameBodySignature=frame.pose;flipPivotGroup.rotation.set(frame.pitch,0,frame.roll);}
        else{flipPivotGroup.rotation.set(0,0,0);}
        const ds=(actorLaneX-lastX)*Math.sin(actorYaw)+(suZ-lastZ)*Math.cos(actorYaw);
        suCurrentV=effectiveRoadSpeedMps=driveSpeedMps=ds/Math.max(.001,simDt);
        const readyToBranch=c?.move==='lead'&&superionBranch('lead',c.time/SUPERION_TIMES.lead.duration,'peel');
        const ok=flightModeRef.current&&suCurrentV>=4.8&&suY>=3.1;
        superionStatus=`${suTrim?'高位配平':'低位配平'} · 前向 ${(Math.round(suCurrentV*2)/2).toFixed(1)} m/s · 余高 ${(Math.round(suY*2)/2).toFixed(1)} m${readyToBranch?(ok?' · T 过线 / V 离开':' · 当前只可 V 离开'):''}`;
        extraHoverLiftY=flipPivotGroup.position.y=suY;truckSprintZ=suZ;
      }
      let beeBeat=false,beeLoad:boolean[]=[],beeColliders:BeeHull[]|undefined;
      if(nativeBee&&!stratosphereBiome.isActive()&&!abyssalBiome.isActive()&&!introActive&&!showcaseActive){
        const role=pilotActor(),cast=beeAttack,px=actorLaneX,pz=beeLaneZ;
        const within=(x:number,z:number,yaw:number)=>({x:clamp(x,-5.2,5.2),z:clamp(z,-9,14),yaw});
        const sample=(q:NonNullable<typeof beeAttack>,u:number)=>{
          const f=sampleBumblebee(q.move,u,q.form,q.side,q.lead,q.entry,q.grip,reducedMotion.matches,q.aim,q.rebound);
          if(q.move==='spoiler')f.pose.spoiler=THREE.MathUtils.lerp(q.grip,1-q.grip,THREE.MathUtils.smoothstep(u,0,.82));
          const off=beeWorld(q.yaw,f.x,f.z);return{...within(q.x+off.x,q.z+off.z,q.yaw+f.yaw),pose:f.pose};
        };
        if(role.transforming||targetProgress!==null){
          if(cast)clearBee();beeFeet=null;beeBias=[0,0];
        }else if(cast&&cast.form===role.form&&cast.combat===combatState.active){
          const tick=advanceBee(cast.time,simDt,cast.move,cast.i);cast.time=tick.t;
          beeBeat=tick.beat;if(tick.beat)cast.i++;
          const q=sample(cast,tick.u),p=q.pose;
          actorLaneX=q.x;beeLaneZ=q.z;actorYaw=q.yaw;
          const support=plantBee(p,beeFeet,q,i=>sample(cast,Math.min(1,tick.u+.13+(i===1?.01:.02))));
          beeFeet=support.state;beeLoad=support.load;p.bias=beeBias;
          if(cast.combat&&tick.beat){
            if(cast.move==='shot')p.probe='muzzle';
            else{
              p.probe='glove';p.target=combatState.drones.filter(d=>d.alive).map(d=>({point:[d.x,d.y,d.z],radius:d.radius+.41}));
            }
          }
          frameBodySignature=p;
          if(tick.done){
            if(cast.move==='switch'&&cast.form==='robot'){beeLead=cast.side;showPilotHint(beeLead<0?'左脚领势 · X 左探，T 右交叉':'右脚领势 · X 右探，T 左交叉','#ffe27a');}
            if(cast.move==='spoiler'){beeTrim=1-cast.grip;showPilotHint(beeTrim?'升翼：短刹、小横移、限极速':'落翼：保速、横移更宽','#ffe27a');}
            if(cast.move==='nitro')beeDriver={...beeDriver,speed:.24*cast.entry};
            clearBee();const next=beeDemo.shift();if(next)startBee(next,true);
          }
        }else{
          if(cast)clearBee();
          beeDriver=stepBeeDrive(beeDriver,simDt,role.form,flightModeRef.current,fwd,-turn,beeTrim);
          actorYaw+=beeDriver.rotate;
          const off=beeWorld(actorYaw,beeDriver.across,beeDriver.forward),q=within(actorLaneX+off.x,beeLaneZ+off.z,actorYaw);
          actorLaneX=q.x;beeLaneZ=q.z;
          const p=sampleBeeDrive(beeDriver,role.form,beeLead,beeTrim),ahead=beeWorld(actorYaw,beeDriver.lateral*.13,beeDriver.speed*.13);
          const support=plantBee(p,beeFeet,q,()=>within(q.x+ahead.x,q.z+ahead.z,q.yaw));
          beeFeet=support.state;beeLoad=support.load;p.bias=beeBias;frameBodySignature=p;
        }
        if(frameBodySignature?.kit==='bumblebee'){
          const p=frameBodySignature;steerAngleRad=p.front;const ds=(actorLaneX-px)*Math.sin(actorYaw)+(beeLaneZ-pz)*Math.cos(actorYaw);
          beeRoll+=ds/.42;wheelSpinRad=beeRoll;effectiveRoadSpeedMps=driveSpeedMps=ds/Math.max(.001,simDt);
        }
        extraHoverLiftY=flipPivotGroup.position.y=beeY;flipPivotGroup.rotation.set(0,0,0);truckSprintZ=beeLaneZ;
      }
      let opBeat=false,opLoaded:boolean[]=[];
      if(nativeOp&&!stratosphereBiome.isActive()&&!abyssalBiome.isActive()&&!introActive&&!showcaseActive){
        const a=pilotActor(),c=opAction,prevLane=actorLaneX,prevZ=opZ;
        const traveled=(x:number,z:number,yaw:number)=>({x:clamp(x,-5.2,5.2),z:clamp(z,-9,14),yaw});
        const motion=(cast:NonNullable<typeof opAction>,u:number)=>{
          const f=sampleOptimusRoad(cast.move,u,cast.form,cast.side,cast.entry,reducedMotion.matches,cast.covered!==undefined);
          const local=opTransformPath(cast.yaw,f.x,f.z);
          return{...traveled(cast.x+local.x,cast.z+local.z,cast.yaw+f.yaw),pose:f.pose,zLocal:f.z};
        };
        if(a.transforming||targetProgress!==null||progress>.000001&&progress<.999999){
          if(c)clearOp();opFeet=null;opBias=[0,0];flipPivotGroup.position.y=extraHoverLiftY=opY;
        }else if(c&&c.form===a.form&&c.combat===combatState.active){
          const phase=advanceOp(c.elapsed,simDt,c.move,c.beatIndex);c.elapsed=phase.sec;
          if(phase.hit){opBeat=true;c.beatIndex++;}
          if (c.form === 'robot' && (c.move === 'backhand' || c.move === 'screen' || c.move === 'clearance')) {
            const finisher = c.move === 'clearance';
            evaluateOptimusSakugaPoseInPlace(finisher ? 'ultimate_matrix_dawn' : c.move === 'screen' ? 'tactical_obari_blitz' : 'melee_sakuga_3cut', phase.u, optimusSakugaScratch);
            sampleBodyVfx(finisher ? 'ultimate' : 'tactical', phase.u);
            opticGlintTimer = Math.max(opticGlintTimer, optimusSakugaScratch.opticCrossGlint01 * .52);
          }
          const b=motion(c,phase.u),p=b.pose;
          if(c.inherit&&phase.u<.25)blendOpPose(c.inherit,p,THREE.MathUtils.smoothstep(phase.u,0,.25));
          if(c.move==='packet'){
            const aim=THREE.MathUtils.smoothstep(phase.u,0,.26)*(1-THREE.MathUtils.smoothstep(phase.u,.49,.82));
            p.left[0]+=c.pitch*aim;p.left[1]+=c.track*aim;
          }
          actorLaneX=b.x;opZ=b.z;actorYaw=b.yaw;
          const planted=plantOp(p,opFeet,b,i=>motion(c,Math.min(1,phase.u+.13+(i===0?.03:0))));
          opFeet=planted.state;opLoaded=planted.load;p.bias=opBias;
          opGuardVisible=c.move==='shelter';
          if(c.move==='packet')p.probe='emitter';
          frameBodySignature=p;c.pose=p;
          if(phase.done){clearOp();const next=opDemo.shift();if(next)startOp(next,true);}
        }else{
          if(c)clearOp();
          opDrive=stepOpDrive(opDrive,simDt,true,fwd,-turn,a.form);
          actorYaw+=opDriveTurn(a.form,opDrive.speed,opDrive.steer,simDt);
          const v=opTransformPath(actorYaw,0,opDrive.travel),b=traveled(actorLaneX+v.x,opZ+v.z,actorYaw);
          actorLaneX=b.x;opZ=b.z;
          const p=sampleOpDrive(opDrive,a.form,opSide);
          const ahead=opTransformPath(actorYaw,0,opDrive.speed*.16);
          const planted=plantOp(p,opFeet,b,()=>traveled(b.x+ahead.x,b.z+ahead.z,actorYaw));
          opFeet=planted.state;opLoaded=planted.load;p.bias=opBias;frameBodySignature=p;
        }
        if(frameBodySignature?.kit==='optimus'){
          const p=frameBodySignature;
          steerAngleRad=p.front;
          const advance=(actorLaneX-prevLane)*Math.sin(actorYaw)+(opZ-prevZ)*Math.cos(actorYaw);
          opWheel+=advance/.48;wheelSpinRad=opWheel;
          effectiveRoadSpeedMps=advance/Math.max(.001,simDt);driveSpeedMps=effectiveRoadSpeedMps;
        }
        flipPivotGroup.position.y=extraHoverLiftY=opY;flipPivotGroup.rotation.set(0,0,0);truckSprintZ=opZ;
      }
      const rooFrame=nativeRoo?stepRooFrame(simDt,fwd,turn):undefined;
      if(rooFrame){frameBodySignature=rooFrame.pose;effectiveRoadSpeedMps=driveSpeedMps=rooFrame.v;extraHoverLiftY=rooY;}
      const tigerFrame=nativeTiger?stepTigerFrame(simDt,fwd,turn):undefined;
      if(tigerFrame){frameBodySignature=tigerFrame.pose;effectiveRoadSpeedMps=driveSpeedMps=tigerFrame.v;extraHoverLiftY=tigerY;}
      const pandaFrame=nativePanda?stepPandaFrame(simDt,fwd,turn):undefined;
      if(pandaFrame){frameBodySignature=pandaFrame.pose;effectiveRoadSpeedMps=driveSpeedMps=pandaFrame.drive;extraHoverLiftY=pandaY;}
      let chimpBeat=-1,chimpFolding=false;
      if(nativeChimp&&!stratosphereBiome.isActive()&&!abyssalBiome.isActive()&&!introActive&&!showcaseActive){
        const a=pilotActor(),c=chimpAction,old=chimpZ;
        if(chimpLoad&&!chimpCanReturn(chimpLoad,a.form,chimpLoad.side,elapsedSec,a.x,chimpZ,a.yaw))chimpLoad=undefined;
        if(a.transforming||targetProgress!==null){
          if(!chimpWasFolding){chimpCarry=chimpLast;chimpCarryAngle=[flipPivotGroup.rotation.x,flipPivotGroup.rotation.z];}
          if(c)clearChimp();chimpLoad=undefined;chimpBias=[0,0,0,0];chimpFolding=true;
          const mix=chimpFoldStance(progress,chimpSide,chimpCarry);
          const w=mix&&mix.form===chimpCarry?.form?mix.foldMix??0:0;
          frameBodySignature=mix??null;
          flipPivotGroup.position.y=extraHoverLiftY=chimpY;
          flipPivotGroup.rotation.set(chimpCarryAngle[0]*w,0,chimpCarryAngle[1]*w);
        }else if(c&&c.form===a.form&&c.combat===combatState.active){
          const q=advanceChimp(c.clock,simDt,c.move,c.i);c.clock=q.clock;
          if(q.beat)chimpBeat=c.i++;
          const f=sampleChimp(c.move,q.u,c.form,c.side,c.entry,reducedMotion.matches),p=f.pose;
          const t=chimpTravel(c.yaw,f.x,f.z);
          actorLaneX=clamp(c.x+t.x,-5.2,5.2);chimpZ=clamp(c.z+t.z,-9,14);actorYaw=c.yaw+f.yaw;
          p.bias=chimpBias;
          if(q.beat&&c.combat){
            p.probe=c.move==='frame'?'loop':'strike';
            p.checking=chimpBeat===1?c.side<0?1:-1:c.side;
          }
          frameBodySignature=p;
          flipPivotGroup.position.y=extraHoverLiftY=chimpY;flipPivotGroup.rotation.set(f.pitch,0,f.roll);
          if(q.done){
            clearChimp();
            const next=chimpDemo.shift();if(next)startChimp(next,true);
          }
        }else{
          if(c)clearChimp();
          const marching=flightModeRef.current,d=stepChimpStride(chimpMarch,marching?fwd:0,simDt,a.form);chimpMarch=d;
          if(marching)actorYaw+=turn*simDt*(a.form==='vehicle'?.83:.71);
          const v=chimpTravel(actorYaw,0,d.ds);
          actorLaneX=clamp(actorLaneX+v.x,-5.2,5.2);chimpZ=clamp(chimpZ+v.z,-9,14);
          const p=chimpWalk(d,a.form,chimpSide);p.bias=chimpBias;
          frameBodySignature=p;flipPivotGroup.position.y=extraHoverLiftY=chimpY;flipPivotGroup.rotation.set(0,0,0);
        }
        chimpWasFolding=chimpFolding;
        if(!chimpFolding&&frameBodySignature?.kit==='b_chimp')chimpLast=frameBodySignature;
        truckSprintZ=chimpZ;effectiveRoadSpeedMps=driveSpeedMps=(chimpZ-old)/Math.max(.001,simDt);
      }
      let crocBeat:number|null=null,crocLoaded:boolean[]=[],crocFolding=false;
      if(nativeCroc&&!stratosphereBiome.isActive()&&!abyssalBiome.isActive()&&!introActive&&!showcaseActive){
        crocClock=elapsedSec;
        const a=pilotActor(),c=crocAction,old=crocZ;
        const grip=crocNativeGrip(combatState,elapsedSec),held=!!grip;
        const target=(cast:NonNullable<typeof crocAction>,u:number)=>{
          const f=sampleCroc(cast.move,u,cast.form,cast.side,cast.entry,reducedMotion.matches,held,cast.first!==undefined);
          const track=THREE.MathUtils.smoothstep(u,0,.48),yaw=cast.yaw+cast.track*track+f.yaw;
          f.pose.aim+=cast.pitchBias*track;
          const local=crocPath(cast.yaw+cast.track*track*.57,f.x,f.z);
          return {x:clamp(cast.x+local.x,-5.2,5.2),z:clamp(cast.z+local.z,-9,14),yaw,f};
        };
        if(a.transforming||targetProgress!==null){
          if(!crocWasFolding){
            crocCarryPose=crocLastPose;crocCarryPitch=flipPivotGroup.rotation.x;crocCarryRoll=flipPivotGroup.rotation.z;
          }
          if(c)clearCroc();crocPlants=null;crocBias=[0,0,0,0];crocFolding=true;
          const blend=crocFoldStance(progress,crocSide,crocCarryPose);
          frameBodySignature=blend??null;
          const w=blend&&blend.form===crocCarryPose?.form?blend.foldMix??0:0;
          flipPivotGroup.position.y=extraHoverLiftY=crocY;flipPivotGroup.rotation.set(crocCarryPitch*w,0,crocCarryRoll*w);
        }else if(c&&c.form===a.form&&c.combat===combatState.active){
          const q=advanceCroc(c.clock,simDt,c.move,c.i);c.clock=q.clock;
          if(q.beat)crocBeat=c.i++;
          const body=target(c,q.u),f=body.f,pose=f.pose;
          if(c.inherit&&q.u<.25){
            const w=THREE.MathUtils.smoothstep(q.u,0,.25);
            for(const k of ['neck','thrust','jaw','turn','body','tail','push','left','right','rightYaw','aim'] as const)pose[k]=THREE.MathUtils.lerp(c.inherit[k],pose[k],w);
          }
          if(c.vaneAt!==undefined){
            const u=c.vaneAt,weight=THREE.MathUtils.smoothstep(q.u,u,Math.min(.86,u+.09))*(1-THREE.MathUtils.smoothstep(q.u,.81,.99));
            pose.body+=.29*weight;pose.push-=.30*weight;f.roll+=.068*weight;
          }
          actorLaneX=body.x;crocZ=body.z;actorYaw=body.yaw;
          const planted=plantCroc(pose,crocPlants,body,(_,t)=>target(c,t));
          crocPlants=planted.state;crocLoaded=planted.loaded;pose.bias=crocBias;
          if(c.combat&&q.beat){
            pose.probe=c.move==='mace'||c.move==='vise'&&crocBeat===0?'mace':'jaw';
            const id=c.move==='press'?grip?.d.id:c.only;
            pose.targets=combatState.drones.filter(d=>d.alive&&(id===undefined||id===d.id))
              .map(d=>({point:[d.x,d.y,d.z],radius:d.radius+.55}));
          }
          crocGuardVisible=c.combat&&c.vane===undefined&&crocWindow(c.move,q.u);
          if(crocGuardVisible){
            const shots=triShieldSegments(combatState.bolts,dt);if(shots.length){pose.probe='shoulder';pose.shots=shots;}
          }
          if(c.move==='snare'&&held&&!q.beat&&elapsedSec>=crocProbeAt){crocProbeAt=elapsedSec+.15;pose.probe='jaw';pose.targets=[{point:[grip.d.x,grip.d.y,grip.d.z],radius:grip.d.radius+.55}];}
          flipPivotGroup.position.y=extraHoverLiftY=crocY;flipPivotGroup.rotation.set(f.pitch,0,f.roll);
          frameBodySignature=pose;c.pose=pose;
          if(q.done){clearCroc();const following=crocDemo.shift();if(following)startCroc(following,false,true);}
        }else{
          if(c)clearCroc();
          crocStride=stepCrocStride(crocStride,flightModeRef.current&&!held,fwd,simDt,a.form);
          if(flightModeRef.current&&!held)actorYaw+=turn*simDt*.63;
          const v=crocPath(actorYaw,0,crocStride.travel);
          actorLaneX=clamp(actorLaneX+v.x,-5.2,5.2);crocZ=clamp(crocZ+v.z,-9,14);
          const body={x:actorLaneX,z:crocZ,yaw:actorYaw};
          const pose=held&&a.form==='vehicle'?sampleCroc('snare',.72,a.form,crocSide,0,false,true).pose:sampleCrocStride(crocStride,a.form,crocSide);
          if(held){
            pose.lifts.fill(0);pose.swing.fill(0);
            if(elapsedSec>=crocProbeAt){crocProbeAt=elapsedSec+.15;pose.probe='jaw';pose.targets=[{point:[grip.d.x,grip.d.y,grip.d.z],radius:grip.d.radius+.55}];}
          }
          const planted=plantCroc(pose,crocPlants,body,()=>{
            const d=crocPath(actorYaw,0,crocStride.speed*.21);return {x:clamp(actorLaneX+d.x,-5.2,5.2),z:clamp(crocZ+d.z,-9,14),yaw:actorYaw};
          });
          crocPlants=planted.state;crocLoaded=planted.loaded;pose.bias=crocBias;
          flipPivotGroup.position.y=extraHoverLiftY=crocY;flipPivotGroup.rotation.set(0,0,0);frameBodySignature=pose;
        }
        crocWasFolding=crocFolding;
        if(!crocFolding&&frameBodySignature?.kit==='b_crocodile')crocLastPose=frameBodySignature;
        truckSprintZ=crocZ;effectiveRoadSpeedMps=(crocZ-old)/Math.max(.001,simDt);
      }
      let dragonBeat:number|null=null;
      if(nativeDragon&&stratosphereBiome.isActive()&&!introActive&&!showcaseActive){
        const a=pilotActor(),c=dragonAction,old=dragonTravel;
        if(a.transforming||targetProgress!==null){
          if(c)clearDragon();flipPivotGroup.position.y=extraHoverLiftY=dragonDrift.height;
        }else if(c&&c.form===a.form&&c.combat===combatState.active&&c.mode===flightModeRef.current){
          const q=advanceDragon(c.clock,simDt,c.move,c.i);c.clock=q.clock;
          if(q.beat)dragonBeat=c.i++;
          const f=sampleDragon(c.move,q.u,c.form,c.side,c.entry,c.lateral,reducedMotion.matches);
          const t=THREE.MathUtils.smoothstep(q.u,0,.43);
          if(c.branch&&q.u<.21){
            // No snap leaving the predictive hover; independently mounted banks inherit their current angles.
            const m=THREE.MathUtils.smoothstep(q.u,0,.21);
            f.pose.lift=f.pose.lift.map((x,k)=>THREE.MathUtils.lerp(c.branch!.lift[k],x,m));
            f.pose.sweep=f.pose.sweep.map((x,k)=>THREE.MathUtils.lerp(c.branch!.sweep[k],x,m));
            for(const key of ['tail','head','leg','reach','close'] as const)f.pose[key]=THREE.MathUtils.lerp(c.branch[key],f.pose[key],m);
          }
          if(c.sighted&&c.move==='read'){
            const lock=THREE.MathUtils.smoothstep(q.u,c.sighted.at,c.sighted.at+.11)*(1-THREE.MathUtils.smoothstep(q.u,.62,.98));
            f.pose.head=THREE.MathUtils.lerp(f.pose.head,.83*c.sighted.side,lock);
          }
          f.pose.targetPitch+=c.aimPitch*t;
          actorYaw=c.yaw+t*c.track+f.yaw;
          const k=c.push?THREE.MathUtils.smoothstep(q.u,c.push.at,Math.min(.98,c.push.at+DRAGON_REBOUND_PHASE)):0;
          const v=dragonPath(c.yaw+t*c.track*.68,f.dx,f.dz);
          if(c.push){v.x+=c.push.dx*k;v.z+=c.push.dz*k;f.roll+=.16*Math.sign(c.push.dx)*Math.sin(Math.PI*k);}
          actorLaneX=clamp(c.x+v.x,-5.2,5.2);dragonTravel=clamp(c.z+v.z,-9,14);
          flipPivotGroup.position.y=extraHoverLiftY=c.y+f.dy;flipPivotGroup.rotation.set(f.pitch,0,f.roll);
          if(c.combat&&q.beat&&(c.move==='basket'||c.move==='lance'||c.move==='lock')){
            f.pose.probe=c.move==='basket'?'basket':'lance';
            const allowed=c.move==='lock'&&dragonBeat===1?c.first:c.only;
            // Conservative coarse query only; final contact uses the exact named part vertices and body hull.
            f.pose.targets=combatState.drones.filter(d=>d.alive&&(allowed===undefined||d.id===allowed))
              .map(d=>({point:[d.x,d.y,d.z],radius:d.radius+.56}));
          }
          dragonGuardVisible=c.combat&&c.move==='guard'&&c.touch===undefined&&dragonWindow(c.move,q.u);
          if(c.combat&&c.touch===undefined&&dragonWindow(c.move,q.u)){
            const shots=triShieldSegments(combatState.bolts,dt);
            if(shots.length){f.pose.probe='vane';f.pose.shots=shots;}
          }
          frameBodySignature=f.pose;c.pose=f.pose;
          if(q.done){
            dragonDrift={...newDragonDrift(),height:extraHoverLiftY};
            clearDragon();const next=dragonDemo.shift();if(next)startDragon(next,false,true);
          }
        }else{
          if(c)clearDragon();
          if(fwd===0&&turn===0)dragonBrakeHeld=false;
          const active=flightModeRef.current&&!dragonBrakeHeld;
          dragonDrift=stepDragonDrift(dragonDrift,active,fwd,turn,simDt,a.form);
          if(active)actorYaw+=turn*simDt*.62;
          const frame=sampleDragonDrift(dragonDrift,a.form,dragonSide,reducedMotion.matches,elapsedSec);
          const v=dragonPath(actorYaw,frame.dx,frame.dz);
          actorLaneX=clamp(actorLaneX+v.x,-5.2,5.2);dragonTravel=clamp(dragonTravel+v.z,-9,14);
          flipPivotGroup.position.y=extraHoverLiftY=dragonDrift.height;flipPivotGroup.rotation.set(frame.pitch,0,frame.roll);
          frameBodySignature=frame.pose;
        }
        truckSprintZ=dragonTravel;effectiveRoadSpeedMps=(dragonTravel-old)/Math.max(.001,simDt);
      }
      if(nativeTri&&!abyssalBiome.isActive()&&!stratosphereBiome.isActive()&&!introActive&&!showcaseActive){
        const actor=pilotActor(),cast=triAction,oldX=actorLaneX,oldZ=triZ;
        const desired=(c:NonNullable<typeof triAction>,u:number)=>{
          const f=sampleTri(c.move,u,c.form,c.side,reducedMotion.matches,c.covered!==undefined,c.entry);
          const y=c.yaw+c.track*smoothstep(0,.41,u)+f.heading,path=triLocal(y,f.lateral,f.forward);
          return {f,x:clamp(c.x+path.x,-5.2,5.2),z:clamp(c.z+path.z,-9,14),yaw:y};
        };
        if(actor.transforming||targetProgress!==null){
          if(cast)clearTri();
          triDeparture??=triLastStance;
          triPlants=null;triBias=[];triFolding=true;
          const folded=triFoldStance(progress,triSide,triDeparture?.pose);
          if(folded)frameBodySignature=folded;
          const carried=folded&&triDeparture?.pose.form===folded.form?(folded.foldMix??0):0;
          flipPivotGroup.position.y=extraHoverLiftY=triY;
          flipPivotGroup.rotation.set((triDeparture?.pitch??0)*carried,0,(triDeparture?.roll??0)*carried);
        }else if(cast&&cast.form===actor.form&&cast.combat===combatState.active){
          const q=advanceTri(cast.clock,simDt,cast.move,cast.index);
          cast.clock=q.clock;if(q.beat)triBeat=cast.index++;
          if (cast.move === 'pin' || cast.move === 'brow' || cast.move === 'pass')
            sampleBodyVfx(cast.move === 'pin' ? 'tactical' : 'ultimate', q.u, q.beat);
          const body=desired(cast,q.u);actorLaneX=body.x;triZ=body.z;actorYaw=body.yaw;
          triPose=body.f.articulation;
          if(q.beat)triPose.probe=triBeat??undefined;
          if(cast.combat&&cast.covered===undefined&&triHoldWindow(cast.move,q.u)){
            triPose.shots=triShieldSegments(combatState.bolts,simDt);triPose.defend=triPose.shots.length>0;
          }
          flipPivotGroup.position.y=extraHoverLiftY=triY;flipPivotGroup.rotation.set(body.f.pitch,0,body.f.roll);
          if(q.done){clearTri();const next=triDemo.shift();if(next)startTri(next,false,true);}
        }else{
          if(cast)clearTri();
          const active=flightModeRef.current;triMarch=stepTriMarch(triMarch,active,fwd,simDt);
          if(active&&triMarch.brace<=0)actorYaw+=turn*simDt*.78;
          const p=triLocal(actorYaw,0,triMarch.d);
          actorLaneX=clamp(actorLaneX+p.x,-5.2,5.2);triZ=clamp(triZ+p.z,-9,14);
          triPose=sampleTriMarch(triMarch,actor.form,triSide);
          flipPivotGroup.position.y=extraHoverLiftY=triY;flipPivotGroup.rotation.set(0,0,0);
        }
        if(triPose){
          triDeparture=undefined;
          const planted=plantTri(triPose,triPlants,{x:actorLaneX,z:triZ,yaw:actorYaw,dt:simDt,dx:actorLaneX-oldX,dz:triZ-oldZ,
            landing:cast?(u)=>desired(cast,u):undefined});
          triPlants=planted.state;triLoaded=planted.loaded;triPose.bias=triBias;frameBodySignature=triPose;
          triLastStance={pose:triPose,pitch:flipPivotGroup.rotation.x,roll:flipPivotGroup.rotation.z};
        }
        truckSprintZ=triZ;effectiveRoadSpeedMps=(triZ-oldZ)/Math.max(.001,simDt);
      }
      if(nativeJelly&&abyssalBiome.isActive()&&!introActive&&!showcaseActive){
        const actor=pilotActor(),cast=jellyAction,oldZ=jellyZ;
        if(actor.transforming||targetProgress!==null){
          if(cast)clearJelly();
          // Preserve the same neutral buoyancy across the actual blend between forms.
          extraHoverLiftY=flipPivotGroup.position.y=jellyDrift.depth;
        }else if(cast&&cast.form===actor.form&&cast.combat===combatState.active){
          const step=advanceJelly(cast.clock,simDt,cast.move,cast.beats,cast.form);
          jellySenseDt=step.clock-cast.clock;cast.clock=step.clock;if(step.beat)jellyBeat=cast.beats++;
          const shape=sampleJelly(cast.move,step.u,cast.form,cast.side,reducedMotion.matches,cast.speed);
          actorYaw=cast.yaw+cast.track*smoothstep(0,.44,step.u);
          const path=jellyLocal(actorYaw,shape.lateral,shape.forward);
          actorLaneX=clamp(cast.x+path.x,-5.2,5.2);jellyZ=clamp(cast.z+path.z,-9,14);
          jellyPose=blendJellyPose(shape.articulation,cast.branch,step.u);
          jellyPose.continuous=cast.form==='robot'&&cast.move==='curtain'&&cast.linked&&step.u<.43;
          jellyPose.probe=step.beat||jellyPose.continuous||cast.move==='read'&&(cast.form==='robot'?jellySleeveWindow(step.u):!cast.seen.size&&jellyReadWindow(step.u));
          flipPivotGroup.position.y=extraHoverLiftY=jellyDrift.depth+shape.lift;
          flipPivotGroup.rotation.set(shape.pitch,0,shape.roll);
          if(step.done){if(cast.move==='trim')jellyOffset=jellyOffset<1?1.28:.69;
            clearJelly();const next=jellyDemo.shift();if(next)startJelly(next,false,true);}
        }else{
          if(cast)clearJelly();
          const active=flightModeRef.current;
          jellyDrift=stepJellyDrift(jellyDrift,active,fwd,simDt,jellyOffset);
          if(active)actorYaw+=turn*simDt*.74;
          const travel=jellyLocal(actorYaw,0,jellyDrift.planned);
          actorLaneX=clamp(actorLaneX+travel.x,-5.2,5.2);jellyZ=clamp(jellyZ+travel.z,-9,14);
          const pose=sampleJellyDrift(jellyDrift,actor.form,jellySide,turn,reducedMotion.matches);
          jellyPose=pose.articulation;
          flipPivotGroup.position.y=extraHoverLiftY=jellyDrift.depth;
          flipPivotGroup.rotation.set(pose.pitch,0,pose.roll);
        }
        if(jellyPose)frameBodySignature=jellyPose;
        truckSprintZ=jellyZ;effectiveRoadSpeedMps=(jellyZ-oldZ)/Math.max(.001,simDt);
      }
      if(nativeChameleon&&!introActive&&!showcaseActive){
        const actor=pilotActor(),cast=chameleonAction,old=chameleonZ;
        if(actor.transforming||targetProgress!==null){
          if(cast||chameleonNeedle)clearChameleonAction(true);
        }else if(cast&&cast.form===actor.form&&cast.combat===combatState.active){
          const tick=advanceChameleon(cast.clock,simDt,cast.move,cast.shown);
          cast.clock=tick.clock;cast.shown||=tick.beat;chameleonBeat=tick.beat;
          const f=sampleChameleon(cast.move,tick.u,cast.form,cast.side,reducedMotion.matches);
          const travel=chameleonLocal(cast.yaw,f.lateral,f.forward);
          actorYaw=cast.yaw+f.yaw;actorLaneX=clamp(cast.x+travel.x,-5.2,5.2);chameleonZ=clamp(cast.z+travel.z,-9,14);
          chameleonPose=branchChameleonPose(f.articulation,cast.branch,tick.u);
          chameleonPose.sample=tick.beat&&(cast.move==='tongue'||cast.move==='snub');
          if(cast.move==='pin')shapeChameleonPin(chameleonPose,tick.u,cast);
          flipPivotGroup.position.y=extraHoverLiftY=chameleonY;
          flipPivotGroup.rotation.x=f.pitch;flipPivotGroup.rotation.z=f.roll;
          if(tick.done){clearChameleonAction();const next=chameleonDemo.shift();if(next)startChameleonAction(next,false,true);}
        }else{
          if(cast)clearChameleonAction(true);
          const active=flightModeRef.current;chameleonWalk=stepChameleonWalk(chameleonWalk,active,fwd,simDt);
          if(active&&Math.abs(chameleonWalk.sidle)<.04)actorYaw+=turn*simDt*.91;
          const travel=chameleonLocal(actorYaw,chameleonWalk.dX,chameleonWalk.dZ);
          actorLaneX=clamp(actorLaneX+travel.x,-5.2,5.2);chameleonZ=clamp(chameleonZ+travel.z,-9,14);
          chameleonPose=sampleChameleonWalk(chameleonWalk,actor.form,chameleonSide);
          flipPivotGroup.position.y=extraHoverLiftY=chameleonY;
          flipPivotGroup.rotation.x=flipPivotGroup.rotation.z=0;
        }
        if(chameleonPose){
          const plant=chameleonFeet(chameleonPose,chameleonPlants,actorLaneX,chameleonZ,actorYaw,simDt,cast?(u)=>{
            const f=sampleChameleon(cast.move,u,cast.form,cast.side,reducedMotion.matches),d=chameleonLocal(cast.yaw,f.lateral,f.forward);
            return {x:clamp(cast.x+d.x,-5.2,5.2),z:clamp(cast.z+d.z,-9,14),yaw:cast.yaw+f.yaw};
          }:undefined);
          chameleonPlants=plant.state;chameleonAnchored=plant.anchored;
          chameleonPose.bias=chameleonBias;frameBodySignature=chameleonPose;
          truckSprintZ=chameleonZ;effectiveRoadSpeedMps=(chameleonZ-old)/Math.max(.001,simDt);
        }
      }
      if(nativeElephant&&!introActive&&!showcaseActive){
        const actor=pilotActor(),cast=elephantAction,old=elephantTravelZ;
        if(actor.transforming||targetProgress!==null){
          if(cast)clearElephantAction(true);
        }else if(cast&&cast.form===actor.form&&cast.combat===combatState.active){
          const step=advanceElephantMove(cast.clock,simDt,cast.move,cast.shown);
          cast.clock=step.clock;cast.shown||=step.hit;elephantBeat=step.hit;
          const f=sampleElephantFrame(cast.move,step.u,cast.form,cast.side,reducedMotion.matches,cast.entry);
          const path=elephantWorldTravel(cast.yaw,f.lateral,f.forward);
          actorYaw=elephantHeading(cast.yaw,cast.track,step.u);
          actorLaneX=clamp(cast.x+path.x,-5.2,5.2);elephantTravelZ=clamp(cast.z+path.z,-9,14);
          elephantPose=f.articulation;elephantPose.probeBlade=cast.move==='gate'&&step.hit;
          flipPivotGroup.position.y=extraHoverLiftY=elephantFloor;
          flipPivotGroup.rotation.x=f.pitch;flipPivotGroup.rotation.z=f.roll;
          if(step.done){clearElephantAction();const next=elephantDemo.shift();if(next)startElephantAction(next,false,true);}
        }else{
          if(cast)clearElephantAction(true);
          const active=flightModeRef.current;elephantMarch=stepElephantMarch(elephantMarch,active,fwd,simDt);
          if(active)actorYaw+=turn*simDt*.69;
          const path=elephantWorldTravel(actorYaw,0,elephantMarch.distance);
          actorLaneX=clamp(actorLaneX+path.x,-5.2,5.2);elephantTravelZ=clamp(elephantTravelZ+path.z,-9,14);
          elephantPose=sampleElephantMarch(elephantMarch,actor.form,elephantSide);
          flipPivotGroup.position.y=extraHoverLiftY=elephantFloor;
          flipPivotGroup.rotation.x=flipPivotGroup.rotation.z=0;
        }
        if(elephantPose){
          const plant=plantElephantPillars(elephantPose,elephantPlant,{x:actorLaneX,z:elephantTravelZ,yaw:actorYaw,dt:simDt,
            dx:actorLaneX-(elephantPlant?.x??actorLaneX),dz:elephantTravelZ-(elephantPlant?.z??elephantTravelZ),
            landing:cast?(phase)=>{
              const plant=sampleElephantFrame(cast.move,phase,cast.form,cast.side,reducedMotion.matches,cast.entry);
              const target=elephantWorldTravel(cast.yaw,plant.lateral,plant.forward);
              return {x:clamp(cast.x+target.x,-5.2,5.2),z:clamp(cast.z+target.z,-9,14)};
            }:undefined});
          elephantPlant=plant.state;elephantAnchored=plant.anchored;
          elephantPose.bias=elephantBias;frameBodySignature=elephantPose;
          truckSprintZ=elephantTravelZ;effectiveRoadSpeedMps=(elephantTravelZ-old)/Math.max(.001,simDt);
        }
      }
      if(nativeBat&&stratosphereBiome.isActive()&&!introActive&&!showcaseActive){
        const actor=pilotActor();
        if(actor.transforming||targetProgress!==null){
          if(batAction)clearBatAction(true);
        }else{
          const cast=batAction,old=batTravelZ;
          if(cast&&cast.form===actor.form&&cast.combat===combatState.active){
            const step=advanceBatMove(cast.clock,simDt,cast.move,cast.shown);
            cast.clock=step.clock;cast.shown||=step.contact;batBeat=step.contact;
            const frame=cast.brake
              ? sampleBatBrake(step.u,cast.form,cast.side,reducedMotion.matches,cast.brake,cast.brakeTurn)
              : sampleBatFrame(cast.move,step.u,cast.form,cast.side,reducedMotion.matches);
            if(cast.move==='orb'&&cast.lock===undefined)
              frame.articulation.orbPitch=clamp((CANNON_DEFAULT_PITCH_DEG-cannonPitchRef.current)*Math.PI/180,-.38,.31);
            const path=batWorldTravel(cast.yaw+cast.travelTrack,frame.sideways,frame.fwd);
            actorYaw=batHeading(cast.yaw,cast.track,step.u);
            actorLaneX=clamp(cast.x+path.x,-5.2,5.2);
            batTravelZ=clamp(cast.z+path.z,-9,14);
            batOwnPose=true;frameBodySignature=frame.articulation;
            flipPivotGroup.position.y=extraHoverLiftY=cast.height+frame.deltaHeight;
            flipPivotGroup.rotation.x=frame.pitch;flipPivotGroup.rotation.z=frame.roll;
            if(step.done){
              batDrift={...batDrift,height:extraHoverLiftY,speed:0,glide:0,glideMix:0};
              clearBatAction();const next=batDemo.shift();if(next)startBatAction(next,false,true);
            }
          }else{
            if(cast)clearBatAction(true);
            const enabled=flightModeRef.current;
            batDrift=stepBatDrift(batDrift,enabled,fwd,simDt,actor.form);
            if(enabled)actorYaw+=turn*simDt*1.05;
            const path=batWorldTravel(actorYaw,0,batDrift.distance);
            actorLaneX=clamp(actorLaneX+path.x,-5.2,5.2);batTravelZ=clamp(batTravelZ+path.z,-9,14);
            const frame=sampleBatDrift(batDrift,actor.form,turn>0?1:-1,enabled?turn:0,reducedMotion.matches);
            batOwnPose=true;frameBodySignature=frame.articulation;
            flipPivotGroup.position.y=extraHoverLiftY=batDrift.height;
            flipPivotGroup.rotation.x=frame.pitch;flipPivotGroup.rotation.z=frame.roll;
          }
          truckSprintZ=batTravelZ;
          effectiveRoadSpeedMps=(batTravelZ-old)/Math.max(.001,simDt);
        }
      }
      if(nativeScorpion&&!introActive&&!showcaseActive){
        const actor=pilotActor();
        if(actor.transforming||targetProgress!==null){
          if(scorpionAction)clearScorpionAction(true);
        }else{
          const cast=scorpionAction,old=scorpionTravelZ;
          if(cast&&cast.form===actor.form&&cast.combat===combatState.active){
            const step=advanceScorpionMove(cast.clock,simDt,cast.move,cast.shown);
            cast.clock=step.clock;cast.shown||=step.hit;scorpionBeat=step.hit;
            const frame=sampleScorpionFrame(cast.move,step.u,cast.form,cast.side,reducedMotion.matches);
            if(cast.move==='needleLock'&&cast.lock===undefined){
              frame.articulation.tailDown+=clamp(-cannonPitchRef.current*Math.PI/180,-.45,.45)*
                Math.sin(Math.PI*step.u)*.36;
            }
            const path=scorpionWorldTravel(cast.yaw+cast.track,frame.lateral,frame.forward);
            actorYaw=scorpionActionHeading(cast.yaw,cast.track,step.u);
            actorLaneX=clamp(cast.x+path.x,-5.2,5.2);
            scorpionTravelZ=clamp(cast.z+path.z,-9,13);
            scorpionOwnPose=true;frame.articulation.padBias=scorpionBias;frameBodySignature=frame.articulation;
            flipPivotGroup.position.y=extraHoverLiftY=scorpionLastFloor+frame.bob;
            flipPivotGroup.rotation.x=frame.pitch;flipPivotGroup.rotation.z=frame.roll;
            if(step.done){clearScorpionAction();const next=scorpionDemo.shift();if(next)startScorpionAction(next,false,true);}
          }else{
            if(cast)clearScorpionAction(true);
            const enabled=flightModeRef.current;
            scorpionGait=stepScorpionGait(scorpionGait,enabled,fwd,simDt);
            if(enabled)actorYaw+=turn*simDt*.86;
            actorLaneX=clamp(actorLaneX+Math.sin(actorYaw)*scorpionGait.distance,-5.2,5.2);
            scorpionTravelZ=clamp(scorpionTravelZ+Math.cos(actorYaw)*scorpionGait.distance,-9,13);
            scorpionOwnPose=true;
            const native=sampleScorpionGait(scorpionGait,actor.form,turn>0?1:-1);
            native.padBias=scorpionBias;frameBodySignature=native;
            flipPivotGroup.position.y=extraHoverLiftY=scorpionLastFloor;
            flipPivotGroup.rotation.x=flipPivotGroup.rotation.z=0;
          }
          truckSprintZ=scorpionTravelZ;
          effectiveRoadSpeedMps=(scorpionTravelZ-old)/Math.max(.001,simDt);
        }
      }
      if(nativeShark&&abyssalBiome.isActive()&&!introActive&&!showcaseActive){
        const actor=pilotActor();
        if(actor.transforming){
          if(sharkAction)clearSharkAction(true);
        }else{
          const cast=sharkAction;
          if(cast&&cast.form===actor.form&&cast.combat===combatState.active){
            sharkSwim.trim=Math.max(0,sharkSwim.trim-simDt);
            const step=advanceSharkMove(cast.clock,simDt,cast.move,cast.mask);
            cast.clock=step.clock;cast.mask|=step.bit;sharkBeat=step.beat;
            const frame=sampleSharkMove(cast.move,step.u,cast.form,cast.side,reducedMotion.matches);
            if(cast.move==='gauntlet'){
              const q=cast.lock?combatState.drones.find(d=>d.alive&&d.id===combatState.lockedTargetId):null;
              if(q){
                frame.articulation.aimYaw=clamp(selectSharkTrack(actor,q,.75)*.58,-.57,.57);
                frame.articulation.aimPitch=clamp((4.25-q.y)*.24,-.40,.35);
              }else{
                frame.articulation.aimYaw=clamp(cannonYawRef.current*Math.PI/180,-.65,.65);
                frame.articulation.aimPitch=clamp(-cannonPitchRef.current*Math.PI/180,-.37,.37);
              }
            }
            sharkOwnPose=true;frameBodySignature=frame.articulation;
            const path=sharkWorldTravel(cast.yaw+cast.track,frame.lateral,frame.travel);
            const z=clamp(cast.z+path.z,-9,14);
            effectiveRoadSpeedMps=(z-sharkTravelZ)/Math.max(.001,simDt);
            truckSprintZ=sharkTravelZ=z;actorLaneX=clamp(cast.x+path.x,-5.2,5.2);
            actorYaw=sharkActionHeading(cast.yaw,cast.track,cast.move,step.u)+frame.yaw;
            flipPivotGroup.position.y=extraHoverLiftY=cast.depth+limitSharkDiveHeight(cast.move,frame.height,cast.depth);
            flipPivotGroup.rotation.x=frame.pitch;flipPivotGroup.rotation.z=frame.roll;
            showcaseCutLabel=SHARK_LABEL[cast.move];
            if(step.u>=1){
              sharkSwim={...sharkSwim,depth:Math.max(.45,extraHoverLiftY)};
              clearSharkAction();
              const next=sharkDemo.shift();if(next)startSharkAction(next,false,true);
            }
          }else{
            if(cast)clearSharkAction(true);
            const old=sharkTravelZ,live=flightModeRef.current;
            const tick=stepSharkSwim(sharkSwim,live,fwd,turn,simDt,actor.form);
            sharkSwim=tick;
            if(live)actorYaw=sharkHeading(actorYaw,tick.steer,simDt);
            const d=sharkWorldTravel(actorYaw,0,tick.travel);
            actorLaneX=clamp(actorLaneX+d.x,-5.2,5.2);truckSprintZ=sharkTravelZ=clamp(sharkTravelZ+d.z,-9,14);
            effectiveRoadSpeedMps=(sharkTravelZ-old)/Math.max(.001,simDt);
            const swim=sampleSharkSwim(tick,actor.form,reducedMotion.matches);
            sharkOwnPose=true;frameBodySignature=swim.articulation;
            flipPivotGroup.position.y=extraHoverLiftY=swim.height;
            flipPivotGroup.rotation.x=swim.pitch;flipPivotGroup.rotation.z=swim.roll;
          }
        }
      }
      if(nativeRhino&&!introActive&&!showcaseActive){
        const actor=pilotActor();
        if(actor.transforming){
          if(rhinoAction)clearRhinoAction(true);
        }else{
          rhinoHeat=rhinoHeatAction(rhinoHeat,'tick',simDt);
          const cast=rhinoAction;
          if(cast&&cast.form===actor.form&&cast.combat===combatState.active){
            const step=advanceRhinoMove(cast.clock,simDt,cast.move,cast.mask);
            cast.clock=step.clock;cast.mask|=step.bit;rhinoBeat=step.beat;
            const frame=sampleRhinoMove(cast.move,step.u,cast.form,cast.side,reducedMotion.matches);
            if(cast.move==='vulcan'){
              const target=cast.locked?combatState.drones.find(d=>d.alive&&d.id===combatState.lockedTargetId):null;
              const origin={x:actorLaneX,z:rhinoTravelZ,yaw:cast.yaw};
              const yaw=cannonYawRef.current*Math.PI/180,pitch=cannonPitchRef.current*Math.PI/180;
              frame.articulation.aimL=rhinoBarrelAim(origin,-1,yaw,pitch,target??null);
              frame.articulation.aimR=rhinoBarrelAim(origin,1,yaw,pitch,target??null);
            }
            rhinoPose=frame.articulation;rhinoPose.pads=rhinoPads;frameBodySignature=rhinoPose;
            const heading=rhinoShuntHeading(cast.yaw,cast.steer,step.u);
            const move=rhinoWorldTravel(cast.yaw+cast.steer,frame.lateral,frame.travel);
            const z=clamp(cast.z+move.z,-8,14);
            effectiveRoadSpeedMps=(z-rhinoTravelZ)/Math.max(.001,simDt);
            actorLaneX=clamp(cast.x+move.x,-5.2,5.2);truckSprintZ=rhinoTravelZ=z;
            actorYaw=heading+frame.yaw;flipPivotGroup.position.y=extraHoverLiftY=frame.height;
            flipPivotGroup.rotation.x=frame.pitch;flipPivotGroup.rotation.z=frame.roll;
            showcaseCutLabel=RHINO_MOVE_NAME[cast.move];
            if(step.u>=1){
              // J/G/V finish in the same form; the public C chain owns no attack route.
              clearRhinoAction();
              const next=rhinoDemo.shift();if(next)startRhinoAction(next,false,true);
            }
          }else{
            if(cast)clearRhinoAction(true);
            const old=rhinoTravelZ,oldX=actorLaneX,tick=stepRhinoDrive(rhinoDrive,flightModeRef.current,fwd,turn,simDt,actor.form);
            rhinoDrive=tick;
            if(flightModeRef.current)actorYaw=rhinoHeading(actorYaw,tick.turn,simDt);
            const d=rhinoWorldTravel(actorYaw,0,tick.travel);
            actorLaneX=clamp(actorLaneX+d.x,-5.2,5.2);truckSprintZ=rhinoTravelZ=clamp(rhinoTravelZ+d.z,-8,14);
            const actual=(actorLaneX-oldX)*Math.sin(actorYaw)+(rhinoTravelZ-old)*Math.cos(actorYaw);
            if(Math.abs(tick.travel)>.0001&&Math.abs(actual)<Math.abs(tick.travel)*.94)rhinoDrive.speed=actual/Math.max(.001,simDt);
            const march=sampleRhinoMarch(tick,actor.form);
            rhinoPose=march.articulation;rhinoPose.pads=rhinoPads;frameBodySignature=rhinoPose;
            extraHoverLiftY=flipPivotGroup.position.y=march.height;
            flipPivotGroup.rotation.x=march.pitch;flipPivotGroup.rotation.z=march.roll;
            effectiveRoadSpeedMps = tick.speed;
          }
        }
      }
      falconDeck.visible=deckPaint.visible=nativeFalcon;
      if(nativeFalcon&&!introActive&&!showcaseActive){
        const grounded=!flightModeRef.current;
        const actor=pilotActor();
        if(actor.transforming){
          clearFalconAction();
        }else if(falconAction){
          const cast=falconAction;
          if(cast.form!==actor.form||cast.combat!==combatState.active)clearFalconAction(true);
          else{
            const step=advanceFalconMove(cast.clock,simDt,cast.move,cast.mask);
            cast.clock=step.clock;cast.mask|=step.bit;falconBeat=step.beat;
            const frame=sampleFalconForgeMove(cast.move,step.u,cast.form,reducedMotion.matches,cast.side);
            frame.articulation.toeBias=falconBias;frameBodySignature=frame.articulation;
            const dz=frame.travel-cast.priorZ,dx=frame.strafe-cast.priorX;cast.priorZ=frame.travel;cast.priorX=frame.strafe;
            const delta=falconWorldTravel(cast.yaw,dx,dz);
            actorLaneX=clamp(actorLaneX+delta.x,-5.2,5.2);
            falconTravelZ=clamp(falconTravelZ+delta.z,-8,12);truckSprintZ=falconTravelZ;
            let y=cast.initialHeight+frame.height;
            if(cast.move==='launch')y=falconDockHeight*frame.deck+frame.height*(1-frame.deck);
            if(cast.move==='recover')y=y*(1-frame.deck)+falconDockHeight*frame.deck;
            falconDeckWeight=frame.deck;
            flipPivotGroup.position.y=y;extraHoverLiftY=y;
            flipPivotGroup.rotation.x=frame.pitch;flipPivotGroup.rotation.z=frame.bank;actorYaw=cast.yaw+frame.yaw;
            showcaseCutLabel=FALCON_MOVE_NAME[cast.move];
            effectiveRoadSpeedMps=dz/Math.max(1e-4,roadStepDt);
            if(step.u>=1){
              if(cast.move==='launch'){falconCruise=initialFalconCruise(1.58);setFalconFlightFlag(true);}
              if(cast.move==='recover'&&!falconLandingContact&&step.u<1.14){
                // Hold the deployed talons briefly so the independent mesh/deck check can resolve.
              }else{
                if(cast.move==='recover'){
                  if(falconLandingContact){falconCruise=initialFalconCruise();setFalconFlightFlag(false);}
                  else showPilotHint('两爪未确认接台，返回巡航');
                }
                clearFalconAction();
                if(falconDemoStage){
                  const demo=advanceFalconDemo(falconDemoStage,cast.move);
                  falconDemoStage=demo.stage;if(demo.move)startFalconAction(demo.move,false,true);
                }
              }
            }
          }
        }else{
          const old=falconTravelZ,step=stepFalconCruise(falconCruise,!grounded,fwd,simDt);
          falconCruise=step;
          const frame=sampleFalconCruise(step,actor.form,turn,grounded,reducedMotion.matches);
          frame.articulation.toeBias=falconBias;frameBodySignature=frame.articulation;
          if(!grounded)actorYaw=stepFalconHeading(actorYaw,turn,simDt);
          const delta=falconWorldTravel(actorYaw,0,step.travel);
          falconTravelZ=clamp(falconTravelZ+delta.z,-8,12);truckSprintZ=falconTravelZ;
          if(!grounded)actorLaneX=clamp(actorLaneX+delta.x,-5.2,5.2);
          const y=grounded?falconDockHeight:step.height;
          falconDeckWeight=grounded?1:0;flipPivotGroup.position.y=y;extraHoverLiftY=y;
          flipPivotGroup.rotation.x=grounded?0:frame.pitch;flipPivotGroup.rotation.z=grounded?0:frame.bank;
          effectiveRoadSpeedMps=(falconTravelZ-old)/Math.max(1e-4,roadStepDt);
        }
      }
      if(current==='m_crab'){
        const actor=pilotActor(),live=abyssalBiome.isActive()&&!introActive&&!showcaseActive&&!actor.transforming;
        const walking=live&&flightModeRef.current;
        const tick=stepCrabTraverse(crabTraverse,walking,fwd,simDt);
        crabTraverse=tick;
        if(live&&!frameBodySignature&&!crabForgeAction&&(walking||tick.load>.012)){
          const frame=sampleCrabTraverse(tick,actor.form,reducedMotion.matches);
          frameBodySignature=frame.articulation;crabCenterShift=frame.shift;
          const earlier=crabTravelZ,left=actorLaneX;
          actorLaneX=clamp(actorLaneX+Math.cos(actorYaw)*tick.lateral,-5.2,5.2);
          crabTravelZ=clamp(crabTravelZ-Math.sin(actorYaw)*tick.lateral,-9,9);
          truckSprintZ=crabTravelZ;
          if(Math.abs(tick.lateral)>1e-4&&Math.hypot(actorLaneX-left,crabTravelZ-earlier)<1e-4)crabTraverse.speed=0;
          effectiveRoadSpeedMps=(crabTravelZ-earlier)/Math.max(1e-4,roadStepDt);
        }
        if(crabForgeAction){
          const cast=crabForgeAction;
          if(!live||cast.form!==actor.form||cast.combat!==combatState.active||frameBodySignature){
            clearCrabForgeAction();
          }else{
            const step=advanceCrabForgeMove(cast.clock,simDt,cast.move,cast.mask);
            cast.clock=step.elapsed;cast.mask|=step.bit;const u=step.u;
            crabForgeBeat=step.beat;
            const frame=sampleCrabForgeMove(cast.move,u,cast.form,reducedMotion.matches,cast.side);
            const delta=frame.travel-cast.travel;cast.travel=frame.travel;
            actorLaneX=clamp(actorLaneX+Math.sin(cast.yaw)*delta,-5.2,5.2);
            crabTravelZ=clamp(crabTravelZ+Math.cos(cast.yaw)*delta,-9,9);truckSprintZ=crabTravelZ;
            if(cast.move==='pins'){
              const target=cast.locked?combatState.drones.find(d=>d.alive&&d.id===combatState.lockedTargetId):null;
              if(target){
                const aim=forgeRig.root.worldToLocal(new THREE.Vector3(target.x,target.y,target.z)).sub(new THREE.Vector3(-1.55,3.80,1.75));
                frame.articulation.aim=[clamp(Math.atan2(aim.x,aim.z),-.76,.76),clamp(Math.atan2(aim.y,Math.hypot(aim.x,aim.z)),-.52,.55)];
              }else frame.articulation.aim=[clamp(THREE.MathUtils.degToRad(cannonYawRef.current),-.76,.76),
                clamp(THREE.MathUtils.degToRad(cannonPitchRef.current),-.52,.55)];
            }
            frameBodySignature=frame.articulation;crabCenterShift=frame.shift;
            if(cast.move==='pivot'){actorYaw=cast.yaw+frame.yaw;crabYawHome=Math.atan2(Math.sin(actorYaw),Math.cos(actorYaw));}
            showcaseCutLabel=CRAB_FORGE_NAME[cast.move];
            if(u>=1){actorYaw=crabYawHome;clearCrabForgeAction();}
          }
        }
      }
      if(current==='m_octopus'){
        const actor=pilotActor(),beforeZ=octopusTravelZ,ownsFlow=flightModeRef.current||octopusForgeAction!==null;
        const live=abyssalBiome.isActive()&&!introActive&&!showcaseActive&&!actor.transforming;
        const cruising=live&&flightModeRef.current;
        const tick=stepOctopusSwim(octopusSwim,cruising,fwd,simDt);
        octopusSwim=tick;
        // The same eight arms follow physically separate Bed, Cruise and cast drives.
        const planted=live&&!cruising&&tick.lift<.08&&!octopusForgeAction&&!octopusBattleCastActive;
        const bed=stepOctopusBed(octopusBed,fwd,turn,planted,actor.form,simDt);octopusBed=bed;
        if(planted){
          const c=Math.cos(actorYaw),s=Math.sin(actorYaw);
          actorLaneX=clamp(actorLaneX+bed.dx*c+bed.dz*s,-5.20,5.20);
          octopusTravelZ=clamp(octopusTravelZ+bed.dz*c-bed.dx*s,-11,14);truckSprintZ=octopusTravelZ;
          if(!frameBodySignature)frameBodySignature=sampleOctopusBed(bed,actor.form);
        }else if(cruising&&!octopusForgeAction){
          actorYaw=Math.atan2(Math.sin(actorYaw-turn*1.13*simDt),Math.cos(actorYaw-turn*1.13*simDt));
        }
        if(live&&!frameBodySignature&&!octopusForgeAction&&(cruising||tick.lift>.012||tick.deployment>.012)){
          const swim=sampleOctopusSwim(tick,actor.form,turn,reducedMotion.matches);
          frameBodySignature=swim.articulation;
          extraHoverLiftY+=swim.lift;
          flipPivotGroup.position.y+=swim.lift;
          flipPivotGroup.rotation.x+=swim.pitch;flipPivotGroup.rotation.z+=swim.bank;
          actorLaneX=clamp(actorLaneX+Math.sin(actorYaw)*tick.travel,-5.20,5.20);
          octopusTravelZ=clamp(octopusTravelZ+Math.cos(actorYaw)*tick.travel,-11,14);
          truckSprintZ=octopusTravelZ;
        }
        if(octopusForgeAction){
          const cast=octopusForgeAction;
          if(!live||cast.form!==actor.form||cast.combat!==combatState.active||frameBodySignature){
            clearOctopusForgeAction();
          }else{
            const tick=advanceOctopusForgeMove(cast.clock,simDt,cast.move,cast.resolved);
            cast.clock=tick.clock;const u=tick.u;
            if(tick.contact&&(cast.move==='scrape'||cast.move==='pressure'||cast.move==='sonar')){
              cast.resolved=true;octopusForgeBeat=cast.move;
            }
            const stroke=sampleOctopusForgeMove(cast.move,u,actor.form,reducedMotion.matches,cast.side);
            if(cast.move==='pressure'){
              const target=cast.locked?combatState.drones.find(d=>d.alive&&d.id===combatState.lockedTargetId):null;
              if(target){
                const world=new THREE.Vector3(target.x,target.y,target.z);
                const v=forgeRig.root.worldToLocal(world).sub(new THREE.Vector3().fromArray(OCT_PRESSURE_MOUNT));
                stroke.articulation.aim=[clamp(Math.atan2(v.x,v.z),-.81,.81),clamp(Math.atan2(v.y,Math.hypot(v.x,v.z)),-.52,.72)];
              }else stroke.articulation.aim=[clamp(THREE.MathUtils.degToRad(cannonYawRef.current),-.81,.81),
                clamp(THREE.MathUtils.degToRad(cannonPitchRef.current),-.52,.72)];
            }
            const delta=stroke.travel-cast.travel;cast.travel=stroke.travel;
            const lateral=(stroke.lateral??0)-cast.lateral;cast.lateral=stroke.lateral??0;
            actorLaneX=clamp(actorLaneX+Math.sin(cast.yaw)*delta+lateral,-5.2,5.2);
            octopusTravelZ=clamp(octopusTravelZ+Math.cos(cast.yaw)*delta,-11,14);
            truckSprintZ=octopusTravelZ;
            // The withdrawal brake never drives the neutral rig below the floor.
            const lift=Math.max(-Math.min(.16,Math.max(0,extraHoverLiftY)),stroke.lift);
            extraHoverLiftY+=lift;flipPivotGroup.position.y+=lift;
            flipPivotGroup.rotation.x+=stroke.pitch;
            flipPivotGroup.rotation.z+=stroke.bank??0;
            frameBodySignature=stroke.articulation;
            showcaseCutLabel=OCTOPUS_FORGE_NAME[cast.move];
            const slipping=cast.move==='slip'&&u>.09&&u<.76;
            if(octopusSlipVisible!==slipping){octopusSlipVisible=slipping;emitCombatHudIfChanged(true);}
            if(u>=1)clearOctopusForgeAction();
          }
        }
        if(live&&(ownsFlow||planted))effectiveRoadSpeedMps=(octopusTravelZ-beforeZ)/Math.max(1e-4,roadStepDt);
      }
      if(characterIdRef.current==='j_stegosaurus'){
        const flight=flightModeRef.current&&progress>=.88&&targetProgress===null&&!introActive&&!showcaseActive;
        const tick=stepStegoFlight(stegoFlight,flight,fwd,simDt);
        stegoFlight=tick;
        if(!introActive&&!showcaseActive&&targetProgress===null&&tick.lift<=.012&&!flight){
          const idle=!stegoForgeAction&&!stegoPlanted;
          stegoWalkSpeed=idle?THREE.MathUtils.damp(stegoWalkSpeed,fwd*(progress<.25?2.2:2.6),8.3,simDt):0;
          if(idle){
            actorYaw+=turn*simDt*(progress<.25?.74:1.12);
            const travel=stegoWalkSpeed*simDt;
            actorLaneX=clamp(actorLaneX+Math.sin(actorYaw)*travel,-5.2,5.2);
            stegoTravelZ=clamp(stegoTravelZ+Math.cos(actorYaw)*travel,-10,12);
            effectiveRoadSpeedMps=stegoWalkSpeed;
            stegoGround=stegoGroundStride(stegoGround,stegoWalkSpeed,simDt);
            if(stegoGround.mix>.002)frameBodySignature=sampleStegoGround(stegoGround,progress<.25?'vehicle':'robot');
          }else stegoGround=stegoGroundStride(stegoGround,0,simDt);
          truckSprintZ=stegoTravelZ;
        }else if(flight&&targetProgress===null){actorYaw+=turn*simDt*.68;stegoWalkSpeed=0;}
        if(flight||tick.lift>.012||tick.deployment>.012){
          if(!stegoForgeAction){
            const pose=sampleStegoSustainFlight(tick,turn,reducedMotion.matches);
            frameBodySignature=pose.articulation;
            extraHoverLiftY+=pose.lift;
            flipPivotGroup.position.y+=pose.lift;
            flipPivotGroup.rotation.x+=pose.rootPitch;
            flipPivotGroup.rotation.z+=pose.bank;
            stegoTravelZ=clamp(stegoTravelZ+Math.cos(actorYaw)*tick.travel,-10,12);
            truckSprintZ=stegoTravelZ;
          }
        }
      }
      if(stegoForgeAction){
        const cast=stegoForgeAction, actor=pilotActor();
        if(characterIdRef.current!=='j_stegosaurus'||introActive||showcaseActive||cast.combat!==combatState.active||
            actor.form!==cast.form||stegoForgeMoveGate(cast.move,actor.form,!!actor.flight,!!actor.transforming)) {
          clearStegoForgeAction();
        } else {
          // Match the arena's .12 s integration ceiling on software frames, so
          // defensive hardware does not time out while the projectile has barely advanced.
          const actionDt=cast.combat?Math.min(simDt,.12):simDt;
          const tick=advanceStegoForgeMove(cast.clock,actionDt,cast.move,cast.mask);
          cast.clock=tick.elapsed;cast.mask|=tick.bit;
          if (cast.move === 'sheathe' || cast.move === 'draw' || cast.move === 'lattice')
            sampleBodyVfx(cast.move === 'sheathe' ? 'tactical' : 'ultimate', tick.u, !!tick.contact);
          const frame=sampleStegoForgeMove(cast.move,tick.u,cast.form,reducedMotion.matches,cast.guardSide);
          const delta=frame.travel-cast.priorTravel;cast.priorTravel=frame.travel;
          if(delta>0){
            actorLaneX=clamp(actorLaneX+Math.sin(cast.yaw)*delta,-5.2,5.2);
            stegoTravelZ=clamp(stegoTravelZ+Math.cos(cast.yaw)*delta,-10,12);
            truckSprintZ=stegoTravelZ;
          }
          frameBodySignature=frame.articulation;
          flipPivotGroup.position.y+=frame.lift;
          flipPivotGroup.rotation.x+=frame.rootPitch;
          extraHoverLiftY+=frame.lift;
          stegoGroundBeat=tick.contact;
          showcaseCutLabel=STEGO_FORGE_ACTION_NAME[cast.move];
          if(tick.u>=1){
            clearStegoForgeAction();
            const next=stegoDemoActive?stegoDemo.shift():undefined;
            if(next&&!combatState.active)startStegoForgeAction(next);
            else stegoDemoActive=false;
          }
        }
      }
      signatureLift = extraHoverLiftY;
      if (combatState.active && pilotKit() === 'devastator' && Math.abs(driveSpeedMps) > 3) {
        signatureChargeUntil = 0;
      }
      const effectiveActorZ = truckSprintZ + frameCombatSlideZ;
      if (abyssalBiome.isActive()) {
        abyssalBiome.update(
          roadStepDt,
          elapsedSec,
          effectiveRoadSpeedMps,
          actorLaneX,
          effectiveActorZ
        );
        if (!nativeJelly&&hydroPhysState.vortexRingTrigger && lab.vfxIntensity > 0.1) {
          abyssalBiome.triggerCavitationBurst(actorLaneX, effectiveActorZ - 0.8, 10);
        }
      } else if (stratosphereBiome.isActive()) {
        const flightAirspeedMps = flightModeRef.current&&!nativeFalcon&&!nativeRhino&&!nativeShark&&!nativeScorpion&&!nativeBat&&!nativeElephant&&!nativeChameleon&&!nativeJelly&&!nativeTri&&!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk
          ? Math.max(effectiveRoadSpeedMps, 46.0 + flightModeSurge01 * 56.0)
          : effectiveRoadSpeedMps;
        stratosphereBiome.setFlightBoostIntensity(
          nativeBat?.14:nativeFalcon ? (falconCruise.boost>0?.58:.15) : nativeRhino?.18:flightModeRef.current ? Math.max(0.55, flightModeSurge01) : 0.18
        );
        stratosphereBiome.update(
          roadStepDt,
          elapsedSec,
          flightAirspeedMps,
          actorLaneX,
          Math.max(0, extraHoverLiftY),
          effectiveActorZ
        );
        if (
          !nativeBat&&!nativeElephant&&!nativeChameleon&&!nativeJelly&&!nativeTri&&!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk&&(aeroPhysState.downstrokeGustTrigger ||
            (flightModeRef.current&&!nativeFalcon&&!nativeRhino&&!nativeShark&&!nativeScorpion&&!nativeBat&&!nativeElephant&&!nativeChameleon&&!nativeJelly&&!nativeTri&&!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk && Math.random() < roadStepDt * 4.5)) &&
          lab.vfxIntensity > 0.1
        ) {
          stratosphereBiome.triggerSlipstreamBurst(
            actorLaneX,
            Math.max(1.2, extraHoverLiftY + 2.2),
            effectiveActorZ,
            flightModeRef.current ? 18 : 12
          );
        }
      } else {
        roadScroll = (roadScroll + effectiveRoadSpeedMps * roadStepDt * 0.18) % 1000;
        roadTex.offset.y = -roadScroll;
        roadRoughTex.offset.y = -roadScroll;
        bollardScrollM = (bollardScrollM + effectiveRoadSpeedMps * roadStepDt) % 10000;
        streakScrollM = (streakScrollM + effectiveRoadSpeedMps * roadStepDt * 1.65) % 10000;
        updateHighwayBollardsAndStreaks();
      }

      aeroHydroUpdateParams.dt = roadStepDt;
      aeroHydroUpdateParams.elapsedSec = elapsedSec;
      aeroHydroUpdateParams.actorX = actorLaneX;
      aeroHydroUpdateParams.actorY = Math.max(0, extraHoverLiftY);
      aeroHydroUpdateParams.actorZ = effectiveActorZ;
      aeroHydroUpdateParams.actorYawRad = actorYaw;
      aeroHydroUpdateParams.forwardSpeedMps = effectiveRoadSpeedMps;
      aeroHydroUpdateParams.aeroColorHex = getAerialWingSpec(curCharNow).vortexColorHex;
      if(!nativeZhu&&!nativePtera&&!nativeAllo&&!nativeDilo&&!nativePara&&!nativeAnkylo&&!nativeSpino&&!nativeRaptor&&!nativeBrachio&&!nativeBat&&!nativeElephant&&!nativeChameleon&&!nativeJelly&&!nativeTri&&!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk)aeroHydroVfx.update(aeroHydroUpdateParams);

      wheelSpinRad +=
        (effectiveRoadSpeedMps / 0.48) * roadStepDt * (1 - clamp01((progress - 0.04) / 0.22));

      actorAnchor.position.set(actorLaneX, 0, effectiveActorZ);
      actorAnchor.rotation.set(0, actorYaw, 0);

      // Keep Hero SpotLights locked onto actor
      heroKeyLight.target.position.set(actorLaneX, 2.4 + extraHoverLiftY * 0.5, effectiveActorZ);
      cyanRimSpot.target.position.set(
        actorLaneX,
        2.5 + progress * 1.3 + extraHoverLiftY * 0.5,
        effectiveActorZ
      );
      warmAmberSpot.target.position.set(
        actorLaneX,
        1.8 + progress * 0.9 + extraHoverLiftY * 0.5,
        effectiveActorZ + 0.2
      );
      frontFillSpot.target.position.set(
        actorLaneX,
        1.6 + progress * 1.9 + extraHoverLiftY * 0.5,
        effectiveActorZ + 0.3
      );

      const truckBeamFactor = isTrueVehicleCharacter(characterIdRef.current)
        ? clamp01(1 - progress * 2.4)
        : 0.0;
      truckHeadlightBeam.intensity = 68 * truckBeamFactor;
      truckHeadlightBeam.position.set(actorLaneX, extraHoverLiftY + 0.88, effectiveActorZ + 2.8);
      truckHeadlightBeam.target.position.set(
        actorLaneX - steerAngleRad * 6.0,
        0.0,
        effectiveActorZ + 14.0
      );

      const craterActiveNow = aaaVfx.getAuditSnapshot().craterDepthMeters > 0.06;
      contactShadow.visible = !craterActiveNow && !stratosphereBiome.isActive();
      contactShadow.position.set(actorLaneX, 0.015, effectiveActorZ);
      const jumpFade = clamp01(1 - extraHoverLiftY * 0.14);
      shadowMat.opacity = 0.68 * jumpFade;
      contactShadow.scale.set(1.0 - progress * 0.10, 1.0 - progress * 0.34, 1);

      // 4. Advance Sword Slash Fallback & Ion Cannon Shock-Rings
      if (!showcaseActive && swordActive && meleeComboTimer < 0) {
        swordSlashPhase += simDt * 1.55;
        if (swordSlashPhase >= 1.0) {
          swordSlashPhase = 0.0;
          swordActive = false;
        }
      }
      cannonRecoil = Math.max(0, cannonRecoil - dt * 3.4);

      for (let i = 0; i < PLASMA_BOLT_POOL; i++) {
        if (boltLife[i] <= 0) continue;
        boltLife[i] -= dt;
        const bm = boltMeshes[i];
        bm.position.z += boltVelZ[i] * dt;
        if (boltLife[i] <= 0) {
          bm.visible = false;
          spawnShockRing(bm.position.x, 0.03, bm.position.z * 0.48, true);
          emitSparks(bm.position.x, 0.12, bm.position.z * 0.48, 22, 2.2);
        }
      }

      for (let i = 0; i < MUZZLE_RING_POOL; i++) {
        if (muzzleRingLife[i] <= 0) continue;
        muzzleRingLife[i] -= dt;
        const mesh = muzzleRingMeshes[i];
        if (muzzleRingLife[i] <= 0) {
          mesh.visible = false;
          continue;
        }
        const uRing = 1 - clamp01(muzzleRingLife[i] / Math.max(0.05, muzzleRingMaxLife[i]));
        const onGround = muzzleRingIsGround[i] === 1;
        mesh.scale.setScalar(onGround ? 0.8 + uRing * 5.2 : 0.45 + uRing * 2.4);
        muzzleRingMats[i].opacity = (1 - uRing) * (onGround ? 0.72 : 0.85);
      }

      // 5. Update all 2,480 Conserved Movie-Grade Mechanical Sub-Parts & FEA Stress!
      const dpDtAbs = Math.abs(progress - prevProgress) / Math.max(0.004, dt);
      forgeRig.update(progress, {
        wheelSpinRad,
        steerAngleRad,
        elapsedSec,
        walkPhaseRad,
        walkAmplitude:nativeOct||nativeZhu||nativePtera||nativeAllo||nativeDilo||nativePara||nativeAnkylo||nativeSpino||nativeRaptor||nativeBrachio||nativeBat||nativeElephant||nativeChameleon||nativeJelly||(nativeTri||nativeDragon||groundedMammal||nativeCroc||nativeOp||nativeBee||nativeSuperion||nativeDev||nativeGrim||nativeSilk)?0:walkAmplitude,
        swordSlashPhase,
        cannonRecoil,
        meleeComboU: frameMeleeComboU,
        cannonBlastU: frameCannonBlastU,
        cannonPitchDeg: cannonPitchRef.current,
        cannonYawDeg: cannonYawRef.current,
        groundSlamCrouch: frameSlamCrouch,
        groundSlamStrike: frameSlamStrike,
        groundSlamTorsoPitch: frameSlamTorsoPitch,
        groundSlamTorsoYaw: frameSlamTorsoYaw,
        groundSlamLeftSweep: frameSlamLeftSweep,
        groundSlamKneeSplit: frameSlamKneeSplit,
        jetpackBoost: frameJetpackBoost,
        matrixOverload: frameMatrixOverload,
        coatWingFlare: frameCoatWingFlare,
        optimusSakuga: optimusSakugaScratch.active && !bodyConstruct ? optimusSakugaScratch : null,
        skillRightArmPitch: frameSkillRArmPitch,
        skillRightArmYaw: frameSkillRArmYaw,
        skillLeftArmPitch: frameSkillLArmPitch,
        skillLeftArmYaw: frameSkillLArmYaw,
        skillHeadCounterYaw: frameSkillHeadYaw,
        skillSpearStrike01: frameSkillSpearStrike01,
        skillTailWhip: frameSkillTailWhip,
        skillCrusherSnap01: frameSkillCrusherSnap01,
        signatureArticulation: (nativeOp||nativeSilk)&&(targetProgress!==null||progress>.000001&&progress<.999999)?null:frameBodySignature,
        bionicBeastPulse01: beastPulseScratch.bionicPulse01,
        solverKernel: lab.solverKernel,
        dpDtAbs,
        dt: Math.max(0.004, dt),
        jetSkatePitchRad: roadCouplingOut.jetSkatePitchRad,
      });

      // The endpoint pad solver is inactive during a partial Optimus fold.
      // Keep the *current* solid geometry above the road without altering any
      // per-part transform, endpoint motion, or airborne/underwater mode.
      optimusMorphGrounding = null;
      if (nativeOp && progress > 0 && progress < 1 &&
          !introActive && !showcaseActive &&
          !stratosphereBiome.isActive() && !abyssalBiome.isActive()) {
        const rawFloorY = forgeRig.readConservedPartFloor();
        if (Number.isFinite(rawFloorY)) {
          const liftY = Math.max(0, roadMesh.position.y + .006 - rawFloorY);
          flipPivotGroup.position.y += liftY;
          extraHoverLiftY += liftY;
          signatureLift = extraHoverLiftY;
          optimusMorphGrounding = { rawFloorY, liftY, floorY: rawFloorY + liftY };
        }
      }

      if(nativeCrab&&abyssalBiome.isActive()&&!introActive&&!showcaseActive){
        // Real soles carry native actions; mid-fold uses the lowest connected part until the new soles arrive.
        const folding=targetProgress!==null;
        const floor=folding?forgeRig.getCrabMorphFloor():Math.min(...forgeRig.getCrabRolePads());
        if(Number.isFinite(floor)){
          const dy=clamp(.025-floor,folding?-.28:-.16,.21);
          flipPivotGroup.position.y+=dy;extraHoverLiftY+=dy;signatureLift=extraHoverLiftY;
        }
      }
      if(nativeOct&&abyssalBiome.isActive()&&!introActive&&!showcaseActive&&!flightModeRef.current&&octopusSwim.lift<.04&&targetProgress===null&&!octopusForgeAction){
        const floor=forgeRig.getOctopusBedFloor();
        if(Number.isFinite(floor)){const dy=clamp(.025-floor,-.12,.15);flipPivotGroup.position.y+=dy;extraHoverLiftY+=dy;signatureLift=extraHoverLiftY;}
      }
      if(triFolding){
        const correction=triFoldClearance(forgeRig.getTriGround().floor,simDt);
        flipPivotGroup.position.y+=correction;extraHoverLiftY+=correction;signatureLift=extraHoverLiftY;triY=extraHoverLiftY;
      }
      if(triPose){
        const support=solveTriGround(triPose,forgeRig.getTriGround(),triBias,triY,triLoaded);
        if(support){
          flipPivotGroup.position.y+=support.dy;extraHoverLiftY+=support.dy;signatureLift=extraHoverLiftY;
          triY=extraHoverLiftY;triBias=support.bias;
        }
        const cast=triAction,move=cast?.move;
        if(cast&&cast.combat&&support&&(triPose.defend||triBeat!==null)){
          const world=forgeRig.getTriVertices();
          if(triPose.defend){
            const id=catchTriPlate(combatState,world.plate,simDt,support.contacts);
            if(id!==null){cast.covered=id;audio.triggerHeavyImpact(.21);emitCombatHudIfChanged(true);}
          }
          if(triBeat!==null&&(move==='pin'||move==='brow'||move==='edge'||move==='borer'||move==='pass'&&cast.covered!==undefined)){
            const parts=move==='pin'||move==='brow'?world.horn:move==='edge'?world.plate:world.drill;
            const hit=resolveTriContact(combatState,parts,move,elapsedSec,support.contacts,{beat:triBeat,prior:cast.primed,target:cast.target,covered:cast.covered});
            if(hit!==null){
              if(move==='borer'&&triBeat===0)cast.primed=hit;
              const d=combatState.drones.find(d=>d.id===hit);
              if(move==='brow'&&d)triHit={id:hit,point:[d.x,d.y,d.z],radius:d.radius,phase:cast.clock/TRI_DURATION.brow};
              audio.triggerHeavyImpact(.29);emitCombatHudIfChanged(true);
            }else if(move==='pass')showPilotHint('右钻没有贴到机壳','#81d9ff');
          }
        }
      }
      if(nativeSilk&&frameBodySignature?.kit==='spider'){
        const g=forgeRig.getSpiderSilkGeometry(),p=frameBodySignature,c=silkCast,rooting=settleSilk(p,g,silkLoad);
        const dy=rooting?.dy??0;
        if(rooting){
          silkY=extraHoverLiftY=flipPivotGroup.position.y+=dy;signatureLift=extraHoverLiftY;silkBias=rooting.bias;
        }
        silkBody=g.body.map(b=>({min:[b.min[0],b.min[1]+dy,b.min[2]],max:[b.max[0],b.max[1]+dy,b.max[2]]}));
        const body:DuoCombatActor={x:actorLaneX,y:silkY,z:silkZ,yaw:actorYaw,form:p.form};
        if(c&&silkBeat){
          resolveSpiderDuoBeat(c,body,dy,forgeRig.getSpiderSilkGeometry().muzzle??undefined);
          emitCombatHudIfChanged(true);
        }
      }else if(nativeSilk&&targetProgress!==null){
        const g=forgeRig.getSpiderSilkGeometry();
        if(Number.isFinite(g.floor))silkY=extraHoverLiftY=flipPivotGroup.position.y+=.022-g.floor;
      }
      if(nativeSilk){
        if(silkWire&&elapsedSec>=silkWire.end)silkWire=null;
        if(silkWire){
          const captured=stepSpiderCombatWeb(combatState,silkWire,elapsedSec);
          if(captured.length){
            const first=combatState.drones.find(d=>d.id===captured[0]);
            confirmDuoContact(first?.x??silkWire.x,first?.y??silkWire.y,first?.z??silkWire.z,'spider_web');
            emitCombatHudIfChanged(true);
          }
        }
        skillConstructVfx.syncControlWeb(silkWire,elapsedSec,reducedMotion.matches);
        silkSpark.visible=false;
        if(silkShot){
          const id=stepSilkBolt(combatState,silkShot,simDt);
          silkSpark.position.fromArray(silkShot.p);
          silkSpark.lookAt(silkShot.p[0]+silkShot.v[0],silkShot.p[1]+silkShot.v[1],silkShot.p[2]+silkShot.v[2]);
          silkSpark.visible=silkShot.remaining>0;
          if(id!==null){
            const struck=combatState.drones.find(d=>d.id===id);
            confirmDuoContact(struck?.x??silkShot.p[0],struck?.y??silkShot.p[1],struck?.z??silkShot.p[2],'spider_bolt');
            audio.triggerHeavyImpact(.30);emitCombatHudIfChanged(true);
          }
          if(silkShot.remaining<=0)silkShot=null;
        }
      }
      let zhuBody:ReturnType<typeof forgeRig.getZhuqueGeometry>['shell']|undefined;
      if(nativeZhu&&!introActive&&!showcaseActive){
        const g=forgeRig.getZhuqueGeometry(),ground=placeZhu(g,zhuDrive.height),a=zhuCast;
        if(ground){
          zhuY=extraHoverLiftY=flipPivotGroup.position.y+=ground.y;signatureLift=extraHoverLiftY;zhuBody=ground.shell;
          if(a&&zhuPoseFrame){
            if(zhuStrike){
              if(a.move==='stroke')zhuDrive=stampZhuStroke(zhuDrive);
              const x=zhuBeat(combatState,a,zhuPoseFrame,g,ground,elapsedSec,zhuDrive.yaw);
              if(x.impact){
                const h=x.impact;audio.triggerHeavyImpact(h.kind==='sweep'?.53:.34);
                if(h.kind==='sweep')zhuCue={...h.hit,time:elapsedSec,yaw:h.yaw,side:h.side,form:a.form};
                emitCombatHudIfChanged(true);
              }
              if(x.note)showPilotHint(x.note,'#ef8749');
            }
            if(zhuScreen(combatState,a,zhuPoseFrame,g.screen.map(ground.shift),simDt)!==null)
              showPilotHint('实际翎片挡住这一发','#ef8749');
            if(zhuEnded){zhuCast=null;const next=zhuDemo.shift();if(next)startZhu(next);}
          }
          const next=zhuSide>0?'右':'左';
          const bankReady=zhuDrive.lastSide!==zhuSide||zhuDrive.lastStroke>=1.55;
          const rhythm=zhuCast?(zhuCast.move==='stroke'&&canZhuSweep(zhuDrive)?'回势形成 · 收翎后可 T':ZHU_MOVES[zhuCast.move].label):
            canZhuSweep(zhuDrive)?'回势 T':zhuInBeat(zhuDrive)&&bankReady?'冠轮亮拍 R':!bankReady?'Q 换翼':'等亮拍';
          zhuStatus=(zhuDrive.wing==='ground'?'折翼 · L 展翼':zhuDrive.wing==='settle'?'合翼落足':next+'翎 · '+rhythm)+
            ' · '+zhuDrive.height.toFixed(1)+'m'+(zhuDrive.altStreak>1?' · 交替'+zhuDrive.altStreak:'');
        }
      }
      let pteraBody:ReturnType<typeof forgeRig.getPteranodonGeometry>['shell']|undefined;
      if(nativePtera&&!introActive&&!showcaseActive){
        const g=forgeRig.getPteranodonGeometry(),ground=placePtera(g,pteraDrive.alt),a=pteraCast;
        if(ground){
          pteraY=extraHoverLiftY=flipPivotGroup.position.y+=ground.y;signatureLift=extraHoverLiftY;pteraBody=ground.shell;
          const impact=(h:PteraImpact)=>{
            audio.triggerHeavyImpact(h.kind==='pass'?.53:.34);
            if(h.kind==='pass')pteraCue={...h.hit,time:elapsedSec,yaw:h.yaw,side:h.side,form:progress<.50?'beast':'robot'};
            emitCombatHudIfChanged(true);
          };
          if(a&&pteraPoseFrame){
            if(pteraStrike){
              const v=pteraBeat(combatState,a,pteraPoseFrame,g,ground,elapsedSec,pteraDrive.yaw);
              if(v.impact)impact(v.impact);
              if(v.pulse)pteraShots.push(v.pulse);
              if(v.note)showPilotHint(v.note,'#d39676');
            }
            if(pteraPoseFrame.guard&&pteraCover(combatState,a,pteraPoseFrame,g.cover.map(ground.shift),simDt)!==null)
              showPilotHint('实体局部护面挡住这一发','#d39676');
          }
          for(let i=pteraShots.length-1;i>=0;i--){
            const w=stepPteraPulse(combatState,pteraShots[i],simDt,elapsedSec);
            if(w.impact)impact(w.impact);if(w.done)pteraShots.splice(i,1);
          }
          pteraStatus=(pteraDrive.wide?'展膜':'收膜')+' · '+({ground:'跑道 L',launch:'起滑',glide:'滑翔',land:'降落'}[pteraDrive.mode])+
            ' · '+pteraDrive.alt.toFixed(1)+'m／'+pteraDrive.advance.toFixed(1)+'m/s'+(canPteraGlide(pteraDrive)?' · T 可用':'');
        }
      }
      pteraPulseLights.forEach((p,i)=>{
        const a=nativePtera?pteraShots[i]:undefined;p.visible=!!a;
        if(a)p.position.fromArray(a.present);
      });
      let alloBody:ReturnType<typeof forgeRig.getAllosaurusGeometry>['shell']|undefined;
      if(nativeAllo&&!introActive&&!showcaseActive){
        const g=forgeRig.getAllosaurusGeometry(),ground=placeAllo(g),a=alloCast;
        alloGround=ground;
        if(ground){
          alloY=extraHoverLiftY=flipPivotGroup.position.y+=ground.y;signatureLift=extraHoverLiftY;alloBody=ground.shell;
          if(a&&frameBodySignature?.kit==='j_allosaurus'){
            if(alloBeat){
              const h=finishAlloBeat({cast:a,pose:frameBodySignature,geometry:g,ground,clock:elapsedSec,arena:combatState});
              if(h.note)showPilotHint(h.note,'#ca805d');
              if(h.hit){audio.triggerHeavyImpact(a.move==='counter'?.63:.39);
                if(a.move==='counter')alloCue={...h.hit,time:elapsedSec,form:a.form,side:frameBodySignature.side,yaw:alloDrive.yaw};}
              emitCombatHudIfChanged(true);
            }
            if(frameBodySignature.guard){
              const block=coverAlloBolt(combatState,a,frameBodySignature,g.cover.map(ground.shift),dt);
              if(block!==null)showPilotHint('来弹与实体护架接触 · 本次挡一次','#ca805d');
            }
          }
          const caught=liveAlloCatch(a,g,ground,combatState,elapsedSec);
          alloStatus=(alloHigh?'抬撑':'低扣')+' · '+(caught?'本帧贴壳 · 可 T':a?.move==='catch'?'合口中 · 不引导目标':a?ALLO_MOVES[a.move].label:alloSide<0?'R 左扣件':'R 右前缘');

        }
      }
      let diloBody:ReturnType<typeof forgeRig.getDilophosaurusGeometry>['shell']|undefined;
      if(nativeDilo&&!introActive&&!showcaseActive){
        const g=forgeRig.getDilophosaurusGeometry(),ground=placeDilo(g),a=diloCast;
        if(ground){
          diloY=extraHoverLiftY=flipPivotGroup.position.y+=ground.y;signatureLift=extraHoverLiftY;diloBody=ground.shell;
          if(a&&frameBodySignature?.kit==='j_dilophosaurus'){
            if(diloBeat){
              const h=finishDiloBeat({cast:a,pose:frameBodySignature,geometry:g,ground,clock:elapsedSec,arena:combatState});
              if(h.note)showPilotHint(h.note,'#c996aa');
              if(h.hit){audio.triggerHeavyImpact(a.move==='cross'?.57:.40);
                if(a.move==='cross'||a.move==='snap')diloCue={...h.hit,time:elapsedSec,form:a.form,side:frameBodySignature.side,yaw:diloDrive.yaw,kind:a.move};}
              emitCombatHudIfChanged(true);
            }
            if(frameBodySignature.guard){
              const block=screenDiloBolt(combatState,a,frameBodySignature,g.screen.map(ground.shift),dt);
              if(block!==null)showPilotHint('来弹与实体扇面接触 · 本次挡一次','#c996aa');
            }
          }
          const stage=a?.move==='veil'?diloBranch(a.time):null;
          const mode=diloHigh?'高扇位':'低扇位',bank=diloSide<0?'左亮扇':'右亮扇';
          diloStatus=mode+' · '+(stage=== 'snap'?'早拍 T 同侧':stage==='cross'?'后拍 T 反侧':a?.move==='veil'?'扇轴过门':a?DILO_MOVES[a.move].label:'R '+bank);
        }
      }
      let paraBody:ReturnType<typeof forgeRig.getParasaurolophusGeometry>['shell']|undefined;
      if(nativePara&&!introActive&&!showcaseActive){
        const g=forgeRig.getParasaurolophusGeometry(),ground=placePara(g),a=paraCast;
        if(ground){
          paraY=extraHoverLiftY=flipPivotGroup.position.y+=ground.y;signatureLift=extraHoverLiftY;paraBody=ground.shell;
          if(a&&paraBeat&&frameBodySignature?.kit==='j_parasaurolophus'){
            const r=finishParaBeat({cast:a,pose:frameBodySignature,geometry:g,ground,clock:elapsedSec,arena:combatState});
            if(r.tune)paraTune=r.tune;
            if(r.wave){paraWaves.push(r.wave);audio.triggerHeavyImpact(.18);}
            if(r.touch)audio.triggerHeavyImpact(.29);
            if(r.note)showPilotHint(r.note,'#77b1c2');
            emitCombatHudIfChanged(true);
          }
          paraWaves=paraWaves.filter(w=>{
            const r=marchParaWave(combatState,w,elapsedSec,simDt);
            if(r.hit){
              paraImpact.push({wave:w,at:elapsedSec});
              audio.triggerHeavyImpact(.42);
              if(w.stage===0)paraCue={...r.hit,time:elapsedSec,form:w.form,origin:w.origin,axis:w.axis};
              emitCombatHudIfChanged(true);
            }
            return !r.done;
          });
          const current=paraReg==='open'?'开瓣短应':'束瓣长应';
          const ready=paraTune?(elapsedSec<paraTune.openAt?'起振中':`可应答 ${Math.max(0,paraTune.closeAt-elapsedSec).toFixed(1)}s`):paraWaves.length?'前锋行进':'R 听管';
          paraStatus=current+' · '+ready;
        }
      }
      paraImpact=paraImpact.filter(h=>elapsedSec-h.at<.115);
      const nativeWaveDraw=nativePara?[...paraWaves.map(wave=>({wave,fade:1})),
        ...paraImpact.map(({wave,at})=>({wave,fade:Math.max(0,1-(elapsedSec-at)/.115)}))]:[];
      for(let i=0;i<paraWaveRims.length;i++){
        const fx=paraWaveRims[i],draw=nativeWaveDraw[i],w=draw?.wave;fx.visible=!!w&&combatState.active;
        if(!fx.visible||!w)continue;
        const d=w.distance,r=paraWaveRadius(w,d);
        fx.position.fromArray(w.origin.map((v,j)=>v+w.axis[j]*d));fx.quaternion.setFromUnitVectors(paraBasisZ,paraAxisScratch.fromArray(w.axis));
        fx.scale.set(r,r,Math.max(.14,r*.16));fx.material.color.setHex(w.band==='open'?0x7bd0df:0xecd694);
        fx.material.opacity=(reducedMotion.matches?.22:.50)*draw.fade*Math.min(1,Math.max(.12,(w.max-d)/1.3));
      }
      let ankyloBody:ReturnType<typeof forgeRig.getAnkylosaurusGeometry>['shell']|undefined;
      if(nativeAnkylo&&!introActive&&!showcaseActive){
        const g=forgeRig.getAnkylosaurusGeometry(),ground=placeAnkylo(g),a=ankyloCast;
        if(ground){
          ankyloY=extraHoverLiftY=flipPivotGroup.position.y+=ground.y;signatureLift=extraHoverLiftY;ankyloBody=ground.shell;
          const pose=frameBodySignature?.kit==='j_ankylosaurus'?frameBodySignature:null;
          if(a&&ankyloBeat&&pose){
            const r=finishAnkyloBeat({cast:a,pose,geometry:g,ground,t:elapsedSec,arena:combatState,pressure:ankyloPressure});
            ankyloPressure=r.pressure;if(r.note)showPilotHint(r.note,'#b2b7a4');
            if(r.hit){audio.triggerHeavyImpact(a.move==='ram'?.56:.29);
              if(a.move==='ram')ankyloCue={...r.hit,time:elapsedSec,form:a.form,side:a.side,yaw:ankyloDrive.yaw};}
            emitCombatHudIfChanged(true);
          }
          if(pose?.guard&&ankyloPressure.value>=.22&&g.plate.length){
            const stopped=absorbAnkyloBolt(combatState,g.plate.map(ground.shift),dt,ankyloPressure);
            ankyloPressure=stopped.pressure;if(stopped.id!==null)showPilotHint('入射触到承压甲片 · 少量泄压','#b2b7a4');
          }
          ankyloStatus=`承架储压 ${Math.round(ankyloPressure.value*100)}% · ${ankyloLow?'低承面':'高承面'} · ${ankyloSide<0?'左承向':'右承向'}`;
        }
      }
      let spinoBody:ReturnType<typeof forgeRig.getSpinosaurusGeometry>['shell']|undefined;
      if(nativeSpino&&!introActive&&!showcaseActive){
        const g=forgeRig.getSpinosaurusGeometry(),ground=placeSpino(g),a=spinoCast;
        if(ground){
          spinoY=extraHoverLiftY=flipPivotGroup.position.y+=ground.y;signatureLift=extraHoverLiftY;spinoBody=ground.shell;
          if(a&&spinoBeat&&frameBodySignature?.kit==='j_spinosaurus'){
            const r=finishSpinoBeat({cast:a,world:spinoDrive,pose:frameBodySignature,geometry:g,ground,clock:elapsedSec,arena:combatState,mark:spinoMark});
            spinoMark=r.mark;if(r.note)showPilotHint(r.note,'#82bdd6');
            if(r.hit){audio.triggerHeavyImpact(a.move==='ebb'?.58:.28);
              if(a.move==='ebb')spinoCue={...r.hit,time:elapsedSec,form:a.form,side:a.side,yaw:spinoDrive.yaw};}
            emitCombatHudIfChanged(true);
          }
        }
      }
      let raptorBody:ReturnType<typeof forgeRig.getVelociraptorGeometry>['shell']|undefined;
      if(nativeRaptor&&!introActive&&!showcaseActive){
        const g=forgeRig.getVelociraptorGeometry(),ground=placeRaptor(g),a=raptorCast;
        if(ground){
          raptorY=extraHoverLiftY=flipPivotGroup.position.y+=ground.y;signatureLift=extraHoverLiftY;
          raptorBody=ground.shell;
          if(a&&raptorBeat&&frameBodySignature?.kit==='j_velociraptor'){
            const ret=resolveRaptorBeat({cast:a,world:raptorDrive,pose:frameBodySignature,geometry:g,ground,clock:elapsedSec,arena:combatState,mark:raptorMark});
            raptorMark=ret.mark;
            if(ret.hint)showPilotHint(ret.hint,'#95b4a0');
            if(ret.hit){
              audio.triggerHeavyImpact(a.move==='slice'?.53:.27);
              if(a.move==='slice')raptorCue={...ret.hit,time:elapsedSec,form:a.form,side:a.side,yaw:raptorDrive.yaw};
            }
            emitCombatHudIfChanged(true);
          }
        }
      }
      let brachioBody:ReturnType<typeof forgeRig.getBrachioGeometry>['hull']|undefined;
      if(nativeBrachio&&!introActive&&!showcaseActive){
        const g=forgeRig.getBrachioGeometry(),c=brachioAction,ground=settleBrachioGeometry(g);
        if(ground){
          brachioY=extraHoverLiftY=flipPivotGroup.position.y+=ground.dy;signatureLift=extraHoverLiftY;
          brachioBody=ground.hull;
          if(c&&brachioBeat&&frameBodySignature?.kit==='j_brachiosaurus'){
            const out=resolveBrachioBeat({g,geometry:ground,a:c,time:elapsedSec,state:combatState,drive:brachioDrive,lock:brachioLock});
            brachioLock=out.lock;
            if(out.status)showPilotHint(out.status,'#c7d7b0');
            if(out.line){
              if (c.move === 'press' || c.move === 'indexed') {
                muzzleWorldScratch.fromArray(out.line.from);
                skillBeamOriginScratch.fromArray(out.line.to).sub(muzzleWorldScratch);
                aaaVfx.fireIonRailSlug(muzzleWorldScratch, skillBeamOriginScratch, skillBeamOriginScratch.length());
              }
              brachioLineAttr.setXYZ(0,...out.line.from);brachioLineAttr.setXYZ(1,...out.line.to);
              brachioLineAttr.needsUpdate=true;brachioLineUntil=elapsedSec+.16;
            }
            if(out.hit){
              audio.triggerHeavyImpact(c.move==='press'?.5:.26);
              if(c.move==='press')brachioPortrait={...out.hit,time:elapsedSec,form:c.form,heading:brachioDrive.yaw};
            }
            emitCombatHudIfChanged(true);
          }
        }
        brachioLine.visible=brachioLineUntil>elapsedSec&&combatState.active;
      }
      if(nativeSky&&frameBodySignature?.kit==='skydragon'){
        const g=forgeRig.getSkyDragonGeometry(),c=skyAction;
        if(c&&skyBeat){
          const k=c.beat++;
          if(c.move==='survey'){
            const bands:cSkyBands=c.form==='beast'?['lead','belt','tail']:['hookL','belt','hookR'];
            const pts=bands.map(label=>g.path[label]).filter(a=>a.length).map(a=>{
              const sums=a.reduce< SkyPoint>((m,v)=>[m[0]+v[0],m[1]+v[1],m[2]+v[2]],[0,0,0]);return sums.map(x=>x/a.length) as SkyPoint;
            });
            const a=pilotActor();
            if(pts.length===3&&Math.hypot(pts[2][0]-pts[0][0],pts[2][2]-pts[0][2])>.7){
              skyTrace={points:pts,form:c.form,until:elapsedSec+6.5,x:a.x,y:a.y,z:a.z};
              showPilotHint('真脊已测绘 · T 依次回鳞','#f0bb73');
            }else showPilotHint('这一姿势没有形成可用脊线');
          }else if(c.move==='breath'&&g.mouth){
            skyPulse=launchSkyMouthPulse(g.mouth.origin,g.mouth.axis);
          }else if(c.move==='return'||c.move==='lash'||c.move==='converge'){
            const allowed=c.move==='lash'||(skyTrace&&skyTrace.until>=elapsedSec
              &&Math.hypot(actorLaneX-skyTrace.x,truckSprintZ-skyTrace.z)<6.8);
            if(allowed){
              const band=skyBodyBeatBand(c.move,c.form,c.side,k);
              const real=g.path[band.name];
              const points=c.move==='lash'?real:restrictSkyContact(real,skyTrace?.points[band.index]??null);
              const hit=resolveSkyBodyContact(combatState,points,c.hit,elapsedSec,c.move==='converge'?56:c.move==='lash'?28:39);
              if(hit!==null){
                c.hit.add(hit);
                if(c.move==='return'){
                  const drone=combatState.drones.find(d=>d.id===hit);
                  if(drone&&points.length){
                    const center:SkyPoint=[drone.x,drone.y,drone.z];
                    let closest=points[0],distance=Infinity;
                    for(const p of points){
                      const d=(p[0]-center[0])**2+(p[1]-center[1])**2+(p[2]-center[2])**2;
                      if(d<distance){closest=p;distance=d;}
                    }
                    skyCameraCue={time:elapsedSec,form:c.form,center,closest:[...closest],radius:drone.radius};
                  }
                }
              }
            }
            if((c.move==='return'&&k===2)||(c.move==='converge'&&k===1))skyTrace=null;
          }
        }
        if(skyPulse){advanceSkyMouthPulse(combatState,skyPulse,simDt,elapsedSec);if(skyPulse.life<=0)skyPulse=null;}
        skyPulseMesh.visible=!!skyPulse;if(skyPulse)skyPulseMesh.position.set(...skyPulse.p);
        skyTrail.visible=!!skyTrace;
        if(skyTrace){skyTrace.points.forEach((v,i)=>skyTrailAttr.setXYZ(i,...v));skyTrailAttr.needsUpdate=true;}
      }
      if(nativeGrim&&frameBodySignature?.kit==='grimlock'){
        const g=forgeRig.getGrimlockGeometry(),p=frameBodySignature,c=grimCast;
        const planted=grimGround(p,g,grimLoaded);
        if(planted){
          const dy=grimFrameDy=planted.dy;grimY=extraHoverLiftY=flipPivotGroup.position.y+=dy;signatureLift=extraHoverLiftY;grimBias=planted.bias;
          grimBody=g.body.map(b=>({min:[b.min[0],b.min[1]+dy,b.min[2]],max:[b.max[0],b.max[1]+dy,b.max[2]]}));
          if(c&&grimBeat&&c.combat){
            const o=g.muzzle?.origin,muzzle=g.muzzle&&o?{origin:[o[0],o[1]+dy,o[2]] as GrimPoint,axis:g.muzzle.axis}:null;
            if(c.move==='challenge'&&muzzle){
              c.cue=resolveGrimChallenge(combatState,muzzle.origin,c.from.yaw,planted.count)??undefined;
              if(c.cue===undefined)showPilotHint('这个方向没有正要开火的敌机；不会改变来弹','#ffae62');
            }else if(c.move==='breath'&&muzzle&&planted.count===2){
              grimBreath=launchGrimBreath(muzzle);
            }else if(c.move==='crush'||c.move==='counterweight'||c.move==='pincer'){
              const groups=g.groups.map(a=>a.map(([x,y,z])=>[x,y+dy,z] as GrimPoint)),
                hit=resolveGrimMesh(combatState,c.move,c.form,groups,elapsedSec,planted.count),
                d=combatState.drones.find(e=>e.id===hit);
              if(d&&c.move==='counterweight')c.contact=true;
              if(d&&c.move==='crush')grimHit={id:d.id,center:[d.x,d.y,d.z],radius:d.radius};
              if(d)audio.triggerHeavyImpact(.46);
              else if(c.move==='crush')showPilotHint('实颚／尾钳未触及实机壳','#ffae62');
            }
            emitCombatHudIfChanged(true);
          }
        }
      }
      if(nativeGrim&&!frameBodySignature&&(targetProgress!==null||progress>.008&&progress<.992)){
        const lo=forgeRig.getGrimlockGeometry().floor;
        if(Number.isFinite(lo))grimY=extraHoverLiftY=flipPivotGroup.position.y+=.022-lo;
      }
      if(grimBreath&&nativeGrim){
        if(advanceGrimBreath(combatState,grimBreath,simDt,elapsedSec)!==null)emitCombatHudIfChanged(true);
        if(grimBreath.life<=0||!combatState.active)grimBreath=null;
      }
      grimPulseMesh.visible=!!grimBreath&&nativeGrim;
      if(grimBreath)grimPulseMesh.position.fromArray(grimBreath.p);
      if(nativeDev&&frameBodySignature?.kit==='devastator'){
        const g=forgeRig.getDevastatorGeometry(),pose=frameBodySignature,c=devCast;
        const support=devGround(pose,g,devLoads,devBias);
        if(support){
          devY=extraHoverLiftY=flipPivotGroup.position.y+=support.dy;devBias=support.next;signatureLift=extraHoverLiftY;
          const dy=support.dy;devBody=g.body.map(b=>({min:[b.min[0],b.min[1]+dy,b.min[2]],max:[b.max[0],b.max[1]+dy,b.max[2]]}));
          if(c&&devBeat){
            if(c.move==='pump')devPressure=earnDevPressure(devPressure,support.count);
            if(c.combat&&pose.probe){
              const points=g.partPoints.map(([x,y,z])=>[x,y+dy,z] as DevPoint);
              const id=resolveDevastatorTool(combatState,pose.probe,points,elapsedSec,c.pressure,c.link,support.count),hit=combatState.drones.find(d=>d.id===id);
              if(hit&&c.move==='press')devHit={id:hit.id,center:[hit.x,hit.y,hit.z],radius:hit.radius};
              if(hit&&c.move==='chisel')devPressure=earnDevPressure(devPressure,support.count,.26);
              if(id!==null)audio.triggerHeavyImpact(.32);
            }
            emitCombatHudIfChanged(true);
          }
        }
      }
      if(nativeDev&&!frameBodySignature&&(targetProgress!==null||progress>.008&&progress<.992)){
        const ground=devTransportFloor(forgeRig.getDevastatorGeometry().floor);
        devY=extraHoverLiftY=flipPivotGroup.position.y+=ground;signatureLift=extraHoverLiftY;
      }
      if(nativeSuperion&&frameBodySignature?.kit==='superion'){
        let g=forgeRig.getSuperionFlightGeometry();
        if(g.floor<.05&&g.ceiling+.05-g.floor<14.2){
          suY=extraHoverLiftY=flipPivotGroup.position.y+=.05-g.floor;signatureLift=extraHoverLiftY;
          const correction=.05-g.floor;
          g={...g,floor:.05,body:g.body.map(b=>({min:[b.min[0],b.min[1]+correction,b.min[2]],max:[b.max[0],b.max[1]+correction,b.max[2]]})),ceiling:g.ceiling+correction,vertices:g.vertices.map(([x,y,z])=>[x,y+correction,z]),
            muzzle:g.muzzle?{origin:[g.muzzle.origin[0],g.muzzle.origin[1]+correction,g.muzzle.origin[2]],axis:g.muzzle.axis}:null};
        }
        if(g.body.length)suBody=g.body;
        const c=suCast;
        if(c?.combat&&frameBodySignature.probe==='skid'&&!c.tapped){
          const id=tapSuperionCanard(combatState,g.vertices,simDt);
          if(id!==null){c.tapped=true;audio.triggerHeavyImpact(.20);emitCombatHudIfChanged(true);}
        }
        if(c?.combat&&suBeat){
          if(c.move==='pulse'&&g.muzzle)suPacket=launchSuperionPulse(g.muzzle);
          if(c.move==='pass'||c.move==='pincer'){
            const id=resolveSuperionVector(combatState,c.move,g.vertices,elapsedSec,c.speed,c.trim),d=combatState.drones.find(d=>d.id===id);
            if(d&&c.move==='pass')suHit={id:d.id,point:[d.x,d.y,d.z],radius:d.radius};
            if(id!==null)audio.triggerHeavyImpact(.30);
          }
          emitCombatHudIfChanged(true);
        }
      }
      if(nativeSuperion&&suPacket&&combatState.active){
        if(advanceSuperionPulse(combatState,suPacket,simDt,elapsedSec)!==null)emitCombatHudIfChanged(true);
        suBullet.position.fromArray(suPacket.p);suBullet.visible=suPacket.life>0;if(!suBullet.visible)suPacket=null;
      }
      if(nativeBee&&frameBodySignature?.kit==='bumblebee'){
        const c=beeAttack,p=frameBodySignature,pre=forgeRig.getBeeGeometry(),standing=beeGround(p,pre,beeLoad,beeBias);
        if(standing){
          beeY=extraHoverLiftY=flipPivotGroup.position.y+=standing.dy;beeBias=standing.next;signatureLift=extraHoverLiftY;
          if(combatState.active){
            const g=forgeRig.getBeeGeometry();if(g.body.length)beeColliders=g.body;
            if(c?.combat&&beeBeat){
              if(c.move==='shot'&&g.muzzle&&standing.count>=2)beeShot=emitBeeNeedle(g.muzzle);
              if((c.move==='jab'||c.move==='cross'||c.move==='rise')&&p.glove){
                const id=beeMitts(combatState,c.move,g.vertices,standing.count,elapsedSec,{x:actorLaneX,z:beeLaneZ,yaw:actorYaw},p.glove);
                const d=combatState.drones.find(t=>t.id===id);
                if(d){if(c.move==='jab')c.rebound=true;if(c.move==='cross')beeImpact={id:d.id,point:[d.x,d.y,d.z],radius:d.radius};audio.triggerHeavyImpact(.32);emitCombatHudIfChanged(true);}
              }
            }
          }
        }
      }
      if(nativeBee&&beeShot&&combatState.active){
        if(updateBeeNeedle(combatState,beeShot,simDt,elapsedSec)!==null)emitCombatHudIfChanged(true);
        beeGun.position.fromArray(beeShot.p);beeGun.visible=beeShot.remaining>0;
        if(!beeGun.visible)beeShot=null;
      }
      if(nativeOp&&frameBodySignature?.kit==='optimus'){
        const c=opAction,pose=frameBodySignature,pre=forgeRig.getOptimusRoadGeometry();
        const standing=solveOpFloor(pose,pre,opLoaded,opBias);
        if(standing){
          opY=extraHoverLiftY=flipPivotGroup.position.y+=standing.dy;opBias=standing.next;signatureLift=extraHoverLiftY;
        }
        const body:DuoCombatActor={x:actorLaneX,y:opY,z:opZ,yaw:actorYaw,form:pose.form};
        if(c&&opBeat){
          resolveOptimusDuoBeat(c,pose.form,body,c.beatIndex);
          emitCombatHudIfChanged(true);
        }
        swordActive=pose.form==='robot'&&(pose.bladeCharge??0)>.1;
        swordTrailFade=swordActive?1:Math.max(0,swordTrailFade-simDt*5);
      }
      if(nativeOp&&opPacket){
        const packetHit=stepOptimusPacket(combatState,opPacket,simDt);
        if(packetHit!==null){
          const struck=combatState.drones.find(d=>d.id===packetHit);
          confirmDuoContact(struck?.x??opPacket.p[0],struck?.y??opPacket.p[1],struck?.z??opPacket.p[2],'optimus_packet');
          audio.triggerHeavyImpact(.45);emitCombatHudIfChanged(true);
        }
         opPulse.position.fromArray(opPacket.p);opPulse.visible=opPacket.remaining>0;
        if(!opPulse.visible)opPacket=null;
      }
      if(rooFrame){settleRooFrame(simDt,rooFrame.pose,rooFrame.fold,rooFrame.beat,rooFrame.done);extraHoverLiftY=rooY;}
      if(tigerFrame){settleTigerFrame(simDt,tigerFrame.pose,tigerFrame.fold,tigerFrame.beat,tigerFrame.done);extraHoverLiftY=tigerY;}
      if(pandaFrame){settlePandaFrame(simDt,pandaFrame.pose,pandaFrame.beat,pandaFrame.folding,pandaFrame.done);extraHoverLiftY=pandaY;}
      if(nativeChimp&&(chimpFolding||frameBodySignature?.kit==='b_chimp')){
        const p=frameBodySignature?.kit==='b_chimp'?frameBodySignature:chimpRest(progress<.5?'vehicle':'robot',chimpSide);
        const ground=forgeRig.getChimpGround(),fixed=chimpCorrection(ground.floor,ground.pads,p,simDt);
        chimpY=extraHoverLiftY=flipPivotGroup.position.y+=fixed.dy;signatureLift=chimpY;
        if(!chimpFolding){
          chimpBias=fixed.next;
          const c=chimpAction;
          if(c?.combat&&chimpBeat>=0&&p.probe&&p.checking!==undefined){
            const g=forgeRig.getChimpPads(),bank=p.checking;
            if(c.move==='frame'){
              if(closeChimpChain(c.form,bank,fixed.loaded,g)){
                chimpLoad={form:c.form,side:bank,x:actorLaneX,z:chimpZ,yaw:actorYaw,expires:elapsedSec+2.35};
                showPilotHint('真实交承 · 不改承点，待回正后同侧 T','#d1c4a8');audio.triggerTitaniumProbePing();
              }else showPilotHint('臂架没有闭合或承点悬空 · 本次不授权回拳','#d1c4a8');
            }else if(c.move==='return'||c.move==='slide'||c.move==='pulse'||c.move==='double'){
              const impact=resolveChimpStroke(combatState,c.move,c.form,bank,fixed.loaded,bank<0?g.left:g.right,elapsedSec,c.seen);
              if(impact){
                c.seen.add(impact.id);
                if(c.move==='return')chimpHit={...impact,phase:c.clock/CHIMP_TIME.return};
                audio.triggerHeavyImpact(c.move==='return'?.45:.29);
              }
            }
            emitCombatHudIfChanged(true);
          }
        }
      }
      if(crocFolding){
        const dy=crocFoldClearance(forgeRig.getCrocGround().floor,simDt);
        crocY=extraHoverLiftY=flipPivotGroup.position.y+=dy;signatureLift=crocY;
      }
      if(nativeCroc&&frameBodySignature?.kit==='b_crocodile'&&!crocFolding){
        const c=crocAction,pose=frameBodySignature,standing=solveCrocGround(pose,forgeRig.getCrocGround(),crocLoaded,crocBias);
        if(standing){
          crocY=extraHoverLiftY=flipPivotGroup.position.y+=standing.dy;crocBias=standing.next;signatureLift=extraHoverLiftY;
          if(combatState.active&&pose.probe){
            const faces=forgeRig.getCrocFaces();
            if(c?.combat&&crocBeat!==null&&['snare','press','gauntlet','mace','vise'].includes(c.move)){
              const id=resolveCrocNative(combatState,faces,c.move as 'snare'|'press'|'gauntlet'|'mace'|'vise',
                elapsedSec,standing,c.side,{x:actorLaneX,z:crocZ,yaw:actorYaw},crocBeat,c.first,c.only);
              if(id!==null){
                if(c.move==='vise'&&crocBeat===0)c.first=id;
                const d=combatState.drones.find(d=>d.id===id);
                if(c.move==='press'&&d)crocHit={id,point:[d.x,d.y,d.z],radius:d.radius,phase:c.clock/CROC_DURATION.press};
                audio.triggerHeavyImpact(c.move==='press'?.55:.25);emitCombatHudIfChanged(true);
              }
            }else if(c?.move==='shoulder'&&c.vane===undefined&&pose.probe==='shoulder'){
              const id=catchCrocShoulder(combatState,faces.shoulder,dt,standing.count);
              if(id!==null){c.vane=id;c.vaneAt=c.clock/CROC_DURATION.shoulder;emitCombatHudIfChanged(true);}
            }else if(!c||c.move==='snare'){
              if(!recheckCrocGrip(combatState,faces,elapsedSec))emitCombatHudIfChanged(true);
            }
          }
        }
      }
      if(nativeDragon&&frameBodySignature?.kit==='i_dragonfly'){
        const c=dragonAction,g=forgeRig.getDragonGeometry();
        // No landing surface: bound low mesh and keep gravity out of the airborne controller.
        if(Number.isFinite(g.floor)&&g.floor<.46){
          const dy=.46-g.floor;
          flipPivotGroup.position.y+=dy;extraHoverLiftY+=dy;signatureLift=extraHoverLiftY;
          if(c)c.y+=dy;else dragonDrift.height+=dy;
        }else if(c?.combat&&combatState.active){
          const move=c.move;
          if(move==='read'&&dragonBeat!==null){
            const result=readDragonCrossing(combatState,[actorLaneX,extraHoverLiftY+2.58,dragonTravel],actorYaw,c.seen);
            if(result){c.seen.add(result.id);c.sighted={side:result.side,at:c.clock/DRAGON_DURATION.read};emitCombatHudIfChanged(true);}
          }else if(dragonBeat!==null&&(move==='basket'||move==='lance'||move==='lock')){
            const id=resolveDragonContact(combatState,g.vertices,move,elapsedSec,Math.hypot(c.entry,c.lateral),dragonBeat,c.first,c.only);
            if(id!==null){
              if(move==='lock'&&dragonBeat===0)c.first=id;
              const d=combatState.drones.find(d=>d.id===id);
              if(move==='basket'&&d)dragonHit={id,point:[d.x,d.y,d.z],radius:d.radius};
              audio.triggerHeavyImpact(move==='basket'?.38:.23);emitCombatHudIfChanged(true);
            }
          }else if(c.touch===undefined&&(move==='vane'||move==='guard')&&frameBodySignature.probe==='vane'){
            const id=resolveDragonVane(combatState,g.vertices,dt,move);
            if(id!==null){
              c.touch=id;
              if(move==='vane'){
                // Physical left vane brushes a bolt; only the rig rebuffs horizontally. Bolt remains unaltered.
                const b=combatState.bolts.find(q=>q.id===id);
                const slip=b?dragonVaneRebound([actorLaneX,dragonTravel],b):null;
                if(slip)c.push={at:c.clock/DRAGON_DURATION.vane,...slip};
              }
              emitCombatHudIfChanged(true);
            }
          }
        }
      }
      if(nativeJelly&&abyssalBiome.isActive()){
        const hull=forgeRig.getJellyHullProjection([[0,-1,0],[0,1,0]]);
        if(hull.length===2){
          // A conservative part-box sample bounds *all* tendrils during world rotation as well as the cowl.
          const dy=jellyWaterCorrection(hull[0][1],hull[1][1]);
          flipPivotGroup.position.y+=dy;extraHoverLiftY+=dy;signatureLift=extraHoverLiftY;
        }
        const cast=jellyAction;
        if(cast?.move==='read'&&cast.combat){
          if(cast.form==='robot'){
            const old=jellyReady(cast.dwell);
            const point=forgeRig.getJellyContactVertices();
            const ids=jellyPose?.probe&&jellySleeveWindow(cast.clock/jellyDuration('read','robot'))
              ?jellyCuffHullContacts(combatState,cast.side<0?point.leftLeft:point.rightRight,elapsedSec):[];
            cast.dwell=advanceJellyDwell(cast.dwell,ids,jellySenseDt);
            const now=jellyReady(cast.dwell);
            if(old!==now){
              showPilotHint(now===undefined?'前袖已脱离，连续接触重新计时':'实体前袖连续接触达标：按 T 交袖','#7be7f7');
              emitCombatHudIfChanged(true);
            }
          }else if(jellyPose?.probe&&!cast.seen.size){
            const cue=readJellyCurrent(combatState,forgeRig.getJellyContactVertices().ring,cast.yaw,jellyBeat===0);
            if(cue)cast.seen.add(cue.id);
            if(cue||jellyBeat===0)emitCombatHudIfChanged(true);
          }
        }
        if(cast?.move==='curtain'&&cast.form==='robot'&&cast.combat&&jellyPose?.continuous&&cast.linked){
          const p=forgeRig.getJellyContactVertices();
          if(!jellyCuffHullContacts(combatState,[...p.leftLeft,...p.rightRight],elapsedSec).includes(cast.lock!)){
            cast.linked=false;
            showPilotHint('来敌已经脱离前袖，换袖不追踪','#7be7f7');
          }
        }
        if(cast&&cast.combat&&jellyBeat!==null&&cast.move!=='read'){
          const p=forgeRig.getJellyContactVertices();
          if(cast.move==='brush'&&!cast.seen.size){
            const id=brushJellyBolt(combatState,p.leftLeft,simDt);
            if(id!==null){cast.seen.add(id);audio.triggerTitaniumProbePing();emitCombatHudIfChanged(true);}
          }
          if(cast.move==='curtain'&&(cast.form==='vehicle'||cast.linked)||cast.move==='cradle'||cast.move==='ladder'){
            const paths=cast.move==='ladder'?[jellyBeat===0?p.leftLeft:p.rightRight]:[p.leftLeft,p.rightRight];
            const id=resolveJellyDepth(combatState,paths,cast.move,elapsedSec,cast.lock,cast.seen);
            if(id!==null){
              cast.seen.add(id);
              const d=combatState.drones.find(q=>q.id===id);
              if(cast.move==='curtain'&&d)jellyHit={id,point:[d.x,d.y,d.z],radius:d.radius,phase:cast.clock/jellyDuration('curtain',cast.form)};
              audio.triggerHeavyImpact(.28);emitCombatHudIfChanged(true);
            }
          }
        }
      }
      if(chameleonPose){
        const support=solveChameleonFeet(chameleonPose,forgeRig.getChameleonFeet(),chameleonBias,chameleonY,chameleonAnchored);
        if(support){flipPivotGroup.position.y+=support.dy;extraHoverLiftY+=support.dy;signatureLift=extraHoverLiftY;
          chameleonBias=support.bias;chameleonY=extraHoverLiftY;}
        if(chameleonNeedle){
          const n=advanceChameleonNeedle(chameleonNeedle,simDt),hit=resolveChameleonPin(combatState,n.from,n.to,chameleonNeedle.only,elapsedSec);
          chameleonNeedleMesh.visible=hit===null&&!n.done;chameleonNeedleMesh.position.fromArray(n.to);
          chameleonNeedle=hit!==null||n.done?null:n.instance;
          if(hit!==null){audio.triggerHeavyImpact(.24);emitCombatHudIfChanged(true);}
        }
        const cast=chameleonAction;
        if(cast&&support){
          const u=cast.clock/CHAMELEON_DURATION[cast.move],paths=chameleonAnchors(forgeRig.getChameleonAnchors());
          if(cast.move==='pin'&&cast.lock!==undefined&&u>.14&&u<.53){
            const target=combatState.drones.find(d=>d.alive&&d.id===cast.lock);
            if(target)Object.assign(cast,steerChameleonNeedleAim(cast,paths.muzzle,chameleonVisorPoint(target,elapsedSec),simDt));
          }
          if(chameleonBeat){
            if(cast.move==='watch'&&cast.combat&&combatState.active){
              readChameleonTelegraph(combatState,paths.eyes);emitCombatHudIfChanged(true);
            }else if(cast.move==='tongue'&&cast.combat){
              const id=resolveChameleonTongue(combatState,forgeRig.getChameleonTipVertices(),elapsedSec,support.contacts);
              if(id!==null){const target=combatState.drones.find(x=>x.id===id);if(target)chameleonHit={id,point:[target.x,target.y,target.z],radius:target.radius};
                audio.triggerHeavyImpact(.45);emitCombatHudIfChanged(true);}
            }else if(cast.move==='snub'&&cast.combat&&resolveChameleonSnub(combatState,forgeRig.getChameleonTipVertices(),elapsedSec,cast.side,support.contacts)!==null){
              audio.triggerHeavyImpact(.27);emitCombatHudIfChanged(true);
            }else if(cast.move==='pin'&&support.contacts>=2){
              const target=cast.lock!==undefined?combatState.drones.find(d=>d.alive&&d.id===cast.lock):undefined;
              if(cast.lock===undefined||target){
                chameleonNeedle=launchChameleonNeedle(paths.muzzle,target?chameleonVisorPoint(target,elapsedSec):undefined,cast.lock);
                if(chameleonNeedle){chameleonNeedleMesh.visible=true;chameleonNeedleMesh.position.fromArray(chameleonNeedle.origin);}
                else if(cast.combat)showPilotHint('没有进入实际针口射线的目标','#65e8c7');
              }
            }
          }
          const stage=chameleonMirrorStage(cast.move,u);
          if(stage>=0&&cast.combat&&!cast.mirrorStages.has(stage)){
            const side=cast.move==='split'&&stage===0?(cast.side===1?-1:1):cast.side;
            if(redirectChameleonBolts(combatState,paths.mirror,dt,side,cast.seen,support.contacts,cast.seen.size+1).length){
              cast.mirrorStages.add(stage);emitCombatHudIfChanged(true);
            }
          }
        }
      }
      if(elephantPose){
        const support=solveElephantSupport(elephantPose,forgeRig.getElephantPads(),elephantBias,elephantAnchored,elephantFloor);
        if(support){
          flipPivotGroup.position.y+=support.dy;extraHoverLiftY+=support.dy;signatureLift=extraHoverLiftY;
          elephantFloor=extraHoverLiftY;elephantBias=support.pads;
        }
        const cast=elephantAction;
        if(cast?.combat&&combatState.active&&support){
          const move=cast.move,u=cast.clock/ELEPHANT_DURATION[move];
          const paths=elephantAnchorPaths(forgeRig.getElephantForgeAnchors(),move,cast.side);
          if(elephantBeat&&(move==='trunk'||move==='gate'||move==='hook'||move==='catch')){
            const id=resolveElephantContact(combatState,paths[0]??[],move,cast.side,actorYaw,support.contacts,cast.lock,
              move==='gate'?{vertices:forgeRig.getElephantBladeContact(),elapsedSec}:undefined);
            if(id!==null){const d=combatState.drones.find(x=>x.id===id);if(d)elephantHit={id:d.id,point:[d.x,d.y,d.z],radius:d.radius};
              audio.triggerHeavyImpact(move==='gate'?.54:.22);emitCombatHudIfChanged(true);}
          }
          if((move==='shield'&&u>=.31&&u<=.72||move==='close'&&u>=.55&&u<=.83)&&
              resolveElephantPanels(combatState,paths,dt,move==='close',cast.used,cast.received,support.contacts).length){
            audio.triggerHeavyImpact(.28);emitCombatHudIfChanged(true);
          }
        }
      }
      if(batOwnPose){
        const clear=forgeRig.getBatFloor();
        if(Number.isFinite(clear)&&clear<.58){
          const dy=.58-clear;flipPivotGroup.position.y+=dy;extraHoverLiftY+=dy;signatureLift=extraHoverLiftY;
        }
        const cast=batAction;
        if(cast?.combat&&combatState.active&&batBeat){
          const anchors=forgeRig.getBatForgeAnchors(),move=cast.move;
          if(move==='hook'||move==='membrane'||move==='rapier'||move==='orb'){
            const id=resolveBatContact(combatState,batPaths(anchors,move,cast.side),move,cast.side,cast.lock);
            if(id!==null){
              const d=combatState.drones.find(q=>q.id===id);if(d)batHit=[d.x,d.y,d.z];
              audio.triggerHeavyImpact(move==='membrane'?.56:.32);emitCombatHudIfChanged(true);
            }
          }else if(move==='earFold'){
            sampleBatEarApproach(combatState,batPaths(anchors,move,cast.side)[0]??[]);emitCombatHudIfChanged(true);
          }else if(move==='cocoon'){
            blockBatWindup(combatState,batPaths(anchors,move,cast.side),[actorLaneX,extraHoverLiftY+2.3,batTravelZ]);
            emitCombatHudIfChanged(true);
          }
        }
      }
      if(scorpionOwnPose){
        const sampled=forgeRig.getScorpionGroundPads(),form=pilotActor().form;
        const support=scorpionGroundSupport(form,sampled.pads,sampled.floor);
        if(support){flipPivotGroup.position.y+=support.dy;extraHoverLiftY+=support.dy;
          
          scorpionLastFloor=extraHoverLiftY;signatureLift=extraHoverLiftY;
          if(frameBodySignature?.kit==='b_scorpion')scorpionBias=refineScorpionPads(frameBodySignature,sampled.pads,support.dy,scorpionBias);
        }
        const cast=scorpionAction;
        if(cast&&cast.combat&&combatState.active&&(scorpionBeat||cast.move==='roof')){
          const anchors=forgeRig.getScorpionForgeAnchors();
          const path=(prefix:string,ids:number[])=>ids.flatMap(i=>{
            const v=anchors.find(a=>a.key.startsWith(prefix)&&a.key.endsWith('_'+i));return v?[v.point]:[];
          });
          let id:number|null=null;
          if(scorpionBeat&&(cast.move==='probe'||cast.move==='dropPin'||cast.move==='ratchet'||cast.move==='needleLock'||cast.move==='rebound')){
            if(cast.move!=='dropPin'||support?.ready){
              const ji=cast.side<0?0:1;
              const span=cast.move==='ratchet'?path('ScorpRotatingCrusherJaw_',[330+ji,380+ji,430+ji,476+ji]):
                path('ScorpPlasmaStinger_',[372,388,402,414,418]);
              id=resolveScorpionContact(combatState,span,cast.move,cast.side,cast.lock);
            }
          }else if(cast.move==='ventFan'&&scorpionBeat){
            scanScorpionGround(combatState,[path('ScorpHeavyStanceLeg_',[48,54,58]),path('ScorpHeavyStanceLeg_',[49,55,59])],actorYaw);
            emitCombatHudIfChanged(true);
          }else if(cast.move==='roof'&&cast.clock>=.31&&cast.clock<=.92){
            const arches=[path('ScorpRotatingCrusherJaw_',[380,430,476]),path('ScorpRotatingCrusherJaw_',[381,431,477])];
            if(blockScorpionRoof(combatState,arches,cast.seen,dt)>0)emitCombatHudIfChanged(true);
          }
          if(id!==null){
            const d=combatState.drones.find(d=>d.id===id);if(d)scorpionHit=[d.x,d.y,d.z];
            audio.triggerHeavyImpact(cast.move==='dropPin'?.54:.27);emitCombatHudIfChanged(true);
          }
        }
      }
      sharkWeirGuide.visible=false;
      if(sharkOwnPose){
        const floor=forgeRig.getSharkFloorY();
        if(Number.isFinite(floor)){
          const feet=Math.max(0,.065-floor);
          flipPivotGroup.position.y+=feet;extraHoverLiftY+=feet;signatureLift=extraHoverLiftY;
        }
        const cast=sharkAction;
        if(cast&&(sharkBeat!==null||cast.move==='weir')){
          const anchor=new Map(forgeRig.getSharkForgeAnchors().map(a=>[a.key,a.point]));
          const path=(p:string,ids:number[])=>ids.flatMap(i=>{const v=anchor.get(p+i);return v?[v]:[];});
          let id:number|null=null;
          if(cast.move==='bite'||cast.move==='scissor'||cast.move==='gauntlet'){
            const lower=path('SharkBiteJaw_',[34,69,104]),upper=path('SharkUpperMaxilla_',[174,209,244]);
            id=resolveSharkAperture(combatState,{lower,upper},cast.move);
          }else if(cast.move==='saw'){
            id=resolveSharkSawTwist(combatState,path('SharkSawCleaver_',[152,232,304,356]),cast.side);
          }else if(cast.move==='trim'){
            sharkSwim=markSharkTrim(sharkSwim);showPilotHint('鳃窗已调平 · 巡游暂用浅低姿态');
          }else if(cast.move==='weir'){
            const u=cast.clock/SHARK_DURATION.weir;
            if(u>=.35&&u<=.76){
              const lanes=[path('SharkAbyssalGillHull_',[58,82,106,130]),path('SharkAbyssalGillHull_',[59,83,107,131])];
              if(lanes.every(a=>a.length===4)){
                const attr=sharkWeirGuide.geometry.getAttribute('position');let v=0;
                for(const lane of lanes)for(let i=1;i<lane.length;i++){
                  attr.setXYZ(v++,...lane[i-1]);attr.setXYZ(v++,...lane[i]);
                }
                attr.needsUpdate=true;sharkWeirGuide.visible=lab.vfxIntensity>.03;
              }
              if(slowSharkWeirBolts(combatState,lanes,cast.seen,simDt).length)emitCombatHudIfChanged(true);
            }
          }
          if(id!==null){
            const d=combatState.drones.find(d=>d.id===id);if(d)sharkHit=[d.x,d.y,d.z];
            audio.triggerHeavyImpact(cast.move==='scissor'?.55:.33);emitCombatHudIfChanged(true);
          }
        }
      }
      if(rhinoPose){
        const ground=solveRhinoGround(rhinoPose,forgeRig.getRhinoGroundPads(),rhinoPads);
        if(ground){rhinoPads=ground.pads;flipPivotGroup.position.y+=ground.dy;extraHoverLiftY+=ground.dy;signatureLift=extraHoverLiftY;}
        const cast=rhinoAction;
        if(cast&&(rhinoBeat!==null||cast.move==='outrigger')){
          const anchor=new Map(forgeRig.getRhinoForgeAnchors().map(a=>[a.key,a.point]));
          const path=(prefix:string,ids:number[])=>ids.flatMap(id=>{const p=anchor.get(prefix+id);return p?[p]:[];});
          if(cast.move==='hook'||cast.move==='drive'||cast.move==='shunt'||cast.move==='siege'){
            const sideIndex=cast.side<0?0:1;
            const paths=cast.move==='shunt'?[path('RhinoBlastPauldron_',[64,192,368].map(i=>i+sideIndex))]:
              [path('RhinoSpiralDrillHorn_',[128,224,228]),path('RhinoSpiralDrillHorn_',[128,225,229])];
            const feet=forgeRig.getRhinoGroundPads().slice(cast.form==='robot'?2:0).map(y=>y+(ground?.dy??0));
            const supported=cast.move!=='siege'||feet.every(y=>y>=.006&&y<=.085);
            const hit=supported?resolveRhinoContact(combatState,paths,cast.move,cast.yaw+cast.steer,cast.side,cast.ids):[];
            if(hit.length){
              rhinoHits=hit.flatMap(i=>{const d=combatState.drones.find(e=>e.id===i);return d?[[d.x,d.y,d.z]]:[];});
              audio.triggerHeavyImpact(cast.move==='drive'?.59:.35);emitCombatHudIfChanged(true);
            }
          }else if(cast.move==='vulcan'&&rhinoBeat!==null){
            const sideIndex=rhinoBeat%2,side=sideIndex===0?-1:1;
            const p=path('RhinoVulcanBarrel_',[72+sideIndex,276+sideIndex]);
            if(p.length===2){
              const axis=new THREE.Vector3().fromArray(p[1]).sub(new THREE.Vector3().fromArray(p[0]));
              if(axis.lengthSq()>.3){
                axis.normalize();
                rhinoShots[rhinoBeat]={pos:new THREE.Vector3().fromArray(p[1]).addScaledVector(axis,.10),
                  velocity:axis.multiplyScalar(28.5),life:.45,side};
                rhinoHeat=rhinoHeatAction(rhinoHeat,'packet');
                audio.triggerTitaniumProbePing();
              }
            }
          }else if(cast.move==='vent'&&rhinoBeat!==null){
            rhinoHeat=rhinoHeatAction(rhinoHeat,'vent');showPilotHint('排气甲完成卸热');
          }else if(cast.move==='outrigger'&&rhinoPose.u>=.28&&rhinoPose.u<=.71){
            const grounded=forgeRig.getRhinoGroundPads().map(y=>y+(ground?.dy??0));
            if(rhinoLoadSupport(cast.form,cast.side,grounded)){
              const side=cast.side<0?0:1,armor=path('RhinoBlastPauldron_',[64,192,368].map(i=>i+side));
              if(resolveRhinoPlateLoad(combatState,armor,cast.ids,simDt)!==null)emitCombatHudIfChanged(true);
            }
          }
        }
      }
      for(let i=0;i<rhinoShots.length;i++){
        const shot=rhinoShots[i],mesh=rhinoGlowMeshes[i];
        if(!nativeRhino||!shot){mesh.visible=false;continue;}
        const time=Math.min(shot.life,simDt),previous=shot.pos.toArray();
        shot.pos.addScaledVector(shot.velocity,time);shot.life-=time;
        const hit=resolveRhinoRotorPacket(combatState,previous,shot.pos.toArray(),shot.side);
        mesh.position.copy(shot.pos);mesh.visible=hit===null&&shot.life>0;
        if(hit!==null){audio.triggerHeavyImpact(.20);emitCombatHudIfChanged(true);}
        if(!mesh.visible)rhinoShots[i]=null;
      }
      // Same-frame world-space pivots from the final meshes, not estimated weapon VFX.
      if (octopusImpact && combatState.active && pilotKit()==='m_octopus') {
        const result=resolveSignatureCombat(combatState,'m_octopus',octopusImpact,{...pilotActor(),octopusLead:signatureCast?.actor.octopusLead},forgeRig.getOctopusContactPaths(progress>=.88));
        if(result.ids.length)audio.triggerHeavyImpact(.43);
        if(octopusImpact==='T' && signatureCast?.kit==='m_octopus') {
          signatureCast.octopusSubjects=result.impact
            ? {status:'hit',points:[result.impact,...result.branchImpacts]}
            : {status:'miss',points:[]};
        }
        emitCombatHudIfChanged(true);
      }

      if(crabImpact && combatState.active && pilotKit()==='m_crab' && signatureCast?.kit==='m_crab') {
        const result=resolveSignatureCombat(combatState,'m_crab',crabImpact.slot,pilotActor(),undefined,
          {beat:crabImpact.beat,pincers:forgeRig.getCrabSiegePincers(),pads:forgeRig.getCrabRolePads(),beastTip:crabImpact.slot==='T'&&signatureCast.actor.form==='vehicle'
            ?{vertices:forgeRig.getCrabBeastTipVertices(),clock:elapsedSec}:undefined,alreadyHit:signatureCast.crabHitIds});
        if(result.ids.length) {
          audio.triggerHeavyImpact(.39);
          result.ids.forEach(id=>signatureCast?.crabHitIds?.add(id));
          if(result.impact){
            signatureCast.crabHitPoints?.push(result.impact,...result.branchImpacts);
            if(signatureCast.crabHitPhase===undefined&&activeSkillSpec)signatureCast.crabHitPhase=charSkillTimer/activeSkillSpec.durationSec;
          }
        }
        emitCombatHudIfChanged(true);
      }

      if(stegoImpact && combatState.active && pilotKit()==='j_stegosaurus' && signatureCast?.kit==='j_stegosaurus') {
        const result=resolveSignatureCombat(combatState,'j_stegosaurus',stegoImpact.slot,pilotActor(),undefined,
          undefined,{spans:forgeRig.getStegoTailSpans(),edge:forgeRig.getStegoDrawVertices(false),clock:elapsedSec,alreadyHit:signatureCast.stegoHitIds,beat:stegoImpact.beat});
        if(result.ids.length) {
          audio.triggerHeavyImpact(.42);
          result.ids.forEach(id=>signatureCast?.stegoHitIds?.add(id));
          if(result.impact){signatureCast.stegoHitPoints?.push(result.impact,...result.branchImpacts);
            if(signatureCast.stegoHitPhase===undefined&&activeSkillSpec)signatureCast.stegoHitPhase=charSkillTimer/activeSkillSpec.durationSec;}
        }
        emitCombatHudIfChanged(true);
      }

      if(nativeFalcon&&falconDeckWeight>.27){
        const result=solveFalconDock(forgeRig.getFalconDockHeights(),falconDeckWeight,falconBias);
        if(result){
          flipPivotGroup.position.y+=result.dy;extraHoverLiftY+=result.dy;signatureLift=extraHoverLiftY;
          falconBias=result.toeBias;
          if(falconDeckWeight>.95)falconDockHeight=extraHoverLiftY;
          if(result.contact&&!falconLandingContact){falconLandingContact=true;showPilotHint('双爪已稳接机坪');}
        }
      }
      falconOptics.visible=false;
      if(falconAction?.move==='survey'&&falconAction.clock>.25&&falconAction.clock<1.22){
        const anchors=new Map(forgeRig.getFalconForgeAnchors().map(a=>[a.key,a.point]));
        const l=anchors.get('FalconPeregrineHelm_44'),r=anchors.get('FalconPeregrineHelm_45');
        if(l&&r){
          const center=l.map((v,i)=>(v+r[i])*.5);
          const d=combatState.drones.find(v=>v.alive&&v.id===falconAction?.opticId);
          const yaw=falconAction.yaw+cannonYawRef.current*Math.PI/180,pitch=cannonPitchRef.current*Math.PI/180;
          const end=d?[d.x,d.y,d.z]:[center[0]+Math.sin(yaw)*Math.cos(pitch)*1.25,
            center[1]+Math.sin(pitch)*1.25,center[2]+Math.cos(yaw)*Math.cos(pitch)*1.25];
          const attr=falconOptics.geometry.getAttribute('position');
          attr.setXYZ(0,...l);attr.setXYZ(1,end[0],end[1],end[2]);attr.setXYZ(2,...r);attr.setXYZ(3,end[0],end[1],end[2]);
          attr.needsUpdate=true;falconOptics.visible=true;
          falconOptics.material.opacity=d ? .54 : .38;
        }
      }
      if(falconAction?.move==='feather'&&falconAction.hit.size===0){
        const phase=falconAction.clock/1.37;
        if(phase>=.32&&phase<=.60){
          const wrist=new Map(forgeRig.getFalconForgeAnchors().map(a=>[a.key,a.point]));
          const edge=[56,120,179].flatMap(i=>{const p=wrist.get('FalconWristPlasmaBlade_R_'+i);return p?[p]:[];});
          const id=resolveFalconWristIntercept(combatState,edge);
          if(id!==null){falconAction.hit.add(id);emitCombatHudIfChanged(true);}
        }
      }
      if(falconAction&&falconBeat!==null){
        const cast=falconAction,anchors=new Map(forgeRig.getFalconForgeAnchors().map(a=>[a.key,a.point]));
        const path=(prefix:string,steps:number[])=>steps.flatMap(step=>{const p=anchors.get(prefix+step);return p?[p]:[];});
        if(cast.move==='rake'||cast.move==='shear'){
          const side=falconBeat===0?cast.side:-cast.side;
          const paths=cast.move==='rake'?['L','R'].map(s=>path('FalconAirborneLeg_'+s+'_',[246,267,289]))
            :(side<0?[0,2]:[1,3]).map(i=>path('FalconXWingBlade_'+i+'_',[64,84,104]));
          const ids=resolveFalconPhysicalStrike(combatState,paths,cast.move,cast.hit);
          falconHits=ids.flatMap(id=>{const d=combatState.drones.find(d=>d.id===id);return d?[[d.x,d.y,d.z]]:[];});
          if(ids.length){audio.triggerHeavyImpact(.39);emitCombatHudIfChanged(true);}
        }else if(cast.move==='survey'){
          const eyes=path('FalconPeregrineHelm_',[44,45,48,49]);
          if(eyes.length===4){
            const eye=eyes.reduce<[number,number,number]>((a,p)=>[a[0]+p[0]*.25,a[1]+p[1]*.25,a[2]+p[2]*.25],[0,0,0]);
            const d=cast.locked?combatState.drones.find(d=>d.alive&&d.id===combatState.lockedTargetId):null;
            const yaw=cast.yaw+cannonYawRef.current*Math.PI/180,pitch=cannonPitchRef.current*Math.PI/180;
            const direct:[number,number,number]=d?[d.x-eye[0],d.y-eye[1],d.z-eye[2]]:
              [Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)];
            const valid=!d||Math.atan2(direct[0]*Math.cos(cast.yaw)-direct[2]*Math.sin(cast.yaw),
              direct[0]*Math.sin(cast.yaw)+direct[2]*Math.cos(cast.yaw))**2<.86**2;
            const id=valid?resolveFalconOpticSurvey(combatState,eye,direct,d?.id??null):null;
            if(id!==null){cast.opticId=id;falconMark={id,until:elapsedSec+7};emitCombatHudIfChanged(true);}
            else if(combatState.active)showPilotHint('未测到视野内目标，调整角度或换靶');
          }
        }else if(cast.move==='wake'){
          const mark=falconMark;falconMark=null;
          const id=mark&&mark.until>=elapsedSec?resolveFalconWingWake(combatState,
            [...path('FalconXWingBlade_2_',[64,104]),...path('FalconXWingBlade_3_',[64,104])],mark.id):null;
          if(id!==null)emitCombatHudIfChanged(true);
          else showPilotHint('标记目标未穿过实际翼下尾流');
        }
      }

      const crabCast=crabForgeAction;
      let crabDefenseFrame:CrabDefensiveGeometry|undefined;
      crabNativeGuide.visible=false;
      if(crabCast&&(['lure','shutter','breakwater'] as const).some(m=>m===crabCast.move)){
        const a=new Map(forgeRig.getCrabForgeAnchors().map(t=>[t.key,t.point]));
        const guide=(ends:readonly [number,number,number][],color:number)=>{
          if(ends.length!==2)return;
          const attr=crabNativeGuide.geometry.getAttribute('position');
          for(let j=0;j<3;j++){
            attr.setXYZ(j*2,ends[0][0],ends[0][1]+j*.13,ends[0][2]);
            attr.setXYZ(j*2+1,ends[1][0],ends[1][1]+j*.13,ends[1][2]);
          }
          attr.needsUpdate=true;crabNativeGuide.material.color.setHex(color);
          crabNativeGuide.visible=lab.vfxIntensity>.03;
        };
        if(crabCast.move==='lure'&&crabCast.clock>=.63&&crabCast.clock<=1.42){
          crabDefenseFrame=crabCast.defense;
          crabDefenseFrame.decoy=a.get('CrabWalkingLeg_'+(crabCast.side<0?'L':'R')+'_0_69');
          if(crabDefenseFrame.decoy){
            const decoy=crabDefenseFrame.decoy,opposite=a.get('CrabWalkingLeg_'+(crabCast.side<0?'R':'L')+'_0_69');
            if(opposite)guide([opposite,decoy],0xc6addd);
          }
        }else if(crabCast.move==='shutter'&&crabCast.clock>=.30&&crabCast.clock<=.98){
          crabDefenseFrame=crabCast.defense;
          const plates=CRAB_SHUTTER_PLATES[crabCast.form];
          crabDefenseFrame.armor=plates.flatMap(k=>{const p=a.get(k);return p?[p]:[];});
        }else if(crabCast.move==='breakwater'&&crabCast.clock>=.89&&crabCast.clock<=2.02){
          const rim=['L','R'].flatMap(side=>{const p=a.get('CrabSiegePincerJaw_'+side+'_138');return p?[p]:[];});
          const footAnchor=[...a.entries()].flatMap(([k,p])=>(k.startsWith(crabCast.form==='robot'?'CrabFortressLeg_':'CrabWalkingLeg_')?[p]:[]));
          guide(rim,0xffe0a3);
          if(resolveCrabBreakwater(combatState,rim,footAnchor,crabCast.yaw,crabCast.blocked).length){
            audio.triggerHeavyImpact(.34);emitCombatHudIfChanged(true);
          }
        }
      }
      const shutter=crabCast?.move==='shutter'&&!!crabDefenseFrame;
      if(crabShutterVisible!==shutter){crabShutterVisible=shutter;emitCombatHudIfChanged(true);}
      if(crabCast?.move==='sweep'&&crabForgeBeat===0){
        const anchors=new Map(forgeRig.getCrabForgeAnchors().map(a=>[a.key,a.point]));
        const rim=[110,126,138].flatMap(i=>{const p=anchors.get('CrabSiegePincerJaw_R_'+i);return p?[p]:[];});
        if(pushCrabWithPalm(combatState,rim,crabCast.yaw)!==null){audio.triggerHeavyImpact(.38);emitCombatHudIfChanged(true);}
      }
      if(crabCast?.move==='pins'&&(crabForgeBeat===0||crabForgeBeat===1)){
        const anchors=new Map(forgeRig.getCrabForgeAnchors().map(a=>[a.key,a.point]));
        const muzzle=anchors.get('CrabSiegePincerJaw_L_84'),axis=anchors.get('CrabPinAxis');
        const target=crabCast.locked?combatState.drones.find(d=>d.alive&&d.id===combatState.lockedTargetId):null;
        if(muzzle&&axis&&(!crabCast.locked||target)){
          const pos=new THREE.Vector3().fromArray(muzzle),dir=new THREE.Vector3().fromArray(axis).sub(pos).normalize();
          crabPins[crabForgeBeat]={pos,dir,life:.49};
          crabPinMeshes[crabForgeBeat].quaternion.setFromUnitVectors(crabShotUp,dir);
        }
      }
      for(const stage of [0,1] as const){
        const state=crabPins[stage];
        if(!state||crabCast?.move!=='pins')continue;
        const step=Math.min(simDt,.12,state.life),previous=state.pos.toArray();
        state.pos.addScaledVector(state.dir,step*(stage===0?21:18));state.life-=step;
        const hit=resolveCrabPinImpact(combatState,previous,state.pos.toArray(),stage,crabCast.primed);
        const mesh=crabPinMeshes[stage];mesh.position.copy(state.pos);
        mesh.visible=hit===null&&state.life>0;
        if(hit||state.life<=0){crabPins[stage]=null;if(hit){audio.triggerHeavyImpact(.28);emitCombatHudIfChanged(true);}}
      }
      if(octopusForgeBeat==='scrape'&&octopusForgeAction){
        const hit=resolveOctopusCupScrape(combatState,forgeRig.getOctopusForgeCups());
        if(hit){audio.triggerHeavyImpact(.24);emitCombatHudIfChanged(true);}
      } else if(octopusForgeBeat==='pressure'&&octopusForgeAction){
        const pipe=forgeRig.getOctopusPressureNozzle();
        const cast=octopusForgeAction;
        const target=cast.locked?combatState.drones.find(d=>d.alive&&d.id===combatState.lockedTargetId):null;
        if(pipe&&(!cast.locked||target)){
          octopusPipeOrigin.fromArray(pipe.origin);octopusPipeDirection.fromArray(pipe.axis);
          octopusPressureRing.quaternion.setFromUnitVectors(octopusPipeForward,octopusPipeDirection);
          octopusPressureLife=.31;
          const hit=resolveOctopusPressureCone(combatState,pipe.origin,pipe.axis);
          if(hit.length){audio.triggerHeavyImpact(.35);emitCombatHudIfChanged(true);}
        }
      }
      if(octopusForgeBeat==='sonar'&&octopusForgeAction){
        const cell=octopusSonarCell(forgeRig.getOctopusFlowSources('sonar'),octopusForgeAction.yaw);
        if(cell){
          const {origin,forward,width}=cell,vert=octopusSonarWire.geometry.getAttribute('position');
          const pos=(z:number,x:number)=>[origin[0]+forward[0]*z+forward[2]*x,
            origin[1],origin[2]+forward[2]*z-forward[0]*x] as [number,number,number];
          const ends=[pos(.7,-width),pos(.7,width),pos(5.5,width),pos(5.5,-width)];
          for(let i=0;i<4;i++){vert.setXYZ(i*2,...ends[i]);vert.setXYZ(i*2+1,...ends[(i+1)%4]);}
          vert.needsUpdate=true;octopusSonarLife=.43;
          const hit=resolveOctopusSonar(combatState,cell);
          if(hit.length){audio.triggerTitaniumProbePing();emitCombatHudIfChanged(true);}
        }
      }
      octopusSonarLife=Math.max(0,octopusSonarLife-simDt);
      octopusSonarWire.visible=octopusSonarLife>0&&lab.vfxIntensity>.03;
      octopusSonarWire.material.opacity=octopusSonarLife*.94*Math.min(1,lab.vfxIntensity);
      octopusGyreGuide.visible=false;
      if(octopusForgeAction?.move==='gyre'&&octopusForgeAction.clock>=.65&&octopusForgeAction.clock<=2.20){
        const center=octopusGyreCell(forgeRig.getOctopusFlowSources('gyre'),octopusForgeAction.yaw);
        if(center){
          octopusGyreGuide.visible=lab.vfxIntensity>.03;
          octopusGyreGuide.position.fromArray(center);
          octopusGyreGuide.rotation.y=octopusForgeAction.clock*3.0;
          for(const band of octopusGyreBands)band.material.opacity=Math.min(1,lab.vfxIntensity)*.38;
          const hit=bendOctopusGyreBolts(combatState,center,octopusForgeAction.touched,simDt);
          if(hit.length){audio.triggerTitaniumProbePing();emitCombatHudIfChanged(true);}
        }
      }
      if(octopusPressureLife>0){
        octopusPressureLife=Math.max(0,octopusPressureLife-Math.min(simDt,.12));
        const u=1-octopusPressureLife/.31,depth=.18+u*(OCTOPUS_PRESSURE_RANGE-.18);
        octopusPressureRing.visible=octopusPressureLife>0&&lab.vfxIntensity>.03;
        octopusPressureRing.position.copy(octopusPipeOrigin).addScaledVector(octopusPipeDirection,depth);
        octopusPressureRing.scale.setScalar(octopusPressureRadius(depth));
        octopusPressureRing.material.opacity=(1-u)*.63*Math.min(1,lab.vfxIntensity);
      }
      if(nativeStego&&frameBodySignature?.kit==='j_stegosaurus'&&'move' in frameBodySignature&&frameBodySignature.move==='ground'){
        const feet=[...forgeRig.getStegoFootOrigins('fore'),...forgeRig.getStegoFootOrigins('hind')];
        const correction=stegoGroundingCorrection(feet);
        flipPivotGroup.position.y+=correction;extraHoverLiftY+=correction;signatureLift=extraHoverLiftY;
      }
      if(stegoForgeAction?.move==='sheathe'||stegoForgeAction?.move==='draw'){
        const cast=stegoForgeAction,phase=cast.clock/STEGO_FORGE_DURATION[cast.move];
        const feet=()=>[...forgeRig.getStegoFootOrigins('fore'),...forgeRig.getStegoFootOrigins('hind')];
        const dy=stegoGroundingCorrection(feet());
        flipPivotGroup.position.y+=dy;extraHoverLiftY+=dy;signatureLift=extraHoverLiftY;
        const joined=stegoGripSupported(feet(),forgeRig.getStegoTachiGrip());
        if(cast.move==='sheathe'){
          const ready=joined&&phase>=STEGO_SEAT_WINDOW[0]&&phase<=STEGO_SEAT_WINDOW[1];
          if(ready&&!cast.seated)showPilotHint('双支点和真实柄位到位：现在可接 T','#fcca94');
          cast.seated=ready;
        }else if(joined&&(stegoGroundBeat==='draw-oblique'||stegoGroundBeat==='draw-axial')){
          const id=resolveStegoDraw(combatState,forgeRig.getStegoDrawVertices(true),elapsedSec,cast.hits,stegoGroundBeat);
          if(id!==null){
            cast.hits.add(id);const d=combatState.drones.find(d=>d.id===id);
            if(d&&!cast.contact)cast.contact={phase,point:[d.x,d.y,d.z]};
            audio.triggerHeavyImpact(.42);emitCombatHudIfChanged(true);
          }
        }
      }
      if(stegoForgeAction?.move==='drop'){
        const phase=stegoForgeAction.clock/STEGO_FORGE_DURATION.drop;
        // Robot can lift slightly deliberately; planted beast uses actual live toe floor.
        if(stegoForgeAction.form==='vehicle'||phase<=.20||phase>=.48){
          const feet=[...forgeRig.getStegoFootOrigins('fore'),...forgeRig.getStegoFootOrigins('hind')];
          const mix=THREE.MathUtils.smoothstep(phase,0,.15)*(1-THREE.MathUtils.smoothstep(phase,.88,1));
          const correction=stegoGroundingCorrection(feet)*mix;
          flipPivotGroup.position.y+=correction;
          extraHoverLiftY+=correction;
          signatureLift=extraHoverLiftY;
        }
      }
      if((stegoGroundBeat==='fore'||stegoGroundBeat==='hind')&&stegoForgeAction?.move==='drop'){
        const feet=forgeRig.getStegoFootOrigins(stegoGroundBeat);
        const hit=resolveStegoGroundContact(combatState,feet,stegoForgeAction.hits,stegoGroundBeat==='hind');
        hit.forEach(id=>stegoForgeAction?.hits.add(id));
        if(feet.some(p=>p[1]<=.115&&p[1]>=-.06))audio.triggerHeavyImpact(stegoGroundBeat==='fore'?.40:.29);
        if(hit.length)emitCombatHudIfChanged(true);
      }

      if(stegoGroundBeat==='blade'&&stegoForgeAction?.move==='tachi'){
        const id=resolveStegoTachi(combatState,forgeRig.getStegoTachiPath(),0);
        if(id!==null){ audio.triggerHeavyImpact(.35);emitCombatHudIfChanged(true); }
      }
      if(stegoGroundBeat==='launch'&&stegoForgeAction?.move==='rail'){
        const origin=forgeRig.getStegoForgeAnchor('rail');
        if(origin){
          const d=stegoForgeAction.locked?combatState.drones.find(d=>d.alive&&d.id===combatState.lockedTargetId):undefined;
          const yaw=stegoForgeAction.yaw+THREE.MathUtils.degToRad(cannonYawRef.current);
          const pitch=THREE.MathUtils.degToRad(cannonPitchRef.current);
          const aim=d ? new THREE.Vector3(d.x-origin[0],d.y-origin[1],d.z-origin[2])
            : new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
          spawnStegoPacket(origin,aim,false);
        }
      }
      if(stegoForgeAction?.move==='mirror' && stegoForgeAction.clock>=.36 && stegoForgeAction.clock<=.87 &&
          !stegoForgeAction.hits.size){
        const origin=forgeRig.getStegoForgeAnchor('mirror');
        const shot=origin?takeStegoMirrorBolt(combatState,origin,stegoForgeAction.yaw,dt):null;
        if(shot){
          stegoForgeAction.hits.add(shot.id);
          spawnStegoPacket(shot.origin,new THREE.Vector3().fromArray(shot.direction),true);
          audio.triggerTitaniumProbePing();emitCombatHudIfChanged(true);
        }
      }
      const buckler=stegoForgeAction?.move==='buckler' && stegoForgeAction.clock>=.23 &&
          stegoForgeAction.clock<=.72 && !stegoForgeAction.hits.size ? stegoForgeAction:null;
      if(stegoGuardVisible!==!!buckler){
        stegoGuardVisible=!!buckler;emitCombatHudIfChanged(true);
      }
      if(buckler){
        const id=absorbStegoBucklerBolt(combatState,forgeRig.getStegoBucklerSpan(),buckler.yaw,dt);
        if(id!==null){
          buckler.hits.add(id);
          stegoGuardVisible=false;audio.triggerHeavyImpact(.26);emitCombatHudIfChanged(true);
        }
      }
      stegoLatticeGuide.visible=false;
      if(stegoForgeAction?.move==='lattice'&&stegoForgeAction.clock>=.63&&stegoForgeAction.clock<=1.95){
        const triangle=projectStegoLattice(forgeRig.getStegoLatticeAnchors(),actorYaw);
        if(triangle.length===3){
          for(let edge=0;edge<3;edge++){
            stegoLatticePositions.setXYZ(edge*2,...triangle[edge]);
            stegoLatticePositions.setXYZ(edge*2+1,...triangle[(edge+1)%3]);
          }
          stegoLatticePositions.needsUpdate=true;stegoLatticeGuide.visible=true;
          resolveStegoLattice(combatState,triangle,stegoForgeAction.hits).forEach(id=>stegoForgeAction?.hits.add(id));
        }
      }
      if(stegoPacket){
        const packet=stegoPacket, dtPacket=Math.min(simDt,.12,packet.life);
        const previous=packet.head.toArray();
        packet.head.addScaledVector(packet.direction,dtPacket*(packet.reflected?21:26));
        const hit=resolveStegoPacket(combatState,previous,packet.head.toArray(),packet.reflected);
        packet.life-=dtPacket;
        stegoPacketMesh.position.copy(packet.head);
        if(hit!==null||packet.life<=0){
          stegoPacket=null;stegoPacketMesh.visible=false;
          if(hit!==null){audio.triggerHeavyImpact(.32);emitCombatHudIfChanged(true);}
        }
      }

      // 5.1 Update Scientific CAE Overlays, Laser Clipping Plane & Live Multibody Telemetry Ring Buffer
      const liveTel = forgeRig.getLiveTelemetry();
      caeRig.update(
        dt,
        elapsedSec,
        progress,
        dpDtAbs,
        actorLaneX,
        extraHoverLiftY,
        effectiveActorZ,
        liveTel.bboxMin,
        liveTel.bboxMax,
        forgeRig.getSubAssemblySamples(),
        lab,
        renderer
      );

      const clipOn = lab.caeMode === 'cad_section' || lab.clipAxis !== 'none';
      forgeRig.setMaterialOptics(lab.clearcoat, clipOn ? caeRig.clipPlane : null);
      FORGE_GLOBAL_SHADER_UNIFORMS.uClipActive.value = clipOn ? 1.0 : 0.0;
      FORGE_GLOBAL_SHADER_UNIFORMS.uClipNormal.value.copy(caeRig.clipPlane.normal);
      FORGE_GLOBAL_SHADER_UNIFORMS.uClipConstant.value = caeRig.clipPlane.constant;

      const bboxSpanX = Math.max(1.2, liveTel.bboxMax.x - liveTel.bboxMin.x);
      const bboxSpanY = Math.max(1.2, liveTel.bboxMax.y - liveTel.bboxMin.y);
      const bboxSpanZ = Math.max(1.2, liveTel.bboxMax.z - liveTel.bboxMin.z);
      const activeRingBuf =
        telemetryBufPropRef.current?.current ?? fallbackTelemetryBufRef.current;
      activeRingBuf.pushFrameSample(
        liveTel.comX,
        liveTel.comY + extraHoverLiftY,
        liveTel.comZ,
        liveTel.kineticEnergyKJ,
        liveTel.angularMomentumKNms,
        liveTel.peakStressMpa,
        clamp(rawMs, 4.0, 99.9),
        bboxSpanX,
        bboxSpanY,
        bboxSpanZ,
        dt
      );
      forgeRig.root.updateMatrixWorld(true);
      activeRingBuf.pushJointSamplesFromMatrixWorld(
        forgeRig.getSubAssemblySamples(),
        forgeRig.root.matrixWorld.elements,
        Math.abs(driveSpeedMps)
      );

      // 5A. Update Sky-Fall Supersonic Meteor Shock-Cone & Live Holographic Cannon Aim Laser/Reticle
      meteorHeroScratch.set(actorLaneX, extraHoverLiftY + 1.4, effectiveActorZ);
      aaaVfx.setSkyFallMeteorState(frameMeteorGlow > 0.02, frameMeteorGlow, meteorHeroScratch);

      const nonDefaultAim =
        Math.abs(cannonPitchRef.current - CANNON_DEFAULT_PITCH_DEG) > 0.5 ||
        Math.abs(cannonYawRef.current - CANNON_DEFAULT_YAW_DEG) > 0.5;
      const stegoAim=characterIdRef.current==='j_stegosaurus';
      const showAimSight =
        progress > 0.85 &&
        !showcaseActive &&
        !introActive &&
        (cannonBlastTimer >= 0 || aimPreviewHoldTimer > 0.01 || nonDefaultAim || stegoForgeAction?.move==='rail');
      if(nativeZhu||nativePtera||nativeAllo||nativeDilo||nativePara||nativeAnkylo||nativeSpino||nativeRaptor)aaaVfx.setCannonAimPreview(false,muzzleWorldScratch,aimTargetScratch,false);
      else if(nativeBrachio){
        const line=brachioLock?.line;
        if(line&&!brachioLine.visible){ muzzleWorldScratch.fromArray(line.origin);aimTargetScratch.fromArray(line.axis).multiplyScalar(8).add(muzzleWorldScratch); }
        aaaVfx.setCannonAimPreview(!!line&&!brachioLine.visible,muzzleWorldScratch,aimTargetScratch,false);
      }else if(nativeSky){
        const muzzle=forgeRig.getSkyDragonGeometry().mouth;
        if(muzzle&&skyAction?.move==='breath'&&skyAction.beat===0&&targetProgress===null){
          muzzleWorldScratch.fromArray(muzzle.origin);
          aimTargetScratch.fromArray(muzzle.axis).multiplyScalar(6.624).add(muzzleWorldScratch);
          aaaVfx.setCannonAimPreview(true,muzzleWorldScratch,aimTargetScratch,false);
        }else aaaVfx.setCannonAimPreview(false,muzzleWorldScratch,aimTargetScratch,false);
      }else if(nativeGrim){
        const m=forgeRig.getGrimlockGeometry().muzzle;
        if(m&&showAimSight&&grimCast?.move==='breath'&&!grimCast.fired&&targetProgress===null){
          muzzleWorldScratch.fromArray(m.origin);muzzleWorldScratch.y+=grimFrameDy;
          aimTargetScratch.fromArray(m.axis).multiplyScalar(4.9).add(muzzleWorldScratch);
          aaaVfx.setCannonAimPreview(true,muzzleWorldScratch,aimTargetScratch,false);
        }else aaaVfx.setCannonAimPreview(false,muzzleWorldScratch,aimTargetScratch,false);
      }else if(nativeSilk||nativeScorpion||nativeBat||nativeElephant||nativeChameleon||nativeJelly||(nativeTri||nativeDragon||groundedMammal||nativeCroc||nativeOp||nativeBee||nativeSuperion||nativeDev)){
        // Native F is a contact spike, not a borrowed cannon reticle or beam.
        aaaVfx.setCannonAimPreview(false,muzzleWorldScratch,aimTargetScratch,false);
      }else if(characterIdRef.current==='m_crab'){
        const anchors=new Map(forgeRig.getCrabForgeAnchors().map(a=>[a.key,a.point]));
        const muzzle=anchors.get('CrabSiegePincerJaw_L_84'),axis=anchors.get('CrabPinAxis');
        if(muzzle&&axis){
          muzzleWorldScratch.fromArray(muzzle);
          aimTargetScratch.fromArray(axis).sub(muzzleWorldScratch).normalize().multiplyScalar(8.82).add(muzzleWorldScratch);
          aaaVfx.setCannonAimPreview(true,muzzleWorldScratch,aimTargetScratch,false);
        }else aaaVfx.setCannonAimPreview(false,muzzleWorldScratch,aimTargetScratch,false);
      }else if(characterIdRef.current==='m_octopus'){
        const pipe=forgeRig.getOctopusPressureNozzle();
        if(pipe){
          muzzleWorldScratch.fromArray(pipe.origin);
          aimTargetScratch.fromArray(pipe.axis).multiplyScalar(OCTOPUS_PRESSURE_RANGE).add(muzzleWorldScratch);
          aaaVfx.setCannonAimPreview(true,muzzleWorldScratch,aimTargetScratch,false);
        }else aaaVfx.setCannonAimPreview(false,muzzleWorldScratch,aimTargetScratch,false);
      }else if(showAimSight&&stegoAim){
        const muzzle=forgeRig.getStegoForgeAnchor('rail');
        if(muzzle){
          muzzleWorldScratch.fromArray(muzzle);
          const yaw=actorYaw+THREE.MathUtils.degToRad(cannonYawRef.current);
          const pitch=THREE.MathUtils.degToRad(cannonPitchRef.current);
          const locked=stegoForgeAction?.move==='rail'&&stegoForgeAction.locked
            ? combatState.drones.find(d=>d.alive&&d.id===combatState.lockedTargetId):undefined;
          if(locked){
            aimTargetScratch.set(locked.x,locked.y,locked.z).sub(muzzleWorldScratch).clampLength(0,14.56).add(muzzleWorldScratch);
          }else aimTargetScratch.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
            .multiplyScalar(14.56).add(muzzleWorldScratch);
          aaaVfx.setCannonAimPreview(true,muzzleWorldScratch,aimTargetScratch,false);
        }else aaaVfx.setCannonAimPreview(false,muzzleWorldScratch,aimTargetScratch,false);
      }else if (showAimSight) {
        forgeRig.getIonCannonMuzzleWorld(muzzleWorldScratch);
        const aimSol = computeCannonAimSolution(
          muzzleWorldScratch.x,
          muzzleWorldScratch.y,
          muzzleWorldScratch.z,
          actorYaw,
          cannonPitchRef.current,
          cannonYawRef.current
        );
        aimTargetScratch.set(aimSol.targetPoint[0], aimSol.targetPoint[1], aimSol.targetPoint[2]);
        aaaVfx.setCannonAimPreview(true, muzzleWorldScratch, aimTargetScratch, aimSol.isAirburst);
      } else {
        aaaVfx.setCannonAimPreview(false, muzzleWorldScratch, aimTargetScratch, false);
      }

      // Separate frame scope keeps TypeScript's control-flow graph bounded. The arena
      // still receives this frame's already-settled role coordinates and draw envelopes.
      {
        const syncCombatFrame = () => {
          // 5A-2. Step & Sync Cybertronian Combat Arena (Enemy Drones, Bolts, Shields, Explosions)
          if (combatState.active) {
            stepRegionalSignatureModes(combatState, pilotKit(), pilotActor(), dt);
            if (pilotKit() === 'b_peacock' && (progress >= .25 || flightModeRef.current)) {
              combatState.signatureTactics.peacockFan = null;
            }
            const playerEvading = (nativeOp&&opAction?.move==='peel'&&opAction.elapsed/OP_TIME.peel>.12&&opAction.elapsed/OP_TIME.peel<.72)||(nativeSilk&&silkCast?.move==='change'&&silkCast.time/SILK_MOVES.change.time>.12&&silkCast.time/SILK_MOVES.change.time<.72)||!nativeStego&&!nativeCrab&&!nativeOct&&!nativeZhu&&!nativePtera&&!nativeAllo&&!nativeDilo&&!nativePara&&!nativeAnkylo&&!nativeSpino&&!nativeRaptor&&!nativeBrachio&&!nativeSky&&!nativeBat&&!nativeElephant&&!nativeChameleon&&!nativeJelly&&!nativeTri&&!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk&&(
              jumpTimer >= 0 ||
              groundSlamTimer >= 0 ||
              Math.abs(steerAngleRad) > 0.14 ||
              flightModeSurge01 > 0.72 ||
              (stegoForgeAction?.move==='vault'&&extraHoverLiftY>.50));
            const combatStep = stepCombatArena(
              combatState,
              dt,
              elapsedSec,
              actorLaneX,
              extraHoverLiftY+crabCenterShift,
              effectiveActorZ,
              playerEvading,
              stratosphereBiome.isActive(),
              actorYaw,
              truckSprintZ,
              pilotKit()==='j_stegosaurus',
              crabDefenseFrame,
              nativeOp&&progress<.25&&targetProgress===null,
              beeColliders,suBody,devBody,grimBody,silkBody,
              nativeRoo?forgeRig.getRooHull():nativeTiger?forgeRig.getTigerHull():nativePanda?forgeRig.getPandaPlayerHull():nativeChimp?forgeRig.getChimpHull():nativeZhu?zhuBody:nativePtera?pteraBody:nativeAllo?alloBody:nativeDilo?diloBody:nativePara?paraBody:nativeAnkylo?ankyloBody:nativeSpino?spinoBody:nativeRaptor?raptorBody:nativeBrachio?brachioBody:nativeSky&&frameBodySignature?.kit==='skydragon'
                ?forgeRig.getSkyDragonGeometry().hull.filter(b=>Number.isFinite(b.min[0])):undefined,
            );

            if(nativeDragon)trackDragonFlights(combatState,dt);
            if(nativeCroc)trackCrocTraffic(combatState,dt);
            if (combatStep.counterParried) {
              audio.triggerHeavyImpact(1.15);
              aaaVfx.triggerPlasmaDetonationAt(actorLaneX, extraHoverLiftY + 2.4, effectiveActorZ + 1.4, 0.95);
              if (!cameraLockTargetRef.current) {
                cameraTrauma = Math.max(cameraTrauma, 0.42);
              }
            } else if (combatStep.playerDamaged) {
              audio.triggerHeavyImpact(0.82);
              if (!groundedMammal&&!cameraLockTargetRef.current) {
                cameraTrauma = Math.max(cameraTrauma, 0.32);
              }
            } else if (combatStep.perfectDodged) {
              audio.triggerTitaniumProbePing();
            }
            combatRig.syncFromState(
              combatState,
              elapsedSec,
              actorLaneX,
              extraHoverLiftY,
              effectiveActorZ,
              camera
            );
            emitCombatHudIfChanged();
          } else {
            combatRig.syncFromState(combatState, elapsedSec, actorLaneX, 0, effectiveActorZ, camera);
          }
        };
        syncCombatFrame();
      }

      const telegraph = combatState.active && signatureCast?.slot === 'T' && charSkillTimer >= 0 && activeSkillSpec
        && charSkillTimer / activeSkillSpec.durationSec < .79 ? signatureCast : null;
      falconGuides.forEach(guide => { guide.visible = false; });
      rabbitGuide.visible = telegraph?.kit === 'b_rabbit';
      stagGuides.forEach(guide => { guide.visible = telegraph?.kit === 'b_stag'; });
      centiGuide.visible = telegraph?.kit === 'b_centipede';
      const waterLive=combatState.active&&!flightModeRef.current&&abyssalBiome.isActive()&&hydroPhysState.active;
      const oct=waterLive&&progress<.25&&pilotKit()==='m_octopus'?combatState.signatureTactics.octPull:null;
      const drawnDrones=oct?combatState.drones.filter(d=>d.alive&&oct.originDistance.has(d.id)):[];
      octMarkers.forEach((mark,i)=>{
        const drone=drawnDrones[i];
        mark.visible=!!drone;
        if(drone) {
          mark.position.set(drone.x,drone.y-.28,drone.z);
          mark.material.opacity=oct?.confirmed.has(drone.id)? .40:.16;
        }
      });
      const flightLive=combatState.active && flightModeRef.current;
      const windRail = !nativePtera&&flightLive && pilotKit()==='j_pteranodon' ?
        (telegraph?.kit==='j_pteranodon'?telegraph.regionOrigin:combatState.signatureTactics.pteraRail?.actor) : null;
      for (const gate of pteraGates) {
        gate.visible=windRail?.y!==undefined;
        if (windRail?.y!==undefined) {
          gate.position.set(windRail.x,windRail.y,windRail.z);
          gate.rotation.y=windRail.yaw;
          gate.material.opacity=telegraph?.kit==='j_pteranodon' && charSkillClimaxFired ? .32 : .13;
        }
      }
      const cloudRing = flightLive && progress<.25 && pilotKit()==='skydragon' ?
        (telegraph?.kit==='skydragon'?telegraph.regionOrigin:combatState.signatureTactics.skyCoil) : null;
      for (const ring of skyArcs) {
        ring.visible=!!cloudRing;
        if (cloudRing) {
          ring.position.set(cloudRing.x,.095,cloudRing.z);
          ring.rotation.y=cloudRing.yaw;
          ring.material.opacity=telegraph?.kit==='skydragon' ? .27 : .16;
        }
      }
      const regionalLive=combatState.active && !flightModeRef.current;
      const groundedRobot=regionalLive && progress>=.88;
      const spinoOrigin=!nativeSpino && groundedRobot && pilotKit() === 'j_spinosaurus' ?
        (telegraph?.kit === 'j_spinosaurus' ? telegraph.regionOrigin : combatState.signatureTactics.spinoOrigin?.actor) : null;
      spinoLane.visible=!!spinoOrigin;
      if (spinoOrigin) {
        spinoLane.position.set(spinoOrigin.x,.082,spinoOrigin.z);
        spinoLane.rotation.y=spinoOrigin.yaw;
        spinoLane.material.opacity=.25;
      }
      const alloPoint=!nativeAllo&&groundedRobot && pilotKit() === 'j_allosaurus' ?
        (telegraph?.kit === 'j_allosaurus' ? telegraph.regionOrigin : combatState.signatureTactics.alloPoint) : null;
      for (const guide of alloGuides) {
        guide.visible=!!alloPoint;
        if (alloPoint) {
          guide.position.set(alloPoint.x,.084,alloPoint.z);
          guide.rotation.y=alloPoint.yaw;
          guide.material.opacity=.24;
        }
      }
      const pair=!nativeDilo&&regionalLive && pilotKit() === 'j_dilophosaurus' ? dilophosaurusEndpoints(combatState) : null;
      diloLink.visible=false;
      if (pair) {
        const {a,b}=pair;
        diloAxis.set(b.x-a.x,b.y-a.y,b.z-a.z);
        const length=diloAxis.length();
        if (length>=.9 && length<=DILO_LINK_LIMIT && Math.hypot(a.x-actorLaneX,a.z-truckSprintZ)<=diloRule.range &&
            Math.hypot(b.x-actorLaneX,b.z-truckSprintZ)<=diloRule.range) {
          diloLink.visible=true;
          diloLink.position.set((a.x+b.x)*.5,(a.y+b.y)*.5,(a.z+b.z)*.5);
          diloLink.quaternion.setFromUnitVectors(upAxis,diloAxis.multiplyScalar(1/length));
          diloLink.scale.y=length;
          diloLink.material.opacity=telegraph?.kit === 'j_dilophosaurus' ? .29 : .13;
        }
      }
      const raptorPlant=regionalLive && progress < .25 && pilotKit() === 'j_velociraptor' ? combatState.signatureTactics.raptorPlant?.actor : null;
      raptorStepGuide.visible=!!raptorPlant;
      if (raptorPlant) {
        raptorStepGuide.position.set(raptorPlant.x,.077,raptorPlant.z);
        raptorStepGuide.material.opacity=.24;
      }
      for (const {sign,mesh} of raptorGuides) {
        const origin=regionalLive && progress < .25 && telegraph?.kit === 'j_velociraptor' && telegraph.raptorSign === sign
          ? telegraph.regionOrigin : null;
        mesh.visible=!!origin;
        if (origin) {
          mesh.position.set(origin.x,.075,origin.z);
          mesh.rotation.y=origin.yaw;
          mesh.material.opacity=.23;
        }
      }
      const liveParasaur=!nativePara&&regionalLive && progress >= .88 && pilotKit() === 'j_parasaurolophus';
      const tune=liveParasaur ? combatState.signatureTactics.parasaurTune : null;
      const paraOrigin=liveParasaur && telegraph?.kit === 'j_parasaurolophus' ? telegraph.regionOrigin : tune?.actor;
      for (const guide of parasaurGuides) {
        guide.visible=!!paraOrigin;
        if (paraOrigin) {
          guide.position.set(paraOrigin.x,.079,paraOrigin.z);
          guide.rotation.y=paraOrigin.yaw;
          guide.material.opacity=tune && tune.sec>7.45 ? .12 : .26;
        }
      }
      const rail=regionalLive && progress >= .88 && telegraph?.kit === 'j_brachiosaurus' ? telegraph.railFrame : null;
      brachioBeam.visible=!!rail;
      if (rail) {
        const depth=brachioRule.range-3;
        brachioDir.set(...rail.delta).normalize();
        brachioBeam.position.set(...rail.start).addScaledVector(brachioDir,3+depth*.5);
        brachioBeam.quaternion.setFromUnitVectors(upAxis,brachioDir);
        brachioBeam.scale.y=depth;
        brachioBeam.material.opacity=charSkillClimaxFired ? .40 : .14;
      }
      const liveButterfly = combatState.active && pilotKit() === 'i_butterfly' && flightModeRef.current;
      const butterflyOrigin = !liveButterfly ? null : telegraph?.kit === 'i_butterfly'
        ? telegraph.regionOrigin : combatState.signatureTactics.butterflySeed?.actor;
      for (const guide of butterflyGuides) {
        guide.visible = !!butterflyOrigin;
        if (butterflyOrigin) {
          guide.position.set(butterflyOrigin.x,.08,butterflyOrigin.z);
          guide.rotation.y=butterflyOrigin.yaw;
          guide.material.opacity=.23;
        }
      }
      const liveAnkylo = !nativeAnkylo && combatState.active && pilotKit() === 'j_ankylosaurus' && !flightModeRef.current;
      const ankyloPoint = !liveAnkylo ? null : telegraph?.kit === 'j_ankylosaurus'
        ? telegraph.regionOrigin : combatState.signatureTactics.ankyloPoint;
      ankyloGuide.visible = !!ankyloPoint;
      if (ankyloPoint) {
        ankyloGuide.position.set(ankyloPoint.x,.075,ankyloPoint.z);
        ankyloGuide.material.opacity=.23;
      }
      for (const guide of mantaGuides) {
        guide.visible = telegraph?.kit === 'm_mantaray' && !flightModeRef.current && abyssalBiome.isActive();
      }
      const cranePoint = telegraph?.kit === 'b_crane' ? telegraph.cameraTarget
        : combatState.active && pilotKit() === 'b_crane' ? combatState.signatureTactics.craneAnchor : null;
      craneGuide.visible = !!cranePoint;
      if (cranePoint) {
        craneGuide.position.set(cranePoint.x, Math.max(.07, cranePoint.y - .6), cranePoint.z);
        craneGuide.material.opacity = .35;
      }
      saberGuides.forEach(({lead, mesh}) => {
        mesh.visible = telegraph?.kit === 'b_sabertooth' && telegraph.saberLead === lead;
      });
      if (telegraph && allFinisherGuides.some(guide => guide.visible)) {
        const u = charSkillTimer / (activeSkillSpec?.durationSec || 1);
        const opacity = .28 * smoothstep(0, .2, u) * (1 - smoothstep(.65, .79, u));
        for (const guide of allFinisherGuides) {
          if (!guide.visible) continue;
          const origin = telegraph.kit === 'm_mantaray' ? telegraph.regionOrigin ?? telegraph.actor : telegraph.actor;
          guide.position.set(origin.x, .07, origin.z);
          guide.rotation.y = origin.yaw;
          guide.material.opacity = opacity;
        }
      }
      const liveFan = combatState.active && pilotKit() === 'b_peacock' ? combatState.signatureTactics.peacockFan : null;
      const castFan = telegraph?.kit === 'b_peacock' ? telegraph : null;
      for (const {bank,guide} of peacockBanks) {
        const lit = castFan?.peacockBanks?.includes(bank) ?? liveFan?.charged.has(bank);
        guide.visible = castFan ? !!lit : !!liveFan;
        if (guide.visible) {
          guide.position.set(castFan?.actor.x ?? actorLaneX, .075, castFan?.actor.z ?? truckSprintZ);
          guide.rotation.y = castFan?.actor.yaw ?? liveFan?.yaw ?? actorYaw;
          guide.material.opacity = lit ? .22 : .08;
        }
      }
      const web = combatState.active ? combatState.signatureWeb : null;
      webLane.visible = !!web;
      if (web) {
        const spec = getSignatureRule('spider', web.slot);
        webLane.scale.set(spec.width * 2, spec.range, 1);
        webLane.rotation.set(-Math.PI / 2, 0, web.actor.yaw);
        webLane.position.set(web.actor.x + Math.sin(web.actor.yaw) * spec.range / 2,
          .035, web.actor.z + Math.cos(web.actor.yaw) * spec.range / 2);
        webLane.material.opacity = Math.min(.19, web.sec * .3);
      }

      // 5B. Sample Live Blade Root & Tip Endpoints into Dynamic Energon Ribbon Trail
      if (swordActive || swordTrailFade > 0.005) {
        forgeRig.getSwordBladeEndpoints(curBladeRoot, curBladeTip);
        if (!trailPrimed) {
          for (let s = 0; s < SWORD_TRAIL_SAMPLES; s++) {
            trailRootHistory[s].copy(curBladeRoot);
            trailTipHistory[s].copy(curBladeTip);
          }
          trailPrimed = true;
        } else {
          for (let s = SWORD_TRAIL_SAMPLES - 1; s >= 1; s--) {
            trailRootHistory[s].copy(trailRootHistory[s - 1]);
            trailTipHistory[s].copy(trailTipHistory[s - 1]);
          }
          trailRootHistory[0].copy(curBladeRoot);
          trailTipHistory[0].copy(curBladeTip);
        }

        for (let s = 0; s < SWORD_TRAIL_SAMPLES; s++) {
          const rPt = trailRootHistory[s];
          const tPt = trailTipHistory[s];
          const o = s * 6;
          swordTrailPositions[o] = rPt.x;
          swordTrailPositions[o + 1] = rPt.y;
          swordTrailPositions[o + 2] = rPt.z;
          swordTrailPositions[o + 3] = tPt.x;
          swordTrailPositions[o + 4] = tPt.y;
          swordTrailPositions[o + 5] = tPt.z;
        }
        swordTrailPosAttr.needsUpdate = true;

        if (swordActive) {
          swordTrailFade = Math.min(1.0, Math.sin(Math.PI * swordSlashPhase) * 1.45);
        } else {
          swordTrailFade = Math.max(0.0, swordTrailFade - dt * 4.2);
        }
        swordTrailMesh.visible = swordTrailFade > 0.008;
        swordTrailMat.uniforms.uTrailOpacity.value = swordTrailFade * 0.92;
      } else {
        swordTrailMesh.visible = false;
      }

      // 5C. Update Supersonic Ground Shockwave Torus & Tectonic Fissure Decal
      if (groundShockwaveTimer >= 0) {
        groundShockwaveTimer += dt;
        const uSw = groundShockwaveTimer / GROUND_SHOCKWAVE_DUR;
        if (uSw >= 1.0) {
          groundShockwaveTimer = -1;
          shockwaveTorusMesh.visible = false;
        } else {
          const easeOut = 1 - Math.pow(1 - uSw, 2.2);
          shockwaveTorusMesh.scale.set(0.55 + easeOut * 7.6, 0.55 + easeOut * 7.6, 1.0);
          shockwaveTorusMat.opacity = (1 - uSw) * 0.78;
        }
      }

      if (fissureGlowTimer >= 0) {
        fissureGlowTimer += dt;
        const uFis = fissureGlowTimer / FISSURE_GLOW_DUR;
        if (uFis >= 1.0) {
          fissureGlowTimer = -1;
          fissureDecalMesh.visible = false;
        } else {
          const expand = smoothstep(0, 0.14, uFis);
          fissureDecalMesh.scale.setScalar(0.45 + expand * 0.85);
          fissureMat.opacity = Math.pow(1 - uFis, 1.35) * 0.92;
        }
      }

      // 5D. Update Twin Dorsal Jetpack Mach-Diamond Cones locked to 3D Nozzles
      if (frameJetpackBoost > 0.015 && progress > 0.65) {
        forgeRig.getJetpackNozzlesWorld(nozzleWorldL, nozzleWorldR);
        const flicker = 0.86 + 0.28 * Math.sin(elapsedSec * 58.0);
        const plumeLen = frameJetpackBoost * flicker;
        jetPlumeL.visible = true;
        jetPlumeR.visible = true;
        jetPlumeL.position.copy(nozzleWorldL);
        jetPlumeR.position.copy(nozzleWorldR);
        jetPlumeL.rotation.y = actorYaw - 0.08;
        jetPlumeR.rotation.y = actorYaw + 0.08;
        jetPlumeL.scale.set(0.85 + frameJetpackBoost * 0.35, plumeLen, 0.85 + frameJetpackBoost * 0.35);
        jetPlumeR.scale.set(0.85 + frameJetpackBoost * 0.35, plumeLen, 0.85 + frameJetpackBoost * 0.35);
      } else {
        jetPlumeL.visible = false;
        jetPlumeR.visible = false;
      }

      // 5E. Update AAA 5-Layer Hyper-Plasma Matrix Obliterator Beam & Anti-Whiteout Optical Guard!
      forgeRig.getMatrixCoreWorld(matrixWorldScratch);
      if(nativeOp&&frameBodySignature?.kit==='optimus'){
        const p=frameBodySignature,u=opAction?opAction.elapsed/OP_TIME[opAction.move]:0;
        const matrix=opAction?.move==='clearance';
        // Keep the core charging before the directed release; both beam paths use
        // the strike envelope, so windup and recovery cannot fire an idle beam.
        frameMatrixOverload=matrix ? (p.matrixCharge??0)*smoothstep(.59,.65,u)*(1-smoothstep(.76,.84,u)) : 0;
        if(matrix&&u>=.63&&u<=.80){
          frameSkillBeamIntensity=Math.sin(Math.PI*(u-.63)/.17);
          frameSkillBeamOrigin='chest_core';frameSkillBeamPitchRad=0;
          frameBeamPrimaryHex='#8ce8ff';frameBeamSecondaryHex='#ffb85e';
        }
        const charge=matrix?p.matrixCharge??0:p.cannonCharge??0;
        const emitter=forgeRig.getOptimusRoadGeometry().emitter;
        muzzleWorldScratch.copy(matrixWorldScratch);
        if(!matrix&&emitter)muzzleWorldScratch.fromArray(emitter.origin);
        aaaVfx.setChargeState(charge>.02,charge,muzzleWorldScratch,actorYaw,opAction?.move==='packet');
      }
      matrixCoreLight.position.set(
        matrixWorldScratch.x,
        matrixWorldScratch.y,
        matrixWorldScratch.z + 0.28
      );
      matrixCoreLight.intensity = Math.min(
        4.2,
        (progress < 0.12 ? 0.0 : 0.4 + smoothstep(0.68, 0.88, progress) * 2.4) +
          frameMatrixOverload * 2.2
      );

      const eyeIgnition = smoothstep(0.87, 0.97, progress);
      commanderOpticLight.position.set(
        actorLaneX,
        extraHoverLiftY + 5.71 - frameSlamCrouch * 0.92,
        effectiveActorZ + 0.48
      );
      commanderOpticLight.intensity = eyeIgnition * 0.95;

      const activeBeamActorsX = actorLaneX + frameSkillLateralX;
      const activeBeamYaw = actorYaw + frameRigYawRad;
      const sinBeamYaw = Math.sin(activeBeamYaw);
      const cosBeamYaw = Math.cos(activeBeamYaw);
      const resolveCharacterWeaponOrStingerMuzzle = (originKind: SkillBeamOriginKind) => {
        if (originKind === 'overhead_stinger') {
          skillBeamOriginScratch.set(
            activeBeamActorsX + sinBeamYaw * 0.92,
            extraHoverLiftY + 5.14 - frameSlamCrouch * 0.55,
            effectiveActorZ + cosBeamYaw * 0.92
          );
        } else if (originKind === 'head_roar') {
          skillBeamOriginScratch.set(
            activeBeamActorsX + sinBeamYaw * 0.62,
            extraHoverLiftY + 4.92 - frameSlamCrouch * 0.55,
            effectiveActorZ + cosBeamYaw * 0.62
          );
        } else if (originKind === 'chest_core') {
          skillBeamOriginScratch.copy(matrixWorldScratch);
        } else {
          forgeRig.getIonCannonMuzzleWorld(skillBeamOriginScratch);
        }
      };

      matrixBeamGroup.visible = false;
      // The Optimus finisher's terminal scorch is the hit climax, so it only
      // blooms once the matrix strike has actually connected.
      const beamTerminalBloom = nativeOp ? opFinisherConnected : true;
      if (frameSkillBeamIntensity > 0.015) {
        resolveCharacterWeaponOrStingerMuzzle(frameSkillBeamOrigin);
        aaaVfx.setHyperBeamState(
          true,
          frameSkillBeamIntensity,
          skillBeamOriginScratch,
          activeBeamYaw,
          frameSkillBeamPitchRad,
          frameBeamPrimaryHex,
          frameBeamSecondaryHex,
          nativeOp?18:undefined,
          beamTerminalBloom
        );
      } else {
        aaaVfx.setHyperBeamState(
          frameMatrixOverload > 0.015,
          frameMatrixOverload,
          matrixWorldScratch,
          nativeOp ? actorYaw : actorYaw - 0.04,
          nativeOp ? 0 : -0.32,
          frameBeamPrimaryHex,
          frameBeamSecondaryHex,
          nativeOp?18:undefined,
          beamTerminalBloom
        );
      }
      aaaVfx.update(dt, elapsedSec, camera);

      // 5F. Sync 3D Procedural Skill Construct & Optimus Sakuga VFX Suite!
      const drawConstruct = frameConstructActive && (bodyConstruct || progress > .72);
      if (bodyImpact) {
        if (!reducedMotion.matches) {
          sakugaImpactTimer = .075;
          if (lab.hitstopEnabled) hitstopTimer = Math.max(hitstopTimer, .035);
          if (!userOrbiting) cameraTrauma = Math.max(cameraTrauma, .32);
        }
        if (nativeGrim || nativeAllo) {
          const x = actorLaneX + Math.sin(actorYaw)*2.7, z = effectiveActorZ + Math.cos(actorYaw)*2.7;
          aaaVfx.triggerPlasmaDetonationAt(x, .25, z, .72);
          spawnShockRing(x, .12, z, true);
        }
      }
      if (drawConstruct) {
        if (nativeOp && !opHit) {
          optimusSakugaScratch.groundChasmProgress01 = 0;
          optimusSakugaScratch.dimensionalXRiftProgress01 = 0;
        }
        forgeRig.getSwordBladeEndpoints(curBladeRoot, curBladeTip);
        resolveCharacterWeaponOrStingerMuzzle(
          activeSkillSpec?.beamOrigin ?? frameSkillBeamOrigin
        );
        constructInputScratch.active = true;
        constructInputScratch.mode = frameConstructMode;
        constructInputScratch.u01 = frameConstructU;
        constructInputScratch.actorX = activeBeamActorsX;
        constructInputScratch.actorY = extraHoverLiftY;
        constructInputScratch.actorZ = effectiveActorZ;
        constructInputScratch.actorYawRad = activeBeamYaw;
        constructInputScratch.primaryHex = frameConstructPrimHex;
        constructInputScratch.secondaryHex = frameConstructSecHex;
        constructInputScratch.optimusSakuga = optimusSakugaScratch.active
          ? optimusSakugaScratch
          : null;
        skillConstructVfx.syncFrame(constructInputScratch, elapsedSec);
      } else {
        constructInputScratch.active = false;
        constructInputScratch.optimusSakuga = null;
        skillConstructVfx.syncFrame(constructInputScratch, elapsedSec);
      }

      // 5G. Zero-React-Render Anime Sakuga Speed-Lines (`集中线`) & Climax Impact Frame Directing!
      sakugaImpactTimer = Math.max(0, sakugaImpactTimer - dt);
      duoContact01 = stepDuoContactEnvelope(duoContact01, dt);
      const isDuoActor = nativeOp || nativeSilk;
      // The duo's focus lines exist only inside a confirmed contact envelope.
      // A whiffed beat leaves the envelope at zero, so the screen stays clean.
      const duoBlitzEnv = isDuoActor
        ? duoFocusLineAlpha(duoContact01, 1, reducedMotion.matches)
        : 0.0;
      const skillBlitzEnv =
        drawConstruct && !isDuoActor && !reducedMotion.matches
          ? Math.sin(Math.PI * clamp01((frameConstructU - 0.12) / 0.78))
          : 0.0;
      const meleeBlitzEnv = meleeComboTimer >= 0 ? 0.55 : 0.0;
      const slamDiveEnv = activeSlamU > 0.36 && activeSlamU < 0.74 ? 0.75 : 0.0;
      const flutter = 0.78 + 0.22 * Math.sin(elapsedSec * 62.0);
      const targetSpeedAlpha =
        clamp01(
          Math.max(
            skillBlitzEnv * 0.42,
            meleeBlitzEnv * 0.28,
            slamDiveEnv * 0.36,
            isDuoActor ? duoBlitzEnv : smoothedMotionBlurStrength * (isSoftwareGl ? 0.38 : 0.22)
          )
        ) *
        flutter *
        clamp01(lab.vfxIntensity);
      if (
        sakugaSpeedLinesRef.current &&
        Math.abs(targetSpeedAlpha - lastSakugaSpeedAlpha) > 0.006
      ) {
        lastSakugaSpeedAlpha = targetSpeedAlpha;
        sakugaSpeedLinesRef.current.style.opacity = targetSpeedAlpha.toFixed(3);
      }
      const targetImpactAlpha =
        sakugaImpactTimer > 0.001
          ? clamp01(sakugaImpactTimer / 0.075) * 0.34 * clamp01(lab.vfxIntensity)
          : 0.0;
      if (
        sakugaImpactFlashRef.current &&
        Math.abs(targetImpactAlpha - lastSakugaImpactAlpha) > 0.006
      ) {
        lastSakugaImpactAlpha = targetImpactAlpha;
        sakugaImpactFlashRef.current.style.opacity = targetImpactAlpha.toFixed(3);
      }

      const vfxAuditNow = aaaVfx.getAuditSnapshot();
      const isBallisticDischargeActive =
        cannonBlastTimer >= 0 ||
        jetpackBarrageTimer >= 0 ||
        matrixOverloadTimer >= 0 ||
        frameMatrixOverload > 0.02 ||
        frameSkillBeamIntensity > 0.02 ||
        vfxAuditNow.hyperBeamActive ||
        vfxAuditNow.activeRailSlugs > 0 ||
        vfxAuditNow.activeDetonations > 0;
      if (isBallisticDischargeActive) {
        // Dynamic Anti-Whiteout Optical Clamp: prevents additive beam/salvo/detonation stacking from washing out the screen!
        renderer.toneMappingExposure = Math.min(lab.exposure, 0.84);
        if (bloomPass) {
          bloomPass.strength = Math.min(lab.bloomStrength, 0.20);
          bloomPass.threshold = Math.max(lab.bloomThreshold, 1.26);
        }
        if (imaxOpticsPass) {
          imaxOpticsPass.uniforms.uAnamorphicStreak.value = Math.min(lab.anamorphicStreak, 0.20);
        }
      }

      const opticFlareStrength =
        opticGlintTimer > 0 ? Math.sin(Math.PI * clamp01(opticGlintTimer / 0.65)) * 0.56 : 0;
      const flareAlpha = Math.min(0.24, Math.max(frameMatrixOverload * 0.20, opticFlareStrength));
      if (flareAlpha > 0.015) {
        anamorphicMesh.visible = true;
        if (frameMatrixOverload >= opticFlareStrength) {
          anamorphicMesh.position.set(
            matrixWorldScratch.x,
            matrixWorldScratch.y,
            matrixWorldScratch.z + 0.34
          );
          anamorphicMesh.scale.set(
            0.55 + frameMatrixOverload * 0.38,
            0.42 + frameMatrixOverload * 0.22,
            1
          );
        } else {
          anamorphicMesh.position.set(
            actorLaneX,
            extraHoverLiftY + 5.66 - frameSlamCrouch * 0.92,
            truckSprintZ + 0.46
          );
          anamorphicMesh.scale.set(0.58, 0.42, 1);
        }
        anamorphicMesh.quaternion.copy(camera.quaternion);
        anamorphicMat.opacity = flareAlpha;
      } else {
        anamorphicMesh.visible = false;
      }

      // 6A. Simulate Wave-1 Pressurized Steam & Smokestack Exhaust Puffs
      camQuatScratch.copy(camera.quaternion);
      let anySteam = false;
      for (let i = 0; i < STEAM_PUFF_COUNT; i++) {
        let life = steamLife[i];
        if (life <= 0) continue;
        life -= dt;
        steamLife[i] = life;
        anySteam = true;
        if (life <= 0) {
          steamMesh.setMatrixAt(i, zeroMat);
          continue;
        }
        const i3 = i * 3;
        steamPos[i3] += steamVel[i3] * dt;
        steamPos[i3 + 1] += steamVel[i3 + 1] * dt;
        steamPos[i3 + 2] += (steamVel[i3 + 2] - driveSpeedMps * 0.25) * dt;
        steamVel[i3] *= 1 - 2.2 * dt;

        const lifeFrac = clamp01(life / Math.max(0.1, steamMaxLife[i]));
        const puffScale = (0.42 + (1 - lifeFrac) * 1.45) * Math.sin(Math.PI * lifeFrac);
        dummyPos.set(steamPos[i3], steamPos[i3 + 1], steamPos[i3 + 2]);
        dummyScale.setScalar(Math.max(0.01, puffScale));
        dummyMat.compose(dummyPos, camQuatScratch, dummyScale);
        steamMesh.setMatrixAt(i, dummyMat);
      }
      if (anySteam) {
        steamMesh.instanceMatrix.needsUpdate = true;
      }

      // 6B. Simulate Elastic Ground Welding Sparks
      let anySpark = false;
      for (let i = 0; i < FORGE_SPARK_COUNT; i++) {
        let life = sparkLife[i];
        if (life <= 0) continue;
        life -= dt;
        sparkLife[i] = life;
        anySpark = true;
        if (life <= 0) {
          sparkMesh.setMatrixAt(i, zeroMat);
          continue;
        }
        const i3 = i * 3;
        let vx = sparkVel[i3];
        let vy = sparkVel[i3 + 1] - 16.0 * dt;
        let vz = sparkVel[i3 + 2] - driveSpeedMps * 0.35 * dt;
        let px = sparkPos[i3] + vx * dt;
        let py = sparkPos[i3 + 1] + vy * dt;
        let pz = sparkPos[i3 + 2] + vz * dt;
        if (py <= 0.015 && vy < 0) {
          py = 0.015;
          vy = -vy * 0.46;
          vx *= 0.78;
          vz *= 0.78;
        }
        sparkPos[i3] = px;
        sparkPos[i3 + 1] = py;
        sparkPos[i3 + 2] = pz;
        sparkVel[i3] = vx;
        sparkVel[i3 + 1] = vy;
        sparkVel[i3 + 2] = vz;

        const spd = Math.hypot(vx, vy, vz) || 1;
        velDir.set(vx / spd, vy / spd, vz / spd);
        dummyQuat.setFromUnitVectors(upVec, velDir);
        dummyPos.set(px, py, pz);
        dummyScale.set(0.65, clamp(spd * 1.65, 1.2, 8.5), 0.65);
        dummyMat.compose(dummyPos, dummyQuat, dummyScale);
        sparkMesh.setMatrixAt(i, dummyMat);
      }
      if (anySpark) {
        sparkMesh.instanceMatrix.needsUpdate = true;
      }

      // 7. Cinema Camera Framing + `cameraLockTarget` Center-of-Mass Auto-Lock & Shake Cancellation!
      actorAnchor.updateMatrixWorld(true);
      lockedComWorldScratch.set(liveTel.comX, liveTel.comY, liveTel.comZ);
      forgeRig.root.localToWorld(lockedComWorldScratch);
      lockedComWorldScratch.y = clamp(lockedComWorldScratch.y, 0.85, 22.0);

      const isTransformingNow =
        targetProgress !== null ||
        (progress > 0.004 && progress < 0.996 && Math.abs(progress - prevProgress) > 0.00005);
      const isSkillOrStuntActiveNow =
        jumpTimer >= 0 ||
        groundSlamTimer >= 0 ||
        meleeComboTimer >= 0 ||
        cannonBlastTimer >= 0 ||
        jetpackBarrageTimer >= 0 ||
        matrixOverloadTimer >= 0 ||
        charSkillTimer >= 0 ||
        swordActive;
      const isCoMCameraLockEngaged =
        cameraLockTargetRef.current &&
        !((octopusBattleCastActive||crabBattleCastActive||stegoBattleCastActive)&&userOrbiting) &&
        !introActive &&
        !showcaseActive &&
        (isTransformingNow || isSkillOrStuntActiveNow);

      if (isCoMCameraLockEngaged) {
        // Cancel ALL motion-induced camera trauma, shake & FOV whip when `cameraLockTarget` is active!
        cameraTrauma = 0.0;
        frameCombatFovKick = 0.0;
      } else {
        cameraTrauma = Math.max(0, cameraTrauma - dt * 1.9);
      }
      const shake = isCoMCameraLockEngaged
        ? 0.0
        : cameraTrauma * cameraTrauma * 0.11 * lab.cameraShakeScale;
      lastCameraShakeMagnitude = shake;
      let desiredFov = 42;
      let desiredRoll = 0;

      finisherCameraWeight = 0;
      finisherCameraKit = null;
      let octopusCameraDistance=0;
      let sharkOwnsCamera=false,sharkCameraDistance=0;
      if(nativeShark&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive){
        const bound=forgeRig.getSharkForgeAnchors().map(a=>a.point);
        for(const x of [liveTel.bboxMin.x-.37,liveTel.bboxMax.x+.37])
          for(const y of [liveTel.bboxMin.y-.26,liveTel.bboxMax.y+.26])
            for(const z of [liveTel.bboxMin.z-.47,liveTel.bboxMax.z+.47])
              bound.push(forgeRig.root.localToWorld(new THREE.Vector3(x,y,z)).toArray());
        const phase=sharkAction?.move==='scissor'?sharkAction.clock/SHARK_DURATION.scissor:undefined;
        const args={heading:actorYaw,aspect:camera.aspect,phase,side:sharkAction?.side,reduced:reducedMotion.matches};
        const precise=forgeRig.getSharkSupportPoints(sharkWaterSupportDirections(args));
        const shot=sampleSharkWaterCamera({...args,center:lockedComWorldScratch.toArray(),anchors:bound,hit:sharkHit,precise});
        if(shot){
          camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraWeight=shot.weight;finisherCameraKit=shot.weight>0?'b_shark':null;
          sharkOwnsCamera=true;sharkCameraDistance=camera.position.distanceTo(controls.target)+.1;
        }
      }
      let silkOwnsCamera=false,silkCameraDistance=0;
      if(nativeSilk&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive&&targetProgress===null){
        const c=silkCast?.move==='nip'?silkCast:undefined,phase=c?c.time/SILK_MOVES.nip.time:undefined;
        const args={yaw:actorYaw,aspect:camera.aspect,form:(pilotActor().form==='robot'?'robot':'beast') as SilkForm,phase,side:c?.side,reduced:reducedMotion.matches};
        const points=forgeRig.getSpiderSilkProjection(spiderSilkCameraDirections(args));
        const d=silkHit?combatState.drones.find(d=>d.id===silkHit?.id&&d.alive):undefined;
        const shot=sampleSpiderSilkCamera({...args,points,hit:d?{center:[d.x,d.y,d.z],radius:d.radius}:silkHit});
        if(shot){
          camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraWeight=shot.weight;finisherCameraKit=shot.weight>0?'spider':null;
          silkOwnsCamera=true;silkCameraDistance=camera.position.distanceTo(controls.target)+.1;
        }
      }
      let grimOwnsCamera=false,grimCameraDistance=0;
      if(nativeGrim&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive&&targetProgress===null){
        const c=grimCast?.move==='crush'?grimCast:undefined,phase=c?c.time/GRIM_ACTIONS.crush.duration:undefined;
        const args={yaw:actorYaw,aspect:camera.aspect,form:(pilotActor().form==='robot'?'robot':'beast') as GrimForm,phase,side:c?.side,reduced:reducedMotion.matches};
        const points=forgeRig.getGrimlockProjection(grimlockCameraDirections(args));
        const d=grimHit?combatState.drones.find(d=>d.id===grimHit?.id&&d.alive):undefined;
        const hit=d?{center:[d.x,d.y,d.z] as GrimPoint,radius:d.radius}:grimHit;
        const shot=sampleGrimlockCamera({...args,points,hit});
        if(shot){
          camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraWeight=shot.weight;finisherCameraKit=shot.weight>0?'grimlock':null;
          grimOwnsCamera=true;grimCameraDistance=camera.position.distanceTo(controls.target)+.1;
        }
      }
      let devOwnsCamera=false,devCameraDistance=0;
      if(nativeDev&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive&&targetProgress===null){
        const c=devCast?.move==='press'?devCast:undefined,phase=c?c.time/DEV_TUNE.press.duration:undefined;
        const args={yaw:actorYaw,aspect:camera.aspect,form:pilotActor().form,link:devLink,phase,side:c?.side,reduced:reducedMotion.matches};
        const points=forgeRig.getDevastatorProjection(devastatorToolDirections(args));
        const d=devHit?combatState.drones.find(d=>d.id===devHit?.id&&d.alive):undefined;
        const hit=d?{center:[d.x,d.y,d.z] as DevPoint,radius:d.radius}:devHit;
        const shot=sampleDevastatorToolCamera({...args,points,hit});
        if(shot){camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraWeight=shot.weight;finisherCameraKit=shot.weight>0?'devastator':null;devOwnsCamera=true;devCameraDistance=camera.position.distanceTo(controls.target)+.1;}
      }
      let superionOwnsCamera=false,suCameraDistance=0;
      if(nativeSuperion&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive&&targetProgress===null){
        const c=suCast?.move==='pass'?suCast:undefined,phase=c?c.time/SUPERION_TIMES.pass.duration:undefined;
        const params={yaw:actorYaw,aspect:camera.aspect,form:pilotActor().form,phase,side:c?.side,reduced:reducedMotion.matches};
        const points=forgeRig.getSuperionProjection(superionCameraDirections(params));
        const d=suHit?combatState.drones.find(d=>d.id===suHit?.id&&d.alive):undefined;
        const hit=d?{point:[d.x,d.y,d.z] as SuperionPoint,radius:d.radius}:suHit;
        const shot=sampleSuperionCamera({...params,points,hit});
        if(shot){camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraWeight=shot.weight;finisherCameraKit=shot.weight>0?'superion':null;
          superionOwnsCamera=true;suCameraDistance=camera.position.distanceTo(controls.target)+.1;}
      }
      let beeOwnsCamera=false,beeDistance=0;
      if(nativeBee&&!stratosphereBiome.isActive()&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive&&targetProgress===null){
        const c=beeAttack?.move==='cross'?beeAttack:undefined;
        const args={yaw:actorYaw,aspect:camera.aspect,phase:c?c.time/BEE_TIMES.cross:undefined,
          side:c?(-c.lead as BeeSide):undefined,reduced:reducedMotion.matches};
        const stable=!beeAttack&&Math.abs(beeDriver.speed)+Math.abs(beeDriver.lateral)<.026;
        const key=stable?[actorLaneX,beeY,beeLaneZ,actorYaw,progress,camera.aspect].map(v=>v.toFixed(3)).join(':'):'';
        const points=stable&&beeCamMemo?.key===key&&elapsedSec<=beeCamMemo.at+.12?beeCamMemo.points:
          forgeRig.getBeeProjection(beeScoutCameraDirections(args));
        if(stable&&(!beeCamMemo||beeCamMemo.key!==key||elapsedSec>beeCamMemo.at+.12))beeCamMemo={key,at:elapsedSec,points};
        if(!stable)beeCamMemo=undefined;
        const d=beeImpact?combatState.drones.find(d=>d.id===beeImpact?.id&&d.alive):undefined;
        const shot=sampleBeeScoutCamera({...args,points,impact:d?[d.x,d.y,d.z]:beeImpact?.point,impactRadius:beeImpact?.radius});
        if(shot){
          camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraWeight=shot.weight;finisherCameraKit=shot.weight>0?'bumblebee':null;beeOwnsCamera=true;
          beeDistance=camera.position.distanceTo(controls.target)+.1;
        }
      }
      let opOwnsCamera=false,opCameraDistance=0;
      if(nativeOp&&!stratosphereBiome.isActive()&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive&&targetProgress===null){
        const c=opAction??undefined;
        const args={yaw:actorYaw,aspect:camera.aspect,move:c?.move,finisher:c?.move==='clearance',phase:c?c.elapsed/OP_TIME[c.move]:undefined,reduced:reducedMotion.matches};
        const stationary=!opAction&&Math.abs(opDrive.speed)<.025;
        const key=stationary?[actorLaneX,opZ,opY,actorYaw,progress,camera.aspect].map(v=>v.toFixed(3)).join(':'):'';
        const points=stationary&&opFrameCache?.key===key&&opFrameCache.until>=elapsedSec?opFrameCache.points:
          forgeRig.getOptimusRoadProjection(optimusRoadCameraDirections(args));
        if(stationary&&(!opFrameCache||opFrameCache.key!==key||opFrameCache.until<elapsedSec))
          opFrameCache={key,points,until:elapsedSec+.12};
        if(!stationary)opFrameCache=null;
        const target=opHit?combatState.drones.find(d=>d.alive&&d.id===opHit?.id):undefined;
        const shot=sampleOptimusRoadCamera({...args,points,impact:target?[target.x,target.y,target.z]:opHit?.point,impactRadius:opHit?.radius});
        if(shot){
          camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraWeight=shot.weight;finisherCameraKit=shot.weight>0?'optimus':null;opOwnsCamera=true;
          opCameraDistance=camera.position.distanceTo(controls.target)+.1;
        }
      }
      const rooShot=nativeRoo?chooseRooShot():null;
      const rooOwnsCamera=!!rooShot;
      let rooDistance=0;
      if(rooShot){
        camera.position.fromArray(rooShot.position);controls.target.fromArray(rooShot.target);desiredFov=rooShot.fov;desiredRoll=0;
        finisherCameraWeight=rooShot.weight;finisherCameraKit=rooShot.weight>0?'b_kangaroo':null;
        rooDistance=camera.position.distanceTo(controls.target)+.1;
      }
      const tigerShot=nativeTiger?chooseTigerShot():null;
      const tigerOwnsCamera=!!tigerShot;
      let tigerDistance=0;
      if(tigerShot){
        camera.position.fromArray(tigerShot.position);controls.target.fromArray(tigerShot.target);desiredFov=tigerShot.fov;desiredRoll=0;
        finisherCameraWeight=tigerShot.weight;finisherCameraKit=tigerShot.weight>0?'b_tiger':null;
        tigerDistance=camera.position.distanceTo(controls.target)+.1;
      }
      const pandaShot=nativePanda?choosePandaShot():null;
      const pandaOwnsCamera=!!pandaShot;
      let pandaDistance=0;
      if(pandaShot){
        camera.position.fromArray(pandaShot.position);controls.target.fromArray(pandaShot.target);desiredFov=pandaShot.fov;desiredRoll=0;
        finisherCameraWeight=pandaShot.weight;finisherCameraKit=pandaShot.weight>0?'b_panda':null;
        pandaDistance=camera.position.distanceTo(controls.target)+.1;
      }
      let chimpOwnsCamera=false,chimpCameraDistance=0;
      if(nativeChimp&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive){
        const c=chimpHit&&chimpAction?.move==='return'?chimpAction:undefined;
        const args={form:c?.form??(progress<.50?'vehicle':'robot'),yaw:actorYaw,aspect:camera.aspect,side:c?.side??chimpSide,
          phase:c?c.clock/CHIMP_TIME.return:undefined,confirmed:c?chimpHit?.phase:undefined,reduced:reducedMotion.matches};
        const target=c?combatState.drones.find(d=>d.alive&&d.id===chimpHit?.id):undefined;
        const view=chimpPortrait({...args,points:forgeRig.getChimpProjection(chimpPortraitAxes(args)),
          impact:target?[target.x,target.y,target.z]:c?chimpHit?.point:undefined,radius:c?chimpHit?.radius:undefined});
        if(view){
          camera.position.fromArray(view.position);controls.target.fromArray(view.target);desiredFov=view.fov;desiredRoll=0;
          finisherCameraWeight=view.weight;finisherCameraKit=view.weight>0?'b_chimp':null;
          chimpOwnsCamera=true;chimpCameraDistance=camera.position.distanceTo(controls.target)+.1;
        }
      }
      let crocOwnsCamera=false,crocCameraDistance=0;
      if(nativeCroc&&!stratosphereBiome.isActive()&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive){
        const c=crocAction?.move==='press'&&crocHit?crocAction:undefined;
        const args={yaw:actorYaw,aspect:camera.aspect,phase:c?c.clock/CROC_DURATION.press:undefined,hitPhase:c?crocHit?.phase:undefined,side:c?.side,reduced:reducedMotion.matches};
        const points=forgeRig.getCrocProjection(crocCameraDirections(args));
        const target=crocHit?combatState.drones.find(d=>d.alive&&d.id===crocHit?.id):undefined;
        const shot=sampleCrocCamera({...args,points,impact:target?[target.x,target.y,target.z]:crocHit?.point,impactRadius:crocHit?.radius});
        if(shot){
          camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraWeight=shot.weight;finisherCameraKit=shot.weight>0?'b_crocodile':null;crocOwnsCamera=true;
          crocCameraDistance=camera.position.distanceTo(controls.target)+.1;
        }
      }
      let dragonOwnsCamera=false,dragonCameraDistance=0;
      if(nativeDragon&&stratosphereBiome.isActive()&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive){
        const c=dragonAction?.move==='basket'?dragonAction:undefined;
        const args={yaw:actorYaw,aspect:camera.aspect,phase:c?c.clock/DRAGON_DURATION.basket:undefined,side:c?.side,reduced:reducedMotion.matches};
        const points=forgeRig.getDragonProjection(dragonCameraDirections(args)),target=dragonHit?combatState.drones.find(d=>d.alive&&d.id===dragonHit?.id):undefined;
        const shot=sampleDragonCamera({...args,points,impact:target?[target.x,target.y,target.z]:dragonHit?.point,impactRadius:dragonHit?.radius});
        if(shot){
          camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraWeight=shot.weight;finisherCameraKit=shot.weight>0?'i_dragonfly':null;dragonOwnsCamera=true;
          dragonCameraDistance=camera.position.distanceTo(controls.target)+.1;
        }
      }
      let triOwnsCamera=false,triCameraDistance=0;
      if(nativeTri&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive){
        const t=triAction?.move==='brow'&&triHit?triAction:undefined;
        const args={yaw:actorYaw,aspect:camera.aspect,phase:t?t.clock/TRI_DURATION.brow:undefined,hitPhase:t?triHit?.phase:undefined,side:t?.side,reduced:reducedMotion.matches};
        const points=forgeRig.getTriProjection(triGateDirections(args)),subject=triHit?combatState.drones.find(d=>d.alive&&d.id===triHit?.id):undefined;
        const shot=sampleTriGateCamera({...args,points,impact:subject?[subject.x,subject.y,subject.z]:triHit?.point,impactRadius:triHit?.radius});
        if(shot){
          camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraKit=shot.weight>0?'j_triceratops':null;finisherCameraWeight=shot.weight;
          triOwnsCamera=true;triCameraDistance=camera.position.distanceTo(controls.target)+.1;
        }
      }
      let jellyOwnsCamera=false,jellyCameraDistance=0;
      if(nativeJelly&&abyssalBiome.isActive()&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive){
        const active=jellyAction?.move==='curtain'?jellyAction:undefined;
        const args={yaw:actorYaw,aspect:camera.aspect,phase:active&&jellyHit?active.clock/jellyDuration('curtain',active.form):undefined,
          side:active?.side,hitPhase:jellyHit?.phase,reduced:reducedMotion.matches};
        const points=forgeRig.getJellyHullProjection(jellyShotDirections(args));
        const target=jellyHit?combatState.drones.find(d=>d.alive&&d.id===jellyHit?.id):undefined;
        const shot=sampleJellyCurtainCamera({...args,points,impact:target?[target.x,target.y,target.z]:jellyHit?.point,impactRadius:jellyHit?.radius});
        if(shot){
          camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraWeight=shot.weight;finisherCameraKit=shot.weight>0?'m_jellyfish':null;
          jellyOwnsCamera=true;jellyCameraDistance=camera.position.distanceTo(controls.target)+.1;
        }
      }
      let chameleonOwnsCamera=false,chameleonCameraDistance=0;
      if(nativeChameleon&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive){
        const phase=chameleonAction?.move==='tongue'?chameleonAction.clock/CHAMELEON_DURATION.tongue:undefined;
        const args={yaw:actorYaw,aspect:camera.aspect,phase,side:chameleonAction?.move==='tongue'?chameleonAction.side:undefined,reduced:reducedMotion.matches};
        const points=forgeRig.getChameleonHullProjection(chameleonShotDirections(args));
        const target=chameleonHit?combatState.drones.find(d=>d.id===chameleonHit?.id&&d.alive):undefined;
        const impact:ChameleonPoint|undefined=target?[target.x,target.y,target.z]:chameleonHit?.point;
        const shot=sampleChameleonTongueCamera({...args,points,impact,impactRadius:chameleonHit?.radius});
        if(shot){
          camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraWeight=shot.weight;finisherCameraKit=shot.weight>0?'b_chameleon':null;
          chameleonOwnsCamera=true;chameleonCameraDistance=camera.position.distanceTo(controls.target)+.10;
        }
      }
      let elephantOwnsCamera=false,elephantCameraDistance=0;
      if(nativeElephant&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive){
        const phase=elephantAction?.move==='gate'?elephantAction.clock/ELEPHANT_DURATION.gate:undefined;
        const args={yaw:actorYaw,aspect:camera.aspect,phase,side:elephantAction?.move==='gate'?elephantAction.side:undefined,reduced:reducedMotion.matches};
        const points=forgeRig.getElephantSupportPoints(elephantGateDirections(args));
        const tracked=elephantHit?combatState.drones.find(d=>d.id===elephantHit?.id&&d.alive):undefined;
        const impact:ElephantPoint|undefined=tracked?[tracked.x,tracked.y,tracked.z]:elephantHit?.point;
        const shot=sampleElephantGateCamera({...args,points,impact,impactRadius:elephantHit?.radius});
        if(shot){
          camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraWeight=shot.weight;finisherCameraKit=shot.weight>0?'b_elephant':null;
          elephantOwnsCamera=true;elephantCameraDistance=camera.position.distanceTo(controls.target)+.10;
        }
      }
      let batOwnsCamera=false,batCameraDistance=0;
      if(nativeBat&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive){
        const bounds=forgeRig.getBatForgeAnchors().map(a=>a.point);
        for(const x of [liveTel.bboxMin.x-.39,liveTel.bboxMax.x+.39])
          for(const y of [liveTel.bboxMin.y-.33,liveTel.bboxMax.y+.33])
            for(const z of [liveTel.bboxMin.z-.38,liveTel.bboxMax.z+.38])
              bounds.push(forgeRig.root.localToWorld(new THREE.Vector3(x,y,z)).toArray());
        const args={yaw:actorYaw,aspect:camera.aspect,side:batAction?.move==='membrane'?batAction.side:undefined,
          phase:batAction?.move==='membrane'?batAction.clock/BAT_DURATION.membrane:undefined,reduced:reducedMotion.matches};
        const support=forgeRig.getBatSupportPoints(batMembraneSupport(args));
        const shot=sampleBatMembraneCamera({...args,center:lockedComWorldScratch.toArray(),bounds,support,impact:batHit});
        if(shot){
          camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraWeight=shot.weight;finisherCameraKit=shot.weight>0?'b_bat':null;
          batOwnsCamera=true;batCameraDistance=camera.position.distanceTo(controls.target)+.1;
        }
      }
      let scorpionOwnsCamera=false,scorpionCameraDistance=0;
      if(nativeScorpion&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive){
        const bounds=forgeRig.getScorpionForgeAnchors().map(a=>a.point);
        for(const x of [liveTel.bboxMin.x-.49,liveTel.bboxMax.x+.49])
          for(const y of [liveTel.bboxMin.y-.27,liveTel.bboxMax.y+.27])
            for(const z of [liveTel.bboxMin.z-.47,liveTel.bboxMax.z+.47])
              bounds.push(forgeRig.root.localToWorld(new THREE.Vector3(x,y,z)).toArray());
        const phase=scorpionAction?.move==='dropPin'?scorpionAction.clock/SCORPION_DURATION.dropPin:undefined;
        const args={yaw:actorYaw,aspect:camera.aspect,phase,side:scorpionAction?.move==='dropPin'?-1 as const:undefined,reduced:reducedMotion.matches};
        const support=forgeRig.getScorpionSupportPoints(scorpionSupportDirections(args));
        const shot=sampleScorpionGroundCamera({...args,center:lockedComWorldScratch.toArray(),bounds,support,impact:scorpionHit});
        if(shot){
          camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraWeight=shot.weight;finisherCameraKit=shot.weight>0?'b_scorpion':null;
          scorpionOwnsCamera=true;scorpionCameraDistance=camera.position.distanceTo(controls.target)+.1;
        }
      }
      let rhinoOwnsCamera=false,rhinoCameraDistance=0;
      if(nativeRhino&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive){
        const bound=forgeRig.getRhinoForgeAnchors().map(a=>a.point);
        for(const x of [liveTel.bboxMin.x-.33,liveTel.bboxMax.x+.33])
          for(const y of [liveTel.bboxMin.y-.24,liveTel.bboxMax.y+.24])
            for(const z of [liveTel.bboxMin.z-.39,liveTel.bboxMax.z+.39])
              bound.push(forgeRig.root.localToWorld(new THREE.Vector3(x,y,z)).toArray());
        const phase=rhinoAction?.move==='drive'?rhinoAction.clock/RHINO_MOVE_DURATION.drive:undefined;
        const shot=sampleRhinoGroundCamera({center:lockedComWorldScratch.toArray(),points:bound,impacts:rhinoHits,
          yaw:actorYaw,aspect:camera.aspect,phase,reduced:reducedMotion.matches});
        if(shot){
          camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraWeight=shot.weight;finisherCameraKit=shot.weight>0?'b_rhino':null;
          rhinoOwnsCamera=true;rhinoCameraDistance=camera.position.distanceTo(controls.target)+.1;
        }
      }
      let falconOwnsCamera=false,falconCameraDistance=0;
      if(nativeFalcon&&cameraPreset==='hero_low'&&!userOrbiting&&!introActive&&!showcaseActive){
        const anchors=forgeRig.getFalconForgeAnchors().map(a=>a.point);
        for(const x of [liveTel.bboxMin.x-.43,liveTel.bboxMax.x+.43])
          for(const y of [liveTel.bboxMin.y-.31,liveTel.bboxMax.y+.31])
            for(const z of [liveTel.bboxMin.z-.48,liveTel.bboxMax.z+.48])
              anchors.push(forgeRig.root.localToWorld(new THREE.Vector3(x,y,z)).toArray());
        const phase=falconAction?.move==='shear'?falconAction.clock/2.22:undefined;
        const shot=sampleFalconContactCamera({point:lockedComWorldScratch.toArray(),yaw:actorYaw,aspect:camera.aspect,
          form:progress<.25?'vehicle':'robot',phase,anchors,hits:falconHits,reduced:reducedMotion.matches});
        if(shot){
          camera.position.fromArray(shot.position);controls.target.fromArray(shot.target);desiredFov=shot.fov;desiredRoll=0;
          finisherCameraWeight=shot.weight;finisherCameraKit=shot.weight>0?'cyber_falcon':null;
          falconOwnsCamera=true;falconCameraDistance=camera.position.distanceTo(controls.target)+.1;
        }
      }
      let octopusOwnsCamera=false;
      // One automatic camera owner. The same safe base serves R, idle and T recovery.
      // Manual orbit and explicitly selected alternate camera presets keep priority.
      if (combatState.active && pilotKit()==='m_octopus' && cameraPreset==='hero_low' &&
          !userOrbiting && !introActive && !showcaseActive) {
        const actor=pilotActor();
        const octopusT=octopusBattleCastActive && signatureCast?.kit==='m_octopus' &&
          signatureCast.slot==='T' && activeSkillSpec && charSkillTimer>=0 && frameBodySignature &&
          !reducedMotion.matches ? signatureCast : null;
        if (canOctopusBattleArticulate(actor)) {
          const cameraInput={actor:octopusT?{...actor,octopusLead:octopusT.actor.octopusLead}:actor,mantle:lockedComWorldScratch.toArray(),paths:forgeRig.getOctopusContactPaths(true),
            aspect:camera.aspect,reducedMotion:reducedMotion.matches,bounds:forgeRig.getOctopusBodyBounds()};
          const neutral=sampleOctopusContactCamera(0,{
            ...cameraInput,subjects:{status:'miss',points:[]},framing:'neutral',
          });
          const subjects:OctopusCameraSubjects=octopusT?.octopusSubjects ?? {status:'miss',points:[]};
          const shot=octopusT && activeSkillSpec ? sampleOctopusContactCamera(
            charSkillTimer/activeSkillSpec.durationSec,{...cameraInput,subjects}) : null;
          if(neutral) {
            const basePosition=neutral.position;
            const baseTarget=neutral.target;
            const baseFov=neutral.fov;
            const mixed=shot ? blendOctopusCameraPose(basePosition,baseTarget,baseFov,shot)
              : {position:basePosition,target:baseTarget,fov:baseFov};
            camera.position.fromArray(mixed.position);
            controls.target.fromArray(mixed.target);
            desiredFov=mixed.fov;
            desiredRoll=0;
            finisherCameraWeight=shot?.weight??0;
            finisherCameraKit=finisherCameraWeight>0?'m_octopus':null;
            octopusCameraDistance=camera.position.distanceTo(controls.target)+.1;
            octopusOwnsCamera=true;
          }
        }
      }

      let crabOwnsCamera=false;
      let crabCameraDistance=0;
      if(combatState.active && pilotKit()==='m_crab' && cameraPreset==='hero_low' &&
          !userOrbiting&&!introActive&&!showcaseActive) {
        const cast=crabBattleCastActive && signatureCast?.kit==='m_crab' &&
          signatureCast.slot==='T' && activeSkillSpec && charSkillTimer>=0 && frameBodySignature
          ? signatureCast:null;
        const shot=sampleCrabSiegeCamera({actor:pilotActor(),pincers:forgeRig.getCrabSiegePincers(),bounds:forgeRig.getCrabRoleBounds(),
          aspect:camera.aspect,reducedMotion:reducedMotion.matches,hits:cast?.crabHitPoints,hitPhase:cast?.crabHitPhase,
          phase:cast&&activeSkillSpec?charSkillTimer/activeSkillSpec.durationSec:undefined});
        if(shot) {
          camera.position.fromArray(shot.position);
          controls.target.fromArray(shot.target);
          desiredFov=shot.fov;
          desiredRoll=0;
          finisherCameraWeight=shot.weight;
          finisherCameraKit=shot.weight>0?'m_crab':null;
          crabCameraDistance=camera.position.distanceTo(controls.target)+.1;
          crabOwnsCamera=true;
        }
      }
      let stegoOwnsCamera=false;
      let stegoCameraDistance=0;
      if(combatState.active && pilotKit()==='j_stegosaurus' && cameraPreset==='hero_low' &&
          !userOrbiting&&!introActive&&!showcaseActive) {
        const cast=stegoBattleCastActive && signatureCast?.kit==='j_stegosaurus' &&
          signatureCast.slot==='T' && activeSkillSpec && charSkillTimer>=0 && frameBodySignature
          ? signatureCast:null;
        const cut=stegoForgeAction?.move==='draw'?stegoForgeAction:null;
        const actor=pilotActor(),stage=cut?.contact?cut.clock/STEGO_FORGE_DURATION.draw:cast&&activeSkillSpec?charSkillTimer/activeSkillSpec.durationSec:undefined;
        const hitPhase=cut?.contact?.phase??cast?.stegoHitPhase;
        const edge=hitPhase!==undefined&&camera.aspect<=.78&&!reducedMotion.matches?forgeRig.getStegoHullProjection([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]):[];
        const box=new THREE.Box3();
        edge.forEach(v=>box.expandByPoint(new THREE.Vector3(...v)));
        const body:[number,number,number][]=[];
        if(!box.isEmpty())for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])body.push([x,y,z]);
        const shot=hitPhase===undefined||!body.length?null:sampleStegoSweepCamera({actor,spans:forgeRig.getStegoTailSpans(),body,
          aspect:camera.aspect,reducedMotion:reducedMotion.matches,hits:cut?.contact?[cut.contact.point]:cast?.stegoHitPoints,
          phase:stage,hitOnly:true,hitPhase});
        if(shot&&shot.weight>0) {
          camera.position.fromArray(shot.position);
          controls.target.fromArray(shot.target);
          desiredFov=shot.fov;
          desiredRoll=0;
          finisherCameraWeight=shot.weight;
          finisherCameraKit=shot.weight>0?'j_stegosaurus':null;
          stegoCameraDistance=camera.position.distanceTo(controls.target)+.1;
          stegoOwnsCamera=true;
        }
      }
      if (falconOwnsCamera||rhinoOwnsCamera||sharkOwnsCamera||scorpionOwnsCamera||batOwnsCamera||elephantOwnsCamera||chameleonOwnsCamera||jellyOwnsCamera||dragonOwnsCamera||rooOwnsCamera||tigerOwnsCamera||pandaOwnsCamera||chimpOwnsCamera||crocOwnsCamera||opOwnsCamera||beeOwnsCamera||superionOwnsCamera||devOwnsCamera||grimOwnsCamera||silkOwnsCamera||triOwnsCamera||octopusOwnsCamera||crabOwnsCamera||stegoOwnsCamera) {
        // A dedicated body/contact camera already authored this frame.
      } else if (showcaseActive && showcaseCameraShot) {
        controls.target.set(
          showcaseCameraShot.target[0],
          showcaseCameraShot.target[1],
          showcaseCameraShot.target[2]
        );
        camera.position.set(
          showcaseCameraShot.pos[0] + Math.cos(elapsedSec * 53.0) * shake * 0.5,
          Math.max(0.34, showcaseCameraShot.pos[1] + Math.sin(elapsedSec * 47.0) * shake),
          showcaseCameraShot.pos[2]
        );
        desiredFov = showcaseCameraShot.fov;
        desiredRoll = showcaseCameraShot.rollRad;
      } else if (introActive) {
        if (introElapsed < INTRO_SPRINT_SEC) {
          // Cut 1: Asphalt-skimming wide tracking shot
          const u = clamp01(introElapsed / INTRO_SPRINT_SEC);
          const ease = smoothstep(0, 1, u);
          controls.target.set(0, 0.95 + ease * 0.25, truckSprintZ * 0.72 + 1.2);
          camera.position.set(
            2.65 - ease * 0.55,
            0.52 + ease * 0.34,
            5.85 - ease * 0.85
          );
          desiredFov = 50 - ease * 6;
          desiredRoll = -0.038 * (1 - ease);
        } else if (introElapsed < INTRO_BRAKE_SEC) {
          // Cut 2: Low side-quarter braking whip-pan framing sparks & steam
          const u = clamp01((introElapsed - INTRO_SPRINT_SEC) / (INTRO_BRAKE_SEC - INTRO_SPRINT_SEC));
          const ease = smoothstep(0, 1, u);
          controls.target.set(0, 1.25 + ease * 0.55, truckSprintZ * 0.5);
          camera.position.set(
            4.85 - ease * 0.95,
            0.88 + ease * 0.52,
            5.45 + ease * 1.45
          );
          desiredFov = 44;
          desiredRoll = 0.025 * (1 - ease);
        } else if (introElapsed < INTRO_ASCEND_SEC) {
          // Cut 3: 360° ascending orbital bullet-time sweep
          const uT = clamp01((introElapsed - INTRO_BRAKE_SEC) / (INTRO_ASCEND_SEC - INTRO_BRAKE_SEC));
          const sweepAng = 0.75 - Math.sin(Math.PI * uT) * 1.18 - uT * 0.22;
          const dist = 7.45 + uT * 3.85;
          controls.target.set(0, lockedComWorldScratch.y, 0.1 * (1 - uT));
          camera.position.set(
            Math.sin(sweepAng) * dist + 1.8 * uT,
            1.15 + uT * 0.82,
            Math.cos(sweepAng) * dist
          );
          desiredFov = 42;
          desiredRoll = -0.015 * Math.sin(Math.PI * uT);
        } else {
          // Cut 4: Heroic low-angle commander reveal settle
          const u4 = clamp01((introElapsed - INTRO_ASCEND_SEC) / (INTRO_TOTAL_SEC - INTRO_ASCEND_SEC));
          const heroShot = evaluateForgeCameraShot('hero_low', 1.0, elapsedSec, 0, 0, 0);
          controls.target.x = THREE.MathUtils.damp(controls.target.x, heroShot.target[0], 7.5, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, heroShot.target[1], 7.5, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, heroShot.target[2], 7.5, dt);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, heroShot.pos[0], 6.5, dt);
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            heroShot.pos[1] - (1 - u4) * 0.35,
            6.5,
            dt
          );
          camera.position.z = THREE.MathUtils.damp(camera.position.z, heroShot.pos[2], 6.5, dt);
          desiredFov = 42;
          desiredRoll = 0;
        }
      } else if (
        isCoMCameraLockEngaged &&
        (cannonBlastTimer >= 0 ||
          jetpackBarrageTimer >= 0 ||
          matrixOverloadTimer >= 0 ||
          charSkillTimer >= 0)
      ) {
        // Locked Center-of-Mass 3/4 Lateral-Flank Combat Camera (100% Zero Shake & Zero Lens Whiteout!)
        const lockMode =
          charSkillTimer >= 0 && activeSkillSpec !== null
            ? activeSkillSpec.cameraLock
            : 'flank_ballistic_wide';
        evaluateLockedCombatCameraShotInPlace(
          lockMode,
          lockedComWorldScratch.x,
          lockedComWorldScratch.z,
          Math.max(0, lockedComWorldScratch.y - 2.65),
          cannonPitchRef.current,
          lockedCamScratch
        );
        if (optimusSakugaScratch.active && optimusSakugaScratch.lightWingsIntensity01 > 0.05) {
          lockedCamScratch.pos[2] += 3.2 * optimusSakugaScratch.lightWingsIntensity01;
          lockedCamScratch.pos[1] += 1.1 * optimusSakugaScratch.lightWingsIntensity01;
          lockedCamScratch.target[1] = lockedComWorldScratch.y + 0.55;
        }
        desiredFov = lockedCamScratch.fov;
        desiredRoll = 0;
        // Anchor target strictly onto live character Center-of-Mass (with subtle lateral safe-frame shift)
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          lockedComWorldScratch.x,
          12.0,
          dt
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          lockedComWorldScratch.y,
          12.0,
          dt
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          lockedComWorldScratch.z + (lockMode === 'flank_ballistic_wide' ? 1.45 : 0.0),
          12.0,
          dt
        );
        camera.position.x = THREE.MathUtils.damp(camera.position.x, lockedCamScratch.pos[0], 10.5, dt);
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          Math.max(0.55, lockedCamScratch.pos[1]),
          10.5,
          dt
        );
        camera.position.z = THREE.MathUtils.damp(camera.position.z, lockedCamScratch.pos[2], 10.5, dt);
      } else if (!userOrbiting && activeSlamU >= 0) {
        if (isCoMCameraLockEngaged) {
          // CoM-locked orbital slam tracking without shake!
          desiredFov = 45;
          desiredRoll = 0;
          controls.target.x = THREE.MathUtils.damp(controls.target.x, lockedComWorldScratch.x, 14.0, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, lockedComWorldScratch.y, 14.0, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, lockedComWorldScratch.z, 14.0, dt);
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            lockedComWorldScratch.x + 6.45,
            10.5,
            dt
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            Math.max(1.35, lockedComWorldScratch.y * 0.56 + 1.55),
            10.5,
            dt
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            lockedComWorldScratch.z + 12.2,
            10.5,
            dt
          );
        } else {
          const baseHeroShot = evaluateForgeCameraShot(
            'hero_low',
            progress,
            elapsedSec,
            actorLaneX,
            truckSprintZ,
            actorYaw
          );
          const gsNow = computeGroundSlamKinematics(activeSlamU);
          const skyShot = evaluateSkySlamCameraShot(
            baseHeroShot,
            gsNow,
            activeSlamU,
            actorLaneX,
            truckSprintZ
          );
          desiredFov = skyShot.fov + frameCombatFovKick * 0.45;
          desiredRoll = skyShot.rollRad;
          controls.target.x = THREE.MathUtils.damp(controls.target.x, skyShot.target[0], 12.0, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, skyShot.target[1], 12.0, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, skyShot.target[2], 12.0, dt);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, skyShot.pos[0], 11.0, dt);
          camera.position.y =
            THREE.MathUtils.damp(camera.position.y, skyShot.pos[1], 11.5, dt) +
            Math.sin(elapsedSec * 52.0) * shake;
          camera.position.z = THREE.MathUtils.damp(camera.position.z, skyShot.pos[2], 11.0, dt);
        }
      } else if (!userOrbiting || isCoMCameraLockEngaged) {
        const isStaticCamStill =
          isStaticAnomalyCharacter(characterIdRef.current) &&
          !flightModeRef.current &&
          cameraPreset !== 'bullet_time_orbit';
        const shot = evaluateForgeCameraShot(
          cameraPreset,
          progress,
          isStaticCamStill ? 0 : elapsedSec,
          actorLaneX,
          truckSprintZ + frameCombatSlideZ * 0.35,
          isStaticCamStill ? 0 : extraHoverLiftY
        );
        const skyAimFactor = clamp01((cannonPitchRef.current - 5) / 40);
        const altFramingBlend = 1.0 - smoothstep(0.0, 0.55, progress);
        const cid = characterIdRef.current;
        const isStaticMonolith = isStaticAnomalyCharacter(cid);
        const isToweringAlt =
          isStaticMonolith ||
          cid === 'j_brachiosaurus' ||
          cid === 'j_spinosaurus' ||
          cid === 'j_parasaurolophus' ||
          cid === 'b_crane' ||
          cid === 'b_stag' ||
          cid === 'i_butterfly';
        const isWideOrLongAlt =
          isToweringAlt ||
          cid === 'skydragon' ||
          cid === 'superion' ||
          cid === 'grimlock' ||
          cid === 'devastator' ||
          cid === 'cyber_falcon' ||
          cid === 'j_pteranodon' ||
          cid === 'b_bat' ||
          cid === 'b_owl' ||
          cid === 'b_whale' ||
          cid === 'b_shark' ||
          cid === 'b_elephant' ||
          cid === 'b_cheetah' ||
          cid === 'b_chimp' ||
          cid === 'b_crocodile' ||
          cid === 'b_kangaroo' ||
          cid === 'b_chameleon' ||
          cid === 'b_peacock' ||
          cid === 'b_centipede' ||
          cid === 'b_cobra' ||
          cid === 'spider' ||
          cid === 'b_scorpion' ||
          cid === 'i_dragonfly' ||
          cid === 'i_hornet';
        const altPullZ =
          (isStaticMonolith
            ? 3.2
            : isWideOrLongAlt
              ? 2.15
              : cid !== 'optimus' && cid !== 'bumblebee'
                ? 0.95
                : 0.0) *
            altFramingBlend +
          (isStaticMonolith ? 0.65 : 0.0);
        const altLiftTargetY =
          (isStaticMonolith ? 1.15 : isToweringAlt ? 0.95 : isWideOrLongAlt ? 0.35 : 0.0) *
          altFramingBlend;

        desiredFov =
          shot.fov +
          (isCoMCameraLockEngaged ? 0 : frameSlamCrouch * 3.5 + frameCombatFovKick) +
          skyAimFactor * 5.5;
        desiredRoll = isCoMCameraLockEngaged ? 0 : shot.rollRad - turn * 0.025;

        // Safe-Viewport Asymmetric Frustum Framing (prevents HUD head-decapitation & right Lab Drawer overlap!)
        let safePullZ = 0;
        let safeLiftY = 0;
        let safeShiftX = 0;
        const isCloseupShot =
          cameraPreset === 'battlemask_closeup' || cameraPreset === 'matrix_closeup';
        if (lab.safeViewportAutoFit && !isCloseupShot) {
          if (hudMarginSampleCountdown <= 0) {
            hudMarginSampleCountdown = 18;
            refreshLiveHudMargins();
          } else {
            hudMarginSampleCountdown--;
          }
          const canvasW = Math.max(800, renderer.domElement.clientWidth || width);
          safeMarginsScratch.topRatio = cachedTopHudRatio;
          safeMarginsScratch.bottomRatio = cachedBottomHudRatio;
          safeMarginsScratch.rightRatio = labOpenRef.current ? 346 / canvasW : 0.0;
          computeSafeViewportCameraFraming(
            liveTel.bboxMin.y,
            liveTel.bboxMax.y,
            bboxSpanX,
            bboxSpanZ,
            desiredFov,
            camera.aspect,
            safeMarginsScratch,
            safeCamOutScratch
          );
          safePullZ = safeCamOutScratch.extraPullbackDist;
          safeLiftY = safeCamOutScratch.targetLiftY;
          safeShiftX = safeCamOutScratch.targetShiftX;
        }

        const viewDx = shot.pos[0] - shot.target[0];
        const viewDy = shot.pos[1] - shot.target[1];
        const viewDz = shot.pos[2] - shot.target[2];
        const viewLen = Math.hypot(viewDx, viewDy, viewDz) || 1;
        // Tighten the idle hero portrait; action and wide creatures retain safe framing.
        const portraitScale = cameraPreset === 'hero_low' && cid === 'optimus' && !labOpenRef.current ? 1 - 0.28 * smoothstep(0.5, 1, progress) : 1;
        const pullScale = ((viewLen + safePullZ) / viewLen) * portraitScale;

        const baseTargetX = isCoMCameraLockEngaged
          ? lockedComWorldScratch.x + safeShiftX
          : shot.target[0] + safeShiftX;
        const baseTargetY = isCoMCameraLockEngaged
          ? lockedComWorldScratch.y + safeLiftY
          : shot.target[1] - frameSlamCrouch * 0.55 + skyAimFactor * 1.65 + altLiftTargetY + safeLiftY;
        const baseTargetZ = isCoMCameraLockEngaged ? lockedComWorldScratch.z : shot.target[2];
        const lockDamp = isCoMCameraLockEngaged ? 12.5 : 6.5;

        controls.target.x = THREE.MathUtils.damp(controls.target.x, baseTargetX, lockDamp, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, baseTargetY, lockDamp, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, baseTargetZ, lockDamp, dt);
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          baseTargetX + viewDx * pullScale + altPullZ * 0.35,
          isCoMCameraLockEngaged ? 10.5 : 6.0,
          dt
        );
        camera.position.y =
          THREE.MathUtils.damp(
            camera.position.y,
            Math.max(0.42, baseTargetY + viewDy * pullScale + altLiftTargetY * 0.45),
            isCoMCameraLockEngaged ? 10.5 : 6.5,
            dt
          ) + Math.sin(elapsedSec * 47.0) * shake;
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          baseTargetZ + viewDz * pullScale + skyAimFactor * 1.4 + altPullZ,
          isCoMCameraLockEngaged ? 10.5 : 6.0,
          dt
        );
      }

      if (combatState.active && !introActive && !showcaseActive && !userOrbiting &&
          !reducedMotion.matches &&
          signatureCast?.slot === 'T' && signatureCast.kit!=='m_octopus' && signatureCast.kit!=='m_crab' && signatureCast.kit!=='j_stegosaurus' && charSkillTimer >= 0 && activeSkillSpec &&
          ((signatureCast.kit !== 'i_hornet' && signatureCast.kit !== 'i_butterfly' && signatureCast.kit !== 'b_crane' &&
            signatureCast.kit !== 'j_pteranodon' && signatureCast.kit !== 'skydragon' && signatureCast.kit !== 'sh_zhuque' &&
            signatureCast.kit !== 'i_dragonfly') || flightModeRef.current) &&
          ((signatureCast.kit !== 'm_mantaray') ||
            (!flightModeRef.current && abyssalBiome.isActive() && hydroPhysState.active)) &&
          ((signatureCast.kit !== 'j_ankylosaurus' && signatureCast.kit !== 'j_velociraptor' &&
            signatureCast.kit !== 'j_parasaurolophus' && signatureCast.kit !== 'j_brachiosaurus' &&
            signatureCast.kit !== 'j_spinosaurus' && signatureCast.kit !== 'j_allosaurus' &&
            signatureCast.kit !== 'j_dilophosaurus') || !flightModeRef.current) &&
          ((signatureCast.kit !== 'i_mantis' && signatureCast.kit !== 'i_beetle') || !flightModeRef.current) &&
          ((signatureCast.kit === 'b_lion' || signatureCast.kit === 'j_parasaurolophus' ||
            signatureCast.kit === 'j_brachiosaurus' || signatureCast.kit === 'j_spinosaurus' ||
            signatureCast.kit === 'j_allosaurus' || signatureCast.kit === 'j_dilophosaurus' ||
            signatureCast.kit === 'j_pteranodon' || signatureCast.kit === 'sh_zhuque') ? progress >= .88 : progress < .25)) {
        const shot = sampleNonHumanoidFinisherCamera(signatureCast.kit,
          charSkillTimer / activeSkillSpec.durationSec, {
            x: lockedComWorldScratch.x,
            y: lockedComWorldScratch.y,
            z: lockedComWorldScratch.z,
            yaw: signatureCast.kit === 'i_butterfly' || signatureCast.kit === 'm_mantaray' || signatureCast.kit === 'j_velociraptor' || signatureCast.kit === 'j_parasaurolophus' || signatureCast.kit === 'j_spinosaurus' || signatureCast.kit === 'j_allosaurus' ||
              signatureCast.kit === 'j_pteranodon' || signatureCast.kit === 'skydragon'
              ? signatureCast.regionOrigin?.yaw ?? signatureCast.actor.yaw : signatureCast.actor.yaw,
            target: signatureCast.cameraTarget,
          });
        if (shot && shot.weight > 0) {
          finisherCameraWeight = shot.weight;
          finisherCameraKit = signatureCast.kit;
          const follow = (1 - Math.exp(-9 * dt)) * shot.weight * 2.2;
          camera.position.x = THREE.MathUtils.lerp(camera.position.x, shot.position[0], Math.min(1, follow));
          camera.position.y = THREE.MathUtils.lerp(camera.position.y, shot.position[1], Math.min(1, follow));
          camera.position.z = THREE.MathUtils.lerp(camera.position.z, shot.position[2], Math.min(1, follow));
          controls.target.x = THREE.MathUtils.lerp(controls.target.x, shot.target[0], Math.min(1, follow));
          controls.target.y = THREE.MathUtils.lerp(controls.target.y, shot.target[1], Math.min(1, follow));
          controls.target.z = THREE.MathUtils.lerp(controls.target.z, shot.target[2], Math.min(1, follow));
          desiredFov = THREE.MathUtils.lerp(desiredFov, shot.fov, shot.weight);
          desiredRoll *= 1 - shot.weight;
        }
      }
      let zhuCameraDistance=0;
      if(zhuCue){
        const manual=userOrbiting||labOpenRef.current||cameraPreset!=='hero_low';
        if(manual||reducedMotion.matches||targetProgress!==null||!nativeZhu||!combatState.active||elapsedSec-zhuCue.time>1.14)zhuCue=null;
        else if(zhuBody){
          const v=zhuPortrait(zhuCue,zhuBody,elapsedSec,camera.aspect,manual,reducedMotion.matches);
          if(v){
            camera.position.lerp(new THREE.Vector3(...v.eye),v.weight);controls.target.lerp(new THREE.Vector3(...v.target),v.weight);
            desiredFov=THREE.MathUtils.lerp(desiredFov,v.fov,v.weight);desiredRoll*=1-v.weight;
            finisherCameraWeight=v.weight;finisherCameraKit='sh_zhuque';
            zhuCameraDistance=Math.max(v.dist+1,camera.position.distanceTo(controls.target)+.5);
          }
        }
      }
      let pteraCameraDistance=0;
      if(pteraCue){
        const manual=userOrbiting||labOpenRef.current||cameraPreset!=='hero_low';
        if(manual||reducedMotion.matches||targetProgress!==null||!nativePtera||!combatState.active||elapsedSec-pteraCue.time>1.03)pteraCue=null;
        else if(pteraBody){
          const v=pteraPortrait(pteraCue,pteraBody,elapsedSec,camera.aspect,manual,reducedMotion.matches);
          if(v){
            camera.position.lerp(new THREE.Vector3(...v.eye),v.weight);controls.target.lerp(new THREE.Vector3(...v.target),v.weight);
            desiredFov=THREE.MathUtils.lerp(desiredFov,v.fov,v.weight);desiredRoll*=1-v.weight;
            finisherCameraWeight=v.weight;finisherCameraKit='j_pteranodon';
            pteraCameraDistance=Math.max(v.dist+1,camera.position.distanceTo(controls.target)+.5);
          }
        }
      }
      let alloCameraDistance=0;
      if(alloCue){
        const manual=userOrbiting||labOpenRef.current||cameraPreset!=='hero_low';
        if(manual||reducedMotion.matches||targetProgress!==null||!nativeAllo||!combatState.active||elapsedSec-alloCue.time>.95)alloCue=null;
        else if(alloBody){
          const v=alloPortrait(alloCue,alloBody,elapsedSec,camera.aspect,manual,reducedMotion.matches);
          if(v){
            camera.position.lerp(new THREE.Vector3(...v.eye),v.weight);controls.target.lerp(new THREE.Vector3(...v.target),v.weight);
            desiredFov=THREE.MathUtils.lerp(desiredFov,v.fov,v.weight);desiredRoll*=1-v.weight;
            finisherCameraWeight=v.weight;finisherCameraKit='j_allosaurus';
            alloCameraDistance=Math.max(v.dist+1,camera.position.distanceTo(controls.target)+.5);
          }
        }
      }
      let diloCameraDistance=0;
      if(diloCue){
        const manual=userOrbiting||labOpenRef.current||cameraPreset!=='hero_low';
        if(manual||reducedMotion.matches||targetProgress!==null||!nativeDilo||!combatState.active||elapsedSec-diloCue.time>1.05)diloCue=null;
        else if(diloBody){
          const v=diloPortrait(diloCue,diloBody,elapsedSec,camera.aspect,manual,reducedMotion.matches);
          if(v){
            camera.position.lerp(new THREE.Vector3(...v.eye),v.weight);controls.target.lerp(new THREE.Vector3(...v.target),v.weight);
            desiredFov=THREE.MathUtils.lerp(desiredFov,v.fov,v.weight);desiredRoll*=1-v.weight;
            finisherCameraWeight=v.weight;finisherCameraKit='j_dilophosaurus';
            diloCameraDistance=Math.max(v.dist+1,camera.position.distanceTo(controls.target)+.5);
          }
        }
      }
      let paraCameraDistance=0;
      if(paraCue){
        const manual=userOrbiting||labOpenRef.current||cameraPreset!=='hero_low';
        if(manual||reducedMotion.matches||targetProgress!==null||!nativePara||!combatState.active||elapsedSec-paraCue.time>1.07)paraCue=null;
        else if(paraBody){
          const view=paraPortrait(paraCue,paraBody,elapsedSec,camera.aspect,manual,reducedMotion.matches);
          if(view){
            camera.position.lerp(new THREE.Vector3(...view.eye),view.weight);controls.target.lerp(new THREE.Vector3(...view.target),view.weight);
            desiredFov=THREE.MathUtils.lerp(desiredFov,view.fov,view.weight);desiredRoll*=1-view.weight;
            finisherCameraWeight=view.weight;finisherCameraKit='j_parasaurolophus';
            paraCameraDistance=Math.max(view.dist+1,camera.position.distanceTo(controls.target)+.5);
          }
        }
      }
      let ankyloCameraDistance=0;
      if(ankyloCue){
        const manual=userOrbiting||labOpenRef.current||cameraPreset!=='hero_low';
        if(manual||reducedMotion.matches||targetProgress!==null||!nativeAnkylo||!combatState.active||elapsedSec-ankyloCue.time>1.12)ankyloCue=null;
        else if(ankyloBody){
          const view=ankyloPortrait(ankyloCue,ankyloBody,elapsedSec,camera.aspect,manual,reducedMotion.matches);
          if(view){
            camera.position.lerp(new THREE.Vector3(...view.eye),view.weight);controls.target.lerp(new THREE.Vector3(...view.target),view.weight);
            desiredFov=THREE.MathUtils.lerp(desiredFov,view.fov,view.weight);desiredRoll*=1-view.weight;
            finisherCameraWeight=view.weight;finisherCameraKit='j_ankylosaurus';
            ankyloCameraDistance=Math.max(view.dist+1,camera.position.distanceTo(controls.target)+.5);
          }
        }
      }
      let spinoCameraDistance=0;
      if(spinoCue){
        const manual=userOrbiting||labOpenRef.current||cameraPreset!=='hero_low';
        if(manual||reducedMotion.matches||targetProgress!==null||!nativeSpino||!combatState.active||elapsedSec-spinoCue.time>1.06)spinoCue=null;
        else if(spinoBody){
          const view=spinoPortrait(spinoCue,spinoBody,elapsedSec,camera.aspect,manual,reducedMotion.matches);
          if(view){
            camera.position.lerp(new THREE.Vector3(...view.eye),view.weight);controls.target.lerp(new THREE.Vector3(...view.target),view.weight);
            desiredFov=THREE.MathUtils.lerp(desiredFov,view.fov,view.weight);desiredRoll*=1-view.weight;
            finisherCameraWeight=view.weight;finisherCameraKit='j_spinosaurus';
            spinoCameraDistance=Math.max(view.dist+1,camera.position.distanceTo(controls.target)+.5);
          }
        }
      }
      let raptorCameraDistance=0;
      if(raptorCue){
        const manual=userOrbiting||labOpenRef.current||cameraPreset!=='hero_low';
        if(manual||reducedMotion.matches||targetProgress!==null||!nativeRaptor||!combatState.active||elapsedSec-raptorCue.time>.88)raptorCue=null;
        else if(raptorBody){
          const view=sampleRaptorCut(raptorCue,raptorBody,elapsedSec,camera.aspect,manual,reducedMotion.matches);
          if(view){
            camera.position.lerp(new THREE.Vector3(...view.position),view.weight);
            controls.target.lerp(new THREE.Vector3(...view.target),view.weight);
            desiredFov=THREE.MathUtils.lerp(desiredFov,view.fov,view.weight);desiredRoll*=1-view.weight;
            finisherCameraWeight=view.weight;finisherCameraKit='j_velociraptor';
            raptorCameraDistance=Math.max(view.distance+1,camera.position.distanceTo(controls.target)+.5);
          }
        }
      }
      let brachioCameraDistance=0;
      if(brachioPortrait){
        const manual=userOrbiting||labOpenRef.current||cameraPreset!=='hero_low';
        if(manual||reducedMotion.matches||targetProgress!==null||!nativeBrachio||!combatState.active||elapsedSec-brachioPortrait.time>=1.22)
          brachioPortrait=null;
        else{
          const view=sampleBrachioPortrait(brachioPortrait,forgeRig.getBrachioGeometry(),elapsedSec,camera.aspect,manual,reducedMotion.matches);
          if(view){
            camera.position.lerp(new THREE.Vector3(...view.position),view.weight);
            controls.target.lerp(new THREE.Vector3(...view.target),view.weight);
            desiredFov=THREE.MathUtils.lerp(desiredFov,view.fov,view.weight);desiredRoll*=1-view.weight;
            finisherCameraWeight=view.weight;finisherCameraKit='j_brachiosaurus';
            brachioCameraDistance=Math.max(view.distance+1,camera.position.distanceTo(controls.target)+.5);
          }
        }
      }
      let skyCameraDistance=0;
      if(skyCameraCue){
        const manual=userOrbiting||labOpenRef.current||cameraPreset!=='hero_low';
        if(manual||reducedMotion.matches||targetProgress!==null||!nativeSky||introActive||showcaseActive||!combatState.active||elapsedSec-skyCameraCue.time>=.94)
          skyCameraCue=null;
        else{
          // Anchor to the regular role preset, not yesterday's blended cue; the
          // portrait adjustment must not compound its yaw on successive frames.
          const home=evaluateForgeCameraShot('hero_low',progress,elapsedSec,actorLaneX,truckSprintZ,extraHoverLiftY);
          const view=sampleSkyContactCamera({now:elapsedSec,aspect:camera.aspect,manual,reduced:reducedMotion.matches,
            enabled:true,eye:home.pos,baseline:home.target,
            body:forgeRig.getSkyDragonGeometry().hull,hit:skyCameraCue});
          if(view){
            camera.position.lerp(new THREE.Vector3(...view.position),view.weight);
            controls.target.lerp(new THREE.Vector3(...view.target),view.weight);
            desiredFov=THREE.MathUtils.lerp(desiredFov,view.fov,view.weight);
            desiredRoll*=1-view.weight;
            finisherCameraWeight=view.weight;finisherCameraKit='skydragon';
            skyCameraDistance=Math.max(view.distance+1,camera.position.distanceTo(controls.target)+.5);
          }
        }
      }
      // OrbitControls would otherwise clamp the wider animal shots back to the idle radius.
      const octopusManualDistance=userOrbiting&&combatState.active&&(pilotKit()==='m_octopus'||pilotKit()==='m_crab'||pilotKit()==='j_stegosaurus')
        ? manualOrbitStartDistance : 0;
      controls.maxDistance = Math.max(18.5 + 13 * finisherCameraWeight,octopusCameraDistance,crabCameraDistance,stegoCameraDistance,falconCameraDistance,rhinoCameraDistance,sharkCameraDistance,scorpionCameraDistance,batCameraDistance,elephantCameraDistance,chameleonCameraDistance,jellyCameraDistance,dragonCameraDistance,rooDistance,tigerDistance,pandaDistance,chimpCameraDistance,crocCameraDistance,opCameraDistance,beeDistance,suCameraDistance,devCameraDistance,grimCameraDistance,silkCameraDistance,triCameraDistance,octopusManualDistance,skyCameraDistance,brachioCameraDistance,raptorCameraDistance,spinoCameraDistance,ankyloCameraDistance,paraCameraDistance,diloCameraDistance,alloCameraDistance,pteraCameraDistance,zhuCameraDistance);
      const nextFov = userOrbiting ? camera.fov : (opOwnsCamera||octopusOwnsCamera||crabOwnsCamera||stegoOwnsCamera||superionOwnsCamera||devOwnsCamera||grimOwnsCamera||silkOwnsCamera) ? desiredFov
        : THREE.MathUtils.damp(camera.fov, desiredFov, 7.5, dt);
      if (Math.abs(camera.fov - nextFov) > 0.03) {
        camera.fov = nextFov;
        camera.updateProjectionMatrix();
      }

      const rollTarget = userOrbiting ? 0 : desiredRoll;
      camera.up.set(Math.sin(rollTarget), Math.cos(rollTarget), 0).normalize();
      controls.update();
      if (camera.position.y < 0.34) camera.position.y = 0.34;

      camera.getWorldDirection(camForwardScratch);
      const spatialCombatActivity01 = clamp01(
        Math.max(
          frameMeleeComboU > 0.01 ? 0.85 : 0,
          frameCannonBlastU > 0.01 ? 0.9 : 0,
          frameSkillBeamIntensity,
          frameMatrixOverload,
          charSkillTimer >= 0 ? 0.82 : 0,
          walkAmplitude * 0.55
        )
      );
      audio.updateSpatialPose(
        dt,
        [camera.position.x, camera.position.y, camera.position.z],
        [camForwardScratch.x, camForwardScratch.y, camForwardScratch.z],
        [camera.up.x, camera.up.y, camera.up.z],
        [lockedComWorldScratch.x, lockedComWorldScratch.y, lockedComWorldScratch.z],
        progress,
        spatialCombatActivity01
      );
      audio.update(dt, elapsedSec, progress, Math.abs(driveSpeedMps));
      {
        const labNow = labStateRef.current;
        horrorAudioConfigScratch.enabled = labNow.horrorAudioEnabled;
        horrorAudioConfigScratch.modeOverride = labNow.horrorAudioMode;
        horrorAudioConfigScratch.masterGain = labNow.horrorAudioGain;
        horrorAudioConfigScratch.modDepth = labNow.horrorAudioModDepth;
        horrorAudioConfigScratch.distortion = labNow.horrorAudioDistortion;
        audio.updateHorrorModulator(
          characterIdRef.current,
          elapsedSec,
          progress,
          labNow.anomalyBehaviorMode,
          labNow.anomalyBehaviorIntensity,
          horrorAudioConfigScratch
        );
      }

      renderRooStage(nativeRoo);

      // 8. Sync Direct DOM Telemetry, Velocity-Driven Motion Blur Pass & Tactical Joint 3D Scanner
      syncDomTelemetry(showcaseCutLabel, activeRingBuf, dt);
      camera.updateMatrixWorld();

      // Compute camera angular sweep velocity + transformation rate -> GPU shutter blur shader uniforms (Zero-GC)
      const safeDtBlur = Math.max(dt, 0.008);
      motionPrevCamOffsetScratch.subVectors(prevMotionCamPos, controls.target);
      motionCurCamOffsetScratch.subVectors(camera.position, controls.target);
      const prevCamR = Math.max(1.0, motionPrevCamOffsetScratch.length());
      const curCamR = Math.max(1.0, motionCurCamOffsetScratch.length());
      const camDeltaX = camera.position.x - prevMotionCamPos.x;
      const camDeltaY = camera.position.y - prevMotionCamPos.y;
      const camDeltaZ = camera.position.z - prevMotionCamPos.z;
      const camAngSpeed = Math.hypot(camDeltaX, camDeltaY, camDeltaZ) / (Math.min(prevCamR, curCamR) * safeDtBlur);
      prevMotionCamPos.copy(camera.position);

      const transformRatePerSec = Math.abs(progress - prevProgress) / safeDtBlur;
      const actionBurstNow = clamp01(
        Math.max(
          jumpTimer >= 0 ? 0.72 : 0,
          groundSlamTimer >= 0 ? 0.85 : 0,
          meleeComboTimer >= 0 ? 0.55 : 0,
          charSkillTimer >= 0 ? 0.65 : 0,
          jetpackBarrageTimer >= 0 ? 0.60 : 0
        )
      );
      const genericFlightFx=flightModeRef.current&&characterIdRef.current!=='j_stegosaurus'&&characterIdRef.current!=='m_octopus'&&characterIdRef.current!=='m_crab'&&!nativeFalcon&&!nativeRhino&&!nativeShark&&!nativeScorpion&&!nativeBat&&!nativeElephant&&!nativeChameleon&&!nativeJelly&&!nativeTri&&!nativeDragon&&!groundedMammal&&!nativeCroc&&!nativeOp&&!nativeBee&&!nativeSuperion&&!nativeDev&&!nativeGrim&&!nativeSilk;
      motionBlurInputScratch.motionBlurSetting = genericFlightFx
        ? Math.max(lab.motionBlur, 0.72)
        : lab.motionBlur;
      motionBlurInputScratch.transformRatePerSec = transformRatePerSec;
      motionBlurInputScratch.cameraAngularSpeedRadPerSec = camAngSpeed;
      motionBlurInputScratch.forwardSpeedMps = genericFlightFx
        ? Math.max(effectiveRoadSpeedMps, 48.0 + flightModeSurge01 * 56.0)
        : characterIdRef.current==='j_stegosaurus' ? Math.max(0,Math.abs(stegoFlight.speed),effectiveRoadSpeedMps)
        : characterIdRef.current==='m_octopus'&&flightModeRef.current ? Math.abs(octopusSwim.speed) : effectiveRoadSpeedMps;
      motionBlurInputScratch.actionBurst01 = genericFlightFx
        ? Math.max(actionBurstNow, 0.36 + flightModeSurge01 * 0.64)
        : actionBurstNow;
      motionBlurInputScratch.bulletTimeActive = lab.bulletTimeHold;
      computeTransformationMotionBlurInPlace(motionBlurInputScratch, motionBlurOutScratch);

      const blurRiseLambda = motionBlurOutScratch.effectiveStrength01 > smoothedMotionBlurStrength ? 14.0 : 8.5;
      smoothedMotionBlurStrength = THREE.MathUtils.damp(
        smoothedMotionBlurStrength,
        motionBlurOutScratch.effectiveStrength01,
        blurRiseLambda,
        dt
      );
      const rawShearX = clamp(camDeltaX / (safeDtBlur * 14.0), -1.0, 1.0);
      const rawShearY = clamp(-camDeltaY / (safeDtBlur * 14.0), -1.0, 1.0);
      smoothedBlurDirX = THREE.MathUtils.damp(smoothedBlurDirX, rawShearX, 11.0, dt);
      smoothedBlurDirY = THREE.MathUtils.damp(smoothedBlurDirY, rawShearY, 11.0, dt);

      if (imaxOpticsPass) {
        motionActorScreenScratch.copy(lockedComWorldScratch).project(camera);
        imaxOpticsPass.uniforms.uMotionBlurStrength.value = smoothedMotionBlurStrength;
        imaxOpticsPass.uniforms.uMotionBlurRadialWeight.value = motionBlurOutScratch.radialWeight01;
        imaxOpticsPass.uniforms.uMotionBlurDir.value.set(smoothedBlurDirX, smoothedBlurDirY);
        imaxOpticsPass.uniforms.uMotionBlurCenter.value.set(
          clamp(motionActorScreenScratch.x * 0.5 + 0.5, 0.15, 0.85),
          clamp(motionActorScreenScratch.y * 0.5 + 0.5, 0.15, 0.85)
        );
      }

      scannerCtrlRef.current?.syncFromRingBuffer(
        activeRingBuf,
        camera,
        renderer.domElement.clientWidth || width,
        renderer.domElement.clientHeight || height,
        labOpenRef.current
      );

      const inspectionState = partInspector.snapshot();
      const paleoActive = paleoAppearanceController.update({
        requested: paleoAppearanceRef.current,
        characterId: characterIdRef.current,
        progress,
        transforming: targetProgress !== null,
        combat: combatState.active,
        performing: introActive || showcaseActive || !!(grimCast || brachioAction || raptorCast ||
          spinoCast || ankyloCast || paraCast || diloCast || alloCast || pteraCast || triAction || stegoForgeAction) ||
          stegoBattleCastActive || jumpTimer >= 0 || groundSlamTimer >= 0 || meleeComboTimer >= 0 ||
          charSkillTimer >= 0 || cannonBlastTimer >= 0 || jetpackBarrageTimer >= 0 || matrixOverloadTimer >= 0 || swordActive,
        inspecting: labOpenRef.current || xrayGroupRef.current !== null || scannerEnabledRef.current ||
          inspectionState.selectedPartId !== null || inspectionState.isolatedPartId !== null,
        time: elapsedSec,
        dt: simDt,
        speed: characterIdRef.current === 'j_stegosaurus' ? Math.abs(stegoWalkSpeed) : pilotActor().speed,
        airborneHeight: flipPivotGroup.position.y,
      });
      if (paleoActive !== lastPaleoAppearanceActive) {
        lastPaleoAppearanceActive = paleoActive;
        container.dataset.paleoAppearance = String(paleoActive);
        onPaleoAppearanceActiveRef.current?.(paleoActive);
        if (paleoActive) hideProbeTooltip();
      }
      partInspector.update();
      renderActiveFrame();
      renderedFrameCount++;
      renderedCharacterId = forgeRig.getCharacter();

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    // Render initial synchronous frame so first paint is never empty
    actorAnchor.position.set(actorLaneX, 0, truckSprintZ);
    if (abyssalBiome.isActive()) {
      abyssalBiome.update(0.016, 0, driveSpeedMps, actorLaneX, truckSprintZ);
    } else if (stratosphereBiome.isActive()) {
      stratosphereBiome.update(0.016, 0, driveSpeedMps, actorLaneX, 2.0, truckSprintZ);
    } else {
      updateHighwayBollardsAndStreaks();
    }
    forgeRig.update(progress, {
      wheelSpinRad,
      steerAngleRad,
      elapsedSec,
      walkPhaseRad,
      walkAmplitude,
      swordSlashPhase,
      cannonRecoil,
    });
    controls.update();
    const initRingBuf =
      telemetryBufPropRef.current?.current ?? fallbackTelemetryBufRef.current;
    forgeRig.root.updateMatrixWorld(true);
    initRingBuf.pushJointSamplesFromMatrixWorld(
      forgeRig.getSubAssemblySamples(),
      forgeRig.root.matrixWorld.elements,
      0
    );
    syncDomTelemetry(null, initRingBuf, 1 / 60);
    camera.updateMatrixWorld();
    scannerCtrlRef.current?.syncFromRingBuffer(
      initRingBuf,
      camera,
      renderer.domElement.clientWidth || width,
      renderer.domElement.clientHeight || height,
      labOpenRef.current
    );
    renderActiveFrame();

    rafId = requestAnimationFrame(tick);
    onReadyRef.current?.(forgeHandleRef.current);

    return () => {
      forgeHandleRef.current = null;
      if (auditWindow.__CYBERTRON_FORGE_AUDIT__ === ownedAudit) delete auditWindow.__CYBERTRON_FORGE_AUDIT__;
      inspectClayMat.dispose();
      inspectSilMat.dispose();
      partInspector.dispose();
      paleoAppearanceController.dispose();
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(timerId);
      stageResizeObserver?.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur',loseFalconInput);
      renderer.domElement.removeEventListener('pointermove', onCanvasPointerMove);
      renderer.domElement.removeEventListener('pointerleave', hideProbeTooltip);
      renderer.domElement.removeEventListener('pointerdown', onCanvasPointerDown);
      renderer.domElement.removeEventListener('pointerup', onCanvasPointerUp);
      hideProbeTooltip();
      controls.dispose();
      caeRig.dispose();
      abyssalBiome.dispose();
      stratosphereBiome.dispose();
      aeroHydroVfx.dispose();
      beeGunGeometry.dispose();beeGunMaterial.dispose();scene.remove(beeGun);
      silkCueGeo.dispose();silkCueMat.dispose();scene.remove(silkSpark);
      grimPulseGeo.dispose();grimPulseMat.dispose();scene.remove(grimPulseMesh);
      suPacketGeometry.dispose();suPacketMaterial.dispose();scene.remove(suBullet);
      opPulseGeometry.dispose();opPulseMat.dispose();scene.remove(opPulse);
      scene.remove(chameleonNeedleMesh);chameleonNeedleGeometry.dispose();chameleonNeedleMat.dispose();
      combatRig.dispose();
      skillConstructVfx.dispose();
      aaaVfx.dispose();
      brachioLineGeo.dispose();brachioLineMat.dispose();scene.remove(brachioLine);
      skyTrailGeometry.dispose();skyTrailMat.dispose();scene.remove(skyTrail);
      scene.remove(skyPulseMesh);skyPulseMesh.geometry.dispose();skyPulseMesh.material.dispose();
      scene.remove(rooContactArc);rooContactArcGeometry.dispose();rooContactArcMaterial.dispose();
      forgeRig.dispose();
      envTexture.dispose();
      backdropTexture.dispose();
      roadTex.dispose();
      roadRoughTex.dispose();
      roadGeo.dispose();
      roadMat.dispose();
      streakGeo.dispose();
      streakMat.dispose();
      roadStreaksMesh.dispose();
      bollardPostGeo.dispose();
      bollardPostMat.dispose();
      bollardPosts.dispose();
      bollardCapGeo.dispose();
      bollardCapMat.dispose();
      bollardCaps.dispose();
      groundVoidGeo.dispose();
      groundVoidMat.dispose();
      stillDaisGeo.dispose();
      stillDaisMat.dispose();
      stillInnerRingGeo.dispose();
      stillRingMat.dispose();
      stillOuterRingGeo.dispose();
      stillOuterRingMat.dispose();
      stillCrossGeo.dispose();
      stillCrossMat.dispose();
      shadowTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      boltGeo.dispose();
      boltMat.dispose();
      muzzleRingGeo.dispose();
      for (const m of muzzleRingMats) m.dispose();
      swordTrailGeo.dispose();
      swordTrailMat.dispose();
      steamTex.dispose();
      steamGeo.dispose();
      steamMat.dispose();
      steamMesh.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
      sparkMesh.dispose();
      shockwaveTorusGeo.dispose();
      shockwaveTorusMat.dispose();
      fissureTex.dispose();
      fissureGeo.dispose();
      fissureMat.dispose();
      jetOuterConeGeo.dispose();
      jetOuterConeMat.dispose();
      jetInnerConeGeo.dispose();
      jetInnerConeMat.dispose();
      matrixCoreBeamGeo.dispose();
      matrixCoreBeamMat.dispose();
      matrixSheathBeamGeo.dispose();
      matrixSheathBeamMat.dispose();
      anamorphicTex.dispose();
      anamorphicGeo.dispose();
      anamorphicMat.dispose();
      audio.dispose();
      composer?.dispose();
      webLane.geometry.dispose();
      webLane.material.dispose();
      scene.remove(sharkWeirGuide);sharkWeirGuide.geometry.dispose();sharkWeirGuide.material.dispose();
      for(const mesh of rhinoGlowMeshes){scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();}
      scene.remove(falconDeck);scene.remove(deckPaint);scene.remove(falconOptics);falconOptics.geometry.dispose();falconOptics.material.dispose();falconDeck.geometry.dispose();falconDeck.material.dispose();
      deckPaint.geometry.dispose();deckPaint.material.dispose();
      scene.remove(crabNativeGuide);crabNativeGuide.geometry.dispose();crabNativeGuide.material.dispose();
      for(const mesh of crabPinMeshes){scene.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();}
      scene.remove(octopusGyreGuide);for(const band of octopusGyreBands){band.geometry.dispose();band.material.dispose();}
      scene.remove(octopusSonarWire);octopusSonarWire.geometry.dispose();octopusSonarWire.material.dispose();
      scene.remove(octopusPressureRing);octopusPressureRing.geometry.dispose();octopusPressureRing.material.dispose();
      scene.remove(stegoPacketMesh);stegoPacketMesh.geometry.dispose();stegoPacketMesh.material.dispose();
      scene.remove(stegoLatticeGuide);stegoLatticeGuide.geometry.dispose();stegoLatticeGuide.material.dispose();
      for(const ring of paraWaveRims){scene.remove(ring);ring.geometry.dispose();ring.material.dispose();}
      for(const p of pteraPulseLights)scene.remove(p);
      pteraPulseGeometry.dispose();pteraPulseMaterial.dispose();
      for (const guide of [...butterflyGuides,ankyloGuide,raptorStepGuide,...raptorGuides.map(item=>item.mesh),...parasaurGuides,brachioBeam,spinoLane,...alloGuides,diloLink,...pteraGates,...skyArcs,...octMarkers]) {
        guide.geometry.dispose();
        guide.material.dispose();
      }
      craneGuide.geometry.dispose();
      craneGuide.material.dispose();
      for (const {guide} of peacockBanks) {
        guide.geometry.dispose();
        guide.material.dispose();
      }
      for (const guide of allFinisherGuides) {
        guide.geometry.dispose();
        guide.material.dispose();
      }
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [forgeHandleRef, telemetryRefs]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div
        ref={mountRef}
        data-testid="cybertron-forge-canvas-root"
        className="absolute inset-0 w-full h-full overflow-hidden"
      />
      <svg
        ref={sakugaSpeedLinesRef}
        aria-hidden="true"
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-0"
      >
        <g fill="#dcf8ff" fillOpacity="0.82">
          {SAKUGA_SPEED_LINE_POLYGONS.map((pts, idx) => (
            <polygon key={idx} points={pts} />
          ))}
        </g>
      </svg>
      <div
        ref={sakugaImpactFlashRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 w-full h-full opacity-0 border-[8px] border-cyan-200/85 shadow-[inset_0_0_88px_rgba(56,224,255,0.52)]"
      />
      <TacticalJointScannerOverlay
        visible={tacticalScannerEnabled && !hudHidden}
        controllerRef={scannerCtrlRef}
      />
    </div>
  );
}

