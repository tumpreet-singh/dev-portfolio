# dev.tumpreet.com

> **A brutalist systems console, adrift in deep space.**
> The developer-focused portfolio of Tumpreet Singh — backend-focused full-stack
> engineer who also ships AI/ML. Separate from the client/marketing portfolio;
> this one is built to earn respect from people who read code.

The site behaves like the operator console of a deep-space vessel: raw
instrument-panel UI, monospace readouts, hard edges — with a living starfield
outside the viewport and a **real, working terminal** as the hero.

## Stack

| Layer | Choice |
|---|---|
| Framework | **Astro** (static output, zero JS by default) |
| Interactivity | **Vanilla TS** custom elements (terminal, starfield, theme) — no UI framework |
| Content | **Astro Content Collections + MDX** (`projects`, `blog`) |
| Styling | **Hand-written CSS + design tokens** (no Tailwind) |
| Motion | CSS + native cross-document **View Transitions** (zero JS) |
| Starfield | `<canvas>` 2D (no WebGL) |
| OG images | **satori + resvg** (per-page, at build) |
| Fonts | Self-hosted, subset: **Archivo Expanded** (instanced) + **JetBrains Mono** |
| Deploy | Static → **Cloudflare Pages** |

## Develop

```bash
pnpm install
pnpm dev        # http://localhost:4321
pnpm build      # → dist/  (generates sitemap, RSS, OG images)
pnpm preview    # serve the built dist/
pnpm check      # astro type-check
```

Node is pinned in `.nvmrc`. Package manager is pnpm.

### Dev utilities (`scripts/`, Playwright-based)

```bash
node scripts/shot.mjs <url> <out.png> [w] [h] [full|view] [mobile]
node scripts/check-terminal.mjs http://localhost:4400   # terminal E2E
node scripts/check-stars.mjs    http://localhost:4400   # starfield motion/static
node scripts/check-filter.mjs   http://localhost:4400   # /work CSS filter
node scripts/check-a11y.mjs     http://localhost:4400   # keyboard/SR/reduced-motion
```

## Structure

```
src/
├─ config/site.ts        # ← single source of truth (domain, links, themes, features)
├─ data/                 # systems.ts (projects metadata), skills.ts
├─ content/              # projects/*.mdx (case studies), blog/*.mdx (logs)
├─ components/           # Nav, StatusBar, Panel, ProjectCard, Diagram, Terminal, JsonLd
│  └─ terminal/          # types, registry (commands), terminal (custom element)
├─ layouts/              # Base.astro, Post.astro
├─ scripts/              # ui.ts, starfield.ts, terminal-loader.ts, code-copy.ts (client)
├─ lib/                  # og.ts, terminal-data.ts, content.ts, build.ts
├─ pages/                # index, work/*, blog/*, about, uses, contact, 404, rss.xml, og/*
└─ styles/               # tokens, base, utilities, prose, terminal, fonts (global.css bundles)
```

## Deploy — Cloudflare Pages

**Option A — Git integration (recommended):** connect the repo in the Cloudflare
dashboard → Pages, then:

- Build command: `pnpm build`
- Build output directory: `dist`
- Node version: match `.nvmrc`

**Option B — direct upload:**

```bash
pnpm build
npx wrangler pages deploy dist   # requires `wrangler login` first
```

### Wire the `dev.` subdomain

In the Pages project → **Custom domains** → add `dev.tumpreet.com`. Cloudflare
creates the CNAME automatically if the zone is on Cloudflare DNS; otherwise add a
`CNAME dev → <project>.pages.dev`. Update the origin in **one** place if the
domain ever changes: `src/config/site.ts` (`SITE.origin`) and `astro.config.mjs`
(`site`).

Vercel/Netlify also work — the build is pure static (`dist/`).

## OPEN ITEMS — fill these in

All placeholders live in a few obvious spots:

1. **Domain** — `dev.tumpreet.com` (set in `astro.config.mjs` + `src/config/site.ts`).
2. **Socials** — real GitHub / LinkedIn / X in `src/config/site.ts` → `LINKS` (currently placeholders).
3. **Repo / demo URLs** — per system in `src/data/systems.ts` (`repo`, `demo` are `undefined` → shown as "soon").
4. **Headshot** — replace `public/headshot-placeholder.svg` with a real photo (`FEATURES.headshot` in config).
5. **Resume** — off (`FEATURES.resume = false`); flip on and add the PDF when ready.
6. **Analytics** — none (per choice). Add a script tag in `Base.astro` if you want Plausible/Umami later.
7. **Themes** — `deep-space` (default) + `amber` + `mono` (`THEMES` in config; `theme <name>` in the console).

## Verified

- Lighthouse **mobile 100 / 100 / 100 / 100** (Perf / A11y / Best-Practices / SEO) on home and posts.
- `/` ships ~12KB JS (incl. lazy terminal chunk); content routes ~5KB. Total `/` transfer ~115KB.
- WCAG AA contrast across all three themes; keyboard + screen-reader usable terminal; reduced-motion honored.
