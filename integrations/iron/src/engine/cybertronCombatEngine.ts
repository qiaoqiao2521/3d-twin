import type {RooForm,RooSide,RooV} from '../forge/kangarooRoleBody';
import type {RooMove} from '../forge/kangarooImpulse';
import {tigerSupported,type TigerMove} from '../forge/tigerGroundRules';
import type {TigerForm,TigerPoint,TigerSide} from '../forge/tigerRoleBody';
import {pandaSupports,type PandaMove} from '../forge/pandaRules';
import type { PandaPoint,PandaForm } from '../forge/pandaRoleBody';
import {chimpSupported,type ChimpForm,type ChimpMove,type ChimpPoint} from '../forge/chimpForgeActions';
import type {SilkForm,SilkHull,SilkPoint} from '../forge/spiderSilkStance';
import type {GrimForm,GrimHull,GrimPoint} from '../forge/grimlockCommandStance';
import type {DevHull} from '../forge/devastatorHydraulics';
import type {SuperionHull} from '../forge/superionVectorFlight';
import type {BeeHull,BeePoint} from '../forge/bumblebeeScoutActions';
import type {OpPoint} from '../forge/optimusRoadActions';
import { STEGO_BLADE_CONTACT_PAD,type StegoTailSpan,canOctopusBattleArticulate, canCrabBattleArticulate, OCTOPUS_TENTACLE_WIDTH, type OctopusContactPath, OCT_PULL_PROGRESS, CRAB_SHIELD_CHARGE, CRAB_JAW_CONTACT_PAD, type CrabSiegePincer, PTERA_ARROW_GATES, PTERA_ARROW_SLOPE, SKY_COIL_X, SKY_COIL_Z, SKY_COIL_BAND, SKY_COIL_OFFSET, ALLO_CROSS_ARM, ALLO_CROSS_SLOPE, DILO_LINK_LIMIT, ANKYLO_ECHO_INNER, BUTTERFLY_PETALS, PARASAUR_BANDS, RAPTOR_RAKE_SLOPE, RAPTOR_MIN_STEP, BRACHIO_MUZZLE_LIFT, getSignatureRule, peacockBank, selectSignatureTargets, type SignatureActor, type SignatureKit, type SignatureSlot } from './signatureTargeting';

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Pure, deterministic Cybertronian Combat Arena engine + Dynamic Ion Cannon Muzzle Flash
 * lighting envelope solver. Zero Three.js dependencies so all physics, ballistics,
 * lock-on aiming, wave progression, shield/dodge mechanics, and muzzle-flash curves
 * run in milliseconds under `node:test`.
 */

export type CombatDroneKind =
  | 'interceptor'
  | 'aegis_cruiser'
  | 'striker_drone'
  | 'command_dreadnought';

export const DRONE_RENDER_SCALE: Record<CombatDroneKind, number> = {
  interceptor: .78, aegis_cruiser: .84, striker_drone: .72, command_dreadnought: 1.06,
};

export interface MuzzleFlashEnvelopeSample {
  active: boolean;
  /** Primary PointLight intensity at the cannon muzzle (0..38) */
  intensity: number;
  /** Secondary bounce PointLight intensity casting light onto the character torso/face (0..18) */
  bounceIntensity: number;
  /** 3D volumetric muzzle starburst scale (0..1.85) */
  flareScale: number;
  /** Normalized progress [0..1] across the flash envelope */
  u01: number;
  /** Dynamic color hex transitioning from hot white-cyan ignition -> electric cyan -> amber-cyan afterglow */
  colorHex: string;
  /** Warm/cyan fill tint cast onto the character's metallic armor */
  bounceColorHex: string;
}

export const MUZZLE_FLASH_DEFAULT_DURATION_SEC = 0.44;
export const MUZZLE_FLASH_PEAK_INTENSITY = 36.0;

/**
 * Evaluates a physically grounded temporary muzzle-flash light envelope for the Ion Cannon.
 * Spikes instantaneously on ignition with crisp electrical plasma flicker, illuminates the
 * character model's metallic armor via both direct muzzle light and chest-bounce fill,
 * and decays cleanly to exact 0.0 when `ageSec >= durationSec`.
 */
export function evaluateMuzzleFlashEnvelope(
  ageSec: number,
  durationSec = MUZZLE_FLASH_DEFAULT_DURATION_SEC,
  peakIntensity = MUZZLE_FLASH_PEAK_INTENSITY
): MuzzleFlashEnvelopeSample {
  if (!Number.isFinite(ageSec) || ageSec < 0 || durationSec <= 0 || ageSec >= durationSec) {
    return {
      active: false,
      intensity: 0,
      bounceIntensity: 0,
      flareScale: 0,
      u01: 1,
      colorHex: '#22e6ff',
      bounceColorHex: '#38bdf8',
    };
  }

  const u = Math.max(0, Math.min(1, ageSec / durationSec));
  // Fast ignition attack (first 6%) followed by sharp exponential decay + plasma micro-flicker
  const attack = u < 0.06 ? 0.65 + (u / 0.06) * 0.35 : 1.0;
  const decay = Math.exp(-u * 4.35) * (1.0 - u * u * 0.45);
  const flicker = 0.88 + 0.12 * Math.sin(ageSec * 92.0 + 0.6);
  const env = Math.max(0, Math.min(1, attack * decay * flicker));

  const intensity = Number((peakIntensity * env).toFixed(3));
  const bounceIntensity = Number((intensity * 0.52).toFixed(3));
  const flareScale = Number(((0.55 + Math.sin(Math.min(1, u * 3.8) * Math.PI * 0.5) * 1.15) * Math.max(0, 1 - u * 1.08)).toFixed(3));

  // Color temperature shift: scorching white-cyan flash -> vibrant electric ion cyan -> warm plasma afterglow
  const colorHex = u < 0.22 ? '#e0fbff' : u < 0.58 ? '#24e6ff' : '#63c5ff';
  const bounceColorHex = u < 0.25 ? '#9ef4ff' : u < 0.62 ? '#22d3ee' : '#f59e0b';

  return {
    active: intensity > 0.08,
    intensity,
    bounceIntensity,
    flareScale: Math.max(0, flareScale),
    u01: u,
    colorHex,
    bounceColorHex,
  };
}

export type CombatPartId = 'hull_core' | 'crest_visor' | 'left_wing' | 'right_wing';

export const COMBAT_PART_ORDER: readonly CombatPartId[] = [
  'hull_core',
  'crest_visor',
  'left_wing',
  'right_wing',
];

export const COMBAT_PART_LABELS: Record<CombatPartId, { name: string; shortLabel: string }> = {
  hull_core: { name: '主躯干装甲', shortLabel: '主甲' },
  crest_visor: { name: '顶冠传感塔', shortLabel: '顶冠' },
  left_wing: { name: '左翼推进甲', shortLabel: '左翼' },
  right_wing: { name: '右翼推进甲', shortLabel: '右翼' },
};

export interface MechanicalPartArmorState {
  partId: CombatPartId;
  integrity: number;
  maxIntegrity: number;
  /** 0.0 = factory pristine, 1.0 = completely scorched / breached */
  degradation01: number;
  /** 0..3 discrete procedural texture noise wear tier */
  noiseStage: 0 | 1 | 2 | 3;
  /** 0..1 incandescent thermal scorch glow right after ion impact */
  scorchHeat01: number;
  hitCount: number;
}

export interface PartArmorVisualSample {
  /** Base color shifted progressively toward heat-oxidized bronze & carbonized charcoal */
  colorHex: string;
  /** Emissive crack / scorch glow color */
  emissiveHex: string;
  emissiveIntensity: number;
  /** Surface roughness climbs as metallic paint blisters and pits */
  roughness: number;
  /** Metallic sheen drops as slag & carbon scorch replace clearcoat */
  metalness: number;
  /** 0..3 procedural damage noise texture tier */
  noiseStage: 0 | 1 | 2 | 3;
  /** Bump scale amplifying pitted procedural fracture noise */
  bumpScale: number;
  /** Human-readable degradation state */
  stateLabel: '完好' | '灼伤' | '破甲' | '损毁';
}

export interface CombatPartHudSummary {
  partId: CombatPartId;
  name: string;
  shortLabel: string;
  integrityPct: number;
  degradation01: number;
  noiseStage: 0 | 1 | 2 | 3;
  stateLabel: '完好' | '灼伤' | '破甲' | '损毁';
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const num = Number.parseInt(clean.length === 3 ? clean.replace(/(.)/g, '$1$1') : clean, 16);
  if (Number.isNaN(num)) return [60, 60, 80];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const cr = Math.max(0, Math.min(255, Math.round(r)));
  const cg = Math.max(0, Math.min(255, Math.round(g)));
  const cb = Math.max(0, Math.min(255, Math.round(b)));
  return `#${((1 << 24) | (cr << 16) | (cg << 8) | cb).toString(16).slice(1)}`;
}

/**
 * Pure solver mapping a mechanical part's armor degradation [0..1] + transient ion scorch heat [0..1]
 * into PBR color shifts, roughness/metalness degradation, bump-noise intensity, and glowing fissure emissives.
 */
export function evaluatePartArmorVisuals(
  baseHex: string,
  degradation01: number,
  scorchHeat01 = 0,
  hitFlash01 = 0
): PartArmorVisualSample {
  const deg = clamp(degradation01, 0, 1);
  const heat = clamp(scorchHeat01, 0, 1);
  const flash = clamp(hitFlash01, 0, 1);

  const [br, bg, bb] = parseHexRgb(baseHex);
  // Stage 1: heat-oxidized bronze/gunmetal tint; Stage 2-3: darkened carbonized slag charcoal
  const oxidR = br * 0.62 + 88;
  const oxidG = bg * 0.56 + 52;
  const oxidB = bb * 0.45 + 32;
  const charR = 26;
  const charG = 22;
  const charB = 26;

  let r: number;
  let g: number;
  let b: number;
  if (deg <= 0.45) {
    const t = deg / 0.45;
    r = br + (oxidR - br) * t;
    g = bg + (oxidG - bg) * t;
    b = bb + (oxidB - bb) * t;
  } else {
    const t = (deg - 0.45) / 0.55;
    r = oxidR + (charR - oxidR) * t;
    g = oxidG + (charG - oxidG) * t;
    b = oxidB + (charB - oxidB) * t;
  }

  // Fresh ion burn highlights edges warm orange-amber before cooling to dark scorch
  if (heat > 0.02) {
    r = r + (240 - r) * heat * 0.35;
    g = g + (112 - g) * heat * 0.28;
    b = b + (36 - b) * heat * 0.12;
  }

  const noiseStage: 0 | 1 | 2 | 3 =
    deg >= 0.82 ? 3 : deg >= 0.46 ? 2 : deg >= 0.14 ? 1 : 0;

  const roughness = Number((0.26 + deg * 0.58).toFixed(3));
  const metalness = Number(Math.max(0.28, 0.84 - deg * 0.5).toFixed(3));
  const bumpScale = Number((0.02 + deg * 0.24).toFixed(3));

  let emissiveHex = '#18102b';
  let emissiveIntensity = 0.28;
  if (flash > 0.04) {
    emissiveHex = '#7dd3fc';
    emissiveIntensity = Number((0.55 + flash * 2.1).toFixed(3));
  } else if (heat > 0.08 || deg >= 0.46) {
    emissiveHex = deg >= 0.82 ? '#ff3b1f' : '#ff6b1a';
    emissiveIntensity = Number((0.25 + deg * 1.15 + heat * 1.45).toFixed(3));
  } else if (deg >= 0.14) {
    emissiveHex = '#9a3412';
    emissiveIntensity = Number((0.28 + deg * 0.65).toFixed(3));
  }

  const stateLabel: PartArmorVisualSample['stateLabel'] =
    deg >= 0.99 ? '损毁' : deg >= 0.5 ? '破甲' : deg >= 0.14 ? '灼伤' : '完好';

  return {
    colorHex: rgbToHex(r, g, b),
    emissiveHex,
    emissiveIntensity,
    roughness,
    metalness,
    noiseStage,
    bumpScale,
    stateLabel,
  };
}

export interface CombatDroneEntity {
  id: number;
  kind: CombatDroneKind;
  name: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  yawRad: number;
  hp: number;
  maxHp: number;
  shield: number;
  maxShield: number;
  radius: number;
  phaseRad: number;
  fireCooldownSec: number;
  telegraph01: number;
  hitFlash01: number;
  alive: boolean;
  orbitAngle: number;
  orbitRadius: number;
  baseHeightY: number;
  scoreValue: number;
  /** Per-mechanical-part armor degradation tracker */
  parts: Record<CombatPartId, MechanicalPartArmorState>;
  /** Most recently struck mechanical part on this drone */
  lastHitPartId: CombatPartId | null;
}

export interface EnemyPlasmaBolt {
  id: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  lifeSec: number;
  maxLifeSec: number;
  damage: number;
  active: boolean;
}

export interface CombatHitEvent {
  id: number;
  x: number;
  y: number;
  z: number;
  damage: number;
  shieldBroken: boolean;
  killed: boolean;
  critical: boolean;
  label: string;
  accentHex: string;
  ageSec: number;
  maxAgeSec: number;
}

export interface CombatExplosionBurst {
  result: 'contact' | 'shield' | 'kill';
  droneKind: CombatDroneKind;
  part: CombatPartId;
  yaw: number;
  id: number;
  x: number;
  y: number;
  z: number;
  scale: number;
  accentHex: string;
  ageSec: number;
  maxAgeSec: number;
}

export type CombatRank = 'D' | 'C' | 'B' | 'A' | 'S' | 'SS' | 'SSS';

export function computeCombatRank(combo: number): CombatRank {
  if (combo >= 12) return 'SSS';
  if (combo >= 9) return 'SS';
  if (combo >= 6) return 'S';
  if (combo >= 4) return 'A';
  if (combo >= 2) return 'B';
  if (combo >= 1) return 'C';
  return 'D';
}

export interface CombatHudSnapshot {
  active: boolean;
  wave: number;
  aliveCount: number;
  totalWaveCount: number;
  score: number;
  kills: number;
  combo: number;
  comboRank: CombatRank;
  /** 0..100 Overdrive energy meter unlocking Star-Core Overdrive Burst at 100% */
  overdrivePct: number;
  overdriveReady: boolean;
  guardActive: boolean;
  parryCount: number;
  playerShield: number;
  playerMaxShield: number;
  perfectDodges: number;
  lockedTargetName: string | null;
  lockedTargetHpPct: number;
  lockedTargetShieldPct: number;
  /** Targeted sub-part for precision ion-cannon lock-on */
  targetFocusPart: CombatPartId;
  /** Live per-part armor degradation breakdown of the currently locked target */
  lockedTargetParts: CombatPartHudSummary[];
  /** Aggregate average armor degradation [0..1] across the locked target's 4 mechanical parts */
  lockedTargetAvgDegradation01: number;
  /** Most recently damaged mechanical part across the arena */
  lastDamagedPartLabel: string | null;
  waveBannerText: string | null;
  signatureStatus?: string;
  lastCalloutText: string | null;
  lastCalloutAccent: string;
}

export interface CombatArenaState {
  active: boolean;
  duoTrial?:{role:'optimus'|'spider';x:number;z:number;result:'victory'|'defeat'|null};
  wave: number;
  totalWaveCount: number;
  score: number;
  kills: number;
  combo: number;
  comboTimerSec: number;
  /** 0..100 Overdrive energy meter */
  overdrive01: number;
  /** Remaining seconds of active Counter-Parry Aegis Guard stance */
  guardTimerSec: number;
  parryCount: number;
  playerShield: number;
  playerMaxShield: number;
  playerShieldRegenDelaySec: number;
  playerHitFlash01: number;
  perfectDodges: number;
  lockedTargetId: number | null;
  /** Selected mechanical part to prioritize during Ion Cannon Lock-On Fire */
  targetFocusPart: CombatPartId;
  lastDamagedPartLabel: string | null;
  nextEntityId: number;
  waveClearDelaySec: number;
  waveBannerText: string | null;
  waveBannerTimerSec: number;
  lastCalloutText: string | null;
  lastCalloutAccent: string;
  lastCalloutTimerSec: number;
  signatureTactics: SignatureTactics;
  signatureControl: Map<number, { kind: 'bite' | 'web'; sec: number }>;
  signatureWeb: { actor: SignatureActor; slot: SignatureSlot; sec: number; affected: Set<number> } | null;
  drones: CombatDroneEntity[];
  bolts: EnemyPlasmaBolt[];
  recentEvents: CombatHitEvent[];
  explosions: CombatExplosionBurst[];
}

export interface AttackResolutionResult {
  hitCount: number;
  killCount: number;
  shieldBreaks: number;
  totalDamage: number;
  impactPoint: [number, number, number] | null;
  hitPartId: CombatPartId | null;
  partBreached: boolean;
  partDegradation01: number;
}

export interface LockOnAimSolution {
  pitchDeg: number;
  yawDeg: number;
  targetId: number;
  targetName: string;
  targetPartId: CombatPartId;
  distanceM: number;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

interface SignatureTactics {
  guard: number; riposte: number; rally: number; rage: number; sonar: number;
  marked: Set<number>;
  rabbitEvade: number; rabbitCounter: number; rabbitCooldown: number; rabbitFrom: [number, number, number] | null;
  owlQuarry: {id: number; sec: number} | null;
  peacockFan: {yaw: number; sec: number; charged: Set<number>} | null;
  peacockCooldown: number;
  dragonflyHover: number;
  mantisCuts: {ids: Set<number>; sec: number} | null;
  beetleBrace: number;
  hornetTag: {id: number; altitude: number; sec: number} | null;
  butterflySeed: {actor: SignatureActor; sec: number} | null;
  mantaWake: {yaw: number; meters: number; sec: number} | null;
  octPull: {actor:SignatureActor;originDistance:Map<number,number>;confirmed:Set<number>;sec:number;lead?:-1|1} | null;
  crabCharge: {actor:SignatureActor;absorbed:number;sec:number} | null;
  pteraRail: {actor:SignatureActor;sec:number} | null;
  skyCoil: {x:number;z:number;yaw:number;sec:number} | null;
  spinoOrigin: {actor: SignatureActor; sec: number} | null;
  diloPair: {a:number;b:number;sec:number} | null;
  alloPoint: {x:number;z:number;yaw:number;sec:number} | null;
  raptorPlant: {actor: SignatureActor; sec: number} | null;
  parasaurTune: {actor: SignatureActor; sec: number} | null;
  brachioRail: {actor: SignatureActor; target: {x:number;y:number;z:number}; sec: number} | null;
  ankyloPoint: {x: number; z: number; originX: number; originZ: number; sec: number} | null;
  centipedeAnchor: {actor: SignatureActor; sec: number} | null;
  cobraHood: number;
  craneAnchor: {x: number; y: number; z: number; sec: number} | null;
  saberLead: {side: -1 | 1; sec: number} | null;
  lionCorona: number;
  stagAnchor: { actor: SignatureActor; sec: number } | null;
  k9Locks: { ids: Set<number>; sec: number } | null;
  cheetahMomentum: number;
  crocGrip: {id: number; sec: number} | null;
  sharkTrace: {id: number; sec: number} | null;
  venom: Map<number, {sec: number; next: number; ticks: number}>;
  impulses: Map<number, { x: number; z: number; sec: number }>;
  falconWash:{id:number;age:number}|null;
  rhinoPrizes:Map<number,{age:number;amount:number}>;
  rhinoBrakes:Map<number,number>;
  sharkTwist:Map<number,{angle:number;sec:number}>;
  sharkClampedDepth:Map<number,{height:number;sec:number}>;
}

function freshSignatureTactics(): SignatureTactics {
  return {guard: 0, riposte: 0, rally: 0, rage: 0, sonar: 0, marked: new Set(), rabbitEvade: 0, rabbitCounter: 0, rabbitCooldown: 0, rabbitFrom: null, owlQuarry: null, peacockFan: null, peacockCooldown: 0, dragonflyHover: 0, mantisCuts: null, beetleBrace: 0, hornetTag: null, butterflySeed: null, mantaWake: null, ankyloPoint: null, octPull:null, crabCharge:null, pteraRail: null, skyCoil:null, spinoOrigin: null, diloPair: null, alloPoint: null, raptorPlant: null, parasaurTune: null, brachioRail: null, centipedeAnchor: null, cobraHood: 0, craneAnchor: null, saberLead: null, lionCorona: 0, stagAnchor: null, k9Locks: null, cheetahMomentum: 0, crocGrip: null, sharkTrace: null, venom: new Map(), impulses: new Map(), falconWash:null, rhinoPrizes:new Map(), rhinoBrakes:new Map(), sharkTwist:new Map(), sharkClampedDepth:new Map()};
}

export function clearSignatureCombat(state: CombatArenaState) {
  clearSuperionEffects(state);
  state.signatureControl.clear();
  state.signatureWeb = null;
  state.signatureTactics = freshSignatureTactics();
}

const octRelayLateral=(a:SignatureActor,x:number,z:number,lead:-1|1)=>((x-a.x)*Math.cos(a.yaw)-(z-a.z)*Math.sin(a.yaw))*lead;
const octRelayAt=(a:SignatureActor,x:number,z:number,lead:-1|1)=>{
  const lateral=octRelayLateral(a,x,z,lead);
  return lateral>=.48&&lateral<=2.8&&Math.hypot(x-a.x,z-a.z)<=3.15;
};
export function signatureFollowUpReady(state: CombatArenaState, kit: SignatureKit): boolean {
  const t = state.signatureTactics;
  return kit === 'optimus'||kit==='spider' ? state.overdrive01>=100 :
    kit === 'b_owl' ? !!t.owlQuarry && state.drones.some(d=>d.alive && d.id===t.owlQuarry?.id) :
    kit === 'b_peacock' ? !!t.peacockFan?.charged.size :
    kit === 'i_dragonfly' ? t.dragonflyHover > 0 :
    kit === 'm_octopus' ? !!t.octPull && state.drones.some(d=>d.alive&&t.octPull?.confirmed.has(d.id)) :
    kit === 'm_crab' ? t.crabCharge!==null :
    kit === 'j_pteranodon' ? t.pteraRail !== null :
    kit === 'skydragon' ? t.skyCoil !== null :
    kit === 'j_spinosaurus' ? t.spinoOrigin !== null :
    kit === 'j_dilophosaurus' ? !!dilophosaurusEndpoints(state) :
    kit === 'j_allosaurus' ? t.alloPoint !== null :
    kit === 'j_velociraptor' ? t.raptorPlant !== null :
    kit === 'j_parasaurolophus' ? t.parasaurTune !== null :
    kit === 'j_brachiosaurus' ? t.brachioRail !== null :
    kit === 'i_butterfly' ? t.butterflySeed !== null :
    kit === 'm_mantaray' ? t.mantaWake !== null :
    kit === 'j_ankylosaurus' ? t.ankyloPoint !== null :
    kit === 'i_mantis' ? !!t.mantisCuts && state.drones.some(d => d.alive && t.mantisCuts?.ids.has(d.id)) :
    kit === 'i_beetle' ? t.beetleBrace > 0 :
    kit === 'i_hornet' ? !!t.hornetTag && state.drones.some(d => d.alive && d.id === t.hornetTag?.id) :
    kit === 'b_centipede' ? !!t.centipedeAnchor :
    kit === 'b_cobra' ? t.cobraHood > 0 :
    kit === 'b_crane' ? !!t.craneAnchor :
    kit === 'b_sabertooth' ? !!t.saberLead :
    kit === 'b_lion' ? t.lionCorona > 0 :
    kit === 'b_rabbit' ? t.rabbitCounter > 0 :
    kit === 'b_stag' ? !!t.stagAnchor :
    kit === 'b_wolfdog' ? !!t.k9Locks && state.drones.some(d => d.alive && t.k9Locks?.ids.has(d.id)) :
    kit === 'b_cheetah' ? t.cheetahMomentum > 0 :
    kit === 'b_crocodile' ? !!t.crocGrip && state.drones.some(d => d.alive && d.id === t.crocGrip?.id) :
    kit === 'b_shark' ? !!t.sharkTrace && state.drones.some(d => d.alive && d.id === t.sharkTrace?.id) :
    kit === 'b_whale' && t.sonar > 0 && state.drones.some(d => d.alive && t.marked.has(d.id));
}

export const signatureUsesImmediateR = (kit: SignatureKit, slot: SignatureSlot): boolean =>
  slot === 'R' && (kit === 'optimus' || kit === 'b_whale' || kit === 'b_bat' || kit === 'b_wolfdog' || kit === 'b_rabbit' || kit === 'b_owl' || kit === 'b_peacock' || kit === 'i_butterfly' || kit === 'm_mantaray' || kit === 'j_velociraptor' || kit === 'j_parasaurolophus' || kit === 'j_brachiosaurus' || kit === 'j_dilophosaurus' || kit === 'j_pteranodon' || kit === 'skydragon');

// The arena keeps the fighter near camera Z; actual water travel comes from the
// existing signed fluid velocity, not the changing attack pose or moving backdrop.
function releaseOctopusPull(state: CombatArenaState) {
  const pull=state.signatureTactics.octPull;
  if (!pull) return;
  for (const id of pull.originDistance.keys()) {
    if (state.signatureControl.get(id)?.kind==='bite') state.signatureControl.delete(id);
    state.signatureTactics.impulses.delete(id);
  }
  state.signatureTactics.octPull=null;
}

export function stepRegionalSignatureModes(state: CombatArenaState, kit: SignatureKit | null,
    actor: SignatureActor, dt: number) {
  if (!state.active || !Number.isFinite(dt) || dt <= 0) return;
  const t = state.signatureTactics;
  const water = actor.swim && !actor.flight && !actor.transforming;
  if (t.octPull && (kit!=='m_octopus'||!canOctopusBattleArticulate(actor)||t.octPull.actor.form!==actor.form)) releaseOctopusPull(state);
  if (t.crabCharge && (kit!=='m_crab'||!canCrabBattleArticulate(actor)||t.crabCharge.actor.form!==actor.form)) t.crabCharge=null;
  if (kit === 'i_dragonfly' && (!actor.flight||actor.form!=='vehicle'||actor.transforming)) t.dragonflyHover=0;
  if (kit === 'i_hornet' && (!actor.flight||actor.form!=='vehicle'||actor.transforming)) t.hornetTag=null;
  // A glider can fold into its bow form in flight; landing erases the track.
  if (kit === 'j_pteranodon' && !actor.flight) t.pteraRail=null;
  if (kit === 'skydragon' && (!actor.flight||actor.form!=='vehicle'||actor.transforming)) t.skyCoil=null;
  if (kit === 'j_spinosaurus' && (actor.form !== 'robot'||actor.transforming||actor.flight)) t.spinoOrigin=null;
  if (kit === 'j_allosaurus' && (actor.form !== 'robot'||actor.transforming||actor.flight)) t.alloPoint=null;
  // The two living marks deliberately survive the beast to robot transformation.
  if (kit === 'j_dilophosaurus' && actor.flight) t.diloPair=null;
  if (kit === 'j_velociraptor' && (actor.form !== 'vehicle' || actor.transforming || actor.flight)) t.raptorPlant = null;
  if (kit === 'j_parasaurolophus' && (actor.form !== 'robot' || actor.transforming || actor.flight)) t.parasaurTune = null;
  if (kit === 'j_brachiosaurus' && (actor.form !== 'robot' || actor.transforming || actor.flight)) t.brachioRail = null;
  if (kit === 'i_butterfly' && (actor.form !== 'vehicle' || !actor.flight)) t.butterflySeed = null;
  if (kit === 'j_ankylosaurus' && (actor.form !== 'vehicle' || actor.flight)) t.ankyloPoint = null;
  if (kit !== 'm_mantaray' || !t.mantaWake) return;
  if (actor.form !== 'vehicle' || !actor.swim || actor.flight || Math.cos(actor.yaw - t.mantaWake.yaw) < .76) {
    t.mantaWake = null;
  } else if (Number.isFinite(actor.speed)) {
    t.mantaWake.meters = clamp(t.mantaWake.meters + actor.speed * Math.min(.12, dt) *
      Math.cos(actor.yaw - t.mantaWake.yaw), 0, 15);
  }
}

export function dilophosaurusEndpoints(state: CombatArenaState) {
  const pair=state.signatureTactics.diloPair;
  if (!pair) return null;
  const a=state.drones.find(d=>d.alive && d.id===pair.a);
  const b=state.drones.find(d=>d.alive && d.id===pair.b);
  return a && b ? {a,b} : null;
}

export function createCombatArenaState(): CombatArenaState {
  return {
    active: false,
    wave: 1,
    totalWaveCount: 0,
    score: 0,
    kills: 0,
    combo: 0,
    comboTimerSec: 0,
    overdrive01: 0,
    guardTimerSec: 0,
    parryCount: 0,
    playerShield: 100,
    playerMaxShield: 100,
    playerShieldRegenDelaySec: 0,
    playerHitFlash01: 0,
    perfectDodges: 0,
    lockedTargetId: null,
    targetFocusPart: 'left_wing',
    lastDamagedPartLabel: null,
    nextEntityId: 1,
    waveClearDelaySec: -1,
    waveBannerText: null,
    waveBannerTimerSec: 0,
    lastCalloutText: null,
    lastCalloutAccent: '#38bdf8',
    lastCalloutTimerSec: 0,
    signatureTactics: freshSignatureTactics(),
    signatureControl: new Map(),
    signatureWeb: null,
    drones: [],
    bolts: [],
    recentEvents: [],
    explosions: [],
  };
}

function createInitialDroneParts(maxHp: number): Record<CombatPartId, MechanicalPartArmorState> {
  const hullMax = Math.max(40, Math.round(maxHp * 0.56));
  const crestMax = Math.max(30, Math.round(maxHp * 0.42));
  const wingMax = Math.max(32, Math.round(maxHp * 0.44));
  const makePart = (partId: CombatPartId, maxIntegrity: number): MechanicalPartArmorState => ({
    partId,
    integrity: maxIntegrity,
    maxIntegrity,
    degradation01: 0,
    noiseStage: 0,
    scorchHeat01: 0,
    hitCount: 0,
  });
  return {
    hull_core: makePart('hull_core', hullMax),
    crest_visor: makePart('crest_visor', crestMax),
    left_wing: makePart('left_wing', wingMax),
    right_wing: makePart('right_wing', wingMax),
  };
}

/**
 * Returns the local-space center offset [x, y, z] of a mechanical part on a drone for precision targeting.
 */
export function getDronePartLocalOffset(partId: CombatPartId, droneScale = 1): [number, number, number] {
  if (partId === 'left_wing') return [-0.95 * droneScale, 0.05 * droneScale, -0.08 * droneScale];
  if (partId === 'right_wing') return [0.95 * droneScale, 0.05 * droneScale, -0.08 * droneScale];
  if (partId === 'crest_visor') return [0, 0.42 * droneScale, 0.04 * droneScale];
  return [0, 0, 0.12 * droneScale];
}

/**
 * Classifies a 3D world-space ray closest-approach offset relative to a drone's orientation
 * into one of its 4 targetable mechanical armor parts.
 */
export function determineHitMechanicalPart(
  drone: Pick<CombatDroneEntity, 'yawRad' | 'radius'>,
  worldOffsetX: number,
  worldOffsetY: number,
  worldOffsetZ: number,
  preferredPart?: CombatPartId
): CombatPartId {
  // Transform world offset into drone local space (local +Z = facing actor, local +X = drone right)
  const cosY = Math.cos(-drone.yawRad);
  const sinY = Math.sin(-drone.yawRad);
  const localX = worldOffsetX * cosY + worldOffsetZ * sinY;
  const localY = worldOffsetY;
  const r = Math.max(0.6, drone.radius);

  // When firing with an explicit sub-part target lock within the magnetic ion-beam tracking cone,
  // honor the locked mechanical part even if the cannon hit its mechanical yaw clamp on a flanking target.
  if (preferredPart && Math.hypot(localX, localY) <= r * 1.6) {
    return preferredPart;
  }

  // Strict 3D local-space geometric classification for free-aim / unguided ion shots
  if (localX <= -r * 0.34) return 'left_wing';
  if (localX >= r * 0.34) return 'right_wing';
  if (localY >= r * 0.24) return 'crest_visor';
  return 'hull_core';
}

function buildDroneSpec(
  id: number,
  kind: CombatDroneKind,
  indexInWave: number,
  totalInWave: number,
  wave: number,
  actorX: number,
  actorZ: number,
  isAerialBiome: boolean
): CombatDroneEntity {
  void totalInWave;
  const waveScale = 1 + (wave - 1) * 0.16;
  const altitudeBias = isAerialBiome ? 1.05 : 0;
  const FORMATION_SLOTS: readonly [number, number, number][] = [
    [-3.15, 4.45, 3.55],
    [-2.45, 2.85, 3.85],
    [-1.75, 1.85, 4.35],
    [-3.65, 3.65, 2.35],
    [2.35, 4.35, 2.85],
  ];
  const slot = FORMATION_SLOTS[indexInWave % FORMATION_SLOTS.length];
  const anchorX = slot[0];
  const anchorY = slot[1] + altitudeBias;
  const anchorZ = slot[2];

  if (kind === 'command_dreadnought') {
    const yPos = anchorY + 0.35;
    const maxHp = Math.round(240 * waveScale);
    return {
      id,
      kind,
      name: '霸天虎指挥舰机',
      x: actorX + anchorX,
      y: yPos,
      z: actorZ + anchorZ,
      vx: 0,
      vy: 0,
      vz: 0,
      yawRad: Math.PI,
      hp: maxHp,
      maxHp,
      shield: Math.round(110 * waveScale),
      maxShield: Math.round(110 * waveScale),
      radius: 1.25,
      phaseRad: id * 1.17,
      fireCooldownSec: 2.8,
      telegraph01: 0,
      hitFlash01: 0,
      alive: true,
      orbitAngle: anchorX,
      orbitRadius: anchorZ,
      baseHeightY: yPos,
      scoreValue: 800,
      parts: createInitialDroneParts(maxHp),
      lastHitPartId: null,
    };
  }

  if (kind === 'aegis_cruiser') {
    const yPos = anchorY;
    const maxHp = Math.round(145 * waveScale);
    return {
      id,
      kind,
      name: '重装护盾炮塔机',
      x: actorX + anchorX,
      y: yPos,
      z: actorZ + anchorZ,
      vx: 0,
      vy: 0,
      vz: 0,
      yawRad: Math.PI,
      hp: maxHp,
      maxHp,
      shield: Math.round(65 * waveScale),
      maxShield: Math.round(65 * waveScale),
      radius: 1.05,
      phaseRad: id * 1.73,
      fireCooldownSec: 3.1 + indexInWave * 0.45,
      telegraph01: 0,
      hitFlash01: 0,
      alive: true,
      orbitAngle: anchorX,
      orbitRadius: anchorZ,
      baseHeightY: yPos,
      scoreValue: 450,
      parts: createInitialDroneParts(maxHp),
      lastHitPartId: null,
    };
  }

  if (kind === 'striker_drone') {
    const yPos = anchorY;
    const maxHp = Math.round(115 * waveScale);
    return {
      id,
      kind,
      name: '突袭猎犬战机',
      x: actorX + anchorX,
      y: yPos,
      z: actorZ + anchorZ,
      vx: 0,
      vy: 0,
      vz: 0,
      yawRad: Math.PI,
      hp: maxHp,
      maxHp,
      shield: 0,
      maxShield: 0,
      radius: 0.92,
      phaseRad: id * 2.31,
      fireCooldownSec: 2.5 + indexInWave * 0.35,
      telegraph01: 0,
      hitFlash01: 0,
      alive: true,
      orbitAngle: anchorX,
      orbitRadius: anchorZ,
      baseHeightY: yPos,
      scoreValue: 320,
      parts: createInitialDroneParts(maxHp),
      lastHitPartId: null,
    };
  }

  // interceptor
  const yPos = anchorY;
  const maxHp = Math.round(135 * waveScale);
  return {
    id,
    kind: 'interceptor',
    name: '高空拦截无人机',
    x: actorX + anchorX,
    y: yPos,
    z: actorZ + anchorZ,
    vx: 0,
    vy: 0,
    vz: 0,
    yawRad: Math.PI,
    hp: maxHp,
    maxHp,
    shield: Math.round(25 * waveScale),
    maxShield: Math.round(25 * waveScale),
    radius: 0.95,
    phaseRad: id * 1.41,
    fireCooldownSec: 2.6 + indexInWave * 0.4,
    telegraph01: 0,
    hitFlash01: 0,
    alive: true,
    orbitAngle: anchorX,
    orbitRadius: anchorZ,
    baseHeightY: yPos,
    scoreValue: 350,
    parts: createInitialDroneParts(maxHp),
    lastHitPartId: null,
  };
}

const STEGO_FLANK_X=-1.70, STEGO_FLANK_Z=-3.55;
export type StegoTailImpact={spans:readonly StegoTailSpan[];alreadyHit?:ReadonlySet<number>;beat:'whip'|'left'|'right';edge?:readonly ElephantPoint[];clock?:number};
export function startCombatWave(
  state: CombatArenaState,
  wave: number,
  actorX: number,
  actorZ: number,
  isAerialBiome = false, stegoFlanker=false,
): void {
  state.active = true;
  state.wave = Math.max(1, Math.floor(wave));
  state.waveClearDelaySec = -1;
  clearSignatureCombat(state);
  state.bolts = [];

  const roster: CombatDroneKind[] = state.duoTrial
    ? state.wave===1?['interceptor','striker_drone']:state.wave===2?['aegis_cruiser','striker_drone']:['command_dreadnought','interceptor','striker_drone']
    : state.wave === 1
      ? ['interceptor', 'aegis_cruiser', 'striker_drone']
      : state.wave === 2
        ? ['interceptor', 'aegis_cruiser', 'striker_drone', 'interceptor']
        : ['interceptor', 'aegis_cruiser', 'command_dreadnought', 'striker_drone', 'interceptor'];

  state.drones = roster.map((kind, i) =>
    buildDroneSpec(
      state.nextEntityId++,
      kind,
      i,
      roster.length,
      state.wave,
      state.duoTrial?.x??actorX,
      state.duoTrial?.z??actorZ,
      isAerialBiome
    )
  );
  // The Stego drill has one true rear-left low flank. Other encounters and
  // original orbit anchors are unchanged, so replacing the role restores pursuit.
  const flank=stegoFlanker&&!isAerialBiome?state.drones.find(d=>d.kind==='striker_drone'):undefined;
  if(flank){flank.x=actorX+STEGO_FLANK_X;flank.z=actorZ+STEGO_FLANK_Z;}
  state.totalWaveCount = state.drones.length;
  state.lockedTargetId = state.drones[0]?.id ?? null;
  state.waveBannerText = state.duoTrial
    ? `战斗试炼 ${state.wave}/3 · ${state.wave===1?'近战与远程歼灭':state.wave===2?'破盾与控制':'终结指挥舰'}`
    : state.wave >= 3
      ? `WAVE ${String(state.wave).padStart(2, '0')} · 指挥舰机强袭来袭！`
      : `WAVE ${String(state.wave).padStart(2, '0')} · 敌机编队进入火控射程`;
  state.waveBannerTimerSec = 2.6;
}

export function resetCombatArena(
  state: CombatArenaState,
  actorX: number,
  actorZ: number,
  isAerialBiome = false, stegoFlanker=false,duoRole?:'optimus'|'spider',
): void {
  state.duoTrial=duoRole?{role:duoRole,x:actorX,z:actorZ,result:null}:undefined;
  state.score = 0;
  state.kills = 0;
  state.combo = 0;
  state.comboTimerSec = 0;
  state.overdrive01 = duoRole?0:25;
  state.guardTimerSec = 0;
  state.parryCount = 0;
  state.playerShield = state.playerMaxShield;
  state.playerShieldRegenDelaySec = 0;
  state.playerHitFlash01 = 0;
  state.perfectDodges = 0;
  state.recentEvents = [];
  state.explosions = [];
  state.lastCalloutText = null;
  state.lastCalloutTimerSec = 0;
  state.lastDamagedPartLabel = null;
  state.targetFocusPart = 'left_wing';
  startCombatWave(state, 1, actorX, actorZ, isAerialBiome, stegoFlanker);
}

/**
 * Activates a 0.72s Tactical Aegis Guard & Counter-Parry stance (`KeyV` / HUD button).
 * Any incoming enemy plasma bolt hitting during this window is reflected as a 120-DMG counter shockwave!
 */
export function triggerCombatGuard(state: CombatArenaState): boolean {
  if (!state.active) return false;
  state.guardTimerSec = 0.72;
  state.lastCalloutText = '磁盾格挡就绪 · 弹反窗口开启';
  state.lastCalloutAccent = '#38bdf8';
  state.lastCalloutTimerSec = 0.9;
  return true;
}

/**
 * Consumes 100% Overdrive Energy to unleash a massive 28m multi-target Star-Core Shockwave,
 * shattering armor across up to 6 enemy drones and restoring +35% player shield!
 */
export function triggerCombatOverdriveBurst(
  state: CombatArenaState,
  centerWorld: readonly [number, number, number]
): AttackResolutionResult & { fired: boolean } {
  if (!state.active || state.overdrive01 < 100) {
    return {
      fired: false,
      hitCount: 0,
      killCount: 0,
      shieldBreaks: 0,
      totalDamage: 0,
      impactPoint: null,
      hitPartId: null,
      partBreached: false,
      partDegradation01: 0,
    };
  }
  state.overdrive01 = 0;
  state.playerShield = Math.min(state.playerMaxShield, state.playerShield + 35);
  const res = resolvePlayerRadialBlast(state, centerWorld, 28.0, 220, '星核超载必杀', 6);
  // Prevent the overdrive burst itself from immediately refilling overdrive
  state.overdrive01 = 0;
  state.lastCalloutText =
    res.hitCount > 0
      ? `星核超载必杀!! 命中 ${res.hitCount} 机 · 造成 ${res.totalDamage} 伤害`
      : '星核超载必杀释放 · 护盾恢复 +35%';
  state.lastCalloutAccent = '#facc15';
  state.lastCalloutTimerSec = 2.4;
  return { ...res, fired: true };
}

export function setTargetFocusPart(state: CombatArenaState, partId: CombatPartId): void {
  state.targetFocusPart = partId;
}

export function getLockedDrone(state: CombatArenaState): CombatDroneEntity | null {
  if (!state.active) return null;
  if (state.lockedTargetId !== null) {
    const found = state.drones.find((d) => d.alive && d.id === state.lockedTargetId);
    if (found) return found;
  }
  const fallback = state.drones.find((d) => d.alive) ?? null;
  state.lockedTargetId = fallback ? fallback.id : null;
  return fallback;
}

export function cycleLockedTarget(state: CombatArenaState): CombatDroneEntity | null {
  const alive = state.drones.filter((d) => d.alive);
  if (alive.length === 0) {
    state.lockedTargetId = null;
    return null;
  }
  const idx = alive.findIndex((d) => d.id === state.lockedTargetId);
  const next = alive[(idx + 1) % alive.length];
  state.lockedTargetId = next.id;
  return next;
}

/**
 * Computes exact Cannon Pitch & Yaw angles (clamped to the Ion Cannon's mechanical limits)
 * to aim directly from `muzzleWorld` onto the currently locked enemy drone.
 */
export function computeLockOnAimSolution(
  state: CombatArenaState,
  muzzleWorld: readonly [number, number, number],
  actorYawRad: number,
  pitchMinDeg = -25,
  pitchMaxDeg = 45,
  yawMinDeg = -45,
  yawMaxDeg = 45
): LockOnAimSolution | null {
  const target = getLockedDrone(state);
  if (!target) return null;

  // Aim specifically at the selected mechanical armor sub-part on the locked target
  const droneScale = DRONE_RENDER_SCALE[target.kind];
  const [lx, ly, lz] = getDronePartLocalOffset(state.targetFocusPart, droneScale);
  const cosY = Math.cos(target.yawRad);
  const sinY = Math.sin(target.yawRad);
  const partWorldX = target.x + lx * cosY + lz * sinY;
  const partWorldY = target.y + ly;
  const partWorldZ = target.z - lx * sinY + lz * cosY;

  const dx = partWorldX - muzzleWorld[0];
  const dy = partWorldY - muzzleWorld[1];
  const dz = partWorldZ - muzzleWorld[2];
  const horiz = Math.max(0.25, Math.hypot(dx, dz));
  const worldYaw = Math.atan2(dx, dz);
  let relYaw = worldYaw - actorYawRad;
  while (relYaw > Math.PI) relYaw -= Math.PI * 2;
  while (relYaw < -Math.PI) relYaw += Math.PI * 2;

  const rawPitchDeg = (Math.atan2(dy, horiz) * 180) / Math.PI;
  const rawYawDeg = (relYaw * 180) / Math.PI;

  return {
    pitchDeg: Math.round(clamp(rawPitchDeg, pitchMinDeg, pitchMaxDeg)),
    yawDeg: Math.round(clamp(rawYawDeg, yawMinDeg, yawMaxDeg)),
    targetId: target.id,
    targetName: target.name,
    targetPartId: state.targetFocusPart,
    distanceM: Number(Math.hypot(dx, dy, dz).toFixed(2)),
  };
}

function degradeMechanicalPart(
  part: MechanicalPartArmorState,
  armorDamage: number
): { newlyBreached: boolean; degradation01: number } {
  const wasBreached = part.degradation01 >= 0.82;
  part.integrity = Math.max(0, part.integrity - armorDamage);
  part.degradation01 = Number(
    clamp(1 - part.integrity / Math.max(1, part.maxIntegrity), 0, 1).toFixed(3)
  );
  part.noiseStage =
    part.degradation01 >= 0.82
      ? 3
      : part.degradation01 >= 0.46
        ? 2
        : part.degradation01 >= 0.14
          ? 1
          : 0;
  part.scorchHeat01 = 1.0;
  part.hitCount++;
  const newlyBreached = !wasBreached && part.degradation01 >= 0.82;
  return { newlyBreached, degradation01: part.degradation01 };
}

function applyDamageToDrone(
  state: CombatArenaState,
  drone: CombatDroneEntity,
  rawDamage: number,
  critical: boolean,
  sourceLabel: string,
  hitPartId: CombatPartId = 'hull_core',
  splashAdjacentParts = false
): {
  applied: number;
  shieldBroken: boolean;
  killed: boolean;
  hitPartId: CombatPartId;
  partBreached: boolean;
  partDegradation01: number;
} {
  if (!drone.alive || rawDamage <= 0) {
    return {
      applied: 0,
      shieldBroken: false,
      killed: false,
      hitPartId,
      partBreached: false,
      partDegradation01: drone.parts[hitPartId]?.degradation01 ?? 0,
    };
  }

  const struckPart = drone.parts[hitPartId];
  // Exposed-core breach bonus (+25%) when striking an already crippled/breached armor section
  const alreadyBreached = struckPart.degradation01 >= 0.82;
  const dmg = Math.round(rawDamage * (critical ? 1.35 : 1.0) * (alreadyBreached ? 1.25 : 1.0));
  let remaining = dmg;
  let shieldBroken = false;

  if (drone.shield > 0) {
    if (remaining >= drone.shield) {
      remaining -= drone.shield;
      drone.shield = 0;
      shieldBroken = true;
    } else {
      drone.shield -= remaining;
      remaining = 0;
    }
  }

  // Even shield-mitigated ion shots thermally scorch the targeted outer armor by 30% of raw impact
  const armorPartDamage = remaining > 0 ? remaining : Math.round(dmg * 0.32);
  const partOutcome = degradeMechanicalPart(struckPart, armorPartDamage);
  drone.lastHitPartId = hitPartId;

  // AoE / heavy melee spreads secondary thermal wear to neighboring mechanical parts
  if (splashAdjacentParts && remaining > 0) {
    const splashDmg = Math.round(remaining * 0.35);
    for (const pid of COMBAT_PART_ORDER) {
      if (pid !== hitPartId) {
        degradeMechanicalPart(drone.parts[pid], splashDmg);
      }
    }
  }

  if (remaining > 0) {
    drone.hp = Math.max(0, drone.hp - remaining);
  }

  drone.hitFlash01 = 1.0;
  state.combo = Math.min(18, state.combo + 1);
  state.comboTimerSec = 5.4;
  const comboMult = 1 + Math.min(1.8, (state.combo - 1) * 0.15);
  const partMeta = COMBAT_PART_LABELS[hitPartId];
  const partPct = Math.round((1 - partOutcome.degradation01) * 100);
  state.lastDamagedPartLabel = `${drone.name}·${partMeta.shortLabel} (${partPct}%)`;

  // Charge Overdrive Energy Gauge on hits, shield breaks, part breaches, and kills!
  const overdriveGain =
    14 +
    (shieldBroken ? 15 : 0) +
    (partOutcome.newlyBreached ? 14 : 0) +
    (drone.hp <= 0 ? 18 : 0);
  state.overdrive01 = clamp(state.overdrive01 + overdriveGain, 0, 100);

  let killed = false;
  if (drone.hp <= 0) {
    drone.alive = false;
    killed = true;
    state.kills++;
    const bonus = Math.round(drone.scoreValue * comboMult);
    state.score += bonus;
    state.explosions.push({
      result: 'kill', droneKind: drone.kind, part: hitPartId, yaw: drone.yawRad,
      id: state.nextEntityId++,
      x: drone.x,
      y: drone.y,
      z: drone.z,
      scale: drone.kind === 'command_dreadnought' ? 2.45 : 1.55,
      accentHex: drone.kind === 'aegis_cruiser' ? '#38bdf8' : '#ff6b2b',
      ageSec: 0,
      maxAgeSec: 0.72,
    });
    if (state.lockedTargetId === drone.id) {
      const nextAlive = state.drones.find((d) => d.alive) ?? null;
      state.lockedTargetId = nextAlive ? nextAlive.id : null;
    }
    state.lastCalloutText = `击坠 ${drone.name} [${partMeta.shortLabel}贯穿] +${bonus} (${state.combo}x)`;
    state.lastCalloutAccent = '#fbbf24';
    state.lastCalloutTimerSec = 2.0;
  } else {
    state.score += Math.round(dmg * 1.4 * comboMult);
    state.explosions.push({
      result: shieldBroken ? 'shield' : 'contact', droneKind: drone.kind, part: hitPartId, yaw: drone.yawRad,
      id: state.nextEntityId++,
      x: drone.x,
      y: drone.y,
      z: drone.z,
      scale: shieldBroken || partOutcome.newlyBreached ? 1.25 : 0.72,
      accentHex: partOutcome.newlyBreached ? '#fb923c' : shieldBroken ? '#22d3ee' : '#f97316',
      ageSec: 0,
      maxAgeSec: 0.38,
    });
    state.lastCalloutText = partOutcome.newlyBreached
      ? `装甲破损! ${partMeta.name} 损毁 ${Math.round(partOutcome.degradation01 * 100)}% (-${dmg})`
      : shieldBroken
        ? `护盾击破·${partMeta.shortLabel}灼伤 -${dmg}`
        : alreadyBreached
          ? `破甲穿透! ${partMeta.name} -${dmg}`
          : `${sourceLabel} 命中 ${partMeta.name} -${dmg}`;
    state.lastCalloutAccent = partOutcome.newlyBreached
      ? '#fb923c'
      : shieldBroken
        ? '#22d3ee'
        : critical
          ? '#facc15'
          : '#38bdf8';
    state.lastCalloutTimerSec = 1.85;
  }

  state.recentEvents.push({
    id: state.nextEntityId++,
    x: drone.x,
    y: drone.y + drone.radius * 0.7,
    z: drone.z,
    damage: dmg,
    shieldBroken,
    killed,
    critical,
    label: killed
      ? `击坠 -${dmg}`
      : partOutcome.newlyBreached
        ? `${partMeta.shortLabel}破甲 -${dmg}`
        : shieldBroken
          ? `破盾 -${dmg}`
          : `${partMeta.shortLabel} -${dmg}`,
    accentHex: killed
      ? '#fbbf24'
      : partOutcome.newlyBreached
        ? '#fb923c'
        : shieldBroken
          ? '#22d3ee'
          : '#f97316',
    ageSec: 0,
    maxAgeSec: 1.1,
  });
  if (state.recentEvents.length > 10) {
    state.recentEvents.splice(0, state.recentEvents.length - 10);
  }

  return {
    applied: dmg,
    shieldBroken,
    killed,
    hitPartId,
    partBreached: partOutcome.newlyBreached,
    partDegradation01: partOutcome.degradation01,
  };
}

/**
 * Resolves an aimed Ion Rail-Cannon shot along `aimDirWorld` from `muzzleWorld`.
 * Localizes the exact 3D impact offset onto a specific mechanical armor part
 * (`hull_core`, `crest_visor`, `left_wing`, `right_wing`) and degrades its armor integrity.
 */
export function resolvePlayerCannonShot(
  state: CombatArenaState,
  muzzleWorld: readonly [number, number, number],
  aimDirWorld: readonly [number, number, number],
  baseDamage = 82,
  preferredPartOverride?: CombatPartId
): AttackResolutionResult {
  const result: AttackResolutionResult = {
    hitCount: 0,
    killCount: 0,
    shieldBreaks: 0,
    totalDamage: 0,
    impactPoint: null,
    hitPartId: null,
    partBreached: false,
    partDegradation01: 0,
  };
  if (!state.active) return result;

  const dirLen = Math.hypot(aimDirWorld[0], aimDirWorld[1], aimDirWorld[2]);
  if (dirLen < 1e-5) return result;
  const dx = aimDirWorld[0] / dirLen;
  const dy = aimDirWorld[1] / dirLen;
  const dz = aimDirWorld[2] / dirLen;

  let bestDrone: CombatDroneEntity | null = null;
  let bestScore = Infinity;
  let bestDistAlongRay = 0;

  for (const d of state.drones) {
    if (!d.alive) continue;
    const rx = d.x - muzzleWorld[0];
    const ry = d.y - muzzleWorld[1];
    const rz = d.z - muzzleWorld[2];
    const proj = rx * dx + ry * dy + rz * dz;
    if (proj < 1.0 || proj > 34.0) continue;

    const perpX = rx - dx * proj;
    const perpY = ry - dy * proj;
    const perpZ = rz - dz * proj;
    const perpDist = Math.hypot(perpX, perpY, perpZ);

    // Generous magnetic ion-rail plasma radius so both precision shots & slight parallax register crisply
    const hitTolerance = d.radius + 1.35 + proj * 0.055;
    if (perpDist <= hitTolerance) {
      const score = perpDist - (d.id === state.lockedTargetId ? 0.5 : 0);
      if (score < bestScore) {
        bestScore = score;
        bestDrone = d;
        bestDistAlongRay = proj;
      }
    }
  }

  if (!bestDrone) return result;

  // Closest point on the ion beam ray relative to the drone center
  const rayHitX = muzzleWorld[0] + dx * bestDistAlongRay;
  const rayHitY = muzzleWorld[1] + dy * bestDistAlongRay;
  const rayHitZ = muzzleWorld[2] + dz * bestDistAlongRay;
  const hitOffX = rayHitX - bestDrone.x;
  const hitOffY = rayHitY - bestDrone.y;
  const hitOffZ = rayHitZ - bestDrone.z;
  const centerErr = Math.hypot(hitOffX, hitOffY, hitOffZ);
  const critical = centerErr <= bestDrone.radius * 0.85;

  const hitPartId = determineHitMechanicalPart(
    bestDrone,
    hitOffX,
    hitOffY,
    hitOffZ,
    preferredPartOverride
  );

  state.lockedTargetId = bestDrone.id;
  const hit = applyDamageToDrone(
    state,
    bestDrone,
    baseDamage,
    critical,
    '离子巨炮',
    hitPartId,
    false
  );
  result.hitCount = 1;
  result.totalDamage = hit.applied;
  if (hit.shieldBroken) result.shieldBreaks = 1;
  if (hit.killed) result.killCount = 1;
  result.hitPartId = hit.hitPartId;
  result.partBreached = hit.partBreached;
  result.partDegradation01 = hit.partDegradation01;
  result.impactPoint = [bestDrone.x + hitOffX * 0.35, bestDrone.y + hitOffY * 0.35, bestDrone.z + hitOffZ * 0.35];
  return result;
}

/**
 * Resolves a Heavy Melee Sword Cleave Wave (`KeyX` 1/2/3 combo) against drones in frontal range.
 */
export function resolvePlayerMeleeSlash(
  state: CombatArenaState,
  originWorld: readonly [number, number, number],
  yawRad: number,
  comboStep: 1 | 2 | 3
): AttackResolutionResult {
  const result: AttackResolutionResult = {
    hitCount: 0,
    killCount: 0,
    shieldBreaks: 0,
    totalDamage: 0,
    impactPoint: null,
    hitPartId: null,
    partBreached: false,
    partDegradation01: 0,
  };
  if (!state.active) return result;

  const fwdX = Math.sin(yawRad);
  const fwdZ = Math.cos(yawRad);
  const maxRange = comboStep === 3 ? 16.5 : 14.0;
  const baseDmg = comboStep === 3 ? 78 : comboStep === 2 ? 56 : 48;
  const slashPart: CombatPartId =
    comboStep === 1 ? 'left_wing' : comboStep === 2 ? 'right_wing' : 'hull_core';

  for (const d of state.drones) {
    if (!d.alive) continue;
    const vx = d.x - originWorld[0];
    const vz = d.z - originWorld[2];
    const dist = Math.hypot(vx, vz);
    if (dist > maxRange) continue;
    const dot = (vx * fwdX + vz * fwdZ) / Math.max(0.01, dist);
    if (dot < 0.25) continue;

    const hit = applyDamageToDrone(
      state,
      d,
      baseDmg,
      comboStep === 3,
      comboStep === 3 ? '重刃终结斩' : '重刃裂斩',
      slashPart,
      true
    );
    result.hitCount++;
    result.totalDamage += hit.applied;
    if (hit.shieldBroken) result.shieldBreaks++;
    if (hit.killed) result.killCount++;
    if (!result.impactPoint) result.impactPoint = [d.x, d.y, d.z];
    result.hitPartId = hit.hitPartId;
    result.partBreached = result.partBreached || hit.partBreached;
    result.partDegradation01 = Math.max(result.partDegradation01, hit.partDegradation01);
  }

  return result;
}

/** Stego G: a local impulse starts at each measured support toe, not a crater centered on a forecast. */
export function resolveStegoGroundContact(state:CombatArenaState,
    feet:readonly (readonly [number,number,number])[],alreadyHit:ReadonlySet<number>, rear:boolean):number[]{
  const touching=feet.filter(p=>p.every(Number.isFinite)&&p[1]<=.115&&p[1]>=-.06);
  if(!state.active||!touching.length)return [];
  const selected=state.drones.flatMap(d=>{
    if(!d.alive||alreadyHit.has(d.id)||d.y>2.55)return [];
    const r=Math.min(...touching.map(foot=>Math.hypot(d.x-foot[0],d.z-foot[2])));
    return r<=1.6+Math.min(.92,d.radius)?[{d,r}]:[];
  }).sort((a,b)=>a.r-b.r||a.d.id-b.d.id).slice(0,1);
  return selected.flatMap(({d})=>applyDamageToDrone(state,d,rear?25:33,false,
    rear?'后足压踏':'前足压踏','left_wing',false).applied?[d.id]:[]);
}

type StegoPoint=readonly [number,number,number];
const stegoLastHit=(state:CombatArenaState,d:CombatDroneEntity,damage:number,label:string)=>
  applyDamageToDrone(state,d,damage,false,label,'left_wing',false).applied?d.id:null;

export function resolveStegoTachi(state:CombatArenaState, blade:readonly StegoPoint[],strike:number):number|null{
  if(!state.active||blade.length!==3||!blade.flat().every(Number.isFinite))return null;
  const contacts=state.drones.flatMap(d=>{
    if(!d.alive)return [];
    const gap=Math.min(crabJawDistance(d,{side:1,lower:blade[0],upper:blade[1]}),
      crabJawDistance(d,{side:1,lower:blade[1],upper:blade[2]}));
    return gap<=d.radius+.32?[{d,gap}]:[];
  }).sort((a,b)=>a.gap-b.gap||a.d.id-b.d.id);
  return contacts.length?stegoLastHit(state,contacts[0].d,28+Math.max(0,Math.min(2,strike))*8,'居合太刀'):null;
}

/** The new grounded T uses current rendered edge vertices, not X's legacy path radius. */
export function resolveStegoDraw(state:CombatArenaState,edge:readonly ElephantPoint[],clock:number,alreadyHit:ReadonlySet<number>,beat:'draw-oblique'|'draw-axial'){
  if(!state.active||!Number.isFinite(clock)||!edge.length||!edge.every(v=>v.every(Number.isFinite)))return null;
  const targets=state.drones.flatMap(d=>{
    if(!d.alive||alreadyHit.has(d.id))return [];
    const gap=roundedDroneHullDistance(d,edge,clock);
    return gap<=.058?[{d,gap}]:[];
  }).sort((a,b)=>a.gap-b.gap||a.d.id-b.d.id);
  const d=targets[0]?.d;
  return d?stegoLastHit(state,d,beat==='draw-oblique'?42:54,'换肩双引刃'):null;
}

/** Bolted halo rail packets or genuinely reflected incoming shots travel a finite swept segment. */
export type FalconStrikePoint=[number,number,number];
/** Named talon or rigid wing volumes only, never the old merely projected X region. */
export function resolveFalconPhysicalStrike(state:CombatArenaState,paths:readonly FalconStrikePoint[][],
    move:'rake'|'shear',already:Set<number>){
  if(!state.active)return [];
  const hits:number[]=[];
  for(const d of state.drones){
    if(!d.alive||already.has(d.id))continue;
    let nearest=Infinity;
    for(const path of paths)for(let k=1;k<path.length;k++){
      const a=path[k-1],b=path[k];if(![...a,...b].every(Number.isFinite))continue;
      nearest=Math.min(nearest,crabJawDistance(d,{side:1,lower:a,upper:b}));
    }
    if(nearest>d.radius+(move==='rake'?.28:.17))continue;
    already.add(d.id);hits.push(d.id);
    applyDamageToDrone(state,d,move==='rake'?58:78,false,move==='rake'?'垂爪掠取':'双翼分流切',
      move==='rake'?'hull_core':d.x<0?'left_wing':'right_wing');
  }
  if(hits.length)signatureCallout(state,move==='rake'?'实爪接触 · 垂爪掠取':'实翼切触 · 命中','#9cecff');
  return hits;
}

// Falcon X consumes only a projectile actually intersected by the mounted right wrist.
export function resolveFalconWristIntercept(state:CombatArenaState,edge:readonly FalconStrikePoint[]){
  if(!state.active||edge.length!==3||!edge.flat().every(Number.isFinite))return null;
  for(const b of state.bolts){
    if(!b.active||![b.x,b.y,b.z].every(Number.isFinite))continue;
    for(let i=1;i<edge.length;i++){
      if(crabJawDistance(b,{side:1,lower:edge[i-1],upper:edge[i]})>.27)continue;
      b.active=false;signatureCallout(state,'仅腕缘接触 · 截弹','#9cecff');return b.id;
    }
  }
  return null;
}

// Two close physical optics supply origin. Yaw/pitch are aim, not an invisible damage cone.
export function resolveFalconOpticSurvey(state:CombatArenaState,origin:FalconStrikePoint,direction:FalconStrikePoint,lockedId:number|null){
  if(!state.active||![...origin,...direction].every(Number.isFinite))return null;
  const norm=Math.hypot(...direction);if(norm<.10)return null;
  const n=direction.map(x=>x/norm), candidates=state.drones.flatMap(d=>{
    if(!d.alive||(lockedId!==null&&lockedId!==d.id))return [];
    const vx=d.x-origin[0],vy=d.y-origin[1],vz=d.z-origin[2],along=vx*n[0]+vy*n[1]+vz*n[2];
    const rad=Math.hypot(vx-n[0]*along,vy-n[1]*along,vz-n[2]*along);
    return along>=.4&&along<=13.2&&rad<=d.radius+.44?[{d,along,rad}]:[];
  }).sort((a,b)=>a.rad-b.rad||a.along-b.along||a.d.id-b.d.id);
  const d=candidates[0]?.d;if(!d)return null;
  signatureCallout(state,'双目交会 · 目标已测绘','#9cecff');return d.id;
}

/** The downstroke reaches a single previously surveyed airframe below actual wing roots/tips. */
export function resolveFalconWingWake(state:CombatArenaState,span:readonly FalconStrikePoint[],markedId:number){
  if(!state.active||span.length!==4||!span.flat().every(Number.isFinite))return null;
  const d=state.drones.find(x=>x.id===markedId&&x.alive);if(!d)return null;
  const pair=[span[0],span[1]], inside=(pair:FalconStrikePoint[])=>{
    const [a,b]=pair;
    const lift=(a[1]+b[1])*.5-d.y;
    const center={x:d.x,y:0,z:d.z};
    const aa:[number,number,number]=[a[0],0,a[2]],bb:[number,number,number]=[b[0],0,b[2]];
    return lift>=.12&&lift<=2.70&&crabJawDistance(center,{side:1,lower:aa,upper:bb})<=d.radius+.40;
  };
  if(!inside(pair)&&!inside([span[2],span[3]]))return null;
  state.signatureTactics.falconWash={id:d.id,age:0};
  signatureCallout(state,'测绘尾流 · 仅压低标记目标','#9cecff');return d.id;
}

type ChameleonPoint=[number,number,number];
const chamFinite=(a:readonly ChameleonPoint[],n:number)=>a.length>=n&&a.flat().every(Number.isFinite);
const chamNear=(d:{x:number;y:number;z:number},p:readonly ChameleonPoint[])=>
  Math.min(...p.slice(1).map((u,i)=>crabJawDistance(d,{side:1,lower:p[i],upper:u})));
/** Read actual opposing turret gaze at the displayed tell. No shield, aim, cooldown, lock or bolt state changes. */
export function readChameleonTelegraph(state:CombatArenaState,eyes:readonly (readonly ChameleonPoint[])[]){
  if(!state.active||eyes.length!==2||eyes.some(e=>!chamFinite(e,2)))return null;
  const choices=eyes.flatMap(([a,b],i)=>{
    const vx=b[0]-a[0],vy=b[1]-a[1],vz=b[2]-a[2],norm=Math.hypot(vx,vy,vz);
    if(norm<.01)return [];
    return state.drones.flatMap(d=>{
      const x=d.x-a[0],y=d.y-a[1],z=d.z-a[2],dist=Math.hypot(x,y,z);
      const cone=(x*vx+y*vy+z*vz)/(norm*dist);
      return d.alive&&dist<=8.1&&dist>=.3&&cone>=.72&&d.telegraph01>.08&&d.fireCooldownSec>.018&&d.fireCooldownSec<=.72?
        [{d,side:i===0?-1 as const:1 as const,cos:cone}]:[];
    });
  }).sort((a,b)=>a.d.fireCooldownSec-b.d.fireCooldownSec||b.cos-a.cos||a.d.id-b.d.id);
  const c=choices[0];
  signatureCallout(state,c?((c.side<0?'左眼':'右眼')+('读到正在蓄射，约 '+c.d.fireCooldownSec.toFixed(1)+' 秒发射 · 可接 T 或 V')):'双目窥势 · 当前视窗没有蓄射', '#65e8c7');
  return c?{id:c.d.id,side:c.side,remaining:c.d.fireCooldownSec}:null;
}
/** The distal tongue has per-vertex hull proximity; require live low front contact on a loaded claw stance. */
export function resolveChameleonTongue(state:CombatArenaState,tip:readonly ChameleonPoint[],clock:number,
    grounded:number){
  if(!state.active||grounded<3||!Number.isFinite(grounded)||!chamFinite(tip,3))return null;
  const candidates=state.drones.flatMap(d=>{
    if(!d.alive)return [];
    const distance=roundedDroneHullDistance(d,tip,clock);
    return distance<=.054?[{d,distance}]:[];
  }).sort((a,b)=>a.distance-b.distance||a.d.id-b.d.id);
  const d=candidates[0]?.d;if(!d)return null;
  applyDamageToDrone(state,d,78,false,'弹舌截瞬','hull_core');
  signatureCallout(state,'舌尖实触 · 当拍击中，随后收舌，不牵引','#65e8c7');
  return d.id;
}
export function resolveChameleonSnub(state:CombatArenaState,probe:readonly ChameleonPoint[],clock:number,
    side:-1|1,grounded:number){
  if(!state.active||grounded<2||!Number.isFinite(grounded)||!chamFinite(probe,3))return null;
  const nearest=state.drones.flatMap(d=>{
    const dist=d.alive?roundedDroneHullDistance(d,probe,clock):Infinity;
    return dist<=.059?[{d,dist}]:[];
  }).sort((a,b)=>a.dist-b.dist||a.d.id-b.d.id)[0]?.d;
  if(!nearest)return null;
  nearest.phaseRad+=side*.88;nearest.hitFlash01=.33;
  signatureCallout(state,'实杆拨拍 · 改变对手轨道相位，不扣血盾','#65e8c7');
  return nearest.id;
}
const drawnDroneScale=(kind:CombatDroneKind)=>kind==='command_dreadnought'?1.06:kind==='aegis_cruiser'?.84:kind==='striker_drone'?.72:.78;
function drawnDroneAttitude(d:CombatDroneEntity,t:number){
  return {pitch:Math.sin(t*2.4+d.phaseRad)*.08,yaw:d.yawRad,roll:clamp(-d.vx*.045,-.42,.42)};
}
export function chameleonVisorPoint(d:CombatDroneEntity,clock:number):ChameleonPoint{
  const {pitch,yaw,roll}=drawnDroneAttitude(d,clock),scale=drawnDroneScale(d.kind);
  const x=-.34*Math.sin(roll),y=.34*Math.cos(roll),z=-.05;
  const x2=Math.cos(yaw)*x+Math.sin(yaw)*z,z2=-Math.sin(yaw)*x+Math.cos(yaw)*z;
  return [d.x+x2*scale,d.y+(Math.cos(pitch)*y-Math.sin(pitch)*z2)*scale,d.z+(Math.sin(pitch)*y+Math.cos(pitch)*z2)*scale];
}
export function resolveChameleonPin(state:CombatArenaState,from:ChameleonPoint,to:ChameleonPoint,only?:number,clock=0){
  if(!state.active||!chamFinite([from,to],2)||!Number.isFinite(clock))return null;
  const count=Math.max(1,Math.ceil(Math.hypot(...to.map((v,i)=>v-from[i]))/.037));
  let choice:{d:CombatDroneEntity;first:number}|undefined;
  for(const d of state.drones){
    if(!d.alive||only!==undefined&&d.id!==only)continue;
    const {pitch,yaw,roll}=drawnDroneAttitude(d,clock),scale=drawnDroneScale(d.kind),
      cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw),cr=Math.cos(roll),sr=Math.sin(roll);
    const crestAngle=d.parts.crest_visor.degradation01*.22,cc=Math.cos(crestAngle),ss=Math.sin(crestAngle);
    for(let i=0;i<=count;i++){
      const f=i/count;
      const a=(from[0]+(to[0]-from[0])*f-d.x)/scale,b=(from[1]+(to[1]-from[1])*f-d.y)/scale,c=(from[2]+(to[2]-from[2])*f-d.z)/scale;
      const b1=cp*b+sp*c,c1=-sp*b+cp*c,a2=cy*a-sy*c1,z=sy*a+cy*c1+.05;
      const x=cr*a2+sr*b1,y=-sr*a2+cr*b1-.34;
      // The rendered octahedral visor, not the navigation radius or a hit anywhere on the shell.
      const p=Math.abs(cc*x+ss*y)/.529+Math.abs(-ss*x+cc*y)/.239+Math.abs(z)/.681;
      if(p<=1.19&&(!choice||i<choice.first||i===choice.first&&d.id<choice.d.id)){choice={d,first:i};break;}
    }
  }
  const q=choice?.d;if(!q)return null;
  const visor=q.parts.crest_visor,before=visor.integrity;
  if(before<=0){
    signatureCallout(state,'实针触到耗尽的目镜 · 无蓄能','#65e8c7');return q.id;
  }
  degradeMechanicalPart(visor,27);q.lastHitPartId='crest_visor';q.hitFlash01=.60;
  const gain=visor.integrity<before?Math.min(15,Math.max(0,100-state.overdrive01)):0;
  state.overdrive01+=gain;
  signatureCallout(state,gain>0?`实针磨损目镜 · 蓄能 +${gain}，不扣血盾`:'实针磨损目镜 · 不扣血盾','#65e8c7');
  return q.id;
}
export function spendChameleonSplit(state:CombatArenaState){
  if(!state.active||state.overdrive01<100)return false;
  state.overdrive01=0;return true;
}
/** Firing-angle change only where the live bolt crosses a visible spiral rail. No imaginary plane in the empty spiral. */
export function redirectChameleonBolts(state:CombatArenaState,spiral:readonly (readonly ChameleonPoint[])[],
  dt:number,side:-1|1,seen:Set<number>,supports:number,limit:number){
  if(!state.active||supports<2||seen.size>=limit||!Number.isFinite(dt)||!Number.isFinite(supports))return [];
  const rails=spiral.filter(path=>chamFinite(path,3));if(!rails.length)return [];
  const hit:number[]=[];
  for(const b of state.bolts){
    if(seen.size>=limit)break;
    const speed=Math.hypot(b.vx,b.vy,b.vz),span=Math.min(clamp(dt,0,.12),b.maxLifeSec-b.lifeSec);
    if(!b.active||seen.has(b.id)||!Number.isFinite(speed)||speed<1||span<=0)continue;
    const steps=Math.ceil(span*speed/.075);
    let touching=false;
    for(let j=0;j<=steps&&!touching;j++){
      const t=span*j/steps,p={x:b.x+b.vx*t,y:b.y+b.vy*t,z:b.z+b.vz*t};
      touching=rails.some(r=>chamNear(p,r)<=.16);
    }
    if(!touching)continue;
    const s=Math.sin(.65*side),c=Math.cos(.65*side),x=b.vx,z=b.vz;
    b.vx=x*c+z*s;b.vz=z*c-x*s;
    seen.add(b.id);hit.push(b.id);
  }
  if(hit.length)signatureCallout(state,'来弹实际掠过螺旋镜缘，转向后仍可命中','#65e8c7');
  return hit;
}

export type ElephantContact='trunk'|'gate'|'hook'|'catch';
type ElephantPoint=[number,number,number];
const elephantValid=(p:readonly ElephantPoint[],n=3)=>p.length>=n&&p.flat().every(Number.isFinite);
const elephantStrip=(v:{x:number;y:number;z:number},p:readonly ElephantPoint[])=>
  Math.min(...p.slice(1).map((b,i)=>crabJawDistance(v,{side:1,lower:p[i],upper:b})));
function elephantTriangleDistance(v:ElephantPoint,a:ElephantPoint,b:ElephantPoint,c:ElephantPoint){
  const ab=b.map((x,i)=>x-a[i]),ac=c.map((x,i)=>x-a[i]),q=v.map((x,i)=>x-a[i]);
  const dot=(p:number[],r:number[])=>p.reduce((z,x,i)=>z+x*r[i],0);
  const den=dot(ab,ab)*dot(ac,ac)-dot(ab,ac)**2;
  const u=(dot(ac,ac)*dot(q,ab)-dot(ab,ac)*dot(q,ac))/den;
  const w=(dot(ab,ab)*dot(q,ac)-dot(ab,ac)*dot(q,ab))/den;
  const on=u>=0&&w>=0&&u+w<=1;
  if(on)return Math.hypot(...q.map((x,i)=>x-u*ab[i]-w*ac[i]));
  return elephantStrip({x:v[0],y:v[1],z:v[2]},[a,b,c,a]);
}
const elephantPanelDistance=(v:ElephantPoint,p:readonly ElephantPoint[])=>Math.min(
  elephantTriangleDistance(v,p[0],p[1],p[2]),elephantTriangleDistance(v,p[0],p[2],p[3]));
/**
 * Conservative rounded-box proxy inside the visible hull, matching combat rig dimensions
 * (1.18×.56×1.32, 0.11 chamfer) and live whole-drone heading/bank.
 * An attack can't land solely because it entered the drone's forgiving navigation sphere.
 */
function roundedDroneHullDistance(d:CombatDroneEntity,vertices:readonly ElephantPoint[],elapsedSec:number){
  if(!Number.isFinite(elapsedSec)||vertices.length===0)return Infinity;
  const scale=drawnDroneScale(d.kind),{pitch,yaw,roll}=drawnDroneAttitude(d,elapsedSec);
  const cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw),cr=Math.cos(roll),sr=Math.sin(roll);
  let minimum=Infinity;
  for(const v of vertices){
    if(!v.every(Number.isFinite))continue;
    const a=(v[0]-d.x)/scale,b=(v[1]-d.y)/scale,c=(v[2]-d.z)/scale;
    const b1=cp*b+sp*c,c1=-sp*b+cp*c,a2=cy*a-sy*c1,c2=sy*a+cy*c1;
    const x=Math.abs(cr*a2+sr*b1)-.48,y=Math.abs(-sr*a2+cr*b1)-.17,z=Math.abs(c2)-.55;
    const dist=Math.hypot(Math.max(0,x),Math.max(0,y),Math.max(0,z))+Math.min(0,Math.max(x,y,z))-.11;
    minimum=Math.min(minimum,dist*scale);
  }
  return minimum;
}
export const elephantGateHullDistance=roundedDroneHullDistance;
const CRAB_BEAST_DRAWN_CONTACT_PAD=.032;
/** Conservative visible rounded hull/wing collision for the Beast close, not the arena navigation sphere. */
function crabBeastSolidDistance(d:CombatDroneEntity,vertices:readonly CrabForgePoint[],t:number){
  let best=roundedDroneHullDistance(d,vertices,t);
  if(!Number.isFinite(t)||vertices.length===0)return best;
  const sc=drawnDroneScale(d.kind),{pitch,yaw,roll}=drawnDroneAttitude(d,t);
  const cp=Math.cos(pitch),sp=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw),cr=Math.cos(roll),sr=Math.sin(roll);
  const cwp=Math.cos(.08),swp=Math.sin(.08),flap=Math.sin(t*5.2+d.phaseRad)*.14;
  for(const sign of [-1,1] as const){
    const deg=d.parts[sign<0?'left_wing':'right_wing'].degradation01;
    const jitter=deg>.4?(sign<0?Math.sin(t*28+d.phaseRad):Math.cos(t*26+d.phaseRad))*deg*.08:0;
    const wy=-sign*.24,wr=sign*(.22+flap+deg*.36)+jitter,cwy=Math.cos(wy),swy=Math.sin(wy),cwr=Math.cos(wr),swr=Math.sin(wr);
    for(const v of vertices){
      if(!v.every(Number.isFinite))continue;
      const ax=(v[0]-d.x)/sc,ay=(v[1]-d.y)/sc,az=(v[2]-d.z)/sc;
      const b1=cp*ay+sp*az,c1=-sp*ay+cp*az,a2=cy*ax-sy*c1,c2=sy*ax+cy*c1;
      const a=cr*a2+sr*b1-sign*1.02,b=-sr*a2+cr*b1-.06,c=c2+.10;
      const d1=cwp*b+swp*c,e1=-swp*b+cwp*c,a3=cwy*a-swy*e1,e2=swy*a+cwy*e1;
      const x=Math.abs(cwr*a3+swr*d1)-.435,y=Math.abs(-swr*a3+cwr*d1)-.04,z=Math.abs(e2)-.30;
      const dist=Math.hypot(Math.max(0,x),Math.max(0,y),Math.max(0,z))+Math.min(0,Math.max(x,y,z))-.04;
      best=Math.min(best,dist*sc);
    }
  }
  return best;
}

/** Each contact uses only the rendered trunk, halberd or shield in the owning frame; stance and form gates live beside the cast. */
export function resolveElephantContact(state:CombatArenaState,path:readonly ElephantPoint[],move:ElephantContact,
    side:-1|1,yaw:number,loadedSupports:number,only?:number,blade?:{vertices:readonly ElephantPoint[];elapsedSec:number}){
  if(!state.active||loadedSupports<2||!Number.isFinite(loadedSupports)||!Number.isFinite(yaw)||
     !elephantValid(path,move==='catch'?4:3))return null;
  const d=state.drones.flatMap(d=>{
    if(!d.alive||only!==undefined&&d.id!==only)return [];
    const distance=move==='gate'?(blade?roundedDroneHullDistance(d,blade.vertices,blade.elapsedSec):Infinity):
      move==='catch'?elephantPanelDistance([d.x,d.y,d.z],path):elephantStrip(d,path);
    return distance<=(move==='gate'?.05:d.radius+.14)?[{d,distance}]:[];
  }).sort((a,b)=>a.distance-b.distance||a.d.id-b.d.id)[0]?.d;
  if(!d)return null;
  if(move==='trunk'){
    // End effect follows the selected lane and persists as an offset, rather than damage or a boolean 'mark'.
    const dx=Math.cos(yaw)*side,dz=-Math.sin(yaw)*side;
    d.vx+=2.4*dx;d.vz+=2.4*dz;d.orbitAngle=clamp(d.orbitAngle+1.02*dx,-7,7);
    d.orbitRadius=clamp(d.orbitRadius+.86*dz,2.3,18);d.hitFlash01=.52;
    signatureCallout(state,'长鼻挂中 · 对方巡行线被偏置，不扣血盾','#8edbf8');
  }else if(move==='gate'){
    applyDamageToDrone(state,d,87,false,'塔门截线','hull_core');
    signatureCallout(state,'象牙戟实触 · 本侧阵线受击，无震波','#8edbf8');
  }else if(move==='hook'){
    // The back of the halberd changes the next approach distance, not a swipe damage/armor effect.
    d.orbitRadius=clamp(d.orbitRadius+1.27,2.3,18);d.hitFlash01=.44;
    signatureCallout(state,'实戟拨道 · 推后巡行纵距，不扣血盾','#8edbf8');
  }else{
    d.baseHeightY=Math.min(6.8,d.baseHeightY+.70);d.hitFlash01=.44;
    signatureCallout(state,'实盾托行 · 抬高对方巡行层，不扣血盾','#8edbf8');
  }
  return d.id;
}
export function spendElephantDoors(state:CombatArenaState){
  if(!state.active||state.overdrive01<100)return false;
  state.overdrive01=0;return true;
}
/** Fixed U deflects one bolt's damage downward. O can stop one real crossing per closed shield. */
export function resolveElephantPanels(state:CombatArenaState,panels:readonly (readonly ElephantPoint[])[],dt:number,
    doors:boolean,used:Set<number>,received:Set<number>,supports:number){
  if(!state.active||supports<2||!Number.isFinite(supports)||!Number.isFinite(dt))return [];
  const hits:number[]=[];
  for(let i=0;i<panels.length;i++){
    const panel=panels[i];if(used.has(i)||panel.length!==4||!elephantValid(panel,4))continue;
    for(const b of state.bolts){
      const speed=Math.hypot(b.vx,b.vy,b.vz),span=Math.min(clamp(dt,0,.12),b.maxLifeSec-b.lifeSec);
      if(!b.active||received.has(b.id)||!Number.isFinite(speed)||speed<1||!(span>0))continue;
      const steps=Math.ceil(speed*span/.07);
      let contact=false;
      for(let k=0;k<=steps&&!contact;k++){
        const f=k/steps*span;
        contact=elephantPanelDistance([b.x+b.vx*f,b.y+b.vy*f,b.z+b.vz*f],panel)<=.13;
      }
      if(!contact)continue;
      used.add(i);received.add(b.id);hits.push(b.id);
      if(doors)b.active=false;
      else b.damage*=.45;
      break;
    }
  }
  if(hits.length)signatureCallout(state,doors?'实弹撞上塔门 · 每面最多挡一枚':'入射弹擦到偏盾 · 仍可能造成较低伤害','#8edbf8');
  return hits;
}

export type BatPoint=[number,number,number];
export type BatContact='hook'|'membrane'|'rapier'|'orb';
const validBatPath=(path:readonly BatPoint[])=>path.length>=3&&path.flat().every(Number.isFinite);
const batNear=(v:{x:number;y:number;z:number},path:readonly BatPoint[])=>{
  let near=Infinity;
  for(let i=1;i<path.length;i++)near=Math.min(near,crabJawDistance(v,{side:1,lower:path[i-1],upper:path[i]}));
  return near;
};
/** Contact evidence comes from mounted anatomy. An absent anchor, empty air or another locked target cannot land. */
export function resolveBatContact(state:CombatArenaState,paths:readonly (readonly BatPoint[])[],mode:BatContact,
    side:-1|1,only?:number){
  if(!state.active||!paths.length||paths.some(p=>!validBatPath(p)))return null;
  const q=state.drones.flatMap(d=>{
    if(!d.alive||only!==undefined&&d.id!==only)return [];
    const near=Math.min(...paths.map(path=>batNear(d,path)));
    return near<=d.radius+.13?[{d,near}]:[];
  }).sort((a,b)=>a.near-b.near||a.d.id-b.d.id)[0]?.d;
  if(!q)return null;
  const hookedSide=mode==='hook'&&paths.length===2?(batNear(q,paths[0])<=batNear(q,paths[1])?-1:1):side;
  const wing=hookedSide<0?'left_wing':'right_wing';
  if(mode==='hook'){
    degradeMechanicalPart(q.parts[wing],23);q.lastHitPartId=wing;q.hitFlash01=.61;
    q.baseHeightY=Math.max(1.4,q.baseHeightY-.60);
    signatureCallout(state,'倒钩实触 · 翼段受损、巡行高度下沉','#e5b5f7');
  }else if(mode==='membrane'){
    applyDamageToDrone(state,q,88,false,'膜腕反推','hull_core');
    signatureCallout(state,'实际膜腕接触 · 无远程冲击波','#e5b5f7');
  }else if(mode==='rapier'){
    // A single mounted thrust can alter where the next course crosses, not shoot a sword wave.
    degradeMechanicalPart(q.parts.hull_core,28);q.lastHitPartId='hull_core';q.hitFlash01=.61;
    q.orbitRadius=clamp(q.orbitRadius-.73,2.4,18);
    signatureCallout(state,'实剑定距 · 探到外甲后缩短巡行纵距','#e5b5f7');
  }else{
    const shieldRemoved=Math.min(49,Math.max(0,q.shield));
    if(shieldRemoved>0){
      q.shield-=shieldRemoved;q.hitFlash01=.55;
      // Do not route this through part breach amplification; armour and HP are out of scope.
      state.recentEvents.push({id:state.nextEntityId++,x:q.x,y:q.y+q.radius*.65,z:q.z,
        damage:shieldRemoved,shieldBroken:q.shield===0,killed:false,critical:false,
        label:`声核剥盾 -${shieldRemoved}`,accentHex:'#e5b5f7',ageSec:0,maxAgeSec:.72});
    }
    signatureCallout(state,shieldRemoved>0?'声核接触 · 只剥盾、不扣生命':'声核接触 · 目标已无盾','#e5b5f7');
  }
  return q.id;
}
export function sampleBatEarApproach(state:CombatArenaState,ears:readonly BatPoint[]){
  if(!state.active||ears.length!==2||!ears.flat().every(Number.isFinite))return null;
  const center=ears[0].map((x,k)=>(x+ears[1][k])*.5) as BatPoint;
  const evaluated=state.bolts.filter(b=>b.active).flatMap(b=>{
    const velocity=[b.vx,b.vy,b.vz],vx=velocity.reduce((a,c)=>a+c*c,0);
    if(vx<1)return [];
    const t=((center[0]-b.x)*b.vx+(center[1]-b.y)*b.vy+(center[2]-b.z)*b.vz)/vx;
    if(t<0||t>.52)return [];
    const p=[b.x+t*b.vx,b.y+t*b.vy,b.z+t*b.vz] as BatPoint;
    if(Math.hypot(...p.map((x,k)=>x-center[k]))>2.2)return [];
    const diff=Math.hypot(...p.map((x,k)=>x-ears[0][k]))-Math.hypot(...p.map((x,k)=>x-ears[1][k]));
    return [{bolt:b.id,side:diff<-.12?'left' as const:diff>.12?'right' as const:'front' as const,t}];
  }).sort((a,b)=>a.t-b.t||a.bolt-b.bolt);
  const q=evaluated[0];
  signatureCallout(state,q?'双耳判回 · '+(q.side==='left'?'左侧弹道':q.side==='right'?'右侧弹道':'正中弹道'):'双耳判回 · 暂无接近弹道','#e5b5f7');
  return q??null;
}
export function spendBatCurtain(state:CombatArenaState){
  if(!state.active||state.overdrive01<100)return false;
  state.overdrive01=0;return true;
}
/** Interrupt new eligible fire only when its live aim line meets a mounted side curtain. */
export function blockBatWindup(state:CombatArenaState,panels:readonly (readonly BatPoint[])[],player:BatPoint){
  if(!state.active||panels.length!==2||panels.some(p=>!validBatPath(p))||!player.every(Number.isFinite))return [];
  const ids:number[]=[];
  for(const d of state.drones){
    if(!d.alive||d.telegraph01<.18||d.fireCooldownSec>.66||d.fireCooldownSec<=0)continue;
    const pathDistance=Math.hypot(d.x-player[0],d.y-player[1],d.z-player[2]);
    if(pathDistance>12||pathDistance<.7)continue;
    const hits=[.11,.16,.21,.27,.34,.41].some(w=>panels.some(path=>batNear({
      x:player[0]+w*(d.x-player[0]),y:player[1]+w*(d.y-player[1]),z:player[2]+w*(d.z-player[2])},path)<=.48));
    if(hits){d.fireCooldownSec=1.38;d.telegraph01=0;ids.push(d.id);}
  }
  if(ids.length)signatureCallout(state,'双幕闭合 · 仅截断相交的未发射瞄准','#e5b5f7');
  return ids;
}

export type ScorpionPoint=[number,number,number];
export type ScorpionContact='probe'|'dropPin'|'ratchet'|'needleLock'|'rebound';
/** Uses only short terminal rows from the actual assembled needle/jaw at the authored beat. */
export function resolveScorpionContact(state:CombatArenaState,path:readonly ScorpionPoint[],move:ScorpionContact,side:-1|1,lock?:number){
  if(!state.active||path.length<3||!path.flat().every(Number.isFinite))return null;
  const [a,b,c]=path.slice(-3);
  if(Math.hypot(c[0]-a[0],c[1]-a[1],c[2]-a[2])<.10)return null;
  const nearest=(d:{x:number;y:number;z:number})=>Math.min(
    crabJawDistance(d,{side,lower:a,upper:b}),crabJawDistance(d,{side,lower:b,upper:c}));
  const q=state.drones.flatMap(d=>{
    if(!d.alive||(lock!==undefined&&d.id!==lock))return [];
    const dist=nearest(d);
    return dist<=d.radius+.13?[{d,dist}]:[];
  }).sort((a,b)=>a.dist-b.dist||a.d.id-b.d.id)[0]?.d;
  if(!q)return null;
  if(move==='probe'){
    if(q.shield>0)applyDamageToDrone(state,q,Math.min(26,q.shield),false,'弧针卸盾','crest_visor');
    state.lockedTargetId=q.id;state.targetFocusPart='crest_visor';
    q.hitFlash01=.47;signatureCallout(state,q.shield>0?'弧针实触 · 卸盾并锁靶':'弧针实触 · 锁靶，无额外生命伤害','#eeb66b');
  }else if(move==='dropPin'){
    applyDamageToDrone(state,q,84,false,'倒弧钉落','hull_core');
    signatureCallout(state,'末端针实际接触 · 无持续侵蚀','#eeb66b');
  }else if(move==='rebound'){
    applyDamageToDrone(state,q,57,false,'尾架回弹','crest_visor');
    signatureCallout(state,'回弹弧尖实际触碰','#eeb66b');
  }else if(move==='needleLock'){
    degradeMechanicalPart(q.parts.crest_visor,32);q.lastHitPartId='crest_visor';q.hitFlash01=.62;
    q.fireCooldownSec=Math.max(q.fireCooldownSec,1.25);
    signatureCallout(state,'高架针压实 · 单机瞄准间隔拉长','#eeb66b');
  }else{
    q.orbitAngle=clamp(q.orbitAngle+side*.98,-7,7);q.orbitRadius=clamp(q.orbitRadius+.65,-6,16);q.hitFlash01=.31;
    signatureCallout(state,'锯螯改道 · 来机改走外侧轨道','#eeb66b');
  }
  return q.id;
}
/** Roof is an actual short physical line, not a global guard flag or immunity. */
export function blockScorpionRoof(state:CombatArenaState,arches:readonly (readonly ScorpionPoint[])[],seen:Set<number>,dt:number){
  if(!state.active||arches.length!==2||arches.some(path=>path.length!==3||!path.flat().every(Number.isFinite)))return 0;
  let n=0;
  for(const bolt of state.bolts){
    if(!bolt.active||seen.has(bolt.id))continue;
    const v=Math.hypot(bolt.vx,bolt.vy,bolt.vz),h=Math.min(clamp(dt,0,.12),bolt.maxLifeSec-bolt.lifeSec);
    if(!Number.isFinite(v)||v<1||h<=0)continue;
    const steps=Math.ceil(h*v/.11);
    let hit=false;
    for(let j=0;j<=steps&&!hit;j++){
      const fraction=h*j/steps,point={x:bolt.x+bolt.vx*fraction,y:bolt.y+bolt.vy*fraction,z:bolt.z+bolt.vz*fraction};
      hit=arches.some(path=>path.slice(1).some((b,i)=>crabJawDistance(point,{side:1,lower:path[i],upper:b})<=.16));
    }
    if(hit){seen.add(bolt.id);bolt.active=false;n++;}
  }
  if(n)signatureCallout(state,'入射弹实际撞到螯檐','#eeb66b');
  return n;
}
/** Pectines sweep below the chassis. Read nearby ground contacts, never damage, slow or auto-lock. */
export function scanScorpionGround(state:CombatArenaState,combs:readonly (readonly ScorpionPoint[])[],heading:number){
  if(!state.active||!Number.isFinite(heading)||combs.length!==2||combs.some(l=>l.length!==3||!l.flat().every(Number.isFinite)))return [];
  const ids=state.drones.filter(d=>d.alive&&combs.some((comb,i)=>{
    const end=comb[2], y=d.y-end[1],scan=heading+(i===0?-.22:.22);
    const floorAnchor:ScorpionPoint=[end[0],0,end[2]],lane:ScorpionPoint=[end[0]+4.5*Math.sin(scan),0,end[2]+4.5*Math.cos(scan)];
    return y>=0&&y<=1.72&&crabJawDistance({x:d.x,y:0,z:d.z},
      {side:i===0?-1:1,lower:floorAnchor,upper:lane})<=.71;
  })).map(d=>d.id);
  signatureCallout(state,ids.length?`腹梳测地 · 近底有 ${ids.length} 架，不改锁靶`:'腹梳测地 · 近底没有邻机','#eeb66b');
  return ids;
}
export function spendScorpionRebound(state:CombatArenaState){
  if(!state.active||state.overdrive01<100)return false;
  state.overdrive01=0;return true;
}

export type SharkPoint=[number,number,number];
export type SharkAperture={lower:SharkPoint[];upper:SharkPoint[]};
const sharkValid=(p:readonly SharkPoint[])=>p.length>=2&&p.flat().every(Number.isFinite);
const sharkDistance=(d:Pick<CombatDroneEntity,'x'|'y'|'z'>,path:readonly SharkPoint[])=>{
  let nearest=Infinity;
  for(let i=1;i<path.length;i++)nearest=Math.min(nearest,crabJawDistance(d,{side:1,lower:path[i-1],upper:path[i]}));
  return nearest;
};
export function resolveSharkAperture(state:CombatArenaState,shape:SharkAperture,move:'bite'|'scissor'|'gauntlet'){
  if(!state.active||!sharkValid(shape.lower)||!sharkValid(shape.upper)||
    shape.lower.length!==shape.upper.length)return null;
  const pairs=shape.lower.map((v,i)=>Math.hypot(v[0]-shape.upper[i][0],v[1]-shape.upper[i][1],v[2]-shape.upper[i][2]));
  if(Math.max(...pairs)>1.05||Math.max(...pairs)<.135)return null;
  const mark=state.signatureTactics.sharkTrace;
  const candidates=state.drones.flatMap(d=>{
    if(!d.alive||(move==='scissor'&&(!mark||mark.sec<=0||d.id!==mark.id)))return [];
    const low=sharkDistance(d,shape.lower),high=sharkDistance(d,shape.upper);
    const score=Math.max(low,high);
    return score<=d.radius+.17?[{d,score}]:[];
  }).sort((a,b)=>a.score-b.score||a.d.id-b.d.id);
  const q=candidates[0]?.d;if(!q)return null;
  if(move==='gauntlet'){
    degradeMechanicalPart(q.parts.crest_visor,26);q.lastHitPartId='crest_visor';q.hitFlash01=.57;
    state.signatureTactics.sharkClampedDepth.set(q.id,{height:q.y,sec:.84});
    signatureCallout(state,'实际颚臂压接 · 目镜受压、来机暂时锁深','#78e7e8');
  }else{
    applyDamageToDrone(state,q,move==='scissor'?106:41,false,move==='scissor'?'潜回剪颚':'鲨齿留痕','hull_core');
    if(move==='scissor')state.signatureTactics.sharkTrace=null;
    else if(q.alive)state.signatureTactics.sharkTrace={id:q.id,sec:7};
    signatureCallout(state,move==='scissor'?'同一追痕 · 实际二次咬合':'实际鲨颚接触 · 追痕 7 秒','#78e7e8');
  }
  return q.id;
}

export function resolveSharkSawTwist(state:CombatArenaState,edge:readonly SharkPoint[],side:-1|1){
  if(!state.active||!sharkValid(edge))return null;
  const candidates=state.drones.flatMap(d=>{
    if(!d.alive)return [];
    const near=sharkDistance(d,edge);
    return near<=d.radius+.12?[{d,near}]:[];
  }).sort((a,b)=>a.near-b.near||a.d.id-b.d.id);
  const q=candidates[0]?.d;if(!q)return null;
  state.signatureTactics.sharkTwist.set(q.id,{angle:side*.47,sec:2.18});
  q.hitFlash01=.48;signatureCallout(state,'背锯接触 · 下一发偏航','#78e7e8');return q.id;
}

export function spendSharkWeirCharge(state:CombatArenaState){
  if(!state.active||state.overdrive01<100)return false;
  state.overdrive01=0;return true;
}
export function slowSharkWeirBolts(state:CombatArenaState,ports:readonly SharkPoint[][],already:Set<number>,dt=0){
  if(!state.active||ports.length!==2||ports.some(p=>!sharkValid(p)))return [];
  const hit:number[]=[],t=clamp(Number.isFinite(dt)?dt:0,0,.12);
  for(const b of state.bolts){
    if(!b.active||already.has(b.id))continue;
    const n=Math.hypot(b.vx,b.vy,b.vz);if(n<1)continue;
    const times=[0,t*.33,t*.66,t];
    const intersects=times.some(s=>ports.some(p=>sharkDistance({x:b.x+b.vx*s,y:b.y+b.vy*s,z:b.z+b.vz*s},p)<.46));
    if(!intersects)continue;
    already.add(b.id);hit.push(b.id);
    b.vx*=.47;b.vy*=.47;b.vz*=.47;
  }
  if(hit.length)signatureCallout(state,'双鳃闸通过 · 来弹减速但伤害保留','#78e7e8');
  return hit;
}

export type RhinoPoint=[number,number,number];
const rhinoValid=(a:readonly RhinoPoint[])=>a.length>=2&&a.flat().every(Number.isFinite);
const rhinoDistance=(d:Pick<CombatDroneEntity,'x'|'y'|'z'>,path:readonly RhinoPoint[])=>{
  let closest=Infinity;
  for(let i=1;i<path.length;i++)closest=Math.min(closest,crabJawDistance(d,{side:1,lower:path[i-1],upper:path[i]}));
  return closest;
};

/** The real upward horn strip strips a wing, the low charge drives the whole frame, the chest drill presses once. */
export function resolveRhinoContact(state:CombatArenaState,paths:readonly RhinoPoint[][],
    move:'hook'|'drive'|'shunt'|'siege',yaw:number,side:-1|1,already:Set<number>){
  if(!state.active||!Number.isFinite(yaw)||!paths.length||paths.some(p=>!rhinoValid(p)))return [];
  const candidates=state.drones.flatMap(d=>{
    if(!d.alive||already.has(d.id))return [];
    const dist=Math.min(...paths.map(p=>rhinoDistance(d,p)));
    const pad=move==='shunt'?.22:move==='drive'?.26:move==='siege'?.18:.14;
    return dist<=d.radius+pad?[{d,dist}]:[];
  }).sort((a,b)=>a.dist-b.dist||a.d.id-b.d.id);
  const hit=candidates.slice(0,move==='drive'?Math.max(0,2-already.size):1).map(({d})=>{
    already.add(d.id);
    if(move==='hook'){
      const part=d.x<paths[0][0][0]?'left_wing':'right_wing';
      degradeMechanicalPart(d.parts[part],34);d.lastHitPartId=part;d.hitFlash01=.50;
      state.signatureTactics.rhinoPrizes.set(d.id,{age:0,amount:.56});
    }else if(move==='shunt'){
      state.signatureTactics.rhinoBrakes.set(d.id,.62);
      d.hitFlash01=.43;
    }else{
      applyDamageToDrone(state,d,move==='drive'?83:97,false,move==='drive'?'压角贯进':'驻靴钻进','hull_core');
      if(move==='drive')state.signatureTactics.impulses.set(d.id,{x:Math.sin(yaw)*3.6,z:Math.cos(yaw)*3.6,sec:.30});
    }
    return d.id;
  });
  if(hit.length)signatureCallout(state,{hook:'实角接触 · 挑翼升架',drive:'低角接触 · 贯进',shunt:'实侧甲接触 · 锁停横移',siege:'胸钻接触 · 压入'}[move],'#d9bb80');
  return hit;
}

export function spendRhinoSiegeCharge(state:CombatArenaState){
  if(!state.active||state.overdrive01<100)return false;
  state.overdrive01=0;
  return true;
}

export function resolveRhinoRotorPacket(state:CombatArenaState,a:RhinoPoint,b:RhinoPoint,side:-1|1){
  if(!state.active||!rhinoValid([a,b]))return null;
  const contacts=state.drones.flatMap(d=>{
    if(!d.alive||rhinoDistance(d,[a,b])>d.radius+.08)return [];
    return [{d,dist:Math.hypot(d.x-a[0],d.y-a[1],d.z-a[2])}];
  }).sort((a,b)=>a.dist-b.dist||a.d.id-b.d.id);
  const hit=contacts[0]?.d;if(!hit)return null;
  const r=applyDamageToDrone(state,hit,15,false,'双筒交错',side<0?'left_wing':'right_wing');
  return r.applied?hit.id:null;
}

/** Braced boots convert a true load on a nearby panel to charge, without reducing incoming bolt damage. */
export function resolveRhinoPlateLoad(state:CombatArenaState,path:readonly RhinoPoint[],counted:Set<number>,dt=0){
  if(!state.active||!rhinoValid(path)||counted.size)return null;
  const horizon=clamp(Number.isFinite(dt)?dt:0,0,.12);
  const bolt=state.bolts.find(b=>b.active&&!counted.has(b.id)&&[0,.25,.5,.75,1].some(q=>{
    const t=q*horizon;
    return rhinoDistance({x:b.x+b.vx*t,y:b.y+b.vy*t,z:b.z+b.vz*t},path)<.29;
  }));
  if(!bolt)return null;
  counted.add(bolt.id);state.overdrive01=clamp(state.overdrive01+12,0,100);
  signatureCallout(state,'撑靴受载 · 存入 12 点蓄能（不减伤）','#d9bb80');
  return bolt.id;
}

type CrabForgePoint=[number,number,number];
export function pushCrabWithPalm(state:CombatArenaState,rightRim:readonly CrabForgePoint[],yaw:number){
  if(!state.active||rightRim.length<2||!Number.isFinite(yaw))return null;
  let winner:{d:CombatDroneEntity;dist:number}|undefined;
  for(let i=1;i<rightRim.length;i++){
    const a=rightRim[i-1],b=rightRim[i];
    if(![...a,...b].every(Number.isFinite))continue;
    for(const d of state.drones){
      const dist=crabJawDistance(d,{side:1,lower:a,upper:b});
      if(!d.alive||dist>d.radius+.23||(winner&&dist>=winner.dist))continue;
      winner={d,dist};
    }
  }
  if(!winner)return null;
  // Actual target displacement, not damage/charge/pincer closing.
  const {d}=winner;
  d.x-=Math.cos(yaw)*1.32;d.z+=Math.sin(yaw)*1.32;
  d.vx-=Math.cos(yaw)*2.5;d.vz+=Math.sin(yaw)*2.5;d.hitFlash01=.55;
  signatureCallout(state,'右螯横拨 · 偏置敌机','#fdba74');
  return d.id;
}
export function resolveCrabPinImpact(state:CombatArenaState,from:CrabForgePoint,to:CrabForgePoint,
    stage:0|1,primed:Set<number>){
  if(!state.active||![...from,...to].every(Number.isFinite))return null;
  const d=state.drones.filter(d=>d.alive&&crabJawDistance(d,{side:-1,lower:from,upper:to})<=d.radius+.12)
    .sort((a,b)=>Math.hypot(a.x-from[0],a.y-from[1],a.z-from[2])-Math.hypot(b.x-from[0],b.y-from[1],b.z-from[2])||a.id-b.id)[0];
  if(!d)return null;
  if(stage===0){
    primed.add(d.id);d.hitFlash01=.62;
    signatureCallout(state,'楔钉入槽 · 需要第二发命中同一目标','#fde68a');
    return {id:d.id,primed:true,damage:0};
  }
  if(!primed.has(d.id))return {id:d.id,primed:false,damage:0};
  primed.delete(d.id);
  const result=applyDamageToDrone(state,d,68,false,'楔钉复打','hull_core');
  return {id:d.id,primed:true,damage:result.applied};
}

export type CrabDefensiveGeometry={decoy?:CrabForgePoint;armor?:readonly CrabForgePoint[];lured?:boolean;mitigated?:boolean};
export function spendCrabBreakwaterCharge(s:CombatArenaState){
  if(!s.active||s.overdrive01<100)return false;
  s.overdrive01=0;return true;
}
export function resolveCrabBreakwater(state:CombatArenaState,rim:readonly CrabForgePoint[],
    feet:readonly CrabForgePoint[],yaw:number,touched:Set<number>){
  if(!state.active||rim.length!==2||(feet.length!==4&&feet.length!==6)||![...rim.flat(),...feet.flat(),yaw].every(Number.isFinite))return [];
  // Part centers sit above their visible toe tip; reject unsupported, moving or airborne anchors.
  if(feet.some(p=>p[1]<-.11||p[1]>.49)||Math.hypot(rim[0][0]-rim[1][0],rim[0][2]-rim[1][2])<1.2)return [];
  const nx=Math.sin(yaw),nz=Math.cos(yaw);
  const center=[(rim[0][0]+rim[1][0])*.5,(rim[0][2]+rim[1][2])*.5],depth=(d:CombatDroneEntity)=>(d.x-center[0])*nx+(d.z-center[1])*nz;
  const hit:number[]=[];
  for(const d of state.drones){
    if(!d.alive||touched.has(d.id)||depth(d)<-.4||depth(d)>2||d.y>3.0)continue;
    if(crabJawDistance(d,{side:1,lower:rim[0],upper:rim[1]})>d.radius+.30)continue;
    const forward=d.vx*nx+d.vz*nz;
    if(forward>.9)continue;
    touched.add(d.id);hit.push(d.id);
    // Preserve health and avoid teleporting; the real impulse unfolds over .48s.
    state.signatureTactics.impulses.set(d.id,{x:nx*3.7,z:nz*3.7,sec:.48});
    d.hitFlash01=.45;
  }
  if(hit.length)signatureCallout(state,'多足拒马 · 实际来敌推离','#f6ca8e');
  return hit;
}

export type OctopusForgePoint = [number,number,number];
export type OctopusScrapeCup={side:-1|1; point:OctopusForgePoint};
/** Local actual cup-to-wing collision. Unlike Octopus R/T, no pull, HP or splash. */
export function resolveOctopusCupScrape(state:CombatArenaState,cups:readonly OctopusScrapeCup[]){
  if(!state.active)return null;
  let best:{d:CombatDroneEntity;part:CombatPartId;distance:number;point:OctopusForgePoint}|undefined;
  for(const d of state.drones){
    if(!d.alive)continue;
    for(const [side,part] of [[-1,'left_wing'],[1,'right_wing']] as const){
      const offset=d.radius*.70*side, wx=d.x+Math.cos(d.yawRad)*offset,wz=d.z-Math.sin(d.yawRad)*offset;
      if(d.parts[part].integrity<=0)continue;
      for(const {point} of cups){
        if(!point.every(Number.isFinite))continue;
        const dist=Math.hypot(wx-point[0],d.y-point[1],wz-point[2]);
        if(dist>d.radius*.36+.19||(best&&dist>=best.distance))continue;
        best={d,part,distance:dist,point};
      }
    }
  }
  if(!best)return null;
  degradeMechanicalPart(best.d.parts[best.part],36);
  best.d.lastHitPartId=best.part;best.d.hitFlash01=.66;
  signatureCallout(state,'吸盘掀甲 · '+COMBAT_PART_LABELS[best.part].shortLabel,'#7ff0d6');
  return {id:best.d.id,part:best.part,point:best.point};
}
export const OCTOPUS_PRESSURE_RANGE=5.65;
export const octopusPressureRadius=(depth:number)=>.16+depth*.23;
/** Finite native water cone, shield loss only; never an instantaneous HP or pooled rail hit. */
export function resolveOctopusPressureCone(state:CombatArenaState,origin:OctopusForgePoint,dir:OctopusForgePoint){
  if(!state.active||![...origin,...dir].every(Number.isFinite))return [];
  const length=Math.hypot(...dir);
  if(length<1e-6)return [];
  const axis=dir.map(v=>v/length), hit:number[]=[];
  for(const d of state.drones){
    if(!d.alive||d.shield<=0)continue;
    const v=[d.x-origin[0],d.y-origin[1],d.z-origin[2]], depth=v.reduce((a,e,i)=>a+e*axis[i],0);
    if(depth<.18||depth>OCTOPUS_PRESSURE_RANGE)continue;
    if(Math.hypot(...v.map((e,i)=>e-depth*axis[i]))>octopusPressureRadius(depth)+d.radius*.45)continue;
    d.shield=Math.max(0,d.shield-42);d.hitFlash01=.73;hit.push(d.id);
  }
  if(hit.length)signatureCallout(state,'定向水锤 · 仅震散护盾','#bae6fd');
  return hit;
}

export function octopusSonarCell(fins:readonly OctopusForgePoint[],yaw:number){
  if(fins.length!==2||![...fins.flat(),yaw].every(Number.isFinite))return null;
  const x=(fins[0][0]+fins[1][0])*.5,y=(fins[0][1]+fins[1][1])*.5,z=(fins[0][2]+fins[1][2])*.5;
  const width=Math.min(3,Math.hypot(fins[0][0]-fins[1][0],fins[0][2]-fins[1][2])*.72+.35);
  return {origin:[x,y,z] as OctopusForgePoint,forward:[Math.sin(yaw),0,Math.cos(yaw)] as OctopusForgePoint,width};
}
export function resolveOctopusSonar(state:CombatArenaState,cell:ReturnType<typeof octopusSonarCell>){
  if(!state.active||!cell)return [];
  const ids:number[]=[];
  for(const d of state.drones){
    const dx=d.x-cell.origin[0],dy=d.y-cell.origin[1],dz=d.z-cell.origin[2];
    const along=dx*cell.forward[0]+dz*cell.forward[2],side=dx*cell.forward[2]-dz*cell.forward[0];
    if(!d.alive||along<.7||along>5.5||Math.abs(dy)>1.60||Math.abs(side)>cell.width||d.fireCooldownSec>=1.6)continue;
    d.fireCooldownSec=1.6;d.telegraph01=0;ids.push(d.id);
  }
  if(ids.length)signatureCallout(state,'双鳍声纳 · 暂停下一轮锁敌','#75e3fa');
  return ids;
}
export const OCTOPUS_GYRE_RADIUS=2.25;
export function octopusGyreCell(mouths:readonly OctopusForgePoint[],yaw:number){
  if(mouths.length!==2||![...mouths.flat(),yaw].every(Number.isFinite))return null;
  const x=(mouths[0][0]+mouths[1][0])*.5,y=(mouths[0][1]+mouths[1][1])*.5,z=(mouths[0][2]+mouths[1][2])*.5;
  return [x+Math.sin(yaw)*1.52,y,z+Math.cos(yaw)*1.52] as OctopusForgePoint;
}
export function spendOctopusGyreCharge(state:CombatArenaState){
  if(!state.active||state.overdrive01<100)return false;
  state.overdrive01=0;return true;
}
/** Crossing the measured water current turns a hostile projectile 26 degrees once, not a reflection or cancel. */
export function bendOctopusGyreBolts(state:CombatArenaState,center:OctopusForgePoint,touched:Set<number>,dt:number){
  if(!state.active||![...center,dt].every(Number.isFinite))return [];
  const window=Math.min(.12,Math.max(0,dt)),newly:number[]=[];
  for(const b of state.bolts){
    if(!b.active||touched.has(b.id))continue;
    const velocity=[b.vx,b.vy,b.vz],delta=center.map((v,i)=>v-[b.x,b.y,b.z][i]);
    const v2=velocity.reduce((s,e)=>s+e*e,0);
    if(v2<.01)continue;
    const t=Math.max(0,Math.min(window,delta.reduce((s,e,i)=>s+e*velocity[i],0)/v2));
    if(Math.abs(delta[1]-t*b.vy)>1.68||Math.hypot(delta[0]-t*b.vx,delta[2]-t*b.vz)>OCTOPUS_GYRE_RADIUS)continue;
    const angle=(b.x<center[0]?-1:1)*.46, c=Math.cos(angle),s=Math.sin(angle),vx=b.vx;
    b.vx=vx*c+b.vz*s;b.vz=b.vz*c-vx*s;
    touched.add(b.id);newly.push(b.id);
  }
  if(newly.length)signatureCallout(state,'双虹吸转流 · 来弹改道但仍有伤害','#8bd5f9');
  return newly;
}

export function resolveStegoPacket(state:CombatArenaState,a:StegoPoint,b:StegoPoint,reflected:boolean):number|null{
  if(!state.active||![...a,...b].every(Number.isFinite))return null;
  const contact=state.drones.flatMap(d=>{
    if(!d.alive)return [];
    const gap=crabJawDistance(d,{side:1,lower:a,upper:b});
    return gap<=d.radius+.19?[{d,gap,distance:Math.hypot(a[0]-d.x,a[1]-d.y,a[2]-d.z)}]:[];
  }).sort((p,q)=>p.distance-q.distance||p.d.id-q.d.id)[0]?.d;
  return contact?stegoLastHit(state,contact,reflected?50:72,reflected?'护心镜折返':'骨板轨弹'):null;
}

/** Q only catches one actually approaching bolt in the localized front mirror. */
export function takeStegoMirrorBolt(state:CombatArenaState,mirror:StegoPoint,yaw:number,windowSec=.016) {
  if(!state.active||![...mirror,yaw,windowSec].every(Number.isFinite)) return null;
  const nx=Math.sin(yaw),nz=Math.cos(yaw);
  const shot=state.bolts.find(b=>{
    const direction=b.vx*nx+b.vz*nz;
    const toward=(b.x-mirror[0])*nx+(b.z-mirror[2])*nz;
    if(!b.active||direction>=-1||toward<-.18||toward>3) return false;
    const roll=Math.min(Math.max(0,windowSec),.12);
    const fake={x:mirror[0],y:mirror[1],z:mirror[2]} as CombatDroneEntity;
    return crabJawDistance(fake,{side:1,lower:[b.x,b.y,b.z],
      upper:[b.x+b.vx*roll,b.y+b.vy*roll,b.z+b.vz*roll]})<=.94;
  });
  if(!shot)return null;
  shot.active=false;
  const proj=shot.vx*nx+shot.vz*nz;
  return {id:shot.id,origin:[shot.x,shot.y,shot.z] as [number,number,number],
    direction:[shot.vx-2*proj*nx,shot.vy,shot.vz-2*proj*nz] as [number,number,number]};
}

/** Guard traps one actual projectile in the existing interlocked armor. No rebroadcast or damage. */
export function absorbStegoBucklerBolt(state:CombatArenaState, armor:readonly StegoPoint[],yaw:number,dt:number):number|null{
  if(!state.active||armor.length!==2||![...armor.flat(),yaw,dt].every(Number.isFinite))return null;
  const nx=Math.sin(yaw),nz=Math.cos(yaw),roll=Math.max(0,Math.min(.12,dt));
  const zCenter=(armor[0][2]+armor[1][2])*.5, xCenter=(armor[0][0]+armor[1][0])*.5;
  const found=state.bolts.find(b=>{
    const direction=b.vx*nx+b.vz*nz;
    const ahead=(b.x-xCenter)*nx+(b.z-zCenter)*nz;
    if(!b.active||direction>=-1||ahead<-.15||ahead>2.2)return false;
    // Sample the actual armor span against this frame's swept hostile-bolt path.
    for(const u of [0,.25,.5,.75,1]){
      const pt={x:b.x+b.vx*roll*u,y:b.y+b.vy*roll*u,z:b.z+b.vz*roll*u};
      if(crabJawDistance(pt as CombatDroneEntity,{side:1,lower:armor[0],upper:armor[1]})<=.56)return true;
    }
    return false;
  });
  if(!found)return null;
  found.active=false;
  state.playerShield=Math.min(state.playerMaxShield,state.playerShield+8);
  signatureCallout(state,'叠甲吸收 · 护盾回充 8','#bef264');
  return found.id;
}

export function spendStegoLatticeCharge(state:CombatArenaState):boolean{
  if(!state.active||state.overdrive01<100)return false;
  state.overdrive01=0;
  return true;
}

/** The three lit floor endpoints are projected from actual live halo anchors and drawn in the world. */
export function projectStegoLattice(anchors:readonly StegoPoint[],yaw:number):[number,number,number][]{
  if(anchors.length!==3||![...anchors.flat(),yaw].every(Number.isFinite))return [];
  const right=[Math.cos(yaw),-Math.sin(yaw)],forward=[Math.sin(yaw),Math.cos(yaw)];
  const project=(p:StegoPoint,side:number,depth:number):[number,number,number]=>
    [p[0]+side*right[0]+depth*forward[0],.04,p[2]+side*right[1]+depth*forward[1]];
  return [project(anchors[0],2.25,3.1),project(anchors[1],-2.35,3.1),project(anchors[2],0,6.1)];
}

export function resolveStegoLattice(state:CombatArenaState, triangle:readonly StegoPoint[],marked:ReadonlySet<number>):number[]{
  if(!state.active||triangle.length!==3||!triangle.flat().every(Number.isFinite))return [];
  const [a,b,c]=triangle;
  const cross=(x:StegoPoint,y:StegoPoint,px:number,pz:number)=>(y[0]-x[0])*(pz-x[2])-(y[2]-x[2])*(px-x[0]);
  if(Math.abs(cross(a,b,c[0],c[2]))<.2)return [];
  const captured:number[]=[];
  for(const d of state.drones){
    if(!d.alive||d.y>3.3||state.signatureControl.get(d.id)?.kind==='bite')continue;
    const w=[cross(a,b,d.x,d.z),cross(b,c,d.x,d.z),cross(c,a,d.x,d.z)];
    if(w.every(n=>n>=0)||w.every(n=>n<=0)){
      state.signatureControl.set(d.id,{kind:'web',sec:.24});
      if(!marked.has(d.id))signatureCallout(state,'骨板三锁 · 进场减速','#c7d2fe');
      captured.push(d.id);
    }
  }
  return captured;
}

/** Resolves radial / barrage / signature-skill AoE against enemy drones. */
export function resolvePlayerRadialBlast(
  state: CombatArenaState,
  centerWorld: readonly [number, number, number],
  radiusM: number,
  baseDamage: number,
  sourceLabel: string,
  maxTargets = 5
): AttackResolutionResult {
  const result: AttackResolutionResult = {
    hitCount: 0,
    killCount: 0,
    shieldBreaks: 0,
    totalDamage: 0,
    impactPoint: null,
    hitPartId: null,
    partBreached: false,
    partDegradation01: 0,
  };
  if (!state.active) return result;

  const candidates = state.drones
    .filter((d) => d.alive)
    .map((d) => ({
      drone: d,
      dist: Math.hypot(d.x - centerWorld[0], d.y - centerWorld[1], d.z - centerWorld[2]),
    }))
    .filter((item) => item.dist <= radiusM)
    .sort((a, b) => a.dist - b.dist)
    .slice(0, maxTargets);

  for (const { drone } of candidates) {
    const hit = applyDamageToDrone(
      state,
      drone,
      baseDamage,
      baseDamage >= 95,
      sourceLabel,
      'hull_core',
      true
    );
    result.hitCount++;
    result.totalDamage += hit.applied;
    if (hit.shieldBroken) result.shieldBreaks++;
    if (hit.killed) result.killCount++;
    if (!result.impactPoint) result.impactPoint = [drone.x, drone.y, drone.z];
    result.hitPartId = hit.hitPartId;
    result.partBreached = result.partBreached || hit.partBreached;
    result.partDegradation01 = Math.max(result.partDegradation01, hit.partDegradation01);
  }

  return result;
}

function signatureCallout(state: CombatArenaState, message: string, accent = '#a5b4fc') {
  state.lastCalloutText = message;
  state.lastCalloutAccent = accent;
  state.lastCalloutTimerSec = 2.2;
}

export function previewSignatureCombat(state: CombatArenaState, kit: SignatureKit, slot: SignatureSlot, actor: SignatureActor) {
  const t = state.signatureTactics;
  const candidates = slot === 'T' && kit === 'm_octopus' ? state.drones.filter(d=>t.octPull?.confirmed.has(d.id)) :
    slot === 'T' && kit === 'i_mantis' ? state.drones.filter(d => t.mantisCuts?.ids.has(d.id)) :
    slot === 'T' && kit === 'i_hornet' ? state.drones.filter(d => d.id === t.hornetTag?.id) :
    kit === 'b_owl' && slot === 'T' ? state.drones.filter(d => d.id === t.owlQuarry?.id) :
    kit === 'b_wolfdog' && slot === 'T' ? state.drones.filter(d => t.k9Locks?.ids.has(d.id)) :
    kit === 'b_crocodile' && slot === 'T' ? state.drones.filter(d => d.id === t.crocGrip?.id) :
    slot === 'T' && kit === 'b_whale' ? state.drones.filter(d => t.marked.has(d.id)) :
    slot === 'T' && kit === 'b_shark' ? state.drones.filter(d => d.id === t.sharkTrace?.id) : state.drones;
  const anchor = slot !== 'T' ? undefined : kit === 'b_stag' ? t.stagAnchor?.actor :
    kit === 'b_centipede' ? t.centipedeAnchor?.actor : undefined;
  const canUseAnchor = !!anchor && Math.hypot(actor.x - anchor.x, actor.z - anchor.z) <= (kit === 'b_stag' ? 2.3 : 4.5);
  const craneAnchor = t.craneAnchor;
  const closeToCrane = craneAnchor && Math.hypot(craneAnchor.x - actor.x, craneAnchor.z - actor.z) <= getSignatureRule('b_crane','T').range;
  const ready = signatureFollowUpReady(state, kit) && (slot !== 'T' ||
    (kit === 'b_stag' || kit === 'b_centipede' ? canUseAnchor : kit !== 'b_crane' || !!closeToCrane));
  const selection = selectSignatureTargets(kit, slot, {
    ...(canUseAnchor ? anchor : actor), form: actor.form, followUpReady: ready, saberLead: t.saberLead?.side,
  }, candidates);
  if (selection.gateHint) return selection;
  if(kit==='m_octopus'&&slot==='T'){
    if(t.octPull?.actor.form!==actor.form){selection.gateHint='形态已切换，重新确认触腕';return selection;}
    if(actor.form==='robot'){
      if(t.octPull.lead===undefined||!octRelayAt(t.octPull.actor,actor.x,actor.z,t.octPull.lead)){
        selection.gateHint='进入已选侧 0.48–2.80 m 的交接窗，再用 T';return selection;
      }
      selection.targets=candidates.filter(d=>d.alive);
    }
  }
  if(kit==='m_crab'&&slot==='T'&&t.crabCharge?.actor.form!==actor.form){
    selection.gateHint='没有当前形态开缝记录';return selection;
  }
  if (selection.rule.kind === 'crabSeam' && actor.form==='robot' && t.crabCharge &&
      Math.hypot(actor.x-t.crabCharge.actor.x,actor.z-t.crabCharge.actor.z)>3.5)
    selection.gateHint='回到蓄压点 3.5 m 内';
  if (selection.rule.kind === 'pteraGatedArrow' && t.pteraRail) {
    const rail=t.pteraRail.actor;
    const sin=Math.sin(rail.yaw),cos=Math.cos(rail.yaw);
    if (Math.hypot(actor.x-rail.x,actor.z-rail.z)>4.2) selection.gateHint='回到风轨起点 4.2 m 内';
    else {
      const along=state.drones.flatMap(d=>{
        const dx=d.x-rail.x,dz=d.z-rail.z,z=dx*sin+dz*cos,x=dx*cos-dz*sin;
        return d.alive && Math.abs(x)<=selection.rule.width &&
          Math.abs(d.y-rail.y-z*PTERA_ARROW_SLOPE)<=selection.rule.maxHeight ? [{d,z}] : [];
      }).sort((a,b)=>a.z-b.z || a.d.id-b.d.id);
      for (const [near,far] of PTERA_ARROW_GATES) {
        const contact=along.find(({z})=>z>=near && z<=far);
        if (contact) selection.targets.push(contact.d);
      }
    }
  }
  if (selection.rule.kind === 'skyReturn' && t.skyCoil) {
    const {x,z,yaw}=t.skyCoil;
    if (Math.hypot(actor.x-x,actor.z-z)>selection.rule.range) selection.gateHint='云环已在 17 m 外';
    else {
      const sin=Math.sin(yaw),cos=Math.cos(yaw);
      const arcs=new Map<number,{d:CombatDroneEntity;gap:number}>();
      for (const d of state.drones) {
        if (!d.alive || d.y>actor.y+.55 || actor.y-d.y>selection.rule.maxHeight) continue;
        const dx=d.x-x,dz=d.z-z, f=(dx*sin+dz*cos)/SKY_COIL_Z, side=(dx*cos-dz*sin)/SKY_COIL_X;
        const radius=Math.hypot(side,f);
        if (radius<SKY_COIL_BAND[0] || radius>SKY_COIL_BAND[1]) continue;
        const arc=Math.min(2,Math.floor(((Math.atan2(f,side)+Math.PI)/(Math.PI*2))*3));
        const gap=Math.abs(1-radius), prev=arcs.get(arc);
        if (!prev||gap<prev.gap||(gap===prev.gap&&d.id<prev.d.id)) arcs.set(arc,{d,gap});
      }
      selection.targets=[...arcs.entries()].sort(([a],[b])=>a-b).map(([,hit])=>hit.d);
    }
  }
  if (selection.rule.kind === 'spinoTrench' && t.spinoOrigin) {
    const origin=t.spinoOrigin.actor;
    if (Math.hypot(actor.x-origin.x,actor.z-origin.z)>3.4) {
      selection.gateHint='回到分水起手点 3.4 m 内';
      selection.targets=[];
    } else selection.targets=selectSignatureTargets(kit,slot,{...origin,followUpReady:true},candidates).targets;
  }
  if (selection.rule.kind === 'diloLink') {
    const pair=dilophosaurusEndpoints(state);
    if (pair) {
      const {a,b}=pair;
      const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,len=Math.hypot(dx,dy,dz);
      const distance=(d:CombatDroneEntity)=>Math.hypot(d.x-actor.x,d.z-actor.z);
      if (len<.9 || len>DILO_LINK_LIMIT || distance(a)>selection.rule.range || distance(b)>selection.rule.range) {
        selection.gateHint='两架标记必须在身边 21 m 内，彼此距离不超过 14 m';
      } else {
        const along=state.drones.flatMap(d=>{
          if (!d.alive || d===a || d===b) return [];
          const x=d.x-a.x,y=d.y-a.y,z=d.z-a.z;
          const u=(x*dx+y*dy+z*dz)/(len*len);
          const gap=Math.hypot(x-u*dx,y-u*dy,z-u*dz);
          return u>0 && u<1 && gap<=selection.rule.width ? [{d,u}] : [];
        }).sort((l,r)=>l.u-r.u || l.d.id-r.d.id).slice(0,selection.rule.maxTargets-2);
        selection.targets=[a,b,...along.map(({d})=>d)];
      }
    }
  }
  if (selection.rule.kind === 'alloCross' && t.alloPoint) {
    const point=t.alloPoint;
    if (Math.hypot(actor.x-point.x,actor.z-point.z)>selection.rule.range) {
      selection.gateHint='离斧钉过远，回到 14 m 内';
    } else {
      const sin=Math.sin(point.yaw),cos=Math.cos(point.yaw);
      const arms=new Map<number,{d:CombatDroneEntity;dist:number}>();
      for (const d of state.drones) {
        if (!d.alive || d.y>3.6) continue;
        const dx=d.x-point.x,dz=d.z-point.z,z=dx*sin+dz*cos,x=dx*cos-dz*sin,dist=Math.hypot(x,z);
        const a=Math.abs(x-z*ALLO_CROSS_SLOPE),b=Math.abs(x+z*ALLO_CROSS_SLOPE);
        if (Math.abs(z)>ALLO_CROSS_ARM || Math.min(a,b)>selection.rule.width) continue;
        const lane=a<=b?1:-1,prev=arms.get(lane);
        if (!prev || dist<prev.dist || (dist===prev.dist && d.id<prev.d.id)) arms.set(lane,{d,dist});
      }
      selection.targets=[...arms.values()].sort((a,b)=>a.dist-b.dist || a.d.id-b.d.id).map(({d})=>d);
    }
  }
  if (selection.rule.kind === 'raptorRake' && t.raptorPlant) {
    const plant = t.raptorPlant.actor;
    const cos = Math.cos(plant.yaw), sin = Math.sin(plant.yaw);
    const lateral = (actor.x - plant.x)*cos - (actor.z - plant.z)*sin;
    if (Math.abs(lateral) < RAPTOR_MIN_STEP) {
      selection.gateHint = '横挪至少 1.15 m，让镰刃有回切角度';
    } else {
      const sign = -Math.sign(lateral);
      selection.targets = state.drones.flatMap(d => {
        const dx=d.x-actor.x, dz=d.z-actor.z, z=dx*sin+dz*cos, x=dx*cos-dz*sin;
        return d.alive && z >= 1 && z <= selection.rule.range &&
          Math.abs(d.y-actor.y) <= selection.rule.maxHeight && d.y <= actor.y + 1.2 &&
          Math.abs(x - sign*z*RAPTOR_RAKE_SLOPE) <= selection.rule.width ? [{d,z}] : [];
      }).sort((a,b)=>a.z-b.z || a.d.id-b.d.id).slice(0, selection.rule.maxTargets).map(({d})=>d);
    }
  }
  if (selection.rule.kind === 'parasaurWave' && t.parasaurTune) {
    const {actor:anchor,sec} = t.parasaurTune;
    if (sec > 7.45) selection.gateHint = '等号角调准双频';
    else if (Math.hypot(actor.x-anchor.x,actor.z-anchor.z) > 2.1) selection.gateHint = '回到号角定音点 2.1 m 内';
    else {
      const sin=Math.sin(anchor.yaw),cos=Math.cos(anchor.yaw);
      const candidates=state.drones.flatMap(d=>{
        const dx=d.x-anchor.x,dz=d.z-anchor.z,dist=Math.hypot(dx,dz);
        return d.alive && d.y <= selection.rule.maxHeight && dx*sin+dz*cos >= dist*selection.rule.minDot
          ? [{d,dist}] : [];
      }).sort((a,b)=>a.dist-b.dist||a.d.id-b.d.id);
      for (const [inner,outer] of PARASAUR_BANDS) {
        const hit=candidates.find(({dist})=>dist>=inner && dist<=outer);
        if (hit) selection.targets.push(hit.d);
      }
    }
  }
  if (selection.rule.kind === 'brachioRail' && t.brachioRail) {
    const {actor:anchor,target}=t.brachioRail;
    if (Math.hypot(actor.x-anchor.x,actor.z-anchor.z) > 1.25) selection.gateHint = '移位会失去测距，返回 1.25 m 内';
    else {
      const y = anchor.y + BRACHIO_MUZZLE_LIFT;
      const dx = target.x-anchor.x, dz=target.z-anchor.z, dy=target.y-y, len=Math.hypot(dx,dy,dz);
      const ax=dx/len, ay=dy/len, az=dz/len;
      selection.targets=state.drones.flatMap(d=>{
        const x=d.x-anchor.x,v=d.y-y,z=d.z-anchor.z,p=x*ax+v*ay+z*az;
        return d.alive && p>=3 && p<=selection.rule.range &&
          Math.hypot(x-p*ax,v-p*ay,z-p*az)<=selection.rule.width ? [{d,p}] : [];
      }).sort((a,b)=>a.p-b.p || a.d.id-b.d.id).slice(0,selection.rule.maxTargets).map(({d})=>d);
    }
  }
  if (selection.rule.kind === 'butterflyBloom' && t.butterflySeed) {
    const seed = t.butterflySeed.actor;
    if (Math.hypot(actor.x - seed.x, actor.z - seed.z) > 4.5) {
      selection.gateHint = '离开阵眼太远：回到 4.5 m 以内';
    } else {
      const sin = Math.sin(seed.yaw), cos = Math.cos(seed.yaw);
      for (const [x,z] of BUTTERFLY_PETALS) {
          const cx = seed.x + x*cos + z*sin, cz = seed.z - x*sin + z*cos;
          const distance = (d: CombatDroneEntity) => Math.hypot(d.x - cx, d.z - cz);
          const chosen = state.drones.filter(d => d.alive && d.y <= actor.y - .45 &&
            actor.y - d.y <= selection.rule.maxHeight && distance(d) <= selection.rule.width)
            .sort((a,b)=>distance(a)-distance(b) || a.id-b.id)[0];
          if (chosen) selection.targets.push(chosen);
      }
    }
  }
  if (selection.rule.kind === 'mantaCross' && t.mantaWake) {
    if (Math.cos(actor.yaw - t.mantaWake.yaw) < .76 || t.mantaWake.meters < 3) {
      selection.gateHint = '顺着初始翼向前游满 3 m 再按 T';
      selection.targets = [];
    } else {
      selection.targets = selectSignatureTargets(kit, slot, {...actor, yaw:t.mantaWake.yaw, followUpReady:true}, candidates).targets;
    }
  }
  if (selection.rule.kind === 'ankyloEcho' && t.ankyloPoint) {
    const point = t.ankyloPoint;
    if (Math.hypot(actor.x - point.originX, actor.z - point.originZ) > 3.2) {
      selection.gateHint = '回到埋震起脚点 3.2 m 以内';
    } else {
      const meters = (d: CombatDroneEntity) => Math.hypot(d.x - point.x, d.z - point.z);
      selection.targets = state.drones.filter(d => d.alive && d.y <= selection.rule.maxHeight &&
        Math.hypot(d.x-actor.x,d.z-actor.z) <= selection.rule.range &&
        meters(d) >= ANKYLO_ECHO_INNER && meters(d) <= selection.rule.width)
        .sort((a,b)=>meters(a)-meters(b) || a.id-b.id).slice(0,selection.rule.maxTargets);
    }
  }
  if (selection.rule.kind === 'hornetDive' && t.hornetTag &&
      t.hornetTag.altitude - (actor.altitude ?? actor.y) < 2) {
    selection.gateHint = '从标记高度下降至少 2 m，再按 T';
    selection.targets = [];
  }
  if (selection.rule.kind === 'peacockReturn' && !selection.gateHint && t.peacockFan) {
    const fx=Math.sin(actor.yaw), fz=Math.cos(actor.yaw);
    const distance=(d: CombatDroneEntity)=>Math.hypot(d.x-actor.x,d.z-actor.z);
    const used=new Set<number>();
    selection.targets = candidates.slice().sort((a,b)=>distance(a)-distance(b)).filter(d=>{
      if (!d.alive || distance(d)>selection.rule.range || Math.abs(d.y-actor.y)>selection.rule.maxHeight) return false;
      const dx=d.x-actor.x,dz=d.z-actor.z;
      const bank=peacockBank(dx*fz-dz*fx,dx*fx+dz*fz);
      if (bank===null || !t.peacockFan?.charged.has(bank) || used.has(bank)) return false;
      used.add(bank);
      return true;
    });
  }
  if (selection.rule.kind === 'craneRain' && !selection.gateHint && craneAnchor) {
    const distance = (d: CombatDroneEntity) => Math.hypot(d.x - craneAnchor.x, d.z - craneAnchor.z);
    selection.targets = state.drones.filter(d => d.alive && distance(d) <= selection.rule.width &&
      Math.abs(d.y - craneAnchor.y) <= 3.2 && d.y <= actor.y - 1.1)
      .sort((a,b) => distance(a)-distance(b)).slice(0, selection.rule.maxTargets);
  }
  if (selection.rule.kind === 'cobraSplit' && selection.targets.length) {
    const first = selection.targets[0];
    const sin = Math.sin(actor.yaw), cos = Math.cos(actor.yaw);
    const branches: {drone: CombatDroneEntity; lane: number; dz: number}[] = [];
    for (const drone of candidates) {
      if (!drone.alive || drone.id === first.id || Math.abs(drone.y - first.y) > 2.1) continue;
      const x = drone.x - first.x, z = drone.z - first.z;
      const dz = x * sin + z * cos, side = x * cos - z * sin;
      if (dz < 2 || dz > 9 || Math.abs(Math.abs(side) - dz * .46) > .95) continue;
      branches.push({drone, lane: side < 0 ? -1 : 1, dz});
    }
    branches.sort((a,b) => a.dz-b.dz);
    for (const side of [-1,1]) {
      const hit = branches.find(branch => branch.lane === side);
      if (hit) selection.targets.push(hit.drone);
    }
  }
  if (selection.rule.kind === 'lionCorona') {
    const blocker = selection.targets.findIndex(d => d.shield > 0);
    if (blocker >= 0) selection.targets = selection.targets.slice(0, blocker + 1);
  }
  return selection;
}

function closestOctopusContact(
  drone:CombatDroneEntity,paths:readonly OctopusContactPath[],side?:number,
):number {
  let best=Infinity;
  for (const path of paths) {
    if (side!==undefined && path.side!==side) continue;
    for (let i=1;i<path.points.length;i++) {
      const a=path.points[i-1],b=path.points[i];
      const vx=b[0]-a[0],vy=b[1]-a[1],vz=b[2]-a[2],n=vx*vx+vy*vy+vz*vz;
      const x=drone.x-a[0],y=drone.y-a[1],z=drone.z-a[2];
      const u=n>0?clamp((x*vx+y*vy+z*vz)/n,0,1):0;
      best=Math.min(best,Math.hypot(x-u*vx,y-u*vy,z-u*vz));
    }
  }
  return best;
}

export type CrabPincerImpact={
  beat:'brace'|'sides'|'center';
  pincers:readonly CrabSiegePincer[];
  pads?:readonly number[];
  beastTip?:{vertices:readonly CrabForgePoint[];clock:number};
  alreadyHit?:ReadonlySet<number>;
};

/** Distance to the physical space between the interlocking sorted finger tips. */
function crabJawDistance(d:Pick<CombatDroneEntity,'x'|'y'|'z'>,p:CrabSiegePincer) {
  const [x,y,z]=p.lower, vx=p.upper[0]-x, vy=p.upper[1]-y, vz=p.upper[2]-z;
  const px=d.x-x,py=d.y-y,pz=d.z-z;
  const squared=vx*vx+vy*vy+vz*vz;
  const u=squared>0?clamp((px*vx+py*vy+pz*vz)/squared,0,1):0;
  return Math.hypot(px-vx*u,py-vy*u,pz-vz*u);
}

/** Pilot mechanics run separately from choreography: no radial or projectile fallback. */
export function resolveSignatureCombat(
  state: CombatArenaState, kit: SignatureKit, slot: SignatureSlot, actor: SignatureActor,
  octopusContacts?: readonly OctopusContactPath[],
  crabContact?: CrabPincerImpact,
  stegoImpact?: StegoTailImpact,
) {
  const tactics = state.signatureTactics;
  const selection = previewSignatureCombat(state, kit, slot, actor);
  const { rule } = selection;
  const gateHint = selection.gateHint ??
    (rule.kind === 'peacockFan' && tactics.peacockCooldown > 0 ? `羽屏回充 · ${Math.ceil(tactics.peacockCooldown)} 秒` : null) ??
    (rule.kind === 'rabbitHop' && tactics.rabbitCooldown > 0 ? '侧闪回充 · ' + Math.ceil(tactics.rabbitCooldown) + ' 秒' : null);
  const result = { accepted: state.active && !gateHint, gateHint, kind: rule.kind,
    ids: [] as number[], impact: null as [number, number, number] | null, branchImpacts: [] as [number, number, number][], sidestepX: null as number | null };
  if (!state.active) return result;
  if (gateHint) {
    signatureCallout(state, gateHint, '#fbbf24');
    return result;
  }
  if(kit==='b_elephant'){result.accepted=false;result.gateHint='长鼻和象牙戟只以实际架设轨迹结算';return result;}
  if(kit==='b_chameleon'){result.accepted=false;result.gateHint='须以实际双目或弹舌帧判定';return result;}
  if(kit==='b_bat'){result.accepted=false;result.gateHint='须使用实际后足或膜腕接触';return result;}
  if(kit==='b_scorpion'){result.accepted=false;result.gateHint='仅实际针尖轨迹可结算';return result;}
  if (kit==='m_octopus') {
    if (!octopusContacts?.length) {
      result.accepted=false;
      result.gateHint='没有可用触腕接触采样';
      return result;
    }
    if(actor.form==='robot'){
      const lead=slot==='R'?(actor.octopusLead??-1):tactics.octPull?.lead;
      const active=lead===undefined?-1:(slot==='R'?(lead>0?5:1):(lead>0?0:4));
      const pads=lead===undefined?[]:slot==='R'?(lead>0?[7,2]:[3,6]):(lead>0?[6,3]:[2,7]);
      if(pads.length!==2||pads.some(k=>!octopusContacts.some(p=>p.arm===k&&Number.isFinite(p.supportY)&&p.supportY!>=.005&&p.supportY!<=.065))){
        result.accepted=false;result.gateHint='斜对两腕未实际接触海底';return result;
      }
      const path=octopusContacts.filter(p=>p.arm===active);
      const live=slot==='R'?state.drones:selection.targets;
      selection.targets=live.filter(d=>d.alive&&Math.abs(d.y-actor.y)<3.3)
        .map(d=>({d,dist:closestOctopusContact(d,path)}))
        .filter(x=>x.dist<=x.d.radius+.17)
        .sort((a,b)=>a.dist-b.dist||a.d.id-b.d.id).slice(0,1).map(x=>x.d);
    }else if (slot==='R') {
      const sin=Math.sin(actor.yaw),cos=Math.cos(actor.yaw);
      const eligible=state.drones.filter(d=>d.alive && d.y<=actor.y+1.56 && Math.abs(d.y-actor.y)<=rule.maxHeight &&
        (d.x-actor.x)*sin+(d.z-actor.z)*cos>0);
      selection.targets=[];
      for (const side of [-1,1]) {
        const hit=eligible.filter(d=>((d.x-actor.x)*cos-(d.z-actor.z)*sin)*side>=.58)
          .map(d=>({d,dist:closestOctopusContact(d,octopusContacts,side)}))
          .filter(h=>h.dist<=h.d.radius+OCTOPUS_TENTACLE_WIDTH).sort((a,b)=>a.dist-b.dist || a.d.id-b.d.id)[0];
        if (hit) selection.targets.push(hit.d);
      }
    } else {
      selection.targets=selection.targets.filter(d=>closestOctopusContact(d,octopusContacts)<=d.radius+OCTOPUS_TENTACLE_WIDTH);
    }
  }
  if(kit==='j_stegosaurus'){
    if(stegoImpact?.spans.length!==4||(slot==='R'?stegoImpact.beat!=='whip':stegoImpact.beat==='whip')){
      result.accepted=false;
      result.gateHint='没有可用的四尾刺接触采样';
      return result;
    }
    const sin=Math.sin(actor.yaw),cos=Math.cos(actor.yaw);
    selection.targets=state.drones.flatMap(d=>{
      const dx=d.x-actor.x,dz=d.z-actor.z,dist=Math.hypot(dx,dz);
      if(!d.alive||stegoImpact.alreadyHit?.has(d.id)||dist<1.95||dist>rule.range||
        dx*sin+dz*cos>-.13||Math.abs(d.y-actor.y)>rule.maxHeight)return [];
      if(stegoImpact.edge!==undefined){
        if(!Number.isFinite(stegoImpact.clock)||!stegoImpact.edge.length||!stegoImpact.edge.every(p=>p.every(Number.isFinite)))return [];
        const near=roundedDroneHullDistance(d,stegoImpact.edge,stegoImpact.clock!);
        return near<=.058?[{d,near}]:[];
      }
      const near=Math.min(...stegoImpact.spans.map(({a,b})=>crabJawDistance(d,{side:1,upper:b,lower:a})));
      return near<=d.radius+STEGO_BLADE_CONTACT_PAD?[{d,near}]:[];
    }).sort((a,b)=>a.near-b.near||a.d.id-b.d.id).slice(0,rule.maxTargets).map(({d})=>d);
  }
  if (kit==='m_crab') {
    if(!crabContact || crabContact.pincers.length!==2 ||
        new Set(crabContact.pincers.map(p=>p.side)).size!==2 ||
        (slot==='R'?crabContact.beat!=='brace':crabContact.beat==='brace')) {
      result.accepted=false;
      result.gateHint='没有有效的双螯接触采样';
      return result;
    }
    const charged=(tactics.crabCharge?.absorbed??0)>=CRAB_SHIELD_CHARGE;
    if(crabContact.beat==='center'&&!charged) {
      result.accepted=false;
      result.gateHint='需要吸收 18 点实际护盾';
      return result;
    }
    const sin=Math.sin(actor.yaw),cos=Math.cos(actor.yaw);
    const nearby=state.drones.flatMap(d=>{
      const dx=d.x-actor.x,dz=d.z-actor.z,lateral=dx*cos-dz*sin,forward=dx*sin+dz*cos;
      if(!d.alive||crabContact.alreadyHit?.has(d.id)||forward<.35||
          Math.hypot(dx,dz)>rule.range||Math.abs(d.y-actor.y)>rule.maxHeight) return [];
      return [{d,lateral}];
    });
    const find=(side?:-1|1)=>{
      const pincer=crabContact.pincers.filter(p=>side===undefined||p.side===side);
      return nearby.filter(({lateral})=>crabContact.beat==='center'?Math.abs(lateral)<=.76
        : crabContact.beat==='sides'&&side!==undefined?lateral*side>.56:true)
        .map(({d})=>{
          const distances=pincer.map(p=>crabJawDistance(d,p));
          // A charged central clamp closes between both physical jaws.
          return {d,near:crabContact.beat==='center'?Math.max(...distances):Math.min(...distances)};
        })
        .filter(({d,near})=>near<=d.radius+CRAB_JAW_CONTACT_PAD)
        .sort((a,b)=>a.near-b.near||a.d.id-b.d.id)[0]?.d;
    };
    selection.targets=[];
    if(actor.form==='vehicle'){
      const stable=slot==='R'?[1,3,5]:[0,2,4];
      if(stable.some(i=>!Number.isFinite(crabContact.pads?.[i])||crabContact.pads![i]<.005||crabContact.pads![i]>.080)){
        result.accepted=false;result.gateHint='换重之前先让三只承重趾贴住海床';return result;
      }
      if(crabContact.beat==='center'){
        result.accepted=false;result.gateHint='兽形不使用盾压中心缝';return result;
      }
      const claw=crabContact.pincers.find(a=>a.side===(slot==='R'?-1:1))!;
      if(slot==='T'&&(!crabContact.beastTip||!Number.isFinite(crabContact.beastTip.clock)||crabContact.beastTip.vertices.length<3)){
        result.accepted=false;result.gateHint='重螯需要当前实体指尖取样';return result;
      }
      const beast=crabContact.beastTip;
      const hit=nearby.map(({d})=>({d,dist:slot==='T'&&beast
        ?crabBeastSolidDistance(d,beast.vertices,beast.clock):crabJawDistance(d,claw)}))
        .filter(k=>k.dist<=(slot==='T'?CRAB_BEAST_DRAWN_CONTACT_PAD:k.d.radius+.17))
        .sort((a,b)=>a.dist-b.dist||a.d.id-b.d.id)[0];
      if(hit)selection.targets.push(hit.d);
    }else for(const d of crabContact.beat==='sides'?[find(-1),find(1)]:[find()])
      if(d)selection.targets.push(d);
  }
  if (rule.kind === 'octPull') releaseOctopusPull(state);
  if (rule.kind === 'crabCharge') tactics.crabCharge=null;
  if (rule.kind === 'pteraSlipstream') {
    tactics.pteraRail={actor:{...actor},sec:9};
    signatureCallout(state,'双窗风轨已留 · 保持飞行切人形','#fb7185');
    return result;
  }
  if (rule.kind === 'skyCoil') {
    tactics.skyCoil={x:actor.x+Math.sin(actor.yaw)*SKY_COIL_OFFSET,
      z:actor.z+Math.cos(actor.yaw)*SKY_COIL_OFFSET,yaw:actor.yaw,sec:8};
    signatureCallout(state,'云环已盘 · 按 T 回收三段鳞弧','#2dd4bf');
    return result;
  }
  if (rule.kind === 'diloPair') {
    const [a,b]=selection.targets;
    tactics.diloPair = a && b ? {a:a.id,b:b.id,sec:10} : null;
    signatureCallout(state,tactics.diloPair?'双架已印 · 切人形开扇':'需要前方两架存活敌机','#c084fc');
    return result;
  }
  if (rule.kind === 'spinoDivide') tactics.spinoOrigin=null;
  if (rule.kind === 'alloAxe') tactics.alloPoint=null;
  if (rule.kind === 'raptorPlant') {
    tactics.raptorPlant = {actor:{...actor},sec:7};
    signatureCallout(state,'镰爪留点 · 左右任选一侧挪步再回切','#34d399');
    return result;
  }
  if (rule.kind === 'parasaurTune') {
    tactics.parasaurTune = {actor:{...actor},sec:8};
    signatureCallout(state,'管冠调双频 · 短等半秒后按 T','#22d3ee');
    return result;
  }
  if (rule.kind === 'brachioRange') {
    const target=selection.targets[0];
    tactics.brachioRail = target ? {actor:{...actor},target:{x:target.x,y:target.y,z:target.z},sec:8} : null;
    signatureCallout(state,target ? '颈炮测距完成 · 沿原轴按 T' : '当前炮轴未测到目标','#a3e635');
    return result;
  }
  if (rule.kind === 'butterflySeed') {
    tactics.butterflySeed = {actor:{...actor}, sec:8};
    signatureCallout(state, '翼粉阵已记录 · 留在附近按 T', '#818cf8');
    return result;
  }
  if (rule.kind === 'mantaWake') {
    tactics.mantaWake = {yaw:actor.yaw, meters:0, sec:7};
    signatureCallout(state, '空泡翼痕 · 维持滑翔，游满 3 m 后按 T', '#22d3ee');
    return result;
  }
  if (rule.kind === 'shield') {
    tactics.guard = 3;
    tactics.riposte = 0;
    signatureCallout(state, '举盾中 · 朝向弹丸来向', '#38bdf8');
    return result;
  }
  if (rule.kind === 'rally') {
    tactics.rally = 4;
    tactics.rage = 0;
    for (const d of state.drones) {
      if (d.alive && Math.hypot(d.x - actor.x, d.z - actor.z) <= 24) {
        d.fireCooldownSec = Math.min(d.fireCooldownSec, .66);
      }
    }
    signatureCallout(state, '捶胸引敌 · 承受一发进入蓄怒', '#fbbf24');
    return result;
  }
  if (rule.kind === 'sonar') {
    tactics.marked = new Set(selection.targets.map(d => d.id));
    tactics.sonar = tactics.marked.size ? 8 : 0;
    signatureCallout(state, tactics.sonar ? `声呐标记 ${tactics.marked.size} 架 · 按 T 潮推` : '声呐范围内没有敌机', '#67e8f9');
    return result;
  }
  if (rule.kind === 'rabbitHop') {
    tactics.rabbitEvade = .52;
    tactics.rabbitCooldown = 3;
    tactics.rabbitFrom = [actor.x, actor.y + .55, actor.z];
    const incoming = state.bolts.filter(b => b.active).sort((a, b) =>
      Math.hypot(a.x - actor.x, a.z - actor.z) - Math.hypot(b.x - actor.x, b.z - actor.z))[0];
    const side = incoming ? (incoming.x >= actor.x ? -1 : 1) : (actor.x > 0 ? -1 : 1);
    let x = clamp(actor.x + side * 2.1, -5.2, 5.2);
    if (Math.abs(x - actor.x) < 1.2) x = clamp(actor.x - side * 2.1, -5.2, 5.2);
    result.sidestepX = x;
    signatureCallout(state, '长耳侧闪 · 闪开来弹后可按 T', '#f472b6');
    return result;
  }
  if (rule.kind === 'owlListen') {
    tactics.owlQuarry = selection.targets.length ? {id:selection.targets[0].id,sec:7} : null;
    signatureCallout(state, tactics.owlQuarry ? '侧首已锁 · 按 T 静羽掠击' : '听位落空 · 找下方或两侧的敌机', '#fbbf24');
    return result;
  }
  if (rule.kind === 'owlHush') tactics.owlQuarry=null;
  if (rule.kind === 'peacockFan') {
    tactics.peacockFan={yaw:actor.yaw,sec:4.5,charged:new Set()};
    tactics.peacockCooldown=8;
    signatureCallout(state,'百眼开屏 · 正面来弹可折光','#34d399');
    return result;
  }
  if (rule.kind === 'peacockReturn') tactics.peacockFan=null;
  if (rule.kind === 'dragonflyHover') {
    tactics.dragonflyHover=7;
    signatureCallout(state,'四翼校准 · 对准前方按 T 分层截击','#22d3ee');
    return result;
  }
  if (rule.kind === 'dragonflyColumns') tactics.dragonflyHover=0;
  if (rule.kind === 'ankyloSweep') tactics.ankyloPoint = null;
  if (rule.kind === 'mantisCross') tactics.mantisCuts = null;
  if (rule.kind === 'cobraHood') {
    tactics.cobraHood = 5.5;
    signatureCallout(state, '颈兜已展 · 对准前方首架按 T', '#34d399');
    return result;
  }
  if (rule.kind === 'cobraSplit') tactics.cobraHood = 0;
  const centiOrigin = tactics.centipedeAnchor?.actor ?? actor;
  if (rule.kind === 'centiWhip') tactics.centipedeAnchor = {actor:{...actor}, sec:7};
  if (rule.kind === 'centiFold') tactics.centipedeAnchor = null;
  if (rule.kind === 'craneMark') {
    const front = selection.targets[0];
    tactics.craneAnchor = {x: front?.x ?? actor.x + Math.sin(actor.yaw) * 8,
      y: front?.y ?? Math.max(.1, actor.y - 2.2),
      z: front?.z ?? actor.z + Math.cos(actor.yaw) * 8, sec: 10};
    signatureCallout(state, '剑印已定 · 飞高后按 T', '#5eead4');
    return result;
  }
  if (rule.kind === 'craneRain') {
    const mark = tactics.craneAnchor;
    if (mark) result.impact = [mark.x, mark.y, mark.z];
    tactics.craneAnchor = null;
  }
  if (rule.kind === 'saberShears') tactics.saberLead = null;
  if (rule.kind === 'lionCorona') tactics.lionCorona = 0;
  if (rule.kind === 'rabbitDive') tactics.rabbitCounter = 0;
  if (rule.kind === 'stagTrace') tactics.stagAnchor = {actor: {...actor}, sec: 7};
  if (rule.kind === 'stagPrism') tactics.stagAnchor = null;
  if (rule.kind === 'k9Scan') {
    tactics.k9Locks = selection.targets.length ? {ids: new Set(selection.targets.map(d => d.id)), sec: 8} : null;
    signatureCallout(state, tactics.k9Locks ? `雷达锁住 ${tactics.k9Locks.ids.size} 架 · 转向目标按 T` :
      '雷达扫空 · 靠近后再试', '#38bdf8');
    return result;
  }
  if (rule.kind === 'k9Volley' && selection.targets.length) tactics.k9Locks = null;
  if (rule.kind === 'cheetahIntercept') tactics.cheetahMomentum = 0;
  if (rule.kind === 'crocRoll' && selection.targets.length) {
    tactics.crocGrip = null;
    state.signatureControl.delete(selection.targets[0].id);
  }
  if (rule.kind === 'vortexBite' && selection.targets.length) tactics.sharkTrace = null;
  if (rule.kind === 'riposte') tactics.riposte = 0;
  if (rule.kind === 'quake') tactics.rage = 0;
  if (rule.kind === 'surge') { tactics.sonar = 0; tactics.marked.clear(); }
  if (rule.kind === 'flank' || rule.kind === 'charge') {
    signatureCallout(state, rule.kind === 'flank' ? '侧袭蓄势完成 · 切回人形按 T' : '架炮完毕 · 按 T 直射');
    return result;
  }
  if (kit === 'spider') {
    // World-space deployable, not glued to the player or limited to its initial occupants.
    state.signatureWeb = { actor: { ...actor }, slot, sec: rule.holdDuration ?? 5, affected: new Set() };
    signatureCallout(state, `${rule.name}已部署 · 敌机入网减速`, '#c084fc');
    return result;
  }
  for (const drone of selection.targets) {
    const flank = (drone.x - actor.x) * Math.cos(actor.yaw) - (drone.z - actor.z) * Math.sin(actor.yaw);
    const part = rule.kind === 'rake' || rule.kind === 'hornBreak' || rule.kind === 'cheetahSlalom' ? 'left_wing' :
      rule.kind === 'crossDive' || rule.kind === 'k9Volley' ? 'crest_visor' : rule.kind === 'beam' ? 'hull_core' :
      rule.kind === 'dive' || rule.kind === 'sweep' ? 'crest_visor' :
      rule.kind === 'strike' ? 'left_wing' : 'hull_core';
    const damage = rule.kind === 'cobraSplit' && drone !== selection.targets[0] ? 62 : rule.damage;
    const shieldBefore=drone.shield;
    const hit = applyDamageToDrone(state, drone, damage, false, rule.name, part, false);
    if (!hit.applied) continue;
    result.ids.push(drone.id);
    result.impact ??= [drone.x, drone.y, drone.z];
    if ((rule.kind === 'cobraSplit' || rule.kind === 'peacockReturn' || rule.kind === 'dragonflyColumns' || rule.kind === 'mantisClose' || rule.kind === 'beetleRampart' ||
        rule.kind === 'butterflyBloom' || rule.kind === 'mantaCross' || rule.kind === 'ankyloEcho' || rule.kind === 'raptorRake' ||
        rule.kind === 'parasaurWave' || rule.kind === 'brachioRail' || rule.kind === 'diloLink' ||
        rule.kind === 'alloCross' || rule.kind === 'spinoTrench' || rule.kind === 'pteraGatedArrow' ||
        rule.kind === 'skyReturn' || rule.kind === 'octClose' ||
        rule.kind === 'crabSeam')
        && drone !== selection.targets[0]) {
      result.branchImpacts.push([drone.x, drone.y, drone.z]);
    }
    if (drone.alive && rule.kind === 'octPull' && actor.form==='robot') {
      tactics.octPull={actor:{...actor},originDistance:new Map([[drone.id,Math.hypot(drone.x-actor.x,drone.z-actor.z)]]),confirmed:new Set(),sec:4.1,lead:actor.octopusLead??-1};
      signatureCallout(state,'斜腕抵流 · 向选侧平移后用另一腕合拢','#a855f7');
    }
    if (drone.alive && rule.kind === 'octPull' && actor.form==='vehicle') {
      tactics.octPull??={actor:{...actor},originDistance:new Map(),confirmed:new Set(),sec:7};
      const side=Math.sign(flank),move=Math.min(3.05,Math.abs(flank)-.35);
      tactics.octPull.originDistance.set(drone.id,Math.hypot(drone.x-actor.x,drone.z-actor.z));
      const dn=Math.cos(actor.yaw),sn=Math.sin(actor.yaw);
      const retreat=Math.min(1.7,Math.max(0,(drone.x-actor.x)*sn+(drone.z-actor.z)*dn-2.2));
      tactics.impulses.set(drone.id,{x:(-dn*side*move-sn*retreat)/.52,z:(sn*side*move-dn*retreat)/.52,sec:.52});
      state.signatureControl.set(drone.id,{kind:'bite',sec:5.5});
      signatureCallout(state,'八腕正在牵引 · 等拉近后再收拢','#a855f7');
    }
    if(rule.kind==='crabCharge'&&actor.form==='vehicle'&&drone.alive){
      const c=Math.cos(actor.yaw),s=Math.sin(actor.yaw);
      tactics.impulses.set(drone.id,{x:.68*c/.30,z:-.68*s/.30,sec:.30});
    }
    if (rule.kind === 'crabCharge') {
      tactics.crabCharge={actor:{...actor},absorbed:actor.form==='vehicle'?0:shieldBefore-drone.shield,sec:actor.form==='vehicle'?3.90:7};
      signatureCallout(state,actor.form==='vehicle'?'左剪擦壳 · 右螯换手窗口':tactics.crabCharge.absorbed>=CRAB_SHIELD_CHARGE?'护盾高压 · 三道打开':'双螯蓄压 · 双侧合缝','#f59e0b');
    }
    if (rule.kind === 'spinoDivide') {
      tactics.spinoOrigin={actor:{...actor},sec:7};
      if (drone.alive) {
        const side=Math.sign(flank);
        tactics.impulses.set(drone.id,{x:Math.cos(actor.yaw)*side*7.5,z:-Math.sin(actor.yaw)*side*7.5,sec:.52});
      }
      signatureCallout(state,'分水已开 · 回到原中线按 T','#38bdf8');
    }
    if (rule.kind === 'alloAxe') {
      tactics.alloPoint={x:drone.x,z:drone.z,yaw:actor.yaw,sec:7};
      signatureCallout(state,'斧钉就位 · 按 T 双斧回斩','#fb7185');
    }
    if (rule.kind === 'ankyloSweep') {
      tactics.ankyloPoint = {x:drone.x,z:drone.z,originX:actor.x,originZ:actor.z,sec:7};
      signatureCallout(state, '尾槌埋震成功 · 减速后按 T', '#f59e0b');
    }
    if (drone.alive && rule.kind === 'ankyloEcho' && tactics.ankyloPoint) {
      const dx=drone.x-tactics.ankyloPoint.x, dz=drone.z-tactics.ankyloPoint.z, dt=Math.hypot(dx,dz);
      tactics.impulses.set(drone.id, {x:dx / dt * 7,z:dz / dt * 7,sec:.48});
    }
    if (drone.alive && rule.kind === 'mantisCross') {
      tactics.mantisCuts ??= {ids: new Set(), sec: 6.5};
      tactics.mantisCuts.ids.add(drone.id);
    }
    if (rule.kind === 'beetleHorn') {
      tactics.beetleBrace = 6;
      if (drone.alive) drone.fireCooldownSec = Math.max(drone.fireCooldownSec, 1.1);
    }
    if (drone.alive && rule.kind === 'beetleRampart') {
      const side = Math.sign(flank);
      tactics.impulses.set(drone.id, {x: Math.cos(actor.yaw) * side * 7, z: -Math.sin(actor.yaw) * side * 7, sec: .5});
    }
    if (drone.alive && rule.kind === 'hornetTag') {
      tactics.hornetTag = {id: drone.id, altitude: actor.altitude ?? actor.y, sec: 9};
    }
    if (drone.alive && rule.kind === 'hornetDive') {
      drone.fireCooldownSec = Math.max(drone.fireCooldownSec, 2.1);
      drone.telegraph01 = 0;
    }
    if (drone.alive && rule.kind === 'centiFold') {
      const sx = Math.cos(centiOrigin.yaw), sz = -Math.sin(centiOrigin.yaw);
      const side = (drone.x - centiOrigin.x) * sx + (drone.z - centiOrigin.z) * sz;
      const pull = -Math.sign(side) * Math.min(Math.abs(side), 2.7) / .45;
      tactics.impulses.set(drone.id, {x:sx * pull, z:sz * pull, sec:.45});
    }
    if (rule.kind === 'saberRake') tactics.saberLead = {side: flank < 0 ? -1 : 1, sec: 6};
    if (rule.kind === 'lionFlare') tactics.lionCorona = 9;
    if (drone.alive && rule.kind === 'stagTrace' && state.signatureControl.get(drone.id)?.kind !== 'bite') {
      state.signatureControl.set(drone.id, {kind: 'web', sec: 3.5});
    }
    if (rule.kind === 'cheetahSlalom') tactics.cheetahMomentum = 6;
    if (drone.alive && rule.kind === 'tagBite') {
      tactics.sharkTrace = {id: drone.id, sec: 8};
      signatureCallout(state, `留下追痕 · ${drone.name}`, '#67e8f9');
    }
    if (drone.alive && rule.kind === 'venom') {
      tactics.venom.set(drone.id, {sec: 3.6, next: .9, ticks: 4});
      signatureCallout(state, '残毒进入敌机 · 继续侵蚀', '#c084fc');
    }
    if (drone.alive && rule.kind === 'crocLatch') {
      if (tactics.crocGrip) state.signatureControl.delete(tactics.crocGrip.id);
      tactics.crocGrip = {id: drone.id, sec: 5.5};
      state.signatureControl.set(drone.id, {kind: 'bite', sec: 5.5});
      signatureCallout(state, '锁颚成功 · 贴住同一架按 T 翻滚');
    }
    if (drone.alive && rule.kind === 'crocRoll') {
      const dx = drone.x - actor.x, dz = drone.z - actor.z;
      const side = dx * Math.cos(actor.yaw) - dz * Math.sin(actor.yaw) < 0 ? -1 : 1;
      tactics.impulses.set(drone.id, {x: Math.cos(actor.yaw) * 9 * side, z: -Math.sin(actor.yaw) * 9 * side, sec: .6});
    }
    if(drone.alive && stegoImpact && kit==='j_stegosaurus'){
      const side=stegoImpact.beat==='right'?1:-1;
      const x=Math.cos(actor.yaw),z=-Math.sin(actor.yaw);
      const amount=slot==='R'?.72:1.1, sec=.34;
      tactics.impulses.set(drone.id,{x:x*side*amount/sec,z:z*side*amount/sec,sec});
    }
    if (drone.alive && (rule.kind === 'stampede' || rule.kind === 'hornBreak' || rule.kind === 'ram' || rule.kind === 'horns' || rule.kind === 'quake' || rule.kind === 'surge')) {
      const dx = drone.x - actor.x;
      const dz = drone.z - actor.z;
      const distance = Math.hypot(dx, dz);
      const move = rule.kind === 'surge' ? 7 : rule.kind === 'stampede' ? 6 : rule.kind === 'ram' ? 6 : rule.kind === 'quake' ? 4.5 : 3;
      if (distance > .01) {
        const sec = .65;
        tactics.impulses.set(drone.id, {x: dx / distance * move / sec, z: dz / distance * move / sec, sec});
      }
    }
    if (drone.alive && (rule.kind === 'hold' || rule.kind === 'pincer')) {
      state.signatureControl.set(drone.id, { kind: 'bite', sec: rule.holdDuration ?? 2 });
      signatureCallout(state, `${rule.name} · ${drone.name}暂时停火`);
    }
  }
  if (result.ids.length) {
    if (rule.kind === 'octClose') releaseOctopusPull(state);
    if (rule.kind === 'crabSeam' && (crabContact?.beat==='center'||actor.form==='vehicle')) tactics.crabCharge=null;
    if (rule.kind === 'pteraGatedArrow') tactics.pteraRail=null;
    if (rule.kind === 'skyReturn') tactics.skyCoil=null;
    if (rule.kind === 'spinoTrench') tactics.spinoOrigin=null;
    if (rule.kind === 'diloLink') tactics.diloPair=null;
    if (rule.kind === 'alloCross') tactics.alloPoint=null;
    if (rule.kind === 'raptorRake') tactics.raptorPlant = null;
    if (rule.kind === 'parasaurWave') tactics.parasaurTune = null;
    if (rule.kind === 'brachioRail') tactics.brachioRail = null;
    if (rule.kind === 'butterflyBloom') tactics.butterflySeed = null;
    if (rule.kind === 'mantaCross') tactics.mantaWake = null;
    if (rule.kind === 'ankyloEcho') tactics.ankyloPoint = null;
    if (rule.kind === 'mantisClose') tactics.mantisCuts = null;
    if (rule.kind === 'beetleRampart') tactics.beetleBrace = 0;
    if (rule.kind === 'hornetDive') tactics.hornetTag = null;
  }
  if(rule.kind==='crabSeam' && (crabContact?.beat==='center' ||
      (tactics.crabCharge?.absorbed??0)<CRAB_SHIELD_CHARGE)) tactics.crabCharge=null;
  if (rule.kind === 'cheetahSlalom' && result.ids.length) signatureCallout(state, '折线命中 · 趁惯性对准前方按 T', '#facc15');
  if (rule.kind === 'centiWhip') signatureCallout(state, '九节鞭路已定 · 留在起点附近按 T', '#fb7185');
  else if (rule.kind === 'saberRake' && result.ids.length) signatureCallout(state, '起手侧已定 · 按 T 错段剪斩', '#67e8f9');
  else if (rule.kind === 'lionFlare' && result.ids.length) signatureCallout(state, '日冕点亮 · 切回人形按 T', '#fbbf24');
  else if (rule.kind === 'stagTrace') signatureCallout(state, '三道霜线已定位 · 留在附近按 T', '#7dd3fc');
  else if (!result.ids.length) signatureCallout(state, `${rule.name}未命中 · 调整方向或距离`);
  return result;
}

/**
 * Steps the entire Cybertronian Combat Arena simulation by `dt` seconds:
 * drone formations, attack telegraphs, incoming red plasma bolts, dodge/shield hits,
 * explosions, combo timers, and escalating wave spawning.
 */
export function stepCombatArena(
  state: CombatArenaState,
  rawDt: number,
  elapsedSec: number,
  actorX: number,
  actorY: number,
  actorZ: number,
  isEvading: boolean,
  isAerialBiome: boolean,
  actorYaw = 0,
  signatureActorZ = actorZ,
  stegoFlanker=false,
  crabDefense?:CrabDefensiveGeometry,
  liveRoadCab=false,
  liveBeeHull?:readonly BeeHull[],
  liveSuperionHull?:readonly SuperionHull[],
  liveDevastatorHull?:readonly DevHull[],
  liveGrimlockHull?:readonly GrimHull[],
  liveSpiderHull?:readonly SilkHull[],
  liveSkyHull?:readonly {min:[number,number,number];max:[number,number,number]}[],
): {
  playerDamaged: boolean;
  perfectDodged: boolean;
  counterParried: boolean;
  waveSpawned: boolean;
  enemyShotFired: boolean;
} {
  const out = {
    playerDamaged: false,
    perfectDodged: false,
    counterParried: false,
    waveSpawned: false,
    enemyShotFired: false,
  };
  if (!state.active) return out;

  const dt = clamp(rawDt, 0.001, 0.12);
  // Let the last hull finish breaking apart after the trial freezes gameplay.
  for (let i = state.explosions.length - 1; i >= 0; i--) {
    const ex = state.explosions[i];
    ex.ageSec += dt;
    if (ex.ageSec >= ex.maxAgeSec) state.explosions.splice(i, 1);
  }
  if (state.duoTrial?.result) return out;

  const tactics = state.signatureTactics;
  for (const timer of ['guard', 'riposte', 'rally', 'rage', 'sonar', 'cheetahMomentum', 'rabbitEvade', 'rabbitCooldown', 'rabbitCounter', 'lionCorona', 'cobraHood', 'peacockCooldown', 'dragonflyHover', 'beetleBrace'] as const) {
    tactics[timer] = Math.max(0, tactics[timer] - dt);
  }
  if (tactics.rabbitEvade === 0) tactics.rabbitFrom = null;
  if (tactics.sonar === 0) tactics.marked.clear();
  if (tactics.octPull && (tactics.octPull.sec-=dt)<=0) releaseOctopusPull(state);
  if (tactics.crabCharge && (tactics.crabCharge.sec-=dt)<=0) tactics.crabCharge=null;
  const pull=tactics.octPull;
  if (pull) {
    const a=pull.actor;
    for(const d of state.drones) {
      const start=pull.originDistance.get(d.id);
      if(!d.alive||start===undefined)continue;
      if(pull.lead!==undefined){
        if(octRelayAt(a,actorX,signatureActorZ,pull.lead))pull.confirmed.add(d.id);else pull.confirmed.delete(d.id);
      }else if(start-Math.hypot(d.x-a.x,d.z-a.z)>=OCT_PULL_PROGRESS)pull.confirmed.add(d.id);
    }
  }
  if (tactics.pteraRail && (tactics.pteraRail.sec-=dt)<=0) tactics.pteraRail=null;
  if (tactics.skyCoil && (tactics.skyCoil.sec-=dt)<=0) tactics.skyCoil=null;
  if (tactics.spinoOrigin && (tactics.spinoOrigin.sec-=dt)<=0) tactics.spinoOrigin=null;
  if (tactics.diloPair && (tactics.diloPair.sec-=dt)<=0) tactics.diloPair=null;
  if (tactics.alloPoint && (tactics.alloPoint.sec-=dt)<=0) tactics.alloPoint=null;
  if (tactics.raptorPlant && (tactics.raptorPlant.sec -= dt) <= 0) tactics.raptorPlant = null;
  if (tactics.parasaurTune && (tactics.parasaurTune.sec -= dt) <= 0) tactics.parasaurTune = null;
  if (tactics.brachioRail && (tactics.brachioRail.sec -= dt) <= 0) tactics.brachioRail = null;
  if (tactics.butterflySeed && (tactics.butterflySeed.sec -= dt) <= 0) tactics.butterflySeed = null;
  if (tactics.mantaWake && (tactics.mantaWake.sec -= dt) <= 0) tactics.mantaWake = null;
  if (tactics.ankyloPoint && (tactics.ankyloPoint.sec -= dt) <= 0) tactics.ankyloPoint = null;
  if (tactics.mantisCuts && (tactics.mantisCuts.sec -= dt) <= 0) tactics.mantisCuts = null;
  if (tactics.hornetTag && (tactics.hornetTag.sec -= dt) <= 0) tactics.hornetTag = null;
  if (tactics.owlQuarry && (tactics.owlQuarry.sec -= dt) <= 0) tactics.owlQuarry = null;
  if (tactics.peacockFan && (tactics.peacockFan.sec -= dt) <= 0) tactics.peacockFan = null;
  if (tactics.craneAnchor && (tactics.craneAnchor.sec -= dt) <= 0) tactics.craneAnchor = null;
  if (tactics.centipedeAnchor && ((tactics.centipedeAnchor.sec -= dt) <= 0 ||
      Math.hypot(actorX - tactics.centipedeAnchor.actor.x, signatureActorZ - tactics.centipedeAnchor.actor.z) > 4.5)) {
    tactics.centipedeAnchor = null;
  }
  if (tactics.saberLead && (tactics.saberLead.sec -= dt) <= 0) tactics.saberLead = null;
  if (tactics.stagAnchor && ((tactics.stagAnchor.sec -= dt) <= 0 ||
      Math.hypot(actorX - tactics.stagAnchor.actor.x, signatureActorZ - tactics.stagAnchor.actor.z) > 2.3)) {
    tactics.stagAnchor = null;
  }
  if (tactics.k9Locks && (tactics.k9Locks.sec -= dt) <= 0) tactics.k9Locks = null;
  if (tactics.crocGrip && (tactics.crocGrip.sec -= dt) <= 0) tactics.crocGrip = null;
  if (tactics.sharkTrace && (tactics.sharkTrace.sec -= dt) <= 0) tactics.sharkTrace = null;
  for (const [id, effect] of tactics.venom) {
    const target = state.drones.find(d => d.id === id && d.alive);
    if (!target) { tactics.venom.delete(id); continue; }
    effect.sec -= dt;
    effect.next -= dt;
    if (effect.next <= 1e-8) {
      effect.next += .9;
      effect.ticks--;
      applyDamageToDrone(state, target, 13, false, '倒钩残毒', 'hull_core', false);
    }
    if (effect.ticks === 0 || effect.sec <= 1e-8) tactics.venom.delete(id);
  }

  // Decay UI timers, guard stance & combo
  if (state.guardTimerSec > 0) {
    state.guardTimerSec = Math.max(0, state.guardTimerSec - dt);
  }
  if (state.waveBannerTimerSec > 0) {
    state.waveBannerTimerSec = Math.max(0, state.waveBannerTimerSec - dt);
    if (state.waveBannerTimerSec <= 0) state.waveBannerText = null;
  }
  if (state.lastCalloutTimerSec > 0) {
    state.lastCalloutTimerSec = Math.max(0, state.lastCalloutTimerSec - dt);
    if (state.lastCalloutTimerSec <= 0) state.lastCalloutText = null;
  }
  if (state.comboTimerSec > 0) {
    state.comboTimerSec = Math.max(0, state.comboTimerSec - dt);
    if (state.comboTimerSec <= 0) state.combo = 0;
  }
  state.playerHitFlash01 = Math.max(0, state.playerHitFlash01 - dt * 2.8);

  // Player shield regeneration after avoiding damage
  if (state.playerShieldRegenDelaySec > 0) {
    state.playerShieldRegenDelaySec = Math.max(0, state.playerShieldRegenDelaySec - dt);
  } else if (state.playerShield < state.playerMaxShield) {
    state.playerShield = Math.min(state.playerMaxShield, state.playerShield + dt * 9.5);
  }

  for (let i = state.recentEvents.length - 1; i >= 0; i--) {
    const ev = state.recentEvents[i];
    ev.ageSec += dt;
    ev.y += dt * 1.1;
    if (ev.ageSec >= ev.maxAgeSec) state.recentEvents.splice(i, 1);
  }

  for (const [id, control] of state.signatureControl) {
    control.sec -= dt;
    if (control.sec <= 0) state.signatureControl.delete(id);
  }
  if (state.signatureWeb) {
    const web = state.signatureWeb;
    web.sec -= dt;
    if (web.sec <= 0) state.signatureWeb = null;
    else {
      const {rule,targets} = selectSignatureTargets('spider', web.slot, web.actor, state.drones);
      for (const drone of targets) {
        if (state.signatureControl.get(drone.id)?.kind !== 'bite') {
          state.signatureControl.set(drone.id, {kind: 'web', sec: .32});
        }
        if (!web.affected.has(drone.id)) {
          web.affected.add(drone.id);
          applyDamageToDrone(state, drone, rule.damage, false, rule.name, 'left_wing', false);
        }
      }
    }
  }

  // Step alive enemy drones
  let aliveCount = 0;
  const altitudeOffset = isAerialBiome ? 1.5 : 0;

  const stegoFlank=stegoFlanker&&!isAerialBiome?state.drones.find(d=>d.kind==='striker_drone'):undefined;
  for (const d of state.drones) {
    if(!d.alive){superionColumnLocks.get(state)?.delete(d.id);tactics.impulses.delete(d.id);tactics.sharkTwist.delete(d.id);tactics.sharkClampedDepth.delete(d.id);continue;}
    aliveCount++;
    d.hitFlash01 = Math.max(0, d.hitFlash01 - dt * 4.5);
    for (const pid of COMBAT_PART_ORDER) {
      const part = d.parts[pid];
      if (part.scorchHeat01 > 0) {
        part.scorchHeat01 = Math.max(0, part.scorchHeat01 - dt * 0.42);
      }
    }

    const skew=tactics.sharkTwist.get(d.id);
    if(skew){skew.sec-=dt;if(skew.sec<=0)tactics.sharkTwist.delete(d.id);}
    const orbitSpeed =
      d.kind === 'striker_drone'
        ? 0.95
        : d.kind === 'interceptor'
          ? 0.72
          : d.kind === 'command_dreadnought'
            ? 0.38
            : 0.52;
    const desiredX = (state.duoTrial?.x??actorX) + (d===stegoFlank?STEGO_FLANK_X:d.orbitAngle) + Math.sin(elapsedSec * orbitSpeed + d.phaseRad) * 0.58;
    const desiredZ = (state.duoTrial?.z??actorZ) + (d===stegoFlank?STEGO_FLANK_Z:d.orbitRadius) + Math.cos(elapsedSec * (orbitSpeed * 1.15) + d.phaseRad) * 0.45;
    const wash=tactics.falconWash?.id===d.id?tactics.falconWash:null;
    let downwash=0;
    if(wash){
      wash.age+=dt;
      const h=clamp(wash.age/.15,0,1),rec=clamp((wash.age-.32)/.68,0,1);
      downwash=.88*h*h*(3-2*h)*(1-rec*rec*(3-2*rec));
      if(wash.age>=1)tactics.falconWash=null;
    }
    const lift=tactics.rhinoPrizes.get(d.id);
    let hornLift=0;
    if(lift){
      lift.age+=dt;
      hornLift=lift.amount*Math.sin(Math.PI*clamp(lift.age/.80,0,1));
      if(lift.age>=.80)tactics.rhinoPrizes.delete(d.id);
    }
    const clampDepth=tactics.sharkClampedDepth.get(d.id);
    if(clampDepth){clampDepth.sec-=dt;if(clampDepth.sec<=0)tactics.sharkClampedDepth.delete(d.id);}
    const lifts=liveBeeHull?beeFlight.get(state):undefined;
    const rising=lifts?.get(d.id);
    if(rising&&(!d.alive||rising.d!==d))lifts?.delete(d.id);
    let pop=0;
    if(rising&&rising.d===d&&d.alive){
      rising.age+=dt;const age=rising.age;
      pop=Math.max(0,3.85*age-4.46*age*age);
      if(age>=.87)beeFlight.get(state)?.delete(d.id);
    }
    const stopped=liveSuperionHull?superionColumnLocks.get(state)?.get(d.id):undefined;
    if(stopped){stopped.left-=dt;if(stopped.left<=0)superionColumnLocks.get(state)?.delete(d.id);}
    const desiredY=stopped?.d===d&&stopped.left>0?stopped.altitude:clampDepth&&clampDepth.sec>0?clampDepth.height:
      d.baseHeightY - downwash + hornLift + pop +
      altitudeOffset +
      Math.sin(elapsedSec * 1.85 + d.phaseRad) * (d.kind === 'interceptor' ? 0.42 : 0.24);

    const control = state.signatureControl.get(d.id);
    const mobility = control?.kind === 'bite' ? 0 : control?.kind === 'web' ? 0.25 : 1;
    const impulse = tactics.impulses.get(d.id);
    const smooth = impulse ? 0 : 1 - Math.exp(-3.4 * dt * mobility);
    const rhinoBrake=tactics.rhinoBrakes.get(d.id)??0;
    if(rhinoBrake>0){
      if(rhinoBrake<=dt)tactics.rhinoBrakes.delete(d.id);
      else tactics.rhinoBrakes.set(d.id,rhinoBrake-dt);
    }
    const dragonDrag=dragonDrags.get(state)?.get(d.id);
    if(dragonDrag&&dragonDrag.drone===d&&dragonDrag.sec>0){
      dragonDrag.sec-=dt;
      if(dragonDrag.sec<=0)dragonDrags.get(state)?.delete(d.id);
    }
    const planarSmooth=rhinoBrake>0?0:smooth*(dragonDrag?.drone===d&&dragonDrag.sec>0?.42:1);
    if (impulse) {
      const applied = Math.min(dt, impulse.sec);
      d.x += impulse.x * applied;
      d.z += impulse.z * applied;
      impulse.sec -= applied;
      if (impulse.sec <= 0) tactics.impulses.delete(d.id);
    }
    d.vx = rhinoBrake>0?0:(desiredX - d.x) / Math.max(0.016, dt) * mobility;
    d.vy = (desiredY - d.y) / Math.max(0.016, dt) * mobility;
    d.vz = rhinoBrake>0?0:(desiredZ - d.z) / Math.max(0.016, dt) * mobility;
    d.x += (desiredX - d.x) * planarSmooth;
    d.y += (desiredY - d.y) * smooth;
    d.z += (desiredZ - d.z) * planarSmooth;
    const nativeCroc=crocNative.get(state),heldCroc=nativeCroc?.carry,crocWall=nativeCroc?.clamps.get(d.id);
    if(crocWall?.d===d){
      if(crocWall.until>elapsedSec){
        const gap=d.x*crocWall.rx+d.z*crocWall.rz-crocWall.lateral,newGap=clamp(gap,-.095,.095),delta=gap-newGap;
        d.x-=delta*crocWall.rx;d.z-=delta*crocWall.rz;
      }else nativeCroc?.clamps.delete(d.id);
    }
    if(heldCroc?.d===d&&heldCroc.until>elapsedSec&&d.alive){
      // Once actually bitten, stabilize the contact against baseline homing;
      // no relative leap toward the player or unfired projectiles suppressed.
      const cap=1-Math.exp(-24*dt);
      d.x+=(heldCroc.p[0]-d.x)*cap;d.z+=(heldCroc.p[2]-d.z)*cap;
      d.y+=(heldCroc.p[1]-d.y)*cap;
    }
    d.yawRad = Math.atan2(actorX - d.x, actorZ - d.z);

    // Telegraph & fire plasma bolt toward player mecha
    if (control?.kind === 'bite') {
      d.telegraph01 = 0;
      continue;
    }
    d.fireCooldownSec -= dt * (control?.kind === 'web' ? .55 : 1);
    if (d.fireCooldownSec <= 0.72 && d.fireCooldownSec > 0) {
      d.telegraph01 = clamp(1 - d.fireCooldownSec / 0.72, 0, 1);
    } else if (d.fireCooldownSec <= 0) {
      d.telegraph01 = 0;
      d.fireCooldownSec =
        d.kind === 'command_dreadnought'
          ? 2.6
          : d.kind === 'striker_drone'
            ? 3.0
            : 3.6;

      if (state.bolts.length < 16) {
        const decoy=crabDefense?.decoy;
        const redirected=!!crabDefense&&!crabDefense.lured&&decoy?.every(Number.isFinite)&&
          Math.hypot(d.x-decoy[0],d.y-decoy[1],d.z-decoy[2])<8.5&&Math.hypot(actorX-decoy[0],actorZ-decoy[2])>1.18;
        const shell=liveBeeHull?.[0]??liveSuperionHull?.[0]??liveDevastatorHull?.[0]??liveGrimlockHull?.[0]??liveSpiderHull?.[0]??liveSkyHull?.[0];
        // The scout's robot aims are at its visible upper breastplate rather than a waist sphere;
        // the very low car has its own real cabin midpoint. Once launched neither target moves the shot.
        const aim=redirected&&decoy?decoy:shell?shell.min.map((v,i)=>v+(shell.max[i]-v)*(i===1&&(liveBeeHull?.length??0)>1?.74:.5)):
          [actorX,actorY+(liveRoadCab?1.14:2.3),actorZ];
        let tx = aim[0] - d.x;
        const ty = aim[1] - d.y;
        let tz = aim[2] - d.z;
        const skew=tactics.sharkTwist.get(d.id);
        if(skew?.sec&&skew.sec>0){
          const sn=Math.sin(skew.angle),co=Math.cos(skew.angle),x=tx;
          tx=x*co+tz*sn;tz=tz*co-x*sn;tactics.sharkTwist.delete(d.id);
        }
        if(redirected){crabDefense.lured=true;signatureCallout(state,'斜冠诱射 · 来弹仍然有效','#dfc4fa');}
        const len = Math.max(0.1, Math.hypot(tx, ty, tz));
        const boltSpeed = d.kind === 'interceptor' ? 14.5 : 12.2;
        state.bolts.push({
          id: state.nextEntityId++,
          x: d.x,
          y: d.y,
          z: d.z,
          vx: (tx / len) * boltSpeed,
          vy: (ty / len) * boltSpeed,
          vz: (tz / len) * boltSpeed,
          lifeSec: 0,
          maxLifeSec: 2.2,
          damage: d.kind === 'command_dreadnought' ? 16 : 10,
          active: true,
        });
        out.enemyShotFired = true;
      }
    } else {
      d.telegraph01 = Math.max(0, d.telegraph01 - dt * 3.0);
    }
  }

  // Advance incoming enemy plasma bolts & check player hitbox / dodge
  for (let i = state.bolts.length - 1; i >= 0; i--) {
    const b = state.bolts[i];
    if (!b.active) {
      state.bolts.splice(i, 1);
      continue;
    }
    const liveHull=liveBeeHull??liveSuperionHull??liveDevastatorHull??liveGrimlockHull??liveSpiderHull??liveSkyHull;
    const beeFrom:BeePoint|undefined=liveHull?[b.x,b.y,b.z]:undefined;
    const elastic=liveSuperionHull?superionBoltDelays.get(state)?.get(b):undefined;
    const moveDt=elastic&&elastic.left>0?Math.max(0,dt-elastic.left):dt;
    if(elastic)elastic.left=Math.max(0,elastic.left-dt);
    b.lifeSec += dt;
    b.x += b.vx * moveDt;
    b.y += b.vy * moveDt;
    b.z += b.vz * moveDt;

    const distToPlayer = Math.hypot(b.x - actorX, b.y - (actorY + 2.2), b.z - actorZ);
    const displaced = tactics.rabbitFrom;
    const wouldHitBeforeHop = displaced !== null && tactics.rabbitEvade > 0
      && Math.hypot(b.x - displaced[0], b.y - displaced[1], b.z - displaced[2]) <= 1.65;
    // Default actor hit sphere sits above the actual long-nose cab. Optimus's truck
    // uses a bounded oriented chassis volume; robot and all other rigs are unchanged.
    const sx=b.x-actorX,sz=b.z-actorZ,co=Math.cos(actorYaw),sn=Math.sin(actorYaw);
    const y=b.y-actorY,across=sx*co-sz*sn,along=sx*sn+sz*co;
    const cabHit=Math.abs(across)<=.94&&y>=.20&&y<=1.46&&along>=-2.63&&along<=2.74;
    const beeHit=beeFrom?beeShotIntersectsHull(beeFrom,[b.x,b.y,b.z],liveHull!):false;
    if ((beeFrom?beeHit:liveRoadCab?cabHit:distToPlayer<=1.65) || wouldHitBeforeHop) {
      b.active = false;
      state.bolts.splice(i, 1);
      // Skill shield is directional and stores one counter; base parry remains separate.
      const approach = Math.hypot(b.vx, b.vz);
      const frontal = approach > .01 && -(b.vx * Math.sin(actorYaw) + b.vz * Math.cos(actorYaw)) / approach >= .58;
      const fan = tactics.peacockFan;
      const bank = fan && distToPlayer <= 1.65 && approach > .01
        ? peacockBank(-b.vx*Math.cos(fan.yaw)+b.vz*Math.sin(fan.yaw),
                      -b.vx*Math.sin(fan.yaw)-b.vz*Math.cos(fan.yaw)) : null;
      if (fan && bank !== null && !fan.charged.has(bank)) {
        fan.charged.add(bank);
        fan.sec=Math.max(fan.sec,5);
        signatureCallout(state,`开屏折光 · 已点亮 ${fan.charged.size}/3 扇瓣`,'#34d399');
        out.counterParried=true;
      } else if (distToPlayer <= 1.65 && tactics.guard > 0 && frontal) {
        tactics.guard = 0;
        tactics.riposte = 7;
        signatureCallout(state, '正面格挡成功 · 按 T 反斩', '#38bdf8');
        out.counterParried = true;
      } else if (distToPlayer <= 1.65 && state.guardTimerSec > 0) {
        // PERFECT COUNTER-PARRY! Reflect bolt into 120-DMG counter shockwave + +28% Overdrive!
        state.parryCount++;
        state.score += 240;
        state.combo = Math.min(18, state.combo + 2);
        state.comboTimerSec = 5.4;
        state.overdrive01 = clamp(state.overdrive01 + 28, 0, 100);
        state.playerShield = Math.min(state.playerMaxShield, state.playerShield + 10);
        const counterTarget = getLockedDrone(state);
        if (counterTarget) {
          applyDamageToDrone(
            state,
            counterTarget,
            120,
            true,
            '弹反震波',
            state.targetFocusPart,
            false
          );
        }
        state.lastCalloutText = '完美格挡弹反! +240 · 反震120伤';
        state.lastCalloutAccent = '#38bdf8';
        state.lastCalloutTimerSec = 1.9;
        out.counterParried = true;
      } else if (isEvading || tactics.rabbitEvade > 0) {
        state.perfectDodges++;
        state.score += 150;
        state.combo = Math.min(18, state.combo + 1);
        state.comboTimerSec = 5.4;
        state.overdrive01 = clamp(state.overdrive01 + 22, 0, 100);
        state.lastCalloutText = '完美闪避! +150';
        state.lastCalloutAccent = '#34d399';
        state.lastCalloutTimerSec = 1.6;
        if (tactics.rabbitEvade > 0) {
          tactics.rabbitEvade = 0;
          tactics.rabbitFrom = null;
          tactics.rabbitCounter = 5.5;
          signatureCallout(state, '侧闪成功 · 对准正前落点按 T', '#f472b6');
        }
        out.perfectDodged = true;
      } else {
        const rallyHit = tactics.rally > 0;
        if (rallyHit) {
          tactics.rally = 0;
          tactics.rage = 8;
          signatureCallout(state, '受击蓄怒 · 靠近后按 T 震地', '#fbbf24');
        }
        const armor=crabDefense?.armor;
        const blocked=armor?.length===2&&armor.flat().every(Number.isFinite)&&[0,.5,1].some(u=>{
          const point={x:b.x-b.vx*dt*u,y:b.y-b.vy*dt*u,z:b.z-b.vz*dt*u} as CombatDroneEntity;
          return crabJawDistance(point,{side:1,lower:armor[0],upper:armor[1]})<=.68;
        });
        if(blocked&&crabDefense){crabDefense.mitigated=true;signatureCallout(state,'腹甲承伤 · 部分减伤，不弹反','#f5cf91');}
        state.playerShield = Math.max(state.duoTrial?0:5, state.playerShield - b.damage * (blocked?.42:rallyHit?.55:1));
        state.playerShieldRegenDelaySec = 2.8;
        state.playerHitFlash01 = 1.0;
        state.combo = Math.max(0, state.combo - 1);
        out.playerDamaged = true;
      }
      continue;
    }

    if (b.lifeSec >= b.maxLifeSec) {
      state.bolts.splice(i, 1);
    }
  }

  // Ensure locked target points to a living drone
  getLockedDrone(state);

  if(state.duoTrial&&state.playerShield<=0){
    state.duoTrial.result='defeat';state.bolts=[];
    state.waveBannerText='试炼失败 · 护盾耗尽，点击重置再战';state.waveBannerTimerSec=1e9;
    return out;
  }

  // Wave progression when all drones eliminated
  if (aliveCount === 0) {
    if(state.duoTrial&&state.wave>=3){
      state.duoTrial.result='victory';state.bolts=[];
      state.waveBannerText='试炼完成 · 三波歼灭，点击重置可重玩';state.waveBannerTimerSec=1e9;
      return out;
    }
    if (state.waveClearDelaySec < 0) {
      state.waveClearDelaySec = 1.8;
      state.waveBannerText = `WAVE ${String(state.wave).padStart(2, '0')} 全灭！护盾充能 +35%`;
      state.waveBannerTimerSec = 1.8;
      state.playerShield = Math.min(state.playerMaxShield, state.playerShield + 35);
    } else {
      state.waveClearDelaySec -= dt;
      if (state.waveClearDelaySec <= 0) {
        startCombatWave(state, state.wave + 1, actorX, actorZ, isAerialBiome, stegoFlanker);
        out.waveSpawned = true;
      }
    }
  }

  return out;
}

export function buildCombatHudSnapshot(state: CombatArenaState): CombatHudSnapshot {
  const t = state.signatureTactics;
  const sonarCount = t.sonar > 0 ? state.drones.filter(d => d.alive && t.marked.has(d.id)).length : 0;
  const status = t.riposte > 0 ? `T 可反斩 · ${Math.ceil(t.riposte)} 秒` :
    t.guard > 0 ? `正面举盾 · ${Math.ceil(t.guard)} 秒` :
    t.rage > 0 ? `T 可震地 · ${Math.ceil(t.rage)} 秒` :
    t.rally > 0 ? `引敌中 · ${Math.ceil(t.rally)} 秒` :
    sonarCount ? `T 可潮推 · 已标记 ${sonarCount} 架 · ${Math.ceil(t.sonar)} 秒` :
    signatureFollowUpReady(state,'b_owl') && t.owlQuarry ? `T 可静羽掠击 · ${Math.ceil(t.owlQuarry.sec)} 秒` :
    t.peacockFan ? `羽屏 ${t.peacockFan.charged.size}/3 · ${Math.ceil(t.peacockFan.sec)} 秒` :
    t.octPull ? `${t.octPull.lead!==undefined?'斜腕交接':'真实拉拢'} ${t.octPull.confirmed.size} 架 · ${Math.ceil(t.octPull.sec)} 秒` :
    t.crabCharge ? t.crabCharge.actor.form==='vehicle'?`左剪开门 · ${Math.ceil(t.crabCharge.sec)} 秒`:`蓄压 ${t.crabCharge.absorbed>=CRAB_SHIELD_CHARGE?3:2} 道 · ${Math.ceil(t.crabCharge.sec)} 秒` :
    t.pteraRail ? `双门风轨 · 飞行人形 T · ${Math.ceil(t.pteraRail.sec)} 秒` :
    t.skyCoil ? `盘云三弧 · ${Math.ceil(t.skyCoil.sec)} 秒` :
    t.spinoOrigin ? `分潮中线 · ${Math.ceil(t.spinoOrigin.sec)} 秒` :
    t.diloPair && dilophosaurusEndpoints(state) ? `双冠连印 · 切人形按 T · ${Math.ceil(t.diloPair.sec)} 秒` :
    t.alloPoint ? `双斧钉点 · ${Math.ceil(t.alloPoint.sec)} 秒` :
    t.raptorPlant ? `横挪后可回切 · ${Math.ceil(t.raptorPlant.sec)} 秒` :
    t.parasaurTune ? (t.parasaurTune.sec > 7.45 ? '号角定音中' : `T 可激发双圈 · ${Math.ceil(t.parasaurTune.sec)} 秒`) :
    t.brachioRail ? `测距轴已锁 · ${Math.ceil(t.brachioRail.sec)} 秒` :
    t.butterflySeed ? `四瓣翼阵 · ${Math.ceil(t.butterflySeed.sec)} 秒` :
    t.mantaWake ? `空泡翼痕 ${Math.min(3,t.mantaWake.meters).toFixed(1)}/3 m · ${Math.ceil(t.mantaWake.sec)} 秒` :
    t.ankyloPoint ? `尾槌埋震 · ${Math.ceil(t.ankyloPoint.sec)} 秒` :
    t.mantisCuts ? `T 可合镰 · ${Math.ceil(t.mantisCuts.sec)} 秒` :
    t.beetleBrace > 0 ? `T 可震道 · ${Math.ceil(t.beetleBrace)} 秒` :
    t.hornetTag ? `降高 2 m 并加速，再按 T 追针 · ${Math.ceil(t.hornetTag.sec)} 秒` :
    t.dragonflyHover > 0 ? `T 可分层截击 · ${Math.ceil(t.dragonflyHover)} 秒` :
    t.centipedeAnchor ? `T 可合鞭 · ${Math.ceil(t.centipedeAnchor.sec)} 秒` :
    t.cobraHood > 0 ? `T 可吐息分流 · ${Math.ceil(t.cobraHood)} 秒` :
    t.craneAnchor ? `剑印已定 · 飞高按 T · ${Math.ceil(t.craneAnchor.sec)} 秒` :
    t.lionCorona > 0 ? `日冕蓄能 · 切人形 T · ${Math.ceil(t.lionCorona)} 秒` :
    t.saberLead ? `T 可错斩 · 起手${t.saberLead.side < 0 ? '左' : '右'} · ${Math.ceil(t.saberLead.sec)} 秒` :
    t.rabbitCounter > 0 ? `T 可飞踢 · ${Math.ceil(t.rabbitCounter)} 秒` :
    t.stagAnchor ? `T 可释放三道极光 · ${Math.ceil(t.stagAnchor.sec)} 秒` :
    signatureFollowUpReady(state, 'b_wolfdog') && t.k9Locks ? `T 可齐射 · 雷达锁定 ${Math.ceil(t.k9Locks.sec)} 秒` :
    t.cheetahMomentum > 0 ? `T 可穿截 · 冲刺惯性 ${Math.ceil(t.cheetahMomentum)} 秒` :
    signatureFollowUpReady(state, 'b_crocodile') && t.crocGrip ? `T 可翻滚 · 锁颚 ${Math.ceil(t.crocGrip.sec)} 秒` :
    signatureFollowUpReady(state, 'b_shark') && t.sharkTrace ? `T 可绞噬 · 追痕 ${Math.ceil(t.sharkTrace.sec)} 秒` : undefined;
  const aliveCount = state.drones.reduce((acc, d) => acc + (d.alive ? 1 : 0), 0);
  const locked = getLockedDrone(state);
  const lockedTargetParts: CombatPartHudSummary[] = locked
    ? COMBAT_PART_ORDER.map((pid) => {
        const p = locked.parts[pid];
        const vis = evaluatePartArmorVisuals('#2b204d', p.degradation01, p.scorchHeat01, 0);
        return {
          partId: pid,
          name: COMBAT_PART_LABELS[pid].name,
          shortLabel: COMBAT_PART_LABELS[pid].shortLabel,
          integrityPct: Math.round((p.integrity / Math.max(1, p.maxIntegrity)) * 100),
          degradation01: p.degradation01,
          noiseStage: p.noiseStage,
          stateLabel: vis.stateLabel,
        };
      })
    : [];
  const lockedTargetAvgDegradation01 =
    lockedTargetParts.length > 0
      ? Number(
          (
            lockedTargetParts.reduce((acc, p) => acc + p.degradation01, 0) /
            lockedTargetParts.length
          ).toFixed(3)
        )
      : 0;

  return {
    active: state.active,
    wave: state.wave,
    aliveCount,
    totalWaveCount: state.totalWaveCount,
    score: state.score,
    kills: state.kills,
    combo: state.combo,
    comboRank: computeCombatRank(state.combo),
    overdrivePct: Math.round(state.overdrive01),
    overdriveReady: state.overdrive01 >= 100,
    guardActive: state.guardTimerSec > 0,
    parryCount: state.parryCount,
    playerShield: Math.round(state.playerShield),
    playerMaxShield: state.playerMaxShield,
    perfectDodges: state.perfectDodges,
    lockedTargetName: locked ? locked.name : null,
    lockedTargetHpPct: locked ? Math.round((locked.hp / Math.max(1, locked.maxHp)) * 100) : 0,
    lockedTargetShieldPct:
      locked && locked.maxShield > 0
        ? Math.round((locked.shield / locked.maxShield) * 100)
        : 0,
    targetFocusPart: state.targetFocusPart,
    lockedTargetParts,
    lockedTargetAvgDegradation01,
    lastDamagedPartLabel: state.lastDamagedPartLabel,
    waveBannerText: state.waveBannerText,
    signatureStatus: status,
    lastCalloutText: state.lastCalloutText,
    lastCalloutAccent: state.lastCalloutAccent,
  };
}

type JellyContactPoint=[number,number,number];
const jellyFinite=(p:readonly JellyContactPoint[])=>p.length>0&&p.every(v=>v.every(Number.isFinite));
/** The neuroring localizes a real approaching bolt in its depth band. No new fire, targeting or armor is modified. */
export function readJellyCurrent(state:CombatArenaState,ring:readonly JellyContactPoint[],yaw:number,reportMiss=true){
  if(!state.active||!jellyFinite(ring)||!Number.isFinite(yaw))return null;
  const center=ring.reduce((p,q)=>p.map((c,i)=>c+q[i]/ring.length) as JellyContactPoint,[0,0,0]);
  // Incoming course aims at the suspended hull below the nerve ring, not an imaginary floor support.
  const sense:JellyContactPoint=[center[0],center[1]-1.35,center[2]];
  const local=(x:number,z:number)=>x*Math.cos(yaw)-z*Math.sin(yaw);
  const choice=state.bolts.flatMap(b=>{
    if(!b.active)return [];
    const v=[b.vx,b.vy,b.vz],d=[b.x-sense[0],b.y-sense[1],b.z-sense[2]];
    const speed2=v.reduce((s,x)=>s+x*x,0),eta=speed2>1e-6?-v.reduce((s,x,i)=>s+x*d[i],0)/speed2:Infinity;
    if(eta<.035||eta>.76||b.maxLifeSec-b.lifeSec<eta||Math.hypot(...d.map((x,i)=>x+v[i]*eta))>1.5)return [];
    const x=local(d[0],d[2]);
    return [{id:b.id,side:Math.abs(x)<.35?0:x<0?-1:1,time:eta,depth:b.y-sense[1]}];
  }).sort((a,b)=>a.time-b.time||a.id-b.id)[0];
  if(choice||reportMiss)signatureCallout(state,choice?'腹环读到'+(choice.side===0?'正前':choice.side<0?'左侧':'右侧')+'来弹 · 可按 V 换层或 T 裁流':'腹环接收 · 当前深度没有靠近来弹','#7be7f7');
  return choice??null;
}
/** Read the native cuff, not a stored world zone. This query has no combat side effect. */
export function jellyCuffHullContacts(state:CombatArenaState,points:readonly JellyContactPoint[],clock:number){
  if(!state.active||!Number.isFinite(clock)||!jellyFinite(points))return [];
  return state.drones.flatMap(d=>{
    if(!d.alive)return [];
    const gap=roundedDroneHullDistance(d,points,clock);
    return gap<=.058?[{id:d.id,gap}]:[];
  }).sort((a,b)=>a.gap-b.gap||a.id-b.id).map(v=>v.id);
}
/** Rendered contact strip points only. Real hull envelope, not a distant area collider, chooses one victim. */
export function resolveJellyDepth(state:CombatArenaState,paths:readonly (readonly JellyContactPoint[])[],
    move:'curtain'|'cradle'|'ladder',clock:number,only?:number,seen?:ReadonlySet<number>){
  if(!state.active||!Number.isFinite(clock)||!paths.length||paths.some(p=>!jellyFinite(p)))return null;
  const mesh=paths.flat(); // Two separately sampled sleeve/strand meshes; no cross-body phantom segment.
  const hit=state.drones.flatMap(d=>{
    if(!d.alive||only!==undefined&&d.id!==only||seen?.has(d.id))return [];
    const dist=roundedDroneHullDistance(d,mesh,clock);
    const target=move==='cradle'?Math.max(1.23,d.baseHeightY-.63):d.baseHeightY+.63;
    return dist<=.058&&(move==='curtain'||move==='cradle'&&d.baseHeightY-target>.011||move==='ladder'&&d.baseHeightY<3.5)?
      [{d,dist,target}]:[];
  }).sort((a,b)=>a.dist-b.dist||a.d.id-b.d.id)[0];
  if(!hit)return null;
  const {d,target}=hit;
  if(move==='curtain'){
    applyDamageToDrone(state,d,69,false,'双帘裁流','hull_core');
  }else{
    d.baseHeightY=target;
    if(move==='cradle')state.overdrive01=Math.min(100,state.overdrive01+18);
    signatureCallout(state,move==='cradle'?'双袖贴近外壳 · 降低一层并蓄能':'流阶接触 · 升高一架，不造成伤害','#7be7f7');
  }
  return d.id;
}
/** Brushing a single existing bolt shortens its life; no absorption, player protection, reflected ray or damage alteration. */
export function brushJellyBolt(state:CombatArenaState,points:readonly JellyContactPoint[],dt:number){
  if(!state.active||!jellyFinite(points)||!Number.isFinite(dt))return null;
  const near=state.bolts.flatMap(b=>{
    const remain=b.maxLifeSec-b.lifeSec;
    if(!b.active||remain<=.37)return [];
    const h=Math.min(clamp(dt,0,.09),remain),a:JellyContactPoint=[b.x,b.y,b.z],c:JellyContactPoint=[b.x+b.vx*h,b.y+b.vy*h,b.z+b.vz*h];
    const distance=Math.min(...points.map(p=>crabJawDistance({x:p[0],y:p[1],z:p[2]},{side:1,lower:a,upper:c})));
    return distance<=.13?[{b,distance}]:[];
  }).sort((a,b)=>a.distance-b.distance||a.b.id-b.b.id)[0];
  if(!near)return null;
  near.b.maxLifeSec=Math.min(near.b.maxLifeSec,near.b.lifeSec+.37);
  signatureCallout(state,'实袖掠过来弹 · 剩余时间缩短，仍能命中','#7be7f7');
  return near.b.id;
}
export function spendJellyLadder(state:CombatArenaState){
  if(!state.active||state.overdrive01<100)return false;
  state.overdrive01=0;return true;
}

type TriPoint=[number,number,number];
const validTri=(p:readonly TriPoint[])=>p.length>0&&p.every(q=>q.every(Number.isFinite));
/** Only the authored named horn/edge/drill vertices count against the real hull envelope. */
export function resolveTriContact(state:CombatArenaState,mesh:readonly TriPoint[],move:'pin'|'brow'|'edge'|'borer'|'pass',
    clock:number,supports:number,param:{beat?:number;prior?:number;target?:number;covered?:number}={}){
  const grounded=move==='pin'||move==='brow'?3:2;
  if(!state.active||!validTri(mesh)||!Number.isFinite(clock)||!Number.isFinite(supports)||supports<grounded||
    (move==='borer'&&param.beat===1&&param.prior===undefined||move==='pass'&&param.covered===undefined))return null;
  const id=move==='borer'&&param.beat===1?param.prior:param.target;
  const chosen=state.drones.flatMap(d=>{
    if(!d.alive||id!==undefined&&d.id!==id)return [];
    const dist=roundedDroneHullDistance(d,mesh,clock);
    return dist<=.064?[{d,dist}]:[];
  }).sort((a,b)=>a.dist-b.dist||a.d.id-b.d.id)[0]?.d;
  if(!chosen)return null;
  if(move==='pin'){
    // Distance is the player choice: nasal tip briefly tightens the orbit radius, not immobilizing or remotely tagging.
    const inner=Math.max(2.18,chosen.orbitRadius-.82);
    if(chosen.orbitRadius>inner){chosen.orbitRadius=inner;signatureCallout(state,'鼻角贴壳 · 缩窄一圈，不停火','#81d9ff');}
  }else if(move==='edge'){
    // Rotate the next route around the moving target's own anchor, not a camera- or caster-centered push.
    chosen.orbitAngle-=.54;signatureCallout(state,'实盾边接触 · 拨转环线','#81d9ff');
  }else if(move==='borer'&&param.beat!==1){
    // First tooth only loosens the active shield; never feed vulnerable part multipliers into shield-only contact.
    const drain=Math.min(37,Math.max(0,chosen.shield));
    chosen.shield-=drain;
    if(drain>0){state.overdrive01=Math.min(100,state.overdrive01+17);chosen.hitFlash01=Math.max(.38,chosen.hitFlash01);}
    signatureCallout(state,drain?'螺牙初齿 · 卸去接触靶的护盾':'螺牙初齿 · 已贴到无盾靶','#81d9ff');
  }else{
    applyDamageToDrone(state,chosen,move==='brow'?75:move==='pass'?105:42,false,
      move==='brow'?'择眉截门':move==='pass'?'承盾交钻':'持续压钻','hull_core',false);
  }
  return chosen.id;
}
/** One actual bolt crossing the panel's visible mesh earns O's own follow-through. No invisible rear/side shield. */
export function catchTriPlate(state:CombatArenaState,mesh:readonly TriPoint[],dt:number,supports:number){
  if(!state.active||supports<2||!Number.isFinite(supports)||!Number.isFinite(dt)||!validTri(mesh))return null;
  let best:{bolt:EnemyPlasmaBolt;dist:number}|null=null;
  for(const b of state.bolts){
    if(!b.active||b.maxLifeSec<=b.lifeSec)continue;
    const h=Math.min(clamp(dt,0,.13),b.maxLifeSec-b.lifeSec),a:TriPoint=[b.x,b.y,b.z],c:TriPoint=[b.x+b.vx*h,b.y+b.vy*h,b.z+b.vz*h];
    let dist=Infinity;
    for(const p of mesh)dist=Math.min(dist,crabJawDistance({x:p[0],y:p[1],z:p[2]},{side:1,lower:a,upper:c}));
    if(dist<=.14&&(!best||dist<best.dist))best={bolt:b,dist};
  }
  if(!best)return null;
  best.bolt.active=false;signatureCallout(state,'左盾实面接住一发','#81d9ff');return best.bolt.id;
}
export function spendTriPass(state:CombatArenaState){
  if(!state.active||state.overdrive01<100)return false;
  state.overdrive01=0;return true;
}

type DragonPoint=[number,number,number];
type DragonTrace={d:CombatDroneEntity;p:DragonPoint;v:DragonPoint};
const dragonTracks=new WeakMap<CombatArenaState,Map<number,DragonTrace>>();
const dragonDrags=new WeakMap<CombatArenaState,Map<number,{drone:CombatDroneEntity;sec:number}>>();
/** Positions sampled on consecutive authoritative steps; legacy drone vx is a desired gap divided by dt. */
export function trackDragonFlights(state:CombatArenaState,dt:number,reset=false){
  if(reset||!state.active){dragonTracks.delete(state);dragonDrags.delete(state);return;}
  if(!Number.isFinite(dt)||dt<=0)return;
  const old=dragonTracks.get(state),next=new Map<number,DragonTrace>();
  for(const d of state.drones)if(d.alive){
    const p:DragonPoint=[d.x,d.y,d.z],prior=old?.get(d.id);
    const q=prior?.d===d?prior.p:p;
    next.set(d.id,{d,p,v:[(p[0]-q[0])/dt,(p[1]-q[1])/dt,(p[2]-q[2])/dt]});
  }
  dragonTracks.set(state,next);
}
/** Read a moving target's current signed crossing, not a guaranteed homing mark. */
export function readDragonCrossing(state:CombatArenaState,origin:DragonPoint,yaw:number,seen:ReadonlySet<number>){
  if(!state.active||![...origin,yaw].every(Number.isFinite))return null;
  const nx=Math.sin(yaw),nz=Math.cos(yaw);
  const choice=state.drones.flatMap(d=>{
    if(!d.alive||seen.has(d.id))return [];
    const v=dragonTracks.get(state)?.get(d.id)?.v;if(!v)return [];
    const x=d.x-origin[0],z=d.z-origin[2],forward=x*nx+z*nz,along=v[0]*nx+v[2]*nz;
    if(Math.abs(along)<.22)return [];
    const t=(4.6-forward)/along,lateral=(x+v[0]*t)*nz-(z+v[2]*t)*nx,uy=d.y+v[1]*t-origin[1];
    return t>=.19&&t<=1.48&&Math.abs(lateral)<=4.10&&Math.abs(uy)<2.25?[{id:d.id,t,side:(lateral<0?-1:1) as -1|1,forward:4.6}]:[];
  }).sort((a,b)=>a.t-b.t||a.id-b.id)[0];
  if(!choice)return null;
  signatureCallout(state,`复眼测得：${choice.side<0?'左':'右'}穿过截线 · 约 ${Math.round(choice.t*1000)}ms`,'#7de8fb');
  return choice;
}
export function resolveDragonContact(state:CombatArenaState,points:readonly DragonPoint[],kind:'basket'|'lance'|'lock',
    time:number,ownSpeed:number,stage=0,prior?:number,only?:number){
  if(!state.active||!Number.isFinite(time)||!Number.isFinite(ownSpeed)||points.length===0||
     kind==='basket'&&Math.abs(ownSpeed)>3.4||kind==='lock'&&stage===1&&prior===undefined)return null;
  const required=kind==='lock'&&stage===1?prior:only;
  const d=state.drones.flatMap(d=>{
    if(!d.alive||required!==undefined&&d.id!==required)return [];
    const dist=roundedDroneHullDistance(d,points,time);
    return dist<=.061?[{d,dist}]:[];
  }).sort((a,b)=>a.dist-b.dist||a.d.id-b.d.id)[0]?.d;
  if(!d)return null;
  const v=dragonTracks.get(state)?.get(d.id)?.v;const dx=v?.[0]??0,dz=v?.[2]??0,speed=Math.hypot(dx,dz);
  if(kind==='basket'){
    applyDamageToDrone(state,d,69,false,'六足迎截','hull_core',false);
  }else if(kind==='lance'||stage===0){
    if(speed>=.22){
      // A real contact buys a temporary reduced crossing speed, not altered visor or hidden lock-on.
      const map=dragonDrags.get(state)??new Map();
      map.set(d.id,{drone:d,sec:kind==='lock'?.73:.52});dragonDrags.set(state,map);
      d.hitFlash01=Math.max(d.hitFlash01,.36);
      if(kind==='lance')state.overdrive01=Math.min(100,state.overdrive01+18);
      signatureCallout(state,kind==='lance'?'右针贴身 · 暂缓横渡':'第一段贴针 · 要再碰同一目标','#7de8fb');
    }else if(kind==='lock')return null;
  }else{
    applyDamageToDrone(state,d,91,false,'渐深卡针','hull_core',false);
  }
  return d.id;
}
/** X grants a measured vane rebound to its own actor. U only slows and softens a touched bolt. */
export function resolveDragonVane(state:CombatArenaState,vertices:readonly DragonPoint[],dt:number,mode:'vane'|'guard'){
  if(!state.active||!Number.isFinite(dt)||vertices.length===0)return null;
  let winner:{b:EnemyPlasmaBolt;distance:number}|undefined;
  for(const b of state.bolts){
    if(!b.active||b.maxLifeSec<=b.lifeSec||!Number.isFinite(b.vx+b.vy+b.vz))continue;
    const h=Math.min(clamp(dt,0,.12),b.maxLifeSec-b.lifeSec),a:DragonPoint=[b.x,b.y,b.z],c:DragonPoint=[b.x+b.vx*h,b.y+b.vy*h,b.z+b.vz*h];
    let distance=Infinity;
    for(const p of vertices){
      if(p.every(Number.isFinite))distance=Math.min(distance,crabJawDistance({x:p[0],y:p[1],z:p[2]},{side:1,lower:a,upper:c}));
    }
    if(distance<=.14&&(!winner||distance<winner.distance))winner={b,distance};
  }
  if(!winner)return null;
  const {b}=winner;
  if(mode==='guard'){b.vx*=.59;b.vy*=.59;b.vz*=.59;b.damage*=.58;}
  signatureCallout(state,mode==='vane'?'偏镜擦弹 · 向实弹侧线弹开；来弹不变':'左镜咬角 · 仅减缓擦盾的一发','#7de8fb');
  return b.id;
}
export function spendDragonLock(state:CombatArenaState){
  if(!state.active||state.overdrive01<100)return false;
  state.overdrive01=0;return true;
}

type CrocPoint=[number,number,number];
type CrocFaces={upper:readonly CrocPoint[];lower:readonly CrocPoint[];mace:readonly CrocPoint[];shoulder:readonly CrocPoint[]};
type CrocCarry={d:CombatDroneEntity;until:number;p:CrocPoint;side:-1|1};
type CrocTrace={d:CombatDroneEntity;point:CrocPoint;velocity:CrocPoint};
type CrocNative={carry?:CrocCarry;sample:Map<number,CrocTrace>;clamps:Map<number,{d:CombatDroneEntity;until:number;lateral:number;rx:number;rz:number}>};
const crocNative=new WeakMap<CombatArenaState,CrocNative>();
export function trackCrocTraffic(arena:CombatArenaState,dt:number,reset=false){
  if(reset||!arena.active){crocNative.delete(arena);return;}
  if(!Number.isFinite(dt)||dt<=0)return;
  const world:CrocNative=crocNative.get(arena)??{sample:new Map<number,CrocTrace>(),clamps:new Map()};
  const next=new Map<number,CrocTrace>();
  for(const d of arena.drones)if(d.alive){
    const old=world.sample.get(d.id),point:CrocPoint=[d.x,d.y,d.z],base=old?.d===d?old.point:point;
    next.set(d.id,{d,point,velocity:[(d.x-base[0])/dt,(d.y-base[1])/dt,(d.z-base[2])/dt]});
  }
  for(const [id,e] of world.clamps)if(next.get(id)?.d!==e.d)world.clamps.delete(id);
  if(world.carry&&next.get(world.carry.d.id)?.d!==world.carry.d)world.carry=undefined;
  world.sample=next;crocNative.set(arena,world);
}
export function crocNativeGrip(arena:CombatArenaState,time:number){
  const g=crocNative.get(arena)?.carry;
  return g&&arena.active&&Number.isFinite(time)&&g.until>time&&g.d.alive&&arena.drones.includes(g.d)?g:undefined;
}
export function releaseCrocGrip(arena:CombatArenaState,callout=false){
  const world=crocNative.get(arena);
  if(world?.carry){
    world.carry=undefined;
    if(callout)signatureCallout(arena,'退颚让巷 · 主动松开，不免伤','#88ebc3');
  }
}
export function recheckCrocGrip(arena:CombatArenaState,faces:CrocFaces,time:number){
  const g=crocNativeGrip(arena,time);if(!g)return false;
  if(roundedDroneHullDistance(g.d,faces.lower,time)>.33||
     roundedDroneHullDistance(g.d,faces.upper,time)>.38){
    releaseCrocGrip(arena);signatureCallout(arena,'敌机已离开真实颚口 · 锁颚丢失','#e5d4b1');return false;
  }
  return true;
}
export function spendCrocVise(arena:CombatArenaState){
  if(!arena.active||arena.overdrive01<100)return false;
  arena.overdrive01=0;return true;
}
export function resolveCrocNative(arena:CombatArenaState,faces:CrocFaces,move:'snare'|'press'|'gauntlet'|'mace'|'vise',
  time:number,stance:{count:number;planted:readonly (boolean|undefined)[]},side:-1|1,actor:{x:number;z:number;yaw:number},
  beat=0,first?:number,locked?:number){
  if(!arena.active||![time,actor.x,actor.z,actor.yaw].every(Number.isFinite))return null;
  const world=crocNative.get(arena);
  if(!world)return null;
  const beast=move==='snare'||move==='press',held=crocNativeGrip(arena,time);
  const flank=side<0?0:1;
  if(beast?stance.count<3:stance.count<2)return null;
  if(move==='press'&&(!held||!stance.planted[flank]||!stance.planted[3-flank]))return null;
  if(move==='vise'&&beat===1&&first===undefined)return null;
  const left=move==='mace'||move==='vise'&&beat===0;
  const nx=Math.sin(actor.yaw),nz=Math.cos(actor.yaw),rx=nz,rz=-nx;
  const ds=arena.drones.flatMap(d=>{
    if(!d.alive||move==='press'&&d!==held?.d||locked!==undefined&&locked!==d.id||move==='vise'&&beat===1&&first===d.id)return [];
    const x=d.x-actor.x,z=d.z-actor.z,forward=x*nx+z*nz,lateral=x*rx+z*rz;
    if(move==='snare'&&(forward<1.42||Math.abs(lateral)>1.34||d.y>2.30))return [];
    const velocity=world.sample.get(d.id)?.velocity;
    // The mace is a retreat catcher, not another bolt deflector / generic side shield.
    if(move==='mace'&&(!velocity||velocity[0]*nx+velocity[2]*nz<.14||lateral>-.25))return [];
    const dist=left?roundedDroneHullDistance(d,faces.mace,time):roundedDroneHullDistance(d,faces.lower,time);
    if(dist>.072)return [];
    if(!left&&roundedDroneHullDistance(d,faces.upper,time)>(move==='gauntlet'?.23:.145))return [];
    return [{d,dist,lateral,velocity}];
  }).sort((a,b)=>a.dist-b.dist||a.d.id-b.d.id)[0];
  if(!ds){
    if(move==='press')releaseCrocGrip(arena);
    return null;
  }
  const {d,lateral,velocity}=ds;
  if(move==='snare'){
    world.carry={d,until:time+2.55,p:[d.x,d.y,d.z],side};
    d.hitFlash01=Math.max(d.hitFlash01,.42);
    signatureCallout(arena,'内巷低机 · 颚口确实咬到。选侧 T 或 V 松颚','#88ebc3');
  }else if(move==='press'){
    releaseCrocGrip(arena);
    applyDamageToDrone(arena,d,78,false,'错足拖摔','hull_core',false);
    if(d.alive)arena.signatureTactics.impulses.set(d.id,{x:rx*side*3.1,z:rz*side*3.1,sec:.53});
  }else if(left){
    d.orbitAngle=clamp(d.orbitAngle-Math.sign(-lateral||1)*.78,-7,7);
    d.orbitRadius=clamp(d.orbitRadius+.64,-6,16);d.hitFlash01=.36;
    signatureCallout(arena,move==='mace'?'尾锤截住退路 · 逼离左巷，不扣血盾':'交钳左锤 · 路口已拨开；右颚另找一架','#88ebc3');
  }else if(move==='gauntlet'){
    // A lodged jaw briefly blocks the target's world-side passage without stopping advance or fire.
    // This is not the simultaneous front/side velocity reduction used by the flying interceptor.
    if(!velocity||Math.abs(velocity[0]*rx+velocity[2]*rz)<.16)return null;
    world.clamps.set(d.id,{d,until:time+.62,lateral:d.x*rx+d.z*rz,rx,rz});
    arena.overdrive01=clamp(arena.overdrive01+23,0,100);
    d.hitFlash01=.45;
    signatureCallout(arena,'右颚落楔 · 暂卡横向，不停纵进或开火','#88ebc3');
  }else{
    applyDamageToDrone(arena,d,96,false,'交钳右颚','hull_core',false);
  }
  return d.id;
}
export function catchCrocShoulder(arena:CombatArenaState,vertices:readonly CrocPoint[],dt:number,feet:number){
  if(!arena.active||feet<2||!Number.isFinite(dt)||!vertices.length)return null;
  for(const b of arena.bolts){
    if(!b.active||b.lifeSec>=b.maxLifeSec)continue;
    const h=Math.min(clamp(dt,0,.13),b.maxLifeSec-b.lifeSec),a:CrocPoint=[b.x,b.y,b.z],z:CrocPoint=[b.x+b.vx*h,b.y+b.vy*h,b.z+b.vz*h];
    if(vertices.some(p=>p.every(Number.isFinite)&&crabJawDistance({x:p[0],y:p[1],z:p[2]},{side:-1,lower:a,upper:z})<=.15)){
      signatureCallout(arena,'偏肩实碰 · 压回本侧支撑；原弹不改、没有减伤','#88ebc3');
      return b.id;
    }
  }
  return null;
}

export type OptimusPacket={p:OpPoint;v:OpPoint;remaining:number};
/** The muzzle and visible projectile share a swept game hit volume. */
export function makeOptimusPacket(origin:OpPoint,axis:OpPoint):OptimusPacket|null{
  if(!origin.every(Number.isFinite)||!axis.every(Number.isFinite))return null;
  const length=Math.hypot(...axis);
  if(length<.98||length>1.02)return null;
  return {p:[...origin],v:axis.map(x=>x*38) as OpPoint,remaining:.65};
}
export function stepOptimusPacket(state:CombatArenaState,p:OptimusPacket,dt:number){
  return stepDuoProjectile(state,p,dt,74,'离子炮击',.34);
}
export function spendDuoFinisher(state:CombatArenaState){
  if(!state.active||state.duoTrial?.result||state.overdrive01<100)return false;
  state.overdrive01=0;return true;
}

/** Both samples use authored attack volumes, independent of decorative mesh density. */
export type DuoCombatActor={x:number;y:number;z:number;yaw:number;form:'vehicle'|'robot'|'beast'};
function duoLocal(a:DuoCombatActor,d:CombatDroneEntity){
  const dx=d.x-a.x,dz=d.z-a.z;
  return {forward:dx*Math.sin(a.yaw)+dz*Math.cos(a.yaw),side:dx*Math.cos(a.yaw)-dz*Math.sin(a.yaw),height:d.y-a.y};
}
function validDuoActor(a:DuoCombatActor){return [a.x,a.y,a.z,a.yaw].every(Number.isFinite);}
function duoDamage(state:CombatArenaState,targets:CombatDroneEntity[],damage:number,label:string,finisher=false){
  if(state.duoTrial?.result)return [];
  const energy=state.overdrive01,ids:number[]=[];
  for(const d of targets){
    if(!d.alive)continue;
    applyDamageToDrone(state,d,damage,false,label,'hull_core',true);ids.push(d.id);
  }
  // A finisher cannot pay for itself. Normal attacks and web captures build the meter.
  if(finisher)state.overdrive01=energy;
  if(!ids.length)signatureCallout(state,`${label} · 未命中`,'#cbd5e1');
  return ids;
}
export function resolveOptimusStrike(state:CombatArenaState,move:'backhand'|'screen'|'clearance'|'settle'|'carry',
    actor:DuoCombatActor,beat=0):number[]{
  if(!state.active||!validDuoActor(actor)||!Number.isInteger(beat)||beat<0)return [];
  const finisher=move==='clearance',slam=move==='settle',car=actor.form==='vehicle';
  if(beat>=(finisher||slam||move==='carry'?1:move==='screen'?2:3))return [];
  const targets=state.drones.filter(d=>{
    if(!d.alive)return false;
    const p=duoLocal(actor,d),r=d.radius*.65;
    if(p.height<-r||p.height>8+r)return false;
    if(slam)return Math.hypot(p.side,p.forward)<=5+r;
    const reach=finisher?18:move==='screen'?7.4:car?6.2:6.8;
    const width=finisher?3.1:move==='screen'?4.6:car?2.4:4.0;
    return p.forward>=-r&&p.forward<=reach+r&&Math.abs(p.side)<=width+r;
  }).sort((a,b)=>Math.hypot(a.x-actor.x,a.z-actor.z)-Math.hypot(b.x-actor.x,b.z-actor.z)).slice(0,finisher?5:3);
  const damage=finisher?245:slam?80:move==='screen'?(beat===0?78:92):move==='carry'?60:[38,46,68][beat];
  const label=finisher?'矩阵终结':slam?'重装震地':move==='screen'?'破甲横扫':move==='carry'?'重装冲撞':car?'车头连撞':`能量剑·第${beat+1}击`;
  const ids=duoDamage(state,targets,damage,label,finisher);
  if(move==='screen'||slam)for(const id of ids)state.signatureTactics.impulses.set(id,{x:Math.sin(actor.yaw)*5,z:Math.cos(actor.yaw)*5,sec:.24});
  return ids;
}

function stepDuoProjectile(state:CombatArenaState,p:OptimusPacket,dt:number,damage:number,label:string,radius:number){
  if(p.remaining<=0||!Number.isFinite(dt)||dt<=0||![...p.p,...p.v,p.remaining].every(Number.isFinite))return null;
  const h=Math.min(dt,.12,p.remaining),len2=p.v.reduce((s,n)=>s+n*n,0);
  let hit:{d:CombatDroneEntity;t:number}|null=null;
  if(state.active&&!state.duoTrial?.result&&len2>0)for(const d of state.drones){
    if(!d.alive)continue;
    const dx=d.x-p.p[0],dy=d.y-p.p[1],dz=d.z-p.p[2];
    const t=clamp((dx*p.v[0]+dy*p.v[1]+dz*p.v[2])/len2,0,h);
    if(Math.hypot(dx-p.v[0]*t,dy-p.v[1]*t,dz-p.v[2]*t)<=d.radius*.85+radius&&(!hit||t<hit.t))hit={d,t};
  }
  for(let k=0;k<3;k++)p.p[k]+=p.v[k]*(hit?.t??h);
  p.remaining=hit?0:p.remaining-h;
  if(hit){applyDamageToDrone(state,hit.d,damage,false,label,'crest_visor',false);return hit.d.id;}
  return null;
}

export function beeShotIntersectsHull(a:BeePoint,b:BeePoint,h:readonly BeeHull[]){
  if(!a.every(Number.isFinite)||!b.every(Number.isFinite))return false;
  return h.some(zone=>{
    let enter=0,leave=1;
    for(let i=0;i<3;i++){
      const min=zone.min[i]-.055,max=zone.max[i]+.055,v=b[i]-a[i];
      if(!(Number.isFinite(min)&&Number.isFinite(max)&&min<=max))return false;
      if(Math.abs(v)<1e-7){if(a[i]<min||a[i]>max)return false;continue;}
      const x=(min-a[i])/v,y=(max-a[i])/v;enter=Math.max(enter,Math.min(x,y));leave=Math.min(leave,Math.max(x,y));
      if(enter>leave)return false;
    }
    return true;
  });
}
const beeFlight=new WeakMap<CombatArenaState,Map<number,{d:CombatDroneEntity;age:number}>>();
export function clearBeeLift(a:CombatArenaState){beeFlight.delete(a);}
export function beeMitts(a:CombatArenaState,kind:'jab'|'cross'|'rise',mesh:readonly BeePoint[],grounded:number,clock:number,
  p:{x:number;z:number;yaw:number},hand:-1|1){
  if(!a.active||!Number.isFinite(grounded)||grounded<2||!Number.isFinite(clock+p.x+p.z+p.yaw)||!mesh.length||Math.abs(hand)!==1)return null;
  const co=Math.cos(p.yaw),sn=Math.sin(p.yaw);
  const found=a.drones.flatMap(d=>{
    if(!d.alive)return[];
    const x=d.x-p.x,z=d.z-p.z,lat=x*co-z*sn,fwd=x*sn+z*co;
    if(fwd<.25||fwd>3.65||Math.abs(lat)>2.65)return[];
    const distance=roundedDroneHullDistance(d,mesh,clock);
    return distance<=.060?[{d,distance}]:[];
  }).sort((x,y)=>x.distance-y.distance||x.d.id-y.d.id)[0];
  if(!found)return null;
  const d=found.d;
  if(kind==='jab'){
    // The player springs out on their own feet. Nothing about the contacted drone or existing fire changes.
    a.overdrive01=clamp(a.overdrive01+12,0,100);
    signatureCallout(a,'首手测到真距离 · 本机可回弹，原敌机照常出手','#ffe27a');
  }else{
    applyDamageToDrone(a,d,kind==='rise'?58:68,false,kind==='rise'?'实拳上勾':'后手交叉拳','hull_core',false);
    if(kind==='rise'&&d.alive){
      const launches=beeFlight.get(a)??new Map<number,{d:CombatDroneEntity;age:number}>();
      launches.set(d.id,{d,age:0});beeFlight.set(a,launches);
      signatureCallout(a,'起身上勾 · 实中此机才短暂离开原高度','#ffe27a');
    }
  }
  return d.id;
}
export type BeeShot={origin:BeePoint;p:BeePoint;velocity:BeePoint;remaining:number};
export function emitBeeNeedle(muzzle:{origin:BeePoint;axis:BeePoint}):BeeShot|null{
  if(!muzzle.origin.every(Number.isFinite)||!muzzle.axis.every(Number.isFinite)||Math.abs(Math.hypot(...muzzle.axis)-1)>.02)return null;
  return{origin:[...muzzle.origin],p:[...muzzle.origin],velocity:muzzle.axis.map(q=>q*29) as BeePoint,remaining:.255};
}
export function updateBeeNeedle(a:CombatArenaState,q:BeeShot,dt:number,clock:number){
  if(!a.active||!Number.isFinite(dt+clock)||dt<=0||q.remaining<=0)return null;
  const h=Math.min(q.remaining,clamp(dt,0,.12));
  for(let i=0;i<=Math.max(1,Math.ceil(h*29/.10));i++){
    const t=h*i/Math.max(1,Math.ceil(h*29/.10)),point=q.p.map((x,k)=>x+q.velocity[k]*t) as BeePoint;
    for(const d of a.drones){
      if(!d.alive||roundedDroneHullDistance(d,[point],clock+t)>.075)continue;
      q.remaining=0;q.p=point;
      if(d.shield>0){d.shield=Math.max(0,d.shield-23);d.hitFlash01=.55;a.overdrive01=clamp(a.overdrive01+17,0,100);
        signatureCallout(a,'左腕短针真实贴壳 · 只蚀护盾','#ffe27a');return d.id;}
      return null; // The hardware still blocks the short round, but unshielded hull gives no reward or HP damage.
    }
  }
  q.p=q.p.map((x,i)=>x+q.velocity[i]*h) as BeePoint;q.remaining-=h;return null;
}
export function spendBeeRise(a:CombatArenaState){
  if(!a.active||a.overdrive01<100)return false;
  a.overdrive01=0;return true;
}

const superionColumnLocks=new WeakMap<CombatArenaState,Map<number,{d:CombatDroneEntity;altitude:number;left:number}>>();
const superionBoltDelays=new WeakMap<CombatArenaState,WeakMap<EnemyPlasmaBolt,{left:number}>>();
export function clearSuperionEffects(a:CombatArenaState){superionColumnLocks.delete(a);superionBoltDelays.delete(a);}
/** Native Superion effects use the actual sampled model, never the fallback Superion cone. */
export function resolveSuperionVector(state:CombatArenaState,move:'pass'|'pincer',points:readonly [number,number,number][],clock:number,speed:number,trim=0){
  if(!state.active||!Number.isFinite(clock+speed)||(move==='pass'&&speed<4.8)||points.length<3)return null;
  const candidate=state.drones.filter(d=>d.alive).map(d=>({d,gap:roundedDroneHullDistance(d,points,clock)}))
    .filter(o=>o.gap<=.060).sort((a,b)=>a.gap-b.gap||a.d.id-b.d.id)[0]?.d;
  if(!candidate)return null;
  if(move==='pass'){
    applyDamageToDrone(state,candidate,78,false,'压高交会','hull_core',false);
  }else{
    // Trim selects which neighboring flight layer the touched aircraft must briefly occupy.
    // Its own original track resumes after the timer; allies, fire, HP and course are untouched.
    const altitude=clamp(candidate.y+(trim?1.34:-1.24),1.8,12.3);
    if(Math.abs(candidate.y-altitude)<.08)return null;
    const holds=superionColumnLocks.get(state)??new Map<number,{d:CombatDroneEntity;altitude:number;left:number}>();
    holds.set(candidate.id,{d:candidate,altitude,left:.96});superionColumnLocks.set(state,holds);
    signatureCallout(state,trim?'交汇让层 · 实翼接触，只送这一架升层':'交汇让层 · 实翼接触，只压这一架降层','#86e9ff');
  }
  return candidate.id;
}
export function tapSuperionCanard(state:CombatArenaState,points:readonly [number,number,number][],dt:number){
  if(!state.active||!Number.isFinite(dt)||dt<=0||points.length<3)return null;
  const h=clamp(dt,0,.10);
  const delays=superionBoltDelays.get(state)??new WeakMap<EnemyPlasmaBolt,{left:number}>();
  superionBoltDelays.set(state,delays);
  for(const bolt of state.bolts){
    if(!bolt.active||delays.has(bolt))continue;
    const low:[number,number,number]=[bolt.x,bolt.y,bolt.z];
    const high:[number,number,number]=[bolt.x+bolt.vx*h,bolt.y+bolt.vy*h,bolt.z+bolt.vz*h];
    if(!points.some(p=>p.every(Number.isFinite)&&crabJawDistance({x:p[0],y:p[1],z:p[2]},{side:1,lower:low,upper:high})<=.126))continue;
    // Defer its travel for the short genuine contact frame without erasing its original fire or damage.
    delays.set(bolt,{left:.095});
    state.overdrive01=clamp(state.overdrive01+13,0,100);
    signatureCallout(state,'单翼压线 · 实体擦过，来弹延后而非消失','#86e9ff');
    return bolt.id;
  }
  return null;
}
export type SuperionPulse={p:[number,number,number];v:[number,number,number];life:number};
export function launchSuperionPulse(g:{origin:[number,number,number];axis:[number,number,number]}):SuperionPulse|null{
  if(!g.origin.every(Number.isFinite)||!g.axis.every(Number.isFinite)||Math.abs(Math.hypot(...g.axis)-1)>.01)return null;
  return {p:[...g.origin],v:g.axis.map(x=>x*23) as SuperionPulse['v'],life:.38};
}
export function advanceSuperionPulse(state:CombatArenaState,q:SuperionPulse,dt:number,clock:number){
  if(!state.active||q.life<=0||!Number.isFinite(dt+clock)||dt<=0)return null;
  const t=Math.min(q.life,dt,.10),n=Math.max(1,Math.ceil(t*23/.09));
  for(let i=0;i<=n;i++){
    const u=t*i/n,v=q.p.map((x,k)=>x+q.v[k]*u) as SuperionPulse['p'];
    const d=state.drones.find(d=>d.alive&&roundedDroneHullDistance(d,[v],clock+u)<=.05);
    if(d){
      q.p=v;q.life=0;
      if(Math.abs(d.vy)<.06)return null;
      // The pod briefly arrests vertical correction by changing its deliberate height target to the actual current elevation.
      // It does not steer laterally or touch shields, weapon cooldown or HP.
      const holds=superionColumnLocks.get(state)??new Map<number,{d:CombatDroneEntity;altitude:number;left:number}>();
      holds.set(d.id,{d,altitude:d.y,left:.68});superionColumnLocks.set(state,holds);
      state.overdrive01=clamp(state.overdrive01+17,0,100);
      signatureCallout(state,'脉冲截住高度修正 · 不转向、不扣甲','#86e9ff');
      return d.id;
    }
  }
  q.p=q.p.map((x,i)=>x+q.v[i]*t) as SuperionPulse['p'];q.life-=t;
  return null;
}
export function spendSuperionVector(state:CombatArenaState){
  if(!state.active||state.overdrive01<100)return false;
  state.overdrive01=0;return true;
}

/** Devastator contacts are on the composed bucket/crane/drum, not on the old charge cone. */
export function resolveDevastatorTool(state:CombatArenaState,move:'chisel'|'lever'|'press'|'roller',
 points:readonly [number,number,number][],clock:number,bearing:number,link:number,supports:number){
 if(!state.active||!Number.isFinite(clock+bearing+link+supports)||supports<2||points.length<3)return null;
 const selection=state.drones.flatMap(d=>{
   if(!d.alive)return [];
   const gap=roundedDroneHullDistance(d,points,clock);
   return gap<=.041?[{d,gap}]:[];
 }).sort((a,b)=>a.gap-b.gap||a.d.id-b.d.id)[0];
 if(!selection)return null;
 const d=selection.d;
 if(move==='chisel'){
   // This contacts the real lip under load; the enemy keeps HP/shield and its normal motion.
   state.overdrive01=clamp(state.overdrive01+12,0,100);
   signatureCallout(state,'斗唇吃劲 · 实体承载回路增加工压','#aff472');
 }else if(move==='lever'){
   applyDamageToDrone(state,d,39,false,'吊臂抵梁','hull_core',false);
 }else if(move==='press'){
   const load=clamp(bearing,0,1);
   applyDamageToDrone(state,d,Math.round((link?46:38)+load*(link?31:47)),false,load>.68?'满压实斗':'实斗压实','hull_core',false);
 }else{
   // A local roller pass, not a second general attack or mythical ground shock.
   applyDamageToDrone(state,d,67,false,'滚筒压铠','right_wing',false);
 }
 return d.id;
}
export function spendDevastatorRoller(state:CombatArenaState){
 if(!state.active||state.overdrive01<100)return false;
 state.overdrive01=0;return true;
}

/** Grimlock calls out exactly one drone already charging. The original AI still
 * aims and fires; a sooner shot is a liability, not a mark or free guard. */
export function resolveGrimChallenge(state:CombatArenaState,o:GrimPoint,yaw:number,supports:number){
 if(!state.active||supports!==2||!o.every(Number.isFinite)||!Number.isFinite(yaw))return null;
 const front=[Math.sin(yaw),Math.cos(yaw)];
 const c=state.drones.flatMap(d=>{
  const x=d.x-o[0],z=d.z-o[2],range=Math.hypot(x,z),bearing=(x*front[0]+z*front[1])/Math.max(.01,range);
  return d.alive&&d.telegraph01>.07&&d.fireCooldownSec>=.40&&d.fireCooldownSec<=.66&&range>=.55&&range<=6.7&&
   Math.abs(d.y-o[1])<2.5&&bearing>.70?[{d,bearing}]:[];
 }).sort((a,b)=>b.bearing-a.bearing||a.d.fireCooldownSec-b.d.fireCooldownSec||a.d.id-b.d.id)[0];
 if(!c)return null;
 c.d.fireCooldownSec=.34;
 signatureCallout(state,'叫阵成功 · 该机提前开火；现在可以横撤','#ffae62');
 return c.d.id;
}
export function resolveGrimMesh(state:CombatArenaState,move:'counterweight'|'crush'|'pincer',form:GrimForm,
 groups:readonly GrimPoint[][],clock:number,supports:number){
 if(!state.active||supports!==2||!Number.isFinite(clock))return null;
 const used=move==='pincer'?[0,2]:move==='crush'&&form==='beast'?[0,1]:[2],
  limit=move==='pincer'?.095:.058;
 if(used.some(i=>!groups[i]?.length))return null;
 const selection=state.drones.flatMap(d=>{
  if(!d.alive)return [];
  const gaps=used.map(i=>roundedDroneHullDistance(d,groups[i],clock)),closest=Math.min(...gaps);
  return closest<=limit&&(move!=='pincer'||Math.max(...gaps)<=.13)?[{d,gap:closest}]:[];
 }).sort((a,b)=>a.gap-b.gap||a.d.id-b.d.id)[0];
 if(!selection)return null;
 if(move==='counterweight'){
  // The actual flank contact gives Grimlock a second pivot step. The target
  // is not pushed, marked, stunned or worn (receipt is consumed by the root).
  state.overdrive01=clamp(state.overdrive01+14,0,100);
  signatureCallout(state,'借尾转身 · 这次实接触让钢锁完成第二步掉头','#ffae62');
 }else{
  applyDamageToDrone(state,selection.d,move==='pincer'?96:form==='beast'?71:64,false,
   move==='pincer'?'双臂合压':form==='beast'?'实颚重击':'尾钳重击','hull_core',false);
 }
 return selection.d.id;
}
export type GrimBreath={p:GrimPoint;v:GrimPoint;life:number};
export function launchGrimBreath(muzzle:{origin:GrimPoint;axis:GrimPoint}):GrimBreath|null{
 if(!muzzle.origin.every(Number.isFinite)||!muzzle.axis.every(Number.isFinite)||Math.abs(Math.hypot(...muzzle.axis)-1)>.01)return null;
 return {p:[...muzzle.origin],v:muzzle.axis.map(x=>12.9*x) as GrimPoint,life:.38};
}
export function advanceGrimBreath(state:CombatArenaState,q:GrimBreath,dt:number,clock:number){
 if(!state.active||q.life<=0||dt<=0||!Number.isFinite(dt+clock))return null;
 const t=Math.min(dt,q.life,.14),count=Math.max(1,Math.ceil(t*12.9/.08));
 for(let i=0;i<=count;i++){
  const h=t*i/count,p=q.p.map((x,k)=>x+q.v[k]*h) as GrimPoint;
  const d=state.drones.find(d=>d.alive&&roundedDroneHullDistance(d,[p],clock+h)<=.047);
  if(!d)continue;
  q.p=p;q.life=0;
  // This low-speed finite pulse works only on exposed plating: an intact
  // shield dissipates it. It can never pass a shield or ride a target mark.
  if(d.shield>0)return null;
  applyDamageToDrone(state,d,28,false,'短喷灼甲','hull_core',false);
  return d.id;
 }
 q.p=q.p.map((x,k)=>x+q.v[k]*t) as GrimPoint;q.life-=t;
 return null;
}

export type SilkCue={id:number;side:-1|1;time:number;point:SilkPoint};
export type SpiderCombatWeb={x:number;y:number;z:number;yaw:number;halfWidth:number;halfDepth:number;born:number;end:number;captured:Set<number>};
export function placeSpiderCombatWeb(actor:DuoCombatActor,clock:number,wide=true):SpiderCombatWeb|null{
  if(!validDuoActor(actor)||!Number.isFinite(clock))return null;
  return {x:actor.x+Math.sin(actor.yaw)*6,y:actor.y,z:actor.z+Math.cos(actor.yaw)*6,yaw:actor.yaw,
    halfWidth:wide?3.7:2.5,halfDepth:wide?3.5:5,born:clock,end:clock+6,captured:new Set()};
}
/** Reapply a short control while inside the visible net, damage/energy only on first entry. */
export function stepSpiderCombatWeb(state:CombatArenaState,web:SpiderCombatWeb,clock:number):number[]{
  if(!state.active||state.duoTrial?.result||!Number.isFinite(clock)||clock<web.born||clock>=web.end)return [];
  const captured:number[]=[];
  for(const d of state.drones){
    if(!d.alive)continue;
    const p=duoLocal({...web,form:'beast'},d);
    if(Math.abs(p.side)>web.halfWidth+d.radius*.5||Math.abs(p.forward)>web.halfDepth+d.radius*.5||p.height<0||p.height>6.8)continue;
    state.signatureControl.set(d.id,{kind:'web',sec:.45});
    if(!web.captured.has(d.id)){
      web.captured.add(d.id);captured.push(d.id);
      applyDamageToDrone(state,d,24,false,'蛛网束缚','left_wing',false);
    }
  }
  if(captured.length)signatureCallout(state,`蛛网束缚 ${captured.length} 机 · 移速降低 75%`,'#deb4ff');
  return captured;
}
export function makeSilkBolt(origin:SilkPoint,axis:SilkPoint):OptimusPacket|null{
  const shot=makeOptimusPacket(origin,axis);
  return shot?{...shot,v:axis.map(x=>x*30) as SilkPoint,remaining:.70}:null;
}
export function stepSilkBolt(state:CombatArenaState,shot:OptimusPacket,dt:number){
  const id=stepDuoProjectile(state,shot,dt,52,'穿甲蛛丝',.32);
  if(id!==null)state.signatureControl.set(id,{kind:'web',sec:1.25});
  return id;
}
export function resolveSpiderStrike(state:CombatArenaState,move:'rake'|'nip'|'feel'|'flatten',actor:DuoCombatActor,beat=0):number[]{
  if(!state.active||!validDuoActor(actor)||!Number.isInteger(beat)||beat<0)return [];
  const finisher=move==='nip',slam=move==='flatten';
  if(beat>=(finisher?3:move==='rake'?2:1))return [];
  const targets=state.drones.filter(d=>{
    if(!d.alive)return false;
    const p=duoLocal(actor,d),r=d.radius*.55;
    if(p.height<-r||p.height>6.8+r)return false;
    if(slam)return Math.hypot(p.forward,p.side)<=5.4+r;
    return p.forward>=-r&&p.forward<=(finisher?9:5.9)+r&&Math.abs(p.side)<=(finisher?4.4:3.7)+r;
  }).sort((a,b)=>Math.hypot(a.x-actor.x,a.z-actor.z)-Math.hypot(b.x-actor.x,b.z-actor.z)).slice(0,finisher?4:2);
  const damage=finisher?[42,80,108][beat]:slam?68:move==='feel'?45:beat===0?40:56;
  const ids=duoDamage(state,targets,damage,finisher?`八矛终结·${beat+1}`:slam?'八足震击':move==='feel'?'前足挑击':'双刃猎杀',finisher);
  if(finisher)for(const id of ids)state.signatureControl.set(id,{kind:'web',sec:1.15});
  return ids;
}
/** Native SkyDragon contacts; supplied vertices are from the active rig, never the visual guide. */
export function resolveSkyBodyContact(state:CombatArenaState,points:readonly [number,number,number][],
    exclude:ReadonlySet<number>,clock:number,damage=28){
 if(!state.active||!Number.isFinite(clock)||!points.length)return null;
 const hit=state.drones.filter(x=>x.alive&&!exclude.has(x.id))
  .map(d=>({d,gap:roundedDroneHullDistance(d,points,clock)}))
  .filter(x=>x.gap<=.058)
  .sort((a,b)=>a.gap-b.gap||a.d.id-b.d.id)[0];
 if(!hit)return null;
 applyDamageToDrone(state,hit.d,damage,false,'真脊回鳞','hull_core',false);
 return hit.d.id;
}
export type SkyMouthPulse={p:[number,number,number];v:[number,number,number];life:number};
export function launchSkyMouthPulse(origin:[number,number,number],axis:[number,number,number]):SkyMouthPulse|null {
 if(!origin.every(Number.isFinite)||!axis.every(Number.isFinite)||Math.abs(Math.hypot(...axis)-1)>.015)return null;
 return {p:[...origin],v:[axis[0]*13.8,axis[1]*13.8,axis[2]*13.8],life:.48};
}
export function advanceSkyMouthPulse(state:CombatArenaState,p:SkyMouthPulse,dt:number,clock:number){
 if(!state.active||p.life<=0||dt<=0||!Number.isFinite(dt+clock))return null;
 const span=Math.min(dt,p.life,.14),n=Math.max(1,Math.ceil(span*13.8/.085));
 for(let i=0;i<=n;i++){
  const t=i*span/n,q:[number,number,number]=[p.p[0]+p.v[0]*t,p.p[1]+p.v[1]*t,p.p[2]+p.v[2]*t];
  const hit=state.drones.find(d=>d.alive&&roundedDroneHullDistance(d,[q],clock+t)<=.045);
  if(!hit)continue;
  p.p=q;p.life=0;applyDamageToDrone(state,hit,24,false,'肩口短息','hull_core',false);return hit.id;
 }
 p.p=[p.p[0]+p.v[0]*span,p.p[1]+p.v[1]*span,p.p[2]+p.v[2]*span];p.life-=span;return null;
}

/** Role-specific fictional game witness. Never grants an automatic target hit. */
export type BrachioHit={id:number;point:[number,number,number];at:[number,number,number];radius:number};
export function closeChimpChain(form:ChimpForm,side:-1|1,pads:readonly boolean[],surfaces:{left:readonly ChimpPoint[];right:readonly ChimpPoint[];chest:readonly ChimpPoint[]}){
  if(!chimpSupported(form,side,pads))return false;
  const hand=side<0?surfaces.left:surfaces.right;
  const against=form==='vehicle'?surfaces.chest:side<0?surfaces.right:surfaces.left;
  // Samples are the modeled digit & contact-face vertices, not a proxy combat radius.
  const width=.089,threshold=width*width;
  const cell=(v:ChimpPoint)=>v.map(x=>Math.floor(x/width));
  const index=new Map<string,ChimpPoint[]>();
  const label=(x:number,y:number,z:number)=>x+':'+y+':'+z;
  for(const v of against){
    if(!v.every(Number.isFinite))continue;
    const [x,y,z]=cell(v),id=label(x,y,z),bucket=index.get(id);
    if(bucket)bucket.push(v);else index.set(id,[v]);
  }
  for(const a of hand){
    if(!a.every(Number.isFinite))continue;
    const [x,y,z]=cell(a);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
      if(index.get(label(x+i,y+j,z+k))?.some(b=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2<=threshold))return true;
    }
  }
  return false;
}
export function spendChimpChain(s:CombatArenaState){
  if(!s.active||s.overdrive01<100)return false;
  s.overdrive01=0;return true;
}
export function resolveChimpStroke(s:CombatArenaState,move:Extract<ChimpMove,'return'|'pulse'|'slide'|'double'>,
 form:ChimpForm,side:-1|1,pads:readonly boolean[],samples:readonly ChimpPoint[],now:number,excluded:ReadonlySet<number>=new Set()){
  if(!s.active||!Number.isFinite(now)||!chimpSupported(form,side,pads)||samples.length===0)return null;
  const d=s.drones.flatMap(d=>{
    if(!d.alive||excluded.has(d.id))return [];
    const gap=roundedDroneHullDistance(d,samples,now);
    return gap<=.053?[{d,gap}]:[];
  }).sort((a,b)=>a.gap-b.gap||a.d.id-b.d.id)[0]?.d;
  if(!d)return null;
  const point:ChimpPoint=[d.x,d.y,d.z];
  if(move==='slide'){
    d.orbitRadius=clamp(d.orbitRadius+side*.45,2.4,13);
    signatureCallout(s,'实体侧臂拨位 · 不扣血盾','#d1c4a8');
    s.overdrive01=clamp(s.overdrive01+11,0,100);
  }else if(move==='pulse'){
    s.overdrive01=clamp(s.overdrive01+16,0,100);
    if(d.shield>0){d.shield=Math.max(0,d.shield-18);d.hitFlash01=.44;}
    signatureCallout(s,'短腕直接点压 · 回收承载能量','#d1c4a8');
  }else applyDamageToDrone(s,d,move==='double'?45:form==='vehicle'?57:62,false,move==='return'?'对撑回拳':'两肩换承','hull_core',false);
  return {id:d.id,point,radius:d.radius};
}

export function resolveBrachioStrike(
  state:CombatArenaState,samples:readonly [number,number,number][],excluded:ReadonlySet<number>,clock:number,damage:number,
):BrachioHit|null {
 if(!state.active||!Number.isFinite(clock)||samples.length===0)return null;
 const hit=state.drones.filter(d=>d.alive&&!excluded.has(d.id)).map(d=>({d,gap:roundedDroneHullDistance(d,samples,clock)}))
  .filter(({gap})=>gap<=.046).sort((a,b)=>a.gap-b.gap||a.d.id-b.d.id)[0]?.d;
 if(!hit)return null;
 const center:[number,number,number]=[hit.x,hit.y,hit.z];
 const dist=(v:readonly number[])=>(v[0]-center[0])**2+(v[1]-center[1])**2+(v[2]-center[2])**2;
 const point=[...samples.reduce((a,b)=>dist(a)<dist(b)?a:b)] as [number,number,number];
 applyDamageToDrone(state,hit,damage,false,'驻柱实测','hull_core',false);
 return {id:hit.id,point,at:center,radius:hit.radius};
}
export function resolveBrachioLine(state:CombatArenaState,origin:[number,number,number],axis:[number,number,number],
 length:number,excluded:ReadonlySet<number>,clock:number,damage:number):BrachioHit|null{
 if(!origin.every(Number.isFinite)||!axis.every(Number.isFinite)||Math.abs(Math.hypot(...axis)-1)>.012||!Number.isFinite(length))return null;
 const reach=clamp(length,0,23),n=Math.ceil(reach/.095);
 for(let i=1;i<=n;i++){
  const s=i*reach/n,p:[number,number,number]=[origin[0]+axis[0]*s,origin[1]+axis[1]*s,origin[2]+axis[2]*s];
  if(!state.drones.some(d=>d.alive&&!excluded.has(d.id)&&(d.x-p[0])**2+(d.y-p[1])**2+(d.z-p[2])**2<(d.radius+.43)**2))continue;
  const result=resolveBrachioStrike(state,[p],excluded,clock,damage);if(result)return result;
 }
 return null;
}

/** A real transformed fictional raptor edge sampled against the existing enemy hull. */
export function resolveRaptorMeshStrike(state:CombatArenaState,vertices:readonly [number,number,number][],
 excluded:ReadonlySet<number>,clock:number,damage:number,label:string){
 if(!state.active||vertices.length===0||!Number.isFinite(clock))return null;
 const d=state.drones.filter(m=>m.alive&&!excluded.has(m.id)).map(d=>({d,dist:roundedDroneHullDistance(d,vertices,clock)}))
  .filter(p=>p.dist<=.040).sort((a,b)=>a.dist-b.dist||a.d.id-b.d.id)[0]?.d;
 if(!d)return null;
 const at:[number,number,number]=[d.x,d.y,d.z],dist=(p:readonly number[])=>(p[0]-d.x)**2+(p[1]-d.y)**2+(p[2]-d.z)**2;
 const point=[...vertices.reduce((best,p)=>dist(p)<dist(best)?p:best)] as [number,number,number];
 applyDamageToDrone(state,d,damage,false,label,'hull_core',false);
 return {id:d.id,at,point,radius:d.radius};
}

/** Native Spinosaurus contact is requested solely by its own real shape bands. */
export function resolveSpinoMeshContact(s:CombatArenaState,shape:readonly [number,number,number][],
 excluded:ReadonlySet<number>,clock:number,damage:number,label:string){
 if(!s.active||!shape.length||!Number.isFinite(clock))return null;
 const ranked=s.drones.flatMap(d=>{
  if(!d.alive||excluded.has(d.id))return [];
  const dist=roundedDroneHullDistance(d,shape,clock);return dist<=.040?[{d,dist}]:[];
 }).sort((a,b)=>a.dist-b.dist||a.d.id-b.d.id);
 const d=ranked[0]?.d;
 if(!d)return null;
 const at:[number,number,number]=[d.x,d.y,d.z],r=(p:readonly number[])=>Math.hypot(p[0]-d.x,p[1]-d.y,p[2]-d.z);
 const point=[...shape.reduce((min,p)=>r(p)<r(min)?p:min)] as [number,number,number];
 applyDamageToDrone(s,d,damage,false,label,'hull_core',false);
 return {id:d.id,at,point,radius:d.radius};
}

/** Read current native mesh-to-hull proximity without recording targets or causing status/damage. */
export function hasAllosaurusClosureContact(s:CombatArenaState,shape:readonly [number,number,number][],clock:number){
 return s.active&&shape.length>0&&Number.isFinite(clock)&&s.drones.some(d=>d.alive&&roundedDroneHullDistance(d,shape,clock)<=.04);
}

/** Ark-local in-game contact. A spent load never grants radial or steering-based damage. */
export function resolveAnkyloMeshContact(s:CombatArenaState,shape:readonly [number,number,number][],
 excluded:ReadonlySet<number>,clock:number,damage:number,label:string){
 if(!s.active||!shape.length||!Number.isFinite(clock))return null;
 const d=s.drones.filter(d=>d.alive&&!excluded.has(d.id)).map(d=>({d,gap:roundedDroneHullDistance(d,shape,clock)}))
  .filter(d=>d.gap<=.040).sort((a,b)=>a.gap-b.gap||a.d.id-b.d.id)[0]?.d;
 if(!d)return null;
 const at:[number,number,number]=[d.x,d.y,d.z],measure=(q:readonly number[])=>Math.hypot(q[0]-d.x,q[1]-d.y,q[2]-d.z);
 const point=[...shape.reduce((m,p)=>measure(m)<measure(p)?m:p)] as [number,number,number];
 applyDamageToDrone(s,d,damage,false,label,'hull_core',false);return {id:d.id,at,point,radius:d.radius};
}

/** The Parasaurolophus emitter only tests the finite swept front supplied by its drawn aperture. */
export function resolveParaSoundfront(s:CombatArenaState,shape:readonly [number,number,number][],
 origin:readonly number[],axis:readonly number[],excluded:ReadonlySet<number>,clock:number,damage:number,label:string){
 if(!s.active||!shape.length||!Number.isFinite(clock))return null;
 const near=(p:readonly number[])=>Math.hypot(p[0]-origin[0],p[1]-origin[1],p[2]-origin[2]);
 const eligible=s.drones.filter(d=>d.alive).flatMap(d=>{
  const delta=[d.x-origin[0],d.y-origin[1],d.z-origin[2]];
  const march=delta[0]*axis[0]+delta[1]*axis[1]+delta[2]*axis[2];
  if(march<-.03||roundedDroneHullDistance(d,shape,clock)>.036)return [];
  return [{d,march}];
 }).sort((a,b)=>a.march-b.march||a.d.id-b.d.id);
 const hit=eligible[0]?.d;if(!hit)return null;
 if(excluded.has(hit.id))return {blocked:true as const};
 const at:[number,number,number]=[hit.x,hit.y,hit.z];
 const point=shape.reduce((a,b)=>Math.hypot(a[0]-at[0],a[1]-at[1],a[2]-at[2])<=Math.hypot(b[0]-at[0],b[1]-at[1],b[2]-at[2])?a:b);
 applyDamageToDrone(s,hit,damage,false,label,'hull_core',false);
 return {blocked:false as const,id:hit.id,at,point,radius:hit.radius,distance:near(point)};
}

/** Exact drawn hand / shaft samples; no persistent drone IDs participate in Panda eligibility. */
export function pandaGripContact(form:PandaForm,side:-1|1,loaded:readonly boolean[],
 drawn:{left:readonly PandaPoint[];right:readonly PandaPoint[];seat:readonly PandaPoint[]},leadOnly=false){
  if(!pandaSupports(form,side,loaded))return false;
  const distance=.077,near2=distance*distance;
  const cells=new Map<string,PandaPoint[]>();
  const coord=(x:number)=>Math.floor(x/distance),key=(a:number,b:number,c:number)=>a+':'+b+':'+c;
  for(const q of drawn.seat){
    if(!q.every(Number.isFinite))continue;
    const k=key(coord(q[0]),coord(q[1]),coord(q[2])),l=cells.get(k);
    if(l)l.push(q);else cells.set(k,[q]);
  }
  const close=(h:readonly PandaPoint[])=>h.some(a=>{
    if(!a.every(Number.isFinite))return false;
    const x=coord(a[0]),y=coord(a[1]),z=coord(a[2]);
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
      if(cells.get(key(x+i,y+j,z+k))?.some(b=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2<=near2))return true;
    }
    return false;
  });
  return (side<0?close(drawn.left):close(drawn.right))&&(leadOnly||form==='vehicle'||(side<0?close(drawn.right):close(drawn.left)));
}
export function pandaSpend(s:CombatArenaState){
  if(!s.active||s.overdrive01<100)return false;
  s.overdrive01=0;return true;
}
export function pandaResolve(s:CombatArenaState,move:Extract<PandaMove,'return'|'touch'|'guide'|'exchange'>,
 form:PandaForm,bank:-1|1,loaded:readonly boolean[],points:readonly PandaPoint[],now:number,seen:ReadonlySet<number>=new Set()){
  if(!s.active||!Number.isFinite(now)||!pandaSupports(form,bank,loaded)||!points.length)return null;
  const d=s.drones.flatMap(d=>{
    if(!d.alive||seen.has(d.id))return [];
    const gap=roundedDroneHullDistance(d,points,now);
    return gap<=.036?[{d,gap}]:[];
  }).sort((a,b)=>a.gap-b.gap||a.d.id-b.d.id)[0]?.d;
  if(!d)return null;
  const point:PandaPoint=[d.x,d.y,d.z];
  if(move==='guide'){
    const dx=bank*.58,dz=-.29;
    const a=s.signatureTactics.impulses.get(d.id);
    s.signatureTactics.impulses.set(d.id,{x:(a?.x??0)+dx,z:(a?.z??0)+dz,sec:.53});
    s.overdrive01=clamp(s.overdrive01+9,0,100);
    signatureCallout(s,'实竹架开 · 未扣壳','#58cfac');
  }else if(move==='touch'){
    s.overdrive01=clamp(s.overdrive01+17,0,100);
    if(d.shield>0){d.shield=Math.max(0,d.shield-16);d.hitFlash01=.44;}
    signatureCallout(s,'翠梢贴壳 · 回收蓄能','#58cfac');
  }else applyDamageToDrone(s,d,move==='exchange'?43:form==='vehicle'?54:61,false,move==='return'?'实体翻竹回拨':'真梢轮换','hull_core',false);
  return {id:d.id,point,radius:d.radius};
}

export function spendTigerCross(s:CombatArenaState){
 if(!s.active||s.overdrive01<100)return false;
 s.overdrive01=0;return true;
}
/** A drawn, unfolded tine near the current opponent hull is the only Tiger contact. */
export function tigerResolve(s:CombatArenaState,move:Extract<TigerMove,'pounce'|'tap'|'slash'|'cross'>,
 form:TigerForm,side:TigerSide,loaded:readonly boolean[],p:readonly TigerPoint[],now:number,yaw:number,exclude:ReadonlySet<number>=new Set()){
 if(!s.active||!Number.isFinite(now)||!Number.isFinite(yaw)||!p.length||!tigerSupported(form,side,loaded))return null;
 const d=s.drones.flatMap(o=>{
   if(!o.alive||exclude.has(o.id))return [];
   const gap=roundedDroneHullDistance(o,p,now);
   return gap<=.036?[{o,gap}]:[];
 }).sort((a,b)=>a.gap-b.gap||a.o.id-b.o.id)[0]?.o;
 if(!d)return null;
 const point:TigerPoint=[d.x,d.y,d.z];
 if(move==='slash'){
   const p=s.signatureTactics.impulses.get(d.id),a=side*1.2,sn=Math.sin(yaw),cs=Math.cos(yaw);
   s.signatureTactics.impulses.set(d.id,{x:(p?.x??0)+cs*a-sn*.26,z:(p?.z??0)-sn*a-cs*.26,sec:.49});
   s.overdrive01=clamp(s.overdrive01+10,0,100);signatureCallout(s,'偏爪实际贴壳 · 侧移不扣护盾','#f4a45e');
 }else if(move==='tap'){
   s.overdrive01=clamp(s.overdrive01+16,0,100);
   if(d.shield>0){d.shield=Math.max(0,d.shield-17);d.hitFlash01=.39;}
   signatureCallout(s,'爪梢短接 · 回收承力能量','#f4a45e');
 }else{
   applyDamageToDrone(s,d,move==='cross'?45:form==='vehicle'?63:68,false,move==='pounce'?'真实虎爪借步':'真实双肩回爪','hull_core',false);
 }
 return {id:d.id,point,radius:d.radius};
}

export function rooSpend(s:CombatArenaState){
 if(!s.active||s.overdrive01<100)return false;
 s.overdrive01=0;
 return true;
}
/** The displayed contacting sole/palm enters the current solid hull. Targets are never cached or suspended. */
export function rooStrike(s:CombatArenaState,move:Extract<RooMove,'release'|'push'|'catch'|'tandem'>,form:RooForm,
 lead:RooSide,loaded:readonly boolean[],rootLift:number,pts:readonly RooV[],clock:number,yaw:number,seen:ReadonlySet<number>){
 if(!s.active||!Number.isFinite(clock)||!Number.isFinite(yaw)||!pts.length)return null;
 const jump=move==='release'||move==='tandem', opposite=lead<0?1:0;
 if(jump?(form==='vehicle'?rootLift<.29||loaded[0]||loaded[1]:!loaded[opposite]):(!loaded[0]||!loaded[1]))return null;
 const contact=s.drones.filter(d=>d.alive&&!seen.has(d.id)).flatMap(d=>{
   const gap=roundedDroneHullDistance(d,pts,clock);return gap<=.032?[{d,gap}]:[];
 }).sort((a,b)=>a.gap-b.gap||a.d.id-b.d.id)[0]?.d;
 if(!contact)return null;
 const point:RooV=[contact.x,contact.y,contact.z],radius=contact.radius;
 if(move==='catch'){
   const old=s.signatureTactics.impulses.get(contact.id),lateral=-lead*.88;
   s.signatureTactics.impulses.set(contact.id,{x:(old?.x??0)+Math.cos(yaw)*lateral,z:(old?.z??0)-Math.sin(yaw)*lateral,sec:.38});
   s.overdrive01=clamp(s.overdrive01+9,0,100);
   signatureCallout(s,'实体掌沿改向 · 不伪造空停','#ee6958');
 }else if(move==='push'){
   if(contact.shield>0){contact.shield=Math.max(0,contact.shield-17);contact.hitFlash01=.40;}
   s.overdrive01=clamp(s.overdrive01+15,0,100);
   signatureCallout(s,'实掌触壳 · 收回储能','#ee6958');
 }else applyDamageToDrone(s,contact,move==='tandem'?43:form==='vehicle'?62:68,false,move==='tandem'?'双向簧序':'真实回弹接触','hull_core',false);
 return {id:contact.id,point,radius};
}
