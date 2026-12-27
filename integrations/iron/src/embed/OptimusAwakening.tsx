import {useEffect,useRef,useState} from 'react';
import {createAwakeningScene} from './optimusAwakeningScene';
import './optimusAwakening.css';

export default function OptimusAwakening(){
  const host=useRef<HTMLDivElement>(null);
  const scene=useRef<ReturnType<typeof createAwakeningScene>|null>(null);
  const [ready,setReady]=useState(false), [error,setError]=useState(false), [playing,setPlaying]=useState(false);
  const [pos,setPos]=useState(1), [clean,setClean]=useState(new URLSearchParams(location.search).get('film')==='1');
  const playback=useRef<number|undefined>(undefined);
  useEffect(()=>{
    if(!host.current)return;
    let s:ReturnType<typeof createAwakeningScene>|undefined;
    try {s=createAwakeningScene(host.current);scene.current=s;s.renderAt(1);setReady(true);}catch(err){console.error('[Iron awakening]',err);setError(true);}
    return ()=>{cancelAnimationFrame(playback.current??0);s?.dispose();scene.current=null;};
  },[]);
  useEffect(()=>{
    const onKey=(event:KeyboardEvent)=>{if(event.key==='Escape')setClean(false);};
    window.addEventListener('keydown',onKey);return ()=>window.removeEventListener('keydown',onKey);
  },[]);
  function seek(v:number){cancelAnimationFrame(playback.current??0);setPlaying(false);setPos(v);scene.current?.renderAt(v);}
  function play(){
    if(playing){cancelAnimationFrame(playback.current??0);setPlaying(false);return;}
    const start=performance.now();
    setPlaying(true);
    const tick=(t:number)=>{
      const u=Math.min(1,(t-start)/4200);
      setPos(u);scene.current?.renderAt(u);
      if(u<1)playback.current=requestAnimationFrame(tick);else setPlaying(false);
    };
    playback.current=requestAnimationFrame(tick);
  }
  async function capture(){
    if(!scene.current)return;
    const blob=await scene.current.capture(pos);
    if(!blob)return;
    const url=URL.createObjectURL(blob), a=document.createElement('a');
    a.href=url;a.download='Optimus_Forge_Awakening_1920x1080.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),2500);
  }
  return <section className={'awakening-view'+(clean?' awakening-clean':'')} data-awakening-ready={ready?'yes':'no'}>
    <div ref={host} className="awakening-stage" aria-label="擎天柱低视角觉醒镜头"/>
    {error && <p className="awakening-error" role="alert">无法启动实时铸造镜头。请确认浏览器已启用 WebGL 2。</p>}
    {!clean&&<footer className="awakening-controls" aria-label="铸造镜头控制">
      <div className="awakening-title"><small>IRON / CYBERTRON FORGE</small><strong>完全体觉醒</strong></div>
      <button type="button" disabled={!ready} onClick={play}>{playing?'暂停':'重播咬合'}</button>
      <label><span>装甲锁定</span><input aria-label="装甲锁定进度" type="range" min="0" max="1" step="0.01" value={pos} disabled={!ready} onChange={e=>seek(+e.currentTarget.value)}/></label>
      <button type="button" disabled={!ready} onClick={()=>setClean(true)}>纯画面</button>
      <button type="button" disabled={!ready} onClick={()=>void capture()}>导出 16:9</button>
    </footer>}
  </section>;
}
