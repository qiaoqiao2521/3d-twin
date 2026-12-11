import * as THREE from 'three';
import { createPaleoCreature, type PaleoCreature, type PaleoDetail, type PaleoOptions, type PaleoPose } from './creature';
import type { PaleoMaterials } from './materials';
import type { PaleoSpeciesId } from './species';

/** Rendering policy, not paleobiological distances. Distances are measured in
 * reference body lengths at a 50-degree vertical field of view. Binocular zoom
 * therefore requests useful detail without moving an animal or its hit proxy. */
export const PALEO_LOD_POLICY = Object.freeze({ near: 2.5, far: 8, hysteresis: 0.15, referenceFov: 50 });

export interface PaleoLodOptions extends Omit<PaleoOptions, 'detail' | 'materials'> {
  materialsForDetail?: (detail: PaleoDetail) => PaleoMaterials;
  castShadow?: boolean;
}

export interface PaleoLodCreature extends PaleoCreature {
  readonly detail: PaleoDetail;
  /** Unscaled reference; hosts may expose scaled bodyLength for their ecology. */
  readonly lodReferenceLength: number;
  readonly residentDetails: readonly PaleoDetail[];
  setDetail(detail: PaleoDetail, allowBuild?: boolean): boolean;
  syncPose(): void;
  releaseInactiveNear(): void;
}

function joints(creature: PaleoCreature): THREE.Object3D[] {
  return [creature.body, creature.neck1, creature.neck2, creature.head, creature.jaw,
    creature.tail1, creature.tail2, creature.tail3,
    ...[creature.hindL, creature.hindR, creature.foreL, creature.foreR]
      .flatMap(leg => [leg.hip, leg.knee, leg.ankle, leg.foot])];
}

/** The herd rig is the permanent animation controller. Applications keep their
 * original references, stride phase, foot probes and material wetness. A visual
 * replacement gets the current local transforms before it can become visible;
 * changing LOD never advances the preview animator or the host simulation. */
export function createPaleoLodCreature(species: PaleoSpeciesId, options: PaleoLodOptions = {}): PaleoLodCreature {
  const createLevel = (detail: PaleoDetail) => {
    const creature = createPaleoCreature(species, {
      detail, tint: options.tint, materials: options.materialsForDetail?.(detail),
    });
    creature.root.name = `paleo:${species}:${detail}`;
    creature.root.traverse(object => {
      if (object instanceof THREE.Mesh && options.castShadow !== undefined) object.castShadow = options.castShadow;
    });
    return creature;
  };
  const driver = createLevel('herd');
  const root = new THREE.Group();
  root.name = `paleo:${species}`;
  root.userData = { ...driver.root.userData, paleoDetail: 'herd' };
  root.scale.setScalar(options.scale ?? 1);
  root.add(driver.root);
  const levels = new Map<PaleoDetail, PaleoCreature>([['herd', driver]]);
  const driverJoints = joints(driver);
  const jointPairs = new Map<PaleoDetail, THREE.Object3D[]>();
  let detail: PaleoDetail = 'herd', disposed = false;

  function syncPose() {
    if (disposed || detail === 'herd') return;
    const target = levels.get(detail)!;
    const targetJoints = jointPairs.get(detail)!;
    for (let i = 0; i < driverJoints.length; i++) {
      const source = driverJoints[i], destination = targetJoints[i];
      destination.position.copy(source.position);
      destination.rotation.order = source.rotation.order;
      destination.quaternion.copy(source.quaternion);
      destination.scale.copy(source.scale);
    }
    // Earth changes roughness with rain. Keep individual tint/colour and wetness
    // coherent without sharing/disposal of the per-level normal textures.
    target.skinMaterial.roughness = driver.skinMaterial.roughness;
    target.skinMaterial.color.copy(driver.skinMaterial.color);
    target.skinMaterial.opacity = driver.skinMaterial.opacity;
  }

  function setDetail(next: PaleoDetail, allowBuild = true): boolean {
    if (disposed) return false;
    if (!['near', 'herd', 'far'].includes(next)) throw new Error(`Unsupported paleo LOD: ${String(next)}`);
    if (!levels.has(next)) {
      if (!allowBuild) return false;
      const level = createLevel(next);
      level.root.visible = false;
      root.add(level.root);
      levels.set(next, level);
      jointPairs.set(next, joints(level));
    }
    detail = next;
    syncPose();
    for (const [key, level] of levels) level.root.visible = key === next;
    root.userData.paleoDetail = next;
    return true;
  }

  function releaseInactiveNear() {
    if (disposed || detail === 'near') return;
    const near = levels.get('near');
    if (!near) return;
    near.dispose(); levels.delete('near'); jointPairs.delete('near');
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const creature of levels.values()) creature.dispose();
    levels.clear(); jointPairs.clear();
    root.clear(); root.removeFromParent();
  }

  return {
    ...driver, root,
    get detail() { return detail; },
    lodReferenceLength: driver.bodyLength,
    get residentDetails() { return [...levels.keys()]; },
    setDetail, syncPose, releaseInactiveNear, dispose,
    update(time: number, dt: number, pose: PaleoPose = {}) {
      if (disposed) return;
      driver.update(time, dt, pose); syncPose();
    },
  };
}

export function selectPaleoDetail(current: PaleoDetail, distanceInBodyLengths: number): PaleoDetail {
  if (!Number.isFinite(distanceInBodyLengths)) return current;
  const distance = Math.max(0, distanceInBodyLengths);
  const { near, far, hysteresis } = PALEO_LOD_POLICY;
  const nearLimit = current === 'near' ? near * (1 + hysteresis) : near;
  const farLimit = current === 'far' ? far * (1 - hysteresis) : far;
  if (distance <= nearLimit) return 'near';
  if (distance >= farLimit) return 'far';
  return 'herd';
}

export interface PaleoLodBudget {
  maxNear?: number;
  maxBuilds?: number;
}
export interface PaleoLodStats { near: number; herd: number; far: number; builds: number; pending: number }

const worldPosition = new THREE.Vector3(), worldScale = new THREE.Vector3(), cameraPosition = new THREE.Vector3();
const projection = new THREE.Matrix4(), frustum = new THREE.Frustum(), sphere = new THREE.Sphere();

/** Call once after the host's articulation and camera updates, before rendering.
 * At most one new visual is built per frame by default. Near visuals are bounded
 * and released after demotion; herd controls and small far visuals are retained.
 * The array is never reordered, so agent/target/footprint identities stay intact. */
export function updatePaleoLods(
  creatures: readonly PaleoLodCreature[], camera: THREE.PerspectiveCamera, budget: PaleoLodBudget = {},
): PaleoLodStats {
  const maxNear = Math.max(0, Math.floor(budget.maxNear ?? 3));
  const maxBuilds = Math.max(0, Math.floor(budget.maxBuilds ?? 1));
  camera.updateWorldMatrix(true, false);
  camera.getWorldPosition(cameraPosition);
  projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  frustum.setFromProjectionMatrix(projection);
  const fovFactor = Math.tan(THREE.MathUtils.degToRad(camera.getEffectiveFOV() / 2)) /
    Math.tan(THREE.MathUtils.degToRad(PALEO_LOD_POLICY.referenceFov / 2));
  const candidates = creatures.map((creature, index) => {
    creature.root.getWorldPosition(worldPosition);
    creature.root.getWorldScale(worldScale);
    const scale = Math.max(Math.abs(worldScale.x), Math.abs(worldScale.y), Math.abs(worldScale.z), 1e-6);
    const length = Math.max(1e-6, creature.lodReferenceLength * scale);
    const distance = worldPosition.distanceTo(cameraPosition) * fovFactor / length;
    const requested = selectPaleoDetail(creature.detail, distance);
    sphere.center.copy(worldPosition); sphere.radius = length * .8;
    const inView = frustum.intersectsSphere(sphere);
    return { creature, index, distance, requested, inView };
  });
  // Retain a modest preference for an already visible near rig when neighbours
  // exchange ranks, independent of the distance-boundary hysteresis above.
  const order = [...candidates].sort((a, b) => {
    const score = (entry: typeof a) => entry.distance * (entry.creature.detail === 'near' ? .9 : 1);
    return score(a) - score(b) || a.index - b.index;
  });
  const nearSet = new Set(order.filter(entry => entry.inView && entry.requested === 'near')
    .slice(0, maxNear).map(entry => entry.creature));
  const stats: PaleoLodStats = { near: 0, herd: 0, far: 0, builds: 0, pending: 0 };
  for (const entry of order) {
    const creature = entry.creature;
    let desired = entry.requested;
    if (desired === 'near' && !nearSet.has(creature)) desired = 'herd';
    // Always demote an excess near visual immediately, even if construction of
    // its far replacement must wait until a later frame.
    if (creature.detail === 'near' && !nearSet.has(creature)) creature.setDetail('herd', false);
    const needsBuild = !creature.residentDetails.includes(desired);
    if (creature.setDetail(desired, !needsBuild || stats.builds < maxBuilds)) {
      if (needsBuild) stats.builds++;
    } else stats.pending++;
    creature.syncPose();
    creature.releaseInactiveNear();
    stats[creature.detail]++;
  }
  return stats;
}
