import * as THREE from 'three';
import type { CybertronForgeRig } from '../forge/forgeAssembly514';

/** A separate inspection copy. It never changes a blueprint, a part matrix or the physics state. */
export function createForgePartInspector(scene: THREE.Scene, rig: CybertronForgeRig) {
  const material = new THREE.MeshStandardMaterial({ color: '#91b8cb', roughness: .6, metalness: .3 });
  const proxy = new THREE.Mesh(new THREE.BufferGeometry(), material);
  let sourceGeometry: THREE.BufferGeometry | null = null;
  const box = new THREE.Box3();
  const outline = new THREE.Box3Helper(box, 0x67e8f9);
  proxy.name = 'IronInspectionPart';
  proxy.matrixAutoUpdate = false;
  proxy.visible = false;
  outline.visible = false;
  scene.add(proxy, outline);
  let selected: number | null = null;
  let isolated: number | null = null;
  let ownsHiddenRoot = false;
  const partMatrix = new THREE.Matrix4();
  const update = () => {
    const id = isolated ?? selected;
    const part = id === null ? null : rig.readInspectionPart(id, partMatrix);
    if (ownsHiddenRoot && isolated === null) { rig.root.visible = true; ownsHiddenRoot = false; }
    if (!part) { proxy.visible = false; outline.visible = false; return; }
    rig.root.updateWorldMatrix(true, false);
    if (sourceGeometry !== part.geometry) {
      proxy.geometry.dispose();
      proxy.geometry = part.geometry.clone();
      // The inspection copy has a normal material; instance stress attributes are not engineering evidence.
      proxy.geometry.deleteAttribute('aPartStress');
      sourceGeometry = part.geometry;
      const sourceMaterial = Array.isArray(part.material) ? part.material[0] : part.material;
      if ('color' in sourceMaterial && sourceMaterial.color instanceof THREE.Color) material.color.copy(sourceMaterial.color);
    }
    proxy.matrix.multiplyMatrices(rig.root.matrixWorld, partMatrix);
    proxy.matrixWorld.copy(proxy.matrix);
    if (!part.geometry.boundingBox) part.geometry.computeBoundingBox();
    box.copy(part.geometry.boundingBox!).applyMatrix4(proxy.matrix);
    outline.visible = selected !== null || isolated !== null;
    proxy.visible = isolated !== null;
    if (isolated !== null) { rig.root.visible = false; ownsHiddenRoot = true; }
  };
  const reset = () => {
    selected = isolated = null;
    proxy.visible = outline.visible = false;
    if (ownsHiddenRoot) rig.root.visible = true;
    ownsHiddenRoot = false;
  };
  return {
    select(id: number | null) {
      if (id !== null && !rig.readInspectionPart(id, partMatrix)) throw new Error('Part is absent from this character');
      selected = id; update();
    },
    isolate(id: number) {
      if (!rig.readInspectionPart(id, partMatrix)) throw new Error('Part is absent from this character');
      selected = isolated = id; update();
    },
    reset, update,
    snapshot: () => ({ selectedPartId: selected, isolatedPartId: isolated }),
    dispose() {
      reset(); scene.remove(proxy, outline);
      proxy.geometry.dispose(); material.dispose();
      outline.geometry.dispose();
      (outline.material as THREE.Material).dispose();
      sourceGeometry = null;
    },
  };
}
