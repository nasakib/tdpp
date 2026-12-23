import type { Question } from '@/types/deliberation';

/**
 * 12-Question Inaugural tDPP Framework (3 questions per Moral & Political Pillar).
 * Authored for strict neutrality: balanced spectrum poles, honest trade-offs,
 * and steelmanned empirical research gauges for competing civic approaches.
 */
export const INAUGURAL_QUESTIONS: readonly Question[] = Object.freeze([
  // ── Pillar 1: Pluralistic Cohesion ─────────────────────────────────────────
  {
    id: 'plur-01',
    pillar: 'pluralism',
    title: 'Local Civic Autonomy vs. Universal Standards',
    prompt:
      'When neighborhoods or municipalities hold different cultural norms around education, zoning, and public life, how should shared civic floors be balanced against local self-determination?',
    spectrumLabels: {
      left: 'Strong Local Autonomy',
      center: 'Minimum Civic Floor + Local Choice',
      right: 'Uniform Universal Standards',
    },
    tradeOffOptions: [
      'Accept wider variation in local services and rights to preserve community self-rule.',
      'Accept slower compromise and legal friction to maintain a thin shared floor with local exemptions.',
      'Accept diminished local distinctiveness to guarantee equal baseline protections across every zip code.',
    ],
    researchGauge: {
      empiricalContext:
        'Cross-national federalism studies (e.g., Switzerland, Canada, US states) show decentralized jurisdictions often achieve higher local satisfaction and faster policy experimentation, while centralized standards measurably narrow inter-regional gaps in baseline access and legal predictability.',
      steelmanA:
        'Communities are not interchangeable spreadsheets. Families, faith traditions, and rural towns flourish when rules reflect local context and social trust; allowing opt-outs lowers zero-sum national conflict and lets bad policies fail locally rather than system-wide.',
      steelmanB:
        'Without enforceable universal floors, local majorities can quietly lock out minorities, women, or lower-income residents. Mobility only protects people who can afford to move, so core civic rights and baseline opportunities must remain uniform regardless of geography.',
    },
  },
  {
    id: 'plur-02',
    pillar: 'pluralism',
    title: 'Immigration Pace & Cultural Integration',
    prompt:
      'How should a pluralistic society balance economic and humanitarian openness with the pace of local civic absorption and shared language or institutional trust?',
    spectrumLabels: {
      left: 'Measured Pace / Local Capacity',
      center: 'Capacity-Indexed Pathways',
      right: 'Open Mobility / Rapid Absorption',
    },
    tradeOffOptions: [
      'Accept slower labor-force growth and tighter humanitarian caps to ease short-term strain on housing and schools.',
      'Accept administrative complexity to tie annual admission flows directly to local housing and infrastructure capacity.',
      'Accept near-term municipal adjustment costs to maximize long-run innovation, tax base growth, and humanitarian relief.',
    ],
    researchGauge: {
      empiricalContext:
        'Long-run macroeconomic studies generally find net positive GDP and innovation effects from immigration, while localized fiscal analyses note short-term mismatches: taxes often accrue federally while immediate school, clinic, and housing pressures land on specific municipalities.',
      steelmanA:
        'High-trust cohesion takes time to build. Pacing arrivals to match housing construction, classroom capacity, and civic onboarding protects working-class residents from wage/rent shocks and prevents anti-immigrant backlash that hurts newcomers most.',
      steelmanB:
        'Aging populations face severe fiscal strain without newcomers, and restricting human movement destroys vast economic and moral value. Investing directly in welcoming cities—and sharing federal tax gains locally—turns absorption pressure into regional renewal.',
    },
  },
  {
    id: 'plur-03',
    pillar: 'pluralism',
    title: 'Shared Civic Identity & Heritage Institutions',
    prompt:
      'How should public institutions honor inherited traditions, religious pluralism, and diverse newcomer histories within shared schools and public spaces?',
    spectrumLabels: {
      left: 'Preserve Inherited Civic Canon',
      center: 'Layered Shared + Plural Rituals',
      right: 'Continuously Updated Civic Frame',
    },
    tradeOffOptions: [
      'Accept that some minority narratives receive less emphasis in order to anchor continuity across generations.',
      'Accept ongoing curriculum debates so core constitutional rituals coexist with locally chosen cultural recognition.',
      'Accept periodic discomfort and loss of familiarity so public symbols actively reflect evolving demographics.',
    ],
    researchGauge: {
      empiricalContext:
        'Political psychology research suggests citizens cooperate across differences best when groups share a superordinate civic identity ("constitutional patriotism" or common neighborhood mission) without forcing complete cultural assimilation or flattening subgroup pride.',
      steelmanA:
        'Institutions lose legitimacy when they treat inherited history as disposable. A durable shared story, civic holidays, and common reference points give citizens from every background something stable to inherit and defend together.',
      steelmanB:
        'Public neutrality requires that civic identity belong equally to residents who arrived yesterday and those whose families have been here for centuries. Updating symbols and curricula ensures pluralism feels lived, not merely tolerated.',
    },
  },

  // ── Pillar 2: Constructive Opposition ──────────────────────────────────────
  {
    id: 'opp-01',
    pillar: 'opposition',
    title: 'Dissent Protection vs. Harm Prevention in Speech',
    prompt:
      'Where should platforms and public institutions draw the line between protecting unorthodox dissent as error-correction and curbing speech linked to harassment, fraud, or destabilizing falsehoods?',
    spectrumLabels: {
      left: 'Maximal Free Expression',
      center: 'Transparent Procedural Guardrails',
      right: 'Active Harm Mitigation',
    },
    tradeOffOptions: [
      'Accept that offensive, misleading, or polarizing claims remain visible to avoid empowering central arbiters.',
      'Accept slower resolution and public appeals processes by pairing strict anti-fraud rules with open community notes.',
      'Accept occasional over-enforcement and false positives to limit coordinated disinformation and targeted harm.',
    ],
    researchGauge: {
      empiricalContext:
        'Empirical evaluations of Community Notes and crowdsourced fact-checking indicate cross-partisan consensus annotations reduce viral spread of misleading claims without top-down censorship, though rapid crisis events and coordinated harassment still strain volunteer moderation.',
      steelmanA:
        'Every era thinks its own orthodoxy is uniquely safe to enforce. History shows speech restrictions disproportionately silence dissenters, whistleblowers, and reform movements—the exact error-correcting voices democracy needs most.',
      steelmanB:
        'Algorithmic amplification is not a neutral town square; viral defamation, medical scams, and coordinated intimidation cause measurable real-world injury and chill ordinary citizens from participating in public life at all.',
    },
  },
  {
    id: 'opp-02',
    pillar: 'opposition',
    title: 'Institutional Error-Correction & Minority Vetoes',
    prompt:
      'Should governance rules emphasize minority veto protections that slow major changes until broad buy-in forms, or majoritarian responsiveness that lets elected coalitions execute and be judged on results?',
    spectrumLabels: {
      left: 'High Supermajority Thresholds',
      center: 'Tiered Thresholds + Sunset Clauses',
      right: 'Direct Majoritarian Action',
    },
    tradeOffOptions: [
      'Accept frequent gridlock and delayed reform to prevent abrupt swings and protect dissenting minorities.',
      'Accept extra legislative review cycles by pairing simpler passage rules with mandatory automatic sunset audits.',
      'Accept greater policy volatility across elections so voters can clearly attribute outcomes to governing coalitions.',
    ],
    researchGauge: {
      empiricalContext:
        'Comparative democracy studies link high veto-player counts (e.g., filibusters, layered permitting) to lower policy volatility and stronger minority protection, but also to fiscal inertia, rising infrastructure costs, and declining public faith in government capacity.',
      steelmanA:
        'Forced consensus stops thin majorities from steamrolling half the country. Requiring broad coalitions produces durable laws that survive election cycles and keeps losing factions invested in peaceful politics.',
      steelmanB:
        'When nobody can pass what they promised, accountability collapses and voters turn toward cynical strongmen. Clear authority paired with transparent outcomes—and real elections to reverse mistakes—is the truest democratic check.',
    },
  },
  {
    id: 'opp-03',
    pillar: 'opposition',
    title: 'Public Funding & Multi-Faction Representation',
    prompt:
      'How should ballot access, primaries, and electoral systems evolve to turn adversarial competition into constructive policy pluralism rather than two-party trench warfare?',
    spectrumLabels: {
      left: 'Party-Anchored District Representation',
      center: 'Open Primaries + Ranked Ballots',
      right: 'Proportional Multi-Party Allocation',
    },
    tradeOffOptions: [
      'Accept weaker representation for niche viewpoints to keep direct single-district geographic accountability.',
      'Accept slightly longer ballot tabulation and voter education to eliminate spoiler dynamics in races.',
      'Accept coalition-building delays after elections to ensure minority factions earn proportional legislative seats.',
    ],
    researchGauge: {
      empiricalContext:
        'Proportional and ranked-choice jurisdictions consistently field more competitive parties and show lower affective polarization in surveys, though critics document less direct tie between an individual representative and a local neighborhood and occasional fragile coalition cabinets.',
      steelmanA:
        'Single-member districts give every town one clear person to call and blame. Strong traditional parties force coalitions to assemble before Election Day so voters know what governing package they are actually approving.',
      steelmanB:
        'Plurality winner-take-all mathematically locks societies into zero-sum duality, rewarding outrage over problem-solving. Proportional or ranked voting makes every faction seek second-choice respect from its rivals.',
    },
  },

  // ── Pillar 3: Material Accountability ──────────────────────────────────────
  {
    id: 'mat-01',
    pillar: 'material',
    title: 'Baseline Infrastructure vs. Local Economic Specialization',
    prompt:
      'How should public capital divide between universal national baseline systems (grid, broadband, transit, healthcare floors) and regionally specialized local economies competing on distinct strengths?',
    spectrumLabels: {
      left: 'Localized / Market-Driven Capital',
      center: 'Universal Floor + Local Specialization',
      right: 'Coordinated Public Industrial Floor',
    },
    tradeOffOptions: [
      'Accept regional disparity in baseline infrastructure to avoid central misallocation and debt accumulation.',
      'Accept shared funding formulas and audits to guarantee core utility floors while leaving enterprise choices local.',
      'Accept higher taxes and central planning overhead to guarantee modern baseline capacity in every community.',
    ],
    researchGauge: {
      empiricalContext:
        'Regional development evidence shows lagging communities rarely converge on market forces alone once agglomeration accelerates, yet centrally directed subsidies frequently underperform unless coupled with strict local accountability metrics and open exit clauses.',
      steelmanA:
        'Top-down infrastructure programs routinely spend billions on politically favored projects while crowding out resilient local innovation. Communities know their own bottlenecks best and allocate scarce capital more sharply when they bear the cost.',
      steelmanB:
        'Basic energy, connectivity, and health resilience are the launchpad—not the replacement—for local enterprise. Shared baseline grids free small towns and entrepreneurs to specialize productively without subsidizing monopoly tollbooths.',
    },
  },
  {
    id: 'mat-02',
    pillar: 'material',
    title: 'Housing Abundance & Neighborhood Stewardship',
    prompt:
      'When rising housing costs collide with neighborhood character and infrastructure limits, what policy mix best delivers measurable human affordability?',
    spectrumLabels: {
      left: 'Local Zoning / Incremental Growth',
      center: 'By-Right Infill + Impact Fees',
      right: 'Preempted High-Density Supply',
    },
    tradeOffOptions: [
      'Accept persistently higher housing prices for newcomers to preserve established streetscapes and low congestion.',
      'Accept visible neighborhood change in exchange for transparent density bonuses tied to local transit/school funding.',
      'Accept rapid physical transformation and loss of local veto power to drive down median rents quickly.',
    ],
    researchGauge: {
      empiricalContext:
        'Empirical housing studies in Auckland, Minneapolis, and Tokyo link relaxed zoning and streamlined permitting to measurably slower rent growth across income tiers, while local preservation analyses emphasize transitional displacement pressures and municipal sewer/school funding lags.',
      steelmanA:
        'Neighborhoods represent decades of civic stewardship by residents who bought homes under agreed rules. Abrupt density mandates without matching water, road, and school investment erode trust and turn housing reform into a developer windfall.',
      steelmanB:
        'Housing scarcity is the single biggest driver of household financial stress, homelessness, and lost economic mobility. Allowing more homes where jobs exist is the most direct, measurable lever to improve material well-being for working families.',
    },
  },
  {
    id: 'mat-03',
    pillar: 'material',
    title: 'Safety Net Delivery: Mutual Aid vs. Universal Cash/Services',
    prompt:
      'Which mix of neighborhood mutual aid, targeted conditionality, and universal public floors yields the strongest long-term human dignity and fiscal sustainability?',
    spectrumLabels: {
      left: 'Community / Targeted Support',
      center: 'Hybrid Floor + Local Care Networks',
      right: 'Universal Automated Guarantee',
    },
    tradeOffOptions: [
      'Accept uneven coverage across zip codes to preserve local accountability, relational trust, and low bureaucracy.',
      'Accept parallel administration costs by pairing a simple universal floor with community-run navigation and support.',
      'Accept higher baseline fiscal cost and reduced local targeting to eliminate stigma and administrative exclusion.',
    ],
    researchGauge: {
      empiricalContext:
        'Randomized evaluations of unconditional cash transfers show consistent improvements in health, schooling, and debt reduction with low administrative overhead, while long-term social capital studies caution that cash alone does not replace local mentoring, addiction recovery, or neighborhood ties.',
      steelmanA:
        'People need relationships and belonging, not just direct deposits. Local civic groups, families, and targeted programs catch nuanced barriers that distant formulas miss while encouraging reciprocal community responsibility.',
      steelmanB:
        'Complex means-testing creates poverty traps, humiliating paperwork, and high leakage to middlemen. A clean universal floor lets every household meet emergencies with dignity and spend less cognitive energy navigating bureaucracy.',
    },
  },

  // ── Pillar 4: Systems Governance ───────────────────────────────────────────
  {
    id: 'arch-01',
    pillar: 'architecture',
    title: 'Grid & Energy Resilience: Micro-Grids vs. Continental Scale',
    prompt:
      'As power demand and weather volatility rise, should energy governance prioritize decentralized neighborhood micro-grids and local generation, or unified continental transmission and utility-scale baseload?',
    spectrumLabels: {
      left: 'Distributed Local Micro-Grids',
      center: 'Islandable Mesh + Backbone Grid',
      right: 'Unified Utility-Scale Transmission',
    },
    tradeOffOptions: [
      'Accept higher per-kilowatt hardware costs for local self-sufficiency and blackout isolation.',
      'Accept interconnection governance complexity to pair neighborhood micro-grids with shared high-voltage reserves.',
      'Accept vulnerability to regional transmission disruptions and siting fights to achieve the lowest unit energy cost.',
    ],
    researchGauge: {
      empiricalContext:
        'Engineering models show utility-scale generation paired with long-distance transmission delivers the lowest levelized cost per MWh, whereas islandable micro-grids paired with local storage drastically cut tail-risk outage losses during storms, wildfires, and cyber events.',
      steelmanA:
        'A centralized grid inherits a single-point-of-failure architecture. Local micro-grids, rooftop generation, and community storage keep hospitals, clinics, and cold storage running independently while turning citizens into active energy stewards.',
      steelmanB:
        'Industrial manufacturing, hospitals, and decarbonization demand massive, cheap, firm power across regions where wind and sun peak at different hours. Fragmenting into local silos raises bills for lower-income households most.',
    },
  },
  {
    id: 'arch-02',
    pillar: 'architecture',
    title: 'Algorithmic Governance & Civic AI Oversight',
    prompt:
      'When public agencies use software, risk scoring, and AI models to route permits, benefits, or audits, how much autonomy should automated systems hold versus mandatory human review?',
    spectrumLabels: {
      left: 'Human-Led / Minimal Automation',
      center: 'Auditable AI + Human Appeal',
      right: 'High-Throughput Automated Protocol',
    },
    tradeOffOptions: [
      'Accept slower permitting and higher staffing expenses to keep every consequential ruling in human hands.',
      'Accept ongoing audit and red-team overhead by combining transparent open-weight rules with guaranteed human appeal.',
      'Accept occasional opaque edge-case errors to eliminate backlogs, personal favoritism, and inconsistent processing.',
    ],
    researchGauge: {
      empiricalContext:
        'Public-sector deployments show well-audited automated triage can cut wait times by 40–70% and reduce petty discretion, while poorly validated black-box models replicate historical biases and deny eligible citizens without legible recourse.',
      steelmanA:
        'Legitimacy requires a human conscience accountable for every high-stakes decision. Reducing a citizen to a probabilistic score erodes trust faster than wait times do, especially when errors strike the vulnerable.',
      steelmanB:
        'Human discretion is not bias-free—it is often slower, costlier, and more arbitrary. Openly audited, falsifiable digital protocols applied equally to everyone eliminate patronage and dramatically scale responsive public service.',
    },
  },
  {
    id: 'arch-03',
    pillar: 'architecture',
    title: 'Civic Verification vs. Epistemic Privacy',
    prompt:
      'To defend deliberative platforms and local votes from sybil attacks, bots, and coordinated brigading, how should civic systems verify human uniqueness while safeguarding individual anonymity?',
    spectrumLabels: {
      left: 'Pseudonymous Web-of-Trust',
      center: 'Zero-Knowledge Proof-of-Personhood',
      right: 'Verified Real-Name Registry',
    },
    tradeOffOptions: [
      'Accept higher risk of sockpuppet manipulation to ensure whistleblowers and dissenters face zero identity exposure.',
      'Accept cryptographic and onboarding friction to prove unique humanity locally without storing personal identities.',
      'Accept reduced anonymity and social-pressure chilling effects to maximize accountability and deter bad-faith brigading.',
    ],
    researchGauge: {
      empiricalContext:
        'Civic tech pilots find unverified open forums quickly succumb to coordinated brigading and synthetic astroturfing, while strict real-name mandates deter participation from marginalized or employer-sensitive speakers. Cryptographic unlinkable tokens offer a technical middle path with onboarding hurdles.',
      steelmanA:
        'Anonymity has always protected reformers speaking against entrenched power. Requiring government-linked identity inside civic debate builds an inviting surveillance ledger that will eventually be abused.',
      steelmanB:
        'Real-name accountability deters cruelty, paid trolling, and foreign bot swarms. A neighborhood deliberative forum only earns trust when participants know they are genuinely reasoning with their actual neighbors.',
    },
  },
]);

export const QUESTION_MAP: Record<string, Question> = Object.fromEntries(
  INAUGURAL_QUESTIONS.map((q) => [q.id, q])
);
