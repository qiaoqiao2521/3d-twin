import assert from 'node:assert/strict';
import test from 'node:test';
import { NATIVE_ANATOMY } from '../../shared/paleo/anatomy';
import { getCharacterBlueprints } from '../forge/forgeAssembly514';
import { NATIVE_STRUCTURE_BINDINGS, resolveNativeStructurePart } from './nativeStructure';

test('every native feature resolves one existing part of the declared comparison character', () => {
  const expected: string[] = [];
  for (const profile of Object.values(NATIVE_ANATOMY)) {
    for (const feature of profile.features) {
      expected.push(feature.id);
      const binding = NATIVE_STRUCTURE_BINDINGS[feature.id];
      assert.equal(binding.speciesId, profile.speciesId);
      assert.equal(binding.characterId, profile.mechanicalAnalogy.characterId);
      const parts = getCharacterBlueprints(binding.characterId);
      const resolved = resolveNativeStructurePart(feature.id, binding.characterId, parts);
      assert.ok(resolved, feature.id);
      const part = parts.find(candidate => candidate.id === resolved.partId)!;
      assert.equal(part.name, binding.partName);
      assert.ok(part.truckPos.every(Number.isFinite));
      assert.ok(part.mechaPos.every(Number.isFinite));
    }
  }
  assert.deepEqual(Object.keys(NATIVE_STRUCTURE_BINDINGS).sort(), expected.sort());
});

test('missing, duplicate, unknown, and wrong-character parts cannot silently highlight another component', () => {
  const part = { id: 9, name: 'RaptorHeadChest_348' };
  assert.equal(resolveNativeStructurePart('struth-head', 'grimlock', [part]), null);
  assert.equal(resolveNativeStructurePart('struth-head', 'j_velociraptor', []), null);
  assert.equal(resolveNativeStructurePart('struth-head', 'j_velociraptor', [part, { ...part, id: 10 }]), null);
  assert.equal(resolveNativeStructurePart('unknown', 'j_velociraptor', [part]), null);
});
