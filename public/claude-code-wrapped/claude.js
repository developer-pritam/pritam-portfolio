// Reads the logs Claude Code keeps on this computer (.claude/projects/**/*.jsonl and .claude/history.jsonl) and counts them.
// Everything happens in the browser: there is no server, and nothing is uploaded. No message text is kept for the cards, only counts.
const RX = {
  thanks: /\b(thanks|thank\s?(you|u)|thankyou|thx|tysm|merci|gracias|danke|shukriya|dhanyavaad|obrigad[oa]|arigato)\b/i,
  please: /\b(please|pls|plz)\b/i,
  eta: /^\W*(et|eta|status|update|any update)\W*$|\beta\b|how long (will|does|is)|how much (more )?time|how is it going|are (you|we) done|is it (done|ready|finished)|still running|taking (so+|too) (much|long)/i,
  sorry: /\b(sorry|my mistake|apologi[sz]e|apologies|my fault|i was wrong|i got that wrong)\b/i,
};
const HIDDEN = /<(system-reminder|ide_\w+|command-\w+|local-command-\w+|task-notification)>[\s\S]*?<\/\1>/g;
const NOT_TYPED = /^(<|\[SYSTEM|This session is being continued|Tool loaded\.|\[Request interrupted|Caveat:)/;

const newLog = () => ({ said: [], seen: new Set(), tools: new Map(), lines: 0, replies: 0, sorry: 0, out: 0, limits: 0, models: new Map(), first: Infinity });
const add = (m, k, n = 1) => m.set(k, (m.get(k) || 0) + n);
const once = (L, k) => !L.seen.has(k) && !!L.seen.add(k);

// One line of a session file. `side` = a helper agent's own file: its work counts, but nobody typed those messages.
function readLine(L, text, side, keep = () => true) {
  if (!/"type":\s?"(user|assistant)"/.test(text)) return;
  let x; try { x = JSON.parse(text); } catch { return; }
  const at = Date.parse(x.timestamp), m = x.message || {}, parts = Array.isArray(m.content) ? m.content : [];
  if (!at || !keep(at)) return;
  if (x.type === 'assistant') {
    if (m.id && once(L, m.id)) { L.first = Math.min(L.first, at); L.out += (m.usage || {}).output_tokens || 0; if (m.model && m.model[0] !== '<') add(L.models, m.model); }
    for (const b of parts) {
      if (b.type === 'tool_use' && once(L, b.id)) { add(L.tools, b.name); const i = b.input || {}; if (b.name === 'Write' || b.name === 'Edit') L.lines += String(i.content || i.new_string || '').split('\n').length; }
      if (b.type === 'text' && !side && once(L, m.id + b.text.slice(0, 50))) { L.replies++; if (RX.sorry.test(b.text)) L.sorry++; if (/hit your .{0,20}limit/i.test(b.text) && b.text.length < 200) L.limits++; }
    }
  } else if (x.type === 'user' && !side && !x.isMeta && !x.isSidechain && !x.isCompactSummary && x.entrypoint !== 'sdk-cli') {   // sdk-cli = sent by a script, not typed
    const s = (typeof m.content === 'string' ? m.content : parts.filter(b => b.type === 'text').map(b => b.text).join(' ')).replace(HIDDEN, '').trim();
    say2(L, s, at, String(x.cwd || '').split(/[\\/]/).filter(Boolean).pop());
  }
}
// history.jsonl: everything typed in the terminal, kept even after the chats themselves are deleted.
function readHistory(L, text, keep = () => true) {
  let x; try { x = JSON.parse(text); } catch { return; }
  if (x.timestamp && keep(+x.timestamp) && !/^\//.test(x.display || '')) say2(L, String(x.display || '').trim(), +x.timestamp, String(x.project || '').split(/[\\/]/).filter(Boolean).pop());
}
const say2 = (L, s, at, where) => { if (s && !NOT_TYPED.test(s)) L.said.push({ s, at, where }); };

const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const noon = s => new Date(s + 'T12:00:00');

function countUp2(L, now = new Date(), from) {
  // Resumed and forked chats copy their history, so the same text within two minutes is one message.
  const last = new Map(), M = L.said.sort((a, b) => a.at - b.at).filter(m => { const p = last.get(m.s), dup = p !== undefined && m.at - p < 120000; if (!dup) last.set(m.s, m.at); return !dup; });
  if (!M.length) throw new Error('No messages found in there. Pick the folder called .claude, in your home folder.');
  const T = M.map(m => ({ ...m, d: new Date(m.at) })), start = new Date(from || Math.min(T[0].at, L.first)), byDay = new Map(); T.forEach(m => add(byDay, ymd(m.d)));
  const days = []; for (let d = noon(ymd(start)); ymd(d) <= ymd(now); d.setDate(d.getDate() + 1)) days.push({ date: ymd(d), count: byDay.get(ymd(d)) || 0 });
  const max = Math.max(...days.map(d => d.count)); days.forEach(d => d.level = d.count ? Math.min(4, 1 + Math.floor(d.count / max * 3.99)) : 0);
  const n = f => T.filter(f).length, short = m => m.s.length < 600, hours = Array(24).fill(0); T.forEach(m => hours[m.d.getHours()]++);
  const run = days.reduce((a, d) => { a.now = d.count ? a.now + 1 : 0; if (a.now > a.best) a.best = a.now; return a; }, { now: 0, best: 0 }).best;
  const night = T.filter(m => m.d.getHours() < 5), latest = night.reduce((a, m) => { const k = m.d.getHours() * 60 + m.d.getMinutes(); return !a || k > a.k ? { k, at: m.at } : a; }, null);
  const top = (m, c = 6) => [...m].map(([key, n]) => ({ key, n })).sort((a, b) => b.n - a.n).slice(0, c), where = new Map(); T.forEach(m => m.where && add(where, m.where));
  const NAMES = { Bash: 'Ran a command', PowerShell: 'Ran a command', Read: 'Read a file', Write: 'Wrote a file', Edit: 'Edited a file', WebSearch: 'Searched the web', WebFetch: 'Opened a web page', Agent: 'Called a helper', Task: 'Called a helper', Grep: 'Searched the code', Glob: 'Looked for files', TodoWrite: 'Made a to-do list' }, work = new Map();
  for (const [k, v] of L.tools) if (NAMES[k]) add(work, NAMES[k], v);
  const words = T.map(m => m.s.split(/\s+/).length).sort((a, b) => a - b);
  return { total: T.length, first: start, last: now, span: days.length, days, active: days.filter(d => d.count).length, run, big: days.reduce((a, d) => d.count > a.count ? d : a),
    thanks: n(m => short(m) && RX.thanks.test(m.s)), please: n(m => short(m) && RX.please.test(m.s)), eta: n(m => m.s.length < 60 && RX.eta.test(m.s)), again: n(m => /^(continue|go on|keep going|go ahead|proceed)\W*$/i.test(m.s)), oneWord: n(m => !/\s/.test(m.s)), median: words[words.length >> 1],
    hours, night: night.length, latest: latest && latest.at, work: top(work), commands: (L.tools.get('Bash') || 0) + (L.tools.get('PowerShell') || 0), actions: [...L.tools.values()].reduce((a, b) => a + b, 0), lines: L.lines, sorry: L.sorry, limits: L.limits, replies: L.replies, where: top(where), out: L.out };
}

async function eachLine(file, fn) {
  const r = file.stream().pipeThrough(new TextDecoderStream()).getReader(); let rest = '';
  for (;;) { const { done, value } = await r.read(); if (done) break; const l = (rest + value).split('\n'); rest = l.pop(); for (const s of l) fn(s); }
  if (rest) fn(rest);
}
// files: what the folder picker gives, or what was dropped on the page.
async function readFolder(files, progress = () => {}) {
  const year = new Date(new Date().getMonth() < 1 ? new Date().getFullYear() - 1 : new Date().getFullYear(), 0, 1).getTime(), keep = at => at >= year, L = newLog();   // in January, show the year that just ended
  const list = [...files].map(f => ({ f, p: (f.fullPath || f.webkitRelativePath || f.name).replace(/\\/g, '/') })).filter(x => /\.jsonl$/.test(x.p) && (/(^|\/)history\.jsonl$/.test(x.p) || !/\/(plugins|file-history|todos|backups)\//.test(x.p)) && (x.f.lastModified || Infinity) >= year);
  if (!list.length) throw new Error('No Claude Code chats in that folder. Pick the one called .claude, in your home folder.');
  const size = list.reduce((a, x) => a + x.f.size, 0) || 1; let done = 0, next = 0;
  await Promise.all([0, 1, 2, 3].map(async () => { while (next < list.length) { const { f, p } = list[next++], hist = /(^|\/)history\.jsonl$/.test(p), side = /\/subagents\/|\/agent-[^/]*$/.test(p);
    await eachLine(f, s => s && (hist ? readHistory(L, s, keep) : readLine(L, s, side, keep))); done += f.size; progress(`Reading your chats: ${Math.floor(done / size * 100)}%`); } }));
  return countUp2(L);
}
if (typeof module !== 'undefined') module.exports = { newLog, readLine, readHistory, countUp2 };
