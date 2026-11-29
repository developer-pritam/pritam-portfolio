// Uploads the site's heavy media to Cloudflare R2 (bucket pritam-portfolio-media → https://media.developerpritam.com)
// and writes src/data/media.json, the list the site builds its URLs from. Videos, posters and blog thumbnails are
// NOT in git: this folder layout is the source, R2 is where the site reads them.
//
//   media/brag/<slug>/{brag.mp4,brag.jpg,brag-features-reel.mp4,brag-features-reel.jpg}  →  brag/<slug>/<file>
//   media/og/<slug>.png   (drawn by scripts/og-notes.mjs)                                 →  og/<slug>.png
//
// Run: npm run media   (draws thumbnails, then uploads what changed). Needs a wrangler login for the account that
// owns the bucket (CLOUDFLARE_ACCOUNT_ID). Only files whose content changed are uploaded; nothing is removed from R2.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BUCKET = 'pritam-portfolio-media';
const BASE = 'https://media.developerpritam.com';
const root = process.cwd();
const manifestPath = join(root, 'src/data/media.json');
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : { base: BASE, files: {} };
manifest.base = BASE;
const types = { mp4: 'video/mp4', jpg: 'image/jpeg', png: 'image/png' };
const keepBrag = ['brag.mp4', 'brag.jpg', 'brag-features-reel.mp4', 'brag-features-reel.jpg'];

const local = []; // [key, path]
const brag = join(root, 'media/brag');
if (existsSync(brag))
  for (const slug of readdirSync(brag)) {
    if (!statSync(join(brag, slug)).isDirectory()) continue;
    for (const f of keepBrag) if (existsSync(join(brag, slug, f))) local.push([`brag/${slug}/${f}`, join(brag, slug, f)]);
  }
const og = join(root, 'media/og');
if (existsSync(og)) for (const f of readdirSync(og).filter((x) => x.endsWith('.png'))) local.push([`og/${f}`, join(og, f)]);

let up = 0;
for (const [key, file] of local) {
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 12);
  if (manifest.files[key] === hash) continue;
  process.stderr.write(`upload ${key}\n`);
  execFileSync('npx', ['wrangler', 'r2', 'object', 'put', `${BUCKET}/${key}`, '--file', file, '--remote', '--content-type', types[key.split('.').pop()], '--cache-control', 'public, max-age=31536000, immutable'], { stdio: ['ignore', 'ignore', 'inherit'] });
  manifest.files[key] = hash;
  up++;
  writeFileSync(manifestPath, JSON.stringify({ base: manifest.base, files: Object.fromEntries(Object.entries(manifest.files).sort()) }, null, 2) + '\n');
}
writeFileSync(manifestPath, JSON.stringify({ base: manifest.base, files: Object.fromEntries(Object.entries(manifest.files).sort()) }, null, 2) + '\n');
console.log(`media-push: uploaded ${up}, ${Object.keys(manifest.files).length} files listed in src/data/media.json`);
