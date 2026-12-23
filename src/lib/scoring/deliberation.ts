import type {
  BridgeAgreement,
  BridgeComparison,
  ChromaticSignal,
  EvolutionTag,
  PillarId,
  PillarSummary,
  Question,
  QuestionResponse,
  QuestionShift,
  SnapshotDiff,
  TreeRingSnapshot,
} from '@/types/deliberation';

const PILLAR_ORDER: readonly PillarId[] = ['pluralism', 'opposition', 'material', 'architecture'];

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function deepFreezeResponse(response: QuestionResponse): QuestionResponse {
  return Object.freeze({
    questionId: response.questionId,
    stanceScore: clamp(Number(response.stanceScore) || 0, -100, 100),
    empathyWeight: clamp(Number(response.empathyWeight) || 0, 0, 100),
    acceptedTradeOff: String(response.acceptedTradeOff ?? ''),
    falsifiabilityNote: String(response.falsifiabilityNote ?? ''),
    usedResearchGauge: Boolean(response.usedResearchGauge),
  });
}

/**
 * Red/Blue Battery aggregate charge (-100 Red/Decentralized/Traditional
 * to +100 Blue/Centralized/Empirical). Returns 0 (strictly neutral) if empty.
 */
export function computeRedBlueCharge(responses: readonly QuestionResponse[]): number {
  if (responses.length === 0) return 0;
  const sum = responses.reduce((acc, r) => acc + clamp(r.stanceScore, -100, 100), 0);
  return round1(sum / responses.length);
}

/**
 * Battery Voltage (0..100): standard deviation of stance scores across issues.
 * High voltage indicates cross-issue nuance rather than partisan lockstep.
 */
export function computeBatteryVoltage(responses: readonly QuestionResponse[]): number {
  if (responses.length < 2) return 0;
  const mean = computeRedBlueCharge(responses);
  const variance =
    responses.reduce((acc, r) => {
      const delta = clamp(r.stanceScore, -100, 100) - mean;
      return acc + delta * delta;
    }, 0) / responses.length;
  return round1(Math.min(100, Math.sqrt(variance)));
}

/**
 * Purple Spectrum balance (0 = Policy/Rules, 50 = Balanced, 100 = Human Empathy).
 * Returns 50 (strictly neutral) if empty.
 */
export function computePurpleBalance(responses: readonly QuestionResponse[]): number {
  if (responses.length === 0) return 50;
  const sum = responses.reduce((acc, r) => acc + clamp(r.empathyWeight, 0, 100), 0);
  return round1(sum / responses.length);
}

/**
 * Computes live RGB/hex chromatic beacon mixing Red (-100), Purple (0), and Blue (+100),
 * modulated subtly in warmth/luminescence by Purple Balance (Policy vs. Empathy).
 */
export function computeChromaticSignal(
  redBlueCharge: number,
  purpleBalance: number
): ChromaticSignal {
  const charge = clamp(redBlueCharge, -100, 100);
  const empathy = clamp(purpleBalance, 0, 100);
  const t = (charge + 100) / 200; // 0 = red, 0.5 = purple, 1 = blue

  // Interpolate Red (#e5484d) -> Royal Purple (#9333ea) -> Blue (#3b82f6)
  let r: number;
  let g: number;
  let b: number;
  if (t <= 0.5) {
    const k = t * 2;
    r = Math.round(229 + (147 - 229) * k);
    g = Math.round(72 + (51 - 72) * k);
    b = Math.round(77 + (234 - 77) * k);
  } else {
    const k = (t - 0.5) * 2;
    r = Math.round(147 + (59 - 147) * k);
    g = Math.round(51 + (130 - 51) * k);
    b = Math.round(234 + (246 - 234) * k);
  }

  // Modulate slightly toward warm magenta on empathy (>50) or cool slate-indigo on policy (<50)
  const empShift = (empathy - 50) / 50; // -1..+1
  if (empShift > 0) {
    r = Math.round(clamp(r + empShift * 24, 0, 255));
    g = Math.round(clamp(g + empShift * 8, 0, 255));
  } else if (empShift < 0) {
    b = Math.round(clamp(b + Math.abs(empShift) * 14, 0, 255));
    r = Math.round(clamp(r - Math.abs(empShift) * 18, 0, 255));
  }

  const hex = `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  const glowRgba = `rgba(${r}, ${g}, ${b}, 0.42)`;

  let bandLabel = 'Balanced Purple';
  if (charge <= -50) bandLabel = 'Strong Red · Localist';
  else if (charge <= -18) bandLabel = 'Red-Leaning Purple';
  else if (charge >= 50) bandLabel = 'Strong Blue · Empirical';
  else if (charge >= 18) bandLabel = 'Blue-Leaning Purple';

  let policyEmpathyLabel = 'Policy–Empathy Equilibrium';
  if (empathy <= 35) policyEmpathyLabel = 'Policy & Structural Rules Lead';
  else if (empathy >= 65) policyEmpathyLabel = 'Human Empathy & Impact Lead';

  return {
    hex,
    rgb: { r, g, b },
    glowRgba,
    bandLabel,
    policyEmpathyLabel,
  };
}

/**
 * Deterministic tension / openness-to-evidence score (0..100).
 * Consensus Core (< 45): settled, trade-off-grounded positions.
 * Deliberative Frontier (>= 45): high-tension, extreme-polarity, or open-to-evidence items.
 */
export function computeQuestionTension(response: QuestionResponse): number {
  const absStance = Math.abs(clamp(response.stanceScore, -100, 100));
  const empDivergence = Math.abs(clamp(response.empathyWeight, 0, 100) - 50);
  const noteLen = response.falsifiabilityNote.trim().length;
  const hasTradeOff = response.acceptedTradeOff.trim().length > 0;

  let tension = 28; // baseline

  // High polarity creates friction with opposing baselines
  if (absStance >= 75) tension += 28;
  else if (absStance >= 50) tension += 16;
  // Mid-range zone (15..45) with accepted trade-off is settled civic ground
  else if (absStance >= 15 && absStance <= 45 && hasTradeOff) tension -= 10;
  // Exact center with weak grounding stays open for deliberation
  else if (absStance < 15 && !hasTradeOff) tension += 18;

  // Policy vs. Empathy imbalance indicates unresolved framing tension
  tension += empDivergence * 0.35;

  // Explicit falsifiability openness signals frontier readiness for debate
  if (noteLen >= 30) tension += 12;
  else if (noteLen === 0) tension += 8;

  // Deliberated trade-off grounds a response toward the Core
  if (hasTradeOff) tension -= 12;

  // Consulting the Research Gauge improves calibration and lowers blind friction slightly
  if (response.usedResearchGauge) tension -= 6;

  return Math.round(clamp(tension, 0, 100));
}

export function classifyCoreAndFrontier(responses: readonly QuestionResponse[]): {
  consensusCoreIds: string[];
  frontierIds: string[];
} {
  const consensusCoreIds: string[] = [];
  const frontierIds: string[] = [];

  for (const response of responses) {
    if (computeQuestionTension(response) < 45) {
      consensusCoreIds.push(response.questionId);
    } else {
      frontierIds.push(response.questionId);
    }
  }

  return {
    consensusCoreIds: consensusCoreIds.sort(),
    frontierIds: frontierIds.sort(),
  };
}

export function getNextVersion(
  existingSnapshots: readonly TreeRingSnapshot[],
  bumpMajor = false
): string {
  if (existingSnapshots.length === 0) return 'v1.0';
  let maxMajor = 1;
  let maxMinor = 0;

  for (const snap of existingSnapshots) {
    const match = /^v?(\d+)\.(\d+)$/.exec(snap.version.trim());
    if (match) {
      const maj = Number(match[1]);
      const min = Number(match[2]);
      if (maj > maxMajor || (maj === maxMajor && min > maxMinor)) {
        maxMajor = maj;
        maxMinor = min;
      }
    }
  }

  return bumpMajor ? `v${maxMajor + 1}.0` : `v${maxMajor}.${maxMinor + 1}`;
}

/**
 * Creates a strictly typed, deeply frozen immutable TreeRingSnapshot.
 * Edits never mutate prior rings; every commit appends a new ring.
 */
export function buildImmutableTreeRingSnapshot(
  responses: readonly QuestionResponse[],
  existingSnapshots: readonly TreeRingSnapshot[],
  bumpMajor = false,
  timestampOverride?: string
): TreeRingSnapshot {
  const clonedResponses = [...responses]
    .sort((a, b) => a.questionId.localeCompare(b.questionId))
    .map(deepFreezeResponse);
  Object.freeze(clonedResponses);

  const { consensusCoreIds, frontierIds } = classifyCoreAndFrontier(clonedResponses);

  const snapshot: TreeRingSnapshot = {
    timestamp: timestampOverride ?? new Date().toISOString(),
    version: getNextVersion(existingSnapshots, bumpMajor),
    redBlueCharge: computeRedBlueCharge(clonedResponses),
    purpleBalance: computePurpleBalance(clonedResponses),
    consensusCoreIds: [...consensusCoreIds],
    frontierIds: [...frontierIds],
    responses: clonedResponses,
  };

  Object.freeze(snapshot.consensusCoreIds);
  Object.freeze(snapshot.frontierIds);
  return Object.freeze(snapshot);
}

/**
 * Deterministic 32-bit FNV-1a integrity fingerprint over canonical snapshot JSON.
 * Computed externally so TreeRingSnapshot preserves the exact user interface.
 */
export function computeSnapshotFingerprint(snapshot: TreeRingSnapshot): string {
  const canonical = JSON.stringify({
    version: snapshot.version,
    timestamp: snapshot.timestamp,
    redBlueCharge: snapshot.redBlueCharge,
    purpleBalance: snapshot.purpleBalance,
    consensusCoreIds: [...snapshot.consensusCoreIds].sort(),
    frontierIds: [...snapshot.frontierIds].sort(),
    responses: [...snapshot.responses].sort((a, b) => a.questionId.localeCompare(b.questionId)),
  });

  let hash = 0x811c9dc5;
  for (let i = 0; i < canonical.length; i += 1) {
    hash ^= canonical.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `tdpp-${(hash >>> 0).toString(16).padStart(8, '0')}`;
}

export function computePillarSummaries(
  questions: readonly Question[],
  responses: readonly QuestionResponse[]
): PillarSummary[] {
  const responseMap = new Map(responses.map((r) => [r.questionId, r]));
  const { consensusCoreIds } = classifyCoreAndFrontier(responses);
  const coreSet = new Set(consensusCoreIds);

  return PILLAR_ORDER.map((pillar) => {
    const pillarQuestions = questions.filter((q) => q.pillar === pillar);
    const answered = pillarQuestions
      .map((q) => responseMap.get(q.id))
      .filter((r): r is QuestionResponse => Boolean(r));

    const coreCount = answered.filter((r) => coreSet.has(r.questionId)).length;
    const researchUsedCount = answered.filter((r) => r.usedResearchGauge).length;

    return {
      pillar,
      totalQuestions: pillarQuestions.length,
      answeredCount: answered.length,
      avgStance: computeRedBlueCharge(answered),
      avgEmpathy: computePurpleBalance(answered),
      researchUsedCount,
      coreCount,
      frontierCount: answered.length - coreCount,
    };
  });
}

function classifyEvolutionTag(
  stanceDelta: number,
  tradeOffChanged: boolean,
  falsifiabilityUpdated: boolean,
  usedResearchAfter: boolean
): EvolutionTag {
  const movedSignificantly = Math.abs(stanceDelta) >= 20;
  if (movedSignificantly) {
    if (usedResearchAfter && (falsifiabilityUpdated || tradeOffChanged)) {
      return 'evidence-grounded';
    }
    return 'unexplained-shift';
  }
  if (usedResearchAfter || falsifiabilityUpdated || tradeOffChanged) {
    return 'evidence-grounded';
  }
  return 'deliberated-update';
}

export function diffSnapshots(older: TreeRingSnapshot, newer: TreeRingSnapshot): SnapshotDiff {
  const oldMap = new Map(older.responses.map((r) => [r.questionId, r]));
  const newMap = new Map(newer.responses.map((r) => [r.questionId, r]));
  const oldCore = new Set(older.consensusCoreIds);
  const newCore = new Set(newer.consensusCoreIds);
  const oldFrontier = new Set(older.frontierIds);
  const newFrontier = new Set(newer.frontierIds);

  const promotedToCore: string[] = [];
  const movedToFrontier: string[] = [];
  const addedIds: string[] = [];
  const shifts: QuestionShift[] = [];

  for (const [qId, after] of newMap.entries()) {
    const before = oldMap.get(qId);
    if (!before) {
      addedIds.push(qId);
      continue;
    }

    if (oldFrontier.has(qId) && newCore.has(qId)) promotedToCore.push(qId);
    if (oldCore.has(qId) && newFrontier.has(qId)) movedToFrontier.push(qId);

    const stanceDelta = round1(after.stanceScore - before.stanceScore);
    const empathyDelta = round1(after.empathyWeight - before.empathyWeight);
    const tradeOffChanged = before.acceptedTradeOff !== after.acceptedTradeOff;
    const falsifiabilityUpdated =
      before.falsifiabilityNote.trim() !== after.falsifiabilityNote.trim();

    if (
      stanceDelta !== 0 ||
      empathyDelta !== 0 ||
      tradeOffChanged ||
      falsifiabilityUpdated ||
      before.usedResearchGauge !== after.usedResearchGauge
    ) {
      shifts.push({
        questionId: qId,
        stanceBefore: before.stanceScore,
        stanceAfter: after.stanceScore,
        stanceDelta,
        empathyBefore: before.empathyWeight,
        empathyAfter: after.empathyWeight,
        empathyDelta,
        tradeOffChanged,
        falsifiabilityUpdated,
        usedResearchAfter: after.usedResearchGauge,
        evolutionTag: classifyEvolutionTag(
          stanceDelta,
          tradeOffChanged,
          falsifiabilityUpdated,
          after.usedResearchGauge
        ),
      });
    }
  }

  return {
    olderVersion: older.version,
    newerVersion: newer.version,
    chargeDelta: round1(newer.redBlueCharge - older.redBlueCharge),
    purpleDelta: round1(newer.purpleBalance - older.purpleBalance),
    promotedToCore: promotedToCore.sort(),
    movedToFrontier: movedToFrontier.sort(),
    addedIds: addedIds.sort(),
    shifts: shifts.sort((a, b) => Math.abs(b.stanceDelta) - Math.abs(a.stanceDelta)),
  };
}

export function compareSnapshots(
  local: TreeRingSnapshot,
  peer: TreeRingSnapshot,
  agreementThreshold = 35
): BridgeComparison {
  const peerMap = new Map(peer.responses.map((r) => [r.questionId, r]));
  const sharedCore: BridgeAgreement[] = [];
  const deliberativeFrontier: BridgeAgreement[] = [];

  for (const localResponse of local.responses) {
    const peerResponse = peerMap.get(localResponse.questionId);
    if (!peerResponse) continue;
    const stanceGap = round1(Math.abs(localResponse.stanceScore - peerResponse.stanceScore));
    const entry: BridgeAgreement = {
      questionId: localResponse.questionId,
      localResponse,
      peerResponse,
      stanceGap,
    };
    if (stanceGap <= agreementThreshold) sharedCore.push(entry);
    else deliberativeFrontier.push(entry);
  }

  sharedCore.sort((a, b) => a.stanceGap - b.stanceGap);
  deliberativeFrontier.sort((a, b) => b.stanceGap - a.stanceGap);

  return {
    localVersion: local.version,
    peerVersion: peer.version,
    chargeGap: round1(peer.redBlueCharge - local.redBlueCharge),
    purpleGap: round1(peer.purpleBalance - local.purpleBalance),
    overlapCount: sharedCore.length + deliberativeFrontier.length,
    sharedCore,
    deliberativeFrontier,
  };
}

function isStringArray(val: unknown): val is string[] {
  return Array.isArray(val) && val.every((item) => typeof item === 'string');
}

function isQuestionResponse(val: unknown): val is QuestionResponse {
  if (!val || typeof val !== 'object') return false;
  const r = val as Record<string, unknown>;
  return (
    typeof r.questionId === 'string' &&
    r.questionId.trim().length > 0 &&
    typeof r.stanceScore === 'number' &&
    Number.isFinite(r.stanceScore) &&
    r.stanceScore >= -100 &&
    r.stanceScore <= 100 &&
    typeof r.empathyWeight === 'number' &&
    Number.isFinite(r.empathyWeight) &&
    r.empathyWeight >= 0 &&
    r.empathyWeight <= 100 &&
    typeof r.acceptedTradeOff === 'string' &&
    typeof r.falsifiabilityNote === 'string' &&
    typeof r.usedResearchGauge === 'boolean'
  );
}

/**
 * Strict runtime type guard validating imported JSON conforms to TreeRingSnapshot.
 */
export function validateTreeRingSnapshot(input: unknown): input is TreeRingSnapshot {
  if (!input || typeof input !== 'object') return false;
  const obj = input as Record<string, unknown>;
  return (
    typeof obj.timestamp === 'string' &&
    !Number.isNaN(Date.parse(obj.timestamp)) &&
    typeof obj.version === 'string' &&
    obj.version.trim().length > 0 &&
    typeof obj.redBlueCharge === 'number' &&
    Number.isFinite(obj.redBlueCharge) &&
    obj.redBlueCharge >= -100 &&
    obj.redBlueCharge <= 100 &&
    typeof obj.purpleBalance === 'number' &&
    Number.isFinite(obj.purpleBalance) &&
    obj.purpleBalance >= 0 &&
    obj.purpleBalance <= 100 &&
    isStringArray(obj.consensusCoreIds) &&
    isStringArray(obj.frontierIds) &&
    Array.isArray(obj.responses) &&
    obj.responses.every(isQuestionResponse)
  );
}
