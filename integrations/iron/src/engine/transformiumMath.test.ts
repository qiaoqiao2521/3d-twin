/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SHARD_COUNT,
  SHARD_TEX_HEIGHT,
  SHARD_TEX_WIDTH,
  VORONOI_CLUSTER_COUNT,
  assignVoronoiMechanicalCluster,
  buildTriangleAreaCdf,
  computeChromaticAberration,
  computeCylindricalSpiralSortKey,
  computeVortexCoreIntensity,
  computeWavefrontScalarField,
  createFacetedShardGeometry,
  evaluateDirectorScript,
  sampleCdfIndex,
} from './transformiumMath';

test('48,000 shard GPU DataTexture dimensions match exact count', () => {
  assert.equal(SHARD_COUNT, 48000);
  assert.equal(SHARD_TEX_WIDTH * SHARD_TEX_HEIGHT, 48000);
});

test('14-face asymmetric beveled shard geometry has exact dimensions and 14 distinct planar facet normals', () => {
  const geo = createFacetedShardGeometry();
  assert.equal(geo.index, null, 'Geometry must be non-indexed for razor-sharp hard-edge normals');

  const pos = geo.getAttribute('position');
  const norm = geo.getAttribute('normal');
  assert.ok(pos.count >= 60, 'Expected multi-triangle faceted prismoid');

  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity,
    minZ = Infinity,
    maxZ = -Infinity;

  const uniqueNormals = new Set<string>();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
    minZ = Math.min(minZ, z);
    maxZ = Math.max(maxZ, z);

    const nx = norm.getX(i);
    const ny = norm.getY(i);
    const nz = norm.getZ(i);
    const len = Math.hypot(nx, ny, nz);
    assert.ok(Math.abs(len - 1) < 1e-3, 'Every vertex normal must be unit length');
    uniqueNormals.add(`${nx.toFixed(3)},${ny.toFixed(3)},${nz.toFixed(3)}`);
  }

  const width = maxX - minX;
  const thickness = maxZ - minZ;
  assert.ok(Math.abs(width - 0.055) < 0.004, `Expected ~0.055m width, got ${width}`);
  assert.ok(Math.abs(thickness - 0.012) < 0.001, `Expected 0.012m thickness, got ${thickness}`);
  assert.equal(uniqueNormals.size, 14, `Expected exactly 14 distinct planar facet normals, got ${uniqueNormals.size}`);
});

test('96-cluster spatial bounding-box + surface-normal Voronoi partitioning splits across hard creases and axial bands', () => {
  assert.equal(VORONOI_CLUSTER_COUNT, 96);

  // Adjacent points near the front fender crease with orthogonal normals (+Y hood top vs +X vertical fender)
  // must partition into distinct Voronoi mechanical armor clusters!
  const hoodTop = assignVoronoiMechanicalCluster(0.76, 0.72, 0.82, 0.0, 1.0, 0.0, false);
  const sideFender = assignVoronoiMechanicalCluster(0.78, 0.70, 0.82, 1.0, 0.0, 0.0, false);
  assert.notEqual(
    hoodTop.clusterId,
    sideFender.clusterId,
    'Orthogonal surface normals across a hard crease must split into separate Voronoi mechanical clusters'
  );

  // Mecha axial progression (feet -> waist -> head) maps to ascending cluster bands
  const footCluster = assignVoronoiMechanicalCluster(0.65, 0.06, 0.65, 0, 0, 1, true);
  const chestCluster = assignVoronoiMechanicalCluster(0.65, 0.74, 0.65, 0, 0, 1, true);
  const headCluster = assignVoronoiMechanicalCluster(0.52, 0.95, 0.65, 0, 0, 1, true);
  assert.ok(
    footCluster.clusterId < chestCluster.clusterId &&
      chestCluster.clusterId < headCluster.clusterId,
    `Expected ascending axial cluster IDs (${footCluster.clusterId} < ${chestCluster.clusterId} < ${headCluster.clusterId})`
  );
});

test('area-weighted CDF binary search distributes samples proportionally to triangle area', () => {
  const areas = new Float64Array([1.0, 3.0, 96.0]);
  const { cdf, totalArea } = buildTriangleAreaCdf(areas);
  assert.equal(totalArea, 100.0);

  assert.equal(sampleCdfIndex(cdf, totalArea, 0.005), 0);
  assert.equal(sampleCdfIndex(cdf, totalArea, 0.025), 1);
  assert.equal(sampleCdfIndex(cdf, totalArea, 0.55), 2);
  assert.equal(sampleCdfIndex(cdf, totalArea, 1.0), 2);
});

test('cylindrical spiral sort key stratifies height bands and azimuthal angle monotonically', () => {
  const lowKey = computeCylindricalSpiralSortKey(1, 0.2, 0, 0, 5.8);
  const midKey = computeCylindricalSpiralSortKey(1, 2.9, 0, 0, 5.8);
  const highKey = computeCylindricalSpiralSortKey(1, 5.5, 0, 0, 5.8);
  assert.ok(lowKey < midKey && midKey < highKey);

  const azNeg = computeCylindricalSpiralSortKey(1, 2.9, -1, 0, 5.8);
  const azPos = computeCylindricalSpiralSortKey(1, 2.9, 1, 0, 5.8);
  assert.ok(azNeg < azPos);
});

test('wavefront scalar field, vortex light intensity, and 6s director camera stay in ILM bounds', () => {
  const carTail = computeWavefrontScalarField(0, 0.5, -2.5, 0, 1.2, -2.6, 5.2, false);
  const carMid = computeWavefrontScalarField(0, 0.5, 0.0, 0, 1.2, -2.6, 5.2, false);
  const carNose = computeWavefrontScalarField(0, 0.5, 2.5, 0, 1.2, -2.6, 5.2, false);
  assert.ok(carNose > carMid + 0.25 && carMid > carTail + 0.25);

  const mechaFeet = computeWavefrontScalarField(0, 0.05, 0, 0, 5.8, -0.8, 1.6, true);
  const mechaWaist = computeWavefrontScalarField(0, 2.9, 0, 0, 5.8, -0.8, 1.6, true);
  const mechaHead = computeWavefrontScalarField(0, 5.75, 0, 0, 5.8, -0.8, 1.6, true);
  assert.ok(mechaFeet < mechaWaist - 0.25 && mechaWaist < mechaHead - 0.25);

  assert.ok(Math.abs(computeVortexCoreIntensity(0.0)) < 1e-6);
  assert.ok(Math.abs(computeVortexCoreIntensity(0.5) - 18.0) < 1e-6);
  assert.ok(Math.abs(computeVortexCoreIntensity(1.0)) < 1e-5);

  assert.ok(Math.abs(computeChromaticAberration(0.5) - 0.0045) < 1e-7);

  for (let t = 0; t <= 6.0; t += 0.25) {
    const state = evaluateDirectorScript(t);
    const camY = state.cameraPos[1];
    assert.ok(
      camY >= 0.72 && camY <= 1.4,
      `Camera Y=${camY} at t=${t}s must stay in low-angle heroic band`
    );
    assert.ok(state.progress >= 0 && state.progress <= 1);
  }
  assert.equal(evaluateDirectorScript(0.5).progress, 0.0);
  assert.equal(evaluateDirectorScript(5.2).progress, 1.0);
});
