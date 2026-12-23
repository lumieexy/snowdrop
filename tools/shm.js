(TT => {
  // ---- Pure logic, SI units. x(0) = A and v(0) = 0 throughout. γ is the damping constant in x″ + 2γx′ + ω₀²x = 0. ----
  const shm = TT.shm = {
    g: 9.81,
    omegaSpring: (k, m) => Math.sqrt(k / m),
    omegaPendulum: (L, g = shm.g) => Math.sqrt(g / L),
    x: (A, w, t) => A * Math.cos(w * t),
    v: (A, w, t) => -A * w * Math.sin(w * t),
    a: (A, w, t) => -A * w * w * Math.cos(w * t),
    speedAt: (A, w, x) => w * Math.sqrt(Math.max(0, A * A - x * x)),
    KE: (m, A, w, x) => 0.5 * m * w * w * (A * A - x * x),
    PE: (m, w, x) => 0.5 * m * w * w * x * x,
    total: (m, A, w) => 0.5 * m * w * w * A * A,
    // Damped displacement; ζ = γ/ω₀ < 1 light, = 1 critical, > 1 heavy.
    damped: (A, w0, gam, t) => {
      const z = gam / w0;
      if (Math.abs(z - 1) < 1e-9) return A * Math.exp(-gam * t) * (1 + gam * t);
      if (z < 1) { const wd = Math.sqrt(w0 * w0 - gam * gam); return A * Math.exp(-gam * t) * (Math.cos(wd * t) + gam / wd * Math.sin(wd * t)); }
      const q = Math.sqrt(gam * gam - w0 * w0), r1 = -gam + q, r2 = -gam - q;
      return A / (r1 - r2) * (r1 * Math.exp(r2 * t) - r2 * Math.exp(r1 * t));
    },
    // Steady-state amplitude when driven by F₀ cos ωt.
    driven: (F0, m, w0, gam, w) => F0 / m / Math.sqrt((w0 * w0 - w * w) ** 2 + (2 * gam * w) ** 2),
    peak: (w0, gam) => 2 * gam * gam < w0 * w0 ? Math.sqrt(w0 * w0 - 2 * gam * gam) : 0,
  };
  const n3 = v => { if (!isFinite(v)) return '—'; const x = +(+v).toPrecision(3); return (x < 0 ? '−' : '') + Math.abs(x); };
  shm.check = (ch, str) => { const x = parseFloat(String(str).replace(/[−–]/g, '-')); return isFinite(x) && Math.abs(x - ch.ans) <= Math.abs(ch.ans) * 0.01; };
  // Question maker: 1 Easy (one step), 2 Medium (the original four), 3 Hard (two ideas or reversed).
  shm.makeQ = (lvl = 2) => {
    const twoPi = 2 * Math.PI;
    if (lvl === 1) {
      const k = TT.rint(0, 2);
      if (k === 0) { const n = TT.pick([10, 20, 25, 50]), t = +(n * TT.pick([0.4, 0.5, 0.8, 1.2, 1.5, 2])).toFixed(1); return { q: `A pendulum makes ${n} complete oscillations in ${+t.toFixed(1)} s. Find its period in s.`, ans: t / n, how: `T = time ÷ number of oscillations = ${+t.toFixed(1)} ÷ ${n} = ${n3(t / n)} s`, hint: 'The period is the time for ONE oscillation.' }; }
      if (k === 1) { const f = TT.rint(2, 10); return { q: `An object oscillates at ${f} Hz. Find its angular frequency ω in rad s⁻¹.`, ans: twoPi * f, how: `ω = 2πf = 2π × ${f} = ${n3(twoPi * f)} rad s⁻¹`, hint: 'Use ω = 2πf.' }; }
      const kk = TT.rint(2, 10) * 10, A = TT.rint(1, 10) / 100; return { q: `A spring of constant ${kk} N m⁻¹ oscillates with amplitude ${A} m. Find the total energy in J.`, ans: 0.5 * kk * A * A, how: `E = ½kA² = ½ × ${kk} × ${A}² = ${n3(0.5 * kk * A * A)} J`, hint: 'The total energy equals the spring energy at full stretch: E = ½kA².' };
    }
    if (lvl === 3) {
      const k = TT.rint(0, 4);
      if (k === 0) { const T = TT.rint(4, 30) / 10, cm = TT.rint(2, 12), A = cm / 100, a = (twoPi / T) ** 2 * A; return { q: `A particle moves with SHM of period ${T} s and amplitude ${cm} cm. Find its greatest acceleration in m s⁻².`, ans: a, how: `ω = 2π/T = ${n3(twoPi / T)} rad s⁻¹; a_max = ω²A = ${n3(a)} m s⁻² (A in metres!)`, hint: 'Find ω = 2π/T, convert A to metres, then a_max = ω²A.' }; }
      if (k === 1) { const m = TT.rint(2, 10) / 10, kk = TT.rint(2, 12) * 10, A = TT.rint(4, 12) / 100, x = +(A * TT.rint(2, 8) / 10).toFixed(3), v = shm.speedAt(A, Math.sqrt(kk / m), x);
        return { q: `A ${m} kg mass on a spring of constant ${kk} N m⁻¹ oscillates with amplitude ${A} m. Find its speed in m s⁻¹ when it is ${x} m from equilibrium.`, ans: v, how: `ω = √(k/m) = ${n3(Math.sqrt(kk / m))} rad s⁻¹; v = ω√(A² − x²) = ${n3(v)} m s⁻¹`, hint: 'Two steps: ω = √(k/m), then v = ω√(A² − x²).' }; }
      if (k === 2) { const T = TT.rint(12, 40) / 10, L = shm.g * (T / twoPi) ** 2; return { q: `A simple pendulum has a period of ${T} s. Find its length in m (g = 9.81 m s⁻²).`, ans: L, how: `T = 2π√(L/g) so L = g(T/2π)² = ${n3(L)} m`, hint: 'Square both sides of T = 2π√(L/g) and make L the subject.' }; }
      if (k === 3) { const m = TT.rint(2, 8) / 10, dm = TT.rint(1, 6) / 10, T1 = TT.rint(4, 15) / 10, T2 = T1 * Math.sqrt((m + dm) / m);
        return { q: `A ${m} kg mass on a spring oscillates with period ${T1} s. A further ${dm} kg is added to the same spring. Find the new period in s.`, ans: T2, how: `T ∝ √m (same k), so T₂ = ${T1} × √(${+(m + dm).toFixed(1)}/${m}) = ${n3(T2)} s`, hint: 'T = 2π√(m/k) with k unchanged, so T is proportional to √m.' }; }
      const T = TT.rint(10, 40) / 10, A = TT.rint(5, 20) / 100, x = +(A * TT.pick([0.3, 0.4, 0.6, 0.7, 0.8])).toFixed(3), t = Math.asin(x / A) / (twoPi / T);
      return { q: `A body moves with SHM of amplitude ${A} m and period ${T} s. It passes through equilibrium at t = 0. Find the time in s it takes to first reach a displacement of ${x} m.`, ans: t, how: `x = A sin ωt with ω = 2π/T = ${n3(twoPi / T)} rad s⁻¹: t = sin⁻¹(x/A)/ω = ${n3(t)} s (radians mode)`, hint: 'Starting from equilibrium, use x = A sin ωt and work in radians.' };
    }
    const k = TT.rint(0, 3), A = TT.rint(2, 15) / 100, m = TT.rint(2, 20) / 10, kk = TT.rint(10, 80), L = TT.rint(3, 20) / 10, w = Math.sqrt(kk / m);
    if (k === 0) return { q: `A ${m} kg mass on a spring of constant ${kk} N m⁻¹ oscillates. Find the period in s.`, ans: 2 * Math.PI / w, how: `T = 2π√(m/k) = ${n3(2 * Math.PI / w)} s` };
    if (k === 1) return { q: `A simple pendulum is ${L} m long. Find its period in s (g = 9.81 m s⁻²).`, ans: 2 * Math.PI / shm.omegaPendulum(L), how: `T = 2π√(L/g) = ${n3(2 * Math.PI / shm.omegaPendulum(L))} s` };
    if (k === 2) { const x = +(A * TT.rint(2, 8) / 10).toFixed(3); return { q: `A body moves with SHM of amplitude ${A} m and angular frequency ${n3(w)} rad s⁻¹. Find its speed in m s⁻¹ when x = ${x} m.`, ans: shm.speedAt(A, +n3(w), x), how: `v = ω√(A² − x²) = ${n3(shm.speedAt(A, +n3(w), x))} m s⁻¹` }; }
    return { q: `A ${m} kg mass on a spring of constant ${kk} N m⁻¹ oscillates with amplitude ${A} m. Find the total energy in J.`, ans: 0.5 * kk * A * A, how: `E = ½kA² = ${n3(0.5 * kk * A * A)} J` };
  };
  const DAMP = [['light', 'Light', 0.1], ['critical', 'Critical', 1], ['heavy', 'Heavy', 2.5]];

  TT.tools.shm = {
    name: 'Simple harmonic motion', subject: 'Physics', level: 'JC1–2',
    blurb: 'A mass on a spring or a pendulum, with x, v and a against time and against x, kinetic and potential energy, light, critical and heavy damping, and resonance curves.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const s = { sys: 'spring', view: 'motion', A: 0.1, m: 0.5, k: 20, L: 1, damp: 'light', fd: 1, t: 0 };
      el.innerHTML = `<style>
        .sh-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink)}
        .sh-svg .ax{stroke:currentColor;stroke-width:1.5;opacity:.6}
        .sh-key{display:flex;gap:14px;flex-wrap:wrap;font-weight:700;font-size:14px;margin-top:6px}.sh-key i{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:4px;vertical-align:-1px}
      </style>
      <div class="split"><div><svg id="sh-s" class="sh-svg" viewBox="0 0 400 300" role="img" aria-label="Animation" style="aspect-ratio:4/3"></svg><div id="sh-g"></div></div>
      <div class="panel">
        <div class="row chips">${[['spring', 'Mass on a spring'], ['pendulum', 'Pendulum']].map(([k, t]) => `<button class="chip" data-s="${k}">${t}</button>`).join('')}</div>
        <div class="seg" role="group" aria-label="What to show">${[['motion', 'x, v, a'], ['energy', 'Energy'], ['damping', 'Damping'], ['resonance', 'Resonance']].map(([k, t]) => `<button data-v="${k}">${t}</button>`).join('')}</div>
        <div id="sh-ctl"></div>
        <ol class="steps" id="sh-w"></ol>
        <div class="card"><b>Try a question</b><p id="sh-q">Press New question.</p><label for="sh-a">Answer (3 s.f.)</label><input id="sh-a" inputmode="decimal" autocomplete="off">
          <div class="row"><button class="pri" id="sh-new">New question</button>${TT.levelSel('sh')}<button id="sh-chk">Check</button></div><p id="sh-r" aria-live="polite"></p><p class="note tt-teacher" id="sh-t"></p></div>
      </div></div>`;
      const $ = id => el.querySelector('#' + id), svg = $('sh-s');
      const w0 = () => s.sys === 'spring' ? shm.omegaSpring(s.k, s.m) : shm.omegaPendulum(s.L), gam = () => w0() * DAMP.find(d => d[0] === s.damp)[2];
      const T0 = () => 2 * Math.PI / w0(), span = () => (s.view === 'damping' ? 5 : 2) * T0();
      const xNow = t => s.view === 'damping' ? shm.damped(s.A, w0(), gam(), t) : s.view === 'resonance' ? s.A * shm.driven(1, s.m, w0(), w0() * 0.1, s.fd * w0()) * s.m * w0() * w0() / 5 * Math.cos(s.fd * w0() * t) : shm.x(s.A, w0(), t);
      // Line plots with a moving dot: mk holds [plot index, function of t → [x, y]] for each dot.
      let mk = [];
      const plot = (title, x0, x1, lines, xl, yl, dot) => {
        const N = 200, all = lines.flatMap(L => { const ys = []; for (let i = 0; i <= N; i++) ys.push(L.f(x0 + (x1 - x0) * i / N)); L.ys = ys; return ys; }).filter(isFinite);
        let lo = Math.min(0, ...all), hi = Math.max(0, ...all); if (hi - lo < 1e-12) hi = lo + 1; const pad = (hi - lo) * .06; lo -= pad; hi += pad;
        const X = x => 36 + (x - x0) / (x1 - x0) * 354, Y = y => 22 + (hi - y) / (hi - lo) * 140, i = mk.length;
        if (dot) mk.push(t => { const [x, y] = dot(t); return [X(x), Y(y)]; });
        return `<svg class="sh-svg" viewBox="0 0 400 180" role="img" aria-label="${title}" style="margin-top:8px"><text class="lbl" x="200" y="15" style="font-size:12px">${title}</text>
          <line class="ax" x1="36" x2="392" y1="${Y(0)}" y2="${Y(0)}"/><line class="ax" x1="${x0 < 0 ? X(0) : 36}" x2="${x0 < 0 ? X(0) : 36}" y1="20" y2="166"/>
          <text class="lbl" x="382" y="${Y(0) + 14}" style="font-size:12px">${xl}</text><text class="lbl" x="${(x0 < 0 ? X(0) : 36) - 16}" y="28" style="font-size:12px">${yl}</text>
          ${lines.map(L => `<path d="M${L.ys.map((y, j) => X(x0 + (x1 - x0) * j / N).toFixed(1) + ' ' + Y(y).toFixed(1)).join('L')}" style="fill:none;stroke:${L.c};stroke-width:${L.w || 3};${L.dash ? 'stroke-dasharray:6 5' : ''}"/>`).join('')}
          ${dot ? `<circle data-mk="${i}" r="6" style="fill:var(--sun);stroke:#14161f;stroke-width:1.5"/>` : ''}</svg>`;
      };
      const key = items => `<div class="sh-key">${items.map(([c, t]) => `<span><i style="background:${c}"></i>${t}</span>`).join('')}</div>`;
      const ctl = () => {
        const sl = (k, l, mn, mx, st, u) => `<label for="sh-${k}">${l} = <b id="sh-${k}v">${s[k]}</b> ${u}</label><input type="range" id="sh-${k}" min="${mn}" max="${mx}" step="${st}" value="${s[k]}">`;
        $('sh-ctl').innerHTML = sl('A', 'Amplitude A', 0.02, 0.2, 0.01, 'm') + sl('m', 'Mass m', 0.1, 2, 0.1, 'kg') + (s.sys === 'spring' ? sl('k', 'Spring constant k', 5, 100, 1, 'N m⁻¹') : sl('L', 'Length L', 0.2, 2.5, 0.05, 'm')) +
          (s.view === 'damping' ? `<div class="seg" role="group" aria-label="Damping">${DAMP.map(([k, t]) => `<button data-d="${k}" aria-pressed="${k === s.damp}">${t}</button>`).join('')}</div>` : '') +
          (s.view === 'resonance' ? sl('fd', 'Driving frequency ÷ natural frequency', 0.2, 2, 0.01, '') : '') +
          `<div class="row"><button id="sh-hold">${s.hold ? '▶ Play' : '❚❚ Pause'}</button>${TT.speedRow()}</div><label for="sh-scrub">Drag to any moment (time, s) = <b id="sh-scrubv">${(s.t % period()).toFixed(2)}</b></label><input type="range" id="sh-scrub" min="0" max="${period().toFixed(3)}" step="0.001" value="${(s.t % period()).toFixed(3)}" style="min-height:44px;width:100%">`;
        ['A', 'm', 'k', 'L', 'fd'].forEach(k => { const i = $('sh-' + k); if (i) i.oninput = e => { s[k] = +e.target.value; $('sh-' + k + 'v').textContent = s[k]; info(); }; });
        $('sh-hold').onclick = () => { s.hold = !s.hold; ctl(); };
        // Dragging the bar holds the time there: the mass, graphs and readings show that moment, and it stays until Play.
        $('sh-scrub').oninput = e => { s.hold = true; s.t = +e.target.value; $('sh-scrubv').textContent = s.t.toFixed(2); $('sh-hold').textContent = '▶ Play'; info(); };
        el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { s.damp = b.dataset.d; s.t = 0; ctl(); info(); });
      };
      const info = () => {
        el.querySelectorAll('.chips .chip').forEach(b => b.setAttribute('aria-pressed', b.dataset.s === s.sys));
        el.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === s.view));
        const { A, m } = s, w = w0(), T = 2 * Math.PI / w, st = [], E = shm.total(m, A, w); mk = []; let gr = '';
        st.push(s.sys === 'spring' ? ['Angular frequency of a mass on a spring', `ω = √(k/m) = √(${s.k} / ${m}) = ${n3(w)} rad s⁻¹`] : ['Angular frequency of a simple pendulum (small swings; mass does not matter)', `ω = √(g/L) = √(9.81 / ${s.L}) = ${n3(w)} rad s⁻¹`]);
        st.push(['Period and frequency', `T = 2π/ω = ${n3(T)} s,  f = ${n3(1 / T)} Hz`]);
        if (s.view === 'motion') {
          st.push(['Released from x = A, so', `x = A cos ωt = ${A} cos(${n3(w)}t)`], ['Speed is greatest at x = 0', `v = ±ω√(A² − x²),  v₀ = ωA = ${n3(w * A)} m s⁻¹`], ['The definition of SHM: a ∝ −x', `a = −ω²x,  a₀ = ω²A = ${n3(w * w * A)} m s⁻²`]);
          st.push(['v is a quarter cycle ahead of x; a is half a cycle away from x (antiphase)', '']);
          gr = plot('x against t', 0, 2 * T, [{ f: t => shm.x(A, w, t), c: 'var(--blue)' }], 't', 'x', t => [t % (2 * T), xNow(t)]) +
            plot('v against t', 0, 2 * T, [{ f: t => shm.v(A, w, t), c: 'var(--red)' }], 't', 'v', t => [t % (2 * T), shm.v(A, w, t)]) +
            plot('a against t', 0, 2 * T, [{ f: t => shm.a(A, w, t), c: 'var(--ok)' }], 't', 'a', t => [t % (2 * T), shm.a(A, w, t)]) +
            plot('a against x: a straight line through O, gradient −ω²', -A, A, [{ f: x => -w * w * x, c: 'var(--ok)' }], 'x', 'a', t => [xNow(t), -w * w * xNow(t)]) +
            plot('v against x: an ellipse', -A, A, [{ f: x => shm.speedAt(A, w, x), c: 'var(--red)' }, { f: x => -shm.speedAt(A, w, x), c: 'var(--red)' }], 'x', 'v', t => [xNow(t), shm.v(A, w, t)]);
        } else if (s.view === 'energy') {
          st.push(['Total energy stays the same (no damping)', `E = ½mω²A² = ${s.sys === 'spring' ? '½kA² = ' : ''}${n3(E)} J`], ['Potential energy', 'PE = ½mω²x²'], ['Kinetic energy', 'KE = ½mω²(A² − x²)'], ['KE = PE where x = ±A/√2', `x = ±${n3(A / Math.SQRT2)} m`], ['Each energy goes up and down twice per cycle: frequency 2f', `${n3(2 / T)} Hz`]);
          gr = plot('Energy against t', 0, 2 * T, [{ f: t => shm.KE(m, A, w, shm.x(A, w, t)), c: 'var(--red)' }, { f: t => shm.PE(m, w, shm.x(A, w, t)), c: 'var(--blue)' }, { f: () => E, c: 'var(--ok)', dash: 1 }], 't', 'E', t => [t % (2 * T), shm.KE(m, A, w, xNow(t))]) +
            plot('Energy against x', -A, A, [{ f: x => shm.KE(m, A, w, x), c: 'var(--red)' }, { f: x => shm.PE(m, w, x), c: 'var(--blue)' }, { f: () => E, c: 'var(--ok)', dash: 1 }], 'x', 'E', t => [xNow(t), shm.PE(m, w, xNow(t))]) +
            key([['var(--red)', 'kinetic'], ['var(--blue)', 'potential'], ['var(--ok)', 'total']]);
        } else if (s.view === 'damping') {
          const g = gam(), z = g / w;
          st.push([{ light: 'Light damping: it still oscillates, at almost the same period, and the amplitude falls exponentially', critical: 'Critical damping: back to x = 0 in the shortest time without oscillating (car suspension, meter needles)', heavy: 'Heavy damping: no oscillation, it creeps back slowly' }[s.damp], `damping ratio γ/ω₀ = ${z}`]);
          st.push(['Energy is lost to the surroundings (as heat) by the resistive force, which is against the velocity', '']);
          gr = plot('x against t', 0, 5 * T, [{ f: t => shm.damped(A, w, g, t), c: 'var(--blue)' }].concat(s.damp === 'light' ? [{ f: t => A * Math.exp(-g * t), c: 'var(--red)', dash: 1, w: 2 }, { f: t => -A * Math.exp(-g * t), c: 'var(--red)', dash: 1, w: 2 }] : []), 't', 'x', t => [t % (5 * T), xNow(t % (5 * T))]) +
            plot('All three for this system', 0, 5 * T, DAMP.map(([k, , z], i) => ({ f: t => shm.damped(A, w, w * z, t), c: ['var(--blue)', 'var(--ok)', 'var(--red)'][i], w: k === s.damp ? 3.5 : 2 })), 't', 'x') +
            key([['var(--blue)', 'light'], ['var(--ok)', 'critical'], ['var(--red)', 'heavy']]);
        } else {
          const F = f => (z) => shm.driven(1, m, w, w * z, f * w) * m * w * w;   // amplitude ÷ (F₀/k): 1 at very low frequency
          st.push(['A driving force at frequency f_d makes it oscillate at f_d (forced oscillation)', ''], ['Resonance: the amplitude is largest when f_d is (about) the natural frequency', `f₀ = ${n3(1 / T)} Hz`, true]);
          st.push(['More damping: a lower and broader peak, slightly below f₀', `peak at ${n3(shm.peak(w, w * 0.05) / w)} f₀ (very light), ${n3(shm.peak(w, w * 0.25) / w)} f₀ (more)`, true], ['Here', `f_d = ${n3(s.fd / T)} Hz, amplitude = ${n3(F(s.fd)(0.1))} × (static stretch)`, true]);
          gr = plot('Amplitude against f_d / f₀', 0.2, 2, [0.05, 0.1, 0.25, 0.6].map((z, i) => ({ f: f => F(f)(z), c: ['var(--red)', 'var(--blue)', 'var(--ok)', 'currentColor'][i], w: z === 0.1 ? 3.5 : 2 })), 'f_d / f₀', 'A', () => [s.fd, F(s.fd)(0.1)]) +
            key([['var(--red)', 'very light'], ['var(--blue)', 'light (shown moving)'], ['var(--ok)', 'more'], ['currentColor', 'heavy']]);
        }
        $('sh-w').innerHTML = st.map(([t, x, num]) => `<li>${TT.esc(t)}${x ? `<code${num === true ? ' data-num' : ''}>${num === 'html' ? x : TT.esc(x)}</code>` : ''}</li>`).join('');
        $('sh-g').innerHTML = gr; frame();
      };
      const frame = () => {
        const t = s.view === 'damping' ? s.t % span() : s.t, x = xNow(t), K = 110 / 0.2 * Math.min(1, 0.2 / Math.max(s.A, 0.02)) * 0.9;
        let g = '';
        if (s.sys === 'spring') {
          const y0 = 30, ye = 140 + x * K, coils = 12, sp = [];
          for (let i = 0; i <= coils * 2; i++) sp.push(`${200 + (i === 0 || i === coils * 2 ? 0 : i % 2 ? 16 : -16)} ${y0 + (ye - y0) * i / (coils * 2)}`);
          g += `<rect x="140" y="18" width="120" height="12" rx="3" style="fill:currentColor;opacity:.5"/><path d="M${sp.join('L')}" style="fill:none;stroke:currentColor;stroke-width:2.5"/>`;
          g += `<line x1="90" x2="310" y1="${140 + 27}" y2="${140 + 27}" style="stroke:var(--ok);stroke-dasharray:6 5"/><text class="lbl" x="70" y="${140 + 31}" style="fill:var(--ok)">x = 0</text>`;
          g += `<rect x="172" y="${ye}" width="56" height="54" rx="8" style="fill:var(--sun);stroke:#14161f;stroke-width:2"/><text class="lbl" x="200" y="${ye + 32}">${s.m} kg</text>`;
        } else {
          const L = 200, th = x / Math.max(s.L, .2) * 1.0, bx = 200 + L * Math.sin(th * 2), by = 30 + L * Math.cos(th * 2);   // angle drawn ×2 so small swings show
          g += `<rect x="140" y="18" width="120" height="12" rx="3" style="fill:currentColor;opacity:.5"/><line x1="200" y1="30" x2="200" y2="${30 + L + 20}" style="stroke:var(--ok);stroke-dasharray:6 5"/>`;
          g += `<line x1="200" y1="30" x2="${bx}" y2="${by}" style="stroke:currentColor;stroke-width:2.5"/><circle cx="${bx}" cy="${by}" r="${14 + s.m * 5}" style="fill:var(--sun);stroke:#14161f;stroke-width:2"/>`;
        }
        g += `<text data-num class="lbl" x="350" y="40" style="font-size:15px">x = ${n3(x * 100)} cm</text>`;
        svg.innerHTML = g;
        mk.forEach((f, i) => { const c = el.querySelector(`[data-mk="${i}"]`), p = f(t); if (c && p.every(isFinite)) { c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); } });
      };
      let last = 0;
      const period = () => s.view === 'damping' ? 5 * 2 * Math.PI / w0() : 2 * Math.PI / w0();
      const tick = now => { if (!el.isConnected) return; if (!s.hold) s.t += Math.min(0.05, (now - (last || now)) / 1000) * (TT.speed || 1); last = now; frame(); requestAnimationFrame(tick); };
      el.querySelectorAll('.chips .chip').forEach(b => b.onclick = () => { s.sys = b.dataset.s; s.t = 0; ctl(); info(); });
      el.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { s.view = b.dataset.v; s.t = 0; ctl(); info(); });
      let ch = null;
      $('sh-new').onclick = () => {
        ch = shm.makeQ(TT.level('sh'));
        $('sh-q').textContent = ch.q; $('sh-r').textContent = ''; $('sh-a').value = ''; $('sh-t').textContent = 'Teacher: ' + ch.how;
      };
      $('sh-chk').onclick = () => {
        if (!ch) return; const ok = shm.check(ch, $('sh-a').value);
        $('sh-r').className = ok ? 'ok' : 'bad'; $('sh-r').textContent = ok ? 'Correct! ' + ch.how : 'Not yet. ' + (ch.hint || 'Find ω first (√(k/m) or √(g/L)), then use the SHM formula.');
      };
      ctl(); info();
      if (!still) requestAnimationFrame(tick);
    }
  };

  // Printable worksheet question (worksheet.js): the key shows the result, then the working.
  TT.qmakers.shm = { make: lv => { const c = TT.shm.makeQ(lv), t = c.how.split(' = ').pop().replace(/\.$/, ''); return { q: c.q, a: t !== c.how && t.length < 30 ? `${t} — ${c.how}` : c.how }; } };
})(globalThis.TT = globalThis.TT || {});
