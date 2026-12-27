import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CybertronForgeViewport, type CybertronForgeHandle, type ForgeCameraPreset, type ForgeTelemetryRefs, type InspectRenderMode,
} from '../components/CybertronForgeViewport';
import { FORGE_CHARACTER_ROSTER, type CybertronCharacterId } from '../forge/forgeCharacters';
import { DEFAULT_ENGINEERING_LAB_STATE } from '../forge/caeAndPhysicsLab';
import { initialForgeCharacter } from '../paleo/paleoIntegration';
import { buildIronInspection, resolveIronPart } from './ironStructure';
import upstream from '../../SOURCE.json';

function initialInspectCharacter(search: string): CybertronCharacterId {
  const req = new URLSearchParams(search).get('character');
  if (req && FORGE_CHARACTER_ROSTER.some(c => c.id === req)) return req as CybertronCharacterId;
  return initialForgeCharacter(search);
}

const LAB = {...DEFAULT_ENGINEERING_LAB_STATE, horrorAudioEnabled:false, motionBlur:0, bloomStrength:.12};
const RENDER_MODES = [
  ['normal','正常材质'], ['clay','纯灰模（无特效）'], ['silhouette','纯轮廓（无特效）']
] as const satisfies readonly (readonly [InspectRenderMode, string])[];
const CAMERAS = [
  ['hero_low','角色全景'], ['highway_chase','追随'], ['bullet_time_orbit','环绕'],
  ['battlemask_closeup','面部'], ['matrix_closeup','胸部'], ['over_shoulder_combat','越肩'], ['rear_wings','背部']
] as const satisfies readonly (readonly [ForgeCameraPreset, string])[];

export default function NativeInspection() {
  const [character,setCharacter] = useState<CybertronCharacterId>(()=>initialInspectCharacter(location.search));
  const [camera,setCamera] = useState<ForgeCameraPreset>('hero_low');
  const [renderMode,setRenderMode] = useState<InspectRenderMode>('normal');
  const [progress,setProgress] = useState(0);
  const [part,setPart] = useState<string|null>(null);
  const [isolated,setIsolated] = useState(false);
  const [query,setQuery] = useState('');
  const [group,setGroup] = useState('');
  const [limit,setLimit] = useState(60);
  const [paused,setPaused] = useState(false);
  const [hidden,setHidden] = useState(document.hidden);
  const [ready,setReady] = useState(false);
  const forge = useRef<CybertronForgeHandle|null>(null);
  const telemetry = useRef<ForgeTelemetryRefs>({scrubberInput:null, progressReadout:null, speedReadout:null, phaseReadout:null});
  const snapshot = useMemo(()=>buildIronInspection(character,upstream.revision),[character]);
  const groups = useMemo(()=>snapshot.nodes.filter(n=>n.kind==='assembly'&&n.parentId===snapshot.objectId),[snapshot]);
  const parts = useMemo(()=>snapshot.nodes.filter(n=>n.kind==='part'&&(!group||n.parentId===group)&&
    (!query||`${n.name} ${n.id}`.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()))),[snapshot,query,group]);
  const release = paused || hidden;

  useEffect(()=>{
    const sync = ()=>{ if (document.hidden) setReady(false); setHidden(document.hidden); };
    document.addEventListener('visibilitychange',sync);
    return ()=>document.removeEventListener('visibilitychange',sync);
  },[]);

  function selectCharacter(next:CybertronCharacterId) {
    if(next===character)return;
    setCharacter(next);setReady(false);setProgress(0);setPart(null);setIsolated(false);setQuery('');setGroup('');setLimit(60);
  }
  function choosePart(id:string,isolate=false) {
    const sourceId=resolveIronPart(snapshot,id);
    if(sourceId===null)return;
    forge.current?.resetInspection();
    if(isolate)forge.current?.isolateInspectionPart(sourceId);
    else forge.current?.selectInspectionPart(sourceId);
    setPart(id);setIsolated(isolate);
  }

  return <div className="iron-native-inspect h-full min-h-0" data-testid="iron-native-inspection">
    <div className="relative min-h-0 min-w-0 bg-[#03060c]" aria-label="程序角色三维视口">
      {release ? <p className="absolute inset-0 grid place-content-center text-sm text-slate-300" role="status">视口已暂停，GPU 场景已卸载。</p>
        : <CybertronForgeViewport key={character} characterId={character} speedMultiplier={1} xrayGroup={null}
          activeCameraPreset={camera} hudHidden tacticalScannerEnabled={false} labOpen={false} labState={LAB}
          forgeHandleRef={forge} telemetryRefs={telemetry} onChangeXRayGroup={()=>{}}
          onReady={handle=>{
            handle.setMuted(true);handle.setCameraPreset(camera);handle.setInspectRenderMode(renderMode);handle.scrubTo(progress);
            if(part){const id=resolveIronPart(snapshot,part);if(id!==null){if(isolated)handle.isolateInspectionPart(id);else handle.selectInspectionPart(id);}}
            setReady(true);
          }}/>}
    </div>
    <aside className="min-h-0 overflow-auto border-white/10 bg-slate-900 p-3 text-xs">
      <h2 className="text-sm font-semibold">程序装配检查</h2>
      <p className="my-2 text-slate-400">来源：iron <code>{upstream.revision.slice(0,8)}</code> · 虚构角色 · 无实体证据。蓝图分组不是 CAD 装配 BOM。</p>
      <label className="iron-inspection-field">角色<select aria-label="角色" value={character} onChange={e=>selectCharacter(e.target.value as CybertronCharacterId)}>
        {FORGE_CHARACTER_ROSTER.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select></label>
      <label className="iron-inspection-field">镜头<select aria-label="镜头" value={camera} onChange={e=>{const next=e.target.value as ForgeCameraPreset;setCamera(next);forge.current?.setCameraPreset(next);}}>
        {CAMERAS.map(([id,label])=><option value={id} key={id}>{label}</option>)}</select></label>
      <label className="iron-inspection-field">材质模式<select aria-label="材质模式" value={renderMode} onChange={e=>{const next=e.target.value as InspectRenderMode;setRenderMode(next);forge.current?.setInspectRenderMode(next);}}>
        {RENDER_MODES.map(([id,label])=><option value={id} key={id}>{label}</option>)}</select></label>
      <label className="iron-inspection-field">变形进度 <output>{progress.toFixed(2)}</output><input type="range" aria-label="变形进度" value={progress} min={0} max={1} step={.01} disabled={!ready}
        onChange={e=>{const value=Number(e.target.value);setProgress(value);forge.current?.scrubTo(value);}}/></label>
      <div className="my-2 flex flex-wrap gap-1">
        <button type="button" onClick={()=>{if(!paused)setReady(false);setPaused(!paused);}}>{paused?'恢复视口':'暂停视口'}</button>
        <button type="button" disabled={!ready||!part} onClick={()=>part&&choosePart(part,!isolated)}>{isolated?'取消隔离':'仅显示所选部件'}</button>
        <button type="button" disabled={!ready||!part} onClick={()=>{forge.current?.resetInspection();setPart(null);setIsolated(false);}}>恢复全部显示</button>
      </div>
      <label className="iron-inspection-field">分组<select aria-label="分组" value={group} onChange={e=>{setGroup(e.target.value);setLimit(60);}}>
        <option value="">全部蓝图分组</option>{groups.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label>
      <label className="iron-inspection-field">搜索部件<input aria-label="搜索部件" value={query} type="search" placeholder="名称或编号" onChange={e=>{setQuery(e.target.value);setLimit(60);}}/></label>
      <p className="my-2 text-slate-400" role="status">{parts.length} 个程序部件{ready?' · 已就绪':''}</p>
      <ul className="space-y-1" aria-label="程序部件">
        {parts.slice(0,limit).map(node=><li key={node.id}><button type="button" title={node.id} className="w-full text-left"
          aria-pressed={part===node.id} disabled={!ready} onClick={()=>choosePart(node.id)}>{node.name}</button></li>)}
      </ul>
      {parts.length>limit&&<button type="button" className="mt-2" onClick={()=>setLimit(n=>n+60)}>加载更多</button>}
    </aside>
  </div>;
}
