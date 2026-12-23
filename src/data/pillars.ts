import type { PillarId, PillarMeta } from '@/types/deliberation';

export const PILLARS: readonly PillarMeta[] = Object.freeze([
  {
    id: 'pluralism',
    name: 'Pluralistic Cohesion',
    shortName: 'Pluralism',
    summary:
      'Establish universal civic baselines without erasing distinct cultural, religious, or local communities.',
    accentColor: '#a78bfa',
    quadrantIndex: 0,
  },
  {
    id: 'opposition',
    name: 'Constructive Opposition',
    shortName: 'Opposition',
    summary:
      'Treat dissent and counter-movements as vital error-correction rather than existential threats.',
    accentColor: '#f59e0b',
    quadrantIndex: 1,
  },
  {
    id: 'material',
    name: 'Material Accountability',
    shortName: 'Material',
    summary:
      'Evaluate laws, markets, and traditions by empirical human outcomes, not legal or ideological purity.',
    accentColor: '#10b981',
    quadrantIndex: 2,
  },
  {
    id: 'architecture',
    name: 'Systems Governance',
    shortName: 'Systems',
    summary:
      'Design scalable civic protocols and shared rituals that synchronize public trust without dehumanizing citizens.',
    accentColor: '#38bdf8',
    quadrantIndex: 3,
  },
]);

export const PILLAR_MAP: Record<PillarId, PillarMeta> = {
  pluralism: PILLARS[0],
  opposition: PILLARS[1],
  material: PILLARS[2],
  architecture: PILLARS[3],
};
