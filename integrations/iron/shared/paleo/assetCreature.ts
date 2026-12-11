import * as THREE from 'three';
import type { GLTF } from 'three/addons/loaders/GLTFLoader.js';
import type { PaleoCreature, PaleoPose } from './creature';
import type { PaleoSpeciesId } from './species';

export type PaleoVisualCreature = Pick<PaleoCreature, 'root' | 'update' | 'dispose'>;
export interface PaleoAssetCredit {
  title: string; creator: string; sourceUrl: string; url: string;
  limitation: string; preparation: string;
}
export const PALEO_ASSET_LICENSE = 'https://creativecommons.org/licenses/by/4.0/';
export const PALEO_ASSET_PREPARATION = 'https://github.com/SubashRandika/paleo-sphere/blob/main/docs/asset-research.md';

// Same files and credit records are shipped in both repositories. These are
// authored artistic reconstructions, not fossil scans or a claim of certainty.
export const PALEO_ASSETS: Partial<Record<PaleoSpeciesId, PaleoAssetCredit>> = {
  tyrannosaurus: {
    title: 'Tyrant King - Tyrannosaurus', creator: 'Marcel Schanz',
    sourceUrl: 'https://sketchfab.com/3d-models/tyrant-king-tyrannosaurus-6465a297fa784598adc49f6e0042d449',
    url: new URL('./assets/tyrannosaurus.glb', import.meta.url).href,
    limitation: '原作是 2017 年的艺术复原，张口造型没有完整唇部软组织；不能据此认定闭口时牙齿外露。鳞片细节、配色与步态也不是化石实测。',
    preparation: 'Paleo Sphere 将原作缩放为约 12 米，转换材质、压缩纹理与几何，并添加骨骼和待机动画。',
  },
  dilophosaurus: {
    title: 'Dilophosaurus', creator: 'Marcel Schanz',
    sourceUrl: 'https://sketchfab.com/3d-models/dilophosaurus-d09b3aa874db4e1cbf29a14797ca351f',
    url: new URL('./assets/dilophosaurus.glb', import.meta.url).href,
    limitation: '保留双冠，不添加电影中的颈伞与喷毒。皮肤、颜色和完整软组织仍是艺术复原，不能当作化石记录。',
    preparation: 'Paleo Sphere 调整朝向与 7 米参考长度，转换材质、压缩纹理与几何，并添加骨骼和待机动画。',
  },
  brachiosaurus: {
    title: 'Brachiosaurus realistic', creator: 'Nazar Striletskyj',
    sourceUrl: 'https://sketchfab.com/3d-models/brachiosaurus-realistic-0846c18d1b0e4fdfba4e9c528ae5ecac',
    url: new URL('./assets/brachiosaurus.glb', import.meta.url).href,
    limitation: '完整颈部与头形参考了化石更丰富的近亲长颈巨龙；腕龙正模没有保存完整头颈，不能把此模型当成唯一确定复原。',
    preparation: 'Paleo Sphere 按沿脊柱约 22 米准备，合并简化网格、压缩纹理与几何，并添加骨骼和待机动画。',
  },
  stegosaurus: {
    title: 'Stegosaurus', creator: 'PAndras',
    sourceUrl: 'https://sketchfab.com/3d-models/stegosaurus-b2545ed6031e49939b823b1c8435989e',
    url: new URL('./assets/stegosaurus.glb', import.meta.url).href,
    limitation: '背板外形与尾刺有化石依据，背板颜色、皮肤纹理与活动中的软组织变化属于复原设计。',
    preparation: 'Paleo Sphere 将原作缩放为约 9 米，修正非金属材质、压缩纹理与几何，并添加骨骼和待机动画。',
  },
};

function freeScene(scene: THREE.Object3D) {
  const geometries = new Set<THREE.BufferGeometry>(), materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>(), skeletons = new Set<THREE.Skeleton>();
  const bitmaps = new Set<{ close: () => void }>();
  scene.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    geometries.add(object.geometry);
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
      materials.add(material);
      for (const value of Object.values(material)) if (value instanceof THREE.Texture) textures.add(value);
    }
    if (object instanceof THREE.SkinnedMesh) skeletons.add(object.skeleton);
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
  for (const texture of textures) {
    // GLTFLoader may decode WebP eyes with ImageBitmapLoader.
    const bitmap = texture.image as { close?: () => void } | undefined;
    if (typeof bitmap?.close === 'function') bitmaps.add(bitmap as { close: () => void });
    texture.dispose();
  }
  for (const bitmap of bitmaps) bitmap.close();
  for (const skeleton of skeletons) skeleton.dispose();
}

function refreshBounds(scene: THREE.Object3D) {
  scene.updateMatrixWorld(true);
  scene.traverse(object => {
    if (object instanceof THREE.SkinnedMesh) { object.computeBoundingBox(); object.computeBoundingSphere(); }
  });
}

/** Two-link leg targets keep the authored skin continuous. This is a modest
 * synthetic gait demonstration, not a fossil-derived locomotion simulation. */
function makeGait(root: THREE.Group, scene: THREE.Group) {
  const legs: { upper: THREE.Bone; lower: THREE.Bone; foot: THREE.Bone; rest: THREE.Vector3; phase: number }[] = [];
  const bone = (name: string) => scene.getObjectByName(name) as THREE.Bone | undefined;
  root.updateMatrixWorld(true);
  for (const [upperName, lowerName, footName, phase] of [
    ['thighL', 'shinL', 'footL', 0], ['thighR', 'shinR', 'footR', Math.PI],
    ['upperarmL', 'forearmL', 'handL', Math.PI], ['upperarmR', 'forearmR', 'handR', 0],
  ] as const) {
    const upper = bone(upperName), lower = bone(lowerName), foot = bone(footName);
    if (!upper?.isBone || !lower?.isBone || !foot?.isBone) continue;
    const rest = root.worldToLocal(foot.getWorldPosition(new THREE.Vector3()));
    // Short theropod hands must not be turned into weight-bearing forelegs.
    const hip = root.worldToLocal(upper.getWorldPosition(new THREE.Vector3()));
    if (upperName.startsWith('upperarm') && rest.y > hip.y * .5) continue;
    legs.push({ upper, lower, foot, rest, phase });
  }
  const h = new THREE.Vector3(), k = new THREE.Vector3(), a = new THREE.Vector3();
  const axis = new THREE.Vector3(), bend = new THREE.Vector3(), target = new THREE.Vector3(), knee = new THREE.Vector3();
  const from = new THREE.Vector3(), to = new THREE.Vector3();
  const parentQ = new THREE.Quaternion(), worldQ = new THREE.Quaternion(), deltaQ = new THREE.Quaternion(), footQ = new THREE.Quaternion();
  const beforeGait = new Map<THREE.Bone, THREE.Quaternion>();
  function turn(b: THREE.Bone, child: THREE.Bone, destination: THREE.Vector3) {
    const start = b.getWorldPosition(from);
    child.getWorldPosition(to).sub(start).normalize();
    const desired = destination.clone().sub(start).normalize();
    deltaQ.setFromUnitVectors(to, desired);
    b.getWorldQuaternion(worldQ).premultiply(deltaQ);
    b.parent!.getWorldQuaternion(parentQ).invert();
    b.quaternion.copy(parentQ.multiply(worldQ)); b.updateWorldMatrix(false, true);
  }
  const apply = (time: number, speed: number) => {
    if (speed < .015 || legs.length < 2) return;
    root.updateWorldMatrix(true, true);
    const stride = Math.min(.7, Math.max(.12, speed * .3));
    const frequency = Math.min(2.6, .8 + speed * .45);
    for (const leg of legs) {
      for (const b of [leg.upper, leg.lower, leg.foot]) beforeGait.set(b, b.quaternion.clone());
      leg.upper.getWorldPosition(h); leg.lower.getWorldPosition(k); leg.foot.getWorldPosition(a);
      leg.foot.getWorldQuaternion(footQ);
      const l1 = h.distanceTo(k), l2 = k.distanceTo(a);
      const phase = time * frequency * Math.PI * 2 + leg.phase;
      target.copy(leg.rest); target.z += Math.cos(phase) * stride;
      target.y += Math.max(0, Math.sin(phase)) * stride * .24;
      root.localToWorld(target);
      axis.copy(target).sub(h);
      const distance = THREE.MathUtils.clamp(axis.length(), Math.abs(l1 - l2) + .001, (l1 + l2) * .995);
      axis.normalize(); target.copy(h).addScaledVector(axis, distance);
      bend.copy(k).sub(h).addScaledVector(axis, -k.clone().sub(h).dot(axis)).normalize();
      const along = (l1 * l1 - l2 * l2 + distance * distance) / (2 * distance);
      knee.copy(h).addScaledVector(axis, along).addScaledVector(bend, Math.sqrt(Math.max(0, l1 * l1 - along * along)));
      turn(leg.upper, leg.lower, knee); turn(leg.lower, leg.foot, target);
      leg.foot.parent!.getWorldQuaternion(parentQ).invert();
      leg.foot.quaternion.copy(parentQ.multiply(footQ)); leg.foot.updateWorldMatrix(false, true);
    }
  };
  return { apply, restore() {
    for (const [b, quaternion] of beforeGait) b.quaternion.copy(quaternion);
    beforeGait.clear();
  } };
}

/** Public separately from network loading so lifecycle and posed bounds can be
 * checked without a browser. The supplied scene is exclusively owned here. */
export function adaptPaleoAsset(species: PaleoSpeciesId, gltf: Pick<GLTF, 'scene' | 'animations'>): PaleoVisualCreature {
  const credit = PALEO_ASSETS[species];
  const root = new THREE.Group(); root.name = `paleo-asset:${species}`;
  root.userData = { species, assetId: species, source: credit?.sourceUrl, credit: credit?.creator, units: 'metres', forward: '+Z' };
  root.add(gltf.scene);
  gltf.scene.traverse(object => {
    if (!(object instanceof THREE.Mesh)) return;
    object.castShadow = object.receiveShadow = true;
    // Animated limbs move outside the initial bind-pose box. At most one close
    // model is displayed; avoid per-frame CPU scans of all skinned vertices.
    if (object instanceof THREE.SkinnedMesh) object.frustumCulled = false;
    for (const mat of Array.isArray(object.material) ? object.material : [object.material]) {
      if (mat instanceof THREE.MeshStandardMaterial) { mat.metalness = 0; mat.envMapIntensity = .5; }
    }
  });
  const mixer = new THREE.AnimationMixer(gltf.scene);
  const idle = gltf.animations.find(clip => clip.name.toLowerCase().includes('idle')) ?? gltf.animations[0];
  if (idle) { mixer.clipAction(idle).play(); mixer.update(0); }
  refreshBounds(root);
  const bounds = new THREE.Box3().setFromObject(root);
  gltf.scene.position.y -= bounds.min.y;
  refreshBounds(root);
  const gait = makeGait(root, gltf.scene);
  let disposed = false;
  return {
    root,
    update(time: number, dt: number, pose: PaleoPose = {}) {
      if (disposed) return;
      gait.restore();
      mixer.update(Math.max(0, Math.min(dt, .1)));
      gait.apply(time, Math.max(0, pose.speed ?? 0));
    },
    dispose() {
      if (disposed) return; disposed = true;
      mixer.stopAllAction(); mixer.uncacheRoot(gltf.scene);
      freeScene(gltf.scene); root.removeFromParent(); root.clear();
    },
  };
}

/** Renderer support selects a native texture format. Everything, including
 * the transcoder, is bundled locally; no runtime third-party/CDN request. */
export async function loadPaleoAssetCreature(species: PaleoSpeciesId, renderer: THREE.WebGLRenderer): Promise<PaleoVisualCreature | null> {
  const credit = PALEO_ASSETS[species];
  if (!credit) return null;
  const [{ GLTFLoader }, { KTX2Loader }, { MeshoptDecoder }, { js, wasm }] = await Promise.all([
    import('three/addons/loaders/GLTFLoader.js'), import('three/addons/loaders/KTX2Loader.js'),
    import('three/addons/libs/meshopt_decoder.module.js'),
    import('./transcoderUrls'),
  ]);
  const manager = new THREE.LoadingManager();
  manager.setURLModifier(url => url.endsWith('basis_transcoder.js') ? js : url.endsWith('basis_transcoder.wasm') ? wasm : url);
  const ktx = new KTX2Loader(manager).setTranscoderPath('paleo-basis/').setWorkerLimit(2).detectSupport(renderer);
  const loader = new GLTFLoader(manager).setKTX2Loader(ktx).setMeshoptDecoder(MeshoptDecoder);
  try {
    const gltf = await loader.loadAsync(credit.url);
    try { return adaptPaleoAsset(species, gltf); }
    catch (error) { freeScene(gltf.scene); throw error; }
  } finally { ktx.dispose(); }
}
