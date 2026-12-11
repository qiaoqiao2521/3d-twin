/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_HORROR_AUDIO_CONFIG,
  HORROR_AUDIO_MODE_OPTIONS,
  HORROR_AUDIO_PROFILES,
  createEmptyHorrorAudioFrameModulation,
  createHorrorDistortionCurve,
  evaluateHorrorAudioModulationInPlace,
  getHorrorAudioProfile,
} from './horrorAudioModulator';
import { NIGHTMARE_HORROR_IDS } from '../forge/nightmareHorrorBlueprints';

test('all 5 Nightmare Horror entities have unique procedural audio profiles', () => {
  assert.equal(NIGHTMARE_HORROR_IDS.length, 5);
  const titles = new Set<string>();
  const droneBases = new Set<number>();
  const shriekBases = new Set<number>();

  for (const id of NIGHTMARE_HORROR_IDS) {
    const profile = getHorrorAudioProfile(id);
    assert.ok(profile, `Expected horror audio profile for ${id}`);
    assert.equal(profile.id, id);
    assert.ok(profile.profileTitle.length > 0);
    assert.ok(profile.sonicSignature.length > 0);
    assert.ok(profile.baseDroneHz >= 25 && profile.baseDroneHz <= 80);
    assert.ok(profile.baseShriekHz >= 250 && profile.baseShriekHz <= 1200);
    titles.add(profile.profileTitle);
    droneBases.add(profile.baseDroneHz);
    shriekBases.add(profile.baseShriekHz);
  }

  assert.equal(titles.size, 5, 'Each horror entity must have a unique audio profile title');
  assert.equal(droneBases.size, 5, 'Each horror entity must have a unique base drone frequency');
  assert.equal(shriekBases.size, 5, 'Each horror entity must have a unique base shriek frequency');
  assert.equal(Object.keys(HORROR_AUDIO_PROFILES).length, 5);
  assert.equal(HORROR_AUDIO_MODE_OPTIONS.length, 3);
});

test('non-horror characters return inactive modulation with zero gain', () => {
  const out = createEmptyHorrorAudioFrameModulation();
  for (const nonHorrorId of ['optimus', 'b_cheetah', 'c_cthulhu', 's_glaucus']) {
    assert.equal(getHorrorAudioProfile(nonHorrorId), null);
    evaluateHorrorAudioModulationInPlace(
      nonHorrorId,
      2.5,
      0.5,
      'signature_default',
      1.0,
      DEFAULT_HORROR_AUDIO_CONFIG,
      out
    );
    assert.equal(out.active, false);
    assert.equal(out.droneGain, 0);
    assert.equal(out.shriekGain, 0);
    assert.equal(out.outputGain, 0);
  }
});

test('disabled config or zero gain cleanly silences horror audio modulation', () => {
  const out = createEmptyHorrorAudioFrameModulation();
  evaluateHorrorAudioModulationInPlace(
    'h_spider_bridge',
    1.9,
    0.0,
    'signature_default',
    1.0,
    { ...DEFAULT_HORROR_AUDIO_CONFIG, enabled: false },
    out
  );
  assert.equal(out.active, false);
  assert.equal(out.outputGain, 0);

  evaluateHorrorAudioModulationInPlace(
    'h_ribcage_maw',
    1.9,
    0.0,
    'signature_default',
    1.0,
    { ...DEFAULT_HORROR_AUDIO_CONFIG, masterGain: 0 },
    out
  );
  assert.equal(out.active, false);
  assert.equal(out.outputGain, 0);
});

test('animation-coupled frequency modulation varies over time and stays safely clamped for all 5 horror entities', () => {
  const out = createEmptyHorrorAudioFrameModulation();

  for (const id of NIGHTMARE_HORROR_IDS) {
    let minDrone = Infinity;
    let maxDrone = -Infinity;
    let minShriek = Infinity;
    let maxShriek = -Infinity;

    for (let step = 0; step < 60; step++) {
      const t = step * 0.12;
      evaluateHorrorAudioModulationInPlace(
        id,
        t,
        0.0,
        'signature_default',
        1.0,
        DEFAULT_HORROR_AUDIO_CONFIG,
        out
      );
      assert.equal(out.active, true);
      assert.ok(Number.isFinite(out.droneFreqHz) && out.droneFreqHz >= 22 && out.droneFreqHz <= 180);
      assert.ok(Number.isFinite(out.shriekFreqHz) && out.shriekFreqHz >= 180 && out.shriekFreqHz <= 3200);
      assert.ok(Number.isFinite(out.fmDepthHz) && out.fmDepthHz >= 0 && out.fmDepthHz <= 1100);
      assert.ok(Number.isFinite(out.shriekFilterHz) && out.shriekFilterHz >= 240 && out.shriekFilterHz <= 4600);
      assert.ok(out.outputGain > 0 && out.outputGain <= 0.35);

      minDrone = Math.min(minDrone, out.droneFreqHz);
      maxDrone = Math.max(maxDrone, out.droneFreqHz);
      minShriek = Math.min(minShriek, out.shriekFreqHz);
      maxShriek = Math.max(maxShriek, out.shriekFreqHz);
    }

    assert.ok(maxDrone - minDrone > 2.5, `${id} droneFreqHz should modulate with animation cadence`);
    assert.ok(maxShriek - minShriek > 30, `${id} shriekFreqHz should modulate with animation cadence`);
  }
});

test('mode overrides shift drone vs distorted shriek balance cleanly', () => {
  const droneOut = createEmptyHorrorAudioFrameModulation();
  const shriekOut = createEmptyHorrorAudioFrameModulation();

  evaluateHorrorAudioModulationInPlace(
    'h_puppet_marionette',
    1.85,
    0.0,
    'signature_default',
    1.0,
    { ...DEFAULT_HORROR_AUDIO_CONFIG, modeOverride: 'low_freq_drone' },
    droneOut
  );

  evaluateHorrorAudioModulationInPlace(
    'h_puppet_marionette',
    1.85,
    0.0,
    'signature_default',
    1.0,
    { ...DEFAULT_HORROR_AUDIO_CONFIG, modeOverride: 'distorted_shriek' },
    shriekOut
  );

  assert.equal(droneOut.voiceKind, 'low_freq_drone');
  assert.equal(shriekOut.voiceKind, 'distorted_shriek');
  assert.ok(droneOut.droneGain > shriekOut.droneGain * 2.5);
  assert.ok(shriekOut.shriekGain > droneOut.shriekGain * 2.5);
});

test('grave centipede dead-freeze window sharply drops gain for eerie silence contrast', () => {
  const normalOut = createEmptyHorrorAudioFrameModulation();
  const freezeOut = createEmptyHorrorAudioFrameModulation();

  evaluateHorrorAudioModulationInPlace(
    'h_grave_centipede',
    2.2,
    0.0,
    'signature_default',
    1.0,
    DEFAULT_HORROR_AUDIO_CONFIG,
    normalOut
  );
  evaluateHorrorAudioModulationInPlace(
    'h_grave_centipede',
    5.4, // inside 4.95..6.05s dead-freeze window
    0.0,
    'signature_default',
    1.0,
    DEFAULT_HORROR_AUDIO_CONFIG,
    freezeOut
  );

  assert.equal(normalOut.freezeMuteFactor, 1.0);
  assert.ok(freezeOut.freezeMuteFactor < 0.25);
  assert.ok(freezeOut.outputGain < normalOut.outputGain * 0.3);
});

test('AnomalyBehaviorMode overlays bend horror FM modulation depth and cadence', () => {
  const baseOut = createEmptyHorrorAudioFrameModulation();
  const modeOut = createEmptyHorrorAudioFrameModulation();

  for (const mode of [
    'heartbeat_tremor',
    'translucent_phase_shift',
    'gravity_offset_rhythm',
  ] as const) {
    let maxShriekDelta = 0;
    for (let i = 0; i < 30; i++) {
      const t = i * 0.05;
      evaluateHorrorAudioModulationInPlace(
        'h_thousand_stare',
        t,
        0.0,
        'signature_default',
        1.0,
        DEFAULT_HORROR_AUDIO_CONFIG,
        baseOut
      );
      evaluateHorrorAudioModulationInPlace(
        'h_thousand_stare',
        t,
        0.0,
        mode,
        1.4,
        DEFAULT_HORROR_AUDIO_CONFIG,
        modeOut
      );
      maxShriekDelta = Math.max(
        maxShriekDelta,
        Math.abs(modeOut.shriekFreqHz - baseOut.shriekFreqHz)
      );
    }
    assert.ok(
      maxShriekDelta > 25,
      `${mode} overlay should bend shriekFreqHz by >25Hz over cycle (got ${maxShriekDelta.toFixed(1)}Hz)`
    );
  }
});

test('createHorrorDistortionCurve produces finite values strictly bounded in [-1, 1]', () => {
  for (const drive of [0, 0.35, 0.72, 1.0]) {
    const curve = createHorrorDistortionCurve(drive, 256);
    assert.equal(curve.length, 256);
    for (let i = 0; i < curve.length; i++) {
      assert.ok(Number.isFinite(curve[i]));
      assert.ok(curve[i] >= -1 && curve[i] <= 1);
    }
    assert.ok(curve[0] < 0 && curve[curve.length - 1] > 0);
  }
});
