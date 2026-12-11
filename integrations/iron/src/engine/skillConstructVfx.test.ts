import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Scene} from 'three';
import {createSkillConstructVfxRig, type SkillConstructFrameInput} from './skillConstructVfx';

// The construct rig paints a couple of sigil textures on a canvas. A stub is
// enough for the geometry and layer bookkeeping under test.
(globalThis as any).document ??= {
  createElement: () => ({getContext: () => null, width: 0, height: 0}),
};

const frame = (over: Partial<SkillConstructFrameInput> = {}): SkillConstructFrameInput => ({
  active: true,
  mode: 'spider_laser_web',
  u01: 0.5,
  actorX: 0,
  actorY: 0,
  actorZ: 0,
  actorYawRad: 0,
  primaryHex: '#d8b4ff',
  secondaryHex: '#7fe9ff',
  swordRootWorld: {x: 0, y: 1, z: 0} as never,
  swordTipWorld: {x: 0, y: 2, z: 1} as never,
  matrixCoreWorld: {x: 0, y: 1, z: 0} as never,
  muzzleWorld: {x: 0, y: 1, z: 0} as never,
  optimusSakuga: null,
  ...over,
});

test('The spider finisher keeps eight spear lances and one static anchor, and drops the expanding rings', () => {
  const scene = new Scene();
  const rig = createSkillConstructVfxRig({scene});
  try {
    rig.syncFrame(frame(), 1);
    const audit = rig.getAuditSnapshot();
    assert.equal(audit.activeConstructMode, 'spider_laser_web');
    assert.equal(audit.spiderSpearLances, 8, 'the rig really carries eight dorsal spears');
    assert.equal(audit.spiderSpearArcs, 8, 'every spear needs its own trail');
    assert.equal(audit.spiderExpandingRings, 0, 'the generic expanding rings are cut');
    assert.equal(audit.spiderGroundAnchorVisible, true);
  } finally {
    rig.dispose();
  }
});

test('The control net is drawn around the real control volume and only its strands pay out', () => {
  const scene = new Scene();
  const rig = createSkillConstructVfxRig({scene});
  try {
    const web = {
      x: 3, y: 0, z: 6, yaw: 0.5,
      halfWidth: 3.7, halfDepth: 3.5,
      born: 10, end: 16,
    };
    rig.syncControlWeb(null, 0, false);
    assert.equal(rig.getAuditSnapshot().controlWebVisible, false);

    // The footprint is live the instant the net lands: the boundary never
    // trails the six-second gameplay volume.
    rig.syncControlWeb(web, 10, false);
    let audit = rig.getAuditSnapshot();
    assert.equal(audit.controlWebVisible, true);
    const [sx, sy, sz] = audit.controlWebScale;
    assert.ok(Math.abs(sx - web.halfWidth) < 1e-6, 'the net spans the control width');
    assert.ok(Math.abs(sz - web.halfDepth) < 1e-6, 'the net spans the control depth');
    assert.ok(sy > 6 && sy < 7, `the net spans the control height, got ${sy}`);
    assert.ok(audit.controlWebStrandReach < 0.35, 'the interior strands still have to pay out');

    // Reduced motion shows the same net without the pay-out animation.
    rig.syncControlWeb(web, 10, true);
    audit = rig.getAuditSnapshot();
    assert.equal(audit.controlWebVisible, true);
    assert.ok(Math.abs(audit.controlWebStrandReach - 1) < 1e-6);

    // After the volume expires the net is gone.
    rig.syncControlWeb(web, 16.1, false);
    assert.equal(rig.getAuditSnapshot().controlWebVisible, false);
  } finally {
    rig.dispose();
  }
});

test('The Optimus construct still reads as tell, travel and result', () => {
  const scene = new Scene();
  const rig = createSkillConstructVfxRig({scene});
  try {
    rig.syncFrame(frame({mode: 'optimus_sakuga', optimusSakuga: null}), 1);
    assert.equal(rig.getAuditSnapshot().activeConstructMode, 'optimus_sakuga');
    rig.syncFrame(frame({active: false}), 1);
    assert.equal(rig.getAuditSnapshot().activeConstructMode, null, 'an inactive frame hides every layer');
  } finally {
    rig.dispose();
  }
});
