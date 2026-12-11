/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ForgeMaterialKey } from './forgeGeometriesAndMaterials';
import type { ForgeGeoKind, FullForgePartBlueprint } from './forgeAssembly514';
import { createCollector, type CybertronCharacterId } from './forgeCharacters';
import { clamp01, type PartKinematicsSpec, type SignatureGroupMeta } from './forgeKinematics';
import type { ClassicWholeRigTrajectoryState } from './classicSevenProfiles';
import {
  uncannyDetentAngle,
  uncannyHeartbeat,
  uncannySaccade,
  uncannyTenseBreath,
} from './anomalyRegistry';

export type NightmareHorrorId =
  | 'h_spider_bridge'
  | 'h_ribcage_maw'
  | 'h_thousand_stare'
  | 'h_puppet_marionette'
  | 'h_grave_centipede';

export const NIGHTMARE_HORROR_IDS: readonly NightmareHorrorId[] = [
  'h_spider_bridge',
  'h_ribcage_maw',
  'h_thousand_stare',
  'h_puppet_marionette',
  'h_grave_centipede',
] as const;

export function isNightmareHorrorCharacter(
  id: CybertronCharacterId | string
): id is NightmareHorrorId {
  return (
    id === 'h_spider_bridge' ||
    id === 'h_ribcage_maw' ||
    id === 'h_thousand_stare' ||
    id === 'h_puppet_marionette' ||
    id === 'h_grave_centipede'
  );
}

export const NIGHTMARE_HORROR_SIGNATURE_GROUPS: Record<NightmareHorrorId, SignatureGroupMeta[]> = {
  h_spider_bridge: [
    {
      id: 'windshield_matrix',
      shortLabel: '反折胸腔·裂口',
      mappingTitle: '向后180°折断的苍白反弓躯干 → 纵向撕裂的锯齿胸腔大口 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '错位脊椎·垂发',
      mappingTitle: '错节凸起的白骨脊椎与拖地漆黑乱发幕 → 瘦长扭曲鬼影细腰与血筋 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '折肘利爪·双臂',
      mappingTitle: '向外反向折断的三节瘦长前臂 → 垂过膝盖的镰刀指爪鬼手 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '黑发触须·血筋',
      mappingTitle: '垂落地面抽搐的黑发丝束与拉紧腱鞘 → 背后炸裂展开的暗影发网 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '蛛桥四肢·反膝',
      mappingTitle: '三关节反屈蜘蛛桥爬行骨肢 → 5.1米细长反膝怨灵双腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '180°倒首·裂颚',
      mappingTitle: '上下颠倒直视镜头、下巴脱臼撕裂的惨白头颅 → 90°歪颈高频抽搐鬼首 (280件)',
    },
  ],
  h_ribcage_maw: [
    {
      id: 'windshield_matrix',
      shortLabel: '28根獠牙肋骨',
      mappingTitle: '沿胸骨纵向裂开的28根巨型苍白人骨肋条 → 140°暴张的捕兽夹骨颚 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '空腔血心·脊柱',
      mappingTitle: '悬吊于空洞胸笼深处剧烈搏动的剥皮红心 → 暴凸36颗血丝盯视眼球巢 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '六只破肋伸手',
      mappingTitle: '从肋骨缝隙绝望探出抓向镜头的六只惨白枯手 → 前伸2.3米夺命枯爪阵 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '骨刺獠牙·筋腱',
      mappingTitle: '倒钩状胸口獠牙与血红拉丝筋膜 → 咬合锁死捕兽夹骨齿列 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '跪地骨柱·残肢',
      mappingTitle: '由森白股骨与锁链拼成的畸形骨座 → 撕裂撑开的深渊骨牢底座 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '倒悬哭泣残颅',
      mappingTitle: '靠一根拉长血筋倒吊在锁骨下摇晃的歪斜头骨 → 仰头尖啸裂颚鬼颅 (280件)',
    },
  ],
  h_thousand_stare: [
    {
      id: 'windshield_matrix',
      shortLabel: '四裂惨白瓷面',
      mappingTitle: '斜向裂成四瓣悬空拼接的巨型惨白悲剧瓷面具 → 四向绽开的尸花裂面 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '32颗血丝眼球',
      mappingTitle: '从眼眶、额缝与颧骨密布挤出的32颗巨大血红眼球 → 48瞳放射状精神污染环 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '24齿裂口诡笑',
      mappingTitle: '从左耳撕裂至右耳的惨白锯齿诡笑裂口 → 张开吞噬视线的黑洞巨颚 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '逆流血泪黑丝',
      mappingTitle: '从空洞眼窝垂落并反重力抽搐的黑红泪丝束 → 环面狂舞的视神经触须 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '黑影斗篷残躯',
      mappingTitle: '拖曳于暗渊聚光圈中的干枯阴影长袍与骨手 → 悬浮扩散的暗渊神龛尾裙 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '中枢黑洞巨瞳',
      mappingTitle: '眉心裂隙中死死锁定观察者的深渊巨瞳 → 收缩震颤的精神支配主眼 (280件)',
    },
  ],
  h_puppet_marionette: [
    {
      id: 'windshield_matrix',
      shortLabel: '高悬铁骨十字架',
      mappingTitle: '悬于5.2米高空的锈铁焦骨提线十字控制架 → 爆裂散开的飞刃绞刑十字阵 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '开裂人偶胸腹',
      mappingTitle: '布满黑缝的惨白裂瓷球关节瘦长胸腹 → 弓背扑杀的尖锐骨架躯干 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '剪刀指爪长臂',
      mappingTitle: '被无形丝线骤然扯起的脱臼球关节长臂与针指 → 双剪刀利爪扑杀双臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '14根血染提线',
      mappingTitle: '自高空十字架垂直绷紧连至头颅与四肢的14根血丝 → 断线甩鞭残丝群 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '离地悬吊扭足',
      mappingTitle: '距地面15厘米无力垂荡内八字扭曲的惨白偶腿 → 蹬地猛扑的反关节狩猎腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '85°断颈诡笑头',
      mappingTitle: '颈椎完全向右侧折断85°、裂嘴血红诡笑的瓷偶头 → 180°反拧高速震颤凶首 (280件)',
    },
  ],
  h_grave_centipede: [
    {
      id: 'windshield_matrix',
      shortLabel: '16节人骨脊椎',
      mappingTitle: '5.5米长由巨型惨白人类椎骨串联的百足脊梁 → 5.2米拔地而起的白骨神塔 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '肋骨甲壳腹腔',
      mappingTitle: '覆盖于每节脊椎两侧的森白人肋甲与暗红腐肉缝 → 堆叠骷髅塔柱躯干 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '32条抓挠人手',
      mappingTitle: '取代虫足的16对32条苍白枯骨人类手臂与抓挠五指 → 放射状千手拥抱光环 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '四瓣裂颅下颚',
      mappingTitle: '十字向四方裂开的惨白骷髅四瓣骨颚与滴血长舌 → 吞噬绽开的骨花巨口 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '尾端骨刺锚爪',
      mappingTitle: '尾部拖行的碎骨串与腐锈铁链 → 盘踞地面的白骨基座与爬行残手 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '泣血颅冠主首',
      mappingTitle: '高昂凝视镜头的空洞眼眶苍白巨颅 → 竖立白骨柱顶端的泣血死神颅 (280件)',
    },
  ],
};

/**
 * Pure horror glitch wave: long dead-still stare followed by sudden violent 28-36 Hz
 * Jacob's Ladder / Silent Hill VHS head-spasm burst!
 */
export function horrorTwitchBurst(elapsedSec: number, periodSec = 3.2, seed = 0): number {
  const cyc = (((elapsedSec + seed * 0.41) / periodSec) % 1 + 1) % 1;
  // Dead-still eerie stare for 74% of cycle, then violent 0.48s burst of high-frequency twitch!
  if (cyc < 0.74 || cyc > 0.90) return 0;
  const env = Math.sin(((cyc - 0.74) / 0.16) * Math.PI);
  const hf =
    Math.sin(elapsedSec * 72.0 + seed * 11.3) * 0.65 +
    Math.cos(elapsedSec * 113.0 + seed * 5.7) * 0.35;
  return env * hf;
}

/**
 * Sudden violent trap-snap / puppet-yank curve:
 * Slowly creeps open/taut -> freezes in dread -> slams shut or yanks in <80ms!
 */
export function horrorSnapSlam(elapsedSec: number, periodSec = 3.6, phase = 0): number {
  const cyc = (((elapsedSec + phase) / periodSec) % 1 + 1) % 1;
  if (cyc < 0.45) {
    // Slow agonizing creak open (0 -> 1)
    const t = cyc / 0.45;
    return t * t * (3 - 2 * t);
  }
  if (cyc < 0.76) {
    // Unsettling trembling hold at wide-open dread peak
    return 1.0 + Math.sin(elapsedSec * 46.0 + phase * 9.0) * 0.04;
  }
  if (cyc < 0.81) {
    // VIOLENT 5% SLAM SHUT!
    const t = (cyc - 0.76) / 0.05;
    return Math.max(0, 1.0 - t * t);
  }
  // Post-slam recoil shudder then dead stillness
  if (cyc < 0.86) {
    const t = (cyc - 0.81) / 0.05;
    return Math.sin(t * Math.PI * 3) * (1 - t) * 0.12;
  }
  return 0;
}

export function evaluateNightmareHorrorWholeRigTrajectoryInPlace(
  charId: CybertronCharacterId,
  progress01: number,
  out: ClassicWholeRigTrajectoryState
): ClassicWholeRigTrajectoryState {
  out.active = false;
  out.liftY = 0;
  out.forwardSurgeZ = 0;
  out.lateralShiftX = 0;
  out.pitchRad = 0;
  out.yawRad = 0;
  out.rollRad = 0;
  out.pivotY = 2.4;
  out.slamImpactWindow = false;
  out.vortexIntensity01 = 0;

  if (!isNightmareHorrorCharacter(charId)) return out;
  const p = clamp01(progress01);
  // Zero whole-rig drift at rest endpoints (p===0 or p===1) so static containment horror stays razor still!
  if (p <= 0.001 || p >= 0.999) return out;

  const s = Math.sin(p * Math.PI);
  const bell = s * s;
  out.active = true;
  out.vortexIntensity01 = bell * 0.75;

  switch (charId) {
    case 'h_spider_bridge':
      // Unnatural stiff snapping vertical rise with spine crack recoil
      out.pivotY = 1.65 + p * 1.1;
      out.liftY = bell * 0.52;
      out.pitchRad = -bell * 0.24;
      out.rollRad = Math.sin(p * Math.PI * 4) * bell * 0.12;
      return out;
    case 'h_ribcage_maw':
      // Heavy lurch forward as ribcage cracks open
      out.pivotY = 2.15;
      out.liftY = bell * 0.28;
      out.forwardSurgeZ = bell * 0.34;
      out.pitchRad = bell * 0.18;
      return out;
    case 'h_thousand_stare':
      // Silent levitating bloom
      out.pivotY = 2.55;
      out.liftY = bell * 0.42;
      out.rollRad = Math.sin(p * Math.PI * 2) * bell * 0.14;
      return out;
    case 'h_puppet_marionette':
      // Violent upward string yank then predatory drop
      out.pivotY = 2.75;
      out.liftY = bell * 0.68;
      out.rollRad = Math.sin(p * Math.PI * 3) * bell * 0.18;
      out.pitchRad = bell * 0.22;
      return out;
    case 'h_grave_centipede':
      // Spine rears straight up into bone tower
      out.pivotY = 1.9 + p * 0.9;
      out.liftY = bell * 0.45;
      out.pitchRad = -bell * 0.26;
      return out;
  }
}

export interface NightmareHorrorPartLiveScratch {
  pos: [number, number, number];
  rot: [number, number, number];
}

export function applyNightmareHorrorPartLiveDynamicsInPlace(
  charId: CybertronCharacterId,
  spec: PartKinematicsSpec,
  _progress01: number,
  form1Blend: number,
  form2Blend: number,
  elapsedSec: number,
  io: NightmareHorrorPartLiveScratch
): void {
  if (!isNightmareHorrorCharacter(charId)) return;
  const nm = spec.name;

  // 1. 🩸 倒折蜘蛛女 (h_spider_bridge): 32Hz VHS broken-neck spasm + jaw unhinge + jerky crab-limbs + creeping hair
  if (charId === 'h_spider_bridge') {
    const spasm = horrorTwitchBurst(elapsedSec, 2.8, 1.3);
    const snap = horrorSnapSlam(elapsedSec, 3.4, 0.4);
    if (nm.startsWith('SpiderBridgeSkull_')) {
      // Head stays dead-still staring at camera, then violently vibrates & snaps 70 deg sideways!
      const neckSnap = uncannySaccade(elapsedSec, 2.2, 4.1);
      io.rot[2] += neckSnap * 0.42 + spasm * 0.72;
      io.rot[1] += spasm * 0.55;
      io.pos[0] += spasm * 0.11;
    } else if (nm.startsWith('SpiderBridgeJaw_')) {
      // Unhinged jaw stretches terrifyingly wide, trembles, then snaps shut!
      io.pos[1] -= snap * (0.28 * form1Blend + 0.22 * form2Blend);
      io.rot[0] += snap * 0.62 + spasm * 0.18;
    } else if (nm.startsWith('SpiderBridgeLimb_')) {
      // Broken stop-motion asymmetric leg/arm jerks
      const legIdx = spec.id % 4;
      const jerk = uncannyDetentAngle(elapsedSec + legIdx * 0.47, 1.45, 0.22, 3);
      const lift = Math.max(0, Math.sin(jerk * 2.1)) * 0.14;
      io.pos[1] += lift * form1Blend;
      io.pos[2] += Math.sin(jerk) * 0.16 * form2Blend;
      io.rot[0] += Math.sin(jerk) * 0.22 + spasm * 0.12;
    } else if (nm.startsWith('SpiderBridgeHair_')) {
      // Tangled hair curtains shiver unnaturally in dead-still air
      const shiver = Math.sin(elapsedSec * 9.5 + spec.id * 0.31) * 0.045 + spasm * 0.09;
      io.pos[0] += shiver;
      io.pos[2] += Math.cos(elapsedSec * 7.2 + spec.id * 0.27) * 0.04;
    } else if (nm.startsWith('SpiderBridgeTorso_')) {
      // Sudden suffocating chest heave
      const hb = uncannyHeartbeat(elapsedSec, 2.3, 0.1);
      io.pos[1] += hb * 0.065;
      io.rot[0] += hb * 0.06;
    }
    return;
  }

  // 2. 💀 裂胸骨笼 (h_ribcage_maw): Bear-trap ribcage slam-chomp + 6 grasping hands lunging + hanging skull pendulum
  if (charId === 'h_ribcage_maw') {
    const chomp = horrorSnapSlam(elapsedSec, 3.3, 0.2);
    const spasm = horrorTwitchBurst(elapsedSec, 2.9, 2.4);
    const side = io.pos[0] >= 0 ? 1 : -1;
    if (nm.startsWith('RibMawRib_')) {
      // Ribs slowly creak wide open like a bone bear-trap, tremble, then SLAM shut!
      io.pos[0] += side * chomp * (0.34 * form1Blend + 0.42 * form2Blend);
      io.rot[1] -= side * chomp * 0.36;
    } else if (nm.startsWith('RibMawHand_')) {
      // 6 pale severed-looking hands reaching OUT toward the viewer out of sync!
      const handIdx = spec.id % 6;
      const reach = uncannyTenseBreath(elapsedSec, 2.6, handIdx * 0.44);
      const twitch = Math.sin(elapsedSec * 24.0 + handIdx * 2.1) * reach * 0.04;
      io.pos[2] += reach * (0.48 * form1Blend + 0.62 * form2Blend);
      io.pos[1] += twitch;
      io.rot[0] -= reach * 0.28;
      io.rot[2] += side * twitch * 2.2;
    } else if (nm.startsWith('RibMawHeart_')) {
      // Violent skinless cardiac throb inside dark rib cage
      const beat = uncannyHeartbeat(elapsedSec, 1.55, 0);
      io.pos[2] += beat * 0.14;
      io.pos[1] += beat * 0.09;
      io.rot[2] += Math.sin(elapsedSec * 19.0) * beat * 0.14;
    } else if (nm.startsWith('RibMawSkull_')) {
      // Hanging inverted skull swings eerily and spasms straight toward camera
      const sway = Math.sin(elapsedSec * 2.1) * 0.16;
      io.pos[0] += sway;
      io.rot[2] += sway * 1.4 + spasm * 0.65;
      io.rot[1] += uncannySaccade(elapsedSec, 1.8, 7.2) * 0.38;
    }
    return;
  }

  // 3. 👁️ 百目裂脸 (h_thousand_stare): 32+ bloodshot eyeballs snapping gaze + 4 porcelain mask shards splitting + crimson tears creeping UP
  if (charId === 'h_thousand_stare') {
    const spasm = horrorTwitchBurst(elapsedSec, 3.1, 3.7);
    const split = uncannyTenseBreath(elapsedSec, 4.1, 0.3);
    if (nm.startsWith('ThousandEye_')) {
      // Paranoid insectoid saccades: freeze staring at viewer, snap wildly, then ALL lock back at once!
      const eyeGroup = spec.id % 7;
      const globalLock = Math.sin(elapsedSec * 0.85) > 0.35 ? 0.08 : 1.0;
      const sacX = uncannySaccade(elapsedSec, 1.35, 1.2 + eyeGroup * 1.9) * globalLock;
      const sacY = uncannySaccade(elapsedSec, 1.65, 3.8 + eyeGroup * 2.3) * globalLock;
      io.rot[1] += sacX * 0.68 + spasm * 0.35;
      io.rot[0] += sacY * 0.52;
      io.pos[2] += Math.abs(sacX) * 0.09;
    } else if (nm.startsWith('ThousandMaskShard_')) {
      // 4 porcelain mask shards silently drift apart revealing dark sockets, then snap back
      const qx = io.pos[0] >= 0 ? 1 : -1;
      const qy = io.pos[1] >= 2.75 ? 1 : -1;
      io.pos[0] += qx * split * 0.16;
      io.pos[1] += qy * split * 0.12;
      io.rot[2] += qx * qy * split * 0.11 + spasm * 0.14;
    } else if (nm.startsWith('ThousandGrinTooth_')) {
      // Chattering wide Cheshire smile
      const chatter = Math.sin(elapsedSec * 32.0 + spec.id * 0.5) * Math.max(0, split - 0.4) * 0.07;
      io.pos[1] += (io.pos[1] > 2.0 ? 1 : -1) * (split * 0.12 + chatter);
    } else if (nm.startsWith('ThousandTear_')) {
      // Weeping blood-black tears crawl slowly UPWARD against gravity!
      const creep = ((elapsedSec * 0.38 + (spec.id % 19) * 0.11) % 1) - 0.5;
      io.pos[1] += creep * 0.24;
      io.pos[0] += Math.sin(elapsedSec * 5.2 + spec.id * 0.4) * 0.05;
    }
    return;
  }

  // 4. 🪡 断颈提线偶 (h_puppet_marionette): Violent unseen string yanks + 85° snapped neck 28Hz twitch + creaking cross
  if (charId === 'h_puppet_marionette') {
    const yankL = horrorSnapSlam(elapsedSec, 2.9, 0.0);
    const yankR = horrorSnapSlam(elapsedSec, 3.5, 1.45);
    const spasm = horrorTwitchBurst(elapsedSec, 2.4, 5.1);
    if (nm.startsWith('MarionetteDollSkull_')) {
      // Snapped 85° crooked head suddenly twitches violently like a possessed cursed tape!
      const glance = uncannySaccade(elapsedSec, 1.9, 9.4);
      io.rot[2] += spasm * 0.82 + glance * 0.26;
      io.rot[1] += glance * 0.44 + spasm * 0.48;
      io.pos[0] += spasm * 0.09;
    } else if (nm.startsWith('MarionetteArm_')) {
      const isLeft = io.pos[0] < 0;
      const yk = isLeft ? yankL : yankR;
      // Limp dangling arm suddenly gets yanked sharp upward by unseen puppeteer!
      io.pos[1] += yk * 0.46;
      io.pos[2] += yk * 0.26;
      io.rot[0] -= yk * 0.62;
      io.rot[2] += (isLeft ? -1 : 1) * (yk * 0.34 + spasm * 0.18);
    } else if (nm.startsWith('MarionetteLeg_')) {
      const isLeft = io.pos[0] < 0;
      const yk = isLeft ? yankR : yankL;
      io.pos[1] += yk * 0.32;
      io.rot[0] += yk * 0.44;
      io.rot[2] += (isLeft ? 0.12 : -0.12) * Math.sin(elapsedSec * 2.2);
    } else if (nm.startsWith('MarionetteCross_')) {
      // Overhead gallows control cross tilts with creaking detent jerks!
      const tilt = uncannyDetentAngle(elapsedSec, 1.8, 0.14, 3);
      io.rot[2] += Math.sin(tilt) * 0.24;
      io.rot[1] += Math.cos(tilt) * 0.12;
    } else if (nm.startsWith('MarionetteString_')) {
      // Taut crimson strings vibrate like plucked violin wires during yanks
      const vib = Math.sin(elapsedSec * 58.0 + spec.id) * (yankL + yankR) * 0.025;
      io.pos[0] += vib;
    }
    return;
  }

  // 5. 🦴 人骨百足 (h_grave_centipede): 32 pale human arms frantic grabbing wave + sudden dead-freeze stare + 4-way splitting skull jaw
  if (charId === 'h_grave_centipede') {
    const spasm = horrorTwitchBurst(elapsedSec, 3.0, 6.2);
    const chomp = horrorSnapSlam(elapsedSec, 3.1, 0.6);
    // Periodic eerie 1.1s dead-freeze where ALL 32 human arms stop mid-air pointing toward camera!
    const freezeWindow = ((elapsedSec % 4.6) > 3.4) ? 0.06 : 1.0;
    if (nm.startsWith('GraveCentiArm_')) {
      const pairIdx = spec.id % 16;
      const side = io.pos[0] >= 0 ? 1 : -1;
      const wave = Math.sin(elapsedSec * 6.8 - pairIdx * 0.58) * freezeWindow;
      const grab = Math.max(0, Math.cos(elapsedSec * 6.8 - pairIdx * 0.58)) * freezeWindow;
      io.pos[2] += wave * 0.22 + (1 - freezeWindow) * 0.26;
      io.pos[1] += grab * 0.18;
      io.rot[0] -= wave * 0.42;
      io.rot[2] += side * (grab * 0.28 + spasm * 0.22);
    } else if (nm.startsWith('GraveCentiMandible_')) {
      // 4-way splitting skull mandibles slowly pry wide open and chatter shut
      const sx = io.pos[0] >= 0 ? 1 : -1;
      const sy = io.pos[1] >= 2.2 ? 1 : -1;
      io.pos[0] += sx * chomp * 0.26;
      io.pos[1] += sy * chomp * 0.18;
      io.rot[1] -= sx * chomp * 0.42;
      io.rot[0] += sy * chomp * 0.34 + spasm * 0.22;
    } else if (nm.startsWith('GraveCentiSpine_')) {
      // Subtle sickening spinal shiver wave
      const segU = (spec.id % 32) / 31;
      io.pos[0] += Math.sin(elapsedSec * 4.2 - segU * 5.0) * 0.09 * freezeWindow;
      io.rot[2] += spasm * 0.08;
    } else if (nm.startsWith('GraveCentipedeSkull_')) {
      const stare = uncannySaccade(elapsedSec, 1.75, 2.8);
      io.rot[1] += stare * 0.38 + spasm * 0.52;
      io.rot[2] += spasm * 0.48;
    }
  }
}

export function formatNightmareHorrorTransformPhaseReadout(
  charId: CybertronCharacterId,
  p: number
): string | null {
  if (!isNightmareHorrorCharacter(charId)) return null;
  if (charId === 'h_spider_bridge') {
    if (p <= 0.005) return '倒折蜘蛛桥态 · 180°倒首裂颚凝视 · 四肢反折僵停爬行';
    if (p < 0.50) return '脊椎暴裂反折 · 苍白躯干强行拔起 · 漆黑长发幕倒卷';
    if (p < 0.995) return '胸腔纵向撕裂 · 四条瘦长镰爪臂垂落 · 颈椎90°折断锁死';
    return '裂胸怨灵完全体 · 5.1米反膝瘦影与纵向血牙巨口 2,480 件实心守恒';
  }
  if (charId === 'h_ribcage_maw') {
    if (p <= 0.005) return '裂胸骨笼静滞态 · 28根苍白肋骨半张 · 六只枯手破肋前伸';
    if (p < 0.50) return '骨笼强行掰裂 · 倒吊头骨猛然甩动 · 剥皮血心剧烈膨缩';
    if (p < 0.995) return '捕兽夹肋颚140°暴张 · 36颗血丝眼球自胸腔深处挤出';
    return '吞噬骨颚完全体 · 捕兽夹胸口与六手夺命枯爪 2,480 件实心守恒';
  }
  if (charId === 'h_thousand_stare') {
    if (p <= 0.005) return '百目裂瓷静滞态 · 32颗血丝眼球锁定观察者 · 血泪逆流';
    if (p < 0.50) return '惨白瓷面四向龟裂剥开 · 裂口诡笑扯至耳根';
    if (p < 0.995) return '千眼尸花完全绽放 · 48瞳放射环同步跳眼锁视';
    return '千眼精神污染态 · 裂面尸花与中枢深渊巨瞳 2,480 件实心守恒';
  }
  if (charId === 'h_puppet_marionette') {
    if (p <= 0.005) return '绞刑提线悬吊态 · 85°断颈瓷偶离地垂荡 · 14根血丝骤然抽扯';
    if (p < 0.50) return '高空锈铁十字架爆裂 · 14根血丝崩断反卷成刃';
    if (p < 0.995) return '断颈反拧180° · 球关节长臂与剪刀针爪向镜头猛扑';
    return '断线失控扑杀态 · 飞刃十字架与暴走剪刀人偶 2,480 件实心守恒';
  }
  if (p <= 0.005) return '人骨百足潜伏态 · 16节巨型人椎骨与32条人类枯手同步抓挠';
  if (p < 0.50) return '白骨脊柱拔地竖立 · 骷髅四瓣骨颚十字撕裂张开';
  if (p < 0.995) return '32条枯骨人手呈千手死神光环展开 · 集体指向观察者';
  return '白骨神塔完全体 · 5.2米堆颅骨柱与千手拥抱环 2,480 件实心守恒';
}

// ============================================================================
// 1. h_spider_bridge — 🩸 倒折蜘蛛女 · The Inverted Bridge-Walker
//    Form 1: Exorcist back-bent spider bridge with 180° upside-down staring skull,
//            unhinged jaw, dragging pitch-black hair curtain, 4 backward-bent 3-joint limbs
//    Form 2: Towering 5.1m gaunt pale wraith with vertical tooth-lined split chest maw
// ============================================================================
function buildSpiderBridge2480(): FullForgePartBlueprint[] {
  const col = createCollector();

  // GROUP 1: windshield_matrix (360) — Back-bent arched pale rib torso <-> Vertical gaping split-chest tooth maw
  col.padGroupToQuota('windshield_matrix', (i, needed) => {
    const u = i / Math.max(1, needed - 1);
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isTooth = i % 5 === 0;
    // Form 1: Grotesque upside-down arched bridge belly facing UP at y=1.35..1.85
    const archZ = -0.95 + u * 1.9;
    const archY = 1.72 - Math.pow((u - 0.5) * 2, 2) * 0.42;
    const ribAng = ((i % 12) / 11) * Math.PI;
    const tx = side * (0.14 + Math.sin(ribAng) * 0.36);
    const ty = archY + Math.cos(ribAng) * 0.24;
    const tz = archZ;

    // Form 2: Towering thin wraith torso (y=2.2..4.2) split vertically open into bloody tooth maw!
    const my = 2.25 + u * 1.95;
    const gapeX = 0.24 + Math.sin(u * Math.PI) * 0.42;
    const mx = side * (isTooth ? gapeX * 0.72 : gapeX);
    const mz = isTooth ? 0.32 : (i % 3 === 0 ? -0.26 : 0.14);

    return {
      name: `SpiderBridgeTorso_${i}`,
      isExteriorArmor: true,
      geoKind: isTooth ? 'pointedKneeSpire' : i % 3 === 0 ? 'armorPlateTapered' : 'armorPlateShin',
      matKey: isTooth
        ? 'ivoryWhiteClearcoat'
        : i % 6 === 0
          ? 'crimsonClearcoat'
          : i % 4 === 0
            ? 'darkGunmetal'
            : 'ivoryWhiteClearcoat',
      baseScale: isTooth ? [0.24, 0.44, 0.24] : [0.36, 0.40, 0.42],
      truckPos: [tx, ty, tz],
      truckRot: [0.25, 0, side * 0.55],
      mechaPos: [mx, my, mz],
      mechaRot: [0, side * -0.45, isTooth ? side * -1.25 : side * 0.2],
      window: [0.12, 0.72],
      hingeArc: [side * 0.24, 0.28, 0.12],
      limbBinding: 'torso',
    };
  });

  // GROUP 2: grille_abdomen (420) — Protruding crooked spine vertebrae & ribs <-> Gaunt twisted waist & blood tendons
  col.padGroupToQuota('grille_abdomen', (i, needed) => {
    const u = i / Math.max(1, needed - 1);
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isSpine = i < 180;
    const su = isSpine ? i / 179 : (i - 180) / Math.max(1, needed - 181);
    const tx = isSpine ? Math.sin(su * Math.PI * 3) * 0.08 : side * (0.18 + (i % 4) * 0.09);
    const ty = isSpine
      ? 1.45 - Math.pow((su - 0.5) * 2, 2) * 0.38
      : 1.55 - su * 0.28;
    const tz = -1.05 + su * 2.1;

    // Form 2: Unnaturally narrow twisted bone waist (y=1.6..2.5)
    const mx = isSpine ? Math.sin(su * Math.PI * 2) * 0.09 : side * (0.16 + (i % 3) * 0.08);
    const my = 1.65 + su * 0.88;
    const mz = isSpine ? -0.22 : (i % 2 === 0 ? 0.14 : -0.14);

    return {
      name: `SpiderBridgeTorso_${i + 360}`,
      isExteriorArmor: true,
      geoKind: isSpine ? 'hydraulicOuterBarrel' : 'hydraulicInnerRod',
      matKey: isSpine
        ? 'ivoryWhiteClearcoat'
        : i % 3 === 0
          ? 'crimsonClearcoat'
          : 'carbonStealth',
      baseScale: isSpine ? [0.34, 0.34, 0.42] : [0.24, 0.46, 0.24],
      truckPos: [tx, ty, tz],
      truckRot: [Math.PI * 0.5, 0, side * 0.2],
      mechaPos: [mx, my, mz],
      mechaRot: [0, 0, side * 0.14],
      window: [0.16, 0.78],
      hingeArc: [side * 0.18, 0.22, -0.12],
      limbBinding: 'torso',
    };
  });

  // GROUP 3: smokestack_shoulders (480) — 2 Hyper-elongated backward-bent front arms <-> Knee-length razor-fingered wraith arms
  col.padGroupToQuota('smokestack_shoulders', (i, needed) => {
    const isLeft = i < needed / 2;
    const side = (isLeft ? -1 : 1) as -1 | 1;
    const localIdx = isLeft ? i : i - Math.floor(needed / 2);
    const u = localIdx / Math.max(1, Math.floor(needed / 2) - 1);
    const isClaw = u > 0.82;
    const fingerIdx = localIdx % 5;

    // Form 1: Backward-bent Exorcist front spider-arms planted wide in front (z=+0.85..+1.55)
    let tx: number, ty: number, tz: number, rX: number;
    if (u < 0.45) {
      const t = u / 0.45;
      tx = side * (0.48 + t * 0.92);
      ty = 1.52 + Math.sin(t * Math.PI) * 0.48 - t * 0.36; // Broken inverted elbow sticking UP!
      tz = 0.82 + t * 0.55;
      rX = -0.65;
    } else if (!isClaw) {
      const t = (u - 0.45) / 0.37;
      tx = side * (1.40 + t * 0.24);
      ty = 1.16 - t * 0.98;
      tz = 1.37 + t * 0.28;
      rX = 0.32;
    } else {
      const ft = (u - 0.82) / 0.18;
      tx = side * (1.64 + (fingerIdx - 2) * 0.09);
      ty = 0.18 + Math.sin(ft * Math.PI) * 0.08;
      tz = 1.65 + ft * 0.46;
      rX = 1.35;
    }

    // Form 2: Impossibly long pale arms hanging past the knees (y=4.05 -> 1.15) with long splayed needle fingers!
    const mx = side * (0.76 + u * 0.44 + (isClaw ? (fingerIdx - 2) * 0.08 : 0));
    const my = 4.02 - u * 2.95;
    const mz = 0.08 + Math.sin(u * Math.PI) * 0.32 + (isClaw ? 0.35 : 0);

    return {
      name: `SpiderBridgeLimb_${i % 2}_${i}`,
      isExteriorArmor: true,
      geoKind: isClaw ? 'energonBlade' : localIdx % 6 === 0 ? 'planetaryGear' : 'hydraulicInnerRod',
      matKey: isClaw
        ? 'crimsonClearcoat'
        : localIdx % 5 === 0
          ? 'carbonStealth'
          : 'ivoryWhiteClearcoat',
      baseScale: isClaw ? [0.18, 0.62, 0.18] : [0.28, 0.52, 0.28],
      truckPos: [tx, Math.max(0.14, ty), tz],
      truckRot: [rX, 0, side * 0.28],
      mechaPos: [mx, Math.max(0.24, my), mz],
      mechaRot: [isClaw ? 0.55 : 0.18, 0, side * -0.14],
      window: [0.24, 0.88],
      hingeArc: [side * 0.32, 0.28, 0.18],
      limbBinding: isLeft ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 4: six_wheels (360) — Pitch-black tangled hair curtain dragging the floor <-> Explosive shadow hair aura
  col.padGroupToQuota('six_wheels', (i, needed) => {
    const strandIdx = i % 24;
    const su = Math.floor(i / 24) / Math.max(1, Math.floor(needed / 24) - 1);
    const angle = (strandIdx / 24) * Math.PI * 2;
    // Form 1: Pitch-black tangled hair cascading straight down from inverted head at (0, 1.35, +1.28) to floor!
    const tx = Math.cos(angle) * (0.28 + su * 0.42);
    const ty = Math.max(0.12, 1.48 - su * 1.38);
    const tz = 1.24 + Math.sin(angle) * (0.24 + su * 0.34);

    // Form 2: Wild spider-webbing curtain of pitch-black hair hanging behind towering skull
    const mx = Math.cos(angle) * (0.34 + su * 1.15);
    const my = 4.68 - su * 2.65;
    const mz = -0.35 - Math.abs(Math.sin(angle)) * (0.25 + su * 0.65);

    return {
      name: `SpiderBridgeHair_${i}`,
      isExteriorArmor: true,
      geoKind: 'armorWingFin',
      matKey: i % 9 === 0 ? 'crimsonClearcoat' : 'carbonStealth',
      baseScale: [0.22, 0.64, 0.22],
      truckPos: [tx, ty, tz],
      truckRot: [0.15 * Math.sin(angle), angle, 0.18 * Math.cos(angle)],
      mechaPos: [mx, my, mz],
      mechaRot: [0.28, angle * 0.5, Math.cos(angle) * 0.42],
      window: [0.30, 0.94],
      hingeArc: [Math.cos(angle) * 0.24, 0.32, -0.22],
      limbBinding: 'torso',
    };
  });

  // GROUP 5: chassis_legs_wings (580) — 2 Rear backward-bent spider legs <-> 5.1m gaunt hyper-extended inverted-knee legs
  col.padGroupToQuota('chassis_legs_wings', (i, needed) => {
    const isLeft = i < needed / 2;
    const side = (isLeft ? -1 : 1) as -1 | 1;
    const localIdx = isLeft ? i : i - Math.floor(needed / 2);
    const u = localIdx / Math.max(1, Math.floor(needed / 2) - 1);
    const isFoot = u > 0.85;

    // Form 1: Backward-bent crab-spider rear legs (z=-0.85..-1.65)
    let tx: number, ty: number, tz: number, rX: number;
    if (u < 0.45) {
      const t = u / 0.45;
      tx = side * (0.44 + t * 0.96);
      ty = 1.48 + Math.sin(t * Math.PI) * 0.52 - t * 0.32;
      tz = -0.88 - t * 0.58;
      rX = 0.65;
    } else {
      const t = (u - 0.45) / 0.55;
      tx = side * (1.40 + t * 0.26);
      ty = Math.max(0.14, 1.16 - t * 1.02);
      tz = -1.46 - t * 0.24;
      rX = -0.35;
    }

    // Form 2: Unnaturally long gaunt backward-kneed wraith legs (y=1.75 -> 0.16)
    const mx = side * (0.34 + u * 0.26);
    const my = Math.max(0.16, 1.75 - u * 1.60);
    const mz = Math.sin(u * Math.PI) * -0.44 + (isFoot ? 0.28 : 0);

    return {
      name: `SpiderBridgeLimb_${2 + (isLeft ? 0 : 1)}_${i}`,
      isExteriorArmor: true,
      geoKind: isFoot ? 'clawToeSegment' : localIdx % 7 === 0 ? 'planetaryGear' : 'armorPlateShin',
      matKey: isFoot
        ? 'crimsonClearcoat'
        : localIdx % 5 === 0
          ? 'darkGunmetal'
          : 'ivoryWhiteClearcoat',
      baseScale: isFoot ? [0.26, 0.42, 0.46] : [0.30, 0.54, 0.30],
      truckPos: [tx, ty, tz],
      truckRot: [rX, 0, side * -0.24],
      mechaPos: [mx, my, mz],
      mechaRot: [u < 0.5 ? -0.36 : 0.42, 0, side * 0.06],
      window: [0.14, 0.78],
      hingeArc: [side * 0.24, 0.18, -0.18],
      limbBinding: isLeft ? (u < 0.5 ? 'leg_l' : 'shin_l') : u < 0.5 ? 'leg_r' : 'shin_r',
    };
  });

  // GROUP 6: commander_head_weapons (280) — 180° Upside-Down Pale Skull with Wide Unhinged Jaw & Hollow Blood Eyes
  col.padGroupToQuota('commander_head_weapons', (i, needed) => {
    const u = i / Math.max(1, needed - 1);
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isEye = i >= 1 && i <= 14;
    const isJaw = i >= 15 && i < 125;

    // Form 1: Inverted upside-down pale skull hanging forward at (0, 1.38, +1.36) staring directly at viewer!
    let tx = 0, ty = 1.38, tz = 1.36;
    let mx = 0, my = 4.62, mz = 0.16;
    if (i === 0) {
      tx = 0; ty = 1.42; tz = 1.34;
      mx = 0; my = 4.65; mz = 0.14;
    } else if (isEye) {
      // Wide hollow blood-rimmed staring eyes (upside-down on lower brow in Form 1, high brow in Form 2)
      const eAng = ((i - 1) / 14) * Math.PI * 2;
      tx = side * 0.24 + Math.cos(eAng) * 0.07;
      ty = 1.24 + Math.sin(eAng) * 0.07;
      tz = 1.66;
      mx = side * 0.22 + Math.cos(eAng) * 0.06;
      my = 4.72 + Math.sin(eAng) * 0.06;
      mz = 0.48;
    } else if (isJaw) {
      // Grotesquely unhinged wide-open screaming jaw lined with jagged teeth!
      const ju = (i - 15) / 109;
      const jawAng = -Math.PI * 0.45 + ju * Math.PI * 0.9;
      tx = Math.sin(jawAng) * 0.34;
      ty = 1.66 + Math.cos(jawAng) * 0.22; // Inverted upward mouth gape!
      tz = 1.56 + Math.cos(jawAng) * 0.14;
      mx = Math.sin(jawAng) * 0.30;
      my = 4.24 - Math.cos(jawAng) * 0.24;
      mz = 0.42 + Math.cos(jawAng) * 0.12;
    } else {
      // Pale gaunt skull cranium shell
      const cu = (i - 125) / Math.max(1, needed - 126);
      const phi = cu * Math.PI * 2;
      const theta = ((i % 7) / 6) * Math.PI * 0.85;
      tx = Math.sin(theta) * Math.cos(phi) * 0.42;
      ty = 1.42 + Math.cos(theta) * 0.46;
      tz = 1.34 + Math.sin(theta) * Math.sin(phi) * 0.36;
      mx = Math.sin(theta) * Math.cos(phi) * 0.38;
      my = 4.65 + Math.cos(theta) * 0.44;
      mz = 0.14 + Math.sin(theta) * Math.sin(phi) * 0.34;
    }

    const isEyeCore = i === 1 || i === 2;
    return {
      name: i === 0 ? 'SpiderBridgeSkull_0' : isJaw ? `SpiderBridgeJaw_${i}` : `SpiderBridgeSkull_${i}`,
      isExteriorArmor: true,
      geoKind: i === 0
        ? 'helmetDome'
        : isEye
          ? 'ocularIrisRing'
          : isJaw
            ? 'pointedKneeSpire'
            : 'battlemaskPlate',
      matKey: isEyeCore
        ? 'crimsonOptic'
        : isEye
          ? 'carbonStealth'
          : isJaw && i % 2 === 0
            ? 'crimsonClearcoat'
            : 'ivoryWhiteClearcoat',
      baseScale: i === 0 ? [0.95, 1.12, 0.92] : isEye ? [0.24, 0.24, 0.26] : isJaw ? [0.18, 0.34, 0.18] : [0.34, 0.36, 0.34],
      truckPos: [tx, ty, tz],
      truckRot: [0, 0, Math.PI], // 180° UPSIDE-DOWN!
      mechaPos: [mx, my, mz],
      mechaRot: [0.12, 0, 0.62], // Crooked broken-neck tilt!
      window: [0.72, 0.99],
      hingeArc: [side * 0.14, 0.24, 0.12],
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 2. h_ribcage_maw — 💀 裂胸骨笼 · The Hollow Rib-Maw
//    Form 1: Giant vertical split human ribcage with 28 curved ivory ribs, hanging blood-red heart,
//            6 pale hands clawing OUT of the ribs, and an inverted crooked skull on a tendon
//    Form 2: Ribcage hinged 140° open like a bone bear-trap revealing 36 staring bloodshot eyes inside!
// ============================================================================
function buildRibcageMaw2480(): FullForgePartBlueprint[] {
  const col = createCollector();

  // GROUP 1: windshield_matrix (360) — 28 Giant Curved Ivory Ribs split down the center sternum
  col.padGroupToQuota('windshield_matrix', (i, needed) => {
    const ribIdx = i % 28;
    const isLeft = ribIdx < 14;
    const side = (isLeft ? -1 : 1) as -1 | 1;
    const pairIdx = ribIdx % 14;
    const segU = Math.floor(i / 28) / Math.max(1, Math.floor(needed / 28) - 1);
    const ribY = 1.35 + (pairIdx / 13) * 2.75;
    const barrelR = 0.82 + Math.sin((pairIdx / 13) * Math.PI) * 0.56;

    // Form 1: Curved ribs wrapping from back spine (-z) around sides to a jagged split gape at front (+z)!
    const ang1 = -Math.PI * 0.5 + segU * Math.PI * 0.88;
    const tx = side * Math.cos(ang1) * barrelR;
    const ty = ribY - Math.sin(segU * Math.PI) * 0.14;
    const tz = -0.35 + Math.sin(ang1) * barrelR * 0.95;

    // Form 2: Hinged 140° wide open like a monstrous bone Venus-flytrap bear-trap!
    const ang2 = -Math.PI * 0.35 + segU * Math.PI * 0.65;
    const mx = side * (0.65 + Math.cos(ang2) * barrelR * 1.25);
    const my = ribY;
    const mz = -0.15 + Math.sin(ang2) * barrelR * 1.05;

    return {
      name: `RibMawRib_${ribIdx}_${i}`,
      isExteriorArmor: true,
      geoKind: segU > 0.85 ? 'pointedKneeSpire' : 'armorPlateTapered',
      matKey: segU > 0.88 ? 'crimsonClearcoat' : i % 7 === 0 ? 'darkGunmetal' : 'ivoryWhiteClearcoat',
      baseScale: segU > 0.85 ? [0.24, 0.44, 0.24] : [0.34, 0.26, 0.42],
      truckPos: [tx, ty, tz],
      truckRot: [0, side * (-ang1 + 0.3), side * 0.18],
      mechaPos: [mx, my, mz],
      mechaRot: [0, side * (-ang2 - 0.4), side * 0.25],
      window: [0.14, 0.78],
      hingeArc: [side * 0.38, 0.22, 0.18],
      limbBinding: 'torso',
    };
  });

  // GROUP 2: grille_abdomen (420) — Skinless Blood-Red Beating Heart & Spine <-> 36 Staring Bloodshot Eyes inside Rib Cavity
  col.padGroupToQuota('grille_abdomen', (i, needed) => {
    const isHeart = i < 240;
    const hu = isHeart ? i / 239 : (i - 240) / Math.max(1, needed - 241);
    const phi = (i * 2.39996) % (Math.PI * 2);
    const r = isHeart ? 0.38 + Math.sin(hu * Math.PI) * 0.32 : 0.22;

    // Form 1: Hanging visceral beating red heart inside the hollow bone cage + dark spine behind
    const tx = isHeart ? Math.cos(phi) * r * Math.sin(hu * Math.PI) : 0;
    const ty = isHeart ? 2.15 + (hu - 0.5) * 1.15 : 1.05 + hu * 3.2;
    const tz = isHeart ? Math.sin(phi) * r * Math.sin(hu * Math.PI) * 0.85 : -0.92;

    // Form 2: 36 Staring Bloodshot Eyes erupting from the open chest cavity!
    const eyeIdx = i % 36;
    const row = Math.floor(eyeIdx / 6);
    const colIdx = eyeIdx % 6;
    const mx = (colIdx - 2.5) * 0.36;
    const my = 1.65 + row * 0.44;
    const mz = 0.28 + (i % 3 === 0 ? 0.18 : 0.0);
    const isPupil = i < 36 && eyeIdx % 3 === 0;

    return {
      name: `RibMawHeart_${i}`,
      isExteriorArmor: true,
      geoKind: isPupil ? 'ocularIrisRing' : isHeart ? 'helmetDome' : 'hydraulicOuterBarrel',
      matKey: isPupil
        ? 'crimsonOptic'
        : isHeart
          ? i % 4 === 0
            ? 'caliperRed'
            : 'crimsonClearcoat'
          : 'ivoryWhiteClearcoat',
      baseScale: isPupil ? [0.34, 0.34, 0.34] : [0.34, 0.36, 0.34],
      truckPos: [tx, ty, tz],
      truckRot: [hu * 1.2, phi, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0, 0, 0],
      window: [0.22, 0.84],
      hingeArc: [Math.cos(phi) * 0.16, 0.24, 0.28],
      limbBinding: 'torso',
    };
  });

  // GROUP 3: smokestack_shoulders (480) — 6 Desiccated Pale Hands Reaching OUT of the Ribcage toward Viewer!
  col.padGroupToQuota('smokestack_shoulders', (i, needed) => {
    const handIdx = i % 6;
    const side = (handIdx % 2 === 0 ? -1 : 1) as -1 | 1;
    const tier = Math.floor(handIdx / 2); // 0=low, 1=mid, 2=high
    const localIdx = Math.floor(i / 6);
    const totalPerHand = Math.max(1, Math.floor(needed / 6) - 1);
    const u = localIdx / totalPerHand;
    const isFinger = u > 0.62;
    const fingerId = localIdx % 5;

    const baseY = 1.65 + tier * 0.88;
    const baseX = side * (0.58 + (tier === 1 ? 0.22 : 0));

    // Form 1: 6 pale arms clawing straight OUT between the ribs (+z = +0.2 -> +1.65)
    const tx = baseX + side * u * 0.48 + (isFinger ? (fingerId - 2) * 0.095 : 0);
    const ty = baseY + Math.sin(u * Math.PI) * 0.14 + (isFinger ? Math.abs(fingerId - 2) * -0.05 : 0);
    const tz = 0.12 + u * 1.55;

    // Form 2: Reaching forward 2.35m aggressively to grab the camera!
    const mx = baseX + side * (0.35 + u * 0.62) + (isFinger ? (fingerId - 2) * 0.11 : 0);
    const my = baseY + (tier - 1) * 0.22;
    const mz = 0.35 + u * 2.05;

    return {
      name: `RibMawHand_${handIdx}_${i}`,
      isExteriorArmor: true,
      geoKind: isFinger ? 'pointedKneeSpire' : 'hydraulicInnerRod',
      matKey: isFinger && u > 0.88 ? 'crimsonClearcoat' : 'ivoryWhiteClearcoat',
      baseScale: isFinger ? [0.16, 0.44, 0.16] : [0.26, 0.46, 0.26],
      truckPos: [tx, ty, tz],
      truckRot: [Math.PI * 0.45, side * 0.18, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [Math.PI * 0.48, side * 0.12, 0],
      window: [0.24, 0.90],
      hingeArc: [side * 0.26, 0.22, 0.38],
      limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 4: six_wheels (360) — Inner Jagged Bone Fangs & Blood Tendons lining the Split Sternum
  col.padGroupToQuota('six_wheels', (i, needed) => {
    const u = i / Math.max(1, needed - 1);
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const tx = side * (0.28 + Math.sin(u * Math.PI) * 0.32);
    const ty = 1.40 + u * 2.60;
    const tz = 0.62 + Math.sin(u * Math.PI) * 0.24;

    const mx = side * (0.88 + Math.sin(u * Math.PI) * 0.46);
    const my = 1.40 + u * 2.65;
    const mz = 0.84 + Math.sin(u * Math.PI) * 0.28;

    return {
      name: `RibMawRib_${28 + (i % 4)}_${i}`,
      isExteriorArmor: true,
      geoKind: 'pointedKneeSpire',
      matKey: i % 3 === 0 ? 'crimsonClearcoat' : 'ivoryWhiteClearcoat',
      baseScale: [0.22, 0.46, 0.22],
      truckPos: [tx, ty, tz],
      truckRot: [0, 0, side * 1.18],
      mechaPos: [mx, my, mz],
      mechaRot: [0.25, 0, side * 1.28],
      window: [0.18, 0.84],
      hingeArc: [side * 0.34, 0.18, 0.24],
      limbBinding: 'torso',
    };
  });

  // GROUP 5: chassis_legs_wings (580) — Twisted Ossuary Bone Pedestal & Kneeling Skeletal Limbs
  col.padGroupToQuota('chassis_legs_wings', (i, needed) => {
    const legIdx = i % 4;
    const side = (legIdx % 2 === 0 ? -1 : 1) as -1 | 1;
    const isFront = legIdx < 2;
    const u = Math.floor(i / 4) / Math.max(1, Math.floor(needed / 4) - 1);
    const tx = side * (0.48 + u * 0.86);
    const ty = Math.max(0.14, 1.38 - u * 1.24);
    const tz = (isFront ? 0.32 : -0.68) + (isFront ? u * 0.65 : -u * 0.55);

    const mx = side * (0.62 + u * 1.05);
    const my = Math.max(0.14, 1.42 - u * 1.28);
    const mz = (isFront ? 0.45 : -0.72) + (isFront ? u * 0.72 : -u * 0.62);

    return {
      name: `RibMawBase_${i}`,
      isExteriorArmor: true,
      geoKind: u > 0.82 ? 'clawToeSegment' : 'armorPlateShin',
      matKey: i % 4 === 0 ? 'carbonStealth' : i % 6 === 0 ? 'crimsonClearcoat' : 'ivoryWhiteClearcoat',
      baseScale: [0.34, 0.48, 0.34],
      truckPos: [tx, ty, tz],
      truckRot: [isFront ? -0.35 : 0.35, 0, side * 0.28],
      mechaPos: [mx, my, mz],
      mechaRot: [isFront ? -0.42 : 0.42, 0, side * 0.36],
      window: [0.12, 0.76],
      hingeArc: [side * 0.22, 0.18, 0.12],
      limbBinding: side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Severed-looking Crooked Skull Hanging Upside-Down from Collarbone on Bloody Tendon!
  col.padGroupToQuota('commander_head_weapons', (i, needed) => {
    const isTendon = i >= 1 && i < 48;
    const isEye = i >= 48 && i < 60;
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    let tx = 0, ty = 3.92, tz = 0.64;
    let mx = 0, my = 4.48, mz = 0.42;

    if (i === 0) {
      tx = 0.16; ty = 3.86; tz = 0.68;
      mx = 0; my = 4.46; mz = 0.36;
    } else if (isTendon) {
      const tu = (i - 1) / 46;
      tx = 0.08 + tu * 0.08;
      ty = 4.55 - tu * 0.68;
      tz = 0.22 + tu * 0.44;
      mx = 0;
      my = 4.05 + tu * 0.40;
      mz = 0.18 + tu * 0.18;
    } else if (isEye) {
      tx = 0.16 + side * 0.20;
      ty = 3.74;
      tz = 0.98;
      mx = side * 0.22;
      my = 4.54;
      mz = 0.68;
    } else {
      const cu = (i - 60) / Math.max(1, needed - 61);
      const phi = cu * Math.PI * 2;
      const theta = ((i % 7) / 6) * Math.PI;
      tx = 0.16 + Math.sin(theta) * Math.cos(phi) * 0.40;
      ty = 3.86 + Math.cos(theta) * 0.44;
      tz = 0.68 + Math.sin(theta) * Math.sin(phi) * 0.36;
      mx = Math.sin(theta) * Math.cos(phi) * 0.44;
      my = 4.46 + Math.cos(theta) * 0.48;
      mz = 0.36 + Math.sin(theta) * Math.sin(phi) * 0.38;
    }

    return {
      name: i === 0 ? 'RibMawSkull_0' : `RibMawSkull_${i}`,
      isExteriorArmor: true,
      geoKind: i === 0 ? 'helmetDome' : isTendon ? 'hydraulicInnerRod' : isEye ? 'ocularIrisRing' : 'battlemaskPlate',
      matKey: isEye && i < 52
        ? 'crimsonOptic'
        : isEye
          ? 'carbonStealth'
          : isTendon
            ? 'crimsonClearcoat'
            : 'ivoryWhiteClearcoat',
      baseScale: i === 0 ? [0.96, 1.08, 0.94] : isEye ? [0.24, 0.24, 0.24] : [0.30, 0.34, 0.30],
      truckPos: [tx, ty, tz],
      truckRot: [0.35, 0.12, Math.PI * 0.88], // Crooked upside-down hanging skull!
      mechaPos: [mx, my, mz],
      mechaRot: [-0.28, 0, 0.15],
      window: [0.68, 0.98],
      hingeArc: [side * 0.18, 0.28, 0.22],
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 3. h_thousand_stare — 👁️ 百目裂脸 · The Weeping Eye-Cluster
//    Form 1: Giant 3.4m Stark-White Cracked Porcelain Tragedy Mask split in 4 shards,
//            32 bloodshot staring eyeballs erupting from sockets/forehead, ear-to-ear tooth grin, weeping crimson tears
//    Form 2: 4 Mask Shards bloom outward like dead petals unfurling a 4.5m radial corona of 48 stalked bloodshot eyeballs!
// ============================================================================
function buildThousandStare2480(): FullForgePartBlueprint[] {
  const col = createCollector();

  // GROUP 1: windshield_matrix (360) — Giant Stark-White Cracked Porcelain Mask Split into 4 Floating Shards
  col.padGroupToQuota('windshield_matrix', (i, needed) => {
    const q = i % 4; // 0=TL, 1=TR, 2=BL, 3=BR
    const qx = q % 2 === 0 ? -1 : 1;
    const qy = q < 2 ? 1 : -1;
    const localU = Math.floor(i / 4) / Math.max(1, Math.floor(needed / 4) - 1);
    const r = 0.24 + localU * 1.15;
    const ang = ((Math.floor(i / 4) % 9) / 8) * (Math.PI * 0.44) + 0.04;

    // Form 1: Cracked 3.2m pale face mask with dark jagged fracture lines between the 4 shards
    const tx = qx * (0.11 + Math.cos(ang) * r * 0.88);
    const ty = 2.75 + qy * (0.11 + Math.sin(ang) * r * 1.15);
    const tz = 0.42 - Math.pow(r / 1.35, 2) * 0.56;

    // Form 2: Shards bloom outward into a grotesque 4-petal porcelain corpse-flower!
    const mx = qx * (0.82 + Math.cos(ang) * r * 1.18);
    const my = 2.82 + qy * (0.76 + Math.sin(ang) * r * 1.18);
    const mz = 0.12 - r * 0.35;

    return {
      name: `ThousandMaskShard_${q}_${i}`,
      isExteriorArmor: true,
      geoKind: localU > 0.82 ? 'armorPlateTapered' : 'armorPlateWide',
      matKey: localU < 0.08 ? 'carbonStealth' : i % 13 === 0 ? 'crimsonClearcoat' : 'ivoryWhiteClearcoat',
      baseScale: [0.42, 0.44, 0.28],
      truckPos: [tx, ty, tz],
      truckRot: [qy * -0.14, qx * 0.28, qx * qy * 0.08],
      mechaPos: [mx, my, mz],
      mechaRot: [qy * -0.45, qx * 0.58, qx * qy * 0.32],
      window: [0.16, 0.80],
      hingeArc: [qx * 0.42, qy * 0.34, 0.24],
      limbBinding: 'torso',
    };
  });

  // GROUP 2: grille_abdomen (420) — 32 Giant Bloodshot Staring Eyeballs (Sclera + Crimson Iris + Black Pupil) <-> 48-Eye Corona
  col.padGroupToQuota('grille_abdomen', (i, needed) => {
    const eyeIdx = i % 32;
    const layer = Math.floor(i / 32); // 0=pupil(black), 1=crimson iris, 2+=ivory sclera shell
    const goldenAng = eyeIdx * 2.39996;
    const rad1 = 0.22 + Math.sqrt((eyeIdx + 0.5) / 32) * 1.12;

    // Form 1: Eyeballs erupting densely from both hollow eye sockets and forehead cracks!
    const socketSide = eyeIdx % 2 === 0 ? -1 : 1;
    const isSocketCluster = eyeIdx < 16;
    const tx = isSocketCluster
      ? socketSide * 0.52 + Math.cos(goldenAng) * (0.14 + (eyeIdx % 5) * 0.06)
      : Math.cos(goldenAng) * rad1 * 0.92;
    const ty = isSocketCluster
      ? 3.12 + Math.sin(goldenAng) * (0.14 + (eyeIdx % 4) * 0.06)
      : 2.86 + Math.sin(goldenAng) * rad1 * 1.02;
    const tz = 0.56 + (layer === 0 ? 0.14 : layer === 1 ? 0.08 : -0.02);

    // Form 2: Massive 4.2m radial eye-corona blooming outward!
    const rad2 = 0.58 + (eyeIdx / 31) * 1.65;
    const mx = Math.cos(goldenAng) * rad2;
    const my = 2.82 + Math.sin(goldenAng) * rad2;
    const mz = 0.42 + (layer === 0 ? 0.18 : layer === 1 ? 0.10 : 0.0);

    const isGlowIris = layer === 1 && eyeIdx % 2 === 0;
    return {
      name: `ThousandEye_${eyeIdx}_${i}`,
      isExteriorArmor: true,
      geoKind: layer === 0 ? 'ocularIrisRing' : layer === 1 ? 'matrixTurbineRing' : 'helmetDome',
      matKey: layer === 0
        ? 'carbonStealth'
        : isGlowIris
          ? 'crimsonOptic'
          : layer === 1
            ? 'crimsonClearcoat'
            : 'ivoryWhiteClearcoat',
      baseScale: layer === 0 ? [0.18, 0.18, 0.20] : layer === 1 ? [0.28, 0.28, 0.24] : [0.34, 0.34, 0.34],
      truckPos: [tx, ty, tz],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [Math.PI * 0.5, 0, 0],
      window: [0.22, 0.86],
      hingeArc: [Math.cos(goldenAng) * 0.32, Math.sin(goldenAng) * 0.32, 0.26],
      limbBinding: 'torso',
    };
  });

  // GROUP 3: smokestack_shoulders (480) — Ear-to-Ear Grotesque Cheshire Grin with 24 Crooked Jagged Teeth
  col.padGroupToQuota('smokestack_shoulders', (i, needed) => {
    const isUpper = i % 2 === 0;
    const toothIdx = Math.floor(i / 2) % 24;
    const u = toothIdx / 23; // 0..1 across wide grinning smile
    const smileX = (u - 0.5) * 1.88;
    const smileCurve = Math.pow((u - 0.5) * 2, 2) * 0.48; // Curving wickedly UP toward ears!
    const layer = Math.floor(i / 48);

    // Form 1: Wide stretched blood-rimmed grin across lower porcelain mask
    const tx = smileX;
    const ty = 1.98 + smileCurve + (isUpper ? 0.14 : -0.14) + (layer > 4 ? (isUpper ? 0.08 : -0.08) : 0);
    const tz = 0.56 - Math.pow((u - 0.5) * 2, 2) * 0.34;

    // Form 2: Grin yawns open into a gaping circular abyssal mouth ring
    const ringAng = u * Math.PI * 2;
    const mx = Math.cos(ringAng) * 0.88;
    const my = 2.75 + Math.sin(ringAng) * 0.92;
    const mz = 0.54;

    return {
      name: `ThousandGrinTooth_${i}`,
      isExteriorArmor: true,
      geoKind: layer < 5 ? 'pointedKneeSpire' : 'armorPlateTapered',
      matKey: layer < 5 ? 'ivoryWhiteClearcoat' : 'crimsonClearcoat',
      baseScale: layer < 5 ? [0.18, 0.36, 0.18] : [0.24, 0.24, 0.28],
      truckPos: [tx, ty, tz],
      truckRot: [0, 0, isUpper ? Math.PI : 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0, 0, ringAng + Math.PI * 0.5],
      window: [0.24, 0.88],
      hingeArc: [smileX * 0.2, isUpper ? 0.28 : -0.28, 0.22],
      limbBinding: 'torso',
    };
  });

  // GROUP 4: six_wheels (360) — Weeping Pitch-Black & Blood-Red Tear Tendrils dripping downward
  col.padGroupToQuota('six_wheels', (i, needed) => {
    const streamIdx = i % 12;
    const su = Math.floor(i / 12) / Math.max(1, Math.floor(needed / 12) - 1);
    const side = (streamIdx < 6 ? -1 : 1) as -1 | 1;
    const spread = ((streamIdx % 6) - 2.5) * 0.26;
    const tx = side * 0.54 + spread * 0.55;
    const ty = Math.max(0.14, 2.95 - su * 2.78);
    const tz = 0.44 + Math.sin(su * Math.PI * 3 + streamIdx) * 0.12;

    const ang = (streamIdx / 12) * Math.PI * 2;
    const mx = Math.cos(ang) * (1.25 + su * 1.15);
    const my = 2.82 + Math.sin(ang) * (1.25 + su * 1.15);
    const mz = 0.22 - su * 0.42;

    return {
      name: `ThousandTear_${i}`,
      isExteriorArmor: true,
      geoKind: 'hydraulicInnerRod',
      matKey: i % 3 === 0 ? 'crimsonClearcoat' : 'carbonStealth',
      baseScale: [0.18, 0.44, 0.18],
      truckPos: [tx, ty, tz],
      truckRot: [0, 0, Math.sin(su * 4) * 0.15],
      mechaPos: [mx, Math.max(0.18, my), mz],
      mechaRot: [0, 0, ang + Math.PI * 0.5],
      window: [0.30, 0.94],
      hingeArc: [Math.cos(ang) * 0.3, Math.sin(ang) * 0.3, -0.18],
      limbBinding: 'torso',
    };
  });

  // GROUP 5: chassis_legs_wings (580) — Pitch-Black Tattered Shroud & Withered Shadow Frame
  col.padGroupToQuota('chassis_legs_wings', (i, needed) => {
    const rib = i % 16;
    const su = Math.floor(i / 16) / Math.max(1, Math.floor(needed / 16) - 1);
    const ang = (rib / 16) * Math.PI * 2;
    const r = 0.65 + su * 0.72;
    const tx = Math.cos(ang) * r;
    const ty = Math.max(0.14, 2.25 - su * 2.12);
    const tz = -0.35 + Math.sin(ang) * r * 0.65;

    const mx = Math.cos(ang) * (0.92 + su * 0.95);
    const my = Math.max(0.14, 2.15 - su * 2.02);
    const mz = -0.52 + Math.sin(ang) * (0.75 + su * 0.55);

    return {
      name: `ThousandShroud_${i}`,
      isExteriorArmor: true,
      geoKind: 'armorWingFin',
      matKey: i % 8 === 0 ? 'darkGunmetal' : 'carbonStealth',
      baseScale: [0.38, 0.52, 0.28],
      truckPos: [tx, ty, tz],
      truckRot: [0.12, ang, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.22, ang, 0.15],
      window: [0.14, 0.78],
      hingeArc: [Math.cos(ang) * 0.22, -0.18, -0.22],
      limbBinding: 'torso',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Central Abyssal Dominating Giant Eye Core
  col.padGroupToQuota('commander_head_weapons', (i, needed) => {
    const u = i / Math.max(1, needed - 1);
    const phi = u * Math.PI * 2;
    const ring = i % 5;
    const r = i === 0 ? 0 : 0.14 + ring * 0.11;
    const tx = Math.cos(phi) * r;
    const ty = 3.05 + Math.sin(phi) * r;
    const tz = 0.54 + (ring === 0 ? 0.16 : 0.04);

    const mx = Math.cos(phi) * r * 1.45;
    const my = 2.82 + Math.sin(phi) * r * 1.45;
    const mz = 0.68 + (ring === 0 ? 0.18 : 0.02);

    return {
      name: i === 0 ? 'ThousandMaskCore_0' : `ThousandEye_Core_${i}`,
      isExteriorArmor: true,
      geoKind: i === 0 ? 'helmetDome' : 'ocularIrisRing',
      matKey: i === 0 || ring === 0
        ? 'carbonStealth'
        : ring === 1 && i < 24
          ? 'crimsonOptic'
          : ring <= 2
            ? 'crimsonClearcoat'
            : 'ivoryWhiteClearcoat',
      baseScale: i === 0 ? [0.76, 0.76, 0.68] : [0.28, 0.28, 0.24],
      truckPos: [tx, ty, tz],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [Math.PI * 0.5, 0, 0],
      window: [0.70, 0.99],
      hingeArc: [0, 0.24, 0.26],
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 4. h_puppet_marionette — 🪡 断颈提线偶 · The Broken-Neck Marionette
//    Form 1: Floating 5.2m rusted iron gallows control-cross + 14 crimson strings suspending a
//            gaunt cracked-porcelain doll whose neck is snapped 85° sideways, hovering 15cm off floor!
//    Form 2: Control cross shatters into jagged flying cross-blades as snapped-neck doll lunges forward with scissor claws!
// ============================================================================
function buildPuppetMarionette2480(): FullForgePartBlueprint[] {
  const col = createCollector();

  // GROUP 1: windshield_matrix (360) — Floating 5.2m Rusted Iron & Charred Bone Marionette Control Cross
  col.padGroupToQuota('windshield_matrix', (i, needed) => {
    const isMainBeam = i < needed / 2;
    const u = (isMainBeam ? i : i - Math.floor(needed / 2)) / Math.max(1, Math.floor(needed / 2) - 1);
    const span = (u - 0.5) * 3.4;

    // Form 1: Hovering overhead cruciform puppet master control-bar at y=4.95
    const tx = isMainBeam ? span : 0;
    const ty = 4.92 + ((i % 3) - 1) * 0.05;
    const tz = isMainBeam ? 0 : span * 0.72;

    // Form 2: Shatters into a towering jagged halo of flying gallows cross-blades behind the lunging doll!
    const ang = (i / needed) * Math.PI * 2;
    const mx = Math.cos(ang) * 2.05;
    const my = 3.15 + Math.sin(ang) * 1.85;
    const mz = -1.15;

    return {
      name: `MarionetteCross_${i}`,
      isExteriorArmor: true,
      geoKind: i % 5 === 0 ? 'pointedKneeSpire' : 'chassisRailBeam',
      matKey: i % 4 === 0 ? 'hydraulicBrass' : i % 7 === 0 ? 'crimsonClearcoat' : 'darkGunmetal',
      baseScale: [0.34, 0.30, 0.44],
      truckPos: [tx, ty, tz],
      truckRot: [0, isMainBeam ? Math.PI * 0.5 : 0, 0],
      mechaPos: [mx, Math.max(0.55, my), mz],
      mechaRot: [0, 0, ang],
      window: [0.14, 0.78],
      hingeArc: [Math.cos(ang) * 0.36, 0.28, -0.32],
      limbBinding: 'torso',
    };
  });

  // GROUP 2: grille_abdomen (420) — Gaunt Cracked-Porcelain Ball-Jointed Doll Torso
  col.padGroupToQuota('grille_abdomen', (i, needed) => {
    const u = i / Math.max(1, needed - 1);
    const phi = ((i % 12) / 11) * Math.PI * 2;
    const waistPinch = 0.22 + Math.abs(u - 0.45) * 0.36;

    // Form 1: Limp swaying gaunt porcelain doll torso hanging at y=1.85..3.55
    const tx = Math.cos(phi) * waistPinch;
    const ty = 1.88 + u * 1.68;
    const tz = Math.sin(phi) * waistPinch * 0.72;

    // Form 2: Hunched forward predatory stalker posture!
    const mx = Math.cos(phi) * (waistPinch * 1.12);
    const my = 1.82 + u * 1.62;
    const mz = 0.15 + u * 0.58 + Math.sin(phi) * waistPinch * 0.72;

    return {
      name: `MarionetteTorso_${i}`,
      isExteriorArmor: true,
      geoKind: i % 9 === 0 ? 'planetaryGear' : 'armorPlateTapered',
      matKey: i % 6 === 0 ? 'carbonStealth' : i % 11 === 0 ? 'crimsonClearcoat' : 'ivoryWhiteClearcoat',
      baseScale: [0.34, 0.38, 0.34],
      truckPos: [tx, ty, tz],
      truckRot: [0.08, phi, 0.06],
      mechaPos: [mx, my, mz],
      mechaRot: [0.42, phi, 0],
      window: [0.18, 0.80],
      hingeArc: [Math.cos(phi) * 0.18, 0.22, 0.24],
      limbBinding: 'torso',
    };
  });

  // GROUP 3: smokestack_shoulders (480) — Hyper-Elongated Ball-Jointed Marionette Arms & Needle Scissor Fingers
  col.padGroupToQuota('smokestack_shoulders', (i, needed) => {
    const isLeft = i < needed / 2;
    const side = (isLeft ? -1 : 1) as -1 | 1;
    const localIdx = isLeft ? i : i - Math.floor(needed / 2);
    const u = localIdx / Math.max(1, Math.floor(needed / 2) - 1);
    const isHand = u > 0.78;
    const fingerId = localIdx % 5;

    // Form 1: Awkwardly suspended doll arms (left elbow yanked high, right arm dangling limp!)
    const tx = side * (0.56 + u * 0.74 + (isHand ? (fingerId - 2) * 0.08 : 0));
    const ty = isLeft
      ? 3.38 - Math.abs(u - 0.42) * 1.15 // Left arm yanked sharply at elbow!
      : 3.38 - u * 1.98; // Right arm hanging dead-limp!
    const tz = 0.12 + u * 0.52;

    // Form 2: Both needle-clawed scissor arms lunging straight toward viewer!
    const mx = side * (0.72 + u * 0.48 + (isHand ? (fingerId - 2) * 0.11 : 0));
    const my = 3.25 - u * 0.72;
    const mz = 0.35 + u * 1.95;

    return {
      name: `MarionetteArm_${isLeft ? 'L' : 'R'}_${i}`,
      isExteriorArmor: true,
      geoKind: isHand ? 'energonBlade' : localIdx % 8 === 0 ? 'helmetDome' : 'hydraulicInnerRod',
      matKey: isHand
        ? 'crimsonClearcoat'
        : localIdx % 8 === 0
          ? 'carbonStealth'
          : 'ivoryWhiteClearcoat',
      baseScale: isHand ? [0.16, 0.56, 0.16] : [0.26, 0.48, 0.26],
      truckPos: [tx, ty, tz],
      truckRot: [isLeft ? -0.45 : 0.22, 0, side * 0.28],
      mechaPos: [mx, my, mz],
      mechaRot: [Math.PI * 0.44, 0, side * -0.15],
      window: [0.24, 0.88],
      hingeArc: [side * 0.28, 0.32, 0.38],
      limbBinding: isLeft ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 4: six_wheels (360) — 14 Taut Crimson-Stained Steel Puppet Strings descending from Control Cross
  col.padGroupToQuota('six_wheels', (i, needed) => {
    const strIdx = i % 14;
    const su = Math.floor(i / 14) / Math.max(1, Math.floor(needed / 14) - 1);
    const anchors: [number, number, number][] = [
      [-1.3, 4.9, 0], [-0.9, 4.9, 0.2], [-0.5, 4.9, 0], [-0.2, 4.9, 0.3],
      [0.0, 4.9, 0.1], [0.2, 4.9, 0.3], [0.5, 4.9, 0], [0.9, 4.9, 0.2], [1.3, 4.9, 0],
      [-0.7, 4.9, -0.5], [0.7, 4.9, -0.5], [-0.3, 4.9, 0.6], [0.3, 4.9, 0.6], [0.0, 4.9, -0.8],
    ];
    const top = anchors[strIdx];
    const tx = top[0] * (1 - su * 0.28);
    const ty = top[1] - su * (strIdx % 3 === 0 ? 3.55 : 2.25);
    const tz = top[2] * (1 - su * 0.25);

    // Form 2: Snapped blood strings whipping wildly outward
    const ang = (strIdx / 14) * Math.PI * 2;
    const mx = Math.cos(ang) * (0.65 + su * 1.65);
    const my = 3.25 + Math.sin(su * Math.PI) * 1.15 - su * 0.85;
    const mz = -0.35 - su * 0.85;

    return {
      name: `MarionetteString_${strIdx}_${i}`,
      isExteriorArmor: true,
      geoKind: 'hydraulicInnerRod',
      matKey: strIdx % 2 === 0 ? 'crimsonClearcoat' : 'brushedTitanium',
      baseScale: [0.14, 0.46, 0.14],
      truckPos: [tx, Math.max(0.45, ty), tz],
      truckRot: [0, 0, top[0] * 0.08],
      mechaPos: [mx, Math.max(0.35, my), mz],
      mechaRot: [0.45, ang, 0.65],
      window: [0.28, 0.94],
      hingeArc: [Math.cos(ang) * 0.3, 0.26, -0.25],
      limbBinding: 'torso',
    };
  });

  // GROUP 5: chassis_legs_wings (580) — Limp Pigeon-Toed Dangling Porcelain Doll Legs Hovering 15cm above Floor
  col.padGroupToQuota('chassis_legs_wings', (i, needed) => {
    const isLeft = i < needed / 2;
    const side = (isLeft ? -1 : 1) as -1 | 1;
    const localIdx = isLeft ? i : i - Math.floor(needed / 2);
    const u = localIdx / Math.max(1, Math.floor(needed / 2) - 1);
    const isFoot = u > 0.86;

    // Form 1: Limp hovering legs dangling 18cm off the floor, ankles twisted unnaturally inward!
    const tx = side * (0.34 - Math.sin(u * Math.PI) * 0.12 + (isLeft ? 0.08 : -0.05));
    const ty = 1.92 - u * 1.68; // Hovering off ground!
    const tz = Math.sin(u * Math.PI) * 0.24 + (isFoot ? 0.16 : 0);

    // Form 2: Wide crouched predatory pounce stance
    const mx = side * (0.48 + u * 0.34);
    const my = Math.max(0.16, 1.85 - u * 1.68);
    const mz = -0.15 - Math.sin(u * Math.PI) * 0.45 + (isFoot ? 0.34 : 0);

    return {
      name: `MarionetteLeg_${isLeft ? 'L' : 'R'}_${i}`,
      isExteriorArmor: true,
      geoKind: isFoot ? 'clawToeSegment' : localIdx % 9 === 0 ? 'helmetDome' : 'armorPlateShin',
      matKey: localIdx % 9 === 0 ? 'carbonStealth' : isFoot ? 'crimsonClearcoat' : 'ivoryWhiteClearcoat',
      baseScale: isFoot ? [0.24, 0.34, 0.42] : [0.28, 0.48, 0.28],
      truckPos: [tx, Math.max(0.18, ty), tz],
      truckRot: [isFoot ? 0.82 : 0.14, side * -0.45, side * -0.16],
      mechaPos: [mx, my, mz],
      mechaRot: [u < 0.5 ? -0.42 : 0.48, 0, side * 0.12],
      window: [0.16, 0.78],
      hingeArc: [side * 0.22, 0.24, 0.14],
      limbBinding: isLeft ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 6: commander_head_weapons (280) — 85° Snapped-Neck Cracked Porcelain Doll Head with Hollow Eyes & Blood Smile
  col.padGroupToQuota('commander_head_weapons', (i, needed) => {
    const isEye = i >= 1 && i <= 24;
    const isSmile = i >= 25 && i < 82;
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    let tx = 0.24, ty = 3.84, tz = 0.16;
    let mx = 0, my = 3.92, mz = 0.86;

    if (i === 0) {
      tx = 0.24; ty = 3.86; tz = 0.16;
      mx = 0; my = 3.92; mz = 0.88;
    } else if (isEye) {
      // Deep hollow black button-eyes with tiny glowing blood-red pinprick centers!
      const isPupil = i === 1 || i === 2;
      const eAng = ((i - 1) / 24) * Math.PI * 2;
      const eRad = isPupil ? 0.0 : 0.085;
      tx = 0.34 + Math.sin(eAng) * eRad;
      ty = 3.88 + side * 0.21 + Math.cos(eAng) * eRad; // Rotated 85° sideways!
      tz = isPupil ? 0.62 : 0.56;
      mx = side * 0.22 + Math.cos(eAng) * eRad;
      my = 3.98 + Math.sin(eAng) * eRad;
      mz = isPupil ? 1.32 : 1.26;
    } else if (isSmile) {
      // Wide painted crimson horror grin curving across cracked porcelain cheek!
      const su = (i - 25) / 56;
      tx = 0.06 + Math.pow((su - 0.5) * 2, 2) * 0.16;
      ty = 3.86 + (su - 0.5) * 0.58;
      tz = 0.56;
      mx = (su - 0.5) * 0.60;
      my = 3.66 + Math.pow((su - 0.5) * 2, 2) * 0.18;
      mz = 1.24;
    } else {
      // Smooth Fibonacci porcelain doll cranium with dark jagged hairline crack
      const cu = (i - 82) / Math.max(1, needed - 83);
      const yU = 1 - 2 * ((cu + 0.005) % 1);
      const rad = Math.sqrt(Math.max(0, 1 - yU * yU));
      const phi = i * 2.3999632;
      tx = 0.24 + Math.cos(phi) * rad * 0.42;
      ty = 3.86 + yU * 0.48;
      tz = 0.16 + Math.sin(phi) * rad * 0.40;
      mx = Math.cos(phi) * rad * 0.42;
      my = 3.92 + yU * 0.48;
      mz = 0.88 + Math.sin(phi) * rad * 0.40;
    }

    return {
      name: i === 0 ? 'MarionetteDollSkull_0' : `MarionetteDollSkull_${i}`,
      isExteriorArmor: true,
      geoKind: i === 0 ? 'helmetDome' : isEye ? 'ocularIrisRing' : isSmile ? 'pointedKneeSpire' : 'battlemaskPlate',
      matKey: (i === 1 || i === 2)
        ? 'crimsonOptic'
        : isEye
          ? 'carbonStealth'
          : isSmile
            ? 'crimsonClearcoat'
            : i % 13 === 0
              ? 'carbonStealth'
              : 'ivoryWhiteClearcoat',
      baseScale:
        i === 0
          ? [0.96, 1.06, 0.94]
          : i === 1 || i === 2
            ? [0.22, 0.22, 0.22]
            : isEye
              ? [0.34, 0.34, 0.26]
              : isSmile
                ? [0.22, 0.30, 0.22]
                : [0.28, 0.28, 0.28],
      truckPos: [tx, ty, tz],
      truckRot: [0.12, 0, -1.46], // 85° SNAPPED NECK!
      mechaPos: [mx, my, mz],
      mechaRot: [0.18, 0, Math.PI], // 180° twisted upside-down during pounce!
      window: [0.70, 0.99],
      hingeArc: [0.24, 0.26, 0.32],
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 5. h_grave_centipede — 🦴 人骨百足 · The Ossuary Spine-Crawler
//    Form 1: 5.5m arched human spine-centipede with 16 pairs (32!) of pale skeletal human arms &
//            clawing hands scrambling along its flanks, topped by a 4-way splitting weeping skull!
//    Form 2: Rears upright into a 5.2m Ossuary Totem Pillar with all 32 human arms fanning in a dark halo!
// ============================================================================
function buildGraveCentipede2480(): FullForgePartBlueprint[] {
  const col = createCollector();

  // GROUP 1: windshield_matrix (360) — 16 Giant Bleached Human Spine Vertebrae arched 5.5m <-> 5.2m Upright Bone Tower
  col.padGroupToQuota('windshield_matrix', (i, needed) => {
    const segIdx = i % 16;
    const su = segIdx / 15; // 0=front/top -> 1=rear/base
    const ringAng = (Math.floor(i / 16) / Math.max(1, Math.floor(needed / 16) - 1)) * Math.PI * 2;
    const r = 0.42 - Math.abs(su - 0.35) * 0.14;

    // Form 1: Cobra-reared front spine arching into creeping ossuary centipede back!
    const tx = Math.cos(ringAng) * r + Math.sin(su * Math.PI * 2) * 0.22;
    const ty = (su < 0.35 ? 2.55 - su * 3.8 : 1.22 - (su - 0.35) * 0.75) + Math.sin(ringAng) * r * 0.72;
    const tz = 1.65 - su * 4.25;

    // Form 2: Towering 5.0m vertical spine pillar of stacked human vertebrae!
    const mx = Math.cos(ringAng) * (r * 1.15);
    const my = 4.35 - su * 4.05;
    const mz = Math.sin(ringAng) * (r * 0.95);

    return {
      name: `GraveCentiSpine_${segIdx}_${i}`,
      isExteriorArmor: true,
      geoKind: i % 4 === 0 ? 'pointedKneeSpire' : 'armorPlateTapered',
      matKey: i % 5 === 0 ? 'darkGunmetal' : i % 9 === 0 ? 'crimsonClearcoat' : 'ivoryWhiteClearcoat',
      baseScale: [0.36, 0.34, 0.38],
      truckPos: [tx, Math.max(0.22, ty), tz],
      truckRot: [su < 0.35 ? 0.52 : 0.08, ringAng * 0.3, 0],
      mechaPos: [mx, Math.max(0.24, my), mz],
      mechaRot: [0, ringAng, 0],
      window: [0.14, 0.76],
      hingeArc: [Math.cos(ringAng) * 0.24, 0.32, 0.16],
      limbBinding: 'torso',
    };
  });

  // GROUP 2: grille_abdomen (420) — Ossuary Rib-Plating & Dark Blood Marrow Seams along Spine
  col.padGroupToQuota('grille_abdomen', (i, needed) => {
    const segIdx = i % 16;
    const su = segIdx / 15;
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const ribArc = ((Math.floor(i / 16) % 8) / 7) * Math.PI * 0.75;

    const baseY1 = su < 0.35 ? 2.55 - su * 3.8 : 1.22 - (su - 0.35) * 0.75;
    const tx = side * (0.36 + Math.sin(ribArc) * 0.46);
    const ty = Math.max(0.18, baseY1 - Math.cos(ribArc) * 0.26);
    const tz = 1.65 - su * 4.25;

    const mx = side * (0.44 + Math.sin(ribArc) * 0.52);
    const my = Math.max(0.26, 4.35 - su * 4.05);
    const mz = Math.cos(ribArc) * 0.42;

    return {
      name: `GraveCentiSpine_${segIdx + 16}_${i}`,
      isExteriorArmor: true,
      geoKind: 'armorPlateShin',
      matKey: i % 3 === 0 ? 'crimsonClearcoat' : i % 5 === 0 ? 'carbonStealth' : 'ivoryWhiteClearcoat',
      baseScale: [0.30, 0.32, 0.34],
      truckPos: [tx, ty, tz],
      truckRot: [0, side * 0.4, side * 0.65],
      mechaPos: [mx, my, mz],
      mechaRot: [0, side * 0.3, side * 0.52],
      window: [0.18, 0.80],
      hingeArc: [side * 0.28, 0.24, 0.14],
      limbBinding: 'torso',
    };
  });

  // GROUP 3: smokestack_shoulders (480) — 16 PAIRS (32 TOTAL!) of Pale Skeletal Human Arms & Clawing Hands!
  col.padGroupToQuota('smokestack_shoulders', (i, needed) => {
    const armIdx = i % 32;
    const pairIdx = Math.floor(armIdx / 2); // 0..15 along spine
    const side = (armIdx % 2 === 0 ? -1 : 1) as -1 | 1;
    const su = pairIdx / 15;
    const localIdx = Math.floor(i / 32);
    const totalPerArm = Math.max(1, Math.floor(needed / 32) - 1);
    const u = localIdx / totalPerArm; // 0=shoulder -> 1=clawed human fingers
    const isFingers = u > 0.72;

    // Form 1: 32 pale human arms scrambling sideways & forward along the arched spine!
    const spineY1 = su < 0.35 ? 2.50 - su * 3.7 : 1.20 - (su - 0.35) * 0.72;
    const spineZ1 = 1.62 - su * 4.18;
    const tx = side * (0.48 + u * 1.38);
    const ty = Math.max(0.14, spineY1 - u * (su < 0.35 ? 0.35 : 0.82) + Math.sin(u * Math.PI) * 0.24);
    const tz = spineZ1 + (su < 0.35 ? u * 0.65 : Math.sin(pairIdx) * 0.15);

    // Form 2: Thousand-Armed Bone Deity Halo — all 32 human arms fanning radially outward clawing at viewer!
    const haloAng = (pairIdx / 15 - 0.5) * Math.PI * 1.15;
    const mx = side * (0.52 + Math.cos(haloAng * 0.65) * (0.35 + u * 1.65));
    const my = Math.max(0.32, 4.25 - su * 3.65 + Math.sin(haloAng) * u * 0.55);
    const mz = 0.15 + u * 0.92;

    return {
      name: `GraveCentiArm_${pairIdx}_${i}`,
      isExteriorArmor: true,
      geoKind: isFingers ? 'pointedKneeSpire' : 'hydraulicInnerRod',
      matKey: isFingers && u > 0.86 ? 'crimsonClearcoat' : 'ivoryWhiteClearcoat',
      baseScale: isFingers ? [0.16, 0.42, 0.16] : [0.24, 0.46, 0.24],
      truckPos: [tx, ty, tz],
      truckRot: [0.35, side * -0.25, side * (0.85 - u * 0.55)],
      mechaPos: [mx, my, mz],
      mechaRot: [0.42, side * -0.18, side * (1.15 - su * 0.5)],
      window: [0.24, 0.90],
      hingeArc: [side * 0.38, 0.24, 0.28],
      limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 4: six_wheels (360) — 4-Way Splitting Skull Mandibles & Hanging Blood Tongue
  col.padGroupToQuota('six_wheels', (i, needed) => {
    const petal = i % 4; // 0=TL, 1=TR, 2=BL, 3=BR
    const sx = petal % 2 === 0 ? -1 : 1;
    const sy = petal < 2 ? 1 : -1;
    const isTongue = i >= needed - 60;
    const u = isTongue
      ? (i - (needed - 60)) / 59
      : Math.floor(i / 4) / Math.max(1, Math.floor((needed - 60) / 4) - 1);

    // Form 1: 4-way split skull jaws framing screaming crimson maw at (0, 2.55, +1.85)
    const tx = isTongue ? Math.sin(u * Math.PI * 2) * 0.10 : sx * (0.28 + u * 0.52);
    const ty = isTongue ? 2.42 - u * 1.15 : 2.55 + sy * (0.24 + u * 0.44);
    const tz = isTongue ? 1.98 + Math.sin(u * Math.PI) * 0.28 : 1.78 + u * 0.65;

    // Form 2: Bloomed bone flower jaws at apex of 5.0m skull pillar!
    const mx = isTongue ? Math.sin(u * Math.PI * 2) * 0.12 : sx * (0.38 + u * 0.78);
    const my = isTongue ? 4.42 - u * 1.45 : 4.55 + sy * (0.30 + u * 0.62);
    const mz = isTongue ? 0.65 + u * 0.42 : 0.45 + u * 0.72;

    return {
      name: `GraveCentiMandible_${petal}_${i}`,
      isExteriorArmor: true,
      geoKind: isTongue ? 'hydraulicOuterBarrel' : 'pointedKneeSpire',
      matKey: isTongue ? 'crimsonClearcoat' : u > 0.75 ? 'crimsonClearcoat' : 'ivoryWhiteClearcoat',
      baseScale: isTongue ? [0.22, 0.38, 0.22] : [0.22, 0.46, 0.22],
      truckPos: [tx, ty, tz],
      truckRot: [sy * -0.45, sx * 0.35, sx * sy * 0.42],
      mechaPos: [mx, my, mz],
      mechaRot: [sy * -0.68, sx * 0.55, sx * sy * 0.58],
      window: [0.30, 0.94],
      hingeArc: [sx * 0.32, sy * 0.32, 0.32],
      limbBinding: 'head',
    };
  });

  // GROUP 5: chassis_legs_wings (580) — Coiled Ossuary Base, Bone Shards & Rusted Crypt Chains
  col.padGroupToQuota('chassis_legs_wings', (i, needed) => {
    const u = i / Math.max(1, needed - 1);
    const ang = u * Math.PI * 6;
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    // Form 1: Rear ossuary tail anchor & dragging crypt chains
    const tx = side * (0.45 + (i % 5) * 0.18);
    const ty = Math.max(0.14, 0.62 - u * 0.44);
    const tz = -1.25 - u * 1.55;

    // Form 2: Coiled skeletal mound pedestal anchoring the 5.2m spine pillar
    const rad = 0.52 + u * 1.25;
    const mx = Math.cos(ang) * rad;
    const my = Math.max(0.14, 0.92 - u * 0.76);
    const mz = Math.sin(ang) * rad;

    return {
      name: `GraveCentiBase_${i}`,
      isExteriorArmor: true,
      geoKind: i % 4 === 0 ? 'clawToeSegment' : 'armorPlateShin',
      matKey: i % 4 === 0 ? 'carbonStealth' : i % 7 === 0 ? 'hydraulicBrass' : 'ivoryWhiteClearcoat',
      baseScale: [0.34, 0.38, 0.36],
      truckPos: [tx, ty, tz],
      truckRot: [0.22, ang * 0.2, side * 0.35],
      mechaPos: [mx, my, mz],
      mechaRot: [0.18, ang, 0.25],
      window: [0.16, 0.78],
      hingeArc: [Math.cos(ang) * 0.25, 0.16, 0.18],
      limbBinding: side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Weeping Hollow-Socket Pale Giant Skull Apex
  col.padGroupToQuota('commander_head_weapons', (i, needed) => {
    const isEye = i >= 1 && i <= 14;
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    let tx = 0, ty = 2.68, tz = 1.72;
    let mx = 0, my = 4.68, mz = 0.22;

    if (i === 0) {
      tx = 0; ty = 2.68; tz = 1.72;
      mx = 0; my = 4.68; mz = 0.22;
    } else if (isEye) {
      const eAng = ((i - 1) / 14) * Math.PI * 2;
      tx = side * 0.26 + Math.cos(eAng) * 0.07;
      ty = 2.74 + Math.sin(eAng) * 0.07;
      tz = 2.08;
      mx = side * 0.28 + Math.cos(eAng) * 0.07;
      my = 4.76 + Math.sin(eAng) * 0.07;
      mz = 0.58;
    } else {
      const cu = (i - 15) / Math.max(1, needed - 16);
      const phi = cu * Math.PI * 2;
      const theta = ((i % 7) / 6) * Math.PI;
      tx = Math.sin(theta) * Math.cos(phi) * 0.48;
      ty = 2.68 + Math.cos(theta) * 0.52;
      tz = 1.72 + Math.sin(theta) * Math.sin(phi) * 0.44;
      mx = Math.sin(theta) * Math.cos(phi) * 0.50;
      my = 4.68 + Math.cos(theta) * 0.54;
      mz = 0.22 + Math.sin(theta) * Math.sin(phi) * 0.46;
    }

    return {
      name: i === 0 ? 'GraveCentipedeSkull_0' : `GraveCentipedeSkull_${i}`,
      isExteriorArmor: true,
      geoKind: i === 0 ? 'helmetDome' : isEye ? 'ocularIrisRing' : 'battlemaskPlate',
      matKey: (i === 1 || i === 2)
        ? 'crimsonOptic'
        : isEye
          ? 'carbonStealth'
          : i % 10 === 0
            ? 'crimsonClearcoat'
            : 'ivoryWhiteClearcoat',
      baseScale: i === 0 ? [1.08, 1.16, 1.04] : isEye ? [0.26, 0.26, 0.26] : [0.36, 0.36, 0.36],
      truckPos: [tx, ty, tz],
      truckRot: [0.16, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.10, 0, 0],
      window: [0.70, 0.99],
      hingeArc: [side * 0.14, 0.28, 0.22],
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

export function buildNightmareHorror2480Blueprints(id: NightmareHorrorId): FullForgePartBlueprint[] {
  switch (id) {
    case 'h_spider_bridge':
      return buildSpiderBridge2480();
    case 'h_ribcage_maw':
      return buildRibcageMaw2480();
    case 'h_thousand_stare':
      return buildThousandStare2480();
    case 'h_puppet_marionette':
      return buildPuppetMarionette2480();
    case 'h_grave_centipede':
      return buildGraveCentipede2480();
  }
}
