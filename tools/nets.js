(TT => {
  // ---- Pure logic (tested in checks/graphs-geometry-tools.js) ----
  const r = v => +v.toFixed(2), PI = Math.PI;
  const NETS = {
    cube: { name: 'Cube', dims: [['s', 'Side', 4]] },
    cuboid: { name: 'Cuboid', dims: [['l', 'Length', 6], ['w', 'Breadth', 4], ['h', 'Height', 3]] },
    prism: { name: 'Triangular prism', dims: [['b', 'Triangle base', 4], ['t', 'Triangle height', 3], ['L', 'Prism length', 7]] },
    pyramid: { name: 'Square pyramid', dims: [['b', 'Base side', 6], ['l', 'Slant height', 5]] },
    cylinder: { name: 'Cylinder', dims: [['r', 'Radius', 2], ['h', 'Height', 6]] }
  };
  TT.netSolids = NETS;
  // Faces of the net with their areas; the total is the surface area. The prism has a right-angled triangle
  // cross-section (base b, height t); the pyramid takes the slant height l of each triangle, which must exceed b/2.
  TT.netSA = (solid, d) => {
    const F = [];
    const add = (name, shape, how, area, n = 1) => F.push({ name, shape, how, area, n });
    if (solid === 'cube') { add('Square faces', 'square', `${d.s} × ${d.s}`, d.s * d.s, 6); }
    else if (solid === 'cuboid') {
      add('Top and base', 'rectangle', `${d.l} × ${d.w}`, d.l * d.w, 2);
      add('Front and back', 'rectangle', `${d.l} × ${d.h}`, d.l * d.h, 2);
      add('Two ends', 'rectangle', `${d.w} × ${d.h}`, d.w * d.h, 2);
    } else if (solid === 'prism') {
      const hyp = Math.hypot(d.b, d.t);
      add('Triangular ends', 'triangle', `½ × ${d.b} × ${d.t}`, d.b * d.t / 2, 2);
      add('Base rectangle', 'rectangle', `${d.b} × ${d.L}`, d.b * d.L);
      add('Upright rectangle', 'rectangle', `${d.t} × ${d.L}`, d.t * d.L);
      add('Sloping rectangle', 'rectangle', `${r(hyp)} × ${d.L} (slope = √(${d.b}² + ${d.t}²))`, hyp * d.L);
    } else if (solid === 'pyramid') {
      if (!(d.l > d.b / 2)) throw new Error('The slant height must be more than half the base side, or the triangles cannot meet at the top');
      add('Square base', 'square', `${d.b} × ${d.b}`, d.b * d.b);
      add('Triangular faces', 'triangle', `½ × ${d.b} × ${d.l}`, d.b * d.l / 2, 4);
    } else if (solid === 'cylinder') {
      add('Circles (top and base)', 'circle', `π × ${d.r}²`, PI * d.r * d.r, 2);
      add('Curved surface (a rectangle)', 'rectangle', `2π × ${d.r} × ${d.h}  (length = circumference 2πr)`, 2 * PI * d.r * d.h);
    } else throw new Error('unknown solid: ' + solid);
    return { faces: F, total: F.reduce((s, f) => s + f.area * f.n, 0) };
  };

  // Net geometry: each face is a flat polygon, hinged to its parent along an edge, folding up by `ang` degrees.
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  TT.netFaces = (solid, d) => {
    const f = (name, pts, par, hinge, ang, hue, extra) => ({ name, pts, par, hinge, ang, hue, ...extra });
    if (solid === 'cube' || solid === 'cuboid') {
      const [l, w, h] = solid === 'cube' ? [d.s, d.s, d.s] : [d.l, d.w, d.h];
      return [f('Base', rect(0, 0, l, w), -1, null, 0, 228),
        f('Front', rect(0, -h, l, 0), 0, [[0, 0], [l, 0]], 90, 258),
        f('Back', rect(0, w, l, w + h), 0, [[0, w], [l, w]], 90, 258),
        f('Top', rect(0, w + h, l, 2 * w + h), 2, [[0, w + h], [l, w + h]], 90, 228),
        f('Left', rect(-h, 0, 0, w), 0, [[0, 0], [0, w]], 90, 152),
        f('Right', rect(l, 0, l + h, w), 0, [[l, 0], [l, w]], 90, 152)];
    }
    if (solid === 'prism') {
      const { b, t, L } = d, hyp = Math.hypot(b, t), a = Math.atan2(t, b) * 180 / PI;
      return [f('Base', rect(0, 0, b, L), -1, null, 0, 228),
        f('Upright', rect(-t, 0, 0, L), 0, [[0, 0], [0, L]], 90, 258),
        f('Slope', rect(b, 0, b + hyp, L), 0, [[b, 0], [b, L]], 180 - a, 152),
        f('End', [[0, 0], [b, 0], [0, -t]], 0, [[0, 0], [b, 0]], 90, 340),
        f('End', [[0, L], [b, L], [0, L + t]], 0, [[0, L], [b, L]], 90, 340)];
    }
    if (solid === 'pyramid') {
      const { b, l } = d, a = 180 - Math.acos(b / 2 / l) * 180 / PI, m = b / 2;
      return [f('Base', rect(0, 0, b, b), -1, null, 0, 228),
        f('Front', [[0, 0], [b, 0], [m, -l]], 0, [[0, 0], [b, 0]], a, 42),
        f('Right', [[b, 0], [b, b], [b + l, m]], 0, [[b, 0], [b, b]], a, 340),
        f('Back', [[b, b], [0, b], [m, b + l]], 0, [[b, b], [0, b]], a, 42),
        f('Left', [[0, b], [0, 0], [-l, m]], 0, [[0, b], [0, 0]], a, 340)];
    }
    if (solid === 'cylinder') {
      const N = 24, { r: R, h } = d, w = 2 * PI * R / N, k = N / 2, ap = w / 2 / Math.tan(PI / N), cr = w / 2 / Math.sin(PI / N);
      const faces = [];
      for (let i = 0; i < N; i++) faces.push(f(i === k ? 'Curved surface' : '', rect(i * w, 0, (i + 1) * w, h), i - 1, i ? [[i * w, 0], [i * w, h]] : null, i ? 360 / N : 0, 258, { strip: true, first: i === 0, last: i === N - 1 }));
      // Caps: regular N-gons whose sides match the strips, sitting on the middle strip's top and bottom edges.
      const cap = (cy, dir) => Array.from({ length: N }, (_, j) => { const th = -PI / 2 + PI / N + 2 * PI * j / N; return [(k + 0.5) * w + cr * Math.cos(th) * 1, cy + dir * (ap + cr * Math.sin(th))]; });
      faces.push(f('Base circle', cap(0, -1), k, [[k * w, 0], [(k + 1) * w, 0]], 90, 152));
      faces.push(f('Top circle', cap(h, 1), k, [[k * w, h], [(k + 1) * w, h]], 90, 152));
      return faces;
    }
    throw new Error('unknown solid: ' + solid);
  };
  // Rotate p about the line through a (unit direction u) by angle q (Rodrigues).
  const rot = (p, a, u, q) => {
    const v = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], c = Math.cos(q), s = Math.sin(q), dt = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
    const x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    return [0, 1, 2].map(i => a[i] + v[i] * c + x[i] * s + u[i] * dt * (1 - c));
  };
  // 3D points of every face with each hinge folded to t × its angle (t = 0 flat net, t = 1 closed solid).
  TT.netFold = (faces, t) => {
    const out = [];
    const chain = i => { // list of hinge rotations from this face up to the root
      const list = [];
      for (let j = i; faces[j].par >= 0; j = faces[j].par) {
        const F = faces[j], [A, B] = F.hinge, L = Math.hypot(B[0] - A[0], B[1] - A[1]), u2 = [(B[0] - A[0]) / L, (B[1] - A[1]) / L];
        const c = F.pts.reduce((s, p) => [s[0] + p[0] / F.pts.length, s[1] + p[1] / F.pts.length], [0, 0]);
        const side = u2[0] * (c[1] - A[1]) - u2[1] * (c[0] - A[0]); // which side of the hinge the face lies on
        const u = side > 0 ? [u2[0], u2[1], 0] : [-u2[0], -u2[1], 0]; // chosen so the face lifts towards +z
        list.push([[A[0], A[1], 0], u, F.ang * PI / 180 * t]);
      }
      return list;
    };
    faces.forEach((F, i) => { const ch = chain(i); out.push(F.pts.map(p => ch.reduce((q, [a, u, ang]) => rot(q, a, u, ang), [p[0], p[1], 0]))); });
    return out;
  };

  // ---- Challenge: surface area from a net. lvl 1 Easy, 2 Medium, 3 Hard. { q, ans, tol, why, hint, kind, p }
  const TRIPLES = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5]];
  const SAhint = 'Add the areas of every face of the net. Matching faces come in pairs.';
  TT.netQ = {
    make(lvl) {
      if (lvl === 1) {
        const s = TT.rint(1, 6), one = Math.random() < .4;
        return one ? { kind: 'face', p: { s }, q: `A cube has sides of ${s} cm. What is the area of one square in its net, in cm²?`, ans: s * s, tol: 0, why: `${s} × ${s} = ${s * s} cm².`, hint: 'Each face is a square: side × side.' }
          : { kind: 'cube', p: { s }, q: `A cube has sides of ${s} cm. Its net is 6 squares. What is the total surface area, in cm²?`, ans: 6 * s * s, tol: 0, why: `6 × ${s} × ${s} = ${6 * s * s} cm².`, hint: 'Find the area of one square, then multiply by 6.' };
      }
      if (lvl !== 3) {
        const k = TT.pick(['cuboid', 'prism', 'pyramid']);
        if (k === 'cuboid') { const l = TT.rint(3, 12), w = TT.rint(2, 9), h = TT.rint(2, 9), A = TT.netSA('cuboid', { l, w, h }).total;
          return { kind: k, p: { l, w, h }, q: `A cuboid is ${l} cm by ${w} cm by ${h} cm. What is its total surface area, in cm²?`, ans: A, tol: 0, why: `2 × (${l}×${w} + ${l}×${h} + ${w}×${h}) = ${A} cm².`, hint: SAhint }; }
        if (k === 'prism') { const [b, t] = TT.pick(TRIPLES), L = TT.rint(4, 12), A = r(TT.netSA('prism', { b, t, L }).total);
          return { kind: k, p: { b, t, L }, q: `A triangular prism is ${L} cm long. Its ends are right-angled triangles with sides ${b} cm, ${t} cm and ${Math.hypot(b, t)} cm. What is its total surface area, in cm²?`, ans: A, tol: 1e-9, why: `2 triangles (2 × ½ × ${b} × ${t}) + 3 rectangles ((${b} + ${t} + ${Math.hypot(b, t)}) × ${L}) = ${A} cm².`, hint: 'Two triangle ends, plus three rectangles: each is one side of the triangle × the length.' }; }
        const b = TT.rint(3, 10), l = TT.rint(Math.floor(b / 2) + 1, 12), A = TT.netSA('pyramid', { b, l }).total;
        return { kind: k, p: { b, l }, q: `A square pyramid has a base of side ${b} cm. Each triangular face has a slant height of ${l} cm. What is its total surface area, in cm²?`, ans: A, tol: 1e-9, why: `${b} × ${b} + 4 × ½ × ${b} × ${l} = ${A} cm².`, hint: 'One square base plus four equal triangles (½ × base × slant height).' };
      }
      const kind = TT.pick(['cubeBack', 'cuboidBack', 'openBox', 'cylinder', 'prismBack']);
      if (kind === 'cubeBack') { const s = TT.rint(3, 15);
        return { kind, p: { A: 6 * s * s }, q: `The net of a cube has a total area of ${6 * s * s} cm². What is the length of one side, in cm?`, ans: s, tol: 0, why: `One face = ${6 * s * s} ÷ 6 = ${s * s} cm², so the side is √${s * s} = ${s} cm.`, hint: 'Divide by 6 to get one face, then find the square root.' }; }
      if (kind === 'cuboidBack') { const l = TT.rint(4, 12), w = TT.rint(2, 9), h = TT.rint(2, 10), A = 2 * (l * w + l * h + w * h);
        return { kind, p: { l, w, A }, q: `A cuboid has a length of ${l} cm and a breadth of ${w} cm. Its total surface area is ${A} cm². Find its height, in cm.`, ans: h, tol: 0,
          why: `2(${l}×${w}) + 2(${l} + ${w}) × h = ${A}, so ${2 * (l + w)}h = ${A - 2 * l * w} and h = ${h} cm.`, hint: 'Take away the top and base, then the four sides make a strip of length 2(l + b) and height h.' }; }
      if (kind === 'openBox') { const l = TT.rint(5, 20), w = TT.rint(4, 15), h = TT.rint(3, 12), A = l * w + 2 * l * h + 2 * w * h;
        return { kind, p: { l, w, h }, q: `An open box (no lid) is ${l} cm long, ${w} cm wide and ${h} cm high. How much card is needed to make it, in cm²?`, ans: A, tol: 0,
          why: `Base ${l}×${w} + 2 × ${l}×${h} + 2 × ${w}×${h} = ${A} cm².`, hint: 'There is no top, so only 5 faces: the base and four sides.' }; }
      if (kind === 'cylinder') { const rr = TT.rint(2, 9), h = TT.rint(3, 15), closed = Math.random() < .5, A = closed ? 2 * PI * rr * rr + 2 * PI * rr * h : 2 * PI * rr * h;
        return { kind, p: { r: rr, h, closed }, q: `A ${closed ? 'closed cylinder' : 'cylinder with no top or base (a tube)'} has radius ${rr} cm and height ${h} cm. Find its ${closed ? 'total' : 'curved'} surface area in cm², correct to 1 decimal place. (Use the π button.)`,
          ans: r(A), tol: 0.05 + A * 0.0005 /* also accepts π ≈ 3.142 */, why: `${closed ? `2π × ${rr}² + ` : ''}2π × ${rr} × ${h} = ${A.toFixed(1)} cm².`, hint: 'The curved surface opens into a rectangle: circumference 2πr by height h.' + (closed ? ' Add the two circles, πr² each.' : '') }; }
      const [b, t] = TT.pick(TRIPLES), c = Math.hypot(b, t), L = TT.rint(4, 15), A = b * t + (b + t + c) * L;
      return { kind, p: { b, t, L, A }, q: `A triangular prism has right-angled triangle ends with sides ${b} cm, ${t} cm and ${c} cm. Its total surface area is ${A} cm². How long is the prism, in cm?`, ans: L, tol: 0,
        why: `The two triangles make ${b * t} cm², so the rectangles make ${A - b * t} cm² = ${b + t + c} × length, giving ${L} cm.`, hint: 'Take away the two triangles; the three rectangles together are (perimeter of the triangle) × length.' };
    },
    isRight: (ch, s) => { s = String(s).trim().replace(/\s*cm²?$/, ''); return s !== '' && Number.isFinite(+s) && Math.abs(+s - ch.ans) <= (ch.tol || 1e-9); }
  };

  // Printable worksheet: the questions are already plain text (only the on-screen π button is reworded).
  TT.qmakers.nets = { make(lv) { const ch = TT.netQ.make(lv), len = /in cm[.?]$/.test(ch.q);
    return { q: ch.q.replace('(Use the π button.)', '(Use π on your calculator.)'), a: `${ch.kind === 'cylinder' ? ch.why.match(/= ([\d.]+) cm²\.$/)[1] : ch.ans} ${len ? 'cm' : 'cm²'} — ${ch.why.replace(/\.$/, '')}` }; } };

  TT.tools.nets = {
    name: 'Nets of solids', subject: 'Maths', level: 'P5–Sec 2',
    blurb: 'Watch a net fold up into a cube, cuboid, prism, pyramid or cylinder, then work out the surface area from the net.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const W = 520, H = 420;
      el.innerHTML = `<style>
        .nt-svg{width:100%;display:block;border:1px solid var(--line);border-radius:18px;background:radial-gradient(ellipse at 50% 30%,#fff 0%,#f3f5fb 100%);box-shadow:0 6px 24px rgba(22,24,31,.08);touch-action:none;cursor:grab}
        .nt-lab{font:800 13px Nunito,sans-serif;fill:#16181f;text-anchor:middle;paint-order:stroke;stroke:rgba(255,255,255,.85);stroke-width:4px;stroke-linejoin:round;pointer-events:none}
        .nt-tot{font:700 clamp(22px,3vw,30px)/1.2 Nunito,sans-serif}
        .nt-fold{display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:center;margin-top:10px}.nt-fold input{width:100%;min-height:44px;accent-color:#5f3dc4}
        .nt-tab td,.nt-tab th{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left}.nt-tab{border-collapse:collapse;width:100%;font-size:15px}.nt-tab td:last-child,.nt-tab th:last-child{text-align:right}
      </style>
      <div class="seg" role="group" aria-label="Solid">${Object.entries(NETS).map(([k, v]) => `<button data-k="${k}">${v.name}</button>`).join('')}</div>
      <div class="split" style="margin-top:12px">
        <div><svg id="nt-s" class="nt-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Net folding into a solid. Drag to turn it.">
          <defs><filter id="nt-sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="6" flood-color="#16181f" flood-opacity=".16"/></filter>
          <radialGradient id="nt-gs"><stop offset="0" stop-color="#16181f" stop-opacity=".22"/><stop offset="1" stop-color="#16181f" stop-opacity="0"/></radialGradient></defs>
          <ellipse id="nt-shadow" cx="${W / 2}" cy="${H - 46}" rx="170" ry="26" fill="url(#nt-gs)"/><g id="nt-g" filter="url(#nt-sh)"></g></svg>
          <div class="row" style="margin-top:10px"><button class="pri" id="nt-go">Fold up</button><span class="note">Drag the picture to turn it.</span></div>
          <label class="nt-fold" for="nt-t">Fold <input type="range" id="nt-t" min="0" max="100" value="0"></label></div>
        <div class="panel">
          <div id="nt-dims"></div>
          <p class="nt-tot" id="nt-tot" aria-live="polite"></p>
          <div class="scroll"><table class="nt-tab"><thead><tr><th>Face from the net</th><th>Area</th></tr></thead><tbody id="nt-tb"></tbody></table></div>
          <p class="note" id="nt-n"></p>
          <div class="card"><b>Challenge</b><p id="nt-q">Press New challenge.</p>
            <label for="nt-a">Your answer</label><input id="nt-a" inputmode="decimal" autocomplete="off">
            <div class="row"><button class="pri" id="nt-new">New challenge</button>${TT.levelSel('nt')}<button id="nt-chk">Check</button></div>
            <p id="nt-r" aria-live="polite"></p></div>
        </div></div>`;
      const $ = id => el.querySelector('#' + id), G = $('nt-g'), svg = $('nt-s');
      const st = { solid: 'cuboid', d: {}, t: 0, yaw: -0.55, pitch: 0.62 };
      let faces = [], scale = 1, run = 0, cen = [0, 0];
      const light = (() => { const v = [-0.4, -0.5, 0.75], L = Math.hypot(...v); return v.map(x => x / L); })();
      const render = () => {
        const P = TT.netFold(faces, st.t), cy = Math.cos(st.yaw), sy = Math.sin(st.yaw), cp = Math.cos(st.pitch), sp = Math.sin(st.pitch);
        let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
        P.flat().forEach(p => p.forEach((v, i) => { mn[i] = Math.min(mn[i], v); mx[i] = Math.max(mx[i], v); }));
        const c = [(mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, mn[2]];
        const view = p => { const x = p[0] - c[0], y = p[1] - c[1], z = p[2] - c[2], X = x * cy - y * sy, Y = x * sy + y * cy;
          return [W / 2 + X * scale, H / 2 + 40 - (Y * sp + z * cp) * scale + (mx[2] - mn[2]) * cp * scale / 2, Y * cp - z * sp]; };
        const polys = P.map((pts, i) => {
          const F = faces[i], q = pts.map(view);
          const a = pts[0], b = pts[1], e = pts[2], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [e[0] - a[0], e[1] - a[1], e[2] - a[2]];
          let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const nl = Math.hypot(...n) || 1; n = n.map(x => x / nl);
          const lit = Math.abs(n[0] * light[0] + n[1] * light[1] + n[2] * light[2]);
          const depth = q.reduce((s, p) => s + p[2], 0) / q.length;
          return { F, q, depth, lit, i };
        }).sort((A, B) => B.depth - A.depth);
        const label = (F, q) => { if (!F.name) return ''; const m = q.reduce((s, p) => [s[0] + p[0] / q.length, s[1] + p[1] / q.length], [0, 0]);
          return `<text x="${m[0].toFixed(1)}" y="${(m[1] + 4).toFixed(1)}" class="nt-lab">${F.name}</text>`; };
        G.innerHTML = polys.map(({ F, q, lit }) => {
          const col = `hsl(${F.hue} ${F.hue === 42 ? 90 : 62}% ${44 + lit * 30}%)`, d = 'M' + q.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';
          if (!F.strip) return `<path d="${d}" fill="${col}" stroke="#16181f" stroke-opacity=".55" stroke-width="1.6" stroke-linejoin="round"/>` + label(F, q);
          const e = (i, j) => `M${q[i][0].toFixed(1)} ${q[i][1].toFixed(1)}L${q[j][0].toFixed(1)} ${q[j][1].toFixed(1)}`;
          return `<path d="${d}" fill="${col}" stroke="${col}" stroke-width="1"/><path d="${e(0, 1) + e(2, 3) + (F.first ? e(3, 0) : '') + (F.last ? e(1, 2) : '')}" stroke="#16181f" stroke-opacity=".55" stroke-width="1.6" fill="none"/>` + label(F, q);
        }).join('');
        $('nt-shadow').setAttribute('rx', (120 + 70 * st.t).toFixed(0));
        $('nt-t').value = Math.round(st.t * 100);
        $('nt-go').textContent = st.t > 0.5 ? 'Unfold' : 'Fold up';
      };
      const info = () => {
        const S = NETS[st.solid], d = st.d;
        $('nt-dims').innerHTML = `<b>Dimensions (cm)</b>` + S.dims.map(([k, lab]) => `<div class="stepper"><span>${lab}</span><button data-dk="${k}" data-dd="-1" aria-label="Less ${lab}">−</button><b>${d[k]}</b><button data-dk="${k}" data-dd="1" aria-label="More ${lab}">+</button></div>`).join('');
        $('nt-dims').querySelectorAll('[data-dk]').forEach(btn => btn.onclick = () => {
          const k = btn.dataset.dk; let v = Math.max(1, Math.min(12, d[k] + +btn.dataset.dd));
          if (st.solid === 'pyramid' && k === 'l' && v <= d.b / 2) return;
          d[k] = v; if (st.solid === 'pyramid' && d.l <= d.b / 2) d.l = Math.floor(d.b / 2) + 1;
          build();
        });
        const sa = TT.netSA(st.solid, d);
        $('nt-tb').innerHTML = sa.faces.map(f => `<tr><td>${f.n > 1 ? f.n + ' × ' : ''}${f.name}<br><span class="note">${f.n > 1 ? f.n + ' × ' : ''}(${f.how})</span></td><td class="mono">${r(f.area * f.n)} cm²</td></tr>`).join('');
        $('nt-tot').textContent = `Surface area = ${r(sa.total)} cm²`;
        $('nt-n').textContent = {
          cube: 'A cube has 6 identical square faces, so surface area = 6 × side².',
          cuboid: 'Opposite faces of a cuboid match, so surface area = 2(lb + lh + bh).',
          prism: `The net has 2 triangles and 3 rectangles. Each rectangle is as long as the prism; their widths go round the triangle: ${d.b} + ${d.t} + ${r(Math.hypot(d.b, d.t))} cm.`,
          pyramid: `1 square and 4 identical triangles. The slant height ${d.l} cm is the height of each triangle; the pyramid's vertical height is √(${d.l}² − ${d.b / 2}²) = ${r(Math.sqrt(d.l * d.l - d.b * d.b / 4))} cm.`,
          cylinder: 'Unroll the curved surface and it is a rectangle: its length is the circumference 2πr and its width is the height. Surface area = 2πr² + 2πrh (π = 3.142 gives a similar answer).'
        }[st.solid];
      };
      const build = () => {
        faces = TT.netFaces(st.solid, st.d);
        const xs = faces.flatMap(f => f.pts.map(p => p[0])), ys = faces.flatMap(f => f.pts.map(p => p[1]));
        scale = 330 / Math.max(Math.max(...xs) - Math.min(...xs), (Math.max(...ys) - Math.min(...ys)) * 0.8);
        info(); render();
      };
      const animateTo = target => {
        const tok = ++run, from = st.t, t0 = performance.now(), dur = still ? 0 : 1700;
        const go = now => {
          if (!el.isConnected || tok !== run) return;
          const k = dur ? Math.min(1, (now - t0) / dur) : 1, e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
          st.t = from + (target - from) * e; if (!still) st.yaw += 0.004; render();
          if (k < 1) requestAnimationFrame(go);
        };
        requestAnimationFrame(go);
      };
      const choose = k => {
        st.solid = k; st.d = Object.fromEntries(NETS[k].dims.map(([n, , v]) => [n, v])); st.t = 0; run++;
        el.querySelectorAll('[data-k]').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
        build(); animateTo(1);
      };
      el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => choose(b.dataset.k));
      $('nt-go').onclick = () => animateTo(st.t > 0.5 ? 0 : 1);
      $('nt-t').oninput = e => { run++; st.t = e.target.value / 100; render(); };
      let drag = null;
      svg.onpointerdown = e => { drag = [e.clientX, e.clientY, st.yaw, st.pitch]; svg.setPointerCapture(e.pointerId); };
      svg.onpointermove = e => { if (!drag) return; st.yaw = drag[2] + (e.clientX - drag[0]) * 0.01; st.pitch = Math.max(0.15, Math.min(1.45, drag[3] + (e.clientY - drag[1]) * 0.006)); render(); };
      svg.onpointerup = svg.onpointercancel = () => drag = null;
      let ch = null;
      $('nt-new').onclick = () => { ch = TT.netQ.make(TT.level('nt')); $('nt-q').textContent = ch.q; $('nt-a').value = ''; $('nt-r').textContent = ''; };
      $('nt-chk').onclick = () => {
        if (!ch) return; const ok = TT.netQ.isRight(ch, $('nt-a').value);
        $('nt-r').className = ok ? 'ok' : 'bad'; $('nt-r').textContent = ok ? 'Correct! ' + ch.why : 'Not yet. ' + ch.hint;
      };
      choose('cuboid');
    }
  };
})(globalThis.TT = globalThis.TT || {});
