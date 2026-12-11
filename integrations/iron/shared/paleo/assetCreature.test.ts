import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { adaptPaleoAsset } from './assetCreature';

/** A small authored skin, with independent left/right articulated legs and two
 * mesh instances sharing resources. It exercises the public GLTF adapter without
 * a network request, browser texture decoder or assumptions about our loft code. */
function fixture(animated = false) {
  const scene = new THREE.Group();
  scene.name = 'authored-scene';
  scene.position.set(1.2, -3, -.7);
  const pelvis = new THREE.Bone(); pelvis.name = 'pelvis'; scene.add(pelvis);
  const bones = [pelvis];
  const legs: THREE.Bone[] = [];
  for (const [suffix, x] of [['L', -.35], ['R', .35]] as const) {
    const thigh = new THREE.Bone(); thigh.name = `thigh${suffix}`; thigh.position.set(x, 2, 0); pelvis.add(thigh);
    const shin = new THREE.Bone(); shin.name = `shin${suffix}`; shin.position.set(0, -.8, .25); thigh.add(shin);
    const foot = new THREE.Bone(); foot.name = `foot${suffix}`; foot.position.set(0, -.8, -.25); shin.add(foot);
    bones.push(thigh, shin, foot); legs.push(thigh, shin, foot);
  }
  const position = [0, 2.2, 0, .2, 2.2, 0, 0, 2.4, .2, -.5, 0, 0, -.2, 0, .2, -.35, .15, .2, .2, 0, 0, .5, 0, .2, .35, .15, .2];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setIndex([0, 1, 2, 3, 4, 5, 6, 7, 8]);
  geometry.computeVertexNormals();
  geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 3, 0, 0, 0, 3, 0, 0, 0, 6, 0, 0, 0, 6, 0, 0, 0, 6, 0, 0, 0], 4));
  geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(Array.from({ length: 9 }, () => [1, 0, 0, 0]).flat(), 4));
  const released = { geometry: 0, material: 0, baseTexture: 0, normalTexture: 0, image: 0, boneTexture: 0 };
  const sharedImage = { width: 2, height: 2, close: () => { released.image++; } };
  const baseTexture = new THREE.Texture(); baseTexture.image = sharedImage;
  const normalTexture = new THREE.Texture(); normalTexture.image = sharedImage;
  const material = new THREE.MeshStandardMaterial({ map: baseTexture, normalMap: normalTexture, roughness: .8 });
  const skeleton = new THREE.Skeleton(bones);
  const meshes = [new THREE.SkinnedMesh(geometry, material), new THREE.SkinnedMesh(geometry, material)];
  for (const [i, mesh] of meshes.entries()) { mesh.name = `authored-skin-${i}`; scene.add(mesh); }
  scene.updateMatrixWorld(true);
  for (const mesh of meshes) mesh.bind(skeleton);
  skeleton.computeBoneTexture();
  geometry.addEventListener('dispose', () => released.geometry++);
  material.addEventListener('dispose', () => released.material++);
  baseTexture.addEventListener('dispose', () => released.baseTexture++);
  normalTexture.addEventListener('dispose', () => released.normalTexture++);
  skeleton.boneTexture!.addEventListener('dispose', () => released.boneTexture++);
  // A genuine partial clip: the pelvis is animated, while leg rotations are
  // intentionally absent, as can occur in externally authored idle animation.
  const animations = animated ? [new THREE.AnimationClip('Idle', 1, [
    new THREE.QuaternionKeyframeTrack('pelvis.quaternion', [0, .5, 1], [0, 0, 0, 1, 0, Math.sin(.02), 0, Math.cos(.02), 0, 0, 0, 1]),
  ])] : [];
  return { scene, animations, legs, meshes, released };
}

function preciseBounds(object: THREE.Object3D) {
  object.updateWorldMatrix(true, true);
  // WebGLRenderer calls updateMatrixWorld; SkinnedMesh overrides that method
  // to refresh attached bind inverses when the host transform changes.
  object.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(object, true);
}

test('asset adapter grounds the real skin and initializes nonempty cached bounds', () => {
  const source = fixture();
  const asset = adaptPaleoAsset('tyrannosaurus', source);
  try {
    assert.equal(source.scene.parent, asset.root, 'adapter takes ownership of the supplied scene');
    const exact = preciseBounds(asset.root);
    assert.ok(!exact.isEmpty());
    assert.ok(Math.abs(exact.min.y) < 1e-6, `actual skin floats or penetrates: ${exact.min.y}`);
    const cached = new THREE.Box3().setFromObject(asset.root);
    assert.ok(cached.min.distanceTo(exact.min) < 1e-6 && cached.max.distanceTo(exact.max) < 1e-6, 'cached bounds must match skin after grounding');
    for (const mesh of source.meshes) {
      assert.ok(mesh.boundingBox && !mesh.boundingBox.isEmpty());
      assert.ok(mesh.boundingSphere && Number.isFinite(mesh.boundingSphere.radius) && mesh.boundingSphere.radius > 0);
    }
    const host = new THREE.Group(); host.position.set(8, 4, -3); host.rotation.y = .6; host.scale.setScalar(.25); host.add(asset.root);
    const transformed = preciseBounds(host);
    assert.ok(Math.abs(transformed.min.y - 4) < 1e-6, 'host translation must not be applied twice to the skin');
    assert.ok(Math.abs(transformed.getSize(new THREE.Vector3()).y - exact.getSize(new THREE.Vector3()).y * .25) < 1e-6, 'host scale must be applied once');
  } finally { asset.dispose(); }
});

test('asset disposal releases its own shared resources and source image exactly once', () => {
  const first = fixture(), second = fixture();
  const a = adaptPaleoAsset('tyrannosaurus', first), b = adaptPaleoAsset('tyrannosaurus', second);
  try {
    a.dispose(); a.dispose(); a.update(10, 1, { speed: 2 });
    assert.deepEqual(first.released, { geometry: 1, material: 1, baseTexture: 1, normalTexture: 1, image: 1, boneTexture: 1 });
    assert.deepEqual(second.released, { geometry: 0, material: 0, baseTexture: 0, normalTexture: 0, image: 0, boneTexture: 0 }, 'disposing one independently loaded asset must not release the other');
    assert.equal(a.root.children.length, 0);
    assert.ok(!preciseBounds(b.root).isEmpty());
  } finally { a.dispose(); b.dispose(); }
});

for (const animated of [false, true]) {
  test(`synthetic gait is finite and restores leg pose when stopped (${animated ? 'partial idle tracks' : 'no clip'})`, () => {
    const source = fixture(animated);
    const asset = adaptPaleoAsset('tyrannosaurus', source);
    try {
      const rest = source.legs.map(bone => bone.quaternion.clone());
      let moved = false;
      for (let i = 1; i <= 24; i++) {
        asset.update(i * .037, .037, { speed: 2 });
        asset.root.updateWorldMatrix(true, true);
        for (const [j, bone] of source.legs.entries()) {
          assert.ok(bone.quaternion.toArray().every(Number.isFinite), `non-finite rotation in ${bone.name}`);
          assert.ok(Math.abs(bone.quaternion.length() - 1) < 1e-6, `non-unit rotation in ${bone.name}`);
          moved ||= bone.quaternion.angleTo(rest[j]) > 1e-3;
        }
        for (const mesh of source.meshes) {
          for (let j = 0; j < mesh.geometry.getAttribute('position').count; j++) {
            assert.ok(mesh.getVertexPosition(j, new THREE.Vector3()).toArray().every(Number.isFinite), 'gait must leave a finite deforming skin');
          }
        }
      }
      assert.ok(moved, 'test must exercise a moving leg, not only an idle branch');
      asset.update(2, .037, { speed: 0 });
      for (const [j, bone] of source.legs.entries()) {
        assert.ok(bone.quaternion.angleTo(rest[j]) < 1e-6, `${bone.name} retains synthetic gait after stopping`);
      }
      asset.update(3, .037, { speed: 0 });
      for (const [j, bone] of source.legs.entries()) assert.ok(bone.quaternion.angleTo(rest[j]) < 1e-6, 'idle updates must not reintroduce synthetic pose');
    } finally { asset.dispose(); }
  });
}
