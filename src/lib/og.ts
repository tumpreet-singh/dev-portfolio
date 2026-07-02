/**
 * Build-time Open Graph image generation (§9). Renders a console-styled 1200×630
 * card per page with satori → resvg. Deep-space palette (OG doesn't theme-switch).
 */
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE } from '../config/site';
import { allSystems, CATEGORY_LABELS } from '../data/systems';
import { getPublishedPosts } from './content';
export { ogSlug } from './og-slug';

// Read from the project root — reliable at build time regardless of chunk location.
const font = (f: string) => readFileSync(join(process.cwd(), 'src/lib/og-fonts', f));
const REG = font('JetBrainsMono-Regular.ttf');
const BOLD = font('JetBrainsMono-Bold.ttf');

const C = {
  bg: '#06070A',
  fg: '#E9EAEC',
  muted: '#8B909B',
  faint: '#565B66',
  accent: '#5EF6A8',
  line: '#1C1F26',
};

export interface OgTarget {
  slug: string;
  title: string;
  subtitle: string;
  kind: string;
}

export async function ogTargets(): Promise<OgTarget[]> {
  const statics: OgTarget[] = [
    { slug: 'home', title: 'singh@console', subtitle: SITE.thesis, kind: 'CONSOLE' },
    { slug: 'work', title: 'Systems', subtitle: 'Real-time backend + ML that ships to production.', kind: 'INDEX' },
    { slug: 'blog', title: 'Logs', subtitle: 'Technical notes on backend, ML and the tooling around them.', kind: 'INDEX' },
    { slug: 'about', title: 'About', subtitle: SITE.role, kind: 'PROFILE' },
    { slug: 'uses', title: 'Uses', subtitle: 'The stack, tools, editor and hardware I build with.', kind: 'ENV' },
    { slug: 'contact', title: 'Open a channel', subtitle: 'Building something real-time or ML-heavy? Let’s talk.', kind: 'COMMS' },
  ];
  const systems: OgTarget[] = allSystems.map((s) => ({
    slug: `work-${s.slug}`,
    title: s.name,
    subtitle: s.tagline,
    kind: `${s.codename} · ${CATEGORY_LABELS[s.category].toUpperCase()}`,
  }));
  const posts = await getPublishedPosts();
  const logs: OgTarget[] = posts.map((p) => ({
    slug: `blog-${p.id}`,
    title: p.data.title,
    subtitle: p.data.description,
    kind: 'LOG',
  }));
  return [...statics, ...systems, ...logs];
}

type El = { type: string; props: Record<string, unknown> };
const h = (type: string, style: Record<string, unknown>, children?: unknown): El => ({
  type,
  props: children === undefined ? { style } : { style, children },
});

function titleSize(title: string): number {
  if (title.length <= 16) return 88;
  if (title.length <= 28) return 68;
  if (title.length <= 44) return 52;
  return 44;
}

function card(t: OgTarget): El {
  const tick = (pos: Record<string, unknown>) =>
    h('div', { position: 'absolute', width: '26px', height: '26px', ...pos });

  return h(
    'div',
    {
      width: '1200px',
      height: '630px',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      background: C.bg,
      color: C.fg,
      fontFamily: 'JetBrains Mono',
      padding: '68px',
      border: `1px solid ${C.line}`,
    },
    [
      tick({ top: '30px', left: '30px', borderTop: `2px solid ${C.accent}`, borderLeft: `2px solid ${C.accent}` }),
      tick({ top: '30px', right: '30px', borderTop: `2px solid ${C.accent}`, borderRight: `2px solid ${C.accent}` }),
      tick({ bottom: '30px', left: '30px', borderBottom: `2px solid ${C.accent}`, borderLeft: `2px solid ${C.accent}` }),
      tick({ bottom: '30px', right: '30px', borderBottom: `2px solid ${C.accent}`, borderRight: `2px solid ${C.accent}` }),
      // header
      h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '24px' }, [
        h('div', { color: C.muted }, `${SITE.user}@${SITE.host}:~$`),
        h('div', { color: C.accent, letterSpacing: '2px' }, t.kind),
      ]),
      // title block, pushed toward vertical center
      h('div', { display: 'flex', flexDirection: 'column', marginTop: 'auto', marginBottom: 'auto' }, [
        h('div', { fontSize: `${titleSize(t.title)}px`, fontWeight: 700, lineHeight: 1.05, color: C.fg }, t.title),
        h('div', { fontSize: '28px', color: C.muted, marginTop: '20px', lineHeight: 1.4, maxWidth: '900px' }, t.subtitle),
      ]),
      // footer
      h('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '22px' }, [
        h('div', { color: C.faint }, SITE.domain),
        h('div', { display: 'flex', alignItems: 'center', color: C.accent }, [
          h('div', { width: '14px', height: '14px', background: C.accent, marginRight: '12px' }),
          h('div', {}, 'NOMINAL'),
        ]),
      ]),
    ]
  );
}

export async function renderOG(t: OgTarget): Promise<Buffer> {
  const svg = await satori(card(t) as unknown as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'JetBrains Mono', data: REG, weight: 400, style: 'normal' },
      { name: 'JetBrains Mono', data: BOLD, weight: 700, style: 'normal' },
    ],
  });
  return Buffer.from(new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng());
}
