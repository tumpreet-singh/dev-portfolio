// Drives <console-terminal> end-to-end.
import { chromium } from 'playwright';

const base = process.argv[2] || 'http://localhost:4399';
const shot = process.argv[3];
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
let failures = 0;
const ok = (c, m) => {
  console.log((c ? 'PASS ' : 'FAIL ') + m);
  if (!c) failures++;
};

await page.goto(base + '/', { waitUntil: 'networkidle' });
// Interact to force immediate hydration, then wait for the live input.
await page.click('.term__well');
await page.waitForSelector('.term__input', { timeout: 8000 });
await page.waitForTimeout(400); // let boot finish

const out = () => page.textContent('.term__output');
const run = async (cmd) => {
  await page.fill('.term__input', cmd);
  await page.press('.term__input', 'Enter');
  await page.waitForTimeout(120);
};

// boot banner present
ok(/deep-space link established/.test(await out()), 'boot banner rendered');

await run('help');
ok(/whoami/.test(await out()) && /projects/.test(await out()), 'help lists commands');

await run('curl /api/status');
const o1 = await out();
ok(/"status"/.test(o1) && /nominal/.test(o1) && /p50_turn_latency_ms/.test(o1), 'curl /api/status returns JSON');

await run('projects');
ok(/Switchboard/.test(await out()) && /Prism/.test(await out()), 'projects lists systems');

await run('theme amber');
ok((await page.getAttribute('html', 'data-theme')) === 'amber', 'theme amber applied');

await run('definitely-not-a-command');
ok(/command not found/.test(await out()), 'unknown command handled');

// tab-complete
await page.fill('.term__input', 'ski');
await page.press('.term__input', 'Tab');
ok((await page.inputValue('.term__input')) === 'skills ', 'tab-completes command');
await page.fill('.term__input', '');

// history recall
await page.press('.term__input', 'ArrowUp');
ok((await page.inputValue('.term__input')).length > 0, 'history recall (ArrowUp)');
await page.fill('.term__input', '');

// screenshot a rich state before clearing
await run('theme deep-space');
await run('skills');
if (shot) await page.locator('console-terminal').screenshot({ path: shot });

await run('clear');
const rowsAfterClear = await page.locator('.term__output .term__row').count();
ok(rowsAfterClear <= 1, `clear empties output (${rowsAfterClear} rows)`);

// aria-live region present for screen readers
ok((await page.getAttribute('.term__output', 'aria-live')) === 'polite', 'output is an aria-live log');

await browser.close();
console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
