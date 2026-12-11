import assert from 'node:assert/strict';
import {test} from 'node:test';
import {driveSpino,gateSpino,isSpinoKey,poseSpino,restSpino,validSpino,type SpinoMoor} from './spinosaurusActions';
import {replaySpino,type SpinoInput} from './spinosaurusReplay';

const turn=(t:number,sign=1):SpinoInput[]=>[{at:0,turn:sign},{at:t,turn:0}];
test('Spinosaurus keyboard is scoped, and physical motion/mark gates are different from immunity',()=>{
 for(const code of ['KeyR','KeyT','KeyF','KeyX','KeyU','KeyV','KeyB','KeyJ','KeyG','KeyO']){
  assert.ok(isSpinoKey('cybertron_forge_514','j_spinosaurus',code));
  assert.equal(isSpinoKey('transformium_glb','j_spinosaurus',code),false);
  assert.equal(isSpinoKey('cybertron_forge_514','j_velociraptor',code),false);
 }
 assert.match(gateSpino('moor',false,true,2.0,false,100)!,/先降速/);
 assert.match(gateSpino('ebb',true,true,0,true,100)!,/落定形态/);
 assert.match(gateSpino('ebb',false,false,0,true,100)!,/先进入/);
 assert.match(gateSpino('flood',false,true,0,true,99)!,/满枚蓄能/);
 assert.equal(gateSpino('flood',false,true,0,true,100),null);
 let d=restSpino();for(let i=0;i<60;i++)d=driveSpino(d,'robot',1,0,1/60);
 assert.ok(d.v>2.6&&d.z>2.08);const fwd=d.z;
 for(let i=0;i<117;i++)d=driveSpino(d,'robot',-1,0,1/60);
 assert.ok(d.v<-2.6&&d.z<fwd);
 for(const form of ['beast','robot'] as const){
  const u=poseSpino('fold',form,1,true,.53),v=poseSpino('ferry',form,1,true,.53),b=poseSpino('recede',form,1,true,.53);
  assert.equal(u.x,0);assert.equal(u.z,0);assert.ok(u.pose.fin<-.5);
  assert.ok(v.x>.85&&v.z>0);assert.ok(b.z<-.7&&b.x<.24);
 }
 const m:SpinoMoor={form:'robot',side:1,shallow:true,x:d.x,z:d.z,yaw:d.yaw,limit:4};
 assert.ok(validSpino(m,'robot',1,true,d,3));
 assert.equal(validSpino(m,'robot',1,false,d,3),false);
 assert.equal(validSpino(m,'robot',-1,true,d,3),false);
 assert.equal(validSpino(m,'beast',1,true,d,3),false);
 assert.equal(validSpino(m,'robot',1,true,{...d,x:d.x+.76},3),false);
 assert.equal(validSpino(m,'robot',1,true,{...d,yaw:d.yaw+.21},3),false);
 assert.equal(validSpino(m,'robot',1,true,d,4),false);
});
for(const form of ['beast','robot'] as const){
 test(`Spinosaurus ${form} R/T actual stock contact and wrong bank negative; portrait is positive-only and respects manual/reduced`,()=>{
  const hit=replaySpino(form,[...(form==='robot'?turn(.29):[]),{at:.29,key:'moor'},{at:1.23,key:'ebb'}],2.27);
  assert.deepEqual(hit.hits.map(h=>[h.key,h.id,h.u,h.sec]),[['ebb',form==='beast'?3:2,.64,2.1]]);
  assert.ok(hit.beats.every(b=>b.pads.every(y=>Math.abs(y-.024)<.002)));
  assert.equal(hit.shots.length,1);
  const shot=hit.shots[0];assert.ok(shot.weight>.94&&shot.maxNdc<.85);
  assert.equal(shot.manual,null);assert.equal(shot.reduced,null);assert.equal(shot.expired,null);
  const wrong=replaySpino(form,[...turn(.16,-1),{at:.29,key:'moor'},{at:1.23,key:'ebb'}],2.23);
  assert.equal(wrong.rejects.length,0);assert.equal(wrong.hits.length,0);assert.equal(wrong.shots.length,0);
  const noR=replaySpino(form,[{at:.02,key:'ebb'}],.08);
  assert.match(noR.rejects[0].reason,/先 R/);
  const flip=replaySpino(form,[{at:.05,key:'moor'},{at:1.01,switchBank:true},{at:1.03,key:'ebb'}],1.13);
  assert.match(flip.rejects[0].reason,/先 R/);
 });
 test(`Spinosaurus ${form} uses two separate close physical routes, and full-energy O only spends with R`,()=>{
  const close=replaySpino(form,[...turn(.42),{at:1.18,key:'snap'}],1.78);
  assert.deepEqual(close.hits.map(h=>[h.key,h.id,h.u]),[['snap',2,.52]]);
  const x=replaySpino(form,[...(form==='robot'?turn(.14):[]),{at:1.18,key:'shear'}],2.01);
  assert.deepEqual(x.hits.map(h=>[h.key,h.id,h.u]),[['shear',form==='beast'?3:1,.61]]);
  const o=replaySpino(form,[...(form==='robot'?turn(.29):[]),{at:.30,key:'moor'},{at:1.24,key:'flood'}],2.72,{seed:100});
  assert.equal(o.rejects.length,0);assert.equal(o.beats.filter(b=>b.key==='flood').length,2);
  assert.deepEqual(o.hits.map(h=>[h.key,h.id,h.u]),[['flood',form==='beast'?3:2,.43]]);
  assert.equal(o.meter,14);assert.equal(o.shots.length,0);
  const noR=replaySpino(form,[{at:0,key:'flood'}],.06,{seed:100});
  assert.match(noR.rejects[0].reason,/先 R/);assert.equal(noR.meter,100);
 });
}
