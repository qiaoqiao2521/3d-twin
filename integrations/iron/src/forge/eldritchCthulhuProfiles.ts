/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PartKinematicsSpec, SignatureGroupMeta } from './forgeKinematics';
import { type EldritchCthulhuId, isEldritchCthulhuCharacter } from './eldritchCthulhuBlueprints';
import {
  uncannyDetentAngle,
  uncannyHeartbeat,
  uncannySaccade,
  uncannyTenseBreath,
} from './anomalyRegistry';

export const ELDRITCH_CTHULHU_SIGNATURE_GROUPS: Record<EldritchCthulhuId, SignatureGroupMeta[]> = {
  c_cthulhu: [
    { id: 'windshield_matrix', shortLabel: '章首巨颅·拉莱耶环', mappingTitle: '沉没翡翠非欧石碑顶 → 脊纹章鱼巨颅与拉莱耶符文圣环 (360件)' },
    { id: 'grille_abdomen', shortLabel: '深渊盘蛇巨躯', mappingTitle: '拉莱耶阶梯祭坛基座 → 巨腹海神躯壳与盘卷深渊海蛇尾 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '8.2米蝠龙骨翼', mappingTitle: '石碑双侧石像鬼扶壁 → 8.2米破损蝠龙翼骨与尖刺支臂 (480件)' },
    { id: 'six_wheels', shortLabel: '十二面须狂触手', mappingTitle: '缠绕石碑的沉睡石须 → 十二条翻涌波浪章鱼面须触腕 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '深渊腐翼膜幕', mappingTitle: '石碑外护深海青铜板 → 破烂革质蝠翼主翼膜与深渊尾羽 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '六目猩红邪眸', mappingTitle: '碑顶发光拉莱耶符眼 → 非对称六目猩红古神复眼冠 (280件)' },
  ],
  c_yog_sothoth: [
    { id: 'windshield_matrix', shortLabel: '全知母球奇点', mappingTitle: '银之匙门内虹彩漩涡 → 中央全知虹彩母球与黄金晶瞳 (360件)' },
    { id: 'grille_abdomen', shortLabel: '时空聚合泡群·上', mappingTitle: '门柱左翼秘银铭文柱 → 四枚浮游脉动虹彩全视子球 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '时空聚合泡群·中', mappingTitle: '门柱右翼秘银铭文柱 → 四枚外扩非欧时空泡泡星体 (480件)' },
    { id: 'six_wheels', shortLabel: '三重黄铜星盘环', mappingTitle: '银之匙门心钥匙光环 → 三重歪斜差速进动秘仪黄铜星盘 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '时空聚合泡群·下', mappingTitle: '时空门拱顶雕纹底座 → 底层四枚聚合维度泡与光晕 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '千眼虚空突触', mappingTitle: '门心全视之瞳奇点 → 贯穿十三星球的虚空神经突触桥 (280件)' },
  ],
  c_hastur: [
    { id: 'windshield_matrix', shortLabel: '无面兜帽·九尖王冠', mappingTitle: '卡尔克萨鎏金圣匣核 → 深邃无面黑洞兜帽与九尖黄金王冠 (360件)' },
    { id: 'grille_abdomen', shortLabel: '内层残破黄袍带', mappingTitle: '圣座内垂黄金帷幔 → 四幅螺旋飘荡残破黄衣圣绸 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '中层狂舞黄衣幕', mappingTitle: '圣座中层鎏金羽幔 → 五幅逆重力狂风翻飞黄袍长带 (480件)' },
    { id: 'six_wheels', shortLabel: '6.6米黄印光轮', mappingTitle: '浮空三旋黄印圣徽 → 背后6.6米巨大缓旋卡尔克萨黄印光环 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '外层旋风破帛裙', mappingTitle: '圣匣底部叠褶暗金座 → 五幅宽阔旋风破帛黄金长裙尾 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '袍下暗影六触须', mappingTitle: '圣匣中央幽蓝空洞瞳 → 无面空洞蓝瞳与六条袍底暗影长须 (280件)' },
  ],
  c_azathoth: [
    { id: 'windshield_matrix', shortLabel: '沸腾核爆混沌心', mappingTitle: '黑洞视界压缩胎卵 → 沸腾非对称核爆原初混沌核心 (360件)' },
    { id: 'grille_abdomen', shortLabel: '四向裂齿吞界巨口', mappingTitle: '视界胎卵暗红裂隙甲 → 四张环绕核心的骨齿锯刃宇宙巨口 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '八条高频狂鞭触须', mappingTitle: '胎卵外围黑洞吸积环 → 前八条三维狂乱抽打猩红电浆触须 (480件)' },
    { id: 'six_wheels', shortLabel: '六体绕轨吹笛外神', mappingTitle: '六根静默浮空骨笛塔 → 六体绕轨环飞吹奏疯乐的无形外神 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '后八条撕空暗影须', mappingTitle: '外层坍缩吸积尘埃环 → 后八条8米狂舞撕裂星空的混沌巨须 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '盲目痴愚耀斑核', mappingTitle: '胎卵前端猩红视界眼 → 盲目痴愚原初奇点与十四向核爆棘刺 (280件)' },
  ],
  c_nyarlathotep: [
    { id: 'windshield_matrix', shortLabel: '4.2米血红巨舌心', mappingTitle: '黑法老黑曜石金字塔尖 → 4.2米无头穹顶血红巨舌主干 (360件)' },
    { id: 'grille_abdomen', shortLabel: '血舌锯齿鎏金脊', mappingTitle: '石棺外层猩红裂隙甲 → 血红巨舌锯齿骨脊与动脉节环 (420件)' },
    { id: 'smokestack_shoulders', shortLabel: '四翼黑金镰刀触须', mappingTitle: '法老石棺鎏金侧翼板 → 四条7.2米弯弧黑金镰刀狂触臂 (480件)' },
    { id: 'six_wheels', shortLabel: '三足反关节针腿骨', mappingTitle: '黑曜石浮空法老祭台 → 三向120°反关节细长诡异三足骨架 (360件)' },
    { id: 'chassis_legs_wings', shortLabel: '三足黑金伏行甲', mappingTitle: '石棺底盘暗金基座甲 → 三足伏行步态黑曜鎏金外装甲 (580件)' },
    { id: 'commander_head_weapons', shortLabel: '裂胸独眼·法老光环', mappingTitle: '石棺正面猩红法老印 → 无头裂胸猩红魔眼与黄金王名光环 (280件)' },
  ],
};

/**
 * Zero-GC static-monolith Lovecraftian uncanny idle choreography for BOTH Form 1 (truckBlend)
 * and Form 2 (mechaBlend) across all 5 Cthulhu Mythos entities.
 * Whole-body silhouette stays dead-still in place while internal anatomy performs
 * deeply unsettling cardiac pulses, stepped occult detents, saccadic gaze snaps, and irrational writhing.
 */
export function applyEldritchCthulhuPartLiveDynamicsInPlace(
  charId: string,
  spec: PartKinematicsSpec,
  _progress: number,
  truckBlend: number,
  mechaBlend: number,
  elapsedSec: number,
  io: { pos: [number, number, number]; rot: [number, number, number] }
): void {
  if (!isEldritchCthulhuCharacter(charId)) return;

  // Form 1 (truckBlend): Dead-still dormant eldritch relic — zero generic bobbing!
  // Instead, eerie internal double-beat tremor + hairline tectonic fissures pulsing inside the relic.
  if (truckBlend > 0.02) {
    const hb = uncannyHeartbeat(elapsedSec, 2.9, (spec.id % 5) * 0.14);
    const sacc = uncannySaccade(elapsedSec, 2.4, (spec.id % 7) + 1.1);
    const layerSign = spec.id % 2 === 0 ? 1 : -1;
    // Outward radial breathing shudder without lifting the whole monolith off its dead-still poise
    io.pos[0] += Math.sin(spec.id * 0.73) * (0.045 * hb + 0.018 * sacc) * truckBlend;
    io.pos[2] += Math.cos(spec.id * 0.73) * (0.045 * hb + 0.018 * sacc) * truckBlend;
    io.rot[1] += (hb * 0.065 * layerSign + sacc * 0.032) * truckBlend;
  }

  if (mechaBlend < 0.02) return;
  const mb = mechaBlend;
  const name = spec.name;

  // 1. c_cthulhu: Monolithic deep-sea idol stays dead-still while heart double-throbs,
  //    bat wings hold taut then tremor-unfurl, 12 facial tentacles writhe at irrational ratios,
  //    and the R'lyeh crown ratchets in 12-notch occult detents.
  if (charId === 'c_cthulhu') {
    if (name.startsWith('CthulhuBatWing_')) {
      const side = io.pos[0] < 0 ? -1 : 1;
      const span = Math.max(0, (Math.abs(io.pos[0]) - 0.75) / 3.4);
      const tense = uncannyTenseBreath(elapsedSec, 4.6, side * 0.18);
      const microTremor = Math.sin(elapsedSec * 19.5 + span * 6.0) * 0.03 * tense;
      io.pos[1] += (tense * 0.44 + microTremor) * span * mb;
      io.pos[2] += (tense * 0.36 - 0.16) * span * mb;
      io.rot[2] += side * tense * 0.19 * span * mb;
      return;
    }
    if (name.startsWith('CthulhuFaceTentacle_')) {
      const tId = spec.id % 12;
      const drop = Math.max(0, (4.65 - io.pos[1]) / 3.4);
      // Irrational-ratio polyrhythmic writhing + sudden cardiac shudder curl
      const freqA = 1.618 + (tId % 5) * 0.31;
      const freqB = 2.414 + (tId % 4) * 0.27;
      const shudder = uncannyHeartbeat(elapsedSec, 3.1, tId * 0.23);
      io.pos[0] +=
        (Math.sin(elapsedSec * freqA - drop * 3.8 + tId * 0.91) * 0.26 + shudder * 0.14 * (tId % 2 === 0 ? 1 : -1)) *
        drop *
        mb;
      io.pos[2] +=
        (Math.cos(elapsedSec * freqB - drop * 3.3 + tId * 1.13) * 0.24 + shudder * 0.11) *
        drop *
        mb;
      io.rot[2] += Math.sin(elapsedSec * freqA - drop * 2.6 + tId) * 0.18 * drop * mb;
      return;
    }
    if (name.startsWith('CthulhuRlyehCrown_')) {
      const ang = uncannyDetentAngle(elapsedSec, 1.85, Math.PI / 6, 4) * mb;
      const rx = io.pos[0];
      const ry = io.pos[1] - 5.85;
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      io.pos[0] = rx * c - ry * s;
      io.pos[1] = 5.85 + rx * s + ry * c;
      io.rot[2] += ang;
      return;
    }
    if (name.startsWith('CthulhuLeviathanCoil_') || name.startsWith('CthulhuMantleDome_')) {
      // Heavy dead-still deep-sea double heartbeat expansion (zero bouncy hover)
      const hb = uncannyHeartbeat(elapsedSec, 3.1, 0);
      const dx = io.pos[0];
      const dz = io.pos[2];
      io.pos[0] += dx * hb * 0.042 * mb;
      io.pos[2] += dz * hb * 0.042 * mb;
      return;
    }
    return;
  }

  // 2. c_yog_sothoth: Frozen impossible geometry — 13 spheres execute synchronized stop-motion phase snaps,
  //    3 brass astrolabe rings ratchet in golden-ratio detents, and the central eye performs sharp gaze saccades.
  if (charId === 'c_yog_sothoth') {
    if (name.startsWith('YogAstrolabeRing_')) {
      const rId = spec.id % 3;
      const dir = rId === 1 ? -1 : 1;
      const ang =
        uncannyDetentAngle(elapsedSec, 1.35 + rId * 0.52, (Math.PI / 5) * dir, rId === 2 ? 3 : 0) * mb;
      const rx = io.pos[0];
      const ry = io.pos[1] - 3.95;
      const rz = io.pos[2];
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      if (rId === 0) {
        io.pos[0] = rx * c - rz * s;
        io.pos[2] = rx * s + rz * c;
      } else {
        io.pos[0] = rx * c - ry * s;
        io.pos[1] = 3.95 + rx * s + ry * c;
      }
      io.rot[1] += ang;
      return;
    }
    if (name === 'YogOmniscientEye_0') {
      // Uncanny predator eye saccades: freezes dead-still staring, then snaps abruptly to a new angle
      const gx = uncannySaccade(elapsedSec, 1.55, 2.3);
      const gy = uncannySaccade(elapsedSec, 1.55, 7.1);
      io.rot[1] += gx * 0.42 * mb;
      io.rot[0] += gy * 0.28 * mb;
      return;
    }
    if (name.startsWith('YogGlobe_') || name.startsWith('YogVoidSynapse_')) {
      const gIdx = spec.id % 13;
      const snapX = uncannySaccade(elapsedSec, 2.15, gIdx * 1.37 + 0.5);
      const snapY = uncannySaccade(elapsedSec, 2.15, gIdx * 2.11 + 3.2);
      const breath = uncannyHeartbeat(elapsedSec, 3.4, gIdx * 0.19);
      io.pos[0] += (snapX * 0.19 + Math.sin(gIdx * 1.7) * breath * 0.11) * mb;
      io.pos[1] += (snapY * 0.17 + Math.cos(gIdx * 1.3) * breath * 0.09) * mb;
      io.pos[2] += snapX * snapY * 0.14 * mb;
      return;
    }
    return;
  }

  // 3. c_hastur: Terrifying motionless faceless hood + 14 tattered yellow ribbons undulating UPWARD
  //    in dead still air + 12-detent backward-ticking Yellow Sign + sudden jerking shadow tendrils.
  if (charId === 'c_hastur') {
    if (name.startsWith('HasturYellowSign_')) {
      // Ticks backward in 12 ritual clockwork detents with dead pauses between clicks
      const ang = -uncannyDetentAngle(elapsedSec, 1.45, Math.PI / 6, 0) * mb;
      const rx = io.pos[0];
      const ry = io.pos[1] - 4.45;
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      io.pos[0] = rx * c - ry * s;
      io.pos[1] = 4.45 + rx * s + ry * c;
      io.rot[2] += ang;
      return;
    }
    if (name.startsWith('HasturYellowRobe_')) {
      const rib = spec.id % 14;
      const drop = Math.max(0, (5.25 - io.pos[1]) / 4.8);
      // Reverse-gravity upward ripple (+drop instead of -drop!) in dead zero-wind air
      const upwardWave = Math.sin(elapsedSec * 1.45 + drop * 4.4 + rib * 0.78);
      const gustSnap = uncannyTenseBreath(elapsedSec, 5.2, rib * 0.24);
      io.pos[0] += (upwardWave * 0.28 + gustSnap * 0.14 * (rib % 2 === 0 ? 1 : -1)) * drop * mb;
      io.pos[2] += Math.cos(elapsedSec * 1.18 + drop * 3.7 + rib * 0.61) * 0.24 * drop * mb;
      io.rot[2] += upwardWave * 0.16 * drop * mb;
      return;
    }
    if (name.startsWith('HasturShadowTendril_')) {
      const tId = spec.id % 6;
      const reach = Math.max(0, (Math.abs(io.pos[0]) - 0.7) / 2.8);
      const twitch = uncannySaccade(elapsedSec, 1.35 + tId * 0.22, tId * 3.7);
      io.pos[1] += (twitch * 0.34 + Math.sin(elapsedSec * 2.1 + tId) * 0.10) * reach * mb;
      io.pos[2] += uncannyHeartbeat(elapsedSec, 2.5, tId * 0.4) * 0.28 * reach * mb;
      return;
    }
    if (name.startsWith('HasturVoidHood_') || name.startsWith('HasturCarcosaCrown_') || name === 'HasturMaskVoidEye_0') {
      // Unnervingly dead-still hood; only a razor-subtle head-tilt saccade every few seconds
      const tilt = uncannySaccade(elapsedSec, 3.6, 5.1) * 0.085 * mb;
      io.rot[2] += tilt;
      return;
    }
    return;
  }

  // 4. c_azathoth: Frozen center of the universe — arrhythmic nuclear double-beat convulsion,
  //    4 snapping cosmic jaws prying open out of phase, chaotic polyrhythmic tendrils,
  //    and 6 outer-god flutists marching in a halting ritual cadence.
  if (charId === 'c_azathoth') {
    if (name.startsWith('AzathothFlutist_')) {
      const fId = spec.id % 6;
      // Halting ritual procession: slow creep + sudden synchronized lurch every beat
      const ang = (elapsedSec * 0.36 + uncannyDetentAngle(elapsedSec, 1.5, 0.26, 0)) * mb;
      const rx = io.pos[0];
      const rz = io.pos[2];
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      io.pos[0] = rx * c - rz * s;
      io.pos[2] = rx * s + rz * c;
      const pipeBob = uncannyHeartbeat(elapsedSec, 1.5, fId * 0.25);
      io.pos[1] += pipeBob * 0.26 * mb;
      io.rot[1] += ang;
      io.rot[0] += pipeBob * 0.22 * mb;
      return;
    }
    if (name.startsWith('AzathothTendril_')) {
      const tId = spec.id % 16;
      const dist = Math.max(0, Math.hypot(io.pos[0], io.pos[1] - 3.85, io.pos[2]) - 1.35) / 2.65;
      const spasm = uncannyHeartbeat(elapsedSec, 2.2, tId * 0.31);
      io.pos[0] +=
        (Math.sin(elapsedSec * 2.81 - dist * 4.4 + tId * 1.17) * 0.28 + spasm * 0.18 * (tId % 2 === 0 ? 1 : -1)) *
        dist *
        mb;
      io.pos[1] += Math.cos(elapsedSec * 2.33 - dist * 3.9 + tId * 1.41) * 0.26 * dist * mb;
      io.pos[2] += Math.sin(elapsedSec * 1.97 - dist * 3.5 + tId * 0.73) * 0.24 * dist * mb;
      return;
    }
    if (name.startsWith('AzathothMaw_')) {
      const mawId = spec.id % 4;
      // Each of the 4 toothed maws snaps shut then slowly pries open out of phase!
      const jawOpen = uncannyTenseBreath(elapsedSec, 3.2, mawId * 0.8);
      const dx = io.pos[0];
      const dy = io.pos[1] - 3.85;
      const dz = io.pos[2];
      const len = Math.hypot(dx, dy, dz) || 1;
      io.pos[0] += (dx / len) * (jawOpen - 0.35) * 0.26 * mb;
      io.pos[1] += (dy / len) * (jawOpen - 0.35) * 0.26 * mb;
      io.pos[2] += (dz / len) * (jawOpen - 0.35) * 0.26 * mb;
      return;
    }
    if (name.startsWith('AzathothChaosCore_') || name.startsWith('AzathothFlareSpike_')) {
      const beat = uncannyHeartbeat(elapsedSec, 2.2, (spec.id % 5) * 0.08);
      const dx = io.pos[0];
      const dy = io.pos[1] - 3.85;
      const dz = io.pos[2];
      const len = Math.hypot(dx, dy, dz) || 1;
      io.pos[0] += (dx / len) * beat * 0.19 * mb;
      io.pos[1] += (dy / len) * beat * 0.19 * mb;
      io.pos[2] += (dz / len) * beat * 0.19 * mb;
      return;
    }
    return;
  }

  // 5. c_nyarlathotep: Mantis-like dead-still 3-legged tripod stance, razor-fast predator chest-eye saccades,
  //    inward-twitching obsidian scythes, and a coiled 4.2m crimson Bloody Tongue that slowly winds up then whip-twitches!
  if (charId === 'c_nyarlathotep') {
    if (name.startsWith('NyarBloodyTongue_')) {
      const heightU = Math.max(0, (io.pos[1] - 3.7) / 3.8);
      const coil = uncannyTenseBreath(elapsedSec, 3.4, 0);
      const flick = uncannySaccade(elapsedSec, 1.7, 9.4);
      const whipX = (Math.sin(elapsedSec * 1.9 - heightU * 3.8) * 0.34 + flick * 0.38 * coil) * heightU * mb;
      const whipZ = (Math.cos(elapsedSec * 1.5 - heightU * 3.1) * 0.24 + coil * 0.22) * heightU * mb;
      io.pos[0] += whipX;
      io.pos[2] += whipZ;
      io.rot[2] += whipX * 0.28;
      return;
    }
    if (name.startsWith('NyarBladeTendril_')) {
      const side = io.pos[0] < 0 ? -1 : 1;
      const reach = Math.max(0, (Math.abs(io.pos[0]) - 0.85) / 2.75);
      // Frozen poised scythes that abruptly micro-twitch inward like an ambush predator
      const twitch = uncannySaccade(elapsedSec, 2.25, side * 4.2 + (spec.id % 4));
      io.pos[0] += -side * Math.abs(twitch) * 0.24 * reach * mb;
      io.pos[1] += twitch * 0.18 * reach * mb;
      io.rot[2] += side * twitch * 0.16 * reach * mb;
      return;
    }
    if (name === 'NyarChestEye_0') {
      const lookX = uncannySaccade(elapsedSec, 1.25, 3.3);
      const lookY = uncannySaccade(elapsedSec, 1.25, 8.8);
      io.rot[1] += lookX * 0.45 * mb;
      io.rot[0] += lookY * 0.28 * mb;
      return;
    }
    if (name.startsWith('NyarTripodLeg_') || name.startsWith('NyarPharaohRib_')) {
      // Planted dead-still tripod stance: only a faint predatory tremor pulse inside the ribs
      const tremor = uncannyHeartbeat(elapsedSec, 3.4, 0.2) * 0.032 * mb;
      io.pos[2] += tremor;
      return;
    }
  }
}

