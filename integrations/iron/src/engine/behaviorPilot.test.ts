import test from 'node:test';
import assert from 'node:assert/strict';
import { IronBehaviorPilot, OPTIMUS_BEHAVIOR, compileSpec, replayBehavior, type PilotEvent } from './behaviorPilot';

test('Optimus scripted states and replay are deterministic', () => {
  const events: PilotEvent[] = ['target_seen','incoming','clear','in_range','done','lost'];
  const first=replayBehavior(events), second=replayBehavior(events);
  assert.deepEqual(first,second);
  assert.equal(first.state,'search');
  assert.deepEqual(first.trace.filter(item=>item.command).map(item=>item.command),
    ['cycleTarget','combatGuard','tacticalSkill']);
});
test('events out of order do not send gameplay commands', () => {
  const pilot = new IronBehaviorPilot();
  const first=pilot.send('in_range');
  assert.equal(first.accepted,false);
  assert.equal(first.command,null);
  assert.equal(pilot.snapshot().state,'search');
  assert.equal(pilot.send('target_seen').to,'track');
  assert.equal(pilot.send('lost').to,'search');
});
test('invalid definitions fail closed before gameplay starts', () => {
  const copy=()=>JSON.parse(JSON.stringify(OPTIMUS_BEHAVIOR));
  const badDestination=copy();badDestination.states[0].on[0].to='ghost';
  assert.throws(()=>compileSpec(badDestination),/missing state/i);
  const duplicateEvent=copy();duplicateEvent.states[0].on.push({event:'target_seen',to:'track'});
  assert.throws(()=>compileSpec(duplicateEvent),/duplicate event/i);
  const badCommand=copy();badCommand.states[0].on[0].command='overrideEngine';
  assert.throws(()=>compileSpec(badCommand),/unknown host command/i);
  const unreachable=copy();unreachable.states[0].on=[];
  assert.throws(()=>compileSpec(unreachable),/unreachable/i);
});
test('trace is bounded and reset does not trigger a host action', () => {
  const pilot=new IronBehaviorPilot();
  for(let i=0;i<110;i++)pilot.send('done');
  assert.equal(pilot.snapshot().trace.length,48);
  pilot.reset();
  assert.deepEqual(pilot.snapshot(),{state:'search',trace:[]});
});
