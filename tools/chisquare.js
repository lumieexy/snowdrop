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
      </div><div class="panel"><ol class="steps" id="cq-w"></ol></div></div>`;
      const $ = id => el.querySelector('#' + id);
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
})(globalThis.TT = globalThis.TT || {});
