'use client';

import { useState } from 'react';
import {
  ArrowRight,
  BatteryCharging,
  GitCompare,
  Lock,
  Sparkles,
} from 'lucide-react';
import { TreeRingCanvas } from '@/components/TreeRingCanvas';
import { PILLAR_MAP } from '@/data/pillars';
import { INAUGURAL_QUESTIONS, QUESTION_MAP } from '@/data/questions';
import {
  computeBatteryVoltage,
  computeChromaticSignal,
  computePillarSummaries,
  computeSnapshotFingerprint,
  diffSnapshots,
} from '@/lib/scoring/deliberation';
import type { QuestionResponse, TreeRingSnapshot } from '@/types/deliberation';

interface TreeRingObservatoryProps {
  snapshots: readonly TreeRingSnapshot[];
  liveDraftResponses: readonly QuestionResponse[];
  liveCharge: number;
  livePurple: number;
  isDirty: boolean;
  onSelectQuestionForEdit: (questionId: string) => void;
  onLoadDemo: () => void;
  onCommitRing: (bumpMajor?: boolean) => void;
}

export function TreeRingObservatory({
  snapshots,
  liveDraftResponses,
  liveCharge,
  livePurple,
  isDirty,
  onSelectQuestionForEdit,
  onLoadDemo,
  onCommitRing,
}: TreeRingObservatoryProps) {
  const [selectedVersion, setSelectedVersion] = useState<string | null>(null);
  const [diffOlderVersion, setDiffOlderVersion] = useState<string | null>(null);

  const activeSnap =
    snapshots.find((s) => s.version === selectedVersion) ??
    (snapshots.length > 0 ? snapshots[snapshots.length - 1] : null);

  const displayCharge = activeSnap ? activeSnap.redBlueCharge : liveCharge;
  const displayPurple = activeSnap ? activeSnap.purpleBalance : livePurple;
  const displayResponses = activeSnap ? activeSnap.responses : liveDraftResponses;
  const displaySignal = computeChromaticSignal(displayCharge, displayPurple);
  const displayVoltage = computeBatteryVoltage(displayResponses);
  const pillarSummaries = computePillarSummaries(INAUGURAL_QUESTIONS, displayResponses);

  const coreIds = activeSnap ? activeSnap.consensusCoreIds : [];
  const frontierIds = activeSnap ? activeSnap.frontierIds : [];
  const responseMap = new Map(displayResponses.map((r) => [r.questionId, r]));

  // Evolution Audit diff defaults to previous ring -> active ring
  const activeIdx = activeSnap
    ? snapshots.findIndex((s) => s.version === activeSnap.version)
    : -1;
  const defaultOlder = activeIdx > 0 ? snapshots[activeIdx - 1] : null;
  const olderSnap =
    snapshots.find((s) => s.version === diffOlderVersion) ?? defaultOlder;
  const activeDiff =
    activeSnap && olderSnap && olderSnap.version !== activeSnap.version
      ? diffSnapshots(olderSnap, activeSnap)
      : null;

  const batteryMarkerPct = ((displayCharge + 100) / 200) * 100;

  return (
    <div className="space-y-6">
      {/* Top Hero Grid: SVG Tree-Ring Canvas + Battery & Purple Instruments */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Interactive Tree-Ring Dendrochronology Card */}
        <div className="lg:col-span-6 rounded-2xl border border-slate-800/90 bg-[#111520] p-5 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                Immutable Tree-Ring History
              </h2>
              <p className="text-[11px] text-slate-400">
                Append-only snapshots track evidence-based evolution over time
              </p>
            </div>
            {snapshots.length === 0 ? (
              <button
                type="button"
                onClick={onLoadDemo}
                className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/40 bg-purple-500/10 px-2.5 py-1 text-[11px] font-medium text-purple-200 hover:bg-purple-500/20 cursor-pointer"
              >
                <Sparkles className="h-3 w-3" />
                Load Demo Rings
              </button>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono-tech text-emerald-300">
                <Lock className="h-3 w-3" />
                Read-Only Rings ({snapshots.length})
              </span>
            )}
          </div>

          <TreeRingCanvas
            snapshots={snapshots}
            liveDraftResponses={liveDraftResponses}
            liveCharge={liveCharge}
            livePurple={livePurple}
            isDirty={isDirty}
            selectedVersion={activeSnap?.version ?? null}
            onSelectVersion={(v) => setSelectedVersion(v)}
            onSelectQuestionId={onSelectQuestionForEdit}
          />
        </div>

        {/* Red/Blue Battery + Purple Spectrum Instruments */}
        <div className="lg:col-span-6 space-y-5">
          {/* Red/Blue Battery (+/-) */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#111520] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <BatteryCharging className="h-4 w-4 text-purple-300" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                  Red / Blue Battery (+/-)
                </h2>
              </div>
              <span
                className="font-mono-tech text-xl font-bold"
                style={{ color: displaySignal.hex }}
              >
                {displayCharge > 0 ? '+' : ''}
                {displayCharge.toFixed(1)}
              </span>
            </div>

            {/* Battery Meter */}
            <div className="mt-4 flex items-center gap-2.5">
              <span className="font-mono-tech text-xs font-semibold text-red-400">− Red</span>
              <div className="relative flex-1 h-8 rounded-lg border border-slate-700 bg-[#090b10] p-1">
                <div
                  className="h-full w-full rounded"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(229,72,77,0.85) 0%, rgba(147,51,234,0.85) 50%, rgba(59,130,246,0.85) 100%)',
                    opacity: 0.35,
                  }}
                />
                {/* Center neutral marker */}
                <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-400/70" />
                {/* Live charge needle */}
                <div
                  className="absolute top-0.5 bottom-0.5 w-2 -translate-x-1/2 rounded-full bg-white shadow-lg"
                  style={{
                    left: `${batteryMarkerPct}%`,
                    boxShadow: `0 0 12px ${displaySignal.glowRgba}`,
                  }}
                />
              </div>
              <span className="font-mono-tech text-xs font-semibold text-blue-400">+ Blue</span>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>{displaySignal.bandLabel}</span>
              <span className="font-mono-tech text-slate-300">
                Voltage (Nuance SD): {displayVoltage.toFixed(1)}
              </span>
            </div>

            {/* 4 Pillar Polarity Bars */}
            <div className="mt-5 space-y-2.5 border-t border-slate-800/80 pt-4">
              {pillarSummaries.map((ps) => {
                const meta = PILLAR_MAP[ps.pillar];
                const pct = ((ps.avgStance + 100) / 200) * 100;
                return (
                  <div key={ps.pillar} className="grid grid-cols-12 items-center gap-2 text-xs">
                    <span className="col-span-4 truncate text-slate-300">{meta.name}</span>
                    <div className="col-span-6 relative h-2.5 rounded-full bg-[#090b10] border border-slate-800">
                      <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-600" />
                      {ps.answeredCount > 0 && (
                        <div
                          className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/80"
                          style={{
                            left: `${pct}%`,
                            backgroundColor: computeChromaticSignal(ps.avgStance, ps.avgEmpathy)
                              .hex,
                          }}
                        />
                      )}
                    </div>
                    <span className="col-span-2 text-right font-mono-tech text-[11px] text-slate-400">
                      {ps.answeredCount > 0
                        ? `${ps.avgStance > 0 ? '+' : ''}${ps.avgStance.toFixed(0)}`
                        : '—'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Purple Spectrum Policy vs. Empathy Signal */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#111520] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                  Purple Spectrum · Policy vs. Empathy
                </h2>
                <p className="text-[11px] text-slate-400">{displaySignal.policyEmpathyLabel}</p>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className="h-4 w-4 rounded-full border border-white/30"
                  style={{
                    backgroundColor: displaySignal.hex,
                    boxShadow: `0 0 12px ${displaySignal.glowRgba}`,
                  }}
                />
                <span className="font-mono-tech text-lg font-bold text-fuchsia-200">
                  {displayPurple.toFixed(1)}
                </span>
              </div>
            </div>

            <div className="mt-4 h-3 w-full overflow-hidden rounded-full border border-slate-800 bg-[#090b10] relative">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${displayPurple}%`,
                  background: 'linear-gradient(90deg, #64748b 0%, #8b5cf6 55%, #d946ef 100%)',
                }}
              />
              <div className="absolute top-0 bottom-0 left-1/2 w-px bg-white/40" />
            </div>
            <div className="mt-1.5 flex justify-between text-[11px] text-slate-400">
              <span>0 · Structural Rules</span>
              <span>50 · Synthesis</span>
              <span>100 · Human Impact</span>
            </div>

            {isDirty && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-purple-500/30 bg-purple-500/10 px-3 py-2 text-xs text-purple-100">
                <span>Live draft has uncommitted changes.</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onCommitRing(false)}
                    className="rounded bg-purple-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-purple-500 cursor-pointer"
                  >
                    Commit Minor Ring
                  </button>
                  {snapshots.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onCommitRing(true)}
                      className="rounded border border-purple-400/40 px-2.5 py-1 text-[11px] font-medium text-purple-200 hover:bg-purple-500/20 cursor-pointer"
                    >
                      Major Bump
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Consensus Core vs. Deliberative Frontier Breakdown */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-emerald-500/25 bg-[#111520] p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
              Consensus Core ({coreIds.length})
            </h3>
            <span className="text-[11px] text-slate-400">High-confidence shared baselines</span>
          </div>
          {coreIds.length === 0 ? (
            <p className="text-xs text-slate-500 italic">
              Commit a Tree Ring (or load Demo Rings) to populate settled Consensus Core items.
            </p>
          ) : (
            <div className="space-y-2.5">
              {coreIds.map((id) => {
                const resp = responseMap.get(id);
                const q = QUESTION_MAP[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectQuestionForEdit(id)}
                    className="w-full rounded-xl border border-emerald-500/20 bg-[#0c1415] p-3 text-left hover:border-emerald-400/45 transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-100">{q?.title ?? id}</span>
                      <span className="font-mono-tech text-[11px] text-emerald-300">
                        {resp && resp.stanceScore > 0 ? '+' : ''}
                        {resp?.stanceScore ?? 0}
                      </span>
                    </div>
                    {resp?.acceptedTradeOff && (
                      <p className="mt-1 text-[11px] text-slate-400">
                        Trade-off: {resp.acceptedTradeOff}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-amber-500/25 bg-[#111520] p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
              Deliberative Frontier ({frontierIds.length})
            </h3>
            <span className="text-[11px] text-slate-400">Active debate & open-to-evidence</span>
          </div>
          {frontierIds.length === 0 ? (
            <p className="text-xs text-slate-500 italic">
              No high-tension or evidence-open Frontier items in the selected ring.
            </p>
          ) : (
            <div className="space-y-2.5">
              {frontierIds.map((id) => {
                const resp = responseMap.get(id);
                const q = QUESTION_MAP[id];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectQuestionForEdit(id)}
                    className="w-full rounded-xl border border-amber-500/20 bg-[#15120c] p-3 text-left hover:border-amber-400/45 transition cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-100">{q?.title ?? id}</span>
                      <span className="font-mono-tech text-[11px] text-amber-300">
                        {resp && resp.stanceScore > 0 ? '+' : ''}
                        {resp?.stanceScore ?? 0}
                      </span>
                    </div>
                    {resp?.falsifiabilityNote && (
                      <p className="mt-1 text-[11px] text-amber-200/80">
                        Evidence trigger: “{resp.falsifiabilityNote}”
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Immutable Ledger & Evolution Audit Diff */}
      <div className="rounded-2xl border border-slate-800/90 bg-[#111520] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <GitCompare className="h-4 w-4 text-purple-300" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Append-Only Ring Ledger & Evolution Audit
            </h3>
          </div>
          {snapshots.length >= 2 && activeSnap && (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>Compare against:</span>
              <select
                value={olderSnap?.version ?? ''}
                onChange={(e) => setDiffOlderVersion(e.target.value)}
                className="rounded-md border border-slate-700 bg-[#090b10] px-2 py-1 font-mono-tech text-xs text-slate-200"
              >
                {snapshots
                  .filter((s) => s.version !== activeSnap.version)
                  .map((s) => (
                    <option key={s.version} value={s.version}>
                      {s.version}
                    </option>
                  ))}
              </select>
            </div>
          )}
        </div>

        {snapshots.length === 0 ? (
          <p className="text-xs text-slate-400">
            No committed rings yet. Deliberate on at least one issue and click{' '}
            <span className="font-semibold text-slate-200">Commit Ring</span> to append your first
            immutable Tree-Ring snapshot.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {snapshots.map((snap) => {
              const selected = snap.version === activeSnap?.version;
              const sig = computeChromaticSignal(snap.redBlueCharge, snap.purpleBalance);
              return (
                <button
                  key={snap.version}
                  type="button"
                  onClick={() => setSelectedVersion(snap.version)}
                  className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                    selected
                      ? 'border-purple-400/70 bg-[#171c2b]'
                      : 'border-slate-800 bg-[#0d111a] hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-sm font-bold text-slate-100">
                      {snap.version}
                    </span>
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: sig.hex }}
                    />
                  </div>
                  <p className="mt-1 font-mono-tech text-[10px] text-slate-500">
                    {new Date(snap.timestamp).toLocaleString()} · {computeSnapshotFingerprint(snap)}
                  </p>
                  <div className="mt-2.5 flex items-center justify-between text-[11px] font-mono-tech text-slate-300">
                    <span>
                      Charge {snap.redBlueCharge > 0 ? '+' : ''}
                      {snap.redBlueCharge}
                    </span>
                    <span>Purple {snap.purpleBalance}</span>
                    <span>{snap.responses.length} issues</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Diff Audit Output */}
        {activeDiff && (
          <div className="rounded-xl border border-slate-800 bg-[#0d111a] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono-tech text-xs text-slate-200">
                <span>{activeDiff.olderVersion}</span>
                <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                <span>{activeDiff.newerVersion}</span>
              </div>
              <div className="flex flex-wrap gap-3 text-[11px] font-mono-tech">
                <span className="text-slate-300">
                  Battery Δ {activeDiff.chargeDelta > 0 ? '+' : ''}
                  {activeDiff.chargeDelta}
                </span>
                <span className="text-fuchsia-300">
                  Purple Δ {activeDiff.purpleDelta > 0 ? '+' : ''}
                  {activeDiff.purpleDelta}
                </span>
                <span className="text-emerald-300">
                  +{activeDiff.promotedToCore.length} to Core
                </span>
                <span className="text-amber-300">
                  +{activeDiff.movedToFrontier.length} to Frontier
                </span>
              </div>
            </div>

            {activeDiff.shifts.length === 0 ? (
              <p className="text-xs text-slate-500">
                No per-question response changes between these two rings.
              </p>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {activeDiff.shifts.map((shift) => (
                  <div
                    key={shift.questionId}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-800/80 bg-[#111520] px-3 py-2 text-xs"
                  >
                    <div>
                      <span className="font-mono-tech text-[11px] text-purple-300 mr-2">
                        {shift.questionId}
                      </span>
                      <span className="text-slate-200">
                        {QUESTION_MAP[shift.questionId]?.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono-tech text-[11px] text-slate-300">
                        {shift.stanceBefore} → {shift.stanceAfter} ({shift.stanceDelta > 0 ? '+' : ''}
                        {shift.stanceDelta})
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 text-[10px] font-mono-tech uppercase ${
                          shift.evolutionTag === 'evidence-grounded'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : shift.evolutionTag === 'unexplained-shift'
                              ? 'bg-rose-500/15 text-rose-300'
                              : 'bg-slate-700/60 text-slate-300'
                        }`}
                      >
                        {shift.evolutionTag}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
