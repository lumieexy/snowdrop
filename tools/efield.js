(TT => {
  // ---- Pure logic, SI units, y upwards. Constants from the H2 Physics data list. ----
  const ef = TT.efield = {
    k: 8.99e9, e: 1.60e-19, me: 9.11e-31, mp: 1.67e-27, g: 9.81,
    // cs: [{x, y, q}] in m and C. E is a vector sum, V a scalar sum.
    field(cs, x, y) {
      let Ex = 0, Ey = 0, V = 0;
      const parts = cs.map(c => {
        const dx = x - c.x, dy = y - c.y, r = Math.hypot(dx, dy), E = ef.k * c.q / (r * r), p = { r, E, Ex: E * dx / r, Ey: E * dy / r, V: ef.k * c.q / r };
        Ex += p.Ex; Ey += p.Ey; V += p.V; return p;
      });
      return { Ex, Ey, E: Math.hypot(Ex, Ey), V, parts };
    },
    // Follow a field line from (x, y): sgn +1 along E, −1 against it. Stops at the box edge or next to a charge of the right sign.
    trace(cs, x, y, sgn, box, h = 0.001) {
      const pts = [[x, y]], dir = (x, y) => { const f = ef.field(cs, x, y); return [sgn * f.Ex / f.E, sgn * f.Ey / f.E]; };
      for (let n = 0; n < 800; n++) {
        const [u1, v1] = dir(x, y), [u2, v2] = dir(x + u1 * h / 2, y + v1 * h / 2);
        if (!isFinite(u2) || !isFinite(v2)) return { pts, end: 'stop' };
        x += u2 * h; y += v2 * h; pts.push([x, y]);
        if (x < box[0] || x > box[2] || y < box[1] || y > box[3]) return { pts, end: 'edge' };
        if (cs.some(c => Math.hypot(x - c.x, y - c.y) < 0.004 && c.q * sgn < 0)) return { pts, end: 'charge' };
      }
      return { pts, end: 'stop' };
    },
    // Marching squares: segments where the grid G[j][i] crosses level, in grid units.
    contour(G, level) {
      const out = [];
      for (let j = 0; j < G.length - 1; j++) for (let i = 0; i < G[0].length - 1; i++) {
        const a = G[j][i], b = G[j][i + 1], c = G[j + 1][i + 1], d = G[j + 1][i];
        if (![a, b, c, d].every(isFinite)) continue;
        const p = [], ed = (v1, v2, x1, y1, x2, y2) => { if ((v1 - level) * (v2 - level) < 0) { const t = (level - v1) / (v2 - v1); p.push([x1 + (x2 - x1) * t, y1 + (y2 - y1) * t]); } };
        ed(a, b, i, j, i + 1, j); ed(b, c, i + 1, j, i + 1, j + 1); ed(c, d, i + 1, j + 1, i, j + 1); ed(d, a, i, j + 1, i, j);
        if (p.length >= 2) out.push([...p[0], ...p[1]]); if (p.length === 4) out.push([...p[2], ...p[3]]);
      }
      return out;
    },
    // Charge q, mass m between plates: top at potential V, bottom at 0, gap d, length L, entering along the middle at v0.
    beam(q, m, V, d, L, v0) {
      const E = V / d, a = -q * E / m, t = L / v0, y = 0.5 * a * t * t;   // E points down, so the force on q is −qE (upwards for an electron)
      return { E, F: Math.abs(q) * E, a, t, y, vy: a * t, angle: Math.atan2(a * t, v0) * 180 / Math.PI, hit: Math.abs(y) > d / 2 ? v0 * Math.sqrt(d / Math.abs(a)) : null };
    },
  };
  const n3 = v => { if (!isFinite(v)) return '—'; const x = +(+v).toPrecision(3); return (x < 0 ? '−' : '') + Math.abs(x); };
  const sup = n => String(n).replace(/./g, c => c === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]);
  const sum = a => a.map((v, i) => i && v < 0 ? `(${sci(v)})` : sci(v)).join(' + ');
  const sci = v => { if (!isFinite(v)) return '—'; const a = Math.abs(v); if (a === 0 || (a >= 0.01 && a < 1e5)) return n3(v); let x = Math.floor(Math.log10(a)), m = +(a / 10 ** x).toPrecision(3); if (m >= 10) { m = +(m / 10).toPrecision(3); x++; } return (v < 0 ? '−' : '') + m + ' × 10' + sup(x); };
  ef.check = (ch, str) => { const x = parseFloat(String(str).replace(/[−–]/g, '-').replace(/\s*[x×]\s*10\^?/i, 'e')); return isFinite(x) && Math.abs(x - ch.ans) <= Math.abs(ch.ans) * 0.01; };
  // Question maker: 1 Easy (one formula), 2 Medium (the original three), 3 Hard (two charges, energy, balance).
  ef.makeQ = (lvl = 2) => {
    const sg = q => (q > 0 ? '+' : '−') + Math.abs(q);
    if (lvl === 1) {
      if (TT.rint(0, 1)) { const V = TT.rint(1, 10) * 100, d = TT.pick([0.01, 0.02, 0.04, 0.05, 0.1]); return { q: `Two parallel plates are ${d} m apart with a p.d. of ${V} V between them. Find the electric field strength between them, in V m⁻¹.`, ans: V / d, how: `E = V/d = ${V} / ${d} = ${sci(V / d)} V m⁻¹`, hint: 'In a uniform field E = V/d, with d in metres.' }; }
      const q = TT.rint(1, 9), E = TT.rint(1, 9) * 1000; return { q: `A charge of ${q} μC is placed in a uniform electric field of ${E} N C⁻¹. Find the force on it, in N.`, ans: q * 1e-6 * E, how: `F = qE = ${q} × 10⁻⁶ × ${E} = ${sci(q * 1e-6 * E)} N`, hint: 'F = qE, and 1 μC = 10⁻⁶ C.' };
    }
    if (lvl === 3) {
      const k = TT.rint(0, 3);
      if (k === 0) { const Q1 = TT.rint(1, 9), Q2 = TT.rint(1, 9), D = TT.rint(5, 20) * 2, x = D * Math.sqrt(Q1) / (Math.sqrt(Q1) + Math.sqrt(Q2));
        return { q: `Charges of +${Q1} nC and +${Q2} nC are ${D} cm apart. Find the distance from the +${Q1} nC charge, in cm, of the point between them where the electric field strength is zero.`, ans: x, how: `kQ₁/x² = kQ₂/(${D} − x)², so x/(${D} − x) = √(${Q1}/${Q2}); x = ${n3(x)} cm`, hint: 'Set the two field strengths equal: Q₁/x² = Q₂/(D − x)², then take square roots.' }; }
      if (k === 1) { const Q = TT.rint(1, 9), q = TT.rint(1, 5), r1 = TT.rint(10, 20), r2 = TT.rint(2, 8), W = ef.k * Q * 1e-9 * q * 1e-9 * (1 / (r2 / 100) - 1 / (r1 / 100));
        return { q: `A +${q} nC charge is moved from ${r1} cm to ${r2} cm away from a fixed +${Q} nC charge. Find the work done on it, in J.`, ans: W, how: `W = qΔV = q·kQ(1/r₂ − 1/r₁) = ${q} × 10⁻⁹ × 8.99 × 10⁹ × ${Q} × 10⁻⁹ × (1/${r2 / 100} − 1/${r1 / 100}) = ${sci(W)} J`, hint: 'Work done = charge × change in potential, with V = kQ/r at each point (r in metres).' }; }
      if (k === 2) { const m = TT.rint(10, 60) / 10, n = TT.rint(1, 6), d = TT.rint(5, 20), V = m * 1e-15 * ef.g * (d / 1000) / (n * ef.e);
        return { q: `An oil drop of mass ${m} × 10⁻¹⁵ kg carries ${n} extra electron${n > 1 ? 's' : ''}. It is held still between horizontal plates ${d} mm apart. Find the p.d. between the plates, in V. (g = 9.81 m s⁻², e = 1.60 × 10⁻¹⁹ C)`, ans: V, how: `Electric force balances weight: neV/d = mg, so V = mgd/(ne) = ${sci(V)} V`, hint: 'Balance: qE = mg with q = ne and E = V/d.' }; }
      const Q1 = TT.rint(1, 9), Q2 = TT.rint(1, 9), D = TT.rint(2, 10) * 2, E = ef.k * (Q1 + Q2) * 1e-9 / (D / 200) ** 2;
      return { q: `A +${Q1} nC charge and a ${sg(-Q2)} nC charge are ${D} cm apart. Find the electric field strength at the midpoint between them, in N C⁻¹.`, ans: E, how: `Both fields point towards the negative charge, so they add: E = k(${Q1} + ${Q2}) × 10⁻⁹ / ${D / 200}² = ${sci(E)} N C⁻¹`, hint: 'At the midpoint r = D/2. The field from + points away, from − points towards: here they point the same way.' };
    }
    const k = TT.rint(0, 2);
    if (k < 2) {
      const Q = TT.rint(1, 9) * (TT.rint(0, 1) ? 1 : -1), r = TT.rint(2, 20);
      return k === 0 ? { q: `A point charge of ${Q > 0 ? '+' : '−'}${Math.abs(Q)} nC sits in air. Find the size of the electric field strength ${r} cm away, in N C⁻¹.`, ans: ef.k * Math.abs(Q) * 1e-9 / (r / 100) ** 2, how: `E = kQ/r² = 8.99 × 10⁹ × ${Math.abs(Q)} × 10⁻⁹ / ${r / 100}² = ${sci(ef.k * Math.abs(Q) * 1e-9 / (r / 100) ** 2)} N C⁻¹` }
        : { q: `A point charge of ${Q > 0 ? '+' : '−'}${Math.abs(Q)} nC sits in air. Find the electric potential ${r} cm away, in V (give the sign).`, ans: ef.k * Q * 1e-9 / (r / 100), how: `V = kQ/r = 8.99 × 10⁹ × ${Q < 0 ? '(−' + Math.abs(Q) + ')' : Q} × 10⁻⁹ / ${r / 100} = ${sci(ef.k * Q * 1e-9 / (r / 100))} V` };
    }
    let V, d, v, b; do { V = TT.rint(5, 40) * 10; d = TT.rint(2, 6); v = TT.rint(20, 50) / 10; b = ef.beam(-ef.e, ef.me, V, d / 100, 0.1, v * 1e7); } while (b.hit);
    return { q: `An electron enters midway between plates ${d} cm apart and 10.0 cm long, at ${v} × 10⁷ m s⁻¹ along the plates. The p.d. is ${V} V. Find how far it is deflected sideways as it leaves, in mm.`, ans: b.y * 1000, how: `E = V/d, a = eE/m = ${sci(b.a)} m s⁻², t = L/v₀ = ${sci(b.t)} s, y = ½at² = ${n3(b.y * 1000)} mm` };
  };
  const S = 2500, W = 400, H = 300, PX = x => x * S, PY = y => H - y * S, box = [0, 0, W / S, H / S];   // 25 px = 1 cm
  const PRE = { single: [[0.08, 0.06, 2]], dipole: [[0.05, 0.06, 2], [0.11, 0.06, -2]], like: [[0.05, 0.06, 2], [0.11, 0.06, 2]], uneven: [[0.05, 0.06, 3], [0.11, 0.06, -1]] };
  const LEVELS = [-3200, -1600, -800, -400, -200, 0, 200, 400, 800, 1600, 3200];
  const arrow = (x1, y1, x2, y2, c, w = 3) => { const a = Math.atan2(y2 - y1, x2 - x1), h = 9; return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" style="stroke:${c};stroke-width:${w}"/><path d="M${x2} ${y2}L${x2 - h * Math.cos(a - .45)} ${y2 - h * Math.sin(a - .45)}L${x2 - h * Math.cos(a + .45)} ${y2 - h * Math.sin(a + .45)}Z" style="fill:${c}"/>`; };

  TT.tools.efield = {
    name: 'Electric fields', subject: 'Physics', level: 'JC1–2',
    blurb: 'Drag point charges to see field lines and equipotentials, find E and V anywhere with full working, and fire an electron or proton between charged plates.',
    mount(el) {
      const s = { mode: 'charges', cs: PRE.dipole.map(([x, y, q]) => ({ x, y, q })), sel: 0, pr: { x: 0.08, y: 0.09 }, qt: 1, lines: true, eq: true, part: 'e', V: 200, d: 0.04, v: 3 };
      el.innerHTML = `<style>
        .efl-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink);touch-action:none;aspect-ratio:4/3}
        .efl-svg .gr{stroke:currentColor;opacity:.12}
      </style>
      <div class="split"><div><svg id="efl-s" class="efl-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Electric field diagram"></svg><p class="note" id="efl-cap"></p></div>
      <div class="panel">
        <div class="seg" role="group" aria-label="Mode">${[['charges', 'Point charges'], ['plates', 'Between plates']].map(([k, t]) => `<button data-m="${k}">${t}</button>`).join('')}</div>
        <div id="efl-ctl"></div>
        <ol class="steps" id="efl-w"></ol>
        <div class="card"><b>Try a question</b><p id="efl-q">Press New question.</p><label for="efl-a">Answer (3 s.f.)</label><input id="efl-a" inputmode="decimal" autocomplete="off">
          <div class="row"><button class="pri" id="efl-new">New question</button>${TT.levelSel('efl')}<button id="efl-chk">Check</button></div><p id="efl-r" aria-live="polite"></p><p class="note tt-teacher" id="efl-t"></p></div>
      </div></div>`;
      const $ = id => el.querySelector('#' + id), svg = $('efl-s');
      const SI = () => s.cs.map(c => ({ x: c.x, y: c.y, q: c.q * 1e-9 }));
      const ctl = () => {
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === s.mode));
        if (s.mode === 'charges') {
          const c = s.cs[s.sel];
          $('efl-ctl').innerHTML = `<div class="row chips">${[['single', 'One charge'], ['dipole', '+ and −'], ['like', 'Two +'], ['uneven', '+3 and −1']].map(([k, t]) => `<button class="chip" data-p="${k}">${t}</button>`).join('')}</div>
            <div class="row"><button id="efl-addp">Add +</button><button id="efl-addn">Add −</button><button id="efl-del"${s.cs.length > 1 ? '' : ' disabled'}>Remove chosen</button></div>
            <div class="stepper"><span>Chosen charge in nC (tap one)</span><button id="efl-qdn" aria-label="Less charge">−</button><b>${c.q > 0 ? '+' : '−'}${Math.abs(c.q)}</b><button id="efl-qup" aria-label="More charge">+</button></div>
            <div class="seg" role="group" aria-label="Test charge at the probe">${[[1, 'Test charge +1 nC'], [-1, 'Test charge −1 nC']].map(([k, t]) => `<button data-qt="${k}" aria-pressed="${k === s.qt}">${t}</button>`).join('')}</div>
            <div class="seg" role="group" aria-label="Show">${[['lines', 'Field lines'], ['eq', 'Equipotentials']].map(([k, t]) => `<button data-sh="${k}" aria-pressed="${s[k]}">${t}</button>`).join('')}</div>`;
          el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { s.cs = PRE[b.dataset.p].map(([x, y, q]) => ({ x, y, q })); s.sel = 0; ctl(); draw(); });
          const add = q => { if (s.cs.length >= 4) return; const spots = [[0.03, 0.03], [0.13, 0.09], [0.03, 0.09], [0.13, 0.03], [0.08, 0.03]], f = spots.find(([x, y]) => !s.cs.some(c => Math.hypot(c.x - x, c.y - y) < 0.01)) || [0.08, 0.1]; s.cs.push({ x: f[0], y: f[1], q }); s.sel = s.cs.length - 1; ctl(); draw(); };
          $('efl-addp').onclick = () => add(1); $('efl-addn').onclick = () => add(-1);
          $('efl-addp').disabled = $('efl-addn').disabled = s.cs.length >= 4;
          $('efl-del').onclick = () => { if (s.cs.length > 1) { s.cs.splice(s.sel, 1); s.sel = 0; ctl(); draw(); } };
          const step = d => { let q = c.q + d; if (q === 0) q += d; c.q = Math.max(-4, Math.min(4, q)); ctl(); draw(); };
          $('efl-qdn').onclick = () => step(-1); $('efl-qup').onclick = () => step(1);
          el.querySelectorAll('[data-qt]').forEach(b => b.onclick = () => { s.qt = +b.dataset.qt; ctl(); draw(); });
          el.querySelectorAll('[data-sh]').forEach(b => b.onclick = () => { s[b.dataset.sh] = !s[b.dataset.sh]; ctl(); draw(); });
        } else {
          const u = s.part === 'e' ? '10⁷' : '10⁵', [lo, hi] = s.part === 'e' ? [1, 5] : [2, 10];
          s.v = Math.max(lo, Math.min(hi, s.v));
          const sl = (k, l, mn, mx, st, v, unit) => `<label for="efl-${k}">${l} = <b id="efl-${k}v">${v}</b> ${unit}</label><input type="range" id="efl-${k}" min="${mn}" max="${mx}" step="${st}" value="${k === 'd' ? s.d * 100 : s[k]}">`;
          $('efl-ctl').innerHTML = `<div class="seg" role="group" aria-label="Particle">${[['e', 'Electron'], ['p', 'Proton']].map(([k, t]) => `<button data-pt="${k}" aria-pressed="${k === s.part}">${t}</button>`).join('')}</div>` +
            sl('V', 'p.d. across the plates V', 0, 1000, 10, s.V, 'V') + sl('d', 'Plate gap d', 2, 8, 0.5, s.d * 100, 'cm') + sl('v', 'Speed v₀', lo, hi, 0.1, s.v, `× ${u} m s⁻¹`) + '<p class="note">Plates are 10.0 cm long. Top plate +, bottom plate 0 V.</p>';
          el.querySelectorAll('[data-pt]').forEach(b => b.onclick = () => { s.part = b.dataset.pt; s.v = s.part === 'e' ? 3 : 4; ctl(); draw(); });
          ['V', 'd', 'v'].forEach(k => $('efl-' + k).oninput = e => { const x = +e.target.value; if (k === 'd') s.d = x / 100; else s[k] = x; $('efl-' + k + 'v').textContent = x; draw(); });
        }
      };
      const grid = () => { let g = ''; for (let x = 25; x < W; x += 25) g += `<line class="gr" x1="${x}" x2="${x}" y1="0" y2="${H}"/>`; for (let y = 25; y < H; y += 25) g += `<line class="gr" x1="0" x2="${W}" y1="${y}" y2="${y}"/>`; return g; };
      const drawCharges = () => {
        const cs = SI(), st = []; let g = grid();
        if (s.eq) {
          const N = 0.0025, G = []; for (let j = 0; j <= H / S / N; j++) { const row = []; for (let i = 0; i <= W / S / N; i++) { const f = ef.field(cs, i * N, j * N); row.push(f.parts.some(p => p.r < 0.003) ? NaN : f.V); } G.push(row); }
          LEVELS.forEach(L => { const seg = ef.contour(G, L); if (seg.length) g += `<path d="${seg.map(([a, b, c, d]) => `M${(a * N * S).toFixed(1)} ${PY(b * N).toFixed(1)}L${(c * N * S).toFixed(1)} ${PY(d * N).toFixed(1)}`).join('')}" style="fill:none;stroke:var(--ok);stroke-width:1.5;stroke-dasharray:4 3;opacity:.8"/>`; });
        }
        if (s.lines) {
          const lines = [], pos = cs.some(c => c.q > 0);
          cs.forEach(c => {
            const n = 6 * Math.abs(c.q * 1e9), sg = Math.sign(c.q);
            for (let i = 0; i < n; i++) {
              const a = (i + 0.5) * 2 * Math.PI / n, t = ef.trace(cs, c.x + 0.003 * Math.cos(a), c.y + 0.003 * Math.sin(a), sg, box);
              if (sg > 0 || !pos || t.end !== 'charge') lines.push({ pts: t.pts, sg });   // a − charge only adds lines that come from far away
            }
          });
          lines.forEach(({ pts, sg }) => {
            if (pts.length < 3) return;
            g += `<path d="M${pts.map(([x, y]) => PX(x).toFixed(1) + ' ' + PY(y).toFixed(1)).join('L')}" style="fill:none;stroke:currentColor;stroke-width:1.4;opacity:.7"/>`;
            const m = Math.min(pts.length - 2, 18), [x1, y1] = pts[m], [x2, y2] = pts[m + 1], a = Math.atan2(-(y2 - y1) * sg, (x2 - x1) * sg), X = PX(x1), Y = PY(y1);
            g += `<path d="M${X + 6 * Math.cos(a)} ${Y + 6 * Math.sin(a)}L${X + 6 * Math.cos(a + 2.5)} ${Y + 6 * Math.sin(a + 2.5)}L${X + 6 * Math.cos(a - 2.5)} ${Y + 6 * Math.sin(a - 2.5)}Z" style="fill:currentColor;opacity:.8"/>`;
          });
        }
        // Probe, E and F arrows
        const f = ef.field(cs, s.pr.x, s.pr.y), close = f.parts.some(p => p.r < 0.005), X = PX(s.pr.x), Y = PY(s.pr.y);
        if (!close && f.E > 0) {
          const ux = f.Ex / f.E, uy = -f.Ey / f.E;
          g += arrow(X, Y, X + 46 * ux, Y + 46 * uy, 'var(--blue)', 4) + `<text class="lbl" x="${X + 60 * ux}" y="${Y + 60 * uy + 5}" style="fill:var(--blue)">E</text>`;
          const ox = -10 * uy, oy = 10 * ux;   // F drawn beside E so they do not overlap
          g += arrow(X + ox, Y + oy, X + ox + 34 * ux * s.qt, Y + oy + 34 * uy * s.qt, 'var(--red)', 3) + `<text class="lbl" x="${X + 2.4 * ox + 20 * ux * s.qt}" y="${Y + 2.4 * oy + 20 * uy * s.qt + 5}" style="fill:var(--red)">F</text>`;
        }
        g += `<circle cx="${X}" cy="${Y}" r="8" data-probe="1" style="fill:var(--sun);stroke:#14161f;stroke-width:2;cursor:grab"/>`;
        s.cs.forEach((c, i) => g += `<g data-c="${i}" style="cursor:grab"><circle cx="${PX(c.x)}" cy="${PY(c.y)}" r="22" style="fill:transparent"/><circle cx="${PX(c.x)}" cy="${PY(c.y)}" r="${11 + 1.5 * Math.abs(c.q)}" style="fill:${c.q > 0 ? 'var(--red)' : 'var(--blue)'};stroke:${i === s.sel ? 'var(--sun)' : '#14161f'};stroke-width:${i === s.sel ? 4 : 2}"/><text class="lbl" x="${PX(c.x)}" y="${PY(c.y) + 6}" style="fill:#fff;font-size:18px">${c.q > 0 ? '+' : '−'}</text><text class="lbl" x="${PX(c.x)}" y="${PY(c.y) - 20 - 1.5 * Math.abs(c.q)}" style="font-size:12px">${c.q > 0 ? '+' : '−'}${Math.abs(c.q)} nC</text></g>`);
        svg.innerHTML = g;
        $('efl-cap').textContent = 'Each grid square is 1 cm. Drag the charges or the yellow probe. Solid lines: field lines (arrows point the way a + charge is pushed). Dashed green: equipotentials at ±200, 400, 800, 1600, 3200 V and 0 V.';
        // Working at the probe
        const cm = v => n3(v * 100);
        st.push(['Probe at', `(${cm(s.pr.x)} cm, ${cm(s.pr.y)} cm)`]);
        if (close) { st.push(['Too close to a charge: E = kQ/r² grows without limit as r → 0. Move the probe away.', '']); return st; }
        f.parts.forEach((p, i) => { const c = s.cs[i]; st.push([`Charge ${i + 1} (${c.q > 0 ? '+' : '−'}${Math.abs(c.q)} nC) is ${cm(p.r)} cm away; E points ${c.q > 0 ? 'away from' : 'towards'} it`, `E${i + 1} = kQ/r² = 8.99 × 10⁹ × ${Math.abs(c.q)} × 10⁻⁹ / ${n3(p.r)}² = ${sci(Math.abs(p.E))} N C⁻¹`]); });
        if (f.parts.length > 1) st.push(['E is a vector: add the components (x to the right, y up)', `Ex = ${sum(f.parts.map(p => p.Ex))} = ${sci(f.Ex)},  Ey = ${sum(f.parts.map(p => p.Ey))} = ${sci(f.Ey)}`]);
        st.push(['Resultant field strength', `E = √(Ex² + Ey²) = ${sci(f.E)} N C⁻¹,  θ = ${n3(Math.atan2(f.Ey, f.Ex) * 180 / Math.PI)}° (anticlockwise from →)`]);
        st.push(['Potential is a scalar: add with signs, no directions', `V = Σ kQ/r = ${sum(f.parts.map(p => p.V))} = ${sci(f.V)} V`]);
        st.push([`Force on the ${s.qt > 0 ? '+' : '−'}1 nC test charge: F = qE, ${s.qt > 0 ? 'along' : 'opposite to'} E`, `F = 1 × 10⁻⁹ × ${sci(f.E)} = ${sci(f.E * 1e-9)} N`]);
        st.push(['Potential energy of the test charge', `U = qV = ${s.qt > 0 ? '' : '−'}1 × 10⁻⁹ × ${sci(f.V)} = ${sci(s.qt * 1e-9 * f.V)} J`]);
        return st;
      };
      const drawPlates = () => {
        const e = s.part === 'e', q = e ? -ef.e : ef.e, m = e ? ef.me : ef.mp, v0 = s.v * (e ? 1e7 : 1e5), L = 0.1, b = ef.beam(q, m, s.V, s.d, L, v0), x0 = 50, yc = 150, hd = s.d / 2 * S;
        let g = grid();
        g += `<rect x="${x0}" y="${yc - hd - 10}" width="${L * S}" height="10" rx="2" style="fill:var(--red)"/><text class="lbl" x="${x0 + L * S / 2}" y="${yc - hd - 16}">+${s.V} V</text>`;
        g += `<rect x="${x0}" y="${yc + hd}" width="${L * S}" height="10" rx="2" style="fill:var(--blue)"/><text class="lbl" x="${x0 + L * S / 2}" y="${yc + hd + 26}">0 V</text>`;
        if (s.V > 0) for (let x = x0 + 25; x < x0 + L * S; x += 50) g += arrow(x, yc - hd + 6, x, yc - hd + Math.min(34, 2 * hd - 8), 'var(--ok)', 2);
        g += `<text class="lbl" x="${x0 + 12}" y="${yc - hd + 22}" style="fill:var(--ok)">E</text><rect x="4" y="${yc - 8}" width="22" height="16" rx="3" style="fill:currentColor;opacity:.5"/>`;
        const end = b.hit ?? L, pts = [`${26} ${yc}`, `${x0} ${yc}`];
        for (let i = 1; i <= 60; i++) { const x = end * i / 60; pts.push(`${(x0 + x * S).toFixed(1)} ${(yc - 0.5 * b.a * (x / v0) ** 2 * S).toFixed(1)}`); }
        if (!b.hit) { const dx = (W - x0 - L * S) / S; pts.push(`${W} ${(yc - (b.y + dx * b.vy / v0) * S).toFixed(1)}`); }
        g += `<path d="M${pts.join('L')}" style="fill:none;stroke:var(--sun);stroke-width:3.5"/><path d="M${pts.join('L')}" style="fill:none;stroke:#14161f;stroke-width:1;stroke-dasharray:2 6"/>`;
        if (b.hit) g += `<circle cx="${x0 + b.hit * S}" cy="${yc - Math.sign(b.a) * hd}" r="7" style="fill:var(--sun);stroke:#14161f;stroke-width:2"/><text class="lbl" x="${Math.min(340, x0 + b.hit * S)}" y="${Math.max(14, Math.min(294, yc - Math.sign(b.a) * (hd + 46) + 4))}">hits the plate</text>`;
        svg.innerHTML = g;
        $('efl-cap').textContent = 'Each grid square is 1 cm. Along the plates the speed v₀ stays the same; across them there is a steady acceleration, so the path is a parabola (like a ball thrown sideways).';
        const st = [], name = e ? 'electron' : 'proton';
        st.push(['Field between the plates is uniform', `E = V/d = ${s.V} / ${n3(s.d)} = ${sci(b.E)} V m⁻¹`]);
        st.push([`Force on the ${name}, towards the ${e ? '+' : '−'} plate`, `F = eE = 1.60 × 10⁻¹⁹ × ${sci(b.E)} = ${sci(b.F)} N`]);
        st.push([`Acceleration (m = ${e ? '9.11 × 10⁻³¹' : '1.67 × 10⁻²⁷'} kg)`, `a = F/m = ${sci(Math.abs(b.a))} m s⁻²`]);
        if (b.hit) st.push(['It reaches the plate (half the gap) before the end', `½a t² = d/2 → t = √(d/a) = ${sci(b.hit / v0)} s, so x = v₀t = ${n3(b.hit * 100)} cm along the plate`]);
        else {
          st.push(['Time between the plates (no force along the plates)', `t = L/v₀ = 0.100 / ${sci(v0)} = ${sci(b.t)} s`]);
          st.push(['Sideways deflection on leaving', `y = ½at² = ${n3(Math.abs(b.y) * 1000)} mm ${e ? 'up' : 'down'}`]);
          st.push(['Leaving velocity', `v_y = at = ${sci(Math.abs(b.vy))} m s⁻¹, angle θ: tan θ = v_y/v₀ → θ = ${n3(Math.abs(b.angle))}°`]);
        }
        if (b.F > 0) st.push(['Weight is far too small to matter', `mg = ${sci(m * ef.g)} N, about ${sci(b.F / (m * ef.g))} times smaller than eE`]);
        if (!e) st.push(['A proton is about 1840 times heavier than an electron, so at the same speed it bends far less. Its speeds here are 100 times lower.', '']);
        return st;
      };
      const draw = () => { const st = s.mode === 'charges' ? drawCharges() : drawPlates(); $('efl-w').innerHTML = st.map(([t, x]) => `<li>${TT.esc(t)}${x ? `<code>${TT.esc(x)}</code>` : ''}</li>`).join(''); };
      // Dragging: charges snap to 1 cm, the probe to 0.5 cm.
      let drag = null;
      const at = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return { x: Math.max(0, Math.min(W, q.x)) / S, y: (H - Math.max(0, Math.min(H, q.y))) / S }; };
      const snap = (v, g) => Math.round(v / g) * g;
      const move = e => {
        const p = at(e);
        if (drag === 'probe') s.pr = { x: snap(p.x, 0.005), y: snap(p.y, 0.005) };
        else { const x = Math.max(0.01, Math.min(0.15, snap(p.x, 0.01))), y = Math.max(0.01, Math.min(0.11, snap(p.y, 0.01))); if (!s.cs.some((c, i) => i !== drag && Math.abs(c.x - x) < 1e-9 && Math.abs(c.y - y) < 1e-9)) Object.assign(s.cs[drag], { x, y }); }
        draw();
      };
      svg.onpointerdown = e => {
        if (s.mode !== 'charges') return;
        const c = e.target.closest('[data-c]');
        if (c) { drag = +c.dataset.c; if (s.sel !== drag) { s.sel = drag; ctl(); } } else drag = 'probe';
        svg.setPointerCapture(e.pointerId); move(e);
      };
      svg.onpointermove = e => { if (drag !== null) move(e); };
      svg.onpointerup = svg.onpointercancel = () => { drag = null; };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { s.mode = b.dataset.m; ctl(); draw(); });
      // Questions
      let ch = null;
      $('efl-new').onclick = () => {
        ch = ef.makeQ(TT.level('efl'));
        $('efl-q').textContent = ch.q + ' Type 3.6e4 for 3.6 × 10⁴.'; $('efl-r').textContent = ''; $('efl-a').value = ''; $('efl-t').textContent = 'Teacher: ' + ch.how;
      };
      $('efl-chk').onclick = () => {
        if (!ch) return; const ok = ef.check(ch, $('efl-a').value);
        $('efl-r').className = ok ? 'ok' : 'bad'; $('efl-r').textContent = ok ? 'Correct! ' + ch.how : 'Not yet. ' + (ch.hint || 'Change cm to m first, and use k = 8.99 × 10⁹ N m² C⁻².');
      };
      ctl(); draw();
    }
  };

  // Printable worksheet question (worksheet.js): the key shows the result, then the working.
  TT.qmakers.efield = { make: lv => { const c = TT.efield.makeQ(lv), t = c.how.split(' = ').pop().replace(/\.$/, ''); return { q: c.q, a: t !== c.how && t.length < 30 ? `${t} — ${c.how}` : c.how }; } };
})(globalThis.TT = globalThis.TT || {});
