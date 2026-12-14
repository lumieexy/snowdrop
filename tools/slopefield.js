(TT => {
  // ---- Pure logic (TT.sf), tested by checks/slopefield.js ----
  const n4 = v => { if (!isFinite(v)) return '—'; if (Math.abs(v) < 1e-10) v = 0; const x = +(+v).toPrecision(4); return (x < 0 ? '−' : '') + Math.abs(x); };
  // "+ 3" / "− 3" for writing a number after another term.
  const pm = v => (v < 0 ? '− ' : '+ ') + n4(Math.abs(v));
  const ex = v => `e^(${v === 1 ? '' : v === -1 ? '−' : n4(v)}x)`;
  // A coefficient in front of e^…: 1 and −1 are not written.
  const co = v => n4(v) === '1' ? '' : n4(v) === '−1' ? '−' : n4(v) + ' ';
  const sf = TT.sf = {
    // Runge–Kutta 4 from (x0, y0) to x1 in steps of about h; stops when y leaves ±lim or is undefined.
    rk4: (f, x0, y0, x1, h, lim = 1e6) => {
      const n = Math.max(1, Math.ceil(Math.abs(x1 - x0) / h)), d = (x1 - x0) / n, out = [[x0, y0]]; let x = x0, y = y0;
      for (let i = 0; i < n; i++) {
        const k1 = f(x, y), k2 = f(x + d / 2, y + d * k1 / 2), k3 = f(x + d / 2, y + d * k2 / 2), k4 = f(x + d, y + d * k3);
        y += d * (k1 + 2 * k2 + 2 * k3 + k4) / 6; x += d;
        if (!isFinite(y) || Math.abs(y) > lim) break;
        out.push([x, y]);
      }
      return out;
    },
    // p = parameter values. sol(p, x0, y0) → { y: x => …, text, work: [[say, maths]] }. eq(p) = lines that are solutions on their own.
    eqs: [
      { id: 'ky', t: 'dy/dx = ky', name: 'Growth / decay', f: (x, y, p) => p.k * y, ps: [['k', 'k', -1, 1, 0.1, 0.5]], start: [0, 1],
        win: () => [-4, 4, -6, 6], eq: () => [() => 0],
        // k = 0: e^(0x) = 1, so write y = A rather than "A e^(0x)".
        gen: p => n4(p.k) === '0' ? 'y = A' : `y = A ${ex(p.k)}`,
        sol: (p, x0, y0) => { const A = y0 * Math.exp(-p.k * x0), k0 = n4(p.k) === '0'; return { y: x => A * Math.exp(p.k * x), text: k0 ? `y = ${n4(A)}` : `y = ${co(A)}${ex(p.k)}`,
          work: [['Separate the variables', '∫ (1/y) dy = ∫ k dx'], ['Integrate', 'ln|y| = kx + c'], ['So y = Ae^(kx), where A = ±eᶜ (or 0)', k0 ? 'k = 0, so y = A (a constant)' : `y = A ${ex(p.k)}`], [`Put in (${n4(x0)}, ${n4(y0)})`, k0 ? `A = ${n4(y0)}` : `A = ${n4(y0)} e^(${n4(-p.k * x0)}) = ${n4(A)}`]] }; } },
      { id: 'cool', t: 'dy/dx = k(A − y)', name: 'Newton’s law of cooling', note: 'Typical values: a cup of tea at 90 °C in a room at A = 25 °C, k = 0.1 per minute. y is the temperature, x the time.',
        f: (x, y, p) => p.k * (p.A - y), ps: [['k', 'k (per minute)', 0.02, 0.5, 0.01, 0.1], ['A', 'Room temperature A', 0, 60, 1, 25]], start: [0, 90],
        win: () => [0, 60, 0, 100], eq: p => [() => p.A],
        gen: p => `y = ${n4(p.A)} − B ${ex(-p.k)}`,
        sol: (p, x0, y0) => { const B = (p.A - y0) * Math.exp(p.k * x0); return { y: x => p.A - B * Math.exp(-p.k * x), text: `y = ${n4(p.A)} ${pm(-B).replace(/ 1$/, '')} ${ex(-p.k)}`,
          work: [['Separate the variables', '∫ 1/(A − y) dy = ∫ k dx'], ['Integrate (watch the minus sign)', '−ln|A − y| = kx + c'], ['So A − y = Be^(−kx)', `y = ${n4(p.A)} − B ${ex(-p.k)}`], [`Put in (${n4(x0)}, ${n4(y0)})`, `B = (${n4(p.A)} − ${n4(y0)}) e^(${n4(p.k * x0)}) = ${n4(B)}`], ['As x → ∞, e^(−kx) → 0, so y → A: it settles at room temperature', '']] }; } },
      { id: 'logistic', t: 'dy/dx = ky(1 − y/N)', name: 'Logistic growth', note: 'Typical values: k = 1, carrying capacity N = 10 (e.g. thousands of fish in a lake).',
        f: (x, y, p) => p.k * y * (1 - y / p.N), ps: [['k', 'k', 0.2, 2, 0.1, 1], ['N', 'Carrying capacity N', 2, 20, 1, 10]], start: [0, 1],
        win: p => [-2, 10, -0.3 * p.N, 1.4 * p.N], eq: p => [() => 0, () => p.N],
        gen: p => `y = ${n4(p.N)} / (1 + B ${ex(-p.k)})`,
        sol: (p, x0, y0) => {
          const head = [['Separate the variables', '∫ N / (y(N − y)) dy = ∫ k dx'], ['Partial fractions: N/(y(N − y)) = 1/y + 1/(N − y)', 'ln|y| − ln|N − y| = kx + c'], ['Make y the subject', `y = N / (1 + Be^(−kx)) = ${n4(p.N)} / (1 + B ${ex(-p.k)})`]];
          if (y0 === 0) return { y: () => 0, text: 'y = 0', work: [...head, ['Starting at y = 0: nothing grows. y = 0 is an equilibrium', 'y = 0']] };
          const B = (p.N / y0 - 1) * Math.exp(p.k * x0);
          return { y: x => p.N / (1 + B * Math.exp(-p.k * x)), text: `y = ${n4(p.N)} / (1 ${pm(B)} ${ex(-p.k)})`,
            work: [...head, [`Put in (${n4(x0)}, ${n4(y0)})`, `B = (${n4(p.N)}/${n4(y0)} − 1) e^(${n4(p.k * x0)}) = ${n4(B)}`], y0 < 0 ? ['A negative population is outside the model: the curve runs off to −∞', ''] : ['As x → ∞, y → N: the population levels off at the carrying capacity', '']] };
        } },
      { id: 'xy', t: 'dy/dx = x − y', name: 'Needs a substitution', f: (x, y) => x - y, ps: [], start: [0, 2],
        win: () => [-3, 5, -4, 6], eq: () => [x => x - 1],
        gen: () => 'y = x − 1 + Ce^(−x)',
        sol: (p, x0, y0) => { const C = (y0 - x0 + 1) * Math.exp(x0); return { y: x => x - 1 + C * Math.exp(-x), text: `y = x − 1 ${pm(C)} e^(−x)`,
          work: [['This cannot be separated as it is. The question will give a substitution: u = x − y', 'du/dx = 1 − dy/dx = 1 − u'], ['Now separate', '∫ 1/(1 − u) du = ∫ dx  ⇒  −ln|1 − u| = x + c'], ['So 1 − u = Ce^(−x); put u = x − y back', 'y = x − 1 + Ce^(−x)'], [`Put in (${n4(x0)}, ${n4(y0)})`, `C = (${n4(y0)} − ${n4(x0)} + 1) e^(${n4(x0)}) = ${n4(C)}`], ['Every curve gets closer to the line y = x − 1 (dashed) as x grows', '']] }; } },
      { id: 'sin', t: 'dy/dx = sin x', name: 'Integrate directly', f: x => Math.sin(x), ps: [], start: [0, 0],
        win: () => [-7, 7, -4, 4], eq: () => [],
        gen: () => 'y = −cos x + C',
        sol: (p, x0, y0) => { const C = y0 + Math.cos(x0); return { y: x => -Math.cos(x) + C, text: `y = −cos x ${pm(C)}`,
          work: [['dy/dx depends on x only, so integrate both sides', 'y = ∫ sin x dx = −cos x + C'], [`Put in (${n4(x0)}, ${n4(y0)})`, `C = ${n4(y0)} + cos(${n4(x0)}) = ${n4(C)}`], ['Every solution is the same wave shifted up or down: the field looks the same along each vertical line', '']] }; } },
    ],
  };
  sf.n4 = n4;
  // ---- Challenge questions. tol: allowed error for exact answers; otherwise to 3 s.f. or better ----
  const s3 = v => (Math.abs(v) >= 100 ? String(+(+v).toPrecision(3)) : (+v).toPrecision(3)).replace('-', '−'), cf = v => co(v).trim();
  sf.hard = {
    // Cooling with k unknown: find k from one reading, then predict.
    coolPredict: (T0, A, T1, t1, t2) => { const k = Math.log((T0 - A) / (T1 - A)) / t1, T = A + (T0 - A) * Math.exp(-k * t2); return { q: `A drink cools by Newton's law, dθ/dt = −k(θ − ${A}), in a room at ${A} °C. It is ${T0} °C at t = 0 and ${T1} °C after ${t1} minutes. Find its temperature after ${t2} minutes, to 3 s.f.`, ans: T,
      how: `θ = ${A} + ${T0 - A}e^(−kt). ${T1 - A} = ${T0 - A}e^(−${t1}k) ⇒ k = ln(${T0 - A}/${T1 - A}) ÷ ${t1} = ${n4(k)}; θ(${t2}) = ${A} + ${T0 - A}e^(−${n4(k)}×${t2}) = ${s3(T)}` }; },
    // Cooling: time to reach a temperature.
    coolTime: (T0, A, T1, t1, Tt) => { const k = Math.log((T0 - A) / (T1 - A)) / t1, t = Math.log((T0 - A) / (Tt - A)) / k; return { q: `By Newton's law of cooling, dθ/dt = −k(θ − ${A}). A pie is ${T0} °C at t = 0 and ${T1} °C after ${t1} minutes. How many minutes after t = 0 is it ${Tt} °C? Give your answer to 3 s.f.`, ans: t,
      how: `θ = ${A} + ${T0 - A}e^(−kt), k = ln(${T0 - A}/${T1 - A}) ÷ ${t1} = ${n4(k)}. ${Tt - A} = ${T0 - A}e^(−kt) ⇒ t = ln(${T0 - A}/${Tt - A}) ÷ k = ${s3(t)}` }; },
    // Logistic: when is the population half the carrying capacity?
    logisticHalf: (k, N, y0) => { const B = N / y0 - 1, x = Math.log(B) / k; return { q: `A population P (thousands) satisfies dP/dt = ${n4(k)}P(1 − P/${N}), with P = ${y0} when t = 0. Find the time when P = ${N / 2}, to 3 s.f.`, ans: x,
      how: `P = ${N}/(1 + Be^(−${n4(k)}t)), B = ${N}/${y0} − 1 = ${n4(B)}. P = ${N / 2} when Be^(−${n4(k)}t) = 1, t = ln ${n4(B)} ÷ ${n4(k)} = ${s3(x)}` }; },
    // Substitution u = x − y.
    subst: (y0, x1) => { const y = x1 - 1 + (y0 + 1) * Math.exp(-x1); return { q: `Use the substitution u = x − y to solve dy/dx = x − y, given y = ${n4(y0)} when x = 0. Find y when x = ${x1}, to 3 s.f.`, ans: y,
      how: `du/dx = 1 − u ⇒ y = x − 1 + Ce^(−x); x = 0: C = ${n4(y0 + 1)}; y(${x1}) = ${x1} − 1 ${y0 + 1 < 0 ? '−' : '+'} ${n4(Math.abs(y0 + 1))}e^(−${x1}) = ${s3(y)}` }; },
    // Separable dy/dx = x/y with y > 0: y² = x² + c.
    sepXY: (y0, x1) => { const y = Math.sqrt(x1 * x1 + y0 * y0); return { q: `Solve dy/dx = x/y, given y = ${y0} when x = 0 (y > 0). Find y when x = ${x1}.`, ans: y, tol: 1e-6,
      how: `∫ y dy = ∫ x dx ⇒ y²/2 = x²/2 + c ⇒ y² = x² + ${y0 * y0}; y(${x1}) = √(${x1 * x1 + y0 * y0}) = ${n4(y)}` }; },
  };
  sf.makeQ = level => {
    const k = TT.rint(0, level === 3 ? 4 : 1);
    if (level === 1) {
      const c = TT.rint(-5, 10), x1 = TT.rint(1, 5);
      if (k) { const a = TT.pick([2, 4, 6, -2]), b = TT.pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]), y = a / 2 * x1 * x1 + b * x1 + c; return { q: `dy/dx = ${n4(a)}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}, and y = ${n4(c)} when x = 0. Find y when x = ${x1}.`, ans: y, tol: 1e-6, how: `Integrate: y = ${cf(a / 2)}x² ${b < 0 ? '−' : '+'} ${cf(Math.abs(b))}x + C, C = ${n4(c)}; y(${x1}) = ${n4(y)}` }; }
      return { q: `dy/dx = 6x², and y = ${n4(c)} when x = 1. Find y when x = ${x1 + 1}.`, ans: 2 * (x1 + 1) ** 3 + c - 2, tol: 1e-6, how: `y = 2x³ + C; 2 + C = ${n4(c)} ⇒ C = ${n4(c - 2)}; y(${x1 + 1}) = ${n4(2 * (x1 + 1) ** 3 + c - 2)}` };
    }
    if (level === 3) {
      const H = sf.hard, A = TT.rint(15, 30), T0 = A + TT.rint(40, 70), T1 = A + Math.round((T0 - A) * TT.rint(40, 80) / 100), t1 = TT.rint(3, 10);
      if (k === 0) return H.coolPredict(T0, A, T1, t1, t1 + TT.rint(2, 15));
      if (k === 1) return H.coolTime(T0, A, T1, t1, A + TT.rint(3, Math.max(4, T1 - A - 2)));
      if (k === 2) { const N = TT.rint(5, 20) * 2; return H.logisticHalf(TT.pick([0.2, 0.3, 0.4, 0.5, 0.8, 1]), N, TT.rint(1, N / 2 - 1)); }
      if (k === 3) return H.subst(TT.rint(-4, 6), TT.pick([1, 2, 3, 0.5, 1.5]));
      const [y0, x1] = TT.pick([[3, 4], [4, 3], [5, 12], [12, 5], [6, 8], [8, 6], [8, 15], [7, 24]]); return H.sepXY(y0, x1);
    }
    if (k) { const y0 = TT.rint(2, 20), r = TT.pick([0.1, 0.2, 0.3, 0.5, -0.2, -0.4]), x1 = TT.rint(2, 8), y = y0 * Math.exp(r * x1); return { q: `dy/dx = ${n4(r)}y and y = ${y0} when x = 0. Find y when x = ${x1}, to 3 s.f.`, ans: y, how: `y = ${y0}e^(${n4(r)}x), so y(${x1}) = ${y0}e^(${n4(r * x1)}) = ${s3(y)}` }; }
    const A = TT.rint(15, 30), T0 = A + TT.rint(40, 70), kk = TT.pick([0.05, 0.08, 0.1, 0.15]), t = TT.rint(3, 20), T = A + (T0 - A) * Math.exp(-kk * t);
    return { q: `dθ/dt = −${kk}(θ − ${A}), θ = ${T0} when t = 0. Find θ when t = ${t}, to 3 s.f.`, ans: T, how: `θ = ${A} + ${T0 - A}e^(−${kk}t), so θ(${t}) = ${A} + ${T0 - A}e^(${n4(-kk * t)}) = ${s3(T)}` };
  };
  // The Check button's test: a decimal or fraction, exact (within tol) or to 3 s.f. or better.
  sf.accept = (ch, text) => {
    const t = String(text).replace(/[−–]/g, '-').replace(/\s/g, ''), m = t.match(/^(-?\d*\.?\d+)\/(\d*\.?\d+)$/), x = m ? m[1] / m[2] : /^-?\d*\.?\d+$/.test(t) ? +t : NaN;
    const near = y => Math.abs(x - y) <= Math.abs(ch.ans) * 0.002 + 1e-9; return isFinite(x) && (Math.abs(x - ch.ans) <= (ch.tol || 0) || near(+ch.ans.toPrecision(3)) || near(ch.ans));
  };

  TT.tools.slopefield = {
    name: 'Differential equations', subject: 'Mathematics', level: 'JC1–2',
    blurb: 'See the slope field of dy/dx = f(x, y), tap to start a solution curve, and get the general and particular solutions with the working.',
    mount(el) {
      const s = { e: 0, p: {}, pts: [] };
      el.innerHTML = `<style>
        .sf-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink);touch-action:none;cursor:crosshair}
        .sf-svg .ax{stroke:currentColor;stroke-width:1.5;opacity:.6}.sf-svg .gd{stroke:currentColor;opacity:.08}.sf-svg .sl{stroke:currentColor;stroke-width:1.6;opacity:.45;stroke-linecap:round}
        .sf-svg .cv{fill:none;stroke:var(--blue);stroke-width:3}.sf-svg .cv.now{stroke:var(--red)}.sf-svg .eqm{stroke:var(--ok);stroke-width:2;stroke-dasharray:6 5}
      </style>
      <div class="split"><div><svg id="sf-s" class="sf-svg" viewBox="0 0 400 320" role="img" aria-label="Slope field. Tap to start a solution curve."></svg>
        <p class="note">Tap the field to start a solution curve there.</p><p class="big" id="sf-big" aria-live="polite"></p></div>
      <div class="panel">
        <div class="row chips">${sf.eqs.map((q, i) => `<button class="chip" data-e="${i}">${q.t}</button>`).join('')}</div>
        <div id="sf-ctl"></div>
        <div class="row"><button id="sf-clr">Clear curves</button></div>
        <ol class="steps" id="sf-w"></ol>
        <div class="card"><b>Challenge</b><p id="sf-cq">Press New challenge.</p><label for="sf-ca">Answer</label><input id="sf-ca" inputmode="decimal" autocomplete="off">
          <div class="row"><button class="pri" id="sf-cnew">New challenge</button>${TT.levelSel('sf')}<button id="sf-cchk">Check</button></div><p id="sf-cr" aria-live="polite"></p><p class="note tt-teacher" id="sf-ct"></p></div>
      </div></div>`;
      const $ = id => el.querySelector('#' + id), svg = $('sf-s');
      const E = () => sf.eqs[s.e];
      let W = [0, 1, 0, 1];
      const X = x => (x - W[0]) / (W[1] - W[0]) * 400, Y = y => 320 - (y - W[2]) / (W[3] - W[2]) * 320;
      const pick = e => {
        s.e = e; const q = E(); s.p = Object.fromEntries(q.ps.map(r => [r[0], r[5]])); s.pts = [q.start.slice()];
        el.querySelectorAll('[data-e]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.e === e));
        $('sf-ctl').innerHTML = `<p><b>${q.name}</b></p>` + (q.note ? `<p class="note">${q.note}</p>` : '') +
          q.ps.map(([k, l, mn, mx, st]) => `<label for="sf-${k}">${l} = <b id="sf-${k}v">${n4(s.p[k])}</b></label><input type="range" id="sf-${k}" min="${mn}" max="${mx}" step="${st}" value="${s.p[k]}">`).join('');
        q.ps.forEach(([k]) => $('sf-' + k).oninput = e => { s.p[k] = +e.target.value; $('sf-' + k + 'v').textContent = n4(s.p[k]); draw(); });
        draw();
      };
      const draw = () => {
        const q = E(), p = s.p, f = (x, y) => q.f(x, y, p); W = q.win(p);
        const tick = v => { const raw = v / 8, m = Math.pow(10, Math.floor(Math.log10(raw))); return [1, 2, 5, 10].map(k => k * m).find(k => k >= raw); };
        const tx = tick(W[1] - W[0]), ty = tick(W[3] - W[2]); let g = '';
        for (let v = Math.ceil(W[0] / tx) * tx; v <= W[1]; v += tx) g += `<line class="gd" x1="${X(v)}" x2="${X(v)}" y1="0" y2="320"/>` + (Math.abs(v) > 1e-9 && X(v) > 12 && X(v) < 388 ? `<text class="lbl" x="${X(v)}" y="${Math.min(314, Math.max(14, Y(0) + 15))}" style="font-size:11px">${n4(v)}</text>` : '');
        for (let v = Math.ceil(W[2] / ty) * ty; v <= W[3]; v += ty) g += `<line class="gd" y1="${Y(v)}" y2="${Y(v)}" x1="0" x2="400"/>` + (Math.abs(v) > 1e-9 && Y(v) > 12 && Y(v) < 308 ? `<text class="lbl" y="${Y(v) + 4}" x="${Math.min(388, Math.max(14, X(0) - 14))}" style="font-size:11px">${n4(v)}</text>` : '');
        g += `<line class="ax" x1="0" x2="400" y1="${Y(0)}" y2="${Y(0)}"/><line class="ax" y1="0" y2="320" x1="${X(0)}" x2="${X(0)}"/>`;
        // Slope marks: direction (1, f) in screen units, fixed length.
        const sx = 400 / (W[1] - W[0]), sy = 320 / (W[3] - W[2]);
        for (let i = 0; i < 21; i++) for (let j = 0; j < 17; j++) {
          const x = W[0] + (W[1] - W[0]) * (i + 0.5) / 21, y = W[2] + (W[3] - W[2]) * (j + 0.5) / 17, m = f(x, y); if (!isFinite(m)) continue;
          const dx = sx, dy = -m * sy, L = Math.hypot(dx, dy), u = 7 * dx / L, v = 7 * dy / L;
          g += `<line class="sl" x1="${(X(x) - u).toFixed(1)}" y1="${(Y(y) - v).toFixed(1)}" x2="${(X(x) + u).toFixed(1)}" y2="${(Y(y) + v).toFixed(1)}"/>`;
        }
        q.eq(p).forEach(h => g += `<line class="eqm" x1="0" x2="400" y1="${Y(h(W[0])).toFixed(1)}" y2="${Y(h(W[1])).toFixed(1)}"/>`);
        const lim = 10 * (W[3] - W[2]) + Math.abs(W[2]) + Math.abs(W[3]), h = (W[1] - W[0]) / 400;
        s.pts.forEach(([x0, y0], i) => {
          const path = [...sf.rk4(f, x0, y0, W[0], h, lim).reverse(), ...sf.rk4(f, x0, y0, W[1], h, lim).slice(1)];
          const d = path.map(([x, y], k) => (k ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Math.max(-2000, Math.min(2000, Y(y))).toFixed(1)).join('');
          const now = i === s.pts.length - 1;
          g += `<path class="cv${now ? ' now' : ''}" d="${d}"/><circle cx="${X(x0)}" cy="${Y(y0)}" r="${now ? 8 : 5}" style="fill:${now ? 'var(--sun)' : 'var(--blue)'};stroke:#14161f;stroke-width:2"/>`;
        });
        svg.innerHTML = g;
        const st = [['The general solution has one arbitrary constant: a whole family of curves', q.gen(p)]];
        const last = s.pts[s.pts.length - 1];
        if (last) {
          const r = q.sol(p, last[0], last[1]);
          st.push(...r.work);
          const xc = last[0] + (W[1] - W[0]) / 4, yr = r.y(xc), yn = sf.rk4(f, last[0], last[1], xc, h / 4, Infinity).pop();
          if (isFinite(yr) && Math.abs(yn[0] - xc) < 1e-9) st.push(['Check: the curve drawn by stepping along the slopes (Runge–Kutta) agrees with the formula', `at x = ${n4(xc)}: formula ${n4(yr)}, steps ${n4(yn[1])}`]);
          $('sf-big').textContent = 'Particular solution: ' + r.text;
        } else $('sf-big').textContent = 'General solution: ' + q.gen(p);
        if (q.eq(p).length) st.push([q.id === 'xy' ? 'Dashed line: y = x − 1 is itself a solution (C = 0)' : 'Dashed lines: where dy/dx = 0 everywhere along a line, that line is a solution on its own (an equilibrium)', '']);
        $('sf-w').innerHTML = st.map(([t, x]) => `<li>${TT.esc(t)}${x ? `<code style="white-space:pre-line">${TT.esc(x)}</code>` : ''}</li>`).join('');
      };
      svg.onpointerdown = e => {
        const b = svg.getBoundingClientRect(), x = W[0] + (e.clientX - b.left) / b.width * (W[1] - W[0]), y = W[3] - (e.clientY - b.top) / b.height * (W[3] - W[2]);
        const rx = Math.pow(10, Math.floor(Math.log10((W[1] - W[0]) / 40))), ry = Math.pow(10, Math.floor(Math.log10((W[3] - W[2]) / 40)));
        s.pts.push([+(Math.round(x / rx) * rx).toFixed(6), +(Math.round(y / ry) * ry).toFixed(6)]); if (s.pts.length > 6) s.pts.shift();
        draw();
      };
      el.querySelectorAll('[data-e]').forEach(b => b.onclick = () => pick(+b.dataset.e));
      $('sf-clr').onclick = () => { s.pts = []; draw(); };
      let ch = null;
      $('sf-cnew').onclick = () => { ch = sf.makeQ(TT.level('sf')); $('sf-cq').textContent = ch.q; $('sf-ca').value = ''; $('sf-cr').textContent = ''; $('sf-ct').textContent = 'Teacher: ' + ch.how; };
      $('sf-cchk').onclick = () => {
        if (!ch) return; const ok = sf.accept(ch, $('sf-ca').value);
        $('sf-cr').className = ok ? 'ok' : 'bad'; $('sf-cr').textContent = ok ? 'Correct! ' + ch.how : 'Not yet. Separate the variables (or use the substitution), integrate, then put in the starting values to find the constant.';
      };
      pick(0);
    }
  };
  // Printable worksheet question: the Challenge question is already plain text; the answer key gets the value plus the teacher's working.
  TT.qmakers.slopefield = {
    make(level) {
      const c = TT.sf.makeQ(level), v = c.ans, r = +v.toPrecision(12);
      const s = /0.1°/.test(c.q) ? v.toFixed(1) + '°' : Number.isInteger(r) ? String(r) : !/s.f./.test(c.q) ? String(+v.toPrecision(6)) : Math.abs(v) < 1e-4 ? v.toExponential(2) : Math.abs(v) >= 1000 ? String(+v.toPrecision(3)) : v.toPrecision(3);
      return { q: c.q, a: s.replace(/-/g, '−') + ' — ' + c.how };
    }
  };
})(globalThis.TT = globalThis.TT || {});
