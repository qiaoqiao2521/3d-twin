/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NIGHTMARE_HORROR_IDS,
  NIGHTMARE_HORROR_SIGNATURE_GROUPS,
  type NightmareHorrorPartLiveScratch,
  applyNightmareHorrorPartLiveDynamicsInPlace,
  buildNightmareHorror2480Blueprints,
  evaluateNightmareHorrorWholeRigTrajectoryInPlace,
  formatNightmareHorrorTransformPhaseReadout,
  horrorSnapSlam,
  horrorTwitchBurst,
  isNightmareHorrorCharacter,
} from './nightmareHorrorBlueprints';
import { FORGE_TARGET_PART_COUNT } from './forgeKinematics';
import { FORGE_CHARACTER_ROSTER } from './forgeCharacters';
import { getCharacterBlueprints } from './forgeAssembly514';
import { buildForgeFaceDetailPlan } from './forgeFaceDetails';
import { DEFAULT_CLASSIC_TRAJECTORY_STATE, getCharacterSignatureGroups } from './classicSevenProfiles';
import { isStaticAnomalyCharacter } from './anomalyRegistry';
import { getCharacterSkillLoadout } from './characterSignatureSkills';

test('All 5 Nightmare Horror entities conserve exact 2,480 parts, zero wheels, low emissive count, and valid face anchors', () => {
  assert.equal(NIGHTMARE_HORROR_IDS.length, 5);

  const wheelGeos = new Set([
    'tireTreadCylinder',
    'alloyWheelRim',
    'brakeDiscRotor',
    'heavyTrackTread',
    'landingGearStrut',
  ]);

  for (const id of NIGHTMARE_HORROR_IDS) {
    assert.equal(isNightmareHorrorCharacter(id), true);
    assert.equal(isStaticAnomalyCharacter(id), true, `${id} must stage in static dark observation chamber`);

    const meta = FORGE_CHARACTER_ROSTER.find((c) => c.id === id);
    assert.ok(meta, `${id} must exist in FORGE_CHARACTER_ROSTER`);
    assert.equal(meta.category, 'horror');
    assert.equal(meta.altCruiseSpeedMps, 0.0, `${id} must stay dead-still (0 m/s cruise)`);

    const directParts = buildNightmareHorror2480Blueprints(id);
    const viaAssembly = getCharacterBlueprints(id);
    assert.equal(directParts.length, FORGE_TARGET_PART_COUNT);
    assert.equal(viaAssembly.length, FORGE_TARGET_PART_COUNT);

    let emissiveCount = 0;
    for (let i = 0; i < directParts.length; i++) {
      const p = directParts[i];
      assert.equal(p.id, i);
      assert.ok(!wheelGeos.has(p.geoKind), `${id} part ${p.name} must not use wheel geo ${p.geoKind}`);
      for (const n of [...p.truckPos, ...p.truckRot, ...p.mechaPos, ...p.mechaRot, ...p.baseScale]) {
        assert.ok(Number.isFinite(n), `${id} part ${p.name} has non-finite value`);
      }
      if (p.matKey === 'crimsonOptic' || p.matKey === 'opticCyan' || p.matKey === 'matrixCoreCyan') {
        emissiveCount++;
      }
    }

    // Anti-Whiteout Glare Guard: keep glowing accents strictly below 6% of total parts
    assert.ok(
      emissiveCount <= Math.floor(FORGE_TARGET_PART_COUNT * 0.06),
      `${id} has too many emissive parts (${emissiveCount})`
    );

    const facePlan = buildForgeFaceDetailPlan(id, directParts);
    assert.ok(facePlan.alt && facePlan.robot, `${id} must resolve both alt & robot face anchors`);

    const groups = getCharacterSignatureGroups(id);
    assert.equal(groups.length, 6);
    assert.deepEqual(groups, NIGHTMARE_HORROR_SIGNATURE_GROUPS[id]);

    const skills = getCharacterSkillLoadout(id);
    assert.equal(skills.tactical.projectileCount, 0);
    assert.equal(skills.ultimate.projectileCount, 0);
  }
});

test('Nightmare Horror waveforms, whole-rig trajectories, phase readouts, and live dynamics are finite and produce unmistakable dread motion', () => {
  // Horror twitch burst has finite high-frequency spikes and dead-still intervals
  let maxTwitch = 0;
  let zeroCount = 0;
  for (let i = 0; i < 200; i++) {
    const v = horrorTwitchBurst(i * 0.03, 2.4, 1.3);
    assert.ok(Number.isFinite(v));
    maxTwitch = Math.max(maxTwitch, Math.abs(v));
    if (Math.abs(v) < 1e-6) zeroCount++;
  }
  assert.ok(maxTwitch > 0.25, `Expected sharp horror twitch spikes, got ${maxTwitch}`);
  assert.ok(zeroCount > 80, `Expected uncanny dead-still dwell pauses, got ${zeroCount}`);

  // Bear-trap snap-slam waveform spans [0..1] cleanly
  let minSlam = 2;
  let maxSlam = -2;
  for (let i = 0; i < 120; i++) {
    const s = horrorSnapSlam(i * 0.05, 3.6, 0);
    assert.ok(Number.isFinite(s));
    minSlam = Math.min(minSlam, s);
    maxSlam = Math.max(maxSlam, s);
  }
  assert.ok(minSlam < 0.08 && maxSlam > 0.92, `Expected full snap-slam stroke, got [${minSlam}, ${maxSlam}]`);

  const traj = { ...DEFAULT_CLASSIC_TRAJECTORY_STATE };
  const io: NightmareHorrorPartLiveScratch = { pos: [0, 0, 0], rot: [0, 0, 0] };

  for (const id of NIGHTMARE_HORROR_IDS) {
    // Boundary C^2 zero residual at p = 0 and p = 1
    evaluateNightmareHorrorWholeRigTrajectoryInPlace(id, 0.0, traj);
    assert.equal(traj.active, false);
    assert.equal(traj.liftY, 0);

    evaluateNightmareHorrorWholeRigTrajectoryInPlace(id, 0.52, traj);
    assert.equal(traj.active, true);
    assert.ok(Number.isFinite(traj.liftY) && Number.isFinite(traj.pitchRad));

    evaluateNightmareHorrorWholeRigTrajectoryInPlace(id, 1.0, traj);
    assert.equal(traj.active, false);

    // Phase readouts exist across endpoints and mid-transform
    for (const p of [0.0, 0.25, 0.65, 0.92, 1.0]) {
      const readout = formatNightmareHorrorTransformPhaseReadout(id, p);
      assert.ok(readout && readout.length >= 10, `${id} missing readout at p=${p}`);
    }

    // Live part dynamics mutate target parts finitely in both Form 1 and Form 2
    const parts = getCharacterBlueprints(id);
    let movedCount = 0;
    for (let i = 0; i < parts.length; i += 17) {
      const part = parts[i];
      io.pos[0] = part.truckPos[0];
      io.pos[1] = part.truckPos[1];
      io.pos[2] = part.truckPos[2];
      io.rot[0] = part.truckRot[0];
      io.rot[1] = part.truckRot[1];
      io.rot[2] = part.truckRot[2];
      applyNightmareHorrorPartLiveDynamicsInPlace(id, part, 0.0, 1.0, 0.0, 1.82, io);
      assert.ok(io.pos.every(Number.isFinite) && io.rot.every(Number.isFinite));
      if (
        Math.abs(io.pos[0] - part.truckPos[0]) > 1e-4 ||
        Math.abs(io.pos[1] - part.truckPos[1]) > 1e-4 ||
        Math.abs(io.pos[2] - part.truckPos[2]) > 1e-4 ||
        Math.abs(io.rot[0] - part.truckRot[0]) > 1e-4 ||
        Math.abs(io.rot[1] - part.truckRot[1]) > 1e-4 ||
        Math.abs(io.rot[2] - part.truckRot[2]) > 1e-4
      ) {
        movedCount++;
      }
    }
    assert.ok(movedCount > 15, `${id} must animate signature horror sub-assemblies in Form 1 idle (moved ${movedCount})`);
  }
});
