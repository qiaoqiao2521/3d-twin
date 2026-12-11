import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react';
import { PALEO_SPECIES_IDS, getPaleoSpecies, type PaleoEvidenceConfidence, type PaleoSpeciesId } from '../../shared/paleo/species';
import { getNativeAnatomy, type PaleoCameraFocus } from '../../shared/paleo/anatomy';
import { paleoFieldRecordHref, type PaleoFieldRecord } from '../../shared/paleo/fieldRecords';
import { type CybertronForgeHandle, type ForgeTelemetryRefs } from '../components/CybertronForgeViewport';
import { DEFAULT_ENGINEERING_LAB_STATE } from '../forge/caeAndPhysicsLab';
import { type CybertronCharacterId } from '../forge/forgeCharacters';
import { earthPaleoHref, forgeCharacterHref, initialPaleoSpecies } from './paleoIntegration';
import { PaleoCreatureViewport } from './PaleoCreatureViewport';
import { PaleoAssetAttribution } from '../../shared/paleo/PaleoAssetAttribution';
import { readFieldRecordInbox, removeFieldRecordHash, storeFieldRecordInbox } from './fieldRecordInbox';
import { resolveNativeStructurePart } from './nativeStructure';
import { FieldObservationInbox } from './FieldObservationInbox';
import './paleo.css';

const MechanicalViewport = lazy(() => import('../components/CybertronForgeViewport').then(module => ({ default: module.CybertronForgeViewport })));
const confidenceLabels: Record<PaleoEvidenceConfidence, string> = {
  fossil: '化石依据', inferred: '复原推断', debated: '仍有争议', artistic: '艺术与模拟设定',
};
const inspectionLab = { ...DEFAULT_ENGINEERING_LAB_STATE, horrorAudioEnabled: false, raycastProbeEnabled: false, motionBlur: 0, bloomStrength: .08 };
const sessionStore = () => { try { return window.sessionStorage; } catch { return null; } };

class ModelBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() {
    return this.state.failed ? <p role="alert" className="paleo-render-error">三维视口未能打开，观察记录和研究资料可继续阅读。</p> : this.props.children;
  }
}

export default function PaleoReview() {
  const [initial] = useState(() => readFieldRecordInbox(window.location.hash, sessionStore()));
  const [record, setRecord] = useState<PaleoFieldRecord | null>(initial.record);
  const [recordError, setRecordError] = useState(initial.error);
  const [saved, setSaved] = useState(false);
  const [speciesId, setSpeciesId] = useState<PaleoSpeciesId>(() =>
    new URLSearchParams(window.location.hash.slice(1)).has('field') && initial.record ? initial.record.speciesId : initialPaleoSpecies(window.location.search));
  const [mode, setMode] = useState<'bio' | 'mechanical'>('bio');
  const [focus, setFocus] = useState<PaleoCameraFocus>('whole');
  const [featureId, setFeatureId] = useState<string | null>(null);
  const [walking, setWalking] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [hidden, setHidden] = useState(document.visibilityState === 'hidden');
  const [mechanicalReady, setMechanicalReady] = useState(false);
  const [isolated, setIsolated] = useState(false);
  const [part, setPart] = useState<ReturnType<typeof resolveNativeStructurePart>>(null);
  const [partError, setPartError] = useState('');
  const forge = useRef<CybertronForgeHandle | null>(null);
  const telemetry = useRef<ForgeTelemetryRefs>({ scrubberInput: null, progressReadout: null, speedReadout: null, phaseReadout: null });
  const profile = getPaleoSpecies(speciesId)!;
  const anatomy = getNativeAnatomy(speciesId);
  const feature = anatomy?.features.find(item => item.id === featureId) ?? anatomy?.features[0];
  const mechanicalCharacter = (profile.ironCharacterId ?? anatomy?.mechanicalAnalogy.characterId) as CybertronCharacterId | undefined;
  const earthHref = earthPaleoHref(import.meta.env.VITE_EARTH_DINOSPHERE_URL, speciesId);

  const switchMode = (next: typeof mode) => {
    if (mode !== next) { setMechanicalReady(false); setIsolated(false); }
    setMode(next);
  };
  const selectSpecies = (id: PaleoSpeciesId) => {
    setSpeciesId(id); switchMode('bio'); setWalking(false); setFocus('whole'); setFeatureId(null);
    const url = new URL(window.location.href);
    url.searchParams.set('species', id); url.searchParams.set('autostart', '1');
    url.hash = removeFieldRecordHash(url.hash);
    window.history.replaceState(null, '', url);
  };
  const acceptRecord = (incoming: PaleoFieldRecord) => {
    setRecord(incoming); setRecordError(''); selectSpecies(incoming.speciesId);
    const href = paleoFieldRecordHref(window.location.href, incoming);
    if (href) window.history.replaceState(null, '', href);
  };
  const clearRecord = () => {
    setRecord(null); setRecordError(''); storeFieldRecordInbox(null, sessionStore());
    const url = new URL(window.location.href); url.hash = removeFieldRecordHash(url.hash);
    window.history.replaceState(null, '', url);
  };
  useEffect(() => { setSaved(record ? storeFieldRecordInbox(record, sessionStore()) : false); }, [record]);
  useEffect(() => {
    const update = () => { const hide = document.visibilityState === 'hidden'; setHidden(hide); if (hide) setMechanicalReady(false); };
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  useEffect(() => {
    let cancelled = false;
    setPart(null); setPartError('');
    if (mode !== 'mechanical' || !feature || !mechanicalCharacter) return;
    import('../forge/forgeAssembly514').then(({ getCharacterBlueprints }) => {
      if (cancelled) return;
      const resolved = resolveNativeStructurePart(feature.id, mechanicalCharacter, getCharacterBlueprints(mechanicalCharacter));
      setPart(resolved);
      if (!resolved) setPartError('这项对照的机械部件暂不可定位，仍可查看完整角色。');
    }).catch(() => { if (!cancelled) setPartError('机械部件资料未能载入，请稍后重新打开。'); });
    return () => { cancelled = true; };
  }, [mode, feature?.id, mechanicalCharacter]);
  useEffect(() => {
    if (mode !== 'mechanical' || !mechanicalReady || !forge.current) return;
    forge.current.resetInspection(); setIsolated(false);
    if (part && forge.current.getInspectionState().characterId === part.characterId) forge.current.selectInspectionPart(part.partId);
  }, [mode, mechanicalReady, part]);

  return <main className="paleo-page" data-testid="paleo-review" data-species={speciesId}>
    <header className="paleo-header">
      <div><span className="paleo-eyebrow">IRON × EARTH · OBSERVATION TO STRUCTURE</span><h1>生命的外形，机械的结构</h1></div>
      <a href={forgeCharacterHref(speciesId)}>返回 Iron</a>
    </header>
    <div className="paleo-body">
      <section className="paleo-stage" data-mode={mode} aria-label="物种外观三维检视">
        <div className="paleo-stage-toolbar"><div className="paleo-stage-mode" role="group" aria-label="外观对照">
          <button type="button" aria-pressed={mode === 'bio'} onClick={() => switchMode('bio')}>仿生外观</button>
          <button type="button" aria-pressed={mode === 'mechanical'} disabled={!mechanicalCharacter} onClick={() => switchMode('mechanical')}>
            {anatomy ? '机械结构类比' : '原机械形态'}</button>
        </div></div>
        <ModelBoundary key={`${speciesId}:${mode}`} onFailure={() => setMechanicalReady(false)}>
          {mode === 'bio' ? <PaleoCreatureViewport speciesId={speciesId} walking={walking} autoRotate={autoRotate} focus={focus} />
            : hidden ? <p className="paleo-stage-caption">已暂停机械视口。</p>
            : <Suspense fallback={<p role="status" className="paleo-stage-caption">正在打开原机械模型…</p>}><MechanicalViewport key={mechanicalCharacter} characterId={mechanicalCharacter!}
                speedMultiplier={1} xrayGroup={null} activeCameraPreset="hero_low"
                hudHidden tacticalScannerEnabled={false} labOpen={false} labState={inspectionLab}
                telemetryRefs={telemetry} forgeHandleRef={forge} onChangeXRayGroup={() => {}}
                onReady={handle => { handle.setMuted(true); handle.scrubTo(0); setMechanicalReady(true); }} /></Suspense>}
        </ModelBoundary>
        {mode === 'mechanical' && <div className="paleo-mechanical-control" data-testid="paleo-structure-control" data-ready={mechanicalReady} data-source-part={part?.partName}>
          {anatomy && <strong>{anatomy.mechanicalAnalogy.label} · {feature?.label}</strong>}
          {part && <span>{part.label}</span>}
          {partError && <p role="status">{partError}</p>}
          <label htmlFor="paleo-transform-progress">变形进度（0–1） <output ref={element => { telemetry.current.progressReadout = element; }}>0.000</output></label>
          <input id="paleo-transform-progress" type="range" min="0" max="1" step="0.01" defaultValue="0" disabled={!mechanicalReady}
            ref={element => { telemetry.current.scrubberInput = element; }} onChange={event => forge.current?.scrubTo(Number(event.target.value))} />
          <div className="paleo-structure-actions">
            <button type="button" disabled={!mechanicalReady} onClick={() => forge.current?.scrubTo(0)}>兽形</button>
            <button type="button" disabled={!mechanicalReady} onClick={() => forge.current?.scrubTo(.5)}>变形中段</button>
            <button type="button" disabled={!mechanicalReady} onClick={() => forge.current?.scrubTo(1)}>机甲</button>
            <button type="button" disabled={!mechanicalReady} onClick={() => forge.current?.triggerTransform()}>播放变形</button>
            {part && <button type="button" aria-pressed={isolated} disabled={!mechanicalReady} onClick={() => {
              if (isolated) { forge.current?.resetInspection(); forge.current?.selectInspectionPart(part.partId); }
              else forge.current?.isolateInspectionPart(part.partId);
              setIsolated(!isolated);
            }}>单独查看部件</button>}
          </div>
        </div>}
        <p className="paleo-stage-caption">{mode === 'bio' ? '拖动环绕，滚轮缩放。与 Earth 共用生物模型；配色为复原设计。'
          : anatomy ? '轮廓框追踪同一机械部件。跨物种的结构类比不代表古生物事实。' : '当前为 Iron 原始机械模型，可播放原有部件变形。'}</p>
      </section>
      <aside className="paleo-sidebar" aria-label="物种与复原依据">
        <label htmlFor="paleo-species">选择物种</label>
        <select id="paleo-species" value={speciesId} onChange={event => selectSpecies(event.target.value as PaleoSpeciesId)}>
          {PALEO_SPECIES_IDS.map(id => <option key={id} value={id}>{getPaleoSpecies(id)!.nameCn}{getPaleoSpecies(id)!.ironCharacterId ? ' · Iron' : ' · Earth'}</option>)}
        </select>
        <h2>{profile.nameCn}</h2><div className="paleo-latin">{profile.scientificName}</div>
        <FieldObservationInbox record={record} speciesId={speciesId} saved={saved} error={recordError} onImport={acceptRecord} onClear={clearRecord} onResume={() => record && acceptRecord(record)} />
        {anatomy && <section className="paleo-anatomy" aria-label="形态依据与机械结构">
          <h3>观察之后，选择一个细节</h3><p className="paleo-note">{anatomy.summary}</p>
          <div className="paleo-feature-buttons" role="group" aria-label="形态细节">
            {anatomy.features.map(item => <button key={item.id} type="button" aria-pressed={feature?.id === item.id} onClick={() => {
              setFeatureId(item.id); setFocus(item.cameraFocus); switchMode('bio');
            }}>{item.label}</button>)}
            <button type="button" onClick={() => { setFocus('whole'); switchMode('bio'); }}>看全身</button>
          </div>
          {feature && <article className="paleo-feature-detail" data-testid="paleo-feature" data-feature={feature.id}>
            <h4>{feature.label}</h4><span className="paleo-confidence">{confidenceLabels[feature.confidence]}</span><p>{feature.anatomy}</p>
            <p><strong>看外形：</strong>{feature.appearance}</p>
            <ul className="paleo-sources">{feature.sourceIds.map(id => { const source = profile.sourceLinks.find(item => item.id === id); return source &&
              <li key={id}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>; })}</ul>
            <p><strong>看结构：</strong>{feature.mechanicalConcept}</p>
            <button type="button" onClick={() => switchMode('mechanical')}>查看对应机械部件</button>
          </article>}
          <p className="paleo-note">{anatomy.mechanicalAnalogy.note}</p>
        </section>}
        <dl className="paleo-facts">
          <div><dt>时期</dt><dd>{profile.period}</dd></div>
          <div><dt>{profile.lengthMeters === null ? '参考翼展' : '参考体长'}</dt><dd>约 {profile.lengthMeters ?? profile.wingspanMeters} 米</dd></div>
          <div><dt>分布参考</dt><dd>{profile.region}</dd></div>
          <div><dt>参考年代</dt><dd>{profile.ageMa[0] === profile.ageMa[1] ? `约 ${profile.ageMa[0]}` : `${profile.ageMa[0]}–${profile.ageMa[1]}`} 百万年前</dd></div>
        </dl>
        {mode === 'bio' && <div className="paleo-controls" role="group" aria-label="生物外观演示">
          <button type="button" aria-pressed={walking} onClick={() => setWalking(!walking)}>步态预览</button>
          <button type="button" aria-pressed={autoRotate} onClick={() => setAutoRotate(!autoRotate)}>自动环绕</button>
        </div>}
        <p className="paleo-note">{profile.sizeNote} {profile.reconstructionNote}</p><PaleoAssetAttribution speciesId={speciesId} />
        <h3>从证据到外观</h3><ul className="paleo-evidence">{profile.evidenceNotes.map((note, index) => <li key={index}>
          <span className="paleo-confidence">{confidenceLabels[note.confidence]}</span>{note.claim}
        </li>)}</ul>
        <details><summary className="paleo-note">资料来源与年代说明</summary><p className="paleo-note">{profile.ageNote}</p>
          <ul className="paleo-sources">{profile.sourceLinks.map(source => <li key={source.id}><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></li>)}</ul>
        </details>
        <div className="paleo-links">
          {profile.ironCharacterId && <a className="paleo-action" href={forgeCharacterHref(speciesId)}>用对应机械角色进入 Iron</a>}
          {earthHref && <a className="paleo-action" href={earthHref}>在 Earth 查看同一物种</a>}
        </div>
        <p className="paleo-note">主场景的仿生外观用于漫游；变形、战斗和结构检查显示原机械部件。</p>
      </aside>
    </div>
  </main>;
}
