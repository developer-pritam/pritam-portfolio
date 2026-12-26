// Code Lyrics page: timestamped lyrics -> code -> a random camera path -> a video, all in the browser.
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const { line: L, pre, rng } = CodeLyrics;
  const RESERVED = new Set('and or not for in is if else while with from as return class def del try except finally raise import pass break continue lambda yield global nonlocal assert async await new function var let const this do switch case default delete typeof void true false null'.split(' '));
  const SAMPLE = ['[00:00.60] I wrote this line at two a.m.', '[00:03.20] and the cursor kept on blinking', '[00:05.80] every word became a function', '[00:08.40] every pause became a comment', '', '[00:11.40] so I pressed run', '[00:13.20] and the whole screen sang it back'].join('\n');

  // ---------- 1. lyrics: "[mm:ss.xx] words", "mm:ss words", optional <mm:ss.xx> word tags, a blank line = a new verse
  const secs = (m, s) => +m * 60 + parseFloat(String(s).replace(':', '.'));
  function parseLyrics(src) {
    const rows = []; let gap = false;
    for (const raw of src.split(/\r?\n/)) {
      let rest = raw.trim(); const stamps = [];
      if (!rest) { gap = true; continue; }
      for (;;) { const m = rest.match(/^\[(\d+):(\d+(?:[.:]\d+)?)\]\s*/); if (!m) break; stamps.push(secs(m[1], m[2])); rest = rest.slice(m[0].length); }
      if (!stamps.length) { const m = rest.match(/^(\d+):(\d+(?:\.\d+)?)\s*[-|]?\s*/); if (m) { stamps.push(secs(m[1], m[2])); rest = rest.slice(m[0].length); } }
      if (/^\[[a-z]+:.*\]$/i.test(rest)) continue;                                  // [ar: artist] and friends
      const words = []; let wt = null;
      for (const part of rest.split(/(<\d+:\d+(?:\.\d+)?>)/)) { const m = part.match(/^<(\d+):(\d+(?:\.\d+)?)>$/); if (m) { wt = secs(m[1], m[2]); continue; } for (const w of part.split(/\s+/).filter(Boolean)) { words.push({ text: w, t: wt }); wt = null; } }
      if (!words.length) { gap = true; continue; }
      for (const t of stamps.length ? stamps : [null]) rows.push({ t, words: words.map((w) => ({ ...w })), gap });
      gap = false;
    }
    const timed = rows.some((r) => r.t !== null);
    if (!timed) rows.forEach((r, i) => { r.t = 0.6 + i * 2.6; }); else { let last = 0; rows.forEach((r) => { if (r.t === null) r.t = last + 2.6; last = r.t; }); rows.sort((a, b) => a.t - b.t); }
    rows.forEach((r, i) => {                                                         // spread the words of a line over the time it has
      const next = rows[i + 1] ? rows[i + 1].t : r.t + 4, span = Math.max(0.5, Math.min(next - r.t - 0.2, r.words.length * 0.5 + 0.3)), weights = r.words.map((w) => w.text.length + 2), total = weights.reduce((a, b) => a + b, 0);
      let acc = 0; r.words.forEach((w, k) => { const a = r.t + (span * acc) / total; acc += weights[k]; w.a = w.t ?? a; w.b = Math.max(w.a + 0.12, r.t + (span * acc) / total - 0.04); });
      r.end = r.words[r.words.length - 1].b;
    });
    return { rows, timed };
  }

  // ---------- 2. a lyric line becomes a line of code, with the words still in the order they are sung
  const plain = (w) => w.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f'\u2019]/g, '').replace(/[^a-z0-9_]/g, '');
  const ident = (w) => { let s = plain(w); if (!s) return ''; if (/^\d/.test(s)) s = '_' + s; return RESERVED.has(s) ? s + '_' : s; };
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  function codeify(ws, style, r) {
    const py = style === 'py', out = [];
    ws = ws.reduce((acc, w, i) => {                                                 // "and", "for", "this"... cannot stand alone in code, so they join a neighbour: and_the / andThe
      const s = plain(w.text), prev = acc[acc.length - 1], glue = (a, b) => (py ? a + '_' + b : a + cap(b));
      if (prev && prev.join) { acc[acc.length - 1] = { text: prev.text + ' ' + w.text, id: glue(prev.id, s), a: prev.a, b: w.b, join: RESERVED.has(s) && i < ws.length - 1 }; return acc; }
      if (s && RESERVED.has(s)) { if (i < ws.length - 1) acc.push({ ...w, id: s, join: true }); else if (prev && prev.id) acc[acc.length - 1] = { text: prev.text + ' ' + w.text, id: glue(prev.id, s), a: prev.a, b: w.b }; else acc.push({ ...w, id: s + '_' }); return acc; }
      acc.push({ ...w, id: ident(w.text) }); return acc;
    }, []);
    const id = ws.map((w) => w.id), n = ws.length;
    const T = (i, s = id[i]) => [s, ws[i].a, ws[i].b];
    const str = (from) => { out.push('"'); for (let i = from; i < n; i++) { if (i > from) out.push(' '); out.push(T(i, ws[i].text.replace(/"/g, "'"))); } out.push('"'); };
    const args = (from) => { const k = n - from; if (k <= 0) return; if (k === 1 && /^\d+$/.test(ws[from].text)) out.push(T(from, ws[from].text)); else if (k <= 3 && r() < 0.62) for (let i = from; i < n; i++) { if (i > from) out.push(k === 3 && i === n - 1 ? ', ' : '.'); out.push(T(i)); } else str(from); };
    if (id.some((x) => !x)) { out.push('sing('); str(0); out.push(')'); }           // other scripts: keep the line whole
    else if (n === 1) out.push(T(0), '()');
    else if (n === 2) out.push(T(0), '.', T(1), '()');
    else {
      const pick = r();
      if (n >= 4 && pick < 0.28) { out.push(T(0), ' = ', T(1), '.', T(2), '('); args(3); out.push(')'); }
      else if (n >= 4 && pick < 0.52) { out.push(T(0), '(', T(1), ').', T(2), '('); args(3); out.push(')'); }
      else { out.push(T(0), '.', T(1), '('); args(2); out.push(')'); }
    }
    if (!py) out.push(';');
    const len = out.reduce((a, p) => a + (typeof p === 'string' ? p.length : p[0].length), 0), open = out.reduce((k, p, i) => (typeof p === 'string' && p.endsWith('(') ? i : k), -1);
    return len > 30 && open > 0 && open < out.length - 2 ? [out.slice(0, open + 1), out.slice(open + 1)] : [out];
  }

  // ---------- 3. a camera path nobody else gets: one seed, one film
  function direct(lines, duration, seed) {
    const r = rng(seed * 7919 + 13), R = (a, b) => a + (b - a) * r(), pick = (a) => a[Math.floor(r() * a.length)];
    const CALM = ['#16246e', '#2c1a6a', '#0c5062', '#234272'], HOT = [['#6a4216', '#ffb454'], ['#0c5062', '#5ee7ff'], ['#681c50', '#ff7ac6'], ['#234272', '#dff3ff'], ['#6e2c1a', '#ffb86b'], ['#2c1a6a', '#b9a2ff']];
    const timed = lines.map((l, row) => ({ l, row })).filter((x) => !x.l.pre && x.l.text.trim()).map(({ l, row }) => ({ row, a: l.rt[l.text.search(/\S/)], b: l.rt[l.rt.length - 1] }));
    const cam = [], bursts = []; let sign = r() < 0.5 ? -1 : 1, sinceWide = 0;
    const close = () => ({ w: R(19, 25), yaw: sign * R(8, 24), pitch: R(4, 12), roll: sign * R(1, 5.5), ax: R(650, 740), ay: R(900, 990), follow: 1, dof: 520, dim: 0.5 });
    const wide = (row) => ({ w: R(34, 44), yaw: sign * R(22, 30), pitch: R(13, 17), roll: sign * R(4, 8), ax: 520, ay: 960, follow: 0.3, col: 16, row: Math.max(3, row - 3), dof: 2500, dim: 0.78, mood: pick(CALM) });
    cam.push({ ...close(), t: 0, w: 23, ax: 520, follow: 0, col: 9, row: Math.max(0, lines.findIndex((l) => l.pre && l.text.trim())) + 0.7, dim: 0.62, mood: pick(CALM) });
    timed.forEach((ln, i) => {
      const next = timed[i + 1], gap = next ? next.a - ln.b : 0;
      if (r() < 0.65) sign = -sign;
      const k = { ...close(), t: Math.max(ln.a - 0.1, cam[cam.length - 1].t + 0.2), mood: pick(CALM) };
      cam.push(k);
      if ((ln.b - ln.a > 1.1 && r() < 0.34) || !next) {                             // punch in on the last word, with a burst
        const hot = pick(HOT);
        cam.push({ ...k, t: Math.max(k.t + 0.1, ln.b - 0.34) }, { ...k, t: Math.max(k.t + 0.2, ln.b - 0.05), w: R(13.5, 16), yaw: k.yaw * 0.5, roll: k.roll * 0.4, e: 'out', mood: hot[0] });
        bursts.push({ t: ln.b - 0.08, color: next ? hot[1] : '#ffffff', size: next ? R(0.7, 1.15) : 1.35 });
      }
      sinceWide++;
      if (next && (gap > 1.4 || (sinceWide >= 4 && gap > 0.75 && r() < 0.6))) { cam.push({ ...wide(ln.row), t: ln.b + gap * 0.55 }); sinceWide = 0; }
    });
    const last = timed[timed.length - 1];
    if (last && duration - last.b > 1) cam.push({ ...wide(last.row), t: duration, w: R(38, 46), row: Math.max(2, last.row * 0.6) });
    return { cam, bursts };
  }

  function makeScore({ text, style, name, seed, audioDur }) {
    const { rows, timed } = parseLyrics(text), r = rng(seed), py = style === 'py', raw = style === 'raw', fn = ident(name || 'song') || 'song', pad = raw ? '' : py ? '    ' : '  ';
    const lines = raw ? [] : [pre(py ? `def ${fn}(you):` : `async function ${fn}(you) {`)];
    let used = 0;
    for (const row of rows) {
      if (lines.length > 116) break;
      if (row.gap && used) lines.push(L(''));
      if (raw) lines.push(L(...row.words.flatMap((w, i) => (i ? [' ', [w.text, w.a, w.b]] : [[w.text, w.a, w.b]]))));
      else codeify(row.words, style, r).forEach((pcs, i) => lines.push(L(pad + (i ? pad : ''), ...pcs)));
      used++;
    }
    const end = used ? rows[used - 1].end : 1;
    if (!raw && !py) lines.push(L(['}', end + 0.35, end + 0.45]));
    const duration = Math.max(4, Math.min(600, audioDur ? Math.min(audioDur, end + 3.2) : end + 2.8));
    const file = raw ? (name || 'lyrics') + '.txt' : fn + (py ? '.py' : '.js');
    return { score: { duration, seed, file, title: file, tabs: [file, '{} verse.json'], crumb: raw ? [file] : ['lyrics', file, '\u0192 ' + fn], lines, ...direct(lines, duration, seed) }, rows: rows.length, used, timed };
  }

  // ---------- 4. the page
  const canvas = $('#view'), audio = new Audio(); audio.preload = 'auto';
  let film = null, seed = (Math.random() * 1e9) | 0, playing = false, t0 = 0, at = 0, hasAudio = false, recording = false, raf = 0;
  const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const say = (msg, bad) => { $('#status').textContent = msg; $('#status').classList.toggle('bad', !!bad); };

  function rebuild(keepTime) {
    const made = makeScore({ text: $('#lyrics').value, style: $('#style').value, name: $('#name').value.trim(), seed, audioDur: hasAudio && isFinite(audio.duration) ? audio.duration : 0 });
    if (!made.used) { say('Add at least one lyric line.', true); return false; }
    try { if (film) film.destroy(); film = CodeLyrics.create(canvas, made.score); } catch (e) { say(e.message, true); film = null; return false; }
    if (!keepTime) at = Math.min(made.score.duration - 0.1, (made.score.lines.find((l) => !l.pre && l.rt.length) || { rt: [0] }).rt.slice(-1)[0] + 0.2);
    at = Math.min(at, film.duration - 0.05); paint();
    say(!made.timed ? 'No timestamps found, so lines are spaced 2.6 s apart. Add [mm:ss.xx] or use Tap timing.' : made.used < made.rows ? `Showing the first ${made.used} lines.` : `${made.used} lines \u00b7 ${fmt(film.duration)} \u00b7 animation #${seed % 10000}`, !made.timed);
    return true;
  }
  function paint() { if (!film) return; film.render(at); $('#seek').value = Math.round((at / film.duration) * 1000); $('#clock').textContent = `${fmt(at)} / ${fmt(film.duration)}`; }
  const now = () => (hasAudio ? audio.currentTime : (performance.now() - t0) / 1000);
  function tick() {
    if (!playing) return;
    at = now();
    if (at >= film.duration - 0.02) { at = film.duration - 0.02; paint(); stop(); return; }
    paint(); raf = requestAnimationFrame(tick);
  }
  async function play(from = at >= film.duration - 0.1 ? 0 : at) {
    if (!film) return;
    at = from; t0 = performance.now() - from * 1000;
    if (hasAudio) { audio.currentTime = from; try { await audio.play(); } catch (e) { say('Tap play again to start the song.', true); return; } }
    playing = true; $('#play').textContent = '\u275a\u275a'; tick();
  }
  function stop() { playing = false; cancelAnimationFrame(raf); if (hasAudio) audio.pause(); $('#play').textContent = '\u25b6'; if (recording) recording(); }

  $('#play').onclick = () => (playing ? stop() : play());
  $('#seek').oninput = (e) => { if (!film || recording) return; const was = playing; if (was) stop(); at = (e.target.value / 1000) * film.duration; paint(); };
  let timer = 0; const later = () => { clearTimeout(timer); timer = setTimeout(() => { if (!recording && !tapping) { if (playing) stop(); rebuild(true); } }, 350); };
  $('#lyrics').oninput = later; $('#name').oninput = later; $('#style').onchange = () => rebuild(true);
  $('#shuffle').onclick = () => { if (recording) return; seed = (Math.random() * 1e9) | 0; const was = playing; if (was) stop(); rebuild(true); if (was) play(); };
  $('#song').onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    if (playing) stop();
    audio.src = URL.createObjectURL(f); $('#songName').textContent = f.name;
    audio.onloadedmetadata = () => { hasAudio = true; rebuild(true); };
    audio.onerror = () => { hasAudio = false; say('That file could not be played. Try an MP3 or M4A.', true); };
  };

  // tap along with the song to stamp each line
  let tapping = null;
  $('#tap').onclick = async () => {
    if (recording) return;
    if (tapping) return endTap();
    const lines = $('#lyrics').value.split(/\r?\n/).map((l) => l.replace(/^(\s*\[\d+:\d+(?:[.:]\d+)?\]\s*)+/, '').replace(/^\d+:\d+(?:\.\d+)?\s*[-|]?\s*/, '').trimEnd());
    const todo = lines.map((l, i) => (l.trim() ? i : -1)).filter((i) => i >= 0);
    if (!todo.length) return say('Paste the lyrics first, one line each.', true);
    if (playing) stop();
    tapping = { lines, todo, k: 0, stamps: {} };
    t0 = performance.now(); if (hasAudio) { audio.currentTime = 0; try { await audio.play(); } catch (e) { /* timed on the clock instead */ } }
    document.body.classList.add('tapping'); $('#tap').textContent = 'Done'; showTap();
  };
  function showTap() { const T = tapping; $('#tapLine').textContent = T.k < T.todo.length ? T.lines[T.todo[T.k]] : 'All lines stamped'; $('#tapCount').textContent = `${Math.min(T.k + 1, T.todo.length)} / ${T.todo.length}`; }
  function tapNow() {
    const T = tapping; if (!T || T.k >= T.todo.length) return;
    T.stamps[T.todo[T.k]] = Math.max(0, now() - 0.12); T.k++;
    if (T.k >= T.todo.length) endTap(); else showTap();
  }
  function endTap() {
    const T = tapping; if (!T) return; tapping = null; if (hasAudio) audio.pause();
    const tag = (t) => `[${String(Math.floor(t / 60)).padStart(2, '0')}:${(t % 60).toFixed(2).padStart(5, '0')}] `;
    $('#lyrics').value = T.lines.map((l, i) => (T.stamps[i] !== undefined ? tag(T.stamps[i]) + l : l)).join('\n');
    document.body.classList.remove('tapping'); $('#tap').textContent = 'Tap timing'; rebuild(false);
  }
  $('#tapPad').onclick = tapNow;
  addEventListener('keydown', (e) => { if (tapping && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); tapNow(); } });

  // record the canvas (and the song) while it plays once, in real time
  let actx = null, dest = null;
  $('#make').onclick = async () => {
    if (recording || tapping) return;
    if (!window.MediaRecorder || !canvas.captureStream) return say('This browser cannot record video. Open the page in Chrome or Safari.', true);
    if (playing) stop();
    if (!rebuild(true)) return;
    const type = ['video/mp4;codecs=avc1.640028,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'].find((t) => MediaRecorder.isTypeSupported(t));
    if (!type) return say('This browser cannot record video. Open the page in Chrome or Safari.', true);
    const stream = canvas.captureStream(30);
    if (hasAudio) {
      try { if (!actx) { actx = new (window.AudioContext || window.webkitAudioContext)(); dest = actx.createMediaStreamDestination(); const src = actx.createMediaElementSource(audio); src.connect(dest); src.connect(actx.destination); } await actx.resume(); dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t)); } catch (e) { say('Recording without sound: ' + e.message, true); }
    }
    const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 8e6, audioBitsPerSecond: 192e3 }), chunks = [];
    rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    const done = new Promise((res) => { rec.onstop = res; });
    document.body.classList.add('busy'); $('#result').hidden = true;
    say(`Recording ${fmt(film.duration)} in real time. Keep this tab open and on screen.`);
    recording = () => { recording = false; setTimeout(() => rec.state !== 'inactive' && rec.stop(), 180); };
    rec.start(250); await play(0);
    if (!playing) { recording = false; rec.stop(); document.body.classList.remove('busy'); return; }
    await done; stream.getTracks().forEach((t) => t.kind === 'video' && t.stop());
    document.body.classList.remove('busy');
    const ext = type.startsWith('video/mp4') ? 'mp4' : 'webm', blob = new Blob(chunks, { type: type.split(';')[0] }), url = URL.createObjectURL(blob), fname = `${ident($('#name').value) || 'code-lyrics'}.${ext}`;
    $('#result').hidden = false; $('#out').src = url; $('#save').href = url; $('#save').download = fname;
    const file = new File([blob], fname, { type: blob.type });
    $('#share').hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
    $('#share').onclick = () => navigator.share({ files: [file] }).catch(() => {});
    say(`Done: ${(blob.size / 1e6).toFixed(1)} MB ${ext.toUpperCase()}.${ext === 'webm' ? ' Instagram needs MP4: record in Chrome or Safari for that.' : ''}`);
    $('#result').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  $('#lyrics').value = SAMPLE;
  document.fonts.load('700 60px "JetBrains Mono"').then(() => document.fonts.load('500 40px "JetBrains Mono"')).then(() => rebuild(false), () => rebuild(false));
  window.CodeLyricsPage = { makeScore, parseLyrics, codeify, direct };
})();
