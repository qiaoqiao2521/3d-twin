import test from 'node:test';
import assert from 'node:assert/strict';
import { NATIVE_ANATOMY, getNativeAnatomy } from './anatomy';
import { getPaleoSpecies, PALEO_SOURCES } from './species';

test('native anatomy evidence resolves to real sources and separate existing mechanical analogies', () => {
  for (const profile of Object.values(NATIVE_ANATOMY)) {
    assert.equal(getPaleoSpecies(profile.speciesId)?.ironCharacterId, undefined);
    assert.notEqual(profile.mechanicalAnalogy.speciesId, profile.speciesId);
    assert.equal(getPaleoSpecies(profile.mechanicalAnalogy.speciesId)?.ironCharacterId, profile.mechanicalAnalogy.characterId);
    assert.ok(profile.mechanicalAnalogy.note.length > 20);
    assert.equal(new Set(profile.features.map(feature => feature.id)).size, profile.features.length);
    for (const feature of profile.features) {
      assert.ok(feature.sourceIds.length > 0);
      for (const id of feature.sourceIds) assert.ok(PALEO_SOURCES[id], `${feature.id}: missing source ${id}`);
    }
  }
  assert.equal(getNativeAnatomy('not-a-species'), undefined);
  assert.equal(getNativeAnatomy('struthiomimus')!.features.find(f => f.id === 'struth-feathers')!.confidence, 'inferred');
});

test('every anatomy card source is clickable through its own species profile', () => {
  for (const profile of Object.values(NATIVE_ANATOMY)) {
    const species = getPaleoSpecies(profile.speciesId)!;
    const links = new Map(species.sourceLinks.map(source => [source.id, source]));
    assert.equal(links.size, species.sourceLinks.length, `${profile.speciesId}: duplicate source links`);
    for (const feature of profile.features) {
      for (const id of feature.sourceIds) {
        const link = links.get(id);
        assert.ok(link, `${profile.speciesId}/${feature.id}: source ${id} is unavailable to the card`);
        assert.equal(link.url, PALEO_SOURCES[id].url, `${feature.id}: source ${id} URL differs from the registry`);
      }
    }
  }
});
