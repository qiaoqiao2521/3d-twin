import assert from 'node:assert/strict';
import {test} from 'node:test';
import {getCharacterBlueprints} from './forgeAssembly514';

/**
 * Jurassic silhouette subtraction.
 *
 * The grey model of the velociraptor and the allosaurus showed the same
 * defect on both: every segment of a limb and every ring of a trunk carried
 * an even row of identical pads, so the body read as a ribbed hose instead of
 * a load-bearing structure. The fix is subtractive geometry, not more decals:
 * named masses (a load-bearing plate, a pivot boss, a counterweight, a
 * dorsal ridge) over one merged band.
 *
 * These assertions lock that design intent, so a later pass cannot quietly
 * put the equal-weight ring back.
 */

type Vec = readonly number[];

const radialDistance = (a: Vec, b: Vec) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const raptorSlot = (name: string) => {
  const i = Number(name.slice(name.lastIndexOf('_') + 1));
  const j = Math.floor(i / 2);
  return { frame: Math.min(23, Math.floor(j / 12)), slot: j % 12 };
};

const alloSlot = (name: string) => {
  const i = Number(name.slice(name.lastIndexOf('_') + 1));
  return { frame: Math.floor(i / 20), column: i % 20 };
};

test('The velociraptor leg is four named masses over one merged band, not an even ring', () => {
  const bp = getCharacterBlueprints('j_velociraptor');
  const legs = bp.filter(p => /^(RaptorSpringThigh_|ShinGreaveGuard_Raptor_)/.test(p.name));
  assert.ok(legs.length > 0, 'the raptor must keep its leg parts');

  const frames = new Map<number, { core: Vec; pads: { slot: number; pos: Vec; scale: Vec }[] }>();
  for (const p of legs) {
    const { frame, slot } = raptorSlot(p.name);
    if (frame === 23) continue; // the load toes are the exclusive foot silhouette
    const entry = frames.get(frame) ?? { core: p.truckPos, pads: [] };
    if (slot === 0) entry.core = p.truckPos;
    else entry.pads.push({ slot, pos: p.truckPos, scale: p.baseScale });
    frames.set(frame, entry);
  }

  const mid = frames.get(11);
  assert.ok(mid, 'the leg must have a middle segment');

  // The old layout gave all eleven outer pads one scale and one radius.
  const scales = new Set(mid.pads.map(p => p.scale.join(',')));
  assert.ok(scales.size >= 4, `one segment must carry at least four named masses, got ${scales.size}`);

  const radii = mid.pads.map(p => radialDistance(p.pos, mid.core));
  const distinct = new Set(radii.map(r => r.toFixed(3)));
  assert.ok(
    distinct.size >= 4,
    `one segment must push its masses to distinct radii, got ${[...distinct].join('/')}`
  );
  const spread = Math.max(...radii) - Math.min(...radii);
  assert.ok(spread >= 0.09, `the named masses must stand clear of the merged band, got ${spread.toFixed(3)}`);

  // The merged band is long enough to overlap several segments, which is what
  // removes the repeated transverse ribbing.
  const band = mid.pads.find(p => p.slot === 2)!;
  assert.ok(band.scale[2] >= 0.45, `the merged band must be long, got ${band.scale[2]}`);

  // The load-bearing front plate is the biggest element of the segment.
  const front = mid.pads.find(p => p.slot === 1)!;
  assert.ok(front.scale[0] > band.scale[0] * 1.2, 'the front plate must out-scale the merged band');

  // The foot is untouched: the exclusive digitigrade silhouette stays.
  const toes = bp.filter(p => /^ShinGreaveGuard_Raptor_(55[2-9]|56\d|57\d)$/.test(p.name));
  assert.ok(toes.length > 0 && toes.every(p => p.geoKind === 'raptorToeSole' || p.geoKind === 'armorRivetBolt' || p.geoKind === 'raptorSocketPlate'));
});

test('The allosaurus trunk is a dorsal spine over flanks and a tucked keel', () => {
  const bp = getCharacterBlueprints('j_allosaurus');
  const trunk = bp.filter(p => /^AlloBerserkerExhaust_|^AlloMuscularAbdomen_/.test(p.name));
  assert.ok(trunk.length > 0, 'the allosaurus must keep its trunk parts');

  const frames = new Map<number, { core: Vec; pads: { column: number; pos: Vec; scale: Vec }[] }>();
  for (const p of trunk) {
    const { frame, column } = alloSlot(p.name);
    const entry = frames.get(frame) ?? { core: p.truckPos, pads: [] };
    if (column === 0) entry.core = p.truckPos;
    else entry.pads.push({ column, pos: p.truckPos, scale: p.baseScale });
    frames.set(frame, entry);
  }

  const mid = frames.get(10);
  assert.ok(mid, 'the trunk must have a middle ring');

  const dorsal = mid.pads.filter(p => p.column >= 4 && p.column <= 8);
  const flank = mid.pads.filter(p => p.column <= 3 || p.column >= 16);
  const keel = mid.pads.filter(p => p.column >= 9 && p.column <= 15);
  assert.ok(dorsal.length > 0 && flank.length > 0 && keel.length > 0);

  const dorsalRadius = Math.max(...dorsal.map(p => radialDistance(p.pos, mid.core)));
  const keelRadius = Math.max(...keel.map(p => radialDistance(p.pos, mid.core)));
  assert.ok(
    dorsalRadius > keelRadius + 0.05,
    `the dorsal spine must stand proud of the ventral keel, got ${dorsalRadius.toFixed(3)} vs ${keelRadius.toFixed(3)}`
  );

  // The dorsal band is the load-bearing surface, so it is also the largest.
  const dorsalScale = Math.max(...dorsal.map(p => p.scale[0]));
  const keelScale = Math.max(...keel.map(p => p.scale[0]));
  assert.ok(dorsalScale > keelScale, 'the dorsal spine must out-scale the ventral keel');

  // The columns are long enough to merge into continuous surfaces.
  assert.ok(
    mid.pads.every(p => p.scale[2] >= 0.6),
    'every trunk column must be long enough to merge its ring'
  );
});

test('Both subtractions keep the conserved part count and the museum scale floor', () => {
  for (const id of ['j_velociraptor', 'j_allosaurus'] as const) {
    const bp = getCharacterBlueprints(id);
    assert.equal(bp.length, 2480, `${id} must keep its 2,480 conserved parts`);
    for (const p of bp) {
      const min = Math.min(p.baseScale[0], p.baseScale[1], p.baseScale[2]);
      assert.ok(Number.isFinite(min) && min >= 0.22, `${id} ${p.name} baseScale ${min} < 0.22`);
    }
  }
});
