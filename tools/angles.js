(TT => {
  const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const NAMES = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  TT.angleType = d => d === 0 ? 'zero' : d < 90 ? 'acute' : d === 90 ? 'right' : d < 180 ? 'obtuse' : d === 180 ? 'straight' : d < 360 ? 'reflex' : 'full';
  TT.parallelAngles = a => ({ corresponding: a, alternate: a, coInterior: 180 - a, vertOpp: a });
  const SUM = { line: 180, point: 360, triangle: 180, quad: 360 };
  TT.missingAngle = (kind, known) => SUM[kind] - known.reduce((s, x) => s + x, 0);
  TT.compassTurn = (from, to, dir) => { const d = (DIRS.indexOf(to) - DIRS.indexOf(from) + 8) % 8 * 45; return dir === 'cw' ? d : (360 - d) % 360; };
  // Whole degrees that still add up to the exact total (largest remainder), so a triangle never shows 181°.
  TT.roundToTotal = (v, total) => {
    const f = v.map(Math.floor); let left = total - f.reduce((a, b) => a + b, 0);
    v.map((x, i) => [x - f[i], i]).sort((a, b) => b[0] - a[0]).forEach(([, i]) => { if (left-- > 0) f[i]++; });
    return f;
  };

  const R = Math.PI / 180, f1 = v => +v.toFixed(1);
  const at = (c, r, d) => [f1(c[0] + r * Math.cos(d * R)), f1(c[1] - r * Math.sin(d * R))];
  const dirTo = (c, p) => (Math.atan2(c[1] - p[1], p[0] - c[0]) / R + 360) % 360;
  const sweep = (a1, a2) => ((a2 - a1) % 360 + 360) % 360;
  const sector = (c, r, a1, a2, cls) => { const w = sweep(a1, a2); return `<path class="${cls}" d="M${c} L${at(c, r, a1)} A${r} ${r} 0 ${w > 180 ? 1 : 0} 0 ${at(c, r, a2)}Z"/>`; };
  const lbl = (c, r, a1, a2, t, cls = '') => { const p = at(c, r, a1 + sweep(a1, a2) / 2); return `<text x="${p[0]}" y="${p[1]}" class="${cls}">${t}</text>`; };
  const line = (a, b, cls = 'ln') => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="${cls}"/>`;
  const handle = (p, t = '') => `<circle cx="${p[0]}" cy="${p[1]}" r="11" class="hd"/>` + (t ? `<text x="${p[0]}" y="${p[1] - 22}" class="tl">${t}</text>` : '');
  const TYPE = { zero: 'zero angle', acute: 'acute: less than 90°', right: 'right angle: exactly 90°', obtuse: 'obtuse: between 90° and 180°', straight: 'straight angle: exactly 180°', reflex: 'reflex: between 180° and 360°', full: 'full turn: 360°' };
  const PAIRS = {
    corresponding: [[[0, 0], [1, 0]], [[0, 1], [1, 1]], [[0, 2], [1, 2]], [[0, 3], [1, 3]]],
    alternate: [[[0, 2], [1, 0]], [[0, 3], [1, 1]]],
    coInterior: [[[0, 2], [1, 1]], [[0, 3], [1, 0]]],
    vertOpp: [[[0, 0], [0, 2]], [[0, 1], [0, 3]], [[1, 0], [1, 2]], [[1, 1], [1, 3]]]
  };
  const PNAME = { corresponding: 'corresponding', alternate: 'alternate', coInterior: 'co-interior', vertOpp: 'vertically opposite' };
  // ---- Challenge maker (pure): lv 1 Easy, 2 Medium (today's), 3 Hard. {q, ans | dir, why}.
  const parts = (T, n, max) => { for (;;) { const c = Array.from({ length: n - 1 }, () => TT.rint(10, T - 10)).sort((a, b) => a - b), p = [...c, T].map((x, i) => x - (i ? c[i - 1] : 0)); if (p.every(x => x >= 10 && x < max)) return p; } };
  const list = a => a.slice(0, -1).map(x => x + '°').join(', ') + ' and ' + a[a.length - 1] + '°';
  const compassQ = (f, amt, cw) => { const to = (f + (cw ? 1 : -1) * amt / 45 + 8) % 8; return { q: `You face ${NAMES[f]} and turn ${amt}° ${cw ? 'clockwise' : 'anticlockwise'}. Which direction do you face now?`, dir: to, why: `${amt}° is ${amt / 45} × 45°, so move ${amt / 45} point${amt > 45 ? 's' : ''} ${cw ? 'clockwise' : 'anticlockwise'} round the compass.` }; };
  const parallelQ = (a, p) => ({ q: `Two parallel lines are cut by a transversal. One angle is ${a}°. What is its ${PNAME[p]} angle?`, ans: TT.parallelAngles(a)[p], why: p === 'coInterior' ? 'Co-interior angles add up to 180°.' : `${PNAME[p][0].toUpperCase() + PNAME[p].slice(1)} angles are equal.` });
  const missQ = (k, known) => {
    const say = { line: 'On a straight line, the other angles are', point: 'Angles at a point are', triangle: 'A triangle has angles', quad: 'A quadrilateral has angles' };
    return { q: `${say[k]} ${known.length > 1 ? list(known) : known[0] + '°'}. Find the missing angle x.`, ans: TT.missingAngle(k, known), why: `${{ line: 'Angles on a straight line', point: 'Angles at a point', triangle: 'Angles in a triangle', quad: 'Angles in a quadrilateral' }[k]} add up to ${SUM[k]}°.` };
  };
  TT.angleQ = (lv = 2) => {
    if (lv === 3) { const i = TT.rint(0, TT.angleHard.length - 1); return { ...TT.angleHard[i](), kind: i }; }
    if (lv === 1) {
      const k = TT.pick(['line', 'compass', 'parallel']);
      if (k === 'compass') return compassQ(TT.pick([0, 2, 4, 6]), TT.pick([90, 180]), Math.random() < .5);
      if (k === 'parallel') return parallelQ(TT.rint(3, 15) * 10, TT.pick(['corresponding', 'vertOpp']));
      return missQ('line', [TT.rint(1, 17) * 10]);
    }
    const k = TT.pick(['line', 'point', 'triangle', 'quad', 'compass', 'parallel']);
    if (k === 'compass') { const f = TT.rint(0, 7), amt = TT.pick([45, 90, 135, 180, 270]), cw = Math.random() < .5; return compassQ(f, amt, cw); }
    if (k === 'parallel') { const a = TT.rint(30, 150), p = TT.pick(Object.keys(PNAME)); return parallelQ(a, p); }
    const p = parts(SUM[k], k === 'line' || k === 'triangle' ? 3 : 4, k === 'point' ? 360 : 180);
    return missQ(k, p.slice(0, -1));
  };
  // Hard kinds (Sec 1–2) from explicit numbers; every answer is a whole number.
  const cx = k => (k === 1 ? '' : k) + 'x';
  TT.angleHardQ = {
    sides: n => ({ q: `Each interior angle of a regular polygon is ${180 - 360 / n}°. How many sides does it have?`, ans: n, why: `Each exterior angle is 180° − ${180 - 360 / n}° = ${360 / n}°. Exterior angles add up to 360°, so 360 ÷ ${360 / n} = ${n} sides.` }),
    interior: n => ({ q: `Find the size of each interior angle of a regular polygon with ${n} sides.`, ans: (n - 2) * 180 / n, why: `Sum of interior angles = (${n} − 2) × 180° = ${(n - 2) * 180}°, and ${(n - 2) * 180} ÷ ${n} = ${(n - 2) * 180 / n}°.` }),
    algebra: (a, b, c, x) => ({ q: `Angles on a straight line are ${cx(a)}°, (${cx(b)} + ${c})° and ${180 - (a + b) * x - c}°. Find x.`, ans: x, why: `${cx(a)} + ${cx(b)} + ${c} + ${180 - (a + b) * x - c} = 180, so ${cx(a + b)} = ${(a + b) * x} and x = ${x}.` }),
    iso: v => ({ q: `An isosceles triangle has one angle of ${v}° between its two equal sides. Find one of its base angles.`, ans: (180 - v) / 2, why: `The base angles are equal: (180° − ${v}°) ÷ 2 = ${(180 - v) / 2}°.` }),
    exterior: (e, a) => ({ q: `In triangle ABC, side BC is extended to D. Angle ACD = ${e}° and angle BAC = ${a}°. Find angle ABC.`, ans: e - a, why: `An exterior angle equals the sum of the two opposite interior angles: ${e}° − ${a}° = ${e - a}°.` }),
    coInt: (a, b, c, d, x) => ({ q: `Two parallel lines are cut by a transversal. A pair of co-interior angles are (${cx(a)} ${b < 0 ? '−' : '+'} ${Math.abs(b)})° and (${cx(c)} ${d < 0 ? '−' : '+'} ${Math.abs(d)})°. Find x.`, ans: x, why: `Co-interior angles add up to 180°: ${cx(a + c)} + ${b + d} = 180, so x = ${x}.` })
  };
  TT.angleHard = [
    () => TT.angleHardQ.sides(TT.pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 30, 36])),
    () => TT.angleHardQ.interior(TT.pick([5, 6, 8, 9, 10, 12, 15, 18, 20])),
    () => { for (;;) { const a = TT.rint(2, 5), b = TT.rint(1, 4), c = TT.rint(1, 6) * 5, x = TT.rint(8, 25), last = 180 - (a + b) * x - c; if (last >= 15) return TT.angleHardQ.algebra(a, b, c, x); } },
    () => TT.angleHardQ.iso(TT.rint(10, 80) * 2),
    () => { const a = TT.rint(25, 80), b = TT.rint(25, 80); return TT.angleHardQ.exterior(a + b, a); },
    () => { for (;;) { const a = TT.rint(1, 4), c = TT.rint(1, 4), x = TT.rint(10, 40), b = TT.rint(1, 8) * 5, d = 180 - (a + c) * x - b; if (a * x + b > 10 && c * x + d > 10 && d !== 0) return TT.angleHardQ.coInt(a, b, c, d, x); } }
  ];
  // Printable worksheet: the same questions, already plain text; the answer key carries the reason.
  TT.qmakers.angles = {
    make(lv) {
      const q = TT.angleQ(lv), a = q.dir != null ? NAMES[q.dir] : q.ans + (/Find x\.|How many sides/.test(q.q) ? '' : '°');
      return { q: q.q, a: `${a} — ${q.why}` };
    }
  };
  TT.angleCheck = (q, raw) => {
    const v = String(raw).trim().toLowerCase().replace(/[\s°-]/g, '');
    const ok = q.dir != null ? v === DIRS[q.dir].toLowerCase() || v === NAMES[q.dir].replace('-', '') : v !== '' && +v === q.ans;
    return { ok, msg: ok ? `Correct! ${q.why}` : `Not yet. Hint: ${q.why}` };
  };
  const FRAC = { 45: '⅛ turn', 90: '¼ turn, a right angle', 135: '⅜ turn', 180: '½ turn', 225: '⅝ turn', 270: '¾ turn', 315: '⅞ turn' };

  TT.tools.angles = {
    name: 'Angle lab', subject: 'Maths', level: 'P4–Sec 2', blurb: 'Measure with a protractor, angle facts, parallel lines and compass turns.',
    mount(el) {
      const s = {
        mode: 'measure', aA: 25, aB: 110, pro: { x: 130, y: 320, r: 0 }, kind: 'triangle',
        line: [50, 125], point: [35, 150, 230, 300], triangle: [[80, 260], [330, 270], [210, 70]], quad: [[70, 260], [330, 285], [310, 90], [110, 60]],
        par: 62, pair: 'corresponding', pi: 0, face: 0, rot: 0, amt: 90, cw: true, last: null, q: null
      };
      const btns = (id, label, list) => `<div class="seg" id="${id}" role="group" aria-label="${label}">${list.map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('')}</div>`;
      el.innerHTML = `<style>
.an-svg{width:100%;display:block;touch-action:none;background:var(--soft);border:2px solid var(--line);border-radius:16px;color:var(--ink);font:700 14px Nunito,sans-serif}
.an-svg text{fill:currentColor;text-anchor:middle;dominant-baseline:central}
.an-svg .ln{stroke:currentColor;stroke-width:3;fill:none;stroke-linecap:round}.an-svg .thin{stroke:currentColor;stroke-width:1.5;opacity:.5;stroke-dasharray:5 5}
.an-svg .hd{fill:#ffcc29;stroke:#14161f;stroke-width:2;cursor:grab}.an-svg .tl{font-size:16px;font-weight:800}
.an-svg .s0{fill:currentColor;fill-opacity:.08}.an-svg .s1{fill:#2f54eb;fill-opacity:.35}.an-svg .s2{fill:#e4002b;fill-opacity:.3}.an-svg .s3{fill:#ffcc29;fill-opacity:.65}
.an-svg .hi{font-size:17px;font-weight:800}.an-svg .sm{font-size:12px;opacity:.75}
.an-pro .b{fill:#ffe48a;fill-opacity:.55;stroke:#14161f;stroke-width:1.5}.an-pro line{stroke:#14161f;stroke-width:1}.an-pro text{font-size:9px;fill:#14161f}
.an-pro .o{fill:#2f54eb}.an-pro .i{fill:#c4001f}
.an-svg .on{fill:var(--blue);font-size:20px}.an-svg .ar{fill:#e4002b;stroke:#14161f;stroke-width:2}
</style>
      <div class="split">
        <svg id="an-svg" class="an-svg" viewBox="0 0 400 340" role="img" aria-label="Angle diagram. Drag the yellow handles."></svg>
        <div class="panel">
          ${btns('an-mode', 'Mode', [['measure', 'Measure'], ['facts', 'Angle facts'], ['parallel', 'Parallel lines'], ['compass', 'Compass']])}
          <div class="big" id="an-big" aria-live="polite"></div>
          <div id="an-c-measure"><div class="row"><button id="an-snap">Put protractor on</button><button id="an-rand">Random angle</button></div></div>
          <div id="an-c-facts">${btns('an-kind', 'Angle fact', [['line', 'Straight line'], ['point', 'At a point'], ['triangle', 'Triangle'], ['quad', 'Quadrilateral']])}</div>
          <div id="an-c-parallel">${btns('an-pair', 'Angle pair', Object.entries(PNAME).map(([k, t]) => [k, t[0].toUpperCase() + t.slice(1)]))}<div class="row"><button id="an-next">Another pair</button></div></div>
          <div id="an-c-compass">
            <label>Facing</label>${btns('an-face', 'Facing', DIRS.map((d, i) => [i, d]))}
            <label>Turn</label>${btns('an-amt', 'Turn size', [45, 90, 135, 180, 225, 270, 315].map(a => [a, a + '°']))}
            <div class="row">${btns('an-dir', 'Turn direction', [['cw', 'Clockwise ↻'], ['acw', 'Anticlockwise ↺']])}<button class="pri" id="an-turn">Turn</button></div>
          </div>
          <p id="an-ex"></p>
          <ul class="facts" id="an-facts"></ul>
          <div class="card">
            <b>Challenge</b>
            <p id="an-q">Press New challenge.</p>
            <label for="an-a">Your answer</label><input id="an-a" autocomplete="off" inputmode="text">
            <div class="row"><button class="pri" id="an-new">New challenge</button>${TT.levelSel('an')}<button id="an-chk">Check</button></div>
            <p id="an-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), svg = $('an-svg');
      const text = (big, ex, facts = []) => { $('an-big').textContent = big; $('an-ex').textContent = ex; $('an-facts').innerHTML = facts.map(f => `<li>${f}</li>`).join(''); };
      const press = (id, k) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k)));

      // ---- Measure ----
      const O = [200, 185], L = 140;
      let proG = '<path class="b" d="M-115 0A115 115 0 0 1 115 0Z"/>';
      for (let i = 0; i <= 180; i++) {
        const c = Math.cos(i * R), n = -Math.sin(i * R), r1 = i % 10 ? i % 5 ? 110 : 105 : 98;
        proG += `<line x1="${f1(c * r1)}" y1="${f1(n * r1)}" x2="${f1(c * 115)}" y2="${f1(n * 115)}"/>`;
        if (i % 10 === 0) proG += `<text class="o" x="${f1(c * 89)}" y="${f1(n * 89)}">${i}</text><text class="i" x="${f1(c * 73)}" y="${f1(n * 73)}">${180 - i}</text>`;
      }
      proG += '<line x1="-115" x2="115"/><line y2="-14"/><circle r="3"/><circle cx="-125" cy="18" r="12" class="hd"/><text x="-125" y="18" style="font-size:14px">↻</text>';
      const knob = () => at([s.pro.x, s.pro.y], 126.3, s.pro.r + 188.2); // the ↻ at local (-125, 18), below the base line
      const measure = () => {
        const d = sweep(s.aA, s.aB), th = d > 180 ? 360 - d : d, lo = d > 180 ? s.aB : s.aA, a = at(O, L, s.aA), b = at(O, L, s.aB);
        let g = sector(O, 34, lo + th, lo + 360, 's0') + sector(O, 44, lo, lo + th, 's1') + lbl(O, 62, lo, lo + th, th + '°', 'hi');
        g += line(O, a) + line(O, b) + handle(a, 'A') + handle(b, 'B') + `<text x="${O[0] - 14}" y="${O[1] + 14}" class="tl">O</text>`;
        g += `<g class="an-pro" transform="translate(${s.pro.x} ${s.pro.y}) rotate(${-s.pro.r})">${proG}</g>`;
        const onV = s.pro.x === O[0] && s.pro.y === O[1];
        let tip = 'Drag the protractor by its body so its centre dot sits on the vertex O.';
        if (onV) {
          tip = 'Turn the protractor (drag the ↻ knob) until its base line lies along one arm, with 0 on that arm.';
          for (const [ax, X, ay, Y] of [[s.aA, 'A', s.aB, 'B'], [s.aB, 'B', s.aA, 'A']]) {
            const t = sweep(s.pro.r, ay);
            if (sweep(s.pro.r, ax) === 0) tip = t <= 180 ? `0 on the outer (blue) scale is on arm O${X}, so read the outer scale where arm O${Y} crosses it: ${t}°.` : `Arm O${Y} is behind the protractor. Turn it round so the protractor covers the angle.`;
            else if (sweep(s.pro.r + 180, ax) === 0) tip = t <= 180 ? `0 on the inner (red) scale is on arm O${X}, so read the inner scale where arm O${Y} crosses it: ${180 - t}°.` : `Arm O${Y} is behind the protractor. Turn it round so the protractor covers the angle.`;
            else continue;
            break;
          }
        }
        text(`∠AOB = ${th}°`, tip, [`Type: ${TYPE[TT.angleType(th)]}.`,
          `The reflex angle on the other side is 360° − ${th}° = ${360 - th}°.`, 'Always start from the 0 that sits on an arm, then count up on that same scale.']);
        return g;
      };

      // ---- Angle facts ----
      const LO = [200, 255], PO = [200, 170], LET = 'abcd';
      const poly = pts => {
        const n = pts.length, area = pts.reduce((a, p, i) => { const q = pts[(i + 1) % n]; return a + p[0] * q[1] - q[0] * p[1]; }, 0), ccw = area < 0;
        return pts.map((v, i) => { const dp = dirTo(v, pts[(i + n - 1) % n]), dn = dirTo(v, pts[(i + 1) % n]); return ccw ? [sweep(dn, dp), dn, dp] : [sweep(dp, dn), dp, dn]; });
      };
      const facts = () => {
        const k = s.kind, cls = ['s1', 's2', 's3', 's1'];
        let g = '', vals, rule;
        if (k === 'line' || k === 'point') {
          const c = k === 'line' ? LO : PO, rs = s[k], r = k === 'line' ? 175 : 135;
          const bounds = k === 'line' ? [0, ...rs, 180] : [...rs, rs[0] + 360];
          vals = bounds.slice(1).map((b, i) => sweep(bounds[i], b));
          vals.forEach((v, i) => g += sector(c, 40 + i % 2 * 8, bounds[i], bounds[i + 1], cls[i]) + lbl(c, 70, bounds[i], bounds[i + 1], `${LET[i]} = ${v}°`));
          if (k === 'line') g += line(at(c, 190, 180), at(c, 190, 0));
          rs.forEach((a, i) => g += line(c, at(c, r, a)) + handle(at(c, r, a)));
          rule = k === 'line' ? 'Angles on a straight line add up to 180°.' : 'Angles at a point add up to 360°, a full turn.';
        } else {
          const pts = s[k], a = poly(pts), raw = a.map(x => x[0]), tot = SUM[k], crossed = Math.abs(raw.reduce((p, q) => p + q, 0) - tot) > .5;
          vals = crossed ? raw.map(Math.round) : TT.roundToTotal(raw, tot);
          if (k === 'quad') g += line(pts[0], pts[2], 'thin');
          g += `<polygon points="${pts.join(' ')}" class="ln" style="fill:currentColor;fill-opacity:.04"/>`;
          a.forEach(([, a1, a2], i) => g += sector(pts[i], 28, a1, a2, cls[i]) + lbl(pts[i], 50, a1, a2, `${LET[i]} = ${vals[i]}°`));
          pts.forEach(p => g += handle(p));
          if (crossed) { text('Sides cross!', 'Two sides cross, so this is not a ' + (k === 'quad' ? 'quadrilateral' : 'triangle') + '. Drag a corner back.'); return g; }
          rule = k === 'triangle' ? 'Angles in a triangle add up to 180°. Tear off the corners and they fit on a straight line.' : 'Angles in a quadrilateral add up to 360°. The dashed diagonal cuts it into 2 triangles: 2 × 180° = 360°.';
        }
        text(`${vals.map((v, i) => LET[i]).join(' + ')} = ${SUM[k]}°`, rule, [`${vals.map(v => v + '°').join(' + ')} = ${vals.reduce((p, q) => p + q, 0)}°`,
          `If you know all but one, subtract: ${LET[vals.length - 1]} = ${SUM[k]}° − ${vals.slice(0, -1).map(v => v + '°').join(' − ')} = ${TT.missingAngle(k, vals.slice(0, -1))}°`,
          ...(k === 'triangle' || k === 'quad' ? ['Whole degrees, rounded so the total stays exact.'] : [])]);
        return g;
      };

      // ---- Parallel lines ----
      const C = [200, 165], Y1 = 110, Y2 = 220;
      const parallel = () => {
        const th = s.par, dx = 55 * Math.cos(th * R) / Math.sin(th * R), I = [[f1(200 + dx), Y1], [f1(200 - dx), Y2]];
        const reg = [[0, th], [th, 180], [180, 180 + th], [180 + th, 360]], val = r => r % 2 ? 180 - th : th;
        const pair = PAIRS[s.pair][s.pi % PAIRS[s.pair].length];
        let g = '';
        I.forEach((c, i) => reg.forEach(([a1, a2], r) => {
          const hi = pair.findIndex(([pi, pr]) => pi === i && pr === r);
          g += sector(c, hi < 0 ? 26 : 32, a1, a2, hi < 0 ? 's0' : hi ? 's3' : 's1') + lbl(c, 44, a1, a2, val(r) + '°', hi < 0 ? 'sm' : 'hi');
        }));
        g += line([10, Y1], [390, Y1]) + line([10, Y2], [390, Y2]) + `<path d="M50 ${Y1 - 6}l8 6-8 6M50 ${Y2 - 6}l8 6-8 6" class="ln"/>`;
        g += line(at(C, 200, th), at(C, 200, th + 180)) + handle(at(C, 150, th));
        const [v1, v2] = pair.map(([, r]) => val(r)), say = {
          corresponding: `Corresponding angles are equal: ${v1}° = ${v2}°. They sit in the same position at each crossing (an F shape).`,
          alternate: `Alternate angles are equal: ${v1}° = ${v2}°. They are between the parallel lines, on opposite sides of the transversal (a Z shape).`,
          coInterior: `Co-interior angles add up to 180°: ${v1}° + ${v2}° = 180°. They are between the parallel lines, on the same side (a C or U shape).`,
          vertOpp: `Vertically opposite angles are equal: ${v1}° = ${v2}°. They face each other where two lines cross (an X shape). This works for any two crossing lines.`
        };
        text(`${PNAME[s.pair][0].toUpperCase() + PNAME[s.pair].slice(1)} angles`, say[s.pair], [`Drag the yellow handle to tilt the transversal. Every angle here is ${th}° or 180° − ${th}° = ${180 - th}°.`, 'The arrows on the lines mean they are parallel.']);
        return g;
      };

      // ---- Compass ----
      const K = [200, 170];
      const compassText = () => {
        $('an-big').textContent = `Facing ${DIRS[s.face]} (${NAMES[s.face]})`;
        svg.querySelectorAll('[data-d]').forEach(t => t.classList.toggle('on', +t.dataset.d === s.face));
        const l = s.last, f = [`Each of the 8 points is 45° from the next. A full turn is 360°.`];
        if (l) f.unshift(`From ${DIRS[l.from]} to ${DIRS[l.to]}: ${TT.compassTurn(DIRS[l.from], DIRS[l.to], 'cw')}° clockwise, or ${TT.compassTurn(DIRS[l.from], DIRS[l.to], 'acw')}° anticlockwise. The two add up to 360°.`);
        $('an-ex').textContent = l ? `You faced ${NAMES[l.from]} and turned ${l.amt}° ${l.cw ? 'clockwise' : 'anticlockwise'}. That is ${l.amt / 45} × 45° (${FRAC[l.amt]}). Now you face ${NAMES[l.to]}.` : 'Pick a turn and press Turn. Clockwise goes the way clock hands move.';
        $('an-facts').innerHTML = f.map(x => `<li>${x}</li>`).join('');
      };
      const compass = () => {
        let g = `<circle cx="${K[0]}" cy="${K[1]}" r="125" class="ln" style="fill:currentColor;fill-opacity:.04"/>`;
        DIRS.forEach((d, i) => { const a = 90 - i * 45, p = at(K, 148, a); g += line(K, at(K, 125, a), i % 2 ? 'thin' : 'ln') + `<text x="${p[0]}" y="${p[1]}" class="tl" data-d="${i}">${d}</text>`; });
        g += `<g id="an-arrow" style="transform:translate(${K[0]}px,${K[1]}px) rotate(${s.rot}deg);transition:transform .6s"><path d="M0 -105L16 -70H6V25H-6V-70H-16Z" class="ar"/></g><circle cx="${K[0]}" cy="${K[1]}" r="6" class="hd"/>`;
        return g;
      };

      const MODES = { measure, facts, parallel, compass };
      const draw = () => {
        ['measure', 'facts', 'parallel', 'compass'].forEach(m => $('an-c-' + m).hidden = m !== s.mode);
        press('an-mode', s.mode); press('an-kind', s.kind); press('an-pair', s.pair); press('an-face', s.face); press('an-amt', s.amt); press('an-dir', s.cw ? 'cw' : 'acw');
        svg.innerHTML = MODES[s.mode]();
        if (s.mode === 'compass') compassText();
      };

      // ---- Dragging ----
      const loc = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
      const near = (p, q, r = 22) => Math.hypot(p[0] - q[0], p[1] - q[1]) < r;
      const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
      let drag = null;
      svg.addEventListener('pointerdown', e => {
        const p = loc(e), m = s.mode; drag = null;
        if (m === 'measure') {
          const c = [s.pro.x, s.pro.y];
          if (near(p, at(O, L, s.aA))) drag = 'aA'; else if (near(p, at(O, L, s.aB))) drag = 'aB'; else if (near(p, knob())) drag = 'k';
          else if (near(p, c, 118) && sweep(s.pro.r, dirTo(c, p)) <= 180) drag = { dx: p[0] - c[0], dy: p[1] - c[1] };
        } else if (m === 'facts') {
          const k = s.kind;
          if (k === 'line' || k === 'point') s[k].forEach((a, i) => { if (near(p, at(k === 'line' ? LO : PO, k === 'line' ? 175 : 135, a))) drag = i; });
          else s[k].forEach((v, i) => { if (near(p, v)) drag = i; });
        } else if (m === 'parallel' && near(p, at(C, 150, s.par), 30)) drag = 'par';
        if (drag !== null) { svg.setPointerCapture(e.pointerId); e.preventDefault(); }
      });
      svg.addEventListener('pointermove', e => {
        if (drag === null) return;
        const p = loc(e), m = s.mode;
        if (drag === 'aA' || drag === 'aB') s[drag] = Math.round(dirTo(O, p)) % 360;
        else if (drag === 'k') {
          let r = Math.round(dirTo([s.pro.x, s.pro.y], p) - 188.2 + 720) % 360;
          for (const c of [s.aA, s.aB, s.aA + 180, s.aB + 180]) { const d = sweep(r, c); if (d <= 4 || d >= 356) r = c % 360; }
          s.pro.r = r;
        } else if (typeof drag === 'object') {
          s.pro.x = Math.round(clamp(p[0] - drag.dx, 0, 400)); s.pro.y = Math.round(clamp(p[1] - drag.dy, 0, 340));
          if (near([s.pro.x, s.pro.y], O, 14)) [s.pro.x, s.pro.y] = O;
        } else if (drag === 'par') { let a = Math.round(dirTo(C, p)); if (a > 180) a -= 180; s.par = clamp(a, 15, 165); }
        else if (m === 'facts') {
          const k = s.kind, arr = s[k], i = drag;
          if (k === 'line') { let a = Math.round(dirTo(LO, p)); if (a > 270) a -= 360; arr[i] = clamp(a, i ? arr[0] + 5 : 5, i ? 175 : arr[1] - 5); }
          else if (k === 'point') { const pv = arr[(i + 3) % 4], nx = arr[(i + 1) % 4], span = sweep(pv, nx); arr[i] = (pv + clamp(sweep(pv, Math.round(dirTo(PO, p))), 5, span - 5)) % 360; }
          else arr[i] = [Math.round(clamp(p[0], 15, 385)), Math.round(clamp(p[1], 15, 325))];
        }
        draw();
      });
      svg.addEventListener('pointerup', () => drag = null);
      svg.addEventListener('pointercancel', () => drag = null);

      // ---- Controls ----
      const seg = (id, fn) => $(id).onclick = e => { const b = e.target.closest('button'); if (b) { fn(b.dataset.k); draw(); } };
      seg('an-mode', k => s.mode = k);
      seg('an-kind', k => s.kind = k);
      seg('an-pair', k => { s.pair = k; s.pi = 0; });
      seg('an-amt', k => s.amt = +k);
      seg('an-dir', k => s.cw = k === 'cw');
      $('an-face').onclick = e => {
        const b = e.target.closest('button'); if (!b) return;
        const f = +b.dataset.k, d = ((f * 45 - s.rot) % 360 + 540) % 360 - 180;
        s.face = f; s.rot += d; s.last = null; press('an-face', f);
        $('an-arrow').style.transform = `translate(${K[0]}px,${K[1]}px) rotate(${s.rot}deg)`; compassText();
      };
      $('an-turn').onclick = () => {
        const from = s.face; s.face = (from + (s.cw ? 1 : -1) * s.amt / 45 + 8) % 8; s.rot += s.cw ? s.amt : -s.amt;
        s.last = { from, to: s.face, amt: s.amt, cw: s.cw }; press('an-face', s.face);
        $('an-arrow').style.transform = `translate(${K[0]}px,${K[1]}px) rotate(${s.rot}deg)`; compassText();
      };
      $('an-next').onclick = () => { s.pi++; draw(); };
      $('an-snap').onclick = () => { s.pro = { x: O[0], y: O[1], r: s.aA }; draw(); };
      $('an-rand').onclick = () => { s.aA = TT.rint(0, 35) * 10 % 360; s.aB = (s.aA + TT.rint(10, 350)) % 360; s.pro = { x: 130, y: 320, r: 0 }; draw(); };

      // ---- Challenge ----
      $('an-new').onclick = () => {
        s.q = TT.angleQ(TT.level('an'));
        $('an-q').textContent = s.q.q; $('an-a').value = ''; $('an-r').textContent = '';
      };
      $('an-chk').onclick = () => {
        const q = s.q; if (!q) return;
        const res = TT.angleCheck(q, $('an-a').value);
        $('an-r').textContent = res.msg; $('an-r').className = res.ok ? 'ok' : 'bad';
      };
      draw();
    }
  };
})(globalThis.TT = globalThis.TT || {});
