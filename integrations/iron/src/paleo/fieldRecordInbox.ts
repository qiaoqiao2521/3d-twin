import { parsePaleoFieldRecord, readPaleoFieldRecordHash, serializePaleoFieldRecord, type PaleoFieldRecord } from '../../shared/paleo/fieldRecords';

export const FIELD_INBOX_KEY = 'iron_paleo_field_record_v1';
type SessionStore = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export function readFieldRecordInbox(hash: string, storage?: SessionStore | null): { record: PaleoFieldRecord | null; error: string } {
  if (new URLSearchParams(hash.replace(/^#/, '')).has('field')) {
    const record = readPaleoFieldRecordHash(hash);
    return { record, error: record ? '' : '链接中的观察记录无法读取，请重新从 Earth 下载并导入。' };
  }
  try { return { record: parsePaleoFieldRecord(storage?.getItem(FIELD_INBOX_KEY)), error: '' }; }
  catch { return { record: null, error: '' }; }
}

export function storeFieldRecordInbox(record: PaleoFieldRecord | null, storage?: SessionStore | null): boolean {
  if (!storage) return false;
  try {
    if (record) storage.setItem(FIELD_INBOX_KEY, serializePaleoFieldRecord(record));
    else storage.removeItem(FIELD_INBOX_KEY);
    return true;
  } catch { return false; }
}

/** Manual species changes must not leave a conflicting incoming record in the address. */
export function removeFieldRecordHash(hash: string): string {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  params.delete('field');
  return params.toString() ? `#${params}` : '';
}
