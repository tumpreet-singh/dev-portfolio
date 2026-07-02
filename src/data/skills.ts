/**
 * Skills grouped for the terminal (`skills`, `cat skills.json`) and /uses + /about.
 * Backend-forward, AI/ML included, full-stack proven (§1).
 */
export interface SkillGroup {
  group: string;
  items: string[];
}

export const skills: SkillGroup[] = [
  {
    group: 'Backend',
    items: ['Node.js', 'TypeScript', 'Python', 'FastAPI', 'WebSockets', 'gRPC', 'REST', 'event-driven'],
  },
  {
    group: 'AI / ML',
    items: ['TensorFlow', 'Keras', 'PyTorch', 'ONNX Runtime', 'Transformers', 'request batching', 'LLM eval'],
  },
  {
    group: 'Data / Infra',
    items: ['PostgreSQL', 'Redis', 'TimescaleDB', 'Docker', 'CI/CD', 'Cloudflare', 'AWS', 'Linux'],
  },
  {
    group: 'Frontend',
    items: ['Astro', 'Vanilla TS', 'Web Components', 'Svelte', 'HTML / CSS', 'performance'],
  },
];
