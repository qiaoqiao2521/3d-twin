/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Aerodynamic Wing-Airflow & Underwater Hydro-Contact Physics VFX Engine (`src/engine/aeroHydroInteractionVfx.ts`)
 *
 * Renders tangible, physically coupled fluid interactions for both skies and ocean trenches:
 *  1. AERIAL WING / AIRFLOW INTERACTION:
 *     - Twin live 3D wingtip vortex condensation ribbons (dynamic trail meshes driven by real wingbeat kinematics)
 *     - Expanding ground-effect downwash pressure rings fired on every wing power downstroke
 *     - 96 zero-GC instanced radial airflow wind-streaks & floor dust gusts blown outward beneath wings
 *  2. MARINE WATER-CONTACT / SEABED INTERACTION:
 *     - Twin live 3D hydrodynamic cavitation wake ribbons streaming from fins, flukes, and tentacles
 *     - 84 zero-GC instanced billowing seabed sand/silt clouds kicked up when moving near the ocean floor
 *     - Expanding 3D underwater toroidal cavitation vortex rings emitted on every swim/jet stroke
 */

import * as THREE from 'three';
import type { AeroWingPhysicsState, HydroWaterPhysicsState } from './aeroHydroPhysics';

interface RibbonTrail {
  mesh: THREE.Mesh;
  geo: THREE.BufferGeometry;
  mat: THREE.MeshBasicMaterial;
  posAttr: THREE.BufferAttribute;
  history: Float32Array; // N * 3
  count: number;
  initialized: boolean;
}

function createRibbonTrail(
  count: number,
  colorHex: string,
  opacity: number
): RibbonTrail {
  // 2 vertices per trail node -> (count - 1) * 2 triangles
  const vertCount = count * 2;
  const positions = new Float32Array(vertCount * 3);
  const indices: number[] = [];
  for (let i = 0; i < count - 1; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }
  const geo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(positions, 3);
  posAttr.setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('position', posAttr);
  geo.setIndex(indices);

  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(colorHex),
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;

  return {
    mesh,
    geo,
    mat,
    posAttr,
    history: new Float32Array(count * 3),
    count,
    initialized: false,
  };
}

function stepRibbonTrail(
  trail: RibbonTrail,
  headX: number,
  headY: number,
  headZ: number,
  driftZ: number,
  swirlPhase: number,
  halfWidth: number,
  swirlRadius: number
): void {
  const n = trail.count;
  const hist = trail.history;
  if (!trail.initialized) {
    for (let i = 0; i < n; i++) {
      const i3 = i * 3;
      hist[i3] = headX;
      hist[i3 + 1] = headY;
      hist[i3 + 2] = headZ - i * 0.14;
    }
    trail.initialized = true;
  } else {
    for (let i = n - 1; i > 0; i--) {
      const dst = i * 3;
      const src = (i - 1) * 3;
      hist[dst] = hist[src];
      hist[dst + 1] = hist[src + 1];
      hist[dst + 2] = hist[src + 2] - driftZ;
    }
    hist[0] = headX;
    hist[1] = headY;
    hist[2] = headZ;
  }

  const posArr = trail.posAttr.array as Float32Array;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const taper = Math.sin(Math.min(1, u * 1.15) * Math.PI) * (1.0 - u * 0.55);
    const hw = Math.max(0.012, halfWidth * (0.35 + taper));
    const i3 = i * 3;
    const ang = swirlPhase - i * 0.45;
    const swirlX = Math.cos(ang) * swirlRadius * u;
    const swirlY = Math.sin(ang) * swirlRadius * u;
    const cx = hist[i3] + swirlX;
    const cy = Math.max(0.08, hist[i3 + 1] + swirlY);
    const cz = hist[i3 + 2];

    // Ribbon normal rotates slightly along vortex spiral for volumetric 3D read from any camera angle!
    const perpX = Math.cos(ang * 0.5) * hw;
    const perpY = Math.sin(ang * 0.5) * hw;

    const v0 = i * 6;
    posArr[v0] = cx - perpX;
    posArr[v0 + 1] = cy - perpY;
    posArr[v0 + 2] = cz;
    posArr[v0 + 3] = cx + perpX;
    posArr[v0 + 4] = cy + perpY;
    posArr[v0 + 5] = cz;
  }
  trail.posAttr.needsUpdate = true;
}

interface ExpandingRingSlot {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  active: boolean;
  age: number;
  maxAge: number;
  startScale: number;
  endScale: number;
  velZ: number;
  velY: number;
}

export interface AeroHydroInteractionVfxRig {
  root: THREE.Group;
  resetTrails: () => void;
  update: (params: {
    dt: number;
    elapsedSec: number;
    actorX: number;
    actorY: number;
    actorZ: number;
    actorYawRad: number;
    forwardSpeedMps: number;
    aeroColorHex: string;
    aero: AeroWingPhysicsState;
    hydro: HydroWaterPhysicsState;
  }) => void;
  getAuditSnapshot: () => {
    aeroActive: boolean;
    hydroActive: boolean;
    activeDownwashRings: number;
    activeHydroRings: number;
  };
  dispose: () => void;
}

export function createAeroHydroInteractionVfxRig(opts: {
  scene: THREE.Scene;
  isSoftwareGl: boolean;
}): AeroHydroInteractionVfxRig {
  const { scene, isSoftwareGl } = opts;
  const root = new THREE.Group();
  root.name = 'AeroHydroInteractionVfxRoot';
  scene.add(root);

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];

  // =========================================================================
  // 1. AERIAL WING / AIRFLOW INTERACTION RIG
  // =========================================================================
  const aeroGroup = new THREE.Group();
  aeroGroup.visible = false;
  root.add(aeroGroup);

  const ribbonNodes = isSoftwareGl ? 18 : 28;
  const wingRibbonL = createRibbonTrail(ribbonNodes, '#7dd3fc', 0.58);
  const wingRibbonR = createRibbonTrail(ribbonNodes, '#7dd3fc', 0.58);
  aeroGroup.add(wingRibbonL.mesh, wingRibbonR.mesh);
  disposableGeos.push(wingRibbonL.geo, wingRibbonR.geo);
  disposableMats.push(wingRibbonL.mat, wingRibbonR.mat);

  // Pool of 8 Ground-Effect Downwash Gust Pressure Rings
  const GUST_RING_COUNT = 8;
  const gustRingGeo = new THREE.TorusGeometry(1.0, 0.055, 8, isSoftwareGl ? 24 : 40);
  gustRingGeo.rotateX(Math.PI * 0.5); // flat parallel to road/ground!
  disposableGeos.push(gustRingGeo);
  const gustRings: ExpandingRingSlot[] = [];
  let gustCursor = 0;

  for (let i = 0; i < GUST_RING_COUNT; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#bae6fd'),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    disposableMats.push(mat);
    const mesh = new THREE.Mesh(gustRingGeo, mat);
    mesh.visible = false;
    aeroGroup.add(mesh);
    gustRings.push({
      mesh,
      mat,
      active: false,
      age: 0,
      maxAge: 0.72,
      startScale: 0.85,
      endScale: 5.8,
      velZ: 0,
      velY: 0,
    });
  }

  // 96 Instanced Radial Ground-Airflow Wind-Streaks & Downwash Dust Blades
  const WIND_STREAK_COUNT = isSoftwareGl ? 56 : 96;
  const windStreakGeo = new THREE.BoxGeometry(0.055, 0.032, 0.92);
  disposableGeos.push(windStreakGeo);
  const windStreakMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#e0f2fe'),
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  disposableMats.push(windStreakMat);
  const windStreakMesh = new THREE.InstancedMesh(windStreakGeo, windStreakMat, WIND_STREAK_COUNT);
  windStreakMesh.frustumCulled = false;
  aeroGroup.add(windStreakMesh);

  const windAng = new Float32Array(WIND_STREAK_COUNT);
  const windRad = new Float32Array(WIND_STREAK_COUNT);
  const windSpeed = new Float32Array(WIND_STREAK_COUNT);
  const windHeight = new Float32Array(WIND_STREAK_COUNT);

  let rng = 0x517cc1b7;
  const rand = () => {
    rng ^= rng << 13;
    rng ^= rng >>> 17;
    rng ^= rng << 5;
    return (rng >>> 0) / 4294967296;
  };

  for (let i = 0; i < WIND_STREAK_COUNT; i++) {
    windAng[i] = rand() * Math.PI * 2;
    windRad[i] = 0.5 + rand() * 5.2;
    windSpeed[i] = 4.2 + rand() * 5.5;
    windHeight[i] = 0.08 + rand() * 1.45;
  }

  // =========================================================================
  // 2. MARINE WATER-CONTACT / SEABED SILT INTERACTION RIG
  // =========================================================================
  const hydroGroup = new THREE.Group();
  hydroGroup.visible = false;
  root.add(hydroGroup);

  const wakeRibbonL = createRibbonTrail(ribbonNodes, '#38bdf8', 0.44);
  const wakeRibbonR = createRibbonTrail(ribbonNodes, '#38bdf8', 0.44);
  hydroGroup.add(wakeRibbonL.mesh, wakeRibbonR.mesh);
  disposableGeos.push(wakeRibbonL.geo, wakeRibbonR.geo);
  disposableMats.push(wakeRibbonL.mat, wakeRibbonR.mat);

  // Pool of 8 Underwater Toroidal Cavitation Vortex Rings
  const HYDRO_RING_COUNT = 8;
  const hydroRingGeo = new THREE.TorusGeometry(0.85, 0.065, 8, isSoftwareGl ? 22 : 36);
  disposableGeos.push(hydroRingGeo);
  const hydroRings: ExpandingRingSlot[] = [];
  let hydroRingCursor = 0;

  for (let i = 0; i < HYDRO_RING_COUNT; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#67e8f9'),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    disposableMats.push(mat);
    const mesh = new THREE.Mesh(hydroRingGeo, mat);
    mesh.visible = false;
    hydroGroup.add(mesh);
    hydroRings.push({
      mesh,
      mat,
      active: false,
      age: 0,
      maxAge: 1.05,
      startScale: 0.72,
      endScale: 3.45,
      velZ: -4.2,
      velY: 0.65,
    });
  }

  // 84 Instanced Billowing Seabed Sand / Silt Contact Plumes
  const SILT_COUNT = isSoftwareGl ? 48 : 84;
  const siltGeo = new THREE.IcosahedronGeometry(0.24, 1);
  disposableGeos.push(siltGeo);
  const siltMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#3898b8'),
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  disposableMats.push(siltMat);
  const siltMesh = new THREE.InstancedMesh(siltGeo, siltMat, SILT_COUNT);
  siltMesh.frustumCulled = false;
  hydroGroup.add(siltMesh);

  const siltPos = new Float32Array(SILT_COUNT * 3);
  const siltVel = new Float32Array(SILT_COUNT * 3);
  const siltLife = new Float32Array(SILT_COUNT);
  const siltScale = new Float32Array(SILT_COUNT);

  for (let i = 0; i < SILT_COUNT; i++) {
    siltLife[i] = rand();
    siltScale[i] = 0.55 + rand() * 1.15;
    const i3 = i * 3;
    const a = rand() * Math.PI * 2;
    const r = 0.6 + rand() * 3.4;
    siltPos[i3] = Math.cos(a) * r;
    siltPos[i3 + 1] = 0.14 + rand() * 1.6;
    siltPos[i3 + 2] = Math.sin(a) * r;
    siltVel[i3] = Math.cos(a) * (0.8 + rand() * 1.4);
    siltVel[i3 + 1] = 0.55 + rand() * 0.95;
    siltVel[i3 + 2] = -1.2 - rand() * 1.8;
  }

  // Zero-GC scratch objects
  const dummyMat = new THREE.Matrix4();
  const dummyPos = new THREE.Vector3();
  const dummyQuat = new THREE.Quaternion();
  const dummyEuler = new THREE.Euler();
  const dummyScale = new THREE.Vector3();
  const scratchColor = new THREE.Color();
  const skyTintColor = new THREE.Color('#e0f2fe');

  let lastAeroActive = false;
  let lastHydroActive = false;

  const resetTrails = () => {
    wingRibbonL.initialized = false;
    wingRibbonR.initialized = false;
    wakeRibbonL.initialized = false;
    wakeRibbonR.initialized = false;
    for (const r of gustRings) {
      r.active = false;
      r.mesh.visible = false;
    }
    for (const r of hydroRings) {
      r.active = false;
      r.mesh.visible = false;
    }
  };

  const update: AeroHydroInteractionVfxRig['update'] = ({
    dt,
    elapsedSec,
    actorX,
    actorY,
    actorZ,
    actorYawRad,
    forwardSpeedMps,
    aeroColorHex,
    aero,
    hydro,
  }) => {
    const safeDt = Math.min(0.06, Math.max(0.001, dt));
    const cosY = Math.cos(actorYawRad);
    const sinY = Math.sin(actorYawRad);

    // -----------------------------------------------------------------------
    // A. AERIAL WING / AIRFLOW INTERACTION UPDATE
    // -----------------------------------------------------------------------
    aeroGroup.visible = aero.active;
    if (aero.active !== lastAeroActive) {
      lastAeroActive = aero.active;
      wingRibbonL.initialized = false;
      wingRibbonR.initialized = false;
    }

    if (aero.active) {
      scratchColor.set(aeroColorHex);
      wingRibbonL.mat.color.copy(scratchColor).lerp(skyTintColor, 0.35);
      wingRibbonR.mat.color.copy(wingRibbonL.mat.color);
      const ribOpacity = Math.min(0.62, 0.14 + aero.vortexStrength01 * 0.44);
      wingRibbonL.mat.opacity = ribOpacity;
      wingRibbonR.mat.opacity = ribOpacity;

      // Transform local wingtips into world coordinates
      const lx = aero.tipLeftLocal[0];
      const ly = aero.tipLeftLocal[1];
      const lz = aero.tipLeftLocal[2];
      const rx = aero.tipRightLocal[0];
      const ry = aero.tipRightLocal[1];
      const rz = aero.tipRightLocal[2];

      const tipLX = actorX + lx * cosY + lz * sinY;
      const tipLY = actorY + ly;
      const tipLZ = actorZ - lx * sinY + lz * cosY;

      const tipRX = actorX + rx * cosY + rz * sinY;
      const tipRY = actorY + ry;
      const tipRZ = actorZ - rx * sinY + rz * cosY;

      const airflowDriftZ = (4.8 + Math.abs(forwardSpeedMps) * 0.52) * safeDt;
      const hw = 0.08 + aero.vortexStrength01 * 0.14;
      const swirlR = 0.12 + aero.downstrokePower01 * 0.22;

      stepRibbonTrail(wingRibbonL, tipLX, tipLY, tipLZ, airflowDriftZ, elapsedSec * 7.5, hw, swirlR);
      stepRibbonTrail(wingRibbonR, tipRX, tipRY, tipRZ, airflowDriftZ, -elapsedSec * 7.5, hw, swirlR);

      // Spawn a Ground-Effect Downwash Pressure Ring on every power downstroke!
      if (aero.downstrokeGustTrigger && aero.downwashIntensity01 > 0.18) {
        const slot = gustRings[gustCursor];
        gustCursor = (gustCursor + 1) % GUST_RING_COUNT;
        slot.active = true;
        slot.age = 0;
        slot.maxAge = 0.68;
        slot.startScale = 0.85;
        slot.endScale = 4.6 + aero.downwashIntensity01 * 2.4;
        slot.velZ = -Math.max(2.5, Math.abs(forwardSpeedMps) * 0.35);
        slot.velY = 0.18;
        slot.mesh.position.set(actorX, 0.08, actorZ);
        slot.mesh.scale.setScalar(slot.startScale);
        slot.mat.color.copy(wingRibbonL.mat.color);
        slot.mesh.visible = true;
      }

      for (let i = 0; i < GUST_RING_COUNT; i++) {
        const r = gustRings[i];
        if (!r.active) continue;
        r.age += safeDt;
        const u = r.age / r.maxAge;
        if (u >= 1.0) {
          r.active = false;
          r.mesh.visible = false;
          continue;
        }
        const eased = 1.0 - (1.0 - u) * (1.0 - u);
        const s = r.startScale + (r.endScale - r.startScale) * eased;
        r.mesh.scale.set(s, 1.0, s);
        r.mesh.position.z += r.velZ * safeDt;
        r.mesh.position.y = 0.08 + u * 0.32;
        r.mat.opacity = (1.0 - u) * (1.0 - u) * 0.46;
      }

      // Radial Ground-Airflow Wind Streaks & Downwash Dust Blades
      const wash = 0.25 + aero.downwashIntensity01 * 0.95;
      windStreakMat.opacity = Math.min(0.52, 0.12 + aero.downwashIntensity01 * 0.36);
      windStreakMat.color.copy(wingRibbonL.mat.color);

      for (let i = 0; i < WIND_STREAK_COUNT; i++) {
        windRad[i] += windSpeed[i] * wash * safeDt;
        if (windRad[i] > 6.2) {
          windRad[i] = 0.45 + rand() * 0.85;
          windAng[i] = rand() * Math.PI * 2;
          windHeight[i] = 0.08 + rand() * (0.45 + aero.downwashIntensity01 * 1.15);
        }
        const a = windAng[i];
        const r = windRad[i];
        const wx = actorX + Math.cos(a) * r;
        const wz = actorZ + Math.sin(a) * r - Math.min(3.5, Math.abs(forwardSpeedMps) * 0.14);
        const wy = Math.max(0.06, windHeight[i] * (1.0 - (r / 6.8) * 0.55));
        const fade = Math.sin(Math.min(1, r / 6.2) * Math.PI);

        dummyPos.set(wx, wy, wz);
        // Orient blade tangent-outward along radial gust direction!
        dummyEuler.set(0, Math.atan2(Math.cos(a), Math.sin(a)), 0);
        dummyQuat.setFromEuler(dummyEuler);
        dummyScale.set(0.75 + wash * 0.5, 0.65, (0.65 + wash * 1.25) * fade);
        dummyMat.compose(dummyPos, dummyQuat, dummyScale);
        windStreakMesh.setMatrixAt(i, dummyMat);
      }
      windStreakMesh.instanceMatrix.needsUpdate = true;
    }

    // -----------------------------------------------------------------------
    // B. MARINE WATER-CONTACT & SEABED SILT INTERACTION UPDATE
    // -----------------------------------------------------------------------
    hydroGroup.visible = hydro.active;
    if (hydro.active !== lastHydroActive) {
      lastHydroActive = hydro.active;
      wakeRibbonL.initialized = false;
      wakeRibbonR.initialized = false;
    }

    if (hydro.active) {
      const wakeOp = Math.min(0.62, 0.16 + hydro.wakeTurbulence01 * 0.42);
      wakeRibbonL.mat.opacity = wakeOp;
      wakeRibbonR.mat.opacity = wakeOp;

      const wlx = hydro.wakeLeftLocal[0];
      const wly = hydro.wakeLeftLocal[1];
      const wlz = hydro.wakeLeftLocal[2];
      const wrx = hydro.wakeRightLocal[0];
      const wry = hydro.wakeRightLocal[1];
      const wrz = hydro.wakeRightLocal[2];

      const headLX = actorX + wlx * cosY + wlz * sinY;
      const headLY = actorY + wly;
      const headLZ = actorZ - wlx * sinY + wlz * cosY;

      const headRX = actorX + wrx * cosY + wrz * sinY;
      const headRY = actorY + wry;
      const headRZ = actorZ - wrx * sinY + wrz * cosY;

      const waterDriftZ = (3.4 + Math.abs(hydro.fluidSpeedMps) * 0.48) * safeDt;
      const whw = 0.11 + hydro.wakeTurbulence01 * 0.16;
      const wSwirl = 0.14 + hydro.wakeTurbulence01 * 0.24;

      stepRibbonTrail(wakeRibbonL, headLX, headLY, headLZ, waterDriftZ, elapsedSec * 5.2, whw, wSwirl);
      stepRibbonTrail(wakeRibbonR, headRX, headRY, headRZ, waterDriftZ, -elapsedSec * 5.2, whw, wSwirl);

      // Emit 3D Underwater Toroidal Cavitation Vortex Ring on stroke peaks!
      if (hydro.vortexRingTrigger) {
        const slot = hydroRings[hydroRingCursor];
        hydroRingCursor = (hydroRingCursor + 1) % HYDRO_RING_COUNT;
        slot.active = true;
        slot.age = 0;
        slot.maxAge = 1.12;
        slot.startScale = 0.72;
        slot.endScale = 3.2 + hydro.wakeTurbulence01 * 1.4;
        slot.velZ = -(3.2 + Math.abs(hydro.fluidSpeedMps) * 0.35);
        slot.velY = 0.45;
        slot.mesh.position.set(actorX, Math.max(0.85, actorY + 1.35), actorZ - 1.35);
        slot.mesh.rotation.set(0.18, actorYawRad, 0);
        slot.mesh.scale.setScalar(slot.startScale);
        slot.mesh.visible = true;
      }

      for (let i = 0; i < HYDRO_RING_COUNT; i++) {
        const r = hydroRings[i];
        if (!r.active) continue;
        r.age += safeDt;
        const u = r.age / r.maxAge;
        if (u >= 1.0) {
          r.active = false;
          r.mesh.visible = false;
          continue;
        }
        const s = r.startScale + (r.endScale - r.startScale) * Math.sqrt(u);
        r.mesh.scale.setScalar(s);
        r.mesh.position.z += r.velZ * safeDt;
        r.mesh.position.y += r.velY * safeDt;
        r.mat.opacity = (1.0 - u) * (1.0 - u) * 0.48;
      }

      // Billowing Seabed Sand / Silt Contact Plumes kicked up near the ocean floor!
      const siltPower = hydro.siltPlumeIntensity01;
      siltMat.opacity = Math.min(0.36, 0.08 + siltPower * 0.26);
      for (let i = 0; i < SILT_COUNT; i++) {
        siltLife[i] += safeDt * (0.48 + siltPower * 0.65);
        const i3 = i * 3;
        if (siltLife[i] >= 1.0) {
          siltLife[i] = 0;
          const a = rand() * Math.PI * 2;
          const spawnR = 0.5 + rand() * 2.4;
          siltPos[i3] = actorX + Math.cos(a) * spawnR;
          siltPos[i3 + 1] = 0.12 + rand() * 0.32;
          siltPos[i3 + 2] = actorZ + Math.sin(a) * spawnR;
          siltVel[i3] = Math.cos(a) * (1.1 + siltPower * 2.2);
          siltVel[i3 + 1] = 0.48 + siltPower * 1.15;
          siltVel[i3 + 2] = -(1.4 + Math.abs(hydro.fluidSpeedMps) * 0.32);
        } else {
          // Quadratic fluid drag slows silt outward burst into lazy drifting underwater cloud!
          const drag = Math.exp(-safeDt * 1.45);
          siltVel[i3] *= drag;
          siltVel[i3 + 1] *= Math.exp(-safeDt * 0.65);
          siltPos[i3] += siltVel[i3] * safeDt;
          siltPos[i3 + 1] += siltVel[i3 + 1] * safeDt;
          siltPos[i3 + 2] += siltVel[i3 + 2] * safeDt;
        }

        const life = siltLife[i];
        const env = Math.sin(life * Math.PI) * (0.35 + siltPower * 0.85);
        const sc = siltScale[i] * (0.6 + life * 1.65) * env;
        dummyPos.set(siltPos[i3], siltPos[i3 + 1], siltPos[i3 + 2]);
        dummyEuler.set(life * 2.4, i * 0.7, life * 1.5);
        dummyQuat.setFromEuler(dummyEuler);
        dummyScale.set(sc * 1.35, sc * 0.72, sc * 1.35);
        dummyMat.compose(dummyPos, dummyQuat, dummyScale);
        siltMesh.setMatrixAt(i, dummyMat);
      }
      siltMesh.instanceMatrix.needsUpdate = true;
    }
  };

  return {
    root,
    resetTrails,
    update,
    getAuditSnapshot: () => ({
      aeroActive: aeroGroup.visible,
      hydroActive: hydroGroup.visible,
      activeDownwashRings: gustRings.filter((r) => r.active).length,
      activeHydroRings: hydroRings.filter((r) => r.active).length,
    }),
    dispose: () => {
      scene.remove(root);
      windStreakMesh.dispose();
      siltMesh.dispose();
      for (const g of disposableGeos) g.dispose();
      for (const m of disposableMats) m.dispose();
    },
  };
}
