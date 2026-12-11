import * as THREE from 'three';
import { NATIVE_PALEO_SPECIES_IDS } from './fieldRecords';
import { addEdmontosaurusCrest, addEdmontosaurusFoot, addNativeFace, addStruthiomimusPlumage, blendNativeAttachment, nativeJawSections, nativeSkullSections, sculptNativeMantle, sculptNativeSkull } from './nativeDetails';
import { getPaleoSpecies, isPaleoSpeciesId, type PaleoSpeciesId } from './species';
import { createPaleoMaterials, disposePaleoMaterials, PALETTES, type PaleoMaterials } from './materials';
import { loftGeometry, curvedTaper, tintGeometry, clampLongitudinalSpan, mergeGeometryParts, type Section } from './geometry';

export interface PaleoLeg {
  hip: THREE.Group; knee: THREE.Group; ankle: THREE.Group; foot: THREE.Group;
  upperLen: number; lowerLen: number; metaLen: number;
}
export interface PaleoPose { speed?: number; alertness?: number; jawOpen?: number }
export interface PaleoCreature {
  root: THREE.Group; body: THREE.Group; neck1: THREE.Group; neck2: THREE.Group;
  head: THREE.Group; jaw: THREE.Group; tail1: THREE.Group; tail2: THREE.Group; tail3: THREE.Group;
  hindL: PaleoLeg; hindR: PaleoLeg; foreL: PaleoLeg; foreR: PaleoLeg;
  hipHeight: number; bodyLength: number; isQuadruped: boolean;
  skinMaterial: THREE.MeshPhysicalMaterial;
  update(time: number, dt: number, pose?: PaleoPose): void;
  dispose(): void;
}
export type PaleoDetail = 'near' | 'herd' | 'far';
export const NATIVE_PALEO_SPECIES = NATIVE_PALEO_SPECIES_IDS;
export interface PaleoOptions {
  detail?: PaleoDetail; materials?: PaleoMaterials;
  // Earth retains its own behavior/footprint simulator and animates the same joints.
  scale?: number; tint?: number;
}
interface ShapeProfile {
  hip: number; width: number; depth: number; torso: number; neck: number; rise: number;
  skull: number; skullWidth: number; skullHeight: number; tail: number;
  upper: number; lower: number; meta: number; legWidth: number; arms: number;
  quad?: boolean; fingers?: number;
}
const BASE: ShapeProfile = { hip: 2.5, width: 0.76, depth: 0.87, torso: 3, neck: 1.1, rise: 0.48, skull: 1.45, skullWidth: 0.46, skullHeight: 0.5, tail: 4.1, upper: 1.18, lower: 1.04, meta: 0.55, legWidth: 0.43, arms: 0.65, fingers: 2 };
const PROFILES: Record<PaleoSpeciesId, ShapeProfile> = {
  tyrannosaurus: { ...BASE, torso: 3.7, depth: 0.76, width: 0.84, skull: 1.72, skullWidth: 0.59, skullHeight: 0.55, tail: 4.5 },
  // Long distal hindlimbs and a shallow, narrow skull distinguish the adult
  // albertosaurine from the much more robust Tyrannosaurus profile.
  albertosaurus: { ...BASE, hip: 2.65, torso: 3.4, width: 0.67, depth: 0.71, skull: 1.48, skullWidth: 0.37, skullHeight: 0.44, upper: 1.12, lower: 1.18, meta: 0.64, arms: 0.58, legWidth: 0.35, tail: 4.3 },
  allosaurus: { ...BASE, width: 0.67, depth: 0.72, skullWidth: 0.36, skullHeight: 0.45, arms: 1.05, fingers: 3, tail: 4.5 },
  dilophosaurus: { ...BASE, width: 0.56, depth: 0.62, skullWidth: 0.26, skullHeight: 0.32, skull: 1.3, neck: 1.25, arms: 1.05, fingers: 3, legWidth: 0.32 },
  spinosaurus: { ...BASE, hip: 1.9, width: 0.8, depth: 0.75, torso: 3.8, skull: 2.0, skullWidth: 0.25, skullHeight: 0.3, neck: 1.6, rise: 0.15, upper: 0.8, lower: 0.78, meta: 0.4, arms: 1.4, fingers: 3, tail: 4.8 },
  velociraptor: { ...BASE, hip: 1.4, torso: 1.4, width: 0.27, depth: 0.29, neck: 0.65, rise: 0.34, skull: 0.7, skullWidth: 0.13, skullHeight: 0.16, tail: 2.2, upper: 0.62, lower: 0.64, meta: 0.32, legWidth: 0.16, arms: 0.7, fingers: 3 },
  struthiomimus: { ...BASE, hip: 1.45, torso: 1.4, width: 0.29, depth: 0.31, neck: 0.86, rise: 0.96, skull: 0.39, skullWidth: 0.105, skullHeight: 0.12, tail: 2.15, upper: 0.59, lower: 0.69, meta: 0.4, legWidth: 0.14, arms: 0.82, fingers: 3 },
  edmontosaurus: { ...BASE, hip: 2.25, torso: 3.7, width: 0.96, depth: 1.03, neck: 1.25, rise: 0.4, skull: 1.3, skullWidth: 0.36, skullHeight: 0.38, tail: 4.4, upper: 0.95, lower: 0.9, meta: 0.45, arms: 1.9, legWidth: 0.4, quad: true, fingers: 3 },
  parasaurolophus: { ...BASE, hip: 2.3, torso: 3.5, width: 0.88, depth: 1, neck: 1.1, rise: 0.58, skull: 1.1, skullWidth: 0.29, skullHeight: 0.34, tail: 4.3, upper: 1, lower: 0.9, meta: 0.45, arms: 1.9, quad: true, fingers: 3 },
  brachiosaurus: { ...BASE, hip: 2.8, torso: 4.2, width: 1.25, depth: 1.45, neck: 3.8, rise: 5.2, skull: 0.65, skullWidth: 0.26, skullHeight: 0.4, tail: 4, upper: 1.3, lower: 1.2, meta: 0.35, arms: 3.3, legWidth: 0.47, quad: true, fingers: 5 },
  triceratops: { ...BASE, hip: 1.7, torso: 3.1, width: 1.08, depth: 1.05, neck: 0.5, rise: -0.3, skull: 1.65, skullWidth: 0.63, skullHeight: 0.55, tail: 1.9, upper: 0.77, lower: 0.7, meta: 0.3, arms: 1.53, legWidth: 0.4, quad: true, fingers: 4 },
  stegosaurus: { ...BASE, hip: 2.15, torso: 3.4, width: 0.94, depth: 1.07, neck: 0.9, rise: -0.66, skull: 0.65, skullWidth: 0.19, skullHeight: 0.23, tail: 3.4, upper: 1.1, lower: 0.86, meta: 0.27, arms: 1.48, legWidth: 0.38, quad: true, fingers: 3 },
  ankylosaurus: { ...BASE, hip: 1.22, torso: 3.2, width: 1.18, depth: 0.69, neck: 0.45, rise: -0.28, skull: 0.9, skullWidth: 0.43, skullHeight: 0.29, tail: 2.85, upper: 0.55, lower: 0.52, meta: 0.2, arms: 1.15, legWidth: 0.3, quad: true, fingers: 4 },
  pteranodon: { ...BASE, hip: 0.7, torso: 1.05, width: 0.22, depth: 0.25, neck: 0.48, rise: 0.15, skull: 1.25, skullWidth: 0.1, skullHeight: 0.12, tail: 0.16, upper: 0.3, lower: 0.28, meta: 0.12, arms: 0.7, legWidth: 0.07, fingers: 3 },
};

const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
function group(parent: THREE.Object3D, name: string, x = 0, y = 0, z = 0) {
  const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); parent.add(g); return g;
}
function addMesh(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, name: string) {
  const m = new THREE.Mesh(geometry, material); m.name = name; m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}

/** One shared anatomy source for Earth animals and Iron's optional natural shell.
 * The model is a research-informed parametric reconstruction, not a scan or a
 * mechanical transform. Existing applications retain their own simulation.
 */
export function createPaleoCreature(species: PaleoSpeciesId, options: PaleoOptions = {}): PaleoCreature {
  if (!isPaleoSpeciesId(species)) throw new Error(`Unsupported paleo species: ${String(species)}`);
  const profile = PROFILES[species];
  if (!profile) throw new Error(`Unsupported paleo species: ${species}`);
  const p = { ...profile }, detail = options.detail ?? 'near', near = detail === 'near', far = detail === 'far';
  const native = (NATIVE_PALEO_SPECIES as readonly string[]).includes(species);
  const radial = near ? 40 : far ? 8 : 20, subdivisions = near ? 6 : far ? 1 : 3;
  const materials = options.materials ?? createPaleoMaterials(species, detail);
  const skin = materials.skin.clone();
  if (options.tint !== undefined) skin.color.lerp(new THREE.Color(options.tint), 0.12);
  const palette = PALETTES[species];
  const baseColor = new THREE.Color(palette[1]);
  const period = skin.userData.surfacePeriodMeters as number;
  const root = new THREE.Group(); root.name = `paleo:${species}`;
  const skeletons = new Set<THREE.Skeleton>();
  root.userData = { species, source: 'shared/paleo', reconstruction: 'research-informed procedural interpretation', forward: '+Z', units: 'metres', detail, nativeRefinement: native ? '2026-11' : undefined };
  const body = group(root, 'pelvis-and-thorax', 0, p.hip, 0);
  const rear = -p.torso * 0.43, shoulder = p.torso * 0.46;
  const shoulderLift = p.quad ? p.arms - p.hip + p.depth * 0.19 : 0;
  const tail1 = group(body, 'tail-base', 0, p.depth * 0.07, rear);
  const tail2 = group(tail1, 'tail-middle', 0, 0.03, -p.tail * 0.35);
  const tail3 = group(tail2, 'tail-tip', 0, 0.03, -p.tail * 0.35);
  const neck1 = group(body, 'neck-base', 0, p.depth * 0.1 + shoulderLift, shoulder);
  const neck2 = group(neck1, 'neck-upper', 0, p.rise * 0.52, p.neck * 0.48);
  const head = group(neck2, 'skull', 0, p.rise * 0.48, p.neck * 0.52);
  const jaw = group(head, 'mandible', 0, -p.skullHeight * 0.42, p.skull * 0.05);
  // Deforming mantle shares one surface from tail tip to nape; smooth weights
  // bridge the pivots instead of exposing intersecting cylinder seams.
  const joints = [tail3, tail2, tail1, body, neck1, neck2, head];
  const bones = joints.map((j, i) => { const b = new THREE.Bone(); b.name = `mantle-${i}`; j.add(b); return b; });
  const tailDepth = species === 'spinosaurus' ? p.depth * 0.7 : p.depth * 0.34;
  const neckNarrow = species === 'brachiosaurus' ? 0.22 : species === 'struthiomimus' ? 0.26 : species === 'edmontosaurus' ? 0.33 : species === 'albertosaurus' ? 0.41 : 0.5;
  const sections: Section[] = [
    { z: rear - p.tail, y: p.hip + 0.13, rx: 0.008, top: 0.014, bone: 0 },
    { z: rear - p.tail * 0.82, y: p.hip + 0.12, rx: p.width * 0.09, top: tailDepth * 0.34, bone: 0 },
    { z: rear - p.tail * 0.64, y: p.hip + 0.1, rx: p.width * 0.18, top: tailDepth * 0.58, bone: 0.6 },
    { z: rear - p.tail * 0.36, y: p.hip + 0.07, rx: p.width * 0.33, top: tailDepth, bone: 1 },
    { z: rear - p.tail * 0.14, y: p.hip + 0.05, rx: p.width * 0.5, top: p.depth * 0.52, bone: 1.8 },
    { z: rear, y: p.hip + 0.04, rx: p.width * 0.75, top: p.depth * 0.79, bottom: p.depth * 0.65, bone: 2.6 },
    { z: -p.torso * 0.2, y: p.hip + 0.12, rx: p.width * 0.94, top: p.depth * 0.93, bottom: p.depth * 0.84, bone: 3 },
    { z: p.torso * 0.13, y: p.hip + 0.15 + shoulderLift * 0.45, rx: p.width, top: p.depth, bottom: p.depth * 0.94, bone: 3 },
    { z: shoulder, y: p.hip + p.depth * 0.1 + shoulderLift, rx: p.width * 0.63, top: p.depth * 0.71, bottom: p.depth * 0.69, bone: 3.7 },
    { z: shoulder + p.neck * 0.27, y: p.hip + p.depth * 0.1 + shoulderLift + p.rise * 0.23, rx: p.width * 0.45, top: p.depth * 0.54, bottom: p.depth * 0.44, bone: 4 },
    { z: shoulder + p.neck * 0.55, y: p.hip + p.depth * 0.1 + shoulderLift + p.rise * 0.6, rx: p.width * neckNarrow, top: p.depth * neckNarrow * 1.15, bone: 5 },
    { z: shoulder + p.neck, y: p.hip + p.depth * 0.1 + shoulderLift + p.rise, rx: p.skullWidth * 0.8, top: p.skullHeight * 0.7, bottom: p.skullHeight * 0.55, bone: 6 },
  ];
  if (species === 'struthiomimus') {
    // A sigmoid cervical outline with a narrow throat; these three sections
    // replace the straight generic neck without changing the host's joints.
    Object.assign(sections[8], { rx: p.width * 0.52, top: p.depth * 0.5, bottom: p.depth * 0.4 });
    Object.assign(sections[9], { z: shoulder + p.neck * 0.14, y: p.hip + p.depth * 0.1 + p.rise * 0.28, rx: p.width * 0.29, top: p.depth * 0.32, bottom: p.depth * 0.26 });
    Object.assign(sections[10], { z: shoulder + p.neck * 0.43, y: p.hip + p.depth * 0.1 + p.rise * 0.79, rx: p.width * 0.23, top: p.depth * 0.25, bottom: p.depth * 0.23 });
  }
  if (native) {
    // A large circular section perpendicular to a rapidly turning centreline
    // folds into its neighbour. Keep the chest in sagittal planes and only
    // rotate the frame once the neck has narrowed; the bones are unchanged.
    sections.forEach((section, i) => { section.frameBlend = i < 8 ? 0 : i === 8 ? 0.12 : i === 9 ? 0.48 : 1; });
    // Bury the mantle's terminal cap inside the skull, so the nape has no
    // visible cut ring when the head turns or the neck lowers to drink.
    sections.push({ z: shoulder + p.neck + p.skull * 0.2, y: p.hip + p.depth * 0.1 + shoulderLift + p.rise, rx: p.skullWidth * 0.61, top: p.skullHeight * 0.53, bottom: p.skullHeight * 0.4, bone: 6, frameBlend: 0.2 });
  }
  const mantleGeometry = loftGeometry(sections, species, native ? radial : near ? 32 : 16, native ? subdivisions : near ? 5 : 3, period);
  if (native && !far) sculptNativeMantle(mantleGeometry, species, p, radial);
  if (native) clampLongitudinalSpan(mantleGeometry, rear - p.tail, shoulder + p.neck + p.skull * 0.2);
  const mantle = new THREE.SkinnedMesh(mantleGeometry, skin); mantle.name = 'continuous-muscle-and-skin';
  mantle.castShadow = mantle.receiveShadow = true; mantle.frustumCulled = false; root.add(mantle);
  root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(bones); skeletons.add(skeleton); mantle.bind(skeleton);

  const hadrosaur = species === 'edmontosaurus' || species === 'parasaurolophus';
  const beaked = hadrosaur || ['triceratops', 'stegosaurus', 'ankylosaurus', 'struthiomimus', 'pteranodon'].includes(species);
  const tyrant = species === 'tyrannosaurus' || species === 'albertosaurus';
  const snoutWidth = species === 'edmontosaurus' ? 1.17 : hadrosaur ? 0.86 : species === 'triceratops' ? 0.24 : species === 'pteranodon' ? 0.025 : tyrant ? 0.72 : 0.55;
  const skullSections: Section[] = [
    { z: -p.skull * 0.13, y: 0, rx: p.skullWidth * 0.7, top: p.skullHeight * 0.8, bottom: p.skullHeight * 0.46 },
    { z: p.skull * 0.16, y: p.skullHeight * 0.02, rx: p.skullWidth, top: p.skullHeight * (tyrant ? 0.84 : 1), bottom: p.skullHeight * 0.55, roundness: tyrant ? 0.62 : 1 },
    { z: p.skull * 0.43, y: p.skullHeight * 0.01, rx: p.skullWidth * (tyrant ? 0.84 : 0.76), top: p.skullHeight * (tyrant ? 0.78 : 0.75), bottom: p.skullHeight * 0.4, roundness: tyrant ? 0.62 : 1 },
    { z: p.skull * 0.76, y: -p.skullHeight * 0.04, rx: p.skullWidth * snoutWidth, top: p.skullHeight * (beaked ? 0.28 : tyrant ? 0.71 : 0.56), bottom: p.skullHeight * 0.31, roundness: tyrant ? 0.62 : 1 },
    { z: p.skull, y: -p.skullHeight * 0.08, rx: p.skullWidth * snoutWidth * 0.83, top: p.skullHeight * (tyrant ? 0.48 : 0.19), bottom: p.skullHeight * 0.27, roundness: tyrant ? 0.65 : 1 },
    { z: p.skull * 1.025, y: -p.skullHeight * 0.08, rx: p.skullWidth * snoutWidth * 0.62, top: p.skullHeight * (tyrant ? 0.31 : 0.07), bottom: p.skullHeight * 0.19, roundness: tyrant ? 0.7 : 1 },
  ];
  const resolvedSkullSections = nativeSkullSections(species, p) ?? skullSections;
  const skullGeometry = loftGeometry(resolvedSkullSections, species, native ? radial : near ? 32 : 18, native ? subdivisions : 5, period, native ? 'upright' : 'tangent', native ? shoulder + p.neck : 0);
  if (native) sculptNativeSkull(skullGeometry, species, p);
  if (native) clampLongitudinalSpan(skullGeometry, resolvedSkullSections[0].z, resolvedSkullSections.at(-1)!.z);
  if (native) blendNativeAttachment(skullGeometry, mantleGeometry, head.getWorldPosition(new THREE.Vector3()), p.skullWidth * .38,
    point => 1 - THREE.MathUtils.smoothstep(point.z, -p.skull * .12, p.skull * .2));
  addMesh(head, skullGeometry, skin, 'soft-tissue-skull');
  const jawSections: Section[] = [
    { z: 0, y: -0.02, rx: p.skullWidth * 0.76, top: p.skullHeight * 0.16, bottom: p.skullHeight * 0.51, roundness: 0.8 },
    { z: p.skull * 0.4, y: -p.skullHeight * 0.03, rx: p.skullWidth * 0.67, top: p.skullHeight * 0.15, bottom: p.skullHeight * (tyrant ? 0.41 : 0.28), roundness: 0.8 },
    { z: p.skull * 0.78, y: p.skullHeight * 0.04, rx: p.skullWidth * snoutWidth * 0.81, top: p.skullHeight * 0.1, bottom: p.skullHeight * 0.16 },
    { z: p.skull * 0.96, y: p.skullHeight * 0.08, rx: p.skullWidth * snoutWidth * 0.66, top: 0.025, bottom: 0.03 },
  ];
  const resolvedJawSections = nativeJawSections(species, p) ?? jawSections;
  const jawGeometry = loftGeometry(resolvedJawSections, species, native ? near ? 28 : far ? 8 : 14 : near ? 24 : 12, native ? subdivisions : 4, period, native ? 'upright' : 'tangent', native ? shoulder + p.neck + p.skull * .05 : 0);
  if (native) clampLongitudinalSpan(jawGeometry, resolvedJawSections[0].z, p.skull * 1.01);
  addMesh(jaw, jawGeometry, skin, 'jaw-muscle-and-lip');
  if (native) addNativeFace(species, p, head, jaw, materials, skin, near, far);
  // Lip line, nostril opening, eye socket, eyelid rim and corneal highlight are
  // geometric features. Teeth sit inside the closed mouth, never on its exterior.
  for (const side of [-1, 1]) {
    if (!native) {
    const eyeSize = p.skullHeight * 0.086;
    const eyeCenter = v3(side * p.skullWidth * 0.92, p.skullHeight * 0.33, p.skull * 0.24);
    const socket = addMesh(head, tintGeometry(new THREE.SphereGeometry(eyeSize * 1.65, 14, 10), baseColor.clone().multiplyScalar(0.67)), skin, 'orbital-soft-tissue');
    socket.position.copy(eyeCenter); socket.scale.set(0.52, 0.83, 1.2);
    const eye = addMesh(head, new THREE.SphereGeometry(eyeSize, 16, 12), materials.eye, 'cornea');
    eye.position.copy(eyeCenter).add(v3(side * eyeSize * 0.44, 0, eyeSize * 0.06)); eye.scale.set(0.62, 1, 1);
    const pupil = addMesh(head, new THREE.SphereGeometry(eyeSize * 0.51, 12, 8), materials.pupil, 'round-pupil-interpretation');
    pupil.position.copy(eye.position).add(v3(side * eyeSize * 0.53, 0, eyeSize * 0.08)); pupil.scale.set(0.32, 1, 1);
    const nostril = addMesh(head, new THREE.SphereGeometry(p.skullHeight * 0.069, 12, 8), materials.mouth, 'nostril');
    nostril.position.set(side * p.skullWidth * snoutWidth * 0.91, p.skullHeight * 0.12, p.skull * 0.78); nostril.scale.set(0.3, 0.55, 1.4);
    const lipPoints = [v3(side * p.skullWidth * 0.79, -p.skullHeight * 0.39, p.skull * 0.2), v3(side * p.skullWidth * 0.6, -p.skullHeight * 0.28, p.skull * 0.62), v3(side * p.skullWidth * snoutWidth * 0.78, -p.skullHeight * 0.27, p.skull * 0.96)];
    addMesh(head, curvedTaper(lipPoints, [0.008, 0.007, 0.003], 6), materials.mouth, 'closed-mouth-line');
    }
    if (!beaked && (!native || near)) {
      const teeth = near ? 12 : 7;
      for (let i = 0; i < teeth; i++) {
        const t = i / (teeth - 1), z = p.skull * (0.33 + t * 0.55), radius = p.skullHeight * 0.041;
        const tooth = addMesh(head, new THREE.ConeGeometry(radius, p.skullHeight * 0.27, 7), materials.tooth, 'internal-upper-tooth');
        tooth.rotation.z = Math.PI; tooth.position.set(side * p.skullWidth * (0.43 - t * 0.2), -p.skullHeight * 0.19, z);
        const lower = addMesh(jaw, new THREE.ConeGeometry(radius * 0.8, p.skullHeight * 0.18, 7), materials.tooth, 'internal-lower-tooth');
        lower.position.set(side * p.skullWidth * (0.48 - t * 0.18), p.skullHeight * 0.11, z - p.skull * 0.05);
      }
    }
  }
  if (!far) {
    const tongue = addMesh(jaw, new THREE.SphereGeometry(1, native && !near ? 10 : 16, 8), materials.mouth, 'mouth-floor');
    tongue.scale.set(p.skullWidth * 0.54, p.skullHeight * 0.07, p.skull * 0.35); tongue.position.set(0, 0.015, p.skull * 0.49);
  }

  const limbSurfaces = new Map<THREE.Group, THREE.SkinnedMesh>();
  function buildLeg(side: number, fore: boolean): PaleoLeg {
    const arm = fore && !p.quad, upperLen = fore ? p.arms * 0.47 : p.upper, lowerLen = fore ? p.arms * 0.39 : p.lower, metaLen = fore ? p.arms * 0.14 : p.meta;
    const thickness = p.legWidth * (arm ? species === 'struthiomimus' ? 0.36 : 0.23 : fore ? 0.68 : 1);
    const hip = group(body, fore ? `fore-${side}` : `hind-${side}`, side * p.width * (fore ? 0.74 : 0.8), fore ? shoulderLift - p.depth * 0.19 : 0.04, fore ? shoulder * 0.84 : -p.torso * 0.19);
    const knee = group(hip, 'knee-or-elbow', 0, -upperLen, 0), ankle = group(knee, 'ankle-or-wrist', 0, -lowerLen, 0), foot = group(ankle, 'digits', 0, -metaLen, 0);
    if (arm) { hip.rotation.x = 0.5; knee.rotation.x = -1.05; foot.rotation.z = side * Math.PI / 2; }
    else if (p.quad && fore) { hip.rotation.x = -0.06; knee.rotation.x = 0.12; ankle.rotation.x = -0.06; }
    else { hip.rotation.x = -0.36; knee.rotation.x = 0.76; ankle.rotation.x = -0.4; }
    root.updateMatrixWorld(true);
    const points = [hip, knee, ankle, foot].map(j => body.worldToLocal(j.getWorldPosition(new THREE.Vector3())));
    const [h, k, a, f] = points;
    const upperBulge = h.clone().lerp(k, 0.26), calf = k.clone().lerp(a, 0.37);
    const limbSections: Section[] = [
      { y: h.y + thickness * 0.62, z: h.z, rx: thickness * 0.35, top: thickness * 0.4, bone: 0 },
      { y: h.y, z: h.z, rx: thickness * 1.02, top: thickness * 1.18, bone: 0 },
      { y: upperBulge.y, z: upperBulge.z, rx: thickness * 1.1, top: thickness * 1.23, bone: 0.1 },
      { y: k.y, z: k.z, rx: thickness * 0.54, top: thickness * 0.63, bone: 1 },
      { y: calf.y, z: calf.z, rx: thickness * 0.5, top: thickness * 0.59, bone: 1.35 },
      { y: a.y, z: a.z, rx: thickness * 0.28, top: thickness * 0.32, bone: 2 },
      { y: f.y + thickness * 0.12, z: f.z, rx: thickness * 0.29, top: thickness * 0.35, bone: 3 },
    ];
    if (native) {
      // The muscle root narrows and recedes into the flank. This shapes only
      // the skin; the ecological rig's shoulder/hip controls remain identical.
      const inset = arm ? p.width * 0.2 + thickness * 0.25 : thickness * 0.72;
      Object.assign(limbSections[0], { x: -side * inset, y: h.y + thickness * 0.78, rx: thickness * 0.18, top: thickness * 0.25 });
      Object.assign(limbSections[1], { x: -side * (arm ? p.width * 0.1 : thickness * 0.48), rx: thickness * 0.66, top: thickness * 0.78 });
      Object.assign(limbSections[2], { x: -side * (arm ? p.width * 0.04 : thickness * 0.18), rx: thickness * 0.9, top: thickness });
    }
    const limbGeometry = loftGeometry(limbSections, species, native ? near ? 28 : far ? 8 : 16 : near ? 24 : 14, native ? subdivisions : near ? 5 : 3, period);
    if (native) blendNativeAttachment(limbGeometry, mantleGeometry, v3(hip.position.x, p.hip, 0), thickness * .85,
      point => THREE.MathUtils.smoothstep(point.y, h.y - upperLen * .7, h.y - upperLen * .18));
    const limb = new THREE.SkinnedMesh(limbGeometry, skin);
    limb.name = 'continuous-limb-muscle-and-skin'; limb.position.x = hip.position.x;
    limb.castShadow = limb.receiveShadow = true; limb.frustumCulled = false; body.add(limb);
    const limbBones = [hip, knee, ankle, foot].map((j, i) => { const b = new THREE.Bone(); b.name = `limb-skin-${i}`; j.add(b); return b; });
    root.updateMatrixWorld(true);
    const limbSkeleton = new THREE.Skeleton(limbBones); skeletons.add(limbSkeleton); limb.bind(limbSkeleton); limbSurfaces.set(hip, limb);
    if (species === 'edmontosaurus') {
      addEdmontosaurusFoot(foot, fore, side, p, materials, skin, near, far);
      foot.userData.supportY = -thickness * 0.14;
      return { hip, knee, ankle, foot, upperLen, lowerLen, metaLen };
    }
    const digits = arm ? (p.fingers ?? 3) : p.quad && !hadrosaur ? 4 : 3;
    const digitLen = arm ? p.arms * 0.2 : p.legWidth * 1.2;
    const pad = addMesh(foot, tintGeometry(new THREE.SphereGeometry(1, far ? 8 : 14, far ? 6 : 10), baseColor.clone().lerp(new THREE.Color(palette[2]), 0.25)), skin, 'plantar-pad');
    pad.scale.set(thickness * 0.47, thickness * 0.21, digitLen * 0.33); pad.position.y = thickness * 0.13;
    if (native) foot.userData.supportY = -thickness * 0.08;
    for (let digit = 0; digit < digits; digit++) {
      const spread = (digit - (digits - 1) / 2) * (arm ? 0.22 : 0.26), l = digitLen * (digit === 1 ? 1.13 : 0.92);
      const tip = v3(Math.sin(spread) * l, thickness * 0.12, Math.cos(spread) * l);
      const toeG = curvedTaper([v3(0, thickness * 0.15, 0), v3(tip.x * 0.5, thickness * 0.2, tip.z * 0.55), tip], [thickness * 0.16, thickness * 0.14, thickness * 0.09], near ? 10 : far ? 4 : 6, far ? 4 : undefined);
      tintGeometry(toeG, baseColor); addMesh(foot, toeG, skin, arm ? 'inward-facing-finger' : 'load-bearing-toe');
      if (p.quad && !arm) {
        const hoof = addMesh(foot, new THREE.BoxGeometry(thickness * 0.23, thickness * 0.19, l * 0.22, 1, 1, 1), materials.keratin, 'flat-bottom-hoof');
        hoof.position.copy(tip); hoof.rotation.y = spread;
      } else {
        const sickle = species === 'velociraptor' && !arm && digit === 0;
        const claw = curvedTaper([tip, tip.clone().add(v3(0, sickle ? l * 0.42 : -0.01, l * 0.19)), tip.clone().add(v3(0, sickle ? l * 0.37 : -thickness * 0.09, l * 0.37))], [thickness * 0.1, thickness * 0.07, 0.001], far ? 4 : 8, far ? 4 : undefined);
        addMesh(foot, claw, materials.keratin, sickle ? 'raised-second-toe-sickle' : 'keratin-claw');
      }
    }
    return { hip, knee, ankle, foot, upperLen, lowerLen, metaLen };
  }
  const hindL = buildLeg(-1, false), hindR = buildLeg(1, false), foreL = buildLeg(-1, true), foreR = buildLeg(1, true);

  const featureMaterial = materials.keratin;
  const taper = (parent: THREE.Object3D, name: string, points: THREE.Vector3[], radii: number[]) => addMesh(parent, curvedTaper(points, radii, near ? 16 : 10), featureMaterial, name);
  function plate(parent: THREE.Object3D, name: string, width: number, height: number, thickness: number, position: THREE.Vector3, color = palette[1]) {
    const shape = new THREE.Shape(); shape.moveTo(-width * 0.5, 0); shape.quadraticCurveTo(-width * 0.64, height * 0.5, -width * 0.08, height); shape.quadraticCurveTo(width * 0.44, height * 0.72, width * 0.5, 0); shape.closePath();
    const g = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: true, bevelThickness: thickness * 0.25, bevelSize: thickness * 0.3, bevelSegments: 2, steps: 1, curveSegments: near ? 10 : 5 });
    g.translate(0, 0, -thickness / 2); g.rotateY(Math.PI / 2); tintGeometry(g, new THREE.Color(color));
    const mesh = addMesh(parent, g, skin, name); mesh.position.copy(position); return mesh;
  }
  if (species === 'triceratops') {
    // Expanded parietal/squamosal frill, two brow horns and one nasal horn.
    const frillG = new THREE.SphereGeometry(1, near ? 32 : 18, 16); tintGeometry(frillG, baseColor);
    const frill = addMesh(head, frillG, skin, 'bony-frill-with-soft-cover'); frill.scale.set(p.skullWidth * 1.75, p.skullHeight * 1.8, 0.13); frill.position.set(0, p.skullHeight * 0.52, -0.13); frill.rotation.x = -0.28;
    for (const side of [-1, 1]) taper(head, 'brow-horn', [v3(side * 0.43, 0.4, 0.17), v3(side * 0.48, 1.06, 0.8), v3(side * 0.44, 1.24, 1.48)], [0.17, 0.09, 0.003]);
    taper(head, 'nasal-horn', [v3(0, 0.22, 1.14), v3(0, 0.63, 1.3), v3(0, 0.7, 1.43)], [0.13, 0.07, 0.002]);
    for (let i = 0; i < 13; i++) { const a = i / 12 * Math.PI; taper(head, 'frill-margin', [v3(Math.cos(a) * 1.04, Math.sin(a) * 0.89 + 0.25, -0.1), v3(Math.cos(a) * 1.12, Math.sin(a) * 1.01 + 0.25, -0.14)], [0.065, 0.002]); }
  }
  if (species === 'stegosaurus') {
    for (let i = 0; i < 13; i++) {
      const t = i / 12, z = -p.torso * 0.63 + t * p.torso * 1.2;
      const h = 0.35 + 0.86 * Math.sin(t * Math.PI);
      plate(body, 'alternating-dorsal-plate', h * 0.64, h, 0.055, v3((i % 2 ? 1 : -1) * 0.18, p.depth * (0.77 + 0.2 * Math.sin(t * Math.PI)), z), 0x8b7257);
    }
    for (const side of [-1, 1]) for (let i = 0; i < 2; i++) taper(tail3, 'tail-spike', [v3(side * 0.1, 0.07, -0.22 - i * 0.35), v3(side * 0.64, 0.38, -0.31 - i * 0.42), v3(side * 0.9, 0.47, -0.4 - i * 0.48)], [0.13, 0.06, 0.002]);
  }
  if (species === 'ankylosaurus') {
    for (let row = 0; row < 5; row++) for (let col = 0; col < 7; col++) {
      const x = (row - 2) * 0.41, z = (col - 3) * 0.37;
      const g = new THREE.SphereGeometry(1, near ? 12 : 8, 6); tintGeometry(g, baseColor.clone().multiplyScalar((row + col) % 2 ? 1.12 : 0.91));
      const osteoderm = addMesh(body, g, skin, 'keeled-osteoderm'); osteoderm.scale.set(0.25, 0.16 + (row === 2 ? 0.06 : 0), 0.28); osteoderm.position.set(x, p.depth * Math.sqrt(Math.max(0.05, 1 - x * x / (p.width * p.width))) + 0.13, z);
    }
    for (const side of [-1, 1]) for (let i = 0; i < 5; i++) taper(body, 'lateral-armour', [v3(side * 0.91, 0.27, -1.1 + i * 0.5), v3(side * 1.38, 0.35, -1.18 + i * 0.5)], [0.15, 0.003]);
    const club = addMesh(tail3, tintGeometry(new THREE.SphereGeometry(1, 20, 14), baseColor), skin, 'terminal-tail-club'); club.position.z = -p.tail * 0.27; club.scale.set(0.5, 0.27, 0.4);
  }
  if (species === 'parasaurolophus') taper(head, 'hollow-bony-crest-exterior', [v3(0, 0.24, 0.25), v3(0, 0.79, -0.33), v3(0, 0.9, -1.2), v3(0, 0.7, -1.68)], [0.17, 0.16, 0.1, 0.025]);
  if (species === 'dilophosaurus') for (const side of [-1, 1]) plate(head, 'paired-cranial-crest', 0.87, 0.44, 0.04, v3(side * 0.19, 0.17, 0.38), 0x8f6950);
  if (species === 'allosaurus') for (const side of [-1, 1]) plate(head, 'lacrimal-ridge', 0.3, 0.22, 0.06, v3(side * 0.3, 0.36, 0.29));
  if (species === 'spinosaurus') {
    const sailShape = new THREE.Shape(); sailShape.moveTo(-1.55, 0.55); sailShape.bezierCurveTo(-1.3, 2.4, 0.1, 2.65, 1.6, 0.57); sailShape.lineTo(-1.55, 0.55);
    const g = new THREE.ExtrudeGeometry(sailShape, { depth: 0.055, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2, curveSegments: 20 }); g.rotateY(Math.PI / 2); tintGeometry(g, new THREE.Color(0x88745c)); addMesh(body, g, skin, 'neural-spine-sail');
  }
  if (species === 'edmontosaurus') addEdmontosaurusCrest(root, mantleGeometry, skeleton, p, skin, radial, subdivisions, detail);
  // Feather vanes are geometry with a central shaft and curved cross-section.
  // They follow the arm/tail joints; no billboard spray, no feathered pterosaur wing.
  if (species === 'velociraptor') {
    function feather(parent: THREE.Object3D, start: THREE.Vector3, end: THREE.Vector3, width: number, name: string) {
      const direction = end.clone().sub(start), across = v3(1, 0, 0), verts: number[] = [], indices: number[] = [], uvs: number[] = [];
      for (let i = 0; i <= 7; i++) {
        const t = i / 7, center = start.clone().addScaledVector(direction, t), w = Math.sin(Math.PI * t) * width;
        for (const side of [-1, 0, 1]) { const v = center.clone().addScaledVector(across, side * w); v.y += (1 - Math.abs(side)) * w * 0.12; verts.push(v.x, v.y, v.z); uvs.push((side + 1) / 2, t); }
        if (i < 7) for (let j = 0; j < 2; j++) { const k = i * 3 + j; indices.push(k, k + 3, k + 1, k + 1, k + 3, k + 4); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(indices); g.computeVertexNormals(); addMesh(parent, g, materials.feather, name);
    }
    for (const [leg, side] of [[foreL, -1], [foreR, 1]] as const) for (let i = 0; i < (near ? 15 : 9); i++) {
      const t = i / (near ? 14 : 8); feather(leg.knee, v3(side * 0.015, -t * leg.lowerLen, 0), v3(side * (0.16 + t * 0.13), -t * leg.lowerLen - 0.13, -(0.36 + 0.25 * Math.sin(t * Math.PI))), 0.045, 'pennaceous-forearm-feather');
    }
    for (let i = 0; i < (near ? 180 : 60); i++) {
      const t = i / (near ? 180 : 60), a = i * 2.399963, z = THREE.MathUtils.lerp(rear + 0.05, shoulder, t), x = Math.sin(a) * p.width * 0.95;
      const y = Math.cos(a) * p.depth * 0.95 + 0.15;
      feather(body, v3(x, y, z), v3(x * 1.05, y * 1.03, z - 0.18), near ? 0.039 : 0.053, 'contour-plumage');
    }
    for (let i = 0; i < 13; i++) { const t = (i - 6) / 6; feather(tail3, v3(t * 0.03, 0.01, -p.tail * 0.22), v3(t * 0.3, 0.03, -p.tail * 0.39 + Math.abs(t) * 0.1), 0.055, 'tail-feather-interpretation'); }
  }
  if (species === 'struthiomimus') addStruthiomimusPlumage(p, body, mantleGeometry, skeleton, radial, [foreL, foreR], materials, near, far);
  if (species === 'pteranodon') {
    // A membranous wing supported by the elongated fourth digit, not feathers.
    for (const side of [-1, 1]) {
      const wing = group(body, `membrane-wing-${side}`, side * 0.15, 0.1, 0.2);
      const outline = [v3(0, 0, 0), v3(side * 0.55, 0.08, 0.16), v3(side * 1.12, 0.12, 0.08), v3(side * 2.65, 0.05, -0.5), v3(side * 1.72, -0.12, -0.72), v3(side * 0.65, -0.12, -0.61), v3(0, -0.2, -0.55)];
      const positions: number[] = [], indices: number[] = [], uvs: number[] = [];
      const center = v3(side * 0.6, -0.13, -0.3); positions.push(center.x, center.y, center.z); uvs.push(0.3, 0.5);
      outline.forEach((p, i) => { positions.push(p.x, p.y, p.z); uvs.push(Math.abs(p.x) / 2.7, (p.z + 0.8)); indices.push(0, i + 1, (i + 1) % outline.length + 1); });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(indices); g.computeVertexNormals(); tintGeometry(g, new THREE.Color(0xb2a185));
      const membraneMat = skin.clone(); membraneMat.side = THREE.DoubleSide; membraneMat.roughness = 0.85; membraneMat.normalScale.setScalar(0.08);
      addMesh(wing, g, membraneMat, 'continuous-wing-membrane'); taper(wing, 'elongated-fourth-digit', outline.slice(0, 4), [0.065, 0.048, 0.023, 0.002]);
    }
    plate(head, 'backward-cranial-crest', 0.88, 0.33, 0.035, v3(0, 0.06, -0.26));
  }

  // Size calibration happens in geometry/anchor space, so root.scale remains
  // available to the host's individual-size variance and wetland/footprint code.
  // Resting support is checked at the actual pads, not at one overall AABB.
  root.updateMatrixWorld(true);
  for (const leg of [hindL, hindR, ...(p.quad ? [foreL, foreR] : [])]) {
    const padFloor = native
      ? leg.foot.localToWorld(v3(0, leg.foot.userData.supportY as number, 0)).y
      : new THREE.Box3().setFromObject(leg.foot, true).min.y;
    leg.hip.position.y -= padFloor;
    limbSurfaces.get(leg.hip)!.geometry.translate(0, -padFloor, 0);
  }
  const refreshSkins = () => {
    root.updateMatrixWorld(true);
    skeletons.forEach(s => s.calculateInverses());
    root.traverse(o => { if (o instanceof THREE.SkinnedMesh) { o.bind(o.skeleton); o.computeBoundingBox(); o.computeBoundingSphere(); } });
  };
  refreshSkins();
  const bounds = new THREE.Box3().setFromObject(root, true), size = bounds.getSize(new THREE.Vector3());
  const catalog = getPaleoSpecies(species);
  if (!catalog) throw new Error(`Missing paleo catalog entry: ${species}`);
  const target = species === 'pteranodon' ? catalog.wingspanMeters ?? 6 : catalog.lengthMeters ?? size.z;
  // Native endpoints are fixed sagittal planes, so all LODs share exactly
  // the same metres, bone translations and support offsets. No LOD-derived
  // AABB may rescale an animal when it approaches the camera.
  const referenceSpan = native ? shoulder + p.neck + p.skull * 1.06 - (rear - p.tail) : species === 'pteranodon' ? size.x : size.z;
  const factor = target / referenceSpan;
  root.userData.calibrationFactor = factor;
  const scaled = new Set<THREE.BufferGeometry>();
  root.traverse(o => {
    o.position.multiplyScalar(factor);
    const m = o as THREE.Mesh;
    if (m.geometry && !scaled.has(m.geometry)) { m.geometry.scale(factor, factor, factor); scaled.add(m.geometry); }
  });
  // Geometry scaling and object scaling are separate: primitives with a local
  // dimensional scale above still receive the same global metre conversion.
  for (const leg of [hindL, hindR, foreL, foreR]) { leg.upperLen *= factor; leg.lowerLen *= factor; leg.metaLen *= factor; }
  refreshSkins();
  const ground = native ? 0 : new THREE.Box3().setFromObject(root, true).min.y;
  // Ground the foot pads once. Subsequent movement is owned by the caller.
  body.position.y -= ground;
  mantle.geometry.translate(0, -ground, 0);
  refreshSkins();
  if (native) {
    // The host animates groups, not these children. Static geometry can be
    // merged within a joint without merging or replacing any control object.
    const parents: THREE.Object3D[] = []; root.traverse(o => parents.push(o));
    for (const parent of parents) {
      const batches = new Map<THREE.Material, THREE.Mesh[]>();
      for (const child of parent.children) {
        if (!(child instanceof THREE.Mesh) || child instanceof THREE.SkinnedMesh || Array.isArray(child.material)) continue;
        if (!far && !child.name.startsWith('internal-')) continue;
        const batch = batches.get(child.material) ?? []; batch.push(child); batches.set(child.material, batch);
      }
      for (const [material, meshes] of batches) {
        if (meshes.length < 2) continue;
        const parts = meshes.map(mesh => {
          mesh.updateMatrix(); const g = mesh.geometry.clone().applyMatrix4(mesh.matrix), count = g.getAttribute('position').count;
          for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(name)) g.deleteAttribute(name);
          if (!g.hasAttribute('uv')) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
          if (!g.hasAttribute('color')) g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(count * 3).fill(1), 3));
          return g;
        });
        const combined = addMesh(parent, mergeGeometryParts(parts), material, far ? `far-joint-surface:${material.name || material.type}` : meshes[0].name);
        combined.userData.mergedParts = meshes.length;
        for (const mesh of meshes) { mesh.removeFromParent(); mesh.geometry.dispose(); }
        parts.forEach(g => g.dispose());
      }
    }
  }
  const hipHeight = body.position.y, bodyLength = target;
  root.scale.setScalar(options.scale ?? 1);
  const bodyRestY = hipHeight, neckRest = neck1.rotation.x;
  let stride = 0, disposed = false;
  function update(time: number, dt: number, pose: PaleoPose = {}) {
    if (disposed) return;
    const speed = Math.max(0, Math.min(8, pose.speed ?? 0)), amount = Math.min(1, speed / Math.max(1, target * 0.3));
    stride += Math.min(0.1, Math.max(0, dt)) * (0.8 + amount * 5.2) * (amount > 0.01 ? 1 : 0);
    body.position.y = bodyRestY + Math.sin(time * 1.65) * target * 0.0015 + Math.cos(stride * 2) * amount * target * 0.002;
    const animate = (leg: PaleoLeg, phase: number, fore: boolean) => {
      if (fore && !p.quad) return;
      const swing = Math.sin(phase) * amount, lift = Math.max(0, Math.cos(phase)) * amount;
      leg.hip.rotation.x = (fore ? -0.06 : -0.36) - swing * 0.38;
      leg.knee.rotation.x = (fore ? 0.12 : 0.76) + lift * 0.4;
      leg.ankle.rotation.x = (fore ? -0.06 : -0.4) - lift * 0.21;
      leg.foot.rotation.x = -(leg.hip.rotation.x + leg.knee.rotation.x + leg.ankle.rotation.x);
    };
    animate(hindL, stride, false); animate(hindR, stride + Math.PI, false);
    animate(foreL, stride + Math.PI * 0.8, true); animate(foreR, stride - Math.PI * 0.2, true);
    tail1.rotation.y = -Math.sin(stride) * amount * 0.06 + Math.sin(time * 0.55) * 0.012;
    tail2.rotation.y = Math.sin(time * 0.7 - 0.3) * 0.018;
    tail3.rotation.y = Math.sin(time * 0.65 - 0.6) * 0.025;
    neck1.rotation.x = neckRest + Math.sin(time * 0.63) * 0.014 - (pose.alertness ?? 0) * 0.001;
    jaw.rotation.x = THREE.MathUtils.damp(jaw.rotation.x, Math.max(0, Math.min(0.65, pose.jawOpen ?? 0.015)), 7, dt);
  }
  function dispose() {
    if (disposed) return; disposed = true;
    const geometries = new Set<THREE.BufferGeometry>(), extraMaterials = new Set<THREE.Material>();
    root.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) geometries.add(m.geometry); if (m.material) for (const mat of Array.isArray(m.material) ? m.material : [m.material]) if (!Object.values(materials).includes(mat as never)) extraMaterials.add(mat); });
    geometries.forEach(g => g.dispose()); extraMaterials.forEach(m => m.dispose()); skeletons.forEach(s => s.dispose());
    if (!options.materials) disposePaleoMaterials(materials);
    root.removeFromParent();
  }
  return { root, body, neck1, neck2, head, jaw, tail1, tail2, tail3, hindL, hindR, foreL, foreR, hipHeight, bodyLength, isQuadruped: !!p.quad, skinMaterial: skin, update, dispose };
}
