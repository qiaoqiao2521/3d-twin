/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CybertronCharacterId } from '../forge/forgeCharacters';

export const MARINE_ABYSSAL_IDS: readonly CybertronCharacterId[] = [
  'b_whale',
  'b_shark',
  'm_octopus',
  'm_mantaray',
  'm_crab',
  'm_seahorse',
  'm_anglerfish',
  'm_jellyfish',
  'm_nautilus',
  'm_orca',
  'm_squid',
  'm_eel',
] as const;

export const AERIAL_WING_IDS: readonly CybertronCharacterId[] = [
  'superion',
  'skydragon',
  'j_pteranodon',
  'b_bat',
  'b_owl',
  'cyber_falcon',
  'b_crane',
  'b_peacock',
  'i_dragonfly',
  'i_hornet',
  'i_butterfly',
  'sh_zhuque',
  'sh_qinglong',
  'v_valkyrie',
] as const;

export function isMarineAbyssalCharacter(charId: CybertronCharacterId): boolean {
  return (
    charId === 'b_whale' ||
    charId === 'b_shark' ||
    charId === 'm_octopus' ||
    charId === 'm_mantaray' ||
    charId === 'm_crab' ||
    charId === 'm_seahorse' ||
    charId === 'm_anglerfish' ||
    charId === 'm_jellyfish' ||
    charId === 'm_nautilus' ||
    charId === 'm_orca' ||
    charId === 'm_squid' ||
    charId === 'm_eel'
  );
}

export function isAerialWingCharacter(charId: CybertronCharacterId): boolean {
  return (
    charId === 'superion' ||
    charId === 'skydragon' ||
    charId === 'j_pteranodon' ||
    charId === 'b_bat' ||
    charId === 'b_owl' ||
    charId === 'cyber_falcon' ||
    charId === 'b_crane' ||
    charId === 'b_peacock' ||
    charId === 'i_dragonfly' ||
    charId === 'i_hornet' ||
    charId === 'i_butterfly' ||
    charId === 'sh_zhuque' ||
    charId === 'sh_qinglong' ||
    charId === 'v_valkyrie'
  );
}

export interface WingSpec {
  halfSpanM: number;
  wingRootYAlt: number;
  wingRootYMecha: number;
  wingZAlt: number;
  wingZMecha: number;
  flapFreqHz: number;
  flapAmpRad: number;
  vortexColorHex: string;
}

export function getAerialWingSpec(charId: CybertronCharacterId): WingSpec {
  switch (charId) {
    case 'j_pteranodon':
      return {
        halfSpanM: 3.9,
        wingRootYAlt: 2.35,
        wingRootYMecha: 4.1,
        wingZAlt: 0.15,
        wingZMecha: -0.45,
        flapFreqHz: 0.82,
        flapAmpRad: 0.56,
        vortexColorHex: '#fb7185',
      };
    case 'b_bat':
      return {
        halfSpanM: 3.45,
        wingRootYAlt: 2.15,
        wingRootYMecha: 3.95,
        wingZAlt: 0.08,
        wingZMecha: -0.35,
        flapFreqHz: 1.05,
        flapAmpRad: 0.58,
        vortexColorHex: '#c084fc',
      };
    case 'b_owl':
      return {
        halfSpanM: 3.1,
        wingRootYAlt: 2.25,
        wingRootYMecha: 3.85,
        wingZAlt: -0.05,
        wingZMecha: -0.38,
        flapFreqHz: 0.92,
        flapAmpRad: 0.50,
        vortexColorHex: '#fbbf24',
      };
    case 'cyber_falcon':
      return {
        halfSpanM: 3.35,
        wingRootYAlt: 2.45,
        wingRootYMecha: 4.65,
        wingZAlt: -0.1,
        wingZMecha: -0.68,
        flapFreqHz: 1.15,
        flapAmpRad: 0.44,
        vortexColorHex: '#22d3ee',
      };
    case 'superion':
      return {
        halfSpanM: 3.55,
        wingRootYAlt: 1.65,
        wingRootYMecha: 4.55,
        wingZAlt: -0.55,
        wingZMecha: -0.62,
        flapFreqHz: 1.25,
        flapAmpRad: 0.24,
        vortexColorHex: '#38bdf8',
      };
    case 'skydragon':
      return {
        halfSpanM: 2.85,
        wingRootYAlt: 2.65,
        wingRootYMecha: 4.6,
        wingZAlt: -0.25,
        wingZMecha: -0.42,
        flapFreqHz: 0.95,
        flapAmpRad: 0.36,
        vortexColorHex: '#2dd4bf',
      };
    case 'b_crane':
      return {
        halfSpanM: 2.95,
        wingRootYAlt: 2.2,
        wingRootYMecha: 4.2,
        wingZAlt: -0.15,
        wingZMecha: -0.32,
        flapFreqHz: 0.78,
        flapAmpRad: 0.44,
        vortexColorHex: '#f8fafc',
      };
    case 'i_dragonfly':
      return {
        halfSpanM: 3.4,
        wingRootYAlt: 2.74,
        wingRootYMecha: 4.38,
        wingZAlt: 0.62,
        wingZMecha: -0.42,
        flapFreqHz: 2.35,
        flapAmpRad: 0.34,
        vortexColorHex: '#38bdf8',
      };
    case 'i_hornet':
      return {
        halfSpanM: 2.95,
        wingRootYAlt: 2.74,
        wingRootYMecha: 4.44,
        wingZAlt: 0.56,
        wingZMecha: -0.44,
        flapFreqHz: 2.85,
        flapAmpRad: 0.30,
        vortexColorHex: '#fbbf24',
      };
    case 'i_butterfly':
      return {
        halfSpanM: 3.35,
        wingRootYAlt: 2.62,
        wingRootYMecha: 4.22,
        wingZAlt: 0.28,
        wingZMecha: -0.40,
        flapFreqHz: 0.72,
        flapAmpRad: 0.68,
        vortexColorHex: '#818cf8',
      };
    case 'sh_zhuque':
      return {
        halfSpanM: 3.35,
        wingRootYAlt: 2.15,
        wingRootYMecha: 4.72,
        wingZAlt: 0.25,
        wingZMecha: -0.44,
        flapFreqHz: 0.92,
        flapAmpRad: 0.54,
        vortexColorHex: '#f97316',
      };
    case 'sh_qinglong':
      return {
        halfSpanM: 2.85,
        wingRootYAlt: 1.95,
        wingRootYMecha: 4.55,
        wingZAlt: 0.0,
        wingZMecha: -0.44,
        flapFreqHz: 1.05,
        flapAmpRad: 0.42,
        vortexColorHex: '#2dd4bf',
      };
    case 'v_valkyrie':
      return {
        halfSpanM: 3.65,
        wingRootYAlt: 2.08,
        wingRootYMecha: 5.15,
        wingZAlt: 0.20,
        wingZMecha: -0.56,
        flapFreqHz: 0.86,
        flapAmpRad: 0.48,
        vortexColorHex: '#38bdf8',
      };
    case 'b_peacock':
    default:
      return {
        halfSpanM: 2.65,
        wingRootYAlt: 2.1,
        wingRootYMecha: 4.1,
        wingZAlt: -0.55,
        wingZMecha: -0.55,
        flapFreqHz: 0.75,
        flapAmpRad: 0.34,
        vortexColorHex: '#34d399',
      };
  }
}

export interface AeroWingPhysicsState {
  active: boolean;
  /** Live wingbeat phase in radians */
  flapPhaseRad: number;
  /** Instantaneous wingtip flap angle (rad, positive = upward, negative = downward) */
  flapAngleRad: number;
  /** Normalized downstroke velocity [0..1] peaking during the power downstroke */
  downstrokePower01: number;
  /** Ground-effect downwash pressure intensity [0..1] acting on floor/air below wings */
  downwashIntensity01: number;
  /** Aerodynamic wingtip vortex circulation intensity [0..1] */
  vortexStrength01: number;
  /** Aerodynamic vertical lift bob (meters) coupled to wingbeat */
  liftSurgeY: number;
  /** Live left & right wingtip world-relative offsets [x, y, z] */
  tipLeftLocal: [number, number, number];
  tipRightLocal: [number, number, number];
  /** True on the exact tick a power downstroke crosses peak thrust (fires a gust ring!) */
  downstrokeGustTrigger: boolean;
}

export function createAeroWingPhysicsState(): AeroWingPhysicsState {
  return {
    active: false,
    flapPhaseRad: 0,
    flapAngleRad: 0,
    downstrokePower01: 0,
    downwashIntensity01: 0,
    vortexStrength01: 0,
    liftSurgeY: 0,
    tipLeftLocal: [-2.8, 2.2, 0],
    tipRightLocal: [2.8, 2.2, 0],
    downstrokeGustTrigger: false,
  };
}

/**
 * Pure, zero-GC aerodynamic wingbeat & downwash airflow solver.
 * Couples wingbeat frequency, forward airspeed, bank angle, and ground-effect height
 * into live wingtip coordinates, downwash air pressure, and vortex strength.
 */
export function stepAeroWingPhysicsInPlace(
  charId: CybertronCharacterId,
  dt: number,
  progress: number,
  forwardSpeedMps: number,
  bankAngleRad: number,
  actorAltitudeY: number,
  actionBoost01: number,
  state: AeroWingPhysicsState
): AeroWingPhysicsState {
  if (!isAerialWingCharacter(charId)) {
    state.active = false;
    state.downstrokePower01 = 0;
    state.downwashIntensity01 = 0;
    state.vortexStrength01 = 0;
    state.liftSurgeY = 0;
    state.downstrokeGustTrigger = false;
    return state;
  }

  state.active = true;
  const spec = getAerialWingSpec(charId);
  const safeDt = Math.min(0.1, Math.max(0.001, dt));
  const speedNorm = Math.min(1.5, Math.abs(forwardSpeedMps) / 18.0);
  const freqHz = spec.flapFreqHz * (1.0 + speedNorm * 0.42 + actionBoost01 * 0.65);

  const prevSin = Math.sin(state.flapPhaseRad);
  state.flapPhaseRad = (state.flapPhaseRad + safeDt * freqHz * Math.PI * 2) % (Math.PI * 200);
  const curSin = Math.sin(state.flapPhaseRad);
  const curCos = Math.cos(state.flapPhaseRad);
  const curSin2 = Math.sin(state.flapPhaseRad * 2.0);

  // Character-distinct aerodynamic wingbeat waveforms (eliminating identical sine-wave flapping!):
  const isNocturnalGlide = charId === 'b_bat' || charId === 'b_owl';
  const isInsectHover = charId === 'i_dragonfly' || charId === 'i_hornet';
  const isCelestialFloat = charId === 'i_butterfly' || charId === 'b_crane' || charId === 'b_peacock' || charId === 'skydragon';

  // Nocturnal hunters pull deep power downstrokes followed by lingering silent glide stalls;
  // Hovering insects run crisp figure-8 harmonic buzz; Butterflies/Cranes float with double-wave loft!
  const shapedWave = isNocturnalGlide
    ? curSin + 0.24 * curSin2
    : isInsectHover
      ? curSin * 0.82 + 0.18 * Math.sin(state.flapPhaseRad * 3.0)
      : isCelestialFloat
        ? curSin * 0.88 - 0.16 * curSin2
        : curSin;

  // Downstroke occurs when derivative of sin(phase) = cos(phase) is negative!
  const downstrokeRaw = Math.max(0, -curCos);
  const amp = spec.flapAmpRad * (0.72 + speedNorm * 0.25 + actionBoost01 * 0.35);
  state.flapAngleRad = shapedWave * amp;
  state.downstrokePower01 = Math.min(1.0, downstrokeRaw * (0.58 + speedNorm * 0.32 + actionBoost01 * 0.4));

  // Trigger a discrete ground-effect downwash gust ring right as wing sweeps through mid-downstroke
  state.downstrokeGustTrigger = prevSin >= 0 && curSin < 0;

  // Ground-effect pressure decays smoothly with altitude above y = 0
  const groundEffect = 1.0 / (1.0 + Math.max(0, actorAltitudeY) * 0.22);
  state.downwashIntensity01 = Math.min(
    1.0,
    (state.downstrokePower01 * 0.85 + speedNorm * 0.25 + actionBoost01 * 0.35) * groundEffect
  );

  // Wingtip vortex circulation Gamma ~ Lift / (rho * V * span) + flap angular velocity
  state.vortexStrength01 = Math.min(
    1.0,
    0.28 + speedNorm * 0.52 + state.downstrokePower01 * 0.42 + Math.abs(bankAngleRad) * 0.65
  );

  // Aerodynamic lift pulse lags peak downstroke slightly, scaled by flight biomechanics
  const liftScale = isCelestialFloat ? 0.22 : isNocturnalGlide ? 0.19 : isInsectHover ? 0.08 : 0.13;
  state.liftSurgeY = -curCos * liftScale * (0.5 + actionBoost01 * 0.5);

  const p = Math.max(0, Math.min(1, progress));
  const rootY = spec.wingRootYAlt * (1 - p) + spec.wingRootYMecha * p;
  const rootZ = spec.wingZAlt * (1 - p) + spec.wingZMecha * p;
  const effectiveSpan = spec.halfSpanM * (1 - p * 0.24);
  const wingRollL = -state.flapAngleRad + bankAngleRad * 0.65;
  const wingRollR = state.flapAngleRad + bankAngleRad * 0.65;

  state.tipLeftLocal[0] = -Math.cos(wingRollL) * effectiveSpan;
  state.tipLeftLocal[1] = Math.max(0.25, rootY - Math.sin(wingRollL) * effectiveSpan);
  state.tipLeftLocal[2] = rootZ - Math.abs(curSin) * 0.28;

  state.tipRightLocal[0] = Math.cos(wingRollR) * effectiveSpan;
  state.tipRightLocal[1] = Math.max(0.25, rootY + Math.sin(wingRollR) * effectiveSpan);
  state.tipRightLocal[2] = rootZ - Math.abs(curSin) * 0.28;

  return state;
}

export interface HydroWaterPhysicsState {
  active: boolean;
  /** Fluid-damped swimming velocity (m/s) with quadratic water drag */
  fluidSpeedMps: number;
  /** Fluid-damped lateral drift velocity (m/s) */
  fluidLateralMps: number;
  /** Buoyant pitch angle (rad) — nose dips when accelerating forward, levels on glide */
  hydroPitchRad: number;
  /** Hydrodynamic bank roll (rad) when turning in water */
  hydroRollRad: number;
  /** Continuous buoyant vertical float bob (meters) */
  buoyancyY: number;
  /** Tail/fin/tentacle stroke phase (radians) */
  strokePhaseRad: number;
  /** Cavitation wake turbulence intensity [0..1] */
  wakeTurbulence01: number;
  /** Seabed silt/sand disturbance intensity [0..1] based on seabed proximity & speed */
  siltPlumeIntensity01: number;
  /** True on stroke peak to emit a toroidal water vortex pressure ring */
  vortexRingTrigger: boolean;
  /** Twin wake emitter offsets in actor-local space [x, y, z] */
  wakeLeftLocal: [number, number, number];
  wakeRightLocal: [number, number, number];
}

export function createHydroWaterPhysicsState(): HydroWaterPhysicsState {
  return {
    active: false,
    fluidSpeedMps: 0,
    fluidLateralMps: 0,
    hydroPitchRad: 0,
    hydroRollRad: 0,
    buoyancyY: 0,
    strokePhaseRad: 0,
    wakeTurbulence01: 0,
    siltPlumeIntensity01: 0,
    vortexRingTrigger: false,
    wakeLeftLocal: [-1.1, 1.4, -1.6],
    wakeRightLocal: [1.1, 1.4, -1.6],
  };
}

/**
 * Pure, zero-GC underwater hydrodynamic & water-contact physics solver.
 * Applies quadratic fluid drag, gentle oceanic buoyancy, seabed silt coupling,
 * and cavitation wake generation for all 7 Abyssal Marine characters.
 */
export function stepHydroWaterPhysicsInPlace(
  charId: CybertronCharacterId,
  dt: number,
  elapsedSec: number,
  progress: number,
  targetSpeedMps: number,
  turnInput: number,
  actorAltitudeY: number,
  actionImpulse01: number,
  state: HydroWaterPhysicsState
): HydroWaterPhysicsState {
  if (!isMarineAbyssalCharacter(charId)) {
    state.active = false;
    state.fluidSpeedMps = 0;
    state.fluidLateralMps = 0;
    state.hydroPitchRad = 0;
    state.hydroRollRad = 0;
    state.buoyancyY = 0;
    state.wakeTurbulence01 = 0;
    state.siltPlumeIntensity01 = 0;
    state.vortexRingTrigger = false;
    return state;
  }

  state.active = true;
  const safeDt = Math.min(0.1, Math.max(0.001, dt));

  // Quadratic fluid drag + buoyant thrust response (feels genuinely submerged, never snappy dry-road!)
  const thrustAccel = (targetSpeedMps - state.fluidSpeedMps) * 2.35;
  const quadDrag = -0.028 * state.fluidSpeedMps * Math.abs(state.fluidSpeedMps);
  state.fluidSpeedMps += (thrustAccel + quadDrag) * safeDt;
  if (Math.abs(state.fluidSpeedMps) < 0.02 && Math.abs(targetSpeedMps) < 0.05) {
    state.fluidSpeedMps = 0;
  }

  const targetLat = -turnInput * 3.8;
  state.fluidLateralMps += (targetLat - state.fluidLateralMps) * Math.min(1, safeDt * 3.2);

  const speedAbs = Math.abs(state.fluidSpeedMps);
  const speedNorm = Math.min(1.4, speedAbs / 14.0);

  // Stroke frequency increases with swimming speed & action bursts
  const baseStrokeHz =
    charId === 'm_mantaray'
      ? 0.58
      : charId === 'b_whale' || charId === 'm_jellyfish'
        ? 0.50
        : charId === 'm_octopus' || charId === 'm_nautilus'
          ? 0.74
          : charId === 'm_crab'
            ? 1.15
            : charId === 'm_seahorse' || charId === 'm_eel'
              ? 1.38
              : charId === 'm_orca' || charId === 'm_squid'
                ? 0.96
                : 0.85;
  const prevSin = Math.sin(state.strokePhaseRad);
  state.strokePhaseRad =
    (state.strokePhaseRad + safeDt * baseStrokeHz * (1.0 + speedNorm * 0.65 + actionImpulse01 * 0.7) * Math.PI * 2) %
    (Math.PI * 200);
  const curSin = Math.sin(state.strokePhaseRad);

  state.vortexRingTrigger = (prevSin < 0 && curSin >= 0) && (speedNorm > 0.22 || actionImpulse01 > 0.2);

  // Buoyancy float oscillation (strongest for Jellyfish/Whale/Orca, subtle for bottom-walking Crab)
  const buoyancyAmp =
    charId === 'm_crab'
      ? 0.04
      : charId === 'm_jellyfish'
        ? 0.30
        : charId === 'b_whale' || charId === 'm_orca'
          ? 0.26
          : 0.20;
  state.buoyancyY = Math.sin(elapsedSec * 1.45 + state.strokePhaseRad * 0.25) * buoyancyAmp;

  // Pitch nose slightly down into forward dive & bank smoothly into turns
  const targetPitch = Math.max(-0.22, Math.min(0.26, state.fluidSpeedMps * 0.011 + actionImpulse01 * 0.08));
  const targetRoll = Math.max(-0.32, Math.min(0.32, turnInput * 0.26));
  state.hydroPitchRad += (targetPitch - state.hydroPitchRad) * Math.min(1, safeDt * 4.0);
  state.hydroRollRad += (targetRoll - state.hydroRollRad) * Math.min(1, safeDt * 4.5);

  // Cavitation wake turbulence rises with speed, turn bank, and action bursts
  state.wakeTurbulence01 = Math.min(
    1.0,
    0.18 + speedNorm * 0.62 + Math.abs(turnInput) * 0.22 + actionImpulse01 * 0.55
  );

  // Seabed sand/silt contact plume: strongest when near ocean floor (y < 2.8m) and moving or pulsing!
  const floorProximity = Math.max(0, 1.0 - Math.max(0, actorAltitudeY) / 3.2);
  state.siltPlumeIntensity01 = Math.min(
    1.0,
    floorProximity * (0.24 + speedNorm * 0.68 + actionImpulse01 * 0.65 + (charId === 'm_crab' ? 0.25 : 0))
  );

  // Character-specific hydro wake emitters (pectoral wingtips / tail flukes / tentacles / jellyfish rim)
  const p = Math.max(0, Math.min(1, progress));
  const halfW =
    charId === 'm_mantaray'
      ? 3.2 * (1 - p * 0.45)
      : charId === 'b_whale' || charId === 'm_orca'
        ? 2.1 * (1 - p * 0.30)
        : charId === 'm_jellyfish' || charId === 'm_squid'
          ? 1.72
          : charId === 'm_octopus' || charId === 'm_nautilus'
            ? 1.55
            : charId === 'm_crab'
              ? 1.85
              : 1.25;
  const wakeY = (charId === 'm_crab' ? 0.65 : 1.45) + p * 1.25;
  const wakeZ = -1.85 * (1 - p * 0.65);

  state.wakeLeftLocal[0] = -halfW;
  state.wakeLeftLocal[1] = wakeY + Math.sin(state.strokePhaseRad) * 0.22;
  state.wakeLeftLocal[2] = wakeZ;

  state.wakeRightLocal[0] = halfW;
  state.wakeRightLocal[1] = wakeY - Math.sin(state.strokePhaseRad) * 0.22;
  state.wakeRightLocal[2] = wakeZ;

  return state;
}
