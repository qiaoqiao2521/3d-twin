import * as T from 'three';
import { loadGlbSceneResilient, disposeSceneHierarchy } from '../utils/resilientGlbLoader';
import { createStudioLightboxPmrem } from '../utils/hybridRayTracing';
import { directG1, g1Group, installG1Display } from './g1Display';

export type G1Focus = 'head' | 'hand' | 'knee';
export type G1Readout = { title:string; count:number; triangles:number; focus?:G1Focus };
export type G1Command = G1Focus | 'reset' | 'scan' | 'spread' | 'orbit' | 'full';

const v = () => new T.Vector3();
const clamp = T.MathUtils.clamp;
const azimuth = 2.13, elevation = .064;
const triangles = (m:T.Mesh) => (m.geometry.index?.count ?? m.geometry.getAttribute('position').count) / 3;

/** Meter-scale, display-only. Use the local parser, never edit the GLB or feed
 * cosmetic inserts / art-directed joint offsets into engineering or live IK. */
export function mountG1(host:HTMLDivElement, url:string, onPick:(v:G1Readout|null)=>void,
  onReady:()=>void, onFailure:()=>void) {
  const renderer = new T.WebGLRenderer({antialias:true, alpha:false, powerPreference:'low-power'});
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.09;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(26,1,.015,65);
  const canvas = renderer.domElement;
  canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:none;cursor:grab';
  canvas.tabIndex = 0;
  canvas.setAttribute('aria-label','宇树 G1 实景模型，拖动旋转，双指缩放，点按查看部件');
  host.append(canvas);
  scene.background = new T.Color('#0d1723');
  scene.environment = createStudioLightboxPmrem(renderer);
  scene.environmentIntensity = 1.35;
  scene.add(new T.HemisphereLight(0xcde9ff,0x52617b,.82));
  function light(color:number, intensity:number) {
    const key = new T.DirectionalLight(color,intensity);
    scene.add(key); return key;
  }
  const key = light(0xfff6ed,2.45), cool = light(0xb5e7ff,2.85);
  const contour = light(0xcce9ff,3.6), reflector = light(0xe2f4ff,1.35);
  key.position.set(3.4,4.6,1.43);
  key.castShadow = true;
  key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-1.6,right:1.6,bottom:-1.6,top:1.6,near:1,far:10});
  key.shadow.camera.updateProjectionMatrix();
  key.shadow.normalBias = .002;
  key.shadow.bias = -.0002;

  // Photometric backdrop with a distant, broken annular softbox. The light
  // source stays in the studio rather than orbiting through the model. Match
  // the deck to its falloff so a hard horizon never bisects the waist.
  const cove = new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{dim:{value:1},aspect:{value:1},angle:{value:0}},
    depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 p;
      void main(){p=position.xy;gl_Position=vec4(p,0.,1.);}`,
    fragmentShader:`varying vec2 p;uniform float dim,aspect,angle;
    float strip(float x,float width){float q=x/width;return exp(-q*q);}
    void main(){
      vec2 uv=p*vec2(aspect,1.);
      vec2 a=uv-vec2(.008*sin(angle),.123);
      float r=length(a);
      float top=smoothstep(-.78,1.,p.y);
      float fade=exp(-dot(a,a)*1.26);
      float rim=strip(r-.79,.002)+.15*strip(r-.79,.023);
      float b=max(0.,.4+.52*sin(angle*.42+atan(a.y,a.x)*2.7));
      float bar=smoothstep(.0,.5,a.x)*smoothstep(-.48,.15,a.y);
      float horizon=strip(p.y+.396,.145);
      float window=strip(uv.x+.43-p.y*.16,.21);
      vec3 col=vec3(.0017,.0032,.006)+vec3(.018,.047,.081)*fade
        +vec3(.043,.078,.108)*fade*window
        +vec3(.018,.045,.068)*horizon*exp(-uv.x*uv.x*.64)
        +vec3(.042,.067,.092)*(rim*b+strip(r-.799,.0014)*bar*.48)
        +vec3(.014,.015,.016)*top*fade;
      float grain=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5;
      gl_FragColor=vec4(col*dim,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb+=grain*.009;
    }`
  }));
  cove.frustumCulled=false;
  cove.renderOrder=-10;
  scene.add(cove);
  const deck = new T.Group();
  scene.add(deck);
  const floorMaterial = new T.MeshStandardMaterial({
    color:0x132532,metalness:.57,roughness:.41,transparent:true,depthWrite:false
  });
  floorMaterial.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 deckSpace;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\ndeckSpace=position.xy;');
    shader.fragmentShader='varying vec2 deckSpace;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
      'diffuseColor.a*=1.-smoothstep(.64,1.73,length(deckSpace));\n#include <opaque_fragment>');
  };
  const floor=new T.Mesh(new T.PlaneGeometry(3.5,3.5),floorMaterial);
  floor.rotation.x=-Math.PI/2;
  floor.renderOrder=-2;
  floor.receiveShadow=true;
  deck.add(floor);
  // Feathered contact with the floor plus engraved concentric turntable lines.
  const contact=new T.Mesh(new T.PlaneGeometry(3,3),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 p; void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;void main(){
      float r=length(p);
      float aa=max(fwidth(r),.0001);
      float e=1.-smoothstep(.0007,.0007+aa,abs(r-.63));
      float f=1.-smoothstep(.00065,.00065+aa,abs(r-.644));
      float o=exp(-dot(p,p)*5.)*.72;
      vec3 col=mix(vec3(.005,.009,.019),vec3(.32,.58,.71),max(e,f*.54));
      gl_FragColor=vec4(col,o+.44*e+.25*f);
      #include <colorspace_fragment>
    }`
  }));
  contact.rotation.x=-Math.PI/2;
  contact.position.y=.0004; deck.add(contact);
  const scan=new T.MeshBasicMaterial({color:0x84cbe0,wireframe:true,transparent:true,opacity:.34});
  const ghost=new T.MeshStandardMaterial({color:0x3e687a,roughness:.61,transparent:true,opacity:.053,depthWrite:false});
  const originals=new Map<T.Mesh,T.Material|T.Material[]>();
  const meshes:T.Mesh[]=[];
  const joints:{m:T.Mesh;home:T.Vector3;offset:T.Vector3}[]=[];
  let model:T.Group | undefined, insert:ReturnType<typeof installG1Display> | undefined;
  let selected:T.Mesh[]=[], stopped=false, rotating=false, scanning=false;
  let deckY=0, spread=0, goalSpread=0, yaw=azimuth, pitch=elevation, distance=3.32;
  let goalYaw=yaw,goalPitch=pitch,goalDistance=distance,fit=distance;
  const target=v(),goal=v(),center=v();
  let frame=0,last=0;
  const abort = new AbortController(), {signal}=abort;
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  function invalidate(){
    if(!stopped&&!document.hidden&&!frame){
      if(!rotating)canvas.setAttribute('aria-busy','true');
      frame=requestAnimationFrame(draw);
    }
  }
  // ResizeObserver fires after rAF. Resizing its drawing buffer there clears
  // the presented frame; defer the resize until the frame that replaces it.
  let resizeDue=true;
  function resize(){resizeDue=true;invalidate()}
  function measure(){
    resizeDue=false;
    const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);
    const ratio=Math.min(2,window.devicePixelRatio||1,Math.sqrt(2400000/(w*h)));
    renderer.setDrawingBufferSize(w,h,ratio);
    camera.aspect=w/h; camera.updateProjectionMatrix();
    fit=Math.max(3.36,1.92/camera.aspect);
    if(!selected.length){goalDistance=fit+(goalSpread ? .52:0);if(!model)distance=fit}
    else focusPosition(true);
  }
  function materials(){
    for(const m of meshes){
      m.material=selected.includes(m)?originals.get(m)!:scanning?scan:selected.length?ghost:originals.get(m)!;
      m.castShadow=m.material!==ghost&&m.material!==scan;
    }
    insert?.sync(scan,ghost);
    renderer.shadowMap.needsUpdate=true; invalidate();
  }
  function focusPosition(reframe:boolean) {
    if(!selected.length){goal.copy(center);if(reframe)goalDistance=fit+(goalSpread ? .52:0);return}
    const bounds=new T.Box3();
    for(const m of selected){
      if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
      bounds.union(m.geometry.boundingBox!.clone().applyMatrix4(m.matrixWorld));
    }
    bounds.getCenter(goal);
    const head=selected[0].name==='head_link';
    if (head) goal.set(.016,0,.429).applyMatrix4(selected[0].matrixWorld);
    if(!reframe)return;
    const size=bounds.getSize(v());
    const ratio=Math.max(.6,Math.min(1,camera.aspect));
    goalDistance=head ? .65/ratio:selected.length>1 ? .68/ratio:clamp(size.length()*2.62/ratio,.46,fit*.86);
  }
  function focus(m?:T.Mesh) {
    selected=m?g1Group(meshes,m):[];
    focusPosition(true); materials();
    if(!m){onPick(null);return}
    const side=m.name.startsWith('left_')?'左':'右';
    const part:G1Focus|undefined=selected.length>1?'hand':m.name==='head_link'?'head':m.name.endsWith('_knee_link')?'knee':undefined;
    const title=part==='hand'?side+'灵巧手':part==='head'?'头部':part==='knee'?side+'膝关节':m.name.replace(/_link$/,'').replaceAll('_',' ');
    onPick({title,count:selected.length,triangles:selected.reduce((sum,x)=>sum+triangles(x),0),focus:part});
  }
  function command(op:G1Command){
    switch(op){
      case 'reset':
        rotating=scanning=false;goalSpread=0;yaw=azimuth+Math.atan2(Math.sin(yaw-azimuth),Math.cos(yaw-azimuth));goalYaw=azimuth;goalPitch=elevation;focus();break;
      case 'full':focus();break;
      case 'scan':scanning=!scanning;materials();break;
      case 'spread':goalSpread=1-goalSpread;focusPosition(true); break;
      case 'orbit':rotating=!rotating;break;
      default:{
        const name={head:'head_link',hand:'left_hand_palm_link',knee:'left_knee_link'}[op];
        goalYaw=azimuth;goalPitch=elevation;
        focus(meshes.find(m=>m.name===name));
      }
    }
    invalidate();
  }
  function draw(now:number){
    frame=0;if(stopped||document.hidden)return;
    if(resizeDue)measure();
    const dt=Math.min(.21,Math.max(.001,(now-last)/1000));last=now;
    const k=reduced.matches?1:1-Math.exp(-dt*14);
    const ease=(a:number,b:number)=>Math.abs(a-b)<.0002?b:a+(b-a)*k;
    if(rotating&&pointers.size===0)goalYaw+=Math.min(dt,.075)*.32;
    if(spread!==goalSpread){
      spread=ease(spread,goalSpread);
      // Both shins and ankle carriages descend in exploded view.
      deck.position.y=deckY-(.085+.075)*spread;
      for(const {m,home,offset} of joints)m.position.copy(home).addScaledVector(offset,spread);
      model?.updateMatrixWorld(true);
      focusPosition(false);renderer.shadowMap.needsUpdate=true;
    }
    yaw=ease(yaw,goalYaw);pitch=ease(pitch,goalPitch);distance=ease(distance,goalDistance);
    target.lerp(goal,k);
    if(target.distanceToSquared(goal)<1e-10)target.copy(goal);
    camera.position.setFromSphericalCoords(distance,Math.PI/2-pitch,yaw).add(target);
    camera.lookAt(target);
    cove.material.uniforms.angle.value=yaw;
    cove.material.uniforms.aspect.value=camera.aspect;
    cove.material.uniforms.dim.value=selected.length ? .29:1;
    cool.position.setFromSphericalCoords(5,.86,yaw+1.46);
    contour.position.setFromSphericalCoords(6,1.1,yaw-2.7);
    reflector.position.setFromSphericalCoords(6,1.74,yaw-.45);
    deck.visible=!selected.length&&!scanning&&camera.position.y>deck.position.y+.005;
    renderer.render(scene,camera);
    const moving=spread!==goalSpread||yaw!==goalYaw||pitch!==goalPitch||distance!==goalDistance||!target.equals(goal);
    if(!moving||rotating)canvas.setAttribute('aria-busy','false');
    if(rotating||moving)invalidate();
  }
  const pointers=new Map<number,T.Vector2>(), ray=new T.Raycaster();
  let gestureTravel=0;
  function span(){const [a,b]=[...pointers.values()];return Math.max(4,a.distanceTo(b))}
  function zoom(mult:number){goalDistance=clamp(goalDistance*mult,.28,fit*1.66);invalidate()}
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    canvas.setPointerCapture(e.pointerId);
    gestureTravel=pointers.size?100:0;pointers.set(e.pointerId,new T.Vector2(e.clientX,e.clientY));
    canvas.style.cursor='grabbing';
  },{signal});
  canvas.addEventListener('pointermove',e=>{
    const previous=pointers.get(e.pointerId);if(!previous)return;
    const dx=e.clientX-previous.x,dy=e.clientY-previous.y;
    gestureTravel+=Math.hypot(dx,dy);
    const before=pointers.size===2?span():0;
    previous.set(e.clientX,e.clientY);
    if(pointers.size===2)zoom(before/span());
    else if(pointers.size===1){
      goalYaw-=dx*5/Math.max(1,host.clientWidth);
      goalPitch=clamp(goalPitch+dy*3/Math.max(1,host.clientHeight),-1.1,1.29);
    }
    invalidate();
  },{signal});
  canvas.addEventListener('pointerup',e=>{
    if(!pointers.delete(e.pointerId)||pointers.size)return;
    canvas.style.cursor='grab';
    if(gestureTravel>5||!insert)return;
    const r=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),camera);
    const raw=ray.intersectObjects(insert.pickables,false)[0]?.object as T.Mesh|undefined;
    const picked=raw&&insert.hostOf(raw);
    focus(picked&&!selected.includes(picked)?picked:undefined);
  },{signal});
  function clearPointer(e:PointerEvent){pointers.delete(e.pointerId);if(!pointers.size)canvas.style.cursor='grab'}
  canvas.addEventListener('pointercancel',clearPointer,{signal});
  canvas.addEventListener('lostpointercapture',clearPointer,{signal});
  canvas.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey)return;e.preventDefault();zoom(Math.exp(e.deltaY*.0012));
  },{passive:false,signal});
  canvas.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight')goalYaw+=e.key==='ArrowLeft'?-.22:.22;
    else if(e.key==='ArrowUp'||e.key==='ArrowDown')goalPitch=clamp(goalPitch+(e.key==='ArrowUp' ? .14:-.14),-1.1,1.29);
    else if(e.key==='+'||e.key==='-')zoom(e.key==='+' ? .88:1.14);
    else if(e.key==='Escape')focus();
    else return;
    e.preventDefault();invalidate();
  },{signal});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!stopped)onFailure()},{signal});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=0}else invalidate();
  },{signal});
  const sizeObserver=new ResizeObserver(resize);
  sizeObserver.observe(host);resize();
  loadGlbSceneResilient(url).then(root=>{
    if(stopped){disposeSceneHierarchy(root,{disposeTextures:true});return}
    model=root;scene.add(root);
    root.traverse(node=>{if((node as T.Mesh).isMesh)meshes.push(node as T.Mesh)});
    if(meshes.length!==49||meshes.reduce((s,m)=>s+triangles(m),0)!==117085)throw Error('G1 revision');
    const oldMaterials=new Set<T.Material>();
    for (const m of meshes){
      for(const mat of Array.isArray(m.material)?m.material:[m.material])oldMaterials.add(mat);
      directG1(m);originals.set(m,m.material);m.castShadow=m.receiveShadow=true;
    }
    oldMaterials.forEach(m=>m.dispose());
    insert=installG1Display(meshes);
    if(insert.pickables.length!==87)throw Error('G1 optics revision');
    root.updateMatrixWorld(true);
    const initial=new T.Box3().setFromObject(root,true);
    initial.getCenter(center);
    deckY=initial.min.y-.0005;
    deck.position.y=deckY;
    target.copy(center);goal.copy(center);
    // Decompose in local joint space so the 38 inserts always follow their
    // host, and assembly is an exact restoration of the source translations.
    for(const m of meshes){
      const name=m.name.replace(/^(left|right)_/,'');
      const side=m.name.startsWith('left_')?-1:1;
      const vec=v();
      if(name==='head_link')vec.y=.148;
      else if(name==='shoulder_pitch_link')vec.z=.123*side;
      else if(name==='hip_pitch_link')vec.z=.075*side;
      else if(name==='knee_link')vec.y=-.085;
      else if(name==='wrist_roll_link')vec.set(.058,.01,.05*side);
      else if(name==='ankle_pitch_link')vec.y=-.075;
      else if(name==='elbow_link')vec.set(.02,-.054,.025*side);
      else if(name==='torso_link')vec.y=.065;
      else continue;
      const inverse=m.parent!.getWorldQuaternion(new T.Quaternion()).invert();
      joints.push({m,home:m.position.clone(),offset:vec.applyQuaternion(inverse)});
    }
    renderer.shadowMap.needsUpdate=true;onReady();resize();
  }).catch(()=>{if(!stopped)onFailure()});
  return {command,dispose(){
    stopped=true;abort.abort();sizeObserver.disconnect();cancelAnimationFrame(frame);
    insert?.reset();originals.forEach((mat,m)=>{m.material=mat});
    disposeSceneHierarchy(scene,{disposeTextures:true});key.shadow.dispose();
    scan.dispose();ghost.dispose();scene.environment?.dispose();
    renderer.dispose();canvas.remove();
  }};
}
