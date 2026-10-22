import fs from 'node:fs';
import path from 'node:path';
import type { CollectionEntry } from 'astro:content';

const pub = path.join(process.cwd(), 'public');
const exists = (rel: string) => fs.existsSync(path.join(pub, rel));

/**
 * Resolves the poster image and hover video for a station at build time.
 * Order: explicit `image` → brag video poster → captured screenshot (public/shots/<id>.png) → none.
 * Missing files simply yield `undefined`, so a card never points at a broken asset.
 */
export function mediaFor(entry: CollectionEntry<'work'>): { poster?: string; video?: string; vertical: boolean } {
  const out: { poster?: string; video?: string; vertical: boolean } = { vertical: false };
  if (entry.data.video) {
    const base = `media/brag/${entry.data.video}`;
    if (exists(`${base}/brag.jpg`)) out.poster = `/${base}/brag.jpg`;
    if (exists(`${base}/brag.mp4`)) out.video = `/${base}/brag.mp4`;
    // The two early videos were rendered 9:16.
    out.vertical = ['prompt-deploy', 'marriage-biodata'].includes(entry.data.video);
  }
  if (!out.poster && exists(`shots/${entry.id}.png`)) out.poster = `/shots/${entry.id}.png`;
  if (entry.data.image) out.poster = entry.data.image;
  return out;
}
