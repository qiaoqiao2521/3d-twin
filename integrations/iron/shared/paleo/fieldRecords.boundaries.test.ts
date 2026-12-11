import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_FIELD_RECORD_BYTES,
  parsePaleoFieldRecord,
  paleoFieldRecordHref,
  readPaleoFieldRecordHash,
  serializePaleoFieldRecord,
  type PaleoFieldRecord,
} from './fieldRecords';

const byteLength = (value: string) => new TextEncoder().encode(value).byteLength;

function record(): PaleoFieldRecord {
  return {
    schema: 'earth-iron.field-record.v1', source: 'earth-dinosphere', recordId: 'photo-1:albertosaurus',
    speciesId: 'albertosaurus', observedAt: null, observedTimeLabel: '旧观察', behavior: '潜行',
    behaviorScope: 'species', individualIds: ['alb-1'], distanceMeters: 32,
    environment: { weather: '晴', timeOfDay: '清晨' }, interventions: { known: false, changes: [] },
  };
}

test('a valid multilingual record near the byte limit survives its own JSON export', () => {
  const input: PaleoFieldRecord = {
    ...record(), recordId: '观'.repeat(180), expeditionId: '察'.repeat(140),
    observedTimeLabel: '时'.repeat(80), behavior: '行'.repeat(400),
    individualIds: Array.from({ length: 16 }, (_, index) => '体'.repeat(98) + String(index).padStart(2, '0')),
    environment: { weather: '晴'.repeat(80), timeOfDay: '晨'.repeat(80), season: '季'.repeat(80), biome: '岸'.repeat(100) },
    interventions: { known: true, changes: Array.from({ length: 12 }, () => '变'.repeat(88)) },
  };
  const clean = parsePaleoFieldRecord(input);
  assert.ok(clean, 'The compact record is valid and below the public byte limit.');
  assert.ok(byteLength(JSON.stringify(clean, null, 2)) > MAX_FIELD_RECORD_BYTES,
    'This fixture covers the gap between compact and indented JSON sizes.');
  const exported = serializePaleoFieldRecord(clean);
  assert.ok(byteLength(exported) <= MAX_FIELD_RECORD_BYTES, 'An exported record must remain importable.');
  assert.deepEqual(parsePaleoFieldRecord(exported), clean);
  const href = paleoFieldRecordHref('https://iron.example/paleo/', clean);
  assert.ok(href);
  assert.deepEqual(readPaleoFieldRecordHash(new URL(href).hash), clean);
});

test('the link writer does not emit a final fragment that its reader will reject', () => {
  const destination = `https://iron.example/paleo/?theme=night#keep=${'x'.repeat(MAX_FIELD_RECORD_BYTES * 4)}`;
  assert.ok(paleoFieldRecordHref(destination, record()) === null,
    'The writer must reject a fragment beyond the reader limit.');
});
