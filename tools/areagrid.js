(TT => {
  const key = (r, c) => r + ',' + c, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  // cells: array of 'r,c' strings, one per unit square.
  TT.gridArea = cells => new Set(cells).size;
  // An edge of a square is on the boundary when the square on its other side is empty (so holes count too).
  TT.gridPerimeter = cells => {
    const s = new Set(cells); let p = 0;
    for (const k of s) { const [r, c] = k.split(',').map(Number); for (const [a, b] of D4) if (!s.has(key(r + a, c + b))) p++; }
    return p;
  };
  TT.areaOf = (shape, d) => {
    const f = { rectangle: () => d.l * d.w, square: () => d.s * d.s, triangle: () => d.b * d.h / 2, parallelogram: () => d.b * d.h, trapezium: () => (d.a + d.b) * d.h / 2, circle: () => Math.PI * d.r * d.r }[shape];
    if (!f) throw new Error('unknown shape: ' + shape);
    return f();
  };
  TT.circumference = r => 2 * Math.PI * r;
  // ---- Challenge maker (pure): lv 1 Easy, 2 Medium (today's), 3 Hard. {q, ch: {ans, hint} | {build: [area, perimeter]}}.
  const f4 = (x, d = 2) => +x.toFixed(d);
  TT.agQ = (lv = 2) => {
    const R = TT.rint;
    if (lv === 3) { const i = R(0, TT.agHard.length - 1), h = TT.agHard[i](); return { q: h.q, ch: { ans: h.ans, hint: h.hint, why: h.why }, kind: i }; }
    const t = lv === 1 ? TT.pick(['build', 'tri', 'para', 'rect']) : TT.pick(['build', 'tri', 'para', 'trap', 'circ', 'rect']);
    let q, ans, hint;
    if (t === 'build') { const l = lv === 1 ? R(2, 4) : R(2, 6), w = lv === 1 ? R(1, 3) : R(2, 5); return { q: `On the Grid, colour a shape with area ${l * w} cm² and perimeter ${2 * (l + w)} cm. Then press Check.`, ch: { build: [l * w, 2 * (l + w)] } }; }
    if (lv === 1) {
      if (t === 'tri') { const b = R(1, 5) * 2, h = R(2, 6); ans = b * h / 2; q = `A triangle has base ${b} cm and height ${h} cm. Find its area in cm².`; hint = '½ × base × height'; }
      if (t === 'para') { const b = R(2, 6), h = R(2, 5); ans = b * h; q = `A parallelogram has base ${b} cm and height ${h} cm. Find its area in cm².`; hint = 'base × height'; }
      if (t === 'rect') { const l = R(2, 9), w = R(1, 5); ans = 2 * (l + w); q = `A rectangle is ${l} cm long and ${w} cm wide. Find its perimeter in cm.`; hint = '2 × (length + width)'; }
      return { q, ch: { ans, hint } };
    }
    if (t === 'tri') { const b = R(3, 12), h = R(2, 10); ans = b * h / 2; q = `A triangle has base ${b} cm and height ${h} cm. Find its area in cm².`; hint = '½ × base × height'; }
    if (t === 'para') { const b = R(3, 12), h = R(2, 9); ans = b * h; q = `A parallelogram has base ${b} cm and height ${h} cm. Find its area in cm².`; hint = 'base × height'; }
    if (t === 'trap') { const a = R(2, 8), b = a + R(1, 6), h = R(2, 9); ans = (a + b) * h / 2; q = `A trapezium has parallel sides ${a} cm and ${b} cm, and height ${h} cm. Find its area in cm².`; hint = '½ × (a + b) × h'; }
    if (t === 'rect') { const l = R(3, 15), w = R(2, 9); ans = 2 * (l + w); q = `A rectangle is ${l} cm long and ${w} cm wide. Find its perimeter in cm.`; hint = '2 × (length + width)'; }
    if (t === 'circ') {
      const seven = Math.random() < .5, r = seven ? TT.pick([7, 14, 21]) : R(1, 10), area = Math.random() < .5, pi = seven ? 22 / 7 : 3.14;
      ans = f4(area ? pi * r * r : 2 * pi * r, 4); q = `Take π = ${seven ? '22/7' : '3.14'}. Find the ${area ? 'area (cm²)' : 'circumference (cm)'} of a circle with radius ${r} cm.`; hint = area ? 'π × r × r' : '2 × π × r';
    }
    return { q, ch: { ans, hint } };
  };
  // Hard kinds (P6–Sec 2) from explicit numbers.
  TT.agHardQ = {
    triH: (b, h) => ({ q: `A triangle has area ${b * h / 2} cm² and base ${b} cm. Find its height in cm.`, ans: h, hint: 'height = 2 × area ÷ base', why: `2 × ${b * h / 2} ÷ ${b} = ${h}` }),
    trapH: (a, b, h) => ({ q: `A trapezium has area ${(a + b) * h / 2} cm² and parallel sides ${a} cm and ${b} cm. Find its height in cm.`, ans: h, hint: 'height = 2 × area ÷ (a + b)', why: `2 × ${(a + b) * h / 2} ÷ ${a + b} = ${h}` }),
    radius: r => ({ q: `Take π = 22/7. A circle has circumference ${44 * r / 7} cm. Find its radius in cm.`, ans: r, hint: 'r = circumference ÷ (2 × π)', why: `${44 * r / 7} ÷ (2 × 22/7) = ${r}` }),
    semi: d => ({ q: `Take π = 22/7. Find the perimeter of a semicircle with diameter ${d} cm (curved edge plus the straight edge), in cm.`, ans: 11 * d / 7 + d, hint: '½ × π × d + d', why: `½ × 22/7 × ${d} = ${11 * d / 7}, plus ${d} = ${11 * d / 7 + d}` }),
    rectP: (P, l) => ({ q: `A rectangle has perimeter ${P} cm and length ${l} cm. Find its area in cm².`, ans: l * (P / 2 - l), hint: 'width = perimeter ÷ 2 − length', why: `width = ${P / 2} − ${l} = ${P / 2 - l}, area = ${l} × ${P / 2 - l} = ${l * (P / 2 - l)}` }),
    ring: (R, r) => ({ q: `Take π = 3.14. A path ${R - r} m wide runs around a circular pond of radius ${r} m. Find the area of the path in m².`, ans: f4(3.14 * (R * R - r * r), 4), hint: 'big circle − small circle', why: `3.14 × (${R}² − ${r}²) = 3.14 × ${R * R - r * r} = ${f4(3.14 * (R * R - r * r), 4)}` })
  };
  TT.agHard = [
    () => TT.agHardQ.triH(TT.rint(2, 9) * 2, TT.rint(3, 15)),
    () => { const a = TT.rint(2, 9), b = a + TT.rint(2, 8); return TT.agHardQ.trapH(a, b, (a + b) % 2 ? TT.rint(1, 6) * 2 : TT.rint(2, 12)); },
    () => TT.agHardQ.radius(TT.pick([7, 14, 21, 28, 35])),
    () => TT.agHardQ.semi(TT.pick([7, 14, 21, 28, 42])),
    () => { const l = TT.rint(4, 15), w = TT.rint(2, l - 1); return TT.agHardQ.rectP(2 * (l + w), l); },
    () => { const r = TT.rint(2, 10); return TT.agHardQ.ring(r + TT.rint(1, 3), r); }
  ];
  // Printable worksheet: the same questions; "colour a shape on the Grid" becomes "find the rectangle's sides".
  TT.qmakers.areagrid = {
    make(lv) {
      const g = TT.agQ(lv), c = g.ch;
      if (c.build) {
        const [A, P] = c.build, s = P / 2, l = (s + Math.sqrt(s * s - 4 * A)) / 2;
        return { q: `A rectangle has area ${A} cm² and perimeter ${P} cm. Find its length and width.`, a: `${l} cm by ${s - l} cm` };
      }
      const u = g.q.slice(g.q.lastIndexOf('Find')).match(/c?m²|c?m\b/)[0];
      return { q: g.q, a: `${c.ans} ${u}` + (c.why ? ` — ${c.why}` : '') };
    }
  };
  // {ok, msg}: raw = typed answer, cells = shaded grid cells for build questions.
  TT.agCheck = (ch, raw, cells = []) => {
    if (ch.build) { const N = TT.gridArea(cells), p = TT.gridPerimeter(cells), ok = N === ch.build[0] && p === ch.build[1]; return { ok, msg: ok ? 'Correct, well done!' : `Not yet: your shape has area ${N} cm² and perimeter ${p} cm.` }; }
    const x = parseFloat(String(raw).replace(',', '.')), ok = Math.abs(x - ch.ans) < 0.006;
    return { ok, msg: ok ? 'Correct, well done!' + (ch.why ? ` ${ch.why}.` : '') : isNaN(x) ? 'Type a number first.' : `Not yet. Use ${ch.hint}.` };
  };

  TT.tools.areagrid = {
    name: 'Area & perimeter', subject: 'Maths', level: 'P3–Sec 2',
    blurb: 'Colour squares, drag triangles and trapeziums, try circles and composite figures: area and perimeter worked out live.',
    mount(el) {
      const S = 40, W = 640, H = 360, NC = 16, NR = 9, BY = 8;
      const f = (x, d = 2) => +x.toFixed(d), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
      const MODES = { grid: 'Grid', tri: 'Triangle', para: 'Parallelogram', trap: 'Trapezium', circle: 'Circle', comp: 'Composite' };
      let mode = 'grid', drag = null, why = true, piM = '3.14', part = 'whole', rad = 5, comp = 0, ch = null;
      const cells = new Set();
      const fillRect = (r1, c1, r2, c2, on = true) => { for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) on ? cells.add(key(r, c)) : cells.delete(key(r, c)); };
      const PRE = { 'Rectangle 5 × 3': [[2, 3, 4, 7]], 'L-shape': [[1, 2, 6, 3], [5, 4, 6, 7]], 'T-shape': [[1, 2, 2, 8], [3, 4, 7, 6]], 'U-shape': [[1, 2, 6, 3], [5, 4, 6, 6], [1, 7, 6, 8]], 'Staircase': [[5, 2, 6, 9], [3, 4, 4, 9], [1, 6, 2, 9]] };
      PRE['L-shape'].forEach(r => fillRect(...r));
      const P = { tri: { ax: 2, bx: 8, tx: 5, ty: 3 }, para: { ax: 1, bx: 7, tx: 3, ty: 3 }, trap: { ax: 1, bx: 8, tx: 3, tx2: 6, ty: 3 } };

      el.innerHTML = `<style>
.ag-svg{width:100%;display:block;background:var(--soft);border:2px solid var(--line);border-radius:16px;touch-action:none;color:var(--ink);user-select:none;-webkit-user-select:none}
.ag-svg .ag-gl{stroke:var(--line);stroke-width:1}
.ag-svg .ag-fill{fill:rgba(47,84,235,.35);stroke:var(--blue);stroke-width:1}
.ag-svg .ag-edge{stroke:var(--red);stroke-width:4;stroke-linecap:round}
.ag-svg .ag-prev{fill:rgba(255,204,41,.35);stroke:var(--ink);stroke-dasharray:6 4;stroke-width:2}
.ag-svg .ag-shape{fill:rgba(47,84,235,.3);stroke:var(--ink);stroke-width:3;stroke-linejoin:round}
.ag-svg .ag-ghost{fill:rgba(255,204,41,.25);stroke:var(--ink);stroke-width:1.5;stroke-dasharray:6 5}
.ag-svg .ag-h,.ag-svg .ag-rad{stroke:var(--red);stroke-width:3;stroke-dasharray:8 6}.ag-svg .ag-rad{stroke-dasharray:none}
.ag-svg .ag-ext{stroke:var(--ink);stroke-width:2;stroke-dasharray:2 5}
.ag-svg .ag-ra{fill:none;stroke:var(--red);stroke-width:2}
.ag-svg .ag-hd{fill:var(--sun);stroke:#14161f;stroke-width:3;cursor:grab}
.ag-svg .ag-dot{fill:var(--ink)}
.ag-svg .ag-pa{fill:rgba(47,84,235,.35)}.ag-svg .ag-pb{fill:rgba(255,204,41,.6)}
.ag-svg .ag-hole{fill:var(--soft);stroke:var(--ink);stroke-width:3}
.ag-svg .ag-out{fill:none;stroke:var(--ink);stroke-width:3;stroke-linejoin:round}
.ag-svg .lbl{font-size:15px}
</style>
      <div class="split">
        <div><svg id="ag-svg" class="ag-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Square grid for drawing shapes. Each square is 1 centimetre."></svg><p class="note">Each small square is 1 cm × 1 cm.</p></div>
        <div class="panel">
          <div class="seg" role="group" aria-label="Shape">${Object.entries(MODES).map(([k, v]) => `<button data-m="${k}">${v}</button>`).join('')}</div>
          <div id="ag-opts"></div>
          <div class="big" id="ag-big" aria-live="polite"></div>
          <ol class="steps" id="ag-steps"></ol>
          <p class="note" id="ag-why"></p>
          <div class="card"><b>Challenge</b><p id="ag-q">Press New challenge.</p>
            <div id="ag-in"><label for="ag-a">Your answer</label><input id="ag-a" inputmode="decimal" autocomplete="off"></div>
            <div class="row"><button class="pri" id="ag-new">New challenge</button>${TT.levelSel('ag')}<button id="ag-chk">Check</button></div>
            <p id="ag-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), svg = $('ag-svg');

      const grid = (s = S) => { let o = ''; for (let x = 0; x <= W; x += s) o += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" class="ag-gl"/>`; for (let y = 0; y <= H; y += s) o += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" class="ag-gl"/>`; return o; };
      const ln = (a, b, c, d, cls) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="${cls}"/>`;
      const lab = (x, y, t) => `<text x="${x}" y="${y}" class="lbl" dominant-baseline="central">${t}</text>`;
      const L = (x, y, t) => lab(x * S, y * S, t);
      const poly = (pts, cls) => `<polygon points="${pts.map(p => p[0] * S + ',' + p[1] * S).join(' ')}" class="${cls}"/>`;
      const rc = (x1, y1, x2, y2, cls) => `<rect x="${x1 * S}" y="${y1 * S}" width="${(x2 - x1) * S}" height="${(y2 - y1) * S}" class="${cls}"/>`;
      const out = (big, steps, w) => {
        $('ag-big').innerHTML = big;
        $('ag-steps').innerHTML = steps.map(([t, c]) => `<li>${t}${c ? `<code>${c}</code>` : ''}</li>`).join('');
        $('ag-why').textContent = w;
      };

      // ---- Grid: colour unit squares ----
      const dGrid = () => {
        let o = grid();
        const sq = k => k.split(',').map(Number);
        for (const k of cells) { const [r, c] = sq(k); o += `<rect x="${c * S}" y="${r * S}" width="${S}" height="${S}" class="ag-fill"/>`; }
        for (const k of cells) {
          const [r, c] = sq(k), x = c * S, y = r * S;
          if (!cells.has(key(r - 1, c))) o += ln(x, y, x + S, y, 'ag-edge');
          if (!cells.has(key(r + 1, c))) o += ln(x, y + S, x + S, y + S, 'ag-edge');
          if (!cells.has(key(r, c - 1))) o += ln(x, y, x, y + S, 'ag-edge');
          if (!cells.has(key(r, c + 1))) o += ln(x + S, y, x + S, y + S, 'ag-edge');
        }
        if (drag && drag.r2 != null) o += `<rect x="${Math.min(drag.c, drag.c2) * S}" y="${Math.min(drag.r, drag.r2) * S}" width="${(Math.abs(drag.c2 - drag.c) + 1) * S}" height="${(Math.abs(drag.r2 - drag.r) + 1) * S}" class="ag-prev"/>`;
        svg.innerHTML = o;
        const a = [...cells], N = TT.gridArea(a), p = TT.gridPerimeter(a), X = (4 * N - p) / 2;
        if (!N) return out('Area 0 cm²', [], 'Tap squares to colour them, or drag to colour a whole rectangle. Tap a coloured square to rub it out.');
        const rs = a.map(k => sq(k)[0]), cs = a.map(k => sq(k)[1]), h = Math.max(...rs) - Math.min(...rs) + 1, w = Math.max(...cs) - Math.min(...cs) + 1;
        const st = [
          ['Area: count the squares inside. Each square is 1 cm × 1 cm = 1 cm².', `Area = ${N} cm²`],
          ['Perimeter: count the red edges all the way round. Each edge is 1 cm long.', `Perimeter = ${p} cm`],
          [`Check: every square has 4 edges, and ${X} edges are shared inside the shape (each one hides 2 edges).`, `4 × ${N} − 2 × ${X} = ${p} cm`]];
        if (h * w === N) st.push([`It is a ${w} cm by ${h} cm rectangle, so you can multiply instead of counting.`, `Area = ${w} × ${h} = ${N} cm², Perimeter = 2 × (${w} + ${h}) = ${p} cm`]);
        out(`Area ${N} cm² · Perimeter ${p} cm`, st, 'Area is the space inside (square units, cm²). Perimeter is the distance around (length units, cm). Shapes with the same area can have different perimeters: try making 12 squares into a long thin strip.');
      };

      // ---- Triangle, parallelogram, trapezium with draggable corners ----
      const okP = (m, q) => {
        if ([q.ax, q.bx, q.tx, q.tx2 ?? 0].some(x => x < 0 || x > NC) || q.ty < 1 || q.ty >= BY) return false;
        if (m === 'tri') return q.ax !== q.bx;
        if (m === 'para') return q.ax < q.bx && q.tx + q.bx - q.ax <= NC;
        return q.ax < q.bx && q.tx < q.tx2 && q.bx + q.tx2 - Math.min(q.ax, q.tx) <= NC;
      };
      const handles = () => { const q = P[mode]; return [['ax', q.ax, BY], ['bx', q.bx, BY], ['t', q.tx, q.ty], ...(mode === 'trap' ? [['tx2', q.tx2, q.ty]] : [])]; };
      const dPoly = () => {
        const q = P[mode], h = BY - q.ty, B = Math.abs(q.bx - q.ax), top = [q.tx, q.ty];
        let o = grid(), pts, ghost;
        if (mode === 'tri') { pts = [[q.ax, BY], [q.bx, BY], top]; ghost = [[q.ax, BY], [q.bx, BY], [q.bx + q.tx - q.ax, q.ty], top]; }
        else if (mode === 'para') { pts = [[q.ax, BY], [q.bx, BY], [q.tx + q.bx - q.ax, q.ty], top]; ghost = [[q.ax, q.ty], [q.bx, q.ty], [q.bx, BY], [q.ax, BY]]; }
        else { pts = [[q.ax, BY], [q.bx, BY], [q.tx2, q.ty], top]; ghost = [[q.bx + q.tx2 - q.ax, q.ty], [q.tx2, q.ty], [q.bx, BY], [q.bx + q.tx2 - q.tx, BY]]; }
        const lo = Math.min(q.ax, q.bx), hi = Math.max(q.ax, q.bx), fx = q.tx * S, by = BY * S, outside = q.tx < lo || q.tx > hi;
        if (why) o += poly(ghost, 'ag-ghost');
        if (outside) o += ln(fx, by, (q.tx < lo ? lo : hi) * S, by, 'ag-ext');
        const dir = q.tx < hi ? 1 : -1;
        o += poly(pts, 'ag-shape') + ln(fx, q.ty * S, fx, by, 'ag-h') + `<path d="M${fx} ${by - 12}h${12 * dir}v12" class="ag-ra"/>`;
        o += lab((q.ax + q.bx) / 2 * S, by + 18, (mode === 'trap' ? 'b = ' : 'base ') + B + ' cm') + lab(fx + (q.tx > NC - 2 ? -44 : 44), (q.ty + BY) / 2 * S, `h = ${h} cm`);
        if (mode === 'trap') o += lab((q.tx + q.tx2) / 2 * S, q.ty * S - 16, `a = ${q.tx2 - q.tx} cm`);
        o += handles().map(x => `<circle cx="${x[1] * S}" cy="${x[2] * S}" r="12" class="ag-hd"/>`).join('');
        svg.innerHTML = o;
        if (mode === 'tri') {
          const A = TT.areaOf('triangle', { b: B, h });
          out(`Area = ${f(A)} cm²`, [['Base and height must meet at a right angle. The red dashed line is the height.', `base = ${B} cm, height = ${h} cm`], ['Area of triangle = ½ × base × height', `½ × ${B} × ${h} = ${f(A)} cm²`]],
            'Two copies of the triangle fit together into the dashed parallelogram, whose area is base × height, so the triangle is half of it.' + (outside ? ' Here the height falls outside the triangle, so the base is extended (dotted line).' : '') + ' Drag the top corner sideways: the area stays the same because the base and height do not change.');
        } else if (mode === 'para') {
          const A = TT.areaOf('parallelogram', { b: B, h });
          out(`Area = ${A} cm²`, [['Use the height at right angles to the base, not the slanted side.', `base = ${B} cm, height = ${h} cm`], ['Area of parallelogram = base × height', `${B} × ${h} = ${A} cm²`]],
            'Cut the triangle off one end and slide it to the other end: the parallelogram becomes the dashed rectangle, base × height. Slide the top: the area does not change.');
        } else {
          const a = q.tx2 - q.tx, A = TT.areaOf('trapezium', { a, b: B, h });
          out(`Area = ${f(A)} cm²`, [['The two parallel sides are a and b; h is the distance between them.', `a = ${a} cm, b = ${B} cm, h = ${h} cm`], ['Area of trapezium = ½ × (a + b) × h', `½ × (${a} + ${B}) × ${h} = ${f(A)} cm²`]],
            'A second copy turned upside down (dashed) fits beside it to make a parallelogram with base a + b and height h. One trapezium is half of that.' + (a === B ? ' Here a = b, so the shape is actually a parallelogram.' : ''));
        }
      };

      // ---- Circle ----
      // k × π + m, written with the chosen value of π (22/7 kept as an exact fraction).
      const val = (k, m = 0) => {
        if (piM === 'π') return `${k === 1 ? '' : f(k)}π${m ? ' + ' + m : ''} ≈ ${f(k * Math.PI + m)}`;
        if (piM === '3.14') return String(f(k * 3.14 + m, 4));
        let n = Math.round((22 * k + 7 * m) * 4), d = 28; const g = gcd(n, d); n /= g; d /= g;
        return d === 1 ? String(n) : `${n}/${d}` + (n > d ? ` = ${Math.floor(n / d)} ${n % d}/${d}` : '') + ` ≈ ${f(n / d)}`;
      };
      const num = (k, m = 0) => piM === 'π' ? '≈ ' + f(k * Math.PI + m) : piM === '3.14' ? f(k * 3.14 + m, 4) : (Number.isInteger((22 * k + 7 * m) / 7) ? '' : '≈ ') + f((22 * k + 7 * m) / 7);
      const dCircle = () => {
        const R = rad * 20, cx = 320, cy = 180; let o = grid(20);
        if (part === 'whole') o += `<circle cx="${cx}" cy="${cy}" r="${R}" class="ag-shape"/>` + ln(cx - R, cy, cx, cy, 'ag-ext');
        else if (part === 'half') o += `<path d="M${cx - R} ${cy}A${R} ${R} 0 0 1 ${cx + R} ${cy}Z" class="ag-shape"/>`;
        else o += `<path d="M${cx} ${cy}L${cx + R} ${cy}A${R} ${R} 0 0 0 ${cx} ${cy - R}Z" class="ag-shape"/>`;
        o += ln(cx, cy, cx + R, cy, 'ag-rad') + `<circle cx="${cx}" cy="${cy}" r="4" class="ag-dot"/>` + lab(cx + R / 2, cy + 16, `r = ${rad} cm`);
        svg.innerHTML = o;
        const k = { whole: 1, half: 1 / 2, quarter: 1 / 4 }[part], fr = { whole: '', half: '½ × ', quarter: '¼ × ' }[part], r2 = rad * rad, st = [];
        if (part === 'whole') st.push(['Diameter = 2 × radius', `d = 2 × ${rad} = ${2 * rad} cm`], ['Circumference = 2 × π × r (or π × d)', `C = 2 × ${piM} × ${rad} = ${val(2 * rad)} cm`]);
        else st.push([`Curved edge = ${fr}2 × π × r`, `${fr}2 × ${piM} × ${rad} = ${val(2 * rad * k)} cm`], [`Perimeter = curved edge + ${part === 'half' ? 'the diameter' : '2 radii'} (${2 * rad} cm)`, `P = ${val(2 * rad * k, 2 * rad)} cm`]);
        st.push([`Area = ${fr}π × r × r`, `${fr}${piM} × ${rad} × ${rad} = ${val(r2 * k)} cm²`]);
        out(`Area ${num(r2 * k)} cm² · ${part === 'whole' ? 'Circumference' : 'Perimeter'} ${num(2 * rad * k, part === 'whole' ? 0 : 2 * rad)} cm`, st,
          'π is how many times the diameter fits around the circle: a little more than 3 (3.14 or 22/7). Cut a circle into thin slices and line them up: they make nearly a rectangle πr long and r tall, so the area is πr × r = πr². Count the 1 cm squares to check! Use 22/7 when the radius is a multiple of 7.');
      };

      // ---- Composite figures (π = 3.14) ----
      const A = TT.areaOf, p4 = x => f(x, 4);
      const COMP = [
        { name: 'L-shape', make() {
          const a = A('rectangle', { l: 4, w: 7 }), b = A('rectangle', { l: 4, w: 3 }), p = 4 + 4 + 4 + 3 + 8 + 7;
          return { svg: rc(1, 1, 5, 8, 'ag-pa') + rc(5, 5, 9, 8, 'ag-pb') + poly([[1, 1], [5, 1], [5, 5], [9, 5], [9, 8], [1, 8]], 'ag-out') + L(3, 4.5, 'A') + L(7, 6.5, 'B') + L(3, .6, '4 cm') + L(.45, 4.5, '7 cm') + L(5, 8.45, '8 cm') + L(9.6, 6.5, '3 cm') + L(5.6, 3, '4 cm') + L(7, 4.6, '4 cm'),
            big: `Area ${a + b} cm² · Perimeter ${p} cm`,
            st: [['Split the shape into two rectangles, A and B.', `A = 4 × 7 = ${a} cm², B = 4 × 3 = ${b} cm²`], ['Add the parts.', `Area = ${a} + ${b} = ${a + b} cm²`], ['Perimeter: start at a corner and add every outside side.', `4 + 4 + 4 + 3 + 8 + 7 = ${p} cm`]],
            why: 'Missing sides come from the others: bottom = 4 + 4 = 8 cm, left = 4 + 3 = 7 cm. The line between A and B is inside the shape, so it is not part of the perimeter.' };
        } },
        { name: 'House', make() {
          const a = A('rectangle', { l: 6, w: 3 }), b = A('triangle', { b: 6, h: 4 }), p = 6 + 3 + 5 + 5 + 3;
          return { svg: rc(2, 5, 8, 8, 'ag-pa') + poly([[2, 5], [8, 5], [5, 1]], 'ag-pb') + poly([[2, 8], [8, 8], [8, 5], [5, 1], [2, 5]], 'ag-out') + ln(5 * S, S, 5 * S, 5 * S, 'ag-h') + L(5, 6.5, 'A') + L(4.2, 4, 'B') + L(5, 8.45, '6 cm') + L(8.6, 6.5, '3 cm') + L(2.9, 2.7, '5 cm') + L(7.1, 2.7, '5 cm') + L(5.9, 4.3, 'h = 4 cm'),
            big: `Area ${a + b} cm² · Perimeter ${p} cm`,
            st: [['Rectangle A', `A = 6 × 3 = ${a} cm²`], ['Triangle B has base 6 cm and height 4 cm.', `B = ½ × 6 × 4 = ${b} cm²`], ['Add the parts.', `Area = ${a} + ${b} = ${a + b} cm²`], ['Perimeter: add the outside edges only.', `6 + 3 + 5 + 5 + 3 = ${p} cm`]],
            why: 'The dashed height is inside the shape, and so is the line between A and B: neither counts in the perimeter. Use the height (4 cm), not the slanted side (5 cm), for the triangle\'s area.' };
        } },
        { name: 'Rectangle + semicircle', make() {
          const a = A('rectangle', { l: 8, w: 4 }), b = p4(3.14 * 2 * 2 / 2), arc = p4(3.14 * 2 * 2 / 2), p = p4(8 + 4 + 8 + arc);
          return { svg: rc(1, 2, 9, 6, 'ag-pa') + `<path d="M${9 * S} ${2 * S}A${2 * S} ${2 * S} 0 0 1 ${9 * S} ${6 * S}Z" class="ag-pb"/><path d="M${S} ${2 * S}H${9 * S}A${2 * S} ${2 * S} 0 0 1 ${9 * S} ${6 * S}H${S}Z" class="ag-out"/>` + ln(9 * S, 2 * S, 9 * S, 6 * S, 'ag-ext') + ln(9 * S, 4 * S, 11 * S, 4 * S, 'ag-rad') + L(5, 4, 'A') + L(9.8, 3.2, 'B') + L(5, 1.6, '8 cm') + L(.45, 4, '4 cm') + L(10, 4.4, 'r = 2 cm'),
            big: `Area ${p4(a + b)} cm² · Perimeter ${p} cm`,
            st: [['Rectangle A', `A = 8 × 4 = ${a} cm²`], ['Semicircle B: radius = 4 ÷ 2 = 2 cm. Area = ½ × π × r × r', `B = ½ × 3.14 × 2 × 2 = ${b} cm²`], ['Add the parts.', `Area = ${a} + ${b} = ${p4(a + b)} cm²`], ['Curved edge = ½ × 2 × π × r', `½ × 2 × 3.14 × 2 = ${arc} cm`], ['Perimeter = 3 straight sides + curved edge', `8 + 4 + 8 + ${arc} = ${p} cm`]],
            why: 'The dotted 4 cm line where the semicircle joins the rectangle is inside the shape, so it is not in the perimeter. (π = 3.14)' };
        } },
        { name: 'Photo frame (subtract)', make() {
          const a = A('rectangle', { l: 9, w: 7 }), b = A('square', { s: 3 }), po = 2 * (9 + 7), pi = 4 * 3;
          return { svg: rc(1, 1, 10, 8, 'ag-pa') + rc(1, 1, 10, 8, 'ag-out') + rc(4, 3, 7, 6, 'ag-hole') + L(5.5, .6, '9 cm') + L(.45, 4.5, '7 cm') + L(5.5, 2.6, '3 cm') + L(7.55, 4.5, '3 cm') + L(5.5, 4.5, 'hole'),
            big: `Area ${a - b} cm² · Perimeter ${po + pi} cm`,
            st: [['Big rectangle', `9 × 7 = ${a} cm²`], ['Square hole', `3 × 3 = ${b} cm²`], ['Subtract the hole.', `Area = ${a} − ${b} = ${a - b} cm²`], ['Perimeter: outside edge plus the edge of the hole', `2 × (9 + 7) + 4 × 3 = ${po} + ${pi} = ${po + pi} cm`]],
            why: 'Sometimes it is easier to find a big area and take away the missing part than to split the shape into pieces.' };
        } },
        { name: 'Square − quarter circle', make() {
          const a = A('square', { s: 6 }), b = p4(3.14 * 6 * 6 / 4), arc = p4(2 * 3.14 * 6 / 4), p = p4(6 + 6 + arc), e = [2 + 6 * Math.SQRT1_2, 7 - 6 * Math.SQRT1_2];
          return { svg: rc(2, 1, 8, 7, 'ag-pb') + `<path d="M${2 * S} ${7 * S}L${8 * S} ${7 * S}A${6 * S} ${6 * S} 0 0 0 ${2 * S} ${S}Z" class="ag-hole"/><path d="M${2 * S} ${S}L${8 * S} ${S}L${8 * S} ${7 * S}A${6 * S} ${6 * S} 0 0 0 ${2 * S} ${S}Z" class="ag-out"/>` + ln(2 * S, 7 * S, e[0] * S, e[1] * S, 'ag-rad') + L(5, .6, '6 cm') + L(8.6, 4, '6 cm') + L(3.4, 5, 'r = 6 cm') + L(7, 2, 'shaded'),
            big: `Shaded area ${p4(a - b)} cm² · Perimeter ${p} cm`,
            st: [['Square', `6 × 6 = ${a} cm²`], ['Quarter circle, radius 6 cm: ¼ × π × r × r', `¼ × 3.14 × 6 × 6 = ${b} cm²`], ['Shaded = square − quarter circle', `${a} − ${b} = ${p4(a - b)} cm²`], ['Curved edge = ¼ × 2 × π × r', `¼ × 2 × 3.14 × 6 = ${arc} cm`], ['Perimeter of shaded part = 2 sides + curved edge', `6 + 6 + ${arc} = ${p} cm`]],
            why: 'A favourite PSLE type: the shaded part is what is left of the square after the quarter circle is taken away. (π = 3.14)' };
        } }];
      const dComp = () => { const c = COMP[comp].make(); svg.innerHTML = grid() + c.svg; out(c.big, c.st, c.why); };

      const draw = () => ({ grid: dGrid, tri: dPoly, para: dPoly, trap: dPoly, circle: dCircle, comp: dComp })[mode]();

      // ---- Controls ----
      const opts = () => {
        const o = $('ag-opts');
        if (mode === 'grid') o.innerHTML = `<div class="chips row">${Object.keys(PRE).map(k => `<button class="chip" data-p="${k}">${k}</button>`).join('')}<button class="chip" data-p="">Clear</button></div>`;
        else if (mode === 'circle') o.innerHTML = `<label for="ag-r1">Radius <b id="ag-rv">${rad}</b> cm</label><input type="range" id="ag-r1" min="1" max="8" value="${rad}">
          <div class="row"><span>Use π =</span><div class="seg" id="ag-pi" role="group" aria-label="Value of pi">${['π', '3.14', '22/7'].map(p => `<button data-v="${p}" aria-pressed="${p === piM}">${p}</button>`).join('')}</div></div>
          <div class="seg" id="ag-part" role="group" aria-label="Part of circle">${[['whole', 'Whole circle'], ['half', 'Semicircle'], ['quarter', 'Quarter circle']].map(([k, v]) => `<button data-v="${k}" aria-pressed="${k === part}">${v}</button>`).join('')}</div>`;
        else if (mode === 'comp') o.innerHTML = `<div class="chips row">${COMP.map((c, i) => `<button class="chip" data-c="${i}" aria-pressed="${i === comp}">${c.name}</button>`).join('')}</div>`;
        else o.innerHTML = `<p class="note">Drag the yellow dots. The red dashed line is the height.</p><label><input type="checkbox" id="ag-sw" ${why ? 'checked' : ''}> Show why the formula works</label>`;
      };
      const setMode = m => { mode = m; drag = null; el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); opts(); draw(); };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m));
      $('ag-opts').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.p != null) { cells.clear(); (PRE[b.dataset.p] || []).forEach(r => fillRect(...r)); }
        else if (b.dataset.c != null) comp = +b.dataset.c;
        else if (b.closest('#ag-pi')) piM = b.dataset.v;
        else if (b.closest('#ag-part')) part = b.dataset.v;
        opts(); draw();
      });
      $('ag-opts').addEventListener('input', e => {
        if (e.target.id === 'ag-r1') { rad = +e.target.value; $('ag-rv').textContent = rad; draw(); }
        if (e.target.id === 'ag-sw') { why = e.target.checked; draw(); }
      });

      const pos = e => { const b = svg.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };
      svg.addEventListener('pointerdown', e => {
        const [x, y] = pos(e);
        if (mode === 'grid') {
          const c = Math.floor(x / S), r = Math.floor(y / S); if (r < 0 || r >= NR || c < 0 || c >= NC) return;
          drag = { r, c, r2: r, c2: c, on: !cells.has(key(r, c)) };
        } else if (P[mode]) {
          let best = null, bd = 45;
          for (const h of handles()) { const d = Math.hypot(h[1] * S - x, h[2] * S - y); if (d < bd) { bd = d; best = h[0]; } }
          if (!best) return; drag = { id: best };
        } else return;
        svg.setPointerCapture(e.pointerId); draw();
      });
      svg.addEventListener('pointermove', e => {
        if (!drag) return; const [x, y] = pos(e);
        if (mode === 'grid') { drag.r2 = clamp(Math.floor(y / S), 0, NR - 1); drag.c2 = clamp(Math.floor(x / S), 0, NC - 1); }
        else {
          const gx = clamp(Math.round(x / S), 0, NC), gy = clamp(Math.round(y / S), 1, BY - 1), q = { ...P[mode] };
          if (drag.id === 't') { q.tx = gx; q.ty = gy; } else q[drag.id] = gx;
          if (okP(mode, q)) P[mode] = q;
        }
        draw();
      });
      svg.addEventListener('pointerup', () => { if (drag && mode === 'grid') fillRect(drag.r, drag.c, drag.r2, drag.c2, drag.on); drag = null; draw(); });
      svg.addEventListener('pointercancel', () => { drag = null; draw(); });

      // ---- Challenge ----
      $('ag-new').onclick = () => {
        const g = TT.agQ(TT.level('ag'));
        ch = g.ch; if (ch.build) setMode('grid');
        $('ag-in').hidden = !!ch.build; $('ag-q').textContent = g.q; $('ag-a').value = ''; $('ag-r').textContent = '';
      };
      $('ag-chk').onclick = () => {
        if (!ch) return;
        const res = TT.agCheck(ch, $('ag-a').value, [...cells]);
        $('ag-r').textContent = res.msg; $('ag-r').className = res.ok ? 'ok' : 'bad';
      };

      setMode('grid');
    }
  };
})(globalThis.TT = globalThis.TT || {});
