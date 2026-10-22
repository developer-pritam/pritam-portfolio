import { defineCollection, z } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { lineOrder, type LineId } from './data/site';

const lineIds = lineOrder as unknown as [LineId, ...LineId[]];
const spec = z.object({ label: z.string(), value: z.string() });

/**
 * One entry per project ("station"). The schema enforces the publishing rule:
 * private products and company work describe features only; a `stack`
 * list is allowed only when `visibility` is `public`.
 */
const work = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/work' }),
  schema: z
    .object({
      title: z.string(),
      short: z.string().optional(), // label on the map, when the title is long
      code: z.string(), // station code, e.g. P-01
      summary: z.string(), // one line, no marketing filler
      line: z.enum(lineIds), // the line this station sits on
      alsoOn: z.array(z.enum(lineIds)).default([]), // interchange lines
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
      onMap: z.boolean().default(true), // draw as a station on the home map
      order: z.number().default(100),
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

export const collections = { work, archive };
