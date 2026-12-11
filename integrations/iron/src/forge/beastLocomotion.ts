/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Biomechanical Animal & Prehistoric Dinosaur Locomotion Engine (`beastLocomotion.ts`)
 *
 * Drives 13 distinct zoological / paleontological gait families across all 27 beast & dinosaur
 * characters in Cybertron Forge (`t = 0.000` Alt-Mode), replacing naive per-part sine offsets
 * with true socket-pivot limb articulation, grounded stance vs. swing duty factors, metachronal
 * leg waves, lateral spinal undulation, knuckle-walking, saltatory hopping bounds, poised crane
 * stilt-wading, and cetacean dorso-ventral tail-fluke propulsion.
 */

import { isStaticAnomalyCharacter } from './anomalyRegistry';

export type BeastGaitFamily =
  | 'arachnid_tetrapod' // Spider, Scorpion: alternating 4+4 tetrapod + metachronal offset around coxa sockets
  | 'myriapod_wave' // Centipede: 12-pair traveling front-to-back metachronal leg wave + lateral S-tergites
  | 'serpentine_slither' // King Cobra: multi-wavelength lateral sinusoidal undulation + raised hood
  | 'theropod_biped' // T-Rex, Velociraptor, Spinosaurus, Dilophosaurus, Parasaurolophus, Allosaurus
  | 'sauropod_quad' // Brachiosaurus, Stegosaurus, Triceratops, Ankylosaurus, Rhino: 4-beat lateral walk
  | 'feline_prowl' // Sabertooth, Tiger: slinky diagonal stalking trot + scapular roll + spine flex
  | 'canine_trot' // Wolf-Dog: crisp 2-beat diagonal trot + alert head + wagging tail
  | 'ursine_waddle' // Panda: plantigrade rolling side-to-side waddle + rounded shoulder roll
  | 'primate_knuckle' // Chimpanzee: long forelimb knuckle-plant swing + bowed hind-leg stride
  | 'lagomorph_bound' // Rabbit: in-phase双后腿蹬跃 saltatory bound + ear stream + forepaw catch
  | 'avian_flap' // SkyDragon, Pteranodon, Bat, Owl: 2-joint shoulder+wrist power downstroke / folded upstroke
  | 'crane_wade' // Crane (仙鹤): aristocratic high-stepping stilt stride + S-neck stabilization
  | 'cetacean_swim' // Whale / Shark: dorso-ventral spinal wave + broad horizontal fluke sweep + flipper bank
  | 'cephalopod_jet' // Giant Octopus (巨型章鱼): siphon jet-propulsion surge + 8 undulating trailing tentacles
  | 'manta_glide' // Giant Manta Ray (巨型蝠鲼): graceful traveling sinusoidal pectoral wing-wave + whip tail
  | 'crustacean_scuttle' // Abyssal King Crab (帝王蟹): lateral tripod scuttling gait + snapping siege claws
  | 'seahorse_hover' // Royal Seahorse (龙宫海马): upright hovering glide + rapid dorsal fan flutter + curled tail bob
  | 'angler_lurk' // Abyssal Anglerfish (深海鮟鱇): hypnotic pendulum esca lure + sudden jaw snap + caudal sweep
  | 'medusa_pulse' // Abyssal Jellyfish (深渊水母): rhythmic radial bell contraction + buoyant surge + trailing oral-arm ribbons
  | 'nautilus_jet' // Chambered Nautilus (螺旋鹦鹉螺): hydrostatic shell pitch-rocking + siphon jet surge + cirri tentacle wave
  | 'orca_breach' // Abyssal Orca (深海虎鲸): high-speed apex cetacean dorso-ventral fluke surge + dynamic banking
  | 'squid_torpedo' // Giant Abyssal Squid (深渊大王乌贼): jet-torpedo mantle pulse + arrowhead fin undulation + feeding-club whip
  | 'eel_voltaic' // Abyssal Electric Eel (深海电鳗皇): multi-wavelength lateral serpentine swim + continuous dorsal fin ribbon wave
  | 'mantis_stalk' // Emerald Mantis (翠刃螳螂): stealth tripod stalk + rhythmic leaf-sway camouflage + poised raptorial scythe strike
  | 'beetle_siege' // Hercules Beetle (独角仙皇): heavy armored tripod tank stride + hydraulic rhinoceros-horn lift + elytra tremor
  | 'dragonfly_hover' // Mach Dragonfly (苍翼蜻蜓): counter-phased 4-wing X-tandem figure-8 hover + razor-sharp darting tail balance
  | 'hornet_buzz' // Thunder Hornet (雷霆虎头蜂): ultra-high-frequency blurred wing hover + rhythmic abdomen pump & stinger poise
  | 'butterfly_flutter' // Morpho Butterfly (幻彩闪蝶): majestic slow-sweep giant four-wing sinusoidal flutter + buoyant air-current rise
  | 'eastern_dragon_soar'; // Azure Eastern Dragon (苍穹青龙): majestic 3D sinusoidal cloud-soaring undulation across entire head-to-tail spine

export type BeastBoneRole =
  | 'body'
  | 'head'
  | 'jaw'
  | 'neck'
  | 'ear'
  | 'leg' // Arachnid / Myriapod lateral leg, or Bipedal hind leg (`limbIndex`: 0..N-1)
  | 'foreleg' // Quadruped / Knuckle / Rabbit front limb (`side`: -1 | 1)
  | 'hindleg' // Quadruped / Knuckle / Rabbit rear limb (`side`: -1 | 1)
  | 'wing' // Avian / Bat / Pteranodon / Dragon wing (`segU`: 0 = shoulder -> 1 = wingtip)
  | 'tail' // Dinosaur / Feline / Canine / Crane tail (`segU`: 0 = base -> 1 = tip)
  | 'stinger_tail' // Scorpion overhead segmented venom stinger (`segU`: 0 = base -> 1 = barb)
  | 'pincer' // Scorpion crushing chelae / Spider pedipalps (`side`: -1 | 1)
  | 'spine_seg' // Snake / Centipede body segment (`segU`: 0 = head -> 1 = tail)
  | 'fluke' // Whale horizontal tail flukes (`segU`: 0 = peduncle -> 1 = fluke tip)
  | 'flipper'; // Whale pectoral flippers (`side`: -1 | 1, `segU`: 0 -> 1)

export interface BeastAnimMeta {
  gait: BeastGaitFamily;
  role: BeastBoneRole;
  /** -1 = left, 0 = centerline, +1 = right */
  side: -1 | 0 | 1;
  /** Pair index along body (e.g. 0..3 for 8-legged arachnids, 0..11 for 24-legged centipede) */
  limbIndex: number;
  /** Total limb pairs per side (e.g. 4 for spider/scorpion, 12 for centipede) */
  limbsPerSide?: number;
  /** Normalized proximal-to-distal parameter along limb/wing/tail/body [0 = root/socket, 1 = tip/foot] */
  segU: number;
  /** Anatomical joint socket [x, y, z] in Alt-Mode space around which the whole limb rotates coherently */
  pivot: [number, number, number];
}

export interface BeastPoseResult {
  pos: [number, number, number];
  rot: [number, number, number];
}

const BEAST_POSE_SCRATCH: BeastPoseResult = {
  pos: [0, 0, 0],
  rot: [0, 0, 0],
};

const TWO_PI = Math.PI * 2;

function frac(x: number): number {
  return x - Math.floor(x);
}

function smooth01(t: number): number {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  return c * c * (3 - 2 * c);
}

/**
 * Evaluates a grounded foot/leg cycle with configurable stance duty factor `duty` in (0.35..0.80).
 * - During `[0, duty)` (Stance): foot stays planted (`lift = 0`) and sweeps smoothly from `+1` (front touchdown)
 *   to `-1` (rear toe-off) so ground speed matches foot backward sweep with zero skating!
 * - During `[duty, 1)` (Swing): foot lifts in an arch (`lift = 0 -> 1 -> 0`) and swings forward `-1 -> +1`.
 */
interface StrideCycleResult {
  /** +1 = maximum forward reach (+Z), -1 = maximum rear push-off (-Z) */
  forwardReach: number;
  /** 0 = planted on ground, 1 = peak swing clearance */
  swingLift: number;
  /** Normalized progress within swing phase [0..1], or 0 during stance */
  swingProgress: number;
}

const STRIDE_SCRATCH: StrideCycleResult = {
  forwardReach: 0,
  swingLift: 0,
  swingProgress: 0,
};

const PIVOT_SCRATCH: [number, number, number] = [0, 0, 0];

function rotateAroundPivot(
  px: number,
  py: number,
  pz: number,
  ox: number,
  oy: number,
  oz: number,
  rx: number,
  ry: number,
  rz: number,
  out: [number, number, number]
): void {
  let dx = px - ox;
  let dy = py - oy;
  let dz = pz - oz;
  if (rx !== 0) {
    const cx = Math.cos(rx);
    const sx = Math.sin(rx);
    const ny = dy * cx - dz * sx;
    const nz = dy * sx + dz * cx;
    dy = ny;
    dz = nz;
  }
  if (ry !== 0) {
    const cy = Math.cos(ry);
    const sy = Math.sin(ry);
    const nx = dx * cy + dz * sy;
    const nz = -dx * sy + dz * cy;
    dx = nx;
    dz = nz;
  }
  if (rz !== 0) {
    const cz = Math.cos(rz);
    const sz = Math.sin(rz);
    const nx = dx * cz - dy * sz;
    const ny = dx * sz + dy * cz;
    dx = nx;
    dy = ny;
  }
  out[0] = ox + dx;
  out[1] = oy + dy;
  out[2] = oz + dz;
}

function evalGroundedStrideCycle(cycleU: number, duty: number): StrideCycleResult {
  const u = frac(cycleU);
  if (u < duty) {
    const s = u / duty;
    STRIDE_SCRATCH.forwardReach = 1.0 - 2.0 * s;
    STRIDE_SCRATCH.swingLift = 0.0;
    STRIDE_SCRATCH.swingProgress = 0.0;
    return STRIDE_SCRATCH;
  }
  const w = (u - duty) / Math.max(1e-4, 1.0 - duty);
  const sw = smooth01(w);
  // Slightly skewed arch so lift peaks early-mid swing (lifting talon/paw cleanly before reaching forward)
  const lift = Math.sin(Math.pow(w, 0.86) * Math.PI);
  STRIDE_SCRATCH.forwardReach = -1.0 + 2.0 * sw;
  STRIDE_SCRATCH.swingLift = Math.max(0, lift);
  STRIDE_SCRATCH.swingProgress = w;
  return STRIDE_SCRATCH;
}

/**
 * Rotates a sagittal (vertical/fore-aft) limb part around its hip/shoulder socket `pivot`
 * with distal knee/carpal flexion for `segU > 0.45` and ground penetration protection.
 */
function applySagittalLimbArticulation(
  px: number,
  py: number,
  pz: number,
  rx: number,
  ry: number,
  rz: number,
  pivot: [number, number, number],
  forwardSwingRad: number,
  kneeFlexRad: number,
  verticalLiftM: number,
  abductionRad: number,
  side: -1 | 0 | 1,
  segU: number,
  blend: number,
  out: BeastPoseResult
): BeastPoseResult {
  const fRad = forwardSwingRad * blend;
  const kRad = kneeFlexRad * blend;
  const abd = abductionRad * blend * side;

  const px0 = pivot[0];
  const py0 = pivot[1];
  const pz0 = pivot[2];

  let dx = px - px0;
  let dy = py - py0;
  let dz = pz - pz0;

  // 1. Hip / Shoulder sagittal swing around X (thetaX = -fRad swings downward-hanging limb toward +Z!)
  const cosF = Math.cos(fRad);
  const sinF = Math.sin(fRad);
  const dy1 = dy * cosF + dz * sinF;
  const dz1 = -dy * sinF + dz * cosF;
  dy = dy1;
  dz = dz1;

  // 2. Subtle lateral abduction/roll around Z
  if (Math.abs(abd) > 1e-4) {
    const cosA = Math.cos(abd);
    const sinA = Math.sin(abd);
    const dx2 = dx * cosA - dy * sinA;
    const dy2 = dx * sinA + dy * cosA;
    dx = dx2;
    dy = dy2;
  }

  let nx = px0 + dx;
  let ny = py0 + dy + verticalLiftM * blend * (0.25 + 0.75 * segU);
  let nz = pz0 + dz;
  let nrx = rx - fRad;
  const nry = ry;
  const nrz = rz + abd;

  // 3. Multi-jointed distal knee / hock (`segU > 0.42`) + digitigrade bionic paw/talon push-off (`segU > 0.76`)
  if (segU > 0.42 && Math.abs(kRad) > 1e-4) {
    const distalW = (segU - 0.42) / 0.58;
    const bend = kRad * distalW;
    // Tuck lower shin/paw cleanly upward and back during swing arch
    ny += Math.sin(Math.abs(bend)) * 0.24 * distalW;
    nz -= Math.sin(bend) * 0.25 * distalW;
    nrx += bend;
  }

  // 4. Bionic Hydraulic Stance Compression & Digitigrade Claw/Paw Push-Off (`segU > 0.72`)
  // When limb is planted on ground (`verticalLiftM < 0.02`), bionic shock-absorber compresses at mid-stance
  // and extends into an athletic plantar push-off at rear toe-off (`fRad < -0.1`)!
  if (verticalLiftM < 0.02 * Math.max(0.2, blend)) {
    const midStanceLoad = Math.max(0, 1.0 - Math.abs(fRad) * 2.4);
    // Subtle hydraulic piston compression under body weight
    ny -= midStanceLoad * 0.045 * blend * (0.3 + 0.7 * segU);
    if (segU > 0.72) {
      const pawW = (segU - 0.72) / 0.28;
      // Flatten bionic paw pad flush onto highway during stance & plantar-flex on rear push-off
      const pushOffPitch = fRad < 0 ? -fRad * 0.65 * pawW : -fRad * 0.28 * pawW;
      nrx += pushOffPitch;
    }
  } else if (segU > 0.74) {
    // Aerodynamic bionic claw/talon curl during aerial swing recovery
    const clawCurl = Math.min(0.42, verticalLiftM * 1.15) * ((segU - 0.74) / 0.26) * blend;
    nrx += clawCurl;
  }

  // Never allow claws/paws/hooves to clip below highway surface (y = 0)
  if (ny < 0.09) {
    ny = 0.09;
  }

  out.pos[0] = nx;
  out.pos[1] = ny;
  out.pos[2] = nz;
  out.rot[0] = nrx;
  out.rot[1] = nry;
  out.rot[2] = nrz;
  return out;
}

/**
 * Pure, zero-GC biomechanical pose evaluator for all 13 animal & dinosaur gait families.
 *
 * @param meta        Anatomical bone role, gait family, limb index, segment U, and joint socket pivot
 * @param px..rz      Base conserved part pose at current transform progress `p`
 * @param elapsedSec  Continuous simulation clock (drives breathing, jaw chomp, wing flap, idle motion)
 * @param travelMeters Integrated ground travel distance (`wheelSpinRad * 0.48`), locking footsteps to road speed!
 * @param steerRad    Live steering yaw input (`WASD` turn banking / head look)
 * @param altBlend    `1.0` in Alt Beast Mode (`t = 0`), smoothly `0.0` in Mecha Mode (`t = 1`)
 * @param out         Optional reusable output struct (defaults to internal zero-GC scratch)
 */
export function evaluateBeastPartPose(
  meta: BeastAnimMeta,
  px: number,
  py: number,
  pz: number,
  rx: number,
  ry: number,
  rz: number,
  elapsedSec: number,
  travelMeters: number,
  steerRad: number,
  altBlend: number,
  out: BeastPoseResult = BEAST_POSE_SCRATCH
): BeastPoseResult {
  if (altBlend <= 0.002) {
    out.pos[0] = px;
    out.pos[1] = py;
    out.pos[2] = pz;
    out.rot[0] = rx;
    out.rot[1] = ry;
    out.rot[2] = rz;
    return out;
  }

  const { gait, role, side, limbIndex, segU, pivot } = meta;
  const steerTurn = steerRad * altBlend;

  switch (gait) {
    // =========================================================================
    // 1. ARACHNID ALTERNATING TETRAPOD GAIT (Spider & Scorpion — 8 Articulated Legs)
    // =========================================================================
    case 'arachnid_tetrapod': {
      // 1 full tetrapod stride every 2.35 meters of ground travel (+ subtle idle crawl if stationary)
      const baseCycles = travelMeters / 2.35 + elapsedSec * 0.12;

      if (role === 'leg') {
        // Tetrapod Group A: (L0, R1, L2, R3) vs Group B: (R0, L1, R2, L3) -> 0.50 phase split!
        // Plus rear-to-front metachronal ripple ((3 - limbIndex) * 0.065) so legs step organically!
        const isGroupB = ((limbIndex + (side > 0 ? 1 : 0)) & 1) === 1;
        const phaseOffset = (isGroupB ? 0.5 : 0.0) + (3 - (limbIndex & 3)) * 0.065;
        const stride = evalGroundedStrideCycle(baseCycles + phaseOffset, 0.65);

        // Turn differential: outer legs take slightly wider sweep when steering
        const turnScale = 1.0 + side * steerRad * 0.45;
        // Front & rear pairs sweep wider; middle 2 pairs provide lateral stability
        const pairAmp = limbIndex === 0 || limbIndex === 3 ? 0.30 : 0.24;
        const sweepRad = stride.forwardReach * pairAmp * turnScale * altBlend;
        const elevRad = stride.swingLift * 0.28 * altBlend;

        const px0 = pivot[0];
        const py0 = pivot[1];
        const pz0 = pivot[2];

        const dx0 = px - px0;
        const dy0 = py - py0;
        const dz0 = pz - pz0;

        // Rotate horizontally around Coxa socket Y-axis:
        // thetaY = -side * sweepRad ensures BOTH left (dx<0) and right (dx>0) legs sweep +Z when forwardReach > 0!
        const thetaY = -side * sweepRad;
        const cosY = Math.cos(thetaY);
        const sinY = Math.sin(thetaY);
        let dx = dx0 * cosY + dz0 * sinY;
        let dy = dy0;
        let dz = -dx0 * sinY + dz0 * cosY;

        // Elevate femur-tibia arch upward in radial plane during swing (`swingLift > 0`)
        if (elevRad > 1e-4) {
          const rOut = Math.hypot(dx, dz * 0.35);
          const liftH = rOut * Math.sin(elevRad) * (0.35 + 0.65 * segU);
          const pullIn = (1.0 - Math.cos(elevRad)) * 0.45;
          dy += liftH;
          dx *= 1.0 - pullIn;

          // Distal tibia/tarsus organic curl on lift & extension before plant (`segU > 0.44`)
          if (segU > 0.44) {
            const dW = (segU - 0.44) / 0.56;
            const curlOut = -Math.sin(stride.swingProgress * TWO_PI) * 0.18 * dW * altBlend;
            dx += side * curlOut;
            dy += stride.swingLift * 0.14 * dW * altBlend;
          }
        }

        const ny = Math.max(0.08, py0 + dy);
        out.pos[0] = px0 + dx;
        out.pos[1] = ny;
        out.pos[2] = pz0 + dz;
        out.rot[0] = rx + sweepRad * 0.22;
        out.rot[1] = ry + thetaY;
        out.rot[2] = rz + side * elevRad * 0.85;
        return out;
      }

      if (role === 'pincer' || role === 'jaw') {
        const snap = Math.sin(elapsedSec * 4.2 + side * 0.8) * 0.16 * altBlend;
        const bodyBob = Math.sin(baseCycles * TWO_PI * 2.0) * 0.04 * altBlend;
        out.pos[0] = px - side * snap * 0.12 * segU;
        out.pos[1] = py + bodyBob + Math.abs(snap) * 0.05 * segU;
        out.pos[2] = pz + Math.abs(snap) * 0.10 * segU;
        out.rot[0] = rx - Math.abs(snap) * 0.22;
        out.rot[1] = ry - side * snap * (role === 'pincer' ? 0.55 : 0.35);
        out.rot[2] = rz;
        return out;
      }

      if (role === 'stinger_tail') {
        // Scorpion overhead C-curved segmented venom tail: poised whip-bob + menacing strike pulse!
        const strikePulse = Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * 2.4), 3.0) * 0.38 * altBlend;
        const swayX = Math.sin(baseCycles * TWO_PI - segU * 1.4) * 0.14 * segU * altBlend;
        out.pos[0] = px + swayX;
        out.pos[1] = py + Math.sin(baseCycles * TWO_PI * 2.0) * 0.04 * altBlend - strikePulse * 0.18 * segU;
        out.pos[2] = pz + strikePulse * 0.65 * segU * segU;
        out.rot[0] = rx + strikePulse * 0.75 * segU;
        out.rot[1] = ry + swayX * 0.35;
        out.rot[2] = rz;
        return out;
      }

      // Cephalothorax & Heavy Arachnid Abdomen: twice-per-cycle crouch bob + subtle tetrapod weight roll
      const bob = Math.sin(baseCycles * TWO_PI * 2.0) * 0.045 * altBlend;
      const roll = Math.sin(baseCycles * TWO_PI) * 0.048 * altBlend;
      const isAbdomen = pz < -0.35;
      const abdLag = isAbdomen ? Math.sin(baseCycles * TWO_PI * 2.0 - 0.9) * 0.065 * altBlend : 0;
      out.pos[0] = px + roll * 0.18;
      out.pos[1] = py + bob + abdLag;
      out.pos[2] = pz;
      out.rot[0] = rx + (isAbdomen ? abdLag * 0.45 : -bob * 0.35);
      out.rot[1] = ry + steerTurn * 0.22;
      out.rot[2] = rz + roll;
      return out;
    }

    // =========================================================================
    // 2. MYRIAPOD METACHRONAL WAVE (Centipede — 14 Tergites + 24 Legs)
    // =========================================================================
    case 'myriapod_wave': {
      const waveCycles = travelMeters / 1.95 + elapsedSec * 0.22;
      const totalPairs = meta.limbsPerSide ?? 12;
      // Lateral S-wave traveling from head (segU=0) to tail (segU=1)
      const bodyPhase = waveCycles * TWO_PI - segU * TWO_PI * 1.65;
      const bodySwayX = Math.sin(bodyPhase) * (0.12 + 0.16 * segU) * altBlend;
      const bodyYaw = Math.cos(bodyPhase) * 0.22 * altBlend;

      if (role === 'leg') {
        const pairFrac = limbIndex / Math.max(1, totalPairs - 1);
        const segPhase = waveCycles * TWO_PI - pairFrac * TWO_PI * 1.65;
        const segSwayX = Math.sin(segPhase) * (0.12 + 0.16 * pairFrac) * altBlend;
        // Left & right legs on the same tergite are 180° out of phase in fast metachronal wave!
        const legCycle = waveCycles - pairFrac * 1.65 + (side > 0 ? 0.5 : 0.0);
        const stride = evalGroundedStrideCycle(legCycle, 0.58);
        const sweepRad = stride.forwardReach * 0.34 * altBlend;
        const liftY = stride.swingLift * 0.22 * segU * altBlend;

        const px0 = pivot[0];
        const pz0 = pivot[2];
        const dx0 = px - px0;
        const dz0 = pz - pz0;
        const thetaY = -side * sweepRad;
        const cosY = Math.cos(thetaY);
        const sinY = Math.sin(thetaY);

        out.pos[0] = px0 + segSwayX + dx0 * cosY + dz0 * sinY;
        out.pos[1] = Math.max(0.07, py + liftY);
        out.pos[2] = pz0 - dx0 * sinY + dz0 * cosY;
        out.rot[0] = rx;
        out.rot[1] = ry + thetaY + Math.cos(segPhase) * 0.18 * altBlend;
        out.rot[2] = rz + side * stride.swingLift * 0.28 * altBlend;
        return out;
      }

      if (role === 'jaw' || role === 'pincer') {
        // Venomous forcipules & sweeping sensory antennae
        const feeler = Math.sin(elapsedSec * 5.6 + side * 1.2) * 0.24 * altBlend;
        out.pos[0] = px + bodySwayX * 0.6 + side * feeler * 0.14 * segU;
        out.pos[1] = py + Math.cos(elapsedSec * 4.8) * 0.04 * segU * altBlend;
        out.pos[2] = pz;
        out.rot[0] = rx + feeler * 0.25;
        out.rot[1] = ry + bodyYaw + feeler * 0.42;
        out.rot[2] = rz;
        return out;
      }

      out.pos[0] = px + bodySwayX;
      out.pos[1] = py + Math.abs(Math.cos(bodyPhase)) * 0.025 * altBlend;
      out.pos[2] = pz;
      out.rot[0] = rx;
      out.rot[1] = ry + bodyYaw + steerTurn * (1 - segU) * 0.35;
      out.rot[2] = rz - Math.sin(bodyPhase) * 0.08 * altBlend;
      return out;
    }

    // =========================================================================
    // 3. SERPENTINE LATERAL UNDULATION (King Cobra & Yamata — Smooth S-Wave, Zero High-Hz Twitch!)
    // =========================================================================
    case 'serpentine_slither': {
      // Physically scaled heavy serpentine wave cadence (~0.8–1.3 Hz even at highway cruise, silky smooth!)
      const slitherCycles = travelMeters / 18.5 + elapsedSec * 0.36;
      // Head/hood (segU < 0.14) stays poised with gentle alive sway while mid-body & tail carve smooth S-curves!
      const waveEnv = smooth01((segU - 0.05) / 0.22) * (0.28 + 0.42 * segU);
      const wavePhase = slitherCycles * TWO_PI - segU * TWO_PI * 1.85;
      const latX = Math.sin(wavePhase) * waveEnv * altBlend;
      const tangentYaw = Math.cos(wavePhase) * (0.40 * smooth01((segU - 0.04) / 0.20)) * altBlend;
      const hoodSway = (1.0 - smooth01(segU / 0.25)) * Math.sin(elapsedSec * 1.9) * 0.09 * altBlend;
      const verticalGlide = Math.cos(wavePhase * 0.5) * 0.05 * (0.3 + 0.7 * segU) * altBlend;

      if (role === 'jaw') {
        const hiss = (0.3 + 0.7 * Math.abs(Math.sin(elapsedSec * 2.1))) * altBlend;
        out.pos[0] = px + latX + hoodSway;
        out.pos[1] = py - hiss * 0.08 + verticalGlide;
        out.pos[2] = pz + hiss * 0.05;
        out.rot[0] = rx + hiss * 0.26;
        out.rot[1] = ry + steerTurn * 0.42;
        out.rot[2] = rz;
        return out;
      }

      if (role === 'head' && limbIndex > 0) {
        // Multi-headed Hydra / Yamata flanking necks sway gracefully with distinct slow phase offsets!
        const neckPhase = elapsedSec * 1.65 + limbIndex * 1.18 + side * 0.55;
        const neckSwayX = Math.sin(neckPhase) * (0.14 + 0.28 * segU) * altBlend;
        const neckBobY = Math.cos(neckPhase * 0.85) * (0.08 + 0.16 * segU) * altBlend;
        out.pos[0] = px + neckSwayX;
        out.pos[1] = Math.max(0.12, py + neckBobY);
        out.pos[2] = pz + Math.sin(neckPhase * 0.7) * 0.08 * segU * altBlend;
        out.rot[0] = rx + Math.cos(neckPhase * 0.85) * 0.12 * segU * altBlend;
        out.rot[1] = ry + Math.cos(neckPhase) * 0.22 * segU * altBlend + steerTurn * 0.32;
        out.rot[2] = rz + Math.sin(neckPhase) * 0.08 * altBlend;
        return out;
      }

      out.pos[0] = px + latX + hoodSway;
      out.pos[1] = Math.max(0.08, py + verticalGlide + (segU < 0.22 ? Math.sin(elapsedSec * 1.9) * 0.05 * altBlend : 0));
      out.pos[2] = pz;
      out.rot[0] = rx;
      out.rot[1] = ry - tangentYaw + steerTurn * (1.0 - segU * 0.7) * 0.42;
      out.rot[2] = rz + Math.sin(wavePhase) * 0.08 * waveEnv * altBlend;
      return out;
    }

    // =========================================================================
    // 4. BIPEDAL THEROPOD DINOSAUR STRIDE (T-Rex, Raptor, Spino, Dilopho, Parasaur, Allo)
    // =========================================================================
    case 'theropod_biped': {
      const strideCycles = travelMeters / 3.25 + elapsedSec * 0.08;
      const phase = strideCycles * TWO_PI;
      // Lateral pelvic weight shift over planted foot + twice-per-cycle heavy stomp bob
      const weightShiftX = Math.sin(phase) * 0.14 * altBlend;
      const stompBobY = -Math.abs(Math.cos(phase)) * 0.085 * altBlend + 0.04 * altBlend;
      const torsoRoll = -Math.sin(phase) * 0.065 * altBlend;
      const torsoPitch = Math.sin(phase * 2.0) * 0.042 * altBlend;

      if (role === 'leg' || role === 'hindleg') {
        const legCycle = strideCycles + (side > 0 ? 0.5 : 0.0);
        const st = evalGroundedStrideCycle(legCycle, 0.58);
        const hipSwing = st.forwardReach * 0.42;
        const kneeBend = st.swingLift * 0.58;
        const liftY = st.swingLift * 0.36;
        return applySagittalLimbArticulation(
          px + weightShiftX * 0.4,
          py,
          pz,
          rx,
          ry,
          rz,
          pivot,
          hipSwing,
          kneeBend,
          liftY,
          0.03,
          side,
          segU,
          altBlend,
          out
        );
      }

      if (role === 'foreleg') {
        // Raptorial / theropod clawed arms counter-swinging subtly + breathing
        const armSwing = Math.sin(phase + (side > 0 ? 0 : Math.PI)) * 0.24 * altBlend;
        out.pos[0] = px + weightShiftX;
        out.pos[1] = py + stompBobY + Math.sin(elapsedSec * 3.2) * 0.04 * segU * altBlend;
        out.pos[2] = pz + armSwing * 0.16 * segU;
        out.rot[0] = rx - armSwing;
        out.rot[1] = ry;
        out.rot[2] = rz;
        return out;
      }

      if (role === 'jaw') {
        const chomp = (0.22 + 0.78 * Math.abs(Math.sin(elapsedSec * 2.35))) * altBlend;
        out.pos[0] = px - weightShiftX * 0.45;
        out.pos[1] = py + stompBobY - chomp * 0.12;
        out.pos[2] = pz - torsoPitch * 0.25;
        out.rot[0] = rx + chomp * 0.30;
        out.rot[1] = ry + steerTurn * 0.42;
        out.rot[2] = rz;
        return out;
      }

      if (role === 'tail') {
        // Counter-balancing muscular dinosaur tail sweeping opposite to pelvic shift
        const tailWave = Math.sin(phase - segU * 2.1) * (0.16 + 0.42 * segU) * altBlend;
        out.pos[0] = px - tailWave;
        out.pos[1] = py + stompBobY + Math.cos(phase * 2.0 - segU * 1.6) * 0.06 * segU * altBlend;
        out.pos[2] = pz;
        out.rot[0] = rx + torsoPitch * 0.5;
        out.rot[1] = ry - tailWave * 0.52;
        out.rot[2] = rz;
        return out;
      }

      // Head / Neck / Torso
      const isHeadOrNeck = role === 'head' || role === 'neck' || pz > 1.15;
      out.pos[0] = px + (isHeadOrNeck ? -weightShiftX * 0.35 : weightShiftX);
      out.pos[1] = py + stompBobY + (isHeadOrNeck ? -torsoPitch * 0.35 : 0);
      out.pos[2] = pz + (isHeadOrNeck ? Math.sin(phase * 2.0) * 0.07 * altBlend : 0);
      out.rot[0] = rx + (isHeadOrNeck ? -torsoPitch * 0.65 : torsoPitch);
      out.rot[1] = ry + (isHeadOrNeck ? steerTurn * 0.42 : steerTurn * 0.16);
      out.rot[2] = rz + torsoRoll;
      return out;
    }

    // =========================================================================
    // 5. HEAVY QUADRUPED 4-BEAT LATERAL WALK (Brachio, Stego, Tricera, Ankylo, Rhino)
    // =========================================================================
    case 'sauropod_quad': {
      // 4-beat lateral sequence: RL (0.00) -> FL (0.25) -> RR (0.50) -> FR (0.75), weighty giant stride!
      const strideCycles = travelMeters / 8.8 + elapsedSec * 0.16;
      const phase = strideCycles * TWO_PI;
      const heavyRoll = Math.sin(phase) * 0.048 * altBlend;
      const heavyBob = Math.sin(phase * 2.0) * 0.042 * altBlend;

      if (role === 'foreleg' || role === 'hindleg') {
        const isFront = role === 'foreleg';
        const limbOffset =
          side < 0 ? (isFront ? 0.25 : 0.0) : isFront ? 0.75 : 0.5;
        const st = evalGroundedStrideCycle(strideCycles + limbOffset, 0.70);
        return applySagittalLimbArticulation(
          px,
          py,
          pz,
          rx,
          ry,
          rz,
          pivot,
          st.forwardReach * 0.32,
          st.swingLift * 0.44,
          st.swingLift * 0.26,
          0.025,
          side,
          segU,
          altBlend,
          out
        );
      }

      if (role === 'tail') {
        // Thagomizer spikes (Stego) / Heavy Club (Ankylo) / Sauropod whip tail sweep!
        const clubSweep = Math.sin(phase - segU * 1.9) * (0.14 + 0.48 * segU) * altBlend;
        out.pos[0] = px + clubSweep;
        out.pos[1] = py + heavyBob;
        out.pos[2] = pz;
        out.rot[0] = rx;
        out.rot[1] = ry + clubSweep * 0.56;
        out.rot[2] = rz;
        return out;
      }

      if (role === 'head' || role === 'neck' || role === 'jaw') {
        const nod = Math.sin(phase * 2.0 - 0.6) * 0.065 * (0.4 + 0.6 * segU) * altBlend;
        const neckSway = Math.sin(phase - 0.5) * 0.12 * segU * altBlend;
        out.pos[0] = px + neckSway;
        out.pos[1] = py + heavyBob + nod * 0.65;
        out.pos[2] = pz;
        out.rot[0] = rx + nod + (role === 'jaw' ? Math.abs(Math.sin(elapsedSec * 2.1)) * 0.18 * altBlend : 0);
        out.rot[1] = ry + steerTurn * 0.38;
        out.rot[2] = rz + heavyRoll * 0.5;
        return out;
      }

      out.pos[0] = px + heavyRoll * 0.32;
      out.pos[1] = py + heavyBob;
      out.pos[2] = pz;
      out.rot[0] = rx + Math.cos(phase * 2.0) * 0.025 * altBlend;
      out.rot[1] = ry + steerTurn * 0.18;
      out.rot[2] = rz + heavyRoll;
      return out;
    }

    // =========================================================================
    // 6. FELINE PROWLING STALK / TROT (Sabertooth Tiger & Bengal Tiger)
    // =========================================================================
    case 'feline_prowl': {
      // Diagonal stalking trot with supple spinal flexion & smooth stride cadence (zero cartoon blur!)
      const strideCycles = travelMeters / 9.2 + elapsedSec * 0.22;
      const phase = strideCycles * TWO_PI;
      const spineFlex = Math.sin(phase * 2.0) * 0.052 * altBlend;

      if (role === 'foreleg' || role === 'hindleg') {
        const isFront = role === 'foreleg';
        // Diagonal pairs: FL + RR (~0.0), FR + RL (~0.5), slight feline lead offset (0.07)
        const offset =
          isFront
            ? side < 0
              ? 0.0
              : 0.5
            : side > 0
              ? 0.07
              : 0.57;
        const st = evalGroundedStrideCycle(strideCycles + offset, 0.54);
        // Feline shoulder blade rises subtly during weight-bearing stance!
        const scapulaRise = isFront && st.swingLift < 0.01 ? 0.05 * Math.sin((1 - Math.abs(st.forwardReach)) * Math.PI) : 0;
        return applySagittalLimbArticulation(
          px,
          py + scapulaRise * altBlend,
          pz,
          rx,
          ry,
          rz,
          pivot,
          st.forwardReach * 0.46,
          st.swingLift * 0.62,
          st.swingLift * 0.30,
          0.02,
          side,
          segU,
          altBlend,
          out
        );
      }

      if (role === 'tail') {
        // Sinuous feline S-curved tail whip at tip
        const sCurve = Math.sin(elapsedSec * 3.4 - segU * 3.1) * (0.10 + 0.34 * segU * segU) * altBlend;
        out.pos[0] = px + sCurve;
        out.pos[1] = py + Math.cos(elapsedSec * 2.6 - segU * 2.2) * 0.08 * segU * altBlend;
        out.pos[2] = pz;
        out.rot[0] = rx + 0.12 * segU * altBlend;
        out.rot[1] = ry + sCurve * 0.65;
        out.rot[2] = rz;
        return out;
      }

      if (role === 'jaw') {
        const snarl = (0.18 + 0.82 * Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * 2.5), 2.0)) * altBlend;
        out.pos[0] = px;
        out.pos[1] = py - snarl * 0.11;
        out.pos[2] = pz;
        out.rot[0] = rx + snarl * 0.28;
        out.rot[1] = ry + steerTurn * 0.38;
        out.rot[2] = rz;
        return out;
      }

      const isHead = role === 'head' || pz > 1.25;
      // Low stabilized prowling head while spine flexes behind shoulders!
      out.pos[0] = px + Math.sin(phase) * (isHead ? 0.03 : 0.06) * altBlend;
      out.pos[1] = py + (isHead ? Math.sin(phase * 2.0) * 0.022 : spineFlex * 0.85);
      out.pos[2] = pz;
      out.rot[0] = rx + (isHead ? 0.0 : spineFlex * (pz > 0 ? -0.55 : 0.55));
      out.rot[1] = ry + (isHead ? steerTurn * 0.42 : steerTurn * 0.16);
      out.rot[2] = rz + Math.sin(phase) * 0.055 * altBlend;
      return out;
    }

    // =========================================================================
    // 7. CANINE ATHLETIC TROT (Cyber Wolf-Dog — Crisp Diagonal Trot + Wagging Tail)
    // =========================================================================
    case 'canine_trot': {
      const strideCycles = travelMeters / 2.45 + elapsedSec * 0.12;
      const phase = strideCycles * TWO_PI;
      const springBob = Math.abs(Math.sin(phase)) * 0.065 * altBlend;

      if (role === 'foreleg' || role === 'hindleg') {
        const isFront = role === 'foreleg';
        const offset = (isFront ? (side < 0 ? 0.0 : 0.5) : side > 0 ? 0.02 : 0.52);
        const st = evalGroundedStrideCycle(strideCycles + offset, 0.48);
        return applySagittalLimbArticulation(
          px,
          py,
          pz,
          rx,
          ry,
          rz,
          pivot,
          st.forwardReach * 0.44,
          st.swingLift * 0.64,
          st.swingLift * 0.28,
          0.015,
          side,
          segU,
          altBlend,
          out
        );
      }

      if (role === 'tail') {
        // Energetic canine tail wag!
        const wag = Math.sin(elapsedSec * 7.8 - segU * 1.1) * (0.14 + 0.36 * segU) * altBlend;
        out.pos[0] = px + wag;
        out.pos[1] = py + springBob + 0.06 * segU * altBlend;
        out.pos[2] = pz;
        out.rot[0] = rx;
        out.rot[1] = ry + wag * 0.85;
        out.rot[2] = rz + wag * 0.35;
        return out;
      }

      if (role === 'ear') {
        const perk = Math.sin(elapsedSec * 4.4 + side) * 0.08 * altBlend;
        out.pos[0] = px;
        out.pos[1] = py + springBob * 0.6;
        out.pos[2] = pz;
        out.rot[0] = rx + perk;
        out.rot[1] = ry + steerTurn * 0.4;
        out.rot[2] = rz;
        return out;
      }

      out.pos[0] = px;
      out.pos[1] = py + springBob - (role === 'jaw' ? Math.abs(Math.sin(elapsedSec * 3.2)) * 0.06 * altBlend : 0);
      out.pos[2] = pz;
      out.rot[0] = rx + (role === 'jaw' ? Math.abs(Math.sin(elapsedSec * 3.2)) * 0.20 * altBlend : 0);
      out.rot[1] = ry + (role === 'head' ? steerTurn * 0.44 : steerTurn * 0.16);
      out.rot[2] = rz + Math.sin(phase) * 0.035 * altBlend;
      return out;
    }

    // =========================================================================
    // 8. URSINE PLANTIGRADE WADDLE (Iron Panda — Side-to-Side Rolling Waddle)
    // =========================================================================
    case 'ursine_waddle': {
      // Bears & Pandas walk with a near-lateral pace (same-side limbs close in phase -> adorable heavy side roll!)
      const strideCycles = travelMeters / 2.55 + elapsedSec * 0.09;
      const phase = strideCycles * TWO_PI;
      const waddleRoll = Math.sin(phase) * 0.095 * altBlend;
      const waddleSwayX = Math.sin(phase) * 0.14 * altBlend;
      const waddleBobY = Math.abs(Math.cos(phase)) * 0.055 * altBlend;

      if (role === 'foreleg' || role === 'hindleg') {
        const isFront = role === 'foreleg';
        const offset = (side < 0 ? 0.0 : 0.5) + (isFront ? 0.12 : 0.0);
        const st = evalGroundedStrideCycle(strideCycles + offset, 0.64);
        return applySagittalLimbArticulation(
          px + waddleSwayX * 0.45,
          py,
          pz,
          rx,
          ry,
          rz,
          pivot,
          st.forwardReach * 0.36,
          st.swingLift * 0.42,
          st.swingLift * 0.24,
          0.06,
          side,
          segU,
          altBlend,
          out
        );
      }

      const isHead = role === 'head' || role === 'ear' || role === 'jaw';
      const headNod = Math.sin(phase * 2.0) * 0.065 * altBlend;
      out.pos[0] = px + waddleSwayX * (isHead ? 1.12 : 0.85);
      out.pos[1] = py + waddleBobY + (isHead ? headNod * 0.4 : 0);
      out.pos[2] = pz;
      out.rot[0] = rx + (isHead ? headNod : 0);
      out.rot[1] = ry + (isHead ? steerTurn * 0.38 : waddleRoll * 0.35);
      out.rot[2] = rz + waddleRoll;
      return out;
    }

    // =========================================================================
    // 9. PRIMATE KNUCKLE-WALKING GAIT (Silverback Chimpanzee — Long Forearms + Sloped Back)
    // =========================================================================
    case 'primate_knuckle': {
      const strideCycles = travelMeters / 2.75 + elapsedSec * 0.10;
      const phase = strideCycles * TWO_PI;
      // Knuckle-walking shoulder swagger & torso pitch rock!
      const swaggerRoll = Math.sin(phase) * 0.088 * altBlend;
      const chestVaultY = Math.sin(phase * 2.0) * 0.075 * altBlend;

      if (role === 'foreleg' || role === 'hindleg') {
        const isFront = role === 'foreleg';
        // Diagonal-coupled knuckle stride: massive long forelimbs swing wide from high shoulders!
        const offset = isFront ? (side < 0 ? 0.0 : 0.5) : side > 0 ? 0.14 : 0.64;
        const st = evalGroundedStrideCycle(strideCycles + offset, 0.58);
        return applySagittalLimbArticulation(
          px,
          py,
          pz,
          rx,
          ry,
          rz,
          pivot,
          st.forwardReach * (isFront ? 0.44 : 0.36),
          st.swingLift * (isFront ? 0.48 : 0.54),
          st.swingLift * (isFront ? 0.32 : 0.24),
          isFront ? 0.065 : 0.045,
          side,
          segU,
          altBlend,
          out
        );
      }

      out.pos[0] = px + Math.sin(phase) * 0.11 * altBlend;
      out.pos[1] = py + chestVaultY - (role === 'jaw' ? Math.abs(Math.sin(elapsedSec * 2.8)) * 0.08 * altBlend : 0);
      out.pos[2] = pz;
      out.rot[0] = rx + Math.cos(phase * 2.0) * 0.05 * altBlend + (role === 'jaw' ? Math.abs(Math.sin(elapsedSec * 2.8)) * 0.24 * altBlend : 0);
      out.rot[1] = ry + swaggerRoll * 0.45 + steerTurn * 0.30;
      out.rot[2] = rz + swaggerRoll;
      return out;
    }

    // =========================================================================
    // 10. LAGOMORPH SALTATORY HOPPING BOUND (Rabbit — In-Phase Hind Kick + Ear Stream)
    // =========================================================================
    case 'lagomorph_bound': {
      // Authentic rabbit bound: BOTH hind legs kick IN-PHASE (`offset = 0`), launching into an aerial hop arc,
      // while forepaws reach down (`offset = 0.46`) to catch touchdown before the hind feet overtake them!
      const hopCycles = travelMeters / 2.95 + elapsedSec * 0.16;
      const uHop = frac(hopCycles);
      // Hop parabola peaks at uHop ~ 0.35 (+0.52m airborne!) and compresses at landing uHop ~ 0.82
      const hopArcY = Math.max(0, Math.sin(uHop * Math.PI * 1.35)) * 0.52 * altBlend;
      const crouchY = uHop > 0.74 ? -Math.sin(((uHop - 0.74) / 0.26) * Math.PI) * 0.10 * altBlend : 0;
      const bodyPitch = Math.cos(uHop * TWO_PI) * 0.22 * altBlend;

      if (role === 'hindleg') {
        // Both left & right hind legs kick backward simultaneously at takeoff (uHop: 0 -> 0.38) and tuck forward mid-air!
        const kickSweep = -Math.sin(uHop * TWO_PI) * 0.56;
        const tuckLift = hopArcY + Math.max(0, Math.sin((uHop - 0.25) * Math.PI * 1.4)) * 0.24;
        PIVOT_SCRATCH[0] = pivot[0];
        PIVOT_SCRATCH[1] = pivot[1] + hopArcY + crouchY;
        PIVOT_SCRATCH[2] = pivot[2];
        return applySagittalLimbArticulation(
          px,
          py + crouchY,
          pz,
          rx,
          ry,
          rz,
          PIVOT_SCRATCH,
          kickSweep,
          Math.max(0, -kickSweep) * 0.75,
          tuckLift,
          0.02,
          side,
          segU,
          altBlend,
          out
        );
      }

      if (role === 'foreleg') {
        const foreReach = Math.sin((uHop + 0.18) * TWO_PI) * 0.46;
        PIVOT_SCRATCH[0] = pivot[0];
        PIVOT_SCRATCH[1] = pivot[1] + hopArcY * 0.85 + crouchY;
        PIVOT_SCRATCH[2] = pivot[2];
        return applySagittalLimbArticulation(
          px,
          py + hopArcY * 0.85 + crouchY,
          pz,
          rx,
          ry,
          rz,
          PIVOT_SCRATCH,
          foreReach,
          Math.max(0, -foreReach) * 0.55,
          hopArcY * 0.85,
          0.015,
          side,
          segU,
          altBlend,
          out
        );
      }

      if (role === 'ear') {
        // Long 1.3m mechanical rabbit ears stream back on launch and perk up on landing!
        const earFoldBack = Math.sin(uHop * Math.PI * 1.35) * 0.36 * segU * altBlend;
        out.pos[0] = px + side * earFoldBack * 0.08;
        out.pos[1] = py + hopArcY + crouchY - earFoldBack * 0.18;
        out.pos[2] = pz - earFoldBack * 0.42;
        out.rot[0] = rx - earFoldBack * 0.85;
        out.rot[1] = ry + steerTurn * 0.35;
        out.rot[2] = rz;
        return out;
      }

      out.pos[0] = px;
      out.pos[1] = Math.max(0.10, py + hopArcY + crouchY);
      out.pos[2] = pz;
      out.rot[0] = rx - bodyPitch;
      out.rot[1] = ry + steerTurn * 0.32;
      out.rot[2] = rz;
      return out;
    }

    // =========================================================================
    // 11. AVIAN / CHIROPTERAN 2-JOINT WING FLAP (SkyDragon, Pteranodon, Bat, Owl)
    // =========================================================================
    case 'avian_flap': {
      // Majestic sweeping wingbeats (~0.62–0.78 Hz even at high airspeed — zero frantic buzzing!)
      const flapFreq = 3.1;
      const flapPhase = elapsedSec * flapFreq + travelMeters * 0.045;
      // Aerodynamic lift surges slightly lagging the power downstroke!
      const liftBobY = Math.cos(flapPhase) * 0.22 * altBlend;

      if (role === 'wing') {
        const px0 = pivot[0];
        const py0 = pivot[1];
        const dx0 = Math.abs(px) - Math.abs(px0);
        const dy0 = py - py0;

        // Proximal humerus flap + delayed distal wrist whip (`-segU * 0.95` phase lag!)
        const shoulderAngle = Math.sin(flapPhase) * 0.46 * altBlend;
        const wristAngle = Math.sin(flapPhase - 0.85) * 0.34 * Math.max(0, segU - 0.38) * altBlend;
        const totalFlap = shoulderAngle + wristAngle;

        const cosF = Math.cos(totalFlap);
        const sinF = Math.sin(totalFlap);
        const rxSpan = Math.abs(px0) + dx0 * cosF - dy0 * sinF;
        const rySpan = py0 + liftBobY + dx0 * sinF + dy0 * cosF;

        out.pos[0] = side * rxSpan;
        out.pos[1] = Math.max(0.18, rySpan);
        out.pos[2] = pz + Math.cos(flapPhase) * 0.14 * segU * altBlend;
        out.rot[0] = rx + Math.cos(flapPhase) * 0.16 * segU * altBlend;
        out.rot[1] = ry - side * Math.cos(flapPhase) * 0.12 * segU * altBlend;
        out.rot[2] = rz + side * totalFlap;
        return out;
      }

      if (role === 'tail') {
        const tailPitch = Math.sin(flapPhase - segU * 1.4) * 0.16 * segU * altBlend;
        out.pos[0] = px + steerTurn * 0.35 * segU;
        out.pos[1] = py + liftBobY + tailPitch * 0.32;
        out.pos[2] = pz;
        out.rot[0] = rx + tailPitch;
        out.rot[1] = ry - steerTurn * 0.35 * segU;
        out.rot[2] = rz;
        return out;
      }

      // Owl / Bat / Pterosaur radar head scan + tucked talons
      const owlHeadYaw =
        role === 'head' || role === 'ear'
          ? Math.sin(elapsedSec * 1.9) * 0.24 * altBlend + steerTurn * 0.48
          : steerTurn * 0.22;
      out.pos[0] = px;
      out.pos[1] = Math.max(0.15, py + liftBobY);
      out.pos[2] = pz;
      out.rot[0] = rx + Math.sin(flapPhase) * 0.05 * altBlend;
      out.rot[1] = ry + owlHeadYaw;
      out.rot[2] = rz - steerTurn * 0.35;
      return out;
    }

    // =========================================================================
    // 12. ARISTOCRATIC CRANE STILT-WADE (Red-Crowned Crane 丹顶仙鹤 — High-Step + S-Neck)
    // =========================================================================
    case 'crane_wade': {
      // Graceful poised long-legged wading stride with high knee lift and S-neck stabilization!
      const strideCycles = travelMeters / 2.8 + elapsedSec * 0.08;
      const phase = strideCycles * TWO_PI;
      const graceBobY = Math.sin(phase * 2.0) * 0.05 * altBlend;

      if (role === 'leg' || role === 'hindleg') {
        const legCycle = strideCycles + (side > 0 ? 0.5 : 0.0);
        const st = evalGroundedStrideCycle(legCycle, 0.56);
        // Crane signature: poised high knee lift (+0.44m) & pointed tarsus during swing!
        const poisedLift = Math.pow(st.swingLift, 0.75) * 0.44;
        return applySagittalLimbArticulation(
          px,
          py,
          pz,
          rx,
          ry,
          rz,
          pivot,
          st.forwardReach * 0.40,
          st.swingLift * 0.68,
          poisedLift,
          0.015,
          side,
          segU,
          altBlend,
          out
        );
      }

      if (role === 'wing') {
        // Folded white/black crane plumes breathing gracefully along flanks
        const breathe = (0.5 + 0.5 * Math.sin(elapsedSec * 2.2)) * 0.09 * segU * altBlend;
        out.pos[0] = px + side * breathe * 0.45;
        out.pos[1] = py + graceBobY + breathe * 0.35;
        out.pos[2] = pz;
        out.rot[0] = rx;
        out.rot[1] = ry - side * breathe * 0.5;
        out.rot[2] = rz + side * breathe;
        return out;
      }

      if (role === 'neck' || role === 'head' || role === 'jaw') {
        // Classic avian head-bob / S-neck figure-8 glide!
        const glideZ = Math.sin(phase * 2.0 - 0.8) * 0.11 * segU * altBlend;
        out.pos[0] = px;
        out.pos[1] = py + graceBobY * 0.5;
        out.pos[2] = pz + glideZ;
        out.rot[0] = rx + glideZ * 0.55;
        out.rot[1] = ry + steerTurn * 0.45 * segU;
        out.rot[2] = rz;
        return out;
      }

      out.pos[0] = px + Math.sin(phase) * 0.05 * altBlend;
      out.pos[1] = py + graceBobY;
      out.pos[2] = pz;
      out.rot[0] = rx + Math.sin(phase * 2.0) * 0.03 * altBlend;
      out.rot[1] = ry + steerTurn * 0.2;
      out.rot[2] = rz + Math.sin(phase) * 0.04 * altBlend;
      return out;
    }

    // =========================================================================
    // 13. CETACEAN DORSO-VENTRAL FLUKE SWIM (Abyssal Whale 深海巨鲸)
    // =========================================================================
    case 'cetacean_swim': {
      // Whales swim via a VERTICAL (dorso-ventral) spinal wave — opposite of fish/snakes!
      const swimPhase = (travelMeters / 4.2 + elapsedSec * 0.42) * TWO_PI;
      const bodyGlideY = Math.sin(swimPhase) * 0.18 * altBlend;

      if (role === 'fluke' || role === 'tail') {
        // Amplitude grows quadratically along peduncle (`segU: 0 -> 1`) to wide horizontal tail flukes!
        const wave = swimPhase - (0.35 + segU * 1.85);
        const vertSweep = Math.sin(wave) * (0.16 + 0.58 * segU * segU) * altBlend;
        const flukePitch = Math.cos(wave) * (0.22 + 0.46 * segU) * altBlend;
        out.pos[0] = px + steerTurn * 0.28 * segU;
        out.pos[1] = Math.max(0.22, py + bodyGlideY * 0.35 + vertSweep);
        out.pos[2] = pz;
        out.rot[0] = rx + flukePitch;
        out.rot[1] = ry - steerTurn * 0.25 * segU;
        out.rot[2] = rz;
        return out;
      }

      if (role === 'flipper') {
        // Long sweeping humpback/blue-whale pectoral flippers banking hydrodynamically!
        const bank = Math.sin(swimPhase - 0.7) * 0.26 * segU * altBlend;
        const px0 = pivot[0];
        const py0 = pivot[1];
        const dx0 = Math.abs(px) - Math.abs(px0);
        const dy0 = py - py0;
        const cosB = Math.cos(bank);
        const sinB = Math.sin(bank);
        out.pos[0] = side * (Math.abs(px0) + dx0 * cosB - dy0 * sinB);
        out.pos[1] = Math.max(0.18, py0 + bodyGlideY + dx0 * sinB + dy0 * cosB);
        out.pos[2] = pz;
        out.rot[0] = rx + Math.cos(swimPhase) * 0.12 * segU * altBlend;
        out.rot[1] = ry;
        out.rot[2] = rz + side * bank;
        return out;
      }

      // Colossal Whale Cranium, Baleen Ventral Pleats & Dorsal Hull
      const hullPitch = Math.cos(swimPhase) * 0.075 * altBlend;
      out.pos[0] = px;
      out.pos[1] = Math.max(0.20, py + bodyGlideY - (role === 'jaw' ? Math.abs(Math.sin(elapsedSec * 1.4)) * 0.12 * altBlend : 0));
      out.pos[2] = pz;
      out.rot[0] = rx - hullPitch + (role === 'jaw' ? Math.abs(Math.sin(elapsedSec * 1.4)) * 0.16 * altBlend : 0);
      out.rot[1] = ry + steerTurn * 0.28;
      out.rot[2] = rz - steerTurn * 0.32;
      return out;
    }

    // =========================================================================
    // 14. CEPHALOPOD JET PROPULSION (Giant Octopus 巨型章鱼 — Mantle Pulse + 8 Tentacle Wave)
    // =========================================================================
    case 'cephalopod_jet': {
      const jetPhase = (travelMeters / 3.4 + elapsedSec * 0.52) * TWO_PI;
      const jetSurgeZ = Math.sin(jetPhase) * 0.24 * altBlend;
      const floatBobY = Math.cos(jetPhase * 0.8) * 0.16 * altBlend;

      if (role === 'tail') {
        // 8 multi-jointed tentacles curl & ripple with traveling fluid wave!
        const armPhase = jetPhase - segU * 3.8 + limbIndex * 0.95 + (side > 0 ? 0.55 : 0);
        const waveX = Math.sin(armPhase) * (0.14 + 0.56 * segU * segU) * altBlend;
        const waveY = Math.cos(armPhase * 0.85) * (0.10 + 0.36 * segU) * altBlend;
        // During jet compression, tentacles streamline closer together then fan out!
        const contractX = -side * Math.sin(jetPhase) * 0.28 * segU * altBlend;
        out.pos[0] = px + waveX + contractX + steerTurn * 0.35 * segU;
        out.pos[1] = Math.max(0.18, py + floatBobY + waveY);
        out.pos[2] = pz + jetSurgeZ * (1.0 - segU * 0.45);
        out.rot[0] = rx + waveY * 0.65;
        out.rot[1] = ry + waveX * 0.72 - steerTurn * 0.30 * segU;
        out.rot[2] = rz + side * Math.sin(armPhase) * 0.32 * segU * altBlend;
        return out;
      }

      if (role === 'flipper') {
        const ripple = Math.sin(jetPhase * 1.4 - segU * 2.2) * 0.24 * segU * altBlend;
        out.pos[0] = px + side * ripple * 0.28;
        out.pos[1] = py + floatBobY + ripple * 0.42;
        out.pos[2] = pz + jetSurgeZ;
        out.rot[0] = rx + ripple * 0.35;
        out.rot[1] = ry + steerTurn * 0.25;
        out.rot[2] = rz + side * ripple * 0.85;
        return out;
      }

      // Bulbous mantle dome rhythmically inflates & contracts on every water-jet stroke!
      const mantlePulse = Math.sin(jetPhase) * 0.08 * altBlend;
      out.pos[0] = px + side * mantlePulse * 0.85;
      out.pos[1] = Math.max(0.24, py + floatBobY + mantlePulse * 0.45);
      out.pos[2] = pz + jetSurgeZ;
      out.rot[0] = rx - Math.cos(jetPhase) * 0.09 * altBlend;
      out.rot[1] = ry + steerTurn * 0.32;
      out.rot[2] = rz - steerTurn * 0.36;
      return out;
    }

    // =========================================================================
    // 15. MOBULIFORM MANTA RAY WING-WAVE (Giant Manta Ray 巨型蝠鲼 — Undulating Hydrofoil Glide)
    // =========================================================================
    case 'manta_glide': {
      const glidePhase = (travelMeters / 3.9 + elapsedSec * 0.46) * TWO_PI;
      const bodySoarY = Math.cos(glidePhase) * 0.22 * altBlend;

      if (role === 'wing') {
        // Real manta rays fly underwater via a traveling front-to-back & root-to-tip sinusoidal wave!
        const px0 = pivot[0];
        const py0 = pivot[1];
        const dx0 = Math.abs(px) - Math.abs(px0);
        const dy0 = py - py0;
        const waveAngle =
          (Math.sin(glidePhase - segU * 1.65) * 0.44 +
            Math.sin(glidePhase - segU * 2.65) * 0.22 * segU) *
          altBlend;
        const cosW = Math.cos(waveAngle);
        const sinW = Math.sin(waveAngle);
        const nxSpan = Math.abs(px0) + dx0 * cosW - dy0 * sinW;
        const nySpan = py0 + bodySoarY + dx0 * sinW + dy0 * cosW;
        out.pos[0] = side * nxSpan;
        out.pos[1] = Math.max(0.22, nySpan);
        out.pos[2] = pz + Math.cos(glidePhase - segU * 1.4) * 0.14 * segU * altBlend;
        out.rot[0] = rx + Math.cos(glidePhase - segU * 1.65) * 0.22 * segU * altBlend;
        out.rot[1] = ry - side * steerTurn * 0.18;
        out.rot[2] = rz + side * waveAngle;
        return out;
      }

      if (role === 'tail') {
        const whip = Math.sin(glidePhase * 1.15 - segU * 2.8) * (0.12 + 0.48 * segU) * altBlend;
        out.pos[0] = px + whip + steerTurn * 0.45 * segU;
        out.pos[1] = Math.max(0.22, py + bodySoarY + Math.cos(glidePhase - segU * 2.1) * 0.14 * segU * altBlend);
        out.pos[2] = pz;
        out.rot[0] = rx + Math.sin(glidePhase - segU * 2.0) * 0.14 * segU * altBlend;
        out.rot[1] = ry - whip * 0.65 - steerTurn * 0.35 * segU;
        out.rot[2] = rz;
        return out;
      }

      out.pos[0] = px;
      out.pos[1] = Math.max(0.24, py + bodySoarY);
      out.pos[2] = pz;
      out.rot[0] = rx - Math.sin(glidePhase) * 0.08 * altBlend;
      out.rot[1] = ry + steerTurn * 0.30;
      out.rot[2] = rz - steerTurn * 0.48;
      return out;
    }

    // =========================================================================
    // 16. CRUSTACEAN SCUTTLE (Abyssal King Crab 帝王蟹 — 6-Legged Alternating Scuttle + Heavy Pincer Snap)
    // =========================================================================
    case 'crustacean_scuttle': {
      const scuttleCycles = travelMeters / 2.25 + elapsedSec * 0.16;

      if (role === 'leg') {
        const isGroupB = ((limbIndex + (side > 0 ? 1 : 0)) & 1) === 1;
        const phaseOffset = (isGroupB ? 0.5 : 0.0) + (2 - (limbIndex % 3)) * 0.09;
        const stride = evalGroundedStrideCycle(scuttleCycles + phaseOffset, 0.62);
        const sweepRad = stride.forwardReach * 0.32 * altBlend;
        const elevRad = stride.swingLift * 0.34 * altBlend;

        const px0 = pivot[0];
        const py0 = pivot[1];
        const pz0 = pivot[2];
        const dx0 = px - px0;
        const dy0 = py - py0;
        const dz0 = pz - pz0;
        const thetaY = -side * sweepRad;
        const cosY = Math.cos(thetaY);
        const sinY = Math.sin(thetaY);

        let dx = dx0 * cosY + dz0 * sinY;
        let dy = dy0;
        const dz = -dx0 * sinY + dz0 * cosY;
        if (elevRad > 1e-4) {
          const rOut = Math.hypot(dx, dz * 0.3);
          dy += rOut * Math.sin(elevRad) * (0.35 + 0.65 * segU);
          dx *= 1.0 - (1.0 - Math.cos(elevRad)) * 0.35;
        }
        out.pos[0] = px0 + dx;
        out.pos[1] = Math.max(0.09, py0 + dy);
        out.pos[2] = pz0 + dz;
        out.rot[0] = rx + sweepRad * 0.20;
        out.rot[1] = ry + thetaY;
        out.rot[2] = rz + side * elevRad * 0.90;
        return out;
      }

      if (role === 'pincer') {
        const snap = Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * 3.6 + (side > 0 ? 0 : 1.7)), 2.5) * 0.24 * altBlend;
        const heave = Math.sin(scuttleCycles * TWO_PI * 2.0) * 0.04 * altBlend;
        out.pos[0] = px - side * snap * 0.18 * segU;
        out.pos[1] = py + heave + snap * 0.12 * segU;
        out.pos[2] = pz + snap * 0.16 * segU;
        out.rot[0] = rx - snap * 0.28;
        out.rot[1] = ry - side * snap * 0.65;
        out.rot[2] = rz;
        return out;
      }

      const roll = Math.sin(scuttleCycles * TWO_PI) * 0.062 * altBlend;
      const bob = Math.abs(Math.sin(scuttleCycles * TWO_PI)) * 0.055 * altBlend;
      out.pos[0] = px + Math.sin(scuttleCycles * TWO_PI) * 0.09 * altBlend;
      out.pos[1] = py + bob;
      out.pos[2] = pz;
      out.rot[0] = rx;
      out.rot[1] = ry + steerTurn * 0.26;
      out.rot[2] = rz + roll;
      return out;
    }

    // =========================================================================
    // 17. SEAHORSE UPRIGHT HOVER (Royal Seahorse 龙宫海马 — Rapid Dorsal Fan Flutter + Bob)
    // =========================================================================
    case 'seahorse_hover': {
      const hoverPhase = (travelMeters / 3.2 + elapsedSec * 0.58) * TWO_PI;
      const hoverBobY = Math.sin(hoverPhase) * 0.20 * altBlend;
      const forwardLean = Math.min(0.26, Math.abs(travelMeters * 0.01) * 0.0 + 0.14) * altBlend;

      if (role === 'wing' || role === 'flipper') {
        // Real seahorses beat their dorsal & pectoral fins rapidly (~12–20 Hz visually scaled to 11 rad/s)!
        const flutter = Math.sin(elapsedSec * 12.5 - segU * 4.5 + side * 0.6) * 0.28 * (0.3 + 0.7 * segU) * altBlend;
        out.pos[0] = px + (role === 'wing' ? flutter * 0.32 : side * flutter * 0.22);
        out.pos[1] = py + hoverBobY;
        out.pos[2] = pz + Math.cos(elapsedSec * 12.5 - segU * 3.5) * 0.08 * segU * altBlend;
        out.rot[0] = rx;
        out.rot[1] = ry + flutter * 1.15;
        out.rot[2] = rz + side * flutter * 0.45;
        return out;
      }

      if (role === 'tail') {
        const curlWave = Math.sin(hoverPhase - segU * 2.4) * 0.16 * segU * altBlend;
        out.pos[0] = px + curlWave * 0.75 + steerTurn * 0.28 * segU;
        out.pos[1] = Math.max(0.20, py + hoverBobY + Math.cos(hoverPhase - segU * 2.0) * 0.12 * segU * altBlend);
        out.pos[2] = pz + Math.sin(hoverPhase) * 0.08 * segU * altBlend;
        out.rot[0] = rx + curlWave * 0.85;
        out.rot[1] = ry - steerTurn * 0.25 * segU;
        out.rot[2] = rz;
        return out;
      }

      out.pos[0] = px;
      out.pos[1] = Math.max(0.24, py + hoverBobY);
      out.pos[2] = pz;
      out.rot[0] = rx + forwardLean * 0.35 + Math.cos(hoverPhase) * 0.06 * altBlend;
      out.rot[1] = ry + steerTurn * 0.36;
      out.rot[2] = rz - steerTurn * 0.28;
      return out;
    }

    // =========================================================================
    // 18. ABYSSAL ANGLERFISH LURK (深海鮟鱇 — Pendulum Bioluminescent Lure + Ambush Jaw Snap)
    // =========================================================================
    case 'angler_lurk': {
      const lurkPhase = (travelMeters / 3.5 + elapsedSec * 0.48) * TWO_PI;
      const prowBobY = Math.sin(lurkPhase) * 0.15 * altBlend;

      if (role === 'stinger_tail') {
        // Hypnotic pendulum swing of the glowing bioluminescent esca fishing rod!
        const lureSway = Math.sin(elapsedSec * 2.75) * 0.34 * segU * segU * altBlend;
        const lureBob = Math.cos(elapsedSec * 3.85) * 0.14 * segU * altBlend;
        out.pos[0] = px + lureSway;
        out.pos[1] = py + prowBobY + lureBob;
        out.pos[2] = pz + Math.sin(elapsedSec * 1.9) * 0.12 * segU * altBlend;
        out.rot[0] = rx + lureBob * 0.8;
        out.rot[1] = ry + lureSway * 0.65;
        out.rot[2] = rz + lureSway * 0.55;
        return out;
      }

      if (role === 'jaw') {
        // Sudden cavernous ambush chomp!
        const chomp = Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * 2.2), 3.0) * altBlend;
        out.pos[0] = px;
        out.pos[1] = py + prowBobY - chomp * 0.24;
        out.pos[2] = pz + chomp * 0.12;
        out.rot[0] = rx + chomp * 0.42;
        out.rot[1] = ry + steerTurn * 0.32;
        out.rot[2] = rz;
        return out;
      }

      if (role === 'tail') {
        const tailSweep = Math.sin(lurkPhase * 1.4 - segU * 2.2) * (0.18 + 0.48 * segU) * altBlend;
        out.pos[0] = px + tailSweep + steerTurn * 0.36 * segU;
        out.pos[1] = py + prowBobY;
        out.pos[2] = pz;
        out.rot[0] = rx;
        out.rot[1] = ry - tailSweep * 0.85;
        out.rot[2] = rz;
        return out;
      }

      if (role === 'flipper') {
        const scull = Math.sin(lurkPhase * 1.6 + (side > 0 ? Math.PI : 0)) * 0.28 * segU * altBlend;
        out.pos[0] = px + side * scull * 0.20;
        out.pos[1] = py + prowBobY + Math.cos(lurkPhase * 1.6) * 0.12 * segU * altBlend;
        out.pos[2] = pz + scull * 0.24;
        out.rot[0] = rx;
        out.rot[1] = ry + side * scull * 0.75;
        out.rot[2] = rz + side * scull * 0.35;
        return out;
      }

      out.pos[0] = px + Math.sin(lurkPhase * 1.4) * 0.08 * altBlend;
      out.pos[1] = Math.max(0.22, py + prowBobY);
      out.pos[2] = pz;
      out.rot[0] = rx + Math.cos(lurkPhase) * 0.05 * altBlend;
      out.rot[1] = ry + steerTurn * 0.32;
      out.rot[2] = rz - steerTurn * 0.30;
      return out;
    }

    // =========================================================================
    // 19. ABYSSAL MEDUSA BELL PULSATION (深渊水母 — Radial Umbrella Contraction + Trailing Ribbons)
    // =========================================================================
    case 'medusa_pulse': {
      const pulsePhase = (travelMeters / 3.6 + elapsedSec * 0.56) * TWO_PI;
      // Asymmetric jellyfish bell beat: brisk contraction (thrust), slow graceful expansion!
      const beatRaw = Math.sin(pulsePhase) + 0.28 * Math.sin(pulsePhase * 2.0);
      const liftSurgeY = Math.cos(pulsePhase - 0.55) * 0.28 * altBlend;

      if (role === 'tail') {
        // Trailing bioluminescent stinger tentacles & frilled oral arms drifting in lagging underwater waves
        const ribbonPhase = pulsePhase - segU * 4.2 + limbIndex * 0.78 + (side > 0 ? 0.65 : 0);
        const driftX = Math.sin(ribbonPhase) * (0.10 + 0.42 * segU * segU) * altBlend;
        const driftZ = Math.cos(ribbonPhase * 0.85) * (0.12 + 0.36 * segU) * altBlend;
        const tuckIn = -side * Math.max(0, beatRaw) * 0.14 * segU * altBlend;
        out.pos[0] = px + driftX + tuckIn + steerTurn * 0.25 * segU;
        out.pos[1] = Math.max(0.18, py + liftSurgeY * (1.0 - segU * 0.35));
        out.pos[2] = pz + driftZ - Math.max(0, beatRaw) * 0.22 * segU * altBlend;
        out.rot[0] = rx + driftZ * 0.55;
        out.rot[1] = ry + driftX * 0.45;
        out.rot[2] = rz + side * Math.sin(ribbonPhase) * 0.26 * segU * altBlend;
        return out;
      }

      // Translucent umbrella bell dome & rim petals expand radially on recovery and squeeze inward on propulsion!
      const radialScale = 1.0 - beatRaw * 0.14 * (0.25 + 0.75 * segU) * altBlend;
      const dx = px - pivot[0];
      const dz = pz - pivot[2];
      out.pos[0] = pivot[0] + dx * radialScale;
      out.pos[1] = Math.max(0.32, py + liftSurgeY + beatRaw * 0.12 * (1.0 - segU) * altBlend);
      out.pos[2] = pivot[2] + dz * radialScale;
      out.rot[0] = rx + Math.cos(pulsePhase) * 0.08 * altBlend;
      out.rot[1] = ry + steerTurn * 0.25;
      out.rot[2] = rz - side * beatRaw * 0.16 * segU * altBlend - steerTurn * 0.24;
      return out;
    }

    // =========================================================================
    // 20. CHAMBERED NAUTILUS HYDROSTATIC JET (螺旋鹦鹉螺 — Shell Pitch-Rock + Cirri Wave)
    // =========================================================================
    case 'nautilus_jet': {
      const jetPhase = (travelMeters / 3.2 + elapsedSec * 0.58) * TWO_PI;
      // Real nautiluses rock smoothly forward/back in pitch with every hyponome water-jet pulse!
      const rockPitch = Math.sin(jetPhase) * 0.16 * altBlend;
      const surgeZ = Math.cos(jetPhase) * 0.20 * altBlend;
      const hoverY = Math.sin(jetPhase * 0.75) * 0.16 * altBlend;

      if (role === 'tail' || role === 'pincer') {
        // Crown of 90+ streamlined sensory cirri tentacles fanning rhythmically ahead of the aperture!
        const cirriPhase = jetPhase * 1.35 - segU * 3.1 + limbIndex * 0.65 + (side > 0 ? 0.5 : 0);
        const flareX = Math.sin(cirriPhase) * (0.08 + 0.28 * segU) * altBlend;
        const flareY = Math.cos(cirriPhase) * (0.07 + 0.22 * segU) * altBlend;
        out.pos[0] = px + side * flareX * 0.85;
        out.pos[1] = Math.max(0.24, py + hoverY + flareY);
        out.pos[2] = pz + surgeZ + Math.sin(jetPhase) * 0.12 * segU * altBlend;
        out.rot[0] = rx + rockPitch * 0.7 + flareY * 0.55;
        out.rot[1] = ry + side * flareX * 0.65 + steerTurn * 0.30;
        out.rot[2] = rz;
        return out;
      }

      // Logarithmic spiral chambered shell rocks cohesively around its buoyancy center!
      const dy = py - pivot[1];
      const dz = pz - pivot[2];
      const cosR = Math.cos(rockPitch);
      const sinR = Math.sin(rockPitch);
      out.pos[0] = px;
      out.pos[1] = Math.max(0.24, pivot[1] + hoverY + dy * cosR - dz * sinR);
      out.pos[2] = pivot[2] + surgeZ + dy * sinR + dz * cosR;
      out.rot[0] = rx + rockPitch;
      out.rot[1] = ry + steerTurn * 0.30;
      out.rot[2] = rz - steerTurn * 0.28;
      return out;
    }

    // =========================================================================
    // 21. APEX ORCA HYDRO-BREACH (深海虎鲸 — High-Power Dorso-Ventral Fluke + Scythe Fin Bank)
    // =========================================================================
    case 'orca_breach': {
      const swimPhase = (travelMeters / 3.8 + elapsedSec * 0.58) * TWO_PI;
      const apexHeaveY = Math.sin(swimPhase) * 0.22 * altBlend;

      if (role === 'fluke' || role === 'tail') {
        const wave = swimPhase - (0.30 + segU * 1.95);
        const vertWhip = Math.sin(wave) * (0.18 + 0.64 * segU * segU) * altBlend;
        const pitchWhip = Math.cos(wave) * (0.24 + 0.52 * segU) * altBlend;
        out.pos[0] = px + steerTurn * 0.32 * segU;
        out.pos[1] = Math.max(0.22, py + apexHeaveY * 0.35 + vertWhip);
        out.pos[2] = pz;
        out.rot[0] = rx + pitchWhip;
        out.rot[1] = ry - steerTurn * 0.28 * segU;
        out.rot[2] = rz - steerTurn * 0.42;
        return out;
      }

      if (role === 'flipper') {
        // Broad paddle-shaped orca pectoral flippers feathering dynamically on turns!
        const bank = Math.sin(swimPhase - 0.6) * 0.28 * segU * altBlend;
        const px0 = pivot[0];
        const py0 = pivot[1];
        const dx0 = Math.abs(px) - Math.abs(px0);
        const dy0 = py - py0;
        const cosB = Math.cos(bank);
        const sinB = Math.sin(bank);
        out.pos[0] = side * (Math.abs(px0) + dx0 * cosB - dy0 * sinB);
        out.pos[1] = Math.max(0.20, py0 + apexHeaveY + dx0 * sinB + dy0 * cosB);
        out.pos[2] = pz;
        out.rot[0] = rx + Math.cos(swimPhase) * 0.14 * segU * altBlend;
        out.rot[1] = ry + steerTurn * 0.25;
        out.rot[2] = rz + side * bank - steerTurn * 0.42;
        return out;
      }

      const hullPitch = Math.cos(swimPhase) * 0.095 * altBlend;
      const jawSnap = role === 'jaw' ? Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * 2.4), 3.0) * 0.24 * altBlend : 0;
      out.pos[0] = px;
      out.pos[1] = Math.max(0.22, py + apexHeaveY - jawSnap * 0.45);
      out.pos[2] = pz;
      out.rot[0] = rx - hullPitch + jawSnap;
      out.rot[1] = ry + steerTurn * 0.34;
      out.rot[2] = rz - steerTurn * 0.48;
      return out;
    }

    // =========================================================================
    // 22. GIANT ABYSSAL SQUID TORPEDO JET (深渊大王乌贼 — Arrowhead Fin Wave + Dual Feeding Clubs)
    // =========================================================================
    case 'squid_torpedo': {
      const jetPhase = (travelMeters / 3.5 + elapsedSec * 0.64) * TWO_PI;
      const torpedoSurgeZ = Math.sin(jetPhase) * 0.28 * altBlend;
      const glideY = Math.cos(jetPhase * 0.7) * 0.14 * altBlend;

      if (role === 'wing') {
        // Posterior diamond arrowhead stabilizer fins undulating in counter-traveling ribbon wave!
        const finWave = Math.sin(jetPhase * 1.45 - segU * 2.6) * 0.34 * (0.25 + 0.75 * segU) * altBlend;
        out.pos[0] = px;
        out.pos[1] = Math.max(0.24, py + glideY + finWave * 0.45);
        out.pos[2] = pz + torpedoSurgeZ;
        out.rot[0] = rx + Math.cos(jetPhase * 1.45 - segU * 2.6) * 0.18 * altBlend;
        out.rot[1] = ry - steerTurn * 0.25;
        out.rot[2] = rz + side * finWave * 0.95;
        return out;
      }

      if (role === 'tail' || role === 'pincer') {
        // Ultra-long twin feeding tentacles (pincer) + 8 streamlined hunting arms whipping in wake!
        const isClub = role === 'pincer';
        const armPhase = jetPhase * 1.2 - segU * 4.4 + limbIndex * 0.7 + (side > 0 ? 0.5 : 0);
        const whipAmp = isClub ? 0.48 : 0.30;
        const whipX = Math.sin(armPhase) * (0.08 + whipAmp * segU * segU) * altBlend;
        const whipY = Math.cos(armPhase * 0.9) * (0.06 + whipAmp * 0.65 * segU) * altBlend;
        const strikeZ = isClub ? Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * 2.6 + side), 3.0) * 0.42 * segU * altBlend : 0;
        out.pos[0] = px + whipX + steerTurn * 0.32 * segU;
        out.pos[1] = Math.max(0.20, py + glideY + whipY);
        out.pos[2] = pz + torpedoSurgeZ + strikeZ;
        out.rot[0] = rx + whipY * 0.65;
        out.rot[1] = ry + whipX * 0.72;
        out.rot[2] = rz + side * Math.sin(armPhase) * 0.28 * segU * altBlend;
        return out;
      }

      // Streamlined torpedo mantle pulses radially with every siphon jet burst!
      const mantleCompress = Math.sin(jetPhase) * 0.065 * altBlend;
      out.pos[0] = px * (1.0 - mantleCompress * 0.55);
      out.pos[1] = Math.max(0.24, py + glideY);
      out.pos[2] = pz + torpedoSurgeZ;
      out.rot[0] = rx - Math.cos(jetPhase) * 0.06 * altBlend;
      out.rot[1] = ry + steerTurn * 0.32;
      out.rot[2] = rz - steerTurn * 0.38;
      return out;
    }

    // =========================================================================
    // 23. VOLTAIC ABYSSAL EEL UNDULATION (深海电鳗皇 — Multi-Wave Anguilliform Swim + Dorsal Ribbon)
    // =========================================================================
    case 'eel_voltaic': {
      const swimCycles = travelMeters / 2.75 + elapsedSec * 0.52;
      // Anguilliform swimming: traveling lateral S-wave grows smoothly from stabilized predator head to whip tail!
      const waveEnv = smooth01((segU - 0.04) / 0.22) * (0.28 + 0.78 * segU);
      const wavePhase = swimCycles * TWO_PI - segU * TWO_PI * 1.95;
      const latX = Math.sin(wavePhase) * waveEnv * altBlend;
      const tangentYaw = Math.cos(wavePhase) * 0.52 * smooth01((segU - 0.03) / 0.20) * altBlend;
      const floatY = Math.sin(swimCycles * TWO_PI * 0.65 - segU * 2.2) * 0.14 * altBlend;

      if (role === 'wing') {
        // Continuous translucent dorsal & anal ribbon fin rippling with a faster secondary sinusoidal wave!
        const finRipple = Math.sin(elapsedSec * 9.2 - segU * 11.5) * 0.16 * altBlend;
        out.pos[0] = px + latX + finRipple;
        out.pos[1] = Math.max(0.22, py + floatY + Math.cos(elapsedSec * 9.2 - segU * 11.5) * 0.05 * altBlend);
        out.pos[2] = pz;
        out.rot[0] = rx;
        out.rot[1] = ry - tangentYaw;
        out.rot[2] = rz + finRipple * 2.2;
        return out;
      }

      if (role === 'jaw') {
        // Double pharyngeal moray/electric-eel jaw crackle!
        const gape = Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * 2.85), 2.2) * altBlend;
        out.pos[0] = px + latX * 0.45;
        out.pos[1] = Math.max(0.22, py + floatY - gape * 0.16);
        out.pos[2] = pz + gape * 0.08;
        out.rot[0] = rx + gape * 0.38;
        out.rot[1] = ry + steerTurn * 0.45;
        out.rot[2] = rz;
        return out;
      }

      out.pos[0] = px + latX;
      out.pos[1] = Math.max(0.22, py + floatY);
      out.pos[2] = pz;
      out.rot[0] = rx;
      out.rot[1] = ry - tangentYaw + steerTurn * (1.0 - segU * 0.65) * 0.42;
      out.rot[2] = rz + Math.sin(wavePhase) * 0.14 * waveEnv * altBlend;
      return out;
    }

    case 'mantis_stalk': {
      const cyc = travelMeters / 2.25 + elapsedSec * 0.24;
      // Authentic praying mantis camouflage leaf-sway + surgical tripod walking legs + raptorial scythe poise!
      const leafSwayX = Math.sin(elapsedSec * 2.4) * 0.14 * altBlend;
      const bodyPitch = Math.sin(cyc * TWO_PI * 2.0) * 0.04 * altBlend;

      if (role === 'leg') {
        const pair = Math.max(0, Math.min(2, limbIndex));
        const tripod = ((pair + (side > 0 ? 1 : 0)) % 2) * 0.5;
        const lPhase = frac(cyc + tripod);
        const swing01 = lPhase < 0.42 ? Math.sin((lPhase / 0.42) * Math.PI) : 0;
        const stride = lPhase < 0.42 ? -1 + 2 * (lPhase / 0.42) : 1 - 2 * ((lPhase - 0.42) / 0.58);
        const yawSweep = side * stride * 0.34 * altBlend;
        const liftRoll = side * swing01 * 0.36 * altBlend;
        rotateAroundPivot(px, py, pz, pivot[0], pivot[1], pivot[2], 0, yawSweep, liftRoll, PIVOT_SCRATCH);
        out.pos[0] = PIVOT_SCRATCH[0] + leafSwayX * (1 - segU * 0.65);
        out.pos[1] = Math.max(0.08, PIVOT_SCRATCH[1]);
        out.pos[2] = PIVOT_SCRATCH[2];
        out.rot[0] = rx;
        out.rot[1] = ry + yawSweep;
        out.rot[2] = rz + liftRoll;
        return out;
      }

      if (role === 'pincer') {
        // Poised raptorial scythe forelimbs: rhythmic praying sway + sudden surgical ambush strike!
        const ambush = Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * 2.15 + side * 0.18), 4.0) * altBlend;
        const pitchStrike = -0.18 + ambush * 0.72;
        const spreadYaw = side * (0.10 + ambush * 0.22);
        rotateAroundPivot(px, py, pz, pivot[0], pivot[1], pivot[2], pitchStrike, spreadYaw, 0, PIVOT_SCRATCH);
        out.pos[0] = PIVOT_SCRATCH[0] + leafSwayX;
        out.pos[1] = Math.max(0.28, PIVOT_SCRATCH[1]);
        out.pos[2] = PIVOT_SCRATCH[2] + ambush * 0.24 * segU;
        out.rot[0] = rx + pitchStrike;
        out.rot[1] = ry + spreadYaw;
        out.rot[2] = rz;
        return out;
      }

      if (role === 'head') {
        // Signature praying mantis 3D stereo-tracking triangular head swivel!
        const scanYaw = Math.sin(elapsedSec * 1.45) * 0.34 * altBlend + steerTurn * 0.52;
        const tiltRoll = Math.cos(elapsedSec * 1.1) * 0.12 * altBlend;
        rotateAroundPivot(px, py, pz, pivot[0], pivot[1], pivot[2], -0.05, scanYaw, tiltRoll, PIVOT_SCRATCH);
        out.pos[0] = PIVOT_SCRATCH[0] + leafSwayX;
        out.pos[1] = PIVOT_SCRATCH[1];
        out.pos[2] = PIVOT_SCRATCH[2];
        out.rot[0] = rx - 0.05;
        out.rot[1] = ry + scanYaw;
        out.rot[2] = rz + tiltRoll;
        return out;
      }

      out.pos[0] = px + leafSwayX;
      out.pos[1] = py + Math.sin(cyc * TWO_PI * 2.0) * 0.05 * altBlend;
      out.pos[2] = pz;
      out.rot[0] = rx + bodyPitch;
      out.rot[1] = ry + steerTurn * 0.24;
      out.rot[2] = rz + Math.sin(elapsedSec * 2.4) * 0.05 * altBlend;
      return out;
    }

    case 'beetle_siege': {
      const cyc = travelMeters / 2.65 + elapsedSec * 0.22;
      const heaveY = Math.abs(Math.sin(cyc * TWO_PI)) * 0.08 * altBlend;
      const tankRoll = Math.sin(cyc * TWO_PI) * 0.055 * altBlend;

      if (role === 'leg') {
        const pair = Math.max(0, Math.min(2, limbIndex));
        const tripod = ((pair + (side > 0 ? 1 : 0)) % 2) * 0.5;
        const lPhase = frac(cyc + tripod);
        const swing01 = lPhase < 0.38 ? Math.sin((lPhase / 0.38) * Math.PI) : 0;
        const stride = lPhase < 0.38 ? -1 + 2 * (lPhase / 0.38) : 1 - 2 * ((lPhase - 0.38) / 0.62);
        const yawSweep = side * stride * 0.30 * altBlend;
        const liftRoll = side * swing01 * 0.34 * altBlend;
        rotateAroundPivot(px, py, pz, pivot[0], pivot[1], pivot[2], 0, yawSweep, liftRoll, PIVOT_SCRATCH);
        out.pos[0] = PIVOT_SCRATCH[0];
        out.pos[1] = Math.max(0.08, PIVOT_SCRATCH[1]);
        out.pos[2] = PIVOT_SCRATCH[2];
        out.rot[0] = rx;
        out.rot[1] = ry + yawSweep;
        out.rot[2] = rz + liftRoll;
        return out;
      }

      if (role === 'head' || role === 'pincer') {
        // Colossal Hercules beetle rhinoceros-horn upward toss hydraulic power!
        const hornToss = Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * 1.85), 3.0) * altBlend;
        const liftPitch = -hornToss * 0.38;
        rotateAroundPivot(px, py, pz, pivot[0], pivot[1], pivot[2], liftPitch, steerTurn * 0.25, 0, PIVOT_SCRATCH);
        out.pos[0] = PIVOT_SCRATCH[0];
        out.pos[1] = PIVOT_SCRATCH[1] + heaveY;
        out.pos[2] = PIVOT_SCRATCH[2];
        out.rot[0] = rx + liftPitch;
        out.rot[1] = ry + steerTurn * 0.25;
        out.rot[2] = rz;
        return out;
      }

      if (role === 'wing') {
        // Split armored golden-emerald elytra shell subtle pressure vent flare
        const vent = (0.5 + 0.5 * Math.sin(elapsedSec * 1.6)) * 0.08 * altBlend;
        const flareRoll = side * vent;
        rotateAroundPivot(px, py, pz, pivot[0], pivot[1], pivot[2], vent * 0.45, side * vent * 0.6, flareRoll, PIVOT_SCRATCH);
        out.pos[0] = PIVOT_SCRATCH[0];
        out.pos[1] = PIVOT_SCRATCH[1] + heaveY;
        out.pos[2] = PIVOT_SCRATCH[2];
        out.rot[0] = rx + vent * 0.45;
        out.rot[1] = ry + side * vent * 0.6;
        out.rot[2] = rz + flareRoll + tankRoll;
        return out;
      }

      out.pos[0] = px;
      out.pos[1] = py + heaveY;
      out.pos[2] = pz;
      out.rot[0] = rx;
      out.rot[1] = ry + steerTurn * 0.16;
      out.rot[2] = rz + tankRoll;
      return out;
    }

    case 'dragonfly_hover': {
      // Authentic dragonfly counter-phased 4-wing tandem hover: forewings & hindwings beat 180deg out of phase!
      const beatPhase = elapsedSec * 15.5 + travelMeters * 1.25;
      const hoverY = Math.sin(elapsedSec * 2.8) * 0.22 * altBlend;
      const dartPitch = Math.sin(elapsedSec * 1.9) * 0.06 * altBlend;

      if (role === 'wing') {
        // limbIndex 0 = forewings, limbIndex 1 = hindwings (counter-phased!)
        const counterOffset = limbIndex === 1 ? Math.PI * 0.85 : 0;
        const flap = Math.sin(beatPhase + counterOffset) * 0.48 * altBlend;
        const featherPitch = Math.cos(beatPhase + counterOffset) * 0.24 * segU * altBlend;
        const rollAngle = side * flap;
        rotateAroundPivot(px, py, pz, pivot[0], pivot[1], pivot[2], featherPitch, 0, rollAngle, PIVOT_SCRATCH);
        out.pos[0] = PIVOT_SCRATCH[0];
        out.pos[1] = Math.max(0.42, PIVOT_SCRATCH[1] + hoverY);
        out.pos[2] = PIVOT_SCRATCH[2];
        out.rot[0] = rx + featherPitch;
        out.rot[1] = ry;
        out.rot[2] = rz + rollAngle;
        return out;
      }

      if (role === 'tail') {
        // Long segmented sapphire abdomen acting as an aerodynamic stabilizer rudder!
        const tailSwayY = Math.sin(elapsedSec * 3.4 - segU * 2.6) * 0.14 * segU * altBlend;
        const tailYaw = -steerTurn * 0.35 * segU;
        out.pos[0] = px + Math.sin(elapsedSec * 2.2 - segU * 2.0) * 0.06 * segU * altBlend;
        out.pos[1] = Math.max(0.32, py + hoverY + tailSwayY);
        out.pos[2] = pz;
        out.rot[0] = rx + tailSwayY * 0.65;
        out.rot[1] = ry + tailYaw;
        out.rot[2] = rz;
        return out;
      }

      out.pos[0] = px;
      out.pos[1] = py + hoverY;
      out.pos[2] = pz;
      out.rot[0] = rx + dartPitch;
      out.rot[1] = ry + steerTurn * 0.26;
      out.rot[2] = rz - steerTurn * 0.32;
      return out;
    }

    case 'hornet_buzz': {
      // Aggressive giant Asian hornet: hyper-fast buzzing wings + pumping yellow-black abdomen & stinger lance!
      const buzzPhase = elapsedSec * 22.0 + travelMeters * 1.4;
      const hoverBob = Math.sin(elapsedSec * 4.4) * 0.18 * altBlend;
      const hoverJitterX = Math.sin(elapsedSec * 3.1) * 0.10 * altBlend;

      if (role === 'wing') {
        const pairOffset = limbIndex === 1 ? 0.55 : 0;
        const flap = Math.sin(buzzPhase + pairOffset) * 0.52 * altBlend;
        const twist = Math.cos(buzzPhase + pairOffset) * 0.28 * segU * altBlend;
        const rollAngle = side * flap;
        rotateAroundPivot(px, py, pz, pivot[0], pivot[1], pivot[2], twist, side * 0.12, rollAngle, PIVOT_SCRATCH);
        out.pos[0] = PIVOT_SCRATCH[0] + hoverJitterX;
        out.pos[1] = Math.max(0.40, PIVOT_SCRATCH[1] + hoverBob);
        out.pos[2] = PIVOT_SCRATCH[2];
        out.rot[0] = rx + twist;
        out.rot[1] = ry + side * 0.12;
        out.rot[2] = rz + rollAngle;
        return out;
      }

      if (role === 'stinger_tail' || role === 'tail') {
        // Pulsating venomous striped abdomen curling forward into attack-ready stinger arc!
        const pump = Math.sin(elapsedSec * 5.2) * 0.16 * altBlend;
        const curlPitch = (0.14 + pump) * (0.4 + 0.6 * segU);
        rotateAroundPivot(px, py, pz, pivot[0], pivot[1], pivot[2], curlPitch, 0, 0, PIVOT_SCRATCH);
        out.pos[0] = PIVOT_SCRATCH[0] + hoverJitterX;
        out.pos[1] = Math.max(0.32, PIVOT_SCRATCH[1] + hoverBob);
        out.pos[2] = PIVOT_SCRATCH[2];
        out.rot[0] = rx + curlPitch;
        out.rot[1] = ry;
        out.rot[2] = rz;
        return out;
      }

      out.pos[0] = px + hoverJitterX;
      out.pos[1] = py + hoverBob;
      out.pos[2] = pz;
      out.rot[0] = rx + 0.08 * altBlend;
      out.rot[1] = ry + steerTurn * 0.28;
      out.rot[2] = rz - steerTurn * 0.34;
      return out;
    }

    case 'butterfly_flutter': {
      // Majestic Blue Morpho butterfly: deep, slow, sweeping giant 4-wing downstroke + buoyant upward glide!
      const flutterPhase = elapsedSec * 3.85 + travelMeters * 0.45;
      const wingWave = Math.sin(flutterPhase);
      // Body rises right as the huge wings sweep downward!
      const buoyantY = (-Math.cos(flutterPhase) * 0.34 + Math.sin(elapsedSec * 1.3) * 0.16) * altBlend;
      const glidePitch = Math.cos(flutterPhase) * 0.11 * altBlend;

      if (role === 'wing') {
        // Smooth travelling flexibility from wing root (segU=0) to gossamer trailing tip (segU=1)
        const lag = segU * 0.58 + (limbIndex === 1 ? 0.22 : 0);
        const flapAngle = Math.sin(flutterPhase - lag) * 0.88 * altBlend;
        const camberPitch = Math.cos(flutterPhase - lag) * 0.18 * segU * altBlend;
        const rollAngle = side * flapAngle;
        rotateAroundPivot(px, py, pz, pivot[0], pivot[1], pivot[2], camberPitch, 0, rollAngle, PIVOT_SCRATCH);
        out.pos[0] = PIVOT_SCRATCH[0];
        out.pos[1] = Math.max(0.45, PIVOT_SCRATCH[1] + buoyantY);
        out.pos[2] = PIVOT_SCRATCH[2];
        out.rot[0] = rx + camberPitch;
        out.rot[1] = ry;
        out.rot[2] = rz + rollAngle;
        return out;
      }

      out.pos[0] = px + Math.sin(elapsedSec * 1.4) * 0.14 * altBlend;
      out.pos[1] = py + buoyantY;
      out.pos[2] = pz;
      out.rot[0] = rx + glidePitch;
      out.rot[1] = ry + steerTurn * 0.22;
      out.rot[2] = rz - steerTurn * 0.28 + wingWave * 0.04 * altBlend;
      return out;
    }

    // =========================================================================
    // 29. EASTERN DRAGON CLOUD-SOARING UNDULATION (苍穹青龙 — Unified 3D Living Spine!)
    // Every single part from snout (segU=0) to mid-body (segU=0.5) to tail plume (segU=1.0)
    // rides ONE continuous, graceful, low-frequency traveling 3D sinusoidal sky-wave (~0.65 Hz).
    // ZERO frozen middle segments, ZERO detached claws, ZERO high-frequency twitching!
    // =========================================================================
    case 'eastern_dragon_soar': {
      // Smooth majestic aerial undulation (~0.65 Hz at cruise speed — fluid ink-painting Chinese Dragon!)
      const soarPhase = elapsedSec * 2.35 + travelMeters * 0.075;
      const s = segU < 0 ? 0 : segU > 1 ? 1 : segU;
      // 1.35 smooth wavelengths traveling cleanly from Head (s=0) -> Mid-Body (s=0.5) -> Tail Plume (s=1.0)
      const wavePhase = soarPhase - s * TWO_PI * 1.35;
      const vertPhase = soarPhase * 0.88 - s * TWO_PI * 1.15 + 0.65;

      // Smooth non-zero amplitude along the ENTIRE spine (head glides gently 0.18m, mid-body sweeps 0.52m, tail 0.78m!)
      const envX = 0.18 + 0.60 * smooth01(s);
      const envY = 0.16 + 0.34 * smooth01(s);
      const hoverBreathY = Math.sin(elapsedSec * 1.25) * 0.16 * altBlend;

      const latX = Math.sin(wavePhase) * envX * altBlend;
      const heaveY = Math.sin(vertPhase) * envY * altBlend + hoverBreathY;
      const tangentYaw = Math.cos(wavePhase) * (0.14 + 0.28 * smooth01(s)) * altBlend;
      const tangentPitch = -Math.cos(vertPhase) * (0.08 + 0.16 * smooth01(s)) * altBlend;
      const bankRoll = (Math.sin(wavePhase) * 0.12 - steerRad * 0.32) * altBlend;

      if (role === 'ear') {
        // Flowing Golden Dragon Whiskers & Mane: inherit head wave + graceful trailing slipstream flutter!
        const flutter = Math.sin(elapsedSec * 3.4 - limbIndex * 0.65 + side * 0.4) * 0.14 * (0.25 + 0.75 * s) * altBlend;
        out.pos[0] = px + latX + side * flutter * 0.45;
        out.pos[1] = Math.max(0.24, py + heaveY + Math.cos(elapsedSec * 2.8 - limbIndex * 0.5) * 0.08 * altBlend);
        out.pos[2] = pz;
        out.rot[0] = rx + tangentPitch * 0.5 + flutter * 0.35;
        out.rot[1] = ry - tangentYaw * 0.6 + side * flutter * 0.5 + steerTurn * 0.35;
        out.rot[2] = rz + bankRoll * 0.6;
        return out;
      }

      if (role === 'foreleg' || role === 'hindleg') {
        // Swept-back Dragon Claws ride their EXACT attachment spine segment `s` + subtle rhythmic sky-treading flex!
        const clawCycle = Math.sin(wavePhase + (side < 0 ? 0 : Math.PI * 0.5)) * 0.14 * altBlend;
        out.pos[0] = px + latX + side * clawCycle * 0.12;
        out.pos[1] = Math.max(0.24, py + heaveY + clawCycle * 0.16);
        out.pos[2] = pz + Math.cos(wavePhase + (side < 0 ? 0 : Math.PI * 0.5)) * 0.14 * altBlend;
        out.rot[0] = rx + tangentPitch * 0.6 + clawCycle * 0.55;
        out.rot[1] = ry - tangentYaw * 0.75 + steerTurn * 0.25;
        out.rot[2] = rz + bankRoll;
        return out;
      }

      if (role === 'jaw') {
        // Majestic slow roaring dragon breath
        const breathJaw = (0.15 + 0.85 * Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * 1.45), 2.0)) * altBlend;
        out.pos[0] = px + latX;
        out.pos[1] = Math.max(0.24, py + heaveY - breathJaw * 0.08);
        out.pos[2] = pz;
        out.rot[0] = rx + tangentPitch * 0.5 + breathJaw * 0.22;
        out.rot[1] = ry - tangentYaw * 0.5 + steerTurn * 0.38;
        out.rot[2] = rz + bankRoll;
        return out;
      }

      // Unified Head, Neck, Mid-Spine, Belly, Dorsal Ridge & Tail Cloud Plume — 100% locked to ONE wave!
      out.pos[0] = px + latX;
      out.pos[1] = Math.max(0.24, py + heaveY);
      out.pos[2] = pz;
      out.rot[0] = rx + tangentPitch;
      out.rot[1] = ry - tangentYaw + steerTurn * (1.0 - s * 0.65) * 0.38;
      out.rot[2] = rz + bankRoll;
      return out;
    }
  }
}

/**
 * Strictly distinguishes the 4 canonical wheeled/tracked/aircraft vehicles
 * (`optimus`, `bumblebee`, `superion`, `devastator`) from the 28 bionic beast,
 * dinosaur, arthropod, avian, and marine Cybertronians!
 */
export function isTrueVehicleCharacter(characterId: string): boolean {
  return (
    characterId === 'optimus' ||
    characterId === 'bumblebee' ||
    characterId === 'superion' ||
    characterId === 'devastator' ||
    characterId === 'v_locomotive'
  );
}

export interface BeastTechLocomotionPulse {
  /** Instantaneous gait-synchronized ground travel multiplier (e.g. saltatory hop burst vs stance glide) */
  speedSurgeMult: number;
  /** [0..1] Bionic hydraulic / electromagnetic actuator glow & micro-stroke pulse */
  bionicPulse01: number;
  /** True on crisp paw/claw/hoof ground-strike window for electromagnetic footfall ripples */
  footfallTrigger: boolean;
  /** -1 = left paw/claw, +1 = right paw/claw, 0 = dual/symmetric bound */
  footfallSide: -1 | 0 | 1;
}

/**
 * Evaluates gait-coupled mechatronic locomotion surges for all 28 non-vehicle beasts in Alt-Mode (`t ~ 0`),
 * fusing authentic animal stride phases (saltatory rabbit bounds, feline/canine digitigrade push-off,
 * heavy sauropod/theropod footfalls, cetacean fluke strokes) with sci-fi actuator tech!
 */
export function evaluateBeastTechLocomotionPulseInPlace(
  characterId: string,
  travelMeters: number,
  elapsedSec: number,
  roadSpeedMps: number,
  out: BeastTechLocomotionPulse
): void {
  if (isTrueVehicleCharacter(characterId) || isStaticAnomalyCharacter(characterId)) {
    out.speedSurgeMult = 1.0;
    out.bionicPulse01 = 0.0;
    out.footfallTrigger = false;
    out.footfallSide = 0;
    return;
  }

  const moving01 = Math.min(1.0, Math.abs(roadSpeedMps) / 3.5);

  // 1. Saltatory Bound (Rabbit): explosive push-off burst followed by aerial glide!
  if (characterId === 'b_rabbit') {
    const cyc = frac(travelMeters / 3.1 + elapsedSec * 0.35);
    const hopPush = Math.sin(cyc * TWO_PI);
    out.speedSurgeMult = 1.0 + Math.max(-0.28, hopPush * 0.46) * moving01;
    out.bionicPulse01 = Math.pow(Math.max(0, hopPush), 1.5) * (0.35 + 0.65 * moving01);
    out.footfallTrigger = moving01 > 0.25 && cyc >= 0.02 && cyc <= 0.09;
    out.footfallSide = 0;
    return;
  }

  // 2. Airborne Flyers & Deep-Sea Swimmers (Flap / Fluke / Hydro-Jet Stroke Surge, Zero Ground Footfalls)
  if (
    characterId === 'skydragon' ||
    characterId === 'j_pteranodon' ||
    characterId === 'b_bat' ||
    characterId === 'b_owl' ||
    characterId === 'cyber_falcon' ||
    characterId === 'b_whale' ||
    characterId === 'b_shark' ||
    characterId === 'm_octopus' ||
    characterId === 'm_mantaray' ||
    characterId === 'm_seahorse' ||
    characterId === 'm_anglerfish' ||
    characterId === 'm_jellyfish' ||
    characterId === 'm_nautilus' ||
    characterId === 'm_orca' ||
    characterId === 'm_squid' ||
    characterId === 'm_eel' ||
    characterId === 'b_cobra' ||
    characterId === 'i_dragonfly' ||
    characterId === 'i_hornet' ||
    characterId === 'i_butterfly' ||
    characterId === 'sh_zhuque' ||
    characterId === 'sh_qinglong' ||
    characterId === 'sh_yamata' ||
    characterId === 'v_valkyrie' ||
    characterId === 'x_bullton' ||
    characterId === 'x_prismax' ||
    characterId === 'x_if_chimera' ||
    characterId === 'x_mycelium' ||
    characterId === 'x_mobius' ||
    characterId === 'c_cthulhu' ||
    characterId === 'c_yog_sothoth' ||
    characterId === 'c_hastur' ||
    characterId === 'c_azathoth' ||
    characterId === 'p_insideout' ||
    characterId === 'p_escher_stair' ||
    characterId === 'p_chronos_echo' ||
    characterId === 'p_liquid_chime' ||
    characterId === 'p_paper_tesseract' ||
    characterId === 'h_spider_bridge' ||
    characterId === 'h_ribcage_maw' ||
    characterId === 'h_thousand_stare' ||
    characterId === 'h_puppet_marionette' ||
    characterId === 'h_grave_centipede'
  ) {
    const stroke = 0.5 + 0.5 * Math.sin((travelMeters / 16.0 + elapsedSec * 0.55) * TWO_PI);
    out.speedSurgeMult = 0.96 + stroke * 0.10 * moving01;
    out.bionicPulse01 = stroke * (0.25 + 0.55 * moving01);
    out.footfallTrigger = false;
    out.footfallSide = 0;
    return;
  }

  // 3. Multi-Legged Arthropods, Deep-Sea King Crab, Ground Insects & Ancient Nautilus Kaiju: high-frequency ripple
  if (
    characterId === 'spider' ||
    characterId === 'b_scorpion' ||
    characterId === 'b_centipede' ||
    characterId === 'm_crab' ||
    characterId === 'i_mantis' ||
    characterId === 'i_beetle' ||
    characterId === 'x_gatanozoa' ||
    characterId === 'c_nyarlathotep'
  ) {
    const cyc = frac(travelMeters / 2.1 + elapsedSec * 0.28);
    const wave = 0.5 + 0.5 * Math.sin(cyc * TWO_PI * 2.0);
    out.speedSurgeMult = 0.96 + wave * 0.14 * moving01;
    out.bionicPulse01 = wave * (0.35 + 0.65 * moving01);
    out.footfallTrigger = moving01 > 0.3 && (Math.abs(cyc - 0.12) < 0.03 || Math.abs(cyc - 0.62) < 0.03);
    out.footfallSide = cyc < 0.5 ? -1 : 1;
    return;
  }

  // 4. Feline / Canine / Primate / Theropod / Sauropod / Crane Grounded Stride Push-Off!
  const strideLen =
    characterId === 'sh_xuanwu'
      ? 8.8
      : characterId === 'sh_baihu' ||
          characterId === 'v_anubis' ||
          characterId === 'v_samurai' ||
          characterId === 'v_cerberus'
        ? 9.2
        : characterId === 'j_brachiosaurus' ||
            characterId === 'j_ankylosaurus' ||
            characterId === 'b_rhino' ||
            characterId === 'b_elephant' ||
            characterId === 'b_crocodile'
          ? 3.8
          : characterId === 'b_sabertooth' ||
              characterId === 'b_tiger' ||
              characterId === 'b_lion' ||
              characterId === 'b_cheetah' ||
              characterId === 'b_stag' ||
              characterId === 'b_kangaroo' ||
              characterId === 'b_chameleon' ||
              characterId === 'b_wolfdog' ||
              characterId === 'j_velociraptor'
            ? 2.65
            : 3.15;
  const cyc = frac(travelMeters / strideLen + elapsedSec * 0.22);
  const twoBeat = Math.sin(cyc * TWO_PI * 2.0);
  out.speedSurgeMult = 1.0 + twoBeat * 0.14 * moving01;
  out.bionicPulse01 = (0.5 + 0.5 * twoBeat) * (0.28 + 0.58 * moving01);
  const leftPlant = Math.abs(cyc - 0.06) < 0.035;
  const rightPlant = Math.abs(cyc - 0.56) < 0.035;
  out.footfallTrigger = moving01 > 0.25 && (leftPlant || rightPlant);
  out.footfallSide = leftPlant ? -1 : rightPlant ? 1 : 0;
}

