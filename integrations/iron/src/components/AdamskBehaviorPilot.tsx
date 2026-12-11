import { useRef, useState } from 'react';
import { IronBehaviorPilot, replayBehavior, type PilotCommand, type PilotEvent } from '../engine/behaviorPilot';

type Props = { onCommand: (command: PilotCommand) => boolean };
const actions: readonly { event: PilotEvent; label: string }[] = [
  {event:'target_seen',label:'发现目标'},
  {event:'incoming',label:'受到威胁'},
  {event:'clear',label:'威胁解除'},
  {event:'in_range',label:'进入攻击范围'},
  {event:'done',label:'动作结束'},
  {event:'lost',label:'丢失目标'},
];

/** Only mounted when Optimus is in the existing Forge combat encounter. */
export function AdamskBehaviorPilot({ onCommand }: Props) {
  const pilot = useRef(new IronBehaviorPilot());
  const [snapshot, setSnapshot] = useState(() => pilot.current.snapshot());
  const [status, setStatus] = useState('事件驱动试验：尚未发出指令');

  const dispatch = (event: PilotEvent) => {
    const r = pilot.current.send(event);
    let message = r.accepted ? '状态转换成功' : '当前状态不接受该事件';
    if (r.command) {
      message = onCommand(r.command)
        ? '已请求宿主执行；命中、冷却与几何接触仍由原战斗引擎判断'
        : '宿主尚未就绪，未执行该指令';
    }
    setStatus(message);
    setSnapshot(pilot.current.snapshot());
  };
  const verify = () => {
    if (snapshot.trace[0]?.seq > 1) { setStatus('轨迹已截断；先重置，再执行完整序列验证'); return; }
    const repeated = replayBehavior(snapshot.trace.map(item => item.event));
    setStatus(JSON.stringify(repeated) === JSON.stringify(snapshot)
      ? '确定性回放一致（纯计算，不重复执行技能）'
      : '回放差异，请检查轨迹记录');
  };
  return <section
    aria-label="AdamskAI 状态图行为试验"
    className="absolute bottom-24 left-3 z-[60] max-h-[45vh] w-[min(330px,calc(100vw-1.5rem))] overflow-y-auto rounded-xl border border-cyan-300/30 bg-[#081923]/95 p-3 text-xs text-slate-100 shadow-2xl pointer-events-auto"
  >
    <div className="flex items-center justify-between gap-2">
      <strong>行为试验 · Optimus</strong><span className="font-mono text-cyan-300">{snapshot.state}</span>
    </div>
    <p className="mt-1 text-[11px] text-slate-300">可审计状态图 → 现有战斗入口；不替换角色动作或物理求解器。</p>
    <div className="mt-2 flex flex-wrap gap-1.5">
      {actions.map(item=><button type="button" key={item.event}
        onClick={()=>dispatch(item.event)}
        className="rounded border border-slate-500/50 bg-slate-800/90 px-2 py-1 hover:bg-cyan-900/80"
      >{item.label}</button>)}
    </div>
    <div className="mt-2 flex gap-2">
      <button type="button" onClick={verify} className="rounded bg-slate-700 px-2 py-1">验证回放</button>
      <button type="button" onClick={()=>{
        pilot.current.reset();setSnapshot(pilot.current.snapshot());
        setStatus('清空状态与记录，不改动场景');
      }} className="rounded bg-slate-700 px-2 py-1">重置</button>
    </div>
    <p role="status" className="mt-2 text-[11px] text-cyan-200">{status}</p>
    <ol aria-label="最近四条状态轨迹" className="mt-1 max-h-20 overflow-y-auto font-mono text-[10px] text-slate-400">
      {snapshot.trace.slice(-4).map(item=><li key={item.seq}>
        {item.seq} {item.from} / {item.event} → {item.to} {item.command ? '['+item.command+']' : ''}{item.accepted ? '' : '（拒绝）'}
      </li>)}
    </ol>
  </section>;
}
