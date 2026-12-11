import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { curvedTaper, loftGeometry, tintGeometry, type Section } from './geometry';
import { PALETTES, type PaleoMaterials } from './materials';
import type { PaleoSpeciesId } from './species';
import { isNativePaleoSpeciesId } from './fieldRecords';

export interface NativeProfile {
  hip: number; width: number; depth: number; torso: number; neck: number; rise: number;
  skull: number; skullWidth: number; skullHeight: number; tail: number; legWidth: number; arms: number;
}
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
export const isIslandSpecies = (id: PaleoSpeciesId) => isNativePaleoSpeciesId(id);

/** Shallow anatomical folds live in the continuous skin, not separate rings.
 * The locations and full living soft tissue are authored interpretations. */
export function sculptNativeMantle(geometry: THREE.BufferGeometry, species: PaleoSpeciesId, p: NativeProfile, radial: number) {
  if (species !== 'edmontosaurus' && species !== 'albertosaurus') return;
  const positions = geometry.getAttribute('position'), normals = geometry.getAttribute('normal');
  const shoulder = p.torso * .46;
  for (let i = 0; i < positions.count; i++) {
    const z = positions.getZ(i), y = positions.getY(i) - p.hip;
    const side = THREE.MathUtils.smoothstep(Math.abs(normals.getX(i)), .35, .94);
    const underarm = Math.exp(-Math.pow((z - shoulder * .72) / (.22 + p.width * .2), 2));
    const flank = Math.exp(-Math.pow((z + p.torso * .12) / .65, 2));
    const fold = Math.sin(z * 21 + y * 3.2) * underarm + Math.sin(z * 13 - y * 2.6) * flank * .37;
    const depth = (species === 'edmontosaurus' ? .015 : .008) * side * fold;
    positions.setXYZ(i, positions.getX(i) + normals.getX(i) * depth, positions.getY(i) + normals.getY(i) * depth, z + normals.getZ(i) * depth);
  }
  geometry.computeVertexNormals();
  const stride = radial + 1, rings = Math.floor(positions.count / stride);
  for (let i = 0; i < rings; i++) {
    const a = i * stride, b = a + radial;
    const n = new THREE.Vector3().fromBufferAttribute(normals, a).add(new THREE.Vector3().fromBufferAttribute(normals, b)).normalize();
    normals.setXYZ(a, n.x, n.y, n.z); normals.setXYZ(b, n.x, n.y, n.z);
  }
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
}

function mesh(parent: THREE.Object3D, g: THREE.BufferGeometry, material: THREE.Material, name: string) {
  const m = new THREE.Mesh(g, material); m.name = name; m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
function combined(parent: THREE.Object3D, parts: THREE.BufferGeometry[], material: THREE.Material, name: string) {
  if (!parts.length) return;
  const geometry = mergeGeometries(parts, false);
  parts.forEach(g => g.dispose());
  if (!geometry) throw new Error(`Could not combine ${name}`);
  return mesh(parent, geometry, material, name);
}
function ellipsoid(center: THREE.Vector3, radii: THREE.Vector3, color?: THREE.Color, segments = 16) {
  const g = new THREE.SphereGeometry(1, segments, Math.max(8, segments / 2));
  g.scale(radii.x, radii.y, radii.z); g.translate(center.x, center.y, center.z);
  return color ? tintGeometry(g, color) : g;
}

/** Keep the orbital relief in the skull surface. A separate thick brow tube
 * reads as an attached eyebrow, even when its dimensions are plausible. */
export function sculptNativeSkull(geometry: THREE.BufferGeometry, species: PaleoSpeciesId, p: NativeProfile) {
  if (species !== 'albertosaurus') return;
  const positions = geometry.getAttribute('position'), normals = geometry.getAttribute('normal');
  for (let i = 0; i < positions.count; i++) {
    const z = positions.getZ(i) / p.skull, y = positions.getY(i) / p.skullHeight;
    const crestY = .67 - (z - .22) * .6;
    const relief = Math.exp(-Math.pow((z - .25) / .14, 2) - Math.pow((y - crestY) / .14, 2));
    const side = THREE.MathUtils.smoothstep(Math.abs(normals.getX(i)), .4, .9);
    positions.setX(i, positions.getX(i) + Math.sign(positions.getX(i)) * p.skullHeight * .045 * relief * side);
  }
  geometry.userData.integratedSupraorbitalRelief = true;
  geometry.userData.evidenceSourceIds = ['currie-2003-tyrannosaur-skulls'];
  geometry.computeVertexNormals(); geometry.computeBoundingBox(); geometry.computeBoundingSphere();
}

function surfaceSampler(geometry: THREE.BufferGeometry) {
  // Project the existing triangles into small Y/Z buckets. Hundreds of local
  // attachment samples need not ray-test every triangle of the whole animal.
  geometry.computeBoundingBox();
  const bounds = geometry.boundingBox!, size = bounds.getSize(new THREE.Vector3()), cells = 32;
  const bucket = (y: number, z: number) => [
    THREE.MathUtils.clamp(Math.floor((y - bounds.min.y) / Math.max(size.y, .001) * cells), 0, cells - 1),
    THREE.MathUtils.clamp(Math.floor((z - bounds.min.z) / Math.max(size.z, .001) * cells), 0, cells - 1),
  ];
  const positions = geometry.getAttribute('position'), normals = geometry.getAttribute('normal');
  const colours = geometry.getAttribute('color'), uvs = geometry.getAttribute('uv'), index = geometry.index;
  const buckets: number[][] = Array.from({ length: cells * cells }, () => []), triangles: number[][] = [];
  for (let triangle = 0; triangle < (index?.count ?? positions.count); triangle += 3) {
    const ids = [0, 1, 2].map(k => index ? index.getX(triangle + k) : triangle + k);
    const ys = ids.map(i => positions.getY(i)), zs = ids.map(i => positions.getZ(i));
    const [y0, z0] = bucket(Math.min(...ys), Math.min(...zs)), [y1, z1] = bucket(Math.max(...ys), Math.max(...zs));
    const id = triangles.length; triangles.push(ids);
    for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) buckets[y * cells + z].push(id);
  }
  return (side: number, y: number, z: number) => {
    if (y < bounds.min.y || y > bounds.max.y || z < bounds.min.z || z > bounds.max.z) return undefined;
    const [by, bz] = bucket(y, z);
    let selected: number[] | undefined, weights: number[] = [], outer = -Infinity;
    for (const triangle of buckets[by * cells + bz]) {
      const ids = triangles[triangle], [a, b, c] = ids;
      const ay = positions.getY(a), az = positions.getZ(a), by = positions.getY(b), bz = positions.getZ(b), cy = positions.getY(c), cz = positions.getZ(c);
      const determinant = (bz - cz) * (ay - cy) + (cy - by) * (az - cz);
      if (Math.abs(determinant) < 1e-12) continue;
      const wa = ((bz - cz) * (y - cy) + (cy - by) * (z - cz)) / determinant;
      const wb = ((cz - az) * (y - cy) + (ay - cy) * (z - cz)) / determinant, wc = 1 - wa - wb;
      if (wa < -1e-7 || wb < -1e-7 || wc < -1e-7) continue;
      const x = positions.getX(a) * wa + positions.getX(b) * wb + positions.getX(c) * wc;
      if (x * side > outer) { outer = x * side; selected = ids; weights = [wa, wb, wc]; }
    }
    if (!selected) return undefined;
    const normal = new THREE.Vector3(), color = new THREE.Color(0, 0, 0), uv = new THREE.Vector2();
    for (let i = 0; i < 3; i++) {
      const w = weights[i], id = selected[i];
      normal.addScaledVector(new THREE.Vector3().fromBufferAttribute(normals, id), w);
      color.r += colours.getX(id) * w; color.g += colours.getY(id) * w; color.b += colours.getZ(id) * w;
      uv.x += uvs.getX(id) * w; uv.y += uvs.getY(id) * w;
    }
    return { point: v(outer * side, y, z), normal: normal.normalize(), color, uv };
  };
}

/** Blend only the local overlap of two existing skin meshes. The host retains
 * its bones and topology; matching normals and pigment soften the visible
 * emergence of a thigh/shoulder or nape instead of adding another collar. */
export function blendNativeAttachment(geometry: THREE.BufferGeometry, mantle: THREE.BufferGeometry,
  offset: THREE.Vector3, width: number, weightAt: (point: THREE.Vector3) => number) {
  const sample = surfaceSampler(mantle), positions = geometry.getAttribute('position'), normals = geometry.getAttribute('normal');
  const colours = geometry.getAttribute('color');
  for (let i = 0; i < positions.count; i++) {
    const local = new THREE.Vector3().fromBufferAttribute(positions, i), region = weightAt(local);
    if (region <= 0) continue;
    const point = local.clone().add(offset), side = Math.sign(point.x);
    const surface = sample(side, point.y, point.z);
    if (!surface) continue;
    const gap = (point.x - surface.point.x) * side;
    const blend = region * (1 - THREE.MathUtils.smoothstep(Math.max(0, gap), 0, width));
    if (blend <= 0) continue;
    const normal = new THREE.Vector3().fromBufferAttribute(normals, i).lerp(surface.normal, blend).normalize();
    normals.setXYZ(i, normal.x, normal.y, normal.z);
    colours.setXYZ(i, THREE.MathUtils.lerp(colours.getX(i), surface.color.r, blend), THREE.MathUtils.lerp(colours.getY(i), surface.color.g, blend), THREE.MathUtils.lerp(colours.getZ(i), surface.color.b, blend));
    // A very shallow smooth union removes the intersection crease; no joint
    // anchor, end plane, digit or overall calibration changes.
    const lift = width * .075 * Math.exp(-Math.pow(gap / (width * .4), 2)) * region;
    positions.setX(i, local.x + side * lift);
  }
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
}

/** An almond-shaped wet surface sits in a broad, almost flush fold of skin.
 * Both the outer eyelid and its colour/UV/normal come from the actual skull;
 * there is no spherical socket, tube rim or separate protruding pupil. */
function embeddedEye(skull: THREE.Mesh, side: number, center: THREE.Vector3, size: number, near: boolean) {
  const sample = surfaceSampler(skull.geometry);
  const segments = near ? 32 : 20, eyeRings = near ? 5 : 3, lidRings = near ? 4 : 2;
  const aperture = (a: number) => {
    const sine = Math.sin(a);
    return new THREE.Vector2(sine * Math.abs(sine) * size * (sine > 0 ? .47 : .56), Math.cos(a) * size * 1.05);
  };
  const make = (lid: boolean) => {
    const positions: number[] = [], uv: number[] = [], colors: number[] = [], indices: number[] = [], boundaryNormals: THREE.Vector3[] = [];
    const rings = lid ? lidRings : eyeRings;
    for (let row = 0; row <= rings; row++) {
      const t = row / rings;
      for (let i = 0; i <= segments; i++) {
        const a = i / segments * Math.PI * 2, opening = aperture(a);
        const y = center.y + opening.x * (lid ? 1 + t * .72 : t);
        const z = center.z + opening.y * (lid ? 1 + t * .43 : t);
        const surface = sample(side, y, z);
        if (!surface) throw new Error('Native eye lies outside its skull surface');
        const lift = lid
          ? size * (.045 + .075 * Math.max(0, Math.sin(a))) * Math.pow(1 - t, 2) + size * .004
          : size * (.055 * (1 - t * t) + .009);
        const point = surface.point.clone().addScaledVector(surface.normal, lift);
        positions.push(point.x, point.y, point.z);
        if (lid) {
          uv.push(surface.uv.x, surface.uv.y);
          const shade = surface.color.clone().multiplyScalar(1 - .35 * Math.pow(1 - t, 2));
          colors.push(shade.r, shade.g, shade.b); boundaryNormals.push(surface.normal);
        } else {
          uv.push(.5 + (z - center.z) / (size * 2.28), .5 + (y - center.y) / (size * 1.8));
        }
        if (row < rings && i < segments) {
          const k = row * (segments + 1) + i, next = k + segments + 1;
          if (side > 0) indices.push(k, k + 1, next, k + 1, next + 1, next);
          else indices.push(k, next, k + 1, k + 1, next, next + 1);
        }
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geometry.setIndex(indices); geometry.computeVertexNormals();
    if (lid) {
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      const normal = geometry.getAttribute('normal');
      for (let i = 0; i < normal.count; i++) {
        const t = Math.floor(i / (segments + 1)) / rings;
        const n = new THREE.Vector3().fromBufferAttribute(normal, i).lerp(boundaryNormals[i], t * t).normalize();
        normal.setXYZ(i, n.x, n.y, n.z);
      }
    }
    geometry.computeBoundingBox(); geometry.computeBoundingSphere();
    return geometry;
  };
  return { cornea: make(false), lid: make(true) };
}

/** Separate skull envelopes retain the diagnostic snout and orbit proportions.
 * These are authored reconstructions, not digitised fossil surfaces. */
export function nativeSkullSections(species: PaleoSpeciesId, p: NativeProfile): Section[] | undefined {
  const section = (z: number, y: number, width: number, top: number, bottom: number, roundness = 1): Section => ({
    z: z * p.skull, y: y * p.skullHeight, rx: width * p.skullWidth,
    top: top * p.skullHeight, bottom: bottom * p.skullHeight, roundness,
  });
  if (species === 'edmontosaurus') return [
    section(-.31, .04, .19, .30, .30), section(-.14, .06, .73, .85, .56), section(.04, .13, .98, 1.08, .59),
    section(.22, .12, .93, 1, .6), section(.43, .02, .69, .66, .42),
    section(.64, -.07, .62, .36, .25), section(.81, -.12, .86, .22, .19),
    section(.97, -.15, 1.02, .14, .16), section(1.045, -.19, .82, .07, .10),
  ];
  if (species === 'albertosaurus') return [
    section(-.30, 0, .25, .43, .32), section(-.12, 0, .74, .80, .54), section(.08, .04, 1.03, .92, .59, .85),
    section(.27, .025, .96, .93, .52, .8), section(.48, -.025, .76, .77, .45, .85),
    section(.72, -.045, .66, .65, .37, .8), section(.94, -.08, .54, .48, .31, .8),
    section(1.025, -.105, .35, .34, .22, .8),
    // Close the formerly flat muzzle face over the same endpoint as the
    // mandible (its local 1.01 plus the existing 0.05 joint offset). Only this
    // short terminal surface changes; the head and jaw pivots stay fixed.
    section(1.045, -.16, .28, .24, .16),
    section(1.058, -.21, .115, .10, .07),
    section(1.06, -.24, .015, .015, .015),
  ];
  if (species === 'struthiomimus') return [
    section(-.29, .1, .16, .32, .30), section(-.12, .12, .65, .90, .60), section(.07, .2, 1.03, 1.19, .78),
    section(.27, .16, 1.01, 1.08, .69), section(.48, -.02, .69, .61, .39),
    section(.73, -.10, .46, .34, .23), section(.94, -.13, .3, .18, .14),
    section(1.025, -.15, .13, .08, .08),
  ];
}

export function nativeJawSections(species: PaleoSpeciesId, p: NativeProfile): Section[] | undefined {
  if (!isIslandSpecies(species)) return;
  const hadro = species === 'edmontosaurus', bird = species === 'struthiomimus';
  return [
    { z: -.12 * p.skull, y: p.skullHeight * .02, rx: p.skullWidth * .35, top: p.skullHeight * .14, bottom: p.skullHeight * .28 },
    { z: .01 * p.skull, y: 0, rx: p.skullWidth * .79, top: p.skullHeight * .12, bottom: p.skullHeight * (bird ? .31 : .44) },
    { z: .23 * p.skull, y: -.02 * p.skullHeight, rx: p.skullWidth * .79, top: p.skullHeight * .16, bottom: p.skullHeight * .43 },
    { z: .48 * p.skull, y: .03 * p.skullHeight, rx: p.skullWidth * .58, top: p.skullHeight * .12, bottom: p.skullHeight * .26 },
    { z: .78 * p.skull, y: .11 * p.skullHeight, rx: p.skullWidth * (hadro ? .79 : bird ? .37 : .53), top: p.skullHeight * .09, bottom: p.skullHeight * .2 },
    { z: (species === 'albertosaurus' ? .975 : 1.01) * p.skull, y: .14 * p.skullHeight, rx: p.skullWidth * (hadro ? .84 : bird ? .14 : .31), top: p.skullHeight * .065, bottom: p.skullHeight * .1 },
    ...(species === 'albertosaurus' ? [
      { z: .998 * p.skull, y: .14 * p.skullHeight, rx: p.skullWidth * .22, top: p.skullHeight * .046, bottom: p.skullHeight * .07 },
      { z: 1.01 * p.skull, y: .14 * p.skullHeight, rx: p.skullWidth * .015, top: p.skullHeight * .015, bottom: p.skullHeight * .015 },
    ] : []),
  ];
}

export function addNativeFace(species: PaleoSpeciesId, p: NativeProfile, head: THREE.Group, jaw: THREE.Group,
  materials: PaleoMaterials, skin: THREE.Material, near: boolean, far = false) {
  const hadro = species === 'edmontosaurus', bird = species === 'struthiomimus';
  const eyeSize = p.skullHeight * (bird ? .18 : hadro ? .115 : .11);
  const skinParts: THREE.BufferGeometry[] = [], darkParts: THREE.BufferGeometry[] = [];
  const skull = head.getObjectByName('soft-tissue-skull') as THREE.Mesh;
  const sample = surfaceSampler(skull.geometry);
  if (species === 'albertosaurus') skull.userData = { ...skull.userData, evidenceSourceIds: ['currie-2003-tyrannosaur-skulls'], integratedSupraorbitalRelief: true };
  for (const side of far ? [] : [-1, 1]) {
    const center = v(side * p.skullWidth * (bird ? .94 : .91), p.skullHeight * .43, p.skull * .19);
    const eye = embeddedEye(skull, side, center, eyeSize, near);
    skinParts.push(eye.lid);
    const cornea = mesh(head, eye.cornea, materials.eye, 'cornea');
    cornea.userData = { interpretation: 'iris colour and exact eye soft tissue are artistic', uvProjection: 'side-radial', embedded: true };
    const noseZ = hadro ? .68 : bird ? .64 : .8;
    const noseWidth = hadro ? .65 : bird ? .44 : .55;
    const nose = v(side * p.skullWidth * noseWidth, p.skullHeight * (hadro ? .035 : .18), p.skull * noseZ);
    const noseSize = p.skullHeight * (bird ? .073 : .06);
    const noseSurface = sample(side, nose.y, nose.z);
    if (noseSurface) nose.copy(noseSurface.point).add(v(-side * noseSize * .1, 0, 0));
    darkParts.push(ellipsoid(nose, v(noseSize * .16, noseSize * .30, noseSize * .95), undefined, 12));
    const lipPoints = [
      v(side * p.skullWidth * .78, -p.skullHeight * .38, p.skull * .15),
      v(side * p.skullWidth * .58, -p.skullHeight * .30, p.skull * .48),
      v(side * p.skullWidth * (hadro ? .76 : bird ? .38 : .52), -p.skullHeight * .30, p.skull * .79),
      v(side * p.skullWidth * (hadro ? .84 : bird ? .16 : .31), -p.skullHeight * .29, p.skull * 1.005),
    ];
    for (const point of lipPoints) {
      const surface = sample(side, point.y, point.z);
      if (surface) point.copy(surface.point).add(v(-side * eyeSize * .025, 0, 0));
    }
    darkParts.push(curvedTaper(lipPoints, [eyeSize * .015, eyeSize * .055, eyeSize * .008], 5));
  }
  combined(head, skinParts, skin, 'orbital-lids-nasal-rims-and-lacrimal-soft-tissue');
  combined(head, darkParts, materials.mouth, 'recessed-nostrils-and-mouth-margin');
  if (hadro || bird) {
    // Derive the keratin from the exact skull/jaw surface. An independent loft
    // caused the skin to cut through the bill under oblique close views.
    const sheath = (source: THREE.Mesh, parent: THREE.Group, start: number, name: string) => {
      const sourceGeometry = source.geometry, sourcePositions = sourceGeometry.getAttribute('position');
      const sourceNormals = sourceGeometry.getAttribute('normal'), sourceUv = sourceGeometry.getAttribute('uv');
      const sourceIndex = sourceGeometry.index;
      const positions: number[] = [], normals: number[] = [], uv: number[] = [];
      const count = sourceIndex?.count ?? sourcePositions.count;
      const boundary = start * p.skull;
      type Corner = { p: THREE.Vector3; n: THREE.Vector3; uv: THREE.Vector2 };
      for (let i = 0; i < count; i += 3) {
        const ids = [0, 1, 2].map(k => sourceIndex ? sourceIndex.getX(i + k) : i + k);
        const triangle: Corner[] = ids.map(id => ({ p: new THREE.Vector3().fromBufferAttribute(sourcePositions, id),
          n: new THREE.Vector3().fromBufferAttribute(sourceNormals, id), uv: new THREE.Vector2(sourceUv.getX(id), sourceUv.getY(id)) }));
        const clipped: Corner[] = [];
        for (let edge = 0; edge < 3; edge++) {
          const a = triangle[edge], b = triangle[(edge + 1) % 3], insideA = a.p.z >= boundary, insideB = b.p.z >= boundary;
          if (insideA) clipped.push(a);
          if (insideA !== insideB) {
            const t = (boundary - a.p.z) / (b.p.z - a.p.z);
            clipped.push({ p: a.p.clone().lerp(b.p, t), n: a.n.clone().lerp(b.n, t).normalize(), uv: a.uv.clone().lerp(b.uv, t) });
          }
        }
        for (let corner = 1; corner < clipped.length - 1; corner++) for (const value of [clipped[0], clipped[corner], clipped[corner + 1]]) {
          const n = value.n.clone().normalize(), point = value.p.clone().addScaledVector(n, hadro ? .007 : .0025);
          positions.push(point.x, point.y, point.z); normals.push(n.x, n.y, n.z); uv.push(value.uv.x, value.uv.y);
        }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      // Preserve the same physical end plane in every LOD. The skin-derived
      // sheath is allowed to thicken outward but must not lengthen the animal.
      sourceGeometry.computeBoundingBox();
      const vertices = g.getAttribute('position'), bounds = sourceGeometry.boundingBox!;
      for (let i = 0; i < vertices.count; i++) vertices.setZ(i, THREE.MathUtils.clamp(vertices.getZ(i), bounds.min.z, bounds.max.z));
      g.computeBoundingBox(); g.computeBoundingSphere();
      // Clamping both layers to one end plane made their closed caps fight
      // for the same depth sample. Keep the keratin silhouette and total
      // length, and recess only the skin hidden immediately beneath its tip.
      const end = bounds.max.z, inset = hadro ? .003 : .001;
      for (let i = 0; i < sourcePositions.count; i++) {
        const z = sourcePositions.getZ(i), weight = THREE.MathUtils.smoothstep(z, end - inset * 3, end);
        sourcePositions.setZ(i, z - inset * weight);
      }
      sourcePositions.needsUpdate = true;
      sourceGeometry.computeBoundingBox(); sourceGeometry.computeBoundingSphere();
      mesh(parent, g, materials.keratin, name);
    };
    sheath(head.getObjectByName('soft-tissue-skull') as THREE.Mesh, head, hadro ? .78 : .65,
      hadro ? 'broad-downturned-keratin-bill' : 'tapered-toothless-beak');
    sheath(jaw.getObjectByName('jaw-muscle-and-lip') as THREE.Mesh, jaw, hadro ? .76 : .65, 'mandibular-keratin-sheath');
  }
}

/** E. annectens has a compact load-bearing manus and three broad hind hooves;
 * these must never fall through the generic theropod-claw template. */
export function addEdmontosaurusFoot(foot: THREE.Group, fore: boolean, side: number, p: NativeProfile,
  materials: PaleoMaterials, skin: THREE.Material, near: boolean, far = false) {
  const width = p.legWidth * (fore ? .68 : 1), color = new THREE.Color(PALETTES.edmontosaurus[1]);
  const skinParts: THREE.BufferGeometry[] = [], hoofParts: THREE.BufferGeometry[] = [];
  if (fore) {
    // Preserve a bound supporting manus without treating its disputed nail
    // boundaries as three independent theropod toes. Digits II–IV bear the
    // body as a compact unit; a small lateral digit V remains separate.
    skinParts.push(ellipsoid(v(0, width * .52, width * .07), v(width * .58, width * .66, width * .48), color, near ? 20 : far ? 8 : 12));
    if (!far) skinParts.push(tintGeometry(curvedTaper([v(side * width * .42, width * .65, 0), v(side * width * .75, width * .35, width * .03), v(side * width * .77, width * .2, width * .12)], [width * .15, width * .11, width * .05], near ? 10 : 6), color));
    const pads = combined(foot, skinParts, skin, 'compact-hadrosaur-manus');
    if (pads) pads.userData = { loadBearingDigits: 3, freeManualDigitV: !far, evidenceSourceIds: ['sereno-2026-mummies'], evidence: 'II–IV bound; exact nail boundaries debated' };
    const nail = new THREE.BoxGeometry(width * .48, width * .3, width * .17); nail.translate(0, width * .12, width * .5);
    const nails = mesh(foot, nail, materials.keratin, 'manual-load-bearing-hooves'); nails.userData = { hoofCount: 1, interpretation: 'conservative central nail; individual boundaries uncertain' };
    return;
  }

  const length = p.legWidth * (fore ? .71 : 1.17);
  skinParts.push(ellipsoid(v(0, width * .16, length * .10), v(width * .55, width * .30, length * .52), color, near ? 20 : far ? 8 : 12));
  for (let digit = 0; digit < 3; digit++) {
    const spread = (digit - 1) * (fore ? .10 : .20), x = (digit - 1) * width * (fore ? .24 : .34);
    const z = length * (digit === 1 ? 1 : .86);
    const geometry = curvedTaper([v(x * .45, width * .16, length * .08), v(x, width * .19, z * .65), v(x + Math.sin(spread) * .08, width * .13, z)], [width * (fore ? .23 : .21), width * .2, width * .17], near ? 12 : far ? 4 : 8, far ? 4 : undefined);
    skinParts.push(tintGeometry(geometry, color));
    // Broad, sloping horn top with a flat load-bearing base, unlike a box nail.
    const shape = new THREE.Shape(); const w = width * .205;
    shape.moveTo(-w, -.08 * width); shape.lineTo(w, -.08 * width); shape.lineTo(w * .93, width * .17);
    shape.quadraticCurveTo(0, width * .34, -w * .93, width * .17); shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: length * .24, bevelEnabled: !far, bevelSegments: near ? 3 : 1, bevelSize: width * .028, bevelThickness: width * .025, curveSegments: near ? 8 : far ? 2 : 4, steps: 1 });
    g.rotateX(-.08); g.rotateY(spread); g.translate(x, width * .09, z - length * .09); hoofParts.push(g);
  }
  if (fore) {
    // Small separate fifth manual digit; the main three remain a mitten-like
    // supporting unit. Exact soft tissue is a conservative interpretation.
    skinParts.push(tintGeometry(curvedTaper([v(side * width * .35, width * .3, 0), v(side * width * .72, width * .31, -width * .04), v(side * width * .8, width * .19, width * .1)], [width * .1, width * .07, width * .035], 7), color));
  }
  const pads = combined(foot, skinParts, skin, fore ? 'compact-hadrosaur-manus' : 'three-toed-hind-foot-with-heel-pad');
  if (pads) pads.userData.loadBearingDigits = 3;
  const hooves = combined(foot, hoofParts, materials.keratin, fore ? 'manual-load-bearing-hooves' : 'three-wedge-shaped-hind-hooves');
  if (hooves) hooves.userData.hoofCount = 3;
}

/** One attached surface owns the low trunk ridge and narrow single tail row.
 * Geometry is sampled from the actual mantle, not a second approximating loft. */
export function addEdmontosaurusCrest(root: THREE.Group, mantleGeometry: THREE.BufferGeometry, skeleton: THREE.Skeleton,
  p: NativeProfile, skin: THREE.Material, radial: number, subdivisions: number, detail: 'near' | 'herd' | 'far') {
  const near = detail === 'near', far = detail === 'far', period = .048;
  const rear = -p.torso * .43;
    // Sereno et al. (online 2025 / issue 2026): E. annectens preserves a low
    // continuous neck/trunk ridge and ONE interlocking midline series behind
    // the pelvis. These are not paired stegosaur plates or a cranial comb.
    // Build directly on the deforming mantle and copy its bone weights.
    const source = mantleGeometry.getAttribute('position');
    const sourceNormal = mantleGeometry.getAttribute('normal');
    const sourceColour = mantleGeometry.getAttribute('color');
    const sourceIds = mantleGeometry.getAttribute('skinIndex');
    const sourceWeights = mantleGeometry.getAttribute('skinWeight');
    const stride = radial + 1, ringCount = mantleGeometry.userData.loftRings as number;
    const parts: THREE.BufferGeometry[] = [];
    const positions: number[] = [], colours: number[] = [], uvs: number[] = [], ids: number[] = [], weights: number[] = [], faces: number[] = [];
    const append = (v: THREE.Vector3, anchor: number) => {
      const index = positions.length / 3; positions.push(v.x, v.y, v.z);
      colours.push(sourceColour.getX(anchor) * .97, sourceColour.getY(anchor) * .97, sourceColour.getZ(anchor) * .97);
      uvs.push(v.z / period, v.x / period);
      for (let component = 0; component < 4; component++) { ids.push(sourceIds.array[anchor * 4 + component]); weights.push(sourceWeights.array[anchor * 4 + component]); }
      return index;
    };
    const finish = (name: string) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(ids, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4));
      g.setIndex(faces); g.computeVertexNormals();
      parts.push(g);
      positions.length = colours.length = uvs.length = ids.length = weights.length = faces.length = 0;
      return g;
    };
    const start = 6 * subdivisions, end = 11 * subdivisions, around = near ? 10 : far ? 4 : 6;
    for (let ring = start; ring <= end; ring++) {
      const anchor = ring * stride, point = new THREE.Vector3().fromBufferAttribute(source, anchor);
      const normal = new THREE.Vector3().fromBufferAttribute(sourceNormal, anchor).normalize();
      const t = (ring - start) / (end - start), envelope = Math.pow(Math.sin(Math.PI * t), 0.55);
      const height = (0.045 + 0.09 * (1 - t)) * envelope, width = 0.038 * envelope + 0.001;
      for (let j = 0; j <= around; j++) {
        const theta = j / around * Math.PI * 2;
        append(point.clone().add(v(Math.sin(theta) * width, 0, 0)).addScaledVector(normal, height * (0.44 + Math.cos(theta) * 0.56) - 0.003), anchor);
        if (ring < end && j < around) { const a = (ring - start) * (around + 1) + j, b = a + around + 1; faces.push(a, b, a + 1, b, b + 1, a + 1); }
      }
    }
    finish('mantle-bound-fleshy-dorsal-ridge').userData = { evidenceSourceIds: ['sereno-2026-mummies'], evidence: 'fossil-pattern; reconstructed living dimensions', units: 'metres' };
    const topAt = (z: number) => {
      for (let ring = 0; ring < ringCount - 1; ring++) {
        const a = ring * stride, b = a + stride, za = source.getZ(a), zb = source.getZ(b);
        if (z >= za && z <= zb) {
          const t = (z - za) / Math.max(1e-8, zb - za);
          return { anchor: t < 0.5 ? a : b, point: new THREE.Vector3().fromBufferAttribute(source, a).lerp(new THREE.Vector3().fromBufferAttribute(source, b), t) };
        }
      }
      const anchor = z < source.getZ(0) ? 0 : (ringCount - 1) * stride;
      return { anchor, point: new THREE.Vector3().fromBufferAttribute(source, anchor) };
    };
    const count = near ? 24 : far ? 8 : 14;
    for (let i = count - 1; i >= 0; i--) {
      const t = i / Math.max(1, count - 1), z = THREE.MathUtils.lerp(-p.torso * 0.23, rear - p.tail * 0.87, t);
      const { anchor, point } = topAt(z);
      // Adjacent flattened ornaments overlap at their forked posterior ends.
      const length = (p.tail * 0.87 + rear * -1 - p.torso * 0.23) / count * 1.2;
      const width = 0.044 * (1 - t * 0.85), height = 0.05 * (1 - t * 0.8);
      const contour = [new THREE.Vector2(0, length * 0.54), new THREE.Vector2(width, length * 0.19), new THREE.Vector2(width * 0.78, -length * 0.6), new THREE.Vector2(0, -length * 0.35), new THREE.Vector2(-width * 0.78, -length * 0.6), new THREE.Vector2(-width, length * 0.19)];
      const heights = [0.18, 1, 0.32, 0.24, 0.32, 1];
      const base = positions.length / 3;
      for (let level = 0; level < 2; level++) contour.forEach((corner, j) => append(v(corner.x, point.y + (level ? heights[j] * height : -0.025), point.z + corner.y), anchor));
      const triangles = THREE.ShapeUtils.triangulateShape(contour, []);
      for (const [a, b, c] of triangles) { faces.push(base + a, base + b, base + c); faces.push(base + 6 + c, base + 6 + b, base + 6 + a); }
      for (let j = 0; j < 6; j++) { const k = (j + 1) % 6; faces.push(base + j, base + 6 + j, base + k, base + k, base + 6 + j, base + 6 + k); }
    }
    finish('single-midline-interlocking-tail-ornaments').userData = { evidenceSourceIds: ['sereno-2026-mummies'], evidence: 'fossil-pattern; reconstructed living dimensions', rows: 1 };

  const geometry = mergeGeometries(parts.reverse(), false); parts.forEach(g => g.dispose());
  if (!geometry) throw new Error('Could not combine native dorsal tissue');
  const m = new THREE.SkinnedMesh(geometry, skin); m.name = 'continuous-fleshy-ridge-and-interlocking-tail-scales';
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; root.add(m); root.updateWorldMatrix(true, true); m.bind(skeleton);
  m.userData = { evidenceSourceIds: ['sereno-2026-mummies'], rows: 1, evidence: 'fossil pattern; authored living dimensions' };
}

function vane(start: THREE.Vector3, direction: THREE.Vector3, normal: THREE.Vector3, width: number, color: THREE.Color, segments = 5) {
  const axis = direction.clone().normalize(), across = new THREE.Vector3().crossVectors(normal, axis).normalize();
  const positions: number[] = [], uvs: number[] = [], indices: number[] = [], colors: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments, w = Math.pow(Math.sin(Math.PI * t), .8) * (1 - .3 * t) * width;
    const center = start.clone().addScaledVector(direction, t).addScaledVector(normal, Math.sin(Math.PI * t) * width * .035);
    for (const side of [-1, 0, 1]) {
      const point = center.clone().addScaledVector(across, side * w).addScaledVector(normal, (1 - Math.abs(side)) * w * .025);
      positions.push(point.x, point.y, point.z); uvs.push((side + 1) / 2, t);
      const c = color.clone().multiplyScalar(1 - .035 * t); colors.push(c.r, c.g, c.b);
    }
    if (i < segments) for (let k = 0; k < 2; k++) { const n = i * 3 + k; indices.push(n, n + 3, n + 1, n + 1, n + 3, n + 4); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.setIndex(indices); g.computeVertexNormals(); return g;
}

/** Short overlapping plumage, inferred from ornithomimid relatives. It is
 * batched per moving region instead of hundreds of independent feather meshes. */
export function addStruthiomimusPlumage(p: NativeProfile, body: THREE.Group, mantle: THREE.BufferGeometry,
  skeleton: THREE.Skeleton, radial: number, forearms: Array<{ knee: THREE.Group; lowerLen: number }>, materials: PaleoMaterials, near: boolean, far = false) {
  const featherMaterial = (materials.contourFeather ?? materials.feather).clone(); featherMaterial.color.set(0xffffff); featherMaterial.vertexColors = true;
  const fringeMaterial = materials.feather.clone(); fringeMaterial.color.set(0xffffff); fringeMaterial.vertexColors = true;
  const palette = PALETTES.struthiomimus.map(c => new THREE.Color(c));
  const parts: THREE.BufferGeometry[] = [];
  const position = mantle.getAttribute('position'), normal = mantle.getAttribute('normal');
  const joints = mantle.getAttribute('skinIndex'), weights = mantle.getAttribute('skinWeight');
  const stride = radial + 1, rings = mantle.userData.loftRings as number;
  const rear = -p.torso * .44, shoulder = p.torso * .46;
  const rows = Array.from({ length: rings }, (_, i) => i).filter(row => {
    const z = position.getZ(row * stride); return z >= rear && z <= shoulder + p.neck * .94;
  });
  const first = rows[0], last = rows.at(-1)!;
  const coat = new THREE.BufferGeometry();
  for (const [name, attribute] of Object.entries(mantle.attributes)) {
    const a = attribute as THREE.BufferAttribute;
    coat.setAttribute(name, new THREE.BufferAttribute(a.array.slice(first * stride * a.itemSize, (last + 1) * stride * a.itemSize), a.itemSize, a.normalized));
  }
  const coatIndices: number[] = [];
  for (let row = 0; row < last - first; row++) for (let j = 0; j < radial; j++) {
    const a = row * stride + j, b = a + stride; coatIndices.push(a, b, a + 1, b, b + 1, a + 1);
  }
  coat.setIndex(coatIndices);
  const cp = coat.getAttribute('position'), cn = coat.getAttribute('normal');
  const coatStart = position.getZ(first * stride), coatEnd = position.getZ(last * stride);
  for (let i = 0; i < cp.count; i++) {
    // Bury the first/last edge in the matching mantle. A hard offset cut made
    // the thin plumage read as a removable body shell under side lighting.
    const z = cp.getZ(i), around = (i % stride) / radial * Math.PI * 2;
    const uneven = .035 + Math.sin(around * 3 + .4) * .035;
    const edge = THREE.MathUtils.smoothstep(Math.min(z - coatStart - uneven, coatEnd - z - uneven * .5), 0, .24);
    const offset = THREE.MathUtils.lerp(-.004, .0028, edge);
    cp.setXYZ(i, cp.getX(i) + cn.getX(i) * offset, cp.getY(i) - p.hip + cn.getY(i) * offset, z + cn.getZ(i) * offset);
  }
  parts.push(coat);
  const colours = mantle.getAttribute('color');
  // A continuous thin undercoat carries the colour, with narrow low-contrast
  // fibres on top. No oval decals, thick feather shell or per-vane draw calls.
  for (const row of far ? [] : rows.slice(1, -1)) {
    const base = new THREE.Vector3().fromBufferAttribute(position, row * stride);
    const neck = base.z > shoulder + p.neck * .1;
    for (let j = 0; j < radial; j += 2) {
      const index = row * stride + j, stagger = (row % 2) * .5;
      const n = new THREE.Vector3().fromBufferAttribute(normal, index).lerp(new THREE.Vector3().fromBufferAttribute(normal, index + 1), stagger).normalize();
      const start = new THREE.Vector3().fromBufferAttribute(position, index).lerp(new THREE.Vector3().fromBufferAttribute(position, index + 1), stagger).addScaledVector(n, .0045);
      const previous = new THREE.Vector3().fromBufferAttribute(position, (row - 1) * stride + j).lerp(new THREE.Vector3().fromBufferAttribute(position, (row - 1) * stride + j + 1), stagger);
      const direction = previous.sub(start).normalize().multiplyScalar(neck ? .045 : .06).addScaledVector(n, .0015);
      start.y -= p.hip;
      const shade = new THREE.Color(colours.getX(index), colours.getY(index), colours.getZ(index));
      const g = vane(start, direction, n, neck ? .004 : near ? .006 : .009, shade, 3);
      const count = g.getAttribute('position').count, ids = new Uint16Array(count * 4), blends = new Float32Array(count * 4);
      const boneIds = [joints.getX(index), joints.getY(index), joints.getZ(index), joints.getW(index)];
      const boneWeights = [weights.getX(index), weights.getY(index), weights.getZ(index), weights.getW(index)];
      for (let i = 0; i < count; i++) { ids.set(boneIds, i * 4); blends.set(boneWeights, i * 4); }
      g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(ids, 4));
      g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(blends, 4)); parts.push(g);
    }
  }
  const geometry = mergeGeometries(parts, false); parts.forEach(g => g.dispose());
  if (!geometry) throw new Error('Could not combine body plumage');
  const mantleFeathers = new THREE.SkinnedMesh(geometry, featherMaterial); mantleFeathers.name = 'batched-short-contour-plumage';
  mantleFeathers.castShadow = mantleFeathers.receiveShadow = true; mantleFeathers.frustumCulled = false;
  body.add(mantleFeathers); body.updateWorldMatrix(true, true); mantleFeathers.bind(skeleton);
  mantleFeathers.userData = { evidence: 'inferred from Ornithomimus relatives; distribution and colour artistic', evidenceSourceIds: ['zelenitsky-2012-ornithomimus-feathers', 'van-der-reest-2016-ornithomimus'] };
  forearms.forEach((arm, sideIndex) => {
    const feathers: THREE.BufferGeometry[] = [], side = sideIndex ? 1 : -1;
    const count = near ? 14 : far ? 3 : 9;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1), shade = palette[1].clone().lerp(palette[0], t * .5);
      feathers.push(vane(v(side * .025, -t * arm.lowerLen, 0), v(side * .03, -.035, -.13 - Math.sin(t * Math.PI) * .12), v(side, 0, 0), far ? .06 : .022, shade, near ? 7 : far ? 2 : 4));
    }
    const wing = combined(arm.knee, feathers, fringeMaterial, 'batched-ornithomimid-forearm-feather-fringe');
    if (wing) wing.userData.evidence = 'inferred from Ornithomimus; extent and colour artistic';
  });
}
