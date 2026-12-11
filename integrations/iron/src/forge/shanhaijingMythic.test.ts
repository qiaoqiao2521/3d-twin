/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FORGE_TARGET_PART_COUNT,
  SignatureGroupId,
} from './forgeKinematics';
import { FORGE_CHARACTER_ROSTER } from './forgeCharacters';
import { buildForge514Blueprints, getCharacterBlueprints } from './forgeAssembly514';
import {
  type ShanhaijingMythicId,
  SHANHAIJING_MYTHIC_IDS,
  isShanhaijingMythicCharacter,
} from './shanhaijingMythicBlueprints';
import { evaluateBeastPartPose, type BeastPoseResult } from './beastLocomotion';
import { getCharacterSignatureGroups } from './classicSevenProfiles';
import { buildForgeFaceDetailPlan } from './forgeFaceDetails';
import { getCharacterSkillLoadout } from './characterSignatureSkills';
import { isAerialWingCharacter } from '../engine/aeroHydroPhysics';
import { getMechaLocomotionArchetype } from './mechaLocomotionArchetypes';

const EXPECTED_GROUP_QUOTAS: Record<SignatureGroupId, number> = {
  windshield_matrix: 360,
  grille_abdomen: 420,
  smokestack_shoulders: 480,
  six_wheels: 360,
  chassis_legs_wings: 580,
  commander_head_weapons: 280,
};

function computeMechaMetrics(parts: ReturnType<typeof getCharacterBlueprints>) {
  let minY = Infinity;
  let maxY = -Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  let headY = 0;
  let headFound = false;
  let thighCount = 0;
  let wheelCount = 0;
  let emissiveCount = 0;
  let minScale = Infinity;
  const swordSum = [0, 0, 0];
  let swordN = 0;
  let weaponRCount = 0;
  const cannonSum = [0, 0, 0];
  let cannonN = 0;
  let weaponLCount = 0;

  for (const p of parts) {
    const [x, y, z] = p.mechaPos;
    const [sx, sy, sz] = p.baseScale;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (p.group !== 'commander_head_weapons') {
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
    }
    if (Math.min(sx, sy, sz) < minScale) minScale = Math.min(sx, sy, sz);

    if (y >= 2.25 && y <= 2.95 && Math.abs(x) >= 0.25 && Math.abs(x) <= 1.2) {
      thighCount++;
    }
    if (p.spinRole === 'wheel' || /wheel|tire/i.test(p.geoKind)) {
      wheelCount++;
    }
    if (
      p.matKey === 'matrixCoreCyan' ||
      p.matKey === 'opticCyan' ||
      p.matKey === 'energonOrange' ||
      p.matKey === 'crimsonOptic'
    ) {
      emissiveCount++;
    }
    if (!headFound && (p.name.endsWith('Helm_0') || p.name === 'HeroHelmetDome')) {
      headY = y;
      headFound = true;
    }
    if (p.group === 'commander_head_weapons' && p.limbBinding === 'forearm_r') weaponRCount++;
    if (p.limbBinding === 'forearm_l') weaponLCount++;
    if (p.spinRole === 'sword_blade') {
      swordSum[0] += x;
      swordSum[1] += y;
      swordSum[2] += z;
      swordN++;
    }
    if (p.spinRole === 'cannon_barrel') {
      cannonSum[0] += x;
      cannonSum[1] += y;
      cannonSum[2] += z;
      cannonN++;
    }
  }

  return {
    minY,
    maxY,
    centerX: (minX + maxX) * 0.5,
    headY,
    headFound,
    thighCount,
    wheelCount,
    emissiveCount,
    minScale,
    swordCenter: swordN > 0 ? swordSum.map((v) => v / swordN) : [0, 0, 0],
    swordN,
    weaponRCount,
    cannonCenter: cannonN > 0 ? cannonSum.map((v) => v / cannonN) : [0, 0, 0],
    cannonN,
    weaponLCount,
  };
}

test('All 5 Shanhaijing Mythic Beasts exist in roster under mythic category and pass registry checks', () => {
  assert.deepEqual(
    [...SHANHAIJING_MYTHIC_IDS],
    ['sh_zhuque', 'sh_xuanwu', 'sh_qinglong', 'sh_baihu', 'sh_yamata']
  );

  const mythicRoster = FORGE_CHARACTER_ROSTER.filter((c) => c.category === 'mythic');
  assert.equal(mythicRoster.length, 5);

  for (const id of SHANHAIJING_MYTHIC_IDS) {
    assert.equal(isShanhaijingMythicCharacter(id), true);
    const meta = FORGE_CHARACTER_ROSTER.find((c) => c.id === id);
    assert.ok(meta, `${id} must exist in FORGE_CHARACTER_ROSTER`);
    assert.equal(meta.category, 'mythic');

    // X-Ray signature groups are bespoke (6 groups)
    const groups = getCharacterSignatureGroups(id);
    assert.equal(groups.length, 6);

    // Bespoke Tactical (R) & Ultimate (T) skills with zero projectile clutter
    const loadout = getCharacterSkillLoadout(id);
    assert.equal(loadout.tactical.projectileCount, 0);
    assert.equal(loadout.ultimate.projectileCount, 0);

    // Heroic Optimus-aligned locomotion archetype
    assert.equal(getMechaLocomotionArchetype(id), 'heroic_jet_skate');
  }

  // Zhuque & Qinglong have aerial wing physics enabled
  assert.equal(isAerialWingCharacter('sh_zhuque'), true);
  assert.equal(isAerialWingCharacter('sh_qinglong'), true);
});

test('All Mythic inventories remain conserved; legacy humanoids retain their chassis and native Zhuque has its own frame', () => {
  const optimusParts = getCharacterBlueprints('optimus');
  const optKin = buildForge514Blueprints();
  assert.equal(optimusParts.length, FORGE_TARGET_PART_COUNT);
  assert.equal(optKin.length, FORGE_TARGET_PART_COUNT);
  const opt = computeMechaMetrics(optimusParts);

  for (const id of SHANHAIJING_MYTHIC_IDS) {
    const parts = getCharacterBlueprints(id);
    assert.equal(parts.length, FORGE_TARGET_PART_COUNT, `${id} must have exact 2,480 parts`);

    // 1. Exact 6-group quotas
    const counts: Record<SignatureGroupId, number> = {
      windshield_matrix: 0,
      grille_abdomen: 0,
      smokestack_shoulders: 0,
      six_wheels: 0,
      chassis_legs_wings: 0,
      commander_head_weapons: 0,
    };
    for (const p of parts) {
      counts[p.group]++;
    }
    assert.deepEqual(counts, EXPECTED_GROUP_QUOTAS, `${id} group quotas must match Optimus Prime`);

    if(id==='sh_zhuque'){
      assert.equal(new Set(parts.map(p=>p.name)).size,2480);
      assert.ok(parts.every(p=>p.baseScale.every(s=>Number.isFinite(s)&&s>.19)));
      const face=buildForgeFaceDetailPlan(id,parts);assert.deepEqual(face,{alt:null,robot:null});
      assert.equal(parts.filter(p=>p.geoKind==='zhuEye').length,2);
      // Native geometry, wrist/wing connection, and actual support tests live in zhuqueBody.test.
      continue;
    }
    // 2. Strict Optimus Prime geometric & armament alignment
    const m = computeMechaMetrics(parts);
    assert.equal(m.wheelCount, 0, `${id} must have zero wheel geometries/spinRoles`);
    assert.equal(m.headFound, true, `${id} must have a primary Helm_0 anchor`);
    assert.ok(
      m.minScale >= 0.219,
      `${id} min baseScale must be >= 0.22m for solid armor presence (got ${m.minScale.toFixed(3)})`
    );
    assert.ok(
      m.emissiveCount <= 60,
      `${id} must obey Anti-Whiteout emissive cap <= 60 (got ${m.emissiveCount})`
    );
    assert.ok(
      m.thighCount >= 110,
      `${id} must have sealed heavy thigh armor >= 110 parts (got ${m.thighCount})`
    );

    // Grounded feet strictly aligned with Optimus Prime
    assert.ok(
      Math.abs(m.minY - opt.minY) <= 0.16,
      `${id} feet minY (${m.minY.toFixed(3)}) must align with Optimus minY (${opt.minY.toFixed(3)})`
    );
    // Lateral symmetry centered on x=0
    assert.ok(
      Math.abs(m.centerX) <= 0.22,
      `${id} must be centered laterally like Optimus (got centerX=${m.centerX.toFixed(3)})`
    );
    // Head anchor height strictly aligned with Optimus Prime (y=5.76)
    assert.ok(
      Math.abs(m.headY - 5.76) <= 0.15,
      `${id} head height ${m.headY.toFixed(2)}m must align with Optimus 5.76m`
    );
    // Right blade & left ion cannon strictly aligned with Optimus Prime
    assert.ok(m.swordN >= 1 && m.weaponRCount >= 80, `${id} must carry a full right-hand mythic blade (anchor=${m.swordN}, parts=${m.weaponRCount})`);
    assert.ok(m.cannonN >= 1 && m.weaponLCount >= 80, `${id} must carry a left-arm ion cannon emitter (anchor=${m.cannonN}, parts=${m.weaponLCount})`);
    const cannonDelta = Math.hypot(
      m.cannonCenter[0] - opt.cannonCenter[0],
      m.cannonCenter[1] - opt.cannonCenter[1],
      m.cannonCenter[2] - opt.cannonCenter[2]
    );
    assert.ok(
      cannonDelta <= 0.75,
      `${id} left cannon anchor must align with Optimus within 0.75m (delta=${cannonDelta.toFixed(2)}m)`
    );

    // Face detail attachment resolves to the real Helm_0 part in both Alt & Robot modes
    const facePlan = buildForgeFaceDetailPlan(id, parts);
    assert.ok(facePlan.alt && facePlan.alt.pieces.length >= 4, `${id} alt face detail must exist`);
    assert.ok(facePlan.robot && facePlan.robot.pieces.length >= 4, `${id} robot face detail must exist`);
    assert.ok(
      parts[facePlan.robot.attachmentId].name.endsWith('Helm_0'),
      `${id} face anchor part must end with Helm_0 (got ${parts[facePlan.robot.attachmentId].name})`
    );
  }
});

test('All 5 Shanhaijing Mythic Beasts have 100% animated Alt-Modes (ZERO frozen middle parts) and smooth non-twitching continuous motion at cruise speed', () => {
  for (const id of SHANHAIJING_MYTHIC_IDS) {
    const parts = getCharacterBlueprints(id);
    const meta = FORGE_CHARACTER_ROSTER.find((c) => c.id === id)!;

    // 1. ZERO frozen parts: ALL 2,480 parts must carry beastAnim!
    const animatedCount = parts.filter((p) => p.beastAnim !== undefined).length;
    assert.equal(
      animatedCount,
      FORGE_TARGET_PART_COUNT,
      `${id} must animate 100% of all 2,480 parts (got ${animatedCount} — frozen middle parts detected!)`
    );

    // The active Zhuque rig no longer evaluates this legacy generic gait.
    if(id==='sh_zhuque')continue;
    // 2. Continuous 60fps cruise test (60 frames at real altCruiseSpeedMps) -> ZERO violent frame-to-frame twitching!
    const sampleIndices = [0, 120, 500, 900, 1400, 1900, 2350, 2450];
    const dt = 1 / 60;
    const outPrev: BeastPoseResult = { pos: [0, 0, 0], rot: [0, 0, 0] };
    const outCur: BeastPoseResult = { pos: [0, 0, 0], rot: [0, 0, 0] };

    for (const pi of sampleIndices) {
      const p = parts[pi];
      let maxFrameStepM = 0;
      let totalPathM = 0;
      for (let f = 0; f < 60; f++) {
        const t = f * dt;
        const dist = t * meta.altCruiseSpeedMps;
        evaluateBeastPartPose(
          p.beastAnim!,
          p.truckPos[0],
          p.truckPos[1],
          p.truckPos[2],
          p.truckRot[0],
          p.truckRot[1],
          p.truckRot[2],
          t,
          dist,
          0,
          1.0,
          outCur
        );
        if (f > 0) {
          const step = Math.hypot(
            outCur.pos[0] - outPrev.pos[0],
            outCur.pos[1] - outPrev.pos[1],
            outCur.pos[2] - outPrev.pos[2]
          );
          if (step > maxFrameStepM) maxFrameStepM = step;
          totalPathM += step;
        }
        outPrev.pos[0] = outCur.pos[0];
        outPrev.pos[1] = outCur.pos[1];
        outPrev.pos[2] = outCur.pos[2];
      }
      assert.ok(
        maxFrameStepM <= 0.14,
        `${id} part ${p.name} twitched too violently (${maxFrameStepM.toFixed(3)}m per 16ms frame at ${meta.altCruiseSpeedMps}m/s)!`
      );
      assert.ok(
        totalPathM > 0.05,
        `${id} part ${p.name} stayed frozen over 1 full second of cruise (totalPath=${totalPathM.toFixed(4)}m)!`
      );
    }
  }
});

test('Qinglong Alt-Mode is a true 11m+ Eastern Chinese Dragon (NOT a stubby bug) and all 5 Mythic Mecha silhouettes are genuinely distinct (zero homogenization)', () => {
  // 1. Qinglong Eastern Dragon geometry check
  const qlParts = getCharacterBlueprints('sh_qinglong');
  let minZ = Infinity;
  let maxZ = -Infinity;
  let headY = 0;
  let maxAntlerY = -Infinity;
  for (const p of qlParts) {
    if (p.truckPos[2] < minZ) minZ = p.truckPos[2];
    if (p.truckPos[2] > maxZ) maxZ = p.truckPos[2];
    if (p.name === 'QinglongDragonHelm_0') headY = p.truckPos[1];
    if (p.name.includes('CrownHorn')) maxAntlerY = Math.max(maxAntlerY, p.truckPos[1]);
  }
  const dragonLengthM = maxZ - minZ;
  assert.ok(
    dragonLengthM >= 10.0,
    `Qinglong Eastern Dragon must be a sweeping >= 10m serpentine body, got ${dragonLengthM.toFixed(2)}m`
  );
  assert.ok(
    maxAntlerY > headY + 0.65,
    `Qinglong must have tall branching golden antlers rising >0.65m above head (got ${(maxAntlerY - headY).toFixed(2)}m)`
  );

  // 2. Non-homogenization check across all 5 Mythic Mecha silhouettes:
  // Measure chest front protrusion Z, shoulder outer span X, and dorsal silhouette max Y!
  const metrics: Record<ShanhaijingMythicId, { chestMaxZ: number; shoulderMaxX: number; dorsalMaxY: number; minChestX: number }> = {
    sh_zhuque: { chestMaxZ: -Infinity, shoulderMaxX: 0, dorsalMaxY: -Infinity, minChestX: Infinity },
    sh_xuanwu: { chestMaxZ: -Infinity, shoulderMaxX: 0, dorsalMaxY: -Infinity, minChestX: Infinity },
    sh_qinglong: { chestMaxZ: -Infinity, shoulderMaxX: 0, dorsalMaxY: -Infinity, minChestX: Infinity },
    sh_baihu: { chestMaxZ: -Infinity, shoulderMaxX: 0, dorsalMaxY: -Infinity, minChestX: Infinity },
    sh_yamata: { chestMaxZ: -Infinity, shoulderMaxX: 0, dorsalMaxY: -Infinity, minChestX: Infinity },
  };
  for (const id of SHANHAIJING_MYTHIC_IDS) {
    for (const p of getCharacterBlueprints(id)) {
      if (p.group === 'windshield_matrix') {
        metrics[id].chestMaxZ = Math.max(metrics[id].chestMaxZ, p.mechaPos[2]);
      }
      if (p.group === 'smokestack_shoulders' && (p.limbBinding === 'arm_l' || p.limbBinding === 'arm_r')) {
        metrics[id].shoulderMaxX = Math.max(metrics[id].shoulderMaxX, Math.abs(p.mechaPos[0]));
      }
      if (p.group === 'six_wheels') {
        metrics[id].dorsalMaxY = Math.max(metrics[id].dorsalMaxY, p.mechaPos[1]);
      }
    }
  }
  // Xuanwu Fortress Titan must have noticeably deeper chest protrusion & broader shoulders than sleek Zhuque Valkyrie!
  assert.ok(
    metrics.sh_xuanwu.chestMaxZ > metrics.sh_zhuque.chestMaxZ + 0.12,
    `Xuanwu fortress chest (${metrics.sh_xuanwu.chestMaxZ.toFixed(2)}) must protrude deeper than sleek Zhuque (${metrics.sh_zhuque.chestMaxZ.toFixed(2)})`
  );
  assert.ok(
    metrics.sh_xuanwu.shoulderMaxX > metrics.sh_baihu.shoulderMaxX + 0.14,
    `Xuanwu fortress shoulders (${metrics.sh_xuanwu.shoulderMaxX.toFixed(2)}) must be broader than agile Baihu (${metrics.sh_baihu.shoulderMaxX.toFixed(2)})`
  );
  assert.ok(metrics.sh_qinglong.dorsalMaxY > 6.5,'Qinglong retains its tall ribbon');
  const zhu=getCharacterBlueprints('sh_zhuque');
  const head=zhu.find(p=>p.name==='ZhuquePhoenixHelm_0')!.mechaPos[1],halo=zhu.filter(p=>p.name.startsWith('ZhuqueSolarHalo_'));
  assert.ok(halo.some(p=>p.mechaPos[1]>head+.4)&&halo.some(p=>p.mechaPos[1]<head-.4));
  assert.ok(zhu.filter(p=>p.name.startsWith('ZhuquePhoenixWing_R')).some(p=>p.mechaPos[1]>head+.42));
  assert.ok(zhu.filter(p=>p.name.startsWith('ZhuquePhoenixWing_L')).every(p=>p.mechaPos[1]<head+.23));
  // The role has an intentional asymmetric shoulder, not an Optimus height/template lock.

});
