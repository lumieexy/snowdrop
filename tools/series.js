(TT => {
  // ---- Pure logic: APs, GPs and recurrences ----
  const ser = TT.ser = {
    apTerm: (a, d, n) => a + (n - 1) * d,
    apSum: (a, d, n) => n / 2 * (2 * a + (n - 1) * d),
    gpTerm: (a, r, n) => a * Math.pow(r, n - 1),
    gpSum: (a, r, n) => r === 1 ? n * a : a * (1 - Math.pow(r, n)) / (1 - r),
    // Sum to infinity exists only when |r| < 1.
    sumInf: (a, r) => Math.abs(r) < 1 ? a / (1 - r) : null,
    sigma: (f, lo, hi) => { let t = 0; for (let k = lo; k <= hi; k++) t += f(k); return t; },
    // Smallest n with S_n > target for a GP converging up to S∞ (a > 0, 0 < r < 1); null if never.
    gpNFor: (a, r, target) => { for (let n = 1; n <= 10000; n++) if (ser.gpSum(a, r, n) > target) return n; return null; },
    iterate: (f, u1, n) => { const u = [u1]; while (u.length < n) { const x = f(u[u.length - 1]); if (!isFinite(x)) break; u.push(x); } return u; },
    // Recurrences u(n+1) = f(u(n)) to choose from; L is the limit (a fixed point L = f(L)) when it converges.
    REC: [
      { t: 'uₙ/2 + 3', f: u => u / 2 + 3, L: 6, why: 'L = L/2 + 3 ⇒ L = 6' },
      { t: '√(uₙ + 6)', f: u => Math.sqrt(u + 6), L: 3, why: 'L = √(L + 6) ⇒ L² − L − 6 = 0 ⇒ L = 3 (L ≥ 0)' },
      { t: '2 + 1/uₙ', f: u => 2 + 1 / u, L: 1 + Math.SQRT2, why: 'L = 2 + 1/L ⇒ L² − 2L − 1 = 0 ⇒ L = 1 + √2' },
      { t: 'cos uₙ', f: Math.cos, L: 0.7390851332151607, why: 'L = cos L, solved numerically: L ≈ 0.739' },
      { t: '2uₙ − 1', f: u => 2 * u - 1, L: 1, why: 'L = 2L − 1 ⇒ L = 1, but terms move away from 1 unless u₁ = 1 (unstable)' },
    ],
  };
  const fmt = v => { if (!isFinite(v)) return '—'; const x = +(+v).toFixed(4); return (x < 0 ? '−' : '') + Math.abs(x); };

  TT.tools.series = {
    name: 'Sequences and series', subject: 'Maths', level: 'JC1–2',
    blurb: 'Arithmetic and geometric progressions with uₙ, Sₙ, sigma notation and the sum to infinity, a chart of terms and partial sums, and cobweb diagrams for recurrences.',
    mount(el) {
      const s = { mode: 'ap', a: 3, d: 2, r: 0.5, n: 8, rec: 0, u1: 0.5 };
      el.innerHTML = `<style>
        .sr-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink);aspect-ratio:4/3}
        .sr-svg .ax{stroke:currentColor;stroke-width:1.5;opacity:.6}.sr-svg .gd{stroke:currentColor;opacity:.08}
        .sr-key{display:flex;gap:14px;flex-wrap:wrap;font-weight:700;font-size:14px}.sr-key i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:4px;vertical-align:-1px}
        .sr-big{font-size:20px;margin:6px 0}
      </style>
      <div class="split"><div><svg id="sr-s" class="sr-svg" viewBox="0 0 400 300" role="img" aria-label="Chart"></svg><div class="sr-key" id="sr-k"></div></div>
      <div class="panel">
        <div class="seg" role="group" aria-label="Kind of sequence">${[['ap', 'Arithmetic (AP)'], ['gp', 'Geometric (GP)'], ['rec', 'Recurrence']].map(([k, t]) => `<button data-m="${k}">${t}</button>`).join('')}</div>
        <div id="sr-ctl"></div>
        <ol class="steps" id="sr-w" aria-live="polite"></ol>
        <div class="card"><b>Try a question</b><p id="sr-q">Press New question.</p><label for="sr-a">Answer</label><input id="sr-a" inputmode="decimal" autocomplete="off">
          <div class="row"><button class="pri" id="sr-new">New question</button><button id="sr-chk">Check</button></div><p id="sr-r" aria-live="polite"></p><p class="note tt-teacher" id="sr-t"></p></div>
      </div></div>`;
      const $ = id => el.querySelector('#' + id), svg = $('sr-s');
      const ctl = () => {
        const sl = (k, l, mn, mx, st) => `<label for="sr-${k}">${l} = <b id="sr-${k}v">${fmt(s[k])}</b></label><input type="range" id="sr-${k}" min="${mn}" max="${mx}" step="${st}" value="${s[k]}">`;
        $('sr-ctl').innerHTML = s.mode === 'ap' ? sl('a', 'First term a', -10, 10, 0.5) + sl('d', 'Common difference d', -5, 5, 0.5) + sl('n', 'Number of terms n', 1, 30, 1)
          : s.mode === 'gp' ? sl('a', 'First term a', -10, 10, 0.5) + sl('r', 'Common ratio r', -1.5, 1.5, 0.05) + sl('n', 'Number of terms n', 1, 30, 1)
          : `<div class="row chips">${ser.REC.map((q, i) => `<button class="chip" data-i="${i}" aria-pressed="${i === s.rec}">uₙ₊₁ = ${q.t}</button>`).join('')}</div>` + sl('u1', 'First term u₁', -1, 6, 0.1) + sl('n', 'Number of terms', 2, 20, 1);
        ['a', 'd', 'r', 'n', 'u1'].forEach(k => { const i = $('sr-' + k); if (i) i.oninput = e => { s[k] = +e.target.value; $('sr-' + k + 'v').textContent = fmt(s[k]); draw(); }; });
        el.querySelectorAll('#sr-ctl .chip').forEach(b => b.onclick = () => { s.rec = +b.dataset.i; ctl(); draw(); });
      };
      const draw = () => {
        el.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === s.mode));
        const { a, d, r, n } = s, st = [];
        let g = '';
        if (s.mode !== 'rec') {
          const ap = s.mode === 'ap', u = k => ap ? ser.apTerm(a, d, k) : ser.gpTerm(a, r, k), S = k => ap ? ser.apSum(a, d, k) : ser.gpSum(a, r, k);
          const inf = ap ? null : ser.sumInf(a, r), us = [], Ss = [];
          for (let k = 1; k <= n; k++) { us.push(u(k)); Ss.push(S(k)); }
          let lo = Math.min(0, ...us, ...Ss), hi = Math.max(0, ...us, ...Ss); if (inf != null) { lo = Math.min(lo, inf); hi = Math.max(hi, inf); } if (hi - lo < 1e-9) hi = lo + 1;
          const pad = (hi - lo) * .08; lo -= pad; hi += pad;
          const Y = y => 280 - (y - lo) / (hi - lo) * 260, bw = 360 / n, X = k => 30 + (k - .5) * bw;
          const step = (() => { const raw = (hi - lo) / 6, p = Math.pow(10, Math.floor(Math.log10(raw))); return [1, 2, 5, 10].map(m => m * p).find(m => m >= raw); })();
          for (let v = Math.ceil(lo / step) * step; v <= hi; v += step) g += `<line class="gd" x1="30" x2="392" y1="${Y(v)}" y2="${Y(v)}"/><text class="lbl" x="16" y="${Y(v) + 4}" style="font-size:10px">${fmt(v)}</text>`;
          us.forEach((v, i) => g += `<rect x="${X(i + 1) - bw * .35}" width="${bw * .7}" y="${Math.min(Y(v), Y(0))}" height="${Math.abs(Y(v) - Y(0))}" rx="2" style="fill:var(--blue);opacity:.75"/>` + (n <= 15 ? `<text class="lbl" x="${X(i + 1)}" y="296" style="font-size:10px">${i + 1}</text>` : ''));
          g += `<path d="M${Ss.map((v, i) => X(i + 1) + ' ' + Y(v)).join('L')}" style="fill:none;stroke:var(--red);stroke-width:2.5"/>` + Ss.map((v, i) => `<circle cx="${X(i + 1)}" cy="${Y(v)}" r="3.5" style="fill:var(--red)"/>`).join('');
          if (inf != null) g += `<line x1="30" x2="392" y1="${Y(inf)}" y2="${Y(inf)}" style="stroke:var(--ok);stroke-width:2;stroke-dasharray:7 5"/><text class="lbl" x="360" y="${Y(inf) - 6}" style="fill:var(--ok)">S∞</text>`;
          g += `<line class="ax" x1="30" x2="392" y1="${Y(0)}" y2="${Y(0)}"/><line class="ax" x1="30" x2="30" y1="10" y2="290"/>`;
          $('sr-k').innerHTML = `<span><i style="background:var(--blue)"></i>term uₖ</span><span><i style="background:var(--red)"></i>partial sum Sₖ</span>` + (inf != null ? `<span><i style="background:var(--ok)"></i>sum to infinity</span>` : '');
          if (ap) {
            st.push(['Each term adds d', `${us.slice(0, 5).map(fmt).join(', ')}${n > 5 ? ', …' : ''}`]);
            st.push(['nth term', `uₙ = a + (n − 1)d = ${fmt(a)} + (${n} − 1)(${fmt(d)}) = ${fmt(u(n))}`]);
            st.push(['Sigma notation', `Sₙ = Σ (k = 1 to ${n}) of [${fmt(a)} + (k − 1)(${fmt(d)})]`]);
            st.push(['Sum of n terms', `Sₙ = n/2 [2a + (n − 1)d] = ${n}/2 [2(${fmt(a)}) + ${n - 1}(${fmt(d)})] = ${fmt(S(n))}`]);
            st.push(['Same as n/2 (first + last)', `${n}/2 (${fmt(a)} + ${fmt(u(n))}) = ${fmt(S(n))}`]);
            st.push(['An AP never has a sum to infinity (unless every term is 0)', '']);
          } else {
            st.push(['Each term multiplies by r', `${us.slice(0, 5).map(fmt).join(', ')}${n > 5 ? ', …' : ''}`]);
            st.push(['nth term', `uₙ = arⁿ⁻¹ = ${fmt(a)} × (${fmt(r)})^${n - 1} = ${fmt(u(n))}`]);
            st.push(['Sigma notation', `Sₙ = Σ (k = 1 to ${n}) of ${fmt(a)}(${fmt(r)})^(k − 1)`]);
            st.push(r === 1 ? ['r = 1: every term is a', `Sₙ = na = ${n} × ${fmt(a)} = ${fmt(S(n))}`] : ['Sum of n terms', `Sₙ = a(1 − rⁿ)/(1 − r) = ${fmt(a)}(1 − (${fmt(r)})^${n}) / (1 − ${fmt(r)}) = ${fmt(S(n))}`]);
            st.push(inf != null ? [`|r| = ${fmt(Math.abs(r))} < 1, so rⁿ → 0 and the series converges`, `S∞ = a/(1 − r) = ${fmt(a)} / (1 − ${fmt(r)}) = ${fmt(inf)}`]
              : [`|r| = ${fmt(Math.abs(r))} ≥ 1, so the terms do not shrink to 0: no sum to infinity (the series diverges)`, '']);
            if (inf != null && a !== 0) st.push(['How close after n terms', `S∞ − Sₙ = ${fmt(inf - S(n))}`]);
          }
        } else {
          const q = ser.REC[s.rec], us = ser.iterate(q.f, s.u1, n);
          // Cobweb: y = f(x), y = x, then up to the curve and across to the line.
          let lo = Math.min(0, ...us, q.L), hi = Math.max(...us, q.L, 1); const pad = (hi - lo) * .15 + .2; lo -= pad; hi += pad;
          const X = x => 20 + (x - lo) / (hi - lo) * 370, Y = y => 290 - (y - lo) / (hi - lo) * 280;
          let c = '', up = false; for (let i = 0; i <= 200; i++) { const x = lo + (hi - lo) * i / 200, y = q.f(x); if (!isFinite(y) || Math.abs(y - (lo + hi) / 2) > 1.5 * (hi - lo)) { up = false; continue; } c += (up ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(y).toFixed(1); up = true; }
          g += `<line class="ax" x1="20" x2="390" y1="${Y(0)}" y2="${Y(0)}"/><line class="ax" x1="${X(0)}" x2="${X(0)}" y1="10" y2="290"/>`;
          g += `<line x1="${X(lo)}" y1="${Y(lo)}" x2="${X(hi)}" y2="${Y(hi)}" style="stroke:var(--ok);stroke-width:2"/><path d="${c}"style="fill:none;stroke:var(--blue);stroke-width:3"/>`;
          let w = `M${X(us[0])} ${Y(0)}`; for (let i = 0; i + 1 < us.length; i++) w += `L${X(us[i])} ${Y(us[i + 1])}L${X(us[i + 1])} ${Y(us[i + 1])}`;
          g += `<path d="${w}" style="fill:none;stroke:var(--red);stroke-width:2"/><circle cx="${X(us[0])}" cy="${Y(0)}" r="5" style="fill:var(--sun);stroke:#14161f"/><text class="lbl" x="${X(us[0])}" y="${Y(0) + 18}">u₁</text>`;
          $('sr-k').innerHTML = `<span><i style="background:var(--blue)"></i>y = f(x)</span><span><i style="background:var(--ok)"></i>y = x</span><span><i style="background:var(--red)"></i>cobweb</span>`;
          st.push(['Terms', us.map((v, i) => `u${i + 1} = ${fmt(v)}`).join(',  ')]);
          st.push(['Cobweb: go up (or down) to the curve to get the next term, then across to y = x to use it as the new input', '']);
          st.push(['If uₙ → L then uₙ₊₁ → L too, so L = f(L)', q.why]);
          const last = us[us.length - 1];
          st.push([Math.abs(last - q.L) < 1e-3 ? 'The terms converge to L' : 'The terms have not settled on L (yet)', `u${us.length} = ${fmt(last)}, L = ${fmt(q.L)}`]);
        }
        svg.innerHTML = g;
        $('sr-w').innerHTML = st.map(([w, m]) => `<li>${TT.esc(w)}${m ? `<code>${TT.esc(m)}</code>` : ''}</li>`).join('');
      };
      el.querySelectorAll('.seg button').forEach(b => b.onclick = () => { s.mode = b.dataset.m; if (s.mode === 'rec') s.n = Math.min(s.n, 20); ctl(); draw(); });
      let ch = null;
      $('sr-new').onclick = () => {
        const k = TT.rint(0, 3), a = TT.rint(2, 12), d = TT.pick([-3, -2, 2, 3, 4, 5]), n = TT.rint(8, 20), R = TT.pick([[1, 2], [1, 3], [2, 3], [-1, 2], [3, 4]]), r = R[0] / R[1];
        if (k === 0) ch = { q: `An AP has first term ${a} and common difference ${d}. Find the sum of the first ${n} terms.`, ans: ser.apSum(a, d, n), how: `Sₙ = ${n}/2 [2(${a}) + ${n - 1}(${d})] = ${ser.apSum(a, d, n)}` };
        else if (k === 1) ch = { q: `An AP has first term ${a} and common difference ${d}. Find the ${n}th term.`, ans: ser.apTerm(a, d, n), how: `u${n} = ${a} + ${n - 1}(${d}) = ${ser.apTerm(a, d, n)}` };
        else if (k === 2) ch = { q: `A GP has first term ${a * R[1]} and common ratio ${R[0]}/${R[1]}. Find the sum to infinity.`, ans: ser.sumInf(a * R[1], r), how: `|r| < 1, S∞ = ${a * R[1]} / (1 − ${R[0]}/${R[1]}) = ${fmt(ser.sumInf(a * R[1], r))}` };
        else { const b = TT.rint(2, 4), m = TT.rint(4, 8); ch = { q: `Evaluate Σ (k = 1 to ${m}) of ${b}ᵏ.`, ans: ser.sigma(j => Math.pow(b, j), 1, m), how: `GP with a = ${b}, r = ${b}, ${m} terms: ${b}(${b}^${m} − 1)/(${b} − 1) = ${ser.gpSum(b, b, m)}` }; }
        $('sr-q').textContent = ch.q; $('sr-r').textContent = ''; $('sr-a').value = ''; $('sr-t').textContent = 'Teacher: ' + ch.how;
      };
      $('sr-chk').onclick = () => {
        if (!ch) return; const t = $('sr-a').value.replace(/[−–]/g, '-').trim(), m = t.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)$/), x = m ? m[1] / m[2] : parseFloat(t);
        const ok = isFinite(x) && Math.abs(x - ch.ans) <= Math.max(1e-6, Math.abs(ch.ans) * 5e-4);
        $('sr-r').className = ok ? 'ok' : 'bad'; $('sr-r').textContent = ok ? 'Correct! ' + ch.how : 'Not yet. Pick the right formula: uₙ or Sₙ, AP or GP, and check |r| < 1 for S∞.';
      };
      ctl(); draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
