(TT => {
  // ---- Pure logic (TT.calc), tested by checks/calculator.js. No eval: a small reader for what the keys can type. ----
  const FN = 'sin⁻¹ cos⁻¹ tan⁻¹ sin cos tan log ln abs'.split(' ');
  const LEX = /\s+|(\d+\.?\d*(?:E[+-]?\d+)?|\.\d+(?:E[+-]?\d+)?)|(sin⁻¹|cos⁻¹|tan⁻¹|sin|cos|tan|log|ln|abs|Ans|π|e|x|[CP])|(⁻¹|[-+×÷^()√∛²³!%])/y;
  const fail = m => { throw new Error(m); };
  const whole = (n, what) => Number.isInteger(n) && n >= 0 ? n : fail(`${what} needs whole numbers, 0 or more.`);
  const C = TT.calc = {
    lex(src) {
      const s = String(src).replace(/\*/g, '×').replace(/\//g, '÷').replace(/[−–]/g, '-').replace(/nCr/g, 'C').replace(/nPr/g, 'P').replace(/\bpi\b/g, 'π').replace(/\ba(sin|cos|tan)\b/g, '$1⁻¹').replace(/sqrt/g, '√').replace(/cbrt/g, '∛');
      const out = []; LEX.lastIndex = 0;
      while (LEX.lastIndex < s.length) { const at = LEX.lastIndex, m = LEX.exec(s); if (!m) fail(`I do not know “${s.slice(at, at + 6)}”.`); if (m[1]) out.push({ n: +m[1] }); else if (m[2] || m[3]) out.push(m[2] || m[3]); }
      return out;
    },
    // Turns text into a function of x. Implied multiplication binds tighter than ÷, as on the usual school calculators: 1÷2π = 1÷(2π).
    compile(src, { deg = true, ans = 0 } = {}) {
      const t = C.lex(src); let i = 0;
      if (!t.length) fail('Type a sum first.');
      const eat = k => t[i] === k && (i++, true), rad = v => deg ? v * Math.PI / 180 : v, back = v => deg ? v * 180 / Math.PI : v;
      const near0 = (v, a) => Math.abs(a) > 1 && Math.abs(v) < 1e-14 * Math.abs(a) ? 0 : v; // sin 180° is 0, not 1.2 × 10⁻¹⁶
      const fn = {
        sin: v => near0(Math.sin(rad(v)), rad(v)), cos: v => near0(Math.cos(rad(v)), rad(v)), tan: v => { const c = fn.cos(v); return c ? fn.sin(v) / c : fail('tan has no value at this angle.'); },
        'sin⁻¹': v => Math.abs(v) > 1 ? fail('sin⁻¹ needs a number from −1 to 1.') : back(Math.asin(v)), 'cos⁻¹': v => Math.abs(v) > 1 ? fail('cos⁻¹ needs a number from −1 to 1.') : back(Math.acos(v)), 'tan⁻¹': v => back(Math.atan(v)),
        log: v => v > 0 ? Math.log10(v) : fail('log needs a number above 0.'), ln: v => v > 0 ? Math.log(v) : fail('ln needs a number above 0.'), abs: Math.abs
      };
      const fact = n => { whole(n, '!'); if (n > 170) fail('That is too big.'); let f = 1; for (let k = 2; k <= n; k++) f *= k; return f; };
      const pick = (n, r, div) => { whole(n, div ? 'nCr' : 'nPr'); whole(r, div ? 'nCr' : 'nPr'); if (r > n) return 0; if (div) r = Math.min(r, n - r); let v = 1; for (let k = 1; k <= r && isFinite(v); k++) v = div ? Math.round(v * (n - r + k) / k) : v * (n - r + k); return v; };
      const plus = (a, b) => { const s = a + b; return Math.abs(s) < 1e-14 * Math.max(Math.abs(a), Math.abs(b)) ? 0 : s; };
      const raise = (a, b) => { if (a === 0 && b < 0) fail('You cannot divide by 0.'); const v = Math.pow(a, b); return Number.isNaN(v) ? fail('That has no real value.') : v; };
      const add = () => { let a = mul(); for (; ;) { const s = t[i]; if (s !== '+' && s !== '-') return a; i++; const l = a, r = mul(); a = x => plus(l(x), s === '+' ? r(x) : -r(x)); } };
      const mul = () => { let a = un(); for (; ;) { const s = t[i]; if (s !== '×' && s !== '÷') return a; i++; const l = a, r = un(); a = s === '×' ? x => l(x) * r(x) : x => { const d = r(x); return d ? l(x) / d : fail('You cannot divide by 0.'); }; } };
      const un = () => { if (eat('-')) { const a = un(); return x => -a(x); } return eat('+') ? un() : imp(); };
      const starts = k => typeof k === 'string' && (/^[(√∛πex]$/.test(k) || k === 'Ans' || FN.includes(k));
      const imp = () => { let a = comb(); while (starts(t[i])) { const l = a, r = comb(); a = x => l(x) * r(x); } return a; };
      const comb = () => { let a = pow(); for (; ;) { const s = t[i]; if (s !== 'C' && s !== 'P') return a; i++; const l = a, r = pow(); a = x => pick(l(x), r(x), s === 'C'); } };
      const pow = () => { const a = post(); if (!eat('^')) return a; const b = up(); return x => raise(a(x), b(x)); };
      const up = () => { if (eat('-')) { const a = up(); return x => -a(x); } return pow(); };
      const post = () => { let a = atom(); for (; ;) { const l = a; if (eat('²')) a = x => l(x) ** 2; else if (eat('³')) a = x => l(x) ** 3; else if (eat('⁻¹')) a = x => raise(l(x), -1); else if (eat('!')) a = x => fact(l(x)); else if (eat('%')) a = x => l(x) / 100; else return a; } };
      const inside = () => { const a = add(); if (i < t.length && !eat(')')) fail('Check the brackets.'); return a; }; // brackets left open at the end are closed for you
      const atom = () => {
        const k = t[i++];
        if (k && k.n !== undefined) return () => k.n;
        if (k === '(') return inside();
        if (k === 'π') return () => Math.PI; if (k === 'e') return () => Math.E; if (k === 'Ans') return () => ans;
        if (k === 'x') return x => x === undefined ? fail('x works in the tools below, such as Table of values.') : x;
        if (k === '√') { const a = post(); return x => { const v = a(x); return v < 0 ? fail('A negative number has no real square root.') : Math.sqrt(v); }; }
        if (k === '∛') { const a = post(); return x => Math.cbrt(a(x)); }
        if (FN.includes(k)) { if (!eat('(')) fail(`Put brackets after ${k}, like ${k}(30).`); const a = inside(); return x => fn[k](a(x)); }
        return fail(k === undefined ? 'Something is missing at the end.' : `Check what comes before “${k}”.`);
      };
      const f = add(); if (i < t.length) fail(t[i] === ')' ? 'There is an extra “)”.' : 'Something is missing between two numbers.');
      return x => { const v = f(x); return Number.isFinite(v) ? v : fail('That is too big.'); };
    },
    run: (src, o) => C.compile(src, o)(),
    // Same function, but NaN where it has no value, for tables and searching.
    safe: f => x => { try { return f(x); } catch { return NaN; } },
    // "3/4" when v is a simple fraction, else null.
    frac(v) {
      if (Number.isInteger(v) || Math.abs(v) > 1e6 || Math.abs(v) < 1e-6) return null;
      let a = Math.abs(v), h = [1, 0], k = [0, 1];
      for (let n = 0, r = a; n < 20; n++) { const q = Math.floor(r); h = [q * h[0] + h[1], h[0]]; k = [q * k[0] + k[1], k[0]]; if (k[0] > 9999) return null; if (Math.abs(a - h[0] / k[0]) < 1e-12 * a) return k[0] === 1 ? null : `${v < 0 ? '−' : ''}${h[0]}/${k[0]}`; r = 1 / (r - q); }
      return null;
    },
    sci(v, sf = 10) { const [m, e] = v.toExponential(sf - 1).split('e'); return `${String(+m).replace('-', '−')} × 10${(+e + '').replace(/./g, c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c] || '⁻')}`; },
    show(v, sf = 10) { if (!Number.isFinite(v)) return 'no value'; const a = Math.abs(v); return a && (a >= 1e10 || a < 1e-6) ? C.sci(v, sf) : String(+v.toPrecision(sf) + 0).replace('-', '−'); },
    // Every root of f between a and b: sign changes, plus places where the curve only touches the axis.
    roots(f, a, b, n = 2000) {
      const g = C.safe(f), h = (b - a) / n, out = [], xs = Array.from({ length: n + 1 }, (_, i) => a + i * h), ys = xs.map(g), big = Math.max(1, ...ys.filter(Number.isFinite).map(Math.abs).sort((p, q) => p - q).slice(0, n / 2));
      const put = x => { const r = Math.abs(x - Math.round(x)) < 1e-7 ? Math.round(x) : x; if (!out.some(o => Math.abs(o - r) < h * .5)) out.push(r); };
      for (let i = 0; i <= n; i++) {
        if (ys[i] === 0) { put(xs[i]); continue; }
        if (i < n && ys[i] * ys[i + 1] < 0) { let lo = xs[i], hi = xs[i + 1]; for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (g(m) * ys[i] > 0) lo = m; else hi = m; } if (Math.abs(g((lo + hi) / 2)) < 1e-6 * big) put((lo + hi) / 2); continue; } // a jump, such as tan x at 90°, is not a root
        if (i && i < n && ys[i - 1] * ys[i] > 0 && ys[i] * ys[i + 1] > 0 && Math.abs(ys[i]) <= Math.abs(ys[i - 1]) && Math.abs(ys[i]) <= Math.abs(ys[i + 1])) {
          let lo = xs[i - 1], hi = xs[i + 1]; for (let k = 0; k < 100; k++) { const p = lo + (hi - lo) / 3, q = hi - (hi - lo) / 3; if (Math.abs(g(p)) < Math.abs(g(q))) hi = q; else lo = p; } const m = (lo + hi) / 2; if (Math.abs(g(m)) < 1e-12 * big) put(m);
        }
      }
      return out.sort((p, q) => p - q);
    },
  };

  // ---- Tools below the keys. f: needs f(x). in: [id, label, starting value]. jc: shown for JC. rad: always in radians. ----
  const s = v => C.show(v, 6), order = (a, b) => a < b ? 0 : fail('The first value must be smaller than the second.');
  // x and y axes, up to two curves, as a plain SVG. Curves break at gaps and at jumps such as tan x.
  C.plot = (fs, a, b, lo, hi) => {
    const W = 600, H = 400, N = 600, xs = Array.from({ length: N + 1 }, (_, i) => a + (b - a) * i / N), all = fs.map(f => xs.map(C.safe(f))), ok = all.flat().filter(Number.isFinite).sort((p, q) => p - q);
    if (!ok.length) fail('The graph has no points in this range.');
    if (lo == null) { const p = ok[Math.floor(ok.length * .04)], q = ok[Math.ceil(ok.length * .96) - 1]; lo = Math.min(p, 0); hi = Math.max(q, 0); if (hi === lo) { lo -= 1; hi += 1; } const m = (hi - lo) * .12; lo -= m; hi += m; }
    const X = x => (x - a) / (b - a) * W, Y = y => H - (y - lo) / (hi - lo) * H, n1 = v => v.toFixed(1);
    const ticks = (p, q) => { const raw = (q - p) / 8, e = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 5, 10].find(k => k * e >= raw) * e, out = []; for (let k = Math.ceil(p / st - 1e-9); k * st <= q + 1e-9 * st; k++) out.push(+(k * st).toPrecision(6)); return out; };
    const ax = Math.min(W, Math.max(0, X(0))), ay = Math.min(H, Math.max(0, Y(0)));
    const grid = ticks(a, b).map(x => `<path d="M${n1(X(x))} 0V${H}" stroke="#e1e4ec"/>` + (x ? `<text x="${n1(X(x))}" y="${n1(Math.min(H - 5, ay + 16))}" text-anchor="middle">${C.show(x, 5)}</text>` : '')).join('') + ticks(lo, hi).map(y => `<path d="M0 ${n1(Y(y))}H${W}" stroke="#e1e4ec"/>` + (y ? `<text x="${n1(Math.min(W - 44, ax + 5))}" y="${n1(Y(y) - 3)}">${C.show(y, 5)}</text>` : '')).join('');
    const line = ys => { let d = '', last = null; ys.forEach((y, i) => { if (!Number.isFinite(y) || (last !== null && Math.abs(y - last) > (hi - lo) * 1.5)) last = null; if (Number.isFinite(y)) { d += `${last === null ? 'M' : 'L'}${n1(X(xs[i]))} ${n1(Math.max(-H, Math.min(2 * H, Y(y))))}`; last = y; } }); return d; };
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Graph of ${fs.length > 1 ? 'y = f(x) and y = g(x)' : 'y = f(x)'}" style="width:100%;background:#fff;border:1px solid var(--line);border-radius:12px;overflow:hidden" font-size="12" fill="#4b5163">${grid}<path d="M0 ${n1(ay)}H${W}M${n1(ax)} 0V${H}" stroke="#16181f" stroke-width="1.6"/>${all.map((ys, i) => `<path d="${line(ys)}" fill="none" stroke="${['#3653d4', '#d6336c'][i]}" stroke-width="2.6"${i ? ' stroke-dasharray="9 5"' : ''}/>`).join('')}</svg>`;
  };
  const list = (v, calc) => v.split(/[,;\s]+/).filter(Boolean).map(calc.num), few = (t, a) => a.length ? `${t}: ${a.slice(0, 8).join(',  ')}${a.length > 8 ? ' and more' : ''}` : '';
  const MORE = C.more = {
    graph: {
      name: 'Draw a graph', jc: true, f: 'x³ - 4x', raw: ['g'], blank: ['g', 'lo', 'hi'], in: [['g', 'g(x) = (leave empty for one curve)', 'x + 1'], ['a', 'x from', '-4'], ['b', 'x to', '4'], ['lo', 'y from (empty: automatic)', ''], ['hi', 'y to (empty: automatic)', '']],
      go: (f, { g, a, b, lo, hi }, calc) => {
        order(a, b); if ((lo == null) !== (hi == null)) fail('Fill in both y values, or leave both empty.'); if (lo != null) order(lo, hi);
        const G = g && calc.fn(g), S = C.safe(f), pt = (x, y) => `(${s(x)}, ${s(Math.abs(y) < 1e-9 ? 0 : y)})`;
        return { svg: C.plot(G ? [f, G] : [f], a, b, lo, hi), lines: [few('f(x) crosses the x-axis at x', C.roots(f, a, b).map(s)), few('Turning points of f', TT.stationary(S, a, b).filter(p => p.nature !== 'point of inflexion').map(p => `${p.nature} ${pt(Math.abs(p.x) < 1e-7 ? 0 : p.x, p.y)}`)), G && few('f and g meet at', C.roots(x => f(x) - G(x), a, b).map(x => pt(x, f(x)))), G && 'Blue line: f(x). Pink dashes: g(x).'].filter(Boolean) };
      }
    },
    table: { name: 'Table of values', f: 'x² - 3x + 2', in: [['a', 'From x =', '-2'], ['b', 'To x =', '5'], ['h', 'Step', '1']], go: (f, { a, b, h }) => { order(a, b); if (h <= 0) fail('The step must be above 0.'); const n = Math.floor((b - a) / h + 1e-9) + 1; if (n > 60) fail('That is more than 60 rows. Use a bigger step.'); return { rows: Array.from({ length: n }, (_, i) => [s(a + i * h), s(C.safe(f)(a + i * h))]) }; } },
    solve: { name: 'Solve f(x) = 0', f: 'x² - 3x + 2', in: [['a', 'Look from x =', '-10'], ['b', 'To x =', '10']], go: (f, { a, b }) => { order(a, b); const r = C.roots(f, a, b); return { text: r.length > 20 ? `More than 20 answers. Look at a smaller range.` : r.length ? 'x = ' + r.map(s).join(',  x = ') : 'No real answer in this range.' }; } },
    stats: { name: 'Mean and standard deviation', in: [['v', 'Values, with commas between', '4, 7, 7, 9, 13']], raw: ['v'], go: (_, { v }, calc) => { const a = list(v, calc), n = a.length, m = a.reduce((p, q) => p + q, 0) / n, ss = a.reduce((p, q) => p + (q - m) ** 2, 0); return { text: `Mean = ${s(m)}, σ = ${s(Math.sqrt(ss / n))}${n > 1 ? `, s = ${s(Math.sqrt(ss / (n - 1)))}` : ''}`, note: `n = ${n}. σ divides by n. s divides by n − 1, for an estimate from a sample.` }; } },
    reg: { name: 'Regression line and r', jc: true, raw: ['p', 'q'], in: [['p', 'x values, with commas between', '1, 2, 3, 4, 5'], ['q', 'y values, in the same order', '2.1, 3.9, 6.2, 7.8, 10.1']], go: (_, { p, q }, calc) => {
      const x = list(p, calc), y = list(q, calc), n = x.length; if (n !== y.length) fail(`There are ${n} x values but ${y.length} y values.`); if (n < 2) fail('Use at least 2 pairs.');
      const mx = x.reduce((u, v) => u + v, 0) / n, my = y.reduce((u, v) => u + v, 0) / n, S = (u, mu, v, mv) => u.reduce((t, z, i) => t + (z - mu) * (v[i] - mv), 0), xx = S(x, mx, x, mx), yy = S(y, my, y, my), xy = S(x, mx, y, my); if (!xx) fail('All the x values are the same.');
      const b = xy / xx, a = my - b * mx; return { text: `y = ${s(a)} ${b < 0 ? '−' : '+'} ${s(Math.abs(b))}x`, note: `${yy ? `r = ${s(xy / Math.sqrt(xx * yy))}` : 'r has no value because every y is the same'}. The line passes through the mean point (${s(mx)}, ${s(my)}).` }; } },
    grad: { name: 'Gradient at a point', jc: true, rad: true, f: 'x³ - 2x', in: [['a', 'At x =', '2']], go: (f, { a }) => ({ text: `dy/dx = ${s(TT.deriv(f, a))}` }) },
    area: { name: 'Definite integral', jc: true, rad: true, f: 'x²', in: [['a', 'From x =', '0'], ['b', 'To x =', '3']], go: (f, { a, b }) => ({ text: `∫ f(x) dx = ${s(TT.integrate(f, a, b))}` }) },
    sum: { name: 'Sum of a series Σ', jc: true, f: 'x²', in: [['a', 'From x =', '1'], ['b', 'To x =', '10']], go: (f, { a, b }) => { if (!Number.isInteger(a) || !Number.isInteger(b)) fail('Use whole numbers.'); if (b < a) fail('The first value must not be bigger than the last.'); if (b - a > 1e5) fail('Use at most 100 000 terms.'); let t = 0; for (let x = a; x <= b; x++) t += f(x); return { text: `Sum = ${C.show(t)}` }; } },
    norm: { name: 'Normal P(a < X < b)', jc: true, in: [['a', 'a (leave empty for no lower end)', ''], ['b', 'b (leave empty for no upper end)', '60'], ['m', 'Mean μ', '50'], ['d', 'Standard deviation σ', '8']], blank: ['a', 'b'], go: (_, { a, b, m, d }) => { if (d <= 0) fail('σ must be above 0.'); const lo = a ?? -Infinity, hi = b ?? Infinity; order(lo, hi); return { text: `Probability = ${s(TT.nd.cdf(hi, m, d) - TT.nd.cdf(lo, m, d))}` }; } },
    inv: { name: 'Inverse normal', jc: true, in: [['p', 'P(X < a) =', '0.95'], ['m', 'Mean μ', '50'], ['d', 'Standard deviation σ', '8']], go: (_, { p, m, d }) => { if (p <= 0 || p >= 1) fail('The probability must be between 0 and 1.'); if (d <= 0) fail('σ must be above 0.'); return { text: `a = ${s(TT.nd.inv(p, m, d))}` }; } },
    bin: { name: 'Binomial P(a ≤ X ≤ b)', jc: true, in: [['a', 'a', '3'], ['b', 'b (same as a for P(X = a))', '3'], ['n', 'Trials n', '10'], ['p', 'Probability p', '0.2']], go: (_, { a, b, n, p }) => { whole(n, 'n'); if (n > 1000) fail('Use at most 1000 trials.'); if (p < 0 || p > 1) fail('p must be from 0 to 1.'); if (b < a) fail('b must not be smaller than a.'); return { text: `Probability = ${s(TT.bn.range(TT.bn.dist(n, p), a, b))}` }; } },
  };
  C.use = (id, src, vals, deg) => { const t = MORE[id], v = {}; for (const [k, label] of t.in) { const raw = String(vals[k] ?? '').trim(); v[k] = raw ? t.raw?.includes(k) ? raw : C.run(raw, { deg }) : t.blank?.includes(k) ? null : fail(`Fill in “${label}”.`); } return t.go(t.f ? C.compile(src, { deg: t.rad ? false : deg }) : null, v, { num: x => C.run(x, { deg }), fn: x => C.compile(x, { deg }) }); };

  // [text typed, label on the key if different, spoken name]
  const KEYS = [['sin(', 'sin'], ['cos(', 'cos'], ['tan(', 'tan'], ['π', , 'pi'], ['(', , 'open bracket'], [')', , 'close bracket'],
    ['sin⁻¹(', 'sin⁻¹', 'inverse sine'], ['cos⁻¹(', 'cos⁻¹', 'inverse cosine'], ['tan⁻¹(', 'tan⁻¹', 'inverse tangent'], ['²', 'x²', 'squared'], ['^', 'xʸ', 'to the power of'], ['√(', '√', 'square root'],
    ['7'], ['8'], ['9'], ['DEL', , 'delete'], ['AC', , 'clear'], ['∛(', '∛', 'cube root'],
    ['4'], ['5'], ['6'], ['×', , 'times'], ['÷', , 'divided by'], ['log(', 'log'],
    ['1'], ['2'], ['3'], ['+', , 'plus'], ['-', '−', 'minus'], ['ln(', 'ln'],
    ['0'], ['.', , 'point'], ['E', '×10ˣ', 'times 10 to the power'], ['Ans', , 'last answer'], ['=', , 'equals'], ['⁻¹', 'x⁻¹', 'reciprocal'],
    ['%', , 'percent'], ['!', 'x!', 'factorial'], ['C', 'nCr', 'n choose r'], ['P', 'nPr', 'n permute r'], ['abs(', '|x|', 'absolute value'], ['e^(', 'eˣ', 'e to the power']];
  const CSS = `<style>.cal{max-width:560px;margin-inline:auto}.cal-scr{background:var(--soft);border-radius:16px;padding:12px 14px}.cal-scr input{font-size:22px!important}.cal-out{text-align:right;min-height:46px;overflow-wrap:anywhere}.cal-alt{text-align:right;min-height:22px}
    .cal-keys{display:grid;grid-template-columns:repeat(6,1fr);gap:7px;margin-block:12px}.cal-keys button{padding:6px 2px;min-width:0;border-radius:12px;font-size:17px}.cal-keys .num{font-size:21px;background:var(--soft)}.cal-h button{width:100%;justify-content:space-between;border-color:var(--line);margin-top:6px;overflow-wrap:anywhere;text-align:left}
    .cal table{width:100%;border-collapse:collapse;text-align:center}.cal td,.cal th{border-bottom:1px solid var(--line);padding:6px}.cal-in{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;align-items:end}</style>`;

  TT.tools.calculator = {
    name: 'Calculator: Secondary and JC', subject: 'Maths', level: 'Sec 1–JC2', words: 'calculator scientific graphing graphic calc gc ti-84 sin cos tan log ln fraction standard form solve equation table plot curve intersection roots maximum minimum gradient integral sum normal binomial regression correlation ncr npr mean standard deviation statistics e maths a maths h1 h2 g1 g2 g3 physics chemistry a level',
    blurb: 'Swap between a scientific calculator for Secondary and a graphing calculator for JC, with graphs, calculus, probability and regression.',
    mount(el) {
      let jc = TT.store.get('calc:jc', false) === true, deg, ans = 0, done = false; const past = [];
      el.innerHTML = `${CSS}<div class="panel wide"><div class="cal">
        <div class="row between"><div class="seg" role="group" aria-label="Calculator"><button type="button" data-l="0">Secondary</button><button type="button" data-l="1">JC</button></div><div class="seg" role="group" aria-label="Angles in"><button type="button" data-d="1">Degrees</button><button type="button" data-d="0">Radians</button></div></div>
        <div class="cal-scr"><input id="cal-in" inputmode="none" autocomplete="off" spellcheck="false" aria-label="Sum" placeholder="Type or tap a sum"><div class="big cal-out" id="cal-out" aria-live="polite">0</div><div class="note cal-alt" id="cal-alt"></div></div>
        <div class="cal-keys">${KEYS.map(([k, l, a]) => `<button type="button" data-k="${k}"${a ? ` aria-label="${a}"` : ''} class="${/^[\d.]$/.test(k) ? 'num' : k === '=' ? 'pri' : ''}">${l || k}</button>`).join('')}</div>
        <details class="cal-h"><summary>Past answers</summary><div id="cal-past"><p class="note">None yet.</p></div></details>
        <div class="card"><label>More tools<select id="cal-more"></select></label><label id="cal-fl">f(x) =<input id="cal-f" autocomplete="off" spellcheck="false"></label><div class="cal-in" id="cal-fields"></div><div class="row"><button type="button" class="pri" id="cal-go">Work it out</button></div><p class="note" id="cal-rad"></p><div id="cal-res" aria-live="polite"></div></div>
        <p class="note">1÷2π is read as 1÷(2π). Check which calculator your school allows in exams.</p></div></div>`;
      const $ = i => el.querySelector('#cal-' + i), box = $('in'), press = (k, on) => el.querySelectorAll(`[data-${k}]`).forEach(b => b.setAttribute('aria-pressed', +b.dataset[k] === +on));
      const more = () => {
        const t = MORE[$('more').value]; $('fl').hidden = !t.f; $('f').value = t.f || ''; $('res').textContent = ''; $('rad').textContent = t.rad ? 'Angles here are always in radians.' : t.f ? 'Type x for the variable. Angles follow the Degrees or Radians button.' : '';
        $('fields').innerHTML = t.in.map(([k, l, v]) => `<label>${l}<input data-v="${k}" autocomplete="off" value="${v}"></label>`).join('');
      };
      // Swapping keeps the sum and the past answers. JC work is mostly in radians, Secondary work in degrees.
      const swap = on => { jc = on; deg = !jc; TT.store.set('calc:jc', jc); press('l', jc); press('d', deg); $('more').innerHTML = Object.entries(MORE).filter(([, t]) => jc || !t.jc).map(([k, t]) => `<option value="${k}">${t.name}</option>`).join(''); more(); if (jc) work(); };
      const equals = () => {
        try {
          const src = box.value, v = C.run(src, { deg, ans }), f = C.frac(v), a = Math.abs(v); ans = v; done = true;
          $('out').textContent = C.show(v); $('alt').textContent = [f && '= ' + f, a && (a >= 1000 || a < .01) && a < 1e10 && a >= 1e-6 && '= ' + C.sci(v)].filter(Boolean).join('   ');
          past.unshift([src, C.show(v)]); past.length = Math.min(past.length, 10);
          $('past').replaceChildren(...past.map(([q, r]) => { const b = document.createElement('button'); b.type = 'button'; b.append(q, Object.assign(document.createElement('b'), { textContent: '= ' + r })); b.onclick = () => { box.value = q; done = false; box.focus(); }; return b; }));
          box.focus(); box.select();
        } catch (e) { $('out').textContent = ''; $('alt').textContent = e.message; box.focus(); }
      };
      const key = k => {
        if (k === '=') return equals();
        if (k === 'AC') { box.value = ''; $('out').textContent = '0'; $('alt').textContent = ''; }
        else if (k === 'DEL') { if (done) box.setSelectionRange(box.value.length, box.value.length); const [a, b] = [box.selectionStart, box.selectionEnd], cut = a === b ? (box.value.slice(0, a).match(/(?:(?:sin|cos|tan)(?:⁻¹)?|log|ln|abs|√|∛|e\^)\($|Ans$|⁻¹$|[^]$/) || [''])[0].length : 0; box.setRangeText('', a - cut, b, 'end'); }
        else { if (done) { box.value = /^([-+×÷^²!%CP]|⁻¹)$/.test(k) ? 'Ans' : ''; box.setSelectionRange(box.value.length, box.value.length); } box.setRangeText(k, box.selectionStart, box.selectionEnd, 'end'); }
        done = false; box.focus();
      };
      el.addEventListener('click', e => { const d = e.target.closest('button')?.dataset; if (!d) return; if (d.k) key(d.k); if (d.l && (d.l === '1') !== jc) swap(d.l === '1'); if (d.d) { deg = d.d === '1'; press('d', deg); } });
      box.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); equals(); } else if (done && /^[-+*/^!%]$/.test(e.key)) { e.preventDefault(); key({ '*': '×', '/': '÷' }[e.key] || e.key); } });
      box.addEventListener('input', () => { done = false; });
      const work = () => {
        try {
          const r = C.use($('more').value, $('f').value, Object.fromEntries([...el.querySelectorAll('[data-v]')].map(i => [i.dataset.v, i.value])), deg);
          $('res').innerHTML = r.rows ? `<table><thead><tr><th scope="col">x</th><th scope="col">f(x)</th></tr></thead><tbody>${r.rows.map(([x, y]) => `<tr><td>${x}</td><td>${y}</td></tr>`).join('')}</tbody></table>` : r.svg ? r.svg + r.lines.map(l => `<p>${TT.esc(l)}</p>`).join('') : `<p class="big">${TT.esc(r.text)}</p>${r.note ? `<p class="note">${TT.esc(r.note)}</p>` : ''}`;
        } catch (e) { $('res').textContent = e.message; }
      };
      $('more').onchange = more; $('go').onclick = work; el.querySelector('.card').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) work(); });
      swap(jc);
    }
  };
})(globalThis.TT = globalThis.TT || {});
