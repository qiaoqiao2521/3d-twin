import * as THREE from 'three';
import type { NativePaleoSpeciesId } from './fieldRecords';

type Detail = 'near' | 'herd';
type Surface = 'skin' | 'keratin' | 'tooth' | 'iris' | 'feather' | 'contourFeather';
interface Pixels {
  size: number;
  color: Uint8Array;
  normal?: Uint8Array;
  roughness?: Uint8Array;
  repeat: number;
}
export interface NativeSurfaceMaps {
  map: THREE.DataTexture;
  normalMap: THREE.DataTexture | null;
  roughnessMap: THREE.DataTexture | null;
}

// Cache immutable CPU pixels, never GPU texture objects. A material owner can
// dispose its textures without invalidating another animal or a later LOD.
// The bounded catalogue has three species, two textured tiers and six uses.
const pixels = new Map<string, Pixels>();
interface NoiseGrid { cells: number; values: Float64Array }
interface CellGrid { cells: number; x: Float64Array; y: Float64Array; pigment: Float64Array }
const noiseGrids = new Map<string, NoiseGrid>(), cellGrids = new Map<string, CellGrid>();
const tau = Math.PI * 2;
const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const smooth = (a: number, b: number, v: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const hash = (x: number, y: number, seed = 0) => {
  let h = Math.imul(x ^ seed, 374761393) ^ Math.imul(y + seed, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
};
function noiseGrid(cells: number, seed: number): NoiseGrid {
  const key = `${cells}:${seed}`;
  let grid = noiseGrids.get(key);
  if (!grid) {
    const values = new Float64Array(cells * cells);
    for (let y = 0; y < cells; y++) for (let x = 0; x < cells; x++) values[y * cells + x] = hash(x, y, seed);
    grid = { cells, values }; noiseGrids.set(key, grid);
  }
  return grid;
}
function noise(u: number, v: number, grid: NoiseGrid) {
  const { cells, values } = grid;
  const x = u * cells, y = v * cells, ix = Math.floor(x), iy = Math.floor(y);
  const tx = smooth(0, 1, x - ix), ty = smooth(0, 1, y - iy);
  const nx = (ix + 1) % cells, ny = (iy + 1) % cells;
  const a = values[iy * cells + ix], b = values[iy * cells + nx], c = values[ny * cells + ix], d = values[ny * cells + nx];
  return (a + (b - a) * tx) * (1 - ty) + (c + (d - c) * tx) * ty;
}
function cellGrid(cells: number, seed: number): CellGrid {
  const key = `${cells}:${seed}`;
  let grid = cellGrids.get(key);
  if (!grid) {
    grid = { cells, x: new Float64Array(cells * cells), y: new Float64Array(cells * cells), pigment: new Float64Array(cells * cells) };
    for (let y = 0; y < cells; y++) for (let x = 0; x < cells; x++) {
      const i = y * cells + x;
      grid.x[i] = .5 + (hash(x, y, seed) - .5) * .64;
      grid.y[i] = .5 + (hash(x + 31, y + 19, seed) - .5) * .64;
      grid.pigment[i] = hash(x + 7, y + 43, seed);
    }
    cellGrids.set(key, grid);
  }
  return grid;
}
function scaleRelief(u: number, v: number, grid: CellGrid) {
  const { cells } = grid;
  const px = u * cells, py = v * cells, ix = Math.floor(px), iy = Math.floor(py);
  let first = 100, second = 100, pigment = .5;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const x = ix + dx, y = iy + dy, wx = (x + cells) % cells, wy = (y + cells) % cells;
    const cell = wy * cells + wx, sx = px - x - grid.x[cell], sy = py - y - grid.y[cell];
    const distance = sx * sx + sy * sy;
    if (distance < first) { second = first; first = distance; pigment = grid.pigment[cell]; }
    else if (distance < second) second = distance;
  }
  first = Math.sqrt(first); second = Math.sqrt(second);
  return { relief: smooth(.012, .18, second - first) * (1 - first * .12), pigment };
}
const srgbByte = (linear: number) => Math.round(clamp(linear <= .0031308 ? linear * 12.92 : 1.055 * Math.pow(Math.max(0, linear), 1 / 2.4) - .055) * 255);
const writeColor = (array: Uint8Array, at: number, r: number, g = r, b = r) => {
  array[at] = srgbByte(r); array[at + 1] = srgbByte(g); array[at + 2] = srgbByte(b); array[at + 3] = 255;
};
const writeGray = (array: Uint8Array, at: number, value: number) => { array[at] = array[at + 1] = array[at + 2] = value; array[at + 3] = 255; };
function normalPixels(height: Float32Array, size: number, width: number, length = width) {
  const normal = new Uint8Array(size * size * 4);
  const dx = width / size * 2, dy = length / size * 2;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const nx = (height[y * size + (x + size - 1) % size] - height[y * size + (x + 1) % size]) / dx;
    const ny = (height[((y + size - 1) % size) * size + x] - height[((y + 1) % size) * size + x]) / dy;
    const length = Math.sqrt(nx * nx + ny * ny + 1), at = (y * size + x) * 4;
    normal[at] = Math.round((nx / length + 1) * 127.5); normal[at + 1] = Math.round((ny / length + 1) * 127.5);
    normal[at + 2] = Math.round((1 / length + 1) * 127.5); normal[at + 3] = 255;
  }
  return normal;
}

function skinPixels(species: NativePaleoSpeciesId, detail: Detail): Pixels {
  const size = detail === 'near' ? 512 : 256, period = species === 'edmontosaurus' ? .192 : .128;
  const seed = species === 'edmontosaurus' ? 17 : species === 'albertosaurus' ? 43 : 71;
  const scales = cellGrid(64, seed), broadNoise = noiseGrid(4, seed + 1), grainNoise = noiseGrid(32, seed + 2);
  const foldNoise = noiseGrid(8, seed + 3), secondaryNoise = noiseGrid(8, seed + 4);
  const height = new Float32Array(size * size), color = new Uint8Array(size * size * 4), roughness = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size, i = y * size + x, at = i * 4;
    // 64 cells over 4 times the original metre-UV period still means 3 mm
    // Edmontosaurus and 2 mm Albertosaurus scales, not enlarged armour plates.
    const scale = scaleRelief(u, v, scales);
    const broad = noise(u, v, broadNoise), grain = noise(u, v, grainNoise);
    const foldMask = smooth(.30, .73, noise(u, v, foldNoise));
    const secondaryMask = smooth(.57, .84, noise(u, v, secondaryNoise));
    const fold = Math.sin(tau * (u * 4 + Math.sin(tau * v * 2) * .12 + broad * .65));
    const secondary = Math.sin(tau * (u * 3 + v + broad * .5));
    // Fine relief and shallow, sparse 2–5 cm folds coexist. Their authored
    // amplitudes and colour variation are art direction, not fossil measures.
    height[i] = scale.relief * (species === 'edmontosaurus' ? .00014 : .00011)
      - Math.exp(-fold * fold * 16) * (species === 'struthiomimus' ? .00025 : .00055) * foldMask
      - Math.exp(-secondary * secondary * 25) * (species === 'struthiomimus' ? .00005 : .00008) * secondaryMask
      + (grain - .5) * .000025;
    const tint = .70 + broad * .08 + scale.relief * .14 + scale.pigment * .055;
    const warmth = (grain - .5) * .022;
    writeColor(color, at, tint + warmth, tint, tint - warmth * .8);
    const r = Math.round(clamp(.83 + grain * .08 - scale.relief * .08 + (1 - broad) * .04) * 255);
    writeGray(roughness, at, r);
  }
  return { size, color, normal: normalPixels(height, size, period), roughness, repeat: .25 };
}

function keratinPixels(detail: Detail, tooth: boolean): Pixels {
  const size = detail === 'near' ? tooth ? 128 : 256 : tooth ? 64 : 128;
  const color = new Uint8Array(size * size * 4), roughness = new Uint8Array(size * size * 4), height = new Float32Array(size * size);
  const grainNoise = noiseGrid(32, 121), broadNoise = noiseGrid(4, 132);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size, i = y * size + x, at = i * 4;
    const grain = noise(u, v, grainNoise), broad = noise(u, v, broadNoise);
    const lengthwise = .5 + .5 * Math.sin(tau * ((tooth ? u : v) * (tooth ? 21 : 37) + Math.sin(tau * u * 3) * .11));
    const growth = .5 + .5 * Math.sin(tau * (u * 6 + Math.sin(tau * v * 2) * .07));
    height[i] = (lengthwise * .00004 + growth * .000025 + grain * .000015) * (tooth ? .3 : 1);
    const shade = tooth ? .86 + broad * .10 + lengthwise * .025 : .67 + broad * .16 + lengthwise * .07 + growth * .045;
    writeColor(color, at, shade, shade * (tooth ? .99 : .98), shade * (tooth ? .95 : .91));
    const r = Math.round((tooth ? .36 + grain * .16 : .52 + broad * .18 + (1 - lengthwise) * .10) * 255);
    writeGray(roughness, at, r);
  }
  return { size, color, normal: normalPixels(height, size, tooth ? .025 : .06), roughness, repeat: tooth ? 1 : .5 };
}

function irisPixels(species: NativePaleoSpeciesId, detail: Detail): Pixels {
  const size = detail === 'near' ? 256 : 128, color = new Uint8Array(size * size * 4);
  const pigment = new THREE.Color(species === 'edmontosaurus' ? 0x726c44 : species === 'struthiomimus' ? 0x775c43 : 0x8a7045);
  const dark = new THREE.Color(0x111914), pupil = new THREE.Color(0x030604);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const dx = (x + .5) / size * 2 - 1, dy = (y + .5) / size * 2 - 1, radius = Math.hypot(dx, dy), angle = Math.atan2(dy, dx);
    const spokes = .5 + .5 * Math.sin(angle * 71 + Math.sin(radius * 23) * 1.8 + Math.sin(angle * 13) * 2);
    const fine = .5 + .5 * Math.sin(angle * 137 - radius * 17), edge = smooth(.64, .92, radius);
    const shade = .57 + spokes * .32 + fine * .15 + Math.exp(-Math.pow((radius - .41) * 16, 2)) * .16;
    const visibleIris = smooth(.48, .52, radius), pigmentWeight = shade * (1 - edge) * visibleIris;
    const rimWeight = edge * visibleIris, pupilWeight = 1 - visibleIris;
    writeColor(color, (y * size + x) * 4, pigment.r * pigmentWeight + dark.r * rimWeight + pupil.r * pupilWeight,
      pigment.g * pigmentWeight + dark.g * rimWeight + pupil.g * pupilWeight,
      pigment.b * pigmentWeight + dark.b * rimWeight + pupil.b * pupilWeight);
  }
  return { size, color, repeat: 1 };
}

function featherPixels(detail: Detail, contour: boolean): Pixels {
  const size = detail === 'near' ? 256 : 128, color = new Uint8Array(size * size * 4), roughness = new Uint8Array(size * size * 4), height = new Float32Array(size * size);
  const grainNoise = noiseGrid(32, 91), broadNoise = noiseGrid(4, 101);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const u = x / size, v = y / size, i = y * size + x, at = i * 4;
    const grain = noise(u, v, grainNoise), broad = noise(u, v, broadNoise);
    const shaft = contour ? 0 : Math.exp(-Math.pow((u - .5) * 80, 2));
    const fibres = .5 + .5 * Math.sin(tau * (u * (contour ? 37 : 24) + Math.sin(tau * v * 3) * .10 + (contour ? 0 : Math.abs(u - .5) * v * 8)));
    height[i] = fibres * (contour ? .000035 : .00006) + grain * .000015 + shaft * .00012;
    const shade = .84 + fibres * .06 + broad * .075 + shaft * .025;
    writeColor(color, at, shade, shade * .992, shade * .978);
    const r = Math.round((contour ? .82 + (1 - fibres) * .08 : .74 + (1 - fibres) * .13) * 255);
    writeGray(roughness, at, r);
  }
  return { size, color, normal: normalPixels(height, size, contour ? .128 : .045, contour ? .128 : .22), roughness, repeat: contour ? .25 : 1 };
}

/** Reproducible, exportable PBR maps. No shader patch, image request or canvas. */
export function createNativeSurfaceMaps(species: NativePaleoSpeciesId, detail: Detail, surface: Surface): NativeSurfaceMaps {
  const key = `${species}:${detail}:${surface}`;
  let data = pixels.get(key);
  if (!data) {
    data = surface === 'skin' ? skinPixels(species, detail) : surface === 'iris' ? irisPixels(species, detail)
      : surface === 'feather' || surface === 'contourFeather' ? featherPixels(detail, surface === 'contourFeather') : keratinPixels(detail, surface === 'tooth');
    pixels.set(key, data);
  }
  const texture = (bytes: Uint8Array, channel: string, color: boolean) => {
    const t = new THREE.DataTexture(bytes, data!.size, data!.size, THREE.RGBAFormat);
    t.name = `${species}:${surface}:${channel}:${detail}`;
    t.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = surface === 'iris' ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
    t.repeat.setScalar(data!.repeat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true; t.anisotropy = detail === 'near' ? 4 : 2; t.needsUpdate = true;
    return t;
  };
  return { map: texture(data.color, 'colour', true), normalMap: data.normal ? texture(data.normal, 'normal', false) : null,
    roughnessMap: data.roughness ? texture(data.roughness, 'roughness', false) : null };
}
