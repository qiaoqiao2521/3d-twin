/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { clamp, clamp01 } from './transformiumMath';
import {
  isNightmareHorrorCharacter,
  horrorSnapSlam,
  horrorTwitchBurst,
  type NightmareHorrorId,
} from '../forge/nightmareHorrorBlueprints';
import {
  type AnomalyBehaviorMode,
  uncannyDetentAngle,
  uncannyHeartbeat,
  uncannySaccade,
  uncannyTenseBreath,
} from '../forge/anomalyRegistry';

export type HorrorAudioVoiceKind =
  | 'low_freq_drone'
  | 'distorted_shriek'
  | 'hybrid_drone_shriek';

export type HorrorAudioModeOverride =
  | 'character_auto'
  | 'low_freq_drone'
  | 'distorted_shriek';

export interface HorrorAudioCharacterProfile {
  id: NightmareHorrorId;
  shortName: string;
  badgeIcon: string;
  profileTitle: string;
  voiceKind: HorrorAudioVoiceKind;
  voiceLabel: string;
  sonicSignature: string;
  baseDroneHz: number;
  droneSweepHz: number;
  baseShriekHz: number;
  shriekSweepHz: number;
  fmCarrierRatio: number;
  baseFmDepthHz: number;
  formantCenterHz: number;
  formantSweepHz: number;
  formantQ: number;
  droneOscType: OscillatorType;
  shriekOscType: OscillatorType;
  fmModOscType: OscillatorType;
  defaultDroneWeight: number;
  defaultShriekWeight: number;
  defaultDistortion: number;
}

export interface HorrorAudioModulatorConfig {
  enabled: boolean;
  modeOverride: HorrorAudioModeOverride;
  masterGain: number; // 0.0 .. 1.2
  modDepth: number; // 0.0 .. 1.8
  distortion: number; // 0.0 .. 1.0
}

export const DEFAULT_HORROR_AUDIO_CONFIG: HorrorAudioModulatorConfig = {
  enabled: true,
  modeOverride: 'character_auto',
  masterGain: 0.78,
  modDepth: 1.0,
  distortion: 0.68,
};

export interface HorrorAudioModeOption {
  id: HorrorAudioModeOverride;
  label: string;
  shortBadge: string;
  desc: string;
}

export const HORROR_AUDIO_MODE_OPTIONS: readonly HorrorAudioModeOption[] = [
  {
    id: 'character_auto',
    label: '角色专属声纹',
    shortBadge: 'AUTO',
    desc: '按当前恐怖实体自动分配低频嗡鸣或扭曲尖啸曲线',
  },
  {
    id: 'low_freq_drone',
    label: '低频嗡嗡声',
    shortBadge: 'DRONE',
    desc: '强化 28–95Hz 压迫性次声波共振与骨腔低频嗡鸣',
  },
  {
    id: 'distorted_shriek',
    label: '扭曲尖叫声',
    shortBadge: 'SHRIEK',
    desc: '强化 FM 非线性调频畸变与高共振峰撕裂尖啸',
  },
] as const;

export const HORROR_AUDIO_PROFILES: Record<NightmareHorrorId, HorrorAudioCharacterProfile> = {
  h_spider_bridge: {
    id: 'h_spider_bridge',
    shortName: '倒折蜘蛛女',
    badgeIcon: '🩸',
    profileTitle: '断颈尖啸 · 32Hz 抽帧嘶鸣',
    voiceKind: 'distorted_shriek',
    voiceLabel: '扭曲尖叫声',
    sonicSignature: '44Hz 暗涌底噪 + 620–1380Hz 锯齿脱臼尖啸，锁定倒首高频抽搐爆发',
    baseDroneHz: 44,
    droneSweepHz: 18,
    baseShriekHz: 640,
    shriekSweepHz: 720,
    fmCarrierRatio: 1.414,
    baseFmDepthHz: 195,
    formantCenterHz: 1120,
    formantSweepHz: 1280,
    formantQ: 5.8,
    droneOscType: 'sawtooth',
    shriekOscType: 'sawtooth',
    fmModOscType: 'square',
    defaultDroneWeight: 0.38,
    defaultShriekWeight: 0.94,
    defaultDistortion: 0.78,
  },
  h_ribcage_maw: {
    id: 'h_ribcage_maw',
    shortName: '裂胸骨笼',
    badgeIcon: '💀',
    profileTitle: '胸腔骨笼深渊嗡鸣 · 捕兽夹暴吼',
    voiceKind: 'low_freq_drone',
    voiceLabel: '低频嗡嗡声',
    sonicSignature: '36Hz 双锯齿次声嗡鸣 + 肋骨捕兽夹暴合金属共振低吼',
    baseDroneHz: 36,
    droneSweepHz: 26,
    baseShriekHz: 310,
    shriekSweepHz: 360,
    fmCarrierRatio: 0.73,
    baseFmDepthHz: 115,
    formantCenterHz: 520,
    formantSweepHz: 680,
    formantQ: 4.4,
    droneOscType: 'sawtooth',
    shriekOscType: 'sawtooth',
    fmModOscType: 'triangle',
    defaultDroneWeight: 0.96,
    defaultShriekWeight: 0.34,
    defaultDistortion: 0.62,
  },
  h_thousand_stare: {
    id: 'h_thousand_stare',
    shortName: '百目裂脸',
    badgeIcon: '👁️',
    profileTitle: '百目精神污染蜂鸣 · 裂瓷尖叫',
    voiceKind: 'distorted_shriek',
    voiceLabel: '扭曲尖叫声',
    sonicSignature: '52Hz 异相双耳嗡鸣 + 860–1920Hz 裂瓷高频尖啸，随眼球锁定突刺跳频',
    baseDroneHz: 52,
    droneSweepHz: 22,
    baseShriekHz: 860,
    shriekSweepHz: 1020,
    fmCarrierRatio: 2.31,
    baseFmDepthHz: 270,
    formantCenterHz: 1640,
    formantSweepHz: 1540,
    formantQ: 6.8,
    droneOscType: 'triangle',
    shriekOscType: 'sawtooth',
    fmModOscType: 'sawtooth',
    defaultDroneWeight: 0.42,
    defaultShriekWeight: 0.98,
    defaultDistortion: 0.84,
  },
  h_puppet_marionette: {
    id: 'h_puppet_marionette',
    shortName: '断颈提线偶',
    badgeIcon: '🪡',
    profileTitle: '绞刑架铁索嗡鸣 · 提线猛拽尖啸',
    voiceKind: 'hybrid_drone_shriek',
    voiceLabel: '低频嗡鸣 + 扭曲尖啸',
    sonicSignature: '41Hz 绞索悬吊低频嗡鸣 + 540–1180Hz 紧绷琴弦拉扯畸变尖叫',
    baseDroneHz: 41,
    droneSweepHz: 24,
    baseShriekHz: 540,
    shriekSweepHz: 640,
    fmCarrierRatio: 1.618,
    baseFmDepthHz: 210,
    formantCenterHz: 940,
    formantSweepHz: 1120,
    formantQ: 5.2,
    droneOscType: 'sawtooth',
    shriekOscType: 'sawtooth',
    fmModOscType: 'square',
    defaultDroneWeight: 0.78,
    defaultShriekWeight: 0.76,
    defaultDistortion: 0.72,
  },
  h_grave_centipede: {
    id: 'h_grave_centipede',
    shortName: '人骨百足',
    badgeIcon: '🦴',
    profileTitle: '万人冢骨脊次声嗡鸣 · 32手摩擦嘶嚎',
    voiceKind: 'low_freq_drone',
    voiceLabel: '低频嗡嗡声',
    sonicSignature: '32Hz 坟场骨脊深渊次声波 + 异拍骨节爬行律动与 1.1s 死寂断音坠落',
    baseDroneHz: 32,
    droneSweepHz: 20,
    baseShriekHz: 340,
    shriekSweepHz: 420,
    fmCarrierRatio: 1.19,
    baseFmDepthHz: 145,
    formantCenterHz: 640,
    formantSweepHz: 760,
    formantQ: 4.8,
    droneOscType: 'sawtooth',
    shriekOscType: 'triangle',
    fmModOscType: 'sawtooth',
    defaultDroneWeight: 0.98,
    defaultShriekWeight: 0.44,
    defaultDistortion: 0.65,
  },
};

export interface HorrorAudioFrameModulation {
  active: boolean;
  characterId: string;
  voiceKind: HorrorAudioVoiceKind;
  cadenceEnergy01: number;
  freezeMuteFactor: number; // 0 during eerie dead-freeze, 1 normally
  droneFreqHz: number;
  subFreqHz: number;
  shriekFreqHz: number;
  fmModFreqHz: number;
  fmDepthHz: number;
  droneFilterHz: number;
  shriekFilterHz: number;
  shriekFilterQ: number;
  distortionDrive01: number;
  droneGain: number;
  shriekGain: number;
  outputGain: number;
}

export interface HorrorAudioTelemetry {
  active: boolean;
  characterId: string;
  profileTitle: string;
  voiceLabel: string;
  cadenceEnergy01: number;
  droneFreqHz: number;
  shriekFreqHz: number;
  fmDepthHz: number;
  filterCutoffHz: number;
  distortionDrive01: number;
  outputGain: number;
  audioContextState: string;
}

export function createEmptyHorrorAudioFrameModulation(): HorrorAudioFrameModulation {
  return {
    active: false,
    characterId: '',
    voiceKind: 'low_freq_drone',
    cadenceEnergy01: 0,
    freezeMuteFactor: 1,
    droneFreqHz: 40,
    subFreqHz: 20,
    shriekFreqHz: 520,
    fmModFreqHz: 780,
    fmDepthHz: 0,
    droneFilterHz: 140,
    shriekFilterHz: 960,
    shriekFilterQ: 5.0,
    distortionDrive01: 0,
    droneGain: 0,
    shriekGain: 0,
    outputGain: 0,
  };
}

export function getHorrorAudioProfile(charId: string): HorrorAudioCharacterProfile | null {
  if (!isNightmareHorrorCharacter(charId)) return null;
  return HORROR_AUDIO_PROFILES[charId];
}

/**
 * Generates an asymmetric soft/hard-clipping distortion transfer curve for Web Audio WaveShaperNode.
 * All returned samples are guaranteed finite and strictly bounded in [-1, 1].
 */
export function createHorrorDistortionCurve(drive01: number, samples = 256): Float32Array {
  const count = Math.max(16, Math.floor(samples));
  const curve = new Float32Array(count);
  const d = clamp01(drive01);
  // Blend from subtle warm grit (k=4) to vicious metallic fold/clipping scream (k=68)
  const k = 4 + d * d * 64;
  const asym = 0.14 * d;
  for (let i = 0; i < count; i++) {
    const x = (i * 2) / (count - 1) - 1;
    const shifted = x + asym * x * x;
    const raw = Math.tanh(shifted * (1 + k * 0.12)) + 0.12 * d * Math.sin(x * Math.PI * 3);
    curve[i] = clamp(raw / (1 + 0.12 * d), -1, 1);
  }
  return curve;
}

/**
 * Pure, zero-GC, deterministic per-frame animation-coupled frequency-modulation solver.
 * Phase-locks directly to each Nightmare Horror entity's exact 3D animation cadence
 * (horrorTwitchBurst / horrorSnapSlam / uncannySaccade / uncannyHeartbeat / dead-freeze)
 * and overlays any active Anomaly Behavior rhythm from EngineeringLabDrawer.
 */
export function evaluateHorrorAudioModulationInPlace(
  charId: string,
  elapsedSec: number,
  progress01: number,
  anomalyBehaviorMode: AnomalyBehaviorMode,
  anomalyBehaviorIntensity: number,
  config: HorrorAudioModulatorConfig,
  out: HorrorAudioFrameModulation
): HorrorAudioFrameModulation {
  const profile = getHorrorAudioProfile(charId);
  out.characterId = charId;

  if (!profile || !config.enabled || config.masterGain <= 0.001) {
    out.active = false;
    out.voiceKind = profile ? profile.voiceKind : 'low_freq_drone';
    out.cadenceEnergy01 = 0;
    out.freezeMuteFactor = 1;
    out.droneFreqHz = profile ? profile.baseDroneHz : 40;
    out.subFreqHz = out.droneFreqHz * 0.5;
    out.shriekFreqHz = profile ? profile.baseShriekHz : 520;
    out.fmModFreqHz = out.shriekFreqHz * (profile ? profile.fmCarrierRatio : 1.5);
    out.fmDepthHz = 0;
    out.droneFilterHz = 140;
    out.shriekFilterHz = profile ? profile.formantCenterHz : 960;
    out.shriekFilterQ = profile ? profile.formantQ : 5.0;
    out.distortionDrive01 = 0;
    out.droneGain = 0;
    out.shriekGain = 0;
    out.outputGain = 0;
    return out;
  }

  const t = Number.isFinite(elapsedSec) ? elapsedSec : 0;
  const p = clamp01(Number.isFinite(progress01) ? progress01 : 0);
  const morphStorm = Math.sin(Math.PI * p);
  const modDepth = clamp(config.modDepth, 0, 1.8);
  const gainScale = clamp(config.masterGain, 0, 1.2);
  const distScale = clamp01(config.distortion);
  const behavAmp = clamp(anomalyBehaviorIntensity, 0.25, 1.6);

  // 1. Character-specific animation cadence waveform extraction (phase-locked to 3D rig!)
  let cadence = 0;
  let pitchFlutter = 0;
  let freezeFactor = 1.0;

  switch (profile.id) {
    case 'h_spider_bridge': {
      const twitch = Math.abs(horrorTwitchBurst(t, 2.35, 1.3));
      const jawPulse = 0.5 + 0.5 * Math.sin(t * 7.8);
      const crawlTremor = Math.abs(Math.sin(t * 28.0)) * 0.16;
      cadence = clamp01(0.24 + twitch * 0.72 + jawPulse * 0.18 + crawlTremor);
      pitchFlutter = horrorTwitchBurst(t, 2.35, 1.3) * 0.65 + Math.sin(t * 34.0) * 0.12;
      break;
    }
    case 'h_ribcage_maw': {
      const trap = horrorSnapSlam(t, 3.6, 0);
      const heart = uncannyHeartbeat(t, 1.55);
      const breath = uncannyTenseBreath(t, 0.36);
      cadence = clamp01(0.28 + trap * 0.48 + heart * 0.36 + breath * 0.12);
      pitchFlutter = (trap - 0.45) * 0.55 + heart * 0.35;
      break;
    }
    case 'h_thousand_stare': {
      const saccade = Math.abs(uncannySaccade(t, 1.15, 2.7));
      const lockTwitch = Math.abs(horrorTwitchBurst(t, 2.7, 3.4));
      const shimmer = 0.5 + 0.5 * Math.sin(t * 14.5 + Math.sin(t * 3.1) * 2.2);
      cadence = clamp01(0.26 + saccade * 0.42 + lockTwitch * 0.52 + shimmer * 0.18);
      pitchFlutter = uncannySaccade(t, 1.15, 2.7) * 0.68 + Math.sin(t * 21.0) * 0.18;
      break;
    }
    case 'h_puppet_marionette': {
      const yank = horrorSnapSlam(t, 3.1, 1.2);
      const neckSpasm = Math.abs(horrorTwitchBurst(t, 2.1, 4.1));
      const detent = Math.abs(uncannyDetentAngle(t, 2.4, 0.9, 6));
      cadence = clamp01(0.22 + yank * 0.44 + neckSpasm * 0.54 + detent * 0.14);
      pitchFlutter = horrorTwitchBurst(t, 2.1, 4.1) * 0.72 + (yank - 0.35) * 0.34;
      break;
    }
    case 'h_grave_centipede': {
      // Matches the 1.1s dead-freeze silence drop inside grave centipede's 6.4s cycle!
      const cyc6 = ((t % 6.4) + 6.4) % 6.4;
      const inDeadFreeze = cyc6 > 4.95 && cyc6 < 6.05;
      freezeFactor = inDeadFreeze ? 0.16 : 1.0;
      const wave = 0.5 + 0.5 * Math.sin(t * 4.8);
      const rattle = Math.abs(Math.sin(t * 19.0 + Math.cos(t * 3.2)));
      const burst = Math.abs(horrorTwitchBurst(t, 3.4, 5.2));
      cadence = clamp01(0.25 + wave * 0.32 + rattle * 0.22 + burst * 0.42);
      pitchFlutter = Math.sin(t * 4.8) * 0.38 + Math.cos(t * 17.0) * 0.22;
      break;
    }
  }

  // 2. Overlay active Anomaly Behavior mode so Engineering Lab rhythm directly bends audio FM!
  let behaviorMod = 0;
  if (anomalyBehaviorMode === 'heartbeat_tremor') {
    const hb = uncannyHeartbeat(t, 1.18 * (0.8 + 0.25 * behavAmp));
    behaviorMod = hb * 0.38 * behavAmp;
    pitchFlutter += hb * 0.28 * behavAmp;
  } else if (anomalyBehaviorMode === 'translucent_phase_shift') {
    const ph = Math.sin(t * (2.6 + 0.9 * behavAmp));
    behaviorMod = (0.5 + 0.5 * Math.abs(ph)) * 0.26 * behavAmp;
    pitchFlutter += ph * 0.42 * behavAmp;
  } else if (anomalyBehaviorMode === 'gravity_offset_rhythm') {
    const grav = 0.5 - 0.5 * Math.cos(t * 1.45 * behavAmp);
    behaviorMod = grav * 0.32 * behavAmp;
    pitchFlutter += (grav - 0.5) * 0.52 * behavAmp;
  }

  const totalCadence = clamp01((cadence + behaviorMod + morphStorm * 0.28) * freezeFactor + (1 - freezeFactor) * 0.05);

  // 3. Resolve voice mix from modeOverride vs character's innate signature
  let droneWeight = profile.defaultDroneWeight;
  let shriekWeight = profile.defaultShriekWeight;
  let resolvedVoiceKind: HorrorAudioVoiceKind = profile.voiceKind;

  if (config.modeOverride === 'low_freq_drone') {
    droneWeight = 1.0;
    shriekWeight = 0.18;
    resolvedVoiceKind = 'low_freq_drone';
  } else if (config.modeOverride === 'distorted_shriek') {
    droneWeight = 0.24;
    shriekWeight = 1.0;
    resolvedVoiceKind = 'distorted_shriek';
  }

  // 4. Compute safe, finite Web Audio frequency & filter targets
  const droneFreqHz = clamp(
    profile.baseDroneHz +
      profile.droneSweepHz * totalCadence * modDepth +
      pitchFlutter * 9.5 * modDepth,
    22,
    180
  );
  const subFreqHz = clamp(droneFreqHz * 0.5, 16, 95);

  const shriekFreqHz = clamp(
    profile.baseShriekHz +
      profile.shriekSweepHz * (0.2 + 0.8 * totalCadence) * (0.45 + 0.55 * modDepth) +
      pitchFlutter * 185 * modDepth,
    180,
    3200
  );

  const fmModFreqHz = clamp(shriekFreqHz * profile.fmCarrierRatio, 65, 4800);
  const fmDepthHz = clamp(
    profile.baseFmDepthHz * (0.28 + 0.95 * totalCadence) * modDepth * (0.45 + 0.75 * distScale),
    0,
    1100
  );

  const droneFilterHz = clamp(
    86 + totalCadence * 290 * (0.5 + 0.5 * modDepth) + distScale * 95,
    65,
    720
  );

  const shriekFilterHz = clamp(
    profile.formantCenterHz + profile.formantSweepHz * totalCadence * (0.4 + 0.6 * modDepth),
    240,
    4600
  );

  const distortionDrive01 = clamp01(
    (profile.defaultDistortion * 0.45 + distScale * 0.55) * (0.55 + 0.45 * totalCadence)
  );

  // Careful acoustic gain staging: dread-inducing yet never clipping or fatiguing
  const droneGain = clamp(
    (0.065 + 0.115 * totalCadence) * droneWeight * gainScale * freezeFactor,
    0,
    0.26
  );
  const shriekGain = clamp(
    (0.018 + 0.088 * Math.pow(totalCadence, 1.35)) * shriekWeight * gainScale * freezeFactor,
    0,
    0.16
  );

  out.active = true;
  out.voiceKind = resolvedVoiceKind;
  out.cadenceEnergy01 = totalCadence;
  out.freezeMuteFactor = freezeFactor;
  out.droneFreqHz = droneFreqHz;
  out.subFreqHz = subFreqHz;
  out.shriekFreqHz = shriekFreqHz;
  out.fmModFreqHz = fmModFreqHz;
  out.fmDepthHz = fmDepthHz;
  out.droneFilterHz = droneFilterHz;
  out.shriekFilterHz = shriekFilterHz;
  out.shriekFilterQ = clamp(profile.formantQ + distScale * 2.2, 1.5, 11.0);
  out.distortionDrive01 = distortionDrive01;
  out.droneGain = droneGain;
  out.shriekGain = shriekGain;
  out.outputGain = clamp(droneGain + shriekGain, 0, 0.35);

  return out;
}
