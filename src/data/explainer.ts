import type { CivicExplainerEntry } from '@/types/deliberation';

/**
 * Educational AI Layer — Neutral civic explainer content attached to each prompt.
 * Designed to clarify policy mechanics, historical trade-offs, and vocabulary
 * without nudging citizens toward partisan conclusions.
 */
export const CIVIC_EXPLAINERS: readonly CivicExplainerEntry[] = Object.freeze([
  {
    questionId: 'plur-01',
    policyMechanics:
      'Federated governance divides authority into "floors" (non-negotiable universal rules enforced upward) and "ceilings" (areas where local jurisdictions retain discretion to experiment, opt out, or customize).',
    historicalTradeOffs:
      'Excessive centralization has repeatedly produced brittle policies insensitive to rural/urban realities, while unchecked localism has enabled entrenched exclusion and stark service inequality.',
    keyConcepts: [
      { term: 'Subsidiarity', definition: 'Handling public decisions at the smallest capable local unit before escalating upward.' },
      { term: 'Exit vs. Voice', definition: 'Whether dissatisfied residents relocate to another jurisdiction (exit) or reshape local rules (voice).' },
    ],
    selfCheckPrompts: [
      'Which single baseline right should never depend on zip code?',
      'Which local policy mistake would you tolerate in a neighboring town as the price of autonomy?',
    ],
  },
  {
    questionId: 'plur-02',
    policyMechanics:
      'Immigration policy operates along three dials: admission volume/skill mix, legal rights pathway, and fiscal sharing between national revenue agencies and receiving municipalities.',
    historicalTradeOffs:
      'Cities experiencing sudden arrivals without matching infrastructure transfers often see sharp political backlash even when national GDP rises steadily over a decade.',
    keyConcepts: [
      { term: 'Fiscal Externality', definition: 'When benefits accrue at one level of government while short-term service costs fall on another.' },
      { term: 'Social Trust Capital', definition: 'Willingness of neighbors who differ culturally to cooperate and invest in shared public goods.' },
    ],
    selfCheckPrompts: [
      'What observable housing or school metric would justify raising—or pausing—local intake?',
      'Does your view focus more on long-run national outcomes or near-term neighborhood readiness?',
    ],
  },
  {
    questionId: 'plur-03',
    policyMechanics:
      'Civic identity policies operate across school curricula, public holidays, monuments, and naturalization rituals—choosing how to link inherited traditions with contemporary pluralism.',
    historicalTradeOffs:
      'Forcing total assimilation suppresses living minority heritage and invites alienation; abandoning every common reference point makes cross-group solidarity harder during crises.',
    keyConcepts: [
      { term: 'Superordinate Identity', definition: 'A shared civic identity broad enough to encompass distinct cultural or religious subgroups.' },
      { term: 'Cultural Continuity', definition: 'Intergenerational habits and narratives that stabilize institutional trust over decades.' },
    ],
    selfCheckPrompts: [
      'Which shared civic ritual feels genuinely welcoming to both lifelong residents and newcomers?',
      'What distinguishes honoring heritage from excluding dissenting histories?',
    ],
  },
  {
    questionId: 'opp-01',
    policyMechanics:
      'Expression frameworks separate legality (state enforcement), reach/amplification (platform ranking), and counter-speech tooling (labels, provenance, community notes, right of reply).',
    historicalTradeOffs:
      'When centralized bodies gain authority to define misinformation, public disputes often shift from debating facts to fighting over who controls the referee.',
    keyConcepts: [
      { term: 'Error-Correction', definition: 'Treating heterodox criticism as a diagnostic safeguard against institutional groupthink.' },
      { term: 'Chilling Effect', definition: 'Self-censorship triggered when citizens fear unpredictable penalties for good-faith debate.' },
    ],
    selfCheckPrompts: [
      'Would you trust your sharpest political rival to wield the moderation rule you prefer?',
      'How should a platform distinguish honest error from coordinated bad-faith deception?',
    ],
  },
  {
    questionId: 'opp-02',
    policyMechanics:
      'Institutional decision rules tune friction: higher thresholds yield stability and consensus at the cost of speed; sunset clauses revisit temporary policies automatically.',
    historicalTradeOffs:
      'Constitutional supermajorities shield minorities from sudden swings, yet severe legislative paralysis can transfer real power to unaccountable executives and courts.',
    keyConcepts: [
      { term: 'Veto Players', definition: 'Actors or chambers whose formal agreement is required to alter the status quo.' },
      { term: 'Sunset Clause', definition: 'A built-in expiration date requiring deliberate reauthorization after measuring results.' },
    ],
    selfCheckPrompts: [
      'When is slowing down a decision more dangerous than making an imperfect fast one?',
      'What policy area deserves automatic sunset review every 5 years?',
    ],
  },
  {
    questionId: 'opp-03',
    policyMechanics:
      'Electoral math shapes incentives: plurality single-member voting favors broad dual coalitions; ranked-choice and proportional seats reward cross-faction appeal and multiparty bargaining.',
    historicalTradeOffs:
      'Multiparty legislatures broaden policy choice and dampen binary tribalism, but can give small kingmaker parties outsized leverage during coalition deadlock.',
    keyConcepts: [
      { term: 'Duverger’s Law', definition: 'The tendency of winner-take-all single-district races to converge toward two dominant parties.' },
      { term: 'Affective Polarization', definition: 'Rising personal distrust toward opposing voters independent of actual policy gaps.' },
    ],
    selfCheckPrompts: [
      'Do you value a single named local representative more than proportional ideological mirroring?',
      'How would coalition compromise look compared to pre-election party platforms?',
    ],
  },
  {
    questionId: 'mat-01',
    policyMechanics:
      'Hybrid resilience funds universal baseline networks (power, water, fiber, emergency transit) through pooled public finance while preserving competitive local choice over specialized enterprise.',
    historicalTradeOffs:
      'Pure market capital concentrates where returns already peak, hollowing out smaller towns; unmonitored public grants frequently become pork-barrel subsidies disconnected from output.',
    keyConcepts: [
      { term: 'Agglomeration', definition: 'The compounding productivity advantage enjoyed by already-large hubs that pulls talent away from smaller towns.' },
      { term: 'Outcome Audit', definition: 'Tying continued funding to measured human results rather than dollars spent.' },
    ],
    selfCheckPrompts: [
      'Which baseline utility should every rural and urban household expect at comparable reliability?',
      'What evidence would prove a local subsidy should be sunsetted?',
    ],
  },
  {
    questionId: 'mat-02',
    policyMechanics:
      'Housing affordability reacts to land-use rules, permitting timelines, construction costs, property taxation, and local capital funding for schools, water, and transit.',
    historicalTradeOffs:
      'Tight zoning preserves quiet streets and parking while rationing access; rapid preemption expands stock while straining legacy infrastructure and local trust unless revenues track growth.',
    keyConcepts: [
      { term: 'By-Right Permitting', definition: 'Approving projects automatically if they meet transparent pre-published rules without ad-hoc hearings.' },
      { term: 'Impact Fee', definition: 'Developer payment offsetting measurable marginal upgrades to local schools, sewers, and roads.' },
    ],
    selfCheckPrompts: [
      'Which matters more to you today: lower entry prices for young families or stable street density?',
      'What infrastructure commitment would make gentle infill acceptable on your own block?',
    ],
  },
  {
    questionId: 'mat-03',
    policyMechanics:
      'Transfer architectures weigh error types: Type I (excluding someone genuinely in need via paperwork) vs. Type II (paying someone who does not strictly need assistance).',
    historicalTradeOffs:
      'Means-tested programs shrink headline budgets while creating benefit cliffs and high overhead; universal designs cut friction and stigma while raising gross fiscal outlay.',
    keyConcepts: [
      { term: 'Benefit Cliff', definition: 'When earning slightly more triggers a sudden drop in support, leaving a household worse off.' },
      { term: 'Relational Welfare', definition: 'Support delivered via human mentorship and local community ties alongside financial aid.' },
    ],
    selfCheckPrompts: [
      'Which error troubles you more: a needy neighbor excluded or a non-needy household receiving aid?',
      'Where do local civic groups outperform public agencies?',
    ],
  },
  {
    questionId: 'arch-01',
    policyMechanics:
      'Modern grids balance two distinct goals: bulk economic dispatch (continental renewables/thermal/hydro) and islandable resilience (local batteries, solar, micro-grids, fuel backups).',
    historicalTradeOffs:
      'All-centralized networks achieve record low rates in calm years yet amplify catastrophic cascading blackouts; purely isolated micro-grids overbuild redundant idle capacity.',
    keyConcepts: [
      { term: 'Islandability', definition: 'Ability of a local circuit to detach safely and keep serving critical loads during wider grid failure.' },
      { term: 'Levelized Cost (LCOE)', definition: 'Total lifetime cost of building and operating a power source divided by energy produced.' },
    ],
    selfCheckPrompts: [
      'How much extra on a monthly bill is justified to prevent a 72-hour regional outage?',
      'Who should maintain interconnection standards between home/town grids and regional utilities?',
    ],
  },
  {
    questionId: 'arch-02',
    policyMechanics:
      'Civic AI governance combines transparent rule specs, independent bias/error audits, open challenge records, and mandatory human override channels for high-impact determinations.',
    historicalTradeOffs:
      'Banning automation preserves traditional review but traps agencies in decade-old backlogs; unreviewed automation accelerates throughput while hiding systematic harm inside opaque weights.',
    keyConcepts: [
      { term: 'Algorithmic Legibility', definition: 'Requiring automated systems to explain key decision factors in plain human language.' },
      { term: 'Due Process Appeal', definition: 'Guaranteeing any citizen a fast, free path to human reconsideration.' },
    ],
    selfCheckPrompts: [
      'Which civic task should remain strictly human-decided even if an AI scores higher on accuracy?',
      'What audit metric would justify automating permit approvals in your town?',
    ],
  },
  {
    questionId: 'arch-03',
    policyMechanics:
      'Proof-of-personhood separates "one unique human, one voice" from "storing a citizen’s legal name alongside every opinion." Cryptographic tokens attempt to verify uniqueness without deanonymization.',
    historicalTradeOffs:
      'Easy pseudonymity maximizes safety for dissenters while inviting synthetic brigading; real-name rules deter spam while discouraging candid discussion on sensitive local disputes.',
    keyConcepts: [
      { term: 'Sybil Attack', definition: 'One actor manufacturing many fake accounts to distort deliberative consensus or polls.' },
      { term: 'Zero-Knowledge Proof', definition: 'Cryptographically proving eligibility (e.g., unique local resident) without revealing identity details.' },
    ],
    selfCheckPrompts: [
      'What friction would you accept once a year to keep bots out of neighborhood forums?',
      'When does protecting anonymous speech outweigh eliminating low-effort trolling?',
    ],
  },
]);

export const EXPLAINER_MAP: Record<string, CivicExplainerEntry> = Object.fromEntries(
  CIVIC_EXPLAINERS.map((e) => [e.questionId, e])
);
