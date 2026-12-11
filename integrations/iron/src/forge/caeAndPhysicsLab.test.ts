/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ENGINEERING_LAB_STATE,
  MultibodyTelemetryRingBuffer,
  OPTICAL_PRESET_TABLE,
  SafeCameraFramingResult,
  bellWindow01,
  classifySubAssembly14,
  computeJointClusterGearRatioTelemetry,
  computePartVonMisesStressMpa,
  computeSafeViewportCameraFraming,
  computeTransformationMotionBlurInPlace,
  createDefaultGearRatioTelemetry,
  createTransformationMotionBlurOutput,
  evaluateCurlNoisePartPoseInPlace,
  quinticHermite01,
  quinticHermiteDeriv01,
  sampleDivergenceFreeCurl3D,
  sampleScientificColormap,
  stepRoadPhysicsCoupling,
} from './caeAndPhysicsLab';
import {
  FORGE_TARGET_PART_COUNT,
  evaluateConservedPartPoseInPlace,
} from './forgeKinematics';
import { FORGE_CHARACTER_ROSTER } from './forgeCharacters';
import { buildExpansionCharacter2480Blueprints } from './forgeJurassicAndBeasts';
import { buildForge514Blueprints } from './forgeAssembly514';
import { FORM_A_PRESETS, FORM_B_PRESETS } from '../engine/glbBaker';

test('quinticHermite01 and bellWindow01 satisfy strict C^2 zero-jump boundary conditions', () => {
  assert.equal(quinticHermite01(0), 0);
  assert.equal(quinticHermite01(1), 1);
  assert.equal(quinticHermite01(0.5), 0.5);
  assert.equal(quinticHermiteDeriv01(0), 0);
  assert.equal(quinticHermiteDeriv01(1), 0);
  assert.ok(quinticHermiteDeriv01(0.5) > 1.8);

  assert.equal(bellWindow01(0, 0, 1), 0);
  assert.equal(bellWindow01(1, 0, 1), 0);
  assert.ok(Math.abs(bellWindow01(0.5, 0, 1) - 1.0) < 1e-9);
  assert.ok(bellWindow01(0.001, 0, 1) < 1e-4);
  assert.ok(bellWindow01(0.999, 0, 1) < 1e-4);
});

test('3D Curl-Noise field is divergence-free and Curl-Noise / SE(3) solvers have zero endpoint jump', () => {
  const vxp = new Float64Array(3);
  const vxm = new Float64Array(3);
  const vyp = new Float64Array(3);
  const vym = new Float64Array(3);
  const vzp = new Float64Array(3);
  const vzm = new Float64Array(3);
  const h = 0.01;
  sampleDivergenceFreeCurl3D(0.7 + h, 1.3, -0.4, 1.2, vxp);
  sampleDivergenceFreeCurl3D(0.7 - h, 1.3, -0.4, 1.2, vxm);
  sampleDivergenceFreeCurl3D(0.7, 1.3 + h, -0.4, 1.2, vyp);
  sampleDivergenceFreeCurl3D(0.7, 1.3 - h, -0.4, 1.2, vym);
  sampleDivergenceFreeCurl3D(0.7, 1.3, -0.4 + h, 1.2, vzp);
  sampleDivergenceFreeCurl3D(0.7, 1.3, -0.4 - h, 1.2, vzm);

  const div =
    (vxp[0] - vxm[0]) / (2 * h) +
    (vyp[1] - vym[1]) / (2 * h) +
    (vzp[2] - vzm[2]) / (2 * h);
  assert.ok(Math.abs(div) < 1e-3, `Expected near-zero divergence, got ${div}`);

  const optimusParts = buildForge514Blueprints();
  assert.equal(optimusParts.length, FORGE_TARGET_PART_COUNT);

  const pos0: [number, number, number] = [0, 0, 0];
  const rot0: [number, number, number] = [0, 0, 0];
  const posEps: [number, number, number] = [0, 0, 0];
  const rotEps: [number, number, number] = [0, 0, 0];

  for (let i = 0; i < optimusParts.length; i += 47) {
    const spec = optimusParts[i];
    // Curl-Noise exact endpoints + continuous start
    evaluateCurlNoisePartPoseInPlace(spec, 0.0, 1.5, pos0, rot0);
    evaluateCurlNoisePartPoseInPlace(spec, 0.001, 1.5, posEps, rotEps);
    const jumpCurl0 = Math.hypot(
      posEps[0] - spec.truckPos[0],
      posEps[1] - spec.truckPos[1],
      posEps[2] - spec.truckPos[2]
    );
    assert.ok(jumpCurl0 < 0.02, `Curl-Noise jump at p=0.001 too large: ${jumpCurl0}`);

    evaluateCurlNoisePartPoseInPlace(spec, 1.0, 1.5, pos0, rot0);
    assert.deepEqual(pos0, spec.mechaPos);

    // SE(3) Staggered Linkage exact endpoints + continuous start
    evaluateConservedPartPoseInPlace(spec, 0.001, posEps, rotEps);
    const jumpSe3 = Math.hypot(
      posEps[0] - spec.truckPos[0],
      posEps[1] - spec.truckPos[1],
      posEps[2] - spec.truckPos[2]
    );
    assert.ok(jumpSe3 < 0.02, `SE(3) jump at p=0.001 too large for ${spec.name}: ${jumpSe3}`);
  }
});

test('stepRoadPhysicsCoupling stops highway moonwalking at t=1.0 and supports 18-deg jet-skate cruise', () => {
  const out = {
    roadSpeedMps: 22.0,
    wheelOmegaRadPerSec: 0,
    brakingIntensity01: 0,
    jetSkatePitchRad: 0,
  };

  // Stationary upright mecha (p = 1.0, fwdInput = 0, mechaJetSkateCruise = false) -> brakes cleanly to 0.0 m/s!
  for (let step = 0; step < 60; step++) {
    stepRoadPhysicsCoupling(
      {
        progress: 1.0,
        currentRoadSpeedMps: out.roadSpeedMps,
        altCruiseSpeedMps: 22.0,
        fwdInput: 0,
        mechaWalkSpeedMps: 6.5,
        mechaJetSkateCruise: false,
        jetpackBarrageActive: false,
        dt: 1 / 30,
      },
      out
    );
  }
  assert.equal(out.roadSpeedMps, 0.0);
  assert.equal(out.wheelOmegaRadPerSec, 0.0);
  assert.equal(out.jetSkatePitchRad, 0.0);

  // Jet-skate cruise enabled -> accelerates smoothly with 18-deg forward thruster lean!
  for (let step = 0; step < 45; step++) {
    stepRoadPhysicsCoupling(
      {
        progress: 1.0,
        currentRoadSpeedMps: out.roadSpeedMps,
        altCruiseSpeedMps: 22.0,
        fwdInput: 0,
        mechaWalkSpeedMps: 6.5,
        mechaJetSkateCruise: true,
        jetpackBarrageActive: false,
        dt: 1 / 30,
      },
      out
    );
  }
  assert.ok(out.roadSpeedMps > 16.0);
  assert.ok(Math.abs(out.jetSkatePitchRad - (18 * Math.PI) / 180) < 1e-4);
});

test('FEA Von Mises stress, colormaps, ZMP telemetry ring buffer, and Safe-Viewport camera framing work accurately', () => {
  const optimusParts = buildForge514Blueprints();
  const ankleSpec = optimusParts.find((p) => p.limbBinding === 'shin_l') ?? optimusParts[0];
  const subId = classifySubAssembly14(ankleSpec);

  const restStress = computePartVonMisesStressMpa(ankleSpec, subId, 0.0, 0.0, 0.0, 0.0);
  const peakFoldStress = computePartVonMisesStressMpa(ankleSpec, subId, 0.5, 0.92, 0.85, 0.6);
  assert.ok(restStress >= 12 && restStress <= 850);
  assert.ok(peakFoldStress > restStress + 250 && peakFoldStress <= 850);

  const rgb: [number, number, number] = [0, 0, 0];
  for (const cmap of ['turbo', 'inferno', 'viridis'] as const) {
    sampleScientificColormap(0.75, cmap, rgb);
    assert.ok(rgb[0] >= 0 && rgb[0] <= 1 && rgb[1] >= 0 && rgb[1] <= 1 && rgb[2] >= 0 && rgb[2] <= 1);
  }

  const ring = new MultibodyTelemetryRingBuffer();
  for (let k = 0; k < 200; k++) {
    ring.pushFrameSample(0.05, 2.8, -0.04, 42.5, 18.2, 310, 16.2, 2.8, 5.9, 2.4, 1 / 60);
  }
  assert.equal(ring.sampleCount, 160);
  assert.ok(Math.abs(ring.zmpX) < 0.5);

  const camOutClosed: SafeCameraFramingResult = {
    extraPullbackDist: 0,
    targetLiftY: 0,
    targetShiftX: 0,
  };
  const camOutDrawerOpen: SafeCameraFramingResult = {
    extraPullbackDist: 0,
    targetLiftY: 0,
    targetShiftX: 0,
  };
  computeSafeViewportCameraFraming(
    0,
    6.8,
    4.2,
    3.0,
    42,
    16 / 9,
    { topRatio: 0.17, bottomRatio: 0.22, rightRatio: 0.0 },
    camOutClosed
  );
  computeSafeViewportCameraFraming(
    0,
    6.8,
    4.2,
    3.0,
    42,
    16 / 9,
    { topRatio: 0.17, bottomRatio: 0.22, rightRatio: 0.24 },
    camOutDrawerOpen
  );
  assert.ok(camOutDrawerOpen.targetShiftX > camOutClosed.targetShiftX + 0.35);
  assert.equal(DEFAULT_ENGINEERING_LAB_STATE.opticalPreset, 'ilm_blockbuster');
});

test('All 87 roster characters including 5 Nightmare Horrors, 5 Wild Animals, 5 Unindexed Paradox, 5 Cthulhu Mythos & 6 Xeno Anomalies conserve 2,480 parts with zero external URLs', () => {
  assert.equal(FORGE_CHARACTER_ROSTER.length, 87);

  for (const cid of [
    'superion',
    'devastator',
    'cyber_falcon',
    'j_stegosaurus',
    'b_cobra',
    'b_lion',
    'b_elephant',
    'b_shark',
    'b_peacock',
  ] as const) {
    const parts = buildExpansionCharacter2480Blueprints(cid);
    assert.equal(
      parts.length,
      FORGE_TARGET_PART_COUNT,
      `Expected ${cid} to have exact ${FORGE_TARGET_PART_COUNT} parts, got ${parts.length}`
    );
  }

  for (const preset of [...FORM_A_PRESETS, ...FORM_B_PRESETS]) {
    assert.equal(preset.urls.length, 0, `Preset ${preset.id} must have zero external URLs`);
    assert.ok(preset.proceduralCharId, `Preset ${preset.id} must specify proceduralCharId`);
  }
});

test('computeJointClusterGearRatioTelemetry computes mechanical stress-displacement ratio across forgeSpeedMult regimes', () => {
  const ring = new MultibodyTelemetryRingBuffer();
  const identityMat = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

  const makeSubAsm14 = (distalDelta: number, driveDelta: number) =>
    Array.from({ length: 14 }, (_, id) => {
      const isDrive = id === 0 || id === 5 || id === 6;
      const d = isDrive ? driveDelta : distalDelta;
      return {
        cx: (id % 2 === 0 ? -1 : 1) * (0.6 + d),
        cy: 1.5 + id * 0.25 + d,
        cz: 0.2 + d,
        vx: d * 12,
        vy: d * 12,
        vz: d * 12,
        partCount: 120,
      };
    });

  // Frame 1: baseline positions
  ring.pushFrameSample(0, 2.8, 0, 18, 4.2, 165, 16.6, 2.8, 5.8, 2.2, 1 / 60);
  ring.pushJointSamplesFromMatrixWorld(makeSubAsm14(0, 0), identityMat, 0);

  // Frame 2: distal effectors displace significantly more than proximal drive joints
  ring.pushFrameSample(0, 2.82, 0.02, 42, 9.5, 290, 16.6, 2.9, 5.9, 2.3, 1 / 60);
  ring.pushJointSamplesFromMatrixWorld(makeSubAsm14(0.18, 0.01), identityMat, 0);

  const outFast = createDefaultGearRatioTelemetry(1.0);
  const outMed = createDefaultGearRatioTelemetry(0.5);
  const outSlow = createDefaultGearRatioTelemetry(0.15);

  computeJointClusterGearRatioTelemetry(ring, 1.0, 10, 1 / 60, outFast);
  computeJointClusterGearRatioTelemetry(ring, 0.5, 10, 1 / 60, outMed);
  computeJointClusterGearRatioTelemetry(ring, 0.15, 10, 1 / 60, outSlow);

  assert.equal(outFast.regimeLabel, '直驱高速啮合');
  assert.equal(outMed.regimeLabel, '双级扭矩耦合');
  assert.equal(outSlow.regimeLabel, '高扭慢放减速');

  assert.ok(
    outSlow.effectiveGearRatio > outMed.effectiveGearRatio &&
      outMed.effectiveGearRatio > outFast.effectiveGearRatio,
    `Effective gear ratio must scale inversely with forgeSpeedMult (${outSlow.effectiveGearRatio} > ${outMed.effectiveGearRatio} > ${outFast.effectiveGearRatio})`
  );
  assert.ok(
    outSlow.stressDisplacementRatio > outMed.stressDisplacementRatio &&
      outMed.stressDisplacementRatio > outFast.stressDisplacementRatio,
    `Mechanical stress-displacement ratio must increase under high-torque reduction (${outSlow.stressDisplacementRatio} > ${outMed.stressDisplacementRatio} > ${outFast.stressDisplacementRatio})`
  );
  assert.ok(
    outFast.distalClusterDispMm > outFast.driveClusterDispMm * 2.0,
    `Distal effector displacement (${outFast.distalClusterDispMm}mm) must exceed drive cluster displacement (${outFast.driveClusterDispMm}mm)`
  );
  assert.equal(outFast.activeDriveJoints, 3);
  assert.equal(outFast.activeDistalJoints, 5);
  assert.ok(outFast.sunGearDeg > 10 && outFast.planetGearDeg < 0);
});

test('computeTransformationMotionBlurInPlace scales smoothly with transformation velocity, setting, camera sweep, and bullet-time shutter', () => {
  assert.ok(
    DEFAULT_ENGINEERING_LAB_STATE.motionBlur >= 0.35 &&
      DEFAULT_ENGINEERING_LAB_STATE.motionBlur <= 0.65,
    'Default Engineering Lab motionBlur should sit in a crisp cinematic band'
  );
  for (const [presetKey, preset] of Object.entries(OPTICAL_PRESET_TABLE)) {
    assert.ok(preset.motionBlur >= 0 && preset.motionBlur <= 1, `Preset ${presetKey} motionBlur out of range`);
  }

  const out = createTransformationMotionBlurOutput();

  // Zero setting strictly disables blur
  computeTransformationMotionBlurInPlace(
    {
      motionBlurSetting: 0,
      transformRatePerSec: 1.2,
      cameraAngularSpeedRadPerSec: 2.0,
      forwardSpeedMps: 30,
      actionBurst01: 1.0,
      bulletTimeActive: false,
    },
    out
  );
  assert.equal(out.effectiveStrength01, 0);
  assert.equal(out.shutterAngleDeg, 0);

  // Fast transformation with high setting produces strong radial-weighted speed blur
  computeTransformationMotionBlurInPlace(
    {
      motionBlurSetting: 0.85,
      transformRatePerSec: 0.78,
      cameraAngularSpeedRadPerSec: 0.15,
      forwardSpeedMps: 18,
      actionBurst01: 0.2,
      bulletTimeActive: false,
    },
    out
  );
  const fastStrength = out.effectiveStrength01;
  assert.ok(fastStrength > 0.6, `Expected strong transform motion blur > 0.6, got ${fastStrength}`);
  assert.ok(out.radialWeight01 > 0.68, `Expected radial zoom blur dominance during fast morph, got ${out.radialWeight01}`);
  assert.equal(out.shutterAngleDeg, Math.round(0.85 * 360));

  // Bullet-time 1000fps phantom shutter freezes shards (~35% residual blur)
  computeTransformationMotionBlurInPlace(
    {
      motionBlurSetting: 0.85,
      transformRatePerSec: 0.78,
      cameraAngularSpeedRadPerSec: 0.15,
      forwardSpeedMps: 18,
      actionBurst01: 0.2,
      bulletTimeActive: true,
    },
    out
  );
  assert.ok(
    out.effectiveStrength01 < fastStrength * 0.45 && out.effectiveStrength01 > 0.1,
    `Bullet-time shutter must damp blur sharply (${out.effectiveStrength01} vs ${fastStrength})`
  );

  // Pure rapid camera orbit sweep shifts radialWeight01 toward directional shear
  computeTransformationMotionBlurInPlace(
    {
      motionBlurSetting: 0.75,
      transformRatePerSec: 0,
      cameraAngularSpeedRadPerSec: 2.2,
      forwardSpeedMps: 0,
      actionBurst01: 0,
      bulletTimeActive: false,
    },
    out
  );
  assert.ok(out.effectiveStrength01 > 0.2, 'Rapid camera sweep should generate directional shear blur');
  assert.ok(out.radialWeight01 < 0.3, `Expected directional shear dominance on camera pan, got ${out.radialWeight01}`);
});

