(TT => {
  // ---- Pure logic (TT.nd), tested by checks/normaldist.js ----
  const nd = TT.nd = {
    // Standard normal CDF Φ(z) by Marsaglia's series Φ = ½ + φ(z)(z + z³/3 + z⁵/(3·5) + …): every term has the same sign, absolute error ~1e-15.
    Phi: z => {
      if (z < -9) return 0; if (z > 9) return 1;
      let s = z, t = z; const b = z * z;
      for (let i = 3; s + t !== s; i += 2) { t *= b / i; s += t; }
      return 0.5 + s * Math.exp(-0.5 * b - 0.91893853320467274178);   // ln √(2π)
    },
    pdf: z => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI),
    // Inverse Φ by bisection: 80 halvings of [−9, 9] is far below 1e-12.
    invPhi: p => { if (p <= 0) return -Infinity; if (p >= 1) return Infinity; let lo = -9, hi = 9; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (nd.Phi(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; },
    cdf: (x, mu, sd) => nd.Phi((x - mu) / sd),
    inv: (p, mu, sd) => mu + sd * nd.invPhi(p),
    // z-test for H₀: μ = μ₀. tail: 'gt' (H₁: μ > μ₀), 'lt' (H₁: μ < μ₀) or 'ne' (H₁: μ ≠ μ₀). alpha as a decimal.
    ztest: ({ mu0, xbar, n, sd, tail, alpha }) => {
      const se = sd / Math.sqrt(n), z = (xbar - mu0) / se;
      const p = tail === 'gt' ? 1 - nd.Phi(z) : tail === 'lt' ? nd.Phi(z) : 2 * (1 - nd.Phi(Math.abs(z)));
      const zc = nd.invPhi(1 - (tail === 'ne' ? alpha / 2 : alpha));
      return { se, z, p, zc, xc: [mu0 - zc * se, mu0 + zc * se], reject: p <= alpha };
    },
  };
  const n4 = v => { if (!isFinite(v)) return v > 0 ? '∞' : '−∞'; const x = +(+v).toPrecision(4); return (x < 0 ? '−' : '') + Math.abs(x); };
  const sym = { gt: '>', lt: '<', ne: '≠' };
  // H2 Mathematics wording for the conclusion.
  nd.conclude = (t, r) => `Since the p-value = ${n4(r.p)} ${r.reject ? '≤' : '>'} ${n4(t.alpha)}, ${r.reject ? 'we reject H₀' : 'we do not reject H₀'}. There is ${r.reject ? 'sufficient' : 'insufficient'} evidence at the ${n4(t.alpha * 100)}% level of significance to conclude that the population mean is ${{ gt: 'greater than', lt: 'less than', ne: 'not equal to' }[t.tail]} ${n4(t.mu0)}.`;
  nd.n4 = n4;

  TT.tools.normaldist = {
    name: 'Normal distribution', subject: 'Mathematics', level: 'JC1–2',
    blurb: 'Shade P(X < a), P(X > a) or P(a < X < b) under a normal curve, find a from a probability, and run a z-test for the population mean with p-value, critical region and the conclusion in words.',
    mount(el) {
      const s = { view: 'prob', mu: 50, sd: 10, kind: 'lt', a: 60, b: 70, p: 0.95, itail: 'lt', t: { mu0: 50, xbar: 52.5, n: 40, sd: 8, tail: 'gt', alpha: 0.05, known: true } };
      el.innerHTML = `<style>
        .nd-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink)}
        .nd-svg .ax{stroke:currentColor;stroke-width:1.5;opacity:.6}
        .nd-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px}.nd-grid input{font-size:20px;min-height:44px;width:100%}.nd-grid label{font-weight:700}
      </style>
      <div class="split"><div><svg id="nd-s" class="nd-svg" viewBox="0 0 400 230" role="img" aria-label="Normal curve"></svg><p class="big" id="nd-big" aria-live="polite"></p></div>
      <div class="panel">
        <div class="seg" role="group" aria-label="What to do">${[['prob', 'Find a probability'], ['inv', 'Find a from a probability'], ['test', 'Hypothesis test']].map(([k, t]) => `<button data-v="${k}">${t}</button>`).join('')}</div>
        <div id="nd-ctl"></div><ol class="steps" id="nd-w"></ol>
      </div></div>`;
      const $ = id => el.querySelector('#' + id);
      const num = v => parseFloat(String(v).replace(/[−–]/g, '-'));
      const box = (k, label, obj = s) => `<div><label for="nd-${k}">${label}</label><input id="nd-${k}" inputmode="decimal" value="${obj[k]}"></div>`;
      const seg = (key, items, obj = s) => `<div class="seg" role="group" style="margin:8px 0">${items.map(([k, t]) => `<button data-${key}="${k}" aria-pressed="${obj[key] === k}">${t}</button>`).join('')}</div>`;
      const ctl = () => {
        el.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === s.view));
        const t = s.t, musd = `<div class="nd-grid">${box('mu', 'Mean μ')}${box('sd', 'Standard deviation σ')}</div>`;
        $('nd-ctl').innerHTML = s.view === 'prob' ? musd + seg('kind', [['lt', 'P(X < a)'], ['gt', 'P(X > a)'], ['mid', 'P(a < X < b)']]) + `<div class="nd-grid">${box('a', 'a')}${s.kind === 'mid' ? box('b', 'b') : ''}</div>`
          : s.view === 'inv' ? musd + seg('itail', [['lt', 'P(X < a) = p'], ['gt', 'P(X > a) = p'], ['mid', 'P(μ − a < X < μ + a) = p']]) + `<div class="nd-grid">${box('p', 'Probability p')}</div>`
          : `<div class="nd-grid">${box('mu0', 'H₀: μ =', t)}${box('xbar', 'Sample mean x̄', t)}${box('n', 'Sample size n', t)}${box('sd', t.known ? 'Population σ' : 'Unbiased estimate s', t)}</div>` +
            seg('known', [['1', 'σ is known'], ['0', 's from the sample']], { known: t.known ? '1' : '0' }) + seg('tail', [['gt', 'H₁: μ > μ₀'], ['lt', 'H₁: μ < μ₀'], ['ne', 'H₁: μ ≠ μ₀']], t) +
            seg('alpha', [['0.01', '1%'], ['0.025', '2.5%'], ['0.05', '5%'], ['0.1', '10%']], { alpha: String(t.alpha) });
        el.querySelectorAll('#nd-ctl input').forEach(i => i.oninput = () => { const k = i.id.slice(3), v = num(i.value), o = s.view === 'test' ? s.t : s; if (isFinite(v)) { o[k] = v; info(); } });
        [['kind', s], ['itail', s], ['tail', s.t]].forEach(([k, o]) => el.querySelectorAll(`[data-${k}]`).forEach(b => b.onclick = () => { o[k] = b.dataset[k]; ctl(); info(); }));
        el.querySelectorAll('[data-known]').forEach(b => b.onclick = () => { s.t.known = b.dataset.known === '1'; ctl(); info(); });
        el.querySelectorAll('[data-alpha]').forEach(b => b.onclick = () => { s.t.alpha = +b.dataset.alpha; ctl(); info(); });
      };
      // Curve of N(m, sd²) with the x-ranges in `shade` filled; marks = [[x, label]].
      const curve = (m, sd, shade, marks, xl = 'x') => {
        const x0 = m - 4 * sd, x1 = m + 4 * sd, X = x => 20 + (x - x0) / (x1 - x0) * 360, top = nd.pdf(0) / sd, Y = y => 190 - y / top * 160, f = x => nd.pdf((x - m) / sd) / sd;
        const path = (a, b) => { const A = Math.max(a, x0), B = Math.min(b, x1); if (!(B > A)) return ''; let d = `M${X(A).toFixed(1)} 190`; for (let i = 0; i <= 80; i++) { const x = A + (B - A) * i / 80; d += `L${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`; } return d + `L${X(B).toFixed(1)} 190Z`; };
        let g = shade.map(([a, b]) => `<path d="${path(a, b)}" style="fill:var(--blue);fill-opacity:.35"/>`).join('');
        let d = ''; for (let i = 0; i <= 160; i++) { const x = x0 + (x1 - x0) * i / 160; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(f(x)).toFixed(1); }
        g += `<path d="${d}" style="fill:none;stroke:currentColor;stroke-width:2.5"/><line class="ax" x1="20" x2="380" y1="190" y2="190"/>`;
        g += `<line x1="${X(m)}" x2="${X(m)}" y1="30" y2="190" style="stroke:currentColor;opacity:.35;stroke-dasharray:4 4"/><text class="lbl" x="${X(m)}" y="207" style="font-size:12px">${n4(m)}</text><text class="lbl" x="388" y="207" style="font-size:12px">${xl}</text>`;
        marks.filter(([x]) => isFinite(x)).forEach(([x, l], i) => { const cx = Math.max(20, Math.min(380, X(x))); g += `<line x1="${cx}" x2="${cx}" y1="40" y2="190" style="stroke:var(--red);stroke-width:2"/><text class="lbl" x="${cx}" y="${i % 2 ? 222 : 34}" style="font-size:12px;fill:var(--red)">${TT.esc(l)}</text>`; });
        $('nd-s').innerHTML = g;
      };
      const info = () => {
        const st = [], { mu, sd } = s; let big = '';
        if (s.view !== 'test' && !(sd > 0)) { $('nd-big').textContent = 'σ must be more than 0'; $('nd-w').innerHTML = ''; return; }
        const zt = x => `z = (${n4(x)} − ${n4(mu)}) / ${n4(sd)} = ${n4((x - mu) / sd)}`;
        if (s.view === 'prob') {
          const { a } = s, b = Math.max(s.a, s.b), lo = Math.min(s.a, s.b);
          st.push(['X ~ N(μ, σ²). Standardise: Z = (X − μ)/σ ~ N(0, 1)', `X ~ N(${n4(mu)}, ${n4(sd * sd)})`]);
          if (s.kind === 'lt') { const P = nd.cdf(a, mu, sd); st.push(['Standardise a', zt(a)], ['Read off Φ(z): the area to the left', `P(X < ${n4(a)}) = Φ(${n4((a - mu) / sd)}) = ${n4(P)}`]); big = `P(X < ${n4(a)}) = ${n4(P)}`; curve(mu, sd, [[-Infinity, a]], [[a, 'a']]); }
          else if (s.kind === 'gt') { const P = 1 - nd.cdf(a, mu, sd); st.push(['Standardise a', zt(a)], ['The area to the right is 1 − (area to the left)', `P(X > ${n4(a)}) = 1 − Φ(${n4((a - mu) / sd)}) = ${n4(P)}`]); big = `P(X > ${n4(a)}) = ${n4(P)}`; curve(mu, sd, [[a, Infinity]], [[a, 'a']]); }
          else { const P = nd.cdf(b, mu, sd) - nd.cdf(lo, mu, sd); st.push(['Standardise both ends', zt(lo) + '\n' + zt(b)], ['Area between = Φ(right) − Φ(left)', `P(${n4(lo)} < X < ${n4(b)}) = ${n4(nd.cdf(b, mu, sd))} − ${n4(nd.cdf(lo, mu, sd))} = ${n4(P)}`]); big = `P(${n4(lo)} < X < ${n4(b)}) = ${n4(P)}`; curve(mu, sd, [[lo, b]], [[lo, 'a'], [b, 'b']]); }
          st.push(['On a GC: normalcdf(lower, upper, μ, σ). Use ±1E99 for an open end. For a continuous X, < and ≤ give the same probability.', '']);
        } else if (s.view === 'inv') {
          const p = s.p;
          if (!(p > 0 && p < 1)) { $('nd-big').textContent = 'p must be between 0 and 1'; $('nd-w').innerHTML = ''; return; }
          if (s.itail === 'lt') { const a = nd.inv(p, mu, sd); st.push(['Find z with Φ(z) = p', `z = Φ⁻¹(${n4(p)}) = ${n4(nd.invPhi(p))}`], ['Undo the standardising: a = μ + zσ', `a = ${n4(mu)} + (${n4(nd.invPhi(p))})(${n4(sd)}) = ${n4(a)}`]); big = `a = ${n4(a)}`; curve(mu, sd, [[-Infinity, a]], [[a, 'a']]); }
          else if (s.itail === 'gt') { const a = nd.inv(1 - p, mu, sd); st.push(['P(X > a) = p means P(X < a) = 1 − p', `Φ(z) = ${n4(1 - p)}, z = ${n4(nd.invPhi(1 - p))}`], ['a = μ + zσ', `a = ${n4(a)}`]); big = `a = ${n4(a)}`; curve(mu, sd, [[a, Infinity]], [[a, 'a']]); }
          else { const z = nd.invPhi((1 + p) / 2), a = z * sd; st.push(['By symmetry each tail has (1 − p)/2, so P(X < μ + a) = (1 + p)/2', `z = Φ⁻¹(${n4((1 + p) / 2)}) = ${n4(z)}`], ['a = zσ', `a = ${n4(a)}, so ${n4(mu - a)} < X < ${n4(mu + a)}`]); big = `a = ${n4(a)}`; curve(mu, sd, [[mu - a, mu + a]], [[mu - a, 'μ − a'], [mu + a, 'μ + a']]); }
          st.push(['On a GC: invNorm(area to the left, μ, σ)', '']);
        } else {
          const t = s.t;
          if (!(t.sd > 0 && t.n >= 1)) { $('nd-big').textContent = 'Need σ > 0 and n ≥ 1'; $('nd-w').innerHTML = ''; return; }
          const r = nd.ztest(t), A = n4(t.alpha * 100) + '%';
          st.push(['Hypotheses', `H₀: μ = ${n4(t.mu0)}\nH₁: μ ${sym[t.tail]} ${n4(t.mu0)}`]);
          st.push([t.known ? 'Under H₀, X̄ ~ N(μ₀, σ²/n)' + (t.n < 30 ? ' (X itself must be normal, since n is small)' : '') : `σ is unknown: use s² as an unbiased estimate. n = ${n4(t.n)} is large, so by the Central Limit Theorem X̄ is approximately normal`, `X̄ ~ N(${n4(t.mu0)}, ${n4(t.sd)}²/${n4(t.n)}),  standard error = ${n4(r.se)}`]);
          if (!t.known && t.n < 30) st.push(['Careful: n is small, so the Central Limit Theorem may not apply', '']);
          st.push(['Test statistic', `z = (x̄ − μ₀)/(σ/√n) = (${n4(t.xbar)} − ${n4(t.mu0)})/${n4(r.se)} = ${n4(r.z)}`]);
          st.push(['p-value', t.tail === 'gt' ? `P(Z ≥ ${n4(r.z)}) = ${n4(r.p)}` : t.tail === 'lt' ? `P(Z ≤ ${n4(r.z)}) = ${n4(r.p)}` : `2 × P(Z ≥ ${n4(Math.abs(r.z))}) = ${n4(r.p)}`]);
          st.push([`Critical region at ${A}`, t.tail === 'gt' ? `z ≥ ${n4(r.zc)}, that is x̄ ≥ ${n4(r.xc[1])}` : t.tail === 'lt' ? `z ≤ ${n4(-r.zc)}, that is x̄ ≤ ${n4(r.xc[0])}` : `|z| ≥ ${n4(r.zc)}, that is x̄ ≤ ${n4(r.xc[0])} or x̄ ≥ ${n4(r.xc[1])}`]);
          st.push(['Conclusion: ' + nd.conclude(t, r), '']);
          big = `z = ${n4(r.z)}, p = ${n4(r.p)}: ${r.reject ? 'reject H₀' : 'do not reject H₀'}`;
          const sh = t.tail === 'gt' ? [[r.zc, Infinity]] : t.tail === 'lt' ? [[-Infinity, -r.zc]] : [[-Infinity, -r.zc], [r.zc, Infinity]];
          curve(0, 1, sh, [[r.z, `z = ${n4(r.z)}`]], 'z');
        }
        $('nd-big').textContent = big;
        $('nd-w').innerHTML = st.map(([t, x]) => `<li>${TT.esc(t)}${x ? `<code style="white-space:pre-line">${TT.esc(x)}</code>` : ''}</li>`).join('');
      };
      el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { s.view = b.dataset.v; ctl(); info(); });
      ctl(); info();
    }
  };
})(globalThis.TT = globalThis.TT || {});
