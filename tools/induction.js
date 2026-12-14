(TT => {
  // ---- Pure logic, SI units. ----
  // Magnet and coil (a model): the field at the coil when the magnet's pole is x from the coil's centre is B/(1 + (x/a)²)^1.5.
  // Φ > 0 means the field in the coil points away from the magnet (N pole facing the coil).
  const ind = TT.induction = {
    a: 0.04, Am: 4.0e-4, Ag: 0.01,   // model length scale; coil areas (typical values)
    flux: (x, B, A = ind.Am) => B * A / (1 + (x / ind.a) ** 2) ** 1.5,
    dflux: (x, B, A = ind.Am) => -3 * B * A * x / (ind.a * ind.a) / (1 + (x / ind.a) ** 2) ** 2.5,   // dΦ/dx
    emfMagnet: (N, x, vx, B, A = ind.Am) => -N * ind.dflux(x, B, A) * vx,                          // e = −N dΦ/dt = −N (dΦ/dx)(dx/dt)
    peakMagnet: (N, v, B, A = ind.Am) => N * B * A * 3 * 0.5 / ind.a / 1.25 ** 2.5 * v,             // largest |e| at steady speed (at x = a/2)
    // Magnet goes in at speed v from x = 0.24 m to the coil's centre, waits 0.5 s, comes out, waits 0.5 s.
    magnetX(t, v) {
      const D = 0.24, Tm = D / v, c = 2 * Tm + 1, p = ((t % c) + c) % c;
      if (p < Tm) return { x: 0.24 - v * p, vx: -v };
      if (p < Tm + 0.5) return { x: 0, vx: 0 };
      if (p < 2 * Tm + 0.5) return { x: v * (p - Tm - 0.5), vx: v };
      return { x: 0.24, vx: 0 };
    },
    // Lenz: the coil's end nearest the magnet becomes N when the flux is growing (so it pushes back), S when it is falling.
    // Seen from the front, the current in the near side of each turn then flows up (growing) or down (falling).
    lenz: dPhi => dPhi > 0 ? { face: 'N', front: 'up' } : dPhi < 0 ? { face: 'S', front: 'down' } : { face: null, front: null },
    // Generator: coil of N turns, area A, turning at f rev/s in a uniform field B. Flux linkage NBA cos ωt.
    link: (N, B, A, f, t) => N * B * A * Math.cos(2 * Math.PI * f * t),
    emfGen: (N, B, A, f, t) => N * B * A * 2 * Math.PI * f * Math.sin(2 * Math.PI * f * t),
    peakGen: (N, B, A, f) => N * B * A * 2 * Math.PI * f,
  };
  const n3 = v => { if (!isFinite(v)) return '—'; const x = +(+v).toPrecision(3); return (x < 0 ? '−' : '') + Math.abs(x); };
  ind.check = (ch, str) => { const x = parseFloat(String(str).replace(/[−–]/g, '-').replace(/\s*[x×]\s*10\^?/i, 'e')); return isFinite(x) && Math.abs(x - ch.ans) <= Math.abs(ch.ans) * 0.01; };
  // Question maker: 1 Easy (one step), 2 Medium (the original three), 3 Hard (H2 multi-step).
  ind.makeQ = (lvl = 2) => {
    if (lvl === 1) {
      const k = TT.rint(0, 2);
      if (k === 0) { const B = TT.rint(1, 9) / 10, A = TT.pick([0.01, 0.02, 0.05, 0.1, 0.2]); return { q: `A flat coil of area ${A} m² is at right angles to a uniform field of ${B} T. Find the magnetic flux through it in Wb.`, ans: B * A, how: `Φ = BA = ${B} × ${A} = ${n3(B * A)} Wb`, hint: 'Flux Φ = BA when the field is at right angles to the coil.' }; }
      if (k === 1) { const N = TT.pick([10, 20, 50, 100]), P = TT.rint(1, 9) / 100; return { q: `A flux of ${P} Wb passes through each turn of a coil of ${N} turns. Find the flux linkage in Wb.`, ans: N * P, how: `Flux linkage = NΦ = ${N} × ${P} = ${n3(N * P)} Wb`, hint: 'Flux linkage = number of turns × flux through each turn.' }; }
      const N = TT.pick([10, 20, 50, 100]), P = TT.rint(1, 9) / 100, t = TT.pick([0.5, 1, 2]); return { q: `The flux through each turn of a ${N}-turn coil falls steadily from ${P} Wb to zero in ${t} s. Find the induced e.m.f. in V.`, ans: N * P / t, how: `e = NΔΦ/Δt = ${N} × ${P} / ${t} = ${n3(N * P / t)} V`, hint: 'Use e = N × (change in flux) ÷ time.' };
    }
    if (lvl === 3) {
      const k = TT.rint(0, 3);
      if (k === 0) { const B = TT.rint(1, 8) / 10, cm = TT.rint(10, 50), L = cm / 100, v = TT.rint(2, 10), R = TT.rint(2, 20) / 10, I = B * L * v / R;
        return { q: `A metal rod ${cm} cm long slides at ${v} m s⁻¹ along rails at right angles to a uniform ${B} T field. The rails are joined by a ${R} Ω resistor (other resistance negligible). Find the current in A.`, ans: I, how: `e = BLv = ${B} × ${L} × ${v} = ${n3(B * L * v)} V; I = e/R = ${n3(I)} A`, hint: 'First the e.m.f. e = BLv (L in metres), then I = e/R.' }; }
      if (k === 1) { const N = TT.rint(1, 10) * 20, B = TT.rint(5, 50) / 100, A = TT.rint(10, 80), t = TT.rint(1, 10) / 10, e = 2 * N * B * A / 1e4 / t;
        return { q: `A coil of ${N} turns and area ${A} cm² is at right angles to a ${B} T field. It is flipped over (turned through 180°) in ${t} s. Find the average induced e.m.f. in V.`, ans: e, how: `The flux reverses, so ΔΦ = 2BA. e = N × 2BA/Δt = ${N} × 2 × ${B} × ${A / 1e4} / ${t} = ${n3(e)} V`, hint: 'Turning through 180° reverses the flux: the change is from +BA to −BA, i.e. 2BA.' }; }
      if (k === 2) { const N = TT.rint(2, 20) * 10, B = TT.rint(5, 40) / 100, A = TT.rint(10, 60), E0 = TT.rint(5, 60), f = E0 / (2 * Math.PI * N * B * A / 1e4);
        return { q: `A coil of ${N} turns and area ${A} cm² rotates in a uniform ${B} T field. How many revolutions per second must it make to give a peak e.m.f. of ${E0} V?`, ans: f, how: `E₀ = NBA·2πf, so f = E₀/(2πNBA) = ${E0} / (2π × ${N} × ${B} × ${A / 1e4}) = ${n3(f)} rev s⁻¹`, hint: 'Rearrange E₀ = NBAω with ω = 2πf for f.' }; }
      const E0 = TT.rint(5, 50) * 2, R = TT.rint(2, 50), P = E0 * E0 / (2 * R);
      return { q: `A generator's sinusoidal e.m.f. has peak ${E0} V. It is connected to a ${R} Ω resistor (no other resistance). Find the mean power in the resistor in W.`, ans: P, how: `E_rms = E₀/√2, so ⟨P⟩ = E_rms²/R = E₀²/(2R) = ${E0}² / (2 × ${R}) = ${n3(P)} W`, hint: 'Mean power uses the r.m.s. value: ⟨P⟩ = E₀²/(2R), not E₀²/R.' };
    }
    const k = TT.rint(0, 2);
    if (k === 0) { const N = TT.rint(1, 20) * 10, B = TT.rint(5, 40) / 100, A = TT.rint(10, 60), f = TT.rint(2, 50), E0 = ind.peakGen(N, B, A / 1e4, f); return { q: `A coil of ${N} turns and area ${A} cm² spins at ${f} rev s⁻¹ in a uniform field of ${B} T. Find the peak e.m.f. in V.`, ans: E0, how: `E₀ = NBAω = ${N} × ${B} × ${A / 1e4} × 2π × ${f} = ${n3(E0)} V` }; }
    if (k === 1) { const N = TT.rint(1, 10) * 50, P1 = TT.rint(1, 9), t = TT.rint(1, 20) / 10, e = N * P1 * 1e-4 / t; return { q: `The flux through a coil of ${N} turns falls steadily from ${P1} × 10⁻⁴ Wb to zero in ${t} s. Find the size of the average induced e.m.f. in V.`, ans: e, how: `e = NΔΦ/Δt = ${N} × ${P1} × 10⁻⁴ / ${t} = ${n3(e)} V` }; }
    const E0 = TT.rint(10, 400) / 10; return { q: `A generator gives a sinusoidal e.m.f. with peak ${E0} V. Find the r.m.s. e.m.f. in V.`, ans: E0 / Math.SQRT2, how: `E_rms = E₀/√2 = ${n3(E0 / Math.SQRT2)} V` };
  };
  const W = 400;

  TT.tools.induction = {
    name: 'Electromagnetic induction', subject: 'Physics', level: 'JC1–2',
    blurb: 'Push a magnet into a coil or spin a generator coil and watch the flux linkage and induced e.m.f. graphs being drawn, with Faraday\'s and Lenz\'s laws and the current direction.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const s = { mode: 'magnet', auto: !still, run: !still, Nm: 200, Bm: 0.1, v: 0.4, flip: false, Ng: 50, Bg: 0.2, f: 2, t: 0, x: 0.24, xPrev: 0.24, e: 0, hist: [] };
      el.innerHTML = `<style>
        .in-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink)}
        .in-svg .ax{stroke:currentColor;stroke-width:1.5;opacity:.6}
        #in-s{touch-action:none;aspect-ratio:4/3}
      </style>
      <div class="split"><div><svg id="in-s" class="in-svg" viewBox="0 0 400 300" role="img" aria-label="Induction animation"></svg><div id="in-g"></div></div>
      <div class="panel">
        <div class="seg" role="group" aria-label="What to show">${[['magnet', 'Magnet and coil'], ['gen', 'Generator']].map(([k, t]) => `<button data-m="${k}">${t}</button>`).join('')}</div>
        <div id="in-ctl"></div>
        <ol class="steps" id="in-w"></ol>
        <div class="card"><b>Try a question</b><p id="in-q">Press New question.</p><label for="in-a">Answer (3 s.f.)</label><input id="in-a" inputmode="decimal" autocomplete="off">
          <div class="row"><button class="pri" id="in-new">New question</button>${TT.levelSel('in')}<button id="in-chk">Check</button></div><p id="in-r" aria-live="polite"></p><p class="note tt-teacher" id="in-t"></p></div>
      </div></div>`;
      const $ = id => el.querySelector('#' + id), svg = $('in-s');
      const sgn = () => s.flip ? -1 : 1, quiet = () => Math.abs(s.e) < 0.03 * ind.peakMagnet(s.Nm, s.auto ? s.v : 0.5, s.Bm);   // tiny e.m.f. counts as none
      const ctl = () => {
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === s.mode));
        const sl = (k, l, mn, mx, st, u) => `<label for="in-${k}">${l} = <b id="in-${k}v">${s[k]}</b> ${u}</label><input type="range" id="in-${k}" min="${mn}" max="${mx}" step="${st}" value="${s[k]}">`;
        const N = s.mode === 'magnet' ? 'Nm' : 'Ng';
        let h = `<div class="stepper"><span>Turns N</span><button id="in-ndn" aria-label="Fewer turns">−</button><b>${s[N]}</b><button id="in-nup" aria-label="More turns">+</button></div>`;
        if (s.mode === 'magnet') {
          h += `<div class="seg" role="group" aria-label="How the magnet moves">${[[1, 'Auto in and out'], [0, 'Drag it yourself']].map(([k, t]) => `<button data-a="${k}" aria-pressed="${!!k === s.auto}">${t}</button>`).join('')}</div>` +
            (s.auto ? sl('v', 'Magnet speed', 0.1, 1, 0.05, 'm s⁻¹') : '<p class="note">Drag the magnet left and right on the picture.</p>') + sl('Bm', 'Magnet strength (B at the coil when the pole is inside)', 0.02, 0.3, 0.01, 'T') +
            `<div class="row"><button id="in-flip">Turn the magnet round</button><button id="in-run">${s.run ? 'Pause' : 'Play'}</button></div>`;
        } else h += sl('f', 'Speed', 1, 10, 0.5, 'rev s⁻¹') + sl('Bg', 'Field B', 0.05, 0.5, 0.01, 'T') + `<div class="row"><button id="in-run">${s.run ? 'Pause' : 'Play'}</button></div>`;
        $('in-ctl').innerHTML = h;
        const steps = { Nm: [50, 1000, 50], Ng: [10, 200, 10] }[N];
        $('in-ndn').onclick = () => { s[N] = Math.max(steps[0], s[N] - steps[2]); s.hist = []; ctl(); info(); };
        $('in-nup').onclick = () => { s[N] = Math.min(steps[1], s[N] + steps[2]); s.hist = []; ctl(); info(); };
        ['v', 'Bm', 'f', 'Bg'].forEach(k => { const i = $('in-' + k); if (i) i.oninput = e => { s[k] = +e.target.value; $('in-' + k + 'v').textContent = s[k]; s.hist = []; info(); }; });
        el.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { s.auto = b.dataset.a === '1'; s.hist = []; s.e = 0; s.xPrev = s.x; ctl(); info(); });
        if ($('in-flip')) $('in-flip').onclick = () => { s.flip = !s.flip; s.hist = []; info(); };
        $('in-run').onclick = () => { s.run = !s.run; s.xPrev = s.x; ctl(); info(); };
      };
      // Line plot like the SHM tool: series of [x, y] points, fixed y range.
      const plot = (title, x0, x1, lo, hi, series, xl, yl, dot) => {
        if (!(hi > lo)) { lo = -1; hi = 1; }
        const X = x => 36 + (x - x0) / (x1 - x0) * 354, Y = y => 22 + (hi - Math.max(lo, Math.min(hi, y))) / (hi - lo) * 140;
        return `<svg class="in-svg" viewBox="0 0 400 180" role="img" aria-label="${title}" style="margin-top:8px"><text class="lbl" x="200" y="15" style="font-size:12px">${title}</text>
          <line class="ax" x1="36" x2="392" y1="${Y(0)}" y2="${Y(0)}"/><line class="ax" x1="36" x2="36" y1="20" y2="166"/>
          <text class="lbl" x="382" y="${Y(0) + 14}" style="font-size:12px">${xl}</text><text class="lbl" x="40" y="28" style="font-size:12px;text-anchor:start">${yl}</text>
          ${series.map(S => S.pts.length > 1 ? `<path d="M${S.pts.map(([x, y]) => X(x).toFixed(1) + ' ' + Y(y).toFixed(1)).join('L')}" style="fill:none;stroke:${S.c};stroke-width:3"/>` : '').join('')}
          ${dot ? `<circle cx="${X(dot[0])}" cy="${Y(dot[1])}" r="6" style="fill:var(--sun);stroke:#14161f;stroke-width:1.5"/>` : ''}</svg>`;
      };
      const arrowV = (x, y, up, c) => `<path d="M${x} ${y + (up ? 9 : -9)}L${x} ${y + (up ? -9 : 9)}M${x - 6} ${y + (up ? -3 : 3)}L${x} ${y + (up ? -9 : 9)}L${x + 6} ${y + (up ? -3 : 3)}" style="fill:none;stroke:${c};stroke-width:3;stroke-linecap:round;stroke-linejoin:round"/>`;
      const meter = (val, y = 262) => { const a = Math.max(-1, Math.min(1, val)) * 1.1; return `<path d="M160 ${y}A40 40 0 0 1 240 ${y}" style="fill:none;stroke:currentColor;stroke-width:2;opacity:.6"/><line x1="200" y1="${y}" x2="${200 + 36 * Math.sin(a)}" y2="${y - 36 * Math.cos(a)}" style="stroke:var(--red);stroke-width:3;stroke-linecap:round"/><circle cx="200" cy="${y}" r="4" style="fill:currentColor"/><text class="lbl" x="200" y="${y + 18}" style="font-size:12px">centre-zero meter</text>`; };
      const CX = 290, PXM = 800;   // coil centre on screen; px per metre for the magnet's position
      const drawMagnet = () => {
        const x = s.x, L = sgn() * s.Nm * ind.flux(x, s.Bm), ln = ind.lenz(quiet() ? 0 : -s.e), right = CX - x * PXM;   // e = −dΦ/dt so dΦ/dt has the sign of −e
        let g = '';
        for (let i = 0; i < 7; i++) g += `<path d="M${CX - 24 + i * 8} 90A7 40 0 0 0 ${CX - 24 + i * 8} 170" style="fill:none;stroke:#b87333;stroke-width:3;opacity:.45"/>`;
        g += `<path d="M${CX - 24} 170L${CX - 24} 210L180 210L180 262M${CX + 24} 170L${CX + 24} 230L220 230L220 262" style="fill:none;stroke:currentColor;stroke-width:2;opacity:.6"/>`;
        // Magnet: pole facing the coil is at its right-hand end.
        const [fc, bc, ft, bt] = s.flip ? ['var(--blue)', 'var(--red)', 'S', 'N'] : ['var(--red)', 'var(--blue)', 'N', 'S'];
        g += `<g data-mag="1" style="cursor:grab"><rect x="${right - 110}" y="112" width="55" height="36" style="fill:${bc}"/><rect x="${right - 55}" y="112" width="55" height="36" style="fill:${fc}"/><rect x="${right - 110}" y="112" width="110" height="36" style="fill:none;stroke:#14161f;stroke-width:2"/>
          <text class="lbl" x="${right - 82}" y="136" style="fill:#fff;font-size:18px">${bt}</text><text class="lbl" x="${right - 27}" y="136" style="fill:#fff;font-size:18px">${ft}</text></g>`;
        for (let i = 0; i < 7; i++) g += `<path d="M${CX - 24 + i * 8} 90A7 40 0 0 1 ${CX - 24 + i * 8} 170" style="fill:none;stroke:#b87333;stroke-width:3.5"/>`;
        if (ln.front) { [CX - 12, CX + 12].forEach(px => g += arrowV(px + 7, 130, ln.front === 'up', 'var(--ok)')); g += `<text class="lbl" x="${CX - 40}" y="82" style="fill:var(--ok)">this end: ${ln.face}</text>`; }
        g += `<text class="lbl" x="${CX}" y="60" style="font-size:12px">coil, ${s.Nm} turns</text><text class="lbl" x="80" y="40" style="font-size:12px">${s.auto ? '' : 'drag the magnet'}</text>`;
        g += meter(s.e / (ind.peakMagnet(s.Nm, s.auto ? s.v : 0.5, s.Bm) || 1));
        svg.innerHTML = g;
        return L;
      };
      const drawGen = () => {
        const th = 2 * Math.PI * s.f * s.t, sn = Math.sin(th), cs = Math.cos(th), xa = 200 - 70 * sn, xb = 200 + 70 * sn, e = ind.emfGen(s.Ng, s.Bg, ind.Ag, s.f, s.t), E0 = ind.peakGen(s.Ng, s.Bg, ind.Ag, s.f);
        let g = `<rect x="14" y="60" width="56" height="140" rx="6" style="fill:var(--red)"/><text class="lbl" x="42" y="137" style="fill:#fff;font-size:22px">N</text><rect x="330" y="60" width="56" height="140" rx="6" style="fill:var(--blue)"/><text class="lbl" x="358" y="137" style="fill:#fff;font-size:22px">S</text>`;
        for (let y = 80; y <= 180; y += 25) g += `<line x1="72" x2="326" y1="${y}" y2="${y}" style="stroke:currentColor;opacity:.18;stroke-width:1.5"/><path d="M${120} ${y - 4}L${128} ${y}L${120} ${y + 4}" style="fill:none;stroke:currentColor;opacity:.35;stroke-width:1.5"/>`;
        g += `<text class="lbl" x="110" y="74" style="font-size:12px;opacity:.7">B</text><line x1="200" y1="40" x2="200" y2="220" style="stroke:currentColor;stroke-width:2;opacity:.4;stroke-dasharray:4 4"/>`;
        const side = (x, c, near) => `<line x1="${x}" y1="70" x2="${x}" y2="190" style="stroke:${c};stroke-width:${near ? 7 : 4};stroke-linecap:round;opacity:${near ? 1 : .6}"/>`;
        const aNear = cs > 0;   // side A comes towards you while cos θ > 0
        g += `<path d="M${xa} 70L${xb} 70M${xa} 190L${xb} 190" style="stroke:#b87333;stroke-width:4"/>`;
        g += aNear ? side(xb, 'var(--blue)', false) + side(xa, 'var(--red)', true) : side(xa, 'var(--red)', false) + side(xb, 'var(--blue)', true);
        if (Math.abs(e) > E0 * 0.05) { const dirA = e > 0 ? 'down' : 'up'; g += arrowV(xa + (xa < 200 ? -14 : 14), 130, dirA === 'up', 'var(--ok)') + arrowV(xb + (xb < 200 ? -14 : 14), 130, dirA !== 'up', 'var(--ok)'); }
        g += `<path d="M200 190L200 212" style="stroke:currentColor;stroke-width:3"/><ellipse cx="200" cy="214" rx="14" ry="4" style="fill:none;stroke:#b87333;stroke-width:2.5"/><ellipse cx="200" cy="224" rx="14" ry="4" style="fill:none;stroke:#b87333;stroke-width:2.5"/>`;
        g += `<path d="M186 214L170 214L170 262M214 224L230 224L230 262" style="fill:none;stroke:currentColor;stroke-width:2;opacity:.6"/><text class="lbl" x="120" y="240" style="font-size:12px">slip rings</text>`;
        g += meter(e / (E0 || 1), 280);
        g += `<text class="lbl" x="200" y="30" style="font-size:12px">${s.run ? 'slowed down to watch' : 'paused'}</text>`;
        svg.innerHTML = g;
        return { e, E0, L: ind.link(s.Ng, s.Bg, ind.Ag, s.f, s.t), th };
      };
      let lastInfo = 0, dirty = true, drag = false;
      const info = () => {
        const st = [];
        el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === s.mode));
        if (s.mode === 'magnet') {
          const L = sgn() * s.Nm * ind.flux(s.x, s.Bm), mWb = v => n3(v * 1000), dP = -s.e;
          st.push(['Faraday\'s law: the induced e.m.f. equals the rate of change of flux linkage NΦ', 'e = −d(NΦ)/dt  (the gradient of the top graph, with its sign changed)']);
          st.push(['Right now', `NΦ = ${mWb(L)} mWb,  e = ${n3(s.e * 1000)} mV`]);
          const lz = ind.lenz(quiet() ? 0 : dP), pole = s.flip ? 'S' : 'N', moving = quiet() ? 'still' : ((dP > 0) === !s.flip ? 'in' : 'out');
          if (moving === 'still') st.push(['The magnet is not moving, so the flux linkage is not changing: no e.m.f., however strong the magnet', '']);
          else st.push([`Lenz's law: the current opposes the change. The ${pole} pole is moving ${moving}, so the near end of the coil becomes ${lz.face}, which ${moving === 'in' ? 'pushes the magnet away' : 'pulls the magnet back'}`, `Seen from the magnet the current goes ${lz.face === 'N' ? 'anticlockwise' : 'clockwise'}; you must do work to move the magnet, and that work becomes electrical energy`]);
          st.push(['A bigger e.m.f. comes from more turns, a stronger magnet or moving it faster', `largest e ≈ ${n3(ind.peakMagnet(s.Nm, s.auto ? s.v : 0.5, s.Bm) * 1000)} mV at ${s.auto ? s.v : 0.5} m s⁻¹ here`]);
          st.push(['Going in and coming out give pulses of opposite sign. The area under each pulse is the same (it equals the change in NΦ)', '']);
          st.push(['Model: B at the coil = B/(1 + (x/a)²)^1.5 with a = 4 cm; coil area 4.0 cm². Typical values, not data.', '']);
        } else {
          const { E0 } = { E0: ind.peakGen(s.Ng, s.Bg, ind.Ag, s.f) }, w = 2 * Math.PI * s.f, e = ind.emfGen(s.Ng, s.Bg, ind.Ag, s.f, s.t);
          st.push(['Flux linkage as the coil turns (θ = ωt, starting with the coil facing the poles)', `NΦ = NBA cos ωt,  NBA = ${s.Ng} × ${s.Bg} × 0.0100 = ${n3(s.Ng * s.Bg * ind.Ag)} Wb`]);
          st.push(['Faraday\'s law', `e = −d(NΦ)/dt = NBAω sin ωt,  ω = 2π × ${s.f} = ${n3(w)} rad s⁻¹`]);
          st.push(['Peak e.m.f.', `E₀ = NBAω = ${s.Ng} × ${s.Bg} × 0.0100 × ${n3(w)} = ${n3(E0)} V,  r.m.s. = E₀/√2 = ${n3(E0 / Math.SQRT2)} V`]);
          st.push(['e is largest when NΦ = 0 (coil parallel to B, its sides cut the field fastest) and zero when NΦ is largest', '']);
          st.push(['Double the speed: the peak e.m.f. AND the frequency both double', `now ${n3(E0)} V at ${s.f} Hz; at ${2 * s.f} rev s⁻¹ it would be ${n3(2 * E0)} V at ${2 * s.f} Hz`]);
          st.push([Math.abs(e) < E0 * 0.05 ? 'Right now the sides move along the field lines: no current' : `Right now the current goes ${e > 0 ? 'down' : 'up'} the red side and ${e > 0 ? 'up' : 'down'} the blue side (Fleming's right-hand rule). It reverses every half turn: alternating current`, 'Coil area 100 cm² (10 cm × 10 cm): typical value']);
        }
        $('in-w').innerHTML = st.map(([t, x]) => `<li>${TT.esc(t)}${x ? `<code>${TT.esc(x)}</code>` : ''}</li>`).join('');
        dirty = true;
      };
      const frame = dt => {
        if (s.mode === 'magnet') {
          if (s.run) {
            if (s.auto) { const m = ind.magnetX(s.t, s.v); s.x = m.x; s.e = sgn() * ind.emfMagnet(s.Nm, m.x, m.vx, s.Bm); }
            else if (dt > 0) { const raw = -sgn() * s.Nm * (ind.flux(s.x, s.Bm) - ind.flux(s.xPrev, s.Bm)) / dt; s.e += (raw - s.e) * 0.35; if (Math.abs(s.e) < 1e-7) s.e = 0; s.xPrev = s.x; }
          }
          const L = drawMagnet();
          if (s.run && dt > 0) { s.hist.push([s.t, L, s.e]); while (s.hist.length && s.hist[0][0] < s.t - 4) s.hist.shift(); }
          const Lm = s.Nm * s.Bm * ind.Am * 1000, em = Math.max(ind.peakMagnet(s.Nm, s.auto ? s.v : 0.5, s.Bm), ...s.hist.map(h => Math.abs(h[2]))) * 1100, t0 = s.t - 4;
          $('in-g').innerHTML = plot('Flux linkage NΦ against time (last 4 s)', t0, s.t, -Lm * 1.1, Lm * 1.1, [{ pts: s.hist.map(h => [h[0], h[1] * 1000]), c: 'var(--blue)' }], 't', 'NΦ / mWb', s.hist.length ? [s.t, s.hist.at(-1)[1] * 1000] : null) +
            plot('Induced e.m.f. against time', t0, s.t, -em, em, [{ pts: s.hist.map(h => [h[0], h[2] * 1000]), c: 'var(--red)' }], 't', 'e / mV', s.hist.length ? [s.t, s.hist.at(-1)[2] * 1000] : null);
        } else {
          const r = drawGen(), span = 1, tt = s.t % span, Lm = s.Ng * s.Bg * ind.Ag, Em = ind.peakGen(s.Ng, s.Bg, ind.Ag, 10), N = 400, pts = f => Array.from({ length: N + 1 }, (_, i) => [span * i / N, f(span * i / N)]);
          $('in-g').innerHTML = plot('Flux linkage NΦ against time (1 s)', 0, span, -Lm * 1.1, Lm * 1.1, [{ pts: pts(t => ind.link(s.Ng, s.Bg, ind.Ag, s.f, t)), c: 'var(--blue)' }], 't', 'NΦ / Wb', [tt, r.L]) +
            plot('Induced e.m.f. against time (scale fixed: faster = taller)', 0, span, -Em * 1.1, Em * 1.1, [{ pts: pts(t => ind.emfGen(s.Ng, s.Bg, ind.Ag, s.f, t)), c: 'var(--red)' }], 't', 'e / V', [tt, r.e]) +
            `<p class="note">Time axis: 0 to 1 s, so you can count ${s.f} turns. The dot is where the coil is now.</p>`;
        }
      };
      let last = 0;
      const tick = now => {
        if (!el.isConnected) return;
        const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
        if (s.run) s.t += s.mode === 'gen' ? dt * 0.5 / s.f : dt;   // generator shown at half a turn per second
        if (s.run || dirty || drag) { dirty = false; frame(s.run ? dt : 0); }
        if (s.run && now - lastInfo > 200) { lastInfo = now; info(); }
        requestAnimationFrame(tick);
      };
      // Drag the magnet (switches to drag mode).
      const toX = e => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return Math.max(0, Math.min(0.26, (CX - q.x) / PXM)); };
      svg.onpointerdown = e => {
        if (s.mode !== 'magnet') return;
        drag = true; svg.setPointerCapture(e.pointerId);
        if (s.auto) { s.auto = false; s.hist = []; s.e = 0; s.xPrev = s.x; ctl(); }
        if (!s.run) { s.run = true; ctl(); }
        s.x = toX(e);
      };
      svg.onpointermove = e => { if (drag) s.x = toX(e); };
      svg.onpointerup = svg.onpointercancel = () => { drag = false; };
      el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { s.mode = b.dataset.m; s.t = 0; s.hist = []; s.e = 0; ctl(); info(); });
      // Questions
      let ch = null;
      $('in-new').onclick = () => {
        ch = ind.makeQ(TT.level('in'));
        $('in-q').textContent = ch.q; $('in-r').textContent = ''; $('in-a').value = ''; $('in-t').textContent = 'Teacher: ' + ch.how;
      };
      $('in-chk').onclick = () => {
        if (!ch) return; const ok = ind.check(ch, $('in-a').value);
        $('in-r').className = ok ? 'ok' : 'bad'; $('in-r').textContent = ok ? 'Correct! ' + ch.how : 'Not yet. ' + (ch.hint || 'Use e = NΔΦ/Δt, E₀ = NBAω with ω = 2πf, or E_rms = E₀/√2. Change cm² to m².');
      };
      ctl(); info();
      requestAnimationFrame(tick);
    }
  };

  // Printable worksheet question (worksheet.js): the key shows the result, then the working.
  TT.qmakers.induction = { make: lv => { const c = TT.induction.makeQ(lv), t = c.how.split(' = ').pop().replace(/\.$/, ''); return { q: c.q, a: t !== c.how && t.length < 30 ? `${t} — ${c.how}` : c.how }; } };
})(globalThis.TT = globalThis.TT || {});
