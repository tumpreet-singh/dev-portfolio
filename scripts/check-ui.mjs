// Interaction smoke test for the shell island (theme cycle + mobile menu).
import { chromium, devices } from 'playwright';

const base = process.argv[2] || 'http://localhost:4399';
const out = process.argv[3] || '.';
const browser = await chromium.launch();
let failures = 0;
const ok = (cond, msg) => {
  console.log((cond ? 'PASS ' : 'FAIL ') + msg);
  if (!cond) failures++;
};

// --- Theme cycle (desktop) ---
{
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const before = await p.getAttribute('html', 'data-theme');
  await p.click('[data-theme-toggle]');
  const after1 = await p.getAttribute('html', 'data-theme');
  await p.click('[data-theme-toggle]');
  const after2 = await p.getAttribute('html', 'data-theme');
  ok(before === 'deep-space', `initial theme = ${before}`);
  ok(after1 === 'amber', `after 1 click = ${after1}`);
  ok(after2 === 'mono', `after 2 clicks = ${after2}`);
  await p.screenshot({ path: out + '/theme-amber.png', fullPage: false }).catch(() => {});
  await ctx.close();
}

// --- Mobile menu disclosure ---
{
  const ctx = await browser.newContext(devices['Pixel 7']);
  const p = await ctx.newPage();
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  const openBefore = await p.getAttribute('[data-nav-menu]', 'data-open');
  await p.click('[data-nav-toggle]');
  const expanded = await p.getAttribute('[data-nav-toggle]', 'aria-expanded');
  const visible = await p.isVisible('.nav__menu a[href="/work"]');
  ok(openBefore === null, 'menu closed on load');
  ok(expanded === 'true', `aria-expanded after tap = ${expanded}`);
  ok(visible, 'nav links visible after tap');
  await ctx.close();
}

await browser.close();
console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
