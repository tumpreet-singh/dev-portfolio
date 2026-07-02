/**
 * Single source of truth for site-wide identity, links, and the OPEN ITEMS
 * from the build spec (§14). Change values here; everything else imports them.
 */

export const SITE = {
  domain: 'dev.tumpreet.com',
  origin: 'https://dev.tumpreet.com', // keep in sync with astro.config.mjs `site`
  name: 'Tumpreet Singh',
  handle: 'tumpreet',
  user: 'singh', // shell user shown in the terminal title bar
  host: 'console',
  role: 'Backend-focused full-stack engineer · AI/ML',
  // Hero + /about portrait. Swap this file (or point at a new one) for the real photo.
  headshot: '/headshot-placeholder.svg',
  thesis:
    'I build the real-time backend systems and the ML that make AI products actually work in production — plus the tooling around them.',
  // Instrument-panel flavor for the status bar (§5.4). Adjust to taste.
  timezone: 'Asia/Kolkata',
  coords: { lat: '30.9°N', lon: '75.8°E', sys: 'SYS.01' },
} as const;

/**
 * OPEN ITEM #2 — real socials/links. These are PLACEHOLDERS.
 * Fill in the real handles and everything (terminal `contact`, /contact,
 * footer, JSON-LD) updates from here.
 */
export const LINKS = {
  email: 'tumpreet@aitoflo.com',
  github: 'https://github.com/tumpreet', // TODO: confirm handle
  linkedin: 'https://www.linkedin.com/in/tumpreet', // TODO: confirm handle
  x: 'https://x.com/tumpreet', // TODO: confirm handle
} as const;

/** Available terminal/site themes (OPEN ITEM #7 — deep-space default + amber + mono). */
export const THEMES = ['deep-space', 'amber', 'mono'] as const;
export type ThemeName = (typeof THEMES)[number];
export const DEFAULT_THEME: ThemeName = 'deep-space';

/** OPEN ITEM #4/#5 — headshot yes, resume/CV no (for now). */
export const FEATURES = {
  headshot: true,
  resume: false,
  analytics: false, // OPEN ITEM #6 — none
} as const;
