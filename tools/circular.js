(TT => {
  // ---- Pure logic, SI units. Data as in H2 questions: G = 6.67 × 10⁻¹¹, Earth M = 6.0 × 10²⁴ kg, R = 6.4 × 10⁶ m. ----
  const circ = TT.circ = {
    G: 6.67e-11, ME: 6.0e24, RE: 6.4e6, g: 9.81, DAY: 24 * 3600,
    omega: T => 2 * Math.PI / T,
    accel: (v, r) => v * v / r,
    force: (m, v, r) => m * v * v / r,
    // Vertical circle on a string, θ measured from the bottom. Speed from energy, tension from F = mv²/r.
    vertical: (m, vb, r, th, g = circ.g) => { const v2 = vb * vb - 2 * g * r * (1 - Math.cos(th)); return { v2, v: Math.sqrt(Math.max(0, v2)), T: m * v2 / r + m * g * Math.cos(th) }; },
    minTop: (r, g = circ.g) => Math.sqrt(g * r),          // T = 0 at the top: mg = mv²/r
    minBottom: (r, g = circ.g) => Math.sqrt(5 * g * r),   // energy from bottom to top adds 4gr
    field: (M, r) => circ.G * M / (r * r),
    potential: (M, r) => -circ.G * M / r,
    orbitSpeed: (M, r) => Math.sqrt(circ.G * M / r),
    orbitPeriod: (M, r) => 2 * Math.PI * Math.sqrt(r ** 3 / (circ.G * M)),
    orbitRadius: (M, T) => Math.cbrt(circ.G * M * T * T / (4 * Math.PI * Math.PI)),
    orbitEnergy: (M, m, r) => ({ KE: circ.G * M * m / (2 * r), PE: -circ.G * M * m / r, E: -circ.G * M * m / (2 * r) }),
    escapeSpeed: (M, r) => Math.sqrt(2 * circ.G * M / r),
    sci: (x, sf = 3) => { if (!isFinite(x)) return '—'; if (x === 0) return '0'; const e = Math.floor(Math.log10(Math.abs(x))), m = +(x / 10 ** e).toPrecision(sf); if (e >= -2 && e < 4) return (x < 0 ? '−' : '') + +Math.abs(x).toPrecision(sf); return `${m < 0 ? '−' : ''}${Math.abs(m)} × 10${String(e).replace('-', '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`; },
  };
  const { sci } = circ;
  // Answers within 1%; accepts 4.2e7, 4.2 × 10^7 and a typed minus sign.
  circ.check = (ch, str) => { const x = parseFloat(String(str).replace(/[−–]/g, '-').replace(/\s*[x×]\s*10\^?/, 'e')); return isFinite(x) && Math.abs(x - ch.ans) <= Math.abs(ch.ans) * 0.01; };
  // Question maker: level 1 Easy, 2 Medium (the original three), 3 Hard (H2 multi-step).
  circ.makeQ = (lvl = 2) => {
    const g = circ.g, ME = circ.ME, RE = circ.RE;
    if (lvl === 1) {
      const k = TT.rint(0, 2);
      if (k === 0) { const v = TT.rint(2, 6), r = TT.rint(1, 4); return { q: `An object moves in a circle of radius ${r} m at a steady ${v} m s⁻¹. Find its centripetal acceleration in m s⁻².`, ans: circ.accel(v, r), how: `a = v²/r = ${v}² / ${r} = ${sci(circ.accel(v, r))} m s⁻²`, hint: 'Use a = v²/r.' }; }
      if (k === 1) { const m = TT.rint(1, 5), v = TT.rint(2, 6), r = TT.rint(1, 4); return { q: `A ${m} kg mass moves in a circle of radius ${r} m at ${v} m s⁻¹. Find the centripetal force in N.`, ans: circ.force(m, v, r), how: `F = mv²/r = ${m} × ${v}² / ${r} = ${sci(circ.force(m, v, r))} N` }; }
      const T = TT.pick([2, 4, 5, 10]); return { q: `A wheel turns once every ${T} s. Find its angular speed ω in rad s⁻¹.`, ans: circ.omega(T), how: `ω = 2π/T = 2π / ${T} = ${sci(circ.omega(T))} rad s⁻¹`, hint: 'One turn is 2π radians: ω = 2π/T.' };
    }
    if (lvl === 3) {
      const k = TT.rint(0, 3);
      if (k === 0) { const h = TT.rint(3, 30) * 100, r = RE + h * 1e3, T = circ.orbitPeriod(ME, r) / 60;
        return { q: `A satellite circles the Earth ${h} km above the surface. Earth's radius is 6.4 × 10⁶ m and its mass 6.0 × 10²⁴ kg. Find the period of the orbit in minutes. G = 6.67 × 10⁻¹¹ N m² kg⁻².`, ans: T, how: `r = R + h = ${sci(r)} m (add the radius!). T = 2π√(r³/GM) = ${sci(T * 60)} s = ${sci(T)} min`, hint: 'The orbit radius is measured from the centre of the Earth: r = R + h.' }; }
      if (k === 1) { const T = 24 * 3600, h = (circ.orbitRadius(ME, T) - RE) / 1e3;
        return { q: `A geostationary satellite has a period of 24 hours. Find its height above the Earth's surface in km. Earth: M = 6.0 × 10²⁴ kg, R = 6.4 × 10⁶ m. G = 6.67 × 10⁻¹¹ N m² kg⁻².`, ans: h, how: `GMm/r² = mω²r gives r³ = GMT²/4π², so r = ${sci(circ.orbitRadius(ME, T))} m; height = r − R = ${sci(h)} km`, hint: 'Set GMm/r² = mω²r with ω = 2π/T, solve for r, then subtract the Earth\'s radius.' }; }
      if (k === 2) { const m = TT.pick([0.2, 0.3, 0.5, 0.8]), r = TT.pick([0.5, 0.6, 0.8, 1.0, 1.2]), vb = +(circ.minBottom(r) + TT.rint(5, 30) / 10).toFixed(1), Tt = circ.vertical(m, vb, r, Math.PI).T;
        return { q: `A ${m} kg ball on a string of length ${r} m is whirled in a vertical circle. At the bottom its speed is ${vb} m s⁻¹. Find the tension in the string at the top of the circle in N. g = 9.81 m s⁻².`, ans: Tt, how: `Energy: v_top² = v_b² − 4gr = ${sci(vb * vb - 4 * g * r)} m² s⁻². At the top T + mg = mv²/r, so T = ${sci(Tt)} N`, hint: 'First find the speed at the top from energy (it rises 2r), then use T + mg = mv²/r.' }; }
      const r = TT.rint(30, 45) / 10 * 1e8, Td = TT.rint(20, 32), M = 4 * Math.PI ** 2 * r ** 3 / (circ.G * (Td * 86400) ** 2);
      return { q: `A moon orbits a planet at radius ${sci(r, 2)} m with a period of ${Td} days. Find the mass of the planet in kg. G = 6.67 × 10⁻¹¹ N m² kg⁻².`, ans: M, how: `GMm/r² = m(2π/T)²r, so M = 4π²r³/(GT²) with T = ${Td * 86400} s: M = ${sci(M)} kg`, hint: 'Gravity provides the centripetal force: GMm/r² = mω²r. Make M the subject; T in seconds.' };
    }
    const k = TT.rint(0, 2);
    if (k === 0) { const r = TT.rint(20, 80) * 1e6, T = circ.orbitPeriod(circ.ME, r) / 3600; return { q: `A satellite orbits the Earth (M = 6.0 × 10²⁴ kg) at radius ${sci(r, 2)} m. Find its period in hours. G = 6.67 × 10⁻¹¹ N m² kg⁻².`, ans: T, how: `T = 2π√(r³/GM) = ${sci(T * 3600)} s = ${sci(T)} h` }; }
    if (k === 1) { const m = TT.rint(8, 20) * 100, r = TT.rint(4, 12) * 10, v = TT.rint(10, 25); return { q: `A ${m} kg car goes round a bend of radius ${r} m at ${v} m s⁻¹. Find the centripetal force in N.`, ans: circ.force(m, v, r), how: `F = mv²/r = ${m} × ${v}² / ${r} = ${sci(circ.force(m, v, r))} N` }; }
    const r = TT.rint(5, 20) / 10; return { q: `A ball on a string moves in a vertical circle of radius ${r} m. Find the least speed at the bottom (m s⁻¹) for it to go all the way round. g = 9.81 m s⁻².`, ans: circ.minBottom(r), how: `At the top T = 0, v² = gr; energy adds 4gr: vᵦ = √(5gr) = ${sci(circ.minBottom(r))} m s⁻¹` };
  };

  TT.tools.circular = {
    name: 'Circular motion & gravity', subject: 'Physics', level: 'JC1–2',
    blurb: 'Animated circular motion with v, ω and centripetal force, tension round a vertical circle, and satellite orbits with g and φ graphs and the geostationary orbit.',
    mount(el) {
      const still = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const s = { mode: 'circ', m: 0.5, r: 1.2, v: 4, vb: 9, rE: 4, ang: 0, dir: 1, slack: '', hold: false };
      el.innerHTML = `<style>
        .cm-svg{width:100%;display:block;border:2px solid var(--line);border-radius:16px;background:var(--bg);color:var(--ink)}
        .cm-svg .ax{stroke:currentColor;stroke-width:1.5;opacity:.6}.cm-svg .gd{stroke:currentColor;opacity:.08}
        .cm-live{font:700 18px var(--mono,monospace);margin:8px 0}
      </style>
      <div class="split"><div><svg id="cm-s" class="cm-svg" viewBox="0 0 400 400" role="img" aria-label="Animation" style="aspect-ratio:1"></svg>
        <p class="cm-live" id="cm-l" aria-live="off"></p><div id="cm-g"></div></div>
      <div class="panel">
        <div class="seg" role="group" aria-label="Topic">${[['circ', 'Circular motion'], ['vert', 'Vertical circle'], ['orbit', 'Orbits & gravity']].map(([k, t]) => `<button data-m="${k}">${t}</button>`).join('')}</div>
        <div id="cm-ctl"></div>
        <ol class="steps" id="cm-w"></ol>
        <div class="card"><b>Try a question</b><p id="cm-q">Press New question.</p><label for="cm-a">Answer (3 s.f.)</label><input id="cm-a" inputmode="decimal" autocomplete="off">
          <div class="row"><button class="pri" id="cm-new">New question</button>${TT.levelSel('cm')}<button id="cm-chk">Check</button></div><p id="cm-res" aria-live="polite"></p><p class="note tt-teacher" id="cm-t"></p></div>
      </div></div>`;
      const $ = id => el.querySelector('#' + id), svg = $('cm-s');
      const arrow = (x0, y0, x1, y1, c, lab) => { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy); if (L < 4) return ''; const ux = dx / L, uy = dy / L, h = 11;
        return `<line x1="${x0}" y1="${y0}" x2="${x1 - ux * 6}" y2="${y1 - uy * 6}" style="stroke:${c};stroke-width:3.5"/><path d="M${x1} ${y1}L${x1 - ux * h - uy * 5} ${y1 - uy * h + ux * 5}L${x1 - ux * h + uy * 5} ${y1 - uy * h - ux * 5}Z" style="fill:${c}"/>` + (lab ? `<text class="lbl" x="${x1 + ux * 14}" y="${y1 + uy * 14 + 4}" style="fill:${c};font-size:15px">${lab}</text>` : ''); };
      // A small line graph: fn on [x0, x1], marker at xm.
      const chart = (title, fn, x0, x1, xm, xl, yl) => {
        const N = 120, ys = []; for (let i = 0; i <= N; i++) ys.push(fn(x0 + (x1 - x0) * i / N));
        let lo = Math.min(0, ...ys), hi = Math.max(0, ...ys); if (hi === lo) hi = lo + 1;
        const X = x => 40 + (x - x0) / (x1 - x0) * 350, Y = y => 20 + (hi - y) / (hi - lo) * 140;
        return `<svg class="cm-svg" viewBox="0 0 400 180" role="img" aria-label="${title}" style="margin-top:8px"><text class="lbl" x="200" y="14" style="font-size:12px">${title}</text>
          <line class="ax" x1="40" x2="392" y1="${Y(0)}" y2="${Y(0)}"/><line class="ax" x1="40" x2="40" y1="18" y2="162"/>
          <text class="lbl" x="380" y="${Y(0) + (lo < 0 ? -6 : 14)}" style="font-size:12px">${xl}</text><text class="lbl" x="22" y="26" style="font-size:12px">${yl}</text>
          <path d="M${ys.map((y, i) => X(x0 + (x1 - x0) * i / N).toFixed(1) + ' ' + Y(y).toFixed(1)).join('L')}" style="fill:none;stroke:var(--blue);stroke-width:3"/>
          ${xm == null ? '' : `<line x1="${X(xm)}" x2="${X(xm)}" y1="18" y2="162" style="stroke:var(--red);stroke-dasharray:4 4"/><circle cx="${X(xm)}" cy="${Y(fn(xm))}" r="6" style="fill:var(--red)"/>`}</svg>`;
      };
      const ctl = () => {
        const sl = (k, l, mn, mx, st, u) => `<label for="cm-${k}">${l} = <b id="cm-${k}v">${s[k]}</b> ${u}</label><input type="range" id="cm-${k}" min="${mn}" max="${mx}" step="${st}" value="${s[k]}">`;
        $('cm-ctl').innerHTML = s.mode === 'circ' ? sl('m', 'Mass m', 0.1, 2, 0.1, 'kg') + sl('r', 'Radius r', 0.5, 2, 0.1, 'm') + sl('v', 'Speed v', 0.5, 8, 0.5, 'm s⁻¹')
          : s.mode === 'vert' ? sl('m', 'Mass m', 0.1, 2, 0.1, 'kg') + sl('r', 'Radius r', 0.5, 2, 0.1, 'm') + sl('vb', 'Speed at the bottom', 1, 12, 0.1, 'm s⁻¹') + '<p class="note">A string can pull but not push: if the tension would go below 0, the string goes slack.</p>'
          : sl('rE', 'Orbit radius r', 1.1, 10, 0.01, '× Earth radius') + '<div class="row"><button id="cm-geo">Geostationary orbit</button><button id="cm-low">Low orbit (ISS)</button></div>';
        // Drag the angle to hold the ball there (the motion stops); Play starts it again.
        const deg = Math.round(((s.ang * 180 / Math.PI) % 360 + 360) % 360);
        $('cm-ctl').insertAdjacentHTML('beforeend', `<div class="row">${still ? '' : `<button type="button" id="cm-hold">${s.hold ? 'Play' : 'Pause'}</button>`}${TT.speedRow()}</div><label for="cm-scrub">Drag to any angle (°) = <b id="cm-scrubv">${deg}</b></label><input type="range" id="cm-scrub" min="0" max="360" step="1" value="${deg}">`);
        if ($('cm-hold')) $('cm-hold').onclick = () => { s.hold = !s.hold; $('cm-hold').textContent = s.hold ? 'Play' : 'Pause'; };
        $('cm-scrub').oninput = e => { s.hold = true; if ($('cm-hold')) $('cm-hold').textContent = 'Play'; s.ang = +e.target.value * Math.PI / 180; $('cm-scrubv').textContent = e.target.value; frame(); };
        ['m', 'r', 'v', 'vb', 'rE'].forEach(k => { const i = $('cm-' + k); if (i) i.oninput = e => { s[k] = +e.target.value; $('cm-' + k + 'v').textContent = s[k]; s.ang = 0; s.dir = 1; s.slack = ''; info(); }; });
        if ($('cm-geo')) { $('cm-geo').onclick = () => setRE(circ.orbitRadius(circ.ME, circ.DAY) / circ.RE); $('cm-low').onclick = () => setRE((circ.RE + 4.2e5) / circ.RE); }
      };
      const setRE = v => { s.rE = +v.toFixed(2); $('cm-rE').value = s.rE; $('cm-rEv').textContent = s.rE; info(); };
      // Worked steps and graphs: redrawn when a slider moves, not every frame.
      const info = () => {
        el.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === s.mode));
        const st = [], { m, r, v, vb } = s; let gr = '';
        if (s.mode === 'circ') {
          const w = v / r, T = 2 * Math.PI / w, a = circ.accel(v, r);
          st.push(['Angular speed', `ω = v / r = ${v} / ${r} = <span data-num>${sci(w)}</span> rad s⁻¹`, 'html'], ['Period', `T = 2π / ω = <span data-num>${sci(T)}</span> s`, 'html']);
          st.push(['Centripetal acceleration, towards the centre', `a = v² / r = ω²r = <span data-num>${sci(a)}</span> m s⁻²`, 'html'], ['Centripetal force (the resultant force, not an extra force)', `F = mv² / r = ${m} × ${v}² / ${r} = <span data-num>${sci(m * a)}</span> N`, 'html']);
          st.push(['Double v and F goes up 4 times; double r (same v) and F halves.', '']);
        } else if (s.mode === 'vert') {
          const top = circ.vertical(m, vb, r, Math.PI), bot = circ.vertical(m, vb, r, 0), vmin = circ.minBottom(r);
          st.push(['At the bottom, tension − weight gives the centripetal force', `T = mv²/r + mg = <span data-num>${sci(bot.T)}</span> N`, 'html']);
          st.push(['Energy: speed at the top', `v² = vᵦ² − 4gr = ${sci(top.v2)} m² s⁻²`]);
          st.push(['At the top, tension + weight gives the centripetal force', top.v2 > 0 ? `T = mv²/r − mg = <span data-num>${sci(top.T)}</span> N` : 'The ball cannot reach the top.', 'html']);
          st.push([`Least speed at the top is √(gr) (T = 0), so at the bottom √(5gr)`, `√(5 × 9.81 × ${r}) = <span data-num>${sci(vmin)}</span> m s⁻¹: ${vb >= vmin ? 'this ball goes all the way round' : 'too slow, the string goes slack'}`, 'html']);
          gr = chart('Tension T against angle from the bottom θ', th => circ.vertical(m, vb, r, th * Math.PI / 180).T, 0, 360, null, 'θ / °', 'T / N');
        } else {
          const R = s.rE * circ.RE, M = circ.ME, gF = circ.field(M, R), ph = circ.potential(M, R), vo = circ.orbitSpeed(M, R), T = circ.orbitPeriod(M, R);
          st.push(['Gravity provides the centripetal force', `GMm/r² = mv²/r  ⇒  v = √(GM/r) = <span data-num>${sci(vo)}</span> m s⁻¹`, 'html']);
          st.push(['Period', `T = 2πr / v = 2π√(r³/GM) = <span data-num>${sci(T)}</span> s = <span data-num>${sci(T / 3600)}</span> h`, 'html']);
          st.push(['Field strength here', `g = GM/r² = ${sci(gF)} N kg⁻¹  (at the surface ${sci(circ.field(M, circ.RE))})`]);
          st.push(['Potential here (zero at infinity, so always negative)', `φ = −GM/r = ${sci(ph)} J kg⁻¹`]);
          st.push(['T² ∝ r³ (Kepler\'s third law). A geostationary orbit has T = 24 h, above the equator, moving west to east', `r = ∛(GMT²/4π²) = ${sci(circ.orbitRadius(M, circ.DAY))} m ≈ ${sci(circ.orbitRadius(M, circ.DAY) / circ.RE)} Earth radii`]);
          gr = chart('g against r (g ∝ 1/r²)', x => circ.field(M, x * circ.RE), 1, 10, s.rE, 'r / R', 'g') + chart('φ against r (φ ∝ −1/r)', x => circ.potential(M, x * circ.RE), 1, 10, s.rE, 'r / R', 'φ');
        }
        $('cm-w').innerHTML = st.map(([w, x, num]) => `<li>${TT.esc(w)}${x ? `<code${num === true ? ' data-num' : ''}>${num === 'html' ? x : TT.esc(x)}</code>` : ''}</li>`).join('');
        $('cm-g').innerHTML = gr; frame();
      };
      // One animation frame of the scene.
      const frame = () => {
        let g = ''; const C = 200, a = s.ang;
        if (s.mode === 'circ') {
          const R = 70 + s.r * 50, x = C + R * Math.cos(a), y = C - R * Math.sin(a), vl = 12 + s.v * 9, al = 10 + Math.min(110, circ.accel(s.v, s.r) * 2.2);
          g += `<circle cx="${C}" cy="${C}" r="${R}" style="fill:none;stroke:currentColor;stroke-dasharray:5 6;opacity:.4"/><line x1="${C}" y1="${C}" x2="${x}" y2="${y}" style="stroke:currentColor;opacity:.5"/><circle cx="${C}" cy="${C}" r="4" style="fill:currentColor"/>`;
          g += arrow(x, y, x - vl * Math.sin(a), y - vl * Math.cos(a), 'var(--red)', 'v') + arrow(x, y, x - al * Math.cos(a), y + al * Math.sin(a), 'var(--blue)', 'F');
          g += `<circle cx="${x}" cy="${y}" r="${9 + s.m * 5}" style="fill:var(--sun);stroke:#14161f;stroke-width:2"/><text class="lbl" x="200" y="390">Seen from above</text>`;
          $('cm-l').innerHTML = `ω = <span data-num>${sci(s.v / s.r)}</span> rad s⁻¹   F = <span data-num>${sci(circ.force(s.m, s.v, s.r))}</span> N`;
        } else if (s.mode === 'vert') {
          const R = 70 + s.r * 50, x = C + R * Math.sin(a), y = C + R * Math.cos(a), q = circ.vertical(s.m, s.vb, s.r, a), tl = Math.max(0, Math.min(140, q.T * 4 / Math.max(.5, s.m)));
          g += `<circle cx="${C}" cy="${C}" r="${R}" style="fill:none;stroke:currentColor;stroke-dasharray:5 6;opacity:.4"/><circle cx="${C}" cy="${C}" r="4" style="fill:currentColor"/>`;
          if (!s.slack) g += `<line x1="${C}" y1="${C}" x2="${x}" y2="${y}" style="stroke:currentColor;stroke-width:2"/>` + arrow(x, y, x + (C - x) * tl / R, y + (C - y) * tl / R, 'var(--blue)', 'T');
          g += arrow(x, y, x, y + 36, 'var(--ok)', 'mg') + `<circle cx="${x}" cy="${y}" r="${9 + s.m * 5}" style="fill:var(--sun);stroke:#14161f;stroke-width:2"/>`;
          if (s.slack) g += `<text class="lbl" x="200" y="30" style="fill:var(--bad);font-size:16px">${s.slack}</text>`;
          $('cm-l').innerHTML = `θ = <span data-num>${Math.round(((a * 180 / Math.PI) % 360 + 360) % 360)}</span>°   v = <span data-num>${sci(q.v)}</span> m s⁻¹   T = <span data-num>${sci(q.T)}</span> N`;
        } else {
          const K = 185 / 10, Rp = s.rE * K, x = C + Rp * Math.cos(a), y = C - Rp * Math.sin(a), geo = circ.orbitRadius(circ.ME, circ.DAY) / circ.RE;
          g += `<circle cx="${C}" cy="${C}" r="${geo * K}" style="fill:none;stroke:var(--ok);stroke-dasharray:3 6;opacity:.7"/><circle cx="${C}" cy="${C}" r="${Rp}" style="fill:none;stroke:currentColor;stroke-dasharray:5 6;opacity:.45"/>`;
          g += `<circle cx="${C}" cy="${C}" r="${K}" style="fill:var(--blue);stroke:#14161f;stroke-width:1.5"/>` + arrow(x, y, x + (C - x) * 30 / Rp, y + (C - y) * 30 / Rp, 'var(--blue)', 'F');
          g += `<rect x="${x - 7}" y="${y - 5}" width="14" height="10" rx="2" style="fill:var(--sun);stroke:#14161f;stroke-width:1.5"/><text class="lbl" x="200" y="390" style="fill:var(--ok)">green ring: geostationary orbit</text>`;
          $('cm-l').innerHTML = `r = <span data-num>${sci(s.rE * circ.RE)}</span> m   T = <span data-num>${sci(circ.orbitPeriod(circ.ME, s.rE * circ.RE) / 3600)}</span> h`;
        }
        svg.innerHTML = g;
      };
      let last = 0;
      const tick = t => {
        if (!el.isConnected) return;
        const dt = Math.min(0.05, (t - (last || t)) / 1000) * (TT.speed || 1) * (s.hold ? 0 : 1); last = t;
        if (s.mode === 'circ') s.ang += Math.min(6, s.v / s.r) * dt;
        else if (s.mode === 'orbit') s.ang += 2 * Math.PI / (circ.orbitPeriod(circ.ME, s.rE * circ.RE) / 3600) * dt;   // one hour of orbit per second
        else if (!s.slack) {
          const q = circ.vertical(s.m, s.vb, s.r, s.ang);
          if (q.T < 0 && q.v2 > 0) { s.slack = `String goes slack at θ = ${Math.round(((s.ang * 180 / Math.PI) % 360 + 360) % 360)}°`; setTimeout(() => { s.slack = ''; s.ang = 0; s.dir = 1; }, 2500); }
          // Swings back where the speed would reach 0 (below the centre the string stays tight).
          else { const nx = s.ang + s.dir * Math.max(q.v, 0.3) / s.r * dt; if (circ.vertical(s.m, s.vb, s.r, nx).v2 < 0) s.dir = -s.dir; else s.ang = nx; }
        }
        frame(); requestAnimationFrame(tick);
      };
      el.querySelectorAll('.seg button').forEach(b => b.onclick = () => { s.mode = b.dataset.m; s.ang = 0; s.dir = 1; s.slack = ''; ctl(); info(); });
      let ch = null;
      $('cm-new').onclick = () => {
        ch = circ.makeQ(TT.level('cm'));
        $('cm-q').textContent = ch.q; $('cm-res').textContent = ''; $('cm-a').value = ''; $('cm-t').textContent = 'Teacher: ' + ch.how;
      };
      $('cm-chk').onclick = () => {
        if (!ch) return; const ok = circ.check(ch, $('cm-a').value);
        $('cm-res').className = ok ? 'ok' : 'bad'; $('cm-res').textContent = ok ? 'Correct! ' + ch.how : 'Not yet. ' + (ch.hint || 'Which force gives the centripetal force here? Write F = mv²/r first.');
      };
      ctl(); info();
      if (!still) requestAnimationFrame(tick); else { s.ang = Math.PI / 4; frame(); }
    }
  };

  // Printable worksheet question (worksheet.js): the key shows the result, then the working.
  TT.qmakers.circular = { make: lv => { const c = TT.circ.makeQ(lv), t = c.how.split(' = ').pop().replace(/\.$/, ''); return { q: c.q, a: t !== c.how && t.length < 30 ? `${t} — ${c.how}` : c.how }; } };
})(globalThis.TT = globalThis.TT || {});
