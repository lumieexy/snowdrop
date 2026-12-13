(TT => {
  // "Ca(OH)2" -> {Ca:1, O:2, H:2}
  TT.parseFormula = f => {
    let i = 0;
    const group = () => {
      const c = {};
      while (i < f.length && f[i] !== ')') {
        let part;
        if (f[i] === '(' || f[i] === '[') { i++; part = group(); if (f[i] !== ')' && f[i] !== ']') throw new Error(`A bracket in ${f} is not closed.`); i++; }
        else { const m = f.slice(i).match(/^[A-Z][a-z]?/); if (!m) throw new Error(`"${f[i]}" in ${f} is not an element symbol. Elements start with a capital letter.`); i += m[0].length; part = { [m[0]]: 1 }; }
        const n = f.slice(i).match(/^\d+/); const k = n ? +n[0] : 1; if (n) i += n[0].length;
        for (const e in part) c[e] = (c[e] || 0) + part[e] * k;
      }
      return c;
    };
    const c = group(); if (i < f.length) throw new Error(`Unexpected ")" in ${f}.`); return c;
  };

  // Balance by finding the null space of the element × species matrix with exact fractions.
  TT.balance = src => {
    try {
      const sides = src.replace(/\s+/g, '').split(/→|->|=|⇌|⟶/);
      if (sides.length !== 2 || !sides[0] || !sides[1]) return { error: 'Write reactants, an arrow, then products, like H2 + O2 -> H2O.' };
      const strip = s => s.replace(/^\d+(?=[A-Z(])/, ''); // ignore coefficients the user typed
      const L = sides[0].split('+').map(strip), R = sides[1].split('+').map(strip), sp = [...L, ...R];
      const counts = sp.map(TT.parseFormula), els = [...new Set(counts.flatMap(Object.keys))];
      const { F, sub, mul, div } = TT.F;
      const m = els.map(e => sp.map((_, j) => F((counts[j][e] || 0) * (j < L.length ? 1 : -1))));
      const n = sp.length; let row = 0; const piv = [];
      for (let c = 0; c < n && row < m.length; c++) {
        const p = m.findIndex((r, k) => k >= row && r[c].n !== 0); if (p < 0) continue;
        [m[row], m[p]] = [m[p], m[row]];
        const pv = m[row][c]; m[row] = m[row].map(x => div(x, pv));
        m.forEach((r, k) => { if (k !== row && r[c].n !== 0) { const f = r[c]; m[k] = r.map((x, j) => sub(x, mul(f, m[row][j]))); } });
        piv.push(c); row++;
      }
      const free = [...Array(n).keys()].filter(c => !piv.includes(c));
      if (free.length !== 1) return { error: free.length ? 'This reaction can be balanced in more than one way. Split it into separate reactions.' : 'This cannot be balanced. Check the formulas.' };
      const fc = free[0], x = Array(n).fill(null); x[fc] = F(1);
      piv.forEach((c, k) => x[c] = F(-m[k][fc].n, m[k][fc].d));
      const g = (a, b) => b ? g(b, a % b) : a, lcm = x.reduce((a, v) => a * v.d / g(a, v.d), 1);
      let co = x.map(v => v.n * lcm / v.d); const gg = co.reduce((a, b) => g(a, Math.abs(b)), 0); co = co.map(v => v / gg);
      if (co.some(v => v <= 0)) return { error: 'This cannot be balanced with these substances. Check the formulas.' };
      const tally = k => Object.fromEntries(els.map(e => [e, [0, 1].map(s => sp.reduce((a, _, j) => a + ((j < L.length) === !s ? (counts[j][e] || 0) * k[j] : 0), 0))]));
      const fmt = k => sp.map((s, j) => (k[j] > 1 ? k[j] : '') + s).reduce((a, s, j) => a + (j === 0 ? '' : j === L.length ? ' → ' : ' + ') + s, '');
      return { species: sp, nL: L.length, coef: co, elements: els, before: tally(sp.map(() => 1)), after: tally(co), text: fmt(co), start: fmt(sp.map(() => 1)) };
    } catch (e) { return { error: e.message }; }
  };

  const BANK = ['H2 + O2 -> H2O', 'Fe + O2 -> Fe2O3', 'C3H8 + O2 -> CO2 + H2O', 'Mg + HCl -> MgCl2 + H2', 'N2 + H2 -> NH3', 'Na + Cl2 -> NaCl', 'CH4 + O2 -> CO2 + H2O', 'Al + O2 -> Al2O3', 'Ca(OH)2 + HCl -> CaCl2 + H2O', 'Zn + HCl -> ZnCl2 + H2', 'KClO3 -> KCl + O2', 'NaOH + H2SO4 -> Na2SO4 + H2O'];
  TT.gens.balance = {
    name: 'Balancing equations', level: 'Sec 3–4', make() {
      const r = TT.balance(TT.pick(BANK)), j = TT.rint(0, r.species.length - 1), c = r.coef[j];
      return TT.mc(`In ${r.start.replace(/ /g, ' ')}, what number goes in front of ${r.species[j]} when balanced?`, c, [c + 1, c * 2, Math.max(1, c - 1), c + 2, 3]);
    }
  };

  TT.tools.balance = {
    name: 'Equation balancer', subject: 'Chemistry', level: 'Sec 3–4', blurb: 'Balance chemical equations and count every atom on each side.',
    mount(el) {
      el.innerHTML = `
      <div class="panel wide">
        <label for="bl-in">Type a reaction (use -> or =)</label>
        <div class="row"><input id="bl-in" class="mono" value="Fe + O2 -> Fe2O3" autocomplete="off" spellcheck="false"><button class="pri" id="bl-go">Balance</button></div>
        <div class="row chips">${BANK.slice(0, 8).map(e => `<button class="chip" data-e="${TT.esc(e)}">${TT.esc(e)}</button>`).join('')}</div>
        <div class="row"><label><input type="checkbox" id="bl-try"> Let me try first</label></div>
        <div id="bl-out" aria-live="polite"></div>
      </div>`;
      const $ = id => el.querySelector('#' + id);
      const table = (r, k) => `<div class="scroll"><table><thead><tr><th>Element</th><th>Left side</th><th>Right side</th><th></th></tr></thead><tbody>${r.elements.map(e => { const [a, b] = k[e]; return `<tr><td>${e}</td><td>${a}</td><td>${b}</td><td class="${a === b ? 'ok' : 'bad'}">${a === b ? 'balanced' : 'not equal'}</td></tr>`; }).join('')}</tbody></table></div>`;
      const show = () => {
        const r = TT.balance($('bl-in').value), o = $('bl-out');
        if (r.error) { o.innerHTML = `<p class="bad">${TT.esc(r.error)}</p>`; return; }
        if ($('bl-try').checked) {
          o.innerHTML = `<p>Type a number in front of each substance, then press Check.</p>
            <div class="row eqrow">${r.species.map((s, j) => `${j === r.nL ? '<span class="arrow">→</span>' : j ? '<span>+</span>' : ''}<span class="sp"><input type="number" min="1" max="20" value="1" data-j="${j}" aria-label="Number in front of ${TT.esc(s)}">${TT.esc(s)}</span>`).join('')}</div>
            <div class="row"><button class="pri" id="bl-chk">Check</button><button id="bl-show">Show answer</button></div><div id="bl-tab"></div>`;
          const check = () => {
            const k = [...o.querySelectorAll('input')].map(i => Math.max(1, +i.value || 1));
            const t = Object.fromEntries(r.elements.map(e => [e, [0, 1].map(s => r.species.reduce((a, sp, j) => a + ((j < r.nL) === !s ? (TT.parseFormula(sp)[e] || 0) * k[j] : 0), 0))]));
            const ok = r.elements.every(e => t[e][0] === t[e][1]);
            $('bl-tab').innerHTML = table(r, t) + `<p class="${ok ? 'ok' : 'bad'}">${ok ? 'Balanced! Every element has the same count on both sides.' : 'Not balanced yet. Fix the rows marked "not equal".'}</p>`;
          };
          $('bl-chk').onclick = check;
          $('bl-show').onclick = () => { $('bl-try').checked = false; show(); };
          return;
        }
        o.innerHTML = `
          <h3>1. Count the atoms as written</h3><p class="mono">${TT.esc(r.start)}</p>${table(r, r.before)}
          <h3>2. Add numbers in front until every row matches</h3><p>Only the big numbers in front change. Never change the small numbers inside a formula: that would make a different substance.</p>
          <p class="big mono ok">${TT.esc(r.text)}</p>${table(r, r.after)}`;
      };
      $('bl-go').onclick = show; $('bl-in').onkeydown = e => e.key === 'Enter' && show(); $('bl-try').onchange = show;
      el.querySelectorAll('.chip').forEach(b => b.onclick = () => { $('bl-in').value = b.dataset.e; show(); });
      show();
    }
  };
})(globalThis.TT = globalThis.TT || {});
