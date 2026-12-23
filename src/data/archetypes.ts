import type {
  ColdStartCohortRecord,
  QuestionResponse,
  TreeRingSnapshot,
} from '@/types/deliberation';
import { buildImmutableTreeRingSnapshot } from '@/lib/scoring/deliberation';

function makeResponses(
  specs: Array<[string, number, number, string, string, boolean]>
): QuestionResponse[] {
  return specs.map(
    ([questionId, stanceScore, empathyWeight, acceptedTradeOff, falsifiabilityNote, usedResearchGauge]) => ({
      questionId,
      stanceScore,
      empathyWeight,
      acceptedTradeOff,
      falsifiabilityNote,
      usedResearchGauge,
    })
  );
}

const V1_DEMO_RESPONSES = makeResponses([
  ['plur-01', -38, 62, 'Accept wider variation in local services and rights to preserve community self-rule.', 'If inter-state disparities in basic legal protection widen beyond 20% over 5 years.', true],
  ['plur-02', -22, 48, 'Accept administrative complexity to tie annual admission flows directly to local housing and infrastructure capacity.', 'If fast-growing cities absorb 3% annual population growth with flat median rents.', false],
  ['plur-03', -44, 58, 'Accept that some minority narratives receive less emphasis in order to anchor continuity across generations.', 'If longitudinal civic-trust surveys show layered plural curricula outperform traditional canons.', false],
  ['opp-01', -58, 34, 'Accept that offensive, misleading, or polarizing claims remain visible to avoid empowering central arbiters.', 'If transparent crowdsourced notes demonstrably fail to curb severe real-world fraud events.', true],
  ['opp-02', -18, 42, 'Accept extra legislative review cycles by pairing simpler passage rules with mandatory automatic sunset audits.', 'If mandatory sunset renewals routinely cause destructive disruptions to essential infrastructure.', true],
  ['opp-03', 32, 55, 'Accept slightly longer ballot tabulation and voter education to eliminate spoiler dynamics in races.', 'If ranked-choice pilots produce higher voter exhaustion rates above 15% over three cycles.', true],
  ['mat-01', 12, 46, 'Accept shared funding formulas and audits to guarantee core utility floors while leaving enterprise choices local.', 'If federal floor grants consistently yield lower ROI than local bond-funded projects.', true],
  ['mat-02', 52, 60, 'Accept rapid physical transformation and loss of local veto power to drive down median rents quickly.', 'If broad by-right infill fails to lower rent-to-income ratios after 6 years of completions.', true],
  ['mat-03', -16, 74, 'Accept parallel administration costs by pairing a simple universal floor with community-run navigation and support.', 'If administrative overhead exceeds 12% while unconditional cash alone matches outcomes.', false],
  ['arch-01', -32, 44, 'Accept interconnection governance complexity to pair neighborhood micro-grids with shared high-voltage reserves.', 'If regional HVDC backups cut storm outage hours by 90% at half the local storage cost.', true],
  ['arch-02', 26, 38, 'Accept ongoing audit and red-team overhead by combining transparent open-weight rules with guaranteed human appeal.', 'If audited open-weight systems still exhibit persistent subgroup error gaps above 5%.', true],
  ['arch-03', -8, 52, 'Accept cryptographic and onboarding friction to prove unique humanity locally without storing personal identities.', 'If ZK onboarding excludes more than 10% of non-technical or elderly residents.', true],
]);

const V1_1_DEMO_RESPONSES = makeResponses([
  ['plur-01', -18, 58, 'Accept slower compromise and legal friction to maintain a thin shared floor with local exemptions.', 'If local exemptions consistently block basic mobility for low-income families.', true],
  ['plur-02', -10, 56, 'Accept administrative complexity to tie annual admission flows directly to local housing and infrastructure capacity.', 'If capacity-indexed formulas fail to adjust rapidly enough during acute labor shortages.', true],
  ['plur-03', -20, 62, 'Accept ongoing curriculum debates so core constitutional rituals coexist with locally chosen cultural recognition.', 'If blended civic calendars lower cross-group participation in public holidays.', true],
  ['opp-01', -46, 40, 'Accept slower resolution and public appeals processes by pairing strict anti-fraud rules with open community notes.', 'If Community Notes latency exceeds 12 hours on viral medical/safety hoaxes.', true],
  ['opp-02', -8, 46, 'Accept extra legislative review cycles by pairing simpler passage rules with mandatory automatic sunset audits.', 'If sunset clocks trigger partisan brinkmanship over critical water/grid compacts.', true],
  ['opp-03', 38, 54, 'Accept slightly longer ballot tabulation and voter education to eliminate spoiler dynamics in races.', 'If ranked-choice pilots produce higher voter exhaustion rates above 15% over three cycles.', true],
  ['mat-01', 22, 52, 'Accept shared funding formulas and audits to guarantee core utility floors while leaving enterprise choices local.', 'If local innovation metrics decline following uniform broadband/grid co-investment.', true],
  ['mat-02', 44, 64, 'Accept visible neighborhood change in exchange for transparent density bonuses tied to local transit/school funding.', 'If impact fees stall affordable multifamily construction by more than 20%.', true],
  ['mat-03', 4, 72, 'Accept parallel administration costs by pairing a simple universal floor with community-run navigation and support.', 'If randomized trials show unconditional cash alone beats hybrid coaching across 3 years.', true],
  ['arch-01', -16, 50, 'Accept interconnection governance complexity to pair neighborhood micro-grids with shared high-voltage reserves.', 'If regional HVDC backups cut storm outage hours by 90% at half the local storage cost.', true],
  ['arch-02', 18, 44, 'Accept ongoing audit and red-team overhead by combining transparent open-weight rules with guaranteed human appeal.', 'If human appeal queues grow past 30 days even with AI-assisted triage.', true],
  ['arch-03', 6, 54, 'Accept cryptographic and onboarding friction to prove unique humanity locally without storing personal identities.', 'If ZK onboarding excludes more than 10% of non-technical or elderly residents.', true],
]);

export const DEMO_LEDGER: readonly TreeRingSnapshot[] = (() => {
  const v1 = buildImmutableTreeRingSnapshot(V1_DEMO_RESPONSES, [], false, '2026-10-14T18:30:00.000Z');
  const v1_1 = buildImmutableTreeRingSnapshot(V1_1_DEMO_RESPONSES, [v1], false, '2026-12-20T21:15:00.000Z');
  return Object.freeze([v1, v1_1]);
})();

export interface ArchetypePreset {
  id: string;
  name: string;
  description: string;
  snapshot: TreeRingSnapshot;
}

export const PEER_ARCHETYPES: readonly ArchetypePreset[] = Object.freeze([
  {
    id: 'localist-steward',
    name: 'Localist Steward',
    description: 'Decentralized autonomy, inherited traditions, community mutual aid, and islandable resilience.',
    snapshot: buildImmutableTreeRingSnapshot(
      makeResponses([
        ['plur-01', -68, 60, 'Accept wider variation in local services and rights to preserve community self-rule.', 'If local courts repeatedly fail to uphold basic due process rights.', true],
        ['plur-02', -52, 46, 'Accept slower labor-force growth and tighter humanitarian caps to ease short-term strain on housing and schools.', 'If local employers document persistent unmet critical-care staffing.', true],
        ['plur-03', -60, 56, 'Accept that some minority narratives receive less emphasis in order to anchor continuity across generations.', 'If civic-cohesion surveys rise faster in plural-ritual towns.', false],
        ['opp-01', -72, 30, 'Accept that offensive, misleading, or polarizing claims remain visible to avoid empowering central arbiters.', 'If unregulated viral scams double elderly fraud losses locally.', true],
        ['opp-02', -55, 42, 'Accept frequent gridlock and delayed reform to prevent abrupt swings and protect dissenting minorities.', 'If veto delays block bipartisan bridge/grid repairs past 10 years.', true],
        ['opp-03', -30, 48, 'Accept weaker representation for niche viewpoints to keep direct single-district geographic accountability.', 'If open primaries measurably raise voter trust in district reps.', true],
        ['mat-01', -48, 38, 'Accept regional disparity in baseline infrastructure to avoid central misallocation and debt accumulation.', 'If pooled backbone fiber raises small-town GDP by >25%.', true],
        ['mat-02', -36, 52, 'Accept persistently higher housing prices for newcomers to preserve established streetscapes and low congestion.', 'If adult children cannot afford to live within 30 miles of parents.', true],
        ['mat-03', -44, 72, 'Accept uneven coverage across zip codes to preserve local accountability, relational trust, and low bureaucracy.', 'If rural food-insecurity rates stay elevated under local-only aid.', true],
        ['arch-01', -64, 48, 'Accept higher per-kilowatt hardware costs for local self-sufficiency and blackout isolation.', 'If local micro-grid maintenance triples household utility rates.', true],
        ['arch-02', -58, 62, 'Accept slower permitting and higher staffing expenses to keep every consequential ruling in human hands.', 'If transparent rule-based software eliminates favoritism without appeals lag.', true],
        ['arch-03', -42, 44, 'Accept higher risk of sockpuppet manipulation to ensure whistleblowers and dissenters face zero identity exposure.', 'If coordinated bot swarms derail two consecutive town-hall ballots.', true],
      ]),
      [],
      false,
      '2026-12-10T14:00:00.000Z'
    ),
  },
  {
    id: 'empirical-architect',
    name: 'Empirical Systems Architect',
    description: 'Uniform civic floors, high-density abundance, proportional coalitions, and audited protocols.',
    snapshot: buildImmutableTreeRingSnapshot(
      makeResponses([
        ['plur-01', 54, 42, 'Accept diminished local distinctiveness to guarantee equal baseline protections across every zip code.', 'If uniform mandates cause measurable drops in school participation.', true],
        ['plur-02', 48, 52, 'Accept near-term municipal adjustment costs to maximize long-run innovation, tax base growth, and humanitarian relief.', 'If regional housing vacancy falls under 2% with no federal transfer offset.', true],
        ['plur-03', 36, 58, 'Accept periodic discomfort and loss of familiarity so public symbols actively reflect evolving demographics.', 'If rapid symbolic change correlates with sharp decline in civic trust.', true],
        ['opp-01', 38, 46, 'Accept occasional over-enforcement and false positives to limit coordinated disinformation and targeted harm.', 'If audit logs show viewpoint bias skewing appeals outcomes.', true],
        ['opp-02', 46, 36, 'Accept greater policy volatility across elections so voters can clearly attribute outcomes to governing coalitions.', 'If rapid repeals drive infrastructure borrowing costs up >150 bps.', true],
        ['opp-03', 68, 48, 'Accept coalition-building delays after elections to ensure minority factions earn proportional legislative seats.', 'If PR parliaments suffer chronic minority veto instability.', true],
        ['mat-01', 62, 44, 'Accept higher taxes and central planning overhead to guarantee modern baseline capacity in every community.', 'If state-directed capital lags local utility co-op uptime metrics.', true],
        ['mat-02', 74, 54, 'Accept rapid physical transformation and loss of local veto power to drive down median rents quickly.', 'If preempted builds fail to deliver net-lower rents after 5 years.', true],
        ['mat-03', 64, 68, 'Accept higher baseline fiscal cost and reduced local targeting to eliminate stigma and administrative exclusion.', 'If universal transfers fail to lower ER utilization or child poverty.', true],
        ['arch-01', 56, 34, 'Accept vulnerability to regional transmission disruptions and siting fights to achieve the lowest unit energy cost.', 'If cascading blackouts exceed 24 hrs/year across two consecutive summers.', true],
        ['arch-02', 58, 30, 'Accept occasional opaque edge-case errors to eliminate backlogs, personal favoritism, and inconsistent processing.', 'If disparate-impact error gaps persist after open re-calibration.', true],
        ['arch-03', 42, 40, 'Accept reduced anonymity and social-pressure chilling effects to maximize accountability and deter bad-faith brigading.', 'If local dissenters stop reporting municipal waste under real-name rules.', true],
      ]),
      [],
      false,
      '2026-12-12T10:30:00.000Z'
    ),
  },
  {
    id: 'purple-synthesizer',
    name: 'Purple Synthesizer',
    description: 'High empathy–policy balance combining thin universal floors with local execution and ZK verification.',
    snapshot: buildImmutableTreeRingSnapshot(
      makeResponses([
        ['plur-01', -4, 58, 'Accept slower compromise and legal friction to maintain a thin shared floor with local exemptions.', 'If thin floors fail to protect basic voting or safety access.', true],
        ['plur-02', 2, 62, 'Accept administrative complexity to tie annual admission flows directly to local housing and infrastructure capacity.', 'If municipal capacity data lags real arrivals by more than 18 months.', true],
        ['plur-03', -2, 66, 'Accept ongoing curriculum debates so core constitutional rituals coexist with locally chosen cultural recognition.', 'If blended programs fail to reduce cross-group affective distance.', true],
        ['opp-01', -14, 48, 'Accept slower resolution and public appeals processes by pairing strict anti-fraud rules with open community notes.', 'If volunteer cross-partisan notes stagnate below 40% coverage.', true],
        ['opp-02', 4, 44, 'Accept extra legislative review cycles by pairing simpler passage rules with mandatory automatic sunset audits.', 'If sunset expirations create recurring emergency funding crises.', true],
        ['opp-03', 28, 52, 'Accept slightly longer ballot tabulation and voter education to eliminate spoiler dynamics in races.', 'If post-election ballot errors exceed 3% in independent audits.', true],
        ['mat-01', 12, 54, 'Accept shared funding formulas and audits to guarantee core utility floors while leaving enterprise choices local.', 'If formula grants reduce local municipal tax accountability.', true],
        ['mat-02', 24, 60, 'Accept visible neighborhood change in exchange for transparent density bonuses tied to local transit/school funding.', 'If transit funding promised in bonuses fails to materialize in 4 years.', true],
        ['mat-03', 8, 70, 'Accept parallel administration costs by pairing a simple universal floor with community-run navigation and support.', 'If dual overheads eat more than 15% of total aid dollars.', true],
        ['arch-01', -6, 52, 'Accept interconnection governance complexity to pair neighborhood micro-grids with shared high-voltage reserves.', 'If islanding hardware doubles interconnection approval wait times.', true],
        ['arch-02', 10, 48, 'Accept ongoing audit and red-team overhead by combining transparent open-weight rules with guaranteed human appeal.', 'If red-team findings cannot halt flawed deployments within 7 days.', true],
        ['arch-03', 0, 56, 'Accept cryptographic and onboarding friction to prove unique humanity locally without storing personal identities.', 'If proof-of-personhood tokens get bought or rented at measurable scale.', true],
      ]),
      [],
      false,
      '2026-12-15T19:45:00.000Z'
    ),
  },
]);

export const SAMPLE_LOCAL_COHORT: readonly ColdStartCohortRecord[] = Object.freeze([
  ...PEER_ARCHETYPES.map((p, idx) => ({
    id: `cohort-${idx + 1}`,
    label: p.name,
    snapshot: p.snapshot,
  })),
  {
    id: 'cohort-4',
    label: 'Hoschton Civic Member #4',
    snapshot: DEMO_LEDGER[0],
  },
  {
    id: 'cohort-5',
    label: 'Hoschton Civic Member #5',
    snapshot: DEMO_LEDGER[1],
  },
  {
    id: 'cohort-6',
    label: 'Neighbor Delegate #6',
    snapshot: buildImmutableTreeRingSnapshot(
      makeResponses([
        ['plur-01', -26, 66, 'Accept slower compromise and legal friction to maintain a thin shared floor with local exemptions.', 'If county funding disparities widen beyond 15%.', true],
        ['mat-01', 14, 58, 'Accept shared funding formulas and audits to guarantee core utility floors while leaving enterprise choices local.', 'If local utility co-ops outperform pooled grants.', true],
        ['mat-02', 18, 64, 'Accept visible neighborhood change in exchange for transparent density bonuses tied to local transit/school funding.', 'If school capacity lags approvals by >2 years.', false],
        ['arch-01', -20, 52, 'Accept interconnection governance complexity to pair neighborhood micro-grids with shared high-voltage reserves.', 'If peak-hour reliability drops under 99.9%.', true],
      ]),
      [],
      false,
      '2026-12-19T12:00:00.000Z'
    ),
  },
]);

/**
 * Generates simulated low-effort brigading snapshots (extreme +95 / -95 stance,
 * empty falsifiability notes, no research gauge usage) to demonstrate tDPP's
 * anti-gaming dampening inside the Cold-Start Simulator.
 */
export function buildSimulatedBrigadeBurst(count = 14, direction: -1 | 1 = 1): ColdStartCohortRecord[] {
  const polarity = direction * 96;
  return Array.from({ length: count }, (_, idx) => {
    const lowEffortResponses: QuestionResponse[] = [
      {
        questionId: 'plur-01',
        stanceScore: polarity,
        empathyWeight: 12,
        acceptedTradeOff: '',
        falsifiabilityNote: '',
        usedResearchGauge: false,
      },
      {
        questionId: 'opp-01',
        stanceScore: polarity,
        empathyWeight: 10,
        acceptedTradeOff: '',
        falsifiabilityNote: '',
        usedResearchGauge: false,
      },
      {
        questionId: 'mat-02',
        stanceScore: polarity,
        empathyWeight: 15,
        acceptedTradeOff: '',
        falsifiabilityNote: '',
        usedResearchGauge: false,
      },
    ];
    return {
      id: `brigade-${idx + 1}`,
      label: `Low-Effort Burst #${idx + 1}`,
      isSimulatedBrigade: true,
      snapshot: buildImmutableTreeRingSnapshot(
        lowEffortResponses,
        [],
        false,
        `2026-12-21T02:0${idx % 10}:00.000Z`
      ),
    };
  });
}
