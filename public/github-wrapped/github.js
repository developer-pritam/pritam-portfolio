// Reads one public GitHub profile for one year and counts it. No key, no server: the browser asks GitHub.
// Used by index.html as: const stats = await loadYear("username")
const API = 'https://api.github.com/';
const GRAPH = 'https://github-contributions-api.jogruber.de/v4/';   // the green squares: GitHub shows them on every profile but has no open address for them, this free project does

async function ask(url) {
  const r = await fetch(url);
  if (r.ok) return r.json();
  if (r.status === 404) throw new Error('GitHub doesn’t know that username. Check the spelling.');
  if (r.status === 403 || r.status === 429) {
    const mins = Math.max(1, Math.ceil((Number(r.headers.get('x-ratelimit-reset')) * 1000 - Date.now()) / 60000)) || 1;
    throw Object.assign(new Error(`GitHub only lets one connection ask so often. Try again in ${mins} minute${mins > 1 ? 's' : ''}.`), { busy: true });
  }
  throw new Error('GitHub didn’t answer (error ' + r.status + '). Try again in a minute.');
}
// Extra details: if GitHub says "too many questions", the Wrapped still plays, with fewer cards.
const maybe = p => p.catch(() => null);

async function loadYear(name, progress = () => {}) {
  const user = name.trim().replace(/^@/, '').replace(/^https?:\/\/github\.com\//, '').replace(/\/.*$/, ''), now = new Date();
  const year = now.getMonth() < 1 ? now.getFullYear() - 1 : now.getFullYear();      // in January, show the year that just ended
  progress('Finding ' + user);
  const [profile, graph] = await Promise.all([ask(API + 'users/' + encodeURIComponent(user)), ask(GRAPH + encodeURIComponent(user) + '?y=' + year)]);
  if (profile.type === 'Organization') throw new Error('That’s an organisation. Type a person’s username.');
  progress('Reading repositories and commits');
  const search = (kind, q, more = '') => maybe(ask(`${API}search/${kind}?q=${encodeURIComponent(q)}&per_page=${kind === 'commits' ? 100 : 1}${more}`));
  const by = `author:${profile.login} author-date:${year}-01-01..${year}-12-31`, order = '&sort=author-date&order=desc';
  let query = by, [repos, first, prs, merged] = await Promise.all([maybe(ask(`${API}users/${profile.login}/repos?per_page=100&type=owner&sort=pushed`)), search('commits', by, order),
    search('issues', `author:${profile.login} type:pr created:>=${year}-01-01`), search('issues', `author:${profile.login} type:pr is:merged created:>=${year}-01-01`)]);
  // Work that has been forked thousands of times (like Linux) comes back once per copy. Then only look in the person's own repositories.
  if (first && first.total_count > 20000) first = await search('commits', query = `${by} user:${profile.login}`, order);
  let commits = first ? first.items : [];
  const pages = first ? Math.min(10, Math.ceil(first.total_count / 100)) : 0, extra = [...new Set([1, 2, 3].map(k => 1 + Math.round(k * (pages - 1) / 3)))].filter(p => p > 1);   // up to 3 more pages, spread over the year
  for (const more of await Promise.all(extra.map(p => search('commits', query, `${order}&page=${p}`)))) if (more) commits = commits.concat(more.items);
  return countYear({ profile, days: graph.contributions, repos: repos || [], commits: commits.map(slim), commitTotal: first ? first.total_count : 0, prs: prs ? prs.total_count : 0, merged: merged ? merged.total_count : 0 }, year, now);
}
const slim = c => ({ sha: c.sha, at: c.commit.author.date, text: c.commit.message.split('\n')[0].trim(), merge: c.parents.length > 1, repo: c.repository.name });

const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const noon = s => new Date(s + 'T12:00:00');

function countYear(raw, year, now) {
  const { profile: P } = raw, today = ymd(now);
  // Today isn't over, so an empty today doesn't count as a day off.
  const days = raw.days.filter(d => d.date.startsWith(year) && (d.date < today || (d.date === today && d.count))), total = days.reduce((a, d) => a + d.count, 0);
  if (!total) throw new Error(`No public activity by ${P.login} in ${year}.`);
  const run = test => { let best = [], r = []; for (const d of days) { r = test(d) ? [...r, d] : []; if (r.length > best.length) best = r; } return best.length ? { n: best.length, from: noon(best[0].date), to: noon(best.at(-1).date) } : { n: 0 }; };
  const sum = f => days.filter(f).reduce((a, d) => a + d.count, 0), active = days.filter(d => d.count);
  const months = [...Array(noon(days.at(-1).date).getMonth() + 1).keys()].map(m => ({ at: new Date(year, m, 1), n: sum(d => noon(d.date).getMonth() === m) }));
  const week = [1, 2, 3, 4, 5, 6, 0].map(w => ({ at: new Date(2024, 0, 7 + w, 12), n: sum(d => noon(d.date).getDay() === w), weekend: w % 6 === 0 }));
  const tally = (list, key) => { const m = new Map(); for (const x of list) { const k = key(x); if (k) m.set(k, (m.get(k) || 0) + 1); } return [...m].map(([key, n]) => ({ key, n })).sort((a, b) => b.n - a.n); };
  const C = [...new Map(raw.commits.map(c => [c.sha, c])).values()], own = C.filter(c => !c.merge);
  const hours = Array(24).fill(0); for (const c of C) hours[+c.at.slice(11, 13)]++;            // the clock on the person's own computer, as saved in the commit
  const word = c => (/^[\s"'\[(]*([\p{L}]{2,})(?=[\s:(!,.]|$)/u.exec(c.text) || [])[1]?.toLowerCase();
  const mine = raw.repos.filter(r => !r.fork), touched = mine.filter(r => r.pushed_at >= String(year)), yearAgo = new Date(now); yearAgo.setFullYear(yearAgo.getFullYear() - 1);
  const dust = mine.filter(r => !r.archived && new Date(r.pushed_at) < yearAgo).sort((a, b) => a.pushed_at < b.pushed_at ? -1 : 1);
  const lazy = own.filter(c => c.text).sort((a, b) => a.text.length - b.text.length)[0];
  return { user: P.login, name: P.name || P.login, avatar: P.avatar_url || '', year, total, first: noon(days[0].date), last: noon(days.at(-1).date), span: days.length, active: active.length, followers: P.followers,
    days, off: days.length - active.length, streak: run(d => d.count), gap: run(d => !d.count), big: active.reduce((a, d) => d.count > a.count ? d : a), months, week, weekend: week.filter(w => w.weekend).reduce((a, w) => a + w.n, 0) / total,
    commits: C.length, commitTotal: raw.commitTotal, hours, words: tally(own, word).slice(0, 6), fixes: own.filter(c => /\bfix/i.test(c.text)).length, own: own.length, merges: C.length - own.length, lazy: lazy ? lazy.text : '',
    where: tally(C, c => c.repo).slice(0, 6), prs: raw.prs, merged: raw.merged, langs: tally(touched, r => r.language).slice(0, 6), fresh: mine.filter(r => r.created_at >= String(year)).length,
    stars: mine.reduce((a, r) => a + r.stargazers_count, 0), top: mine.filter(r => r.stargazers_count).sort((a, b) => b.stargazers_count - a.stargazers_count).slice(0, 5).map(r => ({ name: r.name, n: r.stargazers_count })),
    dust: dust.length, dusty: dust.slice(0, 5).map(r => ({ name: r.name, at: r.pushed_at })) };
}
