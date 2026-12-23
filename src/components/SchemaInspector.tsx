'use client';

import { useState } from 'react';
import { Check, Code2, Copy, Database, Trash2 } from 'lucide-react';
import { buildImmutableTreeRingSnapshot } from '@/lib/scoring/deliberation';
import {
  FIRESTORE_ADAPTER_BLUEPRINT,
  SUPABASE_ADAPTER_BLUEPRINT,
} from '@/lib/storage/adapters';
import type { QuestionResponse, TreeRingSnapshot } from '@/types/deliberation';

interface SchemaInspectorProps {
  latestSnapshot: TreeRingSnapshot | null;
  snapshots: readonly TreeRingSnapshot[];
  liveDraftResponses: readonly QuestionResponse[];
  onClearSession: () => void;
}

const VERBATIM_TYPES_SNIPPET = `export type PillarId = 'pluralism' | 'opposition' | 'material' | 'architecture';

export interface Question {
  id: string;
  pillar: PillarId;
  title: string;
  prompt: string;
  spectrumLabels: { left: string; center: string; right: string };
  tradeOffOptions: string[];
  researchGauge: {
    empiricalContext: string;
    steelmanA: string;
    steelmanB: string;
  };
}

export interface QuestionResponse {
  questionId: string;
  stanceScore: number;        // -100 (Red/Decentralized/Traditional) to +100 (Blue/Centralized/Empirical)
  empathyWeight: number;      // 0 to 100 (feeds the Purple Spectrum: Policy vs. Empathy)
  acceptedTradeOff: string;   // Selected trade-off
  falsifiabilityNote: string; // What evidence would change their mind
  usedResearchGauge: boolean;
}

export interface TreeRingSnapshot {
  timestamp: string;
  version: string;
  redBlueCharge: number;      // Aggregate battery score
  purpleBalance: number;      // Policy vs. Empathy ratio
  consensusCoreIds: string[]; // High-confidence shared baselines
  frontierIds: string[];      // High-tension / open-to-evidence topics
  responses: QuestionResponse[];
}`;

export function SchemaInspector({
  latestSnapshot,
  snapshots,
  liveDraftResponses,
  onClearSession,
}: SchemaInspectorProps) {
  const [copiedJson, setCopiedJson] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [adapterTab, setAdapterTab] = useState<'firestore' | 'supabase'>('supabase');

  const previewSnapshot: TreeRingSnapshot =
    latestSnapshot ?? buildImmutableTreeRingSnapshot(liveDraftResponses, []);
  const formattedJson = JSON.stringify(previewSnapshot, null, 2);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(formattedJson);
    setCopiedJson(true);
    window.setTimeout(() => setCopiedJson(false), 1800);
  };

  const handleExportArchive = () => {
    const blob = new Blob(
      [JSON.stringify({ exportedAt: new Date().toISOString(), snapshots }, null, 2)],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tdpp-tree-ring-archive-${snapshots.length}-rings.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Live JSON Output */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#111520] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-200">
              <Code2 className="h-4 w-4 text-purple-300" />
              Live TreeRingSnapshot JSON Payload
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Conforms verbatim to your TypeScript interfaces · {snapshots.length} immutable ring
              {snapshots.length === 1 ? '' : 's'} stored locally.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0d111a] px-3 py-1.5 text-xs text-slate-200 hover:border-slate-500 cursor-pointer"
            >
              {copiedJson ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedJson ? 'Copied' : 'Copy JSON'}
            </button>
            <button
              type="button"
              onClick={handleExportArchive}
              disabled={snapshots.length === 0}
              className="rounded-lg border border-purple-500/40 bg-purple-500/10 px-3 py-1.5 text-xs font-medium text-purple-200 hover:bg-purple-500/20 disabled:opacity-40 cursor-pointer"
            >
              Export Full Ledger ({snapshots.length})
            </button>
          </div>
        </div>
        <pre className="max-h-96 overflow-auto rounded-xl border border-slate-800 bg-[#090b10] p-4 font-mono-tech text-[11px] leading-relaxed text-emerald-200/90">
          {formattedJson}
        </pre>
      </section>

      {/* Verbatim Contract + Migration Adapters */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-800/90 bg-[#111520] p-5 space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Canonical TypeScript Contract
          </h3>
          <pre className="max-h-96 overflow-auto rounded-xl border border-slate-800 bg-[#090b10] p-4 font-mono-tech text-[11px] leading-relaxed text-slate-300">
            {VERBATIM_TYPES_SNIPPET}
          </pre>
        </section>

        <section className="rounded-2xl border border-slate-800/90 bg-[#111520] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-200">
              <Database className="h-4 w-4 text-blue-400" />
              Persistence Migration Blueprint
            </h3>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => setAdapterTab('supabase')}
                className={`rounded px-2 py-1 text-[11px] font-medium cursor-pointer ${
                  adapterTab === 'supabase'
                    ? 'bg-slate-200 text-slate-950'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                Supabase
              </button>
              <button
                type="button"
                onClick={() => setAdapterTab('firestore')}
                className={`rounded px-2 py-1 text-[11px] font-medium cursor-pointer ${
                  adapterTab === 'firestore'
                    ? 'bg-slate-200 text-slate-950'
                    : 'bg-slate-800 text-slate-300'
                }`}
              >
                Firestore
              </button>
            </div>
          </div>
          <pre className="max-h-96 overflow-auto rounded-xl border border-slate-800 bg-[#090b10] p-4 font-mono-tech text-[11px] leading-relaxed text-blue-200/90">
            {adapterTab === 'supabase' ? SUPABASE_ADAPTER_BLUEPRINT : FIRESTORE_ADAPTER_BLUEPRINT}
          </pre>
        </section>
      </div>

      {/* Explicit Local Storage Reset */}
      <section className="rounded-2xl border border-rose-500/20 bg-[#111520] p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-rose-300">
            Local Browser Storage Control
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Committed Tree-Ring snapshots are append-only in normal operation. Clearing local
            storage resets only this browser session.
          </p>
        </div>
        {confirmReset ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClearSession();
                setConfirmReset(false);
              }}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-500 cursor-pointer"
            >
              Confirm Clear Session
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/20 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Reset Local Session
          </button>
        )}
      </section>
    </div>
  );
}
