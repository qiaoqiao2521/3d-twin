/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MutableRefObject, useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  MultibodyTelemetryRingBuffer,
  TACTICAL_JOINT_COUNT,
  TACTICAL_JOINT_SPECS,
  TELEMETRY_RING_CAPACITY,
} from '../forge/caeAndPhysicsLab';

export interface TacticalJointScannerDomController {
  syncFromRingBuffer: (
    ringBuf: MultibodyTelemetryRingBuffer,
    camera: THREE.PerspectiveCamera,
    viewportW: number,
    viewportH: number,
    labOpen: boolean
  ) => void;
  getAuditSnapshot: () => {
    visibleJoints: number;
    ringCursor: number;
    sampleCount: number;
    joints: Array<{
      code: string;
      zhName: string;
      world: [number, number, number];
      screen: [number, number];
      speedMps: number;
    }>;
  };
}

interface TacticalJointScannerOverlayProps {
  visible: boolean;
  controllerRef: MutableRefObject<TacticalJointScannerDomController | null>;
}

const _projScratch = new THREE.Vector3();
const _railYScratch = new Float32Array(4);
const _slotOrderScratch = new Int32Array(4);

function fmtSigned(v: number): string {
  const s = v >= 0 ? '+' : '';
  return `${s}${v.toFixed(2)}`;
}

export function TacticalJointScannerOverlay({
  visible,
  controllerRef,
}: TacticalJointScannerOverlayProps) {
  const visibleRef = useRef<boolean>(visible);
  visibleRef.current = visible;

  const headerBoxRef = useRef<HTMLDivElement | null>(null);
  const headerReadoutRef = useRef<HTMLSpanElement | null>(null);
  const reticleGroupRefs = useRef<Array<SVGGElement | null>>([]);
  const leaderLineRefs = useRef<Array<SVGPolylineElement | null>>([]);
  const cardNodeRefs = useRef<Array<HTMLDivElement | null>>([]);
  const coordTextRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const speedTextRefs = useRef<Array<HTMLSpanElement | null>>([]);

  // Pre-allocated audit state (zero per-frame heap churn)
  const lastScreenXYRef = useRef<Float32Array>(new Float32Array(TACTICAL_JOINT_COUNT * 2));
  const lastRingBufRef = useRef<MultibodyTelemetryRingBuffer | null>(null);
  const lastVisibleCountRef = useRef<number>(0);

  useEffect(() => {
    let frameThrottle = 0;

    const layoutRailSlots = (
      side: 'left' | 'right',
      rawScreenY: Float32Array,
      minY: number,
      maxY: number,
      outCardY: Float32Array
    ) => {
      let k = 0;
      for (let slot = 0; slot < TACTICAL_JOINT_COUNT; slot++) {
        if (TACTICAL_JOINT_SPECS[slot].railSide === side) {
          _slotOrderScratch[k] = slot;
          _railYScratch[k] = Math.max(minY, Math.min(maxY, rawScreenY[slot]));
          k++;
        }
      }
      // Insertion sort 4 slots top-to-bottom so leader lines never cross
      for (let i = 1; i < k; i++) {
        const keySlot = _slotOrderScratch[i];
        const keyY = _railYScratch[i];
        let j = i - 1;
        while (j >= 0 && _railYScratch[j] > keyY) {
          _slotOrderScratch[j + 1] = _slotOrderScratch[j];
          _railYScratch[j + 1] = _railYScratch[j];
          j--;
        }
        _slotOrderScratch[j + 1] = keySlot;
        _railYScratch[j + 1] = keyY;
      }
      // Enforce >= 48px vertical separation between callout rows
      const minGap = 48;
      for (let i = 1; i < k; i++) {
        if (_railYScratch[i] < _railYScratch[i - 1] + minGap) {
          _railYScratch[i] = _railYScratch[i - 1] + minGap;
        }
      }
      if (k > 0 && _railYScratch[k - 1] > maxY) {
        _railYScratch[k - 1] = maxY;
        for (let i = k - 2; i >= 0; i--) {
          if (_railYScratch[i] > _railYScratch[i + 1] - minGap) {
            _railYScratch[i] = Math.max(minY, _railYScratch[i + 1] - minGap);
          }
        }
      }
      for (let i = 0; i < k; i++) {
        outCardY[_slotOrderScratch[i]] = _railYScratch[i];
      }
    };

    const rawScreenY = new Float32Array(TACTICAL_JOINT_COUNT);
    const resolvedCardY = new Float32Array(TACTICAL_JOINT_COUNT);

    controllerRef.current = {
      syncFromRingBuffer: (ringBuf, camera, viewportW, viewportH, labOpen) => {
        lastRingBufRef.current = ringBuf;
        if (!visibleRef.current) {
          return;
        }

        const vw = Math.max(320, viewportW);
        const vh = Math.max(320, viewportH);
        const compact = vw < 960;
        const cardW = compact ? 174 : 216;
        const leftCardX = 14;
        const rightDrawerPad = labOpen && vw >= 1024 ? 356 : 0;
        const rightCardX = Math.max(leftCardX + cardW + 40, vw - rightDrawerPad - cardW - 14);
        const minRailY = compact ? 236 : Math.min(308, Math.max(282, vh * 0.32));
        const maxRailY = Math.max(minRailY + 150, vh - 168);

        if (headerBoxRef.current) {
          headerBoxRef.current.style.width = `${cardW}px`;
          headerBoxRef.current.style.transform = `translate3d(${leftCardX}px, ${(minRailY - 56).toFixed(1)}px, 0)`;
        }

        let visCount = 0;
        for (let slot = 0; slot < TACTICAL_JOINT_COUNT; slot++) {
          const active = ringBuf.jointActiveFlags[slot] === 1;
          const base3 = slot * 3;
          const wx = ringBuf.jointWorldPos[base3];
          const wy = ringBuf.jointWorldPos[base3 + 1];
          const wz = ringBuf.jointWorldPos[base3 + 2];

          _projScratch.set(wx, wy, wz).project(camera);
          const inFront = active && _projScratch.z > -1.0 && _projScratch.z < 1.0;
          const sx = Math.max(24, Math.min(vw - 24, (_projScratch.x * 0.5 + 0.5) * vw));
          const sy = Math.max(88, Math.min(vh - 96, (-_projScratch.y * 0.5 + 0.5) * vh));

          lastScreenXYRef.current[slot * 2] = sx;
          lastScreenXYRef.current[slot * 2 + 1] = sy;
          rawScreenY[slot] = sy;
          if (inFront) visCount++;
        }

        lastVisibleCountRef.current = visCount;
        layoutRailSlots('left', rawScreenY, minRailY, maxRailY, resolvedCardY);
        layoutRailSlots('right', rawScreenY, minRailY, maxRailY, resolvedCardY);

        const updateTextThisFrame = frameThrottle % 2 === 0;
        frameThrottle = (frameThrottle + 1) & 1023;

        if (updateTextThisFrame && headerReadoutRef.current) {
          const ringSlotStr = String(ringBuf.writeCursor).padStart(3, '0');
          headerReadoutRef.current.textContent = `关节遥测 ${ringBuf.activeJointCount}/${TACTICAL_JOINT_COUNT} · 环槽 #${ringSlotStr}/${TELEMETRY_RING_CAPACITY}`;
        }

        for (let slot = 0; slot < TACTICAL_JOINT_COUNT; slot++) {
          const spec = TACTICAL_JOINT_SPECS[slot];
          const active = ringBuf.jointActiveFlags[slot] === 1;
          const sx = lastScreenXYRef.current[slot * 2];
          const sy = lastScreenXYRef.current[slot * 2 + 1];
          const cy = resolvedCardY[slot];
          const isLeft = spec.railSide === 'left';
          const cardX = isLeft ? leftCardX : rightCardX;
          const anchorX = isLeft ? cardX + cardW : cardX;
          const kneeX = isLeft ? anchorX + 20 : anchorX - 20;

          const retEl = reticleGroupRefs.current[slot];
          if (retEl) {
            retEl.style.display = active ? '' : 'none';
            retEl.setAttribute('transform', `translate(${sx.toFixed(1)}, ${sy.toFixed(1)})`);
          }

          const lineEl = leaderLineRefs.current[slot];
          if (lineEl) {
            lineEl.style.display = active ? '' : 'none';
            lineEl.setAttribute(
              'points',
              `${sx.toFixed(1)},${sy.toFixed(1)} ${kneeX.toFixed(1)},${cy.toFixed(1)} ${anchorX.toFixed(1)},${cy.toFixed(1)}`
            );
          }

          const cardEl = cardNodeRefs.current[slot];
          if (cardEl) {
            cardEl.style.display = active ? '' : 'none';
            cardEl.style.width = `${cardW}px`;
            cardEl.style.transform = `translate3d(${cardX.toFixed(1)}px, ${(cy - 20).toFixed(1)}px, 0)`;
          }

          if (updateTextThisFrame && active) {
            const base3 = slot * 3;
            const wx = ringBuf.jointWorldPos[base3];
            const wy = ringBuf.jointWorldPos[base3 + 1];
            const wz = ringBuf.jointWorldPos[base3 + 2];
            const spd = ringBuf.jointSpeedMps[slot];

            const coordEl = coordTextRefs.current[slot];
            if (coordEl) {
              coordEl.textContent = compact
                ? `${fmtSigned(wx)} ${fmtSigned(wy)} ${fmtSigned(wz)}m`
                : `X${fmtSigned(wx)} Y${fmtSigned(wy)} Z${fmtSigned(wz)} m`;
            }
            const spdEl = speedTextRefs.current[slot];
            if (spdEl) {
              spdEl.textContent = `${spd.toFixed(2)} m/s`;
            }
          }
        }
      },
      getAuditSnapshot: () => {
        const rb = lastRingBufRef.current;
        const joints = TACTICAL_JOINT_SPECS.map((spec, slot) => {
          const b3 = slot * 3;
          return {
            code: spec.code,
            zhName: spec.zhName,
            world: rb
              ? ([
                  Number(rb.jointWorldPos[b3].toFixed(3)),
                  Number(rb.jointWorldPos[b3 + 1].toFixed(3)),
                  Number(rb.jointWorldPos[b3 + 2].toFixed(3)),
                ] as [number, number, number])
              : ([0, 0, 0] as [number, number, number]),
            screen: [
              Number(lastScreenXYRef.current[slot * 2].toFixed(1)),
              Number(lastScreenXYRef.current[slot * 2 + 1].toFixed(1)),
            ] as [number, number],
            speedMps: rb ? Number(rb.jointSpeedMps[slot].toFixed(3)) : 0,
          };
        });
        return {
          visibleJoints: lastVisibleCountRef.current,
          ringCursor: rb?.writeCursor ?? 0,
          sampleCount: rb?.sampleCount ?? 0,
          joints,
        };
      },
    };

    return () => {
      controllerRef.current = null;
    };
  }, [controllerRef]);

  return (
    <div
      data-testid="tactical-joint-scanner-overlay"
      aria-label="战术机械关节实时三维坐标扫描层"
      hidden={!visible}
      className="pointer-events-none absolute inset-0 z-[5] select-none overflow-hidden"
    >
      {/* Docked Left-Rail Telemetry Header (Zero Overlap with Top HUD Panels) */}
      <div
        ref={headerBoxRef}
        className="absolute top-0 left-0 rounded bg-[#050a14]/90 border border-sky-400/35 px-2 py-1 text-[10.5px] font-mono tabular-nums tracking-wide text-sky-200 whitespace-nowrap will-change-transform"
      >
        <span ref={headerReadoutRef}>关节遥测 8/8 · 环槽 #000/160</span>
      </div>

      {/* Precision SVG Target Reticles & De-Crossed Leader Lines */}
      <svg aria-hidden="true" className="absolute inset-0 w-full h-full overflow-visible">
        {TACTICAL_JOINT_SPECS.map((spec, slot) => (
          <g key={`leader-${spec.code}`}>
            <polyline
              ref={(el) => {
                leaderLineRefs.current[slot] = el;
              }}
              fill="none"
              stroke="rgba(56, 242, 255, 0.42)"
              strokeWidth="1"
              strokeDasharray="3 2"
              points="0,0 0,0 0,0"
            />
            <g
              ref={(el) => {
                reticleGroupRefs.current[slot] = el;
              }}
              transform="translate(-100, -100)"
            >
              <polygon
                points="0,-6 6,0 0,6 -6,0"
                fill="rgba(6, 14, 28, 0.68)"
                stroke="#38f2ff"
                strokeWidth="1.25"
              />
              <line x1="-10" y1="0" x2="-6" y2="0" stroke="#fbbf24" strokeWidth="1.1" />
              <line x1="6" y1="0" x2="10" y2="0" stroke="#fbbf24" strokeWidth="1.1" />
            </g>
          </g>
        ))}
      </svg>

      {/* Left & Right Outer-Margin Coordinate Callout Rails (Leaves Central 3D Viewport 100% Clear) */}
      {TACTICAL_JOINT_SPECS.map((spec, slot) => (
        <div
          key={spec.code}
          ref={(el) => {
            cardNodeRefs.current[slot] = el;
          }}
          data-testid={`tactical-joint-node-${slot}`}
          className="absolute top-0 left-0 rounded bg-[#060c18]/88 border border-slate-700/75 px-2 py-1 text-[10px] leading-tight text-slate-200 will-change-transform"
        >
          <div className="flex items-center justify-between gap-1.5 whitespace-nowrap">
            <span className="font-semibold text-sky-300">
              {spec.code} · {spec.zhName}
            </span>
            <span
              ref={(el) => {
                speedTextRefs.current[slot] = el;
              }}
              className="font-mono tabular-nums text-amber-300/95"
            >
              0.00 m/s
            </span>
          </div>
          <div
            ref={(el) => {
              coordTextRefs.current[slot] = el;
            }}
            className="mt-0.5 font-mono tabular-nums text-[10.5px] text-slate-100 whitespace-nowrap"
          >
            X+0.00 Y+0.00 Z+0.00 m
          </div>
        </div>
      ))}
    </div>
  );
}
