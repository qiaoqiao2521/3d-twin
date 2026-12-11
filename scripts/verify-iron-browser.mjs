import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const {chromium}=await import(process.env.PLAYWRIGHT_CORE?pathToFileURL(process.env.PLAYWRIGHT_CORE).href:'playwright');
const server=process.env.IRON_TEST_URL||'http://127.0.0.1:5319/';
const base=new URL(server);
const shots=process.env.IRON_QA_DIR;
if(shots)await mkdir(shots,{recursive:true});
const args=['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader'];
if(process.env.CHROME_NO_SANDBOX==='1')args.push('--no-sandbox');
const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args,headless:true});
const page=await browser.newPage({viewport:{width:1180,height:800}});
page.setDefaultTimeout(90000);
const errors=[],outside=[],failed=[],notes=[];
let checkIron=true;
page.on('pageerror',e=>{errors.push(String(e));console.error(e);});
page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text());}});
page.on('request',r=>{if(checkIron&&/^https?:/.test(r.url())&&new URL(r.url()).origin!==base.origin)outside.push(r.url());});
page.on('response',r=>{if(checkIron&&r.status()>=400)failed.push([r.status(),r.url()]);});
const shot=async name=>{if(shots)await page.screenshot({path:shots+'/'+name+'.png',timeout:90000});};
const stage=()=>page.getByTestId('cybertron-forge-canvas-root');
async function expectNative(view){
 await page.locator(`[data-iron-native="${view}"]`).waitFor();
 assert.equal(await page.locator('iframe').count(),0);
}
async function seePixels(canvas){
 const clocks=await canvas.evaluate(c=>({w:c.width,h:c.height,r:c.toDataURL().length}));
 assert(clocks.w>100&&clocks.h>100&&clocks.r>2000,JSON.stringify(clocks));
 return clocks;
}
try {
 await page.goto(new URL('?mode=iron&autostart=1',base).href);
 await expectNative('forge');
 await page.locator('[data-testid="cybertron-forge-canvas-root"][data-state="ready"] canvas').waitFor();
 await page.getByText('CYBERTRON FORGE', {exact:true}).first().waitFor();
 notes.push({forge:await seePixels(stage().locator('canvas'))});
 await shot('01-real-forge');
 await page.getByRole('button',{name:'机械重组变形 (Space)',exact:true}).click();
 await page.waitForFunction(()=>[...document.querySelectorAll('output')].some(el=>/^0\.[1-9]/.test(el.textContent||''))||
   Number(document.querySelector('[data-testid="cybertron-forge-canvas-root"]')?.dataset.progress)>0.1||[...document.querySelectorAll('input[type=range]')].some(i=>Number(i.min)===0&&Number(i.max)===1&&Number(i.value)>.1),{},{timeout:90000});
 notes.push({transform:'original action advances'});
 await shot('02-real-transform');

 await page.getByRole('button',{name:'装配检查',exact:true}).click();
 await expectNative('inspect');console.log('[iron] native inspector mounted');
 const inspect=page.getByTestId('iron-native-inspection');
 await inspect.getByRole('status').filter({hasText:'已就绪'}).waitFor();
 console.log('[iron] native inspector initially ready');await inspect.getByRole('combobox',{name:'角色',exact:true}).selectOption('grimlock');
 await inspect.getByRole('status').filter({hasText:'已就绪'}).waitFor();
 console.log('[iron] Grimlock ready');await inspect.getByRole('slider',{name:'变形进度'}).press('End');
 assert.equal(await inspect.getByRole('slider',{name:'变形进度'}).inputValue(),'1');
 const first=inspect.getByRole('list',{name:'程序部件'}).getByRole('button').first();
 await first.click();
 assert.equal(await first.getAttribute('aria-pressed'),'true');
 await inspect.getByRole('button',{name:'仅显示所选部件'}).click();
 await inspect.getByRole('button',{name:'取消隔离'}).waitFor();
 await inspect.getByRole('button',{name:'恢复全部显示'}).click();
 await inspect.getByRole('button',{name:'暂停视口'}).click();
 assert.equal(await stage().count(),0);
 await inspect.getByRole('button',{name:'恢复视口'}).click();
 await inspect.getByRole('status').filter({hasText:'已就绪'}).waitFor();
 notes.push({inspection:'reselect, identify, isolate, restore, release and remount'});
 await shot('03-assembly');

 await page.getByRole('button',{name:'古生物外观',exact:true}).click();
 await expectNative('paleo');
 await page.getByTestId('paleo-review').locator('canvas').first().waitFor();
 await page.getByRole('status').filter({hasText:/^精细复原$/}).waitFor();
 await shot('04-paleo');
 notes.push({paleo:await page.getByTestId('paleo-review').locator('canvas').count()});

 await page.getByRole('button',{name:'钢锁剖视',exact:true}).click();
 await expectNative('cutaway');
 await page.getByRole('heading',{name:'钢锁结构检视'}).waitFor();
 await page.locator('.cutawayCanvas').waitFor();
 await shot('05-cutaway');
 assert.equal(await stage().count(),0);
 assert.equal(await page.locator('body[data-engine-mode]').count(),0);
 assert.deepEqual(failed,[],JSON.stringify(failed));
 assert.deepEqual(outside,[],JSON.stringify(outside));
 // Verify the original alternative engine is constrained inside the host panel.
 await page.goto(new URL('?mode=iron&engine=transformium_glb&autostart=1',base).href);
 await expectNative('forge');
 await page.locator('[data-testid="transformium-canvas-root"][data-state="ready"] canvas').waitFor();
 const hud=await page.getByTestId('iron-transformium-hud').boundingBox();
 const nav=await page.getByRole('navigation',{name:'iron 分区'}).boundingBox();
 assert(hud&&nav&&hud.y>=nav.y+nav.height-1,'Transformium must leave the host tabs unobstructed');
 const decoder=await page.request.get(new URL('iron/draco/gltf/draco_decoder.wasm',base).href);
 assert.equal(decoder.status(),200);
 assert.equal(decoder.headers()['content-type'],'application/wasm');
 notes.push({transformium:'ready, scoped inside host; local Draco decoder'});
 await shot('07-transformium-pipeline');
 checkIron=false;
 await page.getByRole('button',{name:'现实工程',exact:true}).click();
 await page.getByTestId('hangar-viewport').waitFor();
 assert.equal(await page.locator('[data-iron-native]').count(),0);
 notes.push({host:'existing engineering viewport reopens after iron unmount'});
 assert.deepEqual(errors,[],JSON.stringify(errors));
 console.log(JSON.stringify({chrome:await browser.version(),notes,outside,errors}));
}catch(error){await shot('failed').catch(()=>{});throw error;}finally{await browser.close();}
