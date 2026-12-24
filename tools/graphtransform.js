(TT => {
  // ---- Pure logic: y = a f(bx + c) + d on a fixed list of base graphs (no parser, works offline) ----
  // va: vertical asymptotes. ha: horizontal asymptotes, side +1 (x → +∞), −1 (x → −∞) or 0 (both). inf: sides where |f| → ∞. pts: key points.
  const BASE = [
    { k: 'x2', t: 'x²', f: x => x * x, df: x => 2 * x, va: [], ha: [], inf: [1, -1], pts: [[0, 0], [1, 1], [-1, 1]] },
    { k: 'x3', t: 'x³', f: x => x * x * x, df: x => 3 * x * x, va: [], ha: [], inf: [1, -1], pts: [[0, 0], [1, 1]] },
    { k: 'rec', t: '1/x', f: x => 1 / x, df: x => -1 / (x * x), va: [0], ha: [{ y: 0, side: 0 }], inf: [], pts: [[1, 1], [-1, -1]] },
    { k: 'exp', t: 'eˣ', f: Math.exp, df: Math.exp, va: [], ha: [{ y: 0, side: -1 }], inf: [1], pts: [[0, 1]] },
    { k: 'ln', t: 'ln x', f: x => x > 0 ? Math.log(x) : NaN, df: x => x > 0 ? 1 / x : NaN, va: [0], ha: [], inf: [1], pts: [[1, 0]] },
    { k: 'sin', t: 'sin x', f: Math.sin, df: Math.cos, va: [], ha: [], inf: [], pts: [[0, 0], [Math.PI / 2, 1]] },
    { k: 'rat', t: '(x + 1)/(x − 2)', f: x => (x + 1) / (x - 2), df: x => -3 / ((x - 2) * (x - 2)), va: [2], ha: [{ y: 1, side: 0 }], inf: [], pts: [[-1, 0], [0, -0.5]] },
  ];
  const sg = v => v < 0 ? -1 : v > 0 ? 1 : 0;
  const num = v => { const x = +(+v).toFixed(3); return (x < 0 ? '−' : '') + Math.abs(x); };
  const gt = TT.gt = {
    BASE,
    apply: (f, T) => x => T.a * f(T.b * x + T.c) + T.d,
    // A point (x₀, y₀) on y = f(x) moves to ((x₀ − c)/b, a·y₀ + d).
    mapPoint: ([x, y], T) => T.b ? [(x - T.c) / T.b, T.a * y + T.d] : null,
    // Steps for y = a f(bx + c) + d, in an order that works: translate in x, scale in x, scale in y, translate in y.
    words: T => {
      if (!T.b) return null;
      const w = [];
      if (T.c) w.push(`Translate ${num(Math.abs(T.c))} unit${Math.abs(T.c) === 1 ? '' : 's'} in the ${T.c > 0 ? 'negative' : 'positive'} x-direction (replace x by x ${T.c > 0 ? '+ ' + num(T.c) : '− ' + num(-T.c)}).`);
      if (T.b < 0) w.push('Reflect in the y-axis (replace x by −x).');
      if (Math.abs(T.b) !== 1) w.push(`Scale parallel to the x-axis by factor 1/${num(Math.abs(T.b))} = ${num(1 / Math.abs(T.b))} (replace x by ${num(Math.abs(T.b))}x).`);
      if (T.a < 0) w.push('Reflect in the x-axis (multiply y by −1).');
      if (Math.abs(T.a) !== 1) w.push(`Scale parallel to the y-axis by factor ${num(Math.abs(T.a))}.`);
      if (T.d) w.push(`Translate ${num(Math.abs(T.d))} unit${Math.abs(T.d) === 1 ? '' : 's'} in the ${T.d > 0 ? 'positive' : 'negative'} y-direction.`);
      return w;
    },
    // Asymptotes of y = a f(bx + c) + d, then of the extra step (none, abs, absx, recip, deriv). recip needs the zeros of g.
    asymptotes: (B, T, extra = 'none', zeros = []) => {
      if (!T.b || !T.a) return { va: [], ha: [] };
      let va = B.va.map(v => (v - T.c) / T.b), ha = B.ha.map(h => ({ y: T.a * h.y + T.d, side: h.side * sg(T.b) })), inf = B.inf.map(s => s * sg(T.b));
      if (extra === 'abs') ha = ha.map(h => ({ y: Math.abs(h.y), side: h.side }));
      if (extra === 'absx') { va = va.filter(v => v >= 0).flatMap(v => v ? [v, -v] : [0]); ha = ha.filter(h => h.side >= 0).map(h => ({ y: h.y, side: 0 })); }
      if (extra === 'recip') { const h2 = ha.filter(h => h.y).map(h => ({ y: 1 / h.y, side: h.side })); inf.forEach(s => h2.push({ y: 0, side: s })); va = zeros.slice(); ha = h2; }
      if (extra === 'deriv') ha = [];
      // Merge one-sided asymptotes that are the same line.
      const H = []; ha.forEach(h => { const o = H.find(q => Math.abs(q.y - h.y) < 1e-9); if (o) { if (o.side !== h.side) o.side = 0; } else H.push({ ...h }); });
      return { va: [...new Set(va.map(v => +v.toFixed(9)))].sort((p, q) => p - q), ha: H };
    },
    // Zeros of h on [x0, x1]: sign changes (not across an asymptote) and touching zeros.
    roots: (h, x0, x1, n = 1600) => {
      const out = [], dx = (x1 - x0) / n, add = x => { if (Math.abs(h(x)) < 1e-7 && !out.some(p => Math.abs(p - x) < dx * 2)) out.push(+x.toFixed(9)); };
      for (let i = 0; i < n; i++) {
        let lo = x0 + i * dx, hi = lo + dx; const a = h(lo), b = h(hi), p = h(lo - dx);
        if (!isFinite(a) || !isFinite(b)) continue;
        if (a === 0) { add(lo); continue; }
        if (a * b < 0) { for (let k = 0; k < 80; k++) { const c = (lo + hi) / 2; h(lo) * h(c) <= 0 ? hi = c : lo = c; } add((lo + hi) / 2); continue; }
        // |h| dips near 0 without a sign change (a touching root): minimise |h| around this sample.
        if (isFinite(p) && Math.abs(a) <= Math.abs(p) && Math.abs(a) <= Math.abs(b) && Math.abs(a) < 0.05) {
          lo -= dx;
          for (let k = 0; k < 100; k++) { const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3; Math.abs(h(m1)) < Math.abs(h(m2)) ? hi = m2 : lo = m1; }
          add((lo + hi) / 2);
        }
      }
      return out;
    },
    // The extra step applied to g (dg is g').
    extra: (g, kind, dg) => kind === 'abs' ? x => Math.abs(g(x)) : kind === 'absx' ? x => g(Math.abs(x)) : kind === 'recip' ? x => 1 / g(x) : kind === 'deriv' ? dg : g,
  };

  // ---- Questions: lvl 1 Easy, 2 Medium (the original set), 3 Hard. { q, ans: [u, v], how, hint?, kind?, T? }
  const pm = v => v ? (v > 0 ? ' + ' : ' − ') + num(Math.abs(v)) : '', lin = T => `${T.b === 1 ? '' : T.b === -1 ? '−' : num(T.b)}x${pm(T.c)}`;
  const eqOf = (T, f = 'f') => `y = ${T.a === 1 ? '' : T.a === -1 ? '−' : num(T.a)}${f}(${T.b === 1 ? '' : T.b === -1 ? '−' : num(T.b)}x${T.c ? (T.c > 0 ? ' + ' : ' − ') + num(Math.abs(T.c)) : ''})${T.d ? (T.d > 0 ? ' + ' : ' − ') + num(Math.abs(T.d)) : ''}`;
  const P = p => `(${num(p[0])}, ${num(p[1])})`;
  const pointQ = (T, p, eq) => { const q = gt.mapPoint(p, T);
    return { q: `The point ${P(p)} is on y = f(x). Find the point it moves to on ${eq}.`, ans: q, how: `x: solve ${lin(T)} = ${num(p[0])} ⇒ x = ${num(q[0])}; y: ${num(T.a)} × ${num(p[1])}${pm(T.d)} = ${num(q[1])}` }; };
  gt.makeQ = lvl => {
    if (lvl === 1) {   // one step at a time
      const T = { a: 1, b: 1, c: 0, d: 0 }, k = TT.pick(['c', 'd', 'a']);
      if (k === 'a') T.a = TT.pick([2, 3, -1]); else T[k] = TT.pick([-3, -2, -1, 1, 2, 3]);
      return pointQ(T, [TT.rint(-3, 4), TT.rint(-3, 4)], eqOf(T));
    }
    if (lvl !== 3) {
      const T = { a: TT.pick([-2, -1, 2, 3, 0.5]), b: TT.pick([-1, 2, 3, 0.5]), c: TT.rint(-4, 4), d: TT.rint(-4, 4) }, k = TT.rint(0, 1), eq = eqOf(T);
      if (k === 0) return pointQ(T, [TT.rint(-3, 5), TT.rint(-3, 5)], eq);
      const A = gt.asymptotes(BASE[2], T);
      return { q: `f(x) = 1/x. Give the asymptotes of ${eq} as x = ?, y = ?`, ans: [A.va[0], A.ha[0].y], how: `x: ${lin(T)} = 0 ⇒ x = ${num(A.va[0])}; y: ${num(T.a)} × 0${pm(T.d)} = ${num(A.ha[0].y)}` };
    }
    const T = { a: TT.pick([-3, -2, -1, 2, 3, 0.5]), b: TT.pick([-2, -1, 2, 3, 0.5]), c: TT.rint(-4, 4), d: TT.rint(-4, 4) }, kind = TT.pick(['back', 'words', 'find', 'rat', 'recip']);
    if (kind === 'back') {   // image known, find the original point
      const X = TT.rint(-4, 4), y0 = TT.rint(-4, 5), p = [T.b * X + T.c, y0], q = [X, T.a * y0 + T.d];   // image x whole, so the question shows exact numbers
      return { kind, T, ans: p, q: `The point ${P(q)} lies on ${eqOf(T)}. Which point on y = f(x) did it come from?`,
        how: `old x = ${lin(T).replace(/x/, `(${num(q[0])})`)} = ${num(p[0])}; old y = (${num(q[1])}${pm(-T.d)}) ÷ ${num(T.a)} = ${num(p[1])}`, hint: 'Work backwards: the old x is bx + c at the new x; the old y is (new y − d) ÷ a.' };
    }
    if (kind === 'words') {   // the steps in words, then the image
      const p = [TT.rint(-3, 5), TT.rint(-3, 5)], q = gt.mapPoint(p, T), w = gt.words(T);
      return { kind, T, ans: q, q: `The curve y = f(x) passes through ${P(p)}. It is transformed by these steps in order: ${w.map((t, i) => `(${i + 1}) ${t.replace(/ \(.*\)\.$/, '.')}`).join(' ')} Find the image of ${P(p)}.`,
        how: `The steps give ${eqOf(T)}, so ${P(p)} → ${P(q)}.`, hint: 'Follow each step on the point: a translation adds, a scale multiplies, a reflection changes a sign.' };
    }
    if (kind === 'find') {   // find c and d from a point and its image
      const a = TT.pick([-2, -1, 2, 3]), c = TT.rint(-5, 5) || 2, d = TT.rint(-5, 5) || -3, p = [TT.rint(-3, 4), TT.rint(-3, 4)], S = { a, b: 1, c, d }, q = gt.mapPoint(p, S);
      return { kind, T: S, ans: [c, d], q: `The curve y = f(x) passes through ${P(p)}. The curve y = ${a === -1 ? '−' : num(a)}f(x + c) + d passes through the image point ${P(q)}. Find c and d. (Answer as c, d)`,
        how: `x: ${num(q[0])} + c = ${num(p[0])} ⇒ c = ${num(c)}; y: ${num(a)} × ${num(p[1])} + d = ${num(q[1])} ⇒ d = ${num(d)}`, hint: 'The image x satisfies x + c = old x; the image y is a × old y + d.' };
    }
    if (kind === 'rat') {   // asymptotes of a transformed rational graph
      const A = gt.asymptotes(BASE[6], T);
      return { kind, T, ans: [A.va[0], A.ha[0].y], q: `f(x) = (x + 1)/(x − 2). Give the asymptotes of ${eqOf(T)} as x = ?, y = ?`,
        how: `f has x = 2 and y = 1. x: ${lin(T)} = 2 ⇒ x = ${num(A.va[0])}; y: ${num(T.a)} × 1${pm(T.d)} = ${num(A.ha[0].y)}`, hint: 'Find the asymptotes of f first (x = 2, y = 1), then move them like any other line.' };
    }
    const S = { a: 1, b: TT.pick([-1, 2, 0.5]), c: TT.rint(-3, 3), d: 0 }, p = [TT.rint(-3, 4), TT.pick([-4, -2, -0.5, 0.5, 2, 4, 5])], m = gt.mapPoint(p, S), ans = [m[0], 1 / p[1]];
    return { kind, T: S, ans, q: `The point ${P(p)} lies on y = f(x). Find the corresponding point on ${eqOf(S, '1/f')}.`,
      how: `x: solve ${lin(S)} = ${num(p[0])} ⇒ x = ${num(ans[0])}; y: 1 ÷ ${num(p[1])} = ${num(ans[1])}`, hint: 'Move x as usual (solve bx + c = old x), then take the reciprocal of the y-value.' };
  };
  // Printable worksheet: the questions are already plain text; the answer key shows the point (or x =, y = / c, d) and the working.
  TT.qmakers.graphtransform = { make(lv) { const ch = gt.makeQ(lv), [u, v] = ch.ans.map(num);
    return { q: ch.q, a: (/asymptotes/.test(ch.q) ? `x = ${u}, y = ${v}` : ch.kind === 'find' ? `c = ${u}, d = ${v}` : `(${u}, ${v})`) + ' — ' + ch.how }; } };
  // Two numbers (x, y; fractions fine) within 0.01 of the answer.
  gt.isRight = (ch, raw) => {
    const v = String(raw).replace(/[−–]/g, '-').replace(/[()xycd=]/g, '').split(/[,;\s]+/).filter(Boolean).map(t => t.includes('/') ? t.split('/')[0] / t.split('/')[1] : +t);
    return v.length === 2 && v.every((x, i) => Math.abs(x - ch.ans[i]) < 0.01);
  };

  TT.tools.graphtransform = {
    name: 'Graph transformations', subject: 'Maths', level: 'JC1–2',
    blurb: 'Take a base graph to y = af(bx + c) + d with sliders, then y = |f(x)|, f(|x|), 1/f(x) or f′(x). See the asymptotes, intercepts and the order of the steps in words.',
    mount(el) {
      const EX = [['none', 'y = g(x)'], ['abs', '|g(x)|'], ['absx', 'g(|x|)'], ['recip', '1/g(x)'], ['deriv', 'g′(x)']];
      const s = { i: 0, a: 1, b: 1, c: 0, d: 0, ex: 'none' }, W = 8, H = 6;
      el.innerHTML = `<style>
        .gt-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink);aspect-ratio:4/3}
        .gt-svg .ax{stroke:currentColor;stroke-width:1.5;opacity:.7}.gt-svg .gd{stroke:currentColor;opacity:.08}
        .gt-svg .as{stroke:currentColor;stroke-width:1.5;stroke-dasharray:6 5;opacity:.75}
        .gt-eq{font-size:22px;font-weight:700;margin:6px 0}
      </style>
      <div class="split"><div><svg id="gt-s" class="gt-svg" viewBox="0 0 400 300" role="img" aria-label="Graph of the base function and its transformation"></svg>
        <p class="note">Grey dashed: y = f(x). Blue: y = g(x) = af(bx + c) + d. Red: the extra step. Dashed lines: asymptotes.</p></div>
      <div class="panel">
        <div class="row chips">${BASE.map((b, i) => `<button class="chip" data-i="${i}">f(x) = ${b.t}</button>`).join('')}</div>
        <p class="gt-eq" id="gt-eq"></p>
        ${[['a', 'a (stretch in y)', -3, 3], ['b', 'b (stretch in x)', -3, 3], ['c', 'c (shift in x)', -5, 5], ['d', 'd (shift in y)', -5, 5]].map(([k, l, mn, mx]) =>
          `<label for="gt-${k}">${l} = <b id="gt-${k}v">${s[k]}</b></label><input type="range" id="gt-${k}" min="${mn}" max="${mx}" step="0.5" value="${s[k]}">`).join('')}
        <div class="seg" role="group" aria-label="Extra step">${EX.map(([k, t]) => `<button data-x="${k}">${t}</button>`).join('')}</div>
        <ol class="steps" id="gt-w" aria-live="polite"></ol>
        <ul class="facts" id="gt-f"></ul>
        <div class="card"><b>Try a question</b><p id="gt-q">Press New question.</p><label for="gt-ans">Answer as x, y</label><input id="gt-ans" autocomplete="off">
          <div class="row"><button class="pri" id="gt-new">New question</button>${TT.levelSel('gt')}<button id="gt-chk">Check</button></div><p id="gt-r" aria-live="polite"></p><p class="note tt-teacher" id="gt-t"></p></div>
      </div></div>`;
      const $ = id => el.querySelector('#' + id), svg = $('gt-s');
      const X = x => (x + W) / (2 * W) * 400, Y = y => 150 - y / H * 150;
      const path = (h, cls, st) => {
        let d = '', up = false, py = 0;
        for (let i = 0; i <= 800; i++) { const x = -W + 2 * W * i / 800, y = h(x); if (!isFinite(y) || Math.abs(y) > 60) { up = false; continue; } const sy = Y(y); if (up && Math.abs(sy - py) > 300) up = false; d += (up ? 'L' : 'M') + X(x).toFixed(1) + ' ' + sy.toFixed(1); up = true; py = sy; }
        return `<path d="${d}" style="fill:none;${st}"/>`;
      };
      const coeff = () => { const { a, b, c, d } = s; const inner = `${b === 1 ? '' : b === -1 ? '−' : num(b)}x${c ? (c > 0 ? ' + ' : ' − ') + num(Math.abs(c)) : ''}`; return `${a === 1 ? '' : a === -1 ? '−' : num(a)}f(${inner})${d ? (d > 0 ? ' + ' : ' − ') + num(Math.abs(d)) : ''}`; };
      const draw = () => {
        el.querySelectorAll('.chips .chip').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === s.i));
        el.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.x === s.ex));
        ['a', 'b', 'c', 'd'].forEach(k => $('gt-' + k + 'v').textContent = num(s[k]));
        const B = BASE[s.i], T = { a: s.a, b: s.b, c: s.c, d: s.d };
        let g = '';
        for (let v = -W; v <= W; v++) g += `<line class="gd" x1="${X(v)}" x2="${X(v)}" y1="0" y2="300"/>` + (v && v % 2 === 0 ? `<text class="lbl" x="${X(v)}" y="${Y(0) + 15}" style="font-size:10px">${num(v)}</text>` : '');
        for (let v = -H; v <= H; v++) g += `<line class="gd" y1="${Y(v)}" y2="${Y(v)}" x1="0" x2="400"/>` + (v && v % 2 === 0 ? `<text class="lbl" y="${Y(v) + 4}" x="${X(0) - 10}" style="font-size:10px">${num(v)}</text>` : '');
        g += `<line class="ax" x1="0" x2="400" y1="${Y(0)}" y2="${Y(0)}"/><line class="ax" x1="${X(0)}" x2="${X(0)}" y1="0" y2="300"/>`;
        $('gt-eq').textContent = `f(x) = ${B.t},  g(x) = ${coeff()}` + (s.ex === 'none' ? '' : `,  showing y = ${EX.find(e => e[0] === s.ex)[1]}`);
        const steps = gt.words(T), facts = [];
        g += path(B.f, '', 'stroke:currentColor;stroke-width:2;stroke-dasharray:5 5;opacity:.4');
        if (!steps) { svg.innerHTML = g; $('gt-w').innerHTML = '<li class="bad">b cannot be 0: f(0x + c) is a constant, not a transformation of the graph.</li>'; $('gt-f').innerHTML = ''; return; }
        const gf = gt.apply(B.f, T), dg = x => T.a * T.b * B.df(T.b * x + T.c), h = gt.extra(gf, s.ex, dg);
        const zg = s.ex === 'recip' ? gt.roots(gf, -W, W) : [], A = gt.asymptotes(B, T, s.ex, zg);
        A.va.forEach(v => { if (Math.abs(v) <= W) g += `<line class="as" x1="${X(v)}" x2="${X(v)}" y1="0" y2="300"/>`; });
        A.ha.forEach(q => { if (Math.abs(q.y) <= H) g += `<line class="as" y1="${Y(q.y)}" y2="${Y(q.y)}" x1="${q.side > 0 ? X(0) : 0}" x2="${q.side < 0 ? X(0) : 400}"/>`; });
        g += path(gf, '', `stroke:var(--blue);stroke-width:${s.ex === 'none' ? 3.5 : 2};${s.ex === 'none' ? '' : 'opacity:.45'}`);
        if (s.ex !== 'none') g += path(h, '', 'stroke:var(--red);stroke-width:3.5');
        // Key points of f and where they go (only for g itself).
        if (s.ex === 'none') B.pts.forEach(p => { const q = gt.mapPoint(p, T); if (Math.abs(q[0]) <= W && Math.abs(q[1]) <= H) g += `<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="5" style="fill:var(--sun);stroke:#14161f;stroke-width:1.5"/>`; });
        const zs = gt.roots(h, -W, W), y0 = h(0);
        zs.forEach(z => g += `<circle cx="${X(z)}" cy="${Y(0)}" r="4.5" style="fill:var(--ok);stroke:#14161f"/>`);
        if (isFinite(y0) && Math.abs(y0) <= H) g += `<circle cx="${X(0)}" cy="${Y(y0)}" r="4.5" style="fill:var(--ok);stroke:#14161f"/>`;
        svg.innerHTML = g;
        const st = steps.length ? steps.slice() : ['No change: a = 1, b = 1, c = 0, d = 0.'];
        if (s.ex === 'abs') st.push('Then y = |g(x)|: keep the part on or above the x-axis and reflect the part below it in the x-axis.');
        if (s.ex === 'absx') st.push('Then y = g(|x|): keep the part for x ≥ 0, delete the part for x < 0, and reflect the kept part in the y-axis.');
        if (s.ex === 'recip') st.push('Then y = 1/g(x): x-intercepts of g become vertical asymptotes, g → ±∞ gives y → 0, a maximum of g becomes a minimum (and the other way round), and points where g = ±1 stay put.');
        if (s.ex === 'deriv') st.push('Then y = g′(x): stationary points of g become x-intercepts, g increasing means g′ above the axis, g decreasing means g′ below.');
        $('gt-w').innerHTML = st.map(t => `<li>${TT.esc(t)}</li>`).join('');
        if (s.ex === 'none') facts.push('Key points: ' + B.pts.map(p => { const q = gt.mapPoint(p, T); return `(${num(p[0])}, ${num(p[1])}) → (${num(q[0])}, ${num(q[1])})`; }).join(',  '));
        facts.push('Vertical asymptotes: ' + (A.va.length ? A.va.map(v => 'x = ' + num(v)).join(', ') : 'none'));
        if (s.ex !== 'deriv') facts.push('Horizontal asymptotes: ' + (A.ha.length ? A.ha.map(q => `y = ${num(q.y)}${q.side ? ` (as x → ${q.side > 0 ? '+' : '−'}∞)` : ''}`).join(', ') : 'none'));
        facts.push('x-intercepts (on screen): ' + (zs.length ? zs.slice(0, 8).map(z => `(${num(z)}, 0)`).join(', ') + (zs.length > 8 ? ', …' : '') : 'none'));
        facts.push('y-intercept: ' + (isFinite(y0) ? `(0, ${num(y0)})` : 'none'));
        $('gt-f').innerHTML = facts.map(t => `<li>${TT.esc(t)}</li>`).join('');
      };
      ['a', 'b', 'c', 'd'].forEach(k => $('gt-' + k).oninput = e => { s[k] = +e.target.value; draw(); });
      el.querySelectorAll('.chips .chip').forEach(b => b.onclick = () => { s.i = +b.dataset.i; draw(); });
      el.querySelectorAll('.seg button').forEach(b => b.onclick = () => { s.ex = b.dataset.x; draw(); });
      let ch = null;
      $('gt-new').onclick = () => {
        ch = gt.makeQ(TT.level('gt'));
        $('gt-q').textContent = ch.q; $('gt-r').textContent = ''; $('gt-ans').value = ''; $('gt-t').textContent = 'Teacher: ' + ch.how;
      };
      $('gt-chk').onclick = () => {
        if (!ch) return; const ok = gt.isRight(ch, $('gt-ans').value);
        $('gt-r').className = ok ? 'ok' : 'bad'; $('gt-r').textContent = ok ? 'Correct! ' + ch.how : 'Not yet. ' + (ch.hint || 'Undo the inside for x (solve bx + c = old x); do the outside to y (a × old y + d).');
      };
      draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
