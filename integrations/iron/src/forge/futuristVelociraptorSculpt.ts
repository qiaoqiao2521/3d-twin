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
 * #11 `j_velociraptor` — Gale Sickle-Claw · Verdigris Wind-Blade
 * ("疾风镰爪 · 蚀青风刃" — Italian Futurist Liquid-Bronze & Titanium Speed Sculpture)
 *
 * Pure Three.js museum-grade parametric sculpture faithfully aligned to `11_j_velociraptor.jpg`:
 * - Strict 3-metal museum gallery palette (ZERO emissive neon, ZERO glowing eyes, ZERO boxy slabs):
 *     * `futuristVerdigrisBronze` (~57% parts / ~62% visual area): dark verdigris-patina liquid bronze-titanium
 *                                 outer skull, curved neck mantle, arched dorsal spine, sculpted scapulae,
 *                                 muscular teardrop thighs/greaves, counterbalance tail plates, wide wind-blade
 *                                 ribbons, and 100% hunter visorless helm & cuirass.
 *     * `futuristBrushedTitanium` (~26% parts / ~24% visual area): satin gunmetal-titanium open-work curved
 *                                 ribcage, fluted cervical throat sinews, recessed orbital sockets, inner spine,
 *                                 joint sockets, tendons & 100% athletic abdominal/flank musculature.
 *     * `futuristLiquidChrome`    (~17% parts / ~14% visual area): mirror-bright liquid-chrome raised 2nd-toe
 *                                 sickle killing claws, hand talons, serrated jaw teeth, razor-edge wind-blade
 *                                 companion ribbons, and 100% twin reverse-grip curved sickle wrist-blades.
 * - 0% Form: Explosive single-foot sprinting Velociraptor museum sculpture (`11_j_velociraptor.jpg`):
 *            right/foreground foot planted solidly on outer load-bearing toes at exact `minY = 0.000` with
 *            raised inner sickle claw; left leg lunging high in mid-air showcasing its monumental curved chrome
 *            sickle claw; low streamlined predatory skull; S-curved fluted neck; horizontal arched spine over
 *            iconic open-work sculptural ribcage; long horizontal counterbalance tail; and 8 wide sculptural
 *            metal wind-blade ribbons erupting from shoulders, ribs, hips & tail base.
 * - 100% Form: Explosive forward-leaning (~34 deg) Futurist Sickle-Blade Speed Hunter sculpture (inspired by
 *              `bee_r01` sprint momentum — NEVER stiff upright standing): grounded lead lunge foot & rear
 *              push-off foot at exact `minY = 0.000`, asymmetric dual reverse-grip chrome sickle wrist-blades,
 *              visorless swept-crest hunter helm, sculpted verdigris cuirass over ribbed titanium torso, and
 *              sweeping Boccioni wind-tunnel blade mantle.
 */

type V = [number, number, number];
type FuturistRaptorMat =
  | 'futuristVerdigrisBronze'
  | 'futuristBrushedTitanium'
  | 'futuristLiquidChrome';

export const FUTURIST_RAPTOR_GEO_KINDS = [
  'frap_skull_cranium',
  'frap_skull_jaw',
  'frap_skull_eye_socket',
  'frap_skull_tooth_row',
  'frap_helm_shell',
  'frap_helm_cheek_recess',
  'frap_helm_crest_fin',
  'frap_neck_mantle',
  'frap_neck_sinew',
  'frap_spine_saddle',
  'frap_spine_vertebra',
  'frap_rib_arch_l',
  'frap_rib_arch_r',
  'frap_sternum_keel',
  'frap_scapula_shield',
  'frap_pec_cuirass_l',
  'frap_pec_cuirass_r',
  'frap_torso_core',
  'frap_ab_pod',
  'frap_pelvis_haunch',
  'frap_thigh_quad',
  'frap_thigh_hamstring',
  'frap_knee_patella',
  'frap_shin_greave',
  'frap_calf_tendon',
  'frap_metatarsus_beam',
  'frap_joint_boss',
  'frap_foot_toe_load',
  'frap_foot_sprint_boot_flat',
  'frap_foot_sprint_boot_push',
  'frap_sickle_claw_hero',
  'frap_talon_claw',
  'frap_arm_deltoid',
  'frap_arm_upper',
  'frap_arm_forearm',
  'frap_hand_palm',
  'frap_finger_seg',
  'frap_tail_chevron',
  'frap_tail_tip_blade',
  'frap_ribbon_dorsal_sweep',
  'frap_ribbon_flank_wave',
  'frap_ribbon_hip_scythe',
  'frap_ribbon_lower_curl',
  'frap_ribbon_chrome_edge',
] as const;

export type FuturistRaptorGeoKind = (typeof FUTURIST_RAPTOR_GEO_KINDS)[number];

/** Exact 100% sculptural speed-hunter joint pivots for kinematics reference. */
export const FUTURIST_RAPTOR_PIVOTS = {
  pelvisPivot: [0.0, 2.08, -0.04] as V,
  waistPivot: [0.0, 2.58, 0.22] as V,
  chestCenter: [0.0, 3.16, 0.58] as V,
  neckBase: [0.0, 3.48, 0.80] as V,
  headCenter: [0.0, 3.84, 1.14] as V,

  // Left (-X) arm -> driving forward-inward in lethal reverse-sickle slash guard
  shoulderL: [-0.60, 3.30, 0.56] as V,
  elbowL: [-0.80, 2.74, 0.90] as V,
  wristL: [-0.56, 3.16, 1.48] as V,

  // Right (+X) arm -> swept powerfully backward for explosive sprint momentum
  shoulderR: [0.60, 3.28, 0.48] as V,
  elbowR: [0.80, 3.06, -0.22] as V,
  wristR: [0.90, 2.52, -0.80] as V,

  // Right (+X) leg -> forward explosive lunge, grounded flat at y = 0.000
  hipR: [0.28, 2.08, 0.04] as V,
  kneeR: [0.40, 1.32, 0.82] as V,
  ankleR: [0.36, 0.34, 0.28] as V,

  // Left (-X) leg -> trailing sprint push-off, toe-ball planted at y = 0.000
  hipL: [-0.28, 2.08, -0.06] as V,
  kneeL: [-0.38, 1.18, -0.56] as V,
  ankleL: [-0.40, 0.34, -1.28] as V,
} as const;

// ============================================================================
// 1. PARAMETRIC ORGANIC-METAL SCULPTING KERNEL (Pure Three.js, Outward-Wound)
// ============================================================================

function computeSmoothCreasedNormals(geo: BufferGeometry, creaseDeg = 66): BufferGeometry {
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

/** Twist-free Parallel-Transport (Bishop Frame) swept organic surface along a 3D CatmullRomCurve3. */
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
    creaseDeg = 66,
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

/** Wide, razor-edged Italian Futurist sculptural metal wind-blade ribbon (NEVER thin spaghetti!). */
function buildSculptWindBlade(opts: {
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
    uSegs = 36,
  } = opts;

  return ensureOutwardWinding(
    sweepOrganicCurve({
      points,
      uSegs,
      vSegs: 14,
      upHint: [0, 1, 0],
      creaseDeg: 58,
      twist: (u) => {
        const s = u * u * (3 - 2 * u);
        return twistStartRad + (twistEndRad - twistStartRad) * s + Math.sin(u * Math.PI * 1.4) * 0.18;
      },
      profile: (u, theta) => {
        const belly = Math.sin(Math.pow(u, 0.72) * Math.PI);
        const w =
          u < 0.34
            ? rootWidth + (midWidth - rootWidth) * (u / 0.34)
            : midWidth * (1 - (u - 0.34) / 0.66) + tipWidth * ((u - 0.34) / 0.66);
        const width = Math.max(0.004, w * (0.88 + 0.22 * belly) * (1 - Math.pow(u, 4.4) * 0.92));
        const thick = Math.max(
          0.0025,
          (rootThick * (1 - u * 0.85) + midThick * belly) * (1 - Math.pow(u, 2.5) * 0.84)
        );
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        // Sculptural lenticular / diamond-bevel knife-blade section catching museum skylight!
        const x = c * width * 0.5;
        const y = Math.sign(s) * Math.pow(Math.abs(s), 1.45) * thick * 0.5;
        return [x, y];
      },
    })
  );
}

// ============================================================================
// 2. BESPOKE FUTURIST VELOCIRAPTOR SCULPTURE GEOMETRY FACTORIES (`frap_*`)
// ============================================================================

function makeSkullCranium(): BufferGeometry {
  // Low, elongated, razor-streamlined Velociraptor upper skull (`11_j_velociraptor.jpg`):
  // Runs along Z from occiput (-0.36) to tapered aerodynamic snout tip (+0.78), with sculpted
  // supraorbital brow ridge, recessed cheek/antorbital fenestra concavity & nasal bridge.
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 28,
      vSegs: 26,
      creaseDeg: 64,
      evalSurface: (u, theta) => {
        const z = -0.36 + u * 1.14; // -0.36 back of skull -> +0.78 snout tip
        const ct = Math.cos(theta); // X lateral
        const st = Math.sin(theta); // Y vertical (+1 dorsal, -1 palate/mouth rim)

        // Smooth organic taper from muscular temporal cranium (u=0.22) to narrow curved snout (u=1)
        const rearTaper = Math.min(1, Math.pow(Math.max(0.02, u / 0.18), 0.55));
        const noseTaper = 1 - Math.pow(Math.max(0, (u - 0.24) / 0.76), 1.25) * 0.68;
        const tipRound = u > 0.90 ? Math.cos(((u - 0.90) / 0.10) * Math.PI * 0.48) : 1;

        // Pronounced brow crest around u=0.26..0.44 and antorbital depression around u=0.52..0.72
        const browRidge = Math.exp(-Math.pow((u - 0.34) / 0.11, 2));
        const antorbitalRecess = Math.exp(-Math.pow((u - 0.58) / 0.12, 2));
        const orbitRecess = Math.exp(-Math.pow((u - 0.30) / 0.085, 2));

        let rx = (0.195 * rearTaper * noseTaper + 0.012) * tipRound;
        // Sculpted cheek recess inside orbital & antorbital fenestra
        const lateralBand = Math.exp(-Math.pow((st - 0.08) / 0.45, 2));
        rx -= (0.042 * orbitRecess + 0.026 * antorbitalRecess) * lateralBand * Math.abs(ct);
        rx += 0.024 * browRidge * Math.max(0, st - 0.25);

        const yTop =
          (0.205 * rearTaper * (1 - u * 0.50) + 0.040 * browRidge - 0.015 * Math.pow(u, 2.2)) *
          tipRound;
        const yBot = (-0.088 * rearTaper * (1 - u * 0.45) + 0.022 * u) * tipRound;

        // Gentle slight downward predatory nasal curve near snout tip
        const nasalCurve = 0.045 * Math.sin(u * Math.PI) - 0.028 * Math.pow(u, 2.4);
        const y = nasalCurve + (st >= 0 ? st * yTop : st * Math.abs(yBot));
        // Slight crisp dorsal ridge along the nasal bridge
        const dorsalCrest = st > 0.72 ? 0.014 * Math.pow((st - 0.72) / 0.28, 1.6) * (1 - u * 0.4) : 0;

        return [ct * Math.max(0.008, rx), y + dorsalCrest, z];
      },
    })
  );
}

function makeSkullJaw(): BufferGeometry {
  // Sleek tapered Velociraptor lower mandible running from jaw hinge (-0.26) to chin (+0.72)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 22,
      vSegs: 18,
      creaseDeg: 64,
      evalSurface: (u, theta) => {
        const z = -0.26 + u * 0.98;
        const ct = Math.cos(theta);
        const st = Math.sin(theta);

        const rearTaper = Math.min(1, Math.pow(Math.max(0.02, u / 0.14), 0.55));
        const noseTaper = 1 - Math.pow(u, 1.2) * 0.66;
        const tipRound = u > 0.90 ? Math.cos(((u - 0.90) / 0.10) * Math.PI * 0.48) : 1;

        const rx = (0.148 * rearTaper * noseTaper + 0.008) * tipRound;
        const ry = (0.068 * rearTaper * (1 - u * 0.52) + 0.008) * tipRound;
        const yCenter = -0.105 + u * 0.032 - 0.018 * Math.sin(u * Math.PI);

        return [ct * rx, yCenter + st * ry, z];
      },
    })
  );
}

function makeSkullEyeSocket(): BufferGeometry {
  // Deeply sculpted dark museum bronze/titanium orbital ring & recessed metallic eyeball (ZERO glow!)
  const ring = ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 16,
      vSegs: 20,
      creaseDeg: 68,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const cosP = Math.cos(phi);
        return [Math.cos(theta) * 0.044 * sinP, Math.sin(theta) * 0.066 * sinP, cosP * 0.072];
      },
    })
  );
  return ring;
}

function makeSkullToothRow(): BufferGeometry {
  // Crisp predatory row of 10 gleaming liquid-chrome curved teeth along a jaw rim
  const teeth: BufferGeometry[] = [];
  for (let i = 0; i < 10; i++) {
    const u = i / 9;
    const zPos = 0.04 + u * 0.62;
    const xPos = 0.112 * (1 - u * 0.52);
    const len = 0.036 * (1 - Math.abs(u - 0.35) * 0.48);
    const tooth = ensureOutwardWinding(
      sweepOrganicCurve({
        points: [
          [xPos, 0.012, zPos],
          [xPos * 0.98, -len * 0.55, zPos - 0.006],
          [xPos * 0.95, -len, zPos - 0.014],
        ],
        uSegs: 6,
        vSegs: 8,
        upHint: [0, 0, 1],
        creaseDeg: 52,
        profile: (tu, theta) => {
          const r = Math.max(0.0018, 0.011 * (1 - tu * 0.88));
          return [Math.cos(theta) * r * 0.72, Math.sin(theta) * r * 1.15];
        },
      })
    );
    teeth.push(tooth);
  }
  return mergeGeos(teeth);
}

function makeHelmShell(): BufferGeometry {
  // Sleek visorless aerodynamic Italian Futurist Raptor-Hunter helmet (100% form, ZERO glowing visor!)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 24,
      vSegs: 28,
      creaseDeg: 72,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const cosP = Math.cos(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);

        const y = -cosP * 0.25;
        const frontMask = Math.max(0, st);
        const rearOcciput = Math.max(0, -st);
        const jawPinch = 1 - Math.pow(Math.max(0, 0.56 - u), 1.35) * 0.48;
        const rx = (0.168 * sinP + 0.010) * jawPinch * (1 - frontMask * 0.18);
        const rzFront = 0.265 * sinP * (0.96 + 0.20 * (1 - u));
        const rzBack = 0.345 * sinP * (0.82 + 0.45 * Math.pow(u, 0.72));
        const z = st >= 0 ? st * rzFront : st * rzBack;
        const browSweep = -0.065 * (u - 0.40) + 0.042 * frontMask * Math.sin(u * Math.PI);
        const rearLift = rearOcciput * 0.115 * Math.pow(u, 1.10);
        return [ct * rx, y + rearLift, z + browSweep];
      },
    })
  );
}

function makeHelmCheekRecess(): BufferGeometry {
  // Inlaid brushed-titanium lateral cheek & temple channels framing the visorless helm
  const side = (sgn: number) =>
    ensureOutwardWinding(
      sweepOrganicCurve({
        points: [
          [sgn * 0.048, -0.172, 0.145],
          [sgn * 0.115, -0.068, 0.142],
          [sgn * 0.146, 0.052, 0.072],
          [sgn * 0.136, 0.148, -0.055],
          [sgn * 0.088, 0.195, -0.225],
        ],
        uSegs: 16,
        vSegs: 12,
        upHint: [0, 1, 0],
        creaseDeg: 64,
        profile: (u, theta) => {
          const env = Math.sin(u * Math.PI);
          return [Math.cos(theta) * (0.015 + 0.014 * env), Math.sin(theta) * (0.030 + 0.022 * env)];
        },
      })
    );
  return mergeGeos([side(-1), side(1)]);
}

function makeHelmCrestFin(): BufferGeometry {
  // Swept gleaming liquid-chrome raptor dorsal aero-crest fin erupting from the hunter helmet crown
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, 0.115, 0.145],
        [0, 0.235, 0.015],
        [0, 0.285, -0.215],
        [0, 0.275, -0.485],
        [0, 0.225, -0.745],
      ],
      uSegs: 22,
      vSegs: 14,
      upHint: [0, 1, 0],
      creaseDeg: 58,
      profile: (u, theta) => {
        const start = Math.min(1, Math.pow(u / 0.20, 0.65));
        const w = start * 0.048 * (1 - u * 0.65) * (1 - Math.pow(u, 3.0) * 0.90);
        const h = start * 0.115 * (0.65 + 0.45 * Math.sin(u * Math.PI)) * (1 - Math.pow(u, 2.8) * 0.88);
        return [Math.cos(theta) * Math.max(0.003, w), Math.sin(theta) * Math.max(0.004, h)];
      },
    })
  );
}

function makeNeckMantle(): BufferGeometry {
  // Smooth overlapping dorsal cervical plate sweeping along local Y (-0.5..+0.5)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 18,
      vSegs: 20,
      creaseDeg: 68,
      evalSurface: (u, theta) => {
        const y = (u - 0.5) * 1.0;
        const env = Math.pow(Math.sin(u * Math.PI), 0.45);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const rx = (0.165 + 0.045 * (1 - u)) * (0.65 + 0.35 * env);
        const rz = (0.145 + 0.035 * Math.sin(u * Math.PI)) * (0.68 + 0.32 * env);
        // Sculpted smooth dorsal nape arch on +Z / outer face
        const crest = st > 0 ? 0.035 * Math.pow(st, 1.8) : 0;
        return [ct * rx, y, st * rz + crest];
      },
    })
  );
}

function makeNeckSinew(): BufferGeometry {
  // Fluted taut cervical tendon/trachea cord along local Y (-0.5..+0.5)
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, -0.50, 0.015],
        [0.012, -0.18, 0.028],
        [0.008, 0.18, 0.016],
        [0, 0.50, -0.012],
      ],
      uSegs: 14,
      vSegs: 10,
      upHint: [0, 0, 1],
      creaseDeg: 66,
      profile: (u, theta) => {
        const belly = 0.72 + 0.38 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.036 * belly, Math.sin(theta) * 0.028 * belly];
      },
    })
  );
}

function makeSpineSaddle(): BufferGeometry {
  // Sculpted dorsal vertebral carapace arch hugging the horizontal arched raptor spine
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 18,
      vSegs: 20,
      creaseDeg: 64,
      evalSurface: (u, theta) => {
        const z = (u - 0.5) * 0.42;
        const env = Math.pow(Math.sin(u * Math.PI), 0.42);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const rx = (0.24 + 0.05 * Math.sin(u * Math.PI)) * (0.55 + 0.45 * env);
        const ry = (0.115 + 0.035 * Math.sin(u * Math.PI)) * (0.58 + 0.42 * env);
        const ridge = st > 0.5 ? 0.042 * Math.pow((st - 0.5) * 2, 1.5) : 0;
        const drape = -Math.abs(ct) * 0.075;
        return [ct * rx, st * ry + ridge + drape, z];
      },
    })
  );
}

function makeSpineVertebra(): BufferGeometry {
  // Sleek articulated internal spinal core segment (`futuristBrushedTitanium`)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 14,
      vSegs: 16,
      creaseDeg: 64,
      evalSurface: (u, theta) => {
        const z = (u - 0.5) * 0.32;
        const waist = 0.84 + 0.24 * Math.abs(u - 0.5) * 2;
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        return [ct * 0.135 * waist, st * 0.125 * waist, z];
      },
    })
  );
}

function makeRibArch(side: -1 | 1): BufferGeometry {
  // ICONIC HERO GEOMETRY of `11_j_velociraptor.jpg`:
  // Graceful, architectural, sculpted open-work curved rib arcing from dorsal spine outward,
  // sweeping down & slightly forward into the sleek sternum keel!
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [side * 0.075, 0.36, -0.05],
        [side * 0.275, 0.26, -0.03],
        [side * 0.375, 0.02, 0.01],
        [side * 0.295, -0.24, 0.05],
        [side * 0.095, -0.37, 0.07],
      ],
      uSegs: 22,
      vSegs: 12,
      upHint: [0, 0, 1],
      creaseDeg: 62,
      profile: (u, theta) => {
        const belly = Math.sin(u * Math.PI);
        // Sculpted blade-like oval rib cross-section (thick & crisp so light catches every rib!)
        const thickness = 0.026 + 0.018 * belly;
        const chord = 0.044 + 0.026 * belly;
        return [Math.cos(theta) * chord, Math.sin(theta) * thickness];
      },
    })
  );
}

function makeSternumKeel(): BufferGeometry {
  // Sleek curved ventral sternum & gastralia keel tying the open-work ribcage cleanly below
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, 0.06, 0.62],
        [0, -0.08, 0.24],
        [0, -0.10, -0.16],
        [0, -0.02, -0.54],
      ],
      uSegs: 22,
      vSegs: 14,
      upHint: [0, 1, 0],
      creaseDeg: 62,
      profile: (u, theta) => {
        const env = Math.sin(Math.pow(u, 0.78) * Math.PI);
        const rx = 0.095 * (0.45 + 0.65 * env);
        const ry = 0.062 * (0.45 + 0.65 * env);
        const st = Math.sin(theta);
        const keelSharp = st < 0 ? st * ry * 1.28 : st * ry * 0.75;
        return [Math.cos(theta) * rx, keelSharp];
      },
    })
  );
}

function makeScapulaShield(): BufferGeometry {
  // Broad, flowing, muscular verdigris-bronze shoulder carapace hugging front of open-work ribcage
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 20,
      vSegs: 22,
      creaseDeg: 68,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const y = (u - 0.5) * 0.72;
        const sweepZ = -0.18 * (u - 0.5) + 0.08 * Math.sin(u * Math.PI);
        const rx = (0.145 + 0.065 * sinP) * Math.pow(sinP, 0.45);
        const rz = (0.285 - 0.075 * u) * Math.pow(sinP, 0.45);
        return [ct * rx + 0.045 * Math.max(0, ct), y, st * rz + sweepZ];
      },
    })
  );
}

function makePecCuirass(side: -1 | 1): BufferGeometry {
  // Predatory sculpted liquid-verdigris pectoral shield half (100% chest / 0% lateral chest carapace)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 20,
      vSegs: 22,
      creaseDeg: 70,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);

        const x = side * ((u - 0.40) * 0.44);
        const yCenter = 0.038 * u + 0.025 * Math.sin(u * Math.PI);
        const ry = (0.235 * (1 - u * 0.20) + 0.028) * Math.pow(sinP, 0.50);
        const y = yCenter + ct * ry;

        const wrapZ = -0.165 * Math.pow(u, 1.6);
        const frontDome = st >= 0 ? 0.155 * Math.pow(sinP, 0.54) * (1 - Math.abs(ct) * 0.16) : 0.068 * sinP;
        const z = wrapZ + st * frontDome;
        return [x, y, z];
      },
    })
  );
}

function makeTorsoCore(): BufferGeometry {
  // Compact dark-titanium inner torso block (sleek enough to preserve 0% open-work rib negative space,
  // yet solid enough to eliminate hollow gaps in 100% hunter form!)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 18,
      vSegs: 20,
      creaseDeg: 72,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const y = (u - 0.5) * 0.88;
        const rx = (0.16 + 0.11 * Math.pow(u, 0.8)) * Math.pow(sinP, 0.38);
        const rz = (0.14 + 0.06 * Math.sin(u * Math.PI)) * Math.pow(sinP, 0.42);
        return [ct * rx, y, st * rz];
      },
    })
  );
}

function makeAbPod(): BufferGeometry {
  // Athletic sculpted brushed-titanium abdominal muscle pod
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 12,
      vSegs: 16,
      creaseDeg: 68,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const cosP = Math.cos(phi);
        return [Math.cos(theta) * 0.095 * sinP, -cosP * 0.088, Math.sin(theta) * 0.068 * sinP];
      },
    })
  );
}

function makePelvisHaunch(): BufferGeometry {
  // Massive muscular teardrop verdigris-bronze iliac pelvic/hip shell (`11_j_velociraptor.jpg` haunch!)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 22,
      vSegs: 24,
      creaseDeg: 70,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);

        const z = (u - 0.5) * 0.86;
        const archY = 0.085 * Math.sin(u * Math.PI) - 0.055 * (1 - u);
        const rx = (0.155 + 0.075 * Math.sin(u * Math.PI)) * Math.pow(sinP, 0.44);
        const ry = (0.245 + 0.055 * (1 - u)) * Math.pow(sinP, 0.46);
        const outerCurve = ct > 0 ? ct * rx * 1.18 : ct * rx * 0.72;
        return [outerCurve, archY + st * ry, z];
      },
    })
  );
}

function makeThighQuad(): BufferGeometry {
  // Monumental muscular teardrop quadriceps / femur shell along local Y (-0.5..+0.5, +Y = hip, +Z = front)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 22,
      vSegs: 24,
      creaseDeg: 72,
      evalSurface: (u, theta) => {
        const y = (u - 0.5) * 1.0;
        const env = Math.pow(Math.sin(u * Math.PI), 0.36);
        // Thick muscular teardrop belly peaking in upper-mid thigh (u ≈ 0.64)
        const muscle = 0.62 + 0.58 * Math.sin(Math.pow(u, 0.72) * Math.PI);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const rx = 0.165 * muscle * (0.55 + 0.45 * env);
        const rzFront = 0.225 * muscle * (0.55 + 0.45 * env);
        const rzBack = 0.145 * muscle * (0.55 + 0.45 * env);
        const z = st >= 0 ? st * rzFront : st * rzBack;
        // Subtle crisp sculptural rectus-femoris front ridge
        const ridge = st > 0.65 ? 0.025 * Math.pow((st - 0.65) / 0.35, 1.5) * muscle : 0;
        return [ct * rx, y, z + ridge];
      },
    })
  );
}

function makeThighHamstring(): BufferGeometry {
  // Muscular dark brushed-titanium hamstring belly along local Y (-0.5..+0.5)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 16,
      vSegs: 18,
      creaseDeg: 68,
      evalSurface: (u, theta) => {
        const y = (u - 0.5) * 0.96;
        const muscle = 0.58 + 0.52 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.125 * muscle, y, Math.sin(theta) * 0.135 * muscle];
      },
    })
  );
}

function makeKneePatella(): BufferGeometry {
  // Sleek aerodynamic tear-drop knee patella armor crest
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 16,
      vSegs: 18,
      creaseDeg: 62,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const cosP = Math.cos(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const rx = 0.115 * sinP * (0.72 + 0.38 * (1 - u));
        const rz = (st > 0 ? 0.135 : 0.075) * sinP;
        return [ct * rx, -cosP * 0.185, st * rz + 0.025 * sinP];
      },
    })
  );
}

function makeShinGreave(): BufferGeometry {
  // Sleek tapered aerodynamic tibiotarsus / shin greave shell along local Y (-0.5..+0.5, +Y = knee, +Z = front)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 20,
      vSegs: 20,
      creaseDeg: 68,
      evalSurface: (u, theta) => {
        const y = (u - 0.5) * 1.0;
        const taper = 0.44 + 0.68 * Math.pow(u, 0.68);
        const env = Math.pow(Math.sin(u * Math.PI), 0.32);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const rx = 0.118 * taper * (0.58 + 0.42 * env);
        const rz = (st > 0 ? 0.155 : 0.115) * taper * (0.58 + 0.42 * env);
        const shinCrest = st > 0.6 ? 0.028 * Math.pow((st - 0.6) / 0.4, 1.4) * taper : 0;
        return [ct * rx, y, st * rz + shinCrest];
      },
    })
  );
}

function makeCalfTendon(): BufferGeometry {
  // Taut sculpted brushed-titanium gastrocnemius & Achilles tendon strut along local Y (-0.5..+0.5)
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, -0.50, -0.015],
        [0, -0.15, -0.032],
        [0, 0.20, -0.048],
        [0, 0.50, -0.015],
      ],
      uSegs: 16,
      vSegs: 12,
      upHint: [0, 0, 1],
      creaseDeg: 66,
      profile: (u, theta) => {
        const belly = 0.52 + 0.68 * Math.sin(Math.pow(u, 0.8) * Math.PI);
        return [Math.cos(theta) * 0.056 * belly, Math.sin(theta) * 0.068 * belly];
      },
    })
  );
}

function makeMetatarsusBeam(): BufferGeometry {
  // Sculpted digitigrade avian-theropod metatarsus cannon bone along local Y (-0.5..+0.5)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 16,
      vSegs: 18,
      creaseDeg: 66,
      evalSurface: (u, theta) => {
        const y = (u - 0.5) * 1.0;
        const flare = 0.84 + 0.32 * Math.pow(Math.abs(u - 0.45) * 2, 1.5);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        return [ct * 0.072 * flare, y, st * 0.092 * flare];
      },
    })
  );
}

function makeJointBoss(): BufferGeometry {
  // Smooth sculpted metallic ball-and-socket articulation hub (eliminates any joint gap!)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 14,
      vSegs: 16,
      creaseDeg: 74,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const cosP = Math.cos(phi);
        return [Math.cos(theta) * 0.115 * sinP, -cosP * 0.115, Math.sin(theta) * 0.115 * sinP];
      },
    })
  );
}

function makeFootToeLoad(): BufferGeometry {
  // Grounded weight-bearing outer raptor toe phalanx + flat plantar pad bottoming at EXACT local y = 0.000!
  // Extends forward along +Z from 0.00 (ball of foot) to +0.50 (toe tip).
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 18,
      vSegs: 16,
      creaseDeg: 62,
      evalSurface: (u, theta) => {
        const z = u * 0.50;
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const env = Math.pow(Math.sin(Math.max(0.03, Math.min(0.97, u)) * Math.PI), 0.36);
        const rx = (0.056 * (1 - u * 0.42) + 0.008) * env;
        const archH = (0.096 * (1 - u * 0.48) + 0.016) * env;
        // Flat plantar bottom clamped strictly to y >= 0.000 so minY = 0.000!
        const y = st >= 0 ? 0.018 + st * archH : Math.max(0.0, 0.018 + st * 0.018);
        return [ct * rx, y, z];
      },
    })
  );
}

function makeFootSprintBootFlat(): BufferGeometry {
  // 100% Lead Explosive Lunge Talon-Boot with exact flat sole at local y = 0.000!
  // Extends from heel (z = -0.18) to aerodynamic talon prow (z = +0.52).
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 22,
      vSegs: 20,
      creaseDeg: 64,
      evalSurface: (u, theta) => {
        const z = -0.18 + u * 0.70;
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const env = Math.pow(Math.sin(Math.max(0.02, Math.min(0.98, u)) * Math.PI), 0.32);
        const rx = (0.142 * (1 - Math.abs(u - 0.38) * 0.65) + 0.016) * env;
        const height = (0.275 * (1 - u * 0.68) + 0.042) * env;
        const y = st >= 0 ? 0.022 + st * height : Math.max(0.0, 0.022 + st * 0.022);
        return [ct * rx, y, z];
      },
    })
  );
}

function makeFootSprintBootPush(): BufferGeometry {
  // 100% Rear Explosive Push-Off Talon-Boot with toe-ball grounded at EXACT local y = 0.000
  // and sculpted armored heel lifted dynamically backward (+Y, -Z)!
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 22,
      vSegs: 20,
      creaseDeg: 64,
      evalSurface: (u, theta) => {
        // u=0 -> lifted heel (-0.28, y≈0.26); u=0.68..1.0 -> planted forefoot/toe-ball at y=0.000!
        const z = -0.28 + u * 0.64;
        const heelLift = Math.pow(Math.max(0, 0.72 - u) / 0.72, 1.55) * 0.25;
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const env = Math.pow(Math.sin(Math.max(0.02, Math.min(0.98, u)) * Math.PI), 0.32);
        const rx = (0.132 * (1 - Math.abs(u - 0.45) * 0.58) + 0.015) * env;
        const height = (0.215 * (1 - u * 0.52) + 0.036) * env;
        const baseSole = heelLift;
        const y = st >= 0 ? baseSole + 0.020 + st * height : Math.max(0.0, baseSole + 0.020 + st * 0.020);
        return [ct * rx, y, z];
      },
    })
  );
}

function makeSickleClawHero(): BufferGeometry {
  // THE CROWN JEWEL WEAPON of `j_velociraptor` (`11_j_velociraptor.jpg`):
  // Monumental gleaming `futuristLiquidChrome` hyper-curved double-beveled crescent killing sickle!
  // Root at [0, 0, 0], sweeps upward-and-forward in a dramatic C-crescent scythe arc!
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, 0.0, 0.0],
        [0, 0.14, 0.18],
        [0, 0.26, 0.38],
        [0, 0.18, 0.54],
        [0, -0.06, 0.58],
        [0, -0.26, 0.46],
      ],
      uSegs: 32,
      vSegs: 14,
      upHint: [1, 0, 0],
      creaseDeg: 48,
      profile: (u, theta) => {
        // Thick muscular bone-anchor root tapering smoothly into a razor-sharp crescent scythe blade!
        const taper = 1 - Math.pow(u, 1.18) * 0.94;
        const spineHalfW = Math.max(0.0025, 0.036 * taper);
        const bladeHalfH = Math.max(0.0035, 0.088 * (0.92 + 0.25 * Math.sin(u * Math.PI)) * taper);
        const c = Math.cos(theta); // blade chord (dorsal spine to razor inner edge)
        const s = Math.sin(theta); // lateral thickness
        // Asymmetric hollow-ground scythe cross-section: rounded spine (+c), razor inner edge (-c)
        const thickMod = c < 0 ? 0.55 : 1.05;
        return [c * bladeHalfH, s * spineHalfW * thickMod];
      },
    })
  );
}

function makeTalonClaw(): BufferGeometry {
  // Sharp curved gleaming `futuristLiquidChrome` raptor hand/toe talon (root at [0,0,0], curves +Z and -Y)
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, 0.0, 0.0],
        [0, 0.02, 0.09],
        [0, -0.05, 0.18],
        [0, -0.17, 0.20],
      ],
      uSegs: 16,
      vSegs: 10,
      upHint: [1, 0, 0],
      creaseDeg: 50,
      profile: (u, theta) => {
        const t = 1 - Math.pow(u, 1.15) * 0.92;
        return [Math.cos(theta) * Math.max(0.002, 0.032 * t), Math.sin(theta) * Math.max(0.0018, 0.018 * t)];
      },
    })
  );
}

function makeArmDeltoid(): BufferGeometry {
  // Sculpted streamlined shoulder/deltoid armor cap
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 18,
      vSegs: 20,
      creaseDeg: 70,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const cosP = Math.cos(phi);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const y = -cosP * 0.22;
        const cap = 0.55 + 0.55 * Math.pow(u, 0.7);
        const rx = 0.145 * sinP * cap;
        const rz = 0.165 * sinP * cap;
        return [ct * rx + 0.035 * Math.max(0, ct), y, st * rz];
      },
    })
  );
}

function makeArmUpper(): BufferGeometry {
  // Muscular sculpted upper arm (humerus) along local Y (-0.5..+0.5)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 16,
      vSegs: 18,
      creaseDeg: 70,
      evalSurface: (u, theta) => {
        const y = (u - 0.5) * 1.0;
        const belly = 0.66 + 0.44 * Math.sin(u * Math.PI);
        return [Math.cos(theta) * 0.095 * belly, y, Math.sin(theta) * 0.115 * belly];
      },
    })
  );
}

function makeArmForearm(): BufferGeometry {
  // Sleek aerodynamic tapered forearm gauntlet along local Y (-0.5..+0.5, +Y = wrist, -Y = elbow)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 16,
      vSegs: 18,
      creaseDeg: 68,
      evalSurface: (u, theta) => {
        const y = (u - 0.5) * 1.0;
        // Thick muscular forearm near elbow (u=0.25), sleek taper toward wrist (u=1.0)
        const taper = 0.62 + 0.54 * Math.sin(Math.pow(1 - u, 0.72) * Math.PI);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const aeroFin = st < -0.5 ? 0.032 * Math.pow((-st - 0.5) * 2, 1.4) * taper : 0;
        return [ct * 0.082 * taper, y, st * 0.096 * taper - aeroFin];
      },
    })
  );
}

function makeHandPalm(): BufferGeometry {
  // Articulated predatory metallic palm/metacarpal hub
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 12,
      vSegs: 14,
      creaseDeg: 66,
      evalSurface: (u, theta) => {
        const phi = u * Math.PI;
        const sinP = Math.sin(phi);
        const cosP = Math.cos(phi);
        return [Math.cos(theta) * 0.068 * sinP, -cosP * 0.115, Math.sin(theta) * 0.052 * sinP];
      },
    })
  );
}

function makeFingerSeg(): BufferGeometry {
  // Curved predatory articulated raptor finger phalanx (root at [0,0,0], curves down -Y and forward +Z)
  return ensureOutwardWinding(
    sweepOrganicCurve({
      points: [
        [0, 0.0, 0.0],
        [0, -0.10, 0.04],
        [0, -0.22, 0.02],
        [0, -0.32, -0.05],
      ],
      uSegs: 12,
      vSegs: 10,
      upHint: [1, 0, 0],
      creaseDeg: 64,
      profile: (u, theta) => {
        const r = 0.022 * (1 - u * 0.48);
        return [Math.cos(theta) * r * 1.1, Math.sin(theta) * r * 0.9];
      },
    })
  );
}

function makeTailChevron(): BufferGeometry {
  // Overlapping aerodynamic counterbalance tail armor chevron along local Z (-0.5..+0.5)
  return ensureOutwardWinding(
    sculptedBodyShell({
      uSegs: 16,
      vSegs: 18,
      creaseDeg: 62,
      evalSurface: (u, theta) => {
        const z = (u - 0.5) * 1.0;
        const taper = 0.68 + 0.42 * (1 - u);
        const env = Math.pow(Math.sin(Math.max(0.03, Math.min(0.97, u)) * Math.PI), 0.32);
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const rx = 0.135 * taper * (0.58 + 0.42 * env);
        const ry = 0.155 * taper * (0.58 + 0.42 * env);
        const dorsalKeel = st > 0.6 ? 0.045 * Math.pow((st - 0.6) / 0.4, 1.5) * taper : 0;
        return [ct * rx, st * ry + dorsalKeel, z];
      },
    })
  );
}

function makeTailTipBlade(): BufferGeometry {
  // Swept razor-sharp counterbalance tail tip spearhead extending toward -Z
  return buildSculptWindBlade({
    points: [
      [0, 0.0, 0.0],
      [0, 0.03, -0.34],
      [0, -0.02, -0.72],
      [0, -0.14, -1.12],
    ],
    rootWidth: 0.14,
    midWidth: 0.18,
    tipWidth: 0.008,
    rootThick: 0.078,
    midThick: 0.038,
    twistStartRad: Math.PI * 0.5,
    twistEndRad: Math.PI * 0.5,
    uSegs: 24,
  });
}

// --- 5 BESPOKE WIDE SCULPTURAL FUTURIST WIND-BLADE RIBBONS (Root at [0,0,0], sweeping -Z!) ---

function makeRibbonDorsalSweep(): BufferGeometry {
  // Hero upper shoulder-to-tail soaring sculptural bronze wind-blade (`11_j_velociraptor.jpg` top arc!)
  return buildSculptWindBlade({
    points: [
      [0.0, 0.0, 0.0],
      [0.14, 0.24, -0.62],
      [0.24, 0.46, -1.36],
      [0.18, 0.68, -2.14],
      [0.06, 0.88, -2.86],
    ],
    rootWidth: 0.16,
    midWidth: 0.30,
    tipWidth: 0.010,
    rootThick: 0.042,
    midThick: 0.030,
    twistStartRad: 0.38,
    twistEndRad: 1.18,
    uSegs: 36,
  });
}

function makeRibbonFlankWave(): BufferGeometry {
  // Monumental S-undulating lateral flank wind-blade weaving dynamically backward past the tail!
  return buildSculptWindBlade({
    points: [
      [0.0, 0.0, 0.0],
      [0.22, 0.12, -0.72],
      [0.36, -0.06, -1.55],
      [0.28, 0.18, -2.42],
      [0.14, 0.42, -3.22],
    ],
    rootWidth: 0.18,
    midWidth: 0.32,
    tipWidth: 0.010,
    rootThick: 0.044,
    midThick: 0.032,
    twistStartRad: 0.62,
    twistEndRad: -0.42,
    uSegs: 38,
  });
}

function makeRibbonHipScythe(): BufferGeometry {
  // Bold sweeping pelvic-haunch wind-blade flaring outward & upward like an Italian Futurist wing-scythe!
  return buildSculptWindBlade({
    points: [
      [0.0, 0.0, 0.0],
      [0.24, -0.06, -0.58],
      [0.42, 0.06, -1.28],
      [0.38, 0.34, -2.02],
      [0.22, 0.62, -2.68],
    ],
    rootWidth: 0.20,
    midWidth: 0.28,
    tipWidth: 0.008,
    rootThick: 0.040,
    midThick: 0.028,
    twistStartRad: 0.95,
    twistEndRad: 0.24,
    uSegs: 34,
  });
}

function makeRibbonLowerCurl(): BufferGeometry {
  // Dramatic lower thigh-wake blade sweeping downward and curling gracefully back up under the tail!
  return buildSculptWindBlade({
    points: [
      [0.0, 0.0, 0.0],
      [0.18, -0.22, -0.54],
      [0.30, -0.30, -1.18],
      [0.24, -0.14, -1.82],
      [0.10, 0.12, -2.38],
    ],
    rootWidth: 0.16,
    midWidth: 0.26,
    tipWidth: 0.008,
    rootThick: 0.036,
    midThick: 0.026,
    twistStartRad: 0.80,
    twistEndRad: -0.35,
    uSegs: 34,
  });
}

function makeRibbonChromeEdge(): BufferGeometry {
  // Sleek gleaming mirror-chrome companion razor-blade slicing through the bronze wind-wake!
  return buildSculptWindBlade({
    points: [
      [0.0, 0.0, 0.0],
      [0.16, 0.16, -0.56],
      [0.26, 0.30, -1.24],
      [0.20, 0.50, -1.96],
      [0.08, 0.72, -2.56],
    ],
    rootWidth: 0.11,
    midWidth: 0.19,
    tipWidth: 0.006,
    rootThick: 0.026,
    midThick: 0.018,
    twistStartRad: 0.52,
    twistEndRad: 1.28,
    uSegs: 32,
  });
}

export const FUTURIST_RAPTOR_GEO_FACTORIES: Record<FuturistRaptorGeoKind, () => BufferGeometry> = {
  frap_skull_cranium: makeSkullCranium,
  frap_skull_jaw: makeSkullJaw,
  frap_skull_eye_socket: makeSkullEyeSocket,
  frap_skull_tooth_row: makeSkullToothRow,
  frap_helm_shell: makeHelmShell,
  frap_helm_cheek_recess: makeHelmCheekRecess,
  frap_helm_crest_fin: makeHelmCrestFin,
  frap_neck_mantle: makeNeckMantle,
  frap_neck_sinew: makeNeckSinew,
  frap_spine_saddle: makeSpineSaddle,
  frap_spine_vertebra: makeSpineVertebra,
  frap_rib_arch_l: () => makeRibArch(-1),
  frap_rib_arch_r: () => makeRibArch(1),
  frap_sternum_keel: makeSternumKeel,
  frap_scapula_shield: makeScapulaShield,
  frap_pec_cuirass_l: () => makePecCuirass(-1),
  frap_pec_cuirass_r: () => makePecCuirass(1),
  frap_torso_core: makeTorsoCore,
  frap_ab_pod: makeAbPod,
  frap_pelvis_haunch: makePelvisHaunch,
  frap_thigh_quad: makeThighQuad,
  frap_thigh_hamstring: makeThighHamstring,
  frap_knee_patella: makeKneePatella,
  frap_shin_greave: makeShinGreave,
  frap_calf_tendon: makeCalfTendon,
  frap_metatarsus_beam: makeMetatarsusBeam,
  frap_joint_boss: makeJointBoss,
  frap_foot_toe_load: makeFootToeLoad,
  frap_foot_sprint_boot_flat: makeFootSprintBootFlat,
  frap_foot_sprint_boot_push: makeFootSprintBootPush,
  frap_sickle_claw_hero: makeSickleClawHero,
  frap_talon_claw: makeTalonClaw,
  frap_arm_deltoid: makeArmDeltoid,
  frap_arm_upper: makeArmUpper,
  frap_arm_forearm: makeArmForearm,
  frap_hand_palm: makeHandPalm,
  frap_finger_seg: makeFingerSeg,
  frap_tail_chevron: makeTailChevron,
  frap_tail_tip_blade: makeTailTipBlade,
  frap_ribbon_dorsal_sweep: makeRibbonDorsalSweep,
  frap_ribbon_flank_wave: makeRibbonFlankWave,
  frap_ribbon_hip_scythe: makeRibbonHipScythe,
  frap_ribbon_lower_curl: makeRibbonLowerCurl,
  frap_ribbon_chrome_edge: makeRibbonChromeEdge,
};

export function createFuturistRaptorGeometries(): Record<FuturistRaptorGeoKind, BufferGeometry> {
  const out = {} as Record<FuturistRaptorGeoKind, BufferGeometry>;
  for (const key of FUTURIST_RAPTOR_GEO_KINDS) {
    out[key] = FUTURIST_RAPTOR_GEO_FACTORIES[key]();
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

function buildZFrame(pA: V, pB: V, upHint: V): LimbFrame {
  // Frame whose +Z points from pA to pB (ideal for horizontal spine & tail segments!)
  const a = new Vector3(pA[0], pA[1], pA[2]);
  const b = new Vector3(pB[0], pB[1], pB[2]);
  const diff = new Vector3().subVectors(b, a);
  const len = Math.max(1e-4, diff.length());
  const zAxis = diff.clone().divideScalar(len);
  const hint = new Vector3(upHint[0], upHint[1], upHint[2]);
  const yAxis = hint.clone().addScaledVector(zAxis, -hint.dot(zAxis));
  if (yAxis.lengthSq() < 1e-6) yAxis.set(0, 1, 0);
  yAxis.normalize();
  const xAxis = new Vector3().crossVectors(yAxis, zAxis).normalize();
  yAxis.crossVectors(zAxis, xAxis).normalize();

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
// 4. FULL CONSERVED SCULPTURE BLUEPRINT (~280 BESPOKE SCULPTURAL PARTS)
// ============================================================================

interface SculptPartInput {
  name: string;
  group: SignatureGroupId;
  isExteriorArmor: boolean;
  geoKind: FuturistRaptorGeoKind;
  matKey: FuturistRaptorMat;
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

export function buildFuturistVelociraptorBlueprints(): FullForgePartBlueprint[] {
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

  // --- 100% HUNTER FRAMES (Explosive ~34 deg Forward-Leaning Sprint Pose!) ---
  const P = FUTURIST_RAPTOR_PIVOTS;
  const torso100 = buildLimbFrame(P.pelvisPivot, P.neckBase, [0.08, -0.52, 0.85]);
  const neck100 = buildLimbFrame(P.neckBase, P.headCenter, [0.0, -0.36, 0.93]);

  const thighR100 = buildLimbFrame(P.kneeR, P.hipR, [0.14, 0.62, 0.78]);
  const shinR100 = buildLimbFrame(P.ankleR, P.kneeR, [0.10, -0.44, 0.89]);
  const thighL100 = buildLimbFrame(P.kneeL, P.hipL, [-0.12, -0.42, 0.90]);
  const shinL100 = buildLimbFrame(P.ankleL, P.kneeL, [-0.10, -0.60, 0.80]);

  const upperArmL100 = buildLimbFrame(P.elbowL, P.shoulderL, [-0.30, 0.36, 0.88]);
  const forearmL100 = buildLimbFrame(P.elbowL, P.wristL, [-0.46, 0.64, -0.58]);
  const upperArmR100 = buildLimbFrame(P.elbowR, P.shoulderR, [0.40, 0.84, 0.34]);
  const forearmR100 = buildLimbFrame(P.elbowR, P.wristR, [0.56, 0.62, -0.54]);

  const chestPitch100 = 0.56;
  const chestYaw100 = 0.08;
  const chestRoll100 = -0.04;

  // --- 0% RAPTOR ANATOMICAL SKELETON (`11_j_velociraptor.jpg` Single-Foot Sprint!) ---
  const rSkullPos: V = [0.0, 2.74, 2.34];
  const rSkullRot: V = [0.05, 0.0, 0.0];

  // S-curved muscular neck path (from chest front up to occiput)
  const rNeckCurve = new CatmullRomCurve3([
    new Vector3(0.0, 2.24, 0.98),
    new Vector3(0.0, 2.22, 1.38),
    new Vector3(0.0, 2.46, 1.72),
    new Vector3(0.0, 2.70, 2.02),
  ]);

  // Horizontal arched predatory dorsal spine (from shoulders to tail base)
  const rSpineCurve = new CatmullRomCurve3([
    new Vector3(0.0, 2.34, 0.92),
    new Vector3(0.0, 2.48, 0.34),
    new Vector3(0.0, 2.46, -0.26),
    new Vector3(0.0, 2.28, -0.88),
  ]);

  // Long graceful horizontal counterbalance tail curve (balanced museum gallery 2.2:1 ratio!)
  const rTailCurve = new CatmullRomCurve3([
    new Vector3(0.0, 2.26, -0.92),
    new Vector3(0.0, 2.36, -1.52),
    new Vector3(0.0, 2.44, -2.14),
    new Vector3(0.0, 2.40, -2.72),
    new Vector3(0.0, 2.26, -3.22),
  ]);

  // 0% Hind Legs: Right (+X) = GROUNDED single-foot push-off (minY = 0.000); Left (-X) = HIGH LIFTED mid-air sprint stride!
  const rHipR: V = [0.46, 2.18, -0.54];
  const rKneeR: V = [0.48, 1.38, -0.06];
  const rAnkleR: V = [0.48, 0.72, -0.82];
  const rMetaR: V = [0.48, 0.14, -0.66];

  const rHipL: V = [-0.46, 2.18, -0.44];
  const rKneeL: V = [-0.46, 1.66, 0.30];
  const rAnkleL: V = [-0.46, 1.16, -0.42];
  const rMetaL: V = [-0.46, 0.78, 0.08];

  const rThighR0 = buildLimbFrame(rKneeR, rHipR, [0.12, 0.50, 0.85]);
  const rShinR0 = buildLimbFrame(rAnkleR, rKneeR, [0.06, -0.65, 0.76]);
  const rMetaFrameR0 = buildLimbFrame(rMetaR, rAnkleR, [0.04, 0.24, 0.96]);

  const rThighL0 = buildLimbFrame(rKneeL, rHipL, [-0.10, 0.72, 0.68]);
  const rShinL0 = buildLimbFrame(rAnkleL, rKneeL, [-0.06, -0.68, 0.72]);
  const rMetaFrameL0 = buildLimbFrame(rMetaL, rAnkleL, [-0.04, 0.68, 0.72]);

  // 0% Predatory Forelimbs (staggered sprint reach under chest)
  const rShR: V = [0.50, 2.06, 0.94];
  const rElR: V = [0.52, 1.54, 0.58];
  const rWrR: V = [0.46, 1.24, 1.12];

  const rShL: V = [-0.50, 2.08, 1.00];
  const rElL: V = [-0.52, 1.58, 0.66];
  const rWrL: V = [-0.44, 1.30, 1.22];

  const rUpperArmR0 = buildLimbFrame(rElR, rShR, [0.18, -0.58, 0.79]);
  const rForearmR0 = buildLimbFrame(rElR, rWrR, [0.16, 0.82, 0.54]);
  const rUpperArmL0 = buildLimbFrame(rElL, rShL, [-0.18, -0.58, 0.79]);
  const rForearmL0 = buildLimbFrame(rElL, rWrL, [-0.16, 0.82, 0.54]);

  // ==========================================================================
  // GROUP 1 (`windshield_matrix`) — STREAMLINED RAPTOR SKULL, JAW, TEETH,
  // S-CURVED FLUTED NECK & 100% PREDATORY PECTORAL CUIRASS
  // ==========================================================================

  // 1A. Hero Streamlined Velociraptor Upper Cranium & Lower Jaw (0%: iconic skull -> 100%: chest prow!)
  add({
    name: 'FuturistRaptor_SkullCranium',
    group: 'windshield_matrix',
    isExteriorArmor: true,
    geoKind: 'frap_skull_cranium',
    matKey: 'futuristVerdigrisBronze',
    baseScale: [1.14, 1.16, 1.18],
    truckPos: rSkullPos,
    truckRot: rSkullRot,
    mechaPos: limbPoint(torso100, 0.0, 0.24, 0.16),
    mechaRot: [chestPitch100 + 1.18, chestYaw100, chestRoll100],
    window: [0.22, 0.84],
    hingeArc: [0.0, 0.18, 0.16],
    limbBinding: 'torso',
  });

  add({
    name: 'FuturistRaptor_SkullLowerJaw',
    group: 'windshield_matrix',
    isExteriorArmor: true,
    geoKind: 'frap_skull_jaw',
    matKey: 'futuristVerdigrisBronze',
    baseScale: [1.10, 1.12, 1.14],
    truckPos: [rSkullPos[0], rSkullPos[1] - 0.04, rSkullPos[2] - 0.02],
    truckRot: [rSkullRot[0] + 0.12, 0.0, 0.0],
    mechaPos: limbPoint(torso100, 0.0, -0.04, 0.18),
    mechaRot: [chestPitch100 + 1.32, chestYaw100, chestRoll100],
    window: [0.22, 0.84],
    hingeArc: [0.0, 0.14, 0.16],
    limbBinding: 'torso',
  });

  // Recessed dark brushed-titanium orbital eye sockets (ZERO neon glow!) & gleaming chrome teeth!
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    add({
      name: `FuturistRaptor_SkullOrbit_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'frap_skull_eye_socket',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.18, 1.18, 1.18],
      truckPos: [side * 0.165, rSkullPos[1] + 0.072, rSkullPos[2] - 0.02],
      truckRot: [0.04, side * 0.14, 0.0],
      mechaPos: limbPoint(torso100, side * 0.14, 0.22, 0.15),
      mechaRot: [chestPitch100, chestYaw100, 0],
      window: [0.24, 0.84],
      hingeArc: [side * 0.08, 0.14, 0.12],
      limbBinding: 'torso',
    });

    add({
      name: `FuturistRaptor_UpperTeeth_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'frap_skull_tooth_row',
      matKey: 'futuristLiquidChrome',
      baseScale: [side < 0 ? -1.14 : 1.14, 1.14, 1.16],
      truckPos: [0.0, rSkullPos[1] - 0.075, rSkullPos[2] + 0.02],
      truckRot: rSkullRot,
      mechaPos: limbPoint(torso100, side * 0.04, 0.18, 0.14),
      mechaRot: [chestPitch100 + 1.24, chestYaw100, 0],
      window: [0.24, 0.86],
      hingeArc: [side * 0.06, 0.12, 0.14],
      limbBinding: 'torso',
    });

    add({
      name: `FuturistRaptor_LowerTeeth_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'frap_skull_tooth_row',
      matKey: 'futuristLiquidChrome',
      baseScale: [side < 0 ? -0.96 : 0.96, -0.92, 1.04],
      truckPos: [0.0, rSkullPos[1] - 0.155, rSkullPos[2] + 0.04],
      truckRot: [rSkullRot[0] + 0.12, 0.0, 0.0],
      mechaPos: limbPoint(torso100, side * 0.03, 0.02, 0.15),
      mechaRot: [chestPitch100 + 1.32, chestYaw100, 0],
      window: [0.24, 0.86],
      hingeArc: [side * 0.06, 0.10, 0.14],
      limbBinding: 'torso',
    });
  }

  // 1B. Sculpted S-Curved Muscular Neck Mantle (6 dorsal bronze plates + 12 fluted titanium throat sinews!)
  for (let n = 0; n < 6; n++) {
    const u0 = n / 6;
    const u1 = (n + 1) / 6;
    const pA = rNeckCurve.getPointAt(u0);
    const pB = rNeckCurve.getPointAt(u1);
    const nf0 = buildLimbFrame([pA.x, pA.y, pA.z], [pB.x, pB.y, pB.z], [0, 1, 0]);
    const uMid = (u0 + u1) * 0.5;
    const scaleW = 1.18 - uMid * 0.28;

    add({
      name: `FuturistRaptor_NeckMantle_${n}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'frap_neck_mantle',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [scaleW, nf0.len * 1.18, scaleW * 1.05],
      truckPos: limbPoint(nf0, 0, 0, 0.045),
      truckRot: nf0.rot,
      // 100%: Forms sculpted upper trapezius & dorsal collar mantle bridging chest into hunter helm!
      mechaPos: limbPoint(torso100, 0, 0.30 + uMid * 0.20, -0.06 - uMid * 0.05),
      mechaRot: combineFrameRot(torso100, [0.16 - uMid * 0.18, 0, 0]),
      window: [0.20 + uMid * 0.08, 0.82 + uMid * 0.08],
      hingeArc: [0, 0.16, 0.10],
      limbBinding: 'torso',
    });

    // Fluted brushed-titanium cervical throat sinews (signature open-work ribbed neck of 11_j_velociraptor.jpg!)
    for (const side of [-1, 1] as const) {
      const sTag = side < 0 ? 'L' : 'R';
      add({
        name: `FuturistRaptor_NeckSinew_${n}_${sTag}`,
        group: 'windshield_matrix',
        isExteriorArmor: true,
        geoKind: 'frap_neck_sinew',
        matKey: n % 3 === 1 ? 'futuristVerdigrisBronze' : 'futuristBrushedTitanium',
        baseScale: [1.18, nf0.len * 1.32, 1.18],
        truckPos: limbPoint(nf0, side * (0.105 - uMid * 0.02), 0, -0.075 - (n % 2) * 0.025),
        truckRot: nf0.rot,
        // 100%: Taut multi-strand hunter neck tendons supporting the visorless aerodynamic helm!
        mechaPos: limbPoint(neck100, side * (0.06 + (n % 3) * 0.028), -0.04, -0.05 + (n % 2) * 0.09),
        mechaRot: neck100.rot,
        window: [0.24 + uMid * 0.08, 0.86 + uMid * 0.06],
        hingeArc: [side * 0.08, 0.14, 0.10],
        limbBinding: 'torso',
      });
    }
  }

  // 1C. Broad Sculpted Verdigris-Bronze Scapulae (0% shoulder carapace) & Pectoral Cuirass (100% chest!)
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';

    // Broad curved scapula shoulder carapace hugging the front of the open-work ribcage
    add({
      name: `FuturistRaptor_ScapulaShield_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: 'frap_scapula_shield',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [side < 0 ? -1.16 : 1.16, 1.18, 1.24],
      truckPos: [side * 0.36, 2.22, 0.80],
      truckRot: [0.34, side * 0.18, side * -0.22],
      mechaPos: limbPoint(torso100, side * 0.28, 0.24, -0.14),
      mechaRot: combineFrameRot(torso100, [0.12, side * 0.32, side * -0.18]),
      window: [0.16, 0.78],
      hingeArc: [side * 0.16, 0.16, -0.10],
      limbBinding: 'torso',
    });

    // Sculpted predatory pectoral cuirass half (0%: sleek anterior chest breastplate -> 100%: heroic chest!)
    add({
      name: `FuturistRaptor_PecCuirass_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: side < 0 ? 'frap_pec_cuirass_l' : 'frap_pec_cuirass_r',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [1.34, 1.36, 1.32],
      truckPos: [side * 0.22, 1.94, 0.96],
      truckRot: [0.92, side * -0.34, side * 0.18],
      mechaPos: limbPoint(torso100, side * 0.21, 0.22, 0.18),
      mechaRot: [chestPitch100 + 0.04, chestYaw100 - side * 0.16, chestRoll100 + side * 0.06],
      window: [0.16, 0.78],
      hingeArc: [side * 0.16, 0.18, 0.16],
      limbBinding: 'torso',
    });

    // Sleek lateral chest-rib fairing bridging chest to scapula
    add({
      name: `FuturistRaptor_PecFlank_${sTag}`,
      group: 'windshield_matrix',
      isExteriorArmor: true,
      geoKind: side < 0 ? 'frap_pec_cuirass_l' : 'frap_pec_cuirass_r',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [1.04, 0.88, 0.96],
      truckPos: [side * 0.32, 1.78, 0.84],
      truckRot: [1.04, side * -0.58, side * 0.24],
      mechaPos: limbPoint(torso100, side * 0.20, 0.06, 0.14),
      mechaRot: [chestPitch100 + 0.18, chestYaw100 - side * 0.22, chestRoll100 + side * 0.10],
      window: [0.18, 0.80],
      hingeArc: [side * 0.14, 0.14, 0.14],
      limbBinding: 'torso',
    });
  }

  // ==========================================================================
  // GROUP 2 (`grille_abdomen`) — HORIZONTAL ARCHED SPINE, ICONIC OPEN-WORK
  // SCULPTURAL RIBCAGE, STERNUM KEEL, PELVIC HAUNCHES & COUNTERBALANCE TAIL
  // ==========================================================================

  // 2A. Horizontal Arched Dorsal Spine (8 overlapping bronze dorsal saddles + 8 titanium vertebrae)
  for (let s = 0; s < 8; s++) {
    const u0 = s / 8;
    const u1 = (s + 1) / 8;
    const pA = rSpineCurve.getPointAt(u0);
    const pB = rSpineCurve.getPointAt(u1);
    const sf0 = buildZFrame([pB.x, pB.y, pB.z], [pA.x, pA.y, pA.z], [0, 1, 0]);
    const uMid = (u0 + u1) * 0.5;
    const archScale = 0.96 + 0.26 * Math.sin(uMid * Math.PI);

    add({
      name: `FuturistRaptor_SpineSaddle_${s}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'frap_spine_saddle',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [archScale, archScale, 1.05],
      truckPos: [sf0.origin.x, sf0.origin.y + 0.05, sf0.origin.z],
      truckRot: sf0.rot,
      mechaPos: limbPoint(torso100, 0, 0.42 - uMid * 0.82, -0.18 - Math.sin(uMid * Math.PI) * 0.04),
      mechaRot: combineFrameRot(torso100, [Math.PI * 0.52, 0, 0]),
      window: [0.14 + uMid * 0.06, 0.74 + uMid * 0.06],
      hingeArc: [0, 0.14, -0.10],
      limbBinding: 'torso',
    });

    add({
      name: `FuturistRaptor_SpineVert_${s}`,
      group: 'grille_abdomen',
      isExteriorArmor: false,
      geoKind: 'frap_spine_vertebra',
      matKey: 'futuristBrushedTitanium',
      baseScale: [0.92, 0.92, 1.04],
      truckPos: [sf0.origin.x, sf0.origin.y - 0.07, sf0.origin.z],
      truckRot: sf0.rot,
      mechaPos: limbPoint(torso100, 0, 0.40 - uMid * 0.80, -0.10),
      mechaRot: combineFrameRot(torso100, [Math.PI * 0.5, 0, 0]),
      window: [0.12 + uMid * 0.06, 0.72 + uMid * 0.06],
      hingeArc: [0, 0.12, -0.06],
      limbBinding: 'torso',
    });
  }

  // 2B. ICONIC OPEN-WORK SCULPTURAL RIBCAGE (`11_j_velociraptor.jpg` signature negative-space ribs!)
  // 9 pairs of bold gracefully curved ribs arcing from dorsal spine down to the sleek ventral keel!
  for (let r = 0; r < 9; r++) {
    const u = r / 8; // 0 = front rib (behind shoulder), 1 = rear rib (ahead of pelvis)
    const spPt = rSpineCurve.getPointAt(0.14 + u * 0.64);
    const ribArchScale = 0.86 + 0.34 * Math.sin(Math.pow(u, 0.78) * Math.PI);
    const isBronzeRib = r % 3 === 0;

    for (const side of [-1, 1] as const) {
      const sTag = side < 0 ? 'L' : 'R';
      add({
        name: `FuturistRaptor_OpenRib_${r}_${sTag}`,
        group: 'grille_abdomen',
        isExteriorArmor: true,
        geoKind: side < 0 ? 'frap_rib_arch_l' : 'frap_rib_arch_r',
        matKey: isBronzeRib ? 'futuristVerdigrisBronze' : 'futuristBrushedTitanium',
        baseScale: [ribArchScale * 1.08, ribArchScale * 1.18, 1.02],
        truckPos: [0.0, spPt.y - 0.40 * ribArchScale, spPt.z],
        truckRot: [0.14 - u * 0.16, 0.0, 0.0],
        // 100%: Compacts cleanly into sculpted athletic ribbed flanks wrapping the hunter's waist!
        mechaPos: limbPoint(torso100, 0.0, 0.18 - u * 0.52, 0.02),
        mechaRot: combineFrameRot(torso100, [Math.PI * 0.52, 0.0, 0.0]),
        window: [0.16 + u * 0.05, 0.78 + u * 0.05],
        hingeArc: [side * 0.12, 0.12, 0.06],
        limbBinding: 'torso',
      });
    }
  }

  // Ventral Sternum / Gastralia Keel uniting the bottom of the open-work ribcage
  add({
    name: 'FuturistRaptor_SternumKeel',
    group: 'grille_abdomen',
    isExteriorArmor: true,
    geoKind: 'frap_sternum_keel',
    matKey: 'futuristVerdigrisBronze',
    baseScale: [1.14, 1.12, 1.16],
    truckPos: [0.0, 1.66, 0.24],
    truckRot: [0.08, 0.0, 0.0],
    mechaPos: limbPoint(torso100, 0.0, -0.14, 0.16),
    mechaRot: combineFrameRot(torso100, [Math.PI * 0.52, 0.0, 0.0]),
    window: [0.16, 0.78],
    hingeArc: [0.0, 0.14, 0.12],
    limbBinding: 'torso',
  });

  // Compact inner titanium torso core (tucked sleekly inside rear upper chest in 0% so ribs stay OPEN-WORK,
  // seals 100% hunter torso solid with ZERO hollow holes!)
  add({
    name: 'FuturistRaptor_InnerTorsoCore',
    group: 'grille_abdomen',
    isExteriorArmor: false,
    geoKind: 'frap_torso_core',
    matKey: 'futuristBrushedTitanium',
    baseScale: [0.96, 1.06, 0.92],
    truckPos: [0.0, 2.12, 0.64],
    truckRot: [Math.PI * 0.44, 0.0, 0.0],
    mechaPos: limbPoint(torso100, 0.0, 0.04, 0.0),
    mechaRot: torso100.rot,
    window: [0.12, 0.72],
    hingeArc: [0.0, 0.14, 0.04],
    limbBinding: 'torso',
  });

  // Sculpted athletic 6-pack abdominal pods (0%: ventral gastralia armor under keel -> 100%: hunter abs!)
  for (let row = 0; row < 3; row++) {
    const u = row / 2;
    for (const side of [-1, 1] as const) {
      const sTag = side < 0 ? 'L' : 'R';
      add({
        name: `FuturistRaptor_AbPod_${row}_${sTag}`,
        group: 'grille_abdomen',
        isExteriorArmor: true,
        geoKind: 'frap_ab_pod',
        matKey: row === 0 ? 'futuristVerdigrisBronze' : 'futuristBrushedTitanium',
        baseScale: [1.14 - u * 0.08, 1.16, 1.14],
        truckPos: [side * 0.085, 1.62 - u * 0.02, 0.44 - u * 0.52],
        truckRot: [Math.PI * 0.48, 0.0, 0.0],
        mechaPos: limbPoint(torso100, side * (0.088 - u * 0.012), -0.04 - u * 0.17, 0.165 - u * 0.014),
        mechaRot: combineFrameRot(torso100, [0.06, side * -0.14, 0]),
        window: [0.18, 0.78],
        hingeArc: [side * 0.08, 0.12, 0.10],
        limbBinding: 'torso',
      });
    }
  }

  // 2C. Muscular Sculpted Verdigris-Bronze Pelvic Haunch Shells & Iliac Hip Arches
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    add({
      name: `FuturistRaptor_PelvisHaunch_${sTag}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'frap_pelvis_haunch',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [side < 0 ? -1.24 : 1.24, 1.22, 1.22],
      truckPos: [side * 0.34, 2.18, -0.56],
      truckRot: [-0.08, side * -0.08, side * -0.12],
      mechaPos: [side * 0.20, 2.16, side > 0 ? 0.08 : -0.04],
      mechaRot: [0.24, chestYaw100 + side * -0.18, side * -0.22],
      window: [0.14, 0.76],
      hingeArc: [side * 0.14, 0.14, -0.08],
      limbBinding: 'torso',
    });

    add({
      name: `FuturistRaptor_PelvisGlute_${sTag}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'frap_pelvis_haunch',
      matKey: 'futuristBrushedTitanium',
      baseScale: [side < 0 ? -0.92 : 0.92, 0.90, 0.96],
      truckPos: [side * 0.22, 2.02, -0.78],
      truckRot: [-0.14, side * -0.04, 0.0],
      mechaPos: [side * 0.14, 2.04, -0.12],
      mechaRot: [0.32, chestYaw100, side * -0.10],
      window: [0.16, 0.78],
      hingeArc: [side * 0.10, 0.12, -0.10],
      limbBinding: 'torso',
    });
  }

  // 2D. Long Horizontal Counterbalance Tail (12 sculpted chevrons + spinal core + razor tail tip!)
  // 0%: Taut sweeping horizontal counterbalance tail (`z = -0.92` to `-3.95`);
  // 100%: Folds cleanly into a sweeping twin-tiered dorsal spine & wind-fin keel behind hunter's back!
  for (let t = 0; t < 12; t++) {
    const u0 = t / 12;
    const u1 = (t + 1) / 12;
    const pA = rTailCurve.getPointAt(u0);
    const pB = rTailCurve.getPointAt(u1);
    const tf0 = buildZFrame([pA.x, pA.y, pA.z], [pB.x, pB.y, pB.z], [0, 1, 0]);
    const uMid = (u0 + u1) * 0.5;
    const taper = 1.24 * (1 - uMid * 0.68);
    const sideAlt = t % 2 === 0 ? -1 : 1;

    add({
      name: `FuturistRaptor_TailChevron_${t}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'frap_tail_chevron',
      matKey: t % 4 === 3 ? 'futuristBrushedTitanium' : 'futuristVerdigrisBronze',
      baseScale: [taper, taper * 1.06, tf0.len * 1.48],
      truckPos: [tf0.origin.x, tf0.origin.y, tf0.origin.z],
      truckRot: tf0.rot,
      // 100%: Sweeps back smoothly behind upper back/pelvis as an aerodynamic speed-spine keel!
      mechaPos: [
        sideAlt * (0.06 + uMid * 0.18),
        3.22 - uMid * 0.48 + Math.sin(uMid * Math.PI) * 0.24,
        -0.18 - uMid * 1.38,
      ],
      mechaRot: [0.22 - uMid * 0.18, sideAlt * 0.14, 0],
      window: [0.22 + uMid * 0.10, 0.84 + uMid * 0.08],
      hingeArc: [sideAlt * 0.14, 0.16, -0.18],
      limbBinding: 'torso',
    });

    if (t < 8) {
      add({
        name: `FuturistRaptor_TailCore_${t}`,
        group: 'grille_abdomen',
        isExteriorArmor: false,
        geoKind: 'frap_spine_vertebra',
        matKey: 'futuristBrushedTitanium',
        baseScale: [taper * 0.72, taper * 0.72, tf0.len * 1.25],
        truckPos: [tf0.origin.x, tf0.origin.y - 0.03 * taper, tf0.origin.z],
        truckRot: tf0.rot,
        mechaPos: limbPoint(torso100, 0.0, 0.24 - uMid * 0.68, -0.18 - uMid * 0.12),
        mechaRot: combineFrameRot(torso100, [Math.PI * 0.5, 0, 0]),
        window: [0.20 + uMid * 0.08, 0.80 + uMid * 0.08],
        hingeArc: [0, 0.14, -0.12],
        limbBinding: 'torso',
      });
    }
  }

  // Razor-sharp counterbalance tail tip spearhead
  const tailEndPt = rTailCurve.getPointAt(0.84);
  add({
    name: 'FuturistRaptor_TailTipBlade',
    group: 'grille_abdomen',
    isExteriorArmor: true,
    geoKind: 'frap_tail_tip_blade',
    matKey: 'futuristVerdigrisBronze',
    baseScale: [0.96, 1.04, 1.05],
    truckPos: [tailEndPt.x, tailEndPt.y, tailEndPt.z],
    truckRot: [0.06, 0.0, 0.0],
    mechaPos: [0.0, 3.28, -0.32],
    mechaRot: [0.36, 0.0, 0.0],
    window: [0.28, 0.92],
    hingeArc: [0.0, 0.20, -0.22],
    limbBinding: 'torso',
  });

  // ==========================================================================
  // GROUP 3 (`smokestack_shoulders`) — PREDATORY FORELIMBS, ARTICULATED TALON
  // HANDS, 100% EXPLOSIVE SPRINT ARMS & 8+6 WIDE SCULPTURAL WIND-BLADE RIBBONS!
  // ==========================================================================

  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const armBind = side < 0 ? 'arm_l' : 'arm_r';
    const foreBind = side < 0 ? 'forearm_l' : 'forearm_r';

    const sh0 = side < 0 ? rShL : rShR;
    const el0 = side < 0 ? rElL : rElR;
    const wr0 = side < 0 ? rWrL : rWrR;
    const uFrame0 = side < 0 ? rUpperArmL0 : rUpperArmR0;
    const fFrame0 = side < 0 ? rForearmL0 : rForearmR0;

    const sh1 = side < 0 ? P.shoulderL : P.shoulderR;
    const el1 = side < 0 ? P.elbowL : P.elbowR;
    const wr1 = side < 0 ? P.wristL : P.wristR;
    const uFrame1 = side < 0 ? upperArmL100 : upperArmR100;
    const fFrame1 = side < 0 ? forearmL100 : forearmR100;

    // 3A. Streamlined Verdigris-Bronze Deltoid Cap & Shoulder Joint Boss
    add({
      name: `FuturistRaptor_DeltoidCap_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'frap_arm_deltoid',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [side < 0 ? -1.26 : 1.26, 1.32, 1.28],
      truckPos: [sh0[0] + side * 0.03, sh0[1] + 0.03, sh0[2]],
      truckRot: combineFrameRot(uFrame0, [0.16, side * 0.14, side * -0.18]),
      mechaPos: [sh1[0] + side * 0.04, sh1[1] + 0.03, sh1[2] - 0.02],
      mechaRot: combineFrameRot(uFrame1, [0.14, side * 0.16, side * -0.18]),
      window: [0.20, 0.82],
      hingeArc: [side * 0.18, 0.16, 0.10],
      limbBinding: armBind,
    });

    add({
      name: `FuturistRaptor_ShoulderBoss_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: false,
      geoKind: 'frap_joint_boss',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.34, 1.34, 1.34],
      truckPos: sh0,
      truckRot: uFrame0.rot,
      mechaPos: [sh1[0] - side * 0.04, sh1[1] - 0.01, sh1[2]],
      mechaRot: uFrame1.rot,
      window: [0.18, 0.78],
      hingeArc: [side * 0.12, 0.12, 0.08],
      limbBinding: armBind,
    });

    // 3B. Muscular Upper Arm (Outer Bronze Shell + Inner Titanium Tendons)
    const uLenAvg = (uFrame0.len + uFrame1.len) * 0.5;
    add({
      name: `FuturistRaptor_UpperArmShell_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'frap_arm_upper',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [1.14, uLenAvg * 1.06, 1.18],
      truckPos: limbPoint(uFrame0, side * 0.02, 0.0, 0.01),
      truckRot: uFrame0.rot,
      mechaPos: limbPoint(uFrame1, side * 0.02, 0.0, 0.01),
      mechaRot: uFrame1.rot,
      window: [0.22, 0.84],
      hingeArc: [side * 0.20, 0.16, 0.10],
      limbBinding: armBind,
    });

    for (let tc = 0; tc < 2; tc++) {
      add({
        name: `FuturistRaptor_UpperArmTendon_${sTag}_${tc}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: true,
        geoKind: 'frap_neck_sinew',
        matKey: tc === 0 ? 'futuristBrushedTitanium' : 'futuristVerdigrisBronze',
        baseScale: [1.24, uLenAvg * 1.02, 1.24],
        truckPos: limbPoint(uFrame0, side * (tc === 0 ? -0.065 : 0.068), 0.0, tc === 0 ? -0.055 : 0.062),
        truckRot: uFrame0.rot,
        mechaPos: limbPoint(uFrame1, side * (tc === 0 ? -0.068 : 0.072), 0.0, tc === 0 ? -0.060 : 0.065),
        mechaRot: uFrame1.rot,
        window: [0.24, 0.86],
        hingeArc: [side * 0.16, 0.12, 0.08],
        limbBinding: armBind,
      });
    }

    // Elbow articulation hub
    add({
      name: `FuturistRaptor_ElbowBoss_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'frap_joint_boss',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.06, 1.06, 1.08],
      truckPos: el0,
      truckRot: fFrame0.rot,
      mechaPos: el1,
      mechaRot: fFrame1.rot,
      window: [0.24, 0.86],
      hingeArc: [side * 0.18, 0.14, 0.10],
      limbBinding: foreBind,
    });

    // 3C. Sleek Tapered Forearm Gauntlet & Tendon
    const fLenAvg = (fFrame0.len + fFrame1.len) * 0.5;
    add({
      name: `FuturistRaptor_ForearmGauntlet_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'frap_arm_forearm',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [1.14, fLenAvg * 1.08, 1.18],
      truckPos: limbPoint(fFrame0, 0, 0.0, 0),
      truckRot: fFrame0.rot,
      mechaPos: limbPoint(fFrame1, 0, 0.0, 0),
      mechaRot: fFrame1.rot,
      window: [0.26, 0.88],
      hingeArc: [side * 0.20, 0.14, 0.12],
      limbBinding: foreBind,
    });

    add({
      name: `FuturistRaptor_ForearmTendon_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'frap_neck_sinew',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.16, fLenAvg * 1.02, 1.16],
      truckPos: limbPoint(fFrame0, -side * 0.055, -0.02, 0.045),
      truckRot: fFrame0.rot,
      mechaPos: limbPoint(fFrame1, -side * 0.058, -0.02, 0.048),
      mechaRot: fFrame1.rot,
      window: [0.26, 0.88],
      hingeArc: [side * 0.16, 0.12, 0.10],
      limbBinding: foreBind,
    });

    // 3D. Predatory Raptor Hand Palm + 3 Long Articulated Fingers with Gleaming Liquid-Chrome Talons!
    const handPos0: V = [wr0[0], wr0[1] - 0.08, wr0[2] + 0.06];
    const handPos1 = limbPoint(fFrame1, 0, 0.54, 0);

    add({
      name: `FuturistRaptor_HandPalm_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'frap_hand_palm',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [1.16, 1.16, 1.16],
      truckPos: handPos0,
      truckRot: [0.58, side * 0.14, 0.0],
      mechaPos: handPos1,
      mechaRot: combineFrameRot(fFrame1, [0.22, side < 0 ? 0.32 : -0.22, 0]),
      window: [0.28, 0.90],
      hingeArc: [side * 0.18, 0.14, 0.14],
      limbBinding: foreBind,
    });

    // 3 splayed predatory raptor fingers + 3 curved gleaming liquid-chrome talons per hand!
    for (let f = 0; f < 3; f++) {
      const fSpread = (f - 1) * 0.052;
      const fLenScale = f === 1 ? 1.14 : f === 0 ? 0.96 : 0.86;
      const fRoot0: V = [handPos0[0] + fSpread, handPos0[1] - 0.05, handPos0[2] + 0.06 + (f === 1 ? 0.03 : 0)];
      const fTip0: V = [fRoot0[0] + fSpread * 0.35, fRoot0[1] - 0.30 * fLenScale, fRoot0[2] - 0.02];

      add({
        name: `FuturistRaptor_Finger_${sTag}_${f}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: true,
        geoKind: 'frap_finger_seg',
        matKey: f === 1 ? 'futuristVerdigrisBronze' : 'futuristBrushedTitanium',
        baseScale: [1.06, fLenScale, 1.06],
        truckPos: fRoot0,
        truckRot: [0.32 + (f - 1) * 0.14, side * 0.12, fSpread * 2.2],
        mechaPos: limbPoint(fFrame1, fSpread * 0.9, 0.62, 0.02),
        mechaRot: combineFrameRot(fFrame1, [0.85 + f * 0.12, side < 0 ? 0.25 : -0.25, fSpread * 1.8]),
        window: [0.30, 0.92],
        hingeArc: [side * 0.18, 0.14, 0.14],
        limbBinding: foreBind,
      });

      add({
        name: `FuturistRaptor_HandTalon_${sTag}_${f}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: true,
        geoKind: 'frap_talon_claw',
        matKey: 'futuristLiquidChrome',
        baseScale: [1.08, 1.12, 1.08],
        truckPos: fTip0,
        truckRot: [0.88 + (f - 1) * 0.12, side * 0.16, 0.0],
        mechaPos: limbPoint(fFrame1, fSpread * 0.95, 0.72, -0.02),
        mechaRot: combineFrameRot(fFrame1, [1.45, side < 0 ? 0.30 : -0.30, 0]),
        window: [0.32, 0.94],
        hingeArc: [side * 0.20, 0.16, 0.14],
        limbBinding: foreBind,
      });
    }
  }

  // ==========================================================================
  // 3E. THE 8 HERO WIDE SCULPTURAL WIND-BLADE RIBBONS + 6 CHROME RAZOR-EDGES!
  //     Directly aligned to `11_j_velociraptor.jpg` & `bee_r01` craft standards:
  //     WIDE, thick-rooted, knife-edged sculptural metallic blades flowing smoothly
  //     toward -Z in BOTH 0% and 100% (ZERO spaghetti noodles, ZERO hedgehog flip!).
  // ==========================================================================
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const asymY = side > 0 ? 0.08 : -0.05; // Subtle organic gallery asymmetry like 11_j_velociraptor.jpg!
    const asymScale = side > 0 ? 1.05 : 0.97;

    // 1) Upper Scapula-to-Dorsal Hero Wide Bronze Wind-Blade (soaring high above back & tail!)
    add({
      name: `FuturistRaptor_WindBlade_Dorsal_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'frap_ribbon_dorsal_sweep',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [side * 1.06 * asymScale, 1.08 * asymScale, 1.08],
      truckPos: [side * 0.30, 2.34 + asymY * 0.5, 0.76],
      truckRot: [-0.04, side * 0.06, side * -0.14],
      mechaPos: [side * 0.38, 3.52, 0.54],
      mechaRot: [0.18, side * 0.10, side * -0.16],
      window: [0.24, 0.90],
      hingeArc: [side * 0.20, 0.18, -0.18],
      limbBinding: 'torso',
    });

    // 2) Mid-Flank Sweeping S-Wave Wide Bronze Wind-Blade (longest dramatic trailing blade!)
    add({
      name: `FuturistRaptor_WindBlade_Flank_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'frap_ribbon_flank_wave',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [side * 1.08, 1.06, 1.12 * asymScale],
      truckPos: [side * 0.40, 2.12 - asymY * 0.4, 0.48],
      truckRot: [0.02, side * 0.10, side * -0.22],
      mechaPos: [side * 0.62, 3.30, 0.36],
      mechaRot: [0.10, side * 0.16, side * -0.12],
      window: [0.26, 0.92],
      hingeArc: [side * 0.24, 0.16, -0.20],
      limbBinding: 'torso',
    });

    // 3) Pelvic Haunch Wide Sweeping Scythe Wind-Blade (erupting cleanly off the muscular hip!)
    add({
      name: `FuturistRaptor_WindBlade_HipScythe_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'frap_ribbon_hip_scythe',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [side * 1.08, 1.08, 1.08],
      truckPos: [side * 0.44, 2.10 + asymY * 0.4, -0.58],
      truckRot: [0.04, side * 0.12, side * -0.18],
      mechaPos: [side * 0.36, 2.34, 0.08],
      mechaRot: [-0.04, side * 0.14, side * -0.10],
      window: [0.28, 0.92],
      hingeArc: [side * 0.22, 0.14, -0.20],
      limbBinding: 'torso',
    });

    // 4) Lower Thigh-Wake Curling Verdigris-Bronze Blade (iconic lower curved blade under tail!)
    add({
      name: `FuturistRaptor_WindBlade_LowerCurl_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'frap_ribbon_lower_curl',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [side * 1.04, 1.04, 1.06],
      truckPos: [side * 0.42, 1.82, -0.74],
      truckRot: [0.06, side * 0.08, side * -0.16],
      mechaPos: [side * 0.36, 2.02, -0.06],
      mechaRot: [-0.10, side * 0.12, side * -0.08],
      window: [0.28, 0.94],
      hingeArc: [side * 0.20, 0.12, -0.20],
      limbBinding: 'torso',
    });

    // 5) Gleaming Liquid-Chrome Upper Razor-Edge Wind-Blade (bright skylight highlight crest!)
    add({
      name: `FuturistRaptor_ChromeEdge_Upper_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'frap_ribbon_chrome_edge',
      matKey: 'futuristLiquidChrome',
      baseScale: [side * 1.02, 1.06, 1.04],
      truckPos: [side * 0.24, 2.42 + asymY, 0.42],
      truckRot: [-0.08, side * 0.04, side * -0.08],
      mechaPos: [side * 0.32, 3.60, 0.48],
      mechaRot: [0.22, side * 0.08, side * -0.12],
      window: [0.26, 0.94],
      hingeArc: [side * 0.18, 0.18, -0.18],
      limbBinding: 'torso',
    });

    // 6) Gleaming Liquid-Chrome Pelvic-Wake Razor-Edge Blade (framing the tail wake in bright silver!)
    add({
      name: `FuturistRaptor_ChromeEdge_Hip_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'frap_ribbon_chrome_edge',
      matKey: 'futuristLiquidChrome',
      baseScale: [side * 1.06, 0.96, 1.08],
      truckPos: [side * 0.38, 2.18 - asymY * 0.5, -0.96],
      truckRot: [-0.14, side * 0.12, side * -0.26],
      mechaPos: [side * 0.40, 2.76, 0.16],
      mechaRot: [0.04, side * 0.16, side * -0.18],
      window: [0.28, 0.94],
      hingeArc: [side * 0.20, 0.14, -0.20],
      limbBinding: 'torso',
    });

    // 7) Gleaming Liquid-Chrome Mid-Tail Intertwined Wind-Fin (echoing interwoven silver tail blades!)
    add({
      name: `FuturistRaptor_ChromeEdge_Tail_${sTag}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: true,
      geoKind: 'frap_ribbon_chrome_edge',
      matKey: 'futuristLiquidChrome',
      baseScale: [side * 0.88, 0.86, 0.92],
      truckPos: [side * 0.20, 2.34 + asymY * 0.4, -1.58],
      truckRot: [-0.22, side * 0.06, side * -0.34],
      mechaPos: [side * 0.28, 2.98, 0.08],
      mechaRot: [0.10, side * 0.12, side * -0.22],
      window: [0.30, 0.96],
      hingeArc: [side * 0.16, 0.14, -0.22],
      limbBinding: 'torso',
    });
  }

  // ==========================================================================
  // GROUP 4 (`six_wheels`) — ICONIC RAISED 2ND-TOE SICKLE KILLING CLAWS (0%)
  // <-> TWIN REVERSE-GRIP CURVED CHROME WRIST-SCYTHES (100%) + ANKLE SPURS!
  // ==========================================================================
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const isGrounded = side > 0;
    const foreBind = side < 0 ? 'forearm_l' : 'forearm_r';
    const fFrame1 = side < 0 ? forearmL100 : forearmR100;

    // HERO ICONIC RAISED 2ND-TOE SICKLE KILLING CLAW (0%: massive gleaming chrome crescent on inner 2nd toe!
    // 100%: flips cleanly onto outer forearm as lethal reverse-grip curved sickle wrist-scythe!)
    const sicklePos0: V = isGrounded
      ? [0.32, 0.25, -0.58] // Grounded right foot: inner 2nd-toe sickle raised CLEARLY off floor (minY > 0.14m!)
      : [-0.30, 0.80, 0.14]; // Lifted left foot: prominently cocked high in mid-air under belly!
    const sickleRot0: V = isGrounded ? [-0.28, -0.14, 0.08] : [0.24, 0.12, -0.06];

    add({
      name: `FuturistRaptor_HeroSickleClaw_${sTag}`,
      group: 'six_wheels',
      isExteriorArmor: true,
      geoKind: 'frap_sickle_claw_hero',
      matKey: 'futuristLiquidChrome',
      baseScale: [0.92, 0.96, 0.96],
      truckPos: sicklePos0,
      truckRot: sickleRot0,
      // 100%: Sweeping reverse-grip curved chrome sickle wrist-blade mounted cleanly on outer forearm!
      mechaPos: limbPoint(fFrame1, side * 0.085, 0.36, -0.04),
      mechaRot: combineFrameRot(fFrame1, [Math.PI * 0.92, side * 0.16, side * 0.08]),
      window: [0.26, 0.92],
      hingeArc: [side * 0.24, 0.22, 0.16],
      spinRole: 'sword_blade',
      limbBinding: foreBind,
    });

    // Secondary gleaming chrome wrist-scythe extension blade (0%: sleek outer forearm dorsal feather-blade -> 100%: twin wrist scythe!)
    const fFrame0Arm = side < 0 ? rForearmL0 : rForearmR0;
    add({
      name: `FuturistRaptor_ForearmScytheExt_${sTag}`,
      group: 'six_wheels',
      isExteriorArmor: true,
      geoKind: 'frap_sickle_claw_hero',
      matKey: 'futuristLiquidChrome',
      baseScale: [0.76, 0.88, 0.88],
      truckPos: limbPoint(fFrame0Arm, side * 0.055, -0.10, -0.04),
      truckRot: combineFrameRot(fFrame0Arm, [Math.PI * 0.98, side * 0.12, 0]),
      mechaPos: limbPoint(fFrame1, side * 0.092, -0.08, -0.06),
      mechaRot: combineFrameRot(fFrame1, [Math.PI * 0.84, side * 0.18, side * 0.10]),
      window: [0.28, 0.94],
      hingeArc: [side * 0.22, 0.18, 0.14],
      spinRole: 'sword_blade',
      limbBinding: foreBind,
    });

    // Sculpted bronze sickle-claw knuckle root sheath (0%: raised 2nd-toe knuckle -> 100%: wrist-blade mount!)
    add({
      name: `FuturistRaptor_SickleMount_${sTag}`,
      group: 'six_wheels',
      isExteriorArmor: true,
      geoKind: 'frap_joint_boss',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [0.80, 0.80, 1.02],
      truckPos: sicklePos0,
      truckRot: sickleRot0,
      mechaPos: limbPoint(fFrame1, side * 0.075, 0.34, -0.03),
      mechaRot: fFrame1.rot,
      window: [0.24, 0.90],
      hingeArc: [side * 0.18, 0.16, 0.12],
      limbBinding: foreBind,
    });

    // Secondary gleaming chrome heel/ankle speed-spur
    const ank1 = side < 0 ? P.ankleL : P.ankleR;
    add({
      name: `FuturistRaptor_AnkleSpur_${sTag}`,
      group: 'six_wheels',
      isExteriorArmor: true,
      geoKind: 'frap_talon_claw',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.14, 1.18, 1.18],
      truckPos: isGrounded ? [0.48, 0.18, -0.82] : [-0.46, 0.82, -0.06],
      truckRot: isGrounded ? [0.46, Math.PI, 0] : [0.68, Math.PI, 0],
      mechaPos: [ank1[0] + side * 0.06, ank1[1] + 0.04, ank1[2] - 0.12],
      mechaRot: [-0.28, Math.PI + side * 0.12, 0],
      window: [0.22, 0.86],
      hingeArc: [side * 0.14, 0.12, -0.14],
      limbBinding: side < 0 ? 'shin_l' : 'shin_r',
    });
  }

  // ==========================================================================
  // GROUP 5 (`chassis_legs_wings`) — EXPLOSIVE SINGLE-FOOT SPRINT HIND LEGS (0%)
  // <-> FORWARD-LUNGE BIPED SPRINTER LEGS (100%), BOTH GROUNDED AT EXACT minY=0!
  // ==========================================================================
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const isGrounded0 = side > 0; // Right (+X) = grounded push-off in 0% & forward lead lunge in 100%!
    const legBind = side < 0 ? 'leg_l' : 'leg_r';
    const shinBind = side < 0 ? 'shin_l' : 'shin_r';

    const hip0 = side < 0 ? rHipL : rHipR;
    const knee0 = side < 0 ? rKneeL : rKneeR;
    const ankle0 = side < 0 ? rAnkleL : rAnkleR;
    const meta0 = side < 0 ? rMetaL : rMetaR;
    const tFrame0 = side < 0 ? rThighL0 : rThighR0;
    const shFrame0 = side < 0 ? rShinL0 : rShinR0;
    const mFrame0 = side < 0 ? rMetaFrameL0 : rMetaFrameR0;

    const hip1 = side < 0 ? P.hipL : P.hipR;
    const knee1 = side < 0 ? P.kneeL : P.kneeR;
    const ankle1 = side < 0 ? P.ankleL : P.ankleR;
    const tFrame1 = side < 0 ? thighL100 : thighR100;
    const shFrame1 = side < 0 ? shinL100 : shinR100;

    // 5A. Hip Socket Ball Hub & Monumental Muscular Teardrop Quadriceps Thigh Shell
    add({
      name: `FuturistRaptor_HipBoss_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: false,
      geoKind: 'frap_joint_boss',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.68, 1.62, 1.68],
      truckPos: hip0,
      truckRot: tFrame0.rot,
      mechaPos: hip1,
      mechaRot: tFrame1.rot,
      window: [0.14, 0.74],
      hingeArc: [side * 0.10, 0.12, 0.04],
      limbBinding: legBind,
    });

    const tLenAvg = (tFrame0.len + tFrame1.len) * 0.5;
    add({
      name: `FuturistRaptor_ThighQuad_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'frap_thigh_quad',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [1.26, tLenAvg * 1.06, 1.32],
      truckPos: limbPoint(tFrame0, side * 0.025, 0.02, 0.03),
      truckRot: tFrame0.rot,
      mechaPos: limbPoint(tFrame1, side * 0.025, 0.02, 0.032),
      mechaRot: tFrame1.rot,
      window: [0.14, 0.76],
      hingeArc: [side * 0.16, 0.14, -0.10],
      limbBinding: legBind,
    });

    add({
      name: `FuturistRaptor_ThighHamstring_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'frap_thigh_hamstring',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.18, tLenAvg * 1.02, 1.24],
      truckPos: limbPoint(tFrame0, -side * 0.015, 0.0, -0.065),
      truckRot: tFrame0.rot,
      mechaPos: limbPoint(tFrame1, -side * 0.015, 0.0, -0.055),
      mechaRot: tFrame1.rot,
      window: [0.14, 0.76],
      hingeArc: [side * 0.14, 0.12, -0.10],
      limbBinding: legBind,
    });

    for (let td = 0; td < 2; td++) {
      add({
        name: `FuturistRaptor_ThighTendon_${sTag}_${td}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: true,
        geoKind: 'frap_calf_tendon',
        matKey: td === 0 ? 'futuristBrushedTitanium' : 'futuristVerdigrisBronze',
        baseScale: [1.34, tLenAvg * 0.96, 1.34],
        truckPos: limbPoint(tFrame0, side * (td === 0 ? -0.11 : 0.11), 0.0, td === 0 ? -0.05 : 0.04),
        truckRot: tFrame0.rot,
        mechaPos: limbPoint(tFrame1, side * (td === 0 ? -0.11 : 0.11), 0.0, td === 0 ? -0.05 : 0.04),
        mechaRot: tFrame1.rot,
        window: [0.16, 0.78],
        hingeArc: [side * 0.14, 0.12, -0.10],
        limbBinding: legBind,
      });
    }

    // 5B. Sculpted Knee Patella Crest & Knee Ball Joint
    add({
      name: `FuturistRaptor_KneePatella_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'frap_knee_patella',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [1.26, 1.32, 1.28],
      truckPos: [knee0[0] + side * 0.015, knee0[1] + 0.02, knee0[2] + 0.085],
      truckRot: [0.24, side * 0.06, 0],
      mechaPos: [knee1[0] + side * 0.015, knee1[1] + 0.03, knee1[2] + (side > 0 ? 0.095 : 0.075)],
      mechaRot: [side > 0 ? 0.40 : -0.22, side * 0.08, 0],
      window: [0.18, 0.80],
      hingeArc: [side * 0.16, 0.14, 0.10],
      limbBinding: shinBind,
    });

    add({
      name: `FuturistRaptor_KneeBoss_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: false,
      geoKind: 'frap_joint_boss',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.46, 1.44, 1.46],
      truckPos: knee0,
      truckRot: shFrame0.rot,
      mechaPos: knee1,
      mechaRot: shFrame1.rot,
      window: [0.16, 0.78],
      hingeArc: [side * 0.12, 0.10, 0.06],
      limbBinding: shinBind,
    });

    // 5C. Sleek Tapered Shin / Tibiotarsus Greave & Taut Achilles Calf Tendons
    const shLenAvg = (shFrame0.len + shFrame1.len) * 0.5;
    add({
      name: `FuturistRaptor_ShinGreave_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'frap_shin_greave',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [1.18, shLenAvg * 1.06, 1.24],
      truckPos: limbPoint(shFrame0, side * 0.012, 0.02, 0.025),
      truckRot: shFrame0.rot,
      mechaPos: limbPoint(shFrame1, side * 0.014, 0.02, 0.028),
      mechaRot: shFrame1.rot,
      window: [0.16, 0.78],
      hingeArc: [side * 0.16, 0.14, -0.14],
      limbBinding: shinBind,
    });

    add({
      name: `FuturistRaptor_CalfTendonMain_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'frap_calf_tendon',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.34, shLenAvg * 1.02, 1.38],
      truckPos: limbPoint(shFrame0, 0, 0.0, -0.055),
      truckRot: shFrame0.rot,
      mechaPos: limbPoint(shFrame1, 0, 0.0, -0.055),
      mechaRot: shFrame1.rot,
      window: [0.16, 0.78],
      hingeArc: [side * 0.14, 0.12, -0.14],
      limbBinding: shinBind,
    });

    add({
      name: `FuturistRaptor_ShinTrim_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'frap_neck_sinew',
      matKey: 'futuristLiquidChrome',
      baseScale: [0.76, shLenAvg * 0.92, 0.76],
      truckPos: limbPoint(shFrame0, side * 0.088, 0.04, 0.068),
      truckRot: shFrame0.rot,
      mechaPos: limbPoint(shFrame1, side * 0.092, 0.04, 0.072),
      mechaRot: shFrame1.rot,
      window: [0.18, 0.80],
      hingeArc: [side * 0.14, 0.12, -0.14],
      limbBinding: shinBind,
    });

    // 5D. Digitigrade Avian-Theropod Metatarsus & Ankle Boss
    // 0%: Sleek lower cannon bone connecting high hock down to toes;
    // 100%: Folds cleanly along lower anterior shin-cuff!
    add({
      name: `FuturistRaptor_AnkleHockBoss_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'frap_joint_boss',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.06, 1.06, 1.12],
      truckPos: ankle0,
      truckRot: mFrame0.rot,
      mechaPos: ankle1,
      mechaRot: shFrame1.rot,
      window: [0.18, 0.80],
      hingeArc: [side * 0.14, 0.12, -0.14],
      limbBinding: shinBind,
    });

    add({
      name: `FuturistRaptor_Metatarsus_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'frap_metatarsus_beam',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [1.08, mFrame0.len * 1.08, 1.14],
      truckPos: limbPoint(mFrame0, 0, 0, 0),
      truckRot: mFrame0.rot,
      mechaPos: limbPoint(shFrame1, 0, -0.18, 0.068),
      mechaRot: shFrame1.rot,
      window: [0.18, 0.82],
      hingeArc: [side * 0.14, 0.12, -0.14],
      limbBinding: shinBind,
    });

    add({
      name: `FuturistRaptor_MetatarsusTendon_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: 'frap_neck_sinew',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.14, mFrame0.len * 1.02, 1.14],
      truckPos: limbPoint(mFrame0, 0, 0, -0.062),
      truckRot: mFrame0.rot,
      mechaPos: limbPoint(shFrame1, 0, -0.16, -0.088),
      mechaRot: shFrame1.rot,
      window: [0.18, 0.82],
      hingeArc: [side * 0.12, 0.10, -0.14],
      limbBinding: shinBind,
    });

    // 5E. Grounded Outer Weight-Bearing Load Toes (0%) & Grounded Sprint Talon-Boots (100%)!
    // Right (+X) 0%: Two outer toes (Digit III & IV) resting at EXACT y = 0.000!
    // Left (-X) 0%: Outer toes curled dynamically in mid-air (`y >= 0.30m`) for unmistakable single-foot sprint!
    // Both sides 100%: Grounded lead flat-sprint boot (+X) & rear push-off boot (-X) at EXACT y = 0.000!
    const bootPos100: V = isGrounded0 ? [0.36, 0.0, 0.34] : [-0.40, 0.0, -1.10];
    const bootRot100: V = isGrounded0 ? [0, 0.06, 0] : [0, -0.05, 0];

    // Primary Grounded Foot Shell (0%: Digit III center-outer load toe -> 100%: Sculpted Sprint Talon-Boot!)
    add({
      name: `FuturistRaptor_FootPrimary_${sTag}`,
      group: 'chassis_legs_wings',
      isExteriorArmor: true,
      geoKind: isGrounded0 ? 'frap_foot_sprint_boot_flat' : 'frap_foot_sprint_boot_push',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [0.98, 0.96, 1.04],
      // In 0%: Right foot flat at exact y = 0.000; Left foot lifted dynamically high in mid-air (minY > 0.34m)!
      truckPos: isGrounded0 ? [0.49, 0.0, -0.66] : [-0.46, 0.64, 0.06],
      truckRot: isGrounded0 ? [0.0, 0.06, 0.0] : [0.44, -0.06, 0.0],
      mechaPos: bootPos100,
      mechaRot: bootRot100,
      window: [0.16, 0.78],
      hingeArc: [side * 0.14, 0.10, -0.14],
      limbBinding: shinBind,
    });

    // Splayed Digit III & Digit IV Sculpted Raptor Toes + Chrome Toe Claws
    for (let toe = 0; toe < 2; toe++) {
      const toeXOff = toe === 0 ? 0.01 : side * 0.11;
      const toeYaw = toe === 0 ? side * 0.04 : side * 0.24;
      const toeLen = toe === 0 ? 1.12 : 0.94;
      const toePos0: V = isGrounded0
        ? [meta0[0] + toeXOff, 0.0, meta0[2] + 0.06]
        : [meta0[0] + toeXOff, 0.70 - toe * 0.03, meta0[2] + 0.04];
      const toeRot0: V = isGrounded0 ? [0.0, toeYaw, 0.0] : [0.58 + toe * 0.10, toeYaw, 0.0];

      add({
        name: `FuturistRaptor_LoadToe_${sTag}_${toe}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: true,
        geoKind: 'frap_foot_toe_load',
        matKey: toe === 0 ? 'futuristVerdigrisBronze' : 'futuristBrushedTitanium',
        baseScale: [1.04, 1.02, toeLen],
        truckPos: toePos0,
        truckRot: toeRot0,
        mechaPos: [
          bootPos100[0] + toeXOff * 0.72,
          isGrounded0 ? 0.0 : 0.02,
          bootPos100[2] + (isGrounded0 ? 0.08 : -0.02),
        ],
        mechaRot: [0, bootRot100[1] + toeYaw * 0.45, 0],
        window: [0.16, 0.78],
        hingeArc: [side * 0.12, 0.10, -0.14],
        limbBinding: shinBind,
      });

      // Gleaming liquid-chrome claw at tip of each outer load toe (never dips below y = 0.000!)
      add({
        name: `FuturistRaptor_LoadToeClaw_${sTag}_${toe}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: true,
        geoKind: 'frap_talon_claw',
        matKey: 'futuristLiquidChrome',
        baseScale: [0.88, 0.88, 0.92],
        truckPos: isGrounded0
          ? [toePos0[0] + Math.sin(toeYaw) * 0.46 * toeLen, 0.14, toePos0[2] + Math.cos(toeYaw) * 0.46 * toeLen]
          : [toePos0[0] + Math.sin(toeYaw) * 0.34, 0.50 - toe * 0.02, toePos0[2] + 0.34],
        truckRot: isGrounded0 ? [-0.10, toeYaw, 0] : [0.35, toeYaw, 0],
        mechaPos: [
          bootPos100[0] + toeXOff * 0.78,
          isGrounded0 ? 0.13 : 0.15,
          bootPos100[2] + (isGrounded0 ? 0.46 : 0.28),
        ],
        mechaRot: [-0.14, bootRot100[1] + toeYaw * 0.4, 0],
        window: [0.18, 0.80],
        hingeArc: [side * 0.12, 0.10, -0.14],
        limbBinding: shinBind,
      });
    }
  }

  // ==========================================================================
  // GROUP 6 (`commander_head_weapons`) — VISORLESS AERODYNAMIC HUNTER HELM,
  // SWEPT LIQUID-CHROME CREST FINS & CERVICAL MUSCULATURE
  // ==========================================================================

  const helmRot100: V = [0.24, 0.08, -0.03]; // Tucked forward into the sprint slipstream!

  // 0%: Nested cleanly inside upper dorsal scapula/neck crest (zero floating blobs!);
  // 100%: Emerges as sleek visorless dark-verdigris aerodynamic hunter helmet!
  add({
    name: 'FuturistRaptor_HunterHelmShell',
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'frap_helm_shell',
    matKey: 'futuristVerdigrisBronze',
    baseScale: [1.18, 1.20, 1.22],
    truckPos: [0.0, 2.34, 0.96],
    truckRot: [0.34, 0.0, 0.0],
    mechaPos: P.headCenter,
    mechaRot: helmRot100,
    window: [0.44, 0.96],
    hingeArc: [0.0, 0.20, 0.12],
    limbBinding: 'head',
  });

  add({
    name: 'FuturistRaptor_HunterHelmRecess',
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'frap_helm_cheek_recess',
    matKey: 'futuristBrushedTitanium',
    baseScale: [1.19, 1.20, 1.23],
    truckPos: [0.0, 2.34, 0.96],
    truckRot: [0.34, 0.0, 0.0],
    mechaPos: P.headCenter,
    mechaRot: helmRot100,
    window: [0.46, 0.96],
    hingeArc: [0.0, 0.20, 0.12],
    limbBinding: 'head',
  });

  // Swept gleaming liquid-chrome central & twin lateral aerodynamic crest fins (0%: dorsal nape crest -> 100%: helm crown!)
  add({
    name: 'FuturistRaptor_HunterHelmCrest_Center',
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'frap_helm_crest_fin',
    matKey: 'futuristLiquidChrome',
    baseScale: [1.18, 1.18, 1.24],
    truckPos: [0.0, 2.40, 0.88],
    truckRot: [0.16, 0.0, 0.0],
    mechaPos: P.headCenter,
    mechaRot: helmRot100,
    window: [0.48, 0.98],
    hingeArc: [0.0, 0.22, 0.10],
    limbBinding: 'head',
  });

  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    add({
      name: `FuturistRaptor_HunterHelmCrest_${sTag}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind: 'frap_helm_crest_fin',
      matKey: 'futuristVerdigrisBronze',
      baseScale: [0.92, 0.94, 1.06],
      truckPos: [side * 0.12, 2.38, 0.86],
      truckRot: [0.14, side * 0.08, side * -0.22],
      mechaPos: [P.headCenter[0] + side * 0.10, P.headCenter[1] - 0.02, P.headCenter[2] - 0.04],
      mechaRot: [helmRot100[0] + 0.04, helmRot100[1] + side * 0.14, side * -0.28],
      window: [0.48, 0.98],
      hingeArc: [side * 0.10, 0.20, 0.10],
      limbBinding: 'head',
    });
  }

  // ==========================================================================
  // 5. FINE SCULPTURAL ANATOMICAL CONTINUITY & MUSEUM DETAIL STRUTS
  //    Brings total high-precision organic-metal part count to ~260 parts!
  // ==========================================================================

  // 5A. Fine Cervical, Dorsal & Thoracic Sculptural Muscle Straps (18 parts)
  for (let i = 0; i < 18; i++) {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const k = Math.floor(i / 2); // 0..8
    const u = k / 8;
    const spPt = rSpineCurve.getPointAt(0.08 + u * 0.80);
    const isChrome = k === 2 || k === 6;

    add({
      name: `FuturistRaptor_DorsalTendon_${sTag}_${k}`,
      group: 'grille_abdomen',
      isExteriorArmor: true,
      geoKind: 'frap_neck_sinew',
      matKey: isChrome
        ? 'futuristLiquidChrome'
        : k % 2 === 0
          ? 'futuristVerdigrisBronze'
          : 'futuristBrushedTitanium',
      baseScale: [0.88, 0.62, 0.88],
      truckPos: [side * (0.14 + Math.sin(u * Math.PI) * 0.10), spPt.y - 0.06, spPt.z],
      truckRot: [Math.PI * 0.48, side * 0.06, 0],
      mechaPos: limbPoint(
        torso100,
        side * (0.12 + Math.sin(u * Math.PI) * 0.16),
        0.34 - u * 0.72,
        -0.16 + (k % 2) * 0.05
      ),
      mechaRot: combineFrameRot(torso100, [0.06, side * 0.18, side * (0.10 - u * 0.20)]),
      window: [0.16 + u * 0.06, 0.78 + u * 0.06],
      hingeArc: [side * 0.12, 0.12, -0.08],
      limbBinding: 'torso',
    });
  }

  // 5B. Secondary Open-Work Ribcage Intercostal Struts (18 parts — fine museum bronze-titanium rib rhythm!)
  for (let r = 0; r < 9; r++) {
    const u = r / 8;
    const spPt = rSpineCurve.getPointAt(0.16 + u * 0.62);
    const ribS = 0.72 + 0.24 * Math.sin(Math.pow(u, 0.78) * Math.PI);
    for (const side of [-1, 1] as const) {
      const sTag = side < 0 ? 'L' : 'R';
      add({
        name: `FuturistRaptor_InnerRibStrut_${r}_${sTag}`,
        group: 'grille_abdomen',
        isExteriorArmor: false,
        geoKind: side < 0 ? 'frap_rib_arch_l' : 'frap_rib_arch_r',
        matKey: r % 2 === 0 ? 'futuristBrushedTitanium' : 'futuristVerdigrisBronze',
        baseScale: [ribS * 0.86, ribS * 0.92, 0.76],
        truckPos: [0.0, spPt.y - 0.38 * ribS, spPt.z - 0.03],
        truckRot: [0.12 - u * 0.14, 0.0, 0.0],
        mechaPos: limbPoint(torso100, 0.0, 0.16 - u * 0.48, -0.02),
        mechaRot: combineFrameRot(torso100, [Math.PI * 0.52, 0.0, 0.0]),
        window: [0.16 + u * 0.05, 0.78 + u * 0.05],
        hingeArc: [side * 0.10, 0.10, 0.05],
        limbBinding: 'torso',
      });
    }
  }

  // 5C. Limb Muscular Contour Tendons & Chrome Highlights (36 parts across legs & arms!)
  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    const tFrame0 = side < 0 ? rThighL0 : rThighR0;
    const shFrame0 = side < 0 ? rShinL0 : rShinR0;
    const uFrame0 = side < 0 ? rUpperArmL0 : rUpperArmR0;
    const fFrame0 = side < 0 ? rForearmL0 : rForearmR0;

    const tFrame1 = side < 0 ? thighL100 : thighR100;
    const shFrame1 = side < 0 ? shinL100 : shinR100;
    const uFrame1 = side < 0 ? upperArmL100 : upperArmR100;
    const fFrame1 = side < 0 ? forearmL100 : forearmR100;

    const legBind = side < 0 ? 'leg_l' : 'leg_r';
    const shinBind = side < 0 ? 'shin_l' : 'shin_r';
    const armBind = side < 0 ? 'arm_l' : 'arm_r';
    const foreBind = side < 0 ? 'forearm_l' : 'forearm_r';

    // Thigh sculpted muscle bands (5 per leg)
    for (let k = 0; k < 5; k++) {
      const ang = (k / 5) * Math.PI * 2 + 0.25;
      const rOff = 0.14;
      const mat: FuturistRaptorMat =
        k === 0 ? 'futuristLiquidChrome' : k === 2 ? 'futuristBrushedTitanium' : 'futuristVerdigrisBronze';
      add({
        name: `FuturistRaptor_ThighFiber_${sTag}_${k}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: k !== 2,
        geoKind: 'frap_neck_sinew',
        matKey: mat,
        baseScale: [k === 0 ? 0.76 : 1.18, ((tFrame0.len + tFrame1.len) * 0.5) * 0.92, k === 0 ? 0.76 : 1.18],
        truckPos: limbPoint(tFrame0, Math.cos(ang) * rOff, 0.02, Math.sin(ang) * rOff),
        truckRot: tFrame0.rot,
        mechaPos: limbPoint(tFrame1, Math.cos(ang) * rOff, 0.02, Math.sin(ang) * rOff),
        mechaRot: tFrame1.rot,
        window: [0.16, 0.78],
        hingeArc: [side * 0.14, 0.12, -0.10],
        limbBinding: legBind,
      });
    }

    // Shin sculpted muscle bands (5 per leg)
    for (let k = 0; k < 5; k++) {
      const ang = (k / 5) * Math.PI * 2 + 0.18;
      const rOff = 0.095;
      const mat: FuturistRaptorMat =
        k === 1 ? 'futuristLiquidChrome' : k === 3 ? 'futuristBrushedTitanium' : 'futuristVerdigrisBronze';
      add({
        name: `FuturistRaptor_ShinFiber_${sTag}_${k}`,
        group: 'chassis_legs_wings',
        isExteriorArmor: k !== 3,
        geoKind: 'frap_neck_sinew',
        matKey: mat,
        baseScale: [k === 1 ? 0.68 : 1.06, ((shFrame0.len + shFrame1.len) * 0.5) * 0.90, k === 1 ? 0.68 : 1.06],
        truckPos: limbPoint(shFrame0, Math.cos(ang) * rOff, 0.0, Math.sin(ang) * rOff),
        truckRot: shFrame0.rot,
        mechaPos: limbPoint(shFrame1, Math.cos(ang) * rOff, 0.0, Math.sin(ang) * rOff),
        mechaRot: shFrame1.rot,
        window: [0.16, 0.80],
        hingeArc: [side * 0.14, 0.12, -0.14],
        limbBinding: shinBind,
      });
    }

    // Arm & Forearm sculpted tendon fibers (8 per arm: 4 upper, 4 forearm)
    for (let k = 0; k < 8; k++) {
      const isFore = k >= 4;
      const idx = k % 4;
      const ang = (idx / 4) * Math.PI * 2 + 0.35;
      const fr0 = isFore ? fFrame0 : uFrame0;
      const fr1 = isFore ? fFrame1 : uFrame1;
      const rOff = isFore ? 0.072 : 0.092;
      const mat: FuturistRaptorMat =
        idx === 0 ? 'futuristLiquidChrome' : idx === 2 ? 'futuristBrushedTitanium' : 'futuristVerdigrisBronze';
      add({
        name: `FuturistRaptor_ArmFiber_${sTag}_${k}`,
        group: 'smokestack_shoulders',
        isExteriorArmor: idx !== 2,
        geoKind: 'frap_neck_sinew',
        matKey: mat,
        baseScale: [idx === 0 ? 0.64 : 0.96, ((fr0.len + fr1.len) * 0.5) * 0.90, idx === 0 ? 0.64 : 0.96],
        truckPos: limbPoint(fr0, Math.cos(ang) * rOff, 0.0, Math.sin(ang) * rOff),
        truckRot: fr0.rot,
        mechaPos: limbPoint(fr1, Math.cos(ang) * rOff, 0.0, Math.sin(ang) * rOff),
        mechaRot: fr1.rot,
        window: [0.24, 0.86],
        hingeArc: [side * 0.16, 0.14, 0.10],
        limbBinding: isFore ? foreBind : armBind,
      });
    }
  }

  return parts;
}
