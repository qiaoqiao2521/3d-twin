/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { clamp, clamp01 } from './transformiumMath';
import type { AnomalyBehaviorMode } from '../forge/anomalyRegistry';
import {
  createEmptyHorrorAudioFrameModulation,
  createHorrorDistortionCurve,
  evaluateHorrorAudioModulationInPlace,
  getHorrorAudioProfile,
  type HorrorAudioFrameModulation,
  type HorrorAudioModulatorConfig,
  type HorrorAudioTelemetry,
} from './horrorAudioModulator';

export interface SpatialAudioProximityInput {
  camPos: readonly [number, number, number];
  mechaPos: readonly [number, number, number];
  prevDistanceM: number;
  morphRateAbs: number;
  combatActivity01: number;
  clashCooldownSec: number;
}

export interface SpatialAudioProximityResult {
  distanceM: number;
  proximity01: number;
  humGain: number;
  humFilterHz: number;
  actuatorHarmonicGain: number;
  shouldTriggerShiftClash: boolean;
  clashIntensity: number;
  clashPitchVariant: number;
}

const SPATIAL_INSPECTION_RINGS_M = [9.5, 6.4, 4.1] as const;

/**
 * Pure, deterministic 3D camera-to-mecha spatial acoustic proximity solver.
 * Drives continuous 3D HRTF reactor/servo hum modulation and proximity-gated
 * Cybertronian armor shift-clash (`咔嚓`) mechanical transients.
 */
export function computeSpatialAudioProximity(
  input: SpatialAudioProximityInput
): SpatialAudioProximityResult {
  const dx = input.camPos[0] - input.mechaPos[0];
  const dy = input.camPos[1] - input.mechaPos[1];
  const dz = input.camPos[2] - input.mechaPos[2];
  const distanceM = Math.hypot(dx, dy, dz);

  // Near-field mapping: 23.85m+ (wide highway view) -> 0.0, <= 2.35m (close-up mask/matrix inspection) -> 1.0
  const proximity01 = clamp01(1 - (distanceM - 2.35) / 21.5);
  const nearField = Math.pow(proximity01, 1.32);
  const morphNorm = clamp01(input.morphRateAbs * 1.4);
  const combatNorm = clamp01(input.combatActivity01);

  const humGain =
    0.015 + nearField * 0.155 + combatNorm * 0.048 * (0.35 + nearField * 0.65);
  const humFilterHz = 150 + nearField * 1680 + morphNorm * 420;
  const actuatorHarmonicGain = nearField * nearField * 0.072;

  let ringCrossedInward = false;
  let ringIdx = 0;
  if (Number.isFinite(input.prevDistanceM) && input.prevDistanceM - distanceM > 0.035) {
    for (let i = 0; i < SPATIAL_INSPECTION_RINGS_M.length; i++) {
      const r = SPATIAL_INSPECTION_RINGS_M[i];
      if (input.prevDistanceM > r && distanceM <= r) {
        ringCrossedInward = true;
        ringIdx = i;
        break;
      }
    }
  }

  const nearActiveShift =
    proximity01 >= 0.28 && (input.morphRateAbs > 0.085 || combatNorm > 0.42);

  const shouldTriggerShiftClash =
    input.clashCooldownSec <= 0 && (ringCrossedInward || nearActiveShift);

  const clashIntensity = clamp(
    0.30 + nearField * 0.72 + morphNorm * 0.22 + combatNorm * 0.16,
    0.26,
    1.25
  );
  const clashPitchVariant = ringCrossedInward
    ? 0.94 + ringIdx * 0.11
    : 0.92 + proximity01 * 0.24;

  return {
    distanceM,
    proximity01,
    humGain,
    humFilterHz,
    actuatorHarmonicGain,
    shouldTriggerShiftClash,
    clashIntensity,
    clashPitchVariant,
  };
}

export interface SpatialAudioTelemetry {
  distanceM: number;
  proximity01: number;
  humGain: number;
  humFilterHz: number;
  actuatorHarmonicGain: number;
  shiftClashCount: number;
  pannerReady: boolean;
}

/**
 * Pure WebAudio procedural synthesizer for Age-of-Extinction Transformium acoustics:
 * 1. 48,000-Shard Magnetic Wind-Chime Shimmer (high-Q crystalline metallic harmonic cluster)
 * 2. Superconducting Electromagnetic Sub-Bass Vortex Hum (44Hz / 88Hz detuned sub-drone)
 * 3. 120 km/h Wet Highway Tire & V8 Turbine Cruise Drone
 * 4. Armor Latch Slam & Heavy Mecha Landing Impact Cannon
 * 5. 3D HRTF Spatial Proximity Reactor/Micro-Actuator Hum & Armor Shift-Clash Engine
 */
export class TransformiumAudioSynth {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private subGain: GainNode | null = null;
  private subFilter: BiquadFilterNode | null = null;
  private chimeGain: GainNode | null = null;
  private chimeOscs: OscillatorNode[] = [];
  private servoOsc: OscillatorNode | null = null;
  private servoFilter: BiquadFilterNode | null = null;
  private servoGain: GainNode | null = null;
  private roadGain: GainNode | null = null;
  private spatialPanner: PannerNode | null = null;
  private spatialHumFilter: BiquadFilterNode | null = null;
  private spatialHumGain: GainNode | null = null;
  private spatialHarmonicOsc: OscillatorNode | null = null;
  private spatialHarmonicGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private servoWhineMix = 0.65;
  private subBassMix = 0.80;
  private prevProgress = 0;
  private slamCooldown = 0;

  // 3D Spatial Proximity State & Telemetry
  private prevSpatialDistM = Number.NaN;
  private prevSpatialProgress = 0;
  private spatialClashCooldown = 0;
  private shiftClashCount = 0;
  private lastSpatialResult: SpatialAudioProximityResult = {
    distanceM: 14.5,
    proximity01: 0.43,
    humGain: 0.06,
    humFilterHz: 680,
    actuatorHarmonicGain: 0.012,
    shouldTriggerShiftClash: false,
    clashIntensity: 0.5,
    clashPitchVariant: 1.0,
  };

  // 6. Procedural Horror Audio Modulator (Sub-Drone + FM Distorted Shriek Web Audio Graph)
  private horrorDroneOsc: OscillatorNode | null = null;
  private horrorSubOsc: OscillatorNode | null = null;
  private horrorDroneFilter: BiquadFilterNode | null = null;
  private horrorDroneGain: GainNode | null = null;
  private horrorShriekOsc: OscillatorNode | null = null;
  private horrorFmModOsc: OscillatorNode | null = null;
  private horrorFmDepthGain: GainNode | null = null;
  private horrorShriekShaper: WaveShaperNode | null = null;
  private horrorShriekFilter: BiquadFilterNode | null = null;
  private horrorShriekGain: GainNode | null = null;
  private horrorLastCharId = '';
  private horrorLastDistortionBucket = -1;
  private readonly horrorModScratch: HorrorAudioFrameModulation =
    createEmptyHorrorAudioFrameModulation();

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = this.muted ? 0 : 0.42;
      master.connect(ctx.destination);
      this.masterGain = master;

      // White noise buffer for pneumatic bursts, wet road spray, and metallic transients
      const bufLen = ctx.sampleRate * 2;
      const nBuf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
      const ch = nBuf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) {
        ch[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = nBuf;

      // 1. Sub-bass electromagnetic vortex drone
      const subFilter = ctx.createBiquadFilter();
      subFilter.type = 'lowpass';
      subFilter.frequency.value = 120;
      subFilter.Q.value = 3.2;

      const subGain = ctx.createGain();
      subGain.gain.value = 0.0;
      subFilter.connect(subGain);
      subGain.connect(master);

      const subOsc1 = ctx.createOscillator();
      subOsc1.type = 'sawtooth';
      subOsc1.frequency.value = 45;
      subOsc1.connect(subFilter);
      subOsc1.start();

      const subOsc2 = ctx.createOscillator();
      subOsc2.type = 'sine';
      subOsc2.frequency.value = 90.5;
      subOsc2.connect(subFilter);
      subOsc2.start();

      this.subFilter = subFilter;
      this.subGain = subGain;

      // 2. Crystalline metallic shard wind-chime cluster
      const chimeGain = ctx.createGain();
      chimeGain.gain.value = 0.0;
      const chimeFilter = ctx.createBiquadFilter();
      chimeFilter.type = 'bandpass';
      chimeFilter.frequency.value = 3400;
      chimeFilter.Q.value = 2.4;
      chimeFilter.connect(chimeGain);
      chimeGain.connect(master);

      const freqs = [1980, 2640, 3520, 4460, 5680];
      for (const f of freqs) {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.value = f;
        osc.connect(chimeFilter);
        osc.start();
        this.chimeOscs.push(osc);
      }
      this.chimeGain = chimeGain;

      // 3. 120 km/h wet tire & highway turbine rush
      const roadSrc = ctx.createBufferSource();
      roadSrc.buffer = nBuf;
      roadSrc.loop = true;
      const roadFilter = ctx.createBiquadFilter();
      roadFilter.type = 'bandpass';
      roadFilter.frequency.value = 420;
      roadFilter.Q.value = 0.9;
      const roadGain = ctx.createGain();
      roadGain.gain.value = 0.0;
      roadSrc.connect(roadFilter);
      roadFilter.connect(roadGain);
      roadGain.connect(master);
      roadSrc.start();
      this.roadGain = roadGain;

      // 4. Pitch-tracked hydraulic servo actuator whine (modulated by |dp/dt|)
      const servoOsc = ctx.createOscillator();
      servoOsc.type = 'sawtooth';
      servoOsc.frequency.value = 320;
      const servoFilter = ctx.createBiquadFilter();
      servoFilter.type = 'bandpass';
      servoFilter.frequency.value = 680;
      servoFilter.Q.value = 4.2;
      const servoGain = ctx.createGain();
      servoGain.gain.value = 0.0;
      servoOsc.connect(servoFilter);
      servoFilter.connect(servoGain);
      servoGain.connect(master);
      servoOsc.start();
      this.servoOsc = servoOsc;
      this.servoFilter = servoFilter;
      this.servoGain = servoGain;

      // 5. 3D HRTF Spatial Panner + Proximity Mechanical Reactor Hum & Micro-Servo Harmonic
      const panner = ctx.createPanner();
      panner.panningModel = 'HRTF';
      panner.distanceModel = 'inverse';
      panner.refDistance = 4.6;
      panner.maxDistance = 48.0;
      panner.rolloffFactor = 1.28;
      panner.coneInnerAngle = 360;
      panner.coneOuterAngle = 360;
      panner.connect(master);
      this.spatialPanner = panner;

      const humFilter = ctx.createBiquadFilter();
      humFilter.type = 'lowpass';
      humFilter.frequency.value = 420;
      humFilter.Q.value = 2.6;

      const humGain = ctx.createGain();
      humGain.gain.value = 0.0;
      humFilter.connect(humGain);
      humGain.connect(panner);

      const reactorCoreOsc = ctx.createOscillator();
      reactorCoreOsc.type = 'sawtooth';
      reactorCoreOsc.frequency.value = 55.0;
      reactorCoreOsc.connect(humFilter);
      reactorCoreOsc.start();

      const reactorOctOsc = ctx.createOscillator();
      reactorOctOsc.type = 'triangle';
      reactorOctOsc.frequency.value = 110.4;
      reactorOctOsc.connect(humFilter);
      reactorOctOsc.start();

      const harmOsc = ctx.createOscillator();
      harmOsc.type = 'triangle';
      harmOsc.frequency.value = 542.0;
      const harmBp = ctx.createBiquadFilter();
      harmBp.type = 'bandpass';
      harmBp.frequency.value = 1120.0;
      harmBp.Q.value = 3.6;
      const harmGain = ctx.createGain();
      harmGain.gain.value = 0.0;
      harmOsc.connect(harmBp);
      harmBp.connect(harmGain);
      harmGain.connect(panner);
      harmOsc.start();

      this.spatialHumFilter = humFilter;
      this.spatialHumGain = humGain;
      this.spatialHarmonicOsc = harmOsc;
      this.spatialHarmonicGain = harmGain;

      // 6. Procedural Horror Audio Modulator Voice Graph (Drone + FM Distorted Shriek)
      const hDroneFilter = ctx.createBiquadFilter();
      hDroneFilter.type = 'lowpass';
      hDroneFilter.frequency.value = 140;
      hDroneFilter.Q.value = 3.6;

      const hDroneGain = ctx.createGain();
      hDroneGain.gain.value = 0.0;
      hDroneFilter.connect(hDroneGain);
      hDroneGain.connect(panner);

      const hDroneOsc = ctx.createOscillator();
      hDroneOsc.type = 'sawtooth';
      hDroneOsc.frequency.value = 40;
      hDroneOsc.connect(hDroneFilter);
      hDroneOsc.start();

      const hSubOsc = ctx.createOscillator();
      hSubOsc.type = 'sine';
      hSubOsc.frequency.value = 20;
      hSubOsc.connect(hDroneFilter);
      hSubOsc.start();

      const hFmModOsc = ctx.createOscillator();
      hFmModOsc.type = 'square';
      hFmModOsc.frequency.value = 780;

      const hFmDepthGain = ctx.createGain();
      hFmDepthGain.gain.value = 0.0;
      hFmModOsc.connect(hFmDepthGain);

      const hShriekOsc = ctx.createOscillator();
      hShriekOsc.type = 'sawtooth';
      hShriekOsc.frequency.value = 540;
      hFmDepthGain.connect(hShriekOsc.frequency);

      const hShriekShaper = ctx.createWaveShaper();
      hShriekShaper.curve = createHorrorDistortionCurve(0.68, 256) as Float32Array;
      hShriekShaper.oversample = '2x';

      const hShriekFilter = ctx.createBiquadFilter();
      hShriekFilter.type = 'bandpass';
      hShriekFilter.frequency.value = 1100;
      hShriekFilter.Q.value = 5.4;

      const hShriekGain = ctx.createGain();
      hShriekGain.gain.value = 0.0;

      hShriekOsc.connect(hShriekShaper);
      hShriekShaper.connect(hShriekFilter);
      hShriekFilter.connect(hShriekGain);
      hShriekGain.connect(panner);

      hFmModOsc.start();
      hShriekOsc.start();

      this.horrorDroneOsc = hDroneOsc;
      this.horrorSubOsc = hSubOsc;
      this.horrorDroneFilter = hDroneFilter;
      this.horrorDroneGain = hDroneGain;
      this.horrorFmModOsc = hFmModOsc;
      this.horrorFmDepthGain = hFmDepthGain;
      this.horrorShriekOsc = hShriekOsc;
      this.horrorShriekShaper = hShriekShaper;
      this.horrorShriekFilter = hShriekFilter;
      this.horrorShriekGain = hShriekGain;
      this.horrorLastDistortionBucket = 68;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.42, this.ctx.currentTime, 0.04);
    }
  }

  public setLabAudioMix(servoWhineGain: number, subBassGain: number): void {
    this.servoWhineMix = clamp(servoWhineGain, 0, 1.5);
    this.subBassMix = clamp(subBassGain, 0, 1.5);
  }

  /**
   * Synthesizes a 3D HRTF-spatialized Cybertronian armor shift-clash (`咔嚓` plate slide
   * + precision titanium gear-ratchet double-click + micro-pneumatic lock hiss) anchored
   * directly at the mecha's live 3D Center-of-Mass.
   */
  public triggerSpatialShiftClash(intensity = 0.8, pitchVariant = 1.0): void {
    this.shiftClashCount++;
    const outTarget = this.spatialPanner ?? this.masterGain;
    if (!this.ctx || !outTarget || this.muted || this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime;
    const amp = clamp(intensity, 0.2, 1.35);
    const pv = clamp(pitchVariant, 0.72, 1.42);
    const nearDetail = 0.45 + 0.55 * this.lastSpatialResult.proximity01;

    // Layer 1: Sliding Cybertronian Titanium Armor Plate Clang
    const slideOsc = this.ctx.createOscillator();
    const slideBp = this.ctx.createBiquadFilter();
    const slideGain = this.ctx.createGain();
    slideOsc.type = 'square';
    slideOsc.frequency.setValueAtTime(1740 * pv, now);
    slideOsc.frequency.exponentialRampToValueAtTime(480 * pv, now + 0.12);
    slideBp.type = 'bandpass';
    slideBp.frequency.setValueAtTime(1420 * pv, now);
    slideBp.Q.value = 3.6;
    slideGain.gain.setValueAtTime(0.18 * amp * Math.max(0.35, this.servoWhineMix), now);
    slideGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.14);
    slideOsc.connect(slideBp);
    slideBp.connect(slideGain);
    slideGain.connect(outTarget);
    slideOsc.start(now);
    slideOsc.stop(now + 0.15);

    // Layer 2: Delayed +46ms Precision Ratchet Interlock Click (`咔-嚓`)
    const lockT = now + 0.046;
    const ratchetOsc = this.ctx.createOscillator();
    const ratchetGain = this.ctx.createGain();
    ratchetOsc.type = 'triangle';
    ratchetOsc.frequency.setValueAtTime(3120 * pv, lockT);
    ratchetOsc.frequency.exponentialRampToValueAtTime(940 * pv, lockT + 0.068);
    ratchetGain.gain.setValueAtTime(0.16 * amp * nearDetail, lockT);
    ratchetGain.gain.exponentialRampToValueAtTime(0.0008, lockT + 0.075);
    ratchetOsc.connect(ratchetGain);
    ratchetGain.connect(outTarget);
    ratchetOsc.start(lockT);
    ratchetOsc.stop(lockT + 0.08);

    // Layer 3: High-frequency Pneumatic Seal Micro-Burst
    if (this.noiseBuffer) {
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 2350;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.14 * amp * nearDetail, now);
      nGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.11);
      nSrc.connect(hp);
      hp.connect(nGain);
      nGain.connect(outTarget);
      nSrc.start(now);
      nSrc.stop(now + 0.12);
    }
  }

  /**
   * Per-frame 3D Spatial Audio synchronization:
   * - Updates Web Audio `AudioListener` 3D pose from the active Three.js camera
   * - Updates `PannerNode` 3D world coordinates to the mecha's live Center-of-Mass
   * - Modulates proximity-based mechanical reactor/servo hum & triggers shift-clash transients
   */
  public updateSpatialPose(
    dt: number,
    camPos: readonly [number, number, number],
    camForward: readonly [number, number, number],
    camUp: readonly [number, number, number],
    mechaPos: readonly [number, number, number],
    progress: number,
    combatActivity01 = 0
  ): void {
    const safeDt = Math.max(0.004, dt);
    this.spatialClashCooldown = Math.max(0, this.spatialClashCooldown - safeDt);
    const morphRateAbs = Math.abs(clamp01(progress) - this.prevSpatialProgress) / safeDt;

    const res = computeSpatialAudioProximity({
      camPos,
      mechaPos,
      prevDistanceM: this.prevSpatialDistM,
      morphRateAbs,
      combatActivity01,
      clashCooldownSec: this.spatialClashCooldown,
    });
    this.lastSpatialResult = res;
    this.prevSpatialDistM = res.distanceM;
    this.prevSpatialProgress = clamp01(progress);

    if (res.shouldTriggerShiftClash) {
      this.triggerSpatialShiftClash(res.clashIntensity, res.clashPitchVariant);
      this.spatialClashCooldown = morphRateAbs > 0.085 ? 0.24 : 0.34;
    }

    if (!this.ctx || this.ctx.state !== 'running' || this.muted) return;

    const finiteOr = (v: number, fallback: number): number => (Number.isFinite(v) ? v : fallback);
    const cx = finiteOr(camPos[0], 0);
    const cy = finiteOr(camPos[1], 3);
    const cz = finiteOr(camPos[2], 12);
    const fx = finiteOr(camForward[0], 0);
    const fy = finiteOr(camForward[1], 0);
    const fz = finiteOr(camForward[2], -1);
    const ux = finiteOr(camUp[0], 0);
    const uy = finiteOr(camUp[1], 1);
    const uz = finiteOr(camUp[2], 0);
    const mx = finiteOr(mechaPos[0], 0);
    const my = finiteOr(mechaPos[1], 2.5);
    const mz = finiteOr(mechaPos[2], 0);

    const now = this.ctx.currentTime;
    const listener = this.ctx.listener;
    if ('positionX' in listener && listener.positionX) {
      listener.positionX.setTargetAtTime(cx, now, 0.025);
      listener.positionY.setTargetAtTime(cy, now, 0.025);
      listener.positionZ.setTargetAtTime(cz, now, 0.025);
      listener.forwardX.setTargetAtTime(fx, now, 0.025);
      listener.forwardY.setTargetAtTime(fy, now, 0.025);
      listener.forwardZ.setTargetAtTime(fz, now, 0.025);
      listener.upX.setTargetAtTime(ux, now, 0.025);
      listener.upY.setTargetAtTime(uy, now, 0.025);
      listener.upZ.setTargetAtTime(uz, now, 0.025);
    } else {
      const legacyListener = listener as unknown as {
        setPosition?: (x: number, y: number, z: number) => void;
        setOrientation?: (
          fx: number,
          fy: number,
          fz: number,
          ux: number,
          uy: number,
          uz: number
        ) => void;
      };
      legacyListener.setPosition?.(cx, cy, cz);
      legacyListener.setOrientation?.(fx, fy, fz, ux, uy, uz);
    }

    if (this.spatialPanner) {
      if ('positionX' in this.spatialPanner && this.spatialPanner.positionX) {
        this.spatialPanner.positionX.setTargetAtTime(mx, now, 0.025);
        this.spatialPanner.positionY.setTargetAtTime(my, now, 0.025);
        this.spatialPanner.positionZ.setTargetAtTime(mz, now, 0.025);
      } else {
        (
          this.spatialPanner as unknown as {
            setPosition?: (x: number, y: number, z: number) => void;
          }
        ).setPosition?.(mx, my, mz);
      }
    }

    if (this.spatialHumGain && this.spatialHumFilter) {
      const mixedHumGain = finiteOr(res.humGain * Math.max(0.25, this.subBassMix), 0.02);
      const humHz = finiteOr(res.humFilterHz, 260);
      this.spatialHumGain.gain.setTargetAtTime(mixedHumGain, now, 0.045);
      this.spatialHumFilter.frequency.setTargetAtTime(humHz, now, 0.045);
    }

    if (this.spatialHarmonicGain && this.spatialHarmonicOsc) {
      const harmAmp = finiteOr(res.actuatorHarmonicGain * Math.max(0.25, this.servoWhineMix), 0.01);
      const harmHz = finiteOr(
        520 + res.proximity01 * 185 + clamp01(combatActivity01) * 140,
        560
      );
      this.spatialHarmonicGain.gain.setTargetAtTime(harmAmp, now, 0.045);
      this.spatialHarmonicOsc.frequency.setTargetAtTime(harmHz, now, 0.045);
    }
  }

  public getSpatialTelemetry(): SpatialAudioTelemetry {
    return {
      distanceM: Number(this.lastSpatialResult.distanceM.toFixed(3)),
      proximity01: Number(this.lastSpatialResult.proximity01.toFixed(3)),
      humGain: Number(this.lastSpatialResult.humGain.toFixed(4)),
      humFilterHz: Math.round(this.lastSpatialResult.humFilterHz),
      actuatorHarmonicGain: Number(this.lastSpatialResult.actuatorHarmonicGain.toFixed(4)),
      shiftClashCount: this.shiftClashCount,
      pannerReady: this.spatialPanner !== null,
    };
  }

  public triggerBrakeHiss(intensity = 0.8): void {
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== 'running' || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const amp = clamp(intensity, 0.15, 1.2);
    const nSrc = this.ctx.createBufferSource();
    nSrc.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2600, now);
    bp.frequency.exponentialRampToValueAtTime(920, now + 0.36);
    bp.Q.value = 1.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.18 * amp, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    nSrc.connect(bp);
    bp.connect(g);
    g.connect(this.spatialPanner ?? this.masterGain);
    nSrc.start(now);
    nSrc.stop(now + 0.40);
  }

  public triggerTitaniumProbePing(): void {
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const freqs = [1480, 2960, 4120];
    for (let i = 0; i < freqs.length; i++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqs[i], now);
      osc.frequency.exponentialRampToValueAtTime(freqs[i] * 0.96, now + 0.24);
      g.gain.setValueAtTime((0.12 * this.servoWhineMix + 0.04) / (1 + i * 0.8), now);
      g.gain.exponentialRampToValueAtTime(0.0008, now + 0.26);
      osc.connect(g);
      g.connect(this.spatialPanner ?? this.masterGain);
      osc.start(now);
      osc.stop(now + 0.28);
    }
  }

  public triggerHeavyImpact(intensity = 1.0): void {
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const amp = clamp(intensity, 0.2, 1.4);
    const spatialOut = this.spatialPanner ?? this.masterGain;

    // Sub-bass seismic 42Hz -> 28Hz titanium latch drop scaled by subBassMix
    const kickOsc = this.ctx.createOscillator();
    const kickGain = this.ctx.createGain();
    kickOsc.type = 'sine';
    kickOsc.frequency.setValueAtTime(84, now);
    kickOsc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
    kickOsc.frequency.exponentialRampToValueAtTime(28, now + 0.38);
    kickGain.gain.setValueAtTime(0.62 * amp * Math.max(0.15, this.subBassMix), now);
    kickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    kickOsc.connect(kickGain);
    kickGain.connect(this.masterGain);
    kickOsc.start(now);
    kickOsc.stop(now + 0.46);

    // Metallic armor latch clang (3D spatialized!)
    const clangOsc = this.ctx.createOscillator();
    const clangGain = this.ctx.createGain();
    clangOsc.type = 'square';
    clangOsc.frequency.setValueAtTime(920, now);
    clangOsc.frequency.exponentialRampToValueAtTime(240, now + 0.14);
    clangGain.gain.setValueAtTime(0.16 * amp, now);
    clangGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    clangOsc.connect(clangGain);
    clangGain.connect(spatialOut);
    clangOsc.start(now);
    clangOsc.stop(now + 0.18);

    // High-pressure pneumatic spark hiss
    if (this.noiseBuffer) {
      const nSrc = this.ctx.createBufferSource();
      nSrc.buffer = this.noiseBuffer;
      const hp = this.ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 1800;
      const nGain = this.ctx.createGain();
      nGain.gain.setValueAtTime(0.22 * amp, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
      nSrc.connect(hp);
      hp.connect(nGain);
      nGain.connect(spatialOut);
      nSrc.start(now);
      nSrc.stop(now + 0.26);
    }
  }

  public triggerCannonCharge(durationSec = 0.36): void {
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const dur = clamp(durationSec, 0.18, 1.2);
    const spatialOut = this.spatialPanner ?? this.masterGain;

    // Rising superconducting capacitor turbine whine (180Hz -> 1420Hz)
    const capOsc = this.ctx.createOscillator();
    const capGain = this.ctx.createGain();
    capOsc.type = 'sawtooth';
    capOsc.frequency.setValueAtTime(185, now);
    capOsc.frequency.exponentialRampToValueAtTime(1420, now + dur);

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(420, now);
    bp.frequency.exponentialRampToValueAtTime(2400, now + dur);
    bp.Q.value = 3.4;

    capGain.gain.setValueAtTime(0.01, now);
    capGain.gain.linearRampToValueAtTime(0.24, now + dur * 0.88);
    capGain.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.04);

    capOsc.connect(bp);
    bp.connect(capGain);
    capGain.connect(spatialOut);
    capOsc.start(now);
    capOsc.stop(now + dur + 0.05);

    // Low-end magnetic containment hum
    const humOsc = this.ctx.createOscillator();
    const humGain = this.ctx.createGain();
    humOsc.type = 'triangle';
    humOsc.frequency.setValueAtTime(58, now);
    humOsc.frequency.linearRampToValueAtTime(132, now + dur);
    humGain.gain.setValueAtTime(0.01, now);
    humGain.gain.linearRampToValueAtTime(0.28, now + dur * 0.9);
    humGain.gain.exponentialRampToValueAtTime(0.001, now + dur + 0.04);
    humOsc.connect(humGain);
    humGain.connect(spatialOut);
    humOsc.start(now);
    humOsc.stop(now + dur + 0.05);
  }

  public triggerHeavyMeleeStrike(step: 1 | 2 | 3 = 1): void {
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const pitchMult = step === 1 ? 1.0 : step === 2 ? 1.18 : 0.86;
    const spatialOut = this.spatialPanner ?? this.masterGain;

    // Molten plasma war-blade cleave harmonic + crunchy hitstop sub-thump
    const bladeOsc = this.ctx.createOscillator();
    const bladeGain = this.ctx.createGain();
    bladeOsc.type = 'sawtooth';
    bladeOsc.frequency.setValueAtTime(740 * pitchMult, now);
    bladeOsc.frequency.exponentialRampToValueAtTime(165 * pitchMult, now + 0.20);
    bladeOsc.frequency.exponentialRampToValueAtTime(420 * pitchMult, now + 0.40);
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1550 * pitchMult, now);
    bp.frequency.exponentialRampToValueAtTime(480, now + 0.38);
    bp.Q.value = 2.4;
    bladeGain.gain.setValueAtTime(0.28, now);
    bladeGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    bladeOsc.connect(bp);
    bp.connect(bladeGain);
    bladeGain.connect(spatialOut);
    bladeOsc.start(now);
    bladeOsc.stop(now + 0.44);

    if (this.noiseBuffer) {
      const whoosh = this.ctx.createBufferSource();
      whoosh.buffer = this.noiseBuffer;
      const wFilter = this.ctx.createBiquadFilter();
      wFilter.type = 'bandpass';
      wFilter.frequency.setValueAtTime(880, now);
      wFilter.frequency.exponentialRampToValueAtTime(3100 * pitchMult, now + 0.14);
      wFilter.frequency.exponentialRampToValueAtTime(420, now + 0.38);
      wFilter.Q.value = 1.3;
      const wGain = this.ctx.createGain();
      wGain.gain.setValueAtTime(0.32, now);
      wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.40);
      whoosh.connect(wFilter);
      wFilter.connect(wGain);
      wGain.connect(spatialOut);
      whoosh.start(now);
      whoosh.stop(now + 0.42);
    }

    // Crunchy armor-cleaving hitstop transient at +0.09s
    const hitTime = now + 0.08;
    const subOsc = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    subOsc.type = 'sine';
    subOsc.frequency.setValueAtTime(step === 3 ? 142 : 108, hitTime);
    subOsc.frequency.exponentialRampToValueAtTime(28, hitTime + 0.26);
    subGain.gain.setValueAtTime(step === 3 ? 0.56 : 0.38, hitTime);
    subGain.gain.exponentialRampToValueAtTime(0.001, hitTime + 0.28);
    subOsc.connect(subGain);
    subGain.connect(this.masterGain);
    subOsc.start(hitTime);
    subOsc.stop(hitTime + 0.30);
  }

  public triggerEnergySlash(): void {
    this.triggerHeavyMeleeStrike(1);
  }

  public triggerPlasmaCannonBlast(): void {
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const spatialOut = this.spatialPanner ?? this.masterGain;

    // 1. Supersonic electromagnetic rail-crack + plasma whip
    const railOsc = this.ctx.createOscillator();
    const railGain = this.ctx.createGain();
    railOsc.type = 'sawtooth';
    railOsc.frequency.setValueAtTime(1920, now);
    railOsc.frequency.exponentialRampToValueAtTime(44, now + 0.30);
    railGain.gain.setValueAtTime(0.44, now);
    railGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
    railOsc.connect(railGain);
    railGain.connect(spatialOut);
    railOsc.start(now);
    railOsc.stop(now + 0.36);

    this.triggerHeavyImpact(0.85);

    // 2. Delayed +0.20s downrange plasma fireball detonation boom!
    const boomTime = now + 0.20;
    const boomOsc = this.ctx.createOscillator();
    const boomGain = this.ctx.createGain();
    boomOsc.type = 'sine';
    boomOsc.frequency.setValueAtTime(96, boomTime);
    boomOsc.frequency.exponentialRampToValueAtTime(22, boomTime + 0.48);
    boomGain.gain.setValueAtTime(0.52, boomTime);
    boomGain.gain.exponentialRampToValueAtTime(0.001, boomTime + 0.52);
    boomOsc.connect(boomGain);
    boomGain.connect(this.masterGain);
    boomOsc.start(boomTime);
    boomOsc.stop(boomTime + 0.54);
  }

  public triggerJetpackBoost(durationSec = 1.1): void {
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const dur = clamp(durationSec, 0.3, 2.5);
    const spatialOut = this.spatialPanner ?? this.masterGain;

    // Twin turbine whine + afterburner roar
    const turbOsc = this.ctx.createOscillator();
    const turbGain = this.ctx.createGain();
    turbOsc.type = 'sawtooth';
    turbOsc.frequency.setValueAtTime(210, now);
    turbOsc.frequency.exponentialRampToValueAtTime(580, now + dur * 0.45);
    turbOsc.frequency.exponentialRampToValueAtTime(320, now + dur);
    turbGain.gain.setValueAtTime(0.01, now);
    turbGain.gain.linearRampToValueAtTime(0.14, now + 0.12);
    turbGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    turbOsc.connect(turbGain);
    turbGain.connect(spatialOut);
    turbOsc.start(now);
    turbOsc.stop(now + dur + 0.04);

    if (this.noiseBuffer) {
      const jetNoise = this.ctx.createBufferSource();
      jetNoise.buffer = this.noiseBuffer;
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'bandpass';
      lp.frequency.setValueAtTime(360, now);
      lp.frequency.linearRampToValueAtTime(780, now + dur * 0.5);
      lp.Q.value = 0.8;
      const jGain = this.ctx.createGain();
      jGain.gain.setValueAtTime(0.01, now);
      jGain.gain.linearRampToValueAtTime(0.24, now + 0.14);
      jGain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      jetNoise.connect(lp);
      lp.connect(jGain);
      jGain.connect(spatialOut);
      jetNoise.start(now);
      jetNoise.stop(now + dur + 0.04);
    }
  }

  public triggerMatrixResonance(): void {
    if (!this.ctx || !this.masterGain || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const spatialOut = this.spatialPanner ?? this.masterGain;
    const chord = [110, 164.81, 220, 329.63, 440, 659.25];
    for (let i = 0; i < chord.length; i++) {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = i < 2 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(chord[i] * 0.98, now);
      osc.frequency.linearRampToValueAtTime(chord[i] * 1.02, now + 1.35);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1850;
      g.gain.setValueAtTime(0.005, now);
      g.gain.linearRampToValueAtTime(0.085 / (1 + i * 0.25), now + 0.22);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.45);
      osc.connect(lp);
      lp.connect(g);
      g.connect(spatialOut);
      osc.start(now);
      osc.stop(now + 1.5);
    }
  }

  public update(dt: number, elapsedSec: number, progress: number, roadSpeedMps?: number): void {
    if (!this.ctx || this.ctx.state !== 'running' || this.muted) {
      this.prevProgress = progress;
      return;
    }

    const now = this.ctx.currentTime;
    const p = clamp01(progress);
    const speed = Math.abs(p - this.prevProgress) / Math.max(0.004, dt);
    const storm = Math.sin(Math.PI * p);
    const nearBoost = 0.72 + 0.56 * this.lastSpatialResult.proximity01;

    if (this.subGain && this.subFilter) {
      const targetSub = (storm * 0.42 + clamp01(speed * 0.4) * 0.18) * this.subBassMix * nearBoost;
      this.subGain.gain.setTargetAtTime(targetSub, now, 0.05);
      this.subFilter.frequency.setTargetAtTime(68 + storm * 220, now, 0.05);
    }

    if (this.servoGain && this.servoOsc && this.servoFilter) {
      const rateNorm = clamp01(speed * 1.65);
      const servoAmp = rateNorm * 0.14 * this.servoWhineMix * nearBoost;
      const pitchHz = 260 + rateNorm * 1380 + Math.sin(elapsedSec * 22.0) * 38 * rateNorm;
      this.servoGain.gain.setTargetAtTime(servoAmp, now, 0.03);
      this.servoOsc.frequency.setTargetAtTime(pitchHz, now, 0.03);
      this.servoFilter.frequency.setTargetAtTime(pitchHz * 1.65, now, 0.03);
    }

    if (this.chimeGain) {
      const shimmer =
        (storm * 0.07 + clamp01(speed * 0.65) * 0.11) *
        this.servoWhineMix *
        nearBoost *
        (0.75 + 0.25 * Math.sin(elapsedSec * 28));
      this.chimeGain.gain.setTargetAtTime(shimmer, now, 0.035);
      const baseF = [1980, 2640, 3520, 4460, 5680];
      for (let i = 0; i < this.chimeOscs.length; i++) {
        const mod = 1 + 0.06 * Math.sin(elapsedSec * (11 + i * 3.7) + p * 18);
        this.chimeOscs[i].frequency.setTargetAtTime(baseF[i] * mod, now, 0.03);
      }
    }

    if (this.roadGain) {
      const cruise =
        roadSpeedMps !== undefined
          ? clamp01(roadSpeedMps / 18.0)
          : 1 - clamp01((p - 0.04) / 0.18);
      this.roadGain.gain.setTargetAtTime(cruise * 0.075, now, 0.06);
    }

    // Trigger mechanical lock-in clacks across Phase 1 (0.16), Phase 2 (0.52), and Phase 3 (0.94)
    this.slamCooldown = Math.max(0, this.slamCooldown - dt);
    if (this.slamCooldown <= 0) {
      if (this.prevProgress < 0.16 && p >= 0.16) {
        this.triggerHeavyImpact(0.55);
        this.triggerSpatialShiftClash(0.72, 1.06);
        this.slamCooldown = 0.16;
      } else if (this.prevProgress < 0.52 && p >= 0.52) {
        this.triggerHeavyImpact(0.72);
        this.triggerSpatialShiftClash(0.86, 0.94);
        this.slamCooldown = 0.18;
      } else if (this.prevProgress < 0.94 && p >= 0.94) {
        this.triggerHeavyImpact(1.22);
        this.triggerSpatialShiftClash(1.12, 1.15);
        this.slamCooldown = 0.25;
      } else if (this.prevProgress > 0.04 && p <= 0.02) {
        this.triggerHeavyImpact(0.78);
        this.triggerSpatialShiftClash(0.82, 0.88);
        this.slamCooldown = 0.25;
      }
    }

    this.prevProgress = p;
  }

  /**
   * Drives the Web Audio procedural Horror Audio Modulator every animation frame,
   * locking drone & FM distorted-shriek frequencies to the active Nightmare Horror
   * entity's real-time animation cadence and Anomaly Behavior rhythm.
   */
  public updateHorrorModulator(
    charId: string,
    elapsedSec: number,
    progress: number,
    anomalyBehaviorMode: AnomalyBehaviorMode,
    anomalyBehaviorIntensity: number,
    config: HorrorAudioModulatorConfig
  ): void {
    const mod = evaluateHorrorAudioModulationInPlace(
      charId,
      elapsedSec,
      progress,
      anomalyBehaviorMode,
      anomalyBehaviorIntensity,
      config,
      this.horrorModScratch
    );

    if (
      !this.ctx ||
      this.ctx.state !== 'running' ||
      !this.horrorDroneOsc ||
      !this.horrorSubOsc ||
      !this.horrorDroneFilter ||
      !this.horrorDroneGain ||
      !this.horrorShriekOsc ||
      !this.horrorFmModOsc ||
      !this.horrorFmDepthGain ||
      !this.horrorShriekShaper ||
      !this.horrorShriekFilter ||
      !this.horrorShriekGain
    ) {
      return;
    }

    const now = this.ctx.currentTime;
    if (!mod.active || this.muted) {
      this.horrorDroneGain.gain.setTargetAtTime(0, now, 0.045);
      this.horrorShriekGain.gain.setTargetAtTime(0, now, 0.045);
      this.horrorFmDepthGain.gain.setTargetAtTime(0, now, 0.045);
      return;
    }

    // Sync character oscillator waveform timbre only when character changes
    if (this.horrorLastCharId !== charId) {
      const profile = getHorrorAudioProfile(charId);
      if (profile) {
        this.horrorDroneOsc.type = profile.droneOscType;
        this.horrorShriekOsc.type = profile.shriekOscType;
        this.horrorFmModOsc.type = profile.fmModOscType;
      }
      this.horrorLastCharId = charId;
    }

    // Recompute distortion waveshaper curve only when quantized drive changes (>= 4% step)
    const distBucket = Math.round(mod.distortionDrive01 * 25);
    if (distBucket !== this.horrorLastDistortionBucket) {
      this.horrorShriekShaper.curve = createHorrorDistortionCurve(
        mod.distortionDrive01,
        256
      ) as Float32Array;
      this.horrorLastDistortionBucket = distBucket;
    }

    // Smooth real-time frequency modulation driven by animation cadence
    this.horrorDroneOsc.frequency.setTargetAtTime(mod.droneFreqHz, now, 0.028);
    this.horrorSubOsc.frequency.setTargetAtTime(mod.subFreqHz, now, 0.032);
    this.horrorDroneFilter.frequency.setTargetAtTime(mod.droneFilterHz, now, 0.032);
    this.horrorDroneGain.gain.setTargetAtTime(mod.droneGain, now, 0.04);

    this.horrorShriekOsc.frequency.setTargetAtTime(mod.shriekFreqHz, now, 0.022);
    this.horrorFmModOsc.frequency.setTargetAtTime(mod.fmModFreqHz, now, 0.024);
    this.horrorFmDepthGain.gain.setTargetAtTime(mod.fmDepthHz, now, 0.026);
    this.horrorShriekFilter.frequency.setTargetAtTime(mod.shriekFilterHz, now, 0.028);
    this.horrorShriekFilter.Q.setTargetAtTime(mod.shriekFilterQ, now, 0.04);
    this.horrorShriekGain.gain.setTargetAtTime(mod.shriekGain, now, 0.032);
  }

  /**
   * Unlocks Web Audio on explicit user click and fires a 1.05s procedural horror
   * acoustic preview sweep (low-freq dread drone or FM distorted shriek) for the selected horror character.
   */
  public triggerHorrorAuditionBurst(
    charId: string,
    config: HorrorAudioModulatorConfig
  ): void {
    this.unlock();
    const profile = getHorrorAudioProfile(charId);
    if (!profile || !this.ctx || !this.masterGain || this.muted) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    const spatialOut = this.spatialPanner ?? this.masterGain;
    const gainScale = clamp(config.masterGain, 0.15, 1.2);
    const modDepth = clamp(config.modDepth, 0.2, 1.8);
    const dist = clamp01(config.distortion);

    const emphasizeShriek =
      config.modeOverride === 'distorted_shriek' ||
      (config.modeOverride === 'character_auto' && profile.voiceKind !== 'low_freq_drone');
    const emphasizeDrone =
      config.modeOverride === 'low_freq_drone' ||
      (config.modeOverride === 'character_auto' && profile.voiceKind !== 'distorted_shriek');

    // 1. Sub-bass horror drone swell
    const dOsc = this.ctx.createOscillator();
    dOsc.type = profile.droneOscType;
    dOsc.frequency.setValueAtTime(profile.baseDroneHz, now);
    dOsc.frequency.exponentialRampToValueAtTime(
      clamp(profile.baseDroneHz + profile.droneSweepHz * modDepth, 24, 150),
      now + 0.42
    );
    dOsc.frequency.exponentialRampToValueAtTime(
      clamp(profile.baseDroneHz * 0.86, 20, 110),
      now + 1.05
    );
    const dLp = this.ctx.createBiquadFilter();
    dLp.type = 'lowpass';
    dLp.frequency.setValueAtTime(120, now);
    dLp.frequency.linearRampToValueAtTime(340, now + 0.4);
    dLp.frequency.linearRampToValueAtTime(95, now + 1.05);
    dLp.Q.value = 4.2;
    const dGain = this.ctx.createGain();
    const dPeak = (emphasizeDrone ? 0.22 : 0.11) * gainScale;
    dGain.gain.setValueAtTime(0.002, now);
    dGain.gain.linearRampToValueAtTime(dPeak, now + 0.14);
    dGain.gain.exponentialRampToValueAtTime(0.001, now + 1.08);
    dOsc.connect(dLp);
    dLp.connect(dGain);
    dGain.connect(spatialOut);
    dOsc.start(now);
    dOsc.stop(now + 1.12);

    // 2. FM distorted shriek sweep
    const fmOsc = this.ctx.createOscillator();
    fmOsc.type = profile.fmModOscType;
    fmOsc.frequency.setValueAtTime(profile.baseShriekHz * profile.fmCarrierRatio, now);
    const fmGain = this.ctx.createGain();
    fmGain.gain.setValueAtTime(profile.baseFmDepthHz * 0.4 * modDepth, now);
    fmGain.gain.linearRampToValueAtTime(profile.baseFmDepthHz * 1.45 * modDepth, now + 0.36);
    fmGain.gain.exponentialRampToValueAtTime(24, now + 1.02);
    fmOsc.connect(fmGain);

    const sOsc = this.ctx.createOscillator();
    sOsc.type = profile.shriekOscType;
    sOsc.frequency.setValueAtTime(profile.baseShriekHz * 0.85, now);
    sOsc.frequency.exponentialRampToValueAtTime(
      clamp(profile.baseShriekHz + profile.shriekSweepHz * 0.82 * modDepth, 220, 2900),
      now + 0.38
    );
    sOsc.frequency.exponentialRampToValueAtTime(
      clamp(profile.baseShriekHz * 0.62, 160, 1400),
      now + 1.02
    );
    fmGain.connect(sOsc.frequency);

    const shaper = this.ctx.createWaveShaper();
    shaper.curve = createHorrorDistortionCurve(
      clamp01(0.35 + dist * 0.65),
      256
    ) as Float32Array;
    const sBp = this.ctx.createBiquadFilter();
    sBp.type = 'bandpass';
    sBp.frequency.setValueAtTime(profile.formantCenterHz, now);
    sBp.frequency.linearRampToValueAtTime(
      clamp(profile.formantCenterHz + profile.formantSweepHz * 0.85, 360, 4200),
      now + 0.38
    );
    sBp.Q.value = profile.formantQ;
    const sGain = this.ctx.createGain();
    const sPeak = (emphasizeShriek ? 0.14 : 0.055) * gainScale;
    sGain.gain.setValueAtTime(0.002, now);
    sGain.gain.linearRampToValueAtTime(sPeak, now + 0.1);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 1.04);

    sOsc.connect(shaper);
    shaper.connect(sBp);
    sBp.connect(sGain);
    sGain.connect(spatialOut);

    fmOsc.start(now);
    sOsc.start(now);
    fmOsc.stop(now + 1.08);
    sOsc.stop(now + 1.08);
  }

  public getHorrorAudioTelemetry(): HorrorAudioTelemetry {
    const m = this.horrorModScratch;
    const profile = getHorrorAudioProfile(m.characterId);
    const voiceLabel =
      m.voiceKind === 'low_freq_drone'
        ? '低频嗡嗡声'
        : m.voiceKind === 'distorted_shriek'
          ? '扭曲尖叫声'
          : '低频嗡鸣 + 扭曲尖啸';
    return {
      active: m.active,
      characterId: m.characterId,
      profileTitle: profile ? profile.profileTitle : '未激活（非恐怖实体）',
      voiceLabel,
      cadenceEnergy01: m.cadenceEnergy01,
      droneFreqHz: m.droneFreqHz,
      shriekFreqHz: m.shriekFreqHz,
      fmDepthHz: m.fmDepthHz,
      filterCutoffHz: m.shriekFilterHz,
      distortionDrive01: m.distortionDrive01,
      outputGain: m.outputGain,
      audioContextState: this.ctx ? this.ctx.state : 'idle',
    };
  }

  public dispose(): void {
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
