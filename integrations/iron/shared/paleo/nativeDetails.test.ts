import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { createPaleoCreature } from './creature';
import { createPaleoMaterials, disposePaleoMaterials } from './materials';

test('native hadrosaur has three broad hind hooves and a separate compact supporting manus', () => {
  const animal = createPaleoCreature('edmontosaurus', { detail: 'near' });
  try {
    for (const leg of [animal.hindL, animal.hindR]) {
      const hoof = leg.foot.getObjectByName('three-wedge-shaped-hind-hooves') as THREE.Mesh;
      assert.ok(hoof?.isMesh); assert.equal(hoof.userData.hoofCount, 3);
      assert.ok(leg.foot.getObjectByName('three-toed-hind-foot-with-heel-pad'));
      assert.equal(leg.foot.getObjectByName('keratin-claw'), undefined);
      hoof.geometry.computeBoundingBox();
      const span = hoof.geometry.boundingBox!.getSize(new THREE.Vector3());
      assert.ok(span.x > span.y * 3, 'three broad pads need a real flat supporting width');
    }
    for (const leg of [animal.foreL, animal.foreR]) {
      assert.ok(leg.foot.getObjectByName('compact-hadrosaur-manus'));
      assert.equal(leg.foot.getObjectByName('three-wedge-shaped-hind-hooves'), undefined, 'front and hind feet must not share one visible template');
    }
    const crest = animal.root.getObjectByName('continuous-fleshy-ridge-and-interlocking-tail-scales');
    assert.ok(crest instanceof THREE.SkinnedMesh);
    const before = crest.getVertexPosition(0, new THREE.Vector3());
    animal.tail3.rotation.y = .3; animal.root.updateMatrixWorld(true);
    assert.ok(crest.getVertexPosition(0, new THREE.Vector3()).distanceTo(before) > .01, 'tail ridge must travel with the tail, not float above it');
  } finally { animal.dispose(); }
});

test('ornithomimid short plumage deforms with its neck and remains a bounded number of draws', () => {
  const animal = createPaleoCreature('struthiomimus', { detail: 'herd' });
  try {
    const plumage = animal.root.getObjectByName('batched-short-contour-plumage');
    assert.ok(plumage instanceof THREE.SkinnedMesh);
    const indices = plumage.geometry.getAttribute('skinIndex'), weights = plumage.geometry.getAttribute('skinWeight');
    let sample = -1;
    for (let i = 0; i < indices.count; i++) if (indices.getX(i) >= 5 && weights.getX(i) > .5) { sample = i; break; }
    assert.ok(sample >= 0, 'short feather mantle must include the upper neck');
    const rest = plumage.getVertexPosition(sample, new THREE.Vector3());
    animal.neck1.rotation.y = .32; animal.root.updateMatrixWorld(true);
    assert.ok(plumage.getVertexPosition(sample, new THREE.Vector3()).distanceTo(rest) > .02);
    let featherMeshes = 0;
    animal.root.traverse(object => { if (object instanceof THREE.Mesh && /plumage|feather-fringe/.test(object.name)) featherMeshes++; });
    assert.equal(featherMeshes, 3, 'a body mantle and two forearm fringes replace per-feather draws');
    assert.equal(animal.root.getObjectByName('tail-feather-interpretation'), undefined, 'do not copy the dromaeosaur tail fan into the ornithomimid');
  } finally { animal.dispose(); }
});

test('native herd geometry stays within the island detail budget', () => {
  for (const species of ['edmontosaurus', 'struthiomimus', 'albertosaurus'] as const) {
    const animal = createPaleoCreature(species, { detail: 'herd' });
    try {
      let draws = 0, triangles = 0;
      animal.root.traverse(object => {
        if (!(object instanceof THREE.Mesh)) return;
        draws++;
        triangles += (object.geometry.index?.count ?? object.geometry.getAttribute('position').count) / 3;
      });
      assert.ok(draws <= 50, `${species}: ${draws} mesh draws exceed the per-animal budget`);
      assert.ok(triangles <= 25000, `${species}: ${triangles} triangles exceed the herd budget`);
    } finally { animal.dispose(); }
  }
});

test('native extra skin and plumage dispose once without releasing the surviving herd maps', () => {
  for (const species of ['edmontosaurus', 'struthiomimus', 'albertosaurus'] as const) {
    const materials = createPaleoMaterials(species, 'herd');
    const a = createPaleoCreature(species, { detail: 'herd', materials });
    const b = createPaleoCreature(species, { detail: 'herd', materials });
    const owned = new Map<THREE.BufferGeometry | THREE.Material | THREE.Texture, number>();
    const external = new Set<THREE.Material>(Object.values(materials));
    const skeletons = new Set<THREE.Skeleton>();
    const watch = (r: THREE.BufferGeometry | THREE.Material | THREE.Texture) => {
      if (owned.has(r)) return;
      owned.set(r, 0); r.addEventListener('dispose', () => owned.set(r, owned.get(r)! + 1));
    };
    let sharedTextureDisposals = 0;
    materials.skin.normalMap!.addEventListener('dispose', () => sharedTextureDisposals++);
    a.root.traverse(o => {
      if (!(o instanceof THREE.Mesh)) return;
      watch(o.geometry);
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (!external.has(m)) watch(m);
      if (o instanceof THREE.SkinnedMesh) skeletons.add(o.skeleton);
    });
    for (const skeleton of skeletons) { skeleton.computeBoneTexture(); watch(skeleton.boneTexture!); }
    a.dispose(); a.dispose();
    for (const [resource, count] of owned) assert.equal(count, 1, `${species}: ${resource.type} disposal count`);
    assert.equal(sharedTextureDisposals, 0);
    b.update(1, 1 / 60, { speed: .8 }); b.dispose();
    assert.equal(sharedTextureDisposals, 0);
    disposePaleoMaterials(materials); assert.equal(sharedTextureDisposals, 1);
  }
});
