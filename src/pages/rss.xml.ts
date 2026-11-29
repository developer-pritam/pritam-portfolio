import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { site } from '../data/site';
import { getFeed, postUrl } from '../lib/posts';

export const GET: APIRoute = async (context) => {
  const posts = await getFeed();
  return rss({
    title: `${site.brand} — blog`,
    description: 'How I build things, plus the full notes from my startup and tech videos.',
    site: context.site!,
    trailingSlash: false, // match canonical URLs (trailingSlash: 'never')
    items: posts.map((p) => ({
      title: p.title,
      description: p.summary,
      pubDate: p.date,
      link: postUrl(p.id),
      categories: p.tags,
      author: `${site.email} (${site.name})`,
    })),
    customData: '<language>en</language>',
  });
};
