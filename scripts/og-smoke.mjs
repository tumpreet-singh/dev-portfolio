import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const reg = readFileSync(root + 'src/lib/og-fonts/JetBrainsMono-Regular.ttf');
const bold = readFileSync(root + 'src/lib/og-fonts/JetBrainsMono-Bold.ttf');

const svg = await satori(
  {
    type: 'div',
    props: {
      style: {
        width: '1200px',
        height: '630px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#06070A',
        color: '#5EF6A8',
        fontFamily: 'JetBrains Mono',
        fontSize: '64px',
        fontWeight: 700,
      },
      children: 'satori + resvg OK',
    },
  },
  {
    width: 1200,
    height: 630,
    fonts: [
      { name: 'JetBrains Mono', data: reg, weight: 400, style: 'normal' },
      { name: 'JetBrains Mono', data: bold, weight: 700, style: 'normal' },
    ],
  }
);
const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
writeFileSync(process.argv[2], png);
console.log('OK png bytes:', png.length);
