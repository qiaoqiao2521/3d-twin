import {
  Color, FrontSide, NoBlending, NormalBlending, ShaderMaterial,
  type InstancedMesh, type Material, type Plane,
} from 'three';

/** One untextured shader for both focus states; one draw per batch, no scene/blur pass.
 * Fixed 1/16 screen-space coverage bounds the context: every layer uses the same
 * sites, so overlapping plates cannot fill the pattern or accumulate into fog.
 * The neutral sites stay faintly visible on light and dark backdrops.
 */
export function createForgeXrayPresentation(base: Readonly<Record<string, { color: Color }>>) {
  const vertexShader = `
    varying vec3 vInspectionNormal;
    #include <clipping_planes_pars_vertex>
    void main() {
      #include <beginnormal_vertex>
      #include <defaultnormal_vertex>
      vInspectionNormal = normalize(transformedNormal);
      #include <begin_vertex>
      #include <project_vertex>
      #include <clipping_planes_vertex>
      gl_Position = projectionMatrix * mvPosition;
    }`;
  const fragmentShader = `
    uniform float contextOnly;
    uniform vec3 focusColor;
    varying vec3 vInspectionNormal;
    #include <clipping_planes_pars_fragment>
    void main() {
      #include <clipping_planes_fragment>
      vec3 n = normalize(vInspectionNormal);
      float shade = 0.34 + 0.51 * max(0.0, dot(n, normalize(vec3(-0.45, 0.7, 0.6))))
                         + 0.15 * max(0.0, dot(n, normalize(vec3(0.7, 0.1, 0.5))));
      vec3 focused = focusColor * shade;
      if (contextOnly > 0.5) {
        // Same screen-space phase for every batch, independent of part/depth/normal.
        vec2 site = mod(floor(gl_FragCoord.xy), 4.0);
        if (site.x > 0.5 || site.y > 0.5) discard;
        gl_FragColor = vec4(vec3(0.08), 1.0);
      } else {
        gl_FragColor = vec4(focused, 1.0);
      }
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  const make = (contextOnly: boolean, color = new Color()) => new ShaderMaterial({
    name: contextOnly ? 'ForgeXrayContext' : 'ForgeXraySelected',
    uniforms: { contextOnly: { value: Number(contextOnly) }, focusColor: { value: color } },
    vertexShader, fragmentShader,
    // Both stay in the transparent queue so renderOrder applies across them.
    transparent: true, opacity: 1, side: FrontSide, forceSinglePass: true,
    depthTest: true, depthWrite: !contextOnly,
    blending: contextOnly ? NoBlending : NormalBlending,
    toneMapped: false, clipping: true,
  });
  const context = make(true);
  const selected: Record<string, ShaderMaterial> = {};
  for (const [key, material] of Object.entries(base)) {
    // Preserve engineering color families, but expose dark/glass parts as solid shapes.
    const color = material.color.clone().lerp(new Color(0.56, 0.65, 0.72), 0.22);
    selected[key] = make(false, color);
  }
  const all = [context, ...Object.values(selected)];
  return {
    context, selected,
    shadowFlags: new WeakMap<InstancedMesh, { cast: boolean; receive: boolean }>(),
    setClippingPlane(plane: Plane | null) {
      const planes = plane ? [plane] : null;
      for (const material of all) material.clippingPlanes = planes;
    },
    dispose() { for (const material of all) material.dispose(); },
  };
}

export interface ForgeXrayBatch {
  group: string;
  matKey: string;
  mesh: InstancedMesh;
}

/** Only cached references/flags change; no geometry, instance matrices, or readback. */
export function applyForgeXrayPresentation(
  batches: readonly ForgeXrayBatch[], group: string | null,
  base: Readonly<Record<string, Material>>,
  materials: ReturnType<typeof createForgeXrayPresentation>,
) {
  for (const batch of batches) {
    let flags = materials.shadowFlags.get(batch.mesh);
    if (!flags) {
      flags = { cast: batch.mesh.castShadow, receive: batch.mesh.receiveShadow };
      materials.shadowFlags.set(batch.mesh, flags);
    }
    const focused = batch.group === group;
    batch.mesh.material = group ? (focused ? materials.selected[batch.matKey] : materials.context) : base[batch.matKey];
    batch.mesh.renderOrder = group ? (focused ? 2 : 1) : 0;
    // Ghost shells must not cast opaque shadows onto the selected internals.
    batch.mesh.castShadow = !group && flags.cast;
    batch.mesh.receiveShadow = !group && flags.receive;
  }
}
