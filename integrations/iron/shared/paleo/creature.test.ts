import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { createPaleoCreature, type PaleoCreature } from './creature';
import { curvedTaper, loftGeometry } from './geometry';
import { createPaleoMaterials, disposePaleoMaterials } from './materials';
import { PALEO_SPECIES, PALEO_SPECIES_IDS, type PaleoSpeciesId } from './species';

const box = (object: THREE.Object3D, precise = true) => {
  object.updateWorldMatrix(true, true);
  return new THREE.Box3().setFromObject(object, precise);
};

function namedMeshes(root: THREE.Object3D, name: string): THREE.Mesh[] {
  const matches: THREE.Mesh[] = [];
  root.traverse(object => {
    if (object instanceof THREE.Mesh && object.name === name) matches.push(object);
  });
  return matches;
}

function skinMesh(creature: PaleoCreature): THREE.SkinnedMesh {
  const mesh = creature.root.getObjectByName('continuous-muscle-and-skin');
  assert.ok(mesh instanceof THREE.SkinnedMesh, 'the continuous skin must follow actual joints');
  return mesh;
}

function assertFiniteGeometry(root: THREE.Object3D) {
  let vertices = 0;
  root.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    const geometry = object.geometry;
    const position = geometry.getAttribute('position');
    assert.ok(position.count > 0, `${object.name}: empty mesh`);
    vertices += position.count;
    for (const name of ['position', 'normal', 'uv', 'color', 'skinWeight']) {
      const attribute = geometry.getAttribute(name);
      if (!attribute) continue;
      assert.ok(Array.from(attribute.array).every(Number.isFinite), `${object.name}: non-finite ${name}`);
    }
    if (geometry.index) {
      assert.equal(geometry.index.count % 3, 0, `${object.name}: incomplete triangles`);
      for (const index of geometry.index.array) {
        assert.ok(index >= 0 && index < position.count, `${object.name}: invalid vertex index ${index}`);
      }
    }
    if (object instanceof THREE.SkinnedMesh) {
      const weights = geometry.getAttribute('skinWeight');
      const indices = geometry.getAttribute('skinIndex');
      for (let i = 0; i < position.count; i++) {
        const w = [weights.getX(i), weights.getY(i), weights.getZ(i), weights.getW(i)];
        const b = [indices.getX(i), indices.getY(i), indices.getZ(i), indices.getW(i)];
        assert.ok(Math.abs(w.reduce((sum, value) => sum + value, 0) - 1) < 1e-6, 'skin weights must conserve a vertex');
        for (let j = 0; j < w.length; j++) {
          assert.ok(w[j] >= 0, 'negative skin weights');
          if (w[j] > 0) assert.ok(b[j] < object.skeleton.bones.length, 'skin weight refers to a missing joint');
        }
        const deformed = object.getVertexPosition(i, new THREE.Vector3());
        assert.ok(deformed.toArray().every(Number.isFinite), `${object.name}: non-finite skinned vertex`);
      }
    }
  });
  return vertices;
}

test('loft faces and both caps face outward in either section order', () => {
  for (const reverse of [false, true]) {
    const sections = [{ y: 0, z: 0, rx: 1, top: 1 }, { y: 0, z: 1, rx: 1, top: 1 }];
    const geometry = loftGeometry(reverse ? sections.reverse() : sections, 'tyrannosaurus', 32, 4);
    const material = new THREE.MeshBasicMaterial({ side: THREE.FrontSide });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.updateMatrixWorld(true);
    // Front-side ray hits distinguish a genuinely outward surface from a
    // double-sided material hiding reversed triangle winding.
    for (const origin of [
      new THREE.Vector3(3, 0, 0.5), new THREE.Vector3(-3, 0, 0.5),
      new THREE.Vector3(0, 3, 0.5), new THREE.Vector3(0, -3, 0.5),
      new THREE.Vector3(0, 0, -2), new THREE.Vector3(0, 0, 3),
    ]) {
      const direction = new THREE.Vector3(0, 0, 0.5).sub(origin).normalize();
      const hit = new THREE.Raycaster(origin, direction).intersectObject(mesh)[0];
      assert.ok(hit, `missing exterior surface from ${origin.toArray()}, reverse=${reverse}`);
      assert.ok(Math.abs(hit.distance - 2) < 1e-5, 'the near exterior face must be visible, not the far interior');
      assert.ok(hit.face!.normal.dot(direction) < -0.9, 'triangle normal must oppose the incoming exterior ray');
    }
    geometry.dispose(); material.dispose();
  }
});

test('tapered horns and claws expose outward side faces', () => {
  const geometry = curvedTaper([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, 1)], [1, 1], 24);
  const material = new THREE.MeshBasicMaterial({ side: THREE.FrontSide });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.updateMatrixWorld(true);
  for (const side of [-1, 1]) {
    const hit = new THREE.Raycaster(new THREE.Vector3(side * 3, 0, 0.5), new THREE.Vector3(-side, 0, 0)).intersectObject(mesh)[0];
    assert.ok(hit);
    assert.ok(Math.abs(hit.distance - 2) < 1e-5);
    assert.ok(hit.face!.normal.x * side > 0.9);
  }
  geometry.dispose(); material.dispose();
});

for (const id of PALEO_SPECIES_IDS) {
  test(`${id}: finite geometry and consistent metre bounds at both detail levels`, () => {
    let nearVertices = 0, herdVertices = 0;
    for (const detail of ['herd', 'near'] as const) {
      const creature = createPaleoCreature(id, { detail });
      try {
        const count = assertFiniteGeometry(creature.root);
        if (detail === 'near') nearVertices = count; else herdVertices = count;
        const actual = box(creature.root).getSize(new THREE.Vector3());
        const cached = box(creature.root, false).getSize(new THREE.Vector3());
        const expected = id === 'pteranodon' ? PALEO_SPECIES[id].wingspanMeters! : PALEO_SPECIES[id].lengthMeters!;
        const measured = id === 'pteranodon' ? actual.x : actual.z;
        assert.ok(Math.abs(measured - expected) < 0.001, `${id}/${detail}: actual span ${measured} m differs from reference ${expected} m`);
        assert.ok(actual.distanceTo(cached) < 0.005, `${id}/${detail}: stale bounds ${cached.toArray()} differ from actual vertices ${actual.toArray()}`);
        assert.ok(creature.root.scale.equals(new THREE.Vector3(1, 1, 1)), 'host scale must remain available for individual variation');
        assert.equal(creature.skinMaterial.metalness, 0, 'biological skin must not retain mechanical metalness');
        assert.ok(actual.toArray().every(value => Number.isFinite(value) && value > 0));
      } finally { creature.dispose(); }
    }
    assert.ok(herdVertices < nearVertices, 'herd detail must reduce actual geometry, not only change a label');
  });
}

const QUADRUPEDS: PaleoSpeciesId[] = ['brachiosaurus', 'triceratops', 'stegosaurus', 'ankylosaurus', 'edmontosaurus', 'parasaurolophus'];
for (const id of QUADRUPEDS) {
  test(`${id}: all four supporting feet reach the same ground in neutral pose`, () => {
    const creature = createPaleoCreature(id, { detail: 'herd' });
    try {
      assert.ok(creature.isQuadruped);
      const tolerance = Math.max(0.015, creature.bodyLength * 0.001);
      for (const label of ['hindL', 'hindR', 'foreL', 'foreR'] as const) {
        const sole = box(creature[label].foot).min.y;
        assert.ok(Math.abs(sole) <= tolerance, `${id}/${label}: sole is ${sole.toFixed(4)} m from ground, tolerance ${tolerance} m`);
      }
    } finally { creature.dispose(); }
  });
}

test('skin binding survives host transforms and responds to its head and tail joints', () => {
  const creature = createPaleoCreature('tyrannosaurus', { detail: 'herd' });
  try {
    const mesh = skinMesh(creature);
    const positions = mesh.geometry.getAttribute('position');
    const indices = mesh.geometry.getAttribute('skinIndex');
    const weights = mesh.geometry.getAttribute('skinWeight');
    const samples: Array<{ index: number; bone: number; rest: THREE.Vector3 }> = [];
    for (let i = 0; i < positions.count; i++) {
      if (weights.getX(i) > 0.999 && [0, 3, 6].includes(indices.getX(i))) {
        samples.push({ index: i, bone: indices.getX(i), rest: mesh.getVertexPosition(i, new THREE.Vector3()) });
        assert.ok(samples.at(-1)!.rest.distanceTo(new THREE.Vector3().fromBufferAttribute(positions, i)) < 1e-5, 'bind pose must not deform or double-transform the surface');
      }
    }
    assert.ok([0, 3, 6].every(bone => samples.some(sample => sample.bone === bone)), 'the skin needs anchored tail, torso and head regions');
    creature.root.position.set(7, 2, -4); creature.root.rotation.y = 0.71; creature.root.scale.setScalar(0.6);
    creature.root.updateMatrixWorld(true);
    for (const sample of samples) assert.ok(mesh.getVertexPosition(sample.index, new THREE.Vector3()).distanceTo(sample.rest) < 1e-5, 'host transforms must not distort local skin coordinates');
    creature.head.rotation.y = 0.35;
    creature.tail3.rotation.y = -0.3;
    creature.root.updateMatrixWorld(true);
    for (const bone of [0, 6]) {
      const movement = Math.max(...samples.filter(sample => sample.bone === bone).map(sample => mesh.getVertexPosition(sample.index, new THREE.Vector3()).distanceTo(sample.rest)));
      assert.ok(movement > 0.005, `bone region ${bone} detached from its animated joint`);
    }
    for (const sample of samples.filter(sample => sample.bone === 3)) {
      assert.ok(mesh.getVertexPosition(sample.index, new THREE.Vector3()).distanceTo(sample.rest) < 1e-5, 'head and tail rotation must not drag the torso');
    }
    for (let frame = 0; frame < 30; frame++) creature.update(frame / 30, 1 / 30, { speed: 2, jawOpen: 0.4 });
    creature.root.updateMatrixWorld(true);
    assertFiniteGeometry(creature.root);
  } finally { creature.dispose(); }
});

test('theropod hands retain their taxon-specific visible digit counts and inward palms', () => {
  for (const [id, fingers] of [['tyrannosaurus', 2], ['albertosaurus', 2], ['allosaurus', 3], ['velociraptor', 3]] as const) {
    const creature = createPaleoCreature(id, { detail: 'herd' });
    try {
      creature.root.updateMatrixWorld(true);
      for (const [leg, inward] of [[creature.foreL, 1], [creature.foreR, -1]] as const) {
        assert.equal(namedMeshes(leg.foot, 'inward-facing-finger').length, fingers, `${id}: incorrect visible finger count`);
        const palm = new THREE.Vector3(0, 1, 0).transformDirection(leg.foot.matrixWorld);
        assert.ok(palm.x * inward > 0.9, `${id}: palm faces down or away from the body`);
      }
    } finally { creature.dispose(); }
  }
});

test('feathered theropods and membrane-winged pterosaurs have distinct actual surfaces', () => {
  const raptor = createPaleoCreature('velociraptor', { detail: 'herd' });
  const pterosaur = createPaleoCreature('pteranodon', { detail: 'herd' });
  try {
    assert.ok(namedMeshes(raptor.root, 'pennaceous-forearm-feather').length >= 10, 'raptor needs actual forearm vanes');
    assert.ok(namedMeshes(raptor.root, 'contour-plumage').length > 0, 'body plumage must not be only a label');
    assert.equal(namedMeshes(raptor.root, 'continuous-wing-membrane').length, 0);
    assert.equal(namedMeshes(pterosaur.root, 'continuous-wing-membrane').length, 2);
    assert.equal(namedMeshes(pterosaur.root, 'elongated-fourth-digit').length, 2);
    assert.equal(namedMeshes(pterosaur.root, 'pennaceous-forearm-feather').length, 0);
    assert.equal(namedMeshes(pterosaur.root, 'internal-upper-tooth').length, 0, 'Pteranodon must remain toothless');
    assert.equal(namedMeshes(pterosaur.root, 'internal-lower-tooth').length, 0);
    const membranes = namedMeshes(pterosaur.root, 'continuous-wing-membrane');
    const bounds = membranes.map(mesh => box(mesh));
    assert.ok(bounds[0].max.x < bounds[1].max.x || bounds[1].max.x < bounds[0].max.x, 'wings must not overlap as duplicate geometry');
    for (const mesh of membranes) {
      const size = box(mesh).getSize(new THREE.Vector3());
      assert.ok(size.x > 2 && size.z > 0.5, 'membrane must span a real wing surface');
    }
  } finally { raptor.dispose(); pterosaur.dispose(); }
});

test('armoured dinosaurs and double-crested theropods keep distinct anatomical features', () => {
  const stegosaur = createPaleoCreature('stegosaurus', { detail: 'herd' });
  const ankylosaur = createPaleoCreature('ankylosaurus', { detail: 'herd' });
  const dilophosaur = createPaleoCreature('dilophosaurus', { detail: 'herd' });
  try {
    const plates = namedMeshes(stegosaur.root, 'alternating-dorsal-plate');
    assert.ok(plates.length > 4 && plates.some(mesh => mesh.position.x < 0) && plates.some(mesh => mesh.position.x > 0), 'stegosaur plates need two lateral rows');
    assert.equal(namedMeshes(stegosaur.root, 'terminal-tail-club').length, 0);
    assert.ok(namedMeshes(ankylosaur.root, 'keeled-osteoderm').length > 0);
    assert.equal(namedMeshes(ankylosaur.root, 'terminal-tail-club').length, 1);
    assert.equal(namedMeshes(ankylosaur.root, 'alternating-dorsal-plate').length, 0);
    assert.equal(namedMeshes(dilophosaur.root, 'paired-cranial-crest').length, 2);
    let movieFrill = false;
    dilophosaur.root.traverse(object => { if (/frill|venom/i.test(object.name)) movieFrill = true; });
    assert.equal(movieFrill, false, 'fictional venom/frill should not leak into the biological reference');
  } finally { stegosaur.dispose(); ankylosaur.dispose(); dilophosaur.dispose(); }
});

function listenForDisposal(root: THREE.Object3D) {
  const watched = new Map<THREE.BufferGeometry | THREE.Material | THREE.Texture, number>();
  const watch = (resource: THREE.BufferGeometry | THREE.Material | THREE.Texture) => {
    if (watched.has(resource)) return;
    watched.set(resource, 0);
    resource.addEventListener('dispose', () => watched.set(resource, watched.get(resource)! + 1));
  };
  root.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    watch(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      watch(material);
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) watch(value);
    }
    if (object instanceof THREE.SkinnedMesh) {
      object.skeleton.computeBoneTexture();
      if (object.skeleton.boneTexture) watch(object.skeleton.boneTexture);
    }
  });
  return watched;
}

test('owned geometry, cloned materials, maps and bone textures dispose exactly once', () => {
  const creature = createPaleoCreature('pteranodon', { detail: 'herd' });
  const scene = new THREE.Scene(); scene.add(creature.root);
  const watched = listenForDisposal(creature.root);
  creature.dispose(); creature.dispose();
  assert.equal(creature.root.parent, null);
  for (const [resource, count] of watched) assert.equal(count, 1, `${resource.type}/${resource.uuid}: disposal count ${count}`);
  const before = creature.body.position.clone();
  creature.update(100, 1, { speed: 8 });
  assert.ok(creature.body.position.equals(before), 'disposed creatures must not keep advancing animation');
});

test('disposing one creature preserves caller-owned materials shared with a second', () => {
  const materials = createPaleoMaterials('tyrannosaurus', 'herd');
  const first = createPaleoCreature('tyrannosaurus', { detail: 'herd', materials });
  const second = createPaleoCreature('tyrannosaurus', { detail: 'herd', materials });
  let sharedDisposals = 0;
  const external = new Set<THREE.Material | THREE.Texture>(Object.values(materials));
  for (const material of Object.values(materials)) for (const value of Object.values(material)) if (value instanceof THREE.Texture) external.add(value);
  external.forEach(resource => resource.addEventListener('dispose', () => sharedDisposals++));
  first.dispose();
  assert.equal(sharedDisposals, 0, 'one animal must not dispose maps still used by the herd');
  second.update(1, 1 / 60, { speed: 1 }); second.root.updateMatrixWorld(true);
  assertFiniteGeometry(second.root);
  second.dispose();
  assert.equal(sharedDisposals, 0);
  disposePaleoMaterials(materials);
  assert.equal(sharedDisposals, external.size, 'caller disposes its shared material set once');
});

test('unknown and inherited object keys are rejected before constructing a creature', () => {
  for (const id of ['missing-species', '__proto__', 'constructor', 'toString']) {
    assert.throws(() => createPaleoCreature(id as PaleoSpeciesId), /Unsupported paleo species/, id);
  }
});
