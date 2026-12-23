// How heat travels (Physics, Sec 1 to 4): conduction, convection, radiation and the vacuum flask.
// Simple models for teaching: the shapes and the order of the curves are the point, not data-book values.
(TT => {
  const ROOM = 25; // everything starts at room temperature
  // ---- Conduction: how fast the heat front moves along each rod, and how far its steady temperature reaches.
  const MAT = {
    copper: { name: 'Copper', L: 1.2, v: 0.05, metal: true, col: '#b87333', pale: '#e8a46a', note: 'a very good conductor' },
    iron: { name: 'Iron', L: 0.7, v: 0.025, metal: true, col: '#7d7f86', pale: '#b5b8c0', note: 'a good conductor' },
    glass: { name: 'Glass', L: 0.12, v: 0.008, metal: false, col: '#9fd8ea', pale: '#dff4fa', note: 'a poor conductor' },
    wood: { name: 'Wood', L: 0.08, v: 0.005, metal: false, col: '#a0662d', pale: '#d9a877', note: 'a very poor conductor' }
  };
  const TMAX = 60; // model time for the whole animation (tau 0 to 1)
  // How far the heat has reached at position x (0 = hot end, 1 = far end) at model time t: 0 to 1.
  TT.hfRise = (m, x, t) => Math.max(0, Math.min(1, (MAT[m].v * t - x) / 0.08));
  // Normalised rise above room at x and t (1 = the hot end at 100 °C once the heat has settled).
  TT.hfTemp = (m, x, t) => Math.exp(-x / MAT[m].L) * TT.hfRise(m, x, t);
  // Pins sit along the rod. Each drops when its wax reaches the melting point (normalised 0.35, a simple model). Returns tau (0 to 1), or null if it never drops.
  TT.hfPins = [0.08, 0.16, 0.24, 0.32, 0.40, 0.48, 0.56, 0.64];
  TT.hfPinTau = (m, x) => { for (let i = 0; i <= 1000; i++) { const tau = i / 1000; if (TT.hfTemp(m, x, tau * TMAX) >= 0.35) return tau; } return null; };

  // ---- Radiation: cooling by Newton's law, with the rate set by the surface and the size of the can (simple model).
  const SURF = { black: { name: 'Dull black', e: 0.95 }, white: { name: 'White', e: 0.5 }, silver: { name: 'Shiny silver', e: 0.1 } };
  TT.hfRadK = (surf, size) => 0.01 + 0.03 * SURF[surf].e * size; // per minute
  TT.hfCool = (k, T0, Tr, t) => Tr + (T0 - Tr) * Math.exp(-k * t);

  // ---- Vacuum flask: heat loss rate per minute from each part. Remove a part and the loss rises; with no parts the drink takes about 3 to 4 hours to cool to near room temperature.
  TT.hfFlaskK = (vac, silver, stopper) => 0.0002 + (vac ? 0.00005 : 0.005) + (silver ? 0.00005 : 0.0035) + (stopper ? 0.00005 : 0.0035);

  const BANK = {
    1: [
      { q: 'Heat travels through a metal rod mainly by which method?', o: ['Conduction', 'Convection', 'Radiation', 'Evaporation'], a: 0, why: 'In a solid, particles vibrate and pass the vibrations on. This is conduction.' },
      { q: 'Heat travels through a liquid mainly by which method?', o: ['Convection', 'Conduction', 'Radiation', 'Reflection'], a: 0, why: 'The hot, less dense liquid rises and the cooler, denser liquid sinks: convection.' },
      { q: 'Which way of heat transfer needs no medium at all?', o: ['Radiation', 'Conduction', 'Convection', 'Evaporation'], a: 0, why: 'Infrared radiation crosses empty space. This is how the Sun heats the Earth.' },
      { q: 'Which surface is the best emitter of infrared?', o: ['Dull black', 'Shiny silver', 'White', 'Clear glass'], a: 0, why: 'A dull black surface is the best emitter, and also the best absorber.' }
    ],
    2: [
      { q: 'Why does hot water rise?', o: ['It is less dense than the cooler water', 'It is heavier', 'It has more particles', 'Gravity pulls hot water up'], a: 0, why: 'Hot water expands, so the same mass takes up more space: it is less dense, and it rises.' },
      { q: 'In a vacuum flask, which way of heat transfer does the vacuum stop?', o: ['Conduction and convection', 'Radiation only', 'Nothing', 'Evaporation only'], a: 0, why: 'There are almost no particles in the vacuum to pass on vibrations or to move around.' },
      { q: 'Why are the walls of a vacuum flask silvered?', o: ['They reflect infrared back into the drink', 'They conduct heat well', 'They stop air getting in', 'They absorb heat'], a: 0, why: 'A shiny surface is a poor emitter and reflects infrared back, so less heat escapes.' },
      { q: 'Heat is applied at the top of a beaker of water. What happens?', o: ['Almost no circulation: the warm water stays on top', 'The water circulates quickly', 'The water boils at the bottom first', 'Convection stops everything'], a: 0, why: 'Warm water is less dense, so it stays at the top. There is little movement to carry heat down.' }
    ],
    3: [
      { q: 'Two identical cans hold hot water. One is dull black, one is shiny silver. Which cools faster?', o: ['The dull black can', 'The shiny silver can', 'They cool at the same rate', 'Neither: they stay hot'], a: 0, why: 'A dull black surface emits infrared much better than a shiny one, so it loses heat faster.' },
      { q: 'Which rod transfers heat fastest?', o: ['Copper', 'Glass', 'Wood', 'Plastic'], a: 0, why: 'Free electrons in a metal carry energy quickly, so copper is a very good conductor.' },
      { q: 'Why does a metal conduct heat better than a non-metal?', o: ['Its free electrons carry energy along the rod', 'Its particles are heavier', 'It has no particles', 'It reflects infrared'], a: 0, why: 'Free electrons move through the metal and pass energy on quickly. Non-metals have none to do this.' },
      { q: 'A flask has a cork stopper. Which heat transfer does the stopper reduce?', o: ['Conduction and convection at the top', 'Radiation from the walls', 'The vacuum', 'Evaporation of the drink only'], a: 0, why: 'Cork is a poor conductor, and it stops warm air and steam escaping from the top.' }
    ]
  };
  TT.hfBank = BANK;
  // Challenge: the options are shuffled, and the right answer is tracked.
  const bank = {
    make: (tool, lv) => {
      const list = BANK[lv] || BANK[1], x = TT.pick(list), order = x.o.map((_, i) => i).sort(() => Math.random() - 0.5);
      return { q: x.q, opts: order.map(i => x.o[i]), ans: order.indexOf(x.a), why: x.why };
    }
  };

  const ink = 'var(--ink,#14161f)';
  const HOT = '#e8590c', COOL = '#1c7ed6';
  const TABS = [['cond', 'Conduction'], ['conv', 'Convection'], ['rad', 'Radiation'], ['flask', 'Vacuum flask']];
  const chip = (attr, val, on, label) => `<button type="button" class="chip" data-${attr}="${val}" aria-pressed="${on}">${label}</button>`;
  const txt = (x, y, s, anchor = 'middle', extra = '') => `<text x="${x}" y="${y}" style="font:700 13px Nunito,sans-serif;fill:${ink};text-anchor:${anchor}${extra}">${s}</text>`;
  // Point along a closed loop of straight sides: returns [x, y, side, fraction along that side].
  const loopAt = (P, u) => {
    const lens = P.map((p, i) => { const q = P[(i + 1) % P.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
    const total = lens.reduce((s, L) => s + L, 0);
    let d = (((u % 1) + 1) % 1) * total;
    for (let i = 0; i < P.length; i++) {
      if (d <= lens[i]) { const p = P[i], q = P[(i + 1) % P.length], f = d / lens[i]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, i, f]; }
      d -= lens[i];
    }
    return [P[0][0], P[0][1], 0, 0];
  };

  TT.tools = TT.tools || {};
  TT.tools.heatflow = {
    name: 'How heat travels', subject: 'Physics', level: 'Sec 1–4',
    blurb: 'Watch heat move along a rod, through water and around a room, compare how hot cans cool, and see why a vacuum flask keeps a drink hot.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const $ = id => el.querySelector('#' + id);
      const f0 = x => Math.round(x);
      const st = { tab: 'cond', tau: still ? 1 : 0, playing: false, raf: 0, last: 0, mat: 'copper', conv: 'bottom',
        a: { surf: 'black', size: 1 }, b: { surf: 'silver', size: 1 }, vac: true, silver: true, stopper: true };
      el.innerHTML = `<div class="seg" role="group" aria-label="Way heat travels">${TABS.map(([k, t]) => `<button type="button" data-t="${k}" aria-pressed="false">${t}</button>`).join('')}</div><div id="hf-body"></div>
        <div class="card" style="margin-top:14px"><b>Challenge</b><p id="hf-q">Press New question.</p><div class="row" id="hf-o"></div><div class="row"><button class="pri" id="hf-new">New question</button>${TT.levelSel('hf')}</div><p id="hf-r" aria-live="polite"></p></div>`;

      // The controls are built once per tab. Play, Step and the drag bar only redraw the picture and the readings,
      // so a drag keeps its slider.
      const ctl = () => `<div class="row" role="group" aria-label="Animation">${still ? '' : '<button type="button" id="hf-play" class="pri">Play</button><button type="button" id="hf-pause">Pause</button>'}<button type="button" id="hf-step">Step</button>${TT.speedRow()}</div>
        <label style="display:block;margin-top:8px">Drag to any moment <input type="range" id="hf-scrub" min="0" max="1" step="0.001" value="${st.tau}" style="display:block;width:100%;min-height:44px"></label>`;
      const shell = (extra) => `<div class="split"><div id="hf-pic"></div><div class="panel">${extra}${ctl()}<div class="big" id="hf-big" aria-live="polite"></div><ul class="facts" id="hf-facts"></ul></div></div>`;
      const setPic = (svg, big, facts) => { $('hf-pic').innerHTML = svg; $('hf-big').innerHTML = big; $('hf-facts').innerHTML = facts; };

      // Conduction ---------------------------------------------------------
      const condBuild = () => {
        el.querySelector('#hf-body').innerHTML = shell(`<div class="row chips" role="group" aria-label="Material">${Object.keys(MAT).map(k => chip('m', k, k === st.mat, MAT[k].name)).join('')}</div>`);
        el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { st.mat = b.dataset.m; refresh(); });
      };
      const cond = () => {
        const m = st.mat, M = MAT[m], t = st.tau * TMAX, X0 = 110, X1 = 470, Y0 = 110, H = 46, BENCH = 200;
        const G = xn => TT.hfRise(m, xn, t) * Math.exp(-xn / M.L); // rise above room, 0 to 1
        const T = xn => ROOM + 75 * G(xn);
        // Particles: a regular grid of 3 rows, each shaking about its own fixed place; bigger shake near the hot end.
        let parts = '';
        for (let r = 0; r < 3; r++) for (let c = 0; c < 14; c++) {
          const xn = c / 13, x0 = X0 + 14 + (X1 - X0 - 28) * xn, y0 = Y0 + 12 + r * 11;
          const A = 0.6 + 4.5 * G(xn), ph = 2 * Math.PI * st.tau * 24 + c * 0.7 + r * 1.9;
          parts += `<circle cx="${(x0 + A * Math.sin(ph)).toFixed(1)}" cy="${(y0 + 0.6 * A * Math.cos(ph * 1.3)).toFixed(1)}" r="4.5" style="fill:${M.pale};stroke:${M.col};stroke-width:1.3"/>`;
        }
        // Free electrons (metals): bright yellow dots that travel the whole length of the rod.
        const electrons = M.metal ? Array.from({ length: 9 }, (_, j) => {
          const u = (j / 9 + st.tau * 2) % 1, x = X0 + 6 + (X1 - X0 - 12) * u, y = j % 2 ? Y0 + 4 : Y0 + H - 4;
          return `<circle cx="${x.toFixed(1)}" cy="${y}" r="4" style="fill:#ffd43b;stroke:#8a6d00;stroke-width:1"/>`;
        }).join('') : '';
        // Pins: wax blobs on sticks; a melted blob falls onto the bench and lies there, so the pins can be counted.
        const pins = TT.hfPins.map(p => {
          const px = X0 + (X1 - X0) * p, tau = TT.hfPinTau(m, p), dropped = tau != null && st.tau >= tau;
          const f = dropped ? Math.min(1, (st.tau - tau) * 10) : 0, by = (Y0 - 26) + f * (BENCH - 6 - (Y0 - 26));
          return `<line x1="${px}" y1="${Y0}" x2="${px}" y2="${Y0 - 20}" style="stroke:${ink};stroke-width:2"/><circle cx="${px}" cy="${by.toFixed(1)}" r="6" style="fill:#f7e7a1;stroke:#b08b2b"/>`;
        }).join('');
        const dropN = TT.hfPins.filter(p => { const tau = TT.hfPinTau(m, p); return tau != null && st.tau >= tau; }).length;
        const landedN = TT.hfPins.filter(p => { const tau = TT.hfPinTau(m, p); return tau != null && st.tau >= tau + 0.1; }).length;
        const graph = Array.from({ length: 51 }, (_, i) => `${(X0 + (X1 - X0) * i / 50).toFixed(1)} ${(290 - (T(i / 50) - ROOM) / 75 * 68).toFixed(1)}`);
        const hot = T(0), far = T(1);
        const svg = `<svg class="hf-svg" viewBox="0 0 520 312" role="img" aria-label="${M.name} rod heated at the left end, with wax pins and a temperature graph starting at room temperature">
          <rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${H}" rx="6" style="fill:${M.pale};stroke:${M.col};stroke-width:3"/>
          ${electrons}${parts}${pins}
          <line x1="40" y1="${BENCH}" x2="500" y2="${BENCH}" style="stroke:#868e96;stroke-width:5"/>${txt(500, 218, 'bench', 'end')}
          <ellipse cx="62" cy="${Y0 + H / 2}" rx="15" ry="20" style="fill:#ff922b;opacity:.9"/>${txt(62, Y0 + H / 2 + 4, 'heat', 'middle', ';font-size:11px')}
          ${txt(X0, 178, 'Hot end', 'start')}${txt(X1, 178, 'Cool end', 'end')}
          <polyline points="${graph.join(' ')}" style="fill:none;stroke:#c92a2a;stroke-width:2.5"/>
          <line x1="${X0}" y1="290" x2="${X1}" y2="290" style="stroke:${ink};stroke-width:1.5"/><line x1="${X0}" y1="222" x2="${X0}" y2="290" style="stroke:${ink};stroke-width:1.5"/>
          ${txt(X0 - 6, 226, '100 °C', 'end')}${txt(X0 - 6, 294, '25 °C room', 'end')}${txt(290, 308, 'distance along the rod →')}</svg>`;
        setPic(svg, `${M.name} is ${M.metal ? 'a metal' : 'not a metal'}: ${M.note}.`, `
          <li>Particles sit in fixed places and shake. Near the hot end they shake more, and they pass the shaking on to the next particle.</li>
          <li>${M.metal ? 'Yellow dots: free electrons. They move along the whole rod and carry energy quickly.' : 'No free electrons here, so energy passes only from particle to particle, slowly.'}</li>
          <li>Pins melted: <span data-num>${dropN}</span> of ${TT.hfPins.length}. Each melted pin falls onto the bench. Pins on the bench now: <span data-num>${landedN}</span>.</li>
          <li>Hot end now: <span data-num>${f0(hot)}</span> °C. Far end: <span data-num>${f0(far)}</span> °C. Everything starts at room temperature, 25 °C.</li>
          <li>The graph is a simple model of the steady temperature along the rod.</li>`);
      };

      // Convection ---------------------------------------------------------
      const convBuild = () => {
        el.querySelector('#hf-body').innerHTML = shell(`<div class="row chips" role="group" aria-label="Heating">${chip('c', 'bottom', st.conv === 'bottom', 'Heat at bottom')}${chip('c', 'top', st.conv === 'top', 'Heat at top')}${chip('c', 'acHigh', st.conv === 'acHigh', 'AC high')}${chip('c', 'acLow', st.conv === 'acLow', 'AC low')}</div>`);
        el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { st.conv = b.dataset.c; refresh(); });
      };
      const conv = () => {
        const c = st.conv, t = st.tau;
        const blobs = (P, n, circ, colour) => Array.from({ length: n }, (_, i) => {
          const [x, y, side, f] = loopAt(P, t * 2 * circ + i / n), col = colour(side, f);
          return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" style="fill:${col};opacity:.8"/>`;
        }).join('');
        let pic = '', note = '', facts = '';
        if (c === 'top' || c === 'bottom') {
          const water = `<rect x="152" y="90" width="196" height="172" style="fill:#cfe9ff;opacity:.8"/>`;
          const beaker = `<path d="M150 50 V262 Q150 270 158 270 H342 Q350 270 350 262 V50" style="fill:none;stroke:${ink};stroke-width:3"/>
            <path d="M140 50 H150 M350 50 H360" style="stroke:${ink};stroke-width:3"/>
            <line x1="152" y1="90" x2="348" y2="90" style="stroke:${COOL};stroke-width:2"/>`;
          if (c === 'top') {
            pic = water + beaker + `<rect x="152" y="90" width="196" height="34" style="fill:#ff8787;opacity:.65"/>
              <rect x="152" y="76" width="196" height="8" rx="3" style="fill:#ff922b"/>
              ${txt(260, 112, 'thin hot layer')}${txt(260, 200, 'cool, still water below')}${txt(260, 302, 'heater at the top')}`;
            note = 'Only the top layer heats. Hot water is less dense, so it stays on top: there is no loop.';
            facts = '<li>Heat reaches the cool water below only very slowly, because water is a poor conductor and the hot layer does not sink.</li><li>To heat the whole beaker, heat it from the bottom.</li>';
          } else {
            pic = water + `<rect x="152" y="214" width="100" height="48" style="fill:#ffd8a8;opacity:.9"/>` + beaker
              + blobs([[178, 250], [178, 100], [322, 100], [322, 250]], 12, 1, (side, f) => side === 0 ? HOT : side === 1 ? (f < 0.5 ? HOT : COOL) : side === 2 ? COOL : (f > 0.5 ? HOT : COOL))
              + `<rect x="158" y="272" width="64" height="8" rx="3" style="fill:#ff922b"/>${txt(190, 302, 'heater at the bottom')}`;
            note = 'Water above the heater turns hot, rises at one side, cools at the surface and sinks at the other side. A steady loop forms.';
            facts = '<li>Hot water is less dense, so it rises. Cooler, denser water sinks.</li><li>Orange: warm water. Blue: cooler water. The dots show the direction of flow, not its speed.</li>';
          }
        } else {
          const high = c === 'acHigh';
          if (high) {
            pic = `<rect x="90" y="40" width="340" height="210" style="fill:#ffe8cc;stroke:${ink};stroke-width:3"/><rect x="380" y="52" width="50" height="18" rx="3" style="fill:#adb5bd;stroke:${ink}"/>`
              + blobs([[405, 78], [405, 232], [120, 232], [120, 78]], 16, 1, (side, f) => side === 0 ? COOL : side === 1 ? (f < 0.5 ? COOL : HOT) : side === 2 ? HOT : (f < 0.5 ? HOT : COOL))
              + txt(260, 275, 'air conditioner high') + txt(260, 120, 'warm air');
            note = 'Cold air from the unit is denser, so it sinks down the wall and spreads along the floor. It warms up and rises on the far side. The whole room circulates.';
            facts = '<li>Blue: cold air sinking. Orange: warm air rising. The dots show the direction of flow, not its speed.</li>';
          } else {
            pic = `<rect x="90" y="40" width="340" height="160" style="fill:#ffe8cc;stroke:${ink};stroke-width:3"/><rect x="90" y="200" width="340" height="50" style="fill:#d0ebff;stroke:${ink};stroke-width:3"/>
              <rect x="380" y="226" width="50" height="18" rx="3" style="fill:#adb5bd;stroke:${ink}"/>`
              + blobs([[404, 236], [110, 236], [110, 212], [404, 212]], 4, 0.15, () => COOL)
              + txt(260, 120, 'warm air stays up here') + txt(260, 268, 'cold air stays on the floor') + txt(260, 302, 'air conditioner low');
            note = 'Cold air is denser, so it only spreads along the floor in a low layer. The warm air above it hardly moves, so the room barely circulates.';
            facts = '<li>Blue: cold air, low down. Orange: warm air above it, which stays put.</li>';
          }
        }
        setPic(`<svg class="hf-svg" viewBox="0 0 520 312" role="img" aria-label="${c === 'top' ? 'Beaker with heat at the top' : c === 'bottom' ? 'Beaker with heat at the bottom' : c === 'acHigh' ? 'Room with air conditioner high' : 'Room with air conditioner low'}">${pic}</svg>`, note, facts);
      };

      // Radiation ----------------------------------------------------------
      const radBuild = () => {
        const sel = (who, c, ids) => `<div><label for="${ids[0]}">${who} surface</label><select id="${ids[0]}">${Object.keys(SURF).map(s => `<option value="${s}"${s === c.surf ? ' selected' : ''}>${SURF[s].name}</option>`).join('')}</select>
          <label for="${ids[1]}">${who} size</label><select id="${ids[1]}"><option value="1"${c.size === 1 ? ' selected' : ''}>small</option><option value="2"${c.size === 2 ? ' selected' : ''}>large</option></select></div>`;
        el.querySelector('#hf-body').innerHTML = shell(`<div class="row" role="group" aria-label="Cans">${sel('Can A', st.a, ['hf-as', 'hf-az'])}${sel('Can B', st.b, ['hf-bs', 'hf-bz'])}</div>`);
        $('hf-as').onchange = e => { st.a.surf = e.target.value; draw(); };
        $('hf-az').onchange = e => { st.a.size = +e.target.value; draw(); };
        $('hf-bs').onchange = e => { st.b.surf = e.target.value; draw(); };
        $('hf-bz').onchange = e => { st.b.size = +e.target.value; draw(); };
      };
      const rad = () => {
        const ti = st.tau * 60, X0 = 110, X1 = 470, Y = T => 262 - (T - ROOM) / 65 * 62; // graph: 90 °C at y 200, 25 °C at y 262
        const can = (who, c, x) => {
          const colour = c.surf === 'black' ? '#2b2b2b' : c.surf === 'white' ? '#f8f9fa' : '#c9ced6', h = 60 + 40 * c.size, T = TT.hfCool(TT.hfRadK(c.surf, c.size), 90, ROOM, ti);
          return `<rect x="${x}" y="${170 - h}" width="100" height="${h}" rx="8" style="fill:${colour};stroke:${ink};stroke-width:2"/>
            <rect x="${x + 6}" y="${170 - h + 10}" width="88" height="${h - 14}" rx="4" style="fill:#ff8787;opacity:${(0.2 + 0.4 * (T - ROOM) / 65).toFixed(2)}"/>
            ${txt(x + 50, 56, `${who}: ${SURF[c.surf].name}, ${c.size === 1 ? 'small' : 'large'}`)}`;
        };
        const curve = (c, col) => { const k = TT.hfRadK(c.surf, c.size), pts = []; for (let i = 0; i <= 60 && i <= ti; i++) pts.push(`${(X0 + (X1 - X0) * i / 60).toFixed(1)} ${Y(TT.hfCool(k, 90, ROOM, i)).toFixed(1)}`); return `<polyline points="${pts.join(' ')}" style="fill:none;stroke:${col};stroke-width:2.5"/>`; };
        // Line labels sit mid-graph, where the two lines are furthest apart, on the side of each line away from the other.
        const cx = X0 + (X1 - X0) * ti / 120, mA = Y(TT.hfCool(TT.hfRadK(st.a.surf, st.a.size), 90, ROOM, ti / 2)), mB = Y(TT.hfCool(TT.hfRadK(st.b.surf, st.b.size), 90, ROOM, ti / 2));
        const Ta = TT.hfCool(TT.hfRadK(st.a.surf, st.a.size), 90, ROOM, 30), Tb = TT.hfCool(TT.hfRadK(st.b.surf, st.b.size), 90, ROOM, 30);
        const svg = `<svg class="hf-svg" viewBox="0 0 520 300" role="img" aria-label="Two cans of hot water cooling; both graphs start at 90 degrees and level off at room temperature, 25 degrees">
          ${txt(260, 22, 'Both cans hold the same amount of water')}
          ${can('Can A', st.a, 130)}${can('Can B', st.b, 340)}
          <line x1="${X0}" y1="262" x2="${X1}" y2="262" style="stroke:${ink};stroke-width:1.5"/><line x1="${X0}" y1="200" x2="${X0}" y2="262" style="stroke:${ink};stroke-width:1.5"/>
          ${txt(X0 - 6, 204, '90 °C', 'end')}${txt(X0 - 6, 266, '25 °C room', 'end')}${txt(X1, 284, '60 min', 'end')}
          ${curve(st.a, '#1c7ed6')}${curve(st.b, '#e8590c')}${txt(cx, mA + (mA <= mB ? -8 : 16), 'Can A')}${txt(cx, mB + (mB < mA ? -8 : 16), 'Can B')}</svg>`;
        setPic(svg, `After 30 min: Can A <span data-num>${f0(Ta)}</span> °C, Can B <span data-num>${f0(Tb)}</span> °C. Room: 25 °C.`,
          `<li>Dull black is the best emitter of infrared, and also the best absorber. Shiny silver emits the least.</li>
          <li>Infrared needs no medium: heat from a hot can crosses the air, and the Sun's heat crosses empty space.</li>
          <li>Both cans hold the same amount of water. "Large" means a larger surface area: for the same water, it loses heat faster.</li>
          <li>Simple model: each can cools towards room temperature, 25 °C, with the rate set by its surface and size.</li>`);
      };

      // Vacuum flask ------------------------------------------------------
      const flaskBuild = () => {
        el.querySelector('#hf-body').innerHTML = shell(`<div class="row chips" role="group" aria-label="Parts of the flask">
          <button type="button" class="chip" id="hf-v"></button><button type="button" class="chip" id="hf-s"></button><button type="button" class="chip" id="hf-st"></button></div>`);
        $('hf-v').onclick = () => { st.vac = !st.vac; refresh(); };
        $('hf-s').onclick = () => { st.silver = !st.silver; refresh(); };
        $('hf-st').onclick = () => { st.stopper = !st.stopper; refresh(); };
        $('hf-v').textContent = `Vacuum gap: ${st.vac ? 'on' : 'off (air)'}`; $('hf-v').setAttribute('aria-pressed', String(st.vac));
        $('hf-s').textContent = `Silvered walls: ${st.silver ? 'on' : 'off'}`; $('hf-s').setAttribute('aria-pressed', String(st.silver));
        $('hf-st').textContent = `Stopper: ${st.stopper ? 'on' : 'off'}`; $('hf-st').setAttribute('aria-pressed', String(st.stopper));
      };
      const flask = () => {
        const k = TT.hfFlaskK(st.vac, st.silver, st.stopper), ti = st.tau * 360, kAll = TT.hfFlaskK(true, true, true), X0 = 280, X1 = 500;
        const Y = T => 250 - (T - ROOM) / 70 * 170; // 95 °C at y 80, 25 °C at y 250
        const curve = (kk, col) => { const pts = []; for (let i = 0; i <= 360 && i <= ti; i += 6) pts.push(`${(X0 + (X1 - X0) * i / 360).toFixed(1)} ${Y(TT.hfCool(kk, 95, ROOM, i)).toFixed(1)}`); return `<polyline points="${pts.join(' ')}" style="fill:none;stroke:${col};stroke-width:2.5"/>`; };
        const gasDots = st.vac ? '' : [[60, 120], [135, 150], [72, 190], [130, 220], [96, 240], [50, 170]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5" style="fill:#868e96"/>`).join('');
        const Tcur = TT.hfCool(k, 95, ROOM, 180), Tall = TT.hfCool(kAll, 95, ROOM, 180);
        const svg = `<svg class="hf-svg" viewBox="0 0 520 300" role="img" aria-label="Vacuum flask with a centred stopper, and the drink's cooling graph">
          <rect x="80" y="40" width="40" height="40" style="fill:#f1f3f5;stroke:${ink};stroke-width:3"/>
          <rect x="30" y="78" width="140" height="176" rx="60" style="fill:#f1f3f5;stroke:${ink};stroke-width:3"/>
          <rect x="42" y="90" width="116" height="156" rx="50" style="fill:${st.vac ? '#ffffff' : '#e9ecef'};stroke:${st.silver ? '#c9ced6' : '#868e96'};stroke-width:${st.silver ? 6 : 2}"/>
          ${gasDots}
          <path d="M46 150 Q46 128 70 128 L130 128 Q154 128 154 150 V226 Q154 246 134 246 H66 Q46 246 46 226 Z" style="fill:#ffd8a8;opacity:.9"/>
          ${st.stopper ? `<rect x="82" y="16" width="36" height="26" rx="4" style="fill:#c8a165;stroke:${ink};stroke-width:1.5"/>` : `<text x="180" y="60" style="font:700 13px Nunito,sans-serif;fill:${ink}">no stopper: steam escapes</text>`}
          ${txt(180, 170, st.vac ? 'vacuum gap' : 'air in the gap', 'start')}
          <line x1="${X0}" y1="250" x2="${X1}" y2="250" style="stroke:${ink};stroke-width:1.5"/><line x1="${X0}" y1="80" x2="${X0}" y2="250" style="stroke:${ink};stroke-width:1.5"/>
          ${txt(X0 - 6, 84, '95 °C', 'end')}${txt(X0 - 6, 254, '25 °C room', 'end')}${txt(X1, 284, '6 hours', 'end')}
          ${curve(kAll, '#2f9e44')}${curve(k, '#e8590c')}${txt(X0 + (X1 - X0) * 120 / 360, Y(TT.hfCool(k, 95, ROOM, 120)) - 10, 'this set-up')}${txt(X0 + (X1 - X0) * 120 / 360, Y(TT.hfCool(kAll, 95, ROOM, 120)) + 18, 'all three parts')}</svg>`;
        setPic(svg, `After 3 hours: this set-up <span data-num>${f0(Tcur)}</span> °C; with all three parts <span data-num>${f0(Tall)}</span> °C. Room: 25 °C.`,
          `<li><b>Vacuum:</b> stops conduction and convection, because there are almost no particles to pass on vibrations or move around.</li>
          <li><b>Silvered walls:</b> stop radiation: a shiny surface is a poor emitter and reflects infrared back into the drink.</li>
          <li><b>Stopper:</b> stops conduction and convection at the top, and keeps warm air and steam in. It sits centred in the neck.</li>
          <li>Simple model: each part sets how fast the drink loses heat. Take one away and the drink cools faster.</li>`);
      };

      const BUILD = { cond: condBuild, conv: convBuild, rad: radBuild, flask: flaskBuild };
      const DRAW = { cond, conv, rad, flask };
      const draw = () => DRAW[st.tab]();
      const stop = () => { st.playing = false; cancelAnimationFrame(st.raf); };
      // Playback: about 16 seconds for the whole animation at speed 1. Dragging the bar pauses and shows that moment.
      const tick = ts => {
        if (!el.isConnected || !st.playing) return;
        const dt = Math.min(0.05, (ts - (st.last || ts)) / 1000); st.last = ts;
        st.tau = Math.min(1, st.tau + dt / 16 * (TT.speed || 1));
        if (st.tau >= 1) st.playing = false;
        const sc = $('hf-scrub'); if (sc) sc.value = st.tau;
        draw();
        if (st.playing) st.raf = requestAnimationFrame(tick);
      };
      const bindControls = () => {
        if ($('hf-play')) $('hf-play').onclick = () => { if (st.tau >= 1) st.tau = 0; if (!st.playing) { st.playing = true; st.last = 0; st.raf = requestAnimationFrame(tick); } };
        if ($('hf-pause')) $('hf-pause').onclick = stop;
        $('hf-step').onclick = () => { stop(); st.tau = st.tau >= 1 ? 0 : Math.min(1, Math.round((st.tau + 0.1) * 10) / 10); const sc = $('hf-scrub'); if (sc) sc.value = st.tau; draw(); };
        $('hf-scrub').oninput = e => { stop(); st.tau = +e.target.value; draw(); };
      };
      // Rebuild the panel for the current tab (after a chip changes), rebinding Play, Step and the drag bar.
      const refresh = () => { stop(); BUILD[st.tab](); bindControls(); draw(); };
      const render = () => {
        el.querySelectorAll('[data-t]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === st.tab)));
        refresh();
      };
      el.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { st.tab = b.dataset.t; render(); });
      render();
      TT.geoQuiz(el, 'hf', 'heatflow', bank);
    }
  };
})(globalThis.TT = globalThis.TT || {});
