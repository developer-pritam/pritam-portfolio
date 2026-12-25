import type { CollectionEntry } from 'astro:content';
import { lines } from '../data/site';
import { postUrl } from './posts';

export type Work = CollectionEntry<'work'>;

/** One set of status words for the whole site. */
export const statusLabel: Record<Work['data']['status'], string> = {
  live: 'Live',
  shipped: 'Live',
  beta: 'Beta',
  wip: 'In progress',
  archived: 'Archived',
};

/** "Product", "Mac app", … Company work is always "Lingopanda", whatever kind it is filed under. */
export const kindLabel = (e: Work): string => (e.data.visibility === 'company' ? 'Lingopanda' : lines[e.data.line].one);

/** Entries written up as blog posts link to the post; the rest to their project page. */
export const workUrl = (e: Work): string => (e.data.published ? postUrl(e.id) : `/work/${e.id}`);

/** The listing page a project belongs to: /lingopanda for company work, its section of /work otherwise. */
export const sectionOf = (e: Work): { href: string; label: string } => {
  if (e.data.visibility === 'company') return { href: '/lingopanda', label: 'Lingopanda' };
  const id = e.data.line === 'games' || e.data.line === 'lab' || e.data.line === 'ai' ? 'experiments' : e.data.line;
  const label = id === 'experiments' ? 'Experiments and games' : lines[e.data.line].name;
  return { href: `/work#${id}`, label };
};
