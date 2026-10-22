// Copies only the final deliverables of each brag video into public/media/brag/<slug>/
// so the site never ships plans, compositions or node_modules from media/brag.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const src = join(process.cwd(), 'media', 'brag');
const dest = join(process.cwd(), 'public', 'media', 'brag');
const keep = ['brag.mp4', 'brag.jpg', 'share-copy.txt', 'brag-features-reel.mp4', 'brag-features-reel.jpg'];

if (!existsSync(src)) {
  console.log('sync-media: no media/brag directory, nothing to copy');
  process.exit(0);
}

let copied = 0;
for (const slug of readdirSync(src)) {
  const dir = join(src, slug);
  if (!statSync(dir).isDirectory()) continue;
  for (const file of keep) {
    const from = join(dir, file);
    if (!existsSync(from)) continue;
    mkdirSync(join(dest, slug), { recursive: true });
    cpSync(from, join(dest, slug, file));
    copied++;
  }
}
console.log(`sync-media: copied ${copied} files into public/media/brag`);
