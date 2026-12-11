import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  DUO_CONTACT_DECAY_PER_SEC,
  DUO_FOCUS_LINE_GAIN,
  duoContactWeight,
  duoFocusLineAlpha,
  duoHitstopSeconds,
  duoImpactFrameSeconds,
  stepDuoContactEnvelope,
  type DuoContactKind,
} from './duoCombatVfx';
import {
  createCombatArenaState,
  resetCombatArena,
  resolveOptimusStrike,
  resolveSpiderStrike,
  makeOptimusPacket,
  stepOptimusPacket,
  makeSilkBolt,
  stepSilkBolt,
  placeSpiderCombatWeb,
  stepSpiderCombatWeb,
  type DuoCombatActor,
} from './cybertronCombatEngine';
import {advanceOp, OP_BEATS, OP_TIME} from '../forge/optimusRoadActions';
import {advanceSilk, SILK_MOVES} from '../forge/spiderSilkStance';

const body: DuoCombatActor = {x: 0, y: 0, z: 0, yaw: 0, form: 'robot'};

function arena(place: (d: {x: number; y: number; z: number}) => void) {
  const s = createCombatArenaState();
  resetCombatArena(s, 0, 0);
  for (const d of s.drones) Object.assign(d, {x: 25, y: 3, z: 4, shield: 60, hp: 1000, maxHp: 1000, fireCooldownSec: 100});
  place(s.drones[0]);
  s.overdrive01 = 0;
  return s;
}

/** Runs one authored move and returns the contact kinds a presentation layer would see. */
function playOptimus(move: 'backhand' | 'screen' | 'clearance', inRange: boolean): DuoContactKind[] {
  const s = arena(d => {
    d.x = inRange ? 0 : 25;
    d.z = inRange ? 4 : 60;
  });
  const contacts: DuoContactKind[] = [];
  let t = 0;
  let beat = 0;
  while (t < OP_TIME[move]) {
    const a = advanceOp(t, 1 / 30, move, beat);
    t = a.sec;
    if (!a.hit) continue;
    const ids = resolveOptimusStrike(s, move, body, beat);
    if (ids.length) {
      contacts.push(
        move === 'clearance' ? 'optimus_finisher' : move === 'screen' ? 'optimus_tactic' : 'optimus_attack'
      );
    }
    beat++;
  }
  return contacts;
}

function playSpider(move: 'rake' | 'nip', inRange: boolean): DuoContactKind[] {
  const s = arena(d => {
    d.x = inRange ? 0 : 25;
    d.z = inRange ? 4 : 60;
  });
  const contacts: DuoContactKind[] = [];
  let t = 0;
  let beat = 0;
  const total = SILK_MOVES[move].beats.length;
  while (t < SILK_MOVES[move].time) {
    const a = advanceSilk(move, t, 1 / 30, beat);
    t = a.t;
    if (!a.beat) continue;
    const ids = resolveSpiderStrike(s, move, {...body, form: 'beast'}, beat);
    if (ids.length) {
      contacts.push(move === 'nip' && beat === total - 1 ? 'spider_finisher' : 'spider_attack');
    }
    beat++;
  }
  return contacts;
}

test('A whiffed duo move reports no contact, so no hit climax can be scheduled', () => {
  for (const move of ['backhand', 'screen', 'clearance'] as const) {
    assert.deepEqual(playOptimus(move, false), [], move);
  }
  for (const move of ['rake', 'nip'] as const) {
    assert.deepEqual(playSpider(move, false), [], move);
  }
  // A packet that flies past every drone must stay a pure miss as well.
  const s = arena(() => {});
  const shot = makeOptimusPacket([0, 3, 0], [0, 0, -1])!;
  let hit: number | null = null;
  while (shot.remaining > 0) {
    const id = stepOptimusPacket(s, shot, 0.1);
    if (id !== null) hit = id;
  }
  assert.equal(hit, null);
});

test('Every authored beat that connects reports exactly one contact, and the finisher carries the climax', () => {
  assert.deepEqual(playOptimus('backhand', true), ['optimus_attack', 'optimus_attack', 'optimus_attack']);
  assert.deepEqual(playOptimus('screen', true), ['optimus_tactic', 'optimus_tactic']);
  assert.deepEqual(playOptimus('clearance', true), ['optimus_finisher']);
  assert.deepEqual(playSpider('rake', true), ['spider_attack', 'spider_attack']);
  assert.deepEqual(playSpider('nip', true), ['spider_attack', 'spider_attack', 'spider_finisher']);
  assert.equal(OP_BEATS.backhand?.length, 3);
  assert.equal(OP_BEATS.screen?.length, 2);
});

test('The contact envelope only lights up while a confirmed hit is alive', () => {
  let envelope = 0;
  assert.equal(duoFocusLineAlpha(envelope, 1, false), 0, 'no contact, no focus lines');
  envelope = 1;
  assert.ok(duoFocusLineAlpha(envelope, 1, false) > 0, 'a fresh contact lights the focus lines');
  // The envelope decays monotonically and never wraps back up.
  let previous = envelope;
  for (let i = 0; i < 30; i++) {
    envelope = stepDuoContactEnvelope(envelope, 1 / 60);
    assert.ok(envelope <= previous, 'envelope decays');
    previous = envelope;
  }
  assert.equal(envelope, 0);
  assert.equal(stepDuoContactEnvelope(0, 1 / 60), 0);
  assert.equal(stepDuoContactEnvelope(1, 0), 1, 'a paused frame holds the contact');
  assert.ok(DUO_CONTACT_DECAY_PER_SEC > 0);
});

test('Reduced motion keeps the physical contact but drops the screen overlay', () => {
  assert.equal(duoFocusLineAlpha(1, 1, true), 0);
  assert.equal(duoFocusLineAlpha(1, 1, false), DUO_FOCUS_LINE_GAIN);
  assert.equal(duoFocusLineAlpha(1, 0, false), 0, 'the VFX intensity slider still scales the overlay');
  // The hitstop is a gameplay beat, not an overlay, so it survives the setting.
  assert.ok(duoHitstopSeconds(duoContactWeight('optimus_finisher'), true) > 0);
  assert.equal(duoHitstopSeconds(duoContactWeight('optimus_finisher'), false), 0);
});

test('Contact weights rank the finisher above the tactic skill above a basic attack', () => {
  const finisher = duoContactWeight('optimus_finisher');
  const tactic = duoContactWeight('optimus_tactic');
  const attack = duoContactWeight('optimus_attack');
  assert.ok(finisher > tactic && tactic > attack && attack > duoContactWeight('spider_web'));
  assert.equal(duoContactWeight('spider_finisher'), finisher);
  assert.ok(duoImpactFrameSeconds(finisher) > duoImpactFrameSeconds(attack));
});

test('Projectile and control-net hits are contacts too, and they only fire on a real capture', () => {
  const s = arena(d => {
    d.x = 0;
    d.z = 5;
  });
  const bolt = makeSilkBolt([0, 3, 0], [0, 0, 1])!;
  let silkHit: number | null = null;
  while (bolt.remaining > 0) {
    const id = stepSilkBolt(s, bolt, 0.12);
    if (id !== null) silkHit = id;
  }
  assert.notEqual(silkHit, null);

  // A net only reports a capture once the enemy is inside its control volume.
  const net = arena(d => {
    d.x = 20;
    d.z = 40;
  });
  const web = placeSpiderCombatWeb({...body, form: 'beast'}, 0)!;
  assert.deepEqual(stepSpiderCombatWeb(net, web, 0.1), []);
  Object.assign(net.drones[0], {x: 0, z: 6, y: 3});
  assert.deepEqual(stepSpiderCombatWeb(net, web, 0.2), [net.drones[0].id]);
});
