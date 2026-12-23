import { describe, expect, it } from 'vitest';
import {
  buildImmutableTreeRingSnapshot,
  classifyCoreAndFrontier,
  compareSnapshots,
  computeBatteryVoltage,
  computeChromaticSignal,
  computePurpleBalance,
  computeRedBlueCharge,
  computeSnapshotFingerprint,
  diffSnapshots,
  getNextVersion,
  validateTreeRingSnapshot,
} from '@/lib/scoring/deliberation';
import {
  computeColdStartAggregate,
  computeDeliberativeEffortWeight,
  generateNeighborhoodSummaryText,
} from '@/lib/scoring/governance';
import { INAUGURAL_QUESTIONS } from '@/data/questions';
import { buildSimulatedBrigadeBurst, SAMPLE_LOCAL_COHORT } from '@/data/archetypes';
import type { QuestionResponse } from '@/types/deliberation';

const sampleSettled: QuestionResponse = {
  questionId: 'plur-01',
  stanceScore: -25,
  empathyWeight: 52,
  acceptedTradeOff: 'Accept slower compromise.',
  falsifiabilityNote: 'Short note',
  usedResearchGauge: true,
};

const sampleFrontier: QuestionResponse = {
  questionId: 'opp-01',
  stanceScore: 88,
  empathyWeight: 18,
  acceptedTradeOff: '',
  falsifiabilityNote: 'If independent longitudinal audits demonstrate lower public trust over 4 years.',
  usedResearchGauge: false,
};

describe('Red/Blue Battery & Purple Spectrum scoring', () => {
  it('returns strictly neutral defaults for empty responses', () => {
    expect(computeRedBlueCharge([])).toBe(0);
    expect(computePurpleBalance([])).toBe(50);
    expect(computeBatteryVoltage([])).toBe(0);
  });

  it('computes mean charge, purple balance, and battery voltage accurately', () => {
    const responses: QuestionResponse[] = [
      { ...sampleSettled, questionId: 'q1', stanceScore: -40, empathyWeight: 60 },
      { ...sampleSettled, questionId: 'q2', stanceScore: 20, empathyWeight: 40 },
    ];
    expect(computeRedBlueCharge(responses)).toBe(-10);
    expect(computePurpleBalance(responses)).toBe(50);
    expect(computeBatteryVoltage(responses)).toBe(30);
  });

  it('produces valid hex chromatic signal across red, purple, and blue', () => {
    const red = computeChromaticSignal(-85, 50);
    const purple = computeChromaticSignal(0, 50);
    const blue = computeChromaticSignal(85, 50);
    expect(red.hex).toMatch(/^#[0-9a-f]{6}$/);
    expect(purple.hex).toMatch(/^#[0-9a-f]{6}$/);
    expect(blue.hex).toMatch(/^#[0-9a-f]{6}$/);
    expect(red.bandLabel).toContain('Red');
    expect(purple.bandLabel).toContain('Purple');
    expect(blue.bandLabel).toContain('Blue');
  });
});

describe('Consensus Core vs. Deliberative Frontier & immutability', () => {
  it('separates settled baseline responses from high-tension frontier items', () => {
    const { consensusCoreIds, frontierIds } = classifyCoreAndFrontier([
      sampleSettled,
      sampleFrontier,
    ]);
    expect(consensusCoreIds).toContain('plur-01');
    expect(frontierIds).toContain('opp-01');
  });

  it('builds deeply frozen immutable snapshots with monotonic semver', () => {
    const v1 = buildImmutableTreeRingSnapshot([sampleSettled, sampleFrontier], []);
    expect(v1.version).toBe('v1.0');
    expect(Object.isFrozen(v1)).toBe(true);
    expect(Object.isFrozen(v1.responses)).toBe(true);
    expect(Object.isFrozen(v1.consensusCoreIds)).toBe(true);
    expect(Object.isFrozen(v1.responses[0])).toBe(true);

    expect(getNextVersion([v1], false)).toBe('v1.1');
    expect(getNextVersion([v1], true)).toBe('v2.0');

    const fp1 = computeSnapshotFingerprint(v1);
    const fp2 = computeSnapshotFingerprint(v1);
    expect(fp1).toBe(fp2);
    expect(fp1).toMatch(/^tdpp-[0-9a-f]{8}$/);
  });

  it('flags unexplained large shifts vs. evidence-grounded revisions in diff audit', () => {
    const older = buildImmutableTreeRingSnapshot(
      [
        { ...sampleSettled, questionId: 'plur-01', stanceScore: -30, usedResearchGauge: false },
        { ...sampleSettled, questionId: 'mat-01', stanceScore: 20, usedResearchGauge: false },
      ],
      [],
      false,
      '2026-10-01T00:00:00.000Z'
    );
    const newer = buildImmutableTreeRingSnapshot(
      [
        {
          ...sampleSettled,
          questionId: 'plur-01',
          stanceScore: 10,
          falsifiabilityNote: 'Updated after reading regional federalism disparity studies.',
          usedResearchGauge: true,
        },
        {
          ...sampleSettled,
          questionId: 'mat-01',
          stanceScore: -35,
          usedResearchGauge: false,
        },
      ],
      [older],
      false,
      '2026-12-01T00:00:00.000Z'
    );

    const diff = diffSnapshots(older, newer);
    const plurShift = diff.shifts.find((s) => s.questionId === 'plur-01');
    const matShift = diff.shifts.find((s) => s.questionId === 'mat-01');
    expect(plurShift?.evolutionTag).toBe('evidence-grounded');
    expect(matShift?.evolutionTag).toBe('unexplained-shift');
  });
});

describe('Bridge comparison, validation, and governance modules', () => {
  it('classifies peer overlap into Shared Consensus Core and Deliberative Frontier', () => {
    const local = buildImmutableTreeRingSnapshot(
      [
        { ...sampleSettled, questionId: 'plur-01', stanceScore: -10 },
        { ...sampleSettled, questionId: 'mat-02', stanceScore: -40 },
      ],
      []
    );
    const peer = buildImmutableTreeRingSnapshot(
      [
        { ...sampleSettled, questionId: 'plur-01', stanceScore: 10 },
        { ...sampleSettled, questionId: 'mat-02', stanceScore: 60 },
      ],
      []
    );
    const report = compareSnapshots(local, peer);
    expect(report.sharedCore.map((x) => x.questionId)).toEqual(['plur-01']);
    expect(report.deliberativeFrontier.map((x) => x.questionId)).toEqual(['mat-02']);
  });

  it('validates imported JSON strictly against TreeRingSnapshot schema', () => {
    const valid = buildImmutableTreeRingSnapshot([sampleSettled], []);
    expect(validateTreeRingSnapshot(valid)).toBe(true);
    expect(validateTreeRingSnapshot({ version: 'v1.0' })).toBe(false);
    expect(validateTreeRingSnapshot({ ...valid, redBlueCharge: 150 })).toBe(false);
    expect(
      validateTreeRingSnapshot({
        ...valid,
        responses: [{ ...sampleSettled, empathyWeight: -5 }],
      })
    ).toBe(false);
  });

  it('dampens low-effort brigading bursts via Bayesian shrinkage & effort weighting', () => {
    const baseline = computeColdStartAggregate(SAMPLE_LOCAL_COHORT);
    const brigade = buildSimulatedBrigadeBurst(14, 1);
    const attacked = computeColdStartAggregate([...SAMPLE_LOCAL_COHORT, ...brigade]);

    expect(computeDeliberativeEffortWeight(brigade[0].snapshot)).toBeLessThan(0.25);
    expect(attacked.brigadeRiskLevel).toBe('high');
    // Raw mean swings far more violently than Bayesian shrunk + effort-weighted score
    const rawSwing = Math.abs(attacked.rawRedBlueCharge - baseline.rawRedBlueCharge);
    const shrunkSwing = Math.abs(attacked.shrunkRedBlueCharge - baseline.shrunkRedBlueCharge);
    expect(shrunkSwing).toBeLessThan(rawSwing);
  });

  it('formats a neutral neighborhood summary for Nextdoor / civic forums', () => {
    const snap = buildImmutableTreeRingSnapshot([sampleSettled, sampleFrontier], []);
    const text = generateNeighborhoodSummaryText(snap, INAUGURAL_QUESTIONS, 'Hoschton');
    expect(text).toContain('Hoschton');
    expect(text).toContain('Consensus Core');
    expect(text).toContain('Deliberative Frontier');
  });
});
