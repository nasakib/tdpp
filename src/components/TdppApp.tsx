'use client';

import { BridgeComparator } from '@/components/BridgeComparator';
import { DeliberationWorkbench } from '@/components/DeliberationWorkbench';
import { GovernanceIntegrityView } from '@/components/GovernanceIntegrityView';
import { Header } from '@/components/Header';
import { SchemaInspector } from '@/components/SchemaInspector';
import { TreeRingObservatory } from '@/components/TreeRingObservatory';
import { INAUGURAL_QUESTIONS } from '@/data/questions';
import { useDeliberationStore } from '@/hooks/useDeliberationStore';

export function TdppApp() {
  const store = useDeliberationStore();

  return (
    <div className="min-h-screen observatory-bg flex flex-col">
      <Header
        activeTab={store.activeTab}
        onTabChange={store.setActiveTab}
        liveCharge={store.liveCharge}
        livePurple={store.livePurple}
        liveSignal={store.liveSignal}
        answeredCount={store.draftResponsesList.length}
        totalQuestions={INAUGURAL_QUESTIONS.length}
        ringCount={store.snapshots.length}
        isDirty={store.isDirty}
        onLoadDemo={store.loadDemoLedger}
        onCommitRing={() => store.commitSnapshot(false)}
      />

      {store.statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-purple-400/40 bg-[#171c2b]/95 px-4 py-2.5 text-xs font-medium text-purple-100 shadow-2xl backdrop-blur"
        >
          {store.statusMessage}
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {!store.hydrated ? (
          <div className="rounded-2xl border border-slate-800 bg-[#111520] p-12 text-center text-sm text-slate-400">
            Initializing local-first deliberative ledger…
          </div>
        ) : (
          <>
            {store.activeTab === 'deliberate' && (
              <DeliberationWorkbench
                drafts={store.drafts}
                activeQuestionId={store.activeQuestionId}
                onSelectQuestion={store.setActiveQuestionId}
                onUpsertResponse={store.upsertResponse}
                onRemoveResponse={store.removeDraftResponse}
                onMarkResearchUsed={store.markResearchGaugeUsed}
                onCommitRing={() => store.commitSnapshot(false)}
              />
            )}

            {store.activeTab === 'rings' && (
              <TreeRingObservatory
                snapshots={store.snapshots}
                liveDraftResponses={store.draftResponsesList}
                liveCharge={store.liveCharge}
                livePurple={store.livePurple}
                isDirty={store.isDirty}
                onSelectQuestionForEdit={(qId) => {
                  store.setActiveQuestionId(qId);
                  store.setActiveTab('deliberate');
                }}
                onLoadDemo={store.loadDemoLedger}
                onCommitRing={store.commitSnapshot}
              />
            )}

            {store.activeTab === 'compare' && (
              <BridgeComparator
                latestSnapshot={store.latestSnapshot}
                liveDraftResponses={store.draftResponsesList}
              />
            )}

            {store.activeTab === 'governance' && (
              <GovernanceIntegrityView
                latestSnapshot={store.latestSnapshot}
                liveDraftResponses={store.draftResponsesList}
              />
            )}

            {store.activeTab === 'schema' && (
              <SchemaInspector
                latestSnapshot={store.latestSnapshot}
                snapshots={store.snapshots}
                liveDraftResponses={store.draftResponsesList}
                onClearSession={store.clearLocalSession}
              />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-slate-800/80 bg-[#090b10]/80 py-5 text-center text-[11px] text-slate-500">
        <p>
          The Deliberative Political Party (tDPP) · Pluralistic Cohesion · Constructive Opposition ·
          Material Accountability · Systems Governance
        </p>
        <p className="mt-1 font-mono-tech text-[10px] text-slate-600">
          Local-first append-only Tree-Ring ledger · Neutral defaults · Ready for Firestore /
          Supabase adapters
        </p>
      </footer>
    </div>
  );
}
