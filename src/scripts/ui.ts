/**
 * Site-wide UI glue — the only always-on script (besides the lazy starfield +
 * terminal islands). Kept tiny and dependency-free: theme manager, nav toggle,
 * live status-bar clock. Exposed on `window.__console` so the terminal's
 * `theme` command can reuse the same logic (single source of truth).
 */

const THEMES = ['deep-space', 'amber', 'mono'] as const;
type Theme = (typeof THEMES)[number];
const STORAGE_KEY = 'console-theme';

function currentTheme(): Theme {
  const t = document.documentElement.dataset.theme as Theme | undefined;
  return t && (THEMES as readonly string[]).includes(t) ? t : 'deep-space';
}

function applyTheme(t: Theme): void {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem(STORAGE_KEY, t);
  } catch {
    /* private mode — ignore */
  }
  window.dispatchEvent(new CustomEvent('themechange', { detail: t }));
}

function setTheme(name: string): boolean {
  if ((THEMES as readonly string[]).includes(name)) {
    applyTheme(name as Theme);
    return true;
  }
  return false;
}

function cycleTheme(): Theme {
  const next = THEMES[(THEMES.indexOf(currentTheme()) + 1) % THEMES.length];
  applyTheme(next);
  return next;
}

declare global {
  interface Window {
    __console?: {
      themes: readonly string[];
      currentTheme: () => string;
      setTheme: (name: string) => boolean;
      cycleTheme: () => string;
    };
  }
}

window.__console = { themes: THEMES, currentTheme, setTheme, cycleTheme };

// ---- Nav: mobile disclosure ------------------------------------------------
const navToggle = document.querySelector<HTMLButtonElement>('[data-nav-toggle]');
const navMenu = document.querySelector<HTMLElement>('[data-nav-menu]');
navToggle?.addEventListener('click', () => {
  const open = navToggle.getAttribute('aria-expanded') === 'true';
  navToggle.setAttribute('aria-expanded', String(!open));
  navMenu?.toggleAttribute('data-open', !open);
});
// Close the mobile menu after following a link.
navMenu?.addEventListener('click', (e) => {
  if ((e.target as HTMLElement).closest('a') && navToggle?.getAttribute('aria-expanded') === 'true') {
    navToggle.setAttribute('aria-expanded', 'false');
    navMenu.removeAttribute('data-open');
  }
});

// ---- Theme toggle button ---------------------------------------------------
document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => cycleTheme());

// ---- Status-bar live clock -------------------------------------------------
const clock = document.querySelector<HTMLElement>('[data-clock]');
if (clock) {
  const tz = clock.dataset.tz || undefined;
  const fmt = new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: tz,
  });
  const tick = () => {
    clock.textContent = fmt.format(new Date());
  };
  tick();
  window.setInterval(tick, 1000);
}

export {};
