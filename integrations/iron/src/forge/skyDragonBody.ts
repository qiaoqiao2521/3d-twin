import {
  BufferGeometry,
  CatmullRomCurve3,
  Euler,
  Float32BufferAttribute,
  Matrix4,
  ShapeUtils,
  Vector2,
  Vector3,
} from 'three';
import type { FullForgePartBlueprint } from './forgeAssembly514';
import type { PartKinematicsSpec, SignatureGroupId } from './forgeKinematics';

/**
 * SkyDragon (`skydragon`) — R02 Museum-Grade Parametric Three.js Sculpture
 * - Form A (01 Beast): Soaring Chen Rong S-curve Eastern Mechanical Divine Dragon
 *   (bold chiseled head, single cohesive pair of thick zero-gap branched gold antlers,
 *    flush bronze clavicle shoulder collar, muscular armored body & four predatory limbs,
 *    sweeping multi-blade fan tail).
 * - Form B (03 Benchmark B): Species-Native Floating Coiled-Serpent Wind Sovereign
 *   (monolithic deep 3D V-taper cuirass & armored back carapace, enlarged 1.24x dragon-knight
 *    war helm with thick swept gold crown horns, pelvis-locked hip tassets, thick hexagonal
 *    dark-titanium coiled serpent body with 38% stepped antique-bronze belly scutes,
 *    6 wide stepped antique-bronze dorsal rib-wings, wide gleaming brushed-titanium scimitars).
 */

type V = [number, number, number];
type P2 = [number, number];
type Part = FullForgePartBlueprint;

export type SkyDragonMorphRole =
  | 'spine'
  | 'head_split'
  | 'helm'
  | 'torso'
  | 'arms'
  | 'wings'
  | 'tassets'
  | 'blades'
  | 'whiskers'
  | 'pearl'
  | 'link';

export const SKY_SOVEREIGN_PIVOTS = {
  pelvisPivot: [0, 3.64, 0.02] as V,
  waistPivot: [0, 3.96, 0.02] as V,
  chestPearl: [0, 4.68, 0.42] as V,
  neckPivot: [0, 5.18, 0.06] as V,
  headCenter: [0, 5.50, 0.08] as V,
  shoulderL: [-0.84, 4.76, 0.02] as V,
  shoulderR: [0.84, 4.76, 0.02] as V,
  elbowL: [-1.14, 4.14, 0.08] as V,
  elbowR: [1.14, 4.14, 0.08] as V,
  wristL: [-1.44, 3.60, 0.24] as V,
  wristR: [1.44, 3.60, 0.24] as V,
  wingHubL: [-0.54, 4.90, -0.36] as V,
  wingHubR: [0.54, 4.90, -0.36] as V,
  tassetPivotL: [-0.36, 3.54, 0.10] as V,
  tassetPivotR: [0.36, 3.54, 0.10] as V,
} as const;

type SkyLink = {
  readonly slots: readonly [string, string];
  readonly from: string;
  readonly to: string;
  readonly rad: number;
  readonly half: number;
  readonly bend: V;
};

export const SKY_LINK_TEMPLATE_RADIUS = 0.24;

export const SKY_BODY_LINKS: readonly SkyLink[] = [
  // Left & Right wing-hub <-> upper-wing root struts (tucked inward behind hub, never poking out!)
  {
    slots: ['DragonCelestialFloatGreave_290', 'DragonCelestialFloatGreave_294'],
    from: 'DragonCelestialFloatGreave_296',
    to: 'DragonCelestialFloatGreave_310',
    rad: 0.028,
    half: 0.36,
    bend: [0.22, 0.14, 0.42],
  },
  {
    slots: ['DragonCelestialFloatGreave_291', 'DragonCelestialFloatGreave_295'],
    from: 'DragonCelestialFloatGreave_297',
    to: 'DragonCelestialFloatGreave_311',
    rad: 0.028,
    half: 0.36,
    bend: [-0.22, 0.14, 0.42],
  },
  // Left & Right wing-hub <-> middle-wing root actuators (tucked cleanly inside hip/hub!)
  {
    slots: ['DragonCelestialFloatGreave_288', 'DragonCelestialFloatGreave_292'],
    from: 'DragonCelestialFloatGreave_298',
    to: 'DragonCelestialFloatGreave_316',
    rad: 0.026,
    half: 0.44,
    bend: [0.26, -0.10, 0.40],
  },
  {
    slots: ['DragonCelestialFloatGreave_289', 'DragonCelestialFloatGreave_293'],
    from: 'DragonCelestialFloatGreave_299',
    to: 'DragonCelestialFloatGreave_317',
    rad: 0.026,
    half: 0.44,
    bend: [-0.26, -0.10, 0.40],
  },
  // Left pauldron <-> shoulder rotor linkage (compact inside socket!)
  {
    slots: ['DragonGoldenCloudPauldron_28', 'DragonGoldenCloudPauldron_29'],
    from: 'DragonGoldenCloudPauldron_14',
    to: 'DragonClawGoldenArmor_80',
    rad: 0.022,
    half: 0.18,
    bend: [0.16, -0.18, -0.26],
  },
  // War helm <-> armored neck gimbal cradle (tucked cleanly inside neck column!)
  {
    slots: ['DragonWarGodCrownHelm_186', 'DragonWarGodCrownHelm_187'],
    from: 'DragonWarGodHelmDome',
    to: 'DragonWarGodCrownHelm_192',
    rad: 0.022,
    half: 0.24,
    bend: [0.02, -0.08, -0.35],
  },
  // Right blade guard <-> blade gold spine lock bar (tucked tightly along antler base & blade ricasso!)
  {
    slots: ['DragonThunderHalberdCrescent_382', 'DragonThunderHalberdCrescent_383'],
    from: 'DragonThunderHalberdShaft_293',
    to: 'DragonThunderHalberdCrescent_451',
    rad: 0.020,
    half: 0.24,
    bend: [-0.14, 0.14, -0.24],
  },
  // Whisker <-> base brace (ultra-thin, adjacent segments)
  {
    slots: ['DragonWhisker_9', 'DragonWhisker_11'],
    from: 'DragonWhisker_0',
    to: 'DragonWhisker_2',
    rad: 0.016,
    half: 0.26,
    bend: [-0.14, 0.16, -0.24],
  },
];

const skyLinkSlotSet = new Set(SKY_BODY_LINKS.flatMap((l) => l.slots));

const WING_SLOT_MAP = new Map<string, 0 | 1 | 2>();

export function skyDragonWingIndex(name: string): 0 | 1 | 2 | undefined {
  const mapped = WING_SLOT_MAP.get(name);
  if (mapped !== undefined) return mapped;
  if (!name.startsWith('DragonCelestialFloatGreave_')) return undefined;
  const idx = Number(name.slice(name.lastIndexOf('_') + 1));
  if (!Number.isFinite(idx)) return undefined;
  if (idx >= 310 && idx <= 315) return 0;
  if (idx >= 316 && idx <= 321) return 1;
  if (idx >= 322 && idx <= 327) return 2;
  if (idx === 574 || idx === 575) return 0;
  if (idx === 576 || idx === 577) return 2;
  return undefined;
}

export function skyDragonPartRole(name: string): SkyDragonMorphRole {
  if (skyLinkSlotSet.has(name)) return 'link';
  if (name.startsWith('DragonLivingCoilSeg_')) return 'spine';
  if (name === 'DragonShoulderBreathMuzzleCore' || name.startsWith('DragonThunderPearl_')) return 'pearl';
  if (name.startsWith('DragonShoulderCranium_') || name.startsWith('DragonShoulderHeadJaw_')) return 'head_split';
  if (name === 'DragonWarGodHelmDome' || name.startsWith('DragonWarGodCrownHelm_')) return 'helm';
  if (name.startsWith('DragonWhisker_')) return 'whiskers';
  if (
    name === 'DragonRightThunderHalberdCore' ||
    name.startsWith('DragonThunderHalberdShaft_') ||
    name.startsWith('DragonThunderHalberdCrescent_')
  ) {
    return 'blades';
  }
  if (name.startsWith('DragonCelestialFloatGreave_')) return 'wings';
  if (name.startsWith('DragonGoldenCloudPauldron_')) return 'arms';
  if (name.startsWith('DragonClawGoldenArmor_')) {
    const idx = Number(name.slice(name.lastIndexOf('_') + 1));
    if (Number.isFinite(idx) && idx < 16) return 'tassets';
    if (Number.isFinite(idx) && idx < 40) return 'torso';
    return 'arms';
  }
  return 'torso';
}

// ============================================================================
// 1. HARD-SURFACE PARAMETRIC SCULPTURE KERNEL (Pure Three.js + Creased Normals)
// ============================================================================

function computeCreasedNormals(geo: BufferGeometry, creaseDeg = 36): BufferGeometry {
  const nonIdx = geo.index ? geo.toNonIndexed() : geo;
  if (geo.index) geo.dispose();

  const posAttr = nonIdx.getAttribute('position');
  const count = posAttr.count;
  const triCount = Math.floor(count / 3);
  const cosThresh = Math.cos((creaseDeg * Math.PI) / 180);

  const faceNormals = new Float32Array(triCount * 3);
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
    if (fn.length() > 1e-10) {
      faceNormals[t * 3] = fn.x;
      faceNormals[t * 3 + 1] = fn.y;
      faceNormals[t * 3 + 2] = fn.z;
    } else {
      faceNormals[t * 3] = 0;
      faceNormals[t * 3 + 1] = 1;
      faceNormals[t * 3 + 2] = 0;
    }
    for (let k = 0; k < 3; k++) {
      const vi = i0 + k;
      const key = `${Math.round(posAttr.getX(vi) * 5000)},${Math.round(posAttr.getY(vi) * 5000)},${Math.round(posAttr.getZ(vi) * 5000)}`;
      let list = buckets.get(key);
      if (!list) {
        list = [];
        buckets.set(key, list);
      }
      list.push(t);
    }
  }

  const outNormals = new Float32Array(count * 3);
  const unitFace = new Float32Array(triCount * 3);
  for (let t = 0; t < triCount; t++) {
    const nx = faceNormals[t * 3];
    const ny = faceNormals[t * 3 + 1];
    const nz = faceNormals[t * 3 + 2];
    const len = Math.hypot(nx, ny, nz) || 1;
    unitFace[t * 3] = nx / len;
    unitFace[t * 3 + 1] = ny / len;
    unitFace[t * 3 + 2] = nz / len;
  }

  for (let t = 0; t < triCount; t++) {
    const ux = unitFace[t * 3];
    const uy = unitFace[t * 3 + 1];
    const uz = unitFace[t * 3 + 2];
    for (let k = 0; k < 3; k++) {
      const vi = t * 3 + k;
      const key = `${Math.round(posAttr.getX(vi) * 5000)},${Math.round(posAttr.getY(vi) * 5000)},${Math.round(posAttr.getZ(vi) * 5000)}`;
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

function xformGeo(
  geo: BufferGeometry,
  pos: V = [0, 0, 0],
  rot: V = [0, 0, 0],
  scale: V = [1, 1, 1]
): BufferGeometry {
  const mat = new Matrix4();
  mat.makeRotationFromEuler(new Euler(rot[0], rot[1], rot[2], 'XYZ'));
  mat.scale(new Vector3(scale[0], scale[1], scale[2]));
  mat.setPosition(pos[0], pos[1], pos[2]);
  geo.applyMatrix4(mat);
  geo.computeBoundingBox();
  geo.computeBoundingSphere();
  return geo;
}

type Ring3D = [x: number, y: number, z: number, w: number, h: number, pitch?: number, yaw?: number, roll?: number];

function loft3D(rings: Ring3D[], loop: P2[], creaseDeg = 36): BufferGeometry {
  const n = loop.length;
  const g = new BufferGeometry();
  const ps: number[] = [];
  const uv: number[] = [];
  const ids: number[] = [];
  const rotMat = new Matrix4();
  const eul = new Euler();
  const pt = new Vector3();

  rings.forEach(([cx, cy, cz, w, h, pitch = 0, yaw = 0, roll = 0], j) => {
    eul.set(pitch, yaw, roll, 'XYZ');
    rotMat.makeRotationFromEuler(eul);
    for (let i = 0; i < n; i++) {
      pt.set(loop[i][0] * w, loop[i][1] * h, 0).applyMatrix4(rotMat);
      ps.push(cx + pt.x, cy + pt.y, cz + pt.z);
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
  g.setAttribute('position', new Float32BufferAttribute(ps, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(ids);
  return computeCreasedNormals(g, creaseDeg);
}

function beveledSlab(
  outlineCCW: P2[],
  depth: number,
  bevelZ: number,
  bevelScale: number,
  deform?: (x: number, y: number, z: number) => V,
  creaseDeg = 34
): BufferGeometry {
  let cx = 0;
  let cy = 0;
  for (const [x, y] of outlineCCW) {
    cx += x;
    cy += y;
  }
  cx /= outlineCCW.length;
  cy /= outlineCCW.length;

  const inner: P2[] = outlineCCW.map(([x, y]) => [cx + (x - cx) * bevelScale, cy + (y - cy) * bevelScale]);
  const halfD = depth * 0.5;
  const midZ = Math.max(0.001, halfD - bevelZ);

  const layers: { pts: P2[]; z: number }[] = [
    { pts: inner, z: -halfD },
    { pts: outlineCCW, z: -midZ },
    { pts: outlineCCW, z: midZ },
    { pts: inner, z: halfD },
  ];

  const n = outlineCCW.length;
  const ps: number[] = [];
  const uv: number[] = [];
  const ids: number[] = [];

  for (let l = 0; l < 4; l++) {
    const { pts, z } = layers[l];
    for (let i = 0; i < n; i++) {
      const [px, py] = pts[i];
      const v = deform ? deform(px, py, z) : ([px, py, z] as V);
      ps.push(v[0], v[1], v[2]);
      uv.push(px * 2 + 0.5, py * 2 + 0.5);
    }
  }

  for (let l = 0; l < 3; l++) {
    const o0 = l * n;
    const o1 = (l + 1) * n;
    for (let i = 0; i < n; i++) {
      const ni = (i + 1) % n;
      ids.push(o0 + i, o0 + ni, o1 + i, o0 + ni, o1 + ni, o1 + i);
    }
  }

  const contour = inner.map(([x, y]) => new Vector2(x, y));
  const faces = ShapeUtils.triangulateShape(contour, []);
  const frontOff = 3 * n;
  for (const [ia, ib, ic] of faces) {
    ids.push(ia, ic, ib);
    ids.push(frontOff + ia, frontOff + ib, frontOff + ic);
  }

  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(ps, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(ids);
  return computeCreasedNormals(g, creaseDeg);
}

function steppedDrum(profileZR: [z: number, r: number][], segs = 20, creaseDeg = 38): BufferGeometry {
  const g = new BufferGeometry();
  const ps: number[] = [];
  const uv: number[] = [];
  const ids: number[] = [];

  for (let j = 0; j < profileZR.length; j++) {
    const [z, r] = profileZR[j];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      ps.push(Math.cos(a) * r, Math.sin(a) * r, z);
      uv.push(i / segs, j / Math.max(1, profileZR.length - 1));
    }
  }
  for (let j = 0; j < profileZR.length - 1; j++) {
    for (let i = 0; i < segs; i++) {
      const a = j * segs + i;
      const b = j * segs + ((i + 1) % segs);
      const c = a + segs;
      const d = b + segs;
      ids.push(a, b, c, b, d, c);
    }
  }
  const endOff = (profileZR.length - 1) * segs;
  for (let i = 1; i < segs - 1; i++) {
    ids.push(0, i + 1, i, endOff, endOff + i, endOff + i + 1);
  }
  g.setAttribute('position', new Float32BufferAttribute(ps, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(ids);
  return computeCreasedNormals(g, creaseDeg);
}

function smoothOrb(radius: number, segW = 22, segH = 16): BufferGeometry {
  const g = new BufferGeometry();
  const ps: number[] = [];
  const uv: number[] = [];
  const ids: number[] = [];
  for (let j = 0; j <= segH; j++) {
    const v = j / segH;
    const phi = v * Math.PI;
    const sy = Math.cos(phi) * radius;
    const sr = Math.sin(phi) * radius;
    for (let i = 0; i <= segW; i++) {
      const u = i / segW;
      const theta = u * Math.PI * 2;
      ps.push(Math.cos(theta) * sr, sy, Math.sin(theta) * sr);
      uv.push(u, v);
    }
  }
  const stride = segW + 1;
  for (let j = 0; j < segH; j++) {
    for (let i = 0; i < segW; i++) {
      const a = j * stride + i;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      ids.push(a, c, b, b, c, d);
    }
  }
  g.setAttribute('position', new Float32BufferAttribute(ps, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(ids);
  g.computeVertexNormals();
  g.computeBoundingBox();
  g.computeBoundingSphere();
  return g;
}

function steppedRing(innerR: number, outerR: number, depth: number, segs = 12): BufferGeometry {
  const g = new BufferGeometry();
  const ps: number[] = [];
  const uv: number[] = [];
  const ids: number[] = [];
  const h = depth * 0.5;
  const bh = h * 0.65;
  const br = innerR + (outerR - innerR) * 0.16;
  const or2 = outerR - (outerR - innerR) * 0.16;
  const prof: P2[] = [
    [innerR, -bh],
    [br, -h],
    [or2, -h],
    [outerR, -bh],
    [outerR, bh],
    [or2, h],
    [br, h],
    [innerR, bh],
  ];
  const pn = prof.length;
  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2 + Math.PI / segs;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    for (let p = 0; p < pn; p++) {
      const [r, z] = prof[p];
      ps.push(ca * r, sa * r, z);
      uv.push(i / segs, p / pn);
    }
  }
  for (let i = 0; i < segs; i++) {
    const ni = (i + 1) % segs;
    for (let p = 0; p < pn; p++) {
      const np = (p + 1) % pn;
      const a = i * pn + p;
      const b = ni * pn + p;
      const c = i * pn + np;
      const d = ni * pn + np;
      ids.push(a, c, b, b, c, d);
    }
  }
  g.setAttribute('position', new Float32BufferAttribute(ps, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(ids);
  return computeCreasedNormals(g, 34);
}

// ============================================================================
// 2. CROSS-SECTION PROFILES & R02 HERO GEOMETRY CATALOG
// ============================================================================

const LOOP_OCT: P2[] = [
  [-0.58, -1.0],
  [0.58, -1.0],
  [1.0, -0.48],
  [1.0, 0.44],
  [0.62, 1.0],
  [-0.62, 1.0],
  [-1.0, 0.44],
  [-1.0, -0.48],
];

// Thick rounded-hexagonal dragon/serpent carapace wrapping 260° around back, flanks & front-outer edges!
const LOOP_CARAPACE_FULL: P2[] = [
  [-0.54, -0.92],
  [0.54, -0.92],
  [0.94, -0.62],
  [1.06, -0.06],
  [0.98, 0.48],
  [0.64, 0.90],
  [0.20, 1.04],
  [-0.20, 1.04],
  [-0.64, 0.90],
  [-0.98, 0.48],
  [-1.06, -0.06],
  [-0.94, -0.62],
];

// Narrow central 40%-width stepped V-beveled antique-bronze belly scute (exposing dark titanium side armor!)
const LOOP_VENTRAL_NARROW: P2[] = [
  [-0.44, -1.0],
  [0.44, -1.0],
  [0.88, -0.58],
  [1.0, 0.12],
  [0.64, 0.88],
  [-0.64, 0.88],
  [-1.0, 0.12],
  [-0.88, -0.58],
];

const LOOP_HEX_ARMOR: P2[] = [
  [0, -1.0],
  [0.58, -0.74],
  [1.0, -0.16],
  [0.96, 0.36],
  [0.58, 0.86],
  [0, 1.06],
  [-0.58, 0.86],
  [-0.96, 0.36],
  [-1.0, -0.16],
  [-0.58, -0.74],
];

const LOOP_BLADE_DIAMOND: P2[] = [
  [0, -1.0],
  [0.55, -0.42],
  [1.0, 0.0],
  [0.55, 0.42],
  [0, 1.0],
  [-0.55, 0.42],
  [-1.0, 0.0],
  [-0.55, -0.42],
];

const LOOP_ROUND12: P2[] = Array.from({ length: 12 }, (_, i) => {
  const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
  return [Math.cos(a), Math.sin(a)] as P2;
});

const LOOP_LIMB_ARMOR: P2[] = [
  [0, -1.02],
  [0.68, -0.74],
  [1.0, -0.10],
  [0.94, 0.44],
  [0.52, 0.92],
  [0, 1.08],
  [-0.52, 0.92],
  [-0.94, 0.44],
  [-1.0, -0.10],
  [-0.68, -0.74],
];

export function createSkyDragonBodyGeometries() {
  // --- Link rods & sleeves ---
  const skyDragonJointRod = steppedDrum(
    [
      [-0.5, 0.56],
      [-0.36, 0.92],
      [-0.22, 0.64],
      [0.22, 0.64],
      [0.36, 0.92],
      [0.5, 0.56],
    ],
    14,
    38
  ).scale(SKY_LINK_TEMPLATE_RADIUS, SKY_LINK_TEMPLATE_RADIUS, 1);

  const skyDragonJointSleeve = loft3D(
    [
      [0, 0, -0.5, 0.72, 0.72],
      [0, 0, -0.34, 0.98, 0.98],
      [0, 0, 0.22, 0.96, 0.96],
      [0, 0, 0.34, 0.74, 0.74],
      [0, 0, 0.5, 0.66, 0.66],
    ],
    LOOP_OCT,
    32
  ).scale(SKY_LINK_TEMPLATE_RADIUS, SKY_LINK_TEMPLATE_RADIUS, 1);

  // --- 1. Bold Shingled Hexagonal-Octagonal Dragon/Serpent Carapace (Even Segments) ---
  // Wraps prominently around the back, flanks, AND front-left/front-right edges so front view reads 65% dark titanium!
  const skyDragonSpineKeel = mergeGeos([
    loft3D(
      [
        [0, 0.012, -0.145, 0.305, 0.255],
        [0, 0.028, -0.060, 0.335, 0.278],
        [0, 0.024, 0.055, 0.318, 0.264],
        [0, 0.008, 0.145, 0.268, 0.225],
      ],
      LOOP_CARAPACE_FULL,
      36
    ),
    // Twin bold front-outer beveled titanium cheek armor plates wrapping onto the belly flanks!
    xformGeo(
      beveledSlab(
        [
          [-0.125, -0.095],
          [0.115, -0.108],
          [0.140, 0.015],
          [0.055, 0.098],
          [-0.115, 0.078],
        ],
        0.056,
        0.016,
        0.72,
        undefined,
        30
      ),
      [0.245, -0.135, -0.005],
      [0.32, Math.PI * 0.5 - 0.42, 0.58]
    ),
    xformGeo(
      beveledSlab(
        [
          [-0.125, -0.095],
          [0.115, -0.108],
          [0.140, 0.015],
          [0.055, 0.098],
          [-0.115, 0.078],
        ],
        0.056,
        0.016,
        0.72,
        undefined,
        30
      ),
      [-0.245, -0.135, -0.005],
      [0.32, -(Math.PI * 0.5 - 0.42), -0.58]
    ),
    // Raised dorsal collar spine track
    xformGeo(
      loft3D(
        [
          [0, 0, -0.115, 0.135, 0.036],
          [0, 0.014, -0.01, 0.155, 0.046],
          [0, 0.008, 0.095, 0.125, 0.034],
        ],
        LOOP_OCT,
        32
      ),
      [0, 0.248, -0.01]
    ),
  ]);

  // Stepped 38%-42% center-width antique-bronze ventral belly shield (flush shingled profile — ZERO neck sawtooth!)
  const skyDragonVentralLink = mergeGeos([
    loft3D(
      [
        [0, -0.008, -0.128, 0.146, 0.052],
        [0, 0.004, -0.048, 0.168, 0.062],
        [0, 0.006, 0.052, 0.164, 0.058],
        [0, -0.006, 0.128, 0.132, 0.044],
      ],
      LOOP_VENTRAL_NARROW,
      34
    ),
    // Subtle flush-contoured front V-chevron bevel (sits cleanly along belly curve, zero jutting teeth!)
    xformGeo(
      beveledSlab(
        [
          [-0.136, -0.028],
          [0.0, -0.056],
          [0.136, -0.028],
          [0.148, 0.032],
          [0.0, 0.048],
          [-0.148, 0.032],
        ],
        0.028,
        0.010,
        0.72,
        (x, y, z) => [x, y, z - Math.abs(x) * 0.18],
        30
      ),
      [0, -0.030, 0.010],
      [Math.PI * 0.5, 0, 0]
    ),
  ]);

  // Bold swept-back dragon dorsal spine fin
  const skyDragonDorsalFin = xformGeo(
    beveledSlab(
      [
        [-0.14, -0.02],
        [0.10, -0.02],
        [0.16, 0.06],
        [-0.04, 0.24],
        [-0.22, 0.27],
        [-0.15, 0.11],
      ],
      0.052,
      0.016,
      0.66,
      undefined,
      30
    ),
    [0, 0.03, 0],
    [0, Math.PI * 0.5, 0]
  );

  // Recessed dark mechanical articulation joint collar + circular lateral pivot caps (Odd Segments!)
  const skyDragonSpineCoreRing = mergeGeos([
    steppedDrum(
      [
        [-0.095, 0.205],
        [-0.052, 0.238],
        [0.052, 0.238],
        [0.095, 0.205],
      ],
      16,
      36
    ),
    // Twin exposed circular mechanical joint rivets on the flanks (exact 01 & 03 detail!)
    xformGeo(
      steppedDrum(
        [
          [-0.315, 0.048],
          [-0.280, 0.064],
          [0.280, 0.064],
          [0.315, 0.048],
        ],
        14,
        34
      ),
      [0, -0.02, 0],
      [0, Math.PI * 0.5, 0]
    ),
  ]);

  // Faceted lower-flank armor chevron shield (bilateral, dark titanium)
  const makeSidePlate = (sign: number) =>
    xformGeo(
      beveledSlab(
        [
          [-0.115, -0.056],
          [0.102, -0.068],
          [0.132, 0.018],
          [0.052, 0.082],
          [-0.106, 0.052],
        ],
        0.042,
        0.012,
        0.72,
        undefined,
        30
      ),
      [sign * 0.285, -0.022, 0],
      [0, sign * (Math.PI * 0.5 - 0.14), sign * 0.24]
    );
  const skyDragonFlankScale = mergeGeos([makeSidePlate(-1), makeSidePlate(1)]);

  // Restrained bilateral recessed cyan side micro-vents (crisp visible <10% seam glow in 01 & 03!)
  const makeCyanSlit = (sign: number) =>
    xformGeo(
      loft3D(
        [
          [0, 0, -0.064, 0.016, 0.022],
          [0, 0, 0.0, 0.020, 0.028],
          [0, 0, 0.064, 0.016, 0.022],
        ],
        LOOP_BLADE_DIAMOND,
        30
      ),
      [sign * 0.305, -0.062, 0.01]
    );
  const skyDragonOpticSeam = mergeGeos([makeCyanSlit(-1), makeCyanSlit(1)]);

  // Sweeping multi-bevel dragon tail plume / crescent spear-fin blade
  const skyDragonTailBlade = xformGeo(
    beveledSlab(
      [
        [-0.14, -0.048],
        [0.16, -0.066],
        [0.48, -0.012],
        [0.74, 0.115],
        [0.46, 0.135],
        [0.10, 0.088],
        [-0.16, 0.032],
      ],
      0.038,
      0.013,
      0.62,
      (x, y, z) => [x, y + Math.max(0, x) * Math.max(0, x) * 0.16, z],
      30
    ),
    [0, 0, 0],
    [0, Math.PI * 0.5, 0]
  );

  // --- 2. Monumental 3D Torso Core & Chiseled Dragon Head <-> Symmetrical V-Chest Cuirass ---
  // True solid 3D sculpted chest/ribcage/back core (full XZ cross-section swept along Y -> ~0.88m Z-depth!)
  const skyDragonChestCore = mergeGeos([
    xformGeo(
      loft3D(
        [
          [0, 0.0, -0.34, 0.26, 0.25], // waist base (52cm wide x 50cm deep)
          [0, 0.02, -0.10, 0.34, 0.30], // ribcage (68cm wide x 60cm deep)
          [0, 0.04, 0.14, 0.44, 0.34], // broad heroic chest (88cm wide x 68cm deep!)
          [0, 0.02, 0.32, 0.36, 0.28], // upper collar shoulder deck
        ],
        LOOP_OCT,
        34
      ),
      [0, 0, 0],
      [-Math.PI * 0.5, 0, 0]
    ),
    // Armored back spine ridge & scapula mantle backing the twin circular wing hubs
    xformGeo(
      beveledSlab(
        [
          [-0.30, -0.26],
          [0.30, -0.26],
          [0.38, 0.16],
          [0.20, 0.32],
          [-0.20, 0.32],
          [-0.38, 0.16],
        ],
        0.18,
        0.042,
        0.76,
        (x, y, z) => [x, y, z - Math.abs(x) * 0.16],
        32
      ),
      [0, 0.04, -0.28]
    ),
  ]);

  // Deep beveled upper pectoral cuirass / sculpted dragon cranium shell (2x deeper than R01!)
  const skyDragonCraniumShell = mergeGeos([
    beveledSlab(
      [
        [-0.24, -0.17],
        [0.26, -0.20],
        [0.34, 0.03],
        [0.22, 0.22],
        [-0.18, 0.20],
        [-0.28, 0.03],
      ],
      0.22,
      0.048,
      0.74,
      (x, y, z) => [x, y + (0.04 - x * x * 0.38), z - Math.abs(x) * 0.26],
      32
    ),
    xformGeo(
      beveledSlab(
        [
          [-0.18, -0.07],
          [0.20, -0.09],
          [0.24, 0.06],
          [-0.14, 0.09],
        ],
        0.075,
        0.020,
        0.70,
        undefined,
        30
      ),
      [0.02, 0.04, 0.092]
    ),
  ]);

  // Bold sculpted polygonal dragon snout bridge / lower-chest V-chevron slab
  const skyDragonSnoutShell = mergeGeos([
    loft3D(
      [
        [0, 0.02, -0.28, 0.205, 0.145],
        [0, 0.040, -0.06, 0.190, 0.132],
        [0, 0.032, 0.14, 0.145, 0.104],
        [0, 0.046, 0.28, 0.105, 0.078],
        [0, 0.010, 0.36, 0.048, 0.040],
      ],
      LOOP_HEX_ARMOR,
      34
    ),
    xformGeo(
      beveledSlab(
        [
          [-0.072, -0.030],
          [0.072, -0.030],
          [0.092, 0.034],
          [0.0, 0.064],
          [-0.092, 0.034],
        ],
        0.115,
        0.026,
        0.68,
        undefined,
        30
      ),
      [0, 0.068, 0.24],
      [-0.22, 0, 0]
    ),
  ]);

  // Chiseled bold armored dragon mandible / lower V-abdomen chevron
  const skyDragonLowerJaw = loft3D(
    [
      [0, 0.01, -0.25, 0.148, 0.082],
      [0, -0.018, -0.04, 0.164, 0.088],
      [0, -0.014, 0.15, 0.118, 0.066],
      [0, 0.014, 0.29, 0.068, 0.038],
      [0, 0.040, 0.36, 0.026, 0.022],
    ],
    LOOP_HEX_ARMOR,
    34
  );

  // Thick overhanging angular brow hood / solid clavicle collar armor
  const skyDragonBrowCrest = beveledSlab(
    [
      [-0.26, -0.075],
      [0.24, -0.092],
      [0.32, 0.016],
      [0.16, 0.112],
      [-0.20, 0.096],
      [-0.30, 0.008],
    ],
    0.125,
    0.032,
    0.70,
    (x, y, z) => [x, y - x * x * 0.26, z - Math.abs(x) * 0.18],
    30
  );

  // Thick beveled antique-bronze brow horn / chest V-collar bar
  const skyDragonBrowHorn = loft3D(
    [
      [0, -0.008, -0.24, 0.042, 0.034],
      [0, 0.012, -0.08, 0.056, 0.044],
      [0, 0.038, 0.08, 0.044, 0.032],
      [0, 0.078, 0.24, 0.016, 0.014],
    ],
    LOOP_BLADE_DIAMOND,
    32
  );

  // Swept dragon cheek-mane spike / stepped ribcage & back-harness armor fin
  const skyDragonCheekFin = xformGeo(
    beveledSlab(
      [
        [-0.20, -0.058],
        [0.08, -0.078],
        [0.26, -0.006],
        [0.05, 0.088],
        [-0.18, 0.062],
      ],
      0.068,
      0.020,
      0.68,
      (x, y, z) => [x, y + x * x * 0.20, z],
      30
    ),
    [0, 0, 0],
    [0, Math.PI * 0.5, 0]
  );

  // Piercing narrow glowing dragon eye slit / subtle chest energy slit
  const skyDragonEyeSlit = beveledSlab(
    [
      [-0.082, 0.0],
      [-0.018, -0.024],
      [0.082, 0.006],
      [0.012, 0.028],
    ],
    0.026,
    0.007,
    0.64,
    undefined,
    30
  );

  const skyDragonFang = loft3D(
    [
      [0, 0, -0.042, 0.020, 0.020],
      [0, 0.004, 0.0, 0.018, 0.018],
      [0, -0.016, 0.048, 0.005, 0.005],
    ],
    LOOP_BLADE_DIAMOND,
    34
  );

  // --- 3. Chest Dragon Pearl Reactor ---
  const skyDragonPearlOrb = smoothOrb(0.142, 22, 16);
  const skyDragonPearlCore = steppedDrum(
    [
      [-0.10, 0.048],
      [-0.03, 0.064],
      [0.05, 0.064],
      [0.10, 0.042],
    ],
    14,
    36
  );
  const skyDragonPearlBezel = steppedRing(0.130, 0.208, 0.076, 8);

  // --- 4. Broad Deep Angular Swept Layered Shoulder Pauldrons (Zero thin wafers!) ---
  const skyDragonPauldronWing = mergeGeos([
    beveledSlab(
      [
        [-0.28, -0.18],
        [0.16, -0.20],
        [0.44, 0.08],
        [0.50, 0.25],
        [0.10, 0.22],
        [-0.26, 0.10],
      ],
      0.34,
      0.058,
      0.78,
      (x, y, z) => [x, y - z * z * 0.65, z * (1 - Math.max(0, x) * 0.38)],
      32
    ),
    xformGeo(
      beveledSlab(
        [
          [-0.20, -0.06],
          [0.24, -0.02],
          [0.38, 0.15],
          [0.04, 0.15],
          [-0.18, 0.06],
        ],
        0.19,
        0.032,
        0.74,
        undefined,
        30
      ),
      [0.04, 0.095, 0]
    ),
  ]);

  const skyDragonPauldronTrim = beveledSlab(
    [
      [-0.24, 0.07],
      [0.10, 0.19],
      [0.50, 0.24],
      [0.54, 0.30],
      [0.10, 0.27],
      [-0.28, 0.15],
    ],
    0.36,
    0.040,
    0.76,
    (x, y, z) => [x, y - z * z * 0.65, z * (1 - Math.max(0, x) * 0.38)],
    30
  );

  const skyDragonPauldronSub = beveledSlab(
    [
      [-0.24, -0.20],
      [0.20, -0.18],
      [0.30, 0.03],
      [0.08, 0.12],
      [-0.22, 0.05],
    ],
    0.28,
    0.042,
    0.74,
    (x, y, z) => [x, y - z * z * 0.60, z],
    32
  );

  // --- 5. Symmetrical Pelvis-Locked Hip Tassets & Pelvis V-Shield (100% left/right mirror symmetric!) ---
  const skyDragonHipTasset = mergeGeos([
    beveledSlab(
      [
        [0.0, -0.38],
        [0.21, -0.14],
        [0.23, 0.18],
        [0.0, 0.32],
        [-0.23, 0.18],
        [-0.21, -0.14],
      ],
      0.135,
      0.032,
      0.74,
      (x, y, z) => [x, y, z - Math.abs(x) * 0.28],
      32
    ),
    xformGeo(
      beveledSlab(
        [
          [0.0, -0.26],
          [0.095, 0.0],
          [0.0, 0.22],
          [-0.095, 0.0],
        ],
        0.056,
        0.018,
        0.66,
        undefined,
        28
      ),
      [0.0, -0.01, 0.058]
    ),
  ]);

  // Symmetric antique-bronze V-rim frame edging BOTH lower/outer bevel slopes cleanly!
  const skyDragonTassetTrim = mergeGeos([
    beveledSlab(
      [
        [0.0, -0.41],
        [0.24, -0.15],
        [0.26, 0.20],
        [0.19, 0.21],
        [0.18, -0.12],
        [0.0, -0.34],
      ],
      0.148,
      0.024,
      0.74,
      (x, y, z) => [x, y, z - Math.abs(x) * 0.28],
      30
    ),
    beveledSlab(
      [
        [0.0, -0.41],
        [0.0, -0.34],
        [-0.18, -0.12],
        [-0.19, 0.21],
        [-0.26, 0.20],
        [-0.24, -0.15],
      ],
      0.148,
      0.024,
      0.74,
      (x, y, z) => [x, y, z - Math.abs(x) * 0.28],
      30
    ),
  ]);

  const skyDragonPelvisShield = mergeGeos([
    beveledSlab(
      [
        [0.0, -0.28],
        [0.20, -0.06],
        [0.26, 0.18],
        [0.0, 0.27],
        [-0.26, 0.18],
        [-0.20, -0.06],
      ],
      0.19,
      0.042,
      0.72,
      (x, y, z) => [x, y, z - Math.abs(x) * 0.38],
      32
    ),
    xformGeo(
      beveledSlab(
        [
          [0.0, -0.16],
          [0.11, 0.06],
          [0.0, 0.18],
          [-0.11, 0.06],
        ],
        0.072,
        0.020,
        0.68,
        undefined,
        30
      ),
      [0, 0.02, 0.082]
    ),
  ]);

  // --- 6. Twin Circular Wing-Hubs & Broad Stepped 3-Segment Mechanical Rib-Wing Blades ---
  // Also doubles as muscular armored hind thigh & shin in Beast (01) — thick & sculpted!
  const skyDragonWingHub = mergeGeos([
    steppedDrum(
      [
        [-0.115, 0.185],
        [-0.074, 0.228],
        [0.074, 0.228],
        [0.115, 0.185],
      ],
      22,
      36
    ),
    steppedDrum(
      [
        [-0.145, 0.108],
        [-0.118, 0.132],
        [0.118, 0.132],
        [0.145, 0.108],
      ],
      16,
      34
    ),
  ]);

  const skyDragonWingHubRim = steppedRing(0.164, 0.252, 0.102, 16);

  const skyDragonWingCrest = beveledSlab(
    [
      [-0.25, -0.06],
      [-0.05, 0.03],
      [0.20, 0.16],
      [0.36, 0.27],
      [0.15, 0.28],
      [-0.14, 0.16],
      [-0.30, 0.03],
    ],
    0.118,
    0.030,
    0.70,
    (x, y, z) => [x, y, z - Math.abs(x) * 0.14],
    30
  );

  // Wider, thicker, seamlessly-lapped 3-segment mechanical wing feather / muscular hind-leg armor!
  const skyDragonWingSegRoot = mergeGeos([
    xformGeo(
      beveledSlab(
        [
          [-0.32, -0.115],
          [0.18, -0.132],
          [0.32, -0.095],
          [0.31, 0.118],
          [0.06, 0.142],
          [-0.31, 0.110],
        ],
        0.096,
        0.024,
        0.72,
        undefined,
        30
      ),
      [0, 0, 0],
      [0, -Math.PI * 0.5, 0]
    ),
    loft3D(
      [
        [0, 0.0, -0.32, 0.068, 0.084],
        [0, 0.0, 0.0, 0.076, 0.094],
        [0, 0.0, 0.32, 0.056, 0.072],
      ],
      LOOP_OCT,
      32
    ),
  ]);

  const skyDragonWingSegMid = mergeGeos([
    xformGeo(
      beveledSlab(
        [
          [-0.34, -0.108],
          [0.10, -0.124],
          [0.18, -0.078],
          [0.34, -0.088],
          [0.33, 0.112],
          [-0.08, 0.136],
          [-0.33, 0.118],
        ],
        0.078,
        0.022,
        0.68,
        undefined,
        30
      ),
      [0, 0, 0],
      [0, -Math.PI * 0.5, 0]
    ),
    // Raised central beveled feather rib
    loft3D(
      [
        [0, 0.0, -0.32, 0.048, 0.036],
        [0, 0.0, 0.0, 0.054, 0.042],
        [0, 0.0, 0.32, 0.042, 0.032],
      ],
      LOOP_OCT,
      30
    ),
  ]);

  const skyDragonWingSegTip = xformGeo(
    beveledSlab(
      [
        [-0.34, -0.090],
        [0.06, -0.080],
        [0.40, 0.026],
        [0.18, 0.104],
        [-0.12, 0.120],
        [-0.34, 0.094],
      ],
      0.062,
      0.020,
      0.62,
      undefined,
      28
    ),
    [0, 0, 0],
    [0, -Math.PI * 0.5, 0]
  );

  // --- 7. Wide Sweeping Gleaming Steel Scimitars & Zero-Gap Thick Branched Golden Antlers ---
  // 1.45x wider graceful concave Eastern scimitar blade segments!
  const skyDragonScimitarRoot = xformGeo(
    beveledSlab(
      [
        [-0.28, -0.078],
        [0.26, -0.096],
        [0.30, 0.096],
        [0.02, 0.132],
        [-0.28, 0.082],
      ],
      0.042,
      0.015,
      0.54,
      (x, y, z) => [x, y + x * x * 0.18, z],
      28
    ),
    [0, 0, 0],
    [0, -Math.PI * 0.5, 0]
  );

  const skyDragonScimitarMid = xformGeo(
    beveledSlab(
      [
        [-0.30, -0.086],
        [0.28, -0.078],
        [0.30, 0.086],
        [0.0, 0.132],
        [-0.30, 0.108],
      ],
      0.036,
      0.014,
      0.50,
      (x, y, z) => [x, y + x * x * 0.24, z],
      28
    ),
    [0, 0, 0],
    [0, -Math.PI * 0.5, 0]
  );

  const skyDragonScimitarTip = xformGeo(
    beveledSlab(
      [
        [-0.30, -0.072],
        [0.08, -0.052],
        [0.38, 0.086],
        [0.12, 0.116],
        [-0.30, 0.088],
      ],
      0.030,
      0.012,
      0.44,
      (x, y, z) => [x, y + x * x * 0.30, z],
      26
    ),
    [0, 0, 0],
    [0, -Math.PI * 0.5, 0]
  );

  const skyDragonBladeGuard = mergeGeos([
    xformGeo(
      beveledSlab(
        [
          [-0.10, -0.19],
          [0.10, -0.15],
          [0.20, 0.0],
          [0.11, 0.18],
          [-0.08, 0.23],
          [-0.15, 0.02],
        ],
        0.072,
        0.020,
        0.68,
        undefined,
        30
      ),
      [0, 0, 0],
      [0, -Math.PI * 0.5, 0]
    ),
    steppedDrum(
      [
        [-0.10, 0.052],
        [0.10, 0.052],
      ],
      10,
      36
    ),
  ]);

  const skyDragonBladeHilt = loft3D(
    [
      [0, 0, -0.24, 0.018, 0.018],
      [0, 0, -0.17, 0.046, 0.050],
      [0, 0, -0.10, 0.034, 0.038],
      [0, 0, 0.14, 0.036, 0.040],
      [0, 0, 0.21, 0.052, 0.054],
    ],
    LOOP_OCT,
    34
  );

  // Graceful organically-curved swept antler beam (straight-locked endpoints [0,0,-0.26]->[0,0,+0.26] for 0mm gap!)
  const skyDragonAntlerBeam = loft3D(
    [
      [0, 0.0, -0.26, 0.056, 0.050],
      [0, 0.028, -0.08, 0.050, 0.044],
      [0, 0.034, 0.08, 0.042, 0.036],
      [0, 0.0, 0.26, 0.030, 0.026],
    ],
    LOOP_HEX_ARMOR,
    38
  );

  // Gracefully backward-sweeping curved antler fork tine (straight root [0,0,-0.18], sweeping arc to sharp tip!)
  const skyDragonAntlerTine = loft3D(
    [
      [0, 0.0, -0.18, 0.040, 0.036],
      [0, 0.018, -0.03, 0.032, 0.028],
      [0, 0.048, 0.10, 0.020, 0.018],
      [0, 0.072, 0.22, 0.005, 0.005],
    ],
    LOOP_HEX_ARMOR,
    38
  );

  // --- 8. Enlarged 1.24x Fierce Chiseled Dragon-Knight War Helm & Athletic Armored Neck ---
  const skyDragonWarHelm = mergeGeos([
    // Sculpted sharp angular helmet cranium (chiseled temple ridges & fierce jawline — NO smooth egg!)
    loft3D(
      [
        [0, -0.02, -0.23, 0.152, 0.190],
        [0, 0.028, -0.05, 0.214, 0.236],
        [0, 0.024, 0.10, 0.198, 0.212],
        [0, -0.018, 0.21, 0.128, 0.150],
        [0, -0.068, 0.28, 0.046, 0.068],
      ],
      LOOP_OCT,
      30
    ),
    // Razor-sharp overhanging angry V-brow visor hood casting deep fierce eye shadow!
    xformGeo(
      beveledSlab(
        [
          [-0.228, -0.012],
          [0.0, -0.102],
          [0.228, -0.012],
          [0.205, 0.078],
          [0.0, 0.044],
          [-0.205, 0.078],
        ],
        0.112,
        0.026,
        0.68,
        (x, y, z) => [x, y, z - Math.abs(x) * 0.46],
        26
      ),
      [0, 0.072, 0.204],
      [0.24, 0, 0]
    ),
    // Chiseled angular samurai face-mask prow & chin guard with sharp central keel!
    xformGeo(
      beveledSlab(
        [
          [0.0, -0.156],
          [0.114, -0.054],
          [0.082, 0.048],
          [0.0, 0.078],
          [-0.082, 0.048],
          [-0.114, -0.054],
        ],
        0.102,
        0.024,
        0.64,
        (x, y, z) => [x, y, z - Math.abs(x) * 0.50],
        26
      ),
      [0, -0.056, 0.212],
      [0.16, 0, 0]
    ),
  ]);

  const skyDragonHelmCheek = beveledSlab(
    [
      [-0.105, -0.135],
      [0.082, -0.105],
      [0.132, 0.080],
      [-0.032, 0.128],
      [-0.128, 0.032],
    ],
    0.072,
    0.020,
    0.70,
    undefined,
    30
  );

  const skyDragonHelmCrest = xformGeo(
    beveledSlab(
      [
        [-0.19, -0.05],
        [0.17, -0.04],
        [0.28, 0.08],
        [0.05, 0.22],
        [-0.22, 0.14],
      ],
      0.044,
      0.014,
      0.60,
      undefined,
      30
    ),
    [0, 0, 0],
    [0, Math.PI * 0.5, 0]
  );

  // Shorter, thicker athletic armored neck cylinder ring
  const skyDragonNeckRing = steppedDrum(
    [
      [-0.068, 0.118],
      [-0.038, 0.136],
      [0.038, 0.136],
      [0.068, 0.118],
    ],
    12,
    34
  );

  // --- 9. Thicker Sculptural Armored Arms & Muscular Mechanical Dragon Forelimbs ---
  const skyDragonLimbShell = mergeGeos([
    loft3D(
      [
        [0, 0, -0.29, 0.118, 0.132],
        [0, 0.018, -0.10, 0.148, 0.162],
        [0, 0.010, 0.12, 0.120, 0.134],
        [0, 0, 0.29, 0.088, 0.098],
      ],
      LOOP_LIMB_ARMOR,
      34
    ),
    xformGeo(
      beveledSlab(
        [
          [-0.24, -0.066],
          [0.22, -0.048],
          [0.24, 0.058],
          [-0.20, 0.086],
        ],
        0.062,
        0.018,
        0.70,
        undefined,
        30
      ),
      [0, 0.118, -0.02],
      [0, -Math.PI * 0.5, Math.PI * 0.5]
    ),
  ]);

  const skyDragonForearmShell = mergeGeos([
    loft3D(
      [
        [0, 0, -0.29, 0.106, 0.118],
        [0, 0.020, -0.12, 0.132, 0.146],
        [0, 0.008, 0.14, 0.096, 0.106],
        [0, 0, 0.29, 0.072, 0.078],
      ],
      LOOP_LIMB_ARMOR,
      34
    ),
    xformGeo(
      beveledSlab(
        [
          [-0.25, -0.024],
          [0.23, -0.024],
          [0.21, 0.058],
          [-0.16, 0.078],
        ],
        0.054,
        0.016,
        0.68,
        undefined,
        30
      ),
      [0, 0.112, -0.01],
      [0, -Math.PI * 0.5, 0]
    ),
  ]);

  // Flush swept tricep/elbow guard fin (along local +Z so alignSegment seats it flush—zero sideways pegs!)
  const skyDragonElbowSpur = xformGeo(
    beveledSlab(
      [
        [-0.12, -0.036],
        [0.10, -0.044],
        [0.22, 0.022],
        [0.02, 0.058],
        [-0.12, 0.028],
      ],
      0.038,
      0.012,
      0.66,
      undefined,
      30
    ),
    [0, 0, 0],
    [0, -Math.PI * 0.5, 0]
  );

  const skyDragonWristCuff = steppedRing(0.062, 0.108, 0.088, 10);

  const skyDragonClawPalm = loft3D(
    [
      [0, 0, -0.095, 0.078, 0.064],
      [0, 0.010, 0.0, 0.098, 0.076],
      [0, -0.004, 0.095, 0.086, 0.058],
    ],
    LOOP_HEX_ARMOR,
    34
  );

  // Curved razor predatory dragon talon (local tip at (0, -0.107, +0.195) matching test!)
  const skyDragonCurvedTalon = loft3D(
    [
      [0, 0.024, -0.10, 0.036, 0.034],
      [0, 0.018, -0.02, 0.040, 0.036],
      [0, -0.008, 0.06, 0.030, 0.026],
      [0, -0.052, 0.14, 0.018, 0.016],
      [0, -0.115, 0.205, 0.005, 0.005],
    ],
    LOOP_HEX_ARMOR,
    34
  );

  const skyDragonTalonJoint = loft3D(
    [
      [0, 0, -0.068, 0.030, 0.028],
      [0, 0.004, 0.0, 0.036, 0.032],
      [0, -0.018, 0.088, 0.014, 0.014],
    ],
    LOOP_HEX_ARMOR,
    34
  );

  const skyDragonShoulderAxle = mergeGeos([
    steppedDrum(
      [
        [-0.125, 0.145],
        [-0.085, 0.184],
        [0.085, 0.184],
        [0.125, 0.145],
      ],
      20,
      36
    ),
    steppedDrum(
      [
        [-0.155, 0.085],
        [-0.128, 0.108],
        [0.128, 0.108],
        [0.155, 0.085],
      ],
      14,
      34
    ),
  ]);

  const skyDragonWhiskerStrand = loft3D(
    [
      [0, 0, -0.15, 0.011, 0.011],
      [0, 0.003, 0.0, 0.010, 0.010],
      [0, 0.0, 0.15, 0.009, 0.009],
    ],
    LOOP_ROUND12,
    48
  );

  // Legacy-named compatibility keys
  const skyDragonBrowHousing = skyDragonBrowCrest.clone();
  const skyDragonMuzzlePlates = skyDragonSnoutShell.clone();
  const skyDragonNape = loft3D(
    [
      [0, 0.01, -0.24, 0.205, 0.165],
      [0, 0.03, 0.0, 0.255, 0.205],
      [0, 0.01, 0.24, 0.190, 0.155],
    ],
    LOOP_CARAPACE_FULL,
    34
  );
  const skyDragonSpineScale = skyDragonDorsalFin.clone();
  const skyDragonTailFlange = skyDragonTailBlade.clone();
  const skyDragonShoulderYoke = beveledSlab(
    [
      [-0.24, -0.085],
      [0.22, -0.098],
      [0.28, 0.025],
      [0.12, 0.122],
      [-0.20, 0.098],
    ],
    0.105,
    0.026,
    0.72,
    (x, y, z) => [x, y - x * x * 0.22, z],
    32
  );
  const skyDragonClawSeat = skyDragonClawPalm.clone();
  const skyDragonFoldedHookBlade = skyDragonScimitarMid.clone();
  const skyDragonWindHook = skyDragonScimitarTip.clone();
  const skyDragonHornBranch = skyDragonAntlerTine.clone();
  const skyDragonWhiskerLink = skyDragonWhiskerStrand.clone();
  const skyDragonCuisses = skyDragonHipTasset.clone();
  const skyDragonCloudPauldrons = skyDragonPauldronWing.clone();

  return {
    skyDragonJointRod,
    skyDragonJointSleeve,
    skyDragonSpineKeel,
    skyDragonVentralLink,
    skyDragonDorsalFin,
    skyDragonSpineCoreRing,
    skyDragonFlankScale,
    skyDragonOpticSeam,
    skyDragonTailBlade,
    skyDragonCraniumShell,
    skyDragonSnoutShell,
    skyDragonLowerJaw,
    skyDragonBrowCrest,
    skyDragonBrowHorn,
    skyDragonCheekFin,
    skyDragonEyeSlit,
    skyDragonFang,
    skyDragonPearlOrb,
    skyDragonPearlCore,
    skyDragonPearlBezel,
    skyDragonChestCore,
    skyDragonPauldronWing,
    skyDragonPauldronTrim,
    skyDragonPauldronSub,
    skyDragonHipTasset,
    skyDragonTassetTrim,
    skyDragonPelvisShield,
    skyDragonWingHub,
    skyDragonWingHubRim,
    skyDragonWingCrest,
    skyDragonWingSegRoot,
    skyDragonWingSegMid,
    skyDragonWingSegTip,
    skyDragonScimitarRoot,
    skyDragonScimitarMid,
    skyDragonScimitarTip,
    skyDragonBladeGuard,
    skyDragonBladeHilt,
    skyDragonAntlerBeam,
    skyDragonAntlerTine,
    skyDragonWarHelm,
    skyDragonHelmCheek,
    skyDragonHelmCrest,
    skyDragonNeckRing,
    skyDragonLimbShell,
    skyDragonForearmShell,
    skyDragonElbowSpur,
    skyDragonWristCuff,
    skyDragonClawPalm,
    skyDragonCurvedTalon,
    skyDragonTalonJoint,
    skyDragonShoulderAxle,
    skyDragonWhiskerStrand,
    skyDragonBrowHousing,
    skyDragonMuzzlePlates,
    skyDragonNape,
    skyDragonSpineScale,
    skyDragonTailFlange,
    skyDragonShoulderYoke,
    skyDragonClawSeat,
    skyDragonFoldedHookBlade,
    skyDragonWindHook,
    skyDragonHornBranch,
    skyDragonWhiskerLink,
    skyDragonCuisses,
    skyDragonCloudPauldrons,
  };
}

// ============================================================================
// 3. DUAL-FORM CONTINUOUS SPINE CURVES (01 Chen Rong S-Dragon <-> 03 3D Coiled Serpent)
// ============================================================================

const makeCurve = (pts: V[]) => new CatmullRomCurve3(pts.map((v) => new Vector3(...v)), false, 'centripetal');

// Form A (01 Beast): Regal Chen Rong soaring dragon S-curve
const beastSpine = makeCurve([
  [0.0, 2.86, 2.08],
  [0.02, 2.58, 1.62],
  [0.05, 2.02, 1.24],
  [0.10, 1.72, 0.72],
  [0.16, 2.04, 0.02],
  [0.09, 2.48, -0.72],
  [-0.12, 2.34, -1.42],
  [-0.22, 2.00, -2.02],
  [-0.08, 1.94, -2.68],
  [0.16, 2.38, -3.38],
  [0.30, 3.06, -3.98],
]);

// Form B (03 Sovereign Benchmark B): Deep sculptural 3D Coiled Serpent (centered cleanly between symmetrical hip tassets!)
const robotSpine = makeCurve([
  [0.0, 3.66, 0.04], // u=0.00 seamless waist/pelvis continuation (dead center between hip tassets!)
  [-0.03, 3.04, 0.20], // u=0.10 centered upper armored trunk framed symmetrically by BOTH hip tassets!
  [-0.24, 2.34, 0.40], // u=0.20 muscular front belly curving gracefully screen-left below tassets
  [-0.28, 1.58, 0.44], // u=0.30 curving down-forward-left
  [0.08, 0.94, 0.28], // u=0.40 deepest sweeping bottom coil arc
  [0.82, 0.90, -0.08], // u=0.50 sweeping bottom-right
  [1.40, 1.38, -0.56], // u=0.60 rising outer right loop (generous negative space!)
  [0.92, 1.92, -0.94], // u=0.70 deep sculpted rear arch (1.3m Z-depth separation!)
  [-0.20, 1.88, -0.84], // u=0.80 crossing behind front trunk cleanly
  [-1.12, 1.58, -0.36], // u=0.89 emerging screen-left
  [-1.68, 1.84, 0.10], // u=0.95 curving forward-left
  [-1.88, 2.52, 0.34], // u=1.00 proud skyward spear-tail tip on screen-left!
]);

function smoothstep(a: number, b: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

export function skyDragonSpineFrame(s: number, kind: 'beast' | 'robot') {
  const spline = kind === 'beast' ? beastSpine : robotSpine;
  const t = Math.max(0, Math.min(1, s));
  const position = spline.getPointAt(t);
  const z = spline.getTangentAt(t).negate().normalize();

  let refUp: Vector3;
  if (kind === 'beast') {
    refUp = new Vector3(0, 1, 0);
  } else {
    const wCoil = smoothstep(0.18, 0.52, t);
    const wRear = smoothstep(0.54, 0.80, t);
    const wTip = smoothstep(0.84, 1.0, t);
    const rx = 0.72 * wTip;
    const ry = 0.0 + 0.82 * wCoil + 0.16 * wRear - 0.42 * wTip;
    const rz = -1.0 + 0.48 * wCoil + 0.28 * wRear;
    refUp = new Vector3(rx, ry, rz).normalize();
  }

  const y = refUp.clone().addScaledVector(z, -refUp.dot(z));
  if (y.lengthSq() < 1e-6) {
    y.set(0, 0, -1).addScaledVector(z, z.z);
  }
  y.normalize();
  const x = y.clone().cross(z).normalize();
  const yOrtho = z.clone().cross(x).normalize();
  const rotation = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(x, yOrtho, z));
  return { position, x, y: yOrtho, z, rotation };
}

// ============================================================================
// 4. EXACT GEOMETRIC PLACEMENT HELPERS
// ============================================================================

const asPos = (v: Vector3): V => [v.x, v.y, v.z];
const asRot = (v: Euler): V => [v.x, v.y, v.z];

function lerpV(a: V, b: V, t: number): V {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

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

/** Fuller, more muscular organic-mechanical taper shared by 01 Dragon and 03 Coiled Serpent (~1.24x girth). */
function spineTaper(u: number): number {
  const chestSwell = 0.28 * Math.exp(-Math.pow((u - 0.16) / 0.15, 2));
  const haunchSwell = 0.14 * Math.exp(-Math.pow((u - 0.56) / 0.16, 2));
  const decay = 1.06 - u * 0.76;
  return Math.max(0.28, decay + chestSwell + haunchSwell);
}

// ============================================================================
// 5. FULL R02 SCULPTED BLUEPRINT GENERATOR (~616 Purposeful Zero-Noise Parts)
// ============================================================================

export function buildSkyDragonSovereignBlueprints(): Part[] {
  WING_SLOT_MAP.clear();
  const parts: Part[] = [];
  let nextId = 0;

  const push = (spec: {
    name: string;
    group: SignatureGroupId;
    isExteriorArmor?: boolean;
    geoKind: Part['geoKind'];
    matKey: Part['matKey'];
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
    wingSlot?: 0 | 1 | 2;
  }) => {
    const bs: V = [
      Math.max(0.06, spec.baseScale[0]),
      Math.max(0.06, spec.baseScale[1]),
      Math.max(0.06, spec.baseScale[2]),
    ];
    if (spec.wingSlot !== undefined) {
      WING_SLOT_MAP.set(spec.name, spec.wingSlot);
    }
    parts.push({
      id: nextId++,
      name: spec.name,
      group: spec.group,
      isExteriorArmor: spec.isExteriorArmor ?? true,
      geoKind: spec.geoKind,
      matKey: spec.matKey,
      baseScale: bs,
      truckPos: spec.truckPos,
      truckRot: spec.truckRot,
      mechaPos: spec.mechaPos,
      mechaRot: spec.mechaRot,
      window: spec.window,
      hingeArc: spec.hingeArc ?? [0, 0.22, 0.14],
      spinRole: spec.spinRole,
      beastAnim: spec.beastAnim,
      limbBinding: spec.limbBinding,
    });
  };

  const bFrames = Array.from({ length: 100 }, (_, nd) => skyDragonSpineFrame(nd / 99, 'beast'));
  const rFrames = Array.from({ length: 100 }, (_, nd) => skyDragonSpineFrame(nd / 99, 'robot'));

  // --------------------------------------------------------------------------
  // A. 100-SEGMENT SERPENTINE SPINE & MULTI-BLADE TAIL FAN (400 parts)
  //    Alternating 43 BOLD dark-titanium hexagonal armor rings (even) +
  //    43 RECESSED dark mechanical joint collars & circular side rivets (odd)!
  //    Center belly scute strictly 38-42% width with upper segments dark titanium (matches 03!)
  // --------------------------------------------------------------------------
  for (let nd = 0; nd < 100; nd++) {
    const u = nd / 99;
    const bf = bFrames[nd];
    const rf = rFrames[nd];
    const v = spineTaper(u);
    const isTailFan = nd >= 86;
    const isEven = nd % 2 === 0;
    const fanU = isTailFan ? (nd - 86) / 13 : 0;

    // pos 0: Bold hexagonal-octagonal dark-titanium carapace (even) / recessed joint ring (odd)
    push({
      name: `DragonLivingCoilSeg_${nd}_${nd * 4}`,
      group: 'grille_abdomen',
      geoKind: isEven || isTailFan ? 'skyDragonSpineKeel' : 'skyDragonSpineCoreRing',
      matKey: 'darkGunmetal',
      baseScale: isEven || isTailFan ? [v * 1.16, v * 1.12, 1.16] : [v * 1.02, v * 1.02, 0.92],
      truckPos: asPos(bf.position.clone().addScaledVector(bf.y, (isEven ? 0.022 : 0.0) * v)),
      truckRot: asRot(bf.rotation),
      mechaPos: asPos(rf.position.clone().addScaledVector(rf.y, (isEven ? 0.022 : 0.0) * v)),
      mechaRot: asRot(rf.rotation),
      window: [0.02, 0.42],
      hingeArc: [0, 0.18, 0.12],
      beastAnim: {
        gait: 'serpentine_slither',
        role: 'spine_seg',
        side: isEven ? -1 : 1,
        limbIndex: nd,
        segU: u,
        pivot: asPos(bf.position),
      },
      limbBinding: 'torso',
    });

    // pos 1: Flush-shingled 40%-width central ventral belly scute (smooth underside contour — ZERO neck sawtooth!)
    const isUpperDarkBelly = nd < 8;
    const bellyMat: Part['matKey'] =
      isUpperDarkBelly || !isEven
        ? 'darkGunmetal'
        : nd % 6 === 0
          ? 'copperActuator'
          : 'hydraulicBrass';
    push({
      name: `DragonLivingCoilSeg_${nd}_${nd * 4 + 1}`,
      group: 'grille_abdomen',
      geoKind: 'skyDragonVentralLink',
      matKey: bellyMat,
      baseScale: isEven ? [v * 1.04, v * 1.02, 1.08] : [v * 0.94, v * 0.96, 0.90],
      truckPos: asPos(bf.position.clone().addScaledVector(bf.y, -(isEven ? 0.192 : 0.184) * v)),
      truckRot: asRot(bf.rotation),
      mechaPos: asPos(rf.position.clone().addScaledVector(rf.y, -(isEven ? 0.192 : 0.184) * v)),
      mechaRot: asRot(rf.rotation),
      window: [0.02, 0.42],
      hingeArc: [0, 0.16, 0.12],
      beastAnim: {
        gait: 'serpentine_slither',
        role: 'spine_seg',
        side: isEven ? -1 : 1,
        limbIndex: nd,
        segU: u,
        pivot: asPos(bf.position),
      },
      limbBinding: 'torso',
    });

    // pos 2: Bold swept antique-bronze dorsal spines (even) / recessed mechanical joint ring (odd) / fan tail blades
    if (!isTailFan) {
      const bPos = bf.position.clone().addScaledVector(bf.y, isEven ? 0.22 * v : 0.0);
      const rPos = rf.position.clone().addScaledVector(rf.y, isEven ? 0.22 * v : 0.0);
      push({
        name: `DragonLivingCoilSeg_${nd}_${nd * 4 + 2}`,
        group: 'grille_abdomen',
        isExteriorArmor: isEven,
        geoKind: isEven ? 'skyDragonDorsalFin' : 'skyDragonSpineCoreRing',
        matKey: isEven ? (nd % 6 === 0 ? 'copperActuator' : 'hydraulicBrass') : 'darkGunmetal',
        baseScale: isEven ? [v * 1.02, v * 1.24, 1.04] : [v * 0.92, v * 0.92, 0.84],
        truckPos: asPos(bPos),
        truckRot: asRot(bf.rotation),
        mechaPos: asPos(rPos),
        mechaRot: asRot(rf.rotation),
        window: [0.04, 0.44],
        beastAnim: {
          gait: 'serpentine_slither',
          role: 'spine_seg',
          side: isEven ? -1 : 1,
          limbIndex: nd,
          segU: u,
          pivot: asPos(bf.position),
        },
        limbBinding: 'torso',
      });
    } else {
      // Sweeping dramatic multi-blade dragon fan tail in 01 <-> ornate barbed spear tail in 03!
      const bPitch = -0.32 - fanU * 0.42;
      const bYaw = -0.38 - (nd % 3) * 0.20;
      const rPitch = -0.14 - fanU * 0.20;
      const rYaw = -0.22 - (nd % 3) * 0.12;
      const bEuler = new Euler().setFromRotationMatrix(
        new Matrix4()
          .makeBasis(bf.x, bf.y, bf.z)
          .multiply(new Matrix4().makeRotationFromEuler(new Euler(bPitch, bYaw, -0.30, 'XYZ')))
      );
      const rEuler = new Euler().setFromRotationMatrix(
        new Matrix4()
          .makeBasis(rf.x, rf.y, rf.z)
          .multiply(new Matrix4().makeRotationFromEuler(new Euler(rPitch, rYaw, -0.18, 'XYZ')))
      );
      const bladeLen = 0.82 + Math.sin(fanU * Math.PI * 0.85) * 0.68 + fanU * 0.40;
      push({
        name: `DragonLivingCoilSeg_${nd}_${nd * 4 + 2}`,
        group: 'grille_abdomen',
        geoKind: 'skyDragonTailBlade',
        matKey: nd % 3 === 0 ? 'hydraulicBrass' : 'darkGunmetal',
        baseScale: [0.94, 0.88 + fanU * 0.48, bladeLen],
        truckPos: asPos(bf.position.clone().addScaledVector(bf.y, 0.10 * v).addScaledVector(bf.x, -0.06)),
        truckRot: asRot(bEuler),
        mechaPos: asPos(rf.position.clone().addScaledVector(rf.y, 0.08 * v).addScaledVector(rf.x, -0.05)),
        mechaRot: asRot(rEuler),
        window: [0.06, 0.46],
        beastAnim: {
          gait: 'serpentine_slither',
          role: 'spine_seg',
          side: -1,
          limbIndex: nd,
          segU: u,
          pivot: asPos(bf.position),
        },
        limbBinding: 'torso',
      });
    }

    // pos 3: Lateral armored flank chevrons / restrained cyan side micro-vents / right tail fan blades
    if (!isTailFan) {
      const isCyanSlit = nd >= 6 && nd <= 82 && nd % 4 === 1;
      push({
        name: `DragonLivingCoilSeg_${nd}_${nd * 4 + 3}`,
        group: 'grille_abdomen',
        isExteriorArmor: !isCyanSlit,
        geoKind: isCyanSlit ? 'skyDragonOpticSeam' : 'skyDragonFlankScale',
        matKey: isCyanSlit ? 'opticCyan' : 'darkGunmetal',
        baseScale: isCyanSlit ? [v * 1.08, v * 0.94, 0.86] : [v * 1.14, v * 1.10, 1.08],
        truckPos: asPos(bf.position),
        truckRot: asRot(bf.rotation),
        mechaPos: asPos(rf.position),
        mechaRot: asRot(rf.rotation),
        window: [0.04, 0.44],
        beastAnim: {
          gait: 'serpentine_slither',
          role: 'spine_seg',
          side: isEven ? -1 : 1,
          limbIndex: nd,
          segU: u,
          pivot: asPos(bf.position),
        },
        limbBinding: 'torso',
      });
    } else {
      const bPitch = -0.30 - fanU * 0.38;
      const bYaw = 0.38 + (nd % 3) * 0.20;
      const rPitch = -0.12 - fanU * 0.18;
      const rYaw = 0.22 + (nd % 3) * 0.12;
      const bEuler = new Euler().setFromRotationMatrix(
        new Matrix4()
          .makeBasis(bf.x, bf.y, bf.z)
          .multiply(new Matrix4().makeRotationFromEuler(new Euler(bPitch, bYaw, 0.30, 'XYZ')))
      );
      const rEuler = new Euler().setFromRotationMatrix(
        new Matrix4()
          .makeBasis(rf.x, rf.y, rf.z)
          .multiply(new Matrix4().makeRotationFromEuler(new Euler(rPitch, rYaw, 0.18, 'XYZ')))
      );
      const bladeLen = 0.82 + Math.sin(fanU * Math.PI * 0.85) * 0.68 + fanU * 0.40;
      push({
        name: `DragonLivingCoilSeg_${nd}_${nd * 4 + 3}`,
        group: 'grille_abdomen',
        geoKind: 'skyDragonTailBlade',
        matKey: nd % 3 === 1 ? 'hydraulicBrass' : 'darkGunmetal',
        baseScale: [0.94, 0.88 + fanU * 0.48, bladeLen],
        truckPos: asPos(bf.position.clone().addScaledVector(bf.y, 0.10 * v).addScaledVector(bf.x, 0.06)),
        truckRot: asRot(bEuler),
        mechaPos: asPos(rf.position.clone().addScaledVector(rf.y, 0.08 * v).addScaledVector(rf.x, 0.05)),
        mechaRot: asRot(rEuler),
        window: [0.06, 0.46],
        beastAnim: {
          gait: 'serpentine_slither',
          role: 'spine_seg',
          side: 1,
          limbIndex: nd,
          segU: u,
          pivot: asPos(bf.position),
        },
        limbBinding: 'torso',
      });
    }
  }

  // --------------------------------------------------------------------------
  // B. BOLD EASTERN DRAGON HEAD (01) <-> DEEP 3D V-CHEST CUIRASS & BACK ARMOR (03) (42 parts)
  //    Zero holes, zero paper-flat side torso, zero right-shoulder dragon head!
  // --------------------------------------------------------------------------
  const headPivot: V = [0, 2.86, 2.24];

  for (const side of [-1, 1] as const) {
    const sIdx = side < 0 ? 0 : 1;

    // 1) Bold Upper Cranium Dome (01) <-> Deep Broad Upper V-Chest Pectoral Cuirass (03 — opens clear frame for pearl!)
    push({
      name: `DragonShoulderCranium_${sIdx}`,
      group: 'windshield_matrix',
      geoKind: 'skyDragonCraniumShell',
      matKey: 'darkGunmetal',
      baseScale: [1.04, 1.04, 1.08],
      truckPos: [side * 0.14, 2.96, 2.38],
      truckRot: [0.22, side * 0.24, side * -0.16],
      mechaPos: [side * 0.36, 4.86, 0.24],
      mechaRot: [-0.10, side * 0.28, side * -0.14],
      window: [0.34, 0.72],
      hingeArc: [side * 0.32, 0.20, 0.18],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.02, pivot: headPivot },
      limbBinding: 'torso',
    });

    // 2) Chiseled Wide Tapered Snout Bridge (01) <-> Lower-Chest V-Chevron Armor Slabs (03 — tucked cleanly below pearl!)
    push({
      name: `DragonShoulderCranium_${2 + sIdx}`,
      group: 'windshield_matrix',
      geoKind: 'skyDragonSnoutShell',
      matKey: 'darkGunmetal',
      baseScale: [0.98, 0.98, 1.08],
      truckPos: [side * 0.072, 2.82, 2.88],
      truckRot: [0.16, side * 0.07, side * -0.08],
      mechaPos: [side * 0.26, 4.22, 0.22],
      mechaRot: [1.56, side * 0.22, side * -0.34],
      window: [0.34, 0.72],
      hingeArc: [side * 0.28, 0.18, 0.20],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.01, pivot: headPivot },
      limbBinding: 'torso',
    });

    // 3) Piercing Slanted Cyan Dragon Eyes (01) <-> Restrained Chest Rib V-Energy Slits (03)
    push({
      name: `DragonShoulderCranium_${4 + sIdx}`,
      group: 'windshield_matrix',
      isExteriorArmor: false,
      geoKind: 'skyDragonEyeSlit',
      matKey: 'opticCyan',
      baseScale: [1.22, 1.10, 1.0],
      truckPos: [side * 0.245, 2.95, 2.60],
      truckRot: [0.12, side * 0.68, side * 0.24],
      mechaPos: [side * 0.30, 4.44, 0.36],
      mechaRot: [0.04, side * 0.32, side * 0.36],
      window: [0.36, 0.74],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.02, pivot: headPivot },
      limbBinding: 'torso',
    });

    // 4) Thick Overhanging Brow Hood (01) <-> Broad Solid Collarbone / Upper Chest Mantle (03)
    push({
      name: `DragonShoulderCranium_${6 + sIdx}`,
      group: 'windshield_matrix',
      geoKind: 'skyDragonBrowCrest',
      matKey: 'darkGunmetal',
      baseScale: [1.12, 1.06, 1.12],
      truckPos: [side * 0.22, 3.04, 2.54],
      truckRot: [0.22, side * 0.52, side * 0.26],
      mechaPos: [side * 0.34, 5.02, 0.18],
      mechaRot: [0.24, side * 0.28, side * -0.22],
      window: [0.34, 0.72],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.02, pivot: headPivot },
      limbBinding: 'torso',
    });

    // 5) Swept Antique-Bronze Brow Horns (01) <-> Bold Golden Chest X/V Collar Trim Bars (03 — framing pearl!)
    push({
      name: `DragonShoulderCranium_${8 + sIdx}`,
      group: 'windshield_matrix',
      geoKind: 'skyDragonBrowHorn',
      matKey: 'hydraulicBrass',
      baseScale: [1.12, 1.12, 1.14],
      truckPos: [side * 0.25, 3.12, 2.34],
      truckRot: [0.26, side * 2.86, side * -0.20],
      mechaPos: [side * 0.40, 4.74, 0.36],
      mechaRot: [-0.20, side * 1.16, side * 0.26],
      window: [0.36, 0.72],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.02, pivot: headPivot },
      limbBinding: 'torso',
    });

    // 6) Layered Swept Cheek-Mane Spikes (01, 4 pairs) <-> Stepped Ribcage & Solid Back Harness (03)
    const cheekSpec: { bPos: V; bRot: V; mPos: V; mRot: V; mat: Part['matKey']; sc: V }[] = [
      {
        bPos: [side * 0.29, 2.94, 2.24],
        bRot: [-0.14, side * 0.36, side * -0.22],
        mPos: [side * 0.30, 4.54, 0.34],
        mRot: [0.22, side * 1.12, side * 0.36],
        mat: 'hydraulicBrass',
        sc: [1.04, 1.02, 1.08],
      },
      {
        bPos: [side * 0.30, 2.80, 2.28],
        bRot: [-0.04, side * 0.40, side * -0.14],
        mPos: [side * 0.28, 4.24, 0.26],
        mRot: [0.28, side * 1.02, side * 0.30],
        mat: 'darkGunmetal',
        sc: [1.08, 1.06, 1.12],
      },
      {
        bPos: [side * 0.26, 2.66, 2.32],
        bRot: [0.08, side * 0.34, side * -0.08],
        mPos: [side * 0.30, 4.64, -0.32],
        mRot: [0.14, side * 2.18, side * -0.22],
        mat: 'hydraulicBrass',
        sc: [1.04, 1.02, 1.08],
      },
      {
        bPos: [side * 0.24, 3.05, 2.08],
        bRot: [-0.24, side * 0.26, side * -0.24],
        mPos: [side * 0.26, 4.24, -0.30],
        mRot: [0.20, side * 2.32, side * -0.18],
        mat: 'darkGunmetal',
        sc: [1.10, 1.08, 1.12],
      },
    ];
    cheekSpec.forEach((cs, k) => {
      push({
        name: `DragonShoulderCranium_${10 + k * 2 + sIdx}`,
        group: 'windshield_matrix',
        geoKind: 'skyDragonCheekFin',
        matKey: cs.mat,
        baseScale: cs.sc,
        truckPos: cs.bPos,
        truckRot: cs.bRot,
        mechaPos: cs.mPos,
        mechaRot: cs.mRot,
        window: [0.35, 0.72],
        beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.03, pivot: headPivot },
        limbBinding: 'torso',
      });
    });

    // 7) Solid Occiput / Nape Armor (01) <-> Deep Armored Upper Back Scapula Carapace (03)
    push({
      name: `DragonShoulderCranium_${18 + sIdx}`,
      group: 'windshield_matrix',
      geoKind: 'skyDragonNape',
      matKey: 'darkGunmetal',
      baseScale: [1.08, 1.12, 1.16],
      truckPos: [side * 0.09, 2.94, 2.08],
      truckRot: [0.20, side * 0.08, 0],
      mechaPos: [side * 0.24, 4.78, -0.14],
      mechaRot: [-0.12, side * 0.20, side * -0.12],
      window: [0.34, 0.72],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.03, pivot: headPivot },
      limbBinding: 'torso',
    });

    // 8) Flush Golden Nasal Bridge Trim (01 — NO stray nose horn!) <-> High Gorget Collar Trim (03)
    push({
      name: `DragonShoulderCranium_${20 + sIdx}`,
      group: 'windshield_matrix',
      geoKind: 'skyDragonBrowHorn',
      matKey: 'hydraulicBrass',
      baseScale: [0.76, 0.76, 0.88],
      truckPos: [side * 0.06, 2.92, 2.74],
      truckRot: [0.36, side * 0.05, 0],
      mechaPos: [side * 0.16, 5.04, 0.24],
      mechaRot: [0.22, side * 0.90, side * -0.26],
      window: [0.36, 0.72],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.01, pivot: headPivot },
      limbBinding: 'torso',
    });

    // --- Bold Lower Jaw (01) <-> Symmetrical Lower Abdomen V-Armor & Waist Sides (03) ---
    push({
      name: `DragonShoulderHeadJaw_${sIdx}`,
      group: 'windshield_matrix',
      geoKind: 'skyDragonLowerJaw',
      matKey: 'darkGunmetal',
      baseScale: [1.06, 1.06, 1.08],
      truckPos: [side * 0.072, 2.58, 2.66],
      truckRot: [0.26, side * 0.06, 0],
      mechaPos: [side * 0.18, 4.10, 0.24],
      mechaRot: [1.34, side * 0.16, side * -0.28],
      window: [0.36, 0.72],
      beastAnim: { gait: 'serpentine_slither', role: 'jaw', side, limbIndex: 0, segU: 0.01, pivot: headPivot },
      limbBinding: 'torso',
    });

    // Antique-bronze chin beard spurs (01) <-> Golden lower-chest V-border (03)
    push({
      name: `DragonShoulderHeadJaw_${2 + sIdx}`,
      group: 'windshield_matrix',
      geoKind: 'skyDragonBrowHorn',
      matKey: 'hydraulicBrass',
      baseScale: [0.80, 0.80, 0.84],
      truckPos: [side * 0.062, 2.48, 2.86],
      truckRot: [-0.42, side * 2.92, side * -0.14],
      mechaPos: [side * 0.22, 4.22, 0.30],
      mechaRot: [-0.26, side * 1.08, side * 0.34],
      window: [0.36, 0.72],
      beastAnim: { gait: 'serpentine_slither', role: 'jaw', side, limbIndex: 0, segU: 0.01, pivot: headPivot },
      limbBinding: 'torso',
    });

    // Crisp metallic canine fangs (01) <-> Side-rib armor studs (03)
    for (let f = 0; f < 2; f++) {
      push({
        name: `DragonShoulderHeadJaw_${4 + f * 2 + sIdx}`,
        group: 'windshield_matrix',
        isExteriorArmor: false,
        geoKind: 'skyDragonFang',
        matKey: 'brushedTitanium',
        baseScale: [0.84, 0.84, 0.88],
        truckPos: [side * (0.118 - f * 0.026), f === 0 ? 2.68 : 2.59, 2.82 + f * 0.14],
        truckRot: [f === 0 ? 1.48 : -1.32, side * 0.12, 0],
        mechaPos: [side * 0.26, 4.04 + f * 0.18, 0.16],
        mechaRot: [0.22, side * 0.85, side * -0.25],
        window: [0.38, 0.74],
        beastAnim: { gait: 'serpentine_slither', role: 'jaw', side, limbIndex: 0, segU: 0.01, pivot: headPivot },
        limbBinding: 'torso',
      });
    }

    // Jaw hinge flank guard (01) <-> Solid torso flank armor wall (03 — seals side silhouette!)
    push({
      name: `DragonShoulderHeadJaw_${8 + sIdx}`,
      group: 'windshield_matrix',
      geoKind: 'skyDragonFlankScale',
      matKey: 'darkGunmetal',
      baseScale: [0.96, 1.18, 1.38],
      truckPos: [0, 2.70, 2.34],
      truckRot: [0.18, 0, 0],
      mechaPos: [0, 4.24 + sIdx * 0.34, 0.0],
      mechaRot: [0, 0, 0],
      window: [0.36, 0.72],
      beastAnim: { gait: 'serpentine_slither', role: 'jaw', side, limbIndex: 0, segU: 0.02, pivot: headPivot },
      limbBinding: 'torso',
    });
  }

  // --------------------------------------------------------------------------
  // C. BREATH MUZZLE, CHEST DRAGON PEARL & MONOLITHIC 3D TORSO CORE (10 parts)
  //    In 01 Beast: Pearl is hidden deep inside chest, throat core is small subtle ember!
  //    In 03 Sovereign: Deep 0.92m Z-thickness armored torso with radiant central chest pearl!
  // --------------------------------------------------------------------------
  push({
    name: 'DragonShoulderBreathMuzzleCore',
    group: 'windshield_matrix',
    isExteriorArmor: false,
    geoKind: 'skyDragonPearlCore',
    matKey: 'opticCyan',
    baseScale: [0.46, 0.46, 0.64],
    truckPos: [0, 2.72, 2.54], // Tucked deep inside inner throat — zero overexposed white mouth blob!
    truckRot: [0, 0, 0],
    mechaPos: [0, 4.68, 0.42], // Dead-center unobstructed Chest Pearl emitter facing +Z!
    mechaRot: [0, 0, 0],
    window: [0.34, 0.72],
    spinRole: 'cannon_barrel',
    beastAnim: { gait: 'serpentine_slither', role: 'head', side: 1, limbIndex: 0, segU: 0.01, pivot: headPivot },
    limbBinding: 'torso',
  });

  // Hero Radiant Chest Dragon Pearl (unobstructed gleaming focal gem in 03, hidden inside chest in 01!)
  push({
    name: 'DragonThunderPearl_Core',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'skyDragonPearlOrb',
    matKey: 'opticCyan',
    baseScale: [1.16, 1.16, 0.88],
    truckPos: [0, 1.92, 0.96],
    truckRot: [0, 0, 0],
    mechaPos: [0, 4.68, 0.43],
    mechaRot: [0, 0, 0],
    window: [0.36, 0.74],
    limbBinding: 'torso',
  });

  // Stepped octagonal antique-bronze & dark-titanium bezel rings framing the Chest Pearl cleanly!
  push({
    name: 'DragonThunderPearl_0',
    group: 'commander_head_weapons',
    geoKind: 'skyDragonPearlBezel',
    matKey: 'hydraulicBrass',
    baseScale: [1.20, 1.20, 0.96],
    truckPos: [0, 1.94, 1.00],
    truckRot: [0.52, 0, 0],
    mechaPos: [0, 4.68, 0.39],
    mechaRot: [0, 0, 0],
    window: [0.36, 0.74],
    spinRole: 'matrix_ring_outer',
    limbBinding: 'torso',
  });

  push({
    name: 'DragonThunderPearl_4',
    group: 'commander_head_weapons',
    geoKind: 'skyDragonPearlBezel',
    matKey: 'darkGunmetal',
    baseScale: [0.96, 0.96, 0.88],
    truckPos: [0, 1.94, 1.02],
    truckRot: [0.52, 0, 0.39],
    mechaPos: [0, 4.68, 0.41],
    mechaRot: [0, 0, 0.39],
    window: [0.36, 0.74],
    spinRole: 'matrix_ring_inner',
    limbBinding: 'torso',
  });

  // Monolithic deep 3D inner torso, ribcage, upper-back & waist blocks (Z-depth ~0.92m in 03, flush inside 01 chest!)
  const torsoCores: { bPos: V; mPos: V; sc: V; mat: Part['matKey'] }[] = [
    { bPos: [0, 1.88, 0.94], mPos: [0, 4.72, 0.00], sc: [0.96, 0.98, 1.04], mat: 'darkGunmetal' },
    { bPos: [0, 1.84, 0.72], mPos: [0, 4.30, 0.00], sc: [0.82, 0.92, 0.92], mat: 'darkGunmetal' },
    { bPos: [0, 1.94, 0.44], mPos: [0, 3.88, 0.02], sc: [0.72, 0.80, 0.84], mat: 'darkGunmetal' },
    { bPos: [0, 1.92, 1.06], mPos: [0, 4.98, 0.00], sc: [0.74, 0.54, 0.78], mat: 'darkGunmetal' },
  ];
  torsoCores.forEach((tc, k) => {
    push({
      name: `DragonThunderPearl_${10 + k}`,
      group: 'commander_head_weapons',
      isExteriorArmor: false,
      geoKind: 'skyDragonChestCore',
      matKey: tc.mat,
      baseScale: tc.sc,
      truckPos: tc.bPos,
      truckRot: [0.42, 0, 0],
      mechaPos: tc.mPos,
      mechaRot: [0, 0, 0],
      window: [0.22, 0.64],
      limbBinding: 'torso',
    });
  });

  // --------------------------------------------------------------------------
  // D. BROAD DEEP LAYERED PAULDRONS (03) <-> FLUSH BRONZE CLAVICLE COLLAR (01) (16 parts)
  //    In 01: Swept cleanly BACKWARD hugging the shoulder flanks — ZERO forward snowplows!
  //    In 03: Snugged cleanly inward to [±0.94, 4.98, 0.04] with thick 3D depth!
  // --------------------------------------------------------------------------
  for (const side of [-1, 1] as const) {
    const sIdx = side < 0 ? 0 : 1;
    const bind: PartKinematicsSpec['limbBinding'] = side < 0 ? 'arm_l' : 'arm_r';
    const bYokePivot: V = [0, 1.86, 1.02];

    // 1) Hero Broad Swept Wing Pauldron (03) <-> Flush Rear-Swept Shoulder Flank Armor (01)
    push({
      name: `DragonGoldenCloudPauldron_${sIdx}`,
      group: 'smokestack_shoulders',
      geoKind: 'skyDragonPauldronWing',
      matKey: 'darkGunmetal',
      baseScale: [1.14, 1.14, 1.16],
      truckPos: [side * 0.34, 1.88, 0.78],
      truckRot: side > 0 ? [0.14, 1.48, -0.32] : [0.14, Math.PI - 1.48, -0.32],
      mechaPos: [side * 0.94, 4.98, 0.04],
      mechaRot: side > 0 ? [0.06, 0, 0.04] : [0.06, Math.PI, 0.04],
      window: [0.28, 0.70],
      hingeArc: [side * 0.36, 0.22, 0.14],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 18, segU: 0.20, pivot: bYokePivot },
      limbBinding: bind,
    });

    // 2) Antique-Bronze Pauldron Upper Rim Trim (03) <-> Flush Bronze Clavicle Collar Arch (01)
    push({
      name: `DragonGoldenCloudPauldron_${2 + sIdx}`,
      group: 'smokestack_shoulders',
      geoKind: 'skyDragonPauldronTrim',
      matKey: 'hydraulicBrass',
      baseScale: [1.14, 1.14, 1.16],
      truckPos: [side * 0.35, 1.90, 0.78],
      truckRot: side > 0 ? [0.14, 1.48, -0.32] : [0.14, Math.PI - 1.48, -0.32],
      mechaPos: [side * 0.94, 4.98, 0.04],
      mechaRot: side > 0 ? [0.06, 0, 0.04] : [0.06, Math.PI, 0.04],
      window: [0.28, 0.70],
      hingeArc: [side * 0.36, 0.22, 0.14],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 18, segU: 0.20, pivot: bYokePivot },
      limbBinding: bind,
    });

    // 3) Lower Layered Secondary Pauldron Sub-Plate
    push({
      name: `DragonGoldenCloudPauldron_${4 + sIdx}`,
      group: 'smokestack_shoulders',
      geoKind: 'skyDragonPauldronSub',
      matKey: 'darkGunmetal',
      baseScale: [1.06, 1.04, 1.12],
      truckPos: [side * 0.36, 1.82, 0.76],
      truckRot: side > 0 ? [0.12, 1.54, -0.18] : [0.12, Math.PI - 1.54, -0.18],
      mechaPos: [side * 0.88, 4.82, 0.04],
      mechaRot: side > 0 ? [0.06, 0, -0.16] : [0.06, Math.PI, -0.16],
      window: [0.28, 0.70],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 18, segU: 0.20, pivot: bYokePivot },
      limbBinding: bind,
    });

    // 4) Restrained Cyan Pauldron Corner Energy Slit (exact 03 accent!)
    push({
      name: `DragonGoldenCloudPauldron_${6 + sIdx}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: false,
      geoKind: 'skyDragonEyeSlit',
      matKey: 'opticCyan',
      baseScale: [1.05, 0.84, 0.90],
      truckPos: [side * 0.36, 1.88, 0.82],
      truckRot: [0.12, side * 1.48, side * 0.18],
      mechaPos: [side * 1.16, 5.08, 0.18],
      mechaRot: [0.06, side * 0.18, side * 0.42],
      window: [0.30, 0.72],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 18, segU: 0.20, pivot: bYokePivot },
      limbBinding: bind,
    });

    // 5) Iconic Flush Antique-Bronze Clavicle Collar Ring (01 chest collar <-> 03 inner shoulder collar!)
    push({
      name: `DragonGoldenCloudPauldron_${8 + sIdx}`,
      group: 'smokestack_shoulders',
      geoKind: 'skyDragonShoulderYoke',
      matKey: 'hydraulicBrass',
      baseScale: [1.10, 1.08, 1.08],
      truckPos: [side * 0.34, 1.86, 0.98],
      truckRot: [0.46, side * 1.32, side * 0.62],
      mechaPos: [side * 0.68, 4.92, 0.04],
      mechaRot: [0.12, side * 0.22, side * -0.22],
      window: [0.28, 0.70],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 18, segU: 0.20, pivot: bYokePivot },
      limbBinding: bind,
    });

    // 6) Rear Pauldron Back-Cowl Plate
    push({
      name: `DragonGoldenCloudPauldron_${10 + sIdx}`,
      group: 'smokestack_shoulders',
      geoKind: 'skyDragonPauldronSub',
      matKey: 'darkGunmetal',
      baseScale: [0.96, 0.96, 0.98],
      truckPos: [side * 0.32, 1.90, 0.68],
      truckRot: side > 0 ? [-0.14, 1.56, -0.14] : [-0.14, Math.PI - 1.56, -0.14],
      mechaPos: [side * 0.88, 4.92, -0.14],
      mechaRot: side > 0 ? [-0.20, -0.16, -0.10] : [-0.20, Math.PI + 0.16, -0.10],
      window: [0.28, 0.70],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 18, segU: 0.20, pivot: bYokePivot },
      limbBinding: bind,
    });

    // 7) Inner Shoulder Socket Anchor (`14, 15` — linkage anchor for `28/29`)
    push({
      name: `DragonGoldenCloudPauldron_${14 + sIdx}`,
      group: 'smokestack_shoulders',
      isExteriorArmor: false,
      geoKind: 'skyDragonShoulderYoke',
      matKey: 'darkGunmetal',
      baseScale: [0.76, 0.76, 0.76],
      truckPos: [side * 0.32, 1.84, 0.94],
      truckRot: [0.10, side * 1.15, 0],
      mechaPos: [side * 0.76, 4.82, 0.02],
      mechaRot: [0.06, side * 0.20, 0],
      window: [0.28, 0.70],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 18, segU: 0.20, pivot: bYokePivot },
      limbBinding: bind,
    });
  }

  // Left shoulder linkage pair (`28, 29`, compact inside socket!)
  push({
    name: 'DragonGoldenCloudPauldron_28',
    group: 'smokestack_shoulders',
    isExteriorArmor: false,
    geoKind: 'skyDragonJointRod',
    matKey: 'darkGunmetal',
    baseScale: [0.022 / SKY_LINK_TEMPLATE_RADIUS, 0.022 / SKY_LINK_TEMPLATE_RADIUS, 0.18 + 0.072],
    truckPos: [-0.34, 1.82, 0.94],
    truckRot: [0, 0, 0],
    mechaPos: [-0.80, 4.78, 0.02],
    mechaRot: [0, 0, 0],
    window: [0.28, 0.70],
    limbBinding: 'arm_l',
  });
  push({
    name: 'DragonGoldenCloudPauldron_29',
    group: 'smokestack_shoulders',
    isExteriorArmor: false,
    geoKind: 'skyDragonJointSleeve',
    matKey: 'darkGunmetal',
    baseScale: [0.022 / SKY_LINK_TEMPLATE_RADIUS, 0.022 / SKY_LINK_TEMPLATE_RADIUS, 0.18 + 0.072],
    truckPos: [-0.34, 1.82, 0.94],
    truckRot: [0, 0, 0],
    mechaPos: [-0.80, 4.78, 0.02],
    mechaRot: [0, 0, 0],
    window: [0.28, 0.70],
    limbBinding: 'arm_l',
  });

  // --------------------------------------------------------------------------
  // E. SINGLE COHESIVE PAIR OF THICK ZERO-GAP GOLDEN ANTLERS (01) <->
  //    WIDE GLEAMING BRUSHED-TITANIUM CURVED SCIMITARS (03) (27 parts)
  // --------------------------------------------------------------------------
  for (const side of [-1, 1] as const) {
    const sIdx = side < 0 ? 0 : 1;
    const bind: PartKinematicsSpec['limbBinding'] = side < 0 ? 'forearm_l' : 'forearm_r';

    // Exact outward-and-upward sweeping scimitar curve (03)
    const pommelPt: V = [side * 1.24, 3.30, 0.14];
    const guardPt: V = [side * 1.50, 3.70, 0.27];
    const b1End: V = [side * 1.78, 4.12, 0.34];
    const b2End: V = [side * 2.06, 4.60, 0.40];
    const tipPt: V = [side * 2.22, 5.14, 0.44];

    // Exact Beast (01) SINGLE COHESIVE PAIR of gracefully backward-swept thick golden antlers (ZERO comb-teeth!)
    const antRoot: V = [side * 0.16, 3.00, 2.38];
    const antMid1: V = [side * 0.28, 3.28, 1.94];
    const antMid2: V = [side * 0.44, 3.58, 1.44];
    const antTip: V = [side * 0.58, 4.00, 1.00];

    // Beast (01) sleek dark-titanium/steel occipital neck-crest fins hugging the upper crane neck!
    const crest0: V = [side * 0.21, 2.88, 2.08];
    const crest1: V = [side * 0.23, 2.50, 1.70];
    const crest2: V = [side * 0.25, 2.14, 1.32];
    const crest3: V = [side * 0.26, 1.88, 0.94];

    const scimUp: V = [side * -0.85, 0.52, 0.10];
    const neckUp: V = [side * 0.35, 0.92, 0.15];
    const antUp: V = [0, 1, 0];

    // 1) Hilt & Pommel (`Shaft_290/291`) — Beast: thick antler root socket; Sovereign: weapon grip
    const bHilt = alignSegment(antRoot, lerpV(antRoot, antMid1, 0.72), antUp);
    const mHilt = alignSegment(pommelPt, guardPt, scimUp);
    push({
      name: `DragonThunderHalberdShaft_${290 + sIdx}`,
      group: 'smokestack_shoulders',
      geoKind: 'skyDragonBladeHilt',
      matKey: 'darkGunmetal',
      baseScale: [1.02, 1.02, Math.max(mHilt.len / 0.44, 0.90)],
      truckPos: bHilt.pos,
      truckRot: bHilt.rot,
      mechaPos: mHilt.pos,
      mechaRot: mHilt.rot,
      window: [0.54, 0.98],
      hingeArc: [side * 0.56, 0.30, 0.24],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.03, pivot: headPivot },
      limbBinding: bind,
    });

    // 2) Ornate Antique-Bronze Dragon-Claw Crossguard (`Shaft_292/293`)
    push({
      name: `DragonThunderHalberdShaft_${292 + sIdx}`,
      group: 'smokestack_shoulders',
      geoKind: 'skyDragonBladeGuard',
      matKey: 'hydraulicBrass',
      baseScale: [1.10, 1.12, 1.08],
      truckPos: addV(antRoot, [side * 0.02, 0.03, -0.02]),
      truckRot: [-0.52, side * 0.32, side * -0.22],
      mechaPos: guardPt,
      mechaRot: mHilt.rot,
      window: [0.54, 0.98],
      hingeArc: [side * 0.56, 0.32, 0.24],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.03, pivot: headPivot },
      limbBinding: bind,
    });

    // 3) Lower Scimitar Blade Root (`Crescent_370/371`) — GLEAMING BRUSHED TITANIUM STEEL BLADE!
    const bSeg1 = alignSegment(crest0, crest1, neckUp);
    const mSeg1 = alignSegment(guardPt, b1End, scimUp);
    push({
      name: `DragonThunderHalberdCrescent_${370 + sIdx}`,
      group: 'smokestack_shoulders',
      geoKind: 'skyDragonScimitarRoot',
      matKey: 'brushedTitanium',
      baseScale: [1.06, 1.12, Math.max(mSeg1.len / 0.52, 0.98)],
      truckPos: bSeg1.pos,
      truckRot: bSeg1.rot,
      mechaPos: mSeg1.pos,
      mechaRot: mSeg1.rot,
      window: [0.54, 0.98],
      hingeArc: [side * 0.62, 0.28, 0.26],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.04, pivot: headPivot },
      limbBinding: bind,
    });

    // 4) Mid Wide Curved Scimitar Belly (`Crescent_372/373`) — GLEAMING BRUSHED TITANIUM STEEL!
    const bSeg2 = alignSegment(crest1, crest2, neckUp);
    const mSeg2 = alignSegment(lerpV(guardPt, b1End, 0.84), b2End, scimUp);
    push({
      name: `DragonThunderHalberdCrescent_${372 + sIdx}`,
      group: 'smokestack_shoulders',
      geoKind: 'skyDragonScimitarMid',
      matKey: 'brushedTitanium',
      baseScale: [1.04, 1.16, Math.max(mSeg2.len / 0.56, 1.02)],
      truckPos: bSeg2.pos,
      truckRot: bSeg2.rot,
      mechaPos: mSeg2.pos,
      mechaRot: mSeg2.rot,
      window: [0.54, 0.98],
      hingeArc: [side * 0.66, 0.30, 0.28],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.05, pivot: headPivot },
      limbBinding: bind,
    });

    // 5) Razor Upturned Scimitar Hook Tip (`Crescent_386/387`) — GLEAMING BRUSHED TITANIUM STEEL!
    const bSeg3 = alignSegment(crest2, crest3, neckUp);
    const mSeg3 = alignSegment(lerpV(b1End, b2End, 0.84), tipPt, scimUp);
    push({
      name: `DragonThunderHalberdCrescent_${386 + sIdx}`,
      group: 'smokestack_shoulders',
      geoKind: 'skyDragonScimitarTip',
      matKey: 'brushedTitanium',
      baseScale: [1.02, 1.18, Math.max(mSeg3.len / 0.58, 1.02)],
      truckPos: bSeg3.pos,
      truckRot: bSeg3.rot,
      mechaPos: mSeg3.pos,
      mechaRot: mSeg3.rot,
      window: [0.56, 0.99],
      hingeArc: [side * 0.70, 0.32, 0.30],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.06, pivot: headPivot },
      limbBinding: bind,
    });

    // 6) Dark-Titanium Recessed Blade Fuller Spine (`Crescent_404/405`) — Crisp Steel/Dark Contrast!
    const mSpine = alignSegment(
      addV(lerpV(guardPt, b1End, 0.15), [side * 0.030, -0.025, -0.005]),
      addV(lerpV(b1End, b2End, 0.90), [side * 0.030, -0.025, -0.005]),
      scimUp
    );
    push({
      name: `DragonThunderHalberdCrescent_${404 + sIdx}`,
      group: 'smokestack_shoulders',
      geoKind: 'skyDragonScimitarMid',
      matKey: 'darkGunmetal',
      baseScale: [1.08, 0.56, Math.max(mSpine.len / 0.56, 0.96)],
      truckPos: addV(bSeg2.pos, [0, 0.01, -0.01]),
      truckRot: bSeg2.rot,
      mechaPos: mSpine.pos,
      mechaRot: mSpine.rot,
      window: [0.56, 0.99],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.05, pivot: headPivot },
      limbBinding: bind,
    });

    // 7) ZERO-GAP THICK BRANCHED ANTIQUE-GOLD DEER ANTLER BEAM (3 overlapping segments -> scimitar gold spine!)
    const antBeamSegs: { a: V; b: V; mA: V; mB: V; name: string; w: number }[] = [
      {
        a: addV(antRoot, [side * -0.02, -0.05, 0.04]),
        b: lerpV(antRoot, antMid1, 1.08),
        mA: addV(guardPt, [side * 0.03, -0.03, -0.01]),
        mB: addV(b1End, [side * 0.05, -0.05, -0.01]),
        name: `DragonThunderHalberdCrescent_${450 + sIdx}`,
        w: 1.18,
      },
      {
        a: lerpV(antRoot, antMid1, 0.92),
        b: lerpV(antMid1, antMid2, 1.08),
        mA: addV(b1End, [side * 0.04, -0.04, -0.01]),
        mB: addV(b2End, [side * 0.04, -0.04, -0.01]),
        name: `DragonThunderHalberdCrescent_${452 + sIdx}`,
        w: 1.02,
      },
      {
        a: lerpV(antMid1, antMid2, 0.92),
        b: antTip,
        mA: addV(pommelPt, [side * 0.02, -0.03, -0.01]),
        mB: addV(guardPt, [side * 0.04, -0.05, -0.02]),
        name: `DragonThunderHalberdShaft_${294 + sIdx}`,
        w: 0.84,
      },
    ];
    antBeamSegs.forEach((seg) => {
      const bs = alignSegment(seg.a, seg.b, antUp);
      const ms = alignSegment(seg.mA, seg.mB, scimUp);
      push({
        name: seg.name,
        group: 'smokestack_shoulders',
        geoKind: 'skyDragonAntlerBeam',
        matKey: 'hydraulicBrass',
        baseScale: [seg.w, seg.w, Math.max(bs.len / 0.50, 0.96)],
        truckPos: bs.pos,
        truckRot: bs.rot,
        mechaPos: ms.pos,
        mechaRot: ms.rot,
        window: [0.54, 0.98],
        hingeArc: [side * 0.60, 0.36, 0.22],
        beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.02, pivot: headPivot },
        limbBinding: bind,
      });
    });

    // 2 Gracefully Backward-Sweeping (~30° raked back!) Antler Fork Tines + 1 Rear Pommel Spur (NO vertical comb teeth!)
    const tines: { base: V; tip: V; mBase: V; mTip: V; idx: number; sc: number }[] = [
      {
        base: lerpV(antRoot, antMid1, 0.72),
        tip: [side * 0.32, 3.68, 1.72],
        mBase: guardPt,
        mTip: [side * 1.38, 3.90, 0.34],
        idx: 374,
        sc: 1.06,
      },
      {
        base: lerpV(antMid1, antMid2, 0.68),
        tip: [side * 0.52, 3.94, 1.24],
        mBase: guardPt,
        mTip: [side * 1.70, 3.76, 0.22],
        idx: 388,
        sc: 0.96,
      },
      {
        base: lerpV(antMid2, antTip, 0.45),
        tip: [side * 0.62, 4.10, 0.96],
        mBase: pommelPt,
        mTip: [side * 1.14, 3.16, 0.08],
        idx: 406,
        sc: 0.84,
      },
    ];
    tines.forEach((tn) => {
      const bs = alignSegment(tn.base, tn.tip, antUp);
      const ms = alignSegment(tn.mBase, tn.mTip, scimUp);
      push({
        name: `DragonThunderHalberdCrescent_${tn.idx + sIdx}`,
        group: 'smokestack_shoulders',
        geoKind: 'skyDragonAntlerTine',
        matKey: 'hydraulicBrass',
        baseScale: [tn.sc, tn.sc, Math.max(bs.len / 0.38, 0.92)],
        truckPos: bs.pos,
        truckRot: bs.rot,
        mechaPos: ms.pos,
        mechaRot: ms.rot,
        window: [0.54, 0.98],
        hingeArc: [side * 0.62, 0.38, 0.24],
        beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.02, pivot: headPivot },
        limbBinding: bind,
      });
    });

    // Right Halberd Core (`spinRole: 'sword_blade'`) — Antique-Bronze Ricasso Spine Accent
    if (side === 1) {
      const mCore = alignSegment(guardPt, b2End, scimUp);
      const bCore = alignSegment(crest0, crest2, neckUp);
      push({
        name: 'DragonRightThunderHalberdCore',
        group: 'smokestack_shoulders',
        isExteriorArmor: false,
        geoKind: 'skyDragonScimitarRoot',
        matKey: 'hydraulicBrass',
        baseScale: [0.64, 0.48, Math.max(mCore.len / 0.58, 1.12)],
        truckPos: addV(bCore.pos, [0.02, 0.02, 0]),
        truckRot: bCore.rot,
        mechaPos: addV(mCore.pos, [0.02, -0.02, 0]),
        mechaRot: mCore.rot,
        window: [0.54, 0.98],
        spinRole: 'sword_blade',
        beastAnim: { gait: 'serpentine_slither', role: 'head', side: 1, limbIndex: 0, segU: 0.04, pivot: headPivot },
        limbBinding: 'forearm_r',
      });
    }
  }

  // Right blade lock-bar linkage (`382, 383`, compact inside ricasso spine!)
  push({
    name: 'DragonThunderHalberdCrescent_382',
    group: 'smokestack_shoulders',
    isExteriorArmor: false,
    geoKind: 'skyDragonJointRod',
    matKey: 'darkGunmetal',
    baseScale: [0.020 / SKY_LINK_TEMPLATE_RADIUS, 0.020 / SKY_LINK_TEMPLATE_RADIUS, 0.24 + 0.072],
    truckPos: [0.22, 3.12, 2.22],
    truckRot: [0, 0, 0],
    mechaPos: [1.56, 3.84, 0.30],
    mechaRot: [0, 0, 0],
    window: [0.54, 0.98],
    limbBinding: 'forearm_r',
  });
  push({
    name: 'DragonThunderHalberdCrescent_383',
    group: 'smokestack_shoulders',
    isExteriorArmor: false,
    geoKind: 'skyDragonJointSleeve',
    matKey: 'darkGunmetal',
    baseScale: [0.020 / SKY_LINK_TEMPLATE_RADIUS, 0.020 / SKY_LINK_TEMPLATE_RADIUS, 0.24 + 0.072],
    truckPos: [0.22, 3.12, 2.22],
    truckRot: [0, 0, 0],
    mechaPos: [1.56, 3.84, 0.30],
    mechaRot: [0, 0, 0],
    window: [0.54, 0.98],
    limbBinding: 'forearm_r',
  });

  // --------------------------------------------------------------------------
  // F. TWO ULTRA-SLENDER SILKY STEEL WHISKERS (01) <-> TUCKED FLUSH INSIDE CROWN HORNS (03) (22 parts)
  //    ZERO protruding twigs beside the 03 golden dragon crown!
  // --------------------------------------------------------------------------
  const whiskerSegCount = 10;
  for (const side of [-1, 1] as const) {
    const sIdx = side < 0 ? 0 : 1;
    const wCurveB = makeCurve([
      [side * 0.16, 2.74, 3.06],
      [side * 0.40, 2.66, 2.86],
      [side * 0.64, 2.54, 2.38],
      [side * 0.80, 2.66, 1.62],
      [side * 0.96, 2.94, 0.74],
      [side * 1.12, 3.10, -0.08],
    ]);
    // Sovereign (03): Nested tightly FLUSH along the inside core of the gracefully backward-swept crown horns!
    const wCurveR = makeCurve([
      [side * 0.12, 5.62, 0.15],
      [side * 0.22, 5.80, 0.06],
      [side * 0.32, 5.96, -0.04],
      [side * 0.44, 6.20, -0.14],
      [side * 0.54, 6.42, -0.24],
    ]);

    for (let k = 0; k < whiskerSegCount; k++) {
      const idx = k * 2 + sIdx;
      const u0 = k / whiskerSegCount;
      const u1 = (k + 1) / whiskerSegCount;
      const bSeg = alignSegment(asPos(wCurveB.getPointAt(u0)), asPos(wCurveB.getPointAt(u1)), [0, 1, 0]);
      const rSeg = alignSegment(asPos(wCurveR.getPointAt(u0)), asPos(wCurveR.getPointAt(u1)), [0, 1, 0]);
      const partName = idx === 9 ? 'DragonWhisker_21' : idx === 11 ? 'DragonWhisker_23' : `DragonWhisker_${idx}`;
      push({
        name: partName,
        group: 'six_wheels',
        isExteriorArmor: false,
        geoKind: 'skyDragonWhiskerStrand',
        matKey: 'brushedTitanium',
        baseScale: [0.95 - u0 * 0.30, 0.95 - u0 * 0.30, Math.max(bSeg.len / 0.29, 0.85)],
        truckPos: bSeg.pos,
        truckRot: bSeg.rot,
        mechaPos: rSeg.pos,
        mechaRot: rSeg.rot,
        window: [0.60, 0.96],
        hingeArc: [side * 0.22, 0.32, -0.12],
        beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.01, pivot: headPivot },
        limbBinding: 'head',
      });
    }
  }
  push({
    name: 'DragonWhisker_9',
    group: 'six_wheels',
    isExteriorArmor: false,
    geoKind: 'skyDragonJointRod',
    matKey: 'darkGunmetal',
    baseScale: [0.016 / SKY_LINK_TEMPLATE_RADIUS, 0.016 / SKY_LINK_TEMPLATE_RADIUS, 0.26 + 0.072],
    truckPos: [-0.36, 2.66, 2.86],
    truckRot: [0, 0, 0],
    mechaPos: [-0.18, 5.80, 0.10],
    mechaRot: [0, 0, 0],
    window: [0.60, 0.96],
    limbBinding: 'head',
  });
  push({
    name: 'DragonWhisker_11',
    group: 'six_wheels',
    isExteriorArmor: false,
    geoKind: 'skyDragonJointSleeve',
    matKey: 'darkGunmetal',
    baseScale: [0.016 / SKY_LINK_TEMPLATE_RADIUS, 0.016 / SKY_LINK_TEMPLATE_RADIUS, 0.26 + 0.072],
    truckPos: [-0.36, 2.66, 2.86],
    truckRot: [0, 0, 0],
    mechaPos: [-0.18, 5.80, 0.10],
    mechaRot: [0, 0, 0],
    window: [0.60, 0.96],
    limbBinding: 'head',
  });

  // --------------------------------------------------------------------------
  // G. ENLARGED 1.24x DRAGON-KNIGHT WAR HELM, THICK GOLD CROWN HORNS & ATHLETIC NECK (27 parts)
  //    In 01: Crown horns align smoothly inside the single cohesive antler pair & swept temple mane!
  //    In 03: Lowered to y=5.50 on shorter, thicker armored neck — regal sovereign crown silhouette!
  // --------------------------------------------------------------------------
  push({
    name: 'DragonWarGodHelmDome',
    group: 'six_wheels',
    geoKind: 'skyDragonWarHelm',
    matKey: 'darkGunmetal',
    baseScale: [1.04, 1.04, 1.04],
    truckPos: [0, 2.86, 2.28],
    truckRot: [0.16, 0, 0],
    mechaPos: [0, 5.50, 0.08],
    mechaRot: [0.06, 0, 0],
    window: [0.36, 0.74],
    hingeArc: [0, 0.20, 0.08],
    beastAnim: { gait: 'serpentine_slither', role: 'head', side: 1, limbIndex: 0, segU: 0.02, pivot: headPivot },
    limbBinding: 'head',
  });

  // Central Forehead Dragon Crest Fin & Radiant Cyan Forehead Gem
  push({
    name: 'DragonWarGodCrownHelm_120',
    group: 'six_wheels',
    geoKind: 'skyDragonHelmCrest',
    matKey: 'darkGunmetal',
    baseScale: [1.06, 1.12, 1.08],
    truckPos: [0, 3.06, 2.30],
    truckRot: [-0.14, 0, 0],
    mechaPos: [0, 5.76, 0.14],
    mechaRot: [-0.16, 0, 0],
    window: [0.38, 0.76],
    beastAnim: { gait: 'serpentine_slither', role: 'head', side: 1, limbIndex: 0, segU: 0.02, pivot: headPivot },
    limbBinding: 'head',
  });
  push({
    name: 'DragonWarGodCrownHelm_121',
    group: 'six_wheels',
    isExteriorArmor: false,
    geoKind: 'skyDragonEyeSlit',
    matKey: 'opticCyan',
    baseScale: [0.46, 0.80, 0.80],
    truckPos: [0, 3.04, 2.48],
    truckRot: [0.18, 0, Math.PI * 0.5],
    mechaPos: [0, 5.66, 0.305],
    mechaRot: [0.08, 0, Math.PI * 0.5],
    window: [0.38, 0.76],
    beastAnim: { gait: 'serpentine_slither', role: 'head', side: 1, limbIndex: 0, segU: 0.02, pivot: headPivot },
    limbBinding: 'head',
  });

  // Shorter, Thicker Athletic Armored Neck Column (`190..193`, y = 5.04..5.28 — crisp muscular neck!)
  for (let n = 0; n < 4; n++) {
    const ny = 5.04 + n * 0.075;
    push({
      name: `DragonWarGodCrownHelm_${190 + n}`,
      group: 'six_wheels',
      geoKind: 'skyDragonNeckRing',
      matKey: n === 0 ? 'hydraulicBrass' : 'darkGunmetal',
      baseScale: [1.06 - n * 0.04, 1.06 - n * 0.04, 0.86],
      truckPos: [0, 2.74 - n * 0.04, 2.02 - n * 0.06],
      truckRot: [0.42, 0, 0],
      mechaPos: [0, ny, 0.05 + n * 0.008],
      mechaRot: [Math.PI * 0.5 + 0.06, 0, 0],
      window: [0.34, 0.72],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side: 1, limbIndex: 0, segU: 0.03, pivot: headPivot },
      limbBinding: 'head',
    });
  }

  for (const side of [-1, 1] as const) {
    const sIdx = side < 0 ? 0 : 1;

    // Piercing Slanted Glowing Cyan War-Helm Eyes (`178, 179`) — razor-bright beneath sharp brow!
    push({
      name: `DragonWarGodCrownHelm_${178 + sIdx}`,
      group: 'six_wheels',
      isExteriorArmor: false,
      geoKind: 'skyDragonEyeSlit',
      matKey: 'opticCyan',
      baseScale: [1.06, 0.94, 0.95],
      truckPos: [side * 0.14, 2.86, 2.38],
      truckRot: [0.12, side * 0.52, side * 0.24],
      mechaPos: [side * 0.092, 5.535, 0.308],
      mechaRot: [0.06, side * 0.26, side * 0.28],
      window: [0.38, 0.76],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.02, pivot: headPivot },
      limbBinding: 'head',
    });

    // Sculpted Angular Cheek-Guards & Face-Mask Side Plates (`184, 185`)
    push({
      name: `DragonWarGodCrownHelm_${184 + sIdx}`,
      group: 'six_wheels',
      geoKind: 'skyDragonHelmCheek',
      matKey: 'darkGunmetal',
      baseScale: [0.96, 0.98, 0.96],
      truckPos: [side * 0.15, 2.74, 2.34],
      truckRot: [0.18, side * 0.36, side * -0.18],
      mechaPos: [side * 0.115, 5.38, 0.20],
      mechaRot: [0.16, side * 0.40, side * -0.22],
      window: [0.38, 0.76],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.02, pivot: headPivot },
      limbBinding: 'head',
    });

    // GRACEFULLY BACKWARD-SWEPT (~25° RAKED) THICK ANTIQUE-GOLD DRAGON CROWN HORNS (03!)
    // In 01 Beast: Sheathed seamlessly into the SINGLE cohesive dragon antler pair & swept temple mane!
    const cRoot: V = [side * 0.11, 5.62, 0.16];
    const cMid: V = [side * 0.32, 5.96, -0.02];
    const cTip: V = [side * 0.54, 6.46, -0.28];
    const cFork1: V = [side * 0.28, 6.20, -0.10];
    const cFork2: V = [side * 0.56, 6.42, -0.30];

    const bAnt0: V = [side * 0.16, 3.00, 2.38];
    const bAnt1: V = [side * 0.28, 3.28, 1.94];
    const bMane0: V = [side * 0.24, 2.94, 2.28];
    const bMane1: V = [side * 0.34, 2.96, 1.88];

    const h1B = alignSegment(bAnt0, bAnt1, [0, 1, 0]);
    const h1R = alignSegment(addV(cRoot, [side * -0.02, -0.04, 0.02]), lerpV(cRoot, cMid, 1.08), [0, 1, 0]);
    push({
      name: `DragonWarGodCrownHelm_${122 + sIdx}`,
      group: 'six_wheels',
      geoKind: 'skyDragonAntlerBeam',
      matKey: 'hydraulicBrass',
      baseScale: [1.18, 1.18, Math.max(h1R.len / 0.50, 0.94)],
      truckPos: h1B.pos,
      truckRot: h1B.rot,
      mechaPos: h1R.pos,
      mechaRot: h1R.rot,
      window: [0.40, 0.80],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.02, pivot: headPivot },
      limbBinding: 'head',
    });

    const h2B = alignSegment(bMane0, bMane1, [0, 1, 0]);
    const h2R = alignSegment(lerpV(cRoot, cMid, 0.92), cTip, [0, 1, 0]);
    push({
      name: `DragonWarGodCrownHelm_${124 + sIdx}`,
      group: 'six_wheels',
      geoKind: 'skyDragonAntlerBeam',
      matKey: 'hydraulicBrass',
      baseScale: [0.96, 0.96, Math.max(h2R.len / 0.50, 0.94)],
      truckPos: h2B.pos,
      truckRot: h2B.rot,
      mechaPos: h2R.pos,
      mechaRot: h2R.rot,
      window: [0.40, 0.80],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.02, pivot: headPivot },
      limbBinding: 'head',
    });

    // Thick inner upright crown tine (socketed straight into cRoot->cMid!)
    const f1B = alignSegment(bMane0, [side * 0.36, 2.84, 1.94], [0, 1, 0]);
    const f1R = alignSegment(lerpV(cRoot, cMid, 0.42), cFork1, [0, 1, 0]);
    push({
      name: `DragonWarGodCrownHelm_${126 + sIdx}`,
      group: 'six_wheels',
      geoKind: 'skyDragonAntlerTine',
      matKey: 'hydraulicBrass',
      baseScale: [1.10, 1.10, Math.max(f1R.len / 0.38, 0.92)],
      truckPos: f1B.pos,
      truckRot: f1B.rot,
      mechaPos: f1R.pos,
      mechaRot: f1R.rot,
      window: [0.40, 0.80],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.02, pivot: headPivot },
      limbBinding: 'head',
    });

    // Outer crown tine (socketed straight into cMid->cTip!)
    const f2B = alignSegment(bMane0, [side * 0.34, 2.74, 2.02], [0, 1, 0]);
    const f2R = alignSegment(lerpV(cMid, cTip, 0.42), cFork2, [0, 1, 0]);
    push({
      name: `DragonWarGodCrownHelm_${128 + sIdx}`,
      group: 'six_wheels',
      geoKind: 'skyDragonAntlerTine',
      matKey: 'hydraulicBrass',
      baseScale: [0.98, 0.98, Math.max(f2R.len / 0.38, 0.90)],
      truckPos: f2B.pos,
      truckRot: f2B.rot,
      mechaPos: f2R.pos,
      mechaRot: f2R.rot,
      window: [0.40, 0.80],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.02, pivot: headPivot },
      limbBinding: 'head',
    });

    // Ornate Swept Golden Brow & Cheek Wing-Crests integrated cleanly onto helm sides (`130, 131`)
    const earB = alignSegment([side * 0.25, 2.86, 2.26], [side * 0.40, 2.94, 1.92], [0, 1, 0]);
    const earR = alignSegment([side * 0.16, 5.56, 0.12], [side * 0.44, 5.82, -0.06], [0, 1, 0]);
    push({
      name: `DragonWarGodCrownHelm_${130 + sIdx}`,
      group: 'six_wheels',
      geoKind: 'skyDragonCheekFin',
      matKey: 'hydraulicBrass',
      baseScale: [0.92, 0.94, 1.02],
      truckPos: earB.pos,
      truckRot: earB.rot,
      mechaPos: earR.pos,
      mechaRot: earR.rot,
      window: [0.40, 0.80],
      beastAnim: { gait: 'serpentine_slither', role: 'head', side, limbIndex: 0, segU: 0.02, pivot: headPivot },
      limbBinding: 'head',
    });
  }

  // Helm <-> Neck linkage (`186, 187`, compact inside neck column!)
  push({
    name: 'DragonWarGodCrownHelm_186',
    group: 'six_wheels',
    isExteriorArmor: false,
    geoKind: 'skyDragonJointRod',
    matKey: 'darkGunmetal',
    baseScale: [0.022 / SKY_LINK_TEMPLATE_RADIUS, 0.022 / SKY_LINK_TEMPLATE_RADIUS, 0.24 + 0.072],
    truckPos: [0, 2.78, 2.10],
    truckRot: [0, 0, 0],
    mechaPos: [0, 5.34, 0.06],
    mechaRot: [0, 0, 0],
    window: [0.36, 0.74],
    limbBinding: 'head',
  });
  push({
    name: 'DragonWarGodCrownHelm_187',
    group: 'six_wheels',
    isExteriorArmor: false,
    geoKind: 'skyDragonJointSleeve',
    matKey: 'darkGunmetal',
    baseScale: [0.022 / SKY_LINK_TEMPLATE_RADIUS, 0.022 / SKY_LINK_TEMPLATE_RADIUS, 0.24 + 0.072],
    truckPos: [0, 2.78, 2.10],
    truckRot: [0, 0, 0],
    mechaPos: [0, 5.34, 0.06],
    mechaRot: [0, 0, 0],
    window: [0.36, 0.74],
    limbBinding: 'head',
  });

  // --------------------------------------------------------------------------
  // H. PELVIS-LOCKED HIP TASSETS (ZERO FLOAT, ZERO HIP EYES), 4-TIER WAIST V-ARMOR
  //    & MUSCULAR SCULPTED ARMS / FORELIMBS (48 parts)
  // --------------------------------------------------------------------------
  // Central Pelvis V-Codpiece Shield & Bronze Waist Belt Chevron (`8, 9`, role='tassets')
  push({
    name: 'DragonClawGoldenArmor_8',
    group: 'chassis_legs_wings',
    geoKind: 'skyDragonPelvisShield',
    matKey: 'darkGunmetal',
    baseScale: [1.14, 1.14, 1.08],
    truckPos: [0, 1.66, 0.88],
    truckRot: [1.18, 0, 0],
    mechaPos: [0, 3.66, 0.29],
    mechaRot: [0.08, 0, 0],
    window: [0.34, 0.72],
    limbBinding: 'torso',
  });
  push({
    name: 'DragonClawGoldenArmor_9',
    group: 'chassis_legs_wings',
    geoKind: 'skyDragonPelvisShield',
    matKey: 'hydraulicBrass',
    baseScale: [0.74, 0.78, 0.98],
    truckPos: [0, 1.64, 0.92],
    truckRot: [1.18, 0, 0],
    mechaPos: [0, 3.76, 0.33],
    mechaRot: [0.08, 0, 0],
    window: [0.34, 0.72],
    limbBinding: 'torso',
  });

  for (const side of [-1, 1] as const) {
    const sIdx = side < 0 ? 0 : 1;
    const armBind: PartKinematicsSpec['limbBinding'] = side < 0 ? 'arm_l' : 'arm_r';
    const forearmBind: PartKinematicsSpec['limbBinding'] = side < 0 ? 'forearm_l' : 'forearm_r';
    const bForePivot: V = [0, 1.78, 0.96];

    // 1) Symmetrical Pelvis-Locked Swept Hip Tasset Main Plates (`0, 1`) — proud & 100% mirror-symmetric on BOTH sides!
    push({
      name: `DragonClawGoldenArmor_${sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonHipTasset',
      matKey: 'darkGunmetal',
      baseScale: [1.14, 1.18, 1.08],
      truckPos: [side * 0.34, 1.84, 0.64],
      truckRot: [0.16, side * 1.48, side * 0.24],
      mechaPos: [side * 0.44, 3.42, 0.16],
      mechaRot: [-0.12, side * 0.56, side * 0.36],
      window: [0.34, 0.72],
      hingeArc: [side * 0.28, -0.10, 0.14],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 22, segU: 0.24, pivot: bForePivot },
      limbBinding: 'torso',
    });

    // 2) Symmetrical Antique-Bronze Hip Tasset V-Rim Trim (`2, 3`)
    push({
      name: `DragonClawGoldenArmor_${2 + sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonTassetTrim',
      matKey: 'hydraulicBrass',
      baseScale: [1.14, 1.18, 1.08],
      truckPos: [side * 0.35, 1.84, 0.64],
      truckRot: [0.16, side * 1.48, side * 0.24],
      mechaPos: [side * 0.44, 3.42, 0.16],
      mechaRot: [-0.12, side * 0.56, side * 0.36],
      window: [0.34, 0.72],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 22, segU: 0.24, pivot: bForePivot },
      limbBinding: 'torso',
    });

    // 3) Solid Pelvis-to-Tasset Mechanical Hinge Bridge (`4, 5` — cleanly anchors BOTH tassets!)
    push({
      name: `DragonClawGoldenArmor_${4 + sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonShoulderYoke',
      matKey: 'darkGunmetal',
      baseScale: [0.88, 0.88, 0.94],
      truckPos: [side * 0.30, 1.82, 0.72],
      truckRot: [0.14, side * 1.44, 0],
      mechaPos: [side * 0.32, 3.64, 0.16],
      mechaRot: [0.10, side * 0.46, side * -0.20],
      window: [0.34, 0.72],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 22, segU: 0.24, pivot: bForePivot },
      limbBinding: 'torso',
    });

    // 4) Rear-Hip Skirt Armor Wrapping Behind Pelvis (`6, 7`, symmetrically angled!)
    push({
      name: `DragonClawGoldenArmor_${6 + sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonHipTasset',
      matKey: 'darkGunmetal',
      baseScale: [0.92, 0.98, 0.94],
      truckPos: [side * 0.30, 1.90, 0.42],
      truckRot: [0.10, side * 1.56, side * 0.16],
      mechaPos: [side * 0.38, 3.44, -0.14],
      mechaRot: [-0.20, side * 2.38, side * -0.26],
      window: [0.34, 0.72],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 25, segU: 0.27, pivot: bForePivot },
      limbBinding: 'torso',
    });

    // 5) 4-Tier Tapered Sculpted V-Abdomen / Waist Armor Plates (`16..23`, role='torso')
    for (let r = 0; r < 4; r++) {
      push({
        name: `DragonClawGoldenArmor_${16 + r * 2 + sIdx}`,
        group: 'chassis_legs_wings',
        geoKind: 'skyDragonBrowCrest',
        matKey: r === 1 ? 'hydraulicBrass' : 'darkGunmetal',
        baseScale: [0.84 - r * 0.055, 0.86, 1.04],
        truckPos: [side * 0.26, 1.72 + r * 0.06, 0.84 - r * 0.13],
        truckRot: [0.42, side * 1.12, side * -0.16],
        mechaPos: [side * (0.22 - r * 0.018), 4.34 - r * 0.16, 0.27 - r * 0.01],
        mechaRot: [0.14, side * 0.38, side * (0.30 - r * 0.03)],
        window: [0.28, 0.68],
        limbBinding: 'torso',
      });
    }

    // --- MUSCULAR MECHANICAL DRAGON FORELIMBS (01) <-> SCULPTED ARMS & CLOSED FISTS (03) ---
    const bShoulder: V = [side * 0.38, 1.76, 0.94];
    const bElbow: V = [side * 0.50, 1.38, 0.64];
    const bWrist: V = [side * 0.54, 1.00, 1.04];
    const bPaw: V = [side * 0.56, 0.92, 1.14];

    const mShoulder: V = [side * 0.84, 4.76, 0.02];
    const mElbow: V = [side * 1.14, 4.14, 0.08];
    const mWrist: V = [side * 1.44, 3.60, 0.24];
    const mFist: V = [side * 1.46, 3.58, 0.25];

    // 6) Circular Stepped Shoulder Rotary Axle (`80, 81` — `count === 2` test!)
    push({
      name: `DragonClawGoldenArmor_${80 + sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonShoulderAxle',
      matKey: 'hydraulicBrass',
      baseScale: [1.06, 1.06, 1.04],
      truckPos: bShoulder,
      truckRot: [0.06, side * Math.PI * 0.5, 0],
      mechaPos: mShoulder,
      mechaRot: [0.06, side * Math.PI * 0.5, 0],
      window: [0.16, 0.62],
      hingeArc: [side * 0.32, 0.20, 0.12],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 18, segU: 0.20, pivot: bForePivot },
      limbBinding: armBind,
    });

    // 7) Muscular Sculpted Upper Arm / Bicep Shell (`82, 83`)
    const bUpArm = alignSegment(bShoulder, bElbow, [side * 0.4, 0.8, 0.4]);
    const mUpArm = alignSegment(mShoulder, mElbow, [side * 0.85, 0.35, 0.4]);
    push({
      name: `DragonClawGoldenArmor_${82 + sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonLimbShell',
      matKey: 'darkGunmetal',
      baseScale: [1.10, 1.10, Math.max(mUpArm.len / 0.56, 1.06)],
      truckPos: bUpArm.pos,
      truckRot: bUpArm.rot,
      mechaPos: mUpArm.pos,
      mechaRot: mUpArm.rot,
      window: [0.16, 0.64],
      hingeArc: [side * 0.36, 0.20, 0.14],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 18, segU: 0.20, pivot: bForePivot },
      limbBinding: armBind,
    });

    // 8) Mechanical Elbow Rotary Joint Drum (`84, 85`)
    push({
      name: `DragonClawGoldenArmor_${84 + sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonWingHub',
      matKey: 'hydraulicBrass',
      baseScale: [0.56, 0.56, 0.60],
      truckPos: bElbow,
      truckRot: [0, side * Math.PI * 0.5, 0],
      mechaPos: mElbow,
      mechaRot: [0, side * Math.PI * 0.5, 0],
      window: [0.16, 0.64],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 18, segU: 0.20, pivot: bForePivot },
      limbBinding: armBind,
    });

    // 9) Flush Swept Elbow Guard Fin (`86, 87` — aligned cleanly along tricep/elbow, ZERO sideways pegs!)
    const bSpur = alignSegment(addV(bElbow, [0, 0.04, 0.04]), addV(bElbow, [side * 0.04, 0.06, -0.18]), [0, 1, 0]);
    const mSpur = alignSegment(lerpV(mShoulder, mElbow, 0.65), addV(mElbow, [side * 0.08, -0.02, -0.06]), [side, 0.4, 0]);
    push({
      name: `DragonClawGoldenArmor_${86 + sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonElbowSpur',
      matKey: 'hydraulicBrass',
      baseScale: [0.92, 0.92, 0.96],
      truckPos: bSpur.pos,
      truckRot: bSpur.rot,
      mechaPos: mSpur.pos,
      mechaRot: mSpur.rot,
      window: [0.16, 0.64],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 18, segU: 0.20, pivot: bForePivot },
      limbBinding: armBind,
    });

    // 10) Muscular Sculpted Forearm Vambrace (`90, 91`)
    const bLowArm = alignSegment(bElbow, bWrist, [side * 0.3, 0.9, 0.2]);
    const mLowArm = alignSegment(mElbow, mWrist, [side * 0.85, 0.35, 0.4]);
    push({
      name: `DragonClawGoldenArmor_${90 + sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonForearmShell',
      matKey: 'darkGunmetal',
      baseScale: [1.10, 1.10, Math.max(mLowArm.len / 0.56, 1.06)],
      truckPos: bLowArm.pos,
      truckRot: bLowArm.rot,
      mechaPos: mLowArm.pos,
      mechaRot: mLowArm.rot,
      window: [0.18, 0.66],
      hingeArc: [side * 0.42, 0.20, 0.16],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 18, segU: 0.20, pivot: bForePivot },
      limbBinding: forearmBind,
    });

    // 11) Antique-Bronze Gauntlet Wrist Cuff (`92, 93`)
    push({
      name: `DragonClawGoldenArmor_${92 + sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonWristCuff',
      matKey: 'hydraulicBrass',
      baseScale: [1.12, 1.12, 1.16],
      truckPos: bWrist,
      truckRot: bLowArm.rot,
      mechaPos: lerpV(mElbow, mWrist, 0.86),
      mechaRot: mLowArm.rot,
      window: [0.18, 0.66],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 18, segU: 0.20, pivot: bForePivot },
      limbBinding: forearmBind,
    });

    // 12) Armored Hand / Dragon Claw Palm (`100, 101`)
    push({
      name: `DragonClawGoldenArmor_${100 + sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonClawPalm',
      matKey: 'darkGunmetal',
      baseScale: [1.14, 1.12, 1.16],
      truckPos: bPaw,
      truckRot: [0.34, side * 0.12, 0],
      mechaPos: mFist,
      mechaRot: mLowArm.rot,
      window: [0.18, 0.66],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 18, segU: 0.20, pivot: bForePivot },
      limbBinding: forearmBind,
    });

    // 13) Secondary Inner/Dew Fore-Talons (`102..105`) -> Curled Tightly Into Closed Gauntlet Fist (03!)
    for (let t = 0; t < 2; t++) {
      push({
        name: `DragonClawGoldenArmor_${102 + t * 2 + sIdx}`,
        group: 'chassis_legs_wings',
        geoKind: 'skyDragonTalonJoint',
        matKey: t === 0 ? 'darkGunmetal' : 'hydraulicBrass',
        baseScale: [0.95, 0.95, 1.02],
        truckPos: [bPaw[0] + (t === 0 ? 0 : side * -0.05), bPaw[1] - 0.04, bPaw[2] + (t === 0 ? 0.12 : -0.09)],
        truckRot: [t === 0 ? 0.44 : 2.35, 0, 0],
        mechaPos: addV(mFist, [side * (0.02 - t * 0.03), 0.01 - t * 0.02, 0.02]),
        mechaRot: [0.25, side * -0.95, side * 0.45],
        window: [0.18, 0.66],
        beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 18, segU: 0.20, pivot: bForePivot },
        limbBinding: forearmBind,
      });
    }

    // 14) TWO WIDE-SPLAYED PRIMARY CURVED FORE-TALONS (`284..287`)
    //     Beast: predatory splayed claws (tipDiff > 0.38m > 0.28m); Sovereign: curled tightly INTO fist grip!
    for (let c = 0; c < 2; c++) {
      const splay = c === 0 ? -1 : 1;
      const idx = 284 + c * 2 + sIdx;
      push({
        name: `DragonClawGoldenArmor_${idx}`,
        group: 'chassis_legs_wings',
        geoKind: 'skyDragonCurvedTalon',
        matKey: 'brushedTitanium',
        baseScale: [1.06, 1.06, 1.08],
        truckPos: [bPaw[0] + splay * 0.075, bPaw[1] - 0.03, bPaw[2] + 0.07],
        truckRot: [0.32, splay * 0.68, side * -0.08],
        // Curled up-inward tightly around scimitar hilt (NO dangling bird toes!)
        mechaPos: addV(mFist, [side * -0.02, 0.01 + c * 0.03, -0.01]),
        mechaRot: [-0.45, side * -1.18, side * 0.65],
        window: [0.18, 0.66],
        beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 18, segU: 0.20, pivot: bForePivot },
        limbBinding: forearmBind,
      });
    }
  }

  // --------------------------------------------------------------------------
  // I. MUSCULAR PREDATORY HINDLIMBS (01) <-> SIX WIDE ANTIQUE-BRONZE DORSAL RIB-WINGS (03) (50 parts)
  //    ALL `limbBinding: 'torso'`! Zero wire-thin legs, zero protruding back link elbows!
  // --------------------------------------------------------------------------
  for (const side of [-1, 1] as const) {
    const sIdx = side < 0 ? 0 : 1;
    const bHindPivot: V = [0, 2.04, -1.66];

    // Muscular predatory hindlimb joint chain (matches 01!)
    const bHip: V = [side * 0.36, 2.04, -1.66];
    const bKnee: V = [side * 0.48, 1.56, -1.96];
    const bAnkle: V = [side * 0.52, 1.20, -1.60];
    const bFoot: V = [side * 0.54, 1.02, -1.46];

    // Tightly seated dorsal wing hub on the solid armored back carapace!
    const mHub: V = [side * 0.54, 4.90, -0.36];

    // 1) Circular Hip Socket (01) <-> Twin Circular Dorsal Wing-Hub Rotors (03) (`296, 297`)
    push({
      name: `DragonCelestialFloatGreave_${296 + sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonWingHub',
      matKey: 'darkGunmetal',
      baseScale: [1.08, 1.08, 1.06],
      truckPos: bHip,
      truckRot: [0, side * Math.PI * 0.5, 0],
      mechaPos: mHub,
      mechaRot: [0.06, side * -0.18, 0],
      window: [0.34, 0.74],
      hingeArc: [side * 0.36, 0.24, -0.22],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 64, segU: 0.65, pivot: bHindPivot },
      limbBinding: 'torso',
    });

    // 2) Antique-Bronze Circular Hub Bezel Rim (`298, 299`)
    push({
      name: `DragonCelestialFloatGreave_${298 + sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonWingHubRim',
      matKey: 'hydraulicBrass',
      baseScale: [1.08, 1.08, 1.08],
      truckPos: addV(bHip, [side * 0.02, 0, 0]),
      truckRot: [0, side * Math.PI * 0.5, 0],
      mechaPos: addV(mHub, [0, 0, 0.02]),
      mechaRot: [0.06, side * -0.18, 0],
      window: [0.34, 0.74],
      hingeArc: [side * 0.36, 0.24, -0.22],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 64, segU: 0.65, pivot: bHindPivot },
      limbBinding: 'torso',
    });

    // 3) Tightly-Hugging Swept Antique-Bronze Arch Shroud Crest (`300, 301` — sits flush onto hub!)
    push({
      name: `DragonCelestialFloatGreave_${300 + sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonWingCrest',
      matKey: 'hydraulicBrass',
      baseScale: [1.14, 1.14, 1.08],
      truckPos: addV(bHip, [side * 0.04, 0.12, -0.04]),
      truckRot: side > 0 ? [0.20, -Math.PI * 0.5, -0.22] : [0.20, Math.PI * 1.5, -0.22],
      mechaPos: [side * 0.66, 5.14, -0.34],
      mechaRot: side > 0 ? [0.06, -0.18, 0.14] : [0.06, Math.PI + 0.18, 0.14],
      window: [0.36, 0.74],
      hingeArc: [side * 0.40, 0.28, -0.24],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 64, segU: 0.65, pivot: bHindPivot },
      limbBinding: 'torso',
    });

    // 4) Wing-Hub to Back-Carapace Solid Strut (`302, 303`)
    push({
      name: `DragonCelestialFloatGreave_${302 + sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonShoulderYoke',
      matKey: 'darkGunmetal',
      baseScale: [0.96, 0.96, 0.96],
      truckPos: addV(bHip, [side * -0.04, 0.04, 0.04]),
      truckRot: [0.16, side * 1.38, 0],
      mechaPos: [side * 0.36, 4.90, -0.30],
      mechaRot: [0.06, side * -0.24, side * 0.12],
      window: [0.34, 0.74],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 64, segU: 0.65, pivot: bHindPivot },
      limbBinding: 'torso',
    });

    // 5) SIX WIDE ANTIQUE-BRONZE DORSAL RIB-WING BLADES <-> MUSCULAR ARMORED HIND THIGH & SHIN!
    const wingDefs: {
      slot: 0 | 1 | 2;
      angleRad: number;
      span: number;
      rootOffset: V;
      bSegs: [V, V][];
      baseIds: [number, number, number];
      rootMat: Part['matKey'];
      midMat: Part['matKey'];
      tipMat: Part['matKey'];
    }[] = [
      {
        slot: 0,
        angleRad: (42 * Math.PI) / 180,
        span: 1.98,
        rootOffset: [side * 0.10, 0.10, -0.02],
        bSegs: [
          [bHip, bKnee],
          [addV(bHip, [side * 0.04, 0.04, 0.04]), addV(bKnee, [side * 0.04, 0.04, 0.04])],
          [bKnee, bAnkle],
        ],
        baseIds: [310, 312, 314],
        rootMat: 'darkGunmetal',
        midMat: 'hydraulicBrass',
        tipMat: 'hydraulicBrass',
      },
      {
        slot: 1,
        angleRad: (16 * Math.PI) / 180,
        span: 1.84,
        rootOffset: [side * 0.14, -0.01, -0.04],
        bSegs: [
          [bKnee, bAnkle],
          [addV(bKnee, [side * 0.03, -0.02, -0.03]), addV(bAnkle, [side * 0.03, -0.02, -0.03])],
          [addV(bHip, [side * 0.04, -0.04, -0.04]), addV(bKnee, [side * 0.04, -0.04, -0.04])],
        ],
        baseIds: [316, 318, 320],
        rootMat: 'darkGunmetal',
        midMat: 'hydraulicBrass',
        tipMat: 'copperActuator',
      },
      {
        slot: 2,
        angleRad: (-10 * Math.PI) / 180,
        span: 1.46,
        rootOffset: [side * 0.10, -0.13, -0.06],
        bSegs: [
          [bAnkle, bFoot],
          [lerpV(bHip, bKnee, 0.15), lerpV(bHip, bKnee, 0.92)],
          [lerpV(bKnee, bAnkle, 0.15), bFoot],
        ],
        baseIds: [322, 324, 326],
        rootMat: 'darkGunmetal',
        midMat: 'hydraulicBrass',
        tipMat: 'hydraulicBrass',
      },
    ];

    const segGeos: readonly [Part['geoKind'], Part['geoKind'], Part['geoKind']] = [
      'skyDragonWingSegRoot',
      'skyDragonWingSegMid',
      'skyDragonWingSegTip',
    ];

    for (const wd of wingDefs) {
      const origin = addV(mHub, wd.rootOffset);
      const dx = side * Math.cos(wd.angleRad);
      const dy = Math.sin(wd.angleRad);
      const dz = -0.14;
      const dLen = Math.hypot(dx, dy, dz);
      const dir: V = [dx / dLen, dy / dLen, dz / dLen];

      // Generous overlap [0..0.38], [0.30..0.70], [0.62..1.00] -> zero visual step gaps!
      const spans: [number, number][] = [
        [0.0, 0.38],
        [0.30, 0.70],
        [0.62, 1.0],
      ];
      const mats: [Part['matKey'], Part['matKey'], Part['matKey']] = [wd.rootMat, wd.midMat, wd.tipMat];

      for (let s = 0; s < 3; s++) {
        const [u0, u1] = spans[s];
        const mA: V = [origin[0] + dir[0] * wd.span * u0, origin[1] + dir[1] * wd.span * u0, origin[2] + dir[2] * wd.span * u0];
        const mB: V = [origin[0] + dir[0] * wd.span * u1, origin[1] + dir[1] * wd.span * u1, origin[2] + dir[2] * wd.span * u1];

        const bladeUp: V = [-side * Math.sin(wd.angleRad), Math.cos(wd.angleRad), 0.12];
        const mSeg = alignSegment(mA, mB, bladeUp);
        const bSeg = alignSegment(wd.bSegs[s][0], wd.bSegs[s][1], [side * 0.45, 0.85, 0.25]);

        const scaleZ = Math.max(mSeg.len / 0.62, 0.86);
        const widthBoost = wd.slot === 0 ? 1.18 : wd.slot === 1 ? 1.10 : 0.96;

        push({
          name: `DragonCelestialFloatGreave_${wd.baseIds[s] + sIdx}`,
          group: 'chassis_legs_wings',
          geoKind: segGeos[s],
          matKey: mats[s],
          baseScale: [1.02, widthBoost, scaleZ],
          truckPos: bSeg.pos,
          truckRot: bSeg.rot,
          mechaPos: mSeg.pos,
          mechaRot: mSeg.rot,
          window: [0.38 + wd.slot * 0.05, 0.78 + wd.slot * 0.05],
          hingeArc: [side * (0.42 + wd.slot * 0.08), 0.28, -0.28],
          beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 66, segU: 0.68, pivot: bHindPivot },
          limbBinding: 'torso',
          wingSlot: wd.slot,
        });
      }
    }

    // 6) Hind Knee Rotary Drum & Ankle Claw Seat (`330..333`)
    push({
      name: `DragonCelestialFloatGreave_${330 + sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonWingHub',
      matKey: 'hydraulicBrass',
      baseScale: [0.58, 0.58, 0.60],
      truckPos: bKnee,
      truckRot: [0, side * Math.PI * 0.5, 0],
      mechaPos: addV(mHub, [side * 0.14, 0.14, -0.02]),
      mechaRot: [0.06, side * -0.18, 0],
      window: [0.36, 0.74],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 66, segU: 0.68, pivot: bHindPivot },
      limbBinding: 'torso',
    });
    push({
      name: `DragonCelestialFloatGreave_${332 + sIdx}`,
      group: 'chassis_legs_wings',
      geoKind: 'skyDragonClawPalm',
      matKey: 'darkGunmetal',
      baseScale: [1.08, 1.08, 1.10],
      truckPos: bFoot,
      truckRot: [0.32, side * 0.10, 0],
      mechaPos: addV(mHub, [side * 0.10, -0.14, -0.04]),
      mechaRot: [0.06, side * -0.18, 0],
      window: [0.36, 0.74],
      beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 68, segU: 0.70, pivot: bHindPivot },
      limbBinding: 'torso',
    });

    // 7) Secondary Inner/Dew Hind-Talons (`334..337`) -> Wing-Hub Accent Barbs (03)
    for (let t = 0; t < 2; t++) {
      push({
        name: `DragonCelestialFloatGreave_${334 + t * 2 + sIdx}`,
        group: 'chassis_legs_wings',
        geoKind: 'skyDragonTalonJoint',
        matKey: t === 0 ? 'darkGunmetal' : 'hydraulicBrass',
        baseScale: [0.94, 0.94, 1.02],
        truckPos: [bFoot[0] + (t === 0 ? 0 : side * -0.05), bFoot[1] - 0.04, bFoot[2] + (t === 0 ? 0.12 : -0.09)],
        truckRot: [t === 0 ? 0.44 : 2.35, 0, 0],
        mechaPos: addV(mHub, [side * (0.20 + t * 0.05), t === 0 ? 0.22 : -0.20, -0.04]),
        mechaRot: [0.12, side * -0.24, side * (t === 0 ? -0.58 : 0.48)],
        window: [0.38, 0.76],
        beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 68, segU: 0.70, pivot: bHindPivot },
        limbBinding: 'torso',
      });
    }

    // 8) TWO WIDE-SPLAYED PRIMARY CURVED HIND-TALONS (`574..577` — `skyDragonCurvedTalon` test!)
    for (let c = 0; c < 2; c++) {
      const splay = c === 0 ? -1 : 1;
      const idx = 574 + c * 2 + sIdx;
      push({
        name: `DragonCelestialFloatGreave_${idx}`,
        group: 'chassis_legs_wings',
        geoKind: 'skyDragonCurvedTalon',
        matKey: 'brushedTitanium',
        baseScale: [1.06, 1.06, 1.08],
        truckPos: [bFoot[0] + splay * 0.075, bFoot[1] - 0.03, bFoot[2] + 0.07],
        truckRot: [0.32, splay * 0.68, side * -0.08],
        mechaPos: addV(mHub, [side * 0.26, c === 0 ? 0.28 : -0.24, -0.04]),
        mechaRot: [0.10, side * 1.15, side * (c === 0 ? -0.68 : 0.56)],
        window: [0.38, 0.76],
        beastAnim: { gait: 'serpentine_slither', role: 'spine_seg', side, limbIndex: 68, segU: 0.70, pivot: bHindPivot },
        limbBinding: 'torso',
        wingSlot: c === 0 ? 0 : 2,
      });
    }
  }

  // 4 Wing/Hind-Leg Link Pairs (`288..295`, tucked cleanly inside hip/hub!)
  const wingLinkPairs: { slotA: string; slotB: string; rad: number; half: number; side: -1 | 1; yOff: number }[] = [
    { slotA: 'DragonCelestialFloatGreave_290', slotB: 'DragonCelestialFloatGreave_294', rad: 0.028, half: 0.36, side: -1, yOff: 0.10 },
    { slotA: 'DragonCelestialFloatGreave_291', slotB: 'DragonCelestialFloatGreave_295', rad: 0.028, half: 0.36, side: 1, yOff: 0.10 },
    { slotA: 'DragonCelestialFloatGreave_288', slotB: 'DragonCelestialFloatGreave_292', rad: 0.026, half: 0.44, side: -1, yOff: -0.06 },
    { slotA: 'DragonCelestialFloatGreave_289', slotB: 'DragonCelestialFloatGreave_293', rad: 0.026, half: 0.44, side: 1, yOff: -0.06 },
  ];
  for (const wl of wingLinkPairs) {
    const sc: V = [wl.rad / SKY_LINK_TEMPLATE_RADIUS, wl.rad / SKY_LINK_TEMPLATE_RADIUS, wl.half + 0.072];
    const bP: V = [wl.side * 0.40, 1.82 + wl.yOff, -1.78];
    const mP: V = [wl.side * 0.66, 4.90 + wl.yOff, -0.34];
    push({
      name: wl.slotA,
      group: 'chassis_legs_wings',
      isExteriorArmor: false,
      geoKind: 'skyDragonJointRod',
      matKey: 'darkGunmetal',
      baseScale: sc,
      truckPos: bP,
      truckRot: [0, 0, 0],
      mechaPos: mP,
      mechaRot: [0, 0, 0],
      window: [0.34, 0.74],
      limbBinding: 'torso',
    });
    push({
      name: wl.slotB,
      group: 'chassis_legs_wings',
      isExteriorArmor: false,
      geoKind: 'skyDragonJointSleeve',
      matKey: 'darkGunmetal',
      baseScale: sc,
      truckPos: bP,
      truckRot: [0, 0, 0],
      mechaPos: mP,
      mechaRot: [0, 0, 0],
      window: [0.34, 0.74],
      limbBinding: 'torso',
    });
  }

  return parts;
}

export function rebuildSkyDragonBody(_parts?: readonly Part[]): Part[] {
  return buildSkyDragonSovereignBlueprints();
}
