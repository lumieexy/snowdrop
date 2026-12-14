(TT => {
  // ---- Pure logic (TT.vr), tested by checks/volrev.js ----
  const vr = TT.vr = {
    // Simpson's rule; n is made even.
    simpson: (f, a, b, n = 2000) => { n += n % 2; const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; },
    // Lower and upper sums with n strips: the least and greatest h on each strip (sampled; exact at the ends, so exact for monotone h). NaN if h is undefined somewhere.
    sums: (h, a, b, n) => {
      const dx = (b - a) / n, strips = []; let lower = 0, upper = 0;
      for (let i = 0; i < n; i++) {
        const x0 = a + i * dx; let lo = Infinity, hi = -Infinity;
        for (let j = 0; j <= 16; j++) { const v = h(x0 + dx * j / 16); if (!isFinite(v)) return { dx, lower: NaN, upper: NaN, strips: [] }; lo = Math.min(lo, v); hi = Math.max(hi, v); }
        strips.push({ x0, x1: x0 + dx, lo, hi }); lower += lo * dx; upper += hi * dx;
      }
      return { dx, lower, upper, strips };
    },
    // Where d(x) = 0 on [a, b]: sign changes found on a fine scan, then bisection.
    roots: (d, a, b, n = 400) => {
      const out = [], add = x => { if (!out.some(r => Math.abs(r - x) < (b - a) / n)) out.push(x); };
      for (let i = 0; i < n; i++) {
        let lo = a + (b - a) * i / n, hi = a + (b - a) * (i + 1) / n; const dl = d(lo), dh = d(hi);
        if (dl === 0) add(lo); else if (dl * dh < 0) { for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; d(lo) * d(m) <= 0 ? hi = m : lo = m; } add((lo + hi) / 2); }
      }
      if (d(b) === 0) add(b);
      return out;
    },
    // Area between y = f and y = g on [a, b], split where they cross.
    between: (f, g, a, b) => {
      const cuts = [a, ...vr.roots(x => f(x) - g(x), a, b).filter(x => x > a + 1e-9 && x < b - 1e-9), b];
      const pieces = cuts.slice(1).map((x1, i) => { const x0 = cuts[i], m = (x0 + x1) / 2; return { x0, x1, fTop: f(m) >= g(m), area: Math.abs(vr.simpson(x => f(x) - g(x), x0, x1)) }; });
      return { pieces, total: pieces.reduce((s, p) => s + p.area, 0) };
    },
    volX: (f, a, b) => Math.PI * vr.simpson(x => f(x) ** 2, a, b),
    monotone: (f, a, b) => { let up = true, down = true; for (let i = 0; i < 200; i++) { const d = f(a + (b - a) * (i + 1) / 200) - f(a + (b - a) * i / 200); if (d <= 0) up = false; if (d >= 0) down = false; } return up || down; },
    // x = g(y) for a monotone f on [a, b], by bisection.
    inverse: (f, a, b) => { const inc = f(b) > f(a); return y => { let lo = a, hi = b; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; (f(m) < y) === inc ? lo = m : hi = m; } return (lo + hi) / 2; }; },
    // Volume when the region between the curve and the y-axis, from y = f(a) to y = f(b), turns about the y-axis: π ∫ x² dy.
    volY: (f, a, b) => { const g = vr.inverse(f, a, b), c = Math.min(f(a), f(b)), d = Math.max(f(a), f(b)); return { c, d, V: Math.PI * vr.simpson(y => g(y) ** 2, c, d, 400) }; },
    // Curves: sq = y² as text, g2 = x² in terms of y as text (true only for x in inv).
    curves: [
      { t: 'x²', f: x => x * x, sq: 'x⁴', g2: 'y', inv: [-Infinity, Infinity], lo: -2, hi: 2, a: 0, b: 2 },
      { t: '√x', f: x => Math.sqrt(x), sq: 'x', g2: 'y⁴', inv: [0, Infinity], lo: 0, hi: 4, a: 0, b: 4 },
      { t: 'eˣ', f: x => Math.exp(x), sq: 'e²ˣ', g2: '(ln y)²', inv: [-Infinity, Infinity], lo: -1, hi: 2, a: 0, b: 1 },
      { t: 'sin x', f: x => Math.sin(x), sq: 'sin²x', g2: '(sin⁻¹ y)²', inv: [-Math.PI / 2, Math.PI / 2], lo: 0, hi: 2 * Math.PI, a: 0, b: Math.PI },
      { t: '4 − x²', f: x => 4 - x * x, sq: '(4 − x²)²', g2: '4 − y', inv: [-Infinity, Infinity], lo: -2, hi: 3, a: 0, b: 2 },
      { t: '1/x', f: x => 1 / x, sq: '1/x²', g2: '1/y²', inv: [-Infinity, Infinity], lo: 0.5, hi: 4, a: 1, b: 3 },
    ],
    pairs: [
      { t: 'y = x and y = x²', f: x => x, g: x => x * x, ft: 'x', gt: 'x²', lo: -1, hi: 2, a: 0, b: 1 },
      { t: 'y = sin x and y = cos x', f: Math.sin, g: Math.cos, ft: 'sin x', gt: 'cos x', lo: 0, hi: 2 * Math.PI, a: Math.PI / 4, b: 5 * Math.PI / 4 },
      { t: 'y = 4 − x² and y = x + 2', f: x => 4 - x * x, g: x => x + 2, ft: '4 − x²', gt: 'x + 2', lo: -3, hi: 2, a: -2, b: 1 },
    ],
  };
  const n4 = v => { if (!isFinite(v)) return '—'; if (Math.abs(v) < 1e-10) v = 0; const x = +(+v).toPrecision(4); return (x < 0 ? '−' : '') + Math.abs(x); };
  vr.n4 = n4;
  // ---- Challenge questions. tol: allowed error for exact answers; otherwise to 3 s.f. or better ----
  const s3 = v => (Math.abs(v) >= 100 ? String(+(+v).toPrecision(3)) : (+v).toPrecision(3)).replace('-', '−'), cf = v => v === 1 ? '' : v === -1 ? '−' : n4(v), sg = v => (v < 0 ? '− ' : '+ ') + Math.abs(v);
  // Fraction p/q in lowest terms, as text.
  const lt = (m, c) => m ? `${cf(m)}x${c ? ' ' + sg(c) : ''}` : n4(c);
  const fr = (p, q) => { const g = (a, b) => b ? g(b, a % b) : a, d = g(Math.abs(p), q); return (p < 0 ? '−' : '') + Math.abs(p) / d + (q / d === 1 ? '' : '/' + q / d); };
  vr.hard = {
    // Area between y = x² and the line through (r1, r1²) and (r2, r2²): (r2 − r1)³/6.
    between: (r1, r2) => { const m = r1 + r2, c = -r1 * r2, A = (r2 - r1) ** 3 / 6; return { q: `Find the area of the region enclosed by y = x² and y = ${lt(m, c)}.`, ans: A, tol: 1e-6,
      how: `They meet where x² = ${lt(m, c)}: x = ${n4(r1)} and x = ${n4(r2)}. Area = ∫ (line − x²) dx from ${n4(r1)} to ${n4(r2)} = ${fr((r2 - r1) ** 3, 6)}` }; },
    // About the y-axis: region between the curve, the y-axis and y = h.
    volY: (curve, h) => { const sq = curve === 'x²', V = sq ? Math.PI * h * h / 2 : Math.PI * h ** 5 / 5; return { q: `The region bounded by y = ${curve} (x ≥ 0), the y-axis and the line y = ${h} is rotated through 2π about the y-axis. Find the volume, to 3 s.f.`, ans: V,
      how: `x² = ${sq ? 'y' : 'y⁴'}, so V = π ∫ ${sq ? 'y' : 'y⁴'} dy from 0 to ${h} = ${sq ? `π(${h})²/2` : `π(${h})⁵/5`} = ${s3(V)}` }; },
    // Washer: between y = mx and y = x², about the x-axis.
    washer: m => { const V = 2 * Math.PI * m ** 5 / 15; return { q: `The region enclosed by y = ${cf(m)}x and y = x² is rotated through 2π about the x-axis. Find the volume, to 3 s.f.`, ans: V,
      how: `They meet at x = 0 and x = ${m}. V = π ∫ ((${cf(m)}x)² − (x²)²) dx from 0 to ${m} = π(${m * m}·${m}³/3 − ${m}⁵/5) = 2π(${m})⁵/15 = ${s3(V)}` }; },
    // Reverse: find the upper limit from the area under 1/x.
    revLn: A => ({ q: `The area under y = 1/x from x = 1 to x = a is ${A}. Find a, to 3 s.f.`, ans: Math.exp(A), how: `∫ 1/x dx from 1 to a = ln a = ${A}, so a = e^${A} = ${s3(Math.exp(A))}` }),
    // Reverse: find k from the area under y = kx².
    revK: (b, k) => ({ q: `The area under y = kx² from x = 0 to x = ${b} is ${n4(k * b ** 3 / 3)}. Find k.`, ans: k, tol: 1e-6, how: `∫ kx² dx from 0 to ${b} = k(${b})³/3 = ${n4(b ** 3 / 3)}k = ${n4(k * b ** 3 / 3)}, so k = ${k}` }),
    // e^x about the x-axis.
    expVol: b => { const V = Math.PI * (Math.exp(2 * b) - 1) / 2; return { q: `The region under y = eˣ from x = 0 to x = ${b} is rotated through 2π about the x-axis. Find the volume, to 3 s.f.`, ans: V, how: `V = π ∫ e²ˣ dx from 0 to ${b} = π(e^${n4(2 * b)} − 1)/2 = ${s3(V)}` }; },
  };
  vr.makeQ = level => {
    const k = TT.rint(0, level === 3 ? 5 : 1), b = TT.rint(2, 5);
    if (level === 1) {
      if (k) { const a = TT.rint(1, 4) * 2, c = TT.rint(1, 6), A = a * b * b / 2 + c * b; return { q: `Find the area under y = ${cf(a)}x + ${c} from x = 0 to x = ${b}.`, ans: A, tol: 1e-6, how: `∫ (${cf(a)}x + ${c}) dx = [${cf(a / 2)}x² + ${cf(c)}x] from 0 to ${b} = ${n4(A)}` }; }
      const m = TT.rint(1, 3) * 3, A = m * b ** 3 / 3; return { q: `Find the area under y = ${m}x² from x = 0 to x = ${b}.`, ans: A, tol: 1e-6, how: `∫ ${m}x² dx = [${cf(m / 3)}x³] from 0 to ${b} = ${n4(A)}` };
    }
    if (level === 3) {
      const H = vr.hard;
      if (k === 0) { const r1 = TT.rint(-4, 2); return H.between(r1, r1 + TT.rint(1, 5)); }
      if (k === 1) return H.volY(TT.pick(['x²', '√x']), TT.rint(2, 6));
      if (k === 2) return H.washer(TT.rint(1, 4));
      if (k === 3) return H.revLn(TT.pick([0.5, 1, 1.5, 2, 2.5, 3]));
      if (k === 4) return H.revK(TT.rint(2, 6), TT.pick([2, 3, 4, 5, 0.5, 1.5]));
      return H.expVol(TT.pick([0.5, 1, 1.5, 2]));
    }
    if (k) { const V = Math.PI * b ** 5 / 5; return { q: `The region under y = x² from x = 0 to x = ${b} is rotated through 2π about the x-axis. Find the volume, to 3 s.f.`, ans: V, how: `V = π ∫ x⁴ dx from 0 to ${b} = π(${b})⁵/5 = ${s3(V)}` }; }
    const L = Math.log(b); return { q: `Find the area under y = 1/x from x = 1 to x = ${b}, to 3 s.f.`, ans: L, how: `∫ 1/x dx = [ln x] from 1 to ${b} = ln ${b} = ${s3(L)}` };
  };
  // The Check button's test: a decimal or fraction, exact (within tol) or to 3 s.f. or better.
  vr.accept = (ch, text) => {
    const t = String(text).replace(/[−–]/g, '-').replace(/\s/g, ''), m = t.match(/^(-?\d*\.?\d+)\/(\d*\.?\d+)$/), x = m ? m[1] / m[2] : /^-?\d*\.?\d+$/.test(t) ? +t : NaN;
    const near = y => Math.abs(x - y) <= Math.abs(ch.ans) * 0.002 + 1e-9; return isFinite(x) && (Math.abs(x - ch.ans) <= (ch.tol || 0) || near(+ch.ans.toPrecision(3)) || near(ch.ans));
  };

  TT.tools.volrev = {
    name: 'Integration: area and volume', subject: 'Mathematics', level: 'JC1–2',
    blurb: 'See a definite integral as the limit of a sum of rectangles, find the area between two curves, and spin a region about the x-axis or y-axis to get a volume of revolution.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const s = { mode: 'area', ci: 0, pi: 0, n: 8, sum: 'lower', a: 0, b: 2, spin: 0 };
      el.innerHTML = `<style>
        .vr-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink)}
        .vr-svg .ax{stroke:currentColor;stroke-width:1.5;opacity:.6}.vr-svg .gd{stroke:currentColor;opacity:.08}
        .vr-svg .fn{fill:none;stroke:var(--blue);stroke-width:3}.vr-svg .fn2{fill:none;stroke:var(--red);stroke-width:3}
        .vr-svg .st{fill:var(--sun);fill-opacity:.45;stroke:currentColor;stroke-opacity:.5;stroke-width:1}
        .vr-svg .sd{fill:var(--blue);fill-opacity:.22;stroke:var(--blue);stroke-width:2}.vr-svg .mer{fill:none;stroke:var(--blue);stroke-width:1.2}
      </style>
      <div class="split"><div><svg id="vr-g" class="vr-svg" viewBox="0 0 400 300" role="img" aria-label="Graph with strips"></svg>
        <svg id="vr-3" class="vr-svg" viewBox="0 0 400 300" role="img" aria-label="Solid of revolution" style="margin-top:8px"></svg><p class="big" id="vr-big" aria-live="polite"></p></div>
      <div class="panel">
        <div class="seg" role="group" aria-label="What to find">${[['area', 'Area under a curve'], ['between', 'Area between curves'], ['volx', 'Volume about x-axis'], ['voly', 'Volume about y-axis']].map(([k, t]) => `<button data-m="${k}">${t}</button>`).join('')}</div>
        <div class="row chips" id="vr-c"></div>
        <div id="vr-ctl"></div>
        <ol class="steps" id="vr-w"></ol>
        <div class="card"><b>Challenge</b><p id="vr-cq">Press New challenge.</p><label for="vr-ca">Answer</label><input id="vr-ca" inputmode="decimal" autocomplete="off">
          <div class="row"><button class="pri" id="vr-cnew">New challenge</button>${TT.levelSel('vr')}<button id="vr-cchk">Check</button></div><p id="vr-cr" aria-live="polite"></p><p class="note tt-teacher" id="vr-ct"></p></div>
      </div></div>`;
      const $ = id => el.querySelector('#' + id);
      const cur = () => s.mode === 'between' ? vr.pairs[s.pi] : vr.curves[s.ci];
      const sl = (k, l, mn, mx, st) => `<label for="vr-${k}">${l} = <b id="vr-${k}v"></b></label><input type="range" id="vr-${k}" min="${mn}" max="${mx}" step="${st}" value="${s[k]}">`;
      const ctl = () => {
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === s.mode));
        const list = s.mode === 'between' ? vr.pairs : vr.curves, k = s.mode === 'between' ? s.pi : s.ci;
        $('vr-c').innerHTML = list.map((c, i) => `<button class="chip" data-c="${i}" aria-pressed="${i === k}">${s.mode === 'between' ? c.t : 'y = ' + c.t}</button>`).join('');
        const c = cur(), st = (c.hi - c.lo) / 100;
        $('vr-ctl').innerHTML = sl('a', 'From x = a', c.lo, c.hi, st) + sl('b', 'To x = b', c.lo, c.hi, st) + sl('n', 'Number of strips n', 1, 200, 1) +
          `<div class="seg" role="group" aria-label="Which sum" style="margin:8px 0">${[['lower', 'Lower sum'], ['upper', 'Upper sum']].map(([q, t]) => `<button data-s="${q}" aria-pressed="${s.sum === q}">${t}</button>`).join('')}</div>`;
        ['a', 'b', 'n'].forEach(q => $('vr-' + q).oninput = e => { s[q] = +e.target.value; draw(); });
        el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { s.sum = b.dataset.s; ctl(); draw(); });
        el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { if (s.mode === 'between') s.pi = +b.dataset.c; else s.ci = +b.dataset.c; const c = cur(); s.a = c.a; s.b = c.b; ctl(); draw(); });
      };
      // Graph window: the preset's x-range, y from the curve(s), always showing both axes.
      const win = () => {
        const c = cur(), fs = s.mode === 'between' ? [c.f, c.g] : [c.f]; let lo = 0, hi = 0;
        fs.forEach(f => { for (let i = 0; i <= 200; i++) { const y = f(c.lo + (c.hi - c.lo) * i / 200); if (isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); } } });
        const px = (c.hi - c.lo) * 0.06, py = (hi - lo) * 0.08 + 0.1;
        return [Math.min(c.lo, 0) - px, Math.max(c.hi, 0) + px, lo - py, hi + py];
      };
      let solid = null;   // radius profile for the 3D view: {ax, u0, u1, r(u), n}
      const draw = () => {
        const c = cur(), a = Math.min(s.a, s.b), b = Math.max(s.a, s.b), n = s.n, w = win(), st = [];
        const X = x => 10 + (x - w[0]) / (w[1] - w[0]) * 380, Y = y => 290 - (y - w[2]) / (w[3] - w[2]) * 280;
        const tick = v => { const raw = v / 8, p = Math.pow(10, Math.floor(Math.log10(raw))); return [1, 2, 5, 10].map(k => k * p).find(k => k >= raw); };
        let g = '', big = ''; const tx = tick(w[1] - w[0]), ty = tick(w[3] - w[2]);
        for (let v = Math.ceil(w[0] / tx) * tx; v <= w[1]; v += tx) g += `<line class="gd" x1="${X(v)}" x2="${X(v)}" y1="10" y2="290"/>` + (Math.abs(v) > 1e-9 ? `<text class="lbl" x="${X(v)}" y="${Math.min(286, Y(0) + 14)}" style="font-size:11px">${n4(v)}</text>` : '');
        for (let v = Math.ceil(w[2] / ty) * ty; v <= w[3]; v += ty) g += `<line class="gd" y1="${Y(v)}" y2="${Y(v)}" x1="10" x2="390"/>` + (Math.abs(v) > 1e-9 ? `<text class="lbl" y="${Y(v) + 4}" x="${Math.max(14, X(0) - 14)}" style="font-size:11px">${n4(v)}</text>` : '');
        g += `<line class="ax" x1="10" x2="390" y1="${Y(0)}" y2="${Y(0)}"/><line class="ax" y1="10" y2="290" x1="${X(0)}" x2="${X(0)}"/>`;
        const curve = (f, cls) => { let d = ''; for (let i = 0; i <= 300; i++) { const x = w[0] + (w[1] - w[0]) * i / 300, y = f(x); if (isFinite(y) && Math.abs(Y(y)) < 3000) d += (d && isFinite(f(w[0] + (w[1] - w[0]) * (i - 1) / 300)) ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); } return `<path class="${cls}" d="${d}"/>`; };
        const rect = (x0, x1, y0, y1) => `<rect class="st" x="${Math.min(X(x0), X(x1)).toFixed(1)}" y="${Math.min(Y(y0), Y(y1)).toFixed(1)}" width="${Math.abs(X(x1) - X(x0)).toFixed(1)}" height="${Math.abs(Y(y1) - Y(y0)).toFixed(1)}"/>`;
        const pick = t => s.sum === 'lower' ? t.lo : t.hi, which = s.sum === 'lower' ? 'lower' : 'upper';
        solid = null;
        if (b - a < 1e-9) { big = 'Choose a < b'; }
        else if (s.mode === 'area') {
          const S = vr.sums(c.f, a, b, n), I = vr.simpson(c.f, a, b);
          if (!isFinite(S.lower)) big = 'The curve is not defined on all of [a, b]';
          else {
            S.strips.forEach(t => g += rect(t.x0, t.x1, 0, pick(t)));
            st.push(['Cut [a, b] into n strips of equal width', `Δx = (${n4(b)} − ${n4(a)}) ÷ ${n} = ${n4(S.dx)}`],
              ['Lower sum: use the lowest point of the curve on each strip', `Σ (least y) × Δx = ${n4(S.lower)}`],
              ['Upper sum: use the highest point on each strip', `Σ (greatest y) × Δx = ${n4(S.upper)}`],
              ['As n → ∞ the gap between them shrinks to 0, and both tend to the definite integral', `gap = ${n4(S.upper - S.lower)}\n∫ from ${n4(a)} to ${n4(b)} of ${c.t} dx = ${n4(I)}`]);
            if (S.strips.some(t => t.lo < -1e-12)) st.push(['Part of the curve is below the x-axis: those strips count as negative, so the integral is not the total area there', '']);
            big = `∫ ${c.t} dx = ${n4(I)}   (${which} sum ${n4(S[which])})`;
          }
        } else if (s.mode === 'between') {
          const B = vr.between(c.f, c.g, a, b), d = x => Math.abs(c.f(x) - c.g(x)), S = vr.sums(d, a, b, n);
          S.strips.forEach(t => { const m = (t.x0 + t.x1) / 2, y0 = Math.min(c.f(m), c.g(m)); g += rect(t.x0, t.x1, y0, y0 + pick(t)); });
          const xs = vr.roots(x => c.f(x) - c.g(x), c.lo, c.hi);
          st.push(['Where do the curves meet? Solve ' + c.ft + ' = ' + c.gt, xs.length ? xs.map(x => `x = ${n4(x)}`).join(',  ') : 'They do not meet here']);
          B.pieces.forEach(p => st.push([`From x = ${n4(p.x0)} to ${n4(p.x1)} the top curve is y = ${p.fTop ? c.ft : c.gt}`, `∫ (${p.fTop ? c.ft : c.gt}) − (${p.fTop ? c.gt : c.ft}) dx = ${n4(p.area)}`]));
          if (B.pieces.length > 1) st.push(['The curves cross inside [a, b], so find each part separately and add', `Total = ${B.pieces.map(p => n4(p.area)).join(' + ')} = ${n4(B.total)}`]);
          st.push([`Strips of height (top − bottom): the ${which} sum with n = ${n}`, n4(S[which])]);
          big = `Area = ${n4(B.total)}`;
        } else if (s.mode === 'volx') {
          const S = vr.sums(x => c.f(x) ** 2, a, b, n), I = vr.simpson(x => c.f(x) ** 2, a, b);
          if (!isFinite(S.lower)) big = 'The curve is not defined on all of [a, b]';
          else {
            S.strips.forEach(t => { const m = (t.x0 + t.x1) / 2, r = Math.sqrt(pick(t)) * Math.sign(c.f(m) || 1); g += rect(t.x0, t.x1, 0, r); });
            st.push(['Each strip spins into a thin disc (a cylinder) of volume π y² Δx', `Δx = ${n4(S.dx)}`],
              [`Add the ${n} discs (${which} sum)`, `Σ π y² Δx = ${n4(Math.PI * S[which])}`],
              ['As n → ∞ the sum becomes the integral  V = π ∫ y² dx', `V = π ∫ from ${n4(a)} to ${n4(b)} of ${c.sq} dx\n  = π × ${n4(I)} = ${n4(Math.PI * I)}`]);
            big = `V = ${n4(I)}π = ${n4(Math.PI * I)}`;
            solid = { ax: 'x', u0: a, u1: b, r: x => Math.abs(c.f(x)), n };
          }
        } else {
          if (!vr.monotone(c.f, a, b) || (a < 0 && b > 0) || ![c.f(a), c.f(b)].every(isFinite)) {
            big = 'Pick a part of the curve that only goes up or only goes down, on one side of the y-axis';
            st.push(['To spin about the y-axis you need x as a function of y, x = g(y). That needs each y to come from one x only.', '']);
          } else {
            const Vy = vr.volY(c.f, a, b), gi = vr.inverse(c.f, a, b), S = vr.sums(y => gi(y) ** 2, Vy.c, Vy.d, n), ok = a >= c.inv[0] - 1e-9 && b <= c.inv[1] + 1e-9;
            S.strips.forEach(t => { const r = Math.sqrt(pick(t)) * Math.sign(gi((t.x0 + t.x1) / 2) || 1); g += `<rect class="st" x="${Math.min(X(0), X(r)).toFixed(1)}" y="${Y(t.x1).toFixed(1)}" width="${Math.abs(X(r) - X(0)).toFixed(1)}" height="${Math.abs(Y(t.x0) - Y(t.x1)).toFixed(1)}"/>`; });
            g += `<line x1="10" x2="390" y1="${Y(Vy.c)}" y2="${Y(Vy.c)}" style="stroke:var(--red);stroke-dasharray:5 4"/><line x1="10" x2="390" y1="${Y(Vy.d)}" y2="${Y(Vy.d)}" style="stroke:var(--red);stroke-dasharray:5 4"/>`;
            st.push(['The region is between the curve and the y-axis, from y = c to y = d', `y goes from f(${n4(a)}) to f(${n4(b)}):  c = ${n4(Vy.c)},  d = ${n4(Vy.d)}`],
              ['Make x² the subject, in terms of y', ok ? `y = ${c.t}  ⇒  x² = ${c.g2}` : 'Here x² is found from y numerically'],
              [`Horizontal discs of volume π x² Δy (${which} sum, n = ${n})`, `Σ π x² Δy = ${n4(Math.PI * S[which])}`],
              ['As n → ∞:  V = π ∫ x² dy', `V = π ∫ from ${n4(Vy.c)} to ${n4(Vy.d)} of ${ok ? c.g2 : 'x²'} dy\n  = π × ${n4(Vy.V / Math.PI)} = ${n4(Vy.V)}`]);
            big = `V = ${n4(Vy.V / Math.PI)}π = ${n4(Vy.V)}`;
            solid = { ax: 'y', u0: Vy.c, u1: Vy.d, r: y => Math.abs(gi(y)), n };
          }
        }
        if (s.mode === 'between') g += curve(c.g, 'fn2');
        g += curve(c.f, 'fn') + `<line x1="${X(a)}" x2="${X(a)}" y1="10" y2="290" style="stroke:currentColor;opacity:.35;stroke-dasharray:4 4"/><line x1="${X(b)}" x2="${X(b)}" y1="10" y2="290" style="stroke:currentColor;opacity:.35;stroke-dasharray:4 4"/>`;
        $('vr-g').innerHTML = g;
        $('vr-big').textContent = big;
        $('vr-w').innerHTML = st.map(([t, x]) => `<li>${TT.esc(t)}${x ? `<code style="white-space:pre-line">${TT.esc(x)}</code>` : ''}</li>`).join('');
        $('vr-av').textContent = n4(s.a); $('vr-bv').textContent = n4(s.b); $('vr-nv').textContent = n;
        $('vr-3').style.display = solid ? '' : 'none';
        draw3();
      };
      // Pseudo-3D solid: a point at distance u along the axis, radius r and angle φ, in an oblique view (0.35 = depth squash).
      const draw3 = () => {
        if (!solid) return;
        const { ax, u0, u1, r, n } = solid, L = u1 - u0 || 1, um = (u0 + u1) / 2; let rm = 0;
        for (let i = 0; i <= 100; i++) rm = Math.max(rm, r(u0 + L * i / 100));
        rm = rm || 1;
        const S = ax === 'x' ? Math.min(330 / (L + 0.7 * rm), 125 / rm) : Math.min(330 / (2 * rm), 230 / (L + 0.7 * rm));
        const P = (u, rr, f) => ax === 'x' ? [200 + (u - um) * S + 0.35 * rr * Math.sin(f) * S, 150 - rr * Math.cos(f) * S] : [200 + rr * Math.cos(f) * S, 150 - (u - um) * S + 0.35 * rr * Math.sin(f) * S];
        const pts = a => a.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
        const rim = (u, cls, op = 1) => { const a = []; for (let k = 0; k <= 40; k++) a.push(P(u, r(u), 2 * Math.PI * k / 40)); return `<path class="${cls}" style="opacity:${op}" d="M${pts(a)}Z"/>`; };
        const us = []; for (let i = 0; i <= 80; i++) us.push(u0 + L * i / 80);
        const side = ax === 'x' ? 0 : Math.PI / 2;   // silhouette angle: top/bottom for x, left/right for y
        let g = `<path class="sd" d="M${pts(us.map(u => P(u, r(u), side)))}L${pts(us.slice().reverse().map(u => P(u, r(u), side + Math.PI)))}Z"/>`;
        if (n <= 40) for (let i = 1; i < n; i++) g += rim(u0 + L * i / n, 'mer', 0.35);
        for (let k = 0; k < 10; k++) { const f = s.spin + 2 * Math.PI * k / 10; g += `<path class="mer" style="opacity:${Math.sin(f) > 0 ? 0.9 : 0.25}" d="M${pts(us.map(u => P(u, r(u), f)))}"/>`; }
        g += rim(u0, 'mer') + rim(u1, 'mer');
        const e0 = P(u0 - L * 0.12, 0, 0), e1 = P(u1 + L * 0.12, 0, 0);
        g += `<line class="ax" x1="${e0[0]}" y1="${e0[1]}" x2="${e1[0]}" y2="${e1[1]}" style="stroke-dasharray:6 4"/><text class="lbl" x="${ax === 'x' ? e1[0] + 10 : e1[0] + 14}" y="${ax === 'x' ? e1[1] + 4 : e1[1]}" style="font-size:13px">${ax}</text>`;
        $('vr-3').innerHTML = g;
      };
      const tick = () => { if (!el.isConnected) return; if (solid) { s.spin += 0.012; draw3(); } requestAnimationFrame(tick); };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => {
        const was = s.mode === 'between'; s.mode = b.dataset.m;
        if (was !== (s.mode === 'between')) { const c = cur(); s.a = c.a; s.b = c.b; }
        if (s.mode === 'voly' && !vr.monotone(cur().f, Math.min(s.a, s.b), Math.max(s.a, s.b))) { s.ci = 0; s.a = 0; s.b = 2; }
        ctl(); draw();
      });
      const c0 = cur(); s.a = c0.a; s.b = c0.b;
      ctl(); draw();
      let ch = null;
      $('vr-cnew').onclick = () => { ch = vr.makeQ(TT.level('vr')); $('vr-cq').textContent = ch.q; $('vr-ca').value = ''; $('vr-cr').textContent = ''; $('vr-ct').textContent = 'Teacher: ' + ch.how; };
      $('vr-cchk').onclick = () => {
        if (!ch) return; const ok = vr.accept(ch, $('vr-ca').value);
        $('vr-cr').className = ok ? 'ok' : 'bad'; $('vr-cr').textContent = ok ? 'Correct! ' + ch.how : 'Not yet. Sketch the region, find where the curves meet, then choose π∫y² dx, π∫x² dy or ∫(top − bottom) dx.';
      };
      if (!still) requestAnimationFrame(tick);
    }
  };
  // Printable worksheet question: the Challenge question is already plain text; the answer key gets the value plus the teacher's working.
  TT.qmakers.volrev = {
    make(level) {
      const c = TT.vr.makeQ(level), v = c.ans, r = +v.toPrecision(12);
      const s = /0.1°/.test(c.q) ? v.toFixed(1) + '°' : Number.isInteger(r) ? String(r) : !/s.f./.test(c.q) ? String(+v.toPrecision(6)) : Math.abs(v) < 1e-4 ? v.toExponential(2) : Math.abs(v) >= 1000 ? String(+v.toPrecision(3)) : v.toPrecision(3);
      return { q: c.q, a: s.replace(/-/g, '−') + ' — ' + c.how };
    }
  };
})(globalThis.TT = globalThis.TT || {});
