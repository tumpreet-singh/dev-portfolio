// Verify the zero-JS :has() tag filter on /work.
import { chromium } from 'playwright';
const base = process.argv[2] || 'http://localhost:4400';
const browser = await chromium.launch();
const page = await browser.newContext({ viewport: { width: 1200, height: 900 } }).then((c) => c.newPage());
let failures = 0;
const ok = (c, m) => {
  console.log((c ? 'PASS ' : 'FAIL ') + m);
  if (!c) failures++;
};

await page.goto(base + '/work', { waitUntil: 'networkidle' });
const visibleCount = () =>
  page.$$eval('.work__item', (els) => els.filter((e) => getComputedStyle(e).display !== 'none').length);

ok((await visibleCount()) === 6, `ALL shows 6 (${await visibleCount()})`);

// AI/ML matches by tag: Switchboard (voice-AI), Prism, Anvil.
await page.click('label[for="f-ai-ml"]');
ok((await visibleCount()) === 3, `AI/ML shows 3 by tag (${await visibleCount()})`);

await page.click('label[for="f-oss"]');
ok((await visibleCount()) === 1, `OSS shows 1 (${await visibleCount()})`);

await page.click('label[for="f-all"]');
ok((await visibleCount()) === 6, `back to ALL shows 6 (${await visibleCount()})`);

await browser.close();
console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
