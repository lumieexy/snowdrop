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
            <div class="row"><button class="pri" id="mo-new">New question</button><button id="mo-chk">Check</button></div><p id="mo-r" aria-live="polite"></p></div>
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
            const a = TT.moAmount(k, v, Mr), n = f3(a.n);
            const first = { mass: ['Moles = mass ÷ Mr', `n = ${v} ÷ ${Mr} = ${n} mol`], mol: ['You already have the moles', `n = ${n} mol`], particles: ['Moles = particles ÷ 6.02 × 10²³', `n = ${TT.moSci(v)} ÷ 6.02 × 10²³ = ${n} mol`], gas: ['Moles = volume ÷ 24 dm³', `n = ${v} ÷ 24 = ${n} mol`] }[k];
            show(`${n} mol of ${$('mo-f').value.trim()}`, [['Add up the Ar of every atom to get Mr', 'Mr = ' + text], first,
              ['Mass = moles × Mr', `m = ${n} × ${Mr} = ${f3(a.mass)} g`], ['Particles = moles × 6.02 × 10²³', `N = ${n} × 6.02 × 10²³ = ${TT.moSci(a.particles)}`],
              ['If it is a gas, volume at r.t.p. = moles × 24 dm³', `V = ${n} × 24 = ${f3(a.gas)} dm³ (${f3(a.gas * 1000)} cm³)`]]);
          } else if (tab === 'conc') {
            const { Mr, text } = TT.moMr($('mo-f').value), m = num('mo-m'), V = num('mo-vol');
            if (!(m > 0 && V > 0)) throw new Error('Type a positive mass and volume.');
            const n = m / Mr, c = TT.moConc(n, V, Mr);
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
      // Challenge: one-step conversions with clean numbers.
      let ans = null;
      $('mo-new').onclick = () => {
        const s = TT.pick(['H2O', 'CO2', 'NaCl', 'CaCO3', 'MgO', 'NaOH', 'H2SO4', 'O2', 'NH3', 'CuSO4']), Mr = TT.moMr(s).Mr, n = TT.pick([0.1, 0.2, 0.25, 0.5, 2]), k = TT.rint(0, 3);
        const [q, a] = [[`How many moles are in ${r(n * Mr)} g of ${s}?`, n], [`What is the mass of ${n} mol of ${s} in g?`, n * Mr], [`What is the Mr of ${s}?`, Mr],
          [`What volume (dm³) does ${n} mol of a gas take up at r.t.p.?`, n * 24]][k];
        ans = r(a); $('mo-q').textContent = q; $('mo-a').value = ''; $('mo-r').textContent = '';
      };
      $('mo-chk').onclick = () => {
        if (ans == null) return;
        const v = parseFloat($('mo-a').value), ok = Math.abs(v - ans) <= Math.abs(ans) * 0.01;
        $('mo-r').textContent = ok ? 'Correct!' : `Not quite: the answer is ${f3(ans)}. Use the steps on the Moles tab to see why.`;
        $('mo-r').className = ok ? 'ok' : 'bad';
      };
      setTab('amt');
    }
  };
})(globalThis.TT = globalThis.TT || {});
