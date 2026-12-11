/** Grimlock's authored shell modules. Software-only original modeling; no imported toy mesh. */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import type { FullForgePartBlueprint } from './forgeAssembly514';

export type GrimlockModule = 'skull' | 'jaw' | 'eyes' | 'foreclaw' | 'spine' | 'shoulder' | 'hip' | 'hindLeg' | 'hindFoot' | 'tail' | 'helm' | 'throat';
export function grimlockModuleForPart(name: string): GrimlockModule | null {
  if (name === 'RexSkullThroatPlasmaMuzzle' || /^RexUpperSkullCannon_[01]$/.test(name)) return 'throat';
  if (/^RexUpperSkullCannon_Eye|^RexUpperSkullCannon_(15[6-9])$/.test(name)) return 'eyes';
  if (name.startsWith('RexUpperSkullCannon')) return 'skull';
  if (name.startsWith('RexLowerJawCannon')) return 'jaw';
  if (name.startsWith('RexTailPincerBlade') || name.startsWith('RexLeftShieldSpiral')) return 'tail';
  if (name.startsWith('RexTinyForeclaw')) return 'foreclaw';
  if (name.startsWith('RexSplayedRibShoulderShield')) return 'shoulder';
  if (name.startsWith('RexDigitigradeTalon') || /^RexReverseJointLeg_4(?:1[6-9]|2\d|3[0-3])$/.test(name)) return 'hindFoot';
  if (name.startsWith('RexReverseJointLeg')) return Number(name.split('_').at(-1)) < 35 ? 'hip' : 'hindLeg';
  if (name.startsWith('RexSplitDorsalSpineChest') || name.startsWith('RexTyrantGildedTorso')) return 'spine';
  if (name.startsWith('GrimlockPlasmaBreathCable')) return 'throat';
  if (name.startsWith('Grimlock')) return 'helm';
  return null;
}

type Section = readonly [z: number, centerY: number, halfWidth: number, halfHeight: number];
const octagon = [[1,.48],[.72,1],[-.72,1],[-1,.48],[-1,-.56],[-.7,-1],[.7,-1],[1,-.56]] as const;
/** Closed bevel-profile loft, section loops are CCW viewed from the front (+Z). */
function loft(sections: readonly Section[]) {
  const points: number[] = [], uv: number[] = [], tri: number[] = [];
  for (const [z, cy, w, h] of sections) {
    for (let i = 0; i < octagon.length; i++) {
      const [x, y] = octagon[i]; points.push(x*w, cy+y*h, z); uv.push(i / 8, (z-sections[0][0])/(sections.at(-1)![0]-sections[0][0]));
    }
  }
  for (let j=0;j<sections.length-1;j++) for (let i=0;i<8;i++) {
    const a=j*8+i,b=j*8+(i+1)%8,c=a+8,d=b+8;
    tri.push(a,b,c,b,d,c);
  }
  const end=(sections.length-1)*8;
  for(let i=1;i<7;i++) tri.push(0,i+1,i,end,end+i,end+i+1);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setIndex(tri);
  const flat=g.toNonIndexed(); g.dispose(); flat.computeVertexNormals(); flat.computeBoundingBox(); flat.computeBoundingSphere();
  return flat;
}

function chamferedProfile(points: readonly (readonly [number,number])[], depth: number, bevel: number) {
  const shape=new THREE.Shape(points.map(([x,y])=>new THREE.Vector2(x,y)));
  shape.closePath();
  const g=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSize:bevel,bevelThickness:bevel,bevelSegments:1,curveSegments:8,steps:1});
  g.translate(0,0,-depth*.5);
  return g;
}

function eyeWell() {
  // Inner chamfer exposes a real opening: not a luminous decal or flat plane.
  const pts=[[-.158,-.036],[-.133,.061],[-.064,.114],[.103,.074],[.163,.014],[.101,-.082],[-.029,-.091]] as const;
  const outer=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)));
  outer.closePath();
  const hole=new THREE.Path(pts.slice().reverse().map(([x,y])=>new THREE.Vector2(x*.62,y*.65)));
  hole.closePath(); outer.holes.push(hole);
  const g=new THREE.ExtrudeGeometry(outer,{depth:.057,bevelEnabled:true,bevelSize:.009,bevelThickness:.009,bevelSegments:1,steps:1});
  g.translate(0,0,-.019);
  return g;
}

export function createGrimlockRoleGeometry() {
  const grip=[[-.24,0,.052,.047],[-.17,0,.068,.062],[.035,-.012,.064,.048],[.13,-.028,.049,.040]] as const;
  return {
    grimlockEyeWell:eyeWell(),
    grimlockEyeLens:chamferedProfile([[-.087,-.029],[-.052,.028],[.065,.025],[.096,-.010],[.044,-.033]],.031,.009),
    grimlockOrbitalBrow:chamferedProfile([[-.21,-.021],[-.132,.076],[.029,.067],[.232,.020],[.17,-.037],[-.032,-.05]],.135,.014),
    grimlockCranialSlab:loft([[-.32,-.020,.30,.12],[-.23,.020,.45,.23],[.08,.015,.42,.235],[.285,-.065,.345,.145]]),
    grimlockCheekShell:chamferedProfile([[-.28,.004],[-.255,.122],[-.08,.139],[.207,.086],[.28,-.007],[.156,-.115],[-.139,-.145]],.19,.022),
    grimlockSnoutCap:loft([[-.32,.033,.27,.175],[-.12,.02,.35,.234],[.16,-.008,.312,.19],[.24,-.066,.218,.127]]),
    grimlockTailShell:loft([[-.29,.016,.33,.30],[-.18,.005,.49,.363],[.12,.01,.52,.365],[.29,.004,.44,.323]]),
    grimlockTailTipShell:loft([[-.29,.016,.33,.30],[-.18,.005,.49,.363],[.12,.01,.52,.365],[.29,.004,.44,.323]]).scale(.7,.7,1),
    grimlockLegShank:chamferedProfile([[-.196,-.335],[.182,-.321],[.269,-.11],[.223,.198],[.085,.341],[-.185,.263],[-.265,.037]],.30,.035),
    grimlockCuirassWedge:chamferedProfile([[-.60,.11],[-.51,.33],[.225,.263],[.54,.15],[.46,-.069],[.23,-.29],[-.52,-.18]],.34,.039),
    grimlockHelmOptic:chamferedProfile([[-.068,.018],[-.051,.034],[.063,.016],[.047,-.026],[-.053,-.022]],.038,.006),
    grimlockThroatYoke:loft([[-.26,-.066,.084,.053],[-.176,-.020,.16,.083],[.094,.022,.188,.096],[.213,.026,.106,.054]]),
    grimlockJawRail:loft([[-.258,0,.128,.067],[-.15,-.021,.156,.10],[.135,-.029,.143,.081],[.255,.008,.094,.047]]),
    grimlockForeClawLink:loft(grip),
    grimlockForeFinger:loft([[-.112,.025,.048,.042],[-.059,.029,.052,.046],[.047,.005,.042,.037],[.109,-.046,.028,.027],[.138,-.087,.003,.006]]),
    grimlockShoulderLamella:chamferedProfile([[-.32,-.11],[-.23,.19],[-.07,.25],[.235,.16],[.33,-.005],[.16,-.159],[-.07,-.18]],.21,.026),
    grimlockChestLamella:chamferedProfile([[-.31,.055],[-.225,.24],[.19,.225],[.326,.08],[.247,-.187],[-.055,-.226],[-.23,-.139]],.19,.027),
    grimlockForeJoint:new RoundedBoxGeometry(.156,.134,.150,1,.025),
    grimlockToeCap:loft([[-.145,.02,.084,.054],[-.071,.021,.107,.080],[.08,.015,.103,.067],[.226,-.011,.068,.038],[.253,-.023,.035,.021]]),
    grimlockHelmCore:loft([[-.247,-.012,.185,.225],[-.136,.004,.229,.272],[.061,.034,.223,.270],[.208,.057,.169,.203]]),
    grimlockHelmCrown:chamferedProfile([[-.094,-.15],[-.121,.062],[-.039,.235],[.031,.258],[.096,.073],[.079,-.115]],.22,.017),
    grimlockHelmMask:chamferedProfile([[-.221,.078],[-.12,.119],[.139,.111],[.22,.055],[.144,-.145],[-.109,-.165],[-.185,-.063]],.13,.015),
    grimlockGorget:new RoundedBoxGeometry(.56,.22,.47,1,.05),
    grimlockHipShell:chamferedProfile([[-.27,.182],[.231,.183],[.294,.056],[.224,-.12],[.063,-.245],[-.085,-.234],[-.248,-.101]],.21,.023),
  };
}

type Part = FullForgePartBlueprint;
type Vec = [number,number,number];
const O:Vec=[0,0,0];
function reform(p:Part, geoKind:Part['geoKind'], matKey:Part['matKey'], baseScale:Vec, truckPos:Vec, mechaPos:Vec,
  truckRot:Vec=p.truckRot,mechaRot:Vec=p.mechaRot):Part {
  return {...p,geoKind,matKey,baseScale,truckPos,mechaPos,truckRot,mechaRot};
}
const U:Vec=[1,1,1];

/** Re-purpose specific existing slots; stable IDs/names and gameplay bindings carry through both endpoint forms. */
export function rebuildGrimlockRole(parts: readonly Part[]):Part[] {
  return parts.map(p=>{
    const n=p.name, i=Number(n.slice(n.lastIndexOf('_')+1)), j=Math.floor(i/2), s=i%2===0?-1:1;
    if (/^RexUpperSkullCannon_[01]$/.test(n)) {
      // Replace a doubly stacked rear coil with a split mechanical yoke.
      // It seats the core against the neck/wrist without touching the active muzzle axis.
      return reform(p,'grimlockThroatYoke','darkGunmetal',U,
        [s*.142,2.563,1.525],[1.66+s*.109,3.969,.809],
        [.04,s*.07,s*.12],[.09,s*.076,s*.095]);
    }
    if (n.startsWith('RexUpperSkullCannon_Eye_')) {
      const side=n.endsWith('_L')?-1:1;
      return reform(p,'grimlockEyeLens','crimsonOptic',U,[side*.638,3.105,1.711],[1.66+side*.431,4.360,1.088],[0,side*1.05,0],[.04,side*.97,0]);
    }
    if (/^RexUpperSkullCannon_15[6-9]$/.test(n)) {
      const ring=i<158;
      return reform(p,ring?'grimlockEyeWell':'grimlockOrbitalBrow',ring?'darkGunmetal':'hydraulicBrass',U,
        [s*(ring?.652:.562),ring?3.105:3.245,ring?1.719:1.716],
        [1.66+s*(ring?.445:.388),ring?4.36:4.488,ring?1.096:1.065],
        [0,s*1.05,0],[.04,s*.97,0]);
    }
    if (/^RexUpperSkullCannon_\d+$/.test(n)&&j>=81) {
      // Interlocking cranial castings, not a uniform row of floating roof pads.
      if (j===81||j===100) return reform(p,'grimlockCranialSlab','grimlockTemperedSteel',
        j===81?[.78,.75,.93]:[.70,.67,.97],
        [s*(j===81?.201:.169),j===81?3.20:3.177,j===81?1.371:1.918],
        [1.66+s*(j===81?.170:.137),j===81?4.444:4.415,j===81?.54:1.096],
        [.03,s*.04,0],[.12,s*.044,0]);
      if (j===124||j===150) return reform(p,'grimlockSnoutCap',j===124?'grimlockTemperedSteel':'brushedTitanium',
        j===124?[.72,.66,.92]:[.70,.64,.82],
        [s*(j===124?.167:.134),j===124?3.042:2.937,j===124?2.333:2.591],
        [1.66+s*(j===124?.136:.111),j===124?4.270:4.143,j===124?1.53:1.788],
        [.20,s*.022,0],[.18,s*.036,0]);
      if (j===89||j===110||j===138) {
        const rank=j===89?0:j===110?1:2;
        return reform(p,'grimlockCheekShell',rank===1?'grimlockTemperedSteel':'brushedTitanium',
          [1.01-.095*rank,.88-.13*rank,1],
          [s*(.520-.06*rank),2.984-.034*rank,1.432+rank*.498],
          [1.66+s*(.369-.04*rank),4.25-.035*rank,.588+rank*.498],
          [.02,s*1.27,.05*s],[.10,s*1.24,.04*s]);
      }
      // Remaining existing plates still carry transforms but sit behind the continuous visible armor.
      return reform(p,p.geoKind,j%5===0?'hydraulicBrass':'darkGunmetal',
        [.41,.38,.46],[p.truckPos[0]*.71,p.truckPos[1]-.066,p.truckPos[2]],[1.66+(p.mechaPos[0]-1.66)*.79,p.mechaPos[1]-.055,p.mechaPos[2]]);
    }
    if (/^RexLowerJawCannon_\d+$/.test(n)&&j>=30&&j<78) {
      if ((j-30)%8===0) return reform(p,'grimlockJawRail',j%2===0?'grimlockTemperedSteel':'brushedTitanium',
        [1.24,1.18,1.05],p.truckPos,p.mechaPos,p.truckRot,p.mechaRot);
      return reform(p,p.geoKind,j%5===0?'hydraulicBrass':'darkGunmetal',
        [.41,.38,.45],[p.truckPos[0]*.89,p.truckPos[1]-.025,p.truckPos[2]],[1.66+(p.mechaPos[0]-1.66)*.88,p.mechaPos[1]-.025,p.mechaPos[2]]);
    }
    if ((n.startsWith('RexTailPincerBlade_')||n.startsWith('RexLeftShieldSpiral_'))&&Number.isFinite(i)&&i<383) {
      const row=[12,37,63,90,118,143,169].indexOf(j), u=j/209, t=Math.max(.24,1-u*.85);
      if(row>=0) {
        // Long interleaved tapered tail armor. Outermost contact tips retain their original geometry.
        const y=1.88-u*.68+Math.sin(u*Math.PI*1.5)*.08,z=-.72-u*2.74;
        const sectionScale=row===6?.7:1;
        return reform(p,row===6?'grimlockTailTipShell':'grimlockTailShell',row===2||row===4?'crimsonClearcoat':'grimlockTemperedSteel',
          [.57*t/sectionScale,.83*t/sectionScale,row===0?.91:.84],
          [s*.144*t,y,z],[p.mechaPos[0],p.mechaPos[1],p.mechaPos[2]],[.15,0,0],p.mechaRot);
      }
      return reform(p,p.geoKind,j%8===0?'hydraulicBrass':j%6===0?'brushedTitanium':'darkGunmetal',
        [p.baseScale[0]*.87,p.baseScale[1]*.90,p.baseScale[2]],
        [p.truckPos[0]*.88,p.truckPos[1],p.truckPos[2]],p.mechaPos);
    }
    if (n.startsWith('RexTinyForeclaw_')) {
      const distal=j>=18, finger=distal?Math.floor((j-18)/9):0, k=distal?(j-18)%9:j;
      if (distal) {
        const handSide=finger===0?-1:1, x=s*.633+handSide*.069;
        const detail = k!==0;
        return reform(p,detail?'grimlockForeClawLink':'grimlockForeFinger',detail?'darkGunmetal':'mirrorChrome',
          detail?[.43,.43,.29]:[1,1,finger===0?.90:1],
          [x,1.423-(detail?0:.03),1.431+(detail?(k%3)*.011:0)],
          [s*(1.42+(j%3)*.073),4.62+(j%4)*.028,.129+(j%7)*.025],
          [.58,handSide*.12,0],[-.16,-.20+s*.11,s*.32]);
      }
      const v=k/17,dedicated=k===3||k===13;
      if(k===8||k===17) return reform(p,'grimlockForeJoint','grimlockTemperedSteel',U,
        [s*(k===8?.61:.633),k===8?1.591:1.466,k===8?1.253:1.372],
        [s*(1.34+(j%4)*.105),4.55+(j%6)*.039,.115+(j%4)*.040],
        [.6,0,0],[-.14,-.20+s*.11,s*.34]);
      return reform(p,'grimlockForeClawLink',dedicated?'hydraulicBrass':'darkGunmetal',
        dedicated?[1.15,1.13,.67]:[.61,.69,.32],
        [s*(.57+.063*v),1.751-.286*v,1.155+.217*v],
        [s*(1.37+(j%4)*.105),4.55+(j%6)*.039,.115+(j%4)*.040],
        [.93,0,s*-.13],[-.14,-.20+s*.11,s*.34]);
    }
    if (n.startsWith('RexSplayedRibShoulderShield_')&&[57,65,71,83,94,109,123,139,151].includes(j)) {
      const row=[57,65,71,83,94,109,123,139,151].indexOf(j);
      const shell=row<3;
      return reform(p,'grimlockShoulderLamella',row===1?'crimsonClearcoat':row===4?'hydraulicBrass':'grimlockTemperedSteel',
        [shell?1.51:1.02-.035*row,shell?1.38:.82,shell?1.4:.89],
        [s*(.56+.031*row),1.91+(.11*(row%2)),1.03-row*.19],
        [s*(1.34+(row%3)*.161),shell?4.83-.115*row:4.58+.11*Math.sin(row),.2+(s>0?.08:0)-row*.038],
        [.22,s*.78,s*.25],[-.12,s*.32,s*.26]);
    }
    if (n.startsWith('RexTyrantGildedTorso_')&&[65,79,107,132,156,183,201,226].includes(j)) {
      const row=[65,79,107,132,156,183,201,226].indexOf(j), upper=row<3;
      return reform(p,upper?'grimlockCuirassWedge':'grimlockChestLamella',
        row===1||row===5?'crimsonClearcoat':row===2||row===6?'hydraulicBrass':'grimlockTemperedSteel',
        [upper?.82:row<6?1.06:.73,upper?.97:.88,upper?1.08:.92],
        [s*(.41+Math.sin(row*.43)*.10),2.15+row*.046,-.52+row*.265],
        [s*(upper?.47+row*.035:.27+.05*(row%2)),upper?4.49-row*.244:3.95-row*.137,upper?.62-(row*.043):.465+.03*Math.sin(row)],
        [0,s*1.13,s*.20],[.10,s*.16,-s*.22]);
    }
    if (n.startsWith('RexReverseJointLeg_')&&[6,13,27,39,55,70,80,97,120,139,157,171,194,201].includes(j)) {
      const thigh=j<104;
      return reform(p,thigh?'grimlockHipShell':'grimlockLegShank',
        j===97||j===171?'crimsonClearcoat':j%4===0?'hydraulicBrass':'grimlockTemperedSteel',
        [thigh?1.12:.83,thigh?.95:.77,thigh?.96:.79],
        p.truckPos,p.mechaPos,p.truckRot,p.mechaRot);
    }
    if (n.startsWith('RexReverseJointLeg_') && j>=208&&j<=216) {
      // Seat cosmetic caps on existing distal ankle carriers. The named original
      // talon soles still feed the grounding controller; do not reset its rest plane.
      const v=j-208,toe=v%3,section=Math.floor(v/3),mid=toe===1;
      return reform(p,'grimlockToeCap',section===2?'grimlockTemperedSteel':'brushedTitanium',[1.02,.84,.97],
        [s*.92+(toe-1)*.211,.246+section*.013,.244+section*.105+(mid?.105:0)],
        [s*.86+(toe-1)*.20,.244+section*.015,.20+s*.08+section*.112+(mid?.066:0)],
        [0,(toe-1)*.185,0],[0,(toe-1)*.125,0]);
    }
    if (n==='GrimlockTyrantHelmDome') {
      return reform(p,'grimlockHelmCore','darkGunmetal',[1.14,1.08,1.08],p.truckPos,p.mechaPos);
    }
    if (n==='GrimlockCrimsonTyrantVisor') {
      return reform(p,'grimlockEyeWell','darkGunmetal',[1.42,.84,1.21],p.truckPos,[.0,5.211,.379],O,[0,-.02,0]);
    }
    if (n==='GrimlockBattlemaskCollar_10'||n==='GrimlockBattlemaskCollar_11') {
      const side=i===10?-1:1;
      return reform(p,'grimlockHelmOptic','crimsonOptic',[1.02,1.04,1],p.truckPos,[side*.096,5.230,.435],
        p.truckRot,[0,side*.14,side*.115]);
    }
    if (n==='GrimlockBattlemaskCollar_12'||n==='GrimlockBattlemaskCollar_13') {
      const side=i===12?-1:1;
      return reform(p,'grimlockOrbitalBrow','brushedTitanium',[.55,.53,.59],p.truckPos,[side*.110,5.280,.425],
        p.truckRot,[0,side*.25,side*.17]);
    }
    if (n.startsWith('GrimlockGoldenKingCrown_')) {
      const col=i%5, k=col-2, row=Math.floor(i/5);
      if(row===1) return reform(p,'grimlockHelmCrown',col===2?'hydraulicBrass':'brushedTitanium',
        [col===2?1:.75,1-.13*Math.abs(k),1],p.truckPos,[k*.103,5.46-.055*Math.abs(k),.146],[0,.16,0],[-.085,-k*.08,-k*.19]);
      return reform(p,p.geoKind,row>5?'darkGunmetal':'hydraulicBrass',[.39,.34,.35],p.truckPos,
        [k*.055,5.24+row*.027,.035+(row%3)*.04],p.truckRot,p.mechaRot);
    }
    if (n.startsWith('GrimlockBattlemaskCollar_') && [0,16,24,33,51,62].includes(i)) {
      const isMask=i===16||i===24;
      return reform(p,isMask?'grimlockHelmMask':'grimlockGorget',isMask?'grimlockTemperedSteel':'darkGunmetal',
        isMask?[1,.77,.91]:[1,.65,.88],p.truckPos,
        isMask?[0,5.060,.397+(i===16?.023:-.018)]:[0,4.81+(i%5)*.039,.07+(i%4)*.032],
        p.truckRot,[.04,0,0]);
    }
    return p;
  });
}
