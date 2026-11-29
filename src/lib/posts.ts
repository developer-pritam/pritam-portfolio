import { getCollection, type CollectionEntry } from 'astro:content';
import { existsSync } from 'node:fs';

/** A note's share thumbnail, drawn by scripts/og-notes.mjs into public/og/<slug>.png. */
export const noteImage = (id: string) => (existsSync(`public/og/${id}.png`) ? `/og/${id}.png` : undefined);

export type Post = CollectionEntry<'work'> & { data: { published: Date } };

/** Every work entry with a `published` date is a blog post, newest first. */
export async function getPosts(): Promise<Post[]> {
  const all = await getCollection('work', ({ data }) => Boolean(data.published));
  return (all as Post[]).sort((a, b) => b.data.published.valueOf() - a.data.published.valueOf());
}

export const postUrl = (id: string) => `/blog/${id}`;

export type Note = CollectionEntry<'notes'>;
export const noteDate = (n: Note) => n.data.published ?? n.data.updated;

/** Reel cheat sheets. `all` includes unlisted ones (they still get a page, just no listing). */
export async function getNotes({ all = false } = {}): Promise<Note[]> {
  const notes = await getCollection('notes', ({ data }) => all || !data.unlisted);
  return notes.sort((a, b) => noteDate(b).valueOf() - noteDate(a).valueOf());
}

export const noteMinutes = (n: Note) =>
  readingMinutes([n.data.intro, ...n.data.items.flatMap((i) => [i.title, ...i.points, i.quote?.text ?? '']), n.data.closing ?? ''].join(' '));

/** One list for /blog and RSS: project posts and notes, newest first. */
export type FeedItem = { id: string; title: string; summary: string; date: Date; tags: string[]; minutes: number; kind: 'build' | 'note'; post?: Post; cover?: { big: string; label: string }; image?: string };
export async function getFeed(): Promise<FeedItem[]> {
  const [posts, notes] = await Promise.all([getPosts(), getNotes()]);
  const items: FeedItem[] = [
    ...posts.map((p) => ({ id: p.id, title: p.data.headline ?? p.data.title, summary: p.data.summary, date: p.data.published, tags: p.data.tags, minutes: readingMinutes(p.body), kind: 'build' as const, post: p })),
    ...notes.map((n) => ({ id: n.id, title: n.data.title, summary: n.data.description ?? n.data.intro, date: noteDate(n), tags: n.data.tags, minutes: noteMinutes(n), kind: 'note' as const, cover: n.data.cover ?? { big: String(n.data.items.length), label: 'points' }, image: noteImage(n.id) })),
  ];
  return items.sort((a, b) => b.date.valueOf() - a.date.valueOf());
}

/** Reading time at ~220 words per minute, from the raw Markdown body. */
export function readingMinutes(body: string | undefined): number {
  const words = (body ?? '').replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export const formatDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
