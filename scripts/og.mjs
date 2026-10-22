// Renders the default Open Graph image (1200×630) from an SVG. Run: node scripts/og.mjs
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const lines = [
  ['#4F8CFF', 'Products'],
  ['#B18CFF', 'Mac apps'],
  ['#2ED3E6', 'Dev tools'],
  ['#3DD68C', 'Games'],
  ['#FFC63D', 'Lab'],
  ['#FF5FA2', 'AI & Voice'],
  ['#FF7A1A', 'Lingopanda'],
];
const tracks = lines
  .map(([c], i) => {
    const y = 120 + i * 58;
    const x1 = 720 + (i % 3) * 20;
    return `<path d="M ${x1} ${y} H 1140" stroke="${c}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="${x1 + 140 + (i * 37) % 200}" cy="${y}" r="9" fill="#0d0f14" stroke="${c}" stroke-width="5"/>
      <circle cx="${x1 + 320 - (i * 23) % 120}" cy="${y}" r="9" fill="#0d0f14" stroke="${c}" stroke-width="5"/>`;
  })
  .join('');

const svg = `
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="#0d0f14"/>
  ${tracks}
  <g transform="translate(72 120)">
    <circle cx="28" cy="28" r="24" fill="none" stroke="#ff7a1a" stroke-width="8"/>
    <rect x="0" y="23" width="56" height="10" rx="5" fill="#0d0f14"/>
    <rect x="4" y="25" width="48" height="6" rx="3" fill="#f2f3f5"/>
    <circle cx="28" cy="28" r="6.5" fill="#ff7a1a"/>
  </g>
  <text x="150" y="162" font-family="Helvetica Neue, Arial, sans-serif" font-size="54" font-weight="500" fill="#f2f3f5" letter-spacing="-1">Developer <tspan font-weight="800">Pritam</tspan></text>
  <text x="72" y="290" font-family="Helvetica Neue, Arial, sans-serif" font-size="40" fill="#f2f3f5">Pritam Kumar · founding engineer</text>
  <text x="72" y="345" font-family="Helvetica Neue, Arial, sans-serif" font-size="30" fill="#9aa3b2">Edge backends · voice &amp; AI pipelines · Mac apps · games · ESP32</text>
  <text x="72" y="560" font-family="Menlo, monospace" font-size="22" fill="#ffb347">LINGOPANDA 3M+ DOWNLOADS · GCP PROFESSIONAL CLOUD ARCHITECT · NEW DELHI</text>
</svg>`;

const png = await sharp(Buffer.from(svg)).png().toBuffer();
writeFileSync('public/og-default.png', png);
console.log('wrote public/og-default.png');
