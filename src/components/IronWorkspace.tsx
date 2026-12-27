import { lazy, Suspense, Component, type ReactNode } from 'react';
import type { IronRoute, WorkspaceRoute } from '../utils/workspaceRoutes';
import '../../integrations/iron/src/index.css';

const Forge = lazy(()=>import('../../integrations/iron/src/App'));
const Inspection = lazy(()=>import('../../integrations/iron/src/embed/NativeInspection'));
const Paleo = lazy(()=>import('../../integrations/iron/src/paleo/PaleoReview'));
const Awakening = lazy(()=>import('../../integrations/iron/src/embed/OptimusAwakening'));
const Dragon = lazy(()=>import('../../integrations/iron/src/embed/BlackCopperDragonView'));
const Cutaway = lazy(()=>import('../../integrations/iron/src/review/GrimlockCutaway'));

const ROUTES = [
  ['forge','Forge 角色与变形'],['dragon','黑铜银鬃龙 · 万壑风生'],['awakening','擎天柱 · 觉醒镜头'],['inspect','装配检查'],['paleo','古生物外观'],['cutaway','钢锁剖视']
] as const;

class IronViewBoundary extends Component<{children:ReactNode},{error:boolean}> {
  state={error:false};
  static getDerivedStateFromError(){return {error:true};}
  render(){
    return this.state.error
      ? <p role="alert" className="grid h-full place-content-center p-6 text-slate-200">三维视口未能启动。请检查浏览器 WebGL，或切换到另一个工作空间。</p>
      : this.props.children;
  }
}

export default function IronWorkspace({route,navigate}:{route:IronRoute;navigate:(next:WorkspaceRoute)=>void}){
  const current=route.ironView||'forge';
  return <section className="iron-module dark relative flex h-full min-h-0 flex-col overflow-hidden" aria-label="iron · 虚拟角色" data-iron-native={current}>
    <nav aria-label="iron 分区" className="shrink-0 flex flex-wrap items-center gap-1 border-b border-slate-700 bg-[#101923] p-1">
      {ROUTES.map(([id,label])=><button type="button" key={id} aria-pressed={current===id}
        onClick={()=>navigate(id==='forge'?{workspace:'iron'}:{workspace:'iron',ironView:id})}
        className={`rounded px-2.5 py-1.5 text-xs ${current===id?'bg-amber-500/15 text-amber-200':'text-slate-300 hover:text-white'}`}>{label}</button>)}
      <span className="ml-auto hidden px-2 text-xs text-slate-400 md:inline">程序虚拟形体 · 不代表真实设备</span>
    </nav>
    <div className="relative min-h-0 flex-1 overflow-hidden">
      <IronViewBoundary key={current}>
        <Suspense fallback={<p role="status" className="grid h-full place-content-center text-sm text-slate-300">正在打开虚拟角色…</p>}>
          {current==='dragon'?<Dragon/>:current==='awakening'?<Awakening/>:current==='inspect'?<Inspection/>:current==='paleo'?<Paleo/>:current==='cutaway'?<Cutaway/>:<Forge/>}
        </Suspense>
      </IronViewBoundary>
    </div>
  </section>;
}
