import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { createCybertronForge514Rig } from '../forge/forgeAssembly514';
import { createEmptyOptimusSakugaPose } from '../forge/optimusSakugaEngine';
import { bakeIndustrialHdrEnvironment } from '../engine/environmentAndVfx';

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const up=V(0,1);
const smooth=(a:number,b:number,t:number)=>T.MathUtils.smoothstep(t,a,b);
function random(seed:number){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}
// Stage assets are purely cinematic props, separate from the 2,480 conserved rig components.
export function createAwakeningScene(host:HTMLDivElement){
  const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power',preserveDrawingBuffer:true,alpha:false});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=.93;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  host.append(renderer.domElement);
  const canvas=renderer.domElement;
  canvas.dataset.awakeningCanvas='native';
  canvas.setAttribute('aria-hidden','true');

  const scene=new T.Scene();
  scene.background=new T.Color('#03070d');
  scene.fog=new T.FogExp2('#132432',.021);
  const camera=new T.PerspectiveCamera(41,16/9,.2,185);
  const environment=bakeIndustrialHdrEnvironment(renderer);
  scene.environment=environment;
  scene.environmentIntensity=.33;
  const rig=createCybertronForge514Rig(false,Math.min(8,renderer.capabilities.getMaxAnisotropy()),'optimus','awakening');
  scene.add(rig.root);
  canvas.dataset.forgeParts=String(rig.totalPartCount);
  rig.root.rotation.y=-.18;
  const basePose=createEmptyOptimusSakugaPose();
  basePose.active=true; basePose.moveId='melee_sakuga_3cut';

  const stage=new T.Group();
  scene.add(stage);
  const armor=new T.MeshStandardMaterial({color:'#233340',metalness:.81,roughness:.37});
  const rim=new T.MeshStandardMaterial({color:'#18252d',metalness:.67,roughness:.43});
  const copper=new T.MeshStandardMaterial({color:'#4a3327',metalness:.72,roughness:.6});
  const dark=new T.MeshStandardMaterial({color:'#10191e',metalness:.56,roughness:.48});
  const rails=new T.MeshBasicMaterial({color:new T.Color('#477d8e').multiplyScalar(.78)});
  const marker=new T.MeshBasicMaterial({color:new T.Color('#f1a04a').multiplyScalar(2.4)});
  const rnd=random(53);
  const box=(x:number,y:number,z:number,sx:number,sy:number,sz:number,mat:T.Material,p=stage)=>{
    const m=new T.Mesh(new T.BoxGeometry(sx,sy,sz),mat);
    m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;p.add(m);return m;
  };
  const floor=new Reflector(new T.PlaneGeometry(80,130),{
    color:0x293341,textureWidth:896,textureHeight:504,clipBias:.004,multisample:0,
  });
  floor.position.set(0,-.046,-25);floor.rotation.x=-Math.PI/2;stage.add(floor);
  const grd=new T.LineBasicMaterial({color:'#2a3942',transparent:true,opacity:.67});
  const grid=new T.GridHelper(72,65,0x202d37,0x18242b);grid.position.set(0,-.015,-15);grid.material.dispose();grid.material=grd;stage.add(grid);
  const deck=new T.MeshStandardMaterial({color:'#313b46',metalness:.58,roughness:.39});
  for(let row=0;row<8;row++){
    const z=6.6-row*1.18;
    for(const side of [-1,1]){
      box(side*3.55,-.045,z,2.06,.08,1.12,deck);
      for(let g=0;g<8;g++)box(side*(3.55+(g-3.5)*.24),.001,z,.024,.014,1.01,armor);
    }
  }
  for(let side of [-1,1]){
    for(let k=0;k<8;k++){
      const z=6-k*9.5, x=side*(8.4+.42*Math.sin(k));
      box(x,6.7,z,1.15,13.4,1.35,armor);
      box(x+side*.65,7.3,z+1.45,.64,14.6,.27,copper);
      box(x-side*.59,5.2,z+.8,.15,9.5,.21,rim);
      for(let h=0;h<4;h++)box(x-side*.69,h+1.4,z+.86,.08,.13,.37,h===0?marker:dark);
      const diagonal=box(x-side*1.25,11.4,z,.47,4.6,.62,armor);diagonal.rotation.z=-side*.63;
      for(let i=0;i<3;i++){
        box(x-side*1.2,3.5+i*.33,z, .18,.18,8.5,i===2?copper:rim);
      }
      const a=box(side*6.38,.16,z,1.45,.28,2.7,dark);a.rotation.y=side*.06;
      for(let j=0;j<6;j++)box(side*(5.75+j*.22),.018,z-.29,.133,.02,.24,j===0?marker:armor);
    }
  }
  for(let k=0;k<7;k++){
    const z=5-k*9.5;
    box(0,13.75,z,18,.55,.82,armor);
    for(let j=0;j<5;j++) box(-6.95+j*3.5,13.18,z,1.3,.085,.25,railMat(k));
    box(0,13.5,z-1.08,16.5,.16,.24,copper);
    for(let j=0;j<6;j++){
      const q=box(-6.8+j*2.6,12.9,z-.5,2.15,.17,.25,rim);q.rotation.z=(j%2===0?1:-1)*.28;
    }
  }
  function railMat(k:number){return k===2||k===5?rails:rim;}
  const chainGeometry=new T.TorusGeometry(.20,.042,7,12);
  for(const [x,z,len] of [[-7.7,-1,16],[7.6,-9,20],[-6.8,-16,12],[6.3,-22,22]]){
    for(let j=0;j<len;j++){
      const link=new T.Mesh(chainGeometry,copper);
      link.rotation.y=(j%2)*Math.PI/2;link.scale.y=1.5;
      link.position.set(x+j*.012,12.85-j*.35,z+Math.sin(j*.35)*.09);stage.add(link);
    }
  }

  // A direct light physically illuminates the floor and actor from the emissive blade.
  const bladeLights=[new T.PointLight('#ffaf63',22,12,2),new T.PointLight('#ff832f',20,14,2)];
  bladeLights.forEach(l=>scene.add(l));
  const cool=new T.SpotLight('#32c6ff',1420,62,.46,.65,2);
  cool.position.set(-7,10,-8); cool.target.position.set(0,3.5,1);cool.castShadow=true;
  cool.shadow.mapSize.set(1024,1024);cool.shadow.bias=-.0002;
  scene.add(cool,cool.target);
  const rimCool=new T.PointLight('#389dff',220,25,2);rimCool.position.set(5,5,-3.3);scene.add(rimCool);
  const matrix=new T.PointLight('#a5eaff',12,4,2);scene.add(matrix);
  const distant=new T.PointLight('#ff913a',130,28,2);distant.position.set(-2,4,-19);scene.add(distant);

  const palette={edge:new T.MeshBasicMaterial({color:new T.Color('#ffa327').multiplyScalar(1.3)}),core:new T.MeshBasicMaterial({color:new T.Color('#ffc772').multiplyScalar(2.2)}),stone:new T.MeshStandardMaterial({color:'#3b261c',metalness:.83,roughness:.28})};
  const fxSword=new T.Group();
  const bladeRod=box(0,.54,0,.058,1.55,.069,palette.core,fxSword);
  bladeRod.castShadow=false;
  for(let i=0;i<9;i++){
    const t=i/8;
    const s=new T.Shape();s.moveTo(-.13,0);s.lineTo(.20,0);s.lineTo(.14,.127);s.lineTo(-.11,.164);s.closePath();
    const g=new T.ExtrudeGeometry(s,{depth:.045,bevelEnabled:true,bevelThickness:.018,bevelSize:.011,bevelSegments:1,steps:1});
    const plate=new T.Mesh(g,i%3===0?palette.stone:palette.edge);plate.scale.x=1-.65*t;
    plate.position.set((i%2===0?1:-1)*.04,.04+i*.167,-.035);plate.castShadow=i%3===0;fxSword.add(plate);
  }
  scene.add(fxSword);
  const streakGeo=new T.BufferGeometry();
  const streakCount=96, coords=new Float32Array(streakCount*6), colors=new Float32Array(streakCount*6);
  const delays=Array.from({length:streakCount},()=>[rnd(),rnd(),rnd(),rnd()]);
  const sparkColor=new T.Color(), p0=V(),p1=V(),temp=V();
  streakGeo.setAttribute('position',new T.BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage));
  streakGeo.setAttribute('color',new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage));
  const sparks=new T.LineSegments(streakGeo,new T.LineBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  sparks.frustumCulled=false;scene.add(sparks);
  const fogs: T.Mesh<T.PlaneGeometry,T.ShaderMaterial>[]=[];
  const fogVertex='varying vec2 uv0; void main(){uv0=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
  const fogFragment=`varying vec2 uv0; uniform vec3 tint; uniform float clock,alpha,seed;
  float n(vec2 p){vec2 u=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    vec2 k=vec2(127.1,311.7);return mix(mix(fract(sin(dot(u,k))*43758.5453),fract(sin(dot(u+vec2(1.,0.),k))*43758.5453),f.x),mix(fract(sin(dot(u+vec2(0.,1.),k))*43758.5453),fract(sin(dot(u+vec2(1.),k))*43758.5453),f.x),f.y);}
  void main(){vec2 p=(uv0-.5)*2.;float w=1.-smoothstep(.16,1.,dot(p,p));vec2 q=uv0*vec2(5.,3.)+vec2(seed+clock*.12,-clock*.19);
  float d=.15+n(q)*.46+n(q*2.08)*.22+n(q*4.12)*.11;float edge=smoothstep(.27,.73,d)*w;gl_FragColor=vec4(tint,alpha*edge);}`;
  function haze(x:number,y:number,z:number,width:number,height:number,alpha:number,tint:string){
    const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{clock:{value:0},seed:{value:rnd()*27},alpha:{value:alpha},tint:{value:new T.Color(tint)}},vertexShader:fogVertex,fragmentShader:fogFragment});
    const mesh=new T.Mesh(new T.PlaneGeometry(width,height),mat);mesh.position.set(x,y,z);scene.add(mesh);fogs.push(mesh);return mesh;
  }
  haze(-3.3,5.1,-5,16,8,.73,'#487c91'); haze(4.5,5.4,-13,19,10,.65,'#548493');
  haze(.2,1,-8,22,3.5,.67,'#293c4b');haze(-5,1.5,3,12,2,.24,'#283442');
  const steamL=haze(-.7,5.55,-.35,1.4,3.2,.45,'#7ea7b3'),steamR=haze(.7,5.61,-.35,1.3,3.4,.45,'#7ea7b3');

  // Native roughness breakup at almost grazing angles: fine machining and scars,
  // with no diffuse scratch filter painted across the whole actor.
  const scratch=new Uint8Array(256*256*4);const mr=random(913);
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
    const n=(y*256+x)*4;const gap=Math.sin(y*.72+Math.sin(x*.044)*5);
    const value=Math.round(T.MathUtils.clamp(.90+mr()*.10+gap*.023,.70,1)*255);
    scratch[n]=scratch[n+1]=scratch[n+2]=value;scratch[n+3]=255;
  }
  for(let k=0;k<142;k++){
    const x0=Math.floor(mr()*256),y0=Math.floor(mr()*256),len=8+Math.floor(mr()*46),dy=(mr()-.5)*.16;
    for(let j=0;j<len;j++){
      const n=(((y0+Math.floor(j*dy)+256)%256)*256+(x0+j)%256)*4;
      scratch[n]=scratch[n+1]=scratch[n+2]=Math.round(137+72*Math.sin(Math.PI*j/len));
    }
  }
  const finishTex=new T.DataTexture(scratch,256,256);finishTex.wrapS=finishTex.wrapT=T.RepeatWrapping;
  finishTex.minFilter=T.LinearMipmapLinearFilter;finishTex.magFilter=T.LinearFilter;finishTex.generateMipmaps=true;finishTex.needsUpdate=true;
  const originalMats=new Set<T.Material>();
  rig.root.traverse(o=>{
    if(!(o instanceof T.InstancedMesh))return;
    o.castShadow=true;o.receiveShadow=true;
    for(const mat of Array.isArray(o.material)?o.material:[o.material]){
      if(!(mat instanceof T.MeshStandardMaterial)||originalMats.has(mat))continue;
      originalMats.add(mat);
      if(mat.emissiveIntensity>.65&&mat.emissive.r>mat.emissive.b*1.7)mat.emissiveIntensity*=.53;
      if(mat.metalness>.2){mat.roughness=T.MathUtils.clamp(mat.roughness*.97,.32,.68);mat.envMapIntensity=.78;
        if(!mat.roughnessMap)mat.roughnessMap=finishTex;}
      if(mat instanceof T.MeshPhysicalMaterial){mat.clearcoat*=.36;mat.clearcoatRoughness=Math.max(.32,mat.clearcoatRoughness);}
    }
  });

  const composer=new EffectComposer(renderer), renderPass=new RenderPass(scene,camera);
  composer.addPass(renderPass);
  const bloom=new UnrealBloomPass(new T.Vector2(1280,720),.13,.18,1.35);
  composer.addPass(bloom);
  const lens=new ShaderPass({
    uniforms:{tDiffuse:{value:null},time:{value:0},blade:{value:new T.Vector2(.7,.3)}},
    vertexShader:fogVertex,
    fragmentShader:`varying vec2 uv0;uniform sampler2D tDiffuse;uniform float time;uniform vec2 blade;
    void main(){vec3 rgb=texture2D(tDiffuse,uv0).rgb;vec2 p=(uv0-.5)*vec2(1.25,1.);float vignette=1.-.29*smoothstep(.23,.77,length(p));
    vec2 o=uv0-blade;float g=exp(-abs(o.y)*1600.-abs(o.x)*14.)*.016;float n=fract(sin(dot(gl_FragCoord.xy+floor(time*17.),vec2(12.9898,78.233)))*43758.5453)-.5;
    gl_FragColor=vec4(rgb*vignette+vec3(1.,.33,.075)*g+n*.008,1.);}`});
  composer.addPass(lens);const output=new OutputPass();composer.addPass(output);

  let progress=1,disposed=false,frameSize=0;
  function draw(u:number){
    if(disposed)return;
    const t=T.MathUtils.clamp(u,0,1),f=smooth(0,1,t);
    progress=t;
    const lock=.85+.15*smooth(.12,.94,t);
    const impact=smooth(.43,.72,t)*(1-smooth(.78,.99,t));
    basePose.pelvisDropY=.12+.09*(1-f);
    basePose.chestWindowOpenRad=.065+.067*impact;
    basePose.waistPitchRad=.13-.045*f;basePose.headPitchRad=.24-.08*f;
    basePose.waistYawRad=-.12;basePose.headYawRad=.12;
    basePose.rightArmPitchRad=.04;basePose.rightArmYawRad=.32;basePose.rightArmRollRad=-.22;
    basePose.rightForearmFlexRad=.11;basePose.leftArmPitchRad=-.08;basePose.leftArmRollRad=.22;
    basePose.leftForearmFlexRad=.25;basePose.legLPitchRad=.14; basePose.shinLKneeRad=.16;
    basePose.legRPitchRad=-.12;basePose.shinRKneeRad=.13;basePose.legLSplitZ=.19;basePose.legRSplitZ=-.11;
    basePose.swordLengthScale=1.16;
    rig.update(lock,{elapsedSec:t*4.2,walkAmplitude:0,walkPhaseRad:0,wheelSpinRad:0,steerAngleRad:0,
      swordSlashPhase:0,cannonRecoil:0,dt:1/60,optimusSakuga:basePose,dpDtAbs:.175*(1-f),matrixOverload:.15+.08*impact});
    rig.getSwordBladeEndpoints(p0,p1);
    rig.getMatrixCoreWorld(matrix.position);
    temp.subVectors(p1,p0);
    fxSword.position.copy(p0);
    fxSword.quaternion.setFromUnitVectors(up,temp.clone().normalize());
    fxSword.scale.set(.84,temp.length()/1.56,.88);
    bladeLights[0].position.copy(p0).lerp(p1,.27).add(V(.22,.38,.62));
    bladeLights[1].position.copy(p0).lerp(p1,.72).add(V(.20,.32,.54));
    bladeLights[0].intensity=26+11*impact;bladeLights[1].intensity=19+8*impact;
    const z=11.35-.8*f;
    camera.position.set(-4.38+.40*f,.52+.12*f,z);
    camera.lookAt(1.60-.11*f,3.21+.05*f,.26);
    camera.rotateZ(-.025);camera.updateMatrixWorld();
    for(const fog of fogs){fog.quaternion.copy(camera.quaternion);fog.material.uniforms.clock.value=t*4.2;}
    steamL.material.uniforms.alpha.value=.35+.14*impact;steamR.material.uniforms.alpha.value=.32+.19*impact;
    for(let i=0;i<streakCount;i++){
      const [a,b,c,d]=delays[i], cold=i>75;
      const u1=(a+t*(.4+.4*d))%1;
      if(cold)temp.set((b-.5)*3.75,3.7+c*2.05+a*.6,.9+(d-.5)*.5);
      else temp.copy(p0).lerp(p1,.16+b*.84).add(V((c-.47)*u1*1.8,-.5*u1*u1+.6*u1*d,(d-.5)*u1*1.4));
      const k=i*6;
      coords[k]=temp.x;coords[k+1]=temp.y;coords[k+2]=temp.z;
      coords[k+3]=temp.x-(c-.47)*(.12+.25*d);coords[k+4]=temp.y-.04-.15*d;coords[k+5]=temp.z-(d-.5)*.14;
      sparkColor.set(cold?'#37d0ff':a>.70?'#fff6cc':'#ff8c25').multiplyScalar((1-u1)*(cold?1.3:2.6));
      colors[k]=sparkColor.r;colors[k+1]=sparkColor.g;colors[k+2]=sparkColor.b;
      colors[k+3]=colors[k]*.17;colors[k+4]=colors[k+1]*.16;colors[k+5]=colors[k+2]*.12;
    }
    streakGeo.attributes.position.needsUpdate=true;streakGeo.attributes.color.needsUpdate=true;
    temp.copy(p0).lerp(p1,.61).project(camera);lens.uniforms.blade.value.set(temp.x*.5+.5,temp.y*.5+.5);
    lens.uniforms.time.value=t*4.2;
    canvas.dataset.progress=t.toFixed(3);
    canvas.dataset.bladeProjection=JSON.stringify([p0.clone().project(camera).toArray(),p1.clone().project(camera).toArray()]);
    composer.render();
  }
  function size(w:number){
    frameSize=w;const h=Math.round(w*9/16);
    renderer.setSize(w,h,false);composer.setSize(w,h);
  }
  const refresh=()=>{
    const rect=host.getBoundingClientRect();
    const width=Math.max(280,Math.min(rect.width,rect.height*16/9,1360));
    size(Math.round(width));draw(progress);
  };
  const ro=new ResizeObserver(refresh);ro.observe(host);refresh();
  async function capture(t:number):Promise<Blob|null>{
    if(disposed)return null;
    const old=frameSize;size(1920);draw(t);
    const blob=await new Promise<Blob|null>(r=>canvas.toBlob(r,'image/png'));
    if(!disposed){size(old);draw(progress);}
    return blob;
  }
  function dispose(){
    disposed=true;ro.disconnect();composer.dispose();renderPass.dispose();bloom.dispose();lens.dispose();output.dispose();
    rig.dispose();floor.dispose();environment.dispose();finishTex.dispose();
    const materials=new Set<T.Material>();scene.traverse(o=>{
      const m=o as T.Mesh;if(!m.geometry)return;
      m.geometry.dispose();for(const v of Array.isArray(m.material)?m.material:[m.material])if(v)materials.add(v);
    });
    for(const m of materials)m.dispose();
    renderer.dispose();canvas.remove();
  }
  return {renderAt:draw,capture,dispose};
}
