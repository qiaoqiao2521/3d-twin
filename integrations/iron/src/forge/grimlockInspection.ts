import { Matrix4, type BufferGeometry, type Object3D } from 'three';

/** Owns geometry copies and plain metadata, never a live mesh/material reference. */
export interface GrimlockInspectionPart {
  readonly id: number;
  readonly name: string;
  readonly geometryKey: string;
  readonly materialKey: string;
  readonly color: readonly [number, number, number];
  readonly matrix: readonly number[];
}
export interface GrimlockInspectionSnapshot {
  readonly parts: readonly GrimlockInspectionPart[];
  readonly geometry: ReadonlyMap<string, BufferGeometry>;
  /** Releases only the copied inspection geometry. */
  dispose(): void;
}

/** Match Three's local-to-world composition without requesting a scene update.
 * Taking an inspection snapshot must not move the character or write matrixWorld. */
export function readObjectWorld(object: Object3D): Matrix4 {
  const world = new Matrix4();
  const local = new Matrix4();
  for (let node: Object3D | null = object; node; node = node.parent) {
    if (!node.matrixWorldAutoUpdate) {
      world.premultiply(node.matrixWorld);
      break;
    }
    if (node.matrixAutoUpdate) local.compose(node.position, node.quaternion, node.scale);
    else local.copy(node.matrix);
    world.premultiply(local);
  }
  return world;
}
