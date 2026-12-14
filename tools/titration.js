(TT => {
  // ---- Pure logic (TT.titr), tested by checks/titration.js ----
  // t = { ca, Ka, cb, Kb, vf, flask }: acid and base concentrations (mol dm⁻³), Ka/Kb (Infinity = strong),
  // vf = volume in the flask (cm³), flask = 'acid' or 'base' (the other one is in the burette).
  const KW = 1.00e-14;   // Data Booklet, 298 K
  const ti = TT.titr = {
    Kw: KW,
    // Exact pH of a solution holding acid HA (total ca) and base B (total cb), from the charge balance
    // [H⁺] + [BH⁺ or Na⁺] = [OH⁻] + [A⁻ or Cl⁻]. The left minus the right falls as pH rises, so bisection always converges.
    pH: (ca, Ka, cb, Kb) => {
      let lo = -2, hi = 16;
      for (let i = 0; i < 100; i++) {
        const x = (lo + hi) / 2, h = 10 ** -x;
        const cat = isFinite(Kb) ? cb * h / (h + KW / Kb) : cb, an = isFinite(Ka) ? ca * Ka / (Ka + h) : ca;
        if (h + cat - KW / h - an > 0) lo = x; else hi = x;
      }
      return (lo + hi) / 2;
    },
    // pH after v cm³ from the burette.
    at: (t, v) => {
      const V = t.vf + v, [va, vb] = t.flask === 'acid' ? [t.vf, v] : [v, t.vf];
      return ti.pH(t.ca * va / V, t.Ka, t.cb * vb / V, t.Kb);
    },
    veq: t => t.flask === 'acid' ? t.ca * t.vf / t.cb : t.cb * t.vf / t.ca,   // 1 : 1 (monoprotic acid, one OH⁻ or one N)
    // Burette volume at which the pH first reaches p (pH rises with v if acid is in the flask, falls if base is). null if never within 3 × V_eq.
    volAt: (t, p) => {
      const up = t.flask === 'acid', past = v => up ? ti.at(t, v) >= p : ti.at(t, v) <= p, vmax = 3 * ti.veq(t);
      if (past(0)) return 0; if (!past(vmax)) return null;
      let lo = 0, hi = vmax; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (past(m)) hi = m; else lo = m; } return (lo + hi) / 2;
    },
    // Indicator ranges and colours: typical values (not in the Data Booklet).
    IND: {
      mo: { name: 'Methyl orange', lo: 3.1, hi: 4.4, ca: 'red', cb: 'yellow', hexA: '#e2352b', hexB: '#f3c418' },
      pp: { name: 'Phenolphthalein', lo: 8.3, hi: 10.0, ca: 'colourless', cb: 'pink', hexA: '#f4f6f8', hexB: '#e0389a' },
      btb: { name: 'Bromothymol blue', lo: 6.0, hi: 7.6, ca: 'yellow', cb: 'blue', hexA: '#e8d23a', hexB: '#2f5fd0' },
      tb: { name: 'Thymol blue (2nd change)', lo: 8.0, hi: 9.6, ca: 'yellow', cb: 'blue', hexA: '#e8d23a', hexB: '#2f5fd0' },
      tp: { name: 'Thymolphthalein', lo: 9.3, hi: 10.5, ca: 'colourless', cb: 'blue', hexA: '#f4f6f8', hexB: '#2f5fd0' },
    },
    TOL: 0.10,   // cm³: two drops from a burette read to 0.05 cm³
    // The end point is taken where the pH reaches the middle of the indicator's range (the in-between colour, e.g. orange for methyl orange).
    indicator: (t, k) => {
      const d = ti.IND[k], mid = (d.lo + d.hi) / 2, v = ti.volAt(t, mid), ve = ti.veq(t);
      return { mid, v, err: v === null ? null : v - ve, ok: v !== null && Math.abs(v - ve) <= ti.TOL };
    },
    // Accepts 1.8e-5, 1.8×10^-5, 1.8 x 10-5, 1.8×10⁻⁵, −5 style minus signs.
    num: s => {
      const sup = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9, '⁻': '-', '⁺': '+' };
      const x = String(s).trim().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, c => sup[c]).replace(/[−–]/g, '-').replace(/\s*[×xX*]\s*10\s*\^?\s*/, 'e');
      return /^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(x) ? parseFloat(x) : NaN;
    },
  };
  const n3 = v => { if (!isFinite(v)) return '—'; const x = +(+v).toPrecision(3); return (x < 0 ? '−' : '') + Math.abs(x); };
  const p2 = v => (v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
  const sci = v => { if (!isFinite(v)) return '—'; if (v >= 0.01 && v < 1000) return n3(v); const e = Math.floor(Math.log10(v)), m = v / 10 ** e; return `${+m.toFixed(2)} × 10${String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`; };
  ti.sci = sci;

  // Worked steps: [explanation, working].
  ti.steps = t => {
    const st = [], ve = ti.veq(t), aF = t.flask === 'acid', sa = !isFinite(t.Ka), sb = !isFinite(t.Kb);
    const cF = aF ? t.ca : t.cb, cT = aF ? t.cb : t.ca, nF = cF * t.vf / 1000;
    const pKa = -Math.log10(t.Ka), pKb = -Math.log10(t.Kb), sp = v => p2(ti.at(t, v));
    st.push([`Moles of ${aF ? 'acid' : 'base'} in the flask: n = cV`, `n = ${n3(cF)} × ${n3(t.vf)}/1000 = ${sci(nF)} mol`]);
    st.push(['Equivalence: moles added = moles in the flask (1 : 1)', `V(eq) = n / c = ${sci(nF)} / ${n3(cT)} × 1000 = ${n3(ve)} cm³`]);
    if (aF) st.push(sa ? ['Start: a strong acid is fully ionised, so [H⁺] = c', `pH = −lg ${n3(t.ca)} = ${p2(-Math.log10(t.ca))}`]
      : ['Start: a weak acid, so [H⁺] ≈ √(Ka × c)', `[H⁺] ≈ √(${sci(t.Ka)} × ${n3(t.ca)}) = ${sci(Math.sqrt(t.Ka * t.ca))},  pH ≈ ${p2(-Math.log10(Math.sqrt(t.Ka * t.ca)))}`]);
    else st.push(sb ? ['Start: a strong base is fully ionised, so [OH⁻] = c and pH = 14 − pOH', `pH = 14 + lg ${n3(t.cb)} = ${p2(14 + Math.log10(t.cb))}`]
      : ['Start: a weak base, so [OH⁻] ≈ √(Kb × c)', `[OH⁻] ≈ √(${sci(t.Kb)} × ${n3(t.cb)}) = ${sci(Math.sqrt(t.Kb * t.cb))},  pH ≈ ${p2(14 + Math.log10(Math.sqrt(t.Kb * t.cb)))}`]);
    if (aF && !sa) st.push(['Half-way to equivalence: [HA] = [A⁻], so pH = pKa', `pKa = −lg ${sci(t.Ka)} = ${p2(pKa)};  curve at ${n3(ve / 2)} cm³: pH = ${sp(ve / 2)}`]);
    if (!aF && !sb) st.push(['Half-way to equivalence: [B] = [BH⁺], so pOH = pKb and pH = 14 − pKb', `14 − ${p2(pKb)} = ${p2(14 - pKb)};  curve at ${n3(ve / 2)} cm³: pH = ${sp(ve / 2)}`]);
    const cs = nF / ((t.vf + ve) / 1000);
    st.push(sa && sb ? ['At equivalence: only a neutral salt and water', `pH = 7.00 (curve: ${sp(ve)})`]
      : !sa && sb ? ['At equivalence: the salt’s anion A⁻ is a weak base, Kb = Kw/Ka', `[A⁻] = ${sci(cs)},  [OH⁻] ≈ √(${sci(KW / t.Ka)} × ${sci(cs)}),  pH ≈ ${p2(14 + Math.log10(Math.sqrt(KW / t.Ka * cs)))} (curve: ${sp(ve)})`]
      : sa && !sb ? ['At equivalence: the salt’s cation BH⁺ is a weak acid, Ka = Kw/Kb', `[BH⁺] = ${sci(cs)},  [H⁺] ≈ √(${sci(KW / t.Kb)} × ${sci(cs)}),  pH ≈ ${p2(-Math.log10(Math.sqrt(KW / t.Kb * cs)))} (curve: ${sp(ve)})`]
      : ['At equivalence: both ions hydrolyse, pH ≈ ½(14 + pKa − pKb)', `pH ≈ ${p2((14 + pKa - pKb) / 2)} (curve: ${sp(ve)})`]);
    const weakT = aF ? !sb : !sa;
    st.push(weakT ? ['After equivalence: excess weak ' + (aF ? 'base and its salt form a buffer, so the curve levels off' : 'acid and its salt form a buffer, so the curve levels off'), `At 2 × V(eq): pH ≈ ${aF ? p2(14 - pKb) + ' (= 14 − pKb)' : p2(pKa) + ' (= pKa)'};  curve: ${sp(2 * ve)}`]
      : ['After equivalence: the excess strong ' + (aF ? 'base sets [OH⁻]' : 'acid sets [H⁺]'), `At 2 × V(eq): pH = ${sp(2 * ve)}`]);
    return st;
  };

  // Challenge {q, a, tol, rel?, unit, why}: 1 Easy (strong acid pH, V(eq)), 2 Medium (strong base, weak acid pH), 3 Hard (buffers, equivalence, excess, reverse Ka).
  ti.ok = (q, v) => { const x = ti.num(v); return isFinite(x) && Math.abs(x - q.a) <= (q.rel ? Math.abs(q.a) * q.rel : q.tol); };
  const lg = Math.log10, KAS = [1.8e-5, 1.3e-5, 6.3e-5, 1.4e-4, 4.0e-6];
  ti.makeQ = lv => {
    const pH = (q, a, why) => ({ q, a, tol: 0.03, unit: '', why: why + ` pH = ${p2(a)}.` });
    if (lv === 1) {
      if (TT.rint(0, 1)) { const c = TT.pick([0.1, 0.01, 0.001, 1]); return pH(`What is the pH of ${c} mol dm⁻³ HCl (a strong acid)?`, -lg(c), `[H⁺] = ${c}, so pH = −lg ${c}.`); }
      const ca = TT.pick([0.1, 0.2]), cb = TT.pick([0.1, 0.2]), v = 25;
      return { q: `${v}.0 cm³ of ${ca} mol dm⁻³ HCl is titrated with ${cb} mol dm⁻³ NaOH. What volume of NaOH (cm³) reaches equivalence?`, a: ca * v / cb, tol: 0.05, unit: 'cm³', why: `n(HCl) = ${ca} × 25.0/1000; V = n ÷ ${cb} × 1000 = ${n3(ca * v / cb)} cm³.` };
    }
    if (lv === 2) {
      const k = TT.pick(['sb', 'wa', 'veq']);
      if (k === 'sb') { const c = TT.pick([0.05, 0.2, 0.025, 0.5, 0.004]); return pH(`What is the pH of ${c} mol dm⁻³ NaOH at 25 °C (Kw = 1.00 × 10⁻¹⁴)?`, 14 + lg(c), `[OH⁻] = ${c}; pOH = ${p2(-lg(c))}; pH = 14 − pOH.`); }
      if (k === 'wa') { const Ka = TT.pick(KAS), c = TT.pick([0.1, 0.05, 0.2, 0.01]), h = Math.sqrt(Ka * c); return pH(`What is the pH of ${c} mol dm⁻³ of a weak acid HA, Ka = ${sci(Ka)} mol dm⁻³?`, -lg(h), `[H⁺] ≈ √(Ka × c) = √(${sci(Ka)} × ${c}) = ${sci(h)}.`); }
      const ca = TT.pick([0.08, 0.12, 0.15, 0.1]), cb = TT.pick([0.1, 0.12, 0.2]), v = TT.pick([10, 20, 25]);
      return { q: `${v}.0 cm³ of ${ca} mol dm⁻³ CH₃COOH is titrated with ${cb} mol dm⁻³ NaOH. What volume of NaOH (cm³) reaches equivalence?`, a: ca * v / cb, tol: 0.05, unit: 'cm³', why: `1 : 1, so V = ${ca} × ${v} ÷ ${cb} = ${n3(ca * v / cb)} cm³.` };
    }
    const k = TT.pick(['buf', 'eq', 'excess', 'ka', 'vbuf']), Ka = TT.pick(KAS), pKa = -lg(Ka), ca = 0.1, cb = TT.pick([0.1, 0.2]), vf = 25, ve = ca * vf / cb;
    if (k === 'buf') {
      const v = +(ve * TT.pick([0.2, 0.25, 0.4, 0.6, 0.75, 0.8])).toFixed(2), nA = cb * v / 1000, nHA = ca * vf / 1000 - nA, a = pKa + lg(nA / nHA);
      return pH(`${vf}.0 cm³ of 0.100 mol dm⁻³ weak acid HA (Ka = ${sci(Ka)}) has ${v} cm³ of ${cb} mol dm⁻³ NaOH added. What is the pH?`, a, `n(A⁻) = ${sci(nA)}, n(HA) left = ${sci(nHA)}: a buffer. pH = pKa + lg([A⁻]/[HA]) = ${p2(pKa)} + lg(${n3(nA / nHA)}).`);
    }
    if (k === 'eq') {
      const cs = ca * vf / (vf + ve), oh = Math.sqrt(1e-14 / Ka * cs);
      return pH(`${vf}.0 cm³ of 0.100 mol dm⁻³ weak acid HA (Ka = ${sci(Ka)}) is titrated with ${cb} mol dm⁻³ NaOH. What is the pH at the equivalence point?`, 14 + lg(oh),
        `V(eq) = ${n3(ve)} cm³; [A⁻] = ${sci(ca * vf / 1000)} ÷ ${n3((vf + ve) / 1000)} dm³ = ${sci(cs)}; Kb = Kw/Ka = ${sci(1e-14 / Ka)}; [OH⁻] ≈ √(Kb[A⁻]) = ${sci(oh)}.`);
    }
    if (k === 'excess') {
      const v = +(ve + TT.pick([2, 5, 10, 15])).toFixed(2), ex = cb * v / 1000 - ca * vf / 1000, oh = ex / ((vf + v) / 1000);
      return pH(`${vf}.0 cm³ of 0.100 mol dm⁻³ HCl has ${v} cm³ of ${cb} mol dm⁻³ NaOH added. What is the pH?`, 14 + lg(oh), `Excess OH⁻ = ${sci(ex)} mol in ${n3(vf + v)} cm³: [OH⁻] = ${sci(oh)}.`);
    }
    if (k === 'ka') {
      const c = TT.pick([0.1, 0.05, 0.2]), p = +(-lg(Math.sqrt(Ka * c))).toFixed(2), a = 10 ** (-2 * p) / c;
      return { q: `A ${c} mol dm⁻³ solution of a weak acid HA has pH ${p.toFixed(2)}. Calculate Ka (mol dm⁻³). You may type it like 1.8e-5 or 1.8 × 10^-5.`, a, rel: 0.02, unit: 'mol dm⁻³', why: `[H⁺] = 10^−${p.toFixed(2)} = ${sci(10 ** -p)}; Ka ≈ [H⁺]² ÷ c = ${sci(a)} mol dm⁻³.` };
    }
    const tgt = +(pKa + TT.pick([-0.5, -0.3, 0.3, 0.5])).toFixed(2), r = 10 ** (tgt - pKa), v = ve * r / (1 + r);
    return { q: `${vf}.0 cm³ of 0.100 mol dm⁻³ weak acid HA (Ka = ${sci(Ka)}) is titrated with ${cb} mol dm⁻³ NaOH. What volume of NaOH (cm³) gives a buffer of pH ${tgt.toFixed(2)}?`, a: v, tol: 0.1, unit: 'cm³',
      why: `pKa = ${p2(pKa)}; [A⁻]/[HA] = 10^(${tgt.toFixed(2)} − ${p2(pKa)}) = ${n3(r)}; V/(${n3(ve)} − V) = ${n3(r)}, so V = ${n3(v)} cm³.` };
  };

  TT.tools.titration = {
    name: 'Titration curves', subject: 'Chemistry', level: 'JC1–2',
    blurb: 'Acid–base titration curves for strong and weak acids and bases, computed from Ka, Kb and Kw: equivalence point, pH = pKa at half-equivalence, the buffer region, and which indicator suits.',
    mount(el) {
      const PRE = [['HCl + NaOH', Infinity, Infinity], ['CH₃COOH + NaOH', 1.8e-5, Infinity], ['HCl + NH₃', Infinity, 1.8e-5], ['CH₃COOH + NH₃', 1.8e-5, 1.8e-5]];
      const s = { ca: 0.1, cb: 0.1, vf: 25, Ka: 1.8e-5, Kb: Infinity, flask: 'acid', ind: 'pp', v: 12.5, kaTxt: '1.8e-5', kbTxt: '1.8e-5' };
      el.innerHTML = `<style>
        .ti-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:#fff;color:#14161f}
        .ti-svg text{font:700 12px Nunito,sans-serif;fill:#14161f}.ti-svg .ax{stroke:#14161f;stroke-width:1.5;fill:none}.ti-svg .gr{stroke:#14161f;opacity:.1}
        .ti-grid{display:grid;grid-template-columns:1fr 1fr;gap:6px 12px}.ti-grid input{font-size:20px;min-height:44px;width:100%}.ti-grid label{font-weight:700}
        .ti-res{border-radius:12px;padding:10px 14px;margin-top:8px;border:2px solid var(--line)}
      </style>
      <div class="split"><div>
        <svg id="ti-s" class="ti-svg" viewBox="0 0 420 300" role="img" aria-label="Titration curve: pH against volume added"></svg>
        <label for="ti-v">Volume added from the burette = <b id="ti-vv"></b> cm³</label><input type="range" id="ti-v" min="0" step="0.05">
        <p class="big" id="ti-big" aria-live="polite"></p>
        <div id="ti-ind" class="ti-res"></div>
      </div>
      <div class="panel">
        <div class="chips" role="group" aria-label="Examples">${PRE.map(([n], i) => `<button class="chip" data-p="${i}">${n}</button>`).join('')}</div>
        <div class="seg" role="group" aria-label="In the flask" style="margin:8px 0"><button data-f="acid">Acid in flask, base in burette</button><button data-f="base">Base in flask, acid in burette</button></div>
        <div class="seg" role="group" aria-label="Acid" style="margin:8px 0"><button data-sa="1">Strong acid</button><button data-sa="0">Weak acid</button></div>
        <div class="seg" role="group" aria-label="Base" style="margin:8px 0"><button data-sb="1">Strong base</button><button data-sb="0">Weak base</button></div>
        <div class="ti-grid">
          <div><label for="ti-ca">Acid concentration / mol dm⁻³</label><input id="ti-ca" inputmode="decimal"></div>
          <div><label for="ti-cb">Base concentration / mol dm⁻³</label><input id="ti-cb" inputmode="decimal"></div>
          <div><label for="ti-vf">Volume in the flask / cm³</label><input id="ti-vf" inputmode="decimal"></div>
          <div id="ti-kw"></div>
        </div>
        <label style="display:block;margin-top:10px;font-weight:700">Indicator (typical ranges)</label>
        <div class="seg" role="group" aria-label="Indicator">${Object.entries(ti.IND).map(([k, d]) => `<button data-i="${k}">${d.name} ${d.lo}–${d.hi}</button>`).join('')}</div>
        <p class="note">Kw = 1.00 × 10⁻¹⁴ mol² dm⁻⁶ (Data Booklet). Ka, Kb and indicator ranges are typical values. Monoprotic acid, 1 : 1 reaction, 25 °C.</p>
        <p id="ti-msg" class="bad" aria-live="polite"></p>
        <ol class="steps" id="ti-w"></ol>
      </div></div>
      <div class="card"><b>Challenge</b><p id="ti-q">Press New challenge.</p>
        <div class="row"><label for="ti-a" style="margin:0">Answer</label><input id="ti-a" inputmode="decimal" style="max-width:180px"><span id="ti-u"></span><button id="ti-chk">Check</button><button class="pri" id="ti-new">New challenge</button>${TT.levelSel('ti')}</div>
        <p id="ti-r" aria-live="polite"></p></div>`;
      const $ = id => el.querySelector('#' + id);
      const valid = () => [s.ca, s.cb, s.vf].every(x => x > 0 && x < 1e6) && s.Ka > 0 && s.Kb > 0;
      const ctlK = () => {
        const kA = isFinite(s.Ka), kB = isFinite(s.Kb);
        $('ti-kw').innerHTML = (kA ? `<label for="ti-ka">Ka of the acid / mol dm⁻³</label><input id="ti-ka" inputmode="decimal" value="${TT.esc(s.kaTxt)}">` : '') +
          (kB ? `<label for="ti-kb">Kb of the base / mol dm⁻³</label><input id="ti-kb" inputmode="decimal" value="${TT.esc(s.kbTxt)}">` : '');
        if (kA) $('ti-ka').oninput = e => { s.kaTxt = e.target.value; const v = ti.num(s.kaTxt); s.Ka = v > 0 && v < 100 ? v : NaN; draw(); };
        if (kB) $('ti-kb').oninput = e => { s.kbTxt = e.target.value; const v = ti.num(s.kbTxt); s.Kb = v > 0 && v < 100 ? v : NaN; draw(); };
      };
      const sync = () => {
        el.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === s.flask));
        el.querySelectorAll('[data-sa]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.sa === '1') === (s.Ka === Infinity)));
        el.querySelectorAll('[data-sb]').forEach(b => b.setAttribute('aria-pressed', (b.dataset.sb === '1') === (s.Kb === Infinity)));
        el.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-pressed', b.dataset.i === s.ind));
        ['ca', 'cb', 'vf'].forEach(k => { $('ti-' + k).value = s[k]; });
        ctlK();
      };
      const draw = () => {
        if (!valid()) {
          $('ti-msg').textContent = 'Concentrations and volume must be numbers above 0; Ka and Kb must be numbers above 0 (e.g. 1.8e-5 or 1.8×10^-5).';
          $('ti-s').innerHTML = ''; $('ti-big').textContent = ''; $('ti-ind').innerHTML = ''; $('ti-w').innerHTML = ''; return;
        }
        $('ti-msg').textContent = '';
        const t = { ...s }, ve = ti.veq(t), vmax = 2 * ve, aF = s.flask === 'acid';
        const sl = $('ti-v'); sl.max = +vmax.toFixed(2); sl.step = vmax > 200 ? 1 : vmax > 20 ? 0.05 : vmax / 400; if (s.v > vmax) s.v = ve / 2; sl.value = s.v;
        const L = 46, R = 405, T = 14, B = 262, X = v => L + v / vmax * (R - L), Y = p => B - Math.min(14, Math.max(0, p)) / 14 * (B - T);
        let g = '';
        for (let p = 0; p <= 14; p += 2) g += `<line class="gr" x1="${L}" x2="${R}" y1="${Y(p)}" y2="${Y(p)}"/><text x="${L - 8}" y="${Y(p) + 4}" text-anchor="end">${p}</text>`;
        for (let i = 0; i <= 4; i++) { const v = vmax * i / 4; g += `<text x="${X(v)}" y="${B + 16}" text-anchor="middle">${n3(v)}</text>`; }
        g += `<text x="${(L + R) / 2}" y="${B + 32}" text-anchor="middle">volume of ${aF ? 'base' : 'acid'} added / cm³</text><text x="14" y="${(T + B) / 2}" text-anchor="middle" transform="rotate(-90 14 ${(T + B) / 2})">pH</text>`;
        // Indicator band
        const d = ti.IND[s.ind];
        g += `<rect x="${L}" y="${Y(d.hi)}" width="${R - L}" height="${Y(d.lo) - Y(d.hi)}" fill="${d.hexB}" opacity=".18"/><text x="${R - 4}" y="${Y(d.hi) - 3}" text-anchor="end" style="fill:#555">${d.name} ${d.lo}–${d.hi}</text>`;
        // Buffer regions: [weak]/[conjugate] between 0.1 and 10
        const weakF = aF ? isFinite(s.Ka) : isFinite(s.Kb), weakT = aF ? isFinite(s.Kb) : isFinite(s.Ka);
        const buf = (a, b) => `<rect x="${X(a)}" y="${T}" width="${X(b) - X(a)}" height="${B - T}" fill="#2f6fe0" opacity=".10"/><text x="${(X(a) + X(b)) / 2}" y="${B - 6}" text-anchor="middle" style="fill:#2f6fe0">buffer</text>`;
        if (weakF) g += buf(ve / 11, 10 * ve / 11);
        if (weakT) g += buf(1.1 * ve, vmax);
        // Curve
        let path = ''; const N = 400;
        for (let i = 0; i <= N; i++) { const v = vmax * i / N; path += (i ? 'L' : 'M') + X(v).toFixed(1) + ' ' + Y(ti.at(t, v)).toFixed(1); }
        g += `<path d="${path}" fill="none" stroke="#14161f" stroke-width="2.5"/>`;
        g += `<line x1="${L}" x2="${L}" y1="${T}" y2="${B}" class="ax"/><line x1="${L}" x2="${R}" y1="${B}" y2="${B}" class="ax"/>`;
        // Equivalence and half-equivalence
        const pe = ti.at(t, ve), ph = ti.at(t, ve / 2);
        g += `<line x1="${X(ve)}" x2="${X(ve)}" y1="${T}" y2="${B}" stroke="#e4002b" stroke-dasharray="5 4" stroke-width="1.5"/><circle cx="${X(ve)}" cy="${Y(pe)}" r="5" fill="#e4002b"/>`;
        g += `<text x="${X(ve) + 7}" y="${Y(pe) + (pe > 7 ? 16 : -8)}" style="fill:#e4002b">equivalence pH ${p2(pe)}</text>`;
        if (weakF) g += `<circle cx="${X(ve / 2)}" cy="${Y(ph)}" r="5" fill="#2f6fe0"/><text x="${X(ve / 2)}" y="${Y(ph) + (aF ? -10 : 18)}" text-anchor="middle" style="fill:#2f6fe0">half-eq. pH ${p2(ph)}</text>`;
        // Current point
        const pv = ti.at(t, s.v);
        g += `<circle cx="${X(s.v)}" cy="${Y(pv)}" r="6" fill="${s.v === 0 ? '#999' : '#ffcc29'}" stroke="#14161f" stroke-width="2"/>`;
        $('ti-s').innerHTML = g;
        $('ti-vv').textContent = n3(s.v);
        // Indicator colour now
        const f = Math.min(1, Math.max(0, (pv - d.lo) / (d.hi - d.lo))), col = f <= 0 ? d.ca : f >= 1 ? d.cb : 'changing colour';
        $('ti-big').innerHTML = `pH = ${p2(pv)} <span style="display:inline-block;width:1em;height:1em;border-radius:50%;vertical-align:-0.1em;border:2px solid var(--line);background:${f <= 0 ? d.hexA : f >= 1 ? d.hexB : 'linear-gradient(90deg,' + d.hexA + ',' + d.hexB + ')'}"></span> <small style="font-size:18px">${d.name} is ${col}</small>`;
        const r = ti.indicator(t, s.ind);
        const first = aF ? d.ca : d.cb, last = aF ? d.cb : d.ca;
        $('ti-ind').innerHTML = `<b class="${r.ok ? 'ok' : 'bad'}">${r.ok ? '✓ ' + d.name + ' suits this titration.' : '✗ ' + d.name + ' does not suit this titration.'}</b><br>` +
          (r.v === null ? `The pH never reaches ${p2(r.mid)} (the middle of its range), so it never changes colour properly.`
            : `It changes from ${first} to ${last} around pH ${p2(r.mid)}, which happens at ${n3(r.v)} cm³. Equivalence is at ${n3(ve)} cm³, so the end point is ${Math.abs(r.err) < 0.005 ? 'right on it' : n3(Math.abs(r.err)) + ' cm³ ' + (r.err < 0 ? 'early' : 'late')}` +
              (r.ok ? ' (within two drops). Its range lies on the steep part of the curve.' : '. Its range is not on the steep part of the curve' + (weakF && weakT ? ': there is no steep part when both are weak, so no indicator gives a sharp end point.' : '.')));
        $('ti-w').innerHTML = ti.steps(t).map(([a, b]) => `<li>${TT.esc(a)}<code>${TT.esc(b)}</code></li>`).join('');
      };
      el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const [, Ka, Kb] = PRE[b.dataset.p]; Object.assign(s, { Ka, Kb, ca: 0.1, cb: 0.1, vf: 25, kaTxt: '1.8e-5', kbTxt: '1.8e-5' }); s.v = ti.veq(s) / 2; sync(); draw(); });
      el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { s.flask = b.dataset.f; if (valid()) s.v = ti.veq(s) / 2; sync(); draw(); });
      el.querySelectorAll('[data-sa]').forEach(b => b.onclick = () => { s.Ka = b.dataset.sa === '1' ? Infinity : ti.num(s.kaTxt) > 0 ? ti.num(s.kaTxt) : (s.kaTxt = '1.8e-5', 1.8e-5); sync(); draw(); });
      el.querySelectorAll('[data-sb]').forEach(b => b.onclick = () => { s.Kb = b.dataset.sb === '1' ? Infinity : ti.num(s.kbTxt) > 0 ? ti.num(s.kbTxt) : (s.kbTxt = '1.8e-5', 1.8e-5); sync(); draw(); });
      el.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { s.ind = b.dataset.i; sync(); draw(); });
      ['ca', 'cb', 'vf'].forEach(k => $('ti-' + k).oninput = e => { s[k] = ti.num(e.target.value); if (valid()) s.v = Math.min(s.v, 2 * ti.veq(s)); draw(); });
      $('ti-v').oninput = e => { s.v = +e.target.value; draw(); };
      let cq = null;
      $('ti-new').onclick = () => { cq = ti.makeQ(TT.level('ti')); $('ti-q').textContent = cq.q; $('ti-u').textContent = cq.unit; $('ti-a').value = ''; $('ti-r').textContent = ''; $('ti-a').focus(); };
      const check = () => {
        if (!cq) return; const ok = ti.ok(cq, $('ti-a').value), shown = cq.rel ? sci(cq.a) : cq.unit ? n3(cq.a) : p2(cq.a);
        $('ti-r').textContent = (ok ? 'Correct! ' : `Not quite: ${shown}${cq.unit ? ' ' + cq.unit : ''}. `) + cq.why; $('ti-r').className = ok ? 'ok' : 'bad';
      };
      $('ti-chk').onclick = check; $('ti-a').onkeydown = e => { if (e.key === 'Enter') check(); };
      sync(); draw();
    }
  };

  // Printable worksheet question (worksheet.js): number and unit, then the working. Typing tips are dropped on paper.
  const wsNum = (q, x) => { const m = q.match(/to (\d) (d\.p|s\.f)\./), v = m ? (m[2] === 'd.p' ? (+x).toFixed(m[1]) : String(+(+x).toPrecision(m[1]))) : String(+(+x).toPrecision(4)); return v.replace(/^-/, '−'); }; // keep the rounding the question asks for
  TT.qmakers.titration = { make: lv => { const c = TT.titr.makeQ(lv), v = Math.abs(c.a) < 0.01 && c.a ? sci(c.a) : wsNum(c.q, c.a); return { q: c.q.replace(/\s*You may type it like .*$/, ''), a: `${v} ${c.unit}`.trim() + (c.why ? ' — ' + c.why : '') }; } };
})(globalThis.TT = globalThis.TT || {});
