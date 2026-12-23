'use client';

import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Home,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  buildSimulatedBrigadeBurst,
  SAMPLE_LOCAL_COHORT,
} from '@/data/archetypes';
import { OVERSIGHT_AUDITS } from '@/data/oversight';
import { INAUGURAL_QUESTIONS, QUESTION_MAP } from '@/data/questions';
import { buildImmutableTreeRingSnapshot } from '@/lib/scoring/deliberation';
import {
  computeColdStartAggregate,
  generateNeighborhoodSummaryText,
} from '@/lib/scoring/governance';
import type { QuestionResponse, TreeRingSnapshot } from '@/types/deliberation';

interface GovernanceIntegrityViewProps {
  latestSnapshot: TreeRingSnapshot | null;
  liveDraftResponses: readonly QuestionResponse[];
}

export function GovernanceIntegrityView({
  latestSnapshot,
  liveDraftResponses,
}: GovernanceIntegrityViewProps) {
  const [simulateBrigade, setSimulateBrigade] = useState(false);
  const [brigadeDirection, setBrigadeDirection] = useState<-1 | 1>(1);
  const [quorumTarget, setQuorumTarget] = useState(25);
  const [neighborhoodLabel, setNeighborhoodLabel] = useState('Hoschton Neighborhood Forum');
  const [copiedSummary, setCopiedSummary] = useState(false);

  const cohortRecords = useMemo(() => {
    const base = [...SAMPLE_LOCAL_COHORT];
    if (simulateBrigade) {
      return [...base, ...buildSimulatedBrigadeBurst(14, brigadeDirection)];
    }
    return base;
  }, [simulateBrigade, brigadeDirection]);

  const aggregate = useMemo(
    () => computeColdStartAggregate(cohortRecords, { quorumTarget }),
    [cohortRecords, quorumTarget]
  );

  const activeSnapshot =
    latestSnapshot ??
    (liveDraftResponses.length > 0
      ? buildImmutableTreeRingSnapshot(liveDraftResponses, [])
      : SAMPLE_LOCAL_COHORT[4].snapshot);

  const nextdoorSummary = useMemo(
    () => generateNeighborhoodSummaryText(activeSnapshot, INAUGURAL_QUESTIONS, neighborhoodLabel),
    [activeSnapshot, neighborhoodLabel]
  );

  const handleCopySummary = async () => {
    await navigator.clipboard.writeText(nextdoorSummary);
    setCopiedSummary(true);
    window.setTimeout(() => setCopiedSummary(false), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Anti-Gaming & Cold-Start Mitigations Simulator */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#111520] p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-200">
              <ShieldAlert className="h-4 w-4 text-amber-400" />
              Anti-Gaming & Cold-Start Mitigation Simulator
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Bayesian shrinkage toward neutral priors (0 / 50) plus effort-weighting dampens
              low-effort brigading and early small-sample distortion.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSimulateBrigade((v) => !v)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                simulateBrigade
                  ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                  : 'border-amber-500/40 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
              }`}
            >
              {simulateBrigade ? 'Remove 14-Bot Brigade' : 'Simulate Low-Effort Brigading Burst'}
            </button>
            {simulateBrigade && (
              <button
                type="button"
                onClick={() => setBrigadeDirection((d) => (d === 1 ? -1 : 1))}
                className="rounded-lg border border-slate-700 bg-[#0d111a] px-2.5 py-1.5 text-xs text-slate-300 cursor-pointer"
              >
                Flip Polarity ({brigadeDirection === 1 ? '+Blue' : '−Red'})
              </button>
            )}
          </div>
        </div>

        {/* Quorum Target Slider */}
        <div className="rounded-xl border border-slate-800 bg-[#0d111a] p-4">
          <div className="flex items-center justify-between text-xs mb-2">
            <label htmlFor="quorum-slider" className="text-slate-300 font-medium">
              Community Quorum Threshold (Effective High-Effort Sample Size)
            </label>
            <span className="font-mono-tech text-purple-300">{quorumTarget} verified voices</span>
          </div>
          <input
            id="quorum-slider"
            type="range"
            min={5}
            max={50}
            value={quorumTarget}
            onChange={(e) => setQuorumTarget(Number(e.target.value))}
            className="tdpp-slider-neutral"
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tech text-slate-400">
            <span>
              Raw count: {aggregate.rawCount} · Effective sample: {aggregate.effectiveSampleSize} /{' '}
              {aggregate.quorumTarget} ({aggregate.quorumProgressPct}%)
            </span>
            <span
              className={
                aggregate.brigadeRiskLevel === 'high'
                  ? 'text-rose-400'
                  : aggregate.brigadeRiskLevel === 'elevated'
                    ? 'text-amber-300'
                    : 'text-emerald-300'
              }
            >
              Brigade risk: {aggregate.brigadeRiskLevel.toUpperCase()} ({aggregate.lowEffortCount}{' '}
              low-effort flagged)
            </span>
          </div>
        </div>

        {/* Metrics Grid: Raw Mean vs. Bayesian-Shrunk & Effort-Weighted */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-800 bg-[#0d111a] p-4">
            <p className="text-[11px] text-slate-400">Unprotected Raw Battery</p>
            <p className="mt-1 font-mono-tech text-2xl font-bold text-slate-100">
              {aggregate.rawRedBlueCharge > 0 ? '+' : ''}
              {aggregate.rawRedBlueCharge}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">Vulnerable to sybil/bot bursts</p>
          </div>
          <div className="rounded-xl border border-purple-500/35 bg-purple-950/20 p-4">
            <p className="text-[11px] text-purple-200">Protected tDPP Battery</p>
            <p className="mt-1 font-mono-tech text-2xl font-bold text-purple-100">
              {aggregate.shrunkRedBlueCharge > 0 ? '+' : ''}
              {aggregate.shrunkRedBlueCharge}
            </p>
            <p className="mt-1 text-[11px] text-purple-300/80">
              Shrunk & effort-weighted
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0d111a] p-4">
            <p className="text-[11px] text-slate-400">Protected Purple Balance</p>
            <p className="mt-1 font-mono-tech text-2xl font-bold text-fuchsia-200">
              {aggregate.shrunkPurpleBalance}
            </p>
            <p className="mt-1 text-[11px] text-slate-500">
              vs. raw {aggregate.rawPurpleBalance}
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#0d111a] p-4">
            <p className="text-[11px] text-slate-400">Consensus Stability</p>
            <p className="mt-1 font-mono-tech text-2xl font-bold text-emerald-300">
              {aggregate.consensusStability}%
            </p>
            <p className="mt-1 text-[11px] text-slate-500 flex items-center gap-1">
              {aggregate.quorumMet ? (
                <>
                  <CheckCircle2 className="h-3 w-3 text-emerald-400" />
                  Quorum reached
                </>
              ) : (
                <>
                  <AlertTriangle className="h-3 w-3 text-amber-400" />
                  Cold-start prior active
                </>
              )}
            </p>
          </div>
        </div>
      </section>

      {/* Local Community & Nextdoor Outreach Toolkit */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#111520] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-200">
              <Home className="h-4 w-4 text-emerald-400" />
              Local Community & Nextdoor Forum Toolkit
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Share a neutral, non-tribal civic prompt with your neighborhood balancing universal
              baselines and localized economic resilience.
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20 cursor-pointer"
          >
            {copiedSummary ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedSummary ? 'Copied Post' : 'Copy Forum Summary'}
          </button>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label htmlFor="neighborhood-label" className="text-xs text-slate-300 shrink-0">
            Forum / Neighborhood Name:
          </label>
          <input
            id="neighborhood-label"
            type="text"
            value={neighborhoodLabel}
            onChange={(e) => setNeighborhoodLabel(e.target.value)}
            className="max-w-sm rounded-lg border border-slate-700 bg-[#0d111a] px-3 py-1.5 text-xs text-slate-100"
          />
        </div>

        <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#090b10] p-4 font-mono-tech text-[11px] leading-relaxed text-slate-300 whitespace-pre-wrap">
          {nextdoorSummary}
        </pre>
      </section>

      {/* Adversarial Twin-Lead Research Oversight Ledger */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#111520] p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-200">
            <ShieldCheck className="h-4 w-4 text-blue-400" />
            Adversarial Twin-Lead Research Oversight Ledger
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            All 12 inaugural prompts and Research Gauges carry dual opposing sign-offs before
            publication to surface framing bias early.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-slate-800 text-[10px] font-mono-tech uppercase text-slate-400">
              <tr>
                <th className="py-2 pr-3">Issue</th>
                <th className="py-2 pr-3">Red Lead</th>
                <th className="py-2 pr-3">Blue Lead</th>
                <th className="py-2 pr-3">Revision</th>
                <th className="py-2 pr-3">Checks</th>
                <th className="py-2">Audit Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-slate-300">
              {OVERSIGHT_AUDITS.map((audit) => (
                <tr key={audit.questionId} className="hover:bg-[#171c2b]/60">
                  <td className="py-2.5 pr-3">
                    <span className="font-mono-tech text-[10px] text-purple-300 block">
                      {audit.questionId}
                    </span>
                    <span className="font-medium text-slate-100">
                      {QUESTION_MAP[audit.questionId]?.title}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 font-mono-tech text-[11px] text-red-300">
                    {audit.redLeadId}
                  </td>
                  <td className="py-2.5 pr-3 font-mono-tech text-[11px] text-blue-300">
                    {audit.blueLeadId}
                  </td>
                  <td className="py-2.5 pr-3 font-mono-tech text-[11px] text-slate-400">
                    {audit.revision}
                  </td>
                  <td className="py-2.5 pr-3">
                    <span className="inline-flex items-center gap-1 rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-mono-tech text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      4/4
                    </span>
                  </td>
                  <td className="py-2.5 text-[11px] text-slate-400">{audit.auditNote}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
