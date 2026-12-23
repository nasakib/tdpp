# tDPP — The Deliberative Political Party

> A civic operating system and political reform platform built to replace tribal polarization with structured deliberation, empirical accountability, and local resilience.

**Live Demo:** https://nasakib.github.io/tdpp/  
**Repository:** https://github.com/nasakib/tdpp

---

## Core Mission & Four Moral/Political Pillars

Every feature, prompt, and rubric anchors to four principles:

1. **Pluralistic Cohesion** (`pluralism`) — Establish universal civic baselines without erasing distinct cultural, religious, or local communities.
2. **Constructive Opposition** (`opposition`) — Treat dissent and counter-movements as vital error-correction rather than existential threats.
3. **Material Accountability** (`material`) — Evaluate laws, markets, and traditions by empirical human outcomes, not legal or ideological purity.
4. **Systems Governance** (`architecture`) — Design scalable civic protocols and shared rituals that synchronize public trust without dehumanizing citizens.

---

## Key Capabilities

- **12-Question Inaugural Framework** — 3 balanced prompts per pillar capturing:
  - **Stance Polarity (`-100` to `+100`)** feeding the **Red/Blue Battery (`+/-`)**
  - **Policy vs. Empathy (`0` to `100`)** feeding the **Purple Spectrum**
  - **Accepted Trade-off**
  - **Falsifiability Trigger** (*"What evidence would change your mind?"*)
- **Dynamic Research Gauges** — Expandable empirical context and side-by-side steelman arguments (**Steelman A** & **Steelman B**), jointly audited under **Adversarial Twin-Lead Research Oversight**.
- **Educational AI Civic Explainer** — Neutral breakdown of policy mechanics, historical trade-offs, vocabulary, and self-check prompts without partisan steering.
- **Consensus Core vs. Deliberative Frontier** — Deterministic separation of settled shared baselines from high-tension or evidence-open debate topics.
- **Immutable Tree-Ring History** — Append-only, deeply frozen `TreeRingSnapshot` rings visualized in an interactive concentric SVG dendrochronology canvas with an **Evolution Audit Diff** distinguishing `evidence-grounded` revisions from `unexplained-shift` changes.
- **Bridge Comparison** — Import/export `TreeRingSnapshot` JSON files or compare against archetype profiles to surface Shared Consensus Core and Productive Frontier disagreements.
- **Anti-Gaming & Cold-Start Mitigations** — Interactive simulator demonstrating Bayesian shrinkage toward neutral priors and effort-weighting to dampen low-effort brigading bursts.
- **Local Community & Nextdoor Forum Toolkit** — Generates neutral, copyable neighborhood deliberation prompts grounded in the latest snapshot.
- **Local-First Persistence** — Backed by `localStorage` via the `DeliberationRepository` interface with ready-to-wire Firestore & Supabase append-only migration blueprints.

---

## Verbatim Data Contract (`src/types/deliberation.ts`)

```ts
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
```

---

## Local Development & Verification

```bash
npm install
npm run dev        # http://127.0.0.1:3000
npm run typecheck  # tsc --noEmit
npm test           # Vitest unit suite for pure scoring & governance modules
npm run build      # Static export into ./out
```

---

## Stack

- **Next.js 15** (App Router, static export for GitHub Pages)
- **React 19** & **TypeScript** (strict mode)
- **Tailwind CSS v4**
- **Lucide Icons**
- **Vitest** (pure scoring/governance unit tests)
