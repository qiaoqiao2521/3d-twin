import * as THREE from 'three';
import type { PaleoSpeciesId } from './species';
import type { NativePaleoSpeciesId } from './fieldRecords';
import { createNativeSurfaceMaps } from './nativeSurface';

export interface PaleoMaterials {
  skin: THREE.MeshPhysicalMaterial;
  keratin: THREE.MeshStandardMaterial;
  mouth: THREE.MeshStandardMaterial;
  tooth: THREE.MeshStandardMaterial;
  eye: THREE.MeshPhysicalMaterial;
  pupil: THREE.MeshStandardMaterial;
  feather: THREE.MeshPhysicalMaterial;
  /** The native body coat uses metre UVs; individual vanes use 0–1 UVs. */
  contourFeather?: THREE.MeshPhysicalMaterial;
}

// Deliberate art direction, not fossil colour measurements. Anatomy and colour
// have separate provenance in species.ts. Linear vertex colours supply the
// large pattern; millimetre scale relief belongs only in the normal texture.
export const PALETTES: Record<string, [number, number, number]> = {
  tyrannosaurus: [0x514b3c, 0x847d62, 0xc9bea1],
  albertosaurus: [0x342e2b, 0xa56d42, 0xe1c391],
  allosaurus: [0x4b5546, 0x8c936c, 0xc8bf9d],
  dilophosaurus: [0x51493e, 0x9b8868, 0xd4c5a6],
  spinosaurus: [0x40514d, 0x7a8880, 0xc5c4aa],
  edmontosaurus: [0x173c32, 0x8e9c61, 0xe1cf9a],
  parasaurolophus: [0x4b5650, 0x889786, 0xc5c7ac],
  brachiosaurus: [0x5c5d50, 0x999b85, 0xcac8b2],
  triceratops: [0x55504a, 0x958b77, 0xc5bba5],
  stegosaurus: [0x455951, 0x819684, 0xc1c5a6],
  ankylosaurus: [0x554c3b, 0x9a8b68, 0xcabe9e],
  velociraptor: [0x383d3b, 0x827a65, 0xd3c4a4],
  struthiomimus: [0x49302c, 0x9a6c45, 0xecd9ae],
  pteranodon: [0x554c43, 0x9c8e73, 0xd9ceb4],
};

const hash = (x: number, y: number) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

/** Periodic polygonal scale relief; no canvas, network or unseeded randomness. */
function microSurface(detail: 'near' | 'herd', withColour = false) {
  const size = detail === 'near' ? 256 : 128;
  const cells = 16;
  const h = new Float32Array(size * size);
  const normal = new Uint8Array(size * size * 4);
  const rough = new Uint8Array(size * size * 4);
  const albedo = withColour ? new Uint8Array(size * size * 4) : null;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const px = x / size * cells, py = y / size * cells;
    const ix = Math.floor(px), iy = Math.floor(py);
    let first = 100, second = 100;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const cx = ix + dx, cy = iy + dy;
      const wx = (cx + cells) % cells, wy = (cy + cells) % cells;
      const sx = cx + 0.5 + (hash(wx, wy) - 0.5) * 0.55;
      const sy = cy + 0.5 + (hash(wx + 27, wy + 13) - 0.5) * 0.55;
      const d = Math.hypot(px - sx, py - sy);
      if (d < first) { second = first; first = d; }
      else if (d < second) second = d;
    }
    h[y * size + x] = THREE.MathUtils.smoothstep(second - first, 0.015, 0.16) * (1 - first * 0.13);
  }
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const i = y * size + x, p = i * 4;
    const nx = (h[y * size + (x + size - 1) % size] - h[y * size + (x + 1) % size]) * 0.65;
    const ny = (h[((y + size - 1) % size) * size + x] - h[((y + 1) % size) * size + x]) * 0.65;
    const n = new THREE.Vector3(nx, ny, 1).normalize();
    normal.set([Math.round((n.x + 1) * 127.5), Math.round((n.y + 1) * 127.5), Math.round((n.z + 1) * 127.5), 255], p);
    const r = Math.round(227 - h[i] * 25);
    rough.set([r, r, r, 255], p);
    // Quiet inter-scale colour variation survives a close view without
    // painting black noise over the whole animal at ordinary viewing distance.
    const c = Math.round(236 + h[i] * 16);
    albedo?.set([c, c, c, 255], p);
  }
  const texture = (data: Uint8Array) => {
    const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = 4;
    t.needsUpdate = true;
    return t;
  };
  return { normal: texture(normal), roughness: texture(rough), albedo: albedo ? texture(albedo) : null };
}

function createNativeMaterials(species: NativePaleoSpeciesId, detail: 'near' | 'herd' | 'far'): PaleoMaterials {
  const surface = (kind: Parameters<typeof createNativeSurfaceMaps>[2]) => detail === 'far'
    ? { map: null, normalMap: null, roughnessMap: null } : createNativeSurfaceMaps(species, detail, kind);
  const palette = PALETTES[species], struthiomimus = species === 'struthiomimus';
  const skin = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, vertexColors: true, metalness: 0, roughness: 1,
    ...surface('skin'), normalScale: new THREE.Vector2(detail === 'near' ? .85 : .7, detail === 'near' ? .85 : .7),
    specularIntensity: .38, ior: 1.4,
  });
  skin.name = `${species}:nonmetallic-skin`;
  skin.userData = {
    surfacePeriodMeters: species === 'edmontosaurus' ? .048 : .032,
    detail, baseScaleMillimetres: species === 'edmontosaurus' ? 3 : 2,
    surfaceDesign: 'artistic pigment variation and shallow folds; millimetre scale relief retained across LOD',
  };
  if (species === 'albertosaurus') skin.userData.surfaceEvidence = 'Bell et al. 2017; abdomen direct, wider coverage inferred';
  const keratin = new THREE.MeshStandardMaterial({ color: species === 'edmontosaurus' ? 0x555139 : struthiomimus ? 0x4d392a : 0x67513b,
    roughness: 1, metalness: 0, ...surface('keratin'), normalScale: new THREE.Vector2(.8, .8) });
  keratin.name = `${species}:striated-keratin`;
  const tooth = new THREE.MeshStandardMaterial({ color: 0xe8dfc5, roughness: species === 'albertosaurus' && detail !== 'far' ? 1 : .46, metalness: 0,
    ...(species === 'albertosaurus' ? surface('tooth') : {}), normalScale: new THREE.Vector2(.5, .5) });
  tooth.name = `${species}:ivory-enamel`;
  const eye = new THREE.MeshPhysicalMaterial({ color: detail === 'far' ? 0xa57c3e : 0xffffff,
    map: surface('iris').map, roughness: .24, clearcoat: .9, clearcoatRoughness: .11, metalness: 0, ior: 1.38, specularIntensity: .5 });
  eye.name = `${species}:radial-iris-and-cornea`;
  eye.userData.interpretation = 'iris pigment and pupil appearance are artistic; geometry supplies lateral radial UVs';
  const feather = new THREE.MeshPhysicalMaterial({ color: struthiomimus ? 0xffffff : palette[1], vertexColors: struthiomimus,
    roughness: struthiomimus && detail !== 'far' ? 1 : .88, metalness: 0, sheen: .38, sheenRoughness: .84,
    sheenColor: new THREE.Color(palette[2]), side: THREE.DoubleSide,
    ...(struthiomimus ? surface('feather') : {}), normalScale: new THREE.Vector2(.7, .7) });
  feather.name = `${species}:individual-feather-fibres`;
  const contourFeather = struthiomimus ? new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: detail === 'far' ? .87 : 1,
    metalness: 0, ...surface('contourFeather'), normalScale: new THREE.Vector2(.6, .6), specularIntensity: .32,
    sheen: .16, sheenRoughness: .9, sheenColor: new THREE.Color(palette[2]), side: THREE.DoubleSide }) : undefined;
  if (contourFeather) contourFeather.name = `${species}:short-contour-fibres`;
  return {
    skin, keratin, tooth, eye, feather,
    mouth: new THREE.MeshStandardMaterial({ color: 0x483333, roughness: .63, metalness: 0 }),
    pupil: new THREE.MeshStandardMaterial({ color: 0x040705, roughness: .22, metalness: 0 }),
    ...(contourFeather ? { contourFeather } : {}),
  };
}

export function createPaleoMaterials(species: PaleoSpeciesId, detail: 'near' | 'herd' | 'far' = 'near'): PaleoMaterials {
  const native = species === 'edmontosaurus' || species === 'struthiomimus' || species === 'albertosaurus';
  if (native) return createNativeMaterials(species, detail);
  const textures = detail === 'far' ? null : microSurface(detail, native);
  const palette = PALETTES[species] ?? PALETTES.albertosaurus;
  const skin = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, vertexColors: true, roughness: 0.86, metalness: 0,
    map: textures?.albedo ?? null, normalMap: textures?.normal ?? null, normalScale: new THREE.Vector2(native ? .32 : .42, native ? .32 : .42),
    roughnessMap: textures?.roughness ?? null, specularIntensity: 0.28,
  });
  skin.name = `${species}:nonmetallic-skin`;
  skin.userData.surfacePeriodMeters = species === 'tyrannosaurus' ? 0.016 : 0.032;
  skin.userData.detail = detail;
  skin.userData.baseScaleMillimetres = skin.userData.surfacePeriodMeters * 1000 / 16;
  return {
    skin,
    keratin: new THREE.MeshStandardMaterial({ color: 0x645c46, roughness: 0.64, metalness: 0 }),
    mouth: new THREE.MeshStandardMaterial({ color: 0x493734, roughness: 0.6, metalness: 0 }),
    tooth: new THREE.MeshStandardMaterial({ color: 0xd6cbb0, roughness: 0.47, metalness: 0 }),
    eye: new THREE.MeshPhysicalMaterial({ color: 0x8c784c, roughness: 0.16, clearcoat: 0.65, clearcoatRoughness: 0.12, metalness: 0 }),
    pupil: new THREE.MeshStandardMaterial({ color: 0x121611, roughness: 0.25, metalness: 0 }),
    feather: new THREE.MeshPhysicalMaterial({ color: palette[1], roughness: 0.94, metalness: 0, sheen: 0.65, sheenRoughness: 0.8, sheenColor: new THREE.Color(palette[2]), side: THREE.DoubleSide }),
  };
}

export function disposePaleoMaterials(materials: PaleoMaterials) {
  const textures = new Set<THREE.Texture>();
  for (const m of Object.values(materials)) {
    for (const v of Object.values(m)) if (v instanceof THREE.Texture) textures.add(v);
    m.dispose();
  }
  textures.forEach(t => t.dispose());
}
