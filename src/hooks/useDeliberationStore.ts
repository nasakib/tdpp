'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { DEMO_LEDGER } from '@/data/archetypes';
import { INAUGURAL_QUESTIONS } from '@/data/questions';
import {
  buildImmutableTreeRingSnapshot,
  classifyCoreAndFrontier,
  computeBatteryVoltage,
  computeChromaticSignal,
  computePillarSummaries,
  computePurpleBalance,
  computeRedBlueCharge,
} from '@/lib/scoring/deliberation';
import { LocalStorageDeliberationRepository } from '@/lib/storage/repository';
import type { QuestionResponse, TreeRingSnapshot } from '@/types/deliberation';

export type WorkspaceTab = 'deliberate' | 'rings' | 'compare' | 'governance' | 'schema';

const repo = new LocalStorageDeliberationRepository();

export function useDeliberationStore() {
  const [hydrated, setHydrated] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, QuestionResponse>>({});
  const [snapshots, setSnapshots] = useState<readonly TreeRingSnapshot[]>([]);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('deliberate');
  const [activeQuestionId, setActiveQuestionId] = useState<string>(INAUGURAL_QUESTIONS[0].id);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    const state = repo.loadState();
    setDrafts(state.drafts);
    setSnapshots(state.snapshots);
    setHydrated(true);
  }, []);

  const flashStatus = useCallback((msg: string) => {
    setStatusMessage(msg);
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const upsertResponse = useCallback(
    (questionId: string, patch: Partial<QuestionResponse>) => {
      setDrafts((prev) => {
        const existing = prev[questionId] ?? {
          questionId,
          stanceScore: 0,
          empathyWeight: 50,
          acceptedTradeOff: '',
          falsifiabilityNote: '',
          usedResearchGauge: false,
        };
        const next = {
          ...prev,
          [questionId]: {
            ...existing,
            ...patch,
            questionId,
          },
        };
        repo.saveDraftResponses(next);
        return next;
      });
    },
    []
  );

  const removeDraftResponse = useCallback((questionId: string) => {
    setDrafts((prev) => {
      if (!(questionId in prev)) return prev;
      const next = { ...prev };
      delete next[questionId];
      repo.saveDraftResponses(next);
      return next;
    });
  }, []);

  const markResearchGaugeUsed = useCallback(
    (questionId: string) => {
      setDrafts((prev) => {
        const existing = prev[questionId];
        if (!existing) {
          // Do not record a stance merely for opening research context;
          // save neutral untouched entry flagged with usedResearchGauge.
          const next = {
            ...prev,
            [questionId]: {
              questionId,
              stanceScore: 0,
              empathyWeight: 50,
              acceptedTradeOff: '',
              falsifiabilityNote: '',
              usedResearchGauge: true,
            },
          };
          repo.saveDraftResponses(next);
          return next;
        }
        if (existing.usedResearchGauge) return prev;
        const next = {
          ...prev,
          [questionId]: { ...existing, usedResearchGauge: true },
        };
        repo.saveDraftResponses(next);
        return next;
      });
    },
    []
  );

  const draftResponsesList = useMemo(() => Object.values(drafts), [drafts]);

  const liveCharge = useMemo(
    () => computeRedBlueCharge(draftResponsesList),
    [draftResponsesList]
  );
  const liveVoltage = useMemo(
    () => computeBatteryVoltage(draftResponsesList),
    [draftResponsesList]
  );
  const livePurple = useMemo(
    () => computePurpleBalance(draftResponsesList),
    [draftResponsesList]
  );
  const liveSignal = useMemo(
    () => computeChromaticSignal(liveCharge, livePurple),
    [liveCharge, livePurple]
  );
  const liveClassification = useMemo(
    () => classifyCoreAndFrontier(draftResponsesList),
    [draftResponsesList]
  );
  const pillarSummaries = useMemo(
    () => computePillarSummaries(INAUGURAL_QUESTIONS, draftResponsesList),
    [draftResponsesList]
  );

  const latestSnapshot = snapshots.length > 0 ? snapshots[snapshots.length - 1] : null;

  const isDirty = useMemo(() => {
    if (draftResponsesList.length === 0) return false;
    if (!latestSnapshot) return true;
    const latestSorted = [...latestSnapshot.responses].sort((a, b) =>
      a.questionId.localeCompare(b.questionId)
    );
    const draftSorted = [...draftResponsesList].sort((a, b) =>
      a.questionId.localeCompare(b.questionId)
    );
    return JSON.stringify(latestSorted) !== JSON.stringify(draftSorted);
  }, [draftResponsesList, latestSnapshot]);

  const commitSnapshot = useCallback(
    (bumpMajor = false) => {
      if (draftResponsesList.length === 0) {
        flashStatus('Record at least one deliberation before committing a ring.');
        return null;
      }
      const nextRing = buildImmutableTreeRingSnapshot(
        draftResponsesList,
        snapshots,
        bumpMajor
      );
      const nextLedger = repo.appendSnapshot(nextRing);
      setSnapshots(nextLedger);
      flashStatus(`Committed immutable Tree Ring ${nextRing.version}.`);
      setActiveTab('rings');
      return nextRing;
    },
    [draftResponsesList, snapshots, flashStatus]
  );

  const loadDemoLedger = useCallback(() => {
    const latestDemo = DEMO_LEDGER[DEMO_LEDGER.length - 1];
    const demoDrafts: Record<string, QuestionResponse> = {};
    for (const r of latestDemo.responses) {
      demoDrafts[r.questionId] = { ...r };
    }
    const nextState = repo.replaceWithDemoLedger(demoDrafts, DEMO_LEDGER);
    setDrafts(nextState.drafts);
    setSnapshots(nextState.snapshots);
    setActiveTab('rings');
    flashStatus('Loaded 2-ring tDPP demo ledger (v1.0 → v1.1).');
  }, [flashStatus]);

  const clearLocalSession = useCallback(() => {
    const empty = repo.clearLocalSession();
    setDrafts(empty.drafts);
    setSnapshots(empty.snapshots);
    setActiveTab('deliberate');
    setActiveQuestionId(INAUGURAL_QUESTIONS[0].id);
    flashStatus('Local session cleared.');
  }, [flashStatus]);

  return {
    hydrated,
    drafts,
    draftResponsesList,
    snapshots,
    latestSnapshot,
    activeTab,
    setActiveTab,
    activeQuestionId,
    setActiveQuestionId,
    liveCharge,
    liveVoltage,
    livePurple,
    liveSignal,
    liveClassification,
    pillarSummaries,
    isDirty,
    statusMessage,
    upsertResponse,
    removeDraftResponse,
    markResearchGaugeUsed,
    commitSnapshot,
    loadDemoLedger,
    clearLocalSession,
  };
}
