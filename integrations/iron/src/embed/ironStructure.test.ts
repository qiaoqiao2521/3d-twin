import assert from 'node:assert/strict';
import test from 'node:test';
import { Matrix4, Scene } from 'three';
import { createCybertronForge514Rig, getCharacterBlueprints } from '../forge/forgeAssembly514';
import { FORGE_CHARACTER_ROSTER } from '../forge/forgeCharacters';
import { buildIronInspection, ironPartId, resolveIronPart } from './ironStructure';
import { createForgePartInspector } from './forgePartInspection';
import { validateInspectionSnapshot } from '../../../../src/shared/inspection/sceneInspection';

const dynamics = {
  wheelSpinRad: 0, steerAngleRad: 0, elapsedSec: 0, walkPhaseRad: 0,
  walkAmplitude: 0, swordSlashPhase: 0, cannonRecoil: 0, dt: 1 / 60,
};

test('every advertised character produces a valid source tree without pretending missing joints exist', () => {
  for (const character of FORGE_CHARACTER_ROSTER) {
    const snapshot = buildIronInspection(character.id, null);
    assert.equal(validateInspectionSnapshot(snapshot).valid, true, character.id);
    assert.equal(new Set(snapshot.nodes.map(node => node.id)).size, snapshot.nodes.length, character.id);
    assert.equal(snapshot.source.physicalEvidence, 'none');
  }
});

test('vehicle/humanoid and beast/humanoid structures retain character-scoped source IDs and virtual provenance', () => {
  for (const character of ['optimus', 'grimlock', 'spider'] as const) {
    const source = getCharacterBlueprints(character);
    const snapshot = buildIronInspection(character, 'b7957af533b7b75f838f4d2eac1dc524d0bc7657');
    assert.equal(validateInspectionSnapshot(snapshot).valid, true);
    assert.equal(snapshot.nodes.filter(node => node.kind === 'part').length, source.length);
    assert.equal(snapshot.source.reality, 'virtual');
    assert.equal(snapshot.source.physicalEvidence, 'none');
    assert.equal(snapshot.source.lengthUnit, 'unknown');
    assert.equal(snapshot.nodes.some(node => node.kind === 'joint'), false, 'render groups must not become fake mechanical joints');
    for (const part of source) {
      const id = ironPartId(character, part.id);
      assert.equal(resolveIronPart(snapshot, id), part.id);
      assert.equal(snapshot.nodes.find(node => node.id === id)?.name, part.name);
    }
    assert.equal(resolveIronPart(snapshot, `iron:other:part:${source[0].id}`), null);
    assert.equal(resolveIronPart(snapshot, snapshot.objectId), null);
    assert.equal(resolveIronPart(snapshot, ironPartId(character, 999999)), null);
  }
});

test('live beast and robot inspection reads the same source part, independent of instancing order', () => {
  const rig = createCybertronForge514Rig(true, 1, 'grimlock');
  const blueprints = getCharacterBlueprints('grimlock');
  const chosen = blueprints.find(part => /jaw|skull/i.test(part.name)) ?? blueprints[17];
  const before = new Matrix4(), after = new Matrix4();
  try {
    rig.update(0, dynamics);
    const beast = rig.readInspectionPart(chosen.id, before);
    assert.equal(beast?.name, chosen.name);
    rig.update(1, { ...dynamics, elapsedSec: 1 });
    const robot = rig.readInspectionPart(chosen.id, after);
    assert.equal(robot?.name, chosen.name);
    assert.equal(robot?.geometry, beast?.geometry);
    assert.notDeepEqual(before.elements, after.elements, 'same part must follow the actual form transform');
    assert.equal(rig.readInspectionPart(999999, new Matrix4()), null);
  } finally { rig.dispose(); }
});

test('select/isolate/reset only alter inspection visibility and preserve source geometry and transforms', () => {
  const scene = new Scene(), rig = createCybertronForge514Rig(true, 1, 'spider');
  scene.add(rig.root);
  const inspector = createForgePartInspector(scene, rig);
  const id = getCharacterBlueprints('spider')[41].id;
  const before = new Matrix4(), after = new Matrix4();
  try {
    rig.update(0, dynamics);
    rig.readInspectionPart(id, before);
    inspector.select(id);
    assert.equal(rig.root.visible, true);
    inspector.isolate(id);
    assert.equal(rig.root.visible, false);
    assert.equal(scene.getObjectByName('IronInspectionPart')?.visible, true);
    rig.readInspectionPart(id, after);
    assert.deepEqual(after.elements, before.elements, 'inspection must not zero the source part scales');
    assert.deepEqual(inspector.snapshot(), { selectedPartId: id, isolatedPartId: id });
    inspector.reset();
    assert.equal(rig.root.visible, true);
    assert.deepEqual(inspector.snapshot(), { selectedPartId: null, isolatedPartId: null });
    assert.throws(() => inspector.isolate(999999));
    assert.equal(rig.auditConservation().totalParts, getCharacterBlueprints('spider').length);
  } finally { inspector.dispose(); rig.dispose(); }
});
