import assert from 'node:assert/strict';
import { test } from 'node:test';
import { selectSignatureTargets, getSignatureGateHint, type SignatureActor } from './signatureTargeting';

const actor: SignatureActor = { x: 0, y: 2.2, z: 0, yaw: 0, form: 'robot', speed: 0 };
const enemy = (id: string, x: number, z: number, y = 2.2) => ({ id, x, y, z });

test('Bumblebee earns vehicle-speed setup, carries it to a directional robot strike', () => {
  assert.ok(getSignatureGateHint('bumblebee', 'R', actor));
  assert.ok(getSignatureGateHint('bumblebee', 'R', { ...actor, form: 'vehicle', speed: 9 }));
  assert.equal(getSignatureGateHint('bumblebee', 'R', { ...actor, form: 'vehicle', speed: 10 }), null);
  const target = enemy('forward', 0, 3);
  assert.equal(selectSignatureTargets('bumblebee', 'T', actor, [target]).targets.length, 0);
  assert.deepEqual(selectSignatureTargets('bumblebee', 'T', { ...actor, flankReady: true }, [
    enemy('rear', 0, -2), enemy('side', 2, 0), target, enemy('farther', 0, 5),
  ]).targets, [target]);
});

test('Grimlock bites nearest in facing and hold identifies just one target', () => {
  const me = { ...actor, form: 'vehicle' as const, yaw: Math.PI / 2 };
  const nearest = enemy('east', 2.8, 0);
  const targets = [enemy('north', 0, 2), enemy('east-far', 4.4, 0), nearest];
  assert.deepEqual(selectSignatureTargets('grimlock', 'R', me, targets).targets, [nearest]);
  const held = selectSignatureTargets('grimlock', 'T', me, targets);
  assert.deepEqual(held.targets, [nearest]);
  assert.equal(held.rule.holdDuration, 2.5);
});

test('Optimus and Spider native combat cannot re-enter retired generic R/T routing', () => {
  for(const kit of ['optimus','spider'] as const)for(const slot of ['R','T'] as const){
    const result=selectSignatureTargets(kit,slot,actor,[enemy('front',0,4)]);
    assert.ok(result.gateHint);assert.deepEqual(result.targets,[]);
  }
});

test('Superion dives down and forwards only after entering flight at usable altitude', () => {
  const me = { ...actor, y: 5, altitude: 5, flight: true };
  const lower = enemy('lower', 0, 4, 2);
  const targets = [lower, enemy('same-height', 0, 3, 5), enemy('behind', 0, -5, 1)];
  assert.ok(selectSignatureTargets('superion', 'R', { ...me, altitude: 4 }, targets).gateHint);
  assert.ok(selectSignatureTargets('superion', 'R', { ...me, flight: false }, targets).gateHint);
  assert.deepEqual(selectSignatureTargets('superion', 'R', me, targets).targets, [lower]);
  assert.equal(selectSignatureTargets('superion', 'T', me, targets).targets.length, 2);
});

test('Devastator must stop and complete charging, then pierces a narrow line in order', () => {
  const near = enemy('near', 1, 3);
  const far = enemy('far', 0, 8);
  const targets = [far, near, enemy('out', 3, 4), { ...enemy('dead', 0, 2), alive: false }];
  assert.equal(selectSignatureTargets('devastator', 'R', actor, targets).gateHint, null);
  assert.ok(selectSignatureTargets('devastator', 'T', { ...actor, charge: 0.99 }, targets).gateHint);
  assert.ok(selectSignatureTargets('devastator', 'T', { ...actor, charge: 1, speed: 3.1 }, targets).gateHint);
  assert.deepEqual(selectSignatureTargets('devastator', 'T', { ...actor, charge: 1 }, targets).targets, [near, far]);
});
