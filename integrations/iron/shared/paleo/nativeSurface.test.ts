import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as THREE from 'three';
import { createPaleoMaterials, disposePaleoMaterials, type PaleoMaterials } from './materials';
import { NATIVE_PALEO_SPECIES_IDS } from './fieldRecords';

const textures = (materials: PaleoMaterials) => {
  const found = new Set<THREE.Texture>();
  for (const material of Object.values(materials)) if (material) for (const value of Object.values(material)) if (value instanceof THREE.Texture) found.add(value);
  return found;
};

test('native surfaces expose bounded exportable colour, relief and roughness maps at each textured tier', () => {
  for (const id of NATIVE_PALEO_SPECIES_IDS) for (const detail of ['near', 'herd'] as const) {
    const materials = createPaleoMaterials(id, detail);
    try {
      for (const material of [materials.skin, materials.keratin, ...(id === 'struthiomimus' ? [materials.feather, materials.contourFeather!] : [])]) {
        assert.ok(material.map instanceof THREE.DataTexture);
        assert.equal(material.map.colorSpace, THREE.SRGBColorSpace);
        assert.ok(material.normalMap instanceof THREE.DataTexture);
        assert.equal(material.normalMap.colorSpace, THREE.NoColorSpace);
        assert.ok(material.roughnessMap instanceof THREE.DataTexture);
        assert.equal(material.roughnessMap.colorSpace, THREE.NoColorSpace);
      }
      for (const texture of textures(materials)) {
        assert.ok(texture instanceof THREE.DataTexture);
        assert.ok(texture.image.width <= (detail === 'near' ? 512 : 256));
        assert.ok(texture.image.height <= (detail === 'near' ? 512 : 256));
        assert.ok(texture.image.data instanceof Uint8Array);
        assert.equal(texture.image.data.length, texture.image.width * texture.image.height * 4);
        assert.equal(texture.generateMipmaps, true);
      }
      for (const material of [materials.skin, ...(materials.contourFeather ? [materials.contourFeather] : [])]) {
        for (const texture of [material.map!, material.normalMap!, material.roughnessMap!]) {
          assert.ok(texture instanceof THREE.DataTexture);
          const { data, width, height } = texture.image;
          assert.ok(data instanceof Uint8Array);
          let edge = 0, interior = 0;
          for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) for (let channel = 0; channel < 3; channel++) {
            const at = (y * width + x) * 4 + channel;
            const dx = data[at] - data[(y * width + (x + 1) % width) * 4 + channel];
            const dy = data[at] - data[(((y + 1) % height) * width + x) * 4 + channel];
            if (x === width - 1) edge += dx * dx; else interior += dx * dx;
            if (y === height - 1) edge += dy * dy; else interior += dy * dy;
          }
          const seamRms = Math.sqrt(edge / ((width + height) * 3));
          const interiorRms = Math.sqrt(interior / ((2 * width * height - width - height) * 3));
          assert.ok(seamRms < interiorRms * 2 + .1, `${texture.name} must wrap without a hard seam`);
        }
      }
      // Spatially averaged pigment still varies after fine cells become
      // subpixel; the whole surface must not collapse to one flat multiplier.
      const texture = materials.skin.map as THREE.DataTexture, size = texture.image.width, pixels = texture.image.data;
      assert.ok(pixels instanceof Uint8Array);
      const averages: number[] = [], stride = size / 8;
      for (let by = 0; by < 8; by++) for (let bx = 0; bx < 8; bx++) {
        let sum = 0;
        for (let y = by * stride; y < (by + 1) * stride; y++) for (let x = bx * stride; x < (bx + 1) * stride; x++) sum += pixels[(y * size + x) * 4];
        averages.push(sum / (stride * stride));
      }
      assert.ok(Math.max(...averages) - Math.min(...averages) > 3, 'pigment variation must survive spatial averaging');
      assert.equal(materials.skin.userData.baseScaleMillimetres, id === 'edmontosaurus' ? 3 : 2);
    } finally { disposePaleoMaterials(materials); }
  }
});

test('native material owners share deterministic CPU pixels and dispose their own GPU resources exactly once', () => {
  for (const id of NATIVE_PALEO_SPECIES_IDS) {
    const a = createPaleoMaterials(id, 'near'), b = createPaleoMaterials(id, 'near');
    const resourcesA = [...Object.values(a), ...textures(a)], resourcesB = [...Object.values(b), ...textures(b)];
    const disposedA = new Map(resourcesA.map(value => [value, 0])), disposedB = new Map(resourcesB.map(value => [value, 0]));
    for (const value of resourcesA) value.addEventListener('dispose', () => disposedA.set(value, disposedA.get(value)! + 1));
    for (const value of resourcesB) value.addEventListener('dispose', () => disposedB.set(value, disposedB.get(value)! + 1));
    assert.notEqual(a.skin.map, b.skin.map);
    assert.ok(a.skin.map instanceof THREE.DataTexture && b.skin.map instanceof THREE.DataTexture);
    assert.equal(a.skin.map.image.data, b.skin.map.image.data, 'immutable CPU pixels should be reused outside the render loop');
    disposePaleoMaterials(a);
    assert.ok([...disposedA.values()].every(count => count === 1));
    assert.ok([...disposedB.values()].every(count => count === 0), 'disposing one animal must leave another owner alive');
    disposePaleoMaterials(b); assert.ok([...disposedB.values()].every(count => count === 1));
  }
});

test('far native materials allocate no image textures and keep the same metre UV convention', () => {
  for (const id of NATIVE_PALEO_SPECIES_IDS) {
    const materials = createPaleoMaterials(id, 'far');
    try {
      assert.equal(textures(materials).size, 0);
      assert.equal(materials.skin.userData.surfacePeriodMeters, id === 'edmontosaurus' ? .048 : .032);
    } finally { disposePaleoMaterials(materials); }
  }
});
