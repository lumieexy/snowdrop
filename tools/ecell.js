(TT => {
  // ===== Pure logic (TT.ec), tested by checks/ecell.js =====
  const ec = TT.ec = {};
  // Standard electrode potentials E° / V at 298 K, copied from the SEAB Chemistry Data Booklet for 8873, 9476 and 9813 (for use from 2026), table 4.
  // Written as 'oxidised + ne^- = reduced'; ^ marks a charge.
  ec.DATA = [
    ['F2 + 2e^- = 2F^-', 2.87], ['S2O8^2- + 2e^- = 2SO4^2-', 2.01], ['H2O2 + 2H^+ + 2e^- = 2H2O', 1.77], ['MnO4^- + 8H^+ + 5e^- = Mn^2+ + 4H2O', 1.52],
    ['PbO2 + 4H^+ + 2e^- = Pb^2+ + 2H2O', 1.47], ['Cl2 + 2e^- = 2Cl^-', 1.36], ['Cr2O7^2- + 14H^+ + 6e^- = 2Cr^3+ + 7H2O', 1.33], ['O2 + 4H^+ + 4e^- = 2H2O', 1.23],
    ['Br2 + 2e^- = 2Br^-', 1.07], ['Ag^+ + e^- = Ag', 0.80], ['Fe^3+ + e^- = Fe^2+', 0.77], ['I2 + 2e^- = 2I^-', 0.54], ['O2 + 2H2O + 4e^- = 4OH^-', 0.40],
    ['Cu^2+ + 2e^- = Cu', 0.34], ['Sn^4+ + 2e^- = Sn^2+', 0.15], ['2H^+ + 2e^- = H2', 0.00], ['Pb^2+ + 2e^- = Pb', -0.13], ['Sn^2+ + 2e^- = Sn', -0.14],
    ['Ni^2+ + 2e^- = Ni', -0.25], ['Co^2+ + 2e^- = Co', -0.28], ['Fe^2+ + 2e^- = Fe', -0.44], ['Zn^2+ + 2e^- = Zn', -0.76], ['2H2O + 2e^- = H2 + 2OH^-', -0.83],
    ['Al^3+ + 3e^- = Al', -1.66], ['Mg^2+ + 2e^- = Mg', -2.38], ['Na^+ + e^- = Na', -2.71], ['Ca^2+ + 2e^- = Ca', -2.87], ['K^+ + e^- = K', -2.92], ['Li^+ + e^- = Li', -3.04],
  ];
  ec.source = 'E° values: SEAB Chemistry Data Booklet for 8873, 9476 and 9813 (from 2026), at 298 K. F = 9.65 × 10⁴ C mol⁻¹.';
  ec.F = 96500;
  const GAS = ['F2', 'Cl2', 'O2', 'H2'], SOLID = ['PbO2'], METAL = /^(Ag|Al|Ca|Co|Cu|Fe|K|Li|Mg|Na|Ni|Pb|Sn|Zn)$/;
  const terms = side => side.split(' + ').map(t => { const m = t.match(/^(\d*)(.+)$/); return [+(m[1] || 1), m[2]]; });
  ec.half = i => {
    const [eq, E] = ec.DATA[i], [l, r] = eq.split(' = ').map(terms);
    return { eq, E, n: l.find(t => t[1] === 'e^-')[0], ox: l.filter(t => t[1] !== 'e^-'), red: r, metal: (r.find(t => METAL.test(t[1])) || [])[1] || null };
  };
  // Pretty text: Cr2O7^2- → Cr₂O₇²⁻
  ec.pretty = sp => sp.replace(/\^(\d*)([+-])/, (_, d, c) => [...d].map(x => '⁰¹²³⁴⁵⁶⁷⁸⁹'[x]).join('') + (c === '+' ? '⁺' : '⁻')).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
  const side = list => list.map(([c, sp]) => (c === 1 ? '' : c) + ec.pretty(sp)).join(' + ');
  ec.eqText = h => `${side(h.ox)} + ${h.n === 1 ? '' : h.n}e⁻ ⇌ ${side(h.red)}`;
  const state = sp => /\^/.test(sp) ? '(aq)' : GAS.includes(sp) ? '(g)' : SOLID.includes(sp) || METAL.test(sp) ? '(s)' : sp === 'H2O' ? '(l)' : '(aq)';
  // Right-hand (cathode) half of a cell diagram; the left-hand half is the same written backwards.
  ec.notation = h => {
    const all = [...h.ox, ...h.red].map(t => t[1]).filter(sp => sp !== 'H2O'), w = sp => ec.pretty(sp) + state(sp);
    if (h.metal) return [all.filter(sp => sp !== h.metal).map(w).join(', '), w(h.metal)];
    const ph = all.filter(sp => GAS.includes(sp) || SOLID.includes(sp)), aq = all.filter(sp => !ph.includes(sp));
    return [aq.map(w).join(', '), ...ph.map(w), 'Pt(s)'];
  };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  ec.cell = (i, j) => {
    const A = ec.half(i), B = ec.half(j), [cat, an] = A.E >= B.E ? [A, B] : [B, A];
    const E = +(cat.E - an.E).toFixed(2), n = cat.n * an.n / gcd(cat.n, an.n), net = {};
    const put = (list, k) => list.forEach(([c, sp]) => net[sp] = (net[sp] || 0) + k * c);
    put(cat.ox, n / cat.n); put(cat.red, -n / cat.n); put(an.red, n / an.n); put(an.ox, -n / an.n);
    // H⁺ and OH⁻ on the same side make water.
    for (const sgn of [1, -1]) { const h = net['H^+'] * sgn, oh = net['OH^-'] * sgn; if (h > 0 && oh > 0) { const k = Math.min(h, oh); net['H^+'] -= k * sgn; net['OH^-'] -= k * sgn; net.H2O = (net.H2O || 0) + k * sgn; } }
    const L = Object.entries(net).filter(([, c]) => c > 0).map(([sp, c]) => [c, sp]), R = Object.entries(net).filter(([, c]) => c < 0).map(([sp, c]) => [-c, sp]);
    const dG = Math.round(-n * ec.F * E / 100) / 10;   // kJ mol⁻¹ to 1 d.p.
    const diagram = `${ec.notation(an).reverse().join(' | ')} ‖ ${ec.notation(cat).join(' | ')}`;
    return { cat, an, E, n, dG, feasible: E > 0, overall: L.length ? `${side(L)} → ${side(R)}` : 'no overall change', diagram };
  };

  // Challenge {q, a, tol, unit, why}: level 1 Easy (metal | metal E°cell), 2 Medium (any pair: E°cell or n), 3 Hard (ΔG°, reverse E°, Faraday).
  ec.ok = (q, v) => { const x = parseFloat(String(v).replace(/[−–]/g, '-').replace(/\s/g, '')); return isFinite(x) && Math.abs(x - q.a) <= Math.max(q.tol, Math.abs(q.a) * 0.01); };
  const sgn = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
  const pair = only => { const I = ec.DATA.map((_, i) => i).filter(i => !only || only(ec.half(i))); let i, j; do { i = TT.pick(I); j = TT.pick(I); } while (ec.DATA[i][1] === ec.DATA[j][1]); return ec.cell(i, j); };
  ec.makeQ = lv => {
    const eT = h => `${ec.eqText(h)} (E° = ${sgn(h.E)} V)`;
    if (lv === 1) { const c = pair(h => h.metal && h.ox.length === 1); return { q: `A cell is made from the half-cells ${eT(c.an)} and ${eT(c.cat)}. What is E°cell in V?`, a: c.E, tol: 0.005, unit: 'V', why: `E°cell = ${sgn(c.cat.E)} − (${sgn(c.an.E)}) = ${sgn(c.E)} V; ${c.cat.metal} is the cathode.` }; }
    if (lv === 2) {
      const c = pair();
      return TT.rint(0, 2) ? { q: `Half-cells: ${eT(c.an)} and ${eT(c.cat)}. What is E°cell in V?`, a: c.E, tol: 0.005, unit: 'V', why: `The more positive E° is reduced: E°cell = ${sgn(c.cat.E)} − (${sgn(c.an.E)}) = ${sgn(c.E)} V.` }
        : { q: `Half-cells: ${eT(c.an)} and ${eT(c.cat)}. How many electrons (n) are transferred in the balanced overall equation?`, a: c.n, tol: 0, unit: '', why: `${c.overall}: the LCM of ${c.cat.n} and ${c.an.n} is ${c.n}.` };
    }
    const k = TT.pick(['dG', 'rev', 'far', 'farT']);
    if (k === 'dG') { let c; do c = pair(); while (c.n === 1 && Math.random() < 0.7);
      return { q: `For the cell made from ${eT(c.an)} and ${eT(c.cat)}, calculate ΔG° in kJ mol⁻¹ for the overall reaction as balanced with whole-number coefficients (F = 96500 C mol⁻¹).`, a: c.dG, tol: 0.15, unit: 'kJ mol⁻¹', why: `E°cell = ${sgn(c.E)} V, n = ${c.n} (${c.overall}); ΔG° = −nFE° = −${c.n} × 96500 × ${c.E.toFixed(2)} ÷ 1000 = ${c.dG} kJ mol⁻¹.` }; }
    if (k === 'rev') { const c = pair(h => !!h.metal), givenAn = TT.rint(0, 1), [kn, un] = givenAn ? [c.an, c.cat] : [c.cat, c.an];
      return { q: `A cell has E°cell = ${sgn(c.E)} V. Its ${givenAn ? 'anode' : 'cathode'} is ${eT(kn)}. What is E° for the other half-cell, ${ec.eqText(un)}, in V?`, a: un.E, tol: 0.005, unit: 'V',
        why: givenAn ? `E°cell = E°(cathode) − E°(anode), so E°(cathode) = ${sgn(c.E)} + (${sgn(kn.E)}) = ${sgn(un.E)} V.` : `E°(anode) = E°(cathode) − E°cell = ${sgn(kn.E)} − ${sgn(c.E)} = ${sgn(un.E)} V.` }; }
    const [m, Ar, n] = TT.pick([['copper', 63.5, 2], ['silver', 107.9, 1], ['nickel', 58.7, 2], ['zinc', 65.4, 2], ['aluminium', 27.0, 3]]), I = TT.pick([0.25, 0.4, 0.5, 1.2, 2.0, 2.5]), min = TT.pick([10, 15, 20, 30, 45, 60]), Q = I * min * 60, mass = Q / (n * ec.F) * Ar;
    if (k === 'far') return { q: `A current of ${I} A is passed for ${min} minutes through a solution, depositing ${m} (Ar ${Ar}) by M${['', '⁺', '²⁺', '³⁺'][n]} + ${n === 1 ? '' : n}e⁻ → M. What mass of ${m} is deposited, in g? (F = 96500 C mol⁻¹)`, a: +mass.toFixed(4), tol: 0.002, unit: 'g',
      why: `Q = It = ${I} × ${min * 60} = ${Q} C; n(e⁻) = ${Q} ÷ 96500 = ${(Q / ec.F).toPrecision(3)} mol; n(${m}) = ÷ ${n}; mass = × ${Ar} = ${mass.toPrecision(3)} g.` };
    const tgt = +mass.toPrecision(3);
    return { q: `How many minutes must a current of ${I} A flow to deposit ${tgt} g of ${m} (Ar ${Ar}, M${['', '⁺', '²⁺', '³⁺'][n]} + ${n === 1 ? '' : n}e⁻ → M)? (F = 96500 C mol⁻¹)`, a: +(tgt / Ar * n * ec.F / I / 60).toFixed(3), tol: 0.1, unit: 'min',
      why: `n(${m}) = ${tgt} ÷ ${Ar}; × ${n} for moles of e⁻; Q = × 96500; t = Q ÷ ${I} = ${(tgt / Ar * n * ec.F / I).toPrecision(3)} s = ${(tgt / Ar * n * ec.F / I / 60).toPrecision(3)} min.` };
  };

  // ===== UI =====
  const fmtE = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
  const kj = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
  TT.tools.ecell = {
    name: 'Electrochemical cells', subject: 'Chemistry', level: 'JC1–2',
    blurb: 'Pick two half-cells from the data booklet: anode and cathode, E°cell, feasibility, the overall equation, ΔG° = −nFE° and a cell diagram with the electron flow.',
    mount(el) {
      const ix = eq => ec.DATA.findIndex(d => d[0] === eq), s = { a: ix('Zn^2+ + 2e^- = Zn'), b: ix('Cu^2+ + 2e^- = Cu') };
      const opts = cur => ec.DATA.map((d, i) => `<option value="${i}"${i === cur ? ' selected' : ''}>${TT.esc(ec.eqText(ec.half(i)))}  (E° = ${fmtE(d[1])} V)</option>`).join('');
      el.innerHTML = `<div class="ec-root"><style>
        .ec-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px}
        .ec-svg text{font:700 13px Nunito,sans-serif;fill:#14161f;text-anchor:middle}.ec-svg .ec-s{font-size:11px;fill:#4a5060}
        .ec-root select{font-size:16px;min-height:44px;width:100%;margin-bottom:8px}.ec-root .steps li{font-size:clamp(15px,1.7vw,18px)}
      </style>
      <div class="split"><div><svg class="ec-svg" id="ec-pic" viewBox="0 0 520 330" role="img" aria-label="Cell diagram"></svg><p class="note" id="ec-not" style="font-size:16px;opacity:1"></p></div>
      <div class="panel">
        <label for="ec-a"><b>Half-cell 1</b></label><select id="ec-a">${opts(s.a)}</select>
        <label for="ec-b"><b>Half-cell 2</b></label><select id="ec-b">${opts(s.b)}</select>
        <p class="big" id="ec-big" aria-live="polite"></p><ol class="steps" id="ec-w"></ol>
        <div class="card"><b>Challenge</b><p id="ec-q">Press New challenge.</p>
          <div class="row"><label for="ec-in" style="margin:0">Answer</label><input id="ec-in" inputmode="decimal" style="max-width:160px"><span id="ec-u"></span><button id="ec-chk">Check</button><button class="pri" id="ec-new">New challenge</button>${TT.levelSel('ec')}</div>
          <p id="ec-r" aria-live="polite"></p></div>
      </div></div><p class="note">${ec.source}</p></div>`;
      const $ = id => el.querySelector('#' + id);
      const draw = c => {
        const RED = '#c92a2a', BLUE = '#1c7ed6', GREY = '#868e96';
        const beaker = (x, h, role, col) => {
          const rod = h.metal ? `<rect x="${x - 9}" y="70" width="18" height="150" rx="3" fill="${h.metal === 'Cu' ? '#c87533' : '#adb5bd'}" stroke="#14161f" stroke-width="2"/><text x="${x + 30}" y="100">${h.metal}</text>`
            : `<rect x="${x - 4}" y="70" width="8" height="150" fill="#dee2e6" stroke="#14161f" stroke-width="2"/><text x="${x + 24}" y="100">Pt</text>`;
          return `<path d="M${x - 70} 130V270a8 8 0 0 0 8 8h124a8 8 0 0 0 8-8V130" fill="none" stroke="#14161f" stroke-width="2.5"/><rect x="${x - 68}" y="160" width="136" height="116" rx="6" fill="${col}" fill-opacity=".18"/>${rod}
            <text x="${x}" y="298" style="fill:${role === 'Anode' ? RED : BLUE}">${role} (${role === 'Anode' ? '−' : '+'}): ${role === 'Anode' ? 'oxidation' : 'reduction'}</text><text x="${x}" y="316" class="ec-s">E° = ${fmtE(h.E)} V</text>`;
        };
        let g = `<defs><marker id="ec-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="${RED}"/></marker></defs>`;
        g += beaker(130, c.an, 'Anode', GREY) + beaker(390, c.cat, 'Cathode', BLUE);
        g += `<path d="M130 70V30H230M290 30H390V70" fill="none" stroke="#14161f" stroke-width="2.5"/><circle cx="260" cy="30" r="22" fill="#fff" stroke="#14161f" stroke-width="2.5"/><text x="260" y="35">V</text><text x="260" y="70" class="ec-s">${c.E.toFixed(2)} V</text>`;
        g += `<path d="M200 225V110H320V225" fill="none" stroke="${GREY}" stroke-width="16" stroke-linejoin="round" opacity=".55"/><text x="260" y="102" class="ec-s">salt bridge</text>`;
        if (c.feasible) g += `<line x1="150" y1="18" x2="225" y2="18" stroke="${RED}" stroke-width="2.5" marker-end="url(#ec-ah)"/><line x1="295" y1="18" x2="370" y2="18" stroke="${RED}" stroke-width="2.5" marker-end="url(#ec-ah)"/><text x="188" y="13" style="fill:${RED}">e⁻</text><text x="332" y="13" style="fill:${RED}">e⁻</text>`;
        $('ec-pic').innerHTML = g;
        $('ec-pic').setAttribute('aria-label', `Cell: anode ${ec.eqText(c.an)}, cathode ${ec.eqText(c.cat)}, E°cell = ${c.E.toFixed(2)} V`);
      };
      const info = () => {
        if (s.a === s.b) { $('ec-big').textContent = 'Pick two different half-cells.'; $('ec-w').innerHTML = ''; $('ec-not').textContent = ''; $('ec-pic').innerHTML = ''; return; }
        const c = ec.cell(s.a, s.b), st = [];
        st.push(['The half-cell with the more positive E° is reduced: it is the cathode (+)', `${ec.eqText(c.cat)}  (E° = ${fmtE(c.cat.E)} V)`]);
        st.push(['The other is oxidised (its equation runs backwards): it is the anode (−)', `${ec.eqText(c.an)}  (E° = ${fmtE(c.an.E)} V)`]);
        st.push(['E°cell = E°(reduction) − E°(oxidation)', `E°cell = (${fmtE(c.cat.E)}) − (${fmtE(c.an.E)}) = ${fmtE(c.E)} V`]);
        st.push([c.n === c.cat.n && c.n === c.an.n ? `Both half-equations use ${c.n} electron${c.n > 1 ? 's' : ''}; add them and cancel` : `Scale both half-equations to ${c.n} electrons, add them and cancel`, c.overall]);
        st.push(['ΔG° = −nFE°', `ΔG° = −(${c.n})(96500)(${c.E.toFixed(2)}) J mol⁻¹ = ${kj(c.dG)} kJ mol⁻¹`]);
        st.push([c.feasible ? 'E°cell is positive (ΔG° negative), so the reaction is feasible under standard conditions. E° says nothing about how fast it goes.' : 'E°cell is 0, so there is no overall reaction under standard conditions.', '']);
        if (c.feasible) st.push(['Electrons flow through the wire from the anode to the cathode. Ions move through the salt bridge to keep each solution neutral.', '']);
        $('ec-big').textContent = `E°cell = ${fmtE(c.E)} V`;
        $('ec-w').innerHTML = st.map(([t, x]) => `<li>${TT.esc(t)}${x ? `<code>${TT.esc(x)}</code>` : ''}</li>`).join('');
        $('ec-not').textContent = 'Cell diagram: ' + c.diagram;
        draw(c);
      };
      $('ec-a').onchange = e => { s.a = +e.target.value; info(); };
      $('ec-b').onchange = e => { s.b = +e.target.value; info(); };
      let cq = null;
      $('ec-new').onclick = () => { cq = ec.makeQ(TT.level('ec')); $('ec-q').textContent = cq.q; $('ec-u').textContent = cq.unit; $('ec-in').value = ''; $('ec-r').textContent = ''; $('ec-in').focus(); };
      const check = () => {
        if (!cq) return; const ok = ec.ok(cq, $('ec-in').value);
        $('ec-r').textContent = (ok ? 'Correct! ' : `Not quite: the answer is ${cq.a} ${cq.unit}. `) + cq.why; $('ec-r').className = ok ? 'ok' : 'bad';
      };
      $('ec-chk').onclick = check; $('ec-in').onkeydown = e => { if (e.key === 'Enter') check(); };
      info();
    }
  };

  // Printable worksheet question (worksheet.js): number and unit, then the working.
  const wsNum = (q, x) => { const m = q.match(/to (\d) (d\.p|s\.f)\./), v = m ? (m[2] === 'd.p' ? (+x).toFixed(m[1]) : String(+(+x).toPrecision(m[1]))) : String(+(+x).toPrecision(4)); return v.replace(/^-/, '−'); }; // keep the rounding the question asks for
  const supE = s => s.replace(/(\d)e\+?(-?)(\d+)/g, (_, d, m, p) => d + ' × 10' + (m ? '⁻' : '') + [...p].map(x => '⁰¹²³⁴⁵⁶⁷⁸⁹'[x]).join('')); // why text can hold 3.60e+3
  TT.qmakers.ecell = { make: lv => { const c = TT.ec.makeQ(lv); return { q: c.q, a: `${wsNum(c.q, c.a)} ${c.unit}`.trim() + (c.why ? ' — ' + supE(c.why) : '') }; } };
})(globalThis.TT = globalThis.TT || {});
