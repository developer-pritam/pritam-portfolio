// Turns the numbers from claude.js into the cards. Add, drop or reword a card here.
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

const graph = S => {                                    // one square per day; long histories are cut to the last 20 weeks
  const list = S.days.slice(-140), big = list.length <= 42, first = (noon(list[0].date).getDay() + 6) % 7;
  return `<div class="graph${big ? ' few' : ''}"><div class="g">${list.map((d, i) => `<i class="x${d.level}" style="--i:${i * (big ? 4 : 1)}${i ? '' : big ? `;grid-column-start:${first + 1}` : `;grid-row-start:${first + 1}`}">${big && d.count ? d.count : ''}</i>`).join('')}</div></div>`; };
const clock = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const times = n => n === 1 ? 'once' : n === 2 ? 'twice' : `${fmt(n)} times`;

function persona(S) {
  const p = pct(S.night, S.total);
  if (S.night > 20 && p >= 15) return ['Night Shift Boss', `${p}% of your messages came after midnight.${S.thanks ? '' : ' None of them said thank you.'}`];
  if (S.eta >= 10 && S.eta / S.total > .02) return ['Backseat Driver', `You asked if it was done yet ${times(S.eta)}.`];
  if (S.again >= 10 && S.again / S.total > .04) return ['Button Masher', `You typed “continue” ${times(S.again)}. That was the whole plan.`];
  if (S.thanks / S.total > .04) return ['Nicest Human', `You said thank you ${times(S.thanks)}. You’ll be spared.`];
  if (S.median <= 6) return ['Man of Few Words', `Half your messages have ${S.median} words or fewer.`].map((s, i) => i ? s : 'Caveman');
  if (S.median >= 40) return ['Novelist', `Your typical message is ${S.median} words long.`];
  if (S.active / S.span > .9 && S.span > 20) return ['Regular', `You came back on ${S.active} of ${S.span} days.`];
  return ['Quiet Pro', `${plural(S.total, 'message')}, no drama.`];
}

// The numbers on the shareable picture. No project names and no message text.
function summary(S) {
  const [title, line] = persona(S), short = d => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  return { site: 'Claude Code Wrapped', when: `${short(S.first)} – ${short(S.last)} ${S.last.getFullYear()}`, title: 'The ' + title, line, link: 'developerpritam.in/claude-code-wrapped',
    stats: [[fmt(S.total), 'messages'], [fmt(S.commands), 'commands it ran'], [fmt(S.eta), '“is it done yet?”'], [fmt(S.thanks), S.thanks === 1 ? 'thank-you' : 'thank-yous'], [fmt(S.night), 'messages after midnight'], [fmt(S.active), S.active === 1 ? 'day' : 'days active']],
    chart: { label: 'Messages by hour', list: S.hours.map((n, i) => ({ n, label: i % 6 ? '' : hour(i) })) } };
}

function buildCards(S) {
  const out = [], add = (...a) => out.push(card(...a)), wide = n => String(fmt(n)).length > 5 ? ' s' : String(fmt(n)).length > 4 ? ' m' : '';
  add('tomato', 'cover', S.span > 300 ? 'Your year with Claude Code' : `Your ${S.span} days with Claude Code`, { cls: 's-cover', tick: '> claude > claude > claude', fx: 'pieces',
    hd: `<div><div class="yr" aria-label="${S.last.getFullYear()}">${[...String(S.last.getFullYear())].map(d => `<span>${d}</span>`).join('')}</div><h1>Wrapped</h1></div>`,
    viz: '<button class="cta" id="start">Play it</button>', ft: `Counted from the chats on this computer, <b>${day(S.first)} to ${day(S.last)}</b>.` });
  add('ink', 'total', 'Messages', { cls: 'clay', tick: 'one more thing ■ one more thing ■', stk: `${fmt(S.active)}|${S.active === 1 ? 'day' : 'days'}`, fx: 'pieces', hd: '<h2>You sent Claude</h2>', viz: `<div class="big${wide(S.total)}" data-n="${S.total}">${fmt(S.total)}</div><h2>${S.total === 1 ? 'message.' : 'messages.'}</h2>`, ft: `That’s <b>${Math.max(1, Math.round(S.total / S.active))} on a normal day</b>.` });
  add(S.thanks ? 'mint' : 'cobalt', 'thanks', 'Your manners', { tick: S.thanks ? 'thank you ■ thank you ■' : 'you’re welcome ■ you’re welcome ■', hd: '<h2>You said thank you</h2>', viz: `<div class="big${wide(S.thanks)}" ${S.thanks ? `data-n="${S.thanks}"` : ''}>${fmt(S.thanks)}</div><h2>${S.thanks === 1 ? 'time.' : 'times.'}</h2>`, ft: `You said please ${S.please ? `<b>${times(S.please)}</b>` : '<b>never</b>'}. ${S.sorry ? `Claude said sorry <b>${times(S.sorry)}</b>.` : 'Claude never had to say sorry.'}` });
  if (S.eta + S.again > 2) add('sun', 'eta', 'Your patience', { tick: 'status? ■ eta? ■ status? ■', hd: '<h2>Are we there <em>yet?</em></h2>', viz: `<div class="tiles">${tile(fmt(S.eta), 'times you asked if it was done', 1)}${tile(fmt(S.again), 'times you typed “continue”')}</div>`, ft: `<b>${plural(S.oneWord, 'message')}</b> ${S.oneWord === 1 ? 'was' : 'were'} a single word.` });
  if (S.span > 6) add('ink', 'graph', 'Every day', { cls: 'clay', tick: 'again ■ again ■ again ■', hd: `<h2>You showed up on <em>${plural(S.active, 'day')}.</em></h2>`, viz: graph(S), ft: `Busiest: <b>${day(noon(S.big.date))}</b>, with ${plural(S.big.count, 'message')}. Longest run: ${plural(S.run, 'day')}.` });
  if (S.total > 19) { const peak = S.hours.indexOf(Math.max(...S.hours)); add('night', 'hours', 'By hour', { tick: `${hour(peak)} ■ ${hour(peak)} ■`, fx: 'clock', hd: `<h2>${hour(peak)} is <em>your hour.</em></h2>`, viz: bars(S.hours.map((n, i) => ({ n, label: i % 6 ? '' : hour(i).replace(' ', '').replace('m', '') })), true), ft: S.night ? `<b>${plural(S.night, 'message')}</b> after midnight. The latest was at <b>${clock(S.latest)}</b> on ${day(S.latest)}.` : 'Nothing between midnight and 5 am. Healthy.' }); }
  if (S.commands > 9) add('paper', 'commands', 'What it did for you', { tick: '>_ ■ >_ ■ >_ ■ >_ ■', hd: '<h2>It ran</h2>', viz: `<div class="big${wide(S.commands)}" data-n="${S.commands}">${fmt(S.commands)}</div><h2>${S.commands === 1 ? 'command.' : 'commands.'}</h2>`, ft: `That’s <b>${Math.max(1, Math.round(S.commands / S.total))} for each message</b> you sent.${S.lines > 99 ? ` It also wrote ${fmt(S.lines)} lines into your files.` : ''}` });
  if (S.work.length > 2) add('rose', 'work', 'Its to-do list', { tick: 'done ■ done ■ done ■', hd: '<h2>Where its time <em>went.</em></h2>', viz: rows(S.work.map(w => [w.key, fmt(w.n), w.n])), ft: `<b>${fmt(S.actions)}</b> actions in total.` });
  if (S.where.length > 1) add('cobalt', 'where', 'Your projects', { tick: 'cd ../ ■ cd ../ ■ cd ../ ■', hd: '<h2>The folders that <em>got the attention.</em></h2>', viz: rows(S.where.map(w => [nm(w.key), fmt(w.n), w.n])), ft: 'By messages sent.<span class="ui"> Press the eye to hide the names.</span>' });
  if (S.span < 300) add('ink', 'keep', 'Before you go', { cls: 'red', tick: 'rm ■ rm ■ rm ■ rm ■', hd: '<h2>Claude Code deletes chats after <em>30 days.</em></h2>', viz: '<div class="code rv"><small>~/.claude/settings.json<span class="ui"> (tap to copy the line)</span></small>{\n  <b>"cleanupPeriodDays": 365</b>\n}</div>', ft: 'That’s the default. Add this line to your settings file and next December you get your <b>whole year</b>.' });
  const [title, line] = persona(S);
  add('tomato', 'end', 'Claude calls you', { cls: 's-end', tick: 'claude ■ wrapped ■', hd: `<h2>The ${title}</h2><p class="rv">${line}</p>`,
    viz: `<div class="tiles">${tile(fmt(S.total), 'messages', 1, 'pop')}${tile(fmt(S.commands), 'commands', 1, 'pop')}${tile(fmt(S.eta), '“is it done yet?”', 0, 'pop')}${tile(fmt(S.thanks), 'thank-yous', 0, 'pop')}</div>` });
  return out.join('');
}
