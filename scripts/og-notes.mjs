// Draws the share thumbnail (1200×630) for every note: media/og/<slug>.png (not in git; scripts/media-push.mjs
// uploads it to the media bucket, and `npm run media` runs both). It is the picture people see when the
// link is shared (WhatsApp, LinkedIn, X, Instagram DM) and the cover on /blog. Run: npm run og
// Needs Google Chrome (macOS path below, or CHROME=/path). Without Chrome it skips. A note is redrawn only when its JSON is newer than its PNG (--all redraws all).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const root = process.cwd();
const src = join(root, 'src/content/notes');
const out = join(root, 'media/og');
mkdirSync(out, { recursive: true });
if (!existsSync(chrome)) {
  console.log('og-notes: Chrome not found, nothing drawn');
  process.exit(0);
}
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const uri = (p) => 'file://' + resolve(root, p);
const all = process.argv.includes('--all');
let drawn = 0;

for (const f of readdirSync(src).filter((x) => x.endsWith('.json'))) {
  const slug = f.replace(/\.json$/, '');
  const png = join(out, `${slug}.png`);
  if (!all && existsSync(png) && statSync(png).mtimeMs > statSync(join(src, f)).mtimeMs && statSync(png).mtimeMs > statSync(new URL(import.meta.url).pathname).mtimeMs) continue;
  const d = JSON.parse(readFileSync(join(src, f), 'utf8'));
  const cover = d.cover ?? { big: String(d.items.length), label: 'points' };
  const size = d.title.length > 46 ? 62 : d.title.length > 30 ? 74 : 88;
  const bigSize = cover.big.length > 2 ? 210 : 290;
  const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:H;src:url('${uri('scripts/fonts/BricolageGrotesque.ttf')}');font-weight:200 800}
@font-face{font-family:M;src:url('${uri('scripts/fonts/JetBrainsMono.ttf')}');font-weight:100 800}
*{box-sizing:border-box;margin:0}
html,body{width:1200px;height:630px;overflow:hidden;background:#111;color:#fff;font-family:H}
.wrap{display:flex;width:1200px;height:630px}
.panel{flex:0 0 430px;background:radial-gradient(circle,rgba(17,17,17,.16) 2px,transparent 2.6px) 0 0/30px 30px,#5ec4ff;color:#111;display:flex;flex-direction:column;justify-content:flex-end;padding:44px 46px}
.big{font-weight:800;font-size:${bigSize}px;line-height:.8;letter-spacing:-.06em}
.word{font-family:M;font-weight:800;font-size:34px;letter-spacing:.06em;text-transform:uppercase;margin-top:26px}
.main{flex:1;display:flex;flex-direction:column;justify-content:space-between;padding:52px 56px 46px;background:radial-gradient(circle,rgba(94,196,255,.2) 1.8px,transparent 2.4px) 0 0/30px 30px,radial-gradient(ellipse at 60% 20%,#18263a,#111 70%)}
.kick{font-family:M;font-weight:700;font-size:24px;letter-spacing:.14em;text-transform:uppercase;color:#5ec4ff}
h1{font-weight:800;font-size:${size}px;line-height:1.02;letter-spacing:-.035em;text-wrap:balance;margin-top:22px}
.by{display:flex;align-items:center;gap:18px}
.by img.me{width:76px;height:76px;border-radius:50%;box-shadow:0 0 0 4px #111,0 0 0 7px #5ec4ff}
.by b{display:block;font-size:30px;font-weight:800;letter-spacing:-.01em}
.by span{font-family:M;font-size:22px;color:#9aa6b5}
.by img.dp{width:64px;height:64px;border-radius:50%;margin-left:auto}
</style><div class="wrap"><div class="panel"><div class="big">${esc(cover.big)}</div><div class="word">${esc(cover.label)}</div></div>
<div class="main"><div><div class="kick">Cheat sheet</div><h1>${esc(d.title)}</h1></div>
<div class="by"><img class="me" src="${uri('public/pritam.jpg')}"><div><b>Pritam Kumar</b><span>developerpritam.com</span></div><img class="dp" src="${uri('public/logo-dp-512.png')}"></div></div></div>`;
  const page = join(tmpdir(), `og-${slug}.html`);
  writeFileSync(page, html);
  execFileSync(chrome, ['--headless=new', '--hide-scrollbars', '--force-device-scale-factor=1', `--screenshot=${png}`, '--window-size=1200,630', '--virtual-time-budget=2000', 'file://' + page], { stdio: 'ignore', timeout: 60000 });
  drawn++;
}
console.log(`og-notes: drew ${drawn} thumbnail(s) into media/og`);
