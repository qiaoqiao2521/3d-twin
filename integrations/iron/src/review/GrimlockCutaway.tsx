import { useEffect, useRef, useState } from 'react';
import { Box3, Color, DirectionalLight, GridHelper, HemisphereLight, PerspectiveCamera, Scene,
  Vector3, WebGLRenderer } from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import type { GrimForm } from '../forge/grimlockCommandStance';
import { createGroundedGrimlockSnapshot, fitGrimlockInspection, makeGrimlockCutawayModel, type CutawayModule, type CutawayView } from './grimlockCutawayModel';
import './grimlockCutaway.css';

type Selection=CutawayModule|'all';
type ModuleList=ReturnType<typeof makeGrimlockCutawayModel>['list'];
type StageInput={form:GrimForm;select:Selection;explosion:number;view:CutawayView;resetCount:number};
type StageController={apply:(state:StageInput)=>void; dispose:()=>void};
const directions:Record<CutawayView,Vector3>={
  threeQuarter:new Vector3(.73,.36,1),front:new Vector3(0,.10,1),
  side:new Vector3(1,.13,0),rear:new Vector3(.31,.22,-1),
};
const presets = [
  ['threeQuarter','斜前方'],['front','正面'],['side','侧面'],['rear','背面'],
] as const;

const labels:Record<CutawayModule,readonly [string,string]>={
  skull:['颅骨与上颚','右腕颅颚组件'],
  jaw:['下颌与转轴','右腕下颚机构'],
  eyes:['眼窝与眼灯','右腕颅颚眼灯'],
  foreclaw:['前爪与肘','前臂与爪'],
  spine:['脊背护甲','背架与护板'],
  shoulder:['肩带与胸骨','肩带与躯干'],
  hip:['骨盆与承力架','髋座与承力架'],
  hindLeg:['后腿与承重关节','承重腿与关节'],
  hindFoot:['后足与趾爪','足底与趾爪'],
  tail:['分节重尾','左腕尾钳'],
  helm:['藏位冠壳','独立冠盔'],
  throat:['口腔内连接','右腕腕座与内件'],
  structure:['辅架与连接件','辅架与连接件'],
};
const moduleLabel=(id:CutawayModule,f:GrimForm)=>labels[id][f==='beast'?0:1];
const moduleSummary=(id:Selection)=>id==='all'
  ? '先看合体轮廓，再选择一个总成检查装配。'
  : /jaw|skull|throat/.test(id)
    ? '从侧面检查咬合、关节座与颅颚连接。'
    : /hind|hip/.test(id)
      ? '从侧面检查髋部、胫部与末端足爪的承力路径。'
      : '切至背面或侧面，检查这个总成的安装方向和相邻接口。';

function makeStage(host:HTMLDivElement, setList:(modules:ModuleList)=>void, setStatus:(status:string)=>void):StageController {
  const renderer=new WebGLRenderer({antialias:true,powerPreference:'low-power'});
  const scene=new Scene(), camera=new PerspectiveCamera(38,1,.035,180);
  const empty=new Box3(), grid=new GridHelper(15,30,0x4b6675,0x324854);
  scene.background=new Color('#101d29');
  grid.position.y=-.009;
  scene.add(grid,new HemisphereLight(0xe6efff,0x615046,2.28));
  const key=new DirectionalLight(0xffefd1,2.1);
  const fill=new DirectionalLight(0xb4d7ff,1.65);
  key.position.set(3,7,6);fill.position.set(-4,3,-5);
  scene.add(key,fill);
  const controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=false;
  controls.screenSpacePanning=true;
  controls.minDistance=.3;
  controls.maxDistance=75;
  const byForm=new Map<GrimForm,ReturnType<typeof makeGrimlockCutawayModel>>();
  let current:ReturnType<typeof makeGrimlockCutawayModel>|undefined, state:StageInput|undefined;
  let disposed=false,lost=false;
  const render=()=>{if(!disposed&&!lost)renderer.render(scene,camera);};
  const resize=()=>{
    const w=host.clientWidth,h=host.clientHeight;
    if(w<1||h<1||disposed)return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.75));
    renderer.setSize(w,h,false);
    const nextAspect=w/h,lastAspect=camera.aspect;camera.aspect=nextAspect;camera.updateProjectionMatrix();
    if(current&&state&&Math.abs(nextAspect-lastAspect)>.08){
      const keepAngle=camera.position.clone().sub(controls.target);
      frame(current.layout(state.select,state.explosion/100),keepAngle.lengthSq()>.01?keepAngle:directions[state.view]);
    }
    render();
  };
  const onLost=(event:Event)=>{event.preventDefault();lost=true;setStatus('图形上下文已中断，等待恢复。');};
  const onRestored=()=>{lost=false;setStatus('');resize();};
  renderer.domElement.className='cutawayCanvas';
  renderer.domElement.setAttribute('aria-label','钢锁三维检查画面');
  renderer.domElement.addEventListener('webglcontextlost',onLost);
  renderer.domElement.addEventListener('webglcontextrestored',onRestored);
  host.append(renderer.domElement);
  controls.addEventListener('change',render);
  const observer=typeof ResizeObserver==='undefined'?null:new ResizeObserver(resize);
  if(observer)observer.observe(host);
  else window.addEventListener('resize',resize);
  resize();
  function frame(bounds:Box3,dir:Vector3){
    if(bounds.isEmpty())return;
    const {center,eye}=fitGrimlockInspection(bounds,dir,camera.aspect,camera.fov);
    controls.target.copy(center);
    camera.position.copy(eye);
    controls.update();
  }
  return {
    apply(next){
      if(disposed)return;
      const changedForm=state?.form!==next.form;
      if(changedForm){
        let target=byForm.get(next.form);
        if(!target){
          const snapshot=createGroundedGrimlockSnapshot(next.form);
          try { target=makeGrimlockCutawayModel(snapshot,next.form);byForm.set(next.form,target); }
          catch (error) { snapshot.dispose(); throw error; }
        }
        if(current) scene.remove(current.root);
        current=target;scene.add(current.root);setList(current.list);
      }
      const amount=next.explosion/100;
      const focus=next.select!=='all'&&!current?.list.some(x=>x.id===next.select)?'all':next.select;
      const bounds=current?.layout(focus,amount)??empty;
      grid.visible=focus==='all'&&amount===0;
      if(changedForm||state?.select!==next.select||state?.view!==next.view||state?.resetCount!==next.resetCount||
        (!!state?.explosion)!==!!next.explosion){
        const framing=amount&&focus==='all'&&current?current.layout('all',1):bounds;
        frame(framing,directions[next.view]);
        if(framing!==bounds)current?.layout(focus,amount);
      }
      state=next;if(!lost)setStatus('');render();
    },
    dispose(){
      disposed=true;
      observer?.disconnect();
      window.removeEventListener('resize',resize);
      controls.removeEventListener('change',render);controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost',onLost);
      renderer.domElement.removeEventListener('webglcontextrestored',onRestored);
      for(const m of byForm.values()){scene.remove(m.root);m.dispose();}
      byForm.clear();
      grid.geometry.dispose();grid.material.dispose();
      renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove();
    }
  };
}

export default function GrimlockCutaway() {
  const [form,setForm]=useState<GrimForm>('beast'),[select,setSelect]=useState<Selection>('all');
  const [explosion,setExplosion]=useState(0),[view,setView]=useState<CutawayView>('threeQuarter');
  const [resetCount,setResetCount]=useState(0),[list,setList]=useState<ModuleList>([]),[status,setStatus]=useState('');
  const host=useRef<HTMLDivElement>(null),stage=useRef<StageController|null>(null);
  useEffect(()=>{
    try {if(host.current)stage.current=makeStage(host.current,setList,setStatus);}
    catch {setStatus('当前设备无法打开三维检查。请使用支持 WebGL 的浏览器。');}
    return()=>{stage.current?.dispose();stage.current=null;};
  },[]);
  useEffect(()=>{
    try {stage.current?.apply({form,select,explosion,view,resetCount});}
    catch {setStatus('没有读到当前形态的模型。可复位后再试。');}
  },[form,select,explosion,view,resetCount]);
  const changeForm=(f:GrimForm)=>{
    if(f===form)return;
    setForm(f);setSelect('all');setExplosion(0);setView('threeQuarter');
  };
  const reset=()=>{setSelect('all');setExplosion(0);setView('threeQuarter');setResetCount(x=>x+1);};
  useEffect(()=>{
    const exit=(event:KeyboardEvent)=>{
      if(event.key==='Escape'&&!event.defaultPrevented)window.location.assign(`${window.location.pathname}?mode=iron`);
    };
    window.addEventListener('keydown',exit);
    return()=>window.removeEventListener('keydown',exit);
  },[]);
  return <main className="cutawayPage">
    <header className="cutawayHeader">
      <div><div className="cutawayEyebrow">机体检查 · 钢锁</div><h1>钢锁结构检视</h1>
      <p>从实际模型中拆看关节和连接。不播放战斗、变形或攻击特效。</p></div>
      <a className="cutawayExit" href={`${window.location.pathname}?mode=iron`} title="Esc 返回游戏">返回游戏</a>
    </header>
    <div className="cutawayLayout">
      <section className="cutawayPlate" aria-label="钢锁显示区">
        <div className="cutawayStageHeader"><strong>{form==='beast'?'霸王龙形态':'机器人形态'}</strong>
          <span>{explosion?'分件预览':'装配原位'} · {select==='all'?'完整机体':'仅所选总成'}</span></div>
        <div className="cutawayStage" ref={host}>{status&&<p className="cutawayError" role="status">{status}</p>}</div>
        <div className="cutawayHint">拖动旋转 · 滚轮或双指缩放 · 双指平移</div>
      </section>
      <aside className="cutawayTools" aria-label="检查控制">
        <fieldset><legend>形态</legend><div className="cutawayButtons">{([
          ['beast','霸王龙'],['robot','机器人']
        ] as const).map(([k,v])=><button type="button" aria-pressed={form===k} onClick={()=>changeForm(k)} key={k}>{v}</button>)}</div></fieldset>
        <fieldset><legend>观察方向</legend><div className="cutawayButtons viewButtons">
          {presets.map(([k,v])=><button type="button" aria-pressed={view===k}
            onClick={()=>{setView(k);setResetCount(x=>x+1);}} key={k}>{v}</button>)}</div></fieldset>
        <label className="cutawayControl" htmlFor="cutaway-assembly">隔离总成
          <select id="cutaway-assembly" disabled={!list.length} value={select} onChange={e=>{setSelect(e.currentTarget.value as Selection);setExplosion(0);}}>
            <option value="all">显示全部总成</option>
            {list.slice().sort((a,b)=>Object.keys(labels).indexOf(a.id)-Object.keys(labels).indexOf(b.id)).map(({id,parts})=><option value={id} key={id}>{moduleLabel(id,form)}（{parts} 件）</option>)}
          </select>
        </label>
        <p className="cutawayExplain">{moduleSummary(select)}</p>
        <label className="cutawayControl" htmlFor="cutaway-offset"><span>拆解预览 <output htmlFor="cutaway-offset">{explosion}%</output></span>
          <input id="cutaway-offset" disabled={!list.length||select!=='all'} type="range" min="0" max="100" value={explosion}
            onChange={e=>setExplosion(Number(e.currentTarget.value))}/></label>
        <p className="cutawayExplain">0% 恢复真实装配；位移只作用于本页副本。隔离时总成保持原位。</p>
        <button type="button" className="cutawayReset" onClick={reset}>复位视图</button>
      </aside>
    </div>
  </main>;
}
