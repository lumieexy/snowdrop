(TT => {
  const D = Math.PI / 180;
  const sf = (x, n = 3) => +(+x).toPrecision(n);
  // ---- Pure logic (tested in checks/sec-maths-physics-tools.js) ----
  TT.pythag = (a, b) => Math.hypot(a, b);
  TT.pythagLeg = (c, a) => Math.sqrt(c * c - a * a);
  // Sine rule: side opposite angle B, given side a opposite angle A (degrees).
  TT.sineRule = (a, A, B) => a * Math.sin(B * D) / Math.sin(A * D);
  // Cosine rule: side opposite angle A, between sides b and c.
  TT.cosineRule = (b, c, A) => Math.sqrt(b * b + c * c - 2 * b * c * Math.cos(A * D));
  TT.cosineAngle = (a, b, c) => Math.acos(Math.max(-1, Math.min(1, (b * b + c * c - a * a) / (2 * b * c)))) / D;
  TT.triArea = (a, b, C) => 0.5 * a * b * Math.sin(C * D);
  // Bearing of a point dx east and dy north of you, clockwise from north, 0 ≤ b < 360.
  TT.bearing = (dx, dy) => ((Math.atan2(dx, dy) / D) + 360) % 360;
  TT.backBearing = b => (b + 180) % 360;
  TT.fmtBearing = b => String(Math.round(b) % 360).padStart(3, '0') + '°';
  // SOH CAH TOA. k holds exactly two of theta/opp/adj/hyp; want is the one to find.
  const RAT = { sin: ['opp', 'hyp', 'SOH'], cos: ['adj', 'hyp', 'CAH'], tan: ['opp', 'adj', 'TOA'] };
  TT.trigSolve = (k, want) => {
    const sides = ['opp', 'adj', 'hyp'], have = Object.keys(k).filter(n => k[n] != null);
    const pair = want === 'theta' ? have : [want, have.find(n => n !== 'theta')];
    const fn = Object.keys(RAT).find(f => pair.includes(RAT[f][0]) && pair.includes(RAT[f][1]));
    const [num, den, word] = RAT[fn], steps = [];
    steps.push(`We know ${have.map(n => n === 'theta' ? 'the angle' : `the ${n}`).join(' and ')} and want the ${want === 'theta' ? 'angle' : want}. Those use ${word}, so ${fn} θ = ${num} ÷ ${den}.`);
    let value;
    if (want === 'theta') {
      const r = k[num] / k[den];
      steps.push(`${fn} θ = ${k[num]} ÷ ${k[den]} = ${sf(r, 4)}`);
      value = Math[{ sin: 'asin', cos: 'acos', tan: 'atan' }[fn]](r) / D;
      steps.push(`θ = ${fn}⁻¹(${sf(r, 4)}) = ${+value.toFixed(1)}°`);
    } else {
      const t = Math[fn](k.theta * D), other = want === num ? den : num;
      steps.push(`${fn} ${k.theta}° = ${want === num ? 'x' : k[num]} ÷ ${want === den ? 'x' : k[den]}`);
      if (want === num) { value = t * k[other]; steps.push(`x = ${k[other]} × ${fn} ${k.theta}°`); }
      else { value = k[other] / t; steps.push(`x = ${k[other]} ÷ ${fn} ${k.theta}°`); }
      steps.push(`x = ${sf(value)} (3 s.f.)`);
    }
    return { fn, value, steps, sides };
  };

  const F = [['theta', 'adj', 'opp', 'Angle + adjacent → opposite'], ['theta', 'hyp', 'opp', 'Angle + hypotenuse → opposite'], ['theta', 'adj', 'hyp', 'Angle + adjacent → hypotenuse'],
    ['opp', 'adj', 'theta', 'Opposite + adjacent → angle'], ['opp', 'hyp', 'theta', 'Opposite + hypotenuse → angle'], ['adj', 'hyp', 'theta', 'Adjacent + hypotenuse → angle']];
  const NM = { opp: 'opposite', adj: 'adjacent', hyp: 'hypotenuse' };
  // Challenge questions for the right-angled card: lvl 1 Easy, 2 Medium (the original SOH CAH TOA set), 3 Hard (sine/cosine rules, area, elevation).
  // Each has text, value (exact), hint, and for Hard a worked line.
  TT.trigQ = {
    make(lvl) {
      for (;;) {
        if (lvl === 1) {
          const [p, q, r] = TT.pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15]]);
          if (TT.rint(0, 1)) return { kind: 'hyp', p: { a: p, b: q }, value: r, text: `A right-angled triangle has shorter sides ${p} cm and ${q} cm. Use Pythagoras to find the hypotenuse in cm.`,
            hint: `hyp² = ${p}² + ${q}² = ${p * p + q * q}, so hyp = √${p * p + q * q}.`, work: `hyp = √(${p}² + ${q}²) = √${r * r} = ${r} cm.` };
          return { kind: 'leg', p: { c: r, a: p }, value: q, text: `A right-angled triangle has hypotenuse ${r} cm and one shorter side ${p} cm. Use Pythagoras to find the other shorter side in cm.`,
            hint: `side² = ${r}² − ${p}² = ${r * r - p * p}, so take the square root.`, work: `side = √(${r}² − ${p}²) = √${q * q} = ${q} cm.` };
        }
        if (lvl !== 3) {
          const f = TT.pick(F), th = TT.rint(20, 70), side = TT.rint(4, 15), k = {};
          if (f[2] === 'theta') { const a = TT.rint(3, 9), b = f.includes('hyp') ? a + TT.rint(2, 8) : TT.rint(3, 12); k[f[0]] = a; k[f[1]] = b; }
          else { k.theta = th; k[f[1]] = side; }
          const ch = TT.trigSolve(k, f[2]);
          return { kind: 'med', p: { k, want: f[2] }, value: ch.value, hint: ch.steps[0],
            text: `In a right-angled triangle, ${Object.entries(k).map(([n, v]) => n === 'theta' ? `θ = ${v}°` : `the ${NM[n]} is ${v} cm`).join(' and ')}. Find ${f[2] === 'theta' ? 'θ in degrees' : `the ${NM[f[2]]} in cm`}.` };
        }
        const kind = TT.pick(['sine', 'cosSide', 'cosAngle', 'area', 'elev']);
        if (kind === 'sine') {   // two angles and a side: no ambiguous case
          const A = TT.rint(25, 80), B = TT.rint(25, 100), a = TT.rint(5, 20); if (A + B > 160) continue;
          const v = TT.sineRule(a, A, B);
          return { kind, p: { A, B, a }, value: v, text: `In triangle PQR, angle P = ${A}°, angle Q = ${B}° and QR = ${a} cm. Find PR, correct to 3 significant figures.`,
            hint: 'QR is opposite P and PR is opposite Q. Use the sine rule: PR / sin Q = QR / sin P.', work: `PR = ${a} × sin ${B}° ÷ sin ${A}° = ${sf(v)} cm.` };
        }
        if (kind === 'cosSide') {
          const b = TT.rint(4, 15), c = TT.rint(4, 15), A = TT.rint(30, 140), v = TT.cosineRule(b, c, A);
          return { kind, p: { b, c, A }, value: v, text: `In triangle ABC, AB = ${c} cm, AC = ${b} cm and angle BAC = ${A}°. Find BC, correct to 3 significant figures.`,
            hint: `Cosine rule: BC² = AB² + AC² − 2(AB)(AC) cos A.${A > 90 ? ' cos of an obtuse angle is negative, so BC² gets bigger.' : ''}`, work: `BC² = ${c}² + ${b}² − 2(${c})(${b}) cos ${A}° = ${sf(v * v, 4)}, so BC = ${sf(v)} cm.` };
        }
        if (kind === 'cosAngle') {   // three sides, find the largest angle
          const x = TT.rint(4, 12), y = TT.rint(4, 12), z = TT.rint(Math.max(x, y) + 1, x + y - 1); if (z <= Math.max(x, y)) continue;
          const v = TT.cosineAngle(z, x, y);
          return { kind, p: { x, y, z }, value: v, text: `A triangle has sides ${x} cm, ${y} cm and ${z} cm. Find its largest angle in degrees, correct to 1 decimal place.`,
            hint: 'The largest angle is opposite the longest side. Use cos C = (a² + b² − c²) / 2ab.', work: `cos C = (${x}² + ${y}² − ${z}²) ÷ (2 × ${x} × ${y}) = ${sf((x * x + y * y - z * z) / (2 * x * y), 4)}, so C = ${v.toFixed(1)}°.` };
        }
        if (kind === 'area') {   // reverse: area known, find the other side
          const a = TT.rint(5, 16), C = TT.rint(25, 150), area = TT.rint(10, 90), v = 2 * area / (a * Math.sin(C * Math.PI / 180));
          if (v < 2 || v > 60) continue;
          return { kind, p: { a, C, area }, value: v, text: `Triangle XYZ has area ${area} cm². XY = ${a} cm and angle YXZ = ${C}°. Find XZ, correct to 3 significant figures.`,
            hint: 'Area = ½ × XY × XZ × sin X. Put the numbers in and solve for XZ.', work: `${area} = ½ × ${a} × XZ × sin ${C}°, so XZ = ${2 * area} ÷ (${a} sin ${C}°) = ${sf(v)} cm.` };
        }
        // elevation from two points on the same side of a tower
        const t1 = TT.rint(15, 40), t2 = t1 + TT.rint(10, 30), d = TT.rint(2, 12) * 10, cot = t => 1 / Math.tan(t * Math.PI / 180), v = d / (cot(t1) - cot(t2));
        return { kind: 'elev', p: { t1, t2, d }, value: v, text: `From point A on level ground, the angle of elevation of the top of a tower is ${t1}°. After walking ${d} m straight towards the tower to point B, the angle of elevation is ${t2}°. Find the height of the tower in metres, correct to 3 significant figures.`,
          hint: 'Call the height h. From B the distance to the tower is h ÷ tan ' + t2 + '°; from A it is h ÷ tan ' + t1 + '°. Their difference is ' + d + ' m.', work: `h/tan ${t1}° − h/tan ${t2}° = ${d}, so h = ${d} ÷ (1/tan ${t1}° − 1/tan ${t2}°) = ${sf(v)} m.` };
      }
    },
    // Same allowance as before: within 0.05 or 0.5%, so a 3 s.f. or 1 d.p. answer passes.
    isRight: (q, s) => { const v = parseFloat(String(s).replace(/−/g, '-')); return Number.isFinite(v) && Math.abs(v - q.value) <= Math.max(0.05, Math.abs(q.value) * 0.005); }
  };

  TT.tools.trig = {
    name: 'Trigonometry lab', subject: 'Maths', level: 'Sec 2–4',
    blurb: 'Drag a right-angled triangle, solve with Pythagoras and SOH CAH TOA, then sine rule, cosine rule, bearings and the unit circle.',
    mount(el) {
      el.innerHTML = `<style>
        .tg-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--soft);touch-action:none;cursor:crosshair;color:var(--ink)}
        .tg-svg .ln{stroke:currentColor;stroke-width:3;fill:none}.tg-svg .th{stroke:currentColor;stroke-width:1;fill:none;opacity:.35}
        .tg-svg .hd{fill:var(--sun);stroke:#14161f;stroke-width:2}.tg-svg .bl{stroke:var(--blue);stroke-width:3;fill:none}.tg-svg .rd{stroke:var(--red);stroke-width:3;fill:none}
        .tg-svg .gr{stroke:var(--ok);stroke-width:3;fill:none}.tg-svg .big{font:700 15px Nunito,sans-serif;fill:currentColor;text-anchor:middle}
      </style>
      <div class="seg" role="group" aria-label="Topic">${[['right', 'Right-angled'], ['any', 'Sine & cosine rules'], ['bear', 'Bearings'], ['unit', 'Unit circle']].map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('')}</div>
      <div id="tg-body"></div>`;
      const $ = id => el.querySelector('#' + id), body = $('tg-body');
      const pt = (svg, e) => { const r = svg.getBoundingClientRect(), v = svg.viewBox.baseVal; return { x: v.x + (e.clientX - r.left) / r.width * v.width, y: v.y + (e.clientY - r.top) / r.height * v.height }; };
      const drag = (svg, f) => { let on = false; svg.onpointerdown = e => { on = true; svg.setPointerCapture(e.pointerId); f(pt(svg, e)); }; svg.onpointermove = e => on && f(pt(svg, e)); svg.onpointerup = svg.onpointercancel = () => on = false; };
      const handle = (x, y) => `<circle cx="${x}" cy="${y}" r="11" class="hd"/>`;

      const right = () => {
        const s = { adj: 8, opp: 6, find: 0 };
        body.innerHTML = `<div class="split"><svg id="tg-s" class="tg-svg" viewBox="0 0 420 320" role="img" aria-label="Right-angled triangle. Drag the yellow corner."></svg>
          <div class="panel"><p class="note">Drag the yellow corner to change the triangle.</p>
          <div class="card"><b>Pythagoras</b><ol class="steps" id="tg-py"></ol></div>
          <label for="tg-f">SOH CAH TOA: what do we know?</label><select id="tg-f">${F.map((f, i) => `<option value="${i}">${f[3]}</option>`).join('')}</select>
          <ol class="steps" id="tg-so"></ol>
          <div class="card"><b>Challenge</b><p id="tg-q">Press New challenge.</p>
            <label for="tg-a">Your answer (3 s.f.)</label><input id="tg-a" inputmode="decimal" autocomplete="off">
            <div class="row"><button class="pri" id="tg-new">New challenge</button>${TT.levelSel('tg')}<button id="tg-chk">Check</button></div><p id="tg-r" aria-live="polite"></p></div></div></div>`;
        const svg = $('tg-s'), U = 30, Ax = 40, Ay = 280;
        let ch = null;
        const draw = () => {
          const { adj, opp } = s, hyp = TT.pythag(adj, opp), th = Math.atan2(opp, adj) / D, Bx = Ax + adj * U, By = Ay - opp * U;
          const f = F[s.find], k = { theta: +th.toFixed(1), opp: sf(opp), adj: sf(adj), hyp: sf(hyp) }, known = {};
          f.slice(0, 2).forEach(n => known[n] = k[n]);
          const lab = n => n === f[2] ? 'x' : f.includes(n) ? (n === 'theta' ? k.theta + '°' : k[n]) : '';
          svg.innerHTML = `<path d="M${Ax} ${Ay} H${Bx} V${By} Z" class="ln" style="fill:var(--bg)"/><path d="M${Bx - 16} ${Ay} v-16 h16" class="ln" style="stroke-width:2"/>
            <path d="M${Ax + 34} ${Ay} A34 34 0 0 0 ${Ax + 34 * Math.cos(th * D)} ${Ay - 34 * Math.sin(th * D)}" class="bl"/>
            <text x="${Ax + 52}" y="${Ay - 8}" class="lbl">θ ${lab('theta')}</text>
            <text x="${(Ax + Bx) / 2}" y="${Ay + 26}" class="big">adj ${lab('adj')}</text>
            <text x="${Bx + 8}" y="${(Ay + By) / 2}" class="big" style="text-anchor:start">opp ${lab('opp')}</text>
            <text x="${(Ax + Bx) / 2 - 18}" y="${(Ay + By) / 2 - 10}" class="big" style="text-anchor:end">hyp ${lab('hyp')}</text>${handle(Bx, By)}`;
          $('tg-py').innerHTML = `<li>The hypotenuse is the longest side, opposite the right angle: hyp² = adj² + opp²</li><li><code>hyp² = ${adj}² + ${opp}² = ${sf(adj * adj + opp * opp, 5)}</code></li><li><code>hyp = √${sf(adj * adj + opp * opp, 5)} = ${sf(hyp)}</code></li>`;
          $('tg-so').innerHTML = TT.trigSolve(known, f[2]).steps.map((t, i) => `<li>${i ? `<code>${t}</code>` : t}</li>`).join('');
        };
        drag(svg, p => { s.adj = Math.max(2, Math.min(11, Math.round((p.x - Ax) / U * 2) / 2)); s.opp = Math.max(1, Math.min(8.5, Math.round((Ay - p.y) / U * 2) / 2)); draw(); });
        $('tg-f').onchange = e => { s.find = +e.target.value; draw(); };
        $('tg-new').onclick = () => {
          ch = TT.trigQ.make(TT.level('tg'));
          $('tg-q').textContent = ch.text;
          $('tg-r').textContent = ''; $('tg-a').value = '';
        };
        $('tg-chk').onclick = () => {
          if (!ch) return;
          const ok = TT.trigQ.isRight(ch, $('tg-a').value);
          $('tg-r').className = ok ? 'ok' : 'bad';
          $('tg-r').textContent = ok ? `Correct: ${sf(ch.value)}. ${ch.work || ch.hint}` : `Not yet. Hint: ${ch.hint}`;
        };
        draw();
      };

      const any = () => {
        const s = { a: 7, b: 9, C: 50 };
        body.innerHTML = `<div class="split"><svg id="tg-s" class="tg-svg" viewBox="0 0 420 320" role="img" aria-label="Triangle ABC"></svg>
          <div class="panel">${[['a', 'Side a (BC)', 2, 14, 0.5, 'cm'], ['b', 'Side b (CA)', 2, 14, 0.5, 'cm'], ['C', 'Angle C', 10, 170, 1, '°']].map(([k, l, mn, mx, st, u]) => `<label for="tg-${k}">${l} = <b id="tg-${k}v"></b> ${u}</label><input type="range" id="tg-${k}" min="${mn}" max="${mx}" step="${st}" value="${s[k]}">`).join('')}
          <ol class="steps" id="tg-w"></ol><p class="note">Sine rule: a/sin A = b/sin B = c/sin C. Cosine rule: c² = a² + b² − 2ab cos C. Use the cosine rule when you know two sides and the angle between them.</p></div></div>`;
        const draw = () => {
          const { a, b, C } = s, c = TT.cosineRule(a, b, C), A = TT.cosineAngle(a, b, c), B = 180 - A - C, area = TT.triArea(a, b, C);
          ['a', 'b', 'C'].forEach(k => $('tg-' + k + 'v').textContent = s[k]);
          // C at origin, CA along the x-axis, CB at angle C. Fit into the box.
          const P = { C: [0, 0], A: [b, 0], B: [a * Math.cos(C * D), a * Math.sin(C * D)] }, xs = Object.values(P).map(p => p[0]), ys = Object.values(P).map(p => p[1]);
          const x0 = Math.min(...xs), w = Math.max(...xs) - x0, h = Math.max(...ys), k = Math.min(340 / w, 240 / h), X = p => 40 + (p[0] - x0) * k, Y = p => 280 - p[1] * k;
          const m = (p, q) => [(X(P[p]) + X(P[q])) / 2, (Y(P[p]) + Y(P[q])) / 2];
          $('tg-s').innerHTML = `<path d="M${X(P.C)} ${Y(P.C)} L${X(P.A)} ${Y(P.A)} L${X(P.B)} ${Y(P.B)} Z" class="ln" style="fill:var(--bg)"/>
            ${Object.entries(P).map(([n, p]) => `<text x="${X(p) + (n === 'A' ? 14 : n === 'C' ? -14 : 0)}" y="${Y(p) + (n === 'B' ? -12 : 18)}" class="big">${n}</text>`).join('')}
            <text x="${m('C', 'B')[0] - 14}" y="${m('C', 'B')[1]}" class="big" style="fill:var(--blue)">a = ${a}</text><text x="${m('C', 'A')[0]}" y="${m('C', 'A')[1] + 22}" class="big" style="fill:var(--blue)">b = ${b}</text>
            <text x="${m('A', 'B')[0] + 16}" y="${m('A', 'B')[1]}" class="big" style="fill:var(--red);text-anchor:start">c = ${sf(c)}</text>
            <text x="${X(P.C) + 30}" y="${Y(P.C) - 8}" class="lbl">${C}°</text>`;
          const sA = a * Math.sin(C * D) / c, A0 = Math.asin(Math.min(1, sA)) / D, obtuse = A > 90.05;
          $('tg-w').innerHTML = [
            `Two sides and the angle between them, so use the cosine rule for c:<code>c² = ${a}² + ${b}² − 2(${a})(${b}) cos ${C}° = ${sf(c * c, 4)}</code><code>c = ${sf(c)} cm</code>`,
            `Now the sine rule for A:<code>sin A = a sin C ÷ c = ${a} × sin ${C}° ÷ ${sf(c)} = ${sf(sA, 4)}</code><code>A = sin⁻¹(${sf(sA, 4)}) = ${A0.toFixed(1)}°</code>` + (obtuse ? `But a is the longest side, so A is the obtuse answer: <code>A = 180° − ${A0.toFixed(1)}° = ${A.toFixed(1)}°</code>` : ''),
            `Angles add to 180°: <code>B = 180° − ${A.toFixed(1)}° − ${C}° = ${B.toFixed(1)}°</code>`,
            `Area = ½ab sin C:<code>½ × ${a} × ${b} × sin ${C}° = ${sf(area)} cm²</code>`
          ].map(t => `<li>${t}</li>`).join('');
        };
        ['a', 'b', 'C'].forEach(k => $('tg-' + k).oninput = e => { s[k] = +e.target.value; draw(); });
        draw();
      };

      const bear = () => {
        const s = { x: 120, y: -80 }, O = [210, 160], km = 20;
        body.innerHTML = `<div class="split"><svg id="tg-s" class="tg-svg" viewBox="0 0 420 320" role="img" aria-label="Bearing diagram. Drag point B."></svg>
          <div class="panel"><p class="note">Drag B. A bearing is measured <b>clockwise from north</b> and written with 3 figures.</p><ul class="facts" id="tg-w"></ul>
          <div class="card"><b>Challenge</b><p id="tg-q">Press New challenge.</p><div class="row"><button class="pri" id="tg-new">New challenge</button></div><p id="tg-r" aria-live="polite"></p></div></div></div>`;
        const svg = $('tg-s'); let goal = null;
        const north = (x, y) => `<line x1="${x}" y1="${y}" x2="${x}" y2="${y - 70}" class="th" style="opacity:.8;stroke-dasharray:5 5"/><text x="${x}" y="${y - 76}" class="lbl">N</text>`;
        const arc = (x, y, r, b, cls) => { const large = b > 180 ? 1 : 0, ex = x + r * Math.sin(b * D), ey = y - r * Math.cos(b * D); return b < 0.5 ? '' : `<path d="M${x} ${y - r} A${r} ${r} 0 ${large} 1 ${ex} ${ey}" class="${cls}"/>`; };
        const draw = () => {
          const B = [O[0] + s.x, O[1] + s.y], b = TT.bearing(s.x, -s.y), bb = TT.backBearing(b), d = Math.hypot(s.x, s.y) / km;
          svg.innerHTML = `${north(...O)}${north(...B)}<line x1="${O[0]}" y1="${O[1]}" x2="${B[0]}" y2="${B[1]}" class="ln"/>
            ${arc(...O, 36, b, 'bl')}${arc(...B, 26, bb, 'rd')}<circle cx="${O[0]}" cy="${O[1]}" r="6" style="fill:currentColor"/><text x="${O[0] - 14}" y="${O[1] + 20}" class="big">A</text>${handle(...B)}<text x="${B[0] + 16}" y="${B[1] + 20}" class="big">B</text>`;
          $('tg-w').innerHTML = `<li>Bearing of B from A: <b style="color:var(--blue)">${TT.fmtBearing(b)}</b></li><li>Bearing of A from B: <b style="color:var(--red)">${TT.fmtBearing(bb)}</b> (${b < 180 ? `${Math.round(b)}° + 180°` : `${Math.round(b)}° − 180°`}: the back bearing differs by 180°)</li><li>Distance AB = ${d.toFixed(1)} km (1 square = 1 km)</li>
            <li>B is ${Math.abs(s.x / km).toFixed(1)} km ${s.x >= 0 ? 'east' : 'west'} and ${Math.abs(s.y / km).toFixed(1)} km ${s.y <= 0 ? 'north' : 'south'} of A</li>`;
          if (goal != null) { const e = Math.min(Math.abs(b - goal), 360 - Math.abs(b - goal)); $('tg-r').className = e < 2.5 ? 'ok' : ''; $('tg-r').textContent = e < 2.5 ? 'Spot on!' : `You are at ${TT.fmtBearing(b)}.`; }
        };
        drag(svg, p => { s.x = Math.max(-190, Math.min(190, p.x - O[0])); s.y = Math.max(-140, Math.min(140, p.y - O[1])); if (Math.hypot(s.x, s.y) < 20) s.y = -20; draw(); });
        $('tg-new').onclick = () => { goal = TT.rint(1, 71) * 5; $('tg-q').textContent = `Drag B so that its bearing from A is ${TT.fmtBearing(goal)}.`; draw(); };
        draw();
      };

      const unit = () => {
        const s = { a: 30 };
        body.innerHTML = `<svg id="tg-s" class="tg-svg" viewBox="0 0 700 260" role="img" aria-label="Unit circle and graphs of sine, cosine and tangent. Drag on the circle."></svg>
          <div class="split"><div><label for="tg-ang">Angle θ = <b id="tg-av"></b>°</label><input type="range" id="tg-ang" min="0" max="360" step="1" value="30"><ul class="facts" id="tg-w"></ul></div>
          <p class="note">On the unit circle (radius 1) the point at angle θ is (cos θ, sin θ), and tan θ = sin θ ÷ cos θ. The quadrant rule "All Students Take Coffee" tells you which are positive: All in 0–90°, Sin in 90–180°, Tan in 180–270°, Cos in 270–360°.</p></div>`;
        const svg = $('tg-s'), cx = 120, cy = 130, r = 95, gx = 250, gw = 430, gy = 130, gh = 80, GX = t => gx + t / 360 * gw, GY = v => gy - v * gh;
        const curve = f => { let d = '', up = false; for (let t = 0; t <= 360; t += 1) { const v = f(t * D); if (!isFinite(v) || Math.abs(v) > 1.55) { up = false; continue; } d += (up ? 'L' : 'M') + GX(t).toFixed(1) + ' ' + GY(v).toFixed(1); up = true; } return d; };
        const grid = `<circle cx="${cx}" cy="${cy}" r="${r}" class="th" style="opacity:.6"/><line x1="${cx - r - 10}" y1="${cy}" x2="${cx + r + 10}" y2="${cy}" class="th"/><line x1="${cx}" y1="${cy - r - 10}" x2="${cx}" y2="${cy + r + 10}" class="th"/>
          <line x1="${gx}" y1="${gy}" x2="${gx + gw}" y2="${gy}" class="th" style="opacity:.7"/>${[90, 180, 270, 360].map(t => `<line x1="${GX(t)}" y1="${gy - 100}" x2="${GX(t)}" y2="${gy + 100}" class="th"/><text x="${GX(t)}" y="${gy + 118}" class="lbl">${t}°</text>`).join('')}
          ${[1, -1].map(v => `<text x="${gx - 8}" y="${GY(v) + 4}" class="lbl" style="text-anchor:end">${v}</text><line x1="${gx}" y1="${GY(v)}" x2="${gx + gw}" y2="${GY(v)}" class="th"/>`).join('')}
          <path d="${curve(Math.sin)}" class="bl"/><path d="${curve(Math.cos)}" class="rd"/><path d="${curve(Math.tan)}" class="gr" style="stroke-width:2"/>
          <text x="${gx + 6}" y="20" class="lbl" style="text-anchor:start;fill:var(--blue)">sin</text><text x="${gx + 40}" y="20" class="lbl" style="text-anchor:start;fill:var(--red)">cos</text><text x="${gx + 78}" y="20" class="lbl" style="text-anchor:start;fill:var(--ok)">tan</text>`;
        const draw = () => {
          const t = s.a, c = Math.cos(t * D), sn = Math.sin(t * D), px = cx + r * c, py = cy - r * sn, tn = Math.abs(c) < 1e-9 ? null : sn / c;
          $('tg-av').textContent = t; $('tg-ang').value = t;
          svg.innerHTML = grid + `<line x1="${cx}" y1="${cy}" x2="${px}" y2="${py}" class="ln"/><line x1="${px}" y1="${py}" x2="${px}" y2="${cy}" class="bl"/><line x1="${cx}" y1="${cy}" x2="${px}" y2="${cy}" class="rd"/>
            <path d="M${cx + 22} ${cy} A22 22 0 ${t > 180 ? 1 : 0} 0 ${cx + 22 * c} ${cy - 22 * sn}" class="ln" style="stroke-width:2"/>${handle(px, py)}
            <line x1="${GX(t)}" y1="${gy - 100}" x2="${GX(t)}" y2="${gy + 100}" class="ln" style="stroke-width:1.5"/><circle cx="${GX(t)}" cy="${GY(sn)}" r="6" style="fill:var(--blue)"/><circle cx="${GX(t)}" cy="${GY(c)}" r="6" style="fill:var(--red)"/>`;
          const q = t % 90 === 0 ? 'on an axis' : t < 90 ? 'quadrant 1: All positive' : t < 180 ? 'quadrant 2: only Sin positive' : t < 270 ? 'quadrant 3: only Tan positive' : 'quadrant 4: only Cos positive';
          $('tg-w').innerHTML = `<li><b style="color:var(--blue)">sin ${t}° = ${sn.toFixed(4)}</b> (height of the point)</li><li><b style="color:var(--red)">cos ${t}° = ${c.toFixed(4)}</b> (across from the centre)</li><li><b style="color:var(--ok)">tan ${t}° = ${tn == null ? 'undefined (cos is 0)' : tn.toFixed(4)}</b></li><li>${q}</li>
            ${t > 0 && t < 180 && t !== 90 ? `<li>sin ${180 - t}° is the same: sin θ = sin(180° − θ). That is why the sine rule can give two answers.</li>` : ''}`;
        };
        let on = false;
        const set = e => { const p = pt(svg, e); if (p.x > gx - 10) s.a = Math.round(Math.max(0, Math.min(360, (p.x - gx) / gw * 360))); else s.a = Math.round((Math.atan2(cy - p.y, p.x - cx) / D + 360) % 360); draw(); };
        svg.onpointerdown = e => { on = true; svg.setPointerCapture(e.pointerId); set(e); }; svg.onpointermove = e => on && set(e); svg.onpointerup = svg.onpointercancel = () => on = false;
        $('tg-ang').oninput = e => { s.a = +e.target.value; draw(); };
        draw();
      };

      const M = { right, any, bear, unit };
      const show = k => { el.querySelectorAll('.seg[aria-label=Topic] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); M[k](); };
      el.querySelectorAll('.seg[aria-label=Topic] button').forEach(b => b.onclick = () => show(b.dataset.k));
      show('right');
    }
  };
  // Printable worksheet: the challenge questions; Medium ones get the rounding the answer key uses.
  TT.qmakers.trig = {
    make(level) {
      const q = TT.trigQ.make(level), deg = q.kind === 'cosAngle' || (q.p.want === 'theta');
      const n = deg ? q.value.toFixed(1) : String(+q.value.toPrecision(3)), u = deg ? '°' : q.kind === 'elev' ? ' m' : ' cm';
      const text = q.kind === 'med' ? q.text + (deg ? ' Give your answer correct to 1 decimal place.' : ' Give your answer correct to 3 significant figures.') : q.text;
      return { q: text, a: n + u + (level === 3 && q.work ? ' — ' + q.work.replace(/-(?=\d)/g, '−') : '') };
    }
  };
})(globalThis.TT = globalThis.TT || {});
