import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, InstancedMesh, Matrix4, Vector3 } from 'three';
import { createCybertronForge514Rig } from './forgeAssembly514';

test('Optimus folded road clearance uses real transformed vertices at screenshot progress', () => {
  const rig = createCybertronForge514Rig(true, 0, 'optimus');
  const parent = new Group();
  parent.add(rig.root);
  const dt = 1 / 60;
  const dyn = { wheelSpinRad: 0, steerAngleRad: 0, walkPhaseRad: 0,
    walkAmplitude: 0, swordSlashPhase: 0, cannonRecoil: 0, elapsedSec: 0, dt };
  const instance = new Matrix4(), transform = new Matrix4(), point = new Vector3();
  function bruteForce() {
    parent.updateMatrixWorld(true);
    let floor = Infinity;
    rig.root.traverse(o => {
      if (!(o instanceof InstancedMesh)) return;
      const p = o.geometry.getAttribute('position');
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, instance);
        transform.multiplyMatrices(o.matrixWorld, instance);
        for (let j = 0; j < p.count; j++) {
          point.fromBufferAttribute(p, j).applyMatrix4(transform);
          floor = Math.min(floor, point.y);
        }
      }
    });
    return floor;
  }
  try {
    for (const progress of [.2, .38, .438, .460, .478, .49, .53, .65, .85]) {
      parent.position.y = 0;
      rig.update(progress, dyn);
      const base = rig.readConservedPartFloor();
      assert.ok(Number.isFinite(base), String(progress));
      if (progress === .478) assert.ok(Math.abs(base - bruteForce()) < 1e-6);
      const lift = Math.max(0, .006 - base);
      parent.position.y = lift;
      const floor = rig.readConservedPartFloor();
      assert.ok(floor >= -.000001, `floor=${floor}, progress=${progress}`);
      assert.ok(Math.abs(floor - base - lift) < 1e-6);
      assert.equal(rig.auditConservation().totalParts, 2480);
    }
  } finally {
    rig.dispose();
  }
});
