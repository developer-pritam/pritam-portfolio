// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';

// Unlisted notes (src/content/notes/*.json with "unlisted": true) work by link but stay out of the sitemap.
const unlisted = readdirSync('./src/content/notes')
  .filter((f) => f.endsWith('.json'))
  .filter((f) => JSON.parse(readFileSync(`./src/content/notes/${f}`, 'utf8')).unlisted === true)
  .map((f) => `/blog/${f.replace(/\.json$/, '')}`);

// Old addresses that now only redirect (see public/_redirects): kept out of the sitemap.
const merged = ['/apps', '/games', '/lab', '/resume', '/now', '/uses', '/colophon'];

export default defineConfig({
  site: 'https://developerpritam.in',
  // Clean URLs without trailing slashes: /work/proxylens → dist/work/proxylens.html
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [mdx(), sitemap({ filter: (page) => !page.includes('/brand') && !merged.some((m) => page.endsWith(m)) && !unlisted.some((u) => page.endsWith(u)) })],
  markdown: {
    // Code blocks follow the site theme: light tokens by default, dark via CSS variables.
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false },
  },
  fonts: [
    {
      provider: fontProviders.google(),
      name: 'Bricolage Grotesque',
      cssVariable: '--font-sans',
      weights: ['200 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.google(),
      name: 'JetBrains Mono',
      cssVariable: '--font-mono',
      weights: ['400 800'],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'Menlo', 'monospace'],
    },
  ],
});
