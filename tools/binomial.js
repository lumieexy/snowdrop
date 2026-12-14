(TT => {
  // ---- Pure logic (TT.bn), tested by checks/binomial.js ----
  const bn = TT.bn = {
    // All of P(X = 0..n) for X ~ B(n, p), in log space so large n does not overflow.
    dist: (n, p) => {
      if (p <= 0) return Array.from({ length: n + 1 }, (_, r) => +(r === 0));
      if (p >= 1) return Array.from({ length: n + 1 }, (_, r) => +(r === n));
      const lf = [0]; for (let i = 1; i <= n; i++) lf[i] = lf[i - 1] + Math.log(i);
      return Array.from({ length: n + 1 }, (_, r) => Math.exp(lf[n] - lf[r] - lf[n - r] + r * Math.log(p) + (n - r) * Math.log1p(-p)));
    },
    // P(a ≤ X ≤ b) from a list of probabilities (ends clipped to 0..n).
    range: (d, a, b) => { let s = 0; for (let r = Math.max(0, Math.ceil(a)); r <= Math.min(d.length - 1, b); r++) s += d[r]; return Math.min(1, s); },
    nCr: (n, r) => { let c = 1; for (let i = 1; i <= r; i++) c = c * (n - r + i) / i; return Math.round(c); },
    // Most likely value(s): ⌊(n + 1)p⌋, and also (n + 1)p − 1 when (n + 1)p is a whole number 1..n.
    modes: (n, p) => { const m = (n + 1) * p, f = Math.floor(m + 1e-9); return Math.abs(m - Math.round(m)) < 1e-9 && m >= 1 && m <= n ? [f - 1, f] : [Math.min(n, f)]; },
    // "0.2", "1/6", "−.5" → number; anything else → NaN.
    num: t => { const m = String(t).trim().replace(/[−–]/g, '-').match(/^(-?\d*\.?\d+)(?:\s*\/\s*(\d*\.?\d+))?$/); return m ? (m[2] ? +m[1] / +m[2] : +m[1]) : NaN; },
    // E(X), E(X²), Var(X) for a table; problems lists what is wrong with it.
    table: (xs, ps) => {
      const problems = [], sum = ps.reduce((s, p) => s + p, 0);
      if (!xs.length) problems.push('Add at least one row.');
      if (xs.some(x => !isFinite(x)) || ps.some(p => !isFinite(p))) problems.push('Every box needs a number (fractions like 1/6 are fine).');
      else if (ps.some(p => p < 0 || p > 1)) problems.push('Each probability must be between 0 and 1.');
      else if (Math.abs(sum - 1) > 1e-9) problems.push(`The probabilities add up to ${+sum.toPrecision(6)}, not 1.`);
      if (new Set(xs).size !== xs.length) problems.push('Each value of x should appear once.');
      const E = xs.reduce((s, x, i) => s + x * ps[i], 0), E2 = xs.reduce((s, x, i) => s + x * x * ps[i], 0);
      return { sum, E, E2, V: E2 - E * E, problems };
    },
  };
  const n4 = v => { if (!isFinite(v)) return '—'; const x = +(+v).toPrecision(4); return (x < 0 ? '−' : '') + Math.abs(x); };
  // Probabilities to 3 s.f. as in H2 answers (0.650, not 0.65), but keep tiny ones readable.
  const p3 = v => v === 0 || v === 1 ? String(v) : v < 1e-4 ? v.toExponential(2).replace('-', '−') : v.toPrecision(3);
  bn.n4 = n4; bn.p3 = p3;
  // ---- Challenge questions. Answers are accepted exactly or to 3 s.f.; tol widens that for exact answers ----
  const cdf = (n, p, r) => bn.range(bn.dist(n, p), 0, r), ex = v => String(+v.toFixed(6)), B = (n, p) => `X ~ B(${n}, ${n4(p)})`;
  bn.hard = {
    // P(a < X ≤ b), in words.
    between: (n, p, a, b) => { const P = cdf(n, p, b) - cdf(n, p, a); return { q: `${B(n, p)}. Find the probability that X is more than ${a} but at most ${b}, to 3 s.f.`, ans: P,
      how: `P(${a} < X ≤ ${b}) = P(X ≤ ${b}) − P(X ≤ ${a}) = ${p3(cdf(n, p, b))} − ${p3(cdf(n, p, a))} = ${p3(P)}` }; },
    // Least n with P(at least one success) > P.
    leastN: (p, P) => { let n = 1; while (1 - (1 - p) ** n <= P) n++; return { q: `Each ticket wins a prize with probability ${n4(p)}, independently. Find the least number of tickets needed so that the probability of winning at least one prize is more than ${n4(P)}.`, ans: n, tol: 1e-9,
      how: `P(X ≥ 1) = 1 − ${n4(1 - p)}ⁿ > ${n4(P)} ⇒ ${n4(1 - p)}ⁿ < ${n4(1 - P)} ⇒ n > ln ${n4(1 - P)} ÷ ln ${n4(1 - p)} = ${n4(Math.log(1 - P) / Math.log(1 - p))}, so n = ${n}` }; },
    // Reverse: n from E(X) and Var(X).
    findN: (n, p) => ({ q: `X ~ B(n, p) with E(X) = ${ex(n * p)} and Var(X) = ${ex(n * p * (1 - p))}. Find n.`, ans: n, tol: 1e-6,
      how: `np(1 − p) ÷ np = 1 − p = ${ex(n * p * (1 - p))} ÷ ${ex(n * p)} = ${ex(1 - p)}, so p = ${ex(p)} and n = ${ex(n * p)} ÷ ${ex(p)} = ${n}` }),
    // Conditional: P(X > a | X ≤ b).
    cond: (n, p, a, b) => { const P = (cdf(n, p, b) - cdf(n, p, a)) / cdf(n, p, b); return { q: `${B(n, p)}. Find P(X > ${a} | X ≤ ${b}), to 3 s.f.`, ans: P,
      how: `P(${a} < X ≤ ${b}) ÷ P(X ≤ ${b}) = (${p3(cdf(n, p, b))} − ${p3(cdf(n, p, a))}) ÷ ${p3(cdf(n, p, b))} = ${p3(P)}` }; },
    // Two stages: q = P(box has more than r faulty); then exactly k of m boxes.
    boxes: (n, p, r, m, k) => { const q = 1 - cdf(n, p, r), P = bn.nCr(m, k) * q ** k * (1 - q) ** (m - k); return { q: `Each bulb is faulty with probability ${n4(p)}, independently. Bulbs are packed in boxes of ${n}. A box is rejected if it has more than ${r} faulty bulbs. Find the probability that exactly ${k} of ${m} boxes ${k === 1 ? 'is' : 'are'} rejected, to 3 s.f.`, ans: P,
      how: `Bulbs: X ~ B(${n}, ${n4(p)}), q = P(X > ${r}) = 1 − P(X ≤ ${r}) = ${p3(q)}. Boxes: Y ~ B(${m}, q), P(Y = ${k}) = ${m}C${k} q^${k} (1 − q)^${m - k} = ${p3(P)}` }; },
  };
  bn.makeQ = level => {
    const k = TT.rint(0, level === 3 ? 4 : 1);
    if (level === 1) {
      const n = TT.rint(3, 6), p = TT.pick([0.5, 0.2, 0.4, 0.3]), r = TT.rint(0, 3), d = bn.dist(n, p);
      if (k) return { q: `${B(n, p)}. Find P(X = ${r}), to 3 s.f.`, ans: d[r], how: `${n}C${r} × ${n4(p)}^${r} × ${n4(1 - p)}^${n - r} = ${bn.nCr(n, r)} × ${p3(p ** r)} × ${p3((1 - p) ** (n - r))} = ${p3(d[r])}` };
      const m = TT.rint(2, 10) * 5; return { q: `${B(m, p)}. Find E(X).`, ans: m * p, tol: 1e-6, how: `E(X) = np = ${m} × ${n4(p)} = ${ex(m * p)}` };
    }
    if (level === 3) {
      const H = bn.hard, n = TT.rint(12, 30), p = TT.pick([0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45]), mu = Math.round(n * p);
      if (k === 0) return H.between(n, p, Math.max(0, mu - TT.rint(1, 3)), mu + TT.rint(1, 3));
      if (k === 1) return H.leastN(TT.pick([0.05, 0.08, 0.1, 0.12, 0.15, 0.2]), TT.pick([0.9, 0.95, 0.99]));
      if (k === 2) return H.findN(TT.rint(10, 60), TT.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.6, 0.75, 0.8]));
      if (k === 3) return H.cond(n, p, Math.max(1, mu - TT.rint(1, 3)), mu + TT.rint(1, 3));
      return H.boxes(TT.rint(10, 25), TT.pick([0.05, 0.08, 0.1, 0.12]), TT.rint(1, 2), TT.rint(4, 8), TT.rint(1, 3));
    }
    const n = TT.rint(10, 20), p = TT.pick([0.1, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6]), r = Math.max(1, Math.round(n * p) + TT.rint(-2, 2)), kind = TT.rint(0, 2);
    if (kind === 0) return { q: `${B(n, p)}. Find P(X ≤ ${r}), to 3 s.f.`, ans: cdf(n, p, r), how: `binomcdf(${n}, ${n4(p)}, ${r}) = ${p3(cdf(n, p, r))}` };
    if (kind === 1) return { q: `${B(n, p)}. Find P(X ≥ ${r}), to 3 s.f.`, ans: 1 - cdf(n, p, r - 1), how: `1 − P(X ≤ ${r - 1}) = 1 − ${p3(cdf(n, p, r - 1))} = ${p3(1 - cdf(n, p, r - 1))}` };
    return { q: `${B(n, p)}. Find Var(X).`, ans: n * p * (1 - p), tol: 1e-6, how: `Var(X) = np(1 − p) = ${n} × ${n4(p)} × ${n4(1 - p)} = ${ex(n * p * (1 - p))}` };
  };
  // The Check button's test: a decimal or fraction, exact (within tol) or to 3 s.f. or better.
  bn.accept = (ch, text) => { const x = bn.num(text), near = y => Math.abs(x - y) <= Math.abs(ch.ans) * 0.002 + 1e-9; return isFinite(x) && (Math.abs(x - ch.ans) <= (ch.tol || 0) || near(+ch.ans.toPrecision(3)) || near(ch.ans)); };

  TT.tools.binomial = {
    name: 'Binomial distribution', subject: 'Mathematics', level: 'JC1–2',
    blurb: 'Set n and p to see the binomial bar chart, shade P(X = r), P(X ≤ r), P(X ≥ r) or P(a ≤ X ≤ b), and work out E(X) and Var(X) for any discrete table.',
    mount(el) {
      const s = { view: 'bin', n: 10, p: 0.3, q: 'le', r: 3, a: 2, b: 5, rows: [['1', '0.2'], ['2', '0.5'], ['3', '0.3']] };
      el.innerHTML = `<style>
        .bn-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink)}
        .bn-svg .ax{stroke:currentColor;stroke-width:1.5;opacity:.6}.bn-svg .bar{fill:currentColor;opacity:.25}.bn-svg .on{fill:var(--blue);opacity:.85}
        .bn-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px}.bn-grid input{font-size:20px;min-height:44px;width:100%}.bn-grid label{font-weight:700}
        .bn-t{width:100%;border-collapse:collapse}.bn-t td,.bn-t th{padding:3px;text-align:left}.bn-t input{font-size:20px;min-height:44px;width:100%}
      </style>
      <div class="split"><div><svg id="bn-s" class="bn-svg" viewBox="0 0 400 260" role="img" aria-label="Bar chart of the distribution"></svg><p class="big" id="bn-big" aria-live="polite"></p></div>
      <div class="panel">
        <div class="seg" role="group" aria-label="Which distribution">${[['bin', 'Binomial B(n, p)'], ['tab', 'Your own table']].map(([k, t]) => `<button data-v="${k}">${t}</button>`).join('')}</div>
        <div id="bn-ctl"></div><ol class="steps" id="bn-w"></ol>
        <div class="card"><b>Challenge</b><p id="bn-cq">Press New challenge.</p><label for="bn-ca">Answer</label><input id="bn-ca" inputmode="decimal" autocomplete="off">
          <div class="row"><button class="pri" id="bn-cnew">New challenge</button>${TT.levelSel('bn')}<button id="bn-cchk">Check</button></div><p id="bn-cr" aria-live="polite"></p><p class="note tt-teacher" id="bn-ct"></p></div>
      </div></div>`;
      const $ = id => el.querySelector('#' + id);
      const box = (k, label) => `<div><label for="bn-${k}">${label}</label><input id="bn-${k}" inputmode="decimal" value="${s[k]}"></div>`;
      const ctl = () => {
        el.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === s.view));
        if (s.view === 'bin') {
          $('bn-ctl').innerHTML = `<div class="bn-grid">${box('n', 'Number of trials n')}${box('p', 'P(success) p')}</div>` +
            `<div class="seg" role="group" style="margin:8px 0">${[['eq', 'P(X = r)'], ['le', 'P(X ≤ r)'], ['ge', 'P(X ≥ r)'], ['ab', 'P(a ≤ X ≤ b)']].map(([k, t]) => `<button data-q="${k}" aria-pressed="${s.q === k}">${t}</button>`).join('')}</div>` +
            `<div class="bn-grid">${s.q === 'ab' ? box('a', 'a') + box('b', 'b') : box('r', 'r')}</div>`;
          el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { s.q = b.dataset.q; ctl(); info(); });
          el.querySelectorAll('#bn-ctl input').forEach(i => i.oninput = () => { s[i.id.slice(3)] = bn.num(i.value); info(); });
        } else {
          $('bn-ctl').innerHTML = `<p class="note">Type each value of x and its probability. Fractions like 1/6 are fine.</p><div class="scroll"><table class="bn-t"><tr><th>x</th><th>P(X = x)</th><th></th></tr>` +
            s.rows.map((r, i) => `<tr><td><input aria-label="x, row ${i + 1}" data-r="${i}" data-c="0" inputmode="decimal" value="${TT.esc(r[0])}"></td><td><input aria-label="P(X = x), row ${i + 1}" data-r="${i}" data-c="1" inputmode="decimal" value="${TT.esc(r[1])}"></td><td><button data-del="${i}" aria-label="Remove row ${i + 1}">✕</button></td></tr>`).join('') +
            `</table></div><div class="row"><button id="bn-add">Add a row</button><button id="bn-ex">Example: a fair die</button></div>`;
          el.querySelectorAll('[data-r]').forEach(i => i.oninput = () => { s.rows[i.dataset.r][i.dataset.c] = i.value; info(); });
          el.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { s.rows.splice(+b.dataset.del, 1); ctl(); info(); });
          $('bn-add').onclick = () => { if (s.rows.length < 12) s.rows.push(['', '']); ctl(); info(); };
          $('bn-ex').onclick = () => { s.rows = [1, 2, 3, 4, 5, 6].map(x => [String(x), '1/6']); ctl(); info(); };
        }
      };
      // Bar chart: xs, ps, shaded(i) → bool, optional mean line.
      const chart = (xs, ps, on, mean) => {
        const n = xs.length, top = Math.max(...ps.filter(isFinite), 1e-9) * 1.12, bw = 360 / n, Y = y => 225 - y / top * 200, every = Math.ceil(n / 25);
        let g = `<line class="ax" x1="20" x2="385" y1="225" y2="225"/>`;
        xs.forEach((x, i) => { const p = Math.max(0, ps[i]) || 0; g += `<rect class="${on(i) ? 'on' : 'bar'}" x="${(22 + i * bw + bw * 0.1).toFixed(1)}" y="${Y(p).toFixed(1)}" width="${(bw * 0.8).toFixed(1)}" height="${(225 - Y(p)).toFixed(1)}"/>`; if (i % every === 0) g += `<text class="lbl" x="${(22 + (i + 0.5) * bw).toFixed(1)}" y="242" style="font-size:11px">${n4(x)}</text>`; });
        if (n <= 12) xs.forEach((x, i) => { if (ps[i] >= 0.01) g += `<text class="lbl" x="${(22 + (i + 0.5) * bw).toFixed(1)}" y="${(Y(ps[i]) - 5).toFixed(1)}" style="font-size:10px">${p3(ps[i])}</text>`; });
        if (isFinite(mean) && n > 1) { const lo = Math.min(...xs), hi = Math.max(...xs), mx = 22 + ((mean - lo) / (hi - lo) * (n - 1) + 0.5) * bw; if (hi > lo && xs.every((x, i) => Math.abs(x - lo - (hi - lo) * i / (n - 1)) < 1e-9)) g += `<line x1="${mx}" x2="${mx}" y1="18" y2="225" style="stroke:var(--red);stroke-width:2;stroke-dasharray:5 4"/><text class="lbl" x="${mx}" y="14" style="font-size:12px;fill:var(--red)">E(X)</text>`; }
        $('bn-s').innerHTML = g;
      };
      const out = (big, st) => { $('bn-big').textContent = big; $('bn-w').innerHTML = st.map(([t, x]) => `<li>${TT.esc(t)}${x ? `<code style="white-space:pre-line">${TT.esc(x)}</code>` : ''}</li>`).join(''); };
      const info = () => {
        if (s.view === 'bin') {
          const { n, p } = s;
          if (!(Number.isInteger(n) && n >= 1 && n <= 1000)) { $('bn-s').innerHTML = ''; return out('n must be a whole number from 1 to 1000', []); }
          if (!(p >= 0 && p <= 1)) { $('bn-s').innerHTML = ''; return out('p must be between 0 and 1', []); }
          const ints = s.q === 'ab' ? [s.a, s.b] : [s.r];
          if (!ints.every(Number.isInteger)) { $('bn-s').innerHTML = ''; return out(s.q === 'ab' ? 'a and b must be whole numbers' : 'r must be a whole number', []); }
          const d = bn.dist(n, p), xs = d.map((_, r) => r), E = n * p, V = n * p * (1 - p), M = bn.modes(n, p), cdf = r => bn.range(d, 0, r), st = [];
          st.push(['X ~ B(n, p): n independent trials, each a success with the same probability p', `X ~ B(${n}, ${n4(p)})`]);
          let big = '', on = () => false;
          if (s.q === 'eq') {
            const r = s.r, P = r >= 0 && r <= n ? d[r] : 0; on = i => i === r;
            st.push(['P(X = r) = ⁿCᵣ pʳ (1 − p)ⁿ⁻ʳ', r >= 0 && r <= n ? `P(X = ${r}) = ${n}C${r} × ${n4(p)}^${r} × ${n4(1 - p)}^${n - r}\n  = ${bn.nCr(n, r) < 1e15 ? bn.nCr(n, r) : n4(bn.nCr(n, r))} × ${p3(p ** r)} × ${p3((1 - p) ** (n - r))} = ${p3(P)}` : `r = ${r} is outside 0 to ${n}, so P = 0`],
              ['On a GC: binompdf(n, p, r)', `binompdf(${n}, ${n4(p)}, ${r})`]);
            big = `P(X = ${r}) = ${p3(P)}`;
          } else if (s.q === 'le') {
            const r = s.r, P = cdf(r); on = i => i <= r;
            st.push(['Add the bars from 0 up to r', `P(X ≤ ${r}) = P(X = 0) + … + P(X = ${r}) = ${p3(P)}`], ['On a GC: binomcdf(n, p, r)', `binomcdf(${n}, ${n4(p)}, ${r})`], ['Remember P(X < r) = P(X ≤ r − 1) for whole numbers', `P(X < ${r}) = P(X ≤ ${r - 1}) = ${p3(cdf(r - 1))}`]);
            big = `P(X ≤ ${r}) = ${p3(P)}`;
          } else if (s.q === 'ge') {
            const r = s.r, P = 1 - cdf(r - 1); on = i => i >= r;
            st.push(['The GC only adds from 0 upwards, so use the complement. "At least r" leaves out 0 to r − 1, not 0 to r', `P(X ≥ ${r}) = 1 − P(X ≤ ${r - 1})`], ['On a GC', `1 − binomcdf(${n}, ${n4(p)}, ${r - 1}) = 1 − ${p3(cdf(r - 1))} = ${p3(Math.max(0, P))}`], ['Remember P(X > r) = P(X ≥ r + 1)', `P(X > ${r}) = 1 − P(X ≤ ${r}) = ${p3(Math.max(0, 1 - cdf(r)))}`]);
            big = `P(X ≥ ${r}) = ${p3(Math.max(0, P))}`;
          } else {
            const a = Math.min(s.a, s.b), b = Math.max(s.a, s.b), P = Math.max(0, cdf(b) - cdf(a - 1)); on = i => i >= a && i <= b;
            st.push(['Take away everything below a. Below a means up to a − 1', `P(${a} ≤ X ≤ ${b}) = P(X ≤ ${b}) − P(X ≤ ${a - 1})`], ['On a GC', `binomcdf(${n}, ${n4(p)}, ${b}) − binomcdf(${n}, ${n4(p)}, ${a - 1})\n  = ${p3(cdf(b))} − ${p3(cdf(a - 1))} = ${p3(P)}`]);
            big = `P(${a} ≤ X ≤ ${b}) = ${p3(P)}`;
          }
          st.push(['Mean and variance', `E(X) = np = ${n4(E)}\nVar(X) = np(1 − p) = ${n4(V)}`], [M.length > 1 ? `(n + 1)p = ${n4((n + 1) * p)} is a whole number, so there are two modes` : 'Mode: the tallest bar', M.length > 1 ? `X = ${M[0]} and X = ${M[1]}` : `X = ${M[0]}`]);
          chart(xs, d, on, E); out(big, st);
        } else {
          const xs = s.rows.map(r => bn.num(r[0])), ps = s.rows.map(r => bn.num(r[1])), T = bn.table(xs, ps);
          if (T.problems.length && (!xs.length || xs.some(x => !isFinite(x)) || ps.some(p => !isFinite(p)))) { $('bn-s').innerHTML = ''; return out(T.problems[0], []); }
          const ord = xs.map((x, i) => i).sort((i, j) => xs[i] - xs[j]);
          chart(ord.map(i => xs[i]), ord.map(i => ps[i]), () => true, T.problems.length ? NaN : T.E);
          const terms = f => xs.map((x, i) => `(${n4(f(x))})(${n4(ps[i])})`).join(' + ');
          const st = [['Check: the probabilities must add up to 1', `${ps.map(n4).join(' + ')} = ${n4(T.sum)}${T.problems.length ? '' : '  ✓'}`]];
          if (T.problems.length) return out(T.problems.join(' '), st);
          st.push(['E(X) = Σ x P(X = x)', `${terms(x => x)}\n  = ${n4(T.E)}`], ['E(X²) = Σ x² P(X = x)', `${terms(x => x * x)}\n  = ${n4(T.E2)}`], ['Var(X) = E(X²) − [E(X)]²', `${n4(T.E2)} − (${n4(T.E)})² = ${n4(T.V)}`], ['Standard deviation = √Var(X)', n4(Math.sqrt(Math.max(0, T.V)))]);
          out(`E(X) = ${n4(T.E)},  Var(X) = ${n4(T.V)}`, st);
        }
      };
      el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { s.view = b.dataset.v; ctl(); info(); });
      let ch = null;
      $('bn-cnew').onclick = () => { ch = bn.makeQ(TT.level('bn')); $('bn-cq').textContent = ch.q; $('bn-ca').value = ''; $('bn-cr').textContent = ''; $('bn-ct').textContent = 'Teacher: ' + ch.how; };
      $('bn-cchk').onclick = () => {
        if (!ch) return; const ok = bn.accept(ch, $('bn-ca').value);
        $('bn-cr').className = ok ? 'ok' : 'bad'; $('bn-cr').textContent = ok ? 'Correct! ' + ch.how : 'Not yet. Write X ~ B(n, p) first, then turn the words into ≤ or ≥ before using the GC.';
      };
      ctl(); info();
    }
  };
  // Printable worksheet question: the Challenge question is already plain text; the answer key gets the value plus the teacher's working.
  TT.qmakers.binomial = {
    make(level) {
      const c = TT.bn.makeQ(level), v = c.ans, r = +v.toPrecision(12);
      const s = /0.1°/.test(c.q) ? v.toFixed(1) + '°' : Number.isInteger(r) ? String(r) : !/s.f./.test(c.q) ? String(+v.toPrecision(6)) : Math.abs(v) < 1e-4 ? v.toExponential(2) : Math.abs(v) >= 1000 ? String(+v.toPrecision(3)) : v.toPrecision(3);
      return { q: c.q, a: s.replace(/-/g, '−') + ' — ' + c.how };
    }
  };
})(globalThis.TT = globalThis.TT || {});
