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
import type { FullForgePartBlueprint } from './forgeAssembly514';
import type { PartKinematicsSpec, SignatureGroupId } from './forgeKinematics';

/**
 * #10 `sh_baihu` — Gengjin White Tiger · Platinum-Titanium Pounce
 * ("庚金白虎 · 铂钛疾扑" — Italian Futurist Liquid-Metal Speed Sculpture)
 *
 * Pure Three.js museum-grade parametric sculpture faithfully aligned to `10_sh_baihu.jpg`:
 * - Strict 3-metal gallery palette (ZERO emissive neon / ZERO glowing eyes / ZERO boxy slabs):
 *     * `futuristPlatinumWhite`  (~58% parts / ~64% visual area): cold mirror-white platinum-titanium
 *                                outer tiger musculature, roaring sabretooth skull & fangs, primary
 *                                shoulder wing blades, martial cuirass, greaves & visorless tiger-crest helm
 *     * `futuristObsidianChrome` (~25% parts / ~22% visual area): mirror-black chrome open-work
 *                                tiger-stripe ribcage, spine vertebrae, neck sinews, inner torso core & tendons
 *     * `futuristSonicBrass`     (~17% parts / ~14% visual area): champagne-gold 3-blade wing accents,
 *                                wide sweeping sculptural wind-tunnel flank ribbons, sternum & heel spurs
 * - 0% Form: 5.8m pure quadrupedal pouncing sabretooth white tiger sculpture (`10_sh_baihu.jpg`):
 *            both hind paws solidly planted at y=0.00, both powerful forepaws lunging low & forward,
 *            rounded mighty roaring tiger head with curved sabretooth fangs & cupped ears, twin 3-blade
 *            swept shoulder wings, open-work obsidian-chrome ribcage, and 6–8 WIDE sculptural wind ribbons.
 * - 100% Form: Explosive forward-leaning (~28 deg) Gengjin White-Tiger Martial Sovereign sprinter
 *              sculpture (grounded right lunge foot + left push-off foot at y=0.00, dynamic opposite arm
 *              drive, visorless aerodynamic tiger-crest helm, broad platinum cuirass over solid obsidian
 *              core, and swept 3-blade shoulder wings + wide champagne-gold wind-tunnel wakes).
 */

type V = [number, number, number];
type Part = FullForgePartBlueprint;
type FuturistBaihuMat = 'futuristPlatinumWhite' | 'futuristObsidianChrome' | 'futuristSonicBrass';

export const FUTURIST_BAIHU_GEO_KINDS = [
  'fbai_tiger_cranium',
  'fbai_tiger_muzzle',
  'fbai_tiger_jaw',
  'fbai_tiger_fang',
  'fbai_tiger_ear',
  'fbai_tiger_cheek_ruff',
  'fbai_helm_shell',
  'fbai_helm_crest',
  'fbai_neck_mantle',
  'fbai_neck_sinew',
  'fbai_spine_vertebra',
  'fbai_rib_arch',
  'fbai_torso_core',
  'fbai_pec_shield_l',
  'fbai_pec_shield_r',
  'fbai_scapula_shell',
  'fbai_haunch_shell',
  'fbai_sternum_keel',
  'fbai_pelvis_arch',
  'fbai_wing_blade_long',
  'fbai_wing_blade_mid',
  'fbai_wing_blade_short',
  'fbai_ribbon_wide_long',
  'fbai_ribbon_wide_mid',
  'fbai_ribbon_flare',
  'fbai_limb_upper',
  'fbai_limb_lower',
  'fbai_limb_tendon',
  'fbai_muscle_strap',
  'fbai_paw_pad',
  'fbai_paw_claw',
  'fbai_tail_seg',
  'fbai_tail_tip',
] as const;

export type FuturistBaihuGeoKind = (typeof FUTURIST_BAIHU_GEO_KINDS)[number];

/** Exact 100% martial sprinter pivots for reference & optional kinematics sync. */
export const FUTURIST_BAIHU_PIVOTS = {
  pelvisPivot: [0.0, 2.28, -0.02] as V,
  waistPivot: [0.0, 2.78, 0.18] as V,
  chestCenter: [0.0, 3.40, 0.50] as V,
  neckBase: [0.0, 3.76, 0.68] as V,
  headCenter: [0.0, 4.18, 0.94] as V,

  shoulderL: [-0.68, 3.58, 0.48] as V,
  elbowL: [-0.84, 2.92, 0.88] as V,
  wristL: [-0.66, 3.42, 1.48] as V,

  shoulderR: [0.68, 3.56, 0.42] as V,
  elbowR: [0.84, 3.38, -0.34] as V,
  wristR: [0.92, 2.82, -0.92] as V,

  hipR: [0.30, 2.28, 0.04] as V,
  kneeR: [0.40, 1.40, 0.92] as V,
  ankleR: [0.38, 0.34, 0.36] as V,

  hipL: [-0.30, 2.28, -0.06] as V,
  kneeL: [-0.38, 1.22, -0.66] as V,
  ankleL: [-0.40, 0.34, -1.46] as V,
} as const;

// ============================================================================
// 1. PARAMETRIC ORGANIC-METAL SCULPTING KERNEL (Outward-Wound Pure Three.js)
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
      faceNormals[t * 3 + 1] = 1;
      unitFace[t * 3 + 1] = 1;
    }
    for (let k = 0; k < 3; k++) {
      const vi = i0 + k;
      const key = `${Math.round(posAttr.getX(vi) * 4000)},${Math.round(posAttr.getY(vi) * 4000)},${Math.round(posAttr.getZ(vi) * 4000)}`;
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
      const key = `${Math.round(posAttr.getX(vi) * 4000)},${Math.round(posAttr.getY(vi) * 4000)},${Math.round(posAttr.getZ(vi) * 4000)}`;
      const adj = buckets.get(key) ?? [t];
      let nx = 0;
      let ny = 0;
      let nz = 0;
      for (const nt of adj) {
        const dot = ux * unitFace[nt * 3] + uy * unitFace[nt * 3 + 1] + uz * unitFace[nt * 3 + 2];
        if (dot >= cosThresh) {
          nx += faceNormals[nt * 3];
          ny += faceNormals[nt * 3 + 1];
          nz += faceNormals[nt * 3 + 2];
        }
      }
      const nLen = Math.hypot(nx, ny, nz);
      if (nLen > 1e-10) {
        outNormals[vi * 3] = nx / nLen;
        outNormals[vi * 3 + 1] = ny / nLen;
        outNormals[vi * 3 + 2] = nz / nLen;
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

function ensureOutwardWinding(geo: BufferGeometry): BufferGeometry {
  const pos = geo.getAttribute('position');
  const norm = geo.getAttribute('normal');
  if (!pos) return geo;
  let signedVol = 0;
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const cross = new Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i);
    b.fromBufferAttribute(pos, i + 1);
    c.fromBufferAttribute(pos, i + 2);
    cross.crossVectors(b, c);
    signedVol += a.dot(cross) / 6;
  }
  if (signedVol < 0) {
    const arr = pos.array as Float32Array;
    for (let i = 0; i < pos.count; i += 3) {
      const i1 = (i + 1) * 3;
      const i2 = (i + 2) * 3;
      for (let k = 0; k < 3; k++) {
        const tmp = arr[i1 + k];
        arr[i1 + k] = arr[i2 + k];
        arr[i2 + k] = tmp;
      }
    }
    pos.needsUpdate = true;
    if (norm) {
      const narr = norm.array as Float32Array;
      for (let i = 0; i < norm.count; i += 3) {
        const i1 = (i + 1) * 3;
        const i2 = (i + 2) * 3;
        for (let k = 0; k < 3; k++) {
          const tmp = narr[i1 + k];
          narr[i1 + k] = narr[i2 + k];
          narr[i2 + k] = tmp;
        }
      }
      for (let i = 0; i < narr.length; i++) narr[i] = -narr[i];
      norm.needsUpdate = true;
    }
  }
  return geo;
}

function mergeGeos(geos: BufferGeometry[]): BufferGeometry {
  let totalVerts = 0;
  for (const g of geos) totalVerts += g.getAttribute('position').count;
  const pos = new Float32Array(totalVerts * 3);
  const norm = new Float32Array(totalVerts * 3);
  let offset = 0;
  for (const g of geos) {
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    pos.set(p.array as Float32Array, offset * 3);
    norm.set(n.array as Float32Array, offset * 3);
    offset += p.count;
    g.dispose();
  }
  const out = new BufferGeometry();
  out.setAttribute('position', new Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new Float32BufferAttribute(norm, 3));
  out.computeBoundingBox();
  out.computeBoundingSphere();
  return out;
}

function sculptedBodyShell(opts: {
  uSegs: number;
  vSegs: number;
  creaseDeg?: number;
  evalSurface: (u: number, theta: number) => V;
}): BufferGeometry {
  const { uSegs, vSegs, evalSurface } = opts;
  const rings: V[][] = [];
  for (let i = 0; i <= uSegs; i++) {
    const u = i / uSegs;
    const ring: V[] = [];
    for (let j = 0; j < vSegs; j++) {
      const theta = (j / vSegs) * Math.PI * 2;
      ring.push(evalSurface(u, theta));
    }
    rings.push(ring);
  }

  const verts: number[] = [];
  const pushTri = (p0: V, p1: V, p2: V) => {
    verts.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);
  };

  for (let i = 0; i < uSegs; i++) {
    const r0 = rings[i];
    const r1 = rings[i + 1];
    for (let j = 0; j < vSegs; j++) {
      const jn = (j + 1) % vSegs;
      pushTri(r0[j], r1[j], r1[jn]);
      pushTri(r0[j], r1[jn], r0[jn]);
    }
  }

  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(verts, 3));
  return ensureOutwardWinding(computeSmoothCreasedNormals(geo, opts.creaseDeg ?? 70));
}

function sweepOrganicCurve(opts: {
  points: V[];
  uSegs: number;
  vSegs: number;
  upHint?: V;
  creaseDeg?: number;
  twistFn?: (u: number) => number;
  profile: (u: number, theta: number) => [number, number];
}): BufferGeometry {
  const curve = new CatmullRomCurve3(
    opts.points.map((p) => new Vector3(...p)),
    false,
    'centripetal'
  );
  const { uSegs, vSegs, profile } = opts;
  const upHint = new Vector3(...(opts.upHint ?? [0, 1, 0])).normalize();

  const rings: V[][] = [];
  let prevX = new Vector3();
  let prevY = new Vector3();

  for (let i = 0; i <= uSegs; i++) {
    const u = i / uSegs;
    const pt = curve.getPointAt(u);
    const tan = curve.getTangentAt(u).normalize();

    let xAxis: Vector3;
    let yAxis: Vector3;
    if (i === 0) {
      yAxis = upHint.clone().addScaledVector(tan, -upHint.dot(tan));
      if (yAxis.lengthSq() < 1e-6) yAxis = new Vector3(1, 0, 0).addScaledVector(tan, -tan.x);
      yAxis.normalize();
      xAxis = yAxis.clone().cross(tan).normalize();
      yAxis = tan.clone().cross(xAxis).normalize();
    } else {
      xAxis = prevX.clone().addScaledVector(tan, -prevX.dot(tan));
      if (xAxis.lengthSq() < 1e-6) xAxis = prevY.clone().cross(tan);
      xAxis.normalize();
      yAxis = tan.clone().cross(xAxis).normalize();
    }
    prevX = xAxis;
    prevY = yAxis;

    const tw = opts.twistFn ? opts.twistFn(u) : 0;
    const ct = Math.cos(tw);
    const st = Math.sin(tw);
    const rx = xAxis.clone().multiplyScalar(ct).addScaledVector(yAxis, st);
    const ry = yAxis.clone().multiplyScalar(ct).addScaledVector(xAxis, -st);

    const ring: V[] = [];
    for (let j = 0; j < vSegs; j++) {
      const theta = (j / vSegs) * Math.PI * 2;
      const [px, py] = profile(u, theta);
      ring.push([
        pt.x + rx.x * px + ry.x * py,
        pt.y + rx.y * px + ry.y * py,
        pt.z + rx.z * px + ry.z * py,
      ]);
    }
    rings.push(ring);
  }

  const verts: number[] = [];
  const pushTri = (p0: V, p1: V, p2: V) => {
    verts.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2]);
  };

  for (let i = 0; i < uSegs; i++) {
    const r0 = rings[i];
    const r1 = rings[i + 1];
    for (let j = 0; j < vSegs; j++) {
      const jn = (j + 1) % vSegs;
      pushTri(r0[j], r1[j], r1[jn]);
      pushTri(r0[j], r1[jn], r0[jn]);
    }
  }

  // Cap both ends cleanly
  const capEnd = (ring: V[], flip: boolean) => {
    let cx = 0;
    let cy = 0;
    let cz = 0;
    for (const p of ring) {
      cx += p[0];
      cy += p[1];
      cz += p[2];
    }
    const center: V = [cx / ring.length, cy / ring.length, cz / ring.length];
    for (let j = 0; j < ring.length; j++) {
      const jn = (j + 1) % ring.length;
      if (flip) pushTri(center, ring[jn], ring[j]);
      else pushTri(center, ring[j], ring[jn]);
    }
  };
  capEnd(rings[0], true);
  capEnd(rings[rings.length - 1], false);

  const geo = new BufferGeometry();
  geo.setAttribute('position', new Float32BufferAttribute(verts, 3));
  return ensureOutwardWinding(computeSmoothCreasedNormals(geo, opts.creaseDeg ?? 66));
}

// ============================================================================
// 2. 33 HIGH-RESOLUTION MUSEUM-GRADE `fbai_*` GEOMETRY FACTORIES
// ============================================================================

function makeTigerCranium(): BufferGeometry {
  // Broad, powerful, rounded domed feline tiger cranium with sculpted brow ridges & cheek flare
  return sculptedBodyShell({
    uSegs: 22,
    vSegs: 24,
    creaseDeg: 70,
    evalSurface: (u, theta) => {
      const phi = u * Math.PI; // u=0 back occiput -> u=1 brow/snout bridge
      const sinP = Math.sin(phi);
      const ct = Math.cos(theta); // X width
      const st = Math.sin(theta); // Y height
      const z = (u - 0.45) * 0.62;
      // Wide zygomatic cheekbones around u=0.55, bold muscular crown, slight orbital indent
      const cheekFlare = 1 + 0.24 * Math.exp(-Math.pow((u - 0.56) / 0.24, 2));
      const browArch = st > 0.2 ? 0.045 * Math.exp(-Math.pow((u - 0.72) / 0.16, 2)) * st : 0;
      const orbitIndent =
        st > -0.1 && st < 0.45 && Math.abs(ct) > 0.45
          ? -0.028 * Math.exp(-Math.pow((u - 0.74) / 0.14, 2))
          : 0;
      const rx = (0.245 * Math.pow(sinP, 0.58) * cheekFlare + orbitIndent) * (1 - Math.max(0, u - 0.72) * 0.42);
      const ry = (st >= 0 ? 0.225 : 0.165) * Math.pow(sinP, 0.58) + browArch;
      const yShift = 0.03 * Math.sin(phi) - 0.03 * u;
      return [ct * Math.max(0.008, rx), st * Math.max(0.008, ry) + yShift, z];
    },
  });
}

function makeTigerMuzzle(): BufferGeometry {
  // Strong, wide, rounded feline muzzle & nasal bridge with sculpted whisker pads (NEVER pointy!)
  return sculptedBodyShell({
    uSegs: 18,
    vSegs: 22,
    creaseDeg: 68,
    evalSurface: (u, theta) => {
      const phi = u * Math.PI;
      const sinP = Math.sin(phi);
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const z = (u - 0.35) * 0.38;
      // Broad feline whisker-pad swell at lower sides
      const whiskerSwell = st < 0.2 ? 0.034 * Math.pow(Math.abs(ct), 1.4) * sinP : 0;
      const noseFlat = u > 0.78 ? 1 - (u - 0.78) * 0.55 : 1;
      const rx = (0.162 * Math.pow(sinP, 0.52) + whiskerSwell) * noseFlat;
      const ry = (st >= 0 ? 0.128 : 0.095) * Math.pow(sinP, 0.55) * noseFlat;
      return [ct * rx, st * ry - 0.02 * u, z];
    },
  });
}

function makeTigerJaw(): BufferGeometry {
  // Open roaring lower tiger jaw with heavy sculpted chin
  return sweepOrganicCurve({
    points: [
      [0, 0.02, -0.18],
      [0, -0.02, -0.02],
      [0, -0.04, 0.12],
      [0, -0.01, 0.24],
    ],
    uSegs: 16,
    vSegs: 16,
    upHint: [0, 1, 0],
    creaseDeg: 64,
    profile: (u, theta) => {
      const taper = 0.72 + 0.36 * Math.sin(u * Math.PI) - u * 0.22;
      const w = 0.125 * taper;
      const h = 0.062 * taper;
      return [Math.cos(theta) * w, Math.sin(theta) * h];
    },
  });
}

function makeTigerFang(): BufferGeometry {
  // Iconic sweeping curved sabretooth canine fang (sharp, sculptural, slightly compressed blade)
  return sweepOrganicCurve({
    points: [
      [0, 0.06, 0.02],
      [0, -0.02, 0.032],
      [0, -0.11, 0.014],
      [0, -0.19, -0.024],
    ],
    uSegs: 16,
    vSegs: 12,
    upHint: [0, 0, 1],
    creaseDeg: 46,
    profile: (u, theta) => {
      const t = Math.max(0.04, 1 - Math.pow(u, 1.35));
      return [Math.cos(theta) * 0.018 * t, Math.sin(theta) * 0.028 * t];
    },
  });
}

function makeTigerEar(): BufferGeometry {
  // Cupped, rounded-tip feline tiger ear
  return sculptedBodyShell({
    uSegs: 14,
    vSegs: 16,
    creaseDeg: 64,
    evalSurface: (u, theta) => {
      const phi = u * Math.PI;
      const sinP = Math.sin(phi);
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const y = u * 0.19 - 0.04;
      const rx = 0.072 * Math.pow(sinP, 0.62) * (1 - u * 0.30);
      const rz = (st > 0 ? 0.018 : 0.056) * Math.pow(sinP, 0.65);
      const cup = st > 0 ? -0.018 * sinP : 0;
      return [ct * rx, y, st * rz + cup - u * 0.045];
    },
  });
}

function makeTigerCheekRuff(): BufferGeometry {
  // Regal swept layered tiger cheekbone/jowl mane plate (X-centered, mirrored via -side * yaw!)
  return sweepOrganicCurve({
    points: [
      [0.0, 0.03, 0.19],
      [0.0, 0.01, 0.05],
      [0.0, -0.02, -0.08],
      [0.0, -0.04, -0.19],
    ],
    uSegs: 16,
    vSegs: 14,
    upHint: [0, 1, 0],
    creaseDeg: 54,
    profile: (u, theta) => {
      const env = Math.sin(Math.pow(u, 0.72) * Math.PI);
      const rx = 0.028 + 0.022 * env;
      const ry = 0.072 * (0.28 + 0.78 * env);
      return [Math.cos(theta) * rx, Math.sin(theta) * ry];
    },
  });
}

function makeHelmShell(): BufferGeometry {
  // Visorless aerodynamic martial sovereign tiger-helm (sleek Boccioni racing crown)
  return sculptedBodyShell({
    uSegs: 20,
    vSegs: 24,
    creaseDeg: 70,
    evalSurface: (u, theta) => {
      const phi = u * Math.PI;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const y = -cosP * 0.255;
      const frontMask = Math.max(0, st);
      const rearOcciput = Math.max(0, -st);
      const jawPinch = 1 - Math.pow(Math.max(0, 0.56 - u), 1.3) * 0.44;
      const rx = (0.184 * sinP + 0.010) * jawPinch * (1 - frontMask * 0.14);
      const rzFront = 0.242 * sinP * (0.98 + 0.16 * (1 - u));
      const rzBack = 0.305 * sinP * (0.82 + 0.40 * Math.pow(u, 0.78));
      const z = st >= 0 ? st * rzFront : st * rzBack;
      const browSweep = -0.068 * (u - 0.42) + 0.034 * frontMask * Math.sin(u * Math.PI);
      const rearLift = rearOcciput * 0.084 * Math.pow(u, 1.15);
      return [ct * rx, y + rearLift, z + browSweep];
    },
  });
}

function makeHelmCrest(): BufferGeometry {
  // Swept dorsal aerodynamic sovereign crest fin
  return sweepOrganicCurve({
    points: [
      [0, 0.11, 0.16],
      [0, 0.22, 0.04],
      [0, 0.26, -0.16],
      [0, 0.23, -0.40],
      [0, 0.17, -0.62],
    ],
    uSegs: 22,
    vSegs: 14,
    upHint: [0, 1, 0],
    creaseDeg: 52,
    profile: (u, theta) => {
      const env = Math.min(1, u / 0.20) * (1 - Math.pow(u, 2.4) * 0.90);
      const w = 0.135 * env;
      const h = 0.046 * env;
      return [Math.cos(theta) * w, Math.sin(theta) * h];
    },
  });
}

function makeNeckMantle(): BufferGeometry {
  // Broad muscular platinum-titanium tiger neck mantle
  return sweepOrganicCurve({
    points: [
      [0, -0.04, -0.38],
      [0, 0.05, -0.10],
      [0, 0.06, 0.16],
      [0, -0.02, 0.38],
    ],
    uSegs: 18,
    vSegs: 18,
    upHint: [0, 1, 0],
    creaseDeg: 70,
    profile: (u, theta) => {
      const belly = 0.72 + 0.36 * Math.sin(u * Math.PI);
      return [Math.cos(theta) * 0.24 * belly, Math.sin(theta) * 0.16 * belly];
    },
  });
}

function makeNeckSinew(): BufferGeometry {
  // Taut obsidian-chrome cervical muscle tendon
  return sweepOrganicCurve({
    points: [
      [0, 0.0, -0.32],
      [0.012, 0.025, -0.10],
      [0.010, 0.020, 0.10],
      [0, 0.0, 0.32],
    ],
    uSegs: 14,
    vSegs: 10,
    upHint: [0, 1, 0],
    creaseDeg: 68,
    profile: (u, theta) => {
      const belly = 0.74 + 0.38 * Math.sin(u * Math.PI);
      return [Math.cos(theta) * 0.046 * belly, Math.sin(theta) * 0.036 * belly];
    },
  });
}

function makeSpineVertebra(): BufferGeometry {
  // Sculpted obsidian-chrome dorsal vertebra with raised spinous fin
  return sculptedBodyShell({
    uSegs: 14,
    vSegs: 16,
    creaseDeg: 56,
    evalSurface: (u, theta) => {
      const phi = u * Math.PI;
      const sinP = Math.sin(phi);
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const z = (u - 0.5) * 0.17;
      const dorsalFin = st > 0.35 ? 0.075 * Math.pow(st - 0.35, 1.4) * sinP : 0;
      const rx = 0.115 * Math.pow(sinP, 0.55);
      const ry = 0.095 * Math.pow(sinP, 0.55) + dorsalFin;
      return [ct * rx, st * ry, z];
    },
  });
}

function makeRibArch(): BufferGeometry {
  // Bold curved anatomical open-work tiger-stripe rib (positive +X half, mirrored via Ry(PI))
  return sweepOrganicCurve({
    points: [
      [0.06, 0.32, 0.02],
      [0.28, 0.24, 0.0],
      [0.37, 0.02, -0.02],
      [0.27, -0.22, 0.01],
      [0.06, -0.30, 0.04],
    ],
    uSegs: 20,
    vSegs: 12,
    upHint: [0, 0, 1],
    creaseDeg: 54,
    profile: (u, theta) => {
      const env = 0.62 + 0.52 * Math.sin(u * Math.PI);
      return [Math.cos(theta) * 0.034 * env, Math.sin(theta) * 0.026 * env];
    },
  });
}

function makeTorsoCore(): BufferGeometry {
  // Solid sculpted obsidian-chrome anatomical inner thorax & 6-pack core (prevents hollow X-ray in 100%!)
  return sculptedBodyShell({
    uSegs: 20,
    vSegs: 22,
    creaseDeg: 72,
    evalSurface: (u, theta) => {
      const phi = u * Math.PI;
      const sinP = Math.sin(phi);
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const y = (u - 0.5) * 1.12;
      // Athletic V-taper: broader upper chest, narrow muscular waist
      const vTaper = 0.72 + 0.42 * Math.pow(u, 0.85);
      const rx = 0.30 * Math.pow(sinP, 0.52) * vTaper;
      const rz = (st > 0 ? 0.23 : 0.19) * Math.pow(sinP, 0.52) * (0.86 + 0.24 * u);
      return [ct * rx, y, st * rz];
    },
  });
}

function makePecShield(side: -1 | 1): BufferGeometry {
  // Broad, heroic, smoothly domed platinum-titanium pectoral cuirass half
  return sculptedBodyShell({
    uSegs: 20,
    vSegs: 22,
    creaseDeg: 72,
    evalSurface: (u, theta) => {
      const phi = u * Math.PI;
      const sinP = Math.sin(phi);
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const x = side * ((u - 0.40) * 0.52);
      const yCenter = 0.044 * u + 0.030 * Math.sin(u * Math.PI);
      const ry = (0.265 * (1 - u * 0.20) + 0.034) * Math.pow(sinP, 0.52);
      const y = yCenter + ct * ry;
      const wrapZ = -0.185 * Math.pow(u, 1.6);
      const frontDome = st >= 0 ? 0.175 * Math.pow(sinP, 0.56) * (1 - Math.abs(ct) * 0.16) : 0.074 * sinP;
      const z = wrapZ + st * frontDome;
      return [x, y, z];
    },
  });
}

function makeScapulaShell(): BufferGeometry {
  // Elongated muscular teardrop shoulder/scapula carapace (Z-symmetric, NOT a ball!)
  return sculptedBodyShell({
    uSegs: 20,
    vSegs: 22,
    creaseDeg: 72,
    evalSurface: (u, theta) => {
      const phi = u * Math.PI;
      const sinP = Math.sin(phi);
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const y = (u - 0.5) * 0.72;
      const z = (u - 0.5) * 0.34;
      const env = Math.pow(sinP, 0.56);
      const rx = (ct > 0 ? 0.17 : 0.085) * env;
      const rz = 0.25 * env;
      return [ct * rx + 0.08 * env, y, z + st * rz];
    },
  });
}

function makeHaunchShell(): BufferGeometry {
  // Powerful elongated feline hind-thigh muscular carapace (Z-symmetric, sculptural teardrop!)
  return sculptedBodyShell({
    uSegs: 20,
    vSegs: 22,
    creaseDeg: 72,
    evalSurface: (u, theta) => {
      const phi = u * Math.PI;
      const sinP = Math.sin(phi);
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const y = (u - 0.5) * 0.78;
      const z = (0.5 - u) * 0.26;
      const env = Math.pow(sinP, 0.56);
      const rx = (ct > 0 ? 0.18 : 0.09) * env;
      const rz = 0.27 * env;
      return [ct * rx + 0.08 * env, y, z + st * rz];
    },
  });
}

function makeSternumKeel(): BufferGeometry {
  // Swept champagne-gold & platinum chest/sternum prow
  return sweepOrganicCurve({
    points: [
      [0, -0.06, -0.44],
      [0, -0.10, -0.08],
      [0, -0.02, 0.24],
      [0, 0.12, 0.50],
    ],
    uSegs: 18,
    vSegs: 16,
    upHint: [0, 1, 0],
    creaseDeg: 58,
    profile: (u, theta) => {
      const env = 0.45 + 0.65 * Math.sin(u * Math.PI);
      return [Math.cos(theta) * 0.15 * env, Math.sin(theta) * 0.085 * env];
    },
  });
}

function makePelvisArch(): BufferGeometry {
  // Sculpted iliac hip & pelvis arch
  return sweepOrganicCurve({
    points: [
      [-0.36, -0.06, 0.04],
      [-0.20, 0.06, 0.08],
      [0.0, 0.09, 0.04],
      [0.20, 0.06, 0.08],
      [0.36, -0.06, 0.04],
    ],
    uSegs: 20,
    vSegs: 16,
    upHint: [0, 1, 0],
    creaseDeg: 64,
    profile: (u, theta) => {
      const env = 0.65 + 0.45 * Math.sin(u * Math.PI);
      return [Math.cos(theta) * 0.11 * env, Math.sin(theta) * 0.14 * env];
    },
  });
}

function makeWingBlade(length: number, maxWidth: number, thickness: number): BufferGeometry {
  // Razor-edged swept metallic feather-blade (iconic 3-blade shoulder wings in 10_sh_baihu.jpg!)
  // Extends from origin [0,0,0] cleanly along -Z & slightly +Y!
  return sweepOrganicCurve({
    points: [
      [0, 0.0, 0.0],
      [0, length * 0.12, -length * 0.28],
      [0, length * 0.22, -length * 0.62],
      [0, length * 0.26, -length * 1.0],
    ],
    uSegs: 24,
    vSegs: 14,
    upHint: [0, 1, 0],
    creaseDeg: 34,
    profile: (u, theta) => {
      // Sharp tapered airfoil blade: broad sculptural chord tapering cleanly to razor needle tip
      const rootIn = Math.min(1, 0.35 + u * 3.8);
      const tipOut = Math.pow(Math.max(0.015, 1 - u), 0.72);
      const chord = maxWidth * rootIn * tipOut * (1 + 0.18 * Math.sin(u * Math.PI));
      const thick = thickness * rootIn * Math.pow(Math.max(0.02, 1 - u), 0.85);
      const c = Math.cos(theta);
      const s = Math.sin(theta);
      // Diamond/lens airfoil cross-section: wide in Y (vertical blade), razor thin in X!
      const px = Math.sign(c) * Math.pow(Math.abs(c), 0.85) * thick;
      const py = s * chord;
      return [px, py];
    },
  });
}

function makeWideWindRibbon(length: number, maxWidth: number, archY: number, twistRad: number): BufferGeometry {
  // WIDE, BOLD, SCULPTURAL BOCCIONI WIND-TUNNEL METAL RIBBON (X-centered along -Z!)
  // Never spaghetti: broad sculpted ribbon face catching clean gallery metallic reflections!
  return sweepOrganicCurve({
    points: [
      [0, 0.0, 0.0],
      [0, archY * 0.85, -length * 0.26],
      [0, archY * 0.35, -length * 0.56],
      [0, archY * 0.75, -length * 0.82],
      [0, archY * 0.45, -length * 1.0],
    ],
    uSegs: 32,
    vSegs: 14,
    upHint: [0, 1, 0],
    creaseDeg: 36,
    twistFn: (u) => Math.sin(u * Math.PI * 1.15) * twistRad,
    profile: (u, theta) => {
      const rootIn = Math.min(1, 0.42 + u * 3.2);
      const tipOut = Math.pow(Math.max(0.012, 1 - u), 0.88);
      const w = maxWidth * rootIn * tipOut * (0.85 + 0.30 * Math.sin(u * Math.PI));
      const t = 0.022 * rootIn * Math.pow(Math.max(0.05, 1 - u), 0.75);
      return [Math.cos(theta) * w, Math.sin(theta) * t];
    },
  });
}

function makeLimbUpper(): BufferGeometry {
  // Expressive teardrop muscular biceps / quadriceps shell aligned along Z [-0.42..+0.42]
  return sculptedBodyShell({
    uSegs: 20,
    vSegs: 20,
    creaseDeg: 72,
    evalSurface: (u, theta) => {
      const phi = u * Math.PI;
      const sinP = Math.sin(phi);
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const z = (u - 0.5) * 0.84;
      // Full muscular belly biased toward upper-mid (u ~ 0.38)
      const belly = 0.76 + 0.46 * Math.exp(-Math.pow((u - 0.38) / 0.30, 2));
      const rx = 0.145 * Math.pow(sinP, 0.52) * belly;
      const ry = (st > 0 ? 0.185 : 0.135) * Math.pow(sinP, 0.52) * belly;
      return [ct * rx, st * ry, z];
    },
  });
}

function makeLimbLower(): BufferGeometry {
  // Sleek tapered forearm / shin greave muscular shell aligned along Z [-0.40..+0.40]
  return sculptedBodyShell({
    uSegs: 20,
    vSegs: 18,
    creaseDeg: 70,
    evalSurface: (u, theta) => {
      const phi = u * Math.PI;
      const sinP = Math.sin(phi);
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const z = (u - 0.5) * 0.80;
      const taper = 1.15 - u * 0.48;
      const rx = 0.108 * Math.pow(sinP, 0.52) * taper;
      const ry = (st > 0 ? 0.135 : 0.105) * Math.pow(sinP, 0.52) * taper;
      return [ct * rx, st * ry, z];
    },
  });
}

function makeLimbTendon(): BufferGeometry {
  // Taut obsidian-chrome inner hamstring / flexor tendon
  return sweepOrganicCurve({
    points: [
      [0, 0, -0.38],
      [0, 0.025, -0.10],
      [0, 0.018, 0.14],
      [0, 0, 0.38],
    ],
    uSegs: 14,
    vSegs: 10,
    upHint: [0, 1, 0],
    creaseDeg: 68,
    profile: (u, theta) => {
      const env = 0.72 + 0.38 * Math.sin(u * Math.PI);
      return [Math.cos(theta) * 0.048 * env, Math.sin(theta) * 0.042 * env];
    },
  });
}

function makeMuscleStrap(): BufferGeometry {
  // Broad sculpted flowing metallic muscle wrap (X-centered)
  return sweepOrganicCurve({
    points: [
      [0, -0.02, -0.36],
      [0, 0.06, -0.10],
      [0, 0.05, 0.14],
      [0, -0.02, 0.36],
    ],
    uSegs: 18,
    vSegs: 14,
    upHint: [0, 1, 0],
    creaseDeg: 62,
    profile: (u, theta) => {
      const env = 0.42 + 0.62 * Math.sin(u * Math.PI);
      return [Math.cos(theta) * 0.095 * env, Math.sin(theta) * 0.032 * env];
    },
  });
}

function makePawPad(): BufferGeometry {
  // Massive sculpted tiger paw / grounded martial boot with FLAT sole at y = -0.058!
  return sculptedBodyShell({
    uSegs: 16,
    vSegs: 20,
    creaseDeg: 64,
    evalSurface: (u, theta) => {
      const phi = u * Math.PI;
      const sinP = Math.sin(phi);
      const ct = Math.cos(theta);
      const st = Math.sin(theta);
      const z = (u - 0.42) * 0.36;
      const rx = 0.155 * Math.pow(sinP, 0.54) * (0.86 + 0.28 * u);
      const rawY = st * (st >= 0 ? 0.115 : 0.060) * Math.pow(sinP, 0.54);
      const y = Math.max(-0.058, rawY);
      return [ct * rx, y, z];
    },
  });
}

function makePawClaw(): BufferGeometry {
  // Sculpted curved tiger toe & razor-sharp metallic claw
  return sweepOrganicCurve({
    points: [
      [0, 0.028, -0.04],
      [0, 0.038, 0.05],
      [0, 0.012, 0.13],
      [0, -0.036, 0.175],
    ],
    uSegs: 14,
    vSegs: 10,
    upHint: [0, 1, 0],
    creaseDeg: 52,
    profile: (u, theta) => {
      const t = Math.max(0.06, 1 - Math.pow(u, 1.45) * 0.92);
      return [Math.cos(theta) * 0.028 * t, Math.sin(theta) * 0.034 * t];
    },
  });
}

function makeTailSeg(): BufferGeometry {
  // Sleek tapered articulated tiger tail vertebra segment
  return sweepOrganicCurve({
    points: [
      [0, 0, -0.085],
      [0, 0.008, 0.0],
      [0, 0, 0.085],
    ],
    uSegs: 10,
    vSegs: 14,
    upHint: [0, 1, 0],
    creaseDeg: 68,
    profile: (u, theta) => {
      const env = 0.84 + 0.24 * Math.sin(u * Math.PI);
      return [Math.cos(theta) * 0.064 * env, Math.sin(theta) * 0.058 * env];
    },
  });
}

function makeTailTip(): BufferGeometry {
  // Graceful sculpted flared tiger tail tip blade
  return sweepOrganicCurve({
    points: [
      [0, 0, -0.10],
      [0, 0.015, 0.02],
      [0, 0.055, 0.14],
      [0, 0.11, 0.26],
    ],
    uSegs: 16,
    vSegs: 14,
    upHint: [0, 1, 0],
    creaseDeg: 58,
    profile: (u, theta) => {
      const env = 0.65 + 0.45 * Math.sin(u * Math.PI) * (1 - u * 0.4);
      const tip = Math.max(0.05, 1 - Math.pow(u, 2.2) * 0.92);
      return [Math.cos(theta) * 0.058 * env * tip, Math.sin(theta) * 0.044 * env * tip];
    },
  });
}

export const FUTURIST_BAIHU_GEO_FACTORIES: Record<FuturistBaihuGeoKind, () => BufferGeometry> = {
  fbai_tiger_cranium: makeTigerCranium,
  fbai_tiger_muzzle: makeTigerMuzzle,
  fbai_tiger_jaw: makeTigerJaw,
  fbai_tiger_fang: makeTigerFang,
  fbai_tiger_ear: makeTigerEar,
  fbai_tiger_cheek_ruff: makeTigerCheekRuff,
  fbai_helm_shell: makeHelmShell,
  fbai_helm_crest: makeHelmCrest,
  fbai_neck_mantle: makeNeckMantle,
  fbai_neck_sinew: makeNeckSinew,
  fbai_spine_vertebra: makeSpineVertebra,
  fbai_rib_arch: makeRibArch,
  fbai_torso_core: makeTorsoCore,
  fbai_pec_shield_l: () => makePecShield(-1),
  fbai_pec_shield_r: () => makePecShield(1),
  fbai_scapula_shell: makeScapulaShell,
  fbai_haunch_shell: makeHaunchShell,
  fbai_sternum_keel: makeSternumKeel,
  fbai_pelvis_arch: makePelvisArch,
  fbai_wing_blade_long: () => makeWingBlade(1.75, 0.22, 0.026),
  fbai_wing_blade_mid: () => makeWingBlade(1.32, 0.18, 0.024),
  fbai_wing_blade_short: () => makeWingBlade(0.92, 0.145, 0.022),
  fbai_ribbon_wide_long: () => makeWideWindRibbon(2.55, 0.175, 0.36, 0.72),
  fbai_ribbon_wide_mid: () => makeWideWindRibbon(1.88, 0.155, 0.26, 0.58),
  fbai_ribbon_flare: () => makeWideWindRibbon(1.12, 0.125, 0.18, 0.40),
  fbai_limb_upper: makeLimbUpper,
  fbai_limb_lower: makeLimbLower,
  fbai_limb_tendon: makeLimbTendon,
  fbai_muscle_strap: makeMuscleStrap,
  fbai_paw_pad: makePawPad,
  fbai_paw_claw: makePawClaw,
  fbai_tail_seg: makeTailSeg,
  fbai_tail_tip: makeTailTip,
};

export function createFuturistBaihuGeometries(): Record<FuturistBaihuGeoKind, BufferGeometry> {
  const out = {} as Record<FuturistBaihuGeoKind, BufferGeometry>;
  for (const kind of FUTURIST_BAIHU_GEO_KINDS) {
    out[kind] = FUTURIST_BAIHU_GEO_FACTORIES[kind]();
  }
  return out;
}

// ============================================================================
// 3. PLACEMENT & CURVE FRAME HELPERS
// ============================================================================

const asPos = (v: Vector3): V => [v.x, v.y, v.z];
const asRot = (v: Euler): V => [v.x, v.y, v.z];

function addV(a: V, b: V): V {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function alignSegment(a: V, b: V, upHint: V = [0, 1, 0]): { pos: V; rot: V; len: number } {
  const va = new Vector3(...a);
  const vb = new Vector3(...b);
  const mid = va.clone().lerp(vb, 0.5);
  const zAxis = vb.clone().sub(va);
  const len = zAxis.length();
  if (len < 1e-5) zAxis.set(0, 0, 1);
  else zAxis.divideScalar(len);
  const up = new Vector3(...upHint);
  let yAxis = up.clone().addScaledVector(zAxis, -up.dot(zAxis));
  if (yAxis.lengthSq() < 1e-6) yAxis = new Vector3(1, 0, 0).addScaledVector(zAxis, -zAxis.x);
  yAxis.normalize();
  const xAxis = yAxis.clone().cross(zAxis).normalize();
  const yOrtho = zAxis.clone().cross(xAxis).normalize();
  const eul = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(xAxis, yOrtho, zAxis), 'XYZ');
  return { pos: asPos(mid), rot: asRot(eul), len };
}

function curveFrame(curve: CatmullRomCurve3, u: number, upHint: V = [0, 1, 0]) {
  const t = Math.max(0, Math.min(1, u));
  const position = curve.getPointAt(t);
  const z = curve.getTangentAt(t).normalize();
  const up = new Vector3(...upHint);
  let y = up.clone().addScaledVector(z, -up.dot(z));
  if (y.lengthSq() < 1e-6) y = new Vector3(0, 0, 1).addScaledVector(z, -z.z);
  y.normalize();
  const x = y.clone().cross(z).normalize();
  const yOrtho = z.clone().cross(x).normalize();
  const rotation = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(x, yOrtho, z), 'XYZ');
  return { position, x, y: yOrtho, z, rotation };
}

// ============================================================================
// 4. FULL FUTURIST BAIHU SCULPTURE BLUEPRINT (~286 Purposeful Museum Parts)
// ============================================================================

export function buildFuturistBaihuBlueprints(): Part[] {
  const parts: Part[] = [];
  let nextId = 0;

  const push = (spec: {
    name: string;
    group: SignatureGroupId;
    isExteriorArmor?: boolean;
    geoKind: FuturistBaihuGeoKind;
    matKey: FuturistBaihuMat;
    baseScale: V;
    truckPos: V;
    truckRot: V;
    mechaPos: V;
    mechaRot: V;
    window: [number, number];
    hingeArc?: V;
    spinRole?: Part['spinRole'];
    beastAnim?: Part['beastAnim'];
    limbBinding: PartKinematicsSpec['limbBinding'];
  }) => {
    const bs: V = [
      Math.max(0.24, spec.baseScale[0]),
      Math.max(0.24, spec.baseScale[1]),
      Math.max(0.24, spec.baseScale[2]),
    ];
    parts.push({
      id: nextId++,
      name: spec.name,
      group: spec.group,
      isExteriorArmor: spec.isExteriorArmor ?? true,
      geoKind: spec.geoKind as Part['geoKind'],
      matKey: spec.matKey as Part['matKey'],
      baseScale: bs,
      truckPos: spec.truckPos,
      truckRot: spec.truckRot,
      mechaPos: spec.mechaPos,
      mechaRot: spec.mechaRot,
      window: spec.window,
      hingeArc: spec.hingeArc ?? [0, 0.14, 0.10],
      spinRole: spec.spinRole,
      beastAnim: spec.beastAnim,
      limbBinding: spec.limbBinding,
    });
  };

  // Beast spine curve (powerful arched pouncing tiger: neck [1.96, 1.88] -> arched back -> haunch [1.56, -1.35])
  const beastSpine = new CatmullRomCurve3(
    [
      new Vector3(0, 1.92, 1.76),
      new Vector3(0, 1.98, 1.06),
      new Vector3(0, 1.86, 0.24),
      new Vector3(0, 1.78, -0.58),
      new Vector3(0, 1.56, -1.32),
    ],
    false,
    'centripetal'
  );

  // Mecha spine curve (explosive ~28 deg forward-leaning martial sovereign sprinter!)
  const mechaSpine = new CatmullRomCurve3(
    [
      new Vector3(0, 3.84, 0.72),
      new Vector3(0, 3.46, 0.50),
      new Vector3(0, 3.04, 0.30),
      new Vector3(0, 2.64, 0.12),
      new Vector3(0, 2.26, -0.02),
    ],
    false,
    'centripetal'
  );

  const headPivotB: V = [0, 1.92, 1.82];

  // ==========================================================================
  // A. ROARING SABRETOOTH TIGER HEAD (0%) & VISORLESS MARTIAL SOVEREIGN HELM (100%)
  //    In 100% form: Tiger skull & muzzle fold cleanly INTO the heroic chest cuirass
  //    (zero awkward floating mini-head!), while the sleek sovereign helm crowns the body!
  // ==========================================================================
  push({
    name: 'FuturistBaihuHead_Cranium',
    group: 'windshield_matrix',
    geoKind: 'fbai_tiger_cranium',
    matKey: 'futuristPlatinumWhite',
    baseScale: [1.34, 1.30, 1.32],
    truckPos: [0, 1.92, 2.02],
    truckRot: [0.16, 0, 0],
    mechaPos: [0, 3.44, 0.62],
    mechaRot: [0.95, 0, 0],
    window: [0.18, 0.76],
    hingeArc: [0, 0.16, 0.14],
    beastAnim: { gait: 'feline_prowl', role: 'head', side: 1, limbIndex: 0, segU: 0.02, pivot: headPivotB },
    limbBinding: 'torso',
  });

  push({
    name: 'FuturistBaihuHead_Muzzle',
    group: 'windshield_matrix',
    geoKind: 'fbai_tiger_muzzle',
    matKey: 'futuristPlatinumWhite',
    baseScale: [1.32, 1.28, 1.28],
    truckPos: [0, 1.80, 2.34],
    truckRot: [0.22, 0, 0],
    mechaPos: [0, 3.24, 0.66],
    mechaRot: [1.18, 0, 0],
    window: [0.18, 0.76],
    beastAnim: { gait: 'feline_prowl', role: 'head', side: 1, limbIndex: 0, segU: 0.01, pivot: headPivotB },
    limbBinding: 'torso',
  });

  push({
    name: 'FuturistBaihuHead_Jaw',
    group: 'windshield_matrix',
    geoKind: 'fbai_tiger_jaw',
    matKey: 'futuristPlatinumWhite',
    baseScale: [1.26, 1.24, 1.24],
    truckPos: [0, 1.56, 2.26],
    truckRot: [0.56, 0, 0],
    mechaPos: [0, 3.04, 0.58],
    mechaRot: [1.32, 0, 0],
    window: [0.18, 0.76],
    beastAnim: { gait: 'feline_prowl', role: 'jaw', side: 1, limbIndex: 0, segU: 0.02, pivot: headPivotB },
    limbBinding: 'torso',
  });

  // Inner dark roaring mouth & brow shadow core
  push({
    name: 'FuturistBaihuHead_InnerMouth',
    group: 'windshield_matrix',
    isExteriorArmor: false,
    geoKind: 'fbai_tiger_muzzle',
    matKey: 'futuristObsidianChrome',
    baseScale: [0.96, 0.92, 0.96],
    truckPos: [0, 1.72, 2.22],
    truckRot: [0.34, 0, 0],
    mechaPos: [0, 3.30, 0.50],
    mechaRot: [1.10, 0, 0],
    window: [0.18, 0.76],
    beastAnim: { gait: 'feline_prowl', role: 'head', side: 1, limbIndex: 0, segU: 0.02, pivot: headPivotB },
    limbBinding: 'torso',
  });

  // Sovereign Visorless Martial Helm (tucked cleanly into tiger nape crest at 0%, rises heroically at 100%!)
  push({
    name: 'FuturistBaihuSovereignHelm_Core',
    group: 'commander_head_weapons',
    geoKind: 'fbai_helm_shell',
    matKey: 'futuristPlatinumWhite',
    baseScale: [1.16, 1.18, 1.18],
    truckPos: [0, 1.98, 1.76],
    truckRot: [-0.36, 0, 0],
    mechaPos: [0, 4.18, 0.94],
    mechaRot: [0.22, 0, 0],
    window: [0.26, 0.86],
    hingeArc: [0, 0.24, 0.14],
    beastAnim: { gait: 'feline_prowl', role: 'head', side: 1, limbIndex: 0, segU: 0.06, pivot: headPivotB },
    limbBinding: 'head',
  });

  push({
    name: 'FuturistBaihuSovereignHelm_Crest',
    group: 'commander_head_weapons',
    geoKind: 'fbai_helm_crest',
    matKey: 'futuristSonicBrass',
    baseScale: [1.12, 1.16, 1.24],
    truckPos: [0, 2.08, 1.62],
    truckRot: [-0.14, 0, 0],
    mechaPos: [0, 4.24, 0.90],
    mechaRot: [0.18, 0, 0],
    window: [0.26, 0.86],
    beastAnim: { gait: 'feline_prowl', role: 'head', side: 1, limbIndex: 0, segU: 0.06, pivot: headPivotB },
    limbBinding: 'head',
  });

  for (const side of [-1, 1] as const) {
    const tag = side < 0 ? 'L' : 'R';

    // Iconic Curved Sabretooth Fangs (0%: menacing roaring canines -> 100%: golden/platinum chest fangs!)
    push({
      name: `FuturistBaihuSabreFang_${tag}`,
      group: 'windshield_matrix',
      geoKind: 'fbai_tiger_fang',
      matKey: 'futuristPlatinumWhite',
      baseScale: [1.24, 1.32, 1.24],
      truckPos: [side * 0.115, 1.70, 2.42],
      truckRot: [0.18, side * 0.06, side * -0.06],
      mechaPos: [side * 0.18, 3.22, 0.72],
      mechaRot: [0.34, side * 0.18, side * -0.18],
      window: [0.20, 0.78],
      beastAnim: { gait: 'feline_prowl', role: 'head', side, limbIndex: 0, segU: 0.01, pivot: headPivotB },
      limbBinding: 'torso',
    });

    // Cupped Feline Tiger Ears -> Swept Martial Sovereign Helm Ears
    push({
      name: `FuturistBaihuEar_${tag}`,
      group: 'commander_head_weapons',
      geoKind: 'fbai_tiger_ear',
      matKey: 'futuristPlatinumWhite',
      baseScale: [1.26, 1.24, 1.26],
      truckPos: [side * 0.215, 2.12, 1.88],
      truckRot: [-0.28, side * 0.34, side * -0.34],
      mechaPos: [side * 0.165, 4.38, 0.86],
      mechaRot: [-0.36, side * 0.28, side * -0.26],
      window: [0.24, 0.84],
      beastAnim: { gait: 'feline_prowl', role: 'head', side, limbIndex: 0, segU: 0.04, pivot: headPivotB },
      limbBinding: 'head',
    });

    // Dark Obsidian-Chrome Eye Orbit & Temple Recess (ZERO glowing eyes!)
    push({
      name: `FuturistBaihuOrbit_${tag}`,
      group: 'windshield_matrix',
      isExteriorArmor: false,
      geoKind: 'fbai_neck_sinew',
      matKey: 'futuristObsidianChrome',
      baseScale: [0.92, 0.84, 0.56],
      truckPos: [side * 0.185, 1.94, 2.18],
      truckRot: [0.18, side * 0.42, 0],
      mechaPos: [side * 0.155, 4.18, 1.02],
      mechaRot: [0.22, side * 0.48, 0],
      window: [0.24, 0.84],
      beastAnim: { gait: 'feline_prowl', role: 'head', side, limbIndex: 0, segU: 0.02, pivot: headPivotB },
      limbBinding: 'head',
    });

    // 3 Layered Regal Tiger Cheek-Ruff / Jowl Mane Plates per side (6 parts, exact L/R mirror!)
    for (let k = 0; k < 3; k++) {
      push({
        name: `FuturistBaihuCheekRuff_${tag}_${k}`,
        group: 'windshield_matrix',
        geoKind: 'fbai_tiger_cheek_ruff',
        matKey: k === 1 ? 'futuristSonicBrass' : 'futuristPlatinumWhite',
        baseScale: [1.24 - k * 0.08, 1.24 - k * 0.08, 1.22],
        truckPos: [side * (0.26 + k * 0.03), 1.84 - k * 0.11, 1.96 - k * 0.08],
        truckRot: [0.12 + k * 0.10, -side * 0.22, side * -0.18],
        mechaPos: [side * (0.28 + k * 0.06), 3.64 - k * 0.08, 0.62 - k * 0.04],
        mechaRot: [0.24, -side * 0.36, side * -0.26],
        window: [0.20, 0.78],
        beastAnim: { gait: 'feline_prowl', role: 'head', side, limbIndex: 0, segU: 0.04, pivot: headPivotB },
        limbBinding: 'torso',
      });
    }
  }

  // Muscular Neck Mantle + 10 Obsidian-Chrome Cervical Tendons
  const bNeckTop = alignSegment([0, 1.94, 1.18], [0, 1.98, 1.88], [0, 1, 0]);
  const mNeckTop = alignSegment([0, 3.64, 0.62], [0, 4.02, 0.84], [0, 0, -1]);
  push({
    name: 'FuturistBaihuNeck_DorsalMantle',
    group: 'windshield_matrix',
    geoKind: 'fbai_neck_mantle',
    matKey: 'futuristPlatinumWhite',
    baseScale: [1.14, 1.10, Math.max(bNeckTop.len / 0.72, 0.96)],
    truckPos: bNeckTop.pos,
    truckRot: bNeckTop.rot,
    mechaPos: mNeckTop.pos,
    mechaRot: mNeckTop.rot,
    window: [0.18, 0.76],
    beastAnim: { gait: 'feline_prowl', role: 'head', side: 1, limbIndex: 0, segU: 0.10, pivot: [0, 1.88, 1.32] },
    limbBinding: 'torso',
  });

  for (const side of [-1, 1] as const) {
    const tag = side < 0 ? 'L' : 'R';
    for (let k = 0; k < 5; k++) {
      const bT = alignSegment(
        [side * (0.16 + k * 0.045), 1.54 + k * 0.10, 1.16 + k * 0.04],
        [side * (0.12 + k * 0.032), 1.72 + k * 0.08, 1.88],
        [side, 0.3, 0]
      );
      const mT = alignSegment(
        [side * (0.14 + k * 0.036), 3.60 + k * 0.03, 0.58 + k * 0.02],
        [side * (0.08 + k * 0.020), 4.02 + k * 0.02, 0.80 + k * 0.02],
        [side, 0.2, 0]
      );
      push({
        name: `FuturistBaihuNeckSinew_${tag}_${k}`,
        group: 'windshield_matrix',
        isExteriorArmor: k >= 3,
        geoKind: k === 4 ? 'fbai_muscle_strap' : 'fbai_neck_sinew',
        matKey: k === 4 ? 'futuristPlatinumWhite' : k === 3 ? 'futuristSonicBrass' : 'futuristObsidianChrome',
        baseScale: [1.04, 1.04, Math.max(bT.len / 0.62, 0.92)],
        truckPos: bT.pos,
        truckRot: bT.rot,
        mechaPos: mT.pos,
        mechaRot: mT.rot,
        window: [0.18, 0.76],
        beastAnim: { gait: 'feline_prowl', role: 'head', side, limbIndex: 0, segU: 0.10, pivot: [0, 1.88, 1.32] },
        limbBinding: 'torso',
      });
    }
  }

  // ==========================================================================
  // B. OPEN-WORK OBSIDIAN-CHROME TIGER-STRIPE RIBCAGE, SPINE & HEROIC CUIRASS
  // ==========================================================================
  // Solid obsidian-chrome anatomical inner thorax core (in 0% sits neatly deep inside upper chest;
  // in 100% forms the muscular obsidian-chrome abs & inner core so the sovereign is NEVER hollow!)
  push({
    name: 'FuturistBaihuTorsoCore_Main',
    group: 'grille_abdomen',
    isExteriorArmor: false,
    geoKind: 'fbai_torso_core',
    matKey: 'futuristObsidianChrome',
    baseScale: [1.14, 1.18, 1.08],
    truckPos: [0, 1.62, 0.78],
    truckRot: [1.46, 0, 0],
    mechaPos: [0, 3.06, 0.32],
    mechaRot: [0.46, 0, 0],
    window: [0.14, 0.72],
    beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side: 1, limbIndex: 0, segU: 0.34, pivot: [0, 1.66, 0.78] },
    limbBinding: 'torso',
  });

  // 20 Sculpted Obsidian-Chrome & Platinum Spine Vertebrae
  const spineCount = 20;
  for (let s = 0; s < spineCount; s++) {
    const u = s / (spineCount - 1);
    const bf = curveFrame(beastSpine, u, [0, 1, 0]);
    const mf = curveFrame(mechaSpine, u, [0, 0, -1]);
    const sc = 0.94 + Math.sin(u * Math.PI) * 0.28;
    push({
      name: `BaihuSpineVertebra_${s}`,
      group: 'grille_abdomen',
      isExteriorArmor: s % 3 === 0,
      geoKind: 'fbai_spine_vertebra',
      matKey: s % 3 === 0 ? 'futuristPlatinumWhite' : 'futuristObsidianChrome',
      baseScale: [sc, sc, 0.98],
      truckPos: asPos(bf.position),
      truckRot: asRot(bf.rotation),
      mechaPos: asPos(mf.position),
      mechaRot: asRot(mf.rotation),
      window: [0.14, 0.72],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side: s % 2 === 0 ? -1 : 1, limbIndex: 0, segU: u, pivot: asPos(bf.position) },
      limbBinding: 'torso',
    });
  }

  // 11 PAIRS (22 parts) OF BOLD OBSIDIAN-CHROME TIGER-STRIPE OPEN-WORK RIBS (10_sh_baihu.jpg!)
  const ribCount = 11;
  for (let r = 0; r < ribCount; r++) {
    const t = r / (ribCount - 1);
    const uB = 0.24 + t * 0.50;
    const uM = 0.24 + t * 0.52;
    const bf = curveFrame(beastSpine, uB, [0, 1, 0]);
    const mf = curveFrame(mechaSpine, uM, [0, 0, -1]);
    const girth = 0.84 + Math.sin(t * Math.PI) * 0.42;

    for (const side of [-1, 1] as const) {
      const tag = side < 0 ? 'L' : 'R';
      const bEuler = new Euler().setFromRotationMatrix(
        new Matrix4()
          .makeBasis(bf.x, bf.y, bf.z)
          .multiply(new Matrix4().makeRotationFromEuler(new Euler(0.22, side < 0 ? Math.PI : 0, 0, 'XYZ')))
      );
      const mEuler = new Euler().setFromRotationMatrix(
        new Matrix4()
          .makeBasis(mf.x, mf.y, mf.z)
          .multiply(new Matrix4().makeRotationFromEuler(new Euler(0.18, side < 0 ? Math.PI : 0, 0, 'XYZ')))
      );
      push({
        name: `FuturistBaihuRib_${tag}_${r}`,
        group: 'grille_abdomen',
        geoKind: 'fbai_rib_arch',
        matKey: r % 4 === 0 ? 'futuristPlatinumWhite' : 'futuristObsidianChrome',
        baseScale: [girth * 1.12, girth * 1.14, 1.0],
        truckPos: asPos(bf.position.clone().addScaledVector(bf.y, -0.32 * girth)),
        truckRot: asRot(bEuler),
        mechaPos: asPos(mf.position.clone().addScaledVector(mf.y, -0.18 * girth)),
        mechaRot: asRot(mEuler),
        window: [0.16, 0.74],
        beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: uB, pivot: asPos(bf.position) },
        limbBinding: 'torso',
      });

      // Specular outer metallic rib-ridge catching gallery edge highlights (10_sh_baihu.jpg!)
      push({
        name: `FuturistBaihuRibEdge_${tag}_${r}`,
        group: 'grille_abdomen',
        geoKind: 'fbai_rib_arch',
        matKey: r % 3 === 1 ? 'futuristSonicBrass' : 'futuristPlatinumWhite',
        baseScale: [girth * 1.15, girth * 1.11, 0.56],
        truckPos: asPos(
          bf.position
            .clone()
            .addScaledVector(bf.y, -0.31 * girth)
            .addScaledVector(bf.z, 0.024)
        ),
        truckRot: asRot(bEuler),
        mechaPos: asPos(
          mf.position
            .clone()
            .addScaledVector(mf.y, -0.17 * girth)
            .addScaledVector(mf.z, 0.022)
        ),
        mechaRot: asRot(mEuler),
        window: [0.16, 0.74],
        beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: uB, pivot: asPos(bf.position) },
        limbBinding: 'torso',
      });
    }
  }

  // 6 Pairs (12 parts) of Sculpted Obsidian-Chrome 6-Pack Abs (100%) / Ventral Belly Plates (0%)
  for (let row = 0; row < 3; row++) {
    for (const side of [-1, 1] as const) {
      const tag = side < 0 ? 'L' : 'R';
      for (let layer = 0; layer < 2; layer++) {
        push({
          name: `FuturistBaihuAbPod_${tag}_${row}_${layer}`,
          group: 'grille_abdomen',
          geoKind: 'fbai_muscle_strap',
          matKey: layer === 0 ? 'futuristObsidianChrome' : 'futuristPlatinumWhite',
          baseScale: [0.84 - layer * 0.24, 0.92 - layer * 0.20, 0.42],
          truckPos: [side * (0.14 + layer * 0.06), 1.24 + row * 0.04, 0.54 - row * 0.44],
          truckRot: [0.06, side * 0.14, side * -0.18],
          mechaPos: [side * (0.11 + layer * 0.05), 3.04 - row * 0.22, 0.50 - row * 0.12 + layer * 0.02],
          mechaRot: [0.46, side * 0.18, side * -0.10],
          window: [0.16, 0.74],
          beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: 0.35 + row * 0.14, pivot: [0, 1.48, 0.4 - row * 0.4] },
          limbBinding: 'torso',
        });
      }
    }
  }

  // 6 Sculpted Platinum & Gold Dorsal Spine Crest Plates along the arched tiger back
  for (let c = 0; c < 6; c++) {
    const u = 0.16 + (c / 5) * 0.68;
    const bf = curveFrame(beastSpine, u, [0, 1, 0]);
    const mf = curveFrame(mechaSpine, u, [0, 0, -1]);
    const sc = 0.52 + Math.sin((c / 5) * Math.PI) * 0.24;
    push({
      name: `FuturistBaihuDorsalCrest_${c}`,
      group: 'grille_abdomen',
      geoKind: 'fbai_ribbon_flare',
      matKey: c % 2 === 0 ? 'futuristPlatinumWhite' : 'futuristSonicBrass',
      baseScale: [sc * 0.58, sc * 0.72, sc * 0.68],
      truckPos: asPos(bf.position.clone().addScaledVector(bf.y, 0.14)),
      truckRot: [0.08 - u * 0.14, 0, 0],
      mechaPos: asPos(mf.position.clone().addScaledVector(mf.y, -0.14)),
      mechaRot: [0.24 - u * 0.30, 0, 0],
      window: [0.18, 0.76],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side: 1, limbIndex: 0, segU: u, pivot: asPos(bf.position) },
      limbBinding: 'torso',
    });
  }

  // Heroic Sculpted Platinum-Titanium Pectoral Cuirass (L/R) + Champagne-Gold Sternum + Pelvis Arch
  push({
    name: 'FuturistBaihuPecShield_L',
    group: 'windshield_matrix',
    geoKind: 'fbai_pec_shield_l',
    matKey: 'futuristPlatinumWhite',
    baseScale: [1.18, 1.16, 1.14],
    truckPos: [-0.26, 1.44, 1.16],
    truckRot: [0.82, -0.22, 0.14],
    mechaPos: [-0.22, 3.44, 0.62],
    mechaRot: [0.46, 0.08, 0.08],
    window: [0.18, 0.76],
    beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side: -1, limbIndex: 0, segU: 0.24, pivot: [0, 1.54, 1.12] },
    limbBinding: 'torso',
  });

  push({
    name: 'FuturistBaihuPecShield_R',
    group: 'windshield_matrix',
    geoKind: 'fbai_pec_shield_r',
    matKey: 'futuristPlatinumWhite',
    baseScale: [1.18, 1.16, 1.14],
    truckPos: [0.26, 1.44, 1.16],
    truckRot: [0.82, 0.22, -0.14],
    mechaPos: [0.22, 3.44, 0.62],
    mechaRot: [0.46, -0.08, -0.08],
    window: [0.18, 0.76],
    beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side: 1, limbIndex: 0, segU: 0.24, pivot: [0, 1.54, 1.12] },
    limbBinding: 'torso',
  });

  push({
    name: 'FuturistBaihuSternum_Keel',
    group: 'windshield_matrix',
    geoKind: 'fbai_sternum_keel',
    matKey: 'futuristSonicBrass',
    baseScale: [1.18, 1.18, 1.24],
    truckPos: [0, 1.26, 0.88],
    truckRot: [-0.24, 0, 0],
    mechaPos: [0, 3.36, 0.68],
    mechaRot: [1.06, 0, 0],
    window: [0.16, 0.74],
    beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side: 1, limbIndex: 0, segU: 0.30, pivot: [0, 1.48, 0.88] },
    limbBinding: 'torso',
  });

  push({
    name: 'FuturistBaihuPelvis_Arch',
    group: 'grille_abdomen',
    geoKind: 'fbai_pelvis_arch',
    matKey: 'futuristPlatinumWhite',
    baseScale: [1.22, 1.22, 1.22],
    truckPos: [0, 1.62, -1.12],
    truckRot: [0.34, 0, 0],
    mechaPos: [0, 2.34, 0.04],
    mechaRot: [0.38, 0, 0],
    window: [0.16, 0.74],
    beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side: 1, limbIndex: 1, segU: 0.78, pivot: [0, 1.60, -1.12] },
    limbBinding: 'torso',
  });

  // Muscular Shoulders, Haunches & Sculpted Diagonal Flank Carapace (symmetric!)
  for (const side of [-1, 1] as const) {
    const tag = side < 0 ? 'L' : 'R';
    const armBind: PartKinematicsSpec['limbBinding'] = side < 0 ? 'arm_l' : 'arm_r';
    const legBind: PartKinematicsSpec['limbBinding'] = side < 0 ? 'leg_l' : 'leg_r';

    // Elongated Teardrop Muscular Shoulder Scapula (NOT a round sphere!)
    push({
      name: `FuturistBaihuScapula_${tag}`,
      group: 'smokestack_shoulders',
      geoKind: 'fbai_scapula_shell',
      matKey: 'futuristPlatinumWhite',
      baseScale: [1.26, 1.30, 1.24],
      truckPos: [side * 0.44, 1.64, 0.92],
      truckRot: side > 0 ? [0.22, 0.14, -0.18] : [0.22, Math.PI - 0.14, -0.18],
      mechaPos: [side * 0.62, 3.58, 0.46],
      mechaRot: side > 0 ? [0.34, -0.18, -0.24] : [0.34, Math.PI + 0.18, -0.24],
      window: [0.20, 0.78],
      hingeArc: [side * 0.22, 0.16, 0.12],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.26, pivot: [0, 1.66, 0.92] },
      limbBinding: armBind,
    });

    // Champagne-Gold Shoulder Collar Accent framing the 3-blade wing root (10_sh_baihu.jpg!)
    push({
      name: `FuturistBaihuShoulderGold_${tag}`,
      group: 'smokestack_shoulders',
      geoKind: 'fbai_muscle_strap',
      matKey: 'futuristSonicBrass',
      baseScale: [1.34, 1.28, 1.38],
      truckPos: [side * 0.46, 1.76, 0.80],
      truckRot: [0.32, side * 0.24, side * -0.26],
      mechaPos: [side * 0.56, 3.74, 0.42],
      mechaRot: [0.42, side * 0.30, side * -0.28],
      window: [0.20, 0.78],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.26, pivot: [0, 1.66, 0.92] },
      limbBinding: armBind,
    });

    // Sculpted Elongated Muscular Haunch Carapace
    push({
      name: `FuturistBaihuHaunch_${tag}`,
      group: 'chassis_legs_wings',
      geoKind: 'fbai_haunch_shell',
      matKey: 'futuristPlatinumWhite',
      baseScale: [1.28, 1.32, 1.24],
      truckPos: [side * 0.44, 1.44, -1.04],
      truckRot: side > 0 ? [-0.22, 0.14, -0.14] : [-0.22, Math.PI - 0.14, -0.14],
      mechaPos: [side * 0.34, 2.28, -0.02],
      mechaRot: side > 0 ? [0.26, 0.16, -0.16] : [0.26, Math.PI - 0.16, -0.16],
      window: [0.14, 0.72],
      beastAnim: { gait: 'feline_prowl', role: 'hindleg', side, limbIndex: side < 0 ? 2 : 3, segU: 0.10, pivot: [side * 0.44, 1.44, -1.04] },
      limbBinding: legBind,
    });

    // Dual Layered Oblique / Back Muscle Straps wrapping torso cleanly
    for (let k = 0; k < 2; k++) {
      push({
        name: `FuturistBaihuFlankMuscle_${tag}_${k}`,
        group: 'grille_abdomen',
        geoKind: 'fbai_muscle_strap',
        matKey: k === 0 ? 'futuristPlatinumWhite' : 'futuristSonicBrass',
        baseScale: [1.34, 1.24, 1.56],
        truckPos: [side * (0.40 - k * 0.04), 1.64 - k * 0.34, -0.04 - k * 0.12],
        truckRot: [0.18 - k * 0.32, side * 0.14, side * (-0.36 + k * 0.72)],
        mechaPos: [side * (0.34 - k * 0.04), 3.12 - k * 0.36, 0.36 - k * 0.14],
        mechaRot: [0.52, side * 0.24, side * (-0.28 + k * 0.42)],
        window: [0.16, 0.74],
        beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: 0.50, pivot: [0, 1.64, -0.04] },
        limbBinding: 'torso',
      });
    }

    // Back Latissimus Sculpted Plates (sealing 100% sovereign back cleanly!)
    push({
      name: `FuturistBaihuBackLat_${tag}`,
      group: 'grille_abdomen',
      geoKind: 'fbai_scapula_shell',
      matKey: 'futuristPlatinumWhite',
      baseScale: [1.04, 1.12, 0.96],
      truckPos: [side * 0.30, 1.82, 0.38],
      truckRot: side > 0 ? [0.46, 0.16, -0.30] : [0.46, Math.PI - 0.16, -0.30],
      mechaPos: [side * 0.34, 3.38, 0.24],
      mechaRot: side > 0 ? [0.44, 2.78, -0.22] : [0.44, Math.PI - 2.78, -0.22],
      window: [0.18, 0.76],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.36, pivot: [0, 1.82, 0.38] },
      limbBinding: 'torso',
    });
  }

  // ==========================================================================
  // C. ICONIC TWIN 3-BLADE SHOULDER WINGS (12 parts — exact match to 10_sh_baihu.jpg!)
  //    Consistent backward-swept orientation across 0% -> 50% -> 100% (ZERO hedgehog spike!)
  // ==========================================================================
  for (const side of [-1, 1] as const) {
    const tag = side < 0 ? 'L' : 'R';

    // Primary Long Upper Blade (Mirror Platinum-White)
    push({
      name: `FuturistBaihuWingBlade_Primary_${tag}`,
      group: 'smokestack_shoulders',
      geoKind: 'fbai_wing_blade_long',
      matKey: 'futuristPlatinumWhite',
      baseScale: [1.14, 1.18, 1.24],
      truckPos: [side * 0.42, 1.98, 0.66],
      truckRot: [0.36, -side * 0.22, side * -0.18],
      mechaPos: [side * 0.46, 3.74, 0.28],
      mechaRot: [0.42, -side * 0.32, side * -0.24],
      window: [0.22, 0.84],
      hingeArc: [side * 0.18, 0.14, -0.14],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.28, pivot: [0, 1.92, 0.66] },
      limbBinding: 'torso',
    });

    // Secondary Mid Blade (Champagne Sonic-Brass)
    push({
      name: `FuturistBaihuWingBlade_Mid_${tag}`,
      group: 'smokestack_shoulders',
      geoKind: 'fbai_wing_blade_mid',
      matKey: 'futuristSonicBrass',
      baseScale: [1.12, 1.16, 1.22],
      truckPos: [side * 0.48, 1.88, 0.60],
      truckRot: [0.24, -side * 0.28, side * -0.24],
      mechaPos: [side * 0.54, 3.60, 0.22],
      mechaRot: [0.28, -side * 0.38, side * -0.30],
      window: [0.22, 0.84],
      hingeArc: [side * 0.20, 0.12, -0.14],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.30, pivot: [0, 1.86, 0.60] },
      limbBinding: 'torso',
    });

    // Tertiary Lower Blade (Mirror Platinum-White)
    push({
      name: `FuturistBaihuWingBlade_Lower_${tag}`,
      group: 'smokestack_shoulders',
      geoKind: 'fbai_wing_blade_short',
      matKey: 'futuristPlatinumWhite',
      baseScale: [1.10, 1.14, 1.18],
      truckPos: [side * 0.50, 1.76, 0.52],
      truckRot: [0.12, -side * 0.32, side * -0.30],
      mechaPos: [side * 0.56, 3.44, 0.18],
      mechaRot: [0.14, -side * 0.42, side * -0.34],
      window: [0.22, 0.84],
      hingeArc: [side * 0.20, 0.10, -0.14],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.32, pivot: [0, 1.76, 0.52] },
      limbBinding: 'torso',
    });

    // Wing-Root Inner Obsidian-Chrome Spine Rib & 3 Champagne-Gold Blade Leading-Edge Ribs
    push({
      name: `FuturistBaihuWingRoot_${tag}`,
      group: 'smokestack_shoulders',
      geoKind: 'fbai_wing_blade_short',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.04, 0.82, 0.92],
      truckPos: [side * 0.36, 1.92, 0.58],
      truckRot: [0.30, -side * 0.20, side * -0.16],
      mechaPos: [side * 0.40, 3.66, 0.24],
      mechaRot: [0.36, -side * 0.30, side * -0.22],
      window: [0.22, 0.84],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.28, pivot: [0, 1.92, 0.58] },
      limbBinding: 'torso',
    });

    for (let k = 0; k < 3; k++) {
      push({
        name: `FuturistBaihuWingEdgeRib_${tag}_${k}`,
        group: 'smokestack_shoulders',
        geoKind: k === 0 ? 'fbai_wing_blade_long' : k === 1 ? 'fbai_wing_blade_mid' : 'fbai_wing_blade_short',
        matKey: k === 1 ? 'futuristPlatinumWhite' : 'futuristSonicBrass',
        baseScale: [0.58, 0.44, 1.18 - k * 0.04],
        truckPos: [side * (0.43 + k * 0.04), 2.02 - k * 0.11, 0.68 - k * 0.07],
        truckRot: [0.37 - k * 0.12, -side * (0.22 + k * 0.05), side * (-0.18 - k * 0.06)],
        mechaPos: [side * (0.47 + k * 0.05), 3.78 - k * 0.15, 0.30 - k * 0.05],
        mechaRot: [0.43 - k * 0.14, -side * (0.32 + k * 0.05), side * (-0.24 - k * 0.05)],
        window: [0.22, 0.84],
        beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.28 + k * 0.02, pivot: [0, 1.92, 0.62] },
        limbBinding: 'torso',
      });
    }
  }

  // ==========================================================================
  // D. FOUR POWERFUL ANATOMICAL POUNCING LIMBS (0%) -> EXPLOSIVE SPRINTING MARTIAL SOVEREIGN (100%)
  //    0% Form: BOTH hind paws solidly planted at y=0.00; BOTH forepaws reaching powerfully forward!
  //    100% Form: Right leg lunging forward (flat y=0.00), Left leg pushing off behind (toes y=0.00),
  //               Left arm driving forward, Right arm swept back — dynamic Boccioni energy!
  // ==========================================================================
  type LimbConfig = {
    legIdx: number;
    side: -1 | 1;
    isFront: boolean;
    bJoints: [V, V, V, V];
    mJoints: [V, V, V, V];
    bPawPlanted: boolean;
    mPawPlanted: boolean;
    upperBind: PartKinematicsSpec['limbBinding'];
    lowerBind: PartKinematicsSpec['limbBinding'];
  };

  const limbs: LimbConfig[] = [
    // 0: Front-Left (-X) — Low forward pouncing forepaw (0%) -> Forward-driving Left Martial Arm (100%)
    {
      legIdx: 0,
      side: -1,
      isFront: true,
      bJoints: [
        [-0.48, 1.56, 0.94],
        [-0.54, 1.02, 0.82],
        [-0.52, 0.54, 1.54],
        [-0.50, 0.26, 2.02],
      ],
      mJoints: [
        [-0.68, 3.58, 0.48],
        [-0.84, 2.92, 0.88],
        [-0.66, 3.42, 1.48],
        [-0.58, 3.54, 1.64],
      ],
      bPawPlanted: false,
      mPawPlanted: false,
      upperBind: 'arm_l',
      lowerBind: 'forearm_l',
    },
    // 1: Front-Right (+X) — High forward reaching pouncing forepaw (0%) -> Swept-back Right Martial Arm (100%)
    {
      legIdx: 1,
      side: 1,
      isFront: true,
      bJoints: [
        [0.48, 1.56, 0.94],
        [0.54, 1.08, 0.98],
        [0.52, 0.66, 1.72],
        [0.48, 0.38, 2.22],
      ],
      mJoints: [
        [0.68, 3.56, 0.42],
        [0.84, 3.38, -0.34],
        [0.92, 2.82, -0.92],
        [0.96, 2.66, -1.10],
      ],
      bPawPlanted: false,
      mPawPlanted: false,
      upperBind: 'arm_r',
      lowerBind: 'forearm_r',
    },
    // 2: Hind-Left (-X) — PLANTED SOLID AT y=0.00 (0%) -> Backward push-off Left Leg PLANTED AT y=0.00 (100%)
    {
      legIdx: 2,
      side: -1,
      isFront: false,
      bJoints: [
        [-0.46, 1.44, -1.04],
        [-0.48, 0.98, -0.66],
        [-0.52, 0.50, -1.36],
        [-0.50, 0.059, -1.18],
      ],
      mJoints: [
        [-0.30, 2.28, -0.06],
        [-0.38, 1.22, -0.66],
        [-0.40, 0.34, -1.46],
        [-0.40, 0.059, -1.34],
      ],
      bPawPlanted: true,
      mPawPlanted: true,
      upperBind: 'leg_l',
      lowerBind: 'shin_l',
    },
    // 3: Hind-Right (+X) — PLANTED SOLID AT y=0.00 (0%) -> Forward lunging Right Leg PLANTED AT y=0.00 (100%)
    {
      legIdx: 3,
      side: 1,
      isFront: false,
      bJoints: [
        [0.46, 1.44, -1.04],
        [0.48, 1.02, -0.52],
        [0.52, 0.52, -1.14],
        [0.50, 0.059, -0.88],
      ],
      mJoints: [
        [0.30, 2.28, 0.04],
        [0.40, 1.40, 0.92],
        [0.38, 0.34, 0.36],
        [0.38, 0.059, 0.56],
      ],
      bPawPlanted: true,
      mPawPlanted: true,
      upperBind: 'leg_r',
      lowerBind: 'shin_r',
    },
  ];

  for (const lm of limbs) {
    const [b0, b1, b2, b3] = lm.bJoints;
    const [m0, m1, m2, m3] = lm.mJoints;
    const tag = `${lm.isFront ? 'F' : 'R'}${lm.side < 0 ? 'L' : 'R'}`;
    const role = lm.isFront ? 'foreleg' : 'hindleg';
    const win: [number, number] = lm.isFront ? [0.22, 0.84] : [0.12, 0.76];

    // Sculpted Metallic Knee Patella / Elbow Armor Shield (replaces generic doll ball-joints!)
    push({
      name: `BaihuLimb_${lm.legIdx}_JointShield`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      geoKind: 'fbai_muscle_strap',
      matKey: 'futuristPlatinumWhite',
      baseScale: [lm.isFront ? 0.92 : 1.18, lm.isFront ? 0.96 : 1.16, 0.56],
      truckPos: b1,
      truckRot: [lm.isFront ? 0.65 : -0.55, 0, lm.side * -0.14],
      mechaPos: m1,
      mechaRot: [lm.isFront ? 0.42 : 0.72, 0, lm.side * -0.12],
      window: win,
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.42, pivot: b0 },
      limbBinding: lm.upperBind,
    });

    // Upper Limb Sculpted Teardrop Quadriceps / Biceps (Platinum-White + Braided Straps + Obsidian Tendon)
    const bUp = alignSegment(b0, b1, [lm.side * 0.32, 0.38, 0.85]);
    const mUp = alignSegment(m0, m1, [lm.side * 0.38, 0.30, 0.85]);
    const upScaleZ = Math.max(bUp.len, mUp.len * 0.90) / 0.82;
    push({
      name: `BaihuLimb_${lm.legIdx}_UpperMain`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      geoKind: 'fbai_limb_upper',
      matKey: 'futuristPlatinumWhite',
      baseScale: [lm.isFront ? 1.08 : 1.32, lm.isFront ? 1.12 : 1.36, upScaleZ],
      truckPos: bUp.pos,
      truckRot: bUp.rot,
      mechaPos: mUp.pos,
      mechaRot: mUp.rot,
      window: win,
      hingeArc: [lm.side * 0.18, 0.14, lm.isFront ? 0.12 : -0.10],
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.25, pivot: b0 },
      limbBinding: lm.upperBind,
    });

    for (let s = 0; s < 2; s++) {
      push({
        name: `BaihuLimb_${lm.legIdx}_UpperTendon_${s}`,
        group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
        isExteriorArmor: false,
        geoKind: 'fbai_limb_tendon',
        matKey: 'futuristObsidianChrome',
        baseScale: [1.14, 1.14, upScaleZ * 0.98],
        truckPos: addV(bUp.pos, [lm.side * (-0.05 + s * 0.10), -0.02, -0.06 + s * 0.04]),
        truckRot: bUp.rot,
        mechaPos: addV(mUp.pos, [lm.side * (-0.05 + s * 0.10), -0.02, -0.06 + s * 0.04]),
        mechaRot: mUp.rot,
        window: win,
        beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.28, pivot: b0 },
        limbBinding: lm.upperBind,
      });
    }

    for (let s = 0; s < 2; s++) {
      push({
        name: `BaihuLimb_${lm.legIdx}_UpperStrap_${s}`,
        group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
        geoKind: 'fbai_muscle_strap',
        matKey: s === 0 ? 'futuristPlatinumWhite' : 'futuristSonicBrass',
        baseScale: [1.16, 1.16, upScaleZ * 1.06],
        truckPos: addV(bUp.pos, [lm.side * (0.07 - s * 0.03), 0.03 - s * 0.05, 0.06 - s * 0.10]),
        truckRot: bUp.rot,
        mechaPos: addV(mUp.pos, [lm.side * (0.07 - s * 0.03), 0.03 - s * 0.05, 0.06 - s * 0.10]),
        mechaRot: mUp.rot,
        window: win,
        beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.30, pivot: b0 },
        limbBinding: lm.upperBind,
      });
    }

    // Lower Limb Sculpted Forearm / Shin Greave + Obsidian Tendon + Platinum Outer Crest
    const bLo = alignSegment(b1, b2, [lm.side * 0.28, 0.34, 0.88]);
    const mLo = alignSegment(m1, m2, [lm.side * 0.30, 0.28, 0.90]);
    const loScaleZ = Math.max(bLo.len, mLo.len * 0.90) / 0.78;
    push({
      name: `BaihuLimb_${lm.legIdx}_LowerMain`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      geoKind: 'fbai_limb_lower',
      matKey: 'futuristPlatinumWhite',
      baseScale: [lm.isFront ? 1.06 : 1.24, lm.isFront ? 1.12 : 1.28, loScaleZ],
      truckPos: bLo.pos,
      truckRot: bLo.rot,
      mechaPos: mLo.pos,
      mechaRot: mLo.rot,
      window: win,
      hingeArc: [lm.side * 0.20, 0.14, lm.isFront ? 0.14 : -0.10],
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.62, pivot: b0 },
      limbBinding: lm.lowerBind,
    });

    push({
      name: `BaihuLimb_${lm.legIdx}_LowerStrap`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      geoKind: 'fbai_muscle_strap',
      matKey: 'futuristPlatinumWhite',
      baseScale: [1.04, 1.08, loScaleZ * 1.04],
      truckPos: addV(bLo.pos, [lm.side * 0.05, 0.03, 0.05]),
      truckRot: bLo.rot,
      mechaPos: addV(mLo.pos, [lm.side * 0.05, 0.03, 0.05]),
      mechaRot: mLo.rot,
      window: win,
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.64, pivot: b0 },
      limbBinding: lm.lowerBind,
    });

    push({
      name: `BaihuLimb_${lm.legIdx}_LowerTendon`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      isExteriorArmor: false,
      geoKind: 'fbai_limb_tendon',
      matKey: 'futuristObsidianChrome',
      baseScale: [0.98, 1.02, loScaleZ * 0.96],
      truckPos: addV(bLo.pos, [0, 0, -0.06]),
      truckRot: bLo.rot,
      mechaPos: addV(mLo.pos, [0, 0, -0.06]),
      mechaRot: mLo.rot,
      window: win,
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.66, pivot: b0 },
      limbBinding: lm.lowerBind,
    });

    // Sculpted Outer Muscle Contour Ribbons (layered muscular bands matching 10_sh_baihu.jpg limbs!)
    for (let s = 0; s < 2; s++) {
      push({
        name: `BaihuLimb_${lm.legIdx}_ContourBand_${s}`,
        group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
        geoKind: 'fbai_muscle_strap',
        matKey: s === 0 ? 'futuristPlatinumWhite' : 'futuristSonicBrass',
        baseScale: [1.08 - s * 0.14, 1.12 - s * 0.12, (s === 0 ? upScaleZ : loScaleZ) * 0.98],
        truckPos: addV(s === 0 ? bUp.pos : bLo.pos, [lm.side * (0.09 - s * 0.02), 0.04, 0.06]),
        truckRot: s === 0 ? bUp.rot : bLo.rot,
        mechaPos: addV(s === 0 ? mUp.pos : mLo.pos, [lm.side * (0.09 - s * 0.02), 0.04, 0.06]),
        mechaRot: s === 0 ? mUp.rot : mLo.rot,
        window: win,
        beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: s === 0 ? 0.34 : 0.70, pivot: b0 },
        limbBinding: s === 0 ? lm.upperBind : lm.lowerBind,
      });
    }

    // Dual Forearm / Shin Greave Specular Flank Fins
    for (let s = 0; s < 2; s++) {
      push({
        name: `BaihuLimb_${lm.legIdx}_GreaveFin_${s}`,
        group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
        geoKind: 'fbai_limb_tendon',
        matKey: s === 0 ? 'futuristPlatinumWhite' : 'futuristSonicBrass',
        baseScale: [0.96, 1.02, loScaleZ * 0.92],
        truckPos: addV(bLo.pos, [lm.side * (-0.06 + s * 0.12), 0.04, 0.02]),
        truckRot: bLo.rot,
        mechaPos: addV(mLo.pos, [lm.side * (-0.06 + s * 0.12), 0.04, 0.02]),
        mechaRot: mLo.rot,
        window: win,
        beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.68, pivot: b0 },
        limbBinding: lm.lowerBind,
      });
    }

    // Metatarsal / Wrist Bridge (terminates cleanly ON TOP of paw instep -> ZERO floor dip!)
    const b3Instep: V = lm.bPawPlanted
      ? [b3[0], b3[1] + 0.095, b3[2] - 0.04]
      : [b3[0], b3[1] + 0.03, b3[2] - 0.03];
    const m3Instep: V = lm.mPawPlanted
      ? [m3[0], m3[1] + 0.095, m3[2] - 0.04]
      : [m3[0], m3[1] + 0.02, m3[2] - 0.02];
    const bMeta = alignSegment(b2, b3Instep, [0, 1, 0]);
    const mMeta = alignSegment(m2, m3Instep, [0, 0, 1]);
    push({
      name: `BaihuLimb_${lm.legIdx}_Metatarsal`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      geoKind: 'fbai_limb_lower',
      matKey: 'futuristPlatinumWhite',
      baseScale: [0.84, 0.88, Math.max(bMeta.len / 0.74, 0.52)],
      truckPos: bMeta.pos,
      truckRot: bMeta.rot,
      mechaPos: mMeta.pos,
      mechaRot: mMeta.rot,
      window: win,
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.82, pivot: b0 },
      limbBinding: lm.lowerBind,
    });

    // Massive Sculpted Tiger Paw / Grounded Martial Boot (flat sole at y = +0.001m!)
    const bPawRot: V = lm.bPawPlanted ? [0.0, lm.side * 0.06, 0] : [0.34, lm.side * 0.06, 0];
    const mPawRot: V = lm.isFront ? [0.58, lm.side * 0.14, 0] : [0.0, lm.side * 0.08, 0];
    push({
      name: `BaihuLimb_${lm.legIdx}_Paw`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      geoKind: 'fbai_paw_pad',
      matKey: 'futuristPlatinumWhite',
      baseScale: lm.isFront ? [1.14, 1.0, 1.18] : [1.18, 1.0, 1.28],
      truckPos: b3,
      truckRot: bPawRot,
      mechaPos: m3,
      mechaRot: mPawRot,
      window: win,
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.94, pivot: b0 },
      limbBinding: lm.lowerBind,
    });

    // 4 Articulated Curved Tiger Toes & Claws + 4 Sculpted Metacarpal Knuckle Ridges (10_sh_baihu.jpg!)
    for (let toe = 0; toe < 4; toe++) {
      const offX = (toe - 1.5) * 0.064;
      const offZ = 0.17 - Math.abs(toe - 1.5) * 0.028;
      push({
        name: `BaihuLimb_${lm.legIdx}_Claw_${tag}_${toe}`,
        group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
        geoKind: 'fbai_paw_claw',
        matKey: toe === 1 || toe === 2 ? 'futuristPlatinumWhite' : 'futuristSonicBrass',
        baseScale: [1.06, 1.04, 1.12],
        truckPos: addV(b3, [offX, lm.bPawPlanted ? -0.010 : -0.025, offZ]),
        truckRot: [lm.bPawPlanted ? 0.02 : 0.42, offX * 2.0, 0],
        mechaPos: addV(m3, [offX * (lm.isFront ? 0.72 : 1.04), lm.isFront ? -0.05 : -0.010, lm.isFront ? 0.10 : offZ * 1.14]),
        mechaRot: [lm.isFront ? 0.76 : 0.02, offX * 1.8, 0],
        window: win,
        beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.98, pivot: b0 },
        limbBinding: lm.lowerBind,
      });

      push({
        name: `BaihuLimb_${lm.legIdx}_Knuckle_${tag}_${toe}`,
        group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
        geoKind: 'fbai_neck_sinew',
        matKey: 'futuristPlatinumWhite',
        baseScale: [0.84, 0.84, 0.36],
        truckPos: addV(b3, [offX * 0.92, lm.bPawPlanted ? 0.062 : 0.055, offZ * 0.45]),
        truckRot: [lm.bPawPlanted ? 0.24 : 0.48, offX * 1.4, 0],
        mechaPos: addV(m3, [offX * (lm.isFront ? 0.68 : 0.96), lm.isFront ? 0.03 : 0.062, lm.isFront ? 0.06 : offZ * 0.50]),
        mechaRot: [lm.isFront ? 0.62 : 0.22, offX * 1.4, 0],
        window: win,
        beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.95, pivot: b0 },
        limbBinding: lm.lowerBind,
      });
    }

    // Champagne-Gold Hock / Forearm Speed-Spur Blade (matches golden heel spurs in 10_sh_baihu.jpg!)
    push({
      name: `BaihuLimb_${lm.legIdx}_SpeedSpur`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      geoKind: 'fbai_ribbon_flare',
      matKey: 'futuristSonicBrass',
      baseScale: [0.72, 0.86, 0.72],
      truckPos: addV(b2, [lm.side * 0.06, 0.08, -0.06]),
      truckRot: [lm.isFront ? 0.22 : 0.18, -sideSign(lm.side) * 0.16, lm.side * -0.24],
      mechaPos: addV(m2, [lm.side * 0.08, 0.12, -0.06]),
      mechaRot: [lm.isFront ? -0.18 : 0.26, -sideSign(lm.side) * 0.20, lm.side * -0.22],
      window: win,
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.72, pivot: b0 },
      limbBinding: lm.lowerBind,
    });
  }

  // ==========================================================================
  // E. SLEEK 24-SEGMENT S-CURVED TIGER TAIL (24 parts)
  // ==========================================================================
  const bTailCurve = new CatmullRomCurve3(
    [
      new Vector3(0, 1.54, -1.36),
      new Vector3(0, 1.32, -1.86),
      new Vector3(0, 1.18, -2.38),
      new Vector3(0, 1.34, -2.84),
      new Vector3(0, 1.66, -3.18),
    ],
    false,
    'centripetal'
  );
  const mTailCurve = new CatmullRomCurve3(
    [
      new Vector3(0, 2.26, -0.12),
      new Vector3(0, 1.98, -0.62),
      new Vector3(0, 1.72, -1.16),
      new Vector3(0, 1.78, -1.68),
      new Vector3(0, 2.08, -2.08),
    ],
    false,
    'centripetal'
  );

  const tailSegs = 24;
  for (let t = 0; t < tailSegs; t++) {
    const u = t / (tailSegs - 1);
    const bf = curveFrame(bTailCurve, u, [0, 1, 0]);
    const mf = curveFrame(mTailCurve, u, [0, 1, 0]);
    const taper = 1.06 - u * 0.38;
    const isTip = t === tailSegs - 1;
    push({
      name: `BaihuWhipTail_${t}`,
      group: 'six_wheels',
      geoKind: isTip ? 'fbai_tail_tip' : 'fbai_tail_seg',
      matKey: isTip
        ? 'futuristPlatinumWhite'
        : t % 3 === 1
          ? 'futuristObsidianChrome'
          : 'futuristPlatinumWhite',
      baseScale: isTip ? [1.0, 1.0, 1.08] : [taper, taper, 1.0],
      truckPos: asPos(bf.position),
      truckRot: asRot(bf.rotation),
      mechaPos: asPos(mf.position),
      mechaRot: asRot(mf.rotation),
      window: [0.28, 0.88],
      hingeArc: [0, 0.14, -0.16],
      beastAnim: { gait: 'feline_prowl', role: 'tail', side: t % 2 === 0 ? -1 : 1, limbIndex: 0, segU: u, pivot: [0, 1.54, -1.36] },
      limbBinding: 'torso',
    });
  }

  // ==========================================================================
  // F. 8 WIDE, BOLD, SCULPTURAL BOCCIONI WIND-TUNNEL METAL RIBBONS (10 parts total!)
  //    Learned from bee_r01: WIDE sculpted metallic ribbons (NEVER thin spaghetti!),
  //    consistent smooth backward -Z flow across 0% -> 50% -> 100% (ZERO hedgehog spike!).
  // ==========================================================================
  for (const side of [-1, 1] as const) {
    const tag = side < 0 ? 'L' : 'R';

    // 1) Monumental Champagne-Gold Upper-Flank Sweeping Ribbon (iconic sweeping band in 10_sh_baihu.jpg!)
    push({
      name: `FuturistBaihuRibbon_GoldFlank_${tag}`,
      group: 'six_wheels',
      geoKind: 'fbai_ribbon_wide_long',
      matKey: 'futuristSonicBrass',
      baseScale: [1.18, 1.24, 1.26],
      truckPos: [side * 0.42, 1.72, 0.44],
      truckRot: [0.06, -side * 0.14, side * -0.46],
      mechaPos: [side * 0.56, 3.56, 0.28],
      mechaRot: [0.16, -side * 0.34, side * -0.34],
      window: [0.24, 0.88],
      hingeArc: [side * 0.18, 0.12, -0.12],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.42, pivot: [0, 1.72, 0.44] },
      limbBinding: 'torso',
    });

    // 2) Sweeping Platinum-White Dorsal-Arch Wind Ribbon (soaring smoothly behind shoulder blades!)
    push({
      name: `FuturistBaihuRibbon_PlatinumDorsal_${tag}`,
      group: 'six_wheels',
      geoKind: 'fbai_ribbon_wide_long',
      matKey: 'futuristPlatinumWhite',
      baseScale: [1.12, 1.20, 1.20],
      truckPos: [side * 0.26, 1.94, 0.16],
      truckRot: [0.04, -side * 0.10, side * -0.22],
      mechaPos: [side * 0.38, 3.82, 0.34],
      mechaRot: [0.24, -side * 0.26, side * -0.20],
      window: [0.24, 0.88],
      hingeArc: [side * 0.16, 0.14, -0.12],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.48, pivot: [0, 1.90, 0.16] },
      limbBinding: 'torso',
    });

    // 3) Sweeping Platinum-White Haunch-Wake Sculptural Ribbon (peeling off the thigh!)
    push({
      name: `FuturistBaihuRibbon_HaunchWake_${tag}`,
      group: 'six_wheels',
      geoKind: 'fbai_ribbon_wide_mid',
      matKey: 'futuristPlatinumWhite',
      baseScale: [1.14, 1.18, 1.18],
      truckPos: [side * 0.48, 1.54, -0.78],
      truckRot: [-0.04, -side * 0.18, side * -0.52],
      mechaPos: [side * 0.46, 2.58, -0.06],
      mechaRot: [-0.08, -side * 0.32, side * -0.38],
      window: [0.26, 0.88],
      hingeArc: [side * 0.16, 0.10, -0.14],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: 0.78, pivot: [0, 1.54, -0.78] },
      limbBinding: 'torso',
    });

    // 4) Champagne-Gold Lower-Hip Curling Ribbon (echoing the lower gold swirl in 10_sh_baihu.jpg!)
    push({
      name: `FuturistBaihuRibbon_GoldHipCurl_${tag}`,
      group: 'six_wheels',
      geoKind: 'fbai_ribbon_wide_mid',
      matKey: 'futuristSonicBrass',
      baseScale: [1.02, 1.10, 1.08],
      truckPos: [side * 0.44, 1.24, -0.96],
      truckRot: [0.10, -side * 0.16, side * -0.64],
      mechaPos: [side * 0.40, 2.26, -0.14],
      mechaRot: [-0.14, -side * 0.28, side * -0.44],
      window: [0.26, 0.88],
      hingeArc: [side * 0.16, 0.08, -0.14],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: 0.82, pivot: [0, 1.24, -0.96] },
      limbBinding: 'torso',
    });

    // 5) Swept Platinum Forearm Speed-Blade (flows smoothly along forearm in both 0% & 100%!)
    push({
      name: `FuturistBaihuForearmBlade_${tag}`,
      group: 'smokestack_shoulders',
      geoKind: 'fbai_ribbon_flare',
      matKey: 'futuristPlatinumWhite',
      baseScale: [1.02, 1.08, 1.06],
      truckPos: [side * 0.56, 0.84, 1.18],
      truckRot: [-0.16, -side * 0.14, side * -0.36],
      mechaPos: side < 0 ? [-0.78, 3.16, 1.14] : [0.90, 3.12, -0.62],
      mechaRot: side < 0 ? [0.24, 0.22, 0.26] : [-0.28, -0.22, -0.26],
      window: [0.24, 0.86],
      spinRole: side > 0 ? 'sword_blade' : 'cannon_barrel',
      beastAnim: { gait: 'feline_prowl', role: 'foreleg', side, limbIndex: side < 0 ? 0 : 1, segU: 0.56, pivot: [side * 0.48, 1.56, 0.94] },
      limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
    });
  }

  return parts;
}

function sideSign(s: -1 | 1): number {
  return s;
}
