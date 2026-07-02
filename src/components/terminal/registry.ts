/**
 * Command registry (§7.3) — data-driven so new commands are trivial to add.
 * Output data comes from `io.data` (the build-time TerminalData) so the console
 * never drifts from the site content.
 */
import type { Command, TerminalIO } from './types';

// ---- small DOM helpers -----------------------------------------------------
function el(tag: string, className?: string, text?: string): HTMLElement {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}

/** Auto-aligned ASCII box (monospace-safe via code-point counting). */
function box(lines: string[]): string[] {
  const w = Math.max(...lines.map((l) => [...l].length));
  const bar = (c: string) => c + '─'.repeat(w + 2) + (c === '┌' ? '┐' : '┘');
  return [
    bar('┌'),
    ...lines.map((l) => '│ ' + l + ' '.repeat(w - [...l].length) + ' │'),
    bar('└'),
  ];
}

function printBanner(io: TerminalIO) {
  const id = io.data.identity;
  box([`${id.user}@${id.host}`, 'a deep-space developer console', 'systems · realtime · ml']).forEach((l) =>
    io.print(l, 'acc')
  );
}

function printSkills(io: TerminalIO) {
  for (const g of io.data.skills) {
    const row = el('div', 'term__row');
    row.append(el('span', 'acc', g.group.padEnd(14)), el('span', undefined, g.items.join(', ')));
    io.node(row);
  }
}

const OPEN_ROUTES: Record<string, string> = {
  home: '/',
  work: '/work',
  systems: '/work',
  blog: '/blog',
  logs: '/blog',
  about: '/about',
  uses: '/uses',
  contact: '/contact',
};

const MATRIX_POOL = '01❯❮╱╲│アカサタナハマ0123456789ABCDEF';
const glyph = () => MATRIX_POOL[(Math.random() * MATRIX_POOL.length) | 0];
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---- commands --------------------------------------------------------------
export const commands: Command[] = [
  {
    name: 'help',
    desc: 'List available commands',
    run: (_a, io) => {
      io.print('AVAILABLE COMMANDS', 'dim');
      io.print();
      io.table(
        commands.filter((c) => !c.hidden).map((c) => [c.usage ?? c.name, c.desc])
      );
      io.print();
      io.print("tab-completes · ↑/↓ history · ctrl+l clears · try 'projects' or 'curl /api/status'", 'dim');
    },
  },
  {
    name: 'whoami',
    desc: 'Print identity',
    run: (_a, io) => {
      const id = io.data.identity;
      io.print(`${id.name} — ${id.role}`, 'acc');
      io.print(id.thesis, 'dim');
    },
  },
  {
    name: 'about',
    desc: 'Short bio',
    run: (_a, io) => {
      const id = io.data.identity;
      io.print(`${id.name}`, 'acc');
      io.print(id.thesis);
      io.print('Backend-forward, AI/ML included, full-stack proven. MCA background, agency-hardened.', 'dim');
      io.print();
      io.link('/about', '→ read the full profile');
    },
  },
  {
    name: 'ls',
    desc: 'List files',
    run: (_a, io) => {
      const row = el('div', 'term__row');
      row.append(
        el('span', undefined, 'about.txt   '),
        el('span', undefined, 'skills.json   '),
        el('span', 'acc', 'projects/   '),
        el('span', 'acc', 'blog/   '),
        el('span', undefined, 'uses.md   '),
        el('span', undefined, 'contact.vcf')
      );
      io.node(row);
    },
  },
  {
    name: 'cat',
    desc: 'Print a file',
    usage: 'cat <file>',
    complete: () => ['about.txt', 'skills.json', 'uses.md', 'contact.vcf', 'projects/', 'blog/'],
    run: (args, io) => {
      const f = args[0];
      const id = io.data.identity;
      if (!f) return io.print("usage: cat <file>  ·  see 'ls'", 'dim');
      switch (f) {
        case 'about.txt':
          io.print(id.thesis);
          io.print('Backend + realtime systems and the ML that ships them. Also the tooling around both.', 'dim');
          return;
        case 'skills.json':
          io.json(Object.fromEntries(io.data.skills.map((g) => [g.group, g.items])));
          return;
        case 'uses.md':
          io.print('# uses — editor, stack, hardware', 'acc');
          io.link('/uses', '→ open /uses');
          return;
        case 'contact.vcf':
          io.print('BEGIN:VCARD', 'dim');
          io.print(`FN:${id.name}`);
          io.print(`EMAIL:${io.data.links.email}`);
          io.print(`URL:${io.data.links.github}`);
          io.print('END:VCARD', 'dim');
          return;
        case 'projects/':
        case 'projects':
          return io.print("projects/ is a directory — try 'projects'", 'dim');
        case 'blog/':
        case 'blog':
          return io.print("blog/ is a directory — try 'blog'", 'dim');
        default:
          return io.print(`cat: ${f}: No such file or directory`, 'warn');
      }
    },
  },
  {
    name: 'projects',
    desc: 'List systems (projects/)',
    usage: 'projects [name]',
    complete: (io) => io.data.systems.map((s) => s.slug),
    run: (args, io) => {
      if (args[0]) {
        const s = io.data.systems.find((x) => x.slug === args[0].toLowerCase());
        if (!s) return io.print(`projects: ${args[0]}: unknown system — try 'projects'`, 'warn');
        io.print(`${s.codename} · ${s.name}`, 'acc');
        io.print(s.summary);
        io.print(`stack: ${s.stack.join(', ')}`, 'dim');
        if (s.metric) io.print(`metric: ${s.metric}`, 'dim');
        io.print(`status: ${s.status}`, 'dim');
        io.link(`/work/${s.slug}`, '→ open case study');
        return;
      }
      io.print(`SYSTEMS / ${io.data.systems.length} modules`, 'dim');
      for (const s of io.data.systems) {
        const row = el('div', 'term__row');
        row.append(el('span', 'faint', s.codename + '  '));
        const a = el('a', undefined, s.name.padEnd(12)) as HTMLAnchorElement;
        a.href = `/work/${s.slug}`;
        row.append(a, el('span', 'dim', '  ' + s.tag));
        io.node(row);
      }
      io.print();
      io.print("→ 'projects <name>' for detail  ·  'open work' for the full index", 'dim');
    },
  },
  {
    name: 'skills',
    desc: 'Skills, grouped',
    run: (_a, io) => printSkills(io),
  },
  {
    name: 'stack',
    desc: 'Alias of skills',
    hidden: true,
    run: (_a, io) => printSkills(io),
  },
  {
    name: 'blog',
    desc: 'Latest logs',
    run: (_a, io) => {
      if (!io.data.posts.length) {
        io.print('no logs published yet.', 'dim');
        io.link('/blog', '→ open /blog');
        return;
      }
      for (const p of io.data.posts.slice(0, 6)) {
        const row = el('div', 'term__row');
        row.append(el('span', 'faint', p.date + '  '));
        const a = el('a', undefined, p.title) as HTMLAnchorElement;
        a.href = `/blog/${p.slug}`;
        row.append(a);
        io.node(row);
      }
    },
  },
  {
    name: 'contact',
    desc: 'Email + socials',
    usage: 'contact [--copy]',
    complete: () => ['--copy'],
    run: async (args, io) => {
      const l = io.data.links;
      if (args.includes('--copy')) {
        const ok = await io.copy(l.email);
        io.print(ok ? `copied ${l.email} to clipboard` : `couldn't copy — ${l.email}`, ok ? 'ok' : 'warn');
        return;
      }
      io.print(`email     ${l.email}`);
      io.link(l.github, `github    ${l.github.replace('https://', '')}`, true);
      io.link(l.linkedin, `linkedin  ${l.linkedin.replace('https://', '')}`, true);
      io.link(l.x, `x         ${l.x.replace('https://', '')}`, true);
      io.print();
      io.print("→ 'contact --copy' to copy the email", 'dim');
    },
  },
  {
    name: 'open',
    desc: 'Navigate the site',
    usage: 'open <route>',
    complete: () => Object.keys(OPEN_ROUTES),
    run: (args, io) => {
      const key = (args[0] || '').toLowerCase();
      const path = OPEN_ROUTES[key];
      if (!path) return io.print(`open: unknown route '${args[0] ?? ''}' — try: ${Object.keys(OPEN_ROUTES).join(', ')}`, 'warn');
      io.print(`opening ${path} …`, 'dim');
      io.navigate(path);
    },
  },
  {
    name: 'theme',
    desc: 'Switch color theme',
    usage: 'theme <name>',
    complete: (io) => io.data.themes,
    run: (args, io) => {
      if (!args[0]) {
        io.print(`themes: ${io.data.themes.join(', ')}`, 'dim');
        io.print(`current: ${document.documentElement.dataset.theme ?? 'deep-space'}`, 'dim');
        return;
      }
      const name = args[0].toLowerCase();
      const ok = io.setTheme(name);
      io.print(
        ok ? `theme → ${name}` : `theme: '${name}' not found — try: ${io.data.themes.join(', ')}`,
        ok ? 'ok' : 'warn'
      );
    },
  },
  {
    name: 'curl',
    desc: 'Fetch the status API',
    usage: 'curl /api/status',
    complete: () => ['/api/status'],
    run: (args, io) => {
      const url = args[0] || '';
      if (!url) return io.print("usage: curl <url> — try 'curl /api/status'", 'dim');
      if (/^\/?(api\/)?status\/?$/.test(url)) {
        io.print(`> GET ${url}  HTTP/2 200`, 'dim');
        io.json({
          service: 'console',
          region: io.data.status.region,
          status: 'nominal',
          uptime: io.data.status.uptime,
          current_project: io.data.status.project,
          p50_turn_latency_ms: 280,
          themes: io.data.themes,
          ts: new Date().toISOString(),
        });
        return;
      }
      io.print('curl: (6) could not resolve host — this console only serves /api/status', 'warn');
    },
  },
  {
    name: 'history',
    desc: 'Recent commands',
    run: (_a, io) => {
      if (!io.history.length) return io.print('(empty)', 'dim');
      io.history.forEach((h, i) => io.print(`${String(i + 1).padStart(3)}  ${h}`, 'dim'));
    },
  },
  {
    name: 'banner',
    desc: 'Print the wordmark',
    run: (_a, io) => printBanner(io),
  },
  {
    name: 'clear',
    desc: 'Clear the screen',
    run: (_a, io) => io.clear(),
  },

  // ---- easter eggs (hidden from help) ----
  {
    name: 'sudo',
    desc: 'hidden',
    hidden: true,
    run: (args, io) => io.print(args.length ? 'nice try.' : 'nice try. (and you forgot the command)', 'warn'),
  },
  {
    name: 'exit',
    desc: 'hidden',
    hidden: true,
    run: (_a, io) => io.print('there is no exit from the void :)', 'dim'),
  },
  {
    name: 'stars',
    desc: 'hidden',
    hidden: true,
    run: (_a, io) => {
      if (reduced()) return io.print('✦ hyperspace disabled (reduced-motion)', 'dim');
      window.dispatchEvent(new CustomEvent('console:stars'));
      io.print('✦ engaging hyperspace…', 'acc');
    },
  },
  {
    name: 'matrix',
    desc: 'hidden',
    hidden: true,
    run: async (_a, io) => {
      const cols = Math.min(42, Math.floor((window.innerWidth || 600) / 10));
      const rows = 12;
      const frame = () =>
        Array.from({ length: rows }, () => Array.from({ length: cols }, glyph).join('')).join('\n');
      const pre = el('pre', 'term__matrix') as HTMLPreElement;
      io.node(pre);
      if (reduced()) {
        pre.textContent = frame();
        io.print('(reduced-motion: animation skipped)', 'dim');
        return;
      }
      const end = performance.now() + 3600;
      await new Promise<void>((resolve) => {
        const id = window.setInterval(() => {
          if (io.signal.aborted || performance.now() > end) {
            window.clearInterval(id);
            resolve();
            return;
          }
          pre.textContent = frame();
        }, 90);
      });
      io.print('wake up.', 'dim');
    },
  },
];
