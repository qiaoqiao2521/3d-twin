/** Portable, bounded observations from the Earth simulation. These are not fossil evidence.
 * Images stay in Earth's album; a record carries context, not an executable URL or command.
 */
export const NATIVE_PALEO_SPECIES_IDS = ['edmontosaurus', 'struthiomimus', 'albertosaurus'] as const;
export type NativePaleoSpeciesId = typeof NATIVE_PALEO_SPECIES_IDS[number];
export const PALEO_FIELD_RECORD_SCHEMA = 'earth-iron.field-record.v1' as const;
export const MAX_FIELD_RECORD_BYTES = 12_000;
const MAX_FIELD_RECORD_HASH_LENGTH = MAX_FIELD_RECORD_BYTES * 4;

export interface PaleoFieldRecord {
  schema: typeof PALEO_FIELD_RECORD_SCHEMA;
  source: 'earth-dinosphere';
  recordId: string;
  expeditionId?: string;
  speciesId: NativePaleoSpeciesId;
  observedAt: string | null;
  observedTimeLabel: string;
  behavior: string;
  behaviorScope: 'species' | 'frame';
  individualIds: string[];
  distanceMeters: number | null;
  environment: { weather: string; timeOfDay: string; season?: string; biome?: string };
  interventions: { known: boolean; changes: string[] };
}

export function isNativePaleoSpeciesId(value: unknown): value is NativePaleoSpeciesId {
  return typeof value === 'string' && (NATIVE_PALEO_SPECIES_IDS as readonly string[]).includes(value);
}

const object = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const shortText = (value: unknown, maximum: number, empty = false): value is string =>
  typeof value === 'string' && value.length <= maximum && (empty || value.trim().length > 0) &&
  !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value);
const strings = (value: unknown, count: number, width: number): value is string[] =>
  Array.isArray(value) && value.length <= count && value.every(item => shortText(item, width));

function validDate(value: unknown): value is string | null {
  if (value === null) return true;
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().replace('.000Z', 'Z') === value.replace('.000Z', 'Z');
}

/** Validate and rebuild the public shape. Extra properties (including image URLs) are dropped. */
export function parsePaleoFieldRecord(value: unknown): PaleoFieldRecord | null {
  try {
    if (typeof value === 'string') {
      if (new TextEncoder().encode(value).byteLength > MAX_FIELD_RECORD_BYTES) return null;
      value = JSON.parse(value);
    }
    if (!object(value) || value.schema !== PALEO_FIELD_RECORD_SCHEMA || value.source !== 'earth-dinosphere' ||
      !isNativePaleoSpeciesId(value.speciesId) || !shortText(value.recordId, 180) ||
      (value.expeditionId !== undefined && !shortText(value.expeditionId, 140)) ||
      !validDate(value.observedAt) || !shortText(value.observedTimeLabel, 80, true) ||
      !shortText(value.behavior, 400) || !['species', 'frame'].includes(value.behaviorScope as string) ||
      !strings(value.individualIds, 16, 100) ||
      (value.distanceMeters !== null && (typeof value.distanceMeters !== 'number' || !Number.isFinite(value.distanceMeters) || value.distanceMeters < 0 || value.distanceMeters > 100_000)) ||
      !object(value.environment) || !shortText(value.environment.weather, 80, true) ||
      !shortText(value.environment.timeOfDay, 80, true) ||
      (value.environment.season !== undefined && !shortText(value.environment.season, 80, true)) ||
      (value.environment.biome !== undefined && !shortText(value.environment.biome, 100, true)) ||
      !object(value.interventions) || typeof value.interventions.known !== 'boolean' ||
      !strings(value.interventions.changes, 12, 180) ||
      (!value.interventions.known && value.interventions.changes.length > 0)) return null;
    const result: PaleoFieldRecord = {
      schema: PALEO_FIELD_RECORD_SCHEMA, source: 'earth-dinosphere', recordId: value.recordId,
      ...(typeof value.expeditionId === 'string' && value.expeditionId ? { expeditionId: value.expeditionId } : {}), speciesId: value.speciesId,
      observedAt: value.observedAt, observedTimeLabel: value.observedTimeLabel,
      behavior: value.behavior, behaviorScope: value.behaviorScope as PaleoFieldRecord['behaviorScope'],
      individualIds: [...new Set(value.individualIds)], distanceMeters: typeof value.distanceMeters === 'number' ? value.distanceMeters : null,
      environment: {
        weather: value.environment.weather, timeOfDay: value.environment.timeOfDay,
        ...(typeof value.environment.season === 'string' ? { season: value.environment.season } : {}),
        ...(typeof value.environment.biome === 'string' ? { biome: value.environment.biome } : {}),
      },
      interventions: { known: value.interventions.known, changes: [...value.interventions.changes] },
    };
    return new TextEncoder().encode(JSON.stringify(result)).byteLength <= MAX_FIELD_RECORD_BYTES ? result : null;
  } catch { return null; }
}

export function serializePaleoFieldRecord(record: PaleoFieldRecord): string {
  const clean = parsePaleoFieldRecord(record);
  if (!clean) throw new Error('观察记录格式不完整或超出大小限制。');
  const readable = JSON.stringify(clean, null, 2);
  // Indentation must not make a valid record too large for its own importer.
  return new TextEncoder().encode(readable).byteLength <= MAX_FIELD_RECORD_BYTES
    ? readable : JSON.stringify(clean);
}

/** An explicit deployment URL is required. The fragment keeps observation text out of HTTP queries. */
export function paleoFieldRecordHref(base: string | undefined, record: PaleoFieldRecord): string | null {
  const clean = parsePaleoFieldRecord(record);
  if (!base?.trim() || !clean) return null;
  try {
    const url = new URL(base, typeof location === 'undefined' ? 'http://localhost/' : location.href);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return null;
    url.searchParams.set('view', 'paleo');
    url.searchParams.set('species', clean.speciesId);
    const fragment = new URLSearchParams(url.hash.slice(1));
    fragment.set('field', JSON.stringify(clean));
    url.hash = fragment.toString();
    // Include retained host fragments in the same bound enforced by the reader.
    return url.hash.length <= MAX_FIELD_RECORD_HASH_LENGTH ? url.href : null;
  } catch { return null; }
}

export function readPaleoFieldRecordHash(hash: string): PaleoFieldRecord | null {
  if (hash.length > MAX_FIELD_RECORD_HASH_LENGTH) return null;
  try { return parsePaleoFieldRecord(new URLSearchParams(hash.replace(/^#/, '')).get('field')); }
  catch { return null; }
}
