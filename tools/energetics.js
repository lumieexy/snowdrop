(TT => {
  // ===== Pure logic (TT.en), tested by checks/energetics.js =====
  const en = TT.en = TT.en || {};
  const SUB = s => String(s).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
  const num = v => (Math.round(v * 10) / 10).toString().replace('-', '−');
  const kj = v => (v > 0 ? '+' : '') + num(v); // "+178.3" or "−890.3"
  const co = c => c === 1 ? '' : c === 0.5 ? '½' : c === 1.5 ? '³⁄₂' : String(c);
  const side = list => list.map(([c, s]) => co(c) + SUB(s)).join(' + ');
  en.kj = kj;

  // Average bond energies, kJ mol⁻¹, as printed in the SEAB Chemistry Data Booklet for 8873, 9476 and 9813 (from 2026).
  en.BE = { 'H–H': 436, 'C–H': 410, 'C–C': 350, 'C=C': 610, 'C≡C': 840, 'C–O': 360, 'C=O': 740, 'C=O (CO₂)': 805, 'O–H': 460, 'O=O': 496,
    'N–H': 390, 'N≡N': 944, 'H–Cl': 431, 'Cl–Cl': 244, 'C–Cl': 340, 'Br–Br': 193, 'H–Br': 366, 'C–Br': 280, 'H–F': 562, 'F–F': 158 };
  en.beSource = 'Bond energies: SEAB A-Level Chemistry Data Booklet (average values, gaseous species).';
  en.thermoSource = 'ΔHf, ΔHc, ionisation energies and electron affinities: standard textbook values at 298 K (rounded); exam questions give their own data.';
  // Each side lists every bond in the molecules as [count, bond]. All species gaseous.
  en.bondRxns = [
    { eq: 'CH₄(g) + 2O₂(g) → CO₂(g) + 2H₂O(g)', broken: [[4, 'C–H'], [2, 'O=O']], formed: [[2, 'C=O (CO₂)'], [4, 'O–H']] },
    { eq: 'H₂(g) + Cl₂(g) → 2HCl(g)', broken: [[1, 'H–H'], [1, 'Cl–Cl']], formed: [[2, 'H–Cl']] },
    { eq: 'N₂(g) + 3H₂(g) → 2NH₃(g)', broken: [[1, 'N≡N'], [3, 'H–H']], formed: [[6, 'N–H']] },
    { eq: 'C₂H₄(g) + H₂(g) → C₂H₆(g)', broken: [[1, 'C=C'], [4, 'C–H'], [1, 'H–H']], formed: [[1, 'C–C'], [6, 'C–H']] },
    { eq: 'C₂H₄(g) + Br₂(g) → CH₂BrCH₂Br(g)', broken: [[1, 'C=C'], [4, 'C–H'], [1, 'Br–Br']], formed: [[1, 'C–C'], [4, 'C–H'], [2, 'C–Br']] },
    { eq: 'CH₄(g) + Cl₂(g) → CH₃Cl(g) + HCl(g)', broken: [[4, 'C–H'], [1, 'Cl–Cl']], formed: [[3, 'C–H'], [1, 'C–Cl'], [1, 'H–Cl']] },
    { eq: '2H₂(g) + O₂(g) → 2H₂O(g)', broken: [[2, 'H–H'], [1, 'O=O']], formed: [[4, 'O–H']] },
  ];
  const total = list => list.reduce((a, [n, b]) => a + n * en.BE[b], 0);
  en.bondCalc = r => {
    const B = total(r.broken), F = total(r.formed), dH = B - F, t = list => list.map(([n, b]) => `${n} × ${b} (${en.BE[b]})`).join(' + ');
    return { broken: B, formed: F, dH, steps: [`Bonds broken (energy in): ${t(r.broken)} = ${B} kJ`, `Bonds formed (energy out): ${t(r.formed)} = ${F} kJ`, `ΔH = bonds broken − bonds formed = ${B} − ${F} = ${kj(dH)} kJ mol⁻¹`] };
  };

  // Standard enthalpy changes of formation and combustion, kJ mol⁻¹ at 298 K.
  en.dHf = { 'CO2(g)': -393.5, 'H2O(l)': -285.8, 'CH4(g)': -74.8, 'C2H6(g)': -84.7, 'C2H4(g)': 52.3, 'C2H5OH(l)': -277.7, 'NO(g)': 90.3, 'NO2(g)': 33.2,
    'CaCO3(s)': -1206.9, 'CaO(s)': -635.1, 'SO2(g)': -296.8, 'SO3(g)': -395.7, 'Fe2O3(s)': -824.2, 'Al2O3(s)': -1675.7, 'NH3(g)': -46.1, 'HCl(g)': -92.3 };
  en.dHc = { 'C(s)': -393.5, 'H2(g)': -285.8, 'CH4(g)': -890.3, 'C2H6(g)': -1559.7, 'C2H4(g)': -1411.0, 'C2H5OH(l)': -1366.8, 'C3H8(g)': -2219.9, 'CO(g)': -283.0 };
  const ELEMENT = /^(O2|H2|N2|Cl2|Fe|Al|C|Mg|Na)\(/; // elements in their standard states: ΔHf = 0; O₂ also has ΔHc = 0
  en.hessRxns = [
    { mode: 'f', reac: [[1, 'CH4(g)'], [2, 'O2(g)']], prod: [[1, 'CO2(g)'], [2, 'H2O(l)']], base: 'C(s) + 2H₂(g) + 2O₂(g)' },
    { mode: 'f', reac: [[1, 'CaCO3(s)']], prod: [[1, 'CaO(s)'], [1, 'CO2(g)']], base: 'Ca(s) + C(s) + ³⁄₂O₂(g)' },
    { mode: 'f', reac: [[2, 'NO(g)'], [1, 'O2(g)']], prod: [[2, 'NO2(g)']], base: 'N₂(g) + 2O₂(g)' },
    { mode: 'f', reac: [[1, 'Fe2O3(s)'], [2, 'Al(s)']], prod: [[1, 'Al2O3(s)'], [2, 'Fe(s)']], base: '2Fe(s) + 2Al(s) + ³⁄₂O₂(g)' },
    { mode: 'f', reac: [[2, 'SO2(g)'], [1, 'O2(g)']], prod: [[2, 'SO3(g)']], base: '2S(s) + 3O₂(g)' },
    { mode: 'c', reac: [[1, 'C(s)'], [2, 'H2(g)']], prod: [[1, 'CH4(g)']], base: 'CO₂(g) + 2H₂O(l)', name: 'ΔHf of methane' },
    { mode: 'c', reac: [[3, 'C(s)'], [4, 'H2(g)']], prod: [[1, 'C3H8(g)']], base: '3CO₂(g) + 4H₂O(l)', name: 'ΔHf of propane' },
    { mode: 'c', reac: [[1, 'C2H4(g)'], [1, 'H2(g)']], prod: [[1, 'C2H6(g)']], base: '2CO₂(g) + 3H₂O(l)' },
    { mode: 'c', reac: [[1, 'C(s)'], [0.5, 'O2(g)']], prod: [[1, 'CO(g)']], base: 'CO₂(g)', name: 'ΔHf of carbon monoxide' },
  ];
  en.eqText = r => `${side(r.reac)} → ${side(r.prod)}`;
  const val = (sp, mode) => ELEMENT.test(sp) && !(mode === 'c' && sp in en.dHc) ? 0 : (mode === 'f' ? en.dHf : en.dHc)[sp];
  // Terms of a closed cycle: Σ c·v = 0. Each term {label, v, c}.
  en.hess = r => {
    const f = r.mode === 'f', table = f ? 'f' : 'c', sgn = f ? 1 : -1; // formation: products − reactants; combustion: reactants − products
    const items = [...r.reac.map(x => [...x, -sgn]), ...r.prod.map(x => [...x, sgn])].filter(([, s]) => val(s, table) !== undefined);
    const dH = items.reduce((a, [n, s, k]) => a + k * n * val(s, table), 0);
    const terms = [{ label: 'ΔHr', v: dH, c: 1 }, ...items.filter(([, s]) => val(s, table) !== 0).map(([n, s, k]) => ({ label: `ΔH${table}(${SUB(s)})`, v: val(s, table), c: -k * n }))];
    const sum = list => list.map(([n, s]) => `${co(n)}${n !== 1 ? '(' : ''}${kj(val(s, table))}${n !== 1 ? ')' : ''}`).join(' + ');
    const A = f ? r.prod : r.reac, B = f ? r.reac : r.prod;
    const sA = A.reduce((a, [n, s]) => a + n * val(s, table), 0), sB = B.reduce((a, [n, s]) => a + n * val(s, table), 0);
    const steps = f
      ? [`Route via the elements: ΔHr = ΣΔHf(products) − ΣΔHf(reactants). Elements in their standard states have ΔHf = 0.`,
        `ΣΔHf(products) = ${sum(r.prod)} = ${kj(sA)} kJ`, `ΣΔHf(reactants) = ${sum(r.reac)} = ${kj(sB)} kJ`, `ΔHr = (${kj(sA)}) − (${kj(sB)}) = ${kj(dH)} kJ mol⁻¹`]
      : [`Route via the combustion products: ΔHr = ΣΔHc(reactants) − ΣΔHc(products). O₂ has no enthalpy of combustion.`,
        `ΣΔHc(reactants) = ${sum(r.reac)} = ${kj(sA)} kJ`, `ΣΔHc(products) = ${sum(r.prod)} = ${kj(sB)} kJ`, `ΔHr = (${kj(sA)}) − (${kj(sB)}) = ${kj(dH)} kJ mol⁻¹`];
    return { dH, sA, sB, terms, steps };
  };
  en.bondTerms = r => {
    const net = {}; r.broken.forEach(([n, b]) => net[b] = (net[b] || 0) - n); r.formed.forEach(([n, b]) => net[b] = (net[b] || 0) + n);
    return [{ label: 'ΔHr', v: en.bondCalc(r).dH, c: 1 }, ...Object.entries(net).filter(([, c]) => c).map(([b, c]) => ({ label: `BE(${b})`, v: en.BE[b], c }))];
  };

  // Born–Haber cycles. Steps go from the elements to the gaseous ions; LE is computed so the cycle closes.
  en.solids = {
    NaCl: { dHf: -411, start: 'Na(s) + ½Cl₂(g)', steps: [
      ['ΔHat(Na)', 'Na(s) → Na(g)', 107, 'Na(g) + ½Cl₂(g)'], ['1st IE(Na)', 'Na(g) → Na⁺(g) + e⁻', 496, 'Na⁺(g) + e⁻ + ½Cl₂(g)'],
      ['ΔHat(Cl) = ½BE(Cl–Cl)', '½Cl₂(g) → Cl(g)', 122, 'Na⁺(g) + e⁻ + Cl(g)'], ['1st EA(Cl)', 'Cl(g) + e⁻ → Cl⁻(g)', -349, 'Na⁺(g) + Cl⁻(g)']] },
    MgO: { dHf: -602, start: 'Mg(s) + ½O₂(g)', steps: [
      ['ΔHat(Mg)', 'Mg(s) → Mg(g)', 148, 'Mg(g) + ½O₂(g)'], ['1st IE(Mg)', 'Mg(g) → Mg⁺(g) + e⁻', 738, 'Mg⁺(g) + e⁻ + ½O₂(g)'],
      ['2nd IE(Mg)', 'Mg⁺(g) → Mg²⁺(g) + e⁻', 1451, 'Mg²⁺(g) + 2e⁻ + ½O₂(g)'], ['ΔHat(O) = ½BE(O=O)', '½O₂(g) → O(g)', 248, 'Mg²⁺(g) + 2e⁻ + O(g)'],
      ['1st EA(O)', 'O(g) + e⁻ → O⁻(g)', -141, 'Mg²⁺(g) + e⁻ + O⁻(g)'], ['2nd EA(O)', 'O⁻(g) + e⁻ → O²⁻(g)', 798, 'Mg²⁺(g) + O²⁻(g)']] },
    MgCl2: { dHf: -641, start: 'Mg(s) + Cl₂(g)', steps: [
      ['ΔHat(Mg)', 'Mg(s) → Mg(g)', 148, 'Mg(g) + Cl₂(g)'], ['1st IE(Mg)', 'Mg(g) → Mg⁺(g) + e⁻', 738, 'Mg⁺(g) + e⁻ + Cl₂(g)'],
      ['2nd IE(Mg)', 'Mg⁺(g) → Mg²⁺(g) + e⁻', 1451, 'Mg²⁺(g) + 2e⁻ + Cl₂(g)'], ['2 × ΔHat(Cl) = BE(Cl–Cl)', 'Cl₂(g) → 2Cl(g)', 244, 'Mg²⁺(g) + 2e⁻ + 2Cl(g)'],
      ['2 × 1st EA(Cl)', '2Cl(g) + 2e⁻ → 2Cl⁻(g)', -698, 'Mg²⁺(g) + 2Cl⁻(g)']] },
  };
  en.bornHaber = key => {
    const S = en.solids[key], sum = S.steps.reduce((a, s) => a + s[2], 0), LE = S.dHf - sum;
    let h = 0; const levels = [{ h: 0, sp: S.start }, ...S.steps.map(s => ({ h: h += s[2], sp: s[3] }))];
    return { ...S, sum, LE, levels, terms: [{ label: `ΔHf(${SUB(key)})`, v: S.dHf, c: 1 }, ...S.steps.map(s => ({ label: s[0], v: s[2], c: -1 })), { label: `LE(${SUB(key)})`, v: LE, c: -1 }],
      working: [`Hess's law: ΔHf = (sum of the steps to the gaseous ions) + LE`, `Sum of steps = ${S.steps.map((s, i) => i ? (s[2] < 0 ? ' − ' : ' + ') + Math.abs(s[2]) : kj(s[2])).join('')} = ${kj(sum)} kJ`, `LE = ΔHf − sum = (${kj(S.dHf)}) − (${kj(sum)}) = ${kj(LE)} kJ mol⁻¹`] };
  };
  // Missing value i in a closed cycle Σ c·v = 0.
  en.solve = (terms, i) => -terms.reduce((a, t, j) => j === i ? a : a + t.c * t.v, 0) / terms[i].c;

  // ===== Practice questions =====
  // en.makeQ(lv) → {q, rows: [[label, value or '?', note?]], label, ans, unit, tol, steps}. Level 2 is the original "hide one term of a cycle".
  const cycleQ = (q, terms, steps, hide) => ({ q, steps, label: terms[hide].label, ans: en.solve(terms, hide), unit: 'kJ mol⁻¹', tol: 1,
    rows: terms.map((t, j) => [t.label, j === hide ? '?' : kj(t.v), Math.abs(t.c) !== 1 ? `× ${Math.abs(t.c)} in the cycle` : '']) });
  const kindQ = kind => {
    if (kind === 'bh') { const k = TT.pick(Object.keys(en.solids)), B = en.bornHaber(k); return [`Born–Haber cycle for ${SUB(k)}`, B.terms, B.working]; }
    if (kind === 'bond') { const r = TT.pick(en.bondRxns); return [r.eq + ' (bond energies)', en.bondTerms(r), en.bondCalc(r).steps]; }
    const r = TT.pick(en.hessRxns.filter(x => x.mode === kind)), H = en.hess(r);
    return [en.eqText(r), H.terms, H.steps];
  };
  en.ok = (P, v) => { v = parseFloat(String(v).replace(/[−–]/g, '-').replace(/\s/g, '')); return isFinite(v) && Math.abs(v - P.ans) <= Math.max(P.tol, Math.abs(P.ans) * 0.005); };
  en.makeQ = lv => {
    if (lv === 1) { const [q, t, st] = kindQ(TT.pick(['f', 'c', 'bond'])); return cycleQ(q, t, st, 0); }
    if (lv === 2) { const [q, t, st] = kindQ(TT.pick(['f', 'c', 'bond', 'bh', 'bh'])); return cycleQ(q, t, st, TT.rint(0, t.length - 1)); }
    const k = TT.pick(['bhIE', 'bondBE', 'rev', 'calN', 'calC', 'gibbs']);
    if (k === 'bhIE') { const key = TT.pick(Object.keys(en.solids)), B = en.bornHaber(key), idx = B.terms.map((t, j) => /IE|EA/.test(t.label) ? j : -1).filter(j => j > 0);
      return cycleQ(`Born–Haber cycle for ${SUB(key)}: the lattice energy is known; find the missing step`, B.terms, B.working, TT.pick(idx)); }
    if (k === 'bondBE') { const r = TT.pick(en.bondRxns), T = en.bondTerms(r); return cycleQ(r.eq + ' (bond energies): find the missing bond energy', T, en.bondCalc(r).steps, TT.rint(1, T.length - 1)); }
    if (k === 'rev') {
      const r = TT.pick(en.hessRxns), m = TT.pick([1, 2]), r2 = { ...r, reac: r.prod.map(([c, x]) => [c * m, x]), prod: r.reac.map(([c, x]) => [c * m, x]) }, H = en.hess(r2);
      return { ...cycleQ(`${en.eqText(r2)}  (note: ${m === 2 ? 'doubled and ' : ''}reversed)`, H.terms, H.steps, 0) };
    }
    if (k === 'calN') {
      const [acid, base] = TT.pick([['HCl', 'NaOH'], ['HNO₃', 'KOH'], ['HCl', 'KOH']]), V = TT.pick([25, 50]), c = TT.pick([1, 2]), n = V * c / 1000;
      const dT = +(TT.pick([6.2, 6.5, 6.7, 6.9]) * c).toFixed(1), Q = 2 * V * 4.18 * dT, ans = -Q / n / 1000;
      return { q: `${V}.0 cm³ of ${c}.00 mol dm⁻³ ${acid} is mixed with ${V}.0 cm³ of ${c}.00 mol dm⁻³ ${base}. The temperature rises by ${dT} °C. Find ΔH of neutralisation.`, label: 'ΔHneut', ans, unit: 'kJ mol⁻¹', tol: 0.6,
        rows: [['Total volume (density 1.00 g cm⁻³)', `${2 * V} cm³`], ['Specific heat capacity c', '4.18 J g⁻¹ K⁻¹'], ['ΔT', `${dT} K`], ['ΔHneut', '?']],
        steps: [`q = mcΔT = ${2 * V} × 4.18 × ${dT} = ${+Q.toFixed(1)} J`, `n(H₂O formed) = ${V}/1000 × ${c} = ${n} mol`, `ΔH = −q ÷ n = −${+Q.toFixed(1)} ÷ ${n} J mol⁻¹ = ${kj(ans)} kJ mol⁻¹ (exothermic, so negative)`] };
    }
    if (k === 'calC') {
      const [name, f, Mr, dHc] = TT.pick([['methanol', 'CH₃OH', 32, -726], ['ethanol', 'C₂H₅OH', 46, -1367], ['propan-1-ol', 'C₃H₇OH', 60, -2021]]), m = TT.pick([0.46, 0.6, 0.75, 0.92, 1.2]), mw = TT.pick([100, 150, 200]), eff = TT.pick([0.45, 0.55, 0.65]);
      const dT = +(eff * -dHc * 1000 * m / Mr / (mw * 4.18)).toFixed(1), Q = mw * 4.18 * dT, n = m / Mr, ans = -Q / n / 1000;
      return { q: `Burning ${m.toFixed(2)} g of ${name} (${f}, Mr ${Mr}) heats ${mw} g of water by ${dT} °C. Find the experimental ΔHc of ${name}.`, label: `ΔHc(${f})`, ans, unit: 'kJ mol⁻¹', tol: 1,
        rows: [['Mass of water heated', `${mw} g`], ['Specific heat capacity c', '4.18 J g⁻¹ K⁻¹'], ['ΔT', `${dT} K`], [`Mass of ${name} burned`, `${m.toFixed(2)} g`], [`ΔHc(${f})`, '?']],
        steps: [`q = mcΔT = ${mw} × 4.18 × ${dT} = ${+Q.toFixed(0)} J`, `n(${f}) = ${m.toFixed(2)} ÷ ${Mr} = ${n.toPrecision(3)} mol`, `ΔHc = −q ÷ n = ${kj(ans)} kJ mol⁻¹. It is less exothermic than the data-book value (${kj(dHc)}) because heat is lost to the surroundings.`] };
    }
    const [eq, dH, dS] = TT.pick([['CaCO₃(s) → CaO(s) + CO₂(g)', 178, 161], ['N₂O₄(g) → 2NO₂(g)', 57.2, 176], ['NH₄Cl(s) → NH₃(g) + HCl(g)', 176, 285], ['2NaHCO₃(s) → Na₂CO₃(s) + H₂O(g) + CO₂(g)', 129, 334]]);
    if (TT.rint(0, 1)) { const T = TT.pick([298, 400, 500, 800, 1200]), G = dH - T * dS / 1000;
      return { q: `${eq}: ΔH = ${kj(dH)} kJ mol⁻¹, ΔS = +${dS} J K⁻¹ mol⁻¹. Find ΔG at ${T} K.`, label: 'ΔG', ans: G, unit: 'kJ mol⁻¹', tol: 0.5, rows: [['ΔH', `${kj(dH)} kJ mol⁻¹`], ['ΔS', `+${dS} J K⁻¹ mol⁻¹`], ['T', `${T} K`], ['ΔG', '?']],
        steps: [`ΔG = ΔH − TΔS; change ΔS to kJ: ${dS / 1000} kJ K⁻¹ mol⁻¹`, `ΔG = ${dH} − ${T} × ${dS / 1000} = ${kj(G)} kJ mol⁻¹`, G < 0 ? 'Negative, so feasible at this temperature.' : 'Positive, so not feasible at this temperature.'] }; }
    const T = dH * 1000 / dS;
    return { q: `${eq}: ΔH = ${kj(dH)} kJ mol⁻¹, ΔS = +${dS} J K⁻¹ mol⁻¹. Above what temperature (in K) does the reaction become feasible?`, label: 'T', ans: T, unit: 'K', tol: 2, rows: [['ΔH', `${kj(dH)} kJ mol⁻¹`], ['ΔS', `+${dS} J K⁻¹ mol⁻¹`], ['T (ΔG = 0)', '?']],
      steps: ['Feasible when ΔG = ΔH − TΔS < 0, i.e. T > ΔH ÷ ΔS', `T = ${dH * 1000} J mol⁻¹ ÷ ${dS} J K⁻¹ mol⁻¹ = ${num(T)} K`] };
  };

  // ===== UI =====
  const CSS = `.en-root .seg button,.en-root .chip{min-height:44px}.en-root .chips{margin:4px 0 10px}
    .en-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px}
    .en-svg text{font:700 14px Nunito,sans-serif;fill:#14161f;text-anchor:middle}.en-svg .en-s{font-size:12px;fill:#4a5060}.en-svg .en-b{font-size:17px;font-weight:800}
    .en-eq{font:600 clamp(20px,2.6vw,28px)/1.3 Fredoka,sans-serif;margin:6px 0}.en-root input{font-size:20px;min-height:44px;max-width:180px}
    .en-root .steps li{font-size:clamp(15px,1.7vw,18px)}.en-hide{opacity:0;transition:opacity .4s}.en-show{opacity:1;transition:opacity .4s}`;
  const ARROW = `<defs><marker id="en-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="context-stroke"/></marker></defs>`;
  const arrow = (x1, y1, x2, y2, col, dash = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="3" marker-end="url(#en-ah)" ${dash ? 'stroke-dasharray="7 5"' : ''}/>`;
  const RED = '#c92a2a', BLUE = '#1c7ed6', GREEN = '#2b8a3e', GREY = '#868e96';

  TT.tools.energetics = {
    name: 'Energetics', subject: 'Chemistry', level: 'JC1–2',
    blurb: 'Enthalpy: energy level diagrams, Hess’s law cycles from formation or combustion data, bond energies and Born–Haber cycles, with a find-the-missing-value practice.',
    mount(el) {
      const TABS = [['lvl', 'Energy level diagrams'], ['hess', 'Hess’s law'], ['bond', 'Bond energies'], ['bh', 'Born–Haber'], ['prac', 'Practice']];
      el.innerHTML = `<div class="en-root"><style>${CSS}</style>
        <div class="seg" id="en-tabs" role="group" aria-label="Choose a topic">${TABS.map(([k, t]) => `<button data-k="${k}" aria-pressed="false">${t}</button>`).join('')}</div>
        <div id="en-body"></div><p class="note">${en.beSource} ${en.thermoSource}</p></div>`;
      const $ = id => el.querySelector('#' + id);
      const pic = (svg, label) => { $('en-pic').innerHTML = ARROW + svg; $('en-pic').setAttribute('aria-label', label); };
      const layout = (vb, panel) => `<div class="split"><div><svg class="en-svg" id="en-pic" viewBox="${vb}" role="img" aria-label="Diagram"></svg><p class="note" id="en-cap"></p></div><div class="panel">${panel}</div></div>`;
      const chips = (id, label, items, cur) => `<p style="margin:8px 0 2px;font-weight:800" id="${id}-l">${label}</p><div class="chips seg" id="${id}" role="group" aria-labelledby="${id}-l">${items.map(([v, t]) => `<button class="chip" data-v="${v}" aria-pressed="${v === String(cur)}">${t}</button>`).join('')}</div>`;
      const wire = (id, fn) => $(id).querySelectorAll('button').forEach(b => b.onclick = () => { $(id).querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.v); });
      const ol = lines => `<ol class="steps">${lines.map(s => `<li>${s}</li>`).join('')}</ol>`;

      // ---- 1. Energy level diagrams ----
      const lvlTab = () => {
        const R = [...en.hessRxns.filter(r => r.mode === 'f').map(r => [en.eqText(r), en.hess(r).dH]), ...en.bondRxns.slice(1, 3).map(r => [r.eq, en.bondCalc(r).dH])];
        let i = 0, cat = false;
        $('en-body').innerHTML = layout('0 0 520 340', `${chips('en-r', 'Reaction', R.map(([e], k) => [k, e]), 0)}
          <div class="row"><label><input type="checkbox" id="en-cat"> Show the catalysed pathway</label></div><p class="big" id="en-dh"></p><p id="en-why"></p>`);
        const draw = () => {
          const [eq, dH] = R[i], exo = dH < 0, d = Math.max(50, Math.min(150, Math.abs(dH) / 6)), yR = exo ? 130 : 130 + d, yP = exo ? 130 + d : 130;
          const top = Math.min(yR, yP) - 80, catTop = top + 40;
          const curve = t => `M70 ${yR}H150C215 ${yR} 220 ${t} 270 ${t}S325 ${yP} 390 ${yP}H490`;
          let g = `<line x1="50" y1="320" x2="50" y2="20" stroke="#14161f" stroke-width="2" marker-end="url(#en-ah)"/><line x1="50" y1="320" x2="505" y2="320" stroke="#14161f" stroke-width="2" marker-end="url(#en-ah)"/>
            <text x="28" y="170" transform="rotate(-90 28 170)">Enthalpy, H</text><text x="280" y="338" class="en-s">Reaction pathway</text>
            <path d="${curve(top)}" fill="none" stroke="#14161f" stroke-width="3"/>${cat ? `<path d="${curve(catTop)}" fill="none" stroke="${GREEN}" stroke-width="3" stroke-dasharray="8 5"/>` : ''}
            <text x="110" y="${yR - 10}" class="en-s">reactants</text><text x="415" y="${yP - 10}" class="en-s">products</text>
            ${arrow(455, yR, 455, yP + (exo ? -2 : 2), exo ? RED : BLUE)}<text x="470" y="${(yR + yP) / 2 + 5}" style="text-anchor:start;fill:${exo ? RED : BLUE}">ΔH</text>
            ${arrow(170, yR, 170, top + 3, GREY, 1)}<text x="185" y="${(yR + top) / 2}" style="text-anchor:start;fill:${GREY}">Ea</text>
            ${cat ? `<text x="270" y="${catTop + 22}" class="en-s" style="fill:${GREEN}">with catalyst: lower Ea, same ΔH</text>` : ''}
            <text x="280" y="20" class="en-b">${exo ? 'Exothermic: products lower than reactants' : 'Endothermic: products higher than reactants'}</text>`;
          pic(g, `${eq}: ${exo ? 'exothermic' : 'endothermic'}, ΔH = ${kj(dH)} kJ/mol`);
          $('en-dh').innerHTML = `ΔH = <span class="${exo ? 'bad' : 'ok'}" style="color:${exo ? RED : BLUE}">${kj(dH)} kJ mol⁻¹</span>`;
          $('en-why').textContent = exo ? 'Exothermic: energy is released to the surroundings, so the products have less enthalpy than the reactants and ΔH is negative. The temperature of the surroundings rises.'
            : 'Endothermic: energy is taken in from the surroundings, so the products have more enthalpy than the reactants and ΔH is positive. The temperature of the surroundings falls.';
          $('en-cap').textContent = 'Not to scale. Ea is the activation energy: the minimum energy colliding particles need to react. A catalyst gives an alternative pathway with a lower Ea; it does not change ΔH.';
        };
        wire('en-r', v => { i = +v; draw(); }); $('en-cat').onchange = e => { cat = e.target.checked; draw(); }; draw();
      };

      // ---- 2. Hess's law, step by step ----
      const hessTab = () => {
        let i = 0, step = 0;
        $('en-body').innerHTML = layout('0 0 520 320', `${chips('en-r', 'Cycle', en.hessRxns.map((r, k) => [k, (r.mode === 'f' ? 'ΔHf: ' : 'ΔHc: ') + (r.name || en.eqText(r))]), 0)}
          <div class="row"><button class="pri" id="en-next">Next step</button><button id="en-reset">Start again</button></div><div id="en-steps"></div>`);
        const draw = () => {
          const r = en.hessRxns[i], H = en.hess(r), f = r.mode === 'f', on = k => step >= k ? 'en-show' : 'en-hide';
          const L = [130, 70], Rt = [390, 70], B = [260, 250];
          const box = ([x, y], t, w = 220) => `<rect x="${x - w / 2}" y="${y - 22}" width="${w}" height="44" rx="10" fill="#f8f9fa" stroke="#495057" stroke-width="2"/><text x="${x}" y="${y + 5}">${t}</text>`;
          const rs = f ? [H.sB, H.sA] : [H.sA, H.sB]; // values on the reactant-side and product-side arrows
          let g = box(L, side(r.reac)) + box(Rt, side(r.prod)) + box(B, r.base, 260);
          g += arrow(242, 70, 278, 70, '#14161f') + `<text x="260" y="40" class="en-b">ΔHr = ${step >= 3 ? kj(H.dH) : '?'}</text>`;
          g += f ? `<g class="${on(1)}">${arrow(225, 228, 150, 95, BLUE)}<text x="120" y="170" style="fill:${BLUE}">ΣΔHf = ${kj(rs[0])}</text></g><g class="${on(2)}">${arrow(295, 228, 370, 95, RED)}<text x="400" y="170" style="fill:${RED}">ΣΔHf = ${kj(rs[1])}</text></g>`
            : `<g class="${on(1)}">${arrow(150, 95, 225, 228, BLUE)}<text x="120" y="170" style="fill:${BLUE}">ΣΔHc = ${kj(rs[0])}</text></g><g class="${on(2)}">${arrow(370, 95, 295, 228, RED)}<text x="400" y="170" style="fill:${RED}">ΣΔHc = ${kj(rs[1])}</text></g>`;
          g += `<text x="260" y="305" class="en-s">${f ? 'Both arrows point away from the elements: products − reactants' : 'Both arrows point to the combustion products: reactants − products'}</text>`;
          pic(g, `Hess cycle for ${en.eqText(r)}, ΔHr = ${kj(H.dH)} kJ/mol`);
          $('en-steps').innerHTML = ol(H.steps.slice(0, step + 1)) + (step >= 3 ? `<p class="big">ΔHr = ${kj(H.dH)} kJ mol⁻¹</p>` : '');
          $('en-cap').textContent = 'Hess’s law: the enthalpy change of a reaction is the same whichever route you take, so the direct arrow equals the indirect route.';
          $('en-next').disabled = step >= 3;
        };
        wire('en-r', v => { i = +v; step = 0; draw(); }); $('en-next').onclick = () => { step++; draw(); }; $('en-reset').onclick = () => { step = 0; draw(); }; draw();
      };

      // ---- 3. Bond energies ----
      const bondTab = () => {
        let i = 0;
        $('en-body').innerHTML = layout('0 0 520 300', `${chips('en-r', 'Reaction (all gases)', en.bondRxns.map((r, k) => [k, r.eq]), 0)}<div id="en-steps"></div>
          <p class="note">Bond energies are averages over many compounds, so this ΔH differs a little from one found with ΔHf data. They apply only to gases.</p>`);
        const draw = () => {
          const r = en.bondRxns[i], C = en.bondCalc(r), s = 140 / Math.max(C.broken, C.formed), y0 = 200, yT = y0 - C.broken * s, yP = yT + C.formed * s;
          const g = `<text x="260" y="24" class="en-b">${r.eq}</text>
            <line x1="40" y1="${y0}" x2="150" y2="${y0}" stroke="#14161f" stroke-width="3"/><text x="95" y="${y0 + 20}" class="en-s">reactants</text>
            <line x1="150" y1="${yT}" x2="370" y2="${yT}" stroke="${GREY}" stroke-width="2" stroke-dasharray="6 4"/><text x="260" y="${yT - 8}" class="en-s">separate gaseous atoms</text>
            <line x1="370" y1="${yP}" x2="480" y2="${yP}" stroke="#14161f" stroke-width="3"/><text x="425" y="${yP + 20}" class="en-s">products</text>
            ${arrow(150, y0, 150, yT + 3, BLUE)}<text x="160" y="${(y0 + yT) / 2}" style="text-anchor:start;fill:${BLUE}">broken +${C.broken}</text>
            ${arrow(370, yT, 370, yP - 3, RED)}<text x="360" y="${(yT + yP) / 2}" style="text-anchor:end;fill:${RED}">formed −${C.formed}</text>
            ${arrow(470, y0, 470, yP + (C.dH < 0 ? -3 : 3), C.dH < 0 ? RED : BLUE)}<text x="420" y="${Math.max(y0, yP) + 32}" class="en-b">ΔH = ${kj(C.dH)}</text>
            <line x1="150" y1="${y0}" x2="480" y2="${y0}" stroke="${GREY}" stroke-width="1" stroke-dasharray="3 4"/>`;
          pic(g, `${r.eq}: bonds broken ${C.broken}, formed ${C.formed}, ΔH ${kj(C.dH)} kJ/mol`);
          $('en-steps').innerHTML = ol(C.steps) + `<p class="big">ΔH = ${kj(C.dH)} kJ mol⁻¹</p>`;
          $('en-cap').textContent = 'Breaking bonds takes energy in (endothermic); making bonds gives energy out (exothermic).';
        };
        wire('en-r', v => { i = +v; draw(); }); draw();
      };

      // ---- 4. Born–Haber ----
      const bhTab = () => {
        let k = 'NaCl';
        $('en-body').innerHTML = layout('0 0 760 520', `${chips('en-r', 'Ionic solid', Object.keys(en.solids).map(x => [x, SUB(x)]), k)}
          <div class="scroll"><table id="en-tab"></table></div><div id="en-steps"></div>`);
        const draw = () => {
          // Not to scale: every step gets at least 50 px so small steps (an EA of −141) stay readable.
          const B = en.bornHaber(k), d = v => Math.sign(v) * (50 + Math.abs(v) * 0.03);
          let u = 0; const us = [0, ...B.steps.map(s => u += d(s[2]))], uF = d(B.dHf), hi = Math.max(...us), lo = Math.min(...us, uF);
          const sc = Math.min(1.6, 450 / (hi - lo)), Y = v => 40 + (hi - v) * sc, dx = 540 / B.steps.length, w = Math.min(170, 2 * dx - 14); // levels two steps apart never overlap
          let g = '';
          B.levels.forEach((l, j) => {
            const x = 20 + j * dx, y = Y(us[j]);
            g += `<line x1="${x}" y1="${y}" x2="${x + w}" y2="${y}" stroke="#495057" stroke-width="2"/><text x="${x + 2}" y="${y - 5}" style="text-anchor:start;font-size:14px;font-weight:700">${l.sp}</text>`;
            if (j) { const s = B.steps[j - 1], y0 = Y(us[j - 1]), up = s[2] > 0; g += arrow(x + 12, y0, x + 12, y + (up ? 2 : -2), up ? BLUE : RED) + `<text x="${x + 18}" y="${(y + y0) / 2 + 5}" class="en-s" style="text-anchor:start;fill:${up ? BLUE : RED}">${kj(s[2])}</text>`; }
          });
          const yF = Y(uF), yI = Y(us.at(-1));
          g += `<line x1="30" y1="${yF}" x2="750" y2="${yF}" stroke="#14161f" stroke-width="3"/><text x="40" y="${yF + 20}" style="text-anchor:start">${SUB(k)}(s)</text>`;
          g += arrow(16, Y(0), 16, yF - 2, RED) + `<text x="60" y="${yF - 6}" style="text-anchor:start;fill:${RED}">ΔHf ${kj(B.dHf)}</text>`;
          g += arrow(735, yI, 735, yF - 2, GREEN) + `<text x="728" y="${(yI + yF) / 2}" style="text-anchor:end;fill:${GREEN}" class="en-b">LE = ${kj(B.LE)}</text>`;
          pic(g, `Born–Haber cycle for ${k}: lattice energy ${kj(B.LE)} kJ/mol`);
          $('en-tab').innerHTML = `<tr><th>Step</th><th>Change</th><th>kJ mol⁻¹</th></tr>` + B.steps.map(s => `<tr><td>${s[0]}</td><td>${s[1]}</td><td>${kj(s[2])}</td></tr>`).join('') +
            `<tr><td>ΔHf(${SUB(k)})</td><td>${B.start} → ${SUB(k)}(s)</td><td>${kj(B.dHf)}</td></tr><tr><td><b>Lattice energy</b></td><td>${B.levels.at(-1).sp} → ${SUB(k)}(s)</td><td><b>${kj(B.LE)}</b></td></tr>`;
          $('en-steps').innerHTML = ol(B.working);
          $('en-cap').textContent = 'Not to scale. Up arrows are endothermic, down arrows exothermic. Lattice energy is the energy released when 1 mol of the solid forms from its gaseous ions. Its size grows with ionic charge and falls with ionic radius: compare MgO with NaCl.';
        };
        wire('en-r', v => { k = v; draw(); }); draw();
      };

      // ---- 5. Practice: find the missing value ----
      const pracTab = () => {
        let P = null;
        $('en-body').innerHTML = `<div class="panel wide"><div class="card"><b>Find the missing value</b><p class="en-eq" id="en-q"></p><div class="scroll"><table id="en-tab"></table></div>
          <div class="row"><label for="en-in" id="en-u">Missing value (kJ mol⁻¹)</label><input id="en-in" type="text" inputmode="decimal" autocomplete="off"><button class="pri" id="en-chk">Check</button><button id="en-work">Show working</button><button id="en-new">New question</button>${TT.levelSel('en')}</div>
          <p id="en-fb" aria-live="polite"></p><div id="en-steps"></div><details class="note tt-teacher"><summary>Answer (teacher)</summary><span id="en-ans"></span></details></div></div>`;
        const newQ = () => {
          P = en.makeQ(TT.level('en'));
          $('en-q').textContent = P.q; $('en-u').textContent = `Missing value (${P.unit})`; $('en-in').value = ''; $('en-fb').textContent = ''; $('en-fb').className = ''; $('en-steps').innerHTML = '';
          $('en-tab').innerHTML = `<tr><th>Quantity</th><th>Value</th></tr>` + P.rows.map(([l, v, n]) => `<tr><td>${TT.esc(l)}${n ? ` <span class="note">(${TT.esc(n)})</span>` : ''}</td><td>${v === '?' ? '<b>?</b>' : TT.esc(v)}</td></tr>`).join('');
          $('en-ans').textContent = `${P.label} = ${P.unit === 'K' ? num(P.ans) : kj(P.ans)} ${P.unit}`;
        };
        $('en-chk').onclick = () => {
          const v = parseFloat($('en-in').value.replace(/[−–]/g, '-').replace(/\s/g, '')), fb = $('en-fb');
          if (!isFinite(v)) { fb.textContent = 'Type a number, with its sign.'; fb.className = ''; return; }
          const ok = en.ok(P, v);
          fb.textContent = ok ? `Correct! ${$('en-ans').textContent}.` : (Math.abs(v + P.ans) <= Math.max(P.tol, Math.abs(P.ans) * 0.005) ? 'Check the sign: the size is right.' : 'Not quite. Draw the cycle and follow the arrows, or tap Show working.');
          fb.className = ok ? 'ok' : 'bad';
        };
        $('en-work').onclick = () => { $('en-steps').innerHTML = ol(P.steps) + `<p>So <b>${TT.esc($('en-ans').textContent)}</b></p>`; };
        $('en-new').onclick = newQ; newQ();
      };

      const tabs = { lvl: lvlTab, hess: hessTab, bond: bondTab, bh: bhTab, prac: pracTab };
      const go = k => { $('en-tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); tabs[k](); };
      $('en-tabs').querySelectorAll('button').forEach(b => b.onclick = () => go(b.dataset.k));
      go('lvl');
    }
  };

  // Printable worksheet question (worksheet.js): the data table becomes text lines under the equation.
  TT.qmakers.energetics = { make: lv => { const c = en.makeQ(lv), kJ = c.unit !== 'K', bare = c.rows.every(([, v]) => v === '?' || /^[+−-]?[\d.]+$/.test(v));
    const rows = c.rows.map(([l, v, n]) => `${l}${n ? ` (${n})` : ''} = ${v}`).join('\n');
    return { q: `Find the missing value (?)${bare ? `, all values in ${c.unit}` : ''}.\n${c.q}\n${rows}`, a: `${c.label} = ${kJ ? kj(c.ans) : num(c.ans)} ${c.unit} — ${c.steps.at(-1)}` }; } };
})(globalThis.TT = globalThis.TT || {});
