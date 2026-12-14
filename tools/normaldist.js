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
  // ---- Challenge questions: answers to 3 s.f. ----
  const s3 = v => (Math.abs(v) >= 100 ? String(+(+v).toPrecision(3)) : (+v).toPrecision(3)).replace('-', '−'), N = (m, s) => `N(${n4(m)}, ${n4(s)}²)`, Z = (x, m, s) => `(${n4(x)} − ${n4(m)}) ÷ ${n4(s)}`;
  nd.hard = {
    // σ from μ and one tail probability.
    findSd: (mu, a, p) => { const z = nd.invPhi(1 - p), sd = (a - mu) / z; return { q: `X ~ N(${mu}, σ²) and P(X > ${a}) = ${p}. Find σ, to 3 s.f.`, ans: sd,
      how: `P(Z > (${a} − ${mu})/σ) = ${p} ⇒ (${a} − ${mu})/σ = invNorm(${n4(1 - p)}) = ${n4(z)} ⇒ σ = ${s3(sd)}` }; },
    // μ (and σ) from two tail probabilities.
    findMu: (a, p1, b, p2) => { const z1 = nd.invPhi(p1), z2 = nd.invPhi(1 - p2), sd = (b - a) / (z2 - z1), mu = a - sd * z1; return { q: `X ~ N(μ, σ²). P(X < ${a}) = ${p1} and P(X > ${b}) = ${p2}. Find μ, to 3 s.f.`, ans: mu,
      how: `${a} = μ ${z1 < 0 ? '−' : '+'} ${n4(Math.abs(z1))}σ and ${b} = μ ${z2 < 0 ? '−' : '+'} ${n4(Math.abs(z2))}σ. Solve: σ = ${s3(sd)}, μ = ${s3(mu)}` }; },
    // Total of m independent copies.
    total: (mu, sd, m, c) => { const P = 1 - nd.Phi((c - m * mu) / (sd * Math.sqrt(m))); return { q: `The mass of an apple, in grams, is ${N(mu, sd)}. Find the probability that ${m} randomly chosen apples have a total mass of more than ${c} g, to 3 s.f.`, ans: P,
      how: `T = X₁ + … + X${m} ~ N(${m * mu}, ${m}×${n4(sd)}²) = N(${m * mu}, ${n4(m * sd * sd)}); P(T > ${c}) = ${s3(P)}` }; },
    // X − 2Y: twice one bag is not the sum of two bags.
    twice: (mx, sx, my, sy) => { const m = mx - 2 * my, v = sx * sx + 4 * sy * sy, P = 1 - nd.Phi(-m / Math.sqrt(v)); return { q: `Large bags have mass X ~ ${N(mx, sx)} and small bags Y ~ ${N(my, sy)}, independently (kg). Find the probability that a large bag is more than twice as heavy as a small bag, to 3 s.f.`, ans: P,
      how: `X − 2Y ~ N(${n4(mx)} − 2(${n4(my)}), ${n4(sx)}² + 2²×${n4(sy)}²) = N(${n4(m)}, ${n4(v)}); P(X − 2Y > 0) = ${s3(P)}. (Var(2Y) = 4Var(Y), not 2Var(Y).)` }; },
    // Sample mean.
    mean: (mu, sd, n, c) => { const se = sd / Math.sqrt(n), P = 1 - nd.Phi((c - mu) / se); return { q: `X ~ ${N(mu, sd)}. A random sample of ${n} values is taken. Find the probability that the sample mean is more than ${c}, to 3 s.f.`, ans: P,
      how: `X̄ ~ N(${n4(mu)}, ${n4(sd)}²/${n}), so P(X̄ > ${c}) = P(Z > ${Z(c, mu, se)}) = ${s3(P)}` }; },
    // p-value of an upper-tail z-test.
    pval: (mu0, sd, n, xbar) => { const r = nd.ztest({ mu0, xbar, n, sd, tail: 'gt', alpha: 0.05 }); return { q: `H₀: μ = ${mu0} against H₁: μ > ${mu0}. The population standard deviation is ${sd}. A sample of ${n} has mean ${xbar}. Find the p-value, to 3 s.f.`, ans: r.p,
      how: `z = (${xbar} − ${mu0}) ÷ (${sd}/√${n}) = ${n4(r.z)}, p-value = P(Z ≥ ${n4(r.z)}) = ${s3(r.p)}` }; },
  };
  nd.makeQ = level => {
    const mu = TT.rint(8, 16) * 5, sd = TT.rint(2, 6) * 2;
    if (level === 1) {
      if (TT.rint(0, 1)) { const z = TT.rint(-25, 25) / 10; return { q: `Z ~ N(0, 1). Find P(Z < ${n4(z)}), to 3 s.f.`, ans: nd.Phi(z), how: `normalcdf(−1E99, ${n4(z)}, 0, 1) = ${s3(nd.Phi(z))}` }; }
      const k = TT.pick([-2, -1, 1, 2]), x = mu + k * sd; return { q: `X ~ ${N(mu, sd)}. Find P(X < ${x}), to 3 s.f.`, ans: nd.Phi(k), how: `z = ${Z(x, mu, sd)} = ${n4(k)}, P(Z < ${n4(k)}) = ${s3(nd.Phi(k))}` };
    }
    if (level === 3) {
      const H = nd.hard, k = TT.rint(0, 5);
      if (k === 0) return H.findSd(mu, mu + TT.rint(2, 12), TT.pick([0.05, 0.1, 0.15, 0.2, 0.025, 0.3]));
      if (k === 1) { const a = mu - TT.rint(2, 15) / 10 * sd, b = mu + TT.rint(2, 15) / 10 * sd; return H.findMu(Math.round(a), +nd.Phi((Math.round(a) - mu) / sd).toFixed(3), Math.round(b), +(1 - nd.Phi((Math.round(b) - mu) / sd)).toFixed(3)); }
      if (k === 2) { const w = TT.rint(15, 30) * 10, s = TT.rint(15, 30), m = TT.rint(3, 6); return H.total(w, s, m, m * w + TT.rint(-6, 8) * 5); }
      if (k === 3) { const my = TT.rint(10, 25), mx = 2 * my + TT.rint(-4, 4); return H.twice(mx, TT.rint(10, 30) / 10, my, TT.rint(5, 15) / 10); }
      if (k === 4) { const n = TT.pick([16, 25, 36, 40, 50]); return H.mean(mu, sd, n, +(mu + TT.rint(1, 8) / 4 * sd / Math.sqrt(n)).toFixed(1)); }
      const n = TT.pick([30, 40, 50, 60]); return H.pval(mu, sd, n, +(mu + TT.rint(2, 10) / 4 * sd / Math.sqrt(n)).toFixed(1));
    }
    if (TT.rint(0, 1)) { const a = mu - TT.rint(1, 8) * sd / 4, b = mu + TT.rint(1, 8) * sd / 4, P = nd.cdf(b, mu, sd) - nd.cdf(a, mu, sd); return { q: `X ~ ${N(mu, sd)}. Find P(${n4(a)} < X < ${n4(b)}), to 3 s.f.`, ans: P, how: `normalcdf(${n4(a)}, ${n4(b)}, ${mu}, ${sd}) = ${s3(P)}` }; }
    const p = TT.pick([0.1, 0.2, 0.25, 0.75, 0.8, 0.9, 0.95]), a = nd.inv(p, mu, sd); return { q: `X ~ ${N(mu, sd)} and P(X < a) = ${p}. Find a, to 3 s.f.`, ans: a, how: `a = invNorm(${p}, ${mu}, ${sd}) = ${s3(a)}` };
  };
  // The Check button's test: the 3 s.f. value or anything more accurate.
  nd.accept = (ch, text) => { const t = String(text).replace(/[−–]/g, '-').trim(), x = /^-?\d*\.?\d+(e-?\d+)?$/i.test(t) ? +t : NaN, near = y => Math.abs(x - y) <= Math.abs(ch.ans) * 0.002 + 1e-9; return isFinite(x) && (near(+ch.ans.toPrecision(3)) || near(ch.ans)); };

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
        <div class="card"><b>Challenge</b><p id="nd-cq">Press New challenge.</p><label for="nd-ca">Answer</label><input id="nd-ca" inputmode="decimal" autocomplete="off">
          <div class="row"><button class="pri" id="nd-cnew">New challenge</button>${TT.levelSel('nd')}<button id="nd-cchk">Check</button></div><p id="nd-cr" aria-live="polite"></p><p class="note tt-teacher" id="nd-ct"></p></div>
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
      let ch = null;
      $('nd-cnew').onclick = () => { ch = nd.makeQ(TT.level('nd')); $('nd-cq').textContent = ch.q; $('nd-ca').value = ''; $('nd-cr').textContent = ''; $('nd-ct').textContent = 'Teacher: ' + ch.how; };
      $('nd-cchk').onclick = () => {
        if (!ch) return; const ok = nd.accept(ch, $('nd-ca').value);
        $('nd-cr').className = ok ? 'ok' : 'bad'; $('nd-cr').textContent = ok ? 'Correct! ' + ch.how : 'Not yet. Standardise with z = (x − μ)/σ, and check which tail the question wants.';
      };
      ctl(); info();
    }
  };
  // Printable worksheet question: the Challenge question is already plain text; the answer key gets the value plus the teacher's working.
  TT.qmakers.normaldist = {
    make(level) {
      const c = TT.nd.makeQ(level), v = c.ans, r = +v.toPrecision(12);
      const s = /0.1°/.test(c.q) ? v.toFixed(1) + '°' : Number.isInteger(r) ? String(r) : !/s.f./.test(c.q) ? String(+v.toPrecision(6)) : Math.abs(v) < 1e-4 ? v.toExponential(2) : Math.abs(v) >= 1000 ? String(+v.toPrecision(3)) : v.toPrecision(3);
      return { q: c.q, a: s.replace(/-/g, '−') + ' — ' + c.how };
    }
  };
})(globalThis.TT = globalThis.TT || {});
