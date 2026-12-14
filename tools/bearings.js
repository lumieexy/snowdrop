(TT => {
  // ---- Pure logic (tested in checks/graphs-geometry-tools.js) ----
  // Points are {x: east, y: north}. Bearing of B from A, clockwise from north, 0 ≤ b < 360; null if A and B coincide.
  TT.brgFromTo = (A, B) => {
    const dx = B.x - A.x, dy = B.y - A.y;
    if (Math.abs(dx) < 1e-12 && Math.abs(dy) < 1e-12) return null;
    return (Math.atan2(dx, dy) * 180 / Math.PI + 360) % 360;
  };
  TT.brgBack = b => (b + 180) % 360;
  // Three-figure bearing text: 5 → '005°', 359.6 → '000°'.
  TT.brgText = b => String(((Math.round(b) % 360) + 360) % 360).padStart(3, '0') + '°';
  // Scale given as 1 cm : k km. Map cm ↔ real km, and the ratio 1 : n.
  TT.brgToReal = (cm, k) => +(cm * k).toFixed(6);
  TT.brgToMap = (km, k) => +(km / k).toFixed(6);
  TT.brgRatio = k => Math.round(k * 100000);
  TT.brgRatioText = k => '1 : ' + TT.brgRatio(k).toLocaleString('en-GB').replace(/,/g, ' ');
  // Where you end up after walking d on bearing b from A.
  TT.brgMove = (A, b, d) => ({ x: A.x + d * Math.sin(b * Math.PI / 180), y: A.y + d * Math.cos(b * Math.PI / 180) });

  // A challenge at lv 1 Easy, 2 Medium (today's), 3 Hard: {t, label, ans, deg?, why}. Places P, Q are passed in for the text.
  const nTxt = n => n.toLocaleString('en-GB').replace(/,/g, ' ');
  TT.brgQ = (lv = 2, P = 'the school', Q = 'the jetty') => {
    const r = TT.rint, Pc = P[0].toUpperCase() + P.slice(1);
    if (lv === 3) { const i = r(0, TT.brgHard.length - 1); return { ...TT.brgHard[i](P, Q), kind: i }; }
    if (lv === 1) {
      const kind = r(0, 2);
      if (kind === 0) { const b = r(1, 17) * 10; return { ans: TT.brgBack(b), deg: true, label: 'Bearing in degrees', t: `The bearing of ${Q} from ${P} is ${TT.brgText(b)}. Find the bearing of ${P} from ${Q}.`, why: `${TT.brgText(b)} + 180° = ${TT.brgText(b + 180)}` }; }
      if (kind === 1) { const [w, b] = TT.pick([['east', 90], ['south', 180], ['west', 270], ['north-east', 45], ['south-east', 135], ['south-west', 225], ['north-west', 315]]); return { ans: b, deg: true, label: 'Bearing in degrees', t: `${Q[0].toUpperCase() + Q.slice(1)} is due ${w} of ${P}. What is the three-figure bearing of ${Q} from ${P}?`, why: `Turn clockwise from north to ${w}: ${TT.brgText(b)}` }; }
      const k = TT.pick([1, 2]), cm = r(2, 9); return { ans: TT.brgToReal(cm, k), label: 'Distance in km', t: `On a map of scale 1 cm : ${k} km, ${P} and ${Q} are ${cm} cm apart. How far apart are they really, in km?`, why: `${cm} cm × ${k} km = ${TT.brgToReal(cm, k)} km` };
    }
    const kind = TT.rint(0, 2);
    if (kind === 0) { const b = TT.rint(1, 71) * 5; return { ans: TT.brgBack(b), deg: true, label: 'Bearing in degrees', t: `The bearing of ${Q} from ${P} is ${TT.brgText(b)}. Find the bearing of ${P} from ${Q}.`, why: b < 180 ? `${TT.brgText(b)} + 180° = ${TT.brgText(b + 180)}` : `${TT.brgText(b)} − 180° = ${TT.brgText(b - 180)}` }; }
    if (kind === 1) { const k = TT.pick([1, 2, 5]), cm = TT.rint(5, 19) / 2; return { ans: TT.brgToReal(cm, k), label: 'Distance in km', t: `On a map of scale 1 cm : ${k} km, ${P} and ${Q} are ${cm} cm apart. How far apart are they really, in km?`, why: `${cm} cm × ${k} km = ${TT.brgToReal(cm, k)} km` }; }
    const n = TT.pick([25000, 50000, 200000]), km = n / 100000 * TT.rint(4, 30) / 2;
    return { ans: TT.brgToMap(km, n / 100000), label: 'Map length in cm', t: `A map has scale 1 : ${nTxt(n)}. ${Pc} is ${km} km from ${Q}. How long is the line on the map, in cm?`, why: `1 : ${nTxt(n)} means 1 cm : ${n / 100000} km, so ${km} ÷ ${n / 100000} = ${TT.brgToMap(km, n / 100000)} cm` };
  };
  // Hard kinds from explicit numbers.
  TT.brgHardQ = {
    // Angle ABC from the bearing of B from A (x) and of C from B (y).
    angle: (x, y) => { const back = TT.brgBack(x); let d = Math.abs(back - y); if (d > 180) d = 360 - d; return { ans: d, deg: true, label: 'Angle in degrees', t: `The bearing of B from A is ${TT.brgText(x)}. The bearing of C from B is ${TT.brgText(y)}. Find angle ABC.`, why: `The bearing of A from B is ${TT.brgText(back)}. Angle ABC is the gap between ${TT.brgText(back)} and ${TT.brgText(y)}: ${d}°` }; },
    area: (n, cm2) => { const k = n / 100000, a = +(cm2 * k * k).toFixed(6); return { ans: a, tol: 0.001, label: 'Area in km²', t: `A map has scale 1 : ${nTxt(n)}. A park covers ${cm2} cm² on the map. What is its real area, in km²?`, why: `1 cm : ${k} km, so 1 cm² : ${k} × ${k} = ${+(k * k).toFixed(6)} km². ${cm2} × ${+(k * k).toFixed(6)} = ${a} km²` }; },
    walk: (n, e, P) => { const d = Math.hypot(n, e); return { ans: d, label: 'Distance in km', t: `A hiker walks ${n} km due north from ${P}, then ${e} km due east. How far is she from ${P} now, in km?`, why: `Pythagoras: √(${n}² + ${e}²) = √${n * n + e * e} = ${d} km` }; },
    walkB: (n, e, P) => { const b = Math.round(TT.brgFromTo({ x: 0, y: 0 }, { x: e, y: -n })); return { ans: b, deg: true, label: 'Bearing in degrees', t: `A boat sails ${n} km due south from ${P}, then ${e} km due east. Find the bearing of the boat from ${P}, to the nearest degree.`, why: `tan θ = ${e}/${n}, θ = ${(Math.atan(e / n) * 180 / Math.PI).toFixed(1)}° east of south, so the bearing is 180° − ${(Math.atan(e / n) * 180 / Math.PI).toFixed(1)}° ≈ ${TT.brgText(b)}` }; }
  };
  TT.brgHard = [
    () => { const x = TT.rint(2, 16) * 5, y = TT.rint(x / 5 + 40, x / 5 + 60) * 5 % 360; return TT.brgHardQ.angle(x, y); },
    () => { const n = TT.pick([20000, 50000, 200000, 250000]); return TT.brgHardQ.area(n, TT.rint(2, 24)); },
    (P) => { const [a, b] = TT.pick([[3, 4], [6, 8], [5, 12], [8, 15], [9, 12], [7, 24]]), sw = Math.random() < .5; return TT.brgHardQ.walk(sw ? b : a, sw ? a : b, P); },
    (P) => TT.brgHardQ.walkB(TT.rint(2, 12), TT.rint(2, 12), P)
  ];
  // Printable worksheet: the same questions, already plain text; the unit comes from the answer label.
  TT.qmakers.bearings = {
    make(lv) {
      const [P, Q] = TT.shuffle(['the school', 'the MRT station', 'the hawker centre', 'the lighthouse', 'the jetty', 'the camp site']), c = TT.brgQ(lv, P, Q);
      const a = /^Bearing/.test(c.label) ? TT.brgText(c.ans) : c.ans + ({ 'Angle in degrees': '°', 'Map length in cm': ' cm', 'Area in km²': ' km²' }[c.label] || ' km');
      return { q: c.t, a: `${a} — ${c.why}` };
    }
  };
  // {ok, msg} for a typed answer.
  TT.brgCheck = (ch, raw) => {
    const v = parseFloat(String(raw)), ok = ch.deg ? Math.round(v) % 360 === ch.ans : Math.abs(v - ch.ans) < (ch.tol || 0.011);
    return { ok, msg: (ok ? 'Correct! ' : 'Not yet. ') + ch.why + '.' };
  };

  TT.tools.bearings = {
    name: 'Bearings & scale drawing', subject: 'Maths', level: 'Sec 1–3',
    blurb: 'Drag a point on a scale map to read its three-figure bearing, the back bearing and the real distance.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const W = 480, H = 420, U = 36; // U px per map cm
      const SC = [0.5, 1, 2, 5];
      el.innerHTML = `<style>
        .br-svg{width:100%;display:block;border:1px solid var(--line);border-radius:18px;background:#fbfcff;box-shadow:0 6px 24px rgba(22,24,31,.08);touch-action:none;cursor:pointer}
        .br-g{stroke:#e6e9f2;stroke-width:1}.br-n{stroke:#16181f;stroke-width:1.6;stroke-dasharray:5 5;opacity:.6}
        .br-t{font:800 14px Nunito,sans-serif;paint-order:stroke;stroke:#fbfcff;stroke-width:5px;stroke-linejoin:round}
        .br-arc{fill:none;stroke-width:3;stroke-linecap:round}.br-line{stroke:#16181f;stroke-width:3;stroke-linecap:round}
        .br-pt{stroke:#fff;stroke-width:3;filter:url(#br-sh);cursor:grab}
        .br-big{font:700 clamp(28px,4vw,40px)/1.1 Nunito,sans-serif;color:#3653d4}
      </style>
      <div class="split">
        <div><svg id="br-s" class="br-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Scale map with points A and B. Drag either point."></svg>
          <p class="note">Each square is 1 cm on the map. Drag A or B.</p></div>
        <div class="panel">
          <p style="margin:0">Bearing of B from A</p><div class="br-big" id="br-b" aria-live="polite"></div>
          <ol class="steps" id="br-st"></ol>
          <label>Scale</label><div class="seg" role="group" aria-label="Scale">${SC.map(k => `<button data-k="${k}">1 cm : ${k < 1 ? k * 1000 + ' m' : k + ' km'}</button>`).join('')}</div>
          <ul class="facts" id="br-d"></ul>
          <div class="card"><b>Challenge</b><p id="br-q"></p>
            <label for="br-a" id="br-al">Your answer</label><input id="br-a" inputmode="decimal" autocomplete="off">
            <div class="row"><button class="pri" id="br-new">New challenge</button>${TT.levelSel('br')}<button id="br-chk">Check</button></div><p id="br-r" aria-live="polite"></p></div>
        </div></div>`;
      const $ = id => el.querySelector('#' + id), svg = $('br-s');
      // Map coordinates in cm, origin at the bottom-left of the grid.
      const st = { A: { x: 4, y: 5 }, B: { x: 10, y: 2 }, k: 2, shown: null };
      const px = p => [20 + p.x * U, H - 20 - p.y
        * U], COLS = (W - 40) / U, ROWS = (H - 40) / U;
      let grid = '';
      for (let i = 0; i <= COLS; i++) grid += `<line x1="${20 + i * U}" y1="20" x2="${20 + i * U}" y2="${H - 20}" class="br-g"/>`;
      for (let j = 0; j <= ROWS; j++) grid += `<line x1="20" y1="${H - 20 - j * U}" x2="${20 + Math.floor(COLS) * U}" y2="${H - 20 - j * U}" class="br-g"/>`;
      const rose = needle => `<g transform="translate(${W - 58} 62)"><circle r="40" fill="url(#br-rg)" stroke="#d5d9e6"/>
        <g>${[0, 90, 180, 270].map(a => `<path d="M0 -34 L6 -6 L0 0 L-6 -6Z" fill="${a ? '#9aa0b4' : '#d6336c'}" transform="rotate(${a})"/>`).join('')}
        ${[45, 135, 225, 315].map(a => `<path d="M0 -22 L4 -4 L0 0 L-4 -4Z" fill="#c9cede" transform="rotate(${a})"/>`).join('')}</g>
        ${needle == null ? '' : `<g transform="rotate(${needle.toFixed(1)})"><line y2="-30" stroke="#3653d4" stroke-width="3" stroke-linecap="round"/><circle cy="-30" r="4" fill="#3653d4"/></g>`}<circle r="3.5" fill="#16181f"/>
        ${[['N', 0, -46], ['E', 47, 5], ['S', 0, 56], ['W', -47, 5]].map(([t, x, y]) => `<text x="${x}" y="${y}" class="br-t" text-anchor="middle" fill="${t === 'N' ? '#d6336c' : '#6b7186'}" style="font-size:12px">${t}</text>`).join('')}</g>`;
      const arc = (c, b, r, col) => { // clockwise arc from north at centre c through bearing b
        const a = b * Math.PI / 180, x = c[0] + r * Math.sin(a), y = c[1] - r * Math.cos(a);
        return `<path d="M${c[0]} ${c[1] - r} A${r} ${r} 0 ${b > 180 ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)}" class="br-arc" stroke="${col}"/>`;
      };
      const draw = (bA, bB) => {
        const a = px(st.A), b = px(st.B), cm = Math.hypot(st.B.x - st.A.x, st.B.y - st.A.y);
        const lab = (c, ang, r, txt, col) => { const m = (ang / 2) * Math.PI / 180; return `<text x="${(c[0] + (r + 18) * Math.sin(m)).toFixed(1)}" y="${(c[1] - (r + 18) * Math.cos(m) + 5).toFixed(1)}" class="br-t" text-anchor="middle" fill="${col}">${txt}</text>`; };
        svg.innerHTML = `<defs><radialGradient id="br-rg"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#eef1f8"/></radialGradient>
          <filter id="br-sh"><feDropShadow dx="0" dy="2" stdDeviation="2" flood-opacity=".3"/></filter>
          <marker id="br-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="#16181f"/></marker></defs>
          ${grid}${rose(bA)}
          <line x1="${a[0]}" y1="${a[1]}" x2="${a[0]}" y2="${a[1] - 90}" class="br-n" marker-end="url(#br-ar)"/><text x="${a[0]}" y="${a[1] - 96}" class="br-t" text-anchor="middle">N</text>
          <line x1="${b[0]}" y1="${b[1]}" x2="${b[0]}" y2="${b[1] - 70}" class="br-n" marker-end="url(#br-ar)"/><text x="${b[0]}" y="${b[1] - 76}" class="br-t" text-anchor="middle">N</text>
          ${bA != null ? arc(a, bA, 34, '#3653d4') + lab(a, bA, 34, TT.brgText(bA), '#3653d4') + arc(b, bB, 26, '#5f3dc4') + lab(b, bB, 26, TT.brgText(bB), '#5f3dc4') : ''}
          <line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="br-line"/>
          <text x="${(a[0] + b[0]) / 2 + 10}" y="${(a[1] + b[1]) / 2 + 22}" class="br-t" fill="#0b7a4b">${+cm.toFixed(1)} cm</text>
          <circle cx="${a[0]}" cy="${a[1]}" r="12" fill="#3653d4" class="br-pt"/><text x="${a[0] - 18}" y="${a[1] + 5}" class="br-t" text-anchor="end">A</text>
          <circle cx="${b[0]}" cy="${b[1]}" r="12" fill="#d6336c" class="br-pt"/><text x="${b[0] + 18}" y="${b[1] + 5}" class="br-t">B</text>`;
      };
      let run = 0;
      const update = () => {
        const b = TT.brgFromTo(st.A, st.B), cm = Math.hypot(st.B.x - st.A.x, st.B.y - st.A.y), k = st.k;
        el.querySelectorAll('[data-k]').forEach(x => x.setAttribute('aria-pressed', +x.dataset.k === k));
        $('br-b').textContent = b == null ? 'A and B are the same point' : TT.brgText(b);
        const unit = k < 1 ? 'm' : 'km', real = k < 1 ? cm * k * 1000 : cm * k;
        $('br-d').innerHTML = `<li>Scale 1 cm : ${k < 1 ? k * 1000 + ' m' : k + ' km'} is the ratio <b>${TT.brgRatioText(k)}</b> (1 km = 100 000 cm).</li>
          <li>Map distance AB = <b>${+cm.toFixed(1)} cm</b>, so the real distance = ${+cm.toFixed(1)} × ${k < 1 ? k * 1000 : k} = <b>${+real.toFixed(2)} ${unit}</b>.</li>`;
        if (b == null) { $('br-st').innerHTML = ''; draw(null, null); return; }
        const back = TT.brgBack(b), rb = Math.round(b) % 360;
        $('br-st').innerHTML = `<li>Stand at <b>A</b>, face <b>north</b>, turn <b>clockwise</b> until you face B: ${TT.brgText(b)}. Always write three figures.</li>
          <li>The <b style="color:#5f3dc4">back bearing</b> (bearing of A from B) points the opposite way: ${rb < 180 ? `${TT.brgText(rb)} + 180° = ${TT.brgText(rb + 180)}` : `${TT.brgText(rb)} − 180° = ${TT.brgText(rb - 180)}`}.</li>
          <li>The two north lines are parallel, so the angles at A and B differ by 180° (co-interior angles add up to 180°).</li>`;
        // Smoothly sweep the arcs to their new bearings.
        const tok = ++run, from = st.shown ?? b, t0 = performance.now(), diff = ((b - from + 540) % 360) - 180;
        const go = now => {
          if (!el.isConnected || tok !== run) return;
          const t = still ? 1 : Math.min(1, (now - t0) / 250), cur = (from + diff * (1 - Math.pow(1 - t, 3)) + 360) % 360;
          st.shown = cur; draw(cur, TT.brgBack(cur)); if (t < 1) requestAnimationFrame(go);
        };
        requestAnimationFrame(go);
      };
      let drag = null;
      const mapPt = e => { const R = svg.getBoundingClientRect(), x = (e.clientX - R.left) / R.width * W, y = (e.clientY - R.top) / R.height * H;
        return { x: Math.max(0, Math.min(Math.floor(COLS), Math.round((x - 20) / U * 2) / 2)), y: Math.max(0, Math.min(Math.floor(ROWS), Math.round((H - 20 - y) / U * 2) / 2)) }; };
      svg.onpointerdown = e => { const p = mapPt(e); drag = Math.hypot(p.x - st.A.x, p.y - st.A.y) < Math.hypot(p.x - st.B.x, p.y - st.B.y) ? 'A' : 'B'; svg.setPointerCapture(e.pointerId); st[drag] = p; update(); };
      svg.onpointermove = e => { if (!drag) return; const p = mapPt(e); if (p.x !== st[drag].x || p.y !== st[drag].y) { st[drag] = p; update(); } };
      svg.onpointerup = svg.onpointercancel = () => drag = null;
      el.querySelectorAll('[data-k]').forEach(x => x.onclick = () => { st.k = +x.dataset.k; update(); });

      let ch = null;
      const PL = ['the school', 'the MRT station', 'the hawker centre', 'the lighthouse', 'the jetty', 'the camp site'];
      $('br-new').onclick = () => {
        const [P, Q] = TT.shuffle(PL);
        ch = TT.brgQ(TT.level('br'), P, Q);
        $('br-q').textContent = ch.t; $('br-al').textContent = ch.label;
        $('br-a').value = ''; $('br-r').textContent = '';
      };
      $('br-chk').onclick = () => {
        if (!ch) return;
        const res = TT.brgCheck(ch, $('br-a').value);
        $('br-r').className = res.ok ? 'ok' : 'bad';
        $('br-r').textContent = res.msg;
      };
      update(); $('br-new').click();
    }
  };
})(globalThis.TT = globalThis.TT || {});
