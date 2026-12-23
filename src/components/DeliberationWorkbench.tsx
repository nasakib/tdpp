'use client';

import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Layers,
  Microscope,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { EXPLAINER_MAP } from '@/data/explainer';
import { OVERSIGHT_MAP } from '@/data/oversight';
import { PILLARS, PILLAR_MAP } from '@/data/pillars';
import { INAUGURAL_QUESTIONS } from '@/data/questions';
import {
  computeChromaticSignal,
  computeQuestionTension,
} from '@/lib/scoring/deliberation';
import type { PillarId, QuestionResponse } from '@/types/deliberation';

interface DeliberationWorkbenchProps {
  drafts: Record<string, QuestionResponse>;
  activeQuestionId: string;
  onSelectQuestion: (questionId: string) => void;
  onUpsertResponse: (questionId: string, patch: Partial<QuestionResponse>) => void;
  onRemoveResponse: (questionId: string) => void;
  onMarkResearchUsed: (questionId: string) => void;
  onCommitRing: () => void;
}

const FALSIFIABILITY_STARTERS = [
  'If 5-year longitudinal data showed ',
  'If local municipal pilots demonstrated ',
  'If independent audits revealed ',
];

export function DeliberationWorkbench({
  drafts,
  activeQuestionId,
  onSelectQuestion,
  onUpsertResponse,
  onRemoveResponse,
  onMarkResearchUsed,
  onCommitRing,
}: DeliberationWorkbenchProps) {
  const [filterPillar, setFilterPillar] = useState<PillarId | 'all'>('all');
  const [openResearchById, setOpenResearchById] = useState<Record<string, boolean>>({});
  const [openExplainerById, setOpenExplainerById] = useState<Record<string, boolean>>({});

  const activeIndex = Math.max(
    0,
    INAUGURAL_QUESTIONS.findIndex((q) => q.id === activeQuestionId)
  );
  const question = INAUGURAL_QUESTIONS[activeIndex];
  const pillar = PILLAR_MAP[question.pillar];
  const oversight = OVERSIGHT_MAP[question.id];
  const explainer = EXPLAINER_MAP[question.id];

  const savedResponse = drafts[question.id];
  const hasRecorded = Boolean(savedResponse);
  const stanceScore = savedResponse?.stanceScore ?? 0;
  const empathyWeight = savedResponse?.empathyWeight ?? 50;
  const acceptedTradeOff = savedResponse?.acceptedTradeOff ?? '';
  const falsifiabilityNote = savedResponse?.falsifiabilityNote ?? '';
  const usedResearchGauge = savedResponse?.usedResearchGauge ?? false;

  const isResearchOpen = Boolean(openResearchById[question.id]);
  const isExplainerOpen = Boolean(openExplainerById[question.id]);

  const cardSignal = computeChromaticSignal(stanceScore, empathyWeight);
  const tension = savedResponse ? computeQuestionTension(savedResponse) : null;
  const isCore = tension !== null && tension < 45;

  const filteredQuestions =
    filterPillar === 'all'
      ? INAUGURAL_QUESTIONS
      : INAUGURAL_QUESTIONS.filter((q) => q.pillar === filterPillar);

  const toggleResearch = () => {
    const nextOpen = !isResearchOpen;
    setOpenResearchById((prev) => ({ ...prev, [question.id]: nextOpen }));
    if (nextOpen && !usedResearchGauge) {
      onMarkResearchUsed(question.id);
    }
  };

  const toggleExplainer = () => {
    setOpenExplainerById((prev) => ({ ...prev, [question.id]: !isExplainerOpen }));
  };

  const goPrev = () => {
    const prevIdx = (activeIndex - 1 + INAUGURAL_QUESTIONS.length) % INAUGURAL_QUESTIONS.length;
    onSelectQuestion(INAUGURAL_QUESTIONS[prevIdx].id);
  };

  const goNext = () => {
    const nextIdx = (activeIndex + 1) % INAUGURAL_QUESTIONS.length;
    onSelectQuestion(INAUGURAL_QUESTIONS[nextIdx].id);
  };

  const signedStance = stanceScore > 0 ? `+${stanceScore}` : `${stanceScore}`;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Rail: 4 Pillars + 12-Question Navigator */}
      <aside className="lg:col-span-4 xl:col-span-3 space-y-4">
        <div className="rounded-2xl border border-slate-800/90 bg-[#111520] p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Inaugural Framework
            </h2>
            <span className="font-mono-tech text-[11px] text-slate-400">
              {Object.keys(drafts).length}/{INAUGURAL_QUESTIONS.length}
            </span>
          </div>

          {/* Pillar filter pills */}
          <div className="mb-3 flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setFilterPillar('all')}
              className={`rounded-md px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                filterPillar === 'all'
                  ? 'bg-slate-200 text-slate-950'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
              }`}
            >
              All 12
            </button>
            {PILLARS.map((p) => {
              const active = filterPillar === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setFilterPillar(p.id)}
                  className={`rounded-md px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                    active
                      ? 'bg-slate-200 text-slate-950'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {p.shortName}
                </button>
              );
            })}
          </div>

          {/* Question items */}
          <div className="space-y-1.5 max-h-[540px] overflow-y-auto pr-1">
            {filteredQuestions.map((q) => {
              const resp = drafts[q.id];
              const isSelected = q.id === question.id;
              const qPillar = PILLAR_MAP[q.pillar];
              const qTension = resp ? computeQuestionTension(resp) : null;
              const qSignal = resp
                ? computeChromaticSignal(resp.stanceScore, resp.empathyWeight)
                : null;

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onSelectQuestion(q.id)}
                  className={`w-full rounded-xl border p-2.5 text-left transition cursor-pointer ${
                    isSelected
                      ? 'border-purple-400/60 bg-[#171c2b]'
                      : 'border-slate-800/70 bg-[#0d111a] hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-[10px] font-mono-tech uppercase text-slate-400">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: qPillar.accentColor }}
                      />
                      {q.id}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {qSignal && (
                        <span
                          className="h-2.5 w-2.5 rounded-full ring-1 ring-white/20"
                          style={{ backgroundColor: qSignal.hex }}
                          title={`Stance: ${resp?.stanceScore}`}
                        />
                      )}
                      {qTension !== null ? (
                        <span
                          className={`rounded px-1.5 py-0.5 text-[9px] font-mono-tech uppercase ${
                            qTension < 45
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {qTension < 45 ? 'Core' : 'Frontier'}
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-600">Open</span>
                      )}
                    </div>
                  </div>
                  <p className="mt-1 text-xs font-medium leading-snug text-slate-200">
                    {q.title}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Neutrality Guarantee Card */}
        <div className="rounded-2xl border border-slate-800/80 bg-[#0e121b] p-4 text-xs text-slate-400">
          <div className="flex items-center gap-2 text-slate-200 font-medium mb-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            Neutrality by Design
          </div>
          <p className="leading-relaxed">
            Untouched questions start strictly neutral (
            <code className="font-mono-tech text-slate-200">0</code> stance,{' '}
            <code className="font-mono-tech text-slate-200">50</code> Policy↔Empathy) and are not
            scored until you deliberately adjust a slider, pick a trade-off, or record a baseline.
          </p>
        </div>
      </aside>

      {/* Main Active Question Card */}
      <section className="lg:col-span-8 xl:col-span-9 space-y-5">
        <article className="rounded-2xl border border-slate-800/90 bg-[#111520] p-5 sm:p-7 shadow-2xl shadow-black/30">
          {/* Header Meta */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
                style={{
                  borderColor: `${pillar.accentColor}55`,
                  backgroundColor: `${pillar.accentColor}15`,
                  color: pillar.accentColor,
                }}
              >
                {pillar.name}
              </span>
              <span className="font-mono-tech text-xs text-slate-500">
                {activeIndex + 1} / {INAUGURAL_QUESTIONS.length} · {question.id}
              </span>
              {tension !== null && (
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-mono-tech uppercase ${
                    isCore
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                  }`}
                >
                  {isCore ? 'Consensus Core' : 'Deliberative Frontier'} · Tension {tension}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {hasRecorded ? (
                <button
                  type="button"
                  onClick={() => onRemoveResponse(question.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 px-2.5 py-1 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-slate-200 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  Clear Draft
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    onUpsertResponse(question.id, { stanceScore: 0, empathyWeight: 50 })
                  }
                  className="inline-flex items-center gap-1 rounded-md border border-purple-500/35 bg-purple-500/10 px-2.5 py-1 text-[11px] font-medium text-purple-200 hover:bg-purple-500/20 cursor-pointer"
                >
                  <CheckCircle2 className="h-3 w-3" />
                  Record Neutral Baseline (0)
                </button>
              )}
            </div>
          </div>

          {/* Prompt */}
          <div className="mt-5">
            <h2 className="font-serif-display text-3xl sm:text-4xl tracking-tight text-slate-50 leading-tight">
              {question.title}
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-300">
              {question.prompt}
            </p>
          </div>

          {/* Expandable Context Drawers: Research Gauge + Educational AI Explainer */}
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={toggleResearch}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                isResearchOpen
                  ? 'border-blue-400/50 bg-blue-500/15 text-blue-200'
                  : 'border-slate-700 bg-[#0d111a] text-slate-200 hover:border-blue-400/40'
              }`}
            >
              <Microscope className="h-4 w-4 text-blue-400" />
              Dynamic Research Gauge
              {usedResearchGauge && (
                <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-mono-tech text-emerald-300">
                  Reviewed
                </span>
              )}
              {isResearchOpen ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleExplainer}
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                isExplainerOpen
                  ? 'border-purple-400/50 bg-purple-500/15 text-purple-200'
                  : 'border-slate-700 bg-[#0d111a] text-slate-200 hover:border-purple-400/40'
              }`}
            >
              <BookOpen className="h-4 w-4 text-purple-400" />
              Educational AI Civic Explainer
              {isExplainerOpen ? (
                <ChevronUp className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {/* Dynamic Research Gauge Panel */}
          {isResearchOpen && (
            <div className="mt-4 rounded-xl border border-blue-500/25 bg-[#0c111d] p-4 sm:p-5 space-y-4">
              <div>
                <p className="text-[11px] font-mono-tech uppercase tracking-wider text-blue-300">
                  Empirical Context
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-200">
                  {question.researchGauge.empiricalContext}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <div className="rounded-lg border border-red-500/25 bg-red-950/15 p-3.5">
                  <p className="text-[11px] font-mono-tech uppercase tracking-wider text-red-300">
                    Steelman A · {question.spectrumLabels.left}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                    {question.researchGauge.steelmanA}
                  </p>
                </div>
                <div className="rounded-lg border border-blue-500/25 bg-blue-950/15 p-3.5">
                  <p className="text-[11px] font-mono-tech uppercase tracking-wider text-blue-300">
                    Steelman B · {question.spectrumLabels.right}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
                    {question.researchGauge.steelmanB}
                  </p>
                </div>
              </div>
              {oversight && (
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                    Twin-Lead Audit {oversight.revision}:{' '}
                    <span className="font-mono-tech text-red-300">{oversight.redLeadId}</span> +{' '}
                    <span className="font-mono-tech text-blue-300">{oversight.blueLeadId}</span>
                  </span>
                  <span className="italic text-slate-400">{oversight.auditNote}</span>
                </div>
              )}
            </div>
          )}

          {/* Educational AI Layer Panel */}
          {isExplainerOpen && explainer && (
            <div className="mt-4 rounded-xl border border-purple-500/25 bg-[#120e1e] p-4 sm:p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-mono-tech uppercase tracking-wider text-purple-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  Neutral Policy Mechanics & Historical Context
                </p>
                <span className="text-[10px] font-mono-tech text-slate-400">
                  No partisan steering
                </span>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 text-xs leading-relaxed text-slate-200">
                <div>
                  <h4 className="font-semibold text-slate-100 mb-1">How the mechanism works</h4>
                  <p className="text-slate-300">{explainer.policyMechanics}</p>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-100 mb-1">Historical trade-offs</h4>
                  <p className="text-slate-300">{explainer.historicalTradeOffs}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {explainer.keyConcepts.map((kc) => (
                  <div
                    key={kc.term}
                    className="rounded-lg border border-purple-400/20 bg-black/25 p-2.5 text-xs"
                  >
                    <span className="font-semibold text-purple-200">{kc.term}: </span>
                    <span className="text-slate-300">{kc.definition}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-purple-500/20 pt-3">
                <p className="text-[11px] font-medium text-slate-300 flex items-center gap-1.5 mb-1.5">
                  <HelpCircle className="h-3.5 w-3.5 text-purple-300" />
                  Neutral self-check questions
                </p>
                <ul className="space-y-1 text-xs text-slate-400 list-disc pl-5">
                  {explainer.selfCheckPrompts.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Step 1: Bipolar Stance Slider (Red <-> Blue Battery) */}
          <div className="mt-7 space-y-6">
            <div className="rounded-xl border border-slate-800/80 bg-[#0d111a] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <label
                    htmlFor="stance-slider"
                    className="text-xs font-semibold uppercase tracking-wider text-slate-200"
                  >
                    1. Stance Polarity (Red/Blue Battery)
                  </label>
                  <p className="text-[11px] text-slate-400">
                    -100 Decentralized / Traditional · 0 Hybrid · +100 Centralized / Empirical
                  </p>
                </div>
                <span
                  className="rounded-md px-2.5 py-1 font-mono-tech text-sm font-semibold text-white"
                  style={{
                    backgroundColor: cardSignal.hex,
                    boxShadow: `0 0 14px ${cardSignal.glowRgba}`,
                  }}
                >
                  {signedStance}
                </span>
              </div>

              <div className="relative py-2">
                <input
                  id="stance-slider"
                  type="range"
                  min={-100}
                  max={100}
                  step={1}
                  value={stanceScore}
                  onChange={(e) =>
                    onUpsertResponse(question.id, {
                      stanceScore: Number(e.target.value),
                    })
                  }
                  className="tdpp-slider-stance"
                />
                <div className="pointer-events-none mx-auto mt-1 h-2 w-px bg-slate-400/70" />
              </div>

              <div className="mt-1 grid grid-cols-3 gap-2 text-[11px]">
                <span className="text-left text-red-300 font-medium">
                  {question.spectrumLabels.left}
                </span>
                <span className="text-center text-purple-200 font-medium">
                  {question.spectrumLabels.center}
                </span>
                <span className="text-right text-blue-300 font-medium">
                  {question.spectrumLabels.right}
                </span>
              </div>
            </div>

            {/* Step 2: Purple Spectrum (Policy vs. Empathy) */}
            <div className="rounded-xl border border-slate-800/80 bg-[#0d111a] p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <label
                    htmlFor="empathy-slider"
                    className="text-xs font-semibold uppercase tracking-wider text-slate-200"
                  >
                    2. Purple Spectrum (Policy vs. Empathy)
                  </label>
                  <p className="text-[11px] text-slate-400">
                    0 Structural Rules / Policy Mechanics · 100 Lived Human Impact / Empathy
                  </p>
                </div>
                <span className="rounded-md border border-fuchsia-500/40 bg-fuchsia-500/15 px-2.5 py-1 font-mono-tech text-sm font-semibold text-fuchsia-200">
                  {empathyWeight} / 100
                </span>
              </div>

              <div className="relative py-2">
                <input
                  id="empathy-slider"
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={empathyWeight}
                  onChange={(e) =>
                    onUpsertResponse(question.id, {
                      empathyWeight: Number(e.target.value),
                    })
                  }
                  className="tdpp-slider-empathy"
                />
                <div className="pointer-events-none mx-auto mt-1 h-2 w-px bg-slate-400/70" />
              </div>

              <div className="mt-1 grid grid-cols-3 gap-2 text-[11px] text-slate-400">
                <span className="text-left text-slate-300">Policy & Rules Lead</span>
                <span className="text-center text-purple-200">Balanced Synthesis</span>
                <span className="text-right text-fuchsia-300">Empathy & Impact Lead</span>
              </div>
            </div>

            {/* Step 3: Accepted Trade-off */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-2.5">
                3. Accepted Trade-off
              </h3>
              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                {question.tradeOffOptions.map((option, idx) => {
                  const selected = acceptedTradeOff === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() =>
                        onUpsertResponse(question.id, {
                          acceptedTradeOff: option,
                        })
                      }
                      className={`flex flex-col justify-between rounded-xl border p-3.5 text-left text-xs leading-relaxed transition cursor-pointer ${
                        selected
                          ? 'border-purple-400 bg-purple-500/15 text-slate-50 shadow-sm'
                          : 'border-slate-800 bg-[#0d111a] text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <span className="mb-2 inline-flex items-center justify-between text-[10px] font-mono-tech uppercase text-slate-400">
                        <span>Trade-off {idx + 1}</span>
                        {selected && <CheckCircle2 className="h-3.5 w-3.5 text-purple-300" />}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 4: Falsifiability Trigger */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <label
                  htmlFor="falsifiability-note"
                  className="text-xs font-semibold uppercase tracking-wider text-slate-200"
                >
                  4. Falsifiability Trigger — What evidence would change your mind?
                </label>
                <span
                  className={`text-[11px] font-mono-tech ${
                    falsifiabilityNote.trim().length >= 20
                      ? 'text-emerald-300'
                      : 'text-slate-500'
                  }`}
                >
                  {falsifiabilityNote.trim().length} chars
                  {falsifiabilityNote.trim().length >= 20 ? ' · Specific' : ' · Aim for 20+'}
                </span>
              </div>
              <textarea
                id="falsifiability-note"
                rows={3}
                value={falsifiabilityNote}
                onChange={(e) =>
                  onUpsertResponse(question.id, {
                    falsifiabilityNote: e.target.value,
                  })
                }
                placeholder="Example: If independent 5-year audits show the local alternative reduces costs without lowering baseline safety access..."
                className="w-full rounded-xl border border-slate-700/80 bg-[#0d111a] p-3.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-purple-400 focus:outline-none focus:ring-1 focus:ring-purple-400/50"
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {FALSIFIABILITY_STARTERS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() =>
                      onUpsertResponse(question.id, {
                        falsifiabilityNote: falsifiabilityNote.trim()
                          ? `${falsifiabilityNote.trim()} ${starter}`
                          : starter,
                      })
                    }
                    className="rounded-md border border-slate-800 bg-[#0d111a] px-2 py-1 text-[11px] text-slate-400 hover:border-slate-600 hover:text-slate-200 cursor-pointer"
                  >
                    + {starter.trim()}…
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Navigation Footer */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-5">
            <button
              type="button"
              onClick={goPrev}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0d111a] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Previous
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onCommitRing}
                disabled={Object.keys(drafts).length === 0}
                className="inline-flex items-center gap-1.5 rounded-lg border border-purple-400/40 bg-purple-500/15 px-3.5 py-2 text-xs font-semibold text-purple-100 hover:bg-purple-500/25 disabled:opacity-40 cursor-pointer"
              >
                <Layers className="h-3.5 w-3.5" />
                Commit Tree Ring
              </button>
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-white cursor-pointer"
              >
                Next Issue
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
