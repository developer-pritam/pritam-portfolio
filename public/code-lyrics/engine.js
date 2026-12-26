// Code Lyrics engine: lyrics typed as code on an editor that floats in space.
// One function of time, so the same score plays live, scrubs, and records the same way.
//   const film = CodeLyrics.create(canvas /* 1080x1920 */, score); film.render(seconds);
// A score: { duration, file, tabs, crumb, lines: [CodeLyrics.line(...) | CodeLyrics.pre('text')], cam: [...], bursts: [...] }
(() => {
  'use strict';
  const W = 1080, H = 1920, D = 1700, MAXL = 128;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const EASE = { io: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), out: (t) => 1 - Math.pow(1 - t, 3), in: (t) => t * t * t, lin: (t) => t, s: (t) => t * t * (3 - 2 * t) };
  const rng = (seed) => { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
  const rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

  const PAL = { kw: '#c792ea', obj: '#ff7ac6', fn: '#6fd3ff', prop: '#7ee8c6', arg: '#ffcf7a', name: '#f3f5ff', str: '#f7e3a0', num: '#ff9e64', punct: '#9fb1d6', comment: '#93a3cc', br: ['#ffd76a', '#d58cff', '#6fd3ff'] };
  const KW = new Set('async def return and or not await import from as function const let var if else while for in class new export default yield with lambda pass is None True False null true false'.split(' '));

  function tokens(text, pal = PAL) {
    const out = [], n = text.length; let i = 0, depth = 0;
    while (i < n) {
      const ch = text[i];
      if (ch === ' ') { i++; continue; }
      if (ch === '#' || (ch === '/' && text[i + 1] === '/')) { out.push([i, n, pal.comment]); break; }
      if (ch === '"' || ch === "'" || ch === '`') { let j = i + 1; while (j < n && text[j] !== ch) j++; out.push([i, Math.min(n, j + 1), pal.str]); i = j + 1; continue; }
      if (/[0-9]/.test(ch)) { let j = i; while (j < n && /[0-9._]/.test(text[j])) j++; out.push([i, j, pal.num]); i = j; continue; }
      if (/[A-Za-z_$]/.test(ch)) {
        let j = i; while (j < n && /[A-Za-z0-9_$]/.test(text[j])) j++;
        const w = text.slice(i, j), next = text[j], prev = text[i - 1]; let k = j; while (text[k] === ' ') k++;
        out.push([i, j, KW.has(w) ? pal.kw : next === '(' ? pal.fn : next === '.' ? (prev === '.' ? pal.prop : pal.obj) : prev === '.' ? pal.prop : text[k] === '=' && text[k + 1] !== '=' ? pal.name : pal.arg]);
        i = j; continue;
      }
      if ('([{'.includes(ch)) { out.push([i, i + 1, pal.br[depth % pal.br.length]]); depth++; i++; continue; }
      if (')]}'.includes(ch)) { depth = Math.max(0, depth - 1); out.push([i, i + 1, pal.br[depth % pal.br.length]]); i++; continue; }
      out.push([i, i + 1, pal.punct]); i++;
    }
    return out;
  }

  // line('    ', ['i', 0.38, 0.52], '.', ['want', 0.56, 0.86], '(') : a [text, start, end] piece is typed as it is sung, a bare string is typed in the gap before the next piece.
  function line(...parts) {
    const pcs = parts.map((p) => (typeof p === 'string' ? { s: p } : { s: p[0], a: p[1], b: p[2] ?? p[1] + 0.3 }));
    for (const p of pcs) if (p.a != null) { const n = p.s.length, dur = Math.min((p.b - p.a) * 0.8, n * 0.075); p.t = [...p.s].map((_, k) => p.a - LEAD + (n === 1 ? 0 : (dur * k) / (n - 1))); }
    pcs.forEach((p, i) => {
      if (p.t) return;
      const next = pcs.slice(i + 1).find((q) => q.t), prev = pcs.slice(0, i).reverse().find((q) => q.t), n = p.s.length;
      if (next) { const t1 = next.t[0], step = prev ? clamp((t1 - prev.t[prev.t.length - 1]) / (n + 1), 0.004, 0.045) : 0.045; p.t = [...p.s].map((_, k) => t1 - step * (n - k)); } else { const t0 = prev ? prev.t[prev.t.length - 1] : 0; p.t = [...p.s].map((_, k) => t0 + 0.045 * (k + 1)); }
    });
    const text = pcs.map((p) => p.s).join(''), rt = pcs.flatMap((p) => p.t);
    for (let i = 1; i < rt.length; i++) rt[i] = Math.max(rt[i], rt[i - 1]);
    return { text, rt };
  }
  const LEAD = 0.15;   // a word starts appearing this long before it is sung, so it can be read along
  const pre = (text) => ({ text, rt: [...text].map(() => -1), pre: true });

  function build(score) {
    const lines = score.lines.map((l) => (typeof l === 'string' ? pre(l) : { ...l, rt: l.rt.slice() })).slice(0, MAXL);
    lines.forEach((l) => {
      const first = l.text.search(/\S/);
      if (first > 0 && !l.pre) for (let i = 0; i < first; i++) l.rt[i] = l.rt[first] - 0.1;
      l.open = l.pre ? -1 : l.text.length ? l.rt[0] : null;
      l.toks = tokens(l.text, score.palette || PAL);
    });
    for (let i = lines.length - 1; i >= 0; i--) if (lines[i].open === null) lines[i].open = lines[i].pre ? -1 : i + 1 < lines.length ? lines[i + 1].open : Infinity;
    const timed = lines.filter((l) => !l.pre && l.text.length);                 // one line is finished before the next one opens
    timed.forEach((l, i) => { const next = timed[i + 1]; if (!next) return; const lim = next.rt[Math.max(0, next.text.search(/\S/))] - 0.12; l.rt = l.rt.map((t) => Math.min(t, lim)); });
    const events = [];
    lines.forEach((l, li) => { if (!l.pre) l.rt.forEach((t, col) => events.push({ t, li, col })); });
    events.sort((a, b) => a.t - b.t || a.li - b.li || a.col - b.col);
    return { ...score, lines, events };
  }

  const VERT = `#version 300 es
in vec2 aP; uniform vec2 uFocus, uAnchor; uniform float uZoom, uD; uniform mat3 uR; out vec2 vP; out float vZ;
void main(){ vec3 q = uR * vec3((aP - uFocus) * uZoom, 0.0); float w = 1.0 - q.z / uD; vec2 s = uAnchor * w + q.xy; vP = aP; vZ = q.z;
  gl_Position = vec4(s.x / 540.0 - w, w - s.y / 960.0, 0.0, w); }`;
  const FRAG = `#version 300 es
precision highp float;
in vec2 vP; in float vZ; out vec4 o;
uniform sampler2D uTex; uniform vec2 uSheet; uniform float uTop, uLh, uCw, uGx, uN, uStarted, uActive, uFlash, uDof, uDim, uTime, uMaxLod, uGlow;
uniform vec4 uRev[32]; uniform vec3 uCur, uBand;
float rev(float li){ int i = int(li); vec4 v = uRev[i >> 2]; int k = i & 3; return k == 0 ? v.x : k == 1 ? v.y : k == 2 ? v.z : v.w; }
void main(){
  vec2 p = vP, uv = p / uSheet;
  float blur = clamp(abs(vZ) / uDof, 0.0, 1.0); blur = blur * blur * (3.0 - 2.0 * blur);
  float lod = blur * uMaxLod;
  vec4 t0 = texture(uTex, uv, lod), g1 = texture(uTex, uv, lod + 2.6), g2 = texture(uTex, uv, lod + 4.6);
  float inside = (p.x >= 0.0 && p.x < uSheet.x && p.y >= 0.0 && p.y < uSheet.y) ? 1.0 : 0.0;
  float li = floor((p.y - uTop) / uLh), vis = 0.0, act = 0.0, xr = 0.0;
  bool body = p.y >= uTop && li >= 0.0 && li < uN;
  if (body) { float c = rev(li); if (c >= 0.0) { xr = uGx + c * uCw; vis = p.x < uGx - uCw * 0.6 ? 1.0 : step(p.x, xr + 1.0); } act = abs(li - uActive) < 0.5 ? 1.0 : 0.0; }
  else if (p.y >= 0.0 && p.y < uTop) vis = 1.0;
  vis *= inside;
  float dim = body ? mix(1.0, uDim, smoothstep(0.4, 3.4, abs(li - uActive))) : uDim * 0.85;
  dim *= mix(1.0, 0.5, blur);
  vec4 col = (t0 + (g1 * 0.5 + g2 * 0.42) * uGlow) * vis * dim;
  float fresh = act * smoothstep(xr - 2.6 * uCw, xr, p.x) * step(p.x, xr + 1.0) * uFlash;
  col.rgb = mix(col.rgb, vec3(col.a) * 1.2, fresh * 0.8);
  float soft = 1.0 - blur * 0.6;
  float under = act * 0.13 * soft;                                                // the line being typed
  if (p.y >= 0.0 && p.y < uTop) under = (p.y < uTop * 0.3 ? 0.05 : p.y < uTop * 0.66 ? 0.085 : 0.04) * soft;   // title, tabs, path
  col += vec4(uBand * under, under) * (1.0 - min(col.a, 1.0));
  float rule = step(abs(p.x - (uGx - uCw * 0.75)), 1.6) * step(uTop, p.y) * step(p.y, uTop + (uStarted + 1.0) * uLh) * 0.3 * soft;
  col += vec4(vec3(0.30, 0.85, 0.80) * rule, rule) * (1.0 - min(col.a, 1.0));
  vec2 c0 = vec2(uCur.x + uCw * 0.13, uCur.y + uLh * 0.17), c1 = vec2(c0.x, uCur.y + uLh * 0.86);
  float dy = clamp(p.y, c0.y, c1.y), dist = length(p - vec2(c0.x, dy));
  float bar = (1.0 - smoothstep(uCw * 0.032, uCw * 0.055, dist)) * uCur.z;
  float halo = exp(-dist * dist / (uCw * uCw * 0.09)) * 0.42 * uCur.z;
  vec2 dv = abs(p - c0) / uCw; float star = (exp(-dv.x * 34.0) * exp(-dv.y * 2.6) + exp(-dv.y * 34.0) * exp(-dv.x * 2.6)) * 0.85 * (0.75 + 0.25 * sin(uTime * 9.0)) * uCur.z;
  col.rgb += vec3(0.80, 0.88, 1.0) * halo + vec3(1.0) * (bar + star);
  col.a = max(col.a, bar);
  o = vec4(min(col.rgb, vec3(1.0)), min(col.a, 1.0));
}`;

  function create(canvas, rawScore, opt = {}) {
    const S = build(rawScore), N = S.lines.length, font = opt.font || '"JetBrains Mono", ui-monospace, Menlo, monospace';
    const main = canvas.getContext('2d'), glc = document.createElement('canvas'); glc.width = W; glc.height = H;
    const gl = glc.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error('WebGL2 is not available in this browser');
    const rnd = rng(S.seed || 7);

    // ---- the sheet: every line drawn once; the shader decides how much of each line shows
    const maxTex = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), opt.maxTexture || 8192), cols = Math.max(24, ...S.lines.map((l) => l.text.length));
    const F = Math.floor(Math.min(opt.fontSize || 112, maxTex / ((cols + 9) * 0.6), maxTex / ((N + 4.4) * 1.62)));
    const sc = document.createElement('canvas'), g = sc.getContext('2d');
    g.font = `600 ${F}px ${font}`;
    const cw = g.measureText('M').width, lh = Math.round(F * 1.62), top = Math.round(lh * 3.15), gx = Math.round(cw * 5.6);
    sc.width = Math.ceil(gx + (cols + 3) * cw); sc.height = Math.ceil(top + (N + 1.2) * lh);
    g.textBaseline = 'alphabetic';
    const small = `500 ${Math.round(F * 0.6)}px ${font}`, tabs = S.tabs || [S.file || 'lyrics.js'], crumb = S.crumb || [S.file || 'lyrics.js'];
    g.font = small; g.fillStyle = '#8492b8'; g.textAlign = 'center'; g.fillText(S.title || S.file || '', sc.width / 2, top * 0.2);
    g.textAlign = 'left';
    let x = cw * 1.2;
    tabs.forEach((t, i) => { g.fillStyle = i ? '#66739a' : '#cdd6f4'; g.fillText(t + (i ? '' : '   \u00d7'), x, top * 0.53); if (!i) { g.fillStyle = '#6fd3ff'; g.fillRect(x - cw * 0.5, top * 0.645, g.measureText(t + '   \u00d7').width + cw, 4); } x += g.measureText(t + '   \u00d7').width + cw * 2.2; });
    g.fillStyle = '#7785ab'; g.fillText(crumb.join('  \u203a  '), cw * 1.2, top * 0.87);
    S.lines.forEach((l, i) => {
      const y = top + i * lh + lh * 0.69;
      g.font = `500 ${Math.round(F * 0.62)}px ${font}`; g.textAlign = 'right'; g.fillStyle = '#56618a'; g.fillText(String(i + 1), gx - cw * 1.5, y - F * 0.04);
      g.font = `700 ${F}px ${font}`; g.textAlign = 'left';
      for (const [a, b, c] of l.toks) { g.fillStyle = c; for (let k = a; k < b; k++) if (l.text[k] !== ' ') g.fillText(l.text[k], gx + k * cw, y); }
    });

    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog));
    gl.useProgram(prog);
    const U = new Proxy({}, { get: (m, k) => (m[k] ??= gl.getUniformLocation(prog, k)) });
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    const x0 = -9000, x1 = sc.width + 12000, y0 = -2500, y1 = sc.height + 2500;
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([x0, y0, x1, y0, x0, y1, x1, y1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'aP'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sc); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.viewport(0, 0, W, H);
    gl.uniform2f(U.uSheet, sc.width, sc.height); gl.uniform1f(U.uTop, top); gl.uniform1f(U.uLh, lh); gl.uniform1f(U.uCw, cw); gl.uniform1f(U.uGx, gx); gl.uniform1f(U.uN, N); gl.uniform1f(U.uD, D); gl.uniform1i(U.uTex, 0);

    // ---- typing state
    const ev = S.events, firstLine = ev.length ? ev[0].li : 0;
    function cursor(t) {
      let lo = 0, hi = ev.length - 1, k = -1;
      while (lo <= hi) { const m = (lo + hi) >> 1; if (ev[m].t <= t) { k = m; lo = m + 1; } else hi = m - 1; }
      if (k < 0) return { li: firstLine, col: ev.length ? ev[0].col : 0, last: -9 };
      return { li: ev[k].li, col: ev[k].col + 1, last: ev[k].t };
    }
    const shown = (l, t) => { if (t < l.open) return -1; let n = 0; while (n < l.rt.length && l.rt[n] <= t) n++; return n; };
    const spot = (c) => [gx + c.col * cw, top + c.li * lh + lh * 0.5];
    function follow(t) { let sx = 0, sy = 0, sw = 0; const k = 12, back = 0.5; for (let i = 0; i < k; i++) { const p = spot(cursor(t - (back * i) / (k - 1))), w = 1 - i / k; sx += p[0] * w; sy += p[1] * w; sw += w; } return [sx / sw, sy / sw]; }   // the camera trails the cursor a little

    // ---- camera: eased between hand-set (or generated) keys, with a slow hand-held drift on top
    const BASE = { w: 20, yaw: -14, pitch: 8, roll: -2, ax: 620, ay: 880, lead: 0, dy: 0, dof: 900, dim: 0.5, follow: 1, col: 0, row: 0, mood: '#1d2a6b', glow: 1 };
    const keys = (S.cam && S.cam.length ? S.cam : [{ t: 0 }]).map((k) => ({ ...k })).sort((a, b) => a.t - b.t);
    keys.reduce((prev, k) => { for (const f in BASE) if (k[f] === undefined) k[f] = prev[f]; return k; }, BASE);
    function cam(t) {
      let i = 0; while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
      const a = keys[i], b = keys[i + 1] || a, span = b.t - a.t, u = span > 0 ? (EASE[b.e] || EASE.io)(clamp((t - a.t) / span, 0, 1)) : 0, c = {};
      for (const f in BASE) c[f] = f === 'mood' ? rgb(a.mood).map((v, j) => mix(v, rgb(b.mood)[j], u)) : mix(a[f], b[f], u);
      const f = follow(t), fixed = [gx + c.col * cw, top + c.row * lh + lh * 0.5];
      c.fx = mix(fixed[0], f[0], c.follow) + c.lead * cw; c.fy = mix(fixed[1], f[1], c.follow) + c.dy * lh;
      c.zoom = W / (c.w * cw);
      c.yaw += Math.sin(t * 0.53 + 1.3) * 1.5; c.pitch += Math.sin(t * 0.41 + 0.4) * 1.1; c.roll += Math.sin(t * 0.37 + 2.2) * 0.7;
      c.ax += Math.sin(t * 0.61) * 7; c.ay += Math.cos(t * 0.47) * 9;
      const ry = (c.yaw * Math.PI) / 180, rx = (c.pitch * Math.PI) / 180, rz = (c.roll * Math.PI) / 180, cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx), cz = Math.cos(rz), sz = Math.sin(rz);
      const m = [[cy, 0, sy], [sx * sy, cx, -sx * cy], [-cx * sy, sx, cx * cy]];                                  // Rx * Ry
      c.R = [[cz * m[0][0] - sz * m[1][0], cz * m[0][1] - sz * m[1][1], cz * m[0][2] - sz * m[1][2]], [sz * m[0][0] + cz * m[1][0], sz * m[0][1] + cz * m[1][1], sz * m[0][2] + cz * m[1][2]], m[2]];
      return c;
    }
    const project = (c, px, py) => { const X = (px - c.fx) * c.zoom, Y = (py - c.fy) * c.zoom, q = c.R.map((r) => r[0] * X + r[1] * Y), w = 1 - q[2] / D; return [c.ax + q[0] / w, c.ay + q[1] / w, w]; };

    // ---- space behind the editor: stars, soft lights, slow snow
    const dot = (col, soft) => { const d = document.createElement('canvas'); d.width = d.height = 128; const q = d.getContext('2d'), gr = q.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, `rgba(${col},1)`); gr.addColorStop(soft, `rgba(${col},.55)`); gr.addColorStop(1, `rgba(${col},0)`); q.fillStyle = gr; q.fillRect(0, 0, 128, 128); return d; };
    const LIGHTS = ['139,92,246', '45,212,191', '245,158,11', '96,165,250', '244,114,182'].map((c) => dot(c, 0.45)), WHITE = dot('255,255,255', 0.25);
    const stars = Array.from({ length: 420 }, () => ({ x: rnd(), y: rnd(), r: 0.5 + rnd() * rnd() * 2.4, d: 0.15 + rnd() * 0.6, p: rnd() * 6.28, s: 0.6 + rnd() * 2.2 }));
    const lights = Array.from({ length: 34 }, () => ({ x: rnd(), y: rnd(), r: 16 + rnd() * 44, d: 0.9 + rnd() * 1.4, a: 0.07 + rnd() * 0.2, c: Math.floor(rnd() * LIGHTS.length), p: rnd() * 6.28 }));
    const flakes = Array.from({ length: S.snow === false ? 0 : 70 }, () => ({ x: rnd(), y: rnd(), r: 2 + rnd() * 6, v: 26 + rnd() * 70, d: 0.6 + rnd() * 1.6, a: 0.2 + rnd() * 0.5, p: rnd() * 6.28 }));
    const wrap = (v, n) => ((v % n) + n) % n;
    function space(t, c) {
      main.globalCompositeOperation = 'source-over'; main.globalAlpha = 1; main.fillStyle = '#020409'; main.fillRect(0, 0, W, H);
      const m = c.mood.map(Math.round), gr = main.createRadialGradient(W * 0.42, H * 0.44, 0, W * 0.42, H * 0.44, H * 0.72);
      gr.addColorStop(0, `rgba(${m},.36)`); gr.addColorStop(0.55, `rgba(${m},.12)`); gr.addColorStop(1, `rgba(${m},0)`); main.fillStyle = gr; main.fillRect(0, 0, W, H);
      const px = -c.yaw * 9 - c.fx * 0.045, py = c.pitch * 9 - c.fy * 0.06, EW = W * 1.5, EH = H * 1.3;
      main.globalCompositeOperation = 'lighter';
      for (const s of stars) { const X = wrap(s.x * EW + px * s.d, EW) - W * 0.25, Y = wrap(s.y * EH + py * s.d, EH) - H * 0.15; main.globalAlpha = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.s + s.p))) * (s.r > 1.6 ? 0.95 : 0.7); main.drawImage(WHITE, X - s.r * 2, Y - s.r * 2, s.r * 4, s.r * 4); }
      for (const l of lights) { const X = wrap(l.x * EW + px * l.d + Math.sin(t * 0.13 + l.p) * 30, EW) - W * 0.25, Y = wrap(l.y * EH + py * l.d + Math.cos(t * 0.11 + l.p) * 24, EH) - H * 0.15; main.globalAlpha = l.a * (0.75 + 0.25 * Math.sin(t * 0.8 + l.p)); main.drawImage(LIGHTS[l.c], X - l.r, Y - l.r, l.r * 2, l.r * 2); }
      for (const f of flakes) { const X = wrap(f.x * EW + px * f.d + Math.sin(t * 0.7 + f.p) * 26, EW) - W * 0.25, Y = wrap(f.y * EH + t * f.v + py * f.d, EH) - H * 0.15; main.globalAlpha = f.a; main.drawImage(WHITE, X - f.r, Y - f.r, f.r * 2, f.r * 2); }
      main.globalAlpha = 1; main.globalCompositeOperation = 'source-over';
    }

    // ---- bursts on the beat, then the lens
    const bursts = (S.bursts || []).map((b, i) => { const r = rng(91 + i * 131), at = spot(cursor(b.t)); at[0] += cw * 1.3; /* beside the word, not on it */ return { ...b, at, rays: Array.from({ length: b.n || 84 }, () => ({ a: r() * 6.283, v: 160 + r() * r() * 620, l: 30 + r() * 150, w: 1 + r() * 2.4, k: r() })) }; });
    function front(t, c) {
      main.globalCompositeOperation = 'lighter';
      for (const b of bursts) {
        const age = t - b.t, life = b.life || 1.25; if (age < 0 || age > life) continue;
        const [X, Y] = project(c, b.at[0], b.at[1]), u = age / life, col = rgb(b.color || '#7dd3fc'), size = b.size || 1, out = 1 - Math.exp(-3.4 * u * (1.2 / life) * life);
        const wash = main.createRadialGradient(X, Y, 0, X, Y, H * 0.75); wash.addColorStop(0, `rgba(${col},${0.26 * Math.pow(1 - u, 2.4)})`); wash.addColorStop(1, `rgba(${col},${0.07 * Math.pow(1 - u, 2.4)})`); main.globalAlpha = 1; main.fillStyle = wash; main.fillRect(0, 0, W, H);
        const core = main.createRadialGradient(X, Y, 0, X, Y, 150 * size); core.addColorStop(0, `rgba(255,255,255,${0.42 * Math.pow(1 - u, 4)})`); core.addColorStop(0.3, `rgba(${col},${0.3 * Math.pow(1 - u, 3)})`); core.addColorStop(1, `rgba(${col},0)`); main.fillStyle = core; main.fillRect(X - 200 * size, Y - 200 * size, 400 * size, 400 * size);
        main.lineCap = 'round';
        for (const r of b.rays) { const d1 = r.v * size * out, d0 = Math.max(0, d1 - r.l * size * (1 - u * 0.7)), cs = Math.cos(r.a), sn = Math.sin(r.a); main.globalAlpha = Math.pow(1 - u, 1.4) * (0.45 + 0.55 * r.k); main.strokeStyle = r.k > 0.72 ? '#ffffff' : `rgb(${col})`; main.lineWidth = r.w * size; main.beginPath(); main.moveTo(X + cs * d0, Y + sn * d0 * 0.9); main.lineTo(X + cs * d1, Y + sn * d1 * 0.9); main.stroke(); }
      }
      main.globalAlpha = 1; main.globalCompositeOperation = 'source-over';
      const v = main.createRadialGradient(W / 2, H * 0.47, H * 0.22, W / 2, H * 0.47, H * 0.74); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.62)'); main.fillStyle = v; main.fillRect(0, 0, W, H);
    }

    const revArr = new Float32Array(128);
    function render(t) {
      t = clamp(t, 0, (S.duration || 1e9) - 1e-4);
      const c = cam(t), cur = cursor(t), idle = t - cur.last;
      space(t, c);
      let started = 0; for (let i = 0; i < 128; i++) { revArr[i] = i < N ? shown(S.lines[i], t) : -1; if (revArr[i] >= 0) started = i; }
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4fv(U['uRev[0]'], revArr); gl.uniform1f(U.uStarted, started); gl.uniform1f(U.uActive, cur.li);
      gl.uniform3f(U.uCur, gx + cur.col * cw, top + cur.li * lh, idle > 0.45 && Math.floor((idle - 0.45) / 0.42) % 2 === 0 ? 0.12 : 1);
      gl.uniform1f(U.uFlash, Math.exp(-Math.max(0, idle) / 0.17)); gl.uniform1f(U.uDof, c.dof); gl.uniform1f(U.uDim, c.dim); gl.uniform1f(U.uTime, t); gl.uniform1f(U.uMaxLod, 4.2); gl.uniform1f(U.uGlow, c.glow);
      const band = c.mood.map((v, i) => clamp([0.5, 0.58, 0.82][i] * 0.7 + (v / 255) * 0.9, 0, 1)); gl.uniform3f(U.uBand, band[0], band[1], band[2]);
      gl.uniform2f(U.uFocus, c.fx, c.fy); gl.uniform2f(U.uAnchor, c.ax, c.ay); gl.uniform1f(U.uZoom, c.zoom);
      gl.uniformMatrix3fv(U.uR, false, new Float32Array([c.R[0][0], c.R[1][0], c.R[2][0], c.R[0][1], c.R[1][1], c.R[2][1], c.R[0][2], c.R[1][2], c.R[2][2]]));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      main.drawImage(glc, 0, 0);
      front(t, c);
    }
    const destroy = () => { const lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext(); };
    return { render, destroy, score: S, duration: S.duration, cursor, fontSize: F };
  }

  window.CodeLyrics = { create, line, pre, tokens, rng, PAL, W, H };
})();
