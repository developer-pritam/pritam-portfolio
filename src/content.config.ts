import { defineCollection, z } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { lineOrder, type LineId } from './data/site';

const lineIds = lineOrder as unknown as [LineId, ...LineId[]];
const spec = z.object({ label: z.string(), value: z.string() });

/**
 * One entry per project. The schema enforces the publishing rule:
 * private products and company work describe features only; a `stack`
 * list is allowed only when `visibility` is `public`.
 */
const work = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/work' }),
  schema: z
    .object({
      title: z.string(),
      short: z.string().optional(), // shorter name for tight spots, when the title is long
      code: z.string(), // internal reference, e.g. P-01 (no longer shown on the site)
      summary: z.string(), // one line, no marketing filler
      line: z.enum(lineIds), // the kind of project (see `lines` in src/data/site.ts)
      alsoOn: z.array(z.enum(lineIds)).default([]), // other kinds it touches (no longer shown on the site)
      visibility: z.enum(['public', 'private', 'company']),
      status: z.enum(['live', 'shipped', 'beta', 'wip', 'archived']),
      year: z.number().int(),
      live: z.url().optional(),
      repo: z.url().optional(),
      npm: z.url().optional(),
      stack: z.array(z.string()).optional(),
      spec: z.array(spec).default([]), // checkable facts: a number, a date, a version
      video: z.string().optional(), // folder name under /media/brag/
      image: z.string().optional(), // explicit poster path under /public
      featured: z.boolean().default(false),
      onMap: z.boolean().default(true), // unused since the home map was removed
      order: z.number().default(100),
      // Blog post fields: an entry with `published` is a post at /blog/<id>.
      headline: z.string().optional(), // article title; falls back to `title`
      published: z.coerce.date().optional(),
      updated: z.coerce.date().optional(),
      tags: z.array(z.string()).default([]),
    })
    .refine((d) => d.visibility === 'public' || !d.stack?.length, {
      message: 'Only public entries may list a tech stack (private products and company work: features only).',
      path: ['stack'],
    }),
});

const archive = defineCollection({
  loader: file('./src/content/archive/archive.json'),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    year: z.number().int(),
    live: z.url().optional(),
    repo: z.url().optional(),
    note: z.string().optional(),
  }),
});

/**
 * Notes: cheat sheets and write-ups that go with a reel (sent by comment → DM, linked from the video's description).
 * One JSON file per note in src/content/notes/<slug>.json, served at /blog/<slug>. The reel pipeline writes these.
 * Every point must trace to a source; quotes only when word-for-word.
 */
const notes = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/notes' }),
  schema: z.object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string(),
    intro: z.string(),
    description: z.string().max(170).optional(), // meta description; falls back to intro
    items: z
      .array(
        z.object({
          title: z.string(),
          points: z.array(z.string()).min(1),
          quote: z.object({ text: z.string(), by: z.string() }).optional(),
        }),
      )
      .min(1),
    closing: z.string().optional(),
    sources: z.array(z.object({ label: z.string(), url: z.url() })).min(1),
    tags: z.array(z.string()).default([]),
    cover: z.object({ big: z.string().max(4), label: z.string().max(24) }).optional(), // card cover: "18" + "mistakes"
    published: z.coerce.date().optional(), // falls back to `updated`
    updated: z.coerce.date(),
    video: z.object({ youtube: z.url().optional(), instagram: z.url().optional() }).optional(),
    unlisted: z.boolean().default(false), // works by link; kept out of /blog, RSS, the sitemap and search (noindex)
  }),
});

export const collections = { work, archive, notes };
