import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { createPaleoLodCreature, selectPaleoDetail, updatePaleoLods } from './lod';
import { createPaleoMaterials, disposePaleoMaterials, type PaleoMaterials } from './materials';
import type { PaleoDetail } from './creature';

test('distance LOD has hysteresis, direct jumps and conservative invalid-input handling', () => {
  assert.equal(selectPaleoDetail('herd', 2.4), 'near');
  assert.equal(selectPaleoDetail('near', 2.8), 'near');
  assert.equal(selectPaleoDetail('near', 3), 'herd');
  assert.equal(selectPaleoDetail('herd', 7.9), 'herd');
  assert.equal(selectPaleoDetail('herd', 8.1), 'far');
  assert.equal(selectPaleoDetail('far', 7.2), 'far');
  assert.equal(selectPaleoDetail('far', 6.7), 'herd');
  assert.equal(selectPaleoDetail('far', 1), 'near');
  assert.equal(selectPaleoDetail('near', 20), 'far');
  assert.equal(selectPaleoDetail('herd', NaN), 'herd');
});

for (const species of ['edmontosaurus', 'struthiomimus', 'albertosaurus'] as const) {
  test(`${species}: LOD preserves actual articulated world transforms and host control references`, () => {
    const creature = createPaleoLodCreature(species, { tint: 0x867549 });
    const parent = new THREE.Group();
    parent.position.set(7, 2, -8); parent.rotation.y = .6; parent.scale.setScalar(.8);
    parent.add(creature.root); creature.root.scale.setScalar(1.12);
    const references = [creature.root, creature.body, creature.head, creature.hindL.foot, creature.foreR.foot, creature.tail3];
    const driver = creature.root.children[0];
    creature.body.rotation.set(.15, .1, .05);
    creature.body.position.y -= .3;
    creature.head.rotation.y = .32; creature.jaw.rotation.x = .25;
    creature.hindL.hip.rotation.x -= .26; creature.hindL.knee.rotation.x += .18;
    creature.tail3.rotation.y = -.21;
    creature.skinMaterial.roughness = .59;
    parent.updateMatrixWorld(true);
    const referenceMatrices = references.map(joint => joint.matrixWorld.clone());
    const bindings = [
      [creature.body, 'pelvis-and-thorax'], [creature.head, 'skull'], [creature.jaw, 'mandible'],
      [creature.tail3, 'tail-tip'],
    ] as const;
    try {
      for (const detail of ['near', 'far', 'herd', 'near'] as const) {
        assert.equal(creature.setDetail(detail), true);
        parent.updateMatrixWorld(true);
        assert.equal(creature.detail, detail);
        const visible = creature.root.children.filter(child => child.visible);
        assert.equal(visible.length, 1, 'only one anatomical visual may render');
        for (const [source, name] of bindings) {
          const displayed = visible[0].getObjectByName(name)!;
          assert.ok(displayed, `missing ${name} in ${detail}`);
          assert.ok(displayed.matrixWorld.elements.every((value, i) => Math.abs(value - source.matrixWorld.elements[i]) < 1e-7), `${name} changes world pose at ${detail}`);
        }
        for (let i = 0; i < references.length; i++) assert.ok(references[i].matrixWorld.equals(referenceMatrices[i]), 'LOD must not animate or reposition its driver');
        assert.equal(creature.root.children[0], driver);
        if (detail !== 'herd') {
          const mantle = visible[0].getObjectByName('continuous-muscle-and-skin') as THREE.Mesh;
          assert.equal((mantle.material as THREE.MeshPhysicalMaterial).roughness, .59);
        }
      }
    } finally { creature.dispose(); }
  });
}

test('field of view and world scale affect visual LOD without moving an animal', () => {
  const creature = createPaleoLodCreature('struthiomimus');
  const camera = new THREE.PerspectiveCamera(50, 1.5, .01, 1000);
  camera.position.set(0, 0, creature.lodReferenceLength * 4); camera.lookAt(0, 0, 0);
  try {
    assert.equal(updatePaleoLods([creature], camera).herd, 1);
    camera.zoom = 2; camera.updateProjectionMatrix();
    assert.equal(updatePaleoLods([creature], camera).near, 1, 'binocular zoom should request the visible detail');
    camera.zoom = 1; camera.updateProjectionMatrix();
    creature.root.scale.setScalar(2);
    assert.equal(updatePaleoLods([creature], camera).near, 1, 'a larger individual occupies more of the same image');
    camera.position.z = creature.lodReferenceLength * 25;
    assert.equal(updatePaleoLods([creature], camera).far, 1);
    assert.deepEqual(creature.root.position.toArray(), [0, 0, 0]);
    assert.equal(creature.residentDetails.includes('near'), false, 'demoted near visuals must release resident resources');
  } finally { creature.dispose(); }
});

test('near and construction budgets hold over consecutive frames without reordering host agents', () => {
  const animals = Array.from({ length: 5 }, () => createPaleoLodCreature('struthiomimus'));
  const original = [...animals];
  animals.forEach((animal, i) => { animal.root.position.x = (i - 2) * .3; });
  const camera = new THREE.PerspectiveCamera(50, 1.5, .01, 1000);
  camera.position.set(0, 1, 6); camera.lookAt(0, 1, 0);
  try {
    for (let frame = 0; frame < 5; frame++) {
      const stats = updatePaleoLods(animals, camera, { maxNear: 2, maxBuilds: 1 });
      assert.ok(stats.near <= 2); assert.ok(stats.builds <= 1);
      assert.equal(stats.near + stats.herd + stats.far, animals.length);
      assert.ok(animals.every((animal, i) => animal === original[i]));
    }
    assert.equal(animals.filter(animal => animal.detail === 'near').length, 2);
    camera.lookAt(0, 1, 30);
    assert.equal(updatePaleoLods(animals, camera, { maxNear: 2 }).near, 0, 'offscreen neighbours must not consume the near budget');
    assert.ok(animals.every(animal => !animal.residentDetails.includes('near')));
  } finally { animals.forEach(animal => animal.dispose()); }
});

test('lazy LOD allocation and repeated disposal preserve borrowed material ownership', () => {
  const materials = new Map<PaleoDetail, PaleoMaterials>();
  const creature = createPaleoLodCreature('albertosaurus', { materialsForDetail(detail) {
    if (!materials.has(detail)) materials.set(detail, createPaleoMaterials('albertosaurus', detail));
    return materials.get(detail)!;
  } });
  assert.deepEqual(creature.residentDetails, ['herd']);
  assert.equal(creature.setDetail('near', false), false);
  assert.deepEqual([...materials.keys()], ['herd']);
  creature.setDetail('near');
  let texturesDisposed = 0, geometriesDisposed = 0;
  const near = creature.root.children.find(child => child.visible)!;
  const geometries = new Set<THREE.BufferGeometry>();
  near.traverse(object => { if (object instanceof THREE.Mesh) geometries.add(object.geometry); });
  geometries.forEach(geometry => geometry.addEventListener('dispose', () => geometriesDisposed++));
  for (const set of materials.values()) set.skin.normalMap?.addEventListener('dispose', () => texturesDisposed++);
  creature.setDetail('far'); creature.releaseInactiveNear();
  assert.equal(geometriesDisposed, geometries.size);
  creature.releaseInactiveNear(); creature.dispose(); creature.dispose();
  assert.equal(geometriesDisposed, geometries.size, 'evicted geometry must not be disposed twice');
  assert.equal(texturesDisposed, 0, 'the host owns borrowed texture sets');
  assert.equal(creature.root.children.length, 0);
  assert.equal(creature.setDetail('near'), false);
  materials.forEach(disposePaleoMaterials);
  assert.equal(texturesDisposed, 2);
});
