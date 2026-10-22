// Captures poster screenshots of live project pages with headless Chrome → public/shots/<id>.png
// Run: node scripts/shots.mjs [id ...]   (no ids = all). One page at a time to keep memory low.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const targets = {
  proxylens: 'https://proxylens.dev',
  promptdeploy: 'https://prompt-deploy.vercel.app',
  'marriage-biodata': 'https://makemarriagebiodata.online',
  'sql-actually': 'https://sql-actually.developerpritam.workers.dev',
  portbar: 'https://portbar.developerpritam.in',
  peekdock: 'https://peekdock.developerpritam.in',
  'browser-picker': 'https://browserpicker.developerpritam.in',
  'create-vibe-project': 'https://vibestack.developerpritam.in',
  traincheck: 'https://train-seat-checker.developerpritam.in',
  'knight-duel': 'https://mini-games.developerpritam.workers.dev',
  'gcp-pca-guide': 'https://gcp-pca-exam.developerpritam.in',
  lingopanda: 'https://lingopanda.app',
  website: 'https://lingopanda.app',
  reel: 'https://www.youtube.com/@impritam45/shorts',
};

const only = process.argv.slice(2);
mkdirSync('public/shots', { recursive: true });
if (!existsSync(CHROME)) {
  console.error('Chrome not found at', CHROME);
  process.exit(1);
}
for (const [id, url] of Object.entries(targets)) {
  if (only.length && !only.includes(id)) continue;
  const out = `public/shots/${id}.png`;
  try {
    execFileSync(
      CHROME,
      ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=1600,1000', '--virtual-time-budget=6000', `--screenshot=${out}`, url],
      { stdio: 'ignore', timeout: 60_000 },
    );
    console.log('shot', id);
  } catch (e) {
    console.warn('failed', id, e.message);
  }
}
