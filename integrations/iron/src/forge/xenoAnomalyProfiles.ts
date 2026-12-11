/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PartKinematicsSpec, SignatureGroupMeta } from './forgeKinematics';
import { type XenoAnomalyId, isXenoAnomalyCharacter } from './xenoAnomalyBlueprints';
import {
  uncannyDetentAngle,
  uncannyHeartbeat,
  uncannySaccade,
  uncannyTenseBreath,
} from './anomalyRegistry';

export const XENO_ANOMALY_SIGNATURE_GROUPS: Record<XenoAnomalyId, SignatureGroupMeta[]> = {
  x_bullton: [
    { id: 'windshield_matrix', shortLabel: '双极奇点核', mappingTitle: '红蓝双极陨石孔洞核心 → 4D超立方核心与奇点晶瞳 (360件)' },
    { id: 'grille_abdomen', shortLabel: '超立方框架', mappingTitle: '多孔异星陨石中核 → 5米四维超立方非欧骨架 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '18门四维号角', mappingTitle: '陨石红蓝喷口阵列 → 18门伸缩异次元波动喇叭 (480件)' },
    { id: 'six_wheels', shortLabel: '三重引力环', mappingTitle: '浮游陨石卫星环带 → 三重歪斜反旋引力畸变环 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '八角裂片群', mappingTitle: '外层浮石甲壳碎块 → 八角空间裂片悬浮阵列 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '四维透镜瞳', mappingTitle: '奇点中枢观测孔 → 四维现实扭曲共振瞳 (280件)' },
  ],
  x_prismax: [
    { id: 'windshield_matrix', shortLabel: '三螺旋加速核', mappingTitle: '正八面体镜面核心 → 三股螺旋高能粒子加速核 (360件)' },
    { id: 'grille_abdomen', shortLabel: '折纸圣晶瓣', mappingTitle: '镜蓝八面体主棱面 → 八瓣分形几何折纸星莲 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '高维晶瓣阵', mappingTitle: '次级几何折射面 → 高维裂解外扩棱镜晶瓣 (480件)' },
    { id: 'six_wheels', shortLabel: '浮游棱镜盾', mappingTitle: '八面体赤道切棱 → 八枚环绕浮游棱镜盾刃 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '星莲外晶甲', mappingTitle: '圣晶外层镀膜板 → 8.8米绽放星莲外晶甲 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '六角加农隧', mappingTitle: '棱镜焦点光圈 → 六边形结晶加粒子聚焦隧道 (280件)' },
  ],
  x_if_chimera: [
    { id: 'windshield_matrix', shortLabel: '玫瑰共鸣核', mappingTitle: '法贝热白瓷金卵心 → 无垢玫瑰窗共鸣水晶核 (360件)' },
    { id: 'grille_abdomen', shortLabel: '内环管风琴', mappingTitle: '瓷卵内层金肋 → 圣殿内环12管阶梯管风琴 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '外翼金管阵', mappingTitle: '瓷卵外瓣雕花 → 7.8米非对称外翼12管金风琴 (480件)' },
    { id: 'six_wheels', shortLabel: '琥珀音钟球', mappingTitle: '金卵环饰浮珠 → 六枚轨道共鸣琥珀声波铃球 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '天穹竖琴弓', mappingTitle: '双层象牙瓷卵壳 → 黄金天穹竖琴弓与圣瓷底座 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '十四弦光琴', mappingTitle: '卵顶圣音共振瞳 → 十四弦黄金竖琴谐振光束 (280件)' },
  ],
  x_mycelium: [
    { id: 'windshield_matrix', shortLabel: '荧光凝胶伞', mappingTitle: '深空彗星孢子囊 → 脉冲发光凝胶巨型菌伞 (360件)' },
    { id: 'grille_abdomen', shortLabel: '螺旋荧光菌褶', mappingTitle: '孢子舱放射内鳃 → 18片螺旋生物荧光菌褶 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '逆重朝天根', mappingTitle: '彗星尾羽菌丝束 → 向天吸星逆重力白骨根系 (480件)' },
    { id: 'six_wheels', shortLabel: '倒悬孢子灯', mappingTitle: '囊周浮游发光果 → 八盏倒垂琥珀孢子灯笼 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '螺旋垂蔓须', mappingTitle: '飘曳星尘孢子尾 → 八条倒垂反重力螺旋蔓须 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '逆生花萼瞳', mappingTitle: '菌核感知晶眼 → 深空菌伞逆生花萼观测瞳 (280件)' },
  ],
  x_mobius: [
    { id: 'windshield_matrix', shortLabel: '微缩恒星核', mappingTitle: '平面8字奇点芯 → 捕获微型恒星吸积发光核 (360件)' },
    { id: 'grille_abdomen', shortLabel: '莫比乌斯外环', mappingTitle: '水平贴地8字环轨 → 7.4米竖直单面扭曲莫比乌斯外环 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '克莱因拓扑带', mappingTitle: '双面翻转导能带 → 克莱因无尽拓扑逆向轨道 (480件)' },
    { id: 'six_wheels', shortLabel: '正交黄铜中环', mappingTitle: '环内平衡飞轮 → 45°正交高速进动黄铜戴森中环 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '内旋环与浮塔', mappingTitle: '轨道外缘磁悬浮翼 → 内旋等离子环与12枚离体引力浮塔 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '双极喷流瞳', mappingTitle: '磁轴奇点透镜 → 相对论双极喷流核心观测瞳 (280件)' },
  ],
  x_gatanozoa: [
    { id: 'windshield_matrix', shortLabel: '古铜螺旋螺穹', mappingTitle: '伏地古青铜菊石壳 → 高耸王座对数螺旋古神螺穹 (360件)' },
    { id: 'grille_abdomen', shortLabel: '熔岩裂隙螺室', mappingTitle: '深海沉积压载螺室 → 暗金熔岩裂隙螺腔重甲 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '双巨蟹镰螯', mappingTitle: '壳口折叠破岩螯 → 孪生巨型深渊镰刀蟹钳长臂 (480件)' },
    { id: 'six_wheels', shortLabel: '前四棘刺触手', mappingTitle: '匍匐贴底前触腕 → 四条挥舞倒刺深渊狂触手 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '后四扇展巨须', mappingTitle: '尾部推进触须群 → 7.8米扇展古神后四巨触须 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '倒悬邪神逆首', mappingTitle: '螺口潜伏观测颚 → 螺穹拱下诡异倒悬古神头颅 (280件)' },
  ],
};

/**
 * Zero-GC static-monolith surreal non-humanoid uncanny idle choreography for BOTH Form 1 (truckBlend)
 * and Form 2 (mechaBlend) across all 6 Xeno Anomaly entities.
 */
export function applyXenoAnomalyPartLiveDynamicsInPlace(
  charId: string,
  spec: PartKinematicsSpec,
  _progress: number,
  truckBlend: number,
  mechaBlend: number,
  elapsedSec: number,
  io: { pos: [number, number, number]; rot: [number, number, number] }
): void {
  if (!isXenoAnomalyCharacter(charId)) return;

  // Form 1 (truckBlend): Dead-still monolithic alien artifact — eerie internal resonance/detent pulses only!
  if (truckBlend > 0.02) {
    const hb = uncannyHeartbeat(elapsedSec, 2.7, (spec.id % 7) * 0.16);
    const sacc = uncannySaccade(elapsedSec, 2.2, (spec.id % 9) + 0.7);
    io.pos[0] += Math.sin(spec.id * 0.61) * (0.042 * hb + 0.016 * sacc) * truckBlend;
    io.pos[2] += Math.cos(spec.id * 0.61) * (0.042 * hb + 0.016 * sacc) * truckBlend;
    io.rot[1] += (sacc * 0.048 + hb * 0.032) * truckBlend;
  }

  if (mechaBlend < 0.02) return;
  const mb = mechaBlend;
  const name = spec.name;

  // 1. x_bullton: 18 wave-trumpets pulse in erratic cardiac bursts + 3 gravity rings ratchet in detents + 4D saccade core
  if (charId === 'x_bullton') {
    if (name.startsWith('BulltonWaveTrumpet_')) {
      const pulse = uncannyHeartbeat(elapsedSec, 2.35, (spec.id % 18) * 0.19) * 0.30 * mb;
      const dx = io.pos[0];
      const dy = io.pos[1] - 3.85;
      const dz = io.pos[2];
      const len = Math.hypot(dx, dy, dz) || 1;
      io.pos[0] += (dx / len) * pulse;
      io.pos[1] += (dy / len) * pulse;
      io.pos[2] += (dz / len) * pulse;
      return;
    }
    if (name.startsWith('BulltonDistortionRing_')) {
      const ringId = spec.id % 3;
      const dir = ringId === 1 ? -1 : 1;
      const ang = uncannyDetentAngle(elapsedSec, 1.45 + ringId * 0.35, (Math.PI / 6) * dir, ringId === 0 ? 4 : 0) * mb;
      const rx = io.pos[0];
      const ry = io.pos[1] - 3.85;
      const rz = io.pos[2];
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      if (ringId === 0) {
        io.pos[0] = rx * c - rz * s;
        io.pos[2] = rx * s + rz * c;
      } else {
        io.pos[0] = rx * c - ry * s;
        io.pos[1] = 3.85 + rx * s + ry * c;
      }
      io.rot[2] += ang;
      return;
    }
    if (name.startsWith('BulltonSingularityCore_')) {
      const sx = uncannySaccade(elapsedSec, 1.35, 2.1);
      const sy = uncannySaccade(elapsedSec, 1.35, 6.7);
      io.rot[0] += sx * 0.72 * mb;
      io.rot[1] += sy * 0.85 * mb;
      return;
    }
    if (name.startsWith('Bullton4DShard_')) {
      const sId = spec.id % 8;
      const tense = uncannyTenseBreath(elapsedSec, 3.6, sId * 0.45);
      io.pos[1] += (tense - 0.5) * 0.28 * mb;
      io.rot[1] += uncannyDetentAngle(elapsedSec, 1.8, Math.PI / 4, 0) * mb;
      return;
    }
    return;
  }

  // 2. x_prismax: Cold geometric perfection — petals snap open, hold dead-still, then close; satellites click-orbit
  if (charId === 'x_prismax') {
    if (name.startsWith('PrismaxHelixCore_')) {
      const ang = elapsedSec * 2.4 * mb;
      const rx = io.pos[0];
      const ry = io.pos[1] - 3.95;
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      io.pos[0] = rx * c - ry * s;
      io.pos[1] = 3.95 + rx * s + ry * c;
      io.rot[2] += ang;
      return;
    }
    if (name.startsWith('PrismaxSatellite_')) {
      const ang = -uncannyDetentAngle(elapsedSec, 1.65, Math.PI / 4, 0) * mb;
      const rx = io.pos[0];
      const ry = io.pos[1] - 3.95;
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      io.pos[0] = rx * c - ry * s;
      io.pos[1] = 3.95 + rx * s + ry * c;
      io.rot[2] += ang;
      return;
    }
    if (name.startsWith('PrismaxPetal_')) {
      const breathe = (uncannyTenseBreath(elapsedSec, 4.0, (spec.id % 4) * 0.25) - 0.35) * 0.28 * mb;
      const rx = io.pos[0];
      const ry = io.pos[1] - 3.95;
      const len = Math.hypot(rx, ry) || 1;
      io.pos[0] += (rx / len) * breathe;
      io.pos[1] += (ry / len) * breathe;
      return;
    }
    return;
  }

  // 3. x_if_chimera: Silent cathedral organ — harmonic chord waves strike 24 pipes sequentially while bells hover & shudder
  if (charId === 'x_if_chimera') {
    if (name.startsWith('IfOrganPipe_')) {
      const rank = spec.id % 12;
      const chordHit = uncannyHeartbeat(elapsedSec, 2.8, -rank * 0.16);
      io.pos[1] += chordHit * 0.30 * mb;
      return;
    }
    if (name.startsWith('IfBellResonator_')) {
      const bId = spec.id % 6;
      const ang = uncannyDetentAngle(elapsedSec, 2.1, Math.PI / 6, 0) * mb;
      const rx = io.pos[0];
      const rz = io.pos[2] - 0.45;
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      io.pos[0] = rx * c - rz * s;
      io.pos[2] = 0.45 + rx * s + rz * c;
      io.pos[1] += uncannyHeartbeat(elapsedSec, 2.8, bId * 0.42) * 0.18 * mb;
      return;
    }
    if (name.startsWith('IfHarpString_')) {
      const pluck = uncannyHeartbeat(elapsedSec, 2.8, (spec.id % 14) * 0.12);
      io.pos[2] += Math.sin(elapsedSec * 22.0 + spec.id * 0.7) * 0.065 * pluck * mb;
      return;
    }
    return;
  }

  // 4. x_mycelium: Dead-still deep-space jellyfish tree — double-beat bioluminescent canopy contraction + upward sky-root creep
  if (charId === 'x_mycelium') {
    const bellBeat = uncannyHeartbeat(elapsedSec, 3.2, 0) * mb;
    if (name.startsWith('MyceliumCanopy_') || name.startsWith('MyceliumGill_')) {
      const scaleOut = 1.0 + (bellBeat - 0.25) * 0.085;
      io.pos[0] *= scaleOut;
      io.pos[2] *= scaleOut;
      return;
    }
    if (name.startsWith('MyceliumSkyRoot_')) {
      const heightFactor = Math.max(0, (io.pos[1] - 5.2) / 2.6);
      const rootId = spec.id % 10;
      const sway = Math.sin(elapsedSec * 1.18 + rootId * 0.91 + heightFactor * 2.5) * 0.24 * heightFactor * mb;
      io.pos[0] += sway;
      io.pos[2] += Math.cos(elapsedSec * 0.97 + rootId * 1.13) * 0.19 * heightFactor * mb;
      return;
    }
    if (name.startsWith('MyceliumTendril_') || name.startsWith('MyceliumLantern_')) {
      const depth = Math.max(0, (4.6 - io.pos[1]) / 4.2);
      const wave = Math.sin(elapsedSec * 1.65 + depth * 3.8 + (spec.id % 8) * 0.85) * 0.30 * depth * mb;
      io.pos[0] += wave;
      io.pos[2] += Math.cos(elapsedSec * 1.38 + depth * 3.1 + (spec.id % 8)) * 0.24 * depth * mb;
      return;
    }
    return;
  }

  // 5. x_mobius: Frozen star cage — 3 orthogonal rings grind at irrational polyrhythmic rates with detent pauses
  if (charId === 'x_mobius') {
    if (name.startsWith('MobiusOuterLoop_')) {
      const ang = uncannyDetentAngle(elapsedSec, 2.2, Math.PI / 8, 0) * mb;
      const rx = io.pos[0];
      const ry = io.pos[1] - 3.85;
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      io.pos[0] = rx * c - ry * s;
      io.pos[1] = 3.85 + rx * s + ry * c;
      io.rot[2] += ang;
      return;
    }
    if (name.startsWith('MobiusGimbalMid_')) {
      const ang = -elapsedSec * 0.78 * mb;
      const rx = io.pos[0];
      const rz = io.pos[2];
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      io.pos[0] = rx * c - rz * s;
      io.pos[2] = rx * s + rz * c;
      io.rot[1] += ang;
      return;
    }
    if (name.startsWith('MobiusGimbalInner_')) {
      const ang = elapsedSec * 1.618 * mb;
      const ry = io.pos[1] - 3.85;
      const rz = io.pos[2];
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      io.pos[1] = 3.85 + ry * c - rz * s;
      io.pos[2] = ry * s + rz * c;
      io.rot[0] += ang;
      return;
    }
    if (name.startsWith('MobiusGravityPylon_')) {
      const beat = uncannyHeartbeat(elapsedSec, 2.4, (spec.id % 12) * 0.2) * 0.26 * mb;
      const rx = io.pos[0];
      const ry = io.pos[1] - 3.85;
      const len = Math.hypot(rx, ry) || 1;
      io.pos[0] += (rx / len) * beat;
      io.pos[1] += (ry / len) * beat;
      return;
    }
    if (name.startsWith('MobiusStarCore_')) {
      io.rot[1] += elapsedSec * 2.8 * mb;
      return;
    }
    return;
  }

  // 6. x_gatanozoa: Ancient bronze shell sits utterly motionless like a colossal fossil while the inverted
  //    eldritch head snaps-stares at the observer and 8 abyssal tentacles writhe in irrational coils!
  if (charId === 'x_gatanozoa') {
    if (name.startsWith('GatanozoaTentacle_')) {
      const tentId = spec.id % 8;
      const dist = Math.max(0, Math.hypot(io.pos[0], io.pos[2] - 0.35) - 1.1) / 3.4;
      const wave = Math.sin(elapsedSec * (1.72 + (tentId % 4) * 0.31) - dist * 3.8 + tentId * 0.9) * 0.36 * dist * mb;
      io.pos[1] += wave;
      io.pos[0] += Math.cos(elapsedSec * 1.48 - dist * 2.9 + tentId) * 0.24 * dist * mb;
      return;
    }
    if (name.startsWith('GatanozoaPincerBoom_')) {
      const side = io.pos[0] < 0 ? -1 : 1;
      const snap = uncannyTenseBreath(elapsedSec, 3.8, side * 0.65);
      const reach = Math.max(0, (io.pos[2] - 0.55) / 3.25);
      io.pos[0] += -side * snap * 0.32 * reach * mb;
      io.pos[1] += (snap - 0.3) * 0.16 * reach * mb;
      return;
    }
    if (name.startsWith('GatanozoaEldritchHead_') || name === 'GatanozoaInvertedEye_0') {
      // Unsettling sudden snap-turn of the upside-down head, then dead-still stare!
      const stare = uncannySaccade(elapsedSec, 2.3, 4.9);
      io.pos[0] += stare * 0.14 * mb;
      io.rot[1] += stare * 0.28 * mb;
      return;
    }
    if (name.startsWith('GatanozoaShell_')) {
      // Monolithic shell stays rock-solid still with only a hairline tectonic throb
      const throb = uncannyHeartbeat(elapsedSec, 3.8, 0) * 0.028 * mb;
      io.pos[2] += throb;
      return;
    }
  }
}
