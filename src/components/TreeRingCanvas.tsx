'use client';

import { useState } from 'react';
import { PILLARS, PILLAR_MAP } from '@/data/pillars';
import { QUESTION_MAP } from '@/data/questions';
import {
  computeChromaticSignal,
  computeQuestionTension,
} from '@/lib/scoring/deliberation';
import type { QuestionResponse, TreeRingSnapshot } from '@/types/deliberation';

interface TreeRingCanvasProps {
  snapshots: readonly TreeRingSnapshot[];
  liveDraftResponses: readonly QuestionResponse[];
  liveCharge: number;
  livePurple: number;
  isDirty: boolean;
  selectedVersion: string | null;
  onSelectVersion: (version: string) => void;
  onSelectQuestionId: (questionId: string) => void;
}

const SIZE = 460;
const CX = SIZE / 2;
const CY = SIZE / 2;
const MAX_R = 186;
const MIN_R = 54;

export function TreeRingCanvas({
  snapshots,
  liveDraftResponses,
  liveCharge,
  livePurple,
  isDirty,
  selectedVersion,
  onSelectVersion,
  onSelectQuestionId,
}: TreeRingCanvasProps) {
  const [hoveredNode, setHoveredNode] = useState<{
    questionId: string;
    stanceScore: number;
    band: 'Core' | 'Frontier';
  } | null>(null);

  const activeSnap =
    snapshots.find((s) => s.version === selectedVersion) ??
    (snapshots.length > 0 ? snapshots[snapshots.length - 1] : null);

  const displayedResponses = activeSnap ? activeSnap.responses : liveDraftResponses;
  const coreSet = new Set(activeSnap?.consensusCoreIds ?? []);
  const frontierSet = new Set(activeSnap?.frontierIds ?? []);

  const ringCount = snapshots.length + (isDirty ? 1 : 0);
  const effectiveRingCount = Math.max(1, ringCount);

  const getRingRadius = (index: number) => {
    if (effectiveRingCount === 1) return 128;
    const step = (MAX_R - MIN_R) / (effectiveRingCount - 1);
    return MIN_R + index * step;
  };

  // Position nodes deterministically by pillar quadrant & index within pillar
  const pillarCounters: Record<string, number> = {
    pluralism: 0,
    opposition: 0,
    material: 0,
    architecture: 0,
  };

  const plottedNodes = displayedResponses.map((resp) => {
    const q = QUESTION_MAP[resp.questionId];
    const pId = q?.pillar ?? 'pluralism';
    const qIdx = PILLAR_MAP[pId].quadrantIndex;
    const localSlot = pillarCounters[pId] ?? 0;
    pillarCounters[pId] = localSlot + 1;

    // Angle centered inside each 90° quadrant
    const startAngleDeg = -90 + qIdx * 90 + 18;
    const angleDeg = startAngleDeg + localSlot * 27;
    const angleRad = (angleDeg * Math.PI) / 180;

    const isCore = activeSnap
      ? coreSet.has(resp.questionId)
      : !frontierSet.has(resp.questionId) && computeQuestionTension(resp) < 45;
    const radius = isCore ? 76 + (localSlot % 2) * 18 : 158 + (localSlot % 2) * 16;

    return {
      resp,
      isCore,
      x: CX + Math.cos(angleRad) * radius,
      y: CY + Math.sin(angleRad) * radius,
      signal: computeChromaticSignal(resp.stanceScore, resp.empathyWeight),
    };
  });

  const draftSignal = computeChromaticSignal(liveCharge, livePurple);

  return (
    <div className="relative flex flex-col items-center">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="w-full max-w-[440px] select-none"
        role="img"
        aria-label="Immutable Tree-Ring Snapshot visualization showing concentric civic rings across four pillars"
      >
        <defs>
          <radialGradient id="heartwood-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(147,51,234,0.20)" />
            <stop offset="55%" stopColor="rgba(17,21,32,0.12)" />
            <stop offset="100%" stopColor="rgba(9,11,16,0)" />
          </radialGradient>
        </defs>

        {/* Observatory backdrop disc */}
        <circle cx={CX} cy={CY} r={MAX_R + 18} fill="url(#heartwood-glow)" />
        <circle
          cx={CX}
          cy={CY}
          r={MAX_R + 14}
          fill="none"
          stroke="rgba(148,163,184,0.14)"
          strokeWidth="1"
        />

        {/* Core vs. Frontier guide bands */}
        <circle
          cx={CX}
          cy={CY}
          r={112}
          fill="rgba(16,185,129,0.04)"
          stroke="rgba(16,185,129,0.20)"
          strokeWidth="1"
          strokeDasharray="3 5"
        />

        {/* Quadrant crosshairs */}
        <line
          x1={CX}
          y1={CY - MAX_R - 14}
          x2={CX}
          y2={CY + MAX_R + 14}
          stroke="rgba(148,163,184,0.12)"
          strokeWidth="1"
        />
        <line
          x1={CX - MAX_R - 14}
          y1={CY}
          x2={CX + MAX_R + 14}
          y2={CY}
          stroke="rgba(148,163,184,0.12)"
          strokeWidth="1"
        />

        {/* Quadrant Labels */}
        {PILLARS.map((pillar) => {
          const midAngle = ((-45 + pillar.quadrantIndex * 90) * Math.PI) / 180;
          const lx = CX + Math.cos(midAngle) * (MAX_R + 30);
          const ly = CY + Math.sin(midAngle) * (MAX_R + 30);
          return (
            <text
              key={pillar.id}
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              fill={pillar.accentColor}
              fontSize="10.5"
              fontWeight="600"
              letterSpacing="0.06em"
              style={{ textTransform: 'uppercase' }}
            >
              {pillar.shortName}
            </text>
          );
        })}

        {/* Committed Immutable Tree Rings */}
        {snapshots.map((snap, idx) => {
          const r = getRingRadius(idx);
          const sig = computeChromaticSignal(snap.redBlueCharge, snap.purpleBalance);
          const isSelected = snap.version === activeSnap?.version;
          return (
            <g
              key={snap.version}
              onClick={() => onSelectVersion(snap.version)}
              className="cursor-pointer"
            >
              <circle
                cx={CX}
                cy={CY}
                r={r}
                fill="none"
                stroke={sig.hex}
                strokeWidth={isSelected ? 4.5 : 2.5}
                strokeOpacity={isSelected ? 0.95 : 0.45}
                style={{
                  filter: isSelected ? `drop-shadow(0 0 8px ${sig.glowRgba})` : undefined,
                  transition: 'all 0.2s ease',
                }}
              />
              <text
                x={CX}
                y={CY - r - 6}
                textAnchor="middle"
                fill={isSelected ? '#f8fafc' : '#94a3b8'}
                fontSize="9.5"
                fontFamily="JetBrains Mono, monospace"
                fontWeight={isSelected ? '700' : '500'}
              >
                {snap.version}
              </text>
            </g>
          );
        })}

        {/* Dashed Live Draft Ring */}
        {isDirty && (
          <g>
            <circle
              cx={CX}
              cy={CY}
              r={getRingRadius(snapshots.length)}
              fill="none"
              stroke={draftSignal.hex}
              strokeWidth="2"
              strokeDasharray="6 4"
              strokeOpacity="0.85"
            />
            <text
              x={CX}
              y={CY + getRingRadius(snapshots.length) + 12}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="9"
              fontFamily="JetBrains Mono, monospace"
            >
              live draft
            </text>
          </g>
        )}

        {/* Center Heartwood Readout */}
        <circle
          cx={CX}
          cy={CY}
          r={34}
          fill="#090b10"
          stroke={
            activeSnap
              ? computeChromaticSignal(activeSnap.redBlueCharge, activeSnap.purpleBalance).hex
              : draftSignal.hex
          }
          strokeWidth="2"
        />
        <text
          x={CX}
          y={CY - 4}
          textAnchor="middle"
          fill="#f8fafc"
          fontSize="12"
          fontWeight="700"
          fontFamily="JetBrains Mono, monospace"
        >
          {activeSnap ? activeSnap.version : 'DRAFT'}
        </text>
        <text
          x={CX}
          y={CY + 10}
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
        >
          {(activeSnap ? activeSnap.redBlueCharge : liveCharge) > 0 ? '+' : ''}
          {(activeSnap ? activeSnap.redBlueCharge : liveCharge).toFixed(0)}
        </text>

        {/* Plotted Question Nodes */}
        {plottedNodes.map(({ resp, isCore, x, y, signal }) => (
          <g
            key={resp.questionId}
            className="cursor-pointer"
            onMouseEnter={() =>
              setHoveredNode({
                questionId: resp.questionId,
                stanceScore: resp.stanceScore,
                band: isCore ? 'Core' : 'Frontier',
              })
            }
            onMouseLeave={() => setHoveredNode(null)}
            onClick={() => onSelectQuestionId(resp.questionId)}
          >
            <circle
              cx={x}
              cy={y}
              r={isCore ? 6.5 : 7.5}
              fill={signal.hex}
              stroke={isCore ? '#34d399' : '#fbbf24'}
              strokeWidth="2"
            />
            <title>
              {resp.questionId}: {QUESTION_MAP[resp.questionId]?.title} ({resp.stanceScore > 0 ? '+' : ''}
              {resp.stanceScore}, {isCore ? 'Consensus Core' : 'Deliberative Frontier'})
            </title>
          </g>
        ))}
      </svg>

      {/* Legend & Hover Tooltip */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-emerald-400 bg-slate-700" />
          Inner Band: Consensus Core
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-amber-400 bg-slate-700" />
          Outer Band: Deliberative Frontier
        </span>
      </div>

      {hoveredNode && (
        <div className="mt-2 rounded-lg border border-slate-700 bg-[#0d111a] px-3 py-1.5 text-[11px] font-mono-tech text-slate-200">
          <span className="text-purple-300">{hoveredNode.questionId}</span> ·{' '}
          {QUESTION_MAP[hoveredNode.questionId]?.title} · Stance{' '}
          {hoveredNode.stanceScore > 0 ? '+' : ''}
          {hoveredNode.stanceScore} · {hoveredNode.band}
        </div>
      )}
    </div>
  );
}
