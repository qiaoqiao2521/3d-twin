/**
 * Shared presentation policy for the Optimus / Spider duel VFX.
 *
 * The duo's combat skills are staged in four beats: tell (charge / net
 * footprint), travel (packet lance, sword wave, silk bolt), contact (the
 * engine verdict) and result (the enemy rig reaction).
 *
 * Only the third beat is allowed to drive the hit climax. Every confirmed hit
 * reports through one contact envelope, so hitstop, the anime focus lines and
 * the impact frame can never play on a whiffed attack, and the reduced-motion
 * setting drops the screen overlay without deleting the physical action.
 */

/** Which authored skill produced the confirmed contact. */
export type DuoContactKind =
  | 'optimus_finisher'
  | 'optimus_tactic'
  | 'optimus_attack'
  | 'optimus_packet'
  | 'spider_finisher'
  | 'spider_attack'
  | 'spider_bolt'
  | 'spider_web';

/** How fast a confirmed contact envelope fades back to "no contact". */
export const DUO_CONTACT_DECAY_PER_SEC = 3.4;
/** Focus-line opacity for a fully fresh contact. */
export const DUO_FOCUS_LINE_GAIN = 0.30;
/** Impact-frame length of a fresh contact, in seconds. */
export const DUO_IMPACT_FRAME_SEC = 0.062;
/** Hitstop length of a fresh contact with weight 1, in seconds. */
export const DUO_HITSTOP_SEC = 0.042;

/**
 * Weight of one confirmed contact. The finisher carries the climax, the
 * tactic skill is close behind, and ordinary attacks stay readable but small.
 */
export function duoContactWeight(kind: DuoContactKind): number {
  switch (kind) {
    case 'optimus_finisher':
    case 'spider_finisher':
      return 1.45;
    case 'optimus_tactic':
      return 1.2;
    case 'optimus_attack':
    case 'optimus_packet':
      return 1;
    case 'spider_attack':
    case 'spider_bolt':
      return 0.85;
    case 'spider_web':
      return 0.7;
  }
}

/** Fades the contact envelope. It never goes below zero and never wraps. */
export function stepDuoContactEnvelope(current: number, dt: number): number {
  if (!Number.isFinite(current) || !Number.isFinite(dt)) return 0;
  return Math.max(0, current - Math.max(0, dt) * DUO_CONTACT_DECAY_PER_SEC);
}

/**
 * Anime focus lines for the duo. They exist only inside a live contact
 * envelope, and reduced motion keeps the world action but drops the overlay.
 */
export function duoFocusLineAlpha(
  envelope: number,
  vfxIntensity: number,
  reducedMotion: boolean
): number {
  if (reducedMotion) return 0;
  const live = Math.min(1, Math.max(0, envelope));
  const gain = Math.min(1, Math.max(0, vfxIntensity));
  return live * DUO_FOCUS_LINE_GAIN * gain;
}

/** Hitstop granted by one confirmed contact. */
export function duoHitstopSeconds(weight: number, hitstopEnabled: boolean): number {
  if (!hitstopEnabled) return 0;
  return DUO_HITSTOP_SEC * Math.max(0, weight);
}

/** Impact-frame length granted by one confirmed contact. */
export function duoImpactFrameSeconds(weight: number): number {
  return DUO_IMPACT_FRAME_SEC * Math.max(0, weight);
}
