(TT => {
  // Each reaction: amounts chosen so the gas fits a 100 cm³ syringe. Acid is always in excess for the solids.
  TT.rtRx = {
    marble: { name: 'Marble chips + hydrochloric acid', eq: 'CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂', gas: 'carbon dioxide', solid: 'calcium carbonate (marble)', sizes: ['large chips', 'small chips', 'powder'], sf: [0.5, 1, 4], k0: 0.02, cat: false,
      setup: '0.40 g of marble (0.004 mol) with 50 cm³ of acid in excess', V: () => 96 },
    mg: { name: 'Magnesium + hydrochloric acid', eq: 'Mg + 2HCl → MgCl₂ + H₂', gas: 'hydrogen', solid: 'magnesium', sizes: ['ribbon', 'turnings', 'powder'], sf: [0.6, 1, 4], k0: 0.03, cat: false,
      setup: '0.096 g of magnesium (0.004 mol) with 50 cm³ of acid in excess', V: () => 96 },
    h2o2: { name: 'Hydrogen peroxide (manganese(IV) oxide catalyst)', eq: '2H₂O₂ → 2H₂O + O₂', gas: 'oxygen', solid: 'manganese(IV) oxide', sizes: ['lumps', 'granules', 'powder'], sf: [0.3, 1, 3], k0: 0.03, cat: true,
      setup: '10 cm³ of hydrogen peroxide; the catalyst is not used up', V: c => 120 * c },
  };
  // V(t) = Vmax(1 − e^(−kt)). Temperature (×2 per 10 °C), particle size and catalyst change k only; Vmax comes from the limiting reactant.
  TT.rtRun = ({ rx, T, c, size, cat }) => {
    const R = TT.rtRx[rx], Vmax = +R.V(c).toFixed(2);
    const k = R.k0 * (R.cat ? (cat ? R.sf[size] : 0.004) : R.sf[size]) * c * 2 ** ((T - 25) / 10);
    return { Vmax, k, V: t => Vmax * (1 - Math.exp(-k * t)), rate0: Vmax * k };
  };

  TT.tools.rates = {
    name: 'Rates of reaction', subject: 'Chemistry', level: 'Sec 3–4', blurb: 'Change temperature, concentration, particle size and catalyst; compare gas-volume graphs and watch the collisions.',
    mount(el) {
      const s = { rx: 'marble', T: 25, c: 1, size: 1, cat: true }; let prev = { ...s, size: 0 }, t = 300, last = 0, quiz = null;
      el.innerHTML = `<style>.rt-svg{width:100%;display:block;background:#fff;border:2px solid var(--line);border-radius:16px}.rt-svg text{font:700 12px Nunito,sans-serif;fill:#14161f;text-anchor:middle}</style>
      <div class="split">
        <div><svg class="rt-svg" id="rt-g" viewBox="0 0 460 300" role="img" aria-label="Graph of gas volume against time"></svg>
          <svg class="rt-svg" id="rt-p" viewBox="0 0 460 170" role="img" aria-label="Particles colliding" style="margin-top:8px"></svg>
          <p class="note" id="rt-pn"></p></div>
        <div class="panel">
          <label for="rt-rx">Reaction</label><select id="rt-rx">${Object.entries(TT.rtRx).map(([k, r]) => `<option value="${k}">${r.name}</option>`).join('')}</select>
          <label for="rt-T">Temperature <b id="rt-Tv"></b> °C</label><input type="range" id="rt-T" min="15" max="55" step="5" value="25">
          <label for="rt-c">Concentration <b id="rt-cv"></b> mol/dm³</label><input type="range" id="rt-c" min="0.2" max="2" step="0.1" value="1">
          <label for="rt-s">Particle size: <b id="rt-sv"></b></label><input type="range" id="rt-s" min="0" max="2" step="1" value="1">
          <label><input type="checkbox" id="rt-cat" checked> Add the catalyst</label>
          <div class="row"><button class="pri" id="rt-go">Run again</button></div>
          <p class="note" id="rt-eq"></p><ul class="facts" id="rt-why"></ul>
          <div class="card"><b>Challenge</b><p id="rt-q">Press New question.</p><div class="row" id="rt-o"></div><button class="pri" id="rt-new">New question</button><p id="rt-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), R = () => TT.rtRx[s.rx];
      const X = x => 50 + x * 1.35, Y = v => 260 - v * 2.2;
      const curve = (run, upto) => { let d = ''; for (let x = 0; x <= upto; x += 3) d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(run.V(x)).toFixed(1); return d; };
      const graph = () => {
        const now = TT.rtRun(s), old = TT.rtRun(prev);
        let g = '<path d="M50 20 V260 H460" fill="none" stroke="#14161f" stroke-width="1.5"/>';
        for (let v = 0; v <= 100; v += 20) g += `<text x="36" y="${Y(v) + 4}">${v}</text><line x1="50" x2="460" y1="${Y(v)}" y2="${Y(v)}" stroke="#0001"/>`;
        for (let x = 0; x <= 300; x += 60) g += `<text x="${X(x)}" y="278">${x}</text>`;
        g += `<text x="255" y="296">time (s)</text><text x="14" y="140" transform="rotate(-90 14 140)">volume of ${R().gas} (cm³)</text>`;
        g += `<path d="${curve(old, 300)}" fill="none" stroke="#8a8f9c" stroke-width="3" stroke-dasharray="7 6"/><path d="${curve(now, t)}" fill="none" stroke="#2f54eb" stroke-width="4"/>`;
        g += `<circle cx="${X(t)}" cy="${Y(now.V(t))}" r="6" fill="#e4002b"/><text x="400" y="220" style="fill:#2f54eb">— this run</text><text x="400" y="238" style="fill:#8a8f9c">- - previous run</text>`;
        g += `<text x="${Math.min(X(t) + 30, 425)}" y="${Y(now.V(t)) + 22}">${now.V(t).toFixed(0)} cm³</text>`;
        $('rt-g').innerHTML = g;
      };
      const explain = () => {
        const now = TT.rtRun(s), old = TT.rtRun(prev), r = now.rate0 / old.rate0, out = [];
        out.push(`Initial rate: ${now.rate0.toFixed(1)} cm³/s (${r > 1.05 ? r.toFixed(1) + '× faster than' : r < 0.95 ? (1 / r).toFixed(1) + '× slower than' : 'the same as'} the previous run). The steeper the start of the graph, the faster the reaction.`);
        out.push(Math.abs(now.Vmax - old.Vmax) < 0.01 ? `Final volume ${now.Vmax} cm³ is the same as before: the ${R().cat ? 'hydrogen peroxide' : R().solid} runs out (it is the limiting reactant) and its amount did not change.` : `Final volume ${now.Vmax} cm³ (was ${old.Vmax}): more hydrogen peroxide reacting gives more oxygen.`);
        if (s.T !== prev.T) out.push(`Hotter particles move faster and collide more often, and more collisions have at least the activation energy, so more are successful. Roughly every 10 °C rise doubles the rate.`);
        if (s.c !== prev.c) out.push(`Higher concentration means more reacting particles in the same volume, so collisions happen more often.`);
        if (s.size !== prev.size) out.push(`Smaller pieces have a larger total surface area, so more particles are exposed and collisions happen more often.`);
        if (s.cat !== prev.cat && R().cat) out.push(`A catalyst gives an alternative pathway with a lower activation energy, so more collisions succeed. It is not used up.`);
        $('rt-why').innerHTML = out.map(x => `<li>${x}</li>`).join('');
        $('rt-eq').textContent = `${R().eq}. ${R().setup}.`;
      };
      const sync = () => {
        $('rt-Tv').textContent = s.T; $('rt-cv').textContent = s.c; $('rt-sv').textContent = R().sizes[s.size];
        $('rt-cat').disabled = !R().cat; $('rt-cat').parentElement.style.opacity = R().cat ? 1 : .5;
        $('rt-pn').textContent = R().cat ? (s.cat ? 'Hydrogen peroxide molecules (red) react on the surface of the catalyst (grey).' : 'With no catalyst, hardly any collisions have enough energy: the reaction is very slow.')
          : `Acid particles (red) collide with the surface of the ${R().solid} (grey). Yellow flashes are successful collisions. No catalyst is normally used for this reaction.`;
        explain(); graph();
      };
      const change = (k, v) => { prev = { ...s }; s[k] = v; t = 0; sync(); };
      $('rt-rx').onchange = e => { s.rx = e.target.value; s.c = s.rx === 'h2o2' ? 0.6 : 1; $('rt-c').max = s.rx === 'h2o2' ? 0.8 : 2; $('rt-c').value = s.c; prev = { ...s, size: 0 }; t = 0; sync(); };
      $('rt-T').oninput = e => change('T', +e.target.value);
      $('rt-c').oninput = e => change('c', +e.target.value);
      $('rt-s').oninput = e => change('size', +e.target.value);
      $('rt-cat').onchange = e => change('cat', e.target.checked);
      $('rt-go').onclick = () => { t = 0; };
      // Particle picture: plain objects updated each frame.
      let P = [], flashes = [];
      const solidRects = () => {
        if (R().cat && !s.cat) return [];
        const n = [1, 3, 8][s.size], w = [90, 46, 22][s.size], out = [];
        for (let i = 0; i < n; i++) out.push({ x: 20 + (i % 4) * (w + 8) * (s.size === 2 ? 1 : 1.3), y: 150 - w - Math.floor(i / 4) * (w + 8), w });
        return out;
      };
      const frame = ts => {
        if (!el.isConnected) return;
        const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
        if (t < 300) { t = Math.min(300, t + dt * 25); graph(); }
        const want = Math.round(10 * s.c) + 4, sp = 60 * (1 + (s.T - 25) / 40);
        while (P.length < want) P.push({ x: 200 + Math.random() * 240, y: 10 + Math.random() * 140, a: Math.random() * 6.28 });
        P.length = want;
        const rects = solidRects(), Ea = R().cat && s.cat ? 1.5 : 3, kT = 1 + (s.T - 25) / 30;
        for (const p of P) {
          p.x += Math.cos(p.a) * sp * dt; p.y += Math.sin(p.a) * sp * dt;
          if (p.x < 6 || p.x > 454) { p.a = Math.PI - p.a; p.x = Math.max(6, Math.min(454, p.x)); }
          if (p.y < 6 || p.y > 164) { p.a = -p.a; p.y = Math.max(6, Math.min(164, p.y)); }
          for (const r of rects) if (p.x > r.x - 5 && p.x < r.x + r.w + 5 && p.y > r.y - 5 && p.y < r.y + r.w + 5) {
            p.a += Math.PI + (Math.random() - .5); p.x += Math.cos(p.a) * 8; p.y += Math.sin(p.a) * 8;
            if (-Math.log(Math.random()) * kT > Ea) flashes.push({ x: p.x, y: p.y, life: 0.5 });
          }
        }
        flashes = flashes.filter(f => (f.life -= dt) > 0);
        $('rt-p').innerHTML = rects.map(r => `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.w}" rx="3" fill="#b9bdc8" stroke="#6b7080"/>`).join('')
          + P.map(p => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="5" fill="#e4002b"/>`).join('')
          + flashes.map(f => `<circle cx="${f.x.toFixed(1)}" cy="${f.y.toFixed(1)}" r="${(14 - f.life * 16).toFixed(1)}" fill="none" stroke="#ffcc29" stroke-width="4"/>`).join('');
        requestAnimationFrame(frame);
      };
      const QS = [['Run B uses powdered marble instead of large chips (same mass). Its graph is…', 'steeper, same final volume', ['steeper, same final volume', 'steeper, higher final volume', 'less steep, same final volume']],
        ['Run B uses acid at a lower temperature. Its graph is…', 'less steep, same final volume', ['steeper, same final volume', 'less steep, same final volume', 'less steep, lower final volume']],
        ['Why does the graph level off?', 'a reactant has been used up', ['the catalyst is used up', 'a reactant has been used up', 'the gas stops dissolving']],
        ['Why does a catalyst speed up a reaction?', 'it lowers the activation energy', ['it gives particles more energy', 'it lowers the activation energy', 'it increases the concentration']],
        ['Half the volume of hydrogen peroxide (same concentration) is used. The final volume of oxygen is…', 'halved', ['the same', 'halved', 'doubled']]];
      $('rt-new').onclick = () => {
        const [q, a, o] = TT.pick(QS); quiz = a; $('rt-q').textContent = q; $('rt-r').textContent = '';
        $('rt-o').innerHTML = TT.shuffle(o).map(x => `<button data-o="${x}">${x}</button>`).join('');
        $('rt-o').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = b.dataset.o === quiz; $('rt-r').textContent = ok ? 'Correct!' : `No: ${quiz}.`; $('rt-r').className = ok ? 'ok' : 'bad'; });
      };
      sync(); requestAnimationFrame(frame);
    }
  };
})(globalThis.TT = globalThis.TT || {});
