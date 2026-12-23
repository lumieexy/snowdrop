(TT => {
  // ---- Pure logic ----
  // Weights are {m: mass in kg, d: signed distance from the pivot in m (left < 0, right > 0)}.
  TT.MM_G = 10; // N/kg, as Singapore schools use
  const r9 = x => Math.round(x * 1e9) / 1e9;
  TT.mmMoments = ws => {
    let cw = 0, acw = 0;
    ws.forEach(w => { if (w.d == null) return; const M = w.m * TT.MM_G * Math.abs(w.d); if (w.d > 0) cw += M; else if (w.d < 0) acw += M; });
    return { cw: r9(cw), acw: r9(acw), net: r9(cw - acw) };
  };
  // Signed distance where mass m (kg) must hang to balance; null if that point is off the beam (|d| > half).
  TT.mmBalanceDist = (ws, m, half = 0.5) => {
    const { net } = TT.mmMoments(ws); if (!net) return 0;
    const d = r9(-net / (m * TT.MM_G));
    return Math.abs(d) <= half + 1e-9 ? d : null;
  };
  // Downward force (N) needed at signed distance d to balance; null if a downward force there cannot help.
  TT.mmBalanceForce = (ws, d) => {
    const { net } = TT.mmMoments(ws); if (!d) return null;
    const F = r9(-net / d);
    return F >= 0 ? F : null;
  };

  // Beam challenge at level 1 Easy, 2 Medium, 3 Hard: {q, a, tol, unit, ws (masses to draw), work}. Masses 0.5/1/2 kg on 10 cm marks.
  TT.mmQ = lv => {
    const M = [0.5, 1, 2], G = TT.MM_G;
    if (lv === 1) {
      if (TT.rint(0, 1)) { const m = TT.pick(M), d = TT.rint(1, 5) / 10, a = r9(m * G * d);
        return { q: `A ${m} kg mass hangs ${d * 100} cm from the pivot. Its weight is ${m * G} N. What is its moment about the pivot? (moment = force × distance, in N m)`, a, tol: 1e-6, unit: 'N m', ws: [{ m, d: -d }], work: `${m * G} N × ${d} m = ${a} N m.` }; }
      let m1, m2, d1, d2;
      do { m1 = TT.pick(M); m2 = TT.pick([m1, m1 / 2, m1 * 2].filter(x => M.includes(x))); d1 = TT.rint(1, 4) / 10; d2 = r9(m1 * d1 / m2); } while (d2 > 0.5);
      return { q: `A ${m1} kg mass hangs ${d1 * 100} cm left of the pivot. How far right of the pivot must a ${m2} kg mass hang to balance it? Hint: ${m1 === m2 ? 'the masses are equal' : m2 < m1 ? 'half the mass needs twice the distance' : 'double the mass needs half the distance'}.`, a: r9(d2 * 100), tol: 1e-6, unit: 'cm', ws: [{ m: m1, d: -d1 }], work: `${m1 * G} × ${d1 * 100} = ${m2 * G} × d, so d = ${r9(d2 * 100)} cm.` };
    }
    if (lv === 3) {
      const k = TT.rint(0, 2);
      if (k === 0) { // two masses already on the beam; where does a third go?
        let ws, m, d;
        do { ws = [{ m: TT.pick(M), d: -TT.rint(1, 5) / 10 }, { m: TT.pick(M), d: TT.rint(1, 5) / 10 }]; m = TT.pick(M); d = TT.mmBalanceDist(ws, m); } while (!d);
        const mo = TT.mmMoments(ws), a = r9(Math.abs(d) * 100);
        return { q: `A ${ws[0].m} kg mass hangs ${-ws[0].d * 100} cm left of the pivot and a ${ws[1].m} kg mass hangs ${ws[1].d * 100} cm right of it. How far from the pivot must a ${m} kg mass hang to balance the beam? Give your answer in cm to 1 d.p.`, a, tol: 0.051, unit: 'cm', ws,
          work: `Anticlockwise ${mo.acw} N m, clockwise ${mo.cw} N m, so ${r9(Math.abs(mo.net))} N m is missing on the ${mo.net > 0 ? 'left' : 'right'}. d = ${r9(Math.abs(mo.net))} ÷ ${m * G} = ${+(Math.abs(d)).toFixed(4)} m = ${a.toFixed(1)} cm, on the ${mo.net > 0 ? 'left' : 'right'}.` };
      }
      // two masses on the left; one unknown mass on the right at a given mark
      let ws, d, m;
      do { ws = [{ m: TT.pick(M), d: -TT.rint(1, 5) / 10 }, { m: TT.pick(M), d: -TT.rint(1, 5) / 10 }]; d = TT.rint(2, 5) / 10; m = r9(TT.mmMoments(ws).acw / (G * d)); } while (ws[0].d === ws[1].d);
      const acw = TT.mmMoments(ws).acw;
      if (k === 1) return { q: `A ${ws[0].m} kg mass hangs ${-ws[0].d * 100} cm and a ${ws[1].m} kg mass hangs ${-ws[1].d * 100} cm left of the pivot. What mass, hung ${d * 100} cm right of the pivot, balances the beam? Give your answer in kg to 2 d.p.`, a: m, tol: 0.0051, unit: 'kg', ws,
        work: `Anticlockwise = ${ws[0].m * G} × ${-ws[0].d} + ${ws[1].m * G} × ${-ws[1].d} = ${acw} N m. W = ${acw} ÷ ${d} = ${r9(acw / d)} N, so m = ${+m.toFixed(3)} kg.` };
      const R = r9((ws[0].m + ws[1].m + m) * G);
      return { q: `A ${ws[0].m} kg mass hangs ${-ws[0].d * 100} cm and a ${ws[1].m} kg mass hangs ${-ws[1].d * 100} cm left of the pivot. A third mass hung ${d * 100} cm right of the pivot balances the beam. Ignoring the beam's own weight, what is the upward force of the pivot on the beam (g = 10 N/kg)? Give your answer in N to 1 d.p.`, a: R, tol: 0.051, unit: 'N', ws,
        work: `First the third mass: ${acw} N m ÷ ${d} m = ${r9(acw / d)} N. Balanced, so the pivot holds up every weight: ${ws[0].m * G} + ${ws[1].m * G} + ${r9(acw / d)} = ${+R.toFixed(2)} N.` };
    }
    let m1, d1, m2, d2;
    do { m1 = TT.pick(M); d1 = TT.rint(1, 5) / 10; m2 = TT.pick(M); d2 = r9(m1 * d1 / m2); } while (d2 > 0.5 || Math.abs(d2 * 10 - Math.round(d2 * 10)) > 1e-9 || m1 === m2);
    const ws = [{ m: m1, d: -d1 }];
    if (TT.rint(0, 1)) return { q: `A ${m1} kg mass hangs ${d1 * 100} cm left of the pivot. How far right of the pivot must a ${m2} kg mass hang to balance it? (g = 10 N/kg)`, a: d2 * 100, tol: 1e-6, unit: 'cm', ws, work: `${r9(d2 * 100)} cm.` };
    return { q: `A ${m1} kg mass hangs ${d1 * 100} cm left of the pivot. What downward force ${d2 * 100} cm right of the pivot balances it? (g = 10 N/kg)`, a: m2 * 10, tol: 1e-6, unit: 'N', ws, work: `${m2 * 10} N.` };
  };
  TT.mmQ.check = (q, s) => Math.abs(parseFloat(s) - q.a) < q.tol;

  // Heavy beam (its own tab in moments). A 4.0 m plank, A a fixed support at the left end, B a support that slides. Newtons and metres.
  // Compared in whole tenths (N dm) so rounding can never flip a tip. Up = down holds as printed: push at A = (W + F) − push at B.
  const r1 = x => Math.round(x * 10) / 10;
  TT.hbSolve = (W, F, x, b) => {
    const x10 = Math.round(x * 10), b10 = Math.round(b * 10);
    const lhs = F * (x10 - b10), rhs = W * (b10 - 20);     // load's moment about B against the plank's weight's moment about B
    const total = r1(W * 2 + F * x);                         // clockwise moments about A, N m
    if (lhs >= rhs) return { tip: lhs > rhs, equal: lhs === rhs, empty: W === 0 && F === 0, pushA: 0, pushB: r1(W + F), total, lhs: r1(F * (x - b)), rhs: r1(W * (b - 2)) };
    const pushB = r1(total / b), pushA = r1(r1(W + F) - pushB);
    return { tip: false, equal: false, empty: false, pushA, pushB, total, lhs: 0, rhs: 0 };
  };
  const HB_HTML = `<div>
        <div><svg id="hb-s" class="mm-svg" viewBox="0 0 560 240" role="img" aria-label="A plank on two supports, with its own weight, a load, and the two pushes up from the supports"></svg>
          <p class="note">A is a fixed support at the left end. B slides along the plank, from 2.0 m to 4.0 m from A. Arrow lengths follow the forces.</p></div>
        <div class="panel">
          <label for="mm-hb-w">Plank weight, W (N)</label><div class="row"><input type="range" id="mm-hb-w" min="0" max="400" step="50" value="200"><span data-num id="mm-hb-wv"></span></div>
          <label for="mm-hb-f">Load, F (N)</label><div class="row"><input type="range" id="mm-hb-f" min="0" max="800" step="50" value="300"><span data-num id="mm-hb-fv"></span></div>
          <label for="mm-hb-x">Load distance from A (m)</label><div class="row"><input type="range" id="mm-hb-x" min="0" max="4" step="0.1" value="1"><span data-num id="mm-hb-xv"></span></div>
          <label for="mm-hb-b">Distance of B from A (m)</label><div class="row"><input type="range" id="mm-hb-b" min="2" max="4" step="0.1" value="3"><span data-num id="mm-hb-bv"></span></div>
          <div class="mm-sum"><div class="mm-acw">Push at A<b id="hb-pa"></b></div><div class="mm-cw">Push at B<b id="hb-pb"></b></div></div>
          <p class="big" id="hb-big" aria-live="polite" style="font-size:clamp(20px,2.4vw,28px);line-height:1.25"></p>
          <ul class="facts" id="hb-f"></ul>
        </div>
      </div>`;
  TT.hbMount = root => {
    const q = id => root.querySelector('#' + id);
    const sv = { w: q('mm-hb-w'), f: q('mm-hb-f'), x: q('mm-hb-x'), b: q('mm-hb-b') }, svg = q('hb-s');
    const SC = 110, X = m => 60 + m * SC, Y = 120, K = 0.12, CAP = 70;   // 130 px per metre; 0.12 px per N, arrows capped
    const vArrow = (x, y1, y2, col) => `<line x1="${x}" y1="${y1}" x2="${x}" y2="${y2 - Math.sign(y2 - y1) * 9}" stroke="${col}" stroke-width="4"/><polygon points="${x - 8},${y2 - Math.sign(y2 - y1) * 10} ${x + 8},${y2 - Math.sign(y2 - y1) * 10} ${x},${y2}" fill="${col}"/>`;
    const tri = (cx, t) => `<polygon points="${cx},${Y + 8} ${cx - 16},${Y + 38} ${cx + 16},${Y + 38}" fill="#8c96ad"/><rect x="${cx - 26}" y="${Y + 38}" width="52" height="6" fill="#8c96ad"/><text x="${cx}" y="${Y + 31}" text-anchor="middle" fill="#fff">${t}</text>`;
    const draw = () => {
      const W = +sv.w.value, F = +sv.f.value, x = +sv.x.value, b = +sv.b.value, r = TT.hbSolve(W, F, x, b);
      const ang = r.tip ? 7 : 0, XB = X(b);
      let g = `<g transform="rotate(${ang} ${XB} ${Y})"><rect x="${X(0)}" y="${Y - 7}" width="${4 * SC}" height="14" rx="4" fill="#c9a36b" stroke="#7a5a2e"/></g>`;
      g += tri(X(0), 'A') + tri(XB, 'B');
      // the load and the plank's own weight, acting down at its middle (2.0 m)
      // near the right edge the label goes on the left of the arrow, so it stays inside the picture
      if (F > 0) g += vArrow(X(x), 30, Y - 9, '#d6336c') + (X(x) > 400 ? `<text x="${X(x) - 8}" y="28" text-anchor="end">load <tspan data-num>${F} N</tspan></text>` : `<text x="${X(x) + 8}" y="28">load <tspan data-num>${F} N</tspan></text>`);
      if (W > 0) g += vArrow(X(2), 62, Y - 9, '#3653d4') + `<text x="${X(2) + 8}" y="72">plank <tspan data-num>${W} N</tspan></text>`;
      // push arrows, from under each support upwards, length follows the force
      const pa = Math.min(CAP, r.pushA * K), pb = Math.min(CAP, r.pushB * K);
      if (r.pushA > 0 && !r.tip) g += vArrow(X(0), Y + 84, Y + 84 - pa, '#0b7a4b') + `<text x="${X(0) + 12}" y="${Y + 84 - pa / 2}">A <tspan data-num>${r.pushA} N</tspan></text>`;
      if (r.pushB > 0) g += vArrow(XB, Y + 84, Y + 84 - pb, '#0b7a4b') + `<text x="${XB > 400 ? XB - 12 : XB + 12}"${XB > 400 ? ' text-anchor="end"' : ''} y="${Y + 84 - pb / 2}">B <tspan data-num>${r.pushB} N</tspan></text>`;
      if (r.tip) g += `<text x="${X(0)}" y="${Y - 24}" fill="#d6336c">lifts off A</text>`;
      svg.innerHTML = g;
      q('mm-hb-wv').textContent = W + ' N'; q('mm-hb-fv').textContent = F + ' N'; q('mm-hb-xv').textContent = x.toFixed(1) + ' m'; q('mm-hb-bv').textContent = b.toFixed(1) + ' m';
      q('hb-pa').innerHTML = `<span data-num>${r.pushA}</span> N`; q('hb-pb').innerHTML = `<span data-num>${r.pushB}</span> N`;
      const d = (x - b).toFixed(1), facts = [];
      facts.push(`Clockwise about A: plank <span data-num>${W} × 2.0 = ${W * 2}</span> N m, load <span data-num>${F} × ${x.toFixed(1)} = ${r1(F * x)}</span> N m. Total <span data-num>${r.total}</span> N m.`);
      if (r.tip) {
        facts.push(`Moments about B: the load is <span data-num>${d} m</span> past B, so its moment is <span data-num>${F} × ${d} = ${r.lhs}</span> N m. The plank's weight is <span data-num>${(b - 2).toFixed(1)} m</span> to the left of B, so its moment is <span data-num>${W} × ${(b - 2).toFixed(1)} = ${r.rhs}</span> N m. Nothing on the left can hold the load, so the plank turns about B.`);
        facts.push(`The push at A would be negative, which is not possible, so the plank lifts off A. Push at A = <span data-num>0</span> N and B carries all <span data-num>${r.pushB}</span> N.`);
      } else {
        facts.push(`Anticlockwise: push at B × <span data-num>${b.toFixed(1)}</span> m. So push at B = <span data-num>${r.total} ÷ ${b.toFixed(1)} = ${r.pushB}</span> N.`);
        facts.push(`Up = down: push at A + push at B = <span data-num>${r.pushA} + ${r.pushB} = ${r1(W + F)}</span> N, the plank's weight plus the load.`);
      }
      q('hb-f').innerHTML = facts.map(t => `<li>${t}</li>`).join('');
      q('hb-big').textContent = r.empty ? 'No load and no plank weight, so nothing tips.' : r.tip ? 'The plank tips about B.' : r.equal ? 'Just about to tip: push at A = 0' : 'Balanced on both supports.';
    };
    Object.values(sv).forEach(s => s.addEventListener('input', draw));
    draw();
  };
  const COL = { 0.5: ['#3fb27f', '#0b7a4b'], 1: ['#6d86f0', '#3653d4'], 2: ['#8f6fe6', '#5f3dc4'] };
  const cm = d => Math.round(Math.abs(d) * 100), side = d => d < 0 ? 'left' : 'right', n2 = x => +(+x).toFixed(2);

  TT.tools.moments = {
    name: 'Moments & levers', subject: 'Physics', level: 'Sec 3–4',
    blurb: 'Drag masses on to a beam, watch it tip, and balance it with the principle of moments (moment = force × perpendicular distance).',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const S = 52 * 10, PX = 320, PY = 150; // 520 px per metre; marks every 0.1 m
      let ws = [{ m: 2, d: -0.3 }, { m: 1, d: 0.1 }, { m: 1, d: 0.4 }], quiz = false, ang = 0, vel = 0, drag = null, running = false, bm = 1;
      el.innerHTML = `<style>
        .mm-svg{width:100%;display:block;border:1px solid var(--line);border-radius:18px;background:linear-gradient(#fbfcff,#f1f4fa);touch-action:none;user-select:none}
        .mm-svg text{font:700 12px Nunito,system-ui,sans-serif;fill:#16181f}#hb-s text{font-size:19px}
        .mm-svg .mm-mass{cursor:grab}.mm-svg .mm-mass text{fill:#fff;font-size:13px}
        .mm-list{list-style:none;padding:0;margin:8px 0;display:grid;gap:6px}
        .mm-list li{display:flex;align-items:center;gap:6px;flex-wrap:wrap;border:1px solid var(--line);border-radius:12px;padding:4px 8px}
        .mm-list li span{flex:1;min-width:9em}.mm-list button{min-width:44px;padding:0 10px}
        .mm-dot{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:4px;vertical-align:-1px}
        .mm-sum{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mm-sum div{border-radius:12px;padding:8px 10px;background:var(--soft)}
        .mm-sum b{display:block;font-size:22px}.mm-acw b{color:#d6336c}.mm-cw b{color:#3653d4}
      </style>
      <div class="seg" role="group" aria-label="Section"><button type="button" data-tab="pivot" aria-pressed="true">Balance the beam</button><button type="button" data-tab="heavy" aria-pressed="false">Heavy beam</button></div>
      <div id="mm-sec-pivot"><div class="split">
        <div><svg id="mm-s" class="mm-svg" viewBox="0 0 640 400" role="img" aria-label="A beam balanced on a pivot with masses hanging from it"></svg>
          <p class="note">Drag a mass from the tray on to the beam, slide masses along it, or drag one back to the tray to remove it. Marks are every 10 cm.</p></div>
        <div class="panel">
          <div class="chips" role="group" aria-label="Examples"><button class="chip" data-p="0">Unbalanced</button><button class="chip" data-p="1">Balanced</button><button class="chip" data-p="2">See-saw</button><button class="chip" data-p="3">Clear</button></div>
          <ul class="mm-list" id="mm-l" aria-label="Masses on the beam"></ul>
          <div class="mm-sum"><div class="mm-acw">Anticlockwise moments<b id="mm-acw"></b><small id="mm-acwl"></small></div><div class="mm-cw">Clockwise moments<b id="mm-cw"></b><small id="mm-cwl"></small></div></div>
          <p class="big" id="mm-big" aria-live="polite" style="font-size:clamp(20px,2.4vw,28px);line-height:1.25"></p>
          <ul class="facts" id="mm-f"></ul>
          <div class="card"><b>Balance it</b><p>Add one more mass to balance the beam:</p>
            <div class="seg" role="group" aria-label="Mass to add">${[0.5, 1, 2].map(m => `<button data-bm="${m}">${m} kg</button>`).join('')}</div>
            <p id="mm-bal" aria-live="polite"></p><div class="row"><button class="pri" id="mm-place">Hang it there</button></div></div>
          <div class="card"><b>Challenge</b><p id="mm-q">Press New challenge.</p><label for="mm-a" id="mm-al">Answer</label><input id="mm-a" inputmode="decimal" autocomplete="off">
            <div class="row"><button class="pri" id="mm-new">New challenge</button>${TT.levelSel('mm')}<button id="mm-chk">Check</button></div><p id="mm-r" aria-live="polite"></p></div>
        </div>
      </div></div>
      <div id="mm-sec-heavy" hidden>${HB_HTML}</div>`;
      el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { el.querySelectorAll('[data-tab]').forEach(o => o.setAttribute('aria-pressed', String(o === b))); el.querySelector('#mm-sec-pivot').hidden = b.dataset.tab !== 'pivot'; el.querySelector('#mm-sec-heavy').hidden = b.dataset.tab !== 'heavy'; });
      TT.hbMount(el.querySelector('#mm-sec-heavy'));
      const $ = id => el.querySelector('#' + id), svg = $('mm-s');
      const PRE = [[{ m: 2, d: -0.3 }, { m: 1, d: 0.1 }, { m: 1, d: 0.4 }],[{ m: 2, d: -0.2 }, { m: 1, d: 0.4 }], [{ m: 2, d: -0.5 }, { m: 2, d: 0.3 }, { m: 0.5, d: 0.4 }], []];
      const massW = m => 34 + m * 8, massH = m => 20 + m * 9;
      const massSvg = (m, x, y, attrs = '', lift = false) => {
        const w = massW(m), h = massH(m), id = 'mm-g' + String(m).replace('.', '');
        return `<g class="mm-mass" ${attrs} filter="url(#mm-sh${lift ? '2' : ''})"><path d="M${x} ${y - 8} v8" stroke="#16181f" stroke-width="2"/><circle cx="${x}" cy="${y - 10}" r="4" fill="none" stroke="#16181f" stroke-width="2"/>
          <rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="7" fill="url(#${id})" stroke="rgba(22,24,31,.35)"/><rect x="${x - w / 2 + 4}" y="${y + 3}" width="${w - 8}" height="4" rx="2" fill="#fff" opacity=".35"/>
          <text x="${x}" y="${y + h / 2 + 5}" text-anchor="middle">${m} kg</text></g>`;
      };
      const defs = `<defs>
        <linearGradient id="mm-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3f5fb"/><stop offset=".55" stop-color="#c9d0e0"/><stop offset="1" stop-color="#9aa4bb"/></linearGradient>
        <linearGradient id="mm-piv" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8f74e0"/><stop offset="1" stop-color="#4b2ea8"/></linearGradient>
        ${Object.entries(COL).map(([m, [a, b]]) => `<linearGradient id="mm-g${String(m).replace('.', '')}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`).join('')}
        <filter id="mm-sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#16181f" flood-opacity=".22"/></filter>
        <filter id="mm-sh2" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="0" dy="8" stdDeviation="6" flood-color="#16181f" flood-opacity=".3"/></filter>
        ${['d6336c', '3653d4'].map(c => `<marker id="mm-ar${c}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 L10 5 L0 10 z" fill="#${c}"/></marker>`).join('')}</defs>`;
      // Arc arrow around the pivot showing the turning effect; thickness follows the size of the moment.
      const arc = (dir, M, col) => {
        if (!M) return '';
        const r = 92, sw = Math.min(10, 2 + M * 0.8), a0 = dir > 0 ? -70 : -110, a1 = dir > 0 ? -20 : -160, P = a => [PX + r * Math.cos(a * Math.PI / 180), PY + r * Math.sin(a * Math.PI / 180)];
        const [x0, y0] = P(a0), [x1, y1] = P(a1);
        return `<path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${x1.toFixed(1)} ${y1.toFixed(1)}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" marker-end="url(#mm-ar${col.slice(1)})" opacity=".85"/>`;
      };
      const draw = () => {
        const a = ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), mo = TT.mmMoments(ws);
        let g = defs + `<ellipse cx="${PX}" cy="262" rx="110" ry="8" fill="#16181f" opacity=".08"/>
          <rect x="16" y="318" width="608" height="70" rx="16" fill="#fff" stroke="#d5d9e3"/><text x="32" y="346">Tray</text><text x="32" y="364" style="font-weight:600;opacity:.65">drag on to the beam</text>`;
        g += arc(-1, mo.acw, '#d6336c') + arc(1, mo.cw, '#3653d4');
        g += `<text x="${PX - 150}" y="22" text-anchor="middle" fill="#d6336c" style="fill:#d6336c">Σ anticlockwise</text><text data-num x="${PX - 150}" y="40" text-anchor="middle" fill="#d6336c" style="fill:#d6336c">${n2(mo.acw)} N m</text><text x="${PX + 150}" y="22" text-anchor="middle" style="fill:#3653d4">Σ clockwise</text><text data-num x="${PX + 150}" y="40" text-anchor="middle" style="fill:#3653d4">${n2(mo.cw)} N m</text>`;
        // pivot
        g += `<path d="M${PX} ${PY + 6} L${PX - 38} 258 H${PX + 38} Z" fill="url(#mm-piv)" filter="url(#mm-sh)"/><rect x="${PX - 60}" y="256" width="120" height="10" rx="5" fill="#5f3dc4" opacity=".9"/>`;
        // beam
        g += `<g transform="rotate(${ang.toFixed(3)} ${PX} ${PY})" filter="url(#mm-sh)"><rect x="${PX - 276}" y="${PY - 9}" width="552" height="18" rx="9" fill="url(#mm-beam)" stroke="rgba(22,24,31,.45)"/>`;
        for (let i = -5; i <= 5; i++) {
          const x = PX + i * 52;
          g += `<line x1="${x}" y1="${PY - 9}" x2="${x}" y2="${PY - (i % 5 ? 2 : 0)}" stroke="#16181f" stroke-width="${i ? 1.5 : 0}"/>${i ? `<text x="${x}" y="${PY - 15}" text-anchor="middle" style="font-size:11px;opacity:.7">${Math.abs(i) * 10}</text><circle cx="${x}" cy="${PY + 9}" r="3" fill="#16181f" opacity=".55"/>` : ''}`;
        }
        g += `<text x="${PX - 282}" y="${PY - 15}" text-anchor="end" style="font-size:11px;opacity:.7">cm</text></g><circle cx="${PX}" cy="${PY}" r="7" fill="#fff" stroke="#16181f" stroke-width="2.5"/>`;
        // hanging masses, stacked per mark; they hang straight down from the hook
        const stack = {};
        ws.forEach((w, i) => {
          if (drag && drag.i === i) return;
          const k = w.d.toFixed(1), hx = PX + w.d * S * c - 9 * s, hy = PY + w.d * S * s + 9 * c, top = (stack[k] ?? (hy + 26));
          g += `<line x1="${hx.toFixed(1)}" y1="${hy.toFixed(1)}" x2="${hx.toFixed(1)}" y2="${(top - 14).toFixed(1)}" stroke="#16181f" stroke-width="1.5"/>` + massSvg(w.m, hx, top, `data-i="${i}"`);
          stack[k] = top + massH(w.m) + 18;
        });
        // tray sources
        [0.5, 1, 2].forEach((m, j) => g += massSvg(m, 330 + j * 110, 336 + (2 - m) * 6, `data-new="${m}" role="button" aria-label="New ${m} kg mass"`));
        if (drag && drag.x != null) {
          const w = ws[drag.i], sn = snap(drag.x, drag.y);
          if (sn != null) { const hx = PX + sn * S * c, hy = PY + sn * S * s; g += `<circle cx="${hx}" cy="${hy}" r="13" fill="none" stroke="#f2a900" stroke-width="3" stroke-dasharray="4 3"/>`; }
          g += massSvg(w.m, drag.x, drag.y - massH(w.m) / 2, '', true);
        }
        svg.innerHTML = g;
      };
      const pt = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(svg.getScreenCTM().inverse()); };
      // Nearest mark (in the beam's frame) or null if the mass is dropped away from the beam.
      const snap = (x, y) => {
        const a = ang * Math.PI / 180, dx = x - PX, dy = y - PY, along = dx * Math.cos(a) + dy * Math.sin(a), perp = -dx * Math.sin(a) + dy * Math.cos(a);
        if (perp > 150 || perp < -80 || Math.abs(along) > S / 2 + 30) return null;
        let d = Math.max(-0.5, Math.min(0.5, Math.round(along / S * 10) / 10));
        return d || (along < 0 ? -0.1 : 0.1);
      };
      svg.addEventListener('pointerdown', e => {
        const t = e.target.closest('[data-i],[data-new]'); if (!t) return;
        e.preventDefault();
        if (t.dataset.new) { ws.push({ m: +t.dataset.new, d: null }); drag = { i: ws.length - 1 }; } else drag = { i: +t.dataset.i };
        const p = pt(e); drag.x = p.x; drag.y = p.y; svg.setPointerCapture(e.pointerId); draw();
      });
      svg.addEventListener('pointermove', e => { if (!drag) return; const p = pt(e); drag.x = p.x; drag.y = p.y; draw(); });
      const drop = () => {
        if (!drag) return;
        const d = snap(drag.x, drag.y);
        if (d == null) ws.splice(drag.i, 1); else ws[drag.i].d = d;
        drag = null; update();
      };
      svg.addEventListener('pointerup', drop); svg.addEventListener('pointercancel', drop);

      const tick = (() => { let last = 0; const go = now => {
        if (!el.isConnected) { running = false; return; }
        const dt = Math.min(0.04, (now - (last || now)) / 1000); last = now;
        const tgt = target();
        vel += ((tgt - ang) * 40 - vel * 9) * dt; ang += vel * dt;
        if (Math.abs(tgt - ang) < 0.02 && Math.abs(vel) < 0.05) { ang = tgt; vel = 0; running = false; last = 0; draw(); return; }
        draw(); requestAnimationFrame(go);
      }; return go; })();
      // Tilt grows with the net moment but is capped, like a real beam resting on stops.
      const target = () => { const n = TT.mmMoments(ws.filter(w => w.d != null)).net; return 10 * Math.tanh(n / 4); };
      const kick = () => { if (still) { ang = target(); draw(); return; } if (!running) { running = true; requestAnimationFrame(tick); } };

      const update = () => {
        ws = ws.filter(w => w.d != null);
        const mo = TT.mmMoments(ws), L = ws.map((w, i) => [w, i]).sort((x, y) => x[0].d - y[0].d);
        $('mm-l').innerHTML = L.length ? L.map(([w, i]) => `<li><span><i class="mm-dot" style="background:${COL[w.m][1]}"></i>${w.m} kg at ${cm(w.d)} cm ${side(w.d)}: <span data-num>${w.m * 10}</span> N × ${n2(Math.abs(w.d))} m = <b><span data-num>${n2(w.m * 10 * Math.abs(w.d))}</span> N m</b></span>
          <button data-mv="${i}" data-by="-0.1" aria-label="Move ${w.m} kg mass left">◀</button><button data-mv="${i}" data-by="0.1" aria-label="Move ${w.m} kg mass right">▶</button><button data-rm="${i}" aria-label="Remove ${w.m} kg mass">✕</button></li>`).join('') : '<li><span>No masses yet. Drag one from the tray.</span></li>';
        const part = sgn => ws.filter(w => Math.sign(w.d) === sgn).map(w => `<span data-num>${w.m * 10}</span> × ${n2(Math.abs(w.d))}`).join(' + ') || 'none';
        $('mm-acw').innerHTML = `<span data-num>${n2(mo.acw)}</span> N m`; $('mm-acwl').innerHTML = part(-1);
        $('mm-cw').innerHTML = `<span data-num>${n2(mo.cw)}</span> N m`; $('mm-cwl').innerHTML = part(1);
        const big = $('mm-big');
        big.className = 'big ' + (mo.net ? '' : 'ok');
        big.innerHTML = !mo.net ? 'Balanced: Σ clockwise = Σ anticlockwise' : mo.net > 0 ? `Turns clockwise (net <span data-num>${n2(mo.net)}</span> N m)` : `Turns anticlockwise (net <span data-num>${n2(-mo.net)}</span> N m)`;
        $('mm-f').innerHTML = ['Weight W = mg = mass × 10 N/kg, so 1 kg pulls down with 10 N.',
          'Moment of a force = force × perpendicular distance from the pivot (unit: N m).',
          mo.net ? `The ${mo.net > 0 ? 'clockwise' : 'anticlockwise'} moments are bigger by <span data-num>${n2(Math.abs(mo.net))}</span> N m, so the beam turns that way.` : 'Principle of moments: for a body in equilibrium, the sum of clockwise moments about a point equals the sum of anticlockwise moments about the same point.',
          'Tilting shrinks every perpendicular distance by the same factor, so it never changes which way the beam turns.'].map(x => `<li>${x}</li>`).join('');
        el.querySelectorAll('[data-bm]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.bm === bm));
        const d = TT.mmBalanceDist(ws, bm), onMark = d != null && d !== 0 && Math.abs(d * 10 - Math.round(d * 10)) < 1e-9;
        $('mm-bal').innerHTML = quiz ? 'Answer the challenge first, then come back here to check it.' : !mo.net ? 'Already balanced.' : d == null ? `A ${bm} kg mass would need to hang <span data-num>${n2(Math.abs(mo.net) / (bm * 10) * 100)}</span> cm from the pivot, which is off the beam. Try a heavier mass.`
          : `Needed moment = <span data-num>${n2(Math.abs(mo.net))}</span> N m. Distance = moment ÷ force = <span data-num>${n2(Math.abs(mo.net))}</span> ÷ <span data-num>${bm * 10}</span> = <b><span data-num>${n2(Math.abs(d))} m (${n2(Math.abs(d) * 100)} cm)</span> ${side(d)}</b> of the pivot.${onMark ? '' : ' That is between marks, so it cannot hang there exactly.'}`;
        $('mm-place').disabled = quiz || !(mo.net && onMark);
        $('mm-place').onclick = () => { ws.push({ m: bm, d: Math.round(d * 10) / 10 }); update(); };
        kick(); draw();
      };
      $('mm-l').onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.rm) ws.splice(+b.dataset.rm, 1);
        else { const w = ws[+b.dataset.mv]; let d = Math.round((w.d + +b.dataset.by) * 10) / 10; if (!d) d = Math.round((d + +b.dataset.by) * 10) / 10; if (Math.abs(d) <= 0.5) w.d = d; }
        update();
      };
      el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { quiz = false; ws = PRE[+b.dataset.p].map(w => ({ ...w })); update(); });
      el.querySelectorAll('[data-bm]').forEach(b => b.onclick = () => { bm = +b.dataset.bm; update(); });

      let ch = null;
      $('mm-new').onclick = () => {
        ch = TT.mmQ(TT.level('mm')); $('mm-q').textContent = ch.q;
        $('mm-al').textContent = `Answer (${ch.unit})`; $('mm-a').value = ''; $('mm-r').textContent = '';
        quiz = true; ws = ch.ws.map(w => ({ ...w })); update();
      };
      $('mm-chk').onclick = () => {
        if (ch == null) return;
        const ok = TT.mmQ.check(ch, $('mm-a').value);
        $('mm-r').className = ok ? 'ok' : 'bad'; if (ok) { quiz = false; update(); }
        $('mm-r').textContent = ok ? `Correct: ${ch.work} Clockwise moment = anticlockwise moment.` : 'Not yet. Set Σ clockwise = Σ anticlockwise, then divide the moment by the force (or the distance).';
      };
      update();
    }
  };

  // Printable worksheet question (worksheet.js): number and unit, then the working.
  const wsNum = (q, x) => { const m = q.match(/to (\d) (d\.p|s\.f)\./), v = m ? (m[2] === 'd.p' ? (+x).toFixed(m[1]) : String(+(+x).toPrecision(m[1]))) : String(+(+x).toPrecision(4)); return v.replace(/^-/, '−'); }; // keep the rounding the question asks for
  TT.qmakers.moments = { make: lv => { const c = TT.mmQ(lv); return { q: c.q, a: `${wsNum(c.q, c.a)} ${c.unit}`.trim() + ' — ' + c.work }; } };
})(globalThis.TT = globalThis.TT || {});
