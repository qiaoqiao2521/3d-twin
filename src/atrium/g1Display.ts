import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Presentation-only reconstruction for the supplied G1 rev 1.0. Never modify a
 * cached resource, a URDF binding, or the inventory of the engineering viewer.
 * CAD coordinates below use metres (+X forward, +Y left, +Z up). */
const nickel = '#a4afb9';
const light = '#cfd5d9';

export function directG1(part: T.Mesh) {
  const name = part.name;
  const left = name.startsWith('left_');
  const side = left ? 1 : -1;
  // The original local joint axes are from g1_29dof_with_hand_rev_1_0.urdf.
  // Symmetric flexion with an opposing ankle keeps both soles on one plane.
  const joint = name.replace(/^(left|right)_/, '').replace(/_link$/, '');
  switch (joint) {
    case 'hip_pitch': part.rotateY(-.145); break;
    case 'knee': part.rotateY(.29); break;
    case 'ankle_pitch': part.rotateY(-.145); break;
    case 'waist_yaw': part.rotateZ(.055); break;
    case 'torso': part.rotateY(.045); break;
    case 'shoulder_pitch': part.rotateY(left ? -0.27 : .16); break;
    case 'shoulder_roll': part.rotateX(side * (left ? 0.43 : .266)); break;
    case 'shoulder_yaw': part.rotateZ(left ? 0.58 : .34); break;
    case 'elbow': part.rotateY(left ? 0.22 : 1.02); break;
    case 'wrist_roll': part.rotateX(left ? -1.65 : .20); break;
    case 'wrist_pitch': part.rotateY(left ? -0.63 : .09); break;
    case 'wrist_yaw': part.rotateZ(left ? -0.32 : .08); break;
    case 'hand_thumb_0': part.rotateY(-0.56); break;
    case 'hand_thumb_1': part.rotateZ(side * 0.38); break;
    case 'hand_thumb_2': part.rotateZ(side * 0.43); break;
    case 'hand_index_0': part.rotateZ(-side * (left ? .12 : .24)); break;
    case 'hand_index_1': part.rotateZ(-side * (left ? .32 : .42)); break;
    case 'hand_middle_0': part.rotateZ(-side * (left ? .35 : .43)); break;
    case 'hand_middle_1': part.rotateZ(-side * (left ? .46 : .52)); break;
  }
  const coat = (m: T.Material) => {
    if (!(m instanceof T.MeshStandardMaterial)) return m;
    const mat = m.clone();
    let color = light, metal = .52, rough = .33;
    if (/^(hip_pitch|waist|pelvis$|elbow|shoulder_roll|ankle_roll)/.test(joint)) {
      color = '#363e46'; metal = .58; rough = .32;
    } else if (joint === 'head') {
      color = '#242d39'; metal = .5; rough = .27;
    } else if (joint === 'logo') {
      color = '#2a323d'; metal = .64; rough = .33;
    } else if (joint.startsWith('hand_')) {
      color = joint.endsWith('palm') ? '#4b5460' : /_0$|thumb_1/.test(joint) ? '#697481' : '#2e3943';
      metal = /palm|_0$|thumb_1/.test(joint) ? .63 : .28; rough = .35;
    } else if (joint.startsWith('wrist_')) {
      color = joint === 'wrist_pitch' ? '#848c96' : '#384351';
      metal = .62; rough = .31;
    } else if (joint === 'knee') {
      color = nickel; metal = .63; rough = .29;
    }
    mat.color.set(color);
    mat.metalness = metal;
    mat.roughness = rough;
    return mat;
  };
  part.material = Array.isArray(part.material) ? part.material.map(coat) : coat(part.material);
}

/** One display insert per finish, parented to the original rigid CAD part.
 * Geometries use millimetres only while being authored, never at runtime. */
type Finish = 'graphite' | 'optic' | 'titanium' | 'led' | 'guide' | 'iris' | 'sensor' | 'visor';
const finishes = {
  graphite: [0x1e242d, .5, .36], optic: [0x26394a, .32, .175],
  titanium: [0x9da6b1, .84, .285], led: [0xaff7ff, .18, .25],
  guide: [0x074558, .32, .26], iris: [0x1b5372, .50, .105],
  sensor: [0x14181c, .18, .52], visor: [0x183347,.45,.195],
} as const;
type Detail = {mesh:T.Mesh; host:T.Mesh; material:T.MeshStandardMaterial};
function fittings(owner:T.Mesh, pieces:Detail[]) {
  const bins = new Map<Finish,T.BufferGeometry[]>();
  function place(f:Finish, g:T.BufferGeometry, x=0, y=0, z=0, ry=0, rx=0) {
    g.rotateX(rx).rotateY(ry).translate(x,y,z);
    if(!bins.has(f)) bins.set(f,[]);
    const geo = g.index ? g.toNonIndexed() : g;
    if(g!==geo)g.dispose();
    geo.deleteAttribute('uv');
    bins.get(f)!.push(geo);
  }
  function pin(f:Finish, r:number, len:number, x:number,y:number,z:number,axis:'Y'|'Z') {
    place(f,new T.CylinderGeometry(r,r,len,48),x,y,z,0,axis==='Z'?Math.PI/2:0);
  }
  function wire(f:Finish, points:number[][], radius:number, loop=false) {
    const curve = new T.CatmullRomCurve3(points.map(p=>new T.Vector3().fromArray(p)),loop);
    place(f,new T.TubeGeometry(curve,Math.max(32,points.length*6),radius,7,loop));
  }
  function assemble() {
    for (const [f,geometries] of bins) {
      const geo = mergeGeometries(geometries)!;
      geometries.forEach(g=>g.dispose());
      geo.scale(.001,.001,.001);
      const [color,metalness,roughness]=finishes[f];
      const m = new T.MeshStandardMaterial({color,metalness,roughness});
      if(f==='led'){m.emissive.set(0x8beaff);m.emissiveIntensity=1.55}
      if(f==='visor'){m.transparent=true;m.opacity=.704;m.depthWrite=false}
      if(f==='guide'){m.emissive.set(0x02aada);m.emissiveIntensity=.39}
      const mesh = new T.Mesh(geo,m);
      mesh.name = 'display/'+owner.name+'/'+f;
      mesh.castShadow=mesh.receiveShadow=f!=='led'&&f!=='guide';
      owner.add(mesh); pieces.push({mesh,host:owner,material:m});
    }
  }
  return {place,pin,wire,assemble};
}

function sensorHead(head:T.Mesh, parts:Detail[]) {
  const {place,wire,assemble} = fittings(head,parts);
  // The exported D435 and MID360 nodes are coordinate frames, not meshes.
  // Reconstruct a *visual* instrument in the real open, measured recess.
  // Keep the side gaps around the rotating sensor and its neck yoke open.
  // A turned sensor head with stepped end caps and a recessed optical belt.
  const lathe = (f:Finish, profile:number[][])=>{
    place(f, new T.LatheGeometry(profile.map(([r,z])=>new T.Vector2(r,z)),64),-3.7,0,0,0,Math.PI/2);
  };
  lathe('graphite',[[0,383],[22,383],[23,388],[26,389.5],[27,393],[31,394],[32.5,398],[32.5,404],[31,405],[31,450],[33,451.5],[33,459],[31,462],[28,466],[0,467]]);
  lathe('optic',[[31,403],[32,405],[32.4,409],[32.4,439],[32,443],[31,444.5]]);
  lathe('titanium',[[31,402],[33,403],[33,404.5],[31.5,405.2]]);
  lathe('sensor',[[31,441],[33,442],[34,445],[34,450],[31,452]]);
  lathe('guide',[[32,442],[33.2,443],[33.2,444],[32,445]]);
  lathe('titanium',[[32,411],[32.6,411.1],[32.6,412.1],[32,412.25]]);
  lathe('graphite',[[32,432],[32.7,432.8],[32.7,435.5],[32,435.9]]);
  // A thin, curved, smoke-glass window sits inside the original cast lip.
  // Cross-sections were sampled from the actual head geometry, not its AABB.
  const rows = [
    [390.5, 14, 50.0], [394, 21, 50.1], [400, 27, 49.3],
    [409, 32, 48.0], [419, 36.5, 46.7], [430, 39, 45.4],
    [442, 42, 43.8], [454, 44, 43.5], [462.5, 44, 45.4],
  ];
  const rowCount=32, cols=28;
  const curve = new T.CatmullRomCurve3(rows.map(p=>new T.Vector3().fromArray(p)));
  const positions:number[]=[], indices:number[]=[];
  for(let j=0;j<=rowCount;j++) {
    const {x:z,y:w,z:x} = curve.getPoint(j/rowCount);
    for(let i=0;i<=cols;i++) {
      const t=2*i/cols-1;
      const y=t*w;
      positions.push(x+6.5*(1-t*t),y,z);
      if(i===cols||j===rowCount)continue;
      const p=j*(cols+1)+i;
      indices.push(p,p+1,p+cols+1,p+1,p+cols+2,p+cols+1);
    }
  }
  const window = new T.BufferGeometry();
  window.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  window.setIndex(indices);window.computeVertexNormals();place('visor',window);
  // Camera bar in the sloping brow. Lens glass, gasket and bezel are separate
  // real surfaces, so parallax and reflected highlights survive a side view.
  const slope=.830776724;
  function brow(f:Finish,g:T.BufferGeometry,u:number,y:number,z=0) {
    place(f,g,55.4+u*Math.cos(slope)+z*Math.sin(slope),y,473.9-u*Math.sin(slope)+z*Math.cos(slope),slope);
  }
  brow('graphite',new RoundedBoxGeometry(5.5,86,18.5,3,2.6),0,0);
  brow('optic',new RoundedBoxGeometry(2.8,82,14.5,3,1.38),2.45,0);
  for(const [y,r] of [[-32,3.6],[-14,3.4],[0,4.3],[17.53,3.8],[32,3.55]]) {
    brow('titanium',new T.TorusGeometry(r,.39,7,24).rotateY(Math.PI/2),4.12,y);
    brow('sensor',new T.CylinderGeometry(r-.3,r-.3,1.9,24).rotateZ(Math.PI/2),4,y);
    brow('iris',new T.SphereGeometry(r*.76,20,12).scale(.27,1,1),4.84,y);
  }
  brow('led',new T.SphereGeometry(.79,12,6),4.1,9.6);
  const side = [[52,4,385.5],[51.9,18,389],[50.3,29,396],[48.8,36,407],
    [46.6,42.2,422],[44.5,46.3,439],[43.8,48.8,456],[46.9,50.3,467],
    [54.7,49.4,476],[64.6,43.2,486],[71.2,32,491],[73.1,17,492]];
  const ring = [...side,...side.slice().reverse().map(([x,y,z])=>[x,-y,z])];
  wire('guide',ring,1.55,true);
  wire('led',ring.map(([x,y,z])=>[x+1.10,y,z]),.81,true);
  assemble();
}
function hub(knee:T.Mesh,pieces:Detail[]) {
  const {place,pin,assemble}=fittings(knee,pieces);
  const s=knee.name.startsWith('left_')?1:-1;
  pin('graphite',23.5,1.6,0,s*35,0,'Y');
  pin('titanium',19.6,1.2,0,s*35.9,0,'Y');
  pin('graphite',16.9,1.2,0,s*36.3,0,'Y');
  pin('sensor',12.4,1.1,0,s*36.81,0,'Y');
  place('titanium',new T.TorusGeometry(10,.52,6,32),0,s*37.4,0,0,Math.PI/2);
  for(let i=0;i<6;i++){
    const t=Math.PI*(1/6+i/3);
    place('sensor',new T.CylinderGeometry(1.6,1.6,1,6),21.6*Math.cos(t),s*35.8,21.6*Math.sin(t));
  }
  assemble();
}

// Tiny flush axle caps make the seven actual joint axes legible at close range.
function pivot(joint:T.Mesh,parts:Detail[]) {
  const {place,assemble}=fittings(joint,parts);
  for(const sign of [-1,1]){
    const disc=(radius:number,height:number,sides:number)=>new T.CylinderGeometry(radius,radius,height,sides).rotateX(Math.PI/2);
    place('titanium',disc(4.7,.8,24),0,0,13*sign);
    place('graphite',disc(3.6,.6,24),0,0,13.43*sign);
    place('titanium',disc(1.61,.36,6),0,0,13.75*sign);
  }
  assemble();
}

/** Do not let the inserts become independent parts on explosion or ray-pick. */
export function installG1Display(meshes:T.Mesh[]) {
  const parts:Detail[]=[];
  const head=meshes.find(m=>m.name==='head_link');
  const torso=head?.parent;
  const linked = torso?.children.filter(child=>/^(d435|mid360)_link$/.test(child.name));
  if(head && linked?.length===2 && linked.every(n=>!(n as T.Mesh).isMesh&&!n.children.length)
      && head.geometry.getAttribute('position').count===2567) {
    sensorHead(head,parts);
  }
  if (parts.length) {
    for (const m of meshes) {
      if(/^(left|right)_knee_link$/.test(m.name)) hub(m,parts);
      if(/^(left|right)_hand_(thumb_[12]|index_[01]|middle_[01])_link$/.test(m.name)) pivot(m,parts);
    }
  }
  const hosts = new Map(parts.map(p=>[p.mesh,p.host]));
  return {
    pickables: [...meshes,...hosts.keys()],
    hostOf(m:T.Mesh){ return hosts.get(m) || m; },
    sync(scan:T.Material,ghost:T.Material) {
      for(const p of parts) p.mesh.material=p.host.material===scan?scan:p.host.material===ghost?ghost:p.material;
    },
    reset(){for(const p of parts)p.mesh.material=p.material},
  };
}

/** A Dex3-1 palm is a rigid link; the three digits are seven *different* links.
 * Show their entire articulated assembly when the palm is selected. */
export function g1Group(meshes:T.Mesh[],hit:T.Mesh){
  const side=hit.name.match(/^(left|right)_hand_/);
  return side ? meshes.filter(m=>m.name.startsWith(side[0])) : [hit];
}
