import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePaleoFieldRecord, serializePaleoFieldRecord, paleoFieldRecordHref, readPaleoFieldRecordHash, type PaleoFieldRecord } from './fieldRecords';

const record = (): PaleoFieldRecord => ({
  schema: 'earth-iron.field-record.v1', source: 'earth-dinosphere', recordId: 'photo-1:albertosaurus',
  expeditionId: 'exp-1', speciesId: 'albertosaurus', observedAt: '2026-11-26T01:12:30.000Z',
  observedTimeLabel: '09:12', behavior: '潜行', behaviorScope: 'species', individualIds: ['alb-1'],
  distanceMeters: 32.4, environment: { weather: '晴', timeOfDay: '清晨', season: '雨季', biome: '河岸' },
  interventions: { known: true, changes: ['主动捕猎演示'] },
});

test('field record survives export and cross-origin fragment without photos or query leakage', () => {
  const input = { ...record(), dataUrl: 'data:image/jpeg;base64,private', command: 'ignored' };
  const clean = parsePaleoFieldRecord(input)!;
  assert.equal('dataUrl' in clean, false);
  assert.equal('command' in clean, false);
  assert.deepEqual(parsePaleoFieldRecord(serializePaleoFieldRecord(clean)), clean);
  const href = paleoFieldRecordHref('https://iron.example/play/?theme=night#keep=1', clean)!;
  const url = new URL(href);
  assert.equal(url.origin, 'https://iron.example');
  assert.equal(url.searchParams.get('theme'), 'night');
  assert.equal(url.searchParams.get('species'), 'albertosaurus');
  assert.equal(url.search.includes('潜行'), false);
  assert.equal(new URLSearchParams(url.hash.slice(1)).get('keep'), '1');
  assert.deepEqual(readPaleoFieldRecordHash(url.hash), clean);
});

test('old observations keep unknown time and intervention history unknown', () => {
  const legacy = { ...record(), observedAt: null, behaviorScope: 'frame', individualIds: [], distanceMeters: null,
    interventions: { known: false, changes: [] } };
  assert.deepEqual(parsePaleoFieldRecord(legacy), legacy);
  assert.equal(parsePaleoFieldRecord({ ...legacy, interventions: { known: false, changes: ['invented'] } }), null);
});

test('field import rejects malformed, impossible, unsupported and oversized records', () => {
  for (const change of [
    { speciesId: 'tyrannosaurus' }, { schema: 'future' }, { source: 'fossil-scan' },
    { observedAt: '2026-02-30T12:00:00.000Z' }, { distanceMeters: -1 }, { distanceMeters: Infinity },
    { individualIds: 'alb-1' }, { behaviorScope: 'fossil' }, { behavior: 'x'.repeat(401) },
    { interventions: { known: true, changes: Array(13).fill('change') } },
  ]) assert.equal(parsePaleoFieldRecord({ ...record(), ...change }), null);
  assert.equal(parsePaleoFieldRecord('{broken'), null);
  assert.equal(parsePaleoFieldRecord(' '.repeat(12_001)), null);
  assert.equal(readPaleoFieldRecordHash('#field=' + 'x'.repeat(48_001)), null);
});

test('record transport requires configured safe destination and valid data', () => {
  for (const base of [undefined, '', 'javascript:alert(1)', 'data:text/html,test', 'https://name:pass@example.com']) {
    assert.equal(paleoFieldRecordHref(base, record()), null);
  }
  assert.equal(paleoFieldRecordHref('https://example.com', { ...record(), speciesId: 'unknown' } as never), null);
});
