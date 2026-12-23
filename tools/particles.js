(TT => {
  TT.paState = (T, mp = 0, bp = 100) => T < mp ? 'solid' : T < bp ? 'liquid' : 'gas';
  // Heating ice at a steady rate. Boiling takes 6.8 times as long as melting: 2260 J/g to boil against 334 J/g to melt.
  const HEAT = [[10, -20, 0, 'solid', 'Ice warms up'], [20, 0, 0, 'melting', 'Melting at 0 °C: solid and liquid together'], [100, 0, 100, 'liquid', 'Water warms up'],
    [136, 100, 100, 'boiling', 'Boiling at 100 °C: liquid and gas together'], [10, 100, 120, 'gas', 'Steam warms up']];
  const COOL = HEAT.slice().reverse().map(([d, a, b, s, l]) => [d, b, a, { melting: 'freezing', boiling: 'condensing' }[s] || s,
    { melting: 'Freezing at 0 °C: liquid and solid together', boiling: 'Condensing at 100 °C: gas and liquid together' }[s] || l.replace('warms up', 'cools down')]);
  TT.paCurveLen = HEAT.reduce((sum, r) => sum + r[0], 0);
  TT.paCurve = (t, cool = false) => {
    let s = 0;
    for (const [d, a, b, phase, label] of cool ? COOL : HEAT) { if (t <= s + d) { const f = (t - s) / d; return { T: +(a + (b - a) * f).toFixed(1), phase, label, f }; } s += d; }
    const L = (cool ? COOL : HEAT).at(-1); return { T: L[2], phase: L[3], label: L[4], f: 1 };
  };
  // Pressure of a fixed amount of gas, 100 kPa at 100 cm³ and 25 °C (p ∝ T/V, T in kelvin).
  TT.paPressure = (V, T) => +(100 * (100 / V) * ((T + 273) / 298)).toFixed(1);
  // Where the white ring of ammonium chloride forms, as a fraction of the tube from the ammonia end.
  TT.paRing = (Mr1 = 17, Mr2 = 36.5) => Math.sqrt(Mr2) / (Math.sqrt(Mr1) + Math.sqrt(Mr2));

  const FACTS = {
    solid: ['Packed closely in a regular pattern', 'Vibrate about fixed positions', 'Very strong forces of attraction', 'Fixed shape and fixed volume'],
    liquid: ['Close together but in a random arrangement', 'Slide past one another', 'Strong forces of attraction', 'Fixed volume, takes the shape of its container'],
    gas: ['Far apart, randomly arranged', 'Move quickly and freely in all directions', 'Very weak forces of attraction', 'No fixed shape or volume; can be compressed'],
  };
  const WATER = {
    melting: ['ice', 'water', 'gains heat', 'Ice gains heat and melts into water at 0 °C.', ['an ice cream melting in the sun', 'ice cubes in a drink turning to water', 'butter softening in a hot pan']],
    freezing: ['water', 'ice', 'loses heat', 'Water loses heat and freezes into ice at 0 °C.', ['making ice cubes in the freezer', 'ice lollies setting in the freezer']],
    evaporation: ['water', 'water vapour', 'gains heat', 'Water gains heat and slowly changes into water vapour at its surface, at any temperature. Wind, heat and a large exposed area make it faster.', ['wet clothes drying on a bamboo pole', 'puddles drying after the rain', 'sweat drying and cooling your skin']],
    boiling: ['water', 'water vapour', 'gains heat', 'Water boils at 100 °C: bubbles of water vapour form all through the liquid, quickly.', ['a kettle boiling', 'cooking noodles in a pot of boiling water']],
    condensation: ['water vapour', 'water', 'loses heat', 'Warm water vapour touches a cooler surface, loses heat and condenses into tiny water droplets.', ['droplets on the outside of a cold can of drink', 'a bathroom mirror misting up after a hot shower', 'the inside of a car window misting up']],
  };

  // One challenge {q, a, o, why?} at level 1 Easy, 2 Medium (the original, which follows the tool's mode), 3 Hard. Right button = option equal to a.
  const QS = [['Particles vibrate about fixed positions.', 'solid'], ['Particles slide past one another.', 'liquid'], ['Particles are far apart and move freely.', 'gas'], ['It has a fixed volume but no fixed shape.', 'liquid'], ['It can be compressed easily.', 'gas'], ['It has a fixed shape.', 'solid']];
  const SOA = ['solid', 'liquid', 'gas'];
  TT.paQ = (lv, mode) => {
    if (lv === 1) {
      if (TT.rint(0, 1)) { const T = TT.pick([-20, -10, 10, 25, 50, 80, 110, 120]); return { q: `Water melts at 0 °C and boils at 100 °C. What state is water at ${T} °C?`, a: TT.paState(T), o: SOA.slice() }; }
      const [q, a] = TT.pick(QS); return { q: 'Which state? ' + q, a, o: SOA.slice() };
    }
    if (lv === 2) {
      let q, a, o;
      if (mode === 'water') { const k = TT.pick(Object.keys(WATER)); q = `Which change is this: ${TT.pick(WATER[k][4])}?`; a = k; o = Object.keys(WATER); }
      else if (mode === 'curve' || mode === 'press' || mode === 'diff') { [q, a, o] = TT.pick([['On a heating curve, why is the line flat while ice melts?', 'energy overcomes forces of attraction', ['energy overcomes forces of attraction', 'the heater is switched off', 'the particles slow down']], ['Why does the pressure rise when a gas is squashed into a smaller volume?', 'particles hit the walls more often', ['particles hit the walls more often', 'particles get bigger', 'particles get heavier']], ['Which gas diffuses faster?', 'ammonia (Mr 17)', ['ammonia (Mr 17)', 'hydrogen chloride (Mr 36.5)', 'they are equally fast']]]); }
      else { [q, a] = TT.pick(QS); q = 'Which state? ' + q; o = SOA.slice(); }
      return { q, a, o: o.slice() };
    }
    const k = TT.pick(['state', 'fast', 'ring', 'why']);
    if (k === 'state') {
      const [n, mp, bp] = TT.pick([['Mercury', -39, 357], ['Ethanol', -114, 78], ['Bromine', -7, 59], ['Oxygen', -218, -183], ['Sulfur', 115, 445], ['Substance X', -23, 77], ['Substance Y', 44, 280]]);
      const T = TT.pick([-200, -100, -30, -10, 0, 25, 60, 100, 200, 400, 500].filter(t => t !== mp && t !== bp)), a = TT.paState(T, mp, bp);
      return { q: `${n} has melting point ${mp} °C and boiling point ${bp} °C. What state is it at ${T} °C?`, a, o: SOA.slice(), why: T < mp ? `${T} °C is below the melting point.` : T < bp ? `${T} °C is between the melting and boiling points.` : `${T} °C is above the boiling point.` };
    }
    if (k === 'fast') {
      const G = TT.shuffle([['hydrogen', 2], ['helium', 4], ['methane', 16], ['ammonia', 17], ['nitrogen', 28], ['oxygen', 32], ['hydrogen chloride', 36.5], ['carbon dioxide', 44], ['chlorine', 71]]).slice(0, 3), slow = TT.rint(0, 1);
      const best = G.reduce((x, y) => (slow ? y[1] > x[1] : y[1] < x[1]) ? y : x), f = g => `${g[0]} (Mr ${g[1]})`;
      return { q: `At the same temperature, which gas diffuses ${slow ? 'slowest' : 'fastest'}?`, a: f(best), o: G.map(f), why: `Lighter particles move faster at the same temperature, so the ${slow ? 'heaviest' : 'lightest'} gas, ${best[0]}, diffuses ${slow ? 'slowest' : 'fastest'}.` };
    }
    if (k === 'ring') {
      const [n, M] = TT.pick([['hydrogen chloride', 36.5], ['hydrogen bromide', 81]]);
      return { q: `Cotton wool with ammonia (Mr 17) is put at one end of a long tube and cotton wool with ${n} (Mr ${M}) at the other. Where does the white solid ring form?`, a: `nearer the ${n} end`, o: [`nearer the ammonia end`, `exactly in the middle`, `nearer the ${n} end`],
        why: `Ammonia is lighter, so it diffuses faster and travels further before meeting the ${n} (about <span data-num>${Math.round(TT.paRing(17, M) * 100)}%</span> of the way along).` };
    }
    const [q, a, o, why] = TT.pick([['Why does the temperature stay the same while water boils, even though heating continues?', 'the energy is used to overcome the forces of attraction between particles', ['the energy is used to overcome the forces of attraction between particles', 'the thermometer cannot read above 100 °C', 'the particles stop moving', 'heat escapes as fast as it is supplied'], 'Latent heat separates the particles instead of speeding them up.'],
      ['Why is the boiling plateau on a heating curve longer than the melting plateau?', 'boiling must separate the particles completely, which needs more energy', ['boiling must separate the particles completely, which needs more energy', 'water is heated more slowly when boiling', 'melting happens at a lower temperature', 'gases have more particles than solids'], 'Melting only loosens the arrangement; boiling pulls the particles far apart.'],
      ['Why does sweat evaporating from your skin cool you down?', 'the most energetic particles escape, so the average energy of those left falls', ['the most energetic particles escape, so the average energy of those left falls', 'water is colder than skin', 'evaporation gives out heat', 'the particles slow down as they leave'], 'Evaporation takes in heat from your skin.'],
      ['A sealed can of gas is heated. Why does the pressure inside rise?', 'particles move faster and hit the walls more often and harder', ['particles move faster and hit the walls more often and harder', 'the particles get bigger', 'more particles are made', 'the can gets smaller'], 'Same volume, same number of particles, but faster particles.'],
      ['A gas syringe is pushed in to half its volume at the same temperature. What happens to the pressure?', 'it doubles', ['it doubles', 'it halves', 'it stays the same', 'it rises four times'], 'Same particles in half the space hit the walls twice as often.']]);
    return { q, a, o: TT.shuffle(o.slice()), why }; // the buttons are not shuffled on screen, so mix them here
  };

  TT.tools.particles = {
    name: 'Particle model', subject: 'Science', level: 'P4–Sec 4', blurb: 'Heat and cool solids, liquids and gases; heating curves, diffusion, gas pressure, and water changing state.',
    mount(el) {
      const MODES = { states: 'Solid, liquid, gas', curve: 'Heating curve', diff: 'Diffusion', press: 'Gas pressure', water: 'Water changes state (P)' };
      let mode = 'states', T = 20, time = 60, cool = false, playing = false, V = 100, Tg = 25, Td = 25, proc = 'evaporation', last = 0, clock = 0, hits = [], quiz = null;
      el.innerHTML = `<style>.pa-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px;touch-action:manipulation}.pa-svg text{font:700 12px Nunito,sans-serif;fill:#14161f;text-anchor:middle}
        .pa-w g{cursor:pointer}</style>
      <div class="seg" role="group" aria-label="Activity">${Object.entries(MODES).map(([k, v]) => `<button data-m="${k}">${v}</button>`).join('')}</div>
      <div class="split" style="margin-top:12px">
        <div><svg class="pa-svg" id="pa-box" viewBox="0 0 320 220" role="img" aria-label="Particles"></svg><svg class="pa-svg" id="pa-g" viewBox="0 0 320 200" role="img" aria-label="Graph" style="margin-top:8px"></svg></div>
        <div class="panel"><div id="pa-ctl"></div><p class="big" id="pa-big" aria-live="polite"></p><ul class="facts" id="pa-facts"></ul>
          <div class="card"><b>Challenge</b><p id="pa-q">Press New question.</p><div class="row" id="pa-o"></div><div class="row"><button class="pri" id="pa-new">New question</button>${TT.levelSel('pa')}</div><p id="pa-r" aria-live="polite"></p></div></div>
      </div>`;
      const $ = id => el.querySelector('#' + id), box = $('pa-box');
      const N = 30, sites = [...Array(N)].map((_, i) => ({ x: 88 + (i % 10) * 16, y: 204 - Math.floor(i / 10) * 16 }));
      let P = sites.map(s => ({ x: s.x, y: s.y, vx: 0, vy: 0, ph: Math.random() * 6.28 })), D = [], ring = [];
      const ctl = {
        states: `<label for="pa-T">Temperature of water <b id="pa-Tv"></b> °C</label><input type="range" id="pa-T" min="-40" max="140" step="5" value="${T}">`,
        curve: `<div class="seg" role="group" aria-label="Direction"><button data-c="0">Heating</button><button data-c="1">Cooling</button></div>
          <label for="pa-t">Time <b id="pa-tv"></b> s</label><input type="range" id="pa-t" min="0" max="${TT.paCurveLen}" value="${time}"><div class="row"><button class="pri" id="pa-play">Play</button>${TT.speedRow()}</div>`,
        diff: `<label for="pa-Td">Temperature <b id="pa-Tdv"></b> °C</label><input type="range" id="pa-Td" min="5" max="60" step="5" value="${Td}"><div class="row"><button class="pri" id="pa-rs">Start again</button></div>`,
        press: `<label for="pa-V">Volume of gas <b id="pa-Vv"></b> cm³ (push the plunger in)</label><input type="range" id="pa-V" min="20" max="100" step="5" value="${V}">
          <label for="pa-Tg">Temperature <b id="pa-Tgv"></b> °C</label><input type="range" id="pa-Tg" min="0" max="100" step="5" value="${Tg}">`,
        water: `<p class="note">Tap an arrow to see the change and everyday examples.</p><div class="row">${Object.keys(WATER).map(k => `<button data-p="${k}">${k}</button>`).join('')}</div>`,
      };
      const curveState = c => ({ melting: c.f < .5 ? 'solid' : 'liquid', freezing: c.f < .5 ? 'liquid' : 'solid', boiling: c.f < .5 ? 'liquid' : 'gas', condensing: c.f < .5 ? 'gas' : 'liquid' }[c.phase] || c.phase);
      const graph = () => {
        const X = t => 30 + t * 1.3, Y = v => 170 - (v + 20) * 1.1;
        let g = `<path d="M30 10 V170 H315" fill="none" stroke="#14161f"/>`, d = '';
        for (const v of [-20, 0, 50, 100, 120]) g += `<text x="16" y="${Y(v) + 4}">${v}</text>`;
        for (let t = 0; t <= TT.paCurveLen; t += 2) d += (d ? 'L' : 'M') + X(t) + ' ' + Y(TT.paCurve(t, cool).T).toFixed(1);
        const c = TT.paCurve(time, cool);
        g += `<path d="${d}" fill="none" stroke="#2f54eb" stroke-width="3"/><circle cx="${X(time)}" cy="${Y(c.T)}" r="6" fill="#e4002b"/>`;
        g += `<text x="170" y="190">time (heat ${cool ? 'taken away' : 'supplied'} at a steady rate)</text><text x="${X(cool ? 165 : 25)}" y="${Y(0) - 6}">${cool ? 'freezing' : 'melting'}</text><text x="${X(cool ? 45 : 175)}" y="${Y(100) - 6}">${cool ? 'condensing' : 'boiling'}</text><text x="12" y="10" style="text-anchor:start">°C</text>`;
        $('pa-g').innerHTML = g;
      };
      const facts = (big, list) => { $('pa-big').innerHTML = big; $('pa-facts').innerHTML = list.map(s => `<li>${s}</li>`).join(''); };
      const update = () => {
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === mode));
        $('pa-g').style.display = mode === 'curve' ? '' : 'none';
        if (mode === 'states') {
          $('pa-Tv').textContent = T; const s = TT.paState(T);
          facts(`${T} °C: ${{ solid: 'ice (solid)', liquid: 'water (liquid)', gas: 'steam (gas)' }[s]}`, FACTS[s].concat(['Heating gives the particles more kinetic energy, so they move faster. Water melts at 0 °C and boils at 100 °C.']));
        } else if (mode === 'curve') {
          const c = TT.paCurve(time, cool); $('pa-tv').textContent = Math.round(time); graph();
          el.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === (cool ? '1' : '0')));
          const flat = c.phase !== curveState(c) || ['melting', 'boiling', 'freezing', 'condensing'].includes(c.phase);
          facts(`<span data-num>${c.T}</span> °C — ${c.label}`, flat ? [cool ? 'The temperature stays constant: energy is given out as the particles are pulled closer by forces of attraction.' : 'The temperature stays constant even though heat is still supplied: the energy is used to overcome the forces of attraction between particles, not to speed them up.', 'This flat part of the graph is a plateau. A pure substance melts and boils at fixed temperatures.']
            : [`Only one state is present (${c.phase}). The temperature ${cool ? 'falls' : 'rises'} because the particles' kinetic energy ${cool ? 'falls' : 'rises'}.`]);
        } else if (mode === 'diff') {
          $('pa-Tdv').textContent = Td; const f = TT.paRing();
          facts('Ammonia meets hydrogen chloride', ['Cotton wool soaked in ammonia is at the left end, hydrochloric acid at the right. Both give off gases whose particles spread out by diffusion: they move randomly from high to low concentration.',
            `Where they meet they react: NH₃ + HCl → NH₄Cl, a white solid ring. It forms about <span data-num>${Math.round(f * 100)}%</span> of the way from the ammonia end.`, 'Ammonia (Mr 17) is lighter than hydrogen chloride (Mr 36.5), so its particles move faster and travel further. A higher temperature speeds both up. This is a model: the hot particles are drawn much faster than real ones, so the difference shows.']);
        } else if (mode === 'press') {
          $('pa-Vv').textContent = V; $('pa-Tgv').textContent = Tg;
          facts(`Pressure ≈ <span data-num>${TT.paPressure(V, Tg)}</span> kPa`, [`Gas pressure comes from particles hitting the walls. Hits on the plunger: <b id="pa-hits" data-num>…</b> per second.`, 'Smaller volume: the particles are closer together and hit the walls more often, so the pressure rises.', 'Higher temperature: the particles move faster and hit the walls harder and more often, so the pressure rises.']);
        } else {
          const w = WATER[proc]; el.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === proc));
          facts(`${proc[0].toUpperCase() + proc.slice(1)}: ${w[0]} → ${w[1]}`, [w[3], `The water ${w[2]}.`, 'Everyday examples: ' + w[4].join('; ') + '.']);
          waterPic();
        }
      };
      const waterPic = () => {
        const A = { melting: [95, 70, 'M110 95 H200'], freezing: [95, 145, 'M200 125 H110'], evaporation: [210, 60, 'M215 95 V55'], boiling: [270, 95, 'M260 95 L250 55'], condensation: [175, 30, 'M195 40 Q160 50 175 90'] };
        let g = `<rect x="20" y="90" width="60" height="60" rx="8" fill="#cfeaff" stroke="#6aa8d8" stroke-width="3"/><text x="50" y="175">ice</text><text x="50" y="190">(solid)</text>
          <path d="M215 100 V160 q0 8 8 8 h54 q8 0 8 -8 V100" fill="none" stroke="#14161f" stroke-width="2.5"/><path d="M217 118 H283 V160 q0 6 -6 6 H223 q-6 0 -6 -6 Z" fill="#7ec3f5"/><text x="250" y="190">water (liquid)</text>
          <g opacity=".6"><circle cx="230" cy="40" r="10" fill="#d8dde6"/><circle cx="246" cy="30" r="13" fill="#d8dde6"/><circle cx="264" cy="40" r="10" fill="#d8dde6"/></g><text x="250" y="16">water vapour (gas, invisible)</text>`;
        g += Object.entries(A).map(([k, [x, y, d]]) => `<g data-k="${k}" role="button" aria-label="${k}"><path d="${d}" fill="none" stroke="${k === proc ? '#e4002b' : '#8a8f9c'}" stroke-width="${k === proc ? 5 : 3}" marker-end="url(#pa-ar)"/><text x="${x}" y="${y}" style="fill:${k === proc ? '#e4002b' : '#14161f'}">${k}</text></g>`).join('');
        box.innerHTML = `<defs><marker id="pa-ar" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="context-stroke"/></marker></defs>` + g;
        box.querySelectorAll('[data-k]').forEach(n => n.onclick = () => { proc = n.dataset.k; update(); });
      };
      const resetDiff = () => { D = []; ring = []; for (let i = 0; i < 24; i++) D.push({ k: 0, x: 22, y: 90 + Math.random() * 40 }, { k: 1, x: 298, y: 90 + Math.random() * 40 }); };
      const setMode = m => {
        mode = m; $('pa-ctl').innerHTML = ctl[m]; playing = false;
        const on = (id, f) => $(id) && ($(id).oninput = e => { f(+e.target.value); update(); });
        on('pa-T', v => T = v); on('pa-t', v => time = v); on('pa-Td', v => Td = v); on('pa-V', v => V = v); on('pa-Tg', v => Tg = v);
        el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cool = b.dataset.c === '1'; time = 0; $('pa-t').value = 0; update(); });
        el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { proc = b.dataset.p; update(); });
        if ($('pa-play')) $('pa-play').onclick = () => { playing = !playing; if (time >= TT.paCurveLen) time = 0; $('pa-play').textContent = playing ? 'Pause' : 'Play'; };
        // Drag the time bar to any moment; a drag stops playback so the picture stays where the bar is.
        if ($('pa-t')) $('pa-t').oninput = e => { time = +e.target.value; playing = false; if ($('pa-play')) $('pa-play').textContent = 'Play'; update(); };
        if ($('pa-rs')) $('pa-rs').onclick = resetDiff;
        if (m === 'diff') resetDiff();
        if (m === 'press') P.forEach(p => { p.x = 40 + Math.random() * 100; p.vx = Math.random() - .5; p.vy = Math.random() - .5; });
        update();
      };
      const move = (state, Tc, dt) => {
        const sp = state === 'gas' ? 120 + 0.8 * (Tc + 50) : 15 + 0.3 * Math.max(0, Tc + 50), top = state === 'liquid' ? 128 : 8;
        P.forEach((p, i) => {
          if (state === 'solid') { const a = 0.6 + Math.max(0, Tc + 50) / 40; p.vx = p.vy = 0; p.x += (sites[i].x + a * Math.sin(p.ph + clock * 25) - p.x) * Math.min(1, dt * 6); p.y += (sites[i].y + a * Math.cos(p.ph * 2 + clock * 23) - p.y) * Math.min(1, dt * 6); return; }
          if (state === 'liquid') { const a = (Math.random() - .5) * 3; [p.vx, p.vy] = [p.vx * Math.cos(a) - p.vy * Math.sin(a), p.vx * Math.sin(a) + p.vy * Math.cos(a)]; if (p.y < top) p.vy += 400 * dt; }
          const m = Math.hypot(p.vx, p.vy) || 1, k = p.y < top && state === 'liquid' ? 1 : sp / m; p.vx *= k; p.vy *= k; if (!m || m === 1) { p.vx = sp; }
          p.x += p.vx * dt; p.y += p.vy * dt;
          const [x0, x1] = state === 'liquid' ? [87, 233] : [10, 310];
          if (p.x < x0) { p.x = x0; p.vx = Math.abs(p.vx); } if (p.x > x1) { p.x = x1; p.vx = -Math.abs(p.vx); }
          if (p.y > 210) { p.y = 210; p.vy = -Math.abs(p.vy); } if (p.y < 10) { p.y = 10; p.vy = Math.abs(p.vy); }
        });
        if (state === 'liquid') for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
          const a = P[i], b = P[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          if (d > 0 && d < 15) { const f = (15 - d) / 2 / d; a.x -= dx * f; a.y -= dy * f; b.x += dx * f; b.y += dy * f; }
        }
        box.innerHTML = `<path d="M${state === 'gas' ? '6 6 H314 V214 H6 Z' : '80 120 V214 H240 V120'}" fill="none" stroke="#8a8f9c" stroke-width="3"/>` +
          P.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="7.5" fill="#2f54eb" stroke="#14161f"/>`).join('') + `<text x="160" y="20">${state === 'gas' ? 'closed container' : ''}</text>`;
      };
      const frame = ts => {
        if (!el.isConnected) return;
        const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; clock += dt;
        if (mode === 'states') move(TT.paState(T), T, dt);
        else if (mode === 'curve') {
          if (playing) { time = Math.min(TT.paCurveLen, time + dt * 12 * (TT.speed || 1)); $('pa-t').value = time; if (time >= TT.paCurveLen) { playing = false; $('pa-play').textContent = 'Play'; } update(); }
          const c = TT.paCurve(time, cool); move(curveState(c), c.T, dt);
        } else if (mode === 'diff') {
          // Exaggerated on purpose: the real speed change with temperature is much smaller, so the difference shows (a model).
          const v = [1 / Math.sqrt(17), 1 / Math.sqrt(36.5)].map(x => x * 110 * Math.pow((Td + 273) / 298, 4));
          D.forEach(p => { p.x += (p.k ? -1 : 1) * v[p.k] * dt * (0.4 + Math.random() * 1.2); p.y += (Math.random() - .5) * 120 * dt; p.y = Math.max(86, Math.min(134, p.y)); });
          for (const a of D) if (!a.k && !a.gone) for (const b of D) if (b.k && !b.gone && Math.abs(a.x - b.x) < 6) { a.gone = b.gone = true; ring.push({ x: (a.x + b.x) / 2, y: Math.random() < .5 ? 88 : 132 }); break; }
          D = D.filter(p => !p.gone);
          box.innerHTML = `<rect x="10" y="80" width="300" height="60" rx="8" fill="#f3f6fa" stroke="#8a8f9c" stroke-width="3"/><rect x="10" y="84" width="16" height="52" fill="#cfe0ff"/><rect x="294" y="84" width="16" height="52" fill="#ffd6d6"/>
            <line x1="${10 + 300 * TT.paRing()}" x2="${10 + 300 * TT.paRing()}" y1="70" y2="150" stroke="#8a8f9c" stroke-dasharray="4 4"/><text x="40" y="66">ammonia, NH₃</text><text x="312" y="66" style="text-anchor:end">hydrogen chloride, HCl</text><text x="${10 + 300 * TT.paRing()}" y="166">white ring forms here</text>`
            + D.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="${p.k ? '#e4002b' : '#2f54eb'}"/>`).join('') + ring.map(r => `<rect x="${r.x - 3}" y="${r.y - 3}" width="6" height="6" fill="#fff" stroke="#14161f"/>`).join('');
        } else if (mode === 'press') {
          const W = 20 + V * 2.6, sp = 90 * Math.sqrt((Tg + 273) / 298);
          P.forEach(p => {
            const m = Math.hypot(p.vx, p.vy) || 1; p.vx *= sp / m; p.vy *= sp / m; p.x += p.vx * dt; p.y += p.vy * dt;
            if (p.x < 26) { p.x = 26; p.vx = Math.abs(p.vx); } if (p.x > W - 6) { p.x = W - 6; p.vx = -Math.abs(p.vx); hits.push(clock); }
            if (p.y < 66) { p.y = 66; p.vy = Math.abs(p.vy); } if (p.y > 174) { p.y = 174; p.vy = -Math.abs(p.vy); }
          });
          // Averaged over 6 seconds, so a gas never shows 0 hits per second.
          hits = hits.filter(h => h > clock - 6);
          if ($('pa-hits')) $('pa-hits').textContent = Math.max(1, Math.round(hits.length / Math.min(6, Math.max(clock, 1))));
          box.innerHTML = `<path d="M20 60 H300 M20 180 H300 M20 60 V180" stroke="#14161f" stroke-width="3" fill="none"/><rect x="${W}" y="62" width="10" height="116" fill="#8a8f9c"/><rect x="${W + 10}" y="114" width="${300 - W}" height="12" fill="#8a8f9c"/>`
            + P.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5" fill="#2f54eb"/>`).join('') + `<text x="160" y="40">gas syringe, end sealed</text>`;
        }
        requestAnimationFrame(frame);
      };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m));
      $('pa-new').onclick = () => {
        quiz = TT.paQ(TT.level('pa'), mode); $('pa-q').textContent = quiz.q; $('pa-r').textContent = '';
        $('pa-o').innerHTML = quiz.o.map(x => `<button data-o="${TT.esc(x)}">${TT.esc(x)}</button>`).join('');
        $('pa-o').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = b.dataset.o === quiz.a; $('pa-r').innerHTML = (ok ? 'Correct!' : `No: ${TT.esc(quiz.a)}.`) + (quiz.why ? ' ' + quiz.why : ''); $('pa-r').className = ok ? 'ok' : 'bad'; });
      };
      setMode('states'); requestAnimationFrame(frame);
    }
  };

  // Printable worksheet question (worksheet.js): multiple choice, a random part of the tool each time.
  TT.qmakers.particles = { make: lv => { const c = TT.paQ(lv, TT.pick(['states', 'water', 'curve', 'press', 'diff'])); return { q: c.q, a: String(c.a), choices: TT.shuffle([...new Set(c.o.map(String))]) }; } };
})(globalThis.TT = globalThis.TT || {});
