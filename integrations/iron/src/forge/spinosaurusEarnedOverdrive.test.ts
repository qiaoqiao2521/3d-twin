import assert from 'node:assert/strict';
import {test} from 'node:test';
import {replaySpino,type SpinoInput} from './spinosaurusReplay';

const beast:SpinoInput[]=[
 {at:0,turn:1},{at:.42,turn:0},{at:1.18,key:'snap'},{at:2.24,key:'snap'},{at:3.31,key:'snap'},{at:4.38,key:'snap'},
 {at:5.41,turn:1},{at:5.68,turn:0},{at:5.72,key:'moor'},{at:6.69,key:'flood'},
];
const robot:SpinoInput[]=[
 {at:0,turn:1},{at:.42,turn:0},{at:1.18,key:'snap'},{at:2.24,key:'snap'},{at:3.31,key:'snap'},
 {at:5.13,key:'snap'},{at:6.20,key:'snap'},{at:7.27,key:'moor'},{at:8.24,key:'flood'},
];
test('Spinosaurus beast earns 100 without seeding and lands a later O beat; same-clock missing turn spends but misses',()=>{
 const ok=replaySpino('beast',beast,8.65);
 assert.deepEqual(ok.hits.map(h=>h.meter),[39,53,82,100,14]);
 assert.deepEqual(ok.hits.map(h=>h.id),[2,2,2,2,3]);
 assert.deepEqual(ok.hits.filter(h=>h.key==='flood').map(h=>[h.id,h.u]),[[3,.72]]);
 const bad=replaySpino('beast',beast.filter(e=>e.at!==5.41&&e.at!==5.68),8.65);
 assert.equal(bad.hits[3].meter,100);assert.equal(bad.rejects.length,0);
 assert.equal(bad.hits.some(h=>h.key==='flood'),false);assert.equal(bad.meter,0);
});
test('Spinosaurus robot fills its natural 25-start meter, both R/O gates consume it once, and the wrong bank misses',()=>{
 const ok=replaySpino('robot',robot,10.21);
 assert.deepEqual(ok.hits.map(h=>h.meter),[39,53,82,100,28]);
 assert.deepEqual(ok.hits.map(h=>h.id),[2,2,1,2,2]);
 assert.deepEqual(ok.hits.filter(h=>h.key==='flood').map(h=>[h.id,h.u]),[[2,.43]]);
 const bad=[...robot.slice(0,-2),{at:7.21,turn:-1},{at:7.27,turn:0},...robot.slice(-2)];
 const miss=replaySpino('robot',bad,10.21);
 assert.equal(miss.hits[3].meter,100);assert.equal(miss.rejects.length,0);
 assert.equal(miss.hits.some(h=>h.key==='flood'),false);assert.equal(miss.meter,0);
});
