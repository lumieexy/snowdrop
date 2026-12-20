(TT => {
  // Cloud water builds up with evaporation (faster with a stronger sun); it rains above 1 and stops below 0.3.
  TT.wcStep = (s, sun, dt) => {
    const evap = 0.02 + 0.28 * sun / 100, cloud = s.cloud + (evap - (s.raining ? 0.45 : 0)) * dt;
    const raining = s.raining ? cloud > 0.3 : cloud >= 1;
    return { cloud: Math.max(0, cloud), raining, collected: s.collected + (s.raining ? 0.45 * dt : 0) };
  };
  const PROC = {
    evaporation: 'The sun heats water in the sea, rivers and reservoirs. The water gains heat and evaporates into water vapour, an invisible gas that rises into the air. Plants also give off water vapour from their leaves.',
    condensation: 'High up the air is cooler. Water vapour loses heat and condenses into tiny water droplets, which gather to form clouds.',
    precipitation: 'The droplets join into bigger, heavier drops. When they are too heavy to stay up, they fall as rain (precipitation).',
    collection: 'Rain collects in rivers, drains, canals, reservoirs and the sea, or soaks into the ground. Then it evaporates again: the cycle repeats, so water is never used up.',
  };
  const TAPS = {
    catchment: ['Local catchment water', 'Rain is collected through drains, canals and rivers and stored in reservoirs. About two-thirds of Singapore\'s land is water catchment. The water is treated before it reaches our taps.'],
    imported: ['Imported water', 'Water is bought from Johor, Malaysia, under a water agreement that lasts until 2061. It is piped across the Causeway.'],
    newater: ['NEWater', 'Used water is cleaned with advanced membranes (microfiltration and reverse osmosis) and ultraviolet light, so it is ultra-clean. It is used mostly by factories, such as wafer fabs, and some is added to reservoirs. It can meet about 30 to 40% of Singapore\'s water needs, depending on the year counted.'],
    desal: ['Desalinated water', 'Seawater is pushed through reverse-osmosis membranes to remove the salt. It does not depend on rain, but it uses a lot of energy, so it costs more.'],
  };


  // Challenge questions: makeQ(level 1–3, rng) → { q, opts, ans, why }. Medium is the original set.
  const pk = (a, rng) => a[Math.floor(rng() * a.length)];
  const P = Object.keys(PROC), TN = Object.values(TAPS).map(t => t[0]);
  TT.wc = {
    easy: [
      ['Water vapour is a…', ['gas', 'liquid', 'solid'], 'gas', 'Water vapour is water in its gas state. You cannot see it.'],
      ['What gives the heat that makes water in the sea evaporate?', ['The sun', 'The wind', 'The moon'], 'The sun', 'The sun heats the water; the water gains heat and evaporates.'],
      ['Water changing into water vapour is called…', P, 'evaporation', PROC.evaporation],
      ['Clouds are made of…', ['tiny water droplets', 'smoke', 'water vapour (a gas)'], 'tiny water droplets', PROC.condensation]
    ],
    medium: [['Wet clothes dry in the sun. Which process?', 'evaporation', P], ['Water droplets form on a cold window. Which process?', 'condensation', P],
      ['Rain falls from heavy clouds. Which process?', 'precipitation', P], ['Rain flows into a reservoir. Which process?', 'collection', P],
      ['Which tap is made by cleaning used water?', 'NEWater', TN], ['Which tap removes salt from seawater?', 'Desalinated water', TN],
      ['Which tap comes from Johor, Malaysia?', 'Imported water', TN], ['Which tap collects rain in reservoirs?', 'Local catchment water', TN]],
    hard: [
      // Which towel dries fastest? Exactly one choice has all three helpful conditions.
      rng => {
        const F = [['spread out', 'folded up'], ['in the sun', 'in the shade'], ['on a windy day', 'on a still day']], combos = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0], [0, 0, 1], [1, 1, 1]];
        const pick = [combos[0], ...combos.slice(1).sort(() => rng() - 0.5).slice(0, 3)], say = c => 'A towel ' + c.map((x, i) => F[i][x]).join(', ');
        return { q: 'Four identical wet towels are hung up. Which dries fastest?', opts: pick.map(say), ans: say(combos[0]),
          why: 'Water evaporates faster with a larger exposed surface area, more heat (higher temperature) and wind that carries the water vapour away.' };
      },
      // Gain or lose heat?
      rng => {
        const [p, g, w] = pk([['evaporation', 1, 'liquid water → water vapour'], ['condensation', 0, 'water vapour → liquid water droplets'], ['boiling', 1, 'liquid water → water vapour at 100 °C'], ['freezing', 0, 'liquid water → ice'], ['melting', 1, 'ice → liquid water']], rng);
        return { q: `During ${p} (${w}), does the water gain heat or lose heat?`, opts: ['It gains heat', 'It loses heat', 'Neither: no heat moves'], ans: g ? 'It gains heat' : 'It loses heat',
          why: `Changing towards a gas (solid → liquid → gas) needs heat to be gained; changing the other way gives heat out. ${p[0].toUpperCase() + p.slice(1)}: water ${g ? 'gains' : 'loses'} heat.` };
      },
      // Explain an everyday observation.
      rng => pk([
        { q: 'Water droplets appear on the OUTSIDE of a glass of iced water. Where does the water come from?', opts: ['Water vapour in the air loses heat to the cold glass and condenses', 'The iced water seeps through the glass', 'The ice melts through the glass'], ans: 'Water vapour in the air loses heat to the cold glass and condenses', why: 'Water vapour in the air touches the cold glass, loses heat and condenses into droplets. The glass is sealed, so none of the water inside gets out.' },
        { q: 'An open dish and a covered dish each hold 100 ml of water. After a week, which has less water, and why?', opts: ['The open dish: water vapour escapes into the air', 'The covered dish: the cover traps heat', 'Both the same: water cannot escape a dish'], ans: 'The open dish: water vapour escapes into the air', why: 'In the covered dish the water vapour condenses on the cover and drips back, so little water is lost.' },
        { q: 'After a hot shower the bathroom mirror turns misty. Which TWO processes happened, in order?', opts: ['Evaporation, then condensation', 'Condensation, then evaporation', 'Precipitation, then evaporation'], ans: 'Evaporation, then condensation', why: 'Hot water evaporates into water vapour; the vapour touches the cooler mirror, loses heat and condenses into droplets.' },
        { q: 'The sun shines more strongly on the sea. What happens to how soon it rains?', opts: ['It rains sooner, because more water evaporates and the clouds fill faster', 'It rains later, because the clouds dry up', 'No change: the sun does not affect rain'], ans: 'It rains sooner, because more water evaporates and the clouds fill faster', why: 'Try the sun slider: a stronger sun means faster evaporation, so the cloud fills sooner.' }
      ], rng),
      // Four National Taps reasoning (careful: NEWater and desalination both use reverse osmosis and neither needs rain).
      rng => pk([
        { q: 'During a long dry spell the reservoirs run low. Which TWO taps can still supply water, because they do not depend on rain?', opts: ['NEWater and desalinated water', 'Local catchment water and imported water', 'Local catchment water and NEWater', 'Imported water and desalinated water'], ans: 'NEWater and desalinated water', why: TAPS.newater[1] + ' ' + TAPS.desal[1] },
        { q: 'Which tap turns USED water from homes and factories back into clean water?', opts: TN, ans: 'NEWater', why: TAPS.newater[1] },
        { q: 'Why is desalinated water more costly than local catchment water?', opts: ['Pushing seawater through membranes uses a lot of energy', 'Seawater must be bought from Johor', 'It only works when it rains'], ans: 'Pushing seawater through membranes uses a lot of energy', why: TAPS.desal[1] }
      ], rng)
    ],
    makeQ(lv, rng = Math.random, kind) {
      if (lv === 1) { const [q, opts, ans, why] = pk(TT.wc.easy, rng); return { q, opts, ans, why }; }
      if (lv === 3) return TT.wc.hard[kind ?? Math.floor(rng() * TT.wc.hard.length)](rng);
      const [q, ans, opts] = pk(TT.wc.medium, rng); return { q, opts, ans, why: '' };
    },
    ok: (Q, a) => a === Q.ans
  };

  // ---------- Sec 1: eight processes, Forest or Paved, water budget and a challenge ----------
  // Picture is 520 by 340. Numbers 1 to 8 sit on the picture and match the list beside it.
  const S1 = {
    evaporation: { no: 1, name: 'Evaporation', meaning: 'liquid water at the surface turns into water vapour', move: 'vapour rises from the river and the sea', paths: [[[200, 230], [240, 150], [280, 90], [300, 62]]], n: 10, speed: 0.12, shape: 'vapour' },
    transpiration: { no: 2, name: 'Transpiration', meaning: 'water vapour lost from plants, mostly through the leaves', move: 'vapour rises from the trees', paths: [[[270, 140], [280, 100], [300, 62]]], n: 8, speed: 0.12, shape: 'vapour', forest: true },
    condensation: { no: 3, name: 'Condensation', meaning: 'water vapour cools and turns into tiny droplets', move: 'droplets gather into cloud', paths: [[[270, 100], [300, 64]]], n: 8, speed: 0.12, shape: 'drop' },
    precipitation: { no: 4, name: 'Precipitation', meaning: 'water falls from clouds as rain, drizzle, hail or snow', move: 'rain falls', paths: [[[330, 72], [332, 134]], [[360, 72], [362, 150]], [[390, 72], [392, 168]]], n: 9, speed: 0.3, shape: 'rain' },
    infiltration: { no: 5, name: 'Infiltration', meaning: 'water soaks into the soil', move: 'water sinks from the surface into the soil', paths: [[[262, 146], [262, 172]]], n: 7, speed: 0.2, shape: 'drop', forest: true },
    percolation: { no: 6, name: 'Percolation', meaning: 'water moves deeper, from the soil into the rock', move: 'water sinks from the soil into the rock', paths: [[[262, 172], [262, 236]]], n: 5, speed: 0.15, shape: 'drop', forest: true },
    runoff: { no: 7, name: 'Surface runoff', meaning: 'water flows over the land into drains, streams and rivers', move: 'water runs downhill over the surface to the river', paths: [[[300, 120], [260, 146], [220, 170], [200, 200], [200, 230]]], n: 6, speed: 0.25, shape: 'drop', runoff: true },
    groundwater: { no: 8, name: 'Groundwater flow', meaning: 'water moves slowly underground towards rivers and the sea', move: 'slow sideways drift underground', paths: [[[200, 300], [300, 306], [380, 300]]], n: 4, speed: 0.04, shape: 'diamond', forest: true }
  };
  const S1K = Object.keys(S1);
  const along = (pts, s) => {
    const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), L = segs.reduce((a, b) => a + b, 0);
    let d = s * L;
    for (let i = 0; i < segs.length; i++) { if (d <= segs[i] || i === segs.length - 1) { const f = segs[i] ? Math.min(1, d / segs[i]) : 0; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f]; } d -= segs[i]; }
    return pts[0];
  };
  // How much of each process happens in each state: Forest or Paved (example data; "more" and "less" only, no figures).
  const amount = (k, forest) => { const P = S1[k]; if (P.forest) return forest ? 1 : 0.2; if (P.runoff) return forest ? 0.5 : 1.8; return 1; };
  const SHORT = { evaporation: 'Evaporation', transpiration: 'Transpiration', condensation: 'Condensation', precipitation: 'Precipitation', infiltration: 'Infiltration', percolation: 'Percolation', runoff: 'Surface runoff', groundwater: 'Groundwater flow' };
  const MEDIUM = [
    ['After rain falls on a forest, which process moves the most water into the soil?', 'infiltration'],
    ['After rain falls on a paved area, which process moves the most water away over the surface?', 'runoff'],
    ['Which process comes next, after water vapour has cooled into droplets in the air?', 'precipitation'],
    ['Which process takes water deeper, from the soil into the rock?', 'percolation'],
    ['Which process returns water vapour to the air from the leaves of plants?', 'transpiration'],
    ['Which process carries water slowly underground towards rivers and the sea?', 'groundwater']
  ];
  const label8 = k => SHORT[k];
  TT.wcs = {
    S1, SHORT, MEDIUM, along, amount,
    // Easy: name the process from its meaning. Medium: which process comes next, or with forest or paved. Hard: the water budget sum.
    makeQ(lv, rng = Math.random) {
      const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      const names = S1K.map(label8);
      if (lv === 1) { const k = S1K[Math.floor(rng() * S1K.length)], ans = label8(k), opts = shuffle([ans, ...shuffle(names.filter(x => x !== ans)).slice(0, 3)]);
        return { q: `Which process is this? ${S1[k].meaning.charAt(0).toUpperCase() + S1[k].meaning.slice(1)}.`, opts, ans, why: `${ans}: ${S1[k].meaning}.` }; }
      if (lv === 2) { const [q, k] = MEDIUM[Math.floor(rng() * MEDIUM.length)], ans = label8(k), opts = shuffle([ans, ...shuffle(names.filter(x => x !== ans)).slice(0, 3)]);
        return { q, opts, ans, why: `${ans}: ${S1[k].move}.` }; }
      let P, E, T, R, net;
      do { P = 20 * (6 + Math.floor(rng() * 16)); E = 5 * (10 + Math.floor(rng() * 20)); T = 5 * (4 + Math.floor(rng() * 14)); R = 5 * (4 + Math.floor(rng() * 16)); net = P - E - T - R; } while (net === 0);
      const lab = v => (v >= 0 ? `+${v} mm, surplus` : `${v} mm, deficit`);
      const ans = lab(net), wrong = [lab(-net), lab(P - E - T + R), lab(net + 10), lab(net - 10)].filter(x => x !== ans);
      return { q: `Example data. Input (precipitation) is ${P} mm. Outputs: evaporation ${E} mm, transpiration ${T} mm and surface runoff ${R} mm. What is the net change, and is there a surplus or a deficit?`,
        opts: shuffle([ans, ...new Set(wrong)].slice(0, 4)), ans, why: `Net change = input − outputs = ${P} − (${E} + ${T} + ${R}) = ${net} mm.` };
    },
    ok: (Q, a) => a === Q.ans
  };
  const sec1 = el => {
    let forest = true, on = new Set(S1K), sumsP = 200, sumsE = 90, sumsT = 40, sumsR = 50, sceneForest = null, scene = null, lastT = 0;
    // The approved picture has eight stages: Step k moves process k (its numbers stay still). FROM: where each process's moving shapes start.
    const N = S1K.length, FROM = { evaporation: [-26, 29], transpiration: [0, 24], condensation: [-14, 6], precipitation: [0, -24], infiltration: [0, -18], percolation: [0, -22], runoff: [24, -12], groundwater: [60, 0] };
    const CAP = S1K.map(k => `Step ${S1[k].no} of ${N}, ${SHORT[k]}: ${S1[k].meaning}.`);
    const fx = S1K.map((k, i) => ({ stage: i, fn: TT.geoFx.move(`p${i + 1}`, FROM[k][0], FROM[k][1], true, ' > .mv') }));
    const WRAP = S1K.map((k, i) => `p${i + 1}`);
    const procList = S1K.map(k => `<li><b>${SHORT[k]}</b>: ${S1[k].meaning}.</li>`).join('');
    el.innerHTML = `<div class="split"><div><div class="seg" role="group" aria-label="Surface">${['Forest', 'Paved'].map(x => `<button data-f="${x}" aria-pressed="${x === 'Forest'}">${x}</button>`).join('')}</div>
          <div id="w1-box"></div>${TT.geoControls('w1')}<p id="w1-now" class="note" aria-live="polite"></p>
          <div class="seg" role="group" aria-label="Processes" style="margin-top:12px">${S1K.map(k => `<button data-p="${k}" aria-pressed="true">${S1[k].no}. ${SHORT[k]}</button>`).join('')}</div>
          <p id="w1-more" style="margin-top:12px"></p></div>
        <div class="panel"><div class="card"><b>The eight processes</b><ol style="padding-left:20px">${procList}</ol></div>
          <div class="card"><b>Water budget (G3, optional for G2)</b><p class="note">Example data, in mm. Input = precipitation. Outputs = evaporation, transpiration and surface runoff.</p>
            ${[['sumsP', 'Precipitation (input)', 0, 400], ['sumsE', 'Evaporation', 0, 200], ['sumsT', 'Transpiration', 0, 200], ['sumsR', 'Surface runoff', 0, 200]].map(([k, l, lo, hi]) => `<label for="w1-${k}">${l} <b id="w1-${k}v"></b> mm</label><input type="range" id="w1-${k}" min="${lo}" max="${hi}" step="5" value="${{ sumsP: 200, sumsE: 90, sumsT: 40, sumsR: 50 }[k]}">`).join('')}
            <p id="w1-budget" aria-live="polite"></p></div>
          <div class="card"><b>Challenge</b><p id="w1-q">Press New question.</p><div class="row" id="w1-o"></div><div class="row"><button class="pri" id="w1-new">New question</button>${TT.levelSel('w1')}</div><p id="w1-r" aria-live="polite"></p></div></div></div>`;
    const $ = id => el.querySelector('#' + id);
    // Paints the picture at t (0 to 1). Switching Forest or Paved rebuilds the picture; a process turned off is dimmed.
    const draw = t => {
      lastT = t;
      if (sceneForest !== forest) { sceneForest = forest; scene = TT.geoScene($('w1-box'), TT.geoDrawings[forest ? 'forest' : 'paved'], N, fx, { label: 'Water cycle with eight numbered processes (example data)', wrap: WRAP }); }
      scene(t);
      S1K.forEach((k, i) => $('w1-box').querySelector(`[data-part="p${i + 1}"]`).setAttribute('opacity', on.has(k) ? 1 : 0.2));
      $('w1-now').textContent = t === 0 ? 'Press Play or Step to start.' : CAP[Math.min(N - 1, Math.ceil(t * N - 1e-9) - 1)];
      el.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === (forest ? 'Forest' : 'Paved'))));
      el.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', String(on.has(b.dataset.p))));
      $('w1-more').innerHTML = forest ? 'Forest: infiltration, percolation, transpiration and groundwater flow are at their normal level, and surface runoff is smaller.'
        : 'Paved: less infiltration, percolation, transpiration and groundwater flow; more and faster surface runoff.';
      const net = sumsP - (sumsE + sumsT + sumsR);
      $('w1-budget').innerHTML = `Net change = input − outputs = ${sumsP} − (${sumsE} + ${sumsT} + ${sumsR}) = <b>${net >= 0 ? '+' : ''}${net} mm</b>: ${net > 0 ? 'a surplus, so storage rises' : net < 0 ? 'a deficit, so storage falls' : 'no change'}.`;
    };
    const again = () => draw(lastT);
    TT.geoPlayer(el, 'w1', N, draw, 12000);
    el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { forest = b.dataset.f === 'Forest'; again(); });
    el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const k = b.dataset.p; on.has(k) ? on.delete(k) : on.add(k); again(); });
    [['sumsP', 'w1-sumsP'], ['sumsE', 'w1-sumsE'], ['sumsT', 'w1-sumsT'], ['sumsR', 'w1-sumsR']].forEach(([k, id]) => {
      const inp = $(id), show = () => { $(id + 'v').textContent = inp.value; };
      inp.oninput = () => { if (k === 'sumsP') sumsP = +inp.value; if (k === 'sumsE') sumsE = +inp.value; if (k === 'sumsT') sumsT = +inp.value; if (k === 'sumsR') sumsR = +inp.value; show(); again(); };
      show();
    });
    $('w1-new').onclick = () => {
      const Q = TT.wcs.makeQ(TT.level('w1')); $('w1-q').textContent = Q.q; $('w1-r').textContent = ''; $('w1-r').className = '';
      $('w1-o').innerHTML = TT.shuffle(Q.opts).map(x => `<button data-o="${TT.esc(x)}">${TT.esc(x)}</button>`).join('');
      $('w1-o').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = TT.wcs.ok(Q, b.dataset.o); $('w1-r').textContent = (ok ? 'Correct! ' : `No: ${Q.ans}. `) + Q.why; $('w1-r').className = ok ? 'ok' : 'bad'; });
    };
    $('w1-lvl').onchange = () => $('w1-new').click();
  };
  const primary = el => {
      let sun = 60, s = { cloud: 0.7, raining: false, collected: 0 }, proc = 'evaporation', tap = 'catchment', last = 0, V = [], R = [], quiz = null, clock = 0;
      el.innerHTML = `<style>.wc-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;touch-action:manipulation}.wc-svg text{font:800 13px Nunito,sans-serif;text-anchor:middle}.wc-svg g[data-p]{cursor:pointer}</style>
      <div class="split"><div><svg class="wc-svg" id="wc-svg" viewBox="0 0 520 340" role="img" aria-label="The water cycle"></svg>
          <label for="wc-sun">Sun strength <b id="wc-sv"></b>%</label><input type="range" id="wc-sun" min="0" max="100" step="5" value="${sun}"></div>
        <div class="panel"><div class="seg" role="group" aria-label="Process">${Object.keys(PROC).map(k => `<button data-q="${k}">${k}</button>`).join('')}</div>
          <p id="wc-exp"></p><p class="note" id="wc-now" aria-live="polite"></p>
          <h3>The Four National Taps</h3><div class="seg" role="group" aria-label="Water source">${Object.entries(TAPS).map(([k, v]) => `<button data-t="${k}">${v[0]}</button>`).join('')}</div><p id="wc-tap"></p>
          <p class="note">Singapore has little land to store rain, so it uses four sources. Saving water still matters: NEWater and desalination use a lot of energy.</p>
          <div class="card"><b>Challenge</b><p id="wc-q">Press New question.</p><div class="row" id="wc-o"></div><div class="row"><button class="pri" id="wc-new">New question</button>${TT.levelSel('wc')}</div><p id="wc-r" aria-live="polite"></p></div></div></div>`;
      const $ = id => el.querySelector('#' + id), svg = $('wc-svg');
      const lab = (k, x, y) => `<g data-p="${k}" role="button" aria-label="${k}"><rect x="${x - 55}" y="${y - 15}" width="110" height="22" rx="11" fill="${proc === k ? '#ffcc29' : '#ffffffd0'}" stroke="#14161f"/><text x="${x}" y="${y}" fill="#14161f">${k[0].toUpperCase() + k.slice(1)}</text></g>`;
      const text = () => {
        el.querySelectorAll('[data-q]').forEach(b => b.setAttribute('aria-pressed', b.dataset.q === proc));
        el.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === tap));
        $('wc-exp').textContent = PROC[proc]; $('wc-tap').textContent = TAPS[tap][1]; $('wc-sv').textContent = sun;
      };
      const frame = ts => {
        if (!el.isConnected) return;
        const dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts; clock += dt;
        const was = s.raining; s = TT.wcStep(s, sun, dt);
        if (was !== s.raining) $('wc-now').textContent = s.raining ? 'The cloud is full of heavy drops: it is raining.' : 'The rain has stopped. The cloud builds up again as water evaporates.';
        if (Math.random() < dt * (sun / 100) * 25) V.push({ x: 30 + Math.random() * 180, y: 300 });
        V.forEach(v => { v.y -= 40 * dt; v.x += 25 * dt; }); V = V.filter(v => v.y > 110);
        if (s.raining) for (let i = 0; i < 3; i++) R.push({ x: 300 + Math.random() * 120, y: 105 });
        R.forEach(r => r.y += 220 * dt); R = R.filter(r => r.y < 250);
        const cr = 22 + 26 * Math.min(1.2, s.cloud), grey = Math.round(240 - 90 * Math.min(1, s.cloud)), sr = 18 + sun * 0.22;
        svg.innerHTML = `<rect width="520" height="340" fill="#cfe8ff"/><circle cx="60" cy="55" r="${sr}" fill="#ffcc29" opacity="${0.35 + sun / 160}"/>
          ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M60 55 m${Math.cos(a / 57.3) * (sr + 6)} ${Math.sin(a / 57.3) * (sr + 6)} l${Math.cos(a / 57.3) * 10} ${Math.sin(a / 57.3) * 10}" stroke="#f7a400" stroke-width="3" opacity="${sun / 100}"/>`).join('')}
          <path d="M0 290 Q120 280 250 292 V340 H0Z" fill="#2f6fe0"/><path d="M240 292 L330 180 L380 230 L430 160 L520 250 V340 H240Z" fill="#7cb46a"/>
          <path d="M440 210 Q400 260 360 280 Q300 300 250 300" stroke="#5aa0ea" stroke-width="8" fill="none"/><ellipse cx="455" cy="300" rx="50" ry="14" fill="#5aa0ea"/><text x="455" y="330" fill="#14161f" style="font-size:11px">reservoir</text>
          ${V.map(v => `<circle cx="${v.x.toFixed(1)}" cy="${v.y.toFixed(1)}" r="2.5" fill="#fff" opacity=".9"/>`).join('')}
          <g fill="rgb(${grey},${grey},${grey + 8})">${[[-30, 8], [0, 0], [30, 8], [-12, 14], [14, 14]].map(([dx, dy]) => `<circle cx="${360 + dx * cr / 30}" cy="${85 + dy}" r="${cr * 0.7}"/>`).join('')}</g>
          ${R.map(r => `<path d="M${r.x.toFixed(1)} ${r.y.toFixed(1)} l-2 8" stroke="#2f6fe0" stroke-width="2"/>`).join('')}
          <path d="M150 220 q30 -60 120 -110" stroke="#14161f" stroke-dasharray="5 5" fill="none" stroke-width="1.5"/>
          ${lab('evaporation', 120, 250)}${lab('condensation', 250, 40)}${lab('precipitation', 470, 120)}${lab('collection', 330, 325)}`;
        requestAnimationFrame(frame);
      };
      svg.addEventListener('pointerdown', e => { const g = e.target.closest('[data-p]'); if (g) { proc = g.dataset.p; text(); } });
      $('wc-sun').oninput = e => { sun = +e.target.value; text(); $('wc-now').textContent = sun === 0 ? 'With no heat from the sun, very little water evaporates and the cloud stops growing.' : sun > 70 ? 'A strong sun: water evaporates quickly, so clouds form and it rains sooner.' : 'Water evaporates steadily.'; };
      el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => { proc = b.dataset.q; text(); });
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tap = b.dataset.t; text(); });
      $('wc-new').onclick = () => {
        const Q = TT.wc.makeQ(TT.level('wc')); quiz = Q.ans; $('wc-q').textContent = Q.q; $('wc-r').textContent = '';
        $('wc-o').innerHTML = (TT.level('wc') === 2 ? Q.opts : TT.shuffle(Q.opts)).map(x => `<button data-o="${TT.esc(x)}">${TT.esc(x)}</button>`).join('');
        $('wc-o').querySelectorAll('button').forEach(b => b.onclick = () => { const ok = TT.wc.ok(Q, b.dataset.o); $('wc-r').textContent = (ok ? 'Correct!' : `No: ${Q.ans}.`) + (Q.why ? ' ' + Q.why : ''); $('wc-r').className = ok ? 'ok' : 'bad'; });
      };
      $('wc-lvl').onchange = () => $('wc-new').click();
      text(); requestAnimationFrame(frame);
  };
  TT.tools.watercycle = {
    name: 'Water cycle', subject: 'Science and Geography', level: 'P3–Sec 1', blurb: 'Turn up the sun and watch water evaporate, condense, fall as rain and collect; Singapore\'s Four National Taps.',
    mount(el) {
      el.innerHTML = '<div class="seg" role="group" aria-label="Level"><button data-lv="p" aria-pressed="true">P3–P5</button><button data-lv="s" aria-pressed="false">Sec 1</button></div><div id="wc-box"></div>';
      const box = el.querySelector('#wc-box');
      const go = lv => { const d = document.createElement('div'); box.replaceChildren(d); (lv === 's' ? sec1 : primary)(d); };
      el.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { el.querySelectorAll('[data-lv]').forEach(x => x.setAttribute('aria-pressed', x === b)); go(b.dataset.lv); });
      go('p');
    }
  };
  // Printable worksheet questions (worksheet.js): the challenge above as plain text.
  TT.qmakers.watercycle = { make: lv => { const Q = TT.wc.makeQ(lv); return { q: Q.q, a: Q.ans, choices: Q.opts }; } };
})(globalThis.TT = globalThis.TT || {});
