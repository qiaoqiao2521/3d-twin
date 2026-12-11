import * as THREE from 'three';
import { PALETTES } from './materials';

export interface Section {
  y: number; z: number; rx: number; top: number; bottom?: number;
  x?: number;
  // 0 keeps a section vertical; 1 follows the centreline tangent. Wide
  // thoraces need the former to avoid self-folding at a tight neck bend.
  frameBlend?: number;
  bone?: number;
  roundness?: number;
}
const cat = (a: number, b: number, c: number, d: number, t: number) =>
  0.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);

/** Closed, smooth loft along a sagittal curve with coherent UV/normal seams.
 * Its section heights and widths describe muscle volumes, not a bone shrinkwrap.
 * Optional two-bone weights turn the neck/body/tail into one deforming surface.
 */
export function loftGeometry(sections: Section[], species: string, radial = 24, subdivisions = 5, period = 0.032, frame: 'tangent' | 'upright' = 'tangent', colorZOffset = 0): THREE.BufferGeometry {
  const rings: Section[] = [];
  for (let i = 0; i < sections.length - 1; i++) {
    const a = sections[Math.max(0, i - 1)], b = sections[i], c = sections[i + 1], d = sections[Math.min(sections.length - 1, i + 2)];
    for (let j = 0; j < subdivisions; j++) {
      const t = j / subdivisions;
      rings.push({
        x: cat(a.x ?? 0, b.x ?? 0, c.x ?? 0, d.x ?? 0, t),
        y: cat(a.y, b.y, c.y, d.y, t), z: cat(a.z, b.z, c.z, d.z, t),
        frameBlend: THREE.MathUtils.lerp(b.frameBlend ?? 1, c.frameBlend ?? 1, t),
        rx: Math.max(0.001, cat(a.rx, b.rx, c.rx, d.rx, t)),
        top: Math.max(0.001, cat(a.top, b.top, c.top, d.top, t)),
        bottom: Math.max(0.001, cat(a.bottom ?? a.top, b.bottom ?? b.top, c.bottom ?? c.top, d.bottom ?? d.top, t)),
        bone: (b.bone ?? 0) + ((c.bone ?? 0) - (b.bone ?? 0)) * t,
        roundness: THREE.MathUtils.lerp(b.roundness ?? 1, c.roundness ?? 1, t),
      });
    }
  }
  rings.push(sections[sections.length - 1]);
  const pos: number[] = [], uv: number[] = [], col: number[] = [], ids: number[] = [], weights: number[] = [], indices: number[] = [];
  const palette = (PALETTES[species] ?? PALETTES.albertosaurus).map(c => new THREE.Color(c));
  let arc = 0;
  for (let i = 0; i < rings.length; i++) {
    const s = rings[i], prev = rings[Math.max(0, i - 1)], next = rings[Math.min(rings.length - 1, i + 1)];
    if (i) arc += Math.hypot(s.y - prev.y, s.z - prev.z);
    const tangent = new THREE.Vector2(next.z - prev.z, next.y - prev.y).normalize();
    const angle = Math.atan2(tangent.y, tangent.x) * (frame === 'upright' ? 0 : (s.frameBlend ?? 1));
    const upY = Math.cos(angle);
    const upZ = -Math.sin(angle);
    for (let j = 0; j <= radial; j++) {
      const theta = j / radial * Math.PI * 2;
      const power = s.roundness ?? 1;
      const sn = Math.sign(Math.sin(theta)) * Math.pow(Math.abs(Math.sin(theta)), power);
      const cs = Math.sign(Math.cos(theta)) * Math.pow(Math.abs(Math.cos(theta)), power), height = cs >= 0 ? s.top : (s.bottom ?? s.top);
      pos.push((s.x ?? 0) + sn * s.rx, s.y + cs * height * upY, s.z + cs * height * upZ);
      uv.push(arc / period, j / radial * 2 * Math.PI * (s.rx + height) / 2 / period);
      const belly = THREE.MathUtils.smoothstep(-cs, -0.2, 0.85);
      const dorsal = THREE.MathUtils.smoothstep(cs, 0.1, 0.95);
      const color = palette[1].clone().lerp(palette[2], belly * 0.85).lerp(palette[0], dorsal * 0.75);
      const band = Math.pow(Math.max(0, Math.cos(s.z * 3.1 + Math.sin(cs * 4) * 1.8)), 6) * dorsal * 0.22;
      color.multiplyScalar(1 - band);
      if (species === 'edmontosaurus' || species === 'albertosaurus' || species === 'struthiomimus') {
        // The colour design is artistic: broad countershading stays readable
        // at a distance, while the material owns millimetre-scale surface detail.
        // A shared Z origin lets the neck, skull and jaw carry one continuous
        // pattern instead of restarting the bands at each separate mesh.
        const z = s.z + colorZOffset;
        const pale = THREE.MathUtils.smoothstep(-cs, -.12, .72);
        const dark = THREE.MathUtils.smoothstep(cs, -.05, .94);
        color.copy(palette[1]).lerp(palette[2], pale * .92).lerp(palette[0], dark * .88);
        const flank = THREE.MathUtils.smoothstep(cs, -.62, -.02) * (1 - THREE.MathUtils.smoothstep(cs, .76, 1));
        if (species === 'struthiomimus') {
          const streak = Math.sin(z * 7.1 + Math.sin(z * 1.7) + cs * 8.2) * .5 + .5;
          color.lerp(palette[0], streak * flank * .12);
        } else {
          // Warped, broken saddles vary in width rather than forming zebra bars.
          const phase = z * (species === 'edmontosaurus' ? 3.8 : 4.1)
            + Math.sin(z * 1.37) * .87 + cs * 2.7 + Math.sin(cs * 7.3 - z * .53) * .6;
          const marking = THREE.MathUtils.smoothstep(Math.cos(phase), .16, .91);
          const broken = .58 + .42 * (Math.sin(z * 2.3 + cs * 5.1) * .5 + .5);
          color.lerp(palette[0], marking * broken * flank * .45);
          if (species === 'edmontosaurus') {
            const ochre = THREE.MathUtils.smoothstep(Math.sin(z * 5.7 + cs * 10.9), .48, .98);
            color.lerp(new THREE.Color(0xa98145), ochre * flank * .18);
          }
        }
      }
      col.push(color.r, color.g, color.b);
      const bone = s.bone ?? 0, lower = Math.floor(bone), blend = bone - lower;
      ids.push(lower, Math.ceil(bone), 0, 0); weights.push(1 - blend, blend, 0, 0);
    }
  }
  const stride = radial + 1;
  // Section ordering is along the sagittal path. Correct winding from its Z direction.
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < radial; j++) {
    const a = i * stride + j, b = a + stride;
    indices.push(a, b, a + 1, b, b + 1, a + 1);
  }
  // Small end caps; these are tucked into the jaw or the tail tip.
  for (const end of [0, rings.length - 1]) {
    const s = rings[end], center = pos.length / 3;
    pos.push(s.x ?? 0, s.y, s.z); uv.push(0, 0); col.push(palette[1].r, palette[1].g, palette[1].b);
    ids.push(Math.round(s.bone ?? 0), 0, 0, 0); weights.push(1, 0, 0, 0);
    for (let j = 0; j < radial; j++) {
      const a = end * stride + j;
      if (end === 0) indices.push(center, a, a + 1);
      else indices.push(center, a + 1, a);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(ids, 4));
  g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4));
  g.setIndex(indices); g.computeVertexNormals();
  const normal = g.getAttribute('normal');
  for (let i = 0; i < rings.length; i++) {
    const a = i * stride, b = a + radial;
    const v = new THREE.Vector3().fromBufferAttribute(normal, a).add(new THREE.Vector3().fromBufferAttribute(normal, b)).normalize();
    normal.setXYZ(a, v.x, v.y, v.z); normal.setXYZ(b, v.x, v.y, v.z);
  }
  g.computeBoundingBox(); g.computeBoundingSphere();
  g.userData.loftRadial = radial; g.userData.loftRings = rings.length;
  return g;
}

export function tintGeometry(g: THREE.BufferGeometry, color: THREE.Color) {
  const a = new Float32Array(g.getAttribute('position').count * 3);
  for (let i = 0; i < a.length; i += 3) a.set([color.r, color.g, color.b], i);
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return g;
}

export function curvedTaper(points: THREE.Vector3[], radii: number[], radial = 12, longitudinalSegments?: number): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points), segments = longitudinalSegments ?? Math.max(12, points.length * 6);
  const frames = curve.computeFrenetFrames(segments, false);
  const pos: number[] = [], uv: number[] = [], indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments, p = curve.getPoint(t), q = t * (radii.length - 1);
    const a = Math.floor(q), r = THREE.MathUtils.lerp(radii[a], radii[Math.min(a + 1, radii.length - 1)], q - a);
    for (let j = 0; j <= radial; j++) {
      const angle = j / radial * Math.PI * 2;
      const v = p.clone().addScaledVector(frames.normals[i], Math.cos(angle) * r).addScaledVector(frames.binormals[i], Math.sin(angle) * r);
      pos.push(v.x, v.y, v.z); uv.push(t, j / radial);
      if (i < segments && j < radial) { const k = i * (radial + 1) + j; indices.push(k, k + 1, k + radial + 1, k + 1, k + radial + 2, k + radial + 1); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(indices); g.computeVertexNormals(); return g;
}

/** Keep the native LODs on the same end planes. Catmull interpolation of the
 * last elliptical cross-section must not change the calibration with tessellation.
 * End-cap centres already lie on both planes, so this also fixes exact length. */
export function clampLongitudinalSpan(geometry: THREE.BufferGeometry, min: number, max: number) {
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i++) position.setZ(i, THREE.MathUtils.clamp(position.getZ(i), min, max));
  position.needsUpdate = true;
  geometry.computeVertexNormals();
  const radial = geometry.userData.loftRadial as number | undefined, rings = geometry.userData.loftRings as number | undefined;
  if (radial && rings) {
    const normal = geometry.getAttribute('normal');
    for (let ring = 0; ring < rings; ring++) {
      const a = ring * (radial + 1), b = a + radial;
      const n = new THREE.Vector3().fromBufferAttribute(normal, a).add(new THREE.Vector3().fromBufferAttribute(normal, b)).normalize();
      normal.setXYZ(a, n.x, n.y, n.z); normal.setXYZ(b, n.x, n.y, n.z);
    }
  }
  geometry.computeBoundingBox(); geometry.computeBoundingSphere();
  return geometry;
}

/** Merge already-transformed geometry sharing the same material/parent. Keeping
 * this local avoids an extra draw per feather or tooth; all vertex attributes,
 * including bone indices and weights, are preserved. Inputs remain caller-owned. */
export function mergeGeometryParts(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  if (!parts.length) throw new Error('Cannot merge an empty anatomy surface');
  const names = Object.keys(parts[0].attributes);
  const merged = new THREE.BufferGeometry();
  for (const name of names) {
    const first = parts[0].getAttribute(name) as THREE.BufferAttribute;
    const count = parts.reduce((sum, part) => sum + part.getAttribute('position').count, 0);
    const values = new (first.array.constructor as typeof Float32Array)(count * first.itemSize);
    let offset = 0;
    for (const part of parts) {
      const attr = part.getAttribute(name) as THREE.BufferAttribute;
      if (!attr || attr.itemSize !== first.itemSize || attr.normalized !== first.normalized) throw new Error(`Incompatible anatomy attribute: ${name}`);
      values.set(attr.array, offset); offset += attr.array.length;
    }
    merged.setAttribute(name, new THREE.BufferAttribute(values, first.itemSize, first.normalized));
  }
  const indices: number[] = []; let offset = 0;
  for (const part of parts) {
    const count = part.getAttribute('position').count;
    if (part.index) for (let i = 0; i < part.index.count; i++) indices.push(part.index.getX(i) + offset);
    else for (let i = 0; i < count; i++) indices.push(i + offset);
    offset += count;
  }
  merged.setIndex(indices); merged.computeBoundingBox(); merged.computeBoundingSphere();
  return merged;
}
