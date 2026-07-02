// Full-page screenshot with the terminal hydrated + booted.
import { chromium, devices } from 'playwright';
const [, , url, out, mobile = ''] = process.argv;
const browser = await chromium.launch();
const ctx = await browser.newContext(
  mobile === 'mobile' ? devices['Pixel 7'] : { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 }
);
const page = await ctx.newPage();
await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });
await page.evaluate(() => document.fonts?.ready).catch(() => {});
await page.click('.term__well').catch(() => {});
await page.waitForSelector('.term__input', { timeout: 8000 }).catch(() => {});
await page.waitForTimeout(900); // let the boot finish
await page.evaluate(() => window.scrollTo(0, 0));
await page.screenshot({ path: out, fullPage: true });
await browser.close();
console.log('shot ->', out);
