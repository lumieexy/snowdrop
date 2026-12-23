(TT => {
  // Ideal battery, bulbs as fixed resistors. mode: 'one' | 'series' | 'parallel'.
  TT.circuit = (mode, V, R1, R2, closed) => {
    if (!closed) return { R: Infinity, I: 0, b: [{ V: 0, I: 0, P: 0 }, { V: 0, I: 0, P: 0 }] };
    if (mode === 'one') { const I = V / R1; return { R: R1, I, b: [{ V, I, P: V * I }] }; }
    if (mode === 'series') { const R = R1 + R2, I = V / R; return { R, I, b: [R1, R2].map(r => ({ V: I * r, I, P: I * I * r })) }; }
    const b = [R1, R2].map(r => ({ V, I: V / r, P: V * V / r })); return { R: R1 * R2 / (R1 + R2), I: b[0].I + b[1].I, b };
  };

  TT.gens.circuit = {
    name: 'Ohm\'s law', level: 'Sec 3–4', make() {
      const R = TT.pick([2, 3, 4, 5, 6, 8, 10, 12]), I = TT.pick([0.5, 1, 1.5, 2, 3]), V = R * I, k = TT.rint(0, 2);
      if (k === 0) return TT.mc(`A ${V} V battery is connected to a ${R} Ω resistor. What is the current?`, `${I} A`, [`${V * R} A`, `${R / V} A`.replace(/(\.\d\d)\d+/, '$1'), `${I * 2} A`, `${V + R} A`]);
      if (k === 1) return TT.mc(`A current of ${I} A flows through a ${R} Ω resistor. What is the voltage across it?`, `${V} V`, [`${R / I} V`, `${V + 1} V`, `${I + R} V`, `${V * 2} V`]);
      const a = TT.pick([2, 3, 4, 5]), b = TT.pick([4, 6, 8, 10]);
      return TT.mc(`Two resistors of ${a} Ω and ${b} Ω are in series. What is the total resistance?`, `${a + b} Ω`, [`${a * b} Ω`, `${+(a * b / (a + b)).toFixed(2)} Ω`, `${b - a} Ω`, `${a + b + 2} Ω`]);
    }
  };

  // Resistor networks: comps = [{ R, par }]. The par ones form one parallel bank, in series with the rest.
  TT.seriesR = rs => rs.reduce((a, r) => a + r, 0);
  TT.parallelR = rs => rs.reduce((a, r) => a * r / (a + r)); // pairwise fold: exact 5 for 10 ∥ 10 (1/Σ(1/r) can drift)
  TT.ciSolve = (comps, V, closed = true) => {
    const bank = comps.filter(c => c.par).map(c => c.R), Rb = bank.length ? TT.parallelR(bank) : 0;
    const R = TT.seriesR(comps.filter(c => !c.par).map(c => c.R)) + Rb;
    if (!closed) return { R: Infinity, I: 0, Vbank: 0, Rbank: Rb, parts: comps.map(() => ({ V: 0, I: 0, P: 0 })) };
    const I = V / R, Vb = I * Rb;
    return { R, I, Vbank: Vb, Rbank: Rb, parts: comps.map(c => { const v = c.par ? Vb : I * c.R, i = c.par ? Vb / c.R : I; return { V: v, I: i, P: v * i }; }) };
  };
  // Random resistor network question; answer rounded to 2 d.p.
  TT.ciChallenge = (level = 2) => {
    if (level === 1) return ciEasy();
    if (level === 3) return ciHard();
    const r = () => TT.pick([2, 3, 4, 5, 6, 8, 10, 12]), pair = TT.pick([[3, 6], [4, 4], [6, 12], [10, 10], [4, 12], [6, 6], [12, 12], [2, 2]]);
    const k = TT.rint(0, 2), V = TT.pick([3, 6, 9, 12]);
    const comps = (k === 0 ? [r(), r(), ...(TT.rint(0, 1) ? [r()] : [])].map(R => ({ R, par: false }))
      : k === 1 ? (TT.rint(0, 1) ? pair : [r(), r(), r()]).map(R => ({ R, par: true }))
        : [{ R: r(), par: false }, ...pair.map(R => ({ R, par: true }))]).map(c => ({ ...c, kind: 'res' }));
    const n = TT.ciSolve(comps, V), ask = TT.pick(['R', 'I', 'V']), j = TT.rint(0, comps.length - 1);
    const answer = +(ask === 'R' ? n.R : ask === 'I' ? n.I : n.parts[j].V).toFixed(2);
    const q = ask === 'R' ? 'What is the total (effective) resistance?' : ask === 'I' ? 'What does the ammeter read?' : `The voltmeter is across R${j + 1}. What does it read?`;
    return { V, comps, ask, j, answer, unit: { R: 'Ω', I: 'A', V: 'V' }[ask], q };
  };
  const res = R => ({ R, par: false, kind: 'res' }), resP = R => ({ R, par: true, kind: 'res' }), f2 = x => +x.toFixed(2);
  // Easy: two resistors in series, whole-number answers.
  const ciEasy = () => {
    const a = TT.pick([1, 2, 3, 4, 5]), b = TT.pick([1, 2, 3, 5, 7]), I = TT.pick([1, 2]), comps = [res(a), res(b)], V = (a + b) * I, ask = TT.pick(['R', 'I', 'V']), j = TT.rint(0, 1);
    const answer = ask === 'R' ? a + b : ask === 'I' ? I : comps[j].R * I;
    const q = ask === 'R' ? 'Series resistances just add. What is the total resistance?' : ask === 'I' ? 'Add the resistances, then use I = V ÷ R. What does the ammeter read?' : `The current is ${I} A. The voltmeter is across R${j + 1}. What does it read? (V = I × R)`;
    return { V, comps, ask, j, answer, unit: { R: 'Ω', I: 'A', V: 'V' }[ask], q };
  };
  // Hard (O-level): mixed networks, an unknown resistor from a meter reading, power, branch-current ratio.
  const nice = x => Math.abs(x * 100 - Math.round(x * 100)) < 1e-9;
  const ciHard = () => {
    const k = TT.rint(0, 3), r = () => TT.pick([2, 3, 4, 5, 6, 8, 10, 12]), pair = () => TT.pick([[3, 6], [4, 12], [6, 12], [10, 10], [12, 12], [4, 4], [6, 6], [2, 6]]);
    let V, comps, n, ask, j = 0, answer, q, why, unk = -1, show = '', vm = -1;
    if (k === 0) { // current in one branch of a mixed network
      do { V = TT.pick([6, 9, 12, 18, 24]); comps = [res(r()), ...(TT.rint(0, 1) ? [res(r())] : []), ...pair().map(resP)]; n = TT.ciSolve(comps, V); } while (!nice(n.I));
      j = comps.length - TT.rint(1, 2); ask = 'I'; answer = f2(n.parts[j].I);
      q = `What is the current through R${j + 1}?`;
      why = `Parallel part: ${f2(n.Rbank)} Ω. Total R = ${f2(n.R)} Ω, so I = ${V} ÷ ${f2(n.R)} = ${f2(n.I)} A. The parallel part gets ${f2(n.I)} × ${f2(n.Rbank)} = ${f2(n.Vbank)} V, so I in R${j + 1} = ${f2(n.Vbank)} ÷ ${comps[j].R} = ${answer} A.`;
    } else if (k === 1) { // find the unknown resistor from a meter reading
      const t = TT.rint(0, 2);
      do {
        V = TT.pick([6, 9, 12, 18, 24]);
        comps = t === 2 ? [resP(r()), resP(r())] : [res(r()), res(r())];
        n = TT.ciSolve(comps, V);
      } while (!nice(n.I) || !nice(t === 2 ? n.parts[0].I : n.parts[0].V));
      unk = 1; ask = 'R'; j = 1; answer = comps[1].R;
      if (t === 0) { show = 'A'; q = `The ammeter reads ${f2(n.I)} A. What is the resistance of R2?`; why = `Total R = ${V} ÷ ${f2(n.I)} = ${f2(n.R)} Ω, so R2 = ${f2(n.R)} − ${comps[0].R} = ${answer} Ω.`; }
      else if (t === 1) { show = 'V'; vm = 0; q = `The voltmeter across R1 reads ${f2(n.parts[0].V)} V. What is the resistance of R2?`; why = `I = ${f2(n.parts[0].V)} ÷ ${comps[0].R} = ${f2(n.I)} A. R2 gets ${V} − ${f2(n.parts[0].V)} = ${f2(n.parts[1].V)} V, so R2 = ${f2(n.parts[1].V)} ÷ ${f2(n.I)} = ${answer} Ω.`; }
      else { show = 'A'; q = `The ammeter reads ${f2(n.I)} A. What is the resistance of R2?`; why = `R1 takes ${V} ÷ ${comps[0].R} = ${f2(n.parts[0].I)} A, so R2 takes ${f2(n.I)} − ${f2(n.parts[0].I)} = ${f2(n.parts[1].I)} A. R2 = ${V} ÷ ${f2(n.parts[1].I)} = ${answer} Ω.`; }
    } else if (k === 2) { // power in one resistor
      do { V = TT.pick([6, 9, 12, 18, 24]); comps = [res(r()), ...pair().map(resP)]; n = TT.ciSolve(comps, V); } while (!nice(n.I));
      j = TT.rint(0, 2); ask = 'P'; answer = f2(n.parts[j].P);
      q = `What power is dissipated in R${j + 1}?`;
      why = `Total R = ${comps[0].R} + ${f2(n.Rbank)} = ${f2(n.R)} Ω, I = ${f2(n.I)} A. R${j + 1} has ${f2(n.parts[j].V)} V across it and ${f2(n.parts[j].I)} A through it, so P = V × I = ${answer} W.`;
    } else { // ratio of branch currents
      const p = TT.pick([[2, 4], [3, 6], [4, 12], [6, 4], [12, 3], [5, 10], [8, 2], [6, 9]]);
      V = TT.pick([6, 12, 24]); comps = [...(TT.rint(0, 1) ? [res(r())] : []), ...p.map(resP)]; n = TT.ciSolve(comps, V);
      const a = comps.length - 2, b = a + 1; j = a; ask = 'ratio'; answer = f2(comps[b].R / comps[a].R);
      q = `What is (current in R${a + 1}) ÷ (current in R${b + 1})?`;
      why = `Parallel branches share the same voltage, so current ∝ 1/R: I${a + 1} ÷ I${b + 1} = R${b + 1} ÷ R${a + 1} = ${comps[b].R} ÷ ${comps[a].R} = ${answer}.`;
    }
    return { V, comps, ask, j, answer, unit: { R: 'Ω', I: 'A', P: 'W', ratio: '' }[ask], q, why, unk, show, vm };
  };
  TT.ciCheck = (guess, answer) => Number.isFinite(guess) && Math.abs(guess - answer) <= Math.max(0.011, Math.abs(answer) * 0.01);

  // Sensor circuit: supply, a sensor and a fixed resistor in series. Simple model: R halves every 20 °C (thermistor)
  // or every 25 light levels (LDR). R in kΩ, I in mA (V ÷ kΩ = mA). Figures are rounded to 2 d.p.
  const SENS = { thermistor: { name: 'Thermistor', unit: '°C', max: 80, def: 20, dev: 'fan', R: x => 8 * Math.pow(0.5, x / 20) },
    ldr: { name: 'LDR', unit: 'light level', max: 100, def: 50, dev: 'lamp', R: x => 16 * Math.pow(0.5, x / 25) } };
  TT.senseCircuit = (V, Rf, kind, x, side, at) => {
    // Each figure is rounded first and the rest is worked from the rounded ones, so the printed sums hold.
    const r2 = q => +q.toFixed(2), Rs = r2(SENS[kind].R(x)), Rt = r2(Rs + Rf), I = r2(V / Rt), Vf = r2(V * Rf / Rt), Vs = r2(V - Vf);
    const Vx = side === 'resistor' ? Vf : Vs;
    return { Rs, Rt, I, Vf, Vs, Vx, on: Vx >= at };
  };
  const sensHTML = () => `
    <div class="split"><div>
      <div class="seg" role="group" aria-label="Sensor" id="ci-sn-kind"><button data-sens="thermistor" aria-pressed="true">Thermistor</button><button data-sens="ldr" aria-pressed="false">LDR</button></div>
      ${TT.slide('ci-sn-v', 'Supply voltage, V (V)', 3, 12, 0.5, 6)}
      ${TT.slide('ci-sn-r', 'Fixed resistor (kΩ)', 0.5, 10, 0.5, 4)}
      ${TT.slide('ci-sn-x', 'Temperature (°C)', 0, 100, 1, 20)}
      ${TT.slide('ci-sn-at', 'Switch-on voltage (V)', 1, 10, 0.5, 3)}
      <label for="ci-sn-side">Voltmeter across</label>
      <select id="ci-sn-side"><option value="Across the resistor">Across the resistor</option><option value="Across the sensor">Across the sensor</option></select>
    </div><div>
      <svg id="ci-sn-svg" viewBox="0 0 360 230" role="img" aria-label="Sensor circuit diagram" style="width:100%;max-width:380px"></svg>
      <svg id="ci-sn-graph" style="margin-top:8px" viewBox="0 0 320 200" role="img" aria-label="Sensor resistance graph" style="width:100%;max-width:340px"></svg>
      <ul class="facts" id="ci-sn-facts"></ul>
      <p class="note">Simple model: the sensor's resistance follows the rule above, not a real data sheet.</p>
    </div></div>`;
  const senseMount = sec => {
    const $ = id => sec.querySelector('#' + id), v = id => +$(id).value;
    let kind = 'thermistor';
    const draw = () => {
      const S = SENS[kind], x = v('ci-sn-x'), V = v('ci-sn-v'), Rf = v('ci-sn-r'), at = v('ci-sn-at'), side = $('ci-sn-side').value.replace('Across the ', '');
      TT.setOut(sec, 'ci-sn-v', V + ' V'); TT.setOut(sec, 'ci-sn-r', Rf + ' kΩ'); TT.setOut(sec, 'ci-sn-x', String(x)); const xl = sec.querySelector('label[for="ci-sn-x"]'); if (xl) xl.textContent = S.unit === 'light level' ? 'Light level' : 'Temperature (°C)'; TT.setOut(sec, 'ci-sn-at', at + ' V');
      const C = TT.senseCircuit(V, Rf, kind, x, side, at);
      const dev = S.dev === 'fan' ? 'fan' : 'lamp', onTxt = C.on ? 'on' : 'off';
      $('ci-sn-svg').innerHTML = `<rect x="30" y="30" width="300" height="160" rx="8" fill="none" stroke="#14161f" stroke-width="3"/>
        <text x="48" y="18" font-size="14" font-weight="700">battery ${V} V</text>
        <rect x="150" y="20" width="120" height="22" fill="#fff" stroke="#14161f" stroke-width="3"/><text x="210" y="36" text-anchor="middle" font-size="13" font-weight="700">R fixed ${Rf} kΩ</text>
        <rect x="118" y="170" width="124" height="22" fill="#fff" stroke="#14161f" stroke-width="3"/><text x="180" y="186" text-anchor="middle" font-size="13" font-weight="700">${S.name} ${C.Rs} kΩ</text>
        <circle cx="290" cy="110" r="26" fill="${C.on ? '#ffe066' : '#e4e7ee'}" stroke="#14161f" stroke-width="3"/><text x="290" y="100" text-anchor="middle" font-size="12" font-weight="700">${dev}</text><text x="290" y="122" text-anchor="middle" font-size="12" font-weight="700">${onTxt}</text>
        <text x="48" y="130" font-size="13" font-weight="700">V = ${V}</text>`;
      const G = [], n = 40, top = kind === 'thermistor' ? 8 : 16, maxX = S.max;
      for (let i = 0; i <= n; i++) { const xx = i / n * maxX; G.push(`${(20 + i / n * 280).toFixed(1)},${(180 - S.R(xx) / top * 160).toFixed(1)}`); }
      $('ci-sn-graph').innerHTML = `<polyline points="${G.join(' ')}" fill="none" stroke="#3653d4" stroke-width="3"/>
        <line x1="20" y1="180" x2="300" y2="180" stroke="#14161f"/><line x1="20" y1="20" x2="20" y2="180" stroke="#14161f"/>
        <circle cx="${(20 + x / maxX * 280).toFixed(1)}" cy="${(180 - C.Rs / top * 160).toFixed(1)}" r="6" fill="#d6336c"/>
        <text x="160" y="190" text-anchor="middle" font-size="13">${S.name === 'LDR' ? 'light level' : 'temperature (°C)'}</text>
        <text x="24" y="14" font-size="12">${top} kΩ</text>`;
      $('ci-sn-facts').innerHTML = [
        `Sensor resistance R = <span data-num>${C.Rs} kΩ</span> at ${x} ${S.unit}`,
        `Total resistance = R sensor + R fixed = <span data-num>${C.Rs} + ${Rf} = <b>${C.Rt} kΩ</b></span>`,
        `Current I = V ÷ total R = <span data-num>${V} V ÷ ${C.Rt} kΩ = <b>${C.I} mA</b></span>`,
        `Voltage across the fixed resistor = <span data-num>${C.Vf} V</span>, across the sensor = <span data-num>${C.Vs} V</span>`,
        `They add up to the supply: <span data-num>${C.Vf} V + ${C.Vs} V = ${V} V</span>`,
        `Voltmeter across the ${side}: <span data-num>${C.Vx} V</span>. The ${dev} is ${onTxt} (it switches on at ${at} V).`
      ].map(x => `<li>${x}</li>`).join('');
    };
    sec.querySelectorAll('[data-sens]').forEach(b => b.onclick = () => {
      kind = b.dataset.sens; const S = SENS[kind];
      sec.querySelectorAll('[data-sens]').forEach(q => q.setAttribute('aria-pressed', String(q.dataset.sens === kind)));
      const x = $('ci-sn-x'); x.max = String(S.max); x.value = String(S.def);
      sec.querySelector('label[for="ci-sn-x"]').textContent = S.name === 'LDR' ? 'Light level' : 'Temperature (°C)';
      draw();
    });
    sec.addEventListener('input', draw); sec.addEventListener('change', draw);
    draw();
  };

  TT.tools.circuit = {
    name: 'Circuit lab', subject: 'Physics', level: 'Sec 3–4', blurb: 'Bulbs and resistors in series or parallel, a switch and meters. Change the voltage and resistances and watch the current.',
    mount(el) {
      const MAX = 6;
      const s = { mode: 'series', V: 6, closed: true, vm: 0, comps: [{ kind: 'bulb', R: 4, p: false }, { kind: 'res', R: 10, p: true }, { kind: 'res', R: 10, p: true }] };
      el.innerHTML = `
      <style>.ci-res{fill:var(--bg);stroke:var(--ink);stroke-width:3}.ci-flow{fill:none;stroke:var(--blue);stroke-width:6;stroke-linecap:round;stroke-dasharray:0 18}
      .ci-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px}.ci-row input{width:4.5em;font-size:18px}.ci-nm{min-width:4.2em;font-weight:800}</style>
      <div class="split">
        <svg id="ci-svg" class="circ" role="img" aria-label="Circuit diagram"></svg>
        <div class="panel">
          <div class="seg" role="group" aria-label="How the parts are joined">${['series', 'parallel', 'mixed'].map(m => `<button data-m="${m}">${{ series: 'Series', parallel: 'Parallel', mixed: 'Mixed' }[m]}</button>`).join('')}</div>
          <label for="ci-V">Battery <b id="ci-Vv"></b> V</label><input type="range" id="ci-V" min="1.5" max="12" step="1.5" value="${s.V}">
          <div id="ci-list"></div>
          <div class="row"><button id="ci-addr">+ Add resistor</button><button id="ci-addb">+ Add bulb</button><button id="ci-sw" class="pri"></button>${TT.speedRow()}</div>
          <p class="note" style="margin-bottom:4px">Voltmeter across:</p><div class="seg" id="ci-vm" role="group" aria-label="Voltmeter across"></div>
          <div class="scroll"><table id="ci-tab"></table></div>
          <ol class="steps" id="ci-work"></ol>
          <p class="note" id="ci-rule"></p>
        </div>
      </div>
      <div class="card"><b>Challenge</b>
        <svg id="ci-qsvg" class="circ" role="img"></svg>
        <p id="ci-q"></p>
        <div class="row"><label for="ci-ans">Answer <span id="ci-unit"></span></label><input id="ci-ans" type="number" inputmode="decimal" step="any" style="width:7em;font-size:18px">
          <button id="ci-chk" class="pri">Check</button><button id="ci-new">New question</button>${TT.levelSel('ci')}</div>
        <p id="ci-fb" aria-live="polite"></p>
      </div>`;
      const $ = id => el.querySelector('#' + id), f = x => +x.toFixed(2);
      // A reading the student works out: Hide numbers covers it. Given values (the cell, the resistors) stay visible.
      const N = v => `<span data-num>${v}</span>`;
      const names = comps => { let b = 0, r = 0; return comps.map(c => c.kind === 'bulb' ? 'Bulb ' + 'ABCDEF'[b++] : 'R' + ++r); };
      const live = () => s.comps.map(c => ({ ...c, par: s.mode === 'parallel' || (s.mode === 'mixed' && c.p) }));

      // Diagram: cell left, switch and ammeter on top, series parts along the bottom, the parallel bank as vertical branches on the right.
      const svgNet = (comps, nm, V, closed, n, vm, hide, show = '') => {
        const LX = 50, TY = 40, BY = 270, MY = 155, pos = [];
        const ser = comps.map((c, i) => i).filter(i => !comps[i].par), par = comps.map((c, i) => i).filter(i => comps[i].par);
        const xL = Math.max(260, ser.length ? 110 + ser.length * 70 : 0), xR = par.length ? xL + (par.length - 1) * 100 : xL, W = xR + 70;
        ser.forEach((i, k) => pos[i] = [110 + k * 70, BY, 0]);
        par.forEach((i, k) => pos[i] = [xL + k * 100, MY, 1]);
        let g = `<path class="wire" d="M${LX} ${MY} V${TY} H${xR} ${par.length ? par.map(i => `M${pos[i][0]} ${TY} V${BY}`).join(' ') : `V${BY}`} M${xR} ${BY} H${LX} V${MY}"/>`;
        const flow = (d, I) => closed && I > 1e-9 ? `<path class="ci-flow" data-s="${Math.min(300, 30 * I)}" d="${d}"/>` : '';
        if (!par.length) g += flow(`M${LX} ${MY} V${TY} H${xR} V${BY} H${LX} V${MY}`, n.I);
        else {
          const bx = par.map(i => pos[i][0]), bi = par.map(i => n.parts[i].I);
          g += flow(`M${LX} ${MY} V${TY} H${bx[0]}`, n.I) + flow(`M${bx[0]} ${BY} H${LX} V${MY}`, n.I);
          bx.forEach((x, k) => {
            g += flow(`M${x} ${TY} V${BY}`, bi[k]);
            if (k) { const rest = TT.seriesR(bi.slice(k)); g += flow(`M${bx[k - 1]} ${TY} H${x}`, rest) + flow(`M${x} ${BY} H${bx[k - 1]}`, rest); }
          });
          if (par.length > 1) bx.slice(0, -1).forEach(x => g += `<circle cx="${x}" cy="${TY}" r="5" class="dot"/><circle cx="${x}" cy="${BY}" r="5" class="dot"/>`);
        }
        g += `<g transform="translate(${LX},${MY})"><rect x="-22" y="-14" width="44" height="28" class="bg"/><line x1="-18" y1="-6" x2="18" y2="-6" class="wire" stroke-width="4"/><line x1="-10" y1="6" x2="10" y2="6" class="wire" stroke-width="8"/><text x="26" y="5" class="lbl" text-anchor="start">${V} V</text></g>`;
        g += `<g transform="translate(110,${TY})"><rect x="-26" y="-10" width="52" height="20" class="bg"/><circle cx="-20" r="4" class="dot"/><circle cx="20" r="4" class="dot"/><line x1="-20" x2="${closed ? 20 : 12}" y2="${closed ? 0 : -16}" class="wire"/></g>`;
        g += `<g transform="translate(190,${TY})"><circle r="15" class="meter"/><text y="5" class="lbl">A</text><text data-num y="-22" class="lbl">${hide && show !== 'A' ? '?' : f(n.I)} A</text></g>`;
        comps.forEach((c, i) => {
          const [x, y, v] = pos[i], gl = c.kind === 'bulb' ? Math.min(1, n.parts[i].P / 9) : 0;
          const sym = c.kind === 'bulb' ? `<circle r="${16 + 22 * gl}" fill="#ffd23f" opacity="${gl * .55}"/><circle r="15" class="bulb" style="fill:${gl ? `rgb(255,${200 + 40 * gl | 0},${60 + 80 * (1 - gl) | 0})` : ''}"/><path d="M-10.6 -10.6 L10.6 10.6 M10.6 -10.6 L-10.6 10.6" class="wire"/>`
            : v ? '<rect x="-9" y="-21" width="18" height="42" class="ci-res"/>' : '<rect x="-21" y="-9" width="42" height="18" class="ci-res"/>';
          const lab = v ? `<text x="22" y="0" class="lbl" text-anchor="start">${nm[i]}</text><text x="22" y="16" class="lbl" text-anchor="start">${c.lab ?? c.R} Ω</text>` : `<text y="-26" class="lbl">${nm[i]}: ${c.lab ?? c.R} Ω</text>`;
          g += `<g transform="translate(${x},${y})">${sym}${lab}</g>`;
        });
        if (vm >= 0 && vm < comps.length) {
          const [x, y, v] = pos[vm], rd = `${hide && show !== 'V' ? '?' : f(n.parts[vm].V)} V`;
          g += v ? `<path class="wire" d="M${x} ${y - 34} H${x - 38} V${y - 13} M${x - 38} ${y + 13} V${y + 34} H${x}"/><g transform="translate(${x - 38},${y})"><circle r="13" class="meter"/><text y="5" class="lbl">V</text><text data-num y="32" class="lbl">${rd}</text></g>`
            : `<path class="wire" d="M${x - 30} ${y} V${y + 36} H${x - 13} M${x + 13} ${y + 36} H${x + 30} V${y}"/><g transform="translate(${x},${y + 36})"><circle r="13" class="meter"/><text y="5" class="lbl">V</text><text data-num y="32" class="lbl">${rd}</text></g>`;
        }
        return { g, W, H: 360 };
      };
      const paint = (svg, net) => { svg.setAttribute('viewBox', `0 0 ${net.W} ${net.H}`); svg.innerHTML = net.g; };
      const describe = (comps, nm) => {
        const one = i => `${nm[i]} = ${comps[i].lab ?? comps[i].R} Ω`, ser = comps.map((c, i) => i).filter(i => !comps[i].par), par = comps.map((c, i) => i).filter(i => comps[i].par);
        return [ser.length ? ser.map(one).join(', ') + (ser.length > 1 || par.length ? ' in series' : '') : '', par.length > 1 ? par.map(one).join(', ') + ' in parallel' : par.map(one).join('')].filter(Boolean).join(par.length && ser.length ? ' with ' : '');
      };

      const list = () => {
        const nm = names(s.comps);
        $('ci-list').innerHTML = s.comps.map((c, i) => `<div class="ci-row"><label class="ci-nm" for="ci-r${i}">${nm[i]}</label>
          <button data-a="dn" data-i="${i}" aria-label="Less resistance for ${nm[i]}">−</button><input id="ci-r${i}" data-i="${i}" type="number" min="1" max="100" step="1" value="${c.R}"> Ω
          <button data-a="up" data-i="${i}" aria-label="More resistance for ${nm[i]}">+</button>
          ${s.mode === 'mixed' ? `<button data-a="p" data-i="${i}" aria-pressed="${c.p}">${c.p ? 'In parallel' : 'In series'}</button>` : ''}
          <button data-a="x" data-i="${i}" aria-label="Remove ${nm[i]}" ${s.comps.length < 2 ? 'disabled' : ''}>✕</button></div>`).join('');
        $('ci-vm').innerHTML = nm.map((n, i) => `<button data-v="${i}" aria-pressed="${s.vm === i}">${n}</button>`).join('');
        $('ci-addr').disabled = $('ci-addb').disabled = s.comps.length >= MAX;
        el.querySelectorAll('.seg button[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === s.mode));
      };

      const draw = () => {
        const comps = live(), nm = names(comps), n = TT.ciSolve(comps, s.V, s.closed);
        $('ci-Vv').textContent = s.V;
        $('ci-sw').textContent = s.closed ? 'Open the switch' : 'Close the switch';
        paint($('ci-svg'), svgNet(comps, nm, s.V, s.closed, n, s.vm, false));
        $('ci-svg').setAttribute('aria-label', `Circuit diagram: ${s.V} V cell, switch ${s.closed ? 'closed' : 'open'}, ammeter, ${describe(comps, nm)}`);
        const rows = comps.map((c, i) => { const p = n.parts[i]; return `<tr><td>${nm[i]}</td><td>${c.R} Ω</td><td>${N(f(p.V))} V</td><td>${N(f(p.I))} A</td><td>${N(f(p.P))} W</td></tr>`; }).join('');
        const Rt = TT.ciSolve(comps, s.V).R; // the resistance is there even with the switch open
        $('ci-tab').innerHTML = `<thead><tr><th></th><th>Resistance</th><th>Voltage</th><th>Current</th><th>Power</th></tr></thead><tbody>${rows}<tr><td><b>Whole circuit</b></td><td>${N(f(Rt))} Ω</td><td>${s.V} V</td><td>${N(f(n.I))} A</td><td>${N(f(TT.seriesR(n.parts.map(p => p.P))))} W</td></tr></tbody>`;
        // Worked lines.
        const ser = comps.map((c, i) => i).filter(i => !comps[i].par), par = comps.map((c, i) => i).filter(i => comps[i].par), w = [];
        const Rb = par.length ? TT.parallelR(par.map(i => comps[i].R)) : 0, bankName = ser.length ? 'R(parallel part)' : 'R';
        if (par.length > 1) w.push(`1/${bankName} = ${par.map(i => `1/${comps[i].R}`).join(' + ')} = ${N(f(1 / Rb))}, so ${bankName} = ${N(f(Rb))} Ω`);
        const terms = ser.map(i => comps[i].R).concat(par.length ? [N(f(Rb))] : []);
        if (terms.length > 1) w.push(`R = ${terms.join(' + ')} = ${N(f(Rt))} Ω`); else if (par.length < 2) w.push(`R = ${N(f(Rt))} Ω`);
        if (!s.closed) w.push('The switch is open: no complete loop, so I = 0 A and every reading is 0.');
        else {
          w.push(`I = V ÷ R = ${s.V} ÷ ${N(f(Rt))} = ${N(f(n.I))} A (the ammeter reading)`);
          ser.forEach(i => w.push(`V across ${nm[i]} = I × R = ${N(f(n.I))} × ${comps[i].R} = ${N(f(n.parts[i].V))} V`));
          if (par.length) {
            if (ser.length) w.push(`V across the parallel part = I × ${N(f(Rb))} = ${N(f(n.Vbank))} V, the same for each branch`);
            par.forEach(i => w.push(`I in ${nm[i]} = V ÷ R = ${N(f(n.Vbank))} ÷ ${comps[i].R} = ${N(f(n.parts[i].I))} A`));
          }
          if (ser.length + (par.length ? 1 : 0) > 1) w.push(`Check: ${ser.map(i => N(f(n.parts[i].V))).concat(par.length ? [N(f(n.Vbank))] : []).join(' + ')} = ${s.V} V, the battery voltage`);
          if (par.length > 1) w.push(`Check: branch currents ${par.map(i => N(f(n.parts[i].I))).join(' + ')} = ${N(f(n.I))} A, the total current`);
        }
        $('ci-work').innerHTML = w.map(x => `<li>${x}</li>`).join('');
        $('ci-rule').textContent = !s.closed ? 'The switch is open, so there is a gap: no current flows and the bulbs are off.'
          : s.mode === 'series' || !par.length ? 'Series: the same current flows through every part. The voltages add up to the battery voltage, shared in proportion to resistance. R = R₁ + R₂ + …'
            : !ser.length ? 'Parallel: each branch gets the full battery voltage. The branch currents add up to the total. 1/R = 1/R₁ + 1/R₂ + …, so the total is less than the smallest branch.'
              : 'Mixed: first find the parallel part\'s resistance, then add the series parts. The series parts and the parallel part share the battery voltage.';
      };
      const redo = () => { list(); draw(); };

      el.querySelectorAll('.seg button[data-m]').forEach(b => b.onclick = () => { s.mode = b.dataset.m; redo(); });
      $('ci-V').oninput = e => { s.V = +e.target.value; draw(); };
      $('ci-sw').onclick = () => { s.closed = !s.closed; draw(); };
      const add = kind => { if (s.comps.length < MAX) { s.comps.push({ kind, R: kind === 'bulb' ? 4 : 10, p: true }); redo(); } };
      $('ci-addr').onclick = () => add('res');
      $('ci-addb').onclick = () => add('bulb');
      $('ci-vm').onclick = e => { const b = e.target.closest('button'); if (b) { s.vm = +b.dataset.v; redo(); } };
      $('ci-list').onclick = e => {
        const b = e.target.closest('button[data-a]'); if (!b) return;
        const i = +b.dataset.i, c = s.comps[i], a = b.dataset.a;
        if (a === 'up' || a === 'dn') { c.R = Math.min(100, Math.max(1, c.R + (a === 'up' ? 1 : -1))); $('ci-r' + i).value = c.R; return draw(); }
        if (a === 'p') c.p = !c.p;
        if (a === 'x' && s.comps.length > 1) { s.comps.splice(i, 1); if (s.vm >= s.comps.length) s.vm = s.comps.length - 1; }
        redo();
      };
      $('ci-list').oninput = e => { const v = +e.target.value; if (e.target.dataset.i && v >= 1 && v <= 100) { s.comps[+e.target.dataset.i].R = v; draw(); } };
      $('ci-list').onchange = e => { if (e.target.dataset.i) e.target.value = s.comps[+e.target.dataset.i].R; }; // snap bad input back

      // Moving dots: one loop for the tool's life, speed ∝ the current in each wire.
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        let fpos = 0, fl = 0; // flow position, added up frame by frame so a speed change does not jump
        const tick = t => { if (!el.isConnected) return; fpos += (fl ? t - fl : 0) / 1000 * (TT.speed || 1); fl = t; el.querySelectorAll('.ci-flow').forEach(p => p.style.strokeDashoffset = -(fpos * p.dataset.s) % 18); requestAnimationFrame(tick); };
        requestAnimationFrame(tick);
      }

      let ch, tries;
      const newQ = () => {
        ch = TT.ciChallenge(TT.level('ci')); tries = 0;
        const shown = ch.comps.map((c, i) => i === ch.unk ? { ...c, lab: '?' } : c), nm = names(shown), n = TT.ciSolve(ch.comps, ch.V);
        paint($('ci-qsvg'), svgNet(shown, nm, ch.V, true, n, ch.vm >= 0 ? ch.vm : ch.ask === 'V' ? ch.j : -1, true, ch.show));
        $('ci-qsvg').setAttribute('aria-label', `Challenge circuit: ${ch.V} V cell, ${describe(shown, nm)}`);
        $('ci-q').textContent = `A ${ch.V} V battery with ${describe(shown, nm)}. ${ch.q}`;
        $('ci-unit').textContent = ch.unit ? `(${ch.unit})` : ''; $('ci-ans').value = ''; $('ci-fb').textContent = ''; $('ci-fb').className = '';
      };
      $('ci-new').onclick = newQ;
      $('ci-chk').onclick = () => {
        const g = parseFloat($('ci-ans').value), fb = $('ci-fb');
        if (!Number.isFinite(g)) { fb.className = 'bad'; fb.textContent = 'Type a number first.'; return; }
        const ok = TT.ciCheck(g, ch.answer); tries++;
        fb.className = ok ? 'ok' : 'bad';
        fb.textContent = ok ? `Correct: ${ch.answer}${ch.unit && ' ' + ch.unit}.${ch.why ? ' ' + ch.why : ''}` : tries < 2 ? `Not quite. ${ch.ask === 'P' ? 'Find the voltage across it and the current through it, then P = V × I.' : ch.ask === 'ratio' ? 'Parallel branches have the same voltage, so I = V ÷ R in each.' : ch.unk >= 0 ? 'Use the reading to find the current or voltage you are missing, then R = V ÷ I.' : ch.ask === 'R' ? 'Work out any parallel part first (1/R = 1/R₁ + 1/R₂), then add series parts.' : ch.ask === 'I' ? 'Find the total resistance first, then I = V ÷ R.' : 'Find the current first. Series: V = I × R. Parallel branches share the same voltage.'} Try again.`
          : `Not quite. The answer is ${ch.answer}${ch.unit && ' ' + ch.unit}.${ch.why ? ' ' + ch.why : ''}`;
      };

      redo(); newQ();
      TT.parts(el, [{ key: 'old', label: 'Circuit lab' }, { key: 'sn', label: 'Sensor circuit', html: sensHTML(), mount: senseMount }]);
    }
  };

  // Printable worksheet question (worksheet.js): the circuit is described in words instead of drawn.
  // The ammeter is on the main wire; a voltmeter question names the resistor it is across.
  TT.qmakers.circuit = { make: lv => {
    const c = TT.ciChallenge(lv), nm = (x, i) => `R${i + 1} (${i === c.unk ? 'unknown' : x.R + ' Ω'})`, list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a.at(-1) : a[0];
    const ser = c.comps.map(nm).filter((_, i) => !c.comps[i].par), par = c.comps.map(nm).filter((_, i) => c.comps[i].par);
    const net = !par.length ? `${list(ser)} in series` : !ser.length ? `${list(par)} in parallel` : `${list(ser)} in series with a parallel pair, ${list(par)}`;
    return { q: `A ${c.V} V battery is connected to ${net}. An ammeter measures the current from the battery.\n${c.q}`, a: `${c.answer}${c.unit ? ' ' + c.unit : ''}` + (c.why ? ' — ' + c.why : '') };
  } };
})(globalThis.TT = globalThis.TT || {});
