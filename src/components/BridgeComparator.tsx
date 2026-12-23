'use client';

import { useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  GitCompareArrows,
  Upload,
} from 'lucide-react';
import { PEER_ARCHETYPES } from '@/data/archetypes';
import { QUESTION_MAP } from '@/data/questions';
import {
  buildImmutableTreeRingSnapshot,
  compareSnapshots,
  computeChromaticSignal,
  validateTreeRingSnapshot,
} from '@/lib/scoring/deliberation';
import type { QuestionResponse, TreeRingSnapshot } from '@/types/deliberation';

interface BridgeComparatorProps {
  latestSnapshot: TreeRingSnapshot | null;
  liveDraftResponses: readonly QuestionResponse[];
}

export function BridgeComparator({
  latestSnapshot,
  liveDraftResponses,
}: BridgeComparatorProps) {
  const [peerSnapshot, setPeerSnapshot] = useState<TreeRingSnapshot>(
    PEER_ARCHETYPES[1].snapshot
  );
  const [peerLabel, setPeerLabel] = useState<string>(PEER_ARCHETYPES[1].name);
  const [pasteText, setPasteText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const localSnapshot: TreeRingSnapshot | null =
    latestSnapshot ??
    (liveDraftResponses.length > 0
      ? buildImmutableTreeRingSnapshot(liveDraftResponses, [])
      : null);

  const comparison = localSnapshot ? compareSnapshots(localSnapshot, peerSnapshot) : null;

  const handleCopyJson = async () => {
    if (!localSnapshot) return;
    await navigator.clipboard.writeText(JSON.stringify(localSnapshot, null, 2));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadJson = () => {
    if (!localSnapshot) return;
    const blob = new Blob([JSON.stringify(localSnapshot, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tdpp-snapshot-${localSnapshot.version}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJsonString = (raw: string, sourceLabel: string) => {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!validateTreeRingSnapshot(parsed)) {
        setError(
          'JSON did not match the strict TreeRingSnapshot schema (required: timestamp, version, redBlueCharge, purpleBalance, consensusCoreIds, frontierIds, responses).'
        );
        return;
      }
      setPeerSnapshot(parsed);
      setPeerLabel(sourceLabel);
      setError(null);
    } catch {
      setError('Invalid JSON syntax.');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      importJsonString(String(reader.result ?? ''), file.name.replace(/\.json$/i, ''));
    };
    reader.readAsText(file);
  };

  const localSignal = localSnapshot
    ? computeChromaticSignal(localSnapshot.redBlueCharge, localSnapshot.purpleBalance)
    : null;
  const peerSignal = computeChromaticSignal(
    peerSnapshot.redBlueCharge,
    peerSnapshot.purpleBalance
  );

  return (
    <div className="space-y-6">
      {/* Export & Peer Loader Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Local Snapshot Export */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#111520] p-5 space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
            Your Civic Snapshot
          </h2>
          {localSnapshot ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#0d111a] p-3.5">
                <div>
                  <p className="font-mono-tech text-sm font-bold text-slate-100">
                    {latestSnapshot ? localSnapshot.version : `${localSnapshot.version} (draft)`}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {localSnapshot.responses.length} issues · Charge{' '}
                    {localSnapshot.redBlueCharge > 0 ? '+' : ''}
                    {localSnapshot.redBlueCharge} · Purple {localSnapshot.purpleBalance}
                  </p>
                </div>
                {localSignal && (
                  <span
                    className="rounded-full px-2.5 py-1 text-[11px] font-medium text-white"
                    style={{ backgroundColor: localSignal.hex }}
                  >
                    {localSignal.bandLabel}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0d111a] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 cursor-pointer"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy JSON'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-purple-500/40 bg-purple-500/10 px-3 py-1.5 text-xs font-medium text-purple-200 hover:bg-purple-500/20 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export .json
                </button>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-400">
              Record at least one response in the <strong className="text-slate-200">Deliberate</strong>{' '}
              tab (or load Demo Rings) to compare with a neighbor or candidate snapshot.
            </p>
          )}
        </div>

        {/* Peer / Candidate Loader */}
        <div className="rounded-2xl border border-slate-800/90 bg-[#111520] p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
              Peer / Candidate Snapshot
            </h2>
            <span className="font-mono-tech text-[11px] text-purple-300">{peerLabel}</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {PEER_ARCHETYPES.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setPeerSnapshot(preset.snapshot);
                  setPeerLabel(preset.name);
                  setError(null);
                }}
                className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-medium transition cursor-pointer ${
                  peerLabel === preset.name
                    ? 'border-purple-400 bg-purple-500/20 text-purple-100'
                    : 'border-slate-700 bg-[#0d111a] text-slate-300 hover:border-slate-500'
                }`}
              >
                {preset.name}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <textarea
              rows={2}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              placeholder="Paste a valid TreeRingSnapshot JSON here..."
              className="flex-1 rounded-lg border border-slate-700 bg-[#0d111a] p-2 font-mono-tech text-[11px] text-slate-200 placeholder:text-slate-500"
            />
            <div className="flex sm:flex-col gap-1.5">
              <button
                type="button"
                onClick={() => importJsonString(pasteText, 'Imported JSON')}
                className="rounded-lg bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-950 hover:bg-white cursor-pointer"
              >
                Load JSON
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-slate-700 bg-[#0d111a] px-3 py-1.5 text-[11px] text-slate-200 hover:border-slate-500 cursor-pointer"
              >
                <Upload className="h-3 w-3" />
                File
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>
          </div>
          {error && <p className="text-xs text-rose-400">{error}</p>}
        </div>
      </div>

      {/* Bridge Report */}
      {comparison && localSnapshot && (
        <div className="space-y-6">
          {/* Summary Bar */}
          <div className="rounded-2xl border border-slate-800/90 bg-[#111520] p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <GitCompareArrows className="h-4 w-4 text-purple-300" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                  Bridge Comparison ({comparison.overlapCount} overlapping issues)
                </h3>
              </div>
              <div className="flex flex-wrap gap-3 text-xs font-mono-tech">
                <span className="rounded-md border border-slate-700 bg-[#0d111a] px-2.5 py-1 text-slate-200">
                  Battery Δ: {comparison.chargeGap > 0 ? '+' : ''}
                  {comparison.chargeGap}
                </span>
                <span className="rounded-md border border-slate-700 bg-[#0d111a] px-2.5 py-1 text-fuchsia-200">
                  Purple Δ: {comparison.purpleGap > 0 ? '+' : ''}
                  {comparison.purpleGap}
                </span>
                <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                  {comparison.sharedCore.length} Shared Core
                </span>
                <span className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-amber-300">
                  {comparison.deliberativeFrontier.length} Frontier
                </span>
              </div>
            </div>

            {/* Dual Battery Overlay */}
            <div className="mt-4 space-y-2">
              <div className="relative h-6 rounded-lg border border-slate-700 bg-[#090b10]">
                <div className="absolute top-0 bottom-0 left-1/2 w-px bg-slate-600" />
                <div
                  className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow"
                  style={{
                    left: `${((localSnapshot.redBlueCharge + 100) / 200) * 100}%`,
                    backgroundColor: localSignal?.hex ?? '#9333ea',
                  }}
                  title={`You: ${localSnapshot.redBlueCharge}`}
                />
                <div
                  className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-sm border-2 border-amber-200 shadow"
                  style={{
                    left: `${((peerSnapshot.redBlueCharge + 100) / 200) * 100}%`,
                    backgroundColor: peerSignal.hex,
                  }}
                  title={`${peerLabel}: ${peerSnapshot.redBlueCharge}`}
                />
              </div>
              <div className="flex justify-between text-[11px] text-slate-400">
                <span>● Circle = You ({localSnapshot.redBlueCharge})</span>
                <span>■ Square = {peerLabel} ({peerSnapshot.redBlueCharge})</span>
              </div>
            </div>
          </div>

          {/* Shared Consensus Core + Productive Frontier */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-emerald-500/25 bg-[#111520] p-5 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Shared Consensus Core (≤ 35 pt gap)
              </h4>
              {comparison.sharedCore.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No overlapping issues within 35 stance points yet.
                </p>
              ) : (
                comparison.sharedCore.map((item) => (
                  <div
                    key={item.questionId}
                    className="rounded-xl border border-emerald-500/20 bg-[#0d1414] p-3.5 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-100">
                        {QUESTION_MAP[item.questionId]?.title ?? item.questionId}
                      </span>
                      <span className="font-mono-tech text-[11px] text-emerald-300">
                        Δ {item.stanceGap}
                      </span>
                    </div>
                    <p className="text-[11px] font-mono-tech text-slate-400">
                      You: {item.localResponse.stanceScore > 0 ? '+' : ''}
                      {item.localResponse.stanceScore} · {peerLabel}:{' '}
                      {item.peerResponse.stanceScore > 0 ? '+' : ''}
                      {item.peerResponse.stanceScore}
                    </p>
                  </div>
                ))
              )}
            </div>

            <div className="rounded-2xl border border-amber-500/25 bg-[#111520] p-5 space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Deliberative Frontier — Productive Disagreements
              </h4>
              {comparison.deliberativeFrontier.length === 0 ? (
                <p className="text-xs text-slate-500">
                  No wide stance divergences (&gt; 35 pts) across overlapping topics.
                </p>
              ) : (
                comparison.deliberativeFrontier.map((item) => (
                  <div
                    key={item.questionId}
                    className="rounded-xl border border-amber-500/20 bg-[#14110b] p-3.5 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-100">
                        {QUESTION_MAP[item.questionId]?.title ?? item.questionId}
                      </span>
                      <span className="font-mono-tech text-[11px] text-amber-300">
                        Δ {item.stanceGap}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-[11px]">
                      <div className="rounded-lg bg-black/25 p-2.5">
                        <p className="font-mono-tech text-purple-300">
                          You ({item.localResponse.stanceScore > 0 ? '+' : ''}
                          {item.localResponse.stanceScore})
                        </p>
                        <p className="mt-1 text-slate-400">
                          Trigger:{' '}
                          {item.localResponse.falsifiabilityNote || 'Not specified yet'}
                        </p>
                      </div>
                      <div className="rounded-lg bg-black/25 p-2.5">
                        <p className="font-mono-tech text-blue-300">
                          {peerLabel} ({item.peerResponse.stanceScore > 0 ? '+' : ''}
                          {item.peerResponse.stanceScore})
                        </p>
                        <p className="mt-1 text-slate-400">
                          Trigger:{' '}
                          {item.peerResponse.falsifiabilityNote || 'Not specified yet'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
