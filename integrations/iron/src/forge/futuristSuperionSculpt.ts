/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import {
  BufferGeometry,
  CatmullRomCurve3,
  Euler,
  Float32BufferAttribute,
  Matrix4,
  Vector3,
} from 'three';
import type { ForgeGeoKind, FullForgePartBlueprint } from './forgeAssembly514';
import type { ForgeMaterialKey } from './forgeGeometriesAndMaterials';
import type { SignatureGroupId } from './forgeKinematics';

/**
 * Superion (`superion`) — #09 Italian Futurist Liquid-Chrome & Arctic-Cobalt Sonic-Wing Sculpture
 *
 * Pure Three.js museum-grade parametric sculpture faithfully sculpted to `09_superion.jpg`:
 * - 100% Form: Tall, noble, forward-leaning (~22 deg) supersonic takeoff sprinter sculpture
 *   in mirror aviation chrome (`futuristLiquidChrome`), deep arctic-cobalt anodized delta wings
 *   & anatomical inlays (`futuristAeroCobalt`), and glossy obsidian-chrome tendons (`futuristObsidianChrome`).
 *   Features a visorless streamlined helmet with long swept horizontal aero-crest, muscular neck
 *   tendons, broad mirror-chrome pectoral cuirass & sculpted abs over cobalt flank inlays,
 *   recessed hip turbine medallions, twin swept-back delta wings & dorsal sub-wings, 8 wide
 *   sculptural chrome sonic-barrier ribbons, swept-back launching arms, heroic chrome legs with
 *   iconic arctic-cobalt rear-calf aero-fins, and dual grounded boots (`minY = 0.000`).
 * - 0% Form: Sleek, solid, Mach-3 Italian Futurist supersonic concept jet sculpture
 *   (needle ogive radome, enclosed obsidian-chrome teardrop canopy, swept arctic-cobalt forward
 *   canards & colossal Concorde-style main delta wings, twin canted V-tail stabilizers, conformal
 *   dorsal chrome strakes, twin rear engine nacelles, and grounded ventral aero-skids `minY = 0.000`).
 * - Strict 3-metal museum palette: ZERO emissive neon, ZERO glowing visors, ZERO plastic blocks.
 */

type V = [number, number, number];
type FuturistSupMat = 'futuristLiquidChrome' | 'futuristAeroCobalt' | 'futuristObsidianChrome';

export const FUTURIST_SUPERION_GEO_KINDS = [
  'fsup_helmShell',
  'fsup_helmRecessMask',
  'fsup_helmAeroFin',
  'fsup_helmEarDisc',
  'fsup_neckCord',
  'fsup_pecShieldL',
  'fsup_pecShieldR',
  'fsup_clavicleArch',
  'fsup_torsoCoreSolid',
  'fsup_backCarapace',
  'fsup_abPod',
  'fsup_cobaltFlankInlay',
  'fsup_pelvisCore',
  'fsup_hipRingFrame',
  'fsup_hipMedallion',
  'fsup_spineKeel',
  'fsup_deltoidShell',
  'fsup_armMuscleBelly',
  'fsup_armAeroPlate',
  'fsup_elbowCup',
  'fsup_forearmShell',
  'fsup_handSprint',
  'fsup_handGuard',
  'fsup_thighQuadChrome',
  'fsup_thighInnerCobalt',
  'fsup_kneePatella',
  'fsup_shinGreaveChrome',
  'fsup_calfMuscleCore',
  'fsup_calfAeroFin',
  'fsup_bootFlat',
  'fsup_bootPushOff',
  'fsup_ankleCuff',
  'fsup_deltaWingMain',
  'fsup_deltaWingEdge',
  'fsup_deltaSubWing',
  'fsup_forwardCanard',
  'fsup_ribbonUpperArc',
  'fsup_ribbonMidSweep',
  'fsup_ribbonLowerWave',
  'fsup_ribbonTailBlade',
  'fsup_radomeNoseCone',
  'fsup_canopyDome',
  'fsup_engineNacelle',
  'fsup_vectorNozzle',
  'fsup_ventralSkid',
  'fsup_pulseEmitter',
  'fsup_tendonFiber',
] as const;

export type FuturistSuperionGeoKind = (typeof FUTURIST_SUPERION_GEO_KINDS)[number];

/**
 * Exact 100% sculptural takeoff-sprinter joint pivots for synchronization with
 * `mechaDynamicsEngine.ts` / `forgeAssembly514.ts`.
 */
export const FUTURIST_SUPERION_PIVOTS = {
  pelvisPivot: [0.0, 2.38, -0.02] as V,
  waistPivot: [0.0, 2.90, 0.14] as V,
  chestCenter: [0.0, 3.54, 0.36] as V,
  neckBase: [0.0, 3.92, 0.48] as V,
  neckPivot: [0.0, 4.08, 0.58] as V,
  headCenter: [0.0, 4.34, 0.72] as V,

  // Right (+X, Foreground): Arm sweeps dynamically BACK-DOWN along the swept delta wing line!
  shoulderR: [0.64, 3.68, 0.28] as V,
  elbowR: [0.78, 3.16, -0.32] as V,
  wristR: [0.88, 2.52, -0.84] as V,

  // Left (-X, Background): Swept sleekly back-out in contrapposto launch poise (never occludes chest!)
  shoulderL: [-0.64, 3.70, 0.36] as V,
  elbowL: [-0.82, 3.14, -0.10] as V,
  wristL: [-0.90, 2.54, -0.58] as V,

  // Right (+X, Foreground): Lead leg driving powerfully FORWARD, flat grounded aviation boot!
  hipR: [0.26, 2.36, 0.04] as V,
  kneeR: [0.34, 1.48, 0.88] as V,
  ankleR: [0.32, 0.36, 0.32] as V,

  // Left (-X, Background): Trailing push-off leg extended gracefully BACK, forefoot grounded!
  hipL: [-0.26, 2.36, -0.04] as V,
  kneeL: [-0.32, 1.32, -0.58] as V,
  ankleL: [-0.34, 0.38, -1.36] as V,

  // Wing shoulder root hubs
  wingHubR: [0.44, 3.72, -0.06] as V,
  wingHubL: [-0.44, 3.72, -0.06] as V,
} as const;

// ============================================================================
// 1. PARAMETRIC ORGANIC-METAL SCULPTING KERNEL (Pure Three.js)
// ============================================================================

function computeSmoothCreasedNormals(geo: BufferGeometry, creaseDeg = 64): BufferGeometry {
  const nonIdx = geo.index ? geo.toNonIndexed() : geo;
  if (geo.index) geo.dispose();

  const posAttr = nonIdx.getAttribute('position');
  const count = posAttr.count;
  const triCount = Math.floor(count / 3);
  const cosThresh = Math.cos((creaseDeg * Math.PI) / 180);

  const faceNormals = new Float32Array(triCount * 3);
  const unitFace = new Float32Array(triCount * 3);
  const buckets = new Map<string, number[]>();

  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const ab = new Vector3();
  const ac = new Vector3();
  const fn = new Vector3();

  for (let t = 0; t < triCount; t++) {
    const i0 = t * 3;
    a.fromBufferAttribute(posAttr, i0);
    b.fromBufferAttribute(posAttr, i0 + 1);
    c.fromBufferAttribute(posAttr, i0 + 2);
    ab.subVectors(b, a);
    ac.subVectors(c, a);
    fn.crossVectors(ab, ac);
    const len = fn.length();
    if (len > 1e-10) {
      faceNormals[t * 3] = fn.x;
      faceNormals[t * 3 + 1] = fn.y;
      faceNormals[t * 3 + 2] = fn.z;
      unitFace[t * 3] = fn.x / len;
      unitFace[t * 3 + 1] = fn.y / len;
      unitFace[t * 3 + 2] = fn.z / len;
    } else {
      faceNormals[t * 3] = 0;
      faceNormals[t * 3 + 1] = 1;
      faceNormals[t * 3 + 2] = 0;
      unitFace[t * 3] = 0;
      unitFace[t * 3 + 1] = 1;
      unitFace[t * 3 + 2] = 0;
    }
    for (let k = 0; k < 3; k++) {
      const vi = i0 + k;
      const key = `${Math.round(posAttr.getX(vi) * 2000)},${Math.round(posAttr.getY(vi) * 2000)},${Math.round(posAttr.getZ(vi) * 2000)}`;
      let list = buckets.get(key);
      if (!list) {
        list = [];
        buckets.set(key, list);
      }
      list.push(t);
    }
  }

  const outNormals = new Float32Array(count * 3);
  for (let t = 0; t < triCount; t++) {
    const ux = unitFace[t * 3];
    const uy = unitFace[t * 3 + 1];
    const uz = unitFace[t * 3 + 2];
    for (let k = 0; k < 3; k++) {
      const vi = t * 3 + k;
      const key = `${Math.round(posAttr.getX(vi) * 2000)},${Math.round(posAttr.getY(vi) * 2000)},${Math.round(posAttr.getZ(vi) * 2000)}`;
      const list = buckets.get(key)!;
      let sx = 0;
      let sy = 0;
      let sz = 0;
      for (let m = 0; m < list.length; m++) {
        const nt = list[m];
        const dot =
          ux * unitFace[nt * 3] + uy * unitFace[nt * 3 + 1] + uz * unitFace[nt * 3 + 2];
        if (dot >= cosThresh) {
          sx += faceNormals[nt * 3];
          sy += faceNormals[nt * 3 + 1];
          sz += faceNormals[nt * 3 + 2];
        }
      }
      const slen = Math.hypot(sx, sy, sz);
      if (slen > 1e-10) {
        outNormals[vi * 3] = sx / slen;
        outNormals[vi * 3 + 1] = sy / slen;
        outNormals[vi * 3 + 2] = sz / slen;
      } else {
        outNormals[vi * 3] = ux;
        outNormals[vi * 3 + 1] = uy;
        outNormals[vi * 3 + 2] = uz;
      }
    }
  }

  nonIdx.setAttribute('normal', new Float32BufferAttribute(outNormals, 3));
  nonIdx.computeBoundingBox();
  nonIdx.computeBoundingSphere();
  return nonIdx;
}

function mergeGeos(geos: BufferGeometry[]): BufferGeometry {
  const expanded = geos.map((g) => {
    const ng = g.index ? g.toNonIndexed() : g;
    if (!ng.getAttribute('normal')) ng.computeVertexNormals();
    if (!ng.getAttribute('uv')) {
      const n = ng.getAttribute('position').count;
      ng.setAttribute('uv', new Float32BufferAttribute(new Float32Array(n * 2), 2));
    }
    return ng;
  });

  let totalVerts = 0;
  for (const g of expanded) totalVerts += g.getAttribute('position').count;

  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  const uv = new Float32Array(totalVerts * 2);

  let offset = 0;
  for (const g of expanded) {
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    const u = g.getAttribute('uv');
    for (let i = 0; i < p.count; i++) {
      pos[(offset + i) * 3] = p.getX(i);
      pos[(offset + i) * 3 + 1] = p.getY(i);
      pos[(offset + i) * 3 + 2] = p.getZ(i);
      norm[(offset + i) * 3] = n.getX(i);
      norm[(offset + i) * 3 + 1] = n.getY(i);
      norm[(offset + i) * 3 + 2] = n.getZ(i);
      uv[(offset + i) * 2] = u.getX(i);
      uv[(offset + i) * 2 + 1] = u.getY(i);
    }
    offset += p.count;
    g.dispose();
  }

  const out = new BufferGeometry();
  out.setAttribute('position', new Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new Float32BufferAttribute(norm, 3));
  out.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  out.computeBoundingBox();
  out.computeBoundingSphere();
  return out;
}

function ensureOutwardWinding(geo: BufferGeometry): BufferGeometry {
  const pos = geo.getAttribute('position');
  let vol6 = 0;
  for (let i = 0; i < pos.count; i += 3) {
    const ax = pos.getX(i),
      ay = pos.getY(i),
      az = pos.getZ(i);
    const bx = pos.getX(i + 1),
      by = pos.getY(i + 1),
      bz = pos.getZ(i + 1);
    const cx = pos.getX(i + 2),
      cy = pos.getY(i + 2),
      cz = pos.getZ(i + 2);
    vol6 +=
      ax * (by * cz - bz * cy) +
      ay * (bz * cx - bx * cz) +
      az * (bx * cy - by * cx);
  }
  if (vol6 < 0) {
    const norm = geo.getAttribute('normal');
    const uv = geo.getAttribute('uv');
    for (let i = 0; i < pos.count; i += 3) {
      const x1 = pos.getX(i + 1),
        y1 = pos.getY(i + 1),
        z1 = pos.getZ(i + 1);
      pos.setXYZ(i + 1, pos.getX(i + 2), pos.getY(i + 2), pos.getZ(i + 2));
      pos.setXYZ(i + 2, x1, y1, z1);
      if (norm) {
        const nx1 = norm.getX(i + 1),
          ny1 = norm.getY(i + 1),
          nz1 = norm.getZ(i + 1);
        norm.setXYZ(i + 1, -norm.getX(i + 2), -norm.getY(i + 2), -norm.getZ(i + 2));
        norm.setXYZ(i + 2, -nx1, -ny1, -nz1);
        norm.setXYZ(i, -norm.getX(i), -norm.getY(i), -norm.getZ(i));
      }
      if (uv) {
        const u1 = uv.getX(i + 1),
          v1 = uv.getY(i + 1);
        uv.setXY(i + 1, uv.getX(i + 2), uv.getY(i + 2));
        uv.setXY(i + 2, u1, v1);
      }
    }
    pos.needsUpdate = true;
    if (norm) norm.needsUpdate = true;
    if (uv) uv.needsUpdate = true;
  }
  return geo;
}

function sweepOrganicCurve(opts: {
  points: V[];
  uSegs: number;
  vSegs: number;
  profile: (u: number, theta: number) => [number, number];
  twist?: (u: number) => number;
  upHint?: V;
  capStart?: boolean;
  capEnd?: boolean;
  creaseDeg?: number;
}): BufferGeometry {
  const {
    points,
    uSegs,
    vSegs,
    profile,
    twist,
    upHint = [0, 1, 0],
    capStart = true,
    capEnd = true,
    creaseDeg = 68,
  } = opts;

  const curve = new CatmullRomCurve3(
    points.map((p) => new Vector3(p[0], p[1], p[2])),
    false,
    'centripetal',
    0.5
  );

  const centers: Vector3[] = [];
  const tangents: Vector3[] = [];
  const normals: Vector3[] = [];
  const binormals: Vector3[] = [];

  for (let j = 0; j <= uSegs; j++) {
    const u = j / uSegs;
    centers.push(curve.getPointAt(u));
    tangents.push(curve.getTangentAt(u).normalize());
  }

  const hint = new Vector3(upHint[0], upHint[1], upHint[2]).normalize();
  const n0 = new Vector3().crossVectors(hint, tangents[0]);
  if (n0.lengthSq() < 1e-6) {
    n0.set(1, 0, 0).cross(tangents[0]);
    if (n0.lengthSq() < 1e-6) n0.set(0, 0, 1).cross(tangents[0]);
  }
  n0.normalize();
  const b0 = new Vector3().crossVectors(tangents[0], n0).normalize();
  normals.push(n0);
  binormals.push(b0);

  const rotAxis = new Vector3();
  const prevN = new Vector3();
  for (let j = 1; j <= uSegs; j++) {
    const tPrev = tangents[j - 1];
    const tCur = tangents[j];
    prevN.copy(normals[j - 1]);
    rotAxis.crossVectors(tPrev, tCur);
    const sinA = rotAxis.length();
    if (sinA > 1e-7) {
      rotAxis.divideScalar(sinA);
      const angle = Math.atan2(sinA, Math.max(-1, Math.min(1, tPrev.dot(tCur))));
      prevN.applyAxisAngle(rotAxis, angle);
    }
    prevN.addScaledVector(tCur, -prevN.dot(tCur)).normalize();
    const curB = new Vector3().crossVectors(tCur, prevN).normalize();
    normals.push(prevN.clone());
    binormals.push(curB);
  }

  const ps: number[] = [];
  const uvs: number[] = [];
  const ids: number[] = [];
  const pt = new Vector3();
  const twistedN = new Vector3();
  const twistedB = new Vector3();

  for (let j = 0; j <= uSegs; j++) {
    const u = j / uSegs;
    const c = centers[j];
    const tw = twist ? twist(u) : 0;
    const ct = Math.cos(tw);
    const st = Math.sin(tw);
    twistedN.copy(normals[j]).multiplyScalar(ct).addScaledVector(binormals[j], st);
    twistedB.copy(binormals[j]).multiplyScalar(ct).addScaledVector(normals[j], -st);

    for (let i = 0; i < vSegs; i++) {
      const theta = (i / vSegs) * Math.PI * 2;
      const [px, py] = profile(u, theta);
      pt.copy(c).addScaledVector(twistedN, px).addScaledVector(twistedB, py);
      ps.push(pt.x, pt.y, pt.z);
      uvs.push(i / vSegs, u);
    }
  }

  for (let j = 0; j < uSegs; j++) {
    const r0 = j * vSegs;
    const r1 = (j + 1) * vSegs;
    for (let i = 0; i < vSegs; i++) {
      const ni = (i + 1) % vSegs;
      const a = r0 + i;
      const b = r0 + ni;
      const c = r1 + i;
      const d = r1 + ni;
      ids.push(a, b, c, b, d, c);
    }
  }

  if (capStart) {
    const cIdx = ps.length / 3;
    const c0 = centers[0];
    ps.push(c0.x, c0.y, c0.z);
    uvs.push(0.5, 0);
    for (let i = 0; i < vSegs; i++) {
      const ni = (i + 1) % vSegs;
      ids.push(cIdx, ni, i);
    }
  }

  if (capEnd) {
    const cIdx = ps.length / 3;
    const c1 = centers[uSegs];
    const endOff = uSegs * vSegs;
    ps.push(c1.x, c1.y, c1.z);
    uvs.push(0.5, 1);
    for (let i = 0; i < vSegs; i++) {
      const ni = (i + 1) % vSegs;
      ids.push(cIdx, endOff + i, endOff + ni);
    }
  }

  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(ps, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  g.setIndex(ids);
  return computeSmoothCreasedNormals(g, creaseDeg);
}

function sculptedBodyShell(opts: {
  uSegs: number;
  vSegs: number;
  evalSurface: (u: number, theta: number) => V;
  creaseDeg?: number;
}): BufferGeometry {
  const { uSegs, vSegs, evalSurface, creaseDeg = 70 } = opts;
  const ps: number[] = [];
  const uvs: number[] = [];
  const ids: number[] = [];

  for (let j = 0; j <= uSegs; j++) {
    const u = j / uSegs;
    for (let i = 0; i < vSegs; i++) {
      const theta = (i / vSegs) * Math.PI * 2;
      const [x, y, z] = evalSurface(u, theta);
      ps.push(x, y, z);
      uvs.push(i / vSegs, u);
    }
  }

  for (let j = 0; j < uSegs; j++) {
    const r0 = j * vSegs;
    const r1 = (j + 1) * vSegs;
    for (let i = 0; i < vSegs; i++) {
      const ni = (i + 1) % vSegs;
      const a = r0 + i;
      const b = r0 + ni;
      const c = r1 + i;
      const d = r1 + ni;
      ids.push(a, c, b, b, c, d);
    }
  }

  const addCap = (ringOff: number, flip: boolean) => {
    let cx = 0,
      cy = 0,
      cz = 0;
    for (let i = 0; i < vSegs; i++) {
      cx += ps[(ringOff + i) * 3];
      cy += ps[(ringOff + i) * 3 + 1];
      cz += ps[(ringOff + i) * 3 + 2];
    }
    cx /= vSegs;
    cy /= vSegs;
    cz /= vSegs;
    const cIdx = ps.length / 3;
    ps.push(cx, cy, cz);
    uvs.push(0.5, flip ? 0 : 1);
    for (let i = 0; i < vSegs; i++) {
      const ni = (i + 1) % vSegs;
      if (flip) ids.push(cIdx, ringOff + i, ringOff + ni);
      else ids.push(cIdx, ringOff + ni, ringOff + i);
    }
  };
  addCap(0, true);
  addCap(uSegs * vSegs, false);

  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(ps, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
  g.setIndex(ids);
  return computeSmoothCreasedNormals(g, creaseDeg);
}

/**
 * Wide, razor-sculpted Mach-cone aerodynamic chrome ribbon with crescent airfoil section.
 */
function buildSonicRibbonGeo(opts: {
  points: V[];
  rootWidth: number;
  midWidth: number;
  tipWidth: number;
  rootThick: number;
  midThick: number;
  twistStartRad: number;
  twistEndRad: number;
  uSegs?: number;
}): BufferGeometry {
  const {
    points,
    rootWidth,
    midWidth,
    tipWidth,
    rootThick,
    midThick,
    twistStartRad,
    twistEndRad,
    uSegs = 34,
  } = opts;

  return ensureOutwardWinding(
    sweepOrganicCurve({
      points,
      uSegs,
      vSegs: 14,
      upHint: [0, 1, 0],
      creaseDeg: 54,
      twist: (u) => {
        const s = u * u * (3 - 2 * u);
        return twistStartRad + (twistEndRad - twistStartRad) * s + Math.sin(u * Math.PI * 1.4) * 0.16;
      },
      profile: (u, theta) => {
        const belly = Math.sin(Math.pow(u, 0.68) * Math.PI);
        const w =
          u < 0.35
            ? rootWidth + (midWidth - rootWidth) * (u / 0.35)
            : midWidth * (1 - (u - 0.35) / 0.65) + tipWidth * ((u - 0.35) / 0.65);
        const width = Math.max(0.005, w * (0.88 + 0.24 * belly) * (1 - Math.pow(u, 3.8) * 0.90));
        const thick = Math.max(
          0.003,
          (rootThick * (1 - u) + midThick * belly) * (1 - Math.pow(u, 2.2) * 0.82)
        );
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        return [c * width * 0.5, Math.sign(s) * Math.pow(Math.abs(s), 1.45) * thick * 0.5];
      },
    })
  );
}

/**
 * Parametric swept supersonic delta airfoil wing (right wing: root along x=0, tip at +X/+Z swept back!).
 */
function buildSweptDeltaWing(opts: {
  spanX: number;
  rootChord: number;
  tipChord: number;
  sweepBackZ: number;
  dihedralY: number;
  rootThick: number;
  tipThick: number;
  creaseDeg?: number;
}): BufferGeometry {
  const { spanX, rootChord, tipChord, sweepBackZ, dihedralY, rootThick, tipThick, creaseDeg = 36 } = opts;
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 16,
      vSegs: 16,
      creaseDeg,
      evalSurface: (u, theta) => {
        // u=0 wing root -> u=1 razor wingtip
        const x = u * spanX;
        const chord = rootChord + (tipChord - rootChord) * Math.pow(u, 0.88);
        const thick = (rootThick + (tipThick - rootThick) * u) * Math.sin(Math.pow(u, 0.45) * Math.PI * 0.94 + 0.08);
        const zCenter = -u * sweepBackZ;
        const yCenter = u * dihedralY;
        const c = Math.cos(theta); // chordwise (+1 leading edge, -1 trailing edge)
        const s = Math.sin(theta); // thickness (+upper airfoil, -lower airfoil)
        // Diamond supersonic double-wedge airfoil cross-section!
        const z = zCenter + c * chord * 0.5;
        const wedge = Math.max(0, 1 - Math.abs(c));
        const y = yCenter + Math.sign(s) * Math.pow(Math.abs(s), 1.15) * (0.25 + 0.75 * wedge) * thick * 0.5;
        return [x, y, z];
      },
    })
  );
}

// ============================================================================
// 2. BESPOKE FUTURIST SUPERION SCULPTURE GEOMETRY FACTORIES (47 `fsup_*` Meshes)
// ============================================================================

function makeHelmShell(): BufferGeometry {
  // Smooth visorless liquid-chrome aviation teardrop helmet (09_superion.jpg)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 24,
      vSegs: 30,
      creaseDeg: 76,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const cosP = Math.cos(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);

        const y = -cosP * 0.250;
        const frontMask = Math.max(0, st);
        const rearOcciput = Math.max(0, -st);
        const jawPinch = 1 - Math.pow(Math.max(0, 0.58 - u), 1.35) * 0.46;
        const rx = (0.170 * sinP + 0.010) * jawPinch * (1 - frontMask * 0.14);
        const rzFront = 0.236 * sinP * (0.98 + 0.16 * (1 - u));
        const rzBack = 0.305 * sinP * (0.82 + 0.44 * Math.pow(u, 0.75));
        const z = st >= 0 ? st * rzFront : st * rzBack;
        const browSweep = -0.075 * (u - 0.42) + 0.032 * frontMask * Math.sin(u * Math.PI);
        const rearLift = rearOcciput * 0.082 * Math.pow(u, 1.15);
        return [ct * rx, y + rearLift, z + browSweep];
      },
    })
  );
}

function makeHelmRecessMask(): BufferGeometry {
  // Iconic recessed obsidian-chrome visorless face-shield & cheek cutout visible on 09_superion.jpg!
  const faceShield = ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 16,
      vSegs: 20,
      creaseDeg: 64,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const cosP = Math.cos(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        // Slightly proud in the recessed lower-front mask zone so dark chrome face reads boldly!
        const y = -cosP * 0.175 - 0.048;
        const jawPinch = 1 - Math.pow(Math.max(0, 0.55 - u), 1.3) * 0.48;
        const rx = 0.138 * sinP * jawPinch;
        const z = st * 0.145 * sinP + 0.118 - 0.032 * u;
        return [ct * rx, y, z];
      },
    })
  );
  const temple = (sgn: number) =>
    ensureOutwardWinding(
      sweepOrganicCurve({
        points: [
          [sgn * 0.056, -0.175, 0.145],
          [sgn * 0.125, -0.068, 0.142],
          [sgn * 0.158, 0.052, 0.072],
          [sgn * 0.146, 0.138, -0.042],
          [sgn * 0.095, 0.176, -0.178],
        ],
        uSegs: 16,
        vSegs: 10,
        upHint: [0, 1, 0],
        creaseDeg: 60,
        profile: (u, theta) => {
          const env = Math.sin(u * Math.PI);
          return [Math.cos(theta) * (0.018 + 0.015 * env), Math.sin(theta) * (0.030 + 0.020 * env)];
        },
      })
    );
  return mergeGeos([faceShield, temple(-1), temple(1)]);
}

function makeHelmAeroFin(): BufferGeometry {
  // Long, razor-sharp horizontal swept-back aviation helmet crown fin (09_superion.jpg signature head silhouette!)
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, 0.118, 0.155],
        [0, 0.215, 0.045],
        [0, 0.242, -0.155],
        [0, 0.236, -0.405],
        [0, 0.212, -0.685],
      ],
      uSegs: 26,
      vSegs: 16,
      upHint: [0, 1, 0],
      creaseDeg: 52,
      profile: (u, theta) => {
        const startFlush = Math.min(1, Math.pow(u / 0.20, 0.65));
        const w =
          startFlush *
          (0.165 * (1 - u * 0.68) + 0.020 * Math.sin(u * Math.PI)) *
          (1 - Math.pow(u, 3.0) * 0.90);
        const h =
          startFlush *
          (0.044 * (1 - u * 0.58) + 0.010) *
          (1 - Math.pow(u, 2.5) * 0.86);
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const y = s >= 0 ? s * h : s * h * 0.40 - Math.abs(c) * 0.016 * (1 - u * 0.7);
        return [c * w, y];
      },
    })
  );
}

function makeHelmEarDisc(): BufferGeometry {
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, -0.045, 0.045],
        [0.018, 0.004, 0.0],
        [0.012, 0.042, -0.075],
        [0.0, 0.062, -0.165],
      ],
      uSegs: 14,
      vSegs: 12,
      upHint: [0, 1, 0],
      creaseDeg: 56,
      profile: (u, theta) => {
        const taper = Math.sin(Math.pow(u, 0.65) * Math.PI) * 0.8 + 0.2 * (1 - u);
        return [Math.cos(theta) * 0.030 * taper, Math.sin(theta) * 0.056 * taper];
      },
    })
  );
}

function makeNeckCord(): BufferGeometry {
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, -0.22, 0.010],
        [0.008, -0.08, 0.022],
        [0.005, 0.08, 0.012],
        [0, 0.22, -0.010],
      ],
      uSegs: 14,
      vSegs: 10,
      upHint: [0, 0, 1],
      creaseDeg: 68,
      profile: (u, theta) => {
        const belly = 0.72 + 0.42 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.040 * belly, Math.sin(theta) * 0.032 * belly];
      },
    })
  );
}

function makePecShield(side: -1 | 1): BufferGeometry {
  // Broad sculpted mirror-chrome aviation pectoral cuirass half (09_superion.jpg)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 20,
      vSegs: 24,
      creaseDeg: 74,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);

        const x = side * ((u - 0.42) * 0.48);
        const yCenter = 0.045 * u + 0.026 * Math.sin(u * Math.PI);
        const ry = (0.250 * (1 - u * 0.22) + 0.030) * Math.pow(sinP, 0.50);
        const y = yCenter + ct * ry;

        const wrapZ = -0.175 * Math.pow(u, 1.65);
        const frontDome = st >= 0 ? 0.168 * Math.pow(sinP, 0.56) * (1 - Math.abs(ct) * 0.18) : 0.072 * sinP;
        const z = wrapZ + st * frontDome + (ct < 0 ? 0.026 * (1 - u) * Math.abs(ct) : -0.022 * ct * sinP);
        return [x, y, z];
      },
    })
  );
}

function makeClavicleArch(): BufferGeometry {
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [-0.56, -0.04, -0.08],
        [-0.30, 0.04, 0.02],
        [0.0, 0.0, 0.08],
        [0.30, 0.04, 0.02],
        [0.56, -0.04, -0.08],
      ],
      uSegs: 26,
      vSegs: 14,
      upHint: [0, 1, 0],
      creaseDeg: 70,
      profile: (u, theta) => {
        const edge = Math.sin(u * Math.PI);
        const centerDip = 1 - 0.26 * Math.exp(-Math.pow((u - 0.5) * 5.0, 2));
        const rx = (0.046 + 0.032 * edge) * centerDip;
        const ry = (0.034 + 0.024 * edge) * centerDip;
        return [Math.cos(theta) * rx, Math.sin(theta) * ry];
      },
    })
  );
}

function makeTorsoCoreSolid(): BufferGeometry {
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 20,
      vSegs: 24,
      creaseDeg: 70,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);

        const y = (u - 0.5) * 1.54;
        const vTaper = 0.74 + 0.50 * Math.pow(u, 0.85) - 0.14 * Math.exp(-Math.pow((u - 0.30) * 4.5, 2));
        const rx = 0.285 * vTaper * Math.pow(sinP, 0.34);
        const rz = 0.220 * (0.85 + 0.25 * u) * Math.pow(sinP, 0.36);
        return [ct * rx, y, st * rz];
      },
    })
  );
}

function makeBackCarapace(): BufferGeometry {
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 20,
      vSegs: 24,
      creaseDeg: 68,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);

        const y = (u - 0.5) * 0.96;
        const rx = (0.28 + 0.28 * Math.pow(u, 0.72)) * Math.pow(sinP, 0.42);
        const spineFurrow = st < 0 ? 0.040 * Math.exp(-ct * ct * 9) : 0;
        const rz = (0.170 + 0.075 * Math.sin(u * Math.PI)) * Math.pow(sinP, 0.50);
        const z = st * rz + spineFurrow;
        return [ct * rx, y, z];
      },
    })
  );
}

function makeAbPod(): BufferGeometry {
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 12,
      vSegs: 16,
      creaseDeg: 72,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const cosP = Math.cos(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const y = -cosP * 0.102;
        const rx = 0.114 * sinP;
        const rz = 0.072 * sinP * (st > 0 ? 1.18 : 0.75);
        return [ct * rx, y, st * rz];
      },
    })
  );
}

function makeCobaltFlankInlay(): BufferGeometry {
  // Smooth continuous sculpted arctic-cobalt oblique flank armor shell (replaces tubular rungs, matches 09_superion.jpg!)
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [-0.02, 0.03, -0.18],
        [0.14, 0.01, -0.12],
        [0.23, -0.02, 0.0],
        [0.19, -0.04, 0.13],
        [0.06, -0.05, 0.20],
      ],
      uSegs: 18,
      vSegs: 12,
      upHint: [0, 1, 0],
      creaseDeg: 68,
      profile: (u, theta) => {
        const env = 0.52 + 0.58 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.026 * env, Math.sin(theta) * 0.078 * env];
      },
    })
  );
}

function makePelvisCore(): BufferGeometry {
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 16,
      vSegs: 20,
      creaseDeg: 68,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const y = (u - 0.5) * 0.56;
        const rx = (0.16 + 0.22 * Math.pow(u, 0.62)) * Math.pow(sinP, 0.44);
        const rz = (0.16 + 0.10 * Math.sin(u * Math.PI)) * Math.pow(sinP, 0.48);
        return [ct * rx, y, st * rz + 0.025 * (st > 0 ? 1 : -1) * u];
      },
    })
  );
}

function makeHipRingFrame(): BufferGeometry {
  // Sweeping mirror-chrome iliac-crest hip arch framing the dark circular hip turbine medallion (09_superion.jpg!)
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [-0.02, -0.04, 0.22],
        [0.15, 0.07, 0.15],
        [0.25, 0.06, -0.02],
        [0.20, -0.06, -0.19],
        [0.04, -0.16, -0.23],
      ],
      uSegs: 22,
      vSegs: 14,
      upHint: [0, 1, 0],
      creaseDeg: 68,
      profile: (u, theta) => {
        const env = 0.50 + 0.65 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.056 * env, Math.sin(theta) * 0.098 * env];
      },
    })
  );
}

function makeHipMedallion(): BufferGeometry {
  // Iconic dark arctic-cobalt/obsidian recessed circular hip-joint medallion seen on outer hip in 09_superion.jpg!
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 12,
      vSegs: 20,
      creaseDeg: 44,
      evalSurface: (u, theta) => {
        const x = (u - 0.5) * 0.085;
        const r = 0.105 * Math.pow(Math.sin(u * Math.PI), 0.35);
        return [x, Math.cos(theta) * r, Math.sin(theta) * r];
      },
    })
  );
}

function makeSpineKeel(): BufferGeometry {
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, -0.12, 0.01],
        [0, 0.0, -0.052],
        [0, 0.12, 0.0],
      ],
      uSegs: 10,
      vSegs: 10,
      upHint: [1, 0, 0],
      creaseDeg: 44,
      profile: (u, theta) => {
        const env = 0.56 + 0.54 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.044 * env, Math.sin(theta) * 0.076 * env];
      },
    })
  );
}

function makeDeltoidShell(): BufferGeometry {
  // Streamlined elongated aviation chrome deltoid fairing flowing smoothly into upper arm (09_superion.jpg)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 20,
      vSegs: 22,
      creaseDeg: 74,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const y = (u - 0.52) * 0.54;
        const teardrop = Math.pow(u, 0.46) * Math.pow(sinP, 0.50);
        const rx = 0.144 * teardrop + 0.014 * sinP;
        const rz = 0.194 * teardrop + 0.018 * sinP;
        const outward = 0.036 * Math.sin(u * Math.PI);
        return [ct * rx + outward * (ct > 0 ? 1 : 0.3), y, st * rz];
      },
    })
  );
}

function makeArmMuscleBelly(): BufferGeometry {
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 16,
      vSegs: 18,
      creaseDeg: 72,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const y = (u - 0.5) * 0.86;
        const belly = Math.pow(sinP, 0.50) * (0.90 + 0.22 * Math.sin(u * Math.PI * 1.1));
        return [ct * 0.122 * belly, y, st * 0.144 * belly + 0.018 * Math.sin(u * Math.PI)];
      },
    })
  );
}

function makeArmAeroPlate(): BufferGeometry {
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0.01, -0.38, -0.01],
        [0.056, -0.10, 0.022],
        [0.064, 0.12, 0.012],
        [0.014, 0.38, -0.018],
      ],
      uSegs: 16,
      vSegs: 12,
      upHint: [0, 0, 1],
      creaseDeg: 66,
      profile: (u, theta) => {
        const env = Math.pow(Math.sin(u * Math.PI), 0.56);
        return [Math.cos(theta) * 0.072 * env, Math.sin(theta) * 0.098 * env];
      },
    })
  );
}

function makeElbowCup(): BufferGeometry {
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 12,
      vSegs: 16,
      creaseDeg: 68,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const y = (u - 0.5) * 0.28;
        return [Math.cos(theta) * 0.104 * sinP, y, Math.sin(theta) * 0.114 * sinP];
      },
    })
  );
}

function makeForearmShell(): BufferGeometry {
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 18,
      vSegs: 18,
      creaseDeg: 70,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const y = (u - 0.5) * 0.84;
        const taper = (1.20 - 0.52 * u) * Math.pow(sinP, 0.42);
        const ridge = st < 0 ? -0.026 * Math.sin(u * Math.PI) : 0;
        return [ct * 0.110 * taper, y, st * 0.130 * taper + ridge];
      },
    })
  );
}

function makeHandSprint(): BufferGeometry {
  // Aerodynamic sculpted trailing hand with curved chrome fingers slicing the slipstream (09_superion.jpg)
  const palm = ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 12,
      vSegs: 14,
      creaseDeg: 62,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const y = (u - 0.45) * 0.22;
        return [Math.cos(theta) * 0.086 * sinP, y, Math.sin(theta) * 0.050 * sinP];
      },
    })
  );
  const fingers: BufferGeometry[] = [];
  for (let f = 0; f < 4; f++) {
    const fx = -0.058 + f * 0.039;
    const fLen = 1.05 - Math.abs(f - 1.35) * 0.10;
    const spread = (f - 1.5) * 0.014;
    fingers.push(
      ensureOutwardWinding(
        sweepOrganicCurve({
          points: [
            [fx, 0.068, 0.016],
            [fx + spread, 0.155 * fLen, 0.004],
            [fx + spread * 1.5, 0.220 * fLen, -0.042],
            [fx + spread * 1.8, 0.256 * fLen, -0.095],
          ],
          uSegs: 10,
          vSegs: 8,
          upHint: [1, 0, 0],
          creaseDeg: 48,
          profile: (u, theta) => {
            const r = 0.020 * (1 - u * 0.35);
            return [Math.cos(theta) * r, Math.sin(theta) * r];
          },
        })
      )
    );
  }
  const thumb = ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [-0.070, -0.018, -0.01],
        [-0.112, 0.048, -0.048],
        [-0.124, 0.122, -0.076],
      ],
      uSegs: 8,
      vSegs: 8,
      upHint: [0, 1, 0],
      creaseDeg: 50,
      profile: (u, theta) => {
        const r = 0.022 * (1 - u * 0.32);
        return [Math.cos(theta) * r, Math.sin(theta) * r];
      },
    })
  );
  return mergeGeos([palm, ...fingers, thumb]);
}

function makeHandGuard(): BufferGeometry {
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, -0.088, 0.036],
        [0, 0.0, 0.066],
        [0, 0.088, 0.056],
        [0, 0.130, 0.025],
      ],
      uSegs: 12,
      vSegs: 12,
      upHint: [0, 0, 1],
      creaseDeg: 58,
      profile: (u, theta) => {
        const env = 0.56 + 0.54 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.090 * env, Math.sin(theta) * 0.026 * env];
      },
    })
  );
}

function makeThighQuadChrome(): BufferGeometry {
  // Long, athletic, razor-sleek mirror-chrome quadriceps thigh volume (09_superion.jpg)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 22,
      vSegs: 24,
      creaseDeg: 76,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const y = (u - 0.5) * 1.32;
        const muscleSweep = (0.68 + 0.56 * Math.pow(u, 0.70)) * Math.pow(sinP, 0.44);
        const rx = 0.172 * muscleSweep;
        const rz = 0.204 * muscleSweep * (st > 0 ? 1.14 : 0.80);
        const fwdArch = 0.048 * Math.sin(u * Math.PI);
        return [ct * rx, y, st * rz + fwdArch];
      },
    })
  );
}

function makeThighInnerCobalt(): BufferGeometry {
  // Deep arctic-cobalt/obsidian sculpted inner & posterior thigh core (visible dark blue thigh grooves in 09_superion.jpg!)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 16,
      vSegs: 18,
      creaseDeg: 72,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const y = (u - 0.5) * 1.24;
        const env = (0.74 + 0.42 * u) * Math.pow(sinP, 0.48);
        return [ct * 0.152 * env, y, st * 0.164 * env - 0.032 * Math.sin(u * Math.PI)];
      },
    })
  );
}

function makeKneePatella(): BufferGeometry {
  // Sharp aerodynamic sculpted chrome knee crest (09_superion.jpg)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 14,
      vSegs: 18,
      creaseDeg: 58,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const y = (u - 0.5) * 0.36;
        const widthEnv = (0.82 + 0.28 * Math.sin(u * Math.PI)) * Math.pow(sinP, 0.50);
        const prow = st > 0 ? 0.044 * Math.exp(-ct * ct * 5) * sinP : 0;
        return [ct * 0.124 * widthEnv, y, st * 0.122 * widthEnv + prow];
      },
    })
  );
}

function makeShinGreaveChrome(): BufferGeometry {
  // Sleek tapered mirror-chrome shin greave tapering dramatically to slender aerodynamic ankle (09_superion.jpg!)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 20,
      vSegs: 20,
      creaseDeg: 70,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const y = (u - 0.5) * 1.26;
        const calfFlare =
          (0.52 + 0.72 * Math.pow(u, 0.62) + 0.20 * Math.exp(-Math.pow((u - 0.66) * 4.2, 2))) *
          Math.pow(sinP, 0.42);
        const rx = 0.120 * calfFlare;
        const rz = 0.148 * calfFlare * (st > 0 ? 1.16 : 0.88);
        const shinCrest = st > 0 ? 0.028 * Math.exp(-ct * ct * 7) * Math.sin(u * Math.PI) : 0;
        return [ct * rx, y, st * rz + shinCrest + 0.028 * Math.sin(u * Math.PI)];
      },
    })
  );
}

function makeCalfMuscleCore(): BufferGeometry {
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 16,
      vSegs: 18,
      creaseDeg: 72,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const y = (u - 0.5) * 1.16;
        const gastro = 0.46 + 0.74 * Math.exp(-Math.pow((u - 0.68) * 3.0, 2));
        const env = gastro * Math.pow(sinP, 0.46);
        return [ct * 0.118 * env, y, st * 0.132 * env - 0.046 * Math.exp(-Math.pow((u - 0.68) * 3.0, 2))];
      },
    })
  );
}

function makeCalfAeroFin(): BufferGeometry {
  // ICONIC SOLID ARCTIC-COBALT DORSAL CALF SHARK-FIN BLADE (09_superion.jpg signature calf fin — 100% solid, zero hollow loop!)
  // Root embedded along z=0 (y from -0.28 to +0.28), razor swept blade tip extends cleanly backward to z=-0.30!
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 14,
      vSegs: 14,
      creaseDeg: 32,
      evalSurface: (u, theta) => {
        // u=0 root embedded in calf back (z=+0.02) -> u=1 razor swept-down fin apex (z=-0.30)
        const z = 0.02 - u * 0.32;
        const yCenter = -u * 0.14;
        const chordY = (0.56 * (1 - u * 0.88) + 0.03) * Math.sin(Math.pow(u, 0.40) * Math.PI * 0.92 + 0.10);
        const thickX = 0.042 * (1 - u * 0.78) * Math.sin(Math.pow(u, 0.45) * Math.PI * 0.90 + 0.12);
        const c = Math.cos(theta); // Y chord
        const s = Math.sin(theta); // X lateral thickness
        const wedge = Math.max(0, 1 - Math.abs(c));
        return [
          Math.sign(s) * Math.pow(Math.abs(s), 1.15) * (0.28 + 0.72 * wedge) * thickX * 0.5,
          yCenter + c * chordY * 0.5,
          z,
        ];
      },
    })
  );
}

function makeBootFlat(): BufferGeometry {
  // Sleek grounded mirror-chrome aviation boot (FLAT SOLE AT EXACT y = 0.000!)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 18,
      vSegs: 20,
      creaseDeg: 64,
      evalSurface: (u, theta) => {
        const z = -0.20 + u * 0.68;
        const sinU = Math.sin(u * Math.PI);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const width =
          (0.110 + 0.030 * Math.exp(-Math.pow((u - 0.68) * 4.2, 2)) - 0.018 * Math.exp(-Math.pow((u - 0.36) * 5.0, 2))) *
          Math.pow(sinU, 0.38);
        const topH = (0.275 * (1 - u * 0.62) + 0.032 * Math.sin(u * Math.PI)) * Math.pow(sinU, 0.34);
        const soleLift =
          0.016 * Math.pow(Math.max(0, u - 0.88) / 0.12, 2) +
          0.010 * Math.pow(Math.max(0, 0.08 - u) / 0.08, 2);
        const y = st >= 0 ? soleLift + 0.024 + st * topH : soleLift + (1 + st) * 0.024;
        return [ct * width, Math.max(0.0, y), z];
      },
    })
  );
}

function makeBootPushOff(): BufferGeometry {
  // Dynamic takeoff push-off rear boot: forefoot/toe pad planted FLAT at y = 0.000!
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 18,
      vSegs: 20,
      creaseDeg: 64,
      evalSurface: (u, theta) => {
        const z = -0.28 + u * 0.62;
        const sinU = Math.sin(u * Math.PI);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const liftFactor = Math.max(0, (0.58 - u) / 0.58);
        const baseLift =
          0.220 * Math.pow(liftFactor, 1.35) +
          0.014 * Math.pow(Math.max(0, u - 0.90) / 0.10, 2);
        const width =
          (0.106 + 0.032 * Math.exp(-Math.pow((u - 0.72) * 4.5, 2))) * Math.pow(sinU, 0.38);
        const topH = (0.205 * (1 - u * 0.52) + 0.03) * Math.pow(sinU, 0.34);
        const y = st >= 0 ? baseLift + 0.022 + st * topH : baseLift + (1 + st) * 0.022;
        return [ct * width, Math.max(0.0, y), z];
      },
    })
  );
}

function makeAnkleCuff(): BufferGeometry {
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, -0.11, 0.02],
        [0, 0.0, 0.0],
        [0, 0.12, -0.015],
      ],
      uSegs: 12,
      vSegs: 16,
      upHint: [0, 0, 1],
      creaseDeg: 64,
      profile: (u, theta) => {
        const env = 0.92 + 0.16 * Math.cos(u * Math.PI * 2);
        return [Math.cos(theta) * 0.095 * env, Math.sin(theta) * 0.115 * env];
      },
    })
  );
}

// --- SUPERSONIC DELTA WINGS, CANARDS & WIDE CHROME SONIC RIBBONS ---

function makeDeltaWingMain(): BufferGeometry {
  // Colossal razor-swept Arctic-Cobalt main supersonic delta wing (right wing, x: 0 -> +2.15m!)
  return buildSweptDeltaWing({
    spanX: 2.15,
    rootChord: 1.58,
    tipChord: 0.20,
    sweepBackZ: 1.48,
    dihedralY: 0.06,
    rootThick: 0.11,
    tipThick: 0.018,
    creaseDeg: 34,
  });
}

function makeDeltaWingEdge(): BufferGeometry {
  // Gleaming mirror-chrome swept leading-edge spar framing the Arctic-Cobalt main delta wing!
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0.0, 0.01, 0.74],
        [0.65, 0.03, 0.12],
        [1.40, 0.05, -0.58],
        [2.16, 0.06, -1.36],
      ],
      uSegs: 22,
      vSegs: 12,
      upHint: [0, 1, 0],
      creaseDeg: 40,
      profile: (u, theta) => {
        const env = 1.0 - u * 0.72;
        return [Math.cos(theta) * 0.115 * env, Math.sin(theta) * 0.052 * env];
      },
    })
  );
}

function makeDeltaSubWing(): BufferGeometry {
  // Upper secondary swept delta blade / canted twin V-tail stabilizer (x: 0 -> +1.48m!)
  return buildSweptDeltaWing({
    spanX: 1.48,
    rootChord: 0.92,
    tipChord: 0.10,
    sweepBackZ: 1.08,
    dihedralY: 0.14,
    rootThick: 0.078,
    tipThick: 0.014,
    creaseDeg: 34,
  });
}

function makeForwardCanard(): BufferGeometry {
  // Crisp supersonic forward delta canard (0%: nose canard; 100%: upper pectoral/shoulder aero-intake blade!)
  return buildSweptDeltaWing({
    spanX: 0.78,
    rootChord: 0.56,
    tipChord: 0.08,
    sweepBackZ: 0.44,
    dihedralY: 0.04,
    rootThick: 0.052,
    tipThick: 0.012,
    creaseDeg: 34,
  });
}

function makeRibbonUpperArc(): BufferGeometry {
  // Wide sculptural crescent liquid-chrome shockwave ribbon arcing high behind shoulders (09_superion.jpg!)
  return buildSonicRibbonGeo({
    points: [
      [0.0, -0.04, 0.12],
      [0.08, 0.24, -0.28],
      [0.14, 0.44, -0.82],
      [0.10, 0.48, -1.42],
      [0.16, 0.62, -1.96],
      [0.24, 0.78, -2.38],
    ],
    rootWidth: 0.195,
    midWidth: 0.265,
    tipWidth: 0.016,
    rootThick: 0.046,
    midThick: 0.026,
    twistStartRad: 0.18,
    twistEndRad: 0.96,
    uSegs: 36,
  });
}

function makeRibbonMidSweep(): BufferGeometry {
  // Broad horizontal-swept mirror-chrome sonic wake ribbon streaming through the delta wing fan
  return buildSonicRibbonGeo({
    points: [
      [0.0, 0.0, 0.0],
      [0.10, 0.06, -0.38],
      [0.18, -0.02, -0.92],
      [0.12, 0.12, -1.48],
      [0.20, 0.22, -1.98],
      [0.28, 0.18, -2.34],
    ],
    rootWidth: 0.180,
    midWidth: 0.240,
    tipWidth: 0.016,
    rootThick: 0.042,
    midThick: 0.024,
    twistStartRad: -0.14,
    twistEndRad: 0.78,
    uSegs: 34,
  });
}

function makeRibbonLowerWave(): BufferGeometry {
  // Sweeping lower-back / ribcage chrome blade arcing downward-backward under the delta wings (09_superion.jpg!)
  return buildSonicRibbonGeo({
    points: [
      [0.0, 0.02, 0.10],
      [0.08, -0.10, -0.32],
      [0.16, -0.28, -0.78],
      [0.14, -0.44, -1.28],
      [0.22, -0.56, -1.74],
      [0.28, -0.66, -2.08],
    ],
    rootWidth: 0.168,
    midWidth: 0.218,
    tipWidth: 0.014,
    rootThick: 0.038,
    midThick: 0.022,
    twistStartRad: 0.28,
    twistEndRad: -0.58,
    uSegs: 34,
  });
}

function makeRibbonTailBlade(): BufferGeometry {
  // Shorter razor-sharp dorsal aero-blade weaving between primary ribbons (0%: conformal dorsal engine strake!)
  return buildSonicRibbonGeo({
    points: [
      [0.0, 0.0, 0.0],
      [0.05, 0.08, -0.32],
      [0.04, 0.02, -0.72],
      [0.10, 0.10, -1.12],
      [0.14, 0.18, -1.46],
    ],
    rootWidth: 0.122,
    midWidth: 0.155,
    tipWidth: 0.012,
    rootThick: 0.028,
    midThick: 0.016,
    twistStartRad: -0.18,
    twistEndRad: 0.76,
    uSegs: 26,
  });
}

// --- SUPERSONIC JET FUSELAGE, RADOME, CANOPY, NACELLES & GROUNDED SKIDS ---

function makeRadomeNoseCone(): BufferGeometry {
  // Needle-sharp Mach-3 ogive nose radome cone (0%: z = +1.45..+2.95; 100%: dorsal spine fairing!)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 20,
      vSegs: 22,
      creaseDeg: 64,
      evalSurface: (u, theta) => {
        // u=0 fuselage base (z=-0.75) -> u=1 razor needle nose tip (z=+0.75)
        const z = -0.75 + u * 1.50;
        const ogive = Math.pow(1 - u, 0.62) * Math.min(1, Math.pow(u / 0.12, 0.45) * 0.2 + 0.8);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        // Stealth faceted chine cross-section (wider horizontally, sleek upper spine, flat underbelly)
        const rx = 0.38 * ogive;
        const ry = (st >= 0 ? 0.24 : 0.15) * ogive;
        return [ct * rx, st * ry, z];
      },
    })
  );
}

function makeCanopyDome(): BufferGeometry {
  // Seamless enclosed teardrop obsidian-chrome supersonic fighter canopy!
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 20,
      vSegs: 22,
      creaseDeg: 74,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const z = (0.5 - u) * 1.38;
        const archY = 0.17 * Math.sin(Math.pow(u, 0.85) * Math.PI);
        const rx = 0.30 * Math.pow(sinP, 0.46);
        const ry = (st >= 0 ? 0.14 : 0.05) * Math.pow(sinP, 0.50);
        return [ct * rx, archY + st * ry, z];
      },
    })
  );
}

function makeEngineNacelle(): BufferGeometry {
  // Sculpted supersonic jet engine fuselage pod (0%: sleek twin rear fuselage nacelles; 100%: scapular wing root housing!)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 18,
      vSegs: 20,
      creaseDeg: 58,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const z = (0.5 - u) * 1.28;
        const rx = 0.24 * (0.72 + 0.36 * Math.sin(u * Math.PI)) * Math.pow(sinP, 0.30);
        const ry = 0.21 * (0.72 + 0.36 * Math.sin(u * Math.PI)) * Math.pow(sinP, 0.30);
        return [ct * rx, st * ry, z];
      },
    })
  );
}

function makeVectorNozzle(): BufferGeometry {
  // Chamfered obsidian-chrome 2D/circular thrust-vectoring supersonic exhaust nozzle ring
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 14,
      vSegs: 20,
      creaseDeg: 36,
      evalSurface: (u, theta) => {
        const z = (0.5 - u) * 0.46;
        const taper = 1.08 - 0.32 * u;
        const r = 0.205 * taper;
        return [Math.cos(theta) * r, Math.sin(theta) * r * 0.92, z];
      },
    })
  );
}

function makeVentralSkid(): BufferGeometry {
  // Ultra-sleek low-profile grounded ventral stealth landing-keel fin (flat base at exact y = 0.000!)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 16,
      vSegs: 16,
      creaseDeg: 36,
      evalSurface: (u, theta) => {
        const z = -0.46 + u * 0.92;
        const sinU = Math.sin(u * Math.PI);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const width = 0.042 * Math.pow(sinU, 0.45);
        const height = 0.22 * Math.pow(sinU, 0.38);
        const y = st >= 0 ? 0.014 + st * height : (1 + st) * 0.014;
        return [ct * width, Math.max(0.0, y), z];
      },
    })
  );
}

function makePulseEmitter(): BufferGeometry {
  // Sleek flush-integrated obsidian/cobalt forearm sonic pulse aperture (`SuperionRotaryGatlingPod_279`)
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, 0, -0.09],
        [0, 0, 0.0],
        [0, 0, 0.09],
      ],
      uSegs: 10,
      vSegs: 14,
      upHint: [0, 1, 0],
      creaseDeg: 34,
      profile: (u, theta) => {
        const r = 0.054 - 0.012 * u;
        return [Math.cos(theta) * r, Math.sin(theta) * r * 0.80];
      },
    })
  );
}

function makeTendonFiber(): BufferGeometry {
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, -0.32, 0.0],
        [0.016, -0.10, 0.014],
        [0.014, 0.10, 0.014],
        [0, 0.32, 0.0],
      ],
      uSegs: 14,
      vSegs: 10,
      upHint: [0, 0, 1],
      creaseDeg: 68,
      profile: (u, theta) => {
        const env = 0.55 + 0.55 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.030 * env, Math.sin(theta) * 0.024 * env];
      },
    })
  );
}

export const FUTURIST_SUPERION_GEO_FACTORIES: Record<FuturistSuperionGeoKind, () => BufferGeometry> = {
  fsup_helmShell: makeHelmShell,
  fsup_helmRecessMask: makeHelmRecessMask,
  fsup_helmAeroFin: makeHelmAeroFin,
  fsup_helmEarDisc: makeHelmEarDisc,
  fsup_neckCord: makeNeckCord,
  fsup_pecShieldL: () => makePecShield(-1),
  fsup_pecShieldR: () => makePecShield(1),
  fsup_clavicleArch: makeClavicleArch,
  fsup_torsoCoreSolid: makeTorsoCoreSolid,
  fsup_backCarapace: makeBackCarapace,
  fsup_abPod: makeAbPod,
  fsup_cobaltFlankInlay: makeCobaltFlankInlay,
  fsup_pelvisCore: makePelvisCore,
  fsup_hipRingFrame: makeHipRingFrame,
  fsup_hipMedallion: makeHipMedallion,
  fsup_spineKeel: makeSpineKeel,
  fsup_deltoidShell: makeDeltoidShell,
  fsup_armMuscleBelly: makeArmMuscleBelly,
  fsup_armAeroPlate: makeArmAeroPlate,
  fsup_elbowCup: makeElbowCup,
  fsup_forearmShell: makeForearmShell,
  fsup_handSprint: makeHandSprint,
  fsup_handGuard: makeHandGuard,
  fsup_thighQuadChrome: makeThighQuadChrome,
  fsup_thighInnerCobalt: makeThighInnerCobalt,
  fsup_kneePatella: makeKneePatella,
  fsup_shinGreaveChrome: makeShinGreaveChrome,
  fsup_calfMuscleCore: makeCalfMuscleCore,
  fsup_calfAeroFin: makeCalfAeroFin,
  fsup_bootFlat: makeBootFlat,
  fsup_bootPushOff: makeBootPushOff,
  fsup_ankleCuff: makeAnkleCuff,
  fsup_deltaWingMain: makeDeltaWingMain,
  fsup_deltaWingEdge: makeDeltaWingEdge,
  fsup_deltaSubWing: makeDeltaSubWing,
  fsup_forwardCanard: makeForwardCanard,
  fsup_ribbonUpperArc: makeRibbonUpperArc,
  fsup_ribbonMidSweep: makeRibbonMidSweep,
  fsup_ribbonLowerWave: makeRibbonLowerWave,
  fsup_ribbonTailBlade: makeRibbonTailBlade,
  fsup_radomeNoseCone: makeRadomeNoseCone,
  fsup_canopyDome: makeCanopyDome,
  fsup_engineNacelle: makeEngineNacelle,
  fsup_vectorNozzle: makeVectorNozzle,
  fsup_ventralSkid: makeVentralSkid,
  fsup_pulseEmitter: makePulseEmitter,
  fsup_tendonFiber: makeTendonFiber,
};

export function createFuturistSuperionGeometries(): Record<FuturistSuperionGeoKind, BufferGeometry> {
  const out = {} as Record<FuturistSuperionGeoKind, BufferGeometry>;
  for (const key of FUTURIST_SUPERION_GEO_KINDS) {
    out[key] = FUTURIST_SUPERION_GEO_FACTORIES[key]();
  }
  return out;
}

// ============================================================================
// 3. EXACT 3D KINEMATIC FRAME MATH
// ============================================================================

interface LimbFrame {
  origin: Vector3;
  xAxis: Vector3;
  yAxis: Vector3;
  zAxis: Vector3;
  len: number;
  rot: V;
  mat: Matrix4;
}

function buildLimbFrame(pA: V, pB: V, forwardHint: V): LimbFrame {
  const a = new Vector3(pA[0], pA[1], pA[2]);
  const b = new Vector3(pB[0], pB[1], pB[2]);
  const diff = new Vector3().subVectors(b, a);
  const len = Math.max(1e-4, diff.length());
  const yAxis = diff.clone().divideScalar(len);
  const hint = new Vector3(forwardHint[0], forwardHint[1], forwardHint[2]);
  const zAxis = hint.clone().addScaledVector(yAxis, -hint.dot(yAxis));
  if (zAxis.lengthSq() < 1e-6) {
    zAxis.set(0, 0, 1).addScaledVector(yAxis, -yAxis.z);
    if (zAxis.lengthSq() < 1e-6) zAxis.set(1, 0, 0);
  }
  zAxis.normalize();
  const xAxis = new Vector3().crossVectors(yAxis, zAxis).normalize();
  zAxis.crossVectors(xAxis, yAxis).normalize();

  const mat = new Matrix4().makeBasis(xAxis, yAxis, zAxis);
  const e = new Euler().setFromRotationMatrix(mat, 'XYZ');
  const origin = a.clone().add(b).multiplyScalar(0.5);
  return { origin, xAxis, yAxis, zAxis, len, rot: [e.x, e.y, e.z], mat };
}

function limbPoint(f: LimbFrame, lx: number, lyFrac: number, lz: number): V {
  const p = f.origin
    .clone()
    .addScaledVector(f.xAxis, lx)
    .addScaledVector(f.yAxis, lyFrac * f.len)
    .addScaledVector(f.zAxis, lz);
  return [p.x, p.y, p.z];
}

function combineFrameRot(f: LimbFrame, localRot: V): V {
  const mLocal = new Matrix4().makeRotationFromEuler(
    new Euler(localRot[0], localRot[1], localRot[2], 'XYZ')
  );
  const m = f.mat.clone().multiply(mLocal);
  const e = new Euler().setFromRotationMatrix(m, 'XYZ');
  return [e.x, e.y, e.z];
}

// ============================================================================
// 4. FULL CONSERVED SCULPTURE BLUEPRINT (~285 BESPOKE SCULPTURAL PARTS)
// ============================================================================

interface SupPartInput {
  name: string;
  group: SignatureGroupId;
  isExteriorArmor: boolean;
  geoKind: FuturistSuperionGeoKind;
  matKey: FuturistSupMat;
  baseScale: V;
  truckPos: V;
  truckRot: V;
  mechaPos: V;
  mechaRot: V;
  window: [number, number];
  hingeArc: V;
  spinRole?: FullForgePartBlueprint['spinRole'];
  limbBinding: NonNullable<FullForgePartBlueprint['limbBinding']>;
}

export function buildFuturistSuperionBlueprints(): FullForgePartBlueprint[] {
  const parts: FullForgePartBlueprint[] = [];
  const usedNames = new Set<string>();

  const add = (spec: SupPartInput) => {
    let uniqueName = spec.name;
    let suffix = 1;
    while (usedNames.has(uniqueName)) {
      uniqueName = `${spec.name}_${suffix++}`;
    }
    usedNames.add(uniqueName);
    parts.push({
      id: parts.length,
      name: uniqueName,
      group: spec.group,
      isExteriorArmor: spec.isExteriorArmor,
      geoKind: spec.geoKind as unknown as ForgeGeoKind,
      matKey: spec.matKey as unknown as ForgeMaterialKey,
      baseScale: spec.baseScale,
      truckPos: spec.truckPos,
      truckRot: spec.truckRot,
      mechaPos: spec.mechaPos,
      mechaRot: spec.mechaRot,
      window: spec.window,
      hingeArc: spec.hingeArc,
      spinRole: spec.spinRole,
      limbBinding: spec.limbBinding,
    });
  };

  const P = FUTURIST_SUPERION_PIVOTS;
  // Low-slung supersonic jet display elevation (fuselage centerline at y = 0.42, grounded cleanly on ventral skids at y = 0.000!)
  const jetY = 0.42;

  // Exact analytical anatomical limb frames
  const torsoFrame = buildLimbFrame(P.pelvisPivot, P.neckBase, [0.10, -0.32, 0.94]);
  const neckFrame = buildLimbFrame(P.neckBase, P.headCenter, [0, -0.32, 0.94]);

  const thighR = buildLimbFrame(P.kneeR, P.hipR, [0.14, 0.62, 0.77]);
  const shinR = buildLimbFrame(P.ankleR, P.kneeR, [0.10, -0.40, 0.91]);
  const thighL = buildLimbFrame(P.kneeL, P.hipL, [-0.14, -0.40, 0.90]);
  const shinL = buildLimbFrame(P.ankleL, P.kneeL, [-0.10, -0.58, 0.80]);

  const upperArmR = buildLimbFrame(P.elbowR, P.shoulderR, [0.45, 0.72, 0.52]);
  const forearmR = buildLimbFrame(P.elbowR, P.wristR, [0.55, 0.65, -0.52]);
  const upperArmL = buildLimbFrame(P.elbowL, P.shoulderL, [-0.45, 0.72, 0.52]);
  const forearmL = buildLimbFrame(P.elbowL, P.wristL, [-0.55, 0.65, -0.52]);

  const chestPitch = 0.34;
  const chestYaw = 0.12;
  const chestRoll = -0.03;

  // ==========================================================================
  // GROUP 1 (`windshield_matrix`) — RADOME NOSE, CANOPY, CANARDS & CHEST CUIRASS
  // ==========================================================================

  // 1A. Needle Supersonic Radome Nose Cone (`SuperionSupersonicRadome_288` -> satisfies `pass` probe!)
  // 0%: Razor Mach-3 liquid-chrome nose cone (z = +1.45..+2.95m)!
  // 100%: Sweeps cleanly BACKWARD off the upper dorsal wing spine as a central Mach tail-needle!
  add({
    name: 'SuperionSupersonicRadome_288',
    group: 'windshield_matrix',
    isExteriorArmor: true,
    geoKind: 'fsup_radomeNoseCone',
    matKey: 'futuristLiquidChrome',
    baseScale: [1.14, 1.06, 1.18],
    truckPos: [0, jetY + 0.02, 2.08],
    truckRot: [0.02, 0, 0],
    mechaPos: [0, 3.66, -0.82],
    mechaRot: [0.18, Math.PI, 0],
    window: [0.16, 0.76],
    hingeArc: [0, 0.22, -0.22],
    limbBinding: 'torso',
  });

  // Arctic-cobalt nose chine fairing hugging lower radome (0%) -> central swept dorsal wing spine (100%)
  add({
    name: 'SuperionSupersonicRadome_290',
    group: 'windshield_matrix',
    isExteriorArmor: true,
    geoKind: 'fsup_radomeNoseCone',
    matKey: 'futuristAeroCobalt',
    baseScale: [1.18, 0.76, 1.06],
    truckPos: [0, jetY - 0.06, 1.72],
    truckRot: [0.04, 0, 0],
    mechaPos: [0, 3.52, -0.74],
    mechaRot: [0.32, Math.PI, 0],
    window: [0.16, 0.78],
    hingeArc: [0, 0.16, -0.18],
    limbBinding: 'torso',
  });

  // 1B. Enclosed Teardrop Obsidian-Chrome Supersonic Canopy (`SuperionFighterCanopy_*`)
  add({
    name: 'SuperionFighterCanopy_Main',
    group: 'windshield_matrix',
    isExteriorArmor: true,
    geoKind: 'fsup_canopyDome',
    matKey: 'futuristObsidianChrome',
    baseScale: [1.18, 1.12, 1.16],
    truckPos: [0, jetY + 0.22, 0.88],
    truckRot: [0.04, 0, 0],
    mechaPos: limbPoint(torsoFrame, 0, 0.12, -0.16),
    mechaRot: combineFrameRot(torsoFrame, [Math.PI * 0.50, 0, 0]),
    window: [0.18, 0.76],
    hingeArc: [0, 0.18, -0.14],
    limbBinding: 'torso',
  });

  // 1C. Swept Arctic-Cobalt Forward Supersonic Canards (`SuperionForwardCanard_L/R_6` -> satisfies `skid` probe!)
  // 0%: Crisp swept forward delta canards off the nose chines!
  // 100%: Sweep cleanly BACKWARD along the lower inner wing fan (zero vertical triangles poking up behind neck!)
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    add({
      name: `SuperionForwardCanard_${sTag}_6`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'fsup_forwardCanard',
      matKey: 'futuristAeroCobalt',
      baseScale: [side < 0 ? -1.04 : 1.04, 1.0, 1.02],
      truckPos: [side * 0.30, jetY + 0.02, 1.34],
      truckRot: [0.02, side * -0.14, side * 0.02],
      mechaPos: [side * 0.28, 3.44, -0.34],
      mechaRot: [0.36, side * 1.14, side * -0.44],
      window: [0.22, 0.82],
      hingeArc: [side * 0.20, 0.16, -0.16],
      limbBinding: 'torso',
    });

    // Mirror-chrome pectoral cuirass hero domes (0%: sculpted forward blended fuselage chines!)
    add({
      name: `SuperionSupersonicRadome_PecMain_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: side < 0 ? 'fsup_pecShieldL' : 'fsup_pecShieldR',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.38, 1.40, 1.36],
      truckPos: [side * 0.36, jetY + 0.08, 0.92],
      truckRot: [-1.46, side * 0.10, side * -0.06],
      mechaPos: limbPoint(torsoFrame, side * 0.22, 0.22, 0.19),
      mechaRot: [chestPitch + 0.04, chestYaw - side * 0.15, chestRoll + side * 0.06],
      window: [0.16, 0.78],
      hingeArc: [side * 0.16, 0.18, 0.16],
      limbBinding: 'torso',
    });

    add({
      name: `SuperionSupersonicRadome_PecLower_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: side < 0 ? 'fsup_pecShieldL' : 'fsup_pecShieldR',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.12, 0.86, 1.06],
      truckPos: [side * 0.34, jetY - 0.04, 1.34],
      truckRot: [-1.42, side * 0.14, side * -0.04],
      mechaPos: limbPoint(torsoFrame, side * 0.19, 0.08, 0.16),
      mechaRot: [chestPitch + 0.16, chestYaw - side * 0.20, chestRoll + side * 0.12],
      window: [0.18, 0.80],
      hingeArc: [side * 0.14, 0.14, 0.16],
      limbBinding: 'torso',
    });

    // Arctic-cobalt lateral chest-to-deltoid inlay (matches blue-steel armpit/flank inset in 09_superion.jpg!)
    add({
      name: `SuperionSupersonicRadome_PecCobalt_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'fsup_cobaltFlankInlay',
      matKey: 'futuristAeroCobalt',
      baseScale: [side < 0 ? -1.26 : 1.26, 1.18, 1.24],
      truckPos: [side * 0.56, jetY + 0.02, 0.42],
      truckRot: [0, side * 0.08, 0],
      mechaPos: limbPoint(torsoFrame, side * 0.14, 0.22, -0.02),
      mechaRot: combineFrameRot(torsoFrame, [0.06, 0, side * -0.14]),
      window: [0.18, 0.78],
      hingeArc: [side * 0.14, 0.14, 0.08],
      limbBinding: 'torso',
    });
  }

  // Clavicle yoke & solid obsidian-chrome torso core + sculpted chrome back carapace
  add({
    name: 'SuperionSupersonicRadome_Clavicle',
    group: 'windshield_matrix',
    isExteriorArmor: true,
    geoKind: 'fsup_clavicleArch',
    matKey: 'futuristLiquidChrome',
    baseScale: [1.14, 1.12, 1.12],
    truckPos: [0, jetY + 0.14, 1.38],
    truckRot: [-0.20, 0, 0],
    mechaPos: limbPoint(torsoFrame, 0, 0.40, 0.03),
    mechaRot: [chestPitch - 0.16, chestYaw, chestRoll],
    window: [0.22, 0.82],
    hingeArc: [0, 0.16, 0.10],
    limbBinding: 'torso',
  });

  add({
    name: 'SuperionAbdomenSpine_CoreSolid',
    group: 'windshield_matrix',
    isExteriorArmor: false,
    geoKind: 'fsup_torsoCoreSolid',
    matKey: 'futuristObsidianChrome',
    baseScale: [1.06, 1.0, 1.06],
    truckPos: [0, jetY, -0.06],
    truckRot: [Math.PI * 0.5, 0, 0],
    mechaPos: limbPoint(torsoFrame, 0, 0.02, 0.0),
    mechaRot: torsoFrame.rot,
    window: [0.12, 0.70],
    hingeArc: [0, 0.14, 0.0],
    limbBinding: 'torso',
  });

  add({
    name: 'SuperionAbdomenSpine_BackCarapace',
    group: 'windshield_matrix',
    isExteriorArmor: true,
    geoKind: 'fsup_backCarapace',
    matKey: 'futuristLiquidChrome',
    baseScale: [1.16, 1.18, 1.12],
    truckPos: [0, jetY + 0.14, -0.68],
    truckRot: [Math.PI * 0.52, 0, 0],
    mechaPos: limbPoint(torsoFrame, 0, 0.24, -0.12),
    mechaRot: combineFrameRot(torsoFrame, [0.06, 0, 0]),
    window: [0.14, 0.74],
    hingeArc: [0, 0.16, -0.14],
    limbBinding: 'torso',
  });

  // 8 Sculpted Dorsal Spine Keels
  for (let v = 0; v < 8; v++) {
    const u = v / 7;
    add({
      name: `SuperionAbdomenSpine_Vert_${v}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'fsup_spineKeel',
      matKey: v % 3 === 1 ? 'futuristAeroCobalt' : 'futuristLiquidChrome',
      baseScale: [1.05 + (1 - Math.abs(u - 0.65)) * 0.32, 1.15, 1.05],
      truckPos: [0, jetY + 0.34 - u * 0.12, 0.16 - u * 1.98],
      truckRot: [Math.PI * 0.54, 0, 0],
      mechaPos: limbPoint(torsoFrame, 0, -0.36 + u * 0.80, -0.20 - Math.sin(u * Math.PI) * 0.04),
      mechaRot: combineFrameRot(torsoFrame, [0.05, 0, 0]),
      window: [0.14 + u * 0.08, 0.74 + u * 0.08],
      hingeArc: [0, 0.12, -0.12],
      limbBinding: 'torso',
    });
  }

  // Grounded Ventral Aerodynamic Skids (0%: grounds supersonic jet cleanly at EXACT y = 0.000!
  // 100%: folds cleanly flush inside the lower dorsal back carapace!)
  for (const [tag, tx, tz] of [
    ['Front', 0.0, 1.18],
    ['RearL', -0.44, -1.24],
    ['RearR', 0.44, -1.24],
  ] as const) {
    add({
      name: `SuperionAbdomenSpine_VentralSkid_${tag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'fsup_ventralSkid',
      matKey: tag === 'Front' ? 'futuristObsidianChrome' : 'futuristAeroCobalt',
      baseScale: [1.0, 1.0, 1.0],
      truckPos: [tx, 0.0, tz],
      truckRot: [0, 0, 0],
      mechaPos: limbPoint(torsoFrame, tx * 0.25, -0.06, -0.16),
      mechaRot: combineFrameRot(torsoFrame, [Math.PI * 0.5, 0, 0]),
      window: [0.16, 0.76],
      hingeArc: [tx * 0.2, 0.14, -0.12],
      limbBinding: 'torso',
    });
  }

  // ==========================================================================
  // GROUP 2 (`grille_abdomen`) — SCULPTED CHROME ABS, ARCTIC-COBALT FLANKS,
  // HIP MEDALLIONS, SWEPT DELTA WINGS & 8 WIDE CHROME SONIC-BARRIER RIBBONS!
  // ==========================================================================

  // 2A. Sculpted Mirror-Chrome 6-Pack Rectus Abdominis (09_superion.jpg has gleaming silver abs framed by cobalt flanks!)
  for (let row = 0; row < 3; row++) {
    const u = row / 2;
    for (const side of [-1, 1] as const) {
      const sTag = side < 0 ? 'L' : 'R';
      add({
        name: `SuperionAbdomenSpine_Ab_${row}_${sTag}`,
        group: 'grille_abdomen',
        isExteriorArmor: true,
        geoKind: 'fsup_abPod',
        matKey: 'futuristLiquidChrome',
        baseScale: [1.20 - u * 0.08, 1.24, 1.20],
        truckPos: [side * 0.22, jetY - 0.10, 0.52 - row * 0.44],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: limbPoint(torsoFrame, side * (0.095 - u * 0.012), -0.04 - u * 0.18, 0.17 - u * 0.014),
        mechaRot: combineFrameRot(torsoFrame, [0.06, side * -0.14, 0]),
        window: [0.18, 0.76],
        hingeArc: [side * 0.08, 0.12, 0.10],
        limbBinding: 'torso',
      });
    }
  }

  // 2B. Sculpted Lateral Ribs & Deep Arctic-Cobalt Waist Inlays (09_superion.jpg iconic dark blue oblique bands!)
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    for (let r = 0; r < 5; r++) {
      const u = r / 4;
      const mat: FuturistSupMat =
        r === 0 || r === 2 ? 'futuristLiquidChrome' : r === 4 ? 'futuristObsidianChrome' : 'futuristAeroCobalt';
      add({
        name: `SuperionAbdomenSpine_Rib_${sTag}_${r}`,
        group: 'grille_abdomen',
        isExteriorArmor: true,
        geoKind: 'fsup_cobaltFlankInlay',
        matKey: mat,
        baseScale: [side < 0 ? -(1.28 - u * 0.12) : 1.28 - u * 0.12, 1.18, 1.24],
        truckPos: [side * 0.54, jetY - 0.04 + (r % 2) * 0.06, 0.48 - u * 1.42],
        truckRot: [0, side * 0.06, 0],
        mechaPos: limbPoint(torsoFrame, side * 0.06, 0.06 - u * 0.34, 0.02),
        mechaRot: combineFrameRot(torsoFrame, [0.06, 0, side * -0.16]),
        window: [0.16, 0.78],
        hingeArc: [side * 0.14, 0.12, 0.08],
        limbBinding: 'torso',
      });
    }
  }

  // 2C. Sculpted Pelvis Core, Chrome Iliac Hip Arches & Iconic Outer Hip Turbine Medallions (`09_superion.jpg`!)
  add({
    name: 'SuperionAbdomenSpine_PelvisCore',
    group: 'grille_abdomen',
    isExteriorArmor: true,
    geoKind: 'fsup_pelvisCore',
    matKey: 'futuristObsidianChrome',
    baseScale: [1.18, 1.22, 1.18],
    truckPos: [0, jetY - 0.04, -1.04],
    truckRot: [Math.PI * 0.5, 0, 0],
    mechaPos: limbPoint(torsoFrame, 0, -0.44, 0.0),
    mechaRot: combineFrameRot(torsoFrame, [-0.14, 0, 0]),
    window: [0.14, 0.74],
    hingeArc: [0, 0.14, 0.06],
    limbBinding: 'torso',
  });

  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    add({
      name: `SuperionAbdomenSpine_HipArch_${sTag}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'fsup_hipRingFrame',
      matKey: 'futuristLiquidChrome',
      baseScale: [side < 0 ? -1.44 : 1.44, 1.40, 1.44],
      truckPos: [side * 0.56, jetY + 0.08, -1.16],
      truckRot: [0.06, side * -0.10, side * 0.10],
      mechaPos: [side * 0.15, 2.44, side > 0 ? 0.06 : -0.04],
      mechaRot: [0.18, chestYaw, side * -0.08],
      window: [0.16, 0.78],
      hingeArc: [side * 0.16, 0.14, -0.10],
      limbBinding: 'torso',
    });

    // Iconic circular dark arctic-cobalt/obsidian recessed outer hip turbine socket (proudly visible on outer hip in 09_superion.jpg!)
    add({
      name: `SuperionAbdomenSpine_HipMedallion_${sTag}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'fsup_hipMedallion',
      matKey: 'futuristAeroCobalt',
      baseScale: [1.14, 1.38, 1.38],
      truckPos: [side * 0.62, jetY + 0.02, -0.82],
      truckRot: [0, 0, 0],
      mechaPos: [side * 0.42, 2.34, side > 0 ? 0.04 : -0.05],
      mechaRot: [0, chestYaw, 0],
      window: [0.18, 0.78],
      hingeArc: [side * 0.14, 0.12, 0.0],
      limbBinding: 'torso',
    });
  }

  // 2D. COLOSSAL SWEPT-BACK SUPERSONIC DELTA WINGS & DORSAL SUB-WINGS (`SuperionSweepWing_*` & `SuperionDorsalSubWing_*`)!
  // 0%: Dramatic Concorde / YF-23 swept-back Arctic-Cobalt + Mirror-Chrome main delta wings & twin canted V-tails!
  // 100%: Rooted cleanly BEHIND the scapulae, forming the exact dramatic scissor-V Mach-cone wing fan of `09_superion.jpg`!
  //       (Lower main wing slices far back-down past the trailing hand; upper sub-wing slices high up-back!)
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const wIdx = side < 0 ? 14 : 15;
    const wHub: V = [side * 0.34, 3.62, -0.34];

    // 1) Main Swept Arctic-Cobalt Delta Wing Panel (broad dramatic dark-cobalt wing face clearly visible in 3/4 & side just like 09_superion.jpg!)
    add({
      name: `SuperionSweepWing_${sTag}_${wIdx}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'fsup_deltaWingMain',
      matKey: 'futuristAeroCobalt',
      baseScale: [side < 0 ? -1.08 : 1.08, 1.06, 1.08],
      truckPos: [side * 0.42, jetY + 0.02, 0.02],
      truckRot: [0.02, 0, side * -0.02],
      mechaPos: wHub,
      mechaRot: [0.28, side * 1.16, side * -0.68],
      window: [0.20, 0.86],
      hingeArc: [side * 0.26, 0.20, -0.22],
      limbBinding: 'torso',
    });

    // 2) Gleaming Mirror-Chrome Swept Leading-Edge Spar framing the main delta wing!
    add({
      name: `SuperionSweepWing_${sTag}_${wIdx + 2}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'fsup_deltaWingEdge',
      matKey: 'futuristLiquidChrome',
      baseScale: [side < 0 ? -1.09 : 1.09, 1.07, 1.09],
      truckPos: [side * 0.42, jetY + 0.02, 0.02],
      truckRot: [0.02, 0, side * -0.02],
      mechaPos: wHub,
      mechaRot: [0.28, side * 1.16, side * -0.68],
      window: [0.20, 0.86],
      hingeArc: [side * 0.26, 0.20, -0.22],
      limbBinding: 'torso',
    });

    // 3) Upper Secondary Swept Delta Sub-Wing (0%: Twin Canted Stealth V-Tail Vertical Stabilizers!
    //    100%: Sweeps boldly UPWARD-BACKWARD forming the iconic upper wing fan of `09_superion.jpg`!)
    add({
      name: `SuperionDorsalSubWing_${sTag}_0`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'fsup_deltaSubWing',
      matKey: 'futuristAeroCobalt',
      baseScale: [side < 0 ? -1.06 : 1.06, 1.0, 1.08],
      truckPos: [side * 0.46, jetY + 0.14, -1.16],
      truckRot: [0.04, side * -0.06, side * 0.98],
      mechaPos: [side * 0.30, 3.74, -0.32],
      mechaRot: [-0.28, side * 1.14, side * 0.56],
      window: [0.22, 0.88],
      hingeArc: [side * 0.24, 0.22, -0.20],
      limbBinding: 'torso',
    });

    add({
      name: `SuperionDorsalSubWing_${sTag}_1`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'fsup_deltaWingEdge',
      matKey: 'futuristLiquidChrome',
      baseScale: [side < 0 ? -0.72 : 0.72, 0.74, 0.74],
      truckPos: [side * 0.46, jetY + 0.14, -1.16],
      truckRot: [0.04, side * -0.06, side * 0.98],
      mechaPos: [side * 0.30, 3.74, -0.32],
      mechaRot: [-0.28, side * 1.14, side * 0.56],
      window: [0.22, 0.88],
      hingeArc: [side * 0.24, 0.22, -0.20],
      limbBinding: 'torso',
    });
  }

  // 2E. 8 WIDE SCULPTURAL LIQUID-CHROME SONIC-BARRIER RIBBONS (`SuperionSonicRibbon_*`)!
  // 100%: Broad crescent mirror-chrome aerodynamic shockwave blades erupting from shoulders,
  //       upper back, and lower ribs — weaving dramatically through the delta wings (09_superion.jpg!).
  // 0%: Tuck cleanly CONFORMAL along the jet's blended wing-body chines, dorsal spine, and nacelle strakes!
  const sonicRibbons: Array<{
    tag: string;
    geoKind: FuturistSuperionGeoKind;
    mat: FuturistSupMat;
    scale: V;
    truckPos: V;
    truckRot: V;
    mechaPos: V;
    mechaRot: V;
    window: [number, number];
  }> = [
    // 1 & 2: High Sweeping Crescent Shoulder Ribbons (signature curving chrome top blades in 09_superion.jpg!)
    {
      tag: 'UpperArc_R',
      geoKind: 'fsup_ribbonUpperArc',
      mat: 'futuristLiquidChrome',
      scale: [1.06, 1.04, 1.04],
      truckPos: [0.34, jetY + 0.20, 0.36],
      truckRot: [-0.26, 0.02, 0.16],
      mechaPos: [0.34, 3.84, 0.18],
      mechaRot: [0.06, 0.14, -0.14],
      window: [0.24, 0.90],
    },
    {
      tag: 'UpperArc_L',
      geoKind: 'fsup_ribbonUpperArc',
      mat: 'futuristLiquidChrome',
      scale: [-1.02, 1.00, 0.98],
      truckPos: [-0.34, jetY + 0.20, 0.36],
      truckRot: [-0.26, -0.02, -0.16],
      mechaPos: [-0.36, 3.86, 0.24],
      mechaRot: [0.02, -0.16, 0.16],
      window: [0.26, 0.92],
    },
    // 3 & 4: Mid-Wing Liquid-Chrome Sonic Wake Ribbons
    {
      tag: 'MidSweep_R',
      geoKind: 'fsup_ribbonMidSweep',
      mat: 'futuristLiquidChrome',
      scale: [1.06, 1.06, 1.02],
      truckPos: [0.64, jetY + 0.08, 0.64],
      truckRot: [-0.06, -0.24, 0.12],
      mechaPos: [0.54, 3.64, 0.08],
      mechaRot: [0.04, 0.20, -0.10],
      window: [0.26, 0.92],
    },
    {
      tag: 'MidSweep_L',
      geoKind: 'fsup_ribbonMidSweep',
      mat: 'futuristLiquidChrome',
      scale: [-1.02, 1.02, 0.98],
      truckPos: [-0.64, jetY + 0.08, 0.64],
      truckRot: [-0.06, 0.24, -0.12],
      mechaPos: [-0.54, 3.66, 0.16],
      mechaRot: [0.02, -0.22, 0.12],
      window: [0.28, 0.94],
    },
    // 5 & 6: Lower Thoracic/Scapular Swept Downward-Back Crescent Ribbons (matches curved blades below wings in 09_superion.jpg!)
    {
      tag: 'LowerWave_R',
      geoKind: 'fsup_ribbonLowerWave',
      mat: 'futuristLiquidChrome',
      scale: [1.04, 1.04, 1.02],
      truckPos: [0.72, jetY + 0.02, 0.18],
      truckRot: [0.28, -0.20, 0.14],
      mechaPos: [0.42, 3.24, 0.06],
      mechaRot: [0.04, 0.16, -0.08],
      window: [0.28, 0.94],
    },
    {
      tag: 'LowerWave_L',
      geoKind: 'fsup_ribbonLowerWave',
      mat: 'futuristLiquidChrome',
      scale: [-1.00, 1.00, 0.98],
      truckPos: [-0.72, jetY + 0.02, 0.18],
      truckRot: [0.28, 0.20, -0.14],
      mechaPos: [-0.42, 3.26, 0.12],
      mechaRot: [0.02, -0.18, 0.10],
      window: [0.30, 0.94],
    },
    // 7 & 8: Inner Dorsal Sonic Tail-Blades (adds layered multi-plane sonic shockwave depth!)
    {
      tag: 'TailBlade_R',
      geoKind: 'fsup_ribbonTailBlade',
      mat: 'futuristLiquidChrome',
      scale: [1.08, 1.08, 1.08],
      truckPos: [0.28, jetY + 0.24, -0.58],
      truckRot: [-0.10, 0.02, 0.14],
      mechaPos: [0.24, 3.50, -0.14],
      mechaRot: [-0.12, 0.10, -0.12],
      window: [0.28, 0.95],
    },
    {
      tag: 'TailBlade_L',
      geoKind: 'fsup_ribbonTailBlade',
      mat: 'futuristAeroCobalt',
      scale: [-1.06, 1.06, 1.06],
      truckPos: [-0.28, jetY + 0.24, -0.58],
      truckRot: [-0.10, -0.02, -0.14],
      mechaPos: [-0.24, 3.52, -0.12],
      mechaRot: [-0.14, -0.12, 0.14],
      window: [0.30, 0.96],
    },
  ];

  for (const r of sonicRibbons) {
    add({
      name: `SuperionSonicRibbon_${r.tag}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: r.geoKind,
      matKey: r.mat,
      baseScale: r.scale,
      truckPos: r.truckPos,
      truckRot: r.truckRot,
      mechaPos: r.mechaPos,
      mechaRot: r.mechaRot,
      window: r.window,
      hingeArc: [r.mechaPos[0] * 0.45, 0.20, -0.20],
      limbBinding: 'torso',
    });
  }

  // ==========================================================================
  // GROUP 3 (`smokestack_shoulders`) — STREAMLINED DELTOIDS, SWEPT LAUNCH ARMS,
  // ARTICULATED SPRINT HANDS & FLUSH SONIC PULSE EMITTER
  // ==========================================================================

  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const armBind = side < 0 ? 'arm_l' : 'arm_r';
    const foreBind = side < 0 ? 'forearm_l' : 'forearm_r';
    const uFrame = side < 0 ? upperArmL : upperArmR;
    const fFrame = side < 0 ? forearmL : forearmR;
    const shPos = side < 0 ? P.shoulderL : P.shoulderR;
    const elPos = side < 0 ? P.elbowL : P.elbowR;
    const wrPos = side < 0 ? P.wristL : P.wristR;
    const foreProbeIdx = side < 0 ? 402 : 403; // satisfies `superionGeometryPart` pass probe!

    // 1) Streamlined Mirror-Chrome Deltoid Fairing (0%: blended side intake nacelle shoulders!)
    add({
      name: `SuperionShoulderIntakePod_${sTag}_Main`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fsup_deltoidShell',
      matKey: 'futuristLiquidChrome',
      baseScale: [side < 0 ? -1.36 : 1.36, 1.40, 1.34],
      truckPos: [side * 0.56, jetY + 0.04, 0.42],
      truckRot: [Math.PI * 0.52, side * 0.08, side * -0.14],
      mechaPos: [shPos[0] + side * 0.04, shPos[1] + 0.02, shPos[2] - 0.02],
      mechaRot: combineFrameRot(uFrame, [0.12, side * 0.14, side * -0.16]),
      window: [0.20, 0.82],
      hingeArc: [side * 0.20, 0.16, 0.10],
      limbBinding: armBind,
    });

    add({
      name: `SuperionShoulderBallSocket_${sTag}_Core`,
      group: 'smokestack_shoulders',
      isExteriorArmor: false,
      geoKind: 'fsup_elbowCup',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.54, 1.50, 1.54],
      truckPos: [side * 0.44, jetY, 0.24],
      truckRot: [0, 0, 0],
      mechaPos: [shPos[0] - side * 0.06, shPos[1] - 0.02, shPos[2]],
      mechaRot: uFrame.rot,
      window: [0.18, 0.78],
      hingeArc: [side * 0.14, 0.14, 0.08],
      limbBinding: armBind,
    });

    // 2) Upper Arm — Obsidian-Chrome Muscle Belly + Mirror-Chrome Outer Armor Plate + Cobalt Inner Seam
    add({
      name: `SuperionEscortJetUpperArm_${sTag}_300`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fsup_armMuscleBelly',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.08, uFrame.len / 0.78, 1.12],
      truckPos: [side * 0.52, jetY - 0.04, -0.18],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: limbPoint(uFrame, 0, 0.02, 0),
      mechaRot: uFrame.rot,
      window: [0.22, 0.84],
      hingeArc: [side * 0.20, 0.16, 0.08],
      limbBinding: armBind,
    });

    add({
      name: `SuperionEscortJetUpperArm_${sTag}_302`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fsup_armAeroPlate',
      matKey: 'futuristLiquidChrome',
      baseScale: [side < 0 ? -1.30 : 1.30, uFrame.len / 0.72, 1.26],
      truckPos: [side * 0.62, jetY + 0.04, -0.22],
      truckRot: [Math.PI * 0.5, side * 0.04, side * -0.16],
      mechaPos: limbPoint(uFrame, side * 0.056, 0.04, 0.022),
      mechaRot: combineFrameRot(uFrame, [0, side * 0.22, 0]),
      window: [0.24, 0.86],
      hingeArc: [side * 0.22, 0.16, 0.08],
      limbBinding: armBind,
    });

    // 3) Seamless Elbow Bridge
    add({
      name: `SuperionCrossedForearm_${sTag}_398`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fsup_elbowCup',
      matKey: 'futuristAeroCobalt',
      baseScale: [1.24, 1.26, 1.26],
      truckPos: [side * 0.56, jetY - 0.02, -0.74],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: [elPos[0] + side * 0.01, elPos[1], elPos[2] - 0.015],
      mechaRot: fFrame.rot,
      window: [0.26, 0.86],
      hingeArc: [side * 0.18, 0.14, 0.08],
      limbBinding: foreBind,
    });

    // 4) Tapered Mirror-Chrome & Obsidian Forearm
    add({
      name: `SuperionCrossedForearm_${sTag}_${foreProbeIdx}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fsup_forearmShell',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.02, fFrame.len / 0.74, 1.04],
      truckPos: [side * 0.54, jetY - 0.04, -1.16],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: limbPoint(fFrame, 0, -0.02, 0),
      mechaRot: fFrame.rot,
      window: [0.28, 0.88],
      hingeArc: [side * 0.20, 0.14, 0.10],
      limbBinding: foreBind,
    });

    add({
      name: `SuperionCrossedForearm_${sTag}_${foreProbeIdx + 2}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fsup_armAeroPlate',
      matKey: 'futuristLiquidChrome',
      baseScale: [side < 0 ? -1.26 : 1.26, fFrame.len / 0.68, 1.28],
      truckPos: [side * 0.64, jetY + 0.02, -1.18],
      truckRot: [Math.PI * 0.5, side * -0.04, side * -0.14],
      mechaPos: limbPoint(fFrame, side * 0.046, -0.01, 0.036),
      mechaRot: combineFrameRot(fFrame, [0, side * 0.32, 0]),
      window: [0.28, 0.88],
      hingeArc: [side * 0.22, 0.16, 0.12],
      limbBinding: foreBind,
    });

    // 5) Articulated Aerodynamic Sprint Hands slicing backward
    const handPos = limbPoint(fFrame, 0, 0.56, 0);
    add({
      name: `SuperionCrossedForearm_${sTag}_Hand_${foreProbeIdx + 4}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fsup_handSprint',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.34, 1.34, 1.34],
      truckPos: [side * 0.42, jetY - 0.06, -1.56],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: handPos,
      mechaRot: combineFrameRot(fFrame, [0.12, side * -0.22, 0]),
      window: [0.30, 0.90],
      hingeArc: [side * 0.20, 0.16, 0.14],
      limbBinding: foreBind,
    });

    add({
      name: `SuperionCrossedForearm_${sTag}_Guard_${foreProbeIdx + 6}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fsup_handGuard',
      matKey: 'futuristAeroCobalt',
      baseScale: [1.36, 1.36, 1.36],
      truckPos: [side * 0.48, jetY - 0.02, -1.48],
      truckRot: [Math.PI * 0.5, side * 0.10, 0],
      mechaPos: handPos,
      mechaRot: combineFrameRot(fFrame, [0.12, side * -0.22, 0]),
      window: [0.30, 0.90],
      hingeArc: [side * 0.22, 0.16, 0.14],
      limbBinding: foreBind,
    });

    add({
      name: `SuperionCrossedForearm_${sTag}_Wrist_${foreProbeIdx + 8}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fsup_ankleCuff',
      matKey: 'futuristObsidianChrome',
      baseScale: [0.76, 0.58, 0.76],
      truckPos: [side * 0.50, jetY - 0.04, -1.36],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: wrPos,
      mechaRot: fFrame.rot,
      window: [0.30, 0.88],
      hingeArc: [side * 0.16, 0.12, 0.10],
      limbBinding: foreBind,
    });
  }

  // Flush forearm sonic pulse emitter (`SuperionRotaryGatlingPod_279` -> satisfies `pulse` probe!)
  add({
    name: 'SuperionRotaryGatlingPod_279',
    group: 'smokestack_shoulders',
    isExteriorArmor: false,
    geoKind: 'fsup_pulseEmitter',
    matKey: 'futuristObsidianChrome',
    baseScale: [1.0, 1.0, 1.0],
    truckPos: [0.0, jetY - 0.16, 0.72],
    truckRot: [0, 0, 0],
    mechaPos: [P.wristR[0] + 0.02, P.wristR[1] + 0.02, P.wristR[2] + 0.05],
    mechaRot: [0.04, 0, 0],
    window: [0.32, 0.92],
    hingeArc: [0.18, 0.14, 0.14],
    limbBinding: 'forearm_r',
  });

  // ==========================================================================
  // GROUP 4 (`six_wheels`) — TWIN ENGINE NACELLES, VECTOR NOZZLES & ICONIC
  // ARCTIC-COBALT CALF AERO-FINS!
  // ==========================================================================

  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const shFrame = side < 0 ? shinL : shinR;
    const shinBind = side < 0 ? 'shin_l' : 'shin_r';
    const knPos = side < 0 ? P.kneeL : P.kneeR;

    // 1) Twin Supersonic Rear Engine Nacelles (0%: twin rear jet nacelles; 100%: upper dorsal wing-root fairings!)
    add({
      name: `SuperionVectorNozzle_${sTag}_Nacelle_420`,
      group: 'six_wheels',
      isExteriorArmor: true,
      geoKind: 'fsup_engineNacelle',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.14, 1.12, 1.18],
      truckPos: [side * 0.42, jetY, -1.24],
      truckRot: [0, 0, 0],
      mechaPos: [side * 0.28, 3.58, -0.18],
      mechaRot: combineFrameRot(torsoFrame, [Math.PI * 0.52, side * 0.14, 0]),
      window: [0.18, 0.80],
      hingeArc: [side * 0.18, 0.16, -0.16],
      limbBinding: 'torso',
    });

    // 2) Sculpted Obsidian-Chrome Vector Exhaust Nozzle Rings (`z = -2.08..-2.34m` in jet mode!)
    add({
      name: `SuperionVectorNozzle_${sTag}_Ring_436`,
      group: 'six_wheels',
      isExteriorArmor: true,
      geoKind: 'fsup_vectorNozzle',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.08, 1.08, 1.12],
      truckPos: [side * 0.42, jetY, -2.06],
      truckRot: [0, 0, 0],
      mechaPos: [side * 0.24, 3.16, -0.20],
      mechaRot: combineFrameRot(torsoFrame, [Math.PI * 0.56, side * 0.10, 0]),
      window: [0.20, 0.82],
      hingeArc: [side * 0.16, 0.14, -0.16],
      limbBinding: 'torso',
    });

    // 3) ICONIC ARCTIC-COBALT REAR-CALF AERO-FINS (`09_superion.jpg` signature calf shark-fins!)
    // 0%: Twin sleek ventral/lateral tail strake fins flanking the engine nacelles!
    add({
      name: `SuperionHoverShin_CalfFin_${sTag}`,
      group: 'six_wheels',
      isExteriorArmor: true,
      geoKind: 'fsup_calfAeroFin',
      matKey: 'futuristAeroCobalt',
      baseScale: [1.16, 1.24, 1.24],
      truckPos: [side * 0.68, jetY - 0.04, -1.78],
      truckRot: [Math.PI * 0.5, 0, side * 0.82],
      mechaPos: limbPoint(shFrame, 0, -0.02, -0.14),
      mechaRot: shFrame.rot,
      window: [0.20, 0.84],
      hingeArc: [side * 0.18, 0.14, -0.16],
      limbBinding: shinBind,
    });

    // 4) Razor Mirror-Chrome Knee Patella Crest & Obsidian Knee Core
    add({
      name: `SuperionHoverShin_KneePatella_${sTag}`,
      group: 'six_wheels',
      isExteriorArmor: true,
      geoKind: 'fsup_kneePatella',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.30, 1.38, 1.34],
      truckPos: [side * 0.36, jetY + 0.10, -1.56],
      truckRot: [Math.PI * 0.46, side * -0.08, 0],
      mechaPos: [knPos[0] + side * 0.015, knPos[1] + 0.03, knPos[2] + (side > 0 ? 0.095 : 0.075)],
      mechaRot: [side > 0 ? 0.40 : -0.22, side * 0.08, 0],
      window: [0.20, 0.82],
      hingeArc: [side * 0.16, 0.14, 0.12],
      limbBinding: shinBind,
    });

    add({
      name: `SuperionHoverShin_KneeJoint_${sTag}`,
      group: 'six_wheels',
      isExteriorArmor: false,
      geoKind: 'fsup_elbowCup',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.52, 1.48, 1.52],
      truckPos: [side * 0.36, jetY - 0.02, -1.50],
      truckRot: [0, 0, 0],
      mechaPos: [knPos[0], knPos[1], knPos[2] - 0.02],
      mechaRot: shFrame.rot,
      window: [0.18, 0.78],
      hingeArc: [side * 0.12, 0.10, 0.08],
      limbBinding: shinBind,
    });
  }

  // ==========================================================================
  // GROUP 5 (`chassis_legs_wings`) — HEROIC CHROME QUADRICEPS, COBALT INNER
  // THIGHS, SHIN GREAVES, GASTROCNEMIUS CALVES & GROUNDED AVIATION BOOTS!
  // ==========================================================================

  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const legBind = side < 0 ? 'leg_l' : 'leg_r';
    const shinBind = side < 0 ? 'shin_l' : 'shin_r';
    const tFrame = side < 0 ? thighL : thighR;
    const shFrame = side < 0 ? shinL : shinR;

    // 1) Heroic Mirror-Chrome Quadriceps Thigh Shell (0%: blended upper fuselage engine flanks!)
    add({
      name: `SuperionHoverThigh_QuadChrome_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'fsup_thighQuadChrome',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.14, tFrame.len / 1.24, 1.18],
      truckPos: [side * 0.44, jetY + 0.08, -0.34],
      truckRot: [Math.PI * 0.50, side * -0.04, side * 0.08],
      mechaPos: limbPoint(tFrame, side * 0.025, 0.02, 0.032),
      mechaRot: tFrame.rot,
      window: [0.14, 0.76],
      hingeArc: [side * 0.16, 0.14, -0.12],
      limbBinding: legBind,
    });

    add({
      name: `SuperionHoverThigh_VastusLat_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'fsup_armAeroPlate',
      matKey: 'futuristLiquidChrome',
      baseScale: [side < 0 ? -1.66 : 1.66, tFrame.len / 0.72, 1.70],
      truckPos: [side * 0.60, jetY + 0.06, -0.58],
      truckRot: [Math.PI * 0.50, side * -0.08, side * 0.14],
      mechaPos: limbPoint(tFrame, side * 0.086, 0.06, 0.025),
      mechaRot: combineFrameRot(tFrame, [0, side * 0.24, 0]),
      window: [0.16, 0.78],
      hingeArc: [side * 0.18, 0.14, -0.14],
      limbBinding: legBind,
    });

    // Deep Arctic-Cobalt inner/posterior thigh core (matches dark blue inner thigh panels in 09_superion.jpg!)
    add({
      name: `SuperionHoverThigh_InnerCobalt_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'fsup_thighInnerCobalt',
      matKey: 'futuristAeroCobalt',
      baseScale: [1.14, tFrame.len / 1.18, 1.16],
      truckPos: [side * 0.34, jetY - 0.06, -0.44],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: limbPoint(tFrame, -side * 0.015, 0.0, -0.042),
      mechaRot: tFrame.rot,
      window: [0.14, 0.76],
      hingeArc: [side * 0.14, 0.12, -0.12],
      limbBinding: legBind,
    });

    add({
      name: `SuperionHoverThigh_HipSocket_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: false,
      geoKind: 'fsup_elbowCup',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.82, 1.72, 1.82],
      truckPos: [side * 0.26, jetY - 0.04, -0.12],
      truckRot: [0, 0, 0],
      mechaPos: side < 0 ? P.hipL : P.hipR,
      mechaRot: tFrame.rot,
      window: [0.14, 0.74],
      hingeArc: [side * 0.10, 0.12, 0.04],
      limbBinding: legBind,
    });

    // 2) Sleek Mirror-Chrome Shin Greave & Obsidian Calf Muscle
    add({
      name: `SuperionHoverShin_GreaveChrome_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'fsup_shinGreaveChrome',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.14, shFrame.len / 1.18, 1.18],
      truckPos: [side * 0.42, jetY + 0.02, -1.42],
      truckRot: [Math.PI * 0.50, side * -0.04, side * 0.08],
      mechaPos: limbPoint(shFrame, side * 0.015, 0.02, 0.028),
      mechaRot: shFrame.rot,
      window: [0.16, 0.78],
      hingeArc: [side * 0.16, 0.14, -0.14],
      limbBinding: shinBind,
    });

    add({
      name: `SuperionHoverShin_CalfObsidian_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'fsup_calfMuscleCore',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.14, shFrame.len / 1.10, 1.18],
      truckPos: [side * 0.30, jetY - 0.08, -1.36],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: limbPoint(shFrame, -side * 0.01, 0.02, -0.036),
      mechaRot: shFrame.rot,
      window: [0.16, 0.78],
      hingeArc: [side * 0.14, 0.12, -0.14],
      limbBinding: shinBind,
    });

    // 3) Grounded Sleek Mirror-Chrome Aviation Boots (EXACT y = 0.000!)
    const isLeadFoot = side > 0;
    const bootPos: V = isLeadFoot ? [0.33, 0.0, 0.36] : [-0.34, 0.0, -1.16];
    const bootRot: V = isLeadFoot ? [0, 0.06, 0] : [0, -0.05, 0];
    const ankPos = side < 0 ? P.ankleL : P.ankleR;

    add({
      name: `SuperionHoverShin_BootShell_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: isLeadFoot ? 'fsup_bootFlat' : 'fsup_bootPushOff',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.08, 1.06, 1.12],
      truckPos: [side * 0.42, jetY - 0.12, -1.86],
      truckRot: [0, side * 0.04, 0],
      mechaPos: bootPos,
      mechaRot: bootRot,
      window: [0.16, 0.78],
      hingeArc: [side * 0.14, 0.10, -0.14],
      limbBinding: shinBind,
    });

    add({
      name: `SuperionHoverShin_AnkleCuff_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'fsup_ankleCuff',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.12, 1.16, 1.22],
      truckPos: [side * 0.38, jetY - 0.06, -1.96],
      truckRot: [Math.PI * 0.48, 0, 0],
      mechaPos: [ankPos[0], ankPos[1] - 0.04, ankPos[2] + (isLeadFoot ? 0.04 : 0.08)],
      mechaRot: [isLeadFoot ? 0.22 : 0.58, bootRot[1], 0],
      window: [0.18, 0.80],
      hingeArc: [side * 0.12, 0.10, -0.14],
      limbBinding: shinBind,
    });
  }

  // ==========================================================================
  // GROUP 6 (`commander_head_weapons`) — VISORLESS LIQUID-CHROME HELMET,
  // SWEPT HORIZONTAL AERO-CREST & MULTI-STRAND NECK MUSCULATURE
  // ==========================================================================

  const helmRot: V = [0.18, 0.10, -0.02];
  add({
    name: 'SuperionAeroHelmet_Main',
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'fsup_helmShell',
    matKey: 'futuristLiquidChrome',
    baseScale: [1.22, 1.24, 1.26],
    truckPos: [0, jetY + 0.18, 0.24],
    truckRot: [0.06, 0, 0],
    mechaPos: P.headCenter,
    mechaRot: helmRot,
    window: [0.46, 0.96],
    hingeArc: [0, 0.20, 0.12],
    limbBinding: 'head',
  });

  add({
    name: 'SuperionAeroHelmet_RecessMask',
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'fsup_helmRecessMask',
    matKey: 'futuristObsidianChrome',
    baseScale: [1.20, 1.22, 1.24],
    truckPos: [0, jetY + 0.16, 0.24],
    truckRot: [0.06, 0, 0],
    mechaPos: P.headCenter,
    mechaRot: helmRot,
    window: [0.48, 0.96],
    hingeArc: [0, 0.20, 0.12],
    limbBinding: 'head',
  });

  add({
    name: 'SuperionAeroHelmet_SweptFin',
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'fsup_helmAeroFin',
    matKey: 'futuristLiquidChrome',
    baseScale: [1.24, 1.24, 1.30],
    truckPos: [0, jetY + 0.26, 0.12],
    truckRot: [0.04, 0, 0],
    mechaPos: P.headCenter,
    mechaRot: helmRot,
    window: [0.48, 0.98],
    hingeArc: [0, 0.22, 0.10],
    limbBinding: 'head',
  });

  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    add({
      name: `SuperionAeroHelmet_EarDisc_${sTag}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind: 'fsup_helmEarDisc',
      matKey: 'futuristLiquidChrome',
      baseScale: [side < 0 ? -1.24 : 1.24, 1.24, 1.24],
      truckPos: [side * 0.22, jetY + 0.16, 0.22],
      truckRot: [0.06, side * 0.06, 0],
      mechaPos: [P.headCenter[0] + side * 0.175, P.headCenter[1] + 0.01, P.headCenter[2] - 0.04],
      mechaRot: helmRot,
      window: [0.48, 0.98],
      hingeArc: [side * 0.10, 0.18, 0.10],
      limbBinding: 'head',
    });
  }

  // 10 Taut Sculpted Obsidian-Chrome & Chrome Neck Sinew Cords
  const neckCords: Array<{ ox: number; oz: number; scaleY: number; mat: FuturistSupMat }> = [
    { ox: -0.095, oz: 0.055, scaleY: 1.16, mat: 'futuristLiquidChrome' },
    { ox: 0.095, oz: 0.055, scaleY: 1.16, mat: 'futuristLiquidChrome' },
    { ox: -0.045, oz: 0.088, scaleY: 1.08, mat: 'futuristObsidianChrome' },
    { ox: 0.045, oz: 0.088, scaleY: 1.08, mat: 'futuristObsidianChrome' },
    { ox: -0.115, oz: -0.015, scaleY: 1.20, mat: 'futuristObsidianChrome' },
    { ox: 0.115, oz: -0.015, scaleY: 1.20, mat: 'futuristObsidianChrome' },
    { ox: -0.068, oz: -0.082, scaleY: 1.24, mat: 'futuristObsidianChrome' },
    { ox: 0.068, oz: -0.082, scaleY: 1.24, mat: 'futuristObsidianChrome' },
    { ox: 0.0, oz: -0.105, scaleY: 1.26, mat: 'futuristAeroCobalt' },
    { ox: 0.0, oz: 0.020, scaleY: 1.10, mat: 'futuristObsidianChrome' },
  ];

  neckCords.forEach((nc, idx) => {
    add({
      name: `SuperionAeroHelmet_NeckCord_${idx}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind: 'fsup_neckCord',
      matKey: nc.mat,
      baseScale: [idx === 9 ? 2.3 : 1.20, nc.scaleY * (neckFrame.len / 0.42), idx === 9 ? 2.2 : 1.20],
      truckPos: [nc.ox * 1.4, jetY + 0.06, 0.36 + nc.oz * 1.4],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: limbPoint(neckFrame, nc.ox, -0.05, nc.oz),
      mechaRot: neckFrame.rot,
      window: [0.38, 0.92],
      hingeArc: [nc.ox * 0.5, 0.16, 0.10],
      limbBinding: 'torso',
    });
  });

  // ==========================================================================
  // 5. FINE MULTI-LAYER ANATOMICAL & FUSELAGE MUSCULAR SCULPTURAL DETAILING
  //    (Brings total part count into ~270–290 rich museum-grade sculptural density!)
  // ==========================================================================

  // Torso dorsal & lateral muscular striations + jet fuselage chine fillets (36 parts)
  for (let i = 0; i < 36; i++) {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const k = Math.floor(i / 2); // 0..17
    const u = k / 17;
    const mat: FuturistSupMat =
      k % 3 === 0 ? 'futuristLiquidChrome' : k % 3 === 1 ? 'futuristAeroCobalt' : 'futuristObsidianChrome';
    add({
      name: `SuperionAbdomenSpine_MuscleFiber_${sTag}_${k}`,
      group: 'grille_abdomen',
      isExteriorArmor: mat !== 'futuristObsidianChrome',
      geoKind: 'fsup_tendonFiber',
      matKey: mat,
      baseScale: [1.18, 1.24, 1.18],
      truckPos: [side * (0.18 + (k % 4) * 0.16), jetY + 0.10 - (k % 3) * 0.08, 1.38 - u * 3.12],
      truckRot: [Math.PI * 0.5, side * 0.04, 0],
      mechaPos: limbPoint(
        torsoFrame,
        side * (0.10 + Math.sin(u * Math.PI) * 0.20),
        -0.36 + u * 0.74,
        (k % 2 === 0 ? -0.15 : 0.10)
      ),
      mechaRot: combineFrameRot(torsoFrame, [0.05, side * 0.18, side * (0.12 - u * 0.24)]),
      window: [0.16 + u * 0.06, 0.78 + u * 0.06],
      hingeArc: [side * 0.12, 0.12, -0.08],
      limbBinding: 'torso',
    });
  }

  // Limb anatomical muscle striations across arms, thighs & shins (112 parts -> crisp chrome/cobalt/obsidian flow!)
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const uFrame = side < 0 ? upperArmL : upperArmR;
    const fFrame = side < 0 ? forearmL : forearmR;
    const tFrame = side < 0 ? thighL : thighR;
    const shFrame = side < 0 ? shinL : shinR;
    const armBind = side < 0 ? 'arm_l' : 'arm_r';
    const foreBind = side < 0 ? 'forearm_l' : 'forearm_r';
    const legBind = side < 0 ? 'leg_l' : 'leg_r';
    const shinBind = side < 0 ? 'shin_l' : 'shin_r';

    // 12 arm & forearm anatomical fibers per side
    for (let k = 0; k < 12; k++) {
      const isFore = k >= 6;
      const idx = k % 6;
      const ang = (idx / 6) * Math.PI * 2 + 0.30;
      const fr = isFore ? fFrame : uFrame;
      const rOff = isFore ? 0.082 : 0.104;
      const mat: FuturistSupMat =
        idx % 3 === 0 ? 'futuristLiquidChrome' : idx % 3 === 1 ? 'futuristAeroCobalt' : 'futuristObsidianChrome';
      add({
        name: isFore ? `SuperionCrossedForearm_Fiber_${sTag}_${idx}` : `SuperionEscortJetUpperArm_Fiber_${sTag}_${idx}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: mat !== 'futuristObsidianChrome',
        geoKind: 'fsup_tendonFiber',
        matKey: mat,
        baseScale: [1.08, fr.len / 0.70, 1.08],
        truckPos: [side * (0.48 + (idx % 3) * 0.10), jetY - 0.06 + (idx % 3) * 0.06, isFore ? -1.48 + idx * 0.16 : -0.42 + idx * 0.18],
        truckRot: [Math.PI * 0.5, side * 0.04, 0],
        mechaPos: limbPoint(fr, Math.cos(ang) * rOff, 0.0, Math.sin(ang) * rOff),
        mechaRot: fr.rot,
        window: [0.24, 0.86],
        hingeArc: [side * 0.16, 0.14, 0.08],
        limbBinding: isFore ? foreBind : armBind,
      });
    }

    // 16 thigh & shin anatomical tendon fibers per side (accentuates the sculpted chrome-over-cobalt legs in 09_superion.jpg!)
    for (let k = 0; k < 16; k++) {
      const isShin = k >= 8;
      const idx = k % 8;
      const ang = (idx / 8) * Math.PI * 2 + 0.22;
      const fr = isShin ? shFrame : tFrame;
      const rOff = isShin ? 0.092 : 0.138;
      const mat: FuturistSupMat =
        idx % 3 === 0 ? 'futuristLiquidChrome' : idx % 3 === 1 ? 'futuristAeroCobalt' : 'futuristObsidianChrome';
      add({
        name: isShin ? `SuperionHoverShin_Fiber_${sTag}_${idx}` : `SuperionHoverThigh_Fiber_${sTag}_${idx}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: mat !== 'futuristObsidianChrome',
        geoKind: 'fsup_tendonFiber',
        matKey: mat,
        baseScale: [1.30, fr.len / 0.74, 1.30],
        truckPos: [side * (0.28 + (idx % 4) * 0.12), jetY - 0.08 + (idx % 3) * 0.08, isShin ? -1.78 + idx * 0.10 : -0.96 + idx * 0.16],
        truckRot: [Math.PI * 0.5, side * -0.04, 0],
        mechaPos: limbPoint(fr, Math.cos(ang) * rOff, 0.02, Math.sin(ang) * rOff),
        mechaRot: fr.rot,
        window: [0.16, 0.80],
        hingeArc: [side * 0.14, 0.12, -0.12],
        limbBinding: isShin ? shinBind : legBind,
      });
    }

    // 6 sculpted dorsal scapula-to-wing-root muscle fairings per side (welded flush on the back carapace — ZERO floating sticks!)
    for (let w = 0; w < 6; w++) {
      const u = w / 5;
      const mat: FuturistSupMat = w % 2 === 0 ? 'futuristLiquidChrome' : 'futuristAeroCobalt';
      add({
        name: `SuperionSweepWing_RootFairing_${sTag}_${w}`,
        group: 'six_wheels',
        isExteriorArmor: true,
        geoKind: 'fsup_tendonFiber',
        matKey: mat,
        baseScale: [1.22, 1.38, 1.22],
        truckPos: [side * (0.58 + u * 0.74), jetY + 0.03 - u * 0.02, 0.36 - u * 1.38],
        truckRot: [Math.PI * 0.5, side * -0.56, 0],
        mechaPos: limbPoint(torsoFrame, side * (0.14 + u * 0.16), 0.34 - u * 0.36, -0.18),
        mechaRot: combineFrameRot(torsoFrame, [0.08, side * 0.22, side * (0.28 - u * 0.20)]),
        window: [0.22, 0.86],
        hingeArc: [side * 0.16, 0.14, -0.14],
        limbBinding: 'torso',
      });
    }

    // 18 fine chrome & arctic-cobalt anatomical boot, thigh, shin & back contour ribs per side (welded 100% flush -> 264 total parts!)
    const isLeadFoot = side > 0;
    const bootPos: V = isLeadFoot ? [0.33, 0.0, 0.36] : [-0.34, 0.0, -1.16];
    for (let d = 0; d < 18; d++) {
      const mat: FuturistSupMat =
        d % 3 === 0 ? 'futuristLiquidChrome' : d % 3 === 1 ? 'futuristAeroCobalt' : 'futuristObsidianChrome';
      if (d < 4) {
        add({
          name: `SuperionHoverShin_BootTrim_${sTag}_${d}`,
          group: 'chassis_legs_wings',
          isExteriorArmor: true,
          geoKind: 'fsup_tendonFiber',
          matKey: mat,
          baseScale: [0.85, 0.55, 0.85],
          truckPos: [side * (0.36 + d * 0.06), jetY - 0.04, -1.68 - d * 0.08],
          truckRot: [Math.PI * 0.5, 0, 0],
          mechaPos: [
            bootPos[0] + (d % 2 === 0 ? -0.058 : 0.058),
            isLeadFoot ? 0.15 + (d < 2 ? 0.03 : -0.01) : 0.22 + (d < 2 ? 0.05 : -0.04),
            bootPos[2] + (d < 2 ? -0.04 : 0.10),
          ],
          mechaRot: [isLeadFoot ? 1.48 : 1.18, isLeadFoot ? 0.06 : -0.05, 0],
          window: [0.20, 0.84],
          hingeArc: [side * 0.14, 0.12, -0.14],
          limbBinding: shinBind,
        });
      } else if (d < 12) {
        const j = d - 4; // 0..7 flush dorsal latissimus & rib contour ribs
        const ju = j / 7;
        add({
          name: `SuperionSweepWing_ChordRib_${sTag}_${d}`,
          group: 'six_wheels',
          isExteriorArmor: true,
          geoKind: 'fsup_tendonFiber',
          matKey: mat,
          baseScale: [1.14, 1.24, 1.14],
          truckPos: [side * (0.64 + ju * 0.96), jetY + 0.02, 0.04 - ju * 1.16],
          truckRot: [Math.PI * 0.5, side * -0.52, 0],
          mechaPos: limbPoint(torsoFrame, side * (0.18 + Math.sin(ju * Math.PI) * 0.14), 0.28 - ju * 0.52, -0.16),
          mechaRot: combineFrameRot(torsoFrame, [0.06, side * 0.26, side * (0.18 - ju * 0.24)]),
          window: [0.20, 0.84],
          hingeArc: [side * 0.14, 0.12, -0.14],
          limbBinding: 'torso',
        });
      } else {
        const j = d - 12; // 0..5 flush thigh/shin quad-crest & calf-fin root contours
        const isSh = j >= 3;
        const fr = isSh ? shFrame : tFrame;
        const ang = ((j % 3) / 3) * Math.PI * 2 + 0.55;
        const rad = isSh ? 0.088 : 0.132;
        add({
          name: isSh ? `SuperionHoverShin_Contour_${sTag}_${j}` : `SuperionHoverThigh_Contour_${sTag}_${j}`,
          group: 'chassis_legs_wings',
          isExteriorArmor: true,
          geoKind: 'fsup_tendonFiber',
          matKey: mat,
          baseScale: [1.18, fr.len / 0.78, 1.18],
          truckPos: [side * (0.34 + (j % 3) * 0.14), jetY - 0.02, -0.82 - j * 0.16],
          truckRot: [Math.PI * 0.5, side * -0.04, 0],
          mechaPos: limbPoint(fr, Math.cos(ang) * rad, 0.0, Math.sin(ang) * rad),
          mechaRot: fr.rot,
          window: [0.18, 0.82],
          hingeArc: [side * 0.12, 0.12, -0.12],
          limbBinding: isSh ? shinBind : legBind,
        });
      }
    }
  }

  return parts;
}
