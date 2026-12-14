(TT => {
  // ---- Pure logic. One frame everywhere: x = right, y = up, z = out of the page (⊙), so ⊗ is −z and x × y = z.
  // SVG y points down, so y is flipped only at draw time.
  const V = { up: [0, 1, 0], down: [0, -1, 0], left: [-1, 0, 0], right: [1, 0, 0], out: [0, 0, 1], in: [0, 0, -1] };
  const DIRS = Object.keys(V);
  const OPP = { up: 'down', down: 'up', left: 'right', right: 'left', out: 'in', in: 'out' };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const name = v => DIRS.find(k => V[k].every((c, i) => Math.abs(c - v[i]) < 1e-9)) || null; // zero vector → null
  const X = (a, b) => V[a] && V[b] ? name(cross(V[a], V[b])) : null;
  const hr = TT.hr = {
    V, DIRS, OPP, cross, dot, name,
    leftHand: (field, current) => X(current, field),   // F = BIL: force along I × B; null when I ∥ B (no force)
    lhField: (force, current) => X(force, current),    // (I × B) × I = B when I ⊥ B
    lhCurrent: (force, field) => X(field, force),      // B × (I × B) = I when I ⊥ B
    rightHand: (motion, field) => X(motion, field),    // induced conventional current along v × B; null when v ∥ B
    rhMotion: (current, field) => X(field, current),
    rhField: (current, motion) => X(current, motion),
    wireField: (current, at) => X(current, at),        // B at a point on the `at` side of a straight wire: I × r̂
    wireSense: current => current === 'out' ? 'anticlockwise' : current === 'in' ? 'clockwise' : null, // seen from the front
    // Horizontal solenoid; `front` = current on the near (+z) side of each turn, 'up' or 'down'. N end along r × I with r = +z.
    gripSolenoid: front => X('out', front),
    // d.c. motor, end view: N pole on the left, S on the right (field →); leftSide = current in the coil side on the left.
    motor: leftSide => { const l = X(leftSide, 'right'), r = X(OPP[leftSide], 'right'); return { left: l, right: r, turn: l === 'up' ? 'clockwise' : 'anticlockwise' }; },
    // Magnet on the right of a horizontal coil, `pole` facing the coil, moved 'in', 'out' or 'still'. Deflection > 0 means the needle swings right.
    lenz: (pole, move, speed = 1) => {
      if (!speed || (move !== 'in' && move !== 'out')) return { near: null, front: null, deflect: 0, force: null };
      const bx = pole === 'N' ? -1 : 1;                  // field from the magnet through the coil: leaves N, enters S
      const dphi = bx * (move === 'in' ? 1 : -1);        // sign of the change in flux (x-component) through the coil
      const nEnd = dphi < 0 ? 'right' : 'left';          // induced field opposes the change, and points to the coil's N end
      const front = ['up', 'down'].find(f => hr.gripSolenoid(f) === nEnd);
      const near = nEnd === 'right' ? 'N' : 'S';
      return { near, front, deflect: (front === 'down' ? 1 : -1) * speed, force: near === pole ? 'repel' : 'attract' };
    },
    // [thumb, first finger, second finger] directions. Left rule: [F, B, I] (a left-handed triple); right rule: [v, B, I].
    handFrame: (rule, a, b) => {
      const o = rule === 'left' ? hr.leftHand(a, b) : hr.rightHand(a, b);
      return o && (rule === 'left' ? [o, a, b] : [a, b, o]);
    }
  };

  // ---- Drawing (pure string builders; only mount() touches the DOM) ----
  const COL = { B: '#2563eb', I: '#dc2626', F: '#059669', K: '#16181f' };
  const LAB = { up: 'up ↑', down: 'down ↓', left: 'left ←', right: 'right →', out: 'out of the page ⊙', in: 'into the page ⊗' };
  const SHORT = { up: '↑ Up', down: '↓ Down', left: '← Left', right: '→ Right', out: '⊙ Out of page', in: '⊗ Into page' };
  const D2 = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] }; // screen unit vectors
  const ANG = { right: 0, down: 90, left: 180, up: -90 };
  const f1 = x => (+x).toFixed(1);
  const txt = (x, y, s, col = COL.K, anchor = 'middle', size = 13) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" class="hr-t" style="fill:${col};font-size:${size}px">${s}</text>`;
  const arrow = (x0, y0, x1, y1, col, w = 5) => `<line x1="${f1(x0)}" y1="${f1(y0)}" x2="${f1(x1)}" y2="${f1(y1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" marker-end="url(#hr-m${col.slice(1)})"/>`;
  const sym = (d, x, y, r, col, op = 1) => `<g opacity="${op}"><circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="#fff" stroke="${col}" stroke-width="2.2"/>` + (d === 'out' ? `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r * .3)}" fill="${col}"/>`
    : `<path d="M${f1(x - r * .55)} ${f1(y - r * .55)}L${f1(x + r * .55)} ${f1(y + r * .55)}M${f1(x + r * .55)} ${f1(y - r * .55)}L${f1(x - r * .55)} ${f1(y + r * .55)}" stroke="${col}" stroke-width="2.4" stroke-linecap="round" fill="none"/>`) + '</g>';
  const chev = (x, y, d, col, k = 1) => { const [a, b] = D2[d]; return `<path d="M${f1(x + a * 9 * k)} ${f1(y + b * 9 * k)}L${f1(x - a * 6 * k - b * 7 * k)} ${f1(y - b * 6 * k + a * 7 * k)}L${f1(x - a * 6 * k + b * 7 * k)} ${f1(y - b * 6 * k - a * 7 * k)}Z" fill="${col}"/>`; };
  const magnet = (cx, cy, w, h, letter, col) => `<g filter="url(#hr-sh)"><rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" rx="9" fill="url(#hr-steel)" stroke="#5b6474" stroke-width="1.5"/>${txt(cx, cy + 10, letter, col, 'middle', 28)}</g>`;
  const copper = (x0, y0, x1, y1, w) => { const d = `M${f1(x0)} ${f1(y0)}L${f1(x1)} ${f1(y1)}`; return `<path d="${d}" stroke="#6b3d17" stroke-width="${w + 4}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="#cf8446" stroke-width="${w}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="#ffd9b0" stroke-width="${w * .3}" stroke-linecap="round" fill="none" opacity=".8"/>`; };
  const wireEnd = (x, y, r) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="url(#hr-cur)" stroke="#6b3d17" stroke-width="2"/>`;

  // Centre-zero galvanometer; deg > 0 swings right. With anim the needle swings in step with the moving wire.
  const galv = (x, y, r, deg, anim) => {
    let t = '';
    for (let k = -4; k <= 4; k++) { const a = k * 15 * Math.PI / 180, s = Math.sin(a), c = Math.cos(a); t += `<line x1="${f1(x + s * r * .78)}" y1="${f1(y - c * r * .78)}" x2="${f1(x + s * r * (k % 2 ? .86 : .9))}" y2="${f1(y - c * r * (k % 2 ? .86 : .9))}" stroke="#3b4252" stroke-width="${k ? 1.5 : 2.5}"/>`; }
    const nd = `<line x1="${x}" y1="${y}" x2="${x}" y2="${f1(y - r * .8)}" stroke="${COL.I}" stroke-width="${Math.max(2.5, r / 22)}" stroke-linecap="round"/>`;
    return `<g filter="url(#hr-sh)"><path d="M${x - r} ${y}A${r} ${r} 0 0 1 ${x + r} ${y}Z" fill="#fff" stroke="#3b4252" stroke-width="2.5"/><rect x="${x - r - 4}" y="${y}" width="${2 * r + 8}" height="${Math.max(10, r * .16)}" rx="4" fill="#3b4252"/></g>${t}`
      + txt(x, y - r * .32, 'G', '#3b4252', 'middle', Math.max(12, r * .26))
      + `<g class="hr-needle${anim ? ' hr-anim' : ''}" style="--a:${f1(deg)}deg;transform-origin:${x}px ${y}px${anim ? '' : `;transform:rotate(${f1(deg)}deg)`}">${nd}</g><circle cx="${x}" cy="${y}" r="${Math.max(4, r / 18)}" fill="#3b4252"/>`;
  };

  // Magnetic field between poles, front view; centre (190,175) of a 380 × 380 panel.
  const fieldSvg = f => {
    if (f === 'in' || f === 'out') {
      let g = `<rect x="24" y="34" width="332" height="284" rx="18" fill="${COL.B}" opacity=".06"/>`;
      for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) g += sym(f, 55 + i * 67.5, 68 + j * 72, 8, COL.B, .55);
      return g + txt(190, 342, `Field ${f === 'out' ? 'out of' : 'into'} the page ${f === 'out' ? '⊙' : '⊗'}`, COL.B, 'middle', 13) + txt(190, 360, f === 'out' ? '(S pole in front, N pole behind)' : '(N pole in front, S pole behind)', COL.B, 'middle', 12);
    }
    let lines = '';
    for (const y of [115, 145, 175, 205, 235]) lines += `<line x1="70" y1="${y}" x2="310" y2="${y}" stroke="${COL.B}" stroke-width="2" opacity=".5"/><path d="M${y % 60 === 55 ? 122 : 244} ${y - 6}l13 6l-13 6z" fill="${COL.B}" opacity=".75"/>`;
    const [dx, dy] = D2[f], hz = dx !== 0;
    return `<g transform="rotate(${ANG[f]} 190 175)">${lines}</g>`
      + magnet(190 - dx * 150, 175 - dy * 150, hz ? 46 : 170, hz ? 170 : 46, 'N', '#c62828')
      + magnet(190 + dx * 150, 175 + dy * 150, hz ? 46 : 170, hz ? 170 : 46, 'S', '#1e40af');
  };
  // Wire along `axis` through the centre, with current arrows (cur may be null) and + / − ends for a battery.
  const wireSvg = (axis, cur, pm) => {
    if (axis === 'in' || axis === 'out') return wireEnd(190, 175, 21) + (cur ? sym(cur, 190, 175, 11, COL.I) : '');
    const [dx, dy] = D2[axis], L = 118;
    let g = copper(190 - dx * L, 175 - dy * L, 190 + dx * L, 175 + dy * L, 11);
    if (cur) {
      const [cx, cy] = D2[cur];
      for (const t of [-78, 0, 78]) g += chev(190 + dx * t, 175 + dy * t, cur, COL.I);
      if (pm) g += txt(190 - cx * (L + 18), 175 - cy * (L + 18) + 6, '+', COL.I, 'middle', 20) + txt(190 + cx * (L + 18), 175 + cy * (L + 18) + 6, '−', COL.I, 'middle', 20);
    }
    return g;
  };
  // Fleming setup. rule 'L': wire carries `cur`, pushed along `push` (force). rule 'R': wire moved along `push`, induced `cur`.
  const flemSetup = (rule, f, axis, cur, push) => {
    let g = fieldSvg(f);
    const m = !push ? { dx: 0, dy: 0, s: 1 } : D2[push] ? { dx: D2[push][0] * 52, dy: D2[push][1] * 52, s: 1 } : { dx: 0, dy: 0, s: push === 'out' ? 1.35 : .68 };
    g += `<g class="hr-mv${push ? ' hr-anim' : ''}" style="--dx:${m.dx}px;--dy:${m.dy}px;--s:${m.s}">${wireSvg(axis, cur, rule === 'L')}</g>`;
    const word = rule === 'L' ? 'Force' : 'Motion';
    if (push && D2[push]) { const [a, b] = D2[push]; g += arrow(190 + a * 32, 175 + b * 32, 190 + a * 98, 175 + b * 98, COL.F, 6) + txt(190 + a * 98 + (b ? 34 : a * 34), 175 + b * 120 + (b ? 4 : -14), word, COL.F, 'middle', 14); }
    else if (push) g += sym(push, 318, 74, 17, COL.F) + txt(318, 110, word, COL.F, 'middle', 12) + txt(318, 125, push === 'out' ? 'out of page' : 'into page', COL.F, 'middle', 12);
    if (rule === 'R') g += galv(322, 318, 38, cur ? (cur === 'right' || cur === 'up' || cur === 'out' ? 38 : -38) : 0, !!(cur && push));
    return g;
  };

  // ---- 3D hand. Oblique camera: yaw −28°, pitch 18°, so ⊙ (+z) draws as a short line down-left.
  const CA = Math.cos(-.49), SA = Math.sin(-.49), CB = Math.cos(.31), SB = Math.sin(.31);
  const proj = p => { const x1 = p[0] * CA + p[2] * SA, z1 = -p[0] * SA + p[2] * CA; return [x1, p[1] * CB - z1 * SB, p[1] * SB + z1 * CB]; }; // [x, y up, depth]
  const ring = (u, th, r) => { const t = th * Math.PI / 180; return [u, r * Math.cos(t), r * Math.sin(t)]; };
  const arc = (u, a0, a1, r, step = 32) => { const n = Math.max(2, Math.round(Math.abs(a1 - a0) / step)), o = []; for (let i = 0; i <= n; i++) o.push(ring(u, a0 + (a1 - a0) * i / n, r)); return o; };
  // A RIGHT hand in local (u, v, w) = (thumb, first finger, second finger), a right-handed triple; palm faces +w.
  // Mapped by a left-handed triple (Fleming's left-hand rule) the same mesh becomes its mirror image: a left hand.
  const FLEM = {
    c: [1, 2.2, 1],
    palm: [-1.7, 1.1].flatMap(u => [0, 3.8].flatMap(v => [-.5, .45].map(w => [u, v, w]))),
    chains: [
      { r: 1.2, pts: [[-.3, .4, 0], [-.35, -4.4, -.1]], arm: 1 },
      { r: .5, pts: [[.75, 3.4, 0], [.75, 5.5, 0], [.75, 7.3, 0]], nail: [0, 0, -1] },
      { r: .53, pts: [[-.1, 3.5, 0], [-.1, 4.55, .3], [-.1, 4.65, 2.2], [-.1, 4.65, 3.9]], nail: [0, 1, 0] },
      { r: .48, pts: [[-.95, 3.4, 0], [-.95, 4.5, .5], [-.95, 4.25, 1.5], [-.95, 3.4, 1.65]] },
      { r: .42, pts: [[-1.65, 3.1, 0], [-1.65, 4.0, .5], [-1.65, 3.8, 1.3], [-1.65, 3.1, 1.4]] },
      { r: .6, pts: [[.6, .8, .3], [1.9, 1.6, .5], [3.3, 1.95, .5], [4.7, 2.0, .4]], nail: [0, .5, -.85] }
    ],
    tips: [[4.7, 2, .4], [.75, 7.3, 0], [-.1, 4.65, 3.9]] // thumb, first, second finger tips
  };
  // Grip: thumb along +u, fingers curl the positive way round u (from v towards w), palm behind on the −v side.
  const GRIP = {
    c: [0, 0, 0],
    palm: [-3.3, .2].flatMap(u => [115, 145, 175, 205].flatMap(t => [ring(u, t, 1.05), ring(u, t, 2.15)])),
    chains: [
      { r: 1.2, pts: [ring(-1.6, 165, 1.9), ring(-2.8, 165, 6.2)], arm: 1 },
      ...[[-.2, .5, 470], [-1.1, .53, 475], [-1.95, .48, 465], [-2.75, .42, 440]].map(([u, r, end]) => ({ r, pts: arc(u, 205, end, .97), nail: 1 })),
      { r: .6, pts: [ring(-1.4, 120, 1.7), ring(.2, 100, 1.1), ring(1.6, 95, .98), ring(2.9, 95, .98)] }
    ]
  };
  const SK0 = [226, 160, 122], SK1 = [253, 222, 196];
  const mix = t => `rgb(${SK0.map((v, i) => Math.round(v + (SK1[i] - v) * t)).join(',')})`;
  const hull = pts => {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of p.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  };
  const cap = (a, b, r, fill, line, hi) => {
    const d = `M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}`, o = f1(-r * .3);
    return `<path d="${d}" stroke="${line}" stroke-width="${f1(2 * r + 3)}" stroke-linecap="round" fill="none"/><path d="${d}" stroke="${fill}" stroke-width="${f1(2 * r)}" stroke-linecap="round" fill="none"/>`
      + `<path d="${d}" transform="translate(${o} ${o})" stroke="${hi}" stroke-opacity=".4" stroke-width="${f1(r * .5)}" stroke-linecap="round" fill="none"/>`;
  };
  // M = [thumb, first, second] world vectors. Returns the hand (painter-sorted) and the projector P for extras.
  const handSvg = (M, model, cx, cy, s, wire) => {
    const W = p => [0, 1, 2].map(i => p[0] * M[0][i] + p[1] * M[1][i] + p[2] * M[2][i]);
    const c0 = proj(W(model.c));
    const P = p => { const q = proj(W(p)); return [cx + s * (q[0] - c0[0]), cy - s * (q[1] - c0[1]), q[2]]; };
    const shade = d => mix(Math.max(0, Math.min(1, .55 + d / 10)));
    const prims = [], pp = model.palm.map(P), h = hull(pp), dp = pp.reduce((a, q) => a + q[2], 0) / pp.length;
    const poly = 'M' + h.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L') + 'Z', rr = s * .32;
    prims.push({ d: dp, g: `<path d="${poly}" fill="#9a5f45" stroke="#9a5f45" stroke-width="${f1(2 * rr + 3)}" stroke-linejoin="round"/><path d="${poly}" fill="${shade(dp)}" stroke="${shade(dp)}" stroke-width="${f1(2 * rr)}" stroke-linejoin="round"/><path d="${poly}" fill="url(#hr-gloss)"/>` });
    for (const ch of model.chains) {
      const q = ch.pts.map(P), r = ch.r * s;
      for (let i = 0; i + 1 < q.length; i++) { const d = (q[i][2] + q[i + 1][2]) / 2 - (ch.arm ? .6 : 0); prims.push({ d, g: cap(q[i], q[i + 1], r, shade(d), '#9a5f45', '#fff') }); }
      if (!ch.nail) continue;
      // Fingernail on the back of the last segment, drawn only when that side faces the viewer.
      const a = ch.pts[ch.pts.length - 2], b = ch.pts[ch.pts.length - 1];
      const back = Array.isArray(ch.nail) ? ch.nail : (() => { const m = b.map((x, i) => i ? x : 0), n = Math.hypot(...m) || 1; return m.map(x => x / n); })();
      const bw = proj(W(back)); if (bw[2] < .2) continue;
      const at = t => P(a.map((x, i) => x + (b[i] - x) * t + back[i] * ch.r * .55));
      const n0 = at(.5), n1 = at(.95), dd = q[q.length - 1][2] + .05;
      prims.push({ d: dd, g: cap(n0, n1, r * .48, '#ffe8df', '#d39a86', '#fff') });
    }
    if (wire) for (let u = -6; u < 6; u++) { const a = P([u, 0, 0]), b = P([u + 1, 0, 0]); prims.push({ d: (a[2] + b[2]) / 2, g: cap(a, b, .32 * s, '#cf8446', '#6b3d17', '#ffd9b0') }); }
    prims.sort((x, y) => x.d - y.d);
    return { g: `<g filter="url(#hr-sh)">${prims.map(p => p.g).join('')}</g>`, P };
  };
  const clampX = x => Math.max(70, Math.min(310, x)), clampY = y => Math.max(64, Math.min(366, y));
  const arr3 = (P, from, dir, len, col, lab) => {
    const p0 = P(from.map((x, i) => x + dir[i] * .7)), p1 = P(from.map((x, i) => x + dir[i] * (.7 + len)));
    const dx = p1[0] - p0[0], dy = p1[1] - p0[1], n = Math.hypot(dx, dy) || 1;
    return arrow(p0[0], p0[1], p1[0], p1[1], col, 5) + txt(clampX(p1[0] + dx / n * 26), clampY(p1[1] + dy / n * 22 + 5), lab, col, 'middle', 13);
  };
  const gizmo = () => {
    let g = '';
    for (const [k, lab] of [['right', 'right'], ['up', 'up'], ['out', '⊙ out']]) { const q = proj(V[k]), x = 318 + q[0] * 28, y = 334 - q[1] * 28; g += arrow(318, 334, x, y, COL.K, 2) + txt(x + q[0] * 16 + (k === 'out' ? -10 : 0), y - q[1] * 14 + 4, lab, '#5b6474', 'middle', 11); }
    return g;
  };
  const head = (t, sub) => txt(16, 28, t, COL.K, 'start', 17) + txt(16, 47, sub, '#5b6474', 'start', 12);
  // rule 'L': M = [F, B, I]; rule 'R': M = [v, B, I]. names = the same directions as words for the labels.
  const flemHand = (M, rule, names, none) => {
    const { g, P } = handSvg(M, FLEM, 190, 205, 15.5);
    const lab = rule === 'L' ? ['thuMb: Force', 'First: Field', 'seCond: Current'] : ['thuMb: Motion', 'First: Field', 'seCond: Current'];
    const col = [COL.F, COL.B, COL.I], ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const a = none ? '' : FLEM.tips.map((t, i) => arr3(P, t, ax[i], 2.6, col[i], lab[i] + (names?.[i] === 'out' ? ' ⊙' : names?.[i] === 'in' ? ' ⊗' : ''))).join('');
    return head(rule === 'L' ? 'Your LEFT hand' : 'Your RIGHT hand', rule === 'L' ? 'Fleming\'s left-hand rule: motors' : 'Fleming\'s right-hand rule: generators')
      + `<g opacity="${none ? .35 : 1}">${g}</g>` + a + gizmo();
  };
  // kind 'wire': thumb = current, fingers = field. kind 'sol': fingers = current round the turns, thumb = N pole.
  const gripHand = (M, kind) => {
    const { g, P } = handSvg(M, GRIP, 190, 200, 21, kind === 'wire');
    const curl = arc(2.1, 130, 420, 2.35, 18).map(P), cc = kind === 'wire' ? COL.B : COL.I;
    const e = curl[curl.length - 1];
    const path = `<path d="M${curl.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" stroke="${cc}" stroke-width="4" fill="none" stroke-linecap="round" marker-end="url(#hr-m${cc.slice(1)})"/>`;
    return head('Your RIGHT hand', kind === 'wire' ? 'Grip rule: straight wire (side view)' : 'Right-hand grip rule: solenoid') + g + path
      + txt(clampX(e[0] + 30), clampY(e[1] + 20), kind === 'wire' ? 'fingers: Field' : 'fingers: Current', cc, 'middle', 13)
      + arr3(P, [3.2, 0, 0], [1, 0, 0], 2.4, kind === 'wire' ? COL.I : COL.K, kind === 'wire' ? 'thumb: Current' : 'thumb: N pole') + gizmo();
  };

  // Straight wire seen end-on (looking down the wire from above): field circles, compasses.
  const gripWire = cur => {
    const cx = 190, cy = 180, sw = cur === 'out' ? 0 : 1;
    let g = head('Looking down the wire', cur === 'out' ? 'Current up the wire: out of the page ⊙' : 'Current down the wire: into the page ⊗');
    for (const r of [55, 100, 145]) {
      g += `<path d="M${cx - r} ${cy}A${r} ${r} 0 1 ${sw} ${cx + r} ${cy}A${r} ${r} 0 1 ${sw} ${cx - r} ${cy}" fill="none" stroke="${COL.B}" stroke-width="2.5" opacity=".7" class="hr-flow hr-anim"/>`;
      g += chev(cx, cy - r, hr.wireField(cur, 'up'), COL.B) + chev(cx, cy + r, hr.wireField(cur, 'down'), COL.B);
    }
    for (const ph of [45, 135, 225, 315]) {
      const a = ph * Math.PI / 180, x = cx + 122 * Math.cos(a), y = cy - 122 * Math.sin(a), t = cross(V[cur], [Math.cos(a), Math.sin(a), 0]);
      const deg = Math.atan2(-t[1], t[0]) * 180 / Math.PI;
      g += `<g filter="url(#hr-sh)"><circle cx="${f1(x)}" cy="${f1(y)}" r="17" fill="#fff" stroke="#5b6474" stroke-width="2"/></g><g transform="rotate(${f1(deg)} ${f1(x)} ${f1(y)})"><path d="M${f1(x + 13)} ${f1(y)}L${f1(x)} ${f1(y - 4)}L${f1(x)} ${f1(y + 4)}Z" fill="#dc2626"/><path d="M${f1(x - 13)} ${f1(y)}L${f1(x)} ${f1(y - 4)}L${f1(x)} ${f1(y + 4)}Z" fill="#9aa3b5"/></g>`;
    }
    return g + wireEnd(cx, cy, 19) + sym(cur, cx, cy, 10, COL.I) + txt(cx, 356, `Field lines: ${hr.wireSense(cur)} circles`, COL.B, 'middle', 12) + txt(cx, 372, 'Compass N ends (red) follow them', COL.B, 'middle', 12);
  };
  // Helix from x0 to x1: front strokes run top → bottom going left to right, so current entering the left end flows down the front.
  const coil = (x0, x1, cy, ry, n) => {
    const p = (x1 - x0) / n, T = cy - ry, B = cy + ry; let back = '', front = ''; const mids = [];
    for (let i = 0; i < n; i++) {
      const a = x0 + i * p, b = a + p / 2, c = a + p;
      front += `M${f1(a)} ${T}C${f1(a - 9)} ${f1(cy - ry * .4)} ${f1(b - 9)} ${f1(cy + ry * .4)} ${f1(b)} ${B}`;
      back += `M${f1(b)} ${B}C${f1(b + 9)} ${f1(cy + ry * .4)} ${f1(c + 9)} ${f1(cy - ry * .4)} ${f1(c)} ${T}`;
      mids.push([(a + b) / 2 - 6.75, cy]);
    }
    return { back: `<path d="${back}" stroke="#9a6a3f" stroke-width="4" fill="none" opacity=".7"/>`, front: `<path d="${front}" stroke="#6b3d17" stroke-width="8" fill="none" stroke-linecap="round"/><path d="${front}" stroke="#cf8446" stroke-width="5.5" fill="none" stroke-linecap="round"/><path d="${front}" stroke="#ffd9b0" stroke-width="1.6" fill="none" opacity=".8"/>`, mids };
  };
  const solenoid = front => {
    const x0 = 95, x1 = 285, cy = 175, ry = 58, c = coil(x0, x1, cy, ry, 7), nEnd = hr.gripSolenoid(front), sg = nEnd === 'right' ? 1 : -1;
    const Nx = sg > 0 ? x1 + 12 : x0 - 12, Sx = sg > 0 ? x0 - 12 : x1 + 12;
    let g = head('Solenoid', `Current flows ${front} the near side of each turn`);
    for (const h of [8, 62]) for (const up of [1, -1]) {
      const y0 = cy - up * 15, yc = up > 0 ? h + 30 : 2 * cy - h - 30;
      g += `<path d="M${Nx} ${y0}C${Nx + sg * 95} ${yc} ${Sx - sg * 95} ${yc} ${Sx} ${y0}" fill="none" stroke="${COL.B}" stroke-width="2.2" opacity=".6" class="hr-flow hr-anim"/>`;
      g += chev(190, .25 * y0 + .75 * yc, sg > 0 ? 'left' : 'right', COL.B);
    }
    g += c.back;
    for (const y of [155, 175, 195]) g += `<path d="M${Sx} ${y}L${Nx} ${y}" stroke="${COL.B}" stroke-width="2.2" opacity=".6" fill="none" class="hr-flow hr-anim"/>`;
    g += chev(132, 155, nEnd, COL.B) + chev(248, 195, nEnd, COL.B) + c.front;
    c.mids.forEach(([x, y], i) => { if (i % 2 === 0) g += chev(x, y, front, COL.I, .9); });
    // leads and battery: current enters the left end when it flows down the front
    const plusLeft = front === 'down';
    g += `<path d="M${x0} ${cy - ry}H70V318H180M${x1} ${cy - ry}H310V318H200" stroke="#3b4252" stroke-width="2.5" fill="none"/>`;
    g += `<line x1="182" y1="${plusLeft ? 300 : 309}" x2="182" y2="${plusLeft ? 336 : 327}" stroke="#16181f" stroke-width="${plusLeft ? 3 : 6}"/><line x1="198" y1="${plusLeft ? 309 : 300}" x2="198" y2="${plusLeft ? 327 : 336}" stroke="#16181f" stroke-width="${plusLeft ? 6 : 3}"/>`;
    g += txt(plusLeft ? 170 : 210, 300, '+', COL.I, 'middle', 18) + txt(plusLeft ? 210 : 170, 300, '−', COL.K, 'middle', 18);
    g += txt(Nx + sg * 22, cy + 10, 'N', '#c62828', 'middle', 28) + txt(Sx - sg * 22, cy + 10, 'S', '#1e40af', 'middle', 28);
    return g + txt(190, 360, `${nEnd === 'right' ? 'Right' : 'Left'} end is N: seen from there,`, COL.K, 'middle', 12) + txt(190, 375, 'the current goes anticlockwise', COL.K, 'middle', 12);
  };
  // d.c. motor end view; phi = coil angle. The split ring keeps the same current in whichever side is on the left.
  const motorSvg = (leftCur, phi) => {
    const cx = 180, cy = 112, R = 58, mo = hr.motor(leftCur);
    let g = '';
    for (const y of [57, 84, 112, 140, 167]) g += `<line x1="62" y1="${y}" x2="298" y2="${y}" stroke="${COL.B}" stroke-width="1.5" opacity=".35"/>`;
    g += magnet(38, cy, 46, 160, 'N', '#c62828') + magnet(322, cy, 46, 160, 'S', '#1e40af');
    const A = [cx + R * Math.cos(phi), cy - R * Math.sin(phi)], B = [2 * cx - A[0], 2 * cy - A[1]];
    g += copper(A[0], A[1], B[0], B[1], 5) + `<circle cx="${cx}" cy="${cy}" r="6" fill="#3b4252"/>`;
    for (const [p, q] of [[A, B], [B, A]]) {
      const c = p[0] < q[0] || (p[0] === q[0] && p === A) ? leftCur : OPP[leftCur], s = hr.leftHand('right', c) === 'up' ? -1 : 1;
      g += wireEnd(p[0], p[1], 14) + sym(c, p[0], p[1], 9, COL.I) + arrow(p[0], p[1] + s * 18, p[0], p[1] + s * 46, COL.F, 4);
    }
    const cw = mo.turn === 'clockwise', P1 = [cx - 48, cy - 83], P2 = [cx + 48, cy - 83];
    const [a, b] = cw ? [P1, P2] : [P2, P1];
    g += `<path d="M${f1(a[0])} ${f1(a[1])}A96 96 0 0 ${cw ? 1 : 0} ${f1(b[0])} ${f1(b[1])}" stroke="${COL.K}" stroke-width="3" fill="none" opacity=".55" marker-end="url(#hr-m16181f)"/>`;
    return g + txt(180, 222, `turns ${mo.turn}`, COL.K, 'middle', 13);
  };
  // Lenz: coil (left) with magnet on the right; live = lenz() result while the magnet moves.
  const LX = { out: 236, in: 150 };
  const PC = { N: '#e05252', S: '#4a7bd8' };
  const lenzSvg = (pole, mx, live, move, needle) => {
    const x0 = 40, x1 = 200, cy = 175, ry = 60, c = coil(x0, x1, cy, ry, 6), other = pole === 'N' ? 'S' : 'N';
    let g = head('Magnet and coil', `${pole} pole faces the coil`);
    g += `<path d="M${x0} ${cy - ry}H16V342H168M${x1} ${cy - ry}V70H370V342H212" stroke="#3b4252" stroke-width="2.5" fill="none"/>`;
    g += `<circle cx="190" cy="342" r="20" fill="#fff" stroke="#3b4252" stroke-width="2.5"/><g transform="rotate(${f1(needle)} 190 350)"><line x1="190" y1="350" x2="190" y2="330" stroke="${COL.I}" stroke-width="2.5" stroke-linecap="round"/></g>` + txt(190, 376, 'G', '#3b4252', 'middle', 11);
    g += c.back;
    g += `<g filter="url(#hr-sh)"><rect x="${f1(mx)}" y="${cy - 22}" width="66" height="44" rx="7" fill="${PC[pole]}"/><rect x="${f1(mx + 64)}" y="${cy - 22}" width="66" height="44" rx="7" fill="${PC[other]}"/></g>`
      + `<rect x="${f1(mx + 4)}" y="${cy - 19}" width="122" height="7" rx="3.5" fill="#fff" opacity=".3"/>` + txt(mx + 33, cy + 9, pole, '#fff', 'middle', 24) + txt(mx + 97, cy + 9, other, '#fff', 'middle', 24);
    g += c.front;
    if (live && live.front) {
      c.mids.forEach(([x, y], i) => { if (i % 2 === 0) g += chev(x, y, live.front, COL.I, .9); });
      const far = live.near === 'N' ? 'S' : 'N';
      g += `<circle cx="${x1 + 20}" cy="${cy - ry - 26}" r="16" fill="${PC[live.near]}"/>` + txt(x1 + 20, cy - ry - 19, live.near, '#fff', 'middle', 18)
        + `<circle cx="${x0 - 2}" cy="${cy - ry - 26}" r="16" fill="${PC[far]}"/>` + txt(x0 - 2, cy - ry - 19, far, '#fff', 'middle', 18);
      g += txt(190, 300, `Near end of the coil becomes ${live.near}:`, COL.K, 'middle', 12) + txt(190, 316, live.force === 'repel' ? 'it repels the magnet coming in' : 'it attracts the magnet going away', COL.K, 'middle', 12);
    } else g += txt(190, 300, move === 'still' ? 'Magnet still: no change in flux, so no current' : 'Push the magnet in or pull it out', '#5b6474', 'middle', 12);
    if (move === 'in' || move === 'out') { const d = move === 'in' ? -1 : 1, x = mx + 65; g += arrow(x - d * 40, 252, x + d * 40, 252, COL.F, 6) + txt(x, 276, move === 'in' ? 'push in' : 'pull out', COL.F, 'middle', 12); }
    return g;
  };
  hr.svg = { flemSetup, flemHand, gripHand, gripWire, solenoid, motorSvg, lenzSvg, galv }; // exposed so checks can render every case

  // ---- Rotation between two hand frames of the same handedness: axis-angle of R = M1·M0ᵀ.
  const rotTo = (M0, M1) => {
    const R = [0, 1, 2].map(i => [0, 1, 2].map(j => M1[0][i] * M0[0][j] + M1[1][i] * M0[1][j] + M1[2][i] * M0[2][j]));
    const th = Math.acos(Math.max(-1, Math.min(1, (R[0][0] + R[1][1] + R[2][2] - 1) / 2)));
    let k = [R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]];
    if (Math.hypot(...k) < 1e-6) {
      if (th < 1e-6) return { k: [0, 0, 1], th: 0 };
      k = [0, 1, 2].map(j => [R[0][j] + (j === 0), R[1][j] + (j === 1), R[2][j] + (j === 2)]).sort((a, b) => Math.hypot(...b) - Math.hypot(...a))[0]; // 180°: axis from R + I
    }
    const n = Math.hypot(...k); return { k: k.map(x => x / n), th };
  };
  const rod = (v, k, t) => { const c = Math.cos(t), s = Math.sin(t), kv = cross(k, v), d = dot(k, v); return v.map((x, i) => x * c + kv[i] * s + k[i] * d * (1 - c)); };
  const det = M => dot(M[0], cross(M[1], M[2]));
  hr.rotTo = rotTo; hr.rod = rod;

  const RULE = {
    L: `<b>Fleming's LEFT-hand rule</b> (motor effect: current + field → force). Hold your thumb, first finger and second finger at right angles. <b>F</b>irst finger = <b>F</b>ield (N → S), se<b>C</b>ond finger = <b>C</b>urrent (conventional, + to −), thu<b>M</b>b = <b>M</b>otion (the force). Memory aid <b>FBI</b>: thuMb = <b>F</b>orce, First finger = <b>B</b> field, seCond finger = <b>I</b> current.`,
    R: `<b>Fleming's RIGHT-hand rule</b> (generator: motion + field → induced current). thu<b>M</b>b = <b>M</b>otion of the wire, <b>F</b>irst finger = <b>F</b>ield (N → S), se<b>C</b>ond finger = induced <b>C</b>urrent (conventional). Motors use the Left hand, generators the Right. A current is induced only while the wire cuts field lines.`,
    G: `<b>Right-hand grip rule.</b> Straight wire: grip it with your right hand, thumb along the conventional current; your curled fingers show the field, which is circles round the wire. Solenoid: curl your fingers the way the current flows round the turns; your thumb points to the <b>N pole</b>. (From an end: current anticlockwise means N, clockwise means S.)`,
    Z: `<b>Lenz's law:</b> the induced current flows in the direction that <b>opposes the change</b> producing it. Faraday's law: the induced e.m.f. is proportional to the rate of change of magnetic flux linkage, so faster motion gives a bigger deflection. Use the grip rule on the coil to get the current from the pole.`
  };
  const EX = {
    L: `The field goes from N on the left to S on the right (→) and the current flows into the page (⊗). First finger right, second finger into the page: your thumb points <b>down</b>, so the wire is pushed down. Reverse the current (⊙) and the force is up; reverse the field as well and it is down again.`,
    R: `N on the left, S on the right (field →). The wire is pushed <b>up</b> through the field. Thumb up, first finger right: your second finger points <b>into the page ⊗</b>, and the galvanometer deflects. Move it down and the current reverses; hold it still and there is no current.`,
    G: `Current flows out of the page ⊙. Thumb towards you: your fingers curl <b>anticlockwise</b>, so a compass just above the wire points left. A solenoid with the current flowing down the near side of each turn: fingers curl down at the front, thumb points <b>right</b>, so the right end is N.`,
    Z: `Push the N pole of a magnet into a coil. To oppose it, the near end of the coil becomes <b>N</b> (N repels N). Pull it out and the near end becomes <b>S</b>, attracting it back. The galvanometer swings one way going in and the other way coming out, and reads zero while the magnet is still. The work you do against the push becomes electrical energy.`
  };
  const HINT = {
    L: 'Use your LEFT hand. Point the First finger along the Field and the seCond finger along the Current; the thuMb gives the force. Turn your hand until two fingers match, then read the third.',
    R: 'Use your RIGHT hand: thuMb = Motion, First finger = Field, seCond finger = induced Current.',
    G: 'Use your RIGHT hand: for a wire, thumb along the current and fingers curl with the field; for a solenoid, fingers curl with the current and the thumb points to N.',
    Z: 'The induced current opposes the change: a magnet coming in is repelled (like poles), a magnet leaving is attracted (unlike poles). Reversing the pole or the motion reverses the current.'
  };

  // ---- Challenges: a random setup, the student picks the missing direction. lv: 1 Easy, 2 Medium (the original set), 3 Hard.
  // show(S, Z) sets the diagram to the question's setup once it is answered.
  const perp = () => { const a = TT.pick(DIRS); return [a, TT.pick(DIRS.filter(d => d !== a && d !== OPP[a]))]; };
  const AT = { up: 'above', down: 'below', left: 'to the left of', right: 'to the right of' };
  const dirs = DIRS.map(d => [d, SHORT[d]]);
  const swing = d => !d ? 'zero' : Math.sign(d) === Math.sign(hr.lenz('N', 'in').deflect) ? 'right' : 'left'; // relative to "N pushed in swings right"
  const flipTxt = f => f === 'both' ? 'both the field and the current are' : f === 'B' ? 'only the field is' : 'only the current is';
  const MAKE = {
    L: lv => {
      if (lv === 3) {
        const k = TT.rint(0, 2);
        if (k === 0) {
          const [v, B] = perp(), I = OPP[v], F = hr.leftHand(B, I);
          return { q: `A beam of electrons travels ${LAB[v]} through a magnetic field pointing ${LAB[B]}. Which way is the force on the beam?`, opts: dirs, ans: F,
            why: `Electrons are negative, so the conventional current is ${LAB[I]}, opposite to their motion. Left hand: field ${LAB[B]}, current ${LAB[I]}, thumb gives ${LAB[F]}.`, show: S => { S.L.f = B; S.L.c = I; } };
        }
        if (k === 1) {
          const side = TT.pick(['out', 'in']), m = hr.motor(side);
          return { q: `End view of a d.c. motor: the N pole is on the left and the S pole on the right. In the coil side next to the N pole the current flows ${LAB[side]}. Seen from this end, which way does the coil turn?`,
            opts: [['clockwise', '↻ Clockwise'], ['anticlockwise', '↺ Anticlockwise']], ans: m.turn,
            why: `The field points right (N → S). Left side: current ${LAB[side]}, force ${LAB[m.left]}. The right side carries the current back the other way, so its force is ${LAB[m.right]}. The coil turns ${m.turn}.`, show: S => { S.motor = side; } };
        }
        const [B, I] = perp(), F = hr.leftHand(B, I), f = TT.pick(['B', 'I', 'both']), B2 = f === 'I' ? B : OPP[B], I2 = f === 'B' ? I : OPP[I], ans = hr.leftHand(B2, I2);
        return { q: `With the field ${LAB[B]} and the current ${LAB[I]}, the force on a wire is ${LAB[F]}. Now ${flipTxt(f)} reversed. Which way is the force?`, opts: dirs, ans,
          why: f === 'both' ? 'Reversing both the field and the current leaves the force the same.' : `Reversing one of them reverses the force: it is now ${LAB[ans]}.`, show: S => { S.L.f = B2; S.L.c = I2; } };
      }
      const [B, I] = perp(), F = hr.leftHand(B, I), miss = lv === 1 ? 'F' : TT.pick(['F', 'F', 'B', 'I']);
      const q = { F: `The field points ${LAB[B]} and the current flows ${LAB[I]}. Which way is the force on the wire?`, B: `The current flows ${LAB[I]} and the force on the wire is ${LAB[F]}. Which way does the magnetic field point?`, I: `The field points ${LAB[B]} and the force on the wire is ${LAB[F]}. Which way does the current flow?` }[miss];
      return { q: q + (lv === 1 ? ' (Left hand: First finger = Field, seCond finger = Current, thuMb = force.)' : ''), opts: dirs, ans: { F, B, I }[miss], why: `Left hand: First finger along the field (${LAB[B]}), seCond finger along the current (${LAB[I]}), thuMb gives the force (${LAB[F]}).`, show: S => { S.L.f = B; S.L.c = I; } };
    },
    R: lv => {
      if (lv === 3) {
        if (TT.rint(0, 1)) {
          const v = TT.pick(['up', 'down']), I = hr.rightHand(v, 'right');
          return { q: `End view of a generator: the N pole is on the left and the S pole on the right. At this instant the coil side nearest the N pole is moving ${LAB[v]}. Which way is the induced current in that side?`,
            opts: [['out', SHORT.out], ['in', SHORT.in]], ans: I, why: `Right hand: thuMb ${LAB[v]}, First finger along the field (right, N → S), seCond finger gives ${LAB[I]}.`, show: S => { S.R.v = v; S.R.f = 'right'; } };
        }
        const [v, B] = perp(), I = hr.rightHand(v, B), f = TT.pick(['v', 'B', 'both']), v2 = f === 'B' ? v : OPP[v], B2 = f === 'v' ? B : OPP[B], ans = hr.rightHand(v2, B2);
        const what = f === 'both' ? 'the wire moves the opposite way and the field is reversed' : f === 'v' ? 'the wire moves the opposite way (same field)' : 'the field is reversed (same motion)';
        return { q: `A wire moved ${LAB[v]} through a field pointing ${LAB[B]} has an induced current ${LAB[I]}. Now ${what}. Which way is the induced current?`, opts: dirs, ans,
          why: f === 'both' ? 'Reversing both the motion and the field leaves the current the same.' : `Reversing one of them reverses the current: it is now ${LAB[ans]}.`, show: S => { S.R.v = v2; S.R.f = B2; } };
      }
      const [v, B] = perp(), I = hr.rightHand(v, B), miss = lv === 1 ? 'I' : TT.pick(['I', 'I', 'v', 'B']);
      const q = { I: `A wire is moved ${LAB[v]} through a field pointing ${LAB[B]}. Which way is the induced current?`, v: `The field points ${LAB[B]} and the induced current flows ${LAB[I]}. Which way is the wire moving?`, B: `A wire moving ${LAB[v]} has an induced current ${LAB[I]}. Which way does the field point?` }[miss];
      return { q: q + (lv === 1 ? ' (Right hand: thuMb = Motion, First finger = Field, seCond finger = Current.)' : ''), opts: dirs, ans: { I, v, B }[miss], why: `Right hand: thuMb along the motion (${LAB[v]}), First finger along the field (${LAB[B]}), seCond finger gives the current (${LAB[I]}).`, show: S => { S.R.v = v; S.R.f = B; } };
    },
    G: lv => {
      const t = lv === 1 ? TT.pick([0, 2]) : TT.rint(0, 3), cur = TT.pick(['out', 'in']), front = TT.pick(['up', 'down']), n = hr.gripSolenoid(front);
      const four = ['up', 'down', 'left', 'right'].map(d => [d, SHORT[d]]), wire = S => { S.G.kind = 'wire'; S.G.cur = cur; }, sol = S => { S.G.kind = 'sol'; S.G.front = front; };
      const ends = [['left', '← Left end'], ['right', 'Right end →']];
      if (lv === 3) {
        const k = TT.rint(0, 2);
        if (k === 0) {
          const c = TT.pick(['up', 'down', 'left', 'right']), at = TT.pick(['up', 'down', 'left', 'right'].filter(d => d !== c && d !== OPP[c])), ans = hr.wireField(c, at);
          return { q: `A straight wire lies on the page and carries a current ${LAB[c]}. Which way does the magnetic field point at a spot just ${AT[at]} the wire?`, opts: [['out', SHORT.out], ['in', SHORT.in]], ans,
            why: `Right thumb along the current (${LAB[c]}): your fingers curl ${LAB[ans]} on the side ${AT[at]} the wire.`, show: () => { } };
        }
        if (k === 1) return { q: `In a horizontal solenoid the current flows ${front} the near side of each turn. A plotting compass is placed inside the solenoid, on its axis. Which way does the compass's N end point?`, opts: four.slice(2), ans: n,
          why: `Grip rule: the ${n} end is N. Inside a solenoid the field runs from the S end to the N end, so the compass points ${n}.`, show: sol };
        return { q: `A horizontal solenoid has its N pole at the ${n} end. The battery is then connected the other way round. Which end is the N pole now?`, opts: ends, ans: OPP[n],
          why: `Reversing the current reverses the field, so N moves to the ${OPP[n]} end.`, show: S => { S.G.kind = 'sol'; S.G.front = OPP[front]; } };
      }
      if (t === 0) return { q: `Current flows ${LAB[cur]} along a straight wire. Seen from the front, which way do the field lines go round?` + (lv === 1 ? ' (Point your right thumb along the current.)' : ''), opts: [['clockwise', '↻ Clockwise'], ['anticlockwise', '↺ Anticlockwise']], ans: hr.wireSense(cur), why: `Right thumb ${cur === 'out' ? 'towards you' : 'into the page'}: your fingers curl ${hr.wireSense(cur)}.`, show: wire };
      if (t === 1) { const at = TT.pick(Object.keys(AT)), ans = hr.wireField(cur, at); return { q: `Current flows ${LAB[cur]} along a straight wire. A plotting compass sits just ${AT[at]} the wire. Which way does its N end point?`, opts: four, ans, why: `The field circles ${hr.wireSense(cur)}; just ${AT[at]} the wire that is ${LAB[ans]}.`, show: wire }; }
      if (t === 2) return { q: `In a horizontal solenoid the current flows ${front} the near side of each turn. Which end is the N pole?` + (lv === 1 ? ' (Curl your right fingers with the current; your thumb points to N.)' : ''), opts: ends, ans: n, why: `Curl your right fingers ${front} at the front: your thumb points ${n}, so the ${n} end is N.`, show: sol };
      return { q: `A horizontal solenoid has its N pole at the ${n} end. Which way does the current flow on the near side of each turn?`, opts: [['up', '↑ Up'], ['down', '↓ Down']], ans: front, why: `Thumb ${n} (to N): your fingers curl ${front} on the near side.`, show: sol };
    },
    Z: lv => {
      const t = lv === 1 ? TT.rint(0, 1) : TT.rint(0, 3), pole = TT.pick(['N', 'S']), move = TT.pick(['in', 'out']), r = hr.lenz(pole, move), act = move === 'in' ? 'pushed into' : 'pulled out of';
      const show = m => (S, Z) => { Z.pole = pole; Z.speed = 1; Z.mx = Z.to = LX.out; S.pendingLenz = m; };
      const three = [['left', '← Left'], ['zero', 'No swing'], ['right', 'Right →']];
      if (lv === 3) {
        const k = TT.rint(0, 2);
        if (k === 0) {
          const first = TT.pick(['left', 'right']), ans = first === 'left' ? 'right' : 'left';
          return { q: `A bar magnet falls ${pole}-pole first straight through a vertical coil. As it enters the coil the galvanometer swings ${first}. Which way does it swing as the magnet leaves the bottom of the coil?`, opts: three, ans,
            why: `Entering, the flux through the coil grows; leaving, it shrinks, so the induced current reverses and the needle swings ${ans} (further, as the magnet is falling faster).`, show: show('in') };
        }
        if (k === 1) return { q: `The switch in the coil's circuit is open. The ${pole} pole of a magnet is ${act} the coil. Does the coil attract or repel the magnet?`, opts: [['attract', 'Attracts'], ['repel', 'Repels'], ['neither', 'Neither']], ans: 'neither',
          why: 'An e.m.f. is still induced, but with no complete circuit there is no current, so the coil has no magnetic field and exerts no force.', show: show(move) };
        const a = swing(hr.lenz(pole, 'in').deflect), b = swing(hr.lenz(pole, 'out').deflect), W = { left: 'left', right: 'right', zero: 'no swing' };
        const seq = (x, y, z) => [`${x}-${y}-${z}`, `${W[x]}, ${W[y]}, ${W[z]}`.replace(/^./, c => c.toUpperCase())];
        return { q: `Pushing the N pole into a coil makes the galvanometer swing right. The ${pole} pole is pushed in, held still inside the coil, then pulled out. What does the needle do?`,
          opts: TT.shuffle([seq(a, 'zero', b), seq(a, 'zero', a), seq(a, b, 'zero'), seq(b, 'zero', a)]), ans: `${a}-zero-${b}`,
          why: `Pushing the ${pole} pole in swings it ${a}; held still there is no change of flux, so no current; pulling out reverses the current, so it swings ${b}.`, show: show('in') };
      }
      if (t === 0) return { q: `The ${pole} pole of a magnet is ${act} a coil. What pole forms at the end of the coil nearest the magnet?` + (lv === 1 ? ' (The coil opposes the motion.)' : ''), opts: [['N', 'N'], ['S', 'S']], ans: r.near, why: `The induced current opposes the ${move === 'in' ? 'approach: like poles repel' : 'removal: unlike poles attract'}, so the near end is ${r.near}.`, show: show(move) };
      if (t === 1) return { q: `The ${pole} pole of a magnet is ${act} a coil. Does the coil attract or repel the magnet?` + (lv === 1 ? ' (The coil opposes the motion.)' : ''), opts: [['attract', 'Attracts'], ['repel', 'Repels']], ans: r.force, why: `Lenz's law: the coil opposes the motion, so it ${r.force}s a magnet that is ${move === 'in' ? 'coming in' : 'going away'}.`, show: show(move) };
      if (t === 2) {
        const m = TT.pick(['in', 'out', 'still']), ans = swing(hr.lenz(pole, m).deflect);
        return { q: `Pushing the N pole into a coil makes the galvanometer swing right. Which way does it swing when the ${pole} pole is ${m === 'still' ? 'held still inside the coil' : m === 'in' ? 'pushed in' : 'pulled out'}?`, opts: three, ans,
          why: m === 'still' ? 'No motion, no change in flux, so no induced current.' : 'Reversing the pole or the motion reverses the current; reversing both keeps it the same.', show: show(m) };
      }
      return { q: `A magnet is pushed into a coil, then pushed in again twice as fast. Compared with the first time, the galvanometer deflection is…`, opts: [['smaller', 'Smaller'], ['same', 'The same'], ['bigger', 'Bigger']], ans: 'bigger', why: 'Faster motion means a faster change of flux, so a bigger induced e.m.f. and current (Faraday\'s law).', show: (S, Z) => { Z.pole = pole; Z.speed = 2; Z.mx = Z.to = LX.out; S.pendingLenz = 'in'; } };
    }
  };
  hr.makeQ = (mode, lv = 2) => MAKE[mode](lv);

  TT.tools.handrules = {
    name: 'Physics rules: Fleming & grip', subject: 'Physics', level: 'Sec 3–4',
    blurb: 'Fleming\'s left- and right-hand rules, the right-hand grip rule and Lenz\'s law, with a 3D hand that turns to match the field, current and motion.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const S = { mode: 'L', L: { f: 'right', c: 'in', last: hr.handFrame('left', 'right', 'in') }, R: { v: 'up', f: 'right', last: hr.handFrame('right', 'up', 'right') }, G: { kind: 'wire', cur: 'out', front: 'down' }, motor: 'out', phi: 0 };
      const Z = { pole: 'N', speed: 1, mx: LX.out, to: LX.out, live: null, move: null, needle: 0 };
      const H = { M: null, from: null, rot: null, t: 1, target: null, view: null };
      let ch = null, pick = null, raf = 0, last = 0;
      const mk = 'B I F K'.split(' ').map(k => `<marker id="hr-m${COL[k].slice(1)}" viewBox="0 0 10 10" refX="3" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0L10 5L0 10z" fill="${COL[k]}"/></marker>`).join('');
      el.innerHTML = `<style>
        .hr-root button{min-height:44px}
        .hr-modes{margin-bottom:12px}
        .hr-figs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:10px}
        .hr-svg{width:100%;display:block;border:1px solid var(--line);border-radius:16px;background:linear-gradient(#fdfdff,#eef2f8)}
        .hr-t{font:700 13px Nunito,system-ui,sans-serif;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}
        .hr-lab{font-weight:700;margin:12px 0 4px}
        .hr-extra .hr-svg{max-width:520px}
        .hr-mv{transform-box:fill-box;transform-origin:center}
        .hr-anim.hr-mv{animation:hr-push 2.6s ease-in-out infinite}
        .hr-anim.hr-needle{animation:hr-needle 2.6s ease-in-out infinite}
        .hr-flow{stroke-dasharray:10 9}.hr-anim.hr-flow{animation:hr-flow 1.1s linear infinite}
        @keyframes hr-push{0%{transform:none;opacity:0}6%{transform:none;opacity:1}70%{transform:translate(var(--dx),var(--dy)) scale(var(--s))}86%{opacity:1;transform:translate(var(--dx),var(--dy)) scale(var(--s))}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(var(--s))}}
        @keyframes hr-needle{0%,6%{transform:rotate(0)}18%,66%{transform:rotate(var(--a))}80%,100%{transform:rotate(0)}}
        @keyframes hr-flow{to{stroke-dashoffset:-38}}
        @media (prefers-reduced-motion:reduce){.hr-anim{animation:none!important}.hr-needle{transform:rotate(var(--a))}}
      </style>
      <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${mk}
        <linearGradient id="hr-steel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f6fa"/><stop offset=".5" stop-color="#c9cfdb"/><stop offset="1" stop-color="#98a1b3"/></linearGradient>
        <radialGradient id="hr-cur" cx=".35" cy=".35" r=".7"><stop offset="0" stop-color="#ffd9b0"/><stop offset=".5" stop-color="#d98d4e"/><stop offset="1" stop-color="#8a4f22"/></radialGradient>
        <linearGradient id="hr-gloss" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#7a3f25" stop-opacity=".12"/></linearGradient>
        <filter id="hr-sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#16181f" flood-opacity=".22"/></filter></defs></svg>
      <div class="hr-root">
        <div class="seg hr-modes" role="group" aria-label="Rule">
          <button data-m="L">Left-hand rule (motor)</button><button data-m="R">Right-hand rule (generator)</button><button data-m="G">Grip rule</button><button data-m="Z">Lenz's law</button></div>
        <div class="split">
          <div><div class="hr-figs"><svg id="hr-a" class="hr-svg" viewBox="0 0 380 380" role="img"></svg><svg id="hr-b" class="hr-svg" viewBox="0 0 380 380" role="img"></svg></div>
            <div class="card hr-extra" id="hr-x"><b>Worked example: d.c. motor coil</b>
              <svg id="hr-mo" class="hr-svg" viewBox="0 0 360 232" role="img" aria-label="End view of a motor coil between N and S poles"></svg>
              <p id="hr-mot"></p><div class="row"><button id="hr-mrev">Reverse the current</button></div></div></div>
          <div class="panel">
            <div id="hr-ctl"></div>
            <p class="big" id="hr-big" aria-live="polite" style="font-size:clamp(20px,2.4vw,28px);line-height:1.25"></p>
            <ul class="facts" id="hr-f"></ul>
            <div class="card"><b>The rule</b><p id="hr-rule"></p></div>
            <div class="card"><b>Worked example</b><p id="hr-ex"></p></div>
            <div class="card"><b>Challenge</b><p id="hr-q"></p><div class="seg" id="hr-opts" role="group" aria-label="Your answer"></div>
              <div class="row"><button class="pri" id="hr-chk">Check</button><button id="hr-new">New challenge</button>${TT.levelSel('hr')}</div><p id="hr-r" aria-live="polite"></p></div>
          </div>
        </div>
      </div>`;
      const $ = id => el.querySelector('#' + id);

      // ---- hand: rotate smoothly to each new frame
      const setHand = (names, view) => {
        H.view = view;
        if (names) {
          const T = names.map(n => V[n].slice());
          if (!H.M || still || Math.sign(det(H.M)) !== Math.sign(det(T))) { H.M = T; H.t = 1; }
          else if (T.some((v, i) => dot(v, H.M[i]) < 1 - 1e-9)) { H.from = H.M; H.rot = rotTo(H.M, T); H.t = 0; }
          H.target = T;
        }
        drawHand(); wake();
      };
      const drawHand = () => { if (H.M && S.mode !== 'Z') $('hr-b').innerHTML = H.view(H.M); };

      // ---- one animation loop per mount: hand rotation, motor coil, Lenz magnet and needle
      const tick = now => {
        if (!el.isConnected) { raf = 0; return; }
        const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
        let more = false;
        if (H.t < 1) {
          H.t = Math.min(1, H.t + dt / .7); const e = H.t < .5 ? 2 * H.t * H.t : 1 - (2 - 2 * H.t) ** 2 / 2;
          H.M = H.t < 1 ? H.from.map(v => rod(v, H.rot.k, H.rot.th * e)) : H.target; drawHand(); more = true;
        }
        if (S.mode === 'L' && !still) { S.phi += (hr.motor(S.motor).turn === 'clockwise' ? -1 : 1) * 1.2 * dt; $('hr-mo').innerHTML = motorSvg(S.motor, S.phi); more = true; }
        if (S.mode === 'Z' && (Z.mx !== Z.to || Math.abs(Z.needle) > .05)) {
          const v = Z.speed === 2 ? 190 : 70, moving = Z.mx !== Z.to;
          if (moving) Z.mx = Z.mx < Z.to ? Math.min(Z.to, Z.mx + v * dt) : Math.max(Z.to, Z.mx - v * dt);
          const goal = moving ? Z.live.deflect * 26 : 0;
          Z.needle += (goal - Z.needle) * Math.min(1, dt * 9);
          if (Z.mx === Z.to && Math.abs(Z.needle) <= .05) { Z.needle = 0; Z.live = null; }
          drawLenz(); more = true;
        }
        raf = more ? requestAnimationFrame(tick) : 0;
      };
      const wake = () => { if (!raf && !still) { last = 0; raf = requestAnimationFrame(tick); } };

      const drawLenz = () => {
        $('hr-a').innerHTML = lenzSvg(Z.pole, Z.mx, Z.live, Z.move, Z.needle);
        const side = Z.needle > 1 ? 'right' : Z.needle < -1 ? 'left' : 'zero';
        $('hr-b').innerHTML = head('Centre-zero galvanometer', 'The needle swings only while the flux changes') + galv(190, 262, 150, Z.needle, false)
          + txt(70, 285, 'left', '#5b6474', 'middle', 13) + txt(310, 285, 'right', '#5b6474', 'middle', 13) + txt(190, 330, `Needle: ${side}`, COL.K, 'middle', 18);
      };
      const lenzGo = move => {
        Z.move = move;
        if (move === 'still') { Z.to = Z.mx; Z.live = null; Z.needle = 0; drawLenz(); text(); return; }
        Z.live = hr.lenz(Z.pole, move, Z.speed); Z.mx = move === 'in' ? LX.out : LX.in; Z.to = move === 'in' ? LX.in : LX.out;
        if (still) { Z.mx = Z.to; Z.needle = Z.live.deflect * 26; }
        drawLenz(); text(); wake();
      };

      // ---- controls
      const segRow = (label, key, vals, cur) => `<p class="hr-lab">${label}</p><div class="seg" role="group" aria-label="${label}">${vals.map(([v, t]) => `<button data-k="${key}" data-v="${v}" aria-pressed="${String(v) === String(cur)}">${t}</button>`).join('')}</div>`;
      const controls = () => {
        if (S.mode === 'L') return segRow('Field: First finger (N → S)', 'f', dirs, S.L.f) + segRow('Current: seCond finger (+ → −)', 'c', dirs, S.L.c)
          + `<div class="row" style="margin-top:8px"><button data-act="rf">Reverse the field</button><button data-act="rc">Reverse the current</button></div>`;
        if (S.mode === 'R') return segRow('Motion of the wire: thuMb', 'v', dirs, S.R.v) + segRow('Field: First finger (N → S)', 'f', dirs, S.R.f)
          + `<div class="row" style="margin-top:8px"><button data-act="rv">Reverse the motion</button><button data-act="rf">Reverse the field</button></div>`;
        if (S.mode === 'G') return segRow('Shape', 'kind', [['wire', 'Straight wire'], ['sol', 'Solenoid']], S.G.kind)
          + (S.G.kind === 'wire' ? segRow('Current', 'cur', [['out', '⊙ Up the wire (out of page)'], ['in', '⊗ Down the wire (into page)']], S.G.cur)
            : segRow('Current on the near side of the turns', 'front', [['up', '↑ Up'], ['down', '↓ Down']], S.G.front) + `<div class="row" style="margin-top:8px"><button data-act="bat">Turn the battery round</button></div>`);
        return segRow('Pole facing the coil', 'pole', [['N', 'N pole'], ['S', 'S pole']], Z.pole) + segRow('Speed', 'speed', [[1, 'Slow'], [2, 'Fast']], Z.speed)
          + `<div class="row" style="margin-top:8px"><button class="pri" data-act="in">Push magnet in</button><button class="pri" data-act="out">Pull magnet out</button><button data-act="still">Hold still</button></div>`;
      };
      const li = a => a.map(x => `<li>${x}</li>`).join('');
      const text = () => {
        const big = $('hr-big'), f = $('hr-f');
        if (S.mode === 'L') {
          const { f: B, c: I } = S.L, F = hr.leftHand(B, I);
          big.innerHTML = F ? `Force on the wire: <b>${LAB[F]}</b>` : 'No force: the current is parallel to the field';
          f.innerHTML = li(F ? [`First finger → Field: ${LAB[B]} (N to S).`, `seCond finger → Current: ${LAB[I]} (conventional, + to −).`, `thuMb → Force: <b>${LAB[F]}</b>.`,
            `Reverse only the field: force ${LAB[hr.leftHand(OPP[B], I)]}. Reverse only the current: force ${LAB[hr.leftHand(B, OPP[I])]}. Reverse both: ${LAB[hr.leftHand(OPP[B], OPP[I])]} again.`,
            'A bigger current, a stronger magnet or more wire in the field gives a bigger force.']
            : ['A wire carrying current along the field lines feels no force. Turn the wire so it cuts across the field.', 'The force is biggest when the current is at right angles to the field.']);
          $('hr-mot').innerHTML = (m => `End view, looking along the axle. Left side: current ${LAB[S.motor]}, force <b>${m.left}</b>. Right side: current ${LAB[OPP[S.motor]]}, force <b>${m.right}</b>. So the coil turns <b>${m.turn}</b>. The split-ring commutator reverses the current every half turn, so the side on the left always carries the same current and the coil keeps turning the same way.`)(hr.motor(S.motor));
        } else if (S.mode === 'R') {
          const { v, f: B } = S.R, I = hr.rightHand(v, B);
          big.innerHTML = I ? `Induced current: <b>${LAB[I]}</b>` : 'No current: the wire moves along the field lines';
          f.innerHTML = li(I ? [`thuMb → Motion: ${LAB[v]}.`, `First finger → Field: ${LAB[B]} (N to S).`, `seCond finger → induced Current: <b>${LAB[I]}</b>. The galvanometer deflects while the wire moves.`,
            `Reverse the motion or the field and the current reverses (${LAB[OPP[I]]}).`, 'Move faster, use a stronger magnet or more turns: bigger induced e.m.f., bigger deflection.', `Check with the left-hand rule: the force on this current is ${LAB[hr.leftHand(B, I)]}, opposing the motion (Lenz's law).`]
            : ['The wire must cut field lines to induce an e.m.f. Moving along them cuts none.']);
        } else if (S.mode === 'G') {
          if (S.G.kind === 'wire') {
            const c = S.G.cur, s = hr.wireSense(c);
            big.innerHTML = `Field lines: <b>${s}</b> circles`;
            f.innerHTML = li([`Thumb along the current (${LAB[c]}): fingers curl ${s}.`, `Compass just above the wire points ${LAB[hr.wireField(c, 'up')]}; just below it points ${LAB[hr.wireField(c, 'down')]}.`,
              'The circles are closer together near the wire, where the field is strongest.', 'Reverse the current and every compass needle turns round.']);
          } else {
            const n = hr.gripSolenoid(S.G.front);
            big.innerHTML = `N pole at the <b>${n}</b> end`;
            f.innerHTML = li([`Fingers curl with the current (${S.G.front} the near side): thumb points ${n}, to the N pole.`, 'Outside, field lines go from N round to S; inside they run from S to N, strong and uniform.',
              `From the ${n} end the current looks anticlockwise (N); from the ${OPP[n]} end clockwise (S).`, 'Reverse the current (turn the battery round) and the poles swap.', 'More turns, a bigger current or an iron core: a stronger electromagnet.']);
          }
        } else {
          const r = Z.move === 'in' || Z.move === 'out' ? hr.lenz(Z.pole, Z.move, Z.speed) : null;
          big.innerHTML = r ? `Near end becomes <b>${r.near}</b>: needle swings <b>${r.deflect > 0 ? 'right' : 'left'}</b>` : 'Magnet still: no induced current';
          f.innerHTML = li(r ? [`The ${Z.pole} pole is ${Z.move === 'in' ? 'pushed in' : 'pulled out'}, so the coil makes its near end ${r.near} to ${r.force} it (Lenz's law).`,
            `Grip rule on the coil: current flows ${r.front} the near side of the turns.`, `Reverse the pole or the motion and the needle swings the other way. Reverse both and it swings the same way.`,
            `${Z.speed === 2 ? 'Fast' : 'Slow'} motion: ${Z.speed === 2 ? 'a big' : 'a small'} deflection. Faster change of flux, bigger induced e.m.f. (Faraday's law).`, 'The needle returns to zero as soon as the magnet stops.']
            : ['No motion means no change in flux linkage, so no e.m.f. is induced, even with the magnet inside the coil.']);
        }
      };
      const render = () => {
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === S.mode));
        $('hr-ctl').innerHTML = controls(); $('hr-rule').innerHTML = RULE[S.mode]; $('hr-ex').innerHTML = EX[S.mode];
        $('hr-x').hidden = S.mode !== 'L';
        const a = $('hr-a'), b = $('hr-b');
        if (S.mode === 'L') {
          const { f: B, c: I } = S.L, F = hr.leftHand(B, I);
          a.innerHTML = flemSetup('L', B, I, I, F); a.setAttribute('aria-label', `Wire between magnet poles. Field ${LAB[B]}, current ${LAB[I]}, force ${F ? LAB[F] : 'none'}.`);
          b.setAttribute('aria-label', 'A left hand with thumb, first and second fingers at right angles');
          if (F) S.L.last = hr.handFrame('left', B, I); // parallel: keep the last left-hand pose, faded
          setHand(S.L.last, M => flemHand(M, 'L', F && [F, B, I], !F));
          $('hr-mo').innerHTML = motorSvg(S.motor, S.phi);
        } else if (S.mode === 'R') {
          const { v, f: B } = S.R, I = hr.rightHand(v, B), axis = I || DIRS.find(d => dot(V[d], V[v]) === 0 && !(d === 'in' || d === 'out')) || 'right';
          a.innerHTML = flemSetup('R', B, axis, I, v); a.setAttribute('aria-label', `Wire moved ${LAB[v]} through a field ${LAB[B]}; induced current ${I ? LAB[I] : 'none'}.`);
          b.setAttribute('aria-label', 'A right hand with thumb, first and second fingers at right angles');
          if (I) S.R.last = hr.handFrame('right', v, B);
          setHand(S.R.last, M => flemHand(M, 'R', I && [v, B, I], !I));
        } else if (S.mode === 'G') {
          const wire = S.G.kind === 'wire', u = wire ? (S.G.cur === 'out' ? 'up' : 'down') : hr.gripSolenoid(S.G.front);
          a.innerHTML = wire ? gripWire(S.G.cur) : solenoid(S.G.front);
          a.setAttribute('aria-label', wire ? `Field circles round a wire carrying current ${LAB[S.G.cur]}` : `Solenoid with its N pole at the ${u} end`);
          b.setAttribute('aria-label', 'A right hand gripping, thumb straight and fingers curled');
          const w = name(cross(V[u], V.out));
          setHand([u, 'out', w], M => gripHand(M, wire ? 'wire' : 'sol'));
        } else {
          a.setAttribute('aria-label', 'A bar magnet moving into or out of a coil'); b.setAttribute('aria-label', 'A centre-zero galvanometer');
          drawLenz();
        }
        text(); wake();
      };
      $('hr-ctl').addEventListener('click', e => {
        const t = e.target.closest('button'); if (!t) return;
        const k = t.dataset.k, v = t.dataset.v, act = t.dataset.act;
        if (k) {
          if (S.mode === 'Z') { Z[k] = k === 'speed' ? +v : v; Z.live = null; Z.needle = 0; Z.move = null; Z.mx = Z.to = LX.out; }
          else S[S.mode][k] = v;
        }
        if (act === 'rf') S[S.mode].f = OPP[S[S.mode].f];
        if (act === 'rc') S.L.c = OPP[S.L.c];
        if (act === 'rv') S.R.v = OPP[S.R.v];
        if (act === 'bat') S.G.front = OPP[S.G.front];
        if (act === 'in' || act === 'out' || act === 'still') { $('hr-ctl').innerHTML = controls(); lenzGo(act); return; }
        render();
      });
      $('hr-mrev').onclick = () => { S.motor = OPP[S.motor]; render(); };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { if (S.mode === b.dataset.m) return; S.mode = b.dataset.m; render(); newCh(); if (S.mode === 'Z') lenzGo('in'); });

      const drawOpts = () => { $('hr-opts').innerHTML = ch.opts.map(([v, t]) => `<button data-a="${v}" aria-pressed="${pick === v}">${t}</button>`).join(''); };
      const newCh = () => { ch = hr.makeQ(S.mode, TT.level('hr')); pick = null; $('hr-q').textContent = ch.q; $('hr-r').textContent = ''; $('hr-r').className = ''; drawOpts(); };
      $('hr-opts').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; pick = b.dataset.a; drawOpts(); };
      $('hr-new').onclick = $('hr-lvl').onchange = newCh;
      $('hr-chk').onclick = () => {
        const r = $('hr-r');
        if (pick == null) { r.className = 'bad'; r.textContent = 'Pick an answer first.'; return; }
        const ok = pick === ch.ans;
        r.className = ok ? 'ok' : 'bad';
        r.textContent = ok ? `Correct. ${ch.why} The diagram now shows it.` : `Not yet. ${HINT[S.mode]}`;
        if (ok) { ch.show(S, Z); render(); if (S.pendingLenz) { lenzGo(S.pendingLenz); S.pendingLenz = null; } }
      };

      render(); newCh();
    }
  };

  // Printable worksheet question (worksheet.js): multiple choice from a random rule.
  TT.qmakers.handrules = { make: lv => { const c = hr.makeQ(TT.pick(['L', 'R', 'G', 'Z']), lv), choices = c.opts.map(o => o[1]); return { q: c.q, a: c.opts.find(o => o[0] === c.ans)[1], choices }; } };
})(globalThis.TT = globalThis.TT || {});
