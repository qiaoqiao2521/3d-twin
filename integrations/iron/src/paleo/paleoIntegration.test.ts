import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { PALEO_SPECIES_IDS, getPaleoSpecies } from '../../shared/paleo/species';
import { FORGE_CHARACTER_ROSTER } from '../forge/forgeCharacters';
import { createPaleoAppearanceController, localModelBounds } from './paleoAppearance';
import {
  initialForgeCharacter, initialPaleoSpecies, paleoReviewHref, forgeCharacterHref,
  paleoSpeciesForCharacter, shouldShowPaleoAppearance, earthPaleoHref,
} from './paleoIntegration';

test('cross-project species resolve to actual playable Iron characters and return to the same species', () => {
  const playable = new Set(FORGE_CHARACTER_ROSTER.map(character => character.id));
  let linked = 0;
  for (const id of PALEO_SPECIES_IDS) {
    const character = getPaleoSpecies(id)!.ironCharacterId;
    assert.equal(initialPaleoSpecies(paleoReviewHref(id)), id);
    if (!character) continue;
    linked++;
    assert.ok(playable.has(character as never), `${id}: absent playable character`);
    assert.equal(paleoSpeciesForCharacter(character), id);
    assert.equal(initialForgeCharacter(forgeCharacterHref(id)), character);
  }
  assert.equal(linked, 11);
  assert.equal(initialForgeCharacter('?character=missing'), 'optimus');
  assert.equal(initialPaleoSpecies('?species=__proto__'), 'tyrannosaurus');
  assert.equal(earthPaleoHref(undefined, 'tyrannosaurus'), null);
  assert.equal(earthPaleoHref('javascript:alert(1)', 'tyrannosaurus'), null);
  const linkedUrl = new URL(earthPaleoHref('https://example.test/earth/dinosphere/?existing=1', 'pteranodon')!);
  assert.equal(linkedUrl.searchParams.get('species'), 'pteranodon');
  assert.equal(linkedUrl.searchParams.get('view'), 'paleo');
  assert.equal(linkedUrl.searchParams.get('existing'), '1');
});

test('cosmetic creature gives control back for both transformation directions, combat and inspection', () => {
  const base = { requested: true, supported: true, progress: 0, transforming: false, combat: false, performing: false, inspecting: false };
  assert.equal(shouldShowPaleoAppearance(base), true);
  for (const patch of [
    { requested: false }, { supported: false }, { progress: .5 }, { progress: 1 },
    { progress: NaN }, { progress: -1 }, { transforming: true }, { combat: true },
    { performing: true }, { inspecting: true },
  ]) assert.equal(shouldShowPaleoAppearance({ ...base, ...patch }), false, JSON.stringify(patch));
  assert.equal(shouldShowPaleoAppearance({ ...base, progress: 0, transforming: true }), false, 'pending forward transform at its first frame');
  assert.equal(shouldShowPaleoAppearance({ ...base, progress: 0, transforming: false }), true, 'return completed');
});

test('source-local bounds include every live instance regardless of actor yaw', () => {
  const actor = new THREE.Group(); actor.position.set(15, 0, -4); actor.rotation.y = .8;
  const root = new THREE.Group(); actor.add(root);
  const geometry = new THREE.BoxGeometry(1, 1, 1), material = new THREE.MeshBasicMaterial();
  const mesh = new THREE.InstancedMesh(geometry, material, 2);
  mesh.setMatrixAt(0, new THREE.Matrix4().makeTranslation(0, .5, 3));
  mesh.setMatrixAt(1, new THREE.Matrix4().makeTranslation(0, .5, -3));
  root.add(mesh);
  const box = localModelBounds(root);
  assert.ok(Math.abs(box.min.z + 3.5) < 1e-6);
  assert.ok(Math.abs(box.max.z - 3.5) < 1e-6);
  assert.ok(Math.abs(box.min.y) < 1e-6);
  geometry.dispose(); material.dispose(); mesh.dispose();
});

test('source-local bounds measure the posed skin instead of its bind geometry', () => {
  const root = new THREE.Group(); root.position.set(15, 0, -4); root.rotation.y = .8;
  const geometry = new THREE.BoxGeometry(1, 1, 1), material = new THREE.MeshBasicMaterial();
  const count = geometry.getAttribute('position').count;
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(new Uint16Array(count * 4), 4));
  const weights = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) weights[i * 4] = 1;
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4));
  const skin = new THREE.SkinnedMesh(geometry, material), bone = new THREE.Bone();
  skin.add(bone); root.add(skin); root.updateMatrixWorld(true);
  skin.bind(new THREE.Skeleton([bone]));
  bone.position.y = 2;
  const box = localModelBounds(root);
  assert.ok(Math.abs(box.min.y - 1.5) < 1e-6);
  assert.ok(Math.abs(box.max.y - 2.5) < 1e-6);
  assert.ok(Math.abs(box.min.x + .5) < 1e-6);
  geometry.dispose(); material.dispose(); skin.skeleton.dispose();
});

test('appearance owns only its visibility and resources; mechanical geometry and actor stay intact', () => {
  const actor = new THREE.Group(), mechanical = new THREE.Group();
  actor.position.set(3, 0, 9); actor.rotation.y = .7; actor.add(mechanical);
  const geometry = new THREE.BoxGeometry(2, 3, 7), material = new THREE.MeshBasicMaterial();
  const mesh = new THREE.Mesh(geometry, material); mesh.position.y = 1.5; mechanical.add(mesh);
  const originalPosition = Array.from(geometry.getAttribute('position').array);
  let made = 0, disposed = 0, updates = 0;
  const factory = (() => {
    made++;
    const root = new THREE.Group();
    const bioGeometry = new THREE.BoxGeometry(1, 2, 4), bioMaterial = new THREE.MeshBasicMaterial();
    const body = new THREE.Mesh(bioGeometry, bioMaterial); body.position.y = 1; root.add(body);
    return { root, update() { updates++; }, dispose() { disposed++; bioGeometry.dispose(); bioMaterial.dispose(); } };
  }) as Parameters<typeof createPaleoAppearanceController>[2];
  const layer = createPaleoAppearanceController(actor, mechanical, factory);
  const frame = { requested: true, characterId: 'grimlock', progress: 0, transforming: false,
    combat: false, performing: false, inspecting: false, time: 1, dt: 1 / 60, speed: 1 };
  layer.update(frame);
  assert.equal(mechanical.visible, false); assert.equal(layer.active, true);
  layer.update({ ...frame, time: 2 });
  assert.equal(made, 1, 'reuse current animal while walking'); assert.equal(updates, 2);
  layer.update({ ...frame, combat: true });
  assert.equal(mechanical.visible, true); assert.equal(layer.active, false);
  layer.update({ ...frame, transforming: true }); assert.equal(mechanical.visible, true);
  layer.update(frame); assert.equal(layer.active, true);
  layer.update({ ...frame, characterId: 'j_velociraptor' });
  assert.equal(made, 2); assert.equal(disposed, 1, 'release previous species');
  layer.update({ ...frame, requested: false });
  assert.equal(disposed, 2); assert.equal(mechanical.visible, true);
  assert.equal(actor.children.length, 1);
  assert.deepEqual(Array.from(geometry.getAttribute('position').array), originalPosition);
  assert.deepEqual(actor.position.toArray(), [3, 0, 9]); assert.equal(actor.rotation.y, .7);
  mechanical.visible = false; // another system owns this visibility
  layer.update({ ...frame, requested: false }); layer.dispose();
  assert.equal(mechanical.visible, false, 'do not reveal an isolated source hidden by another owner');
  geometry.dispose(); material.dispose();
});

test('late asset upgrades preserve mechanical ownership and discard cancelled species', async () => {
  type Visual = Pick<ReturnType<NonNullable<Parameters<typeof createPaleoAppearanceController>[2]>>, 'root' | 'update' | 'dispose'>;
  const actor = new THREE.Group(), mechanical = new THREE.Group(); actor.add(mechanical);
  const geometry = new THREE.BoxGeometry(2, 3, 7), material = new THREE.MeshBasicMaterial();
  const mesh = new THREE.Mesh(geometry, material); mesh.position.y = 1.5; mechanical.add(mesh);
  const released: string[] = [];
  const visual = (tag: string): Visual => {
    const root = new THREE.Group(), geometry = new THREE.BoxGeometry(2, 2, 2), material = new THREE.MeshBasicMaterial();
    const body = new THREE.Mesh(geometry, material); body.position.y = 1; root.add(body);
    return { root, update() {}, dispose() { released.push(tag); geometry.dispose(); material.dispose(); } };
  };
  const pending: Array<(asset: Visual | null) => void> = [];
  const layer = createPaleoAppearanceController(actor, mechanical, () => visual('fallback'),
    () => new Promise(resolve => pending.push(resolve)));
  const frame = { requested: true, characterId: 'grimlock', progress: 0, transforming: false,
    combat: false, performing: false, inspecting: false, time: 1, dt: 1 / 60, speed: 0 };
  layer.update(frame); await Promise.resolve();
  layer.update({ ...frame, combat: true });
  mesh.scale.setScalar(2); // another state changes the source pose while decoding
  const loaded = visual('loaded'); loaded.root.userData.assetId = 'test-licensed'; pending[0](loaded);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(loaded.root.parent, actor);
  assert.equal(loaded.root.visible, false, 'a decode completion must not show skin during battle');
  assert.equal(mechanical.visible, true);
  assert.equal(loaded.root.scale.x, 3.5, 'keep the beast reference size captured before battle');
  assert.deepEqual(released, ['fallback']);
  assert.equal(layer.assetId, 'test-licensed');
  layer.update(frame); assert.equal(layer.active, true);
  layer.update({ ...frame, characterId: 'j_velociraptor' }); await Promise.resolve();
  layer.update(frame); await Promise.resolve();
  const stale = visual('stale-raptor'); pending[1](stale);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(stale.root.parent, null); assert.ok(released.includes('stale-raptor'));
  layer.dispose();
  const unmounted = visual('unmounted'); pending[2](unmounted);
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(unmounted.root.parent, null); assert.ok(released.includes('unmounted'));
  assert.equal(mechanical.visible, true); assert.equal(actor.children.length, 1);
  assert.equal(layer.update(frame), false, 'disposed controller cannot revive its renderer resources');
  geometry.dispose(); material.dispose();
});
