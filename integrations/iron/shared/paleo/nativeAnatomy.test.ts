import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { createPaleoCreature, NATIVE_PALEO_SPECIES, type PaleoCreature, type PaleoDetail } from './creature';
import { createPaleoMaterials, disposePaleoMaterials } from './materials';

const details: PaleoDetail[] = ['near', 'herd', 'far'];
const box = (object: THREE.Object3D) => { object.updateWorldMatrix(true, true); return new THREE.Box3().setFromObject(object, true); };
const joints = (animal: PaleoCreature) => [animal.body, animal.neck1, animal.neck2, animal.head, animal.jaw, animal.tail1, animal.tail2, animal.tail3,
  ...[animal.hindL, animal.hindR, animal.foreL, animal.foreR].flatMap(leg => [leg.hip, leg.knee, leg.ankle, leg.foot])];
const meshes = (root: THREE.Object3D) => { const found: THREE.Mesh[] = []; root.traverse(o => { if (o instanceof THREE.Mesh) found.push(o); }); return found; };
const named = (root: THREE.Object3D, name: string) => meshes(root).filter(m => m.name === name);
const complexity = (root: THREE.Object3D) => meshes(root).reduce((sum, mesh) => ({
  meshes: sum.meshes + 1,
  triangles: sum.triangles + (mesh.geometry.index?.count ?? mesh.geometry.getAttribute('position').count) / 3,
}), { meshes: 0, triangles: 0 });

for (const id of NATIVE_PALEO_SPECIES) {
  test(`${id}: near, herd and far preserve the same animation anchors, size and grounded stance`, () => {
    const animals = details.map(detail => createPaleoCreature(id, { detail }));
    try {
      const reference = animals[0], referenceJoints = joints(reference);
      const restJoints = referenceJoints.map(joint => ({ position: joint.position.clone(), quaternion: joint.quaternion.clone() }));
      for (const animal of animals) {
        assert.equal(animal.bodyLength, reference.bodyLength);
        assert.equal(animal.hipHeight, reference.hipHeight);
        assert.equal(animal.root.userData.calibrationFactor, reference.root.userData.calibrationFactor);
        assert.ok(Math.abs(box(animal.root).getSize(new THREE.Vector3()).z - reference.bodyLength) < 0.001);
        for (const [index, joint] of joints(animal).entries()) {
          assert.ok(joint.position.distanceTo(restJoints[index].position) < 1e-10, `LOD moved ${joint.name}`);
          assert.ok(joint.quaternion.angleTo(restJoints[index].quaternion) < 1e-7, `LOD rotated ${joint.name}`);
        }
        for (const leg of [animal.hindL, animal.hindR, ...(animal.isQuadruped ? [animal.foreL, animal.foreR] : [])]) {
          assert.ok(Math.abs(box(leg.foot).min.y) < 1e-5, 'supporting sole must stay at the ground');
        }
        animal.root.position.set(7, 0.8, -12); animal.root.rotation.y = 0.53; animal.root.scale.setScalar(0.72);
        for (let frame = 0; frame < 15; frame++) animal.update(frame / 30, 1 / 30, { speed: 1.3, jawOpen: 0.25 });
        animal.root.updateMatrixWorld(true);
      }
      for (const animal of animals.slice(1)) for (const [index, joint] of joints(animal).entries()) {
        assert.ok(joint.getWorldPosition(new THREE.Vector3()).distanceTo(referenceJoints[index].getWorldPosition(new THREE.Vector3())) < 1e-7, `animated LOD drift at ${joint.name}`);
      }
      const costs = animals.map(animal => complexity(animal.root));
      assert.ok(costs[0].triangles > costs[1].triangles * 1.5, 'near detail must contain actual additional geometry');
      assert.ok(costs[2].triangles < costs[1].triangles * 0.3, 'far detail must reduce the actual triangle load');
      assert.ok(costs[2].meshes < costs[1].meshes && costs[2].meshes <= 20, 'far detail must reduce draw calls and stay within 20 meshes; herd is also batched');
      assert.equal(animals[2].skinMaterial.normalMap, null, 'far detail must not sample millimetre relief');
    } finally { animals.forEach(animal => animal.dispose()); }
  });
}

test('Edmontosaurus has a compact bound manus, three separate hind hooves and no borrowed cranial comb', () => {
  const animal = createPaleoCreature('edmontosaurus', { detail: 'near' });
  try {
    for (const leg of [animal.foreL, animal.foreR]) {
      const manus = named(leg.foot, 'compact-hadrosaur-manus')[0];
      assert.ok(manus); assert.equal(manus.userData.freeManualDigitV, true);
      manus.geometry.computeBoundingBox();
      const manualBounds = manus.geometry.boundingBox!;
      assert.ok(Math.max(Math.abs(manualBounds.min.x), Math.abs(manualBounds.max.x)) > Math.min(Math.abs(manualBounds.min.x), Math.abs(manualBounds.max.x)) * 1.1, 'the free fifth digit must form an actual lateral extension');
      assert.equal(named(leg.foot, 'load-bearing-toe').length, 0, 'the manus must not be a duplicate three-toed hind foot');
      const size = box(leg.foot).getSize(new THREE.Vector3());
      assert.ok(size.y > size.z, 'the bound manus must be vertically borne');
    }
    for (const leg of [animal.hindL, animal.hindR]) {
      const hooves = named(leg.foot, 'three-wedge-shaped-hind-hooves'); assert.equal(hooves.length, 1); assert.equal(hooves[0].userData.hoofCount, 3);
    }
    assert.equal(named(animal.root, 'broad-downturned-keratin-bill').length, 1);
    assert.equal(named(animal.root, 'internal-upper-tooth').length, 0);
    assert.equal(meshes(animal.head).some(mesh => /crest|comb/i.test(mesh.name)), false);
    const ornament = animal.root.getObjectByName('continuous-fleshy-ridge-and-interlocking-tail-scales');
    assert.ok(ornament instanceof THREE.SkinnedMesh);
    assert.equal(ornament.userData.rows, 1);
    assert.ok(box(ornament).getSize(new THREE.Vector3()).x < animal.bodyLength * 0.02, 'tail ornaments must remain one narrow midline series');
  } finally { animal.dispose(); }
});

test('Edmontosaurus dorsal tissue and Struthiomimus short plumage deform with the actual mantle skeleton', () => {
  for (const [id, feature] of [
    ['edmontosaurus', 'continuous-fleshy-ridge-and-interlocking-tail-scales'],
    ['struthiomimus', 'batched-short-contour-plumage'],
  ] as const) {
    const animal = createPaleoCreature(id, { detail: 'near' });
    try {
      const mesh = animal.root.getObjectByName(feature), mantle = animal.root.getObjectByName('continuous-muscle-and-skin');
      assert.ok(mesh instanceof THREE.SkinnedMesh && mantle instanceof THREE.SkinnedMesh);
      assert.equal(mesh.skeleton, mantle.skeleton, 'anatomical surface must use the live mantle bones');
      animal.root.updateMatrixWorld(true);
      const count = mesh.geometry.getAttribute('position').count;
      const rest = Array.from({ length: count }, (_, i) => mesh.getVertexPosition(i, new THREE.Vector3()));
      animal.root.position.set(3, 1, -4); animal.root.rotation.y = 0.9; animal.root.scale.setScalar(0.7); animal.root.updateMatrixWorld(true);
      assert.ok(rest.every((p, i) => p.distanceTo(mesh.getVertexPosition(i, new THREE.Vector3())) < 1e-5), 'host transform double-applied to a feature');
      animal.body.rotation.z = 0.09; animal.neck1.rotation.x = 0.35; animal.tail1.rotation.y = 0.28; animal.tail2.rotation.y = 0.21; animal.root.updateMatrixWorld(true);
      let maxMovement = 0;
      for (let i = 0; i < count; i++) {
        const current = mesh.getVertexPosition(i, new THREE.Vector3());
        assert.ok(current.toArray().every(Number.isFinite)); maxMovement = Math.max(maxMovement, current.distanceTo(rest[i]));
      }
      assert.ok(maxMovement > 0.01, `${feature} stayed behind when its animal moved`);
    } finally { animal.dispose(); }
  }
});

test('Struthiomimus preserves inward three-fingered hands and treats the thin feather coat as inference', () => {
  const animal = createPaleoCreature('struthiomimus', { detail: 'near' });
  try {
    animal.root.updateMatrixWorld(true);
    for (const [leg, inward] of [[animal.foreL, 1], [animal.foreR, -1]] as const) {
      assert.equal(named(leg.foot, 'inward-facing-finger').length, 3);
      assert.ok(new THREE.Vector3(0, 1, 0).transformDirection(leg.foot.matrixWorld).x * inward > 0.9);
    }
    assert.equal(named(animal.root, 'tapered-toothless-beak').length, 1);
    assert.equal(named(animal.root, 'internal-upper-tooth').length, 0);
    assert.equal(named(animal.root, 'tail-feather-interpretation').length, 0, 'an unsupported tail fan must not be inherited from the raptor');
    assert.equal(named(animal.root, 'batched-ornithomimid-forearm-feather-fringe').length, 2, 'forearm vanes should be batched per animated arm');
    assert.equal(named(animal.root, 'batched-short-contour-plumage').length, 1);
    const coat = animal.root.getObjectByName('batched-short-contour-plumage')!;
    assert.match(coat.userData.evidence, /inferred from Ornithomimus/);
    assert.ok(box(coat).getSize(new THREE.Vector3()).x < animal.bodyLength * 0.18, 'body feathers must remain close to the animal');
  } finally { animal.dispose(); }
});

test('Albertosaurus near geometry retains the gracile skull, two-fingered arms and small-scale skin', () => {
  const animal = createPaleoCreature('albertosaurus', { detail: 'near' }), tyrant = createPaleoCreature('tyrannosaurus', { detail: 'near' });
  try {
    const a = box(animal.root.getObjectByName('soft-tissue-skull')!).getSize(new THREE.Vector3());
    const t = box(tyrant.root.getObjectByName('soft-tissue-skull')!).getSize(new THREE.Vector3());
    assert.ok(a.x / a.z < t.x / t.z, 'the smaller tyrannosaur must not inherit a broad T. rex skull');
    for (const leg of [animal.foreL, animal.foreR]) assert.equal(named(leg.foot, 'inward-facing-finger').length, 2);
    assert.equal(named(animal.root, 'embedded-supraorbital-ridge').length, 0, 'the low relief belongs to the skull, not separate eyebrow tubes');
    assert.equal(animal.root.getObjectByName('soft-tissue-skull')!.userData.integratedSupraorbitalRelief, true);
    assert.ok(animal.skinMaterial.userData.baseScaleMillimetres >= 1.4 && animal.skinMaterial.userData.baseScaleMillimetres <= 2.5);
    assert.equal(animal.skinMaterial.metalness, 0);
    assert.equal(named(animal.root, 'keeled-osteoderm').length, 0);
  } finally { animal.dispose(); tyrant.dispose(); }
});

test('native eyes face outward with radial iris UVs and remain recessed within thin skull-conforming lids', () => {
  const material = new THREE.MeshBasicMaterial({ side: THREE.FrontSide });
  try {
    for (const id of NATIVE_PALEO_SPECIES) for (const detail of ['near', 'herd'] as const) {
      const animal = createPaleoCreature(id, { detail });
      try {
        const eyes = named(animal.root, 'cornea'), lids = named(animal.root, 'orbital-lids-nasal-rims-and-lacrimal-soft-tissue')[0];
        const skull = named(animal.root, 'soft-tissue-skull')[0];
        assert.equal(eyes.length, 2); assert.equal(named(animal.root, 'round-pupil-interpretation').length, 0);
        const skullProbe = new THREE.Mesh(skull.geometry, material); skullProbe.updateMatrixWorld(true);
        let maxEyeWidth = 0;
        for (const eye of eyes) {
          eye.geometry.computeBoundingBox();
          const bounds = eye.geometry.boundingBox!, center = bounds.getCenter(new THREE.Vector3()), size = bounds.getSize(new THREE.Vector3());
          maxEyeWidth = Math.max(maxEyeWidth, size.z);
          const side = Math.sign(center.x), ray = new THREE.Raycaster(new THREE.Vector3(side * animal.bodyLength, center.y, center.z), new THREE.Vector3(-side, 0, 0));
          const eyeProbe = new THREE.Mesh(eye.geometry, material); eyeProbe.updateMatrixWorld(true);
          const eyeHit = ray.intersectObject(eyeProbe, false)[0], skinHit = ray.intersectObject(skullProbe, false)[0];
          assert.ok(eyeHit && skinHit, `${id}/${detail}: both eyes need outward-facing visible triangles`);
          assert.ok((eyeHit.point.x - skinHit.point.x) * side >= 0, 'the cornea must remain above the underlying skin');
          assert.ok(eyeHit.point.distanceTo(skinHit.point) < size.z * .14, 'eye must not become a protruding toy eyeball');
          assert.equal(eye.userData.uvProjection, 'side-radial');
          const uv = eye.geometry.getAttribute('uv');
          for (let i = 0; i < uv.count; i++) assert.ok(uv.getX(i) >= -.001 && uv.getX(i) <= 1.001 && uv.getY(i) >= -.001 && uv.getY(i) <= 1.001);
        }
        const positions = lids.geometry.getAttribute('position');
        for (let i = 0; i < positions.count; i += 7) {
          const point = new THREE.Vector3().fromBufferAttribute(positions, i), side = Math.sign(point.x);
          const ray = new THREE.Raycaster(new THREE.Vector3(side * animal.bodyLength, point.y, point.z), new THREE.Vector3(-side, 0, 0));
          const hit = ray.intersectObject(skullProbe, false)[0];
          assert.ok(hit, 'the lid must be attached to a real skull surface');
          assert.ok(point.distanceTo(hit.point) < maxEyeWidth * .075, 'a lid must remain a thin fold, not a thick orbit ring');
        }
      } finally { animal.dispose(); }
    }
  } finally { material.dispose(); }
});

test('native muzzle caps face outward, keratin tips clear the underlying skin and Albertosaurus closes without an underbite', () => {
  const material = new THREE.MeshBasicMaterial({ side: THREE.FrontSide });
  const front = (mesh: THREE.Mesh) => {
    mesh.geometry.computeBoundingBox();
    const bounds = mesh.geometry.boundingBox!, positions = mesh.geometry.getAttribute('position');
    const center = new THREE.Vector3(); let count = 0, tipRadius = 0;
    for (let i = 0; i < positions.count; i++) if (Math.abs(positions.getZ(i) - bounds.max.z) < 1e-7) {
      center.add(new THREE.Vector3().fromBufferAttribute(positions, i)); count++; tipRadius = Math.max(tipRadius, Math.abs(positions.getX(i)));
    }
    center.divideScalar(count);
    // Probe the face interior rather than the radial fan's shared meridian.
    center.x += tipRadius * .17;
    const ray = new THREE.Raycaster(center.clone().add(new THREE.Vector3(0, 0, 1)), new THREE.Vector3(0, 0, -1));
    const probe = new THREE.Mesh(mesh.geometry, material); probe.updateMatrixWorld(true);
    const hit = ray.intersectObject(probe, false)[0];
    assert.ok(hit, `${mesh.name} must have a closed front surface`);
    assert.ok(hit.face!.normal.z > .8, `${mesh.name} cap must face the exterior`);
    assert.ok(Math.abs(hit.point.z - bounds.max.z) < 1e-6, 'the ray must meet the front cap, not an interior back face');
    return { ray, hit, bounds };
  };
  try {
    for (const id of NATIVE_PALEO_SPECIES) for (const detail of ['near', 'herd'] as const) {
      const animal = createPaleoCreature(id, { detail });
      try {
        const skull = named(animal.root, 'soft-tissue-skull')[0], jaw = named(animal.root, 'jaw-muscle-and-lip')[0];
        front(skull); front(jaw);
        if (id === 'albertosaurus') {
          assert.ok(Math.abs(box(skull).max.z - box(jaw).max.z) < 1e-6, 'the upper and lower terminal surfaces must meet the same closed-mouth end plane');
        } else {
          for (const [skin, name] of [[skull, id === 'edmontosaurus' ? 'broad-downturned-keratin-bill' : 'tapered-toothless-beak'], [jaw, 'mandibular-keratin-sheath']] as const) {
            const outer = front(named(animal.root, name)[0]);
            const probe = new THREE.Mesh(skin.geometry, material); probe.updateMatrixWorld(true);
            const inner = outer.ray.intersectObject(probe, false)[0];
            assert.ok(inner && inner.distance - outer.hit.distance > .0004, 'the keratin end cap must sit visibly outside the skin cap rather than share its depth');
          }
        }
      } finally { animal.dispose(); }
    }
  } finally { material.dispose(); }
});

test('native near, herd and far dispose shared skeletons once and leave caller textures alive', () => {
  const materials = createPaleoMaterials('edmontosaurus', 'near');
  let externalDisposals = 0;
  const external = new Set<THREE.Material | THREE.Texture>(Object.values(materials));
  for (const material of Object.values(materials)) for (const value of Object.values(material)) if (value instanceof THREE.Texture) external.add(value);
  external.forEach(resource => resource.addEventListener('dispose', () => externalDisposals++));
  for (const detail of details) {
    const animal = createPaleoCreature('edmontosaurus', { detail, materials });
    const watched = new Map<THREE.BufferGeometry | THREE.Texture, number>();
    const watch = (resource: THREE.BufferGeometry | THREE.Texture) => { if (!watched.has(resource)) { watched.set(resource, 0); resource.addEventListener('dispose', () => watched.set(resource, watched.get(resource)! + 1)); } };
    const skeletons = new Set<THREE.Skeleton>();
    for (const mesh of meshes(animal.root)) {
      watch(mesh.geometry);
      if (mesh instanceof THREE.SkinnedMesh && !skeletons.has(mesh.skeleton)) { skeletons.add(mesh.skeleton); mesh.skeleton.computeBoneTexture(); if (mesh.skeleton.boneTexture) watch(mesh.skeleton.boneTexture); }
    }
    animal.dispose(); animal.dispose();
    for (const count of watched.values()) assert.equal(count, 1);
  }
  assert.equal(externalDisposals, 0);
  disposePaleoMaterials(materials); assert.equal(externalDisposals, external.size);
});
