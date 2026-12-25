import fs from 'node:fs';
import path from 'node:path';
import type { CollectionEntry } from 'astro:content';
import manifest from '../data/media.json';

const pub = path.join(process.cwd(), 'public');
const exists = (rel: string) => fs.existsSync(path.join(pub, rel));
const files = manifest.files as Record<string, string>;

/**
 * URL of a file on the media bucket (videos, posters, blog thumbnails), or undefined when it was never uploaded.
 * src/data/media.json is written by scripts/media-push.mjs; the short hash busts caches when a file is replaced.
 */
export const mediaUrl = (key: string): string | undefined => (files[key] ? `${manifest.base}/${key}?v=${files[key]}` : undefined);

/**
 * Resolves the poster image and hover video for a station at build time.
 * Order: explicit `image` → brag video poster → captured screenshot (public/shots/<id>.png) → none.
 * Missing files simply yield `undefined`, so a card never points at a broken asset.
 */
export function mediaFor(entry: CollectionEntry<'work'>): { poster?: string; video?: string; vertical: boolean; designed: boolean } {
  const out: { poster?: string; video?: string; vertical: boolean; designed: boolean } = { vertical: false, designed: false };
  if (entry.data.video) {
    out.poster = mediaUrl(`brag/${entry.data.video}/brag.jpg`);
    out.video = mediaUrl(`brag/${entry.data.video}/brag.mp4`);
    // Every brag video is 16:9 now (the two early 9:16 ones were re-rendered wide on 2026-11-30). List a slug here
    // if a vertical one is ever added: cards then show it whole instead of cropping it.
    out.vertical = ([] as string[]).includes(entry.data.video);
  }
  // `designed`: a poster made for a card (a video's poster or an explicit image). A raw screenshot is fine at the top
  // of the project's own page but too busy for a card, so lists show those projects as plain rows.
  out.designed = Boolean(out.poster);
  if (!out.poster && exists(`shots/${entry.id}.png`)) out.poster = `/shots/${entry.id}.png`;
  if (entry.data.image) {
    out.poster = entry.data.image;
    out.designed = true;
  }
  return out;
}
