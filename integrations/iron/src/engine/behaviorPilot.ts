/**
 * Small deterministic text-authored statechart for Iron, inspired by AdamskAI.
 * Upstream is a MIT-licensed Unreal plugin, not a Three.js dependency.
 */
export type PilotEvent = 'target_seen' | 'incoming' | 'in_range' | 'clear' | 'lost' | 'done';
export type PilotCommand = 'cycleTarget' | 'combatGuard' | 'tacticalSkill';
export type PilotState = 'search' | 'track' | 'defend' | 'strike';
export interface Edge { event: PilotEvent; to: PilotState; command?: PilotCommand; }
export interface State { id: PilotState; on: readonly Edge[]; }
export interface Spec { initial: PilotState; states: readonly State[]; }
export interface Trace {
  seq: number; event: PilotEvent; from: PilotState; to: PilotState;
  command: PilotCommand | null; accepted: boolean;
}
export interface Snapshot { state: PilotState; trace: readonly Trace[]; }

export const OPTIMUS_BEHAVIOR: Spec = {
  initial: 'search', states: [
    { id:'search', on:[{event:'target_seen',to:'track',command:'cycleTarget'}] },
    { id:'track', on:[
      {event:'incoming',to:'defend',command:'combatGuard'},
      {event:'in_range',to:'strike',command:'tacticalSkill'},
      {event:'lost',to:'search'},
    ] },
    { id:'defend', on:[{event:'clear',to:'track'},{event:'lost',to:'search'}] },
    { id:'strike', on:[{event:'done',to:'track'},{event:'lost',to:'search'}] },
  ],
};
const EVENTS: ReadonlySet<string> = new Set(['target_seen','incoming','in_range','clear','lost','done']);
const COMMANDS: ReadonlySet<string> = new Set(['cycleTarget','combatGuard','tacticalSkill']);

/** Reject invalid, ambiguous and unreachable scripts before the first host action. */
export function compileSpec(spec: Spec): ReadonlyMap<PilotState,ReadonlyMap<PilotEvent,Edge>> {
  if (!spec || !Array.isArray(spec.states) || !spec.states.length || spec.states.length > 16)
    throw new Error('A behavior must contain 1–16 states');
  const states = new Map<PilotState, Map<PilotEvent, Edge>>();
  for (const state of spec.states) {
    if (!state.id || states.has(state.id)) throw new Error('Duplicate or empty state');
    if (!Array.isArray(state.on) || state.on.length > 16) throw new Error('Invalid transition count');
    const edges = new Map<PilotEvent, Edge>();
    for (const edge of state.on) {
      if (!EVENTS.has(edge.event) || edges.has(edge.event)) throw new Error('Unknown or duplicate event');
      if (edge.command && !COMMANDS.has(edge.command)) throw new Error('Unknown host command');
      edges.set(edge.event, {...edge});
    }
    states.set(state.id, edges);
  }
  if (!states.has(spec.initial)) throw new Error('Missing initial state');
  for (const edges of states.values())
    for (const edge of edges.values())
      if (!states.has(edge.to)) throw new Error('Transition to missing state: '+edge.to);
  const visited = new Set<PilotState>([spec.initial]);
  const queue: PilotState[] = [spec.initial];
  while (queue.length) {
    const id = queue.shift()!;
    for (const edge of states.get(id)!.values()) {
      if (!visited.has(edge.to)) { visited.add(edge.to); queue.push(edge.to); }
    }
  }
  if (visited.size !== states.size) throw new Error('Unreachable state');
  return states;
}
export class IronBehaviorPilot {
  private transitions: ReadonlyMap<PilotState,ReadonlyMap<PilotEvent,Edge>>;
  private state: PilotState;
  private log: Trace[] = [];
  private seq = 0;
  constructor(spec: Spec = OPTIMUS_BEHAVIOR) {
    this.transitions = compileSpec(spec); this.state = spec.initial;
  }
  send(event: PilotEvent): Trace {
    const edge = this.transitions.get(this.state)?.get(event);
    const trace: Trace = {
      seq:++this.seq, event, from:this.state, to:edge?.to ?? this.state,
      command:edge?.command ?? null, accepted:!!edge,
    };
    if (edge) this.state = edge.to;
    this.log.push(trace);
    if (this.log.length > 48) this.log.shift();
    return {...trace};
  }
  snapshot(): Snapshot { return {state:this.state,trace:this.log.map(x=>({...x}))}; }
  reset(): void { this.state='search'; this.seq=0; this.log=[]; }
}
/** No combat actions are dispatched when replaying a statechart. */
export function replayBehavior(events: readonly PilotEvent[], spec: Spec=OPTIMUS_BEHAVIOR): Snapshot {
  if (events.length > 10000) throw new RangeError('Replay too long');
  const pilot = new IronBehaviorPilot(spec);
  for (const event of events) pilot.send(event);
  return pilot.snapshot();
}
