import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { site, lines, lineOrder } from '../data/site';

export const GET: APIRoute = async () => {
  const work = (await getCollection('work')).sort((a, b) => a.data.order - b.data.order);
  const line = (e: (typeof work)[number]) =>
    `- [${e.data.title}](${site.url}/work/${e.id}): ${e.data.summary}` +
    (e.data.live ? ` Live: ${e.data.live}.` : '') +
    (e.data.repo ? ` Source: ${e.data.repo}.` : '');

  const sections = lineOrder.flatMap((id) => {
    const items = work.filter((e) => e.data.line === id);
    return items.length ? [`## ${lines[id].name}`, ...items.map(line), ''] : [];
  });

  const body = [
    `# ${site.brand} (${site.name}, @${site.handle})`,
    '',
    `> ${site.description}`,
    '',
    `Role: ${site.role.title} at ${site.role.company}, since ${site.role.since}.`,
    `Certifications: ${site.certifications.map((c) => c.name).join('; ')}.`,
    '',
    ...sections,
    '## Links',
    ...Object.entries(site.links).map(([k, v]) => `- ${k}: ${v}`),
    `- about and résumé: ${site.url}/about`,
    `- services: ${site.url}/work-with-me`,
    `- all work: ${site.url}/work`,
    `- lingopanda: ${site.url}/lingopanda`,
    '',
  ].join('\n');

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
