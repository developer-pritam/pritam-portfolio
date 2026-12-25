// Prints /about to public/pritam-kumar-resume.pdf with Chrome (the page's print styles make it a one-page résumé).
// Run it after changing /about or the facts in src/data/site.ts:
//   npm run build && npx astro preview --port 4321 &   then   npm run resume
// Pass another address as the first argument if the preview runs elsewhere.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';

const url = process.argv[2] ?? 'http://localhost:4321/about';
const out = path.resolve('public/pritam-kumar-resume.pdf');
const chrome = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
].find((p) => p && existsSync(p));
if (!chrome) throw new Error('Chrome not found. Set CHROME_PATH to its executable.');

execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--virtual-time-budget=5000', `--print-to-pdf=${out}`, url], { stdio: 'ignore' });
console.log(`Wrote ${out} from ${url}`);
