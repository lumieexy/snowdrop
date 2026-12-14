(TT => {
  const z = v => Math.round(v * 1e9) / 1e9 || 0; // tidy float noise and -0
  TT.translatePoint = ([x, y], [a, b]) => [z(x + a), z(y + b)];
  TT.reflectPoint = ([x, y], L) => (typeof L === 'object' ? ('x' in L ? [2 * L.x - x, y] : [x, 2 * L.y - y]) : { 'x-axis': [x, -y], 'y-axis': [-x, y], 'y=x': [y, x], 'y=-x': [-y, -x] }[L]).map(z);
  TT.rotatePoint = ([x, y], [cx, cy], deg) => {
    const dx = x - cx, dy = y - cy, d = (deg % 360 + 360) % 360, a = d * Math.PI / 180;
    const r = { 0: [dx, dy], 90: [-dy, dx], 180: [-dx, -dy], 270: [dy, -dx] }[d] || [dx * Math.cos(a) - dy * Math.sin(a), dx * Math.sin(a) + dy * Math.cos(a)];
    return [z(cx + r[0]), z(cy + r[1])];
  };
  TT.enlargePoint = ([x, y], [cx, cy], k) => [z(cx + k * (x - cx)), z(cy + k * (y - cy))];
  TT.gradient = ([x1, y1], [x2, y2]) => x2 === x1 ? null : z((y2 - y1) / (x2 - x1));
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  TT.gradientText = ([x1, y1], [x2, y2]) => {
    let dy = y2 - y1, dx = x2 - x1;
    if (!dx) return 'undefined'; if (!dy) return '0';
    if (dx < 0) { dx = -dx; dy = -dy; }
    if (!Number.isInteger(dx) || !Number.isInteger(dy)) return String(z(dy / dx));
    const g = gcd(dy, dx); dy /= g; dx /= g;
    return dx === 1 ? String(dy) : `${dy}/${dx}`;
  };
  TT.distance = ([x1, y1], [x2, y2]) => Math.hypot(x2 - x1, y2 - y1);
  TT.midpoint = ([x1, y1], [x2, y2]) => [z((x1 + x2) / 2), z((y1 + y2) / 2)];
  TT.vecAdd = (a, b) => [z(a[0] + b[0]), z(a[1] + b[1])];
  TT.vecScale = (k, a) => [z(k * a[0]), z(k * a[1])];
  TT.vecMag = a => Math.hypot(a[0], a[1]);

  const n = v => (v < 0 ? '−' : '') + Math.abs(+(+v).toFixed(2));       // 3, −2, 0.5
  const br = v => v < 0 ? `(${n(v)})` : n(v);                           // bracket negatives inside working
  const co = p => `(${n(p[0])}, ${n(p[1])})`;
  const col = v => `<span class="tf-col"><span>${n(v[0])}</span><span>${n(v[1])}</span></span>`;
  const root = sq => Number.isInteger(Math.sqrt(sq)) ? `√${sq} = ${Math.sqrt(sq)}` : `√${n(sq)} ≈ ${Math.sqrt(sq).toPrecision(3)}`;
  const LINES = { 'x-axis': 'the x-axis', 'y-axis': 'the y-axis', 'y=x': 'the line y = x', 'y=-x': 'the line y = −x' };
  const RULE = { 'x-axis': '(x, y) → (x, −y)', 'y-axis': '(x, y) → (−x, y)', 'y=x': '(x, y) → (y, x)', 'y=-x': '(x, y) → (−y, −x)' };
  const ANG = { 90: '90° anticlockwise', 270: '90° clockwise', 180: '180°' };
  const KS = [['2', 2], ['3', 3], ['1.5', 1.5], ['½', .5], ['−1', -1], ['−2', -2], ['−½', -.5]];

  // Challenge: lvl 1 Easy, 2 Medium (the original set), 3 Hard. Answer is a point; { q, ans, why, name?, done?, kind?, p? }.
  const IMG = " What are the coordinates of the image P'?";
  TT.tfQ = {
    make(lvl) {
      if (lvl === 1) {
        const p = [TT.rint(1, 6), TT.rint(1, 6)];
        if (Math.random() < .5) { const v = [TT.rint(1, 4), TT.rint(1, 4)]; return { q: `P${co(p)} is translated by the vector (${n(v[0])}, ${n(v[1])}).` + IMG, ans: TT.translatePoint(p, v), why: 'Add the vector to the coordinates: x + x, y + y.' }; }
        const l = TT.pick(['x-axis', 'y-axis']);
        return { q: `P${co(p)} is reflected in ${LINES[l]}.` + IMG, ans: TT.reflectPoint(p, l), why: l === 'x-axis' ? 'Reflecting in the x-axis keeps x and changes the sign of y.' : 'Reflecting in the y-axis keeps y and changes the sign of x.' };
      }
      const p = [TT.rint(-6, 6), TT.rint(-6, 6)];
      if (lvl !== 3) {
        const t = TT.rint(0, 3);
        let q, ans, why;
        if (t === 0) { const v = [TT.rint(-5, 5), TT.rint(-5, 5)]; ans = TT.translatePoint(p, v); q = `P${co(p)} is translated by the vector (${n(v[0])}, ${n(v[1])}).`; why = 'Add the vector to the coordinates.'; }
        else if (t === 1) {
          const l = TT.pick(['x-axis', 'y-axis', 'y=x', 'y=-x', 'x', 'y']), k = TT.rint(-3, 3), m = l === 'x' ? { x: k } : l === 'y' ? { y: k } : l;
          ans = TT.reflectPoint(p, m); q = `P${co(p)} is reflected in ${typeof m === 'object' ? `the line ${l} = ${n(k)}` : LINES[l]}.`; why = 'The image is the same distance from the mirror line, on the other side.';
        } else if (t === 2) {
          const a = TT.pick([90, 180, 270]), c = TT.pick([[0, 0], [0, 0], [TT.rint(-3, 3), TT.rint(-3, 3)]]);
          ans = TT.rotatePoint(p, c, a); q = `P${co(p)} is rotated ${ANG[a]} about ${c[0] || c[1] ? co(c) : 'the origin'}.`; why = 'Find P relative to the centre, turn that, then add the centre back.';
        } else { const k = TT.pick([2, 3, -1, -2]); ans = TT.enlargePoint(p, [0, 0], k); q = `P${co(p)} is enlarged by scale factor ${n(k)} about the origin.`; why = 'Multiply both coordinates by the scale factor.'; }
        return { q: q + IMG, ans, why };
      }
      const kind = TT.pick(['combo', 'reverse', 'enlarge', 'centreE', 'centreR', 'midB']);
      const c = [TT.rint(-3, 3), TT.rint(-3, 3)];
      if (kind === 'combo') {   // two steps in order
        const v = [TT.rint(-4, 4), TT.rint(-4, 4)], l = TT.pick(['x-axis', 'y-axis', 'y=x', 'y=-x']), first = Math.random() < .5;
        const ans = first ? TT.reflectPoint(TT.translatePoint(p, v), l) : TT.translatePoint(TT.reflectPoint(p, l), v);
        return { kind, p: { p, v, l, first }, ans, q: first ? `P${co(p)} is translated by the vector (${n(v[0])}, ${n(v[1])}), and the result is then reflected in ${LINES[l]}.` + IMG : `P${co(p)} is reflected in ${LINES[l]}, and the result is then translated by the vector (${n(v[0])}, ${n(v[1])}).` + IMG,
          why: 'Do the two steps in the order given: find the point after the first, then apply the second to it.' };
      }
      if (kind === 'reverse') {   // find the object from the image
        const a = TT.pick([90, 180, 270]), img = TT.rotatePoint(p, [0, 0], a);
        return { kind, p: { img, a }, ans: p, name: 'P', q: `A point P is rotated ${ANG[a]} about the origin. Its image is P'${co(img)}. What are the coordinates of P?`,
          why: `Undo it: rotate P' back the other way (${a === 180 ? '180°' : a === 90 ? '90° clockwise' : '90° anticlockwise'}) about the origin.` };
      }
      if (kind === 'enlarge') {   // non-origin centre, k may be a fraction
        const k = TT.pick([2, 3, -1, -2, .5, -.5]), q0 = Math.abs(k) === .5 ? [c[0] + 2 * TT.rint(-3, 3), c[1] + 2 * TT.rint(-3, 3)] : p;
        return { kind, p: { p: q0, c, k }, ans: TT.enlargePoint(q0, c, k), q: `P${co(q0)} is enlarged by scale factor ${n(k)} about the centre ${co(c)}.` + IMG,
          why: 'Find the vector from the centre to P, multiply it by the scale factor, then add it to the centre.' };
      }
      if (kind === 'centreE') {   // find the centre of enlargement
        const k = TT.pick([2, 3, -1, -2]); let a = p; if (a[0] === c[0] && a[1] === c[1]) a = [a[0] + 1, a[1]];
        const img = TT.enlargePoint(a, c, k);
        return { kind, p: { a, img, k }, ans: c, name: 'The centre', q: `An enlargement with scale factor ${n(k)} maps A${co(a)} to A'${co(img)}. Find the coordinates of the centre of enlargement.`,
          why: `Centre C satisfies A' − C = ${n(k)}(A − C), so C = (${n(k)}A − A') ÷ (${n(k)} − 1).` };
      }
      if (kind === 'centreR') {   // 180° rotation: centre is the midpoint
        const img = TT.rotatePoint(p, c, 180);
        if (img[0] === p[0] && img[1] === p[1]) return TT.tfQ.make(3);
        return { kind, p: { p, img }, ans: c, name: 'The centre', q: `A rotation of 180° maps P${co(p)} to P'${co(img)}. Find the coordinates of the centre of rotation.`,
          why: "For a half turn the centre is halfway between P and P': the midpoint of PP'." };
      }
      const m = [TT.rint(-5, 5), TT.rint(-5, 5)], b = [2 * m[0] - p[0], 2 * m[1] - p[1]];
      return { kind, p: { a: p, m }, ans: b, name: 'B', q: `M${co(m)} is the midpoint of AB, where A is ${co(p)}. What are the coordinates of B?`,
        why: 'M is halfway, so B is as far past M as M is past A: B = 2M − A.' };
    },
    isRight: (q, x, y) => [x, y].map(v => String(v).trim().replace(/−/g, '-')).every((v, i) => v !== '' && +v === q.ans[i])
  };

  TT.tools.transform = {
    name: 'Coordinates & transformations', subject: 'Maths', level: 'Sec 1–4', blurb: 'Gradient, distance and midpoint; translate, reflect, rotate and enlarge shapes; add vectors.',
    mount(el) {
      const s = {
        mode: 'transform', A: [-3, -2], B: [5, 4], obj: [[1, 1], [4, 1], [1, 3]], type: 'rotate', line: 'y-axis', ang: 90, k: 2, cen: [0, 0], op: 'add',
        v: { tx: 2, ty: -5, mk: 2, ax: 3, ay: 1, bx: 1, by: 4, vk: 2 }, q: null
      };
      const LIM = { tx: 10, ty: 10, mk: 8, ax: 8, ay: 8, bx: 8, by: 8, vk: 3 };
      const seg = (id, label, list) => `<div class="seg" id="${id}" role="group" aria-label="${label}">${list.map(([k, t]) => `<button data-k="${k}">${t}</button>`).join('')}</div>`;
      const st = (k, label) => `<div class="stepper"><span>${label}</span><button data-st="${k}" data-d="-1" aria-label="Decrease ${label}">−</button><b id="tf-v-${k}"></b><button data-st="${k}" data-d="1" aria-label="Increase ${label}">+</button></div>`;
      el.innerHTML = `<style>
.tf-svg{width:100%;display:block;touch-action:none;background:var(--soft);border:2px solid var(--line);border-radius:16px;color:var(--ink);font:700 11px Nunito,sans-serif}
.tf-svg text{fill:currentColor;text-anchor:middle;dominant-baseline:central}
.tf-svg .g{stroke:currentColor;stroke-width:.6;opacity:.18}.tf-svg .ax{stroke:currentColor;stroke-width:1.6}
.tf-svg .ob{fill:var(--blue);fill-opacity:.25;stroke:var(--blue);stroke-width:2.5}.tf-svg .im{fill:var(--bad);fill-opacity:.22;stroke:var(--bad);stroke-width:2.5}
.tf-svg .hp{stroke:currentColor;stroke-width:1.5;stroke-dasharray:5 4;fill:none;opacity:.7}.tf-svg .mir{stroke:var(--ok);stroke-width:3;stroke-dasharray:10 6}
.tf-svg .va{stroke:var(--blue);fill:var(--blue)}.tf-svg .vb{stroke:var(--bad);fill:var(--bad)}.tf-svg .vr{stroke:currentColor;fill:currentColor}
.tf-svg .hd{fill:#ffcc29;stroke:#14161f;stroke-width:2;cursor:grab}.tf-svg .cen{fill:var(--ok);stroke:#14161f;stroke-width:2;cursor:grab}
.tf-svg .pl{font-size:15px;font-weight:800}.tf-svg .imt{fill:var(--bad)}
.tf-col{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;border-left:2px solid;border-right:2px solid;border-radius:10px;padding:0 8px;line-height:1.1;margin:0 2px}
.tf-xy{display:grid;grid-template-columns:1fr 1fr;gap:8px}
</style>
      <div class="split">
        <svg id="tf-svg" class="tf-svg" viewBox="0 0 440 440" role="img" aria-label="Coordinate grid from −10 to 10. Drag the yellow points."></svg>
        <div class="panel">
          ${seg('tf-mode', 'Mode', [['points', 'Two points'], ['transform', 'Transform'], ['vectors', 'Vectors']])}
          <div id="tf-c-transform">
            <label>Transformation</label>${seg('tf-type', 'Transformation', [['translate', 'Translate'], ['reflect', 'Reflect'], ['rotate', 'Rotate'], ['enlarge', 'Enlarge']])}
            <div id="tf-p-translate">${st('tx', 'Vector x')}${st('ty', 'Vector y')}</div>
            <div id="tf-p-reflect"><label for="tf-line">Mirror line</label><select id="tf-line">${['x-axis', 'y-axis', 'y=x', 'y=-x', 'x=k', 'y=k'].map(l => `<option value="${l}">${{ 'x=k': 'x = k (vertical)', 'y=k': 'y = k (horizontal)' }[l] || LINES[l]}</option>`).join('')}</select><div id="tf-mk">${st('mk', 'k')}</div></div>
            <div id="tf-p-rotate"><label>Angle</label>${seg('tf-ang', 'Angle', [[90, '90° ↺'], [270, '90° ↻'], [180, '180°']])}<p class="note">Drag the green centre of rotation.</p></div>
            <div id="tf-p-enlarge"><label>Scale factor k</label>${seg('tf-k', 'Scale factor', KS.map(([t, v]) => [v, t]))}<p class="note">Drag the green centre of enlargement.</p></div>
          </div>
          <div id="tf-c-vectors">${st('ax', 'a: x')}${st('ay', 'a: y')}${st('bx', 'b: x')}${st('by', 'b: y')}${st('vk', 'k')}
            <label>Show</label>${seg('tf-op', 'Vector sum', [['add', 'a + b'], ['sub', 'a − b'], ['scale', 'k a']])}</div>
          <div class="big" id="tf-big" aria-live="polite"></div>
          <p id="tf-ex"></p>
          <ul class="facts" id="tf-facts"></ul>
          <div class="scroll"><table id="tf-tab"></table></div>
          <div class="card">
            <b>Challenge</b>
            <p id="tf-q">Press New challenge.</p>
            <div class="tf-xy"><label>x of image<input id="tf-ax" inputmode="decimal" autocomplete="off"></label><label>y of image<input id="tf-ay" inputmode="decimal" autocomplete="off"></label></div>
            <div class="row"><button class="pri" id="tf-new">New challenge</button>${TT.levelSel('tf')}<button id="tf-chk">Check</button></div>
            <p id="tf-r" aria-live="polite"></p>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id), svg = $('tf-svg');
      const X = x => 220 + 20 * x, Y = y => 220 - 20 * y, P = p => `${X(p[0])},${Y(p[1])}`;
      let grid = '';
      for (let i = -10; i <= 10; i++) grid += `<line x1="${X(i)}" y1="${Y(-10.5)}" x2="${X(i)}" y2="${Y(10.5)}" class="g"/><line x1="${X(-10.5)}" y1="${Y(i)}" x2="${X(10.5)}" y2="${Y(i)}" class="g"/>` +
        (i && i % 2 === 0 ? `<text x="${X(i)}" y="${Y(0) + 10}">${n(i)}</text><text x="${X(0) - 10}" y="${Y(i)}">${n(i)}</text>` : '');
      grid += `<line x1="${X(-10.8)}" y1="${Y(0)}" x2="${X(10.8)}" y2="${Y(0)}" class="ax"/><line x1="${X(0)}" y1="${Y(-10.8)}" x2="${X(0)}" y2="${Y(10.8)}" class="ax"/><text x="${X(10.6)}" y="${Y(0) - 10}" class="pl">x</text><text x="${X(0) + 12}" y="${Y(10.6)}" class="pl">y</text>`;
      const seg2 = (a, b, cls) => `<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(b[0])}" y2="${Y(b[1])}" class="${cls}"/>`;
      const dot = (p, t, cls = 'hd', dy = -16) => `<circle cx="${X(p[0])}" cy="${Y(p[1])}" r="7" class="${cls}"/>` + (t ? `<text x="${X(p[0])}" y="${Y(p[1]) + dy}" class="pl">${t}</text>` : '');
      const arrow = (a, b, cls) => {
        const x1 = X(a[0]), y1 = Y(a[1]), x2 = X(b[0]), y2 = Y(b[1]), L = Math.hypot(x2 - x1, y2 - y1);
        if (L < 1) return '';
        const ux = (x2 - x1) / L, uy = (y2 - y1) / L, h = [x2 - 12 * ux + 6 * uy, y2 - 12 * uy - 6 * ux, x2 - 12 * ux - 6 * uy, y2 - 12 * uy + 6 * ux].map(v => v.toFixed(1));
        return `<line x1="${x1}" y1="${y1}" x2="${(x2 - 10 * ux).toFixed(1)}" y2="${(y2 - 10 * uy).toFixed(1)}" class="${cls}" stroke-width="3.5"/><polygon points="${x2},${y2} ${h[0]},${h[1]} ${h[2]},${h[3]}" class="${cls}"/>`;
      };
      const show = (big, ex, facts = [], tab = '') => { $('tf-big').innerHTML = big; $('tf-ex').textContent = ex; $('tf-facts').innerHTML = facts.map(f => `<li>${f}</li>`).join(''); $('tf-tab').innerHTML = tab; };
      const mirror = () => s.line === 'x=k' ? { x: s.v.mk } : s.line === 'y=k' ? { y: s.v.mk } : s.line;
      const image = p => s.type === 'translate' ? TT.translatePoint(p, [s.v.tx, s.v.ty]) : s.type === 'reflect' ? TT.reflectPoint(p, mirror()) : s.type === 'rotate' ? TT.rotatePoint(p, s.cen, s.ang) : TT.enlargePoint(p, s.cen, s.k);

      const points = () => {
        const { A, B } = s, dx = B[0] - A[0], dy = B[1] - A[1], C = [B[0], A[1]], M = TT.midpoint(A, B);
        let g = seg2(A, B, 'ax') + seg2(A, C, 'hp') + seg2(C, B, 'hp');
        if (dx) g += `<text x="${(X(A[0]) + X(B[0])) / 2}" y="${Y(A[1]) + (dy >= 0 ? 14 : -14)}">run = ${n(dx)}</text>`;
        if (dy) g += `<text x="${X(B[0]) + (dx >= 0 ? 34 : -34)}" y="${(Y(A[1]) + Y(B[1])) / 2}">rise = ${n(dy)}</text>`;
        g += dot(M, 'M', 'cen', 16) + dot(A, `A${co(A)}`) + dot(B, `B${co(B)}`);
        const gt = TT.gradientText(A, B), sq = dx * dx + dy * dy;
        show(`gradient = ${gt.replace('-', '−')}`,
          dx ? `Gradient = rise ÷ run = (${n(B[1])} − ${br(A[1])}) ÷ (${n(B[0])} − ${br(A[0])}) = ${n(dy)}/${n(dx)} = ${gt.replace('-', '−')}. ${dy === 0 ? 'A horizontal line has gradient 0.' : dy / dx > 0 ? 'Positive: the line goes up from left to right.' : 'Negative: the line goes down from left to right.'}`
            : 'The run is 0, so this is a vertical line: its gradient is undefined (you cannot divide by 0).',
          [`Length AB = √(run² + rise²) = √(${br(dx)}² + ${br(dy)}²) = ${root(sq)} units (Pythagoras' theorem).`,
            `Midpoint M = ((${n(A[0])} + ${br(B[0])}) ÷ 2, (${n(A[1])} + ${br(B[1])}) ÷ 2) = ${co(M)}. Add the coordinates and halve.`]);
        return g;
      };

      const transform = () => {
        const o = s.obj, im = o.map(image), L = 'ABC';
        let g = '', ex, big;
        if (s.type === 'translate') { o.forEach((p, i) => g += arrow(p, im[i], 'vr')); big = `Translate by ${col([s.v.tx, s.v.ty])}`; ex = `Add ${n(s.v.tx)} to every x and ${n(s.v.ty)} to every y: A${co(o[0])} → A'(${n(o[0][0])} + ${br(s.v.tx)}, ${n(o[0][1])} + ${br(s.v.ty)}) = A'${co(im[0])}. The shape slides: same size, same way round.`; }
        else if (s.type === 'reflect') {
          const m = mirror(), e = typeof m === 'object' ? ('x' in m ? [[m.x, -11], [m.x, 11]] : [[-11, m.y], [11, m.y]]) : { 'x-axis': [[-11, 0], [11, 0]], 'y-axis': [[0, -11], [0, 11]], 'y=x': [[-11, -11], [11, 11]], 'y=-x': [[-11, 11], [11, -11]] }[m];
          g += seg2(e[0], e[1], 'mir'); o.forEach((p, i) => g += seg2(p, im[i], 'hp'));
          const name = typeof m === 'object' ? ('x' in m ? `the line x = ${n(m.x)}` : `the line y = ${n(m.y)}`) : LINES[m];
          const rule = typeof m === 'object' ? ('x' in m ? `(x, y) → (2×${br(m.x)} − x, y)` : `(x, y) → (x, 2×${br(m.y)} − y)`) : RULE[m];
          big = `Reflect in ${name}`; ex = `Rule: ${rule}, so A${co(o[0])} → A'${co(im[0])}. Each image point is the same distance from the mirror line as the object, on the other side. The shape is flipped.`;
        } else if (s.type === 'rotate') {
          const d = [o[0][0] - s.cen[0], o[0][1] - s.cen[1]], r = [im[0][0] - s.cen[0], im[0][1] - s.cen[1]], rule = { 90: '(−y, x)', 180: '(−x, −y)', 270: '(y, −x)' }[s.ang];
          g += seg2(s.cen, o[0], 'hp') + seg2(s.cen, im[0], 'hp');
          big = `Rotate ${ANG[s.ang]} about ${co(s.cen)}`;
          ex = `A is ${co(d)} from the centre. Turning ${ANG[s.ang]} maps (x, y) → ${rule}, so A' is ${co(r)} from the centre: A' = ${co(im[0])}. Same size and shape; every point stays the same distance from the centre.`;
        } else {
          const d = [o[0][0] - s.cen[0], o[0][1] - s.cen[1]];
          o.forEach((p, i) => { const far = Math.abs(s.k) > 1 ? im[i] : p; g += seg2(s.k < 0 ? im[i] : s.cen, s.k < 0 ? p : far, 'hp'); });
          big = `Enlarge by scale factor ${n(s.k)}, centre ${co(s.cen)}`;
          ex = `A' = centre + k × (A − centre). A is ${co(d)} from the centre; × ${br(s.k)} gives ${co(TT.vecScale(s.k, d))}, so A' = ${co(im[0])}. ` +
            (s.k < 0 ? 'Negative k: the image is on the other side of the centre and upside down. ' : Math.abs(s.k) < 1 ? 'Between 0 and 1: the image is smaller. ' : 'Bigger than 1: the image is larger. ') +
            `Lengths × ${n(Math.abs(s.k))}, area × ${n(s.k * s.k)}.`;
        }
        g += `<polygon points="${o.map(P).join(' ')}" class="ob"/><polygon points="${im.map(P).join(' ')}" class="im"/>`;
        im.forEach((p, i) => g += `<text x="${X(p[0]) + 12}" y="${Y(p[1]) - 12}" class="pl imt">${L[i]}'</text>`);
        o.forEach((p, i) => g += dot(p, L[i], 'hd', -15));
        if (s.type === 'rotate' || s.type === 'enlarge') g += dot(s.cen, '', 'cen');
        const off = im.some(p => p.some(v => Math.abs(v) > 10.5));
        show(big, ex, ['Blue is the object, red is the image. Drag the yellow corners.', ...(off ? ['Part of the image is off the grid. Move the shape or the centre.'] : [])],
          `<tr><th>Point</th><th>Object</th><th>Image</th></tr>${o.map((p, i) => `<tr><td>${L[i]}</td><td>${co(p)}</td><td>${co(im[i])}</td></tr>`).join('')}`);
        return g;
      };

      const vectors = () => {
        const a = [s.v.ax, s.v.ay], b = [s.v.bx, s.v.by], k = s.v.vk, O = [0, 0];
        let g, big, ex, mag;
        if (s.op === 'scale') {
          const r = TT.vecScale(k, a);
          g = arrow(O, r, 'vr') + arrow(O, a, 'va') + dot(a, 'a', 'hd');
          big = `${k} a = ${k} × ${col(a)} = ${col(r)}`; mag = r;
          ex = k === 0 ? 'k = 0 gives the zero vector.' : `k a is parallel to a and ${Math.abs(k)} times as long${k < 0 ? ', pointing the opposite way' : ''}. Multiply each component by k.`;
        } else {
          const b2 = s.op === 'add' ? b : TT.vecScale(-1, b), r = TT.vecAdd(a, b2), sgn = s.op === 'add' ? '+' : '−';
          g = arrow(O, r, 'vr') + arrow(O, a, 'va') + arrow(a, r, 'vb') + dot(a, 'a', 'hd') + dot(r, s.op === 'add' ? 'b' : '−b', 'hd');
          big = `a ${sgn} b = ${col(a)} ${sgn} ${col(b)} = ${col(r)}`; mag = r;
          ex = s.op === 'add' ? 'Triangle law: follow a (blue), then b (red) from where a ends. The black arrow goes straight from start to finish: that is a + b. Add the top numbers, then the bottom numbers.' : 'a − b = a + (−b): follow a, then go backwards along b. Subtract the top numbers, then the bottom numbers.';
        }
        show(big, ex, [`|a| = √(${br(a[0])}² + ${br(a[1])}²) = ${root(a[0] ** 2 + a[1] ** 2)}`, `Length of the result = √(${br(mag[0])}² + ${br(mag[1])}²) = ${root(mag[0] ** 2 + mag[1] ** 2)}`, 'Drag the yellow tips, or use the buttons.']);
        return g;
      };

      const MODES = { points, transform, vectors };
      const press = (id, k) => $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === String(k)));
      const draw = () => {
        $('tf-c-transform').hidden = s.mode !== 'transform'; $('tf-c-vectors').hidden = s.mode !== 'vectors';
        ['translate', 'reflect', 'rotate', 'enlarge'].forEach(t => $('tf-p-' + t).hidden = t !== s.type);
        $('tf-mk').hidden = !/k/.test(s.line);
        press('tf-mode', s.mode); press('tf-type', s.type); press('tf-ang', s.ang); press('tf-k', s.k); press('tf-op', s.op);
        Object.keys(s.v).forEach(k => $('tf-v-' + k).textContent = n(s.v[k]));
        svg.innerHTML = grid + MODES[s.mode]();
      };

      // Dragging: snap to whole-number grid points.
      const loc = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [(p.x - 220) / 20, (220 - p.y) / 20]; };
      const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1;
      let drag = null;
      const targets = () => s.mode === 'points' ? [[s, 'A'], [s, 'B']] :
        s.mode === 'transform' ? [...(s.type === 'rotate' || s.type === 'enlarge' ? [[s, 'cen']] : []), [s.obj, 0], [s.obj, 1], [s.obj, 2]] : [];
      svg.addEventListener('pointerdown', e => {
        const p = loc(e); drag = null;
        if (s.mode === 'vectors') {
          const a = [s.v.ax, s.v.ay], tip = s.op === 'scale' ? null : TT.vecAdd(a, s.op === 'add' ? [s.v.bx, s.v.by] : [-s.v.bx, -s.v.by]);
          drag = near(p, a) ? 'a' : tip && near(p, tip) ? 'b' : null;
        } else drag = targets().find(([o, k]) => near(p, o[k])) || null;
        if (drag) { svg.setPointerCapture(e.pointerId); e.preventDefault(); }
      });
      svg.addEventListener('pointermove', e => {
        if (!drag) return;
        const p = loc(e).map(v => Math.max(-10, Math.min(10, Math.round(v))));
        if (drag === 'a') { s.v.ax = Math.max(-8, Math.min(8, p[0])); s.v.ay = Math.max(-8, Math.min(8, p[1])); }
        else if (drag === 'b') { const sg = s.op === 'add' ? 1 : -1; s.v.bx = Math.max(-8, Math.min(8, sg * (p[0] - s.v.ax))); s.v.by = Math.max(-8, Math.min(8, sg * (p[1] - s.v.ay))); }
        else drag[0][drag[1]] = p;
        draw();
      });
      svg.addEventListener('pointerup', () => drag = null);
      svg.addEventListener('pointercancel', () => drag = null);

      const on = (id, fn) => $(id).onclick = e => { const b = e.target.closest('button'); if (b) { fn(b.dataset.k); draw(); } };
      on('tf-mode', k => s.mode = k); on('tf-type', k => s.type = k); on('tf-ang', k => s.ang = +k); on('tf-k', k => s.k = +k); on('tf-op', k => s.op = k);
      $('tf-line').onchange = e => { s.line = e.target.value; draw(); };
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-st]'); if (!b) return;
        const k = b.dataset.st, lo = k === 'vk' ? -3 : -LIM[k];
        s.v[k] = Math.max(lo, Math.min(LIM[k], s.v[k] + +b.dataset.d)); draw();
      });

      // Challenge: where does a point go?
      $('tf-new').onclick = () => {
        s.q = TT.tfQ.make(TT.level('tf')); $('tf-q').textContent = s.q.q;
        $('tf-ax').value = $('tf-ay').value = ''; $('tf-r').textContent = '';
      };
      $('tf-chk').onclick = () => {
        if (!s.q) return;
        const ok = TT.tfQ.isRight(s.q, $('tf-ax').value, $('tf-ay').value);
        $('tf-r').textContent = ok ? `Correct! ${s.q.name || "P'"} = ${co(s.q.ans)}.` + (s.q.done ? ' ' + s.q.done : '') : `Not yet. Hint: ${s.q.why}`;
        $('tf-r').className = ok ? 'ok' : 'bad';
      };
      draw();
    }
  };
  // Printable worksheet: the challenge questions, answer as a coordinate pair.
  TT.qmakers.transform = {
    make(level) { const q = TT.tfQ.make(level); return { q: q.q, a: `(${q.ans.join(', ')})`.replace(/-/g, '−') }; }
  };
})(globalThis.TT = globalThis.TT || {});
