(TT => {
  // ---- Pure logic (TT.chi), tested by checks/chisquare.js ----
  const lnG = z => {   // ln Γ(z), Lanczos (g = 7, n = 9), z > 0
    const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - lnG(1 - z);
    z -= 1; let x = c[0]; for (let i = 1; i < 9; i++) x += c[i] / (z + i);
    const t = z + 7.5; return 0.5 * Math.log(2 * Math.PI) + (z + 0.5) * Math.log(t) - t + Math.log(x);
  };
  // Regularised lower incomplete gamma P(a, x): series for x < a + 1, continued fraction otherwise.
  const gammaP = (a, x) => {
    if (x <= 0) return 0;
    if (x < a + 1) { let sum = 1 / a, d = sum; for (let n = 1; n < 500; n++) { d *= x / (a + n); sum += d; if (Math.abs(d) < Math.abs(sum) * 1e-16) break; } return sum * Math.exp(-x + a * Math.log(x) - lnG(a)); }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 500; i++) { const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; const del = d * c; h *= del; if (Math.abs(del - 1) < 1e-16) break; }
    return 1 - Math.exp(-x + a * Math.log(x) - lnG(a)) * h;
  };
  const ch = TT.chi = {
    cdf: (x, k) => gammaP(k / 2, x / 2),
    // Critical value: the χ² with P(χ² > value) = p, by bisection.
    crit: (k, p = 0.05) => { let lo = 0, hi = 1000; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (1 - ch.cdf(m, k) > p) lo = m; else hi = m; } return (lo + hi) / 2; },
    // obs: counts, ratio: parts. Returns expected, (O−E)²/E terms, χ², df, critical value, p-value.
    test: (obs, ratio, p = 0.05) => {
      if (obs.length !== ratio.length || obs.length < 2) return { error: 'Need the same number of observed counts as ratio parts (at least 2).' };
      if (!obs.every(o => Number.isInteger(o) && o >= 0 && o <= 1e9)) return { error: 'Observed counts must be whole numbers from 0 to 1 000 000 000.' };
      if (!ratio.every(r => r > 0 && isFinite(r))) return { error: 'Every part of the ratio must be a number above 0.' };
      const N = obs.reduce((a, b) => a + b, 0), R = ratio.reduce((a, b) => a + b, 0);
      if (N === 0) return { error: 'Type in some observed counts.' };
      const E = ratio.map(r => N * r / R), terms = obs.map((o, i) => (o - E[i]) ** 2 / E[i]), chi = terms.reduce((a, b) => a + b, 0), df = obs.length - 1, cv = ch.crit(df, p);
      return { N, E, terms, chi, df, crit: cv, p: 1 - ch.cdf(chi, df), reject: chi > cv, lowE: E.some(e => e < 5) };
    },
    // "9:3:3:1" → [9, 3, 3, 1]; null if not a ratio.
    parse: s => { const a = String(s).split(/\s*[:：,]\s*/).map(Number); return a.length >= 2 && a.every(x => x > 0 && isFinite(x)) ? a : null; },
  };
  const f3 = v => (+v).toFixed(3), f2 = v => (+v).toFixed(2), n4 = v => String(+(+v).toPrecision(4));
  // H2 Biology wording.
  ch.conclude = (r, ratioTxt) => {
    const cmp = r.reject ? 'greater' : 'less';
    return `The calculated χ² value of ${f3(r.chi)} is ${cmp} than the critical value of ${f3(r.crit)} at ${r.df} degree${r.df > 1 ? 's' : ''} of freedom and p = 0.05. ` +
      (r.reject ? `The probability that the difference between the observed and expected results is due to chance is less than 0.05. The difference is significant, so the null hypothesis is rejected: the results do not fit a ${ratioTxt} ratio.`
        : `The probability that the difference between the observed and expected results is due to chance is more than 0.05. The difference is not significant and is due to chance, so the null hypothesis is not rejected: the results fit a ${ratioTxt} ratio.`);
  };
  ch.f3 = f3;

  // ---- Challenge questions: ch.makeQ(level 1–3, rng) → {kind, text, ans, show, tol | choices, work}; ch.ok(q, typed) ----
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1)), pk = (r, a) => a[Math.floor(r() * a.length)];
  // Counts scattered round the expected ones (about ±k standard deviations), every expected count ≥ 5.
  const scatter = (r, ratio, N, k) => { const R = ratio.reduce((a, b) => a + b, 0), o = ratio.map(p => Math.max(0, Math.round(N * p / R + (r() * 2 - 1) * k * Math.sqrt(N * p / R)))); return o; };
  const NOT = 'Not significant: do not reject the null hypothesis', SIG = 'Significant: reject the null hypothesis';
  const chiQ = (r, ratio, N, k, words) => {
    for (;;) { const obs = scatter(r, ratio, N, k), t = ch.test(obs, ratio); if (!t.error && !t.lowE && t.chi > 0.05 && Math.abs(t.chi - t.crit) > 0.1) return { obs, t, words }; }
  };
  const work = (obs, t) => `E = ${t.E.map(f2).join(', ')}. χ² = ${t.terms.map(f3).join(' + ')} = ${f3(t.chi)}; df = ${t.df}, critical value ${f3(t.crit)}.`;
  ch.makeQ = (lv, r = Math.random) => {
    const num = (kind, text, ans, show, tol, w) => ({ kind, text, ans, show, tol, work: w });
    if (lv === 1) {
      const k = pk(r, ['exp', 'df', 'term']);
      if (k === 'exp') { const N = 4 * ri(r, 10, 50); return num(k, `A monohybrid cross gives ${N} offspring. The expected ratio is 3 dominant : 1 recessive. How many offspring are expected to show the recessive phenotype?`, N / 4, String(N / 4), 0, `E = ${N} × 1/4 = ${N / 4}.`); }
      if (k === 'df') { const rt = pk(r, ['3:1', '1:2:1', '9:3:3:1', '9:3:4', '9:7', '12:3:1', '1:1:1:1']), c = rt.split(':').length; return num(k, `A χ² test compares observed results with a ${rt} ratio. How many degrees of freedom are there?`, c - 1, String(c - 1), 0, `df = number of classes − 1 = ${c} − 1 = ${c - 1}.`); }
      const E = ri(r, 10, 60), O = E + pk(r, [-1, 1]) * ri(r, 1, Math.min(12, E - 1)), v = (O - E) ** 2 / E;
      return num(k, `One class has observed O = ${O} and expected E = ${E}. Calculate (O − E)²/E to 2 decimal places.`, v, f2(v), 0.006, `(${O} − ${E})²/${E} = ${(O - E) ** 2}/${E} = ${f3(v)}.`);
    }
    if (lv === 2) {
      const rt = pk(r, ['3:1', '1:1', '1:2:1', '9:3:3:1']), ratio = ch.parse(rt), R = ratio.reduce((a, b) => a + b, 0), N = R * ri(r, Math.ceil(80 / R), Math.floor(400 / R));
      const { obs, t } = chiQ(r, ratio, N, 2.5);
      if (r() < 0.5) return num('chi', `A cross is expected to give a ${rt} ratio. The observed counts are ${obs.join(', ')}. Calculate χ² to 2 decimal places.`, t.chi, f2(t.chi), Math.max(0.02, t.chi * 0.01), work(obs, t));
      return { kind: 'sig', text: `A cross is expected to give a ${rt} ratio. The observed counts are ${obs.join(', ')}. At p = 0.05, what do you conclude?`, choices: [SIG, NOT], ans: t.reject ? SIG : NOT, show: t.reject ? SIG : NOT, work: work(obs, t) + ` χ² ${t.reject ? '>' : '<'} critical value.` };
    }
    const k = pk(r, ['dihybrid', 'reverse', 'which', 'min']);
    if (k === 'dihybrid') {
      const tc = r() < 0.5, rt = tc ? '1:1:1:1' : '9:3:3:1', ratio = ch.parse(rt), N = ri(r, 160, 480), { obs, t } = chiQ(r, ratio, N, 3);
      const what = tc ? `A test cross AaBb × aabb gives ${t.N} offspring in the four phenotype classes ${obs.join(', ')} (AB, Ab, aB, ab). The genes are thought to assort independently.` : `Two heterozygous plants AaBb are crossed. The ${t.N} offspring fall into the phenotype classes AB ${obs[0]}, Ab ${obs[1]}, aB ${obs[2]} and ab ${obs[3]}.`;
      return { kind: k, text: `${what} Calculate χ² for the expected ${rt} ratio to 2 decimal places.`, obs, ratio, ans: t.chi, show: f2(t.chi), tol: Math.max(0.02, t.chi * 0.01), work: work(obs, t) };
    }
    if (k === 'reverse') {
      const N = 4 * ri(r, 30, 100), E2 = N / 4, E1 = N - E2, d = ri(r, 2, Math.min(15, E2 - 5)), chi = +f3(d * d * (1 / E1 + 1 / E2));
      return { kind: k, text: `A monohybrid cross gave ${N} offspring and was tested against a 3:1 ratio. Fewer recessive offspring were seen than expected, and χ² = ${f3(chi)}. How many offspring showed the recessive phenotype?`, N, chi, ans: E2 - d, show: String(E2 - d), tol: 0,
        work: `E = ${E1} and ${E2}. Both classes are off by the same amount d, so χ² = d²(1/${E1} + 1/${E2}). d² = ${f3(chi)} ÷ ${(1 / E1 + 1 / E2).toFixed(5)} = ${(chi / (1 / E1 + 1 / E2)).toFixed(1)}, d = ${d}. Recessive = ${E2} − ${d} = ${E2 - d}.` };
    }
    if (k === 'which') {
      const opts = ['9:3:4', '12:3:1', '9:6:1', '1:2:1'], rt = pk(r, opts);
      let obs, N;
      for (let i = 0; i < 200 && !obs; i++) {
        N = ri(r, 150, 320); const o = scatter(r, ch.parse(rt), N, 1.5), fit = opts.filter(x => { const t = ch.test(o, ch.parse(x)); return !t.error && !t.reject && Math.abs(t.chi - t.crit) > 0.1; });
        if (fit.length === 1 && fit[0] === rt && opts.every(x => Math.abs(ch.test(o, ch.parse(x)).chi - 5.991) > 0.1)) obs = o;
      }
      if (!obs) { obs = ch.parse(rt).map(p => 20 * p); N = obs.reduce((a, b) => a + b, 0); } // shortcut: exact counts if the random draws never single out one ratio
      N = obs.reduce((a, b) => a + b, 0); const t = ch.test(obs, ch.parse(rt));
      return { kind: k, text: `A cross gives ${N} offspring in three phenotype classes, in the order ${obs.join(', ')}. Which ratio do the results fit at p = 0.05? (Only one does.)`, obs, choices: opts, ans: rt, show: rt, work: `Against ${rt}: ${work(obs, t)} χ² < critical value, so the fit is good. The other ratios give χ² above ${f3(t.crit)}.` };
    }
    const crit = ch.crit(1);
    let N, d;
    do { N = 2 * ri(r, 20, 150); d = Math.floor(Math.sqrt(crit * N / 4)) + 1; } while (Math.abs(4 * (d - 1) ** 2 / N - crit) < 0.01 || Math.abs(4 * d * d / N - crit) < 0.01);
    return { kind: k, text: `A test cross is expected to give a 1:1 ratio of dominant to recessive phenotypes, with ${N} offspring in total. More dominant than recessive offspring were seen. What is the smallest number of dominant-phenotype offspring that would make the difference significant at p = 0.05?`, N, ans: N / 2 + d, show: String(N / 2 + d), tol: 0,
      work: `E = ${N / 2} each. If the dominant class is ${N / 2} + d, the other is ${N / 2} − d, so χ² = 2d²/${N / 2} = 4d²/${N}. Need 4d²/${N} > 3.841, so d² > ${(crit * N / 4).toFixed(2)}, d = ${d}: ${N / 2 + d} dominant offspring (χ² = ${f3(4 * d * d / N)}).` };
  };
  ch.ok = (q, raw) => {
    if (q.choices) return raw === q.ans;
    const n = Number(String(raw).trim().replace(/[−–]/g, '-').replace(/[\s,]/g, ''));
    return String(raw).trim() !== '' && isFinite(n) && Math.abs(n - q.ans) <= q.tol + 1e-9;
  };

  // [ratio, class names, sample observed counts (typical)]
  const PRE = {
    '3:1': [['Dominant phenotype', 'Recessive phenotype'], [705, 224]],
    '1:1': [['Dominant phenotype', 'Recessive phenotype'], [52, 48]],
    '1:2:1': [['Homozygous dominant phenotype', 'Heterozygous phenotype', 'Homozygous recessive phenotype'], [27, 58, 21]],
    '9:3:3:1': [['Dominant A, dominant B', 'Dominant A, recessive b', 'Recessive a, dominant B', 'Recessive a, recessive b'], [315, 108, 101, 32]],
    '1:1:1:1': [['Dominant A, dominant B', 'Dominant A, recessive b', 'Recessive a, dominant B', 'Recessive a, recessive b'], [55, 49, 51, 45]],
    '9:3:4': [['Class 1 (9)', 'Class 2 (3)', 'Class 3 (4)'], [90, 34, 36]],
    '9:7': [['Class 1 (9)', 'Class 2 (7)'], [85, 75]],
    '12:3:1': [['Class 1 (12)', 'Class 2 (3)', 'Class 3 (1)'], [120, 28, 12]],
  };

  TT.tools.chisquare = {
    name: 'Chi-squared test', subject: 'Biology', level: 'JC1–2',
    blurb: 'Test a genetic cross against 3:1, 1:1, 9:3:3:1, 9:3:4, 9:7, 12:3:1 or your own ratio: expected counts, a (O − E)²/E table with working, degrees of freedom, the critical value at p = 0.05 and the conclusion in exam wording.',
    mount(el) {
      const s = { key: '9:3:3:1', ratio: [9, 3, 3, 1], names: PRE['9:3:3:1'][0], obs: PRE['9:3:3:1'][1].map(String), custom: '1:2:1' };
      el.innerHTML = `<style>.cq-in{width:100%;font-size:20px;min-height:44px;max-width:7em}.cq-t td,.cq-t th{text-align:right}.cq-t td:first-child,.cq-t th:first-child{text-align:left}
</style>
      <div class="chips" role="group" aria-label="Expected ratio">${Object.keys(PRE).map(k => `<button class="chip" data-r="${k}">${k}</button>`).join('')}<button class="chip" data-r="custom">Custom</button></div>
      <div id="cq-cus" style="margin:8px 0"></div>
      <div class="split" style="margin-top:8px"><div>
        <p class="note"><b>Null hypothesis:</b> there is no significant difference between the observed and expected numbers; any difference is due to chance.</p>
        <div class="scroll"><table class="cq-t" id="cq-t"></table></div>
        <p class="big" id="cq-big" aria-live="polite"></p>
        <p id="cq-con" class="card" aria-live="polite"></p>
      </div><div class="panel"><ol class="steps" id="cq-w"></ol></div></div>
      <div class="card" style="margin-top:12px"><b>Challenge</b><p id="cq-q">Press New challenge.</p><div class="seg" id="cq-ch" role="group" aria-label="Answer choices"></div>
        <div class="row"><label for="cq-a" style="margin:0" id="cq-al">Answer</label><input id="cq-a" class="cq-in" inputmode="decimal" autocomplete="off"><button id="cq-chk">Check</button><button class="pri" id="cq-new">New challenge</button>${TT.levelSel('cq')}</div>
        <p id="cq-r" aria-live="polite"></p></div>`;
      const $ = id => el.querySelector('#' + id);
      let q = null, pick = null;
      $('cq-new').onclick = () => {
        q = ch.makeQ(TT.level('cq')); pick = null;
        $('cq-q').textContent = q.text; $('cq-a').value = ''; $('cq-r').textContent = '';
        ['cq-a', 'cq-al'].forEach(k => $(k).hidden = !!q.choices);
        $('cq-ch').innerHTML = (q.choices || []).map((c, i) => `<button aria-pressed="false" data-c="${i}">${TT.esc(c)}</button>`).join('');
        $('cq-ch').querySelectorAll('button').forEach(b => b.onclick = () => { pick = q.choices[+b.dataset.c]; $('cq-ch').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
      };
      const check = () => {
        if (!q) return;
        const raw = q.choices ? pick : $('cq-a').value;
        if (raw == null || String(raw).trim() === '') { $('cq-r').textContent = q.choices ? 'Pick an answer first.' : 'Type an answer first.'; $('cq-r').className = ''; return; }
        const ok = ch.ok(q, raw);
        $('cq-r').textContent = (ok ? 'Correct! ' : `Not yet. The answer is ${q.show}. `) + q.work; $('cq-r').className = ok ? 'ok' : 'bad';
      };
      $('cq-chk').onclick = check; $('cq-a').onkeydown = e => { if (e.key === 'Enter') check(); };
      const table = () => {
        $('cq-t').innerHTML = `<tr><th>Class</th><th>Observed O</th><th>Expected E</th><th>O − E</th><th>(O − E)²/E</th></tr>` +
          s.names.map((n, i) => `<tr><td>${TT.esc(n)}</td><td><input class="cq-in" id="cq-o${i}" inputmode="numeric" aria-label="Observed for ${TT.esc(n)}" value="${TT.esc(s.obs[i] ?? '')}"></td><td id="cq-e${i}"></td><td id="cq-d${i}"></td><td id="cq-x${i}"></td></tr>`).join('') +
          `<tr><th>Total</th><th id="cq-N"></th><th id="cq-NE"></th><th></th><th id="cq-chi"></th></tr>`;
        s.names.forEach((_, i) => $('cq-o' + i).oninput = e => { s.obs[i] = e.target.value; calc(); });
      };
      const calc = () => {
        const obs = s.obs.map(v => String(v).trim() === '' ? NaN : Number(v)), r = ch.test(obs, s.ratio), rt = s.ratio.join(':');
        s.names.forEach((_, i) => ['e', 'd', 'x'].forEach(k => $(`cq-${k}${i}`).textContent = r.error ? '' : k === 'e' ? f2(r.E[i]) : k === 'd' ? f2(obs[i] - r.E[i]).replace('-', '−') : f3(r.terms[i])));
        if (r.error) { ['cq-N', 'cq-NE', 'cq-chi'].forEach(k => $(k).textContent = ''); $('cq-big').textContent = ''; $('cq-con').innerHTML = `<span class="bad">${TT.esc(r.error)}</span>`; $('cq-w').innerHTML = ''; return; }
        $('cq-N').textContent = r.N; $('cq-NE').textContent = f2(r.E.reduce((a, b) => a + b, 0)); $('cq-chi').textContent = 'χ² = ' + f3(r.chi);
        $('cq-big').innerHTML = `χ² = ${f3(r.chi)} ${r.reject ? '>' : '<'} ${f3(r.crit)}: <span class="${r.reject ? 'bad' : 'ok'}">${r.reject ? 'significant' : 'not significant'}</span>`;
        $('cq-con').innerHTML = TT.esc(ch.conclude(r, rt)) + (r.lowE ? '<br><b class="bad">Careful:</b> an expected count is below 5, so the χ² test is not reliable here. Collect more data or combine classes.' : '');
        const R = s.ratio.reduce((a, b) => a + b, 0);
        $('cq-w').innerHTML = [
          ['Total observed', `N = ${obs.join(' + ')} = ${r.N}`],
          [`Expected = N × (part ÷ ${n4(R)})`, s.ratio.map((p, i) => `E${i + 1} = ${r.N} × ${n4(p)}/${n4(R)} = ${f2(r.E[i])}`).join('\n')],
          ['χ² = Σ (O − E)²/E', r.terms.map((t, i) => `(${obs[i]} − ${f2(r.E[i])})²/${f2(r.E[i])} = ${f3(t)}`).join('\n') + `\nχ² = ${r.terms.map(f3).join(' + ')} = ${f3(r.chi)}`],
          ['Degrees of freedom = number of classes − 1', `df = ${s.ratio.length} − 1 = ${r.df}`],
          ['Critical value at p = 0.05 (from the χ² distribution)', `χ²(crit) = ${f3(r.crit)};  this χ² has p = ${r.p < 0.001 ? '< 0.001' : f3(r.p)}`],
        ].map(([a, b]) => `<li>${TT.esc(a)}<code style="white-space:pre-line">${TT.esc(b)}</code></li>`).join('');
      };
      const setRatio = k => {
        s.key = k;
        if (k === 'custom') { const r = ch.parse(s.custom); s.ratio = r || [1, 1]; s.names = s.ratio.map((p, i) => `Class ${i + 1} (${p})`); s.obs = s.ratio.map(() => ''); }
        else { s.ratio = ch.parse(k); s.names = PRE[k][0]; s.obs = PRE[k][1].map(String); }
        el.querySelectorAll('[data-r]').forEach(b => b.setAttribute('aria-pressed', b.dataset.r === k));
        $('cq-cus').innerHTML = k === 'custom' ? `<label for="cq-c" style="font-weight:700">Your ratio (e.g. 1:2:1 or 15:1)</label> <input id="cq-c" class="cq-in" style="max-width:12em" value="${TT.esc(s.custom)}"> <span id="cq-cm" class="bad"></span>` : '';
        if (k === 'custom') $('cq-c').oninput = e => { s.custom = e.target.value; const r = ch.parse(s.custom); $('cq-cm').textContent = r ? '' : 'Type parts separated by colons, e.g. 1:2:1'; if (r && r.length <= 12) { const old = s.obs; s.ratio = r; s.names = r.map((p, i) => `Class ${i + 1} (${p})`); s.obs = r.map((_, i) => old[i] ?? ''); table(); calc(); } };
        table(); calc();
      };
      el.querySelectorAll('[data-r]').forEach(b => b.onclick = () => setRatio(b.dataset.r));
      setRatio('9:3:3:1');
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.chisquare = { make: lv => { const key = (a, w) => String(typeof a === 'number' && !Number.isInteger(a) ? +a.toPrecision(6) : a) + (w && w.length <= 200 ? ' — ' + w : ''); const Q = TT.chi.makeQ(lv); return Q.choices ? { q: Q.text, a: String(Q.show ?? Q.ans), choices: Q.choices.map(String) } : { q: Q.text, a: key(Q.show ?? Q.ans, Q.work) }; } };
})(globalThis.TT = globalThis.TT || {});
