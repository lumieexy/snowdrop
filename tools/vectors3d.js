(TT => {
  // ---- Pure logic: 3D vectors as [x, y, z]. Exact strings when every input is a whole number. ----
  const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = a => Math.sqrt(dot(a, a));
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const neg = n => (n < 0 ? '−' : '') + Math.abs(n);
  // n = k²·m with m square-free.
  const sq = n => { for (let f = Math.floor(Math.sqrt(n)); f > 1; f--) if (n % (f * f) === 0) return [f, n / (f * f)]; return [n === 0 ? 0 : 1, n === 0 ? 1 : n]; };
  const frac = (n, d) => { if (d < 0) { n = -n; d = -d; } const g = gcd(n, d); n /= g; d /= g; return neg(n) + (d === 1 ? '' : '/' + d); };
  const surd = n => { const [k, m] = sq(n); return m === 1 ? String(k) : (k === 1 ? '' : k) + '√' + m; };
  // √S / den, simplified.
  const surdFrac = (S, den) => { const [k, m] = sq(S); if (m === 1) return frac(k, den); const g = gcd(k, den); return `${k / g === 1 ? '' : k / g}√${m}${den / g === 1 ? '' : '/' + den / g}`; };
  // num / √R, simplified (not rationalised, as most mark schemes accept).
  const over = (num, R) => { const [k, m] = sq(R); if (m === 1) return frac(num, k); const g = gcd(num, k); return `${neg(num / g)}/${k / g === 1 ? '' : '('}${k / g === 1 ? '' : k / g}√${m}${k / g === 1 ? '' : ')'}`; };
  const fvec = (nums, den) => '(' + nums.map(n => frac(n, den)).join(', ') + ')';
  const v3 = TT.v3 = {
    add, sub, mul, dot, cross, len, gcd, sq, frac, surd, surdFrac, over, fvec,
    // Angle in degrees; asLines gives the acute angle between two lines.
    angle: (a, b, asLines = false) => { const L = len(a) * len(b); if (!L) return null; const c = dot(a, b) / L; return Math.acos(Math.min(1, Math.max(-1, asLines ? Math.abs(c) : c))) * 180 / Math.PI; },
    // Foot of perpendicular from P to the line r = A + λd.
    footLine: (P, A, d) => { const dd = dot(d, d); if (!dd) return null; const lam = dot(sub(P, A), d) / dd, F = add(A, mul(d, lam)); return { lam, F, dist: len(sub(P, F)) }; },
    // Foot of perpendicular from P to the plane r·n = p.
    footPlane: (P, n, p) => { const nn = dot(n, n); if (!nn) return null; const t = (p - dot(P, n)) / nn; return { t, F: add(P, mul(n, t)), dist: Math.abs(p - dot(P, n)) / Math.sqrt(nn) }; },
    // Line r = A + λd meets plane r·n = p. Parallel lines return { parallel, inPlane } instead of a point.
    linePlane: (A, d, n, p) => { const dn = dot(d, n); if (Math.abs(dn) < 1e-12) return { parallel: true, inPlane: Math.abs(dot(A, n) - p) < 1e-9 }; const lam = (p - dot(A, n)) / dn; return { lam, X: add(A, mul(d, lam)) }; },
    // Acute angle between a line (direction d) and a plane (normal n), in degrees.
    lineAndPlane: (d, n) => { const L = len(d) * len(n); return L ? Math.asin(Math.min(1, Math.abs(dot(d, n)) / L)) * 180 / Math.PI : null; },
    parse: t => { const a = String(t).replace(/[−–]/g, '-').replace(/[()]/g, '').split(/[\s,;]+/).filter(Boolean).map(Number); return a.length === 3 && a.every(isFinite) ? a : null; },
  };
  // ---- Try a question: whole-number vectors, answer to 3 s.f. or 0.1° (tol 0 means "to 3 s.f.") ----
  const r = (v, n = 3) => +(+v).toFixed(n), str = v => '(' + v.map(x => neg(r(x))).join(', ') + ')', s3 = v => +(+v).toPrecision(3);
  const rv = () => [TT.rint(-4, 4), TT.rint(-4, 4), TT.rint(-4, 4)], nz = () => { let v; do v = rv(); while (!dot(v, v)); return v; };
  // Hard questions from explicit numbers, so checks can test fixed cases.
  v3.hard = {
    footLine: (A, d, P) => { const f = v3.footLine(P, A, d); return { q: `The line l is r = ${str(A)} + λ${str(d)}. Find the shortest distance from P${str(P)} to l, to 3 s.f.`, ans: f.dist, tol: 0,
      how: `Foot F = A + λd with (OP − OA − λd)·d = 0 ⇒ λ = ${frac(dot(sub(P, A), d), dot(d, d))}, F = ${fvec(add(mul(A, dot(d, d)), mul(d, dot(sub(P, A), d))), dot(d, d))}, |PF| ≈ ${s3(f.dist)}` }; },
    linePlane: (d, n, p) => ({ q: `Find the acute angle between the line r = λ${str(d)} and the plane r · ${str(n)} = ${neg(p)}, to 0.1°.`, ans: v3.lineAndPlane(d, n), tol: 0.06,
      how: `sin θ = |d·n| ÷ (|d||n|) = ${over(Math.abs(dot(d, n)), dot(d, d) * dot(n, n))}, θ = ${r(v3.lineAndPlane(d, n), 1)}° (use sin, not cos: the normal is at 90° to the plane)` }),
    meet: (A, d, n, lam) => { const X = add(A, mul(d, lam)), p = dot(X, n); return { q: `The line r = ${str(A)} + λ${str(d)} meets the plane r · ${str(n)} = ${neg(p)} at the point Q. Find the z-coordinate of Q.`, ans: X[2], tol: 1e-6,
      how: `(${str(A)} + λ${str(d)})·${str(n)} = ${neg(p)} ⇒ ${neg(dot(A, n))} + ${dot(d, n) < 0 ? '(' + neg(dot(d, n)) + ')' : dot(d, n)}λ = ${neg(p)} ⇒ λ = ${neg(lam)}, Q = ${str(X)}` }; },
    triangle: (A, B, C) => { const c = cross(sub(B, A), sub(C, A)); return { q: `Find the area of the triangle with vertices A${str(A)}, B${str(B)} and C${str(C)}, to 3 s.f.`, ans: len(c) / 2, tol: 0,
      how: `AB × AC = ${str(c)}, area = ½|AB × AC| = ½${surd(dot(c, c))} ≈ ${s3(len(c) / 2)}` }; },
    perp: (a1, a2, b) => { const k = -(a1 * b[0] + a2 * b[1]) / b[2]; return { q: `The vectors a = (${neg(a1)}, ${neg(a2)}, k) and b = ${str(b)} are perpendicular. Find k.`, ans: k, tol: 1e-6,
      how: `a·b = 0: ${neg(a1 * b[0])} + ${a2 * b[1] < 0 ? '(' + neg(a2 * b[1]) + ')' : a2 * b[1]} + ${b[2] < 0 ? '(' + neg(b[2]) + ')' : b[2]}k = 0 ⇒ k = ${neg(k)}` }; },
  };
  v3.makeQ = level => {
    if (level === 1) {
      const a = [TT.rint(0, 3), TT.rint(-3, 3), TT.rint(1, 4)], b = [TT.rint(-3, 3), TT.rint(0, 3), TT.rint(-3, 3)];
      if (TT.rint(0, 1)) return { q: `Find a · b for a = ${str(a)} and b = ${str(b)}.`, ans: dot(a, b), tol: 1e-6, how: `Multiply matching parts and add: ${a.map((x, i) => x * b[i] < 0 ? `(${neg(x * b[i])})` : x * b[i]).join(' + ')} = ${neg(dot(a, b))}` };
      return { q: `Find |a| for a = ${str(a)}, to 3 s.f.`, ans: len(a), tol: 0, how: `|a| = √(${a.map(x => x * x).join(' + ')}) = ${surd(dot(a, a))}${Number.isInteger(len(a)) ? '' : ' ≈ ' + s3(len(a))}` };
    }
    if (level === 3) {
      const H = v3.hard, k = TT.rint(0, 4);
      if (k === 0) { let A, d, P; do { A = rv(); d = nz(); P = rv(); } while (!len(cross(sub(P, A), d))); return H.footLine(A, d, P); }
      if (k === 1) { let d, n; do { d = nz(); n = nz(); } while (!dot(d, n)); return H.linePlane(d, n, TT.rint(-6, 6)); }
      if (k === 2) { let d, n; do { d = nz(); n = nz(); } while (!dot(d, n)); return H.meet(rv(), d, n, TT.pick([-3, -2, -1, 1, 2, 3])); }
      if (k === 3) { let A, B, C; do { A = rv(); B = rv(); C = rv(); } while (!len(cross(sub(B, A), sub(C, A)))); return H.triangle(A, B, C); }
      return H.perp(TT.rint(-5, 5), TT.rint(-5, 5), [TT.rint(-4, 4), TT.rint(-4, 4), TT.pick([-1, 1])]);
    }
    const k = TT.rint(0, 2), a = nz(), b = nz(), P = rv(), p = TT.rint(-6, 6);
    if (k === 0) return { q: `Find the angle between a = ${str(a)} and b = ${str(b)}, to 0.1°.`, ans: v3.angle(a, b), tol: 0.06, how: `cos θ = a·b ÷ (|a||b|) = ${over(dot(a, b), dot(a, a) * dot(b, b))}, θ = ${r(v3.angle(a, b), 1)}°` };
    if (k === 1) return { q: `Find the shortest distance from P${str(P)} to the plane r · ${str(a)} = ${neg(p)}, to 3 s.f.`, ans: v3.footPlane(P, a, p).dist, tol: 0, how: `|OP·n − p| ÷ |n| = ${over(Math.abs(dot(P, a) - p), dot(a, a))} ≈ ${+v3.footPlane(P, a, p).dist.toPrecision(3)}` };
    const c = cross(a, b); return { q: `a = ${str(a)}, b = ${str(b)}. Find |a × b|, to 3 s.f.`, ans: len(c), tol: 0, how: `a×b = ${str(c)}, |a×b| = ${surd(dot(c, c))}${Number.isInteger(len(c)) ? '' : ' ≈ ' + +len(c).toPrecision(3)}` };
  };
  // The Check button's test.
  // tol 0: the 3 s.f. value, or anything more accurate than it.
  v3.accept = (ch, text) => { const x = parseFloat(String(text).replace(/[−–]/g, '-')), near = y => Math.abs(x - y) <= Math.abs(ch.ans) * 0.002 + 1e-9; return isFinite(x) && (ch.tol ? Math.abs(x - ch.ans) <= ch.tol : near(+ch.ans.toPrecision(3)) || near(ch.ans)); };

  TT.tools.vectors3d = {
    name: '3D vectors', subject: 'Maths', level: 'JC1–2',
    blurb: 'Turn a 3D view of vectors, lines and planes. Dot and cross products, angles, the foot of a perpendicular, distances and where a line meets a plane, with exact worked steps.',
    mount(el) {
      const s = { mode: 'dot', lines: false, a: [1, 2, 3], b: [2, -1, 1], d: [1, -1, 2], P: [3, 1, -2], n: [1, 1, 2], p: 4 };
      const V = { yaw: -0.6, pitch: 0.35 };
      const MODES = [['dot', 'Dot product & angle'], ['cross', 'Cross product'], ['footL', 'Point to line'], ['footP', 'Point to plane'], ['meet', 'Line meets plane']];
      const FIELDS = { dot: ['a', 'b'], cross: ['a', 'b'], footL: ['a', 'd', 'P'], footP: ['n', 'p', 'P'], meet: ['a', 'd', 'n', 'p'] };
      const LAB = { a: m => m === 'footL' || m === 'meet' ? 'Point on line, a' : 'Vector a', b: () => 'Vector b', d: () => 'Direction of line, d', P: () => 'Point P', n: () => 'Plane normal, n', p: () => 'Plane: r · n = p, with p =' };
      el.innerHTML = `<style>
        .v3-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);touch-action:none;cursor:grab;color:var(--ink);aspect-ratio:1}
        .v3-svg .ax{stroke:currentColor;stroke-width:1.2;opacity:.45}.v3-svg .gd{stroke:currentColor;opacity:.08}
        .v3-in{display:grid;grid-template-columns:auto 1fr;gap:6px 10px;align-items:center;margin:8px 0}.v3-in input{min-width:0}
      </style>
      <div class="split"><div><svg id="v3-s" class="v3-svg" viewBox="0 0 400 400" role="img" aria-label="3D view. Drag to turn it."></svg>
        <div class="row"><button id="v3-reset">Reset view</button><span class="note">Drag the view to turn it.</span></div></div>
      <div class="panel">
        <div class="seg" role="group" aria-label="What to work out">${MODES.map(([k, t]) => `<button data-m="${k}">${t}</button>`).join('')}</div>
        <div id="v3-f" class="v3-in"></div>
        <ol class="steps" id="v3-w" aria-live="polite"></ol>
        <div class="card"><b>Try a question</b><p id="v3-q">Press New question.</p><label for="v3-ans">Answer</label><input id="v3-ans" inputmode="decimal" autocomplete="off">
          <div class="row"><button class="pri" id="v3-new">New question</button>${TT.levelSel('v3')}<button id="v3-chk">Check</button></div><p id="v3-r" aria-live="polite"></p><p class="note tt-teacher" id="v3-t"></p></div>
      </div></div>`;
      const $ = id => el.querySelector('#' + id), svg = $('v3-s'), r = (v, n = 3) => +(+v).toFixed(n);
      const str = v => '(' + v.map(x => neg(r(x))).join(', ') + ')', col = v => v.map(x => neg(r(x))).join(', ');
      const fields = () => {
        $('v3-f').innerHTML = FIELDS[s.mode].map(k => `<label for="v3-${k}">${LAB[k](s.mode)}</label><input id="v3-${k}" class="mono" value="${k === 'p' ? neg(s.p) : col(s[k])}" autocomplete="off" spellcheck="false">`).join('') +
          (s.mode === 'dot' ? `<label for="v3-l">Lines, not vectors</label><input type="checkbox" id="v3-l" ${s.lines ? 'checked' : ''} style="justify-self:start">` : '');
        FIELDS[s.mode].forEach(k => $('v3-' + k).oninput = e => {
          const v = k === 'p' ? (isFinite(+e.target.value.replace('−', '-')) && e.target.value.trim() ? [+e.target.value.replace('−', '-')] : null) : v3.parse(e.target.value);
          e.target.setAttribute('aria-invalid', !v); if (v) { s[k] = k === 'p' ? v[0] : v; draw(); }
        });
        if ($('v3-l')) $('v3-l').onchange = e => { s.lines = e.target.checked; draw(); };
      };
      // Worked steps. Returns { st: [[words, maths]], pts: things to draw }.
      const work = () => {
        const { a, b, d, P, n, p } = s, ints = FIELDS[s.mode].every(k => [].concat(s[k]).every(Number.isInteger)), st = [], pts = [];
        const E = (exact, approx) => ints ? `${exact}${Number.isInteger(approx) ? '' : ' ≈ ' + r(approx, 3)}` : String(r(approx, 4));
        if (s.mode === 'dot') {
          const k = dot(a, b), A = dot(a, a), B = dot(b, b), th = v3.angle(a, b, s.lines);
          pts.push(['vec', a, 'a', 'var(--blue)'], ['vec', b, 'b', 'var(--red)']);
          st.push(['Multiply matching parts and add', `a·b = ${a.map((x, i) => `(${neg(x)})(${neg(b[i])})`).join(' + ')} = ${neg(r(k))}`]);
          const rt = q => ints && surd(q) !== '√' + q ? `√${q} = ${E(surd(q), Math.sqrt(q))}` : ints ? E('√' + q, Math.sqrt(q)) : E('', Math.sqrt(q));
          st.push(['Lengths', `|a| = ${rt(A)},  |b| = ${rt(B)}`]);
          if (th == null) st.push(['A zero vector has no direction, so there is no angle.', '']);
          else {
            st.push([s.lines ? 'For lines take the acute angle: use |a·b|' : 'cos θ = a·b ÷ (|a||b|)', `cos θ = ${E(over(s.lines ? Math.abs(k) : k, A * B), (s.lines ? Math.abs(k) : k) / Math.sqrt(A * B))}`]);
            st.push([Math.abs(k) < 1e-12 ? 'a·b = 0, so they are perpendicular' : 'So', `θ = ${r(th, 1)}°`]);
          }
        } else if (s.mode === 'cross') {
          const c = cross(a, b), C = dot(c, c);
          pts.push(['vec', a, 'a', 'var(--blue)'], ['vec', b, 'b', 'var(--red)'], ['vec', c, 'a×b', 'var(--ok)']);
          st.push(['Cover each row in turn (i, j, k)', `a×b = ((${neg(a[1])})(${neg(b[2])}) − (${neg(a[2])})(${neg(b[1])}), (${neg(a[2])})(${neg(b[0])}) − (${neg(a[0])})(${neg(b[2])}), (${neg(a[0])})(${neg(b[1])}) − (${neg(a[1])})(${neg(b[0])}))`]);
          st.push(['', `a×b = ${str(c)}`]);
          st.push(['Check: it is perpendicular to both', `(a×b)·a = ${neg(r(dot(c, a)))},  (a×b)·b = ${neg(r(dot(c, b)))}`]);
          st.push(['Its length is the area of the parallelogram made by a and b', `|a×b| = ${E(surd(C), Math.sqrt(C))}  (triangle: half of this)`]);
          if (C) st.push(['So a normal to a plane containing a and b is a×b. Through the origin:', `r · ${str(c)} = 0`]);
          else st.push(['a×b = 0: a and b are parallel', '']);
        } else if (s.mode === 'footL') {
          const R = v3.footLine(P, a, d);
          pts.push(['line', a, d], ['pt', a, 'A', 'var(--blue)'], ['pt', P, 'P', 'var(--sun)']);
          if (!R) { st.push(['d is the zero vector, so this is not a line.', '']); return { st, pts }; }
          const AP = sub(P, a), dd = dot(d, d), k = dot(AP, d), PF = sub(R.F, P);
          pts.push(['pt', R.F, 'F', 'var(--ok)'], ['seg', P, R.F]);
          st.push(['F is on the line, so OF = a + λd. AP is', `AP = OP − a = ${str(AP)}`]);
          st.push(['PF ⟂ d, so (a + λd − OP)·d = 0, giving λ = (AP·d) ÷ (d·d)', `λ = ${neg(r(k))} / ${r(dd)} = ${E(frac(k, dd), R.lam)}`]);
          st.push(['Foot of perpendicular', `OF = ${ints ? fvec(a.map((x, i) => x * dd + k * d[i]), dd) : str(R.F)}`]);
          const S = ints ? dot(a.map((x, i) => x * dd + k * d[i] - P[i] * dd), a.map((x, i) => x * dd + k * d[i] - P[i] * dd)) : 0;
          st.push(['Shortest distance = |PF|', `|PF| = ${ints ? E(surdFrac(S, dd), len(PF)) : r(len(PF), 4)}`]);
          st.push(['Same answer another way', `|AP × d| ÷ |d| = ${r(len(cross(AP, d)) / Math.sqrt(dd), 4)}`]);
        } else if (s.mode === 'footP') {
          const R = v3.footPlane(P, n, p);
          pts.push(['plane', n, p], ['pt', P, 'P', 'var(--sun)']);
          if (!R) { st.push(['n is the zero vector, so this is not a plane.', '']); return { st, pts }; }
          const q = dot(P, n), nn = dot(n, n);
          pts.push(['pt', R.F, 'F', 'var(--ok)'], ['seg', P, R.F]);
          st.push(['PF is along n, so OF = OP + tn. Put it in the plane', `(OP + tn)·n = ${neg(r(p))}  ⇒  ${neg(r(q))} + ${r(nn)}t = ${neg(r(p))}`]);
          st.push(['', `t = ${E(frac(p - q, nn), R.t)}`]);
          st.push(['Foot of perpendicular', `OF = ${ints ? fvec(P.map((x, i) => x * nn + (p - q) * n[i]), nn) : str(R.F)}`]);
          st.push(['Distance from P to the plane = |OP·n − p| ÷ |n|', `|${neg(r(q))} − ${neg(r(p))}| / √${r(nn)} = ${E(over(Math.abs(p - q), nn), R.dist)}`]);
          if (Math.abs(R.dist) < 1e-12) st.push(['P is on the plane.', '']);
        } else {
          const R = v3.linePlane(a, d, n, p), An = dot(a, n), dn = dot(d, n);
          pts.push(['plane', n, p], ['line', a, d], ['pt', a, 'A', 'var(--blue)']);
          st.push(['Put r = a + λd into r·n = p', `${neg(r(An))} + λ(${neg(r(dn))}) = ${neg(r(p))}`]);
          if (R.parallel) st.push([`d·n = 0, so the line is parallel to the plane`, R.inPlane ? 'and a is in the plane: the line lies in the plane' : 'and a is not in the plane: they never meet']);
          else {
            pts.push(['pt', R.X, 'X', 'var(--ok)']);
            st.push(['', `λ = ${E(frac(p - An, dn), R.lam)}`]);
            st.push(['Point of intersection', `OX = ${ints ? fvec(a.map((x, i) => x * dn + (p - An) * d[i]), dn) : str(R.X)}`]);
          }
          const th = v3.lineAndPlane(d, n);
          if (th != null) st.push(['Angle between line and plane: sin θ = |d·n| ÷ (|d||n|)', `θ = ${r(th, 1)}°`]);
        }
        return { st, pts };
      };
      const arrow = (p0, p1, c, w = 3) => {
        const dx = p1[0] - p0[0], dy = p1[1] - p0[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = Math.min(12, L / 2);
        return `<line x1="${p0[0]}" y1="${p0[1]}" x2="${p1[0] - ux * h * .6}" y2="${p1[1] - uy * h * .6}" style="stroke:${c};stroke-width:${w}"/><path d="M${p1[0]} ${p1[1]}L${p1[0] - ux * h - uy * h * .45} ${p1[1] - uy * h + ux * h * .45}L${p1[0] - ux * h + uy * h * .45} ${p1[1] - uy * h - ux * h * .45}Z" style="fill:${c}"/>`;
      };
      const draw = () => {
        el.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === s.mode));
        const { st, pts } = work();
        // Fit the view to everything shown.
        let R = 3; pts.forEach(q => (q[0] === 'vec' || q[0] === 'pt') && q[1].forEach(x => R = Math.max(R, Math.abs(x) * 1.15)));
        R = Math.min(R, 50);
        const K = 150 / R, cy = Math.cos(V.yaw), sy = Math.sin(V.yaw), cp = Math.cos(V.pitch), sp = Math.sin(V.pitch);
        const pr = ([x, y, z]) => { const u = x * cy - y * sy, w = x * sy + y * cy; return [r(200 + K * u, 1), r(200 - K * (z * cp + w * sp), 1)]; };
        const O = pr([0, 0, 0]);
        let g = '';
        for (let i = -R; i <= R + 1e-9; i += R / 4) g += `<line class="gd" x1="${pr([i, -R, 0])[0]}" y1="${pr([i, -R, 0])[1]}" x2="${pr([i, R, 0])[0]}" y2="${pr([i, R, 0])[1]}"/><line class="gd" x1="${pr([-R, i, 0])[0]}" y1="${pr([-R, i, 0])[1]}" x2="${pr([R, i, 0])[0]}" y2="${pr([R, i, 0])[1]}"/>`;
        let top = '';
        pts.forEach(q => {
          if (q[0] === 'plane') {
            const [n, p] = [q[1], q[2]], nn = dot(n, n); if (!nn) return;
            const c = mul(n, p / nn), t = Math.abs(n[0]) < .9 * Math.sqrt(nn) ? [1, 0, 0] : [0, 1, 0], u = mul(cross(n, t), 1 / len(cross(n, t))), v = mul(cross(n, u), 1 / Math.sqrt(nn));
            const cs = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([i, j]) => pr(add(c, add(mul(u, i * R * .9), mul(v, j * R * .9)))));
            g += `<path d="M${cs.join('L')}Z" style="fill:var(--blue);opacity:.14;stroke:var(--blue);stroke-width:1.5"/>` + arrow(pr(c), pr(add(c, mul(n, R * .4 / Math.sqrt(nn)))), 'var(--blue)', 2);
          }
        });
        g += [[[R, 0, 0], 'x'], [[0, R, 0], 'y'], [[0, 0, R], 'z']].map(([e, t]) => { const p1 = pr(e), p0 = pr(mul(e, -1)); return `<line class="ax" x1="${p0[0]}" y1="${p0[1]}" x2="${p1[0]}" y2="${p1[1]}"/><text class="lbl" x="${p1[0]}" y="${p1[1] - 6}">${t}</text>`; }).join('') + `<text class="lbl" x="${O[0] - 10}" y="${O[1] + 16}">O</text>`;
        pts.forEach(q => {
          if (q[0] === 'line') { const [A, d] = [q[1], q[2]], L = len(d); if (!L) return; const e = mul(d, 2 * R / L), p0 = pr(sub(A, e)), p1 = pr(add(A, e)); g += `<line x1="${p0[0]}" y1="${p0[1]}" x2="${p1[0]}" y2="${p1[1]}" style="stroke:var(--red);stroke-width:3"/>`; }
          if (q[0] === 'seg') { const p0 = pr(q[1]), p1 = pr(q[2]); g += `<line x1="${p0[0]}" y1="${p0[1]}" x2="${p1[0]}" y2="${p1[1]}" style="stroke:var(--ok);stroke-width:2.5;stroke-dasharray:6 4"/>`; }
          if (q[0] === 'vec') { const p1 = pr(q[1]); g += arrow(O, p1, q[3]); top += `<text class="lbl" x="${p1[0] + 12}" y="${p1[1] - 6}" style="fill:${q[3]};font-size:15px">${q[2]}</text>`; }
          if (q[0] === 'pt') { const p1 = pr(q[1]); top += `<circle cx="${p1[0]}" cy="${p1[1]}" r="6" style="fill:${q[3]};stroke:#14161f;stroke-width:1.5"/><text class="lbl" x="${p1[0] + 12}" y="${p1[1] - 8}" style="font-size:15px">${q[2]}</text>`; }
        });
        svg.innerHTML = g + top;
        $('v3-w').innerHTML = st.map(([w, m]) => `<li>${TT.esc(w)}${m ? `<code>${TT.esc(m)}</code>` : ''}</li>`).join('');
      };
      let drag = null;
      svg.onpointerdown = e => { drag = [e.clientX, e.clientY]; svg.setPointerCapture(e.pointerId); svg.style.cursor = 'grabbing'; };
      svg.onpointermove = e => { if (!drag) return; V.yaw -= (e.clientX - drag[0]) * .01; V.pitch = Math.max(-1.5, Math.min(1.5, V.pitch + (e.clientY - drag[1]) * .01)); drag = [e.clientX, e.clientY]; draw(); };
      svg.onpointerup = svg.onpointercancel = () => { drag = null; svg.style.cursor = ''; };
      $('v3-reset').onclick = () => { V.yaw = -0.6; V.pitch = 0.35; draw(); };
      el.querySelectorAll('.seg button').forEach(b => b.onclick = () => { s.mode = b.dataset.m; fields(); draw(); });
      // Try a question: whole-number vectors, answer to 3 s.f. or 0.1°.
      let ch = null;
      $('v3-new').onclick = () => {
        ch = v3.makeQ(TT.level('v3'));
        $('v3-q').textContent = ch.q; $('v3-r').textContent = ''; $('v3-ans').value = ''; $('v3-t').textContent = 'Teacher: ' + ch.how;
      };
      $('v3-chk').onclick = () => {
        if (!ch) return; const ok = v3.accept(ch, $('v3-ans').value);
        $('v3-r').className = ok ? 'ok' : 'bad'; $('v3-r').textContent = ok ? 'Correct! ' + ch.how : 'Not yet. Try again, or check your working against the steps for the same mode.';
      };
      fields(); draw();
    }
  };
  // Printable worksheet question: the Challenge question is already plain text; the answer key gets the value plus the teacher's working.
  TT.qmakers.vectors3d = {
    make(level) {
      const c = TT.v3.makeQ(level), v = c.ans, r = +v.toPrecision(12);
      const s = /0.1°/.test(c.q) ? v.toFixed(1) + '°' : Number.isInteger(r) ? String(r) : !/s.f./.test(c.q) ? String(+v.toPrecision(6)) : Math.abs(v) < 1e-4 ? v.toExponential(2) : Math.abs(v) >= 1000 ? String(+v.toPrecision(3)) : v.toPrecision(3);
      return { q: c.q, a: s.replace(/-/g, '−') + ' — ' + c.how };
    }
  };
})(globalThis.TT = globalThis.TT || {});
