(TT => {
  // Specific heat capacities c [solid, liquid, gas] in J/(g °C) and latent heats L [fusion, vaporisation] in J/g.
  // shortcut: ethanol and naphthalene c and L are rounded textbook values; fine for curve shape and times, not for data-book work.
  TT.heSubs = {
    water: { name: 'Water', s: 'ice', l: 'water', g: 'steam', mp: 0, bp: 100, c: [2.1, 4.2, 2.0], L: [334, 2260], col: ['#8cc8ff', '#2f6fdb'] },
    ethanol: { name: 'Ethanol', s: 'solid ethanol', l: 'liquid ethanol', g: 'ethanol vapour', mp: -114, bp: 78, c: [1.0, 2.4, 1.4], L: [108, 841], col: ['#d7b4ff', '#7a3fd1'] },
    naphthalene: { name: 'Naphthalene', s: 'solid naphthalene', l: 'liquid naphthalene', g: 'naphthalene vapour', mp: 80, bp: 218, c: [1.3, 1.7, 1.5], L: [148, 337], col: ['#ffd59a', '#d9820b'] },
  };
  // Piecewise heating (to > from) or cooling (to < from) curve at a steady power P (W) for m grams.
  // Sloped parts take m·c·ΔT / P seconds; flat parts (changes of state) take m·L / P seconds.
  TT.heCurve = (key, { m = 50, P = 500, from, to } = {}) => {
    const S = TT.heSubs[key]; from ??= S.mp - 20; to ??= S.bp + 20;
    const segs = []; let t = 0, T = from;
    const add = (phase, T1, J) => { if (J <= 0) return; const d = J / P; segs.push({ phase, t0: t, t1: t + d, T0: T, T1, J }); t += d; T = T1; };
    const STATE = ['solid', 'liquid', 'gas'];
    if (to > from) {
      let p = from < S.mp ? 0 : from < S.bp ? 1 : 2;
      for (;;) {
        const edge = [S.mp, S.bp, Infinity][p], target = Math.min(edge, to);
        add(STATE[p], target, m * S.c[p] * (target - T));
        if (to > edge) { add(['melting', 'boiling'][p], edge, m * S.L[p]); p++; } else break;
      }
    } else if (to < from) {
      let p = from > S.bp ? 2 : from > S.mp ? 1 : 0;
      for (;;) {
        const edge = [-Infinity, S.mp, S.bp][p], target = Math.max(edge, to);
        add(STATE[p], target, m * S.c[p] * (T - target));
        if (to < edge) { add(['freezing', 'condensing'][p - 1], edge, m * S.L[p - 1]); p--; } else break;
      }
    }
    return { segs, total: t, from, to };
  };
  // Where the curve is at time t: temperature, phase and how far through that segment (0–1).
  TT.heAt = (curve, t) => {
    const s = curve.segs.find(g => t <= g.t1) || curve.segs.at(-1);
    if (!s) return { T: curve.from, phase: 'solid', f: 0, seg: null };
    const f = s.t1 > s.t0 ? Math.max(0, Math.min(1, (t - s.t0) / (s.t1 - s.t0))) : 1;
    return { T: s.T0 + (s.T1 - s.T0) * f, phase: s.phase, f, seg: s };
  };

  const FLAT = { melting: 1, boiling: 1, freezing: 1, condensing: 1 };
  const WHY = (S, ph, cool) => ({
    solid: cool ? `The ${S.s} loses heat: its particles vibrate more slowly about fixed positions, so the temperature falls.` : `The ${S.s} gains heat: its particles vibrate faster about fixed positions, so the temperature rises.`,
    melting: `Flat line at the melting point, ${S.mp} °C. Solid and liquid are both present. The heat taken in is used to overcome the forces of attraction holding the particles in fixed positions, not to make them move faster, so the temperature stays constant until all the solid has melted.`,
    liquid: cool ? `The ${S.l} loses heat: its particles slow down, so the temperature falls.` : `The ${S.l} gains heat: its particles slide past each other faster, so the temperature rises.`,
    boiling: `Flat line at the boiling point, ${S.bp} °C. Liquid and gas are both present. The heat taken in is used to overcome the remaining forces of attraction so the particles can escape as a gas, so the temperature stays constant. This flat part is longer than melting: far more energy is needed to separate the particles completely.`,
    gas: cool ? `The ${S.g} loses heat: its particles move more slowly, so the temperature falls.` : `The ${S.g} gains heat: its particles move faster and spread out, so the temperature rises.`,
    condensing: `Flat line at ${S.bp} °C. Gas and liquid are both present. As particles come together, forces of attraction form and heat is given out. This heat balances the heat lost to the surroundings, so the temperature stays constant until all the gas has condensed.`,
    freezing: `Flat line at the freezing point, ${S.mp} °C (the same as the melting point). Liquid and solid are both present. As particles settle into fixed positions, forces of attraction form and heat is given out, so the temperature stays constant until all the liquid has frozen.`,
  })[ph];

  const HE_MED = [
    () => { const k = TT.pick(Object.keys(TT.heSubs)), sub = TT.heSubs[k], m = TT.pick([20, 40, 50, 100]), P = TT.pick([200, 250, 400, 500]), J = m * sub.L[0];
      const a = +(J / P).toFixed(1); return [`${m} g of ${sub.s} at its melting point (${sub.mp} °C) is heated at ${P} W. Its latent heat of fusion is ${sub.L[0]} J/g. How long does it take to melt completely?`, a + ' s', [a, +(P / J).toFixed(3), +(J / P / 2).toFixed(1), +(m * P / sub.L[0]).toFixed(1)].map(v => v + ' s')]; },
    () => ['Why does the temperature stay constant while water boils?', 'the heat is used to overcome forces of attraction between particles', ['the heat is used to overcome forces of attraction between particles', 'the heater stops supplying heat', 'the particles stop moving', 'the thermometer has reached its limit']],
    () => ['On a heating curve for water, which flat part is longer?', 'boiling: separating particles completely needs more energy', ['boiling: separating particles completely needs more energy', 'melting: solids are harder to change', 'they are always equal']],
    () => { const k = TT.pick(Object.keys(TT.heSubs)), sub = TT.heSubs[k], T = TT.pick([sub.mp - 10, Math.round((sub.mp + sub.bp) / 2), sub.bp + 10]);
      return [`${sub.name} melts at ${sub.mp} °C and boils at ${sub.bp} °C. What state is it in at ${T} °C?`, T < sub.mp ? 'solid' : T < sub.bp ? 'liquid' : 'gas', ['solid', 'liquid', 'gas']]; },
    () => ['A liquid is cooling. Its temperature stays at 80 °C for 4 minutes. What is happening?', 'it is freezing and giving out heat', ['it is freezing and giving out heat', 'it is boiling', 'it has stopped losing heat', 'its particles are moving faster']],
    () => ['The heater power is doubled. What happens to the length of the flat parts?', 'they are halved', ['they are halved', 'they double', 'they stay the same', 'they disappear']],
  ];
  const HE_EASY = [
    () => { const T = TT.pick([-10, 25, 60, 110]); return [`Water melts at 0 °C and boils at 100 °C. What state is water in at ${T} °C?`, T < 0 ? 'solid (ice)' : T < 100 ? 'liquid (water)' : 'gas (steam)', ['solid (ice)', 'liquid (water)', 'gas (steam)'], 'Below 0 °C it is ice, between 0 °C and 100 °C it is water, above 100 °C it is steam.']; },
    () => ['On a heating curve, what does a flat part show?', 'a change of state', ['a change of state', 'the heater is off', 'the substance is cooling', 'nothing is happening'], 'While a substance melts or boils its temperature stays the same.'],
    () => { const [p, a] = TT.pick([['melting', 'solid to liquid'], ['boiling', 'liquid to gas'], ['freezing', 'liquid to solid'], ['condensing', 'gas to liquid']]); return [`What change of state is ${p}?`, a, ['solid to liquid', 'liquid to gas', 'liquid to solid', 'gas to liquid'], `${p[0].toUpperCase() + p.slice(1)} is ${a}.`]; },
    () => ['Ice is heated steadily. What happens to its temperature while it is melting?', 'it stays at 0 °C', ['it stays at 0 °C', 'it keeps rising', 'it falls', 'it jumps to 100 °C'], 'The heat is used to change the state, so the temperature stays at the melting point.'],
  ];
  // Specific heat capacity and latent heat, Q = mcΔT and Q = mL, with water's values (J/g).
  const HE_HARD = [
    () => { const W = TT.heSubs.water, m = TT.pick([20, 50, 80, 150]), T0 = TT.pick([-20, -15, -10, -5]), T1 = TT.pick([20, 30, 40, 60]);
      const a1 = m * W.c[0] * -T0, a2 = m * W.L[0], a3 = m * W.c[1] * T1, a = Math.round(a1 + a2 + a3);
      return [`How much heat is needed to turn ${m} g of ice at ${T0} °C into water at ${T1} °C? (c of ice 2.1 J/(g °C), c of water 4.2 J/(g °C), latent heat of fusion 334 J/g)`, a + ' J', [a, Math.round(a1 + a3), Math.round(a2), Math.round(a1 + a2 + m * W.c[0] * T1)].map(v => v + ' J'),
        `Warm the ice: ${m} × 2.1 × ${-T0} = ${Math.round(a1)} J. Melt it: ${m} × 334 = ${a2} J. Warm the water: ${m} × 4.2 × ${T1} = ${Math.round(a3)} J. Total ${a} J.`]; },
    () => { const m = TT.pick([20, 40, 50, 100]), T0 = TT.pick([20, 25, 40, 60]), P = TT.pick([400, 500, 800, 1000]), J1 = m * 4.2 * (100 - T0), J2 = m * 2260, a = Math.round((J1 + J2) / P);
      return [`A ${P} W heater is put in ${m} g of water at ${T0} °C. Ignoring heat losses, how long does it take to boil all the water away? (c = 4.2 J/(g °C), latent heat of vaporisation 2260 J/g; answer to the nearest second)`, a + ' s', [a, Math.round(J2 / P), Math.round(J1 / P), Math.round((m * 4.2 * 100 + J2) / P)].map(v => v + ' s'),
        `Heat to 100 °C: ${m} × 4.2 × ${100 - T0} = ${Math.round(J1)} J. Boil: ${m} × 2260 = ${J2} J. Time = ${Math.round(J1 + J2)} ÷ ${P} ≈ ${a} s.`]; },
    () => { const P = TT.pick([50, 60, 100, 120]), t = TT.pick([150, 200, 300, 400]), m = TT.pick([25, 40, 60, 75]), a = Math.round(P * t / m);
      return [`A ${P} W immersion heater is switched on in a funnel of melting ice for ${t} s. ${m} g of water drips out. Ignoring heat from the room, what is the specific latent heat of fusion of ice? (nearest J/g)`, a + ' J/g', [a, Math.round(m / (P * t) * 1e4), Math.round(P * t * m / 1000), Math.round(P / m * 10)].map(v => v + ' J/g'),
        `Heat supplied = Pt = ${P} × ${t} = ${P * t} J. L = Q ÷ m = ${P * t} ÷ ${m} ≈ ${a} J/g.`]; },
    () => { const k = TT.pick(Object.keys(TT.heSubs)), S = TT.heSubs[k], a = +(S.L[1] / S.L[0]).toFixed(1);
      return [`${S.name} is heated at a steady rate. Its latent heats are ${S.L[0]} J/g (fusion) and ${S.L[1]} J/g (vaporisation). How many times longer is the boiling flat part than the melting flat part?`, a + ' times', [a, +(S.L[0] / S.L[1]).toFixed(2), +((S.L[1] - S.L[0]) / 100).toFixed(1), 1].map(v => v + ' times'),
        `Each flat part lasts mL ÷ P, so the ratio is ${S.L[1]} ÷ ${S.L[0]} ≈ ${a}.`]; },
    () => ['Ice is melting at 0 °C. What happens to its internal energy?', 'it increases: the potential energy of the particles increases', ['it increases: the potential energy of the particles increases', 'it stays the same, because the temperature is constant', 'it increases: the particles move faster', 'it decreases, because forces of attraction are broken'],
      'The temperature (average kinetic energy) is constant, but heat is going in, so the potential energy of the particles rises as they move apart.'],
    () => ['Two beakers hold equal masses of water and of ethanol at room temperature. Each is heated at the same rate. Which rises in temperature faster, and why?', 'ethanol: it has a lower specific heat capacity', ['ethanol: it has a lower specific heat capacity', 'water: it has a higher specific heat capacity', 'they rise equally fast', 'ethanol: it has a lower boiling point'],
      'ΔT = Q ÷ (mc). Ethanol\'s c (2.4 J/(g °C)) is smaller than water\'s (4.2), so the same heat raises its temperature more.'],
  ];
  // Challenge question [question, answer, options, why] at level 1 Easy, 2 Medium (today's set), 3 Hard.
  TT.heQ = lv => { const q = TT.pick(lv === 1 ? HE_EASY : lv === 3 ? HE_HARD : HE_MED)(); q[1] = String(q[1]); return q; };
  TT.heQ.check = (q, choice) => String(choice) === q[1];

  // Mixing hot and cold water with ice. No heat is lost to the surroundings. c = 4.2 J/(g °C); latent heat of fusion is the tool's own water value.
  // Balance: mh·c·(th − T) + mc·c·(tc − T) = mi·Lf + mi·c·T. If that gives T below 0 °C, not all the ice melts: T = 0 °C and the ice left is what is not melted.
  const hmR1 = x => Math.round(x * 10) / 10;
  TT.mixNums = (mh, th, mc, tc, mi) => {
    const c = 4.2, Lf = TT.heSubs.water.L[0];
    const T = (mh * c * th + mc * c * tc - mi * Lf) / ((mh + mc + mi) * c);
    if (T >= 0 || mi === 0) {
      const Tf = Math.max(0, T);
      const lost = mh * c * (th - Tf) + (tc > Tf ? mc * c * (tc - Tf) : 0);
      const gained = mi * Lf + mi * c * Tf + (Tf > tc ? mc * c * (Tf - tc) : 0);
      return { Tf: hmR1(Tf), iceLeft: mi === 0 ? 0 : 0, melted: mi, all: true, lost: Math.round(lost), gained: Math.round(gained) };
    }
    const R = mh * c * th + mc * c * tc, melted = R / Lf;
    return { Tf: 0, iceLeft: hmR1(mi - melted), melted: hmR1(melted), all: false, lost: Math.round(R), gained: Math.round(melted * Lf) };
  };
  let thermoShown = [0, 0], thermoRun = 0;
  const HT_HTML = `
    <div class="split"><div>
      ${TT.slide('ht-mx-mh', 'Hot water, mass (g)', 50, 500, 10, 200)}
      ${TT.slide('ht-mx-th', 'Hot water, temperature (°C)', 30, 100, 1, 80)}
      ${TT.slide('ht-mx-mc', 'Cold water, mass (g)', 0, 500, 10, 200)}
      ${TT.slide('ht-mx-tc', 'Cold water, temperature (°C)', 0, 30, 1, 10)}
      ${TT.slide('ht-mx-ice', 'Ice at 0 °C, mass (g)', 0, 300, 10, 0)}
    </div><div>
      <svg id="ht-mx-therm" viewBox="0 0 240 230" role="img" aria-label="Two thermometers" style="width:100%;max-width:260px"></svg>
      <svg id="ht-mx-bars" style="margin-top:8px" viewBox="0 0 320 130" role="img" aria-label="Energy given out and taken in" style="width:100%;max-width:340px"></svg>
      <ul class="facts" id="ht-mx-facts"></ul>
      <p class="note">No heat is lost to the surroundings. Simple model.</p>
    </div></div>`;
  const htMount = sec => {
    const $ = id => sec.querySelector('#' + id), v = id => +$(id).value;
    const therm = (a, b) => {
      const col = (x, t0, lab) => { const t = Math.max(0, t0); return `<rect x="${x - 8}" y="${200 - t * 1.6}" width="16" height="${t * 1.6}" fill="${lab === 'hot' ? '#d6336c' : '#3653d4'}"/>
        <rect x="${x - 12}" y="30" width="24" height="170" fill="none" stroke="#14161f" stroke-width="2"/><circle cx="${x}" cy="208" r="12" fill="${lab === 'hot' ? '#d6336c' : '#3653d4'}" stroke="#14161f" stroke-width="2"/>
        <text x="${x}" y="20" text-anchor="middle" font-size="13" font-weight="700">${t.toFixed(1)} °C</text>`; };
      return col(70, a, 'hot') + col(170, b, 'cold');
    };
    const paint = () => { $('ht-mx-therm').innerHTML = therm(thermoShown[0], thermoShown[1]); };
    const animateTo = (ta, tb) => {
      const id = ++thermoRun, a0 = thermoShown[0], b0 = thermoShown[1], t0 = performance.now();
      if (globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { thermoShown = [ta, tb]; paint(); return; }
      const step = now => { if (id !== thermoRun) return; const k = Math.min(1, (now - t0) / 900); thermoShown = [a0 + (ta - a0) * k, b0 + (tb - b0) * k]; paint(); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    };
    const draw = () => {
      const mh = v('ht-mx-mh'), th = v('ht-mx-th'), mc = v('ht-mx-mc'), tc = v('ht-mx-tc'), mi = v('ht-mx-ice');
      TT.setOut(sec, 'ht-mx-mh', mh + ' g'); TT.setOut(sec, 'ht-mx-th', th + ' °C'); TT.setOut(sec, 'ht-mx-mc', mc + ' g'); TT.setOut(sec, 'ht-mx-tc', tc + ' °C'); TT.setOut(sec, 'ht-mx-ice', mi + ' g');
      const M = TT.mixNums(mh, th, mc, tc, mi), c = 4.2, Lf = TT.heSubs.water.L[0];
      animateTo(M.Tf, M.Tf);
      const top = Math.max(M.lost, M.gained, 1), bar = (x, y, lab, val, col) => `<rect x="110" y="${y}" width="${(val / top * 110).toFixed(1)}" height="28" fill="${col}"/><text x="104" y="${y + 19}" text-anchor="end" font-size="13" font-weight="700">${lab}</text><text x="${(114 + val / top * 110).toFixed(1)}" y="${y + 19}" font-size="13" font-weight="700">${val} J</text>`;
      $('ht-mx-bars').innerHTML = bar(0, 20, 'given out', M.lost, '#d6336c') + bar(0, 80, 'taken in', M.gained, '#3653d4');
      const Tf = M.Tf;
      $('ht-mx-facts').innerHTML = [
        M.all ? `Final temperature = (mh·c·th + mc·c·tc − mi·Lf) ÷ ((mh + mc + mi)·c) = <span data-num>(${mh}×4.2×${th} + ${mc}×4.2×${tc} − ${mi}×${Lf}) ÷ ${mh + mc + mi}×4.2 = <b>${Tf} °C</b></span>`
          : `Not enough heat to melt all the ice: the mix stays at <span data-num><b>0 °C</b></span>. Ice melted = heat given out ÷ ${Lf} J/g = <span data-num>${M.melted} g</span>, so <span data-num>${M.iceLeft} g</span> of ice is left.`,
        `Heat given out = <span data-num><b>${M.lost} J</b></span> (hot water cooling, and cold water cooling if it is warmer than the mix)`,
        `Heat taken in = <span data-num><b>${M.gained} J</b></span> (melting the ice, warming the melted ice, warming the cold water)`,
        M.all ? `The two figures are equal because no heat is lost.` : `Both figures are the heat that melts the ice.`
      ].map(x => `<li>${x}</li>`).join('');
    };
    sec.addEventListener('input', draw); sec.addEventListener('change', draw);
    draw();
  };

  TT.tools.heating = {
    name: 'Heating & cooling curves', subject: 'Science', level: 'P4–Sec 4',
    blurb: 'Heat or cool a substance at a steady rate: the temperature–time graph draws itself while the particles change state beside it.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const s = { sub: 'water', cool: false, m: 50, P: 500 }; let curve, t = 0, playing = !still, last = 0, quiz = null;
      el.innerHTML = `<style>
        .he-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px}
        .he-svg text{font:700 12px Nunito,sans-serif;fill:#14161f;text-anchor:middle}.he-svg .he-s{font-size:11px;fill:#4a5060}
        .he-g{touch-action:none;cursor:ew-resize}
        .he-two{display:grid;grid-template-columns:3fr 2fr;gap:8px;margin-top:8px}
        .he-ph{display:inline-block;padding:2px 10px;border-radius:999px;font-weight:800;color:#fff}
        @media (max-width:520px){.he-two{grid-template-columns:1fr}}
      </style>
      <div class="split">
        <div>
          <svg class="he-svg he-g" id="he-g" viewBox="0 0 520 300" role="img" aria-label="Temperature against time graph. Drag to scrub through time."></svg>
          <div class="he-two">
            <svg class="he-svg" id="he-p" viewBox="0 0 300 220" role="img" aria-label="Particles in the container"></svg>
            <div class="card" style="margin:0"><ul class="facts" id="he-facts"></ul></div>
          </div>
        </div>
        <div class="panel">
          <div class="seg" role="group" aria-label="Substance" id="he-sub">${Object.entries(TT.heSubs).map(([k, v]) => `<button data-k="${k}">${v.name}</button>`).join('')}</div>
          <div class="seg" role="group" aria-label="Heat or cool" id="he-dir" style="margin-top:8px"><button data-c="0">Heating</button><button data-c="1">Cooling</button></div>
          <label for="he-m">Mass <b id="he-mv"></b> g</label><input type="range" id="he-m" min="10" max="200" step="10" value="50">
          <label for="he-P">Heat ${'<span id="he-Pw">supplied</span>'} per second <b id="he-Pv"></b> W (J/s)</label><input type="range" id="he-P" min="100" max="1000" step="50" value="500">
          <div class="row"><button class="pri" id="he-play">Pause</button><button id="he-re">Restart</button>${TT.speedRow()}</div>
          <p id="he-now" aria-live="polite"></p>
          <ol class="steps" id="he-steps"></ol>
          <div class="card"><b>Challenge</b><p id="he-q">Press New question.</p><div class="row" id="he-o"></div><div class="row"><button class="pri" id="he-new">New question</button>${TT.levelSel('he')}</div><p id="he-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), S = () => TT.heSubs[s.sub];
      const PCOL = { solid: '#3b82c4', melting: '#7c5cd6', freezing: '#7c5cd6', liquid: '#1f9d8a', boiling: '#d9480f', condensing: '#d9480f', gas: '#c2255c' };

      // ---- Graph ----
      let X, Y, Tlo, Thi;
      const scale = () => {
        Tlo = Math.min(curve.from, curve.to); Thi = Math.max(curve.from, curve.to);
        const span = Thi - Tlo || 1; X = x => 60 + x / curve.total * 430; Y = T => 248 - (T - Tlo) / span * 210;
      };
      const graph = () => {
        const at = TT.heAt(curve, t), sub = S();
        let g = `<defs><linearGradient id="he-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4ee"/><stop offset="1" stop-color="#eef5ff"/></linearGradient>
          <filter id="he-sh" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="0" dy="1.5" stdDeviation="2" flood-opacity=".25"/></filter></defs>
          <rect x="60" y="30" width="430" height="218" fill="url(#he-bg)" rx="4"/>`;
        // Flat-part bands, labelled.
        for (const sg of curve.segs) if (FLAT[sg.phase]) {
          const x0 = X(sg.t0), x1 = X(sg.t1);
          g += `<rect x="${x0}" y="30" width="${Math.max(0, x1 - x0)}" height="218" fill="${PCOL[sg.phase]}" opacity=".08"/>`;
          if (x1 - x0 > 46) g += `<text x="${(x0 + x1) / 2}" y="${Y(sg.T0) - 10}" style="fill:${PCOL[sg.phase]}">${sg.phase}</text>`;
        }
        // Temperature grid.
        const span = Thi - Tlo, step = span > 250 ? 50 : span > 120 ? 25 : 20;
        for (let v = Math.ceil(Tlo / step) * step; v <= Thi; v += step) g += `<line x1="60" x2="490" y1="${Y(v)}" y2="${Y(v)}" stroke="#14161f" stroke-opacity=".07"/><text x="44" y="${Y(v) + 4}" class="he-s">${v}</text>`;
        for (const [v, lab] of [[sub.mp, 'melting point'], [sub.bp, 'boiling point']]) if (v >= Tlo && v <= Thi)
          g += `<line x1="60" x2="490" y1="${Y(v)}" y2="${Y(v)}" stroke="#14161f" stroke-opacity=".35" stroke-dasharray="4 4"/><text x="488" y="${Y(v) + 14}" class="he-s" style="text-anchor:end">${lab} ${v} °C</text>`;
        const tStep = [5, 10, 20, 30, 60, 120, 300, 600].find(v => curve.total / v <= 7) || 1200;
        for (let x = 0; x <= curve.total; x += tStep) g += `<text x="${X(x)}" y="266" class="he-s">${x}</text>`;
        g += `<path d="M60 26 V248 H494" fill="none" stroke="#14161f" stroke-width="1.6"/><text x="275" y="288">time (s)</text><text x="16" y="139" transform="rotate(-90 16 139)">temperature (°C)</text>`;
        // Ghost of the whole curve, then the part drawn so far, coloured by phase.
        const pts = curve.segs.map(sg => `${X(sg.t0).toFixed(1)},${Y(sg.T0).toFixed(1)} ${X(sg.t1).toFixed(1)},${Y(sg.T1).toFixed(1)}`).join(' ');
        g += `<polyline points="${pts}" fill="none" stroke="#14161f" stroke-opacity=".14" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/>`;
        for (const sg of curve.segs) {
          if (t <= sg.t0) break;
          const e = Math.min(t, sg.t1), Te = sg.T0 + (sg.T1 - sg.T0) * ((e - sg.t0) / ((sg.t1 - sg.t0) || 1));
          g += `<line x1="${X(sg.t0)}" y1="${Y(sg.T0)}" x2="${X(e)}" y2="${Y(Te)}" stroke="${PCOL[sg.phase]}" stroke-width="4.5" stroke-linecap="round"/>`;
        }
        g += `<line x1="${X(t)}" x2="${X(t)}" y1="30" y2="248" stroke="#14161f" stroke-opacity=".25"/>
          <circle cx="${X(t)}" cy="${Y(at.T)}" r="8" fill="#fff" stroke="${PCOL[at.phase]}" stroke-width="4" filter="url(#he-sh)"/>
          <text x="${Math.min(Math.max(X(t), 100), 450)}" y="${Math.max(Y(at.T) - 16, 22)}" style="fill:${PCOL[at.phase]}">${at.T.toFixed(1)} °C</text>`;
        $('he-g').innerHTML = g;
      };
      const tAt = e => { const r = $('he-g').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 520; return Math.max(0, Math.min(curve.total, (x - 60) / 430 * curve.total)); };
      $('he-g').onpointerdown = e => { $('he-g').setPointerCapture(e.pointerId); playing = false; t = tAt(e); update(); };
      $('he-g').onpointermove = e => { if (e.buttons) { t = tAt(e); update(); } };

      // ---- Particles: each has a lattice home; its state comes from the overall phase and how far through a change of state we are. ----
      const N = 30, P = [];
      for (let i = 0; i < N; i++) { const hx = 85 + (i % 6) * 26, hy = 192 - Math.floor(i / 6) * 24; P.push({ hx, hy, x: hx, y: hy, a: Math.random() * 6.28, v: 0, k: 0 }); }
      // Top rows melt first (surface), the liquid's top particles boil off first.
      const order = P.map((p, i) => i).sort((a, b) => P[a].hy - P[b].hy);
      const states = at => {
        const ph = at.phase, f = at.f, out = new Array(N);
        const base = { solid: 0, liquid: 1, gas: 2, melting: 0, freezing: 1, boiling: 1, condensing: 2 }[ph];
        const next = { melting: 1, freezing: 0, boiling: 2, condensing: 1 }[ph];
        const n = next === undefined ? 0 : Math.round(f * N);
        order.forEach((i, r) => { out[i] = r < n ? next : base; });
        return out;
      };
      const particles = dt => {
        const at = TT.heAt(curve, t), st = states(at), sub = S(), heatT = (at.T - Tlo) / ((Thi - Tlo) || 1);
        const liqTop = 120;
        P.forEach((p, i) => {
          const k = st[i];
          if (k === 0) { // vibrate about home; hotter → bigger
            const amp = still ? 0 : 1 + heatT * 3;
            p.x += (p.hx - p.x) * Math.min(1, dt * 6); p.y += (p.hy - p.y) * Math.min(1, dt * 6);
            p.dx = (Math.random() - .5) * amp; p.dy = (Math.random() - .5) * amp;
          } else {
            const sp = still ? 0 : (k === 1 ? 30 + heatT * 40 : 110 + heatT * 120);
            p.a += (Math.random() - .5) * (k === 1 ? 2.5 : 0.6) * dt * 6;
            p.x += Math.cos(p.a) * sp * dt; p.y += Math.sin(p.a) * sp * dt;
            const top = k === 1 ? liqTop : 22;
            if (p.x < 34 || p.x > 266) { p.a = Math.PI - p.a; p.x = Math.max(34, Math.min(266, p.x)); }
            if (p.y > 194) { p.a = -Math.abs(p.a); p.y = 194; }
            if (p.y < top) { p.y += (top - p.y) * Math.min(1, dt * 5); if (k === 2) p.a = Math.abs(p.a); else p.a = Math.abs(p.a) * .8; }
            p.dx = p.dy = 0;
          }
          p.k = k;
        });
        // Forces of attraction: lines between close neighbours, strongest in the solid.
        let g = `<defs><linearGradient id="he-gl" x1="0" x2="1"><stop offset="0" stop-color="#dfe9f5" stop-opacity=".7"/><stop offset=".5" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#dfe9f5" stop-opacity=".7"/></linearGradient>
          <radialGradient id="he-pt" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${sub.col[0]}"/><stop offset="1" stop-color="${sub.col[1]}"/></radialGradient>
          <linearGradient id="he-hot" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.cool ? '#9ad0ff' : '#ff8a3d'}"/><stop offset="1" stop-color="${s.cool ? '#2f6fdb' : '#c92a2a'}"/></linearGradient></defs>`;
        g += `<rect x="20" y="206" width="260" height="10" rx="4" fill="url(#he-hot)" opacity="${playing && t < curve.total ? 1 : .45}"/>
          <text x="150" y="20" class="he-s">${s.cool ? 'heat lost to the surroundings' : 'heat supplied'}</text>`;
        for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
          const a = P[i], b = P[j]; if (a.k === 2 || b.k === 2) continue;
          const d = Math.hypot(a.x - b.x, a.y - b.y); if (d > 30) continue;
          g += `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="${sub.col[1]}" stroke-opacity="${a.k + b.k === 0 ? .55 : .22}" stroke-width="${a.k + b.k === 0 ? 2.2 : 1.4}"/>`;
        }
        g += P.map(p => `<circle cx="${(p.x + (p.dx || 0)).toFixed(1)}" cy="${(p.y + (p.dy || 0)).toFixed(1)}" r="9" fill="url(#he-pt)" stroke="${sub.col[1]}" stroke-width="1"/>`).join('');
        g += `<path d="M28 30 V196 Q28 204 36 204 H264 Q272 204 272 196 V30" fill="url(#he-gl)" stroke="#8a96a8" stroke-width="3" stroke-linejoin="round"/><path d="M36 40 V188" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
        $('he-p').innerHTML = g;
      };

      // ---- Readouts ----
      const name = ph => ({ solid: S().s, liquid: S().l, gas: S().g })[ph] || ph;
      const facts = () => {
        const at = TT.heAt(curve, t), sub = S(), sg = at.seg;
        $('he-facts').innerHTML = `<li>Time <b><span data-num>${t.toFixed(1)}</span> s</b></li><li>Temperature <b><span data-num>${at.T.toFixed(1)}</span> °C</b></li>
          <li>Now: <span class="he-ph" style="background:${PCOL[at.phase]}">${name(at.phase)}</span></li>
          <li>Heat ${s.cool ? 'lost' : 'taken in'} so far <b><span data-num>${(s.P * t / 1000).toFixed(1)}</span> kJ</b></li>`;
        $('he-now').textContent = WHY(sub, at.phase, s.cool);
        if (!sg) { $('he-steps').innerHTML = ''; return; }
        $('he-steps').innerHTML = FLAT[sg.phase]
          ? `<li>Energy for this change of state = m × L = ${s.m} g × ${sub.L[{ melting: 0, freezing: 0 }[sg.phase] ?? 1]} J/g = <span data-num>${Math.round(sg.J).toLocaleString()}</span> J</li><li>Time = energy ÷ power = <span data-num>${Math.round(sg.J).toLocaleString()}</span> ÷ ${s.P} = <b><span data-num>${(sg.t1 - sg.t0).toFixed(1)}</span> s</b> at a constant ${sg.T0} °C</li>`
          : `<li>Energy = m × c × ΔT = ${s.m} × ${sub.c[{ solid: 0, liquid: 1, gas: 2 }[sg.phase]]} × <span data-num>${Math.abs(sg.T1 - sg.T0)}</span> = <span data-num>${Math.round(sg.J).toLocaleString()}</span> J</li><li>Time = <span data-num>${Math.round(sg.J).toLocaleString()}</span> ÷ ${s.P} = <b><span data-num>${(sg.t1 - sg.t0).toFixed(1)}</span> s</b>; the temperature ${s.cool ? 'falls' : 'rises'} by <span data-num>${(s.P / (s.m * sub.c[{ solid: 0, liquid: 1, gas: 2 }[sg.phase]])).toFixed(2)}</span> °C each second</li>`;
      };
      const update = () => { graph(); facts(); if (still) particles(0.016); };
      const build = () => {
        const sub = S(), lo = sub.mp - 20, hi = sub.bp + 20;
        curve = TT.heCurve(s.sub, { m: s.m, P: s.P, from: s.cool ? hi : lo, to: s.cool ? lo : hi });
        scale(); t = Math.min(t, curve.total);
        el.querySelectorAll('#he-sub button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === s.sub));
        el.querySelectorAll('#he-dir button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.c === +s.cool));
        $('he-mv').textContent = s.m; $('he-Pv').textContent = s.P; $('he-Pw').textContent = s.cool ? 'lost' : 'supplied';
        $('he-play').textContent = playing ? 'Pause' : 'Play';
        // Snap particles to the starting state so a new run does not begin mid-flight.
        update();
      };
      const restart = () => { t = 0; playing = true; P.forEach(p => { p.x = p.hx; p.y = p.hy; }); build(); if (s.cool) P.forEach(p => { p.x = 40 + Math.random() * 220; p.y = 30 + Math.random() * 160; }); };
      el.querySelectorAll('#he-sub button').forEach(b => b.onclick = () => { s.sub = b.dataset.k; restart(); });
      el.querySelectorAll('#he-dir button').forEach(b => b.onclick = () => { s.cool = b.dataset.c === '1'; restart(); });
      $('he-m').oninput = e => { s.m = +e.target.value; build(); };
      $('he-P').oninput = e => { s.P = +e.target.value; build(); };
      $('he-play').onclick = () => { if (t >= curve.total) t = 0; playing = !playing; build(); };
      $('he-re').onclick = restart;

      const frame = ts => {
        if (!el.isConnected) return;
        const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
        if (playing) { t = Math.min(curve.total, t + dt * (TT.speed || 1) * curve.total / 14); if (t >= curve.total) { playing = false; $('he-play').textContent = 'Play'; } graph(); facts(); }
        particles(dt * (TT.speed || 1));
        requestAnimationFrame(frame);
      };

      $('he-new').onclick = () => {
        const Q = TT.heQ(TT.level('he')), [q, , o, why] = Q; quiz = Q[1]; $('he-q').textContent = q; $('he-r').textContent = '';
        $('he-o').innerHTML = TT.shuffle([...new Set(o.map(String))]).map(x => `<button data-o="${TT.esc(x)}">${TT.esc(x)}</button>`).join('');
        $('he-o').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = TT.heQ.check(Q, b.dataset.o); $('he-r').textContent = (ok ? 'Correct!' : `No: ${quiz}.`) + (why ? ' ' + why : ''); $('he-r').className = ok ? 'ok' : 'bad'; });
      };
      build(); particles(0.016); requestAnimationFrame(frame);
      TT.parts(el, [{ key: 'old', label: 'Heating curve' }, { key: 'mx', label: 'Mixing hot and cold', html: HT_HTML, mount: htMount }]);
    }
  };

  // Printable worksheet question (worksheet.js): multiple choice.
  TT.qmakers.heating = { make: lv => { const [q, a, o] = TT.heQ(lv); return { q, a: String(a), choices: TT.shuffle([...new Set(o.map(String))]) }; } };
})(globalThis.TT = globalThis.TT || {});
