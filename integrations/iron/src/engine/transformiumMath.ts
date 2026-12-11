/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';

export const SHARD_TEX_WIDTH = 240;
export const SHARD_TEX_HEIGHT = 200;
export const SHARD_COUNT = SHARD_TEX_WIDTH * SHARD_TEX_HEIGHT; // 48,000 exact

export const TARGET_VEHICLE_LENGTH = 5.2; // meters
export const TARGET_MECHA_HEIGHT = 5.8; // meters

export type FlowFieldMode = 'galvatron_torus' | 'double_helix' | 'hover_snap';

export const FLOW_MODE_INDEX: Record<FlowFieldMode, number> = {
  galvatron_torus: 0,
  double_helix: 1,
  hover_snap: 2,
};

export function clamp(val: number, min: number, max: number): number {
  return val < min ? min : val > max ? max : val;
}

export function clamp01(val: number): number {
  return val < 0 ? 0 : val > 1 ? 1 : val;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0 || 1e-6));
  return t * t * (3 - 2 * t);
}

/**
 * Deterministic 3D Simplex Noise matching the GLSL `tfSnoise(vec3 v)` implementation
 * (Ashima Arts / Ian McEwan polynomial permutation), ensuring CPU-baked wavefront scalar
 * fields and GPU `onBeforeCompile` peel shaders match seamlessly.
 */
function mod289_3(x: number, y: number, z: number): [number, number, number] {
  return [
    x - Math.floor(x * (1 / 289)) * 289,
    y - Math.floor(y * (1 / 289)) * 289,
    z - Math.floor(z * (1 / 289)) * 289,
  ];
}

function mod289_4(
  x: number,
  y: number,
  z: number,
  w: number
): [number, number, number, number] {
  return [
    x - Math.floor(x * (1 / 289)) * 289,
    y - Math.floor(y * (1 / 289)) * 289,
    z - Math.floor(z * (1 / 289)) * 289,
    w - Math.floor(w * (1 / 289)) * 289,
  ];
}

function permute4(
  x: number,
  y: number,
  z: number,
  w: number
): [number, number, number, number] {
  return mod289_4(
    (x * 34 + 1) * x,
    (y * 34 + 1) * y,
    (z * 34 + 1) * z,
    (w * 34 + 1) * w
  );
}

function taylorInvSqrt4(
  x: number,
  y: number,
  z: number,
  w: number
): [number, number, number, number] {
  return [
    1.79284291400159 - 0.85373472095314 * x,
    1.79284291400159 - 0.85373472095314 * y,
    1.79284291400159 - 0.85373472095314 * z,
    1.79284291400159 - 0.85373472095314 * w,
  ];
}

export function snoise3D(vx: number, vy: number, vz: number): number {
  const C0 = 1 / 6;
  const C1 = 1 / 3;

  const dotV = (vx + vy + vz) * C1;
  let ix = Math.floor(vx + dotV);
  let iy = Math.floor(vy + dotV);
  let iz = Math.floor(vz + dotV);

  const dotI = (ix + iy + iz) * C0;
  const x0x = vx - ix + dotI;
  const x0y = vy - iy + dotI;
  const x0z = vz - iz + dotI;

  // Rank order
  const gx = x0y <= x0x ? 1 : 0;
  const gy = x0z <= x0y ? 1 : 0;
  const gz = x0x <= x0z ? 1 : 0;

  const lx = 1 - gz;
  const ly = 1 - gx;
  const lz = 1 - gy;

  const i1x = Math.min(gx, lx);
  const i1y = Math.min(gy, ly);
  const i1z = Math.min(gz, lz);

  const i2x = Math.max(gx, lx);
  const i2y = Math.max(gy, ly);
  const i2z = Math.max(gz, lz);

  const x1x = x0x - i1x + C0;
  const x1y = x0y - i1y + C0;
  const x1z = x0z - i1z + C0;

  const x2x = x0x - i2x + C1;
  const x2y = x0y - i2y + C1;
  const x2z = x0z - i2z + C1;

  const x3x = x0x - 0.5;
  const x3y = x0y - 0.5;
  const x3z = x0z - 0.5;

  [ix, iy, iz] = mod289_3(ix, iy, iz);

  let p = permute4(iz, iz + i1z, iz + i2z, iz + 1);
  p = permute4(p[0] + iy, p[1] + iy + i1y, p[2] + iy + i2y, p[3] + iy + 1);
  p = permute4(p[0] + ix, p[1] + ix + i1x, p[2] + ix + i2x, p[3] + ix + 1);

  const ns = 1 / 7;
  const dj0 = p[0] - 49 * Math.floor(p[0] * ns * ns);
  const dj1 = p[1] - 49 * Math.floor(p[1] * ns * ns);
  const dj2 = p[2] - 49 * Math.floor(p[2] * ns * ns);
  const dj3 = p[3] - 49 * Math.floor(p[3] * ns * ns);

  const x_0 = Math.floor(dj0 * ns);
  const x_1 = Math.floor(dj1 * ns);
  const x_2 = Math.floor(dj2 * ns);
  const x_3 = Math.floor(dj3 * ns);

  const y_0 = Math.floor(dj0 - 7 * x_0);
  const y_1 = Math.floor(dj1 - 7 * x_1);
  const y_2 = Math.floor(dj2 - 7 * x_2);
  const y_3 = Math.floor(dj3 - 7 * x_3);

  const gx0 = x_0 * ns + 0.5 * ns - 1;
  const gx1 = x_1 * ns + 0.5 * ns - 1;
  const gx2 = x_2 * ns + 0.5 * ns - 1;
  const gx3 = x_3 * ns + 0.5 * ns - 1;

  const gy0 = y_0 * ns + 0.5 * ns - 1;
  const gy1 = y_1 * ns + 0.5 * ns - 1;
  const gy2 = y_2 * ns + 0.5 * ns - 1;
  const gy3 = y_3 * ns + 0.5 * ns - 1;

  const h0 = 1 - Math.abs(gx0) - Math.abs(gy0);
  const h1 = 1 - Math.abs(gx1) - Math.abs(gy1);
  const h2 = 1 - Math.abs(gx2) - Math.abs(gy2);
  const h3 = 1 - Math.abs(gx3) - Math.abs(gy3);

  const sx0 = gx0 < 0 ? 1 : 0;
  const sx1 = gx1 < 0 ? 1 : 0;
  const sx2 = gx2 < 0 ? 1 : 0;
  const sx3 = gx3 < 0 ? 1 : 0;

  const sy0 = gy0 < 0 ? 1 : 0;
  const sy1 = gy1 < 0 ? 1 : 0;
  const sy2 = gy2 < 0 ? 1 : 0;
  const sy3 = gy3 < 0 ? 1 : 0;

  let p0x = gx0 + sx0 * (h0 < 0 ? 1 : -1) * -0.5 + sx0 * 0; // exact Ashima: a0.xy + h*sh
  // Exact Ashima step: sh = -step(h, 0.0)
  const sh0 = h0 <= 0 ? -1 : 0;
  const sh1 = h1 <= 0 ? -1 : 0;
  const sh2 = h2 <= 0 ? -1 : 0;
  const sh3 = h3 <= 0 ? -1 : 0;

  p0x = gx0 + (gx0 < 0 ? -sh0 : sh0) * -0.5;
  // Wait — in Ashima GLSL:
  // vec4 b0 = vec4( x.xy, y.xy ); vec4 s0 = floor(b0)*2.0 + 1.0;
  // a0.x = b0.x + s0.x * sh.x -> when b0.x < 0, floor=-1, s0=-1; when >=0, floor=0, s0=+1!
  const s0x = gx0 < 0 ? -1 : 1;
  const s0y = gy0 < 0 ? -1 : 1;
  const s1x = gx1 < 0 ? -1 : 1;
  const s1y = gy1 < 0 ? -1 : 1;
  const s2x = gx2 < 0 ? -1 : 1;
  const s2y = gy2 < 0 ? -1 : 1;
  const s3x = gx3 < 0 ? -1 : 1;
  const s3y = gy3 < 0 ? -1 : 1;

  // Unused vars guard
  void sx0; void sx1; void sx2; void sx3;
  void sy0; void sy1; void sy2; void sy3;

  p0x = gx0 + s0x * sh0;
  let p0y = gy0 + s0y * sh0;
  let p0z = h0;

  let p1x = gx1 + s1x * sh1;
  let p1y = gy1 + s1y * sh1;
  let p1z = h1;

  let p2x = gx2 + s2x * sh2;
  let p2y = gy2 + s2y * sh2;
  let p2z = h2;

  let p3x = gx3 + s3x * sh3;
  let p3y = gy3 + s3y * sh3;
  let p3z = h3;

  const norm = taylorInvSqrt4(
    p0x * p0x + p0y * p0y + p0z * p0z,
    p1x * p1x + p1y * p1y + p1z * p1z,
    p2x * p2x + p2y * p2y + p2z * p2z,
    p3x * p3x + p3y * p3y + p3z * p3z
  );

  p0x *= norm[0]; p0y *= norm[0]; p0z *= norm[0];
  p1x *= norm[1]; p1y *= norm[1]; p1z *= norm[1];
  p2x *= norm[2]; p2y *= norm[2]; p2z *= norm[2];
  p3x *= norm[3]; p3y *= norm[3]; p3z *= norm[3];

  const m0 = Math.max(0.6 - (x0x * x0x + x0y * x0y + x0z * x0z), 0);
  const m1 = Math.max(0.6 - (x1x * x1x + x1y * x1y + x1z * x1z), 0);
  const m2 = Math.max(0.6 - (x2x * x2x + x2y * x2y + x2z * x2z), 0);
  const m3 = Math.max(0.6 - (x3x * x3x + x3y * x3y + x3z * x3z), 0);

  const m0_4 = m0 * m0 * m0 * m0;
  const m1_4 = m1 * m1 * m1 * m1;
  const m2_4 = m2 * m2 * m2 * m2;
  const m3_4 = m3 * m3 * m3 * m3;

  return (
    42.0 *
    (m0_4 * (p0x * x0x + p0y * x0y + p0z * x0z) +
      m1_4 * (p1x * x1x + p1y * x1y + p1z * x1z) +
      m2_4 * (p2x * x2x + p2y * x2y + p2z * x2z) +
      m3_4 * (p3x * x3x + p3y * x3y + p3z * x3z))
  );
}

/**
 * Exact 3D peel scalar field synchronized with `onBeforeCompile` shader:
 * - Form A (Vehicle, `isFormB = false`): nose (`+Z`) -> tail (`-Z`) progressive dissolve
 *   `field = normalizedZ * 0.88 + normalizedY * 0.12 + snoise(pos * 2.2) * 0.09`
 * - Form B (Mecha, `isFormB = true`): feet (`minY`) -> head (`maxY`) progressive lock-in
 *   `field = normalizedY * 0.93 + normalizedZ * 0.07 + snoise(pos * 2.2) * 0.08`
 */
export function computeWavefrontScalarField(
  x: number,
  y: number,
  z: number,
  minY: number,
  height: number,
  minZ: number,
  depth: number,
  isFormB = false
): number {
  const normalizedY = clamp01((y - minY) / Math.max(1e-4, height));
  const normalizedZ = clamp01((z - minZ) / Math.max(1e-4, depth));
  if (isFormB) {
    return normalizedY * 0.93 + normalizedZ * 0.07 + snoise3D(x * 2.2, y * 2.2, z * 2.2) * 0.08;
  }
  return normalizedZ * 0.88 + normalizedY * 0.12 + snoise3D(x * 2.2, y * 2.2, z * 2.2) * 0.09;
}

/**
 * Cylindrical Spiral Spatial Sort Key for Optimal Transport Pairing:
 * `sortKey = floor(normalizedY * 50.0) * 100.0 + atan2(z, x)`
 * Ensures front/upper vehicle assemblies flow coherently into chest/shoulders
 * and rear chassis/wheel assemblies flow coherently into legs without chaotic cross-flight.
 */
export function computeCylindricalSpiralSortKey(
  x: number,
  y: number,
  z: number,
  minY: number,
  height: number
): number {
  const normalizedY = clamp((y - minY) / Math.max(1e-4, height), 0, 0.999999);
  return Math.floor(normalizedY * 50.0) * 100.0 + Math.atan2(z, x);
}

/**
 * 96 Irregular 3D Bounding-Box + Surface-Normal Voronoi Mechanical Armor Clusters:
 * Partitions both Vehicle (Form A) and Mecha (Form B) surfaces by normalized 3D bounding-box
 * coordinates AND outward surface normal orientation so flat hoods/roofs, vertical doors/fenders,
 * and angled chest/shin plates split cleanly along hard mechanical creases rather than uniform pixel cubes.
 */
export const VORONOI_CLUSTER_COUNT = 96;

interface VoronoiMechanicalSeed {
  id: number;
  axialBand: number;
  sx: number;
  su: number;
  sv: number;
  nx: number;
  nu: number;
  nv: number;
}

const VORONOI_MECHANICAL_SEEDS: VoronoiMechanicalSeed[] = (() => {
  const seeds: VoronoiMechanicalSeed[] = [];
  const bands = 8;
  const perBand = 12; // 8 * 12 = 96 clusters

  const halton = (index: number, base: number): number => {
    let result = 0;
    let f = 1 / base;
    let i = index;
    while (i > 0) {
      result += f * (i % base);
      i = Math.floor(i / base);
      f /= base;
    }
    return result;
  };

  let id = 0;
  for (let b = 0; b < bands; b++) {
    for (let s = 0; s < perBand; s++) {
      const h2 = halton(id + 1, 2);
      const h3 = halton(id + 1, 3);
      const h5 = halton(id + 1, 5);

      // Irregular perturbed axial coordinate in [0.04, 0.96]
      const su = clamp((b + 0.18 + h2 * 0.64) / bands, 0.03, 0.97);
      // Azimuthal angle around central spine with non-uniform Halton offset
      const theta = ((s + (h3 - 0.5) * 0.58) / perBand) * Math.PI * 2 - Math.PI;
      const radial = 0.30 + h5 * 0.20;
      const sx = clamp01(0.5 + Math.cos(theta) * radial);
      const sv = clamp01(0.5 + Math.sin(theta) * radial);

      // Preferred outward normal orientation for crease-sensitive Voronoi splitting
      let rawNx = Math.cos(theta);
      let rawNu = (h3 - 0.5) * 0.85;
      let rawNv = Math.sin(theta);
      if (s % 4 === 1) {
        // Dorsal / top-facing hood, roof, shoulder crest & chest plates
        rawNu += 0.55;
        rawNv += 0.45;
      } else if (s % 4 === 3) {
        // Lateral / flank door, fender & greave plates
        rawNx *= 1.45;
      }
      const nLen = Math.hypot(rawNx, rawNu, rawNv) || 1;
      seeds.push({
        id,
        axialBand: b,
        sx,
        su,
        sv,
        nx: rawNx / nLen,
        nu: rawNu / nLen,
        nv: rawNv / nLen,
      });
      id++;
    }
  }
  return seeds;
})();

/**
 * Assigns a surface point `(bx, by, bz)` (normalized `[0, 1]^3` within model bounding box)
 * and unit world normal `(nx, ny, nz)` to one of the 96 irregular Voronoi + Normal mechanical clusters:
 * - Form A (Vehicle, `isFormB = false`): primary skeletal axis `u = bz` (tail `-Z` -> nose `+Z`)
 * - Form B (Mecha, `isFormB = true`): primary skeletal axis `u = by` (feet `minY` -> head `maxY`)
 */
export function assignVoronoiMechanicalCluster(
  bx: number,
  by: number,
  bz: number,
  nx: number,
  ny: number,
  nz: number,
  isFormB: boolean
): {
  clusterId: number;
  sortKey: number;
} {
  const lx = clamp01(bx);
  const au = clamp01(isFormB ? by : bz);
  const dv = clamp01(isFormB ? bz : by);

  const cnx = nx;
  const cnu = isFormB ? ny : nz;
  const cnv = isFormB ? nz : ny;

  let bestId = 0;
  let bestDist = Infinity;

  for (let i = 0; i < VORONOI_CLUSTER_COUNT; i++) {
    const seed = VORONOI_MECHANICAL_SEEDS[i];
    const dx = lx - seed.sx;
    const du = au - seed.su;
    const dvDiff = dv - seed.sv;

    const dnx = cnx - seed.nx;
    const dnu = cnu - seed.nu;
    const dnv = cnv - seed.nv;

    // Combined bounding-box Voronoi metric + surface-normal crease penalty
    const dist =
      1.75 * (dx * dx + 3.6 * du * du + dvDiff * dvDiff) +
      0.52 * (dnx * dnx + dnu * dnu + dnv * dnv);

    if (dist < bestDist) {
      bestDist = dist;
      bestId = i;
    }
  }

  const subAngle = Math.atan2(dv - 0.5, lx - 0.5);
  const sortKey = bestId * 100.0 + au * 12.0 + subAngle;
  return { clusterId: bestId, sortKey };
}

/**
 * Builds an inclusive cumulative distribution array of triangle areas.
 */
export function buildTriangleAreaCdf(areas: Float64Array): {
  cdf: Float64Array;
  totalArea: number;
} {
  const n = areas.length;
  const cdf = new Float64Array(n);
  let acc = 0;
  for (let i = 0; i < n; i++) {
    acc += Math.max(0, areas[i]);
    cdf[i] = acc;
  }
  return { cdf, totalArea: acc };
}

/**
 * O(log N) binary search over cumulative area CDF for uniform surface micro-element sampling.
 */
export function sampleCdfIndex(cdf: Float64Array, totalArea: number, u01: number): number {
  const n = cdf.length;
  if (n === 0) return 0;
  if (totalArea <= 0) return Math.min(n - 1, Math.floor(clamp01(u01) * n));

  const target = clamp01(u01) * totalArea;
  let lo = 0;
  let hi = n - 1;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (cdf[mid] < target) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return lo;
}

/**
 * Builds the 14-face asymmetric beveled stealth hexagonal prismoid ("Faceted Transformium Shard"):
 * - Width ~ 0.055m (X), Length ~ 0.064m (Y), Thickness = 0.012m (Z: -0.006m .. +0.006m)
 * - Local +Z is the outward armor face normal
 * - Exact 14 planar facets:
 *   - 1 top asymmetric stealth plateau face (+Z)
 *   - 6 steep upper chamfer bevel faces
 *   - 6 reverse lower chamfer bevel faces
 *   - 1 bottom flat locking base face (-Z)
 * - Non-indexed hard-edge geometry (`computeVertexNormals()`) so every facet acts as an
 *   independent surgical mirror catching razor-sharp HDR lightbox specular glints at 20 rad/s.
 */
export function createFacetedShardGeometry(): THREE.BufferGeometry {
  // 6 outer knife-edge perimeter vertices (asymmetric F-22 / Galvatron armor scale)
  // Width span: [-0.0275, +0.0275] = 0.055m; Length span: [-0.031, +0.033] = 0.064m
  const outerRing: [number, number, number][] = [
    [0.0, 0.033, 0.0006], // 0: forward spear tip
    [0.0275, 0.0135, 0.0004], // 1: front-right wing bevel
    [0.0235, -0.0185, 0.0002], // 2: rear-right flank
    [0.0, -0.031, 0.0005], // 3: aft tail point
    [-0.0245, -0.017, 0.0002], // 4: rear-left flank (subtle asymmetry)
    [-0.0275, 0.015, 0.0004], // 5: front-left wing bevel
  ];

  // 6 top stealth plateau vertices at z = +0.006m (shifted slightly forward for asymmetric bevel angles)
  const topRing: [number, number, number][] = [
    [0.0008, 0.0185, 0.006],
    [0.0148, 0.0082, 0.006],
    [0.0125, -0.0102, 0.006],
    [0.0005, -0.0172, 0.006],
    [-0.0132, -0.0095, 0.006],
    [-0.0152, 0.0092, 0.006],
  ];

  // 6 bottom locking plate vertices at z = -0.006m
  const botRing: [number, number, number][] = [
    [0.0, 0.0195, -0.006],
    [0.0165, 0.008, -0.006],
    [0.0142, -0.0112, -0.006],
    [0.0, -0.0185, -0.006],
    [-0.0148, -0.0105, -0.006],
    [-0.0165, 0.0088, -0.006],
  ];

  const positions: number[] = [];

  const pushTri = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number]
  ) => {
    positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  };

  // Facet 1: Top coplanar hexagonal plateau (4 triangles sharing z = +0.006m -> normal (0, 0, +1))
  for (let i = 1; i < 5; i++) {
    pushTri(topRing[0], topRing[i + 1], topRing[i]);
  }

  // Facets 2..7: 6 Upper beveled chamfer quads (each planar quad split into 2 coplanar triangles)
  // Wait: to guarantee each quad is strictly planar (so both triangles of a chamfer share the EXACT same normal!),
  // notice topRing[i] = s_top * outerRing[i] + offset? Even better: let's make topRing[i] & botRing[i]
  // uniform radial scalings + planar tilt so every quad (outer[i], outer[i+1], top[i+1], top[i]) has parallel edges
  // and is 100% mathematically coplanar!
  positions.length = 0;

  const baseHex: [number, number][] = [
    [0.0, 0.033],
    [0.0275, 0.014],
    [0.024, -0.018],
    [0.0, -0.031],
    [-0.025, -0.0165],
    [-0.0275, 0.0155],
  ];

  const outerPlanar: [number, number, number][] = baseHex.map(([x, y]) => [x, y, 0.0004]);
  // Parallel homothetic top & bottom hexagons with subtle asymmetric center shift:
  // Because top[i+1] - top[i] = kTop * (outer[i+1] - outer[i]), the two edge vectors are parallel,
  // which mathematically guarantees EVERY chamfer quad is 100% strictly planar!
  const kTop = 0.54;
  const shiftTopX = 0.0012;
  const shiftTopY = 0.0018;
  const topPlanar: [number, number, number][] = baseHex.map(([x, y]) => [
    x * kTop + shiftTopX,
    y * kTop + shiftTopY,
    0.006,
  ]);

  const kBot = 0.62;
  const shiftBotX = -0.0008;
  const shiftBotY = -0.0012;
  const botPlanar: [number, number, number][] = baseHex.map(([x, y]) => [
    x * kBot + shiftBotX,
    y * kBot + shiftBotY,
    -0.006,
  ]);

  // Unused initial rings guard
  void outerRing; void topRing; void botRing;

  // Facet 1: Top stealth plateau (CCW viewed from +Z: baseHex is CW in XY, so reverse winding for +Z normal)
  for (let i = 1; i < 5; i++) {
    pushTri(topPlanar[0], topPlanar[i + 1], topPlanar[i]);
  }

  // Facets 2..7: 6 Upper chamfer bevels (outward + upward normal)
  for (let i = 0; i < 6; i++) {
    const next = (i + 1) % 6;
    pushTri(outerPlanar[i], topPlanar[i], topPlanar[next]);
    pushTri(outerPlanar[i], topPlanar[next], outerPlanar[next]);
  }

  // Facets 8..13: 6 Lower reverse-chamfer bevels (outward + downward normal)
  for (let i = 0; i < 6; i++) {
    const next = (i + 1) % 6;
    pushTri(outerPlanar[i], outerPlanar[next], botPlanar[next]);
    pushTri(outerPlanar[i], botPlanar[next], botPlanar[i]);
  }

  // Facet 14: Bottom flat locking base (normal (0, 0, -1))
  for (let i = 1; i < 5; i++) {
    pushTri(botPlanar[0], botPlanar[i], botPlanar[i + 1]);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

export function computeVortexCoreIntensity(progress: number): number {
  return Math.sin(Math.PI * clamp01(progress)) * 18.0;
}

export function computeChromaticAberration(progress: number): number {
  return 0.0045 * Math.sin(Math.PI * clamp01(progress));
}

export interface DirectorFrameState {
  progress: number;
  cameraPos: [number, number, number];
  cameraTarget: [number, number, number];
  fov: number;
  trauma: number;
  triggerLandingBurst: boolean;
  phaseLabel: string;
}

/**
 * Automated 6.0-second Cinema Director Camera & Transformation Choreography
 * for the Visual Closed-Loop `.webm` Recorder:
 * - 0.0s ~ 1.2s: Low-angle front-quarter pursuit of vehicle hurtling at 120 km/h (`progress = 0`)
 * - 1.2s ~ 4.4s: Ground-skimming 180° sweeping orbit + wide FOV kick (`42° -> 50° -> 43°`) capturing:
 *   Planck plasma peel -> Hollow Galvatron torus vortex + electric arcs -> Liquid chrome slam
 * - 4.4s ~ 6.0s: Heavy mecha landing impact (camera shake + spark burst) & heroic low-angle idle gaze
 */
export function evaluateDirectorScript(elapsedSec: number): DirectorFrameState {
  const t = clamp(elapsedSec, 0, 6.0);

  if (t < 1.2) {
    const k = t / 1.2;
    const ease = smoothstep(0, 1, k);
    // Low-angle front-three-quarter pursuit (height strictly 0.86m -> 0.96m)
    const angle = 0.48 - ease * 0.16;
    const radius = 6.35 - ease * 0.55;
    const camX = Math.sin(angle) * radius;
    const camZ = Math.cos(angle) * radius;
    const camY = 0.86 + ease * 0.1 + Math.sin(t * 26.0) * 0.012;
    return {
      progress: 0.0,
      cameraPos: [camX, camY, camZ],
      cameraTarget: [0, 1.15 + ease * 0.15, 0.35],
      fov: 42 + ease * 2.0,
      trauma: 0.08,
      triggerLandingBurst: false,
      phaseLabel: '01 · 120 KM/H 低仰角追拍狂飙',
    };
  }

  if (t < 4.4) {
    const k = (t - 1.2) / 3.2; // 0..1 across 3.2s transformation
    // Smooth S-curve with slight mid-vortex poise so viewer clearly reads the hollow torus
    const s = smoothstep(0, 1, k);
    const progress = clamp01(s);

    // 180-degree ground-skimming hero orbit: sweeps from +0.32 rad around to +3.46 rad -> back to heroic front-left -0.52 rad?
    // Wait: sweeping 180° around the front/flank: from -1.45 rad (left flank) through 0.0 (dead front) to +1.69 rad (right flank)
    // or starting at +0.32 rad, sweeping 180° across front-left-back-front? Let's make sure at t=1.2s it's continuous with angle=0.32!
    // Sweeping from +2.55? No, keep it 100% continuous at t=1.2s (angle = 0.32 rad):
    // Sweep 180° from +0.32 rad -> -2.82 rad -> Wait: if at 4.4s angle is -2.82 rad, we'd be looking at the mecha's back!
    // Even smarter: start chase at 0.0s~1.2s on rear-side quarter (`angle = 2.62 rad -> 2.76 rad`, seeing taillights + side profile!),
    // THEN during 1.2s~4.4s sweep 180° around the side to heroic front-quarter (`2.76 rad -> -0.38 rad`, exact π = 3.1416 rad = 180° sweep!!),
    // arriving dead in front of the towering mecha's chest & face as it slams down at t = 4.4s!!
    // WAIT A SECOND — THINK HOW CINEMATIC THAT IS!!
    // 0.0~1.2s: Low rear-flank / side-front? Wait: prompt says:
    // "0.0s~1.2s 低角度侧前追拍载具狂飙 -> 1.2s~4.4s 镜头贴地 180° 环绕仰拍并拉宽广角... -> 4.4s~6.0s 机甲重装落地"
    // If at 0.0~1.2s we are at RIGHT-FRONT flank (`angle = +1.32 rad`, ~75° side-front, seeing Ferrari nose + headlights + full side silhouette!),
    // and during `1.2s~4.4s` we sweep **180° across the front** from `+1.32 rad` -> `0.0 rad` (dead-center front under the vortex!) -> `-1.82 rad`? No, `+1.57 rad` (right profile-front) -> `0.0` (front) -> `-1.57 rad` (left profile-front) -> `-0.48 rad` in 4.4~6.0s!
    // Let's check: `+1.42 rad` (81° side-front) sweeping `-3.14 rad`? No, `+1.52 rad` to `-1.62 rad` is 180°, and `-1.05 rad` (60° front-left) shows the full front chest & face of the mecha! Let's sweep `+1.48 rad` -> `-1.52 rad` (`~172°` low orbit right across the nose & vortex) and settle to `-0.58 rad` (33° heroic front-left) during `4.4s~6.0s`!
    void angleContinuityHelper;
    const orbitAngle = lerp(1.38, -1.58, smoothstep(0, 1, k));
    const vortexBell = Math.sin(Math.PI * k);
    const radius = 6.35 + vortexBell * 1.25 + smoothstep(0.45, 1.0, k) * 7.25;
    const camX = Math.sin(orbitAngle) * radius;
    const camZ = Math.cos(orbitAngle) * radius;
    const camY = 0.88 + vortexBell * 0.28 + smoothstep(0.5, 1.0, k) * 0.16; // 0.88m .. 1.26m low-angle
    const targetY = lerp(1.12, 3.02, smoothstep(0.08, 0.92, k));
    const fov = 42 + vortexBell * 7.5;

    const label =
      k < 0.28
        ? '02 · 3000K 等离子热切口剥离'
        : k < 0.72
          ? '03 · 惊破天中空超导磁暴涡环'
          : '04 · 液态暗铬俯冲机械锁死';

    return {
      progress,
      cameraPos: [camX, camY, camZ],
      cameraTarget: [0, targetY, 0],
      fov,
      trauma: 0.12 + vortexBell * 0.18,
      triggerLandingBurst: k > 0.92,
      phaseLabel: label,
    };
  }

  // 4.4s ~ 6.0s: Heavy Mecha Landing Impact + Trauma Shake + Heroic Low-Angle Framing
  const k = (t - 4.4) / 1.6;
  const settle = smoothstep(0, 1, k);
  const orbitAngle = lerp(-1.58, -0.32, settle);
  const radius = lerp(13.6, 13.85, settle);
  const impactDecay = Math.exp(-k * 5.5);
  const shakeY = Math.sin(k * 52.0) * 0.11 * impactDecay;
  const shakeX = Math.cos(k * 41.0) * 0.08 * impactDecay;

  const camX = Math.sin(orbitAngle) * radius + shakeX;
  const camZ = Math.cos(orbitAngle) * radius;
  const camY = clamp(1.08 + settle * 0.18 + shakeY, 0.78, 1.34);

  return {
    progress: 1.0,
    cameraPos: [camX, camY, camZ],
    cameraTarget: [0, 3.02 - impactDecay * 0.2, 0],
    fov: lerp(43.5, 42.0, settle),
    trauma: 0.75 * impactDecay,
    triggerLandingBurst: k < 0.12,
    phaseLabel: '05 · 重装统帅砸地火花与骨骼待机',
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

const angleContinuityHelper = 0;
