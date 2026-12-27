import {
  BufferGeometry,
  CatmullRomCurve3,
  Euler,
  Float32BufferAttribute,
  Matrix4,
  Quaternion,
  Vector3,
} from 'three';
import type { FullForgePartBlueprint } from './forgeAssembly514';
import type { PartKinematicsSpec, SignatureGroupId } from './forgeKinematics';

/**
 * #07 `b_cheetah` — Umberto Boccioni Italian Futurist Liquid-Chrome Wind-Tunnel Sculpture
 * ("凝固极速 · 液态镀铬猎豹风洞雕塑")
 *
 * Pure Three.js high-resolution parametric gallery sculpture (~290 purposeful parts):
 * - Zero glowing neon / zero plastic light strips / zero boxy robot slabs
 * - Pure 3-tone gallery metalwork:
 *     ~65% `futuristLiquidChrome`    (mirror-polished molten chrome outer muscle shells & Mach speed streams)
 *     ~25% `futuristBrushedTitanium` (satin dark titanium open-work ribcage, inner tendons & shadow ribbons)
 *     ~10% `futuristObsidianChrome`  (deep mirror-black chrome inner spine, eye sockets & anatomical shadow grooves)
 * - 0% Form: 5.8m mid-stride gathered-gallop cheetah sculpture (strictly aligned with 07_b_cheetah.jpg):
 *            sculpted feline chrome head, open-work anatomical ribcage, 2 planted paws at y=0.00 +
 *            2 coiled mid-air gallop limbs, 16+ layered twisting Boccioni wind-tunnel metal ribbons.
 * - 100% Form: Boccioni "Unique Forms of Continuity in Space" athletic forward-leaning liquid-chrome
 *              sprinter assassin with open-work ribcage, grounded feet at y=0.00, swept forearm speed-vanes,
 *              and dramatic fanned wind-tunnel metal shockwave ribbons behind shoulders & hips.
 */

type V = [number, number, number];
type P2 = [number, number];
type Part = FullForgePartBlueprint;

export const FUTURIST_CHEETAH_GEO_KINDS = [
  'fch_head_cranium',
  'fch_head_muzzle',
  'fch_head_jaw',
  'fch_head_ear',
  'fch_head_tear_band',
  'fch_neck_crest',
  'fch_neck_tendon',
  'fch_scapula_shell',
  'fch_torso_ribbon',
  'fch_sternum_keel',
  'fch_rib_arch',
  'fch_spine_vertebra',
  'fch_haunch_shell',
  'fch_pelvis_saddle',
  'fch_limb_upper',
  'fch_limb_lower',
  'fch_limb_tendon',
  'fch_joint_condyle',
  'fch_paw_pad',
  'fch_paw_toe',
  'fch_tail_seg',
  'fch_tail_tip',
  'fch_wind_ribbon_long',
  'fch_wind_ribbon_mid',
  'fch_wind_ribbon_twist',
  'fch_wind_crest',
  'fch_helm_visor',
  'fch_muscle_strap',
] as const;

export type FuturistCheetahGeoKind = (typeof FUTURIST_CHEETAH_GEO_KINDS)[number];

type FuturistMat = 'futuristLiquidChrome' | 'futuristBrushedTitanium' | 'futuristObsidianChrome';

// ============================================================================
// 1. HIGH-RESOLUTION LIQUID-METAL PARAMETRIC SCULPTURE KERNEL
// ============================================================================

function computeSculptNormals(geo: BufferGeometry, creaseDeg = 64): BufferGeometry {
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
      const list = buckets.get(key)!;
      let sx = 0;
      let sy = 0;
      let sz = 0;
      for (let m = 0; m < list.length; m++) {
        const nt = list[m];
        const dot = ux * unitFace[nt * 3] + uy * unitFace[nt * 3 + 1] + uz * unitFace[nt * 3 + 2];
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

  let total = 0;
  for (const g of expanded) total += g.getAttribute('position').count;
  const pos = new Float32Array(total * 3);
  const norm = new Float32Array(total * 3);
  const uv = new Float32Array(total * 2);

  let off = 0;
  for (const g of expanded) {
    const p = g.getAttribute('position');
    const n = g.getAttribute('normal');
    const u = g.getAttribute('uv');
    for (let i = 0; i < p.count; i++) {
      pos[(off + i) * 3] = p.getX(i);
      pos[(off + i) * 3 + 1] = p.getY(i);
      pos[(off + i) * 3 + 2] = p.getZ(i);
      norm[(off + i) * 3] = n.getX(i);
      norm[(off + i) * 3 + 1] = n.getY(i);
      norm[(off + i) * 3 + 2] = n.getZ(i);
      uv[(off + i) * 2] = u.getX(i);
      uv[(off + i) * 2 + 1] = u.getY(i);
    }
    off += p.count;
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

function xform(geo: BufferGeometry, pos: V = [0, 0, 0], rot: V = [0, 0, 0], scale: V = [1, 1, 1]): BufferGeometry {
  const mat = new Matrix4();
  mat.makeRotationFromEuler(new Euler(rot[0], rot[1], rot[2], 'XYZ'));
  mat.scale(new Vector3(scale[0], scale[1], scale[2]));
  mat.setPosition(pos[0], pos[1], pos[2]);
  geo.applyMatrix4(mat);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

function sweepAlongCurve(
  pts: V[],
  steps: number,
  profile: P2[],
  widthFn: (u: number) => number,
  heightFn: (u: number) => number,
  twistFn: (u: number) => number = () => 0,
  initialUp: V = [0, 1, 0],
  creaseDeg = 64
): BufferGeometry {
  const curve = new CatmullRomCurve3(pts.map((p) => new Vector3(...p)), false, 'centripetal');
  const n = profile.length;
  const ps: number[] = [];
  const uv: number[] = [];
  const ids: number[] = [];

  const prevT = curve.getTangentAt(0).normalize();
  const upVec = new Vector3(...initialUp);
  let frameY = upVec.clone().addScaledVector(prevT, -upVec.dot(prevT));
  if (frameY.lengthSq() < 1e-6) {
    frameY = new Vector3(1, 0, 0).addScaledVector(prevT, -prevT.x);
  }
  frameY.normalize();
  let frameX = frameY.clone().cross(prevT).normalize();
  frameY = prevT.clone().cross(frameX).normalize();

  const qRot = new Quaternion();

  for (let s = 0; s <= steps; s++) {
    const u = s / steps;
    const center = curve.getPointAt(u);
    const tang = curve.getTangentAt(u).normalize();
    if (s > 0) {
      qRot.setFromUnitVectors(prevT, tang);
      frameX.applyQuaternion(qRot).normalize();
      frameY.crossVectors(tang, frameX).normalize();
      frameX.crossVectors(frameY, tang).normalize();
      prevT.copy(tang);
    }

    const w = Math.max(0.002, widthFn(u));
    const h = Math.max(0.002, heightFn(u));
    const tw = twistFn(u);
    const ct = Math.cos(tw);
    const st = Math.sin(tw);

    for (let i = 0; i < n; i++) {
      const lx = profile[i][0] * w;
      const ly = profile[i][1] * h;
      const rx = lx * ct - ly * st;
      const ry = lx * st + ly * ct;
      const px = center.x + frameX.x * rx + frameY.x * ry;
      const py = center.y + frameX.y * rx + frameY.y * ry;
      const pz = center.z + frameX.z * rx + frameY.z * ry;
      ps.push(px, py, pz);
      uv.push(i / n, u);
    }
  }

  for (let s = 0; s < steps; s++) {
    for (let i = 0; i < n; i++) {
      const a = s * n + i;
      const b = s * n + ((i + 1) % n);
      const c = a + n;
      const d = b + n;
      ids.push(a, b, c, b, d, c);
    }
  }
  const endOff = steps * n;
  for (let i = 1; i < n - 1; i++) {
    ids.push(0, i + 1, i, endOff, endOff + i, endOff + i + 1);
  }

  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(ps, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(ids);
  return computeSculptNormals(g, creaseDeg);
}

function organicLoft(
  rings: [z: number, y: number, w: number, h: number, tiltX?: number][],
  loop: P2[],
  creaseDeg = 68
): BufferGeometry {
  const n = loop.length;
  const ps: number[] = [];
  const uv: number[] = [];
  const ids: number[] = [];

  rings.forEach(([z, y, w, h, tiltX = 0], j) => {
    const ct = Math.cos(tiltX);
    const st = Math.sin(tiltX);
    for (let i = 0; i < n; i++) {
      const px = loop[i][0] * w;
      const py = loop[i][1] * h;
      ps.push(px, y + py * ct, z + py * st);
      uv.push(i / n, j / Math.max(1, rings.length - 1));
    }
  });

  for (let j = 0; j < rings.length - 1; j++) {
    for (let i = 0; i < n; i++) {
      const a = j * n + i;
      const b = j * n + ((i + 1) % n);
      const c = a + n;
      const d = b + n;
      ids.push(a, b, c, b, d, c);
    }
  }
  const endOff = (rings.length - 1) * n;
  for (let i = 1; i < n - 1; i++) {
    ids.push(0, i + 1, i, endOff, endOff + i, endOff + i + 1);
  }

  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(ps, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(ids);
  return computeSculptNormals(g, creaseDeg);
}

const PROF_SMOOTH18: P2[] = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2 - Math.PI / 2;
  return [Math.cos(a), Math.sin(a)] as P2;
});

const PROF_MUSCLE16: P2[] = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2 - Math.PI / 2;
  const rx = Math.cos(a) * (0.94 + 0.08 * Math.cos(2 * a));
  const ry = Math.sin(a) * (0.96 + 0.10 * Math.sin(a));
  return [rx, ry] as P2;
});

const PROF_AERO_RIBBON: P2[] = [
  [-1.0, 0.0],
  [-0.58, 0.56],
  [0.0, 1.0],
  [0.58, 0.56],
  [1.0, 0.0],
  [0.52, -0.46],
  [0.0, -0.82],
  [-0.52, -0.46],
];

const PROF_FELINE_SKULL: P2[] = Array.from({ length: 18 }, (_, i) => {
  const a = (i / 18) * Math.PI * 2 - Math.PI / 2;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const cheek = s < 0.15 && s > -0.55 ? 1.12 : 0.94;
  const brow = s > 0.45 ? 1.06 : 1.0;
  return [c * cheek, s * brow] as P2;
});

const PROF_CURVED_SHELL: P2[] = [
  [-1.0, -0.25],
  [-0.68, 0.42],
  [-0.24, 0.90],
  [0.24, 0.90],
  [0.68, 0.42],
  [1.0, -0.25],
  [0.72, -0.42],
  [0.32, 0.24],
  [-0.32, 0.24],
  [-0.72, -0.42],
];

// ============================================================================
// 2. MUSEUM-GRADE `fch_*` GEOMETRY FACTORIES (28 Bespoke Liquid-Chrome Meshes)
//    All wind ribbons & bilateral muscle shells are cleanly X-centered so Left/Right
//    placement with `[rx, -side*ry, side*rz]` achieves 100.0% mirror symmetry!
// ============================================================================

export const FUTURIST_CHEETAH_GEO_FACTORIES: Record<FuturistCheetahGeoKind, () => BufferGeometry> = {
  // 1) Sculpted Mirror-Chrome Feline Cranium
  fch_head_cranium: () =>
    mergeGeos([
      organicLoft(
        [
          [-0.26, 0.02, 0.135, 0.125, -0.10],
          [-0.14, 0.06, 0.208, 0.175, -0.04],
          [0.0, 0.072, 0.228, 0.185, 0.0],
          [0.12, 0.05, 0.190, 0.152, 0.06],
          [0.24, 0.01, 0.138, 0.108, 0.12],
        ],
        PROF_FELINE_SKULL,
        72
      ),
      xform(
        sweepAlongCurve(
          [
            [-0.175, 0.06, -0.02],
            [-0.155, 0.125, 0.08],
            [-0.082, 0.125, 0.18],
            [0.0, 0.105, 0.22],
            [0.082, 0.125, 0.18],
            [0.155, 0.125, 0.08],
            [0.175, 0.06, -0.02],
          ],
          18,
          PROF_MUSCLE16,
          (u) => 0.030 + Math.sin(u * Math.PI) * 0.014,
          (u) => 0.024 + Math.sin(u * Math.PI) * 0.012,
          () => 0,
          [0, 1, 0],
          70
        )
      ),
    ]),

  // 2) Sleek Sculpted Cheetah Snout, Nasal Bridge & Whisker Pads
  fch_head_muzzle: () =>
    mergeGeos([
      organicLoft(
        [
          [-0.14, 0.03, 0.148, 0.118],
          [-0.02, 0.02, 0.138, 0.108],
          [0.10, 0.005, 0.112, 0.088],
          [0.19, -0.012, 0.080, 0.068],
          [0.24, -0.022, 0.044, 0.040],
        ],
        PROF_FELINE_SKULL,
        72
      ),
      xform(
        organicLoft(
          [
            [-0.08, 0.04, 0.054, 0.038],
            [0.06, 0.032, 0.050, 0.036],
            [0.18, 0.016, 0.046, 0.032],
            [0.24, 0.004, 0.028, 0.022],
          ],
          PROF_SMOOTH18,
          72
        ),
        [0, 0.028, 0]
      ),
    ]),

  // 3) Fierce Open Snarling Lower Mandible
  fch_head_jaw: () =>
    organicLoft(
      [
        [-0.18, 0.02, 0.108, 0.050],
        [-0.04, -0.01, 0.116, 0.054],
        [0.10, -0.02, 0.085, 0.044],
        [0.20, -0.006, 0.054, 0.032],
        [0.25, 0.010, 0.028, 0.018],
      ],
      PROF_MUSCLE16,
      70
    ),

  // 4) Small Rounded Aerodynamic Cheetah Ear
  fch_head_ear: () =>
    sweepAlongCurve(
      [
        [0, -0.02, 0.04],
        [0, 0.05, 0.0],
        [0, 0.105, -0.06],
        [0, 0.118, -0.11],
      ],
      12,
      PROF_CURVED_SHELL,
      (u) => 0.072 * Math.sin(Math.min(1, u * 0.85 + 0.15) * Math.PI) + 0.014,
      (u) => 0.028 * (1 - u * 0.45),
      () => 0,
      [0, 0, 1],
      62
    ),

  // 5) Dark Obsidian-Chrome Recessed Eye Cavity & Cheetah Tear-Mark Groove
  fch_head_tear_band: () =>
    sweepAlongCurve(
      [
        [0, 0.06, -0.04],
        [0.0, 0.04, 0.04],
        [0.0, -0.02, 0.12],
        [0.0, -0.08, 0.18],
      ],
      14,
      PROF_SMOOTH18,
      (u) => 0.024 * (1 - u * 0.45) + (u < 0.35 ? 0.015 : 0),
      (u) => 0.019 * (1 - u * 0.42),
      () => 0,
      [0, 1, 0],
      68
    ),

  // 6) Sweeping Arched Liquid-Chrome Neck Muscle Crest
  fch_neck_crest: () =>
    sweepAlongCurve(
      [
        [0, -0.06, -0.34],
        [0, 0.05, -0.12],
        [0, 0.08, 0.12],
        [0, -0.02, 0.34],
      ],
      20,
      PROF_CURVED_SHELL,
      (u) => 0.17 + Math.sin(u * Math.PI) * 0.085,
      (u) => 0.088 + Math.sin(u * Math.PI) * 0.036,
      () => 0,
      [0, 1, 0],
      68
    ),

  // 7) Curved Satin-Titanium Anatomical Neck / Torso Tendon Strut
  fch_neck_tendon: () =>
    sweepAlongCurve(
      [
        [0, -0.03, -0.30],
        [0, 0.04, -0.08],
        [0, 0.05, 0.12],
        [0, -0.02, 0.30],
      ],
      16,
      PROF_SMOOTH18,
      (u) => 0.034 + Math.sin(u * Math.PI) * 0.015,
      (u) => 0.034 + Math.sin(u * Math.PI) * 0.015,
      () => 0,
      [0, 1, 0],
      70
    ),

  // 8) Sculpted Mirror-Chrome Shoulder Scapula Mantle (X-centered Z-balanced for exact L/R mirror!)
  fch_scapula_shell: () =>
    sweepAlongCurve(
      [
        [0.0, 0.25, -0.26],
        [0.08, 0.10, -0.08],
        [0.10, -0.08, 0.10],
        [0.0, -0.25, 0.26],
      ],
      22,
      PROF_CURVED_SHELL,
      (u) => 0.18 + Math.sin(u * Math.PI) * 0.15,
      (u) => 0.078 + Math.sin(u * Math.PI) * 0.048,
      () => 0,
      [1, 0.25, 0],
      68
    ),

  // 9) Sweeping Diagonal Liquid-Chrome Flank Muscle Band (bridges shoulder -> hip over open ribcage!)
  fch_torso_ribbon: () =>
    sweepAlongCurve(
      [
        [0.0, 0.12, -0.68],
        [0.09, 0.06, -0.22],
        [0.09, -0.02, 0.22],
        [0.0, -0.10, 0.68],
      ],
      26,
      PROF_AERO_RIBBON,
      (u) => 0.115 + Math.sin(u * Math.PI) * 0.080,
      (u) => 0.036 + Math.sin(u * Math.PI) * 0.024,
      (u) => (u - 0.5) * 0.72,
      [1, 0.2, 0],
      48
    ),

  // 10) Deep Sculpted Aerodynamic Liquid-Chrome Sternum / Chest Keel
  fch_sternum_keel: () =>
    sweepAlongCurve(
      [
        [0, 0.08, -0.58],
        [0, -0.06, -0.18],
        [0, -0.10, 0.24],
        [0, 0.04, 0.60],
      ],
      24,
      PROF_CURVED_SHELL,
      (u) => 0.15 + Math.sin(u * Math.PI) * 0.14,
      (u) => 0.082 + Math.sin(u * Math.PI) * 0.050,
      () => Math.PI,
      [0, 1, 0],
      70
    ),

  // 11) ICONIC OPEN-WORK ANATOMICAL CURVED RIB ARCH (Satin Brushed Titanium!)
  fch_rib_arch: () =>
    sweepAlongCurve(
      [
        [0.0, 0.28, -0.04],
        [0.24, 0.24, -0.02],
        [0.37, 0.04, 0.01],
        [0.30, -0.18, 0.04],
        [0.05, -0.30, 0.06],
      ],
      22,
      PROF_AERO_RIBBON,
      (u) => 0.048 + Math.sin(u * Math.PI) * 0.025,
      (u) => 0.025 + Math.sin(u * Math.PI) * 0.013,
      (u) => u * 0.32,
      [0, 0, 1],
      56
    ),

  // 12) Dark Obsidian-Chrome Articulated Spine Vertebra Core
  fch_spine_vertebra: () =>
    mergeGeos([
      organicLoft(
        [
          [-0.11, 0, 0.11, 0.095],
          [0.0, 0.01, 0.135, 0.118],
          [0.11, 0, 0.105, 0.092],
        ],
        PROF_SMOOTH18,
        66
      ),
      xform(
        sweepAlongCurve(
          [
            [0, 0.06, 0.06],
            [0, 0.16, -0.04],
            [0, 0.20, -0.14],
          ],
          10,
          PROF_AERO_RIBBON,
          (u) => 0.028 * (1 - u * 0.55),
          (u) => 0.058 * (1 - u * 0.45),
          () => 0,
          [0, 1, 0],
          42
        )
      ),
    ]),

  // 13) Explosive Muscular Cheetah Haunch / Hindquarter Chrome Shell (Z-balanced!)
  fch_haunch_shell: () =>
    sweepAlongCurve(
      [
        [0.0, 0.26, -0.28],
        [0.09, 0.12, -0.09],
        [0.10, -0.08, 0.10],
        [0.0, -0.28, 0.28],
      ],
      22,
      PROF_CURVED_SHELL,
      (u) => 0.20 + Math.sin(u * Math.PI) * 0.16,
      (u) => 0.090 + Math.sin(u * Math.PI) * 0.054,
      () => 0,
      [1, 0.2, 0],
      70
    ),

  // 14) Sleek Contoured Pelvis & Lumbar Arch Saddle
  fch_pelvis_saddle: () =>
    sweepAlongCurve(
      [
        [0, -0.02, -0.36],
        [0, 0.08, -0.10],
        [0, 0.09, 0.14],
        [0, 0.0, 0.36],
      ],
      20,
      PROF_CURVED_SHELL,
      (u) => 0.22 + Math.sin(u * Math.PI) * 0.085,
      (u) => 0.110 + Math.sin(u * Math.PI) * 0.040,
      () => 0,
      [0, 1, 0],
      68
    ),

  // 15) Smooth Anatomical Upper Limb Muscle (length along +Z [-0.42..+0.42])
  fch_limb_upper: () =>
    sweepAlongCurve(
      [
        [0, 0.0, -0.42],
        [0, 0.045, -0.16],
        [0, 0.028, 0.14],
        [0, 0.0, 0.42],
      ],
      22,
      PROF_MUSCLE16,
      (u) => 0.075 + Math.sin(Math.pow(u, 0.72) * Math.PI) * 0.098,
      (u) => 0.085 + Math.sin(Math.pow(u, 0.72) * Math.PI) * 0.115,
      () => 0,
      [0, 1, 0],
      72
    ),

  // 16) Sleek Tapered Lower Limb / Forearm / Sprinter Calf Muscle (length along +Z [-0.40..+0.40])
  fch_limb_lower: () =>
    sweepAlongCurve(
      [
        [0, 0.0, -0.40],
        [0, 0.032, -0.18],
        [0, 0.010, 0.12],
        [0, 0.0, 0.40],
      ],
      22,
      PROF_MUSCLE16,
      (u) => 0.054 + Math.sin(Math.pow(u, 0.65) * Math.PI) * 0.070,
      (u) => 0.064 + Math.sin(Math.pow(u, 0.65) * Math.PI) * 0.084,
      () => 0,
      [0, 1, 0],
      72
    ),

  // 17) Curved Dark-Titanium Flexor Tendon Strut
  fch_limb_tendon: () =>
    sweepAlongCurve(
      [
        [0, 0.0, -0.38],
        [0, -0.036, 0.0],
        [0, 0.0, 0.38],
      ],
      16,
      PROF_SMOOTH18,
      (u) => 0.025 + Math.sin(u * Math.PI) * 0.015,
      (u) => 0.029 + Math.sin(u * Math.PI) * 0.017,
      () => 0,
      [0, 1, 0],
      70
    ),

  // 18) Mirror-Black Obsidian-Chrome Anatomical Joint Condyle
  fch_joint_condyle: () =>
    organicLoft(
      [
        [-0.085, 0, 0.064, 0.064],
        [-0.042, 0, 0.100, 0.100],
        [0.042, 0, 0.100, 0.100],
        [0.085, 0, 0.064, 0.064],
      ],
      PROF_SMOOTH18,
      70
    ),

  // 19) Sculpted Feline Paw / Grounded Sprinter Foot Arch (flat sole sits cleanly at local y = -0.060!)
  fch_paw_pad: () =>
    organicLoft(
      [
        [-0.14, 0.018, 0.080, 0.066],
        [-0.02, 0.008, 0.122, 0.062],
        [0.10, -0.004, 0.132, 0.052],
        [0.18, -0.012, 0.094, 0.040],
        [0.22, -0.020, 0.046, 0.028],
      ],
      PROF_FELINE_SKULL,
      68
    ),

  // 20) Articulated Curved Liquid-Chrome Feline Toe
  fch_paw_toe: () =>
    sweepAlongCurve(
      [
        [0, 0.024, -0.07],
        [0, 0.028, 0.0],
        [0, 0.008, 0.065],
        [0, -0.018, 0.105],
      ],
      12,
      PROF_SMOOTH18,
      (u) => 0.028 * (1 - u * 0.45),
      (u) => 0.026 * (1 - u * 0.45),
      () => 0,
      [0, 1, 0],
      70
    ),

  // 21) Smooth Tapered Cheetah Tail Segment
  fch_tail_seg: () =>
    organicLoft(
      [
        [-0.12, 0, 0.088, 0.088],
        [-0.04, 0.004, 0.096, 0.096],
        [0.05, 0.004, 0.090, 0.090],
        [0.12, 0, 0.076, 0.076],
      ],
      PROF_SMOOTH18,
      72
    ),

  // 22) Rounded Aerodynamic Cheetah Tail Tip Bulb (signature silhouette of 07_b_cheetah.jpg!)
  fch_tail_tip: () =>
    organicLoft(
      [
        [-0.14, 0, 0.064, 0.064],
        [-0.02, 0.008, 0.088, 0.088],
        [0.08, 0.014, 0.098, 0.094],
        [0.16, 0.008, 0.066, 0.062],
        [0.20, 0.0, 0.022, 0.022],
      ],
      PROF_SMOOTH18,
      72
    ),

  // 23) MONUMENTAL 2.5m BOCCIONI LONG DORSAL WIND-TUNNEL RIBBON (X-centered YZ S-wave along -Z!)
  fch_wind_ribbon_long: () =>
    sweepAlongCurve(
      [
        [0.0, 0.0, 0.16],
        [0.0, 0.14, -0.32],
        [0.0, 0.26, -0.94],
        [0.0, 0.15, -1.58],
        [0.0, 0.04, -2.12],
        [0.0, 0.14, -2.54],
      ],
      36,
      PROF_AERO_RIBBON,
      (u) => 0.155 * Math.pow(1 - u * 0.90, 0.70) * (0.48 + 0.52 * Math.sin(Math.min(1, u * 1.4 + 0.18) * Math.PI * 0.65)),
      (u) => 0.030 * Math.pow(1 - u * 0.84, 0.8),
      (u) => Math.sin(u * Math.PI * 1.2) * 0.42,
      [0, 1, 0],
      34
    ),

  // 24) 1.9m SWEEPING FLANK / SHOULDER WIND-TUNNEL RIBBON (X-centered graceful S-wave along -Z!)
  fch_wind_ribbon_mid: () =>
    sweepAlongCurve(
      [
        [0.0, 0.0, 0.14],
        [0.0, 0.08, -0.30],
        [0.0, -0.05, -0.82],
        [0.0, 0.09, -1.36],
        [0.0, 0.18, -1.90],
      ],
      30,
      PROF_AERO_RIBBON,
      (u) => 0.135 * Math.pow(1 - u * 0.91, 0.72),
      (u) => 0.026 * Math.pow(1 - u * 0.85, 0.8),
      (u) => Math.sin(u * Math.PI) * 0.58,
      [0, 1, 0],
      34
    ),

  // 25) 1.7m LOWER HAUNCH / THIGH SPIRAL WIND-STREAM RIBBON (X-centered dip-and-whip along -Z!)
  fch_wind_ribbon_twist: () =>
    sweepAlongCurve(
      [
        [0.0, 0.0, 0.12],
        [0.0, -0.10, -0.30],
        [0.0, -0.20, -0.78],
        [0.0, -0.03, -1.26],
        [0.0, 0.22, -1.72],
      ],
      28,
      PROF_AERO_RIBBON,
      (u) => 0.122 * Math.pow(1 - u * 0.92, 0.72),
      (u) => 0.024 * Math.pow(1 - u * 0.84, 0.8),
      (u) => -Math.sin(u * Math.PI) * 0.65,
      [0, 1, 0],
      34
    ),

  // 26) 0.95m RAZOR HEAD-CROWN / ELBOW / HOCK AERODYNAMIC SPEED-CREST FIN (X-centered!)
  fch_wind_crest: () =>
    sweepAlongCurve(
      [
        [0.0, 0.0, 0.10],
        [0.0, 0.09, -0.18],
        [0.0, 0.14, -0.52],
        [0.0, 0.05, -0.94],
      ],
      22,
      PROF_AERO_RIBBON,
      (u) => 0.098 * Math.pow(1 - u * 0.92, 0.75),
      (u) => 0.024 * Math.pow(1 - u * 0.86, 0.8),
      (u) => Math.sin(u * Math.PI * 0.85) * 0.32,
      [0, 1, 0],
      32
    ),

  // 27) Italian Futurist Smooth Faceless Aerodynamic Speedster Helmet Shell
  fch_helm_visor: () =>
    mergeGeos([
      organicLoft(
        [
          [-0.24, 0.04, 0.105, 0.125, -0.22],
          [-0.10, 0.03, 0.172, 0.192, -0.06],
          [0.06, 0.01, 0.182, 0.200, 0.04],
          [0.18, -0.02, 0.140, 0.160, 0.12],
          [0.24, -0.04, 0.070, 0.098, 0.18],
        ],
        PROF_FELINE_SKULL,
        72
      ),
      xform(
        sweepAlongCurve(
          [
            [0, 0.12, 0.12],
            [0, 0.23, -0.06],
            [0, 0.27, -0.28],
            [0, 0.20, -0.46],
          ],
          16,
          PROF_AERO_RIBBON,
          (u) => 0.030 * (1 - u * 0.65),
          (u) => 0.088 * (1 - u * 0.58),
          () => 0,
          [0, 1, 0],
          36
        )
      ),
    ]),

  // 28) Flowing Sculpted Liquid-Chrome Anatomical Muscle Strap (X-centered!)
  fch_muscle_strap: () =>
    sweepAlongCurve(
      [
        [0.0, -0.02, -0.34],
        [0.0, 0.055, -0.10],
        [0.0, 0.048, 0.14],
        [0.0, -0.02, 0.34],
      ],
      18,
      PROF_AERO_RIBBON,
      (u) => 0.078 * (0.42 + 0.58 * Math.sin(u * Math.PI)),
      (u) => 0.028 * (0.45 + 0.55 * Math.sin(u * Math.PI)),
      () => 0,
      [0, 1, 0],
      48
    ),
};

export function createFuturistCheetahGeometries(): Record<FuturistCheetahGeoKind, BufferGeometry> {
  const out = {} as Record<FuturistCheetahGeoKind, BufferGeometry>;
  for (const kind of FUTURIST_CHEETAH_GEO_KINDS) {
    out[kind] = FUTURIST_CHEETAH_GEO_FACTORIES[kind]();
  }
  return out;
}

// ============================================================================
// 3. EXACT GEOMETRIC PLACEMENT & ALIGNMENT HELPERS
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
  if (yAxis.lengthSq() < 1e-6) {
    const alt = Math.abs(zAxis.y) < 0.9 ? new Vector3(0, 1, 0) : new Vector3(0, 0, 1);
    yAxis = alt.addScaledVector(zAxis, -alt.dot(zAxis));
  }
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
// 4. FULL FUTURIST LIQUID-CHROME CHEETAH SCULPTURE BLUEPRINT (~274 Parts)
// ============================================================================

export function buildFuturistCheetahBlueprints(): Part[] {
  const parts: Part[] = [];
  let nextId = 0;

  const push = (spec: {
    name: string;
    group: SignatureGroupId;
    isExteriorArmor?: boolean;
    geoKind: FuturistCheetahGeoKind;
    matKey: FuturistMat;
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
      Math.max(0.22, spec.baseScale[0]),
      Math.max(0.22, spec.baseScale[1]),
      Math.max(0.22, spec.baseScale[2]),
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
      hingeArc: spec.hingeArc ?? [0, 0.16, 0.12],
      spinRole: spec.spinRole,
      beastAnim: spec.beastAnim,
      limbBinding: spec.limbBinding,
    });
  };

  // --- Shared Spine Curves: 0% Coiled Gathered-Gallop Arch <-> 100% Forward-Leaning Athletic Sprinter ---
  const beastSpineCurve = new CatmullRomCurve3(
    [
      new Vector3(0, 1.56, -1.38),
      new Vector3(0, 1.90, -0.78),
      new Vector3(0, 1.84, -0.05),
      new Vector3(0, 1.78, 0.72),
      new Vector3(0, 1.82, 1.38),
      new Vector3(0, 1.94, 1.86),
    ],
    false,
    'centripetal'
  );

  const mechaSpineCurve = new CatmullRomCurve3(
    [
      new Vector3(0, 2.76, -0.08),
      new Vector3(0, 3.18, -0.04),
      new Vector3(0, 3.66, 0.04),
      new Vector3(0, 4.16, 0.14),
      new Vector3(0, 4.54, 0.22),
      new Vector3(0, 4.88, 0.28),
    ],
    false,
    'centripetal'
  );

  // ==========================================================================
  // A. SCULPTED MIRROR-CHROME CHEETAH HEAD & OPEN-WORK MUSCULAR NECK (30 parts)
  // ==========================================================================
  const headPivotB: V = [0, 1.88, 1.86];

  push({
    name: 'FuturistCheetahSkull_Main',
    group: 'windshield_matrix',
    geoKind: 'fch_head_cranium',
    matKey: 'futuristLiquidChrome',
    baseScale: [1.16, 1.14, 1.20],
    truckPos: [0, 1.94, 2.04],
    truckRot: [0.12, 0, 0],
    mechaPos: [0, 4.26, 0.36],
    mechaRot: [0.22, 0, 0],
    window: [0.20, 0.78],
    hingeArc: [0, 0.16, 0.14],
    beastAnim: { gait: 'feline_prowl', role: 'head', side: 1, limbIndex: 0, segU: 0.05, pivot: headPivotB },
    limbBinding: 'torso',
  });

  push({
    name: 'FuturistCheetahMuzzle_Main',
    group: 'windshield_matrix',
    geoKind: 'fch_head_muzzle',
    matKey: 'futuristLiquidChrome',
    baseScale: [1.14, 1.12, 1.20],
    truckPos: [0, 1.86, 2.32],
    truckRot: [0.16, 0, 0],
    mechaPos: [0, 4.04, 0.42],
    mechaRot: [1.28, 0, 0],
    window: [0.20, 0.78],
    hingeArc: [0, 0.14, 0.16],
    beastAnim: { gait: 'feline_prowl', role: 'head', side: 1, limbIndex: 0, segU: 0.02, pivot: headPivotB },
    limbBinding: 'torso',
  });

  push({
    name: 'FuturistCheetahJaw_Main',
    group: 'windshield_matrix',
    geoKind: 'fch_head_jaw',
    matKey: 'futuristLiquidChrome',
    baseScale: [1.10, 1.08, 1.16],
    truckPos: [0, 1.70, 2.26],
    truckRot: [0.36, 0, 0],
    mechaPos: [0, 3.76, 0.38],
    mechaRot: [1.46, 0, 0],
    window: [0.20, 0.78],
    beastAnim: { gait: 'feline_prowl', role: 'jaw', side: 1, limbIndex: 0, segU: 0.02, pivot: headPivotB },
    limbBinding: 'torso',
  });

  for (const side of [-1, 1] as const) {
    const tag = side < 0 ? 'L' : 'R';
    push({
      name: `FuturistCheetahTearGroove_${tag}`,
      group: 'windshield_matrix',
      isExteriorArmor: false,
      geoKind: 'fch_head_tear_band',
      matKey: 'futuristObsidianChrome',
      baseScale: [1.16, 1.16, 1.20],
      truckPos: [side * 0.138, 1.91, 2.22],
      truckRot: [0.12, side * 0.32, 0],
      mechaPos: [side * 0.18, 4.20, 0.44],
      mechaRot: [0.28, side * 0.42, side * -0.20],
      window: [0.22, 0.78],
      beastAnim: { gait: 'feline_prowl', role: 'head', side, limbIndex: 0, segU: 0.03, pivot: headPivotB },
      limbBinding: 'torso',
    });

    push({
      name: `FuturistCheetahEar_${tag}`,
      group: 'commander_head_weapons',
      geoKind: 'fch_head_ear',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.16, 1.16, 1.20],
      truckPos: [side * 0.158, 2.06, 1.96],
      truckRot: [-0.22, side * 0.34, side * -0.26],
      mechaPos: [side * 0.145, 5.16, 0.24],
      mechaRot: [-0.42, side * 0.28, side * -0.24],
      window: [0.26, 0.84],
      beastAnim: { gait: 'feline_prowl', role: 'head', side, limbIndex: 0, segU: 0.05, pivot: headPivotB },
      limbBinding: 'head',
    });

    // Swept Cheekbone & Jawline Sculptural Chrome Ribbons
    for (let c = 0; c < 2; c++) {
      push({
        name: `FuturistCheetahCheekFlange_${tag}_${c}`,
        group: 'windshield_matrix',
        geoKind: 'fch_muscle_strap',
        matKey: c === 0 ? 'futuristLiquidChrome' : 'futuristBrushedTitanium',
        baseScale: [1.08, 1.06, 0.94],
        truckPos: [side * (0.185 + c * 0.025), 1.84 - c * 0.09, 1.96 - c * 0.10],
        truckRot: [0.18 + c * 0.14, side * (0.24 - c * 0.08), side * (-0.28 - c * 0.12)],
        mechaPos: [side * (0.32 + c * 0.08), 4.44 - c * 0.14, 0.26 - c * 0.06],
        mechaRot: [0.12, side * (0.82 - c * 0.18), side * -0.26],
        window: [0.22, 0.78],
        beastAnim: { gait: 'feline_prowl', role: 'head', side, limbIndex: 0, segU: 0.04, pivot: headPivotB },
        limbBinding: 'torso',
      });
    }
  }

  // Smooth Faceless Italian Futurist Speedster Helmet (100% Hero Head!)
  push({
    name: 'FuturistCheetahSovereignHelm_Core',
    group: 'commander_head_weapons',
    geoKind: 'fch_helm_visor',
    matKey: 'futuristLiquidChrome',
    baseScale: [1.12, 1.14, 1.16],
    truckPos: [0, 1.90, 1.80],
    truckRot: [0.18, 0, 0],
    mechaPos: [0, 5.00, 0.30],
    mechaRot: [0.10, 0, 0],
    window: [0.24, 0.82],
    hingeArc: [0, 0.18, 0.10],
    beastAnim: { gait: 'feline_prowl', role: 'head', side: 1, limbIndex: 0, segU: 0.06, pivot: headPivotB },
    limbBinding: 'head',
  });
  push({
    name: 'FuturistCheetahSovereignHelm_Visor',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'fch_head_tear_band',
    matKey: 'futuristObsidianChrome',
    baseScale: [1.30, 0.94, 1.14],
    truckPos: [0, 1.88, 1.88],
    truckRot: [0.16, 0, Math.PI * 0.5],
    mechaPos: [0, 5.00, 0.44],
    mechaRot: [0.06, 0, Math.PI * 0.5],
    window: [0.24, 0.82],
    beastAnim: { gait: 'feline_prowl', role: 'head', side: 1, limbIndex: 0, segU: 0.06, pivot: headPivotB },
    limbBinding: 'head',
  });

  // Open-Work Muscular Neck (Outer Chrome Nape/Throat + 8 Inner Satin-Titanium/Obsidian Tendons!)
  const bNeckTop = alignSegment([0, 1.82, 1.24], [0, 2.00, 1.88], [0, 1, 0]);
  const mNeckTop = alignSegment([0, 4.40, 0.14], [0, 4.88, 0.24], [0, 0, -1]);
  push({
    name: 'FuturistCheetahNeck_Dorsal',
    group: 'windshield_matrix',
    geoKind: 'fch_neck_crest',
    matKey: 'futuristLiquidChrome',
    baseScale: [1.16, 1.10, Math.max(bNeckTop.len / 0.64, 0.96)],
    truckPos: bNeckTop.pos,
    truckRot: bNeckTop.rot,
    mechaPos: mNeckTop.pos,
    mechaRot: mNeckTop.rot,
    window: [0.18, 0.74],
    beastAnim: { gait: 'feline_prowl', role: 'head', side: 1, limbIndex: 0, segU: 0.10, pivot: [0, 1.80, 1.38] },
    limbBinding: 'head',
  });

  const bNeckThroat = alignSegment([0, 1.38, 1.22], [0, 1.68, 1.94], [0, -1, 0]);
  const mNeckThroat = alignSegment([0, 4.34, 0.26], [0, 4.84, 0.34], [0, 0, 1]);
  push({
    name: 'FuturistCheetahNeck_Throat',
    group: 'windshield_matrix',
    geoKind: 'fch_neck_crest',
    matKey: 'futuristLiquidChrome',
    baseScale: [0.90, 0.88, Math.max(bNeckThroat.len / 0.66, 0.96)],
    truckPos: bNeckThroat.pos,
    truckRot: bNeckThroat.rot,
    mechaPos: mNeckThroat.pos,
    mechaRot: mNeckThroat.rot,
    window: [0.18, 0.74],
    beastAnim: { gait: 'feline_prowl', role: 'head', side: 1, limbIndex: 0, segU: 0.10, pivot: [0, 1.80, 1.38] },
    limbBinding: 'torso',
  });

  for (const side of [-1, 1] as const) {
    const tag = side < 0 ? 'L' : 'R';
    for (let k = 0; k < 4; k++) {
      const bT = alignSegment(
        [side * (0.14 + k * 0.045), 1.46 + k * 0.10, 1.16 + k * 0.06],
        [side * (0.10 + k * 0.028), 1.72 + k * 0.075, 1.88],
        [side, 0.3, 0]
      );
      const mT = alignSegment(
        [side * (0.14 + k * 0.042), 4.34 + k * 0.03, 0.12 + k * 0.04],
        [side * (0.08 + k * 0.022), 4.84, 0.22 + k * 0.03],
        [side, 0.2, 0]
      );
      push({
        name: `FuturistCheetahNeckTendon_${tag}_${k}`,
        group: 'windshield_matrix',
        isExteriorArmor: k >= 2,
        geoKind: k === 3 ? 'fch_muscle_strap' : 'fch_neck_tendon',
        matKey: k === 3 ? 'futuristLiquidChrome' : k === 1 ? 'futuristObsidianChrome' : 'futuristBrushedTitanium',
        baseScale: [0.94, 0.94, Math.max(bT.len / 0.58, 0.88)],
        truckPos: bT.pos,
        truckRot: bT.rot,
        mechaPos: mT.pos,
        mechaRot: mT.rot,
        window: [0.18, 0.74],
        beastAnim: { gait: 'feline_prowl', role: 'head', side, limbIndex: 0, segU: 0.10, pivot: [0, 1.80, 1.38] },
        limbBinding: 'torso',
      });
    }

    // 2 Braided Liquid-Chrome Neck-to-Shoulder Sternocleidomastoid Flanges (sculpted muscle ribbon flow)
    for (let k = 0; k < 2; k++) {
      const bF = alignSegment(
        [side * (0.28 + k * 0.06), 1.48 + k * 0.24, 1.02 + k * 0.08],
        [side * (0.16 + k * 0.03), 1.76 + k * 0.16, 1.88 - k * 0.06],
        [side, 0.25, 0]
      );
      const mF = alignSegment(
        [side * (0.36 + k * 0.10), 4.30 + k * 0.08, 0.16 - k * 0.04],
        [side * (0.14 + k * 0.04), 4.78 + k * 0.04, 0.22 - k * 0.04],
        [side, 0.2, 0]
      );
      push({
        name: `FuturistCheetahNeckFlange_${tag}_${k}`,
        group: 'windshield_matrix',
        geoKind: 'fch_muscle_strap',
        matKey: 'futuristLiquidChrome',
        baseScale: [1.18 - k * 0.10, 1.14 - k * 0.08, Math.max(bF.len / 0.58, 0.98)],
        truckPos: bF.pos,
        truckRot: bF.rot,
        mechaPos: mF.pos,
        mechaRot: mF.rot,
        window: [0.18, 0.74],
        beastAnim: { gait: 'feline_prowl', role: 'head', side, limbIndex: 0, segU: 0.12, pivot: [0, 1.80, 1.38] },
        limbBinding: 'torso',
      });
    }

    // 2 Flowing Deltoid-to-Scapula Mirror-Chrome Muscle Ribbons bridging neck, shoulder & upper arm
    for (let k = 0; k < 2; k++) {
      const bD = alignSegment(
        [side * (0.34 + k * 0.05), 1.76 - k * 0.16, 0.98 - k * 0.18],
        [side * (0.40 + k * 0.02), 1.18 - k * 0.08, 0.66 - k * 0.08],
        [side, 0.15, 0.35]
      );
      const mD = alignSegment(
        [side * (0.58 + k * 0.08), 4.46 - k * 0.08, 0.12 - k * 0.06],
        [side * (0.86 + k * 0.06), 3.96 - k * 0.08, 0.08 - k * 0.04],
        [side, 0.2, 0.35]
      );
      push({
        name: `FuturistCheetahDeltoidRibbon_${tag}_${k}`,
        group: 'smokestack_shoulders',
        geoKind: 'fch_muscle_strap',
        matKey: 'futuristLiquidChrome',
        baseScale: [1.22, 1.18, Math.max(bD.len / 0.58, 0.94)],
        truckPos: bD.pos,
        truckRot: bD.rot,
        mechaPos: mD.pos,
        mechaRot: mD.rot,
        window: [0.22, 0.80],
        beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.26, pivot: [0, 1.66, 0.88] },
        limbBinding: side < 0 ? 'arm_l' : 'arm_r',
      });
    }
  }

  // ==========================================================================
  // B. OPEN-WORK ANATOMICAL RIBCAGE, 22 VERTEBRAE & LIQUID-CHROME TORSO MANTLES (78 parts)
  // ==========================================================================
  const spineCount = 22;
  for (let s = 0; s < spineCount; s++) {
    const u = s / (spineCount - 1);
    const bf = curveFrame(beastSpineCurve, u, [0, 1, 0]);
    const mf = curveFrame(mechaSpineCurve, u, [0, 0, -1]);
    const sc = 0.84 + Math.sin(u * Math.PI) * 0.28;
    push({
      name: `CheetahSprintSpine_${s}`,
      group: 'grille_abdomen',
      isExteriorArmor: false,
      geoKind: 'fch_spine_vertebra',
      matKey: s % 3 === 0 ? 'futuristBrushedTitanium' : 'futuristObsidianChrome',
      baseScale: [sc, sc, 0.94],
      truckPos: asPos(bf.position),
      truckRot: asRot(bf.rotation),
      mechaPos: asPos(mf.position),
      mechaRot: asRot(mf.rotation),
      window: [0.14, 0.72],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side: s % 2 === 0 ? -1 : 1, limbIndex: 0, segU: u, pivot: asPos(bf.position) },
      limbBinding: 'torso',
    });
  }

  // 11 PAIRS (22 parts) OF CURVED ANATOMICAL SATIN-TITANIUM RIBS (07_b_cheetah.jpg centerpiece!)
  const ribCount = 11;
  for (let r = 0; r < ribCount; r++) {
    const t = r / (ribCount - 1);
    const uB = 0.22 + t * 0.50;
    const uM = 0.22 + t * 0.50;
    const bf = curveFrame(beastSpineCurve, uB, [0, 1, 0]);
    const mf = curveFrame(mechaSpineCurve, uM, [0, 0, -1]);
    const girth = 0.72 + Math.sin(t * Math.PI) * 0.44;

    for (const side of [-1, 1] as const) {
      const tag = side < 0 ? 'L' : 'R';
      const bEuler = new Euler().setFromRotationMatrix(
        new Matrix4()
          .makeBasis(bf.x, bf.y, bf.z)
          .multiply(new Matrix4().makeRotationFromEuler(new Euler(0.24, side < 0 ? Math.PI : 0, 0, 'XYZ')))
      );
      const mEuler = new Euler().setFromRotationMatrix(
        new Matrix4()
          .makeBasis(mf.x, mf.y, mf.z)
          .multiply(new Matrix4().makeRotationFromEuler(new Euler(0.18, side < 0 ? Math.PI : 0, 0, 'XYZ')))
      );
      push({
        name: `FuturistCheetahRib_${tag}_${r}`,
        group: 'grille_abdomen',
        geoKind: 'fch_rib_arch',
        matKey: r % 3 === 1 ? 'futuristObsidianChrome' : 'futuristBrushedTitanium',
        baseScale: [girth * 1.10, girth * 1.14, 1.0],
        truckPos: asPos(bf.position.clone().addScaledVector(bf.y, -0.26 * girth)),
        truckRot: asRot(bEuler),
        mechaPos: asPos(mf.position.clone().addScaledVector(mf.y, -0.20 * girth)),
        mechaRot: asRot(mEuler),
        window: [0.16, 0.74],
        beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: uB, pivot: asPos(bf.position) },
        limbBinding: 'torso',
      });

      // Outer specular liquid-chrome rib ridge highlighting the sculptural open-work ribcage
      push({
        name: `FuturistCheetahRibChrome_${tag}_${r}`,
        group: 'grille_abdomen',
        geoKind: 'fch_rib_arch',
        matKey: 'futuristLiquidChrome',
        baseScale: [girth * 1.13, girth * 1.11, 0.62],
        truckPos: asPos(
          bf.position
            .clone()
            .addScaledVector(bf.y, -0.25 * girth)
            .addScaledVector(bf.z, 0.022)
        ),
        truckRot: asRot(bEuler),
        mechaPos: asPos(
          mf.position
            .clone()
            .addScaledVector(mf.y, -0.19 * girth)
            .addScaledVector(mf.z, 0.020)
        ),
        mechaRot: asRot(mEuler),
        window: [0.16, 0.74],
        beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: uB, pivot: asPos(bf.position) },
        limbBinding: 'torso',
      });
    }
  }

  // 6 Sculpted Liquid-Chrome Dorsal Spine Aero-Crests sweeping along the arched back
  for (let c = 0; c < 6; c++) {
    const u = 0.18 + (c / 5) * 0.66;
    const bf = curveFrame(beastSpineCurve, u, [0, 1, 0]);
    const mf = curveFrame(mechaSpineCurve, u, [0, 0, -1]);
    const sc = 0.56 + Math.sin((c / 5) * Math.PI) * 0.26;
    push({
      name: `FuturistCheetahDorsalCrest_${c}`,
      group: 'grille_abdomen',
      geoKind: 'fch_wind_crest',
      matKey: 'futuristLiquidChrome',
      baseScale: [sc * 0.65, sc * 0.78, sc * 0.76],
      truckPos: asPos(bf.position.clone().addScaledVector(bf.y, 0.14)),
      truckRot: [0.10 - u * 0.18, 0, 0],
      mechaPos: asPos(mf.position.clone().addScaledVector(mf.y, -0.14)),
      mechaRot: [0.34 - u * 0.42, 0, 0],
      window: [0.18, 0.76],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side: 1, limbIndex: 0, segU: u, pivot: asPos(bf.position) },
      limbBinding: 'torso',
    });
  }

  // Sternum Keel & Pelvis Arch Saddle
  push({
    name: 'FuturistCheetahSternum_Main',
    group: 'windshield_matrix',
    geoKind: 'fch_sternum_keel',
    matKey: 'futuristLiquidChrome',
    baseScale: [1.16, 1.18, 1.26],
    truckPos: [0, 1.24, 0.56],
    truckRot: [-0.26, 0, 0],
    mechaPos: [0, 3.70, 0.34],
    mechaRot: [1.46, 0, 0],
    window: [0.16, 0.74],
    beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side: 1, limbIndex: 0, segU: 0.35, pivot: [0, 1.50, 0.56] },
    limbBinding: 'torso',
  });

  push({
    name: 'FuturistCheetahPelvis_Saddle',
    group: 'grille_abdomen',
    geoKind: 'fch_pelvis_saddle',
    matKey: 'futuristLiquidChrome',
    baseScale: [1.24, 1.20, 1.20],
    truckPos: [0, 1.86, -0.96],
    truckRot: [0.32, 0, 0],
    mechaPos: [0, 2.88, 0.04],
    mechaRot: [1.52, 0, 0],
    window: [0.16, 0.74],
    beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side: 1, limbIndex: 1, segU: 0.75, pivot: [0, 1.66, -0.96] },
    limbBinding: 'torso',
  });

  // Layered Sculptural Mirror-Chrome Shoulder Mantles, Diagonal Flank Ribbons, Haunches & Tendons (32 parts)
  for (const side of [-1, 1] as const) {
    const tag = side < 0 ? 'L' : 'R';
    const armBind: PartKinematicsSpec['limbBinding'] = side < 0 ? 'arm_l' : 'arm_r';
    const legBind: PartKinematicsSpec['limbBinding'] = side < 0 ? 'leg_l' : 'leg_r';

    // Outer & Inner Layered Shoulder Scapula Mantles (exact mirror!)
    push({
      name: `FuturistCheetahScapula_${tag}`,
      group: 'smokestack_shoulders',
      geoKind: 'fch_scapula_shell',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.26, 1.28, 1.26],
      truckPos: [side * 0.36, 1.66, 0.88],
      truckRot: side > 0 ? [0.16, 0.12, -0.18] : [0.16, Math.PI - 0.12, -0.18],
      mechaPos: [side * 0.64, 4.40, 0.16],
      mechaRot: side > 0 ? [0.10, -0.22, -0.28] : [0.10, Math.PI + 0.22, -0.28],
      window: [0.22, 0.80],
      hingeArc: [side * 0.22, 0.16, 0.14],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.28, pivot: [0, 1.66, 0.88] },
      limbBinding: armBind,
    });

    push({
      name: `FuturistCheetahScapula_Inner_${tag}`,
      group: 'smokestack_shoulders',
      geoKind: 'fch_muscle_strap',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.32, 1.26, 1.38],
      truckPos: [side * 0.34, 1.56, 0.82],
      truckRot: [0.36, side * 0.22, side * -0.24],
      mechaPos: [side * 0.54, 4.30, 0.08],
      mechaRot: [0.24, side * 0.34, side * -0.26],
      window: [0.22, 0.80],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.28, pivot: [0, 1.66, 0.88] },
      limbBinding: armBind,
    });

    // 3 Layered Diagonal Sweeping Liquid-Chrome Muscle Ribbons framing the Open-Work Ribcage!
    push({
      name: `FuturistCheetahTorsoRibbon_Upper_${tag}`,
      group: 'grille_abdomen',
      geoKind: 'fch_torso_ribbon',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.16, 1.24, 1.20],
      truckPos: [side * 0.36, 1.76, 0.08],
      truckRot: side > 0 ? [0.18, 0.08, -0.22] : [0.18, Math.PI - 0.08, -0.22],
      mechaPos: [side * 0.44, 3.86, 0.14],
      mechaRot: side > 0 ? [1.38, 0.24, -0.34] : [1.38, Math.PI - 0.24, -0.34],
      window: [0.18, 0.76],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: 0.50, pivot: [0, 1.74, 0.08] },
      limbBinding: 'torso',
    });

    push({
      name: `FuturistCheetahTorsoRibbon_Mid_${tag}`,
      group: 'grille_abdomen',
      geoKind: 'fch_torso_ribbon',
      matKey: 'futuristLiquidChrome',
      baseScale: [0.88, 0.96, 1.12],
      truckPos: [side * 0.34, 1.88, -0.18],
      truckRot: side > 0 ? [-0.08, 0.10, -0.44] : [-0.08, Math.PI - 0.10, -0.44],
      mechaPos: [side * 0.36, 3.92, -0.14],
      mechaRot: side > 0 ? [1.46, -0.24, -0.28] : [1.46, Math.PI + 0.24, -0.28],
      window: [0.18, 0.76],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: 0.56, pivot: [0, 1.84, -0.18] },
      limbBinding: 'torso',
    });

    push({
      name: `FuturistCheetahTorsoRibbon_Lower_${tag}`,
      group: 'grille_abdomen',
      geoKind: 'fch_torso_ribbon',
      matKey: 'futuristLiquidChrome',
      baseScale: [0.98, 1.06, 1.10],
      truckPos: [side * 0.30, 1.34, 0.12],
      truckRot: side > 0 ? [-0.26, 0.12, 0.44] : [-0.26, Math.PI - 0.12, 0.44],
      mechaPos: [side * 0.34, 3.38, 0.16],
      mechaRot: side > 0 ? [1.46, 0.30, 0.22] : [1.46, Math.PI - 0.30, 0.22],
      window: [0.18, 0.76],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: 0.52, pivot: [0, 1.34, 0.12] },
      limbBinding: 'torso',
    });

    // Explosive Muscular Haunch Carapace + Layered Thigh Crest Muscle Ribbons
    push({
      name: `FuturistCheetahHaunch_${tag}`,
      group: 'chassis_legs_wings',
      geoKind: 'fch_haunch_shell',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.28, 1.30, 1.26],
      truckPos: [side * 0.36, 1.58, -0.96],
      truckRot: side > 0 ? [-0.14, 0.14, -0.14] : [-0.14, Math.PI - 0.14, -0.14],
      mechaPos: [side * 0.36, 2.74, -0.02],
      mechaRot: side > 0 ? [0.12, 0.18, -0.16] : [0.12, Math.PI - 0.18, -0.16],
      window: [0.14, 0.72],
      beastAnim: { gait: 'feline_prowl', role: 'hindleg', side, limbIndex: side < 0 ? 2 : 3, segU: 0.10, pivot: [side * 0.36, 1.58, -0.96] },
      limbBinding: legBind,
    });

    push({
      name: `FuturistCheetahHaunch_Crest_${tag}`,
      group: 'chassis_legs_wings',
      geoKind: 'fch_muscle_strap',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.42, 1.36, 1.36],
      truckPos: [side * 0.42, 1.48, -0.84],
      truckRot: [-0.46, side * 0.20, side * -0.24],
      mechaPos: [side * 0.46, 2.66, 0.06],
      mechaRot: [1.28, side * 0.24, side * -0.22],
      window: [0.14, 0.72],
      beastAnim: { gait: 'feline_prowl', role: 'hindleg', side, limbIndex: side < 0 ? 2 : 3, segU: 0.16, pivot: [side * 0.36, 1.58, -0.96] },
      limbBinding: legBind,
    });

    // Dual Inner Brushed-Titanium Lumbar & Abdominal Tendons
    for (let k = 0; k < 2; k++) {
      push({
        name: `FuturistCheetahHipTendon_${tag}_${k}`,
        group: 'grille_abdomen',
        isExteriorArmor: false,
        geoKind: 'fch_neck_tendon',
        matKey: k === 0 ? 'futuristBrushedTitanium' : 'futuristObsidianChrome',
        baseScale: [1.14, 1.14, 1.36],
        truckPos: [side * (0.24 - k * 0.06), 1.56 - k * 0.16, -0.52 + k * 0.12],
        truckRot: [0.24 - k * 0.18, side * 0.12, 0],
        mechaPos: [side * (0.26 - k * 0.05), 3.18 + k * 0.24, -0.02 + k * 0.06],
        mechaRot: [1.44, side * 0.14, 0],
        window: [0.16, 0.74],
        beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: 0.65, pivot: [0, 1.56, -0.52] },
        limbBinding: 'torso',
      });
    }

    // Dual Sculpted Pectoral Breast Muscle Shells
    for (let k = 0; k < 2; k++) {
      push({
        name: `FuturistCheetahPectoral_${tag}_${k}`,
        group: 'windshield_matrix',
        geoKind: 'fch_muscle_strap',
        matKey: k === 0 ? 'futuristLiquidChrome' : 'futuristBrushedTitanium',
        baseScale: [1.50 - k * 0.18, 1.44 - k * 0.18, 1.18],
        truckPos: [side * (0.24 + k * 0.06), 1.44 + k * 0.14, 1.18 - k * 0.12],
        truckRot: [0.46 - k * 0.18, side * (0.42 - k * 0.12), side * -0.22],
        mechaPos: [side * (0.28 + k * 0.12), 4.20 + k * 0.12, 0.32 - k * 0.08],
        mechaRot: [0.18, side * (0.42 - k * 0.12), side * -0.28],
        window: [0.20, 0.76],
        beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.22, pivot: [0, 1.44, 1.18] },
        limbBinding: 'torso',
      });
    }

    // Back Latissimus Chrome Wings (sealing 100% Sprinter Back & framing 0% Dorsal Shoulders!)
    push({
      name: `FuturistCheetahBackLat_${tag}`,
      group: 'grille_abdomen',
      geoKind: 'fch_scapula_shell',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.02, 1.06, 1.04],
      truckPos: [side * 0.26, 1.82, 0.42],
      truckRot: side > 0 ? [0.44, 0.18, -0.34] : [0.44, Math.PI - 0.18, -0.34],
      mechaPos: [side * 0.34, 4.18, -0.14],
      mechaRot: side > 0 ? [0.18, 2.75, -0.22] : [0.18, Math.PI - 2.75, -0.22],
      window: [0.18, 0.76],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.36, pivot: [0, 1.82, 0.42] },
      limbBinding: 'torso',
    });

    // Dual Boccioni Hip / Flank Aero-Tasset Blades (melt into haunch at 0%, flare at sprinter hips at 100%!)
    for (let k = 0; k < 2; k++) {
      push({
        name: `FuturistCheetahHipBlade_${tag}_${k}`,
        group: 'chassis_legs_wings',
        geoKind: 'fch_wind_crest',
        matKey: 'futuristLiquidChrome',
        baseScale: [0.96 - k * 0.14, 1.02 - k * 0.12, 1.04 - k * 0.12],
        truckPos: [side * (0.38 + k * 0.04), 1.66 - k * 0.22, -0.96 - k * 0.12],
        truckRot: [-0.08 - k * 0.14, -side * (0.14 + k * 0.06), side * (-0.36 - k * 0.18)],
        mechaPos: [side * (0.48 + k * 0.06), 2.94 - k * 0.24, -0.08 - k * 0.06],
        mechaRot: [-0.28 - k * 0.14, -side * (0.28 + k * 0.08), side * (-0.32 - k * 0.14)],
        window: [0.18, 0.78],
        beastAnim: { gait: 'feline_prowl', role: 'hindleg', side, limbIndex: side < 0 ? 2 : 3, segU: 0.14, pivot: [side * 0.36, 1.58, -0.96] },
        limbBinding: legBind,
      });
    }
  }

  // ==========================================================================
  // C. FOUR FLUID ANATOMICAL SPRINTING LIMBS (104 parts — 26 parts per limb!)
  //    Planted paws calibrated flush at y = 0.058 -> lowest sole vertex = +0.002m!
  // ==========================================================================
  type LimbConfig = {
    legIdx: number;
    side: -1 | 1;
    isFront: boolean;
    bJoints: [V, V, V, V];
    mJoints: [V, V, V, V];
    upperBind: PartKinematicsSpec['limbBinding'];
    lowerBind: PartKinematicsSpec['limbBinding'];
  };

  const limbs: LimbConfig[] = [
    // Front-Left (0): Tucked dynamically mid-air under chest in 0% -> Left Sprinter Arm in 100%!
    {
      legIdx: 0,
      side: -1,
      isFront: true,
      bJoints: [
        [-0.38, 1.56, 0.88],
        [-0.40, 1.04, 0.56],
        [-0.34, 0.58, 0.78],
        [-0.30, 0.46, 0.62],
      ],
      mJoints: [
        [-0.74, 4.36, 0.14],
        [-1.02, 3.70, 0.04],
        [-1.14, 3.06, 0.34],
        [-1.16, 2.90, 0.46],
      ],
      upperBind: 'arm_l',
      lowerBind: 'forearm_l',
    },
    // Front-Right (1): PLANTED FLUSH AT y=0.00 in 0% -> Right Sprinter Arm in 100%!
    {
      legIdx: 1,
      side: 1,
      isFront: true,
      bJoints: [
        [0.38, 1.56, 0.88],
        [0.38, 0.98, 0.48],
        [0.30, 0.40, 0.20],
        [0.26, 0.058, 0.08],
      ],
      mJoints: [
        [0.74, 4.36, 0.14],
        [1.02, 3.70, 0.04],
        [1.14, 3.06, 0.34],
        [1.16, 2.90, 0.46],
      ],
      upperBind: 'arm_r',
      lowerBind: 'forearm_r',
    },
    // Hind-Left (2): PLANTED FLUSH AT y=0.00 in 0% -> Left Sprinter Leg (PLANTED y=0.00!)
    {
      legIdx: 2,
      side: -1,
      isFront: false,
      bJoints: [
        [-0.36, 1.58, -0.96],
        [-0.36, 1.06, -0.44],
        [-0.28, 0.50, -0.62],
        [-0.22, 0.058, -0.14],
      ],
      mJoints: [
        [-0.38, 2.68, 0.02],
        [-0.46, 1.54, 0.28],
        [-0.44, 0.58, 0.14],
        [-0.42, 0.058, 0.24],
      ],
      upperBind: 'leg_l',
      lowerBind: 'shin_l',
    },
    // Hind-Right (3): CROSSING FORWARD MID-STRIDE in 0% -> Right Sprinter Leg (PLANTED y=0.00!)
    {
      legIdx: 3,
      side: 1,
      isFront: false,
      bJoints: [
        [0.36, 1.58, -0.96],
        [0.36, 1.02, -0.36],
        [0.30, 0.56, -0.44],
        [0.24, 0.32, 0.16],
      ],
      mJoints: [
        [0.38, 2.68, -0.04],
        [0.44, 1.54, 0.06],
        [0.44, 0.58, -0.22],
        [0.42, 0.058, -0.14],
      ],
      upperBind: 'leg_r',
      lowerBind: 'shin_r',
    },
  ];

  for (const lm of limbs) {
    const [b0, b1, b2, b3] = lm.bJoints;
    const [m0, m1, m2, m3] = lm.mJoints;
    const tag = `${lm.isFront ? 'F' : 'R'}${lm.side < 0 ? 'L' : 'R'}`;
    const role = lm.isFront ? 'foreleg' : 'hindleg';
    const win: [number, number] = lm.isFront ? [0.22, 0.82] : [0.12, 0.74];

    // 3 Joint Condyles (root, mid, ankle/wrist)
    for (const [label, bp, mp, sc, segU, bind] of [
      ['JointRoot', b0, m0, 1.18, 0.05, lm.upperBind],
      ['JointMid', b1, m1, 0.96, 0.42, lm.upperBind],
      ['JointLow', b2, m2, 0.78, 0.76, lm.lowerBind],
    ] as const) {
      push({
        name: `CheetahSpringLeg_${lm.legIdx}_${label}`,
        group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
        isExteriorArmor: false,
        geoKind: 'fch_joint_condyle',
        matKey: 'futuristObsidianChrome',
        baseScale: [sc, sc, sc],
        truckPos: bp,
        truckRot: [0, lm.side * Math.PI * 0.5, 0],
        mechaPos: mp,
        mechaRot: [0, lm.side * Math.PI * 0.5, 0],
        window: win,
        beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU, pivot: b0 },
        limbBinding: bind,
      });
    }

    // Upper Limb Sculpted Liquid Chrome + Dual Interlaced Muscle Straps + Inner Tendon
    const bUp = alignSegment(b0, b1, [lm.side * 0.35, 0.35, 0.85]);
    const mUp = alignSegment(m0, m1, [lm.side * 0.45, 0.25, 0.85]);
    const upScaleZ = Math.max(bUp.len, mUp.len * 0.85) / 0.80;
    push({
      name: `CheetahSpringLeg_${lm.legIdx}_UpperChrome`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      geoKind: 'fch_limb_upper',
      matKey: 'futuristLiquidChrome',
      baseScale: [lm.isFront ? 0.98 : 1.24, lm.isFront ? 1.02 : 1.28, upScaleZ],
      truckPos: bUp.pos,
      truckRot: bUp.rot,
      mechaPos: mUp.pos,
      mechaRot: mUp.rot,
      window: win,
      hingeArc: [lm.side * 0.20, 0.14, lm.isFront ? 0.12 : -0.10],
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.25, pivot: b0 },
      limbBinding: lm.upperBind,
    });

    for (let s = 0; s < 2; s++) {
      push({
        name: `CheetahSpringLeg_${lm.legIdx}_UpperTendon_${s}`,
        group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
        isExteriorArmor: false,
        geoKind: 'fch_limb_tendon',
        matKey: s === 0 ? 'futuristBrushedTitanium' : 'futuristObsidianChrome',
        baseScale: [1.05, 1.08, upScaleZ * 0.98],
        truckPos: addV(bUp.pos, [lm.side * (-0.04 + s * 0.08), 0, -0.05 + s * 0.02]),
        truckRot: bUp.rot,
        mechaPos: addV(mUp.pos, [lm.side * (-0.04 + s * 0.08), 0, -0.06 + s * 0.02]),
        mechaRot: mUp.rot,
        window: win,
        beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.28, pivot: b0 },
        limbBinding: lm.upperBind,
      });
    }

    for (let s = 0; s < 2; s++) {
      push({
        name: `CheetahSpringLeg_${lm.legIdx}_UpperStrap_${s}`,
        group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
        geoKind: 'fch_muscle_strap',
        matKey: s === 0 ? 'futuristLiquidChrome' : 'futuristBrushedTitanium',
        baseScale: [1.14, 1.14, upScaleZ * 1.12],
        truckPos: addV(bUp.pos, [lm.side * (0.06 - s * 0.03), 0.03 - s * 0.04, 0.05 - s * 0.09]),
        truckRot: bUp.rot,
        mechaPos: addV(mUp.pos, [lm.side * (0.06 - s * 0.03), 0.03 - s * 0.04, 0.05 - s * 0.09]),
        mechaRot: mUp.rot,
        window: win,
        beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.30, pivot: b0 },
        limbBinding: lm.upperBind,
      });
    }

    // Lower Limb Sculpted Calf / Forearm + Outer Flowing Strap + Inner Tendon
    const bLo = alignSegment(b1, b2, [lm.side * 0.30, 0.30, 0.90]);
    const mLo = alignSegment(m1, m2, [lm.side * 0.35, 0.25, 0.90]);
    const loScaleZ = Math.max(bLo.len, mLo.len * 0.85) / 0.78;
    push({
      name: `CheetahSpringLeg_${lm.legIdx}_LowerChrome`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      geoKind: 'fch_limb_lower',
      matKey: 'futuristLiquidChrome',
      baseScale: [lm.isFront ? 0.94 : 1.12, lm.isFront ? 0.98 : 1.18, loScaleZ],
      truckPos: bLo.pos,
      truckRot: bLo.rot,
      mechaPos: mLo.pos,
      mechaRot: mLo.rot,
      window: win,
      hingeArc: [lm.side * 0.22, 0.14, lm.isFront ? 0.14 : -0.12],
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.62, pivot: b0 },
      limbBinding: lm.lowerBind,
    });

    push({
      name: `CheetahSpringLeg_${lm.legIdx}_LowerStrap`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      geoKind: 'fch_muscle_strap',
      matKey: 'futuristLiquidChrome',
      baseScale: [0.98, 1.02, loScaleZ * 1.06],
      truckPos: addV(bLo.pos, [lm.side * 0.04, 0.02, 0.04]),
      truckRot: bLo.rot,
      mechaPos: addV(mLo.pos, [lm.side * 0.04, 0.02, 0.04]),
      mechaRot: mLo.rot,
      window: win,
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.64, pivot: b0 },
      limbBinding: lm.lowerBind,
    });

    push({
      name: `CheetahSpringLeg_${lm.legIdx}_LowerTendon`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      isExteriorArmor: false,
      geoKind: 'fch_limb_tendon',
      matKey: 'futuristBrushedTitanium',
      baseScale: [0.92, 0.96, loScaleZ * 0.96],
      truckPos: addV(bLo.pos, [0, 0, -0.05]),
      truckRot: bLo.rot,
      mechaPos: addV(mLo.pos, [0, 0, -0.05]),
      mechaRot: mLo.rot,
      window: win,
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.65, pivot: b0 },
      limbBinding: lm.lowerBind,
    });

    // 3 Sculpted Interlaced Mirror-Chrome Limb Muscle Ribbons (quadriceps/biceps/achilles specular sheen!)
    push({
      name: `CheetahSpringLeg_${lm.legIdx}_UpperCrestRibbon`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      geoKind: 'fch_muscle_strap',
      matKey: 'futuristLiquidChrome',
      baseScale: [lm.isFront ? 1.04 : 1.28, lm.isFront ? 1.08 : 1.32, upScaleZ * 1.06],
      truckPos: addV(bUp.pos, [lm.side * 0.08, 0.04, 0.07]),
      truckRot: bUp.rot,
      mechaPos: addV(mUp.pos, [lm.side * 0.08, 0.04, 0.07]),
      mechaRot: mUp.rot,
      window: win,
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.24, pivot: b0 },
      limbBinding: lm.upperBind,
    });

    push({
      name: `CheetahSpringLeg_${lm.legIdx}_LowerOuterRibbon`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      geoKind: 'fch_muscle_strap',
      matKey: 'futuristLiquidChrome',
      baseScale: [0.94, 0.98, loScaleZ * 1.04],
      truckPos: addV(bLo.pos, [lm.side * -0.04, -0.02, 0.06]),
      truckRot: bLo.rot,
      mechaPos: addV(mLo.pos, [lm.side * -0.04, -0.02, 0.06]),
      mechaRot: mLo.rot,
      window: win,
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.60, pivot: b0 },
      limbBinding: lm.lowerBind,
    });

    push({
      name: `CheetahSpringLeg_${lm.legIdx}_AchillesChrome`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      geoKind: 'fch_limb_tendon',
      matKey: 'futuristLiquidChrome',
      baseScale: [0.84, 0.90, loScaleZ * 0.94],
      truckPos: addV(bLo.pos, [lm.side * 0.03, 0.02, -0.07]),
      truckRot: bLo.rot,
      mechaPos: addV(mLo.pos, [lm.side * 0.03, 0.02, -0.07]),
      mechaRot: mLo.rot,
      window: win,
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.68, pivot: b0 },
      limbBinding: lm.lowerBind,
    });

    // Metatarsal / Wrist Bridge (terminates cleanly on TOP of paw instep — zero floor dip!)
    const b3Instep: V =
      lm.legIdx === 1 || lm.legIdx === 2
        ? [b3[0], b3[1] + 0.075, b3[2] - 0.03]
        : [b3[0], b3[1] + 0.03, b3[2] - 0.02];
    const m3Instep: V =
      !lm.isFront
        ? [m3[0], m3[1] + 0.085, m3[2] - 0.03]
        : [m3[0], m3[1] + 0.02, m3[2] - 0.02];
    const bMeta = alignSegment(b2, b3Instep, [0, 1, 0]);
    const mMeta = alignSegment(m2, m3Instep, [0, 0, 1]);
    push({
      name: `CheetahSpringLeg_${lm.legIdx}_Metatarsal`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      geoKind: 'fch_limb_lower',
      matKey: 'futuristLiquidChrome',
      baseScale: [0.74, 0.78, Math.max(bMeta.len / 0.74, 0.56)],
      truckPos: bMeta.pos,
      truckRot: bMeta.rot,
      mechaPos: mMeta.pos,
      mechaRot: mMeta.rot,
      window: win,
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.82, pivot: b0 },
      limbBinding: lm.lowerBind,
    });

    // Sculpted Feline Paw / Grounded Sprinter Foot (flat sole flush at y = 0.002m!)
    const bPawRot: V =
      lm.legIdx === 0 ? [0.78, 0, 0] : lm.legIdx === 3 ? [0.36, 0, 0] : [0.0, lm.side * 0.06, 0];
    const mPawRot: V = lm.isFront ? [0.82, lm.side * 0.14, 0] : [0.0, lm.side * 0.08, 0];
    push({
      name: `CheetahSpringLeg_${lm.legIdx}_Paw`,
      group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
      geoKind: 'fch_paw_pad',
      matKey: 'futuristLiquidChrome',
      baseScale: lm.isFront ? [0.96, 1.0, 1.06] : [1.14, 1.0, 1.24],
      truckPos: b3,
      truckRot: bPawRot,
      mechaPos: m3,
      mechaRot: mPawRot,
      window: win,
      beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.94, pivot: b0 },
      limbBinding: lm.lowerBind,
    });

    // 4 Articulated Curved Mirror-Chrome Feline Toes
    for (let toe = 0; toe < 4; toe++) {
      const offX = (toe - 1.5) * 0.052;
      const offZ = 0.15 - Math.abs(toe - 1.5) * 0.025;
      push({
        name: `CheetahSpringLeg_${lm.legIdx}_Toe_${tag}_${toe}`,
        group: lm.isFront ? 'smokestack_shoulders' : 'chassis_legs_wings',
        geoKind: 'fch_paw_toe',
        matKey: toe === 1 || toe === 2 ? 'futuristLiquidChrome' : 'futuristBrushedTitanium',
        baseScale: [0.96, 0.96, 1.04],
        truckPos: addV(b3, [offX, lm.legIdx === 0 ? -0.04 : -0.015, lm.legIdx === 0 ? -0.06 : offZ]),
        truckRot: [lm.legIdx === 0 ? 1.12 : 0.06, offX * 2.2, 0],
        mechaPos: addV(m3, [offX * (lm.isFront ? 0.72 : 1.05), lm.isFront ? -0.08 : -0.015, lm.isFront ? 0.08 : offZ * 1.18]),
        mechaRot: [lm.isFront ? 1.05 : 0.04, offX * 2.0, 0],
        window: win,
        beastAnim: { gait: 'feline_prowl', role, side: lm.side, limbIndex: lm.legIdx, segU: 0.98, pivot: b0 },
        limbBinding: lm.lowerBind,
      });
    }
  }

  // ==========================================================================
  // D. SILKY 28-SEGMENT WHIPPING S-CURVE COUNTERBALANCE TAIL (28 parts)
  // ==========================================================================
  const bTailCurve = new CatmullRomCurve3(
    [
      new Vector3(0, 1.56, -1.36),
      new Vector3(0, 1.32, -1.88),
      new Vector3(0, 1.14, -2.44),
      new Vector3(0, 1.26, -2.96),
      new Vector3(0, 1.60, -3.40),
    ],
    false,
    'centripetal'
  );
  const mTailCurve = new CatmullRomCurve3(
    [
      new Vector3(0, 2.78, -0.14),
      new Vector3(0, 2.34, -0.68),
      new Vector3(0, 1.84, -1.28),
      new Vector3(0, 1.64, -1.84),
      new Vector3(0, 1.94, -2.28),
    ],
    false,
    'centripetal'
  );

  const tailSegs = 28;
  for (let t = 0; t < tailSegs; t++) {
    const u = t / (tailSegs - 1);
    const bf = curveFrame(bTailCurve, u, [0, 1, 0]);
    const mf = curveFrame(mTailCurve, u, [0, 1, 0]);
    const taper = 1.04 - u * 0.36;
    const isTip = t === tailSegs - 1;
    push({
      name: `CheetahWhipTail_${t}`,
      group: 'six_wheels',
      geoKind: isTip ? 'fch_tail_tip' : 'fch_tail_seg',
      matKey: isTip
        ? 'futuristLiquidChrome'
        : t % 3 === 1
          ? 'futuristBrushedTitanium'
          : 'futuristLiquidChrome',
      baseScale: isTip ? [0.94, 0.94, 1.04] : [taper, taper, 1.0],
      truckPos: asPos(bf.position),
      truckRot: asRot(bf.rotation),
      mechaPos: asPos(mf.position),
      mechaRot: asRot(mf.rotation),
      window: [0.30, 0.90],
      hingeArc: [0, 0.16, -0.18],
      beastAnim: { gait: 'feline_prowl', role: 'tail', side: t % 2 === 0 ? -1 : 1, limbIndex: 0, segU: u, pivot: [0, 1.56, -1.36] },
      limbBinding: 'torso',
    });
  }

  // ==========================================================================
  // E. 24 LAYERED BOCCIONI AERODYNAMIC WIND-TUNNEL METAL RIBBONS & VANES (25 parts)
  //    CRITICAL SYMMETRY: Ribbons extend along -Z, so `ry = -side * yaw` swings
  //    Left (`side = -1`) strictly outward to `-X` and Right (`side = +1`) strictly to `+X`!
  // ==========================================================================
  for (const side of [-1, 1] as const) {
    const tag = side < 0 ? 'L' : 'R';
    const forearmBind: PartKinematicsSpec['limbBinding'] = side < 0 ? 'forearm_l' : 'forearm_r';
    const legBind: PartKinematicsSpec['limbBinding'] = side < 0 ? 'shin_l' : 'shin_r';

    // 1) Monumental High Dorsal Wind-Tunnel Chrome Ribbon (arches HIGH over spine -> whips behind tail!)
    push({
      name: `FuturistWindRibbon_HighDorsal_${tag}`,
      group: 'six_wheels',
      geoKind: 'fch_wind_ribbon_long',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.18, 1.24, 1.38],
      truckPos: [side * 0.18, 1.96, 0.56],
      truckRot: [0.06, -side * 0.10, side * -0.18],
      mechaPos: [side * 0.36, 4.54, -0.06],
      mechaRot: [0.34, -side * 0.36, side * -0.26],
      window: [0.28, 0.92],
      hingeArc: [side * 0.24, 0.22, -0.18],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.40, pivot: [0, 1.88, 0.42] },
      limbBinding: 'torso',
    });

    // 2) Secondary Long Shoulder-Wake Liquid-Chrome Stream (sweeping past open ribcage!)
    push({
      name: `FuturistWindRibbon_ShoulderStream_${tag}`,
      group: 'six_wheels',
      geoKind: 'fch_wind_ribbon_long',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.08, 1.14, 1.26],
      truckPos: [side * 0.38, 1.80, 0.34],
      truckRot: [-0.06, -side * 0.16, side * -0.52],
      mechaPos: [side * 0.62, 4.40, -0.08],
      mechaRot: [0.16, -side * 0.48, side * -0.42],
      window: [0.28, 0.92],
      hingeArc: [side * 0.26, 0.20, -0.20],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.45, pivot: [0, 1.80, 0.28] },
      limbBinding: 'torso',
    });

    // 3) Upper-Flank Satin-Titanium Shadow Wind-Ribbon (tonal depth between chrome streams!)
    push({
      name: `FuturistWindRibbon_UpperFlankTit_${tag}`,
      group: 'six_wheels',
      geoKind: 'fch_wind_ribbon_long',
      matKey: 'futuristBrushedTitanium',
      baseScale: [0.96, 1.04, 1.18],
      truckPos: [side * 0.30, 1.90, 0.12],
      truckRot: [0.02, -side * 0.12, side * -0.34],
      mechaPos: [side * 0.48, 4.24, -0.14],
      mechaRot: [0.24, -side * 0.40, side * -0.32],
      window: [0.28, 0.92],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: 0.52, pivot: [0, 1.84, 0.12] },
      limbBinding: 'torso',
    });

    // 4) Mid-Flank Sweeping Satin-Titanium Ribbon
    push({
      name: `FuturistWindRibbon_MidFlankTit_${tag}`,
      group: 'six_wheels',
      geoKind: 'fch_wind_ribbon_mid',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.14, 1.18, 1.34],
      truckPos: [side * 0.42, 1.68, -0.22],
      truckRot: [0.08, -side * 0.20, side * -0.78],
      mechaPos: [side * 0.50, 3.98, -0.14],
      mechaRot: [0.04, -side * 0.52, side * -0.56],
      window: [0.30, 0.92],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: 0.62, pivot: [0, 1.68, -0.22] },
      limbBinding: 'torso',
    });

    // 5) Explosive Hip-Crest Mirror-Chrome Wind Ribbon (peeling off the arched haunch!)
    push({
      name: `FuturistWindRibbon_HipChrome_${tag}`,
      group: 'six_wheels',
      geoKind: 'fch_wind_ribbon_mid',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.18, 1.22, 1.38],
      truckPos: [side * 0.36, 1.82, -0.68],
      truckRot: [0.14, -side * 0.16, side * -0.34],
      mechaPos: [side * 0.44, 3.24, -0.16],
      mechaRot: [-0.12, -side * 0.42, side * -0.36],
      window: [0.30, 0.92],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: 0.78, pivot: [0, 1.74, -0.78] },
      limbBinding: 'torso',
    });

    // 6) Lower Thigh Spiral Wind-Stream Chrome Ribbon
    push({
      name: `FuturistWindRibbon_LowerHaunch_${tag}`,
      group: 'six_wheels',
      geoKind: 'fch_wind_ribbon_twist',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.14, 1.18, 1.32],
      truckPos: [side * 0.42, 1.48, -0.84],
      truckRot: [-0.06, -side * 0.22, side * -0.62],
      mechaPos: [side * 0.46, 2.88, -0.18],
      mechaRot: [-0.24, -side * 0.46, side * -0.48],
      window: [0.30, 0.92],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: 0.82, pivot: [0, 1.48, -0.84] },
      limbBinding: 'torso',
    });

    // 7) Deep Satin-Titanium Tail-Wake Ribbon
    push({
      name: `FuturistWindRibbon_TailWakeTit_${tag}`,
      group: 'six_wheels',
      geoKind: 'fch_wind_ribbon_twist',
      matKey: 'futuristBrushedTitanium',
      baseScale: [1.04, 1.08, 1.24],
      truckPos: [side * 0.28, 1.58, -1.16],
      truckRot: [0.16, -side * 0.14, side * -0.40],
      mechaPos: [side * 0.32, 3.58, -0.22],
      mechaRot: [-0.04, -side * 0.36, side * -0.28],
      window: [0.30, 0.92],
      beastAnim: { gait: 'feline_prowl', role: 'tail', side, limbIndex: 0, segU: 0.18, pivot: [0, 1.56, -1.36] },
      limbBinding: 'torso',
    });

    // 7b) Iconic Floating Upper-Arch Plume Chrome Wave (soaring clear above dorsal spine with negative space!)
    push({
      name: `FuturistWindRibbon_UpperArchPlume_${tag}`,
      group: 'six_wheels',
      geoKind: 'fch_wind_ribbon_long',
      matKey: 'futuristLiquidChrome',
      baseScale: [0.96, 1.18, 1.32],
      truckPos: [side * 0.10, 2.08, 0.92],
      truckRot: [0.12, -side * 0.06, side * -0.10],
      mechaPos: [side * 0.22, 4.62, -0.02],
      mechaRot: [0.44, -side * 0.28, side * -0.18],
      window: [0.28, 0.92],
      hingeArc: [side * 0.20, 0.24, -0.16],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.32, pivot: [0, 1.94, 0.62] },
      limbBinding: 'torso',
    });

    // 7c) Swept Cheek-to-Shoulder Neck-Whip Liquid-Chrome Ribbon
    push({
      name: `FuturistWindRibbon_NeckWhip_${tag}`,
      group: 'windshield_matrix',
      geoKind: 'fch_wind_ribbon_mid',
      matKey: 'futuristLiquidChrome',
      baseScale: [0.84, 0.90, 0.98],
      truckPos: [side * 0.20, 1.96, 1.66],
      truckRot: [0.04, -side * 0.10, side * -0.28],
      mechaPos: [side * 0.40, 4.58, 0.02],
      mechaRot: [0.28, -side * 0.34, side * -0.28],
      window: [0.24, 0.84],
      beastAnim: { gait: 'feline_prowl', role: 'head', side, limbIndex: 0, segU: 0.08, pivot: headPivotB },
      limbBinding: 'torso',
    });

    // 7d) Lower-Flank Twisted Belly-to-Thigh Chrome Wake Ribbon (curling under haunch in 07_b_cheetah.jpg!)
    push({
      name: `FuturistWindRibbon_BellyWake_${tag}`,
      group: 'six_wheels',
      geoKind: 'fch_wind_ribbon_twist',
      matKey: 'futuristLiquidChrome',
      baseScale: [0.98, 1.06, 1.16],
      truckPos: [side * 0.36, 1.24, -0.36],
      truckRot: [-0.10, -side * 0.18, side * -0.72],
      mechaPos: [side * 0.42, 2.52, -0.14],
      mechaRot: [-0.34, -side * 0.42, side * -0.44],
      window: [0.30, 0.92],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 1, segU: 0.72, pivot: [0, 1.38, -0.46] },
      limbBinding: 'torso',
    });

    // 8) Nape / Head-Crown Swept Liquid-Chrome Speed-Crest Fins
    push({
      name: `FuturistWindCrest_Nape_${tag}`,
      group: 'windshield_matrix',
      geoKind: 'fch_wind_crest',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.14, 1.16, 1.26],
      truckPos: [side * 0.12, 2.06, 1.62],
      truckRot: [0.14, -side * 0.12, side * -0.24],
      mechaPos: [side * 0.26, 4.64, 0.04],
      mechaRot: [0.42, -side * 0.26, side * -0.22],
      window: [0.24, 0.82],
      beastAnim: { gait: 'feline_prowl', role: 'head', side, limbIndex: 0, segU: 0.08, pivot: headPivotB },
      limbBinding: 'torso',
    });

    // 9) Upper-Shoulder Short Speed-Fin Crest
    push({
      name: `FuturistWindCrest_ShoulderFin_${tag}`,
      group: 'smokestack_shoulders',
      geoKind: 'fch_wind_crest',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.04, 1.08, 1.14],
      truckPos: [side * 0.24, 1.96, 1.12],
      truckRot: [0.18, -side * 0.14, side * -0.32],
      mechaPos: [side * 0.72, 4.58, 0.02],
      mechaRot: [0.26, -side * 0.36, side * -0.34],
      window: [0.24, 0.82],
      beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side, limbIndex: 0, segU: 0.24, pivot: [0, 1.84, 1.12] },
      limbBinding: 'torso',
    });

    // 10) Hind-Hock / Calf Boccioni Speed-Wake Fin (iconic Boccioni calf-wings in 100%!)
    push({
      name: `FuturistWindCrest_Hock_${tag}`,
      group: 'chassis_legs_wings',
      geoKind: 'fch_wind_crest',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.02, 1.06, 1.06],
      truckPos: [side * 0.34, 0.74, -0.58],
      truckRot: [-0.22, -side * 0.14, side * -0.35],
      mechaPos: [side * 0.48, 1.20, -0.14],
      mechaRot: [0.32, -side * 0.22, side * -0.24],
      window: [0.16, 0.76],
      beastAnim: { gait: 'feline_prowl', role: 'hindleg', side, limbIndex: side < 0 ? 2 : 3, segU: 0.65, pivot: [side * 0.36, 1.58, -0.96] },
      limbBinding: legBind,
    });

    // 11) Swept Liquid-Chrome Forearm Aerodynamic Speed-Vane Blades (ZERO neon! Preserves spinRole!)
    push({
      name: `CheetahTonfaBlade_${tag}_Main`,
      group: 'smokestack_shoulders',
      geoKind: 'fch_wind_crest',
      matKey: 'futuristLiquidChrome',
      baseScale: [1.14, 1.18, 1.28],
      truckPos: [side * 0.42, 1.18, 0.54],
      truckRot: [-0.26, -side * 0.18, side * -0.42],
      mechaPos: [side * 1.16, 3.26, 0.24],
      mechaRot: [-0.36, -side * 0.16, side * -0.18],
      window: [0.26, 0.86],
      hingeArc: [side * 0.24, 0.16, 0.14],
      spinRole: side > 0 ? 'sword_blade' : 'cannon_barrel',
      beastAnim: { gait: 'feline_prowl', role: 'foreleg', side, limbIndex: side < 0 ? 0 : 1, segU: 0.48, pivot: [side * 0.38, 1.56, 0.88] },
      limbBinding: forearmBind,
    });

    push({
      name: `CheetahTonfaBlade_${tag}_Sub`,
      group: 'smokestack_shoulders',
      geoKind: 'fch_wind_crest',
      matKey: 'futuristBrushedTitanium',
      baseScale: [0.88, 0.92, 1.06],
      truckPos: [side * 0.44, 1.06, 0.48],
      truckRot: [-0.18, -side * 0.24, side * -0.58],
      mechaPos: [side * 1.18, 3.14, 0.18],
      mechaRot: [-0.24, -side * 0.24, side * -0.28],
      window: [0.26, 0.86],
      beastAnim: { gait: 'feline_prowl', role: 'foreleg', side, limbIndex: side < 0 ? 0 : 1, segU: 0.52, pivot: [side * 0.38, 1.56, 0.88] },
      limbBinding: forearmBind,
    });
  }

  // Center Dorsal Crown Speed-Wave
  push({
    name: 'FuturistWindRibbon_CenterCrest',
    group: 'six_wheels',
    geoKind: 'fch_wind_ribbon_long',
    matKey: 'futuristLiquidChrome',
    baseScale: [1.06, 1.28, 1.32],
    truckPos: [0, 2.04, 0.18],
    truckRot: [0.08, 0, 0],
    mechaPos: [0, 4.46, -0.14],
    mechaRot: [0.28, 0, 0],
    window: [0.28, 0.92],
    beastAnim: { gait: 'feline_prowl', role: 'spine_seg', side: 1, limbIndex: 0, segU: 0.48, pivot: [0, 1.94, 0.18] },
    limbBinding: 'torso',
  });

  return parts;
}
