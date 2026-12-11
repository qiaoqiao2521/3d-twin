/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Per-Archetype Mecha Locomotion & Interactive Animation Engine (`src/forge/mechaLocomotionArchetypes.ts`)
 *
 * Eliminates the monotonous generic "two-leg alternating swing" across all 41 Cybertron Forge
 * characters by mapping every character to 1 of 9 biomechanically & cinematically distinct
 * Mecha movement + idle + banking + turn-reaction archetypes:
 *
 *  1. `aerial_wing_glide`     — Airborne hover, forward flight pitch, tucked aerodynamic legs, active banking roll
 *  2. `abyssal_hydro_swim`    — Underwater buoyant glide/swim stroke, dive pitch, fluid dolphin/breaststroke motion
 *  3. `serpent_coil_slither`  — Legless / spinal S-wave undulating glide & coil propulsion (Cobra, Centipede)
 *  4. `agile_ninja_dash`      — Low-slung 22° forward shinobi/predator sprint lean, swept blades, sharp drift bank
 *  5. `saltatory_bound`       — Rhythmic in-phase springy hop-bound arc with tucked knees & ear-blade stream (Rabbit)
 *  6. `colossus_seismic_march`— Heavy-tonnage lateral weight shift, seismic double-stomp drop, wide shoulder sway
 *  7. `wuxia_float_glide`     — Floating sword-immortal / martial arts poise (one-leg glide, Tai-Chi sway, fan shimmer)
 *  8. `arachnid_crouch_stalk` — Low-slung hunched predator/warrior prowl with aggressive waist twist & weapon sway
 *  9. `heroic_jet_skate`      — Command armored stride leaning into jet-assisted dash skating (Optimus)
 */

import type { CybertronCharacterId } from './forgeCharacters';
import type { PartKinematicsSpec } from './forgeKinematics';
import { isAerialWingCharacter, isMarineAbyssalCharacter } from '../engine/aeroHydroPhysics';
import { isStaticAnomalyCharacter } from './anomalyRegistry';

export type MechaLocomotionArchetype =
  | 'aerial_wing_glide'
  | 'abyssal_hydro_swim'
  | 'serpent_coil_slither'
  | 'agile_ninja_dash'
  | 'saltatory_bound'
  | 'colossus_seismic_march'
  | 'wuxia_float_glide'
  | 'arachnid_crouch_stalk'
  | 'heroic_jet_skate'
  | 'static_anomaly_monolith';

export type AerialFlightStyle =
  | 'supersonic_afterburner'
  | 'hover_dart_insect'
  | 'nocturnal_predator_swoop'
  | 'celestial_ballet_soar';

export function getAerialFlightStyle(charId: CybertronCharacterId): AerialFlightStyle {
  if (charId === 'i_dragonfly' || charId === 'i_hornet') {
    return 'hover_dart_insect';
  }
  if (charId === 'b_bat' || charId === 'b_owl') {
    return 'nocturnal_predator_swoop';
  }
  if (
    charId === 'skydragon' ||
    charId === 'b_crane' ||
    charId === 'b_peacock' ||
    charId === 'i_butterfly' ||
    charId === 'sh_zhuque' ||
    charId === 'sh_qinglong' ||
    charId === 'v_valkyrie'
  ) {
    return 'celestial_ballet_soar';
  }
  return 'supersonic_afterburner';
}

export function getMechaLocomotionArchetype(
  charId: CybertronCharacterId
): MechaLocomotionArchetype {
  if (isStaticAnomalyCharacter(charId)) {
    return 'static_anomaly_monolith';
  }
  if (isMarineAbyssalCharacter(charId)) {
    return 'abyssal_hydro_swim';
  }
  if (charId === 'b_cobra' || charId === 'b_centipede') {
    return 'serpent_coil_slither';
  }
  if (
    charId === 'b_crane' ||
    charId === 'b_peacock' ||
    charId === 'b_panda'
  ) {
    return 'wuxia_float_glide';
  }
  if (
    charId === 'sh_zhuque' ||
    charId === 'sh_xuanwu' ||
    charId === 'sh_qinglong' ||
    charId === 'sh_baihu' ||
    charId === 'sh_yamata' ||
    charId === 'v_anubis' ||
    charId === 'v_valkyrie' ||
    charId === 'v_locomotive' ||
    charId === 'v_samurai' ||
    charId === 'v_cerberus'
  ) {
    return 'heroic_jet_skate';
  }
  if (isAerialWingCharacter(charId)) {
    return 'aerial_wing_glide';
  }
  if (charId === 'b_rabbit' || charId === 'b_kangaroo') {
    return 'saltatory_bound';
  }
  if (
    charId === 'j_velociraptor' ||
    charId === 'b_sabertooth' ||
    charId === 'b_tiger' ||
    charId === 'b_lion' ||
    charId === 'b_cheetah' ||
    charId === 'b_chameleon' ||
    charId === 'b_wolfdog' ||
    charId === 'bumblebee' ||
    charId === 'spider' ||
    charId === 'i_mantis'
  ) {
    return 'agile_ninja_dash';
  }
  if (
    charId === 'devastator' ||
    charId === 'grimlock' ||
    charId === 'j_brachiosaurus' ||
    charId === 'j_triceratops' ||
    charId === 'j_ankylosaurus' ||
    charId === 'b_rhino' ||
    charId === 'b_elephant' ||
    charId === 'b_crocodile' ||
    charId === 'i_beetle'
  ) {
    return 'colossus_seismic_march';
  }
  if (charId === 'optimus' || charId === 'b_stag') {
    return 'heroic_jet_skate';
  }
  return 'arachnid_crouch_stalk';
}

export interface MechaWholeRigMotionSample {
  archetype: MechaLocomotionArchetype;
  /** Whole-rig vertical offset (hover, hop arc, buoyancy, seismic stomp) */
  liftY: number;
  /** Whole-rig forward/backward pitch lean (rad) */
  pitchRad: number;
  /** Whole-rig lateral turn banking roll (rad) */
  rollRad: number;
  /** Whole-rig rhythmic yaw sway (rad) */
  yawSwayRad: number;
  /** Step cadence multiplier relative to default 6.4 rad/s */
  cadenceMult: number;
  /** True if this archetype emits physical ground footstep sparks (false for flyers/swimmers/snakes!) */
  emitsGroundFootsteps: boolean;
}

export function createMechaWholeRigMotionSample(): MechaWholeRigMotionSample {
  return {
    archetype: 'heroic_jet_skate',
    liftY: 0,
    pitchRad: 0,
    rollRad: 0,
    yawSwayRad: 0,
    cadenceMult: 1.0,
    emitsGroundFootsteps: true,
  };
}

/**
 * Evaluates whole-rig interactive locomotion feel (hover, banking, hop, dive-pitch, stomp)
 * for Mecha Mode (`mechaBlend > 0`), driven by live movement input, turn input, and walk phase.
 */
export function evaluateMechaWholeRigMotionInPlace(
  charId: CybertronCharacterId,
  elapsedSec: number,
  walkPhaseRad: number,
  walkAmplitude: number,
  fwdInput: number,
  turnInput: number,
  mechaBlend: number,
  out: MechaWholeRigMotionSample
): MechaWholeRigMotionSample {
  const arch = getMechaLocomotionArchetype(charId);
  out.archetype = arch;
  out.liftY = 0;
  out.pitchRad = 0;
  out.rollRad = 0;
  out.yawSwayRad = 0;
  out.cadenceMult = 1.0;
  out.emitsGroundFootsteps = true;

  if (mechaBlend <= 0.002) {
    return out;
  }

  const m = walkAmplitude * mechaBlend;
  const s = Math.sin(walkPhaseRad);
  const c = Math.cos(walkPhaseRad);
  const turnBank = turnInput * mechaBlend;
  const fwdDir = fwdInput < 0 ? -0.65 : fwdInput > 0 ? 1.0 : 0.35;

  switch (arch) {
    case 'aerial_wing_glide': {
      // 4 genuinely distinct aerial flight physics profiles across all flying classes!
      const style = getAerialFlightStyle(charId);
      if (style === 'supersonic_afterburner') {
        // Superion / Cyber-Falcon / Pteranodon: high-altitude Mach cruise, steep jet-dive pitch & sharp 38° fighter banking!
        out.liftY =
          (0.62 + Math.sin(elapsedSec * 2.1) * 0.12 + m * 0.48 + Math.sin(walkPhaseRad * 0.75) * 0.10 * m) *
          mechaBlend;
        out.pitchRad = 0.08 + 0.38 * m * fwdDir;
        out.rollRad = turnBank * (0.36 + 0.28 * m) + Math.sin(elapsedSec * 1.4) * 0.03 * mechaBlend;
        out.yawSwayRad = Math.sin(elapsedSec * 1.1) * 0.025 * mechaBlend;
        out.cadenceMult = 0.82;
      } else if (style === 'hover_dart_insect') {
        // Dragonfly / Hornet: zero-inertia helicopter hover with crisp high-freq micro-hum & snappy darting tilt!
        const dartHum = Math.sin(elapsedSec * 8.6) * 0.045 + Math.sin(elapsedSec * 3.4) * 0.08;
        const isHornet = charId === 'i_hornet';
        out.liftY = ((isHornet ? 0.44 : 0.52) + dartHum + m * 0.22) * mechaBlend;
        out.pitchRad = (isHornet ? 0.16 : 0.06) * mechaBlend + 0.28 * m * fwdDir;
        out.rollRad = turnBank * (0.42 + 0.26 * m) + Math.sin(elapsedSec * 5.2) * 0.06 * mechaBlend;
        out.yawSwayRad = Math.sin(elapsedSec * 4.4) * 0.07 * mechaBlend;
        out.cadenceMult = 1.38;
      } else if (style === 'nocturnal_predator_swoop') {
        // Bat / Owl: slow, deep, silent swoop-and-stall thermal wave (rises on downstroke, hangs weightlessly at apex!)
        const swoopWave = Math.sin(elapsedSec * 1.55 + walkPhaseRad * 0.45);
        out.liftY = (0.42 + swoopWave * 0.28 + m * 0.36) * mechaBlend;
        out.pitchRad = (0.04 + 0.26 * m * fwdDir - Math.cos(elapsedSec * 1.55) * 0.11 * mechaBlend);
        out.rollRad = turnBank * (0.30 + 0.22 * m) + Math.sin(elapsedSec * 1.25) * 0.08 * mechaBlend;
        out.yawSwayRad = Math.sin(elapsedSec * 0.95) * 0.06 * mechaBlend;
        out.cadenceMult = 0.72;
      } else {
        // Celestial Ballet Soar (Morpho Butterfly / SkyDragon): ethereal slow figure-8 buoyancy & serene sway!
        out.liftY = (0.46 + Math.sin(elapsedSec * 1.45) * 0.24 + m * 0.34) * mechaBlend;
        out.pitchRad = 0.03 + 0.18 * m * fwdDir;
        out.rollRad = turnBank * 0.24 + Math.sin(elapsedSec * 1.15) * 0.09 * mechaBlend;
        out.yawSwayRad = Math.sin(elapsedSec * 1.35) * 0.12 * mechaBlend;
        out.cadenceMult = 0.68;
      }
      out.emitsGroundFootsteps = false;
      break;
    }

    case 'abyssal_hydro_swim': {
      // Underwater buoyant hover & hydrodynamic dive-glide! Crab stays closer to seabed while Manta/Whale/Octopus/Shark glide higher.
      const isBottomCrab = charId === 'm_crab';
      const floatBase = isBottomCrab ? 0.04 : 0.36;
      const swimBob = Math.sin(elapsedSec * 1.85) * (isBottomCrab ? 0.04 : 0.18);
      out.liftY = (floatBase + swimBob + m * (isBottomCrab ? 0.08 : 0.32)) * mechaBlend;
      out.pitchRad = isBottomCrab ? 0.14 * m * fwdDir : 0.08 + 0.34 * m * fwdDir;
      out.rollRad =
        turnBank * (isBottomCrab ? 0.14 : 0.32) +
        Math.sin(elapsedSec * 1.65) * (isBottomCrab ? 0.03 : 0.08) * mechaBlend;
      out.yawSwayRad = s * (isBottomCrab ? 0.08 : 0.14) * m;
      out.cadenceMult = isBottomCrab ? 1.25 : 0.78;
      out.emitsGroundFootsteps = isBottomCrab;
      break;
    }

    case 'serpent_coil_slither': {
      // Sinuous slithering glide with hypnotic lateral S-sway and zero stomping!
      out.liftY = (Math.sin(elapsedSec * 2.4) * 0.05 + Math.abs(s) * 0.06 * m) * mechaBlend;
      out.pitchRad = 0.16 * m * fwdDir;
      out.rollRad = s * 0.12 * m + turnBank * 0.22;
      out.yawSwayRad = c * 0.22 * m + Math.sin(elapsedSec * 2.1) * 0.06 * mechaBlend;
      out.cadenceMult = 1.15;
      out.emitsGroundFootsteps = false;
      break;
    }

    case 'agile_ninja_dash': {
      // Aggressive low-center-of-gravity predator/shinobi sprint leaning 22° forward into drift!
      out.liftY = (-0.18 * m + Math.abs(c) * 0.16 * m) * mechaBlend;
      out.pitchRad = 0.30 * m * fwdDir;
      out.rollRad = turnBank * (0.24 + 0.16 * m) + s * 0.06 * m;
      out.yawSwayRad = -s * 0.14 * m;
      out.cadenceMult = 1.42;
      out.emitsGroundFootsteps = true;
      break;
    }

    case 'saltatory_bound': {
      // Authentic springy rabbit bound: BOTH legs push off together into an aerial hop parabola!
      const uHop = ((walkPhaseRad / (Math.PI * 2)) % 1 + 1) % 1;
      const hopArc = Math.max(0, Math.sin(uHop * Math.PI * 1.25));
      out.liftY = (hopArc * 0.72 * m + Math.abs(Math.sin(elapsedSec * 3.0)) * 0.05 * mechaBlend);
      out.pitchRad = Math.cos(uHop * Math.PI * 2) * 0.24 * m * fwdDir;
      out.rollRad = turnBank * 0.28;
      out.yawSwayRad = 0;
      out.cadenceMult = 1.25;
      out.emitsGroundFootsteps = true;
      break;
    }

    case 'colossus_seismic_march': {
      // Colossal heavy-tonnage lateral weight shift & seismic double-stomp!
      out.liftY = (-Math.abs(c) * 0.14 * m + Math.sin(elapsedSec * 1.4) * 0.025 * mechaBlend);
      out.pitchRad = 0.10 * m * fwdDir + Math.sin(walkPhaseRad * 2) * 0.04 * m;
      out.rollRad = s * 0.11 * m + turnBank * 0.10;
      out.yawSwayRad = -s * 0.09 * m;
      out.cadenceMult = 0.72;
      out.emitsGroundFootsteps = true;
      break;
    }

    case 'wuxia_float_glide': {
      // Serene floating sword-immortal / Tai-Chi martial glide with graceful swaying poise!
      const isCrane = charId === 'b_crane';
      out.liftY = ((isCrane ? 0.34 : 0.14) * m + Math.sin(elapsedSec * 2.2) * 0.08 * mechaBlend);
      out.pitchRad = (isCrane ? 0.18 : 0.10) * m * fwdDir;
      out.rollRad = turnBank * 0.24 + Math.sin(elapsedSec * 1.7) * 0.05 * mechaBlend;
      out.yawSwayRad = Math.sin(elapsedSec * 1.9 + walkPhaseRad * 0.5) * (0.08 + 0.14 * m) * mechaBlend;
      out.cadenceMult = 0.92;
      out.emitsGroundFootsteps = charId === 'b_panda';
      break;
    }

    case 'arachnid_crouch_stalk': {
      // Hunched predator / tactical combat crouch with rhythmic stalk sway
      out.liftY = (-0.12 * m + Math.abs(s) * 0.08 * m) * mechaBlend;
      out.pitchRad = 0.18 * m * fwdDir;
      out.rollRad = s * 0.08 * m + turnBank * 0.18;
      out.yawSwayRad = s * 0.15 * m;
      out.cadenceMult = 1.12;
      out.emitsGroundFootsteps = true;
      break;
    }

    case 'static_anomaly_monolith': {
      // Dead-still monolithic showcase pose: zero whole-body bounce, zero yaw/roll sway,
      // letting each entity's uncanny internal idle choreography take 100% of the stage!
      out.liftY = 0;
      out.pitchRad = 0;
      out.rollRad = 0;
      out.yawSwayRad = 0;
      out.cadenceMult = 0;
      out.emitsGroundFootsteps = false;
      break;
    }

    case 'heroic_jet_skate':
    default: {
      out.liftY = Math.abs(s) * 0.06 * m;
      out.pitchRad = 0.14 * m * fwdDir;
      out.rollRad = turnBank * 0.16 + s * 0.04 * m;
      out.yawSwayRad = -s * 0.08 * m;
      out.cadenceMult = 1.05;
      out.emitsGroundFootsteps = true;
      break;
    }
  }

  return out;
}

export interface PartPoseIO {
  pos: [number, number, number];
  rot: [number, number, number];
}

/**
 * Replaces the old generic `strideSin` two-leg oscillation on non-flagship Mecha rigs
 * with genuine, character-distinct limb & body kinematics for every archetype!
 * Also adds rich idle quirks (head scanning, weapon/fin/tentacle breathing, combat poise)
 * so characters look ALIVE even before pressing WASD.
 */
export function applyMechaArchetypePartPoseInPlace(
  charId: CybertronCharacterId,
  spec: PartKinematicsSpec,
  elapsedSec: number,
  walkPhaseRad: number,
  walkAmplitude: number,
  turnInput: number,
  mechaBlend: number,
  io: PartPoseIO
): void {
  if (mechaBlend <= 0.002) return;

  const arch = getMechaLocomotionArchetype(charId);
  const bind = spec.limbBinding;
  const m = walkAmplitude * mechaBlend;
  const idleBreathe = Math.sin(elapsedSec * 2.2) * mechaBlend;
  const s = Math.sin(walkPhaseRad);
  const c = Math.cos(walkPhaseRad);
  const isLeft = bind === 'leg_l' || bind === 'shin_l' || bind === 'arm_l' || bind === 'forearm_l';
  const isShin = bind === 'shin_l' || bind === 'shin_r';
  const isForearm = bind === 'forearm_l' || bind === 'forearm_r';
  const sideSign = isLeft ? -1 : 1;

  let px = io.pos[0];
  let py = io.pos[1];
  let pz = io.pos[2];
  let rx = io.rot[0];
  let ry = io.rot[1];
  let rz = io.rot[2];

  switch (arch) {
    // 1. AERIAL WING GLIDE: 4 Distinct Flight Kinematics Styles (Supersonic Jet vs Hover-Dart Insect vs Nocturnal Swoop vs Celestial Ballet!)
    case 'aerial_wing_glide': {
      const style = getAerialFlightStyle(charId);

      if (style === 'supersonic_afterburner') {
        // Superion / Cyber-Falcon / Pteranodon: Supersonic Superman/Jet wedge tuck, delta-swept arms!
        const flap = Math.sin(elapsedSec * 4.4 + m * 2.4) * (0.12 + m * 0.20) * mechaBlend;
        if (bind === 'leg_l' || bind === 'shin_l' || bind === 'leg_r' || bind === 'shin_r') {
          const tuck = isLeft ? 0.36 + 0.18 * m : 0.16 + 0.26 * m;
          pz -= (isShin ? 0.62 : 0.28) * (0.38 + 0.62 * m) * mechaBlend;
          py += tuck * (isShin ? 0.56 : 0.24) * mechaBlend;
          rx += (isShin ? 0.52 : -0.14) * (0.42 + 0.58 * m) * mechaBlend;
          rz += sideSign * (0.04 + 0.06 * m) * mechaBlend;
        } else if (bind === 'arm_l' || bind === 'forearm_l' || bind === 'arm_r' || bind === 'forearm_r') {
          pz -= (isForearm ? 0.42 : 0.22) * m;
          px += sideSign * (0.14 + 0.18 * m) * mechaBlend;
          py += flap * (isForearm ? 0.24 : 0.14);
          rz += sideSign * (flap * 0.48 + 0.22 * m);
          rx += 0.26 * m;
        } else if (bind === 'torso') {
          if (pz < -0.25 && Math.abs(px) > 0.35) {
            const spanFactor = Math.min(1.4, Math.abs(px) / 1.4);
            py += flap * 0.36 * spanFactor;
            rz += Math.sign(px) * flap * 0.42 * spanFactor;
          }
          rx += 0.16 * m;
        } else if (bind === 'head') {
          ry += turnInput * 0.38 * mechaBlend;
          rx -= 0.18 * m;
        }
      } else if (style === 'hover_dart_insect') {
        // Dragonfly / Hornet: Poised helicopter-hunter stance! Preserves reverse-joint / raptor crouch + active weapon aim!
        const dartPulse = Math.sin(elapsedSec * 7.8) * 0.05 * mechaBlend;
        const isDragonfly = charId === 'i_dragonfly';
        if (bind === 'leg_l' || bind === 'shin_l' || bind === 'leg_r' || bind === 'shin_r') {
          // Subtle aerodynamic knee compression during high-speed dart without erasing sculpted leg geometry
          const trail = (isShin ? 0.26 : 0.12) * m;
          pz -= trail;
          py += (isDragonfly ? 0.14 : 0.08) * m + Math.sin(elapsedSec * 5.2 + sideSign) * 0.03 * mechaBlend;
          rx += (isShin ? 0.24 : -0.10) * m;
          px += sideSign * 0.06 * m;
        } else if (bind === 'arm_l' || bind === 'forearm_l' || bind === 'arm_r' || bind === 'forearm_r') {
          if (isDragonfly) {
            // Dragonfly right arm aims Needle-Lance forward into airstream; left shield arm banks counter-balance!
            if (!isLeft) {
              pz += (isForearm ? 0.26 : 0.12) * m;
              py += dartPulse * 1.4;
              ry -= turnInput * 0.22 * mechaBlend;
            } else {
              pz -= (isForearm ? 0.22 : 0.10) * m;
              px -= 0.10 * m;
              rz += 0.14 * m;
            }
          } else {
            // Hornet dual stinger gauntlets pump & thrust aggressively forward!
            const thrust = Math.sin(elapsedSec * 6.4 + sideSign * 1.2) * (0.06 + 0.12 * m) * mechaBlend;
            pz += (isForearm ? 0.20 : 0.10) * m + thrust;
            px += sideSign * (0.06 * mechaBlend - 0.08 * m);
          }
        } else if (bind === 'torso') {
          // Counter-phased wing hum + hunched tail pulse on Hornet
          if (pz < -0.25 && Math.abs(px) > 0.35) {
            const spanF = Math.min(1.3, Math.abs(px) / 1.5);
            const buzz = Math.sin(elapsedSec * 16.0) * (0.08 + 0.12 * m) * mechaBlend;
            py += buzz * 0.24 * spanF;
            rz += Math.sign(px) * buzz * 0.34 * spanF;
          } else if (charId === 'i_hornet' && pz < -0.45 && Math.abs(px) < 0.45) {
            // Arched wasp abdomen tail breathes & curls menacingly!
            const stingCurl = Math.sin(elapsedSec * 4.2) * (0.06 + 0.10 * m) * mechaBlend;
            py += stingCurl * Math.abs(pz) * 0.35;
            rx += stingCurl * 0.45;
          }
          rx += (charId === 'i_hornet' ? 0.18 : 0.10) * m;
        } else if (bind === 'head') {
          // Quick insectoid predator target-tracking snap
          ry += turnInput * 0.44 * mechaBlend + Math.sin(elapsedSec * 3.8) * 0.08 * mechaBlend;
          rx -= 0.14 * m;
        }
      } else if (style === 'nocturnal_predator_swoop') {
        // Bat / Owl: Deep silent wing-stroke + cape-cloak tuck on glide trough + talon-forward swoop strike!
        const swoop = Math.sin(elapsedSec * 2.3 + m * 1.4);
        const flap = swoop * (0.20 + m * 0.28) * mechaBlend;
        if (bind === 'leg_l' || bind === 'shin_l' || bind === 'leg_r' || bind === 'shin_r') {
          // Predatory talon-forward strike poise (legs pull slightly forward & upward ready to snatch prey!)
          pz += (isShin ? 0.18 : 0.08) * (0.3 + 0.7 * m) * mechaBlend - 0.18 * m;
          py += (0.24 + swoop * 0.08) * mechaBlend;
          rx += (isShin ? -0.22 : -0.34) * (0.4 + 0.6 * m) * mechaBlend;
        } else if (bind === 'arm_l' || bind === 'forearm_l' || bind === 'arm_r' || bind === 'forearm_r') {
          // Dracula-bat cloak / owl mantle wings fold inward during stall & sweep dramatically wide on downstroke!
          const cloakOpen = 0.5 + 0.5 * swoop;
          px += sideSign * (-0.12 + cloakOpen * 0.36) * mechaBlend;
          pz += (1.0 - cloakOpen) * 0.24 * mechaBlend - 0.16 * m;
          py += flap * 0.34;
          rz += sideSign * (flap * 0.68);
        } else if (bind === 'torso') {
          if (pz < -0.20 && Math.abs(px) > 0.35) {
            const spanF = Math.min(1.5, Math.abs(px) / 1.4);
            py += flap * 0.54 * spanF;
            rz += Math.sign(px) * flap * 0.62 * spanF;
          }
          rx += 0.12 * m;
        } else if (bind === 'head') {
          // Eerie 270° owl / bat predator head lock
          ry += turnInput * 0.52 * mechaBlend + Math.sin(elapsedSec * 1.2) * 0.22 * mechaBlend;
          rx -= 0.12 * m;
        }
      } else {
        // Celestial Ballet Soar (Morpho Butterfly / SkyDragon): Serene floating dance-caster arcs & gentle wing bloom!
        const ballet = elapsedSec * 1.85;
        const wingWave = Math.sin(ballet) * (0.18 + m * 0.22) * mechaBlend;
        if (bind === 'leg_l' || bind === 'shin_l' || bind === 'leg_r' || bind === 'shin_r') {
          // Asymmetric mid-air ballet drift: left knee softly floats higher, right leg trails gracefully behind
          const drift = Math.sin(ballet + (isLeft ? 0 : 1.1)) * 0.08 * mechaBlend;
          py += (isLeft ? 0.18 : 0.06) * mechaBlend + drift;
          pz += (isLeft ? 0.08 : -0.22 * (0.4 + 0.6 * m)) * mechaBlend;
          rx += (isLeft ? -0.14 : 0.18) * m;
        } else if (bind === 'arm_l' || bind === 'forearm_l' || bind === 'arm_r' || bind === 'forearm_r') {
          // Graceful sweeping celestial ribbon / star-fan arcs!
          const arc = Math.sin(ballet + sideSign * 0.8) * (0.12 + 0.14 * m) * mechaBlend;
          py += arc * (isForearm ? 0.42 : 0.22);
          px += sideSign * Math.cos(ballet) * 0.10 * mechaBlend;
          rz += sideSign * arc * 0.52;
        } else if (bind === 'torso') {
          if (pz < -0.20 && Math.abs(px) > 0.35) {
            const spanF = Math.min(1.5, Math.abs(px) / 1.4);
            py += wingWave * 0.46 * spanF;
            rz += Math.sign(px) * wingWave * 0.52 * spanF;
          }
          ry += Math.sin(ballet * 0.7) * 0.08 * mechaBlend;
        } else if (bind === 'head') {
          ry += turnInput * 0.30 * mechaBlend + Math.sin(ballet * 0.85) * 0.10 * mechaBlend;
        }
      }
      break;
    }

    // 2. ABYSSAL HYDRO SWIM: Buoyant fluid swimming strokes, dolphin/tentacle/serpent-coil kick, zero land-stomp!
    case 'abyssal_hydro_swim': {
      const swimFreq = elapsedSec * (charId === 'm_crab' ? 4.4 : charId === 'm_jellyfish' ? 2.4 : 3.0) + walkPhaseRad * 0.72;
      const isCrab = charId === 'm_crab';
      const isTentacleSkirt = charId === 'm_octopus' || charId === 'm_jellyfish';
      const isSerpentEel = charId === 'm_eel';
      const isManta = charId === 'm_mantaray' || charId === 'm_orca';

      if (bind === 'leg_l' || bind === 'shin_l' || bind === 'leg_r' || bind === 'shin_r') {
        if (isCrab) {
          // Wide hydraulic crab scuttle: alternating lateral-forward sidestepping heavy stride!
          const step = Math.sin(walkPhaseRad + (isLeft ? 0 : Math.PI)) * m;
          const lift = Math.max(0, Math.cos(walkPhaseRad + (isLeft ? 0 : Math.PI))) * m;
          px += sideSign * (0.14 + lift * 0.16) * mechaBlend;
          pz += step * (isShin ? 0.44 : 0.24);
          py = Math.max(0.05, py + lift * (isShin ? 0.34 : 0.18));
          rz += sideSign * (0.14 + lift * 0.22) * mechaBlend;
        } else if (isTentacleSkirt) {
          // Lower braided tentacles / jellyfish stinger gown undulating in radial traveling sine wave (NO human knee march!)
          const hNorm = Math.max(0, Math.min(1, (2.7 - py) / 2.4));
          const ang = Math.atan2(pz, px);
          const tentWave = Math.sin(swimFreq - hNorm * 3.8 + ang * 2.0) * (0.14 + 0.28 * m) * hNorm * mechaBlend;
          px += Math.cos(ang) * tentWave;
          pz += Math.sin(ang) * tentWave - hNorm * 0.36 * m;
          py = Math.max(0.14, py + Math.cos(swimFreq - hNorm * 3.0) * 0.10 * hNorm * mechaBlend);
          rx += hNorm * 0.34 * m;
        } else if (isSerpentEel) {
          // Legless coiled electric eel pedestal slithering in continuous underwater S-wave!
          const slither = Math.sin(swimFreq * 1.15 - py * 1.45) * (0.12 + 0.24 * m) * mechaBlend;
          px += slither;
          pz += Math.cos(swimFreq * 1.15 - py * 1.2) * 0.14 * (0.35 + 0.65 * m) * mechaBlend;
          ry += Math.cos(swimFreq * 1.15 - py * 1.45) * 0.24 * mechaBlend;
        } else {
          // Dolphin/flutter hydro-kick: legs sweep fluidly back & undulate in phase-offset wave!
          const kickWave = Math.sin(swimFreq - (isShin ? 0.95 : 0.2) + (isLeft ? 0 : isManta ? 0 : 1.1));
          pz -= (isShin ? 0.46 : 0.22) * (0.25 + 0.75 * m) * mechaBlend;
          pz += kickWave * (isShin ? 0.28 : 0.14) * (0.35 + 0.65 * m) * mechaBlend;
          py = Math.max(0.14, py + Math.cos(swimFreq + sideSign * 0.4) * 0.10 * mechaBlend + 0.16 * m);
          rx += (isShin ? 0.36 : 0.18) * m + kickWave * 0.22 * mechaBlend;
        }
      } else if (bind === 'arm_l' || bind === 'forearm_l' || bind === 'arm_r' || bind === 'forearm_r') {
        if (isCrab) {
          // Heavy alternating crab-claw hydraulic guard & snapping sway!
          const guard = Math.sin(elapsedSec * 2.6 + sideSign) * (0.10 + 0.18 * m) * mechaBlend;
          px += sideSign * (0.10 + Math.abs(guard) * 0.35);
          pz += (isForearm ? 0.22 : 0.10) * mechaBlend + guard * 0.28;
          ry -= sideSign * guard * 0.65;
        } else {
          // Breaststroke / hydro-stabilizer sweep!
          const stroke = Math.sin(swimFreq + (isManta ? 0 : sideSign * 0.35));
          px += sideSign * (0.14 + (0.5 + 0.5 * stroke) * 0.32 * (0.3 + 0.7 * m)) * mechaBlend;
          pz += Math.cos(swimFreq) * (isForearm ? 0.32 : 0.18) * (0.25 + 0.75 * m) * mechaBlend;
          py += stroke * 0.12 * mechaBlend;
          rz += sideSign * stroke * 0.26 * mechaBlend;
        }
      } else if (bind === 'torso') {
        // Hydrodynamic Manta/Fin ripple on dorsal/wide torso panels!
        if (Math.abs(px) > 0.65) {
          const spanU = Math.min(1.5, Math.abs(px) / 1.5);
          const wave = Math.sin(swimFreq - spanU * 1.45) * (0.14 + 0.20 * m) * spanU * mechaBlend;
          py += wave;
          rz += Math.sign(px) * wave * 0.75;
        }
        py += Math.sin(swimFreq * 0.7) * 0.06 * mechaBlend;
      } else if (bind === 'head') {
        ry += turnInput * 0.34 * mechaBlend + Math.sin(elapsedSec * 1.4) * 0.10 * mechaBlend;
        rx -= 0.18 * m;
      }
      break;
    }

    // 3. SERPENT COIL SLITHER: Zero two-leg swing — continuous sinusoidal S-wave torso & base coil!
    case 'serpent_coil_slither': {
      const slither = elapsedSec * 3.4 + walkPhaseRad * 0.95;
      const yWave = Math.sin(slither - py * 1.35) * (0.09 + 0.24 * m) * mechaBlend;
      if (bind === 'leg_l' || bind === 'shin_l' || bind === 'leg_r' || bind === 'shin_r') {
        // Undulate smoothly as a continuous coiled serpent/myriapod base without human step-kick!
        px += yWave * 1.15;
        pz += Math.cos(slither - py * 1.1) * 0.12 * (0.35 + 0.65 * m) * mechaBlend;
        ry += Math.cos(slither - py * 1.35) * 0.22 * mechaBlend;
      } else if (bind === 'arm_l' || bind === 'forearm_l' || bind === 'arm_r' || bind === 'forearm_r') {
        const fan = Math.sin(slither + sideSign * 1.1) * (0.12 + 0.22 * m) * mechaBlend;
        px += sideSign * Math.abs(fan) * 0.25;
        pz += fan * (isForearm ? 0.38 : 0.20);
        rz += sideSign * fan * 0.45;
      } else if (bind === 'torso') {
        px += yWave * 0.65;
        ry += Math.cos(slither - py * 0.8) * 0.14 * mechaBlend;
      } else if (bind === 'head') {
        // Hypnotic stabilized predator gaze!
        px -= yWave * 0.35;
        ry += turnInput * 0.38 * mechaBlend;
      }
      break;
    }

    // 4. AGILE NINJA / PREDATOR DASH: Forward 22° shinobi sprint lean, swept-back blades, rapid tucked stride!
    case 'agile_ninja_dash': {
      if (bind === 'leg_l' || bind === 'shin_l' || bind === 'leg_r' || bind === 'shin_r') {
        const phaseSide = isLeft ? s : -s;
        const liftSide = Math.max(0, isLeft ? c : -c);
        pz += phaseSide * (isShin ? 0.68 : 0.36) * m;
        py = Math.max(0.04, py + liftSide * (isShin ? 0.42 : 0.20) * m - 0.14 * m);
        rx += (-phaseSide * (isShin ? 0.38 : 0.44) + liftSide * (isShin ? 0.68 : -0.32)) * m;
      } else if (bind === 'arm_l' || bind === 'forearm_l' || bind === 'arm_r' || bind === 'forearm_r') {
        // Shinobi / predator swept-back dash arms when moving, poised claw-guard when idle!
        const dashSweep = (isForearm ? 0.56 : 0.28) * m;
        pz -= dashSweep - (isLeft ? s : -s) * 0.16 * m;
        px += sideSign * (0.14 * m + idleBreathe * 0.03);
        py -= 0.14 * m;
        rx += 0.42 * m;
        rz += sideSign * 0.22 * m;
      } else if (bind === 'torso') {
        py -= 0.16 * m - idleBreathe * 0.035;
        pz += 0.18 * m;
        rx += 0.26 * m;
        ry += -s * 0.14 * m;
      } else if (bind === 'head') {
        py -= 0.14 * m;
        pz += 0.22 * m;
        rx -= 0.12 * m;
        ry += turnInput * 0.38 * mechaBlend + Math.sin(elapsedSec * 2.6) * 0.08 * mechaBlend;
      }
      break;
    }

    // 5. SALTATORY BOUND (Rabbit): In-phase double-leg spring hop + ear-blade streaming!
    case 'saltatory_bound': {
      const uHop = ((walkPhaseRad / (Math.PI * 2)) % 1 + 1) % 1;
      const hopAir = Math.max(0, Math.sin(uHop * Math.PI * 1.25));
      const crouch = uHop > 0.72 ? Math.sin(((uHop - 0.72) / 0.28) * Math.PI) : 0;
      if (bind === 'leg_l' || bind === 'shin_l' || bind === 'leg_r' || bind === 'shin_r') {
        // Both legs kick together & tuck symmetrically mid-air!
        pz += (-Math.sin(uHop * Math.PI * 2) * (isShin ? 0.54 : 0.28)) * m;
        py = Math.max(0.05, py + hopAir * (isShin ? 0.46 : 0.22) * m - crouch * 0.22 * m);
        rx += (hopAir * (isShin ? 0.72 : -0.48) - crouch * 0.28) * m;
      } else if (bind === 'arm_l' || bind === 'forearm_l' || bind === 'arm_r' || bind === 'forearm_r') {
        pz += (0.28 - hopAir * 0.42) * m;
        py += (hopAir * 0.28 - crouch * 0.16) * m;
        rz += sideSign * (0.18 + hopAir * 0.32) * m;
      } else if (bind === 'torso' || bind === 'head') {
        py += (hopAir * 0.16 - crouch * 0.22) * m + Math.abs(idleBreathe) * 0.04;
        rx += (0.18 * hopAir - 0.14 * crouch) * m;
      }
      break;
    }

    // 6. COLOSSUS SEISMIC MARCH: Heavy lateral weight transfer, wide hip/shoulder sway, seismic stomp!
    case 'colossus_seismic_march': {
      const swayX = s * 0.22 * m;
      const stompDrop = Math.abs(c) * 0.18 * m;
      if (bind === 'leg_l' || bind === 'shin_l' || bind === 'leg_r' || bind === 'shin_r') {
        const phaseSide = isLeft ? s : -s;
        const liftSide = Math.max(0, isLeft ? c : -c);
        pz += phaseSide * (isShin ? 0.38 : 0.20) * m;
        px += swayX * 0.35;
        py = Math.max(0.04, py + liftSide * (isShin ? 0.24 : 0.12) * m - stompDrop * 0.55);
        rx += (-phaseSide * 0.24 + liftSide * (isShin ? 0.34 : -0.22)) * m;
      } else if (bind === 'arm_l' || bind === 'forearm_l' || bind === 'arm_r' || bind === 'forearm_r') {
        const armSwing = (isLeft ? -s : s) * (isForearm ? 0.42 : 0.22) * m;
        px += swayX + sideSign * (0.08 + Math.abs(s) * 0.08) * m;
        py -= stompDrop * 0.85 - idleBreathe * 0.035;
        pz += armSwing;
        rx -= armSwing * 0.65;
        rz += sideSign * (0.08 * mechaBlend + Math.abs(s) * 0.10 * m);
      } else if (bind === 'torso' || bind === 'head') {
        px += swayX;
        py -= stompDrop - idleBreathe * 0.04;
        rz += s * 0.09 * m;
        ry += (bind === 'head' ? turnInput * 0.28 * mechaBlend : -s * 0.08 * m);
      }
      break;
    }

    // 7. WUXIA FLOAT GLIDE: Crane one-leg sword-immortal glide / Peacock fan-shimmer / Panda Tai-Chi flow!
    case 'wuxia_float_glide': {
      const flow = elapsedSec * 2.4 + walkPhaseRad * 0.65;
      if (bind === 'leg_l' || bind === 'shin_l' || bind === 'leg_r' || bind === 'shin_r') {
        if (charId === 'b_crane') {
          // Crane keeps aristocratic single-leg airborne hover pose even while gliding!
          const lift = isLeft ? 0.16 : 0.42;
          py += lift * m + Math.sin(flow) * 0.06 * mechaBlend;
          pz -= (isLeft ? 0.24 : -0.18) * m;
          rx += (isLeft ? 0.26 : -0.32) * m;
        } else if (charId === 'b_panda') {
          // Tai-Chi low wide martial horse-stance step!
          const phaseSide = isLeft ? s : -s;
          const liftSide = Math.max(0, isLeft ? c : -c);
          px += sideSign * 0.10 * m + s * 0.16 * m;
          pz += phaseSide * (isShin ? 0.36 : 0.20) * m;
          py = Math.max(0.05, py + liftSide * 0.22 * m - 0.14 * m);
        } else {
          // Peacock: graceful long wading float stride!
          const phaseSide = isLeft ? s : -s;
          const liftSide = Math.max(0, isLeft ? c : -c);
          pz += phaseSide * (isShin ? 0.48 : 0.26) * m;
          py = Math.max(0.06, py + liftSide * (isShin ? 0.36 : 0.18) * m);
        }
      } else if (bind === 'arm_l' || bind === 'forearm_l' || bind === 'arm_r' || bind === 'forearm_r') {
        // Flowing Wuxia sleeve / Tai-Chi circular palm wave!
        const taiChiX = Math.cos(flow + sideSign * 0.9) * (0.12 + 0.18 * m) * mechaBlend;
        const taiChiY = Math.sin(flow + sideSign * 0.9) * (0.10 + 0.14 * m) * mechaBlend;
        px += taiChiX;
        py += taiChiY;
        rz += sideSign * (0.14 + Math.sin(flow) * 0.16) * mechaBlend;
      } else if (bind === 'torso' || bind === 'head') {
        ry += Math.sin(flow * 0.8) * (0.08 + 0.14 * m) * mechaBlend;
        py += Math.sin(flow) * 0.05 * mechaBlend;
      }
      break;
    }

    // 8. ARACHNID CROUCH STALK: Predatory hunched torso twist + weapon-ready stride!
    case 'arachnid_crouch_stalk': {
      if (bind === 'leg_l' || bind === 'shin_l' || bind === 'leg_r' || bind === 'shin_r') {
        const phaseSide = isLeft ? s : -s;
        const liftSide = Math.max(0, isLeft ? c : -c);
        px += sideSign * 0.10 * m;
        pz += phaseSide * (isShin ? 0.52 : 0.28) * m;
        py = Math.max(0.04, py + liftSide * (isShin ? 0.30 : 0.16) * m - 0.12 * m);
        rx += (-phaseSide * 0.30 + liftSide * (isShin ? 0.48 : -0.24)) * m;
      } else if (bind === 'arm_l' || bind === 'forearm_l' || bind === 'arm_r' || bind === 'forearm_r') {
        const prowl = Math.sin(walkPhaseRad + (isLeft ? 0 : Math.PI)) * m;
        px += sideSign * (0.10 * mechaBlend + Math.abs(prowl) * 0.14);
        pz += (0.18 + prowl * (isForearm ? 0.36 : 0.18)) * mechaBlend;
        py -= 0.10 * m - idleBreathe * 0.03;
        ry -= sideSign * 0.18 * m;
      } else if (bind === 'torso' || bind === 'head') {
        py -= 0.12 * m - idleBreathe * 0.035;
        rx += (bind === 'torso' ? 0.18 : -0.10) * m;
        ry += (bind === 'head' ? turnInput * 0.34 * mechaBlend : s * 0.16 * m);
      }
      break;
    }

    case 'static_anomaly_monolith': {
      // Strictly zero humanoid locomotion sway on internal parts; bespoke eerie idle handles everything.
      return;
    }

    // 9. HEROIC JET SKATE: Armored command stride leaning into thruster-assisted skate!
    case 'heroic_jet_skate':
    default: {
      if (bind === 'leg_l' || bind === 'shin_l' || bind === 'leg_r' || bind === 'shin_r') {
        const phaseSide = isLeft ? s : -s;
        const liftSide = Math.max(0, isLeft ? c : -c);
        pz += phaseSide * (isShin ? 0.52 : 0.28) * m;
        py = Math.max(0.04, py + liftSide * (isShin ? 0.28 : 0.14) * m);
        rx += (-phaseSide * 0.26 + liftSide * (isShin ? 0.42 : -0.22)) * m;
      } else if (bind === 'arm_l' || bind === 'forearm_l' || bind === 'arm_r' || bind === 'forearm_r') {
        const swing = (isLeft ? s : -s) * (isForearm ? 0.32 : 0.16) * m;
        pz += swing;
        py += idleBreathe * 0.03;
        rx -= swing * 0.55;
      } else if (bind === 'torso' || bind === 'head') {
        py += idleBreathe * 0.032 + Math.abs(s) * 0.05 * m;
        ry += bind === 'head' ? turnInput * 0.32 * mechaBlend : -s * 0.09 * m;
      }
      break;
    }
  }

  io.pos[0] = px;
  io.pos[1] = py;
  io.pos[2] = pz;
  io.rot[0] = rx;
  io.rot[1] = ry;
  io.rot[2] = rz;
}
