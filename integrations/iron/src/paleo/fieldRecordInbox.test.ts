import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PALEO_FIELD_RECORD_SCHEMA,
  paleoFieldRecordHref,
  parsePaleoFieldRecord,
  serializePaleoFieldRecord,
  type PaleoFieldRecord,
} from '../../shared/paleo/fieldRecords';
import {
  FIELD_INBOX_KEY,
  readFieldRecordInbox,
  removeFieldRecordHash,
  storeFieldRecordInbox,
} from './fieldRecordInbox';

function record(speciesId: PaleoFieldRecord['speciesId'] = 'edmontosaurus'): PaleoFieldRecord {
  return {
    schema: PALEO_FIELD_RECORD_SCHEMA, source: 'earth-dinosphere', recordId: `photo-inbox:${speciesId}`,
    speciesId, observedAt: null, observedTimeLabel: '10:00', behavior: '河岸观察', behaviorScope: 'frame',
    individualIds: [], distanceMeters: null, environment: { weather: '晴', timeOfDay: '上午' },
    interventions: { known: false, changes: [] },
  };
}

function memoryStore(initial?: PaleoFieldRecord) {
  const values = new Map<string, string>();
  if (initial) values.set(FIELD_INBOX_KEY, serializePaleoFieldRecord(initial));
  let reads = 0;
  const store = {
    getItem(key: string) { reads++; return values.get(key) ?? null; },
    setItem(key: string, value: string) { values.set(key, value); },
    removeItem(key: string) { values.delete(key); },
  };
  return { store, values, get reads() { return reads; } };
}

test('an incoming fragment takes priority over a different previous session record', () => {
  const inbox = memoryStore(record('albertosaurus'));
  const incoming = record('struthiomimus');
  const href = paleoFieldRecordHref('https://iron.example/?view=paleo#keep=1', incoming)!;
  assert.deepEqual(readFieldRecordInbox(new URL(href).hash, inbox.store), { record: incoming, error: '' });
  assert.equal(inbox.reads, 0);
});

test('a broken, empty or oversized incoming record never falls back to an unrelated old observation', () => {
  const inbox = memoryStore(record('albertosaurus'));
  for (const hash of ['#field=%7Bbroken', '#field=', '#field=' + 'x'.repeat(48_001)]) {
    const result = readFieldRecordInbox(hash, inbox.store);
    assert.equal(result.record, null);
    assert.match(result.error, /链接中的观察记录无法读取/);
  }
  assert.equal(inbox.reads, 0);
});

test('only a link without a field parameter restores the saved session observation', () => {
  const previous = record('albertosaurus');
  const inbox = memoryStore(previous);
  assert.deepEqual(readFieldRecordInbox('#focus=head&theme=night', inbox.store), { record: previous, error: '' });
  assert.equal(inbox.reads, 1);
  inbox.values.set(FIELD_INBOX_KEY, '{damaged');
  assert.deepEqual(readFieldRecordInbox('', inbox.store), { record: null, error: '' });
});

test('disabled or unavailable session storage keeps reading and saving failures explicit', () => {
  const blocked = {
    getItem(): string | null { throw new Error('SecurityError'); },
    setItem() { throw new Error('QuotaExceededError'); },
    removeItem() { throw new Error('SecurityError'); },
  };
  assert.deepEqual(readFieldRecordInbox('', blocked), { record: null, error: '' });
  assert.equal(storeFieldRecordInbox(record(), blocked), false);
  assert.equal(storeFieldRecordInbox(null, blocked), false);
  assert.deepEqual(readFieldRecordInbox(''), { record: null, error: '' });
  assert.equal(storeFieldRecordInbox(record()), false);
  assert.equal(storeFieldRecordInbox(null, null), false);
});

test('saving and removing an inbox record leaves other session data intact', () => {
  const inbox = memoryStore();
  inbox.values.set('other-iron-state', 'keep');
  assert.equal(storeFieldRecordInbox(record(), inbox.store), true);
  assert.deepEqual(parsePaleoFieldRecord(inbox.values.get(FIELD_INBOX_KEY)), record());
  assert.equal(storeFieldRecordInbox(null, inbox.store), true);
  assert.equal(inbox.values.has(FIELD_INBOX_KEY), false);
  assert.equal(inbox.values.get('other-iron-state'), 'keep');
});

test('switching species removes every field value while preserving unrelated fragment values', () => {
  const hash = '#focus=head&field=%7Bbroken&note=%E6%B2%B3%E5%B2%B8&keep=one&field=second&keep=two';
  const cleaned = removeFieldRecordHash(hash);
  const params = new URLSearchParams(cleaned.slice(1));
  assert.equal(params.has('field'), false);
  assert.equal(params.get('focus'), 'head');
  assert.equal(params.get('note'), '河岸');
  assert.deepEqual(params.getAll('keep'), ['one', 'two']);
  assert.equal(removeFieldRecordHash('#field=anything'), '');
  assert.equal(removeFieldRecordHash(''), '');
});
