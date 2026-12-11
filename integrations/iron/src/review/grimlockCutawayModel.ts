import { Box3, InstancedMesh, Matrix4, MeshStandardMaterial, Group, Color, Vector3 } from 'three';
import { createCybertronForge514Rig } from '../forge/forgeAssembly514';
import type { GrimlockInspectionSnapshot } from '../forge/grimlockInspection';
import { grimGround, newGrimPose, type GrimForm } from '../forge/grimlockCommandStance';
import { grimlockModuleForPart, type GrimlockModule } from '../forge/grimlockRoleGeometry';

export type CutawayModule = GrimlockModule | 'structure';
export const cutawayModule = (name:string):CutawayModule=>grimlockModuleForPart(name) ?? 'structure';
const unit = (value: number) => Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
export type CutawayView = 'threeQuarter' | 'front' | 'side' | 'rear';

export function fitGrimlockInspection(bounds:Box3,direction:Vector3,aspect:number,fov=38) {
  const center=bounds.getCenter(new Vector3()),size=bounds.getSize(new Vector3()).multiplyScalar(.5);
  const f=direction.clone().normalize();
  const r=new Vector3(0,1,0).cross(f).normalize(),u=f.clone().cross(r);
  const tangent=Math.tan(fov*Math.PI/360)*.82;
  const mx=tangent*Math.max(.15,aspect),my=tangent;
  let distance=.8;
  const corner=new Vector3();
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
    corner.set(x*size.x,y*size.y,z*size.z);
    const forward=corner.dot(f),hor=Math.abs(corner.dot(r)),vertical=Math.abs(corner.dot(u));
    distance=Math.max(distance,forward+Math.max(hor/mx,vertical/my,.25));
  }
  return {center,eye:center.clone().addScaledVector(f,distance),distance};
}

export function createGroundedGrimlockSnapshot(form: GrimForm): GrimlockInspectionSnapshot {
  // This rig is owned solely by the inspection page. It is not added to the
  // inspection scene; all drawn matrices come from a separate immutable copy.
  const pg = form === 'robot' ? 1 : 0;
  const source = createCybertronForge514Rig(true, 1, 'grimlock');
  try {
    const pose = newGrimPose(form, -1);
    const dyn = { wheelSpinRad: 0, steerAngleRad: 0, walkPhaseRad: 0, walkAmplitude: 0,
      swordSlashPhase: 0, cannonRecoil: 0, elapsedSec: 0, dt: 1/60, signatureArticulation: pose };
    for (let i=0; i<24; i++) {
      source.root.updateMatrixWorld(true);
      source.update(pg, dyn);
      const settle=grimGround(pose, source.getGrimlockGeometry(), [true,true]);
      if (settle) { source.root.position.y+=settle.dy; pose.bias=settle.bias; }
    }
    const shot=source.snapshotGrimlockInspection();
    if (!shot?.parts.length) throw new Error('没有可检查的钢锁网格');
    return shot;
  } finally { source.dispose(); }
}

export function previewMatrix(neutral: readonly number[], direction: Vector3, amount: number, out=new Matrix4()): Matrix4 {
  const f = unit(amount);
  out.fromArray(neutral);
  out.elements[12]+=direction.x*f;
  out.elements[13]+=direction.y*f;
  out.elements[14]+=direction.z*f;
  return out;
}

export function makeGrimlockCutawayModel(snapshot: GrimlockInspectionSnapshot, form: GrimForm) {
  type Part = (typeof snapshot.parts)[number];
  type Batch = {parts: Part[]; mesh: InstancedMesh};
  const root = new Group(), groups = new Map<CutawayModule, {bounds: Box3; vector: Vector3; batches: Batch[]}>();
  const materials = new Map<string, MeshStandardMaterial>();
  const sources = new Map<string,{id:CutawayModule; parts:Part[]}>();
  const scratch=new Matrix4(), box = new Box3(), full = new Box3(), shapeSize=new Vector3();
  let disposed=false;
  for (const part of snapshot.parts) {
    const id=cutawayModule(part.name), key=id+'|'+part.geometryKey+'|'+part.materialKey;
    const bucket=sources.get(key);
    if(bucket) bucket.parts.push(part);
    else sources.set(key,{id,parts:[part]});
  }
  for(const {id,parts} of sources.values()){
    const as=parts[0],geo=snapshot.geometry.get(as.geometryKey);
    if (!geo) throw new Error('缺少网格：'+as.geometryKey);
    let mat=materials.get(as.materialKey);
    if (!mat) {
      mat=new MeshStandardMaterial({color:new Color(...as.color), metalness:.24, roughness:.57});
      materials.set(as.materialKey,mat);
    }
    if (!geo.boundingBox) geo.computeBoundingBox();
    const mesh=new InstancedMesh(geo,mat,parts.length);
    mesh.name='GrimlockInspection_'+id;
    mesh.frustumCulled=false;
    root.add(mesh);
    let group=groups.get(id);
    if (!group) {group={bounds:new Box3(),vector:new Vector3(),batches:[]};groups.set(id,group);}
    group.batches.push({parts,mesh});
    for(const part of parts) {
      scratch.fromArray(part.matrix);
      if(geo.boundingBox)group.bounds.union(box.copy(geo.boundingBox).applyMatrix4(scratch));
    }
    full.union(group.bounds);
  }
  const center=full.getCenter(new Vector3()),size=full.getSize(shapeSize),scale=Math.max(size.x,size.y,size.z)*.18;
  for (const [id,group] of groups) {
    const pos=group.bounds.getCenter(new Vector3());
    group.vector.copy(cutawayVector(id,form,pos.sub(center),scale));
  }
  const layout=(focus:CutawayModule|'all',amount:number)=>{
    amount=focus==='all'?unit(amount):0;
    const bounds = new Box3();
    if(disposed) return bounds;
    for(const [id,g] of groups){
      const show=focus==='all'||id===focus;
      if(show)bounds.union(box.copy(g.bounds).translate(new Vector3().copy(g.vector).multiplyScalar(amount)));
      for(const {parts,mesh} of g.batches){
        mesh.visible=show;
        if(!show)continue;
        for(let i=0;i<parts.length;i++) mesh.setMatrixAt(i,previewMatrix(parts[i].matrix,g.vector,amount,scratch));
        mesh.instanceMatrix.needsUpdate=true;
      }
    }
    return bounds;
  };
  const list=[...groups.entries()].map(([id,g])=>({id,parts:g.batches.reduce((n,b)=>n+b.parts.length,0)}));
  return {root, list, layout, dispose(){
    if(disposed)return;
    disposed=true;
    for(const {batches} of groups.values())for(const {mesh} of batches) {root.remove(mesh);mesh.dispose();}
    for(const mat of materials.values()) mat.dispose();
    snapshot.dispose();
    groups.clear(); sources.clear(); materials.clear();
  }};
}

export function cutawayVector(id: CutawayModule, form: GrimForm, relative: Vector3, scale: number): Vector3 {
  // Stable physical assembly IDs, not draw-call groups. Deliberate directions
  // separate jaw, skull, eyes, foreclaws, legs and corresponding load paths.
  const beast=form==='beast', sign=Math.sign(relative.x)||1;
  const v=new Vector3();
  switch(id){
   case 'jaw': v.set(beast?.35:1,-.42,beast?1:.48);break;
   case 'skull': v.set(beast?.04:1,.40,beast?1.06:.44);break;
   case 'eyes': v.set(beast?-.17:1.34,.67,beast?1.45:.78);break;
   case 'throat': v.set(beast?.08:1.38,-.12,beast?.48:.09);break;
   case 'tail': v.set(beast?-.03:-1.24,.08,beast?-1.24:.52);break;
   case 'helm': v.set(0,1.05,-.06);break;
   case 'spine': v.set(0,.88,-.72);break;
   case 'hip': v.set(0,-.20,-.55);break;
   case 'hindFoot': v.set(sign*.38,-.96,.17);break;
   case 'hindLeg': v.set(sign*.42,-.36,-.08);break;
   case 'foreclaw': v.set(sign*.46,.02,.63);break;
   case 'shoulder': case 'structure': return v; // keep main chassis as datum
  }
  return v.multiplyScalar(scale);
}
