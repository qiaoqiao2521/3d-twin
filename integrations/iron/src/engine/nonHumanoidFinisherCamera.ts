type Vec3 = [number, number, number];
type Point = { x: number; y: number; z: number };
type Keyframe = {
  u: number;
  offset: Vec3; // actor-relative: right, up, forward
  look: Vec3;
  subjectMix: number;
  fov: number;
};
export interface FinisherCameraInput extends Point {
  yaw: number;
  /** Optional actual impact point. Ignore off-trajectory subjects outside the shot envelope. */
  target?: Point;
}
export interface FinisherCameraShot {
  position: Vec3;
  target: Vec3;
  fov: number;
  /** Blend from and back to the normal camera. Zero at both ends. */
  weight: number;
}

const key = (u: number, offset: Vec3, look: Vec3, subjectMix: number, fov: number): Keyframe =>
  ({ u, offset, look, subjectMix, fov });

const tracks: Record<string, readonly Keyframe[]> = {
  // Low reverse-angle approach shows claws, then rises to read the tail strike.
  b_scorpion: [
    key(0, [-10, 3.0, 13], [0, 0.15, 1.6], .14, 57),
    key(.43, [-8, 2.4, 12], [0, .4, 1.7], .19, 53),
    key(.73, [-10, 7.8, 9], [0, 1.2, 2.3], .32, 57),
    key(1, [-13, 8, 3], [0, 1, 2], .21, 60),
  ],
  // High wing-span reveal, rear chase for the dive, then an offset flyby.
  cyber_falcon: [
    key(0, [12, 9, 13], [0, .2, 2.7], .25, 64),
    key(.38, [10, 10, -13], [0, 0, 3.8], .33, 64),
    key(.67, [12, 6, -15], [0, -.6, 5.4], .40, 68),
    key(1, [16, 7, -8], [0, 0, 3.5], .29, 65),
  ],
  // Side-on tracking shot reads the dorsal profile, then catches the closing jaw from aft.
  b_shark: [
    key(0, [-15, 3.2, -5], [0, 0, 2], .20, 61),
    key(.35, [-14, 2.5, 1], [0, 0, 3], .25, 62),
    key(.69, [-15, 2.7, 8], [0, .25, 3.8], .38, 59),
    key(1, [-16, 3.7, 12], [0, .25, 3], .25, 63),
  ],
  // Elevated rear-quarter shot keeps both plates and the four spikes in view.
  j_stegosaurus: [
    key(0, [13, 7, -11], [0, .7, -1.8], .20, 60),
    key(.38, [10, 12, -11], [0, .3, -1.9], .22, 62),
    key(.70, [-10, 13, -10], [0, .5, -2.8], .35, 63),
    key(1, [-15, 8.8, -7], [0, .7, -1.7], .21, 60),
  ],
  // Low forward-quarter lead sells the horn, then pulls wide for the braking impact.
  b_rhino: [
    key(0, [10, 2.8, 15], [0, .15, 3.0], .21, 58),
    key(.40, [8, 2.4, 16], [0, .35, 3.8], .27, 55),
    key(.70, [14, 4.4, 16], [0, .35, 5], .34, 63),
    key(1, [17, 6.5, 11], [0, .6, 4], .23, 65),
  ],
  // Low broadside for the bite and roll. Move the camera around the body, not with its roll.
  b_crocodile: [
    key(0, [-17, 3.2, 8], [0, 0, 2.6], .20, 62),
    key(.36, [-16, 2, 4], [0, .1, 2.3], .34, 61),
    key(.67, [-18, 2.8, -3], [0, .1, 1.8], .40, 63),
    key(1, [-18, 5.2, -7], [0, .3, 1.7], .24, 65),
  ],
  // Behind and above the unfolded wings, then lift to reveal the echo/strike footprint.
  b_bat: [
    key(0, [-10, 11, -16], [0, .4, 2], .20, 64),
    key(.40, [-7, 16, -14], [0, .5, 3.5], .29, 64),
    key(.69, [-4, 20, -13], [0, .3, 4.5], .40, 68),
    key(1, [-13, 14, -13], [0, .5, 3], .24, 65),
  ],
  // Grounded front three-quarter from the opposite flank to the rhino; widen as the shove lands.
  b_elephant: [
    key(0, [-13, 4.4, 17], [0, .4, 3], .20, 62),
    key(.37, [-11, 3.2, 16], [0, .8, 3.7], .28, 61),
    key(.68, [-16, 5.2, 19], [0, .6, 4.8], .40, 66),
    key(1, [-18, 7.5, 15], [0, .8, 3.7], .22, 66),
  ],
  // First read the radar profile, then settle just behind the shoulder toward the lock.
  b_wolfdog: [
    key(0, [-11, 5.8, 5], [0, .5, 1.7], .24, 61),
    key(.31, [-11.5, 5, 0], [0, .5, 2.3], .30, 61),
    key(.69, [-11, 4.8, -8], [0, .5, 3.3], .40, 62),
    key(1, [-13, 6, -10], [0, .6, 2.5], .25, 63),
  ],
  // Ground-level tracking, sliding forward along the lane without swinging around the runner.
  b_cheetah: [
    key(0, [16, 3, -10], [0, .15, 2], .24, 63),
    key(.35, [16, 2.5, -7], [0, .1, 3.3], .32, 64),
    key(.69, [17, 2.6, -2], [0, .25, 4.6], .40, 66),
    key(1, [18, 4, 5], [0, .35, 4], .26, 65),
  ],
  // Frame the tail brace and forward heel from right-front, then ease upward and out.
  b_kangaroo: [
    key(0, [12, 4, 14], [0, .3, 2.7], .22, 61),
    key(.34, [13, 3.4, 12], [0, .35, 2.8], .27, 63),
    key(.67, [14, 6.8, 11], [0, .75, 3.7], .36, 65),
    key(1, [17, 8, 13], [0, .55, 3], .24, 65),
  ],
  // Follow the spring in a climbing diagonal without tilting off the horizon.
  b_rabbit: [
    key(0, [15, 7, 17], [0, 1.3, 2.2], .24, 64),
    key(.34, [16, 11, 13], [0, 2.0, 2.5], .30, 65),
    key(.64, [15, 14, 8], [0, 1.45, 3.5], .36, 69),
    key(1, [19, 8, 9], [0, 1.2, 2.6], .24, 65),
  ],
  // Low, frontal three-quarter angle for the antler silhouette, backing out to show the rays.
  b_stag: [
    key(0, [-11, 3.1, 20], [0, 1.7, 2.9], .20, 62),
    key(.37, [-12, 3.0, 21], [0, 1.85, 3.2], .25, 63),
    key(.68, [-15, 4.6, 25], [0, 1.45, 4.3], .38, 68),
    key(1, [-17, 6, 27], [0, 1.25, 4.4], .24, 69),
  ],
  // Opposite-side ground camera, fanning out at the apex of the swipe.
  b_tiger: [
    key(0, [14, 2.7, -3], [0, .5, 2.3], .23, 63),
    key(.35, [14, 2.2, 1], [0, .65, 2.7], .27, 64),
    key(.66, [20, 3.7, 6], [0, .9, 3.5], .38, 68),
    key(1, [23, 5.2, 10], [0, .65, 3.4], .25, 67),
  ],
  // A level, broad front frame arcs across the redirect while keeping the bamboo follow-through.
  b_panda: [
    key(0, [-14, 4.7, 17], [0, .5, 2.1], .24, 63),
    key(.35, [-10, 4.0, 20], [0, .65, 2.5], .33, 65),
    key(.68, [7, 4.7, 20], [0, .65, 3.4], .37, 67),
    key(1, [13, 6.2, 18], [0, .55, 2.4], .25, 66),
  ],
  // Low-to-high diagonal rake for the jaw profile and the two forward thrust lanes.
  b_sabertooth: [
    key(0, [13, 3.0, 18], [0, .5, 2.7], .23, 66),
    key(.34, [15, 5.6, 18], [0, .55, 3.45], .30, 67),
    key(.70, [18, 11, 18], [0, .65, 4.6], .39, 69),
    key(1, [20, 10.3, 14], [0, .65, 3.4], .25, 67),
  ],
  // Start low in front of the crowned robot, then slide alongside the beam's forward axis.
  b_lion: [
    key(0, [-12, 3.2, 23], [0, 1.6, 3.5], .20, 66),
    key(.34, [-14, 4.5, 16], [0, 1.85, 4.5], .30, 67),
    key(.68, [-19, 7.4, -9], [0, 1.55, 5.6], .42, 69),
    key(1, [-20, 8.5, -13], [0, 1.4, 4.3], .24, 68),
  ],
  // Look down the long S-shaped body and settle to a shallower angle once the corridor closes.
  b_centipede: [
    key(0, [-16, 17, -6], [0, .3, 1.9], .20, 64),
    key(.36, [-18, 19, -3], [0, .45, 2.7], .29, 65),
    key(.70, [-19, 15, 3], [0, .35, 3.7], .37, 67),
    key(1, [-19, 9, 8], [0, .3, 3], .24, 66),
  ],
  // See the flared hood from below before tracking down the center of the split.
  b_cobra: [
    key(0, [11, 3.1, 19], [0, 1.6, 2.8], .20, 63),
    key(.34, [12, 3.5, 21], [0, 1.8, 3.9], .28, 65),
    key(.68, [15, 5, 25], [0, 1.45, 5.8], .39, 68),
    key(1, [18, 6.5, 27], [0, 1.4, 5.1], .24, 68),
  ],
  // High rear-quarter glide: crane is visible in the foreground and the remote landing lies ahead.
  b_crane: [
    key(0, [11, 10.5, -18], [0, .55, 6], .26, 66),
    key(.36, [14, 12.7, -19], [0, -.10, 8.3], .33, 68),
    key(.72, [16, 13.8, -24], [0, -.65, 9.8], .42, 69),
    key(1, [18, 12.2, -23], [0, -.2, 7.3], .29, 68),
  ],
  // A steady elevated follow with a mild target-side drift for a valid rear-quarter lock.
  b_owl: [
    key(0, [-4, 10, 26], [0, .2, 1], .21, 65),
    key(.36, [-3, 10.6, 27], [0, .3, 1.6], .30, 66),
    key(.69, [0, 11.2, 25], [0, .3, 2.3], .43, 69),
    key(1, [2, 12.5, 26], [0, .4, 1.3], .25, 68),
  ],
  // Stay frontal so the fan silhouette and widening front bank read together.
  b_peacock: [
    key(0, [-9, 5.1, 27], [0, 1.3, 2.3], .21, 64),
    key(.36, [-6, 5.6, 29], [0, 1.25, 3.0], .30, 66),
    key(.70, [4, 7.2, 34], [0, 1.05, 3.8], .35, 69),
    key(1, [9, 8, 33], [0, 1.1, 3.2], .23, 68),
  ],
  // High lateral hover preserves the four-wing silhouette and altitude-banded beam.
  i_dragonfly: [
    key(0, [23, 10, -12], [0, .25, 4], .23, 66),
    key(.35, [24, 11.5, -11], [0, .2, 4.8], .34, 67),
    key(.69, [27, 13.5, -8], [0, .5, 5.7], .44, 69),
    key(1, [28, 12.5, -5], [0, .35, 4.5], .25, 68),
  ],
  // Two low scythes come together across the frontal line, in a nearly level arc.
  i_mantis: [
    key(0, [-15, 4.0, 19], [0, .6, 3], .20, 66),
    key(.38, [-12, 4.6, 22], [0, .5, 4], .31, 67),
    key(.67, [-7, 5.0, 24], [0, .45, 4.7], .35, 68),
    key(1, [-4, 6.1, 23], [0, .55, 3.4], .23, 67),
  ],
  // An opposing, elevated camera widens to keep both low parallel banks visible.
  i_beetle: [
    key(0, [12, 9.0, 22], [0, .3, 3.3], .18, 65),
    key(.34, [9, 12, 26], [0, .2, 4.7], .28, 66),
    key(.70, [4, 15, 30], [0, .1, 6], .30, 69),
    key(1, [-2, 14, 29], [0, .3, 4.9], .22, 67),
  ],
  // Descending rear chase reads the actual marked victim below the wing line.
  i_hornet: [
    key(0, [15, 15, -21], [0, -1.2, 3.8], .26, 65),
    key(.35, [13, 13, -20], [0, -2.3, 5.0], .37, 67),
    key(.69, [11, 10, -19], [0, -3.3, 6.5], .44, 70),
    key(1, [12, 10, -16], [0, -2.4, 5.3], .25, 68),
  ],

  // High elevated wing profile with the four fixed petal zones below.
  i_butterfly: [
    key(0, [-12, 14, -20], [0, -1, 4], .17, 65),
    key(.34, [-8, 19, -25], [0, -2, 5.3], .27, 67),
    key(.66, [-3, 22, -27], [0, -2, 6.5], .30, 68),
    key(1, [1, 20, -25], [0, -1.5, 5], .24, 66),
  ],
  // Low submerged trailing three-quarter gives way to a long view of both fins.
  m_mantaray: [
    key(0, [15, 5, -22], [0, .2, 5], .13, 64),
    key(.36, [12, 6.2, -26], [0, .25, 7], .27, 66),
    key(.72, [6, 8.0, -29], [0, .30, 8.2], .32, 68),
    key(1, [3, 7.1, -26], [0, .35, 6], .20, 66),
  ],
  // Lead low at the shell, climb to reveal the stored annulus behind it.
  j_ankylosaurus: [
    key(0, [11, 5, 16], [0, -.5, -3.8], .15, 65),
    key(.36, [12.5, 10, 20], [0, -.75, -4.7], .23, 66),
    key(.69, [10, 14, 24], [0, -.8, -6.4], .30, 69),
    key(1, [7, 13, 24], [0, -.5, -4.8], .20, 67),
  ],
  // Low lateral pursuit opens to the return diagonal and sickle claws.
  j_velociraptor: [
    key(0, [-14, 5.5, -16], [0,.1,3.5],.16,65),
    key(.35, [-13, 6, -20], [0,.2,4.7],.27,66),
    key(.69, [-10, 8, -24], [0,.2,5.6],.30,69),
    key(1, [-6, 8.3, -22], [0,.3,4.2],.22,66),
  ],
  // Broad lead above the shoulder shows the tall horn and both wave fronts.
  j_parasaurolophus: [
    key(0, [11, 13, 21], [0,-.4,4.8],.16,65),
    key(.35, [8, 19, 27], [0,-.6,5.3],.22,67),
    key(.68, [3, 23, 30], [0,-.9,6],.27,69),
    key(1, [1, 19, 28], [0,-.4,5],.20,67),
  ],
  // Long shoulder tracking along the actual rail, without a target chase.
  j_brachiosaurus: [
    key(0, [16, 9, -21], [0,.7,7],.17,65),
    key(.34, [14, 11, -24], [0,.9,9],.29,67),
    key(.70, [9, 14, -28], [0,.7,11],.34,69),
    key(1, [6, 12, -25], [0,.5,9],.21,67),
  ],
  // Long halberd above an open middle; lead along the split rather than a spin.
  j_spinosaurus: [
    key(0,[11,9,21],[0,.1,4.4],.17,64),
    key(.34,[9,13,25],[0,.2,5.8],.21,66),
    key(.69,[5,17,29],[0,-.1,7],.31,68),
    key(1,[2,15,27],[0,.2,5.6],.23,66),
  ],
  // Broad rear-facing arc reveals the two moving doses across the fan's width.
  j_dilophosaurus: [
    key(0,[-13,12,-19],[0,.2,4.2],.16,65),
    key(.37,[-12,17,-24],[0,-.1,6.5],.28,68),
    key(.71,[-5,20,-28],[0,-.1,8.2],.35,69),
    key(1,[-3,17,-25],[0,.1,6],.25,67),
  ],
  // Higher lateral shoulder frames both crossing axe paths around the pinned site.
  j_allosaurus: [
    key(0,[19,10,15],[0,0,3.7],.18,66),
    key(.34,[20,13,17],[0,-.2,5],.24,68),
    key(.69,[18,17,19],[0,-.4,6],.32,70),
    key(1,[15,15,18],[0,-.2,4.5],.22,68),
  ],
  // Pull from the archer's bow over both fixed windows, without chasing a drone.
  j_pteranodon: [
    key(0, [17, 9, -22], [0,.15,7], .18,66),
    key(.35, [14, 12, -25], [0,-.1,9], .26,68),
    key(.71, [10, 15, -30], [0,-.35,11], .33,70),
    key(1, [6, 13, -27], [0,.02,9], .23,67),
  ],
  // High side view opens to the entire ellipse and a long serpent silhouette.
  skydragon: [
    key(0, [-18, 14, 22], [0,-.6,4], .15,66),
    key(.34, [-17, 20, 27], [0,-1,5], .24,67),
    key(.70, [-11, 26, 31], [0,-1.4,6], .30,69),
    key(1, [-7, 22, 29], [0,-.8,5], .22,67),
  ],
  // Front-quarter ascent gives the golden wings room above the tracked embers.
  sh_zhuque: [
    key(0, [12, 7, 23], [0,.4,3.4], .14,65),
    key(.36, [8, 11, 26], [0,-.75,5], .25,68),
    key(.70, [5, 14, 32], [0,-1.05,6], .32,70),
    key(1, [2, 13, 29], [0,-.3,4.8], .22,67),
  ],
  // Submerged broadside that makes opposing tentacle pulls readable above the bed.
  m_octopus: [
    key(0,[-17,6,-19],[0,.1,5],.16,65),
    key(.36,[-13,9,-23],[0,0,6],.26,67),
    key(.7,[-7,12,-26],[0,0,7],.31,69),
    key(1,[-6,11,-24],[0,.2,5],.21,67),
  ],
  // Low lead on armored claws, then high enough to reveal the seam closures.
  m_crab: [
    key(0,[14,6,20],[0,-.3,4.5],.15,65),
    key(.34,[11,10,23],[0,-.25,5.5],.22,66),
    key(.69,[7,15,29],[0,-.4,7],.28,69),
    key(1,[4,14,26],[0,-.2,5.5],.19,67),
  ],
  // Rising opposite shoulder gives the floating umbrella and the low veil room.
  m_jellyfish: [
    key(0,[11,14,-19],[0,0,3.7],.14,65),
    key(.37,[10,18,-24],[0,-.4,5],.24,67),
    key(.7,[6,22,-29],[0,-.6,6],.32,69),
    key(1,[3,18,-26],[0,-.3,4.8],.20,67),
  ],
};

const clamp = (t: number, a: number, b: number) => Math.max(a, Math.min(t, b));
const smooth = (v: number) => { const t = clamp(v, 0, 1); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mix3 = (a: Vec3, b: Vec3, t: number): Vec3 =>
  [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export function sampleNonHumanoidFinisherCamera(
  id: string, u: number, input: FinisherCameraInput,
): FinisherCameraShot | null {
  if (!Object.hasOwn(tracks, id) || ![u, input.x, input.y, input.z, input.yaw].every(Number.isFinite)) return null;
  const track = tracks[id];
  const progress = clamp(u, 0, 1);
  const i = track.findIndex((frame, index) => index > 0 && frame.u >= progress);
  const a = track[i - 1];
  const b = track[i];
  const phase = smooth((progress - a.u) / (b.u - a.u));
  const sx = Math.sin(input.yaw);
  const cz = Math.cos(input.yaw);
  const toWorld = ([x, y, z]: Vec3): Vec3 =>
    [input.x + x * cz + z * sx, input.y + y, input.z - x * sx + z * cz];
  const offset = mix3(a.offset, b.offset, phase);
  let target = toWorld(mix3(a.look, b.look, phase));

  if (input.target && [input.target.x, input.target.y, input.target.z].every(Number.isFinite)) {
    const dx = input.target.x - input.x;
    const dz = input.target.z - input.z;
    const localX = dx * cz - dz * sx;
    const localZ = dx * sx + dz * cz;
    // Keep the character readable if a lock-on target is too far or on the wrong side.
    const toward = (id === 'j_stegosaurus' || id === 'j_ankylosaurus') ? -localZ : localZ;
    const remoteLanding = id === 'b_crane';
    const longRail = id === 'j_brachiosaurus' || id === 'j_pteranodon';
    const range = Math.hypot(dx, dz);
    const bearingCos = range > 0 ? toward / range : 1;
    // A 270° scan includes either rear quarter but rejects the dead zone directly aft.
    const owl = id === 'b_owl';
    const headingWeight = owl ? smooth((bearingCos + .78) / .18)
      : id === 'b_shark' ? 1 : smooth((toward + 3) / 3);
    const relevance = headingWeight * (1 - smooth((range - (longRail ? 25 : remoteLanding ? 20 : 12)) / 10));
    if (owl) offset[0] += 6 * Math.tanh(localX / 8) * relevance * smooth(progress / .45);
    const subjectMix = (.25 + .6 * mix(a.subjectMix, b.subjectMix, phase)) * relevance;
    const impact = toWorld([
      clamp(localX, -7, 7),
      clamp(input.target.y - input.y, (remoteLanding || id === 'i_hornet' || id === 'i_butterfly') ? -14 : -3, 5),
      clamp(localZ, -13, longRail ? 29 : remoteLanding ? 24 : id === 'm_mantaray' ? 17 : 13),
    ]);
    target = mix3(target, impact, subjectMix);
  }

  return {
    position: toWorld(offset), target,
    fov: mix(a.fov, b.fov, phase),
    weight: smooth(progress / .19) * smooth((1 - progress) / .24),
  };
}
