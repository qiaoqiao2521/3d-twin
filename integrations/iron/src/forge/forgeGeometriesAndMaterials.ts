import {createStegoGeometries} from './stegosaurusRoleBody';
import {createMedusaGeometries} from './jellyfishRoleBody';
import {createCrabRoleMeshes} from './crabRoleBody';
import {createOctopusMeshes} from './octopusBody';
import {createZhuGeometries} from './zhuqueBody';
import {createPteraGeometries} from './pteranodonBody';
import {createAlloGeometries} from './allosaurusBody';
import {createDiloGeometries} from './dilophosaurusBody';
import {createParasaurGeometries} from './parasaurolophusBody';
import {createAnkyloGeometries} from './ankylosaurusBody';
import {createSpinoGeometries} from './spinosaurusBody';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import {createRaptorGeometries} from './velociraptorBody';
import {createBrachiosaurusBodyGeometries} from './brachiosaurusBody';
import { createSkyDragonBodyGeometries } from './skyDragonBody';
import { createFuturistCheetahGeometries } from './futuristCheetahSculpt';
import { createFuturistBeeGeometries } from './futuristBumblebeeSculpt';
import { createFuturistBaihuGeometries } from './futuristBaihuSculpt';
import { createFuturistSuperionGeometries } from './futuristSuperionSculpt';
import { createFuturistRaptorGeometries } from './futuristVelociraptorSculpt';
import { createGrimlockRoleGeometry } from './grimlockRoleGeometry';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

// The face kit stores physical dimensions at this unit scale so conserved
// instance transforms keep the same positive scale floor as the other parts.
export const SCULPTED_FACE_UNIT = 0.08;

export interface ForgeGeometryKit extends ReturnType<typeof createStegoGeometries>, ReturnType<typeof createMedusaGeometries>, ReturnType<typeof createCrabRoleMeshes>, ReturnType<typeof createOctopusMeshes>, ReturnType<typeof createZhuGeometries>, ReturnType<typeof createPteraGeometries>, ReturnType<typeof createAlloGeometries>, ReturnType<typeof createGrimlockRoleGeometry>, ReturnType<typeof createSkyDragonBodyGeometries>, ReturnType<typeof createFuturistCheetahGeometries>, ReturnType<typeof createFuturistBeeGeometries>, ReturnType<typeof createFuturistBaihuGeometries>, ReturnType<typeof createFuturistSuperionGeometries>, ReturnType<typeof createFuturistRaptorGeometries>, ReturnType<typeof createBrachiosaurusBodyGeometries>, ReturnType<typeof createRaptorGeometries>, ReturnType<typeof createSpinoGeometries>, ReturnType<typeof createAnkyloGeometries>, ReturnType<typeof createParasaurGeometries>, ReturnType<typeof createDiloGeometries> {
  armorPlateWide: THREE.BufferGeometry;
  armorPlateTapered: THREE.BufferGeometry;
  armorPlateFender: THREE.BufferGeometry;
  armorPlatePauldron: THREE.BufferGeometry;
  armorPlateShin: THREE.BufferGeometry;
  armorPlateBoot: THREE.BufferGeometry;
  armorWingFin: THREE.BufferGeometry;
  eyebrowSpoiler: THREE.BufferGeometry;
  pointedKneeSpire: THREE.BufferGeometry;
  spiderTarsalClaw: THREE.BufferGeometry;
  cybertronianEarFin: THREE.BufferGeometry;
  clawToeSegment: THREE.BufferGeometry;
  solidInnerHull: THREE.BufferGeometry;
  windshieldPane: THREE.BufferGeometry;
  sunVisor: THREE.BufferGeometry;
  chromeLouverBar: THREE.BufferGeometry;
  bumperBeam: THREE.BufferGeometry;
  chassisRailBeam: THREE.BufferGeometry;
  corrugatedRadiatorCore: THREE.BufferGeometry;
  smokestackPipe: THREE.BufferGeometry;
  smokestackShield: THREE.BufferGeometry;
  smokestackMuzzleTip: THREE.BufferGeometry;
  airCleanerCanister: THREE.BufferGeometry;
  curvedExhaustElbow: THREE.BufferGeometry;
  tireTreadRing: THREE.BufferGeometry;
  wheelRimHub: THREE.BufferGeometry;
  ventilatedBrakeRotor: THREE.BufferGeometry;
  wheelSpoke: THREE.BufferGeometry;
  brakeCaliper: THREE.BufferGeometry;
  planetaryGear: THREE.BufferGeometry;
  hydraulicOuterBarrel: THREE.BufferGeometry;
  hydraulicInnerRod: THREE.BufferGeometry;
  matrixCoreCrystal: THREE.BufferGeometry;
  matrixTurbineRing: THREE.BufferGeometry;
  ocularIrisRing: THREE.BufferGeometry;
  helmetDome: THREE.BufferGeometry;
  helmetCrest: THREE.BufferGeometry;
  battlemaskPlate: THREE.BufferGeometry;
  tigerDrawnHook: THREE.BufferGeometry;
  tigerWrapPlate: THREE.BufferGeometry;
  rooLeafFin: THREE.BufferGeometry;
  rooSoleRail: THREE.BufferGeometry;
  sculptedHeadShell: THREE.BufferGeometry;
  sculptedFacePlate: THREE.BufferGeometry;
  sculptedRoundInsert: THREE.BufferGeometry;
  sculptedSlotInsert: THREE.BufferGeometry;
  opticVisorStrip: THREE.BufferGeometry;
  energonBlade: THREE.BufferGeometry;
  ionCannonBarrel: THREE.BufferGeometry;
  armorRivetBolt: THREE.BufferGeometry;
  dispose: () => void;
}

type SurfaceShaderMode =
  | 'standard_rolloff'
  | 'flame_crimson_over_cobalt'
  | 'flame_cobalt_over_crimson'
  | 'stripe_carbon_over_yellow'
  | 'tiger_stripes'
  | 'twill_carbon'
  | 'hazard_stripes'
  | 'heat_blued_titanium'
  | 'gunmetal_oiled'
  | 'aquatic_iridescent_caustic'
  | 'biolum_pulse_veins'
  | 'nautilus_nacre_band'
  | 'orca_tuxedo_wet'
  | 'insect_iridescent_chitin'
  | 'insect_gossamer_wing'
  | 'futurist_sculpture'
  | 'emissive_channel';

export const FORGE_GLOBAL_SHADER_UNIFORMS = {
  uTime: { value: 0.0 },
  uEdgeWear: { value: 0.28 },
  uClearcoatScale: { value: 1.0 },
  uFeaMode: { value: 0.0 },
  uFeaColormap: { value: 0.0 }, // 0 = turbo, 1 = inferno, 2 = viridis
  uClipActive: { value: 0.0 },
  uClipNormal: { value: new THREE.Vector3(-1, 0, 0) },
  uClipConstant: { value: 0.0 },
};

/**
 * Injects:
 * 1. Procedural Hard-Surface Edge Chamfer, CNC Panel Grooves & Adjustable Titanium Edge Wear (`uEdgeWear`)
 * 2. 5-Layer PBR Surface Modes: Multi-Coat Metallic Car-Paint, 2x2 Twill Carbon Weave, Hazard Stripes,
 *    Thin-Film Heat-Blued Titanium, and Oiled Anisotropic Gunmetal (strictly >= #1C222A, zero dead-black!)
 * 3. Single-Pass Real-Time FEA Von Mises Stress Heatmap (`aPartStress` 0..850 MPa -> Turbo/Inferno/Viridis)
 * 4. CAD Laser Cross-Section Incision Rim Glow + GPU Raycast Hover Part Highlight (`aPartStress < 0`)
 */
function applyForgeSurfaceShader(
  mat: THREE.MeshPhysicalMaterial,
  key: string,
  mode: SurfaceShaderMode = 'standard_rolloff',
  cyanRimStrength = 0.0,
  finish = key
): void {
  mat.customProgramCacheKey = () =>
    `forge-pbr-v10-${key}-${mode}-${cyanRimStrength.toFixed(2)}`;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = FORGE_GLOBAL_SHADER_UNIFORMS.uTime;
    shader.uniforms.uEdgeWear = FORGE_GLOBAL_SHADER_UNIFORMS.uEdgeWear;
    shader.uniforms.uClearcoatScale = FORGE_GLOBAL_SHADER_UNIFORMS.uClearcoatScale;
    shader.uniforms.uFeaMode = FORGE_GLOBAL_SHADER_UNIFORMS.uFeaMode;
    shader.uniforms.uFeaColormap = FORGE_GLOBAL_SHADER_UNIFORMS.uFeaColormap;
    shader.uniforms.uClipActive = FORGE_GLOBAL_SHADER_UNIFORMS.uClipActive;
    shader.uniforms.uClipNormal = FORGE_GLOBAL_SHADER_UNIFORMS.uClipNormal;
    shader.uniforms.uClipConstant = FORGE_GLOBAL_SHADER_UNIFORMS.uClipConstant;

    shader.vertexShader =
      `attribute float aPartStress;\nvarying float vFgPartStress;\nvarying vec3 vFgLocalPos;\nvarying vec3 vFgRigPos;\nvarying vec3 vFgWorldPos;\nvarying vec3 vFgLocalNorm;\n` +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vFgPartStress = aPartStress;
        vFgLocalPos = position;
        vFgLocalNorm = normal;
        #ifdef USE_INSTANCING
          vec4 fgInstPos = instanceMatrix * vec4(transformed, 1.0);
        #else
          vec4 fgInstPos = vec4(transformed, 1.0);
        #endif
        vFgRigPos = fgInstPos.xyz;
        vFgWorldPos = (modelMatrix * fgInstPos).xyz;`
      );

    shader.fragmentShader =
      `uniform float uTime;
uniform float uEdgeWear;
uniform float uClearcoatScale;
uniform float uFeaMode;
uniform float uFeaColormap;
uniform float uClipActive;
uniform vec3 uClipNormal;
uniform float uClipConstant;
varying float vFgPartStress;
varying vec3 vFgLocalPos;
varying vec3 vFgRigPos;
varying vec3 vFgWorldPos;
varying vec3 vFgLocalNorm;

vec3 fgSampleFeaColormap(float t, float mapId) {
  float x = clamp(t, 0.0, 1.0);
  if (mapId < 0.5) {
    // Google Turbo scientific colormap
    float r = clamp(0.13572 + x * (4.61539 + x * (-42.6603 + x * (132.131 - x * 152.942 + x * x * 59.286))), 0.0, 1.0);
    float g = clamp(0.09140 + x * (2.19418 + x * (4.84296 + x * (-14.1850 + x * 4.27729 + x * x * 2.82956))), 0.0, 1.0);
    float b = clamp(0.10667 + x * (12.6419 + x * (-60.5820 + x * (110.362 - x * 89.9031 + x * x * 27.3482))), 0.0, 1.0);
    return vec3(r, g, b);
  } else if (mapId < 1.5) {
    // Inferno colormap
    float r = clamp(pow(x, 0.58) * 1.12, 0.0, 1.0);
    float g = clamp(pow(max(0.0, x - 0.22) / 0.78, 1.35), 0.0, 1.0);
    float b = clamp(x < 0.55 ? 0.12 + sin((x / 0.55) * 2.67) * 0.62 : (x - 0.55) / 0.45 * 0.75 + 0.18, 0.0, 1.0);
    return vec3(r, g, b);
  }
  // Viridis colormap
  return clamp(vec3(
    0.267 + x * (-0.08 + x * (1.15 - x * 0.34)),
    0.005 + x * (1.02 - x * 0.12),
    0.329 + sin(x * 2.76) * 0.36 - x * 0.18
  ), 0.0, 1.0);
}
\n` +
      shader.fragmentShader
        .replace(
          '#include <color_fragment>',
          `
          #include <color_fragment>
          ${
            mode === 'flame_crimson_over_cobalt' || mode === 'flame_cobalt_over_crimson'
              ? `
          {
            float symX = abs(vFgWorldPos.x);
            float flowAxis = vFgWorldPos.y * 0.72 + vFgWorldPos.z * 0.68;
            float sCurve = sin(flowAxis * 1.85 + symX * 1.15) * 0.32;
            float tongueWave = cos((symX * 2.05 + sCurve) * 2.15);
            float lickField = tongueWave - 0.42 + sin(flowAxis * 0.95) * 0.14;

            float fw = max(0.012, fwidth(lickField) * 1.25);
            float flameMask = smoothstep(0.18 - fw, 0.18 + fw, lickField);
            float pinstripe = smoothstep(0.18 - fw * 1.65, 0.18 - fw * 0.35, lickField)
                            * (1.0 - smoothstep(0.18 + fw * 0.35, 0.18 + fw * 1.65, lickField));

            float shadeGrad = clamp(0.45 + vFgLocalNorm.y * 0.35 + vFgLocalPos.y * 0.25, 0.0, 1.0);
            vec3 candyCrimson = mix(vec3(0.32, 0.006, 0.016), vec3(0.66, 0.020, 0.036), shadeGrad);
            vec3 candyCobalt  = mix(vec3(0.006, 0.022, 0.135), vec3(0.018, 0.068, 0.305), shadeGrad);
            vec3 platinumPin  = vec3(0.76, 0.82, 0.90);

            vec3 primaryCoat   = ${mode === 'flame_crimson_over_cobalt' ? 'candyCobalt' : 'candyCrimson'};
            vec3 secondaryCoat = ${mode === 'flame_crimson_over_cobalt' ? 'candyCrimson' : 'candyCobalt'};

            vec3 layeredPaint = mix(primaryCoat, secondaryCoat, flameMask * 0.92);
            layeredPaint = mix(layeredPaint, platinumPin, pinstripe * 0.68);
            diffuseColor.rgb = layeredPaint;
          }
          `
              : mode === 'stripe_carbon_over_yellow'
                ? `
          {
            float symX = abs(vFgWorldPos.x);
            float stripeBand = smoothstep(0.11, 0.13, symX) * (1.0 - smoothstep(0.34, 0.36, symX));
            float pinOuter = smoothstep(0.365, 0.375, symX) * (1.0 - smoothstep(0.388, 0.398, symX));
            float shadeGrad = clamp(0.48 + vFgLocalNorm.y * 0.34 + vFgLocalPos.y * 0.22, 0.0, 1.0);
            vec3 solarYellow = mix(vec3(0.68, 0.36, 0.004), vec3(0.98, 0.64, 0.012), shadeGrad);
            vec3 satinCarbon = vec3(0.024, 0.028, 0.036);
            vec3 paint = mix(solarYellow, satinCarbon, stripeBand * 0.94);
            paint = mix(paint, satinCarbon, pinOuter * 0.85);
            diffuseColor.rgb = paint;
          }
          `
                : mode === 'tiger_stripes'
                  ? `
          {
            float stripeCoord = vFgRigPos.z * 16.5 + sin(vFgRigPos.y * 8.5 + abs(vFgRigPos.x) * 6.5) * 1.25;
            float stripeWave = cos(stripeCoord);
            float fwT = max(0.025, fwidth(stripeCoord) * 0.75);
            float blackBand = smoothstep(0.68 - fwT, 0.74 + fwT, stripeWave);
            float bellyCream = smoothstep(0.92, 0.42, vFgRigPos.y) * (1.0 - smoothstep(0.24, 0.56, abs(vFgRigPos.x)));
            float shadeGrad = clamp(0.48 + vFgLocalNorm.y * 0.36 + vFgLocalPos.y * 0.22, 0.0, 1.0);
            vec3 tigerGold = mix(vec3(0.66, 0.19, 0.008), vec3(1.0, 0.44, 0.024), shadeGrad);
            vec3 creamWhite = vec3(0.84, 0.80, 0.72);
            vec3 obsidianStripe = vec3(0.022, 0.020, 0.026);
            vec3 coat = mix(tigerGold, creamWhite, bellyCream * 0.58);
            diffuseColor.rgb = mix(coat, obsidianStripe, blackBand * 0.90);
          }
          `
                  : mode === 'twill_carbon'
                    ? `
          {
            // 2x2 Twill Carbon-Fiber Weave (Aerospace CFRP Composite)
            vec2 uvTwill = (vFgLocalPos.xy + vFgLocalPos.yz) * 42.0;
            float diagWave = sin(uvTwill.x + uvTwill.y) * cos(uvTwill.x - uvTwill.y);
            float weave = smoothstep(-0.35, 0.45, diagWave);
            diffuseColor.rgb = mix(vec3(0.019, 0.024, 0.032), vec3(0.052, 0.062, 0.078), weave);
          }
          `
                    : mode === 'hazard_stripes'
                      ? `
          {
            // Heavy Construction Diagonal Black-Yellow Hazard Caution Stripes (Devastator)
            float hCoord = (vFgLocalPos.x + vFgLocalPos.y + vFgLocalPos.z * 0.65) * 18.0;
            float hWave = cos(hCoord);
            float fwH = max(0.04, fwidth(hCoord) * 0.85);
            float blackMask = smoothstep(0.0 - fwH, 0.0 + fwH, hWave);
            diffuseColor.rgb = mix(vec3(0.92, 0.58, 0.015), vec3(0.024, 0.028, 0.035), blackMask * 0.92);
          }
          `
                      : mode === 'heat_blued_titanium'
                        ? `
          {
            // Thin-Film Thermal Oxidation Gradient: Champagne Gold -> Burnt Violet -> Cobalt Blue
            float heatT = clamp(0.5 + vFgLocalPos.y * 1.15 + sin(vFgLocalPos.x * 9.0) * 0.08, 0.0, 1.0);
            vec3 goldTi = vec3(0.76, 0.58, 0.30);
            vec3 violetTi = vec3(0.42, 0.14, 0.56);
            vec3 cobaltTi = vec3(0.06, 0.34, 0.78);
            vec3 heatTint = heatT < 0.55
              ? mix(goldTi, violetTi, heatT / 0.55)
              : mix(violetTi, cobaltTi, (heatT - 0.55) / 0.45);
            diffuseColor.rgb = heatTint;
          }
          `
                        : mode === 'gunmetal_oiled'
                          ? `
          {
            // Internal skeleton brushed titanium gunmetal (strictly >= #1C222A floor — zero dead black!)
            float seamWave = sin(vFgLocalPos.x * 26.0) * cos(vFgLocalPos.y * 22.0 + vFgLocalPos.z * 19.0);
            float oilCrevice = smoothstep(0.10, 0.75, -seamWave);
            float endSealGrime = smoothstep(0.12, 0.34, abs(vFgLocalPos.y));
            float grimeMask = clamp(oilCrevice * 0.58 + endSealGrime * 0.42, 0.0, 1.0);
            vec3 darkTiFloor = vec3(0.024, 0.031, 0.042);
            diffuseColor.rgb = max(darkTiFloor, mix(diffuseColor.rgb, darkTiFloor, grimeMask * 0.52));
          }
          `
                          : mode === 'aquatic_iridescent_caustic'
                            ? `
          {
            // Deep-sea iridescent hydro-chitin with live animated underwater caustic refraction ripples
            float cA = sin(vFgWorldPos.x * 3.4 + vFgWorldPos.z * 2.9 + uTime * 1.85);
            float cB = cos(vFgWorldPos.z * 4.1 - vFgWorldPos.y * 3.2 - uTime * 1.45);
            float cC = sin((vFgWorldPos.x - vFgWorldPos.z) * 5.2 + uTime * 2.15);
            float causticNet = pow(clamp(0.5 + 0.5 * (cA * cB + cC * 0.45), 0.0, 1.0), 3.4);
            float upMask = clamp(vFgLocalNorm.y * 0.55 + 0.55, 0.15, 1.0);
            float iridShift = 0.5 + 0.5 * sin(vFgRigPos.y * 2.4 + vFgRigPos.z * 2.2);
            vec3 deepTeal = mix(vec3(0.015, 0.14, 0.24), vec3(0.06, 0.34, 0.42), iridShift);
            vec3 violetDepth = vec3(0.16, 0.06, 0.36);
            vec3 chitinBase = mix(deepTeal, violetDepth, clamp(abs(vFgLocalNorm.x) * 0.55, 0.0, 0.65));
            diffuseColor.rgb = chitinBase + vec3(0.10, 0.52, 0.64) * causticNet * upMask * 0.52;
          }
          `
                            : mode === 'biolum_pulse_veins'
                              ? `
          {
            // Translucent bioluminescent abyssal bell / cephalopod membrane with traveling neural veins
            float veinGrid = abs(sin(vFgRigPos.x * 11.5 + sin(vFgRigPos.y * 6.5) * 1.4)) *
                             abs(cos(vFgRigPos.z * 11.5 + vFgRigPos.y * 4.2));
            float veinLine = smoothstep(0.18, 0.02, veinGrid);
            float pulseWave = 0.5 + 0.5 * sin(vFgRigPos.y * 4.2 - uTime * 3.4 + abs(vFgRigPos.x) * 2.6);
            vec3 gelSapphire = vec3(0.04, 0.28, 0.56);
            vec3 gelOrchid = vec3(0.36, 0.10, 0.62);
            vec3 bioCyan = vec3(0.14, 0.88, 0.98);
            vec3 baseGel = mix(gelSapphire, gelOrchid, 0.5 + 0.5 * sin(vFgRigPos.y * 1.9 + vFgRigPos.z));
            diffuseColor.rgb = mix(baseGel, bioCyan, clamp(veinLine * (0.45 + 0.55 * pulseWave), 0.0, 0.88));
          }
          `
                              : mode === 'nautilus_nacre_band'
                                ? `
          {
            // Authentic chambered nautilus tiger-coral flame stripes over iridescent mother-of-pearl nacre
            float angBand = atan(vFgRigPos.y - 1.75, vFgRigPos.z + 0.1) * 10.0 + sin(vFgRigPos.x * 8.0) * 0.65;
            float stripeWave = cos(angBand);
            float fwN = max(0.03, fwidth(angBand) * 0.7);
            float coralBand = smoothstep(0.32 - fwN, 0.42 + fwN, stripeWave);
            float pearlescent = 0.5 + 0.5 * sin(vFgLocalNorm.x * 5.0 + vFgLocalNorm.y * 6.0 + uTime * 0.65);
            vec3 pearlIvory = mix(vec3(0.80, 0.77, 0.70), vec3(0.68, 0.84, 0.86), pearlescent * 0.38);
            vec3 burntCoral = vec3(0.56, 0.18, 0.06);
            diffuseColor.rgb = mix(pearlIvory, burntCoral, coralBand * 0.84);
          }
          `
                                : mode === 'orca_tuxedo_wet'
                                  ? `
          {
            // Sleek wet obsidian-slate hydro-carbon with glossy underwater caustic sheen (never dead black!)
            float cWave = sin(vFgWorldPos.x * 3.8 + uTime * 2.0) * cos(vFgWorldPos.z * 3.6 - uTime * 1.6);
            float wetCaustic = pow(clamp(0.5 + 0.5 * cWave, 0.0, 1.0), 3.6);
            float dorsalSheen = clamp(vFgLocalNorm.y * 0.5 + 0.5, 0.0, 1.0);
            vec3 wetObsidian = mix(vec3(0.026, 0.038, 0.058), vec3(0.056, 0.088, 0.132), dorsalSheen);
            diffuseColor.rgb = wetObsidian + vec3(0.06, 0.22, 0.34) * wetCaustic * dorsalSheen * 0.45;
          }
          `
                                  : mode === 'insect_iridescent_chitin'
                                    ? `
          {
            // Structural scarab/mantis/morpho iridescent chitin: metallic emerald -> antique gold -> deep teal shift
            float angleShift = clamp(abs(vFgLocalNorm.y) * 0.62 + abs(vFgLocalNorm.x) * 0.38, 0.0, 1.0);
            float microPit = 0.90 + 0.10 * sin(vFgLocalPos.x * 46.0) * cos(vFgLocalPos.z * 46.0 + vFgLocalPos.y * 32.0);
            vec3 deepTeal = vec3(0.02, 0.22, 0.20);
            vec3 emeraldCore = vec3(0.07, 0.56, 0.34);
            vec3 scarabGold = vec3(0.72, 0.64, 0.16);
            vec3 irid = angleShift < 0.58
              ? mix(deepTeal, emeraldCore, angleShift / 0.58)
              : mix(emeraldCore, scarabGold, (angleShift - 0.58) / 0.42);
            diffuseColor.rgb = irid * microPit;
          }
          `
                                    : mode === 'insect_gossamer_wing'
                                      ? `
          {
            // Translucent dragonfly / hornet / morpho butterfly veined gossamer wing membrane with thin-film shimmer
            float mainVein = smoothstep(0.18, 0.02, abs(sin(vFgLocalPos.x * 22.0 + sin(vFgLocalPos.z * 11.0) * 0.45)));
            float crossVein = smoothstep(0.14, 0.02, abs(cos(vFgLocalPos.z * 26.0 + vFgLocalPos.x * 8.0)));
            float veinMask = clamp(mainVein * 0.72 + crossVein * 0.42, 0.0, 1.0);
            float thinFilm = 0.5 + 0.5 * sin(vFgRigPos.x * 3.8 + vFgRigPos.y * 2.9 + uTime * 2.1);
            vec3 sapphireFilm = vec3(0.18, 0.64, 0.96);
            vec3 violetGoldFilm = vec3(0.56, 0.34, 0.92);
            vec3 membraneCol = mix(sapphireFilm, violetGoldFilm, thinFilm * 0.65);
            vec3 darkVeinCol = vec3(0.06, 0.14, 0.24);
            diffuseColor.rgb = mix(membraneCol, darkVeinCol, veinMask * 0.55);
          }
          `
                                      : ''
          }
          ${
            finish.startsWith('op') && finish !== 'opticCyan'
              ? finish === 'opRam' ? `
              // Polished seal lip at the working end of the 0.44-unit hydraulic sleeve.
              float lip = smoothstep(.177,.195,vFgLocalPos.y)*(1.-smoothstep(.209,.22,vFgLocalPos.y));
              diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.37,.39,.41),lip*uEdgeWear);`
                : finish.startsWith('opRed') || finish.startsWith('opBlue') ? `
              vec3 n = abs(normalize(vFgLocalNorm));
              float bevel = smoothstep(.12,.28,1.-max(n.x,max(n.y,n.z)));
              float chips = smoothstep(.56,.88,sin(vFgLocalPos.x*73.+vFgLocalPos.z*43.));
              diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.48,.51,.54),bevel*chips*uEdgeWear);` : ''
              : mode !== 'emissive_channel' && mode !== 'futurist_sculpture'
              ? `
          {
            // Procedural Hard-Surface Edge Chamfer Catchlight & Adjustable Titanium Edge Wear (0..100%)
            vec3 absN = abs(normalize(vFgLocalNorm));
            float chamferMask = clamp(1.0 - max(absN.x, max(absN.y, absN.z)), 0.0, 1.0);
            float panelGroove = smoothstep(0.96, 0.995, abs(sin(vFgLocalPos.y * 28.0 + vFgLocalPos.z * 14.0)));
            float wearScratch = clamp(0.55 + 0.45 * sin(vFgLocalPos.x * 61.0 + vFgLocalPos.y * 47.0), 0.0, 1.0);
            float edgeWearAmt = pow(chamferMask, 1.35) * uEdgeWear * wearScratch;
            diffuseColor.rgb *= (1.0 - panelGroove * 0.24);
            diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.68, 0.75, 0.84), clamp(edgeWearAmt * 1.25, 0.0, 0.85));
          }
          `
              : ''
          }
          if (uFeaMode > 0.5) {
            float stressNorm = clamp(abs(vFgPartStress) / 850.0, 0.0, 1.0);
            diffuseColor.rgb = fgSampleFeaColormap(stressNorm, uFeaColormap);
          }
          `
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `
          #include <roughnessmap_fragment>
          ${
            mode === 'gunmetal_oiled'
              ? `
          {
            float oilStreak = sin(vFgLocalPos.y * 31.0 + vFgLocalPos.x * 17.0) * cos(vFgLocalPos.z * 29.0);
            float slickPatch = smoothstep(0.52, 0.88, oilStreak);
            roughnessFactor = mix(clamp(roughnessFactor, 0.36, 0.50), 0.20, slickPatch * 0.58);
          }
          `
              : mode === 'twill_carbon'
                ? `
          {
            vec2 uvTwill = (vFgLocalPos.xy + vFgLocalPos.yz) * 42.0;
            float weave = smoothstep(-0.35, 0.45, sin(uvTwill.x + uvTwill.y) * cos(uvTwill.x - uvTwill.y));
            roughnessFactor = mix(0.24, 0.42, weave);
          }
          `
                : ''
          }
          if (uFeaMode > 0.5) {
            roughnessFactor = 0.36;
          }
          `
        )
        .replace(
          '#include <opaque_fragment>',
          `
          vec3 fgNonEmissive = max(vec3(0.0), outgoingLight - totalEmissiveRadiance);
          ${
            mode !== 'emissive_channel'
              ? `
          // Preserve specular highlights while keeping non-emissive paint below selective 1.12 HDR bloom threshold
          fgNonEmissive = fgNonEmissive / (vec3(1.0) + fgNonEmissive * 0.92);
          `
              : ''
          }
          vec3 fgContourRim = vec3(0.0);
          float fgNdotV = clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0);
          float fgFresnel = pow(1.0 - fgNdotV, 2.25);
          ${
            cyanRimStrength > 0.001
              ? `
          fgContourRim += vec3(0.05, 0.82, 0.98) * (fgFresnel * ${cyanRimStrength.toFixed(3)});
          `
              : mode === 'biolum_pulse_veins'
                ? `
          float bioPulseRim = 0.55 + 0.45 * sin(vFgRigPos.y * 3.8 - uTime * 3.2);
          fgContourRim += mix(vec3(0.06, 0.72, 0.96), vec3(0.68, 0.18, 0.96), 0.5 + 0.5 * sin(uTime * 1.1 + vFgRigPos.x)) * (fgFresnel * 0.58 * bioPulseRim);
          `
                : mode === 'aquatic_iridescent_caustic'
                  ? `
          fgContourRim += vec3(0.06, 0.64, 0.78) * (fgFresnel * 0.32);
          `
                  : mode === 'nautilus_nacre_band'
                    ? `
          fgContourRim += vec3(0.42, 0.78, 0.82) * (fgFresnel * 0.24);
          `
                    : ''
          }
          // GPU Raycast Probe Hover Highlight (encoded via negative sign on vFgPartStress)
          if (vFgPartStress < -0.5) {
            fgContourRim += vec3(0.12, 0.92, 1.0) * (0.28 + fgFresnel * 0.95);
          }
          // FEA Stress Self-Luminous Scientific Colormap (sRGB -> Linear + 3D Facet Shading)
          if (uFeaMode > 0.5) {
            float stressNorm = pow(clamp((abs(vFgPartStress) - 12.0) / 560.0, 0.0, 1.0), 0.76);
            vec3 feaSrgb = fgSampleFeaColormap(stressNorm, uFeaColormap);
            vec3 feaLinear = pow(max(vec3(0.001), feaSrgb), vec3(2.2));
            float topShade = 0.5 + 0.5 * clamp(normalize(vNormal).y, -1.0, 1.0);
            float facetLit = 0.22 + 0.66 * fgNdotV + 0.22 * topShade;
            outgoingLight = feaLinear * facetLit + feaLinear * stressNorm * 0.28 + fgContourRim * 0.55;
          } else {
            outgoingLight = fgNonEmissive + totalEmissiveRadiance + fgContourRim;
          }
          // CAD Laser Cross-Section Incision Glow along Clipping Plane
          if (uClipActive > 0.5) {
            float clipDist = abs(dot(vFgWorldPos, uClipNormal) + uClipConstant);
            float laserBand = 1.0 - smoothstep(0.0, 0.065, clipDist);
            outgoingLight += mix(vec3(1.0, 0.45, 0.05), vec3(0.15, 0.95, 1.0), step(0.022, clipDist)) * laserBand * 2.1;
          }
          #include <opaque_fragment>
          `
        );
  };
}

/**
 * Generates a linear tangent-space normal map simulating microscopic metallic aluminum/mica flakes
 * suspended inside the automotive basecoat beneath the mirror-smooth `clearcoat: 1.0` top layer.
 */
function createMetallicFlakeNormalMap(): THREE.DataTexture {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  let seed = 0x9e3779b9;
  const rand = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };

  for (let i = 0; i < size * size; i++) {
    const nx = (rand() - 0.5) * 0.24;
    const ny = (rand() - 0.5) * 0.24;
    const nz = Math.sqrt(Math.max(0.5, 1 - nx * nx - ny * ny));
    const o = i * 4;
    data[o] = Math.round((nx * 0.5 + 0.5) * 255);
    data[o + 1] = Math.round((ny * 0.5 + 0.5) * 255);
    data[o + 2] = Math.round((nz * 0.5 + 0.5) * 255);
    data[o + 3] = 255;
  }

  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates paired CNC-machined Gunmetal Albedo (strictly >= #1C222A steel-blue titanium floor!)
 * and Roughness/Bump maps so skeletal joints, inner thighs, and spinal pistons catch crisp rim light.
 */
function createGunmetalOilMaps(): {
  albedoMap: THREE.CanvasTexture | null;
  roughnessMap: THREE.CanvasTexture | null;
  bumpMap: THREE.CanvasTexture | null;
} {
  if (typeof document === 'undefined') {
    return { albedoMap: null, roughnessMap: null, bumpMap: null };
  }

  const size = 256;
  const cAlb = document.createElement('canvas');
  cAlb.width = size;
  cAlb.height = size;
  const ctxA = cAlb.getContext('2d');

  const cRgh = document.createElement('canvas');
  cRgh.width = size;
  cRgh.height = size;
  const ctxR = cRgh.getContext('2d');

  const cBmp = document.createElement('canvas');
  cBmp.width = size;
  cBmp.height = size;
  const ctxB = cBmp.getContext('2d');

  if (!ctxA || !ctxR || !ctxB) {
    return { albedoMap: null, roughnessMap: null, bumpMap: null };
  }

  // Anisotropic gunmetal titanium steel strictly above #1C222A (#252E3C) + 0.42 roughness
  ctxA.fillStyle = '#252e3c';
  ctxA.fillRect(0, 0, size, size);

  ctxR.fillStyle = 'rgb(110,110,110)'; // ~0.43 roughness
  ctxR.fillRect(0, 0, size, size);

  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  let seed = 4219;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  // Fine CNC anisotropic milling striations
  for (let y = 0; y < size; y += 2) {
    const vB = 116 + Math.floor(rand() * 24);
    ctxB.fillStyle = `rgb(${vB},${vB},${vB})`;
    ctxB.fillRect(0, y, size, 1);

    const vR = 100 + Math.floor(rand() * 28);
    ctxR.fillStyle = `rgb(${vR},${vR},${vR})`;
    ctxR.fillRect(0, y, size, 1);
  }

  ctxB.strokeStyle = '#383838';
  ctxB.lineWidth = 3;
  ctxB.strokeRect(14, 14, 228, 228);
  ctxB.strokeRect(48, 48, 160, 160);

  const seamCoords = [14, 48, 208, 242];
  for (const sc of seamCoords) {
    const gOil = ctxA.createLinearGradient(0, sc - 14, 0, sc + 18);
    gOil.addColorStop(0, 'rgba(28, 34, 42, 0)');
    gOil.addColorStop(0.5, 'rgba(28, 34, 44, 0.62)');
    gOil.addColorStop(1, 'rgba(28, 34, 42, 0)');
    ctxA.fillStyle = gOil;
    ctxA.fillRect(0, sc - 14, size, 32);

    const gRough = ctxR.createLinearGradient(0, sc - 10, 0, sc + 14);
    gRough.addColorStop(0, 'rgba(60, 60, 60, 0)');
    gRough.addColorStop(0.5, 'rgba(52, 52, 52, 0.72)');
    gRough.addColorStop(1, 'rgba(60, 60, 60, 0)');
    ctxR.fillStyle = gRough;
    ctxR.fillRect(0, sc - 10, size, 24);
  }

  for (let i = 0; i < 24; i++) {
    const ox = rand() * size;
    const oy = rand() * size;
    const ow = 4 + rand() * 14;
    const oh = 18 + rand() * 48;
    ctxA.fillStyle = i % 3 === 0 ? 'rgba(52, 42, 30, 0.28)' : 'rgba(28, 34, 44, 0.35)';
    ctxA.fillRect(ox, oy, ow, oh);
  }

  ctxA.strokeStyle = 'rgba(182, 198, 218, 0.34)';
  ctxA.lineWidth = 1.5;
  ctxA.strokeRect(16, 16, 224, 224);

  const albedoMap = new THREE.CanvasTexture(cAlb);
  albedoMap.colorSpace = THREE.SRGBColorSpace;
  albedoMap.wrapS = THREE.RepeatWrapping;
  albedoMap.wrapT = THREE.RepeatWrapping;

  const roughnessMap = new THREE.CanvasTexture(cRgh);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(cBmp);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { albedoMap, roughnessMap, bumpMap };
}

/**
 * Generates Node-safe procedural 128x128 underwater dermal denticle / bio-scale normal & roughness
 * DataTextures plus a pearlescent nautilus nacre band map (100% procedural, zero external URLs).
 */
function createAquaticScaleMaps(): {
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
  nacreAlbedoMap: THREE.DataTexture;
} {
  const size = 128;
  const normData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);
  const nacreData = new Uint8Array(size * size * 4);

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const u = x / size;
      const v = y / size;

      // Overlapping hexagonal fish-scale / shark dermal denticle relief pattern
      const row = Math.floor(v * 16);
      const cellU = ((u * 16 + (row & 1) * 0.5) % 1) - 0.5;
      const cellV = ((v * 16) % 1) - 0.5;
      const radial = Math.hypot(cellU, cellV * 1.15);
      const scaleRidge = Math.max(0, 1.0 - radial * 2.15);
      const nx = Math.max(-1, Math.min(1, -cellU * 1.45 * (scaleRidge > 0.05 ? 1 : 0.25)));
      const ny = Math.max(-1, Math.min(1, -cellV * 1.55 * (scaleRidge > 0.05 ? 1 : 0.25)));
      const nz = Math.sqrt(Math.max(0.08, 1.0 - nx * nx - ny * ny));

      normData[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      normData[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      normData[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      normData[idx + 3] = 255;

      // Wet micro-roughness: glossy wet scale peaks (~0.12), grooved seams (~0.40)
      const rVal = Math.round((0.12 + (1.0 - scaleRidge) * 0.28) * 255);
      roughData[idx] = rVal;
      roughData[idx + 1] = rVal;
      roughData[idx + 2] = rVal;
      roughData[idx + 3] = 255;

      // Nautilus chambered shell nacre bands (ivory pearl + burnt sienna tiger flames)
      const flame = Math.sin(u * Math.PI * 10 + Math.sin(v * Math.PI * 4) * 1.25);
      const isStripe = flame > 0.35 ? 1 : 0;
      const sheen = 0.5 + 0.5 * Math.sin((u + v) * Math.PI * 6);
      nacreData[idx] = isStripe ? 168 : Math.round(218 + sheen * 22);
      nacreData[idx + 1] = isStripe ? 72 : Math.round(212 + sheen * 24);
      nacreData[idx + 2] = isStripe ? 36 : Math.round(196 + sheen * 30);
      nacreData[idx + 3] = 255;
    }
  }

  const normalMap = new THREE.DataTexture(normData, size, size, THREE.RGBAFormat);
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(2.5, 2.5);
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(2.5, 2.5);
  roughnessMap.needsUpdate = true;

  const nacreAlbedoMap = new THREE.DataTexture(nacreData, size, size, THREE.RGBAFormat);
  nacreAlbedoMap.colorSpace = THREE.SRGBColorSpace;
  nacreAlbedoMap.wrapS = THREE.RepeatWrapping;
  nacreAlbedoMap.wrapT = THREE.RepeatWrapping;
  nacreAlbedoMap.repeat.set(1.5, 1.5);
  nacreAlbedoMap.needsUpdate = true;

  return { normalMap, roughnessMap, nacreAlbedoMap };
}

export type ForgeMaterialKey =
  | 'opRed' | 'opBlue' | 'opRedFlame' | 'opBlueFlame' | 'opSteel' | 'opRubber' | 'opRam'
  | 'crabHaematite' | 'crabOxide' | 'crabGunmetal' | 'crabIngot' | 'crabLensAmber'
  | 'octBasalt' | 'octTeal' | 'octUmber' | 'octBronze' | 'octEyeAmber'
  | 'zhuVermilion'
  | 'zhuLacquer'
  | 'zhuBrass'
  | 'zhuEyeAmber'
  | 'zhuHaloAmber'
  | 'ptOxide'
  | 'ptWingcloth'
  | 'ptBrassSheath'
  | 'alloOxide'
  | 'alloGray'
  | 'alloCinder'
  | 'diloBlueIron'
  | 'diloRaku'
  | 'diloBurntViolet'
  | 'paraPetrol'
  | 'paraIvory'
  | 'ankyloBasalt'
  | 'ankyloAntiqueVerdigris'
  | 'spinoStormBlue'
  | 'spinoTideBrass'
  | 'raptorPatina'
  | 'raptorFerriticAccent'
  | 'brachioOxidizedSteel'
  | 'crimsonClearcoat'
  | 'royalBlueClearcoat'
  | 'crimsonFlameCoat'
  | 'royalBlueFlameCoat'
  | 'bumblebeeYellow'
  | 'carbonStealth'
  | 'venomViolet'
  | 'dragonEmerald'
  | 'crocSiltEnamel'
  | 'crocOliveSteel'
  | 'gorillaGraphite'
  | 'gorillaSaddleSteel'
  | 'ivoryWhiteClearcoat'
  | 'jungleAmber'
  | 'tigerStripeCoat'
  | 'oceanicCobalt'
  | 'abyssalIridescentChitin'
  | 'stegoBurnished' | 'stegoOxblood' | 'stegoPale'
  | 'medusaPearl' | 'medusaDeepCeramic' | 'medusaCanal' | 'medusaMembrane' | 'medusaEye'
  | 'biolumGelatinousBell'
  | 'nautilusNacrePearl'
  | 'orcaHydroCarbon'
  | 'insectEmeraldIridescent'
  | 'insectGossamerWing'
  | 'constructionGreen'
  | 'decepticonPurple'
  | 'hazardStripeCoat'
  | 'amberSolarTranslucent'
  | 'heatBluedTitanium'
  | 'grimlockTemperedSteel'
  | 'silverClearcoat'
  | 'mirrorChrome'
  | 'darkGunmetal'
  | 'brushedTitanium'
  | 'triTemperedBlue'
  | 'triPatinatedBronze'
  | 'hydraulicBrass'
  | 'copperActuator'
  | 'tireRubber'
  | 'caliperRed'
  | 'smokedGlass'
  | 'matrixCoreCyan'
  | 'opticCyan'
  | 'crimsonOptic'
  | 'energonOrange'
  | 'headlightWarm'
  | 'futuristLiquidChrome'
  | 'futuristBrushedTitanium'
  | 'futuristSonicBrass'
  | 'futuristObsidianChrome'
  | 'futuristAeroCobalt'
  | 'futuristPlatinumWhite'
  | 'futuristVerdigrisBronze';

export interface ForgeMaterialLibrary {
  base: Record<ForgeMaterialKey, THREE.MeshPhysicalMaterial>;
  /** 18% opacity ghost materials for all non-tracked parts during X-Ray signature tracking */
  ghostAll: Record<ForgeMaterialKey, THREE.MeshPhysicalMaterial>;
  /** Crisp metallic PBR + soft 0.6 cyan contour highlight (zero overexposure!) for tracked parts */
  trackedHighlight: Record<ForgeMaterialKey, THREE.MeshPhysicalMaterial>;
  setClearcoatScale: (scale01: number) => void;
  setClippingPlane: (plane: THREE.Plane | null) => void;
  dispose: () => void;
}

export function createForgeMaterialLibrary(
  maxAnisotropy = 4,
  isSoftwareGl = false
): ForgeMaterialLibrary {
  const texturesToDispose: THREE.Texture[] = [];

  const flakeNormalTex = createMetallicFlakeNormalMap();
  texturesToDispose.push(flakeNormalTex);

  // Periodic height gradients: brushed stock has parallel grain, tread has fine stipple,
  // and the turned hydraulic sleeve has circumferential tool marks.
  const microNormal = (height: (x:number,y:number)=>number) => {
    const size=64, data=new Uint8Array(size*size*4), phase=2*Math.PI/size;
    for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
      const dx=height((x-1)*phase,y*phase)-height((x+1)*phase,y*phase);
      const dy=height(x*phase,(y-1)*phase)-height(x*phase,(y+1)*phase);
      const s=127/Math.hypot(dx,dy,1), i=4*(y*size+x);
      data[i]=128+s*dx; data[i+1]=128+s*dy; data[i+2]=128+s; data[i+3]=255;
    }
    const tex=new THREE.DataTexture(data,size,size);
    tex.wrapS=tex.wrapT=THREE.RepeatWrapping; tex.repeat.set(3,3);
    tex.generateMipmaps=true; tex.minFilter=THREE.LinearMipmapLinearFilter; tex.magFilter=THREE.LinearFilter;
    tex.anisotropy=maxAnisotropy; tex.needsUpdate=true; texturesToDispose.push(tex); return tex;
  };
  const brushed=microNormal((x,y)=>Math.sin(11*x+.4*Math.sin(y))+.28*Math.sin(21*x+y));
  const stipple=microNormal((x,y)=>Math.sin(7*x+3*y)*Math.cos(5*y-x)+.35*Math.sin(13*x-9*y));
  const turned=microNormal((_x,y)=>Math.sin(12*y)+.2*Math.sin(19*y));

  const {
    albedoMap: gunmetalAlbedoTex,
    roughnessMap: gunmetalRoughTex,
    bumpMap: metalBumpTex,
  } = createGunmetalOilMaps();

  const {
    normalMap: aquaticNormalTex,
    roughnessMap: aquaticRoughTex,
    nacreAlbedoMap: nautilusNacreTex,
  } = createAquaticScaleMaps();

  for (const t of [
    gunmetalAlbedoTex,
    gunmetalRoughTex,
    metalBumpTex,
    aquaticNormalTex,
    aquaticRoughTex,
    nautilusNacreTex,
  ]) {
    if (t) {
      t.anisotropy = maxAnisotropy;
      texturesToDispose.push(t);
    }
  }

  const shaderModes: Partial<Record<ForgeMaterialKey, SurfaceShaderMode>> = {
    opRedFlame:'flame_cobalt_over_crimson', opBlueFlame:'flame_crimson_over_cobalt',
    crimsonFlameCoat: 'flame_cobalt_over_crimson',
    royalBlueFlameCoat: 'flame_crimson_over_cobalt',
    bumblebeeYellow: 'stripe_carbon_over_yellow',
    tigerStripeCoat: 'tiger_stripes',
    carbonStealth: 'twill_carbon',
    hazardStripeCoat: 'hazard_stripes',
    heatBluedTitanium: 'heat_blued_titanium',
    darkGunmetal: 'gunmetal_oiled',
    brushedTitanium: 'gunmetal_oiled',
    brachioOxidizedSteel: 'gunmetal_oiled',
    raptorPatina: 'gunmetal_oiled',
    crabHaematite:'gunmetal_oiled',crabOxide:'gunmetal_oiled',crabGunmetal:'gunmetal_oiled',crabIngot:'gunmetal_oiled',crabLensAmber:'emissive_channel',
    octBasalt:'gunmetal_oiled',octTeal:'gunmetal_oiled',octUmber:'gunmetal_oiled',octBronze:'gunmetal_oiled',octEyeAmber:'emissive_channel',
    zhuVermilion:'gunmetal_oiled',
    zhuLacquer:'gunmetal_oiled',
    zhuBrass:'gunmetal_oiled',
    zhuEyeAmber:'emissive_channel',
    zhuHaloAmber:'emissive_channel',
    ptOxide:'gunmetal_oiled',
    ptWingcloth:'gunmetal_oiled',
    ptBrassSheath:'gunmetal_oiled',
    alloOxide:'gunmetal_oiled',
    alloGray:'gunmetal_oiled',
    alloCinder:'gunmetal_oiled',
    diloBlueIron:'gunmetal_oiled',
    diloRaku:'gunmetal_oiled',
    diloBurntViolet:'gunmetal_oiled',
    paraPetrol: 'gunmetal_oiled',
    paraIvory: 'gunmetal_oiled',
    ankyloBasalt: 'gunmetal_oiled',
    ankyloAntiqueVerdigris: 'gunmetal_oiled',
    spinoStormBlue: 'gunmetal_oiled',
    spinoTideBrass: 'gunmetal_oiled',
    raptorFerriticAccent: 'gunmetal_oiled',
    grimlockTemperedSteel: 'gunmetal_oiled',
    abyssalIridescentChitin: 'aquatic_iridescent_caustic',
    stegoBurnished:'gunmetal_oiled',stegoOxblood:'gunmetal_oiled',stegoPale:'gunmetal_oiled',
    medusaPearl:'gunmetal_oiled',medusaDeepCeramic:'gunmetal_oiled',medusaCanal:'emissive_channel',medusaMembrane:'biolum_pulse_veins',medusaEye:'emissive_channel',
    biolumGelatinousBell: 'biolum_pulse_veins',
    nautilusNacrePearl: 'nautilus_nacre_band',
    orcaHydroCarbon: 'orca_tuxedo_wet',
    insectEmeraldIridescent: 'insect_iridescent_chitin',
    insectGossamerWing: 'insect_gossamer_wing',
    matrixCoreCyan: 'emissive_channel',
    opticCyan: 'emissive_channel',
    crimsonOptic: 'emissive_channel',
    energonOrange: 'emissive_channel',
    headlightWarm: 'emissive_channel',
    futuristLiquidChrome: 'futurist_sculpture',
    futuristBrushedTitanium: 'futurist_sculpture',
    futuristSonicBrass: 'futurist_sculpture',
    futuristObsidianChrome: 'futurist_sculpture',
    futuristAeroCobalt: 'futurist_sculpture',
    futuristPlatinumWhite: 'futurist_sculpture',
    futuristVerdigrisBronze: 'futurist_sculpture',
  };

  const defaultClearcoats: Partial<Record<ForgeMaterialKey, number>> = {};

  const mk = (
    key: ForgeMaterialKey,
    opts: THREE.MeshPhysicalMaterialParameters
  ): THREE.MeshPhysicalMaterial => {
    defaultClearcoats[key] = opts.clearcoat ?? 0;
    const mode = shaderModes[key] ?? 'standard_rolloff';
    const finalOpts: THREE.MeshPhysicalMaterialParameters =
      isSoftwareGl && mode !== 'futurist_sculpture'
        ? { ...opts, clearcoat: 0, iridescence: 0 }
        : { ...opts, side: opts.side ?? THREE.DoubleSide };
    const m = new THREE.MeshPhysicalMaterial(finalOpts);
    applyForgeSurfaceShader(m, key, mode, 0.0);
    return m;
  };

  const enamel = (key:ForgeMaterialKey,color:string) => mk(key,{color:new THREE.Color(color),
    metalness:.24,roughness:.28,clearcoat:.56,clearcoatRoughness:.16,
    normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.08,.08)});
  const base: Record<ForgeMaterialKey, THREE.MeshPhysicalMaterial> = {
    opRed:enamel('opRed','#ad0d24'), opRedFlame:enamel('opRedFlame','#ad0d24'),
    opBlue:enamel('opBlue','#0d307a'), opBlueFlame:enamel('opBlueFlame','#0d307a'),
    opSteel:mk('opSteel',{color:0xc1c7ce,metalness:.96,roughness:.34,normalMap:brushed,normalScale:new THREE.Vector2(.16,.16)}),
    opRubber:mk('opRubber',{color:0x282829,metalness:0,roughness:.89,normalMap:stipple,normalScale:new THREE.Vector2(.32,.32)}),
    opRam:mk('opRam',{color:0x353940,metalness:.68,roughness:.52,normalMap:turned,normalScale:new THREE.Vector2(.13,.13)}),
    crimsonClearcoat: mk('crimsonClearcoat', {
      color: new THREE.Color('#ad0d24'),
      metalness: 0.72,
      roughness: 0.19,
      normalMap: flakeNormalTex,
      normalScale: new THREE.Vector2(0.14, 0.14),
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 0.12,
      iridescenceIOR: 1.38,
      reflectivity: 0.96,
      envMapIntensity: 1.82,
    }),
    royalBlueClearcoat: mk('royalBlueClearcoat', {
      color: new THREE.Color('#0d307a'),
      metalness: 0.74,
      roughness: 0.19,
      normalMap: flakeNormalTex,
      normalScale: new THREE.Vector2(0.14, 0.14),
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 0.14,
      iridescenceIOR: 1.4,
      reflectivity: 0.96,
      envMapIntensity: 1.82,
    }),
    crimsonFlameCoat: mk('crimsonFlameCoat', {
      color: new THREE.Color('#ad0d24'),
      normalMap: flakeNormalTex,
      normalScale: new THREE.Vector2(0.15, 0.15),
      metalness: 0.72,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.035,
      iridescence: 0.14,
      iridescenceIOR: 1.38,
      reflectivity: 0.98,
      envMapIntensity: 1.85,
    }),
    royalBlueFlameCoat: mk('royalBlueFlameCoat', {
      color: new THREE.Color('#0d307a'),
      normalMap: flakeNormalTex,
      normalScale: new THREE.Vector2(0.15, 0.15),
      metalness: 0.74,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.035,
      iridescence: 0.15,
      iridescenceIOR: 1.4,
      reflectivity: 0.98,
      envMapIntensity: 1.85,
    }),
    bumblebeeYellow: mk('bumblebeeYellow', {
      color: new THREE.Color('#f7b500'),
      normalMap: flakeNormalTex,
      normalScale: new THREE.Vector2(0.13, 0.13),
      metalness: 0.70,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.035,
      reflectivity: 0.96,
      envMapIntensity: 1.80,
    }),
    carbonStealth: mk('carbonStealth', {
      color: new THREE.Color('#1d2430'),
      roughnessMap: gunmetalRoughTex ?? undefined,
      bumpMap: metalBumpTex ?? undefined,
      bumpScale: 0.014,
      metalness: 0.42,
      roughness: 0.34,
      clearcoat: 0.55,
      clearcoatRoughness: 0.16,
      envMapIntensity: 1.35,
    }),
    venomViolet: mk('venomViolet', {
      color: new THREE.Color('#521688'),
      normalMap: flakeNormalTex,
      normalScale: new THREE.Vector2(0.15, 0.15),
      metalness: 0.76,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.035,
      iridescence: 0.65,
      iridescenceIOR: 1.52,
      reflectivity: 0.98,
      envMapIntensity: 1.85,
    }),
    gorillaGraphite: mk('gorillaGraphite',{
      color:new THREE.Color('#595749'),roughnessMap:gunmetalRoughTex??undefined,bumpMap:metalBumpTex??undefined,
      bumpScale:.012,metalness:.59,roughness:.51,envMapIntensity:1.35,
    }),
    gorillaSaddleSteel: mk('gorillaSaddleSteel',{
      color:new THREE.Color('#90949a'),normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.12,.12),
      metalness:.75,roughness:.37,clearcoat:.22,clearcoatRoughness:.27,envMapIntensity:1.46,
    }),
    crocSiltEnamel: mk('crocSiltEnamel', {
      color: new THREE.Color('#406965'), normalMap: flakeNormalTex, normalScale: new THREE.Vector2(.13,.13),
      roughnessMap: gunmetalRoughTex ?? undefined, roughness: .46, metalness: .65,
      clearcoat: .29, clearcoatRoughness: .26, envMapIntensity: 1.35,
    }),
    crocOliveSteel: mk('crocOliveSteel', {
      color: new THREE.Color('#78794f'), bumpMap: metalBumpTex ?? undefined, bumpScale: .011,
      roughness: .39, metalness: .71, clearcoat: .22, clearcoatRoughness: .23, envMapIntensity: 1.31,
    }),
    dragonEmerald: mk('dragonEmerald', {
      color: new THREE.Color('#0a786f'),
      normalMap: flakeNormalTex,
      normalScale: new THREE.Vector2(0.16, 0.16),
      metalness: 0.78,
      roughness: 0.19,
      clearcoat: 1.0,
      clearcoatRoughness: 0.038,
      iridescence: 0.45,
      iridescenceIOR: 1.46,
      reflectivity: 0.96,
      envMapIntensity: 1.82,
    }),
    ivoryWhiteClearcoat: mk('ivoryWhiteClearcoat', {
      color: new THREE.Color('#ced9e8'),
      normalMap: flakeNormalTex,
      normalScale: new THREE.Vector2(0.11, 0.11),
      metalness: 0.36,
      roughness: 0.25,
      clearcoat: 0.88,
      clearcoatRoughness: 0.08,
      reflectivity: 0.86,
      envMapIntensity: 1.18,
    }),
    jungleAmber: mk('jungleAmber', {
      color: new THREE.Color('#8a7828'),
      normalMap: flakeNormalTex,
      normalScale: new THREE.Vector2(0.14, 0.14),
      metalness: 0.76,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 0.22,
      iridescenceIOR: 1.42,
      reflectivity: 0.94,
      envMapIntensity: 1.72,
    }),
    tigerStripeCoat: mk('tigerStripeCoat', {
      color: new THREE.Color('#f57c00'),
      normalMap: flakeNormalTex,
      normalScale: new THREE.Vector2(0.13, 0.13),
      metalness: 0.70,
      roughness: 0.19,
      clearcoat: 1.0,
      clearcoatRoughness: 0.038,
      reflectivity: 0.96,
      envMapIntensity: 1.75,
    }),
    oceanicCobalt: mk('oceanicCobalt', {
      color: new THREE.Color('#0e64a0'),
      normalMap: flakeNormalTex,
      normalScale: new THREE.Vector2(0.14, 0.14),
      metalness: 0.76,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.035,
      iridescence: 0.36,
      iridescenceIOR: 1.45,
      reflectivity: 0.97,
      envMapIntensity: 1.82,
    }),
    abyssalIridescentChitin: mk('abyssalIridescentChitin', {
      color: new THREE.Color('#0c5e78'),
      normalMap: aquaticNormalTex,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughnessMap: aquaticRoughTex,
      metalness: 0.78,
      roughness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      iridescence: 0.92,
      iridescenceIOR: 1.56,
      reflectivity: 0.98,
      envMapIntensity: 1.85,
    }),
    stegoBurnished:mk('stegoBurnished',{color:new THREE.Color('#585d60'),metalness:.74,roughness:.41,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.16,.16),envMapIntensity:1.08}),
    stegoOxblood:mk('stegoOxblood',{color:new THREE.Color('#882e24'),metalness:.66,roughness:.47,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.18,.18),envMapIntensity:1.17}),
    stegoPale:mk('stegoPale',{color:new THREE.Color('#c5ab88'),metalness:.52,roughness:.37,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.13,.13),envMapIntensity:1.26}),
    medusaPearl:mk('medusaPearl',{color:new THREE.Color('#aec4cf'),metalness:.37,roughness:.48,normalMap:aquaticNormalTex,bumpScale:.014,envMapIntensity:1.20}),
    medusaDeepCeramic:mk('medusaDeepCeramic',{color:new THREE.Color('#304c66'),metalness:.45,roughness:.42,normalMap:aquaticNormalTex,envMapIntensity:1.05}),
    medusaCanal:mk('medusaCanal',{color:new THREE.Color('#8fd4da'),emissive:new THREE.Color('#08646e'),emissiveIntensity:.31,roughness:.31,metalness:.39}),
    medusaMembrane:mk('medusaMembrane',{color:new THREE.Color('#91ccd8'),transparent:true,opacity:.48,depthWrite:false,roughness:.22,metalness:.11,clearcoat:.88,normalMap:aquaticNormalTex,normalScale:new THREE.Vector2(.13,.13),envMapIntensity:1.32}),
    medusaEye:mk('medusaEye',{color:new THREE.Color('#bde9fa'),emissive:new THREE.Color('#6baed4'),emissiveIntensity:.36,roughness:.28,metalness:.22}),
    biolumGelatinousBell: mk('biolumGelatinousBell', {
      color: new THREE.Color('#22a6e6'),
      emissive: new THREE.Color('#0d88cc'),
      emissiveIntensity: 0.46,
      normalMap: aquaticNormalTex,
      normalScale: new THREE.Vector2(0.26, 0.26),
      metalness: 0.22,
      roughness: 0.10,
      transparent: true,
      opacity: 0.84,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      iridescence: 0.85,
      iridescenceIOR: 1.44,
      reflectivity: 0.96,
      envMapIntensity: 1.80,
      side: THREE.DoubleSide,
    }),
    nautilusNacrePearl: mk('nautilusNacrePearl', {
      color: new THREE.Color('#e6dfd2'),
      map: nautilusNacreTex,
      normalMap: aquaticNormalTex,
      normalScale: new THREE.Vector2(0.32, 0.32),
      metalness: 0.42,
      roughness: 0.20,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 0.78,
      iridescenceIOR: 1.52,
      reflectivity: 0.95,
      envMapIntensity: 1.58,
    }),
    orcaHydroCarbon: mk('orcaHydroCarbon', {
      color: new THREE.Color('#182438'),
      normalMap: aquaticNormalTex,
      normalScale: new THREE.Vector2(0.28, 0.28),
      roughnessMap: aquaticRoughTex,
      metalness: 0.62,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.025,
      iridescence: 0.28,
      iridescenceIOR: 1.42,
      reflectivity: 0.98,
      envMapIntensity: 1.65,
    }),
    insectEmeraldIridescent: mk('insectEmeraldIridescent', {
      color: new THREE.Color('#16a34a'),
      normalMap: flakeNormalTex,
      normalScale: new THREE.Vector2(0.18, 0.18),
      metalness: 0.84,
      roughness: 0.16,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      iridescence: 0.92,
      iridescenceIOR: 1.54,
      reflectivity: 0.98,
      envMapIntensity: 1.88,
    }),
    insectGossamerWing: mk('insectGossamerWing', {
      color: new THREE.Color('#60a5fa'),
      emissive: new THREE.Color('#1e40af'),
      emissiveIntensity: 0.32,
      metalness: 0.34,
      roughness: 0.14,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      side: THREE.DoubleSide,
      clearcoat: 0.95,
      clearcoatRoughness: 0.04,
      iridescence: 0.95,
      iridescenceIOR: 1.48,
      envMapIntensity: 1.9,
    }),
    constructionGreen: mk('constructionGreen', {
      color: new THREE.Color('#78BE20'),
      normalMap: flakeNormalTex,
      normalScale: new THREE.Vector2(0.13, 0.13),
      metalness: 0.66,
      roughness: 0.20,
      clearcoat: 1.0,
      clearcoatRoughness: 0.045,
      reflectivity: 0.95,
      envMapIntensity: 1.75,
    }),
    decepticonPurple: mk('decepticonPurple', {
      color: new THREE.Color('#5B2C86'),
      normalMap: flakeNormalTex,
      normalScale: new THREE.Vector2(0.14, 0.14),
      metalness: 0.76,
      roughness: 0.19,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      iridescence: 0.32,
      iridescenceIOR: 1.44,
      reflectivity: 0.96,
      envMapIntensity: 1.80,
    }),
    hazardStripeCoat: mk('hazardStripeCoat', {
      color: new THREE.Color('#f59e0b'),
      metalness: 0.58,
      roughness: 0.24,
      clearcoat: 0.85,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.55,
    }),
    amberSolarTranslucent: mk('amberSolarTranslucent', {
      color: new THREE.Color('#ffb328'),
      emissive: new THREE.Color('#ff6a00'),
      emissiveIntensity: 0.62,
      metalness: 0.28,
      roughness: 0.12,
      transparent: true,
      opacity: 0.88,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      envMapIntensity: 1.85,
    }),
    heatBluedTitanium: mk('heatBluedTitanium', {
      color: new THREE.Color('#9cb4d8'),
      metalness: 0.92,
      roughness: 0.22,
      iridescence: 0.88,
      iridescenceIOR: 1.58,
      clearcoat: 0.45,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.85,
    }),
    silverClearcoat: mk('silverClearcoat', {
      color: new THREE.Color('#c2d0e2'),
      metalness: 0.82,
      roughness: 0.21,
      normalMap: flakeNormalTex,
      normalScale: new THREE.Vector2(0.11, 0.11),
      clearcoat: 0.92,
      clearcoatRoughness: 0.055,
      envMapIntensity: 1.46,
    }),
    mirrorChrome: mk('mirrorChrome', {
      color: new THREE.Color('#dce6f4'),
      metalness: 0.92,
      roughness: 0.14,
      clearcoat: 0.95,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.52,
    }),
    grimlockTemperedSteel: mk('grimlockTemperedSteel', {
      color: new THREE.Color(gunmetalAlbedoTex ? '#b0afb1' : '#75808a'),
      map: gunmetalAlbedoTex ?? undefined,
      roughnessMap: gunmetalRoughTex ?? undefined,
      bumpMap: metalBumpTex ?? undefined,
      bumpScale: 0.01,
      metalness: 0.87,
      roughness: 0.40,
      anisotropy: isSoftwareGl ? 0 : 0.48,
      clearcoat: 0.13,
      clearcoatRoughness: 0.25,
      envMapIntensity: 1.17,
    }),
    crabHaematite:mk('crabHaematite',{color:new THREE.Color('#873b30'),metalness:.59,roughness:.53,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.20,.20),bumpMap:metalBumpTex??undefined,bumpScale:.016,envMapIntensity:1.09}),
    crabOxide:mk('crabOxide',{color:new THREE.Color('#ae634c'),metalness:.54,roughness:.57,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.21,.21),bumpMap:metalBumpTex??undefined,bumpScale:.019,envMapIntensity:1.06}),
    crabGunmetal:mk('crabGunmetal',{color:new THREE.Color('#526366'),metalness:.75,roughness:.47,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.20,.20),bumpMap:metalBumpTex??undefined,bumpScale:.015,envMapIntensity:1.09}),
    crabIngot:mk('crabIngot',{color:new THREE.Color('#b09565'),metalness:.79,roughness:.40,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.16,.16),bumpMap:metalBumpTex??undefined,bumpScale:.016,envMapIntensity:1.12}),
    crabLensAmber:mk('crabLensAmber',{color:new THREE.Color('#f2b653'),emissive:new THREE.Color('#874716'),emissiveIntensity:.33,metalness:.41,roughness:.33}),
    octBasalt:mk('octBasalt',{color:new THREE.Color('#324649'),metalness:.66,roughness:.55,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.24,.24),bumpMap:metalBumpTex??undefined,bumpScale:.020,envMapIntensity:1.10}),
    octTeal:mk('octTeal',{color:new THREE.Color('#526e71'),metalness:.62,roughness:.52,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.19,.19),bumpMap:metalBumpTex??undefined,bumpScale:.014,envMapIntensity:1.08}),
    octUmber:mk('octUmber',{color:new THREE.Color('#695150'),metalness:.41,roughness:.65,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.22,.22),bumpMap:metalBumpTex??undefined,bumpScale:.022,envMapIntensity:1.02}),
    octBronze:mk('octBronze',{color:new THREE.Color('#a58357'),metalness:.73,roughness:.41,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.12,.12),bumpMap:metalBumpTex??undefined,bumpScale:.013,envMapIntensity:1.17}),
    octEyeAmber:mk('octEyeAmber',{color:new THREE.Color('#f4b84c'),emissive:new THREE.Color('#8a4615'),emissiveIntensity:.29,metalness:.38,roughness:.27}),
    zhuVermilion: mk('zhuVermilion',{color:new THREE.Color('#bb392a'),metalness:.47,roughness:.44,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.24,.24),bumpMap:metalBumpTex??undefined,bumpScale:.018,envMapIntensity:1.12}),
    zhuLacquer: mk('zhuLacquer',{color:new THREE.Color('#632f2b'),metalness:.56,roughness:.42,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.18,.18),bumpMap:metalBumpTex??undefined,bumpScale:.010,envMapIntensity:1.02}),
    zhuBrass: mk('zhuBrass',{color:new THREE.Color('#bf903f'),metalness:.69,roughness:.40,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.14,.14),bumpMap:metalBumpTex??undefined,bumpScale:.014,envMapIntensity:1.18}),
    zhuEyeAmber: mk('zhuEyeAmber',{color:new THREE.Color('#ffd557'),emissive:new THREE.Color('#d78220'),emissiveIntensity:.75,metalness:.3,roughness:.27}),
    zhuHaloAmber: mk('zhuHaloAmber',{color:new THREE.Color('#ffb743'),emissive:new THREE.Color('#e47a18'),emissiveIntensity:.10,metalness:.32,roughness:.32}),
    ptOxide: mk('ptOxide',{color:new THREE.Color('#556974'),metalness:.60,roughness:.51,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.15,.15),roughnessMap:gunmetalRoughTex??undefined,bumpMap:metalBumpTex??undefined,bumpScale:.017,envMapIntensity:1.10}),
    ptWingcloth: mk('ptWingcloth',{color:new THREE.Color('#8a5149'),metalness:.23,roughness:.68,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.20,.20),roughnessMap:gunmetalRoughTex??undefined,bumpMap:metalBumpTex??undefined,bumpScale:.020,envMapIntensity:.82}),
    ptBrassSheath: mk('ptBrassSheath',{color:new THREE.Color('#ad8262'),metalness:.61,roughness:.45,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.12,.12),roughnessMap:gunmetalRoughTex??undefined,bumpMap:metalBumpTex??undefined,bumpScale:.016,envMapIntensity:1.11}),
    alloOxide: mk('alloOxide',{color:new THREE.Color('#696467'),metalness:.56,roughness:.54,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.18,.18),roughnessMap:gunmetalRoughTex??undefined,bumpMap:metalBumpTex??undefined,bumpScale:.019,envMapIntensity:1.08}),
    alloGray: mk('alloGray',{color:new THREE.Color('#65727b'),metalness:.76,roughness:.46,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.18,.18),roughnessMap:gunmetalRoughTex??undefined,bumpMap:metalBumpTex??undefined,bumpScale:.015,envMapIntensity:1.19}),
    alloCinder: mk('alloCinder',{color:new THREE.Color('#9b4d42'),metalness:.62,roughness:.49,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.15,.15),roughnessMap:gunmetalRoughTex??undefined,bumpMap:metalBumpTex??undefined,bumpScale:.016,envMapIntensity:1.10}),
    diloBlueIron: mk('diloBlueIron',{color:new THREE.Color('#667d7d'),metalness:.67,roughness:.49,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.13,.13),roughnessMap:gunmetalRoughTex??undefined,bumpMap:metalBumpTex??undefined,bumpScale:.014,envMapIntensity:1.16}),
    diloRaku: mk('diloRaku',{color:new THREE.Color('#58655f'),metalness:.56,roughness:.52,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.15,.15),roughnessMap:gunmetalRoughTex??undefined,bumpMap:metalBumpTex??undefined,bumpScale:.015,envMapIntensity:1.12}),
    diloBurntViolet: mk('diloBurntViolet',{color:new THREE.Color('#8f596c'),metalness:.64,roughness:.45,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.10,.10),roughnessMap:gunmetalRoughTex??undefined,bumpMap:metalBumpTex??undefined,bumpScale:.012,envMapIntensity:1.19}),
    paraPetrol: mk('paraPetrol',{color:new THREE.Color('#366778'),metalness:.66,roughness:.44,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.14,.14),roughnessMap:gunmetalRoughTex??undefined,bumpMap:metalBumpTex??undefined,bumpScale:.014,envMapIntensity:1.18}),
    paraIvory: mk('paraIvory',{color:new THREE.Color('#c0b194'),metalness:.54,roughness:.51,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.115,.115),roughnessMap:gunmetalRoughTex??undefined,bumpMap:metalBumpTex??undefined,bumpScale:.014,envMapIntensity:1.14}),
    ankyloBasalt: mk('ankyloBasalt',{color:new THREE.Color('#64645a'),metalness:.64,roughness:.53,
      normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.125,.125),roughnessMap:gunmetalRoughTex??undefined,
      bumpMap:metalBumpTex??undefined,bumpScale:.018,anisotropy:isSoftwareGl?0:.19,envMapIntensity:1.13}),
    ankyloAntiqueVerdigris: mk('ankyloAntiqueVerdigris',{color:new THREE.Color('#859583'),metalness:.68,roughness:.46,
      normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.11,.11),roughnessMap:gunmetalRoughTex??undefined,
      bumpMap:metalBumpTex??undefined,bumpScale:.016,anisotropy:isSoftwareGl?0:.22,envMapIntensity:1.18}),
    spinoStormBlue: mk('spinoStormBlue',{color:new THREE.Color('#607d8b'),metalness:.64,roughness:.47,
      normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.13,.13),roughnessMap:gunmetalRoughTex??undefined,
      bumpMap:metalBumpTex??undefined,bumpScale:.018,anisotropy:isSoftwareGl?0:.22,envMapIntensity:1.12}),
    spinoTideBrass: mk('spinoTideBrass',{color:new THREE.Color('#aa6941'),metalness:.70,roughness:.47,
      normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.082,.082),roughnessMap:gunmetalRoughTex??undefined,
      bumpMap:metalBumpTex??undefined,bumpScale:.015,anisotropy:isSoftwareGl?0:.29,envMapIntensity:1.14}),
    raptorPatina: mk('raptorPatina',{color:new THREE.Color(gunmetalAlbedoTex?'#81998b':'#617c72'),map:gunmetalAlbedoTex??undefined,roughnessMap:gunmetalRoughTex??undefined,normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.074,.074),bumpMap:metalBumpTex??undefined,bumpScale:.013,metalness:.69,roughness:.49,anisotropy:isSoftwareGl?0:.27,envMapIntensity:1.14}),
    raptorFerriticAccent: mk('raptorFerriticAccent',{
      color:new THREE.Color('#b7c2b8'),normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.07,.07),
      roughnessMap:gunmetalRoughTex??undefined,bumpMap:metalBumpTex??undefined,bumpScale:.010,
      metalness:.61,roughness:.43,anisotropy:isSoftwareGl?0:.32,envMapIntensity:1.12,
    }),
    brachioOxidizedSteel: mk('brachioOxidizedSteel',{
      color:new THREE.Color(gunmetalAlbedoTex?'#a5b8b3':'#829a99'),
      map:gunmetalAlbedoTex??undefined,roughnessMap:gunmetalRoughTex??undefined,
      normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.07,.07),
      bumpMap:metalBumpTex??undefined,bumpScale:.016,
      metalness:.75,roughness:.50,anisotropy:isSoftwareGl?0:.38,envMapIntensity:1.12,
    }),
    darkGunmetal: mk('darkGunmetal', {
      color: new THREE.Color(gunmetalAlbedoTex ? '#8d9cb0' : '#242d3a'),
      map: gunmetalAlbedoTex ?? undefined,
      roughnessMap: gunmetalRoughTex ?? undefined,
      bumpMap: metalBumpTex ?? undefined,
      bumpScale: 0.018,
      metalness: 0.90,
      roughness: 0.42,
      anisotropy: isSoftwareGl ? 0 : 0.65,
      clearcoat: 0.08,
      clearcoatRoughness: 0.36,
      envMapIntensity: 1.38,
    }),
    brushedTitanium: mk('brushedTitanium', {
      color: new THREE.Color(gunmetalAlbedoTex ? '#a2b2c6' : '#323e4f'),
      map: gunmetalAlbedoTex ?? undefined,
      roughnessMap: gunmetalRoughTex ?? undefined,
      bumpMap: metalBumpTex ?? undefined,
      bumpScale: 0.015,
      metalness: 0.90,
      roughness: 0.38,
      anisotropy: isSoftwareGl ? 0 : 0.78,
      clearcoat: 0.10,
      envMapIntensity: 1.45,
    }),
    triTemperedBlue: mk('triTemperedBlue', {
      color: new THREE.Color('#37566b'),
      metalness:.78, roughness:.43, roughnessMap:gunmetalRoughTex??undefined,
      normalMap:flakeNormalTex, normalScale:new THREE.Vector2(.074,.074),
      bumpMap:metalBumpTex??undefined,bumpScale:.011,anisotropy:isSoftwareGl?0:.30,
      clearcoat:.16,clearcoatRoughness:.29,envMapIntensity:1.28,
    }),
    triPatinatedBronze: mk('triPatinatedBronze', {
      color: new THREE.Color('#96764b'),
      metalness:.80,roughness:.48,roughnessMap:gunmetalRoughTex??undefined,
      normalMap:flakeNormalTex,normalScale:new THREE.Vector2(.063,.063),
      bumpMap:metalBumpTex??undefined,bumpScale:.016,anisotropy:isSoftwareGl?0:.22,
      clearcoat:.10,envMapIntensity:1.19,
    }),
    hydraulicBrass: mk('hydraulicBrass', {
      color: new THREE.Color('#d4a64a'),
      metalness: 0.86,
      roughness: 0.32,
      roughnessMap: gunmetalRoughTex ?? undefined,
      bumpMap: metalBumpTex ?? undefined,
      bumpScale: 0.008,
      clearcoat: 0.12,
      envMapIntensity: 1.45,
    }),
    copperActuator: mk('copperActuator', {
      color: new THREE.Color('#be683e'),
      metalness: 0.85,
      roughness: 0.35,
      roughnessMap: gunmetalRoughTex ?? undefined,
      bumpMap: metalBumpTex ?? undefined,
      bumpScale: 0.008,
      clearcoat: 0.10,
      envMapIntensity: 1.38,
    }),
    tireRubber: mk('tireRubber', {
      color: new THREE.Color('#1c222b'),
      metalness: 0.08,
      roughness: 0.78,
      bumpMap: metalBumpTex ?? undefined,
      bumpScale: 0.016,
      clearcoat: 0.04,
      envMapIntensity: 0.62,
    }),
    caliperRed: mk('caliperRed', {
      color: new THREE.Color('#d41626'),
      metalness: 0.68,
      roughness: 0.20,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.55,
    }),
    smokedGlass: mk('smokedGlass', {
      color: new THREE.Color('#16426e'),
      metalness: 0.20,
      roughness: 0.05,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      clearcoat: 1.0,
      clearcoatRoughness: 0.025,
      envMapIntensity: 1.65,
      side: THREE.DoubleSide,
    }),
    matrixCoreCyan: mk('matrixCoreCyan', {
      color: new THREE.Color('#7ce4f8'),
      emissive: new THREE.Color('#00bfe6'),
      emissiveIntensity: 1.24,
      metalness: 0.24,
      roughness: 0.16,
    }),
    opticCyan: mk('opticCyan', {
      color: new THREE.Color('#86ecfb'),
      emissive: new THREE.Color('#00c8eb'),
      emissiveIntensity: 1.22,
      metalness: 0.20,
      roughness: 0.14,
    }),
    crimsonOptic: mk('crimsonOptic', {
      color: new THREE.Color('#f46b84'),
      emissive: new THREE.Color('#e61238'),
      emissiveIntensity: 1.22,
      metalness: 0.20,
      roughness: 0.14,
    }),
    energonOrange: mk('energonOrange', {
      color: new THREE.Color('#f57c20'),
      emissive: new THREE.Color('#e64400'),
      emissiveIntensity: 1.16,
      metalness: 0.26,
      roughness: 0.16,
      side: THREE.DoubleSide,
    }),
    headlightWarm: mk('headlightWarm', {
      color: new THREE.Color('#f6e7c2'),
      emissive: new THREE.Color('#eaa43c'),
      emissiveIntensity: 1.14,
      metalness: 0.18,
      roughness: 0.15,
    }),
    // Museum-grade Italian Futurist sculpture PBR metals (ZERO neon emissive, pure studio reflection!)
    futuristLiquidChrome: mk('futuristLiquidChrome', {
      color: new THREE.Color(0xdce2e8),
      metalness: 0.98,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.65,
      side: THREE.DoubleSide,
    }),
    futuristBrushedTitanium: mk('futuristBrushedTitanium', {
      color: new THREE.Color(0x4b515a),
      metalness: 0.90,
      roughness: 0.24,
      normalMap: brushed,
      normalScale: new THREE.Vector2(0.10, 0.10),
      envMapIntensity: 1.45,
      side: THREE.DoubleSide,
    }),
    futuristSonicBrass: mk('futuristSonicBrass', {
      color: new THREE.Color(0xc9a556),
      metalness: 0.94,
      roughness: 0.16,
      clearcoat: 0.65,
      clearcoatRoughness: 0.14,
      normalMap: brushed,
      normalScale: new THREE.Vector2(0.06, 0.06),
      envMapIntensity: 1.55,
      side: THREE.DoubleSide,
    }),
    futuristObsidianChrome: mk('futuristObsidianChrome', {
      color: new THREE.Color(0x1b1e24),
      metalness: 0.96,
      roughness: 0.14,
      clearcoat: 0.85,
      clearcoatRoughness: 0.10,
      envMapIntensity: 1.50,
      side: THREE.DoubleSide,
    }),
    futuristAeroCobalt: mk('futuristAeroCobalt', {
      color: new THREE.Color(0x2c4257),
      metalness: 0.92,
      roughness: 0.18,
      clearcoat: 0.70,
      clearcoatRoughness: 0.14,
      envMapIntensity: 1.50,
      side: THREE.DoubleSide,
    }),
    futuristPlatinumWhite: mk('futuristPlatinumWhite', {
      color: new THREE.Color(0xebeff4),
      metalness: 0.95,
      roughness: 0.11,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.60,
      side: THREE.DoubleSide,
    }),
    futuristVerdigrisBronze: mk('futuristVerdigrisBronze', {
      color: new THREE.Color(0x3b4d47),
      metalness: 0.91,
      roughness: 0.19,
      clearcoat: 0.65,
      clearcoatRoughness: 0.14,
      normalMap: brushed,
      normalScale: new THREE.Vector2(0.08, 0.08),
      envMapIntensity: 1.48,
      side: THREE.DoubleSide,
    }),
  };

  const ghostAll = {} as Record<ForgeMaterialKey, THREE.MeshPhysicalMaterial>;
  const trackedHighlight = {} as Record<ForgeMaterialKey, THREE.MeshPhysicalMaterial>;

  (Object.keys(base) as ForgeMaterialKey[]).forEach((k) => {
    const mode = shaderModes[k] ?? 'standard_rolloff';
    const g = base[k].clone();
    g.transparent = true;
    g.opacity = 0.18;
    g.depthWrite = false;
    g.emissiveIntensity = Math.min(g.emissiveIntensity, 0.25);
    applyForgeSurfaceShader(g, `ghost18-${k}`, mode, 0.0,k);
    ghostAll[k] = g;

    const th = base[k].clone();
    if (mode !== 'emissive_channel') {
      th.emissive = new THREE.Color('#00b8e6');
      th.emissiveIntensity = 0.08;
      applyForgeSurfaceShader(th, `tracked-${k}`, mode, 0.6,k);
    } else {
      applyForgeSurfaceShader(th, `tracked-em-${k}`, mode, 0.0);
    }
    trackedHighlight[k] = th;
  });

  const setClearcoatScale = (scale01: number) => {
    if (isSoftwareGl) return;
    const s = Math.max(0, Math.min(1, scale01));
    (Object.keys(base) as ForgeMaterialKey[]).forEach((k) => {
      const defCc = defaultClearcoats[k] ?? 0;
      base[k].clearcoat = defCc * s;
      trackedHighlight[k].clearcoat = defCc * s;
    });
  };

  const setClippingPlane = (plane: THREE.Plane | null) => {
    const planes = plane ? [plane] : null;
    (Object.keys(base) as ForgeMaterialKey[]).forEach((k) => {
      base[k].clippingPlanes = planes;
      ghostAll[k].clippingPlanes = planes;
      trackedHighlight[k].clippingPlanes = planes;
    });
  };

  return {
    base,
    ghostAll,
    trackedHighlight,
    setClearcoatScale,
    setClippingPlane,
    dispose: () => {
      Object.values(base).forEach((m) => m.dispose());
      Object.values(ghostAll).forEach((m) => m.dispose());
      Object.values(trackedHighlight).forEach((m) => m.dispose());
      texturesToDispose.forEach((t) => t.dispose());
    },
  };
}

/**
 * Normalizes UVs into [0..1] planar box space and applies crisp hard-surface crease normals
 * (`toCreasedNormals`) so curved aerodynamic splines stay smooth while 30°~90° chamfers catch razor-sharp glints!
 */
function finalizeHardSurfaceGeometry(
  rawGeo: THREE.BufferGeometry,
  creaseRad = 0.44
): THREE.BufferGeometry {
  const creased = toCreasedNormals(rawGeo, creaseRad);
  if (creased !== rawGeo) {
    rawGeo.dispose();
  }
  creased.computeBoundingBox();
  const bb = creased.boundingBox;
  const pos = creased.attributes.position;
  const norm = creased.attributes.normal;
  if (!bb || !pos) return creased;

  const sx = Math.max(0.05, bb.max.x - bb.min.x);
  const sy = Math.max(0.05, bb.max.y - bb.min.y);
  const sz = Math.max(0.05, bb.max.z - bb.min.z);

  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = norm ? Math.abs(norm.getX(i)) : 0;
    const nz = norm ? Math.abs(norm.getZ(i)) : 1;
    if (nx > nz && nx > 0.6) {
      uvs[i * 2] = (z - bb.min.z) / sz;
      uvs[i * 2 + 1] = (y - bb.min.y) / sy;
    } else {
      uvs[i * 2] = (x - bb.min.x) / sx;
      uvs[i * 2 + 1] = (y - bb.min.y) / sy;
    }
  }
  creased.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return creased;
}

function makeSplineChamferShape(pts: [number, number][], cornerRadius = 0.032): THREE.Shape {
  const s = new THREE.Shape();
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];

    const v1x = prev[0] - curr[0];
    const v1y = prev[1] - curr[1];
    const len1 = Math.hypot(v1x, v1y) || 1;
    const v2x = next[0] - curr[0];
    const v2y = next[1] - curr[1];
    const len2 = Math.hypot(v2x, v2y) || 1;

    const r = Math.min(cornerRadius, len1 * 0.32, len2 * 0.32);
    const p1x = curr[0] + (v1x / len1) * r;
    const p1y = curr[1] + (v1y / len1) * r;
    const p2x = curr[0] + (v2x / len2) * r;
    const p2y = curr[1] + (v2y / len2) * r;

    if (i === 0) {
      s.moveTo(p1x, p1y);
    } else {
      s.lineTo(p1x, p1y);
    }
    s.quadraticCurveTo(curr[0], curr[1], p2x, p2y);
  }
  s.closePath();
  return s;
}

function extrudeSplineShape(
  shape: THREE.Shape,
  depth: number,
  bevelSize = 0.028,
  bevelThickness = 0.032,
  bevelSegments = 2,
  curveSegments = 10
): THREE.BufferGeometry {
  const geo = new THREE.ExtrudeGeometry(shape, {
    steps: 1,
    depth,
    bevelEnabled: true,
    bevelThickness,
    bevelSize,
    bevelSegments,
    curveSegments,
  });
  geo.center();
  return finalizeHardSurfaceGeometry(geo);
}

function extrudeBeveled(
  pts: [number, number][],
  depth: number,
  bevelSize = 0.026,
  bevelThickness = 0.028,
  bevelSegments = 2,
  cornerRadius = 0.024
): THREE.BufferGeometry {
  const shape = makeSplineChamferShape(pts, cornerRadius);
  return extrudeSplineShape(shape, depth, bevelSize, bevelThickness, bevelSegments, 8);
}

function mergeHardSurfaceParts(parts: THREE.BufferGeometry[], creaseRad = 0.44): THREE.BufferGeometry {
  const nonIndexedParts = parts.map((p) => {
    const ni = p.index ? p.toNonIndexed() : p.clone();
    // Strip uv/tangent mismatches before mergeGeometries; finalizeHardSurfaceGeometry rebuilds clean UVs
    if (ni.attributes.uv) ni.deleteAttribute('uv');
    if (ni.attributes.tangent) ni.deleteAttribute('tangent');
    p.dispose();
    return ni;
  });
  const merged = mergeGeometries(nonIndexedParts, false);
  for (const ni of nonIndexedParts) ni.dispose();
  return finalizeHardSurfaceGeometry(merged, creaseRad);
}

/**
 * Builds a sculpted multi-tier hard-surface armor assembly combining:
 * - Curved spline chamfered main hull (`ExtrudeGeometry` with multi-step bevel)
 * - Raised `RoundedBoxGeometry` central power-dome / stiffener ridge
 * - Inward-folded beveled Side Flanges (-Z return wings)
 */
function buildSculptedFlangedArmor(params: {
  frontShape: THREE.Shape;
  frontDepth: number;
  bevel: number;
  ridgeSize?: [number, number, number];
  ridgeOffsetY?: number;
  flangeX: number;
  flangeHeight: number;
  flangeReturnDepth: number;
  flangeThickness: number;
  flangeToeInRad?: number;
}): THREE.BufferGeometry {
  const {
    frontShape,
    frontDepth,
    bevel,
    ridgeSize,
    ridgeOffsetY = 0,
    flangeX,
    flangeHeight,
    flangeReturnDepth,
    flangeThickness,
    flangeToeInRad = 0.24,
  } = params;

  const subParts: THREE.BufferGeometry[] = [];
  const mainSlab = new THREE.ExtrudeGeometry(frontShape, {
    steps: 1,
    depth: frontDepth,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 10,
  });
  mainSlab.center();
  subParts.push(mainSlab);

  if (ridgeSize) {
    const ridge = new RoundedBoxGeometry(
      ridgeSize[0],
      ridgeSize[1],
      ridgeSize[2],
      3,
      Math.min(0.032, Math.min(ridgeSize[0], ridgeSize[1], ridgeSize[2]) * 0.28)
    );
    ridge.translate(0, ridgeOffsetY, frontDepth * 0.42);
    subParts.push(ridge);
  }

  const halfH = flangeHeight * 0.5;
  const halfT = flangeThickness * 0.5;
  for (const side of [-1, 1] as const) {
    const wingShape = makeSplineChamferShape(
      [
        [-halfT, -halfH],
        [halfT, -halfH * 0.92],
        [halfT, halfH * 0.9],
        [-halfT, halfH],
      ],
      0.018
    );
    const wing = new THREE.ExtrudeGeometry(wingShape, {
      steps: 1,
      depth: flangeReturnDepth,
      bevelEnabled: true,
      bevelThickness: bevel * 0.7,
      bevelSize: bevel * 0.7,
      bevelSegments: 2,
      curveSegments: 6,
    });
    wing.center();
    wing.rotateY(side * -flangeToeInRad);
    wing.translate(side * flangeX, 0, -(frontDepth * 0.34 + flangeReturnDepth * 0.36));
    subParts.push(wing);
  }

  return mergeHardSurfaceParts(subParts, 0.42);
}

function createInvoluteGearGeometry(
  teeth: number,
  innerR: number,
  outerR: number,
  depth: number
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.24;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.66;
    const a4 = a0 + step * 0.76;
    const rRoot = outerR * 0.81;
    if (i === 0) shape.moveTo(Math.cos(a0) * rRoot, Math.sin(a0) * rRoot);
    else shape.lineTo(Math.cos(a0) * rRoot, Math.sin(a0) * rRoot);
    shape.lineTo(Math.cos(a1) * rRoot, Math.sin(a1) * rRoot);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rRoot, Math.sin(a4) * rRoot);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  return extrudeSplineShape(shape, depth, 0.008, 0.008, 1, 6);
}

function createDeepTreadTireGeometry(outerR: number, width: number): THREE.BufferGeometry {
  const hw = width * 0.5;
  const innerR = outerR * 0.58;
  const pts = [
    new THREE.Vector2(innerR, -hw * 0.88),
    new THREE.Vector2(outerR * 0.88, -hw),
    new THREE.Vector2(outerR, -hw * 0.78),
    new THREE.Vector2(outerR, -hw * 0.34),
    new THREE.Vector2(outerR * 0.93, -hw * 0.24),
    new THREE.Vector2(outerR * 0.93, -hw * 0.11),
    new THREE.Vector2(outerR, -hw * 0.03),
    new THREE.Vector2(outerR, hw * 0.03),
    new THREE.Vector2(outerR * 0.93, hw * 0.11),
    new THREE.Vector2(outerR * 0.93, hw * 0.24),
    new THREE.Vector2(outerR, hw * 0.34),
    new THREE.Vector2(outerR, hw * 0.78),
    new THREE.Vector2(outerR * 0.88, hw),
    new THREE.Vector2(innerR, hw * 0.88),
    new THREE.Vector2(innerR, -hw * 0.88),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.rotateZ(Math.PI * 0.5);
  geo.computeVertexNormals();
  return geo;
}

function createSteppedRimGeometry(rimR: number, width: number): THREE.BufferGeometry {
  const hw = width * 0.46;
  const pts = [
    new THREE.Vector2(0.04, -hw * 0.55),
    new THREE.Vector2(rimR * 0.42, -hw * 0.6),
    new THREE.Vector2(rimR * 0.98, -hw * 0.85),
    new THREE.Vector2(rimR, -hw * 0.92),
    new THREE.Vector2(rimR, hw * 0.92),
    new THREE.Vector2(rimR * 0.92, hw * 0.88),
    new THREE.Vector2(rimR * 0.62, hw * 0.42),
    new THREE.Vector2(rimR * 0.28, hw * 0.65),
    new THREE.Vector2(0.03, hw * 0.65),
  ];
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.rotateZ(Math.PI * 0.5);
  geo.computeVertexNormals();
  return geo;
}

function createVentilatedRotorGeometry(outerR: number): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, Math.PI * 2, false);
  const centerHole = new THREE.Path();
  centerHole.absarc(0, 0, outerR * 0.38, 0, Math.PI * 2, true);
  shape.holes.push(centerHole);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const h = new THREE.Path();
    h.absarc(
      Math.cos(a) * outerR * 0.68,
      Math.sin(a) * outerR * 0.68,
      outerR * 0.08,
      0,
      Math.PI * 2,
      true
    );
    shape.holes.push(h);
  }
  const geo = extrudeSplineShape(shape, 0.036, 0.005, 0.005, 1, 12);
  geo.rotateY(Math.PI * 0.5);
  return geo;
}

export function createForgeGeometryKit(): ForgeGeometryKit {
  const geos: THREE.BufferGeometry[] = [];
  const reg = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };

  // 1. Primary Chest & Hood Armor: Curved spline brow + stepped RoundedBox power-dome + chamfered Side Flanges
  const chestSpline = new THREE.Shape();
  chestSpline.moveTo(-0.36, -0.23);
  chestSpline.quadraticCurveTo(0, -0.26, 0.36, -0.23);
  chestSpline.lineTo(0.45, -0.02);
  chestSpline.bezierCurveTo(0.44, 0.14, 0.37, 0.23, 0.28, 0.24);
  chestSpline.bezierCurveTo(0.1, 0.27, -0.1, 0.27, -0.28, 0.24);
  chestSpline.bezierCurveTo(-0.37, 0.23, -0.44, 0.14, -0.45, -0.02);
  chestSpline.closePath();

  const armorPlateWide = reg(
    buildSculptedFlangedArmor({
      frontShape: chestSpline,
      frontDepth: 0.23,
      bevel: 0.032,
      ridgeSize: [0.46, 0.2, 0.09],
      ridgeOffsetY: 0.02,
      flangeX: 0.4,
      flangeHeight: 0.4,
      flangeReturnDepth: 0.22,
      flangeThickness: 0.09,
      flangeToeInRad: 0.26,
    })
  );

  // 2. Sculpted Tapered Shield Armor with raised central chamfered keel
  const taperedMain = extrudeBeveled(
    [
      [-0.23, -0.34],
      [0.23, -0.34],
      [0.35, 0.13],
      [0.16, 0.35],
      [-0.16, 0.35],
      [-0.35, 0.13],
    ],
    0.24,
    0.03,
    0.03,
    2,
    0.035
  );
  const taperedKeel = new RoundedBoxGeometry(0.18, 0.48, 0.11, 3, 0.026);
  taperedKeel.translate(0, 0.01, 0.1);
  const armorPlateTapered = reg(mergeHardSurfaceParts([taperedMain, taperedKeel], 0.42));

  // 3. Authentic Curved Wheel-Arch Fender (Spline arch cutout + flared chamfered brow + step rail — zero boxy trapezoid!)
  const fenderShape = new THREE.Shape();
  fenderShape.moveTo(-0.5, -0.18);
  fenderShape.bezierCurveTo(-0.48, 0.12, -0.36, 0.26, -0.18, 0.27);
  fenderShape.bezierCurveTo(-0.05, 0.28, 0.05, 0.28, 0.18, 0.27);
  fenderShape.bezierCurveTo(0.36, 0.26, 0.48, 0.12, 0.5, -0.18);
  fenderShape.lineTo(0.34, -0.2);
  // Smooth semicircular wheel-well arch cutout!
  fenderShape.bezierCurveTo(0.28, 0.04, 0.15, 0.11, 0.0, 0.11);
  fenderShape.bezierCurveTo(-0.15, 0.11, -0.28, 0.04, -0.34, -0.2);
  fenderShape.closePath();

  const fenderArch = new THREE.ExtrudeGeometry(fenderShape, {
    steps: 1,
    depth: 0.31,
    bevelEnabled: true,
    bevelThickness: 0.034,
    bevelSize: 0.03,
    bevelSegments: 3,
    curveSegments: 14,
  });
  fenderArch.center();
  const fenderCrown = new RoundedBoxGeometry(0.56, 0.09, 0.34, 3, 0.026);
  fenderCrown.translate(0, 0.16, -0.01);
  const armorPlateFender = reg(mergeHardSurfaceParts([fenderArch, fenderCrown], 0.46));

  // 4. Multi-Faceted Swept Shoulder Pauldron (Spline aero wing + raised RoundedBox shoulder pod + side skirts)
  const pauldronSpline = new THREE.Shape();
  pauldronSpline.moveTo(-0.4, -0.24);
  pauldronSpline.quadraticCurveTo(0.0, -0.26, 0.36, -0.18);
  pauldronSpline.bezierCurveTo(0.48, -0.04, 0.52, 0.14, 0.46, 0.24);
  pauldronSpline.bezierCurveTo(0.28, 0.36, 0.04, 0.38, -0.16, 0.33);
  pauldronSpline.quadraticCurveTo(-0.38, 0.26, -0.42, 0.06);
  pauldronSpline.closePath();

  const armorPlatePauldron = reg(
    buildSculptedFlangedArmor({
      frontShape: pauldronSpline,
      frontDepth: 0.29,
      bevel: 0.034,
      ridgeSize: [0.44, 0.18, 0.12],
      ridgeOffsetY: 0.07,
      flangeX: 0.4,
      flangeHeight: 0.44,
      flangeReturnDepth: 0.26,
      flangeThickness: 0.1,
      flangeToeInRad: 0.28,
    })
  );

  // 5. Sculpted Contoured Shin Greave with central V-keel & inward side flanges
  const shinSpline = makeSplineChamferShape(
    [
      [-0.19, -0.58],
      [0.19, -0.58],
      [0.33, 0.22],
      [0.19, 0.58],
      [-0.19, 0.58],
      [-0.33, 0.22],
    ],
    0.042
  );
  const armorPlateShin = reg(
    buildSculptedFlangedArmor({
      frontShape: shinSpline,
      frontDepth: 0.25,
      bevel: 0.032,
      ridgeSize: [0.16, 0.86, 0.11],
      ridgeOffsetY: 0.03,
      flangeX: 0.25,
      flangeHeight: 1.04,
      flangeReturnDepth: 0.24,
      flangeThickness: 0.09,
      flangeToeInRad: 0.24,
    })
  );

  // 6. Heavy Mechanical Boot Sabaton (RoundedBox stabilizer + chamfered sloped toe carapace)
  const bootCarapace = extrudeBeveled(
    [
      [-0.26, -0.15],
      [0.26, -0.15],
      [0.2, 0.16],
      [-0.2, 0.16],
    ],
    0.5,
    0.032,
    0.032,
    2,
    0.03
  );
  const bootAnkleCuff = new RoundedBoxGeometry(0.42, 0.18, 0.34, 3, 0.032);
  bootAnkleCuff.translate(0, 0.08, -0.06);
  const armorPlateBoot = reg(mergeHardSurfaceParts([bootCarapace, bootAnkleCuff], 0.42));

  // 7. Swept Aerodynamic Dorsal Wing / Cab Door Fairing
  const wingShape = new THREE.Shape();
  wingShape.moveTo(-0.14, -0.64);
  wingShape.quadraticCurveTo(0.06, -0.62, 0.2, -0.52);
  wingShape.bezierCurveTo(0.32, -0.1, 0.4, 0.34, 0.38, 0.56);
  wingShape.quadraticCurveTo(0.24, 0.72, 0.06, 0.73);
  wingShape.bezierCurveTo(-0.08, 0.62, -0.16, 0.44, -0.18, 0.32);
  wingShape.closePath();
  const armorWingFin = reg(extrudeSplineShape(wingShape, 0.2, 0.026, 0.026, 2, 10));

  // 8. Aerodynamic Split Eyebrow Spoiler & Roof Fairing Deflector
  const spoilerShape = new THREE.Shape();
  spoilerShape.moveTo(-0.37, -0.05);
  spoilerShape.bezierCurveTo(-0.1, -0.09, 0.18, -0.09, 0.39, -0.06);
  spoilerShape.lineTo(0.33, 0.09);
  spoilerShape.bezierCurveTo(0.12, 0.06, -0.12, 0.06, -0.31, 0.08);
  spoilerShape.closePath();
  const eyebrowSpoiler = reg(extrudeSplineShape(spoilerShape, 0.22, 0.024, 0.024, 2, 10));

  const pointedKneeSpire = reg(
    extrudeBeveled(
      [
        [-0.15, -0.26],
        [0.15, -0.26],
        [0.21, 0.04],
        [0.0, 0.35],
        [-0.21, 0.04],
      ],
      0.22,
      0.026,
      0.026,
      2,
      0.022
    )
  );

  // Broad hinge heel tapering into a curved terminal hook on the same link.
  const tarsal = new THREE.Shape();
  tarsal.moveTo(-.15, -.29);
  tarsal.lineTo(.13, -.29);
  tarsal.quadraticCurveTo(.167, -.09, .121, .11);
  tarsal.quadraticCurveTo(.065, .262, .004, .352);
  tarsal.quadraticCurveTo(-.043, .265, -.064, .178);
  tarsal.quadraticCurveTo(-.141, .016, -.15, -.29);
  tarsal.closePath();
  const spiderTarsalClaw = reg(extrudeSplineShape(tarsal, .16, .016, .016, 1, 9));

  const cybertronianEarFin = reg(
    extrudeBeveled(
      [
        [-0.035, -0.18],
        [0.045, -0.16],
        [0.065, 0.22],
        [-0.012, 0.28],
      ],
      0.1,
      0.012,
      0.012,
      2,
      0.014
    )
  );

  const clawToeSegment = reg(
    new RoundedBoxGeometry(0.19, 0.18, 0.28, 3, 0.03)
  );

  // 9. Rounded & Chamfered Solid Dark Gunmetal Inner Hull Block (machined housing with stepped rib)
  const hullCore = new RoundedBoxGeometry(0.72, 0.62, 0.4, 3, 0.055);
  const hullRib = new RoundedBoxGeometry(0.54, 0.44, 0.46, 2, 0.035);
  const solidInnerHull = reg(mergeHardSurfaceParts([hullCore, hullRib], 0.45));

  const windshieldPane = reg(
    extrudeBeveled(
      [
        [-0.34, -0.22],
        [0.34, -0.22],
        [0.3, 0.22],
        [-0.28, 0.22],
      ],
      0.052,
      0.014,
      0.014,
      2,
      0.025
    )
  );

  // 10. Curved Aerodynamic Peterbilt Sun-Visor / Roof Deflector
  const visorShape = new THREE.Shape();
  visorShape.moveTo(-0.72, -0.06);
  visorShape.bezierCurveTo(-0.28, -0.1, 0.28, -0.1, 0.72, -0.06);
  visorShape.lineTo(0.62, 0.08);
  visorShape.bezierCurveTo(0.22, 0.05, -0.22, 0.05, -0.62, 0.08);
  visorShape.closePath();
  const sunVisor = reg(extrudeSplineShape(visorShape, 0.23, 0.022, 0.022, 2, 12));

  const chromeLouverBar = reg(new RoundedBoxGeometry(0.058, 0.68, 0.095, 2, 0.014));

  // 11. Sculpted Swept Texas Aero Bumper (chamfered center beam + angled end-wings)
  const bumperMain = new RoundedBoxGeometry(1.42, 0.27, 0.3, 3, 0.038);
  const bumperLip = new RoundedBoxGeometry(1.68, 0.11, 0.34, 3, 0.026);
  bumperLip.translate(0, -0.07, 0.02);
  const bumperBeam = reg(mergeHardSurfaceParts([bumperMain, bumperLip], 0.42));

  // 12. Real Structural I-Beam Chassis Girder (top/bottom chamfered flanges + recessed web!)
  const beamWeb = new RoundedBoxGeometry(0.085, 0.19, 1.14, 2, 0.014);
  const beamTopFlange = new RoundedBoxGeometry(0.195, 0.048, 1.14, 2, 0.014);
  beamTopFlange.translate(0, 0.082, 0);
  const beamBotFlange = new RoundedBoxGeometry(0.195, 0.048, 1.14, 2, 0.014);
  beamBotFlange.translate(0, -0.082, 0);
  const chassisRailBeam = reg(
    mergeHardSurfaceParts([beamWeb, beamTopFlange, beamBotFlange], 0.42)
  );

  const corrugatedRadiatorCore = reg(new RoundedBoxGeometry(0.68, 0.7, 0.26, 3, 0.032));

  const smokestackPipe = reg(new THREE.CylinderGeometry(0.068, 0.076, 1.52, 18, 1, false));
  const smokestackShield = reg(
    new THREE.CylinderGeometry(0.096, 0.096, 0.96, 16, 1, true, -Math.PI * 0.65, Math.PI * 1.3)
  );
  const smokestackMuzzleTip = reg(new THREE.CylinderGeometry(0.076, 0.068, 0.26, 18, 1, true));
  smokestackMuzzleTip.rotateX(0.32);

  const airCleanerCanister = reg(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.01, -0.32),
        new THREE.Vector2(0.14, -0.3),
        new THREE.Vector2(0.155, -0.22),
        new THREE.Vector2(0.155, 0.22),
        new THREE.Vector2(0.14, 0.3),
        new THREE.Vector2(0.04, 0.34),
        new THREE.Vector2(0.01, 0.34),
      ],
      18
    )
  );

  const elbowCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.22, 0),
    new THREE.Vector3(0, -0.04, 0.04),
    new THREE.Vector3(0.12, 0.14, 0.16),
  ]);
  const curvedExhaustElbow = reg(new THREE.TubeGeometry(elbowCurve, 10, 0.052, 10, false));

  const tireTreadRing = reg(createDeepTreadTireGeometry(0.48, 0.28));
  const wheelRimHub = reg(createSteppedRimGeometry(0.29, 0.26));
  const ventilatedBrakeRotor = reg(createVentilatedRotorGeometry(0.25));
  const wheelSpoke = reg(
    extrudeBeveled(
      [
        [-0.024, 0.04],
        [0.024, 0.04],
        [0.016, 0.27],
        [-0.016, 0.27],
      ],
      0.042,
      0.006,
      0.006,
      2,
      0.006
    )
  );
  wheelSpoke.rotateY(Math.PI * 0.5);

  const brakeCaliper = reg(
    extrudeBeveled(
      [
        [-0.06, 0.14],
        [0.09, 0.16],
        [0.11, 0.26],
        [-0.08, 0.25],
      ],
      0.095,
      0.014,
      0.014,
      2,
      0.012
    )
  );
  brakeCaliper.rotateY(Math.PI * 0.5);

  const planetaryGear = reg(createInvoluteGearGeometry(14, 0.062, 0.17, 0.055));
  const hydraulicOuterBarrel = reg(new THREE.CylinderGeometry(0.052, 0.056, 0.44, 14));
  const hydraulicInnerRod = reg(new THREE.CylinderGeometry(0.031, 0.031, 0.48, 12));

  const matrixCoreCrystal = reg(new THREE.OctahedronGeometry(0.15, 1));
  const matrixTurbineRing = reg(new THREE.TorusGeometry(0.21, 0.024, 10, 24));
  const ocularIrisRing = reg(new THREE.TorusGeometry(0.042, 0.012, 8, 18));

  const helmetShape = new THREE.Shape();
  helmetShape.moveTo(-0.21, -0.21);
  helmetShape.lineTo(0.21, -0.21);
  helmetShape.bezierCurveTo(0.26, -0.04, 0.26, 0.12, 0.16, 0.25);
  helmetShape.bezierCurveTo(0.07, 0.29, -0.07, 0.29, -0.16, 0.25);
  helmetShape.bezierCurveTo(-0.26, 0.12, -0.26, -0.04, -0.21, -0.21);
  helmetShape.closePath();
  const helmetDome = reg(extrudeSplineShape(helmetShape, 0.38, 0.034, 0.034, 3, 12));

  const helmetCrest = reg(
    extrudeBeveled(
      [
        [-0.045, -0.06],
        [0.045, -0.06],
        [0.028, 0.24],
        [-0.028, 0.24],
      ],
      0.38,
      0.015,
      0.015,
      2,
      0.012
    )
  );

  const battlemaskPlate = reg(
    extrudeBeveled(
      [
        [-0.16, -0.13],
        [0.0, -0.19],
        [0.16, -0.13],
        [0.19, 0.04],
        [0.0, 0.095],
        [-0.19, 0.04],
      ],
      0.16,
      0.02,
      0.02,
      2,
      0.016
    )
  );

  // Normalized primitives for dimensioned, conserved face pieces.
  // Forward is +Z; beveled shells read well from front and three-quarter angles.
  const sculptedHeadShell = reg(new THREE.SphereGeometry(0.5, 24, 16));
  sculptedHeadShell.scale(SCULPTED_FACE_UNIT, SCULPTED_FACE_UNIT, SCULPTED_FACE_UNIT);
  const sculptedFacePlate = reg(new RoundedBoxGeometry(1, 1, 1, 3, 0.18));
  sculptedFacePlate.scale(SCULPTED_FACE_UNIT, SCULPTED_FACE_UNIT, SCULPTED_FACE_UNIT);
  const sculptedRoundInsert = reg(new THREE.CylinderGeometry(0.5, 0.5, 1, 16).rotateX(Math.PI / 2));
  sculptedRoundInsert.scale(SCULPTED_FACE_UNIT, SCULPTED_FACE_UNIT, SCULPTED_FACE_UNIT);
  const sculptedSlotInsert = reg(new RoundedBoxGeometry(1, 1, 1, 2, 0.1));
  sculptedSlotInsert.scale(SCULPTED_FACE_UNIT, SCULPTED_FACE_UNIT, SCULPTED_FACE_UNIT);

  const hookPath=new THREE.Shape();
  hookPath.moveTo(-.50,.39);
  hookPath.quadraticCurveTo(.12,.61,.39,.25);
  hookPath.quadraticCurveTo(.56,.02,.49,-.44);
  hookPath.quadraticCurveTo(.22,-.19,.10,-.16);
  hookPath.quadraticCurveTo(-.09,-.12,-.50,-.16);
  hookPath.closePath();
  const tigerDrawnHook=reg(new THREE.ExtrudeGeometry(hookPath,{depth:.84,bevelEnabled:true,bevelThickness:.055,bevelSize:.045,bevelSegments:2,curveSegments:9}));
  tigerDrawnHook.translate(0,0,-.42).rotateY(-Math.PI/2).scale(SCULPTED_FACE_UNIT,SCULPTED_FACE_UNIT,SCULPTED_FACE_UNIT);
  const stripePath=new THREE.Shape();
  stripePath.moveTo(-.5,-.46);stripePath.quadraticCurveTo(-.02,-.66,.49,-.29);
  stripePath.lineTo(.50,.19);stripePath.quadraticCurveTo(.22,.44,-.50,.47);stripePath.closePath();
  const tigerWrapPlate=reg(new THREE.ExtrudeGeometry(stripePath,{depth:.84,bevelEnabled:true,bevelThickness:.04,bevelSize:.045,bevelSegments:2,curveSegments:9}));
  tigerWrapPlate.translate(0,0,-.42).scale(SCULPTED_FACE_UNIT,SCULPTED_FACE_UNIT,SCULPTED_FACE_UNIT);

  const leafProfile=new THREE.Shape();
  leafProfile.moveTo(-.38,-.50);leafProfile.quadraticCurveTo(-.57,.03,0,.51);
  leafProfile.quadraticCurveTo(.57,.03,.38,-.50);leafProfile.quadraticCurveTo(0,-.58,-.38,-.50);
  const rooLeafFin=reg(new THREE.ExtrudeGeometry(leafProfile,{depth:.78,bevelEnabled:true,bevelThickness:.045,bevelSize:.034,bevelSegments:2,curveSegments:11}));
  rooLeafFin.translate(0,0,-.39).scale(SCULPTED_FACE_UNIT,SCULPTED_FACE_UNIT,SCULPTED_FACE_UNIT);
  const soleProfile=new THREE.Shape();
  soleProfile.moveTo(-.42,-.42);soleProfile.lineTo(-.25,-.48);soleProfile.lineTo(.34,-.48);soleProfile.lineTo(.46,-.29);
  soleProfile.lineTo(.47,.25);soleProfile.lineTo(.30,.46);soleProfile.lineTo(-.40,.41);soleProfile.closePath();
  const rooSoleRail=reg(new THREE.ExtrudeGeometry(soleProfile,{depth:.81,bevelEnabled:true,bevelThickness:.062,bevelSize:.063,bevelSegments:3,curveSegments:3}));
  rooSoleRail.translate(0,0,-.405).scale(SCULPTED_FACE_UNIT,SCULPTED_FACE_UNIT,SCULPTED_FACE_UNIT);

  const opticVisorStrip = reg(new RoundedBoxGeometry(0.3, 0.058, 0.062, 2, 0.014));

  const energonBlade = reg(
    extrudeBeveled(
      [
        [-0.055, -0.78],
        [0.055, -0.78],
        [0.135, -0.12],
        [0.095, 0.46],
        [0.0, 0.92],
        [-0.095, 0.46],
        [-0.135, -0.12],
      ],
      0.036,
      0.01,
      0.01,
      2,
      0.012
    )
  );
  const ionCannonBarrel = reg(new THREE.CylinderGeometry(0.062, 0.092, 1.16, 16));
  ionCannonBarrel.rotateX(Math.PI * 0.5);

  const armorRivetBolt = reg(new THREE.CylinderGeometry(0.026, 0.03, 0.048, 6));

  const grimlock = createGrimlockRoleGeometry();
  for (const geometry of Object.values(grimlock)) reg(geometry);

  const skyDragon = createSkyDragonBodyGeometries();
  for (const geometry of Object.values(skyDragon)) reg(geometry);
  const futuristCheetah = createFuturistCheetahGeometries();
  for (const geometry of Object.values(futuristCheetah)) reg(geometry);
  const futuristBee = createFuturistBeeGeometries();
  for (const geometry of Object.values(futuristBee)) reg(geometry);
  const futuristBaihu = createFuturistBaihuGeometries();
  for (const geometry of Object.values(futuristBaihu)) reg(geometry);
  const futuristSuperion = createFuturistSuperionGeometries();
  for (const geometry of Object.values(futuristSuperion)) reg(geometry);
  const futuristRaptor = createFuturistRaptorGeometries();
  for (const geometry of Object.values(futuristRaptor)) reg(geometry);
  const brachio=createBrachiosaurusBodyGeometries();
  for(const g of Object.values(brachio))reg(g);
  const raptor=createRaptorGeometries();
  const spino=createSpinoGeometries();
  const ankylo=createAnkyloGeometries();
  const zhu=createZhuGeometries();
  const crab=createCrabRoleMeshes();
  const medusa=createMedusaGeometries();
  for(const g of Object.values(crab))reg(g);
  const octopus=createOctopusMeshes();
  for(const g of Object.values(octopus))reg(g);
  for(const g of Object.values(zhu))reg(g);
  const ptera=createPteraGeometries();
  for(const g of Object.values(ptera))reg(g);
  const allo=createAlloGeometries();
  for(const g of Object.values(allo))reg(g);
  const dilo=createDiloGeometries();
  for(const g of Object.values(dilo))reg(g);
  const para=createParasaurGeometries();
  for(const g of Object.values(para))reg(g);
  for(const g of Object.values(raptor))reg(g);
  return {
    ...raptor,
    ...spino,
    ...ptera,
    ...zhu,...octopus,...crab,...medusa,...createStegoGeometries(),
    ...allo,
    ...dilo,
    ...para,
    ...ankylo,
    ...brachio,
    ...skyDragon,
    ...futuristCheetah,
    ...futuristBee,
    ...futuristBaihu,
    ...futuristSuperion,
    ...futuristRaptor,
    ...grimlock,
    armorPlateWide,
    armorPlateTapered,
    armorPlateFender,
    armorPlatePauldron,
    armorPlateShin,
    armorPlateBoot,
    armorWingFin,
    eyebrowSpoiler,
    pointedKneeSpire,
    spiderTarsalClaw,
    cybertronianEarFin,
    clawToeSegment,
    solidInnerHull,
    windshieldPane,
    sunVisor,
    chromeLouverBar,
    bumperBeam,
    chassisRailBeam,
    corrugatedRadiatorCore,
    smokestackPipe,
    smokestackShield,
    smokestackMuzzleTip,
    airCleanerCanister,
    curvedExhaustElbow,
    tireTreadRing,
    wheelRimHub,
    ventilatedBrakeRotor,
    wheelSpoke,
    brakeCaliper,
    planetaryGear,
    hydraulicOuterBarrel,
    hydraulicInnerRod,
    matrixCoreCrystal,
    matrixTurbineRing,
    ocularIrisRing,
    helmetDome,
    helmetCrest,
    battlemaskPlate,
    tigerDrawnHook,
    tigerWrapPlate,
    rooLeafFin,
    rooSoleRail,
    sculptedHeadShell,
    sculptedFacePlate,
    sculptedRoundInsert,
    sculptedSlotInsert,
    opticVisorStrip,
    energonBlade,
    ionCannonBarrel,
    armorRivetBolt,
    dispose: () => {
      for (const g of geos) g.dispose();
    },
  };
}
