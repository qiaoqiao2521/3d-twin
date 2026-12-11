/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { FORGE_CHARACTER_ROSTER } from './forgeCharacters';
import { ELDRITCH_CTHULHU_IDS, buildEldritchCthulhu2480 } from './eldritchCthulhuBlueprints';
import {
  ELDRITCH_CTHULHU_SIGNATURE_GROUPS,
  applyEldritchCthulhuPartLiveDynamicsInPlace,
} from './eldritchCthulhuProfiles';
import { buildForgeFaceDetailPlan } from './forgeFaceDetails';
import { getCharacterSkillLoadout } from './characterSignatureSkills';
import { getCharacterBlueprints } from './forgeAssembly514';
import { FORGE_TARGET_PART_COUNT } from './forgeKinematics';

const GROUP_QUOTAS = {
  windshield_matrix: 360,
  grille_abdomen: 420,
  smokestack_shoulders: 480,
  six_wheels: 360,
  chassis_legs_wings: 580,
  commander_head_weapons: 280,
} as const;

const HIGH_EMISSIVE_MATS = new Set([
  'energizedCyan',
  'amberLed',
  'taillightRuby',
  'matrixGold',
]);

test('All 5 Cthulhu Mythos eldritch entities are registered in eldritch category with exact 2,480 conserved parts, zero wheels, and zero humanoid limbs', () => {
  assert.equal(ELDRITCH_CTHULHU_IDS.length, 5);

  const eldritchRoster = FORGE_CHARACTER_ROSTER.filter((c) => c.category === 'eldritch');
  assert.equal(eldritchRoster.length, 5);

  for (const id of ELDRITCH_CTHULHU_IDS) {
    const meta = FORGE_CHARACTER_ROSTER.find((c) => c.id === id);
    assert.ok(meta, `${id} must exist in FORGE_CHARACTER_ROSTER`);
    assert.equal(meta.category, 'eldritch');

    const bp = getCharacterBlueprints(id);
    assert.equal(bp.length, FORGE_TARGET_PART_COUNT, `${id} must have exactly 2,480 parts`);

    const directBp = buildEldritchCthulhu2480(id);
    assert.equal(directBp.length, FORGE_TARGET_PART_COUNT);

    const groupTotals = new Map<string, number>();
    let wheelCount = 0;
    let highEmissiveCount = 0;
    let humanoidLimbCount = 0;

    for (let i = 0; i < bp.length; i++) {
      const p = bp[i];
      assert.equal(p.id, i, `${id} part index ${i} must match id`);
      groupTotals.set(p.group, (groupTotals.get(p.group) ?? 0) + 1);
      if (p.spinRole === 'wheel') wheelCount++;
      if (HIGH_EMISSIVE_MATS.has(p.matKey)) highEmissiveCount++;
      if (
        p.limbBinding === 'leg_l' ||
        p.limbBinding === 'leg_r' ||
        p.limbBinding === 'arm_l' ||
        p.limbBinding === 'arm_r'
      ) {
        humanoidLimbCount++;
      }

      for (let k = 0; k < 3; k++) {
        assert.ok(
          Number.isFinite(p.truckPos[k]) && Math.abs(p.truckPos[k]) <= 9.5,
          `${id} part ${i} truckPos[${k}]=${p.truckPos[k]} out of bounded camera envelope`
        );
        assert.ok(
          Number.isFinite(p.mechaPos[k]) && Math.abs(p.mechaPos[k]) <= 9.5,
          `${id} part ${i} mechaPos[${k}]=${p.mechaPos[k]} out of bounded camera envelope`
        );
        assert.ok(Number.isFinite(p.baseScale[k]) && p.baseScale[k] > 0);
      }
    }

    for (const [grp, expected] of Object.entries(GROUP_QUOTAS)) {
      assert.equal(
        groupTotals.get(grp),
        expected,
        `${id} group ${grp} must equal ${expected}`
      );
    }

    assert.equal(wheelCount, 0, `${id} must have zero wheels`);
    assert.ok(
      highEmissiveCount <= 55,
      `${id} highEmissiveCount (${highEmissiveCount}) must stay <= 55 to prevent bloom whiteout`
    );
    assert.equal(
      humanoidLimbCount,
      0,
      `${id} must be strictly NON-HUMANOID with ZERO bipedal leg/arm limb bindings`
    );

    assert.equal(ELDRITCH_CTHULHU_SIGNATURE_GROUPS[id].length, 6);
  }
});

test('All 5 Cthulhu Mythos eldritch entities have radically distinct Form 1 vs Form 2 silhouettes and non-humanoid xeno_core focal apertures', () => {
  for (const id of ELDRITCH_CTHULHU_IDS) {
    const bp = getCharacterBlueprints(id);
    let totalDisp = 0;
    let minRx = Infinity;
    let maxRx = -Infinity;
    let minRy = Infinity;
    let maxRy = -Infinity;

    for (const p of bp) {
      const dx = p.mechaPos[0] - p.truckPos[0];
      const dy = p.mechaPos[1] - p.truckPos[1];
      const dz = p.mechaPos[2] - p.truckPos[2];
      totalDisp += Math.hypot(dx, dy, dz);

      minRx = Math.min(minRx, p.mechaPos[0]);
      maxRx = Math.max(maxRx, p.mechaPos[0]);
      minRy = Math.min(minRy, p.mechaPos[1]);
      maxRy = Math.max(maxRy, p.mechaPos[1]);
    }

    const meanDisp = totalDisp / bp.length;
    assert.ok(
      meanDisp >= 0.85,
      `${id} must transform dramatically between Form 1 & Form 2 (meanDisp=${meanDisp.toFixed(2)}m)`
    );

    const spanRx = maxRx - minRx;
    const spanRy = maxRy - minRy;
    assert.ok(
      spanRx >= 3.0 && spanRy >= 3.2,
      `${id} Form 2 silhouette must have monumental eldritch presence (${spanRx.toFixed(2)}m x ${spanRy.toFixed(2)}m)`
    );

    const plan = buildForgeFaceDetailPlan(id, bp);
    assert.ok(plan.alt && plan.alt.pieces.length >= 4, `${id} alt focal trim present`);
    assert.ok(plan.robot && plan.robot.pieces.length >= 4, `${id} robot focal trim present`);
    for (const piece of [...plan.alt.pieces, ...plan.robot.pieces]) {
      assert.ok(
        !/cheek|nose|mouth|jaw|brow/i.test(piece.name),
        `${id} focal trim piece "${piece.name}" must NOT be a humanoid facial feature`
      );
    }
  }
});

test('All 5 Cthulhu Mythos eldritch entities exhibit active, finite live dynamics in BOTH Form 1 and Form 2 and zero-projectile signature skills', () => {
  const io: { pos: [number, number, number]; rot: [number, number, number] } = {
    pos: [0, 0, 0],
    rot: [0, 0, 0],
  };

  for (const id of ELDRITCH_CTHULHU_IDS) {
    const bp = getCharacterBlueprints(id);
    let form1Active = 0;
    let form2Active = 0;

    for (const p of bp) {
      // Form 1 (p = 0.0, truckBlend = 1.0, mechaBlend = 0.0)
      io.pos[0] = p.truckPos[0];
      io.pos[1] = p.truckPos[1];
      io.pos[2] = p.truckPos[2];
      io.rot[0] = p.truckRot[0];
      io.rot[1] = p.truckRot[1];
      io.rot[2] = p.truckRot[2];

      applyEldritchCthulhuPartLiveDynamicsInPlace(id, p, 0.0, 1.0, 0.0, 2.35, io);
      assert.ok(io.pos.every(Number.isFinite) && io.rot.every(Number.isFinite));
      const d1 =
        Math.hypot(io.pos[0] - p.truckPos[0], io.pos[1] - p.truckPos[1], io.pos[2] - p.truckPos[2]) +
        Math.abs(io.rot[0] - p.truckRot[0]) +
        Math.abs(io.rot[1] - p.truckRot[1]) +
        Math.abs(io.rot[2] - p.truckRot[2]);
      if (d1 > 0.004) form1Active++;

      // Form 2 (p = 1.0, truckBlend = 0.0, mechaBlend = 1.0)
      io.pos[0] = p.mechaPos[0];
      io.pos[1] = p.mechaPos[1];
      io.pos[2] = p.mechaPos[2];
      io.rot[0] = p.mechaRot[0];
      io.rot[1] = p.mechaRot[1];
      io.rot[2] = p.mechaRot[2];

      applyEldritchCthulhuPartLiveDynamicsInPlace(id, p, 1.0, 0.0, 1.0, 2.35, io);
      assert.ok(io.pos.every(Number.isFinite) && io.rot.every(Number.isFinite));
      const d2 =
        Math.hypot(io.pos[0] - p.mechaPos[0], io.pos[1] - p.mechaPos[1], io.pos[2] - p.mechaPos[2]) +
        Math.abs(io.rot[0] - p.mechaRot[0]) +
        Math.abs(io.rot[1] - p.mechaRot[1]) +
        Math.abs(io.rot[2] - p.mechaRot[2]);
      if (d2 > 0.004) form2Active++;
    }

    assert.ok(form1Active >= 300, `${id} Form 1 must animate >= 300 parts (got ${form1Active})`);
    assert.ok(form2Active >= 300, `${id} Form 2 must animate >= 300 parts (got ${form2Active})`);

    const loadout = getCharacterSkillLoadout(id);
    assert.equal(loadout.characterId, id);
    assert.equal(loadout.tactical.projectileCount, 0);
    assert.equal(loadout.ultimate.projectileCount, 0);
  }
});
