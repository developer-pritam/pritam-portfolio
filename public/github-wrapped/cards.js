// Turns the numbers from github.js into the cards. Add, drop or reword a card here.
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = n => Number(n || 0).toLocaleString();
const pct = (a, b) => Math.floor(a / (b || 1) * 100);
const day = d => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'long' });
const hour = h => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
const plural = (n, word) => `${fmt(n)} ${word}${n === 1 ? '' : 's'}`;
const nm = s => `<span class="nm">${esc(s)}</span>`;

const bars = (list, small) => { const max = Math.max(...list.map(x => x.n), 1); let done; return `<div class="chart${small ? ' hours' : ''}">${list.map((x, i) => { const top = x.n === max && !done && (done = true); return `<div class="c${top ? ' pk' : ''}">${!small || top ? `<span class="v">${fmt(x.n)}</span>` : ''}<div class="b" style="--h:${(x.n / max).toFixed(4)};--i:${i}"></div><span class="l">${x.label}</span></div>`; }).join('')}</div>`; };
const rows = list => { const max = Math.max(...list.map(r => r[2])) || 1; return `<div class="rows">${list.map(([name, right, n, badge], i) => `<div class="row rv"><span class="n">${i + 1}</span><span class="who">${name}${badge ? `<small>${badge}</small>` : ''}</span><span class="ct">${right}</span><span class="track"></span><span class="bar" style="width:${(n / max * 100).toFixed(1)}%;--i:${i}"></span></div>`).join('')}</div>`; };
const tile = (big, small, fill, cls = 'rv') => `<div class="tile ${fill ? 'fill ' : ''}${cls}"><b>${big}</b><span>${small}</span></div>`;
const card = (theme, id, kick, o) => `<section class="s t-${theme} ${o.cls || ''}" data-id="${id}" ${o.tick ? `data-tick="${esc(o.tick)}"` : ''} ${o.stk ? `data-stk="${esc(o.stk)}"` : ''} ${o.fx ? `data-fx="${o.fx}"` : ''}><div class="hd"><div class="kick rv">${kick}</div>${o.hd || ''}</div><div class="viz">${o.viz || ''}</div><div class="ft">${o.ft ? `<p class="rv">${o.ft}</p>` : ''}${o.end || ''}</div></section>`;

const graph = S => {                                    // the green squares, four months to a block
  let i = 0; const lv = d => !d.count ? 'x0' : 'x' + Math.min(4, d.level || 1), mon = d => d.toLocaleDateString(undefined, { month: 'short' }), few = S.off && S.off <= 12;
  return `<div class="graph">${[0, 4, 8].map(m => { const list = S.days.filter(d => { const x = noon(d.date).getMonth(); return x >= m && x < m + 4; }); if (!list.length) return '';
    return `<div><div class="l rv">${mon(noon(list[0].date))} – ${mon(noon(list.at(-1).date))}</div><div class="g">${list.map((d, k) => `<i class="${lv(d)}${few && !d.count ? ' skip' : ''}" style="--i:${i++}${k ? '' : `;grid-row-start:${noon(d.date).getDay() + 1}`}"></i>`).join('')}</div></div>`; }).join('')}</div>`; };

function persona(S) {
  const night = [22, 23, 0, 1, 2, 3, 4].reduce((a, h) => a + S.hours[h], 0) / (S.commits || 1);
  if (S.commits > 50 && S.merges / S.commits > .5) return ['Gatekeeper', 'Most of your commits merge other work in. Nothing ships without you.'];
  if (S.active / S.span > .9) return ['Machine', `You skipped ${plural(S.off, 'day')} this year. Go outside.`];
  if (S.big.count / S.total > .2 && S.total > 30) return ['Deadline Monster', `${pct(S.big.count, S.total)}% of your year happened on one day.`];
  if (S.commits > 20 && night > .35) return ['2 AM Committer', `${pct(night, 1)}% of your commits happened after 10 pm.`];
  if (S.own > 20 && S.fixes / S.own > .3) return ['Firefighter', `${pct(S.fixes, S.own)}% of your commits fix something. Who broke it?`];
  if (S.weekend > .4) return ['Weekend Warrior', `${pct(S.weekend, 1)}% of your work happened on a weekend.`];
  if (S.dust >= 15) return ['Serial Starter', `${S.dust} of your repos haven’t been touched in over a year.`];
  if (S.total < 60) return ['Quiet One', 'Few commits, no noise. Nobody saw you coming.'];
  return ['Steady Shipper', `${plural(S.active, 'day')} of work, and no drama.`];
}

// The numbers on the shareable picture.
function summary(S) {
  const [title, line] = persona(S);
  return { site: 'GitHub Wrapped', who: S.user, when: String(S.year), title: 'The ' + title, line, link: 'developerpritam.in/github-wrapped',
    stats: [[fmt(S.total), S.total === 1 ? 'contribution' : 'contributions'], [fmt(S.active), S.active === 1 ? 'day active' : 'days active'], [fmt(S.streak.n), 'days in a row'], [fmt(S.big.count), 'in one day'], ...(S.langs.length ? [[S.langs[0].key, 'top language']] : []), ...(S.stars ? [[fmt(S.stars), S.stars === 1 ? 'star, all time' : 'stars, all time']] : [])],
    chart: { label: 'Contributions by month', list: S.months.map(m => ({ n: m.n, label: m.at.toLocaleDateString(undefined, { month: 'short' }) })) } };
}

function buildCards(S) {
  const out = [], add = (...a) => out.push(card(...a)), month = d => d.toLocaleDateString(undefined, { month: 'long' }), wday = d => d.toLocaleDateString(undefined, { weekday: 'long' });
  const from = `Counted from ${S.commits < S.commitTotal ? `${fmt(S.commits)} of your ${fmt(S.commitTotal)} public commits` : `your ${plural(S.commits, 'public commit')}`}.`;
  add('tomato', 'cover', 'Your year on GitHub', { cls: 's-cover', tick: `git log --${S.year} git log --${S.year}`, fx: 'pieces',
    hd: `<div class="me rv">${S.avatar ? `<img src="${esc(S.avatar)}" alt="">` : ''}<b>${esc(S.user)}</b></div><div><div class="yr" aria-label="${S.year}">${[...String(S.year)].map(d => `<span>${d}</span>`).join('')}</div><h1>Wrapped</h1></div>`,
    viz: '<button class="cta" id="start">Play my year</button>', ft: `Counted from your public profile, <b>${day(S.first)} to ${day(S.last)}</b>.` });
  add('ink', 'total', 'Contributions', { cls: 'green', tick: 'git push git push git push', stk: `${fmt(S.active)}|days`, fx: 'pieces', hd: '<h2>This year you made</h2>', viz: `<div class="big${S.total > 9999 ? ' m' : ''}" data-n="${S.total}">${fmt(S.total)}</div><h2>${S.total === 1 ? 'contribution.' : 'contributions.'}</h2>`,
    ft: `That’s <b>${(S.total / S.span).toFixed(1)} a day</b>. GitHub counts commits, pull requests, issues and reviews.` });
  add('ink', 'graph', 'The green squares', { cls: S.off <= 60 && S.off ? 'green gone' : 'green', tick: 'Green ■ Green ■ Green ■', hd: S.off <= 60 ? `<h2>You missed <em>${S.off ? plural(S.off, 'day') : 'nothing'}.</em></h2>` : `<h2>You showed up on <em>${plural(S.active, 'day')}.</em></h2>`, viz: graph(S), ft: `Out of ${S.span} so far.` });
  if (S.streak.n > 2) add('mint', 'streak', 'Longest streak', { tick: 'Again ■ Again ■ Again ■', stk: 'In a|row', fx: 'pieces', hd: `<div class="big" data-n="${S.streak.n}">${S.streak.n}</div><h2>days in a row.</h2>`,
    viz: `<div class="pips">${Array.from({ length: Math.min(110, S.streak.n) }, (_, i) => `<i style="--i:${i}"></i>`).join('')}</div>`, ft: `From <b>${day(S.streak.from)} to ${day(S.streak.to)}</b>.${S.gap.n > 1 ? ` Your longest silence was ${S.gap.n} days.` : S.gap.n ? ' You never took two days off together.' : ''}` });
  const topM = S.months.reduce((a, b) => b.n > a.n ? b : a); if (S.months.length > 1) add('night', 'months', 'By month', { tick: `${month(topM.at)} ■ ${month(topM.at)} ■`, hd: `<h2>${month(topM.at)} was <em>a lot.</em></h2>`, viz: bars(S.months.map(m => ({ n: m.n, label: month(m.at)[0] }))), ft: `That’s <b>${plural(topM.n, 'contribution')}</b> in one month.` });
  if (S.big.count > 4) add('cobalt', 'big', 'Your biggest day', { tick: `${day(noon(S.big.date))} ! ${day(noon(S.big.date))} !`, fx: 'pieces', hd: `<h2>What happened on <em>${day(noon(S.big.date))}?</em></h2>`, viz: `<div class="big" data-n="${S.big.count}">${fmt(S.big.count)}</div>`, ft: `Contributions in <b>one day</b>. A normal working day for you is ${Math.round(S.total / S.active)}.` });
  const topW = S.week.reduce((a, b) => b.n > a.n ? b : a); add('sun', 'week', 'By weekday', { tick: `${wday(topW.at)} ■ ${wday(topW.at)} ■`, hd: `<h2>${wday(topW.at)} is <em>your day.</em></h2>`, viz: bars(S.week.map(w => ({ n: w.n, label: wday(w.at).slice(0, 3) }))), ft: `<b>${pct(S.weekend, 1)}%</b> of it happened on a weekend.${S.weekend > .2 ? ' Are you okay?' : ''}` });
  if (S.commits > 19) { const peak = S.hours.indexOf(Math.max(...S.hours)), late = [0, 1, 2, 3, 4].reduce((a, h) => a + S.hours[h], 0); add('ink', 'hours', 'By hour', { cls: 'rosy', tick: `${hour(peak)} ■ ${hour(peak)} ■`, fx: 'clock', hd: `<h2>You wake up at <em>${hour(peak)}.</em></h2>`, viz: bars(S.hours.map((n, i) => ({ n, label: i % 6 ? '' : hour(i).replace(' ', '').replace('m', '') })), true), ft: `${late ? `<b>${plural(late, 'commit')}</b> between midnight and 5 am. ` : 'Nothing between midnight and 5 am. Healthy. '}${from}` }); }
  if (S.commits > 50 && S.merges / S.commits > .5) add('paper', 'merges', 'Whose code is it?', { tick: 'Merge ■ Merge ■ Merge ■', hd: `<h2><em>${pct(S.merges, S.commits)}%</em> of your commits are merges.</h2>`, viz: `<div class="tiles">${tile(fmt(S.merges), 'merging work in', 1)}${tile(fmt(S.own), 'your own')}</div>`, ft: from });
  else if (S.lazy && S.own > 9) add('paper', 'lazy', 'Laziest commit message', { cls: 'red', tick: 'wip ■ fix ■ asdf ■ final2 ■', hd: '<h2>You really <em>wrote this.</em></h2>', viz: `<div class="msg rv nm">“${esc(S.lazy.slice(0, 60))}”</div>`, ft: `Shortest of ${plural(S.own, 'message')}. Future you says thanks.` });
  if (S.words.length > 2 && S.words[0].n > 4) add('rose', 'words', 'How you start a commit', { tick: S.words.slice(0, 3).map(w => esc(w.key)).join(' ■ ') + ' ■', hd: `<h2>Your word is <em>“${esc(S.words[0].key)}”.</em></h2>`, viz: rows(S.words.map(w => [esc(w.key), fmt(w.n), w.n])), ft: S.fixes ? `You fixed something <b>${fmt(S.fixes)} ${S.fixes === 1 ? 'time' : 'times'}</b>.` : '' });
  if (S.where.length > 1) add('cobalt', 'where', 'Where the work went', { tick: 'git clone ■ git clone ■', hd: '<h2>The repos that <em>ate your year.</em></h2>', viz: rows(S.where.map(w => [`<span class="nm">${esc(w.key)}</span>`, fmt(w.n), w.n])), ft: from });
  if (S.prs > 1) add('mint', 'prs', 'Pull requests', { tick: 'LGTM ■ LGTM ■ LGTM ■', hd: '<h2>You asked to <em>merge.</em></h2>', viz: `<div class="tiles">${tile(fmt(S.prs), 'opened', 1)}${tile(fmt(S.merged), 'merged')}</div>`, ft: `<b>${pct(S.merged, S.prs)}%</b> got in.` });
  if (S.langs.length > 1) add('sun', 'langs', 'Languages', { tick: S.langs.slice(0, 3).map(l => esc(l.key)).join(' ■ ') + ' ■', hd: `<h2>You speak <em>${esc(S.langs[0].key)}.</em></h2>`, viz: rows(S.langs.map(l => [esc(l.key), fmt(l.n), l.n])), ft: 'Your own repos touched this year, by main language.' });
  if (S.stars > 4) add('night', 'stars', 'Stars', { tick: '★ ★ ★ ★ ★ ★', fx: 'pieces', hd: `<h2><em>${fmt(S.stars)}</em> stars from strangers.</h2>`, viz: rows(S.top.map(r => [`<span class="nm">${esc(r.name)}</span>`, fmt(r.n), r.n])), ft: 'All time, across your own repos.' });
  if (S.dust > 1) add('ink', 'dust', 'The graveyard', { cls: 'red', tick: 'RIP ■ RIP ■ RIP ■ RIP ■', hd: `<h2><em>${plural(S.dust, 'repo')}</em> you never went back to.</h2>`, viz: rows(S.dusty.map(r => [`<span class="nm">${esc(r.name)}</span>`, new Date(r.at).getFullYear(), 0])), ft: 'Not touched in over a year. The number is when you last did.' });
  const [title, line] = persona(S);
  add('tomato', 'end', `Your ${S.year} GitHub title`, { cls: 's-end', tick: `git commit ■ ${S.year} ■`, hd: `<h2>The ${title}</h2><p class="rv">${line}</p>`,
    viz: `<div class="tiles">${tile(fmt(S.total), 'contributions', 1, 'pop')}${tile(fmt(S.active), S.active === 1 ? 'day' : 'days', 1, 'pop')}${tile(fmt(S.streak.n), 'best streak', 0, 'pop')}${tile(fmt(S.big.count), 'in one day', 0, 'pop')}</div>` });
  return out.join('');
}
