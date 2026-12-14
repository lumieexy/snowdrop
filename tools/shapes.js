(TT => {
  // [sides, lines of symmetry, pairs of parallel sides, sides, angles, more]
  const SP = {
    square: [4, 4, 2, 'All 4 sides are equal.', 'All 4 angles are right angles (90°).', 'Diagonals are equal and cross at right angles. A square is a special rectangle and a special rhombus.'],
    rectangle: [4, 2, 2, 'Opposite sides are equal.', 'All 4 angles are right angles (90°).', 'Diagonals are equal and cut each other in half.'],
    rhombus: [4, 2, 2, 'All 4 sides are equal.', 'Opposite angles are equal.', 'Diagonals cross at right angles. A rhombus is a special parallelogram.'],
    parallelogram: [4, 0, 2, 'Opposite sides are equal.', 'Opposite angles are equal; angles next to each other add up to 180°.', 'Diagonals cut each other in half.'],
    trapezium: [4, 0, 1, 'The sides need not be equal.', 'The two angles along each slanted side add up to 180°.', 'Exactly 1 pair of parallel sides. (An isosceles trapezium has 1 line of symmetry.)'],
    kite: [4, 1, 0, '2 pairs of equal sides, each pair next to each other.', 'One pair of opposite angles is equal.', 'Diagonals cross at right angles.'],
    'equilateral triangle': [3, 3, 0, 'All 3 sides are equal.', 'All 3 angles are 60°.', 'It is also isosceles.'],
    'isosceles triangle': [3, 1, 0, '2 sides are equal.', 'The 2 angles opposite the equal sides are equal.', 'The line of symmetry goes through the top corner.'],
    'scalene triangle': [3, 0, 0, 'No sides are equal.', 'No angles are equal.', 'Most triangles are scalene.'],
    'right-angled triangle': [3, 0, 0, 'The longest side is opposite the right angle.', 'One angle is 90°; the other two add up to 90°.', 'A right-angled isosceles triangle has 1 line of symmetry.']
  };
  TT.shapeProps = name => {
    const p = SP[name]; if (!p) throw new Error('unknown shape: ' + name);
    return { name, sides: p[0], symmetry: p[1], parallelPairs: p[2], equalSides: p[3], angles: p[4], more: p[5], angleSum: (p[0] - 2) * 180 };
  };
  // Singapore primary convention for curved solids: a curved surface counts as a face.
  const SO = { cube: [6, 12, 8, '6 equal square faces'], cuboid: [6, 12, 8, '6 rectangular faces; opposite faces are equal'], 'triangular prism': [5, 9, 6, '2 triangles + 3 rectangles'], 'square pyramid': [5, 8, 5, '1 square base + 4 triangles'], cylinder: [3, 2, 0, '2 flat circles + 1 curved face'], cone: [2, 1, 1, '1 flat circle + 1 curved face'], sphere: [1, 0, 0, '1 curved face'] };
  TT.solidInfo = name => { const s = SO[name]; if (!s) throw new Error('unknown solid: ' + name); return { faces: s[0], edges: s[1], vertices: s[2], about: s[3] }; };
  TT.cuboidVolume = (l, w, h) => l * w * h;

  // Challenge questions: lvl 1 Easy, 2 Medium (the original set), 3 Hard. { q, ans, why?, hint?, kind?, p? }
  const an = s => (/^[aeiou]/.test(s) ? 'an ' : 'a ') + s;
  TT.shapesQ = {
    make(lvl) {
      if (lvl === 1) {
        const t = TT.pick(['fev', 'sym', 'sides', 'cube']);
        if (t === 'fev') { const s = TT.pick(['cube', 'cuboid']), k = TT.pick(['faces', 'edges', 'vertices']); return { q: `How many ${k} does a ${s} have?`, ans: TT.solidInfo(s)[k] }; }
        if (t === 'sym') { const s = TT.pick(['square', 'rectangle', 'equilateral triangle', 'kite']); return { q: `How many lines of symmetry does ${an(s)} have?`, ans: TT.shapeProps(s).symmetry }; }
        if (t === 'sides') { const s = TT.pick(Object.keys(SP)); return { q: `How many sides does ${an(s)} have?`, ans: TT.shapeProps(s).sides }; }
        const e = TT.rint(1, 5); return { q: `A cube has edges ${e} cm long. What is its volume in cm³?`, ans: e ** 3, why: `${e} × ${e} × ${e} = ${e ** 3} cm³.` };
      }
      if (lvl !== 3) {
        const t = TT.pick(['fev', 'sym', 'par', 'vol']);
        if (t === 'fev') { const s = TT.pick(Object.keys(SO)), k = TT.pick(['faces', 'edges', 'vertices']); return { q: `How many ${k} does a ${s} have?`, ans: TT.solidInfo(s)[k] }; }
        if (t === 'sym') { const s = TT.pick(Object.keys(SP)); return { q: `How many lines of symmetry does ${an(s)} have?`, ans: TT.shapeProps(s).symmetry }; }
        if (t === 'par') { const s = TT.pick(Object.keys(SP).slice(0, 6)); return { q: `How many pairs of parallel sides does a ${s} have?`, ans: TT.shapeProps(s).parallelPairs }; }
        const l = TT.rint(2, 9), w = TT.rint(2, 8), h = TT.rint(2, 7);
        return { q: `A cuboid is ${l} cm long, ${w} cm wide and ${h} cm high. What is its volume in cm³?`, ans: TT.cuboidVolume(l, w, h) };
      }
      const kind = TT.pick(['interior', 'exterior', 'height', 'tank', 'prism', 'surface']);
      const NG = { 5: 'pentagon', 6: 'hexagon', 8: 'octagon', 9: 'nonagon', 10: 'decagon', 12: '12-sided polygon' };
      if (kind === 'interior') { const n = TT.pick([5, 6, 8, 9, 10, 12]), a = 180 * (n - 2) / n;
        return { kind, p: { n }, q: `What is the size of each interior angle of a regular ${NG[n]}, in degrees?`, ans: a, why: `Angle sum = (${n} − 2) × 180° = ${180 * (n - 2)}°, and ${180 * (n - 2)}° ÷ ${n} = ${a}°.`, hint: 'Angle sum of an n-sided polygon = (n − 2) × 180°. A regular polygon shares it equally.' }; }
      if (kind === 'exterior') { const n = TT.pick([5, 6, 8, 9, 10, 12, 15, 18, 20, 24, 36]), e = 360 / n;
        return { kind, p: { e }, q: `Each exterior angle of a regular polygon is ${e}°. How many sides does it have?`, ans: n, why: `Exterior angles add up to 360°, so 360° ÷ ${e}° = ${n} sides.`, hint: 'The exterior angles of any polygon add up to 360°.' }; }
      if (kind === 'height') { const l = TT.rint(4, 15), w = TT.rint(3, 12), h = TT.rint(2, 12), V = l * w * h;
        return { kind, p: { V, l, w }, q: `A cuboid has a volume of ${V} cm³. Its base is ${l} cm by ${w} cm. What is its height in cm?`, ans: h, why: `Height = ${V} ÷ (${l} × ${w}) = ${V} ÷ ${l * w} = ${h} cm.`, hint: 'Volume = length × breadth × height, so height = volume ÷ base area.' }; }
      if (kind === 'tank') { const l = TT.pick([20, 30, 40, 50, 60]), w = TT.pick([20, 25, 30, 40]), h = TT.pick([20, 30, 40, 50]), f = TT.pick([[1, 2], [1, 4], [3, 4], [2, 5], [3, 5]]);
        const L = Math.round(l * w * h * f[0] / f[1]) / 1000;
        return { kind, p: { l, w, h, f }, q: `A rectangular tank is ${l} cm long, ${w} cm wide and ${h} cm high. It is ${f[0]}/${f[1]} full of water. How many litres of water are in it?`, ans: L,
          why: `${l} × ${w} × ${h} = ${l * w * h} cm³; × ${f[0]}/${f[1]} = ${L * 1000} cm³ = ${L} ℓ (1 ℓ = 1000 cm³).`, hint: 'Find the volume of the tank, take the fraction, then divide by 1000 to change cm³ to litres.' }; }
      if (kind === 'prism') { const n = TT.rint(5, 12), pyr = Math.random() < .5, k = TT.pick(['faces', 'edges', 'vertices']);
        const ans = pyr ? { faces: n + 1, edges: 2 * n, vertices: n + 1 }[k] : { faces: n + 2, edges: 3 * n, vertices: 2 * n }[k];
        return { kind, p: { n, pyr, k }, q: `A ${pyr ? 'pyramid' : 'prism'} has a base with ${n} sides. How many ${k} does it have?`, ans,
          why: pyr ? `Base ${n} + apex 1 vertices; ${n} base edges + ${n} slant edges; ${n} triangles + 1 base.` : `Two ${n}-sided ends: ${2 * n} vertices, ${n} + ${n} + ${n} edges, ${n} rectangles + 2 ends.`, hint: `Sketch it: think about the base, then what joins to it.` }; }
      const l = TT.rint(3, 12), w = TT.rint(2, 10), h = TT.rint(2, 9), S = 2 * (l * w + l * h + w * h);
      return { kind, p: { l, w, h }, q: `A closed cuboid is ${l} cm by ${w} cm by ${h} cm. What is its total surface area in cm²?`, ans: S, why: `2 × (${l}×${w} + ${l}×${h} + ${w}×${h}) = 2 × ${S / 2} = ${S} cm².`, hint: 'A cuboid has 3 pairs of equal rectangular faces. Add one of each pair, then double.' };
    },
    isRight: (c, s) => { s = String(s).trim(); return s !== '' && Math.abs(Number(s) - c.ans) < 1e-9; }
  };

  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]], add = (p, q, k = 1) => [p[0] + q[0] * k, p[1] + q[1] * k], unit = v => { const L = Math.hypot(v[0], v[1]); return [v[0] / L, v[1] / L]; };
  TT.reflectPt = (p, c, u) => { const v = sub(p, c), d = v[0] * u[0] + v[1] * u[1]; return [c[0] + 2 * d * u[0] - v[0], c[1] + 2 * d * u[1] - v[1]]; };
  // Lines of symmetry of a polygon: each passes through the vertex centroid and a vertex or an edge midpoint.
  TT.symmetryLines = pts => {
    const n = pts.length, c = [pts.reduce((s, p) => s + p[0], 0) / n, pts.reduce((s, p) => s + p[1], 0) / n], out = [];
    for (const q of pts.concat(pts.map((p, i) => [(p[0] + pts[(i + 1) % n][0]) / 2, (p[1] + pts[(i + 1) % n][1]) / 2]))) {
      const v = sub(q, c); if (Math.hypot(...v) < 1e-9) continue;
      const u = unit(v), ang = (Math.atan2(u[1], u[0]) * 180 / Math.PI + 180) % 180;
      if (out.some(o => Math.min(Math.abs(o.ang - ang), 180 - Math.abs(o.ang - ang)) < .5)) continue;
      if (pts.every(p => { const r = TT.reflectPt(p, c, u); return pts.some(s => Math.hypot(s[0] - r[0], s[1] - r[1]) < 1e-6); })) out.push({ c, u, ang });
    }
    return out;
  };

  // Drawings in a 400 × 300 box. t: tick marks per edge, r: right-angle corners, a: parallel arrows per edge.
  const R3 = Math.sqrt(3);
  const G = {
    square: { p: [[120, 60], [280, 60], [280, 220], [120, 220]], t: [1, 1, 1, 1], r: [0, 1, 2, 3], a: [1, 2, 1, 2] },
    rectangle: { p: [[70, 80], [330, 80], [330, 220], [70, 220]], t: [1, 2, 1, 2], r: [0, 1, 2, 3], a: [1, 2, 1, 2] },
    rhombus: { p: [[200, 30], [300, 150], [200, 270], [100, 150]], t: [1, 1, 1, 1], a: [1, 2, 1, 2] },
    parallelogram: { p: [[130, 70], [340, 70], [270, 230], [60, 230]], t: [1, 2, 1, 2], a: [1, 2, 1, 2] },
    trapezium: { p: [[110, 70], [250, 70], [340, 230], [60, 230]], a: [1, 0, 1, 0] },
    kite: { p: [[200, 30], [290, 110], [200, 270], [110, 110]], t: [1, 2, 2, 1] },
    'equilateral triangle': { p: [[200, 50], [300, 50 + 100 * R3], [100, 50 + 100 * R3]], t: [1, 1, 1] },
    'isosceles triangle': { p: [[200, 40], [280, 250], [120, 250]], t: [1, 0, 1] },
    'scalene triangle': { p: [[150, 50], [330, 240], [70, 200]] },
    'right-angled triangle': { p: [[100, 50], [100, 250], [330, 250]], r: [1] },
    'regular hexagon': { p: [0, 1, 2, 3, 4, 5].map(k => [200 + 120 * Math.cos(k * Math.PI / 3), 150 + 120 * Math.sin(k * Math.PI / 3)]), t: [1, 1, 1, 1, 1, 1] }
  };

  // ---- Nets: faces in a flat plane; each folds about the edge it shares with its parent by `ang` degrees ----
  const box = (l, w, h) => [
    { p: [[0, 0], [l, 0], [l, w], [0, w]], par: -1, c: 0 }, { p: [[0, -h], [l, -h], [l, 0], [0, 0]], par: 0, ang: 90, c: 1 },
    { p: [[0, w], [l, w], [l, w + h], [0, w + h]], par: 0, ang: 90, c: 1 }, { p: [[-h, 0], [0, 0], [0, w], [-h, w]], par: 0, ang: 90, c: 2 },
    { p: [[l, 0], [l + h, 0], [l + h, w], [l, w]], par: 0, ang: 90, c: 2 }, { p: [[0, w + h], [l, w + h], [l, 2 * w + h], [0, 2 * w + h]], par: 2, ang: 90, c: 0 }];
  const PYR = 180 - Math.acos(1 / R3) * 180 / Math.PI; // equilateral side faces meet the base at acos(1/√3)
  const cyl = () => {
    const n = 24, a = 2 * Math.sin(Math.PI / n), yT = Math.cos(Math.PI / n), hg = 2.4, x0 = -a / 2;
    const ngon = (cy, s) => Array.from({ length: n }, (_, k) => [Math.cos(s + k * 2 * Math.PI / n), cy + Math.sin(s + k * 2 * Math.PI / n)]);
    const F = [{ p: ngon(0, Math.PI / 2 + Math.PI / n), par: -1, c: 0 }];
    for (let k = 0; k < n; k++) F.push({ p: [[x0 + k * a, yT], [x0 + (k + 1) * a, yT], [x0 + (k + 1) * a, yT + hg], [x0 + k * a, yT + hg]], par: k, ang: k ? 360 / n : 90, c: 1, curved: 1 });
    F.push({ p: ngon(2 * yT + hg, -Math.PI / 2 + Math.PI / n), par: 1, ang: 90, c: 0 });
    return F;
  };
  const NETS = {
    cube: () => box(2, 2, 2), cuboid: () => box(3, 2, 1.4),
    'triangular prism': () => [{ p: [[0, 0], [3, 0], [3, 2], [0, 2]], par: -1, c: 1 }, { p: [[0, -2], [3, -2], [3, 0], [0, 0]], par: 0, ang: 120, c: 1 }, { p: [[0, 2], [3, 2], [3, 4], [0, 4]], par: 0, ang: 120, c: 1 },
      { p: [[0, 0], [0, 2], [-R3, 1]], par: 0, ang: 90, c: 0 }, { p: [[3, 0], [3 + R3, 1], [3, 2]], par: 0, ang: 90, c: 0 }],
    'square pyramid': () => [{ p: [[0, 0], [2, 0], [2, 2], [0, 2]], par: -1, c: 1 }, { p: [[0, 0], [2, 0], [1, -R3]], par: 0, ang: PYR, c: 0 }, { p: [[2, 0], [2, 2], [2 + R3, 1]], par: 0, ang: PYR, c: 2 },
      { p: [[2, 2], [0, 2], [1, 2 + R3]], par: 0, ang: PYR, c: 0 }, { p: [[0, 2], [0, 0], [-R3, 1]], par: 0, ang: PYR, c: 2 }],
    cylinder: cyl
  };
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1e-6;
  const hinge = (f, par) => { for (let i = 0; i < f.p.length; i++) { const a = f.p[i], b = f.p[(i + 1) % f.p.length]; if (par.p.some(q => near(q, a)) && par.p.some(q => near(q, b))) return [a, b]; } };
  // 3D points of every face with each fold at t × its full angle (Rodrigues rotation, composed up to the root).
  TT.foldNet = (F, t) => {
    const rot = F.map(f => {
      if (f.par < 0) return null;
      const [a, b] = hinge(f, F[f.par]), c = f.p.reduce((s, p) => [s[0] + p[0] / f.p.length, s[1] + p[1] / f.p.length], [0, 0]), n = sub(c, a);
      let u = unit(sub(b, a)); if (u[0] * n[1] - u[1] * n[0] < 0) u = [-u[0], -u[1]];
      return { a, u: [u[0], u[1], 0], ang: f.ang * t * Math.PI / 180 };
    });
    const ap = (r, q) => {
      const v = [q[0] - r.a[0], q[1] - r.a[1], q[2]], u = r.u, c = Math.cos(r.ang), s = Math.sin(r.ang), d = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      const x = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], o = [r.a[0], r.a[1], 0];
      return [0, 1, 2].map(i => o[i] + v[i] * c + x[i] * s + u[i] * d * (1 - c));
    };
    return F.map((f, i) => f.p.map(p => { let q = [p[0], p[1], 0]; for (let j = i; F[j].par >= 0; j = F[j].par) q = ap(rot[j], q); return q; }));
  };

  TT.tools.shapes = {
    name: 'Shapes & solids', subject: 'Maths', level: 'P1–Sec 2',
    blurb: 'Properties of 2D shapes, lines of symmetry, tessellations, 3D solids with folding nets, and volume with unit cubes.',
    mount(el) {
      const W = 400, H = 300, MODES = { props: '2D shapes', sym: 'Symmetry', tess: 'Tessellation', solid: '3D solids', vol: 'Volume' };
      const COL = ['#ffd23f', '#7d96ff', '#4fd19a', '#ff8fa3'];
      let mode = 'props', shape = 'square', showSym = false, symShape = 'rectangle', mir = [[60, 40], [340, 260]], found = new Set(), showAll = false, drag = null;
      let tile = 'regular hexagon', tiles = 99, solid = 'cube', foldT = 1, dim = { l: 4, w: 3, h: 2 }, placed = null, ch = null;
      el.innerHTML = `<style>
.sh-svg{width:100%;display:block;background:var(--soft);border:2px solid var(--line);border-radius:16px;touch-action:none;color:var(--ink);user-select:none;-webkit-user-select:none}
.sh-svg .sh-shape{fill:rgba(47,84,235,.3);stroke:var(--ink);stroke-width:3;stroke-linejoin:round}
.sh-svg .sh-mk{stroke:var(--ink);stroke-width:2.5;fill:none}
.sh-svg .sh-ra{stroke:var(--red);stroke-width:2.5;fill:none}
.sh-svg .sh-ar{stroke:var(--blue);stroke-width:3;fill:none;stroke-linecap:round;stroke-linejoin:round}
.sh-svg .sh-ax{stroke:var(--red);stroke-width:2;stroke-dasharray:8 6}
.sh-svg .sh-ghost{fill:rgba(255,204,41,.35);stroke:var(--ink);stroke-width:2;stroke-dasharray:6 5}
.sh-svg .sh-mir{stroke:var(--blue);stroke-width:3;stroke-dasharray:12 6}.sh-svg .sh-mir.ok{stroke:var(--ok);stroke-dasharray:none}
.sh-svg .sh-hd{fill:var(--sun);stroke:#14161f;stroke-width:3;cursor:grab}
.sh-svg .sh-f{stroke:#14161f;stroke-width:2;stroke-linejoin:round}.sh-svg .sh-c{stroke-width:.4}
.sh-svg .sh-gap{fill:var(--red);opacity:.7}
.sh-svg .sh-dash{fill:none;stroke:var(--ink);stroke-width:2;stroke-dasharray:5 5}.sh-svg .sh-line{fill:none;stroke:var(--ink);stroke-width:2.5}
</style>
      <div class="split">
        <svg id="sh-svg" class="sh-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Shape diagram"></svg>
        <div class="panel">
          <div class="seg" role="group" aria-label="Topic">${Object.entries(MODES).map(([k, v]) => `<button data-m="${k}">${v}</button>`).join('')}</div>
          <div id="sh-opts"></div>
          <div class="big" id="sh-big" aria-live="polite"></div>
          <ul class="facts" id="sh-facts"></ul>
          <p class="note" id="sh-note"></p>
          <div class="card"><b>Challenge</b><p id="sh-q">Press New challenge.</p>
            <label for="sh-a">Your answer</label><input id="sh-a" inputmode="decimal" autocomplete="off">
            <div class="row"><button class="pri" id="sh-new">New challenge</button>${TT.levelSel('sh')}<button id="sh-chk">Check</button></div>
            <p id="sh-r" aria-live="polite"></p></div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), svg = $('sh-svg');
      const seg = (p, q, cls) => `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" class="${cls}"/>`;
      const pg = (pts, cls, st = '') => `<polygon points="${pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" class="${cls}" style="${st}"/>`;
      const out = (big, facts, note) => { $('sh-big').textContent = big; $('sh-facts').innerHTML = facts.map(x => `<li>${x}</li>`).join(''); $('sh-note').textContent = note; };
      const chips = (list, cur, attr) => `<div class="chips row">${list.map(k => `<button class="chip" data-${attr}="${k}" aria-pressed="${k === cur}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>`;
      const axisLine = l => seg(add(l.c, l.u, -400), add(l.c, l.u, 400), 'sh-ax');

      // ---- 2D properties ----
      const marks = s => {
        const p = s.p, n = p.length; let o = '';
        for (let i = 0; i < n; i++) {
          const a = p[i], b = p[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], u = unit(sub(b, a)), nr = [-u[1], u[0]], nt = s.t?.[i] || 0, na = s.a?.[i] || 0;
          for (let k = 0; k < nt; k++) { const c = add(m, u, (k - (nt - 1) / 2) * 7); o += seg(add(c, nr, -8), add(c, nr, 8), 'sh-mk'); }
          const d = i >= 2 ? [-u[0], -u[1]] : u; // opposite sides run the other way round the shape
          for (let k = 0; k < na; k++) { const tip = add(add(m, u, 26), d, k * 8); o += `<polyline points="${add(add(tip, d, -8), nr, 6).join(',')} ${tip.join(',')} ${add(add(tip, d, -8), nr, -6).join(',')}" class="sh-ar"/>`; }
        }
        for (const i of s.r || []) { const v = p[i], u1 = unit(sub(p[(i + n - 1) % n], v)), u2 = unit(sub(p[(i + 1) % n], v)), c1 = add(v, u1, 14); o += `<polyline points="${c1.join(',')} ${add(c1, u2, 14).join(',')} ${add(v, u2, 14).join(',')}" class="sh-ra"/>`; }
        return o;
      };
      const dProps = () => {
        const s = G[shape], P = TT.shapeProps(shape);
        svg.innerHTML = pg(s.p, 'sh-shape') + marks(s) + (showSym ? TT.symmetryLines(s.p).map(axisLine).join('') : '');
        out(shape[0].toUpperCase() + shape.slice(1), [`${P.sides} sides and ${P.sides} corners (vertices)`, P.equalSides, P.angles, `Angles add up to ${P.angleSum}°`, `Pairs of parallel sides: ${P.parallelPairs}`, `Lines of symmetry: ${P.symmetry}`, P.more],
          'Sides with the same number of tick marks are equal. Matching arrows show parallel sides. A small square marks a right angle.');
      };

      // ---- Symmetry with a draggable mirror line ----
      const symMatch = () => {
        const s = G[symShape], ax = TT.symmetryLines(s.p), u = unit(sub(mir[1], mir[0]));
        return { ax, u, hit: ax.findIndex(l => { const d = Math.abs((l.c[0] - mir[0][0]) * u[1] - (l.c[1] - mir[0][1]) * u[0]), da = Math.abs(l.u[0] * u[1] - l.u[1] * u[0]); return d < 10 && da < Math.sin(6 * Math.PI / 180); }) };
      };
      const dSym = () => {
        const s = G[symShape], { ax, u, hit } = symMatch();
        if (hit >= 0) found.add(hit);
        svg.innerHTML = pg(s.p, 'sh-shape') + (showAll ? ax.map(axisLine).join('') : '') + pg(s.p.map(p => TT.reflectPt(p, mir[0], u)), 'sh-ghost')
          + seg(add(mir[0], u, -600), add(mir[1], u, 600), 'sh-mir' + (hit >= 0 ? ' ok' : '')) + mir.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="13" class="sh-hd"/>`).join('');
        out(hit >= 0 ? 'Yes! A line of symmetry' : 'Not a line of symmetry', [`Lines found: ${found.size} of ${ax.length}`, hit >= 0 ? 'The reflection (dashed) lands exactly on the shape: each half is the mirror image of the other.' : 'The dashed reflection does not land on the shape. Move the mirror line.'],
          'Drag the yellow dots to turn the mirror line, or drag the line itself to move it. It snaps when it is close to a line of symmetry.');
      };

      // ---- Tessellation ----
      const reg = (c, r, n, a0) => Array.from({ length: n }, (_, k) => [c[0] + r * Math.cos(a0 + k * 2 * Math.PI / n), c[1] + r * Math.sin(a0 + k * 2 * Math.PI / n)]);
      const TESS = {
        square: ['4 squares meet at each point: 4 × 90° = 360°.', () => { const o = []; for (let x = -50; x < 450; x += 50) for (let y = -50; y < 350; y += 50) o.push([[x, y], [x + 50, y], [x + 50, y + 50], [x, y + 50]]); return o; }],
        rectangle: ['Four 90° corners meet (90° × 4 = 360°), or two corners meet a straight edge: 90° + 90° + 180° = 360°.', () => { const o = []; for (let j = -1; j < 9; j++) for (let x = -120 + (j % 2) * 40; x < 450; x += 80) o.push([[x, j * 40], [x + 80, j * 40], [x + 80, j * 40 + 40], [x, j * 40 + 40]]); return o; }],
        'equilateral triangle': ['6 triangles meet at each point: 6 × 60° = 360°.', () => { const o = [], h = 25 * R3; for (let j = -1; j < 8; j++) for (let k = -3; k < 18; k++) { const x = k * 25, y = j * h; o.push((k + j) % 2 === 0 ? [[x, y + h], [x + 50, y + h], [x + 25, y]] : [[x, y], [x + 50, y], [x + 25, y + h]]); } return o; }],
        'regular hexagon': ['3 hexagons meet at each point: 3 × 120° = 360°. Bees use this shape!', () => { const o = [], s = 32; for (let c = -1; c < 10; c++) for (let r = -1; r < 7; r++) o.push(reg([1.5 * s * c, R3 * s * (r + (c & 1) / 2)], s, 6, 0)); return o; }],
        parallelogram: ['Angles 60° + 120° + 60° + 120° = 360° meet at each point.', () => { const o = [], h = 30 * R3; for (let j = -1; j < 8; j++) for (let x = -120 + ((j * 30) % 60 + 60) % 60 - 60; x < 450; x += 60) o.push([[x, j * h], [x + 60, j * h], [x + 90, j * h + h], [x + 30, j * h + h]]); return o; }],
        'regular pentagon': ['Each angle is 108°. 3 × 108° = 324° leaves a 36° gap (red); 4 × 108° = 432° overlaps. Regular pentagons do NOT tessellate.', null],
        'regular octagon': ['Each angle is 135°. 135° + 135° = 270°, leaving a 90° gap: squares fill it (135° + 135° + 90° = 360°). Octagons alone do NOT tessellate.', () => { const o = [], s = 36, w = s * (1 + Math.SQRT2), r = s / (2 * Math.sin(Math.PI / 8)); for (let i = -1; i < 6; i++) for (let j = -1; j < 5; j++) { o.push(reg([i * w, j * w], r, 8, Math.PI / 8)); o.push([[i * w + w / 2 - s / 2, j * w + w / 2 - s / 2], [i * w + w / 2 + s / 2, j * w + w / 2 - s / 2], [i * w + w / 2 + s / 2, j * w + w / 2 + s / 2], [i * w + w / 2 - s / 2, j * w + w / 2 + s / 2]]); } return o; }]
      };
      const dTess = () => {
        const [txt, gen] = TESS[tile]; let o = '';
        if (!gen) {
          const O = [200, 170], s = 80, ar = k => k * Math.PI / 180;
          for (let k = 0; k < 3; k++) { let p = O; const pts = []; for (let i = 0; i < 5; i++) { pts.push(p); p = add(p, [Math.cos(ar(-k * 108 - i * 72)), Math.sin(ar(-k * 108 - i * 72))], s); } o += pg(pts, 'sh-f', `fill:${COL[k]}`); }
          o += `<path d="M${O.join(' ')}L${add(O, [Math.cos(ar(-324)), Math.sin(ar(-324))], s).join(' ')}A${s} ${s} 0 0 1 ${O[0] + s} ${O[1]}Z" class="sh-gap"/>`;
        } else {
          const all = gen().map(p => ({ p, d: Math.hypot(p.reduce((a, q) => a + q[0], 0) / p.length - 200, p.reduce((a, q) => a + q[1], 0) / p.length - 150) })).sort((a, b) => a.d - b.d);
          $('sh-tn') && ($('sh-tn').max = all.length);
          all.slice(0, tiles).forEach((t, i) => { o += pg(t.p, 'sh-f', `fill:${t.p.length === 4 && tile === 'regular octagon' ? COL[3] : COL[i % 3]}`); });
        }
        svg.innerHTML = o;
        out(gen ? 'It tessellates' : 'It does not tessellate', [txt, 'A tessellation covers a flat surface with copies of a shape: no gaps and no overlaps.', 'The angles meeting at every point must add up to exactly 360°.'], 'Every triangle and every 4-sided shape tessellates. Use the slider to lay the tiles one by one.');
      };

      // ---- 3D solids ----
      const proj = q => { const yw = -0.5, e = 0.9, x = q[0] * Math.cos(yw) - q[1] * Math.sin(yw), y = q[0] * Math.sin(yw) + q[1] * Math.cos(yw); return [x, -(y * Math.sin(e) + q[2] * Math.cos(e)), q[2] * Math.sin(e) - y * Math.cos(e)]; };
      const bbox = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
      const dSolid = () => {
        const I = TT.solidInfo(solid), facts = [`Faces: ${I.faces} (${I.about})`, `Edges: ${I.edges}`, `Vertices (corners): ${I.vertices}`];
        let o = '';
        if (NETS[solid]) {
          const F = NETS[solid](), b0 = bbox(TT.foldNet(F, 0).flat().map(proj)), b1 = bbox(TT.foldNet(F, 1).flat().map(proj));
          const k = Math.min(360 / Math.max(b0[2] - b0[0], b1[2] - b1[0]), 260 / Math.max(b0[3] - b0[1], b1[3] - b1[1]));
          const cx = (b0[0] + b0[2]) / 2 * (1 - foldT) + (b1[0] + b1[2]) / 2 * foldT, cy = (b0[1] + b0[3]) / 2 * (1 - foldT) + (b1[1] + b1[3]) / 2 * foldT;
          TT.foldNet(F, foldT).map((ps, i) => { const pr = ps.map(proj); return { f: F[i], pr, d: pr.reduce((a, p) => a + p[2], 0) / pr.length }; }).sort((a, b) => a.d - b.d)
            .forEach(x => { o += pg(x.pr.map(p => [200 + (p[0] - cx) * k, 150 + (p[1] - cy) * k]), 'sh-f' + (x.f.curved ? ' sh-c' : ''), `fill:${COL[x.f.c]};fill-opacity:.88`); });
          if (solid !== 'cylinder') facts.push(`Check (Euler): faces + vertices − edges = ${I.faces} + ${I.vertices} − ${I.edges} = ${I.faces + I.vertices - I.edges}`);
        } else if (solid === 'cone') {
          o = `<path d="M40 230A70 20 0 0 1 180 230" class="sh-dash"/><path d="M40 230A70 20 0 0 0 180 230L110 60Z" class="sh-f" style="fill:${COL[1]}"/><path d="M40 230A70 20 0 0 0 180 230" class="sh-line"/>
            <path d="M290 60L${290 + 100 * Math.cos(.4 * Math.PI)} ${60 + 100 * Math.sin(.4 * Math.PI)}A100 100 0 0 1 ${290 + 100 * Math.cos(.6 * Math.PI)} ${60 + 100 * Math.sin(.6 * Math.PI)}Z" class="sh-f" style="fill:${COL[1]}"/><circle cx="290" cy="200" r="40" class="sh-f" style="fill:${COL[0]}"/>
            <text x="110" y="270" class="lbl">cone</text><text x="290" y="270" class="lbl">its net</text>`;
          facts.push('The net is a sector (part of a circle) that rolls into the curved face, plus a circle for the base.');
        } else {
          o = `<circle cx="200" cy="150" r="110" class="sh-f" style="fill:${COL[1]}"/><path d="M90 150A110 30 0 0 1 310 150" class="sh-dash"/><path d="M90 150A110 30 0 0 0 310 150" class="sh-line"/>`;
          facts.push('A sphere has no flat faces, no edges and no vertices, and no net: it cannot be flattened without stretching.');
        }
        svg.innerHTML = o;
        out(solid[0].toUpperCase() + solid.slice(1), facts, NETS[solid] ? 'Drag the slider to fold and unfold the net. A net is a flat shape that folds up into the solid.' : 'Curved solids roll rather than fold.');
      };

      // ---- Volume with unit cubes (isometric) ----
      const dVol = () => {
        const { l, w, h } = dim, V = TT.cuboidVolume(l, w, h), n = placed == null ? V : Math.min(placed, V), s = 22, c30 = Math.cos(Math.PI / 6);
        const P = (x, y, z) => [200 + (x - y) * s * c30, 140 + (x + y) * s / 2 - z * s + (h - 2) * s / 2 - (l + w - 6) * s / 4];
        const cubes = []; for (let z = 0; z < h; z++) for (let y = 0; y < w; y++) for (let x = 0; x < l; x++) cubes.push([x, y, z]);
        let o = '';
        const shell = [[0, 0, 0], [l, 0, 0], [l, w, 0], [0, w, 0]], up = shell.map(p => [p[0], p[1], h]);
        shell.forEach((p, i) => { o += seg(P(...p), P(...shell[(i + 1) % 4]), 'sh-dash') + seg(P(...p), P(...up[i]), 'sh-dash'); });
        cubes.slice(0, n).sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]).forEach(([x, y, z]) => {
          const tint = z % 2 ? ['#ffe58a', '#ffcc29', '#d9a400'] : ['#b9c6ff', '#7d96ff', '#4e68d6'];
          o += pg([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], 'sh-f', `fill:${tint[0]};stroke-width:1`)
            + pg([P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)], 'sh-f', `fill:${tint[1]};stroke-width:1`)
            + pg([P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], 'sh-f', `fill:${tint[2]};stroke-width:1`);
        });
        up.forEach((p, i) => { o += seg(P(...p), P(...up[(i + 1) % 4]), 'sh-dash'); });
        svg.innerHTML = o;
        $('sh-pn') && ($('sh-pn').max = V, $('sh-pn').value = n, $('sh-pv').textContent = n);
        out(`Volume = ${l} × ${w} × ${h} = ${V} cm³`, [`Each layer has ${l} × ${w} = ${l * w} cubes.`, `There are ${h} layers, so ${l * w} × ${h} = ${V} cubes.`, 'Each unit cube is 1 cm × 1 cm × 1 cm = 1 cm³.', n < V ? `Cubes placed so far: ${n} of ${V}.` : 'The box is full.'],
          'Volume is the space a solid takes up. For a cuboid: length × breadth × height. Layers alternate colour so you can count them.');
      };

      const draw = () => ({ props: dProps, sym: dSym, tess: dTess, solid: dSolid, vol: dVol })[mode]();
      const opts = () => {
        const o = $('sh-opts');
        if (mode === 'props') o.innerHTML = chips(Object.keys(SP), shape, 's') + `<label><input type="checkbox" id="sh-ss" ${showSym ? 'checked' : ''}> Show lines of symmetry</label>`;
        if (mode === 'sym') o.innerHTML = chips(Object.keys(G), symShape, 'y') + `<div class="row"><button id="sh-all" aria-pressed="${showAll}">Show all lines</button></div>`;
        if (mode === 'tess') o.innerHTML = chips(Object.keys(TESS), tile, 't') + (TESS[tile][1] ? `<label for="sh-tn">Tiles placed</label><input type="range" id="sh-tn" min="1" max="200" value="${tiles}">` : '');
        if (mode === 'solid') o.innerHTML = chips(Object.keys(SO), solid, 'o') + (NETS[solid] ? `<label for="sh-fd">Fold the net <b id="sh-fv">${Math.round(foldT * 100)}</b>%</label><input type="range" id="sh-fd" min="0" max="100" value="${foldT * 100}">` : '');
        if (mode === 'vol') o.innerHTML = ['l', 'w', 'h'].map(k => `<div class="stepper"><span>${{ l: 'Length', w: 'Breadth', h: 'Height' }[k]}</span><button data-d="${k}-" aria-label="less">−</button><b>${dim[k]}</b><button data-d="${k}+" aria-label="more">+</button></div>`).join('')
          + `<label for="sh-pn">Cubes placed <b id="sh-pv"></b></label><input type="range" id="sh-pn" min="0" max="${TT.cuboidVolume(dim.l, dim.w, dim.h)}">`;
      };
      const setMode = m => { mode = m; el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m)); opts(); draw(); };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => setMode(b.dataset.m));
      $('sh-opts').addEventListener('click', e => {
        const b = e.target.closest('button'), d = b?.dataset; if (!b) return;
        if (d.s) shape = d.s; else if (d.y) { symShape = d.y; found = new Set(); } else if (d.t) { tile = d.t; tiles = 200; } else if (d.o) solid = d.o;
        else if (b.id === 'sh-all') showAll = !showAll;
        else if (d.d) { const k = d.d[0]; dim[k] = Math.max(1, Math.min(6, dim[k] + (d.d[1] === '+' ? 1 : -1))); placed = null; }
        else return;
        opts(); draw();
      });
      $('sh-opts').addEventListener('input', e => {
        const t = e.target;
        if (t.id === 'sh-ss') showSym = t.checked;
        if (t.id === 'sh-tn') tiles = +t.value;
        if (t.id === 'sh-fd') { foldT = t.value / 100; $('sh-fv').textContent = t.value; }
        if (t.id === 'sh-pn') placed = +t.value;
        draw();
      });

      const pos = e => { const b = svg.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; };
      svg.addEventListener('pointerdown', e => {
        if (mode !== 'sym') return;
        const p = pos(e), i = mir.findIndex(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 30), u = unit(sub(mir[1], mir[0]));
        if (i >= 0) drag = { i };
        else if (Math.abs((p[0] - mir[0][0]) * u[1] - (p[1] - mir[0][1]) * u[0]) < 24) drag = { last: p };
        else return;
        svg.setPointerCapture(e.pointerId);
      });
      svg.addEventListener('pointermove', e => {
        if (!drag) return; const p = pos(e).map((v, k) => Math.max(8, Math.min(k ? H - 8 : W - 8, v)));
        if (drag.i != null) { if (Math.hypot(...sub(p, mir[1 - drag.i])) > 30) mir[drag.i] = p; }
        else { const d = sub(p, drag.last); mir = mir.map(q => add(q, d)); drag.last = p; }
        dSym();
      });
      const up = () => {
        if (!drag) return; drag = null;
        const { ax, hit } = symMatch();
        if (hit >= 0) { // snap onto the exact line, keeping the handles inside the picture
          const l = ax[hit], lim = (c, u, lo, hi) => Math.abs(u) < 1e-9 ? Infinity : Math.min(c - lo, hi - c) / Math.abs(u), t = Math.min(160, lim(l.c[0], l.u[0], 14, W - 14), lim(l.c[1], l.u[1], 14, H - 14));
          mir = [add(l.c, l.u, -t), add(l.c, l.u, t)];
        }
        dSym();
      };
      svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);

      // ---- Challenge ----
      $('sh-new').onclick = () => {
        ch = TT.shapesQ.make(TT.level('sh')); $('sh-q').textContent = ch.q; $('sh-a').value = ''; $('sh-r').textContent = '';
      };
      $('sh-chk').onclick = () => {
        if (ch == null) return;
        const ok = TT.shapesQ.isRight(ch, $('sh-a').value);
        $('sh-r').textContent = ok ? 'Correct, well done!' + (ch.why ? ' ' + ch.why : '') : 'Not yet. ' + (ch.hint || 'Use the tool above to explore, then try again.'); $('sh-r').className = ok ? 'ok' : 'bad';
      };

      setMode('props');
    }
  };
  // Printable worksheet: the challenge questions as they are.
  TT.qmakers.shapes = {
    make(level) { const c = TT.shapesQ.make(level); return { q: c.q, a: String(c.ans) + (c.why ? ' — ' + c.why : '') }; }
  };
})(globalThis.TT = globalThis.TT || {});
