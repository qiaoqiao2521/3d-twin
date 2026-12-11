/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MUZZLE_FLASH_DEFAULT_DURATION_SEC,
  MUZZLE_FLASH_PEAK_INTENSITY,
  buildCombatHudSnapshot,
  computeCombatRank,
  computeLockOnAimSolution,
  createCombatArenaState,
  cycleLockedTarget,
  determineHitMechanicalPart,
  evaluateMuzzleFlashEnvelope,
  evaluatePartArmorVisuals,
  getLockedDrone,
  resetCombatArena,
  resolvePlayerCannonShot,
  resolvePlayerMeleeSlash,
  resolvePlayerRadialBlast,
  setTargetFocusPart,
  startCombatWave,
  stepCombatArena,
  triggerCombatGuard,
  triggerCombatOverdriveBurst,
} from './cybertronCombatEngine';

test('Dynamic Ion Cannon Muzzle Flash envelope spikes cleanly, casts character bounce fill, shifts color temperature, and decays to zero', () => {
  const before = evaluateMuzzleFlashEnvelope(-0.05);
  assert.equal(before.active, false);
  assert.equal(before.intensity, 0);
  assert.equal(before.bounceIntensity, 0);

  const ignition = evaluateMuzzleFlashEnvelope(0.02);
  assert.equal(ignition.active, true);
  assert.ok(
    ignition.intensity > MUZZLE_FLASH_PEAK_INTENSITY * 0.65,
    `Peak ignition light must exceed 65% of peak (got ${ignition.intensity})`
  );
  assert.ok(
    ignition.bounceIntensity > 10.0,
    `Character bounce fill light must strongly illuminate armor (got ${ignition.bounceIntensity})`
  );
  assert.equal(ignition.colorHex, '#e0fbff');
  assert.ok(ignition.flareScale > 0.75);

  const mid = evaluateMuzzleFlashEnvelope(MUZZLE_FLASH_DEFAULT_DURATION_SEC * 0.45);
  assert.equal(mid.active, true);
  assert.ok(mid.intensity > 1.0 && mid.intensity < ignition.intensity);
  assert.equal(mid.colorHex, '#24e6ff');

  const tail = evaluateMuzzleFlashEnvelope(MUZZLE_FLASH_DEFAULT_DURATION_SEC * 0.78);
  assert.equal(tail.bounceColorHex, '#f59e0b');
  assert.ok(tail.intensity < mid.intensity);

  const ended = evaluateMuzzleFlashEnvelope(MUZZLE_FLASH_DEFAULT_DURATION_SEC + 0.01);
  assert.equal(ended.active, false);
  assert.equal(ended.intensity, 0);
  assert.equal(ended.bounceIntensity, 0);
  assert.equal(ended.flareScale, 0);
});

test('Combat Arena spawns Wave 1 formation, computes exact lock-on Ion Cannon aim angles, and resolves aimed shots, shield breaks, kills & Wave 2 progression', () => {
  const state = createCombatArenaState();
  startCombatWave(state, 1, 0, 0, false);

  assert.equal(state.active, true);
  assert.equal(state.wave, 1);
  assert.equal(state.drones.length, 3);
  for (const d of state.drones) {
    const camDist = Math.hypot(d.x - 3.87, d.y - 2.24, d.z - 10.2);
    assert.ok(
      camDist >= 6.0,
      `Drone ${d.name} must stay >= 6.0m clear of hero_low camera lens (got ${camDist.toFixed(2)}m)`
    );
  }
  assert.ok(getLockedDrone(state), 'Wave 1 must lock onto an initial drone');

  // Cycle lock across all 3 distinct enemy classes
  const firstId = getLockedDrone(state)!.id;
  const second = cycleLockedTarget(state)!;
  assert.notEqual(second.id, firstId);
  assert.equal(second.kind, 'aegis_cruiser');
  assert.ok(second.shield > 0, 'Aegis cruiser must deploy energy shield');

  // Compute lock-on aim solution from Ion Cannon muzzle toward Aegis Cruiser
  const muzzle: [number, number, number] = [0.95, 3.2, 1.35];
  const aim = computeLockOnAimSolution(state, muzzle, 0);
  assert.ok(aim, 'Lock-on aim solution must resolve');
  assert.equal(aim.targetId, second.id);
  assert.ok(aim.pitchDeg >= -25 && aim.pitchDeg <= 45);
  assert.ok(aim.yawDeg >= -45 && aim.yawDeg <= 45);

  // Fire Ion Cannon directly along computed aim vector
  const pitchRad = (aim.pitchDeg * Math.PI) / 180;
  const yawRad = (aim.yawDeg * Math.PI) / 180;
  const dir: [number, number, number] = [
    Math.sin(yawRad) * Math.cos(pitchRad),
    Math.sin(pitchRad),
    Math.cos(yawRad) * Math.cos(pitchRad),
  ];

  const shot1 = resolvePlayerCannonShot(state, muzzle, dir, 90);
  assert.equal(shot1.hitCount, 1);
  assert.equal(shot1.shieldBreaks, 1, 'Heavy Ion Cannon shot must shatter Aegis shield');
  assert.ok(state.score > 0);
  assert.equal(state.combo, 1);

  // Follow-up shot finishes the Aegis Cruiser
  const shot2 = resolvePlayerCannonShot(state, muzzle, dir, 120);
  assert.equal(shot2.killCount, 1);
  assert.equal(state.kills, 1);
  assert.ok(state.explosions.length >= 1);

  // Clear remaining drones with radial AoE (Ground Slam / Ultimate)
  const aoe = resolvePlayerRadialBlast(state, [0, 3, 10], 22, 220, '星核破晓终结', 5);
  assert.equal(aoe.killCount, 2);
  assert.equal(state.kills, 3);

  // Step simulation past wave clear delay -> Wave 2 spawns with 4 drones
  let spawnedWave2 = false;
  for (let i = 0; i < 40; i++) {
    const res = stepCombatArena(state, 0.08, i * 0.08, 0, 0, 0, false, false);
    if (res.waveSpawned) spawnedWave2 = true;
  }
  assert.equal(spawnedWave2, true, 'Clearing all drones must spawn Wave 2');
  assert.equal(state.wave, 2);
  assert.equal(state.drones.length, 4);

  // Wave 3 spawns the Boss Command Dreadnought
  startCombatWave(state, 3, 0, 0, true);
  assert.ok(
    state.drones.some((d) => d.kind === 'command_dreadnought'),
    'Wave 3 must include the Command Dreadnought boss drone'
  );
  const hud = buildCombatHudSnapshot(state);
  assert.equal(hud.wave, 3);
  assert.equal(hud.aliveCount, 5);
  assert.ok(hud.lockedTargetName);
});

test('Melee slash cleaves close/mid drones, enemy bolts damage shield or trigger Perfect Dodge when evading, and reset restores cleanly', () => {
  const state = createCombatArenaState();
  startCombatWave(state, 1, 0, 0, false);

  // Melee finisher wave cleaves frontal drones
  const slashRes = resolvePlayerMeleeSlash(state, [0, 2.5, 0], 0, 3);
  assert.ok(slashRes.hitCount >= 1, 'Heavy melee combo wave must cleave frontal drones');
  assert.ok(slashRes.totalDamage > 50);

  // Spawn an incoming plasma bolt right next to player & verify Perfect Dodge when evading
  state.bolts.push({
    id: 999,
    x: 0.2,
    y: 2.2,
    z: 0.8,
    vx: 0,
    vy: 0,
    vz: -10,
    lifeSec: 0,
    maxLifeSec: 2,
    damage: 14,
    active: true,
  });
  const dodgeStep = stepCombatArena(state, 0.05, 1.0, 0, 0, 0, true, false);
  assert.equal(dodgeStep.perfectDodged, true);
  assert.equal(state.perfectDodges, 1);
  assert.equal(state.playerShield, 100);

  // Incoming bolt when NOT evading damages player energy shield
  state.bolts.push({
    id: 1000,
    x: 0.1,
    y: 2.2,
    z: 0.6,
    vx: 0,
    vy: 0,
    vz: -10,
    lifeSec: 0,
    maxLifeSec: 2,
    damage: 15,
    active: true,
  });
  const hitStep = stepCombatArena(state, 0.05, 1.1, 0, 0, 0, false, false);
  assert.equal(hitStep.playerDamaged, true);
  assert.equal(state.playerShield, 85);

  resetCombatArena(state, 0, 0, false);
  assert.equal(state.wave, 1);
  assert.equal(state.score, 0);
  assert.equal(state.playerShield, 100);
});

test('Damage System evaluates progressive PBR color shifts, roughness/metalness wear, and procedural noise stages (T0 -> T3)', () => {
  const pristine = evaluatePartArmorVisuals('#2a4d82', 0.0, 0.0, 0.0);
  assert.equal(pristine.noiseStage, 0);
  assert.equal(pristine.stateLabel, '完好');
  assert.ok(pristine.roughness < 0.32 && pristine.metalness > 0.78);

  const scorched = evaluatePartArmorVisuals('#2a4d82', 0.3, 0.4, 0.0);
  assert.equal(scorched.noiseStage, 1);
  assert.equal(scorched.stateLabel, '灼伤');
  assert.notEqual(scorched.colorHex, pristine.colorHex, 'Scorched armor must shift color');
  assert.ok(scorched.roughness > pristine.roughness, 'Scorched armor roughness must increase');
  assert.ok(scorched.metalness < pristine.metalness, 'Scorched armor metalness must decrease');
  assert.ok(scorched.bumpScale > pristine.bumpScale, 'Procedural bump noise scale must rise');

  const heavy = evaluatePartArmorVisuals('#2a4d82', 0.65, 0.25, 0.0);
  assert.equal(heavy.noiseStage, 2);
  assert.equal(heavy.stateLabel, '破甲');
  assert.ok(heavy.emissiveIntensity > pristine.emissiveIntensity);

  const breached = evaluatePartArmorVisuals('#2a4d82', 1.0, 0.8, 0.0);
  assert.equal(breached.noiseStage, 3);
  assert.equal(breached.stateLabel, '损毁');
  assert.ok(breached.roughness >= 0.8);
  assert.ok(breached.metalness <= 0.4);
  assert.equal(breached.emissiveHex, '#ff3b1f');
});

test('Ion Cannon localizes impacts to specific mechanical parts, tracks independent armor degradation, and triggers Exposed-Core breach bonus', () => {
  const state = createCombatArenaState();
  startCombatWave(state, 1, 0, 0, false);
  // Lock onto Aegis Cruiser (high HP + shield so multiple sub-part shots register before destruction)
  const cruiser = cycleLockedTarget(state)!;
  assert.equal(cruiser.kind, 'aegis_cruiser');

  // Verify local-space ray offset localization across all 4 mechanical parts
  assert.equal(determineHitMechanicalPart(cruiser, 0.65, 0, 0), 'left_wing');
  assert.equal(determineHitMechanicalPart(cruiser, -0.65, 0, 0), 'right_wing');
  assert.equal(determineHitMechanicalPart(cruiser, 0, 0.55, 0), 'crest_visor');
  assert.equal(determineHitMechanicalPart(cruiser, 0, 0, 0), 'hull_core');

  // Focus Left Wing and fire aimed Ion Cannon shot
  setTargetFocusPart(state, 'left_wing');
  const muzzle: [number, number, number] = [0.95, 3.2, 1.35];
  const aimLeft = computeLockOnAimSolution(state, muzzle, 0)!;
  assert.equal(aimLeft.targetPartId, 'left_wing');

  const aimVecFromAngles = (pitchDeg: number, yawDeg: number): [number, number, number] => {
    const p = (pitchDeg * Math.PI) / 180;
    const y = (yawDeg * Math.PI) / 180;
    return [Math.sin(y) * Math.cos(p), Math.sin(p), Math.cos(y) * Math.cos(p)];
  };

  const hitLeft = resolvePlayerCannonShot(
    state,
    muzzle,
    aimVecFromAngles(aimLeft.pitchDeg, aimLeft.yawDeg),
    88,
    'left_wing'
  );
  assert.equal(hitLeft.hitCount, 1);
  assert.equal(hitLeft.hitPartId, 'left_wing');
  assert.ok(cruiser.alive, 'Cruiser must survive first shot so degraded armor stays visible');
  assert.ok(
    cruiser.parts.left_wing.degradation01 >= 0.5,
    `Left wing must degrade significantly after ion cannon hit (got ${cruiser.parts.left_wing.degradation01})`
  );
  assert.ok(cruiser.parts.left_wing.noiseStage >= 2, 'Left wing must advance to heavy procedural noise tier');
  assert.equal(cruiser.parts.right_wing.degradation01, 0, 'Unstruck right wing must remain pristine');
  assert.equal(cruiser.parts.crest_visor.degradation01, 0, 'Unstruck sensor crest must remain pristine');

  // HUD snapshot must expose live per-part degradation breakdown
  const hud = buildCombatHudSnapshot(state);
  assert.equal(hud.lockedTargetParts.length, 4);
  const leftHud = hud.lockedTargetParts.find((p) => p.partId === 'left_wing')!;
  const rightHud = hud.lockedTargetParts.find((p) => p.partId === 'right_wing')!;
  assert.ok(leftHud.integrityPct < 55 && leftHud.noiseStage >= 2);
  assert.equal(rightHud.integrityPct, 100);
  assert.equal(rightHud.noiseStage, 0);

  // Switch focus to Right Wing and verify independent second-part degradation
  setTargetFocusPart(state, 'right_wing');
  const aimRight = computeLockOnAimSolution(state, muzzle, 0)!;
  assert.equal(aimRight.targetPartId, 'right_wing');
  const hitRight = resolvePlayerCannonShot(
    state,
    muzzle,
    aimVecFromAngles(aimRight.pitchDeg, aimRight.yawDeg),
    45,
    'right_wing'
  );
  assert.equal(hitRight.hitPartId, 'right_wing');
  assert.ok(cruiser.parts.right_wing.degradation01 > 0.4, 'Right wing must now degrade independently');
  assert.ok(cruiser.parts.left_wing.scorchHeat01 > 0);

  // Step simulation so scorch heat cools smoothly while structural armor degradation persists
  const prevDeg = cruiser.parts.left_wing.degradation01;
  const prevHeat = cruiser.parts.left_wing.scorchHeat01;
  stepCombatArena(state, 0.1, 0.1, 0, 0, 0, false, false);
  assert.ok(cruiser.parts.left_wing.scorchHeat01 < prevHeat, 'Thermal scorch glow must cool over time');
  assert.equal(cruiser.parts.left_wing.degradation01, prevDeg, 'Permanent armor degradation must persist');
});

test('Combo Rank progression (D -> SSS), Tactical Guard Counter-Parry reflection, and Star-Core Overdrive Burst work end-to-end', () => {
  // 1. Combo Rank tiers (0->D, 1->C, 2->B, 4->A, 6->S, 9->SS, 12->SSS)
  assert.equal(computeCombatRank(0), 'D');
  assert.equal(computeCombatRank(1), 'C');
  assert.equal(computeCombatRank(2), 'B');
  assert.equal(computeCombatRank(4), 'A');
  assert.equal(computeCombatRank(6), 'S');
  assert.equal(computeCombatRank(9), 'SS');
  assert.equal(computeCombatRank(12), 'SSS');

  const state = createCombatArenaState();
  startCombatWave(state, 1, 0, 0, false);

  // 2. Activate Tactical Guard Counter-Parry window and reflect an incoming bolt
  const guardActivated = triggerCombatGuard(state);
  assert.equal(guardActivated, true);
  assert.ok(state.guardTimerSec > 0.5);

  state.bolts.push({
    id: 2048,
    x: 0.15,
    y: 2.2,
    z: 0.9,
    vx: 0,
    vy: 0,
    vz: -12,
    lifeSec: 0,
    maxLifeSec: 2,
    damage: 18,
    active: true,
  });

  const beforeShield = state.playerShield;
  const beforeOverdrive = state.overdrive01;
  const parryStep = stepCombatArena(state, 0.05, 0.5, 0, 0, 0, false, false);
  assert.equal(parryStep.counterParried, true, 'Active guard must counter-parry incoming plasma bolt');
  assert.equal(parryStep.playerDamaged, false, 'Counter-parry must prevent shield damage');
  assert.equal(state.playerShield, beforeShield);
  assert.equal(state.parryCount, 1);
  assert.ok(
    state.overdrive01 >= beforeOverdrive + 25,
    `Counter-parry must strongly charge Overdrive (got ${state.overdrive01})`
  );

  // 3. Overdrive Burst is gated until 100%, then fires 28m multi-target blast & restores shield
  const blockedBurst = triggerCombatOverdriveBurst(state, [0, 3, 0]);
  assert.equal(blockedBurst.fired, false, 'Overdrive burst must be blocked below 100%');

  state.playerShield = 60;
  state.overdrive01 = 100;
  const hudReady = buildCombatHudSnapshot(state);
  assert.equal(hudReady.overdriveReady, true);
  assert.equal(hudReady.overdrivePct, 100);

  const burst = triggerCombatOverdriveBurst(state, [0, 3, 0]);
  assert.equal(burst.fired, true, 'Overdrive burst must trigger at 100% energy');
  assert.ok(burst.hitCount >= 1, 'Overdrive burst must strike wave drones within 28m');
  assert.equal(state.overdrive01, 0, 'Overdrive gauge must consume cleanly to 0');
  assert.equal(state.playerShield, 95, 'Overdrive burst must recharge +35% player shield');
});

