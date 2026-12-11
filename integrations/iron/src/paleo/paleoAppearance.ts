import * as THREE from 'three';
import { createPaleoCreature } from '../../shared/paleo/creature';
import type { PaleoSpeciesId } from '../../shared/paleo/species';
import { paleoSpeciesForCharacter, shouldShowPaleoAppearance, type PaleoAppearanceState } from './paleoIntegration';

type Creature = Pick<ReturnType<typeof createPaleoCreature>, 'root' | 'update' | 'dispose'>;
type CreatureFactory = (...args: Parameters<typeof createPaleoCreature>) => Creature;
type AssetLoader = (species: PaleoSpeciesId) => Promise<Creature | null>;
type Frame = Omit<PaleoAppearanceState, 'supported'> & {
  characterId: string;
  time: number;
  dt: number;
  speed: number;
  airborneHeight?: number;
};

/** Bounds in source-root coordinates, including live instances and posed skin. */
export function localModelBounds(root: THREE.Object3D): THREE.Box3 {
  root.updateWorldMatrix(true, false);
  // SkinnedMesh refreshes its attached bind inverse in updateMatrixWorld.
  root.updateMatrixWorld(true);
  const inverseRoot = root.matrixWorld.clone().invert();
  const result = new THREE.Box3();
  const matrix = new THREE.Matrix4();
  const local = new THREE.Matrix4();
  const box = new THREE.Box3();
  root.traverse(node => {
    if (!(node instanceof THREE.Mesh)) return;
    const geometry = node.geometry;
    if (node instanceof THREE.SkinnedMesh) node.computeBoundingBox();
    else if (!geometry.boundingBox) geometry.computeBoundingBox();
    const nodeBounds = node instanceof THREE.SkinnedMesh ? node.boundingBox : geometry.boundingBox;
    if (!nodeBounds || nodeBounds.isEmpty()) return;
    local.multiplyMatrices(inverseRoot, node.matrixWorld);
    if (node instanceof THREE.InstancedMesh) {
      for (let i = 0; i < node.count; i++) {
        node.getMatrixAt(i, matrix);
        matrix.premultiply(local);
        box.copy(nodeBounds).applyMatrix4(matrix);
        result.union(box);
      }
    } else {
      box.copy(nodeBounds).applyMatrix4(local);
      result.union(box);
    }
  });
  return result;
}

/** Cosmetic ownership is explicit. This never mutates source part matrices, collision
 * shapes, action timing or deformation paths, and it owns no input/render loop. */
export function createPaleoAppearanceController(
  actorAnchor: THREE.Object3D,
  mechanicalRoot: THREE.Object3D,
  factory: CreatureFactory = createPaleoCreature,
  loadAsset?: AssetLoader,
) {
  let creature: Creature | null = null;
  let species: PaleoSpeciesId | undefined;
  let ownsHiddenRoot = false;
  let groundOffset = 0;
  let referenceSpan = 0;
  let generation = 0;
  let disposed = false;
  let lastFrame: Frame | null = null;
  const size = new THREE.Vector3();
  const restoreMechanical = () => {
    if (ownsHiddenRoot) mechanicalRoot.visible = true;
    ownsHiddenRoot = false;
    if (creature) creature.root.visible = false;
  };
  const release = () => {
    generation++;
    restoreMechanical();
    if (creature) { actorAnchor.remove(creature.root); creature.dispose(); }
    creature = null; species = undefined;
  };
  const fitCreature = (animal: Creature) => {
    const bounds = localModelBounds(animal.root);
    const span = bounds.isEmpty() ? 0 : Math.max(...bounds.getSize(size).toArray());
    const scale = referenceSpan > 0 && span > 0 ? THREE.MathUtils.clamp(referenceSpan / span, .08, 25) : 1;
    animal.root.scale.setScalar(scale);
    groundOffset = bounds.isEmpty() ? .025 : .025 - bounds.min.y * scale;
    const airborne = species === 'pteranodon' ? Math.max(0, lastFrame?.airborneHeight ?? 0) : 0;
    animal.root.position.set(0, groundOffset + airborne, 0);
    animal.root.name = `PaleoAppearance:${species}`;
  };
  const requestAsset = (id: PaleoSpeciesId) => {
    if (!loadAsset) return;
    const token = generation;
    Promise.resolve().then(() => loadAsset(id)).then(asset => {
      if (!asset) return;
      if (disposed || token !== generation || species !== id || !creature) {
        asset.dispose(); return;
      }
      const previous = creature;
      fitCreature(asset);
      asset.root.visible = ownsHiddenRoot;
      actorAnchor.add(asset.root);
      creature = asset;
      actorAnchor.remove(previous.root);
      previous.dispose();
    }).catch(() => {
      // An optional licensed asset may fail to decode or load. Keep the working
      // procedural reconstruction and never disturb the mechanical source.
    });
  };
  return {
    get active() { return ownsHiddenRoot; },
    get assetId(): string | null {
      const id = creature?.root.userData.assetId;
      return typeof id === 'string' ? id : null;
    },
    update(frame: Frame) {
      if (disposed) return false;
      lastFrame = frame;
      const next = paleoSpeciesForCharacter(frame.characterId);
      if (!frame.requested || !next || next !== species) release();
      if (!shouldShowPaleoAppearance({ ...frame, supported: !!next })) {
        restoreMechanical(); return false;
      }
      if (!creature) {
        creature = factory(next!, { detail: 'near' });
        species = next;
        const sourceBounds = localModelBounds(mechanicalRoot);
        referenceSpan = sourceBounds.isEmpty() ? 0 : Math.max(...sourceBounds.getSize(size).toArray());
        fitCreature(creature);
        actorAnchor.add(creature.root);
        requestAsset(next!);
      }
      const airborne = next === 'pteranodon' ? Math.max(0, frame.airborneHeight ?? 0) : 0;
      creature.root.position.set(0, groundOffset + airborne, 0);
      // Model dimensions differ from the fictional robot: convert world travel to its
      // local gait speed while retaining the real actor heading and position.
      creature.update(frame.time, frame.dt, {
        speed: Math.max(0, frame.speed) / creature.root.scale.x,
        alertness: 0.12,
        jawOpen: 0,
      });
      creature.root.visible = true;
      if (!ownsHiddenRoot) {
        if (!mechanicalRoot.visible) { creature.root.visible = false; return false; }
        mechanicalRoot.visible = false; ownsHiddenRoot = true;
      }
      return true;
    },
    dispose() { disposed = true; release(); },
  };
}
