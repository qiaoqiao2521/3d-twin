import { useState, type ChangeEvent } from 'react';
import { MAX_FIELD_RECORD_BYTES, parsePaleoFieldRecord, type PaleoFieldRecord } from '../../shared/paleo/fieldRecords';
import { getPaleoSpecies, type PaleoSpeciesId } from '../../shared/paleo/species';

export function FieldObservationInbox({ record, speciesId, saved, error, onImport, onClear, onResume }: {
  record: PaleoFieldRecord | null;
  speciesId: PaleoSpeciesId;
  saved: boolean;
  error: string;
  onImport: (record: PaleoFieldRecord) => void;
  onClear: () => void;
  onResume: () => void;
}) {
  const [draft, setDraft] = useState('');
  const [inputError, setInputError] = useState('');
  const [reading, setReading] = useState(false);
  const accept = (text: string) => {
    const parsed = parsePaleoFieldRecord(text);
    if (!parsed) { setInputError('记录不完整、格式不支持或超过 12 KB。请使用 Earth 导出的观察记录。'); return; }
    setInputError(''); setDraft(''); onImport(parsed);
  };
  const readFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > MAX_FIELD_RECORD_BYTES) { setInputError('记录文件超过 12 KB，请选择 Earth 导出的轻量观察记录。'); return; }
    setReading(true);
    try { accept(await file.text()); }
    catch { setInputError('无法读取这个文件，请重新选择。'); }
    finally { setReading(false); }
  };
  const active = record?.speciesId === speciesId ? record : null;
  return <section className="paleo-observation" aria-label="Earth 观察记录">
    <h3>从 Earth 的一次观察开始</h3>
    <p className="paleo-note">导入在岛上拍摄时保存的记录，再查看外形依据和机械结构。照片保留在 Earth；记录是模拟观察，不构成化石证据。</p>
    <label className="paleo-file-label" htmlFor="paleo-field-import">导入观察记录（JSON）</label>
    <input id="paleo-field-import" type="file" accept="application/json,.json" disabled={reading} onChange={readFile} />
    <details className="paleo-import-text">
      <summary>粘贴记录文本</summary>
      <label htmlFor="paleo-field-text">Earth 导出的 JSON</label>
      <textarea id="paleo-field-text" value={draft} maxLength={MAX_FIELD_RECORD_BYTES} rows={5}
        onChange={event => setDraft(event.target.value)} spellCheck={false} />
      <button type="button" disabled={!draft.trim()} onClick={() => accept(draft)}>读取粘贴的记录</button>
    </details>
    {(inputError || error) && <p role="alert" className="paleo-import-error">{inputError || error}</p>}
    {reading && <p role="status">正在读取观察记录…</p>}
    {active && <div className="paleo-imported-record" data-testid="imported-field-record" data-record-id={active.recordId} data-species={active.speciesId}>
      <h4>{getPaleoSpecies(active.speciesId)!.nameCn} · 已接收观察</h4>
      <dl>
        <div><dt>记录时间</dt><dd>{active.observedAt ? new Date(active.observedAt).toLocaleString('zh-CN', { hour12: false }) : `${active.observedTimeLabel || '未记录'}（旧记录没有完整日期）`}</dd></div>
        <div><dt>{active.behaviorScope === 'species' ? '该物种行为' : '画面整体标签'}</dt><dd>{active.behavior}</dd></div>
        <div><dt>拍摄条件</dt><dd>{[active.environment.weather, active.environment.timeOfDay && `场景 ${active.environment.timeOfDay}`, active.environment.season, active.environment.biome].filter(Boolean).join(' · ') || '未记录'}</dd></div>
        {active.distanceMeters !== null && <div><dt>最近同种个体</dt><dd>{active.distanceMeters.toFixed(1)} 米（场景距离）</dd></div>}
        <div><dt>人为干预</dt><dd>{!active.interventions.known ? '旧记录未保存条件' : active.interventions.changes.length ? active.interventions.changes.join('；') : '拍摄前未主动修改条件'}</dd></div>
      </dl>
      {active.behaviorScope === 'frame' && <p className="paleo-note">这个标签描述整张旧照片，不能据此认定某一物种正在执行该行为。</p>}
      <p className="paleo-record-id">记录编号 {active.recordId}</p>
      <p className="paleo-note">{saved ? '已保存在本次浏览器会话，刷新后可继续。' : '当前可读取；浏览器未保存这条记录。'} 导入内容可被编辑，请结合 Earth 原始相册理解。</p>
      <button type="button" onClick={onClear}>移除此页记录</button>
    </div>}
    {record && !active && <div className="paleo-imported-record">
      <p>已导入的是{getPaleoSpecies(record.speciesId)!.nameCn}记录，当前查看的是{getPaleoSpecies(speciesId)!.nameCn}。</p>
      <button type="button" onClick={onResume}>回到这条观察</button>
      <button type="button" onClick={onClear}>移除此页记录</button>
    </div>}
    {!record && <p className="paleo-note">尚未导入观察。你仍可直接查看下方的研究资料。</p>}
  </section>;
}
