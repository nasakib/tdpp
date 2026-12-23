'use client';

import {
  Activity,
  Code2,
  GitCompareArrows,
  Layers,
  ShieldCheck,
  Sparkles,
  Scale,
} from 'lucide-react';
import type { WorkspaceTab } from '@/hooks/useDeliberationStore';
import type { ChromaticSignal } from '@/types/deliberation';

interface HeaderProps {
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  liveCharge: number;
  livePurple: number;
  liveSignal: ChromaticSignal;
  answeredCount: number;
  totalQuestions: number;
  ringCount: number;
  isDirty: boolean;
  onLoadDemo: () => void;
  onCommitRing: () => void;
}

const TABS: Array<{ id: WorkspaceTab; label: string; icon: typeof Scale }> = [
  { id: 'deliberate', label: 'Deliberate', icon: Scale },
  { id: 'rings', label: 'Tree Rings', icon: Activity },
  { id: 'compare', label: 'Compare', icon: GitCompareArrows },
  { id: 'governance', label: 'Governance', icon: ShieldCheck },
  { id: 'schema', label: 'Schema', icon: Code2 },
];

export function Header({
  activeTab,
  onTabChange,
  liveCharge,
  livePurple,
  liveSignal,
  answeredCount,
  totalQuestions,
  ringCount,
  isDirty,
  onLoadDemo,
  onCommitRing,
}: HeaderProps) {
  const chargeSign = liveCharge > 0 ? '+' : '';

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090b10]/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
          <div className="flex items-center gap-3.5">
            {/* Live Purple Signal Beacon */}
            <div
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#111520]"
              style={{
                boxShadow: `0 0 22px ${liveSignal.glowRgba}`,
              }}
              title={`Chromatic Signal: ${liveSignal.bandLabel} (${liveSignal.hex})`}
            >
              <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
                <circle
                  cx="16"
                  cy="16"
                  r="12"
                  fill="none"
                  stroke={liveSignal.hex}
                  strokeWidth="1.8"
                  strokeOpacity="0.85"
                />
                <circle
                  cx="16"
                  cy="16"
                  r="7.5"
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="1"
                  strokeOpacity="0.4"
                  strokeDasharray="2 2"
                />
                <circle cx="16" cy="16" r="3.4" fill={liveSignal.hex} />
              </svg>
            </div>
            <div>
              <div className="flex items-baseline gap-2">
                <h1 className="font-serif-display text-2xl tracking-tight text-slate-50 leading-none">
                  tDPP
                </h1>
                <span className="hidden sm:inline text-xs font-medium tracking-wide uppercase text-slate-400">
                  The Deliberative Political Party
                </span>
              </div>
              <p className="mt-0.5 text-[11px] font-mono-tech text-slate-400">
                {liveSignal.bandLabel} · {answeredCount}/{totalQuestions} issues · {ringCount} ring
                {ringCount === 1 ? '' : 's'}
              </p>
            </div>
          </div>

          {/* Live Badges & Actions */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="hidden md:flex items-center gap-2 rounded-lg border border-slate-800 bg-[#111520] px-3 py-1.5 text-xs">
              <span className="text-slate-400">Battery</span>
              <span
                className="font-mono-tech font-semibold"
                style={{
                  color:
                    liveCharge <= -15
                      ? '#f87171'
                      : liveCharge >= 15
                        ? '#60a5fa'
                        : '#c084fc',
                }}
              >
                {chargeSign}
                {liveCharge.toFixed(1)}
              </span>
              <span className="mx-1 h-3 w-px bg-slate-700" />
              <span className="text-slate-400">Purple</span>
              <span className="font-mono-tech font-semibold text-fuchsia-300">
                {livePurple.toFixed(1)}
              </span>
            </div>

            {ringCount === 0 && (
              <button
                type="button"
                onClick={onLoadDemo}
                className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/40 bg-purple-500/10 px-3 py-1.5 text-xs font-medium text-purple-200 transition hover:bg-purple-500/20 cursor-pointer"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Load Demo Rings
              </button>
            )}

            <button
              type="button"
              onClick={onCommitRing}
              disabled={answeredCount === 0}
              className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
              style={{
                backgroundColor: answeredCount > 0 ? liveSignal.hex : '#334155',
                boxShadow:
                  answeredCount > 0 && isDirty
                    ? `0 0 18px ${liveSignal.glowRgba}`
                    : 'none',
              }}
            >
              <Layers className="h-3.5 w-3.5" />
              {isDirty ? 'Commit Ring' : 'Append Ring'}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="-mb-px flex gap-1 overflow-x-auto" aria-label="Primary workspace views">
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onTabChange(id)}
                className={`inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-xs font-medium transition cursor-pointer ${
                  active
                    ? 'border-purple-400 text-slate-50'
                    : 'border-transparent text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
                {id === 'rings' && ringCount > 0 && (
                  <span className="rounded-full bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono-tech text-slate-300">
                    {ringCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
