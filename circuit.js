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

  TT.tools.circuit = {
    name: 'Circuit lab', subject: 'Physics', level: 'Sec 3–4', blurb: 'Series and parallel bulbs, a switch and meters. Change the voltage and watch the bulbs.',
    mount(el) {
      const s = { mode: 'series', V: 6, R1: 4, R2: 8, closed: true };
      const sl = (k, label, min, max, step, unit) => `<label for="ci-${k}">${label} <b id="ci-${k}v"></b> ${unit}</label><input type="range" id="ci-${k}" min="${min}" max="${max}" step="${step}" value="${s[k]}">`;
      el.innerHTML = `
      <div class="split">
        <svg id="ci-svg" viewBox="0 0 420 300" class="circ" role="img" aria-label="Circuit diagram"></svg>
        <div class="panel">
          <div class="seg" role="group" aria-label="Circuit type">${['one', 'series', 'parallel'].map(m => `<button data-m="${m}">${{ one: 'One bulb', series: 'Series', parallel: 'Parallel' }[m]}</button>`).join('')}</div>
          ${sl('V', 'Battery', 1.5, 12, 1.5, 'V')}${sl('R1', 'Bulb A', 1, 20, 1, 'Ω')}<div id="ci-r2">${sl('R2', 'Bulb B', 1, 20, 1, 'Ω')}</div>
          <button id="ci-sw" class="pri"></button>
          <div class="scroll"><table id="ci-tab"></table></div>
          <p class="note" id="ci-rule"></p>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), f = x => +x.toFixed(2);
      const bulb = (x, y, P, name) => { const g = Math.min(1, P / 9); return `<g transform="translate(${x},${y})"><circle r="${16 + 22 * g}" fill="#ffd23f" opacity="${g * .55}"/><circle r="16" class="bulb" style="fill:${g ? `rgb(255,${200 + 40 * g | 0},${60 + 80 * (1 - g) | 0})` : ''}"/><path d="M-9 -9 L9 9 M9 -9 L-9 9" class="wire"/><text y="34" class="lbl">${name}</text></g>`; };
      const draw = () => {
        const r = TT.circuit(s.mode, s.V, s.R1, s.R2, s.closed), two = s.mode !== 'one';
        ['V', 'R1', 'R2'].forEach(k => $('ci-' + k + 'v').textContent = s[k]);
        $('ci-r2').hidden = !two;
        el.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === s.mode));
        $('ci-sw').textContent = s.closed ? 'Open the switch' : 'Close the switch';
        // Loop: battery left, switch top, bulbs right; parallel splits into two branches.
        let g = `<path d="M60 150 V40 H360 V260 H60 V150" class="wire${s.closed ? ' live' : ''}"/>`;
        g += `<g transform="translate(60,150)"><rect x="-22" y="-14" width="44" height="28" class="bg"/><line x1="-18" y1="-6" x2="18" y2="-6" class="wire" stroke-width="4"/><line x1="-10" y1="6" x2="10" y2="6" class="wire" stroke-width="8"/><text x="-30" y="5" class="lbl" text-anchor="end">${s.V} V</text></g>`;
        g += `<g transform="translate(170,40)"><rect x="-26" y="-10" width="52" height="20" class="bg"/><circle cx="-20" r="4" class="dot"/><circle cx="20" r="4" class="dot"/><line x1="-20" x2="${s.closed ? 20 : 12}" y2="${s.closed ? 0 : -16}" class="wire"/></g>`;
        g += `<g transform="translate(260,40)"><circle r="15" class="meter"/><text y="5" class="lbl">A</text><text y="-22" class="lbl">${f(r.I)} A</text></g>`;
        if (s.mode === 'one') g += bulb(360, 150, r.b[0].P, 'A');
        else if (s.mode === 'series') g += bulb(360, 105, r.b[0].P, 'A') + bulb(360, 200, r.b[1].P, 'B');
        else g += `<path d="M360 80 H280 V220 H360" class="wire${s.closed ? ' live' : ''}"/>` + bulb(360, 150, r.b[0].P, 'A') + bulb(280, 150, r.b[1].P, 'B');
        $('ci-svg').innerHTML = g;
        const rows = r.b.map((b, i) => `<tr><td>Bulb ${'AB'[i]}</td><td>${s[i ? 'R2' : 'R1']} Ω</td><td>${f(b.V)} V</td><td>${f(b.I)} A</td><td>${f(b.P)} W</td></tr>`).join('');
        $('ci-tab').innerHTML = `<thead><tr><th></th><th>Resistance</th><th>Voltage</th><th>Current</th><th>Power</th></tr></thead><tbody>${rows}<tr><td><b>Whole circuit</b></td><td>${s.closed ? f(r.R) + ' Ω' : 'open'}</td><td>${s.V} V</td><td>${f(r.I)} A</td><td>${f(r.b.reduce((a, b) => a + b.P, 0))} W</td></tr></tbody>`;
        $('ci-rule').textContent = !s.closed ? 'The switch is open, so there is a gap: no current flows and the bulbs are off.'
          : s.mode === 'series' ? 'Series: the same current flows through both bulbs. The voltages add up to the battery voltage. Total R = R₁ + R₂.'
            : s.mode === 'parallel' ? 'Parallel: each bulb gets the full battery voltage. The currents add up. 1/R = 1/R₁ + 1/R₂, so the total is less than either bulb.'
              : 'Ohm\'s law: current = voltage ÷ resistance (I = V/R).';
      };
      el.querySelectorAll('.seg button').forEach(b => b.onclick = () => { s.mode = b.dataset.m; draw(); });
      ['V', 'R1', 'R2'].forEach(k => $('ci-' + k).oninput = e => { s[k] = +e.target.value; draw(); });
      $('ci-sw').onclick = () => { s.closed = !s.closed; draw(); };
      draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
