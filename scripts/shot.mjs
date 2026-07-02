// Dev utility: screenshot a URL with Playwright/Chromium.
// Usage: node scripts/shot.mjs <url> <out.png> [width] [height] [full|view] [mobile]
import { chromium, devices } from 'playwright';

const [, , url, out, width = '1280', height = '900', mode = 'full', mobile = ''] = process.argv;

const browser = await chromium.launch();
const context = await browser.newContext(
  mobile === 'mobile'
    ? devices['Pixel 7']
    : { viewport: { width: +width, height: +height }, deviceScaleFactor: 2 }
);
const page = await context.newPage();
await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
// give webfonts a beat to swap in
await page.evaluate(() => document.fonts?.ready).catch(() => {});
await page.waitForTimeout(250);
await page.screenshot({ path: out, fullPage: mode === 'full' });
await browser.close();
console.log('shot ->', out);
