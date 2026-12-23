(TT => {
  // ---- Pure logic (TT.pl) ----
  const pl = TT.pl = {};
  const D = Math.PI / 180, r2 = x => Math.round(x * 100) / 100;
  // Seeded random numbers (mulberry32) so every bench gives the same readings each time it opens.
  pl.rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  pl.noise = (r, sd) => (r() + r() + r() - 1.5) * 2 * sd; // roughly bell-shaped, standard deviation ≈ sd
  pl.at = (seed, k, sd) => pl.noise(pl.rng(seed * 7919 + Math.round(k * 1000)), sd); // same setting → same small error
  pl.sf = (x, n = 3) => {
    if (!isFinite(x)) return '—'; if (x === 0) return '0';
    const v = +(+x).toPrecision(n), d = n - 1 - Math.floor(Math.log10(Math.abs(v)));
    return (d > 0 ? v.toFixed(Math.min(d, 12)) : String(v)).replace('-', '−');
  };
  // Vernier calipers: main scale (cm, to 0.1 cm) + coinciding vernier division × 0.01 cm, minus any zero error.
  pl.vernierReading = (main, vernierDiv, zeroError = 0) => r2(main + vernierDiv * 0.01 - zeroError);
  // Micrometer: sleeve (mm, to 0.5 mm) + thimble division × 0.01 mm (50 divisions = 0.5 mm), minus zero error.
  pl.micrometerReading = (sleeve, thimble, zeroError = 0) => r2(sleeve + thimble * 0.01 - zeroError);
  // Split an instrument reading back into what the scales show (works for negative zero errors too).
  pl.vernierParts = R => { const h = Math.round(R * 100), mm = Math.floor(h / 10); return { main: mm / 10, div: h - mm * 10 }; };
  pl.micrometerParts = R => { const h = Math.round(R * 100), s = Math.floor(h / 50); return { sleeve: s / 2, thimble: h - s * 50 }; };
  pl.period = (l, g = 9.81) => 2 * Math.PI * Math.sqrt(l / g); // T = 2π√(l/g)
  pl.gFromGradient = m => 4 * Math.PI ** 2 / m;                // gradient of T² against l is 4π²/g
  // Least-squares straight line y = m x + c; null if there are fewer than 2 distinct x values.
  pl.fitLine = pts => {
    pts = pts.map(p => Array.isArray(p) ? { x: p[0], y: p[1] } : p); const n = pts.length; if (n < 2) return null;
    let sx = 0, sy = 0, sxx = 0, sxy = 0; pts.forEach(p => { sx += p.x; sy += p.y; sxx += p.x * p.x; sxy += p.x * p.y; });
    const den = n * sxx - sx * sx; if (Math.abs(den) < 1e-12) return null;
    const m = (n * sxy - sx * sy) / den; return { m, c: (sy - m * sx) / n };
  };
  pl.springK = (F, x) => F / x;                                  // N/m when x is in m
  pl.densityFromDisplacement = (m, V1, V2) => m / (V2 - V1);
  pl.shc = (E, m, dθ) => E / (m * dθ);                           // c = E / (m Δθ)
  pl.snell = (i, n) => Math.asin(Math.sin(i * D) / n) / D;       // air → glass: angle of refraction r in degrees
  pl.emerge = (θ, n) => { const s = n * Math.sin(θ * D); return s >= 1 ? null : Math.asin(s) / D; }; // glass → air; null = total internal reflection
  pl.criticalAngle = n => Math.asin(1 / n) / D;
  pl.ohm = (V, I) => V / I;                                       // R = V / I
  pl.unknownMass = (m, d1, d2) => m * d1 / d2;                    // m d₁ = M d₂
  pl.speed = (dist, t) => dist / t;
  pl.hookeExt = F => F <= 6 ? F * 5 : 30 + (F - 6) * 5 + 1.4 * (F - 6) ** 1.6; // cm; k = 20 N/m, limit of proportionality at 6 N
  pl.heat = (t, P, m, c, h, ta) => ta + P / h * (1 - Math.exp(-h * t / (m * c))); // heating with heat loss h (W/°C) to surroundings
  pl.lampI = V => Math.sign(V) * 0.3 * (Math.abs(V) / 6) ** 0.6;  // filament lamp: R rises as it heats
  // Circuit: cell E (internal r 0.5 Ω) + rheostat (0–40 Ω × p) in series with a resistor R or a lamp.
  pl.circuit = (comp, R, p, E = 6) => {
    const Rs = 40 * p + 0.5;
    if (comp === 'res') { const I = E / (R + Rs); return { V: I * R, I }; }
    let lo = 0, hi = E; for (let k = 0; k < 50; k++) { const V = (lo + hi) / 2; if (V + pl.lampI(V) * Rs > E) hi = V; else lo = V; }
    return { V: lo, I: pl.lampI(lo) };
  };

  // ---- Graph: × points, best-fit line, gradient triangle ----
  const nice = span => { const b = 10 ** Math.floor(Math.log10(span / 5)); for (const k of [1, 2, 5, 10]) if (span / (b * k) <= 6) return b * k; return b * 10; };
  const tl = v => String(+v.toPrecision(6)).replace('-', '−');
  pl.graph = (pts, o) => {
    const x0 = 62, x1 = 404, y0 = 250, y1 = 18;
    let g = `<rect x="${x0}" y="${y1}" width="${x1 - x0}" height="${y0 - y1}" fill="#fff"/>`;
    const axT = `<text x="${(x0 + x1) / 2}" y="292" text-anchor="middle">${o.xl}</text><text transform="translate(16 ${(y0 + y1) / 2}) rotate(-90)" text-anchor="middle">${o.yl}</text>`;
    if (!pts.length) return { svg: g + axT + `<text x="${(x0 + x1) / 2}" y="140" text-anchor="middle" class="pl-dim">Record readings to plot the graph</text>`, fit: null };
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    let xa = Math.min(0, ...xs), xb = Math.max(0, ...xs), ya = o.zeroY === false ? Math.min(...ys) : Math.min(0, ...ys), yb = o.zeroY === false ? Math.max(...ys) : Math.max(0, ...ys);
    if (xb - xa < 1e-9) xb = xa + 1; if (yb - ya < 1e-9) { yb += 1; if (o.zeroY === false) ya -= 1; }
    const sx = nice(xb - xa), sy = nice(yb - ya);
    xa = Math.floor(xa / sx + 1e-9) * sx; xb = Math.ceil(xb / sx - 1e-9) * sx; ya = Math.floor(ya / sy + 1e-9) * sy; yb = Math.ceil(yb / sy - 1e-9) * sy;
    // Tick values come from repeated adding, so clean tiny rounding noise (-5.55e-17) to exactly 0.
    const clean = v => (Math.abs(v) < 1e-9 * Math.max(sx, sy) ? 0 : +v.toPrecision(12));
    const X = v => x0 + (v - xa) / (xb - xa) * (x1 - x0), Y = v => y0 - (v - ya) / (yb - ya) * (y0 - y1);
    for (let k = 0, v = clean(xa); v <= xb + sx * 1e-6; k++, v = clean(xa + k * sx / 5)) g += `<line x1="${X(v)}" y1="${y1}" x2="${X(v)}" y2="${y0}" stroke="${k % 5 ? '#e4ecf7' : '#b9c9e2'}"/>` + (k % 5 ? '' : `<text x="${X(v)}" y="${y0 + 16}" text-anchor="middle" class="pl-dim">${tl(v)}</text>`);
    for (let k = 0, v = clean(ya); v <= yb + sy * 1e-6; k++, v = clean(ya + k * sy / 5)) g += `<line x1="${x0}" y1="${Y(v)}" x2="${x1}" y2="${Y(v)}" stroke="${k % 5 ? '#e4ecf7' : '#b9c9e2'}"/>` + (k % 5 ? '' : `<text x="${x0 - 6}" y="${Y(v) + 4}" text-anchor="end" class="pl-dim">${tl(v)}</text>`);
    const ax = X(Math.max(xa, Math.min(0, xb))), ay = Y(Math.max(ya, Math.min(0, yb)));
    g += `<line x1="${ax}" y1="${y1}" x2="${ax}" y2="${y0}" stroke="#16181f" stroke-width="1.5"/><line x1="${x0}" y1="${ay}" x2="${x1}" y2="${ay}" stroke="#16181f" stroke-width="1.5"/>` + axT;
    const okp = pts.filter(p => !p.out), fit = o.fit ? pl.fitLine(okp) : null;
    g += `<clipPath id="pl-gc"><rect x="${x0}" y="${y1}" width="${x1 - x0}" height="${y0 - y1}"/></clipPath><g clip-path="url(#pl-gc)">`;
    if (fit) {
      g += `<line x1="${X(xa)}" y1="${Y(fit.m * xa + fit.c)}" x2="${X(xb)}" y2="${Y(fit.m * xb + fit.c)}" stroke="#3653d4" stroke-width="2.2"/>`;
      const lo = Math.min(...okp.map(p => p.x)), hi = Math.max(...okp.map(p => p.x)), A = lo + (hi - lo) * 0.12, B = hi - (hi - lo) * 0.05;
      if (hi > lo) {
        const yA = fit.m * A + fit.c, yB = fit.m * B + fit.c;
        g += `<path d="M${X(A)} ${Y(yA)} H${X(B)} V${Y(yB)}" fill="none" stroke="#0b7a4b" stroke-width="1.6" stroke-dasharray="5 4"/>
          <text x="${(X(A) + X(B)) / 2}" y="${Y(yA) + (fit.m >= 0 ? 15 : -7)}" text-anchor="middle" style="fill:#0b7a4b">Δx = ${pl.sf(B - A)}</text>
          <text x="${X(B) + 5}" y="${(Y(yA) + Y(yB)) / 2}" style="fill:#0b7a4b">Δy = ${pl.sf(yB - yA)}</text>`;
      }
    }
    if (o.curve) { const s = [...pts].sort((a, b) => a.x - b.x); g += `<path d="${s.map((p, k) => (k ? 'L' : 'M') + X(p.x).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join('')}" fill="none" stroke="#3653d4" stroke-width="2.2" stroke-linejoin="round"/>`; }
    pts.forEach(p => { const x = X(p.x), y = Y(p.y); g += p.out ? `<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#c92a2a" stroke-width="2"/>` : `<path d="M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x + 5} ${y - 5}L${x - 5} ${y + 5}" stroke="#16181f" stroke-width="2.2" stroke-linecap="round"/>`; });
    return { svg: g + '</g>', fit };
  };

  // ---- Shared drawing ----
  const f = (x, d) => { const s = (+x).toFixed(d); return (/^-0\.?0*$/.test(s) ? s.slice(1) : s).replace('-', '−'); };
  const hard = (...fs) => TT.pick(fs)(); // Hard: one of several question kinds
  const sgn = (x, d) => (x > 0 ? '+' : '') + f(x, d);
  const num = s => parseFloat(String(s).replace(/[−–]/g, '-'));
  const li = a => a.map(x => `<li>${x}</li>`).join('');
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const DEFS = `<defs><filter id="pl-sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="3" stdDeviation="3" flood-color="#16181f" flood-opacity=".22"/></filter>
    <linearGradient id="pl-steel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f8fb"/><stop offset=".45" stop-color="#cfd5de"/><stop offset="1" stop-color="#8f98a7"/></linearGradient>
    <linearGradient id="pl-steelh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9aa3b1"/><stop offset=".4" stop-color="#f3f5f8"/><stop offset="1" stop-color="#8f98a7"/></linearGradient>
    <linearGradient id="pl-dark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a6172"/><stop offset="1" stop-color="#262a33"/></linearGradient>
    <linearGradient id="pl-enamel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5b74b5"/><stop offset="1" stop-color="#23356b"/></linearGradient>
    <linearGradient id="pl-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6dfae"/><stop offset="1" stop-color="#d3a65c"/></linearGradient>
    <linearGradient id="pl-woodv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f6dfae"/><stop offset="1" stop-color="#d3a65c"/></linearGradient>
    <linearGradient id="pl-copper" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9c4f1f"/><stop offset=".45" stop-color="#f0a46a"/><stop offset="1" stop-color="#8a4318"/></linearGradient>
    <linearGradient id="pl-glass" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#cfe4fb" stop-opacity=".75"/><stop offset=".5" stop-color="#f2f8ff" stop-opacity=".35"/><stop offset="1" stop-color="#bcd6f3" stop-opacity=".75"/></linearGradient>
    <linearGradient id="pl-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8cc4f5" stop-opacity=".8"/><stop offset="1" stop-color="#3f8fe0" stop-opacity=".8"/></linearGradient>
    <linearGradient id="pl-bench" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8dfcd"/><stop offset="1" stop-color="#cdbfa3"/></linearGradient>
    <radialGradient id="pl-bob" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#fff3c4"/><stop offset=".55" stop-color="#d9a520"/><stop offset="1" stop-color="#7d5a0c"/></radialGradient>
    <radialGradient id="pl-stone" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#b9b3aa"/><stop offset=".6" stop-color="#77716a"/><stop offset="1" stop-color="#47433e"/></radialGradient>
    <radialGradient id="pl-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe066"/><stop offset="1" stop-color="#ffe066" stop-opacity="0"/></radialGradient></defs>`;
  const bench = y => `<rect x="0" y="${y}" width="560" height="${380 - y}" fill="url(#pl-bench)"/><line x1="0" y1="${y}" x2="560" y2="${y}" stroke="#b5a68a"/>`;
  const stand = (x, top, base) => `<g filter="url(#pl-sh)"><rect x="${x - 50}" y="${base - 10}" width="110" height="12" rx="3" fill="url(#pl-dark)"/><rect x="${x - 4}" y="${top}" width="8" height="${base - top - 8}" fill="url(#pl-steelh)"/></g>`;
  const lcd = (x, y, w, txt, size = 18) => `<rect x="${x}" y="${y}" width="${w}" height="${size + 14}" rx="5" fill="#cfe0c6" stroke="#5f6b58"/><text x="${x + w - 8}" y="${y + size + 4}" text-anchor="end" style="font:700 ${size}px ui-monospace,Menlo,Consolas,monospace;fill:#1d2a18">${txt}</text>`;
  const watch = (x, y, txt, sub) => `<g filter="url(#pl-sh)"><rect x="${x + 48}" y="${y - 8}" width="24" height="12" rx="3" fill="#2f3440"/><rect x="${x}" y="${y}" width="120" height="${sub ? 74 : 58}" rx="16" fill="url(#pl-dark)"/></g>${lcd(x + 10, y + 10, 100, txt)}${sub ? `<text x="${x + 60}" y="${y + 64}" text-anchor="middle" style="fill:#fff;font-size:11px">${sub}</text>` : ''}`;
  const arrowH = (xa, xb, y, label) => `<path d="M${xa} ${y}H${xb}M${xa + 7} ${y - 4}L${xa} ${y}L${xa + 7} ${y + 4}M${xb - 7} ${y - 4}L${xb} ${y}L${xb - 7} ${y + 4}" stroke="#16181f" fill="none" stroke-width="1.3"/><text x="${(xa + xb) / 2}" y="${y - 6}" text-anchor="middle">${label}</text>`;
  const mmss = t => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

  // ---- Practicals: each is a config read by the bench below ----
  const L = pl.labs = {};

  // 1. Vernier calipers and micrometer screw gauge
  const IU = { v: ['cm', 46, 230, 10], m: ['mm', 18, 205, 50] }; // unit, px per unit, drag zone, big step (hundredths)
  const cur = S => S.mode === 'v' ? { g: S.gv, L: S.Lv, z: S.zv, set: g => { S.gv = g; } } : { g: S.gm, L: S.Lm, z: S.zm, set: g => { S.gm = g; } };
  const instR = S => { const c = cur(S); return (c.g + c.z) / 100; };
  L.inst = {
    group: 'Measurement', name: 'Vernier & micrometer', alt: 'Vernier calipers or micrometer screw gauge closing on an object, with a close-up of the scales',
    aim: 'To read vernier calipers (to 0.01 cm) and a micrometer screw gauge (to 0.01 mm) and correct for zero error.',
    method: ['Close the jaws (or turn the spindle onto the anvil) with nothing between them. Read the zero error.', 'Open, put the object in and close gently; on the micrometer turn the ratchet until it clicks.', 'Vernier: read the main scale just before the vernier zero, then find the vernier line that lines up exactly with a main-scale line (× 0.01 cm).', 'Micrometer: read the sleeve (whole and half mm), then the thimble line on the datum line (× 0.01 mm).', 'Corrected reading = reading − zero error. Repeat in different places and take the average.'],
    prec: ['Use the ratchet so the wire is not squashed.', 'Look straight at the scales to avoid parallax.', 'Measure a wire at several places and in two directions at right angles, then average.'],
    err: ['Zero error is a systematic error: it shifts every reading by the same amount, so subtract it.', 'Object tilted between the jaws gives a reading that is too large.', 'Uncertainty: ±0.01 cm (vernier) and ±0.01 mm (micrometer).'],
    see: 'Sizes measured here feed into density = mass ÷ volume.',
    cols: S => ['Measurement', `Reading / ${IU[S.mode][0]}`, `Zero error / ${IU[S.mode][0]}`, `Corrected / ${IU[S.mode][0]}`],
    init: r => ({ mode: 'v', Lv: 200 + Math.round(r() * 250), zv: [3, -2, 4, -3][Math.floor(r() * 4)], Lm: 150 + Math.round(r() * 300), zm: [2, -3, 1, -2][Math.floor(r() * 4)], obj: true, gv: 0, gm: 0, zk: null, show: false, fresh: true }),
    prep: S => { S.gv = S.Lv; S.gm = S.Lm; },
    ctl: () => `<div class="seg" role="group" aria-label="Instrument"><button data-m="v">Vernier calipers</button><button data-m="m">Micrometer</button></div>
      <div class="row"><button id="pl-obj"></button><button id="pl-close">Close gently</button><button id="pl-show"></button></div>
      <div class="row" role="group" aria-label="Move the jaw or spindle"><button data-d="-2">◀◀</button><button data-d="-1">◀ 0.01</button><button data-d="1">0.01 ▶</button><button data-d="2">▶▶</button></div>`,
    bind(S, c) {
      const min = () => S.obj ? cur(S).L : 0;
      c.on('[data-m]', b => { S.mode = b.dataset.m; S.zk = null; S.show = false; S.rows = []; c.refresh(); });
      c.$('pl-obj').onclick = () => { S.obj = !S.obj; const k = cur(S); if (S.obj && k.g < k.L) k.set(k.L + IU[S.mode][3] * 2); c.refresh(); };
      c.$('pl-close').onclick = () => { cur(S).set(min()); c.draw(); };
      c.$('pl-show').onclick = () => { S.show = !S.show; c.refresh(); };
      c.on('[data-d]', b => { const d = +b.dataset.d, k = cur(S), step = Math.abs(d) === 2 ? IU[S.mode][3] : 1; k.set(clamp(k.g + Math.sign(d) * step, min(), 800)); c.draw(); });
      S.min = min;
    },
    sync(S, c) {
      c.el.querySelectorAll('[data-m]').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === S.mode));
      c.$('pl-obj').textContent = S.obj ? 'Take object out' : 'Put object in';
      c.$('pl-show').textContent = S.show ? 'Hide the reading' : 'Show me the reading';
    },
    drag(S, p, ph) {
      const u = IU[S.mode], k = cur(S);
      if (ph === 'down') { if (S.mode === 'm' && p.y > u[2]) return false; S.dx = p.x; S.dg = k.g; S.fine = S.mode === 'v' && p.y > u[2]; return true; }
      if (ph === 'move') k.set(clamp(S.dg + Math.round((p.x - S.dx) / (S.fine ? 2.2 : u[1] / 100)), S.min(), 800));
    },
    svg: S => S.mode === 'v' ? vernierSvg(S) : micSvg(S),
    readout: S => {
      const c = cur(S), touching = S.obj ? c.g === c.L : c.g === 0;
      return `${S.obj ? 'Object between the jaws' : 'Nothing between the jaws'}: ${touching ? '<span class="ok">closed — ready to read</span>' : 'not closed yet (drag, or press Close gently)'}. Drag ${S.mode === 'v' ? 'the sliding jaw; drag in the close-up for fine control' : 'the thimble left or right'}.`;
    },
    ask: S => ({ label: `Your reading / ${IU[S.mode][0]}`, v: instR(S), tol: 0.004, show: f(instR(S), 2) + ' ' + IU[S.mode][0], hint: S.mode === 'v' ? 'Main scale: the mm mark just left of the vernier zero. Then find the ONE vernier line that lines up perfectly.' : 'Sleeve: last visible mark (count half-mm marks below the line). Then the thimble line on the datum line × 0.01 mm.' }),
    read(S) {
      const c = cur(S), R = instR(S);
      if (!S.obj) { if (c.g !== 0) return 'Close the jaws completely to read the zero error.'; S.zk = R; return { row: { what: 'Zero error (closed, empty)', R, zero: true }, note: `Zero error = ${sgn(R, 2)} ${IU[S.mode][0]}. Subtract it from every reading.` }; }
      if (c.g !== c.L) return 'Close the jaws gently onto the object first.';
      return { row: { what: 'Object', R }, note: S.zk == null ? 'Recorded. Now take the object out and record the zero error.' : 'Recorded.' };
    },
    auto: S => { const c = cur(S); S.zk = c.z / 100; return [{ what: 'Zero error (closed, empty)', R: c.z / 100, zero: true }, { what: 'Object', R: (c.L + c.z) / 100 }, { what: 'Object (turned round)', R: (c.L + c.z) / 100 }]; },
    cells: (w, S) => w.zero ? [w.what, f(w.R, 2), sgn(w.R, 2), '—'] : [w.what, f(w.R, 2), S.zk == null ? '?' : sgn(S.zk, 2), S.zk == null ? 'record the zero error' : f(w.R - S.zk, 2)],
    result(S) {
      const R = instR(S), u = IU[S.mode][0], c = cur(S);
      if (!S.show) return `<p class="note">Read the scales yourself, type your reading under the picture and check it. Press <b>Show me the reading</b> to see the working.</p>`;
      if (!S.obj && c.g !== 0) return '<p class="note">Nothing is between the jaws now, so the last reading is cleared. Close the jaws to read the zero error.</p>';
      const z = c.z / 100, corr = (k, v) => `<li>Zero error ${sgn(z, 2)} ${u} (record it with the ${k} closed). Corrected = ${f(v, 2)} − (${sgn(z, 2)}) = <b>${f(v - z, 2)} ${u}</b></li>`;
      if (R < 0) return S.mode === 'v' ? `<ol class="steps"><li>The vernier zero is LEFT of the main-scale zero: a negative zero error.</li><li>Vernier line ${pl.vernierParts(R).div} lines up, so zero error = −(10 − ${pl.vernierParts(R).div}) × 0.01 = <b>${f(R, 2)} cm</b></li></ol>` : `<ol class="steps"><li>The thimble zero is ABOVE the datum line: a negative zero error.</li><li>Thimble line ${pl.micrometerParts(R).thimble} is on the datum line, so zero error = −(50 − ${pl.micrometerParts(R).thimble}) × 0.01 = <b>${f(R, 2)} mm</b></li></ol>`;
      if (S.mode === 'v') { const p = pl.vernierParts(R); return `<ol class="steps"><li>Main scale (just before the vernier zero): ${f(p.main, 1)} cm</li><li>Vernier line ${p.div} lines up: ${p.div} × 0.01 = ${f(p.div / 100, 2)} cm</li><li>Reading = ${f(p.main, 1)} + ${f(p.div / 100, 2)} = <b>${f(R, 2)} cm</b></li>${S.obj ? corr('jaws', R) : ''}</ol>`; }
      const p = pl.micrometerParts(R);
      return `<ol class="steps"><li>Sleeve: ${f(p.sleeve, 1)} mm</li><li>Thimble line ${p.thimble} on the datum line: ${p.thimble} × 0.01 = ${f(p.thimble / 100, 2)} mm</li><li>Reading = ${f(p.sleeve, 1)} + ${f(p.thimble / 100, 2)} = <b>${f(R, 2)} mm</b></li>${S.obj ? corr('spindle', R) : ''}</ol>`;
    },
    chal(lv = 2) {
      if (lv === 1) { const m = TT.rint(12, 79) / 10, d = TT.rint(1, 9), a = pl.vernierReading(m, d); return { q: `Vernier calipers show a main-scale reading of ${f(m, 1)} cm and vernier line ${d} lines up. There is no zero error. What is the length in cm?`, a, abs: 0.001, unit: 'cm', work: `${f(m, 1)} + ${d} × 0.01 = ${f(a, 2)} cm`, hint: 'Main-scale reading + (vernier line × 0.01 cm).' }; }
      if (lv === 3) return hard(
        () => { const z = TT.pick([0.02, -0.03, 0.04, -0.01]), s = TT.rint(3, 24) / 2, t = TT.rint(1, 49), D = pl.micrometerReading(s, t, z), R = r2(s + t / 100); return { q: `A micrometer has a zero error of ${sgn(z, 2)} mm. The corrected diameter of a wire is ${f(D, 2)} mm and the sleeve shows ${f(s, 1)} mm. What does the thimble scale read?`, a: t, abs: 0.4, unit: 'divisions', work: `Reading = corrected + zero error = ${f(D, 2)} + (${sgn(z, 2)}) = ${f(R, 2)} mm; thimble = (${f(R, 2)} − ${f(s, 1)}) ÷ 0.01 = ${t}`, hint: 'Undo the correction first: reading = corrected value + zero error.' }; },
        () => { const z = TT.pick([0.02, -0.02, 0.01, -0.01]), m = TT.rint(4, 9) / 10, d = TT.rint(1, 9), N = TT.pick([50, 100, 200]), L = pl.vernierReading(m, d, z), a = L * 10 / N; return { q: `A stack of ${N} identical sheets of paper is measured with vernier calipers: main scale ${f(m, 1)} cm, vernier line ${d}. The zero error is ${sgn(z, 2)} cm. Find the thickness of ONE sheet in mm.`, a, unit: 'mm', work: `Reading = ${f(m, 1)} + ${d} × 0.01 = ${f(m + d / 100, 2)} cm; corrected = ${f(L, 2)} cm = ${f(L * 10, 1)} mm; one sheet = ${f(L * 10, 1)} ÷ ${N} = ${pl.sf(a)} mm`, hint: 'Correct the reading, change cm into mm, then divide by the number of sheets.' }; },
        () => { const z = TT.pick([0.02, -0.03, 0.01]), s = TT.rint(8, 24) / 2, t = TT.rint(1, 49), D = pl.micrometerReading(s, t, z), a = 4 / 3 * Math.PI * (D / 2) ** 3; return { q: `A micrometer with a zero error of ${sgn(z, 2)} mm shows ${f(s, 1)} mm on the sleeve and ${t} on the thimble when measuring a ball bearing. Find the volume of the ball bearing in mm³ (V = 4⁄3 πr³).`, a, unit: 'mm³', work: `d = ${f(s, 1)} + ${t} × 0.01 − (${sgn(z, 2)}) = ${f(D, 2)} mm, so r = ${pl.sf(D / 2, 4)} mm; V = 4⁄3 × π × ${pl.sf(D / 2, 4)}³ = ${pl.sf(a)} mm³`, hint: 'Correct the diameter first, then halve it for the radius.' }; });

      const z = TT.pick([0.02, -0.03, 0.04, -0.01]);
      if (TT.rint(0, 1)) { const m = TT.rint(12, 79) / 10, d = TT.rint(1, 9), a = pl.vernierReading(m, d, z); return { q: `Vernier calipers show a main-scale reading of ${f(m, 1)} cm and vernier line ${d} lines up. The zero error is ${sgn(z, 2)} cm. What is the corrected length in cm?`, a, abs: 0.001, unit: 'cm', work: `${f(m, 1)} + ${d} × 0.01 = ${f(m + d / 100, 2)} cm; corrected = ${f(m + d / 100, 2)} − (${sgn(z, 2)}) = ${f(a, 2)} cm`, hint: 'Add main scale and vernier, then subtract the zero error (minus a negative is plus).' }; }
      const s = TT.rint(3, 24) / 2, t = TT.rint(1, 49), a = pl.micrometerReading(s, t, z);
      return { q: `A micrometer shows ${f(s, 1)} mm on the sleeve and ${t} on the thimble. Its zero error is ${sgn(z, 2)} mm. What is the corrected diameter in mm?`, a, abs: 0.001, unit: 'mm', work: `${f(s, 1)} + ${t} × 0.01 = ${f(s + t / 100, 2)} mm; corrected = ${f(s + t / 100, 2)} − (${sgn(z, 2)}) = ${f(a, 2)} mm`, hint: 'Sleeve + thimble × 0.01 mm, then subtract the zero error.' };
    }
  };
  const vernierSvg = S => {
    const X0 = 60, PX = 46, g = S.gv / 100, R = (S.gv + S.zv) / 100, jx = X0 + g * PX, vx = X0 + R * PX, p = pl.vernierParts(R);
    let s = `<rect x="30" y="58" width="512" height="38" rx="4" fill="url(#pl-steel)" stroke="#7d8696" filter="url(#pl-sh)"/><path d="M30 96H${X0}V200L52 214H30Z" fill="url(#pl-steel)" stroke="#7d8696" filter="url(#pl-sh)"/>`;
    for (let mm = 0; mm <= 104; mm++) { const x = X0 + mm * PX / 10; s += `<line x1="${x}" y1="96" x2="${x}" y2="${96 - (mm % 10 ? (mm % 5 ? 6 : 9) : 14)}" stroke="#16181f" stroke-width="${mm % 10 ? 0.8 : 1.3}"/>` + (mm % 10 ? '' : `<text x="${x}" y="74" text-anchor="middle" style="font-size:11px">${mm / 10}</text>`); }
    s += `<text x="536" y="70" text-anchor="end" class="pl-dim" style="font-size:10px">cm</text>`;
    if (S.obj) s += `<rect x="${X0}" y="138" width="${S.Lv / 100 * PX}" height="58" rx="4" fill="url(#pl-wood)" stroke="#a77c3a" filter="url(#pl-sh)"/><text x="${X0 + S.Lv / 100 * PX / 2}" y="172" text-anchor="middle">object</text>`;
    s += `<g filter="url(#pl-sh)"><rect x="${jx - 2}" y="50" width="110" height="9" rx="3" fill="url(#pl-dark)"/><rect x="${jx - 2}" y="96" width="110" height="26" rx="3" fill="url(#pl-steel)" stroke="#7d8696"/><path d="M${jx} 122V200L${jx + 8} 214H${jx + 24}V122Z" fill="url(#pl-steel)" stroke="#7d8696"/><rect x="${jx + 58}" y="122" width="22" height="9" rx="3" fill="url(#pl-dark)"/></g>`;
    for (let k = 0; k <= 10; k++) { const x = vx + k * 0.9 * PX / 10; s += `<line x1="${x}" y1="96" x2="${x}" y2="${96 + (k % 5 ? 6 : 10)}" stroke="#16181f" stroke-width=".8"/>`; }
    // Close-up: 22 px per mm. 10 vernier divisions span 9 mm, so line k sits at R + 0.9k mm and line `div` meets a mm mark.
    const CY = 236, Z = 22, CX = 110, m0 = R * 10;
    s += `<rect x="16" y="${CY}" width="528" height="134" rx="12" fill="#fff" stroke="#d5d9e3"/><clipPath id="pl-cv"><rect x="18" y="${CY + 2}" width="524" height="130" rx="11"/></clipPath><g clip-path="url(#pl-cv)">
      <rect x="0" y="${CY + 8}" width="560" height="56" fill="url(#pl-steel)"/><rect x="${CX - 30}" y="${CY + 64}" width="${Z * 9 + 60}" height="50" fill="#e3e7ee" stroke="#9aa3b1"/>`;
    for (let mm = Math.max(0, Math.ceil(m0 - 5)); mm <= m0 + 21; mm++) { const x = CX + (mm - m0) * Z, hit = S.show && mm === Math.round(m0 + 0.9 * p.div); s += `<line x1="${x}" y1="${CY + 64}" x2="${x}" y2="${CY + 64 - (mm % 10 ? (mm % 5 ? 12 : 18) : 26)}" stroke="${hit ? '#c92a2a' : '#16181f'}" stroke-width="${hit ? 3 : mm % 10 ? 1.2 : 2}"/>` + (mm % 10 ? '' : `<text x="${x}" y="${CY + 28}" text-anchor="middle" style="font-size:15px">${mm / 10}</text>`); }
    for (let k = 0; k <= 10; k++) { const x = CX + k * 0.9 * Z, hit = S.show && k === p.div; s += `<line x1="${x}" y1="${CY + 64}" x2="${x}" y2="${CY + 64 + (k % 5 ? 14 : 22)}" stroke="${hit ? '#c92a2a' : '#16181f'}" stroke-width="${hit ? 3 : 1.2}"/>` + (k % 5 ? '' : `<text x="${x}" y="${CY + 102}" text-anchor="middle">${k}</text>`); }
    if (S.show) s += `<path d="M${CX} ${CY + 112}l-6 10h12z" fill="#c92a2a"/>`;
    return s + `</g><text x="534" y="${CY + 126}" text-anchor="end" class="pl-dim">close-up: main scale (cm) above, vernier below</text>`;
  };
  const micSvg = S => {
    const AX = 80, U = 18, SX = 270, gm = S.gm / 100, Rh = S.gm + S.zm, R = Rh / 100, E = SX + R * U, sx = AX + gm * U, t = ((Rh % 50) + 50) % 50;
    let s = `<path d="M70 160V250Q70 300 120 300H200Q252 300 252 250V160" fill="none" stroke="url(#pl-enamel)" stroke-width="30" stroke-linecap="round" filter="url(#pl-sh)"/>
      <rect x="44" y="139" width="${AX - 44}" height="22" rx="3" fill="url(#pl-steel)" stroke="#7d8696"/><rect x="${sx}" y="141" width="${258 - sx}" height="18" fill="url(#pl-steel)" stroke="#7d8696"/>`;
    if (S.obj) s += `<rect x="${AX}" y="96" width="${S.Lm / 100 * U}" height="108" rx="${S.Lm / 100 * U / 2}" fill="url(#pl-copper)" filter="url(#pl-sh)"/><text x="${AX + S.Lm / 100 * U / 2}" y="222" text-anchor="middle">wire</text>`;
    s += `<rect x="236" y="120" width="28" height="60" rx="5" fill="url(#pl-enamel)"/><rect x="258" y="124" width="${Math.max(4, E - 258)}" height="52" fill="url(#pl-steel)" stroke="#7d8696"/><line x1="${SX - 6}" y1="150" x2="${E}" y2="150" stroke="#16181f" stroke-width="1.4"/>`;
    for (let k = 0; k * 100 <= Rh; k += 0.5) { const x = SX + k * U, whole = k % 1 === 0; s += `<line x1="${x}" y1="150" x2="${x}" y2="${whole ? 138 : 162}" stroke="#16181f" stroke-width="1.3"/>` + (whole && k % 5 === 0 ? `<text x="${x + 2}" y="134" style="font-size:11px">${k}</text>` : ''); }
    const T0 = E + 2; // thimble edge sits just right of a sleeve mark it has reached
    s += `<g filter="url(#pl-sh)"><rect x="${T0}" y="108" width="100" height="84" rx="8" fill="url(#pl-steel)" stroke="#7d8696"/><rect x="${T0 + 100}" y="128" width="34" height="44" rx="6" fill="url(#pl-dark)"/></g><rect x="${T0}" y="108" width="30" height="84" fill="#f4f6f9" stroke="#7d8696"/>`;
    for (let x = T0 + 52; x < T0 + 96; x += 4) s += `<line x1="${x}" y1="110" x2="${x}" y2="190" stroke="#16181f" opacity=".18"/>`;
    for (let d = t - 4; d <= t + 4; d++) { const y = 150 + (t - d) * 9, lab = ((d % 50) + 50) % 50, hit = S.show && d === t; s += `<line x1="${T0}" y1="${y}" x2="${T0 + (lab % 5 ? 9 : 13)}" y2="${y}" stroke="${hit ? '#c92a2a' : '#16181f'}" stroke-width="${hit ? 2.5 : 1.1}"/>` + (lab % 5 ? '' : `<text x="${T0 + 15}" y="${y + 4}" style="font-size:10px">${lab}</text>`); }
    return s + `<text x="${SX}" y="252" class="pl-dim">sleeve: mm above the line, half-mm below</text><text x="${SX}" y="268" class="pl-dim">thimble: 50 divisions = 0.50 mm</text>`;
  };

  // 2. Simple pendulum
  const FF = 5; // timing runs fast-forward so 20 swings do not take 40 s of lesson time
  L.pend = {
    group: 'Mechanics', name: 'Simple pendulum', alt: 'Pendulum bob on a string clamped between split cork, swinging past a fiducial mark, with a stopwatch',
    aim: 'To find the acceleration of free fall g from the period of a simple pendulum.',
    method: ['Measure the length l from the point of suspension to the centre of the bob with a metre rule.', 'Displace the bob by a small angle (less than 10°) and release it.', 'Time 20 complete oscillations. Repeat, and find the mean time t. Period T = t ÷ 20.', 'Repeat for at least five lengths. Plot T² against l and draw the best-fit straight line.', 'T = 2π√(l/g) gives T² = (4π²/g) l, so g = 4π² ÷ gradient.'],
    prec: ['Keep the amplitude small (below 10°).', 'Start and stop the stopwatch as the bob passes a fiducial mark at the centre of the swing, where it moves fastest.', 'Clamp the string between split cork so the point of suspension is fixed.', 'Check the bob swings in one plane, not in an ellipse.'],
    err: ['Reaction time (about 0.2 s) when starting and stopping the stopwatch. Over 20 oscillations (≈ 28 s) that is under 1 %; timing just one swing would give over 10 %.', 'Measuring l to the top or bottom of the bob instead of its centre.', 'Air resistance slowly reduces the amplitude.'],
    see: 'The simulation uses g = 9.81 m/s² — that is what you are measuring.',
    cols: ['l / m', 't₁ / s', 't₂ / s', 'mean t / s', 'T / s', 'T² / s²'],
    init: r => ({ r, l: 0.5, ph: 0, sw: 0, timing: false, target: 0, times: [] }),
    ctl: () => `<div class="stepper"><span>Length l</span><button data-d="-1" aria-label="Shorter">−</button><b id="pl-lv"></b><button data-d="1" aria-label="Longer">+</button></div>
      <div class="row"><button id="pl-time">⏱ Time 20 oscillations</button></div>`,
    bind(S, c) {
      c.on('[data-d]', b => { if (S.timing) return; S.l = clamp(Math.round((S.l + 0.1 * b.dataset.d) * 10) / 10, 0.2, 1.0); S.times = []; S.ph = 0; S.sw = 0; c.draw(); });
      c.$('pl-time').onclick = () => {
        if (S.timing) return;
        S.target = r2(20 * pl.period(S.l) + pl.noise(S.r, 0.1)); S.sw = 0; S.ph = 0;
        if (S.still) { S.sw = S.target; S.times.push(S.target); } else S.timing = true;
        c.draw();
      };
    },
    sync: (S, c) => { c.$('pl-lv').textContent = f(S.l, 2) + ' m'; },
    tick(S, dt) {
      if (S.still) return false;
      const T = pl.period(S.l); S.ph = (S.ph + dt * (S.timing ? FF : 1) / T) % 1;
      if (S.timing) { S.sw = Math.min(S.target, S.sw + dt * FF); if (S.sw >= S.target) { S.timing = false; S.times.push(S.target); } }
      return true;
    },
    svg(S) {
      const PX = 300, PY = 52, Lp = S.l * 270, th = (S.still ? 0 : 8 * Math.cos(2 * Math.PI * S.ph)) * D, bx = PX + Lp * Math.sin(th), by = PY + Lp * Math.cos(th);
      const n = S.target ? Math.min(20, Math.floor(S.sw / (S.target / 20) + 1e-9)) : 0;
      let s = bench(352) + stand(100, 24, 352) + `<rect x="96" y="40" width="${PX - 90}" height="8" rx="3" fill="url(#pl-dark)"/><rect x="${PX - 9}" y="38" width="8" height="18" rx="2" fill="#c8a27a"/><rect x="${PX + 1}" y="38" width="8" height="18" rx="2" fill="#b38b62"/>`;
      s += `<path d="M${PX} ${PY} m${-Lp * Math.sin(8 * D)} ${Lp * Math.cos(8 * D)} A${Lp} ${Lp} 0 0 0 ${PX + Lp * Math.sin(8 * D)} ${PY + Lp * Math.cos(8 * D)}" fill="none" stroke="#9aa3b1" stroke-dasharray="3 4"/>`;
      s += `<line x1="${PX}" y1="${PY + Lp + 16}" x2="${PX}" y2="350" stroke="#c92a2a" stroke-width="2" stroke-dasharray="4 3"/><path d="M${PX - 7} 350l7 -10 7 10z" fill="#c92a2a"/><text x="${PX + 10}" y="346" style="fill:#c92a2a;font-size:11px">fiducial mark</text>`;
      s += `<line x1="${PX}" y1="${PY}" x2="${bx}" y2="${by}" stroke="#16181f" stroke-width="1.4"/><circle cx="${bx}" cy="${by}" r="12" fill="url(#pl-bob)" filter="url(#pl-sh)"/>`;
      s += `<path d="M${PX - 70} ${PY}V${PY + Lp}M${PX - 74} ${PY + 7}L${PX - 70} ${PY}L${PX - 66} ${PY + 7}M${PX - 74} ${PY + Lp - 7}L${PX - 70} ${PY + Lp}L${PX - 66} ${PY + Lp - 7}" stroke="#16181f" fill="none"/><line x1="${PX - 76}" y1="${PY + Lp}" x2="${PX - 14}" y2="${PY + Lp}" stroke="#9aa3b1" stroke-dasharray="2 3"/><text x="${PX - 78}" y="${PY + Lp / 2}" text-anchor="end">l = ${f(S.l, 2)} m</text>`;
      return s + watch(420, 60, f(S.sw, 2), `oscillations: ${n} / 20`) + (S.timing ? `<text x="480" y="160" text-anchor="middle" class="pl-dim">fast-forward ×${FF}</text>` : '');
    },
    readout: S => S.timing ? 'Timing… count 20 complete oscillations (there and back).' : S.times.length ? `Timings at this length: ${S.times.map(t => f(t, 2) + ' s').join(', ')}. ${S.times.length < 2 ? 'Time it once more, then record.' : 'Press Record.'}` : 'Press Time 20 oscillations (twice at each length).',
    read(S) {
      if (S.timing) return 'Wait for the 20 oscillations to finish.';
      if (S.times.length < 2) return 'Time 20 oscillations twice at this length first: repeat readings reduce random error.';
      const [t1, t2] = S.times.slice(-2); S.times = []; return { row: { l: S.l, t1, t2 } };
    },
    key: w => w.l,
    auto: S => [0.2, 0.4, 0.6, 0.8, 1.0].map(l => ({ l, t1: r2(20 * pl.period(l) + pl.noise(S.r, 0.1)), t2: r2(20 * pl.period(l) + pl.noise(S.r, 0.1)) })),
    cells: w => { const t = (w.t1 + w.t2) / 2, T = t / 20; return [f(w.l, 2), f(w.t1, 2), f(w.t2, 2), f(t, 2), f(T, 3), f(T * T, 3)]; },
    graph: { xl: 'l / m', yl: 'T² / s²', x: w => w.l, y: w => ((w.t1 + w.t2) / 40) ** 2, fit: true },
    result: (S, F) => F ? `<ol class="steps"><li>Gradient = Δ(T²) ÷ Δl = ${pl.sf(F.m)} s²/m</li><li>g = 4π² ÷ gradient = ${pl.sf(4 * Math.PI ** 2, 4)} ÷ ${pl.sf(F.m)} = <b>${pl.sf(pl.gFromGradient(F.m))} m/s²</b></li>${(S.active || []).includes('bobtop') ? '<li>With this error the line has the same gradient but does not pass through the origin: every length is too short by the bob radius, so the line crosses the T² axis above zero.</li>' : '<li>The line passes (almost) through the origin, so T² ∝ l.</li>'}</ol>` : '',
    chal(lv = 2) {
      if (lv === 1) { const T = TT.pick([1.2, 1.4, 1.5, 1.6, 1.8, 2.0]); return { q: `A pendulum makes 10 complete oscillations in ${f(10 * T, 1)} s. What is its period?`, a: T, unit: 's', work: `T = ${f(10 * T, 1)} ÷ 10 = ${f(T, 2)} s`, hint: 'Divide the total time by the number of oscillations.' }; }
      if (lv === 3) return hard(
        () => { const l = TT.pick([0.40, 0.50, 0.60, 0.80, 1.00]), t = +(20 * pl.period(l)).toFixed(1), T = t / 20, a = 4 * Math.PI ** 2 * l / T ** 2; return { q: `A pendulum of length ${f(l, 2)} m makes 20 complete oscillations in ${f(t, 1)} s. Calculate g.`, a, unit: 'm/s²', work: `T = ${f(t, 1)} ÷ 20 = ${pl.sf(T, 4)} s; T = 2π√(l/g) gives g = 4π²l ÷ T² = 39.5 × ${f(l, 2)} ÷ ${pl.sf(T, 4)}² = ${pl.sf(a)} m/s²`, hint: 'Find T first, then rearrange T = 2π√(l/g) for g.' }; },
        () => { const T1 = TT.pick([1.20, 1.40, 1.60, 1.80]), k = TT.pick([4, 9, 0.25]), w = { 4: 'four times as long', 9: 'nine times as long', 0.25: 'a quarter as long' }[k], a = T1 * Math.sqrt(k); return { q: `A pendulum has a period of ${f(T1, 2)} s. Its length is then made ${w}. What is the new period?`, a, unit: 's', work: `T ∝ √l, so the period is multiplied by √${k} = ${pl.sf(Math.sqrt(k))}: ${f(T1, 2)} × ${pl.sf(Math.sqrt(k))} = ${pl.sf(a)} s`, hint: 'T = 2π√(l/g): the period goes with the square root of the length.' }; },
        () => { const T = TT.pick([1.00, 1.50, 2.00, 2.50]), a = 9.81 * T * T / (4 * Math.PI ** 2); return { q: `What length of simple pendulum has a period of ${f(T, 2)} s? Take g = 9.81 m/s².`, a, unit: 'm', work: `l = gT² ÷ 4π² = 9.81 × ${f(T, 2)}² ÷ 39.5 = ${pl.sf(a)} m`, hint: 'Rearrange T = 2π√(l/g): l = gT² ÷ 4π².' }; });

      if (TT.rint(0, 1)) { const m = TT.pick([3.95, 4.00, 4.04, 4.10, 4.15]); return { q: `A graph of T² against l is a straight line through the origin with gradient ${f(m, 2)} s²/m. Calculate g.`, a: pl.gFromGradient(m), unit: 'm/s²', work: `g = 4π² ÷ gradient = 39.5 ÷ ${f(m, 2)} = ${pl.sf(pl.gFromGradient(m))} m/s²`, hint: 'T² = (4π²/g) l, so the gradient is 4π²/g.' }; }
      const l = TT.pick([0.40, 0.50, 0.60, 0.80]), t = +(20 * pl.period(l)).toFixed(1);
      return { q: `A pendulum of length ${f(l, 2)} m makes 20 complete oscillations in ${f(t, 1)} s. What is its period?`, a: t / 20, unit: 's', work: `T = ${f(t, 1)} ÷ 20 = ${pl.sf(t / 20)} s`, hint: 'Period = time for ONE complete oscillation.' };
    }
  };

  // 3. Hooke's law
  const EYE = { above: 0.4, level: 0, below: -0.4 }; // parallax: pointer in front of the rule, numbers increase downwards
  const hkPos = (S, n) => 12 + pl.hookeExt(n) + pl.at(S.seed, n, 0.05); // where the pointer really is (cm), drawn and read from the same value
  const hkTarget = S => hkPos(S, S.n), hkRead = (S, n = S.n) => Math.round(hkPos(S, n) * 10) / 10;
  L.hooke = {
    group: 'Mechanics', name: "Hooke's law", alt: 'Spring hanging from a clamp with slotted masses and a pointer next to a vertical metre rule',
    aim: 'To investigate how the extension of a spring depends on the load, and find its spring constant k.',
    method: ['Clamp a metre rule vertically beside the spring. Record the pointer reading with no load.', 'Add 100 g masses one at a time (each adds a weight of 1.0 N, using g = 10 N/kg).', 'After each mass, wait for the spring to stop and read the pointer with your eye level with it.', 'Extension x = reading − unloaded reading. Plot load F against extension x.', 'k = gradient of the straight part (convert x to metres for N/m).'],
    prec: ['Eye level with the pointer to avoid parallax error.', 'Wait for the spring to stop oscillating before reading.', 'Check the rule is vertical (use a set square or plumb line).', 'Unload and check the spring returns to its original length (if not, the elastic limit was passed).'],
    err: ['Parallax when reading the rule: ±0.1 cm.', 'Spring still oscillating when read.', 'Rule not vertical, or pointer not horizontal.'],
    see: 'Weight W = mg with g = 10 N/kg, as in Singapore schools.',
    cols: ['F / N', 'Pointer reading / cm', 'Extension x / cm'],
    init: r => ({ r, seed: Math.floor(r() * 1e6), n: 2, eye: 'level', y: null, v: 0 }),
    ctl: () => `<div class="stepper"><span>100 g masses</span><button data-d="-1" aria-label="Remove a mass">−</button><b id="pl-nv"></b><button data-d="1" aria-label="Add a mass">+</button></div>
      <div class="seg" role="group" aria-label="Eye position"><button data-e="above">Eye above</button><button data-e="level">Eye level</button><button data-e="below">Eye below</button></div>`,
    bind(S, c) {
      c.on('[data-d]', b => { S.n = clamp(S.n + +b.dataset.d, 0, 8); if (S.still) S.y = hkTarget(S); c.draw(); });
      c.on('[data-e]', b => { S.eye = b.dataset.e; c.draw(); });
    },
    sync: (S, c) => { c.$('pl-nv').textContent = S.n; c.el.querySelectorAll('[data-e]').forEach(b => b.setAttribute('aria-pressed', b.dataset.e === S.eye)); },
    tick(S, dt) {
      const T = hkTarget(S); if (S.y == null || S.still) { const ch = S.y !== T; S.y = T; S.v = 0; return ch; }
      if (S.y === T && S.v === 0) return false;
      S.v += ((T - S.y) * 60 - S.v * 3.5) * dt; S.y += S.v * dt;
      if (Math.abs(T - S.y) < 0.01 && Math.abs(S.v) < 0.03) { S.y = T; S.v = 0; }
      return true;
    },
    svg(S) {
      const Y = cm => 34 + cm * 4.5, y = S.y == null ? hkTarget(S) : S.y, yp = Y(y), cx = 180;
      let s = bench(366) + stand(60, 16, 366) + `<rect x="56" y="22" width="${cx - 50}" height="8" rx="3" fill="url(#pl-dark)"/>`;
      s += `<rect x="280" y="26" width="32" height="286" rx="2" fill="url(#pl-woodv)" stroke="#a77c3a" filter="url(#pl-sh)"/>`;
      for (let k = 0; k <= 60; k++) s += `<line x1="280" y1="${Y(k)}" x2="${280 + (k % 10 ? (k % 5 ? 6 : 10) : 14)}" y2="${Y(k)}" stroke="#16181f" stroke-width=".9"/>` + (k % 10 ? '' : `<text x="309" y="${Y(k) + 4}" text-anchor="end" style="font-size:10px">${k}</text>`);
      let z = `M${cx} 30V38`; const top = 38, bot = yp - 10, N = 16; for (let k = 1; k < N; k++) z += `L${cx + (k % 2 ? 12 : -12)} ${top + (bot - top) * k / N}`; z += `L${cx} ${bot}V${yp}`;
      s += `<path d="${z}" fill="none" stroke="#5a6172" stroke-width="2.6" stroke-linejoin="round"/><line x1="${cx}" y1="${yp}" x2="282" y2="${yp}" stroke="#c92a2a" stroke-width="2"/><path d="M282 ${yp}l-8 -3v6z" fill="#c92a2a"/>`;
      s += `<line x1="${cx}" y1="${yp}" x2="${cx}" y2="${yp + 12}" stroke="#2f3440" stroke-width="2"/>`;
      for (let k = 0; k < S.n; k++) s += `<rect x="${cx - 22}" y="${yp + 12 + k * 7}" width="44" height="6.5" rx="2" fill="url(#pl-dark)" filter="url(#pl-sh)"/>`;
      if (S.n) s += `<text x="${cx - 28}" y="${yp + 22}" text-anchor="end" class="pl-dim">${S.n} × 100 g</text>`;
      const ey = yp - EYE[S.eye] * 90;
      s += `<line x1="380" y1="${ey}" x2="282" y2="${yp}" stroke="#3653d4" stroke-dasharray="4 3"/><path d="M372 ${ey}q12 -10 24 0q-12 10 -24 0z" fill="#fff" stroke="#16181f"/><circle cx="384" cy="${ey}" r="3.5" fill="#16181f"/>`;
      // Magnifier: 50 px per cm (5 px per mm) around the pointer.
      const MX = 412, MY = 100, Z = 50;
      s += `<rect x="${MX}" y="${MY - 80}" width="136" height="160" rx="12" fill="#fff" stroke="#2f3440" stroke-width="3" filter="url(#pl-sh)"/><clipPath id="pl-hm"><rect x="${MX + 2}" y="${MY - 78}" width="132" height="156" rx="11"/></clipPath><g clip-path="url(#pl-hm)"><rect x="${MX + 60}" y="${MY - 80}" width="76" height="160" fill="url(#pl-woodv)"/>`;
      for (let mm = Math.floor(y * 10) - 18; mm <= Math.floor(y * 10) + 18; mm++) { const ty = MY + (mm / 10 - y) * Z; s += `<line x1="${MX + 60}" y1="${ty}" x2="${MX + 60 + (mm % 10 ? (mm % 5 ? 10 : 16) : 26)}" y2="${ty}" stroke="#16181f" stroke-width="${mm % 10 ? 1 : 1.6}"/>` + (mm % 10 ? '' : `<text x="${MX + 132}" y="${ty + 5}" text-anchor="end" style="font-size:14px">${mm / 10}</text>`); }
      s += `<line x1="${MX}" y1="${MY}" x2="${MX + 60}" y2="${MY}" stroke="#c92a2a" stroke-width="3"/><path d="M${MX + 60} ${MY}l-10 -4v8z" fill="#c92a2a"/></g><text x="${MX + 68}" y="${MY + 96}" text-anchor="middle" class="pl-dim">magnified (cm, mm marks)</text>`;
      return s;
    },
    readout: S => `Load F = ${S.n} × 0.100 kg × 10 N/kg = <b>${f(S.n, 1)} N</b>. ${S.eye === 'level' ? '' : '<span class="bad">Eye not level: the reading will have a parallax error.</span>'}`,
    ask: S => ({ label: 'Pointer reading / cm', v: hkRead(S), tol: 0.06, show: f(hkRead(S), 1) + ' cm', hint: 'Use the magnified view: each small mark is 1 mm (0.1 cm). Read to the nearest mark.' }),
    read(S) {
      if (S.y == null || Math.abs(S.y - hkTarget(S)) > 0.05 || Math.abs(S.v) > 0.05) return 'Wait for the spring to stop bouncing before you read it.';
      const Lr = r2(hkRead(S) + EYE[S.eye]), x = Math.round((Lr - hkRead(S, 0)) * 10) / 10;
      return { row: { F: S.n, Lr, x }, note: S.eye === 'level' ? 'Recorded.' : `Recorded, but your eye was ${S.eye} the pointer, so this reading is ${f(Math.abs(EYE[S.eye]), 1)} cm out (parallax error). Retake it at eye level.` };
    },
    key: w => w.F,
    target: hkTarget,
    auto: S => Array.from({ length: 9 }, (_, n) => ({ F: n, Lr: hkRead(S, n), x: Math.round((hkRead(S, n) - hkRead(S, 0)) * 10) / 10 })),
    cells: w => [f(w.F, 1), f(w.Lr, 1), f(w.x, 1)],
    graph: { xl: 'extension x / cm', yl: 'load F / N', x: w => w.x, y: w => w.F, fit: true, out: w => w.F > 6 },
    result: (S, F) => F ? `<ol class="steps"><li>Gradient = ΔF ÷ Δx = ${pl.sf(F.m)} N/cm = ${pl.sf(F.m * 100)} N/m</li><li>Spring constant <b>k = ${pl.sf(F.m * 100)} N/m</b> (F = kx)</li><li>${S.rows.some(w => w.F > 6) ? 'Points above 6 N (red rings) curve away from the line: the limit of proportionality has been passed, so they are left out of the best-fit line.' : 'A straight line through the origin: F ∝ x, which is Hooke\'s law. Add more masses to find the limit of proportionality.'}</li></ol>` : '',
    chal(lv = 2) {
      if (lv === 1) { const k = TT.pick([10, 20, 25, 50]), F = TT.pick([1, 2, 5]), a = F / k; return { q: `A spring has spring constant k = ${k} N/m. A load of ${F} N is hung on it. What is the extension in m?`, a, unit: 'm', work: `x = F ÷ k = ${F} ÷ ${k} = ${pl.sf(a)} m`, hint: 'F = kx, so x = F ÷ k.' }; }
      if (lv === 3) return hard(
        () => { const L0 = TT.pick([10.0, 12.0, 15.0]), F = TT.pick([2, 4]), x = TT.pick([3.0, 4.0, 5.0]), F2 = TT.pick([3, 5, 6]), a = L0 + x * F2 / F; return { q: `A spring is ${f(L0, 1)} cm long with no load. With a ${F} N load it is ${f(L0 + x, 1)} cm long. Assuming it obeys Hooke's law, how long is it with a ${F2} N load?`, a, unit: 'cm', work: `Extension = ${f(L0 + x, 1)} − ${f(L0, 1)} = ${f(x, 1)} cm for ${F} N; for ${F2} N it is ${f(x, 1)} × ${F2} ÷ ${F} = ${pl.sf(x * F2 / F)} cm; length = ${f(L0, 1)} + ${pl.sf(x * F2 / F)} = ${pl.sf(a)} cm`, hint: 'Hooke\'s law is about the EXTENSION, not the length: subtract the natural length first, then add it back.' }; },
        () => { const m = TT.pick([200, 300, 400, 500]), k = TT.pick([20, 25, 40, 50]), F = m / 100, a = F / k * 100; return { q: `A ${m} g mass hangs from a spring with k = ${k} N/m. Taking g = 10 N/kg, find the extension in cm.`, a, unit: 'cm', work: `W = ${m / 1000} kg × 10 N/kg = ${F} N; x = ${F} ÷ ${k} = ${pl.sf(F / k)} m = ${pl.sf(a)} cm`, hint: 'Change grams to kg, find the weight, then x = F ÷ k (in m).' }; },
        () => { const k = TT.pick([20, 40, 50]), F = TT.pick([2, 4, 6]), ser = TT.rint(0, 1) === 1, a = (ser ? 2 * F / k : F / (2 * k)) * 100; return { q: `Two identical springs, each with k = ${k} N/m, are ${ser ? `hung one below the other (in series) with a load of ${F} N at the bottom` : `hung side by side (in parallel) and share a load of ${F} N equally`}. Find the total extension in cm.`, a, unit: 'cm', work: ser ? `Each spring carries the full ${F} N, so each stretches ${F} ÷ ${k} = ${pl.sf(F / k)} m; total = 2 × ${pl.sf(F / k)} = ${pl.sf(a / 100)} m = ${pl.sf(a)} cm` : `Each spring carries ${F / 2} N, so each (and the pair) stretches ${F / 2} ÷ ${k} = ${pl.sf(a / 100)} m = ${pl.sf(a)} cm`, hint: 'Work out the force on ONE spring first.' }; });

      if (TT.rint(0, 1)) { const F = TT.pick([2, 3, 4, 5]), x = TT.pick([4, 5, 6, 8, 10]), a = F / (x / 100); return { q: `A load of ${f(F, 1)} N stretches a spring by ${f(x, 1)} cm. Assuming the limit of proportionality is not exceeded, find the spring constant k in N/m.`, a, unit: 'N/m', work: `k = F ÷ x = ${f(F, 1)} ÷ ${f(x / 100, 2)} = ${pl.sf(a)} N/m`, hint: 'Change cm into m first: k = F ÷ x.' }; }
      const k = TT.pick([20, 25, 40, 50]), F = TT.pick([2, 3, 4]), a = F / k * 100;
      return { q: `A spring has k = ${k} N/m. It obeys Hooke's law. What is its extension, in cm, with a load of ${f(F, 1)} N?`, a, unit: 'cm', work: `x = F ÷ k = ${F} ÷ ${k} = ${pl.sf(F / k)} m = ${pl.sf(a)} cm`, hint: 'x = F ÷ k gives metres; × 100 for cm.' };
    }
  };

  // 4. Density by displacement
  // Where the stone is in the drawing (y grows downwards, the inside bottom of the cylinder is y = 340): it ends resting on the bottom.
  const dnY = v => 340 - v * 2.6;
  const dnStone = S => { const sz = 7 + Math.cbrt(S.vols[S.i]) * 4.2, top = 20 + S.sy * (338 - 2 * sz - 20); return { sz, top, bottom: top + 2 * sz }; };
  // The water rises as the stone goes under: not at all until it touches, fully once it is covered.
  const dnLevel = S => { const b = dnStone(S); return S.V1 + S.vols[S.i] * clamp((b.bottom - dnY(S.V1)) / (2 * b.sz), 0, 1); };
  pl.dnStone = dnStone; pl.dnLevel = dnLevel;
  L.dens = {
    group: 'Measurement', name: 'Density by displacement', alt: 'Stone on a thread lowered into a measuring cylinder of water, with a magnified view of the meniscus',
    aim: 'To find the density of an irregular solid (a rock) by measuring its mass and its volume by displacement of water.',
    method: ['Measure the mass m of the stone on an electronic balance.', 'Half-fill a measuring cylinder with water and read the volume V₁ at the bottom of the meniscus.', 'Tie the stone to a thread and lower it gently until it is completely under water. Read V₂.', 'Volume of stone V = V₂ − V₁. Density ρ = m ÷ V.', 'Repeat with other pieces of the same rock: a graph of m against V has gradient = density.'],
    prec: ['Eye level with the bottom of the meniscus.', 'Lower the stone gently on a thread so no water splashes out.', 'Make sure the stone is fully under water and no air bubbles cling to it.', 'Place the cylinder on a flat, level bench.'],
    err: ['Reading the cylinder: each division is 1 cm³, so read to ±0.5 cm³ — large compared with a small stone.', 'Water splashed out or air bubbles trapped.', 'Water left on the stone if the mass is measured after the volume.'],
    see: 'See the Density tool for floating, sinking and ρ = m ÷ V.',
    cols: ['Stone', 'm / g', 'V₁ / cm³', 'V₂ / cm³', 'V / cm³', 'ρ / g cm⁻³'],
    init(r) { const V1 = 40 + 2 * Math.floor(r() * 6), vols = [0, 1, 2, 3].map(i => Math.round((6 + 5 * i + r() * 3) * 2) / 2); return { r, V1, vols, ms: vols.map(v => Math.round((2.7 * v + pl.noise(r, 0.15)) * 10) / 10), i: 0, inn: false, sy: 0 }; },
    ctl: () => `<div class="seg" role="group" aria-label="Piece of rock">${'ABCD'.split('').map((k, i) => `<button data-i="${i}">Stone ${k}</button>`).join('')}</div><div class="row"><button id="pl-in"></button></div>`,
    bind(S, c) {
      c.on('[data-i]', b => { S.i = +b.dataset.i; S.inn = false; S.sy = 0; c.draw(); });
      c.$('pl-in').onclick = () => { S.inn = !S.inn; if (S.still) S.sy = S.inn ? 1 : 0; c.draw(); };
    },
    sync: (S, c) => { c.el.querySelectorAll('[data-i]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === S.i)); c.$('pl-in').textContent = S.inn ? 'Lift the stone out' : 'Lower the stone in'; },
    tick(S, dt) { const T = S.inn ? 1 : 0; if (S.sy === T) return false; S.sy = S.sy < T ? Math.min(T, S.sy + dt * 0.8) : Math.max(T, S.sy - dt * 0.8); return true; },
    svg(S) {
      const lvl = dnLevel(S), Y = dnY, x0 = 160, x1 = 240, { sz, top: sy } = dnStone(S);
      let s = bench(350) + `<g filter="url(#pl-sh)"><rect x="${x0 - 22}" y="340" width="${x1 - x0 + 44}" height="10" rx="3" fill="url(#pl-glass)" stroke="#9fb8d6"/></g>`;
      s += `<path d="M${x0} ${Y(lvl) - 4}Q${x0 + 6} ${Y(lvl)} ${x0 + 14} ${Y(lvl)}H${x1 - 14}Q${x1 - 6} ${Y(lvl)} ${x1} ${Y(lvl) - 4}V340H${x0}Z" fill="url(#pl-water)"/>`;
      const st = [[-1, -.7], [-.2, -1], [.8, -.8], [1, .1], [.6, .9], [-.4, 1], [-1, .4]].map(([a, b]) => `${200 + a * sz * 1.25},${sy + sz + b * sz}`).join(' ');
      s += `<line x1="200" y1="0" x2="200" y2="${sy + 2}" stroke="#7b6a55" stroke-width="1.3"/><polygon points="${st}" fill="url(#pl-stone)" stroke="#3d3934" stroke-linejoin="round"/>`;
      s += `<rect x="${x0}" y="70" width="${x1 - x0}" height="270" fill="url(#pl-glass)" stroke="#8aa6c8" stroke-width="1.5"/><path d="M${x0 - 6} 70H${x1 + 4}" stroke="#8aa6c8" stroke-width="3" stroke-linecap="round"/>`;
      for (let v = 0; v <= 100; v += 2) s += `<line x1="${x0}" y1="${Y(v)}" x2="${x0 + (v % 10 ? 8 : 16)}" y2="${Y(v)}" stroke="#16181f" stroke-width=".8"/>` + (v % 10 || !v ? '' : `<text x="${x0 - 4}" y="${Y(v) + 4}" text-anchor="end" style="font-size:10px">${v}</text>`);
      s += `<text x="${x0}" y="62" class="pl-dim">cm³</text>`;
      // Magnifier: 14 px per cm³ around the water level.
      const MY = 190, Z = 14;
      s += `<clipPath id="pl-mg"><circle cx="440" cy="${MY}" r="96"/></clipPath><circle cx="440" cy="${MY}" r="100" fill="#fff" stroke="#2f3440" stroke-width="6" filter="url(#pl-sh)"/><g clip-path="url(#pl-mg)"><rect x="330" y="${MY - 100}" width="230" height="200" fill="url(#pl-glass)"/>
        <path d="M348 ${MY - 13}Q356 ${MY} 392 ${MY}H560V${MY + 110}H348Z" fill="url(#pl-water)"/><line x1="348" y1="${MY - 110}" x2="348" y2="${MY + 110}" stroke="#8aa6c8" stroke-width="3"/>`;
      for (let v = Math.floor(lvl) - 8; v <= Math.floor(lvl) + 8; v++) { const y = MY - (v - lvl) * Z; s += `<line x1="348" y1="${y}" x2="${348 + (v % 5 ? 22 : 36)}" y2="${y}" stroke="#16181f" stroke-width="1.4"/>` + (v % 2 ? '' : `<text x="${v % 5 ? 376 : 390}" y="${y + 5}" style="font-size:13px">${v}</text>`); }
      s += `<line x1="330" y1="${MY}" x2="560" y2="${MY}" stroke="#c92a2a" stroke-dasharray="5 4"/></g><text x="440" y="${MY + 120}" text-anchor="middle" class="pl-dim">magnified: read the bottom of the meniscus</text>`;
      s += `<g filter="url(#pl-sh)"><rect x="18" y="300" width="110" height="46" rx="8" fill="url(#pl-steel)" stroke="#7d8696"/></g>${lcd(28, 308, 90, f(S.ms[S.i], 1) + ' g', 16)}<text x="73" y="292" text-anchor="middle" class="pl-dim">mass of stone ${'ABCD'[S.i]}</text>`;
      return s;
    },
    readout: S => `Mass of stone ${'ABCD'[S.i]}: m = ${f(S.ms[S.i], 1)} g (electronic balance). ${S.sy >= 1 ? 'The stone is fully under water: read V₂.' : S.sy > 0 ? 'Moving…' : 'Stone out of the water: read V₁.'}`,
    ask: S => { const v = S.sy >= 1 ? S.V1 + S.vols[S.i] : S.V1; return { label: 'Water level / cm³', v, tol: 0.26, show: f(v, 1) + ' cm³', hint: 'Eye level with the bottom of the curved surface. Each mark is 1 cm³; read to the nearest 0.5 cm³.' }; },
    read(S) { if (S.sy < 1) return 'Lower the stone fully into the water first, then record V₁ and V₂.'; return { row: { i: S.i, m: S.ms[S.i], V1: S.V1, V2: S.V1 + S.vols[S.i] } }; },
    key: w => w.i,
    auto: S => S.vols.map((v, i) => ({ i, m: S.ms[i], V1: S.V1, V2: S.V1 + v })),
    cells: w => ['ABCD'[w.i], f(w.m, 1), f(w.V1, 1), f(w.V2, 1), f(w.V2 - w.V1, 1), f(pl.densityFromDisplacement(w.m, w.V1, w.V2), 2)],
    graph: { xl: 'V / cm³', yl: 'm / g', x: w => w.V2 - w.V1, y: w => w.m, fit: true },
    result: (S, F) => F ? `<ol class="steps"><li>Gradient = Δm ÷ ΔV = <b>${pl.sf(F.m)} g/cm³</b> = ${pl.sf(F.m * 1000)} kg/m³</li><li>The line passes through the origin: every piece of the same rock has the same density.</li></ol>` : '',
    chal(lv = 2) {
      if (lv === 1) { const rho = TT.pick([2, 3, 5, 8]), V = TT.pick([5, 10, 20]), m = rho * V; return { q: `A block has a mass of ${m} g and a volume of ${V} cm³. What is its density in g/cm³?`, a: rho, unit: 'g/cm³', work: `ρ = m ÷ V = ${m} ÷ ${V} = ${rho} g/cm³`, hint: 'Density = mass ÷ volume.' }; }
      if (lv === 3) return hard(
        () => { const rho = TT.pick([2.7, 7.9, 8.9, 11.3]), V1 = TT.pick([40, 50]), V = TT.pick([6, 8, 12, 15]), a = rho * V; return { q: `A piece of metal of density ${rho} g/cm³ is lowered into a measuring cylinder. The water level rises from ${V1}.0 cm³ to ${V1 + V}.0 cm³. What is the mass of the metal in g?`, a, unit: 'g', work: `V = ${V1 + V} − ${V1} = ${V} cm³; m = ρV = ${rho} × ${V} = ${pl.sf(a)} g`, hint: 'The rise in level is the volume; then mass = density × volume.' }; },
        () => { const [l, w, h] = [0, 0, 0].map(() => TT.pick([2.0, 2.5, 4.0, 5.0])), rho = TT.pick([0.6, 2.7, 7.9]), V = l * w * h, m = +(rho * V).toFixed(1), a = m / V * 1000; return { q: `A rectangular block measures ${f(l, 1)} cm × ${f(w, 1)} cm × ${f(h, 1)} cm and has a mass of ${f(m, 1)} g. Find its density in kg/m³.`, a, unit: 'kg/m³', work: `V = ${f(l, 1)} × ${f(w, 1)} × ${f(h, 1)} = ${pl.sf(V)} cm³; ρ = ${f(m, 1)} ÷ ${pl.sf(V)} = ${pl.sf(m / V)} g/cm³ = ${pl.sf(a)} kg/m³ (× 1000)`, hint: 'Find the volume, then the density in g/cm³; 1 g/cm³ = 1000 kg/m³.' }; },
        () => { const m = TT.pick([45, 60, 81, 108]), rho = TT.pick([2.5, 2.7, 3.0]), x = +(m / rho).toFixed(1), a = m / x; return { q: `A stone of mass ${m} g is lowered into a full displacement can and ${f(x, 1)} g of water overflows. The density of water is 1.00 g/cm³. Find the density of the stone in g/cm³.`, a, unit: 'g/cm³', work: `Volume of water = ${f(x, 1)} ÷ 1.00 = ${f(x, 1)} cm³ = volume of the stone; ρ = ${m} ÷ ${f(x, 1)} = ${pl.sf(a)} g/cm³`, hint: 'The overflowing water has the same volume as the stone; use the density of water to turn its mass into a volume.' }; });
      const V1 = TT.pick([40, 45, 50, 55]), V = TT.pick([8, 10, 12, 15, 20]), rho = TT.pick([2.5, 2.7, 3.0, 7.9, 8.5]), m = +(rho * V).toFixed(1); return { q: `A stone of mass ${f(m, 1)} g is lowered into a measuring cylinder. The water level rises from ${V1}.0 cm³ to ${V1 + V}.0 cm³. Find the density of the stone in g/cm³.`, a: m / V, unit: 'g/cm³', work: `V = ${V1 + V} − ${V1} = ${V} cm³; ρ = ${f(m, 1)} ÷ ${V} = ${pl.sf(m / V)} g/cm³`, hint: 'Volume = rise in water level; density = mass ÷ volume.' }; }
  };

  // 5. Principle of moments with a metre rule
  const MK = 50, PXm = 280, PYm = 170, SCm = 4.6;
  const mmBal = S => Math.abs(MK * (S.pos - 50) - S.M * S.d2) <= MK * 0.25;
  const mmTarget = S => mmBal(S) ? 0 : clamp((MK * (S.pos - 50) - S.M * S.d2) / (MK * 3), -1, 1) * 6;
  L.mom = {
    group: 'Mechanics', name: 'Moments: find a mass', alt: 'Metre rule balanced on a knife edge with an unknown mass on the left and a 50 g mass on the right',
    aim: 'To verify the principle of moments and use it to find an unknown mass M.',
    method: ['Balance the metre rule alone on the knife edge: it balances at its centre of gravity (the 50.0 cm mark).', 'Hang the unknown mass M at a distance d₂ from the pivot.', 'Move the 50 g mass along the other side until the rule balances horizontally. Read its distance d₁ from the pivot.', 'Repeat for several values of d₂. Plot d₁ against d₂.', 'Principle of moments: 50 × d₁ = M × d₂, so M = 50 × gradient.'],
    prec: ['Check the rule is horizontal (balanced) before reading.', 'Hang masses with thin loops of thread so their distances can be read accurately.', 'Pivot exactly at the centre of gravity of the rule so its own weight has no moment.'],
    err: ['Friction at the pivot: the rule can look balanced over a small range of positions.', 'Reading the thread positions on the rule: ±0.1 cm.', 'Centre of gravity of the rule not exactly at 50.0 cm.'],
    see: 'See the Moments tool for the principle of moments with many weights.',
    cols: ['d₂ / cm', 'd₁ / cm', 'M = 50 × d₁ ÷ d₂ / g'],
    init: r => ({ r, M: [60, 70, 75, 80][Math.floor(r() * 4)], d2: 20, pos: 85, a: 0, va: 0 }),
    ctl: () => `<div class="stepper"><span>M hung at d₂</span><button data-s="-1" aria-label="Closer to pivot">−</button><b id="pl-dv"></b><button data-s="1" aria-label="Further from pivot">+</button></div>
      <div class="row" role="group" aria-label="Move the 50 g mass"><button data-d="-10">◀ 1 cm</button><button data-d="-1">◀ 0.1</button><button data-d="1">0.1 ▶</button><button data-d="10">1 cm ▶</button></div>`,
    bind(S, c) {
      c.on('[data-s]', b => { S.d2 = clamp(S.d2 + 5 * b.dataset.s, 10, 30); c.draw(); });
      c.on('[data-d]', b => { S.pos = clamp(Math.round(S.pos * 10 + +b.dataset.d) / 10, 51, 99); c.draw(); });
    },
    sync: (S, c) => { c.$('pl-dv').textContent = f(S.d2, 1) + ' cm'; },
    tick(S, dt) {
      const T = mmTarget(S); if (S.still) { const ch = S.a !== T; S.a = T; return ch; }
      if (S.a === T && S.va === 0) return false;
      S.va += ((T - S.a) * 30 - S.va * 6) * dt; S.a += S.va * dt;
      if (Math.abs(T - S.a) < 0.01 && Math.abs(S.va) < 0.02) { S.a = T; S.va = 0; }
      return true;
    },
    drag(S, p, ph) {
      const a = S.a * D, hx = PXm + (S.pos - 50) * SCm * Math.cos(a);
      if (ph === 'down') return Math.abs(p.x - hx) < 34 && p.y > PYm - 20;
      if (ph === 'move') S.pos = clamp(Math.round((50 + (p.x - PXm) / SCm / Math.cos(a)) * 10) / 10, 51, 99);
    },
    svg(S) {
      const a = S.a * D, at = c => [PXm + (c - 50) * SCm * Math.cos(a), PYm + (c - 50) * SCm * Math.sin(a) + 8];
      let s = bench(330) + `<path d="M${PXm} ${PYm + 8}L${PXm - 26} 330H${PXm + 26}Z" fill="url(#pl-dark)" filter="url(#pl-sh)"/>`;
      s += `<g transform="rotate(${S.a} ${PXm} ${PYm})" filter="url(#pl-sh)"><rect x="${PXm - 230}" y="${PYm - 8}" width="460" height="16" rx="2" fill="url(#pl-wood)" stroke="#a77c3a"/>`;
      for (let k = 0; k <= 100; k++) s += `<line x1="${PXm + (k - 50) * SCm}" y1="${PYm - 8}" x2="${PXm + (k - 50) * SCm}" y2="${PYm - 8 + (k % 10 ? (k % 5 ? 3 : 5) : 7)}" stroke="#16181f" stroke-width=".7"/>` + (k % 10 ? '' : `<text x="${PXm + (k - 50) * SCm}" y="${PYm + 6}" text-anchor="middle" style="font-size:8px">${k}</text>`);
      s += '</g>';
      const [ux, uy] = at(50 - S.d2), [kx, ky] = at(S.pos);
      s += `<line x1="${ux}" y1="${uy}" x2="${ux}" y2="${uy + 60}" stroke="#16181f"/><rect x="${ux - 19}" y="${uy + 60}" width="38" height="40" rx="6" fill="url(#pl-stone)" filter="url(#pl-sh)"/><text x="${ux}" y="${uy + 85}" text-anchor="middle" style="fill:#fff">M ?</text>`;
      s += `<line x1="${kx}" y1="${ky}" x2="${kx}" y2="${ky + 60}" stroke="#16181f"/><g filter="url(#pl-sh)" style="cursor:grab"><rect x="${kx - 17}" y="${ky + 60}" width="34" height="30" rx="4" fill="url(#pl-dark)"/></g><text x="${kx}" y="${ky + 80}" text-anchor="middle" style="fill:#fff;font-size:11px">50 g</text>`;
      s += arrowH(PXm - S.d2 * SCm, PXm, 40, `d₂ = ${f(S.d2, 1)} cm`) + arrowH(PXm, PXm + (S.pos - 50) * SCm, 40, `d₁ = ${f(S.pos - 50, 1)} cm`);
      return s + `<text x="280" y="356" text-anchor="middle" style="fill:${mmBal(S) ? '#0b7a4b' : '#c92a2a'}">${mmBal(S) ? 'balanced — rule horizontal' : S.a > 0 ? 'right side down: move the 50 g mass inwards' : 'left side down: move the 50 g mass outwards'}</text>`;
    },
    readout: S => `The 50 g mass is at the ${f(S.pos, 1)} cm mark, so d₁ = ${f(S.pos, 1)} − 50.0 = ${f(S.pos - 50, 1)} cm. Drag it (or use the buttons) until the rule balances. Clockwise moment = 0.50 N × ${f(S.pos - 50, 1)} cm = ${f(0.5 * (S.pos - 50), 1)} N cm.`,
    read(S) { if (!mmBal(S)) return 'The rule is not balanced yet: move the 50 g mass until the rule is horizontal.'; return { row: { d2: S.d2, d1: Math.round((S.pos - 50) * 10) / 10 } }; },
    key: w => w.d2,
    auto: S => [10, 15, 20, 25, 30].map(d2 => ({ d2, d1: Math.round((S.M * d2 / MK + pl.noise(S.r, 0.12)) * 10) / 10 })),
    cells: w => [f(w.d2, 1), f(w.d1, 1), pl.sf(pl.unknownMass(MK, w.d1, w.d2))],
    graph: { xl: 'd₂ / cm', yl: 'd₁ / cm', x: w => w.d2, y: w => w.d1, fit: true },
    result: (S, F) => F ? `<ol class="steps"><li>Moments balance: 50 g × d₁ = M × d₂, so d₁ = (M ÷ 50) × d₂</li><li>Gradient = ${pl.sf(F.m)}, so <b>M = 50 × ${pl.sf(F.m)} = ${pl.sf(50 * F.m)} g</b></li></ol>` : '',
    chal(lv = 2) {
      if (lv === 1) { const F = TT.pick([2, 3, 4, 5]), d = TT.pick([0.20, 0.25, 0.40, 0.50]), a = F * d; return { q: `A force of ${F} N acts at right angles to a rule, ${f(d, 2)} m from the pivot. What is its moment in N m?`, a, unit: 'N m', work: `Moment = F × d = ${F} × ${f(d, 2)} = ${pl.sf(a)} N m`, hint: 'Moment = force × perpendicular distance from the pivot.' }; }
      if (lv === 3) return hard(
        () => { const p = TT.pick([30, 35, 40, 45]), x = TT.pick([5, 10, 15, 20]), m = TT.pick([20, 50, 100]), a = m * (p - x) / (50 - p); return { q: `A uniform metre rule is pivoted at the ${p}.0 cm mark. It balances when a ${m} g mass hangs at the ${x}.0 cm mark. Find the mass of the metre rule in g.`, a, unit: 'g', work: `The rule's weight acts at its centre (50.0 cm), ${50 - p} cm from the pivot: M × ${50 - p} = ${m} × ${p - x}, so M = ${pl.sf(a)} g`, hint: 'The rule\'s own weight acts at the 50 cm mark and balances the hanging mass.' }; },
        () => { const m1 = TT.pick([20, 50]), x1 = TT.pick([10, 20]), m2 = TT.pick([30, 40]), x2 = TT.pick([30, 40]), m3 = 100, d = (m1 * (50 - x1) + m2 * (50 - x2)) / m3, a = 50 + d; return { q: `A metre rule is pivoted at its centre (50.0 cm mark). A ${m1} g mass hangs at the ${x1}.0 cm mark and a ${m2} g mass at the ${x2}.0 cm mark. At which cm mark must a ${m3} g mass hang to balance it?`, a, abs: 0.2, unit: 'cm mark', work: `Anticlockwise: ${m1} × ${50 - x1} + ${m2} × ${50 - x2} = ${m1 * (50 - x1) + m2 * (50 - x2)}; ${m3} × d = ${m1 * (50 - x1) + m2 * (50 - x2)} gives d = ${pl.sf(d)} cm, so the ${pl.sf(a)} cm mark`, hint: 'Add the moments on the left, divide by the right mass for its distance, then add 50 for the cm mark.' }; },
        () => { const Mr = TT.pick([100, 120, 150]), m1 = TT.pick([50, 100]), x1 = TT.pick([20, 30]), m2 = TT.pick([100, 150, 200]), d2 = m1 * (50 - x1) / m2, a = (Mr + m1 + m2) / 100; return { q: `A uniform ${Mr} g metre rule is pivoted at its centre. A ${m1} g mass at the ${x1}.0 cm mark balances a ${m2} g mass at the ${f(50 + d2, 1)} cm mark. Taking g = 10 N/kg, what is the upward force of the pivot on the rule, in N?`, a, unit: 'N', work: `In equilibrium the upward force equals the total downward weight: (${Mr} + ${m1} + ${m2}) g = ${Mr + m1 + m2} g = ${(Mr + m1 + m2) / 1000} kg × 10 = ${pl.sf(a)} N`, hint: 'For equilibrium the forces balance as well as the moments: include the rule\'s own weight.' }; });
      const d2 = TT.pick([10, 15, 20, 25]), M = TT.pick([40, 60, 75, 80, 120]), m = TT.pick([50, 100]), d1 = M * d2 / m; if (d1 > 45) return L.mom.chal(); return { q: `A metre rule balances at its centre. A mass M hangs ${d2}.0 cm from the pivot and balances a ${m} g mass hung ${f(d1, 1)} cm from the pivot on the other side. Find M in g.`, a: M, unit: 'g', work: `M × ${d2} = ${m} × ${f(d1, 1)}, so M = ${pl.sf(M)} g`, hint: 'Anticlockwise moment = clockwise moment: mass × distance on each side.' }; }
  };

  // 6. Specific heat capacity
  const SH = { V: 12.0, I: 4.0, m: 1.0, c: 900 };
  const shTh = S => pl.heat(S.t, SH.V * SH.I, SH.m, SH.c, S.lag ? 0.25 : 1.5, S.ta) + pl.at(S.seed + (S.lag ? 0 : 1), Math.round(S.t), 0.12);
  const shRead = S => Math.round(shTh(S) * 2) / 2;
  L.shc = {
    group: 'Thermal', name: 'Specific heat capacity', alt: 'Aluminium block with an electric heater and a thermometer, a power supply with voltmeter and ammeter readings, and a stopwatch',
    aim: 'To find the specific heat capacity c of aluminium, using E = VIt and E = mcΔθ.',
    method: ['Measure the mass m of the aluminium block. Put the heater and thermometer in its holes (a drop of oil improves thermal contact).', 'Record the starting temperature, then switch on the heater and start the stopwatch.', 'Record the voltmeter and ammeter readings, and the temperature every minute for 10 minutes.', 'Plot θ against t. Energy supplied per second is P = VI, so VI = mc × gradient.', 'c = VI ÷ (m × gradient). Or: c = VIt ÷ (mΔθ) over the whole run.'],
    prec: ['Wrap the block in insulation (lagging) to reduce heat lost to the surroundings.', 'Put a little oil in the thermometer hole for good thermal contact.', 'Stir/wait so the thermometer reading is steady; read at eye level.'],
    err: ['Heat lost to the surroundings, so less energy heats the block: the value of c comes out too HIGH.', 'Thermometer reading: ±0.5 °C.', 'Some energy heats the heater and thermometer themselves.'],
    see: 'See the Heating tool for heating curves and latent heat.',
    cols: ['t / s', 'θ / °C', 'E = VIt / J'],
    init: r => ({ r, seed: Math.floor(r() * 1e6), ta: 24 + Math.floor(r() * 9) / 2, t: 0, run: false, lag: true }),
    ctl: () => `<div class="row"><button id="pl-run"></button><button id="pl-min">+1 minute</button><button id="pl-rst">Reset</button></div><div class="row"><button id="pl-lag">Insulation (lagging)</button></div>`,
    bind(S, c) {
      c.$('pl-run').onclick = () => { if (S.t >= 600) S.t = 0; S.run = !S.run; if (S.still && S.run) { S.t = Math.min(600, Math.floor(S.t / 60) * 60 + 60); S.run = false; } c.draw(); };
      c.$('pl-min').onclick = () => { S.run = false; S.t = Math.min(600, Math.floor(S.t / 60 + 1e-9) * 60 + 60); c.draw(); };
      c.$('pl-rst').onclick = () => { S.run = false; S.t = 0; c.draw(); };
      c.$('pl-lag').onclick = () => { S.lag = !S.lag; S.run = false; S.t = 0; S.rows = []; c.refresh(); c.msg(S.lag ? 'Block insulated. Table cleared for a new run.' : 'Insulation removed: more heat will be lost. Table cleared for a new run.'); };
    },
    sync: (S, c) => { c.$('pl-run').textContent = S.run ? '❚❚ Pause' : S.t >= 600 ? '▶ Run again' : '▶ Switch on & run'; c.$('pl-lag').setAttribute('aria-pressed', S.lag); },
    tick(S, dt) { if (!S.run) return false; S.t = Math.min(600, S.t + dt * 30); if (S.t >= 600) S.run = false; return true; },
    svg(S) {
      const th = shTh(S), on = S.run || (S.t > 0 && S.t < 600);
      let s = bench(330);
      if (S.lag) s += `<rect x="150" y="150" width="200" height="180" rx="16" fill="#f3e6c4" stroke="#cdb57d" stroke-dasharray="3 3" filter="url(#pl-sh)"/><text x="250" y="322" text-anchor="middle" class="pl-dim">insulation</text>`;
      s += `<rect x="170" y="170" width="160" height="140" rx="4" fill="url(#pl-steel)" stroke="#7d8696" filter="url(#pl-sh)"/><text x="250" y="300" text-anchor="middle" class="pl-dim">aluminium 1.00 kg</text>`;
      s += `<rect x="199" y="150" width="14" height="120" rx="3" fill="${on ? '#e8590c' : '#5a6172'}"/>${on ? '<rect x="193" y="150" width="26" height="120" rx="8" fill="#ff922b" opacity=".25"/>' : ''}<path d="M203 150V96H130M209 150V104H130" fill="none" stroke="#16181f" stroke-width="2"/>`;
      s += `<g filter="url(#pl-sh)"><rect x="18" y="60" width="112" height="96" rx="10" fill="url(#pl-dark)"/></g>${lcd(26, 68, 96, f(SH.V, 1) + ' V', 15)}${lcd(26, 108, 96, f(SH.I, 2) + ' A', 15)}<text x="74" y="172" text-anchor="middle" class="pl-dim">power supply</text>`;
      const Yt = v => 250 - v * 2;
      s += `<rect x="284" y="30" width="12" height="240" rx="6" fill="url(#pl-glass)" stroke="#8aa6c8"/><circle cx="290" cy="266" r="8" fill="#e03131"/><rect x="287" y="${Yt(th)}" width="6" height="${266 - Yt(th)}" fill="#e03131"/>`;
      for (let v = 0; v <= 100; v += 5) s += `<line x1="296" y1="${Yt(v)}" x2="${v % 10 ? 300 : 304}" y2="${Yt(v)}" stroke="#16181f" stroke-width=".8"/>`;
      // Magnified thermometer: 16 px per °C.
      const MX = 400, MY = 120, Z = 16;
      s += `<rect x="${MX - 30}" y="${MY - 84}" width="150" height="168" rx="12" fill="#fff" stroke="#2f3440" stroke-width="3" filter="url(#pl-sh)"/><clipPath id="pl-tc"><rect x="${MX - 28}" y="${MY - 82}" width="146" height="164" rx="11"/></clipPath><g clip-path="url(#pl-tc)">
        <rect x="${MX + 30}" y="${MY - 90}" width="30" height="180" fill="url(#pl-glass)" stroke="#8aa6c8"/><rect x="${MX + 38}" y="${MY}" width="14" height="100" fill="#e03131"/>`;
      for (let v = Math.floor(th) - 6; v <= Math.floor(th) + 6; v++) { const y = MY - (v - th) * Z; s += `<line x1="${MX + 60}" y1="${y}" x2="${MX + (v % 5 ? 72 : 80)}" y2="${y}" stroke="#16181f" stroke-width="1.3"/>` + (v % 2 ? '' : `<text x="${MX + 26}" y="${y + 5}" text-anchor="end" style="font-size:13px">${v}</text>`); }
      s += `</g><text x="${MX + 45}" y="${MY + 100}" text-anchor="middle" class="pl-dim">magnified (°C)</text>`;
      return s + watch(400, 250, mmss(S.t));
    },
    readout: S => `Heater power P = VI = ${f(SH.V, 1)} V × ${f(SH.I, 2)} A = ${f(SH.V * SH.I, 1)} W. Time t = ${Math.floor(S.t)} s, energy supplied E = VIt = ${Math.round(SH.V * SH.I * Math.floor(S.t))} J.${S.t >= 600 ? ' Heater off after 10 minutes.' : ''}`,
    ask: S => ({ label: 'Thermometer reading / °C', v: shRead(S), tol: 0.26, show: f(shRead(S), 1) + ' °C', hint: 'Read the top of the red column in the magnified view, to the nearest 0.5 °C.' }),
    read(S) { if (S.run) return 'Pause the clock (or use +1 minute) to take a reading at a whole minute.'; return { row: { t: Math.floor(S.t), th: shRead(S) } }; },
    key: w => w.t,
    auto: S => { const t0 = S.t, out = []; for (let t = 0; t <= 600; t += 60) { S.t = t; out.push({ t, th: shRead(S) }); } S.t = t0; return out; },
    cells: w => [String(w.t), f(w.th, 1), String(Math.round(SH.V * SH.I * w.t))],
    graph: { xl: 't / s', yl: 'θ / °C', x: w => w.t, y: w => w.th, fit: true, zeroY: false },
    result(S, F) {
      if (!F) return '';
      const a = S.rows[0], b = S.rows[S.rows.length - 1], E = SH.V * SH.I * (b.t - a.t), c = pl.shc(E, SH.m, b.th - a.th);
      return `<ol class="steps"><li>Gradient = Δθ ÷ Δt = ${pl.sf(F.m)} °C/s</li><li>VI = mc × gradient, so c = ${f(SH.V * SH.I, 1)} ÷ (${f(SH.m, 2)} × ${pl.sf(F.m)}) = <b>${pl.sf(SH.V * SH.I / (SH.m * F.m))} J/(kg °C)</b></li>
        ${b.th > a.th ? `<li>Check with E = mcΔθ: E = VIt = ${f(SH.V * SH.I, 1)} × ${b.t - a.t} = ${E} J, Δθ = ${f(b.th - a.th, 1)} °C, c = ${E} ÷ (${f(SH.m, 2)} × ${f(b.th - a.th, 1)}) = ${pl.sf(c)} J/(kg °C)</li>` : ''}
        <li>Accepted value for aluminium: 900 J/(kg °C). Heat lost to the surroundings makes the measured c too high${S.lag ? '' : ' — even more so without insulation'}.</li></ol>`;
    },
    chal(lv = 2) {
      if (lv === 1) { const c = TT.pick([400, 450, 900]), m = TT.pick([0.5, 1.0, 2.0]), dT = TT.pick([5, 10, 20]), E = m * c * dT; return { q: `${E} J of energy raises the temperature of a ${f(m, 1)} kg block by ${dT} °C. Find its specific heat capacity in J/(kg °C).`, a: c, unit: 'J/(kg °C)', work: `c = E ÷ (mΔθ) = ${E} ÷ (${m} × ${dT}) = ${c} J/(kg °C)`, hint: 'c = E ÷ (m Δθ).' }; }
      if (lv === 3) return hard(
        () => { const P = TT.pick([24, 36, 48, 50]), t = TT.pick([300, 600]), m = TT.pick([0.5, 1.0]), c = TT.pick([390, 450, 900]), dT = P * t / (m * c), a = 25 + dT; return { q: `A ${P} W heater is switched on for ${t} s inside a ${f(m, 1)} kg metal block (c = ${c} J/(kg °C)) that starts at 25.0 °C. Assuming no heat is lost, what is the final temperature in °C?`, a, unit: '°C', work: `E = Pt = ${P} × ${t} = ${P * t} J; Δθ = E ÷ (mc) = ${P * t} ÷ (${m} × ${c}) = ${pl.sf(dT)} °C; final = 25.0 + ${pl.sf(dT)} = ${pl.sf(a)} °C`, hint: 'Find the energy, then the temperature RISE, then add it to the starting temperature.' }; },
        () => { const V = 12, I = TT.pick([2, 4, 5]), m = TT.pick([0.2, 0.5]), dT = TT.pick([10, 20]), a = m * 4200 * dT / (V * I); return { q: `How long must a ${V} V heater drawing ${I} A run to warm ${f(m, 1)} kg of water by ${dT} °C? The specific heat capacity of water is 4200 J/(kg °C); assume no heat is lost.`, a, unit: 's', work: `E = mcΔθ = ${m} × 4200 × ${dT} = ${m * 4200 * dT} J; P = VI = ${V * I} W; t = E ÷ P = ${pl.sf(a)} s`, hint: 'Energy needed = mcΔθ; time = energy ÷ power, with P = VI.' }; },
        () => { const V = TT.pick([12, 24]), I = TT.pick([2, 3, 4]), t = TT.pick([300, 600]), m = TT.pick([1.0, 2.0]), c = TT.pick([390, 450, 900]), p = TT.pick([10, 20, 25]), k = 1 - p / 100, dT = +(k * V * I * t / (m * c)).toFixed(1), a = k * V * I * t / (m * dT); return { q: `A ${V} V heater draws ${I} A for ${t} s and warms a ${f(m, 1)} kg block from 25.0 °C to ${f(25 + dT, 1)} °C. ${p}% of the heater's energy is lost to the surroundings. Find the specific heat capacity in J/(kg °C).`, a, unit: 'J/(kg °C)', work: `E = VIt = ${V * I * t} J; energy into the block = ${100 - p}% of it = ${pl.sf(k * V * I * t)} J; c = ${pl.sf(k * V * I * t)} ÷ (${m} × ${f(dT, 1)}) = ${pl.sf(a)} J/(kg °C)`, hint: 'Only the energy that stays in the block heats it: take off the lost percentage first.' }; });
      const V = TT.pick([12, 24]), I = TT.pick([2, 3, 4, 5]), t = TT.pick([300, 400, 600]), m = TT.pick([0.5, 1.0, 2.0]), c = TT.pick([390, 450, 900]), dT = +(V * I * t / (m * c)).toFixed(1); return { q: `A ${f(V, 1)} V heater draws ${f(I, 1)} A for ${t} s. It heats a ${f(m, 1)} kg metal block from 25.0 °C to ${f(25 + dT, 1)} °C. Assuming no heat is lost, find the specific heat capacity in J/(kg °C).`, a: V * I * t / (m * dT), unit: 'J/(kg °C)', work: `E = VIt = ${V} × ${I} × ${t} = ${V * I * t} J; c = E ÷ (mΔθ) = ${V * I * t} ÷ (${m} × ${f(dT, 1)}) = ${pl.sf(V * I * t / (m * dT))} J/(kg °C)`, hint: 'E = VIt, then c = E ÷ (m Δθ).' }; }
  };

  // 7. Refraction through a glass block
  const NG = 1.5, PR = [250, 150];
  const rfDraw = S => pl.snell(S.i, NG) + pl.at(S.seed, S.i, 0.35); // the ray as traced on paper (slightly imperfect)
  const rfR = S => Math.round(rfDraw(S));                              // read with a protractor to the nearest degree
  L.refr = {
    group: 'Light & waves', name: 'Refraction: glass block', alt: 'Ray box shining a ray into a rectangular glass block, with the normal, a protractor and pins marking the rays',
    aim: 'To measure angles of incidence i and refraction r for a glass block and find its refractive index n.',
    method: ['Draw round the block on paper. Draw a normal where the ray will enter.', 'Shine a ray from a ray box (or mark it with two pins) at angle i to the normal.', 'Mark the emerging ray, remove the block and join up the ray inside the glass.', 'Measure r from the normal with a protractor. Repeat for i = 10° to 70°.', 'Plot sin i against sin r. Snell\'s law n = sin i ÷ sin r, so n = gradient.'],
    prec: ['Use a thin, narrow ray (or pins far apart, at least 5 cm) to mark the ray accurately.', 'Measure angles from the NORMAL, not from the surface of the block.', 'View the pins at the bottom, where they touch the paper, to avoid parallax.'],
    err: ['Protractor reading: ±1°. This is a large fraction of small angles, so small i gives the least accurate n.', 'A wide ray makes its centre hard to mark.', 'Block moved during the experiment.'],
    see: 'See the Light tool for ray diagrams, lenses and total internal reflection.',
    cols: ['i / °', 'r / °', 'sin i', 'sin r'],
    init: r => ({ r, seed: Math.floor(r() * 1e6), i: 40 }),
    ctl: () => `<div class="stepper"><span>Angle of incidence i</span><button data-d="-5" aria-label="Smaller angle">−</button><b id="pl-iv"></b><button data-d="5" aria-label="Bigger angle">+</button></div><div class="row"><button data-d="-1">−1°</button><button data-d="1">+1°</button></div>`,
    bind(S, c) { c.on('[data-d]', b => { S.i = clamp(S.i + +b.dataset.d, 0, 80); c.draw(); }); },
    sync: (S, c) => { c.$('pl-iv').textContent = S.i + '°'; },
    drag(S, p, ph) { if (ph === 'down') return p.y < PR[1]; if (ph === 'move' && p.y < PR[1]) S.i = clamp(Math.round(Math.atan2(PR[0] - p.x, PR[1] - p.y) / D), 0, 80); },
    svg(S) {
      const [x, y] = PR, i = S.i * D, r = rfDraw(S) * D, bx = x + 150 * Math.tan(r), src = [x - 200 * Math.sin(i), y - 200 * Math.cos(i)];
      const ray = (a, b, w = 3, o = 1) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#ff8787" stroke-width="${w + 6}" opacity="${0.18 * o}" stroke-linecap="round"/><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#e03131" stroke-width="${w}" opacity="${o}" stroke-linecap="round"/>`;
      const pin = (px, py) => `<circle cx="${px}" cy="${py}" r="4.5" fill="#3653d4" stroke="#fff" stroke-width="1.5" filter="url(#pl-sh)"/>`;
      let s = `<rect x="0" y="0" width="560" height="380" fill="#fbfbf7"/><rect x="140" y="150" width="280" height="150" rx="3" fill="url(#pl-glass)" stroke="#7fa3cc" stroke-width="2" filter="url(#pl-sh)"/>`;
      s += `<path d="M${x} 40V330M${bx} 250V360" stroke="#16181f" stroke-dasharray="6 5"/><text x="${x + 4}" y="52" class="pl-dim">normal</text>`;
      const PRR = 140; let pr = `<path d="M${x - PRR} ${y}A${PRR} ${PRR} 0 0 0 ${x + PRR} ${y}Z" fill="#fff" fill-opacity=".6" stroke="#9aa3b1"/>`;
      for (let a = -90; a <= 90; a++) { const c = Math.sin(a * D), d = Math.cos(a * D), l = a % 10 ? (a % 5 ? 5 : 9) : 14; pr += `<line x1="${x + PRR * c}" y1="${y + PRR * d}" x2="${x + (PRR - l) * c}" y2="${y + (PRR - l) * d}" stroke="#16181f" stroke-width="${a % 10 ? 0.6 : 1}"/>` + (a % 10 || a === 0 ? '' : `<text x="${x + (PRR - 24) * c}" y="${y + (PRR - 24) * d + 4}" text-anchor="middle" style="font-size:9px">${Math.abs(a)}</text>`); }
      s += pr + ray(src, [x, y]) + ray([x, y], [bx, 300]) + ray([bx, 300], [bx + 70 * Math.sin(i), 300 + 70 * Math.cos(i)]) + ray([x, y], [x + 120 * Math.sin(i), y - 120 * Math.cos(i)], 2, 0.25);
      s += pin(x - 70 * Math.sin(i), y - 70 * Math.cos(i)) + pin(x - 140 * Math.sin(i), y - 140 * Math.cos(i)) + pin(bx + 25 * Math.sin(i), 300 + 25 * Math.cos(i)) + pin(bx + 60 * Math.sin(i), 300 + 60 * Math.cos(i));
      if (S.i > 0) s += `<path d="M${x} ${y - 45}A45 45 0 0 0 ${x - 45 * Math.sin(i)} ${y - 45 * Math.cos(i)}" fill="none" stroke="#0b7a4b" stroke-width="2"/><text x="${x - 22 * Math.sin(i / 2) - 8}" y="${y - 56}" style="fill:#0b7a4b">i</text><path d="M${x} ${y + 50}A50 50 0 0 0 ${x + 50 * Math.sin(r)} ${y + 50 * Math.cos(r)}" fill="none" stroke="#5f3dc4" stroke-width="2"/><text x="${x + 8}" y="${y + 66}" style="fill:#5f3dc4">r</text>`;
      s += `<g transform="translate(${src[0]} ${src[1]}) rotate(${90 - S.i})" filter="url(#pl-sh)" style="cursor:grab"><rect x="-34" y="-13" width="38" height="26" rx="5" fill="url(#pl-dark)"/><rect x="2" y="-4" width="6" height="8" fill="#ffe066"/></g>`;
      return s + `<text x="410" y="292" text-anchor="end" class="pl-dim">glass block</text><text x="14" y="370" class="pl-dim">Drag the ray box to change i.</text>`;
    },
    readout: S => S.i === 0 ? 'At i = 0° the ray travels along the normal and does not bend.' : `i = ${S.i}°. The ray bends TOWARDS the normal entering the denser glass, and leaves parallel to the incident ray (sideways shift). A weak ray is also reflected.`,
    ask: S => ({ label: 'Angle of refraction r / °', v: rfR(S), tol: 1, show: rfR(S) + '°', hint: 'Use the protractor inside the block and measure from the dashed normal.' }),
    read(S) { if (S.i === 0) return 'Choose i above 0° (at 0° the ray does not bend).'; return { row: { i: S.i, r: rfR(S) } }; },
    key: w => w.i,
    rDraw: rfDraw,
    auto: S => [10, 20, 30, 40, 50, 60, 70].map(i => ({ i, r: rfR({ seed: S.seed, i }) })),
    cells: w => [String(w.i), String(w.r), f(Math.sin(w.i * D), 3), f(Math.sin(w.r * D), 3)],
    graph: { xl: 'sin r', yl: 'sin i', x: w => Math.sin(w.r * D), y: w => Math.sin(w.i * D), fit: true },
    result: (S, F) => F ? `<ol class="steps"><li>Snell's law: sin i ÷ sin r = n, a constant</li><li>Refractive index <b>n = gradient = ${pl.sf(F.m)}</b> (no unit)</li><li>Critical angle c = sin⁻¹(1/n) = ${pl.sf(pl.criticalAngle(F.m))}°: see the Critical angle practical.</li></ol>` : '',
    chal(lv = 2) {
      if (lv === 1) { const v = TT.pick([2.0, 2.25, 2.5, 1.25]), a = 3 / v; return { q: `Light travels at 3.0 × 10⁸ m/s in air and ${f(v, 2)} × 10⁸ m/s in a transparent plastic. What is the refractive index of the plastic?`, a, unit: '', work: `n = speed in air ÷ speed in plastic = 3.0 ÷ ${f(v, 2)} = ${pl.sf(a)}`, hint: 'n = speed of light in air ÷ speed of light in the material.' }; }
      if (lv === 3) return hard(
        () => { const i = TT.pick([30, 40, 50, 60]), n = TT.pick([1.33, 1.5, 1.6]), a = pl.snell(i, n); return { q: `A ray in air strikes a block of refractive index ${n} with an angle of incidence of ${i}°. Find the angle of refraction.`, a, abs: 0.3, unit: '°', work: `sin r = sin ${i}° ÷ ${n} = ${f(Math.sin(i * D) / n, 3)}, so r = ${f(a, 1)}°`, hint: 'n = sin i ÷ sin r, so sin r = sin i ÷ n.' }; },
        () => { const X = TT.pick([20, 30, 40, 55]), i = 90 - X, n = TT.pick([1.33, 1.5, 1.6]), a = pl.snell(i, n); return { q: `A ray in air strikes the surface of a glass block (n = ${n}) at ${X}° to the SURFACE. Find the angle of refraction.`, a, abs: 0.3, unit: '°', work: `Angle of incidence (from the normal) = 90° − ${X}° = ${i}°; sin r = sin ${i}° ÷ ${n} = ${f(Math.sin(i * D) / n, 3)}, so r = ${f(a, 1)}°`, hint: 'Angles are measured from the normal: subtract from 90° first.' }; },
        () => { const i = TT.pick([30, 40, 45, 50, 60]), n = TT.pick([1.33, 1.5, 1.6]), r = Math.round(pl.snell(i, n) * 10) / 10, a = 3 * Math.sin(r * D) / Math.sin(i * D); return { q: `A ray enters a block with angle of incidence ${i}° and angle of refraction ${f(r, 1)}°. The speed of light in air is 3.0 × 10⁸ m/s. Find the speed of light in the block, in units of 10⁸ m/s.`, a, unit: '× 10⁸ m/s', work: `n = sin ${i}° ÷ sin ${f(r, 1)}° = ${pl.sf(1 / a * 3)}; v = 3.0 ÷ ${pl.sf(3 / a)} = ${pl.sf(a)} × 10⁸ m/s`, hint: 'Find n = sin i ÷ sin r, then v = c ÷ n.' }; });
      const i = TT.pick([30, 40, 45, 50, 60]), n = TT.pick([1.33, 1.5, 1.6]), r = Math.round(pl.snell(i, n) * 10) / 10, a = Math.sin(i * D) / Math.sin(r * D); return { q: `A ray enters a transparent block with angle of incidence ${i}° and angle of refraction ${f(r, 1)}°. Calculate the refractive index.`, a, unit: '', work: `n = sin ${i}° ÷ sin ${f(r, 1)}° = ${f(Math.sin(i * D), 3)} ÷ ${f(Math.sin(r * D), 3)} = ${pl.sf(a)}`, hint: 'n = sin i ÷ sin r, with both angles measured from the normal.' }; }
  };

  // 8. Critical angle with a semicircular block
  const OC = [280, 120];
  L.crit = {
    group: 'Light & waves', name: 'Critical angle', alt: 'Ray aimed at the centre of a semicircular glass block, refracting out of the flat face or totally internally reflected',
    aim: 'To find the critical angle c of glass and check that n = 1 ÷ sin c.',
    method: ['Aim a ray through the curved side of a semicircular block at the centre of its flat face (it enters along a radius, so it does not bend there).', 'Increase the angle θ in the glass slowly. Watch the refracted ray bend further from the normal.', 'Find the angle at which the refracted ray just grazes along the flat face: this is the critical angle c.', 'Beyond c, all the light is reflected back into the glass: total internal reflection.', 'n = 1 ÷ sin c.'],
    prec: ['Aim the ray exactly at the centre of the flat face.', 'Darken the room so the faint grazing ray can be seen.', 'Approach c from both sides and take the average.'],
    err: ['The grazing ray is very faint, so the exact angle is hard to judge: ±1°.', 'Ray not aimed exactly at the centre bends at the curved surface.'],
    see: 'See the Light tool for optical fibres and total internal reflection.',
    cols: ['θ in glass / °', 'What happens', 'Angle in air / °'],
    init: r => ({ r, th: 35 }),
    ctl: () => `<div class="stepper"><span>Angle in glass θ</span><button data-d="-10" aria-label="Smaller angle">−</button><b id="pl-tv"></b><button data-d="10" aria-label="Bigger angle">+</button></div><div class="row"><button data-d="-1">−0.1°</button><button data-d="1">+0.1°</button></div>`,
    bind(S, c) { c.on('[data-d]', b => { S.th = clamp(Math.round(S.th * 10 + +b.dataset.d) / 10, 0, 80); c.draw(); }); },
    sync: (S, c) => { c.$('pl-tv').textContent = f(S.th, 1) + '°'; },
    drag(S, p, ph) { if (ph === 'down') return p.y > OC[1]; if (ph === 'move' && p.y > OC[1]) S.th = clamp(Math.round(Math.atan2(OC[0] - p.x, p.y - OC[1]) / D * 10) / 10, 0, 80); },
    svg(S) {
      const [x, y] = OC, t = S.th * D, e = pl.emerge(S.th, NG), tir = e == null, src = [x - 250 * Math.sin(t), y + 250 * Math.cos(t)];
      const ray = (a, b, o = 1) => `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#ff8787" stroke-width="9" opacity="${0.18 * o}" stroke-linecap="round"/><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#e03131" stroke-width="3" opacity="${o}" stroke-linecap="round"/>`;
      let s = `<rect x="0" y="0" width="560" height="380" fill="#fbfbf7"/><path d="M${x - 150} ${y}A150 150 0 0 0 ${x + 150} ${y}Z" fill="url(#pl-glass)" stroke="#7fa3cc" stroke-width="2" filter="url(#pl-sh)"/><path d="M${x} 20V300" stroke="#16181f" stroke-dasharray="6 5"/><text x="${x + 4}" y="32" class="pl-dim">normal</text>`;
      s += ray(src, [x, y]) + ray([x, y], [x + 150 * Math.sin(t), y + 150 * Math.cos(t)], tir ? 1 : 0.3);
      if (!tir) { const ee = e * D; s += ray([x, y], [x + 200 * Math.sin(ee), y - 200 * Math.cos(ee)], Math.max(0.25, 1 - (e / 90) ** 6)) + `<path d="M${x} ${y - 55}A55 55 0 0 1 ${x + 55 * Math.sin(ee)} ${y - 55 * Math.cos(ee)}" fill="none" stroke="#5f3dc4" stroke-width="2"/><text x="${x + 22}" y="${y - 62}" style="fill:#5f3dc4">${f(e, 1)}°</text>`; }
      if (S.th > 0) s += `<path d="M${x} ${y + 60}A60 60 0 0 1 ${x - 60 * Math.sin(t)} ${y + 60 * Math.cos(t)}" fill="none" stroke="#0b7a4b" stroke-width="2"/><text x="${x - 30}" y="${y + 82}" text-anchor="end" style="fill:#0b7a4b">θ = ${f(S.th, 1)}°</text>`;
      s += `<g transform="translate(${src[0]} ${src[1]}) rotate(${S.th - 90})" filter="url(#pl-sh)" style="cursor:grab"><rect x="-34" y="-13" width="38" height="26" rx="5" fill="url(#pl-dark)"/><rect x="2" y="-4" width="6" height="8" fill="#ffe066"/></g>`;
      return s + `<text x="540" y="${y - 8}" text-anchor="end" style="fill:${tir ? '#c92a2a' : '#16181f'}">${tir ? 'total internal reflection' : e > 85 ? 'ray grazes the surface' : 'refracted out of the flat face'}</text><text x="14" y="370" class="pl-dim">Drag the ray box round the curved side.</text>`;
    },
    readout: S => { const e = pl.emerge(S.th, NG); return e == null ? `θ = ${f(S.th, 1)}° is greater than the critical angle: all the light is reflected inside the glass.` : `θ = ${f(S.th, 1)}°: the ray leaves the glass at ${f(e, 1)}° to the normal, bending away from the normal. A weak ray is also reflected.`; },
    read: S => ({ row: { th: S.th, e: pl.emerge(S.th, NG) } }),
    key: w => w.th,
    auto: () => [30, 35, 38, 40, 41, 41.5, 42, 43, 45, 50].map(th => ({ th, e: pl.emerge(th, NG) })),
    cells: w => [f(w.th, 1), w.e == null ? 'total internal reflection' : w.e > 85 ? 'grazes along the surface' : 'refracted out', w.e == null ? '—' : f(w.e, 1)],
    result(S) {
      const lo = S.rows.filter(w => w.e != null).map(w => w.th), hi = S.rows.filter(w => w.e == null).map(w => w.th), c = pl.criticalAngle(NG);
      const a = lo.length ? Math.max(...lo) : null, b = hi.length ? Math.min(...hi) : null;
      return `<ol class="steps"><li>${a != null && b != null ? `From your table, c lies between ${f(a, 1)}° and ${f(b, 1)}°.` : 'Record angles on both sides of the critical angle.'}</li><li>Theory for n = ${NG}: c = sin⁻¹(1 ÷ n) = sin⁻¹(1 ÷ ${NG}) = <b>${f(c, 1)}°</b></li><li>${a != null && b != null ? `Using c ≈ ${f((a + b) / 2, 1)}°: n = 1 ÷ sin c = ${pl.sf(1 / Math.sin((a + b) / 2 * D))}` : 'Then n = 1 ÷ sin c.'}</li></ol>`;
    },
    chal(lv = 2) {
      if (lv === 1) { const n = TT.pick([2.0, 1.25, 1.5]); return { q: `A material has refractive index ${n}. Calculate its critical angle. (Use sin c = 1 ÷ n.)`, a: pl.criticalAngle(n), unit: '°', work: `sin c = 1 ÷ ${n} = ${f(1 / n, 3)}, so c = ${f(pl.criticalAngle(n), 1)}°`, hint: 'sin c = 1 ÷ n, then use sin⁻¹.' }; }
      if (lv === 3) return hard(
        () => { const v = TT.pick([2.0, 1.24, 2.25]), a = Math.asin(v / 3) / D; return { q: `Light travels at ${f(v, 2)} × 10⁸ m/s in a material and 3.0 × 10⁸ m/s in air. Find the critical angle of the material.`, a, unit: '°', work: `n = 3.0 ÷ ${f(v, 2)} = ${pl.sf(3 / v)}; sin c = 1 ÷ n = ${f(v / 3, 3)}, so c = ${f(a, 1)}°`, hint: 'Find n from the speeds, then sin c = 1 ÷ n.' }; },
        () => { const n = TT.pick([1.33, 1.5, 1.6]), i = TT.pick([20, 25, 30, 35]), a = Math.asin(n * Math.sin(i * D)) / D; return { q: `A ray inside glass of refractive index ${n} meets the glass–air surface with an angle of incidence of ${i}° (less than the critical angle). Find the angle of refraction in the air.`, a, abs: 0.3, unit: '°', work: `Going from glass to air, sin r = n sin i = ${n} × ${f(Math.sin(i * D), 3)} = ${f(n * Math.sin(i * D), 3)}, so r = ${f(a, 1)}°`, hint: 'Leaving the glass the ray bends away from the normal: sin r = n × sin i.' }; },
        () => { const th = TT.pick([45, 50, 55, 60]), a = 1 / Math.sin(th * D); return { q: `Inside a block, a ray hits a face at ${th}° to the normal and must be totally internally reflected. What is the smallest refractive index the block can have?`, a, unit: '', work: `Total internal reflection needs ${th}° ≥ c. The limit is c = ${th}°, so n = 1 ÷ sin ${th}° = ${pl.sf(a)}`, hint: 'At the limit the critical angle equals the angle of incidence: n = 1 ÷ sin c.' }; });
      if (TT.rint(0, 1)) { const n = TT.pick([1.33, 1.5, 1.6, 2.42]); return { q: `A material has refractive index ${n}. Calculate its critical angle.`, a: pl.criticalAngle(n), unit: '°', work: `c = sin⁻¹(1 ÷ ${n}) = ${f(pl.criticalAngle(n), 1)}°`, hint: 'sin c = 1 ÷ n.' }; } const c = TT.pick([39, 42, 45, 49]); return { q: `The critical angle of a plastic is ${c}°. Calculate its refractive index.`, a: 1 / Math.sin(c * D), unit: '', work: `n = 1 ÷ sin ${c}° = ${pl.sf(1 / Math.sin(c * D))}`, hint: 'n = 1 ÷ sin c.' }; }
  };

  // 9. Speed of sound by echo
  const VS = 340;
  L.sound = {
    group: 'Light & waves', name: 'Speed of sound (echo)', alt: 'A student clapping at a distance d from a tall wall, with sound waves travelling to the wall and back',
    aim: 'To measure the speed of sound in air using echoes from a wall.',
    method: ['Stand a measured distance d (at least 50 m) from a large, flat wall. Measure d with a measuring tape.', 'Clap, and keep clapping so that each clap is in time with the echo of the one before.', 'A second student times 20 intervals. One interval is the time for sound to travel to the wall and back (2d).', 'Time for one echo t = total ÷ 20. Speed v = 2d ÷ t.', 'Repeat at several distances and plot 2d against t: v = gradient.'],
    prec: ['Stand far from the wall (> 50 m) so the echo time is long enough to time.', 'Time many intervals (20) to reduce the effect of reaction time.', 'Do it away from other walls and when there is little wind.'],
    err: ['Reaction time ≈ 0.2 s, large compared with one echo (≈ 0.5 s), which is why 20 intervals are timed.', 'Wind changes the speed of the sound.', 'Claps not exactly in step with the echoes.'],
    see: 'See the Waves tool for v = fλ and sound as a longitudinal wave.',
    cols: ['d / m', '2d / m', 'time for 20 / s', 't for one echo / s'],
    init: r => ({ r, d: 80, sw: 0, timing: false, target: 0, last: null }),
    ctl: () => `<div class="stepper"><span>Distance to wall d</span><button data-d="-10" aria-label="Closer">−</button><b id="pl-dv"></b><button data-d="10" aria-label="Further">+</button></div><div class="row"><button id="pl-time">👏 Clap and time 20 echoes</button></div>`,
    bind(S, c) {
      c.on('[data-d]', b => { if (S.timing) return; S.d = clamp(S.d + +b.dataset.d, 40, 150); S.last = null; S.sw = 0; c.draw(); });
      c.$('pl-time').onclick = () => { if (S.timing) return; S.target = r2(20 * 2 * S.d / VS + pl.noise(S.r, 0.1)); S.sw = 0; if (S.still) { S.sw = S.target; S.last = S.target; } else S.timing = true; c.draw(); };
    },
    sync: (S, c) => { c.$('pl-dv').textContent = S.d + ' m'; },
    tick(S, dt) { if (!S.timing) return false; S.sw = Math.min(S.target, S.sw + dt); if (S.sw >= S.target) { S.timing = false; S.last = S.target; } return true; },
    svg(S) {
      const W = 100 + S.d * 2.6, P = 66, T = S.target / 20 || 1, ph = S.timing ? (S.sw % T) / T : -1;
      let s = `<rect x="0" y="0" width="560" height="300" fill="#eef4fb"/><rect x="0" y="300" width="560" height="80" fill="#cfe3b8"/><line x1="0" y1="300" x2="560" y2="300" stroke="#8fae6e"/>`;
      for (let r = 0; r < 10; r++) for (let k = 0; k < 2; k++) s += `<rect x="${W + (r % 2 ? k * 20 - 10 : k * 20)}" y="${100 + r * 20}" width="20" height="20" fill="${(r + k) % 3 ? '#b5553c' : '#a54a33'}" stroke="#e9d9cc"/>`;
      s += `<rect x="${W}" y="100" width="40" height="200" fill="none" stroke="#7a3422" filter="url(#pl-sh)"/>`;
      s += `<circle cx="${P - 14}" cy="214" r="12" fill="#f1c9a5" stroke="#16181f"/><path d="M${P - 14} 226V268M${P - 14} 268L${P - 26} 298M${P - 14} 268L${P - 2} 298M${P - 14} 236L${P} 244M${P - 14} 236L${P + 2} 238" stroke="#16181f" stroke-width="3" stroke-linecap="round" fill="none"/>`;
      if (ph >= 0) {
        const go = ph < 0.5, rr = (go ? ph : ph - 0.5) * 2 * (W - P), cx = go ? P : W, dir = go ? 1 : -1;
        for (let k = 0; k < 3; k++) { const R = Math.max(2, rr - k * 10); if (rr - k * 10 > 0) s += `<path d="M${cx + dir * R * Math.cos(0.6)} ${240 - R * Math.sin(0.6)}A${R} ${R} 0 0 ${go ? 1 : 0} ${cx + dir * R * Math.cos(0.6)} ${240 + R * Math.sin(0.6)}" fill="none" stroke="${go ? '#3653d4' : '#5f3dc4'}" stroke-width="${3 - k}" opacity="${1 - k * 0.3}"/>`; }
      }
      s += arrowH(P, W, 330, `d = ${S.d} m`);
      return s + watch(400, 20, f(S.sw, 2), `echoes: ${S.target ? Math.min(20, Math.floor(S.sw / T + 1e-9)) : 0} / 20`);
    },
    readout: S => S.timing ? 'Clapping in time with the echoes… (real time)' : S.last != null ? `20 echo intervals took ${f(S.last, 2)} s, so one echo takes ${f(S.last / 20, 3)} s. Press Record.` : 'Press Clap and time 20 echoes.',
    read(S) { if (S.timing) return 'Wait for the 20 echoes to finish.'; if (S.last == null) return 'Time 20 echoes at this distance first.'; return { row: { d: S.d, t: S.last } }; },
    key: w => w.d,
    auto: S => [50, 75, 100, 125, 150].map(d => ({ d, t: r2(40 * d / VS + pl.noise(S.r, 0.1)) })),
    cells: w => [String(w.d), String(2 * w.d), f(w.t, 2), f(w.t / 20, 3)],
    graph: { xl: 't / s', yl: '2d / m', x: w => w.t / 20, y: w => 2 * w.d, fit: true },
    result: (S, F) => F ? `<ol class="steps"><li>In one echo time t, the sound travels to the wall and back: 2d</li><li>Speed v = 2d ÷ t = gradient = <b>${pl.sf(F.m)} m/s</b></li><li>Accepted value in air ≈ 330–340 m/s (it rises with temperature).</li></ol>` : '',
    chal(lv = 2) {
      if (lv === 1) { const v = TT.pick([330, 340, 345]), t = TT.pick([1.5, 2, 3]), d = v * t; return { q: `A sound travels ${d} m in ${f(t, 1)} s. What is the speed of sound?`, a: v, unit: 'm/s', work: `v = d ÷ t = ${d} ÷ ${f(t, 1)} = ${v} m/s`, hint: 'Speed = distance ÷ time.' }; }
      if (lv === 3) return hard(
        () => { const v = TT.pick([330, 340]), t = TT.pick([0.40, 0.50, 0.60, 0.80]), a = v * t / 2; return { q: `A student claps and hears the echo from a wall ${f(t, 2)} s later. The speed of sound is ${v} m/s. How far away is the wall?`, a, unit: 'm', work: `Sound travels ${v} × ${f(t, 2)} = ${pl.sf(v * t)} m there and back, so the wall is ${pl.sf(v * t)} ÷ 2 = ${pl.sf(a)} m away`, hint: 'The echo goes there AND back: halve the total distance.' }; },
        () => { const d1 = TT.pick([85, 170, 255]), t1 = 2 * d1 / 340, g = TT.pick([0.50, 1.00, 1.50]), d2 = 340 * (t1 + g) / 2, a = d1 + d2; return { q: `A student stands between two cliffs, ${d1} m from the nearer one, and claps once. The first echo arrives after ${f(t1, 2)} s and the second echo ${f(g, 2)} s after the first. How far apart are the cliffs?`, a, unit: 'm', work: `v = 2 × ${d1} ÷ ${f(t1, 2)} = 340 m/s; second echo after ${f(t1 + g, 2)} s, so the far cliff is 340 × ${f(t1 + g, 2)} ÷ 2 = ${pl.sf(d2)} m away; apart = ${d1} + ${pl.sf(d2)} = ${pl.sf(a)} m`, hint: 'Use the near cliff to find the speed of sound, then the far cliff\'s echo time (from the clap) for its distance.' }; },
        () => { const v = TT.pick([330, 340]), d = TT.pick([50, 80, 100]), t20 = +(40 * d / v).toFixed(1), a = v * (t20 / 20) / 2; return { q: `A student claps in time with the echoes from a wall. 20 intervals between claps take ${f(t20, 1)} s. Taking the speed of sound as ${v} m/s, how far away is the wall?`, a, unit: 'm', work: `One interval = ${f(t20, 1)} ÷ 20 = ${pl.sf(t20 / 20)} s (there and back); d = v t ÷ 2 = ${v} × ${pl.sf(t20 / 20)} ÷ 2 = ${pl.sf(a)} m`, hint: 'Each interval is the time to the wall and back.' }; });
      const d = TT.pick([60, 85, 100, 120, 170]), t20 = +(40 * d / VS).toFixed(1), a = 40 * d / t20; return { q: `A student ${d} m from a wall claps in time with the echoes. 20 intervals take ${f(t20, 1)} s. Calculate the speed of sound.`, a, unit: 'm/s', work: `t = ${f(t20, 1)} ÷ 20 = ${pl.sf(t20 / 20)} s; v = 2d ÷ t = ${2 * d} ÷ ${pl.sf(t20 / 20)} = ${pl.sf(a)} m/s`, hint: 'The sound travels there AND back, so the distance is 2d.' }; }
  };

  // 10. I–V characteristics (Ohm's law)
  const ohmMeters = S => { const c = pl.circuit(S.comp, S.R, S.p), sg = S.rev ? -1 : 1, k = Math.round(S.p * 100) + (S.rev ? 1000 : 0) + (S.comp === 'lamp' ? 5000 : 0); return { V: r2(sg * c.V + pl.at(S.seed, k, 0.006)), I: Math.round((sg * c.I + pl.at(S.seed + 1, k, 0.0008)) * 1000) / 1000, P: c.V * c.I }; };
  L.ohm = {
    group: 'Electricity', name: 'I–V characteristics', alt: 'Circuit with a cell, rheostat, ammeter, and a resistor or filament lamp with a voltmeter across it',
    aim: 'To find how the current I through a resistor and a filament lamp depends on the potential difference V across it.',
    method: ['Set up the circuit: ammeter in series with the component, voltmeter in parallel across it, rheostat in series to vary the current.', 'Move the rheostat slider to change V. Record V and I each time.', 'Reverse the cell connections and repeat to get negative values.', 'Plot I against V. For the resistor, R = 1 ÷ gradient.', 'Compare the shape for the filament lamp.'],
    prec: ['Switch off between readings so the resistor does not heat up and change its resistance.', 'Check the meters read zero before switching on (zero error).', 'Connect the ammeter in series and the voltmeter in parallel, + to +.'],
    err: ['Resistor warming up, so its resistance rises.', 'Meter resolution: ±0.01 V and ±0.001 A.', 'Contact resistance at loose connections.'],
    see: 'See Circuit lab for series and parallel circuits and potential dividers.',
    cols: ['V / V', 'I / A', 'R = V ÷ I / Ω'],
    init: r => ({ r, seed: Math.floor(r() * 1e6), comp: 'res', R: [8, 10, 12, 15][Math.floor(r() * 4)], p: 0.5, rev: false }),
    ctl: () => `<div class="seg" role="group" aria-label="Component"><button data-c="res">Resistor</button><button data-c="lamp">Filament lamp</button></div>
      <label for="pl-p">Rheostat resistance (slide right for more)</label><input type="range" id="pl-p" min="0" max="100" step="1"><div class="row"><button id="pl-rev">⇄ Reverse the cell</button></div>`,
    bind(S, c) {
      c.on('[data-c]', b => { if (S.comp === b.dataset.c) return; S.comp = b.dataset.c; S.rows = []; c.refresh(); c.msg('New component: table cleared.'); });
      c.$('pl-p').oninput = e => { S.p = e.target.value / 100; c.draw(); };
      c.$('pl-rev').onclick = () => { S.rev = !S.rev; c.draw(); };
    },
    sync: (S, c) => { c.el.querySelectorAll('[data-c]').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === S.comp)); c.$('pl-p').value = Math.round(S.p * 100); c.$('pl-rev').setAttribute('aria-pressed', S.rev); },
    drag(S, p, ph) { if (ph === 'down') return p.y < 90 && p.x > 280 && p.x < 450; if (ph === 'move') S.p = clamp((p.x - 300) / 120, 0, 1); },
    svg(S) {
      const m = ohmMeters(S), sx = 300 + S.p * 120;
      let s = `<rect x="0" y="0" width="560" height="380" fill="#fbfbf7"/><path d="M60 60H140M168 60H300M420 60H500V220H446M414 220H320M240 220H60V60M230 220V300H264M296 300H330V220" fill="none" stroke="#16181f" stroke-width="2.4"/>`;
      s += `<line x1="146" y1="40" x2="146" y2="80" stroke="#16181f" stroke-width="2.4"/><line x1="160" y1="50" x2="160" y2="70" stroke="#16181f" stroke-width="6"/><text x="${S.rev ? 164 : 140}" y="36" text-anchor="middle">${S.rev ? '−' : '+'}</text><text x="${S.rev ? 140 : 164}" y="36" text-anchor="middle">${S.rev ? '+' : '−'}</text><text x="153" y="100" text-anchor="middle" class="pl-dim">cell 6.0 V</text>`;
      s += `<rect x="300" y="50" width="120" height="20" fill="#fff" stroke="#16181f" stroke-width="2"/><path d="M${sx} 18V44M${sx - 6} 38L${sx} 48L${sx + 6} 38" stroke="#3653d4" stroke-width="3" fill="none"/><rect x="${sx - 12}" y="8" width="24" height="14" rx="4" fill="#3653d4" style="cursor:grab"/><text x="360" y="100" text-anchor="middle" class="pl-dim">rheostat (drag)</text>`;
      s += `<circle cx="430" cy="220" r="16" fill="#fff" stroke="#16181f" stroke-width="2"/><text x="430" y="225" text-anchor="middle">A</text><circle cx="280" cy="300" r="16" fill="#fff" stroke="#16181f" stroke-width="2"/><text x="280" y="305" text-anchor="middle">V</text><circle cx="230" cy="220" r="4"/><circle cx="330" cy="220" r="4"/>`;
      s += S.comp === 'res' ? `<path d="M240 220H252M308 220H320" stroke="#16181f" stroke-width="2.4"/><rect x="252" y="210" width="56" height="20" fill="#fff" stroke="#16181f" stroke-width="2"/><text x="280" y="200" text-anchor="middle" class="pl-dim">resistor</text>` : `<circle cx="280" cy="220" r="40" fill="url(#pl-glow)" opacity="${Math.min(1, m.P / 1.2)}"/><line x1="240" y1="220" x2="264" y2="220" stroke="#16181f" stroke-width="2.4"/><line x1="296" y1="220" x2="320" y2="220" stroke="#16181f" stroke-width="2.4"/><circle cx="280" cy="220" r="16" fill="#fff" fill-opacity=".6" stroke="#16181f" stroke-width="2"/><path d="M269 209L291 231M291 209L269 231" stroke="#16181f" stroke-width="2"/><text x="280" y="190" text-anchor="middle" class="pl-dim">filament lamp</text>`;
      s += `<g filter="url(#pl-sh)"><rect x="380" y="250" width="150" height="54" rx="10" fill="url(#pl-dark)"/><rect x="150" y="320" width="150" height="54" rx="10" fill="url(#pl-dark)"/></g>${lcd(390, 260, 130, f(m.I, 3) + ' A', 17)}${lcd(160, 330, 130, f(m.V, 2) + ' V', 17)}`;
      return s;
    },
    readout: S => { const m = ohmMeters(S); return `Ammeter: ${f(m.I, 3)} A. Voltmeter: ${f(m.V, 2)} V. R = V ÷ I = ${m.I ? pl.sf(pl.ohm(m.V, m.I)) : '—'} Ω.`; },
    read: S => { const m = ohmMeters(S); return { row: { V: m.V, I: m.I } }; },
    key: w => w.V,
    auto: S => { const p0 = S.p, r0 = S.rev, out = []; [false, true].forEach(rev => [1, 0.7, 0.45, 0.25, 0.1, 0].forEach(p => { S.p = p; S.rev = rev; const m = ohmMeters(S); out.push({ V: m.V, I: m.I }); })); S.p = p0; S.rev = r0; return out; },
    cells: w => [f(w.V, 2), f(w.I, 3), w.I ? pl.sf(pl.ohm(w.V, w.I)) : '—'],
    graph: { xl: 'V / V', yl: 'I / A', x: w => w.V, y: w => w.I, fit: S => S.comp === 'res', curve: S => S.comp === 'lamp' },
    result(S, F) {
      if (S.comp === 'res') return F ? `<ol class="steps"><li>A straight line through the origin: I ∝ V, so the resistor obeys Ohm's law (at constant temperature).</li><li>Gradient = ΔI ÷ ΔV = ${pl.sf(F.m)} A/V</li><li><b>R = 1 ÷ gradient = ${pl.sf(1 / F.m)} Ω</b></li></ol>` : '';
      const Rs = S.rows.filter(w => w.I).map(w => pl.ohm(w.V, w.I));
      return Rs.length ? `<ol class="steps"><li>A curve, not a straight line: the filament lamp is NOT ohmic.</li><li>As V increases, I increases less and less, so R = V ÷ I increases (from ${pl.sf(Math.min(...Rs))} Ω to ${pl.sf(Math.max(...Rs))} Ω in your table).</li><li>The filament gets hotter, so its resistance rises. The graph is symmetrical when the cell is reversed.</li></ol>` : '';
    },
    chal(lv = 2) {
      if (lv === 1) { const V = TT.pick([2, 4, 6, 12]), I = TT.pick([0.5, 1, 2]), a = V / I; return { q: `A ${V} V supply drives a current of ${f(I, 1)} A through a resistor. What is its resistance?`, a, unit: 'Ω', work: `R = V ÷ I = ${V} ÷ ${f(I, 1)} = ${pl.sf(a)} Ω`, hint: 'R = V ÷ I.' }; }
      if (lv === 3) return hard(
        () => { const R1 = TT.pick([2, 4, 5, 10]), R2 = TT.pick([6, 8, 10, 20]), V = TT.pick([6, 9, 12]), a = V / (R1 + R2); return { q: `Resistors of ${R1} Ω and ${R2} Ω are connected in series to a ${V} V battery. What current flows?`, a, unit: 'A', work: `R = ${R1} + ${R2} = ${R1 + R2} Ω; I = V ÷ R = ${V} ÷ ${R1 + R2} = ${pl.sf(a)} A`, hint: 'In series the resistances add; then I = V ÷ R.' }; },
        () => { const R1 = TT.pick([3, 4, 6, 10]), R2 = TT.pick([6, 12, 15, 20]), a = R1 * R2 / (R1 + R2); return { q: `Resistors of ${R1} Ω and ${R2} Ω are connected in parallel. What is their combined resistance?`, a, unit: 'Ω', work: `1/R = 1/${R1} + 1/${R2}, so R = (${R1} × ${R2}) ÷ (${R1} + ${R2}) = ${pl.sf(a)} Ω`, hint: 'In parallel, 1/R = 1/R₁ + 1/R₂ (the total is less than either one).' }; },
        () => { const R = TT.pick([2, 4, 5, 6]), kl = TT.pick([2, 3, 0.5]), kd = TT.pick([2, 0.5]), a = R * kl / kd ** 2; return { q: `A wire has a resistance of ${R} Ω. A second wire of the same metal is ${{ 2: 'twice as long', 3: 'three times as long', 0.5: 'half as long' }[kl]} and has ${kd === 2 ? 'twice' : 'half'} the diameter. What is its resistance?`, a, unit: 'Ω', work: `R ∝ length ÷ area and area ∝ diameter², so R = ${R} × ${kl} ÷ ${kd}² = ${pl.sf(a)} Ω`, hint: 'Resistance goes up with length and down with cross-sectional area; doubling the diameter makes the area 4 times bigger.' }; });
      if (TT.rint(0, 1)) { const R = TT.pick([4, 5, 8, 10, 20, 25]), g = 1 / R; return { q: `The I–V graph of a resistor is a straight line through the origin with gradient ${pl.sf(g)} A/V (I on the y-axis). Find its resistance.`, a: R, unit: 'Ω', work: `R = 1 ÷ gradient = 1 ÷ ${pl.sf(g)} = ${R} Ω`, hint: 'With I on the y-axis, the gradient is I ÷ V = 1 ÷ R.' }; } const V = TT.pick([1.5, 3.0, 4.5, 6.0, 9.0]), I = TT.pick([0.15, 0.25, 0.3, 0.6]); return { q: `The voltmeter reads ${f(V, 1)} V and the ammeter reads ${f(I, 2)} A. Calculate the resistance of the component.`, a: V / I, unit: 'Ω', work: `R = V ÷ I = ${f(V, 1)} ÷ ${f(I, 2)} = ${pl.sf(V / I)} Ω`, hint: 'R = V ÷ I.' }; }
  };

  const GROUPS = { Measurement: ['inst', 'dens'], Mechanics: ['pend', 'hooke', 'mom'], Thermal: ['shc'], 'Light & waves': ['refr', 'crit', 'sound'], Electricity: ['ohm'] };
  const SEEDS = { inst: 3, dens: 5, pend: 7, hooke: 11, mom: 13, shc: 17, refr: 19, crit: 23, sound: 29, ohm: 31 };
  // ---- Experimental errors a teacher can switch on. Pure: rows in → new rows out (the rows passed in are never changed). ----
  // Challenge for one practical at level lv (1 Easy, 2 Medium, 3 Hard), and the checker the Check button uses.
  pl.makeQ = (id, lv = 2) => L[id].chal(lv);
  pl.checkQ = (ch, v) => Math.abs(v - ch.a) <= (ch.abs ?? Math.abs(ch.a) * 0.015);
  const KIND = pl.errorKinds = { systematic: 'Systematic', random: 'Random', mistake: 'Mistake (anomaly)' };
  const rd = (v, q) => +(Math.round(v / q) * q).toFixed(6);
  const hash = s => { let h = 2166136261; for (let k = 0; k < s.length; k++) h = Math.imul(h ^ s.charCodeAt(k), 16777619); return h >>> 0; };
  // each: change every row (except skipped ones); one: change a single row, picked by a seeded draw so it stays put as rows are added.
  const each = (fn, skip) => (rows, v, R) => rows.map((w, k) => { if (skip?.(w)) return w; const o = { ...w }; fn(o, v, R(k, 0)); return o; });
  const one = (salt, fn, ok = () => true) => (rows, v, R) => {
    let j = -1, b = 2; rows.forEach((w, k) => { const u = R(k, salt)(); if (ok(w) && u < b) { b = u; j = k; } });
    return rows.map((w, k) => { if (k !== j) return w; const o = { ...w }; fn(o, v); return o; });
  };
  const sys = (id, name, sizes, unit, fn, effect, fix, same, skip) => ({ id, name, kind: 'systematic', sizes, unit, all: each(fn, skip), effect, fix, same });
  // Errors every practical has. c: f = measured fields, link = field moved with f[0], sd/q = noise size and resolution,
  // mis = how one reading is misread, u = [field, factor, column] for a wrong unit, p = [field, step, column, decimals] for wrong precision.
  const common = c => [
    { id: 'noise', name: c.nn || 'Random reading errors', kind: 'random', same: 'scatter', sizes: [1, 3], sl: v => v > 1 ? 'large' : 'small',
      all: each((w, v, r) => c.f.forEach((k, n) => { const d = pl.noise(r, c.sd * v); w[k] = rd(w[k] + d, c.q); if (!n && c.link) w[c.link] = rd(w[c.link] + d, c.q); }), c.skip),
      effect: 'Readings fall randomly on both sides of the true value, so the points scatter about the best-fit line. The gradient is still right on average but less reliable.',
      fix: 'Repeat each reading and average; take more readings over a wide range and use a best-fit line.' },
    { id: 'anomaly', name: 'One reading misread (anomaly)', kind: 'mistake', sizes: [1], all: c.anom || one(1, c.mis, w => !c.skip?.(w)),
      effect: 'One reading does not fit the pattern; on a graph it lies far off the line and, if included, pulls the best-fit line and gradient away. Tap Exclude in the table to leave it out.',
      fix: 'Check each reading as you go and repeat any that does not fit the pattern.' },
    ...(c.u ? [{ id: 'units', name: 'One reading written in the wrong unit', kind: 'mistake', sizes: [1],
      all: one(2, w => { w[c.u[0]] *= c.u[1]; w._c = [c.u[2], pl.sf(w[c.u[0]], 3)]; }, w => !c.skip?.(w) && w[c.u[0]] !== 0),
      effect: 'One value is 10, 100 or 1000 times too big or small, so it lands far off the graph.',
      fix: 'Put the unit in the column heading and record every value in that unit.' }] : []),
    { id: 'precision', name: 'One reading recorded to the wrong precision', kind: 'mistake', sizes: [1],
      all: one(3, w => { w[c.p[0]] = rd(w[c.p[0]], c.p[1]); w._c = [c.p[2], f(w[c.p[0]], c.p[3])]; }, w => !c.skip?.(w)),
      effect: 'One value has fewer decimal places than the instrument gives: it is less precise and inconsistent with the rest of the column.',
      fix: 'Record every reading to the precision of the instrument, and the whole column to the same decimal places.' }
  ];
  const LATE = 'The same person starts and stops the watch at a clear signal; time 20 and divide; take the result from the gradient.';
  const ZERO = 'Check the meters read zero before switching on; adjust the zero screw or subtract the zero error.';
  const ET = pl.errorTypes = {
    inst: [sys('zero', 'Zero error not corrected', [-0.04, -0.02, 0.02, 0.04], 'cm or mm', (w, v) => { w.R = r2(w.R + v); }, 'Every object reading is off by the same amount, so the corrected size is wrong by that amount. Averaging repeats does not remove it.', 'Close the jaws (or spindle) with nothing between them, record the zero error and subtract it from every reading.', 'shift', w => w.zero),
      ...common({ f: ['R'], skip: w => w.zero, sd: 0.01, q: 0.01, mis: w => { w.R = r2(w.R + 0.5); }, u: ['R', 10, 1], p: ['R', 0.1, 1, 1] })],
    pend: [{ ...sys('bobtop', 'Length measured to the top of the bob', [0.01, 0.02], 'm', (w, v) => { w.l = +(w.l - v).toFixed(3); }, 'Every l is too short by the bob radius, so the T²–l line shifts sideways and misses the origin. The gradient, and so g, is unchanged.', 'Measure to the centre of the bob: string length + radius (radius from vernier calipers).', 'shift'), sl: v => `radius ${+(v * 100).toFixed(1)} cm` },
      { ...sys('worn', 'Metre rule with a worn end', [0.005, 0.01], 'm', (w, v) => { w.l = +(w.l + v).toFixed(3); }, 'The scale starts a little in from the end, so every l is too long by the same amount: the line shifts sideways, the gradient (g) is unchanged.', 'Measure from a mark on the scale (e.g. 10.0 cm) and subtract, never from the worn end.', 'shift'), sl: v => `scale starts at ${+(v * 100).toFixed(1)} cm` },
      sys('late', 'Stopwatch started late (reaction time)', [0.2, 0.4], 's', (w, v) => { w.t1 = r2(w.t1 - v); w.t2 = r2(w.t2 - v); }, 'Every time is too short by the same amount, so every T² is a little small and the line shifts down. Over 20 oscillations (≈ 28 s) this is under 1 %, so g hardly changes.', 'Start and stop as the bob passes the fiducial mark. ' + LATE, 'shift'),
      { id: 'one', name: 'Timed 1 oscillation (× 20) instead of 20', kind: 'random', same: 'scatter', sizes: [1], all: each((w, v, r) => { w.t1 = r2(w.t1 + pl.noise(r, 2)); w.t2 = r2(w.t2 + pl.noise(r, 2)); }), effect: 'Reaction time (0.1–0.2 s) is over 10 % of one swing, and × 20 multiplies it: the points scatter widely and g is unreliable.', fix: 'Time 20 oscillations and divide by 20; repeat and average.' },
      ...common({ f: ['t1', 't2'], sd: 0.15, q: 0.01, nn: 'Reaction-time scatter', mis: w => { w.t1 = r2(w.t1 * 19 / 20); w.t2 = r2(w.t2 * 19 / 20); }, u: ['l', 100, 0], p: ['t1', 1, 1, 0] })],
    hooke: [sys('parallax', 'Parallax: eye not level with the pointer', [-0.4, 0.4], 'cm', (w, v) => { w.Lr = r2(w.Lr + v); w.x = r2(w.x + v); }, 'The loaded readings are all off by the same amount (the unloaded one was read at eye level), so the points shift sideways together: the line misses the origin, but k from the gradient is (almost) unchanged.', 'Read with your eye level with the pointer; a mirror behind the scale helps.', 'shift', w => w.F === 0),
      { ...sys('limit', 'Spring loaded beyond its limit of proportionality', [4, 3], 'N', (w, v) => { const e = 1.4 * (Math.max(0, w.F - v) ** 1.6 - Math.max(0, w.F - 6) ** 1.6); w.Lr = rd(w.Lr + e, 0.1); w.x = rd(w.x + e, 0.1); }, 'Above the limit the extension grows faster than the load, so the top points curve away. Used in the best-fit line, they make k too small.', 'Use only the straight part of the graph; unload and check the spring returns to its original length.'), sl: v => `limit at ${v} N` },
      ...common({ f: ['x'], link: 'Lr', skip: w => w.F === 0, sd: 0.15, q: 0.1, mis: w => { w.x = r2(w.x + 1); w.Lr = r2(w.Lr + 1); }, u: ['x', 10, 2], p: ['x', 1, 2, 0] })],
    dens: [sys('tare', 'Balance not zeroed (zero error)', [-1, -0.5, 0.5, 1], 'g', (w, v) => { w.m = rd(w.m + v, 0.1); }, 'Every mass is off by the same amount: the m–V line shifts up or down (intercept) but its gradient, the density, is unchanged. ρ = m ÷ V for one stone is wrong, worst for small stones.', 'Check the balance reads 0.0 g (press tare) before weighing.', 'shift'),
      ...common({ f: ['V2'], sd: 0.5, q: 0.5, mis: w => { w.V2 += 3; }, u: ['m', 0.001, 1], p: ['m', 1, 1, 0] })],
    mom: [sys('pivot', 'Rule not pivoted at its centre of gravity', [-1, -0.5, 0.5, 1], 'cm', (w, v) => { w.d1 = rd(w.d1 + v, 0.1); }, "The rule's own weight adds the same extra moment every time, so every d₁ is off by the same amount: the intercept changes, the gradient (M = 50 × gradient) does not. M from one reading is wrong.", 'Balance the rule alone first and put the pivot exactly at that point.', 'shift'),
      ...common({ f: ['d1'], sd: 0.3, q: 0.1, mis: w => { w.d1 = rd(w.d1 + 3, 0.1); }, u: ['d1', 10, 1], p: ['d1', 1, 1, 0] })],
    shc: [{ id: 'loss', name: 'Heat lost to the surroundings (no insulation)', kind: 'systematic', sizes: [1, 2], sl: v => v > 1 ? 'a lot' : 'some',
      all: (rows, v) => { // extra loss h = 0.5v W/°C: each rise becomes rise × (1 − e^−x) ÷ x, x = h t ÷ (m c)
        const z = rows.find(w => w.t === 0), F = pl.fitLine(rows.map(w => [w.t, w.th])), th0 = z ? z.th : F ? F.c : rows[0]?.th;
        return rows.map(w => { const x = 0.5 * v * w.t / (SH.m * SH.c), g = x ? (1 - Math.exp(-x)) / x : 1; return { ...w, th: rd(th0 + (w.th - th0) * g, 0.5) }; });
      },
      effect: 'Some of the energy supplied leaks away, so the temperature rises more slowly and the graph curves over. The gradient is too small, so c = VI ÷ (m × gradient) comes out too BIG.', fix: 'Wrap the block in insulation (lagging); keep the run short or start as far below room temperature as you finish above.' },
      sys('therm', 'Thermometer not calibrated', [-2, -1, 1, 2], '°C', (w, v) => { w.th = rd(w.th + v, 0.5); }, 'Every temperature is off by the same amount: the line shifts up or down but the gradient, and so c, is unchanged. A single temperature is wrong.', 'Check the thermometer in melting ice (0 °C); use temperature CHANGES, which cancel the offset.', 'shift'),
      ...common({ f: ['th'], sd: 0.4, q: 0.5, mis: w => { w.th += 5; }, u: ['t', 1 / 60, 0], p: ['th', 1, 1, 0] })],
    refr: [sys('normal', 'Normal drawn at the wrong angle', [-4, 4], '°', (w, v) => { w.r = Math.round(w.r + pl.snell(w.i + v, NG) - pl.snell(w.i, NG) - v); }, 'Both angles are measured from a tilted line, so i and r are wrong by different amounts: the sin i–sin r line misses the origin and n from the gradient is wrong.', 'Draw the normal with a set square at 90° to the surface of the block.'),
      ...common({ f: ['r'], sd: 0.6, q: 1, nn: 'Pins not in line / ray marked roughly', mis: w => { w.r = 90 - w.r; }, p: ['r', 5, 1, 0] })],
    crit: [sys('aim', 'Ray not aimed at the centre of the flat face', [-2, 2], '°', (w, v) => { w.e = pl.emerge(w.th + v, NG); }, 'The ray bends at the curved face, so the angle at the flat face is not the one recorded: the critical angle found is off by the same amount every time, and n = 1 ÷ sin c is wrong.', 'Mark the centre of the flat face and check the ray enters along a radius (it does not bend at the curved side).'),
      ...common({ f: ['th'], sd: 0.6, q: 0.1, nn: 'Faint grazing ray judged roughly', p: ['th', 1, 0, 0],
        anom: rows => { const j = rows.reduce((b, w, k) => w.e != null && (b < 0 || w.th > rows[b].th) ? k : b, -1); return rows.map((w, k) => k === j ? { ...w, e: null } : w); } })],
    sound: [sys('late', 'Stopwatch started late (reaction time)', [0.2, 0.5], 's', (w, v) => { w.t = r2(w.t - v); }, 'Every time is short by the same amount: the 2d–t line shifts sideways (intercept) but its gradient, the speed, is unchanged. v = 2d ÷ t from one reading is too big.', LATE, 'shift'),
      sys('dist', 'Distance to the wall measured wrongly', [-5, 5], 'm', (w, v) => { w.d += v; }, 'Every distance is off by the same amount: the line shifts up or down but its gradient (the speed) is unchanged. A single v = 2d ÷ t is wrong.', 'Measure d with a long tape from where you stand to the wall, checking the tape starts at 0.', 'shift'),
      { id: 'one', name: 'Timed 1 echo (× 20) instead of 20', kind: 'random', same: 'scatter', sizes: [1], all: each((w, v, r) => { w.t = r2(w.t + pl.noise(r, 1.5)); }), effect: 'Reaction time (≈ 0.2 s) is a big fraction of one echo (≈ 0.3–0.9 s), so the times scatter widely and the speed is unreliable.', fix: 'Time 20 echo intervals and divide by 20; repeat and average.' },
      ...common({ f: ['t'], sd: 0.15, q: 0.01, nn: 'Reaction-time scatter', mis: w => { w.t = r2(w.t + 2); }, p: ['t', 1, 2, 0] })],
    ohm: [sys('zeroA', 'Ammeter zero error', [-0.02, 0.02], 'A', (w, v) => { w.I = rd(w.I + v, 0.001); }, 'Every current is off by the same amount: the I–V line shifts up or down and misses the origin, but its gradient (R = 1 ÷ gradient) is unchanged. R = V ÷ I from one reading is wrong, worst at small currents.', ZERO, 'shift'),
      sys('zeroV', 'Voltmeter zero error', [-0.1, 0.1], 'V', (w, v) => { w.V = rd(w.V + v, 0.01); }, 'Every voltage is off by the same amount: the I–V line shifts sideways and misses the origin, but its gradient (R = 1 ÷ gradient) is unchanged. R = V ÷ I from one reading is wrong.', ZERO, 'shift'),
      ...common({ f: ['I'], sd: 0.004, q: 0.001, mis: w => { w.I = rd(w.I + 0.1, 0.001); }, u: ['I', 1000, 1], p: ['I', 0.1, 1, 1] })]
  };
  pl.errSize = (e, v) => e.sl ? e.sl(v) : `${v > 0 ? '+' : ''}${v} ${e.unit}`.replace('-', '−');
  // errors = { errorId: size }; an error is on when its id is present. Same seed → same readings.
  pl.applyErrors = (id, rows, errors, seed = 1) => {
    const keys = rows.map(w => hash(JSON.stringify(w, (k, v) => k === 'ex' ? undefined : v)));
    const R = (k, salt) => pl.rng((keys[k] ^ Math.imul(seed + 1, 2654435761) ^ Math.imul(salt + 1, 40503)) >>> 0);
    return (ET[id] || []).reduce((out, e) => errors && errors[e.id] != null && errors[e.id] !== false ? e.all(out, +errors[e.id], R) : out, rows);
  };
  // Spot the error: one hidden error (at its biggest size) and four options; only one option can explain the results.
  pl.spot = (id, r = Math.random) => {
    const T = ET[id], e = T[Math.floor(r() * T.length)], big = Math.max(...e.sizes.map(Math.abs)), vs = e.sizes.filter(s => Math.abs(s) === big);
    const shuf = a => { a = [...a]; for (let k = a.length - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)); [a[k], a[j]] = [a[j], a[k]]; } return a; };
    const opts = [e]; shuf(T).forEach(o => { if (opts.length < 4 && !opts.some(p => p === o || (p.same && p.same === o.same))) opts.push(o); });
    return { id: e.id, v: vs[Math.floor(r() * vs.length)], kind: e.kind, opts: shuf(opts).map(o => o.id) };
  };
  pl.points = (def, S) => S.rows.map(w => ({ x: def.graph.x(w), y: def.graph.y(w), out: !!(w.ex || (def.graph.out && def.graph.out(w))) }));
  const on = (v, S) => typeof v === 'function' ? v(S) : v;

  // ---- The bench ----
  TT.tools.physlab = {
    name: 'Physics lab', subject: 'Physics', level: 'Sec 1–4',
    blurb: 'Do the O-level practical experiments on a virtual bench: take readings from real-looking instruments, fill the results table, plot the graph with a best-fit line and gradient, and learn the precautions and sources of error.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches, seeds = { ...SEEDS }, errsBy = {};
      el.innerHTML = `<style>
        .pl-svg{width:100%;display:block;border:1px solid var(--line);border-radius:18px;background:linear-gradient(#fdfdff,#f2f4f9);user-select:none;-webkit-user-select:none}
        .pl-drag{touch-action:none}.pl-svg text{font:700 12px Nunito,system-ui,sans-serif;fill:#16181f}.pl-svg .pl-dim{opacity:.62;font-weight:600}
        .pl-grp{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin:2px 0}.pl-gh{font-weight:800;min-width:8.5em;opacity:.7}
        .pl-tab{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}.pl-tab th,.pl-tab td{padding:5px 8px;border:1px solid var(--line);text-align:center}.pl-tab th{background:var(--soft);font-weight:800}
        .pl-read{font-weight:700;margin:10px 0 6px;min-height:2.6em}.pl-g{margin-top:10px}.pl-card h4{margin:.7em 0 .2em}.pl-card ul,.pl-card ol{margin:.2em 0;padding-left:1.3em}
        .pl-ask{align-items:center}.pl-ask input{max-width:8em}.pl-title{margin:12px 0 6px}
        .pl-badge{display:inline-block;padding:4px 12px;border-radius:999px;background:var(--soft);border:1px solid var(--line);font-weight:700;margin:6px 0}
        .pl-errs summary{min-height:44px;display:flex;align-items:center;cursor:pointer;font-weight:800}.pl-erow{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px}
        .pl-erow label{display:flex;align-items:center;gap:10px;min-height:44px;flex:1 1 15em}.pl-erow input{width:22px;height:22px}.pl-erow select{min-height:44px}
      </style><div id="pl-groups">${Object.entries(GROUPS).map(([g, ids]) => `<div class="pl-grp"><span class="pl-gh">${g}</span><div class="chips">${ids.map(id => `<button class="chip" data-lab="${id}">${L[id].name}</button>`).join('')}</div></div>`).join('')}</div><div id="pl-body"></div>`;
      const body = el.querySelector('#pl-body');
      let run = 0;
      const open = id => {
        const tok = ++run, def = L[id], S = def.init(pl.rng(seeds[id])), E = errsBy[id] = errsBy[id] || {}, ET_ = ET[id];
        S.rows = []; S.still = still; def.prep?.(S);
        if (def.graph) { const a = def.auto(S); S.rows = a.filter((_, k) => k % 2 === 0).slice(0, 3); } // start with a few readings so the graph is not empty
        el.querySelectorAll('[data-lab]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lab === id));
        body.innerHTML = `<h3 class="pl-title">${def.name}</h3><div class="split">
          <div class="panel"><svg id="pl-app" class="pl-svg${def.drag ? ' pl-drag' : ''}" viewBox="0 0 560 380" role="img" aria-label="${def.alt}"></svg>
            <div id="pl-read" class="pl-read" aria-live="polite"></div><div id="pl-ctl">${def.ctl(S)}</div>
            ${def.ask ? `<div class="row pl-ask"><label for="pl-ask" id="pl-askl"></label><input id="pl-ask" inputmode="decimal" autocomplete="off"><button id="pl-askb">Check my reading</button></div><p id="pl-askr" aria-live="polite"></p>` : ''}
            <div class="row"><button class="pri" id="pl-rec">Record reading</button><button id="pl-auto">Auto-fill</button><button id="pl-clr">Clear table</button><button id="pl-new">New apparatus</button></div><p id="pl-msg" class="note" aria-live="polite"></p></div>
          <div class="panel"><b>Results</b> <span id="pl-badge" class="pl-badge">Errors may be switched on — can you spot them?</span><div class="scroll"><table class="pl-tab" id="pl-tab"></table></div>
            ${def.graph ? '<svg id="pl-g" class="pl-svg pl-g" viewBox="0 0 420 300" role="img" aria-label="Graph of the results with a best-fit line"></svg>' : ''}<div id="pl-res"></div>
            <div class="tt-teacher"><details class="pl-errs"><summary>Set errors (teacher)</summary>
              <p class="note">Switch on realistic experimental errors. They change the recorded readings, table and graph. Students only see “Errors may be switched on”.</p>
              ${ET_.map(e => `<div class="pl-erow"><label><input type="checkbox" data-err="${e.id}"${e.id in E ? ' checked' : ''}>${e.name} <small>(${KIND[e.kind]})</small></label>${e.sizes.length > 1 ? `<select data-es="${e.id}" aria-label="Size: ${e.name}">${e.sizes.map(v => `<option value="${v}"${E[e.id] === v ? ' selected' : ''}>${pl.errSize(e, v)}</option>`).join('')}</select>` : ''}</div>`).join('')}
              <div class="row"><button id="pl-eoff">Switch all off</button></div>
              <details class="pl-errs"><summary>What these errors do</summary><p class="note">A <b>systematic</b> error pushes every reading the same way. A constant offset (zero error, parallax, reaction time, a worn rule) moves the line up, down or sideways, changing the intercept but NOT the gradient: values from the gradient (g, k, n, ρ, M, v, R, c) are unaffected, while values from a single reading are off. Repeating does not help; checking the zero, eye level and method does. <b>Random</b> errors scatter points on both sides of the best-fit line; repeating and averaging, and a graph, reduce them. <b>Mistakes</b> give an anomalous point: students tap Exclude in the table to leave it out of the best-fit line.</p>
                <ul>${ET_.map(e => `<li><b>${e.name}</b> (${KIND[e.kind]}): ${e.effect} <i>Reduce it:</i> ${e.fix}</li>`).join('')}</ul></details></details></div></div></div>
          <div class="split"><div class="card pl-card"><b>Aim</b><p>${def.aim}</p><h4>Method</h4><ol>${li(def.method)}</ol><h4>Precautions</h4><ul>${li(def.prec)}</ul><h4>Sources of error</h4><ul>${li(def.err)}</ul><p class="note">${def.see}</p></div>
            <div class="card"><b>Challenge</b><p id="pl-q">Press New challenge.</p><label for="pl-a">Answer</label><input id="pl-a" inputmode="decimal" autocomplete="off">
              <div class="row"><button class="pri" id="pl-cn">New challenge</button>${TT.levelSel('pl')}<button id="pl-cc">Check</button><button id="pl-cs">Show working</button></div><p id="pl-cr" aria-live="polite"></p></div></div>
          <div class="card"><b>Spot the error</b><p>Get a fresh set of results with one hidden experimental error. Study the table and graph: which error caused them, and what kind is it?</p>
            <div class="row"><button class="pri" id="pl-sn">New mystery results</button><button id="pl-se">Back to my results</button></div><div id="pl-sq"></div><p id="pl-sr" aria-live="polite"></p></div>`;
        const $ = k => el.querySelector('#' + k), app = $('pl-app');
        const msg = (t, ok) => { $('pl-msg').textContent = t; $('pl-msg').className = ok == null ? 'note' : ok ? 'ok' : 'bad'; };
        const c = {
          el, $, msg, on: (sel, fn) => el.querySelectorAll('#pl-ctl ' + sel).forEach(b => { b.onclick = () => fn(b); }),
          draw() { app.innerHTML = DEFS + def.svg(S); $('pl-read').innerHTML = def.readout(S); def.sync?.(S, c); if (def.ask) $('pl-askl').textContent = def.ask(S).label; },
          render() {
            // What the student "recorded": the true readings with any switched-on errors (or the mystery error) applied.
            const cols = on(def.cols, S), gx = def.graph ? 1 : 0, V = { ...S, rows: pl.applyErrors(id, S.rows, S.myst ? { [S.myst.id]: S.myst.v } : E, seeds[id]), active: Object.keys(E).concat(S.myst ? [S.myst.id] : []) };
            $('pl-tab').innerHTML = `<tr>${cols.map(h => `<th>${h}</th>`).join('')}${gx ? '<th>On graph</th>' : ''}</tr>` + (V.rows.length ? V.rows.map((w, k) => { const t = def.cells(w, V); if (w._c) t[w._c[0]] = w._c[1]; return `<tr>${t.map(x => `<td>${x}</td>`).join('')}${gx ? `<td><button data-x="${k}" aria-pressed="${!!w.ex}">${w.ex ? 'Put back' : 'Exclude'}</button></td>` : ''}</tr>`; }).join('') : `<tr><td colspan="${cols.length + gx}" class="note">No readings yet: press Record reading.</td></tr>`);
            $('pl-tab').querySelectorAll('[data-x]').forEach(b => { b.onclick = () => { const w = S.rows[+b.dataset.x]; w.ex = !w.ex; c.render(); }; });
            let F = null;
            if (def.graph) { const G = pl.graph(pl.points(def, V), { ...def.graph, fit: on(def.graph.fit, S), curve: on(def.graph.curve, S) }); $('pl-g').innerHTML = G.svg; F = G.fit; }
            $('pl-res').innerHTML = def.result(V, F) || (def.graph ? '<p class="note">Record at least two readings to draw the best-fit line.</p>' : '');
            $('pl-badge').style.display = Object.keys(E).length && !S.myst ? '' : 'none';
            $('pl-se').style.display = S.myst ? '' : 'none';
          },
          refresh() { c.draw(); c.render(); }
        };
        def.bind(S, c);
        $('pl-rec').onclick = () => {
          const res = def.read(S); if (typeof res === 'string') return msg(res, false);
          if (def.key) { S.rows = S.rows.filter(w => def.key(w) !== def.key(res.row)); S.rows.push(res.row); S.rows.sort((a, b) => def.key(a) - def.key(b)); } else S.rows.push(res.row);
          msg(res.note || 'Recorded.', !/parallax|Retake/.test(res.note || '')); c.refresh();
        };
        $('pl-auto').onclick = () => { S.rows = def.auto(S); msg('Table filled with a full set of readings. Try taking some yourself too.'); c.refresh(); };
        $('pl-clr').onclick = () => { S.rows = []; if ('zk' in S) S.zk = null; msg('Table cleared.'); c.refresh(); };
        $('pl-new').onclick = () => { seeds[id]++; open(id); };
        if (def.ask) $('pl-askb').onclick = () => {
          const a = def.ask(S), v = num($('pl-ask').value), r = $('pl-askr');
          if (isNaN(v)) { r.className = 'bad'; r.textContent = 'Type a number first.'; return; }
          const ok = Math.abs(v - a.v) <= a.tol + 1e-9; r.className = ok ? 'ok' : 'bad'; r.textContent = ok ? `Correct: ${a.show}.` : `Not quite. ${a.hint}`;
        };
        // Challenge
        let ch = null;
        $('pl-cn').onclick = () => { ch = def.chal(TT.level('pl')); $('pl-q').textContent = ch.q; $('pl-a').value = ''; $('pl-cr').textContent = ''; };
        $('pl-cc').onclick = () => {
          if (!ch) return; const v = num($('pl-a').value), r = $('pl-cr');
          const ok = pl.checkQ(ch, v);
          r.className = ok ? 'ok' : 'bad'; r.textContent = isNaN(v) ? 'Type a number first.' : ok ? `Correct: ${pl.sf(ch.a)} ${ch.unit}. ${ch.work}` : `Not yet. ${ch.hint}`;
        };
        // Teacher: set errors
        const setErrs = () => { el.querySelectorAll('[data-err]').forEach(b => { const e = ET_.find(o => o.id === b.dataset.err), s = el.querySelector(`[data-es="${e.id}"]`); if (b.checked) E[e.id] = s ? +s.value : e.sizes[0]; else delete E[e.id]; }); c.render(); };
        el.querySelectorAll('[data-err],[data-es]').forEach(i => { i.onchange = setErrs; });
        $('pl-eoff').onclick = () => { el.querySelectorAll('[data-err]').forEach(b => { b.checked = false; }); setErrs(); };
        // Spot the error
        let sp = {};
        $('pl-sn').onclick = () => {
          if (!S.myst) S.saved = S.rows;
          S.myst = pl.spot(id); S.rows = def.auto(S); sp = {};
          $('pl-sq').innerHTML = `<p>Which error caused these results?</p><div class="row" role="group" aria-label="Which error">${S.myst.opts.map(o => `<button data-so="${o}">${ET_.find(e => e.id === o).name}</button>`).join('')}</div>
            <p>What kind of error is it?</p><div class="seg" role="group" aria-label="Kind of error">${Object.entries(KIND).map(([k, t]) => `<button data-sk="${k}">${t}</button>`).join('')}</div><div class="row"><button class="pri" id="pl-sc">Check</button></div>`;
          $('pl-sq').querySelectorAll('[data-so],[data-sk]').forEach(b => { b.onclick = () => { const k = b.dataset.so ? 'so' : 'sk'; $('pl-sq').querySelectorAll(`[data-${k}]`).forEach(x => x.setAttribute('aria-pressed', x === b)); sp[k] = b.dataset[k]; }; });
          $('pl-sc').onclick = () => {
            const r = $('pl-sr'), e = ET_.find(o => o.id === S.myst.id);
            if (!sp.so || !sp.sk) { r.className = 'bad'; r.textContent = 'Choose an error and a kind first.'; return; }
            const a = sp.so === e.id, b = sp.sk === e.kind;
            r.className = a && b ? 'ok' : 'bad';
            r.textContent = `${a ? 'Right error' : 'Not that one'}: it was “${e.name}”${e.sizes.length > 1 ? ` (${pl.errSize(e, S.myst.v)})` : ''}. ${b ? 'Right kind' : 'Not that kind'}: it is ${KIND[e.kind].toLowerCase()}. ${e.effect} How to reduce it: ${e.fix}`;
          };
          $('pl-sr').textContent = ''; msg('Mystery results loaded: one experimental error is hidden in them.'); c.render();
        };
        $('pl-se').onclick = () => { S.rows = S.saved || []; S.myst = null; $('pl-sq').innerHTML = ''; $('pl-sr').textContent = ''; msg('Back to your own results.'); c.render(); };
        $('pl-cs').onclick = () => { if (!ch) return; $('pl-cr').className = 'note'; $('pl-cr').textContent = `${ch.work} (answer ${pl.sf(ch.a)} ${ch.unit})`; };
        // Dragging on the apparatus
        if (def.drag) {
          let dragging = false;
          const pt = e => { const p = app.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(app.getScreenCTM().inverse()); };
          app.addEventListener('pointerdown', e => { if (def.drag(S, pt(e), 'down')) { dragging = true; app.setPointerCapture(e.pointerId); e.preventDefault(); def.drag(S, pt(e), 'move'); c.draw(); } });
          app.addEventListener('pointermove', e => { if (dragging) { def.drag(S, pt(e), 'move'); c.draw(); } });
          const up = () => { dragging = false; }; app.addEventListener('pointerup', up); app.addEventListener('pointercancel', up);
        }
        // Animation loop: stops when the tool leaves the page or another practical opens.
        if (def.tick) { let last = 0; const go = TT.frame(now => { if (!el.isConnected || tok !== run) return; const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; if (def.tick(S, dt)) c.draw(); requestAnimationFrame(go); }); requestAnimationFrame(go); }
        c.refresh();
      };
      el.querySelectorAll('[data-lab]').forEach(b => b.onclick = () => open(b.dataset.lab));
      open('inst');
    }
  };

  // Printable worksheet question (worksheet.js): a random practical each time; number and unit, then the working.
  const wsNum = (q, x) => { const m = q.match(/to (\d) (d\.p|s\.f)\./), v = m ? (m[2] === 'd.p' ? (+x).toFixed(m[1]) : String(+(+x).toPrecision(m[1]))) : String(+(+x).toPrecision(4)); return v.replace(/^-/, '−'); }; // keep the rounding the question asks for
  TT.qmakers.physlab = { make: lv => { const c = pl.makeQ(TT.pick(Object.keys(L)), lv); return { q: c.q, a: `${wsNum(c.q, c.a)} ${c.unit}`.trim() + ' — ' + c.work }; } };
})(globalThis.TT = globalThis.TT || {});
