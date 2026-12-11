/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { getSignatureRule, signatureKitFor, SIGNATURE_ARENA_GUIDE } from '../engine/signatureTargeting';
import { MutableRefObject, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Camera,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Crosshair,
  Eye,
  EyeOff,
  Flame,
  Hammer,
  Lock,
  Play,
  RotateCcw,
  Shield,
  Sliders,
  Sparkles,
  Swords,
  Target,
  Unlock,
  Volume2,
  VolumeX,
  Wind,
  Zap,
} from 'lucide-react';
import {
  CANNON_PITCH_MAX_DEG,
  CANNON_PITCH_MIN_DEG,
  CANNON_YAW_MAX_DEG,
  CANNON_YAW_MIN_DEG,
  FORGE_TARGET_PART_COUNT,
  SignatureGroupId,
} from '../forge/forgeKinematics';
import { createDefaultGearRatioTelemetry } from '../forge/caeAndPhysicsLab';
import { getCharacterSignatureGroups } from '../forge/classicSevenProfiles';
import { getCharacterSkillLoadout } from '../forge/characterSignatureSkills';
import {
  CybertronCharacterCategory,
  CybertronCharacterId,
  FORGE_CHARACTER_CATEGORIES,
  FORGE_CHARACTER_ROSTER,
} from '../forge/forgeCharacters';
import { isAerialWingCharacter, isMarineAbyssalCharacter } from '../engine/aeroHydroPhysics';
import {
  type AerialAtmosphereTheme,
  getAerialAtmosphereTheme,
} from '../engine/stratosphereAerialBiome';
import { isStaticAnomalyCharacter } from '../forge/anomalyRegistry';
import { type CombatHudSnapshot, type CombatPartId } from '../engine/cybertronCombatEngine';
import { AnomalyRegistryPanel } from './AnomalyRegistryPanel';
import { paleoReviewHref, paleoSpeciesForCharacter } from '../paleo/paleoIntegration';
import {
  CybertronForgeHandle,
  ForgeCameraPreset,
  ForgeTelemetryRefs,
} from './CybertronForgeViewport';

export type AppEngineVersion = 'transformium_glb' | 'cybertron_forge_514';

interface CybertronForgeHudProps {
  paleoAppearance?: boolean;
  paleoAppearanceActive?: boolean;
  onTogglePaleoAppearance?: () => void;
  rosterOpen: boolean;
  rosterHost: HTMLElement | null;
  onRosterOpenChange: (open: boolean) => void;
  engineVersion: AppEngineVersion;
  onChangeEngineVersion: (ver: AppEngineVersion) => void;
  characterId: CybertronCharacterId;
  onChangeCharacter: (charId: CybertronCharacterId) => void;
  cannonPitchDeg: number;
  cannonYawDeg: number;
  onChangeCannonAim: (pitchDeg: number, yawDeg: number) => void;
  hudHidden: boolean;
  muted: boolean;
  speedMultiplier: number;
  xrayGroup: SignatureGroupId | null;
  activeCameraPreset: ForgeCameraPreset;
  cameraLockTarget: boolean;
  flightMode: boolean;
  flightSkyTheme: AerialAtmosphereTheme | null;
  combatMode: boolean;
  combatHud: CombatHudSnapshot | null;
  tacticalScannerEnabled: boolean;
  showcaseActive: boolean;
  introActive?: boolean;
  labOpen: boolean;
  lockToastText: string | null;
  probeTooltipRef: MutableRefObject<HTMLDivElement | null>;
  telemetryRefs: MutableRefObject<ForgeTelemetryRefs>;
  forgeHandleRef: MutableRefObject<CybertronForgeHandle | null>;
  onChangeSpeedMultiplier: (mult: number) => void;
  onToggleCameraLockTarget: () => void;
  onToggleFlightMode: () => void;
  onSelectFlightSkyTheme: (theme: AerialAtmosphereTheme) => void;
  onTriggerFlightBoost: () => void;
  onToggleCombatMode: () => void;
  onCycleCombatTarget: () => void;
  onSelectCombatTargetPart: (partId: CombatPartId) => void;
  onFireLockedIonCannon: () => void;
  onTriggerCombatGuard: () => void;
  onTriggerCombatOverdrive: () => void;
  onResetCombatEncounter: () => void;
  onToggleTacticalScanner: () => void;
  onToggleLabOpen: () => void;
  onToggleMute: () => void;
  onToggleHudHidden: () => void;
}

const SPEED_OPTIONS = [
  { mult: 0.15, label: '0.15x 帧级慢放' },
  { mult: 0.5, label: '0.5x 机械检视' },
  { mult: 1.0, label: '1.0x 实战变形' },
];

const CAM_PRESETS: { id: ForgeCameraPreset; label: string; title: string }[] = [
  { id: 'hero_low', label: '英雄低仰角', title: '快捷键 1 · 42° 迈克尔·贝标志低仰角机位' },
  { id: 'highway_chase', label: '贴地追车', title: '快捷键 2 · 50° 轮拱贴地高速跟拍镜头' },
  { id: 'bullet_time_orbit', label: '360°环绕', title: '快捷键 3 · 子弹时间 360° 环绕升降镜头' },
  { id: 'battlemask_closeup', label: '面罩点睛', title: '快捷键 4 · 32° 统帅战斗面罩与电子眼特写' },
  { id: 'matrix_closeup', label: '胸窗星核', title: '快捷键 5 · 双胸窗与领导模块对向涡轮微距' },
  { id: 'over_shoulder_combat', label: '越肩战术', title: '快捷键 6 · 越肩战刃与重型离子炮战术视角' },
  { id: 'rear_wings', label: '门翼推进', title: '快捷键 7 · 背部鸥翼门甲与双喷口仰拍视角' },
];

export function CybertronForgeHud({
  paleoAppearance = false,
  paleoAppearanceActive = false,
  onTogglePaleoAppearance,
  rosterOpen,
  rosterHost,
  onRosterOpenChange,
  engineVersion,
  onChangeEngineVersion,
  characterId,
  onChangeCharacter,
  cannonPitchDeg,
  cannonYawDeg,
  onChangeCannonAim,
  hudHidden,
  muted,
  speedMultiplier,
  xrayGroup,
  activeCameraPreset,
  cameraLockTarget,
  flightMode,
  flightSkyTheme,
  combatMode,
  combatHud,
  tacticalScannerEnabled,
  showcaseActive,
  introActive = false,
  labOpen,
  lockToastText,
  probeTooltipRef,
  telemetryRefs,
  forgeHandleRef,
  onChangeSpeedMultiplier,
  onToggleCameraLockTarget,
  onToggleFlightMode,
  onSelectFlightSkyTheme,
  onTriggerFlightBoost,
  onToggleCombatMode,
  onCycleCombatTarget,
  onSelectCombatTargetPart,
  onFireLockedIonCannon,
  onTriggerCombatGuard,
  onTriggerCombatOverdrive,
  onResetCombatEncounter,
  onToggleTacticalScanner,
  onToggleLabOpen,
  onToggleMute,
  onToggleHudHidden,
}: CybertronForgeHudProps) {
  const paleoSpecies = paleoSpeciesForCharacter(characterId);
  const activeCharMeta =
    FORGE_CHARACTER_ROSTER.find((c) => c.id === characterId) ?? FORGE_CHARACTER_ROSTER[0];
  const skillLoadout = getCharacterSkillLoadout(characterId);
  const signatureKit = combatMode ? signatureKitFor(characterId) : null;
  const [activeCategory, setActiveCategory] = useState<CybertronCharacterCategory>(
    activeCharMeta.category
  );
  const rosterCollapsed = !rosterOpen;
  const rosterToggleRef = useRef<HTMLButtonElement>(null);
  const rosterCloseRef = useRef<HTMLButtonElement>(null);
  const closeRoster = () => {
    onRosterOpenChange(false);
    rosterToggleRef.current?.focus();
  };
  const chooseRosterCharacter = (id: CybertronCharacterId) => {
    onChangeCharacter(id);
    closeRoster();
  };
  const [anomalyRegistryOpen, setAnomalyRegistryOpen] = useState(false);

  useEffect(() => {
    if (!rosterOpen || !rosterHost) return;
    rosterCloseRef.current?.focus();
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      onRosterOpenChange(false);
      rosterToggleRef.current?.focus();
    };
    document.addEventListener('keydown', escape, true);
    return () => document.removeEventListener('keydown', escape, true);
  }, [rosterOpen, rosterHost, onRosterOpenChange]);

  useEffect(() => {
    const found = FORGE_CHARACTER_ROSTER.find((c) => c.id === characterId);
    if (found) {
      setActiveCategory(found.category);
    }
  }, [characterId]);

  const initialGearTelemetry = createDefaultGearRatioTelemetry(speedMultiplier);

  useEffect(() => {
    const barEl = telemetryRefs.current.gearStressBarEl;
    if (barEl) {
      const snap = createDefaultGearRatioTelemetry(speedMultiplier);
      const ratio = Math.min(1, Math.max(0.08, snap.stressDisplacementRatio / 4.2));
      barEl.style.transform = `scaleX(${ratio.toFixed(3)})`;
    }
  }, [speedMultiplier, telemetryRefs]);

  const visibleCharacters = FORGE_CHARACTER_ROSTER.filter(
    (c) => c.category === activeCategory
  );

  if (hudHidden) {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 flex items-end justify-end p-4">
        <button
          type="button"
          onClick={onToggleHudHidden}
          className="pointer-events-auto rounded bg-[#070b14]/92 border border-slate-700/70 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:border-sky-400/60 transition-colors whitespace-nowrap"
        >
          显示控制台 (H)
        </button>
      </div>
    );
  }

  return (
    <>
      {/* 2.39:1 Anamorphic Cinema Letterbox Bars during Opening Awakening & 5-Cut Blockbuster Showcase */}
      {(showcaseActive || introActive) && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 flex flex-col justify-between">
          <div className="h-7 w-full bg-[#020409]/92 border-b border-amber-500/20" />
          <div className="h-7 w-full bg-[#020409]/92 border-t border-amber-500/20" />
        </div>
      )}

      <AnomalyRegistryPanel
        open={anomalyRegistryOpen}
        characterId={characterId}
        onSelectCharacter={onChangeCharacter}
        onClose={() => setAnomalyRegistryOpen(false)}
      />

      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-2.5 md:p-3.5">
        {/* TOP BAR + OPTIONAL COMBAT ARENA RIBBON (pinned cleanly to top safe zone!) */}
        <div className="flex flex-col gap-1.5">
        <div className="flex flex-wrap lg:flex-nowrap items-start justify-between gap-2">
          <section
            data-forge-top-hud="left"
            aria-label="引擎模式切换与零件守恒状态舱"
            className="pointer-events-auto flex flex-col gap-1 rounded-lg bg-[#070c16]/90 border border-slate-800/85 px-2.5 py-1.5 shadow-2xl max-w-full lg:max-w-[63%] xl:max-w-[820px] min-w-0"
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {/* Dual-Version Mode Switcher */}
              <div
                role="group"
                aria-label="引擎版本切换"
                className="flex items-center gap-0.5 rounded bg-[#04070e] p-0.5 border border-slate-800"
              >
                <button
                  type="button"
                  onClick={() => onChangeEngineVersion('transformium_glb')}
                  className={`rounded px-1.5 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    engineVersion === 'transformium_glb'
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  ⚡ 万片磁暴解构 (.GLB)
                </button>
                <button
                  type="button"
                  onClick={() => onChangeEngineVersion('cybertron_forge_514')}
                  className={`rounded px-1.5 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    engineVersion === 'cybertron_forge_514'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  🔩 2,480件电影级守恒军团
                </button>
              </div>

              <div className="flex items-center gap-1 text-[11px] text-slate-300 whitespace-nowrap overflow-hidden">
                <span className="font-display font-bold tracking-wider text-slate-100">
                  CYBERTRON FORGE
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num text-amber-300">
                  {FORGE_TARGET_PART_COUNT}/{FORGE_TARGET_PART_COUNT} 零件守恒
                </span>
                <span aria-hidden="true">·</span>
                <span
                  ref={(el) => {
                    telemetryRefs.current.speedReadout = el;
                  }}
                  className="font-mono-num text-sky-300"
                >
                  60 KM/H
                </span>
                <span aria-hidden="true" className="hidden xl:inline">·</span>
                <span className="hidden xl:inline text-[11px] font-medium text-emerald-300 truncate max-w-[230px]">
                  {flightMode
                    ? '✈️ 高空飞行模式 · 穿云破障 & 极速拖尾'
                    : isMarineAbyssalCharacter(characterId)
                      ? '🌊 深海海沟 · 流体空化交互'
                      : isAerialWingCharacter(characterId)
                        ? '💨 翼尖涡流 · 下洗气流交互'
                        : isStaticAnomalyCharacter(characterId)
                          ? `👁️ ${activeCharMeta.gaitLabel}`
                          : activeCharMeta.gaitLabel}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1 ml-auto">
                {paleoSpecies && <>
                  <button type="button" onClick={onTogglePaleoAppearance}
                    aria-pressed={paleoAppearance} data-testid="paleo-appearance-toggle"
                    data-active={paleoAppearanceActive}
                    title="仿生漫游沿用当前移动；战斗、技能、变形与结构检查自动显示原机械部件。"
                    className={`rounded border px-2 py-1 text-xs ${paleoAppearance ? 'border-emerald-400 bg-emerald-950 text-emerald-100' : 'border-slate-600 text-emerald-200'}`}>
                    {paleoAppearance ? (paleoAppearanceActive ? '仿生外观中' : '仿生待机 · 当前机械') : '仿生外观'}
                  </button>
                  <a href={paleoReviewHref(paleoSpecies)} data-testid="paleo-review-link"
                    className="rounded border border-emerald-800 px-2 py-1 text-xs text-emerald-200">外观与证据</a>
                </>}
                {rosterCollapsed && (
                  <div
                    role="group"
                    aria-label={`${FORGE_CHARACTER_CATEGORIES.find(c => c.id === activeCategory)?.label}快捷角色`}
                    data-testid="forge-compact-roster"
                    data-category={activeCategory}
                    data-forge-roster-keys
                    className="flex items-center gap-1 mr-1 min-w-0 max-w-[min(72vw,640px)] overflow-x-auto"
                  >
                    <span className="text-[10.5px] text-sky-300 whitespace-nowrap shrink-0">
                      {FORGE_CHARACTER_CATEGORIES.find(c => c.id === activeCategory)?.label}
                    </span>
                    {visibleCharacters.map((item) => {
                      const active = characterId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-testid={`compact-character-${item.id}`}
                          aria-pressed={active}
                          title={item.name}
                          onClick={() => onChangeCharacter(item.id)}
                          className={`rounded px-1.5 py-0.5 text-[10.5px] font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                            active
                              ? 'bg-amber-400 text-slate-950 border-amber-300'
                              : 'bg-slate-900/90 text-slate-200 hover:text-white border-slate-700/80'
                          }`}
                        >
                          {item.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                )}

                <button
                  type="button"
                  data-testid="anomaly-registry-toggle"
                  aria-expanded={anomalyRegistryOpen}
                  title="打开/收起 Anomaly Registry 档案馆（检索最新 5 尊仿生动物分类标签、5 尊恐怖实体、5 名克苏鲁古神与零号悖论体）"
                  onClick={() => {
                    onRosterOpenChange(false);
                    setAnomalyRegistryOpen((v) => !v);
                  }}
                  className={`flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    anomalyRegistryOpen
                      ? 'bg-emerald-400 text-slate-950 border-emerald-300 shadow-sm'
                      : 'bg-emerald-950/75 hover:bg-emerald-900/80 border-emerald-500/55 text-emerald-200 hover:text-white'
                  }`}
                >
                  <Eye className="w-3 h-3" />
                  <span>Anomaly Registry</span>
                </button>

                <button
                  type="button"
                  ref={rosterToggleRef}
                  data-forge-roster-keys
                  data-testid="forge-roster-toggle"
                  aria-controls="forge-roster-dock"
                  aria-expanded={!rosterCollapsed}
                  title={rosterCollapsed ? '展开角色矩阵与同构透视栏' : '收起角色矩阵释放顶部视野'}
                  onClick={() => {
                    setAnomalyRegistryOpen(false);
                    if (rosterOpen) closeRoster();
                    else onRosterOpenChange(true);
                  }}
                  className="flex items-center gap-0.5 rounded bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 px-1.5 py-0.5 text-[11px] text-slate-300 hover:text-sky-300 transition-colors whitespace-nowrap shrink-0"
                >
                  {rosterCollapsed ? (
                    <>
                      <ChevronDown className="w-3 h-3" />
                      <span>展开矩阵 ({activeCharMeta.shortLabel})</span>
                    </>
                  ) : (
                    <>
                      <ChevronUp className="w-3 h-3" />
                      <span>收起矩阵</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {rosterOpen && rosterHost && createPortal(
              <>
                <header className="forge-roster-heading">
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-sky-100">角色矩阵</h2>
                    <p className="truncate text-xs text-slate-400">当前：{activeCharMeta.shortLabel}</p>
                  </div>
                  <button type="button" ref={rosterCloseRef} onClick={closeRoster}
                    className="shrink-0 rounded border border-slate-600 px-2.5 py-1.5 text-xs text-slate-100 hover:bg-slate-800"
                    data-testid="forge-roster-close">收起</button>
                </header>
                <div className="forge-roster-scroll">
                <details className="forge-roster-quicklists">
                <summary className="cursor-pointer text-xs text-slate-300">按系列快速选择</summary>
                <div className="mt-2 flex flex-col gap-1">
                {/* 8 Flagship Cannon.js Dynamics & Sakuga Remastered Quick-Select Strip */}
                <div
                  role="group"
                  aria-label="八大动力学精制旗舰快捷切换"
                  className="flex flex-wrap items-center gap-1 rounded bg-[#050a15] px-1.5 py-1 border border-amber-500/35"
                >
                  <span className="text-[10.5px] font-semibold text-amber-300 whitespace-nowrap shrink-0 mr-0.5">
                    ⚡ 动力学八旗舰:
                  </span>
                  {(
                    [
                      { id: 'optimus', label: '擎天柱·重剑' },
                      { id: 'spider', label: '毒蛛·八矛' },
                      { id: 'b_whale', label: '巨鲸·深海' },
                      { id: 'b_scorpion', label: '毒蝎·九节尾' },
                      { id: 'bumblebee', label: '大黄蜂·蜂刺拳' },
                      { id: 'grimlock', label: '钢锁·龙首炮' },
                      { id: 'skydragon', label: '苍穹龙·盘空' },
                      { id: 'devastator', label: '大力神·涡流重工' },
                    ] as const
                  ).map((item) => {
                    const selected = characterId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`flagship-select-${item.id}`}
                        onClick={() => chooseRosterCharacter(item.id)}
                        className={`rounded px-1.5 py-0.5 text-[10.5px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          selected
                            ? 'bg-amber-400 text-slate-950 shadow-sm'
                            : 'bg-slate-900/95 text-slate-200 hover:text-amber-200 hover:border-amber-400/60 border border-slate-700/80'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                {/* 5 Shanhaijing Mythic God-Beasts Quick-Select Strip (Strictly Aligned to Optimus Prime) */}
                <div
                  role="group"
                  aria-label="山海经五大神兽快捷切换"
                  className="flex flex-wrap items-center gap-1 rounded bg-[#070b17] px-1.5 py-1 border border-emerald-500/40"
                >
                  <span className="text-[10.5px] font-semibold text-emerald-300 whitespace-nowrap shrink-0 mr-0.5">
                    📜 山海经五神兽:
                  </span>
                  {(
                    [
                      { id: 'sh_zhuque', label: '🔥 朱雀·离火剑' },
                      { id: 'sh_xuanwu', label: '🐢 玄武·八卦盾' },
                      { id: 'sh_qinglong', label: '🐉 青龙·偃月枪' },
                      { id: 'sh_baihu', label: '🐅 白虎·虎啸刃' },
                      { id: 'sh_yamata', label: '🐍 八岐大蛇·八首' },
                    ] as const
                  ).map((item) => {
                    const selected = characterId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`mythic-select-${item.id}`}
                        onClick={() => chooseRosterCharacter(item.id)}
                        className={`rounded px-1.5 py-0.5 text-[10.5px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          selected
                            ? 'bg-emerald-400 text-slate-950 shadow-sm'
                            : 'bg-slate-900/95 text-slate-200 hover:text-emerald-200 hover:border-emerald-400/60 border border-slate-700/80'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                {/* 5 Nightmare Horror Entities Quick-Select Strip */}
                <div
                  role="group"
                  aria-label="恐怖禁区·噩梦实录五体快捷切换"
                  className="flex flex-wrap items-center gap-1 rounded bg-[#160508] px-1.5 py-1 border border-rose-500/55"
                >
                  <span className="text-[10.5px] font-semibold text-rose-300 whitespace-nowrap shrink-0 mr-0.5">
                    🩸 恐怖禁区五体 (极恐慎入):
                  </span>
                  {(
                    [
                      { id: 'h_spider_bridge', label: '🩸 倒折蜘蛛女' },
                      { id: 'h_ribcage_maw', label: '💀 裂胸骨笼' },
                      { id: 'h_thousand_stare', label: '👁️ 百目裂脸' },
                      { id: 'h_puppet_marionette', label: '🪡 断颈提线偶' },
                      { id: 'h_grave_centipede', label: '🦴 人骨百足' },
                    ] as const
                  ).map((item) => {
                    const selected = characterId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`horror-select-${item.id}`}
                        onClick={() => chooseRosterCharacter(item.id)}
                        className={`rounded px-1.5 py-0.5 text-[10.5px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          selected
                            ? 'bg-rose-500 text-white shadow-sm'
                            : 'bg-slate-900/95 text-slate-200 hover:text-rose-200 hover:border-rose-400/60 border border-slate-700/80'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                {/* 5 New Wild Bionic Animals Quick-Select Strip */}
                <div
                  role="group"
                  aria-label="荒野五兽·仿生机械动物五体快捷切换"
                  className="flex flex-wrap items-center gap-1 rounded bg-[#0c1208] px-1.5 py-1 border border-lime-500/45"
                >
                  <span className="text-[10.5px] font-semibold text-lime-300 whitespace-nowrap shrink-0 mr-0.5">
                    🐾 荒野五兽 (仿生动物):
                  </span>
                  {(
                    [
                      { id: 'b_cheetah', label: '🐆 雷影猎豹' },
                      { id: 'b_crocodile', label: '🐊 裂渊巨鳄' },
                      { id: 'b_stag', label: '🦌 霜冠神鹿' },
                      { id: 'b_kangaroo', label: '🦘 疾拳袋鼠' },
                      { id: 'b_chameleon', label: '🦎 幻影变色龙' },
                    ] as const
                  ).map((item) => {
                    const selected = characterId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`wild-animal-select-${item.id}`}
                        onClick={() => chooseRosterCharacter(item.id)}
                        className={`rounded px-1.5 py-0.5 text-[10.5px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          selected
                            ? 'bg-lime-400 text-slate-950 shadow-sm'
                            : 'bg-slate-900/95 text-slate-200 hover:text-lime-200 hover:border-lime-400/60 border border-slate-700/80'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                {/* 5 Zero-Index Counter-Intuitive Paradox Anomalies Quick-Select Strip */}
                <div
                  role="group"
                  aria-label="零号档案·反常识无索引异物五体快捷切换"
                  className="flex flex-wrap items-center gap-1 rounded bg-[#04141d] px-1.5 py-1 border border-cyan-500/45"
                >
                  <span className="text-[10.5px] font-semibold text-cyan-300 whitespace-nowrap shrink-0 mr-0.5">
                    🌀 零号档案五体 (反常识无索引):
                  </span>
                  {(
                    [
                      { id: 'p_insideout', label: '🪞 内翻空腔·负体积体' },
                      { id: 'p_escher_stair', label: '🪜 重力折梯·四向彭罗斯' },
                      { id: 'p_chronos_echo', label: '⏳ 五重时滞·因果残影' },
                      { id: 'p_liquid_chime', label: '🎐 反重力液铃·克拉尼波' },
                      { id: 'p_paper_tesseract', label: '📐 剪纸错维·自穿折纸' },
                    ] as const
                  ).map((item) => {
                    const selected = characterId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`paradox-select-${item.id}`}
                        onClick={() => chooseRosterCharacter(item.id)}
                        className={`rounded px-1.5 py-0.5 text-[10.5px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          selected
                            ? 'bg-cyan-400 text-slate-950 shadow-sm'
                            : 'bg-slate-900/95 text-slate-200 hover:text-cyan-200 hover:border-cyan-400/60 border border-slate-700/80'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                {/* 5 Non-Humanoid Cthulhu Mythos Eldritch Horrors Quick-Select Strip */}
                <div
                  role="group"
                  aria-label="克苏鲁古神·不可名状五体快捷切换"
                  className="flex flex-wrap items-center gap-1 rounded bg-[#051412] px-1.5 py-1 border border-emerald-500/45"
                >
                  <span className="text-[10.5px] font-semibold text-emerald-300 whitespace-nowrap shrink-0 mr-0.5">
                    🐙 克苏鲁古神五体 (不可名状):
                  </span>
                  {(
                    [
                      { id: 'c_cthulhu', label: '🐙 拉莱耶·克苏鲁' },
                      { id: 'c_yog_sothoth', label: '👁️ 万物归一·犹格索托斯' },
                      { id: 'c_hastur', label: '👑 黄衣之王·哈斯塔' },
                      { id: 'c_azathoth', label: '🌌 盲目痴愚·阿撒托斯' },
                      { id: 'c_nyarlathotep', label: '🩸 血舌伏行·奈亚拉托提普' },
                    ] as const
                  ).map((item) => {
                    const selected = characterId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`eldritch-select-${item.id}`}
                        onClick={() => chooseRosterCharacter(item.id)}
                        className={`rounded px-1.5 py-0.5 text-[10.5px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          selected
                            ? 'bg-emerald-400 text-slate-950 shadow-sm'
                            : 'bg-slate-900/95 text-slate-200 hover:text-emerald-200 hover:border-emerald-400/60 border border-slate-700/80'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                {/* 6 Non-Humanoid Surreal Xeno Anomaly Entities Quick-Select Strip */}
                <div
                  role="group"
                  aria-label="异星奇点·非人形反常怪兽六体快捷切换"
                  className="flex flex-wrap items-center gap-1 rounded bg-[#0c0618] px-1.5 py-1 border border-fuchsia-500/45"
                >
                  <span className="text-[10.5px] font-semibold text-fuchsia-300 whitespace-nowrap shrink-0 mr-0.5">
                    🛸 异星奇点六体 (非人形):
                  </span>
                  {(
                    [
                      { id: 'x_bullton', label: '🎲 布鲁顿·四维奇点' },
                      { id: 'x_prismax', label: '💎 雷米尔·折纸圣晶' },
                      { id: 'x_if_chimera', label: '🎻 艾芙·管风琴圣器' },
                      { id: 'x_mycelium', label: '🍄 逆重力菌·深空水母树' },
                      { id: 'x_mobius', label: '♾️ 莫比乌斯·戴森奇点笼' },
                      { id: 'x_gatanozoa', label: '🐚 加坦杰厄·倒首邪神螺' },
                    ] as const
                  ).map((item) => {
                    const selected = characterId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`xeno-select-${item.id}`}
                        onClick={() => chooseRosterCharacter(item.id)}
                        className={`rounded px-1.5 py-0.5 text-[10.5px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          selected
                            ? 'bg-fuchsia-400 text-slate-950 shadow-sm'
                            : 'bg-slate-900/95 text-slate-200 hover:text-fuchsia-200 hover:border-fuchsia-400/60 border border-slate-700/80'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                {/* 5 New Vanguard Legends Quick-Select Strip */}
                <div
                  role="group"
                  aria-label="奇械传奇五大特色角色快捷切换"
                  className="flex flex-wrap items-center gap-1 rounded bg-[#060c1a] px-1.5 py-1 border border-sky-500/40"
                >
                  <span className="text-[10.5px] font-semibold text-sky-300 whitespace-nowrap shrink-0 mr-0.5">
                    🌌 奇械传奇五杰:
                  </span>
                  {(
                    [
                      { id: 'v_anubis', label: '🐺 阿努比斯·安卡' },
                      { id: 'v_valkyrie', label: '🪽 瓦尔基里·六翼星环' },
                      { id: 'v_locomotive', label: '🚂 蒸汽铁骑·重装列车' },
                      { id: 'v_samurai', label: '⚔️ 鬼武将军·月牙双旗' },
                      { id: 'v_cerberus', label: '🔥 三头地狱犬·熔核' },
                    ] as const
                  ).map((item) => {
                    const selected = characterId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        data-testid={`vanguard-select-${item.id}`}
                        onClick={() => chooseRosterCharacter(item.id)}
                        className={`rounded px-1.5 py-0.5 text-[10.5px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          selected
                            ? 'bg-sky-400 text-slate-950 shadow-sm'
                            : 'bg-slate-900/95 text-slate-200 hover:text-sky-200 hover:border-sky-400/60 border border-slate-700/80'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                </div>
                </details>
                {/* 32-Character Categorized Conserved Roster Selector (Wrapped Category Chips so every roster incl. 🌊 Deep Sea is reachable) */}
                <div className="flex flex-col gap-0.5 rounded bg-[#04070e] px-1.5 py-1 border border-slate-800 min-w-0">
                  <div
                    role="group"
                    aria-label="军团阵营分类"
                    className="flex flex-wrap items-center gap-1 border-b border-slate-800/90 pb-0.5"
                  >
                    {FORGE_CHARACTER_CATEGORIES.map((cat) => {
                      const isCatActive = activeCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          aria-pressed={isCatActive}
                          data-testid={`forge-category-${cat.id}`}
                          onClick={() => setActiveCategory(cat.id)}
                          className={`rounded px-1.5 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                            isCatActive
                              ? 'bg-sky-500/20 text-sky-300 border border-sky-400/60'
                              : 'text-slate-400 hover:text-slate-100 border border-transparent'
                          }`}
                        >
                          {cat.label}
                        </button>
                      );
                    })}
                    <span className="ml-auto text-[11px] text-amber-300/90 font-medium whitespace-nowrap pl-1 shrink-0">
                      当前: {activeCharMeta.shortLabel}
                    </span>
                  </div>

                  <div
                    role="group"
                    aria-label="87角色2480件守恒变形切换"
                    className="flex flex-wrap items-center gap-1 py-0.5"
                  >
                    {visibleCharacters.map((ch) => {
                      const isSelected = characterId === ch.id;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          title={`${ch.name} · ${ch.gaitLabel} (${ch.altLabel} ⟷ ${ch.mechaLabel})`}
                          onClick={() => chooseRosterCharacter(ch.id)}
                          className={`rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                            isSelected
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-400/65 font-semibold'
                              : 'text-slate-300 hover:text-white hover:bg-slate-800/80 border border-transparent'
                          }`}
                        >
                          {ch.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 6 Signature Isomorphic Part-Conservation X-Ray Trackers (Zero Clipping!) */}
                <div className="flex flex-wrap items-center gap-1">
                  <span className="flex items-center gap-1 text-[11px] text-slate-400 mr-0.5 whitespace-nowrap shrink-0">
                    <Eye className="w-3 h-3 text-sky-400" />
                    <span>同构透视:</span>
                  </span>
                  {getCharacterSignatureGroups(characterId).map((g) => {
                    const active = xrayGroup === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        title={g.mappingTitle}
                        onClick={() =>
                          forgeHandleRef.current?.toggleXRayGroup(active ? null : g.id)
                        }
                        className={`rounded px-1.5 py-0.5 text-[10.5px] transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-400/60 font-semibold'
                            : 'bg-slate-900/90 text-slate-300 hover:text-white border border-slate-800'
                        }`}
                      >
                        {g.shortLabel}
                      </button>
                    );
                  })}
                  {xrayGroup && (
                    <button
                      type="button"
                      onClick={() => forgeHandleRef.current?.toggleXRayGroup(null)}
                      className="rounded bg-slate-800 hover:bg-slate-700 px-1.5 py-0.5 text-[11px] text-slate-200 whitespace-nowrap shrink-0"
                    >
                      恢复实心
                    </button>
                  )}
                </div>
                </div>
              </>, rosterHost
            )}
          </section>

          {/* Top-Right: Blockbuster Director Showcase + 7 ILM Camera Presets + Audio / Hide UI */}
          <aside
            data-forge-top-hud="right"
            aria-label="电影导演运镜与机位控制舱"
            className="pointer-events-auto flex flex-col gap-1 rounded-lg bg-[#070c16]/90 border border-slate-800/85 px-2 py-1.5 shadow-2xl max-w-full lg:max-w-[41%] min-w-0"
          >
            <div className="flex flex-wrap items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => forgeHandleRef.current?.triggerBlockbusterShowcase()}
                title={characterId==='j_stegosaurus'?'落地停稳，退出演练后只展示当前形态三姿':characterId==='spider'?'退出战斗后预览双刃、蛛丝、控场蛛网和八矛终结（C）':characterId==='grimlock'?'关闭重踏和演练，站稳后展示抬颅、换脚、落髋（C）':characterId==='devastator'?'关掉传动和演练，等真底座静止，再演示举臂、换连杆、卸压':characterId==='superion'?'退出巡航和演练，等待稳定；在当前形态展示并机抬升、配平、反推（C）':characterId==='bumblebee'?'退出演练后停稳；在当前形态展示试探、换脚或收速、离线（C）':characterId==='optimus'?'退出战斗后预览剑、炮、破甲和矩阵终结；车态终结会先变形（C）':characterId==='b_kangaroo'?'退出演练、关闭地行，落定再看同形三态（C）':characterId==='b_tiger'?'退出演练、关闭猎行并停步，演示同形三态（C）':characterId==='b_panda'?'退出演练并停步后看同一形态三式（C）':characterId==='b_chimp'?'退出演练并停稳，只展示本形态':characterId==='b_crocodile'?'退出演练、停止低行后展示抬胸、卸压、让巷（C）':characterId==='i_dragonfly'?'退出演练并悬停后，显示实际同形递升、横换、悬停三段（C）':characterId==='j_triceratops'?'退出演练、关列阵并站稳后，展示当前形态的展足、压领和换门（C）':characterId==='m_jellyfish'?'退出演练、关脉游并漂稳后保持当前形态，展示合伞、悬降与换层，不触发攻击':characterId==='b_chameleon'?'退出演练并停住低走，保持一个形态展示对指落扣、压身、侧让（C）':characterId==='b_elephant'?'退出演练并关闭柱步，保持同一形态展示换柱、横移、收势（C）':characterId==='b_bat'?'退出演练并悬停，保持当前形态展示展膜掀升、斜穿和悬翼（C）':characterId==='b_scorpion'?'退出演练并停步，在同形态展示斜足换步、架壳与交错横移（C）':characterId==='b_shark'?'非演练停稳后，同形展示俯切、鳍刹、尾桨侧航（C）':characterId==='b_rhino'?'非演练停稳后，同形依次展示倒桩、压底及地面横迈（C）':characterId==='cyber_falcon'?'非演练且已落台时，保持形态连续展示离台、折返、落台（C）':'一键执导 9.5 秒五镜头好莱坞大片动作与特效连招秀 (快捷键 C)'}
                className={`flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  showcaseActive
                    ? 'bg-amber-400 text-slate-950 shadow-sm'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                }`}
              >
                <Clapperboard className="w-3.5 h-3.5" />
                <span>{characterId==='j_stegosaurus'?'鞘架／四足三姿 [C]':characterId==='sh_zhuque'?'冠翎三姿 [C]':characterId==='j_pteranodon'?'翼／弓三姿 [C]':characterId==='j_allosaurus'?'口架三姿 [C]':characterId==='j_dilophosaurus'?'折扇三姿 [C]':characterId==='j_parasaurolophus'?'冠管三姿 [C]':characterId==='j_ankylosaurus'?'承架三姿 [C]':characterId==='j_spinosaurus'?'帆铰三姿 [C]':characterId==='j_velociraptor'?'敛羽三姿 [C]':characterId==='j_brachiosaurus'?'柱荷三姿 [C]':characterId==='skydragon'?'盘身三式 [C]':characterId==='spider'?'战斗演出 [C]':characterId==='grimlock'?'暴君立足三段 [C]':characterId==='devastator'?'原地机构展示 [C]':characterId==='superion'?'并机姿态展示 [C]':characterId==='m_octopus'?(showcaseActive?'深海展示中 (C)':'深海动作展示 (C)'):characterId==='m_crab'?(showcaseActive?'底栖展示中 (C)':'底栖动作展示 (C)'):characterId==='bumblebee'?'轻装侦察三段 (C)':characterId==='optimus'?'战斗演出 (C)':characterId==='b_kangaroo'?'提跟／尾收／侧跳三态':characterId==='b_tiger'?'提肩／伏脊／错步三态':characterId==='b_panda'?'翠竹同形三式':characterId==='b_chimp'?'重播同形三姿':characterId==='b_crocodile'?'重鳄低身三段 (C)':characterId==='i_dragonfly'?'四翼飞行三段 (C)':characterId==='j_triceratops'?'三角龙列阵三段 (C)':characterId==='m_jellyfish'?'水母脉浮三段 (C)':characterId==='b_chameleon'?'变色龙低姿三段 (C)':characterId==='b_elephant'?'重装柱步三段 (C)':characterId==='b_bat'?'巨蝠悬翼三段 (C)':characterId==='b_scorpion'?'蝎形地面三段 (C)':characterId==='b_shark'?'原生水下三段 (C)':characterId==='b_rhino'?'地面装甲三段 (C)':characterId==='cyber_falcon'?'真实飞行三段 (C)':(showcaseActive ? '执导大片连招秀中 (C)' : '大片五镜连招秀 (C)')}</span>
              </button>

              <button
                type="button"
                onClick={() => forgeHandleRef.current?.replayOpeningIntro()}
                className="flex items-center gap-1 rounded bg-slate-900 hover:bg-slate-800 border border-amber-400/45 px-2 py-1 text-xs font-medium text-amber-300 transition-colors whitespace-nowrap"
              >
                <Play className="w-3 h-3 fill-current" />
                <span>{characterId==='j_stegosaurus'?'重播鞘架／四足三姿':characterId==='sh_zhuque'?'重播冠翎三姿':characterId==='j_pteranodon'?'重播翼／弓三姿':characterId==='j_allosaurus'?'重播口架三姿':characterId==='j_dilophosaurus'?'重播折扇三姿':characterId==='j_parasaurolophus'?'重播冠管三姿':characterId==='j_ankylosaurus'?'重播承架三姿':characterId==='j_spinosaurus'?'重播帆铰三姿':characterId==='j_velociraptor'?'重播敛羽三姿':characterId==='j_brachiosaurus'?'重播柱荷三姿':characterId==='skydragon'?'重播盘身三式':characterId==='spider'?'重播完整战斗演出':characterId==='grimlock'?'重播暴君三姿':characterId==='devastator'?'重播施工三段':characterId==='superion'?'重播并机三段':characterId==='bumblebee'?'重播侦察三段':characterId==='optimus'?'重播完整战斗演出':characterId==='b_kangaroo'?'提跟／尾收／侧跳三态':characterId==='b_tiger'?'提肩／伏脊／错步三态':characterId==='b_panda'?'翠竹同形三式':characterId==='b_chimp'?'重播同形三姿':characterId==='b_crocodile'?'重播低身三段':characterId==='i_dragonfly'?'重播四翼飞行':characterId==='j_triceratops'?'重播三角龙列阵':characterId==='m_jellyfish'?'重播水母脉浮':'重播开场'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleCameraLockTarget}
                aria-pressed={cameraLockTarget}
                data-testid="camera-lock-toggle"
                title="开启后在角色变身或释放技能时自动锁定角色重心并取消大幅动作镜头震动，彻底防过曝白屏"
                className={`flex items-center gap-1 rounded border px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  cameraLockTarget
                    ? 'bg-emerald-500/20 border-emerald-400/70 text-emerald-300 shadow-sm'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-300 hover:text-white'
                }`}
              >
                {cameraLockTarget ? (
                  <Lock className="w-3.5 h-3.5" />
                ) : (
                  <Unlock className="w-3.5 h-3.5" />
                )}
                <span>镜头锁定</span>
              </button>

              <button
                type="button"
                onClick={onToggleFlightMode}
                disabled={characterId==='optimus'||characterId==='spider'||characterId==='j_allosaurus'||characterId==='j_dilophosaurus'||characterId==='j_parasaurolophus'||characterId==='j_ankylosaurus'||characterId==='j_spinosaurus'||characterId==='j_brachiosaurus'||characterId==='j_velociraptor'}
                aria-pressed={(characterId==='j_pteranodon'||characterId==='j_allosaurus'||characterId==='j_dilophosaurus'||characterId==='j_parasaurolophus'||characterId==='j_ankylosaurus'||characterId==='j_spinosaurus'||characterId==='j_brachiosaurus'||characterId==='j_velociraptor')?false:flightMode}
                data-testid="flight-mode-toggle"
                title={characterId==='sh_zhuque'?'L 悬翼／合翼；W/S 平移进退，R 抓冠轮亮拍':characterId==='j_pteranodon'?'L 起滑／降落；W 俯冲，S 拉飘，A/D 压单翼':characterId==='j_allosaurus'?'异特龙仅地面；W/S 近退、A/D 调向，J 抬撑、G 低扣':characterId==='j_dilophosaurus'?'双冠龙只在地面用趾足，J 高扇、G 低扇':characterId==='j_parasaurolophus'?'副栉龙在地面行动，J 开瓣、G 束瓣，W/S 走、A/D 调向':characterId==='j_ankylosaurus'?'甲龙以实体足掌承地，W/S 行走、A/D 调向，J/G 举梁／落梁':characterId==='j_spinosaurus'?'棘龙只在地面演练；WASD 转移，J/G 调浅深轴':characterId==='j_velociraptor'?'地面猎行，WASD 前后换向；J/G 调高低势':characterId==='j_brachiosaurus'?'固定在地面；方向键／WASD 柱步、J/G 高低位':characterId==='spider'?'W/S 直接驱动八足，A/D 转向；无需先打开地行':characterId==='grimlock'?'L 开关地面重踏；W/S 前后迈，A/D 调向。不会升空。':characterId==='devastator'?'L 控制地面传动，W/S 进入或退出工位，A/D 差动转向':characterId==='superion'?'L 开巡航/收回到低姿悬停，两形态都不用着陆足；前进/W 给速':characterId==='j_stegosaurus'?'地面两形 W/S 进退、A/D 调头与选鞘侧；仅人形可切 L 持续巡航，退出后逐步落地':characterId==='m_octopus'?'低位 W/S 前后、A/D 左右并选领腕；L 巡游时 A/D 调朝向，W/S 正逆喷流':characterId==='m_crab'?'沿底栖侧向行走，W/S 横移，A/D 调向（L）':characterId==='bumblebee'?'地面动力：W/S 给速或倒车，A/D 转向。关掉是有惯性的真减速，不进天空':characterId==='optimus'?'W/S 直接行进，A/D 转向；无需打开移动开关':characterId==='b_kangaroo'?'L 启用地行；慢速前掌／尾架，快速双足跳；机形错步不飞行':characterId==='b_tiger'?'L 地面猎步，W/S 前后，A/D 转向和选侧，不升空':characterId==='b_panda'?'地面熊步；W/S 进退，A/D 转向选侧，不升空':characterId==='b_chimp'?'地面换承；W/S 进退 A/D 调向，不升空':characterId==='b_crocodile'?'前后／W S 低行接近和倒退，左右／A D 选窄巷。保持地面':characterId==='i_dragonfly'?'主动巡航：前后／W S 给速，左右／A D 移线。关后减速至悬停，不落地':characterId==='j_triceratops'?'地面列阵（L）：前后/W S 调整距离，左右/A D 选角或找门。不会升空':characterId==='m_jellyfish'?'原深海脉游（L）；前后/W S 推进，左右/A D 选侧或转向。没有离水起飞':characterId==='b_chameleon'?'地面潜步（L）；按住前后／W S 低走，A/D 或左右选择准备侧。不飞、不隐形':characterId==='b_elephant'?'地面柱步（L）仅调整阵线，不会飞行；按住前后／W S 行进，A/D 或左右调侧':characterId==='b_bat'?'两形始终悬空；L 打开膜翼飞行，W/S 或按住前后移动，A/D 或方向转弯':characterId==='b_scorpion'?'地面交替步态（L）；W/S 或按住前后，A/D 转体，不进入飞行':characterId==='b_shark'?'深海尾鳍推进；保持前进或后退，A/D 或方向按住转向':characterId==='b_rhino'?'地面推进（L）；按住前进／W 给兽形 T 蓄实速，不会离地':characterId==='cyber_falcon'?'在真实机坪起降；空中 W/S 控速，A/D 倾转（L）':'一键切换高空平流层飞行模式：任意角色瞬间跃升云海，触发穿云迷雾与超音速动态模糊拖尾 (快捷键 L)'}
                className={`flex items-center gap-1 rounded border px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  flightMode
                    ? 'bg-sky-400 text-slate-950 border-sky-200 shadow-sm'
                    : 'bg-slate-900 hover:bg-slate-800 border-sky-500/50 text-sky-300 hover:text-white'
                }`}
              >
                <Wind className="w-3.5 h-3.5" />
                <span>{characterId==='sh_zhuque'?(flightMode?'合翼落足 [L]':'展开悬翼 [L]'):characterId==='j_pteranodon'?'起滑／降落 [L]':characterId==='j_allosaurus'?'双足逼近':characterId==='j_dilophosaurus'?'趾足地行':characterId==='j_parasaurolophus'?'冠足地行':characterId==='j_ankylosaurus'?'地面承架':characterId==='j_spinosaurus'?'地面舟步':characterId==='j_velociraptor'?'地面猎行':characterId==='j_brachiosaurus'?'固定地面':characterId==='spider'?'八足行走 · W/S':characterId==='grimlock'?(flightMode?'地面重踏中 [L]':'地面重踏 [L]'):characterId==='devastator'?(flightMode?'地面传动中 [L]':'地面传动 [L]'):characterId==='superion'?(flightMode?'并机巡航中 [L]':'并机巡航 [L]'):characterId==='j_stegosaurus'?(flightMode?'骨板巡航中 [L]':'骨板持续巡航 [L]'):characterId==='m_octopus'?(flightMode?'深海巡游中 [L]':'深海巡游 [L]'):characterId==='m_crab'?(flightMode?'底栖横移中 [L]':'底栖横移 [L]'):characterId==='bumblebee'?(flightMode?'地面动力中 [L]':'地面动力 [L]'):characterId==='optimus'?'直接移动 · W/S':characterId==='b_kangaroo'?(flightMode?'贴地换步中 [L]':'开启地面换步 [L]'):characterId==='b_tiger'?(flightMode?'贴地猎行中 [L]':'开启贴地猎行 [L]'):characterId==='b_panda'?(flightMode?'贴地熊步中 [L]':'贴地熊步 [L]'):characterId==='b_chimp'?(flightMode?'收势 [L]':'地面换承 [L]'):characterId==='b_crocodile'?(flightMode?'贴地低行中 [L]':'贴地低行 [L]'):characterId==='i_dragonfly'?(flightMode?'四翼巡航中 [L]':'四翼巡航 [L]'):characterId==='j_triceratops'?(flightMode?'列阵中 [L]':'地面列阵 [L]'):characterId==='m_jellyfish'?(flightMode?'脉游中 [L]':'水母脉游 [L]'):characterId==='b_chameleon'?(flightMode?'对指潜步中 [L]':'对指潜步 [L]'):characterId==='b_elephant'?(flightMode?'重装柱步中 [L]':'重装柱步 [L]'):characterId==='b_bat'?(flightMode?'膜翼飞行中 [L]':'膜翼飞行 [L]'):characterId==='b_scorpion'?(flightMode?'交替步态中 [L]':'地面步态 [L]'):characterId==='b_shark'?(flightMode?'尾鳍推进中 [L]':'尾鳍推进 [L]'):characterId==='b_rhino'?(flightMode?'犀牛步履中 [L]':'犀牛步履 [L]'):characterId==='cyber_falcon'?(flightMode?'回收落台 [L]':'离台巡航 [L]'):(flightMode?'高空飞行中 [L]':'飞行模式 [L]')}</span>
              </button>

              <button
                type="button"
                onClick={onToggleCombatMode}
                aria-pressed={combatMode}
                data-testid="combat-mode-toggle"
                title={characterId==='spider'?'三波战斗试炼：蛛网减速、双刃攻击，蓄满能量释放八矛终结':characterId==='grimlock'?'保留当前形态开启／退出地面演练，真实颚和尾钳只够近处':characterId==='devastator'?'保持当前履带或统领形态，选择工作角和推程':characterId==='superion'?'保留当前战机或统领形态，在真实场地练习做出航迹取舍':characterId==='bumblebee'?'保持当前形态：车态带刹换线，人形换首脚、选近身距离':characterId==='optimus'?'三波战斗试炼：歼灭、破甲、指挥舰；护盾耗尽失败，可重置':characterId==='b_kangaroo'?'K 保持当前形态演练；R 压底，再按 R 用实体足沿终结（T 兼容）':characterId==='b_tiger'?'L 地面猎步，W/S 前后，A/D 转向和选侧，不升空':characterId==='b_panda'?'地面熊步；W/S 进退，A/D 转向选侧，不升空':characterId==='b_chimp'?'地面换承；W/S 进退 A/D 调向，不升空':characterId==='b_crocodile'?'进入地面练习：低鳄等低机入内巷，重装用左锤卡退、右颚锁横线':characterId==='i_dragonfly'?'开启练习（K）：兽形量交点与腹篮迎截；女武神用右针、左镜争取下一条线':characterId==='j_triceratops'?'开启重卫演练（K）：低鼻改窄线、择眉封门；人形用左盾与右钻':characterId==='m_jellyfish'?'开启水母演练（K）；伞态读来弹后换层或裁流；神谕态前袖贴住同一具机壳 0.65 秒，再裁流，脱离则落空':characterId==='b_chameleon'?'开启或退出变色龙演练。兽形读蓄射后选弹舌或侧让；人形在拐角用窄口针和实镜（K）':characterId==='b_elephant'?'进入冰震巨柱演练：猛犸调整低空路线；双盾泰坦先停稳再守住近侧（K）':characterId==='b_bat'?'开启/退出暗夜巨蝠实战演练；夜猎者读线和收势；伯爵用实剑、声核与披幕控距（K）':'开启/关闭赛博坦敌机围剿实战演练：支持离子巨炮锁敌射击、重刃斩击、破盾连击与完美闪避 (快捷键 K)'}
                className={`flex items-center gap-1 rounded border px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  combatMode
                    ? 'bg-rose-500 text-white border-rose-300 shadow-sm'
                    : 'bg-slate-900 hover:bg-slate-800 border-rose-500/55 text-rose-300 hover:text-white'
                }`}
              >
                <Target className="w-3.5 h-3.5" />
                <span>{combatMode ? '实战演练中 [K]' : '战斗演练 [K]'}</span>
              </button>

              <button
                type="button"
                onClick={onToggleTacticalScanner}
                aria-pressed={tacticalScannerEnabled}
                data-testid="tactical-scanner-toggle"
                title="开启/关闭实时机械关节三维坐标战术扫描叠层，映射 MultibodyTelemetryRingBuffer 环形遥测缓冲 (快捷键 N)"
                className={`flex items-center gap-1 rounded border px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  tacticalScannerEnabled
                    ? 'bg-sky-500/20 border-sky-400/70 text-sky-300 shadow-sm'
                    : 'bg-slate-900 hover:bg-slate-800 border-slate-700/80 text-slate-300 hover:text-white'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>战术扫描 [N]</span>
              </button>

              <button
                type="button"
                onClick={onToggleLabOpen}
                aria-expanded={labOpen}
                title="展开/收起 IMAX 电影光学、CAE 科研多物理场仿真与动力学示波器抽屉 (快捷键 E)"
                className={`flex items-center gap-1 rounded border px-2 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  labOpen
                    ? 'bg-sky-400 text-slate-950 border-sky-300 shadow-sm'
                    : 'bg-slate-900 hover:bg-slate-800 border-sky-400/60 text-sky-300 hover:text-white'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>⚙️ 工程实验舱 [E]</span>
              </button>

              <button
                type="button"
                onClick={onToggleMute}
                aria-pressed={!muted}
                aria-label={muted ? '开启音效 (M)' : '静音音效 (M)'}
                className="rounded bg-slate-900 hover:bg-slate-800 border border-slate-700/70 p-1.5 text-slate-300 hover:text-white transition-colors"
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span className="ml-1">{muted ? "开启音效" : "音效已开"}</span>
              </button>

              <button
                type="button"
                onClick={onToggleHudHidden}
                aria-label="隐藏全部界面 (H)"
                className="flex items-center gap-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700/70 px-2 py-1 text-xs text-slate-300 hover:text-white transition-colors whitespace-nowrap"
              >
                <EyeOff className="w-3.5 h-3.5" />
                <span>隐藏 UI (H)</span>
              </button>
            </div>

            {(flightMode||characterId==='j_stegosaurus'||characterId==='m_crab'||characterId==='m_octopus'||characterId==='sh_zhuque'||characterId==='spider'||characterId==='grimlock'||characterId==='devastator'||characterId==='superion'||characterId==='bumblebee'||characterId==='optimus'||characterId==='b_kangaroo'||characterId==='b_tiger'||characterId==='b_panda'||characterId==='b_chimp'||characterId==='b_crocodile'||characterId==='i_dragonfly'||characterId==='b_bat'||characterId==='b_elephant'||characterId==='b_chameleon'||characterId==='m_jellyfish'||characterId==='j_triceratops') && (
              <div
                role="group"
                aria-label={characterId==='j_stegosaurus'?'剑龙地面方向与剑豪选鞘侧':characterId==='sh_zhuque'?'朱雀悬翼和地面方向':characterId==='spider'?'机械蜘蛛八足移动':characterId==='grimlock'?'钢锁地面重踏及领脚方向':characterId==='devastator'?'大力神传动与作业侧':characterId==='superion'?'飞行太保巡航与选择侧':characterId==='bumblebee'?'大黄蜂地面动力和拳台选侧':characterId==='optimus'?'擎天柱移动方向':characterId==='b_kangaroo'?'袋鼠前后移、调向及选跟':characterId==='b_tiger'?'猛虎贴地进退、调向及换领掌':characterId==='b_panda'?'铁甲熊猫贴地进退、转向和握杆选侧':characterId==='b_chimp'?'金刚银背地面进退、转向和选侧':characterId==='b_crocodile'?'重鳄定巷和低行方向':characterId==='i_dragonfly'?'苍翼蜻蜓推进、选侧与对角翼刹':characterId==='j_triceratops'?'三角龙选眉、转门与地面列阵':characterId==='m_jellyfish'?'深渊水母换层侧与脉游前后':characterId==='b_chameleon'?'变色龙视窗侧选择和低走':characterId==='b_elephant'?'冰震巨柱两侧选择与柱步':characterId==='b_bat'?'巨蝠动作侧向与飞行滑翔':characterId==='m_octopus'?'章鱼海底平移与深海巡游':characterId==='m_crab'?'底栖横移与铰锁制动':'高空飞行空域切换与穿云加力'}
                data-testid="flight-atmosphere-bar"
                className="flex flex-wrap items-center justify-end gap-1 rounded bg-[#050c1a]/92 px-1.5 py-1 border border-sky-400/45 shadow-sm"
              >
                {characterId!=='b_kangaroo'&&characterId!=='b_tiger'&&characterId!=='b_panda'&&characterId!=='b_chimp'&&(
                  [
                    {
                      id: 'supersonic_stratosphere' as const,
                      label: '晨曦平流层',
                      testId: 'flight-sky-stratosphere',
                      activeClass: 'bg-sky-400 text-slate-950 border-sky-200',
                    },
                    {
                      id: 'midnight_eclipse_canyon' as const,
                      label: '暗夜蚀月穹',
                      testId: 'flight-sky-midnight',
                      activeClass: 'bg-violet-400 text-slate-950 border-violet-200',
                    },
                    {
                      id: 'celestial_golden_clouds' as const,
                      label: '霞光仙云海',
                      testId: 'flight-sky-celestial',
                      activeClass: 'bg-amber-400 text-slate-950 border-amber-200',
                    },
                  ] as const
                ).filter(() => characterId!=='sh_zhuque'&&characterId!=='spider'&&characterId!=='grimlock'&&characterId!=='devastator'&&characterId!=='bumblebee'&&characterId!=='optimus'&&characterId!=='b_crocodile'&&characterId!=='j_stegosaurus'&&characterId!=='m_octopus'&&characterId!=='m_crab'&&characterId!=='cyber_falcon'&&characterId!=='b_rhino'&&characterId!=='b_shark'&&characterId!=='b_scorpion'&&characterId!=='b_bat'&&characterId!=='b_elephant'&&characterId!=='b_chameleon'&&characterId!=='m_jellyfish'&&characterId!=='j_triceratops').map((sky) => {
                  const effectiveTheme = flightSkyTheme ?? getAerialAtmosphereTheme(characterId);
                  const isActive = effectiveTheme === sky.id;
                  return (
                    <button
                      key={sky.id}
                      type="button"
                      onClick={() => onSelectFlightSkyTheme(sky.id)}
                      aria-pressed={isActive}
                      data-testid={sky.testId}
                      className={`rounded border px-2 py-0.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                        isActive
                          ? `${sky.activeClass} shadow-sm`
                          : 'bg-slate-900/90 hover:bg-slate-800 border-slate-700/80 text-slate-300 hover:text-white'
                      }`}
                    >
                      {sky.label}
                    </button>
                  );
                })}
                {(characterId==='m_crab'||characterId==='m_octopus'||characterId==='sh_zhuque'||characterId==='j_pteranodon'||characterId==='j_allosaurus'||characterId==='j_dilophosaurus'||characterId==='j_parasaurolophus'||characterId==='j_ankylosaurus'||characterId==='j_velociraptor'||characterId==='j_spinosaurus')&&(['left','forward','back','right'] as const).map((dir,i)=>(
                  <button key={dir} type="button" aria-label={(characterId==='m_octopus'?['保持左移','保持前移','保持后移','保持右移']:characterId==='m_crab'?['保持左转','保持正向横移','保持反向横移','保持右转']:['保持左转','保持前进','保持后退','保持右转'])[i]}
                    aria-keyshortcuts={['A','W','S','D'][i]} data-testid={(characterId==='m_crab'?'crab':characterId==='m_octopus'?'octopus':characterId==='sh_zhuque'?'zhuque':characterId==='j_pteranodon'?'ptera':characterId==='j_allosaurus'?'allo':characterId==='j_dilophosaurus'?'dilo':characterId==='j_parasaurolophus'?'parasaur':characterId==='j_ankylosaurus'?'ankylo':characterId==='j_spinosaurus'?'spino':'raptor')+'-pilot-'+dir}
                    className="touch-none select-none min-h-9 min-w-9 rounded border border-teal-500/55 bg-teal-950 px-1.5 text-xs text-amber-100"
                    onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);forgeHandleRef.current?.holdRaptorDirection(dir,true,e.pointerId);}}
                    onPointerUp={e=>forgeHandleRef.current?.holdRaptorDirection(dir,false,e.pointerId)}
                    onPointerCancel={e=>forgeHandleRef.current?.holdRaptorDirection(dir,false,e.pointerId)}
                    onLostPointerCapture={e=>forgeHandleRef.current?.holdRaptorDirection(dir,false,e.pointerId)}>
                    {['左','前','后','右'][i]}
                  </button>
                ))}
                {characterId==='j_brachiosaurus'&&(['left','forward','back','right'] as const).map((dir,i)=>(
                  <button key={dir} type="button" aria-label={['保持左转','保持前进','保持后退','保持右转'][i]}
                    aria-keyshortcuts={['A','W','S','D'][i]} data-testid={'brachio-pilot-'+dir}
                    className="touch-none select-none min-h-9 min-w-9 rounded border border-emerald-500/55 bg-emerald-950 px-1.5 text-xs text-amber-100"
                    onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);forgeHandleRef.current?.holdBrachiosaurusDirection(dir,true,e.pointerId);}}
                    onPointerUp={e=>forgeHandleRef.current?.holdBrachiosaurusDirection(dir,false,e.pointerId)}
                    onPointerCancel={e=>forgeHandleRef.current?.holdBrachiosaurusDirection(dir,false,e.pointerId)}
                    onLostPointerCapture={e=>forgeHandleRef.current?.holdBrachiosaurusDirection(dir,false,e.pointerId)}>
                    {['左','前','后','右'][i]}
                  </button>
                ))}
                {characterId==='skydragon'&&(['left','forward','back','right'] as const).map((dir,i)=>(
                  <button key={dir} type="button" aria-label={['保持左转','保持前进','保持后退','保持右转'][i]}
                    aria-keyshortcuts={['A','W','S','D'][i]} data-testid={'sky-pilot-'+dir}
                    className="touch-none select-none min-h-9 min-w-9 rounded border border-amber-500/55 bg-amber-950 px-1.5 text-xs text-amber-100"
                    onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);forgeHandleRef.current?.holdSkyDragonDirection(dir,true,e.pointerId);}}
                    onPointerUp={e=>forgeHandleRef.current?.holdSkyDragonDirection(dir,false,e.pointerId)}
                    onPointerCancel={e=>forgeHandleRef.current?.holdSkyDragonDirection(dir,false,e.pointerId)}
                    onLostPointerCapture={e=>forgeHandleRef.current?.holdSkyDragonDirection(dir,false,e.pointerId)}>
                    {['左','前','后','右'][i]}
                  </button>
                ))}
                {characterId==='j_stegosaurus'&&(['left','forward','back','right'] as const).map((dir,i)=>(
                  <button key={dir} type="button" aria-label={['转左并选鞘侧','保持前进','保持后退','转右并选鞘侧'][i]}
                    aria-keyshortcuts={['A','W','S','D'][i]} data-testid={'stego-pilot-'+dir}
                    className="touch-none select-none min-h-9 min-w-9 rounded border border-orange-500/55 bg-orange-950 px-1.5 text-xs text-orange-100"
                    onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);forgeHandleRef.current?.holdStegoDirection(dir,true,e.pointerId);}}
                    onPointerUp={e=>forgeHandleRef.current?.holdStegoDirection(dir,false,e.pointerId)}
                    onPointerCancel={e=>forgeHandleRef.current?.holdStegoDirection(dir,false,e.pointerId)}
                    onLostPointerCapture={e=>forgeHandleRef.current?.holdStegoDirection(dir,false,e.pointerId)}>
                    {['左','前','后','右'][i]}
                  </button>
                ))}
                {(characterId==='spider'||characterId==='grimlock'||characterId==='devastator'||characterId==='superion'||characterId==='bumblebee'||characterId==='optimus'||characterId==='b_kangaroo'||characterId==='b_tiger'||characterId==='b_panda'||characterId==='b_chimp'||characterId==='b_crocodile'||characterId==='i_dragonfly'||characterId==='b_bat'||characterId==='b_elephant'||characterId==='b_chameleon'||characterId==='m_jellyfish'||characterId==='j_triceratops')&&(['left','forward','back','right'] as const).map((dir,i)=>(
                  <button key={dir} type="button" aria-label={['左侧动作与左转','保持前进','保持后退','右侧动作与右转'][i]}
                    data-testid={characterId==='b_kangaroo'?'roo-pilot-'+dir:characterId==='b_tiger'?'tiger-pilot-'+dir:characterId==='b_panda'?'panda-pilot-'+dir:characterId==='b_chimp'?'chimp-pilot-'+dir:characterId==='m_jellyfish'?`jelly-pilot-${dir}`:undefined}
                    aria-keyshortcuts={['A','W','S','D'][i]}
                    disabled={!flightMode&&characterId!=='spider'&&characterId!=='optimus'&&(dir==='forward'||dir==='back')}
                    className="touch-none select-none min-h-9 min-w-9 rounded border border-fuchsia-500/50 bg-fuchsia-950 px-1.5 text-xs text-fuchsia-100 disabled:opacity-40"
                    onPointerDown={e=>{e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
                      (characterId==='spider'?forgeHandleRef.current?.holdSpiderSilkDirection:characterId==='grimlock'?forgeHandleRef.current?.holdGrimlockDirection:characterId==='devastator'?forgeHandleRef.current?.holdDevastatorDirection:characterId==='superion'?forgeHandleRef.current?.holdSuperionDirection:characterId==='bumblebee'?forgeHandleRef.current?.holdBeeDirection:characterId==='optimus'?forgeHandleRef.current?.holdOptimusDirection:characterId==='b_kangaroo'?forgeHandleRef.current?.holdRooDirection:characterId==='b_tiger'?forgeHandleRef.current?.holdTigerDirection:characterId==='b_panda'?forgeHandleRef.current?.holdPandaDirection:characterId==='b_chimp'?forgeHandleRef.current?.holdChimpDirection:characterId==='b_crocodile'?forgeHandleRef.current?.holdCrocDirection:characterId==='i_dragonfly'?forgeHandleRef.current?.holdDragonDirection:characterId==='j_triceratops'?forgeHandleRef.current?.holdTriDirection:characterId==='m_jellyfish'?forgeHandleRef.current?.holdJellyDirection:characterId==='b_chameleon'?forgeHandleRef.current?.holdChameleonDirection:characterId==='b_elephant'?forgeHandleRef.current?.holdElephantDirection:forgeHandleRef.current?.holdBatDirection)?.(dir,true,e.pointerId);}}
                    onPointerUp={e=>(characterId==='spider'?forgeHandleRef.current?.holdSpiderSilkDirection:characterId==='grimlock'?forgeHandleRef.current?.holdGrimlockDirection:characterId==='devastator'?forgeHandleRef.current?.holdDevastatorDirection:characterId==='superion'?forgeHandleRef.current?.holdSuperionDirection:characterId==='bumblebee'?forgeHandleRef.current?.holdBeeDirection:characterId==='optimus'?forgeHandleRef.current?.holdOptimusDirection:characterId==='b_kangaroo'?forgeHandleRef.current?.holdRooDirection:characterId==='b_tiger'?forgeHandleRef.current?.holdTigerDirection:characterId==='b_panda'?forgeHandleRef.current?.holdPandaDirection:characterId==='b_chimp'?forgeHandleRef.current?.holdChimpDirection:characterId==='b_crocodile'?forgeHandleRef.current?.holdCrocDirection:characterId==='i_dragonfly'?forgeHandleRef.current?.holdDragonDirection:characterId==='j_triceratops'?forgeHandleRef.current?.holdTriDirection:characterId==='m_jellyfish'?forgeHandleRef.current?.holdJellyDirection:characterId==='b_chameleon'?forgeHandleRef.current?.holdChameleonDirection:characterId==='b_elephant'?forgeHandleRef.current?.holdElephantDirection:forgeHandleRef.current?.holdBatDirection)?.(dir,false,e.pointerId)}
                    onPointerCancel={e=>(characterId==='spider'?forgeHandleRef.current?.holdSpiderSilkDirection:characterId==='grimlock'?forgeHandleRef.current?.holdGrimlockDirection:characterId==='devastator'?forgeHandleRef.current?.holdDevastatorDirection:characterId==='superion'?forgeHandleRef.current?.holdSuperionDirection:characterId==='bumblebee'?forgeHandleRef.current?.holdBeeDirection:characterId==='optimus'?forgeHandleRef.current?.holdOptimusDirection:characterId==='b_kangaroo'?forgeHandleRef.current?.holdRooDirection:characterId==='b_tiger'?forgeHandleRef.current?.holdTigerDirection:characterId==='b_panda'?forgeHandleRef.current?.holdPandaDirection:characterId==='b_chimp'?forgeHandleRef.current?.holdChimpDirection:characterId==='b_crocodile'?forgeHandleRef.current?.holdCrocDirection:characterId==='i_dragonfly'?forgeHandleRef.current?.holdDragonDirection:characterId==='j_triceratops'?forgeHandleRef.current?.holdTriDirection:characterId==='m_jellyfish'?forgeHandleRef.current?.holdJellyDirection:characterId==='b_chameleon'?forgeHandleRef.current?.holdChameleonDirection:characterId==='b_elephant'?forgeHandleRef.current?.holdElephantDirection:forgeHandleRef.current?.holdBatDirection)?.(dir,false,e.pointerId)}
                    onLostPointerCapture={e=>(characterId==='spider'?forgeHandleRef.current?.holdSpiderSilkDirection:characterId==='grimlock'?forgeHandleRef.current?.holdGrimlockDirection:characterId==='devastator'?forgeHandleRef.current?.holdDevastatorDirection:characterId==='superion'?forgeHandleRef.current?.holdSuperionDirection:characterId==='bumblebee'?forgeHandleRef.current?.holdBeeDirection:characterId==='optimus'?forgeHandleRef.current?.holdOptimusDirection:characterId==='b_kangaroo'?forgeHandleRef.current?.holdRooDirection:characterId==='b_tiger'?forgeHandleRef.current?.holdTigerDirection:characterId==='b_panda'?forgeHandleRef.current?.holdPandaDirection:characterId==='b_chimp'?forgeHandleRef.current?.holdChimpDirection:characterId==='b_crocodile'?forgeHandleRef.current?.holdCrocDirection:characterId==='i_dragonfly'?forgeHandleRef.current?.holdDragonDirection:characterId==='j_triceratops'?forgeHandleRef.current?.holdTriDirection:characterId==='m_jellyfish'?forgeHandleRef.current?.holdJellyDirection:characterId==='b_chameleon'?forgeHandleRef.current?.holdChameleonDirection:characterId==='b_elephant'?forgeHandleRef.current?.holdElephantDirection:forgeHandleRef.current?.holdBatDirection)?.(dir,false,e.pointerId)}>
                    {['左','前','后','右'][i]}
                  </button>
                ))}
                {(characterId==='b_shark'||characterId==='b_scorpion')&&(['left','forward','back','right'] as const).map((dir,i)=>(
                  <button key={dir} type="button" aria-label={['左转向','保持前进','保持后退','右转向'][i]} aria-keyshortcuts={['A','W','S','D'][i]}
                    className="touch-none select-none min-h-9 min-w-9 rounded border border-cyan-500/55 bg-sky-950 px-1.5 text-xs text-cyan-100"
                    onPointerDown={e=>{
                      e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);
                      forgeHandleRef.current?.holdSharkDirection(dir,true,e.pointerId);
                    }}
                    onPointerUp={e=>forgeHandleRef.current?.holdSharkDirection(dir,false,e.pointerId)}
                    onPointerCancel={e=>forgeHandleRef.current?.holdSharkDirection(dir,false,e.pointerId)}
                    onLostPointerCapture={e=>forgeHandleRef.current?.holdSharkDirection(dir,false,e.pointerId)}>
                    {['左','前','后','右'][i]}
                  </button>
                ))}
                {characterId==='b_rhino'&&(['left','forward','back','right'] as const).map((dir,i)=>(
                  <button key={dir} type="button" aria-label={['左向','保持前进','保持后退','右向'][i]}
                    aria-keyshortcuts={['A','W','S','D'][i]} className="touch-none select-none min-h-9 min-w-9 rounded border border-amber-500/55 bg-amber-950 px-1.5 text-xs text-amber-100"
                    onPointerDown={(e)=>{
                      e.preventDefault();
                      e.currentTarget.setPointerCapture(e.pointerId);
                      forgeHandleRef.current?.holdRhinoDirection(dir,true,e.pointerId);
                    }}
                    onPointerUp={(e)=>forgeHandleRef.current?.holdRhinoDirection(dir,false,e.pointerId)}
                    onPointerCancel={(e)=>forgeHandleRef.current?.holdRhinoDirection(dir,false,e.pointerId)}
                    onLostPointerCapture={(e)=>forgeHandleRef.current?.holdRhinoDirection(dir,false,e.pointerId)}>
                    {['左','前','后','右'][i]}
                  </button>
                ))}
                {characterId==='cyber_falcon'&&(['left','forward','back','right'] as const).map((dir,i)=>(
                  <button key={dir} type="button" aria-label={['左倾','前进','后退','右倾'][i]} aria-keyshortcuts={['A','W','S','D'][i]}
                    className="touch-none select-none min-h-8 min-w-8 rounded border border-cyan-500/50 bg-sky-950 px-1.5 text-[11px] text-cyan-100"
                    onPointerDown={(e)=>{
                      e.preventDefault();
                      e.currentTarget.setPointerCapture(e.pointerId);
                      forgeHandleRef.current?.holdFalconDirection(dir,true);
                    }}
                    onPointerUp={()=>forgeHandleRef.current?.holdFalconDirection(dir,false)}
                    onPointerCancel={()=>forgeHandleRef.current?.holdFalconDirection(dir,false)}
                    onLostPointerCapture={()=>forgeHandleRef.current?.holdFalconDirection(dir,false)}
                    onBlur={()=>forgeHandleRef.current?.holdFalconDirection(dir,false)}>
                    {['左','前','后','右'][i]}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={onTriggerFlightBoost}
                  disabled={(characterId==='devastator'||characterId==='superion'||characterId==='bumblebee'||characterId==='b_kangaroo'||characterId==='b_tiger'||characterId==='b_panda'||characterId==='b_chimp'||characterId==='b_crocodile'||characterId==='i_dragonfly'||characterId==='b_bat'||characterId==='b_elephant'||characterId==='b_chameleon'||characterId==='m_jellyfish'||characterId==='j_triceratops')&&!flightMode}
                  data-testid="flight-sonic-boost-btn"
                  title={characterId==='spider'?'交替足制动；W/S 可随时继续行走':characterId==='grimlock'?'逐只实脚后撤收回重心，不是喷射加力；未腾空':characterId==='devastator'?'地面传动开启且底座减速后才可差动摆位':characterId==='superion'?'巡航中按住前进/W，再点加力，须已有真实来速':characterId==='j_stegosaurus'?'巡航站稳后收窄骨板，加速并抬高（B）':characterId==='m_octopus'?'巡游中松开前后键，垂直排水原地短暂上浮（B）':characterId==='m_crab'?'横移运动时收起负重肢，强力减速后解锁（B）':characterId==='bumblebee'?'仅车态：W 建立至少 2.6 m/s 来速再借速氮推；升翼稳，收翼行程更长':characterId==='optimus'?'车态冲撞、人形前冲；方向键直接行进':characterId==='b_kangaroo'?'用实际来速制动；双脚落定，没有冲量就拒绝':characterId==='b_tiger'?'有真实来速才能逆止，双形不飞行':characterId==='b_panda'?'只有已有来速才可逆步停势，不飞行':characterId==='b_chimp'?'有真实来速才制步，不喷射或加速':characterId==='b_crocodile'?'B 仅已有低行来速时用斜对脚短促楔停，不冲刺':characterId==='i_dragonfly'?'有实际来速时以对角翼急刹，不加速；松方向后重新给速':characterId==='j_triceratops'?'地面行进已经有来速时，点 B 进入带盾制动，收住腿和角。没有加速':characterId==='m_jellyfish'?'已用脉游建立来速后，松开前后再点 B 松伞漂行；没有额外加速':characterId==='b_chameleon'?'先前行再点 B，继续保持前后键，把推进转为已选侧的贴地横步。不是冲刺或飞行':characterId==='b_elephant'?'已行进时点 B 收低柱步、缩窄每步抬脚高度，不冲刺或起飞':characterId==='b_bat'?'已飞行建立前向来速，松开前进后立即点 B，保持膜翼展开并降低高度滑翔':characterId==='b_scorpion'?'仅在地面移动时点 B，收甲并交换对角足，不停步、不离地':characterId==='b_shark'?'尾鳍推进中保持前进并先建立速度，再点 B 加压':characterId==='b_rhino'?'移动中拖闸停步，B；不加速、不切形态':characterId==='cyber_falcon'?'巡航中按住前进方向／W，再点加力（B），松开可正常减速':'触发瞬时超音速穿云加力、气浪冲击与动态模糊脉冲 (快捷键 B)'}
                  className="flex items-center gap-1 rounded border border-cyan-300/70 bg-cyan-500/20 hover:bg-cyan-400 hover:text-slate-950 px-2 py-0.5 text-[11px] font-semibold text-cyan-200 transition-colors whitespace-nowrap"
                >
                  <Zap className="w-3 h-3" />
                  <span>{characterId==='spider'?'八足制动 [B]':characterId==='grimlock'?'两步离口 [B]':characterId==='devastator'?'差动摆位 [B]':characterId==='superion'?'双喷补速 [B]':characterId==='j_stegosaurus'?'收板加速 [B]':characterId==='m_octopus'?'浮力脉冲 [B]':characterId==='m_crab'?'铰锁制动 [B]':characterId==='bumblebee'?'借速氮推 [B]':characterId==='optimus'?'重装冲撞 [B]':characterId==='b_kangaroo'?'双足落定 [B]':characterId==='b_tiger'?'落足逆止 [B]':characterId==='b_panda'?'逆步停势 [B]':characterId==='b_chimp'?'交足制步 [B]':characterId==='b_crocodile'?'反步楔停 [B]':characterId==='i_dragonfly'?'对角咬速 [B]':characterId==='j_triceratops'?'靠盾收步 [B]':characterId==='m_jellyfish'?'松伞漂行 [B]':characterId==='b_chameleon'?'侧枝低走 [B]':characterId==='b_elephant'?'收柱贴地 [B]':characterId==='b_bat'?'伸膜滑翔 [B]':characterId==='b_scorpion'?'换对角足 [B]':characterId==='b_shark'?'尾桨加压 [B]':characterId==='b_rhino'?'拖闸制动 [B]':characterId==='cyber_falcon'?'收翼加力 [B]':'穿云加力 [B]'}</span>
                </button>
              </div>
            )}

            {/* 7 ILM Cinema Camera Presets */}
            <div
              role="group"
              aria-label="七组光魔电影机位选择"
              className="flex flex-wrap items-center gap-1 rounded bg-[#04070e] p-0.5 border border-slate-800"
            >
              {CAM_PRESETS.map((c) => {
                const isActive = !showcaseActive && activeCameraPreset === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    title={c.title}
                    onClick={() => forgeHandleRef.current?.setCameraPreset(c.id)}
                    className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-sky-500/20 text-sky-300 border border-sky-400/55'
                        : 'text-slate-300 hover:text-sky-300 hover:bg-slate-800/80 border border-transparent'
                    }`}
                  >
                    <Camera className="w-3 h-3" />
                    <span>{c.label}</span>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>

        {/* Tactical Combat Arena Ribbon (only visible when Combat Mode [K] is active) */}
        {combatMode && combatHud && (
          <section
            aria-label="赛博坦敌机围剿实战战况栏"
            data-testid="combat-hud-ribbon"
            className="pointer-events-auto mx-auto mt-1.5 flex flex-col items-center gap-1"
          >
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-md border border-rose-500/50 bg-[#070b15]/92 px-3 py-1.5 shadow-lg">
              <span className="rounded bg-rose-500/20 border border-rose-400/50 px-1.5 py-0.5 font-mono text-[11px] font-bold text-rose-300">
                WAVE {String(combatHud.wave).padStart(2, '0')}
              </span>

              <div className="flex items-center gap-1 text-xs text-slate-200 font-semibold">
                <span className="text-slate-400">敌机</span>
                <span data-testid="combat-alive-count" className="font-mono text-rose-300">
                  {combatHud.aliveCount}/{combatHud.totalWaveCount}
                </span>
              </div>

              <span className="text-slate-600" aria-hidden>
                |
              </span>

              <div className="flex items-center gap-1 text-xs font-semibold">
                <span className="text-slate-400">积分</span>
                <span data-testid="combat-score" className="font-mono text-amber-300">
                  {combatHud.score.toLocaleString()}
                </span>
                {combatHud.combo > 0 && (
                  <span
                    data-testid="combat-combo"
                    className="ml-0.5 rounded bg-amber-400/20 border border-amber-300/60 px-1 font-mono text-[10.5px] font-bold text-amber-300"
                  >
                    {combatHud.comboRank} · {combatHud.combo}x
                  </span>
                )}
              </div>

              <span className="text-slate-600" aria-hidden>
                |
              </span>

              <div className="flex items-center gap-1.5 text-xs">
                <Shield className={`w-3.5 h-3.5 ${combatHud.guardActive ? 'text-cyan-300 animate-pulse' : 'text-sky-400'}`} />
                <div className="w-14 h-2 rounded-sm bg-slate-800 overflow-hidden border border-slate-700">
                  <div
                    className="h-full bg-sky-400 transition-all duration-150"
                    style={{
                      width: `${Math.max(0, Math.min(100, (combatHud.playerShield / Math.max(1, combatHud.playerMaxShield)) * 100))}%`,
                    }}
                  />
                </div>
                <span className="font-mono text-[11px] text-sky-300">
                  {combatHud.playerShield}%
                </span>
              </div>

              <div className="flex items-center gap-1 text-xs" title={characterId==='j_ankylosaurus'?'命中、破甲或击倒累计战斗蓄能。另有 R 机械压，不是同一条':characterId==='j_spinosaurus'?'实体命中、破盾破甲或击倒才充能；满格再 R 定铰后可翻潮':characterId==='spider'?'X、F 和首次蛛网捕获获得能量；T 消耗 100，O 使用同一八矛终结':characterId==='grimlock'?'工具有效贴近或短喷命中积能；统领形充满后可用双臂合压':characterId==='devastator'?'实体工具接触而非空挥会充能，满格时可用真实左滚筒':characterId==='superion'?'实体穿线、机腹短脉冲有效命中、前缘碰弹积蓄；满格后只改变实翼碰到的单机高度':characterId==='bumblebee'?'用真的探拳弹出、交叉拳和短针耗盾蓄能；满格可以起身上勾':characterId==='optimus'?'X、F、R 命中蓄能；T 消耗 100 能量释放矩阵终结，O 为同一入口':characterId==='j_triceratops'?'兽形 T 实眉角命中或人形 F 真实卸盾可蓄能；O 满格时必须先用左实盾接到来弹才打开右钻':characterId==='m_jellyfish'?'伞态 T 实丝接触，或神谕 F 确实压低仍可下降的敌机可积攒蓄能；满格神谕可开启两段升流':characterId==='b_chameleon'?'兽形实舌接触、或人形 F 磨损未耗尽目镜可积攒蓄能。满格并在人形开启两段螺旋镜':characterId==='b_elephant'?'蓄能达到100%时可为泰坦开启双盾楔门':'通过命中、破甲、闪避与弹反积攒超载能量，满100%解锁星核超载必杀'}>
                <Flame className={`w-3.5 h-3.5 ${combatHud.overdriveReady ? 'text-amber-300 animate-pulse' : 'text-amber-500/80'}`} />
                <div className="w-14 h-2 rounded-sm bg-slate-800 overflow-hidden border border-amber-500/45">
                  <div
                    data-testid="combat-overdrive-bar"
                    className={`h-full transition-all duration-150 ${combatHud.overdriveReady ? 'bg-amber-300' : 'bg-amber-500'}`}
                    style={{ width: `${Math.max(0, Math.min(100, combatHud.overdrivePct))}%` }}
                  />
                </div>
                <span data-testid="combat-overdrive-pct" className="font-mono text-[11px] text-amber-300">
                  {combatHud.overdrivePct}%
                </span>
              </div>

              {combatHud.lockedTargetName && (
                <>
                  <span className="text-slate-600" aria-hidden>
                    |
                  </span>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span className="text-amber-300 font-semibold">
                      锁定: {combatHud.lockedTargetName}
                    </span>
                    <span className="font-mono text-rose-300">HP {combatHud.lockedTargetHpPct}%</span>
                    {combatHud.lockedTargetShieldPct > 0 && (
                      <span className="font-mono text-cyan-300">
                        盾 {combatHud.lockedTargetShieldPct}%
                      </span>
                    )}
                  </div>
                </>
              )}

              <div className="flex flex-wrap items-center gap-1 ml-1">
                <button
                  type="button"
                  onClick={onFireLockedIonCannon}
                  data-testid="combat-lock-fire-btn"
                  title={characterId==='sh_zhuque'?'实喙或腕上灯剑接触':characterId==='j_pteranodon'?'兽形真喙接触；人形从实体出弦口发短程虚构流矢':characterId==='j_allosaurus'?'实颚／握架接触，不记靶、不会自动转向':characterId==='j_dilophosaurus'?'兽形短颚或机形扇骨用实际接触，非锁定':characterId==='j_parasaurolophus'?'宽鸭喙或机形握架实体接触，不锁定':characterId==='j_ankylosaurus'?'短吻或左楔盾实物贴壳，不锁定':characterId==='j_spinosaurus'?'长吻或短柄接触军演靶，不自动追向':characterId==='j_velociraptor'?'兽形低颌、机形短腕需实际贴到机壳，不锁定':characterId==='j_brachiosaurus'?'兽形颌与冠实际接触；机形所见轨口沿当前手调角度发短脉冲。不锁敌':characterId==='skydragon'?'从实际龙口出发的有限短程脉冲，不锁定追踪':characterId==='spider'?'向前射出穿甲蛛丝；命中伤害并短时减速':characterId==='grimlock'?'短脉冲从真咽口发出；射程有限，只灼无盾外壳，不锁敌或追踪':characterId==='devastator'?'用实际吊臂头抵到目标才触发，只转真实吊臂，不射击和追踪':characterId==='superion'?'由真实机腹/右臂短炮沿手调角度发出，不锁敌、不追踪；触壳时改其高度修正':characterId==='j_stegosaurus'?'锁定目标后，从实际骨板导轨发出一枚有限飞行的轨弹':characterId==='m_octopus'?'海皇左臂导管在实际锁敌方向短程破盾，不打生命值':characterId==='m_crab'?'人形左螯分两次打出楔钉，只有先后撞中同一目标才有伤害（F）':characterId==='bumblebee'?'同键盘 F。左腕按手动角发一枚短针，实际碰到有盾靶才减盾。不追踪，不扣血':characterId==='optimus'?'离子炮从实际炮口发射；默认瞄准前方锁定敌机，可手动调角':characterId==='b_chimp'?'实体前腕要碰到才点压；当前手选侧，不发炮，也不因锁定转向':characterId==='b_crocodile'?'右颚实落在正横向穿过的敌机才阻其本地横移，纵向和开火照常，充 23；不发炮':characterId==='i_dragonfly'?'右针实体贴到运动中的敌机才减其横渡并补18蓄能，不扣护盾或血；锁定只调朝向':characterId==='j_triceratops'?'右钻两齿实体接触：第一齿卸盾，再咬到同一架才继续伤害。转向锁靶不等于命中':characterId==='m_jellyfish'?'人形实体双袖压低仍可下降的敌机，接触才 +18。先选右侧可设低袖，锁定只帮转向，不发弹':characterId==='b_chameleon'?'人形从右臂实际针口发一枚有限针弹，确实磨损目镜才 +15 蓄能，不扣血盾。锁定也不追踪':characterId==='b_elephant'?'人形实盾边沿接触才托高敌机巡行一层，不扣血盾；锁定仅协助转向':characterId==='b_bat'?'人形右爪真实声核。手动偏航或由锁靶键选择目标；只有直接贴到目标才剥盾，不伤生命':characterId==='b_scorpion'?'机甲形态锁敌后用高架针，实际贴中目标才压损目镜和延迟射击':characterId==='b_shark'?'人形实颚臂接触才压损目镜并短时锁深；不射击、不扣血盾':characterId==='b_rhino'?'人形；以两个实筒交错发出四发有限行程弹，锁定不保证命中':characterId==='cyber_falcon'?'双眼测绘视锥内的锁定靶，七秒标记，不发射（F）':'自动计算仰角与偏航角锁定敌机并发射蓄力离子巨炮'}
                  className="flex items-center gap-1 rounded bg-cyan-400 hover:bg-cyan-300 text-slate-950 px-2 py-0.5 text-[11px] font-bold transition-colors whitespace-nowrap"
                >
                  <Zap className="w-3 h-3" />
                  <span>{characterId==='sh_zhuque'?'点朱 [F]':characterId==='j_pteranodon'?'真喙／短弦 [F]':characterId==='j_allosaurus'?'实颚／握架 [F]':characterId==='j_dilophosaurus'?'短颚／扇骨 [F]':characterId==='j_parasaurolophus'?'宽喙／握架 [F]':characterId==='j_ankylosaurus'?'短吻／楔盾 [F]':characterId==='j_spinosaurus'?'扣吻／点柄 [F]':characterId==='j_velociraptor'?'低颌／短腕 [F]':characterId==='j_brachiosaurus'?'顶颌／短轨 [F]':characterId==='skydragon'?'肩口短息 [F]':characterId==='spider'?'穿甲蛛丝 [F]':characterId==='grimlock'?'咽口短喷 [F]':characterId==='devastator'?'吊臂抵梁 [F]':characterId==='superion'?'机腹定线脉冲 [F]':characterId==='j_stegosaurus'?'锁敌轨弹 [F]':characterId==='m_octopus'?'锁敌水锤 [F]':characterId==='m_crab'?'锁敌楔钉 [F]':characterId==='bumblebee'?'短针蚀盾 [F]':characterId==='optimus'?'离子炮击 [F]':characterId==='b_chimp'?'短腕点压 [F]':characterId==='b_crocodile'?'锁靶扎口 [F]':characterId==='i_dragonfly'?'锁靶点针 [F]':characterId==='j_triceratops'?'锁靶卸盾 [F]':characterId==='m_jellyfish'?'锁靶压层 [F]':characterId==='b_chameleon'?'锁靶针弹 [F]':characterId==='b_elephant'?'锁靶盾托 [F]':characterId==='b_bat'?'锁靶声核 [F]':characterId==='b_scorpion'?'锁靶压针 [F]':characterId==='b_shark'?'锁靶颚臂 [F]':characterId==='b_rhino'?'双筒锁靶 [F]':characterId==='cyber_falcon'?'锁靶测绘 [F]':'锁敌巨炮 [F]'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => forgeHandleRef.current?.triggerSwordSlash()}
                  data-testid="combat-melee-btn"
                  title={characterId==='sh_zhuque'?'选侧跗节掠步，实体接触才计':characterId==='j_pteranodon'?'按选侧实际翼梁或弓缘掠过；不追踪':characterId==='j_allosaurus'?'挪肩后，以当前实体颚面／前缘接触才结算':characterId==='j_dilophosaurus'?'当前一侧扇缘真碰到才结算；不会自动转向':characterId==='j_parasaurolophus'?'换领侧前肢，实体接触才结算':characterId==='j_ankylosaurus'?'选承向后以实际肩侧甲片抵目标，脚没承重不结算':characterId==='j_spinosaurus'?'以侧步带动真前爪或柄头，接触才结算':characterId==='j_velociraptor'?'并步侧向切入，真镰趾或前臂碰到目标才结算':characterId==='j_brachiosaurus'?'兽形前柱、机形前托臂必须实际碰到目标，未碰到不伤害':characterId==='skydragon'?'尾段或武神的真风钩触到才生效':characterId==='spider'?'双刃两段攻击，命中损伤护盾和机体':characterId==='grimlock'?'实尾或左钳碰到才可多踏一步掉头；不改敌机或来弹':characterId==='devastator'?'实际斗唇接触时才增加工压，并不会改变敌机生命或巡行线':characterId==='superion'?'战机前缘擦到原来弹只改变到达时间，不改变速度、伤害或方向':characterId==='j_stegosaurus'?'从左髋拔出太刀，只在实刃碰到目标时伤害（X）':characterId==='m_octopus'?'两股外侧腕用实际吸盘接触剥损一个翼段，不扣生命值（X）':characterId==='m_crab'?'宽右螯接触敌机后横向推走，不夹击或扣血（X）':characterId==='bumblebee'?'首手拳真的碰到近处机体才可借力退一小步；不改敌机或来弹':characterId==='optimus'?'人形能量剑三段重斩；车态近距连撞，命中造成伤害并蓄能':characterId==='b_chimp'?'选侧移肩；实体前腕贴到才拨位，不扣血盾':characterId==='b_crocodile'?'只用左尾锤卡住正在从左边往外退的一架；来弹不变，不扣血盾':characterId==='i_dragonfly'?'女武神左镜擦到实弹方能借弹侧向退让；原弹保持活跃、轨迹及伤害不变':characterId==='j_triceratops'?'仅人形：倾转左盾，只有实体盾贴到外壳才改航，不扣血盾':characterId==='m_jellyfish'?'仅神谕人形。左实袖碰到现有来弹才缩短剩余时间；来弹仍可击中':characterId==='b_chameleon'?'实体右杆侧拨；贴到外壳才改变巡行摆动相位，无刃程或直接伤害':characterId==='b_elephant'?'选择左右侧。人形用实际戟背接触一架后把该机巡行线路向外推；不发剑气':characterId==='b_bat'?'人形左手实体剑短刺，只有实剑接触才改变单架目标的巡行纵距，不发剑气':characterId==='b_scorpion'?'单螯须实际接触一架，命中才令它改走外侧轨道；不扣血盾':characterId==='b_shark'?'人形左手实体锯接触才令敌下一发偏航，不直接伤害':characterId==='b_rhino'?'只向前路附近实际目标预转一侧；贴上侧甲才短暂停止横向跟随，不扣血、不停火':characterId==='cyber_falcon'?'仅空中人形；右腕实刃接触一发来弹才能截停，不打敌机':'挥动重刃施展三连斩波撕裂近中距敌机装甲 (快捷键 X)'}
                  className="flex items-center gap-1 rounded border border-amber-400/60 bg-amber-500/20 hover:bg-amber-400 hover:text-slate-950 text-amber-200 px-1.5 py-0.5 text-[11px] font-bold transition-colors whitespace-nowrap"
                >
                  <Swords className="w-3 h-3" />
                  <span>{characterId==='sh_zhuque'?'鹊胫掠步 [X]':characterId==='j_pteranodon'?'带翼贴过 [X]':characterId==='j_allosaurus'?'挪肩缘切 [X]':characterId==='j_dilophosaurus'?'斜走扫扇 [X]':characterId==='j_parasaurolophus'?'双肢切拍 [X]':characterId==='j_ankylosaurus'?'斜肩导压 [X]':characterId==='j_spinosaurus'?'借岸斜掠 [X]':characterId==='j_velociraptor'?'并步斜切 [X]':characterId==='j_brachiosaurus'?'低柱／低托 [X]':characterId==='skydragon'?'绕侧挑流 [X]':characterId==='spider'?'双刃猎杀 [X]':characterId==='grimlock'?'借尾转身 [X]':characterId==='devastator'?'斗唇吃劲 [X]':characterId==='superion'?'单翼压线 [X]':characterId==='j_stegosaurus'?'居合实刃 [X]':characterId==='m_octopus'?'吸盘掀甲 [X]':characterId==='m_crab'?'右螯横拨 [X]':characterId==='b_chimp'?'侧臂拨位 [X]':characterId==='b_crocodile'?'尾锤卡退 [X]':characterId==='i_dragonfly'?'偏镜放线 [X]':characterId==='j_triceratops'?'盾沿转线 [X]':characterId==='m_jellyfish'?'衣缘消耗 [X]':characterId==='b_chameleon'?'杆侧拨拍 [X]':characterId==='b_elephant'?'戟背拨道 [X]':characterId==='b_bat'?'实剑定距 [X]':characterId==='b_scorpion'?'锯螯改道 [X]':characterId==='b_shark'?'背锯偏航 [X]':characterId==='b_rhino'?'侧甲咬停 [X]':characterId==='cyber_falcon'?'单腕截弹 [X]':'重刃斩 [X]'}</span>
                </button>
                <button
                  type="button"
                  onClick={onTriggerCombatGuard}
                  data-testid="combat-guard-btn"
                  title={characterId==='b_kangaroo'?'尾轴下沉并收拢手臂，不免伤和反射':characterId==='b_tiger'?'双肩伏护与收爪，不免伤、不反射':characterId==='b_panda'?'原地伏抱和降低杆位，不免伤、不反弹':characterId==='j_dilophosaurus'?'撤当前动作、贴身收扇；真实扇面只挡一次该方向来弹':characterId==='j_parasaurolophus'?'收管瓣，取消自身声窗、剩余声波或动作；不挡敌弹':characterId==='j_ankylosaurus'?'有储压且入射真实擦到甲片才阻挡，非免伤或反射':characterId==='j_spinosaurus'?'降帆收轴，不改来弹轨迹、不免伤':characterId==='j_velociraptor'?'收拢两侧片甲，没有免伤、反射或额外充能':characterId==='j_brachiosaurus'?'收腹驻柱，没有免伤、盾反或额外充能':characterId==='skydragon'?'收动作轮廓，不免伤、反射或充能':characterId==='spider'?'折足防御，开启短暂格挡窗口':characterId==='grimlock'?'收颚、降髋、缩身；不是格挡、无敌或反击充能':characterId==='devastator'?'保持负载低姿，真实左滚筒和吊臂作配重，不挡弹':characterId==='superion'?'开翼反推卸去推进，不是盾牌，不免伤':characterId==='j_stegosaurus'?'叠甲承击：两片实甲挡住局部来弹并少量充盾（U）':characterId==='m_octopus'?'收腕侧喷，实际离开来弹航路；无格挡反射或无敌（U）':characterId==='m_crab'?'展开腹甲承受实际撞上的来弹，降低部分伤害，不弹反、不回盾（U）':characterId==='bumblebee'?'人形脚底不跳，肩与头压到低位，真躲开才不受伤，不生成任何格挡或无敌':characterId==='optimus'?'架臂防御，开启短暂格挡与反击窗口':characterId==='b_chimp'?'收肘低护，不反射、不减伤、不免伤':characterId==='b_crocodile'?'偏左肩撞到实弹才可提前接 F；原弹和伤害不变':characterId==='i_dragonfly'?'人形短时以实际左镜减速减伤，只有触碰的一发，没有全向保护':characterId==='j_triceratops'?'人形站稳后左盾防守，仅能挡住实际碰到盾面的第一弹。右方来弹照常':characterId==='m_jellyfish'?'扣起裙丝后上撤。真实位移不足仍会中弹，不开磁盾也不弹反':characterId==='b_chameleon'?'人形倾转螺旋实镜，最多改向一枚真的掠过镜缘的来弹；伤害不变，不免伤':characterId==='b_elephant'?'人形偏置一面实盾；最多让实际穿过盾面的第一发来弹减伤，未挡照常':characterId==='b_bat'?'收膜和尾足，确实向高处位移；未避开来弹仍受伤，无弹反护盾或无敌':characterId==='b_scorpion'?'双螯短时架起实物檐；只拦截撞到螯檐的来弹，未撞照常伤害':characterId==='b_shark'?'借鳍下压和实际翻舷避让，位移不足仍可中弹，不弹反或回血':characterId==='b_rhino'?'支撑靴实际贴地且来弹碰到本侧甲可存入蓄能，不减伤':characterId==='cyber_falcon'?'空中抱翼减速、短降后展翼。不弹反、免伤或加盾（U）':'开启 0.72 秒磁盾格挡窗口，弹反来袭敌方电浆弹并反震 120 伤害 +28% 蓄能 (快捷键 V)'}
                  className={`flex items-center gap-1 rounded border px-1.5 py-0.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                    combatHud.guardActive
                      ? 'bg-sky-400 text-slate-950 border-sky-200'
                      : 'border-sky-400/60 bg-sky-500/15 hover:bg-sky-400 hover:text-slate-950 text-sky-200'
                  }`}
                >
                  <Shield className="w-3 h-3" />
                  <span>{characterId==='sh_zhuque'?'折翎偏挡 [U]':characterId==='j_pteranodon'?'卸弦开膜 [U]':characterId==='j_allosaurus'?'开口脱载 [U]':characterId==='j_dilophosaurus'?'贴身屏护 [U]':characterId==='j_parasaurolophus'?'合瓣消音 [U]':characterId==='j_ankylosaurus'?'贴甲护棱 [U]':characterId==='j_spinosaurus'?'收帆让流 [U]':characterId==='j_velociraptor'?'收片掩身 [U/V]':characterId==='j_brachiosaurus'?'收腹驻柱 [U/V]':characterId==='skydragon'?'缩形收脊 [U]':characterId==='spider'?'折足防御 [U]':characterId==='grimlock'?'缩颈藏身 [U]':characterId==='devastator'?'反衡配重 [U]':characterId==='superion'?'开翼卸速 [U]':characterId==='j_stegosaurus'?'叠甲承击 [U]':characterId==='m_octopus'?'侧喷避流 [U]':characterId==='m_crab'?'腹甲挡伤 [U]':characterId==='bumblebee'?'沉肩让高 [U]':characterId==='optimus'?'装甲防御 [U]':characterId==='b_kangaroo'?'尾轴收架 [U]':characterId==='b_tiger'?'收爪伏护 [U]':characterId==='b_panda'?'扣杆低抱 [U]':characterId==='b_chimp'?'收肘低护 [U]':characterId==='b_crocodile'?'偏肩借载 [U]':characterId==='i_dragonfly'?'左镜咬角 [U]':characterId==='j_triceratops'?'左盾守口 [U]':characterId==='m_jellyfish'?'扣裙上撤 [U]':characterId==='b_chameleon'?'斜镜借线 [U]':characterId==='b_elephant'?'偏盾挡线 [U]':characterId==='b_bat'?'收足上潜 [U]':characterId==='b_scorpion'?'双螯檐护 [U]':characterId==='b_shark'?'翻鳍压舷 [U]':characterId==='b_rhino'?'提靴撑驻 [U]':characterId==='cyber_falcon'?'抱翼卸速 [U]':'弹反 [V]'}</span>
                </button>
                <button
                  type="button"
                  onClick={onTriggerCombatOverdrive}
                  disabled={!combatHud.overdriveReady}
                  data-testid="combat-overdrive-btn"
                  title={characterId==='b_kangaroo'?'满额后两段实体回弹，不重复结算同一对手':characterId==='b_tiger'?'满额后先后出两侧真爪；同一对手不得重复结算':characterId==='b_panda'?'满额后轮换两端实竹，真接触才结算，同架不重复':characterId==='j_velociraptor'?'满格且 R 有效，用实体反向两拍；没有同架重复伤害':characterId==='j_brachiosaurus'?'满格且 R 定线仍有效；实颈或实轨两拍，不追踪、不重复命中同一架':characterId==='skydragon'?'满格并保留同形有效脊线时，左右两段分别通过实际肢体判定':characterId==='spider'?'与 T 相同：两态八矛终结；消耗 100 能量，无需先布网':characterId==='grimlock'?'仅统领形满格；两足支撑，双臂要逼到同一架的实体位置':characterId==='devastator'?'统领形态满格、真实支撑稳定，才可用实际左滚筒压一架':characterId==='superion'?'两形态满格、巡航且余高足时才可用；实翼触碰后暂把对手送入高/低邻层，取决于 Q，不伤血甲':characterId==='bumblebee'?'人形满格：实际方向的上勾拳若碰到机体且其存活，才造成一次短上浮；没有范围判定':characterId==='optimus'?'与 T 相同的矩阵终结；消耗 100 能量一次，车态先变为人形':characterId==='j_stegosaurus'?'人形满蓄能后由三片骨板投射实测范围，减速其中的低飞敌机':characterId==='m_octopus'?'满蓄能开启实测双虹吸流场，使穿流来弹改道但不消弹':characterId==='m_crab'?'满蓄能，用地落多足和两螯形成固定线，只推近身低飞敌机（O）':characterId==='b_chimp'?'满格交换两肩；各腕实触后分别结算，不追踪或保证命中':characterId==='b_crocodile'?'满格重装：先用左锤真实拨出一架，再以右颚碰到另一架卡住相邻巷。只碰一边不造成伤害':characterId==='i_dragonfly'?'满格人形：右针第一拍须实际贴到移动敌机，再选同一架实际碰到才出伤害':characterId==='j_triceratops'?'满格人形：先左盾碰到一发实际来弹，再沿右钻真实接触打出第二拍。没抓到来弹不产生伤害':characterId==='m_jellyfish'?'仅人形蓄满。先后两个实体袖缘各可将一架低处敌机往上送；不是范围震波，也不造成伤害':characterId==='b_chameleon'?'人形满蓄能，在两段不同朝向最多改向两枚碰到镜缘的来弹，空白不拦、伤害不变':characterId==='b_elephant'?'人形蓄满后收成两扇实盾；每面只挡实际撞上的一发，两盾之间仍有空隙':characterId==='b_bat'?'人形满蓄能，实际披膜经过准线才中止尚未发出的瞄准；已发出的来弹不变':characterId==='b_scorpion'?'机甲尾架且蓄能 100% 才放行；向上侧回的实际弧尖碰到目标才造成伤害':characterId==='b_shark'?'满蓄能后打开真实双侧鳃，只有穿过局部鳃窗的来弹一次性减速，伤害不变':characterId==='b_rhino'?'满蓄能人形，支撑靴落地再用胸钻接触推进，未碰到不伤害':characterId==='cyber_falcon'?'满蓄能且有未过期 F 标记；只压低穿过实翼下方的标记敌机，不扣血（O）':'超载蓄能满 100% 时释放全屏 28 米星核超载必杀，横扫 6 台敌机并回复 35% 护盾'}
                  className={`flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-bold transition-colors whitespace-nowrap ${
                    combatHud.overdriveReady
                      ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 border-amber-200 shadow-sm'
                      : 'bg-slate-900/70 text-slate-500 border-slate-700/70 cursor-not-allowed'
                  }`}
                >
                  <Flame className="w-3 h-3" />
                  <span>{characterId==='sh_zhuque'?'南宫双返 [O]':characterId==='j_pteranodon'?'双段落差 [O]':characterId==='j_allosaurus'?'收口再反切 [O]':characterId==='j_dilophosaurus'?'双门换手 [O]':characterId==='j_parasaurolophus'?'换管对位 [O]':characterId==='j_ankylosaurus'?'连架双落 [O]':characterId==='j_spinosaurus'?'双闸翻潮 [O]':characterId==='j_velociraptor'?'凸刃交换 [O]':characterId==='j_brachiosaurus'?'双段复测 [O]':characterId==='skydragon'?'合脊回潮 [O]':characterId==='spider'?'八矛终结 [T/O]':characterId==='grimlock'?'双臂合压 [O]':characterId==='devastator'?'滚筒压铠 [O]':characterId==='superion'?'交汇让层 [O]':characterId==='j_stegosaurus'?'骨板三锁':characterId==='m_octopus'?'双虹吸转流 [O]':characterId==='m_crab'?'多足拒马 [O]':characterId==='bumblebee'?'起身上勾 [O]':characterId==='optimus'?'矩阵终结 [T/O]':characterId==='b_kangaroo'?'双向簧序 [O]':characterId==='b_tiger'?'双肩回爪 [O]':characterId==='b_panda'?'两梢轮换 [O]':characterId==='b_chimp'?'两肩换承 [O]':characterId==='b_crocodile'?'交钳锁巷 [O]':characterId==='i_dragonfly'?'渐深卡针 [O]':characterId==='j_triceratops'?'承盾交钻 [O]':characterId==='m_jellyfish'?'双阶送返 [O]':characterId==='b_chameleon'?'双镜折角 [O]':characterId==='b_elephant'?'双盾楔门 [O]':characterId==='b_bat'?'合幕断续 [O]':characterId==='b_scorpion'?'尾架回弹 [O]':characterId==='b_shark'?'双鳃逆流闸 [O]':characterId==='b_rhino'?'驻靴钻进 [O]':characterId==='cyber_falcon'?'测绘尾流 [O]':'星核必杀'}</span>
                </button>
                <button
                  type="button"
                  onClick={onCycleCombatTarget}
                  data-testid="combat-cycle-target-btn"
                  title="切换下一个锁定敌机 (快捷键 Tab)"
                  className="rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-200 hover:text-amber-300 transition-colors whitespace-nowrap"
                >
                  切靶 [Tab]
                </button>
                <button
                  type="button"
                  onClick={onResetCombatEncounter}
                  aria-label="重置战斗波次"
                  title="重置至第 1 波并满充能量护盾"
                  className="rounded border border-slate-700 bg-slate-900 hover:bg-slate-800 p-1 text-slate-300 hover:text-white transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Per-Part Mechanical Armor Degradation Strip & Precision Sub-Part Lock Selector */}
            {combatHud.lockedTargetParts.length > 0 && (
              <div
                data-testid="combat-part-damage-strip"
                role="group"
                aria-label="锁定目标机械部位装甲损毁监控与精确瞄准"
                className="flex flex-wrap items-center justify-center gap-1.5 rounded-md border border-slate-700/75 bg-[#060a14]/90 px-2.5 py-1 text-[10.5px] shadow-md"
              >
                <span className="font-semibold text-slate-400 mr-0.5">部位装甲损毁:</span>
                {combatHud.lockedTargetParts.map((part) => {
                  const isFocused = combatHud.targetFocusPart === part.partId;
                  const barColor =
                    part.noiseStage >= 3
                      ? 'bg-rose-500'
                      : part.noiseStage === 2
                        ? 'bg-orange-400'
                        : part.noiseStage === 1
                          ? 'bg-amber-300'
                          : 'bg-emerald-400';
                  const textTone =
                    part.noiseStage >= 3
                      ? 'text-rose-300'
                      : part.noiseStage === 2
                        ? 'text-orange-300'
                        : part.noiseStage === 1
                          ? 'text-amber-200'
                          : 'text-emerald-300';
                  return (
                    <button
                      key={part.partId}
                      type="button"
                      data-testid={`combat-part-btn-${part.partId}`}
                      aria-pressed={isFocused}
                      onClick={() => onSelectCombatTargetPart(part.partId)}
                      title={`点击锁定 ${part.name} · 完整度 ${part.integrityPct}% (${part.stateLabel}) · 噪点磨损层级 T${part.noiseStage}`}
                      className={`flex items-center gap-1.5 rounded border px-1.5 py-0.5 transition-colors whitespace-nowrap ${
                        isFocused
                          ? 'border-amber-400/85 bg-amber-500/18 text-white'
                          : 'border-slate-700/80 bg-slate-900/85 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <span className="font-semibold">{part.shortLabel}</span>
                      <div className="w-10 h-1.5 rounded-sm bg-slate-800 overflow-hidden border border-slate-700/70">
                        <div
                          className={`h-full ${barColor} transition-all duration-150`}
                          style={{ width: `${Math.max(0, Math.min(100, part.integrityPct))}%` }}
                        />
                      </div>
                      <span className={`font-mono font-bold ${textTone}`}>{part.integrityPct}%</span>
                      <span className="font-mono text-[9.5px] text-slate-400">
                        {part.stateLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {signatureKit && (
              <p data-testid="signature-arena-guide" className="max-w-[85vw] rounded border border-violet-400/40 bg-slate-950/85 px-2 py-1 text-center text-[11px] text-violet-100">
                {SIGNATURE_ARENA_GUIDE[signatureKit]}
                {combatHud.signatureStatus && <span className="block font-semibold text-cyan-200">{combatHud.signatureStatus}</span>}
              </p>
            )}
            {(combatHud.waveBannerText || combatHud.lastCalloutText) && (
              <div className="flex items-center gap-2">
                {combatHud.waveBannerText && (
                  <span className="rounded border border-rose-400/50 bg-[#130714]/90 px-2.5 py-0.5 text-[11px] font-semibold text-rose-200 shadow">
                    {combatHud.waveBannerText}
                  </span>
                )}
                {combatHud.lastCalloutText && (
                  <span
                    data-testid="combat-callout"
                    className="rounded border border-cyan-400/50 bg-[#061322]/90 px-2.5 py-0.5 text-[11px] font-bold shadow"
                    style={{ color: combatHud.lastCalloutAccent }}
                  >
                    {combatHud.lastCalloutText}
                  </span>
                )}
              </div>
            )}
          </section>
        )}
        </div>

        {/* BOTTOM SAFE TOAST ZONE + UNIFIED SANDBOX, MOVIE STUNTS & SCRUBBER DOCK */}
        <div className="mx-auto w-full max-w-[1400px] flex flex-col items-center gap-1.5">
          {lockToastText && (
            <div
              role="status"
              aria-live="polite"
              data-testid="safe-lock-toast"
              className="pointer-events-none rounded border border-amber-400/65 bg-[#060c18]/95 px-3.5 py-1 text-xs font-semibold tracking-wide text-amber-300 shadow-xl"
            >
              {lockToastText}
            </div>
          )}

          <section
            data-forge-bottom-hud="dock"
            aria-label="2480零件守恒变形与大片特技控制栏"
            className="pointer-events-auto w-full rounded-lg bg-[#070c16]/90 border border-slate-800/85 px-3.5 py-2 shadow-2xl flex flex-col gap-1.5"
          >
          {/* Row 1: Transform + Frame-by-Frame Scrubber 0.000 <-> 1.000 */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
            <button
              type="button"
              onClick={() => forgeHandleRef.current?.triggerTransform()}
              className="flex items-center gap-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-3.5 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>机械重组变形 (Space)</span>
            </button>

            <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
              <span className="font-mono-num text-[11px] text-slate-400 whitespace-nowrap">
                0.000
              </span>
              <label htmlFor="forge-scrubber" className="sr-only">
                2480零件守恒变形手搓滑块
              </label>
              <input
                id="forge-scrubber"
                ref={(el) => {
                  telemetryRefs.current.scrubberInput = el;
                }}
                type="range"
                min={0}
                max={1}
                step={0.001}
                defaultValue={0}
                onInput={(e) =>
                  forgeHandleRef.current?.scrubTo(
                    parseFloat((e.target as HTMLInputElement).value)
                  )
                }
                onChange={(e) => forgeHandleRef.current?.scrubTo(parseFloat(e.target.value))}
                className="cyber-scrubber w-full"
              />
              <span
                ref={(el) => {
                  telemetryRefs.current.progressReadout = el;
                }}
                className="font-mono-num text-xs font-semibold text-amber-300 w-12 text-right shrink-0"
              >
                0.000
              </span>
            </div>

            <span
              ref={(el) => {
                telemetryRefs.current.phaseReadout = el;
              }}
              className="hidden lg:inline-block text-xs text-slate-300 whitespace-nowrap shrink-0 min-w-[260px] text-right"
            >
              重装清漆卡车态 · 2,480 件倒角装甲实心守恒
            </span>
          </div>

          {/* Row 2: 6 Movie Stunt & Combat Actions + 2 Character Signature Skills + Slow-Mo Speed */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-slate-800/80">
            <div className="flex flex-wrap items-center gap-1 min-w-0">
              <button
                type="button"
                onClick={() => forgeHandleRef.current?.triggerJumpFlip()}
                title={characterId==='sh_zhuque'?'扬冠看侧面；不是升空开关':characterId==='j_pteranodon'?'改变俯仰配平并先支付速度，不会凭空抬升':characterId==='j_allosaurus'?'提高颚部或腕架，不升空；适配较高目标':characterId==='j_dilophosaurus'?'举扇选高位，角度变化和实体出手窗口保持要自己掌握':characterId==='j_parasaurolophus'?'开瓣后 R 开始短腔对拍，近而宽':characterId==='j_ankylosaurus'?'举起受力梁，改变同一实体工具回程；不跳起来':characterId==='j_spinosaurus'?'改变浅轴力位，不发生起跳':characterId==='j_velociraptor'?'抬踝、整理颈甲与尾部；无起跳':characterId==='spider'?'抬起前足或前刃挑击近身敌机':characterId==='grimlock'?'先单足换重，再抬颅尾部配平；不离地':characterId==='b_chimp'?'实体指节低位并步，不起飞':characterId==='b_crocodile'?'分足交替受力抬胸，再压稳支撑，没有空翻':characterId==='i_dragonfly'?'先低前翼再抬后翼，短暂升高后回稳，无地面起飞和空翻':undefined}
                className="flex items-center gap-1 rounded bg-slate-800 hover:bg-slate-700 border border-sky-500/40 px-2 py-1 text-[11px] font-medium text-sky-300 transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3 h-3" />
                <span>{characterId==='sh_zhuque'?'扬冠':characterId==='j_pteranodon'?'抬升降面':characterId==='j_allosaurus'?'抬撑':characterId==='j_dilophosaurus'?'举扇高位':characterId==='j_parasaurolophus'?'开瓣短应':characterId==='j_ankylosaurus'?'举梁脱重':characterId==='j_spinosaurus'?'浅滩抬轴':characterId==='j_velociraptor'?'抬踝预备 (J)':characterId==='spider'?'前足挑击':characterId==='grimlock'?'抬颅换重':characterId==='devastator'?'举臂负载':characterId==='superion'?'并机抬升':characterId==='j_stegosaurus'?'借势低跃':characterId==='m_octopus'?'展腕浮升':characterId==='m_crab'?'多足顶壳':characterId==='bumblebee'?'试步逼近':characterId==='optimus'?'重装跃起':characterId==='b_kangaroo'?'提跟越步':characterId==='b_tiger'?'提肩探掌':characterId==='b_panda'?'团身换足':characterId==='b_chimp'?'指节并步':characterId==='b_crocodile'?'分足抬胸':characterId==='i_dragonfly'?'前后翼递升':characterId==='j_triceratops'?'展肘列足':characterId==='m_jellyfish'?'合伞收水':characterId==='b_chameleon'?'对指落扣':characterId==='b_elephant'?'换柱架身':characterId==='b_bat'?'展膜掀升':characterId==='b_scorpion'?'斜足换步':characterId==='b_shark'?'探深俯切':characterId==='b_rhino'?'抬首倒桩':characterId==='cyber_falcon'?'双扑离台':'腾空空翻'} (J)</span>
              </button>

              <button
                type="button"
                onClick={() => forgeHandleRef.current?.triggerGroundSlam()}
                title={characterId==='sh_zhuque'?'压低实体冠与尾的配平':characterId==='j_pteranodon'?'改变滑翔俯仰配平，丢高度换前速':characterId==='j_allosaurus'?'压低实际颚口或腕架，不震地':characterId==='j_dilophosaurus'?'落扇轴切低位，扇缘可触到较低站位':characterId==='j_parasaurolophus'?'束瓣后 R 开始长腔起振，窄而远':characterId==='j_ankylosaurus'?'落梁以实际足面承力，不产生场地伤害':characterId==='j_spinosaurus'?'下调帆铰与颈部轴位，不打地板伤害':characterId==='j_velociraptor'?'两足保持实际着地重新配平；不打出地面震波':characterId==='spider'?'八足蓄力后震击近身范围':characterId==='grimlock'?'两足依次收稳，颅和髋沉下，不制造冲击波':characterId==='devastator'?'反向松阀让真铲斗回程，工压放空，无地面冲击':characterId==='superion'?'双喷反推并展开后掠翼，失速回到低姿悬停，不是砸地':characterId==='j_stegosaurus'?'兽形前后脚、剑豪左右脚先后落地，只影响贴近支撑足的低飞敌机':characterId==='m_octopus'?'展腕换水后通过定向排水快速后退，不砸地（G）':characterId==='m_crab'?'不离底、不砸地；缩低冠甲，保持原地（G）':characterId==='bumblebee'?'沿当前实际来速收速：车态前压、升翼早刹，人形换脚压低重心，不离地':characterId==='optimus'?'压低重心后重击地面，近身范围伤害':characterId==='b_kangaroo'?'收尾架并依当前速度收步':characterId==='b_tiger'?'降低脊线，按实速收步':characterId==='b_panda'?'压低竹端，沿实际来速卸势':characterId==='b_chimp'?'降肩，沿真实来速收住':characterId==='b_crocodile'?'以低前胸卸掉原有来速，四足或双靴实压；不跳、不砸地':characterId==='i_dragonfly'?'四翼前后反相展开，沿原有前／后／侧速度收稳悬停，不触地、不攻击':characterId==='j_triceratops'?'四足或双靴接地，顺行进方向卸速、压低头领，不砸地不攻击':characterId==='m_jellyfish'?'松开伞缘，在原速度方向上逐步卸速并回到悬浮；不触地不攻击':characterId==='b_chameleon'?'对指足贴地维持接触、降低机身。不是坠地砸击，不造成伤害':characterId==='b_elephant'?'先后换载支撑柱，顺原行进方向收速停住。不起跳、不震地、不攻击':characterId==='b_bat'?'展开双翼顺势消掉已有的前进或后退速度，最后回到直立悬停；不会落地或攻击':characterId==='b_scorpion'?'两侧支撑足承载，低伏腹甲架壳，不起飞不砸地':characterId==='b_shark'?'伸开双鳍止住续航，不砸地也不喷退（G）':characterId==='b_rhino'?'原地压低甲盖卸载；不跳、不砸坑（G）':characterId==='cyber_falcon'?'真实机坪着陆，先折翼刹停再双爪触地（G）':'冲天直飞 +16.2米 → 高空悬停 → 超音速流星陨落 → 53°超英三点式锤地砸出 -0.88米真实3D凹陷深坑 (快捷键 G)'}
                className="flex items-center gap-1 rounded bg-slate-800 hover:bg-slate-700 border border-orange-500/45 px-2 py-1 text-[11px] font-medium text-orange-300 transition-colors whitespace-nowrap shrink-0"
              >
                <Hammer className="w-3 h-3" />
                <span>{characterId==='sh_zhuque'?'伏冠':characterId==='j_pteranodon'?'压升降面':characterId==='j_allosaurus'?'低扣':characterId==='j_dilophosaurus'?'落扇低位':characterId==='j_parasaurolophus'?'束瓣长应':characterId==='j_ankylosaurus'?'落梁压足':characterId==='j_spinosaurus'?'深槽压轴':characterId==='j_velociraptor'?'沉踝压步 (G)':characterId==='spider'?'八足震击':characterId==='grimlock'?'落髋沉足':characterId==='devastator'?'卸压回斗':characterId==='superion'?'反推收航':characterId==='j_stegosaurus'?'交替压踏':characterId==='m_octopus'?'换水急退':characterId==='m_crab'?'收甲俯伏':characterId==='bumblebee'?'前压收速':characterId==='optimus'?'重装震地':characterId==='b_kangaroo'?'尾架收步':characterId==='b_tiger'?'伏脊收步':characterId==='b_panda'?'伏腹卸势':characterId==='b_chimp'?'降肩收势':characterId==='b_crocodile'?'沉胸卸压':characterId==='i_dragonfly'?'顺势悬停':characterId==='j_triceratops'?'收颌压领':characterId==='m_jellyfish'?'松伞悬降':characterId==='b_chameleon'?'伏枝压身':characterId==='b_elephant'?'交柱收势':characterId==='b_bat'?'展膜减速悬停':characterId==='b_scorpion'?'低伏架壳':characterId==='b_shark'?'双胸鳍刹回':characterId==='b_rhino'?'压底卸载':characterId==='cyber_falcon'?'收翼落台':'飞天陨落砸地'} (G)</span>
              </button>

              <button
                type="button"
                onClick={() => forgeHandleRef.current?.triggerSwordSlash()}
                title={characterId==='spider'?'前肢或双刃交错两击，造成伤害并蓄能':characterId==='grimlock'?'实尾或左钳擦到才借力二次掉头，原机照常行动':characterId==='devastator'?'实体斗唇切入实处才蓄小段工压，原机照常行动':characterId==='superion'?'战机前缘擦弹改到达时间，不改变原伤害':characterId==='bumblebee'?'首手拳真的碰到近处机体才可借力退一小步；不改敌机或来弹':characterId==='optimus'?'人形能量剑三段重斩；车态近距连撞，命中造成伤害并蓄能':characterId==='b_kangaroo'?'可见掌沿碰壳才改向，不扣护盾':characterId==='b_tiger'?'实际偏爪贴甲才侧拨，不扣壳盾':characterId==='b_panda'?'实体竹梢贴到才拨道，不扣血盾':characterId==='b_chimp'?'实体侧臂拨位；未贴到不改敌机':characterId==='b_crocodile'?'尾锤只能卡住真实靠左退离的敌机，不碰来弹':characterId==='i_dragonfly'?'实体镜缘擦中来弹才触发侧让，来弹不失效':undefined}
                className="flex items-center gap-1 rounded bg-slate-800 hover:bg-slate-700 border border-amber-500/45 px-2 py-1 text-[11px] font-medium text-amber-300 transition-colors whitespace-nowrap shrink-0"
              >
                <Swords className="w-3 h-3" />
                <span>{characterId==='spider'?'双刃猎杀':characterId==='grimlock'?'借尾转身':characterId==='devastator'?'斗唇吃劲':characterId==='superion'?'单翼压线':characterId==='j_stegosaurus'?'居合实刃':characterId==='m_octopus'?'吸盘掀甲':characterId==='m_crab'?'右螯横拨':characterId==='bumblebee'?'探拳弹出':characterId==='optimus'?'能量剑三连':characterId==='b_kangaroo'?'挡线压掌':characterId==='b_tiger'?'偏锋拨线':characterId==='b_panda'?'架竹分道':characterId==='b_chimp'?'侧臂拨位':characterId==='b_crocodile'?'尾锤卡退':characterId==='i_dragonfly'?'偏镜放线':characterId==='j_triceratops'?'盾沿转线':characterId==='m_jellyfish'?'衣缘消耗':characterId==='b_chameleon'?'杆侧拨拍':characterId==='b_elephant'?'戟背拨道':characterId==='b_bat'?'实剑定距':characterId==='b_scorpion'?'锯螯改道':characterId==='b_shark'?'背锯偏航':characterId==='b_rhino'?'侧甲咬停':characterId==='cyber_falcon'?'单腕截弹':'重刃三连裂斩'} (X)</span>
              </button>

              <button
                type="button"
                onClick={() => forgeHandleRef.current?.triggerIonCannon()}
                title={characterId==='sh_zhuque'?'实喙或腕上灯剑扫过壳体，不发炮':characterId==='j_pteranodon'?'真喙贴壳，或实体弓口短程流矢到壳':characterId==='j_allosaurus'?'实颚或机形握架与敌外壳实际接触':characterId==='j_dilophosaurus'?'兽用实颚、机用握扇的实体手；接触才结算':characterId==='j_parasaurolophus'?'兽用宽喙，机用握架，实际接触才结算':characterId==='j_ankylosaurus'?'兽短吻、机左楔盾，实物碰到才结算':characterId==='j_spinosaurus'?'兽长吻／机短柄实体贴壳才结算':characterId==='j_velociraptor'?'兽形低颌、机形短腕，实物接触才结算':characterId==='spider'?'真实纺器或腕器出丝，弹道命中产生伤害与减速':characterId==='grimlock'?'真咽口单次短喷：按物理瞄准飞行；有盾会耗散，裸壳才灼伤':characterId==='devastator'?'转自己的真实吊臂，固定工具扫到才触发，不发炮':characterId==='superion'?'真实机腹/右臂短炮发出有限直线脉冲，相交才改对手高度修正':characterId==='bumblebee'?'人形左腕一枚固定角短针，实际碰有盾机壳才蚀盾，不扣血':characterId==='optimus'?'离子炮击：有限射程，命中敌机造成伤害并蓄能':characterId==='b_kangaroo'?'短掌锤真实触靶才回蓄，不发炮':characterId==='b_tiger'?'实爪尖贴壳才刮甲和回蓄，不发炮':characterId==='b_panda'?'实体竹梢贴壳才回蓄，不发炮':characterId==='b_chimp'?'实体短腕触到才点压，不发炮':characterId==='b_crocodile'?'右颚实落在横移的敌机才限制横线，纵向和开火照常，不发炮':characterId==='i_dragonfly'?'人形右针实体接触正在移动的敌机才短时卸速并积蓄18，不发炮':undefined}
                className="flex items-center gap-1 rounded bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 px-2 py-1 text-[11px] font-medium text-cyan-300 transition-colors whitespace-nowrap shrink-0"
              >
                <Crosshair className="w-3 h-3" />
                <span>{characterId==='sh_zhuque'?'点朱':characterId==='j_pteranodon'?'真喙／短弦':characterId==='j_allosaurus'?'实颚／握架':characterId==='j_dilophosaurus'?'短颚／扇骨':characterId==='j_parasaurolophus'?'宽喙／握架':characterId==='j_ankylosaurus'?'短吻／楔盾':characterId==='j_spinosaurus'?'扣吻／点柄':characterId==='j_velociraptor'?'低颌／短腕 (F)':characterId==='spider'?'穿甲蛛丝':characterId==='grimlock'?'咽口短喷':characterId==='devastator'?'吊臂抵梁':characterId==='superion'?'机腹定线脉冲':characterId==='j_stegosaurus'?'骨板轨弹':characterId==='m_octopus'?'破盾水锤':characterId==='m_crab'?'楔钉双程':characterId==='bumblebee'?'短针蚀盾':characterId==='optimus'?'离子炮击':characterId==='b_kangaroo'?'低位掌触':characterId==='b_tiger'?'近掌刮甲':characterId==='b_panda'?'竹梢贴点':characterId==='b_chimp'?'短腕点压':characterId==='b_crocodile'?'低拳扎口':characterId==='i_dragonfly'?'收翼点针':characterId==='j_triceratops'?'螺牙卸盾':characterId==='m_jellyfish'?'双袖压层':characterId==='b_chameleon'?'窄口针弹':characterId==='b_elephant'?'盾沿托行':characterId==='b_bat'?'声核贴盾':characterId==='b_scorpion'?'高架压针':characterId==='b_shark'?'颚臂量压':characterId==='b_rhino'?'双筒交错':characterId==='cyber_falcon'?'双目测绘':'蓄力离子巨炮'} (F)</span>
              </button>

              <button
                type="button"
                onClick={() => forgeHandleRef.current?.triggerJetpackBarrage()}
                title={characterId==='sh_zhuque'?'甩尾侧移，按真实身位避开，不免伤':characterId==='j_pteranodon'?'空中左右轻侧滑，实际改变轨迹，没有免伤':characterId==='j_allosaurus'?'换边移位，按真实身形绕开来弹，不给免伤':characterId==='j_dilophosaurus'?'沿选侧交脚错阶，不产生免伤或自动追踪':characterId==='j_parasaurolophus'?'前侧错步，真正改变位置，不免伤':characterId==='j_ankylosaurus'?'真实侧步重新安排承面；实际速度消耗机械压，不免伤':characterId==='j_spinosaurus'?'实际侧渡换位，与 U 收帆、B 后撤是不同动作；不免伤':characterId==='j_velociraptor'?'收拢片甲，没有免伤或飞行':characterId==='spider'?'八足侧移闪避，动作中段短暂无敌':characterId==='grimlock'?'可从成功叫阵直接撤向选定一侧，也可单用；仅靠换脚离开轨迹，不免伤':characterId==='devastator'?'挪座用差动或换脚改变实际角度，损失大部分工压，不免伤':characterId==='superion'?'R 后可用，花掉推进侧向爬升让出交会线；不免伤':characterId==='bumblebee'?'车用方向转出，人形后撤并偏向选侧；是否躲开由原来弹决定，不免伤':characterId==='optimus'?'侧向闪避，动作中段短暂无敌；按方向选择侧向':characterId==='b_kangaroo'?'从实体脚下向侧边转移，不免伤':characterId==='b_tiger'?'绕肩横移，以实际身位避弹，不免伤':characterId==='b_panda'?'揽杆侧移，由实身位决定能否避开来球；不免伤':characterId==='b_chimp'?'撤承后位移，仍可受到原弹':characterId==='b_crocodile'?'退颚踩换预选侧。如果已咬住会主动松开，仍可能挨打':characterId==='i_dragonfly'?'以前后翼错动并以尾针配平，向预选方向横换，仍可能中弹':undefined}
                className="flex items-center gap-1 rounded bg-slate-800 hover:bg-slate-700 border border-indigo-400/45 px-2 py-1 text-[11px] font-medium text-indigo-300 transition-colors whitespace-nowrap shrink-0"
              >
                <Flame className="w-3 h-3" />
                <span>{characterId==='sh_zhuque'?'绕轴摆尾':characterId==='j_pteranodon'?'侧滑改风':characterId==='j_allosaurus'?'侧旋换翼':characterId==='j_dilophosaurus'?'交脚错阶':characterId==='j_parasaurolophus'?'错步过门':characterId==='j_ankylosaurus'?'侧步改承面':characterId==='j_spinosaurus'?'横舟换渡':characterId==='j_velociraptor'?'收片掩身 (V)':characterId==='spider'?'蛛行侧闪':characterId==='grimlock'?'横撤留口':characterId==='devastator'?'泄压挪座':characterId==='superion'?'侧升脱线':characterId==='j_stegosaurus'?'骨板倾转滑翔':characterId==='m_octopus'?'虹吸突进':characterId==='m_crab'?'分足换向':characterId==='bumblebee'?'退步出角':characterId==='optimus'?'装甲侧闪':characterId==='b_kangaroo'?'换轴侧跳':characterId==='b_tiger'?'绕肩换线':characterId==='b_panda'?'揽杆错步':characterId==='b_chimp'?'松承侧撤':characterId==='b_crocodile'?'退颚让巷':characterId==='i_dragonfly'?'抢线横换':characterId==='j_triceratops'?'横步换门':characterId==='m_jellyfish'?'偏伞换层':characterId==='b_chameleon'?'贴地侧让':characterId==='b_elephant'?'错柱移位':characterId==='b_bat'?'错膜斜穿':characterId==='b_scorpion'?'交错横步':characterId==='b_shark'?'尾桨侧航':characterId==='b_rhino'?'沉肩横迈':characterId==='cyber_falcon'?'异翼折返':'背翼喷射齐射'} (V)</span>
              </button>

              {characterId==='sh_zhuque'&&(
                <button type="button" data-testid="zhuque-gather" onClick={()=>forgeHandleRef.current?.triggerFlightBoost()}
                  className="rounded border border-rose-500/55 px-2 py-1 text-xs text-rose-100"
                  title="抱翼加速沉身、放弃当前回势；不是闪避无敌">抱翼沉身 (B)</button>
              )}
              {characterId==='j_pteranodon'&&(
                <button type="button" data-testid="ptera-air-flare" onClick={()=>forgeHandleRef.current?.triggerFlightBoost()}
                  className="rounded border border-rose-500/55 px-2 py-1 text-xs text-rose-100"
                  title="空中抬头用速度换更缓的降落，不会凭空飞升">展翼拉飘 (B)</button>
              )}
              {characterId==='j_allosaurus'&&(
                <button type="button" data-testid="allo-retract" onClick={()=>forgeHandleRef.current?.triggerFlightBoost()}
                  className="rounded border border-rose-500/55 px-2 py-1 text-xs text-rose-100"
                  title="实际反步退颚，不免伤也没有区域伤害">折足回撤 (B)</button>
              )}
              {characterId==='j_dilophosaurus'&&(
                <button type="button" data-testid="dilo-backstep" onClick={()=>forgeHandleRef.current?.triggerFlightBoost()}
                  className="rounded border border-rose-500/55 px-2 py-1 text-xs text-rose-100"
                  title="实际后撤，不免伤也没有区域伤害">折足回撤 (B)</button>
              )}
              {characterId==='j_parasaurolophus'&&(
                <button type="button" data-testid="parasaur-backbeat" onClick={()=>forgeHandleRef.current?.triggerFlightBoost()}
                  className="rounded border border-cyan-500/55 px-2 py-1 text-xs text-cyan-100"
                  title="实际沿轴退步，不产生免伤或声波">逆拍退架 (B)</button>
              )}
              {characterId==='j_ankylosaurus'&&(
                <button type="button" data-testid="ankylo-withdraw" onClick={()=>forgeHandleRef.current?.triggerFlightBoost()}
                  className="rounded border border-stone-500/55 px-2 py-1 text-xs text-stone-100"
                  title="沿承力轴后退，不免伤也不制造区域冲击">短距稳退 (B)</button>
              )}
              {characterId==='j_spinosaurus'&&(
                <button type="button" data-testid="spino-recede" onClick={()=>forgeHandleRef.current?.triggerFlightBoost()}
                  className="rounded border border-sky-500/55 px-2 py-1 text-xs text-sky-100"
                  title="实后步退离原站位，无免伤">后汊让位 (B)</button>
              )}
              {characterId==='j_velociraptor'&&(
                <button type="button" data-testid="raptor-retreat" onClick={()=>forgeHandleRef.current?.triggerFlightBoost()}
                  className="rounded border border-teal-500/55 px-2 py-1 text-xs text-teal-100"
                  title="两足沿实地退步，离开来弹前仍可能中弹">贴地退闪 (B)</button>
              )}
              <button
                type="button"
                onClick={() => forgeHandleRef.current?.triggerMatrixOverload()}
                title={characterId==='sh_zhuque'?'下一拍换领侧；没有目标标记':characterId==='j_pteranodon'?'更换下一次翼缘掠过侧，不标记、不自动跟随':characterId==='j_allosaurus'?'手动换下一次扣件／切面；本次闭合不中途重选':characterId==='j_dilophosaurus'?'更换下一次亮扇与走位的领侧；不会在出扇期间改边，也不会锁敌':characterId==='j_parasaurolophus'?'改变下次切拍和错步的前导侧；不会自动跟随目标':characterId==='j_ankylosaurus'?'换下次承向，不自动标靶，也不无缘故清储压':characterId==='j_spinosaurus'?'切下一次回潮岸，旧定铰立即失效':characterId==='j_velociraptor'?'换领足，旧记线立即失效':characterId==='j_brachiosaurus'?'切当前高低位，抬鼻或沉颈，旧定线失效':characterId==='skydragon'?'左右互换下一次回鳞侧向，并联动真实肩钩配平。不是光束':characterId==='spider'?'切换下一张网的宽幅或纵深，已放置蛛网保持原位':characterId==='grimlock'?'用髋尾平衡换领足与斜身方向；不是光束':characterId==='devastator'?'改变真连杆的低位推程和高位余量，不是能量束':characterId==='superion'?'改变真实翼面配平，选择低位长巡航或较高但更慢的巡航':characterId==='bumblebee'?'车态实际调整后翼：升翼刹得快/横移少/速度低；落翼保高速。不是武器':characterId==='optimus'?'人形后撤拉开距离；车态沿倒车弧线换向':characterId==='b_kangaroo'?'交换下一次机形摆跟和领掌；不修改对手':characterId==='b_tiger'?'交换领掌；旧承力窗口取消，不自动转向或瞄准':characterId==='b_panda'?'选择下次接竹的领掌；不自动转向或锁定':characterId==='b_chimp'?'落地换肩转桩，不标记或自动转向':characterId==='b_crocodile'?'兽形按选侧踩步进内角，尾舵配平，非原地空转或攻击':characterId==='i_dragonfly'?'兽形先卸前翼、再摆后翼与尾针调转方向，不发射':characterId==='j_triceratops'?'仅四足态：选一侧，转颈盾和支撑足守住较窄的方向，不发射':characterId==='m_jellyfish'?'收腹环稳定光裙，在深浅两个悬浮位置间切换；不发射':characterId==='b_chameleon'?'兽形先用实际尾卷平衡，再沿对指足换一个面对角度，不发射、不隐身':characterId==='b_elephant'?'兽形先把外伸长鼻收起，再交替退步让出近道；不免伤、不发射':characterId==='b_bat'?'兽形旋开耳片，只读取真实接近弹道的左／右／正中，不改变目标或来弹':undefined}
                className="flex items-center gap-1 rounded bg-slate-800 hover:bg-slate-700 border border-teal-400/45 px-2 py-1 text-[11px] font-medium text-teal-300 transition-colors whitespace-nowrap shrink-0"
              >
                <Zap className="w-3 h-3" />
                <span>{characterId==='sh_zhuque'?'换领翎':characterId==='j_pteranodon'?'换掠过侧':characterId==='j_allosaurus'?'换下次扣件':characterId==='j_dilophosaurus'?'换下次亮扇':characterId==='j_parasaurolophus'?'换领步':characterId==='j_ankylosaurus'?'换承向':characterId==='j_spinosaurus'?'换岸':characterId==='j_velociraptor'?'换领足':characterId==='j_brachiosaurus'?'换高低位':characterId==='skydragon'?'错肩换侧':characterId==='spider'?'切换网型':characterId==='grimlock'?'交换领足':characterId==='devastator'?'长短连杆':characterId==='superion'?'对襟配平':characterId==='j_stegosaurus'?'护心镜折返':characterId==='m_octopus'?'双鳍噤炮声纳':characterId==='m_crab'?'斜冠诱射':characterId==='bumblebee'?'调翼取路':characterId==='optimus'?'战术后撤':characterId==='b_kangaroo'?'换领跟':characterId==='b_tiger'?'换领掌':characterId==='b_panda'?'换下次领掌':characterId==='b_chimp'?'换肩转桩':characterId==='b_crocodile'?'尾舵倒楔':characterId==='i_dragonfly'?'尾针稳首':characterId==='j_triceratops'?'转领封窄':characterId==='m_jellyfish'?'内环抱浮':characterId==='b_chameleon'?'卷尾换角':characterId==='b_elephant'?'卷鼻让道':characterId==='b_bat'?'双耳辨向':characterId==='b_scorpion'?'腹梳测地':characterId==='b_shark'?'鳃窗下潜调平':characterId==='b_rhino'?'排气脱载':characterId==='cyber_falcon'?'盘翼借升':'超载螺旋巨束'} (Q)</span>
              </button>

              {(characterId==='optimus'||characterId==='spider')&&(
                <span data-testid="duo-combat-mode" className="text-[11px] text-slate-300 shrink-0">
                  {combatMode?`三波试炼 · 终结能量 ${combatHud?.overdrivePct??0}/100`:'演出预览 · 无敌机 / 不计伤害'}
                </span>
              )}

              <button
                type="button"
                data-testid="char-tactical-skill-btn"
                title={characterId==='j_stegosaurus'?SIGNATURE_ARENA_GUIDE.j_stegosaurus:characterId==='m_octopus'?SIGNATURE_ARENA_GUIDE.m_octopus:characterId==='spider'?SIGNATURE_ARENA_GUIDE.spider:characterId==='grimlock'?SIGNATURE_ARENA_GUIDE.grimlock:characterId==='devastator'?SIGNATURE_ARENA_GUIDE.devastator:characterId==='superion'?SIGNATURE_ARENA_GUIDE.superion:characterId==='bumblebee'?SIGNATURE_ARENA_GUIDE.bumblebee:characterId==='optimus'?SIGNATURE_ARENA_GUIDE.optimus:characterId==='j_triceratops'?SIGNATURE_ARENA_GUIDE.j_triceratops:characterId==='m_jellyfish'?SIGNATURE_ARENA_GUIDE.m_jellyfish:signatureKit ? SIGNATURE_ARENA_GUIDE[signatureKit] : `专属战技 (快捷键 R) · ${skillLoadout.tactical.subtitle}`}
                onClick={() => forgeHandleRef.current?.triggerTacticalSkill()}
                className="flex items-center gap-1 rounded bg-violet-950/75 hover:bg-violet-900/80 border border-violet-400/55 px-2 py-1 text-[11px] font-semibold text-violet-200 transition-colors whitespace-nowrap shrink-0"
              >
                <Sparkles className="w-3 h-3 text-violet-300" />
                <span>{characterId==='j_stegosaurus'?'尾刺一击／抱鞘换肩':characterId==='m_crab'?'左剪开门／铁螯蓄压':characterId==='m_octopus'?'探腕牵引／斜腕渡流':characterId==='sh_zhuque'?'振翎入拍':characterId==='j_pteranodon'?'展／收膜配平':characterId==='j_allosaurus'?'合口贴壳':characterId==='j_dilophosaurus'?'亮扇引拍':characterId==='j_parasaurolophus'?'听管对拍':characterId==='j_ankylosaurus'?'跺脚蓄压':characterId==='j_spinosaurus'?'张帆定铰':characterId==='j_velociraptor'?'错足记线':characterId==='j_brachiosaurus'?'落足定线':characterId==='skydragon'?'展脊读云':characterId==='spider'?'蛛网束缚':characterId==='grimlock'?'昂颅邀火':characterId==='devastator'?'驻载蓄压':characterId==='superion'?'并机锁航迹':characterId==='bumblebee'?'试探换首':characterId==='optimus'?'破甲横扫':characterId==='b_kangaroo'?'双簧终结':characterId==='b_tiger'?'走步移重':characterId==='b_panda'?'借势接竹':characterId==='b_chimp'?'扣环交承':characterId==='b_crocodile'?'伏颚咬口':characterId==='i_dragonfly'?'复眼量交点':characterId==='j_triceratops'?'低鼻拨路':characterId==='m_jellyfish'?'腹环读弹／前袖读流':signatureKit ? getSignatureRule(signatureKit,'R').name : skillLoadout.tactical.name} (R)</span>
              </button>

              <button
                type="button"
                data-testid="char-ultimate-skill-btn"
                title={characterId==='j_stegosaurus'?SIGNATURE_ARENA_GUIDE.j_stegosaurus:characterId==='m_octopus'?SIGNATURE_ARENA_GUIDE.m_octopus:characterId==='spider'?SIGNATURE_ARENA_GUIDE.spider:characterId==='grimlock'?SIGNATURE_ARENA_GUIDE.grimlock:characterId==='devastator'?SIGNATURE_ARENA_GUIDE.devastator:characterId==='superion'?SIGNATURE_ARENA_GUIDE.superion:characterId==='bumblebee'?SIGNATURE_ARENA_GUIDE.bumblebee:characterId==='optimus'?SIGNATURE_ARENA_GUIDE.optimus:characterId==='j_triceratops'?SIGNATURE_ARENA_GUIDE.j_triceratops:characterId==='m_jellyfish'?SIGNATURE_ARENA_GUIDE.m_jellyfish:signatureKit ? SIGNATURE_ARENA_GUIDE[signatureKit] : `专属终结技 (快捷键 T) · ${skillLoadout.ultimate.subtitle}`}
                onClick={() => forgeHandleRef.current?.triggerUltimateSkill()}
                className="flex items-center gap-1 rounded bg-rose-950/75 hover:bg-rose-900/80 border border-rose-400/60 px-2 py-1 text-[11px] font-semibold text-rose-200 transition-colors whitespace-nowrap shrink-0"
              >
                <Flame className="w-3 h-3 text-rose-300" />
                <span>{characterId==='j_stegosaurus'?'后弧双扫／换肩双引刃':characterId==='m_crab'?'右钳进击／裂渊合缝':characterId==='m_octopus'?'回腕抱合／斜臂接手':characterId==='sh_zhuque'?'回翎过界':characterId==='j_pteranodon'?'穿锋／弓上流矢':characterId==='j_allosaurus'?'贴壳反剪':characterId==='j_dilophosaurus'?'接拍切扇':characterId==='j_parasaurolophus'?'首波应答':characterId==='j_ankylosaurus'?'骨槌／承架重锤':characterId==='j_spinosaurus'?'弯尾／折柄':characterId==='j_velociraptor'?'镰落／回刃':characterId==='j_brachiosaurus'?'压颈／定轨':characterId==='skydragon'?'逐节回鳞':characterId==='spider'?'八矛终结':characterId==='grimlock'?'实颚／尾钳重击':characterId==='devastator'?'实斗压实':characterId==='superion'?'压高交会':characterId==='bumblebee'?'后手交叉拳':characterId==='optimus'?'矩阵终结':characterId==='b_kangaroo'?'回弹兼容':characterId==='b_tiger'?'虎爪借步':characterId==='b_panda'?'翻竹回拨':characterId==='b_chimp'?'对撑回拳':characterId==='b_crocodile'?'错足拖摔':characterId==='i_dragonfly'?'六足迎截':characterId==='j_triceratops'?'择眉截门':characterId==='m_jellyfish'?'双帘裁流／交袖裁流':signatureKit ? getSignatureRule(signatureKit,'T').name : skillLoadout.ultimate.name} (T)</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {/* Visual 'Gear Ratio' Mechanical Stress-Displacement Telemetry Display */}
              <div
                data-testid="hud-gear-ratio-telemetry"
                title="播放速度和程序载荷产生的视觉指标，不代表实体减速器传动比或测量结果"
                className="flex items-center gap-1.5 rounded bg-[#04070e] px-2 py-0.5 border border-slate-800/90 text-[11px] shrink-0"
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 28 18"
                  className="w-7 h-4 shrink-0 overflow-visible"
                >
                  <g
                    ref={(el) => {
                      telemetryRefs.current.gearSunSvgEl = el;
                    }}
                    transform="rotate(0 8 9)"
                  >
                    <circle
                      cx="8"
                      cy="9"
                      r="5.2"
                      fill="none"
                      stroke="#fbbf24"
                      strokeWidth="1.8"
                      strokeDasharray="2.1 1.9"
                    />
                    <circle cx="8" cy="9" r="3.1" fill="#0b1220" stroke="#f59e0b" strokeWidth="1.2" />
                    <circle cx="8" cy="9" r="1.1" fill="#fbbf24" />
                  </g>
                  <g
                    ref={(el) => {
                      telemetryRefs.current.gearPlanetSvgEl = el;
                    }}
                    transform="rotate(0 19 9)"
                  >
                    <circle
                      cx="19"
                      cy="9"
                      r="6.4"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="1.8"
                      strokeDasharray="2.2 1.8"
                    />
                    <circle cx="19" cy="9" r="4.0" fill="#0b1220" stroke="#0ea5e9" strokeWidth="1.2" />
                    <circle cx="19" cy="9" r="1.3" fill="#38bdf8" />
                  </g>
                </svg>

                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <span className="text-slate-400">演示倍率</span>
                  <span
                    ref={(el) => {
                      telemetryRefs.current.gearRatioValueEl = el;
                    }}
                    data-testid="gear-ratio-value"
                    className="font-mono-num font-semibold text-amber-300"
                  >
                    {initialGearTelemetry.effectiveGearRatio.toFixed(2)}:1
                  </span>
                  <span aria-hidden="true" className="text-slate-600">
                    ·
                  </span>
                  <span className="text-slate-400">载荷示意</span>
                  <span
                    ref={(el) => {
                      telemetryRefs.current.gearStressDispEl = el;
                    }}
                    data-testid="gear-stress-disp-value"
                    className="font-mono-num font-semibold text-sky-300"
                  >
                    {initialGearTelemetry.stressDisplacementRatio.toFixed(2)}x
                  </span>
                  <span aria-hidden="true" className="hidden xl:inline text-slate-600">
                    ·
                  </span>
                  <span
                    ref={(el) => {
                      telemetryRefs.current.gearRegimeEl = el;
                    }}
                    data-testid="gear-regime-label"
                    className="hidden xl:inline text-slate-300"
                  >
                    {initialGearTelemetry.regimeLabel}
                  </span>
                </div>

                <div
                  aria-hidden="true"
                  className="w-11 h-1.5 rounded-xs bg-slate-900 border border-slate-700/80 overflow-hidden shrink-0"
                >
                  <div
                    ref={(el) => {
                      telemetryRefs.current.gearStressBarEl = el;
                    }}
                    data-testid="gear-stress-bar"
                    className="h-full w-full origin-left scale-x-50 bg-gradient-to-r from-sky-400 via-amber-400 to-rose-400"
                  />
                </div>
              </div>

              <div
                role="group"
                aria-label="变形速率调节"
                className="flex items-center gap-0.5 rounded bg-[#04070e] p-0.5 border border-slate-800/90 shrink-0"
              >
                {SPEED_OPTIONS.map((s) => (
                  <button
                    key={s.mult}
                    type="button"
                    onClick={() => onChangeSpeedMultiplier(s.mult)}
                    className={`rounded px-1.5 py-0.5 text-[11px] font-mono-num transition-colors whitespace-nowrap ${
                      Math.abs(speedMultiplier - s.mult) < 0.05
                        ? 'bg-slate-800 text-amber-300 border border-amber-500/45'
                        : 'text-slate-400 hover:text-slate-200 border border-transparent'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Row 3: Live Angle-Adjustable Heavy Ion Rail-Cannon (Pitch -25°..+45°, Yaw -45°..+45°) */}
          {characterId==='sh_zhuque'?(
            <p data-testid="zhuque-guide" className="m-0 border-t border-slate-800/75 pt-1 text-[11px] text-orange-200/85">
              L 悬翼／合翼 · W/S 进退 · A/D 换向，Q 独立换领翎 · 冠轮亮时 R 下拍，完拍回势内 T。两形都只判定真实翎／腕架触碰。
            </p>
          ):characterId==='j_pteranodon'?(
            <p data-testid="ptera-flight-guide" className="m-0 border-t border-slate-800/75 pt-1 text-[11px] text-slate-400">
              L 跑道起落 · W 低头换速 · S 抬头耗速 · A/D 压单翼 · R 改实际翼面。不预设瞄准点。
            </p>
          ):characterId==='b_kangaroo'?(
            <p data-testid="roo-impulse-guide" className="m-0 border-t border-slate-800/75 pt-1 text-[11px] text-slate-400">
              先按 R 压底；兽形验双后足加实尾端，机形验双靴。等落稳提示，再按 R 发动双簧终结（T 兼容）。实足不触壳不命中，不进确认镜头。
            </p>
          ):characterId==='b_tiger'?(
            <p data-testid="tiger-prowl-guide" className="m-0 border-t border-slate-800/75 pt-1 text-[11px] text-slate-400">
              L 开启贴地猎行，按 W 取得前向来速后按 R；显示实足移重后，收步并短按 T。W 继续走出承点、S 倒步或 Q 换掌会取消。兽形对掌和双后掌支撑，机形两靴支撑；实爪接触才结算。
            </p>
          ):characterId==='b_panda'?(
            <p data-testid="panda-grip-guide" className="m-0 border-t border-slate-800/75 pt-1 text-[11px] text-slate-400">
              L 贴地熊步；W/S 进退，A/D 调向，Q 换领掌。兽形单掌扣杆、另一掌承地，人形两掌接实。R 成功后保持手和承点，在竹杆未脱手时按 T。命中只看当前实体竹梢。
            </p>
          ):characterId==='b_chimp'?(
            <p data-testid="chimp-forearm-guide" className="m-0 border-t border-slate-800/75 pt-1 text-[11px] text-slate-400">
              L 地面换承，W/S 进退，A/D 选侧。兽形以对侧指节和双脚承重；机形双靴承重。R 真交承后保持原站位和同侧，T 按实际短腕接触计算；没有炮口校准。
            </p>
          ):characterId==='j_allosaurus'?(

            <p data-testid="allo-footwork-guide" className="m-0 border-t border-slate-800/75 pt-1 text-[11px] text-slate-400">
              W/S 进退 · A/D 转身 · J/G 改颚架高低。异特龙没有炮口校准；R 贴壳后才接 T。
            </p>
          ):(
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/75">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              {characterId==='m_octopus'&&<p data-testid="octopus-guide" className="m-0 basis-full text-teal-200/75">{SIGNATURE_ARENA_GUIDE.m_octopus}</p>}
              <span className="flex items-center gap-1 text-cyan-300 font-medium whitespace-nowrap">
                <Crosshair className="w-3.5 h-3.5" />
                <span>{characterId==='m_octopus'?'海皇左虹吸口校准（F，仅海皇）:':characterId==='spider'?'穿甲蛛丝瞄准:':characterId==='grimlock'?'真实咽口角度:':characterId==='devastator'?'真实吊臂角度:':characterId==='superion'?'机腹/右臂脉冲调角:':characterId==='bumblebee'?'左腕短针调角:':characterId==='optimus'?'离子炮瞄准:':characterId==='b_crocodile'?'右实颚调角:':characterId==='i_dragonfly'?'右实针调角:':'离子巨炮调角:'}</span>
              </span>

              <label className="flex items-center gap-1.5 text-slate-300 whitespace-nowrap">
                <span>俯仰</span>
                <input
                  type="range"
                  aria-label={characterId==='m_octopus'?'虹吸口俯仰角':characterId==='spider'?'纺器俯仰角':characterId==='grimlock'?'咽口俯仰角':characterId==='devastator'?'吊臂俯仰角':characterId==='superion'?'并机脉冲俯仰角':characterId==='bumblebee'?'左腕短针俯仰角':characterId==='optimus'?'离子炮俯仰角':characterId==='b_crocodile'?'右颚俯仰角':characterId==='i_dragonfly'?'右针俯仰角':'离子巨炮俯仰角'}
                  min={characterId==='spider'?-20:characterId==='grimlock'?-26:characterId==='devastator'?-24:characterId==='superion'?-22:CANNON_PITCH_MIN_DEG}
                  max={characterId==='spider'?20:characterId==='grimlock'?26:characterId==='devastator'?24:characterId==='superion'?22:CANNON_PITCH_MAX_DEG}
                  step={1}
                  value={cannonPitchDeg}
                  onChange={(e) => onChangeCannonAim(Number(e.target.value), cannonYawDeg)}
                  className="cyber-scrubber w-24"
                />
                <span className="font-mono-num text-cyan-300 w-9 text-right">
                  {cannonPitchDeg > 0 ? `+${Math.round(cannonPitchDeg)}` : Math.round(cannonPitchDeg)}°
                </span>
              </label>

              <label className="flex items-center gap-1.5 text-slate-300 whitespace-nowrap">
                <span>偏航</span>
                <input
                  type="range"
                  aria-label={characterId==='m_octopus'?'虹吸口水平偏航角':characterId==='spider'?'纺器偏航角':characterId==='grimlock'?'咽口偏航角':characterId==='devastator'?'吊臂偏航角':characterId==='superion'?'并机脉冲偏航角':characterId==='bumblebee'?'左腕短针偏航角':characterId==='optimus'?'离子炮偏航角':characterId==='b_crocodile'?'右颚偏航角':characterId==='i_dragonfly'?'右针水平偏航角':'离子巨炮水平偏航角'}
                  min={characterId==='spider'?-22:characterId==='grimlock'?-30:characterId==='devastator'?-33:characterId==='superion'?-25:CANNON_YAW_MIN_DEG}
                  max={characterId==='spider'?22:characterId==='grimlock'?30:characterId==='devastator'?33:characterId==='superion'?25:CANNON_YAW_MAX_DEG}
                  step={1}
                  value={cannonYawDeg}
                  onChange={(e) => onChangeCannonAim(cannonPitchDeg, Number(e.target.value))}
                  className="cyber-scrubber w-24"
                />
                <span className="font-mono-num text-cyan-300 w-9 text-right">
                  {cannonYawDeg > 0 ? `+${Math.round(cannonYawDeg)}` : Math.round(cannonYawDeg)}°
                </span>
              </label>

              <div role="group" aria-label={characterId==='spider'?'纺器角度预设':characterId==='grimlock'?'咽口角度预设':characterId==='devastator'?'吊臂角度预设':characterId==='superion'?'并机脉冲角度预设':characterId==='bumblebee'?'左腕短针预设角度':characterId==='optimus'?'离子炮预设角度':characterId==='b_crocodile'?'右颚预设角度':characterId==='i_dragonfly'?'右针预设角度':'巨炮预设角度'} className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => characterId==='bumblebee'?onChangeCannonAim(-5,-18):characterId==='optimus'?onChangeCannonAim(-5,-18):characterId==='b_crocodile'?onChangeCannonAim(-1,-24):characterId==='i_dragonfly'?onChangeCannonAim(6,-28):onChangeCannonAim(-15, 0)}
                  className="rounded bg-slate-900 hover:bg-slate-800 border border-slate-700/80 px-2 py-0.5 text-[11px] text-slate-300 hover:text-cyan-300 transition-colors whitespace-nowrap"
                >
                  {characterId==='bumblebee'?'向左调针':characterId==='optimus'?'向左瞄准':characterId==='b_crocodile'?'收颚偏左':characterId==='i_dragonfly'?'向左抬针':'轰地 -15°'}
                </button>
                <button
                  type="button"
                  onClick={() => (characterId==='bumblebee'||characterId==='optimus'||characterId==='i_dragonfly'||characterId==='b_crocodile')?onChangeCannonAim(-12,0):onChangeCannonAim(0, 0)}
                  className="rounded bg-slate-900 hover:bg-slate-800 border border-slate-700/80 px-2 py-0.5 text-[11px] text-slate-300 hover:text-cyan-300 transition-colors whitespace-nowrap"
                >
                  {(characterId==='bumblebee'||characterId==='optimus'||characterId==='i_dragonfly'||characterId==='b_crocodile')?'归中':'平射 0°'}
                </button>
                <button
                  type="button"
                  onClick={() => characterId==='bumblebee'?onChangeCannonAim(-5,18):characterId==='optimus'?onChangeCannonAim(-5,18):characterId==='b_crocodile'?onChangeCannonAim(-1,24):characterId==='i_dragonfly'?onChangeCannonAim(6,28):onChangeCannonAim(32, 0)}
                  className="rounded bg-slate-900 hover:bg-slate-800 border border-slate-700/80 px-2 py-0.5 text-[11px] text-amber-300 hover:text-amber-200 transition-colors whitespace-nowrap"
                >
                  {characterId==='bumblebee'?'向右调针':characterId==='optimus'?'向右瞄准':characterId==='b_crocodile'?'收颚偏右':characterId==='i_dragonfly'?'向右抬针':'防空 +32°'}
                </button>
              </div>
            </div>

            <span className="hidden lg:inline text-[11px] text-slate-400 whitespace-nowrap">
              {characterId==='i_dragonfly'?"WASD／触屏方向键 · [ ] 调俯仰 · ; ' 调偏航":<>WASD 推进 · 快捷键 [ ] 调俯仰 · ; &apos; 调偏航</>}
            </span>
          </div>
          )}
          </section>
        </div>
      </div>

      {/* Zero-React-Render Floating GPU CAD Raycast Probe Tooltip */}
      <div
        ref={probeTooltipRef}
        data-testid="cad-raycast-probe-tooltip"
        className="pointer-events-none fixed left-0 top-0 z-40 hidden rounded border border-sky-400/75 bg-[#050a14]/96 px-2.5 py-1.5 text-[11px] leading-snug text-slate-100 shadow-2xl"
      />
    </>
  );
}


