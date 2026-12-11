import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sampleNonHumanoidFinisherCamera as sample } from './nonHumanoidFinisherCamera';

const ids = ['b_scorpion','cyber_falcon','b_shark','j_stegosaurus','b_rhino','b_crocodile','b_bat','b_elephant','b_wolfdog','b_cheetah','b_kangaroo','b_rabbit','b_stag','b_tiger','b_panda','b_sabertooth','b_lion','b_centipede','b_cobra','b_crane','b_owl','b_peacock','i_dragonfly','i_mantis','i_beetle','i_hornet','i_butterfly','m_mantaray','j_ankylosaurus','j_velociraptor','j_parasaurolophus','j_brachiosaurus','j_spinosaurus','j_dilophosaurus','j_allosaurus','j_pteranodon','skydragon','sh_zhuque','m_octopus','m_crab','m_jellyfish'];
const actor = { x: 0, y: 2, z: 0, yaw: 0 };
type Vec = [number, number, number];
const sub = (a: Vec,b: Vec): Vec => [a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const dot = (a: Vec,b: Vec) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const norm = (a: Vec): Vec => { const m=Math.hypot(...a); return [a[0]/m,a[1]/m,a[2]/m]; };
const cross = (a: Vec,b: Vec): Vec => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

test('only supported roster IDs have independent camera positions', () => {
  for (const id of ['b_eagle','optimus','toString']) assert.equal(sample(id, .6, actor), null);
  assert.equal(sample(ids[0], Number.NaN, actor), null);
  const poses = ids.map(id => sample(id, .65, actor)!.position);
  assert.equal(new Set(poses.map(p => p.toString())).size, ids.length);
  assert.ok(poses[1][2] < -10); // falcon rear chase
  assert.ok(poses[2][0] < -13); // shark side track
  assert.ok(poses[3][1] > 12); // stegosaurus high
  assert.ok(poses[4][2] > 14); // rhino lead
});

test('returns smoothly to gameplay camera; camera and look remain continuous', () => {
  for (const id of ids) {
    assert.equal(sample(id, -.2, actor)!.weight, 0);
    assert.equal(sample(id, 1.2, actor)!.weight, 0);
    assert.ok(sample(id, .5, actor)!.weight >= .99);
    assert.ok(sample(id, .001, actor)!.weight < .001);
    assert.ok(sample(id, .999, actor)!.weight < .001);
    let prev = sample(id, 0, actor)!;
    for (let j=1; j<=100; j++) {
      const s = sample(id, j/100, actor)!;
      assert.ok(Math.hypot(...sub(prev.position,s.position)) < 1.25, id);
      assert.ok(Math.hypot(...sub(prev.target,s.target)) < .15, id);
      assert.ok(Math.abs(prev.fov - s.fov) < 1, id);
      assert.ok(s.fov >= 50 && s.fov <= 70);
      prev = s;
    }
  }
});

test('normal close-range impact still leaves fighter center inside narrow camera framing', () => {
  for (const id of ids) {
    const victim = {x: 3, y: 3.5, z: id === 'j_stegosaurus' ? -5 : 5};
    for (let j=0; j<=20; j++) {
      const s = sample(id, j/20, {...actor, target: victim})!;
      const fwd = norm(sub(s.target,s.position));
      const right = norm(cross(fwd,[0,1,0]));
      const up = cross(right,fwd);
      for (const point of [[actor.x,actor.y,actor.z], [victim.x,victim.y,victim.z]] as Vec[]) {
        const rel = sub(point,s.position);
        const v = Math.tan(s.fov*Math.PI/360)*dot(rel,fwd);
        assert.ok(v > 0 && Math.abs(dot(rel,up)) < v*.85 && Math.abs(dot(rel,right)) < v*(9/16)*.95, `${id} at ${j/20}`);
      }
    }
  }
});

test('rotation and translation are stable and irrelevant distant lock does not pull framing', () => {
  const id = ids[0];
  const base = sample(id,.42,actor)!;
  const transformed = sample(id,.42,{x: 15,y: 7,z: 20,yaw: Math.PI/2})!;
  const eq = (p: Vec,q:Vec) => Math.hypot(...sub(p,q)) < 1e-8;
  const rot = ([x,y,z]:Vec):Vec => [15+z,5+y,20-x];
  assert.ok(eq(rot(base.position),transformed.position));
  assert.ok(eq(rot(base.target),transformed.target));
  assert.deepEqual(sample(id,.42,{...actor,target:{x:99,y:4,z:99}}),base);
});

test('shark can include a nearby traced target behind without letting far locks pull the shot', () => {
  const direct = sample('b_shark', .6, actor)!;
  const tracked = sample('b_shark', .6, {...actor, target: {x:1,y:2,z:-7}})!;
  assert.ok(tracked.target[2] < direct.target[2] - 2);
  assert.deepEqual(sample('b_shark', .6, {...actor, target: {x:0,y:2,z:-30}}), direct);
});


test('crocodile holds a low level broadside, bat lifts from behind, elephant stays front three-quarter', () => {
  const crocodile = sample('b_crocodile', .62, actor)!;
  const bat = sample('b_bat', .62, actor)!;
  const elephant = sample('b_elephant', .62, actor)!;
  const relY = (s: typeof crocodile) => s.position[1] - actor.y;
  assert.ok(crocodile.position[0] < -15 && Math.abs(crocodile.position[2]) < 5 && relY(crocodile) < 3);
  assert.ok(bat.position[2] < -12 && relY(bat) > 17);
  assert.ok(elephant.position[0] < -11 && elephant.position[2] > 15 && relY(elephant) < 6);
});


test('wolfdog settles rear-shoulder, cheetah progresses forward, kangaroo stays in front-quarter', () => {
  const wolf = sample('b_wolfdog', .70, actor)!;
  assert.ok(wolf.position[0] < -10 && wolf.position[2] < -7);
  const cat = [0, .35, .69, 1].map(u => sample('b_cheetah', u, actor)!);
  assert.deepEqual(cat.map(s => s.position[2]), [-10,-7,-2,5]);
  assert.ok(cat[2].target[2] > 4 && cat[2].position[1] < actor.y+3);
  const roo = sample('b_kangaroo', .67, actor)!;
  assert.ok(roo.position[0] > 10 && roo.position[2] > 9 && roo.position[1] > actor.y+5);
});


test('rabbit climbs diagonally, stag opens the front ray frame, tiger fans out from low side', () => {
  const rabbit = sample('b_rabbit', .64, actor)!;
  assert.ok(rabbit.position[0] > 12 && rabbit.position[1] - actor.y > 12);
  const stag0 = sample('b_stag', 0, actor)!;
  const stag = sample('b_stag', .68, actor)!;
  assert.ok(stag0.position[0] < -8 && stag0.position[2] > 15 && stag0.position[1] - actor.y < 4);
  assert.ok(stag.position[2] - stag0.position[2] >= 5 && stag.fov > stag0.fov);
  const tiger0 = sample('b_tiger', 0, actor)!;
  const tiger = sample('b_tiger', .66, actor)!;
  assert.ok(tiger0.position[0] > 10 && tiger0.position[1] - actor.y < 3);
  assert.ok(tiger.position[0] - tiger0.position[0] >= 6 && tiger.fov > tiger0.fov);
});

test('portrait plans frame spring-dive body envelope, held antlers and swipe lanes at impact', () => {
  const cases: {id:string; t:number; lift:number; top:number; side:number; depth:number}[] = [
    { id:'b_rabbit', t:.64, lift:6.2, top:4.3, side:1.6, depth:5 },
    { id:'b_stag', t:.68, lift:2.25, top:5.5, side:3.5, depth:8 },
    { id:'b_tiger', t:.66, lift:3.85, top:3.8, side:3.8, depth:6 },
    { id:'b_panda', t:.68, lift:3.25, top:3.6, side:4, depth:7 },
    { id:'b_sabertooth', t:.70, lift:3.95, top:3.1, side:4, depth:8 },
    { id:'b_lion', t:.68, lift:2.45, top:6.2, side:3, depth:10 },
    { id:'b_centipede', t:.70, lift:2.95, top:3.6, side:4.2, depth:8 },
    { id:'b_cobra', t:.68, lift:.95, top:5, side:3.7, depth:11 },
    { id:'b_crane', t:.72, lift:5+4.35, top:3.9, side:3.6, depth:18 },
  ];
  for (const c of cases) {
    const lifted = {...actor, y:actor.y+c.lift};
    const target = {x:0,y:actor.y,z:c.depth};
    const shot = sample(c.id,c.t,{...lifted,target})!;
    const fwd = norm(sub(shot.target,shot.position));
    const right = norm(cross(fwd,[0,1,0]));
    const up = cross(right,fwd);
    const points: Vec[] = [[0,lifted.y-2,0],[0,lifted.y+c.top,0],[-c.side,target.y,target.z],[c.side,target.y,target.z]];
    for (const point of points) {
      const rel = sub(point,shot.position);
      const v = Math.tan(shot.fov*Math.PI/360)*dot(rel,fwd);
      assert.ok(v > 0 && Math.abs(dot(rel,up)) < v*.88 && Math.abs(dot(rel,right)) < v*(9/16)*.95, c.id);
    }
  }
});


test('panda rocks laterally, sabertooth rises to split lanes, lion shifts along forward beam', () => {
  const panda0 = sample('b_panda',0,actor)!;
  const panda = sample('b_panda',.68,actor)!;
  assert.ok(panda0.position[0] < -10 && panda.position[0] > 5);
  assert.ok(panda.position[1] - actor.y < 5 && panda.position[2] > 15);
  const saber0 = sample('b_sabertooth',0,actor)!;
  const saber = sample('b_sabertooth',.70,actor)!;
  assert.ok(saber.position[0] > 15 && saber.position[1] - saber0.position[1] >= 8);
  const lion0 = sample('b_lion',0,actor)!;
  const lion = sample('b_lion',.68,actor)!;
  assert.ok(lion0.position[2] > 20 && lion0.position[1] - actor.y < 4);
  assert.ok(lion.position[0] < -14 && lion.position[2] < 0 && lion.target[2] > 5);
});


test('centipede settles after overhead track, cobra leads low, crane keeps remote approach aerial', () => {
  const centi = sample('b_centipede', .36, actor)!;
  assert.ok(centi.position[0] < -15 && centi.position[1] - actor.y > 17);
  assert.ok(sample('b_centipede', 1, actor)!.position[1] < centi.position[1] - 8);
  const cobra = sample('b_cobra', 0, actor)!;
  assert.ok(cobra.position[0] > 9 && cobra.position[2] > 17 && cobra.position[1] - actor.y < 3.5);
  assert.ok(sample('b_cobra', .68, actor)!.target[2] > cobra.target[2] + 2);
  const flyer = {...actor, y:actor.y+5+4.35};
  const crane = sample('b_crane', .72, {...flyer,target:{ x:1,y:actor.y,z:18 }})!;
  assert.ok(crane.position[2] < -20 && crane.position[1] - flyer.y > 12);
  assert.ok(crane.target[2] > 12 && crane.target[1] < flyer.y - 3);
  const farLock = {...flyer,target:{ x:100,y:actor.y,z:100 }};
  assert.deepEqual(sample('b_crane', .72, farLock), sample('b_crane', .72, flyer));
});


test('owl includes both rear quarters while refusing a straight-aft lock', () => {
  const owl = { ...actor, y:actor.y+4+4.45 };
  const base = sample('b_owl',.69,owl)!;
  assert.deepEqual(sample('b_owl',.69,{...owl,target:{x:0,y:owl.y,z:-8}}),base);
  for (const side of [-1,1]) {
    const target = {x:side*8,y:owl.y-2,z:-6};
    const shot = sample('b_owl',.69,{...owl,target})!;
    assert.ok(shot.position[0]*side > 3 && shot.target[0]*side > 2);
    assertInsidePortrait(shot,[[0,owl.y-2,0],[0,owl.y+3.1,0],[target.x,target.y,target.z]]);
  }
});

function assertInsidePortrait(s: NonNullable<ReturnType<typeof sample>>, points: Vec[]) {
  const fwd = norm(sub(s.target,s.position));
  const right = norm(cross(fwd,[0,1,0]));
  const up = cross(right,fwd);
  for (const p of points) {
    const rel = sub(p,s.position);
    const v = Math.tan(s.fov*Math.PI/360)*dot(rel,fwd);
    assert.ok(v>0 && Math.abs(dot(rel,up))<v*.90 && Math.abs(dot(rel,right))<v*(9/16)*.96, p.toString());
  }
}

test('peacock fan banks and dragonfly multi-height beam fit a level portrait shot', () => {
  const pea = {...actor,y:actor.y+4.35};
  const fan = sample('b_peacock',.70,pea)!;
  assert.ok(fan.position[2]>30 && fan.fov>sample('b_peacock',0,pea)!.fov);
  assertInsidePortrait(fan,[[-6,pea.y+2,0],[6,pea.y+2,0],[-7,actor.y,10],[7,actor.y,10]]);
  const hover = {...actor,y:actor.y+5+5.1};
  const beam = sample('i_dragonfly',.69,{...hover,target:{x:0,y:hover.y,z:12}})!;
  assert.ok(beam.position[0]>25 && beam.position[1]>hover.y+12 && beam.position[2]<0);
  assertInsidePortrait(beam,[[-3.4,hover.y,0],[3.4,hover.y,0],[0,hover.y-6,12],[0,hover.y+5,12]]);
});

test('insect finishers retain distinct visual bearings and frame strikes in portrait', () => {
  const cases: {id: string; cameraY: number; points: Vec[]}[] = [
    {id:'i_mantis',cameraY:2,points:[[-2.9,2,8],[2.9,2,8],[0,5,0]]},
    {id:'i_beetle',cameraY:2,points:[[-4.45,2,11],[4.45,2,11],[0,5.6,0]]},
    {id:'i_hornet',cameraY:10,points:[[0,2.5,12],[-2.6,10,0],[2.6,10,0],[0,12.8,0]]},
  ];
  for (const c of cases) {
    const [x,y,z] = c.points[0];
    const shot = sample(c.id,.69,{...actor,y:c.cameraY,target:{x,y,z}})!;
    const view=norm(sub(shot.target,shot.position));
    const right=norm(cross(view,[0,1,0]));
    const up=cross(right,view);
    for (const point of c.points) {
      const rel=sub(point,shot.position);
      const size=Math.tan(shot.fov*Math.PI/360)*dot(rel,view);
      assert.ok(size>0 && Math.abs(dot(rel,right))<size*9/16*.95 && Math.abs(dot(rel,up))<size*.90,c.id);
    }
  }
  assert.ok(sample('i_mantis',.69,actor)!.position[0]<0);
  assert.ok(sample('i_beetle',.69,actor)!.position[1]-actor.y>13);
  assert.ok(sample('i_hornet',.69,actor)!.position[2]<-15);
});

test('butterfly wings and far petals, manta fin corridors, and both ends of the rear echo fit portraits',()=>{
  const specs: {id:string; y:number; points:Vec[]; target:Vec}[]=[
    {id:'i_butterfly',y:5.4, points:[[-3.3,7,0],[3.3,7,0],[-5.2,.1,11.5],[5.2,.1,11.5]],target:[3.4,2.1,11.5]},
    {id:'m_mantaray',y:2.1,points:[[-3.8,2.4,0],[3.8,2.4,0],[-5.1,1.4,17],[5.1,1.4,17]],target:[-3.8,1.5,17]},
    {id:'j_ankylosaurus',y:4.2,points:[[0,6.4,0],[0,1,-5],[-5.4,.1,-5],[5.4,.1,-5],[0,.1,-10.4]],target:[-3.5,1,-8]},
  ];
  for(const {id,y,points,target:[x,ty,z]} of specs) {
    for(const phase of [.4,.62,.73]){
      const shot=sample(id,phase,{...actor,y,target:{x,y:ty,z}})!;
      assertInsidePortrait(shot,points);
    }
  }
  assert.ok(sample('i_butterfly',.63,actor)!.position[1]>21);
  assert.ok(sample('m_mantaray',.63,actor)!.position[1]<10);
  assert.ok(sample('j_ankylosaurus',.63,actor)!.target[2]<-4);
});

test('Jurassic tracks hold claws/return lane, horn/twin bands and the shoulder rail in 9:16',()=>{
  const shots: {id:string;y:number;target:Vec;points:Vec[]}[]=[
    {id:'j_velociraptor',y:2.8,target:[-5.76,2,12],points:[[-2,4.5,0],[2,1.4,-3],[-6.96,.08,12],[-4.56,.08,12]]},
    {id:'j_parasaurolophus',y:3.3,target:[0,1.3,12],points:[[0,6.4,0],[0,.08,4],[-9.28,.08,9.1],[9.28,.08,9.1],[0,.08,13]]},
    {id:'j_brachiosaurus',y:4.2,target:[1,2,23],points:[[0,5,0],[1,4.75,4],[1,1.0,27],[1,3.2,27]]},
  ];
  for(const {id,y,target:[x,ty,z],points} of shots) for(const phase of [.43,.62,.76]) {
    assertInsidePortrait(sample(id,phase,{...actor,y,target:{x,y:ty,z}})!,points);
  }
  for(const phase of [.43,.62,.76]) {
    const right=sample('j_velociraptor',phase,{...actor,y:2.8,target:{x:5.76,y:2,z:12}})!;
    assertInsidePortrait(right,[[-2,4.5,0],[2,1.4,-3],[6.96,.08,12],[4.56,.08,12]]);
  }
  assert.ok(sample('j_velociraptor',.65,actor)!.position[0] < -9);
  assert.ok(sample('j_parasaurolophus',.65,actor)!.position[1] > 23);
  assert.ok(sample('j_brachiosaurus',.65,actor)!.target[2] > 10);
});

test('new Jurassic shots frame halberd/trench, fans/link, and both axe arms in portrait',()=>{
  const specs:{id:string;y:number;target:Vec;points:Vec[]}[]=[
    {id:'j_spinosaurus',y:4.2,target:[0,2.4,13],points:[[-2.36,5.5,1],[2.2,2.6,1],[-1.4,.08,15],[1.4,.08,15]]},
    {id:'j_dilophosaurus',y:4.4,target:[0,2.7,13],points:[[-3.4,4,0],[3.4,4,0],[-6.4,2.5,13],[6.4,2.9,13]]},
    {id:'j_allosaurus',y:4.2,target:[0,2.6,6],points:[[-3.5,5,0],[3.5,5,0],[-5.65,.08,.8],[5.65,.08,.8],[-5.65,.08,11.2],[5.65,.08,11.2]]},
  ];
  for(const {id,y,target:[x,ty,z],points} of specs) for(const phase of [.43,.62,.75]) {
    assertInsidePortrait(sample(id,phase,{...actor,y,target:{x,y:ty,z}})!,points);
  }
  assert.ok(sample('j_spinosaurus',.64,actor)!.position[2]>24);
  assert.ok(sample('j_dilophosaurus',.64,actor)!.position[2]<-22);
  assert.ok(sample('j_allosaurus',.64,actor)!.position[0]>16);
});

test('flight batch frames bow/windows, dragon coil and both Zhuque wings/embers in 9:16',()=>{
  const specs:{id:string;y:number;target:Vec;points:Vec[]}[]=[
    {id:'j_pteranodon',y:4.15,target:[0,1.82,14],points:[[0,5.8,1],[2.5,2.5,0],[-1.5,2.8,5],[1.5,1.1,20]]},
    {id:'skydragon',y:4,target:[0,.1,7],points:[[0,5.7,2.8],[0,1,-6.5],[-6.2,.1,7],[6.2,.1,7],[0,.1,16.2]]},
    {id:'sh_zhuque',y:4.5,target:[-2,2,11],points:[[-3.3,5.7,0],[3.3,5.7,0],[0,7,0],[-5,2,13],[5,2,13]]},
  ];
  for(const {id,y,target:[x,ty,z],points} of specs) for(const phase of [.42,.62,.76]) {
    assertInsidePortrait(sample(id,phase,{...actor,y,target:{x,y:ty,z}})!,points);
  }
  assert.ok(sample('j_pteranodon',.62,actor)!.position[2]<-25);
  assert.ok(sample('skydragon',.62,actor)!.position[1]>26);
  assert.ok(sample('sh_zhuque',.62,actor)!.position[1]<16);
});

test('submerged tracks keep tentacle ends during pull, armored seams, and the tall jelly veil in 9:16',()=>{
  const specs:{id:string;y:number;target:Vec;points:Vec[]}[]=[
    {id:'m_octopus',y:3.65,target:[0,2.2,10],points:[[-4,3.8,0],[4,3.8,0],[-2,2.2,9],[2,2.2,9]]},
    {id:'m_crab',y:3.9,target:[0,1.8,13],points:[[-3.3,4.4,0],[3.3,4.4,0],[-2.3,.1,15],[2.3,.1,15]]},
    {id:'m_jellyfish',y:4.2,target:[0,2.2,7],points:[[-3.1,5.8,0],[3.1,5.8,0],[0,1.1,0],[-3.8,1.55,7],[3.8,1.55,7],[0,1.55,10.8]]},
  ];
  for(const {id,y,target:[x,ty,z],points} of specs) for(const phase of [.42,.62,.74]) {
    assertInsidePortrait(sample(id,phase,{...actor,y,target:{x,y:ty,z}})!,points);
  }
  assert.ok(sample('m_octopus',.65,actor)!.position[0]<-7);
  assert.ok(sample('m_crab',.65,actor)!.position[2]>25);
  assert.ok(sample('m_jellyfish',.65,actor)!.position[1]>22);
});
