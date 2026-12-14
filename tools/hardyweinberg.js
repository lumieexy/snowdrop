(TT => {
  // ---- Pure logic (TT.hw), tested by checks/hardyweinberg.js ----
  const hw = TT.hw = {
    // From genotype counts: p = (2AA + Aa) / 2N.
    fromGenotypes: (AA, Aa, aa) => {
      const N = AA + Aa + aa; if (!(N > 0)) return null;
      const p = (2 * AA + Aa) / (2 * N), q = 1 - p;
      return { N, p, q, obs: [AA / N, Aa / N, aa / N], exp: [p * p, 2 * p * q, q * q] };
    },
    // From phenotype counts with complete dominance: the recessive phenotype is aa, so q² = aa/N.
    fromPhenotypes: (dom, rec) => {
      const N = dom + rec; if (!(N > 0)) return null;
      const q = Math.sqrt(rec / N), p = 1 - q;
      return { N, p, q, exp: [p * p, 2 * p * q, q * q] };
    },
    // One generation of selection: w = [wAA, wAa, waa] relative fitness. Returns p after selection.
    select: (p, w) => { const q = 1 - p, wb = p * p * w[0] + 2 * p * q * w[1] + q * q * w[2]; return wb > 0 ? (p * p * w[0] + p * q * w[1]) / wb : p; },
    // Seeded PRNG (mulberry32), so a run can be repeated exactly.
    rng: seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
    // Number of A alleles among n drawn with chance p each. Exact for n ≤ 400; normal approximation above.
    binom: (n, p, r) => {
      if (p <= 0) return 0; if (p >= 1) return n;
      if (n <= 400) { let k = 0; for (let i = 0; i < n; i++) if (r() < p) k++; return k; }
      const z = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());   // shortcut: normal approx for big n; fine for teaching graphs
      return Math.min(n, Math.max(0, Math.round(n * p + z * Math.sqrt(n * p * (1 - p)))));
    },
    // Each generation: selection, then 2N alleles sampled (drift). runs = 0 gives only the deterministic line (no drift).
    simulate: ({ N, p0, w, gens, runs, seed }) => {
      const det = [p0]; for (let g = 0; g < gens; g++) det.push(hw.select(det[g], w));
      const r = hw.rng(seed), lines = [];
      for (let j = 0; j < runs; j++) { const L = [p0]; for (let g = 0; g < gens; g++) L.push(hw.binom(2 * N, hw.select(L[g], w), r) / (2 * N)); lines.push(L); }
      return { det, lines };
    },
  };
  const f4 = v => (+v).toFixed(4), pc = v => (+(v * 100).toFixed(1)) + '%';

  // ---- Challenge questions: hw.makeQ(level 1–3, rng) → {kind, text, ans, show, tol, work}; hw.ok(q, typed) ----
  const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1)), pk = (r, a) => a[Math.floor(r() * a.length)];
  const d = (v, n) => String(+(+v).toFixed(n)), sf = (v, n) => String(+(+v).toPrecision(n)), sfz = (v, n) => (+v).toPrecision(n);   // sfz keeps trailing zeros: 2.0 is 2 s.f.
  hw.makeQ = (lv, r = Math.random) => {
    const Q = (kind, text, ans, show, tol, work, x = {}) => ({ kind, text, ans, show, tol, work, ...x });
    if (lv === 1) {
      const q = ri(r, 1, 9) / 10, p = 1 - q, k = pk(r, ['p', 'q2', 'p2', '2pq']);
      if (k === 'p') return Q(k, `In a population the frequency of allele a is q = ${q}. What is the frequency of allele A, p?`, p, d(p, 2), 0.001, `p + q = 1, so p = 1 − ${q} = ${d(p, 2)}.`);
      const [nm, v, f] = { q2: ['homozygous recessive (aa)', q * q, 'q²'], p2: ['homozygous dominant (AA)', p * p, 'p²'], '2pq': ['heterozygous (Aa)', 2 * p * q, '2pq'] }[k];
      return Q(k, `In a population in Hardy–Weinberg equilibrium, p = ${d(p, 2)} and q = ${q}. What is the frequency of ${nm} individuals?`, v, d(v, 2), 0.001, `${nm.split(' (')[0]} = ${f} = ${f === 'q²' ? `${q}²` : f === 'p²' ? `${d(p, 2)}²` : `2 × ${d(p, 2)} × ${q}`} = ${d(v, 2)}.`);
    }
    if (lv === 2) {
      if (r() < 0.6) {
        const m = ri(r, 1, 5), k = ri(r, 2, 12), N = 400 * m, rec = k * k * m, q = k / 20, p = 1 - q, ask = pk(r, ['p', '2pq']);
        const steps = `q² = ${rec}/${N} = ${d(q * q, 4)}, q = ${d(q, 2)}, p = 1 − ${d(q, 2)} = ${d(p, 2)}`;
        return ask === 'p' ? Q('phen-p', `In a population of ${N}, ${rec} show the recessive phenotype (aa). Assuming Hardy–Weinberg equilibrium, calculate the frequency of the dominant allele, p.`, p, d(p, 2), 0.002, steps + '.')
          : Q('phen-2pq', `In a population of ${N}, ${rec} show the recessive phenotype (aa). Assuming Hardy–Weinberg equilibrium, calculate the frequency of heterozygous carriers (Aa) to 3 decimal places.`, 2 * p * q, d(2 * p * q, 3), 0.002, `${steps}; 2pq = 2 × ${d(p, 2)} × ${d(q, 2)} = ${d(2 * p * q, 4)}.`);
      }
      const AA = ri(r, 10, 300), Aa = ri(r, 10, 300), aa = ri(r, 10, 300), g = hw.fromGenotypes(AA, Aa, aa);
      return Q('gen-p', `A population has ${AA} AA, ${Aa} Aa and ${aa} aa individuals. Calculate the frequency of allele A, p, to 3 decimal places.`, g.p, d(g.p, 3), 0.0015, `p = (2 × ${AA} + ${Aa}) / (2 × ${g.N}) = ${2 * AA + Aa}/${2 * g.N} = ${d(g.p, 4)}.`);
    }
    const k = pk(r, ['carrier%', 'carrierOfDom', 'child', 'expHet']);
    if (k === 'expHet') {
      const AA = ri(r, 20, 400), Aa = ri(r, 20, 400), aa = ri(r, 20, 400), g = hw.fromGenotypes(AA, Aa, aa), e = 2 * g.p * g.q * g.N;
      return Q(k, `A survey finds ${AA} AA, ${Aa} Aa and ${aa} aa individuals. If this population were in Hardy–Weinberg equilibrium, how many heterozygotes would be expected? Give a whole number.`, e, String(Math.round(e)), 0.5,
        `N = ${g.N}; p = (2 × ${AA} + ${Aa}) / ${2 * g.N} = ${d(g.p, 4)}, q = ${d(g.q, 4)}; expected Aa = 2pq × N = ${d(2 * g.p * g.q, 4)} × ${g.N} = ${d(e, 1)}, about ${Math.round(e)} (observed ${Aa}).`, { AA, Aa, aa });
    }
    const n = pk(r, [20, 25, 40, 50, 60, 70, 80, 100]), X = n * n, q = 1 / n, p = 1 - q;
    const intro = `A recessive genetic disease affects 1 in ${X.toLocaleString('en')} people. Assume Hardy–Weinberg equilibrium.`, base = `q² = 1/${X}, so q = 1/${n} = ${sf(q, 4)} and p = ${sf(p, 4)}.`;
    if (k === 'carrier%') { const v = 200 * p * q; return Q(k, `${intro} What percentage of the population are carriers? Give 2 significant figures.`, v, sfz(v, 2), v * 0.02, `${base} Carriers = 2pq = ${sf(2 * p * q, 4)} = ${sf(v, 3)}%.`, { X }); }
    const c = 2 * q / (1 + q);
    if (k === 'carrierOfDom') return Q(k, `${intro} What fraction of people who do NOT have the disease are carriers? Give 3 significant figures.`, c, sfz(c, 3), c * 0.01, `${base} Unaffected = p² + 2pq; carriers among them = 2pq / (p² + 2pq) = 2q/(1 + q) = ${sf(c, 4)}.`, { X });
    const v = c * c / 4;
    return Q(k, `${intro} Two unrelated people without the disease have a child. What is the probability that the child has the disease? Give 3 significant figures.`, v, sfz(v, 3), v * 0.01,
      `${base} Chance an unaffected person is a carrier = 2pq/(p² + 2pq) = ${sf(c, 4)}. Both carriers and the child aa: ${sf(c, 4)} × ${sf(c, 4)} × 1/4 = ${sf(v, 3)}.`, { X });
  };
  hw.ok = (q, raw) => {
    const t = String(raw).trim().replace(/[−–]/g, '-').replace(/[\s,%]/g, ''), m = t.match(/^(-?[\d.]+)\/([\d.]+)$/), n = m ? m[1] / m[2] : Number(t);
    return t !== '' && isFinite(n) && Math.abs(n - q.ans) <= q.tol + 1e-12;
  };
  const COL = ['#2f6fe0', '#e4002b', '#2fae4a', '#f7901e', '#7a3fb8'];

  TT.tools.hardyweinberg = {
    name: 'Hardy–Weinberg', subject: 'Biology', level: 'JC1–2',
    blurb: 'Work out allele and genotype frequencies with p² + 2pq + q² = 1 from phenotype or genotype counts, then watch selection and genetic drift change an allele frequency over the generations.',
    mount(el) {
      const s = { view: 'calc', from: 'phen', dom: 910, rec: 90, AA: 360, Aa: 480, aa: 160, N: 50, p0: 0.5, against: 'aa', sel: 0.2, gens: 60, seed: 1 };
      el.innerHTML = `<style>.hw-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px 12px}.hw-grid input{font-size:20px;min-height:44px;width:100%}.hw-grid label{font-weight:700}
        .hw-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:#fff;color:#14161f}.hw-svg text{font:700 12px Nunito,sans-serif;fill:#14161f}
        .hw-bar{display:flex;height:40px;border-radius:10px;overflow:hidden;border:2px solid var(--line);margin:6px 0}.hw-bar span{display:grid;place-items:center;color:#fff;font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden}</style>
      <div class="seg" role="group" aria-label="What to do" style="margin-bottom:10px"><button data-v="calc">Calculator</button><button data-v="sim">Selection and drift</button></div>
      <div class="split"><div id="hw-pic"></div><div class="panel" id="hw-ctl"></div></div>
      <div class="card" style="margin-top:12px"><b>Challenge</b><p id="hw-q">Press New challenge.</p>
        <div class="row"><label for="hw-a" style="margin:0">Answer</label><input id="hw-a" inputmode="decimal" autocomplete="off" style="font-size:20px;min-height:44px;max-width:9em"><button id="hw-chk">Check</button><button class="pri" id="hw-new">New challenge</button>${TT.levelSel('hw')}</div>
        <p id="hw-r" aria-live="polite"></p></div>`;
      const $ = id => el.querySelector('#' + id);
      let q = null;
      $('hw-new').onclick = () => { q = hw.makeQ(TT.level('hw')); $('hw-q').textContent = q.text; $('hw-a').value = ''; $('hw-r').textContent = ''; };
      const check = () => {
        if (!q) return;
        if (!$('hw-a').value.trim()) { $('hw-r').textContent = 'Type an answer first.'; $('hw-r').className = ''; return; }
        const ok = hw.ok(q, $('hw-a').value);
        $('hw-r').textContent = (ok ? 'Correct! ' : `Not yet. The answer is ${q.show}${q.kind === 'carrier%' ? '%' : ''}. `) + q.work; $('hw-r').className = ok ? 'ok' : 'bad';
      };
      $('hw-chk').onclick = check; $('hw-a').onkeydown = e => { if (e.key === 'Enter') check(); };
      const num = v => String(v).trim() === '' ? NaN : Number(v);
      const bar = (fr, labels) => `<div class="hw-bar">${fr.map((f, i) => f > 0 ? `<span style="flex:${f};background:${['#2f6fe0', '#7a3fb8', '#e4002b'][i]}">${f > 0.08 ? labels[i] : ''}</span>` : '').join('')}</div>`;
      const calc = () => {
        const box = (k, l) => `<div><label for="hw-${k}">${l}</label><input id="hw-${k}" inputmode="numeric" value="${s[k]}"></div>`;
        $('hw-ctl').innerHTML = `<div class="seg" role="group" aria-label="Data" style="margin-bottom:8px"><button data-f="phen" aria-pressed="${s.from === 'phen'}">From phenotypes</button><button data-f="gen" aria-pressed="${s.from === 'gen'}">From genotypes</button></div>
          ${s.from === 'phen' ? `<div class="hw-grid" style="grid-template-columns:1fr 1fr">${box('dom', 'Dominant phenotype (AA or Aa)')}${box('rec', 'Recessive phenotype (aa)')}</div><p class="note">Use phenotypes when you cannot tell AA from Aa (complete dominance).</p>`
            : `<div class="hw-grid">${box('AA', 'AA')}${box('Aa', 'Aa')}${box('aa', 'aa')}</div><p class="note">Use genotypes when each can be identified, e.g. codominance or a DNA test.</p>`}
          <p class="note">Assumes Hardy–Weinberg equilibrium: large population, random mating, no mutation, no migration, no selection.</p>`;
        el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { s.from = b.dataset.f; calc(); });
        el.querySelectorAll('#hw-ctl input').forEach(i => i.oninput = () => { s[i.id.slice(3)] = i.value; out(); });
        out();
      };
      const out = () => {
        const v = s.from === 'phen' ? [num(s.dom), num(s.rec)] : [num(s.AA), num(s.Aa), num(s.aa)];
        if (!v.every(x => Number.isInteger(x) && x >= 0 && x < 1e12) || !v.some(x => x > 0)) { $('hw-pic').innerHTML = '<p class="bad">Type whole numbers, 0 or more, with at least one above 0.</p>'; return; }
        let st, r;
        if (s.from === 'phen') {
          r = hw.fromPhenotypes(...v);
          st = [['Total', `N = ${v[0]} + ${v[1]} = ${r.N}`], ['The recessive phenotype is aa, so q² = aa / N', `q² = ${v[1]}/${r.N} = ${f4(v[1] / r.N)}`], ['q = √q²', `q = ${f4(r.q)}`], ['p + q = 1', `p = 1 − ${f4(r.q)} = ${f4(r.p)}`],
            ['Genotype frequencies', `AA = p² = ${f4(r.exp[0])}\nAa = 2pq = ${f4(r.exp[1])}\naa = q² = ${f4(r.exp[2])}`], ['Number of carriers (Aa) expected', `2pq × N = ${f4(r.exp[1])} × ${r.N} = ${Math.round(r.exp[1] * r.N)}`]];
        } else {
          r = hw.fromGenotypes(...v);
          st = [['Total individuals', `N = ${v.join(' + ')} = ${r.N}`], ['Count alleles: each AA has two A, each Aa has one', `p = (2 × ${v[0]} + ${v[1]}) / (2 × ${r.N}) = ${f4(r.p)}`], ['p + q = 1', `q = 1 − ${f4(r.p)} = ${f4(r.q)}`],
            ['Expected if in equilibrium', `p² = ${f4(r.exp[0])}, 2pq = ${f4(r.exp[1])}, q² = ${f4(r.exp[2])}`], ['Observed', `AA = ${f4(r.obs[0])}, Aa = ${f4(r.obs[1])}, aa = ${f4(r.obs[2])}`]];
          const off = Math.max(...r.obs.map((o, i) => Math.abs(o - r.exp[i])));
          st.push([off < 0.02 ? 'Observed ≈ expected: consistent with Hardy–Weinberg equilibrium' : 'Observed differs from p², 2pq, q²: a χ² test would show whether the difference is significant (e.g. selection or non-random mating)', '']);
        }
        $('hw-pic').innerHTML = `<p class="big">p = ${f4(r.p)}, q = ${f4(r.q)}</p><b>Alleles</b>${bar([r.p, 0, r.q], ['A ' + pc(r.p), '', 'a ' + pc(r.q)])}<b>Genotypes expected (p², 2pq, q²)</b>${bar(r.exp, ['AA ' + pc(r.exp[0]), 'Aa ' + pc(r.exp[1]), 'aa ' + pc(r.exp[2])])}` +
          `<p>p² + 2pq + q² = ${f4(r.exp[0])} + ${f4(r.exp[1])} + ${f4(r.exp[2])} = 1</p><ol class="steps">${st.map(([a, b]) => `<li>${TT.esc(a)}${b ? `<code style="white-space:pre-line">${TT.esc(b)}</code>` : ''}</li>`).join('')}</ol>`;
      };
      const sim = () => {
        const sl = (k, l, mn, mx, st) => `<label for="hw-${k}">${l} = <b id="hw-${k}v">${s[k]}</b></label><input type="range" id="hw-${k}" min="${mn}" max="${mx}" step="${st}" value="${s[k]}">`;
        $('hw-ctl').innerHTML = `<label style="font-weight:700">Population size N</label><div class="seg" role="group" aria-label="Population size">${[10, 50, 200, 1000, 10000].map(n => `<button data-n="${n}" aria-pressed="${s.N === n}">${n}</button>`).join('')}</div>` +
          sl('p0', 'Starting frequency of A, p', 0.05, 0.95, 0.05) +
          `<label style="font-weight:700;display:block;margin-top:8px">Selection against</label><div class="seg" role="group" aria-label="Selection against">${[['none', 'none'], ['aa', 'aa'], ['Aa', 'Aa'], ['AA', 'AA']].map(([k, t]) => `<button data-a="${k}" aria-pressed="${s.against === k}">${t}</button>`).join('')}</div>` +
          (s.against === 'none' ? '' : sl('sel', 'Selection coefficient s', 0.05, 1, 0.05)) + sl('gens', 'Generations', 10, 200, 10) +
          `<button class="pri" id="hw-go" style="margin-top:10px">Run again (new chance events)</button><p class="note">Each generation: selection changes p, then the next generation's 2N alleles are drawn at random (drift). Coloured lines are five separate populations; the dashed line is a very large population (selection only).</p>`;
        el.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { s.N = +b.dataset.n; sim(); });
        el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { s.against = b.dataset.a; sim(); });
        el.querySelectorAll('#hw-ctl input[type=range]').forEach(i => i.oninput = () => { const k = i.id.slice(3); s[k] = +i.value; $('hw-' + k + 'v').textContent = s[k]; plot(); });
        $('hw-go').onclick = () => { s.seed++; plot(); };
        plot();
      };
      const plot = () => {
        const w = [1, 1, 1], i = { AA: 0, Aa: 1, aa: 2 }[s.against]; if (i !== undefined) w[i] = 1 - s.sel;
        const { det, lines } = hw.simulate({ N: s.N, p0: s.p0, w, gens: s.gens, runs: 5, seed: s.seed });
        const L = 44, R = 405, T = 14, B = 240, X = g => L + g / s.gens * (R - L), Y = p => B - p * (B - T);
        let g = '';
        for (let k = 0; k <= 4; k++) g += `<line x1="${L}" x2="${R}" y1="${Y(k / 4)}" y2="${Y(k / 4)}" stroke="#14161f" opacity=".1"/><text x="${L - 6}" y="${Y(k / 4) + 4}" text-anchor="end">${k / 4}</text>`;
        for (let k = 0; k <= 4; k++) g += `<text x="${X(s.gens * k / 4)}" y="${B + 16}" text-anchor="middle">${s.gens * k / 4}</text>`;
        g += `<text x="${(L + R) / 2}" y="${B + 32}" text-anchor="middle">generation</text><text x="12" y="${(T + B) / 2}" text-anchor="middle" transform="rotate(-90 12 ${(T + B) / 2})">frequency of A (p)</text>`;
        const pth = a => a.map((p, k) => (k ? 'L' : 'M') + X(k).toFixed(1) + ' ' + Y(p).toFixed(1)).join('');
        lines.forEach((a, k) => g += `<path d="${pth(a)}" fill="none" stroke="${COL[k]}" stroke-width="2" opacity=".85"/>`);
        g += `<path d="${pth(det)}" fill="none" stroke="#14161f" stroke-width="2.5" stroke-dasharray="6 4"/><path d="M${L} ${T}V${B}H${R}" fill="none" stroke="#14161f" stroke-width="1.5"/>`;
        const fixed = lines.filter(a => a[a.length - 1] === 1).length, lost = lines.filter(a => a[a.length - 1] === 0).length;
        const msg = s.against === 'none' ? (s.N <= 50 ? 'No selection, small population: p wanders at random (genetic drift) and alleles can be lost or fixed by chance.' : 'No selection: in a large population p barely changes. Drift is weak when N is large.')
          : s.against === 'aa' ? 'Selection against aa removes a alleles, so p rises; but it slows as a becomes rare, because most a alleles then hide in Aa carriers.'
            : s.against === 'AA' ? 'Selection against AA removes A alleles, so p falls.' : 'Selection against heterozygotes pushes p away from 0.5 towards whichever allele is commoner.';
        $('hw-pic').innerHTML = `<svg class="hw-svg" viewBox="0 0 420 280" role="img" aria-label="Allele frequency over generations">${g}</svg>
          <p class="big">After ${s.gens} generations: p = ${f4(det[det.length - 1])} (large population)</p>
          <p>In the five populations of ${s.N}: A fixed in <b>${fixed}</b>, A lost in <b>${lost}</b>.</p><p class="note">${msg}</p>`;
      };
      const show = () => { el.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === s.view)); (s.view === 'calc' ? calc : sim)(); };
      el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { s.view = b.dataset.v; show(); });
      show();
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.hardyweinberg = { make: lv => { const key = (a, w) => String(typeof a === 'number' && !Number.isInteger(a) ? +a.toPrecision(6) : a) + (w && w.length <= 200 ? ' — ' + w : ''); const Q = TT.hw.makeQ(lv); return Q.choices ? { q: Q.text, a: String(Q.show ?? Q.ans), choices: Q.choices.map(String) } : { q: Q.text, a: key(Q.show ?? Q.ans, Q.work) }; } };
})(globalThis.TT = globalThis.TT || {});
