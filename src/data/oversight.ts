import type { ResearchOversightAudit } from '@/types/deliberation';

/**
 * Adversarial Twin-Lead Research Oversight Ledger.
 * Each prompt and Research Gauge is jointly signed off by opposing reviewers
 * (Lead A: decentralized/traditional frame; Lead B: centralized/empirical frame)
 * before publication to surface framing bias early.
 */
export const OVERSIGHT_AUDITS: readonly ResearchOversightAudit[] = Object.freeze([
  {
    questionId: 'plur-01',
    redLeadId: 'review-red-04',
    blueLeadId: 'review-blue-02',
    framingChecks: { neutralPrompt: true, balancedSteelmen: true, explicitTradeOffs: true, empiricalSourcesChecked: true },
    auditNote: 'Verified neither pole frames local autonomy as bigotry nor universal floors as tyranny.',
    revision: 'r1.2',
    verifiedAt: '2026-12-18',
  },
  {
    questionId: 'plur-02',
    redLeadId: 'review-red-01',
    blueLeadId: 'review-blue-05',
    framingChecks: { neutralPrompt: true, balancedSteelmen: true, explicitTradeOffs: true, empiricalSourcesChecked: true },
    auditNote: 'Added federal-vs-municipal fiscal mismatch context requested by both reviewers.',
    revision: 'r1.1',
    verifiedAt: '2026-12-18',
  },
  {
    questionId: 'plur-03',
    redLeadId: 'review-red-04',
    blueLeadId: 'review-blue-03',
    framingChecks: { neutralPrompt: true, balancedSteelmen: true, explicitTradeOffs: true, empiricalSourcesChecked: true },
    auditNote: 'Balanced generational continuity against equal belonging for newer communities.',
    revision: 'r1.0',
    verifiedAt: '2026-12-17',
  },
  {
    questionId: 'opp-01',
    redLeadId: 'review-red-02',
    blueLeadId: 'review-blue-01',
    framingChecks: { neutralPrompt: true, balancedSteelmen: true, explicitTradeOffs: true, empiricalSourcesChecked: true },
    auditNote: 'Included Community Notes empirical signal alongside crisis-event limits.',
    revision: 'r1.3',
    verifiedAt: '2026-12-19',
  },
  {
    questionId: 'opp-02',
    redLeadId: 'review-red-03',
    blueLeadId: 'review-blue-04',
    framingChecks: { neutralPrompt: true, balancedSteelmen: true, explicitTradeOffs: true, empiricalSourcesChecked: true },
    auditNote: 'Checked that "gridlock" and "volatility" carry equal analytical weight.',
    revision: 'r1.0',
    verifiedAt: '2026-12-17',
  },
  {
    questionId: 'opp-03',
    redLeadId: 'review-red-02',
    blueLeadId: 'review-blue-02',
    framingChecks: { neutralPrompt: true, balancedSteelmen: true, explicitTradeOffs: true, empiricalSourcesChecked: true },
    auditNote: 'Clarified district constituency accountability vs. coalition negotiation trade-offs.',
    revision: 'r1.1',
    verifiedAt: '2026-12-18',
  },
  {
    questionId: 'mat-01',
    redLeadId: 'review-red-01',
    blueLeadId: 'review-blue-04',
    framingChecks: { neutralPrompt: true, balancedSteelmen: true, explicitTradeOffs: true, empiricalSourcesChecked: true },
    auditNote: 'Avoided loaded industrial-policy slogans; grounded in local convergence evidence.',
    revision: 'r1.2',
    verifiedAt: '2026-12-19',
  },
  {
    questionId: 'mat-02',
    redLeadId: 'review-red-03',
    blueLeadId: 'review-blue-01',
    framingChecks: { neutralPrompt: true, balancedSteelmen: true, explicitTradeOffs: true, empiricalSourcesChecked: true },
    auditNote: 'Paired supply elasticity findings with municipal infrastructure financing lags.',
    revision: 'r1.1',
    verifiedAt: '2026-12-18',
  },
  {
    questionId: 'mat-03',
    redLeadId: 'review-red-04',
    blueLeadId: 'review-blue-05',
    framingChecks: { neutralPrompt: true, balancedSteelmen: true, explicitTradeOffs: true, empiricalSourcesChecked: true },
    auditNote: 'Reflected both administrative simplicity of cash floors and relational social capital.',
    revision: 'r1.0',
    verifiedAt: '2026-12-17',
  },
  {
    questionId: 'arch-01',
    redLeadId: 'review-red-05',
    blueLeadId: 'review-blue-03',
    framingChecks: { neutralPrompt: true, balancedSteelmen: true, explicitTradeOffs: true, empiricalSourcesChecked: true },
    auditNote: 'Verified unit-cost vs. tail-risk outage resilience trade-off uses neutral metrics.',
    revision: 'r1.2',
    verifiedAt: '2026-12-20',
  },
  {
    questionId: 'arch-02',
    redLeadId: 'review-red-02',
    blueLeadId: 'review-blue-04',
    framingChecks: { neutralPrompt: true, balancedSteelmen: true, explicitTradeOffs: true, empiricalSourcesChecked: true },
    auditNote: 'Balanced patronage reduction against opaque algorithmic error harms.',
    revision: 'r1.1',
    verifiedAt: '2026-12-20',
  },
  {
    questionId: 'arch-03',
    redLeadId: 'review-red-05',
    blueLeadId: 'review-blue-01',
    framingChecks: { neutralPrompt: true, balancedSteelmen: true, explicitTradeOffs: true, empiricalSourcesChecked: true },
    auditNote: 'Evaluated sybil resistance, whistleblower safety, and ZK usability limits equally.',
    revision: 'r1.2',
    verifiedAt: '2026-12-20',
  },
]);

export const OVERSIGHT_MAP: Record<string, ResearchOversightAudit> = Object.fromEntries(
  OVERSIGHT_AUDITS.map((a) => [a.questionId, a])
);
