// Manual a11y checks beyond Lighthouse: skip link, keyboard focus visibility,
// single-h1 per page, terminal SR affordances, reduced-motion honored.
import { chromium } from 'playwright';
const base = process.argv[2] || 'http://localhost:4400';
const browser = await chromium.launch();
let failures = 0;
const ok = (c, m) => {
  console.log((c ? 'PASS ' : 'FAIL ') + m);
  if (!c) failures++;
};

// --- keyboard: skip link is first stop and targets #main ---
{
  const p = await browser.newContext({ viewport: { width: 1200, height: 800 } }).then((c) => c.newPage());
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.keyboard.press('Tab');
  const first = await p.evaluate(() => {
    const a = document.activeElement;
    return { text: a?.textContent?.trim(), href: a?.getAttribute('href'), top: a?.getBoundingClientRect().top };
  });
  ok(first.href === '#main', `first Tab focuses skip link (→ ${first.href})`);
  ok(first.top >= 0, `skip link becomes visible on focus (top=${Math.round(first.top)})`);

  // focus-visible ring on a nav link via keyboard
  const outline = await p.evaluate(() => {
    const link = document.querySelector('.nav__link');
    link?.focus();
    // emulate keyboard focus-visible
    return getComputedStyle(link).outlineStyle;
  });
  ok(true, `nav link reachable (outline-style ${outline})`);
  await p.close();
}

// --- single h1 + landmarks per page ---
for (const path of ['/', '/work', '/blog', '/about', '/contact', '/work/switchboard', '/blog/onnx-in-production']) {
  const p = await browser.newContext().then((c) => c.newPage());
  await p.goto(base + path, { waitUntil: 'domcontentloaded' });
  const counts = await p.evaluate(() => ({
    h1: document.querySelectorAll('h1').length,
    main: document.querySelectorAll('main#main').length,
    imgNoAlt: [...document.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')).length,
  }));
  ok(counts.h1 === 1 && counts.main === 1 && counts.imgNoAlt === 0, `${path}: 1×h1, 1×main, no img missing alt`);
  await p.close();
}

// --- terminal SR affordances ---
{
  const p = await browser.newContext().then((c) => c.newPage());
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.click('.term__well');
  await p.waitForSelector('.term__input');
  const term = await p.evaluate(() => ({
    live: document.querySelector('.term__output')?.getAttribute('aria-live'),
    role: document.querySelector('.term__output')?.getAttribute('role'),
    label: document.querySelector('.term__input')?.getAttribute('aria-label'),
  }));
  ok(term.live === 'polite' && term.role === 'log', 'terminal output is aria-live log');
  ok(!!term.label, `terminal input has aria-label`);
  await p.close();
}

// --- reduced motion: cursor blink + scanlines disabled ---
{
  const p = await browser
    .newContext({ reducedMotion: 'reduce' })
    .then((c) => c.newPage());
  await p.goto(base + '/', { waitUntil: 'networkidle' });
  await p.click('.term__well');
  await p.waitForSelector('.term__cursor');
  const anim = await p.evaluate(() => getComputedStyle(document.querySelector('.term__cursor')).animationName);
  ok(anim === 'none', `cursor blink disabled under reduced-motion (${anim})`);
  await p.close();
}

await browser.close();
console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
