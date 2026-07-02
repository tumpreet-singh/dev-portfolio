// Verify starfield: draws stars in both modes; animates only when motion allowed;
// goes fully static under prefers-reduced-motion.
import { chromium } from 'playwright';

const base = process.argv[2] || 'http://localhost:4399';
const browser = await chromium.launch();
let failures = 0;
const ok = (c, m) => {
  console.log((c ? 'PASS ' : 'FAIL ') + m);
  if (!c) failures++;
};

// signature of the canvas: (#nonTransparentPixels, cheap checksum)
const sample = (page) =>
  page.evaluate(() => {
    const c = document.querySelector('star-field canvas');
    if (!c) return { drawn: 0, sum: 0 };
    const cx = c.getContext('2d');
    const { data } = cx.getImageData(0, 0, c.width, c.height);
    let drawn = 0,
      sum = 0;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] > 0) {
        drawn++;
        sum = (sum + data[i] * ((i >> 2) % 97)) >>> 0;
      }
    }
    return { drawn, sum };
  });

for (const reduce of [false, true]) {
  const ctx = await browser.newContext({
    viewport: { width: 1000, height: 700 },
    deviceScaleFactor: 1,
    reducedMotion: reduce ? 'reduce' : 'no-preference',
  });
  const page = await ctx.newPage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(300);
  const a = await sample(page);
  await page.waitForTimeout(900);
  const b = await sample(page);
  const label = reduce ? 'reduced-motion' : 'normal';
  ok(a.drawn > 50, `[${label}] stars drawn (${a.drawn} px)`);
  if (reduce) ok(a.sum === b.sum, `[${label}] frame is STATIC (no animation)`);
  else ok(a.sum !== b.sum, `[${label}] frame ANIMATES between samples`);
  await ctx.close();
}

await browser.close();
console.log(failures === 0 ? '\nALL PASS' : `\n${failures} FAILURE(S)`);
process.exit(failures === 0 ? 0 : 1);
