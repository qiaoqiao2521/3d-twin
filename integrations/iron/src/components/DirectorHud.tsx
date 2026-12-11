/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ChangeEvent, DragEvent, MutableRefObject, useRef, useState } from 'react';
import {
  Camera,
  Crosshair,
  EyeOff,
  Hammer,
  Play,
  RotateCw,
  Shield,
  Swords,
  Target,
  Upload,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { FORM_A_PRESETS, FORM_B_PRESETS } from '../engine/glbBaker';
import { FlowFieldMode } from '../engine/transformiumMath';
import { type CombatHudSnapshot, type CombatPartId } from '../engine/cybertronCombatEngine';
import {
  CANNON_PITCH_MAX_DEG,
  CANNON_PITCH_MIN_DEG,
  CANNON_YAW_MAX_DEG,
  CANNON_YAW_MIN_DEG,
} from '../forge/forgeKinematics';
import {
  SlotAssetSummary,
  TelemetryDomRefs,
  TransformiumCameraPreset,
  TransformiumEngineHandle,
} from './TransformiumViewport';
import { AppEngineVersion } from './CybertronForgeHud';

interface DirectorHudProps {
  engineVersion: AppEngineVersion;
  onChangeEngineVersion: (ver: AppEngineVersion) => void;
  hudHidden: boolean;
  muted: boolean;
  ready: boolean;
  isRecording: boolean;
  loadingMessage: string | null;
  errorMessage: string | null;
  lastRecordedUrl: string | null;
  lastContactSheetUrl: string | null;
  flowMode: FlowFieldMode;
  durationSec: number;
  cannonPitchDeg: number;
  cannonYawDeg: number;
  activeCameraPreset: TransformiumCameraPreset;
  slotAPresetId: string;
  slotBPresetId: string;
  slotASummary: SlotAssetSummary | null;
  slotBSummary: SlotAssetSummary | null;
  combatMode: boolean;
  combatHud: CombatHudSnapshot | null;
  telemetryRefs: MutableRefObject<TelemetryDomRefs>;
  engineHandleRef: MutableRefObject<TransformiumEngineHandle | null>;
  onChangeFlowMode: (mode: FlowFieldMode) => void;
  onChangeDuration: (sec: number) => void;
  onChangeCannonAim: (pitchDeg: number, yawDeg: number) => void;
  onToggleCombatMode: () => void;
  onCycleCombatTarget: () => void;
  onSelectCombatTargetPart: (partId: CombatPartId) => void;
  onFireLockedIonCannon: () => void;
  onTriggerCombatGuard: () => void;
  onTriggerCombatOverdrive: () => void;
  onResetCombatEncounter: () => void;
  onToggleMute: () => void;
  onToggleHudHidden: () => void;
  onDismissError: () => void;
}

const GLB_CAM_PRESETS: { id: TransformiumCameraPreset; label: string }[] = [
  { id: 'hero_low', label: '英雄低仰角' },
  { id: 'asphalt_chase', label: '贴地追车' },
  { id: 'vortex_top', label: '涡环俯拍' },
  { id: 'orbit_360', label: '360°环绕' },
];

const FLOW_MODES: { id: FlowFieldMode; label: string }[] = [
  { id: 'galvatron_torus', label: '🌀 惊破天中空涡环' },
  { id: 'double_helix', label: '🧬 双螺旋电磁流束' },
  { id: 'hover_snap', label: '⚡ 外甲悬停分批拍合' },
];

const DURATION_PRESETS = [
  { sec: 1.2, label: '1.2s 实战瞬变' },
  { sec: 2.8, label: '2.8s 影院标准' },
  { sec: 5.0, label: '5.0s 光魔慢镜' },
];

export function DirectorHud({
  engineVersion,
  onChangeEngineVersion,
  hudHidden,
  muted,
  ready,
  isRecording,
  loadingMessage,
  errorMessage,
  lastRecordedUrl,
  lastContactSheetUrl,
  flowMode,
  durationSec,
  cannonPitchDeg,
  cannonYawDeg,
  activeCameraPreset,
  slotAPresetId,
  slotBPresetId,
  slotASummary,
  slotBSummary,
  combatMode,
  combatHud,
  telemetryRefs,
  engineHandleRef,
  onChangeFlowMode,
  onChangeDuration,
  onChangeCannonAim,
  onToggleCombatMode,
  onCycleCombatTarget,
  onSelectCombatTargetPart,
  onFireLockedIonCannon,
  onTriggerCombatGuard,
  onTriggerCombatOverdrive,
  onResetCombatEncounter,
  onToggleMute,
  onToggleHudHidden,
  onDismissError,
}: DirectorHudProps) {
  const fileInputARef = useRef<HTMLInputElement | null>(null);
  const fileInputBRef = useRef<HTMLInputElement | null>(null);
  const [dragTarget, setDragTarget] = useState<'A' | 'B' | null>(null);
  const [exportingSheet, setExportingSheet] = useState(false);

  const handleFileChange = (slot: 'A' | 'B') => (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      engineHandleRef.current?.loadCustomGlbFile(slot, file);
    }
    e.target.value = '';
  };

  const handleSlotDrop = (slot: 'A' | 'B') => (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragTarget(null);
    const files = Array.from(e.dataTransfer.files).filter((f) => /\.(glb|gltf)$/i.test(f.name));
    if (files.length >= 2) {
      engineHandleRef.current?.loadCustomGlbFile('A', files[0]);
      engineHandleRef.current?.loadCustomGlbFile('B', files[1]);
    } else if (files.length === 1) {
      engineHandleRef.current?.loadCustomGlbFile(slot, files[0]);
    }
  };

  const handleExportSheet = async () => {
    if (!engineHandleRef.current || exportingSheet) return;
    setExportingSheet(true);
    try {
      await engineHandleRef.current.exportSixPhaseContactSheet();
    } finally {
      setExportingSheet(false);
    }
  };

  if (hudHidden) {
    return (
      <div data-testid="iron-transformium-hud" className="pointer-events-none absolute inset-0 z-20 flex items-end justify-end p-4">
        <button
          type="button"
          onClick={onToggleHudHidden}
          className="pointer-events-auto rounded bg-[#070b14]/90 border border-slate-700/60 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:border-sky-400/60 transition-colors whitespace-nowrap"
        >
          显示导演台 (H)
        </button>
      </div>
    );
  }

  return (
    <div data-testid="iron-transformium-hud" className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-4 md:p-5">
      {/* Hidden native file inputs for local .glb hot-swapping */}
      <input
        ref={fileInputARef}
        type="file"
        accept=".glb,.gltf"
        onChange={handleFileChange('A')}
        className="hidden"
        aria-label="上传形态 A 载具 GLB 文件"
      />
      <input
        ref={fileInputBRef}
        type="file"
        accept=".glb,.gltf"
        onChange={handleFileChange('B')}
        className="hidden"
        aria-label="上传形态 B 机甲 GLB 文件"
      />

      {/* TOP ROW: Dual-Slot .GLB Hot-Swap Deck (Left) + Visual Closed-Loop Pod (Right) */}
      <div className="flex flex-wrap xl:flex-nowrap items-start justify-between gap-3">
        {/* Top-Left: Engine Switcher + Brand + Dual .glb Hot-Swap Slots */}
        <section
          aria-label="双槽 GLB 资产热插拔舱"
          className="pointer-events-auto flex flex-col gap-2 rounded-lg bg-[#070c16]/90 border border-slate-800/80 px-3.5 py-2.5 shadow-2xl max-w-full"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              {/* Dual-Version Mode Switcher */}
              <div
                role="group"
                aria-label="引擎版本切换"
                className="flex items-center gap-1 rounded bg-[#04070e] p-1 border border-slate-800"
              >
                <button
                  type="button"
                  onClick={() => onChangeEngineVersion('transformium_glb')}
                  className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    engineVersion === 'transformium_glb'
                      ? 'bg-sky-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  ⚡ 万片磁暴解构 (.GLB)
                </button>
                <button
                  type="button"
                  disabled={isRecording}
                  onClick={() => onChangeEngineVersion('cybertron_forge_514')}
                  className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap disabled:opacity-45 ${
                    engineVersion === 'cybertron_forge_514'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  🔩 2,480件电影级守恒擎天柱
                </button>
              </div>

              <div className="flex items-baseline gap-2.5">
                <h1 className="font-display text-sm md:text-base font-bold tracking-wider text-slate-100 whitespace-nowrap">
                  TRANSFORMIUM CINEMA
                </h1>
                <span className="text-xs text-slate-400 whitespace-nowrap hidden sm:inline">
                  48,000 枚 14面棱晶 · 实心 GLB 热切
                </span>
              </div>
            </div>
            <div
              role="group"
              aria-label="双GLB电影机位选择"
              className="flex flex-wrap items-center gap-1 rounded bg-[#04070e] p-1 border border-slate-800 shrink-0"
            >
              {GLB_CAM_PRESETS.map((c) => {
                const isActive = activeCameraPreset === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => engineHandleRef.current?.setCameraPreset(c.id)}
                    className={`flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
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
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {/* SLOT A: Vehicle .glb */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragTarget('A');
              }}
              onDragLeave={() => setDragTarget(null)}
              onDrop={handleSlotDrop('A')}
              className={`flex flex-col gap-1.5 rounded border px-3 py-2 transition-colors ${
                dragTarget === 'A'
                  ? 'border-sky-400 bg-sky-950/40'
                  : 'border-slate-800/90 bg-[#0b1220]/85'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                <span className="font-medium text-slate-200 whitespace-nowrap">
                  形态 A · 载具资产 (5.2m)
                </span>
                <span className="font-mono-num text-slate-400 truncate">
                  {slotASummary ? `${slotASummary.dimensions}` : '校准中'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <label htmlFor="slot-a-preset" className="sr-only">
                  形态 A 预设模型
                </label>
                <select
                  id="slot-a-preset"
                  value={slotAPresetId}
                  onChange={(e) => engineHandleRef.current?.selectPreset('A', e.target.value)}
                  className="min-w-0 flex-1 rounded bg-[#060a12] border border-slate-700/80 px-2 py-1 text-xs text-slate-100 focus:outline-none focus:border-sky-400"
                >
                  {FORM_A_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                  {slotAPresetId === 'custom' && slotASummary && (
                    <option value="custom">{slotASummary.label}</option>
                  )}
                </select>
                <button
                  type="button"
                  onClick={() => fileInputARef.current?.click()}
                  className="flex items-center gap-1 rounded bg-slate-800/90 hover:bg-slate-700 border border-slate-600/60 px-2 py-1 text-xs text-slate-200 transition-colors whitespace-nowrap shrink-0"
                  title="拖拽或选择本地载具 .glb 文件热替换"
                >
                  <Upload className="w-3 h-3" />
                  <span>替换 .glb</span>
                </button>
                <button
                  type="button"
                  onClick={() => engineHandleRef.current?.flipSlotYaw180('A')}
                  aria-label="翻转形态 A 朝向 180 度"
                  title="翻转车头朝向 180°"
                  className="rounded bg-slate-900 hover:bg-slate-800 border border-slate-700/70 p-1 text-slate-300 transition-colors shrink-0"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* SLOT B: Mecha .glb */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragTarget('B');
              }}
              onDragLeave={() => setDragTarget(null)}
              onDrop={handleSlotDrop('B')}
              className={`flex flex-col gap-1.5 rounded border px-3 py-2 transition-colors ${
                dragTarget === 'B'
                  ? 'border-amber-400 bg-amber-950/35'
                  : 'border-slate-800/90 bg-[#0b1220]/85'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                <span className="font-medium text-slate-200 whitespace-nowrap">
                  形态 B · 机甲资产 (5.8m)
                </span>
                <span className="font-mono-num text-slate-400 truncate">
                  {slotBSummary ? `${slotBSummary.dimensions}` : '校准中'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <label htmlFor="slot-b-preset" className="sr-only">
                  形态 B 预设模型
                </label>
                <select
                  id="slot-b-preset"
                  value={slotBPresetId}
                  onChange={(e) => engineHandleRef.current?.selectPreset('B', e.target.value)}
                  className="min-w-0 flex-1 rounded bg-[#060a12] border border-slate-700/80 px-2 py-1 text-xs text-slate-100 focus:outline-none focus:border-amber-400"
                >
                  {FORM_B_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.label}
                    </option>
                  ))}
                  {slotBPresetId === 'custom' && slotBSummary && (
                    <option value="custom">{slotBSummary.label}</option>
                  )}
                </select>
                <button
                  type="button"
                  onClick={() => fileInputBRef.current?.click()}
                  className="flex items-center gap-1 rounded bg-slate-800/90 hover:bg-slate-700 border border-slate-600/60 px-2 py-1 text-xs text-slate-200 transition-colors whitespace-nowrap shrink-0"
                  title="拖拽或选择本地机甲 .glb 文件热替换"
                >
                  <Upload className="w-3 h-3" />
                  <span>替换 .glb</span>
                </button>
                <button
                  type="button"
                  onClick={() => engineHandleRef.current?.flipSlotYaw180('B')}
                  aria-label="翻转形态 B 朝向 180 度"
                  title="翻转机甲朝向 180°"
                  className="rounded bg-slate-900 hover:bg-slate-800 border border-slate-700/70 p-1 text-slate-300 transition-colors shrink-0"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Top-Right: Visual Closed-Loop & Director Control Pod */}
        <aside
          aria-label="视觉闭环与导演控制舱"
          className="pointer-events-auto flex flex-col gap-2 rounded-lg bg-[#070c16]/92 border border-slate-800/85 px-3.5 py-2.5 shadow-2xl shrink-0"
        >
          <div className="flex items-center justify-between gap-4">
            <span className="font-display text-xs font-semibold tracking-wider text-slate-200 whitespace-nowrap">
              👁️ 视觉闭环与导演控制舱
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onToggleMute}
                aria-pressed={!muted}
                aria-label={muted ? '开启合成音效 (M)' : '静音合成音效 (M)'}
                title="切换纯代码电磁音效 (M)"
                className="rounded bg-slate-900 hover:bg-slate-800 border border-slate-700/70 p-1.5 text-slate-300 hover:text-white transition-colors"
              >
                {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span className="ml-1">{muted ? "开启音效" : "音效已开"}</span>
              </button>
              <button
                type="button"
                onClick={onToggleHudHidden}
                aria-label="隐藏全部界面 (H)"
                title="全屏纯净电影检视 (快捷键 H)"
                className="flex items-center gap-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700/70 px-2 py-1 text-xs text-slate-300 hover:text-white transition-colors whitespace-nowrap"
              >
                <EyeOff className="w-3.5 h-3.5" />
                <span>隐藏 UI (H)</span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <button
              type="button"
              disabled={!ready || isRecording}
              onClick={() => engineHandleRef.current?.startClosedLoopRecording()}
              className={`flex items-center justify-center rounded px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                isRecording
                  ? 'bg-rose-700 text-white border border-rose-400/70 cursor-wait'
                  : 'bg-sky-500 hover:bg-sky-400 text-slate-950 disabled:opacity-45 disabled:cursor-not-allowed'
              }`}
            >
              <span>
                {isRecording
                  ? '🎥 正在执导录制 6s 闭环运镜...'
                  : '🎥 一键录制 6s 闭环诊断视频 (.webm)'}
              </span>
            </button>

            <button
              type="button"
              disabled={!ready || isRecording || exportingSheet}
              onClick={handleExportSheet}
              className="flex items-center justify-center rounded bg-slate-800/95 hover:bg-slate-700 border border-slate-600/80 px-3 py-2 text-xs font-medium text-slate-100 transition-colors whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <span>
                {exportingSheet ? '🖼️ 拼接分镜中...' : '🖼️ 导出 6 相位分镜检视板 (.png)'}
              </span>
            </button>
          </div>

          {/* Live Recording Timecode or Re-download Quick Links */}
          {(isRecording || lastRecordedUrl || lastContactSheetUrl) && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-400 pt-0.5">
              {isRecording ? (
                <span
                  ref={(el) => {
                    telemetryRefs.current.recordTimerReadout = el;
                  }}
                  className="font-mono-num text-rose-300"
                >
                  0.00s / 6.00s
                </span>
              ) : (
                <span>闭环产物就绪 · 可直接拖入对话框巡检</span>
              )}
              <div className="flex items-center gap-3">
                {lastRecordedUrl && !isRecording && (
                  <a
                    href={lastRecordedUrl}
                    download="transformium_closed_loop_check.webm"
                    className="text-sky-400 hover:underline whitespace-nowrap"
                  >
                    重下 6s 视频 (.webm)
                  </a>
                )}
                {lastContactSheetUrl && !isRecording && (
                  <a
                    href={lastContactSheetUrl}
                    download="transformium_6phase_sheet.png"
                    className="text-amber-400 hover:underline whitespace-nowrap"
                  >
                    重下 6 相位分镜 (.png)
                  </a>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* CENTER STATUS BANNER (Loading / Error only; unobstructed when ready) */}
      {(loadingMessage || errorMessage) && (
        <div className="pointer-events-auto mx-auto max-w-xl rounded-lg bg-[#070c16]/95 border border-slate-700/80 px-4 py-2.5 text-xs text-slate-200 shadow-xl flex items-center gap-3">
          {errorMessage ? (
            <>
              <span className="text-rose-400 font-medium">{errorMessage}</span>
              <button
                type="button"
                onClick={onDismissError}
                className="ml-auto rounded bg-slate-800 px-2 py-0.5 text-slate-300 hover:text-white whitespace-nowrap"
              >
                关闭
              </button>
            </>
          ) : (
            <span>{loadingMessage}</span>
          )}
        </div>
      )}

      {/* BOTTOM STACK: Compact Combat Arena Ribbon (when active) + Minimalist Director Scrubber Dock */}
      <div className="pointer-events-none mx-auto w-full max-w-[980px] flex flex-col gap-2">
        {combatMode && combatHud && (
          <div
            data-testid="glb-combat-hud-ribbon"
            className="pointer-events-auto flex flex-col gap-1.5 rounded-lg bg-[#0b0612]/92 border border-rose-500/55 px-3.5 py-2 shadow-2xl w-full"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-display font-bold tracking-wider text-rose-300 whitespace-nowrap">
                  ⚔️ 实战演练 · 波次 {combatHud.wave}
                </span>
                <span className="font-mono-num text-amber-300 whitespace-nowrap">
                  敌机 {combatHud.aliveCount} · 击毁 {combatHud.kills} · 评分 {combatHud.score}
                </span>
                <span
                  data-testid="glb-combat-rank"
                  className={`rounded px-1.5 py-0.5 font-display text-[11px] font-bold tracking-wider border whitespace-nowrap ${
                    combatHud.comboRank === 'SSS' || combatHud.comboRank === 'SS'
                      ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                      : 'bg-sky-500/15 border-sky-400/50 text-sky-200'
                  }`}
                >
                  {combatHud.comboRank} · {combatHud.combo}x
                </span>
                <span className="font-mono-num text-cyan-300 whitespace-nowrap">
                  护盾 {combatHud.playerShield}%
                </span>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-amber-200 whitespace-nowrap">超载</span>
                  <div className="w-16 h-1.5 rounded bg-slate-800 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        combatHud.overdriveReady ? 'bg-amber-400' : 'bg-sky-400'
                      }`}
                      style={{ width: `${combatHud.overdrivePct}%` }}
                    />
                  </div>
                  <span className="font-mono-num text-[11px] text-amber-200">
                    {combatHud.overdrivePct}%
                  </span>
                </div>
                {combatHud.lockedTargetName && (
                  <span className="text-rose-200 whitespace-nowrap">
                    锁定: {combatHud.lockedTargetName} ({combatHud.lockedTargetHpPct}% HP)
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={onFireLockedIonCannon}
                  className="rounded bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/70 px-2 py-0.5 text-[11px] font-semibold text-cyan-200 whitespace-nowrap"
                >
                  锁敌巨炮 [F]
                </button>
                <button
                  type="button"
                  onClick={onTriggerCombatGuard}
                  className={`flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-semibold whitespace-nowrap ${
                    combatHud.guardActive
                      ? 'bg-emerald-500/35 border-emerald-300 text-emerald-100'
                      : 'bg-emerald-950/60 hover:bg-emerald-900/70 border-emerald-500/60 text-emerald-200'
                  }`}
                >
                  <Shield className="w-3 h-3" />
                  <span>{combatHud.guardActive ? '弹反护盾中' : '弹反 [V]'}</span>
                </button>
                <button
                  type="button"
                  disabled={!combatHud.overdriveReady}
                  onClick={onTriggerCombatOverdrive}
                  className={`rounded border px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ${
                    combatHud.overdriveReady
                      ? 'bg-amber-500 hover:bg-amber-400 border-amber-300 text-slate-950'
                      : 'bg-slate-900/70 border-slate-700/70 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  星核必杀
                </button>
                <button
                  type="button"
                  onClick={onCycleCombatTarget}
                  className="rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 px-2 py-0.5 text-[11px] text-slate-200 whitespace-nowrap"
                >
                  切靶 [Tab]
                </button>
                <button
                  type="button"
                  onClick={onResetCombatEncounter}
                  className="rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 px-2 py-0.5 text-[11px] text-slate-300 whitespace-nowrap"
                >
                  重置波次
                </button>
              </div>
            </div>

            {combatHud.lockedTargetParts.length > 0 && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-rose-500/25 text-[11px]">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-slate-400 whitespace-nowrap">部位狙击:</span>
                  {combatHud.lockedTargetParts.map((part) => {
                    const selected = combatHud.targetFocusPart === part.partId;
                    return (
                      <button
                        key={part.partId}
                        type="button"
                        onClick={() => onSelectCombatTargetPart(part.partId)}
                        className={`rounded border px-1.5 py-0.5 font-mono-num transition-colors whitespace-nowrap ${
                          selected
                            ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                            : 'bg-slate-900/80 border-slate-700/80 text-slate-300 hover:text-white'
                        }`}
                      >
                        {part.shortLabel} {part.integrityPct}%·{part.stateLabel}
                      </button>
                    );
                  })}
                </div>
                {combatHud.lastCalloutText && (
                  <span className="text-rose-200/90 truncate">{combatHud.lastCalloutText}</span>
                )}
              </div>
            )}
          </div>
        )}

        <section
          aria-label="底部导演磁暴手搓控制栏"
          className="pointer-events-auto w-full rounded-lg bg-[#070c16]/92 border border-slate-800/85 px-4 py-3 shadow-2xl flex flex-col gap-2.5"
        >
        {/* Row 1: Play / Scrub Slider 0.000 <-> 1.000 + Phase Telemetry */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-3">
          <button
            type="button"
            disabled={!ready || isRecording}
            onClick={() => engineHandleRef.current?.triggerAutoTransform()}
            className="flex items-center gap-1.5 rounded bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-3.5 py-1.5 text-xs transition-colors whitespace-nowrap shrink-0 disabled:opacity-45"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>触发磁暴变形</span>
          </button>

          <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
            <span className="font-mono-num text-[11px] text-slate-400 whitespace-nowrap">
              0.000
            </span>
            <label htmlFor="transformium-scrubber" className="sr-only">
              变形进度帧级手搓滑块
            </label>
            <input
              id="transformium-scrubber"
              ref={(el) => {
                telemetryRefs.current.scrubberInput = el;
              }}
              type="range"
              min={0}
              max={1}
              step={0.001}
              defaultValue={0}
              disabled={!ready || isRecording}
              onInput={(e) =>
                engineHandleRef.current?.scrubTo(
                  parseFloat((e.target as HTMLInputElement).value)
                )
              }
              onChange={(e) => engineHandleRef.current?.scrubTo(parseFloat(e.target.value))}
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
            className="hidden lg:inline-block text-xs text-slate-300 whitespace-nowrap shrink-0 min-w-[230px] text-right"
          >
            载具巡航态 · 120 KM/H 实心清漆
          </span>
        </div>

        {/* Row 2: 3 Flow-Field Modes + Duration Selector (1.2s <-> 5.0s) + Quick Vortex 0.50 Lock */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-800/80">
          {/* Flow-Field Mode Segmented Control */}
          <div
            role="group"
            aria-label="半空磁暴流场切换"
            className="flex flex-wrap items-center gap-1 rounded bg-[#04070e] p-1 border border-slate-800/90"
          >
            {FLOW_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangeFlowMode(m.id)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  flowMode === m.id
                    ? 'bg-slate-800 text-sky-300 border border-sky-500/45'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Quick Hover-Inspect 0.500 Button + Duration Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={!ready || isRecording}
              onClick={() => engineHandleRef.current?.scrubTo(0.5)}
              className="rounded bg-slate-900 hover:bg-slate-800 border border-violet-500/40 px-2.5 py-1 text-xs text-violet-300 transition-colors whitespace-nowrap disabled:opacity-45"
              title="将进度精准悬停在 0.500 检视半空惊破天中空涡环与电弧"
            >
              悬停 0.500 涡环检视
            </button>

            <div
              role="group"
              aria-label="变形时长调节"
              className="flex items-center gap-1 rounded bg-[#04070e] p-1 border border-slate-800/90"
            >
              {DURATION_PRESETS.map((d) => (
                <button
                  key={d.sec}
                  type="button"
                  onClick={() => onChangeDuration(d.sec)}
                  className={`rounded px-2 py-1 text-xs font-mono-num transition-colors whitespace-nowrap ${
                    Math.abs(durationSec - d.sec) < 0.15
                      ? 'bg-slate-800 text-amber-300 border border-amber-500/45'
                      : 'text-slate-400 hover:text-slate-200 border border-transparent'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Row 3: AAA Mecha Heavy Combat & GLSL Weaponry Bar (Parity with Cybertron Forge!) */}
        <div
          role="group"
          aria-label="双GLB机甲3A实战重武连招栏"
          className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-slate-800/80"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              disabled={!ready || isRecording}
              onClick={onToggleCombatMode}
              data-testid="glb-combat-toggle-btn"
              className={`flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap disabled:opacity-45 ${
                combatMode
                  ? 'bg-rose-600 hover:bg-rose-500 border-rose-300 text-white'
                  : 'bg-rose-950/60 hover:bg-rose-900/75 border-rose-500/55 text-rose-200'
              }`}
              title="开启/退出敌机波次实战演练（支持锁敌巨炮、部位装甲破损、弹反与星核超载必杀 · 快捷键 K）"
            >
              <Target className="w-3.5 h-3.5" />
              <span>{combatMode ? '退出实战 (K)' : '实战演练 (K)'}</span>
            </button>

            <button
              type="button"
              disabled={!ready || isRecording}
              onClick={() => engineHandleRef.current?.triggerHeavyMelee()}
              className="flex items-center gap-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-amber-500/45 px-2.5 py-1 text-xs font-medium text-amber-300 transition-colors whitespace-nowrap disabled:opacity-45"
              title="若处于载具态将自动瞬变机甲并挥出三连烈焰裂斩 + 卡肉顿帧 (快捷键 E)"
            >
              <Swords className="w-3.5 h-3.5" />
              <span>重刃三连裂斩 (E)</span>
            </button>

            <button
              type="button"
              disabled={!ready || isRecording}
              onClick={() =>
                combatMode
                  ? onFireLockedIonCannon()
                  : engineHandleRef.current?.triggerChargedIonCannon()
              }
              className="flex items-center gap-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-cyan-500/45 px-2.5 py-1 text-xs font-medium text-cyan-300 transition-colors whitespace-nowrap disabled:opacity-45"
              title="左臂三管电磁轨炮漩涡蓄力 + 螺旋重弹远端等离子轰爆 + 后坐力滑退 (快捷键 F)"
            >
              <Crosshair className="w-3.5 h-3.5" />
              <span>蓄力离子巨炮 (F)</span>
            </button>

            <button
              type="button"
              disabled={!ready || isRecording}
              onClick={() => engineHandleRef.current?.triggerGroundSlam()}
              className="flex items-center gap-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-orange-500/45 px-2.5 py-1 text-xs font-medium text-orange-300 transition-colors whitespace-nowrap disabled:opacity-45"
              title="冲天直飞 +16.2米 + 超音速陨落三点式锤地砸出 -0.88米真实3D凹陷深坑 (快捷键 G)"
            >
              <Hammer className="w-3.5 h-3.5" />
              <span>飞天陨落砸地 (G)</span>
            </button>

            <button
              type="button"
              disabled={!ready || isRecording}
              onClick={() => engineHandleRef.current?.triggerHyperBeam()}
              className="flex items-center gap-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-emerald-500/45 px-2.5 py-1 text-xs font-medium text-emerald-300 transition-colors whitespace-nowrap disabled:opacity-45"
              title="五层菲涅尔核心 + FBM电浆湍流 + 双螺旋能量带轰击巨束 (快捷键 Q)"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>超载螺旋巨束 (Q)</span>
            </button>
          </div>

          {/* Inline Angle-Adjustable Ion Rail-Cannon Controls */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="flex items-center gap-1 text-slate-300 whitespace-nowrap">
              <span className="text-cyan-300">炮仰</span>
              <input
                type="range"
                aria-label="双GLB离子巨炮俯仰角"
                min={CANNON_PITCH_MIN_DEG}
                max={CANNON_PITCH_MAX_DEG}
                step={1}
                disabled={!ready || isRecording}
                value={cannonPitchDeg}
                onChange={(e) => onChangeCannonAim(Number(e.target.value), cannonYawDeg)}
                className="cyber-scrubber w-20"
              />
              <span className="font-mono-num text-cyan-300 w-8 text-right">
                {cannonPitchDeg > 0 ? `+${Math.round(cannonPitchDeg)}` : Math.round(cannonPitchDeg)}°
              </span>
            </label>

            <label className="flex items-center gap-1 text-slate-300 whitespace-nowrap">
              <span className="text-cyan-300">偏航</span>
              <input
                type="range"
                aria-label="双GLB离子巨炮偏航角"
                min={CANNON_YAW_MIN_DEG}
                max={CANNON_YAW_MAX_DEG}
                step={1}
                disabled={!ready || isRecording}
                value={cannonYawDeg}
                onChange={(e) => onChangeCannonAim(cannonPitchDeg, Number(e.target.value))}
                className="cyber-scrubber w-20"
              />
              <span className="font-mono-num text-cyan-300 w-8 text-right">
                {cannonYawDeg > 0 ? `+${Math.round(cannonYawDeg)}` : Math.round(cannonYawDeg)}°
              </span>
            </label>

            <button
              type="button"
              disabled={!ready || isRecording}
              onClick={() => onChangeCannonAim(32, 0)}
              className="rounded bg-slate-900 hover:bg-slate-800 border border-slate-700/80 px-2 py-0.5 text-[11px] text-amber-300 transition-colors whitespace-nowrap disabled:opacity-45"
            >
              防空 +32°
            </button>
          </div>
        </div>
        </section>
      </div>
    </div>
  );
}
