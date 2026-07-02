/**
 * Assembles the TerminalData payload at build time from the site config +
 * structured data modules, so the terminal never goes stale when content
 * changes. Serialized into a JSON <script> by Terminal.astro and read on the
 * client. (Blog posts are injected in Phase 9 once the collection exists.)
 */
import { SITE, LINKS, THEMES } from '../config/site';
import { allSystems, CATEGORY_LABELS } from '../data/systems';
import { skills } from '../data/skills';
import type { TerminalData, TDPost, TDSystem } from '../components/terminal/types';

function tagOf(category: keyof typeof CATEGORY_LABELS, tags: string[]): string {
  const extra = tags.filter((t) => t !== category)[0];
  const label = CATEGORY_LABELS[category].toUpperCase();
  return extra ? `${label} · ${extra.toUpperCase()}` : label;
}

/** A stable, plausible uptime derived from a fixed epoch. */
function uptime(): string {
  const since = Date.UTC(2025, 1, 14); // 14 Feb 2025
  const mins = Math.floor((Date.now() - since) / 60000);
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  return `${d}d ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m`;
}

export function getTerminalData(posts: TDPost[] = []): TerminalData {
  const systems: TDSystem[] = allSystems.map((s) => ({
    slug: s.slug,
    name: s.name,
    codename: s.codename,
    tag: tagOf(s.category, s.tags),
    category: s.category,
    summary: s.summary,
    stack: s.stack,
    metric: s.metric,
    status: s.status,
    repo: s.repo,
    demo: s.demo,
  }));

  const featured = allSystems.find((s) => s.featured) ?? allSystems[0];

  return {
    identity: {
      name: SITE.name,
      handle: SITE.handle,
      user: SITE.user,
      host: SITE.host,
      role: SITE.role,
      thesis: SITE.thesis,
    },
    links: { email: LINKS.email, github: LINKS.github, linkedin: LINKS.linkedin, x: LINKS.x },
    systems,
    posts,
    skills: skills.map((g) => ({ group: g.group, items: g.items })),
    themes: [...THEMES],
    status: {
      region: 'ap-south-1 · edge',
      uptime: uptime(),
      project: `${featured.name} — ${featured.tagline.toLowerCase()}`,
      version: '2.6.0',
    },
  };
}
