/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PartKinematicsSpec, SignatureGroupMeta } from './forgeKinematics';
import { type UnindexedParadoxId, isUnindexedParadoxCharacter } from './unindexedParadoxBlueprints';
import {
  uncannyDetentAngle,
  uncannyHeartbeat,
  uncannySaccade,
  uncannyTenseBreath,
} from './anomalyRegistry';

export const UNINDEXED_PARADOX_SIGNATURE_GROUPS: Record<UnindexedParadoxId, SignatureGroupMeta[]> = {
  p_insideout: [
    { id: 'windshield_matrix', shortLabel: '底层断层切片·0-3', mappingTitle: '黑曜象牙紧压岩层底 → 错位相移负空间悬空切片组 (360件)' },
    { id: 'grille_abdomen', shortLabel: '中下空腔切片·4-8', mappingTitle: '层叠棱柱中下岩板 → 镂空内翻负体积断层切片组 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '中上空腔切片·9-12', mappingTitle: '层叠棱柱中上岩板 → 左右反相剪切MRI切片组 (480件)' },
    { id: 'six_wheels', shortLabel: '六轨游标测绘卡尺', mappingTitle: '封锁岩层的青铜捆带 → 悬空外置游标卡尺与空间刻度架 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '顶层断层切片·13-17', mappingTitle: '紧压岩层顶部封板 → 顶层悬浮空腔反铸外壳切片组 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '无接触虚空内骨骼', mappingTitle: '岩缝幽蓝垂直裂隙 → 悬于空气空腔中的九环幽灵负骨架 (280件)' },
  ],
  p_escher_stair: [
    { id: 'windshield_matrix', shortLabel: '底向重力梯段·一', mappingTitle: '平面蓝图左下折纹 → 正向重力底端彭罗斯上行阶梯 (360件)' },
    { id: 'grille_abdomen', shortLabel: '右墙横重力梯段·二', mappingTitle: '平面蓝图右下折纹 → 右侧垂直墙壁横向重力攀升梯 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '倒悬穹顶梯段·三', mappingTitle: '平面蓝图右上折纹 → 顶部反重力倒悬穹顶逆行阶梯 (480件)' },
    { id: 'six_wheels', shortLabel: '四向矛盾重力钟摆', mappingTitle: '蓝图外缘黄铜罗盘刻 → 二十四枚同时朝上下左右摆动的重力摆 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '左墙横重力梯段·四', mappingTitle: '平面蓝图左上折纹 → 左侧垂直墙壁横向重力闭环梯 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '莫比乌斯穿心扶手', mappingTitle: '蓝图中央黄铜垂准心 → 贯穿空心的三道莫比乌斯斜轨扶手 (280件)' },
  ],
  p_chronos_echo: [
    { id: 'windshield_matrix', shortLabel: 't-2s 翡翠过去残影', mappingTitle: '零秒日晷最内翡翠环 → 两秒前滞留于左下的翡翠晶簇体 (360件)' },
    { id: 'grille_abdomen', shortLabel: 't-1s/t0 现世叠加态', mappingTitle: '日晷中层苍蓝银镜环 → 过去一秒与现世叠加的错时晶核 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: 't0/t+1s 未来折射态', mappingTitle: '日晷外层流金琥珀环 → 现世与未来一秒干涉的折射刃瓣 (480件)' },
    { id: 'six_wheels', shortLabel: '六股黄金因果弦带', mappingTitle: '垂直切割日晷指针刃 → 贯穿五重时空残影的六股黄金因果弦 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: 't+2s 猩红未来残影', mappingTitle: '日晷最外猩红预兆环 → 两秒后提前显形于右上的猩红终局体 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '三重破碎偏心表盘', mappingTitle: '日晷零点奇点晶瞳 → 三道偏心悬旋的断裂时空刻度残弧 (280件)' },
  ],
  p_liquid_chime: [
    { id: 'windshield_matrix', shortLabel: '第一层克拉尼驻波壳', mappingTitle: '音叉左臂黑铬共振柱 → 底层双曲抛物面反重力声波鞍壳 (360件)' },
    { id: 'grille_abdomen', shortLabel: '第二层镂空声学波壳', mappingTitle: '音叉右臂黑铬共振柱 → 中下镂空无心三瓣克拉尼声波膜 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '第三层双曲谐振波壳', mappingTitle: '音叉底部U形谐振弯桥 → 中上悬浮双曲马鞍面珍珠声波壳 (480件)' },
    { id: 'six_wheels', shortLabel: '十八悬空新月音铃', mappingTitle: '音叉底座同心声纹环 → 三层绕轨浮游的十八枚新月共鸣铃 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '顶层高阶驻波冠壳', mappingTitle: '音叉隙间液态水银球 → 顶层三瓣高频脉动珍珠母声波冠 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '十二道逆坠水银液滴', mappingTitle: '音叉核心声学奇点瞳 → 向天空逆向坠落的十二柱反重力液滴 (280件)' },
  ],
  p_paper_tesseract: [
    { id: 'windshield_matrix', shortLabel: 'XY平面绯红折纸扇', mappingTitle: '单角平衡绯红纸牌堆 → XY正交平面手风琴折叠绯红刃扇 (360件)' },
    { id: 'grille_abdomen', shortLabel: 'YZ自交象牙折纸扇', mappingTitle: '单角平衡象牙纸牌堆 → 垂直贯穿自身的YZ平面象牙折纸扇 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '交叉帽黑曜扭曲折扇', mappingTitle: '单角平衡黑曜纸牌堆 → 45°交叉帽拓扑自穿黑曜折纸翼 (480件)' },
    { id: 'six_wheels', shortLabel: '八枚超立方离体顶针', mappingTitle: '纸牌四角黄铜定位扣 → 悬浮于折纸体外的八枚超维罗盘顶针 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '外延克莱因剪纸翼群', mappingTitle: '外层叠压棱角剪纸牌 → 十二重手风琴呼吸开合错维折纸群 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '三轴自穿缝合光缝', mappingTitle: '纸牌正面猩红折痕瞳 → 三正交平面互相穿透的黄金缝合线 (280件)' },
  ],
};

/**
 * Zero-GC static-monolith counter-intuitive uncanny idle choreography for BOTH Form 1 (truckBlend)
 * and Form 2 (mechaBlend) across all 5 Unindexed Paradox entities.
 * Eliminates generic float-bobbing in favor of razor-sharp, unsettling internal rhythmic signatures.
 */
export function applyUnindexedParadoxPartLiveDynamicsInPlace(
  charId: string,
  spec: PartKinematicsSpec,
  _progress: number,
  truckBlend: number,
  mechaBlend: number,
  elapsedSec: number,
  io: { pos: [number, number, number]; rot: [number, number, number] }
): void {
  if (!isUnindexedParadoxCharacter(charId)) return;

  // Form 1 (truckBlend): Dead-still topological poise — each entity reveals its unique paradox
  // strictly through internal micro-shears, detent clicks, or standing-wave shimmers (zero whole-body bobbing!)
  if (truckBlend > 0.02) {
    if (charId === 'p_insideout') {
      const slice = spec.id % 18;
      const dir = slice % 2 === 0 ? 1 : -1;
      const shear = uncannyTenseBreath(elapsedSec, 3.6, slice * 0.19) * 0.14 * dir;
      io.pos[0] += shear * truckBlend;
    } else if (charId === 'p_escher_stair') {
      const tick = uncannyDetentAngle(elapsedSec, 1.9, Math.PI / 16, 0);
      io.rot[1] += (tick * 0.35 + Math.sin(spec.id * 0.4) * 0.025) * truckBlend;
    } else if (charId === 'p_chronos_echo') {
      const lag = (spec.id % 5) * 0.45;
      const stutter = uncannySaccade(elapsedSec - lag, 1.6, 2.7);
      io.rot[2] += stutter * 0.095 * truckBlend;
      io.pos[2] += stutter * 0.06 * truckBlend;
    } else if (charId === 'p_liquid_chime') {
      const chime = uncannyHeartbeat(elapsedSec, 2.4, (spec.id % 9) * 0.11);
      io.pos[0] += Math.sin(elapsedSec * 22.0 + spec.id * 0.4) * 0.024 * chime * truckBlend;
      io.pos[1] += chime * 0.055 * truckBlend;
    } else if (charId === 'p_paper_tesseract') {
      // Balanced impossibly on one bottom sharp tip: crisp accordion micro-shuffles inside the deck!
      const card = spec.id % 12;
      const breath = uncannyTenseBreath(elapsedSec, 3.8, card * 0.12);
      io.pos[2] += (card - 5.5) * 0.012 * breath * truckBlend;
      io.rot[2] += (card % 2 === 0 ? 1 : -1) * breath * 0.048 * truckBlend;
    }
  }

  if (mechaBlend < 0.02) return;
  const mb = mechaBlend;
  const name = spec.name;

  // 1. p_insideout: Vertically frozen MRI slab monolith — alternating slices silently shear out of phase,
  //    freeze at max offset, then shear back; hollow phantom inner skeleton pulses in reverse cardiac phase;
  //    6 brass calipers creep and clamp-click on empty air!
  if (charId === 'p_insideout') {
    if (name.startsWith('InsideOutSlice_')) {
      const sliceId = spec.id % 18;
      const dir = sliceId % 2 === 0 ? 1 : -1;
      const shear = (uncannyTenseBreath(elapsedSec, 4.2, sliceId * 0.24) - 0.5) * 0.68 * dir * mb;
      io.pos[0] += shear;
      return;
    }
    if (name.startsWith('InsideOutCaliper_')) {
      // Ratcheted measurement detents around the empty void
      const ang = uncannyDetentAngle(elapsedSec, 1.75, Math.PI / 8, 0) * mb;
      const clamp = uncannyTenseBreath(elapsedSec, 3.5, (spec.id % 6) * 0.55) * 0.14 * mb;
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      const rx = io.pos[0];
      const rz = io.pos[2];
      const rad = Math.hypot(rx, rz) || 1;
      const nx = rx - (rx / rad) * clamp;
      const nz = rz - (rz / rad) * clamp;
      io.pos[0] = nx * c - nz * s;
      io.pos[2] = nx * s + nz * c;
      io.rot[1] -= ang;
      return;
    }
    // Disconnected phantom void spine floats inside empty air with reverse cardiac shudder
    const ringIdx = spec.id % 9;
    const revPulse = 1.0 - uncannyHeartbeat(elapsedSec, 2.8, ringIdx * 0.18);
    io.pos[0] += (revPulse - 0.5) * 0.16 * (ringIdx % 2 === 0 ? 1 : -1) * mb;
    io.rot[1] += uncannyDetentAngle(elapsedSec, 1.4, Math.PI / 6, 0) * mb;
    return;
  }

  // 2. p_escher_stair: Monumental staircase cage hangs 100% FROZEN in space (zero hover bob!)
  //    while an eerie invisible footstep wave silently travels step-by-step around all 4 gravity walls,
  //    and 24 brass pendulums swing simultaneously UP, DOWN, LEFT, and RIGHT in hypnotic metronome sync!
  if (charId === 'p_escher_stair') {
    if (name.startsWith('EscherPendulum_')) {
      const axis = spec.id % 4;
      // Strict pendulum swing + subtle mechanical escapement pause at turnaround apex
      const rawSwing = Math.sin(elapsedSec * 2.35 + (spec.id % 6) * 0.65);
      const swing = Math.sign(rawSwing) * Math.pow(Math.abs(rawSwing), 0.78) * 0.38 * mb;
      if (axis === 0 || axis === 2) {
        io.pos[0] += swing;
        io.rot[2] += swing * 0.92;
      } else {
        io.pos[1] += swing;
        io.rot[2] += swing * 0.92;
      }
      return;
    }
    // Frozen structure except for an eerie invisible footstep depression traveling step-by-step around the loop!
    const stepIdx = spec.id % 22;
    const ghostStep = (((elapsedSec * 4.8) % 22) + 22) % 22;
    const distToGhost = Math.min(Math.abs(stepIdx - ghostStep), 22 - Math.abs(stepIdx - ghostStep));
    const press = Math.exp(-distToGhost * distToGhost * 0.55) * 0.15 * mb;
    io.pos[1] -= press;
    io.pos[2] += press * 0.45;
    return;
  }

  // 3. p_chronos_echo: Five echoes stand frozen along the diagonal helix while a razor-sharp 0.5s frame-lag
  //    stutter propagates from t-2s -> t-1s -> t=0 -> t+1s -> t+2s, and broken chronometer arcs glitch backward 1 tick!
  if (charId === 'p_chronos_echo') {
    if (name.startsWith('ChronosEpoch_')) {
      const ep = spec.id % 5;
      // Exact 0.50-second causality echo lag between each consecutive temporal clone!
      const tEcho = elapsedSec - ep * 0.5;
      const twitch = uncannySaccade(tEcho, 1.55, 4.1);
      const beat = uncannyHeartbeat(tEcho, 3.1, 0);
      io.pos[1] += beat * 0.24 * mb;
      io.pos[2] += twitch * 0.22 * mb;
      io.rot[2] += uncannyDetentAngle(tEcho, 1.55, (Math.PI / 8) * (ep % 2 === 0 ? 1 : -1), 4) * mb;
      return;
    }
    if (name.startsWith('ChronosBrokenDial_')) {
      const arcId = spec.id % 3;
      // Advances 3 ticks then glitches 1 tick backward — uncanny broken time!
      const dir = arcId === 1 ? -1 : 1;
      const ang = uncannyDetentAngle(elapsedSec, 1.15 + arcId * 0.25, (Math.PI / 7) * dir, 4) * mb;
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      const rx = io.pos[0];
      const ry = io.pos[1] - 3.85;
      io.pos[0] = rx * c - ry * s;
      io.pos[1] = 3.85 + rx * s + ry * c;
      io.rot[2] += ang;
      return;
    }
    // Golden causality strings thrum sequentially as each echo pulse travels down the helix
    const tPhase = io.pos[0] * 0.55;
    const pulse = uncannyHeartbeat(elapsedSec - tPhase, 3.1, 0);
    io.pos[1] += pulse * 0.19 * mb;
    io.pos[2] += Math.sin(elapsedSec * 14.0 - tPhase * 4.0) * 0.04 * pulse * mb;
    return;
  }

  // 4. p_liquid_chime: Zero central body — frozen acoustic sculpture where Chladni saddle shells lock & tremble
  //    at resonant harmonics, 18 crescent bells chime-shudder in cascading rings, and mercury drops silently rise UPWARD!
  if (charId === 'p_liquid_chime') {
    if (name.startsWith('ChimeWaveShell_')) {
      const x = io.pos[0];
      const z = io.pos[2];
      const nodal =
        Math.cos(x * 1.18) * Math.cos(z * 1.48) - Math.cos(z * 1.18) * Math.cos(x * 1.48);
      const resEnvelope = uncannyTenseBreath(elapsedSec, 3.6, 0);
      const shimmer = Math.sin(elapsedSec * 11.5) * 0.12 + 0.88;
      const chladni = nodal * resEnvelope * shimmer * 0.34 * mb;
      io.pos[1] += chladni;
      io.rot[0] += chladni * 0.42;
      return;
    }
    if (name.startsWith('ChimeCrescentBell_')) {
      const bId = spec.id % 18;
      // Bells hover almost motionless in place while a cascading resonant ring-tremble sweeps around the circle!
      const chimePulse = uncannyHeartbeat(elapsedSec, 2.7, -bId * 0.15);
      const vibrate = Math.sin(elapsedSec * 24.0 + bId * 1.3) * 0.065 * chimePulse * mb;
      io.pos[0] += vibrate;
      io.pos[1] += chimePulse * 0.12 * mb;
      io.rot[2] += vibrate * 2.2;
      return;
    }
    // Anti-gravity mercury droplets silently rise UPWARD in steady surreal columns
    const flow = ((elapsedSec * 0.72 + (spec.id % 23) / 23) % 1.0) * 0.62 * mb;
    io.pos[1] += flow - 0.28 * mb;
    io.rot[1] += elapsedSec * 1.1 * mb;
    return;
  }

  // 5. p_paper_tesseract: Zero-gravity dead-still silhouette — 3 orthogonal self-intersecting origami fan planes
  //    slowly unfold *through* each other, hold motionless at peak tension, then crisp-snap inward,
  //    while the 8 detached 4D compass needles snap-turn in eerie unison like eyes tracking a 4th dimension!
  if (charId === 'p_paper_tesseract') {
    if (name.startsWith('PaperVertexNeedle_')) {
      const vId = spec.id % 8;
      // All 8 detached needles hold dead-frozen then snap-align synchronously to a phantom 4D vector!
      const snapYaw = uncannySaccade(elapsedSec, 1.85, 6.4);
      const snapPitch = uncannySaccade(elapsedSec, 1.85, 11.2);
      const orbitDetent = uncannyDetentAngle(elapsedSec, 3.7, (Math.PI / 6) * (vId % 2 === 0 ? 1 : -1), 0) * mb;
      const c = Math.cos(orbitDetent);
      const s = Math.sin(orbitDetent);
      const rx = io.pos[0];
      const rz = io.pos[2];
      io.pos[0] = rx * c - rz * s;
      io.pos[2] = rx * s + rz * c;
      io.rot[1] += snapYaw * 0.85 * mb;
      io.rot[0] += snapPitch * 0.65 * mb;
      return;
    }
    if (name.startsWith('PaperOrigamiFan_')) {
      const fanPlane = spec.id % 3;
      // Three orthogonal planes phase-fold through each other with uncanny freeze-hold-snap cadence!
      const fold = (uncannyTenseBreath(elapsedSec, 4.2, fanPlane * 1.4) - 0.35) * 0.24 * mb;
      io.pos[0] += io.pos[0] * fold * 0.32;
      io.pos[1] += (io.pos[1] - 3.75) * fold * 0.24;
      io.pos[2] += io.pos[2] * fold * 0.32;
      io.rot[2] += fold * 0.55 * (fanPlane === 1 ? -1 : 1);
      return;
    }
    // Glowing self-intersection stitch seams pulse with a sharp cardiac beat
    const stitch = uncannyHeartbeat(elapsedSec, 2.8, (spec.id % 5) * 0.1);
    io.pos[2] += stitch * 0.08 * mb;
    io.rot[1] += uncannyDetentAngle(elapsedSec, 1.4, Math.PI / 8, 0) * mb;
  }
}

