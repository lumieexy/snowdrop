(TT => {
  // Relative atomic masses as printed on Singapore O-level data sheets.
  TT.moAR = { H: 1, He: 4, Li: 7, Be: 9, B: 11, C: 12, N: 14, O: 16, F: 19, Ne: 20, Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32, Cl: 35.5, Ar: 40, K: 39, Ca: 40,
    Sc: 45, Ti: 48, V: 51, Cr: 52, Mn: 55, Fe: 56, Co: 59, Ni: 59, Cu: 64, Zn: 65, Ga: 70, Ge: 73, As: 75, Se: 79, Br: 80, Kr: 84, Ag: 108, Sn: 119, I: 127, Ba: 137, Pb: 207 };
  TT.moNA = 6.02e23; TT.moRTP = 24;
  const r = x => +x.toPrecision(10);
  // 3 significant figures, the way answers are written in exams.
  TT.mo3 = x => !isFinite(x) ? '—' : Math.abs(x) >= 1e6 || (x && Math.abs(x) < 1e-3) ? TT.moSci(x) : String(+x.toPrecision(3));
  TT.moSci = x => { const e = Math.floor(Math.log10(Math.abs(x))), m = +(x / 10 ** e).toPrecision(3); return `${m} × 10${String(e).replace(/./g, d => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(d)])}`; };

  // "CuSO4.5H2O" -> { Mr: 250, counts, text }. Throws with a child-friendly message.
  TT.moCounts = f => {
    const c = {};
    String(f).replace(/\s+/g, '').split(/[.·•*]/).forEach(part => {
      const m = part.match(/^(\d*)(.*)$/), k = m[1] ? +m[1] : 1;
      if (!m[2]) throw new Error('Type a formula, like CaCO3.');
      const p = TT.parseFormula(m[2]);
      for (const e in p) c[e] = (c[e] || 0) + p[e] * k;
    });
    return c;
  };
  TT.moMr = f => {
    const c = TT.moCounts(f);
    for (const e in c) if (!(e in TT.moAR)) throw new Error(`No Ar for "${e}". Check the symbol (it is case sensitive).`);
    const Mr = r(Object.entries(c).reduce((a, [e, n]) => a + TT.moAR[e] * n, 0));
    return { Mr, counts: c, text: Object.entries(c).map(([e, n]) => `${n > 1 ? n + ' × ' : ''}${TT.moAR[e]} (${e})`).join(' + ') + ' = ' + Mr };
  };
  // Amount of substance from any one quantity. kind: 'mass' g | 'mol' | 'particles' | 'gas' dm³ at r.t.p.
  TT.moAmount = (kind, v, Mr) => {
    const n = kind === 'mass' ? v / Mr : kind === 'particles' ? v / TT.moNA : kind === 'gas' ? v / TT.moRTP : v;
    return { n: r(n), mass: r(n * Mr), particles: r(n * TT.moNA), gas: r(n * TT.moRTP) };
  };
  TT.moConc = (n, cm3, Mr) => ({ mol: r(n / (cm3 / 1000)), g: r(n / (cm3 / 1000) * Mr) });
  // Reacting amounts from a (possibly unbalanced) equation and the moles known for some reactants.
  // known: { speciesIndex: moles }. With two or more reactants known, the smallest n/coefficient limits.
  TT.moReact = (eq, known) => {
    const b = TT.balance(eq); if (b.error) return b;
    const idx = Object.keys(known).map(Number).filter(i => known[i] > 0);
    if (!idx.length) return { ...b, error: 'Give an amount for at least one substance.' };
    const ratios = idx.map(i => known[i] / b.coef[i]), k = Math.min(...ratios), lim = idx[ratios.indexOf(k)];
    return { ...b, k: r(k), limiting: lim, moles: b.coef.map(c => r(c * k)), excess: idx.filter(i => i !== lim && i < b.nL).map(i => ({ i, left: r(known[i] - b.coef[i] * k) })) };
  };
  TT.moPercent = (part, whole) => r(part / whole * 100);
  // The challenge checker: within 1% of the answer (3 s.f. answers pass).
  TT.moOk = (ans, v) => { v = parseFloat(v); return isFinite(v) && Math.abs(v - ans) <= Math.abs(ans) * 0.01; };
  // One challenge {q, a, work?} at level 1 Easy, 2 Medium (the original one-step question), 3 Hard (multi-step, exam style).
  TT.moQ = lv => {
    const Mr = f => TT.moMr(f).Mr, s3 = x => +x.toPrecision(3), f3 = TT.mo3;
    if (lv === 1) {
      const s = TT.pick(['H2O', 'CO2', 'O2', 'NaCl', 'MgO', 'CH4', 'N2', 'HCl']), M = Mr(s), n = TT.pick([1, 2, 0.5]), k = TT.rint(0, 3);
      const [q, a] = [[`How many moles are in ${r(n * M)} g of ${s}?`, n], [`What is the mass of ${n} mol of ${s} in g?`, n * M], [`What is the Mr of ${s}?`, M],
        [`What volume (dm³) does ${n} mol of a gas take up at r.t.p.?`, n * 24]][k];
      return { q, a: r(a) };
    }
    if (lv === 2) {
      const s = TT.pick(['H2O', 'CO2', 'NaCl', 'CaCO3', 'MgO', 'NaOH', 'H2SO4', 'O2', 'NH3', 'CuSO4']), M = Mr(s), n = TT.pick([0.1, 0.2, 0.25, 0.5, 2]), k = TT.rint(0, 3);
      const [q, a] = [[`How many moles are in ${r(n * M)} g of ${s}?`, n], [`What is the mass of ${n} mol of ${s} in g?`, n * M], [`What is the Mr of ${s}?`, M],
        [`What volume (dm³) does ${n} mol of a gas take up at r.t.p.?`, n * 24]][k];
      return { q, a: r(a) };
    }
    const k = TT.pick(['react', 'titre', 'yield', 'limit', 'water', 'ar']);
    // [equation, reactant, product, mol product per mol reactant, product is a gas]
    const RX = [['CaCO3 → CaO + CO2', 'CaCO3', 'CaO', 1], ['2Mg + O2 → 2MgO', 'Mg', 'MgO', 1], ['CuO + H2SO4 → CuSO4 + H2O', 'CuO', 'CuSO4', 1], ['2NaHCO3 → Na2CO3 + H2O + CO2', 'NaHCO3', 'Na2CO3', 0.5],
      ['Zn + 2HCl → ZnCl2 + H2', 'Zn', 'H2', 1, 1], ['2H2O2 → 2H2O + O2', 'H2O2', 'O2', 0.5, 1], ['Mg + 2HCl → MgCl2 + H2', 'Mg', 'H2', 1, 1], ['CaCO3 → CaO + CO2', 'CaCO3', 'CO2', 1, 1]];
    if (k === 'react' || k === 'yield') {
      const [eq, x, y, ratio, gas] = TT.pick(k === 'yield' ? RX.filter(e => !e[4]) : RX), mx = s3(TT.pick([0.05, 0.08, 0.12, 0.15, 0.2, 0.25, 0.3, 0.4]) * Mr(x)), ny = mx / Mr(x) * ratio;
      if (k === 'react') return gas
        ? { q: `${eq}. What volume of ${y} (dm³, r.t.p.) is made from ${mx} g of ${x}?`, a: ny * 24, work: `n(${x}) = ${mx} ÷ ${Mr(x)} = ${f3(mx / Mr(x))} mol; n(${y}) = ${f3(ny)} mol; volume = ${f3(ny)} × 24 = ${f3(ny * 24)} dm³.` }
        : { q: `${eq}. What mass of ${y} (g) is made from ${mx} g of ${x}?`, a: ny * Mr(y), work: `n(${x}) = ${mx} ÷ ${Mr(x)} = ${f3(mx / Mr(x))} mol; n(${y}) = ${f3(ny)} mol; mass = ${f3(ny)} × ${Mr(y)} = ${f3(ny * Mr(y))} g.` };
      const th = ny * Mr(y), got = s3(th * TT.rint(55, 95) / 100);
      return { q: `${eq}. ${mx} g of ${x} gave ${got} g of ${y}. What is the percentage yield (%)?`, a: got / th * 100, work: `Theoretical mass of ${y} = ${f3(mx / Mr(x))} × ${ratio === 1 ? '' : ratio + ' × '}${Mr(y)} = ${f3(th)} g; yield = ${got} ÷ ${f3(th)} × 100 = ${f3(got / th * 100)}%.` };
    }
    if (k === 'titre') {
      const [acid, p] = TT.pick([['HCl', 1], ['H2SO4', 2], ['HNO3', 1]]), base = TT.pick(['NaOH', 'KOH']), ca = TT.pick([0.1, 0.05, 0.2]), va = TT.rint(150, 300) / 10, nb = ca * va / 1000 * p;
      return { q: `25.0 cm³ of ${base} solution is exactly neutralised by ${va.toFixed(1)} cm³ of ${ca} mol/dm³ ${acid}. What is the concentration of the ${base} (mol/dm³)?`, a: nb / 0.025,
        work: `n(${acid}) = ${ca} × ${va.toFixed(1)}/1000 = ${f3(ca * va / 1000)} mol; ${p === 2 ? `the acid is dibasic, so n(${base}) = 2 × that = ` : `1 : 1, so n(${base}) = `}${f3(nb)} mol; concentration = ${f3(nb)} ÷ 0.0250 = ${f3(nb / 0.025)} mol/dm³.` };
    }
    if (k === 'limit') {
      const nMg = TT.pick([0.1, 0.15, 0.2, 0.25]); let nH; do nH = TT.pick([0.1, 0.2, 0.3, 0.4, 0.5, 0.6]); while (nH === 2 * nMg);
      const h2 = Math.min(nMg, nH / 2), lim = nMg < nH / 2 ? 'Mg' : 'HCl';
      return { q: `Mg + 2HCl → MgCl2 + H2. ${r(nMg * 24)} g of magnesium is added to ${r(nH / 2 * 1000)} cm³ of 2.00 mol/dm³ hydrochloric acid. What volume of hydrogen (dm³, r.t.p.) is made?`, a: h2 * 24,
        work: `n(Mg) = ${r(nMg * 24)} ÷ 24 = ${nMg} mol; n(HCl) = 2.00 × ${r(nH / 2)} = ${r(nH)} mol, which reacts with ${r(nH / 2)} mol Mg; so ${lim} is limiting, n(H2) = ${r(h2)} mol, volume = ${f3(h2 * 24)} dm³.` };
    }
    if (k === 'water') {
      const [f, n] = TT.pick([['CuSO4.5H2O', 5], ['MgSO4.7H2O', 7], ['Na2CO3.10H2O', 10], ['FeSO4.7H2O', 7], ['CaCl2.2H2O', 2]]), M = Mr(f);
      return { q: `What is the percentage by mass of water in ${f.replace('.', '·')} (%)?`, a: n * 18 / M * 100, work: `Mr = ${M}; water = ${n} × 18 = ${n * 18}; ${n * 18} ÷ ${M} × 100 = ${f3(n * 18 / M * 100)}%.` };
    }
    const [e, n] = [TT.pick(['Na', 'Mg', 'Al', 'Ca', 'Fe', 'Cu', 'Zn', 'K']), TT.pick([0.15, 0.25, 0.4, 0.75, 1.5])], m = s3(n * TT.moAR[e]);
    return { q: `${n} mol of a metal X has a mass of ${m} g. What is the relative atomic mass of X?`, a: m / n, work: `Ar = mass ÷ moles = ${m} ÷ ${n} = ${f3(m / n)} (so X is ${e}).` };
  };

  TT.tools.moles = {
    name: 'Mole calculator', subject: 'Chemistry', level: 'Sec 3–4', blurb: 'Mr, moles, gas volumes, concentration, reacting masses, limiting reagent and yield, with the working shown.',
    mount(el) {
      const TABS = { amt: 'Moles', conc: 'Concentration', rx: 'Reacting masses', yld: 'Yield & purity' };
      let tab = 'amt';
      el.innerHTML = `<style>.mo-out{font-size:18px}.mo-in{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.mo-in label{margin-top:4px}</style>
      <div class="split">
        <div class="panel">
          <div class="seg" role="group" aria-label="Calculation">${Object.entries(TABS).map(([k, v]) => `<button data-t="${k}">${v}</button>`).join('')}</div>
          <div id="mo-form"></div>
          <p class="note">Ar values from the O-level data sheet (Cl = 35.5, Cu = 64). 1 mol of any gas fills 24 dm³ at r.t.p.; 1 mol = 6.02 × 10²³ particles.</p>
        </div>
        <div class="panel">
          <div class="big" id="mo-big" aria-live="polite"></div>
          <ol class="steps mo-out" id="mo-steps"></ol>
          <div class="card"><b>Challenge</b><p id="mo-q">Press New question.</p>
            <label for="mo-a">Your answer (3 s.f.)</label><input id="mo-a" inputmode="decimal">
            <div class="row"><button class="pri" id="mo-new">New question</button>${TT.levelSel('mo')}<button id="mo-chk">Check</button></div><p id="mo-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), f3 = TT.mo3, num = id => parseFloat($(id).value);
      const inp = (id, label, val, extra = '') => `<div><label for="mo-${id}">${label}</label><input id="mo-${id}" value="${val}" ${extra}></div>`;
      const forms = {
        amt: `<div class="mo-in">${inp('f', 'Formula', 'CO2', 'autocapitalize="off" spellcheck="false"')}${inp('v', 'Amount', '4.4', 'inputmode="decimal"')}</div>
          <label for="mo-k">The amount is a</label><select id="mo-k"><option value="mass">mass in g</option><option value="mol">number of moles</option><option value="particles">number of particles</option><option value="gas">gas volume in dm³ (r.t.p.)</option></select>`,
        conc: `<div class="mo-in">${inp('f', 'Solute formula', 'NaOH', 'autocapitalize="off" spellcheck="false"')}${inp('m', 'Mass of solute (g)', '2', 'inputmode="decimal"')}${inp('vol', 'Volume of solution (cm³)', '250', 'inputmode="decimal"')}</div>`,
        rx: `${inp('eq', 'Equation (balanced for you)', 'Mg + HCl -> MgCl2 + H2', 'autocapitalize="off" spellcheck="false"')}<div class="mo-in" id="mo-masses"></div>
          <p class="note">Type a mass for one reactant, or for two to find the limiting reagent. Leave the others blank.</p>`,
        yld: `<div class="mo-in">${inp('th', 'Theoretical yield (g)', '5.6')}${inp('ac', 'Actual yield (g)', '4.2')}${inp('imp', 'Mass of impure sample (g)', '12.5')}${inp('pure', 'Mass of pure substance in it (g)', '10')}</div>`,
      };
      let given = { 0: '2.4', 1: '3.65' };
      const show = (big, steps) => { $('mo-big').textContent = big; $('mo-steps').innerHTML = steps.map(([t, c]) => `<li>${TT.esc(t)}${c ? `<code>${TT.esc(c)}</code>` : ''}</li>`).join(''); };
      const calc = () => {
        try {
          if (tab === 'amt') {
            const { Mr, text } = TT.moMr($('mo-f').value), k = $('mo-k').value, v = num('mo-v');
            if (!(v > 0)) throw new Error('Type a positive amount.');
            const a = TT.moAmount(k, v, Mr);
            if (![a.n, a.mass, a.particles, a.gas].every(Number.isFinite)) throw new Error('Type a smaller number.');
            const n = f3(a.n);
            const first = { mass: ['Moles = mass ÷ Mr', `n = ${v} ÷ ${Mr} = ${n} mol`], mol: ['You already have the moles', `n = ${n} mol`], particles: ['Moles = particles ÷ 6.02 × 10²³', `n = ${TT.moSci(v)} ÷ 6.02 × 10²³ = ${n} mol`], gas: ['Moles = volume ÷ 24 dm³', `n = ${v} ÷ 24 = ${n} mol`] }[k];
            show(`${n} mol of ${$('mo-f').value.trim()}`, [['Add up the Ar of every atom to get Mr', 'Mr = ' + text], first,
              ['Mass = moles × Mr', `m = ${n} × ${Mr} = ${f3(a.mass)} g`], ['Particles = moles × 6.02 × 10²³', `N = ${n} × 6.02 × 10²³ = ${TT.moSci(a.particles)}`],
              ['If it is a gas, volume at r.t.p. = moles × 24 dm³', `V = ${n} × 24 = ${f3(a.gas)} dm³ (${f3(a.gas * 1000)} cm³)`]]);
          } else if (tab === 'conc') {
            const { Mr, text } = TT.moMr($('mo-f').value), m = num('mo-m'), V = num('mo-vol');
            if (!(m > 0 && V > 0)) throw new Error('Type a positive mass and volume.');
            const n = m / Mr, c = TT.moConc(n, V, Mr);
            if (![n, c.mol].every(Number.isFinite)) throw new Error('Type a smaller number.');
            show(`${f3(c.mol)} mol/dm³`, [['Mr', 'Mr = ' + text], ['Moles of solute = mass ÷ Mr', `n = ${m} ÷ ${Mr} = ${f3(n)} mol`],
              ['Change cm³ to dm³: divide by 1000', `${V} cm³ = ${V / 1000} dm³`], ['Concentration = moles ÷ volume in dm³', `c = ${f3(n)} ÷ ${V / 1000} = ${f3(c.mol)} mol/dm³`],
              ['In g/dm³: multiply by Mr (or mass ÷ volume)', `${f3(c.mol)} × ${Mr} = ${f3(c.g)} g/dm³`]]);
          } else if (tab === 'rx') {
            const b = TT.balance($('mo-eq').value); if (b.error) throw new Error(b.error);
            const mrs = b.species.map(s => TT.moMr(s).Mr), box = $('mo-masses');
            const key = b.species.join(); if (box.dataset.k !== key) {
              box.dataset.k = key;
              box.innerHTML = b.species.slice(0, b.nL).map((s, i) => inp('g' + i, `Mass of ${TT.esc(s)} (g)`, given[i] ?? '', 'inputmode="decimal"')).join('');
              box.querySelectorAll('input').forEach((x, i) => x.oninput = () => { given[i] = x.value; calc(); });
            }
            const known = {}; b.species.slice(0, b.nL).forEach((_, i) => { const v = parseFloat(given[i]); if (v > 0) known[i] = v / mrs[i]; });
            const R = TT.moReact($('mo-eq').value, known); if (R.error) throw new Error(R.error);
            const steps = [['Balanced equation', R.text], ['Mr of each substance', b.species.map((s, i) => `${s} = ${mrs[i]}`).join(',  ')]];
            Object.keys(known).forEach(i => steps.push([`Moles of ${b.species[i]} = mass ÷ Mr`, `${given[i]} ÷ ${mrs[i]} = ${f3(known[i])} mol`]));
            if (Object.keys(known).length > 1) {
              steps.push(['Divide each by its number in the equation. The smallest runs out first.', Object.keys(known).map(i => `${b.species[i]}: ${f3(known[i])} ÷ ${R.coef[i]} = ${f3(known[i] / R.coef[i])}`).join(',  ')]);
              steps.push([`${b.species[R.limiting]} is the limiting reagent; the rest is in excess`, R.excess.map(x => `${b.species[x.i]} left over: ${f3(x.left)} mol = ${f3(x.left * mrs[x.i])} g`).join(',  ') || '']);
            }
            b.species.forEach((s, i) => { if (i >= b.nL) steps.push([`Mole ratio ${b.species[R.limiting]} : ${s} = ${R.coef[R.limiting]} : ${R.coef[i]}, then mass = moles × Mr`, `${f3(R.moles[i])} mol × ${mrs[i]} = ${f3(R.moles[i] * mrs[i])} g of ${s}`]); });
            const p = b.nL;
            show(`${f3(R.moles[p] * mrs[p])} g of ${b.species[p]}`, steps);
          } else {
            const th = num('mo-th'), ac = num('mo-ac'), im = num('mo-imp'), pu = num('mo-pure');
            if (!(th > 0 && im > 0)) throw new Error('Type positive masses.');
            if (![ac, pu].every(Number.isFinite)) throw new Error('Type a number in every box.');
            const y = TT.moPercent(ac, th), pr = TT.moPercent(pu, im);
            show(`Yield ${f3(y)}%, purity ${f3(pr)}%`, [['Percentage yield = actual ÷ theoretical × 100', `${ac} ÷ ${th} × 100 = ${f3(y)}%`],
              ['The yield is below 100% because some product is lost (filtering, transferring) or the reaction is incomplete', ''],
              ['Percentage purity = mass of pure substance ÷ mass of sample × 100', `${pu} ÷ ${im} × 100 = ${f3(pr)}%`]]
              .concat(y > 100 || pr > 100 ? [['Over 100% means the product is still wet or impure — check the numbers', '']] : []));
          }
        } catch (e) { show('Check the input', [[e.message, '']]); }
      };
      const setTab = t => {
        tab = t; $('mo-form').innerHTML = forms[t];
        el.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
        $('mo-form').querySelectorAll('input,select').forEach(x => x.oninput = calc);
        calc();
      };
      el.querySelectorAll('.seg button').forEach(b => b.onclick = () => setTab(b.dataset.t));
      // Challenge: TT.moQ makes it; Medium is the original one-step conversion.
      let cq = null;
      $('mo-new').onclick = () => {
        cq = TT.moQ(TT.level('mo')); $('mo-q').textContent = cq.q; $('mo-a').value = ''; $('mo-r').textContent = '';
      };
      $('mo-chk').onclick = () => {
        if (!cq) return;
        const ok = TT.moOk(cq.a, $('mo-a').value);
        $('mo-r').textContent = (ok ? 'Correct!' : `Not quite: the answer is ${f3(cq.a)}.`) + (cq.work ? ' ' + cq.work : ok ? '' : ' Use the steps on the Moles tab to see why.');
        $('mo-r').className = ok ? 'ok' : 'bad';
      };
      setTab('amt');
    }
  };

  // Printable worksheet question (worksheet.js): the unit is read from the question (Mr and Ar have none).
  const wsNum = (q, x) => { const m = q.match(/to (\d) (d\.p|s\.f)\./), v = m ? (m[2] === 'd.p' ? (+x).toFixed(m[1]) : String(+(+x).toPrecision(m[1]))) : String(+(+x).toPrecision(4)); return v.replace(/^-/, '−'); }; // keep the rounding the question asks for
  TT.qmakers.moles = { make: lv => { const c = TT.moQ(lv), u = /How many moles/.test(c.q) ? 'mol' : (c.q.match(/\((dm³|%|mol\/dm³|g)[,)]/) || c.q.match(/ in (g)\?$/) || [])[1] || ''; return { q: c.q, a: `${wsNum(c.q, c.a)}${u === '%' ? '%' : u ? ' ' + u : ''}` + (c.work ? ' — ' + c.work : '') }; } };
})(globalThis.TT = globalThis.TT || {});
