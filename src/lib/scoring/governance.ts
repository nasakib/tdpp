import type {
  ColdStartAggregate,
  ColdStartCohortRecord,
  Question,
  TreeRingSnapshot,
} from '@/types/deliberation';

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

/**
 * Scores a snapshot's deliberative effort weight (0.15..1.0) to dampen
 * low-effort sybil/brigading bursts while preserving full weight for good-faith
 * citizens who pick trade-offs, write falsifiability triggers, or check Research Gauges.
 */
export function computeDeliberativeEffortWeight(snapshot: TreeRingSnapshot): number {
  if (snapshot.responses.length === 0) return 0.15;
  const total = snapshot.responses.length;
  const tradeOffRate =
    snapshot.responses.filter((r) => r.acceptedTradeOff.trim().length > 0).length / total;
  const falsifiabilityRate =
    snapshot.responses.filter((r) => r.falsifiabilityNote.trim().length >= 16).length / total;
  const researchRate = snapshot.responses.filter((r) => r.usedResearchGauge).length / total;
  const breadthFactor = Math.min(1, total / 6);

  const score =
    0.15 +
    0.85 *
      breadthFactor *
      (0.35 * tradeOffRate + 0.4 * falsifiabilityRate + 0.25 * researchRate);

  return Math.round(Math.min(1, Math.max(0.15, score)) * 1000) / 1000;
}

export interface ColdStartOptions {
  quorumTarget?: number;
  priorWeight?: number;
  neutralChargePrior?: number;
  neutralPurplePrior?: number;
}

/**
 * Pure Cold-Start & Anti-Gaming aggregation module:
 * - Applies Bayesian shrinkage toward neutral priors (0 charge / 50 purple) so tiny
 *   early communities are not distorted by small-sample noise.
 * - Effort-weights snapshots to dampen coordinated low-effort brigading bursts.
 */
export function computeColdStartAggregate(
  records: readonly ColdStartCohortRecord[],
  options: ColdStartOptions = {}
): ColdStartAggregate {
  const quorumTarget = options.quorumTarget ?? 25;
  const priorWeight = options.priorWeight ?? 10;
  const neutralChargePrior = options.neutralChargePrior ?? 0;
  const neutralPurplePrior = options.neutralPurplePrior ?? 50;

  const rawCount = records.length;
  if (rawCount === 0) {
    return {
      rawCount: 0,
      effectiveSampleSize: 0,
      quorumTarget,
      quorumProgressPct: 0,
      quorumMet: false,
      rawRedBlueCharge: 0,
      shrunkRedBlueCharge: neutralChargePrior,
      rawPurpleBalance: 50,
      shrunkPurpleBalance: neutralPurplePrior,
      lowEffortCount: 0,
      brigadeRiskLevel: 'low',
      consensusStability: 100,
    };
  }

  let rawChargeSum = 0;
  let rawPurpleSum = 0;
  let weightSum = 0;
  let weightedChargeSum = 0;
  let weightedPurpleSum = 0;
  let lowEffortCount = 0;

  for (const record of records) {
    const snap = record.snapshot;
    const weight = computeDeliberativeEffortWeight(snap);
    if (weight < 0.35) lowEffortCount += 1;

    rawChargeSum += snap.redBlueCharge;
    rawPurpleSum += snap.purpleBalance;
    weightSum += weight;
    weightedChargeSum += snap.redBlueCharge * weight;
    weightedPurpleSum += snap.purpleBalance * weight;
  }

  const rawRedBlueCharge = round1(rawChargeSum / rawCount);
  const rawPurpleBalance = round1(rawPurpleSum / rawCount);

  const shrunkRedBlueCharge = round1(
    (weightedChargeSum + priorWeight * neutralChargePrior) / (weightSum + priorWeight)
  );
  const shrunkPurpleBalance = round1(
    (weightedPurpleSum + priorWeight * neutralPurplePrior) / (weightSum + priorWeight)
  );

  const lowEffortRatio = lowEffortCount / rawCount;
  const brigadeRiskLevel: 'low' | 'elevated' | 'high' =
    lowEffortRatio >= 0.45 ? 'high' : lowEffortRatio >= 0.2 ? 'elevated' : 'low';

  const distortionGap = Math.abs(rawRedBlueCharge - shrunkRedBlueCharge);
  const consensusStability = Math.round(Math.max(0, Math.min(100, 100 - distortionGap * 1.4)));
  const effectiveSampleSize = round1(weightSum);
  const quorumProgressPct = Math.round(Math.min(100, (effectiveSampleSize / quorumTarget) * 100));

  return {
    rawCount,
    effectiveSampleSize,
    quorumTarget,
    quorumProgressPct,
    quorumMet: effectiveSampleSize >= quorumTarget,
    rawRedBlueCharge,
    shrunkRedBlueCharge,
    rawPurpleBalance,
    shrunkPurpleBalance,
    lowEffortCount,
    brigadeRiskLevel,
    consensusStability,
  };
}

/**
 * Generates a strictly neutral, shareable Nextdoor / local deliberative forum summary
 * grounded in a citizen's latest TreeRingSnapshot.
 */
export function generateNeighborhoodSummaryText(
  snapshot: TreeRingSnapshot,
  questions: readonly Question[],
  neighborhoodLabel = 'Local Civic Forum'
): string {
  const qMap = new Map(questions.map((q) => [q.id, q]));
  const chargeSign = snapshot.redBlueCharge > 0 ? '+' : '';
  const coreLines = snapshot.consensusCoreIds
    .slice(0, 3)
    .map((id) => qMap.get(id)?.title ?? id)
    .map((title) => `  • ${title}`);
  const frontierLines = snapshot.frontierIds
    .slice(0, 3)
    .map((id) => {
      const resp = snapshot.responses.find((r) => r.questionId === id);
      const title = qMap.get(id)?.title ?? id;
      const note = resp?.falsifiabilityNote.trim()
        ? ` (open to evidence: "${resp.falsifiabilityNote.trim().slice(0, 80)}")`
        : '';
      return `  • ${title}${note}`;
    });

  return [
    `[${neighborhoodLabel} — tDPP Deliberative Snapshot ${snapshot.version}]`,
    `Not a party label — a snapshot of trade-offs & openness to evidence.`,
    `Red/Blue Battery: ${chargeSign}${snapshot.redBlueCharge} | Purple Spectrum (Policy↔Empathy): ${snapshot.purpleBalance}/100`,
    '',
    `Consensus Core (${snapshot.consensusCoreIds.length} settled baseline${snapshot.consensusCoreIds.length === 1 ? '' : 's'}):`,
    ...(coreLines.length > 0 ? coreLines : ['  • Still building baseline issues']),
    '',
    `Deliberative Frontier (${snapshot.frontierIds.length} open for neighbor discussion):`,
    ...(frontierLines.length > 0 ? frontierLines : ['  • No open frontier topics yet']),
    '',
    'If you live nearby, bring one trade-off you accept and one piece of evidence that would change your mind.',
  ].join('\n');
}
