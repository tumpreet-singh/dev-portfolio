/**
 * Structured system (project) metadata — the single source of truth used by the
 * terminal, homepage, /work index, and each case-study header. Long-form
 * case-study prose lives in MDX (src/content/projects/*, Phase 8) keyed by slug;
 * this module holds everything structured so it never duplicates or drifts.
 *
 * Repo/demo URLs are OPEN ITEM #3 — placeholders until the projects are real.
 */

export type Category = 'backend' | 'ai-ml' | 'infra' | 'fullstack' | 'oss';
export type Status = 'production' | 'active' | 'oss' | 'prototype';

export interface System {
  slug: string;
  name: string;
  codename: string;
  tagline: string;
  category: Category;
  tags: string[];
  summary: string;
  stack: string[];
  hardParts: string[];
  metric?: string;
  status: Status;
  featured: boolean;
  order: number;
  repo?: string;
  demo?: string;
}

export const CATEGORY_LABELS: Record<Category, string> = {
  backend: 'Backend',
  'ai-ml': 'AI / ML',
  infra: 'Infra',
  fullstack: 'Full-stack',
  oss: 'OSS',
};

export const systems: System[] = [
  {
    slug: 'switchboard',
    name: 'Switchboard',
    codename: 'SYS.02',
    tagline: 'Real-time voice-AI orchestration engine',
    category: 'backend',
    tags: ['backend', 'realtime', 'ai-ml'],
    summary:
      'Routes phone calls (PSTN/SIP) through STT → LLM → TTS with streaming and barge-in. Multi-tenant, sub-300ms turn latency.',
    stack: ['TypeScript', 'Node.js', 'WebSockets', 'Redis', 'PostgreSQL', 'Twilio / SIP'],
    hardParts: [
      'Full-duplex streaming pipeline',
      'Interrupt / barge-in handling',
      'Per-tenant routing & isolation',
      'End-to-end latency budgeting',
    ],
    metric: 'p50 turn latency ≈ 280ms',
    status: 'production',
    featured: true,
    order: 1,
    repo: undefined,
    demo: undefined,
  },
  {
    slug: 'prism',
    name: 'Prism',
    codename: 'SYS.03',
    tagline: 'Transcript intelligence service',
    category: 'ai-ml',
    tags: ['ai-ml', 'realtime'],
    summary:
      'Real-time intent, sentiment & entity extraction over call transcripts. TensorFlow → ONNX with dynamic request batching.',
    stack: ['Python', 'TensorFlow / Keras', 'FastAPI', 'ONNX Runtime', 'Redis'],
    hardParts: [
      'Model serving with dynamic batching',
      'Streaming partial results',
      'Export-to-ONNX for latency',
    ],
    metric: 'batched inference < 50ms · intent F1 ≈ 0.9x',
    status: 'production',
    featured: true,
    order: 2,
    repo: undefined,
    demo: undefined,
  },
  {
    slug: 'conduit',
    name: 'Conduit',
    codename: 'SYS.04',
    tagline: 'Integration middleware framework',
    category: 'infra',
    tags: ['infra', 'backend'],
    summary:
      'A tenant / adapter / router framework to wire CRMs, telephony and webhooks together without per-client spaghetti. Dual deploy (SaaS + self-hosted).',
    stack: ['TypeScript', 'pnpm monorepo', 'PostgreSQL', 'Redis', 'Adapter SDK'],
    hardParts: [
      'Adapter abstraction',
      'Webhook idempotency & ordering',
      'Multi-tenant isolation',
      'Replay / merge pipeline',
    ],
    metric: 'idempotent webhook pipeline · replay + merge',
    status: 'active',
    featured: true,
    order: 3,
    repo: undefined,
    demo: undefined,
  },
  {
    slug: 'overwatch',
    name: 'Overwatch',
    codename: 'SYS.05',
    tagline: 'Live agent observability dashboard',
    category: 'fullstack',
    tags: ['fullstack', 'realtime'],
    summary:
      'Real-time view of running agents: live transcripts, latency graphs, error feed and per-tenant metrics.',
    stack: ['Astro', 'Vanilla TS', 'WebSockets / SSE', 'TimescaleDB'],
    hardParts: ['Streaming UI at volume', 'Latency histograms', 'Alerting'],
    metric: 'streaming UI · live latency histograms',
    status: 'active',
    featured: false,
    order: 4,
    repo: undefined,
    demo: undefined,
  },
  {
    slug: 'anvil',
    name: 'Anvil',
    codename: 'SYS.06',
    tagline: 'LLM / agent evaluation harness',
    category: 'ai-ml',
    tags: ['ai-ml', 'infra'],
    summary:
      'Regression-tests prompts & agent flows like code: fixtures, assertions, LLM-as-judge + deterministic checks, CI gate, HTML reports.',
    stack: ['Python', 'async', 'pytest-style API'],
    hardParts: ['Prompt versioning', 'Eval matrix', 'Deterministic scoring', 'CI integration'],
    metric: 'CI gate · deterministic + LLM-as-judge scoring',
    status: 'active',
    featured: false,
    order: 5,
    repo: undefined,
    demo: undefined,
  },
  {
    slug: 'replay',
    name: 'replay',
    codename: 'SYS.07',
    tagline: 'Webhook capture & replay CLI',
    category: 'oss',
    tags: ['oss', 'infra'],
    summary:
      'Capture and replay webhooks for local dev. Small, sharp, open-source — signals CLI/systems maturity and an OSS presence.',
    stack: ['Go', 'or Node + TS'],
    hardParts: ['Deterministic replay', 'Recording format', 'Zero-config DX'],
    metric: 'open-source · single-binary CLI',
    status: 'oss',
    featured: false,
    order: 6,
    repo: undefined,
    demo: undefined,
  },
];

export const featuredSystems = systems.filter((s) => s.featured).sort((a, b) => a.order - b.order);
export const allSystems = [...systems].sort((a, b) => a.order - b.order);
export const getSystem = (slug: string) => systems.find((s) => s.slug === slug);
