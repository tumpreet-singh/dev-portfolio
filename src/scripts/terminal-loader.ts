/**
 * Lazily upgrade <console-terminal> (§7.4). The interactive module is a separate
 * chunk, dynamically imported. On touch/idle it waits so it never competes with
 * first paint; a tap/focus loads it immediately.
 */
const el = document.querySelector('console-terminal');

if (el && !customElements.get('console-terminal')) {
  let loaded = false;

  const importNow = () => import('../components/terminal/terminal.ts');

  const idleImport = () => {
    if ('requestIdleCallback' in window) {
      (window as Window & typeof globalThis).requestIdleCallback(() => importNow(), { timeout: 1800 });
    } else {
      setTimeout(importNow, 200);
    }
  };

  const load = (immediate: boolean) => {
    if (loaded) return;
    loaded = true;
    io.disconnect();
    el.removeEventListener('pointerdown', onInteract);
    el.removeEventListener('focusin', onInteract);
    immediate ? importNow() : idleImport();
  };

  const onInteract = () => load(true);

  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) load(false);
    },
    { rootMargin: '250px' }
  );
  io.observe(el);
  el.addEventListener('pointerdown', onInteract, { once: true });
  el.addEventListener('focusin', onInteract, { once: true });
}

export {};
