import React, {useEffect, useRef, useState} from 'react';
import {ArrowLeft, Aperture, Layers3, RotateCcw, Rotate3D, ScanLine, X} from 'lucide-react';
import {mountG1, type G1Command, type G1Readout} from './g1Stage';

const descriptions={
  head:'弧面烟色视窗包住内侧镜组。拖动模型，从侧面观察导光环和镜片之间的空间。',
  hand:'掌座与七个指节一起显示。拇指三节，食指和中指各两节。拖动观察指间的间隙。',
  knee:'转动模型，查看轴盖与膝关节的层次。轴盖随原始关节移动，不计入工程模型。'
};

// No document-level styles or global keyboard handlers. The engineering
// viewport and this presentation are mutually exclusive (one GL context).
export default function G1Exhibit({url,onExit}:{url:string;onExit:()=>void}){
  const host=useRef<HTMLDivElement>(null);
  const api=useRef<ReturnType<typeof mountG1>|null>(null);
  const [pick,setPick]=useState<G1Readout|null>(null);
  const [status,setStatus]=useState<'loading'|'ready'|'error'>('loading');
  const [attempt,retry]=useState(0);
  const [orbit,rotate]=useState(false),[spread,explode]=useState(false),[scan,inspect]=useState(false);
  const [pure,setPure]=useState(false);
  useEffect(()=>{
    setStatus('loading');setPick(null);rotate(false);explode(false);inspect(false);
    let live=true;
    try{
      api.current=mountG1(host.current!,url,setPick,()=>{if(live)setStatus('ready')},()=>{if(live)setStatus('error')});
    }catch{setStatus('error')}
    return ()=>{live=false;api.current?.dispose();api.current=null};
  },[url,attempt]);

  function act(command:G1Command){
    if(!api.current || status!=='ready')return;
    if(command==='reset'){rotate(false);explode(false);inspect(false)}
    if(command==='orbit')rotate(!orbit);
    if(command==='spread')explode(!spread);
    if(command==='scan')inspect(!scan);
    api.current.command(command);
  }
  return <section data-g1-exhibit={status} data-pure={pure} className="g1-room" aria-label="宇树 G1 展示">
    <style>{`
      .g1-room{position:relative;isolation:isolate;display:grid;width:100%;height:100%;min-height:0;background:#07101a;color:#eef6ff;overflow:hidden;font-family:Inter,system-ui,sans-serif}
      .g1-room .g1-view{position:absolute;inset:0;min-width:0;min-height:0}
      .g1-room .g1-back,.g1-room .g1-tools,.g1-room .g1-caption,.g1-room .g1-pure{position:absolute;z-index:1}
      .g1-room button{display:inline-flex;gap:7px;align-items:center;justify-content:center;white-space:nowrap;min-height:43px;min-width:43px;color:#d6e8f8;font-size:13px;line-height:1;transition:background .18s,color .18s;cursor:pointer}
      .g1-room button:disabled{cursor:wait;opacity:.48}
      .g1-room button:focus-visible,.g1-room canvas:focus-visible{outline:2px solid #73d8ff;outline-offset:-3px}
      .g1-room .g1-back{top:18px;left:clamp(14px,3.2vw,70px);font-weight:500}
      .g1-room .g1-pure{top:18px;right:clamp(14px,3.2vw,70px);border-radius:50%;background:#0b152268;border:1px solid #d8eaff22}
      .g1-room .g1-tools{bottom:24px;right:clamp(14px,3.2vw,70px);display:flex;align-items:center;background:#07111ae0;border:1px solid #bce9ff38;border-radius:30px;padding:3px}
      .g1-room .g1-tools button{padding:0 14px;border-radius:24px}
      .g1-room .g1-back{border-radius:6px;padding:0 7px}
      .g1-room .g1-caption{left:clamp(14px,3.2vw,70px);bottom:38px;width:min(28%,350px);text-shadow:0 2px 14px #030911}
      .g1-room .g1-kicker{font-family:monospace;font-size:11px;letter-spacing:.18em;color:#aed9ef;display:flex;align-items:center;gap:12px;height:20px}
      .g1-room .g1-kicker:before{content:'';width:25px;display:inline-block;height:1px;background:currentColor}
      .g1-room h1{font-size:clamp(32px,4vw,66px);font-weight:660;line-height:1.1;letter-spacing:-.055em;margin:14px 0}
      .g1-room .g1-detail h1{font-size:clamp(23px,2.4vw,40px);overflow-wrap:anywhere}
      .g1-room .g1-dismiss{position:absolute;right:0;top:-9px;background:#08131c90;border-radius:50%}
      .g1-room .g1-text{color:#cddeeb;font-size:14px;line-height:1.7;margin-bottom:14px;text-wrap:pretty}
      .g1-room .g1-features{display:flex;gap:7px;margin:18px 0 12px}
      .g1-room .g1-features button{border:1px solid #cee2ef4a;border-radius:7px;padding:0 14px;background:#08121dc7}
      @media(hover:hover){.g1-room button:enabled:hover{color:#07101d;background:#b6e6fa;text-shadow:none}}
      .g1-room button[aria-pressed=true]{color:#07101d;background:#b6e6fa;text-shadow:none}
      .g1-room .g1-note{font-size:12px;color:#b4c6d7;line-height:1.5}
      @media(min-width:921px) and (min-height:471px){
        .g1-room .g1-caption:before{content:'';position:absolute;z-index:-1;pointer-events:none;inset:-32% -25% -68% -50%;background:radial-gradient(ellipse farthest-side at 38% 59%,#020912ee 0%,#020912ad 54%,#02091200 100%)}
      }
      .g1-room .g1-notice{position:absolute;inset:0;display:grid;place-content:center;text-align:center;gap:18px;padding:24px;background:#081320;z-index:0}
      .g1-room .g1-notice button{border:1px solid #aac7e477;border-radius:6px}
      .g1-room[data-pure=true] .g1-view{inset:0}
      @media(max-width:920px) and (min-height:471px){
        .g1-room .g1-view{bottom:212px}
        .g1-room .g1-back,.g1-room .g1-pure{top:4px}
        .g1-room .g1-pure{background:#0b152290}
        .g1-room .g1-tools{bottom:161px;left:50%;transform:translateX(-50%);width:max-content;right:auto;padding:2px;background:#0b152290;border-color:#c5e5fd36}
        .g1-room .g1-tools button{padding:0 12px;font-size:12px}
        .g1-room .g1-caption{bottom:0;left:0;padding:8px 18px 10px;width:100%;height:157px;background:#07101a}
        .g1-room .g1-dismiss{right:14px;top:1px}
        .g1-room .g1-kicker{font-size:10px;letter-spacing:.13em}
        .g1-room .g1-caption h1{font-size:26px;margin:3px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .g1-room .g1-text{margin:0;font-size:12px;line-height:1.4}
        .g1-room .g1-features{margin:7px 0 0}
        .g1-room .g1-features button{flex:1}
        .g1-room .g1-note{display:none}
      }
      @media(max-width:400px){.g1-room .g1-tools button{padding:0 9px}}
      @media(max-width:354px){.g1-room .g1-tools button span{display:none}}
      @media(max-height:470px){
        .g1-room .g1-caption{width:185px;bottom:7px;left:10px}
        .g1-room .g1-view{left:194px;right:73px}
        .g1-room .g1-caption h1{font-size:20px;margin:5px 0;overflow-wrap:anywhere}
        .g1-room .g1-text,.g1-room .g1-note,.g1-room .g1-kicker,.g1-room .g1-tools button span{display:none}
        .g1-room .g1-features{margin:6px 0}.g1-room .g1-features button{padding:0 7px;font-size:11px}
        .g1-room .g1-tools{right:9px;bottom:7px;flex-direction:column;padding:0}
        .g1-room .g1-tools button{padding:0;min-height:35px}
        .g1-room .g1-back,.g1-room .g1-pure{top:4px}
        .g1-room .g1-back{left:11px}.g1-room .g1-pure{right:9px}
      }
    `}</style>
    <div className="g1-view" ref={host}/>
    {status!=='ready'&&<div className="g1-notice" role="status">
      {status==='error'?<>模型或显示环境不兼容，请重试或回到工程视图。<button onClick={()=>retry(n=>n+1)}>重新载入</button></>:'正在装配 G1…'}
    </div>}
    <button type="button" className="g1-pure" aria-label="纯景" aria-pressed={pure} title="纯景" onClick={()=>setPure(!pure)}>{pure?<X size={18}/>:<Aperture size={18}/>}</button>
    {(!pure||status==='error')&&<button type="button" className="g1-back" onClick={onExit}><ArrowLeft size={17}/>返回工程视图</button>}
    {!pure&&status==='ready'&&<>
      <div className="g1-tools" role="group" aria-label="模型控制">
        <button aria-pressed={orbit} aria-label="旋转" onClick={()=>act('orbit')}><Rotate3D size={17}/><span>旋转</span></button>
        <button aria-pressed={spread} aria-label="分解" onClick={()=>act('spread')}><Layers3 size={17}/><span>分解</span></button>
        <button aria-pressed={scan} aria-label="扫描" onClick={()=>act('scan')}><ScanLine size={17}/><span>扫描</span></button>
        <button aria-label="复位" onClick={()=>act('reset')}><RotateCcw size={17}/><span>复位</span></button>
      </div>
      <div className={'g1-caption'+(pick?' g1-detail':'')}>
        {pick&&<button className="g1-dismiss" aria-label="返回全身" onClick={()=>act('full')}><X size={16}/></button>}
        <div className="g1-kicker">{pick?pick.count+' 件 · '+pick.triangles.toLocaleString('en-US')+' 三角面':'UNITREE   /   29 DOF'}</div>
        <h1 aria-live="polite">{pick?.title||'宇树 G1'}</h1>
        <p className="g1-text">{pick?.focus?descriptions[pick.focus]:pick?'已选中原始网格。拖动旋转，滚轮或双指缩放。':'点按部件，近看烟色视窗、镜组与三指灵巧手。'}</p>
        <div className="g1-features" role="group" aria-label="部件导览">
          {([['head','头部'],['hand','灵巧手'],['knee','膝关节']] as const).map(([id,title])=>
            <button key={id} aria-pressed={pick?.focus===id} onClick={()=>act(id)}>{title}</button>)}
        </div>
        <p className="g1-note">仅作展示 · 光学件与轴盖不计入原始网格</p>
      </div>
    </>}
  </section>;
}
