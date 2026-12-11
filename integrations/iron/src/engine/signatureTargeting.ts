import {SILK_GUIDE} from '../forge/spiderSilkStance';
import {GRIM_GUIDE} from '../forge/grimlockCommandStance';
import {DEV_GUIDE} from '../forge/devastatorHydraulics';
import {SUPERION_GUIDE} from '../forge/superionVectorFlight';
export type SignatureKit = 'bumblebee' | 'grimlock' | 'spider' | 'superion' | 'devastator' | 'optimus' | 'b_chimp' | 'j_triceratops' | 'b_chameleon' | 'b_whale' | 'b_scorpion' | 'cyber_falcon' | 'b_shark' | 'j_stegosaurus' | 'b_rhino' | 'b_crocodile' | 'b_bat' | 'b_elephant' | 'b_wolfdog' | 'b_cheetah' | 'b_kangaroo' | 'b_rabbit' | 'b_stag' | 'b_tiger' | 'b_panda' | 'b_sabertooth' | 'b_lion' | 'b_centipede' | 'b_cobra' | 'b_crane' | 'b_owl' | 'b_peacock' | 'i_dragonfly' | 'i_mantis' | 'i_beetle' | 'i_hornet' | 'i_butterfly' | 'm_mantaray' | 'j_ankylosaurus' | 'j_velociraptor' | 'j_parasaurolophus' | 'j_brachiosaurus' | 'j_spinosaurus' | 'j_dilophosaurus' | 'j_allosaurus' | 'j_pteranodon' | 'skydragon' | 'sh_zhuque' | 'm_octopus' | 'm_crab' | 'm_jellyfish';
export type SignatureSlot = 'R' | 'T';
export type SignatureKind = 'flank' | 'strike' | 'bite' | 'hold' | 'trap' | 'lane' | 'dive' | 'sweep' | 'charge' | 'beam' | 'shield' | 'riposte' | 'rally' | 'quake' | 'ram' | 'horns' | 'chameleonWatch' | 'chameleonTongue' | 'sonar' | 'surge' | 'pincer' | 'venom' | 'scorpionProbe' | 'scorpionPin' | 'rake' | 'crossDive' | 'tagBite' | 'vortexBite' | 'tailSweep' | 'spikeRing' | 'hornBreak' | 'stampede' | 'crocLatch' | 'crocRoll' | 'batHeelHook' | 'batMembraneClose' | 'elephantTrunkRoute' | 'elephantGateBar' | 'k9Scan' | 'k9Volley' | 'cheetahSlalom' | 'cheetahIntercept' | 'rooPop' | 'rooHeel' | 'rabbitHop' | 'rabbitDive' | 'stagTrace' | 'stagPrism' | 'tigerRake' | 'tigerPounce' | 'pandaRedirect' | 'pandaStaff' | 'saberRake' | 'saberShears' | 'lionFlare' | 'lionCorona' | 'centiWhip' | 'centiFold' | 'cobraHood' | 'cobraSplit' | 'craneMark' | 'craneRain' | 'owlListen' | 'owlHush' | 'peacockFan' | 'peacockReturn' | 'dragonflyHover' | 'dragonflyColumns' | 'mantisCross' | 'mantisClose' | 'beetleHorn' | 'beetleRampart' | 'hornetTag' | 'hornetDive' | 'butterflySeed' | 'butterflyBloom' | 'mantaWake' | 'mantaCross' | 'ankyloSweep' | 'ankyloEcho' | 'raptorPlant' | 'raptorRake' | 'parasaurTune' | 'parasaurWave' | 'brachioRange' | 'brachioRail' | 'spinoDivide' | 'spinoTrench' | 'diloPair' | 'diloLink' | 'alloAxe' | 'alloCross' | 'pteraSlipstream' | 'pteraGatedArrow' | 'skyCoil' | 'skyReturn' | 'zhuqueKindle' | 'zhuqueCrown' | 'octPull' | 'octClose' | 'crabCharge' | 'crabSeam' | 'jellyCurrent' | 'jellyCurtain';
export function saberShearLanes(range: number, lead: -1 | 1) {
  const split = range * .53;
  return [{min: 1.1, max: split, x: lead * 1.7}, {min: split, max: range, x: -lead * 2.3}] as const;
}
export const centipedePath = (forward: number) => 2.65 * Math.sin(forward * Math.PI / 6);
export function peacockBank(side: number, forward: number): number | null {
  if (forward < 0 || Math.hypot(side, forward) < .01) return null;
  const angle = Math.atan2(side,forward);
  return angle < -Math.PI / 6 ? -1 : angle > Math.PI / 6 ? 1 : 0;
}
export const BUTTERFLY_PETALS = [[-3.4,5.5],[3.4,5.5],[-3.4,11.5],[3.4,11.5]] as const;
export const HORNET_BOOST_SECONDS=1.95;
export const BEAST_COMBAT_CENTER=1.65;
export function stepInsectBattleFlight(previous:{lift:number;boost:number},kit:'i_dragonfly'|'i_hornet',
    enabled:boolean, dt:number) {
  const elapsed=Math.max(0,Math.min(.1,dt));
  const boost=enabled&&kit==='i_hornet'?Math.max(0,previous.boost-elapsed):0;
  const target=!enabled?0:kit==='i_dragonfly'?3.25:boost>0?6.2:3.0;
  const lambda=target>previous.lift?5.8:3.6;
  return {lift:target+(previous.lift-target)*Math.exp(-lambda*elapsed),boost};
}
export const OCT_PULL_PROGRESS=1.35;
export const OCTOPUS_TENTACLE_WIDTH=.34;
export type OctopusContactPath = { side:-1|1; arm?:number; supportY?:number; points:readonly (readonly [number,number,number])[] };
export const CRAB_SHIELD_CHARGE=18;
export type StegoTailSpan = { a:readonly [number,number,number]; b:readonly [number,number,number] };
export const STEGO_BLADE_CONTACT_PAD=.30;
export type CrabSiegePincer = {side:-1|1; upper:readonly [number,number,number]; lower:readonly [number,number,number]};
export const CRAB_JAW_CONTACT_PAD=.30;
export const PTERA_ARROW_GATES=[[4,9],[13,20]] as const;
export const PTERA_ARROW_SLOPE=-.085;
export const PTERA_ARROW_HEIGHT=.8;
export const SKY_COIL_X=5.2;
export const SKY_COIL_Z=7.8;
export const SKY_COIL_BAND=[.72,1.18] as const;
export const SKY_COIL_OFFSET=7;
export const CRANE_BATTLE_LIFT_M = 3.45;
export function stepCraneBattleLift(previous: number, enabled: boolean, dt: number) {
  const target = enabled ? CRANE_BATTLE_LIFT_M : 0;
  return target + (previous - target) * Math.exp(-4.2 * Math.max(0, Math.min(dt,.1)));
}
export const ALLO_CROSS_SLOPE=.86;
export const ALLO_CROSS_ARM=5.2;
export const DILO_LINK_LIMIT=14;
export const SPINO_TRENCH_START=2;
export const PARASAUR_BANDS = [[4,6.5],[10,13]] as const;
export const RAPTOR_RAKE_SLOPE = .48;
export const RAPTOR_MIN_STEP = 1.15;
export const BRACHIO_MUZZLE_LIFT = 2.45;
export const ANKYLO_ECHO_INNER = 2.2;
export const mantaFinX = (forward: number) => 3.8 - forward * .46;
export const STAG_PRISM_SLOPE = .34;
export const CHEETAH_MAX_DASH = 5;
export const FALCON_CROSS_SLOPE = .68;
type Shape = 'none' | 'cone' | 'line' | 'radius' | 'rear' | 'cross' | 'ring' | 'slalom' | 'fork' | 'landing' | 'shears' | 'segmented' | 'headArc' | 'heightBands' | 'bladeBanks' | 'shieldBanks' | 'finCross';

export interface SignatureRule {
  readonly kind: SignatureKind;
  readonly name: string;
  readonly shape: Shape;
  readonly range: number;
  readonly width: number; // line half-width; not used for cones
  readonly minDot: number;
  readonly maxTargets: number;
  readonly maxHeight: number;
  readonly damage: number;
  readonly holdDuration?: number; // seconds
}

export interface SignatureActor {
  x: number; y: number; z: number; yaw: number; speed: number;
  form: 'robot' | 'vehicle';
  flight?: boolean;
  swim?: boolean;
  transforming?: boolean;
  altitude?: number;
  charge?: number; // normalized 0–1 runtime progress
  flankReady?: boolean;
  followUpReady?: boolean;
  saberLead?: -1 | 1;
  octopusLead?: -1 | 1;
}

/** Same eligibility for the hit, render rig and dedicated contact camera. */
export const canOctopusBattleArticulate = (actor: SignatureActor): boolean =>
  actor.swim === true && !actor.flight && !actor.transforming;

export const canStegoBattleArticulate = (actor:SignatureActor):boolean =>
  !actor.swim && !actor.flight && !actor.transforming && actor.form==='vehicle';
export const canCrabBattleArticulate = (actor:SignatureActor):boolean =>
  actor.swim === true && !actor.flight && !actor.transforming && Number.isFinite(actor.speed) && actor.speed <= .18;

export interface SignatureTarget {
  id: string | number;
  x: number; y: number; z: number;
  yaw?: number;
  alive?: boolean;
}

const rule = (
  kind: SignatureKind, name: string, shape: Shape, range: number, width: number,
  minDot: number, maxTargets: number, maxHeight: number, damage: number, holdDuration?: number,
): SignatureRule => ({ kind, name, shape, range, width, minDot, maxTargets, maxHeight, damage, holdDuration });

const rules: Record<SignatureKit, Record<SignatureSlot, SignatureRule>> = {
  m_octopus: {
    R: rule('octPull','探腕牵引／斜腕渡流','bladeBanks',10,5.4,0,2,3.4,34),
    T: rule('octClose','回腕抱合／斜臂接手','cone',15,0,.48,2,4.5,122),
  },
  m_crab: {
    R: rule('crabCharge','铁螯蓄压','cone',5.3,0,.42,1,3.4,48),
    T: rule('crabSeam','裂渊高压合缝','none',5.6,1.05,0,3,3.2,113),
  },
  m_jellyfish: {
    R: rule('jellyCurrent','腹环读流','none',0,0,0,0,0,0),
    T: rule('jellyCurtain','双帘裁流','none',0,0,0,0,0,0),
  },
  j_pteranodon: {
    R: rule('pteraSlipstream','压翼写风标','none',0,0,0,0,0,0),
    T: rule('pteraGatedArrow','赤霄双门光矢','none',20,1.5,0,2,PTERA_ARROW_HEIGHT,118),
  },
  skydragon: {
    R: rule('skyCoil','金鳞盘云定轨','none',0,0,0,0,0,0),
    T: rule('skyReturn','九霄三弧回鳞','none',17,0,0,3,4.5,107),
  },
  sh_zhuque: {
    R: rule('zhuqueKindle','振翎入拍','none',0,0,0,0,0,0),
    T: rule('zhuqueCrown','回翎过界','none',0,0,0,0,0,0),
  },
  j_spinosaurus: {
    R: rule('spinoDivide','分水戟让潮','bladeBanks',9,3.6,0,2,2.5,45),
    T: rule('spinoTrench','帆刃裂渊直斩','line',15,1.4,0,3,2.4,115),
  },
  j_dilophosaurus: {
    R: rule('diloPair','双冠鞘印','cone',18,0,.53,2,6,0),
    T: rule('diloLink','铁扇蚀链','none',21,1.15,0,5,7.5,105),
  },
  j_allosaurus: {
    R: rule('alloAxe','双斧钉进','cone',8,0,.56,1,3,62),
    T: rule('alloCross','兽胸十字断击','none',14,1.18,0,2,3,120),
  },
  j_velociraptor: {
    R: rule('raptorPlant','镰爪急步留点','none',0,0,0,0,0,0),
    T: rule('raptorRake','反向贴地镰斩','none',12,1.2,0,2,2.4,110),
  },
  j_parasaurolophus: {
    R: rule('parasaurTune','曲冠双频定音','none',0,0,0,0,0,0),
    T: rule('parasaurWave','双圈共鸣落点','none',13,0,.7,2,2.8,116),
  },
  j_brachiosaurus: {
    R: rule('brachioRange','龙颈肩炮测距','line',24,1.8,0,1,6,0),
    T: rule('brachioRail','龙颈锁轴轨道束','none',29,1.25,0,3,9,124),
  },
  i_butterfly: {
    R: rule('butterflySeed', '琉璃翼粉定阵', 'none', 0, 0, 0, 0, 0, 0),
    T: rule('butterflyBloom', '四瓣曼陀罗落辉', 'none', 14, 1.8, 0, 4, 13, 100),
  },
  m_mantaray: {
    R: rule('mantaWake', '空泡水翼留痕', 'none', 0, 0, 0, 0, 0, 0),
    T: rule('mantaCross', '双翼交汇穿流', 'finCross', 17, 1.1, 0, 2, 2.6, 115),
  },
  j_ankylosaurus: {
    R: rule('ankyloSweep', '擦地尾槌埋震', 'rear', 8.5, 0, .64, 1, 3.8, 53),
    T: rule('ankyloEcho', '重壳踏击回震', 'none', 14, 5.4, 0, 4, 2.4, 122),
  },
  b_owl: {
    R: rule('owlListen', '转首辨声', 'headArc', 18, 0, -.707, 1, 12, 0),
    T: rule('owlHush', '静羽掠击', 'headArc', 23, 0, -.707, 1, 16, 128),
  },
  b_peacock: {
    R: rule('peacockFan', '百眼开屏折光', 'none', 0, 0, 0, 0, 0, 0),
    T: rule('peacockReturn', '三瓣回辉', 'none', 19, 0, 0, 3, 5.7, 90),
  },
  i_dragonfly: {
    R: rule('dragonflyHover', '四翼悬停校准', 'none', 0, 0, 0, 0, 0, 0),
    T: rule('dragonflyColumns', '复眼分层截击', 'heightBands', 22, 1.75, 0, 3, 9.5, 101),
  },
  i_mantis: {
    R: rule('mantisCross', '叶影双镰划痕', 'bladeBanks', 8.5, 2.9, 0, 2, 2.8, 28),
    T: rule('mantisClose', '翠刃交锋合镰', 'cone', 12, 0, .43, 2, 3.8, 106),
  },
  i_beetle: {
    R: rule('beetleHorn', '黄金独角顶挑', 'line', 9, 1.25, 0, 1, 3, 64),
    T: rule('beetleRampart', '玄金双鞘震道', 'shieldBanks', 15, 1.35, 0, 2, 3.8, 95),
  },
  i_hornet: {
    R: rule('hornetTag', '蜂刺定向针', 'cone', 26, 0, .71, 1, 14, 24),
    T: rule('hornetDive', '低掠追针', 'cone', 23, 0, .63, 1, 13, 139),
  },
  b_centipede: {
    R: rule('centiWhip', '九节画脊', 'segmented', 12, 1.4, 0, 2, 3.5, 30),
    T: rule('centiFold', '赤甲三节合鞭', 'segmented', 18, 1.65, 0, 3, 4.2, 105),
  },
  b_cobra: {
    R: rule('cobraHood', '展兜架势', 'none', 0, 0, 0, 0, 0, 0),
    T: rule('cobraSplit', '蛇息撞首分流', 'line', 14, 1.55, 0, 1, 4.6, 104),
  },
  b_crane: {
    R: rule('craneMark', '鹤立定剑印', 'cone', 15, 0, .70, 1, 15, 0),
    T: rule('craneRain', '御风落剑', 'none', 18, 3.2, 0, 3, 4.4, 105),
  },
  b_panda: {
    R: rule('pandaRedirect', '借势接竹', 'ring', 8.5, 1.5, 0, 4, 3.4, 18),
    T: rule('pandaStaff', '翻竹回拨', 'cone', 12, 0, .24, 4, 3.8, 96),
  },
  b_sabertooth: {
    R: rule('saberRake', '低伏探牙', 'cone', 7.5, 0, .58, 1, 4, 48),
    T: rule('saberShears', '长短霜牙错斩', 'shears', 15, 1.15, 0, 2, 4.6, 116),
  },
  b_lion: {
    R: rule('lionFlare', '烈鬃引燃', 'cone', 9, 0, .58, 3, 4.2, 30),
    T: rule('lionCorona', '胸狮日冕束', 'line', 23, 2, 0, 6, 6, 112),
  },
  b_rabbit: {
    R: rule('rabbitHop', '长耳侧闪', 'none', 0, 0, 0, 0, 0, 0),
    T: rule('rabbitDive', '月影落点踢', 'landing', 7, 2.8, 0, 3, 3.8, 109),
  },
  b_stag: {
    R: rule('stagTrace', '角冠刻霜', 'fork', 12, 1, 0, 3, 3.5, 17),
    T: rule('stagPrism', '十二角冠极光', 'fork', 20, 1.35, 0, 3, 4.3, 121),
  },
  b_tiger: {
    R: rule('tigerRake', '走步移重', 'none', 0, 0, 0, 0, 0, 0),
    T: rule('tigerPounce', '虎爪借步', 'none', 0, 0, 0, 0, 0, 0),
  },
  b_wolfdog: {
    R: rule('k9Scan', '急停雷达扫描', 'radius', 21, 0, 0, 3, 7, 0),
    T: rule('k9Volley', '犬首校准齐射', 'cone', 24, 0, .26, 3, 8, 76),
  },
  b_cheetah: {
    R: rule('cheetahSlalom', '弹簧折线掠袭', 'slalom', 12, 1.5, 0, 3, 3.6, 42),
    T: rule('cheetahIntercept', '雷影窄道穿截', 'line', 16, 1.4, 0, 1, 3.4, 118),
  },
  b_kangaroo: {
    R: rule('rooPop', '双簧终结', 'none', 0,0,0,0,0,0),
    T: rule('rooHeel','回弹兼容','none',0,0,0,0,0,0),
  },
  b_crocodile: {
    R: rule('crocLatch', '伏地锁颚', 'cone', 9, 0, .65, 1, 4, 35, 5.5),
    T: rule('crocRoll', '锁颚翻滚', 'radius', 11, 0, 0, 1, 4, 134),
  },
  b_bat: {
    R: rule('batHeelHook','掠过倒钩','none',8,0,0,1,6,0),
    T: rule('batMembraneClose','膜腕反推','none',9,0,0,1,6,88),
  },
  b_elephant: {
    R: rule('elephantTrunkRoute','低鼻挂送','none',8,0,0,1,5,0),
    T: rule('elephantGateBar','塔门截线','none',8,0,0,1,5,87),
  },
  b_scorpion: {
    R: rule('scorpionProbe', '弧针触探', 'none', 8, 0, 0, 1, 5, 26),
    T: rule('scorpionPin', '倒弧钉落', 'none', 8, 0, 0, 1, 5, 84),
  },
  cyber_falcon: {
    R: rule('rake', '垂爪掠取', 'none', 7, 0, 0, 2, 12, 58),
    T: rule('crossDive', '双翼分流切', 'none', 10, 0, 0, 2, 12, 78),
  },
  b_shark: {
    R: rule('tagBite', '鲨齿留痕', 'none', 6, 0, 0, 1, 6, 41),
    T: rule('vortexBite', '潜回剪颚', 'none', 8, 0, 0, 1, 6, 106),
  },
  j_stegosaurus: {
    R: rule('tailSweep', '扎步扫尾', 'none', 5.6, 0, 0, 2, 3.1, 67),
    T: rule('spikeRing', '展板双向尾击', 'none', 5.8, 0, 0, 2, 3.2, 105),
  },
  b_rhino: {
    R: rule('hornBreak', '犀角挑翼', 'none', 5.0, 0, 0, 1, 4.0, 0),
    T: rule('stampede', '压角贯进', 'none', 10.0, 0, 0, 2, 4.0, 83),
  },
  optimus: {
    R: rule('shield', '破甲横扫', 'cone', 7.4, 4.6, 1.1, 3, 8, 170),
    T: rule('riposte', '矩阵终结', 'line', 18, 3.1, 0, 5, 8, 245),
  },
  b_chimp: {
    R: rule('rally', '扣环交承', 'none', 0, 0, 0, 0, 0, 0),
    T: rule('quake', '对撑回拳', 'none', 0, 0, 0, 0, 0, 0),
  },
  j_triceratops: {
    R: rule('ram','低鼻拨路','none',0,0,0,0,0,0),
    T: rule('horns','择眉截门','none',0,0,0,0,0,0),
  },
  b_chameleon: {
    R: rule('chameleonWatch','双目窥势','none',8,0,0,1,5,0),
    T: rule('chameleonTongue','弹舌截瞬','none',7,0,0,1,5,78),
  },
  b_whale: {
    R: rule('sonar', '环扫声呐', 'radius', 28, 0, 0, 12, 15, 0),
    T: rule('surge', '回声潮推', 'radius', 28, 0, 0, 12, 15, 53),
  },
  bumblebee: {
    R: rule('flank', '疾驰蓄势', 'none', 0, 0, 0, 0, 0, 0),
    T: rule('strike', '侧袭突刺', 'cone', 16, 0, .72, 1, 6, 96),
  },
  grimlock: {
    R: rule('bite', '霸王啃咬', 'cone', 15, 0, .55, 1, 7, 100),
    T: rule('hold', '巨颚钳制', 'cone', 13, 0, .6, 1, 7, 42, 2.5),
  },
  spider: {
    R: rule('trap', '蛛网束缚', 'line', 9.5, 3.7, 0, 6, 6.8, 24, 6),
    T: rule('lane', '八矛终结', 'line', 9, 4.4, 0, 4, 6.8, 230),
  },
  superion: {
    R: rule('dive', '高空俯冲', 'cone', 16, 0, .72, 2, 20, 115),
    T: rule('sweep', '空中掠击', 'line', 20, 2.8, 0, 4, 40, 67),
  },
  devastator: {
    R: rule('charge', '站定蓄炮', 'none', 0, 0, 0, 0, 0, 0),
    T: rule('beam', '破城直射', 'line', 30, 1.8, 0, 6, 8, 135),
  },
};

export function signatureKitFor(id: string): SignatureKit | null {
  return Object.prototype.hasOwnProperty.call(rules,id) ? id as SignatureKit : null;
}

export const SIGNATURE_ARENA_GUIDE: Record<SignatureKit, string> = {
  b_owl: '夜枭形飞行中减速按 R，转首锁下方或侧后的敌机；T 只掠过同一架，正后盲区打不到。',
  b_peacock: '孔雀形落地按 R 开屏，挡住正面来弹会点亮对应扇瓣；T 只向已点亮的瓣位打回。',
  i_dragonfly: '兽形用 R 读实际飞行物的截线；自己选角、在低来速按 T，只有六足腹篮接触才命中。不自动追踪。',
  m_octopus: '先退出 L 巡游。兽形 R 触腕将敌机拉近至少 1.35 m，再用 T 复触；海皇 R 用斜对腕撑底，向选侧 A/D 移位 0.48–2.80 m，另一腕 T 只接原活目标。两形都不自动转身。',
  m_crab: '帝王蟹留在深海人形。R 扎稳用双钳贴近敌机充压；T 近身两侧夹击，实际削去至少 18 点护盾时才能接中央合钳。',
  m_jellyfish: '深海伞态 R 读取已经在逼近的来弹；提示后可立刻选择 V 换层或 T 用实际前垂丝接触近敌，不会自动躲避或锁敌。神谕态 R 维持前袖与同一机壳连续接触 0.65 秒，再按 T；裁流脱离不会追击。F 调低层、满能 O 两段送升。',
  j_pteranodon: 'L 起滑／落地，W/S 跑道进退、空中换高换速，A/D 压单翼，R 调实际翼面。T 由当前喙／弓口决定，不留下固定风轨。',
  skydragon: '龙态先开飞行，J/G 调高度。武神态可直接演练。W/S 推/退，A/D 转向；R 记录实脊或手钩，T 三段只有实际触壳才命中。F 短息，X 挑流，U 收脊，B/V 错身，Q 换侧；O 需要满格与有效脊线。',
  sh_zhuque: '朱雀两形 L 悬翼，冠轮亮时 R 振翼，回势内 T 以实体翎缘或腕架扫过；Q 换领翎，两边交替。不标记和远距灼伤。',
  j_spinosaurus: '地面两形先 R 张帆定铰，再 T 实体回潮。A/D 或 Q 选择岸；换侧、动身、换浅深轴后重新定铰。',
  j_allosaurus: 'R 把真实口架送到对方壳边，提示本帧贴壳再 T 反剪。若目标离开，不留标记；U 可放开，F 独立碰击。',
  j_dilophosaurus: '双形先 R 亮扇。早拍 T 同侧合扇，后拍 T 反侧切出。不是标记或连线，折扇实体和反侧站足才有判定。',
  j_velociraptor: '地面两形减速后按 R 记线。T 按所选侧用实际镰趾或反腕切入，不追踪；再换侧、抬沉踝或走离就要重记。',
  j_parasaurolophus: '副栉龙双形落足 R 听管；J 开瓣近宽、G 束瓣远窄。等应答灯亮按 T，当前实体冠口向前传播，只有实际到达的第一架受击。',
  j_brachiosaurus: '双形先停稳按 R 定线。兽形 T 用实际颈壳压目标，机形 T 从实轨沿手调原线出手，不锁敌；转向、移位或换高低位要重测。',
  i_butterfly: '蝶形飞到 2.8 m 高、减速按 R 定阵；留在阵眼附近按 T，落辉只打前方四瓣、不会打瓣缝。',
  m_mantaray: '蝠鲼形在水中加速按 R 留痕；沿当前方向游满 3 m 后按 T，水翼交叉，每翼只打第一架。',
  j_ankylosaurus: '低速 R 用实体足面承重蓄压，走快会漏。T 消耗压量，兽槌和机臂真碰到才结算；U 只用实际甲片接住入射。',
  i_mantis: '螳螂形落地减速按 R，左右各划一道；T 只重击仍在前向的划痕目标，挥空不消耗。',
  i_beetle: '甲虫形在地面向前跑到 6 m/s，再按 R 顶住正前一架；T 打左右震道，中央留空。',
  i_hornet: '蜂形先开启飞行，再按 B / 音爆加速升高，7 m 后按 R；等自然下降至少 2 m，保持向前速度再按 T。',
  // Hornet has two separate altitude checks; animation height does not count.
  b_centipede: '蜈蚣形 R 画下 S 形鞭路；留在起点附近按 T，三节各合拢最靠前的一架。',
  b_cobra: '王蛇形减速按 R 展兜，朝一架敌机按 T；命中才向它身后分出两束，正中后排不受分流。',
  b_crane: '鹤形朝落点按 R 定剑印；开启飞行抬高，再按 T 让剑雨落在原点，命中印记内且位于你下方的敌机。',
  b_panda: '兽形单掌扣住竹杆、另一掌承地；人形两手接竹。R 接实后趁杆未脱手，T 以当前实梢翻竹回拨。',
  b_sabertooth: '兽形 R 用探牙确认起手侧；T 近段切同侧，远段切对侧，中线和后方不受击。',
  b_lion: '狮形 R 命中点亮日冕，切回人形再按 T；光束会被第一架有盾的敌机截住。',
  b_rabbit: '兔形 R 侧跃闪开一发红弹才蓄成；T 飞踢正前落点附近，不打高空。',
  b_stag: '鹿形 R 刻出三条霜线并减速；留在原位按 T，三道极光分别截住各自第一架。',
  b_tiger: 'L 地面行进。用 W 建立前向来速，R 实体承点移重，再以当前真实爪梢接 T。',
  b_wolfdog: '犬形减速到 3 m/s 以内按 R 扫描；转向已锁敌机按 T，齐射只命中前向锁定目标。',
  b_cheetah: '豹形前进到 9 m/s 按 R 沿折线擦中敌机；趁惯性未散按 T，窄道只截击前方第一架。',
  b_kangaroo: '首次 R 用实体双脚压底，落稳再按 R 终结（T 兼容）。兽形加验实尾，机形保留另一只承靴。仅实足触靶才命中。',
  b_crocodile: '低鳄用内巷双颚实体碰到低处敌机才握住；T 必须重新碰到同一架并压稳斜对双足。V 可主动松开避险，不免伤。',
  b_bat: '完整膜翼的兽形：R 倒钩接触翼段，T 单侧折膜接触才扣血。两招不依赖标记、声波或重新变形。',
  b_elephant: '地面停稳，A/D 或左右方向选侧。兽形 R 的低鼻挂送换敌机巡行线；人形 T 用本侧真戟截线。两招不需要连用，另一侧和高路仍可绕过。',
  b_scorpion: '仅八足蝎形。R 弧针前探，贴中才锁靶及卸盾；T 弓背后由针尖向下接触，无远距离追击或持续伤害。',
  cyber_falcon: 'J/L 离台后可用两种形态。R 只算实爪；T 两侧依次实翼切，按住 A／左反转先后，擦不到就落空。',
  b_shark: '巨鲨形态 R 由真实上下颚咬中才留痕；T 只追这架，潜回后未咬到就落空。',
  j_stegosaurus: '兽形 R/T 用四枚尾刺扫后方；剑豪用 A/D 选择鞘侧，R 抱鞘找双支点，双手入位且还没收势时 T 以实刀先斜后直。刀路够不到则不命中；飞行、换形中不能使用。',
  b_rhino: '兽形 R 实角碰翼。L 前进达到 6.1 m/s，T 才能用同一实体犀角连贯冲锋；斜后方不计命中。',
  optimus: 'W/S 直接行进；X 三段重斩，F 离子炮，R 双段破甲。命中蓄能，T 消耗 100 释放矩阵终结，车态自动变形。O 与 T 相同；空场可预览完整演出。',
  b_chimp: 'R 真交承，停稳同一侧可按 T 回拳；只有本侧前臂真贴到敌机才命中。',
  j_triceratops: '四足态 R 用低鼻角碰壳才收窄一架的巡圈；先选左/右，再用 T 对应实眉角截门。重卫靠实左盾接弹、实右钻接触。',
  b_chameleon: '兽形先停稳。R 双目读取真实蓄射提示；提示后可以直接按 V 让线或 T 伸舌。T 也能单独使用，真实舌尖碰到近身躯壳才伤害。',
  b_whale: 'R 声呐标记周围敌机，再按 T 击退标记目标；新来的不会中招。',
  bumblebee: '车态 Q 调后翼抓地，要带真实来速才可 R 带刹进弯；人形 R 换领脚，X 前手实碰才回弹，T 以另一手真实碰到才打，不标靶。',
  grimlock: GRIM_GUIDE,
  spider: SILK_GUIDE,
  superion: SUPERION_GUIDE,
  devastator: DEV_GUIDE,
};

export function getSignatureRule(kit: SignatureKit, slot: SignatureSlot): SignatureRule {
  return rules[kit][slot];
}

export function getSignatureGateHint(kit: SignatureKit, slot: SignatureSlot, actor: SignatureActor): string | null {
  switch (kit) {
    case 'm_jellyfish':
      return '水母使用原生腹环和实体前帘，不走通用范围判定';
    case 'm_octopus':
    case 'm_crab':
      return !(kit==='m_octopus'?canOctopusBattleArticulate(actor):canCrabBattleArticulate(actor))
        ? (kit==='m_octopus'?'保持深海环境，退出巡游':'保持深海环境，退出底栖横移')
        : slot==='T'&&!actor.followUpReady?(kit==='m_octopus'?(actor.form==='robot'?'让斜对吸盘压住敌机，并沿已选侧移位':'先用 R 真实拉拢敌机'):(actor.form==='vehicle'?'先用左剪实触开门':'先按 R 钳中充压')):null;
    case 'j_pteranodon':
      return !actor.flight || actor.transforming || actor.form !== (slot === 'R' ? 'vehicle' : 'robot') ||
        (actor.altitude ?? actor.y) < (slot === 'R' ? 2.55 : 2.7) ?
        (slot === 'R' ? '兽形打开飞行，升至 2.55 m' : '保持飞行，切到人形并高于 2.7 m') :
        slot === 'R' && actor.speed < 14 ? '向前加速到 14 m/s 再写风标' :
        slot === 'T' && !actor.followUpReady ? '先在兽形飞行时按 R 写风轨' : null;
    case 'skydragon':
      return !actor.flight || actor.form !== 'vehicle' || actor.transforming || (actor.altitude ?? actor.y) < 2.55 ?
        '打开兽形飞行并升至 2.55 m' : slot === 'T' && !actor.followUpReady ? '先按 R 盘云' : null;
    case 'sh_zhuque':
      return '朱雀需以当前实体翎轴和实时冠拍结算';
    case 'j_spinosaurus':
    case 'j_allosaurus':
      return actor.form !== 'robot' || actor.flight || actor.transforming ? '切到人形并落地' :
        slot === 'T' && !actor.followUpReady ? '先用 R 命中，才有斩击起点' : null;
    case 'j_dilophosaurus':
      return actor.flight || actor.transforming || actor.form !== (slot === 'R' ? 'vehicle' : 'robot') ?
        (slot === 'R' ? '落地并切到兽形，才能展冠' : '落地并切回人形，才能开扇') :
        slot === 'T' && !actor.followUpReady ? '先用兽形 R 连上两架敌机' : null;
    case 'j_velociraptor':
      return actor.form !== 'vehicle' || actor.transforming ? '切换迅猛龙兽形' : actor.flight ? '先落地再回切' :
        slot === 'R' && actor.speed < 7 ? '向前跑到 7 m/s 再按 R' :
        slot === 'T' && !actor.followUpReady ? '先按 R 留点，再向左或右挪一步' : null;
    case 'j_parasaurolophus':
    case 'j_brachiosaurus':
      return actor.form !== 'robot' || actor.transforming || actor.flight ? '切到人形并落地' : actor.speed > 3 ? '降到 3 m/s 内再架稳' :
        slot === 'T' && !actor.followUpReady ? (kit === 'j_brachiosaurus' ? '先用 R 测中一架敌机' : '先用 R 对双圈调音') : null;
    case 'i_butterfly':
      return actor.form !== 'vehicle' ? '切换闪蝶形态' : !actor.flight || (actor.altitude ?? actor.y) < 2.8 ? '开启飞行并升到 2.8 m' :
        slot === 'R' && actor.speed > 9 ? '减速至 9 m/s 以内再定阵' : slot === 'T' && !actor.followUpReady ? '先按 R 定阵' : null;
    case 'm_mantaray':
      return actor.form !== 'vehicle' ? '切换蝠鲼形态' : !actor.swim || actor.flight ? '在深海场景中游动，先退出飞行' :
        actor.speed < (slot === 'R' ? 9 : 7) ? '沿水翼朝向正向加速' : slot === 'T' && !actor.followUpReady ? '先按 R 留下翼痕' : null;
    case 'j_ankylosaurus':
      return actor.form !== 'vehicle' ? '切换甲龙形态' : actor.flight ? '落地后再用尾槌' :
        slot === 'T' && actor.speed > 3 ? '原地减速至 3 m/s 再踏震' :
        slot === 'T' && !actor.followUpReady ? '先按 R 让尾槌打中后方地面敌机' : null;
    case 'b_owl':
      return actor.form !== 'vehicle' ? '切换机械夜枭形态' : !actor.flight ? '先开启飞行' :
        slot === 'R' && actor.speed > 11 ? '减速到 11 m/s 以内再辨声' :
        slot === 'T' && !actor.followUpReady ? '先用 R 锁住一架' : null;
    case 'b_peacock':
      return actor.form !== 'vehicle' ? '切换琉璃孔雀形态' : actor.flight ? '落地后再开屏' :
        slot === 'T' && !actor.followUpReady ? '先开屏，把正面来弹折进扇瓣' : null;
    case 'i_dragonfly':
      return actor.form !== 'vehicle' || actor.transforming ? '切换苍翼蜻蜓形态' : !actor.flight || (actor.altitude ?? actor.y) < 4.2 ? '开启飞行并抬高' :
        slot === 'R' && actor.speed > 12 ? '减速到 12 m/s 以内再校准' :
        slot === 'T' && !actor.followUpReady ? '先悬停按 R 校准' : null;
    case 'i_mantis':
      return actor.form !== 'vehicle' ? '切换螳螂形态' : actor.flight ? '落地后再用双镰' :
        slot === 'R' && actor.speed > 5 ? '减速至 5 m/s 以内再伏击' :
        slot === 'T' && !actor.followUpReady ? '先用 R 划出至少一道' : null;
    case 'i_beetle':
      return actor.form !== 'vehicle' ? '切换独角仙形态' : actor.flight ? '落地后再施展角盾' :
        slot === 'R' && actor.speed < 6 ? '向前跑到 6 m/s 再顶挑' :
        slot === 'T' && !actor.followUpReady ? '先以 R 顶中正前方目标' : null;
    case 'i_hornet':
      return actor.form !== 'vehicle' || actor.transforming ? '切换虎头蜂形态' : !actor.flight || (actor.altitude ?? actor.y) < (slot === 'R' ? 7 : 4.2) ?
        (slot === 'R' ? '飞行中按 B / 音爆加速，升至 7 m' : '保持飞行并高于 4.2 m') : slot === 'T' && !actor.followUpReady ? '先按 R 标记前下方目标' :
        slot === 'T' && actor.speed < 14 ? '俯冲加速到 14 m/s 再按 T' : null;
    case 'b_centipede':
      return actor.form !== 'vehicle' ? '切换千足蜈蚣形态' :
        slot === 'T' && !actor.followUpReady ? '先按 R 画脊，留在起点附近' : null;
    case 'b_cobra':
      return actor.form !== 'vehicle' ? '切换眼镜王蛇形态' :
        actor.flight ? '落地后再出招' :
        slot === 'R' && actor.speed > 4.5 ? '落地减速到 4.5 m/s 以内再展兜' :
        slot === 'T' && !actor.followUpReady ? '先按 R 展开颈兜' : null;
    case 'b_crane':
      return actor.form !== 'vehicle' ? '切换丹顶仙鹤形态' : slot === 'R' ? null :
        !actor.followUpReady ? '先按 R 定剑印，再飞到剑印附近' :
        !actor.flight || (actor.altitude ?? actor.y) < 4.5 ? '开启飞行并抬高到剑印上方' : null;
    case 'b_panda':
      return '需从铁甲熊猫当前实体掌、承点和竹梢结算';
    case 'b_sabertooth':
      return actor.form !== 'vehicle' ? '切换霜刃巨牙形态' :
        slot === 'T' && !actor.followUpReady ? '先按 R 探牙确定起手侧' : null;
    case 'b_lion':
      if (slot === 'R') return actor.form !== 'vehicle' ? '切换烈焰雄狮形态' : null;
      return actor.form !== 'robot' ? '切回人形，从胸狮释放日冕束' :
        !actor.followUpReady ? '先用狮形 R 命中点亮日冕' : null;
    case 'b_rabbit':
      return actor.form !== 'vehicle' ? '切换机械兔形态' :
        slot === 'T' && !actor.followUpReady ? '先在红弹来袭时按 R 闪开一发' : null;
    case 'b_stag':
      return actor.form !== 'vehicle' ? '切换霜冠鹿形态' :
        slot === 'T' && !actor.followUpReady ? '先按 R 刻霜，留在霜线附近' : null;
    case 'b_tiger':
      return '需要猛虎当前来速、加载承点与实体爪梢；不调用范围扑击';
    case 'b_wolfdog':
      return actor.form !== 'vehicle' ? '切换机械犬形态' :
        slot === 'R' && actor.speed > 3 ? '减速到 3 m/s 以内再扫描' :
        slot === 'T' && !actor.followUpReady ? '先停稳按 R 扫描' : null;
    case 'b_cheetah':
      return actor.form !== 'vehicle' ? '切换雷影猎豹形态' : actor.flight ? '回到地面再冲刺' :
        slot === 'R' && actor.speed < 9 ? '前进到 9 m/s 再按 R' :
        slot === 'T' && !actor.followUpReady ? '先高速按 R 掠中敌机' : null;
    case 'b_kangaroo':
      return '袋鼠使用实际脚／尾支点与回弹时相，禁止使用旧抛空路线';
    case 'b_crocodile':
      return actor.form !== 'vehicle' ? '切换重鳄形态' :
        slot === 'T' && !actor.followUpReady ? '先用 R 锁住一架' : null;
    case 'b_bat':
      return actor.form !== 'vehicle' ? '切回完整膜翼的巨蝠形态' : null;
    case 'b_elephant':
      return actor.form!==(slot==='R'?'vehicle':'robot') ? (slot==='R'?'切到猛犸态才有长鼻':'切到人形泰坦才有象牙戟') :
        Math.abs(actor.speed)>.95 ? '先松开行进或用 G 收势' : null;
    case 'b_scorpion':
      return actor.form !== 'vehicle' ? '切换兽形再出招' : null;
    case 'j_stegosaurus':
      return canStegoBattleArticulate(actor)?null:'切回地面剑龙兽形，结束变形后再出招';
    case 'cyber_falcon':
      return !actor.flight ? '先按 J 或 L 离台' : null;
    case 'b_shark':
      return actor.form !== 'vehicle' ? '切换巨鲨形态' :
        slot === 'T' && !actor.followUpReady ? '先用 R 咬出追痕' : null;
    case 'b_rhino':
      return actor.form !== 'vehicle' ? '切换犀牛形态' :
        slot === 'T' && actor.speed < 6.1 ? '向前跑到 6.1 m/s 再冲锋' : null;
    case 'optimus':
      return '擎天柱使用专属剑炮、破甲与矩阵终结入口';
    case 'b_chimp':
      return '金刚银背仅用实际承点和拳部网格，不走共享震圈';
    case 'j_triceratops':
      return '三角龙仅用可见角盾和承载足检查，不走共享冲撞或扇形伤害';
    case 'b_chameleon':
      return actor.form!=='vehicle'?'切回兽形双目和弹舌':Math.abs(actor.speed)>.82?'停稳对指足再窥势或弹舌':null;
    case 'b_whale':
      return slot === 'T' && !actor.followUpReady ? '先按 R 标记敌机' : null;
    case 'bumblebee':
      if (slot === 'R') return actor.form !== 'vehicle' ? '切换载具后疾驰蓄势' : actor.speed < 10 ? '达到 10 m/s 后蓄势' : null;
      return actor.form !== 'robot' ? '切回人形施展侧袭' : !actor.flankReady ? '先用载具疾驰蓄势' : null;
    case 'grimlock':
      return actor.form !== 'vehicle' ? '切换霸王龙形态' : null;
    case 'spider':
      return '蜘蛛使用专属蛛网与八矛终结入口';
    case 'superion':
      return !actor.flight ? '先进入飞行' : (actor.altitude ?? 0) < (slot === 'R' ? 4.6 : 3.5)
        ? (slot === 'R' ? '按音爆加速 / B 拉高再俯冲' : '先等待拉升再掠击') : null;
    case 'devastator':
      return actor.form !== 'robot' ? '切换人形架炮' : actor.speed > 3 ? '降至 3 m/s 或停稳'
        : slot === 'T' && (actor.charge ?? 0) < 1 ? '先按 R 蓄炮，等待蓄满' : null;
  }
}

export function selectSignatureTargets<T extends SignatureTarget>(
  kit: SignatureKit, slot: SignatureSlot, actor: SignatureActor, targets: readonly T[],
): { rule: SignatureRule; gateHint: string | null; targets: T[] } {
  const config = getSignatureRule(kit, slot);
  const gateHint = getSignatureGateHint(kit, slot, actor);
  if (gateHint || config.shape === 'none') return { rule: config, gateHint, targets: [] };

  const fx = Math.sin(actor.yaw);
  const fz = Math.cos(actor.yaw);
  const candidates: { target: T; distance: number; forward: number; lane: number }[] = [];
  for (const target of targets) {
    if (target.alive === false) continue;
    const x = target.x - actor.x;
    const z = target.z - actor.z;
    const dy = target.y - actor.y;
    const distance = Math.hypot(x, z);
    const forward = x * fx + z * fz;
    const side = x * fz - z * fx;
    const lateral = Math.abs(side);
    if (!Number.isFinite(distance + forward + dy) || Math.abs(dy) > config.maxHeight) continue;
    if (kit === 'superion' && slot === 'R' && dy > -1) continue;
    if (config.kind === 'spinoTrench' && (forward < SPINO_TRENCH_START || target.y > 3.2)) continue;
    if (config.kind === 'alloAxe' && target.y > 3.6) continue;
    if (config.kind === 'octPull' && lateral < .58) continue;
    if (config.kind === 'brachioRange' && forward < 4) continue;
    if (config.kind === 'ankyloSweep' && dy > 1.0) continue;
    if (config.kind === 'beetleHorn' && dy > 1) continue;
    if ((config.kind === 'hornetTag' || config.kind === 'hornetDive') &&
      dy > (config.kind === 'hornetTag' ? -2 : -1.2)) continue;
    if ((config.kind === 'rooPop' || config.kind === 'saberRake' || config.kind === 'pandaRedirect' || config.kind === 'pandaStaff') && dy > 1.5) continue;
    let lane = 0;
    switch (config.shape) {
      case 'line':
        if (forward <= 0 || forward > config.range || lateral > config.width) continue;
        break;
      case 'cone':
        if (forward <= 0 || distance > config.range || forward < distance * config.minDot) continue;
        break;
      case 'rear':
        if (forward >= 0 || distance > config.range || -forward < distance * config.minDot) continue;
        break;
      case 'landing':
        if (dy > 1.2 || Math.hypot(forward - config.range, lateral) > config.width) continue;
        break;
      case 'fork':
        if (forward <= 0 || forward > config.range) continue;
        lane = forward * STAG_PRISM_SLOPE * .5 > lateral ? 0 : Math.sign(side);
        if (Math.abs(side - lane * forward * STAG_PRISM_SLOPE) > config.width) continue;
        break;
      case 'headArc':
        if (distance > config.range || forward < distance * config.minDot || dy > -.6) continue;
        break;
      case 'finCross': {
        if (forward < 1 || forward > config.range) continue;
        const gap = mantaFinX(forward);
        if (Math.abs(side - gap) > config.width && Math.abs(side + gap) > config.width) continue;
        lane = Math.abs(side - gap) <= Math.abs(side + gap) ? 1 : -1;
        break;
      }
      case 'bladeBanks':
        if (forward < 1 || forward > config.range || lateral < .65 || lateral > config.width || dy > 1.56) continue;
        lane = Math.sign(side);
        break;
      case 'shieldBanks':
        if (forward < 2 || forward > config.range || Math.abs(lateral - 3.1) > config.width || dy > 1.3) continue;
        lane = Math.sign(side);
        break;
      case 'heightBands':
        if (forward <= 0 || forward > config.range || lateral > config.width) continue;
        lane = dy < -2 ? -1 : dy > 2 ? 1 : 0;
        break;
      case 'segmented':
        if (forward <= 0 || forward > config.range ||
            Math.abs(side - centipedePath(forward)) > config.width || dy > 1.8) continue;
        lane = Math.min(config.maxTargets - 1, Math.floor(forward / 6));
        break;
      case 'shears': {
        if (forward < 1.1 || forward > config.range || dy > 2.1) continue;
        const lanes = saberShearLanes(config.range, actor.saberLead ?? 1);
        lane = forward <= lanes[0].max ? 0 : 1;
        if (Math.abs(side - lanes[lane].x) > config.width) continue;
        break;
      }
      case 'slalom':
        if (forward <= 0 || forward > config.range ||
            Math.abs(side - 1.8 * Math.sin(forward / config.range * Math.PI * 2)) > config.width) continue;
        break;
      case 'cross':
        if (forward <= 0 || forward > config.range || Math.abs(lateral - Math.abs(forward - config.range * .5) * FALCON_CROSS_SLOPE) > config.width) continue;
        if (dy > 1.5) continue;
        break;
      case 'ring':
        if (distance < config.width || distance > config.range) continue;
        break;
      case 'radius':
        if (distance > config.range) continue;
        break;
    }
    candidates.push({ target, distance, forward, lane });
  }
  const banded = config.shape === 'fork' || config.shape === 'shears' ||
    config.shape === 'segmented' || config.shape === 'heightBands' ||
    config.shape === 'bladeBanks' || config.shape === 'shieldBanks' || config.shape === 'finCross';
  candidates.sort((a, b) => config.shape === 'line' || banded
    ? a.forward - b.forward || a.distance - b.distance : a.distance - b.distance);
  if (banded) {
    const used = new Set<number>();
    return {rule: config, gateHint, targets: candidates.filter(({lane}) => {
      if (used.has(lane)) return false;
      used.add(lane);
      return true;
    }).map(({target}) => target)};
  }
  return { rule: config, gateHint, targets: candidates.slice(0, config.maxTargets).map(({ target }) => target) };
}

