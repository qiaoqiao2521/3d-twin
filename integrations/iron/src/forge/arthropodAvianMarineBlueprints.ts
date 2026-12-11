/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ForgeGeoKind, FullForgePartBlueprint } from './forgeAssembly514';
import type { ForgeMaterialKey } from './forgeGeometriesAndMaterials';
import type { BeastGaitFamily } from './beastLocomotion';
import { createCollector } from './forgeCharacters';
import type { ArthropodAvianMarineId } from './arthropodAvianMarineProfiles';
import { buildRemainingRefined2480 } from './remainingFiveRefinedBlueprints';

/**
 * 100% Anti-Humanoid Bespoke 2,480-Part Blueprints for all 8 Characters in 「虫蛇飞鲸 (8)」:
 *  1. 🦂 巨型毒蝎 (`b_scorpion`): Twin rotating serrated hydraulic crusher pincers (zero human fingers) +
 *     8 walking legs folded as rib spikes + 9-segment overhead plasma sniper stinger hovering above skull!
 *  2. 🐛 千足蜈蚣 (`b_centipede`): Ultra-narrow forward-arched exposed S-Curve spine (zero square belly) +
 *     6 Asura scythe arms (3 per side) + floor-sweeping 9-section high-frequency electro-whip!
 *  3. 🐍 眼镜王蛇 (`b_cobra`): STRICTLY ZERO HUMAN LEGS — lower 60% coils on the floor into 3 concentric
 *     breathing serpentine rings elevating a scaled Naga torso + Pharaoh hood crown collar + twin venom rapiers!
 *  4. 🦇 暗夜巨蝠 (`b_bat`): Levitating (`minY >= 0.58m`) Gothic Vampire Count — giant black-crimson bat
 *     membrane wings sweep diagonally across left shoulder & chest as a Count Cloak + right claw pulse orb!
 *  5. 🦉 机械夜枭 (`b_owl`): Raptor reverse-jointed digitigrade talon legs + front-crossed Swallowtail
 *     Trenchcoat wings + 12 orbiting feather-darts + 270° crisp mechanical snap-rotating star-optic helm!
 *  6. 🦅 赛博猎鹰 (`cyber_falcon`): 100% airborne hover (`minY >= 1.60m`) + giant dorsal X-Wing 4-blade
 *     ion array + asymmetric tucked/extended raptor talons + twin forearm plasma wrist-blades!
 *  7. 🦩 丹顶仙鹤 (`b_crane`): 9-head-tall Wuxia Sword Immortal — bamboo-jointed legs occupy ~70% of height
 *     in `金鸡独立` one-legged poise + platinum-ink water-sleeves + 360° telekinetic orbiting Flying Sword!
 *  8. 🐋 深海巨鲸 (`b_whale`): Broadest Abyssal Hulkbuster Dreadnought (`spanX ~ 4.0m`) — split whale-jaw
 *     dome ram-shields + brass Diving-Bell sonar searchlight helm + twin hydraulic Depth-Charge Warhammers!
 */

// ============================================================================
// 1. 🦂 巨型毒蝎 (`b_scorpion`) — 低伏重钳·过顶电浆毒针狂战魔神
// ============================================================================
function buildScorpion2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'arachnid_tetrapod';
  const legZ = [0.84, 0.28, -0.28, -0.84];
  const legYaw = [0.46, 0.16, -0.16, -0.48];

  // GROUP 3 (`smokestack_shoulders`, 480): 液压双螯·锯齿粉碎巨钳 (Twin Giant Rotating Serrated Hydraulic Crusher Pincers — ZERO human hands!)
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const isShoulderServo = idx < 18;
    const isElbowDrum = idx >= 68 && idx < 84;
    const isJawBlade = idx >= 130; // 110 pairs = 220 parts (> 40!) dedicated to rotating crusher jaws!
    const jawSub = idx - 130;
    const isInnerFinger = isJawBlade && jawSub % 2 === 0;
    const isSawTooth = isJawBlade && jawSub % 4 === 1;

    // Beast: Multi-jointed pedipalp trochanter/femur/patella + bulbous scorpion chela manus & serrated pincers (`z = +0.86..+2.92`)!
    const bx =
      side *
      (0.58 +
        Math.sin(u * Math.PI * 0.80) * 0.82 +
        (isJawBlade ? (isInnerFinger ? -0.26 : 0.20) : Math.cos((idx % 4) * 1.57) * 0.08));
    const by = 0.84 + Math.sin(u * Math.PI) * 0.28 + (isJawBlade ? ((jawSub % 3) - 1) * 0.09 : 0);
    const bz = 0.86 + u * 2.02;

    // Mecha: Sealed shoulder ball-servos (`[±1.16, 4.18, 0.04]`) -> massive hydraulic crusher arms -> 3-jawed rotary serrated pincers!
    let mx = 0;
    let my = 0;
    let mz = 0;
    let mRot: [number, number, number] = [0, 0, 0];
    let geoKind: ForgeGeoKind = 'armorPlatePauldron';
    let matKey: ForgeMaterialKey = 'jungleAmber';
    let bScale: [number, number, number] = [0.64, 0.58, 0.68];
    let spinRole: FullForgePartBlueprint['spinRole'] = undefined;

    if (isShoulderServo) {
      mx = side * (1.06 + (idx % 2) * 0.16);
      my = 4.18 + ((idx % 3) - 1) * 0.07;
      mz = 0.04;
      geoKind = 'planetaryGear';
      matKey = 'hydraulicBrass';
      bScale = [0.64, 0.58, 0.64];
    } else if (!isJawBlade) {
      const uArm = (idx - 18) / 111; // 0 = upper shoulder pauldron, 1 = bulbous chela manus housing!
      const tubeAng = ((idx % 4) / 4) * Math.PI * 2;
      const manusSwell = uArm > 0.72 ? 1.0 + ((uArm - 0.72) / 0.28) * 0.35 : 1.0;
      mx = side * (1.22 + uArm * 0.58) + Math.cos(tubeAng) * 0.11 * manusSwell;
      my = 4.22 - uArm * 0.98 + Math.sin(tubeAng) * 0.11 * manusSwell;
      mz = -0.04 + uArm * 0.84;
      mRot = [-0.42 - uArm * 0.28, side * 0.16, side * 0.28];
      geoKind = isElbowDrum ? 'planetaryGear' : idx % 3 === 0 ? 'hydraulicOuterBarrel' : 'armorPlatePauldron';
      matKey = isElbowDrum || idx % 3 === 0 ? 'hydraulicBrass' : idx % 2 === 0 ? 'jungleAmber' : 'carbonStealth';
      bScale = [0.68 * manusSwell, 0.62 * manusSwell, 0.72];
    } else {
      // Giant serrated crusher pincer jaws (opposing curved chela fingers + inner saw-teeth + rotary plasma core!)
      const uJaw = jawSub / 109;
      const ringAng = (jawSub % 6) * ((Math.PI * 2) / 6);
      const jawSpread = isInnerFinger ? -0.28 * (1 - uJaw * 0.35) : 0.28 * (1 - uJaw * 0.35);
      mx = side * (1.80 + jawSpread * (0.48 + uJaw * 0.52)) + Math.cos(ringAng) * 0.08;
      my = 3.18 - uJaw * 0.42 + Math.sin(ringAng) * 0.18;
      mz = 0.82 + uJaw * 1.22;
      mRot = [0.22, side * (isInnerFinger ? 0.36 : -0.30), ringAng * 0.25];
      geoKind =
        jawSub === 54 && side === 1
          ? 'energonBlade'
          : isSawTooth
            ? 'pointedKneeSpire'
            : jawSub % 3 === 0
              ? 'planetaryGear'
              : 'clawToeSegment';
      matKey =
        jawSub % 4 === 0
          ? 'energonOrange'
          : isSawTooth
            ? 'mirrorChrome'
            : jawSub % 2 === 0
              ? 'hydraulicBrass'
              : 'darkGunmetal';
      bScale = jawSub === 54 && side === 1 ? [0.72, 0.86, 0.72] : isSawTooth ? [0.36, 0.54, 0.42] : [0.66, 0.58, 0.86];
      if (jawSub === 54 && side === 1) {
        spinRole = 'sword_blade';
      }
    }

    return {
      name: isJawBlade ? `ScorpRotatingCrusherJaw_${side < 0 ? 'L' : 'R'}_Jaw${jawSub % 3}_${i}` : `ScorpPincerArm_${side < 0 ? 'L' : 'R'}_${i}`,
      isExteriorArmor: !isShoulderServo && !isElbowDrum && idx % 2 === 0,
      geoKind,
      matKey,
      baseScale: bScale,
      truckPos: [bx, by, bz],
      truckRot: [0, side * (isJawBlade ? -0.34 : 0.20), 0],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.18, 0.84],
      hingeArc: [side * 0.26, 0.22, 0.18],
      spinRole,
      beastAnim: { gait, role: 'pincer', side, limbIndex: 0, segU: u, pivot: [side * 0.58, 0.84, 0.86] },
      limbBinding: !isJawBlade ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 倒卷毒尾·过顶电浆狙击针
  // 9 Keeled Prismatic Metasoma Segments + Swollen Telson Venom Bulb + Overhead Forward-Aimed Plasma Aculeus (`y > 5.4, z > 0.6`)!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209;
    const isStingerTip = idx >= 164;
    const isTelsonBulb = isStingerTip && idx < 186;
    const isInterKnuckle = !isStingerTip && idx % 18 < 2;
    const tubeAng = ((idx % 4) / 4) * Math.PI * 2;

    // Beast: 9-segment metasoma tail arching high over scorpion's back (`z = -1.10 -> -2.25 -> -0.25, y = 0.92 -> 3.04`)
    const bArch = u * Math.PI * 1.18;
    const bTubeR = isTelsonBulb ? 0.24 : 0.18 * (1 - u * 0.35);
    const bz = -1.10 - Math.sin(bArch * 0.78) * 1.22 + (u > 0.60 ? (u - 0.60) * 2.05 : 0);
    const by = 0.92 + (1 - Math.cos(bArch)) * 1.06 + Math.sin(tubeAng) * bTubeR;
    const bx = isStingerTip && !isTelsonBulb ? side * 0.04 : side * (bTubeR + Math.abs(Math.cos(tubeAng)) * 0.06);

    // Mecha: Rises from lumbar `[0, 2.68, -0.56]`, arches steeply behind back (`z = -1.32`), vaults OVER demon helm (`y = 5.88`),
    // swells into Telson Venom Ampulla (`[0, 5.70, +0.68]`), and aims needle Plasma Stinger forward (`z = +0.92..+1.74, y = 5.56`)!
    let mx = 0;
    let my = 0;
    let mz = 0;
    let mPitch = 0;
    if (!isStingerTip) {
      const uTail = idx / 163;
      const theta = uTail * Math.PI * 1.16;
      const tailR = 0.11 * (1 - uTail * 0.28);
      mx = side * (tailR + Math.abs(Math.cos(tubeAng)) * 0.03);
      my = 2.66 + (1 - Math.cos(theta * 0.95)) * 1.94 + uTail * 0.52 + Math.sin(tubeAng) * tailR;
      mz = -0.68 - Math.sin(theta) * 1.24 + Math.pow(uTail, 2.35) * 1.54;
      mPitch = theta - 0.85;
    } else if (isTelsonBulb) {
      // Swollen Scorpion Telson Venom Bulb (`毒囊球`) arched cleanly above Demon Horns with open sky gap!
      const bU = (idx - 164) / 21;
      const bulbR = 0.12 + Math.sin(bU * Math.PI) * 0.17;
      mx = side * Math.abs(Math.cos(tubeAng)) * bulbR;
      my = 6.08 + Math.sin(tubeAng) * bulbR;
      mz = 0.56 + bU * 0.44;
      mPitch = Math.PI * 0.46;
    } else {
      // Needle-sharp curved forward-aimed Overhead Plasma Sniper Aculeus (`y = 5.88..6.06, z = +1.00..+1.76`)!
      const uTip = (idx - 186) / 23;
      mx = side * (0.09 * (1 - uTip * 0.80));
      my = 6.06 - uTip * 0.18;
      mz = 1.00 + uTip * 0.76;
      mPitch = Math.PI * 0.49;
    }


    // Seat the robot telson into the existing tail's distal arch; taper through the needle.
    // The beast already has a contiguous bulb and stays unchanged.
    if (isStingerTip) {
      const mount = Math.max(.34, 1 - Math.max(0, idx - 179) / 47);
      my += .185 * mount;
      mz += .150 * mount;
    }
    const isCannonAnchor = idx === 196 && side === 1;
    return {
      name: isStingerTip ? `ScorpPlasmaStinger_${i}` : `ScorpTailSeg_${Math.min(7, Math.floor((idx / 164) * 8))}_${i}`,
      isExteriorArmor: !isInterKnuckle,
      geoKind: isCannonAnchor
        ? 'ionCannonBarrel'
        : isInterKnuckle
          ? 'planetaryGear'
          : isTelsonBulb
            ? 'helmetDome'
            : isStingerTip
              ? 'pointedKneeSpire'
              : idx % 3 === 0
                ? 'hydraulicInnerRod'
                : 'armorPlatePauldron',
      matKey: isStingerTip
        ? idx % 2 === 0
          ? 'venomViolet'
          : 'energonOrange'
        : isInterKnuckle || idx % 3 === 0
          ? 'hydraulicBrass'
          : idx % 2 === 0
            ? 'jungleAmber'
            : 'carbonStealth',
      baseScale: isCannonAnchor
        ? [0.68, 0.68, 0.88]
        : isTelsonBulb
          ? [0.60, 0.58, 0.64]
          : isStingerTip
            ? [0.46, 0.88, 0.58]
            : [0.56, 0.52, 0.62],
      truckPos: [bx, by, bz],
      truckRot: [bArch - 0.55, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [mPitch, 0, 0],
      window: [0.22, 0.90],
      hingeArc: [side * 0.18, 0.34, -0.22],
      spinRole: isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: 'stinger_tail', side, limbIndex: 0, segU: u, pivot: [0, 0.92, -1.10] },
      limbBinding: 'torso',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 八条步足·肋部外露排刺 (8 Articulated 4-Segment Arachnid Legs -> 4-Tiered Rib-Flank Spikes!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const pair = idx % 4; // 0..3 -> 4 legs per side = 8 legs!
    const segIdx = Math.floor(idx / 4); // 0..44 along each arachnid leg
    const segU = segIdx / 44;
    const isKneePod = segIdx === 10 || segIdx === 24;
    const zBase = legZ[pair];
    const yaw = legYaw[pair];

    // 4-Segment Arachnid Leg in Beast Mode: Coxa (`0..0.22`) -> High-Arched Femur (`0.22..0.54`) -> Patella Knee -> Tapering Tibia/Tarsus (`0.54..1.0`)!
    const rOut = 0.54 + segU * 1.82;
    let by: number;
    let rollZ: number;
    if (segU < 0.22) {
      by = 0.68 + (segU / 0.22) * 0.34;
      rollZ = side * 0.42;
    } else if (segU < 0.54) {
      const w = (segU - 0.22) / 0.32;
      by = 1.02 + Math.sin(w * Math.PI * 0.65) * 0.52;
      rollZ = side * 0.62;
    } else {
      const w = (segU - 0.54) / 0.46;
      by = Math.max(0.14, 1.48 * (1 - w) + 0.14 * w);
      rollZ = side * -1.04;
    }
    const bx = side * rOut * Math.cos(yaw * 0.35);
    const bz = zBase + rOut * Math.sin(yaw);

    // Mecha: Folded tightly onto both rib flanks (`x = ±0.76..±1.58, y = 2.50..3.86`) as 4-tiered exoskeleton ribcage spikes!
    const mx = side * (0.76 + segU * 0.82);
    const my = 2.52 + pair * 0.34 + Math.sin(segU * Math.PI) * 0.22;
    const mz = -0.16 + (pair - 1.5) * 0.20 + segU * 0.16;

    return {
      name: `ScorpRibSpikeLeg_${i}`,
      isExteriorArmor: true,
      geoKind: isKneePod ? 'planetaryGear' : segU > 0.68 ? 'pointedKneeSpire' : 'clawToeSegment',
      matKey: isKneePod
        ? 'hydraulicBrass'
        : segU > 0.76
          ? 'energonOrange'
          : pair % 2 === 0
            ? 'jungleAmber'
            : 'darkGunmetal',
      baseScale: isKneePod ? [0.46, 0.46, 0.46] : [0.44, 0.56, 0.50],
      truckPos: [bx, by, bz],
      truckRot: [0, side * yaw, rollZ],
      mechaPos: [mx, my, mz],
      mechaRot: [0.18, side * 0.32, side * -0.88],
      window: [0.16, 0.78],
      hingeArc: [side * 0.28, 0.22, 0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: pair, segU, pivot: [side * 0.54, 0.72, zBase] },
      limbBinding: 'torso',
    };
  });

  // GROUP 1 (`windshield_matrix`, 360): 扁平背甲·重型防弹胸板
  // Tapered 7-Tergite Desert Scorpion Prosoma/Mesosoma -> 360° Hunched Ballistic Carapace + Sealed Chitin Abdominal Waist-Girdle!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const uBody = idx / 179;
    const az = ((idx % 12) / 11) * Math.PI; // 0 (front chest/abdomen) -> PI (hunched dorsal carapace)
    const tier = Math.floor(idx / 12); // 0..14 (`y = 2.38 -> 4.42m`!)
    const tierFrac = tier / 14;
    const isWaistGirdle = tier < 4;

    // Beast: Tapered oval scorpion cephalothorax + 7 overlapping dorsal tergite plates (`z = +0.94 -> -1.06`, widest `±0.86m` mid-body)!
    const ovalEnv = 0.52 + Math.sin(uBody * Math.PI) * 0.38;
    const bx = side * Math.sin(az) * ovalEnv;
    const by = 0.78 + Math.abs(Math.cos(az)) * 0.26 + ((idx % 7) * 0.015);
    const bz = 0.94 - uBody * 2.00;

    // Mecha: Sealed Chitin Abdominal Waist-Girdle (`y = 2.38..2.92m`) bridging directly into wide hunched Ballistic Carapace (`y = 2.92..4.42m`)!
    const mRx = isWaistGirdle ? 0.76 + tierFrac * 0.24 : 0.86 + tierFrac * 0.30;
    const mRz = isWaistGirdle ? 0.44 : 0.52;
    const mx = idx === 0 ? 0 : side * Math.sin(az) * mRx + (az < 0.24 || az > 2.90 ? side * 0.14 : 0);
    const my = idx === 0 ? 3.74 : 2.38 + tierFrac * 2.04;
    const mz = idx === 0 ? 0.58 : Math.cos(az) * mRz + tierFrac * 0.14;

    return {
      name: `ScorpBallisticCarapace_${i}`,
      isExteriorArmor: idx !== 0 && idx % 3 !== 0,
      geoKind:
        idx === 0
          ? 'matrixCoreCrystal'
          : isWaistGirdle && idx % 4 === 0
            ? 'planetaryGear'
            : tier % 2 === 0
              ? 'armorPlateWide'
              : 'armorPlateTapered',
      matKey:
        idx === 0
          ? 'venomViolet'
          : tier % 3 === 0
            ? 'jungleAmber'
            : tier % 2 === 0
              ? 'carbonStealth'
              : 'hydraulicBrass',
      baseScale: [0.64, 0.54, 0.64],
      truckPos: [bx, by, bz],
      truckRot: [0.08, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.28 * Math.cos(az), side * -0.16 * Math.sin(az), 0],
      window: [0.18, 0.82],
      hingeArc: [side * 0.16, 0.2, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: uBody, pivot: [0, 0.86, 0.0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 腹底节板·低伏重装战腿
  // Ventral sternite plates & comb-like Pectines (`蝎底栉状器`) -> Ultra-low-CoM wide hunched brute legs with sealed Hip & Knee servos!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const uLeg = idx / 289;
    const isHipServo = uLeg < 0.08;
    const isKneeServo = uLeg >= 0.40 && uLeg < 0.48;
    const isShin = uLeg >= 0.44;
    const isFoot = uLeg >= 0.82;
    const isPectine = idx < 32; // Comb-like ventral scorpion sensory pectines in Beast mode!
    const tubePhi = ((idx % 4) / 4) * Math.PI * 2;

    const mx = isHipServo
      ? side * 0.78
      : !isShin
        ? side * (0.78 + (uLeg / 0.44) * 0.36) + Math.cos(tubePhi) * 0.10
        : side * (1.14 + ((uLeg - 0.44) / 0.56) * 0.12) + Math.cos(tubePhi) * 0.10;
    const my = isFoot
      ? 0.16 + (1 - uLeg) * 0.52
      : 2.68 - uLeg * 2.46;
    const mz = isFoot
      ? 0.20 + ((idx % 4) - 1.5) * 0.24
      : Math.sin(uLeg * Math.PI) * 0.38 - 0.06 + Math.sin(tubePhi) * 0.09;

    return {
      name: `ScorpHeavyStanceLeg_${i}`,
      isExteriorArmor: !isHipServo && !isKneeServo && idx % 2 === 0,
      geoKind:
        isHipServo || isKneeServo
          ? idx % 2 === 0
            ? 'planetaryGear'
            : 'pointedKneeSpire'
          : isFoot
            ? 'armorPlateBoot'
            : isShin
              ? 'armorPlateShin'
              : 'armorPlatePauldron',
      matKey:
        isHipServo || isKneeServo
          ? 'hydraulicBrass'
          : idx % 4 === 0
            ? 'jungleAmber'
            : idx % 2 === 0
              ? 'carbonStealth'
              : 'darkGunmetal',
      baseScale: isFoot ? [0.76, 0.54, 0.84] : [0.68, 0.62, 0.68],
      truckPos: isPectine
        ? [side * (0.28 + (idx / 31) * 0.42), 0.42, 0.18 - (idx % 4) * 0.08]
        : [side * (0.20 + (idx % 4) * 0.16), 0.52 + (idx % 2) * 0.12, 0.52 - uLeg * 1.62],
      truckRot: [0, isPectine ? side * -0.45 : 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [isShin ? -0.22 : 0.32, side * 0.18, side * -0.14],
      window: [0.14, 0.80],
      hingeArc: [side * 0.22, -0.18, 0.16],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.65, pivot: [0, 0.58, -0.35] },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 复眼口器·凶煞魔神战盔
  // Sealed Hunched Neck Collar + 8-Eye Compound Optic Array + Scissoring Chelicerae Mandible Battle Helm!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isNeckSeal = idx < 16;
    const isEye = idx >= 16 && idx < 34;
    const isDemonHorn = idx >= 62 && idx < 90;
    const isMandible = idx >= 90;
    const uHorn = isDemonHorn ? (idx - 62) / 27 : 0;

    return {
      name: isMandible ? `ScorpHelmMandible_${i}` : `ScorpCompoundEyeHelm_${i}`,
      isExteriorArmor: !isNeckSeal,
      geoKind: isNeckSeal
        ? 'planetaryGear'
        : isEye
          ? 'opticVisorStrip'
          : isDemonHorn
            ? 'pointedKneeSpire'
            : isMandible
              ? 'clawToeSegment'
              : idx % 3 === 0
                ? 'helmetDome'
                : 'battlemaskPlate',
      matKey: isNeckSeal
        ? 'hydraulicBrass'
        : isEye
          ? 'crimsonOptic'
          : isDemonHorn
            ? uHorn > 0.65
              ? 'energonOrange'
              : 'hydraulicBrass'
            : isMandible
              ? 'hydraulicBrass'
              : idx % 2 === 0
                ? 'carbonStealth'
                : 'jungleAmber',
      baseScale: isNeckSeal ? [0.56, 0.46, 0.56] : isDemonHorn ? [0.46, 0.64, 0.46] : isEye ? [0.50, 0.44, 0.50] : [0.58, 0.54, 0.62],
      truckPos: [side * (0.16 + (idx % 3) * 0.10), 0.88 + (idx % 2) * 0.08, 1.04 + (isMandible ? 0.34 : 0)],
      truckRot: [0.15, 0, 0],
      mechaPos: isNeckSeal
        ? [side * (0.16 + (idx % 3) * 0.08), 4.28 + (idx % 3) * 0.08, 0.36]
        : isDemonHorn
          ? [side * (0.28 + uHorn * 0.48), 4.72 + uHorn * 0.36, 0.44 - uHorn * 0.12]
          : [
              side * (isMandible ? 0.38 : 0.20 + (idx % 3) * 0.09),
              4.60 + ((idx % 5) - 2) * 0.06,
              0.52 + (isMandible ? 0.32 : (idx % 3) * 0.06),
            ],
      mechaRot: isDemonHorn ? [-0.14, 0, side * -0.68] : [0.22, side * (isMandible ? -0.38 : -0.12), 0],
      window: [0.62, 0.96],
      hingeArc: [side * 0.14, 0.18, 0.16],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.1, pivot: [0, 0.88, 1.04] },
      limbBinding: isNeckSeal ? 'torso' : 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 2. 🐛 千足蜈蚣 (`b_centipede`) — S形外露战脊·六臂镰刀与九节电磁鞭阿修罗
// ============================================================================
function buildCentipede2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'myriapod_wave';

  // GROUP 2 (`grille_abdomen`, 420): 多节虫躯·S形外露战脊 (Ultra-slender exposed metallic S-Curve Spine — ZERO square belly!)
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209; // 0 = pelvis base (y=2.02) -> 1 = upper thoracic neck (y=4.88)
    const segIdx = Math.floor(u * 17);
    const bz = 2.55 - u * 5.25;
    const bx = Math.sin(u * Math.PI * 2.2) * 0.18 + side * 0.22;
    const by = 0.56 + Math.sin(u * Math.PI) * 0.12;

    // Mecha: razor-narrow (`|x| <= 0.22m`!) predatory forward-arched S-curve spine!
    const my = 2.02 + u * 2.86;
    const sCurveZ = Math.sin(u * Math.PI * 1.85 - 0.35) * 0.36 + (u > 0.65 ? (u - 0.65) * 0.42 : 0);
    const mx = side * (0.09 + (idx % 3) * 0.045);

    return {
      name: `CentiSSpine_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind:
        idx % 4 === 0
          ? 'planetaryGear'
          : idx % 2 === 0
            ? 'hydraulicOuterBarrel'
            : 'pointedKneeSpire',
      matKey:
        idx % 5 === 0
          ? 'crimsonOptic'
          : idx % 2 === 0
            ? 'crimsonClearcoat'
            : 'darkGunmetal',
      baseScale: [0.44, 0.52, 0.52],
      truckPos: [bx, by, bz],
      truckRot: [0, 0, side * 0.15],
      mechaPos: [mx, my, sCurveZ],
      mechaRot: [0.32 * Math.cos(u * Math.PI * 1.85), 0, side * 0.24],
      window: [0.16, 0.84],
      hingeArc: [side * 0.18, 0.26, 0.14],
      beastAnim: { gait, role: 'spine_seg', side, limbIndex: segIdx, segU: u, pivot: [0, by, bz] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 密集百足·六臂阿修罗镰刀 (3 Arms per side = 6 ARMS TOTAL fanned vertically holding crimson scythes!)
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239 -> 3 arms per side * 80 parts per arm!
    const tier = Math.floor(idx / 80); // 0 = upper arm pair, 1 = middle arm pair, 2 = lower arm pair!
    const uArm = (idx % 80) / 79; // 0 = spine socket, 1 = crimson curved scythe blade tip!

    // Beast: dense centipede lateral legs (`18` pairs undulating along body)
    const beastPair = idx % 14;
    const bz = 2.25 - beastPair * 0.34;
    const bx = side * (0.36 + uArm * 0.92);
    const by = Math.max(0.10, 0.56 - uArm * 0.42 + Math.sin(uArm * Math.PI) * 0.22);

    // Mecha: 6 distinct fanned Asura arms!
    // Tier 0 (High): shoulder y=4.68 -> sweeps high & wide (`x = ±2.18, y = 5.18, z = +0.95`)
    // Tier 1 (Mid):  shoulder y=3.96 -> sweeps wide horizontal (`x = ±2.32, y = 3.92, z = +1.28`)
    // Tier 2 (Low):  shoulder y=3.24 -> sweeps low & forward (`x = ±1.92, y = 2.68, z = +1.42`)
    const baseSocketY = tier === 0 ? 4.68 : tier === 1 ? 3.96 : 3.24;
    const targetTipY = tier === 0 ? 5.22 : tier === 1 ? 3.88 : 2.62;
    const targetSpanX = tier === 0 ? 2.15 : tier === 1 ? 2.34 : 1.92;
    const targetReachZ = tier === 0 ? 0.98 : tier === 1 ? 1.32 : 1.46;

    const isScytheBlade = uArm > 0.62;
    const mx = side * (0.28 + uArm * (targetSpanX - 0.28));
    const my = baseSocketY + (targetTipY - baseSocketY) * uArm + Math.sin(uArm * Math.PI) * 0.18;
    const mz = 0.08 + uArm * targetReachZ;
    const isPrimarySword = tier === 1 && idx % 80 === 72 && side === 1;

    return {
      name: `CentiAsuraArm_T${tier}_${i}`,
      isExteriorArmor: true,
      geoKind: isPrimarySword
        ? 'energonBlade'
        : isScytheBlade
          ? 'armorWingFin'
          : uArm < 0.3
            ? 'armorPlatePauldron'
            : 'clawToeSegment',
      matKey: isScytheBlade
        ? idx % 3 === 0
          ? 'crimsonOptic'
          : 'crimsonClearcoat'
        : idx % 2 === 0
          ? 'carbonStealth'
          : 'hydraulicBrass',
      baseScale: isScytheBlade ? [0.56, 0.44, 0.88] : [0.48, 0.48, 0.62],
      truckPos: [bx, by, bz],
      truckRot: [0, side * 0.18, side * -0.58],
      mechaPos: [mx, my, mz],
      mechaRot: [0.28, side * (isScytheBlade ? -0.46 : 0.22), side * (0.45 - tier * 0.38)],
      window: [0.20, 0.88],
      hingeArc: [side * 0.34, 0.26, 0.18],
      spinRole: isPrimarySword ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'leg', side, limbIndex: beastPair, segU: uArm, pivot: [side * 0.34, 0.54, bz] },
      limbBinding: tier === 1 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 尾端节肢·电磁九节长鞭 (Floor-sweeping 9-section high-frequency crimson electro-whip!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const uWhip = idx / 179; // 0 = hip mount -> 1 = floor-sweeping barbed whip tip!
    const secIdx = Math.floor(uWhip * 9);

    // Beast: trailing twin venomous anal-cerci tail pincers (`z = -2.65..-3.95`)
    const bz = -2.58 - uWhip * 1.42;
    const bx = side * (0.18 + uWhip * 0.48);
    const by = 0.52 + uWhip * 0.26;

    // Mecha: 9-section metallic whip coiling from right hip `[0.35, 2.25, -0.15]` down to the floor & snaking forward (`z = -0.15..+1.95`)!
    const mx = 0.36 + uWhip * 1.24 + Math.sin(uWhip * Math.PI * 2.5) * 0.38 + side * 0.04;
    const my = Math.max(0.16, 2.24 * Math.pow(1 - uWhip, 1.45) + 0.18 + Math.sin(uWhip * Math.PI * 3) * 0.08);
    const mz = -0.12 + uWhip * 2.04;
    const isCannonAnchor = idx === 165 && side === 1;

    return {
      name: `CentiElectroWhip_S${secIdx}_${i}`,
      isExteriorArmor: true,
      geoKind: isCannonAnchor
        ? 'ionCannonBarrel'
        : uWhip > 0.85
          ? 'pointedKneeSpire'
          : secIdx % 2 === 0
            ? 'hydraulicInnerRod'
            : 'clawToeSegment',
      matKey:
        idx % 3 === 0
          ? 'crimsonOptic'
          : secIdx % 2 === 0
            ? 'crimsonClearcoat'
            : 'heatBluedTitanium',
      baseScale: isCannonAnchor ? [0.54, 0.54, 0.68] : [0.46, 0.48, 0.58],
      truckPos: [bx, by, bz],
      truckRot: [0.18, side * -0.24, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.42, 0.35 * Math.cos(uWhip * Math.PI * 2.5), 0.25],
      window: [0.24, 0.90],
      hingeArc: [0.28, -0.22, 0.24],
      spinRole: isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: 'tail', side, limbIndex: 17, segU: uWhip, pivot: [0, 0.52, -2.58] },
      limbBinding: 'torso',
    };
  });

  // GROUP 1 (`windshield_matrix`, 360): 剧毒颚钩·凶神双肩倒刺 (Venomous forcipule shoulder hooks + exposed crimson reactor)
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 179;
    return {
      name: `CentiShoulderBarb_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind:
        idx === 0
          ? 'matrixCoreCrystal'
          : u > 0.45
            ? 'pointedKneeSpire'
            : 'armorPlatePauldron',
      matKey:
        idx === 0 || idx % 6 === 0
          ? 'crimsonOptic'
          : idx % 2 === 0
            ? 'crimsonClearcoat'
            : 'carbonStealth',
      baseScale: [0.54, 0.62, 0.56],
      truckPos: [side * (0.28 + u * 0.58), 0.62 + (idx % 2) * 0.10, 2.58 + u * 0.65],
      truckRot: [0, side * -0.35, 0],
      mechaPos: [
        side * (0.24 + u * 0.96),
        4.48 + u * 0.68,
        0.16 + ((idx % 3) - 1) * 0.10,
      ],
      mechaRot: [-0.22, side * 0.28, side * -0.52],
      window: [0.18, 0.84],
      hingeArc: [side * 0.24, 0.22, 0.14],
      beastAnim: { gait, role: 'pincer', side, limbIndex: 0, segU: u, pivot: [side * 0.28, 0.62, 2.58] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 逆曲节足·外八字利爪腿 (Wide-splayed reverse-jointed insectoid talon legs)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const uLeg = idx / 289;
    const isTarsus = uLeg >= 0.48;
    const isClaw = uLeg >= 0.84;
    // Wide outward-splayed reverse-jointed bug legs (`x = ±0.35 -> ±1.36`)!
    const mx = side * (0.34 + uLeg * 1.04);
    const my = isClaw ? 0.12 + (1 - uLeg) * 0.55 : 2.12 - uLeg * 1.92;
    const mz =
      uLeg < 0.48
        ? uLeg * 0.68
        : isClaw
          ? 0.25 + ((idx % 3) - 1) * 0.24
          : 0.32 - (uLeg - 0.48) * 1.15;

    return {
      name: `CentiReverseTalonLeg_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isClaw ? 'clawToeSegment' : isTarsus ? 'armorPlateShin' : 'pointedKneeSpire',
      matKey: idx % 4 === 0 ? 'crimsonClearcoat' : idx % 2 === 0 ? 'carbonStealth' : 'darkGunmetal',
      baseScale: [0.54, 0.58, 0.58],
      truckPos: [side * (0.42 + (idx % 4) * 0.18), 0.38 + (idx % 2) * 0.14, 0.45 - uLeg * 2.85],
      truckRot: [0, 0, side * -0.45],
      mechaPos: [mx, my, mz],
      mechaRot: [isTarsus ? 0.38 : -0.42, side * 0.24, side * -0.32],
      window: [0.15, 0.82],
      hingeArc: [side * 0.26, -0.18, 0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: 10 + (idx % 6), segU: uLeg, pivot: [side * 0.38, 0.52, -1.2] },
      limbBinding: isTarsus ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 触角双须·狂魔长翎头冠 (Swept-back twin long pheasant-plume antennae + Asura demon helm)
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isAntennaPlume = idx >= 56;
    const uPlume = isAntennaPlume ? (idx - 56) / 83 : 0;
    return {
      name: isAntennaPlume ? `CentiAntennaPlume_${i}` : `CentiAsuraHelm_${i}`,
      isExteriorArmor: true,
      geoKind:
        idx < 14
          ? 'opticVisorStrip'
          : isAntennaPlume
            ? 'cybertronianEarFin'
            : 'helmetDome',
      matKey:
        idx < 14
          ? 'crimsonOptic'
          : isAntennaPlume
            ? idx % 2 === 0
              ? 'crimsonClearcoat'
              : 'hydraulicBrass'
            : 'carbonStealth',
      baseScale: isAntennaPlume ? [0.44, 0.68, 0.66] : [0.52, 0.52, 0.56],
      truckPos: isAntennaPlume
        ? [side * (0.18 + uPlume * 0.65), 0.72 + uPlume * 0.35, 2.85 + uPlume * 0.95]
        : [side * 0.16, 0.68, 2.75],
      truckRot: [0, side * 0.25, 0],
      mechaPos: isAntennaPlume
        ? [
            side * (0.16 + uPlume * 0.72),
            5.22 + Math.sin(uPlume * Math.PI * 0.7) * 0.86,
            0.12 - uPlume * 1.18,
          ]
        : [side * (0.14 + (idx % 2) * 0.06), 5.04 + ((idx % 4) - 1.5) * 0.06, 0.28],
      mechaRot: isAntennaPlume ? [-0.68, side * 0.28, side * -0.22] : [0.18, 0, 0],
      window: [0.58, 0.96],
      hingeArc: [side * 0.2, 0.26, -0.18],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: uPlume, pivot: [0, 0.68, 2.75] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 3. 🐍 眼镜王蛇 (`b_cobra`) — 无足三圈盘蛇底座·法老皇冠肩领双刺剑娜迦蛇皇
// ============================================================================
function buildCobra2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'serpentine_slither';

  // GROUP 5 (`chassis_legs_wings`, 580): 修长蛇躯·无足盘蛇底座
  // STRICTLY ZERO HUMAN LEGS! 8-sided cylindrical serpent body coils into 3 concentric rings (`maxCoilRadius > 1.68m`)!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const idx = i; // 0..579 continuous 3-turn spiral coil!
    const u = idx / 579; // 0 = outer tail ring (r=1.70m, y=0.22m) -> 1 = inner rising coil (r=0.46m, y=1.42m)
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const tubeMinorAng = (idx % 8) * ((Math.PI * 2) / 8); // Full 8-sided cylindrical serpent cross-section!
    const isVentralScute = Math.sin(tubeMinorAng) < -0.35;

    // Beast: 6.4m cylindrical King Cobra undulating horizontally behind reared hood (`z = +0.68 -> -4.02`)
    const bTubeR = 0.26 * (1 - u * 0.62);
    const bz = 0.68 - u * 4.70;
    const bx = Math.sin(u * Math.PI * 3.2) * 0.64 + Math.cos(tubeMinorAng) * bTubeR;
    const by = Math.max(0.14, 0.30 * (1 - u * 0.35) + Math.sin(tubeMinorAng) * bTubeR * 0.78);

    // Mecha: 3 full concentric coils (`theta = 0 .. 6.2*PI`) stacked cleanly on the floor!
    const theta = u * Math.PI * 6.2;
    const radius = 1.70 - u * 1.22; // 1.70m -> 1.10m -> 0.48m!
    const tubeR = 0.27 * (1 - u * 0.22);
    const mx = (radius + Math.cos(tubeMinorAng) * tubeR) * Math.cos(theta);
    const mz = (radius + Math.cos(tubeMinorAng) * tubeR) * Math.sin(theta);
    const my = 0.26 + u * 1.16 + Math.sin(tubeMinorAng) * tubeR * 0.78;
    const tangentYaw = Math.atan2(-Math.sin(theta), Math.cos(theta));

    return {
      name: `CobraCoilBase_${i}`,
      isExteriorArmor: idx % 4 !== 0,
      geoKind: isVentralScute ? 'armorPlateWide' : idx % 4 === 0 ? 'armorPlateTapered' : 'armorPlatePauldron',
      matKey: isVentralScute
        ? 'hydraulicBrass'
        : idx % 2 === 0
          ? 'dragonEmerald'
          : 'carbonStealth',
      baseScale: [0.62, 0.52, 0.68],
      truckPos: [bx, by, bz],
      truckRot: [0, Math.cos(u * Math.PI * 3.2) * 0.42, 0],
      mechaPos: [mx, Math.max(0.14, my), mz],
      mechaRot: [0.12, tangentYaw, 0.16 * Math.sin(tubeMinorAng)],
      window: [0.10, 0.82],
      hingeArc: [side * 0.28, 0.18, 0.22],
      beastAnim: {
        gait,
        role: 'spine_seg',
        side,
        limbIndex: Math.min(19, Math.floor(u * 20)),
        segU: u,
        pivot: [0, by, bz],
      },
      // Bound to 'torso' (NEVER 'leg_l'/'leg_r') so generic bipedal stride never breaks the legless coiled base!
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 蛇腹鳞片·柔韧锁子腹甲
  // Seamless 360° 12-around Cylindrical S-Curved Naga Scaled Trunk (`y = 1.24 -> 4.08m`) rising continuously out of the 3rd coil!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const ringIdx = i % 12; // 0..11 full 360° cylindrical serpent column!
    const tierIdx = Math.floor(i / 12); // 0..34 vertical vertebrae from inner coil (`y=1.24m`) to Naga ribcage (`y=4.08m`)!
    const u = tierIdx / 34;
    const isLowerTransition = u < 0.32;
    const ringAng = (ringIdx / 12) * Math.PI * 2;
    const isFrontBellyScute = Math.sin(ringAng) > 0.38;
    const isDorsalSpineNode = Math.sin(ringAng) < -0.82;

    // Beast: 360° cylindrical reared anterior King Cobra neck rising steeply (`z = +0.68 -> +1.86, y = 0.36 -> 2.38`)!
    const bNeckR = 0.26 * (1 - u * 0.15);
    const bz = 0.68 + u * 1.18 + Math.sin(ringAng) * bNeckR * 0.72;
    const by = 0.36 + Math.pow(u, 1.32) * 2.02;
    const bx = Math.cos(ringAng) * bNeckR;

    // Mecha: Continuous 360° cylindrical S-curved Naga serpent trunk (`rX = 0.48 -> 0.38 -> 0.58m`, `rZ = 0.44 -> 0.34 -> 0.40m`)!
    const my = 1.24 + u * 2.84;
    const sBendZ = Math.sin(u * Math.PI * 1.35) * 0.24;
    const sTwistX = Math.sin(u * Math.PI * 2.0) * 0.06;
    const rX = u < 0.55 ? 0.48 - (u / 0.55) * 0.10 : 0.38 + ((u - 0.55) / 0.45) * 0.22;
    const rZ = u < 0.55 ? 0.44 - (u / 0.55) * 0.10 : 0.34 + ((u - 0.55) / 0.45) * 0.08;
    const mx = sTwistX + Math.cos(ringAng) * rX;
    const mz = sBendZ + Math.sin(ringAng) * rZ;

    return {
      name: isLowerTransition ? `CobraCoilScale_${i}` : `CobraNagaScaleWaist_${i}`,
      isExteriorArmor: !isDorsalSpineNode,
      geoKind: isDorsalSpineNode
        ? 'planetaryGear'
        : isFrontBellyScute
          ? 'armorPlateWide'
          : 'armorPlateTapered',
      matKey: isFrontBellyScute || isDorsalSpineNode
        ? 'hydraulicBrass'
        : tierIdx % 2 === 0
          ? 'dragonEmerald'
          : 'carbonStealth',
      baseScale: isFrontBellyScute ? [0.56, 0.42, 0.48] : [0.52, 0.48, 0.52],
      truckPos: [bx, by, bz],
      truckRot: [-0.62 * u, -ringAng + Math.PI * 0.5, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.14 * Math.sin(ringAng), -ringAng + Math.PI * 0.5, 0],
      window: [0.18, 0.84],
      hingeArc: [side * 0.18, 0.24, 0.14],
      beastAnim: { gait, role: 'neck', side, limbIndex: Math.floor(u * 6), segU: u, pivot: [0, 0.45, 0.75] },
      limbBinding: 'torso',
    };
  });

  // GROUP 1 (`windshield_matrix`, 360): 威慑颈兜·法老皇冠肩领
  // Ribbed Spectacle-Patterned King Cobra Hood (`眼镜纹`) -> Towering Curved Egyptian Pharaoh Uraeus Mantle Collar!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const row = Math.floor(idx / 6); // 0..29 vertical ribs
    const colSpan = idx % 6; // 0..5 radial spread from spine (`colSpan=0`) to outer hood rim (`colSpan=5`)!
    const u = row / 29;
    const radFrac = (colSpan + 1) / 6;
    const hoodArc = Math.sin(u * Math.PI);
    const isSpectacleEye = u > 0.42 && u < 0.68 && (colSpan === 2 || colSpan === 3);

    // Beast: Iconic flared oval King Cobra hood (`x = ±0.92, y = 1.54..2.88, z = +1.72`) with cervical hood ribs & golden spectacle mark!
    const bx = side * (0.14 + hoodArc * 0.78 * radFrac);
    const by = 1.54 + u * 1.34;
    const bz = 1.78 - hoodArc * 0.18 * radFrac - (isSpectacleEye ? 0.04 : 0);

    // Mecha: Curved Egyptian Pharaoh Nemes/Uraeus Royal Mantle Collar framing shoulders & rising behind head (`x = ±0.28..±1.58, y = 3.78..5.78`)!
    const mx = idx === 0 ? 0 : side * (0.24 + hoodArc * 1.34 * radFrac);
    const my = idx === 0 ? 4.18 : 3.78 + u * 2.00;
    const mz = idx === 0 ? 0.46 : -0.14 - hoodArc * 0.28 * (1 - radFrac * 0.45);

    return {
      name: `CobraPharaohHood_${i}`,
      isExteriorArmor: true,
      geoKind:
        idx === 0
          ? 'matrixCoreCrystal'
          : isSpectacleEye
            ? 'ocularIrisRing'
            : colSpan === 5 || u > 0.76
              ? 'armorWingFin'
              : 'armorPlateFender',
      matKey:
        idx === 0
          ? 'opticCyan'
          : isSpectacleEye || row % 3 === 0
            ? 'hydraulicBrass'
            : row % 2 === 0
              ? 'dragonEmerald'
              : 'carbonStealth',
      baseScale: [0.62, 0.56, 0.54],
      truckPos: [bx, by, bz],
      truckRot: [-0.24, side * 0.34 * radFrac, side * -0.18],
      mechaPos: [mx, my, mz],
      mechaRot: [-0.14, side * 0.38 * radFrac, side * -0.24],
      window: [0.22, 0.88],
      hingeArc: [side * 0.26, 0.28, -0.14],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, 1.95, 1.75] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 致命毒牙·双持淬毒刺剑
  // Sealed Shoulder Servos + Sleek Naga Scale-Mail Arms + Swept-Hilt Basket Handguards & Twin Venom Rapiers!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const isShoulderServo = idx < 16;
    const isElbowServo = idx >= 60 && idx < 72;
    const isRapier = idx >= 115;
    const isHollowFang = idx >= 224; // Compact 16-part per side hollow chrome fangs in Beast jaw (zero whiteout!)
    const isVenomTip = idx >= 236; // Sparse 8-part pinpoint venom droplet glow
    const uRapier = isRapier ? (idx - 115) / 124 : idx / 114;
    const uFang = isHollowFang ? (idx - 224) / 15 : 0;
    const uCervicalRib = isRapier && !isHollowFang ? (idx - 115) / 108 : uRapier;
    const isBasketGuard = isRapier && uRapier < 0.18;
    const guardAng = ((idx - 115) / 22) * Math.PI * 2;

    // Beast: Compact curved hollow chrome fangs (`idx >= 224`) in upper jaw; remaining rapier segments tuck along muscular cervical hood ribs!
    const bx = side * (isHollowFang ? 0.24 - uFang * 0.05 : isRapier ? 0.34 + (idx % 3) * 0.07 : 0.36);
    const by = isHollowFang ? 2.68 - uFang * 0.34 : isRapier ? 1.66 + uCervicalRib * 0.80 : 1.82 + uRapier * 0.68;
    const bz = isHollowFang ? 2.16 + uFang * 0.32 : isRapier ? 1.48 + uCervicalRib * 0.38 : 1.66;

    // Mecha: Sealed shoulder servos (`[±0.68, 4.24, 0.06]`) -> sleek Naga arms -> swept-hilt basket handguards -> 1.82m Venom Rapiers!
    let mx: number;
    let my: number;
    let mz: number;
    if (isShoulderServo) {
      mx = side * (0.64 + (idx % 2) * 0.10);
      my = 4.24 + ((idx % 3) - 1) * 0.06;
      mz = 0.06;
    } else if (!isRapier) {
      const armT = (idx - 16) / 98;
      mx = side * (0.70 + armT * 0.46) + Math.cos(idx * 1.57) * 0.06;
      my = 4.26 - armT * 0.78;
      mz = 0.08 + armT * 0.56;
    } else if (isBasketGuard) {
      mx = side * 1.14 + Math.cos(guardAng) * 0.18;
      my = 3.48 + Math.sin(guardAng) * 0.18;
      mz = 0.64 + uRapier * 0.45;
    } else {
      mx = side * (1.14 + uRapier * 0.58);
      my = 3.48 + uRapier * 0.64;
      mz = 0.66 + uRapier * 1.56;
    }
    const isSwordAnchor = isRapier && idx === 200 && side === 1;

    return {
      name: isRapier ? `CobraVenomRapier_${i}` : `CobraNagaArm_${i}`,
      isExteriorArmor: !isShoulderServo && !isElbowServo,
      geoKind: isSwordAnchor
        ? 'energonBlade'
        : isShoulderServo || isElbowServo
          ? 'planetaryGear'
          : isBasketGuard
            ? 'ocularIrisRing'
            : isHollowFang
              ? 'clawToeSegment'
              : isRapier
                ? 'pointedKneeSpire'
                : 'armorPlateShin',
      matKey:
        isShoulderServo || isElbowServo || isBasketGuard
          ? 'hydraulicBrass'
          : isVenomTip
            ? 'opticCyan'
            : isHollowFang
              ? 'mirrorChrome'
              : isRapier
                ? idx % 3 === 0
                  ? 'mirrorChrome'
                  : idx % 2 === 0
                    ? 'heatBluedTitanium'
                    : 'dragonEmerald'
                : idx % 2 === 0
                  ? 'dragonEmerald'
                  : 'carbonStealth',
      baseScale: isSwordAnchor
        ? [0.54, 0.92, 0.54]
        : isBasketGuard
          ? [0.46, 0.34, 0.46]
          : isHollowFang
            ? [0.30, 0.56, 0.34]
            : isRapier
              ? [0.34, 0.72, 0.38]
              : [0.54, 0.56, 0.54],
      truckPos: [bx, by, bz],
      truckRot: [isHollowFang ? 0.62 : isRapier ? -0.18 : -0.25, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [isRapier ? Math.PI * 0.35 : -0.45, side * (isRapier ? -0.34 : -0.08), isRapier ? side * -0.28 : 0],
      window: [0.24, 0.90],
      hingeArc: [side * 0.24, 0.24, 0.2],
      spinRole: isSwordAnchor ? 'sword_blade' : undefined,
      beastAnim: {
        gait,
        role: isHollowFang ? 'jaw' : 'head',
        side,
        limbIndex: 0,
        segU: isHollowFang ? uFang : uCervicalRib,
        pivot: isHollowFang ? [0, 2.65, 2.05] : [0, 1.95, 1.75],
      },
      limbBinding: isRapier ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 分叉蛇信·激光锁定瞄准
  // Bifurcated forked crimson tongue (Beast) <-> 360° Naga Sovereign Pectoral Cuirass & Collar Laser-Targeting Array!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const isForkedTongue = idx < 12; // Slender 24-part bifurcated tongue (only 6 tip parts emissive!)
    const isTongueLaserTip = idx >= 9 && idx < 12;
    const isCannonAnchor = idx === 20 && side === -1;
    const az = (((idx - 12) % 14) / 13) * Math.PI;
    const pTier = Math.floor(Math.max(0, idx - 12) / 14) / 11;

    // Beast: Slender bifurcated crimson tongue (`z = +2.22..+2.86`) + sculpted Cobra lower mandible & throat scutes!
    const forkSplit = isForkedTongue && idx >= 5 ? ((idx - 5) / 6) * 0.20 : 0.03;
    const bx = isForkedTongue ? side * forkSplit : side * (0.28 * (1 - u * 0.35));
    const by = isForkedTongue ? 2.52 - (idx / 11) * 0.08 : 2.38 + (idx % 3) * 0.08;
    const bz = isForkedTongue ? 2.22 + (idx / 11) * 0.64 : 1.78 + u * 0.56;

    // Mecha: Seals the 360° Naga Sovereign upper ribcage/pectoral breastplate (`y = 3.76..4.52m`) & twin collar laser emitters!
    const mx = isForkedTongue
      ? side * (0.22 + (idx % 3) * 0.09)
      : side * Math.sin(az) * 0.62 + (az < 0.22 || az > 2.92 ? side * 0.10 : 0);
    const my = isForkedTongue ? 4.30 + (idx % 4) * 0.06 : 3.76 + pTier * 0.76;
    const mz = isForkedTongue ? 0.44 + (idx % 2) * 0.06 : Math.cos(az) * 0.40 + 0.04;

    return {
      name: `CobraForkedLaserSight_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isCannonAnchor
        ? 'ionCannonBarrel'
        : isForkedTongue
          ? 'opticVisorStrip'
          : idx % 3 === 0
            ? 'armorPlateWide'
            : 'hydraulicInnerRod',
      matKey: isTongueLaserTip
        ? 'crimsonOptic'
        : isForkedTongue
          ? 'caliperRed'
          : idx % 3 === 0
            ? 'hydraulicBrass'
            : idx % 2 === 0
              ? 'dragonEmerald'
              : 'carbonStealth',
      baseScale: isCannonAnchor ? [0.54, 0.54, 0.66] : isForkedTongue ? [0.28, 0.24, 0.46] : [0.54, 0.48, 0.54],
      truckPos: [bx, by, bz],
      truckRot: [0, side * 0.18, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0, side * 0.14 * Math.sin(az), 0],
      window: [0.22, 0.86],
      hingeArc: [side * 0.16, 0.18, 0.14],
      spinRole: isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: 'jaw', side, limbIndex: 0, segU: u, pivot: [0, 2.52, 2.12] },
      limbBinding: 'torso',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 竖瞳蛇皇盔·催眠威压
  // Sealed Golden Pharaoh Gorget Neck-Collar + Vertical Slit-Optic Serpent Sovereign Helm + Uraeus Cobra Crown Crest!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isNeckGorget = idx < 18;
    const isSlitOptic = idx >= 18 && idx < 32;
    const isCrownCrest = idx >= 95;

    return {
      name: `CobraPharaohCrownHelm_${i}`,
      isExteriorArmor: !isNeckGorget,
      geoKind: isNeckGorget
        ? 'planetaryGear'
        : isSlitOptic
          ? 'opticVisorStrip'
          : isCrownCrest
            ? 'helmetCrest'
            : idx % 3 === 0
              ? 'battlemaskPlate'
              : 'helmetDome',
      matKey: isNeckGorget
        ? 'hydraulicBrass'
        : isSlitOptic
          ? 'energonOrange'
          : isCrownCrest
            ? 'hydraulicBrass'
            : idx % 2 === 0
              ? 'dragonEmerald'
              : 'carbonStealth',
      baseScale: isNeckGorget ? [0.54, 0.44, 0.54] : isCrownCrest ? [0.52, 0.74, 0.58] : [0.52, 0.52, 0.56],
      truckPos: [side * 0.20, 2.82 + (idx % 2) * 0.08, 1.94 + (idx % 3) * 0.10],
      truckRot: [0.08, 0, 0],
      mechaPos: isNeckGorget
        ? [side * (0.14 + (idx % 3) * 0.06), 4.52 + (idx % 4) * 0.09, 0.08]
        : [
            side * (isCrownCrest ? 0.12 : 0.16 + (idx % 2) * 0.06),
            isCrownCrest ? 5.38 + ((idx - 95) / 44) * 0.44 : 4.98 + ((idx % 4) - 1.5) * 0.07,
            0.16 + (isSlitOptic ? 0.20 : 0),
          ],
      mechaRot: [0, 0, isSlitOptic ? side * 0.25 : 0],
      window: [0.58, 0.96],
      hingeArc: [side * 0.12, 0.22, 0.14],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.2, pivot: [0, 2.82, 1.94] },
      limbBinding: isNeckGorget ? 'torso' : 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 4. 🦇 暗夜巨蝠 (`b_bat`) — 离地浮空·哥特恶魔高领披风与右爪暗紫脉冲球伯爵
// ============================================================================
function buildBat2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'avian_flap';
  const beastBodyY = 2.85;

  // GROUP 5 (`chassis_legs_wings`, 580): 膜质骨翼·哥特伯爵披风
  // Giant black-and-crimson bat membrane wings fold asymmetrically into a high-collar Vampire Count Cloak shrouding the left chest!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const uSpan = (idx % 29) / 28; // 0..1 wing span
    const uChord = Math.floor(idx / 29) / 9; // 0..1 wing chord (top collar -> hem)

    // Beast: 7.4m black-crimson membrane wings (`x = ±0.45..±3.72`)
    const bx = side * (0.42 + uSpan * 3.28);
    const by = beastBodyY + Math.sin(uSpan * Math.PI) * 0.48 - uChord * 0.16;
    const bz = 0.28 - uChord * (1.38 - uSpan * 0.45) - uSpan * 0.52;

    // Mecha (`minY >= 1.12m` for cloak hem, whole body levitates!):
    // High aristocratic devil collar (`uChord < 0.18` rises to `y = 5.38m`) +
    // Left wing (`side < 0`) sweeps diagonally ACROSS THE FRONT of left shoulder & chest (`x = -1.28..+0.42, z = +0.46..+0.72`)!
    // Right wing (`side > 0`) drapes dramatically behind the right shoulder (`x = +0.25..+1.42, z = -0.52..-0.22`)!
    let mx = 0;
    let my = 0;
    let mz = 0;
    let mRot: [number, number, number] = [0, 0, 0];
    if (uChord < 0.18) {
      // High flared Dracula collar!
      mx = side * (0.34 + uSpan * 0.64);
      my = 4.92 + (1 - uChord / 0.18) * 0.52;
      mz = -0.18 + uSpan * 0.22;
      mRot = [-0.24, side * 0.42, side * -0.32];
    } else if (side < 0) {
      // Front-wrapped Vampire Count Cloak shrouding left half of torso!
      mx = -1.26 + uSpan * 1.68; // wraps from left shoulder (-1.26) across sternum (+0.42)!
      my = 4.78 - uChord * 3.42; // y = 1.36 .. 4.78m
      mz = 0.46 + Math.sin(uSpan * Math.PI) * 0.26;
      mRot = [0.08, 0.36 - uSpan * 0.55, -0.14];
    } else {
      // Rear-draped crimson-lined tailcoat cape!
      mx = 0.18 + uSpan * 1.28;
      my = 4.78 - uChord * 3.55; // y = 1.23 .. 4.78m
      mz = -0.44 - Math.sin(uSpan * Math.PI) * 0.24;
      mRot = [0.14, -0.32, 0.16];
    }

    return {
      name: `BatGothicCloak_${i}`,
      isExteriorArmor: true,
      geoKind: uChord > 0.78 ? 'armorWingFin' : 'armorPlateFender',
      matKey:
        uChord > 0.72 || idx % 5 === 0
          ? 'crimsonClearcoat'
          : idx % 3 === 0
            ? 'venomViolet'
            : 'carbonStealth',
      baseScale: [0.64, 0.58, 0.54],
      truckPos: [bx, by, bz],
      truckRot: [0.08, side * 0.16, 0],
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.18, 0.88],
      hingeArc: [side * 0.34, 0.26, 0.22],
      beastAnim: {
        gait,
        role: 'wing',
        side,
        limbIndex: 0,
        segU: uSpan,
        pivot: [side * 0.42, beastBodyY, 0.12],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 巨型耳廓·超声波尖耳盔 (Tall pointed Ultrasonic Bat-Ear Gothic Count Helm)
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isGiantEar = idx >= 58;
    const uEar = isGiantEar ? (idx - 58) / 81 : 0;
    const isEye = idx < 14;
    return {
      name: isGiantEar ? `BatUltrasonicEar_${i}` : `BatCountHelm_${i}`,
      isExteriorArmor: true,
      geoKind: isEye
        ? 'opticVisorStrip'
        : isGiantEar
          ? 'cybertronianEarFin'
          : 'helmetDome',
      matKey: isEye
        ? 'crimsonOptic'
        : isGiantEar
          ? idx % 2 === 0
            ? 'venomViolet'
            : 'carbonStealth'
          : 'silverClearcoat',
      baseScale: isGiantEar ? [0.46, 0.76, 0.56] : [0.50, 0.52, 0.54],
      truckPos: isGiantEar
        ? [side * (0.24 + uEar * 0.28), beastBodyY + 0.36 + uEar * 0.78, 1.18 - uEar * 0.14]
        : [side * 0.18, beastBodyY + 0.16, 1.24],
      truckRot: [0.12, 0, side * -0.18],
      mechaPos: isGiantEar
        ? [side * (0.20 + uEar * 0.26), 5.28 + uEar * 0.84, 0.08 - uEar * 0.12]
        : [side * 0.15, 5.14 + ((idx % 4) - 1.5) * 0.06, 0.18 + (isEye ? 0.16 : 0)],
      mechaRot: [0.06, 0, isGiantEar ? side * -0.18 : 0],
      window: [0.56, 0.96],
      hingeArc: [side * 0.14, 0.24, 0.12],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: uEar, pivot: [0, beastBodyY + 0.16, 1.24] },
      limbBinding: 'head',
    };
  });

  // GROUP 1 (`windshield_matrix`, 360): 鼻叶声呐·胸前暗能炉心 (Horseshoe nose-leaf sonar -> Gaunt Gothic rib-vest & dark-violet core)
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 179;
    return {
      name: `BatGothicRibTorso_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind:
        idx === 0
          ? 'matrixCoreCrystal'
          : idx % 3 === 0
            ? 'chromeLouverBar'
            : 'armorPlateTapered',
      matKey:
        idx === 0 || idx % 7 === 0
          ? 'venomViolet'
          : idx % 3 === 0
            ? 'crimsonClearcoat'
            : 'carbonStealth',
      baseScale: [0.52, 0.54, 0.54],
      truckPos: [side * (0.20 + (idx % 3) * 0.14), beastBodyY - 0.12 + (idx % 2) * 0.18, 0.95 - u * 1.45],
      truckRot: [0, 0, Math.PI * 0.38],
      mechaPos: [side * (0.16 + (idx % 4) * 0.12), 3.68 + u * 1.18, 0.16 - (idx % 2) * 0.18],
      mechaRot: [0.08, side * -0.22, Math.PI * 0.42],
      window: [0.18, 0.84],
      hingeArc: [side * 0.16, 0.18, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, beastBodyY, 0.2] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 翼指钩爪·猩红利爪手 (Left arm hidden inside Count cloak; Right crimson claw extended forward!)
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const isClawFinger = u > 0.68;

    // Right arm (`side > 0`): raised aristocratically forward `[1.08, 4.18, 1.08]` cradling the ultrasonic orb!
    // Left arm (`side < 0`): folded across chest beneath the Gothic cloak `[-0.58, 3.88, 0.34]`!
    const mx =
      side > 0
        ? 0.68 + u * 0.44 + (isClawFinger ? ((idx % 5) - 2) * 0.08 : 0)
        : -0.68 - (1 - u) * 0.24 + u * 0.32;
    const my =
      side > 0
        ? 4.68 - (1 - u) * 0.12 - u * 0.48 + (isClawFinger ? ((idx % 3) - 1) * 0.09 : 0)
        : 4.62 - u * 0.78;
    const mz = side > 0 ? 0.12 + u * 1.02 : 0.08 + u * 0.28;
    const isSwordAnchor = side === 1 && idx === 210;

    return {
      name: `BatCrimsonClawArm_${i}`,
      isExteriorArmor: true,
      geoKind: isSwordAnchor
        ? 'energonBlade'
        : isClawFinger
          ? 'clawToeSegment'
          : 'armorPlateShin',
      matKey: isClawFinger
        ? idx % 2 === 0
          ? 'crimsonOptic'
          : 'crimsonClearcoat'
        : idx % 2 === 0
          ? 'carbonStealth'
          : 'silverClearcoat',
      baseScale: isSwordAnchor ? [0.52, 0.82, 0.52] : [0.46, 0.52, 0.56],
      truckPos: [side * (0.85 + u * 1.65), beastBodyY + 0.15, 0.52 - u * 0.35],
      truckRot: [0, side * 0.22, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [side > 0 ? -0.92 : -0.45, side * -0.18, 0],
      window: [0.22, 0.88],
      hingeArc: [side * 0.24, 0.22, 0.18],
      spinRole: isSwordAnchor ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: u, pivot: [side * 0.42, beastBodyY, 0.12] },
      limbBinding: u > 0.48 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 倒挂后爪·浮空幽灵战靴 (Pointed Gothic boots suspended >= 0.62m above the floor!)
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209; // 0 = slim Gothic waist (y=3.58) -> 1 = pointed levitating boot tip (y=0.64m >= 0.58m!)
    const isBoot = u > 0.72;
    const mx = side * (0.28 + u * 0.16 + (side > 0 ? 0.08 : -0.04));
    const my = 3.58 - u * 2.92 + (side < 0 ? 0.18 : 0.0); // min y = 0.66m (strictly levitating!)
    const mz = -0.06 - u * 0.24;

    return {
      name: `BatLevitatingBoot_${i}`,
      isExteriorArmor: true,
      geoKind: isBoot ? 'pointedKneeSpire' : 'armorPlateShin',
      matKey: idx % 4 === 0 ? 'crimsonClearcoat' : idx % 2 === 0 ? 'carbonStealth' : 'darkGunmetal',
      baseScale: [0.46, 0.58, 0.50],
      truckPos: [side * 0.34, beastBodyY - 0.38 - u * 0.45, -0.65 - u * 0.52],
      truckRot: [0.58, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.48, 0, 0], // toes gracefully pointed downward in mid-air levitation!
      window: [0.18, 0.84],
      hingeArc: [side * 0.16, -0.18, 0.12],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, beastBodyY - 0.28, -0.65] },
      limbBinding: u > 0.5 ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 吸能獠牙·暗紫脉冲球 (Spinning multi-ring dark-violet ultrasonic pulse sphere at [1.08, 4.16, 1.48]!)
  col.padGroupToQuota('six_wheels', (i) => {
    const idx = i; // 0..359 spherical & gyroscopic rings around [1.08, 4.16, 1.48]
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const phi = Math.acos(1 - (2 * (idx + 0.5)) / 360);
    const theta = Math.PI * (1 + Math.sqrt(5)) * idx;
    const r = idx < 80 ? 0.18 : 0.36 + (idx % 3) * 0.06;
    const ox = 1.08 + r * Math.sin(phi) * Math.cos(theta);
    const oy = 4.16 + r * Math.cos(phi);
    const oz = 1.48 + r * Math.sin(phi) * Math.sin(theta);
    const isCannonAnchor = idx === 0;

    return {
      name: `BatUltrasonicOrb_${i}`,
      isExteriorArmor: idx >= 80,
      geoKind: isCannonAnchor
        ? 'ionCannonBarrel'
        : idx < 80
          ? 'matrixCoreCrystal'
          : 'ocularIrisRing',
      matKey:
        idx < 8 ? 'crimsonOptic' : idx % 3 === 0 ? 'caliperRed' : idx % 2 === 0 ? 'silverClearcoat' : 'decepticonPurple',
      baseScale: isCannonAnchor ? [0.48, 0.48, 0.58] : [0.42, 0.42, 0.42],
      truckPos: [side * 0.16, beastBodyY + 0.05, 1.38 + (idx % 5) * 0.08],
      truckRot: [0, 0, theta],
      mechaPos: [ox, oy, oz],
      mechaRot: [phi, theta, 0],
      window: [0.32, 0.94],
      hingeArc: [0.22, 0.28, 0.24],
      spinRole: isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: 'jaw', side, limbIndex: 0, segU: 0.3, pivot: [0, beastBodyY, 1.35] },
      limbBinding: 'forearm_r',
    };
  });

  return col.finalize();
}

// ============================================================================
// 5. 🦉 机械夜枭 (`b_owl`) — 拢翼燕尾风衣·反曲猛禽铁爪与270°顿挫转首星瞳刺客
// ============================================================================
function buildOwl2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'avian_flap';
  const owlBodyY = 2.45;

  // GROUP 3 (`smokestack_shoulders`, 480): 静音双翼·合拢燕尾风衣
  // Wide ivory-and-gold serrated owl wings fold diagonally across the front of the chest as an armored Swallowtail Trenchcoat!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..239
    const uSpan = (idx % 24) / 23;
    const uVert = Math.floor(idx / 24) / 9; // 0 = shoulder collar (y=4.78) -> 1 = swallowtail hem (y=1.82)

    // Beast: silent serrated ivory-and-brass owl wings (`x = ±0.42..±3.48`)
    const bx = side * (0.42 + uSpan * 3.05);
    const by = owlBodyY + Math.sin(uSpan * Math.PI) * 0.38 - uVert * 0.14;
    const bz = 0.25 - uVert * 1.25 - uSpan * 0.38;

    // Mecha: Left & Right wings cross diagonally over the chest (`z = +0.36..+0.64`) into a sleek Assassin Trenchcoat!
    const crossX = side * (1.14 - uSpan * 1.46); // crosses past centerline!
    const my = 4.78 - uVert * 2.86 - uSpan * 0.24;
    const mz = 0.34 + Math.sin(uSpan * Math.PI) * 0.26 + (side < 0 ? 0.06 : 0.0);
    const isSwordAnchor = side === 1 && idx === 190;

    return {
      name: `OwlCloakWing_${sTag}_${i}`,
      isExteriorArmor: true,
      geoKind: isSwordAnchor
        ? 'energonBlade'
        : uVert > 0.72
          ? 'armorWingFin'
          : 'armorPlateFender',
      matKey:
        uVert > 0.78 || idx % 4 === 0
          ? 'hydraulicBrass'
          : idx % 3 === 0
            ? 'copperActuator'
            : 'ivoryWhiteClearcoat',
      baseScale: isSwordAnchor ? [0.54, 0.84, 0.54] : [0.58, 0.54, 0.52],
      truckPos: [bx, by, bz],
      truckRot: [0.06, side * 0.14, 0],
      mechaPos: [crossX, my, mz],
      mechaRot: [0.08, side * -0.34, side * 0.22],
      window: [0.22, 0.90],
      hingeArc: [side * 0.36, 0.24, 0.24],
      spinRole: isSwordAnchor ? 'sword_blade' : undefined,
      beastAnim: {
        gait,
        role: 'wing',
        side,
        limbIndex: 0,
        segU: uSpan,
        pivot: [side * 0.42, owlBodyY, 0.12],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 集音面盘·270°转首星瞳盔 (`OwlRotatingHead_` crisp 180°~270° snap-turn!)
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isStarEye = idx < 22;
    const isDiscRim = idx >= 22 && idx < 92;
    const rimAng = ((idx - 22) / 70) * Math.PI;
    return {
      name: `OwlRotatingHead_${i}`,
      isExteriorArmor: true,
      geoKind: isStarEye
        ? 'ocularIrisRing'
        : isDiscRim
          ? 'armorPlateTapered'
          : 'helmetDome',
      matKey: isStarEye
        ? 'energonOrange'
        : isDiscRim
          ? idx % 2 === 0
            ? 'ivoryWhiteClearcoat'
            : 'hydraulicBrass'
          : 'darkGunmetal',
      baseScale: isStarEye ? [1.28, 1.28, 1.15] : [0.48, 0.48, 0.52],
      truckPos: isStarEye
        ? [side * 0.19, owlBodyY + 0.08, 1.38]
        : isDiscRim
          ? [side * Math.sin(rimAng) * 0.36, owlBodyY + 0.06 + Math.cos(rimAng) * 0.34, 1.26]
          : [side * 0.16, owlBodyY + 0.08, 1.12],
      truckRot: [0, 0, isDiscRim ? side * rimAng : 0],
      mechaPos: isStarEye
        ? [side * 0.17, 5.14, 0.36]
        : isDiscRim
          ? [side * Math.sin(rimAng) * 0.34, 5.12 + Math.cos(rimAng) * 0.32, 0.26]
          : [side * 0.14, 5.12 + ((idx % 3) - 1) * 0.07, 0.08],
      mechaRot: [0, 0, isDiscRim ? side * rimAng : 0],
      window: [0.54, 0.96],
      hingeArc: [side * 0.12, 0.22, 0.12],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.2, pivot: [0, owlBodyY + 0.06, 1.12] },
      limbBinding: 'head',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 初级飞羽·浮游羽刃飞镖 (12 sharp primary alloy feather-darts orbiting around the assassin!)
  col.padGroupToQuota('six_wheels', (i) => {
    const dartIdx = i % 12; // 12 distinct orbiting feather-darts (30 parts per dart = 360!)
    const partInDart = Math.floor(i / 12); // 0..29
    const side = (dartIdx % 2 === 0 ? -1 : 1) as -1 | 1;
    const baseAng = (dartIdx / 12) * Math.PI * 2;
    const r = 1.32 + (dartIdx % 2) * 0.24;
    const uDart = partInDart / 29;
    const isCannonAnchor = i === 0;

    return {
      name: `OwlFloatingFeatherDart_${i}`,
      isExteriorArmor: true,
      geoKind: isCannonAnchor
        ? 'ionCannonBarrel'
        : uDart > 0.6
          ? 'pointedKneeSpire'
          : 'armorWingFin',
      matKey:
        partInDart >= 28
          ? 'energonOrange'
          : uDart > 0.68
            ? 'hydraulicBrass'
            : partInDart % 2 === 0
              ? 'hydraulicBrass'
              : 'ivoryWhiteClearcoat',
      baseScale: isCannonAnchor ? [0.48, 0.48, 0.62] : [0.40, 0.34, 0.68],
      truckPos: [side * (2.45 + (dartIdx % 6) * 0.22), owlBodyY + 0.12, -0.35 - uDart * 0.48],
      truckRot: [0, side * 0.28, 0],
      mechaPos: [
        Math.cos(baseAng) * r,
        3.55 + (dartIdx % 3) * 0.32 + (uDart - 0.5) * 0.14,
        Math.sin(baseAng) * 0.65,
      ],
      mechaRot: [0.15, -baseAng + Math.PI * 0.5, 0],
      window: [0.28, 0.94],
      hingeArc: [side * 0.35, 0.28, 0.24],
      spinRole: isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: 0.88, pivot: [side * 0.42, owlBodyY, 0.12] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 反曲鸟胫·趾行暗杀爪腿 (Slender raptor reverse-jointed digitigrade iron talon legs — ZERO boxy pillars!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const uLeg = idx / 289;
    // 3-segment avian digitigrade leg:
    // Segment A (`0..0.34`): slender feathered femur angled forward (`y = 3.32 -> 2.38, z = -0.05 -> +0.34`)
    // Segment B (`0.34..0.68`): tibiotarsus angled backward to high hock joint (`y = 2.38 -> 1.42, z = +0.34 -> -0.38`)
    // Segment C (`0.68..0.88`): razor-thin metallic tarsometatarsus angled forward to ground (`y = 1.42 -> 0.22, z = -0.38 -> +0.08`)
    // Segment D (`0.88..1.0`): 4-claw zygodactyl silent assassin raptor talons (`y = 0.08..0.22`)!
    let mx = side * (0.48 + ((idx % 3) - 1) * 0.035);
    let my = 0;
    let mz = 0;
    let mPitch = 0;
    if (uLeg < 0.34) {
      const t = uLeg / 0.34;
      my = 3.32 - t * 0.94;
      mz = -0.04 + t * 0.38;
      mPitch = -0.38;
    } else if (uLeg < 0.68) {
      const t = (uLeg - 0.34) / 0.34;
      my = 2.38 - t * 0.96;
      mz = 0.34 - t * 0.72;
      mPitch = 0.62;
    } else if (uLeg < 0.88) {
      const t = (uLeg - 0.68) / 0.20;
      my = 1.42 - t * 1.20;
      mz = -0.38 + t * 0.46;
      mPitch = -0.36;
    } else {
      const toeIdx = idx % 4; // 2 front talons, 2 rear/side talons
      const toeAng = toeIdx === 0 ? -0.35 : toeIdx === 1 ? 0.35 : toeIdx === 2 ? Math.PI - 0.25 : Math.PI + 0.25;
      mx = side * 0.48 + Math.sin(toeAng) * 0.24;
      my = 0.10;
      mz = 0.08 + Math.cos(toeAng) * 0.32;
      mPitch = Math.PI * 0.46;
    }

    return {
      name: `OwlDigitigradeLeg_${i}`,
      isExteriorArmor: uLeg < 0.55 || uLeg > 0.88,
      geoKind: uLeg > 0.88 ? 'clawToeSegment' : uLeg > 0.55 ? 'hydraulicInnerRod' : 'armorPlateShin',
      matKey:
        uLeg > 0.88
          ? 'hydraulicBrass'
          : uLeg > 0.55
            ? 'darkGunmetal'
            : idx % 2 === 0
              ? 'ivoryWhiteClearcoat'
              : 'copperActuator',
      baseScale: uLeg > 0.55 && uLeg <= 0.88 ? [0.38, 0.58, 0.38] : [0.46, 0.54, 0.52],
      truckPos: [side * 0.36, owlBodyY - 0.55 - uLeg * 0.48, -0.18 + (uLeg > 0.8 ? 0.24 : 0)],
      truckRot: [0.45, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [mPitch, 0, 0],
      window: [0.16, 0.82],
      hingeArc: [side * 0.18, -0.22, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.65, pivot: [0, owlBodyY - 0.45, -0.18] },
      limbBinding: uLeg > 0.45 ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 扇形尾羽·后摆推进裙甲 (Tapered wasp-waist + rear swallowtail thruster skirt)
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 209;
    const isTailSkirt = u > 0.35;
    return {
      name: `OwlSwallowtailSkirt_${i}`,
      isExteriorArmor: true,
      geoKind: isTailSkirt ? 'armorWingFin' : 'armorPlateTapered',
      matKey:
        idx % 4 === 0
          ? 'hydraulicBrass'
          : idx % 2 === 0
            ? 'ivoryWhiteClearcoat'
            : 'darkGunmetal',
      baseScale: [0.50, 0.46, 0.62],
      truckPos: [side * (0.16 + u * 0.56), owlBodyY - 0.14 - u * 0.18, -0.68 - u * 1.05],
      truckRot: [0.12, side * 0.24, 0],
      mechaPos: isTailSkirt
        ? [side * (0.18 + (u - 0.35) * 0.85), 3.32 - (u - 0.35) * 2.45, -0.34 - (u - 0.35) * 0.62]
        : [side * 0.24, 3.38 + u * 1.45, 0.05],
      mechaRot: [isTailSkirt ? 0.28 : 0.05, side * -0.22, 0],
      window: [0.18, 0.84],
      hingeArc: [side * 0.2, 0.18, -0.18],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, owlBodyY - 0.14, -0.68] },
      limbBinding: 'torso',
    };
  });

  // GROUP 1 (`windshield_matrix`, 360): 羽冠耳簇·全息夜视仪 (Eagle-owl ear tufts + inner keel chest)
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isEarTuft = idx < 42;
    const u = idx / 179;
    return {
      name: isEarTuft ? `OwlRotatingHead_EarTuft_${i}` : `OwlInnerKeel_${i}`,
      isExteriorArmor: isEarTuft || idx % 2 === 0,
      geoKind:
        idx === 42
          ? 'matrixCoreCrystal'
          : isEarTuft
            ? 'cybertronianEarFin'
            : 'armorPlateTapered',
      matKey:
        idx === 42 || (isEarTuft && idx % 3 === 0)
          ? 'energonOrange'
          : isEarTuft
            ? 'hydraulicBrass'
            : 'darkGunmetal',
      baseScale: isEarTuft ? [0.42, 0.64, 0.48] : [0.48, 0.50, 0.50],
      truckPos: isEarTuft
        ? [side * (0.22 + (idx / 42) * 0.26), owlBodyY + 0.38 + (idx / 42) * 0.42, 1.18]
        : [side * 0.26, owlBodyY, 0.45 - u * 0.95],
      truckRot: [0, 0, isEarTuft ? side * -0.42 : 0],
      mechaPos: isEarTuft
        ? [side * (0.20 + (idx / 42) * 0.28), 5.42 + (idx / 42) * 0.46, 0.12]
        : [side * 0.26, 3.85 + u * 0.95, 0.12],
      mechaRot: [0, 0, isEarTuft ? side * -0.38 : 0],
      window: [0.22, 0.88],
      hingeArc: [side * 0.18, 0.22, 0.14],
      beastAnim: { gait, role: isEarTuft ? 'head' : 'body', side, limbIndex: 0, segU: u, pivot: [0, owlBodyY + 0.06, 1.12] },
      limbBinding: isEarTuft ? 'head' : 'torso',
    };
  });

  return col.finalize();
}

// ============================================================================
// 6. 🦅 赛博猎鹰 (`cyber_falcon`) — 离地1.6米纯空战·背后巨型X字刀翼截击态
// ============================================================================
function buildCyberFalcon2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'avian_flap';
  const bodyY = 2.95;

  // GROUP 1 (`windshield_matrix`, 360): 流线鹰首·破风胸甲核心 (Forward-pitched 16° streamlined falcon-head chest core)
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 179;
    return {
      name: `FalconAeroChest_${i}`,
      isExteriorArmor: idx % 3 !== 0,
      geoKind:
        idx === 0
          ? 'matrixCoreCrystal'
          : u < 0.35
            ? 'pointedKneeSpire'
            : 'armorPlateTapered',
      matKey:
        idx === 0 || idx % 6 === 0
          ? 'opticCyan'
          : idx % 2 === 0
            ? 'oceanicCobalt'
            : 'carbonStealth',
      baseScale: [0.56, 0.54, 0.64],
      truckPos: [side * (0.16 + Math.sin(u * Math.PI) * 0.38), bodyY + (1 - u) * 0.14, 1.68 - u * 2.15],
      truckRot: [Math.PI * 0.44, 0, 0],
      mechaPos: [side * (0.18 + (idx % 4) * 0.15), 4.02 + u * 1.05, 0.24 + (1 - u) * 0.42],
      mechaRot: [0.28, side * -0.18, 0], // pitched 16° forward for supersonic aerial intercept!
      window: [0.18, 0.84],
      hingeArc: [side * 0.18, 0.24, 0.16],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, bodyY, 0.2] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 后掠猛禽翼·背后X型刀翼 (4 giant swept alloy wing-blades in a dorsal X-Wing cross!)
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239 -> Upper blade (0..119) & Lower blade (120..239) = 4 X-Wing blades!
    const isUpper = idx < 120;
    const uWing = (idx % 120) / 119;

    // Beast: swept supersonic Peregrine Falcon wings (`x = ±0.48..±3.86`)
    const bx = side * (0.48 + uWing * 3.38);
    const by = bodyY + Math.sin(uWing * Math.PI) * 0.34 + (isUpper ? 0.08 : -0.06);
    const bz = 0.32 - uWing * 1.38 - (isUpper ? 0 : 0.35);

    // Mecha: Giant dorsal X-Wing (`±38°` diagonals behind shoulders, `y = 2.25..6.28m`)!
    const mx = side * (0.44 + uWing * 2.38);
    const my = isUpper ? 4.62 + uWing * 1.66 : 4.28 - uWing * 1.88;
    const mz = -0.44 - uWing * 0.68;

    return {
      name: `FalconXWingBlade_${i}`,
      isExteriorArmor: true,
      geoKind: uWing > 0.55 ? 'armorWingFin' : 'armorPlateFender',
      matKey:
        idx % 120 >= 114
          ? 'opticCyan'
          : uWing > 0.78 || idx % 3 === 0
            ? 'silverClearcoat'
            : 'oceanicCobalt',
      baseScale: [0.64, 0.42, 0.86],
      truckPos: [bx, by, bz],
      truckRot: [0.06, side * 0.28, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.18, side * -0.32, side * (isUpper ? 0.64 : -0.64)],
      window: [0.22, 0.90],
      hingeArc: [side * 0.38, 0.28, -0.24],
      beastAnim: {
        gait,
        role: 'wing',
        side,
        limbIndex: 0,
        segU: uWing,
        pivot: [side * 0.46, bodyY, 0.15],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 锋利鹰爪·反曲浮空战足
  // 100% AIRBORNE HOVER (`minY >= 1.62m`) — Left leg tucked high (`y = 2.65..3.88m`), Right leg extended (`y = 1.62..3.78m`)!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const uLeg = idx / 289;
    const isTalon = uLeg > 0.82;

    let mx = side * (0.52 + uLeg * 0.12);
    let my = 0;
    let mz = 0;
    let mPitch = 0;
    if (side < 0) {
      // Left leg tucked high at knee in classic aerial dogfight pose (`minY = 2.62m`)!
      my = uLeg < 0.5 ? 3.82 - uLeg * 0.75 : 3.44 - (uLeg - 0.5) * 1.56;
      mz = uLeg < 0.5 ? 0.18 + uLeg * 0.95 : 0.65 - (uLeg - 0.5) * 0.68;
      mPitch = uLeg < 0.5 ? -0.78 : 0.68;
    } else {
      // Right raptor leg extended gracefully in mid-air (`minY = 1.64m >= 1.60m` — NEVER touches ground!)
      my = 3.78 - uLeg * 2.12;
      mz = 0.06 - uLeg * 0.34 + (isTalon ? 0.16 : 0);
      mPitch = isTalon ? 0.62 : 0.24;
    }
    if (isTalon) {
      mx += ((idx % 3) - 1) * 0.10;
    }

    return {
      name: `FalconAirborneTalonLeg_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isTalon ? 'clawToeSegment' : uLeg > 0.45 ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: isTalon ? 'hydraulicBrass' : idx % 2 === 0 ? 'oceanicCobalt' : 'carbonStealth',
      baseScale: [0.50, 0.56, 0.56],
      truckPos: [side * 0.38, bodyY - 0.52 - uLeg * 0.36, -0.35 - uLeg * 0.32],
      truckRot: [0.55, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [mPitch, 0, 0],
      window: [0.18, 0.84],
      hingeArc: [side * 0.2, 0.24, -0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.68, pivot: [0, bodyY - 0.45, -0.35] },
      limbBinding: uLeg > 0.48 ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 尾羽舵面·腰部矢量喷口 (V-tail stabilizer -> Gimbaled waist vector thrusters)
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const u = idx / 209;
    const isNozzle = u > 0.55;
    return {
      name: `FalconVectorWaist_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isNozzle ? 'smokestackMuzzleTip' : 'armorWingFin',
      matKey:
        idx >= 200
          ? 'opticCyan'
          : isNozzle
            ? 'heatBluedTitanium'
            : 'oceanicCobalt',
      baseScale: [0.52, 0.50, 0.62],
      truckPos: [side * (0.16 + u * 0.68), bodyY - 0.14 - u * 0.18, -0.82 - u * 1.28],
      truckRot: [0.12, side * 0.28, 0],
      mechaPos: isNozzle
        ? [side * (0.38 + (idx % 2) * 0.22), 3.75 + ((idx % 3) - 1) * 0.16, -0.58]
        : [side * 0.28, 3.68 + u * 0.65, 0.08],
      mechaRot: [isNozzle ? -0.68 : 0.22, side * -0.18, 0],
      window: [0.20, 0.86],
      hingeArc: [side * 0.22, 0.18, -0.18],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, bodyY - 0.14, -0.82] },
      limbBinding: 'torso',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 翼缘羽刃·双腕等离子光刀 (Forearm high-frequency plasma wrist-blades!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const isPlasmaBlade = u > 0.45;
    const isSwordAnchor = side === 1 && idx === 145;
    return {
      name: `FalconWristPlasmaBlade_${i}`,
      isExteriorArmor: true,
      geoKind: isSwordAnchor
        ? 'energonBlade'
        : isPlasmaBlade
          ? 'pointedKneeSpire'
          : 'armorPlateShin',
      matKey: idx >= 170
        ? 'opticCyan'
        : isPlasmaBlade
          ? idx % 2 === 0
            ? 'mirrorChrome'
            : 'heatBluedTitanium'
          : 'oceanicCobalt',
      baseScale: isSwordAnchor ? [0.54, 0.88, 0.54] : [0.44, 0.62, 0.58],
      truckPos: [side * (0.95 + u * 2.15), bodyY + 0.18, 0.55 - u * 0.48],
      truckRot: [0, side * 0.26, 0],
      mechaPos: [
        side * (0.86 + (1 - u) * 0.18),
        4.58 - u * 0.78,
        0.18 + u * 1.48,
      ],
      mechaRot: [isPlasmaBlade ? Math.PI * 0.46 : -0.52, side * -0.12, 0],
      window: [0.24, 0.90],
      hingeArc: [side * 0.26, 0.22, 0.2],
      spinRole: isSwordAnchor ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: u, pivot: [side * 0.46, bodyY, 0.15] },
      limbBinding: u > 0.42 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 尖锐鹰喙·空战破风头盔 (Swept falcon-beak helm + shoulder micro-railgun)
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isShoulderGun = idx >= 105;
    const isVisor = idx < 16;
    const isCannonAnchor = idx === 120 && side === -1;
    return {
      name: isShoulderGun ? `FalconShoulderRailgun_${i}` : `FalconBeakHelm_${i}`,
      isExteriorArmor: true,
      geoKind: isCannonAnchor
        ? 'ionCannonBarrel'
        : isVisor
          ? 'opticVisorStrip'
          : isShoulderGun
            ? 'hydraulicOuterBarrel'
            : idx > 75
              ? 'helmetCrest'
              : 'helmetDome',
      matKey: isVisor
        ? 'opticCyan'
        : isShoulderGun
          ? 'silverClearcoat'
          : idx % 2 === 0
            ? 'oceanicCobalt'
            : 'carbonStealth',
      baseScale: isCannonAnchor ? [0.52, 0.52, 0.68] : [0.50, 0.52, 0.58],
      truckPos: [side * 0.16, bodyY + 0.16, 1.72 + (isVisor ? 0.18 : 0)],
      truckRot: [0.16, 0, 0],
      mechaPos: isShoulderGun
        ? [side * 0.76, 5.08, 0.24 + ((idx - 105) / 34) * 0.58]
        : [side * 0.15, 5.26 + ((idx % 4) - 1.5) * 0.06, 0.34 + (isVisor ? 0.18 : 0)],
      mechaRot: [isShoulderGun ? Math.PI * 0.48 : 0.22, 0, 0],
      window: [0.56, 0.96],
      hingeArc: [side * 0.14, 0.24, 0.16],
      spinRole: isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.15, pivot: [0, bodyY + 0.16, 1.72] },
      limbBinding: isShoulderGun ? 'torso' : 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 7. 🦩 丹顶仙鹤 (`b_crane`) — 70%超长竹节腿·单足金鸡独立与360°御风飞剑剑仙
// ============================================================================
function buildCrane2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'crane_wade';

  // GROUP 5 (`chassis_legs_wings`, 580): `竹节长腿·单足鹤立仙履`
  // Sleek overlapping Porcelain-White & Gilded-Brass Bamboo-Plate Greaves occupying ~70% of 5.78m Immortal height (`y = 0.08..4.04m`)!
  // MANDATORY `金鸡独立`: Left leg (`side < 0`) stands poised straight from sealed hip (`[-0.14, 4.02, 0.02]`) to crane slipper (`[-0.10, 0.08, 0.12]`);
  // Right leg (`side > 0`) lifts knee high (`[+0.36, 3.18, +0.66]`) with suspended crane slipper at `[+0.24, 2.08, +0.38]`!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const isLeftStanding = i < 310;
    const side = (isLeftStanding ? -1 : 1) as -1 | 1;
    const localIdx = isLeftStanding ? i : i - 310;
    const localCount = isLeftStanding ? 310 : 270;
    const uLeg = localIdx / (localCount - 1); // 0 = sealed hip (`y = 4.02m`) -> 1 = crane slipper foot!

    // Beast: True Avian Reverse-Hock Wading Crane Legs (`y = 0.10..2.12m`):
    // 0..0.46: Feathered Tibia `[±0.22, 2.12, -0.06] -> Reverse Intertarsal Hock [±0.22, 1.16, -0.24]`
    // 0.46..0.90: Slender Tarsometatarsus `Hock -> Ankle [±0.22, 0.16, -0.08]`
    // 0.90..1.0: 3 Spread Crane Wading Toes `[±0.22, 0.10, +0.16]`!
    let bx: number;
    let by: number;
    let bz: number;
    let bPitch: number;
    if (uLeg < 0.46) {
      const t = uLeg / 0.46;
      bx = side * 0.22;
      by = 2.12 * (1 - t) + 1.16 * t;
      bz = -0.06 - t * 0.18;
      bPitch = 0.20;
    } else if (uLeg < 0.90) {
      const t = (uLeg - 0.46) / 0.44;
      bx = side * 0.22;
      by = 1.16 * (1 - t) + 0.16 * t + (!isLeftStanding ? 0.16 * t : 0);
      bz = -0.24 + t * (isLeftStanding ? 0.16 : 0.34);
      bPitch = -0.18;
    } else {
      const toeSpread = ((localIdx % 3) - 1) * 0.08;
      bx = side * 0.22 + toeSpread;
      by = isLeftStanding ? 0.10 : 0.28;
      bz = (isLeftStanding ? 0.08 : 0.24) + (localIdx % 2) * 0.12;
      bPitch = Math.PI * 0.46;
    }

    let mx = 0;
    let my = 0;
    let mz = 0;
    let mPitch = 0;
    const isHipOrKneeJoint = localIdx < 16 || (Math.abs(uLeg - 0.50) < 0.04);
    const isBambooNodeRing = !isHipOrKneeJoint && localIdx % 22 < 2;
    const isToe = uLeg > 0.92;

    if (isLeftStanding) {
      // Straight poised single bamboo-greave leg (`y = 0.08 .. 4.02m`), anchored flush into left hip girdle!
      const tHipBlend = Math.max(0, 1 - uLeg * 5.0);
      mx = (-0.16 * tHipBlend + -0.10 * (1 - tHipBlend)) + (isToe ? ((localIdx % 3) - 1) * 0.07 : Math.cos(localIdx * 1.7) * 0.03);
      my = Math.max(0.08, 4.02 - uLeg * 3.94);
      mz = isToe ? 0.14 : 0.02 + Math.sin(localIdx * 1.7) * 0.03;
      mPitch = isToe ? Math.PI * 0.48 : 0;
    } else {
      // Raised `金鸡独立` right leg (`minRightFootY = 2.08m`), anchored flush into right hip girdle!
      if (uLeg < 0.52) {
        const t = uLeg / 0.52; // sealed right hip `[+0.16, 4.02, 0.04]` -> raised knee `[+0.36, 3.18, +0.66]`
        mx = 0.16 + t * 0.20 + Math.cos(localIdx) * 0.025;
        my = 4.02 - t * 0.84;
        mz = 0.04 + t * 0.62;
        mPitch = -0.66;
      } else {
        const t = (uLeg - 0.52) / 0.48; // raised knee -> suspended crane slipper `[+0.24, 2.08, +0.38]`
        mx = 0.36 - t * 0.12 + (isToe ? ((localIdx % 3) - 1) * 0.06 : 0);
        my = 3.18 - t * 1.10; // bottoms cleanly at y = 2.08m!
        mz = 0.66 - t * 0.28 + (isToe ? 0.10 : 0);
        mPitch = isToe ? 0.88 : 0.30;
      }
    }

    return {
      name: isLeftStanding ? `CraneStandingLeftLeg_${i}` : `CraneStandingRightLeg_${i}`,
      isExteriorArmor: !isHipOrKneeJoint,
      geoKind: isHipOrKneeJoint || isBambooNodeRing
        ? 'planetaryGear'
        : isToe
          ? 'clawToeSegment'
          : uLeg < 0.48
            ? 'armorPlateTapered'
            : 'armorPlateShin',
      matKey: isHipOrKneeJoint
        ? 'hydraulicBrass'
        : isBambooNodeRing
          ? 'hydraulicBrass'
          : localIdx % 4 === 0
            ? 'darkGunmetal'
            : 'ivoryWhiteClearcoat',
      baseScale: isHipOrKneeJoint
        ? [0.46, 0.46, 0.46]
        : isBambooNodeRing
          ? [0.40, 0.26, 0.40]
          : isToe
            ? [0.28, 0.26, 0.38]
            : [0.34, 0.50, 0.36],
      truckPos: [bx, by, bz],
      truckRot: isHipOrKneeJoint || isBambooNodeRing ? [Math.PI * 0.5, 0, 0] : [bPitch, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: isHipOrKneeJoint
        ? [0, Math.PI * 0.5, 0]
        : isBambooNodeRing
          ? [Math.PI * 0.5 + mPitch, 0, 0]
          : [mPitch, side * 0.12, 0],
      window: [0.12, 0.84],
      hingeArc: [side * 0.16, 0.22, 0.14],
      beastAnim: { gait, role: 'leg', side, limbIndex: isLeftStanding ? 0 : 1, segU: uLeg, pivot: [side * 0.22, 2.12, -0.06] },
      // Bind to 'torso' so WASD bipedal walk preserves the iconic `金鸡独立` crane poise!
      limbBinding: 'torso',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `修长鹤喙·悬空御风飞剑` (`CraneFlyingSword_` orbiting 360° + Dorsal Jade Sword-Halo!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isMainFlyingSword = i < 96;
    if (isMainFlyingSword) {
      // Preserves exact linear `mechaPos[2] = 0.12 .. 1.78` so `arthropodAvianMarineProfiles.ts` orbits all 96 parts as ONE razor-sleek 1.66m Immortal Jian!
      const uSword = i / 95;
      const isPommelGrip = uSword <= 0.18;
      const isHiltGuard = uSword > 0.18 && uSword < 0.27;
      const isSwordAnchor = i === 64;
      const guardFlare = isHiltGuard ? side * (0.08 + ((i % 4) / 3) * 0.18) : 0;
      const bladeTaper = uSword >= 0.27 ? 1.0 - ((uSword - 0.27) / 0.73) * 0.36 : 0.85;
      return {
        name: `CraneFlyingSword_${i}`,
        isExteriorArmor: true,
        geoKind: isSwordAnchor
          ? 'energonBlade'
          : isHiltGuard
            ? 'cybertronianEarFin'
            : isPommelGrip
              ? 'hydraulicInnerRod'
              : 'pointedKneeSpire',
        matKey: isHiltGuard || isPommelGrip
          ? 'hydraulicBrass'
          : i % 2 === 0
            ? 'opticCyan'
            : 'ivoryWhiteClearcoat',
        baseScale: isSwordAnchor
          ? [0.34, 0.86, 0.28]
          : isHiltGuard
            ? [0.42, 0.34, 0.32]
            : isPommelGrip
              ? [0.24, 0.36, 0.24]
              : [Math.max(0.22, 0.28 * bladeTaper), 0.56, Math.max(0.22, 0.26 * bladeTaper)],
        truckPos: [0, 3.64 - uSword * 0.14, 1.42 + uSword * 0.98], // long graceful javelin crane beak!
        truckRot: [Math.PI * 0.48, 0, 0],
        mechaPos: [1.58 + guardFlare, 3.72, 0.12 + uSword * 1.66],
        mechaRot: [0, 0, -Math.PI * 0.47],
        window: [0.28, 0.94],
        hingeArc: [0.38, 0.32, 0.28],
        spinRole: isSwordAnchor ? 'sword_blade' : undefined,
        beastAnim: { gait, role: 'jaw', side, limbIndex: 0, segU: uSword, pivot: [0, 3.64, 1.40] },
        limbBinding: 'torso',
      };
    }

    // Remaining 264 parts: Beast aerodynamic feathered breast/back ovoid shell -> Mecha Dorsal Celestial Qi-Talisman Halo behind shoulders (`z = -0.38m`)!
    const subIdx = i - 96; // 0..263
    const uSub = subIdx / 263;
    const haloAng = ((subIdx % 24) / 24) * Math.PI * 2;
    const isCannonAnchor = i === 100;

    // Aerodynamic ovoid crane torso shell (`z = -0.68..+0.78m, y = 2.02..2.58m`)!
    const bodyAng = ((subIdx % 12) / 11) * Math.PI * 2;
    const bodyEnv = Math.sin(uSub * Math.PI);
    const craneBodyX = Math.sin(bodyAng) * (0.14 + bodyEnv * 0.24);
    const craneBodyY = 2.28 + Math.cos(bodyAng) * (0.12 + bodyEnv * 0.20);
    const craneBodyZ = -0.68 + uSub * 1.46;

    return {
      name: `CraneSwordTalisman_${i}`,
      isExteriorArmor: true,
      geoKind: isCannonAnchor ? 'ionCannonBarrel' : subIdx % 3 === 0 ? 'armorPlateTapered' : 'armorWingFin',
      matKey: subIdx % 5 === 0 ? 'opticCyan' : subIdx % 3 === 0 ? 'hydraulicBrass' : 'ivoryWhiteClearcoat',
      baseScale: isCannonAnchor ? [0.42, 0.42, 0.58] : [0.36, 0.30, 0.50],
      truckPos: [craneBodyX, craneBodyY, craneBodyZ],
      truckRot: [-Math.PI * 0.5 + Math.cos(bodyAng) * 0.45, Math.sin(bodyAng) * 0.35, 0],
      mechaPos: isCannonAnchor
        ? [0.68, 4.78, 0.86]
        : [
            Math.cos(haloAng) * 0.96,
            4.76 + Math.sin(haloAng) * 0.96,
            -0.40 - (subIdx % 3) * 0.04,
          ],
      mechaRot: isCannonAnchor ? [0, 0, 0] : [0, 0, haloAng - Math.PI * 0.5],
      window: [0.24, 0.90],
      hingeArc: [side * 0.24, 0.24, -0.18],
      spinRole: isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: uSub, pivot: [0, 2.28, 0.05] },
      limbBinding: isCannonAnchor ? 'forearm_r' : 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): `洁白宽翼·白金飘逸水袖`
  // Beast: Multi-row snow-white broad wings with ink-black trailing primaries (`span 5.8m`)!
  // Mecha: Sealed Gilded-Lotus Shoulder Pauldrons (`x = ±0.32m, y = 4.96m` — ZERO gap from torso!) + Flowing Platinum-Ink Wuxia Water-Sleeves!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;

    // Beast: Cambered avian wing with 4 overlapping feather rows (white coverts + ink-black trailing flight primaries!)
    const wingSpanIdx = idx % 48;
    const wingRow = Math.floor(idx / 48); // 0..4 (row 3 & 4 = ink-black trailing primaries!)
    const uWing = wingSpanIdx / 47;
    const bx = side * (0.30 + uWing * 2.58);
    const by = 2.34 + Math.sin(uWing * Math.PI * 0.82) * 0.34 - wingRow * 0.03;
    const bz = 0.28 - uWing * 0.92 - wingRow * (0.28 * (1 - uWing * 0.45));

    // Mecha: Seamless Shoulder Socket (`[±0.30, 4.96, 0.04]`, overlapping torso `±0.42`!) -> Upper Arm -> Sword-Mudra Wrist -> Billowing Wuxia Water-Sleeve!
    const isLotusShoulderSocket = idx < 20; // `y = 4.92..5.02 > 4.7` so live dynamics keeps shoulder rock-solid!
    const wristX = side > 0 ? 0.74 : -0.88;
    const wristY = side > 0 ? 4.74 : 4.52;
    const wristZ = side > 0 ? 0.64 : -0.10;

    const isDrapingRibbon = u > 0.36;
    const uDrop = isDrapingRibbon ? (u - 0.36) / 0.64 : 0;
    const tArm = Math.max(0, (u - 0.08) / 0.28);
    const ribbonFan = ((idx % 4) - 1.5) * 0.07 * uDrop;

    const mx = isLotusShoulderSocket
      ? side * (0.28 + (idx % 3) * 0.05)
      : !isDrapingRibbon
        ? side * 0.32 + tArm * (wristX - side * 0.32)
        : wristX + side * (0.12 + uDrop * 0.56) + ribbonFan;
    const my = isLotusShoulderSocket
      ? 4.96 + ((idx % 3) - 1) * 0.04
      : !isDrapingRibbon
        ? 4.96 + tArm * (wristY - 4.96)
        : wristY - uDrop * 2.32;
    const mz = isLotusShoulderSocket
      ? 0.04 + ((idx % 2) - 0.5) * 0.06
      : !isDrapingRibbon
        ? 0.04 + tArm * (wristZ - 0.04)
        : wristZ - uDrop * 0.52 + ribbonFan * 0.8;

    return {
      name: `CraneWaterSleeve_${i}`,
      isExteriorArmor: !isLotusShoulderSocket || idx % 2 === 0,
      geoKind: isLotusShoulderSocket
        ? idx < 8
          ? 'planetaryGear'
          : 'armorPlatePauldron'
        : uDrop > 0.58 || wingRow >= 3
          ? 'armorWingFin'
          : 'armorPlateFender',
      matKey: isLotusShoulderSocket
        ? idx % 2 === 0
          ? 'hydraulicBrass'
          : 'ivoryWhiteClearcoat'
        : uDrop > 0.68 || wingRow >= 4
          ? 'carbonStealth' // iconic ink-black secondary crane feathers & sleeve hem!
          : idx % 5 === 0
            ? 'hydraulicBrass'
            : 'ivoryWhiteClearcoat',
      baseScale: isLotusShoulderSocket ? [0.48, 0.44, 0.48] : [0.48, 0.42, 0.54],
      truckPos: [bx, by, bz],
      truckRot: [-0.06, side * -0.24, side * 0.06],
      mechaPos: [mx, my, mz],
      mechaRot: isLotusShoulderSocket ? [0, side * Math.PI * 0.5, 0] : [0.18, side * 0.28, side * -0.26],
      window: [0.20, 0.88],
      hingeArc: [side * 0.32, 0.24, 0.18],
      beastAnim: {
        gait,
        role: 'wing',
        side,
        limbIndex: 0,
        segU: uWing,
        pivot: [side * 0.30, 2.34, 0.16],
      },
      limbBinding: isDrapingRibbon ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 1 (`windshield_matrix`, 360): `S形鹤颈·纤细束腰内构`
  // Graceful S-curved crane neck -> Sculpted Wuxia Daoist Robe Collar, Chest, Jade-Belted Waist & Sealed Pelvis Girdle (`y = 3.92..5.14m`)!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179; // 0 = pelvis girdle (`y = 3.92m`) -> 1 = high immortal collar (`y = 5.14m`)!

    // Smooth S-curve crane neck (`y = 2.34 -> 3.68m, z = 0.68 -> 1.32m`) with ink-black throat stripe!
    const neckZ = 0.68 + u * 0.56 + Math.sin(u * Math.PI * 1.65) * 0.28;
    const neckY = 2.34 + u * 1.34;
    const isInkThroat = u > 0.28 && u < 0.78 && idx % 3 === 0;

    // Hourglass Immortal Torso: wide enough at hips (`±0.26m`) and shoulders (`±0.38m`) to seal legs & arms with ZERO air gap, cinched at waist (`±0.16m`)!
    const waistCinch = u < 0.35
      ? 0.26 - (u / 0.35) * 0.10 // pelvis girdle `0.26 -> waist 0.16`
      : 0.16 + ((u - 0.35) / 0.65) * 0.22; // waist `0.16 -> shoulder collar 0.38`
    const ringAng = ((idx % 6) / 6) * Math.PI;
    const mx = side * Math.sin(ringAng) * waistCinch;
    const mz = Math.cos(ringAng) * (waistCinch * 0.78) + 0.04;
    const my = 3.92 + u * 1.22;

    return {
      name: `CraneImmortalTorso_${i}`,
      isExteriorArmor: idx > 2,
      geoKind: idx === 0 ? 'matrixCoreCrystal' : idx <= 2 ? 'matrixTurbineRing' : 'armorPlateTapered',
      matKey:
        idx === 0
          ? 'opticCyan'
          : Math.abs(u - 0.32) < 0.06
            ? 'hydraulicBrass' // gilded jade-brass immortal waist belt!
            : isInkThroat
              ? 'carbonStealth' // authentic Red-Crowned Crane black neck plumage!
              : 'ivoryWhiteClearcoat',
      baseScale: [0.44, 0.44, 0.44],
      truckPos: [side * (0.10 * (1 - u * 0.25)), neckY, neckZ],
      truckRot: [-0.32, side * Math.PI * 0.35, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.04, side * (Math.PI * 0.5 - ringAng * 0.5), 0],
      window: [0.18, 0.86],
      hingeArc: [side * 0.16, 0.22, 0.14],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 4 ? 'matrix_ring_inner' : undefined,
      beastAnim: { gait, role: 'neck', side, limbIndex: Math.floor(u * 5), segU: u, pivot: [0, 2.34, 0.68] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `墨黑次羽·燕尾流苏裙甲`
  // Beast: Lush ink-black & snow-white arched crane bustle tail plumes (`z = -0.58..-1.68m`)!
  // Mecha: Wrap-around Wuxia Swallowtail Tassel Skirt draping smoothly from the `y = 4.10m` waist belt over both hip sockets!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const panel = idx % 3; // front apron, side hip guard, rear swallowtail coattail
    const u = Math.floor(idx / 3) / 69;

    const skirtX =
      panel === 0
        ? side * (0.08 + u * 0.14)
        : panel === 1
          ? side * (0.24 + u * 0.26)
          : side * (0.14 + u * 0.38);
    const skirtZ =
      panel === 0
        ? 0.20 + u * 0.12
        : panel === 1
          ? 0.02 - u * 0.10
          : -0.18 - u * 0.42;
    const skirtY = 4.10 - u * (panel === 0 ? 0.92 : panel === 1 ? 1.18 : 1.64);

    return {
      name: `CraneInkTasselSkirt_${i}`,
      isExteriorArmor: true,
      geoKind: u > 0.42 ? 'armorWingFin' : 'armorPlateTapered',
      matKey:
        u > 0.52
          ? 'carbonStealth'
          : idx % 5 === 0
            ? 'hydraulicBrass'
            : 'ivoryWhiteClearcoat',
      baseScale: [0.44, 0.44, 0.50],
      truckPos: [side * (0.14 + u * 0.36), 2.26 + Math.sin(u * Math.PI * 0.6) * 0.14 - u * 0.32, -0.56 - u * 1.06],
      truckRot: [0.22, side * 0.16, 0],
      mechaPos: [skirtX, skirtY, skirtZ],
      mechaRot: [panel === 0 ? -0.14 : 0.20, panel === 1 ? side * Math.PI * 0.5 : side * -0.16, side * -0.10],
      window: [0.18, 0.86],
      hingeArc: [side * 0.18, 0.16, -0.16],
      beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, 2.24, -0.56] },
      limbBinding: 'torso',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): `朱砂丹顶·剑仙赤玉高冠`
  // Red-Crowned Crane cinnabar crest -> Sculpted Porcelain Immortal Faceplate, Sealed Neck Stem & Cinnabar-Ruby Topknot Hairpin Crown!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isNeckStem = idx < 16; // Seals neck from `y = 5.08` to helmet `y = 5.26`!
    const isOptic = idx >= 16 && idx < 30;
    const isRubyCrown = idx >= 72;
    const uCrown = isRubyCrown ? (idx - 72) / 67 : 0;
    const isGoldHairpin = isRubyCrown && idx >= 126;

    return {
      name: isRubyCrown ? `CraneCinnabarCrown_${i}` : `CraneImmortalHelm_${i}`,
      isExteriorArmor: !isOptic && !isNeckStem,
      geoKind: isNeckStem
        ? 'planetaryGear'
        : isOptic
          ? 'opticVisorStrip'
          : isGoldHairpin
            ? 'pointedKneeSpire'
            : isRubyCrown
              ? uCrown > 0.62
                ? 'matrixCoreCrystal'
                : 'helmetCrest'
              : 'helmetDome',
      matKey: isNeckStem || isGoldHairpin
        ? 'hydraulicBrass'
        : isOptic
          ? 'opticCyan'
          : isRubyCrown
            ? idx % 3 === 0
              ? 'crimsonOptic'
              : 'crimsonClearcoat'
            : 'ivoryWhiteClearcoat',
      baseScale: isGoldHairpin ? [0.24, 0.62, 0.24] : isRubyCrown ? [0.40, 0.54, 0.42] : [0.44, 0.46, 0.46],
      truckPos: [
        side * (isRubyCrown ? 0.08 : 0.11),
        3.68 + (isRubyCrown ? 0.14 : 0),
        1.28 + (isOptic ? 0.10 : 0),
      ],
      truckRot: [isGoldHairpin ? 0 : 0, 0, isGoldHairpin ? Math.PI * 0.5 : 0],
      mechaPos: isNeckStem
        ? [side * 0.08, 5.10 + (idx % 3) * 0.06, 0.06]
        : isGoldHairpin
          ? [side * (0.12 + ((idx - 126) / 13) * 0.34), 5.62, 0.04]
          : isRubyCrown
            ? [side * (0.07 * (1 - uCrown * 0.5)), 5.46 + uCrown * 0.42, 0.04]
            : [side * 0.13, 5.26 + ((idx % 3) - 1) * 0.05, 0.10 + (isOptic ? 0.16 : 0)],
      mechaRot: isGoldHairpin ? [0, 0, side * Math.PI * 0.5] : [0, 0, 0],
      window: [0.58, 0.96],
      hingeArc: [side * 0.1, 0.24, 0.1],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: uCrown, pivot: [0, 3.68, 1.28] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 8. 🐋 深海巨鲸 (`b_whale`) — 穹顶巨颌重盾·潜水钟探照圆盔与双臂深水重锤泰坦
// ============================================================================
function buildWhale2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'cetacean_swim';
  const whaleY = 1.95;

  // GROUP 1 (`windshield_matrix`, 360): 巨鲸上下颌·穹顶重胸肩盾
  // Streamlined 3D arched blue-whale rostrum & baleen jaw -> Ultra-wide Hulkbuster dome chest & shoulder ram-shields (`spanX ~ 3.96m > 3.5m`)!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const isShoulderDome = u > 0.45;
    const isLowerJaw = idx % 2 === 1;

    // Beast: Streamlined U-arched rostrum & cavernous lower rorqual jaw (`z = +0.55..+3.42m`)
    const jawWidth = Math.sin(Math.pow(1 - u, 0.72) * Math.PI * 0.5) * 1.18 + 0.18;
    const archAng = ((idx % 7) / 6) * Math.PI * 0.5;
    const bx = side * Math.sin(archAng + 0.2) * jawWidth;
    const by = whaleY + (isLowerJaw ? -0.18 - Math.cos(archAng) * 0.36 * (1 - u * 0.45) : 0.14 + Math.cos(archAng) * 0.42 * (1 - u * 0.50));
    const bz = 0.55 + u * 2.86;

    // Mecha: Super-wide Hulkbuster dome chest & curved shoulder ram-shields (`x = ±0.24..±1.98m`, `spanX = 3.96m`)!
    const domeU = isShoulderDome ? (u - 0.45) / 0.55 : u / 0.45;
    const mx = isShoulderDome
      ? side * (1.06 + domeU * 0.92)
      : side * (0.24 + domeU * 0.80);
    const my = isShoulderDome
      ? 4.16 + Math.sin(domeU * Math.PI) * 1.02
      : 3.36 + domeU * 1.50;
    const mz = isShoulderDome
      ? 0.24 + Math.cos(((idx % 5) - 2) * 0.45) * 0.22
      : 0.64 + Math.sin(domeU * Math.PI) * 0.30;

    return {
      name: `WhaleJawDomeShield_${side < 0 ? 'L' : 'R'}_${i}`,
      isExteriorArmor: true,
      geoKind:
        idx === 0
          ? 'matrixCoreCrystal'
          : isShoulderDome
            ? 'armorPlatePauldron'
            : 'armorPlateWide',
      matKey:
        idx === 0
          ? 'opticCyan'
          : idx % 4 === 0
            ? 'hydraulicBrass'
            : idx % 2 === 0
              ? 'oceanicCobalt'
              : 'darkGunmetal',
      baseScale: [0.72, 0.64, 0.68],
      truckPos: [bx, by, bz],
      truckRot: [isLowerJaw ? 0.10 : -0.08, side * 0.20, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.12, side * -0.28, side * 0.18],
      window: [0.18, 0.86],
      hingeArc: [side * 0.34, 0.24, 0.22],
      beastAnim: { gait, role: !isLowerJaw ? 'head' : 'jaw', side, limbIndex: 0, segU: u, pivot: [0, whaleY, 1.1] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 宽大胸鳍·双臂水压重锤
  // Swept hydrofoil pectoral flippers -> Sealed Hulkbuster shoulder/elbow ball-servos & Twin Hydraulic Depth-Charge Warhammers!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const isShoulderOrElbowBall = idx < 22 || (idx >= 116 && idx < 134);
    const isWarhammerHead = u > 0.56;

    // Beast: Swept tapered 3.3m cetacean pectoral hydrofoil flippers (`x = ±1.02..±3.36m`) with scalloped leading-edge tubercles!
    const chordW = (1 - u * 0.68) * 0.38;
    const bx = side * (1.02 + u * 2.34);
    const by = whaleY - 0.34 - u * 0.42;
    const bz = 0.52 - Math.pow(u, 1.2) * 1.08 + ((idx % 3) - 1) * chordW;

    // Mecha: Sealed shoulder ball `[±1.48, 4.44, 0.12]` -> Massive Titan Arm -> Twin cylindrical Depth-Charge Warhammers (`z = +0.66..+1.78m`)!
    const ringAng = (idx % 8) * ((Math.PI * 2) / 8);
    const mx = isWarhammerHead
      ? side * 1.90 + Math.cos(ringAng) * 0.34
      : side * (1.48 + (u / 0.56) * 0.42) + Math.cos(ringAng) * 0.16;
    const my = isWarhammerHead
      ? 2.86 + Math.sin(ringAng) * 0.34
      : 4.44 - (u / 0.56) * 1.48;
    const mz = isWarhammerHead
      ? 0.66 + ((u - 0.56) / 0.44) * 1.12
      : 0.10 + (u / 0.56) * 0.54 + Math.sin(ringAng) * 0.14;
    const isSwordAnchor = side === 1 && idx === 200;

    return {
      name: isWarhammerHead ? `WhaleDepthWarhammer_${i}` : `WhaleTitanArm_${i}`,
      isExteriorArmor: true,
      geoKind: isSwordAnchor
        ? 'energonBlade'
        : isShoulderOrElbowBall
          ? 'planetaryGear'
          : isWarhammerHead
            ? idx % 3 === 0
              ? 'airCleanerCanister'
              : 'matrixTurbineRing'
            : 'armorPlatePauldron',
      matKey: isShoulderOrElbowBall
        ? 'hydraulicBrass'
        : isWarhammerHead
          ? idx % 4 === 0
            ? 'opticCyan'
            : idx % 2 === 0
              ? 'hydraulicBrass'
              : 'darkGunmetal'
          : idx % 2 === 0
            ? 'oceanicCobalt'
            : 'brushedTitanium',
      baseScale: isSwordAnchor
        ? [0.68, 0.88, 0.68]
        : isShoulderOrElbowBall
          ? [0.58, 0.58, 0.58]
          : isWarhammerHead
            ? [0.70, 0.70, 0.76]
            : [0.66, 0.62, 0.66],
      truckPos: [bx, by, bz],
      truckRot: [0.12, side * 0.36, side * -0.20],
      mechaPos: [mx, my, mz],
      mechaRot: [isWarhammerHead ? Math.PI * 0.5 : -0.38, 0, 0],
      window: [0.22, 0.88],
      hingeArc: [side * 0.32, 0.24, 0.2],
      spinRole: isSwordAnchor ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'flipper', side, limbIndex: 0, segU: u, pivot: [side * 1.0, whaleY - 0.35, 0.45] },
      limbBinding: isWarhammerHead ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 水平尾鳍·小腿潜航推进舵
  // Cylindrical tapered caudal peduncle + swept crescent 6.4m horizontal flukes -> Dreadnought Legs with sealed hip/knee servos & Outer-Calf Dive-Planes!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;
    const isDiveFluke = idx < 90;
    const isHipOrKneeBall = !isDiveFluke && (idx < 108 || (idx >= 182 && idx < 198));
    const isBoot = u > 0.82;

    // Beast: Elliptical tapered tail stock (`z = +0.30..-3.18m`) + swept crescent horizontal flukes (`x = ±0.22..±3.20m, z = -3.10..-3.98m`)!
    const uFluke = isDiveFluke ? idx / 89 : (idx - 90) / 199;
    const peduncleR = 0.82 * (1 - uFluke * 0.74) + 0.10;
    const cylA = ((idx % 8) / 7) * Math.PI;
    const bx = isDiveFluke
      ? side * (0.20 + uFluke * 3.00)
      : side * Math.sin(cylA) * peduncleR;
    const by = isDiveFluke
      ? whaleY + 0.06 - uFluke * 0.08
      : whaleY + Math.cos(cylA) * (peduncleR * 0.88);
    const bz = isDiveFluke
      ? -3.08 - Math.pow(uFluke, 1.25) * 0.88 + ((idx % 3) - 1) * (0.26 * (1 - uFluke * 0.6))
      : 0.30 - uFluke * 3.42;

    // Mecha: Colossal dreadnought legs (`x = ±0.98`) with sealed hip/knee balls & outer-calf submarine dive-planes (`x = ±1.40..±2.14`)!
    const legU = (idx - 90) / 199;
    const legA = (idx % 6) * ((Math.PI * 2) / 6);
    const mx = isDiveFluke
      ? side * (1.40 + uFluke * 0.74)
      : side * (0.96 + Math.cos(legA) * 0.18);
    const my = isDiveFluke
      ? 1.16 + (idx % 3) * 0.22
      : isBoot
        ? 0.16 + (1 - u) * 0.62
        : 2.86 - legU * 2.58;
    const mz = isDiveFluke
      ? -0.14 - uFluke * 0.38
      : isBoot
        ? 0.18 + ((idx % 3) - 1) * 0.24
        : 0.04 + Math.sin(legA) * 0.18;

    return {
      name: isDiveFluke ? `WhaleFlukeDivePlane_${i}` : `WhaleDreadnoughtLeg_${i}`,
      isExteriorArmor: true,
      geoKind: isDiveFluke
        ? 'armorWingFin'
        : isHipOrKneeBall
          ? 'planetaryGear'
          : isBoot
            ? 'armorPlateBoot'
            : 'armorPlateShin',
      matKey: isDiveFluke
        ? idx % 3 === 0
          ? 'hydraulicBrass'
          : 'oceanicCobalt'
        : isHipOrKneeBall
          ? 'hydraulicBrass'
          : idx % 3 === 0
            ? 'oceanicCobalt'
            : 'darkGunmetal',
      baseScale: isDiveFluke ? [0.66, 0.38, 0.76] : isHipOrKneeBall ? [0.58, 0.58, 0.58] : [0.72, 0.64, 0.72],
      truckPos: [bx, by, bz],
      truckRot: [0, isDiveFluke ? side * 0.28 : 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0, isDiveFluke ? side * -0.22 : 0, 0],
      window: [0.16, 0.84],
      hingeArc: [side * 0.28, -0.2, 0.18],
      beastAnim: { gait, role: isDiveFluke ? 'fluke' : 'tail', side, limbIndex: 0, segU: isDiveFluke ? 0.85 + uFluke * 0.15 : uFluke * 0.85, pivot: [0, whaleY, -1.25] },
      limbBinding: isDiveFluke || legU > 0.46 ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 腹褶沟槽·深海水冷腹甲
  // Curved bioluminescent rorqual ventral throat pleats + blowhole spout -> Solid 360° Hulkbuster Water-Cooled Abdomen, Brass Waist Ring & Dreadnought Armored Pelvis Bridge (`y = 2.38..3.64m`)!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209;
    const isSpout = idx < 24;
    const isWaistTurretRing = !isSpout && idx < 48;
    const isPelvisBridge = idx >= 48 && idx < 114;
    const isCoolingRib = !isSpout && !isWaistTurretRing && idx % 6 === 0;

    const pleatAng = ((idx % 9) / 8) * Math.PI * 0.48;
    const pouchR = 0.92 * Math.sin(Math.PI * (0.15 + u * 0.70)) + 0.24;

    // 3D volumetric distribution across pelvis bridge (`y = 2.38..2.94m, x = -1.14..+1.14m`) and water-cooled core abdomen (`y = 2.86..3.64m`)!
    let mx: number;
    let my: number;
    let mz: number;
    let mrx = 0;
    let mry = 0;
    if (isWaistTurretRing) {
      const wAng = ((idx - 24) / 24) * Math.PI * 2;
      mx = Math.cos(wAng) * 0.78;
      my = 2.92;
      mz = Math.sin(wAng) * 0.56 + 0.08;
    } else if (isPelvisBridge) {
      const pIdx = idx - 48; // 0..65
      const col = pIdx % 6; // 0..5 across width from center codpiece (`0.12`) to hip sockets (`1.12`)
      const row = Math.floor(pIdx / 6) / 10; // 0..1 vertically (`2.38 -> 2.94`)
      mx = side * (0.12 + (col / 5) * 1.00);
      my = 2.38 + row * 0.56;
      mz = 0.36 - Math.abs(col - 1.5) * 0.09 + ((pIdx % 2) - 0.5) * 0.24;
      mrx = col <= 1 ? 0.14 : 0;
      mry = side * -0.18;
    } else {
      const aIdx = isSpout ? idx : idx - 114;
      const ringCols = 8;
      const bellyPhi = ((aIdx % ringCols) / (ringCols - 1)) * Math.PI; // Distinct front-to-rear cylinder!
      const tier = Math.floor(aIdx / ringCols) / 12; // Distinct vertical tiers (`2.88 -> 3.64m`)!
      const abHalfW = 0.88 + tier * 0.18;
      mx = side * (0.12 + Math.sin(bellyPhi) * abHalfW);
      my = 2.88 + Math.min(1, tier) * 0.76;
      mz = Math.cos(bellyPhi) * 0.54 + 0.10;
      mry = side * (Math.PI * 0.5 - bellyPhi * 0.5) * 0.45;
    }

    return {
      name: isSpout ? `WhaleBlowholeSpout_${i}` : `WhaleVentralPleat_${i}`,
      isExteriorArmor: !isSpout && !isWaistTurretRing,
      geoKind: isWaistTurretRing
        ? 'planetaryGear'
        : isCoolingRib
          ? 'opticVisorStrip'
          : isPelvisBridge
            ? idx % 2 === 0
              ? 'armorPlatePauldron'
              : 'armorPlateWide'
            : idx % 3 === 0
              ? 'armorPlateWide'
              : 'solidInnerHull',
      matKey: isWaistTurretRing
        ? 'hydraulicBrass'
        : isCoolingRib
          ? 'opticCyan'
          : idx % 4 === 0
            ? 'hydraulicBrass'
            : idx % 2 === 0
              ? 'oceanicCobalt'
              : 'darkGunmetal',
      baseScale: isWaistTurretRing
        ? [0.58, 0.46, 0.58]
        : isCoolingRib
          ? [0.52, 0.42, 0.54]
          : [0.68, 0.58, 0.66],
      truckPos: isSpout
        ? [side * (0.10 + (idx / 24) * 0.14), whaleY + 0.82 + (idx / 24) * 0.62, 0.95]
        : [
            side * Math.sin(pleatAng) * pouchR,
            whaleY - Math.cos(pleatAng) * (pouchR * 0.76),
            2.45 - u * 2.95,
          ],
      truckRot: [isSpout ? 0 : Math.PI * 0.5, 0, side * pleatAng * 0.35],
      mechaPos: [mx, my, mz],
      mechaRot: [mrx, mry, 0],
      window: [0.18, 0.82],
      hingeArc: [side * 0.16, 0.18, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, whaleY, 0.4] },
      limbBinding: 'torso',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 背部喷水孔·过肩深水鱼雷
  // Arched dorsal back ridge & dorsal fin (`z = -1.35m`) -> Over-shoulder twin supercavitating Deep-Sea Torpedo Tubes!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const isDorsalFin = u > 0.72 && u < 0.88 && idx % 3 === 0;
    const isCannonAnchor = idx === 150 && side === -1;
    const backR = 0.86 * (1 - u * 0.42);
    const dorsalA = ((idx % 5) / 4) * Math.PI * 0.42;

    return {
      name: `WhaleOverShoulderTorpedo_${i}`,
      isExteriorArmor: true,
      geoKind: isCannonAnchor
        ? 'ionCannonBarrel'
        : isDorsalFin
          ? 'armorWingFin'
          : u > 0.78
            ? 'smokestackMuzzleTip'
            : 'smokestackPipe',
      matKey:
        u > 0.82
          ? 'energonOrange'
          : idx % 3 === 0
            ? 'hydraulicBrass'
            : 'darkGunmetal',
      baseScale: isCannonAnchor ? [0.68, 0.68, 0.86] : [0.60, 0.52, 0.60],
      truckPos: [
        isDorsalFin ? side * 0.05 : side * Math.sin(dorsalA) * backR,
        whaleY + Math.cos(dorsalA) * (backR * 0.78) + (isDorsalFin ? 0.38 : 0),
        0.92 - u * 2.68,
      ],
      truckRot: [isDorsalFin ? -0.45 : Math.PI * 0.5, 0, 0],
      mechaPos: [
        side * (0.94 + (idx % 2) * 0.24),
        5.04 + (idx % 2) * 0.22,
        -0.68 + u * 1.58,
      ],
      mechaRot: [Math.PI * 0.48, 0, 0],
      window: [0.24, 0.90],
      hingeArc: [side * 0.2, 0.3, 0.18],
      spinRole: isCannonAnchor ? 'cannon_barrel' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, whaleY + 0.62, -0.2] },
      limbBinding: 'torso',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): 声呐隆额·深潜探照圆盔
  // Brass Diving-Bell Dome Helmet + Riveted Neck Flange Ring + Caged Porthole & Sweeping Sonar Searchlight!
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const isSearchlight = idx < 28;
    const isPortholeCage = idx >= 28 && idx < 68;
    const isNeckFlange = idx >= 68 && idx < 96;
    const domePhi = ((idx % 12) / 12) * Math.PI * 2;
    const domeElev = ((Math.floor(idx / 12) % 4) / 3) * Math.PI * 0.45;

    return {
      name: isSearchlight ? `WhaleSonarSearchlight_${i}` : `WhaleDivingBellHelm_${i}`,
      isExteriorArmor: true,
      geoKind: isSearchlight
        ? 'ocularIrisRing'
        : isNeckFlange
          ? 'planetaryGear'
          : isPortholeCage
            ? 'chromeLouverBar'
            : 'helmetDome',
      matKey: isSearchlight
        ? idx < 14
          ? 'opticCyan'
          : 'headlightWarm'
        : isPortholeCage
          ? 'copperActuator'
          : 'hydraulicBrass',
      baseScale: isSearchlight ? [1.05, 0.95, 1.05] : isNeckFlange ? [0.54, 0.42, 0.54] : [0.58, 0.56, 0.58],
      truckPos: [side * 0.28, whaleY + 0.46, 2.22 + (idx % 4) * 0.12],
      truckRot: [0, 0, 0],
      // True spherical brass Diving-Bell dome prominently crowned above chest shields (`y = 4.72..5.44m, z = 0.36..0.88m`)!
      mechaPos: isSearchlight
        ? [side * (0.06 + (idx % 3) * 0.06), 5.06 + ((idx % 3) - 1) * 0.04, 0.86]
        : isNeckFlange
          ? [Math.cos(domePhi) * 0.44, 4.72, 0.36 + Math.sin(domePhi) * 0.44]
          : isPortholeCage
            ? [side * ((idx % 3) * 0.11), 5.06 + (((idx - 28) % 5) - 2) * 0.07, 0.82]
            : [
                Math.cos(domePhi) * Math.cos(domeElev) * 0.44,
                4.94 + Math.sin(domeElev) * 0.48,
                0.38 + Math.sin(domePhi) * Math.cos(domeElev) * 0.44,
              ],
      mechaRot: [0, 0, isPortholeCage && idx % 2 === 0 ? Math.PI * 0.5 : 0],
      window: [0.56, 0.96],
      hingeArc: [side * 0.12, 0.18, 0.14],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: 0.15, pivot: [0, whaleY + 0.48, 2.25] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

export function buildArthropodAvianMarine2480Blueprints(
  id: ArthropodAvianMarineId
): FullForgePartBlueprint[] {
  switch (id) {
    case 'b_scorpion':
      return buildScorpion2480();
    case 'b_centipede':
    case 'b_bat':
    case 'b_owl':
    case 'cyber_falcon':
      return buildRemainingRefined2480(id);
    case 'b_cobra':
      return buildCobra2480();
    case 'b_crane':
      return buildCrane2480();
    case 'b_whale':
      return buildWhale2480();
  }
}
