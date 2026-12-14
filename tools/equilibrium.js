(TT => {
  // ===== Pure logic (TT.eq), tested by checks/equilibrium.js =====
  const eq = TT.eq = TT.eq || {};
  const SUPS = n => String(n).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
  // 3 significant figures; very big or small numbers as a × 10ⁿ.
  eq.sf = (v, n = 3) => {
    if (!isFinite(v)) return '—'; if (v === 0) return '0';
    const e = Math.floor(Math.log10(Math.abs(v)));
    if (e >= 5 || e <= -4) { const m = v / 10 ** e; return `${(+m.toPrecision(n)).toString().replace('-', '−')} × 10${SUPS(e)}`; }
    return (+v.toPrecision(n)).toString().replace('-', '−');
  };
  const R = 8.314; // J K⁻¹ mol⁻¹

  // Species: [label, state, ν] with ν < 0 for reactants. K is a model Kc at T (illustrative except where marked), dH in kJ mol⁻¹.
  eq.rxns = {
    hi: { name: 'H₂ + I₂ ⇌ 2HI', sp: [['H₂', 'g', -1], ['I₂', 'g', -1], ['HI', 'g', 2]], dH: -9.4, K: 54, T: 698, note: 'Kc ≈ 54 at 698 K (measured).',
      ice: { n0: [1, 1, 0], V: 1, known: 2, nEq: 1.56, P: 1 } },
    nh3: { name: 'N₂ + 3H₂ ⇌ 2NH₃', sp: [['N₂', 'g', -1], ['H₂', 'g', -3], ['NH₃', 'g', 2]], dH: -92, K: 0.5, T: 700, note: 'Haber process. K here is a model value.',
      ice: { n0: [1, 3, 0], V: 1, known: 2, nEq: 0.4, P: 200 } },
    so3: { name: '2SO₂ + O₂ ⇌ 2SO₃', sp: [['SO₂', 'g', -2], ['O₂', 'g', -1], ['SO₃', 'g', 2]], dH: -197, K: 50, T: 900, note: 'Contact process. K here is a model value.',
      ice: { n0: [2, 1, 0], V: 1, known: 2, nEq: 1.8, P: 2 } },
    n2o4: { name: 'N₂O₄ ⇌ 2NO₂', sp: [['N₂O₄', 'g', -1], ['NO₂', 'g', 2]], dH: 57.2, K: 0.2, T: 330, note: 'Colourless N₂O₄, brown NO₂. K here is a model value.',
      ice: { n0: [1, 0], V: 2, known: 1, nEq: 0.4, P: 1 } },
    ester: { name: 'CH₃COOH + C₂H₅OH ⇌ CH₃COOC₂H₅ + H₂O', sp: [['CH₃COOH', 'l', -1], ['C₂H₅OH', 'l', -1], ['CH₃COOC₂H₅', 'l', 1], ['H₂O', 'l', 1]], dH: null, K: 4, T: 298, note: 'Kc ≈ 4 (measured). ΔH is close to zero.',
      ice: { n0: [1, 1, 0, 0], V: 1, known: 2, nEq: 0.667, P: null } },
  };
  eq.dn = r => r.sp.reduce((a, s) => a + s[2], 0);
  eq.dnGas = r => r.sp.reduce((a, s) => a + (s[1] === 'g' ? s[2] : 0), 0);
  eq.gaseous = r => r.sp.every(s => s[1] === 'g');
  // "mol⁻² dm⁶" from (mol dm⁻³)^Δn; Kp in (unit)^Δn.
  eq.unitsKc = dn => dn === 0 ? 'no units' : `mol${dn === 1 ? '' : SUPS(dn)} dm${SUPS(-3 * dn)}`;
  eq.unitsKp = (dn, u = 'atm') => dn === 0 ? 'no units' : u + (dn === 1 ? '' : SUPS(dn));
  eq.expr = (r, p) => {
    const t = list => list.map(s => (p ? `p(${s[0]})` : `[${s[0]}]`) + (Math.abs(s[2]) > 1 ? SUPS(Math.abs(s[2])) : '')).join('');
    return `${t(r.sp.filter(s => s[2] > 0))} / ${r.sp.filter(s => s[2] < 0).length > 1 ? `(${t(r.sp.filter(s => s[2] < 0))})` : t(r.sp.filter(s => s[2] < 0))}`;
  };
  eq.Q = (r, c) => r.sp.reduce((a, s, i) => a * c[i] ** s[2], 1);

  // ICE table from initial moles, the volume, and the equilibrium moles of one species.
  eq.ice = (r, { n0, V, known, nEq, P }) => {
    const nu = r.sp.map(s => s[2]), x = (nEq - n0[known]) / nu[known];
    const n = n0.map((v, i) => v + nu[i] * x);
    if (!(V > 0)) return { error: 'The volume must be more than zero.' };
    if (n.some(v => v < -1e-9)) return { error: 'That equilibrium amount would make another amount negative. Check the numbers.' };
    if (n.some((v, i) => v <= 1e-12 && nu[i] !== 0)) return { error: 'Every species must be present at equilibrium for K to have a value.' };
    const c = n.map(v => v / V), Kc = eq.Q(r, c), dn = eq.dn(r), s = r.sp, f = eq.sf;
    const steps = [`From ${s[known][0]}: change = ${f(nEq)} − ${f(n0[known])} = ${f(nEq - n0[known])} mol, so x = ${f(Math.abs(x))} mol (ratio ${s.map(t => Math.abs(t[2])).join(' : ')}).`,
      `Equilibrium moles: ${s.map((t, i) => `${t[0]} = ${f(n[i])}`).join(', ')}.`,
      `Concentrations (÷ ${f(V)} dm³): ${s.map((t, i) => `[${t[0]}] = ${f(c[i])}`).join(', ')} mol dm⁻³.`,
      `Kc = ${eq.expr(r)} = ${f(Kc)} ${dn === 0 ? '(no units)' : eq.unitsKc(dn)}.`];
    const out = { x, n, c, Kc, unitsKc: eq.unitsKc(dn), steps, change: nu.map(v => v * x) };
    if (eq.gaseous(r) && P > 0) {
      const nt = n.reduce((a, b) => a + b, 0), xf = n.map(v => v / nt), p = xf.map(v => v * P);
      out.Kp = eq.Q(r, p); out.p = p; out.xf = xf; out.nt = nt;
      steps.push(`Total moles = ${f(nt)}. Mole fractions: ${s.map((t, i) => `${t[0]} ${f(xf[i])}`).join(', ')}.`,
        `Partial pressures = mole fraction × ${f(P)}: ${s.map((t, i) => `p(${t[0]}) = ${f(p[i])}`).join(', ')}.`,
        `Kp = ${eq.expr(r, true)} = ${f(out.Kp)} ${dn === 0 ? '(no units)' : eq.unitsKp(dn, '[pressure unit]')}.`);
    }
    return out;
  };

  // Q vs K: which way does the system move?
  eq.direction = (Q, K) => Math.abs(Q / K - 1) < 0.005 ? 'equilibrium' : Q < K ? 'forward' : 'backward';
  eq.directionWhy = (Q, K) => ({ equilibrium: 'Q = K: the system is at equilibrium, so there is no net change.',
    forward: 'Q < K: there is too little product, so the forward reaction is favoured until Q rises to K.',
    backward: 'Q > K: there is too much product, so the backward reaction is favoured until Q falls to K.' })[eq.direction(Q, K)];

  // Extent ξ (mol dm⁻³) at equilibrium from concentrations c, by bisection: Q rises steadily with ξ.
  eq.equilibrate = (r, c, K) => {
    const nu = r.sp.map(s => s[2]); let lo = -Infinity, hi = Infinity;
    nu.forEach((v, i) => { if (v < 0) hi = Math.min(hi, c[i] / -v); else lo = Math.max(lo, -c[i] / v); });
    const at = x => c.map((v, i) => Math.max(1e-15, v + nu[i] * x));
    for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (eq.Q(r, at(m)) < K) lo = m; else hi = m; }
    return at((lo + hi) / 2);
  };
  // K at a new temperature (van 't Hoff).
  eq.Kat = (r, T) => r.dH == null ? r.K : r.K * Math.exp(-r.dH * 1000 / R * (1 / T - 1 / r.T));

  // Le Chatelier. change: 'add' (species i), 'remove' (species i), 'pUp', 'pDown', 'tUp', 'tDown', 'cat'.
  eq.shift = (r, change, i) => {
    const prod = i != null && r.sp[i][2] > 0, dng = eq.dnGas(r), name = i != null ? r.sp[i][0] : '';
    const side = d => d > 0 ? 'right' : 'left', fewer = dng < 0 ? 'right' : 'left';
    if (change === 'add') return { shift: prod ? 'left' : 'right', K: 'same', why: `Adding ${name} makes Q ${prod ? 'bigger' : 'smaller'} than K, so the position of equilibrium shifts ${prod ? 'left' : 'right'} to use up some of the added ${name}. K does not change.` };
    if (change === 'remove') return { shift: prod ? 'right' : 'left', K: 'same', why: `Removing ${name} makes Q ${prod ? 'smaller' : 'bigger'} than K, so the position of equilibrium shifts ${prod ? 'right' : 'left'} to replace some of it. K does not change.` };
    if (change === 'pUp' || change === 'pDown') {
      if (r.sp.every(s => s[1] !== 'g')) return { shift: 'none', K: 'same', why: 'There are no gases, so pressure has no effect on this equilibrium.' };
      if (dng === 0) return { shift: 'none', K: 'same', why: 'There are equal numbers of gas molecules on each side, so changing the pressure does not shift the position of equilibrium. All the concentrations change by the same factor and Q stays equal to K.' };
      const up = change === 'pUp', s = up ? fewer : (fewer === 'right' ? 'left' : 'right');
      return { shift: s, K: 'same', why: `${up ? 'Raising' : 'Lowering'} the pressure shifts the position of equilibrium to the side with ${up ? 'fewer' : 'more'} gas molecules (${s}), to ${up ? 'lower' : 'raise'} the pressure again. K does not change.` };
    }
    if (change === 'tUp' || change === 'tDown') {
      if (r.dH == null) return { shift: 'none', K: 'same', why: 'ΔH is close to zero, so changing the temperature hardly changes K or the position of equilibrium.' };
      const up = change === 'tUp', endoFwd = r.dH > 0, s = up === endoFwd ? 'right' : 'left';
      return { shift: s, K: s === 'right' ? 'up' : 'down', why: `The forward reaction is ${endoFwd ? 'endothermic' : 'exothermic'} (ΔH = ${r.dH > 0 ? '+' : '−'}${Math.abs(r.dH)} kJ mol⁻¹). ${up ? 'Raising' : 'Lowering'} the temperature favours the ${up ? 'endothermic' : 'exothermic'} direction, so the position shifts ${s} and K ${s === 'right' ? 'increases' : 'decreases'}. Temperature is the only change that alters K.` };
    }
    return { shift: 'none', K: 'same', why: 'A catalyst speeds up the forward and backward reactions equally. Equilibrium is reached sooner, but the position of equilibrium and K do not change.' };
  };
  // Apply a change to concentrations c at temperature T; returns the new start, the new K and T, and the new equilibrium.
  eq.apply = (r, c, T, change, i) => {
    let c1 = c.slice(), T1 = T;
    if (change === 'add') c1[i] += Math.max(0.3, c[i] * 0.6);
    if (change === 'remove') c1[i] *= 0.4;
    if (change === 'pUp' || change === 'pDown') c1 = c1.map((v, k) => r.sp[k][1] === 'g' ? v * (change === 'pUp' ? 2 : 0.5) : v);
    if (change === 'tUp') T1 += 50; if (change === 'tDown') T1 -= 50;
    const K = eq.Kat(r, T1);
    return { c1, T: T1, K, end: eq.equilibrate(r, c1, K) };
  };
  // Concentration–time curve: an exponential approach from c1 to end (every species moves in step, so the ratios stay stoichiometric).
  eq.curve = (c1, end, n = 40, rate = 1) => [...Array(n + 1).keys()].map(k => { const f = 1 - Math.exp(-k * rate * 6 / n); return c1.map((v, i) => v + (end[i] - v) * f); });

  // ===== Challenge: eq.makeQ(lv) → {q, a, o, why}, multiple choice; the right button is the option equal to a =====
  const uq = a => [...new Set(a)];
  const SH = { left: 'shifts left', right: 'shifts right', none: 'no shift' };
  eq.makeQ = lv => {
    const R = eq.rxns, f = eq.sf, key = TT.pick(Object.keys(R)), r = R[key];
    if (lv === 1) {
      if (TT.rint(0, 3) === 0) return { q: 'Which one of these changes the value of Kc?', a: 'changing the temperature', o: ['changing the temperature', 'adding a catalyst', 'adding more reactant', 'changing the pressure'], why: 'Only temperature changes K; the others only change the position or how fast equilibrium is reached.' };
      const i = TT.rint(0, r.sp.length - 1), ch = TT.pick(['add', 'remove']), S = eq.shift(r, ch, i);
      return { q: `${r.name}: some ${r.sp[i][0]} is ${ch === 'add' ? 'added' : 'removed'}. What happens to the position of equilibrium?`, a: SH[S.shift], o: Object.values(SH), why: S.why };
    }
    if (lv === 2) {
      const k = TT.pick(['shift', 'units', 'dir']);
      if (k === 'shift') { const ch = TT.pick(['pUp', 'pDown', 'tUp', 'tDown', 'cat']), S = eq.shift(r, ch), w = { pUp: 'the pressure is raised', pDown: 'the pressure is lowered', tUp: 'the temperature is raised', tDown: 'the temperature is lowered', cat: 'a catalyst is added' }[ch];
        return { q: `${r.name}${r.dH != null ? ` (ΔH = ${r.dH > 0 ? '+' : '−'}${Math.abs(r.dH)} kJ mol⁻¹)` : ''}: ${w}. What happens to the position of equilibrium?`, a: SH[S.shift], o: Object.values(SH), why: S.why }; }
      if (k === 'units') { const dn = eq.dn(r); return { q: `What are the units of Kc for ${r.name}?`, a: eq.unitsKc(dn), o: uq([eq.unitsKc(dn), ...[-2, -1, 0, 1, 2].map(eq.unitsKc)]).slice(0, 4), why: `Δn = ${dn} (products minus reactants), so the units are (mol dm⁻³)${dn === 0 ? '⁰: none' : SUPS(dn)}.` }; }
      const c = r.sp.map(() => TT.pick([0.2, 0.5, 1, 1.5, 2])), Q = eq.Q(r, c), d = eq.direction(Q, r.K), lab = { forward: 'net forward reaction', backward: 'net backward reaction', equilibrium: 'already at equilibrium' };
      return { q: `${r.name}, K = ${f(r.K)}. At one moment ${r.sp.map((s2, i) => `[${s2[0]}] = ${c[i]}`).join(', ')} mol dm⁻³. Which way does the system move?`, a: lab[d], o: Object.values(lab), why: `Q = ${eq.expr(r)} = ${f(Q)}. ${eq.directionWhy(Q, r.K)}` };
    }
    const k = TT.pick(['ice', 'kp', 'temp', 'rev', 'qk']);
    if (k === 'ice') {
      const rr = R[TT.pick(['hi', 'nh3', 'so3', 'n2o4', 'ester'])], nu = rr.sp.map(s2 => s2[2]), V = TT.pick([1, 2, 0.5, 0.25]);
      const n0 = nu.map(v => v < 0 ? TT.pick([1, 2, 3]) * -v : 0), lim = Math.min(...n0.map((v, i) => nu[i] < 0 ? v / -nu[i] : Infinity));
      const known = rr.sp.findIndex(s2 => s2[2] > 0), nEq = +(nu[known] * lim * TT.pick([0.2, 0.3, 0.4, 0.5, 0.6])).toPrecision(2), x = nEq / nu[known], I = eq.ice(rr, { n0, V, known, nEq, P: 1 }), u = eq.unitsKc(eq.dn(rr)), F = v => `${f(v)} ${u === 'no units' ? '(no units)' : u}`;
      const wrongV = eq.Q(rr, I.n), wrongS = rr.sp.reduce((a, s2, i) => a * I.c[i] ** Math.sign(s2[2]), 1);
      return { q: `${rr.name}: ${rr.sp.filter(s2 => s2[2] < 0).map(s2 => `${n0[rr.sp.indexOf(s2)]} mol of ${s2[0]}`).join(' and ')} are put in a ${V} dm³ flask. At equilibrium there are ${nEq} mol of ${rr.sp[known][0]}. What is Kc?`,
        a: F(I.Kc), o: uq([F(I.Kc), F(1 / I.Kc), F(wrongV), F(wrongS), F(I.Kc * 2)]).slice(0, 4), why: I.steps.join(' ') };
    }
    if (k === 'kp') {
      const rr = R[TT.pick(['n2o4', 'so3', 'nh3', 'hi'])], P = TT.pick([1, 2, 5, 10]), nu = rr.sp.map(s2 => s2[2]);
      const n0 = nu.map(v => v < 0 ? -v : 0), x = TT.pick([0.2, 0.25, 0.4, 0.5]), known = rr.sp.findIndex(s2 => s2[2] > 0), I = eq.ice(rr, { n0, V: 1, known, nEq: nu[known] * x, P });
      const u = eq.unitsKp(eq.dn(rr)), F = v => `${f(v)} ${u === 'no units' ? '(no units)' : u}`, wrongN = eq.Q(rr, I.xf);
      return { q: `${rr.name}: ${rr.sp.filter(s2 => s2[2] < 0).map(s2 => `${-s2[2]} mol of ${s2[0]}`).join(' and ')} reach equilibrium at a total pressure of ${P} atm, when ${f(nu[known] * x)} mol of ${rr.sp[known][0]} has formed. What is Kp?`,
        a: F(I.Kp), o: uq([F(I.Kp), F(1 / I.Kp), F(wrongN), F(I.Kp * P)]).slice(0, 4), why: I.steps.slice(-3).join(' ').replace('[pressure unit]', 'atm') };
    }
    if (k === 'temp') {
      const rr = R[TT.pick(['hi', 'nh3', 'so3', 'n2o4'])], up = TT.rint(0, 1), S = eq.shift(rr, up ? 'tUp' : 'tDown'), prod = rr.sp.find(s2 => s2[2] > 0)[0];
      const a = `Kc ${S.K === 'up' ? 'increases' : 'decreases'}; [${prod}] ${S.shift === 'right' ? 'increases' : 'decreases'}`;
      return { q: `${rr.name}, ΔH = ${rr.dH > 0 ? '+' : '−'}${Math.abs(rr.dH)} kJ mol⁻¹. The temperature is ${up ? 'raised' : 'lowered'} and the system reaches a new equilibrium. What happens?`, a,
        o: [`Kc increases; [${prod}] increases`, `Kc decreases; [${prod}] decreases`, `Kc stays the same; [${prod}] increases`, `Kc stays the same; [${prod}] decreases`], why: S.why };
    }
    if (k === 'rev') {
      const K = TT.pick([54, 4, 0.5, 50, 0.2, 2.5]), m = TT.pick(['rev', 'half', 'double', 'revHalf']), v = { rev: 1 / K, half: Math.sqrt(K), double: K * K, revHalf: 1 / Math.sqrt(K) }[m];
      const what = { rev: 'the reverse reaction', half: 'the same reaction with every coefficient halved', double: 'the same reaction with every coefficient doubled', revHalf: 'the reverse reaction with every coefficient halved' }[m];
      return { q: `For a reaction Kc = ${K} (units ignored here). What is Kc for ${what}, at the same temperature?`, a: f(v), o: uq([v, 1 / K, Math.sqrt(K), K * K, 1 / Math.sqrt(K), K / 2].map(v2 => f(v2))).slice(0, 5),
        why: m === 'rev' ? 'Reversing the equation inverts K: 1/K.' : m === 'half' ? 'Halving the coefficients takes the square root of K.' : m === 'double' ? 'Doubling the coefficients squares K.' : 'Reverse (1/K), then halve (square root): 1/√K.' };
    }
    const rr = R[TT.pick(['hi', 'nh3', 'n2o4', 'so3'])], K = rr.K, c = rr.sp.map(() => TT.pick([0.1, 0.25, 0.5, 1, 2])), Q = eq.Q(rr, c), d = eq.direction(Q, K);
    const lab = { forward: 'Q < K, so more products form', backward: 'Q > K, so more reactants form', equilibrium: 'Q = K, no net change' };
    return { q: `${rr.name}, Kc = ${f(K)} ${eq.unitsKc(eq.dn(rr))}. A mixture has ${rr.sp.map((s2, i) => `[${s2[0]}] = ${c[i]}`).join(', ')} mol dm⁻³. Work out Q: what happens next?`, a: lab[d], o: Object.values(lab), why: `Q = ${eq.expr(rr)} = ${f(Q)}. ${eq.directionWhy(Q, K)}` };
  };

  // ===== UI =====
  const CSS = `.eq-root .seg button,.eq-root .chip{min-height:44px}.eq-root .chips{margin:4px 0 10px}
    .eq-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px}
    .eq-svg text{font:700 13px Nunito,sans-serif;fill:#14161f;text-anchor:middle}
    .eq-root input[type=number]{font-size:18px;min-height:40px;width:6.5em}.eq-root td input{width:5.5em}
    .eq-root .steps li{font-size:clamp(15px,1.7vw,18px)}.eq-root input[type=range]{width:100%}`;
  const COLS = ['#1c7ed6', '#e8590c', '#2b8a3e', '#ae3ec9'];

  TT.tools.equilibrium = {
    name: 'Chemical equilibrium', subject: 'Chemistry', level: 'JC1–2',
    blurb: 'ICE tables for Kc and Kp with units, Q compared with K, and Le Chatelier’s principle on a live concentration–time graph.',
    mount(el) {
      const TABS = [['ice', 'ICE table: Kc and Kp'], ['q', 'Q and K'], ['lc', 'Le Chatelier']];
      el.innerHTML = `<div class="eq-root"><style>${CSS}</style>
        <div class="seg" id="eq-tabs" role="group" aria-label="Choose a topic">${TABS.map(([k, t]) => `<button data-k="${k}" aria-pressed="false">${t}</button>`).join('')}</div><div id="eq-body"></div>
        <div class="card"><b>Challenge</b><p id="eq-cq">Press New challenge.</p><div class="row" id="eq-co"></div><div class="row"><button class="pri" id="eq-new">New challenge</button>${TT.levelSel('eq')}</div><p id="eq-cr" aria-live="polite"></p></div></div>`;
      const $ = id => el.querySelector('#' + id), f = eq.sf;
      const chips = (id, label, items, cur) => `<p style="margin:8px 0 2px;font-weight:800" id="${id}-l">${label}</p><div class="chips seg" id="${id}" role="group" aria-labelledby="${id}-l">${items.map(([v, t]) => `<button class="chip" data-v="${v}" aria-pressed="${v === cur}">${t}</button>`).join('')}</div>`;
      const wire = (id, fn) => $(id).querySelectorAll('button').forEach(b => b.onclick = () => { $(id).querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); fn(b.dataset.v); });
      const rxnChips = (cur, only) => chips('eq-r', 'Reaction', Object.entries(eq.rxns).filter(([, r]) => !only || only(r)).map(([k, r]) => [k, r.name]), cur);

      // ---- 1. ICE table ----
      const iceTab = () => {
        let k = 'nh3';
        $('eq-body').innerHTML = `<div class="panel wide">${rxnChips(k)}<div class="card"><div class="scroll"><table id="eq-ice"></table></div>
          <div class="row"><label>Volume <input type="number" id="eq-V" min="0.01" step="0.1"> dm³</label><label id="eq-pl">Total pressure <input type="number" id="eq-P" min="0" step="0.1"></label>
          <label id="eq-ul">Unit <select id="eq-u"><option>atm</option><option>kPa</option><option>Pa</option></select></label></div>
          <p class="note">Type the initial amounts and the equilibrium amount of one species (pick it with the round button in its column). The rest is worked out.</p></div>
          <div class="card"><p class="big" id="eq-K"></p><ol class="steps" id="eq-steps"></ol></div></div>`;
        let S;
        const load = () => { const r = eq.rxns[k]; S = { ...r.ice, n0: r.ice.n0.slice(), u: 'atm' }; $('eq-V').value = S.V; $('eq-P').value = S.P ?? ''; build(); };
        const build = () => {
          const r = eq.rxns[k], gas = eq.gaseous(r);
          $('eq-pl').hidden = $('eq-ul').hidden = !gas;
          $('eq-ice').innerHTML = `<tr><th></th>${r.sp.map((s, i) => `<th><label><input type="radio" name="eq-kn" value="${i}" ${i === S.known ? 'checked' : ''}> ${s[0]}(${s[1]})</label></th>`).join('')}</tr>
            <tr><td><b>I</b>nitial / mol</td>${r.sp.map((s, i) => `<td><input type="number" min="0" step="0.1" data-n0="${i}" value="${S.n0[i]}" aria-label="Initial moles of ${s[0]}"></td>`).join('')}</tr>
            <tr><td><b>C</b>hange / mol</td>${r.sp.map((_, i) => `<td id="eq-c${i}"></td>`).join('')}</tr>
            <tr><td><b>E</b>quilibrium / mol</td>${r.sp.map((s, i) => `<td id="eq-e${i}">${i === S.known ? `<input type="number" min="0" step="0.01" id="eq-ne" value="${S.nEq}" aria-label="Equilibrium moles of ${s[0]}">` : ''}</td>`).join('')}</tr>
            <tr><td>Concentration / mol dm⁻³</td>${r.sp.map((_, i) => `<td id="eq-k${i}"></td>`).join('')}</tr>${gas ? `<tr><td>Partial pressure</td>${r.sp.map((_, i) => `<td id="eq-p${i}"></td>`).join('')}</tr>` : ''}`;
          $('eq-ice').querySelectorAll('[data-n0]').forEach(inp => inp.oninput = () => { S.n0[+inp.dataset.n0] = +inp.value; calc(); });
          $('eq-ice').querySelectorAll('[name=eq-kn]').forEach(rb => rb.onchange = () => { S.known = +rb.value; S.nEq = S.n0[S.known]; build(); });
          $('eq-ne').oninput = () => { S.nEq = +$('eq-ne').value; calc(); };
          calc();
        };
        const calc = () => {
          const r = eq.rxns[k], res = eq.ice(r, { ...S, V: +$('eq-V').value, P: +$('eq-P').value });
          if (res.error) { $('eq-K').innerHTML = `<span class="bad">${res.error}</span>`; $('eq-steps').innerHTML = ''; return; }
          r.sp.forEach((_, i) => {
            $('eq-c' + i).textContent = (res.change[i] > 0 ? '+' : '') + f(res.change[i]);
            if (i !== S.known) $('eq-e' + i).textContent = f(res.n[i]);
            $('eq-k' + i).textContent = f(res.c[i]); if ($('eq-p' + i)) $('eq-p' + i).textContent = res.p ? f(res.p[i]) + ' ' + S.u : '';
          });
          const u = $('eq-u').value, dn = eq.dn(r);
          $('eq-K').innerHTML = `Kc = ${f(res.Kc)} <small>${eq.unitsKc(dn)}</small>${res.Kp != null ? `<br>Kp = ${f(res.Kp)} <small>${eq.unitsKp(dn, u)}</small>` : ''}`;
          $('eq-steps').innerHTML = res.steps.map(s => `<li>${s.replace('[pressure unit]', u)}</li>`).join('');
        };
        wire('eq-r', v => { k = v; load(); }); $('eq-V').oninput = $('eq-P').oninput = calc;
        $('eq-u').onchange = () => { S.u = $('eq-u').value; calc(); }; load();
      };

      // ---- 2. Q and K ----
      const qTab = () => {
        let k = 'hi', c;
        $('eq-body').innerHTML = `<div class="split"><div><svg class="eq-svg" id="eq-pic" viewBox="0 0 520 170" role="img" aria-label="Q and K on a scale"></svg><p class="big" id="eq-dir"></p><p id="eq-why"></p></div>
          <div class="panel">${rxnChips(k)}<div id="eq-sl"></div><p class="note" id="eq-note"></p></div></div>`;
        const load = () => {
          const r = eq.rxns[k]; c = r.sp.map(s => s[2] < 0 ? 1 : 0.5);
          $('eq-sl').innerHTML = r.sp.map((s, i) => `<label for="eq-s${i}">[${s[0]}] = <b id="eq-v${i}"></b> mol dm⁻³</label><input type="range" id="eq-s${i}" min="0.05" max="3" step="0.05" value="${c[i]}">`).join('');
          r.sp.forEach((_, i) => $('eq-s' + i).oninput = e => { c[i] = +e.target.value; draw(); });
          $('eq-note').textContent = `${r.note} K = ${f(r.K)} ${eq.unitsKc(eq.dn(r))} at ${r.T} K.`; draw();
        };
        const draw = () => {
          const r = eq.rxns[k], Q = eq.Q(r, c), dir = eq.direction(Q, r.K), lg = v => Math.log10(v), lo = Math.min(lg(Q), lg(r.K)) - 1, hi = Math.max(lg(Q), lg(r.K)) + 1, X = v => 30 + (lg(v) - lo) / (hi - lo) * 460;
          r.sp.forEach((_, i) => $('eq-v' + i).textContent = f(c[i]));
          $('eq-pic').innerHTML = `<line x1="30" y1="90" x2="490" y2="90" stroke="#495057" stroke-width="3"/><text x="260" y="160">log scale</text>
            <line x1="${X(r.K)}" y1="50" x2="${X(r.K)}" y2="130" stroke="#2b8a3e" stroke-width="4"/><text x="${X(r.K)}" y="40" style="fill:#2b8a3e">K = ${f(r.K)}</text>
            <circle cx="${X(Q)}" cy="90" r="11" fill="#1c7ed6"/><text x="${X(Q)}" y="125" style="fill:#1c7ed6">Q = ${f(Q)}</text>
            ${dir === 'equilibrium' ? '' : `<line x1="${X(Q)}" y1="70" x2="${X(Q) + (dir === 'forward' ? 50 : -50)}" y2="70" stroke="#1c7ed6" stroke-width="3" marker-end="url(#eq-ah)"/>`}
            <defs><marker id="eq-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#1c7ed6"/></marker></defs>`;
          $('eq-dir').innerHTML = `Q = ${eq.expr(r)} = ${f(Q)}: <span class="${dir === 'equilibrium' ? 'ok' : ''}">${dir === 'forward' ? 'goes forward →' : dir === 'backward' ? '← goes backward' : 'at equilibrium'}</span>`;
          $('eq-why').textContent = eq.directionWhy(Q, r.K);
        };
        wire('eq-r', v => { k = v; load(); }); load();
      };

      // ---- 3. Le Chatelier ----
      const lcTab = () => {
        let k = 'n2o4', segs, T, K, c, rate;
        $('eq-body').innerHTML = `<div class="split"><div><svg class="eq-svg" id="eq-pic" viewBox="0 0 540 340" role="img" aria-label="Concentration against time"></svg><p class="note" id="eq-cap"></p></div>
          <div class="panel">${rxnChips(k)}<div class="row" id="eq-acts"></div><div class="card"><p class="big" id="eq-sh"></p><p id="eq-why"></p><p id="eq-qk" class="note"></p></div></div></div>`;
        const reset = () => {
          const r = eq.rxns[k]; T = r.T; K = r.K; rate = 1;
          const start = r.sp.map(s => s[2] < 0 ? 1 : 0), end = eq.equilibrate(r, start, K);
          segs = [eq.curve(start, end)]; c = end; acts(); draw();
          $('eq-sh').textContent = 'Reaching equilibrium'; $('eq-why').textContent = 'Starting from reactants only, the concentrations change until the forward and backward rates are equal. Then they stay constant: dynamic equilibrium.'; $('eq-qk').textContent = `K = ${f(K)} at ${T} K.`;
        };
        const acts = () => {
          const r = eq.rxns[k], b = [];
          r.sp.forEach((s, i) => b.push([`add:${i}`, `Add ${s[0]}`]));
          r.sp.filter(s => s[2] > 0).forEach(s => b.push([`remove:${r.sp.indexOf(s)}`, `Remove some ${s[0]}`]));
          if (eq.gaseous(r)) b.push(['pUp', 'Raise pressure'], ['pDown', 'Lower pressure']);
          if (r.dH != null) b.push(['tUp', 'Heat (+50 K)'], ['tDown', 'Cool (−50 K)']);
          b.push(['cat', 'Add a catalyst'], ['reset', 'Start again']);
          $('eq-acts').innerHTML = b.map(([v, t]) => `<button data-v="${v}">${t}</button>`).join('');
          $('eq-acts').querySelectorAll('button').forEach(x => x.onclick = () => act(x.dataset.v));
        };
        const act = v => {
          if (v === 'reset') return reset();
          const r = eq.rxns[k], [ch, si] = v.split(':'), i = si == null ? null : +si, S = eq.shift(r, ch, i);
          if (ch === 'cat') rate = 3;
          const A = eq.apply(r, c, T, ch, i), Q = eq.Q(r, A.c1);
          T = A.T; K = A.K; c = A.end;
          segs = [...segs, eq.curve(A.c1, A.end, 40, rate)].slice(-5);
          $('eq-sh').textContent = S.shift === 'none' ? 'No shift' : `Position shifts ${S.shift === 'right' ? 'right →' : '← left'}`;
          $('eq-why').textContent = S.why;
          $('eq-qk').textContent = `Just after the change: Q = ${f(Q)}, K = ${f(K)} at ${T} K. ${eq.directionWhy(Q, K)}`;
          draw();
        };
        const draw = () => {
          const r = eq.rxns[k], hist = segs.flat(), top = Math.max(...hist.flat()) * 1.1, X = j => 50 + j * 470 / (41 * 5), Y = v => 300 - v / top * 270;
          let g = `<line x1="50" y1="300" x2="525" y2="300" stroke="#14161f" stroke-width="2"/><line x1="50" y1="300" x2="50" y2="20" stroke="#14161f" stroke-width="2"/>
            <text x="290" y="330">time</text><text x="20" y="160" transform="rotate(-90 20 160)">concentration / mol dm⁻³</text>`;
          segs.slice(1).forEach((_, s) => { const e = (s + 1) * 41; g += `<line x1="${X(e)}" y1="20" x2="${X(e)}" y2="300" stroke="#adb5bd" stroke-dasharray="4 4"/>`; });
          r.sp.forEach((s, i) => {
            g += `<polyline fill="none" stroke="${COLS[i]}" stroke-width="3" points="${hist.map((p, j) => `${X(j).toFixed(1)},${Y(p[i]).toFixed(1)}`).join(' ')}"/>`;
            g += `<rect x="${60 + i * 120}" y="8" width="14" height="14" rx="3" fill="${COLS[i]}"/><text x="${80 + i * 120}" y="20" style="text-anchor:start">${s[0]}</text>`;
          });
          $('eq-pic').innerHTML = g;
          $('eq-cap').textContent = 'Each dashed line is a change you made. A sudden jump is the change itself; the smooth curve after it is the system responding.';
        };
        wire('eq-r', v => { k = v; reset(); }); reset();
      };

      const tabs = { ice: iceTab, q: qTab, lc: lcTab };
      const go = t => { $('eq-tabs').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === t)); tabs[t](); };
      $('eq-tabs').querySelectorAll('button').forEach(b => b.onclick = () => go(b.dataset.k));
      $('eq-new').onclick = () => {
        const Q = eq.makeQ(TT.level('eq')); $('eq-cq').textContent = Q.q; $('eq-cr').textContent = '';
        $('eq-co').innerHTML = TT.shuffle(Q.o).map(x => `<button data-o="${TT.esc(x)}">${TT.esc(x)}</button>`).join('');
        $('eq-co').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = b.dataset.o === Q.a; $('eq-cr').textContent = (ok ? 'Correct! ' : `No: ${Q.a}. `) + Q.why; $('eq-cr').className = ok ? 'ok' : 'bad'; });
      };
      go('ice');
    }
  };

  // Printable worksheet question (worksheet.js): multiple choice.
  TT.qmakers.equilibrium = { make: lv => { const c = TT.eq.makeQ(lv); return { q: c.q, a: String(c.a), choices: TT.shuffle([...new Set(c.o.map(String))]) }; } };
})(globalThis.TT = globalThis.TT || {});
