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
 * Bumblebee (`bumblebee`) — #08 Italian Futurist Liquid-Brass & Obsidian-Chrome Sonic-Barrier Sculpture
 *
 * Pure Three.js museum-grade parametric sculpture faithfully sculpted to `08_bumblebee.jpg`:
 * - 100% Form: Dynamic forward-leaning (~32 deg) explosive sprinter/boxer sculpture
 *   with visorless streamlined aerodynamic racing helmet & seamless swept dorsal crown wing,
 *   short powerful obsidian-chrome multi-strand neck sinews, broad sculpted liquid-brass
 *   pectoral cuirass over dense obsidian-chrome 6-pack abs & serrated ribs, teardrop deltoids
 *   flowing into muscular arms & articulated clenched/sprint hands, heroic teardrop brass
 *   quadriceps/patellas/shin-greaves grounded cleanly at y=0, and 8 primary + 4 secondary
 *   solid liquid-brass aerodynamic wind-tunnel speed ribbons erupting organically from the
 *   collarbone, deltoids, lateral ribs, and iliac hips.
 * - 0% Form: Solid, continuous low-slung Italian Futurist concept hypercar sculpture
 *   (enclosed obsidian-chrome teardrop cockpit canopy, sculpted liquid-brass widebody hood,
 *   fenders & rear haunches, conformal Pininfarina flying-buttress aero blades, solid
 *   dark-chrome monocoque underbody, floating swan-neck rear wing, and 4 grounded split-arc
 *   aerodynamic turbine wheels).
 * - Strict 3-metal museum palette: `futuristSonicBrass` + `futuristObsidianChrome` +
 *   `futuristBrushedTitanium`. Zero emissive neon strips, zero glowing eyes, zero plastic blocks.
 */

type V = [number, number, number];
type FuturistBeeMat = 'futuristSonicBrass' | 'futuristObsidianChrome' | 'futuristBrushedTitanium';

export const FUTURIST_BEE_GEO_KINDS = [
  'fbee_helmShell',
  'fbee_helmTempleRecess',
  'fbee_helmAeroCrest',
  'fbee_helmEarPod',
  'fbee_neckSinewCord',
  'fbee_pecShieldL',
  'fbee_pecShieldR',
  'fbee_clavicleYoke',
  'fbee_thoraxBackShell',
  'fbee_torsoCoreSolid',
  'fbee_abPod',
  'fbee_ribFlankBand',
  'fbee_pelvisCore',
  'fbee_iliacHipArch',
  'fbee_spineVertebra',
  'fbee_deltoidCap',
  'fbee_armMuscleBelly',
  'fbee_armArmorSweep',
  'fbee_elbowShield',
  'fbee_forearmShell',
  'fbee_fistClenched',
  'fbee_handSprintOpen',
  'fbee_knuckleShield',
  'fbee_sonicAperture',
  'fbee_thighQuadShell',
  'fbee_thighHamstring',
  'fbee_kneePatella',
  'fbee_shinGreave',
  'fbee_calfMuscle',
  'fbee_footFlat',
  'fbee_footPushOff',
  'fbee_ankleCollar',
  'fbee_ribbonCrownHigh',
  'fbee_ribbonShoulderWave',
  'fbee_ribbonRibStream',
  'fbee_ribbonHipSweep',
  'fbee_ribbonSecondary',
  'fbee_canopyBlade',
  'fbee_hoodCowlPanel',
  'fbee_aeroSpoilerWing',
  'fbee_splitterBlade',
  'fbee_wheelArcTire',
  'fbee_wheelTurbineDisc',
  'fbee_tendonCable',
  'fbee_trimFillet',
] as const;

export type FuturistBeeGeoKind = (typeof FUTURIST_BEE_GEO_KINDS)[number];

/**
 * Exact 100% sculptural sprinter joint pivots for synchronization with
 * `FLAGSHIP_ANATOMY.bumblebee` in `mechaDynamicsEngine.ts`.
 */
export const FUTURIST_BEE_PIVOTS = {
  pelvisPivot: [0.0, 2.24, -0.02] as V,
  waistPivot: [0.0, 2.72, 0.18] as V,
  chestCenter: [0.0, 3.30, 0.52] as V,
  neckBase: [0.0, 3.64, 0.72] as V,
  neckPivot: [0.0, 3.80, 0.86] as V,
  headCenter: [0.0, 4.02, 1.04] as V,

  // Background (-X, Left) arm -> driving forward in clenched fist!
  shoulderL: [-0.62, 3.46, 0.52] as V,
  elbowL: [-0.76, 2.80, 0.88] as V,
  wristL: [-0.62, 3.34, 1.44] as V,

  // Foreground (+X, Right) arm -> swept powerfully backward!
  shoulderR: [0.62, 3.44, 0.46] as V,
  elbowR: [0.76, 3.34, -0.32] as V,
  wristR: [0.84, 2.78, -0.88] as V,

  // Foreground (+X, Right) leg -> driving forward, foot flat at y = 0!
  hipR: [0.25, 2.22, 0.02] as V,
  kneeR: [0.36, 1.38, 0.92] as V,
  ankleR: [0.34, 0.34, 0.34] as V,

  // Background (-X, Left) leg -> extended backward push-off, ball/toes at y = 0!
  hipL: [-0.25, 2.22, -0.04] as V,
  kneeL: [-0.34, 1.18, -0.64] as V,
  ankleL: [-0.36, 0.36, -1.44] as V,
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

/**
 * Twist-free Parallel-Transport (Bishop Frame) swept organic surface along a 3D CatmullRomCurve3.
 */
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

function buildWindRibbonGeo(opts: {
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
      creaseDeg: 64,
      twist: (u) => {
        const s = u * u * (3 - 2 * u);
        return twistStartRad + (twistEndRad - twistStartRad) * s + Math.sin(u * Math.PI * 1.5) * 0.20;
      },
      profile: (u, theta) => {
        const belly = Math.sin(Math.pow(u, 0.72) * Math.PI);
        const w =
          u < 0.35
            ? rootWidth + (midWidth - rootWidth) * (u / 0.35)
            : midWidth * (1 - (u - 0.35) / 0.65) + tipWidth * ((u - 0.35) / 0.65);
        const width = Math.max(0.004, w * (0.86 + 0.22 * belly) * (1 - Math.pow(u, 4.2) * 0.88));
        const thick = Math.max(
          0.0025,
          (rootThick * (1 - u) + midThick * belly) * (1 - Math.pow(u, 2.4) * 0.82)
        );
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const x = c * width * 0.5;
        const y = Math.sign(s) * Math.pow(Math.abs(s), 1.38) * thick * 0.5;
        return [x, y];
      },
    })
  );
}

// ============================================================================
// 2. BESPOKE FUTURIST BUMBLEBEE SCULPTURE GEOMETRY FACTORIES (45 `fbee_*` Meshes)
// ============================================================================

function makeHelmShell(): BufferGeometry {
  // Sleek, elongated visorless Italian Futurist aerodynamic racing helmet (matches 08_bumblebee.jpg!)
  // Smooth continuous blank golden-brass facemask sweeping back over the forehead into a teardrop occiput.
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 24,
      vSegs: 30,
      creaseDeg: 76,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const cosP = Math.cos(phi);
        const ct = Math.cos(theta); // X lateral
        const st = Math.sin(theta); // Z forward (+1 front, -1 back)

        // Elongated athletic helmet height (-0.255 chin to +0.235 crown)
        const y = -cosP * 0.245;
        const frontMask = Math.max(0, st);
        const rearOcciput = Math.max(0, -st);
        // Sculpted narrow jawline tapering cleanly into the visorless chin prow
        const jawPinch = 1 - Math.pow(Math.max(0, 0.58 - u), 1.35) * 0.46;
        const rx = (0.172 * sinP + 0.010) * jawPinch * (1 - frontMask * 0.16);
        // Aerodynamic teardrop profile: sloping flat-crowned forehead, smooth arched visorless face
        const rzFront = 0.238 * sinP * (0.98 + 0.18 * (1 - u));
        const rzBack = 0.295 * sinP * (0.80 + 0.42 * Math.pow(u, 0.75));
        const z = st >= 0 ? st * rzFront : st * rzBack;
        const browSweep = -0.072 * (u - 0.42) + 0.036 * frontMask * Math.sin(u * Math.PI);
        const rearLift = rearOcciput * 0.088 * Math.pow(u, 1.15);
        return [ct * rx, y + rearLift, z + browSweep];
      },
    })
  );
}

function makeHelmTempleRecess(): BufferGeometry {
  // Flush inlaid glossy obsidian-chrome temple/cheek side-channels framing the blank golden facemask
  const side = (sgn: number) =>
    ensureOutwardWinding(
      sweepOrganicCurve({
        points: [
          [sgn * 0.052, -0.178, 0.132],
          [sgn * 0.118, -0.078, 0.136],
          [sgn * 0.150, 0.048, 0.074],
          [sgn * 0.142, 0.138, -0.036],
          [sgn * 0.095, 0.178, -0.175],
        ],
        uSegs: 18,
        vSegs: 12,
        upHint: [0, 1, 0],
        creaseDeg: 64,
        profile: (u, theta) => {
          const env = Math.sin(u * Math.PI);
          const rx = 0.016 + 0.014 * env;
          const ry = 0.032 + 0.022 * env;
          return [Math.cos(theta) * rx, Math.sin(theta) * ry];
        },
      })
    );
  return mergeGeos([side(-1), side(1)]);
}

function makeHelmAeroCrest(): BufferGeometry {
  // Seamless swept-back aerodynamic dorsal crown wing erupting flush from the forehead dome (08_bumblebee.jpg!)
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, 0.105, 0.155],
        [0, 0.206, 0.055],
        [0, 0.238, -0.135],
        [0, 0.226, -0.355],
        [0, 0.186, -0.565],
      ],
      uSegs: 24,
      vSegs: 16,
      upHint: [0, 1, 0],
      creaseDeg: 64,
      profile: (u, theta) => {
        const startFlush = Math.min(1, Math.pow(u / 0.22, 0.65));
        const w =
          startFlush *
          (0.155 * (1 - u * 0.68) + 0.022 * Math.sin(u * Math.PI)) *
          (1 - Math.pow(u, 3.0) * 0.88);
        const h =
          startFlush *
          (0.042 * (1 - u * 0.56) + 0.012) *
          (1 - Math.pow(u, 2.6) * 0.84);
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const y = s >= 0 ? s * h : s * h * 0.42 - Math.abs(c) * 0.018 * (1 - u * 0.7);
        return [c * w, y];
      },
    })
  );
}

function makeHelmEarPod(): BufferGeometry {
  // Streamlined teardrop lateral ear-fairing & cheek hinge sculpture
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, -0.048, 0.052],
        [0.016, 0.004, 0.0],
        [0.010, 0.046, -0.078],
        [0.0, 0.068, -0.162],
      ],
      uSegs: 14,
      vSegs: 12,
      upHint: [0, 1, 0],
      creaseDeg: 62,
      profile: (u, theta) => {
        const taper = Math.sin(Math.pow(u, 0.65) * Math.PI) * 0.8 + 0.2 * (1 - u);
        return [Math.cos(theta) * 0.030 * taper, Math.sin(theta) * 0.058 * taper];
      },
    })
  );
}

function makeNeckSinewCord(): BufferGeometry {
  // Thick taut sculpted obsidian-chrome sternocleidomastoid / cervical tendon cable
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
        return [Math.cos(theta) * 0.042 * belly, Math.sin(theta) * 0.034 * belly];
      },
    })
  );
}

function makePecShield(side: -1 | 1): BufferGeometry {
  // Broad, lush, smoothly domed liquid-brass pectoral cuirass half (matches 08_bumblebee.jpg chest!)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 20,
      vSegs: 24,
      creaseDeg: 74,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta); // Y vertical
        const st = Math.sin(theta); // Z depth

        // Broad pectoral span from sternum (u=0) smoothly across to deltoid (u=1)
        const x = side * ((u - 0.42) * 0.48);
        const yCenter = 0.042 * u + 0.028 * Math.sin(u * Math.PI);
        const ry = (0.245 * (1 - u * 0.22) + 0.032) * Math.pow(sinP, 0.52);
        const y = yCenter + ct * ry;

        const wrapZ = -0.175 * Math.pow(u, 1.65);
        const frontDome = st >= 0 ? 0.165 * Math.pow(sinP, 0.56) * (1 - Math.abs(ct) * 0.18) : 0.072 * sinP;
        const z = wrapZ + st * frontDome + (ct < 0 ? 0.028 * (1 - u) * Math.abs(ct) : -0.024 * ct * sinP);
        return [x, y, z];
      },
    })
  );
}

function makeClavicleYoke(): BufferGeometry {
  // Sleek flush-sculpted collarbone & trapezius collar arch sealing chest seamlessly into neck/shoulders
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [-0.56, -0.05, -0.08],
        [-0.30, 0.04, 0.03],
        [0.0, 0.0, 0.09],
        [0.30, 0.04, 0.03],
        [0.56, -0.05, -0.08],
      ],
      uSegs: 26,
      vSegs: 14,
      upHint: [0, 1, 0],
      creaseDeg: 72,
      profile: (u, theta) => {
        const edge = Math.sin(u * Math.PI);
        const centerDip = 1 - 0.26 * Math.exp(-Math.pow((u - 0.5) * 5.0, 2));
        const rx = (0.048 + 0.032 * edge) * centerDip;
        const ry = (0.036 + 0.024 * edge) * centerDip;
        return [Math.cos(theta) * rx, Math.sin(theta) * ry];
      },
    })
  );
}

function makeThoraxBackShell(): BufferGeometry {
  // Muscular sculpted upper-back / latissimus & scapular liquid-metal carapace (doubles as solid hypercar deck!)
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

        const y = (u - 0.5) * 0.92;
        const rx = (0.28 + 0.28 * Math.pow(u, 0.72)) * Math.pow(sinP, 0.42);
        const spineFurrow = st < 0 ? 0.038 * Math.exp(-ct * ct * 9) : 0;
        const rz = (0.175 + 0.075 * Math.sin(u * Math.PI)) * Math.pow(sinP, 0.50);
        const z = st * rz + spineFurrow - 0.03 * (u - 0.5) * (u - 0.5);
        return [ct * rx, y, z];
      },
    })
  );
}

function makeTorsoCoreSolid(): BufferGeometry {
  // Solid anatomical obsidian-chrome V-taper inner torso & abdomen core (ZERO see-through torso gaps,
  // AND forms the solid dark-chrome central monocoque chassis tub in 0% hypercar mode!)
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

        const y = (u - 0.5) * 1.46;
        // Athletic V-taper: tight muscular waist at u~0.32, broad chest ribcage at u~0.78
        const vTaper = 0.76 + 0.48 * Math.pow(u, 0.85) - 0.14 * Math.exp(-Math.pow((u - 0.30) * 4.5, 2));
        const rx = 0.29 * vTaper * Math.pow(sinP, 0.34);
        const rz = 0.22 * (0.85 + 0.25 * u) * Math.pow(sinP, 0.36);
        return [ct * rx, y, st * rz];
      },
    })
  );
}

function makeAbPod(): BufferGeometry {
  // Sculpted glossy obsidian-chrome abdominal muscle pod (dense 6-pack musculature)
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
        const y = -cosP * 0.098;
        const rx = 0.112 * sinP;
        const rz = 0.072 * sinP * (st > 0 ? 1.18 : 0.75);
        return [ct * rx, y, st * rz];
      },
    })
  );
}

function makeRibFlankBand(): BufferGeometry {
  // Curved anatomical serrated rib / oblique band wrapping tightly around torso flank
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [-0.02, 0.04, -0.20],
        [0.16, 0.02, -0.14],
        [0.26, -0.02, 0.0],
        [0.21, -0.05, 0.14],
        [0.05, -0.07, 0.22],
      ],
      uSegs: 18,
      vSegs: 10,
      upHint: [0, 1, 0],
      creaseDeg: 60,
      profile: (u, theta) => {
        const env = 0.50 + 0.62 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.036 * env, Math.sin(theta) * 0.058 * env];
      },
    })
  );
}

function makePelvisCore(): BufferGeometry {
  // Solid sculpted anatomical V-taper pelvis/hip core (doubles as hypercar monocoque bulkhead)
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
        const y = (u - 0.5) * 0.54;
        const rx = (0.16 + 0.22 * Math.pow(u, 0.62)) * Math.pow(sinP, 0.44);
        const rz = (0.16 + 0.10 * Math.sin(u * Math.PI)) * Math.pow(sinP, 0.48);
        return [ct * rx, y, st * rz + 0.025 * (st > 0 ? 1 : -1) * u];
      },
    })
  );
}

function makeIliacHipArch(): BufferGeometry {
  // Sweeping liquid-brass iliac-crest & gluteal crescent arch wrapping boldly over the hip (08_bumblebee.jpg!)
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
        const env = 0.52 + 0.65 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.060 * env, Math.sin(theta) * 0.105 * env];
      },
    })
  );
}

function makeSpineVertebra(): BufferGeometry {
  // Sleek aerodynamic dorsal spinal ridge segment
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, -0.11, 0.01],
        [0, 0.0, -0.048],
        [0, 0.11, 0.0],
      ],
      uSegs: 10,
      vSegs: 10,
      upHint: [1, 0, 0],
      creaseDeg: 46,
      profile: (u, theta) => {
        const env = 0.58 + 0.52 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.046 * env, Math.sin(theta) * 0.074 * env];
      },
    })
  );
}

function makeDeltoidCap(): BufferGeometry {
  // Streamlined elongated 3-head teardrop liquid-brass deltoid cap (sleek aerodynamic contour, NOT a ball!)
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
        // Elongated streamlined teardrop sweeping down onto the lateral biceps
        const y = (u - 0.52) * 0.52;
        const teardrop = Math.pow(u, 0.48) * Math.pow(sinP, 0.50);
        const rx = 0.142 * teardrop + 0.014 * sinP;
        const rz = 0.188 * teardrop + 0.018 * sinP;
        const outwardCurve = 0.036 * Math.sin(u * Math.PI);
        return [ct * rx + outwardCurve * (ct > 0 ? 1 : 0.30), y, st * rz];
      },
    })
  );
}

function makeArmMuscleBelly(): BufferGeometry {
  // Thick, muscular fusiform biceps/triceps volume (strong athlete arm proportions!)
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
        const y = (u - 0.5) * 0.84;
        const belly = Math.pow(sinP, 0.52) * (0.90 + 0.24 * Math.sin(u * Math.PI * 1.1));
        const rx = 0.124 * belly;
        const rz = 0.146 * belly;
        return [ct * rx, y, st * rz + 0.020 * Math.sin(u * Math.PI)];
      },
    })
  );
}

function makeArmArmorSweep(): BufferGeometry {
  // Sweeping sculpted liquid-brass outer muscle armor shell (biceps, forearm, lateral quad)
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0.01, -0.36, -0.01],
        [0.056, -0.10, 0.022],
        [0.064, 0.12, 0.012],
        [0.014, 0.36, -0.018],
      ],
      uSegs: 16,
      vSegs: 12,
      upHint: [0, 0, 1],
      creaseDeg: 68,
      profile: (u, theta) => {
        const env = Math.pow(Math.sin(u * Math.PI), 0.58);
        return [Math.cos(theta) * 0.072 * env, Math.sin(theta) * 0.098 * env];
      },
    })
  );
}

function makeElbowShield(): BufferGeometry {
  // Streamlined muscular elbow/joint core bridging limb segments seamlessly
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 12,
      vSegs: 16,
      creaseDeg: 68,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const y = (u - 0.5) * 0.28;
        const rx = 0.104 * sinP;
        const rz = 0.114 * sinP;
        return [Math.cos(theta) * rx, y, Math.sin(theta) * rz];
      },
    })
  );
}

function makeForearmShell(): BufferGeometry {
  // Muscular sculpted aerodynamic forearm (full brachioradialis near elbow -> tapered wrist!)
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
        const y = (u - 0.5) * 0.80;
        const taper = (1.22 - 0.52 * u) * Math.pow(sinP, 0.42);
        const rx = 0.112 * taper;
        const rz = 0.132 * taper;
        const ridge = st < 0 ? -0.024 * Math.sin(u * Math.PI) : 0;
        return [ct * rx, y, st * rz + ridge];
      },
    })
  );
}

function makeFistClenched(): BufferGeometry {
  // Anatomically sculpted clenched metallic fist (forward lead hand in 08_bumblebee.jpg!)
  const palm = ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 12,
      vSegs: 16,
      creaseDeg: 58,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const y = (u - 0.45) * 0.21;
        return [Math.cos(theta) * 0.092 * sinP, y, Math.sin(theta) * 0.076 * sinP];
      },
    })
  );
  const fingers: BufferGeometry[] = [];
  for (let f = 0; f < 4; f++) {
    const fx = -0.062 + f * 0.041;
    const fLen = 1.0 - Math.abs(f - 1.4) * 0.08;
    fingers.push(
      ensureOutwardWinding(
        sweepOrganicCurve({
          points: [
            [fx, 0.058 * fLen, 0.046],
            [fx, 0.122 * fLen, 0.022],
            [fx, 0.108 * fLen, -0.058],
            [fx, 0.032 * fLen, -0.082],
            [fx, -0.020 * fLen, -0.044],
          ],
          uSegs: 12,
          vSegs: 8,
          upHint: [1, 0, 0],
          creaseDeg: 48,
          profile: (u, theta) => {
            const r = 0.024 * (1 - u * 0.18);
            return [Math.cos(theta) * r, Math.sin(theta) * r * 1.08];
          },
        })
      )
    );
  }
  const thumb = ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0.075, -0.036, 0.005],
        [0.098, 0.026, -0.048],
        [0.044, 0.050, -0.096],
        [-0.026, 0.044, -0.092],
      ],
      uSegs: 10,
      vSegs: 8,
      upHint: [0, 1, 0],
      creaseDeg: 50,
      profile: (u, theta) => {
        const r = 0.026 * (1 - u * 0.22);
        return [Math.cos(theta) * r, Math.sin(theta) * r];
      },
    })
  );
  return mergeGeos([palm, ...fingers, thumb]);
}

function makeHandSprintOpen(): BufferGeometry {
  // Dynamic sculpted trailing sprint hand (curved fingers slicing backward in 08_bumblebee.jpg!)
  const palm = ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 12,
      vSegs: 14,
      creaseDeg: 62,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const y = (u - 0.45) * 0.22;
        return [Math.cos(theta) * 0.088 * sinP, y, Math.sin(theta) * 0.052 * sinP];
      },
    })
  );
  const fingers: BufferGeometry[] = [];
  for (let f = 0; f < 4; f++) {
    const fx = -0.060 + f * 0.040;
    const fLen = 1.04 - Math.abs(f - 1.35) * 0.10;
    const spread = (f - 1.5) * 0.012;
    fingers.push(
      ensureOutwardWinding(
        sweepOrganicCurve({
          points: [
            [fx, 0.068, 0.016],
            [fx + spread, 0.150 * fLen, 0.005],
            [fx + spread * 1.5, 0.212 * fLen, -0.040],
            [fx + spread * 1.8, 0.246 * fLen, -0.092],
          ],
          uSegs: 10,
          vSegs: 8,
          upHint: [1, 0, 0],
          creaseDeg: 48,
          profile: (u, theta) => {
            const r = 0.021 * (1 - u * 0.34);
            return [Math.cos(theta) * r, Math.sin(theta) * r];
          },
        })
      )
    );
  }
  const thumb = ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [-0.072, -0.018, -0.01],
        [-0.112, 0.048, -0.048],
        [-0.124, 0.120, -0.076],
      ],
      uSegs: 8,
      vSegs: 8,
      upHint: [0, 1, 0],
      creaseDeg: 50,
      profile: (u, theta) => {
        const r = 0.024 * (1 - u * 0.32);
        return [Math.cos(theta) * r, Math.sin(theta) * r];
      },
    })
  );
  return mergeGeos([palm, ...fingers, thumb]);
}

function makeKnuckleShield(): BufferGeometry {
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, -0.088, 0.036],
        [0, 0.0, 0.068],
        [0, 0.088, 0.058],
        [0, 0.130, 0.026],
      ],
      uSegs: 12,
      vSegs: 12,
      upHint: [0, 0, 1],
      creaseDeg: 58,
      profile: (u, theta) => {
        const env = 0.56 + 0.54 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.092 * env, Math.sin(theta) * 0.028 * env];
      },
    })
  );
}

function makeSonicAperture(): BufferGeometry {
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, 0, -0.085],
        [0, 0, 0.0],
        [0, 0, 0.085],
      ],
      uSegs: 10,
      vSegs: 14,
      upHint: [0, 1, 0],
      creaseDeg: 34,
      profile: (u, theta) => {
        const r = 0.052 - 0.012 * u;
        return [Math.cos(theta) * r, Math.sin(theta) * r * 0.78];
      },
    })
  );
}

function makeThighQuadShell(): BufferGeometry {
  // Heroic sweeping liquid-brass teardrop quadriceps (centerpiece of 08_bumblebee.jpg & rear hypercar haunch!)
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
        const y = (u - 0.5) * 1.28;
        const muscleSweep = (0.70 + 0.56 * Math.pow(u, 0.70)) * Math.pow(sinP, 0.44);
        const rx = 0.178 * muscleSweep;
        const rz = 0.208 * muscleSweep * (st > 0 ? 1.12 : 0.80);
        const fwdArch = 0.050 * Math.sin(u * Math.PI);
        return [ct * rx, y, st * rz + fwdArch];
      },
    })
  );
}

function makeThighHamstring(): BufferGeometry {
  // Dense glossy obsidian-chrome posterior hamstring & inner adductor shell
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
        const y = (u - 0.5) * 1.22;
        const env = (0.76 + 0.42 * u) * Math.pow(sinP, 0.48);
        return [ct * 0.156 * env, y, st * 0.168 * env - 0.034 * Math.sin(u * Math.PI)];
      },
    })
  );
}

function makeKneePatella(): BufferGeometry {
  // Sleek diamond-teardrop liquid-brass patella knee cap bridging thigh & shin smoothly
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 14,
      vSegs: 18,
      creaseDeg: 64,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const y = (u - 0.5) * 0.36;
        const widthEnv = (0.84 + 0.28 * Math.sin(u * Math.PI)) * Math.pow(sinP, 0.52);
        const prow = st > 0 ? 0.036 * Math.exp(-ct * ct * 5) * sinP : 0;
        return [ct * 0.128 * widthEnv, y, st * 0.124 * widthEnv + prow];
      },
    })
  );
}

function makeShinGreave(): BufferGeometry {
  // Sweeping anatomical liquid-brass shin & outer calf crest (08_bumblebee.jpg!)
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
        const y = (u - 0.5) * 1.22;
        const calfFlare =
          (0.56 + 0.72 * Math.pow(u, 0.62) + 0.22 * Math.exp(-Math.pow((u - 0.66) * 4.2, 2))) *
          Math.pow(sinP, 0.42);
        const rx = 0.126 * calfFlare;
        const rz = 0.154 * calfFlare * (st > 0 ? 1.14 : 0.90);
        const shinCrest = st > 0 ? 0.026 * Math.exp(-ct * ct * 7) * Math.sin(u * Math.PI) : 0;
        const curveZ = 0.032 * Math.sin(u * Math.PI);
        return [ct * rx, y, st * rz + shinCrest + curveZ];
      },
    })
  );
}

function makeCalfMuscle(): BufferGeometry {
  // Muscular sculpted twin-bellied gastrocnemius & Achilles tendon belly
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
        const y = (u - 0.5) * 1.12;
        const gastro = 0.48 + 0.76 * Math.exp(-Math.pow((u - 0.68) * 3.0, 2));
        const env = gastro * Math.pow(sinP, 0.46);
        return [ct * 0.122 * env, y, st * 0.136 * env - 0.048 * Math.exp(-Math.pow((u - 0.68) * 3.0, 2))];
      },
    })
  );
}

function makeFootFlat(): BufferGeometry {
  // Grounded sculpted Italian Futurist metal sprint boot (FLAT SOLE AT EXACT y = 0.000!)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 18,
      vSegs: 20,
      creaseDeg: 62,
      evalSurface: (u, theta) => {
        const z = -0.20 + u * 0.68;
        const sinU = Math.sin(u * Math.PI);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const width =
          (0.114 + 0.032 * Math.exp(-Math.pow((u - 0.68) * 4.2, 2)) - 0.018 * Math.exp(-Math.pow((u - 0.36) * 5.0, 2))) *
          Math.pow(sinU, 0.38);
        const topH = (0.268 * (1 - u * 0.62) + 0.035 * Math.sin(u * Math.PI)) * Math.pow(sinU, 0.34);
        const soleLift =
          0.018 * Math.pow(Math.max(0, u - 0.88) / 0.12, 2) +
          0.012 * Math.pow(Math.max(0, 0.08 - u) / 0.08, 2);
        const y = st >= 0 ? soleLift + 0.025 + st * topH : soleLift + (1 + st) * 0.025;
        return [ct * width, Math.max(0.0, y), z];
      },
    })
  );
}

function makeFootPushOff(): BufferGeometry {
  // Dynamic push-off rear sprint foot: forefoot/toe pad planted FLAT at y = 0.000!
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 18,
      vSegs: 20,
      creaseDeg: 62,
      evalSurface: (u, theta) => {
        const z = -0.28 + u * 0.62;
        const sinU = Math.sin(u * Math.PI);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const liftFactor = Math.max(0, (0.58 - u) / 0.58);
        const baseLift =
          0.215 * Math.pow(liftFactor, 1.35) +
          0.015 * Math.pow(Math.max(0, u - 0.90) / 0.10, 2);
        const width =
          (0.110 + 0.034 * Math.exp(-Math.pow((u - 0.72) * 4.5, 2))) * Math.pow(sinU, 0.38);
        const topH = (0.198 * (1 - u * 0.52) + 0.03) * Math.pow(sinU, 0.34);
        const y = st >= 0 ? baseLift + 0.022 + st * topH : baseLift + (1 + st) * 0.022;
        return [ct * width, Math.max(0.0, y), z];
      },
    })
  );
}

function makeAnkleCollar(): BufferGeometry {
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
        return [Math.cos(theta) * 0.098 * env, Math.sin(theta) * 0.118 * env];
      },
    })
  );
}

// --- 5 SIGNATURE LIQUID-BRASS WIND-TUNNEL SPEED RIBBONS ---

function makeRibbonCrownHigh(): BufferGeometry {
  // Iconic high-arching collarbone-to-shoulder sonic ribbon sweeping over the deltoid (08_bumblebee.jpg top ribbon!)
  return buildWindRibbonGeo({
    points: [
      [0.0, -0.06, 0.14],
      [0.04, 0.22, -0.18],
      [0.08, 0.32, -0.68],
      [0.02, 0.22, -1.24],
      [0.08, 0.27, -1.76],
      [0.14, 0.36, -2.16],
    ],
    rootWidth: 0.175,
    midWidth: 0.220,
    tipWidth: 0.016,
    rootThick: 0.044,
    midThick: 0.024,
    twistStartRad: 0.20,
    twistEndRad: 1.05,
    uSegs: 36,
  });
}

function makeRibbonShoulderWave(): BufferGeometry {
  return buildWindRibbonGeo({
    points: [
      [0.0, 0.0, 0.0],
      [0.05, 0.07, -0.36],
      [0.10, -0.03, -0.82],
      [0.05, 0.08, -1.34],
      [0.12, 0.12, -1.80],
      [0.18, 0.06, -2.14],
    ],
    rootWidth: 0.160,
    midWidth: 0.198,
    tipWidth: 0.016,
    rootThick: 0.040,
    midThick: 0.022,
    twistStartRad: -0.16,
    twistEndRad: 0.85,
    uSegs: 34,
  });
}

function makeRibbonRibStream(): BufferGeometry {
  // Wraps directly out of lower brass pectoral rib-edge and whips smoothly behind the waist!
  return buildWindRibbonGeo({
    points: [
      [-0.08, 0.02, 0.16],
      [0.08, -0.04, -0.26],
      [0.11, 0.06, -0.76],
      [0.05, -0.04, -1.28],
      [0.10, 0.07, -1.74],
      [0.16, 0.14, -2.10],
    ],
    rootWidth: 0.155,
    midWidth: 0.188,
    tipWidth: 0.014,
    rootThick: 0.036,
    midThick: 0.020,
    twistStartRad: 0.34,
    twistEndRad: -0.60,
    uSegs: 34,
  });
}

function makeRibbonHipSweep(): BufferGeometry {
  return buildWindRibbonGeo({
    points: [
      [-0.04, 0.02, 0.12],
      [0.08, 0.05, -0.32],
      [0.14, -0.05, -0.84],
      [0.10, 0.05, -1.38],
      [0.18, 0.11, -1.86],
      [0.24, 0.05, -2.22],
    ],
    rootWidth: 0.188,
    midWidth: 0.220,
    tipWidth: 0.018,
    rootThick: 0.042,
    midThick: 0.022,
    twistStartRad: 0.40,
    twistEndRad: 1.22,
    uSegs: 36,
  });
}

function makeRibbonSecondary(): BufferGeometry {
  return buildWindRibbonGeo({
    points: [
      [0.0, 0.0, 0.0],
      [0.04, 0.05, -0.28],
      [0.02, -0.04, -0.64],
      [0.07, 0.04, -1.02],
      [0.11, 0.08, -1.34],
    ],
    rootWidth: 0.095,
    midWidth: 0.118,
    tipWidth: 0.010,
    rootThick: 0.024,
    midThick: 0.014,
    twistStartRad: -0.22,
    twistEndRad: 0.92,
    uSegs: 26,
  });
}

// --- HYPERCAR SOLID MONOCOQUE AERO & SPLIT-ARC WHEEL SCULPTURE GEOMETRIES ---

function makeCanopyBlade(): BufferGeometry {
  // Wide compound-curved teardrop obsidian-chrome hypercar cockpit dome half (closes roof seamlessly!)
  // Length = 1.02m so at 100% it wraps cleanly flush along the dorsal back carapace with ZERO chest poke!
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 18,
      vSegs: 20,
      creaseDeg: 74,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta); // X width
        const st = Math.sin(theta); // Y thickness
        const z = (0.5 - u) * 1.18;
        const archY = 0.16 * Math.sin(u * Math.PI) - 0.06 * u;
        const rx = 0.34 * Math.pow(sinP, 0.48);
        const ry = (st >= 0 ? 0.11 : 0.045) * Math.pow(sinP, 0.52);
        return [ct * rx, archY + st * ry, z];
      },
    })
  );
}

function makeHoodCowlPanel(): BufferGeometry {
  // Sleek sculpted aerodynamic hood/side-body shell (0%: seamless enclosed hypercar nose/door skin;
  // 100%: sculpted upper-back / shoulder-blade & lateral chest contour shell — ZERO spikes!)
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
        const z = (0.5 - u) * 0.88;
        const rx = (0.28 - 0.06 * u) * Math.pow(sinP, 0.44);
        const ry = (st >= 0 ? 0.095 : 0.042) * Math.pow(sinP, 0.50);
        const arch = 0.055 * Math.sin(u * Math.PI);
        return [ct * rx, arch + st * ry, z];
      },
    })
  );
}

function makeAeroSpoilerWing(): BufferGeometry {
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [-0.48, -0.04, -0.05],
        [-0.22, 0.02, 0.01],
        [0.0, 0.04, 0.03],
        [0.22, 0.02, 0.01],
        [0.48, -0.04, -0.05],
      ],
      uSegs: 18,
      vSegs: 12,
      upHint: [0, 1, 0],
      creaseDeg: 40,
      profile: (u, theta) => {
        const env = 0.62 + 0.44 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.145 * env, Math.sin(theta) * 0.028 * env];
      },
    })
  );
}

function makeSplitterBlade(): BufferGeometry {
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [-0.42, 0.0, -0.10],
        [-0.20, -0.01, 0.03],
        [0.0, -0.015, 0.08],
        [0.20, -0.01, 0.03],
        [0.42, 0.0, -0.10],
      ],
      uSegs: 16,
      vSegs: 10,
      upHint: [0, 1, 0],
      creaseDeg: 36,
      profile: (u, theta) => {
        const env = 0.65 + 0.35 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.112 * env, Math.sin(theta) * 0.024 * env];
      },
    })
  );
}

function makeWheelArcTire(): BufferGeometry {
  // Sleek 94 deg sculpted quarter-arc of a futuristic concept-hypercar aero tire (r_outer = 0.360m).
  // Slimmed tapered profile so in 100% mode each arc nests 100% flush concave-inward along the
  // dark-chrome thigh hamstring & dorsal latissimus curve — ZERO blocky protrusions!
  const rMid = 0.326;
  const halfArc = (47 * Math.PI) / 180;
  const pts: V[] = [];
  for (let k = 0; k <= 6; k++) {
    const a = -halfArc + (k / 6) * halfArc * 2;
    pts.push([0, Math.cos(a) * rMid, Math.sin(a) * rMid]);
  }
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: pts,
      uSegs: 14,
      vSegs: 12,
      upHint: [1, 0, 0],
      creaseDeg: 52,
      profile: (u, theta) => {
        // Outer radius reaches exact 0.326 + 0.034 = 0.360m! Sleek 16cm wide sculpted profile
        const endTaper = 0.90 + 0.10 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.034 * endTaper, Math.sin(theta) * 0.082 * endTaper];
      },
    })
  );
}

function makeWheelTurbineDisc(): BufferGeometry {
  const hub = ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 10,
      vSegs: 18,
      creaseDeg: 38,
      evalSurface: (u, theta) => {
        const x = (u - 0.5) * 0.082;
        const r = 0.095 + 0.032 * Math.sin(u * Math.PI);
        return [x, Math.cos(theta) * r, Math.sin(theta) * r];
      },
    })
  );
  const rim = ensureOutwardWinding(
    sweepOrganicCurve({
      points: Array.from({ length: 13 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2;
        return [0.024, Math.cos(a) * 0.250, Math.sin(a) * 0.250] as V;
      }),
      uSegs: 24,
      vSegs: 8,
      upHint: [1, 0, 0],
      capStart: false,
      capEnd: false,
      creaseDeg: 40,
      profile: (_u, theta) => [Math.cos(theta) * 0.018, Math.sin(theta) * 0.022],
    })
  );
  const vanes: BufferGeometry[] = [];
  for (let v = 0; v < 7; v++) {
    const a0 = (v / 7) * Math.PI * 2;
    const a1 = a0 + 0.38;
    const a2 = a0 + 0.68;
    vanes.push(
      ensureOutwardWinding(
        sweepOrganicCurve({
          points: [
            [0.018, Math.cos(a0) * 0.075, Math.sin(a0) * 0.075],
            [0.028, Math.cos(a1) * 0.168, Math.sin(a1) * 0.168],
            [0.022, Math.cos(a2) * 0.246, Math.sin(a2) * 0.246],
          ],
          uSegs: 8,
          vSegs: 8,
          upHint: [1, 0, 0],
          creaseDeg: 34,
          profile: (u, theta) => [
            Math.cos(theta) * (0.012 - u * 0.004),
            Math.sin(theta) * (0.026 * (1 - u * 0.35)),
          ],
        })
      )
    );
  }
  return mergeGeos([hub, rim, ...vanes]);
}

function makeTendonCable(): BufferGeometry {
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
        return [Math.cos(theta) * 0.032 * env, Math.sin(theta) * 0.026 * env];
      },
    })
  );
}

function makeTrimFillet(): BufferGeometry {
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, -0.24, 0.0],
        [0.012, -0.08, 0.028],
        [0.012, 0.08, 0.028],
        [0, 0.24, 0.0],
      ],
      uSegs: 12,
      vSegs: 8,
      upHint: [0, 0, 1],
      creaseDeg: 34,
      profile: (u, theta) => {
        const env = 0.45 + 0.65 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.014 * env, Math.sin(theta) * 0.020 * env];
      },
    })
  );
}

export const FUTURIST_BEE_GEO_FACTORIES: Record<FuturistBeeGeoKind, () => BufferGeometry> = {
  fbee_helmShell: makeHelmShell,
  fbee_helmTempleRecess: makeHelmTempleRecess,
  fbee_helmAeroCrest: makeHelmAeroCrest,
  fbee_helmEarPod: makeHelmEarPod,
  fbee_neckSinewCord: makeNeckSinewCord,
  fbee_pecShieldL: () => makePecShield(-1),
  fbee_pecShieldR: () => makePecShield(1),
  fbee_clavicleYoke: makeClavicleYoke,
  fbee_thoraxBackShell: makeThoraxBackShell,
  fbee_torsoCoreSolid: makeTorsoCoreSolid,
  fbee_abPod: makeAbPod,
  fbee_ribFlankBand: makeRibFlankBand,
  fbee_pelvisCore: makePelvisCore,
  fbee_iliacHipArch: makeIliacHipArch,
  fbee_spineVertebra: makeSpineVertebra,
  fbee_deltoidCap: makeDeltoidCap,
  fbee_armMuscleBelly: makeArmMuscleBelly,
  fbee_armArmorSweep: makeArmArmorSweep,
  fbee_elbowShield: makeElbowShield,
  fbee_forearmShell: makeForearmShell,
  fbee_fistClenched: makeFistClenched,
  fbee_handSprintOpen: makeHandSprintOpen,
  fbee_knuckleShield: makeKnuckleShield,
  fbee_sonicAperture: makeSonicAperture,
  fbee_thighQuadShell: makeThighQuadShell,
  fbee_thighHamstring: makeThighHamstring,
  fbee_kneePatella: makeKneePatella,
  fbee_shinGreave: makeShinGreave,
  fbee_calfMuscle: makeCalfMuscle,
  fbee_footFlat: makeFootFlat,
  fbee_footPushOff: makeFootPushOff,
  fbee_ankleCollar: makeAnkleCollar,
  fbee_ribbonCrownHigh: makeRibbonCrownHigh,
  fbee_ribbonShoulderWave: makeRibbonShoulderWave,
  fbee_ribbonRibStream: makeRibbonRibStream,
  fbee_ribbonHipSweep: makeRibbonHipSweep,
  fbee_ribbonSecondary: makeRibbonSecondary,
  fbee_canopyBlade: makeCanopyBlade,
  fbee_hoodCowlPanel: makeHoodCowlPanel,
  fbee_aeroSpoilerWing: makeAeroSpoilerWing,
  fbee_splitterBlade: makeSplitterBlade,
  fbee_wheelArcTire: makeWheelArcTire,
  fbee_wheelTurbineDisc: makeWheelTurbineDisc,
  fbee_tendonCable: makeTendonCable,
  fbee_trimFillet: makeTrimFillet,
};

export function createFuturistBeeGeometries(): Record<FuturistBeeGeoKind, BufferGeometry> {
  const out = {} as Record<FuturistBeeGeoKind, BufferGeometry>;
  for (const key of FUTURIST_BEE_GEO_KINDS) {
    out[key] = FUTURIST_BEE_GEO_FACTORIES[key]();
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

function placeWheelArcAt(targetWorld: V, rot: V, rMid = 0.326): V {
  const offset = new Vector3(0, rMid, 0).applyEuler(new Euler(rot[0], rot[1], rot[2], 'XYZ'));
  return [targetWorld[0] - offset.x, targetWorld[1] - offset.y, targetWorld[2] - offset.z];
}

// ============================================================================
// 4. FULL CONSERVED SCULPTURE BLUEPRINT (~290 BESPOKE SCULPTURAL PARTS)
// ============================================================================

interface SculptPartInput {
  name: string;
  group: SignatureGroupId;
  isExteriorArmor: boolean;
  geoKind: FuturistBeeGeoKind;
  matKey: FuturistBeeMat;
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

export function buildFuturistBumblebeeBlueprints(): FullForgePartBlueprint[] {
  const parts: FullForgePartBlueprint[] = [];
  const usedNames = new Set<string>();

  const add = (spec: SculptPartInput) => {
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

  const P = FUTURIST_BEE_PIVOTS;

  const torsoFrame = buildLimbFrame(P.pelvisPivot, P.neckBase, [0.10, -0.45, 0.90]);
  const neckFrame = buildLimbFrame(P.neckBase, P.headCenter, [0, -0.35, 0.94]);

  const thighR = buildLimbFrame(P.kneeR, P.hipR, [0.16, 0.65, 0.74]);
  const shinR = buildLimbFrame(P.ankleR, P.kneeR, [0.12, -0.42, 0.90]);
  const thighL = buildLimbFrame(P.kneeL, P.hipL, [-0.14, -0.45, 0.88]);
  const shinL = buildLimbFrame(P.ankleL, P.kneeL, [-0.12, -0.62, 0.78]);

  const upperArmL = buildLimbFrame(P.elbowL, P.shoulderL, [-0.32, 0.35, 0.88]);
  const forearmL = buildLimbFrame(P.elbowL, P.wristL, [-0.45, 0.65, -0.58]);
  const upperArmR = buildLimbFrame(P.elbowR, P.shoulderR, [0.42, 0.85, 0.32]);
  const forearmR = buildLimbFrame(P.elbowR, P.wristR, [0.58, 0.62, -0.52]);

  const chestPitch = 0.52;
  const chestYaw = 0.10;
  const chestRoll = -0.04;

  // ==========================================================================
  // GROUP 1 (`windshield_matrix`) — CHEST CUIRASS, COLLARBONE, CANOPY & SPINE
  // ==========================================================================

  // 1A. Solid Enclosed Teardrop Obsidian-Chrome Hypercar Cockpit Canopy (`WindshieldPane_L/R`)
  // 0%: Sleek continuous closed Pininfarina dark-chrome teardrop dome (zero centerline split!)
  // 100%: Wraps cleanly FLUSH behind the back scapulae / dorsal carapace (ZERO front chest horns!).
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    add({
      name: `WindshieldPane_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'fbee_canopyBlade',
      matKey: 'futuristObsidianChrome',
      baseScale: [side < 0 ? -1.24 : 1.24, 1.08, 1.28],
      truckPos: [side * 0.15, 0.84, 0.06],
      truckRot: [0.06, side * 0.04, side * -0.22],
      mechaPos: limbPoint(torsoFrame, side * 0.14, 0.08, -0.14),
      mechaRot: combineFrameRot(torsoFrame, [Math.PI * 0.5, side * -0.12, 0]),
      window: [0.18, 0.76],
      hingeArc: [side * 0.14, 0.16, -0.12],
      limbBinding: 'torso',
    });
  }

  // 1B. Sculpted Hero Liquid-Brass Pectoral Cuirass (Broad smooth liquid-gold chest — ZERO clutter!)
  // 0%: Continuous widebody liquid-brass nose & front hood!
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    // Main heroic rounded pectoral dome
    add({
      name: `BeeCamaroHoodChest_PecMain_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: side < 0 ? 'fbee_pecShieldL' : 'fbee_pecShieldR',
      matKey: 'futuristSonicBrass',
      baseScale: [1.38, 1.40, 1.38],
      truckPos: [side * 0.42, 0.58, 1.46],
      truckRot: [-1.46, side * 0.06, side * -0.04],
      mechaPos: limbPoint(torsoFrame, side * 0.22, 0.22, 0.19),
      mechaRot: [chestPitch + 0.04, chestYaw - side * 0.15, chestRoll + side * 0.06],
      window: [0.16, 0.78],
      hingeArc: [side * 0.16, 0.18, 0.16],
      limbBinding: 'torso',
    });

    // Lower pectoral sculptural contour -> smooth front nose bumper cheek in 0%
    add({
      name: `BeeCamaroHoodChest_PecLower_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: side < 0 ? 'fbee_pecShieldL' : 'fbee_pecShieldR',
      matKey: 'futuristSonicBrass',
      baseScale: [1.14, 0.88, 1.08],
      truckPos: [side * 0.38, 0.46, 1.98],
      truckRot: [-1.34, side * 0.10, side * -0.04],
      mechaPos: limbPoint(torsoFrame, side * 0.19, 0.08, 0.16),
      mechaRot: [chestPitch + 0.16, chestYaw - side * 0.20, chestRoll + side * 0.12],
      window: [0.18, 0.80],
      hingeArc: [side * 0.14, 0.14, 0.16],
      limbBinding: 'torso',
    });

    // Lateral pectoral-to-axilla sweep bridging chest smoothly into deltoid (0%: front fender flank!)
    add({
      name: `BeeCamaroHoodChest_PecLat_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'fbee_hoodCowlPanel',
      matKey: 'futuristSonicBrass',
      baseScale: [side < 0 ? -1.04 : 1.04, 1.06, 1.04],
      truckPos: [side * 0.74, 0.56, 1.24],
      truckRot: [0.06, side * 0.10, side * -0.42],
      mechaPos: limbPoint(torsoFrame, side * 0.34, 0.20, -0.06),
      mechaRot: combineFrameRot(torsoFrame, [Math.PI * 0.5, side * 0.12, side * -0.68]),
      window: [0.20, 0.80],
      hingeArc: [side * 0.18, 0.14, 0.10],
      limbBinding: 'torso',
    });

    // Hypercar smooth enclosed side-door body skin (0%) -> sleek dorsal scapular flank (100%)
    add({
      name: `BeeCamaroHoodChest_DoorSkin_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'fbee_hoodCowlPanel',
      matKey: 'futuristSonicBrass',
      baseScale: [side < 0 ? -1.16 : 1.16, 1.12, 1.48],
      truckPos: [side * 0.82, 0.50, 0.14],
      truckRot: [0.02, side * 0.02, side * -0.82],
      mechaPos: limbPoint(torsoFrame, side * 0.24, 0.16, -0.14),
      mechaRot: combineFrameRot(torsoFrame, [Math.PI * 0.52, side * -0.22, side * -0.35]),
      window: [0.18, 0.78],
      hingeArc: [side * 0.18, 0.14, -0.12],
      limbBinding: 'torso',
    });

    // Subtle cold brushed-titanium sternum edge highlight (flush inside pectoral valley!)
    add({
      name: `BeeCamaroHoodChest_Trim_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'fbee_trimFillet',
      matKey: 'futuristBrushedTitanium',
      baseScale: [0.85, 1.16, 0.88],
      truckPos: [side * 0.16, 0.66, 1.48],
      truckRot: [-1.48, side * 0.04, 0],
      mechaPos: limbPoint(torsoFrame, side * 0.036, 0.18, 0.225),
      mechaRot: [chestPitch + 0.06, chestYaw - side * 0.12, side * -0.16],
      window: [0.22, 0.82],
      hingeArc: [side * 0.08, 0.14, 0.14],
      limbBinding: 'torso',
    });
  }

  // Central smooth hood nose dome (0%) -> subtle lower sternum armor plate tucked cleanly in chest (100%)
  add({
    name: 'BeeCamaroHoodChest_NoseDome',
    group: 'windshield_matrix',
    isExteriorArmor: true,
    geoKind: 'fbee_hoodCowlPanel',
    matKey: 'futuristSonicBrass',
    baseScale: [1.34, 1.12, 1.24],
    truckPos: [0, 0.54, 1.72],
    truckRot: [0.14, 0, 0],
    mechaPos: limbPoint(torsoFrame, 0, 0.16, -0.06),
    mechaRot: combineFrameRot(torsoFrame, [Math.PI * 0.5, 0, 0]),
    window: [0.16, 0.76],
    hingeArc: [0, 0.16, 0.14],
    limbBinding: 'torso',
  });

  // 1C. Flush-Sculpted Clavicle / Trapezius Collar Yoke
  add({
    name: 'BeeCamaroHoodChest_ClavicleYoke',
    group: 'windshield_matrix',
    isExteriorArmor: true,
    geoKind: 'fbee_clavicleYoke',
    matKey: 'futuristSonicBrass',
    baseScale: [1.14, 1.12, 1.12],
    truckPos: [0, 0.68, 0.88],
    truckRot: [-0.20, 0, 0],
    mechaPos: limbPoint(torsoFrame, 0, 0.40, 0.03),
    mechaRot: [chestPitch - 0.16, chestYaw, chestRoll],
    window: [0.22, 0.82],
    hingeArc: [0, 0.18, 0.12],
    limbBinding: 'torso',
  });

  add({
    name: 'BeeCamaroHoodChest_TrapArch',
    group: 'windshield_matrix',
    isExteriorArmor: true,
    geoKind: 'fbee_clavicleYoke',
    matKey: 'futuristObsidianChrome',
    baseScale: [1.10, 1.12, 1.12],
    truckPos: [0, 0.64, 0.66],
    truckRot: [-0.10, 0, 0],
    mechaPos: limbPoint(torsoFrame, 0, 0.46, -0.06),
    mechaRot: [chestPitch + 0.34, chestYaw, chestRoll],
    window: [0.20, 0.80],
    hingeArc: [0, 0.16, -0.10],
    limbBinding: 'torso',
  });

  // 1D. Solid Anatomical Torso Core & Back Carapace (`BeeFastbackSpineCore_*`)
  // 0%: Solid enclosed monocoque dark-chrome underbody tub + sculpted fastback engine deck!
  // 100%: Dense zero-gap obsidian-chrome torso core + sculpted brass upper back!
  add({
    name: 'BeeFastbackSpineCore_SolidTorsoCore',
    group: 'windshield_matrix',
    isExteriorArmor: false,
    geoKind: 'fbee_torsoCoreSolid',
    matKey: 'futuristObsidianChrome',
    baseScale: [1.06, 1.0, 1.06],
    truckPos: [0, 0.44, 0.02],
    truckRot: [Math.PI * 0.5, 0, 0],
    mechaPos: limbPoint(torsoFrame, 0, 0.02, 0.0),
    mechaRot: torsoFrame.rot,
    window: [0.12, 0.70],
    hingeArc: [0, 0.14, 0.0],
    limbBinding: 'torso',
  });

  add({
    name: 'BeeFastbackSpineCore_UpperBack',
    group: 'windshield_matrix',
    isExteriorArmor: true,
    geoKind: 'fbee_thoraxBackShell',
    matKey: 'futuristSonicBrass',
    baseScale: [1.14, 1.16, 1.12],
    truckPos: [0, 0.68, -0.82],
    truckRot: [Math.PI * 0.55, 0, 0],
    mechaPos: limbPoint(torsoFrame, 0, 0.24, -0.12),
    mechaRot: combineFrameRot(torsoFrame, [0.06, 0, 0]),
    window: [0.14, 0.74],
    hingeArc: [0, 0.16, -0.14],
    limbBinding: 'torso',
  });

  add({
    name: 'BeeFastbackSpineCore_FrontMonocoque',
    group: 'windshield_matrix',
    isExteriorArmor: false,
    geoKind: 'fbee_thoraxBackShell',
    matKey: 'futuristObsidianChrome',
    baseScale: [1.12, 1.24, 0.96],
    truckPos: [0, 0.44, 1.08],
    truckRot: [Math.PI * 0.52, 0, 0],
    mechaPos: limbPoint(torsoFrame, 0, 0.06, -0.02),
    mechaRot: torsoFrame.rot,
    window: [0.12, 0.72],
    hingeArc: [0, 0.14, 0.06],
    limbBinding: 'torso',
  });

  // 8 Sculpted Dorsal Spine Vertebrae (0%: central fastback spine crest!)
  for (let v = 0; v < 8; v++) {
    const u = v / 7;
    const isTrim = v % 3 === 1;
    add({
      name: `BeeFastbackSpineCore_Vert_${v}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'fbee_spineVertebra',
      matKey: isTrim ? 'futuristBrushedTitanium' : v % 2 === 0 ? 'futuristSonicBrass' : 'futuristObsidianChrome',
      baseScale: [1.05 + (1 - Math.abs(u - 0.65)) * 0.35, 1.15, 1.05],
      truckPos: [0, 0.92 - u * 0.22, -0.32 - u * 1.66],
      truckRot: [Math.PI * 0.56, 0, 0],
      mechaPos: limbPoint(torsoFrame, 0, -0.36 + u * 0.80, -0.20 - Math.sin(u * Math.PI) * 0.04),
      mechaRot: combineFrameRot(torsoFrame, [0.05, 0, 0]),
      window: [0.14 + u * 0.08, 0.74 + u * 0.08],
      hingeArc: [0, 0.12, -0.12],
      limbBinding: 'torso',
    });
  }

  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    for (let k = 0; k < 4; k++) {
      const u = k / 3;
      add({
        name: `BeeFastbackSpineCore_Scap_${sTag}_${k}`,
        group: 'windshield_matrix',
        isExteriorArmor: true,
        geoKind: k < 2 ? 'fbee_armArmorSweep' : 'fbee_tendonCable',
        matKey: k % 2 === 0 ? 'futuristSonicBrass' : 'futuristObsidianChrome',
        baseScale: [1.18, 1.10, 1.18],
        truckPos: [side * (0.28 + u * 0.24), 0.72 - u * 0.08, -0.46 - u * 1.10],
        truckRot: [Math.PI * 0.54, side * 0.10, side * -0.14],
        mechaPos: limbPoint(torsoFrame, side * (0.22 + (1 - u) * 0.12), 0.34 - u * 0.34, -0.18),
        mechaRot: combineFrameRot(torsoFrame, [0.12, side * 0.26, side * (0.30 - u * 0.16)]),
        window: [0.16, 0.78],
        hingeArc: [side * 0.14, 0.14, -0.14],
        limbBinding: 'torso',
      });
    }
  }

  // ==========================================================================
  // GROUP 2 (`grille_abdomen`) — 6-PACK OBSIDIAN ABS, SERRATED RIBS, PELVIS,
  // SPLITTER & THE 8+4 SIGNATURE LIQUID-BRASS WIND-TUNNEL SPEED RIBBONS!
  // ==========================================================================

  // 2A. Dense Sculpted 6-Pack Glossy Obsidian-Chrome Rectus Abdominis
  for (let row = 0; row < 3; row++) {
    const u = row / 2;
    for (const side of [-1, 1] as const) {
      const sTag = side < 0 ? 'L' : 'R';
      add({
        name: `BeeSealedWaspWaist_Ab_${row}_${sTag}`,
        group: 'grille_abdomen',
        isExteriorArmor: true,
        geoKind: 'fbee_abPod',
        matKey: 'futuristObsidianChrome',
        baseScale: [1.22 - u * 0.08, 1.24, 1.22],
        truckPos: [side * 0.24, 0.38, 0.62 - row * 0.42],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: limbPoint(torsoFrame, side * (0.095 - u * 0.012), -0.05 - u * 0.18, 0.17 - u * 0.014),
        mechaRot: combineFrameRot(torsoFrame, [0.06, side * -0.14, 0]),
        window: [0.18, 0.76],
        hingeArc: [side * 0.08, 0.12, 0.10],
        limbBinding: 'torso',
      });
    }
  }

  // 2B. Sculpted Serrated Lateral Ribcage & Brass Oblique Bands
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    for (let r = 0; r < 5; r++) {
      const u = r / 4;
      const isBrassOblique = r === 1 || r === 3;
      add({
        name: `BeeSealedWaspWaist_Rib_${sTag}_${r}`,
        group: 'grille_abdomen',
        isExteriorArmor: true,
        geoKind: 'fbee_ribFlankBand',
        matKey: isBrassOblique ? 'futuristSonicBrass' : 'futuristObsidianChrome',
        baseScale: [side < 0 ? -(1.28 - u * 0.12) : 1.28 - u * 0.12, 1.18, 1.24],
        truckPos: [side * 0.66, 0.36 + (r % 2) * 0.07, 0.56 - u * 1.42],
        truckRot: [0, side * 0.08, 0],
        mechaPos: limbPoint(torsoFrame, side * 0.06, 0.06 - u * 0.34, 0.02),
        mechaRot: combineFrameRot(torsoFrame, [0.06, 0, side * -0.16]),
        window: [0.16, 0.78],
        hingeArc: [side * 0.14, 0.12, 0.08],
        limbBinding: 'torso',
      });
    }
  }

  // 2C. Sculpted Pelvis Core & Iconic Sweeping Liquid-Brass Iliac Hip Arches
  add({
    name: 'BeeSealedWaspWaist_PelvisCore',
    group: 'grille_abdomen',
    isExteriorArmor: true,
    geoKind: 'fbee_pelvisCore',
    matKey: 'futuristObsidianChrome',
    baseScale: [1.18, 1.22, 1.18],
    truckPos: [0, 0.48, -0.96],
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
      name: `BeeSealedWaspWaist_IliacArch_${sTag}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'fbee_iliacHipArch',
      matKey: 'futuristSonicBrass',
      baseScale: [side < 0 ? -1.48 : 1.48, 1.42, 1.48],
      truckPos: [side * 0.62, 0.56, -1.18],
      truckRot: [0.08, side * -0.14, side * 0.12],
      mechaPos: [side * 0.14, 2.32, side > 0 ? 0.08 : -0.02],
      mechaRot: [0.22, chestYaw, side * -0.10],
      window: [0.16, 0.78],
      hingeArc: [side * 0.16, 0.14, -0.10],
      limbBinding: 'torso',
    });

    add({
      name: `BeeSealedWaspWaist_GluteBand_${sTag}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'fbee_iliacHipArch',
      matKey: 'futuristObsidianChrome',
      baseScale: [side < 0 ? -1.32 : 1.32, 1.24, 1.34],
      truckPos: [side * 0.54, 0.42, -1.56],
      truckRot: [0.06, side * -0.08, 0],
      mechaPos: [side * 0.14, 2.14, side > 0 ? -0.04 : -0.12],
      mechaRot: [0.32, chestYaw, side * -0.06],
      window: [0.18, 0.78],
      hingeArc: [side * 0.14, 0.12, -0.12],
      limbBinding: 'torso',
    });

    add({
      name: `BeeSealedWaspWaist_BeltTrim_${sTag}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'fbee_trimFillet',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.0, 1.15, 1.0],
      truckPos: [side * 0.44, 0.34, 1.88],
      truckRot: [Math.PI * 0.5, 0, side * 0.32],
      mechaPos: [side * 0.22, 2.46, 0.18],
      mechaRot: [0.26, side * -0.35, side * 0.78],
      window: [0.20, 0.80],
      hingeArc: [side * 0.10, 0.12, 0.10],
      limbBinding: 'torso',
    });
  }

  // 2D. Flush-Integrated Front Aero Splitter (`BeeAeroFrontSplitter_*`) -> Pelvic Front Keel
  for (let s = 0; s < 4; s++) {
    const side = s % 2 === 0 ? -1 : 1;
    const tier = Math.floor(s / 2);
    add({
      name: `BeeAeroFrontSplitter_${s}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'fbee_splitterBlade',
      matKey: tier === 0 ? 'futuristObsidianChrome' : 'futuristBrushedTitanium',
      baseScale: [1.14, 1.0, 1.06],
      truckPos: [side * (0.42 - tier * 0.08), 0.18 + tier * 0.08, 2.06 - tier * 0.08],
      truckRot: [0.06, side * -0.14, 0],
      mechaPos: limbPoint(torsoFrame, side * 0.06, -0.38 - tier * 0.06, 0.14 - tier * 0.04),
      mechaRot: combineFrameRot(torsoFrame, [0.35, side * -0.22, side * 0.62]),
      window: [0.18, 0.78],
      hingeArc: [side * 0.12, 0.14, 0.16],
      limbBinding: 'torso',
    });
  }

  // 2E. THE 8 HERO LIQUID-BRASS WIND-TUNNEL SPEED RIBBONS (`BeeSonicRibbon_*`)!
  // 100%: Erupt organically from collarbone, deltoids, lower pec/rib band, and iliac hip arches!
  // 0%: Tuck cleanly CONFORMAL along the hypercar's Pininfarina flying-buttress roofline,
  //     sculpted shoulder beltline, lower Venturi rocker blades, and rear haunch aero fins!
  const heroRibbons: Array<{
    tag: string;
    geoKind: FuturistBeeGeoKind;
    scale: V;
    truckPos: V;
    truckRot: V;
    mechaPos: V;
    mechaRot: V;
    window: [number, number];
    hingeArc: V;
  }> = [
    // 1. Right High Collarbone-Over-Shoulder Hero Crest Ribbon (08_bumblebee.jpg signature top arch!)
    {
      tag: 'CrownHigh_R',
      geoKind: 'fbee_ribbonCrownHigh',
      scale: [1.06, 1.08, 1.04],
      truckPos: [0.46, 0.72, 0.44],
      truckRot: [-0.14, 0.02, 0.22],
      mechaPos: [0.38, 3.60, 0.44],
      mechaRot: [0.16, 0.08, -0.12],
      window: [0.24, 0.90],
      hingeArc: [0.22, 0.22, -0.18],
    },
    // 2. Left High Collarbone-Over-Shoulder Crest Ribbon
    {
      tag: 'CrownHigh_L',
      geoKind: 'fbee_ribbonCrownHigh',
      scale: [-1.02, 1.02, 0.96],
      truckPos: [-0.46, 0.72, 0.44],
      truckRot: [-0.14, -0.02, -0.22],
      mechaPos: [-0.40, 3.62, 0.50],
      mechaRot: [0.10, -0.12, 0.14],
      window: [0.26, 0.92],
      hingeArc: [-0.22, 0.22, -0.18],
    },
    // 3. Right Deltoid Outer Wake Ribbon
    {
      tag: 'ShoulderWave_R',
      geoKind: 'fbee_ribbonShoulderWave',
      scale: [1.04, 1.04, 1.02],
      truckPos: [0.78, 0.64, 1.54],
      truckRot: [0.0, 0.02, 0.34],
      mechaPos: [0.64, 3.44, 0.22],
      mechaRot: [0.08, 0.14, -0.08],
      window: [0.26, 0.92],
      hingeArc: [0.26, 0.18, -0.20],
    },
    // 4. Left Deltoid Outer Wake Ribbon
    {
      tag: 'ShoulderWave_L',
      geoKind: 'fbee_ribbonShoulderWave',
      scale: [-1.0, 1.0, 0.96],
      truckPos: [-0.78, 0.64, 1.54],
      truckRot: [0.0, -0.02, -0.34],
      mechaPos: [-0.62, 3.42, 0.36],
      mechaRot: [0.04, -0.14, 0.10],
      window: [0.28, 0.94],
      hingeArc: [-0.26, 0.18, -0.20],
    },
    // 5. Right Thoracic Rib-Belt Sonic Ribbon (hugs lower chest/rib flank before whipping back!)
    {
      tag: 'RibStream_R',
      geoKind: 'fbee_ribbonRibStream',
      scale: [1.06, 1.06, 1.04],
      truckPos: [0.84, 0.28, 1.08],
      truckRot: [0.0, 0.0, 0.12],
      mechaPos: [0.38, 2.98, 0.32],
      mechaRot: [0.06, 0.12, -0.06],
      window: [0.28, 0.92],
      hingeArc: [0.22, 0.14, -0.18],
    },
    // 6. Left Thoracic Rib-Belt Sonic Ribbon
    {
      tag: 'RibStream_L',
      geoKind: 'fbee_ribbonRibStream',
      scale: [-1.02, 1.02, 0.96],
      truckPos: [-0.84, 0.28, 1.08],
      truckRot: [0.0, 0.0, -0.12],
      mechaPos: [-0.40, 3.02, 0.36],
      mechaRot: [0.02, -0.14, 0.08],
      window: [0.30, 0.94],
      hingeArc: [-0.22, 0.14, -0.18],
    },
    // 7. Right Hero Iliac-Hip Sonic Ribbon (08_bumblebee.jpg iconic lower foreground ribbon!)
    {
      tag: 'HipSweep_R',
      geoKind: 'fbee_ribbonHipSweep',
      scale: [1.10, 1.08, 1.06],
      truckPos: [0.76, 0.56, -0.04],
      truckRot: [0.04, -0.04, 0.26],
      mechaPos: [0.38, 2.34, 0.18],
      mechaRot: [-0.04, 0.12, -0.06],
      window: [0.28, 0.94],
      hingeArc: [0.24, 0.14, -0.22],
    },
    // 8. Left Pelvic / Gluteal Wake Ribbon
    {
      tag: 'HipSweep_L',
      geoKind: 'fbee_ribbonHipSweep',
      scale: [-1.04, 1.04, 0.98],
      truckPos: [-0.76, 0.56, -0.04],
      truckRot: [0.04, 0.04, -0.26],
      mechaPos: [-0.38, 2.26, -0.02],
      mechaRot: [-0.10, -0.12, 0.08],
      window: [0.30, 0.95],
      hingeArc: [-0.24, 0.14, -0.22],
    },
  ];

  for (const r of heroRibbons) {
    add({
      name: `BeeSonicRibbon_${r.tag}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: r.geoKind,
      matKey: 'futuristSonicBrass',
      baseScale: r.scale,
      truckPos: r.truckPos,
      truckRot: r.truckRot,
      mechaPos: r.mechaPos,
      mechaRot: r.mechaRot,
      window: r.window,
      hingeArc: r.hingeArc,
      limbBinding: 'torso',
    });
  }

  // 2F. 4 Secondary Delicate Slipstream Ribbons
  const secondaryRibbons: Array<{
    tag: string;
    mat: FuturistBeeMat;
    scale: V;
    truckPos: V;
    truckRot: V;
    mechaPos: V;
    mechaRot: V;
  }> = [
    {
      tag: 'Sub_CollarR',
      mat: 'futuristSonicBrass',
      scale: [0.95, 0.95, 1.06],
      truckPos: [0.40, 0.62, 1.72],
      truckRot: [-0.06, 0.02, 0.12],
      mechaPos: [0.32, 3.52, 0.34],
      mechaRot: [0.02, 0.04, -0.20],
    },
    {
      tag: 'Sub_CollarL',
      mat: 'futuristSonicBrass',
      scale: [-0.95, 0.95, 1.02],
      truckPos: [-0.40, 0.62, 1.72],
      truckRot: [-0.06, -0.02, -0.12],
      mechaPos: [-0.34, 3.54, 0.38],
      mechaRot: [-0.04, -0.08, 0.18],
    },
    {
      tag: 'Sub_LowerHipR',
      mat: 'futuristSonicBrass',
      scale: [1.02, 1.02, 1.12],
      truckPos: [0.58, 0.60, -0.92],
      truckRot: [0.04, -0.03, 0.12],
      mechaPos: [0.40, 2.02, 0.24],
      mechaRot: [-0.12, 0.14, -0.08],
    },
    {
      tag: 'Sub_LowerHipL',
      mat: 'futuristBrushedTitanium',
      scale: [-0.92, 0.92, 1.04],
      truckPos: [-0.58, 0.60, -0.92],
      truckRot: [0.04, 0.03, -0.12],
      mechaPos: [-0.38, 2.00, -0.06],
      mechaRot: [-0.16, -0.12, 0.10],
    },
  ];

  for (const sr of secondaryRibbons) {
    add({
      name: `BeeSonicRibbon_${sr.tag}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'fbee_ribbonSecondary',
      matKey: sr.mat,
      baseScale: sr.scale,
      truckPos: sr.truckPos,
      truckRot: sr.truckRot,
      mechaPos: sr.mechaPos,
      mechaRot: sr.mechaRot,
      window: [0.30, 0.96],
      hingeArc: [sr.mechaPos[0] * 0.3, 0.16, -0.18],
      limbBinding: 'torso',
    });
  }

  // ==========================================================================
  // GROUP 3 (`smokestack_shoulders`) — FRONT SPLIT-ARC WHEELS, SCULPTED DELTOIDS,
  // MUSCULAR ARMS, FOREARMS & ARTICULATED FISTS (`BeeBoxerGuardGlove_L/R_*`)!
  // ==========================================================================

  // 3A. Front Grounded Split-Arc Aerodynamic Wheels (`BeeFrontShoulderWheel_L/R_0..3` + Turbine Disc)
  // 0%: Seamless 360 deg concept-hypercar front wheels touching y = 0.000!
  // 100%: All 4 arcs hug CONCAVE-INWARD cleanly inside the curved dorsal latissimus / back flank!
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const wheelCenter: V = [side * 0.92, 0.36, 1.46];

    const arcTargets100: Array<{ pos: V; rot: V }> = [
      { pos: limbPoint(torsoFrame, side * 0.24, 0.26, -0.16), rot: combineFrameRot(torsoFrame, [Math.PI * 0.5, side * -0.52, side * 0.22]) },
      { pos: limbPoint(torsoFrame, side * 0.22, 0.12, -0.17), rot: combineFrameRot(torsoFrame, [Math.PI * 0.5, side * -0.44, side * 0.14]) },
      { pos: limbPoint(torsoFrame, side * 0.20, -0.02, -0.16), rot: combineFrameRot(torsoFrame, [Math.PI * 0.5, side * -0.36, side * 0.08]) },
      { pos: limbPoint(torsoFrame, side * 0.18, -0.16, -0.14), rot: combineFrameRot(torsoFrame, [Math.PI * 0.5, side * -0.28, side * 0.04]) },
    ];

    for (let q = 0; q < 4; q++) {
      const target = arcTargets100[q];
      add({
        name: `BeeFrontShoulderWheel_${sTag}_${q}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: true,
        geoKind: 'fbee_wheelArcTire',
        matKey: 'futuristObsidianChrome',
        baseScale: [1.0, 1.0, 1.0],
        truckPos: wheelCenter,
        truckRot: [q * (Math.PI * 0.5), 0, 0],
        mechaPos: placeWheelArcAt(target.pos, target.rot),
        mechaRot: target.rot,
        window: [0.18, 0.78],
        hingeArc: [side * 0.18, 0.14, -0.10],
        limbBinding: 'torso',
      });
    }

    // Gleaming brass/titanium front turbine wheel rotors (`spinRole: 'wheel'`) -> deep internal torso core!
    add({
      name: `BeeFrontShoulderWheel_${sTag}_Rotor`,
      group: 'smokestack_shoulders',
      isExteriorArmor: false,
      geoKind: 'fbee_wheelTurbineDisc',
      matKey: 'futuristSonicBrass',
      baseScale: [side < 0 ? -1.0 : 1.0, 1.0, 1.0],
      truckPos: wheelCenter,
      truckRot: [0, 0, 0],
      mechaPos: limbPoint(torsoFrame, side * 0.12, 0.18, -0.04),
      mechaRot: [0, side * 0.45, 0],
      window: [0.20, 0.76],
      hingeArc: [side * 0.10, 0.12, -0.06],
      spinRole: 'wheel',
      limbBinding: 'torso',
    });

    add({
      name: `BeeFrontShoulderWheel_${sTag}_HubCap`,
      group: 'smokestack_shoulders',
      isExteriorArmor: false,
      geoKind: 'fbee_wheelTurbineDisc',
      matKey: 'futuristBrushedTitanium',
      baseScale: [side < 0 ? -0.64 : 0.64, 0.64, 0.64],
      truckPos: [side * 0.96, 0.36, 1.46],
      truckRot: [0.42, 0, 0],
      mechaPos: limbPoint(torsoFrame, side * 0.12, 0.18, -0.04),
      mechaRot: [0, side * 0.45, 0],
      window: [0.20, 0.76],
      hingeArc: [side * 0.10, 0.12, -0.05],
      spinRole: 'wheel',
      limbBinding: 'torso',
    });
  }

  // 3B. Sculpted Deltoids, Muscular Arms, Forearms & Articulated Hands/Fists
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const armBind = side < 0 ? 'arm_l' : 'arm_r';
    const foreBind = side < 0 ? 'forearm_l' : 'forearm_r';
    const uFrame = side < 0 ? upperArmL : upperArmR;
    const fFrame = side < 0 ? forearmL : forearmR;
    const shPos = side < 0 ? P.shoulderL : P.shoulderR;
    const elPos = side < 0 ? P.elbowL : P.elbowR;
    const wrPos = side < 0 ? P.wristL : P.wristR;

    // 1) Streamlined 3-Head Liquid-Brass Deltoid Cap (0%: sculpted flared front fender crown!)
    add({
      name: `BeeBoxerArmGuard_DeltoidMain_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fbee_deltoidCap',
      matKey: 'futuristSonicBrass',
      baseScale: [side < 0 ? -1.34 : 1.34, 1.38, 1.32],
      truckPos: [side * 0.84, 0.64, 1.46],
      truckRot: [Math.PI * 0.52, side * 0.10, side * -0.18],
      mechaPos: [shPos[0] + side * 0.04, shPos[1] + 0.02, shPos[2] - 0.02],
      mechaRot: combineFrameRot(uFrame, [0.12, side * 0.14, side * -0.16]),
      window: [0.20, 0.82],
      hingeArc: [side * 0.20, 0.16, 0.10],
      limbBinding: armBind,
    });

    add({
      name: `BeeBoxerArmGuard_DeltoidFront_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fbee_deltoidCap',
      matKey: 'futuristSonicBrass',
      baseScale: [side < 0 ? -1.04 : 1.04, 1.12, 1.02],
      truckPos: [side * 0.78, 0.56, 1.88],
      truckRot: [Math.PI * 0.56, side * 0.16, side * -0.12],
      mechaPos: [shPos[0] + side * 0.01, shPos[1] + 0.02, shPos[2] + 0.07],
      mechaRot: combineFrameRot(uFrame, [0.22, side * -0.26, side * -0.06]),
      window: [0.22, 0.82],
      hingeArc: [side * 0.16, 0.14, 0.12],
      limbBinding: armBind,
    });

    add({
      name: `BeeBoxerArmGuard_ShoulderSocket_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: false,
      geoKind: 'fbee_elbowShield',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.52, 1.48, 1.52],
      truckPos: [side * 0.60, 0.46, 1.16],
      truckRot: [0, 0, 0],
      mechaPos: [shPos[0] - side * 0.06, shPos[1] - 0.02, shPos[2]],
      mechaRot: uFrame.rot,
      window: [0.18, 0.78],
      hingeArc: [side * 0.12, 0.12, 0.08],
      limbBinding: armBind,
    });

    // 2) Thick Muscular Upper Arm (Obsidian-Chrome Biceps Core + Sweeping Brass Outer Shield)
    add({
      name: `BeeBoxerArmGuard_BicepCore_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fbee_armMuscleBelly',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.10, uFrame.len / 0.74, 1.14],
      truckPos: [side * 0.72, 0.48, 0.76],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: limbPoint(uFrame, 0, 0.02, 0),
      mechaRot: uFrame.rot,
      window: [0.22, 0.84],
      hingeArc: [side * 0.20, 0.16, 0.10],
      limbBinding: armBind,
    });

    add({
      name: `BeeBoxerArmGuard_BicepBrassOuter_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fbee_armArmorSweep',
      matKey: 'futuristSonicBrass',
      baseScale: [side < 0 ? -1.28 : 1.28, uFrame.len / 0.70, 1.24],
      truckPos: [side * 0.86, 0.52, 0.74],
      truckRot: [Math.PI * 0.5, side * 0.04, side * -0.14],
      mechaPos: limbPoint(uFrame, side * 0.055, 0.04, 0.02),
      mechaRot: combineFrameRot(uFrame, [0, side * 0.22, 0]),
      window: [0.24, 0.86],
      hingeArc: [side * 0.22, 0.16, 0.10],
      limbBinding: armBind,
    });

    for (let t = 0; t < 2; t++) {
      add({
        name: `BeeBoxerArmGuard_Tendon_${sTag}_${t}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: true,
        geoKind: 'fbee_tendonCable',
        matKey: t === 0 ? 'futuristObsidianChrome' : 'futuristBrushedTitanium',
        baseScale: [1.18, uFrame.len / 0.64, 1.18],
        truckPos: [side * 0.68, 0.40 + t * 0.08, 0.58],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: limbPoint(uFrame, side * (-0.05 + t * 0.10), -0.02, t === 0 ? 0.082 : -0.092),
        mechaRot: uFrame.rot,
        window: [0.24, 0.86],
        hingeArc: [side * 0.16, 0.12, 0.08],
        limbBinding: armBind,
      });
    }

    // 3) Seamless Sculpted Elbow Bridge (ZERO pinched gap!)
    add({
      name: `BeeBoxerArmGuard_Elbow_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fbee_elbowShield',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.26, 1.28, 1.28],
      truckPos: [side * 0.76, 0.44, 0.14],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: [elPos[0] + side * 0.01, elPos[1], elPos[2] - 0.015],
      mechaRot: fFrame.rot,
      window: [0.26, 0.86],
      hingeArc: [side * 0.20, 0.14, 0.10],
      limbBinding: foreBind,
    });

    // 4) Muscular Forearm — Obsidian-Chrome Core + Sweeping Liquid-Brass Outer Shield
    add({
      name: `BeeBoxerArmGuard_ForeCore_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fbee_forearmShell',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.02, fFrame.len / 0.70, 1.04],
      truckPos: [side * 0.72, 0.42, -0.22],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: limbPoint(fFrame, 0, -0.02, 0),
      mechaRot: fFrame.rot,
      window: [0.28, 0.88],
      hingeArc: [side * 0.20, 0.14, 0.12],
      limbBinding: foreBind,
    });

    add({
      name: `BeeBoxerArmGuard_ForeBrass_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fbee_armArmorSweep',
      matKey: 'futuristSonicBrass',
      baseScale: [side < 0 ? -1.26 : 1.26, fFrame.len / 0.64, 1.28],
      truckPos: [side * 0.86, 0.46, -0.24],
      truckRot: [Math.PI * 0.5, side * -0.04, side * -0.14],
      mechaPos: limbPoint(fFrame, side * 0.045, -0.01, 0.036),
      mechaRot: combineFrameRot(fFrame, [0, side * 0.35, 0]),
      window: [0.28, 0.88],
      hingeArc: [side * 0.22, 0.16, 0.14],
      limbBinding: foreBind,
    });

    add({
      name: `BeeBoxerArmGuard_ForeTrim_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fbee_trimFillet',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.0, 1.32, 1.0],
      truckPos: [side * 0.88, 0.42, 0.02],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: limbPoint(fFrame, side * 0.072, 0.02, 0.048),
      mechaRot: fFrame.rot,
      window: [0.30, 0.90],
      hingeArc: [side * 0.18, 0.12, 0.12],
      limbBinding: foreBind,
    });

    // 5) Articulated Metallic Hands / Fists (`BeeBoxerGuardGlove_L/R_*`)
    const handPos = limbPoint(fFrame, 0, 0.56, 0);
    add({
      name: `BeeBoxerGuardGlove_${sTag}_0`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: side < 0 ? 'fbee_fistClenched' : 'fbee_handSprintOpen',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.38, 1.38, 1.38],
      truckPos: [side * 0.52, 0.38, 0.56],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: handPos,
      mechaRot: combineFrameRot(fFrame, [0.12, side < 0 ? 0.38 : -0.24, 0]),
      window: [0.32, 0.90],
      hingeArc: [side * 0.20, 0.16, 0.16],
      limbBinding: foreBind,
    });

    add({
      name: `BeeBoxerGuardGlove_${sTag}_1`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fbee_knuckleShield',
      matKey: 'futuristSonicBrass',
      baseScale: [1.40, 1.40, 1.40],
      truckPos: [side * 0.66, 0.42, 0.46],
      truckRot: [Math.PI * 0.5, side * 0.12, 0],
      mechaPos: handPos,
      mechaRot: combineFrameRot(fFrame, [0.12, side < 0 ? 0.38 : -0.24, 0]),
      window: [0.32, 0.90],
      hingeArc: [side * 0.22, 0.16, 0.16],
      limbBinding: foreBind,
    });

    add({
      name: `BeeBoxerGuardGlove_${sTag}_2`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'fbee_ankleCollar',
      matKey: 'futuristBrushedTitanium',
      baseScale: [0.78, 0.62, 0.78],
      truckPos: [side * 0.58, 0.40, 0.34],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: wrPos,
      mechaRot: fFrame.rot,
      window: [0.30, 0.88],
      hingeArc: [side * 0.16, 0.12, 0.12],
      limbBinding: foreBind,
    });
  }

  // ==========================================================================
  // GROUP 4 (`six_wheels`) — ACTIVE REAR SPOILER WING, DIFFUSER & KNEE/SHIN ARMOR
  // ==========================================================================

  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const shFrame = side < 0 ? shinL : shinR;
    const shinBind = side < 0 ? 'shin_l' : 'shin_r';

    add({
      name: `BeeActiveSpoiler_${sTag}_Main`,
      group: 'six_wheels',
      isExteriorArmor: true,
      geoKind: 'fbee_aeroSpoilerWing',
      matKey: 'futuristSonicBrass',
      baseScale: [1.06, 1.04, 1.06],
      truckPos: [side * 0.46, 0.90, -2.22],
      truckRot: [-0.08, side * -0.06, side * -0.04],
      mechaPos: limbPoint(shFrame, side * 0.082, 0.12, -0.045),
      mechaRot: combineFrameRot(shFrame, [0, side * 0.42, Math.PI * 0.5]),
      window: [0.22, 0.84],
      hingeArc: [side * 0.18, 0.14, -0.14],
      limbBinding: shinBind,
    });

    add({
      name: `BeeActiveSpoiler_${sTag}_Trim`,
      group: 'six_wheels',
      isExteriorArmor: true,
      geoKind: 'fbee_trimFillet',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.0, 1.60, 1.0],
      truckPos: [side * 0.46, 0.93, -2.26],
      truckRot: [0, 0, Math.PI * 0.5],
      mechaPos: limbPoint(shFrame, side * 0.092, 0.04, 0.085),
      mechaRot: shFrame.rot,
      window: [0.24, 0.86],
      hingeArc: [side * 0.16, 0.12, -0.14],
      limbBinding: shinBind,
    });

    const knPos = side < 0 ? P.kneeL : P.kneeR;
    add({
      name: `BeeDiffuserShinArmor_KneePatella_${sTag}`,
      group: 'six_wheels',
      isExteriorArmor: true,
      geoKind: 'fbee_kneePatella',
      matKey: 'futuristSonicBrass',
      baseScale: [1.30, 1.38, 1.32],
      truckPos: [side * 0.52, 0.48, -2.08],
      truckRot: [Math.PI * 0.44, side * -0.10, 0],
      mechaPos: [knPos[0] + side * 0.015, knPos[1] + 0.03, knPos[2] + (side > 0 ? 0.092 : 0.072)],
      mechaRot: [side > 0 ? 0.42 : -0.24, side * 0.08, 0],
      window: [0.20, 0.82],
      hingeArc: [side * 0.16, 0.14, 0.12],
      limbBinding: shinBind,
    });

    add({
      name: `BeeDiffuserShinArmor_KneeJoint_${sTag}`,
      group: 'six_wheels',
      isExteriorArmor: false,
      geoKind: 'fbee_elbowShield',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.56, 1.52, 1.56],
      truckPos: [side * 0.38, 0.36, -1.96],
      truckRot: [0, 0, 0],
      mechaPos: [knPos[0], knPos[1], knPos[2] - 0.02],
      mechaRot: shFrame.rot,
      window: [0.18, 0.78],
      hingeArc: [side * 0.12, 0.10, 0.08],
      limbBinding: shinBind,
    });

    for (let d = 0; d < 3; d++) {
      add({
        name: `BeeDiffuserShinArmor_Strake_${sTag}_${d}`,
        group: 'six_wheels',
        isExteriorArmor: true,
        geoKind: d === 0 ? 'fbee_splitterBlade' : 'fbee_tendonCable',
        matKey: d === 1 ? 'futuristSonicBrass' : 'futuristObsidianChrome',
        baseScale: d === 0 ? [0.74, 0.92, 0.88] : [1.16, 1.44, 1.16],
        truckPos: [side * (0.24 + d * 0.22), 0.22 + d * 0.06, -1.92 - (d === 0 ? 0.26 : 0)],
        truckRot: [d === 0 ? 0.14 : Math.PI * 0.5, side * -0.10, 0],
        mechaPos: limbPoint(
          shFrame,
          side * (0.04 - d * 0.055),
          -0.06 + d * 0.08,
          d === 0 ? 0.11 : -0.095
        ),
        mechaRot: combineFrameRot(shFrame, [0, side * (d === 0 ? 0.0 : 0.22), d === 0 ? Math.PI * 0.5 : 0]),
        window: [0.20, 0.82],
        hingeArc: [side * 0.14, 0.12, -0.14],
        limbBinding: shinBind,
      });
    }
  }

  // ==========================================================================
  // GROUP 5 (`chassis_legs_wings`) — REAR SPLIT-ARC WHEELS, HEROIC QUADRICEPS,
  // HAMSTRINGS, SHIN GREAVES, GASTROCNEMIUS CALVES & GROUNDED BOOTS!
  // ==========================================================================

  // 5A. Rear Grounded Split-Arc Aerodynamic Wheels (`BeeRearAnkleRollerWheel_L/R_0..3` + Turbine Rotor)
  // 0%: Seamless 360 deg widebody rear hypercar wheels touching y = 0.000!
  // 100%: ALL 4 arcs wrap CONCAVE-INWARD flush along the curved dark-chrome hamstring & inner thigh
  //       (curvature center INSIDE the thigh! ZERO protruding blocks behind the legs!).
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const legBind = side < 0 ? 'leg_l' : 'leg_r';
    const tFrame = side < 0 ? thighL : thighR;
    const wheelCenter: V = [side * 0.94, 0.36, -1.44];

    // Local +Y of `fbee_wheelArcTire` points radially OUTWARD from its center of curvature, and the arc runs along Z!
    // So rotating it by local [0, 0, Math.PI * 0.5] aligns its arc along Z? Wait:
    // Arc lies in local YZ plane (`y = r cos a, z = r sin a`), centered at `+Y`!
    // To run along the thigh's Y axis (`tFrame.yAxis`) with convex face pointing BACK (`-tFrame.zAxis`) and
    // center of curvature INSIDE the thigh (`+tFrame.zAxis`):
    // Map local `+Z` (arc tangent) -> `tFrame.yAxis`, local `+Y` (radial outward) -> `-tFrame.zAxis`!
    // That's a simple local X rotation of `-Math.PI * 0.5`! (Check: Ry(0,-1,0) -> +Z, Rz(0,0,1) -> +Y...
    // Exact check for `rotX(-PI/2)`:
    //   local (0, 1, 0) -> (0, 0, -1) = -tFrame.zAxis (OUTWARD toward hamstring back!)
    //   local (0, 0, 1) -> (0, 1, 0) = +tFrame.yAxis (ALONG THIGH LENGTH!)
    //   local (1, 0, 0) -> (1, 0, 0) = +tFrame.xAxis (ACROSS THIGH WIDTH!)
    // ZERO protruding ears — hugs the hamstring 100% flush like a sculpted muscle band!)
    const rearArcTargets: Array<{ pos: V; rot: V }> = [
      { pos: limbPoint(tFrame, side * 0.03, 0.14, -0.12), rot: combineFrameRot(tFrame, [-Math.PI * 0.5, 0, side * 0.25]) },
      { pos: limbPoint(tFrame, -side * 0.04, 0.12, -0.11), rot: combineFrameRot(tFrame, [-Math.PI * 0.5, 0, -side * 0.32]) },
      { pos: limbPoint(tFrame, side * 0.02, -0.12, -0.10), rot: combineFrameRot(tFrame, [-Math.PI * 0.5, 0, side * 0.22]) },
      { pos: limbPoint(tFrame, -side * 0.03, -0.14, -0.09), rot: combineFrameRot(tFrame, [-Math.PI * 0.5, 0, -side * 0.28]) },
    ];

    for (let q = 0; q < 4; q++) {
      const target = rearArcTargets[q];
      add({
        name: `BeeRearAnkleRollerWheel_${sTag}_${q}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: true,
        geoKind: 'fbee_wheelArcTire',
        matKey: 'futuristObsidianChrome',
        baseScale: [1.02, 1.0, 1.0],
        truckPos: wheelCenter,
        truckRot: [q * (Math.PI * 0.5), 0, 0],
        mechaPos: placeWheelArcAt(target.pos, target.rot),
        mechaRot: target.rot,
        window: [0.16, 0.78],
        hingeArc: [side * 0.18, 0.14, -0.14],
        limbBinding: legBind,
      });
    }

    add({
      name: `BeeRearAnkleRollerWheel_${sTag}_Rotor`,
      group: 'chassis_legs_wings',
      isExteriorArmor: false,
      geoKind: 'fbee_wheelTurbineDisc',
      matKey: 'futuristSonicBrass',
      baseScale: [side < 0 ? -1.04 : 1.04, 1.02, 1.02],
      truckPos: wheelCenter,
      truckRot: [0, 0, 0],
      mechaPos: [side * 0.12, 2.26, -0.04],
      mechaRot: [0, side * 0.35, 0],
      window: [0.18, 0.76],
      hingeArc: [side * 0.12, 0.12, -0.10],
      spinRole: 'wheel',
      limbBinding: 'torso',
    });

    add({
      name: `BeeRearAnkleRollerWheel_${sTag}_HubCap`,
      group: 'chassis_legs_wings',
      isExteriorArmor: false,
      geoKind: 'fbee_wheelTurbineDisc',
      matKey: 'futuristBrushedTitanium',
      baseScale: [side < 0 ? -0.66 : 0.66, 0.66, 0.66],
      truckPos: [side * 0.98, 0.36, -1.44],
      truckRot: [0.38, 0, 0],
      mechaPos: [side * 0.12, 2.26, -0.04],
      mechaRot: [0, side * 0.35, 0],
      window: [0.18, 0.76],
      hingeArc: [side * 0.10, 0.12, -0.08],
      spinRole: 'wheel',
      limbBinding: 'torso',
    });
  }

  // 5B. Heroic Explosive Sprinter Thighs, Shins, Calves & Grounded Boots
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const legBind = side < 0 ? 'leg_l' : 'leg_r';
    const shinBind = side < 0 ? 'shin_l' : 'shin_r';
    const tFrame = side < 0 ? thighL : thighR;
    const shFrame = side < 0 ? shinL : shinR;

    // 1) CENTERPIECE HERO LIQUID-BRASS QUADRICEPS THIGH SHELL
    // 0%: Dramatic sculpted widebody rear quarter-panel haunch sweeping seamlessly over rear wheels!
    add({
      name: `BeeSculptedThigh_QuadHero_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'fbee_thighQuadShell',
      matKey: 'futuristSonicBrass',
      baseScale: [1.14, tFrame.len / 1.18, 1.18],
      truckPos: [side * 0.74, 0.60, -1.16],
      truckRot: [Math.PI * 0.52, side * -0.08, side * 0.12],
      mechaPos: limbPoint(tFrame, side * 0.025, 0.02, 0.032),
      mechaRot: tFrame.rot,
      window: [0.14, 0.76],
      hingeArc: [side * 0.16, 0.14, -0.12],
      limbBinding: legBind,
    });

    add({
      name: `BeeSculptedThigh_VastusLat_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'fbee_armArmorSweep',
      matKey: 'futuristSonicBrass',
      baseScale: [side < 0 ? -1.68 : 1.68, tFrame.len / 0.70, 1.72],
      truckPos: [side * 0.84, 0.56, -1.56],
      truckRot: [Math.PI * 0.52, side * -0.10, side * 0.18],
      mechaPos: limbPoint(tFrame, side * 0.086, 0.06, 0.025),
      mechaRot: combineFrameRot(tFrame, [0, side * 0.24, 0]),
      window: [0.16, 0.78],
      hingeArc: [side * 0.18, 0.14, -0.14],
      limbBinding: legBind,
    });

    add({
      name: `BeeSculptedThigh_Hamstring_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'fbee_thighHamstring',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.14, tFrame.len / 1.12, 1.16],
      truckPos: [side * 0.42, 0.44, -1.24],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: limbPoint(tFrame, -side * 0.015, 0.0, -0.045),
      mechaRot: tFrame.rot,
      window: [0.14, 0.76],
      hingeArc: [side * 0.14, 0.12, -0.12],
      limbBinding: legBind,
    });

    for (let t = 0; t < 3; t++) {
      const mat: FuturistBeeMat =
        t === 2 ? 'futuristBrushedTitanium' : t === 0 ? 'futuristObsidianChrome' : 'futuristSonicBrass';
      add({
        name: `BeeSculptedThigh_Tendon_${sTag}_${t}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: true,
        geoKind: t === 2 ? 'fbee_trimFillet' : 'fbee_tendonCable',
        matKey: mat,
        baseScale: t === 2 ? [1.1, tFrame.len / 0.56, 1.1] : [1.45, tFrame.len / 0.66, 1.45],
        truckPos: [side * (0.34 + t * 0.18), 0.34 + t * 0.08, -0.78 - t * 0.32],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: limbPoint(
          tFrame,
          side * (t === 0 ? -0.095 : t === 1 ? 0.11 : 0.05),
          0.02,
          t === 2 ? 0.168 : -0.082
        ),
        mechaRot: tFrame.rot,
        window: [0.16, 0.78],
        hingeArc: [side * 0.14, 0.12, -0.12],
        limbBinding: legBind,
      });
    }

    // 2) Sculpted Anterior Shin Greave & Twin-Head Gastrocnemius Calf
    add({
      name: `BeeSpringShinFrame_ShinBrass_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'fbee_shinGreave',
      matKey: 'futuristSonicBrass',
      baseScale: [1.14, shFrame.len / 1.12, 1.18],
      truckPos: [side * 0.54, 0.52, -1.78],
      truckRot: [Math.PI * 0.54, side * -0.06, side * 0.10],
      mechaPos: limbPoint(shFrame, side * 0.015, 0.02, 0.028),
      mechaRot: shFrame.rot,
      window: [0.16, 0.78],
      hingeArc: [side * 0.16, 0.14, -0.14],
      limbBinding: shinBind,
    });

    add({
      name: `BeeSpringShinFrame_CalfChrome_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'fbee_calfMuscle',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.16, shFrame.len / 1.04, 1.20],
      truckPos: [side * 0.32, 0.38, -1.68],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: limbPoint(shFrame, -side * 0.01, 0.02, -0.036),
      mechaRot: shFrame.rot,
      window: [0.16, 0.78],
      hingeArc: [side * 0.14, 0.12, -0.14],
      limbBinding: shinBind,
    });

    add({
      name: `BeeSpringShinFrame_CalfBrassBell_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'fbee_deltoidCap',
      matKey: 'futuristSonicBrass',
      baseScale: [side < 0 ? -1.06 : 1.06, 1.44, 1.10],
      truckPos: [side * 0.76, 0.52, -1.84],
      truckRot: [Math.PI * 0.5, side * -0.12, side * 0.16],
      mechaPos: limbPoint(shFrame, side * 0.048, 0.16, -0.068),
      mechaRot: combineFrameRot(shFrame, [0.14, side * 0.42, 0]),
      window: [0.18, 0.80],
      hingeArc: [side * 0.16, 0.14, -0.16],
      limbBinding: shinBind,
    });

    add({
      name: `BeeSpringShinFrame_Achilles_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'fbee_tendonCable',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.18, shFrame.len / 0.68, 1.24],
      truckPos: [side * 0.24, 0.32, -1.82],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: limbPoint(shFrame, 0, -0.08, -0.095),
      mechaRot: shFrame.rot,
      window: [0.18, 0.80],
      hingeArc: [side * 0.12, 0.10, -0.14],
      limbBinding: shinBind,
    });

    // 3) Grounded Sculpted Italian Futurist Sprint Boots (`BeeBoxerFootworkBoot_*` at exact y = 0.000!)
    const isLeadFoot = side > 0;
    const bootPos: V = isLeadFoot ? [0.35, 0.0, 0.38] : [-0.36, 0.0, -1.24];
    const bootRot: V = isLeadFoot ? [0, 0.06, 0] : [0, -0.05, 0];
    const ankPos = side < 0 ? P.ankleL : P.ankleR;

    add({
      name: `BeeBoxerFootworkBoot_Shell_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: isLeadFoot ? 'fbee_footFlat' : 'fbee_footPushOff',
      matKey: 'futuristSonicBrass',
      baseScale: [1.08, 1.06, 1.12],
      truckPos: [side * 0.42, 0.24, -1.94],
      truckRot: [0, side * 0.06, 0],
      mechaPos: bootPos,
      mechaRot: bootRot,
      window: [0.16, 0.78],
      hingeArc: [side * 0.14, 0.10, -0.14],
      limbBinding: shinBind,
    });

    add({
      name: `BeeBoxerFootworkBoot_Instep_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'fbee_ankleCollar',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.14, 1.18, 1.24],
      truckPos: [side * 0.34, 0.34, -2.02],
      truckRot: [Math.PI * 0.45, 0, 0],
      mechaPos: [ankPos[0], ankPos[1] - 0.04, ankPos[2] + (isLeadFoot ? 0.04 : 0.08)],
      mechaRot: [isLeadFoot ? 0.24 : 0.62, bootRot[1], 0],
      window: [0.18, 0.80],
      hingeArc: [side * 0.12, 0.10, -0.14],
      limbBinding: shinBind,
    });

    add({
      name: `BeeBoxerFootworkBoot_CuffTrim_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'fbee_ankleCollar',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.08, 0.48, 1.14],
      truckPos: [side * 0.46, 0.32, -2.10],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: [ankPos[0], ankPos[1] + 0.03, ankPos[2]],
      mechaRot: [isLeadFoot ? 0.16 : 0.48, bootRot[1], 0],
      window: [0.18, 0.80],
      hingeArc: [side * 0.10, 0.10, -0.14],
      limbBinding: shinBind,
    });
  }

  // ==========================================================================
  // GROUP 6 (`commander_head_weapons`) — VISORLESS LIQUID-BRASS AERO HELMET,
  // SWEPT DORSAL CROWN WING, MULTI-STRAND NECK SINEWS & WRIST SONIC APERTURE
  // ==========================================================================

  const helmRot: V = [0.24, 0.08, -0.03]; // Head tucked dynamically forward into the wind!
  add({
    name: 'BeeRoundHelmetDome',
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'fbee_helmShell',
    matKey: 'futuristSonicBrass',
    baseScale: [1.24, 1.26, 1.28],
    truckPos: [0, 0.82, -0.44],
    truckRot: [0.12, 0, 0],
    mechaPos: P.headCenter,
    mechaRot: helmRot,
    window: [0.46, 0.96],
    hingeArc: [0, 0.20, 0.12],
    limbBinding: 'head',
  });

  add({
    name: 'BeeHelmetCollar_TempleRecess',
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'fbee_helmTempleRecess',
    matKey: 'futuristObsidianChrome',
    baseScale: [1.25, 1.26, 1.29],
    truckPos: [0, 0.82, -0.44],
    truckRot: [0.12, 0, 0],
    mechaPos: P.headCenter,
    mechaRot: helmRot,
    window: [0.48, 0.96],
    hingeArc: [0, 0.20, 0.12],
    limbBinding: 'head',
  });

  add({
    name: 'BeeHelmetCollar_AeroCrest',
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'fbee_helmAeroCrest',
    matKey: 'futuristSonicBrass',
    baseScale: [1.28, 1.26, 1.32],
    truckPos: [0, 0.88, -0.56],
    truckRot: [0.06, 0, 0],
    mechaPos: P.headCenter,
    mechaRot: helmRot,
    window: [0.48, 0.98],
    hingeArc: [0, 0.22, 0.10],
    limbBinding: 'head',
  });

  add({
    name: 'BeeHelmetCollar_CrestTrim',
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'fbee_trimFillet',
    matKey: 'futuristBrushedTitanium',
    baseScale: [1.12, 1.24, 1.18],
    truckPos: [0, 0.96, -0.76],
    truckRot: [Math.PI * 0.48, 0, 0],
    mechaPos: [P.headCenter[0], P.headCenter[1] + 0.24, P.headCenter[2] - 0.10],
    mechaRot: [Math.PI * 0.58, helmRot[1], 0],
    window: [0.50, 0.98],
    hingeArc: [0, 0.20, 0.08],
    limbBinding: 'head',
  });

  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    add({
      name: `BeeHelmetCollar_EarPod_${sTag}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind: 'fbee_helmEarPod',
      matKey: 'futuristSonicBrass',
      baseScale: [side < 0 ? -1.24 : 1.24, 1.24, 1.24],
      truckPos: [side * 0.22, 0.80, -0.44],
      truckRot: [0.10, side * 0.08, 0],
      mechaPos: [P.headCenter[0] + side * 0.18, P.headCenter[1] + 0.01, P.headCenter[2] - 0.04],
      mechaRot: helmRot,
      window: [0.48, 0.98],
      hingeArc: [side * 0.10, 0.18, 0.10],
      limbBinding: 'head',
    });
  }

  // Multi-Strand Powerful Obsidian-Chrome Neck Musculature (10 dense anatomical cervical cords!)
  const neckCords: Array<{ ox: number; oz: number; scaleY: number; mat: FuturistBeeMat }> = [
    { ox: -0.095, oz: 0.055, scaleY: 1.16, mat: 'futuristObsidianChrome' },
    { ox: 0.095, oz: 0.055, scaleY: 1.16, mat: 'futuristObsidianChrome' },
    { ox: -0.045, oz: 0.088, scaleY: 1.08, mat: 'futuristObsidianChrome' },
    { ox: 0.045, oz: 0.088, scaleY: 1.08, mat: 'futuristObsidianChrome' },
    { ox: -0.115, oz: -0.015, scaleY: 1.20, mat: 'futuristObsidianChrome' },
    { ox: 0.115, oz: -0.015, scaleY: 1.20, mat: 'futuristObsidianChrome' },
    { ox: -0.068, oz: -0.082, scaleY: 1.24, mat: 'futuristObsidianChrome' },
    { ox: 0.068, oz: -0.082, scaleY: 1.24, mat: 'futuristObsidianChrome' },
    { ox: 0.0, oz: -0.105, scaleY: 1.26, mat: 'futuristBrushedTitanium' },
    { ox: 0.0, oz: 0.020, scaleY: 1.10, mat: 'futuristObsidianChrome' },
  ];

  neckCords.forEach((nc, idx) => {
    add({
      name: `BeeHelmetCollar_NeckCord_${idx}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind: 'fbee_neckSinewCord',
      matKey: nc.mat,
      baseScale: [idx === 9 ? 2.4 : 1.24, nc.scaleY * (neckFrame.len / 0.38), idx === 9 ? 2.3 : 1.24],
      truckPos: [nc.ox * 1.4, 0.52, -0.32 + nc.oz * 1.6],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: limbPoint(neckFrame, nc.ox, -0.06, nc.oz),
      mechaRot: neckFrame.rot,
      window: [0.38, 0.92],
      hingeArc: [nc.ox * 0.5, 0.16, 0.10],
      limbBinding: 'torso',
    });
  });

  // Flush-Integrated Left-Wrist Sonic Aperture (`BeeWristStingerHandCannon` -> `beeProbe(s, 'muzzle')`!)
  add({
    name: 'BeeWristStingerHandCannon',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'fbee_sonicAperture',
    matKey: 'futuristBrushedTitanium',
    baseScale: [1.0, 1.0, 1.0],
    truckPos: [-0.44, 0.42, 0.18],
    truckRot: [0, 0, 0],
    mechaPos: [P.wristL[0] - 0.03, P.wristL[1] + 0.03, P.wristL[2] + 0.06],
    mechaRot: [0.06, -0.06, 0],
    window: [0.34, 0.92],
    hingeArc: [-0.16, 0.14, 0.14],
    limbBinding: 'forearm_l',
  });

  // ==========================================================================
  // 5. FINE SCULPTURAL ANATOMICAL & HYPERCAR ENCLOSED BODY CONTINUITY SHELLS
  // ==========================================================================

  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    add({
      name: `BeeCamaroHoodChest_FenderBridge_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'fbee_armArmorSweep',
      matKey: 'futuristSonicBrass',
      baseScale: [side < 0 ? -1.48 : 1.48, 1.56, 1.52],
      truckPos: [side * 0.72, 0.48, 1.94],
      truckRot: [Math.PI * 0.54, side * 0.22, side * -0.14],
      mechaPos: limbPoint(torsoFrame, side * 0.30, 0.08, 0.02),
      mechaRot: combineFrameRot(torsoFrame, [0.08, side * 0.34, side * -0.14]),
      window: [0.18, 0.80],
      hingeArc: [side * 0.16, 0.14, 0.12],
      limbBinding: 'torso',
    });

    add({
      name: `BeeCamaroHoodChest_NoseDuct_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: false,
      geoKind: 'fbee_ribFlankBand',
      matKey: 'futuristObsidianChrome',
      baseScale: [side < 0 ? -1.36 : 1.36, 1.24, 1.38],
      truckPos: [side * 0.32, 0.34, 2.08],
      truckRot: [0.10, side * 0.26, 0],
      mechaPos: limbPoint(torsoFrame, side * 0.06, 0.22, 0.04),
      mechaRot: combineFrameRot(torsoFrame, [0.04, 0, side * -0.08]),
      window: [0.16, 0.78],
      hingeArc: [side * 0.12, 0.12, 0.14],
      limbBinding: 'torso',
    });

    // Enclosed lower-door rocker sill (0%) -> hip flexor bridge (100%)
    const tFrame = side < 0 ? thighL : thighR;
    const legBind = side < 0 ? 'leg_l' : 'leg_r';
    add({
      name: `BeeSculptedThigh_HipFlexor_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'fbee_deltoidCap',
      matKey: 'futuristSonicBrass',
      baseScale: [side < 0 ? -1.36 : 1.36, 1.44, 1.38],
      truckPos: [side * 0.44, 0.58, -1.94],
      truckRot: [Math.PI * 0.56, side * -0.10, side * 0.10],
      mechaPos: limbPoint(tFrame, side * 0.04, 0.38, 0.04),
      mechaRot: combineFrameRot(tFrame, [-0.14, side * 0.16, 0]),
      window: [0.16, 0.78],
      hingeArc: [side * 0.14, 0.12, -0.14],
      limbBinding: legBind,
    });

    add({
      name: `BeeSculptedThigh_HipSocket_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: false,
      geoKind: 'fbee_elbowShield',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.85, 1.75, 1.85],
      truckPos: [side * 0.28, 0.34, -0.12],
      truckRot: [0, 0, 0],
      mechaPos: side < 0 ? P.hipL : P.hipR,
      mechaRot: tFrame.rot,
      window: [0.14, 0.74],
      hingeArc: [side * 0.10, 0.12, 0.04],
      limbBinding: legBind,
    });
  }

  // 6. Fine Multi-Layer Muscular Sculptural Detailing
  for (let i = 0; i < 16; i++) {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const k = Math.floor(i / 2);
    const u = k / 7;
    const isBrass = k % 2 === 0;
    add({
      name: `BeeFastbackSpineCore_Fiber_${sTag}_${k}`,
      group: 'windshield_matrix',
      isExteriorArmor: isBrass,
      geoKind: k % 3 === 0 ? 'fbee_trimFillet' : 'fbee_tendonCable',
      matKey: k === 3 || k === 6 ? 'futuristBrushedTitanium' : isBrass ? 'futuristSonicBrass' : 'futuristObsidianChrome',
      baseScale: [1.18, 1.24, 1.18],
      truckPos: [side * (0.16 + (k % 4) * 0.18), 0.60 - (k % 3) * 0.08, 0.96 - u * 2.40],
      truckRot: [Math.PI * 0.52, side * 0.06, 0],
      mechaPos: limbPoint(
        torsoFrame,
        side * (0.14 + Math.sin(u * Math.PI) * 0.20),
        -0.28 + u * 0.66,
        -0.16 + (k % 2) * 0.06
      ),
      mechaRot: combineFrameRot(torsoFrame, [0.06, side * 0.22, side * (0.12 - u * 0.24)]),
      window: [0.16 + u * 0.06, 0.78 + u * 0.06],
      hingeArc: [side * 0.12, 0.12, -0.10],
      limbBinding: 'torso',
    });
  }

  for (let i = 0; i < 24; i++) {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const k = Math.floor(i / 2);
    const u = k / 11;
    const isBrass = k % 3 === 0;
    const isTi = k % 5 === 2;
    add({
      name: `BeeSealedWaspWaist_Sculpt_${sTag}_${k}`,
      group: 'grille_abdomen',
      isExteriorArmor: isBrass || isTi,
      geoKind: k % 4 === 0 ? 'fbee_ribFlankBand' : k % 3 === 1 ? 'fbee_tendonCable' : 'fbee_trimFillet',
      matKey: isTi ? 'futuristBrushedTitanium' : isBrass ? 'futuristSonicBrass' : 'futuristObsidianChrome',
      baseScale: k % 4 === 0 ? [side < 0 ? -1.04 : 1.04, 0.96, 1.04] : [1.14, 1.12, 1.14],
      truckPos: [side * (0.32 + (k % 3) * 0.22), 0.28 + (k % 3) * 0.09, 1.38 - u * 2.76],
      truckRot: [k % 4 === 0 ? 0.06 : Math.PI * 0.5, side * 0.06, 0],
      mechaPos: limbPoint(
        torsoFrame,
        side * (0.08 + (k % 3) * 0.08),
        -0.38 + u * 0.56,
        0.10 - (k % 2) * 0.14
      ),
      mechaRot: combineFrameRot(torsoFrame, [0.05, side * -0.18, side * -0.14]),
      window: [0.18 + u * 0.06, 0.80 + u * 0.06],
      hingeArc: [side * 0.12, 0.12, 0.08],
      limbBinding: 'torso',
    });
  }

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

    for (let k = 0; k < 8; k++) {
      const isFore = k >= 4;
      const idx = k % 4;
      const ang = (idx / 4) * Math.PI * 2 + 0.35;
      const fr = isFore ? fFrame : uFrame;
      const rOff = isFore ? 0.082 : 0.106;
      const isBrass = idx % 2 === 0;
      add({
        name: `BeeBoxerArmGuard_Muscle_${sTag}_${k}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: isBrass,
        geoKind: idx === 3 ? 'fbee_trimFillet' : 'fbee_tendonCable',
        matKey: idx === 3 ? 'futuristBrushedTitanium' : isBrass ? 'futuristSonicBrass' : 'futuristObsidianChrome',
        baseScale: [1.08, fr.len / 0.68, 1.08],
        truckPos: [side * (0.72 + (idx % 2) * 0.10), 0.38 + idx * 0.06, isFore ? -0.45 + idx * 0.24 : 0.46 + idx * 0.24],
        truckRot: [Math.PI * 0.5, side * 0.04, 0],
        mechaPos: limbPoint(fr, Math.cos(ang) * rOff, 0.0, Math.sin(ang) * rOff),
        mechaRot: fr.rot,
        window: [0.24, 0.86],
        hingeArc: [side * 0.16, 0.14, 0.10],
        limbBinding: isFore ? foreBind : armBind,
      });
    }

    for (let k = 0; k < 10; k++) {
      const isShin = k >= 5;
      const idx = k % 5;
      const ang = (idx / 5) * Math.PI * 2 + 0.22;
      const fr = isShin ? shFrame : tFrame;
      const rOff = isShin ? 0.092 : 0.136;
      const isBrass = idx === 0 || idx === 2;
      const isTi = idx === 4;
      add({
        name: isShin ? `BeeSpringShinFrame_Muscle_${sTag}_${idx}` : `BeeSculptedThigh_Muscle_${sTag}_${idx}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: isBrass || isTi,
        geoKind: isTi ? 'fbee_trimFillet' : 'fbee_tendonCable',
        matKey: isTi ? 'futuristBrushedTitanium' : isBrass ? 'futuristSonicBrass' : 'futuristObsidianChrome',
        baseScale: isTi ? [1.05, fr.len / 0.60, 1.05] : [1.32, fr.len / 0.72, 1.32],
        truckPos: [side * (0.36 + (idx % 3) * 0.16), 0.32 + (idx % 3) * 0.09, isShin ? -1.44 - idx * 0.14 : -0.62 - idx * 0.22],
        truckRot: [Math.PI * 0.5, side * -0.04, 0],
        mechaPos: limbPoint(fr, Math.cos(ang) * rOff, 0.02, Math.sin(ang) * rOff),
        mechaRot: fr.rot,
        window: [0.16, 0.80],
        hingeArc: [side * 0.14, 0.12, -0.12],
        limbBinding: isShin ? shinBind : legBind,
      });
    }

    const isLeadFoot = side > 0;
    const bootPos: V = isLeadFoot ? [0.35, 0.0, 0.38] : [-0.36, 0.0, -1.24];
    for (let b = 0; b < 4; b++) {
      const mat: FuturistBeeMat =
        b === 0 ? 'futuristSonicBrass' : b === 3 ? 'futuristBrushedTitanium' : 'futuristObsidianChrome';
      add({
        name: `BeeBoxerFootworkBoot_Trim_${sTag}_${b}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: true,
        geoKind: b % 2 === 0 ? 'fbee_trimFillet' : 'fbee_tendonCable',
        matKey: mat,
        baseScale: [0.88, 0.58, 0.88],
        truckPos: [side * (0.36 + b * 0.08), 0.28 + (b % 2) * 0.06, -1.84 - b * 0.08],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [
          bootPos[0] + (b % 2 === 0 ? -0.062 : 0.062),
          isLeadFoot ? 0.14 + (b < 2 ? 0.03 : -0.01) : 0.20 + (b < 2 ? 0.06 : -0.04),
          bootPos[2] + (b < 2 ? -0.04 : 0.10),
        ],
        mechaRot: [isLeadFoot ? 1.48 : 1.18, isLeadFoot ? 0.06 : -0.05, 0],
        window: [0.18, 0.80],
        hingeArc: [side * 0.10, 0.10, -0.12],
        limbBinding: shinBind,
      });
    }

    for (let s = 0; s < 4; s++) {
      add({
        name: `BeeDiffuserShinArmor_Flute_${sTag}_${s}`,
        group: 'six_wheels',
        isExteriorArmor: s % 2 === 0,
        geoKind: s % 2 === 0 ? 'fbee_trimFillet' : 'fbee_tendonCable',
        matKey: s === 0 ? 'futuristSonicBrass' : s === 2 ? 'futuristBrushedTitanium' : 'futuristObsidianChrome',
        baseScale: [1.0, 1.24, 1.0],
        truckPos: [side * (0.28 + s * 0.16), 0.28 + (s % 2) * 0.14, -1.92],
        truckRot: [Math.PI * 0.5, side * -0.08, 0],
        mechaPos: limbPoint(shFrame, side * (0.05 - s * 0.03), 0.12 - s * 0.08, 0.075 - (s % 2) * 0.12),
        mechaRot: shFrame.rot,
        window: [0.20, 0.82],
        hingeArc: [side * 0.14, 0.12, -0.14],
        limbBinding: shinBind,
      });
    }
  }

  return parts;
}
