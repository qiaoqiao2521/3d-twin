/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MutableRefObject, useEffect, useRef, useState } from 'react';
import {
  Activity,
  ChevronDown,
  ChevronRight,
  Crosshair,
  Film,
  FlaskConical,
  Gauge,
  Radio,
  RotateCcw,
  Skull,
  Sliders,
  Video,
  Volume2,
  Waves,
  X,
} from 'lucide-react';
import {
  CaeSimulationMode,
  ClipAxisId,
  DEFAULT_ENGINEERING_LAB_STATE,
  EngineeringLabState,
  FeaColormapId,
  MultibodyTelemetryRingBuffer,
  OPTICAL_PRESET_TABLE,
  OpticalPresetId,
  SolverKernelId,
  TELEMETRY_RING_CAPACITY,
} from '../forge/caeAndPhysicsLab';
import {
  ANOMALY_BEHAVIOR_OPTIONS,
  AnomalyBehaviorMode,
  isStaticAnomalyCharacter,
} from '../forge/anomalyRegistry';
import {
  HORROR_AUDIO_MODE_OPTIONS,
  HORROR_AUDIO_PROFILES,
  type HorrorAudioModeOverride,
  getHorrorAudioProfile,
} from '../engine/horrorAudioModulator';
import {
  NIGHTMARE_HORROR_IDS,
  isNightmareHorrorCharacter,
  type NightmareHorrorId,
} from '../forge/nightmareHorrorBlueprints';
import { type CybertronCharacterId } from '../forge/forgeCharacters';
import { type CybertronForgeHandle } from './CybertronForgeViewport';

interface EngineeringLabDrawerProps {
  open: boolean;
  hudHidden: boolean;
  characterId: CybertronCharacterId;
  forgeHandleRef: MutableRefObject<CybertronForgeHandle | null>;
  labState: EngineeringLabState;
  telemetryBufferRef: MutableRefObject<MultibodyTelemetryRingBuffer>;
  onSelectCharacter: (charId: CybertronCharacterId) => void;
  onPatchLabState: (patch: Partial<EngineeringLabState>) => void;
  onSelectOpticalPreset: (presetId: OpticalPresetId) => void;
  onResetDefaults: () => void;
  onClose: () => void;
}

const CAE_MODES: { id: CaeSimulationMode; label: string; desc: string }[] = [
  { id: 'pbr', label: 'PBR 渲染', desc: '多层清漆与微表面金属光学渲染' },
  { id: 'fea_stress', label: '载荷示意', desc: '程序运动产生的示意色谱，未进行材料有限元求解' },
  { id: 'cfd_wind', label: '流线示意', desc: '角色运动流线与尾涡视觉效果' },
  { id: 'cad_section', label: '形体剖切', desc: '程序网格截面与场景尺度参考，不是制造图纸' },
];

const FEA_COLORMAPS: { id: FeaColormapId; label: string }[] = [
  { id: 'turbo', label: 'Google Turbo' },
  { id: 'inferno', label: 'Inferno 热辐射' },
  { id: 'viridis', label: 'Viridis 等感知' },
];

const CLIP_AXES: { id: ClipAxisId; label: string }[] = [
  { id: 'none', label: '关闭' },
  { id: 'x', label: 'X 纵剖' },
  { id: 'y', label: 'Y 横剖' },
  { id: 'z', label: 'Z 冠剖' },
];

export function EngineeringLabDrawer({
  open,
  hudHidden,
  characterId,
  forgeHandleRef,
  labState,
  telemetryBufferRef,
  onSelectCharacter,
  onPatchLabState,
  onSelectOpticalPreset,
  onResetDefaults,
  onClose,
}: EngineeringLabDrawerProps) {
  const [expanded, setExpanded] = useState<Record<number, boolean>>({
    0: true,
    6: true,
    1: false,
    2: false,
    3: false,
    4: false,
    5: false,
  });
  const isStaticAnomaly = isStaticAnomalyCharacter(characterId);
  const isHorrorEntity = isNightmareHorrorCharacter(characterId);
  const activeHorrorProfile = getHorrorAudioProfile(characterId);
  const activeAnomalyOption =
    ANOMALY_BEHAVIOR_OPTIONS.find((opt) => opt.id === labState.anomalyBehaviorMode) ??
    ANOMALY_BEHAVIOR_OPTIONS[0];

  const handleSelectAnomalyBehavior = (mode: AnomalyBehaviorMode) => {
    forgeHandleRef.current?.setAnomalyBehaviorMode(mode, labState.anomalyBehaviorIntensity);
    onPatchLabState({ anomalyBehaviorMode: mode });
  };

  const handleChangeAnomalyIntensity = (nextIntensity: number) => {
    forgeHandleRef.current?.setAnomalyBehaviorMode(labState.anomalyBehaviorMode, nextIntensity);
    onPatchLabState({ anomalyBehaviorIntensity: nextIntensity });
  };

  const handleToggleHorrorAudio = () => {
    const nextEnabled = !labState.horrorAudioEnabled;
    onPatchLabState({ horrorAudioEnabled: nextEnabled });
    if (nextEnabled) {
      forgeHandleRef.current?.unlockHorrorAudio();
      if (isHorrorEntity) {
        forgeHandleRef.current?.triggerHorrorAudioPreview(characterId);
      }
    }
  };

  const handleSelectHorrorAudioMode = (mode: HorrorAudioModeOverride) => {
    onPatchLabState({ horrorAudioMode: mode, horrorAudioEnabled: true });
    forgeHandleRef.current?.unlockHorrorAudio();
    if (isHorrorEntity) {
      forgeHandleRef.current?.triggerHorrorAudioPreview(characterId);
    }
  };

  const handleSelectHorrorSoundboardEntity = (horrorId: NightmareHorrorId) => {
    onSelectCharacter(horrorId);
    onPatchLabState({ horrorAudioEnabled: true });
    forgeHandleRef.current?.triggerHorrorAudioPreview(horrorId);
  };

  const handleAuditionHorrorAudio = () => {
    const targetId: NightmareHorrorId = isHorrorEntity ? characterId : 'h_spider_bridge';
    if (!isHorrorEntity) {
      onSelectCharacter(targetId);
    }
    onPatchLabState({ horrorAudioEnabled: true });
    forgeHandleRef.current?.triggerHorrorAudioPreview(targetId);
  };

  const oscCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dimReadoutRef = useRef<HTMLSpanElement | null>(null);
  const stabilityReadoutRef = useRef<HTMLSpanElement | null>(null);
  const horrorDroneHzRef = useRef<HTMLSpanElement | null>(null);
  const horrorShriekHzRef = useRef<HTMLSpanElement | null>(null);
  const horrorFmDepthRef = useRef<HTMLSpanElement | null>(null);
  const horrorFilterHzRef = useRef<HTMLSpanElement | null>(null);
  const horrorCadenceBarRef = useRef<HTMLDivElement | null>(null);
  const horrorAudioStateRef = useRef<HTMLSpanElement | null>(null);

  const toggleAccordion = (idx: number) => {
    setExpanded((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  // Zero-GC 60FPS Telemetry & ZMP Stability Oscilloscope Painter (runs ONLY when drawer is open!)
  useEffect(() => {
    if (!open || hudHidden) return;
    let rafId = 0;

    const paintTelemetry = () => {
      const canvas = oscCanvasRef.current;
      const buf = telemetryBufferRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.fillStyle = '#030711';
          ctx.fillRect(0, 0, w, h);

          // 1. Left Box (0..92): CoM & Zero-Moment Point (ZMP) Support-Polygon Radar
          const radarSize = 88;
          const rx0 = 4;
          const ry0 = 4;
          const rcx = rx0 + radarSize * 0.5;
          const rcy = ry0 + radarSize * 0.5;

          ctx.strokeStyle = 'rgba(51, 65, 85, 0.75)';
          ctx.lineWidth = 1;
          ctx.strokeRect(rx0, ry0, radarSize, radarSize);

          // Crosshairs
          ctx.beginPath();
          ctx.moveTo(rcx, ry0 + 4);
          ctx.lineTo(rcx, ry0 + radarSize - 4);
          ctx.moveTo(rx0 + 4, rcy);
          ctx.lineTo(rx0 + radarSize - 4, rcy);
          ctx.stroke();

          // Support polygon (hexagonal foot stance envelope +/-1.05m X, +/-0.85m Z)
          const polyRx = 28;
          const polyRz = 24;
          const zmpDistNorm = Math.hypot(buf.zmpX / 1.05, buf.zmpZ / 0.85);
          const isStable = zmpDistNorm <= 1.0;

          ctx.beginPath();
          ctx.moveTo(rcx - polyRx * 0.65, rcy - polyRz);
          ctx.lineTo(rcx + polyRx * 0.65, rcy - polyRz);
          ctx.lineTo(rcx + polyRx, rcy);
          ctx.lineTo(rcx + polyRx * 0.65, rcy + polyRz);
          ctx.lineTo(rcx - polyRx * 0.65, rcy + polyRz);
          ctx.lineTo(rcx - polyRx, rcy);
          ctx.closePath();
          ctx.fillStyle = isStable
            ? 'rgba(16, 185, 129, 0.12)'
            : 'rgba(244, 63, 94, 0.18)';
          ctx.fill();
          ctx.strokeStyle = isStable
            ? 'rgba(52, 211, 153, 0.75)'
            : 'rgba(251, 113, 133, 0.88)';
          ctx.stroke();

          // CoM marker (amber)
          const comPx = rcx + Math.max(-36, Math.min(36, buf.comX * 24));
          const comPz = rcy + Math.max(-36, Math.min(36, buf.comZ * 24));
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(comPx, comPz, 3.0, 0, Math.PI * 2);
          ctx.fill();

          // ZMP marker (cyan when stable, rose when dynamic)
          const zmpPx = rcx + Math.max(-38, Math.min(38, buf.zmpX * 24));
          const zmpPz = rcy + Math.max(-38, Math.min(38, buf.zmpZ * 24));
          ctx.fillStyle = isStable ? '#38bdf8' : '#fb7185';
          ctx.beginPath();
          ctx.arc(zmpPx, zmpPz, 3.6, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#94a3b8';
          ctx.font = '9px monospace';
          ctx.fillText('CoM/ZMP', rx0 + 4, ry0 + 10);

          // 2. Right Box (98..w-4): Multibody Ek(t), |L(t)| & Peak Stress Waveforms
          const gx0 = 98;
          const gw = w - gx0 - 4;
          const gy0 = 4;
          const gh = h - 8;

          ctx.strokeStyle = 'rgba(30, 41, 59, 0.85)';
          ctx.strokeRect(gx0, gy0, gw, gh);

          // Horizontal grid lines
          ctx.beginPath();
          ctx.moveTo(gx0, gy0 + gh * 0.33);
          ctx.lineTo(gx0 + gw, gy0 + gh * 0.33);
          ctx.moveTo(gx0, gy0 + gh * 0.66);
          ctx.lineTo(gx0 + gw, gy0 + gh * 0.66);
          ctx.stroke();

          const count = buf.sampleCount;
          if (count > 1) {
            const drawSeries = (
              arr: Float32Array,
              scaleMax: number,
              stroke: string
            ) => {
              ctx.strokeStyle = stroke;
              ctx.lineWidth = 1.35;
              ctx.beginPath();
              for (let k = 0; k < count; k++) {
                const ringIdx =
                  (buf.writeCursor - count + k + TELEMETRY_RING_CAPACITY) %
                  TELEMETRY_RING_CAPACITY;
                const norm = Math.max(0, Math.min(1, arr[ringIdx] / scaleMax));
                const x = gx0 + (k / Math.max(1, TELEMETRY_RING_CAPACITY - 1)) * gw;
                const y = gy0 + gh - 3 - norm * (gh - 14);
                if (k === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
              }
              ctx.stroke();
            };

            drawSeries(buf.stressPeakHistory, 850.0, '#fb7185'); // Stress MPa (rose)
            drawSeries(buf.ekHistory, 240.0, '#38bdf8'); // Ek kJ (cyan)
            drawSeries(buf.angMomHistory, 320.0, '#fbbf24'); // |L| kNms (amber)
          }

          ctx.font = '9.5px monospace';
          ctx.fillStyle = '#38bdf8';
          ctx.fillText(`Ek:${buf.kineticEnergyKJ.toFixed(1)}kJ`, gx0 + 4, gy0 + 11);
          ctx.fillStyle = '#fbbf24';
          ctx.fillText(`|L|:${buf.angularMomentumKNms.toFixed(1)}`, gx0 + 74, gy0 + 11);
          ctx.fillStyle = '#fb7185';
          ctx.fillText(
            `示意 ${Math.round(buf.peakStressMpa)}`,
            gx0 + 144,
            gy0 + 11
          );
          ctx.fillStyle = '#94a3b8';
          ctx.fillText(
            `${buf.frameTimeMs.toFixed(1)}ms`,
            gx0 + gw - 42,
            gy0 + gh - 4
          );

          if (dimReadoutRef.current) {
            dimReadoutRef.current.textContent = `${buf.bboxLenM.toFixed(2)}×${buf.bboxWidM.toFixed(2)}×${buf.bboxHeiM.toFixed(2)}m`;
          }
          if (stabilityReadoutRef.current) {
            stabilityReadoutRef.current.textContent = isStable
              ? 'ZMP 稳态包络'
              : 'ZMP 动态机动';
            stabilityReadoutRef.current.className = isStable
              ? 'font-mono-num text-[10px] text-emerald-400'
              : 'font-mono-num text-[10px] text-rose-400';
          }
        }
      }

      // Live Zero-GC Horror Audio Modulator Frequency-Modulation Monitor
      const hTel = forgeHandleRef.current?.getHorrorAudioTelemetry();
      if (hTel) {
        if (horrorDroneHzRef.current) {
          horrorDroneHzRef.current.textContent = `${hTel.droneFreqHz.toFixed(1)} Hz`;
        }
        if (horrorShriekHzRef.current) {
          horrorShriekHzRef.current.textContent = `${Math.round(hTel.shriekFreqHz)} Hz`;
        }
        if (horrorFmDepthRef.current) {
          horrorFmDepthRef.current.textContent = `±${Math.round(hTel.fmDepthHz)} Hz`;
        }
        if (horrorFilterHzRef.current) {
          horrorFilterHzRef.current.textContent = `${Math.round(hTel.filterCutoffHz)} Hz`;
        }
        if (horrorCadenceBarRef.current) {
          const pct = Math.round(Math.max(0, Math.min(1, hTel.cadenceEnergy01)) * 100);
          horrorCadenceBarRef.current.style.width = `${pct}%`;
        }
        if (horrorAudioStateRef.current) {
          horrorAudioStateRef.current.textContent = !hTel.active
            ? '待机（非恐怖体或已静音）'
            : hTel.audioContextState === 'running'
              ? 'WebAudio 实时调频中'
              : '就绪 · 点击试听解锁发声';
        }
      }
      rafId = requestAnimationFrame(paintTelemetry);
    };

    rafId = requestAnimationFrame(paintTelemetry);
    return () => cancelAnimationFrame(rafId);
  }, [open, hudHidden, telemetryBufferRef, forgeHandleRef]);

  if (!open || hudHidden) return null;

  return (
    <aside
      aria-label="工程实验舱控制抽屉"
      className="pointer-events-auto absolute right-4 top-10 bottom-10 z-30 w-[calc(100%-2rem)] max-w-[330px] md:top-[110px] md:bottom-[128px] rounded-lg bg-[#060b14]/96 border border-slate-700/85 shadow-2xl flex flex-col overflow-hidden text-slate-200"
    >
      {/* Drawer Header */}
      <div className="flex items-center justify-between px-3 py-2 bg-[#040811] border-b border-slate-800 shrink-0">
        <div className="flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-amber-400" />
          <span className="text-xs font-bold tracking-wide text-slate-100">
            ⚙️ 角色实验舱 · 光学与运动示意
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="收起工程实验舱 (E)"
          className="flex items-center gap-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700/80 px-2 py-0.5 text-[11px] text-slate-300 hover:text-white transition-colors"
        >
          <span>收起 [E]</span>
          <X className="w-3 h-3" />
        </button>
      </div>

      {/* Scrollable Accordion Body */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-800/90 text-xs">
        {/* ACCORDION 0: ANOMALY BEHAVIOR (NON-HUMANOID STATIC IDLE RHYTHM CONTROLLER) */}
        <div data-testid="anomaly-behavior-section">
          <button
            type="button"
            aria-expanded={expanded[0]}
            onClick={() => toggleAccordion(0)}
            className="w-full flex items-center justify-between px-3 py-2 bg-[#0b1020] hover:bg-[#10182d] text-left font-semibold text-fuchsia-300 transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5" />
              <span>Anomaly Behavior · 异常静滞律动</span>
            </span>
            {expanded[0] ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {expanded[0] && (
            <div className="px-3 py-2.5 flex flex-col gap-2 bg-[#060b14]">
              <div className="flex items-center justify-between gap-2 rounded bg-[#040811] border border-slate-800 px-2 py-1.5">
                <span
                  data-testid="anomaly-behavior-target-status"
                  className={`text-[10.5px] font-semibold ${
                    isStaticAnomaly ? 'text-emerald-300' : 'text-slate-400'
                  }`}
                >
                  {isStaticAnomaly
                    ? `静滞异常体已激活 · ${activeAnomalyOption.label}`
                    : '当前为动态运动角色（仅对非人形异常体生效）'}
                </span>
                {!isStaticAnomaly && (
                  <button
                    type="button"
                    data-testid="anomaly-behavior-preview-btn"
                    onClick={() => onSelectCharacter('c_cthulhu')}
                    className="rounded bg-fuchsia-500/20 hover:bg-fuchsia-500/35 border border-fuchsia-400/60 px-1.5 py-0.5 text-[10px] font-semibold text-fuchsia-200 whitespace-nowrap transition-colors"
                  >
                    切至克苏鲁预览
                  </button>
                )}
              </div>

              <div
                role="radiogroup"
                aria-label="Anomaly Behavior 静态待机律动模式"
                className="flex flex-col gap-1.5"
              >
                {ANOMALY_BEHAVIOR_OPTIONS.map((opt) => {
                  const active = labState.anomalyBehaviorMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      data-testid={`anomaly-behavior-mode-${opt.id}`}
                      onClick={() => handleSelectAnomalyBehavior(opt.id)}
                      className={`rounded border px-2.5 py-1.5 text-left transition-colors ${
                        active
                          ? 'bg-fuchsia-500/20 border-fuchsia-400/80 text-fuchsia-100 shadow-sm'
                          : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11.5px] font-semibold">{opt.label}</span>
                        <span
                          className={`rounded px-1.5 py-0.2 font-mono text-[9.5px] font-bold ${
                            active
                              ? 'bg-fuchsia-400 text-slate-950'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {opt.badge}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10px] leading-snug text-slate-400">
                        {opt.desc}
                      </p>
                    </button>
                  );
                })}
              </div>

              <label className="flex items-center justify-between gap-2 pt-0.5">
                <span className="text-slate-300">诡异律动幅度增益</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    aria-label="Anomaly Behavior 诡异律动幅度增益"
                    data-testid="anomaly-behavior-intensity-slider"
                    min={0.25}
                    max={1.6}
                    step={0.05}
                    value={labState.anomalyBehaviorIntensity}
                    onChange={(e) => handleChangeAnomalyIntensity(parseFloat(e.target.value))}
                    className="cyber-scrubber w-28"
                  />
                  <span
                    data-testid="anomaly-behavior-intensity-value"
                    className="font-mono-num text-[11px] text-fuchsia-300 w-10 text-right"
                  >
                    {Math.round(labState.anomalyBehaviorIntensity * 100)}%
                  </span>
                </div>
              </label>
            </div>
          )}
        </div>

        {/* ACCORDION 6: HORROR AUDIO MODULATOR (PROCEDURAL WEB AUDIO DRONE & DISTORTED SHRIEK FM) */}
        <div data-testid="horror-audio-modulator-section">
          <button
            type="button"
            aria-expanded={expanded[6]}
            onClick={() => toggleAccordion(6)}
            className="w-full flex items-center justify-between px-3 py-2 bg-[#160910] hover:bg-[#1f0c16] text-left font-semibold text-rose-300 transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <Waves className="w-3.5 h-3.5 text-rose-400" />
              <span>Horror Audio Modulator · 恐怖声学调制</span>
            </span>
            {expanded[6] ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {expanded[6] && (
            <div className="px-3 py-2.5 flex flex-col gap-2 bg-[#070810]">
              {/* Active Horror Profile Status Card */}
              <div className="rounded bg-[#0f0810] border border-rose-900/60 px-2.5 py-2 flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span
                    data-testid="horror-audio-profile-title"
                    className={`text-[11px] font-bold truncate ${
                      activeHorrorProfile ? 'text-rose-200' : 'text-slate-400'
                    }`}
                  >
                    {activeHorrorProfile
                      ? `${activeHorrorProfile.badgeIcon} ${activeHorrorProfile.profileTitle}`
                      : '当前为非恐怖实体（切换下方角色激活）'}
                  </span>
                  {activeHorrorProfile && (
                    <span className="shrink-0 rounded bg-rose-500/20 border border-rose-400/50 px-1.5 py-0.5 text-[9.5px] font-semibold text-rose-200">
                      {activeHorrorProfile.voiceLabel}
                    </span>
                  )}
                </div>
                <p className="text-[10px] leading-snug text-slate-400">
                  {activeHorrorProfile
                    ? activeHorrorProfile.sonicSignature
                    : '为 5 个恐怖实体独立分配 procedural 低频嗡嗡声 / FM 扭曲尖叫声，并随动画律动实时调频。'}
                </p>
              </div>

              {/* 5-Horror Entity Quick Soundboard Switcher */}
              <div className="flex flex-col gap-1">
                <span className="text-[10px] font-medium text-slate-400 flex items-center gap-1">
                  <Skull className="w-3 h-3 text-rose-400" />
                  <span>恐怖体声纹快捷切换与试听</span>
                </span>
                <div className="grid grid-cols-5 gap-1">
                  {NIGHTMARE_HORROR_IDS.map((hid) => {
                    const prof = HORROR_AUDIO_PROFILES[hid];
                    const selected = characterId === hid;
                    return (
                      <button
                        key={hid}
                        type="button"
                        data-testid={`horror-audio-entity-${hid}`}
                        onClick={() => handleSelectHorrorSoundboardEntity(hid)}
                        title={`${prof.shortName}：${prof.profileTitle}`}
                        className={`rounded border px-1 py-1 text-center transition-colors ${
                          selected
                            ? 'bg-rose-500/25 border-rose-400 text-rose-100 font-bold'
                            : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-rose-700/70 hover:text-white'
                        }`}
                      >
                        <div className="text-xs leading-none">{prof.badgeIcon}</div>
                        <div className="mt-0.5 text-[9px] truncate leading-tight">
                          {prof.shortName.slice(0, 3)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Master Toggle & Web Audio Audition Row */}
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  role="switch"
                  aria-checked={labState.horrorAudioEnabled}
                  data-testid="horror-audio-toggle"
                  onClick={handleToggleHorrorAudio}
                  className={`rounded border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                    labState.horrorAudioEnabled
                      ? 'bg-rose-600/25 border-rose-400/80 text-rose-100'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {labState.horrorAudioEnabled ? '调制器：已开启' : '调制器：已关闭'}
                </button>
                <button
                  type="button"
                  data-testid="horror-audio-audition-btn"
                  onClick={handleAuditionHorrorAudio}
                  className="flex items-center justify-center gap-1 rounded bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/70 px-2 py-1.5 text-[11px] font-semibold text-rose-100 transition-colors"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{isHorrorEntity ? '试听当前声纹' : '切蜘蛛女试听'}</span>
                </button>
              </div>

              {/* 3-Way Procedural Synthesis Mode Selector */}
              <div
                role="radiogroup"
                aria-label="Horror Audio 合成声纹模式"
                className="grid grid-cols-3 gap-1"
              >
                {HORROR_AUDIO_MODE_OPTIONS.map((opt) => {
                  const active = labState.horrorAudioMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      data-testid={`horror-audio-mode-${opt.id}`}
                      onClick={() => handleSelectHorrorAudioMode(opt.id)}
                      title={opt.desc}
                      className={`rounded border px-1.5 py-1.5 text-center transition-colors ${
                        active
                          ? 'bg-rose-500/25 border-rose-400 text-rose-100 font-semibold'
                          : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white'
                      }`}
                    >
                      <div className="font-mono text-[9px] tracking-wider text-rose-300/90">
                        {opt.shortBadge}
                      </div>
                      <div className="text-[10.5px] leading-tight mt-0.5">{opt.label}</div>
                    </button>
                  );
                })}
              </div>

              {/* Sliders: Gain, Animation-Coupled FM Depth, Waveshaper Distortion */}
              <div className="flex flex-col gap-1.5 pt-0.5">
                <label className="flex items-center justify-between gap-2">
                  <span className="text-slate-300">恐怖声场增益</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="range"
                      aria-label="Horror Audio 恐怖声场增益"
                      data-testid="horror-audio-gain-slider"
                      min={0}
                      max={1.2}
                      step={0.05}
                      value={labState.horrorAudioGain}
                      onChange={(e) => {
                        forgeHandleRef.current?.unlockHorrorAudio();
                        onPatchLabState({ horrorAudioGain: parseFloat(e.target.value) });
                      }}
                      className="cyber-scrubber w-28"
                    />
                    <span className="font-mono-num text-[11px] text-rose-300 w-10 text-right">
                      {Math.round(labState.horrorAudioGain * 100)}%
                    </span>
                  </div>
                </label>

                <label className="flex items-center justify-between gap-2">
                  <span className="text-slate-300">律动调频深度 (FM)</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="range"
                      aria-label="Horror Audio 律动调频深度"
                      data-testid="horror-audio-mod-slider"
                      min={0}
                      max={1.8}
                      step={0.05}
                      value={labState.horrorAudioModDepth}
                      onChange={(e) => {
                        forgeHandleRef.current?.unlockHorrorAudio();
                        onPatchLabState({ horrorAudioModDepth: parseFloat(e.target.value) });
                      }}
                      className="cyber-scrubber w-28"
                    />
                    <span
                      data-testid="horror-audio-mod-value"
                      className="font-mono-num text-[11px] text-rose-300 w-10 text-right"
                    >
                      {Math.round(labState.horrorAudioModDepth * 100)}%
                    </span>
                  </div>
                </label>

                <label className="flex items-center justify-between gap-2">
                  <span className="text-slate-300">波形扭曲失真</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="range"
                      aria-label="Horror Audio 波形扭曲失真"
                      data-testid="horror-audio-dist-slider"
                      min={0}
                      max={1.0}
                      step={0.05}
                      value={labState.horrorAudioDistortion}
                      onChange={(e) => {
                        forgeHandleRef.current?.unlockHorrorAudio();
                        onPatchLabState({ horrorAudioDistortion: parseFloat(e.target.value) });
                      }}
                      className="cyber-scrubber w-28"
                    />
                    <span className="font-mono-num text-[11px] text-rose-300 w-10 text-right">
                      {Math.round(labState.horrorAudioDistortion * 100)}%
                    </span>
                  </div>
                </label>
              </div>

              {/* Zero-GC Live Web Audio Frequency-Modulation Monitor */}
              <div
                data-testid="horror-audio-live-monitor"
                className="rounded bg-[#04060d] border border-slate-800/90 px-2.5 py-2 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-400 font-semibold">实时动画律动调频监控</span>
                  <span
                    ref={horrorAudioStateRef}
                    data-testid="horror-audio-engine-status"
                    className="font-mono text-[9.5px] text-rose-300"
                  >
                    {isHorrorEntity && labState.horrorAudioEnabled
                      ? '就绪 · 点击试听解锁发声'
                      : '待机（非恐怖体或已静音）'}
                  </span>
                </div>

                <div className="h-1.5 w-full rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                  <div
                    ref={horrorCadenceBarRef}
                    className="h-full bg-gradient-to-r from-rose-700 via-rose-500 to-amber-300 transition-[width] duration-75"
                    style={{ width: '0%' }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-x-2 gap-y-1 font-mono-num text-[10px]">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">低频嗡鸣</span>
                    <span ref={horrorDroneHzRef} data-testid="horror-audio-drone-hz" className="text-rose-300">
                      -- Hz
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">尖啸载波</span>
                    <span ref={horrorShriekHzRef} data-testid="horror-audio-shriek-hz" className="text-amber-300">
                      -- Hz
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">FM 频偏</span>
                    <span ref={horrorFmDepthRef} data-testid="horror-audio-fm-hz" className="text-fuchsia-300">
                      -- Hz
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">共振滤波</span>
                    <span ref={horrorFilterHzRef} data-testid="horror-audio-filter-hz" className="text-sky-300">
                      -- Hz
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ACCORDION 1: IMAX PHYSICAL OPTICS & MICROFACET MATERIALS */}
        <div>
          <button
            type="button"
            aria-expanded={expanded[1]}
            onClick={() => toggleAccordion(1)}
            className="w-full flex items-center justify-between px-3 py-2 bg-[#080f1d] hover:bg-[#0b1526] text-left font-semibold text-amber-300 transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" />
              <span>1. IMAX 电影光学与微表面材质</span>
            </span>
            {expanded[1] ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {expanded[1] && (
            <div className="px-3 py-2.5 flex flex-col gap-2 bg-[#060b14]">
              <div
                role="group"
                aria-label="IMAX光学预设选择"
                className="grid grid-cols-2 gap-1"
              >
                {(Object.keys(OPTICAL_PRESET_TABLE) as OpticalPresetId[]).map((pid) => {
                  const p = OPTICAL_PRESET_TABLE[pid];
                  const active = labState.opticalPreset === pid;
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => onSelectOpticalPreset(pid)}
                      className={`rounded px-2 py-1 text-[11px] font-medium transition-colors text-left truncate ${
                        active
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-400/65'
                          : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                      }`}
                    >
                      {p.label}
                    </button>
                  );
                })}
              </div>

              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-300">ACES 曝光度</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    aria-label="ACES曝光度"
                    min={0.6}
                    max={1.8}
                    step={0.02}
                    value={labState.exposure}
                    onChange={(e) =>
                      onPatchLabState({ exposure: parseFloat(e.target.value) })
                    }
                    className="cyber-scrubber w-28"
                  />
                  <span className="font-mono-num text-[11px] text-amber-300 w-9 text-right">
                    {labState.exposure.toFixed(2)}
                  </span>
                </div>
              </label>

              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-300">局部 HDR 辉光</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    aria-label="局部HDR辉光强度"
                    min={0.0}
                    max={1.2}
                    step={0.02}
                    value={labState.bloomStrength}
                    onChange={(e) =>
                      onPatchLabState({ bloomStrength: parseFloat(e.target.value) })
                    }
                    className="cyber-scrubber w-28"
                  />
                  <span className="font-mono-num text-[11px] text-sky-300 w-9 text-right">
                    {labState.bloomStrength.toFixed(2)}
                  </span>
                </div>
              </label>

              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-300">宽银幕青蓝拉丝</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    aria-label="宽银幕变形镜头青蓝拉丝强度"
                    min={0.0}
                    max={1.0}
                    step={0.02}
                    value={labState.anamorphicStreak}
                    onChange={(e) =>
                      onPatchLabState({ anamorphicStreak: parseFloat(e.target.value) })
                    }
                    className="cyber-scrubber w-28"
                  />
                  <span className="font-mono-num text-[11px] text-cyan-300 w-9 text-right">
                    {Math.round(labState.anamorphicStreak * 100)}%
                  </span>
                </div>
              </label>

              <label
                className="flex items-center justify-between gap-2"
                title={`速度耦合动态模糊 · 等效快门角 ${Math.round(labState.motionBlur * 360)}°`}
              >
                <span className="text-slate-300">高速变形动态模糊</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    aria-label="高速变形动态模糊强度"
                    data-testid="lab-motion-blur-slider"
                    min={0.0}
                    max={1.0}
                    step={0.02}
                    value={labState.motionBlur}
                    onChange={(e) =>
                      onPatchLabState({ motionBlur: parseFloat(e.target.value) })
                    }
                    className="cyber-scrubber w-28"
                  />
                  <span
                    data-testid="lab-motion-blur-value"
                    className="font-mono-num text-[11px] text-sky-300 w-9 text-right"
                  >
                    {Math.round(labState.motionBlur * 100)}%
                  </span>
                </div>
              </label>

              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-300">多层清漆反射</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    aria-label="多层车漆清漆度"
                    min={0.0}
                    max={1.0}
                    step={0.02}
                    value={labState.clearcoat}
                    onChange={(e) =>
                      onPatchLabState({ clearcoat: parseFloat(e.target.value) })
                    }
                    className="cyber-scrubber w-28"
                  />
                  <span className="font-mono-num text-[11px] text-slate-200 w-9 text-right">
                    {labState.clearcoat.toFixed(2)}
                  </span>
                </div>
              </label>

              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-300">钛合金棱边磨损</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    aria-label="钛合金棱边磨损度"
                    min={0.0}
                    max={1.0}
                    step={0.02}
                    value={labState.edgeWear}
                    onChange={(e) =>
                      onPatchLabState({ edgeWear: parseFloat(e.target.value) })
                    }
                    className="cyber-scrubber w-28"
                  />
                  <span className="font-mono-num text-[11px] text-amber-300 w-9 text-right">
                    {Math.round(labState.edgeWear * 100)}%
                  </span>
                </div>
              </label>

              <label className="flex items-center justify-between gap-2 pt-0.5 cursor-pointer">
                <span className="text-slate-300">湿滑柏油路面积水倒影</span>
                <input
                  type="checkbox"
                  checked={labState.wetRoadReflection}
                  onChange={(e) =>
                    onPatchLabState({ wetRoadReflection: e.target.checked })
                  }
                  className="accent-sky-400 h-3.5 w-3.5"
                />
              </label>
            </div>
          )}
        </div>

        {/* ACCORDION 2: SCIENTIFIC CAE MULTIPHYSICS DIAGNOSTICS */}
        <div>
          <button
            type="button"
            aria-expanded={expanded[2]}
            onClick={() => toggleAccordion(2)}
            className="w-full flex items-center justify-between px-3 py-2 bg-[#080f1d] hover:bg-[#0b1526] text-left font-semibold text-sky-300 transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <FlaskConical className="w-3.5 h-3.5" />
              <span>2. 程序形体与载荷示意视图</span>
            </span>
            {expanded[2] ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {expanded[2] && (
            <div className="px-3 py-2.5 flex flex-col gap-2 bg-[#060b14]">
              <div
                role="group"
                aria-label="CAE多物理场视图切换"
                className="grid grid-cols-2 gap-1"
              >
                {CAE_MODES.map((m) => {
                  const active = labState.caeMode === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      title={m.desc}
                      onClick={() => onPatchLabState({ caeMode: m.id })}
                      className={`rounded px-2 py-1 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'bg-sky-500/25 text-sky-200 border border-sky-400/75'
                          : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                      }`}
                    >
                      {m.label}
                    </button>
                  );
                })}
              </div>

              {/* FEA Scientific Colormap & MPa Legend */}
              <div className="rounded bg-[#040811] border border-slate-800 p-2 flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">载荷示意色谱 · 非工程验收</span>
                  <div className="flex items-center gap-1">
                    {FEA_COLORMAPS.map((cm) => (
                      <button
                        key={cm.id}
                        type="button"
                        onClick={() =>
                          onPatchLabState({
                            feaColormap: cm.id,
                            caeMode: 'fea_stress',
                          })
                        }
                        className={`rounded px-1.5 py-0.5 text-[10px] transition-colors ${
                          labState.feaColormap === cm.id
                            ? 'bg-rose-500/25 text-rose-200 border border-rose-400/60'
                            : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                        }`}
                      >
                        {cm.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="h-2 w-full rounded bg-gradient-to-r from-indigo-900 via-cyan-400 via-amber-300 to-rose-600" />
                <div className="flex justify-between font-mono-num text-[10px] text-slate-400">
                  <span>低</span>
                  <span>中</span>
                  <span className="text-rose-400">高</span>
                </div>
              </div>

              {/* CAD Laser Section Plane */}
              <div className="flex flex-col gap-1.5 pt-0.5">
                <div className="flex items-center justify-between">
                  <span className="text-slate-300">激光剖切轴向</span>
                  <div className="flex items-center gap-1">
                    {CLIP_AXES.map((ax) => (
                      <button
                        key={ax.id}
                        type="button"
                        onClick={() =>
                          onPatchLabState({
                            clipAxis: ax.id,
                            ...(ax.id !== 'none' && labState.caeMode === 'pbr'
                              ? { showCadGridAndReadouts: true }
                              : {}),
                          })
                        }
                        className={`rounded px-1.5 py-0.5 text-[10px] font-medium transition-colors ${
                          labState.clipAxis === ax.id
                            ? 'bg-amber-500/25 text-amber-300 border border-amber-400/65'
                            : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                        }`}
                      >
                        {ax.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center justify-between gap-2">
                  <span className="text-slate-300">剖切面位移</span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="range"
                      aria-label="CAD激光剖切面偏移"
                      min={-5.5}
                      max={5.5}
                      step={0.05}
                      value={labState.clipOffset}
                      onChange={(e) =>
                        onPatchLabState({ clipOffset: parseFloat(e.target.value) })
                      }
                      className="cyber-scrubber w-28"
                    />
                    <span className="font-mono-num text-[11px] text-amber-300 w-11 text-right">
                      {labState.clipOffset >= 0
                        ? `+${labState.clipOffset.toFixed(2)}`
                        : labState.clipOffset.toFixed(2)}
                      m
                    </span>
                  </div>
                </label>
              </div>

              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-slate-300">正交公制标尺与 3D 包围盒</span>
                <input
                  type="checkbox"
                  checked={labState.showCadGridAndReadouts}
                  onChange={(e) =>
                    onPatchLabState({ showCadGridAndReadouts: e.target.checked })
                  }
                  className="accent-sky-400 h-3.5 w-3.5"
                />
              </label>

              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-slate-300">14 子总成速度矢量簇</span>
                <input
                  type="checkbox"
                  checked={labState.showVelocityVectors}
                  onChange={(e) =>
                    onPatchLabState({ showVelocityVectors: e.target.checked })
                  }
                  className="accent-amber-400 h-3.5 w-3.5"
                />
              </label>
            </div>
          )}
        </div>

        {/* ACCORDION 3: LIE GROUP SE(3) VS CURL-NOISE SOLVER & PHYSICS */}
        <div>
          <button
            type="button"
            aria-expanded={expanded[3]}
            onClick={() => toggleAccordion(3)}
            className="w-full flex items-center justify-between px-3 py-2 bg-[#080f1d] hover:bg-[#0b1526] text-left font-semibold text-emerald-300 transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <Gauge className="w-3.5 h-3.5" />
              <span>3. 运动学解算内核与物理耦合</span>
            </span>
            {expanded[3] ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {expanded[3] && (
            <div className="px-3 py-2.5 flex flex-col gap-2 bg-[#060b14]">
              <div
                role="group"
                aria-label="变形运动学解算内核切换"
                className="grid grid-cols-2 gap-1"
              >
                {(
                  [
                    { id: 'se3_rigid', label: 'SE(3) 刚体多连杆' },
                    { id: 'curl_noise', label: 'Curl-Noise 磁流体' },
                  ] as { id: SolverKernelId; label: string }[]
                ).map((k) => {
                  const active = labState.solverKernel === k.id;
                  return (
                    <button
                      key={k.id}
                      type="button"
                      onClick={() => onPatchLabState({ solverKernel: k.id })}
                      className={`rounded px-2 py-1 text-[11px] font-semibold transition-colors ${
                        active
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/65'
                          : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
                      }`}
                    >
                      {k.label}
                    </button>
                  );
                })}
              </div>

              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-slate-300">0.10x 战术子弹时间 (长按 Space)</span>
                <input
                  type="checkbox"
                  checked={labState.bulletTimeHold}
                  onChange={(e) =>
                    onPatchLabState({ bulletTimeHold: e.target.checked })
                  }
                  className="accent-amber-400 h-3.5 w-3.5"
                />
              </label>

              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-slate-300">40ms 物理卡肉顿帧 (Hitstop)</span>
                <input
                  type="checkbox"
                  checked={labState.hitstopEnabled}
                  onChange={(e) =>
                    onPatchLabState({ hitstopEnabled: e.target.checked })
                  }
                  className="accent-amber-400 h-3.5 w-3.5"
                />
              </label>

              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-slate-300">机甲 18° 前倾喷射滑行巡航</span>
                <input
                  type="checkbox"
                  checked={labState.mechaJetSkateCruise}
                  onChange={(e) =>
                    onPatchLabState({ mechaJetSkateCruise: e.target.checked })
                  }
                  className="accent-sky-400 h-3.5 w-3.5"
                />
              </label>

              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-300">特斯拉电弧与粒子强度</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    aria-label="电弧与粒子物理强度"
                    min={0.0}
                    max={1.5}
                    step={0.05}
                    value={labState.vfxIntensity}
                    onChange={(e) =>
                      onPatchLabState({ vfxIntensity: parseFloat(e.target.value) })
                    }
                    className="cyber-scrubber w-28"
                  />
                  <span className="font-mono-num text-[11px] text-emerald-300 w-9 text-right">
                    {Math.round(labState.vfxIntensity * 100)}%
                  </span>
                </div>
              </label>
            </div>
          )}
        </div>

        {/* ACCORDION 4: SAFE-VIEWPORT CAMERA FRUSTUM & TRAUMA */}
        <div>
          <button
            type="button"
            aria-expanded={expanded[4]}
            onClick={() => toggleAccordion(4)}
            className="w-full flex items-center justify-between px-3 py-2 bg-[#080f1d] hover:bg-[#0b1526] text-left font-semibold text-indigo-300 transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <Video className="w-3.5 h-3.5" />
              <span>4. 安全视口包络与导演运镜</span>
            </span>
            {expanded[4] ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {expanded[4] && (
            <div className="px-3 py-2.5 flex flex-col gap-2 bg-[#060b14]">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-slate-300">自动防斩首安全平截头体对焦</span>
                <input
                  type="checkbox"
                  checked={labState.safeViewportAutoFit}
                  onChange={(e) =>
                    onPatchLabState({ safeViewportAutoFit: e.target.checked })
                  }
                  className="accent-indigo-400 h-3.5 w-3.5"
                />
              </label>

              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-300">镜头物理震动增益</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    aria-label="镜头物理震动增益"
                    min={0.0}
                    max={1.2}
                    step={0.05}
                    value={labState.cameraShakeScale}
                    onChange={(e) =>
                      onPatchLabState({
                        cameraShakeScale: parseFloat(e.target.value),
                      })
                    }
                    className="cyber-scrubber w-28"
                  />
                  <span className="font-mono-num text-[11px] text-indigo-300 w-9 text-right">
                    {Math.round(labState.cameraShakeScale * 100)}%
                  </span>
                </div>
              </label>
            </div>
          )}
        </div>

        {/* ACCORDION 5: GPU RAYCAST PROBE & PROCEDURAL ACOUSTICS */}
        <div>
          <button
            type="button"
            aria-expanded={expanded[5]}
            onClick={() => toggleAccordion(5)}
            className="w-full flex items-center justify-between px-3 py-2 bg-[#080f1d] hover:bg-[#0b1526] text-left font-semibold text-cyan-300 transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <Crosshair className="w-3.5 h-3.5" />
              <span>5. GPU 射线探针与合成声学</span>
            </span>
            {expanded[5] ? (
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            )}
          </button>

          {expanded[5] && (
            <div className="px-3 py-2.5 flex flex-col gap-2 bg-[#060b14]">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="text-slate-300">CAD 零件悬停探针与点击冲击</span>
                <input
                  type="checkbox"
                  checked={labState.raycastProbeEnabled}
                  onChange={(e) =>
                    onPatchLabState({ raycastProbeEnabled: e.target.checked })
                  }
                  className="accent-cyan-400 h-3.5 w-3.5"
                />
              </label>

              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-300">液压伺服电机啸叫</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    aria-label="液压伺服电机啸叫增益"
                    min={0.0}
                    max={1.2}
                    step={0.05}
                    value={labState.servoWhineGain}
                    onChange={(e) =>
                      onPatchLabState({ servoWhineGain: parseFloat(e.target.value) })
                    }
                    className="cyber-scrubber w-28"
                  />
                  <span className="font-mono-num text-[11px] text-cyan-300 w-9 text-right">
                    {Math.round(labState.servoWhineGain * 100)}%
                  </span>
                </div>
              </label>

              <label className="flex items-center justify-between gap-2">
                <span className="text-slate-300">42Hz 钛金锁扣超低音</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="range"
                    aria-label="42Hz钛金锁扣超低音增益"
                    min={0.0}
                    max={1.2}
                    step={0.05}
                    value={labState.subBassGain}
                    onChange={(e) =>
                      onPatchLabState({ subBassGain: parseFloat(e.target.value) })
                    }
                    className="cyber-scrubber w-28"
                  />
                  <span className="font-mono-num text-[11px] text-amber-300 w-9 text-right">
                    {Math.round(labState.subBassGain * 100)}%
                  </span>
                </div>
              </label>

              <button
                type="button"
                onClick={onResetDefaults}
                disabled={
                  JSON.stringify(labState) ===
                  JSON.stringify(DEFAULT_ENGINEERING_LAB_STATE)
                }
                className="mt-1 flex items-center justify-center gap-1.5 rounded bg-slate-900 hover:bg-slate-800 disabled:opacity-45 border border-slate-700/80 py-1 text-[11px] font-medium text-slate-200 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>恢复出厂光学与物理标定</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Pinned Real-Time Multibody Dynamics & ZMP Oscilloscope Footer */}
      <div className="bg-[#040811] border-t border-slate-800 px-2.5 py-2 shrink-0 flex flex-col gap-1">
        <div className="flex items-center justify-between text-[10px]">
          <span className="flex items-center gap-1 font-semibold text-slate-300">
            <Activity className="w-3 h-3 text-sky-400" />
            <span>多体动力学示波器</span>
          </span>
          <span ref={stabilityReadoutRef} className="font-mono-num text-[10px] text-emerald-400">
            ZMP 稳态包络
          </span>
          <span ref={dimReadoutRef} className="font-mono-num text-[10px] text-slate-400">
            6.20×2.60×3.10m
          </span>
        </div>
        <canvas
          ref={oscCanvasRef}
          width={308}
          height={96}
          data-testid="cae-telemetry-oscilloscope"
          className="w-full h-[96px] rounded border border-slate-800/90 bg-[#030711]"
        />
      </div>
    </aside>
  );
}
