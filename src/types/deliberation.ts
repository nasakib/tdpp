export type PillarId = 'pluralism' | 'opposition' | 'material' | 'architecture';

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
}

// ---------------------------------------------------------------------------
// Auxiliary types (do not alter the verbatim data contract above)
// ---------------------------------------------------------------------------

export interface PillarMeta {
  id: PillarId;
  name: string;
  shortName: string;
  summary: string;
  accentColor: string;
  quadrantIndex: number; // 0..3 for radial Tree-Ring canvas
}

export interface ResearchOversightAudit {
  questionId: string;
  redLeadId: string;
  blueLeadId: string;
  framingChecks: {
    neutralPrompt: boolean;
    balancedSteelmen: boolean;
    explicitTradeOffs: boolean;
    empiricalSourcesChecked: boolean;
  };
  auditNote: string;
  revision: string;
  verifiedAt: string;
}

export interface CivicExplainerEntry {
  questionId: string;
  policyMechanics: string;
  historicalTradeOffs: string;
  keyConcepts: { term: string; definition: string }[];
  selfCheckPrompts: string[];
}

export interface PillarSummary {
  pillar: PillarId;
  totalQuestions: number;
  answeredCount: number;
  avgStance: number;
  avgEmpathy: number;
  researchUsedCount: number;
  coreCount: number;
  frontierCount: number;
}

export interface ChromaticSignal {
  hex: string;
  rgb: { r: number; g: number; b: number };
  glowRgba: string;
  bandLabel: string;
  policyEmpathyLabel: string;
}

export type EvolutionTag = 'evidence-grounded' | 'deliberated-update' | 'unexplained-shift';

export interface QuestionShift {
  questionId: string;
  stanceBefore: number;
  stanceAfter: number;
  stanceDelta: number;
  empathyBefore: number;
  empathyAfter: number;
  empathyDelta: number;
  tradeOffChanged: boolean;
  falsifiabilityUpdated: boolean;
  usedResearchAfter: boolean;
  evolutionTag: EvolutionTag;
}

export interface SnapshotDiff {
  olderVersion: string;
  newerVersion: string;
  chargeDelta: number;
  purpleDelta: number;
  promotedToCore: string[];
  movedToFrontier: string[];
  addedIds: string[];
  shifts: QuestionShift[];
}

export interface BridgeAgreement {
  questionId: string;
  localResponse: QuestionResponse;
  peerResponse: QuestionResponse;
  stanceGap: number;
}

export interface BridgeComparison {
  localVersion: string;
  peerVersion: string;
  chargeGap: number;
  purpleGap: number;
  overlapCount: number;
  sharedCore: BridgeAgreement[];
  deliberativeFrontier: BridgeAgreement[];
}

export interface ColdStartCohortRecord {
  id: string;
  label: string;
  isSimulatedBrigade?: boolean;
  snapshot: TreeRingSnapshot;
}

export interface ColdStartAggregate {
  rawCount: number;
  effectiveSampleSize: number;
  quorumTarget: number;
  quorumProgressPct: number;
  quorumMet: boolean;
  rawRedBlueCharge: number;
  shrunkRedBlueCharge: number;
  rawPurpleBalance: number;
  shrunkPurpleBalance: number;
  lowEffortCount: number;
  brigadeRiskLevel: 'low' | 'elevated' | 'high';
  consensusStability: number; // 0..100
}

export interface PersistedDeliberationState {
  schemaVersion: 1;
  drafts: Record<string, QuestionResponse>;
  snapshots: readonly TreeRingSnapshot[];
  updatedAt: string;
}
