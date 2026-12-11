/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import type { EngineeringLabState } from './caeAndPhysicsLab';
import { clamp01Num, clampNum } from './caeAndPhysicsLab';

const CFD_STREAMLINE_COUNT = 72;
const CFD_POINTS_PER_LINE = 28;
const TESLA_ARC_COUNT = 8;
const TESLA_SEGMENTS_PER_ARC = 14;
const VELOCITY_ARROW_COUNT = 14;

export interface SubAssemblyCentroidSample {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
}

export interface ScientificCaeRig {
  root: THREE.Group;
  clipPlane: THREE.Plane;
  update: (
    dt: number,
    elapsedSec: number,
    progress: number,
    dpDtAbs: number,
    actorX: number,
    actorY: number,
    actorZ: number,
    bboxMin: THREE.Vector3,
    bboxMax: THREE.Vector3,
    subAsmSamples: readonly SubAssemblyCentroidSample[],
    lab: EngineeringLabState,
    renderer: THREE.WebGLRenderer
  ) => void;
  dispose: () => void;
}

/**
 * Zero-GC 3D Scientific Visualization & Physics VFX Overlay Suite:
 * 1. CFD Wind-Tunnel Aerodynamic Streamlines (72 3D streamlines deflecting around live hull spheres
 *    with wingtip vortex swirl and Bernoulli pressure-coefficient Cp crimson-to-cyan coloring)
 * 2. CAD Orthographic Metric Reference Grid + Live 3D Bounding-Box Wireframe Cage + 14 Sub-Assembly
 *    Kinematic Velocity Vector Glyphs (`InstancedMesh` shafts + cones)
 * 3. 3D Midpoint-Displacement Fractal Tesla Electromagnetic Arcs (`LineSegments`) snapping across
 *    unlocked sub-assembly gaps during active transformation or Curl-Noise flow
 * 4. Interactive X/Y/Z Laser Cross-Section Clipping Plane (`THREE.Plane`)
 */
export function createScientificCaeRig(): ScientificCaeRig {
  const root = new THREE.Group();
  root.name = 'ScientificCaeRig';

  const clipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0.0);

  // ==========================================================================
  // 1. CFD Wind-Tunnel Streamlines (`LineSegments` for crisp 60FPS zero-GC tubes)
  // ==========================================================================
  const cfdSegVerts = CFD_STREAMLINE_COUNT * (CFD_POINTS_PER_LINE - 1) * 2;
  const cfdPositions = new Float32Array(cfdSegVerts * 3);
  const cfdColors = new Float32Array(cfdSegVerts * 3);
  const cfdSeedX = new Float32Array(CFD_STREAMLINE_COUNT);
  const cfdSeedY = new Float32Array(CFD_STREAMLINE_COUNT);
  const cfdPhase = new Float32Array(CFD_STREAMLINE_COUNT);

  for (let s = 0; s < CFD_STREAMLINE_COUNT; s++) {
    const col = s % 12;
    const row = Math.floor(s / 12); // 0..5
    cfdSeedX[s] = (col - 5.5) * 0.56 + ((row % 2) - 0.5) * 0.18;
    cfdSeedY[s] = 0.42 + row * 0.96;
    cfdPhase[s] = (s * 0.37) % 1.0;
  }

  const cfdGeo = new THREE.BufferGeometry();
  const cfdPosAttr = new THREE.BufferAttribute(cfdPositions, 3);
  cfdPosAttr.setUsage(THREE.DynamicDrawUsage);
  const cfdColAttr = new THREE.BufferAttribute(cfdColors, 3);
  cfdColAttr.setUsage(THREE.DynamicDrawUsage);
  cfdGeo.setAttribute('position', cfdPosAttr);
  cfdGeo.setAttribute('color', cfdColAttr);

  const cfdMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const cfdLines = new THREE.LineSegments(cfdGeo, cfdMat);
  cfdLines.frustumCulled = false;
  cfdLines.visible = false;
  root.add(cfdLines);

  // ==========================================================================
  // 2. CAD Orthographic Metric Grid + Live 3D Bounding Box Wireframe Cage
  // ==========================================================================
  const cadGroup = new THREE.Group();
  cadGroup.visible = false;
  root.add(cadGroup);

  const gridHelper = new THREE.GridHelper(18, 18, 0x38bdf8, 0x1e293b);
  gridHelper.position.y = 0.014;
  (gridHelper.material as THREE.Material).transparent = true;
  (gridHelper.material as THREE.Material).opacity = 0.55;
  cadGroup.add(gridHelper);

  // 12 edges of live 3D bounding box = 24 vertices
  const bboxEdgePositions = new Float32Array(24 * 3);
  const bboxGeo = new THREE.BufferGeometry();
  const bboxPosAttr = new THREE.BufferAttribute(bboxEdgePositions, 3);
  bboxPosAttr.setUsage(THREE.DynamicDrawUsage);
  bboxGeo.setAttribute('position', bboxPosAttr);
  const bboxMat = new THREE.LineBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const bboxCage = new THREE.LineSegments(bboxGeo, bboxMat);
  bboxCage.frustumCulled = false;
  cadGroup.add(bboxCage);

  // ==========================================================================
  // 3. 14 Sub-Assembly Kinematic Velocity Vector Glyphs (`InstancedMesh`)
  // ==========================================================================
  const arrowGroup = new THREE.Group();
  arrowGroup.visible = false;
  root.add(arrowGroup);

  const shaftGeo = new THREE.CylinderGeometry(0.022, 0.022, 1.0, 8);
  shaftGeo.translate(0, 0.5, 0);
  const coneGeo = new THREE.ConeGeometry(0.068, 0.22, 10);
  coneGeo.translate(0, 1.08, 0);

  const arrowMat = new THREE.MeshBasicMaterial({
    color: 0xfacc15,
    transparent: true,
    opacity: 0.92,
  });
  const shaftInst = new THREE.InstancedMesh(shaftGeo, arrowMat, VELOCITY_ARROW_COUNT);
  const coneInst = new THREE.InstancedMesh(coneGeo, arrowMat, VELOCITY_ARROW_COUNT);
  shaftInst.frustumCulled = false;
  coneInst.frustumCulled = false;
  arrowGroup.add(shaftInst);
  arrowGroup.add(coneInst);

  // ==========================================================================
  // 4. 3D Midpoint-Displacement Fractal Tesla Electromagnetic Arcs
  // ==========================================================================
  const teslaTotalVerts = TESLA_ARC_COUNT * TESLA_SEGMENTS_PER_ARC * 2;
  const teslaPositions = new Float32Array(teslaTotalVerts * 3);
  const teslaColors = new Float32Array(teslaTotalVerts * 3);
  const teslaGeo = new THREE.BufferGeometry();
  const teslaPosAttr = new THREE.BufferAttribute(teslaPositions, 3);
  teslaPosAttr.setUsage(THREE.DynamicDrawUsage);
  const teslaColAttr = new THREE.BufferAttribute(teslaColors, 3);
  teslaColAttr.setUsage(THREE.DynamicDrawUsage);
  teslaGeo.setAttribute('position', teslaPosAttr);
  teslaGeo.setAttribute('color', teslaColAttr);

  const teslaMat = new THREE.LineBasicMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const teslaLines = new THREE.LineSegments(teslaGeo, teslaMat);
  teslaLines.frustumCulled = false;
  teslaLines.visible = false;
  root.add(teslaLines);

  // Static Zero-GC Scratchpads
  const dummyMat = new THREE.Matrix4();
  const dummyPos = new THREE.Vector3();
  const dummyQuat = new THREE.Quaternion();
  const dummyScale = new THREE.Vector3();
  const upAxis = new THREE.Vector3(0, 1, 0);
  const dirVec = new THREE.Vector3();
  const zeroMat = new THREE.Matrix4().makeScale(0, 0, 0);
  const arcNodeX = new Float32Array(TESLA_SEGMENTS_PER_ARC + 1);
  const arcNodeY = new Float32Array(TESLA_SEGMENTS_PER_ARC + 1);
  const arcNodeZ = new Float32Array(TESLA_SEGMENTS_PER_ARC + 1);

  const setBBoxEdge = (
    edgeIdx: number,
    x0: number,
    y0: number,
    z0: number,
    x1: number,
    y1: number,
    z1: number
  ) => {
    const o = edgeIdx * 6;
    bboxEdgePositions[o] = x0;
    bboxEdgePositions[o + 1] = y0;
    bboxEdgePositions[o + 2] = z0;
    bboxEdgePositions[o + 3] = x1;
    bboxEdgePositions[o + 4] = y1;
    bboxEdgePositions[o + 5] = z1;
  };

  let deterministicSeed = 0x51f2a3;
  const nextRandSigned = (): number => {
    deterministicSeed ^= deterministicSeed << 13;
    deterministicSeed ^= deterministicSeed >>> 17;
    deterministicSeed ^= deterministicSeed << 5;
    return ((deterministicSeed >>> 0) / 2147483648) - 1.0;
  };

  const update = (
    _dt: number,
    elapsedSec: number,
    progress: number,
    dpDtAbs: number,
    actorX: number,
    actorY: number,
    actorZ: number,
    bboxMin: THREE.Vector3,
    bboxMax: THREE.Vector3,
    subAsmSamples: readonly SubAssemblyCentroidSample[],
    lab: EngineeringLabState,
    renderer: THREE.WebGLRenderer
  ) => {
    // ------------------------------------------------------------------------
    // A. Interactive CAD Laser Cross-Section Clipping Plane
    // ------------------------------------------------------------------------
    const clipActive = lab.caeMode === 'cad_section' || lab.clipAxis !== 'none';
    const effectiveAxis =
      lab.clipAxis !== 'none' ? lab.clipAxis : lab.caeMode === 'cad_section' ? 'x' : 'none';

    if (clipActive && effectiveAxis !== 'none') {
      if (effectiveAxis === 'x') clipPlane.normal.set(-1, 0, 0);
      else if (effectiveAxis === 'y') clipPlane.normal.set(0, -1, 0);
      else clipPlane.normal.set(0, 0, -1);
      clipPlane.constant = lab.clipOffset;
      if (!renderer.localClippingEnabled) {
        renderer.localClippingEnabled = true;
      }
    } else if (renderer.localClippingEnabled) {
      renderer.localClippingEnabled = false;
    }

    // ------------------------------------------------------------------------
    // B. CFD Wind-Tunnel Aerodynamic Streamlines & Wingtip Vortices
    // ------------------------------------------------------------------------
    const showCfd = lab.caeMode === 'cfd_wind';
    cfdLines.visible = showCfd;
    if (showCfd) {
      const cx = actorX;
      const cy = actorY + (bboxMin.y + bboxMax.y) * 0.5;
      const cz = actorZ + (bboxMin.z + bboxMax.z) * 0.5;
      const rx = Math.max(0.95, (bboxMax.x - bboxMin.x) * 0.52);
      const ry = Math.max(1.15, (bboxMax.y - bboxMin.y) * 0.50);
      const rz = Math.max(1.15, (bboxMax.z - bboxMin.z) * 0.52);

      let vCursor = 0;
      for (let s = 0; s < CFD_STREAMLINE_COUNT; s++) {
        let px = cx + cfdSeedX[s];
        let py = Math.max(0.14, cfdSeedY[s] * (0.62 + 0.45 * progress));
        const flowPulse = ((elapsedSec * 2.4 + cfdPhase[s]) % 1.0) * 0.35;
        let pz = cz + 5.8 - flowPulse;

        for (let k = 0; k < CFD_POINTS_PER_LINE - 1; k++) {
          const prevX = px;
          const prevY = py;
          const prevZ = pz;

          // Potential-flow ellipsoid deflection + downstream wingtip trailing vortex curl
          const dx = (px - cx) / rx;
          const dy = (py - cy) / ry;
          const dz = (pz - cz) / rz;
          const distSq = dx * dx + dy * dy + dz * dz;
          const invDist = 1.0 / Math.max(0.28, Math.pow(distSq, 1.15));
          const pushMask = Math.exp(-distSq * 0.72);

          const vxDeflect = dx * pushMask * 1.45 * invDist;
          const vyDeflect = Math.max(-0.25, dy * pushMask * 1.15 * invDist);

          // Downstream wake vortex behind dorsal wings / shoulders (pz < cz)
          const wakeMask = pz < cz ? clamp01Num((cz - pz) / 3.5) * Math.exp(-(dx * dx + dy * dy) * 0.35) : 0;
          const vortexSign = px >= cx ? 1 : -1;
          const swirlX = -(py - (cy + 0.5)) * wakeMask * 0.55 * vortexSign;
          const swirlY = (px - (cx + vortexSign * rx * 0.75)) * wakeMask * 0.55 * vortexSign;

          const stepZ = -0.42;
          px = prevX + (vxDeflect + swirlX) * 0.24;
          py = Math.max(0.08, prevY + (vyDeflect + swirlY) * 0.24);
          pz = prevZ + stepZ;

          const o = vCursor * 3;
          cfdPositions[o] = prevX;
          cfdPositions[o + 1] = prevY;
          cfdPositions[o + 2] = prevZ;
          cfdPositions[o + 3] = px;
          cfdPositions[o + 4] = py;
          cfdPositions[o + 5] = pz;

          // Bernoulli Pressure Coefficient Cp: high stagnation/deflection -> fiery crimson-amber, freestream -> cool cyan
          const cpNorm = clamp01Num(pushMask * 1.85 + wakeMask * 0.65);
          const rCol = clamp01Num(0.08 + cpNorm * 1.15);
          const gCol = clamp01Num(0.76 - cpNorm * 0.42 + (1 - cpNorm) * 0.12);
          const bCol = clamp01Num(0.98 - cpNorm * 0.86);

          cfdColors[o] = rCol;
          cfdColors[o + 1] = gCol;
          cfdColors[o + 2] = bCol;
          cfdColors[o + 3] = rCol;
          cfdColors[o + 4] = gCol;
          cfdColors[o + 5] = bCol;
          vCursor += 2;
        }
      }
      cfdPosAttr.needsUpdate = true;
      cfdColAttr.needsUpdate = true;
    }

    // ------------------------------------------------------------------------
    // C. CAD Metric Grid, Live Bounding Box Cage & 14 Velocity Vector Glyphs
    // ------------------------------------------------------------------------
    const showCad = lab.caeMode === 'cad_section' || lab.showCadGridAndReadouts;
    cadGroup.visible = showCad;
    if (showCad) {
      gridHelper.position.set(actorX, 0.015, actorZ);
      const x0 = actorX + bboxMin.x;
      const y0 = Math.max(0.02, actorY + bboxMin.y);
      const z0 = actorZ + bboxMin.z;
      const x1 = actorX + bboxMax.x;
      const y1 = actorY + bboxMax.y;
      const z1 = actorZ + bboxMax.z;

      // Bottom 4 edges
      setBBoxEdge(0, x0, y0, z0, x1, y0, z0);
      setBBoxEdge(1, x1, y0, z0, x1, y0, z1);
      setBBoxEdge(2, x1, y0, z1, x0, y0, z1);
      setBBoxEdge(3, x0, y0, z1, x0, y0, z0);
      // Top 4 edges
      setBBoxEdge(4, x0, y1, z0, x1, y1, z0);
      setBBoxEdge(5, x1, y1, z0, x1, y1, z1);
      setBBoxEdge(6, x1, y1, z1, x0, y1, z1);
      setBBoxEdge(7, x0, y1, z1, x0, y1, z0);
      // Vertical 4 pillars
      setBBoxEdge(8, x0, y0, z0, x0, y1, z0);
      setBBoxEdge(9, x1, y0, z0, x1, y1, z0);
      setBBoxEdge(10, x1, y0, z1, x1, y1, z1);
      setBBoxEdge(11, x0, y0, z1, x0, y1, z1);
      bboxPosAttr.needsUpdate = true;
    }

    const showVectors = lab.showVelocityVectors || lab.caeMode === 'cad_section';
    arrowGroup.visible = showVectors;
    if (showVectors) {
      const count = Math.min(VELOCITY_ARROW_COUNT, subAsmSamples.length);
      for (let i = 0; i < VELOCITY_ARROW_COUNT; i++) {
        if (i >= count) {
          shaftInst.setMatrixAt(i, zeroMat);
          coneInst.setMatrixAt(i, zeroMat);
          continue;
        }
        const smp = subAsmSamples[i];
        const vMag = Math.hypot(smp.vx, smp.vy, smp.vz);
        if (vMag < 0.06) {
          // Show subtle upward normal pin even when nearly at rest in CAD view
          dirVec.set(0, 1, 0);
        } else {
          dirVec.set(smp.vx / vMag, smp.vy / vMag, smp.vz / vMag);
        }
        const arrowLen = clampNum(0.28 + vMag * 0.22, 0.28, 1.85);
        dummyQuat.setFromUnitVectors(upAxis, dirVec);
        dummyPos.set(actorX + smp.x, actorY + smp.y, actorZ + smp.z);
        dummyScale.set(1, arrowLen, 1);
        dummyMat.compose(dummyPos, dummyQuat, dummyScale);
        shaftInst.setMatrixAt(i, dummyMat);
        coneInst.setMatrixAt(i, dummyMat);
      }
      shaftInst.instanceMatrix.needsUpdate = true;
      coneInst.instanceMatrix.needsUpdate = true;
    }

    // ------------------------------------------------------------------------
    // D. 3D Midpoint-Displacement Fractal Tesla Electromagnetic Arcs
    // ------------------------------------------------------------------------
    const inActiveTransformWindow = progress > 0.035 && progress < 0.965;
    const teslaIntensity =
      lab.vfxIntensity *
      (lab.solverKernel === 'curl_noise' ? 1.0 : 0.72) *
      (inActiveTransformWindow ? clamp01Num(0.35 + dpDtAbs * 1.45) : 0.0);

    if (teslaIntensity > 0.04 && subAsmSamples.length >= 12) {
      teslaLines.visible = true;
      teslaMat.opacity = clampNum(teslaIntensity * 0.92, 0.15, 0.95);

      let vertIdx = 0;
      const pairCount = TESLA_ARC_COUNT;
      for (let a = 0; a < pairCount; a++) {
        const idxA = (a * 3 + Math.floor(elapsedSec * 19)) % subAsmSamples.length;
        const idxB = (idxA + 2 + (a % 3)) % subAsmSamples.length;
        const sA = subAsmSamples[idxA];
        const sB = subAsmSamples[idxB];

        const xA = actorX + sA.x;
        const yA = actorY + sA.y;
        const zA = actorZ + sA.z;

        const xB = actorX + sB.x;
        const yB = actorY + sB.y;
        const zB = actorZ + sB.z;

        const span = Math.hypot(xB - xA, yB - yA, zB - zA);
        const jitterAmp = clampNum(span * 0.16, 0.06, 0.42);

        arcNodeX[0] = xA;
        arcNodeY[0] = yA;
        arcNodeZ[0] = zA;
        arcNodeX[TESLA_SEGMENTS_PER_ARC] = xB;
        arcNodeY[TESLA_SEGMENTS_PER_ARC] = yB;
        arcNodeZ[TESLA_SEGMENTS_PER_ARC] = zB;

        for (let k = 1; k < TESLA_SEGMENTS_PER_ARC; k++) {
          const u = k / TESLA_SEGMENTS_PER_ARC;
          const env = Math.sin(Math.PI * u);
          arcNodeX[k] = xA + (xB - xA) * u + nextRandSigned() * jitterAmp * env;
          arcNodeY[k] = Math.max(0.08, yA + (yB - yA) * u + nextRandSigned() * jitterAmp * env);
          arcNodeZ[k] = zA + (zB - zA) * u + nextRandSigned() * jitterAmp * env;
        }

        for (let k = 0; k < TESLA_SEGMENTS_PER_ARC; k++) {
          const o = vertIdx * 3;
          teslaPositions[o] = arcNodeX[k];
          teslaPositions[o + 1] = arcNodeY[k];
          teslaPositions[o + 2] = arcNodeZ[k];
          teslaPositions[o + 3] = arcNodeX[k + 1];
          teslaPositions[o + 4] = arcNodeY[k + 1];
          teslaPositions[o + 5] = arcNodeZ[k + 1];

          const coreHot = k % 2 === 0 ? 1.0 : 0.72;
          teslaColors[o] = 0.38 * coreHot;
          teslaColors[o + 1] = 0.88 * coreHot;
          teslaColors[o + 2] = 1.0;
          teslaColors[o + 3] = 0.72 * coreHot;
          teslaColors[o + 4] = 0.95 * coreHot;
          teslaColors[o + 5] = 1.0;
          vertIdx += 2;
        }
      }
      teslaPosAttr.needsUpdate = true;
      teslaColAttr.needsUpdate = true;
    } else {
      teslaLines.visible = false;
    }
  };

  return {
    root,
    clipPlane,
    update,
    dispose: () => {
      cfdGeo.dispose();
      cfdMat.dispose();
      gridHelper.geometry.dispose();
      (gridHelper.material as THREE.Material).dispose();
      bboxGeo.dispose();
      bboxMat.dispose();
      shaftGeo.dispose();
      coneGeo.dispose();
      arrowMat.dispose();
      shaftInst.dispose();
      coneInst.dispose();
      teslaGeo.dispose();
      teslaMat.dispose();
    },
  };
}
