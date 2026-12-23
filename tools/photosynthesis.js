(TT => {
  // Light intensity is inversely proportional to distance squared. 100 units at 10 cm.
  TT.lightAt = d => 100 * (10 / d) ** 2;
  // One optimum at 30 °C: the rate rises to it and falls on both sides, so warmer than 30 °C is never faster than 30 °C (checked in checks/photosynthesis.js).
  const tf = T => T <= 30 ? Math.pow(2, (T - 30) / 10) : Math.exp(-(((T - 30) / 6) ** 2)); // photosynthesis enzymes: optimum about 30 °C
  // Pondweed bubbles per minute: the factor in shortest supply sets the rate (limiting factors).
  // d = lamp distance (cm), c = sodium hydrogencarbonate added (%, supplies CO₂), T = water temperature (°C).
  TT.photoRate = (d, c, T) => {
    const lim = { light: 0.5 * TT.lightAt(d), 'carbon dioxide': 5 + 45 * c, temperature: 60 * tf(T) };
    const k = Object.keys(lim).reduce((a, b) => lim[b] < lim[a] ? b : a);
    return { rate: lim[k], limit: k, lim };
  };
  // Hydrogencarbonate indicator after a few hours: CO₂ up → yellow, same as air → red/orange, CO₂ down → purple.
  TT.INDICATOR = {
    bright: ['Leaf in bright light', 'purple', '#8e3fa8', 'Photosynthesis is faster than respiration, so the leaf takes in more CO₂ than it gives out. CO₂ in the tube falls, so the indicator turns purple.'],
    dim: ['Leaf in dim light', 'red / orange (no change)', '#e0553a', 'At this light intensity photosynthesis and respiration happen at the same rate (the compensation point). CO₂ taken in = CO₂ given out, so the colour stays red.'],
    dark: ['Leaf in the dark (tube wrapped in foil)', 'yellow', '#e8c12a', 'No light, so no photosynthesis. The leaf still respires and gives out CO₂. CO₂ rises, so the indicator turns yellow.'],
    snail: ['Snail in the light', 'yellow', '#e8c12a', 'An animal only respires: it gives out CO₂ and never takes it in, light or dark. The indicator turns yellow.'],
    none: ['No leaf (control)', 'red / orange (no change)', '#e0553a', 'Nothing is respiring or photosynthesising, so CO₂ stays the same as in the air. This control shows that the leaf causes the change in the other tubes.']
  };


  // Challenge questions: makeQ(level 1–3, rng) → { q, opts, ans, why }. Medium is the original set.
  const pk = (a, rng) => a[Math.floor(rng() * a.length)];
  const r1 = x => +x.toFixed(1);
  TT.pz = {
    easy: [
      ['Which gas do plants take in for photosynthesis?', ['Carbon dioxide', 'Oxygen', 'Nitrogen'], 'Carbon dioxide', 'Carbon dioxide + water → glucose + oxygen (light energy absorbed by chlorophyll).'],
      ['Which green pigment absorbs the light energy for photosynthesis?', ['Chlorophyll', 'Haemoglobin', 'Starch'], 'Chlorophyll', 'Chlorophyll is in the chloroplasts.'],
      ['Photosynthesis makes glucose and which gas?', ['Oxygen', 'Carbon dioxide', 'Hydrogen'], 'Oxygen', 'Carbon dioxide + water → glucose + oxygen.'],
      ['In which part of a leaf cell does photosynthesis happen?', ['Chloroplasts', 'Nucleus', 'Cell wall'], 'Chloroplasts', 'Chloroplasts contain chlorophyll.'],
      ['The lamp is moved closer to the pondweed. What happens to the light intensity?', ['It increases', 'It decreases', 'It stays the same'], 'It increases', 'Closer lamp → brighter light → more bubbles, while light is the limiting factor.']
    ],
    medium: [
      rng => { const [a, b] = pk([[20, 10], [10, 20], [30, 15], [40, 20], [15, 30]], rng), k = (a / b) ** 2; const f = x => x >= 1 ? `${x} times as bright` : `1/${1 / x} as bright`; return [`The lamp is moved from ${a} cm to ${b} cm. The light intensity becomes…`, [k, 1 / k, a / b, b / a].map(f), f(k)]; },
      rng => { const k = pk(Object.keys(TT.INDICATOR), rng), v = TT.INDICATOR[k]; return [`Hydrogencarbonate indicator, a few hours later: ${v[0].toLowerCase()}. What colour?`, ['purple', 'red / orange (no change)', 'yellow'], v[1]]; },
      () => ['The rate stays the same when the lamp is moved closer. What could be limiting it?', ['Light intensity', 'Carbon dioxide or temperature', 'Nothing'], 'Carbon dioxide or temperature'],
      () => ['What gas makes the bubbles from pondweed?', ['Oxygen', 'Carbon dioxide', 'Hydrogen'], 'Oxygen'],
      () => ['What does yeast make in anaerobic respiration?', ['Ethanol and carbon dioxide', 'Lactic acid', 'Oxygen and water'], 'Ethanol and carbon dioxide']
    ],
    hard: [
      // Inverse square law with awkward distances: rate ∝ light intensity ∝ 1/d².
      rng => {
        const [a, b] = pk([[25, 10], [10, 25], [30, 20], [20, 30], [40, 25], [15, 10], [10, 15], [50, 20], [20, 50], [24, 16]], rng), N = pk([6, 8, 12, 15, 20, 24], rng), f = x => r1(x) + (+r1(x) === 1 ? ' bubble' : ' bubbles') + ' per minute';
        return [`Pondweed gives ${N} bubbles per minute with the lamp ${a} cm away, and light is the limiting factor. The lamp is moved to ${b} cm. Assuming the rate is proportional to light intensity, what is the new rate?`,
          [N * (a / b) ** 2, N * a / b, N * (b / a) ** 2, N * b / a].map(f), f(N * (a / b) ** 2), `Light intensity ∝ 1/d², so the rate changes by (${a}/${b})² = ${r1((a / b) ** 2 * 100) / 100}: ${N} × ${r1((a / b) ** 2 * 100) / 100} ≈ ${r1(N * (a / b) ** 2)}.`];
      },
      // Find the limiting factor from what changes the rate.
      rng => {
        const L = pk(['light', 'carbon dioxide', 'temperature'], rng), ch = { light: 'the lamp is moved closer', 'carbon dioxide': 'more sodium hydrogencarbonate is added', temperature: 'the water is warmed from 15 °C to 25 °C' };
        const ans = { light: 'Light intensity', 'carbon dioxide': 'Carbon dioxide concentration', temperature: 'Temperature' }[L];
        return [`A student changes one thing at a time. The rate of bubbling ${Object.keys(ch).map(k => `${k === L ? 'rises' : 'does not change'} when ${ch[k]}`).join('; ')}. Which factor was limiting the rate?`,
          ['Light intensity', 'Carbon dioxide concentration', 'Temperature'], ans, `Only increasing the limiting factor speeds up photosynthesis; increasing a factor that is already in excess has no effect.`];
      },
      // Explain an indicator result.
      rng => {
        const k = pk(['bright', 'dim', 'dark'], rng), v = TT.INDICATOR[k], E = { bright: 'Photosynthesis is faster than respiration, so CO₂ in the tube falls', dim: 'Photosynthesis and respiration happen at the same rate, so CO₂ stays the same', dark: 'Only respiration happens, so CO₂ in the tube rises' };
        return [`Hydrogencarbonate indicator, a few hours later: ${v[0].toLowerCase()}. The indicator is ${v[1]}. Which explanation is correct?`, Object.values(E), E[k], v[3]];
      },
      // Balanced equation: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂.
      rng => {
        const k = pk([2, 3, 4, 5, 10], rng), [give, ask, n, ans] = pk([['carbon dioxide', 'glucose', 6 * k, k], ['glucose', 'oxygen', k, 6 * k], ['oxygen', 'carbon dioxide', 6 * k, 6 * k], ['carbon dioxide', 'water', 6 * k, 6 * k]], rng);
        return [`6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂. A leaf ${give === 'oxygen' ? 'gives out' : give === 'glucose' ? 'makes' : 'takes in'} ${n} molecules of ${give}. How many molecules of ${ask} ${ask === 'oxygen' ? 'are given out' : ask === 'glucose' ? 'are made' : 'are used'}?`,
          [...new Set([ans, ans === k ? 6 * k : k, ans * 2, ans + 6])].map(String), String(ans), `The equation has 6 CO₂, 6 H₂O and 6 O₂ for every 1 glucose. ${n} ${give} → ${ans} ${ask}.`];
      },
      // Starch test after destarching.
      rng => {
        const [part, has] = pk([['the part covered with black paper', false], ['the uncovered part', true], ['the white (no chlorophyll) part of a variegated leaf', false], ['the green part of a variegated leaf', true]], rng);
        return [`A plant is kept in the dark for 48 hours, then put in bright light for 6 hours. One leaf had part of it covered with black paper; another leaf is variegated (green and white). Each leaf is boiled, put in alcohol and tested with iodine. What colour is ${part}?`, ['Blue-black', 'Stays yellow-brown', 'Brick-red'], has ? 'Blue-black' : 'Stays yellow-brown',
          `The dark period destarches the leaf. ${has ? 'This part had light and chlorophyll, so it photosynthesised and made starch.' : 'This part lacked ' + (/white/.test(part) ? 'chlorophyll' : 'light') + ', so it made no starch.'}`];
      }
    ],
    makeQ(lv, rng = Math.random, kind) {
      const r = lv === 1 ? pk(TT.pz.easy, rng) : lv === 3 ? TT.pz.hard[kind ?? Math.floor(rng() * TT.pz.hard.length)](rng) : pk(TT.pz.medium, rng)(rng);
      return { q: r[0], opts: [...new Set(r[1])], ans: r[2], why: r[3] || '' };
    },
    ok: (Q, a) => a === Q.ans
  };

  TT.tools.photosynthesis = {
    name: 'Photosynthesis lab', subject: 'Biology', level: 'Sec 3–4', blurb: 'Count pondweed bubbles as you move the lamp, add CO₂ and change temperature, and find the limiting factor.',
    mount(el) {
      const s = { tab: 'exp', d: 20, c: 0.5, T: 25, ind: 'bright' };
      const sl = (k, label, min, max, step, unit) => `<label for="pz-${k}">${label} <b id="pz-${k}v"></b> ${unit}</label><input type="range" id="pz-${k}" min="${min}" max="${max}" step="${step}" value="${s[k]}">`;
      el.classList.add('pz-root');
      el.innerHTML = `<style>
        .pz-root [hidden]{display:none!important}
        .pz-svg{width:100%;background:#fdfcf8;border:2px solid var(--line);border-radius:14px}
        .pz-svg text{font:700 12px Nunito,sans-serif;fill:#14161f;text-anchor:middle}
        .pz-eq{font-size:clamp(16px,2vw,19px);line-height:1.6}.pz-eq b{color:var(--blue)}
      </style>
      <div class="seg" role="group" aria-label="Section">${[['exp', 'Pondweed experiment'], ['eq', 'Equations'], ['ind', 'Hydrogencarbonate indicator']].map(([k, t]) => `<button data-t="${k}">${t}</button>`).join('')}</div>
      <div id="pz-exp" class="split" style="margin-top:12px">
        <div>
          <svg id="pz-svg" class="pz-svg" viewBox="0 0 420 250" role="img" aria-label="Pondweed in a beaker with a lamp; bubbles of oxygen rise"></svg>
          ${sl('d', 'Lamp distance', 10, 60, 5, 'cm')}${sl('c', 'Sodium hydrogencarbonate (CO₂ supply)', 0, 1, 0.1, '%')}${sl('T', 'Water temperature', 5, 50, 1, '°C')}
        </div>
        <div>
          <p class="big" id="pz-rate"></p>
          <ul class="facts" id="pz-f"></ul>
          <svg id="pz-g" class="pz-svg" viewBox="0 0 320 200" role="img" aria-label="Limiting factors graph: rate against light intensity"></svg>
          <p class="note">The bubbles are oxygen, a product of photosynthesis. A heat shield (a tank of water) between the lamp and beaker keeps the temperature fair. Count bubbles for 1 minute at each distance and repeat.</p>
        </div>
      </div>
      <div id="pz-eq" class="pz-eq" style="margin-top:12px">
        <div class="card"><b>Photosynthesis</b> (in chloroplasts, needs light and chlorophyll)<br>carbon dioxide + water → glucose + oxygen<br><span class="mono">6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂</span><p class="note">Light energy is changed into chemical energy stored in glucose. The oxygen is released through the stomata (or as bubbles from pondweed).</p></div>
        <div class="card"><b>Aerobic respiration</b> (in mitochondria, needs oxygen)<br>glucose + oxygen → carbon dioxide + water (+ a lot of energy)<br><span class="mono">C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O</span><p class="note">It is the reverse of photosynthesis. ALL living cells respire, all the time, day and night.</p></div>
        <div class="card"><b>Anaerobic respiration</b> (no oxygen, releases much less energy)<br>In muscles: glucose → lactic acid (+ a little energy)<br><span class="mono">C₆H₁₂O₆ → 2C₃H₆O₃</span><br>In yeast: glucose → ethanol + carbon dioxide (+ a little energy)<br><span class="mono">C₆H₁₂O₆ → 2C₂H₅OH + 2CO₂</span><p class="note">After hard exercise the lactic acid causes an oxygen debt: extra oxygen is needed afterwards to break it down. Yeast's CO₂ makes bread rise; its ethanol is used in brewing.</p></div>
      </div>
      <div id="pz-ind" class="split" style="margin-top:12px">
        <div><svg id="pz-tubes" class="pz-svg" viewBox="0 0 420 230" role="img" aria-label="Test tubes of hydrogencarbonate indicator"></svg>
          <div class="chips row" id="pz-ic">${Object.entries(TT.INDICATOR).map(([k, v]) => `<button class="chip" data-i="${k}">${v[0]}</button>`).join('')}</div></div>
        <div><p class="big" id="pz-ib"></p><p id="pz-iw"></p>
          <ul class="facts"><li><b style="color:#c9a50f">Yellow</b>: more CO₂ than in air</li><li><b style="color:#e0553a">Red / orange</b>: same CO₂ as in air (starting colour)</li><li><b style="color:#8e3fa8">Purple</b>: less CO₂ than in air</li></ul></div>
      </div>
      <div class="card"><b>Challenge</b><p id="pz-q"></p><div class="row" id="pz-opts"></div><p id="pz-r" aria-live="polite"></p><div class="row"><button id="pz-new">New challenge</button>${TT.levelSel('pz')}</div></div>`;
      const $ = id => el.querySelector('#' + id), r1 = x => +x.toFixed(1);
      const tabs = () => { ['exp', 'eq', 'ind'].forEach(k => { $('pz-' + k).hidden = s.tab !== k; }); el.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === s.tab)); };
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { s.tab = b.dataset.t; tabs(); });

      const base = () => {
        const lx = 215 + (s.d - 10) * 3.2, I = TT.lightAt(s.d), glow = Math.min(1, I / 100);
        return `<rect x="70" y="60" width="130" height="170" rx="8" style="fill:rgba(120,190,255,${0.25 + s.c * 0.3});stroke:#555;stroke-width:3"/>
          <path d="M135 215 C125 180 150 160 135 120 M135 190 q-25 -10 -30 -30 M135 165 q25 -8 28 -28 M135 140 q-20 -5 -22 -25" style="fill:none;stroke:#2e7d32;stroke-width:6;stroke-linecap:round"/>
          <path d="M120 230 h30" style="stroke:#777;stroke-width:6"/><text x="135" y="50">${s.T} °C water</text>
          <circle cx="${lx}" cy="140" r="${30 + 40 * glow}" fill="#ffd23f" opacity="${0.35 * glow}"/><path d="M${lx + 12} 115 l25 -15 v80 l-25 -15 Z" style="fill:#555"/><circle cx="${lx}" cy="140" r="16" style="fill:#fff6b0;stroke:#a08000;stroke-width:2"/>
          <line x1="200" y1="240" x2="${lx}" y2="240" style="stroke:#14161f;stroke-width:1.5"/><text x="${(200 + lx) / 2}" y="236">${s.d} cm</text>`;
      };
      let bubbles = [], last = performance.now(), acc = 0;
      const frame = now => {
        if (!el.isConnected) return;
        const dt = Math.min(0.1, (now - last) / 1000); last = now;
        if (s.tab === 'exp') {
          acc += dt * TT.photoRate(s.d, s.c, s.T).rate / 60 * 4; // shown 4× faster than real time so it is easy to see
          while (acc >= 1) { acc--; bubbles.push({ x: 135 + (Math.random() * 30 - 15), y: 120 }); }
          bubbles.forEach(b => { b.y -= dt * 60; }); bubbles = bubbles.filter(b => b.y > 62);
          $('pz-svg').innerHTML = base() + bubbles.map(b => `<circle cx="${b.x}" cy="${b.y}" r="4" style="fill:#fff;stroke:#3a7bd5;stroke-width:1.5"/>`).join('');
        }
        requestAnimationFrame(frame);
      };
      const graph = () => {
        const X = I => 40 + I / 100 * 270, Y = r => 170 - r * 2.5, pts = c => Array.from({ length: 101 }, (_, i) => { const I = 1 + i * 0.99, d = 10 * Math.sqrt(100 / I); return `${X(I).toFixed(1)},${Y(TT.photoRate(d, c, s.T).rate).toFixed(1)}`; }).join(' ');
        const cur = TT.photoRate(s.d, s.c, s.T);
        $('pz-g').innerHTML = `<line x1="40" y1="170" x2="312" y2="170" stroke="#14161f"/><line x1="40" y1="10" x2="40" y2="170" stroke="#14161f"/><text x="176" y="192">light intensity (lamp closer →)</text><text x="16" y="90" transform="rotate(-90 16 90)">bubbles per minute</text>
          <polyline points="${pts(1)}" style="fill:none;stroke:#0a8754;stroke-width:2;stroke-dasharray:5 4"/><text x="290" y="${Y(TT.photoRate(10, 1, s.T).rate) - 6}" style="fill:#0a8754">1% CO₂</text>
          <polyline points="${pts(s.c)}" style="fill:none;stroke:#2f54eb;stroke-width:3"/><text x="290" y="${Y(TT.photoRate(10, s.c, s.T).rate) + 16}" style="fill:#2f54eb">${s.c}% now</text>
          <circle cx="${X(TT.lightAt(s.d))}" cy="${Y(cur.rate)}" r="6" fill="#e4002b"/>`;
      };
      const draw = () => {
        ['d', 'c', 'T'].forEach(k => { $('pz-' + k + 'v').textContent = s[k]; });
        const r = TT.photoRate(s.d, s.c, s.T), I = TT.lightAt(s.d);
        $('pz-rate').innerHTML = `<span data-num>${Math.round(r.rate)}</span> bubbles per minute`;
        const why = { light: 'Light is the limiting factor: move the lamp closer and the rate goes up. On the graph you are on the rising slope.', 'carbon dioxide': 'Carbon dioxide is the limiting factor: more light makes no difference (the graph is flat), but adding more sodium hydrogencarbonate raises the rate.', temperature: s.T > 30 ? 'Temperature is the limiting factor: above about 30 °C the enzymes for photosynthesis start to denature, so the rate falls.' : 'Temperature is the limiting factor: the enzymes for photosynthesis work slowly in cold water. Warm it up.' }[r.limit];
        $('pz-f').innerHTML = `<li>Light intensity ∝ 1 / distance². At ${s.d} cm: <span data-num>${r1(I)}</span> units (100 at 10 cm). Halving the distance makes the light 4 times as bright.</li><li>Rate allowed by light: <span data-num>${r1(r.lim.light)}</span>, by CO₂: <span data-num>${r1(r.lim['carbon dioxide'])}</span>, by temperature: <span data-num>${r1(r.lim.temperature)}</span> bubbles/min. The SMALLEST one sets the rate.</li><li><b>${why}</b></li>`;
        graph();
      };
      ['d', 'c', 'T'].forEach(k => $('pz-' + k).oninput = e => { s[k] = +e.target.value; draw(); });

      const ind = () => {
        const v = TT.INDICATOR[s.ind];
        el.querySelectorAll('#pz-ic .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.i === s.ind));
        $('pz-ib').innerHTML = `Turns <span style="color:${v[2]}">${v[1]}</span>`; $('pz-iw').textContent = v[3];
        $('pz-tubes').innerHTML = Object.entries(TT.INDICATOR).map(([k, t], i) => { const x = 50 + i * 80; return `<g opacity="${k === s.ind ? 1 : 0.45}"><path d="M${x - 18} 20 V170 a18 18 0 0 0 36 0 V20" style="fill:${t[2]};stroke:#333;stroke-width:${k === s.ind ? 4 : 2}"/>${k === 'dark' ? `<path d="M${x - 22} 18 V172 a22 22 0 0 0 44 0 V18" style="fill:#b0b6bf;opacity:.55"/>` : ''}${/bright|dim|dark/.test(k) ? `<ellipse cx="${x}" cy="60" rx="9" ry="20" fill="#2e7d32"/>` : k === 'snail' ? `<circle cx="${x}" cy="60" r="10" fill="#8d6e63"/>` : ''}<text x="${x}" y="215">${['bright', 'dim', 'dark', 'snail', 'control'][i]}</text></g>`; }).join('');
      };
      el.querySelectorAll('#pz-ic .chip').forEach(b => b.onclick = () => { s.ind = b.dataset.i; ind(); });

      const newQ = () => {
        const Q = TT.pz.makeQ(TT.level('pz'));
        $('pz-q').textContent = Q.q; $('pz-r').textContent = '';
        $('pz-opts').innerHTML = TT.shuffle(Q.opts).map(o => `<button data-a="${TT.esc(o)}">${TT.esc(o)}</button>`).join('');
        $('pz-opts').onclick = e => { const b = e.target.closest('button'); if (!b) return; const ok = TT.pz.ok(Q, b.dataset.a); $('pz-r').textContent = (ok ? 'Correct, well done!' : `Not yet. Answer: ${Q.ans}.`) + (Q.why ? ' ' + Q.why : ''); $('pz-r').className = ok ? 'ok' : 'bad'; };
      };
      $('pz-lvl').onchange = newQ;
      $('pz-new').onclick = newQ;
      tabs(); draw(); ind(); newQ(); requestAnimationFrame(frame);
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.photosynthesis = { make: lv => { const Q = TT.pz.makeQ(lv); return { q: Q.q, a: Q.ans, choices: Q.opts }; } };
})(globalThis.TT = globalThis.TT || {});
