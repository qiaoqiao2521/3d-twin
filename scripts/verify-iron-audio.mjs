import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_CORE?pathToFileURL(process.env.PLAYWRIGHT_CORE).href:'playwright');
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:[
  '--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader',
  '--autoplay-policy=no-user-gesture-required', // The app must gate audio itself; never rely on the browser blocking it.
  ...(process.env.CHROME_NO_SANDBOX==='1'?['--no-sandbox']:[]),
]});
const page=await browser.newPage({viewport:{width:1000,height:720}});
const errors=[];
page.on('pageerror',err=>errors.push(String(err)));
await page.addInitScript(()=>{
  const contexts=[],scheduled=[],outputs=[];
  const Audio=window.AudioContext;
  window.AudioContext=new Proxy(Audio,{construct(target,args,newTarget){
    const instance=Reflect.construct(target,args,newTarget);contexts.push(instance);return instance;
  }});
  const connect=AudioNode.prototype.connect;
  AudioNode.prototype.connect=function(dest,...args){
    const result=connect.call(this,dest,...args);
    if(dest===this.context.destination&&this instanceof GainNode){
      const analyzer=this.context.createAnalyser();
      analyzer.fftSize=2048;
      connect.call(this,analyzer);
      outputs.push({node:this,analyzer});
    }
    return result;
  };
  const start=AudioScheduledSourceNode.prototype.start;
  AudioScheduledSourceNode.prototype.start=function(...args){
    scheduled.push({loop:this instanceof AudioBufferSourceNode&&this.loop});return start.apply(this,args);
  };
  window.__ironAudioRead=()=>{
    const bands=outputs.map(({node,analyzer})=>{
      const data=new Float32Array(analyzer.fftSize);analyzer.getFloatTimeDomainData(data);
      return {gain:node.gain.value,rms:Math.sqrt(data.reduce((sum,v)=>sum+v*v,0)/data.length)};
    });
    return {contexts:contexts.map(c=>c.state),scheduled:scheduled.length,loops:scheduled.filter(p=>p.loop).length,bands};
  };
});
const base=process.env.IRON_TEST_URL||'http://127.0.0.1:5321/';
const read=()=>page.evaluate(()=>window.__ironAudioRead());
const stage=selector=>page.locator(`[data-testid="${selector}"][data-state="ready"] canvas`);
const enable=()=>page.getByRole('button',{name:/^开启(?:合成)?音效/});
const mute=()=>page.getByRole('button',{name:/^静音(?:合成)?音效/});
const transform=()=>page.getByRole('button',{name:/机械重组变形|触发磁暴变形/}).first();
async function expectSilent(count){
  const state=await read();
  assert.equal(state.contexts.length,count);
  assert(state.contexts.every(c=>c==='closed'));
  assert.equal(state.loops,0);
}
async function expectIdle(){
  await page.waitForFunction(()=>window.__ironAudioRead().contexts.at(-1)==='running');
  await page.waitForTimeout(550);
  const s=await read();
  assert(s.bands.at(-1)?.gain>0.1,'explicit enable must open the master gain');
  assert(s.bands.at(-1)?.rms<.0001,'idle must contain no audible ambient floor');
  assert.equal(s.loops,0,'cannot start any looped road noise sources');
}
async function expectMuted(){
  await page.waitForFunction(()=>window.__ironAudioRead().contexts.at(-1)==='closed');
  assert.equal((await read()).bands.at(-1).gain,0);
}
try{
  await page.goto(new URL('?mode=iron&autostart=1',base).href);
  await stage('cybertron-forge-canvas-root').waitFor({timeout:90000});
  await expectSilent(0);
  // Prior gestures and an actual time scrub are not audio permission, even when Chrome allows autoplay.
  await page.locator('#forge-scrubber').press('ArrowRight');
  await expectSilent(0);
  assert.equal((await read()).scheduled,0);
  await enable().click();
  await expectIdle();
  const runningForge=await read();
  await mute().click();
  await expectMuted();
  await expectSilent(1);
  await stage('cybertron-forge-canvas-root').click();
  await expectSilent(1);

  // A live explicit opt-in for Forge must not bleed into the other runtime.
  await enable().click();
  await expectIdle();
  await page.getByRole('button',{name:/万片磁暴解构/}).click();
  await stage('transformium-canvas-root').waitFor({timeout:100000});
  await expectSilent(2);
  assert.equal(await enable().count(),1);
  await enable().click();
  await expectIdle();
  const runningGlb=await read();
  await transform().click();
  await page.waitForFunction(()=>window.__ironAudioRead().bands.at(-1)?.rms>.001,{},{timeout:12000});
  await mute().click();
  await expectMuted();
  const afterOptIn=await read();
  await expectSilent(3);

  await page.getByRole('button',{name:'装配检查',exact:true}).click();
  await page.getByTestId('iron-native-inspection').waitFor({timeout:90000});
  await stage('cybertron-forge-canvas-root').waitFor({timeout:90000});
  await expectSilent(3);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({chrome:await browser.version(),forgeIdle:runningForge.bands.at(-1),
    glbIdle:runningGlb.bands.at(-1),afterOptIn,errors}));
}finally{await browser.close();}
